// Local HTTP Server & Bundled Asset Manager untuk Soluna 3D AI Companion (Opsi B)
// Melayani soluna.html, assets/soluna/*, dan model *.vrm secara lokal melalui loopback 127.0.0.1.
import { Platform } from 'react-native';

export const SOLUNA_BUNDLE_DIR_NAME = 'soluna-bundle';
export const SOLUNA_LOOPBACK_SCHEME = 'http';
export const SOLUNA_LOOPBACK_HOST = '127.0.0.1';
export const SOLUNA_PROD_API_ORIGIN = 'https://www.ekopuncak.my.id';
export const SOLUNA_ONLINE_FALLBACK_URL = 'https://www.ekopuncak.my.id/soluna';
export const SOLUNA_FALLBACK_API_ORIGIN = 'https://ekopuncak.vercel.app';
export const SOLUNA_TOKEN_PATH = '/api/soluna/token';

const REQUIRED_BUNDLE_FILES = [
  'soluna.html',
  'assets/soluna/soluna.js',
  'assets/soluna/soluna.css',
  'models/Luna_Uniform.vrm',
  'models/Luna_Dress.vrm',
  'models/Ren_Uniform.vrm',
  'models/Ren_Tuxedo.vrm',
];

const ALLOWED_TOKEN_HOSTS = new Set([
  'www.ekopuncak.my.id',
  'ekopuncak.my.id',
  'ekopuncak.vercel.app',
  'www.ekopuncak.vercel.app',
  'ekopuncak.id',
  'www.ekopuncak.id',
]);

// MIME mapping wajib bagi Lighttpd agar <script type="module"> (.js/.mjs) & model 3D (.vrm) termuat valid
export const SOLUNA_LIGHTTPD_EXTRA_CONFIG = `
mimetype.assign = (
  ".html"  => "text/html; charset=utf-8",
  ".js"    => "application/javascript; charset=utf-8",
  ".mjs"   => "application/javascript; charset=utf-8",
  ".css"   => "text/css; charset=utf-8",
  ".json"  => "application/json; charset=utf-8",
  ".vrm"   => "model/gltf-binary",
  ".glb"   => "model/gltf-binary",
  ".svg"   => "image/svg+xml",
  ".png"   => "image/png",
  ".jpg"   => "image/jpeg",
  ".jpeg"  => "image/jpeg",
  ".webp"  => "image/webp",
  ".ico"   => "image/x-icon",
  ".wasm"  => "application/wasm",
  ".woff2" => "font/woff2",
  ""       => "application/octet-stream"
)
`;

let activeServerInstance = null;
let lifecycleQueue = Promise.resolve();

function loadStaticServerModule() {
  try {
    const mod = require('@dr.pogodin/react-native-static-server');
    const ServerClass = mod?.default || mod;
    if (typeof ServerClass !== 'function') return null;
    return {
      Server: ServerClass,
      resolveAssetsPath: mod.resolveAssetsPath,
      getActiveServer: mod.getActiveServer,
      STATES: mod.STATES,
    };
  } catch (e) {
    return null;
  }
}

function loadFsModule() {
  try {
    return require('@dr.pogodin/react-native-fs');
  } catch (e) {
    return null;
  }
}

function getParentDirPath(filePath) {
  const idx = String(filePath || '').lastIndexOf('/');
  return idx > 0 ? filePath.slice(0, idx) : '';
}

async function verifyExtractedFile(fsMod, absPath, expectedMinBytes = 1) {
  try {
    const exists = await fsMod.exists(absPath);
    if (!exists) return false;
    if (typeof fsMod.stat === 'function') {
      const info = await fsMod.stat(absPath);
      return Number(info?.size || 0) >= expectedMinBytes;
    }
    return true;
  } catch (e) {
    return false;
  }
}

