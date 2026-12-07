// Local HTTP Server & Bundled Asset Manager untuk Soluna 3D AI Companion (Opsi B)
// Melayani soluna.html, assets/soluna/*, dan model *.vrm secara lokal melalui loopback 127.0.0.1.
import { Platform } from 'react-native';

export const SOLUNA_BUNDLE_DIR_NAME = 'soluna-bundle';
export const SOLUNA_LOOPBACK_SCHEME = 'http';
export const SOLUNA_LOOPBACK_HOST = '127.0.0.1';
export const SOLUNA_PROD_API_ORIGIN = 'https://www.ekopuncak.my.id';
export const SOLUNA_FALLBACK_API_ORIGIN = 'https://ekopuncak.vercel.app';
export const SOLUNA_TOKEN_PATH = '/api/soluna/token';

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

async function copyAssetDirectoryRecursive(fsMod, assetRelPath, targetAbsPath, progressState) {
  await fsMod.mkdir(targetAbsPath);
  const items = await fsMod.readDirAssets(assetRelPath);
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item || !item.name) continue;
    const nextAssetPath = item.path || `${assetRelPath}/${item.name}`;
    const nextTargetPath = `${targetAbsPath}/${item.name}`;
    if (typeof item.isDirectory === 'function' ? item.isDirectory() : Boolean(item.isDirectory)) {
      await copyAssetDirectoryRecursive(fsMod, nextAssetPath, nextTargetPath, progressState);
    } else {
      await fsMod.copyFileAssets(nextAssetPath, nextTargetPath);
      progressState.copied += 1;
      if (typeof progressState.onProgress === 'function') {
        progressState.onProgress({
          copied: progressState.copied,
          total: progressState.total,
          file: item.name,
        });
      }
    }
  }
}

async function prepareSolunaAssetDirectory(staticMod, fsMod, onProgress) {
  const resolvedDir =
    typeof staticMod.resolveAssetsPath === 'function'
      ? staticMod.resolveAssetsPath(SOLUNA_BUNDLE_DIR_NAME)
      : `${Platform.OS === 'android' ? fsMod.DocumentDirectoryPath : fsMod.MainBundlePath}/${SOLUNA_BUNDLE_DIR_NAME}`;

  // Di iOS, soluna-bundle dibundel langsung sebagai folder reference di MainBundlePath (tanpa ekstraksi)
  if (Platform.OS !== 'android') {
    const htmlOk = await fsMod.exists(`${resolvedDir}/soluna.html`).catch(() => false);
    if (!htmlOk) {
      throw new Error(
        'Aset lokal Soluna belum tertanam di bundle iOS. Jalankan "npm run sync:soluna" lalu "npx expo prebuild".'
      );
    }
    return resolvedDir;
  }

  // Di Android, Lighttpd membutuhkan berkas reguler pada filesystem, sehingga ekstrak 1x per versi hash
  const manifestAssetPath = `${SOLUNA_BUNDLE_DIR_NAME}/soluna-manifest.json`;
  const targetManifestPath = `${resolvedDir}/soluna-manifest.json`;
  const targetHtmlPath = `${resolvedDir}/soluna.html`;
  const targetModelPath = `${resolvedDir}/models/Luna_Uniform.vrm`;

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
      'Aset lokal Soluna belum ditemukan di APK Android. Jalankan "npm run sync:soluna" lalu bangun ulang Development Build (npx expo prebuild / eas build).'
    );
  }

  let needsExtract = true;
  try {
    const [hasHtml, hasModel, hasManifest] = await Promise.all([
      fsMod.exists(targetHtmlPath),
      fsMod.exists(targetModelPath),
      fsMod.exists(targetManifestPath),
    ]);
    if (hasHtml && hasModel && hasManifest && bundledManifest?.bundleHash) {
      const rawExisting = await fsMod.readFile(targetManifestPath, 'utf8');
      const existingManifest = JSON.parse(rawExisting);
      if (existingManifest?.bundleHash === bundledManifest.bundleHash) {
        needsExtract = false;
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
    const totalFiles = Number(bundledManifest?.totalFiles) || 14;
    await copyAssetDirectoryRecursive(fsMod, SOLUNA_BUNDLE_DIR_NAME, resolvedDir, {
      copied: 0,
      total: totalFiles + 1,
      onProgress,
    });
  }

  return resolvedDir;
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

export function buildSolunaOriginWhitelist() {
  return [`${SOLUNA_LOOPBACK_SCHEME}://${SOLUNA_LOOPBACK_HOST}:*`, 'https://*'];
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
export async function fetchSolunaTokenNative(requestedEndpoint = '') {
  const primaryUrl = validateSolunaTokenEndpoint(requestedEndpoint);
  const fallbackUrl = `${SOLUNA_FALLBACK_API_ORIGIN}${SOLUNA_TOKEN_PATH}`;
  const candidates = primaryUrl === fallbackUrl ? [primaryUrl] : [primaryUrl, fallbackUrl];

  let lastStatus = 0;
  let lastError = 'Gagal menghubungi server token Soluna.';

  for (let i = 0; i < candidates.length; i += 1) {
    const url = candidates[i];
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      });
      lastStatus = res.status;
      const data = await res.json().catch(() => ({}));
      if (res.ok && data && typeof data.token === 'string' && data.token.trim()) {
        return { ok: true, status: res.status, token: data.token.trim() };
      }
      lastError = data?.error || `Server token merespons HTTP ${res.status}.`;
      // Jika 4xx (rate limit / bad request), jangan retry ke host cadangan
      if (res.status >= 400 && res.status < 500) {
        return { ok: false, status: res.status, error: lastError };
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
      const origin = await server.start();
      return {
        origin: String(origin || '').replace(/\/+$/, ''),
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