async function copyAssetDirectoryFromManifest(fsMod, manifest, targetAbsPath, onProgress) {
  await fsMod.mkdir(targetAbsPath);
  const files = Array.isArray(manifest?.files) ? manifest.files : [];
  const total = files.length + 1;
  let copied = 0;

  for (let i = 0; i < files.length; i += 1) {
    const entry = files[i];
    const relPath = String(entry?.path || '').replace(/^\/+/, '');
    if (!relPath || relPath.includes('..')) continue;

    const srcAssetPath = `${SOLUNA_BUNDLE_DIR_NAME}/${relPath}`;
    const destPath = `${targetAbsPath}/${relPath}`;
    const parentDir = getParentDirPath(destPath);
    if (parentDir) {
      await fsMod.mkdir(parentDir);
    }
    await fsMod.copyFileAssets(srcAssetPath, destPath);

    const expectedSize = Number(entry?.size) || 1;
    const valid = await verifyExtractedFile(fsMod, destPath, Math.min(expectedSize, 1));
    if (!valid) {
      throw new Error(`Berkas aset lokal Soluna gagal disalin atau 0 byte: ${relPath}`);
    }

    copied += 1;
    if (typeof onProgress === 'function') {
      onProgress({
        copied,
        total,
        file: relPath.split('/').pop() || relPath,
      });
    }
  }

  // Tulis soluna-manifest.json paling akhir sebagai penanda ekstraksi atomik selesai
  await fsMod.copyFileAssets(
    `${SOLUNA_BUNDLE_DIR_NAME}/soluna-manifest.json`,
    `${targetAbsPath}/soluna-manifest.json`
  );
  copied += 1;
  if (typeof onProgress === 'function') {
    onProgress({ copied, total, file: 'soluna-manifest.json' });
  }
}

async function copyAssetDirectoryNativeFallback(fsMod, assetRelPath, targetAbsPath, onProgress) {
  // ReactNativeFsModule.copyFileAssets() mendukung penyalinan direktori rekursif langsung via AssetManager.list()
  // tanpa bergantung pada heuristik readDirAssets/openFd yang rawan gagal pada berkas terkompresi di APK rilis.
  await fsMod.mkdir(targetAbsPath);
  await fsMod.copyFileAssets(assetRelPath, targetAbsPath);
  if (typeof onProgress === 'function') {
    onProgress({ copied: 1, total: 1, file: 'soluna-bundle' });
  }
}

async function verifyExtractedSolunaBundle(fsMod, resolvedDir, bundledManifest) {
  const requiredSet = new Set(REQUIRED_BUNDLE_FILES);
  if (Array.isArray(bundledManifest?.files)) {
    for (let i = 0; i < bundledManifest.files.length; i += 1) {
      const rel = String(bundledManifest.files[i]?.path || '').replace(/^\/+/, '');
      if (rel) requiredSet.add(rel);
    }
  }

  for (const rel of requiredSet) {
    const ok = await verifyExtractedFile(fsMod, `${resolvedDir}/${rel}`, 1);
    if (!ok) {
      return { ok: false, missing: rel };
    }
  }
  return { ok: true, missing: '' };
}

async function prepareSolunaAssetDirectory(staticMod, fsMod, onProgress) {
  const resolvedDir =
    typeof staticMod.resolveAssetsPath === 'function'
      ? staticMod.resolveAssetsPath(SOLUNA_BUNDLE_DIR_NAME)
      : `${Platform.OS === 'android' ? fsMod.DocumentDirectoryPath : fsMod.MainBundlePath}/${SOLUNA_BUNDLE_DIR_NAME}`;

  // Di iOS, soluna-bundle dibundel langsung sebagai folder reference di MainBundlePath (tanpa ekstraksi)
  if (Platform.OS !== 'android') {
    const check = await verifyExtractedSolunaBundle(fsMod, resolvedDir, null);
    if (!check.ok) {
      throw new Error(
        `Aset lokal Soluna (${check.missing || 'soluna.html'}) belum lengkap di bundle iOS. Jalankan "npm run sync:soluna" lalu "npx expo prebuild".`
      );
    }
    return resolvedDir;
  }

  // Di Android, Lighttpd membutuhkan berkas reguler pada filesystem, sehingga ekstrak 1x per versi hash
  const manifestAssetPath = `${SOLUNA_BUNDLE_DIR_NAME}/soluna-manifest.json`;
  const targetManifestPath = `${resolvedDir}/soluna-manifest.json`;

  let bundledManifest;
  try {
    const rawBundled = await fsMod.readFileAssets(manifestAssetPath, 'utf8');
    bundledManifest = JSON.parse(rawBundled);
  } catch (e) {
    bundledManifest = null;
  }

  const hasBundledHtml = await fsMod.existsAssets(`${SOLUNA_BUNDLE_DIR_NAME}/soluna.html`).catch(() => false);
  if (!hasBundledHtml) {
    throw new Error(
      'Aset lokal Soluna belum ditemukan di APK Android. Jalankan "npm run sync:soluna" lalu bangun ulang APK (npx expo prebuild / eas build).'
    );
  }

  let needsExtract = true;
  try {
    const hasManifest = await fsMod.exists(targetManifestPath);
    if (hasManifest && bundledManifest?.bundleHash) {
      const rawExisting = await fsMod.readFile(targetManifestPath, 'utf8');
      const existingManifest = JSON.parse(rawExisting);
      if (existingManifest?.bundleHash === bundledManifest.bundleHash) {
        const integrity = await verifyExtractedSolunaBundle(fsMod, resolvedDir, bundledManifest);
        if (integrity.ok) {
          needsExtract = false;
        }
      }
    }
  } catch (e) {
    needsExtract = true;
  }

  if (needsExtract) {
    const dirExists = await fsMod.exists(resolvedDir).catch(() => false);
    if (dirExists) {
      await fsMod.unlink(resolvedDir).catch(() => {});
    }
    if (bundledManifest && Array.isArray(bundledManifest.files) && bundledManifest.files.length > 0) {
      await copyAssetDirectoryFromManifest(fsMod, bundledManifest, resolvedDir, onProgress);
    } else {
      await copyAssetDirectoryNativeFallback(fsMod, SOLUNA_BUNDLE_DIR_NAME, resolvedDir, onProgress);
    }

    const postCheck = await verifyExtractedSolunaBundle(fsMod, resolvedDir, bundledManifest);
    if (!postCheck.ok) {
      throw new Error(
        `Ekstraksi aset lokal Soluna tidak lengkap (berkas hilang: ${postCheck.missing}).`
      );
    }
  }

  return resolvedDir;
}

async function verifyLoopbackServerReady(origin) {
  const cleanOrigin = String(origin || '').trim().replace(/\/+$/, '');
  if (!cleanOrigin) {
    throw new Error('Origin server lokal Soluna kosong.');
  }

  const probe = async (pathName, expectedMimeFragment, method = 'GET') => {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 3500) : null;
    try {
      const res = await fetch(`${cleanOrigin}${pathName}`, {
        method,
        signal: controller?.signal,
      });
      if (!res.ok) {
        throw new Error(`Server lokal merespons HTTP ${res.status} untuk ${pathName}.`);
      }
      const ct = String(res.headers?.get?.('content-type') || '').toLowerCase();
      if (expectedMimeFragment && ct && !ct.includes(expectedMimeFragment)) {
        throw new Error(`MIME type tidak sesuai untuk ${pathName}: ${ct}`);
      }
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  await probe('/soluna.html', 'text/html', 'GET');
  await probe('/assets/soluna/soluna.js', 'javascript', 'HEAD');
  await probe('/models/Luna_Uniform.vrm', 'model/gltf-binary', 'HEAD');
}

export function buildSolunaEntryUrl(origin, { topic = '', mode = '' } = {}) {
  const cleanOrigin = String(origin || '').trim().replace(/\/+$/, '');
  if (!cleanOrigin) return '';
  const queryParts = [];
  const safeTopic = String(topic || '').trim().slice(0, 140);
  const safeMode = String(mode || '').trim().toLowerCase();
  if (safeTopic) {
    queryParts.push(`topic=${encodeURIComponent(safeTopic)}`);
  }
  if (safeMode === 'drill') {
    queryParts.push('mode=drill');
  }
  const qs = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  return `${cleanOrigin}/soluna.html${qs}`;
}

export function buildSolunaOnlineFallbackUrl({ topic = '', mode = '' } = {}) {
  const queryParts = [];
  const safeTopic = String(topic || '').trim().slice(0, 140);
  const safeMode = String(mode || '').trim().toLowerCase();
  if (safeTopic) {
    queryParts.push(`topic=${encodeURIComponent(safeTopic)}`);
  }
  if (safeMode === 'drill') {
    queryParts.push('mode=drill');
  }
  const qs = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  return `${SOLUNA_ONLINE_FALLBACK_URL}${qs}`;
}

export function buildSolunaOriginWhitelist() {
  // Gunakan ['*'] di level WebView agar tidak memblokir port dinamis 127.0.0.1/about/blob;
  // pembatasan navigasi ketat tetap ditegakkan di onShouldStartLoadWithRequest.
  return ['*'];
}

export function isTrustedSolunaOnlineUrl(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      ALLOWED_TOKEN_HOSTS.has(parsed.hostname.toLowerCase()) &&
      (parsed.pathname === '/soluna' ||
        parsed.pathname === '/soluna.html' ||
        parsed.pathname.startsWith('/soluna/'))
    );
  } catch (e) {
    return false;
  }
}

export function isLoopbackSolunaUrl(rawUrl, activeOrigin = '') {
  const url = String(rawUrl || '').trim();
  if (!url) return false;
  if (activeOrigin && url.startsWith(activeOrigin)) return true;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === `${SOLUNA_LOOPBACK_SCHEME}:` &&
      parsed.hostname === SOLUNA_LOOPBACK_HOST
    );
  } catch (e) {
    return false;
  }
}

export function validateSolunaTokenEndpoint(rawUrl) {
  const candidate = String(rawUrl || '').trim();
  if (!candidate) {
    return `${SOLUNA_PROD_API_ORIGIN}${SOLUNA_TOKEN_PATH}`;
  }
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' &&
      ALLOWED_TOKEN_HOSTS.has(parsed.hostname.toLowerCase()) &&
      parsed.pathname === SOLUNA_TOKEN_PATH
    ) {
      return parsed.href;
    }
  } catch (e) {}
  return `${SOLUNA_PROD_API_ORIGIN}${SOLUNA_TOKEN_PATH}`;
}

/**
 * Meminta ephemeral token Gemini Live langsung dari lapisan native React Native
 * (bebas CORS loopback sambil tetap menjaga GEMINI_API_KEY 100% di server Vercel).
 */
export async function fetchSolunaTokenNative(requestedEndpoint = '', accessToken = '') {
  const primaryUrl = validateSolunaTokenEndpoint(requestedEndpoint);
  const fallbackUrl = `${SOLUNA_FALLBACK_API_ORIGIN}${SOLUNA_TOKEN_PATH}`;
  const candidates = primaryUrl === fallbackUrl ? [primaryUrl] : [primaryUrl, fallbackUrl];

  let lastStatus = 0;
  let lastError = 'Gagal menghubungi server token Soluna.';
  const cleanToken = String(accessToken || '').trim();

  for (let i = 0; i < candidates.length; i += 1) {
    const url = candidates[i];
    try {
      const headers = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      };
      if (cleanToken) {
        headers.Authorization = `Bearer ${cleanToken}`;
      }
      const res = await fetch(url, {
        method: 'POST',
        headers,
      });
      lastStatus = res.status;
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && typeof data.token === 'string' && data.token.trim()) {
        return { ok: true, status: res.status, token: data.token.trim() };
      }
      lastError = data?.error || `Server token merespons HTTP ${res.status}.`;
      // Jika 4xx (kuota AI / rate limit / bad request), jangan retry ke host cadangan
      if (res.status === 429 && data && data.code === 'AI_QUOTA_EXCEEDED') {
        return {
          ok: false,
          status: 429,
          code: 'AI_QUOTA_EXCEEDED',
          error: lastError,
          quotaExceeded: data,
        };
      }
      if (res.status >= 400 && res.status < 500) {
        return { ok: false, status: res.status, code: data?.code || undefined, error: lastError };
      }
    } catch (err) {
      lastError = err?.message || 'Koneksi jaringan ke server Soluna gagal.';
    }
  }

  return { ok: false, status: lastStatus || 503, error: lastError };
}

/**
 * Menyuntikkan konfigurasi bridge Mobile ke dalam WebView sebelum konten Soluna dimuat:
 *  - window.__SOLUNA_MOBILE_API_BASE__ (origin API produksi untuk /api/soluna/token)
 *  - window.__SOLUNA_MOBILE_AUTH__ & localStorage sesi Supabase aktif (Hybrid Cloud Sync)
 *  - window.__SOLUNA_REQUEST_TOKEN__ (relay native bebas CORS loopback)
 */
export function buildSolunaBridgeInjectionScript({
  apiBase = SOLUNA_PROD_API_ORIGIN,
  supabaseConfig = null,
  authSession = null,
} = {}) {
  let safeApiBase = SOLUNA_PROD_API_ORIGIN;
  try {
    const parsedApi = new URL(String(apiBase || SOLUNA_PROD_API_ORIGIN).trim());
    if (parsedApi.protocol === 'https:' && ALLOWED_TOKEN_HOSTS.has(parsedApi.hostname.toLowerCase())) {
      safeApiBase = parsedApi.origin;
    }
  } catch (e) {
    safeApiBase = SOLUNA_PROD_API_ORIGIN;
  }
  const safeSbConfig =
    supabaseConfig && supabaseConfig.SUPABASE_URL && supabaseConfig.SUPABASE_ANON_KEY
      ? {
          SUPABASE_URL: supabaseConfig.SUPABASE_URL,
          SUPABASE_REST_URL:
            supabaseConfig.SUPABASE_REST_URL || `${String(supabaseConfig.SUPABASE_URL).replace(/\/+$/, '')}/rest/v1/`,
          SUPABASE_ANON_KEY: supabaseConfig.SUPABASE_ANON_KEY,
          TABLES: {
            solunaProgress: 'soluna_progress',
          },
        }
      : null;

  const safeAuth =
    authSession && authSession.userId && authSession.accessToken
      ? {
          userId: String(authSession.userId),
          accessToken: String(authSession.accessToken),
          refreshToken: String(authSession.refreshToken || ''),
          expiresAt: Number(authSession.expiresAt) || 0,
        }
      : null;

  return `
    (function () {
      try {
        window.__SOLUNA_MOBILE_API_BASE__ = ${JSON.stringify(safeApiBase)};
        window.__SOLUNA_MOBILE_AUTH__ = ${JSON.stringify(safeAuth)};

        var sbCfg = ${JSON.stringify(safeSbConfig)};
        if (sbCfg) {
          window.EkoPuncak = window.EkoPuncak || {};
          window.EK = window.EkoPuncak;
          window.EK.SUPABASE_CONFIG = Object.assign({}, window.EK.SUPABASE_CONFIG || {}, sbCfg);
        }

        var auth = window.__SOLUNA_MOBILE_AUTH__;
        try {
          if (auth && auth.userId && auth.accessToken) {
            window.localStorage.setItem(
              'ekopuncak-sb-auth',
              JSON.stringify({
                access_token: auth.accessToken,
                refresh_token: auth.refreshToken || '',
                expires_at: auth.expiresAt || 0,
                user: { id: auth.userId }
              })
            );
            window.localStorage.setItem(
              'ekopuncak-session-v1',
              JSON.stringify({
                mode: 'cloud',
                userId: auth.userId,
                accessToken: auth.accessToken,
                user: { id: auth.userId }
              })
            );
          } else {
            window.localStorage.removeItem('ekopuncak-sb-auth');
            window.localStorage.removeItem('ekopuncak-session-v1');
          }
        } catch (e) {}

        var postSolunaDiag = function (type, payload) {
          try {
            if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
              window.ReactNativeWebView.postMessage(
                JSON.stringify(Object.assign({ type: type }, payload || {}))
              );
            }
          } catch (e) {}
        };

        window.addEventListener('error', function (ev) {
          try {
            var msg = (ev && (ev.message || (ev.error && ev.error.message))) || 'Kesalahan runtime JavaScript di Soluna 3D.';
            var target = ev && ev.target;
            if (!ev.message && target && target.tagName) {
              var resUrl = String(target.src || target.href || '');
              var lowerResUrl = resUrl.toLowerCase();
              if (
                lowerResUrl &&
                (lowerResUrl.indexOf('soluna.js') !== -1 ||
                  lowerResUrl.indexOf('soluna.css') !== -1 ||
                  lowerResUrl.indexOf('chunks/') !== -1 ||
                  lowerResUrl.indexOf('.vrm') !== -1)
              ) {
                msg = 'Gagal memuat aset Soluna: ' + resUrl;
              } else {
                return;
              }
            }
            postSolunaDiag('SOLUNA_ERROR', {
              message: String(msg).slice(0, 320),
              source: String((ev && ev.filename) || '').slice(0, 200),
              lineno: Number((ev && ev.lineno) || 0)
            });
          } catch (e) {}
        }, true);

        var readyPosted = false;
        var markSolunaReady = function () {
          if (readyPosted) return;
          readyPosted = true;
          postSolunaDiag('SOLUNA_READY', { href: String(window.location && window.location.href || '') });
        };

        var checkSolunaDomMounted = function () {
          try {
            var root = document.getElementById('soluna-root');
            if (!root) return false;
            if (root.querySelector('main.soluna-root, canvas, header')) {
              markSolunaReady();
              return true;
            }
          } catch (e) {}
          return false;
        };

        if (typeof document !== 'undefined') {
          var startReadyWatch = function () {
            if (checkSolunaDomMounted()) return;
            try {
              var root = document.getElementById('soluna-root');
              if (root && typeof MutationObserver === 'function') {
                var mo = new MutationObserver(function () {
                  if (checkSolunaDomMounted()) {
                    try { mo.disconnect(); } catch (e) {}
                  }
                });
                mo.observe(root, { childList: true, subtree: true });
                setTimeout(function () {
                  try { mo.disconnect(); } catch (e) {}
                }, 12000);
              }
            } catch (e) {}
          };
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startReadyWatch, { once: true });
          } else {
            startReadyWatch();
          }
        }

        window.addEventListener('unhandledrejection', function (ev) {
          try {
            var reason = ev && ev.reason;
            var msg =
              (reason && typeof reason === 'object' && reason.message)
                ? reason.message
                : String(reason || 'Unhandled Promise rejection di Soluna 3D.');
            postSolunaDiag('SOLUNA_ERROR', {
              message: String(msg).slice(0, 320),
              source: 'unhandledrejection',
              lineno: 0
            });
          } catch (e) {}
        });

        var pendingTokens = {};
        var tokenSeq = 0;

        window.__SOLUNA_RESOLVE_TOKEN_BRIDGE__ = function (reqId, payload) {
          var entry = pendingTokens[reqId];
          if (!entry) return;
          delete pendingTokens[reqId];
          if (entry.timer) clearTimeout(entry.timer);
          entry.resolve(payload || { ok: false, status: 500, error: 'Respons bridge kosong.' });
        };

        window.__SOLUNA_REQUEST_TOKEN__ = function (endpoint) {
          return new Promise(function (resolve, reject) {
            if (!window.ReactNativeWebView || typeof window.ReactNativeWebView.postMessage !== 'function') {
              reject(new Error('ReactNativeWebView tidak tersedia'));
              return;
            }
            tokenSeq += 1;
            var reqId = 'soluna_tok_' + Date.now() + '_' + tokenSeq;
            var timer = setTimeout(function () {
              if (!pendingTokens[reqId]) return;
              delete pendingTokens[reqId];
              resolve({ ok: false, status: 504, error: 'Waktu permintaan token Soluna habis.' });
            }, 15000);
            pendingTokens[reqId] = { resolve: resolve, timer: timer };
            window.ReactNativeWebView.postMessage(
              JSON.stringify({
                type: 'SOLUNA_FETCH_TOKEN',
                requestId: reqId,
                endpoint: String(endpoint || '')
              })
            );
          });
        };
      } catch (err) {}
    })();
    true;
  `;
}

export function startSolunaLocalServer({ onProgress = null } = {}) {
  const run = async () => {
    const staticMod = loadStaticServerModule();
    const fsMod = loadFsModule();
    if (!staticMod || !fsMod) {
      throw new Error(
        'Modul native local server Soluna belum tersedia di runtime ini (Expo Go tidak mendukung modul C/C++ native). Bangun Expo Development Build (npx expo prebuild / eas build --profile development).'
      );
    }

    // Hentikan server sebelumnya bila masih aktif (Lighttpd hanya mengizinkan 1 instance per proses)
    const lingering =
      activeServerInstance ||
      (typeof staticMod.getActiveServer === 'function' ? staticMod.getActiveServer() : null);
    if (lingering) {
      activeServerInstance = null;
      try {
        await lingering.stop();
      } catch (e) {}
    }

    const fileDir = await prepareSolunaAssetDirectory(staticMod, fsMod, onProgress);

    const server = new staticMod.Server({
      fileDir,
      hostname: SOLUNA_LOOPBACK_HOST,
      port: 0,
      stopInBackground: false,
      extraConfig: SOLUNA_LIGHTTPD_EXTRA_CONFIG,
    });

    activeServerInstance = server;
    try {
      const origin = String((await server.start()) || '').replace(/\/+$/, '');
      await verifyLoopbackServerReady(origin);
      return {
        origin,
        fileDir,
        server,
      };
    } catch (err) {
      if (activeServerInstance === server) {
        activeServerInstance = null;
      }
      try {
        await server.stop();
      } catch (e) {}
      throw err;
    }
  };

  const next = lifecycleQueue.then(run, run);
  lifecycleQueue = next.catch(() => {});
  return next;
}

export function stopSolunaLocalServer() {
  const run = async () => {
    const staticMod = loadStaticServerModule();
    const target =
      activeServerInstance ||
      (staticMod && typeof staticMod.getActiveServer === 'function'
        ? staticMod.getActiveServer()
        : null);
    activeServerInstance = null;
    if (target && typeof target.stop === 'function') {
      try {
        await target.stop();
      } catch (e) {}
    }
  };

  const next = lifecycleQueue.then(run, run);
  lifecycleQueue = next.catch(() => {});
  return next;
}
