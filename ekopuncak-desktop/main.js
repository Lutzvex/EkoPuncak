// Electron main process: serves web-dist via app://ekopuncak with path-traversal guard,
// disables Service Workers, cleans stale caches on version change, handles navigation aborts
// safely without cross-scheme races, and provides non-looping crash/load recovery.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, desktopCapturer, dialog, ipcMain, protocol, session, shell } = require('electron');

const APP_SCHEME = 'app';
const APP_HOST = 'ekopuncak';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const AUTH_PROTOCOL_SCHEME = 'ekopuncak';
const AUTH_CALLBACK_IPC_CHANNEL = 'ekopuncak:auth-callback';
const DESKTOP_WEB_ORIGIN = 'https://www.ekopuncak.my.id';
const DESKTOP_WEB_REFERER = `${DESKTOP_WEB_ORIGIN}/`;
const START_URL = `${APP_ORIGIN}/app.html`;
const LOGIN_URL = `${APP_ORIGIN}/login.html?mode=login`;
const OFFLINE_URL = `${APP_ORIGIN}/offline.html`;
const RUNTIME_STATE_FILE = '.desktop-runtime-state.json';
const CACHE_SCHEMA_VERSION = 2;
const MAX_LOG_BYTES = 256 * 1024;

const ALLOWED_OAUTH_HOSTS = new Set([
  'tpmlnvzildurclxxdqkj.supabase.co',
  'accounts.google.com',
  'www.ekopuncak.my.id',
  'ekopuncak.my.id',
]);
const YOUTUBE_EMBED_URLS = Object.freeze([
  'https://www.youtube.com/*',
  'https://youtube.com/*',
  'https://www.youtube-nocookie.com/*',
  'https://youtube-nocookie.com/*',
  'https://m.youtube.com/*',
]);
const RELEASES_URL = 'https://github.com/Lutzvex/EkoPuncak/releases/latest';
const WEB_DIST_DIR = path.resolve(__dirname, 'web-dist');
const WELCOME_HTML_FILE = path.resolve(__dirname, 'welcome.html');
const ONBOARDING_HTML_FILE = path.resolve(__dirname, 'onboarding.html');
const OFFLINE_HTML_FILE = path.resolve(__dirname, 'offline.html');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.pdf': 'application/pdf',
  '.vrm': 'model/gltf-binary',
  '.glb': 'model/gltf-binary',
});

/* Wajib didaftarkan sebelum app.whenReady() */
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

if (process.platform === 'win32') {
  try {
    app.setAppUserModelId('com.ekopuncak.desktop');
  } catch (e) {}
}

let mainWindow = null;
let pendingAuthCallbackUrl = '';
let consecutiveRecoveryLoads = 0;
let lastRecoveryAt = 0;
let recoveryInFlight = false;
let unresponsiveDialogOpen = false;
let gpuCrashCount = 0;

function appendDesktopLog(level, message, meta) {
  try {
    const logDir = path.join(app.getPath('userData'), 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const logFile = path.join(logDir, 'desktop-main.log');
    try {
      const st = fs.statSync(logFile);
      if (st.size > MAX_LOG_BYTES) {
        const oldFile = path.join(logDir, 'desktop-main.old.log');
        try { fs.unlinkSync(oldFile); } catch (e) {}
        fs.renameSync(logFile, oldFile);
      }
    } catch (e) {}
    const ts = new Date().toISOString();
    const extra = meta !== undefined ? ` ${JSON.stringify(meta)}` : '';
    fs.appendFileSync(logFile, `[${ts}] [${level}] ${message}${extra}\n`, 'utf8');
  } catch (e) {}
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((resolve) => setTimeout(resolve, ms)),
  ]);
}

function isAbortedNavigationError(err) {
  if (!err) return false;
  if (err.errno === -3 || err.code === 'ERR_ABORTED') return true;
  const msg = String(err.message || err || '');
  return /ERR_ABORTED|\(-3\)/i.test(msg);
}

function isRecoveryUrl(rawUrl) {
  const s = String(rawUrl || '').toLowerCase();
  return (
    s.startsWith(`${OFFLINE_URL}`) ||
    s.includes('/offline.html') ||
    s.startsWith('data:text/html')
  );
}

function isValidAuthCallbackUrl(rawUrl) {
  const str = String(rawUrl || '').trim();
  if (!str || str.length > 4096) return false;
  try {
    const parsed = new URL(str);
    if (parsed.protocol !== `${AUTH_PROTOCOL_SCHEME}:`) return false;
    const host = String(parsed.hostname || '').toLowerCase();
    const pathname = String(parsed.pathname || '').toLowerCase();
    return host === 'auth-callback' || pathname === '/auth-callback' || pathname.startsWith('/auth-callback/');
  } catch (e) {
    return false;
  }
}

function extractDeepLinkUrl(argv) {
  if (!Array.isArray(argv)) return '';
  for (const arg of argv) {
    if (typeof arg !== 'string') continue;
    const cleaned = arg.trim().replace(/^["']|["']$/g, '');
    if (/^ekopuncak:\/\//i.test(cleaned) && isValidAuthCallbackUrl(cleaned)) {
      return cleaned;
    }
  }
  return '';
}

function isAllowedExternalOAuthUrl(rawUrl) {
  const str = String(rawUrl || '').trim();
  if (!str || str.length > 4096) return false;
  try {
    const parsed = new URL(str);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_OAUTH_HOSTS.has(parsed.hostname.toLowerCase());
  } catch (e) {
    return false;
  }
}

function registerDeepLinkProtocol() {
  try {
    if (process.defaultApp) {
      if (process.argv.length >= 2) {
        app.setAsDefaultProtocolClient(
          AUTH_PROTOCOL_SCHEME,
          process.execPath,
          [path.resolve(process.argv[1])]
        );
      }
    } else {
      app.setAsDefaultProtocolClient(AUTH_PROTOCOL_SCHEME);
    }
  } catch (e) {
    appendDesktopLog('WARN', 'Gagal mendaftarkan protokol ekopuncak://', { error: e && e.message });
  }
}

function focusMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  if (process.platform === 'win32') {
    try {
      mainWindow.setAlwaysOnTop(true);
      mainWindow.focus();
      mainWindow.setAlwaysOnTop(false);
    } catch (e) {
      mainWindow.focus();
    }
  } else {
    mainWindow.focus();
  }
}

function safeLoadUrl(win, targetUrl, opts = {}) {
  if (!win || win.isDestroyed()) return Promise.resolve(false);
  return win
    .loadURL(targetUrl)
    .then(() => true)
    .catch((err) => {
      if (isAbortedNavigationError(err)) {
        // Redirect cepat (mis. app.html -> login.html -> welcome.html) membatalkan load sebelumnya secara normal.
        // Jangan pernah memanggil loadFile/loadURL lain pada ERR_ABORTED agar tidak memicu race navigation crash.
        return false;
      }
      appendDesktopLog('ERROR', 'safeLoadUrl gagal', {
        targetUrl,
        code: err && err.code,
        errno: err && err.errno,
        message: err && err.message,
      });
      if (!opts.isRecovery && !isRecoveryUrl(targetUrl)) {
        scheduleRecoveryPage(win, 'load_error', (err && (err.code || err.message)) || 'Gagal memuat halaman');
      }
      return false;
    });
}

function buildFallbackRecoveryDataUrl(reason, detail) {
  const esc = (v) =>
    String(v || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const title = reason === 'renderer_crash'
    ? 'Tampilan Aplikasi Terhenti'
    : 'Gagal Memuat EkoPuncak';
  const desc = detail
    ? `Kendala: ${esc(detail)}. Klik tombol di bawah untuk memuat ulang tanpa kehilangan akun cloud Anda.`
    : 'Terjadi kendala saat memuat halaman aplikasi. Klik tombol di bawah untuk mencoba kembali.';
  const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>EkoPuncak — Pemulihan</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0b1220;color:#f8fafc;padding:24px}.card{max-width:440px;width:100%;background:#111c33;border:1px solid rgba(148,163,184,.25);border-radius:18px;padding:28px;text-align:center}h1{margin:0 0 10px;font-size:20px}p{margin:0 0 20px;font-size:14px;line-height:1.6;color:#cbd5e1}button{width:100%;padding:12px 16px;border:0;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px}.primary{background:#10b981;color:#fff}.secondary{background:#1e293b;color:#e2e8f0;border:1px solid rgba(148,163,184,.3)}</style></head><body><main class="card"><h1>${title}</h1><p>${desc}</p><button class="primary" onclick="location.replace('${START_URL}')">Coba Muat Ulang</button><button class="secondary" onclick="location.replace('${LOGIN_URL}')">Buka Halaman Masuk</button></main></body></html>`;
  return `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
}

function scheduleRecoveryPage(win, reason, detail) {
  if (!win || win.isDestroyed() || recoveryInFlight) return;
  const now = Date.now();
  if (now - lastRecoveryAt < 1500) {
    return;
  }
  if (now - lastRecoveryAt > 30000) {
    consecutiveRecoveryLoads = 0;
  }
  consecutiveRecoveryLoads += 1;
  lastRecoveryAt = now;

  // Cegah infinite recovery loop: bila halaman pemulihan gagal berulang, tampilkan halaman data: statis sekali saja.
  if (consecutiveRecoveryLoads > 3) {
    appendDesktopLog('WARN', 'Recovery limit tercapai, menghentikan pemuatan ulang otomatis', {
      reason,
      detail,
      consecutiveRecoveryLoads,
    });
    return;
  }

  recoveryInFlight = true;
  setTimeout(() => {
    recoveryInFlight = false;
    if (!win || win.isDestroyed()) return;
    if (!win.isVisible()) win.show();

    const params = new URLSearchParams();
    if (reason) params.set('reason', String(reason).slice(0, 64));
    if (detail) params.set('detail', String(detail).slice(0, 180));
    const recoveryUrl = `${OFFLINE_URL}?${params.toString()}`;

    if (consecutiveRecoveryLoads >= 3) {
      safeLoadUrl(win, buildFallbackRecoveryDataUrl(reason, detail), { isRecovery: true });
      return;
    }

    safeLoadUrl(win, recoveryUrl, { isRecovery: true }).then((ok) => {
      if (!ok && win && !win.isDestroyed()) {
        const cur = String(win.webContents.getURL() || '');
        if (!isRecoveryUrl(cur)) {
          safeLoadUrl(win, buildFallbackRecoveryDataUrl(reason, detail), { isRecovery: true });
        }
      }
    });
  }, 50);
}

async function clearDesktopCaches({ includeHttpAndCodeCache = false } = {}) {
  const ses = session.defaultSession;
  if (!ses) return;

  // Selalu bersihkan Service Worker & CacheStorage (aset desktop sudah lokal di web-dist/)
  const storages = includeHttpAndCodeCache
    ? ['serviceworkers', 'cachestorage', 'shadercache']
    : ['serviceworkers', 'cachestorage'];

  const tasks = [
    ses.clearStorageData({ storages }).catch((e) => {
      appendDesktopLog('WARN', 'clearStorageData gagal', { error: e && e.message });
    }),
  ];

  if (includeHttpAndCodeCache) {
    tasks.push(
      ses.clearCache().catch((e) => {
        appendDesktopLog('WARN', 'clearCache gagal', { error: e && e.message });
      })
    );
    if (typeof ses.clearCodeCaches === 'function') {
      tasks.push(
        ses.clearCodeCaches({}).catch((e) => {
          appendDesktopLog('WARN', 'clearCodeCaches gagal', { error: e && e.message });
        })
      );
    }
  }

  await withTimeout(Promise.all(tasks), 4000);
}

async function ensureCleanCacheOnStartup() {
  const currentVersion = app.getVersion();
  const statePath = path.join(app.getPath('userData'), RUNTIME_STATE_FILE);
  let prevState = null;

  try {
    if (fs.existsSync(statePath)) {
      prevState = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    }
  } catch (e) {
    prevState = null;
  }

  const versionChanged =
    !prevState ||
    prevState.version !== currentVersion ||
    Number(prevState.cacheSchema) !== CACHE_SCHEMA_VERSION;

  await clearDesktopCaches({ includeHttpAndCodeCache: versionChanged });

  if (versionChanged) {
    appendDesktopLog('INFO', 'Cache lama & Service Worker dibersihkan saat pergantian versi/skema', {
      previousVersion: (prevState && prevState.version) || null,
      currentVersion,
      cacheSchema: CACHE_SCHEMA_VERSION,
    });
    try {
      const nextState = {
        version: currentVersion,
        cacheSchema: CACHE_SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
      };
      const tmpPath = `${statePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(nextState, null, 2), 'utf8');
      fs.renameSync(tmpPath, statePath);
    } catch (e) {
      appendDesktopLog('WARN', 'Gagal menyimpan runtime state versi', { error: e && e.message });
    }
  }
}

function handleIncomingAuthCallback(rawUrl) {
  if (!isValidAuthCallbackUrl(rawUrl)) return false;
  pendingAuthCallbackUrl = String(rawUrl).trim();
  focusMainWindow();

  if (!mainWindow || mainWindow.isDestroyed()) {
    return true;
  }

  const currentUrl = String(mainWindow.webContents.getURL() || '');
  const onLoginPage = /^app:\/\/ekopuncak\/login(?:\.html)?(?:[?#]|$)/i.test(currentUrl);
  if (onLoginPage && !mainWindow.webContents.isLoading()) {
    mainWindow.webContents.send(AUTH_CALLBACK_IPC_CHANNEL, pendingAuthCallbackUrl);
  } else if (!onLoginPage) {
    safeLoadUrl(mainWindow, `${APP_ORIGIN}/login.html?mode=login&oauth_callback=1`);
  }
  return true;
}

function registerAuthIpcHandlers() {
  ipcMain.handle('ekopuncak:open-external-oauth', async (_event, rawUrl) => {
    if (!isAllowedExternalOAuthUrl(rawUrl)) {
      return { ok: false, error: 'URL autentikasi Google tidak diizinkan.' };
    }
    try {
      await shell.openExternal(String(rawUrl).trim());
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: (err && err.message) || 'Gagal membuka browser bawaan untuk masuk dengan Google.',
      };
    }
  });

  ipcMain.handle('ekopuncak:open-meeting-url', async (_event, rawUrl) => {
    const validUrl = validateAllowedMeetingUrl(rawUrl);
    if (!validUrl) {
      return {
        ok: false,
        error: 'Tautan rapat tidak diizinkan. Gunakan HTTPS Google Meet, Zoom, Microsoft Teams, atau LiveKit.',
      };
    }
    try {
      await shell.openExternal(validUrl);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: (err && err.message) || 'Gagal membuka browser bawaan untuk ruang rapat.',
      };
    }
  });

  ipcMain.handle('ekopuncak:consume-pending-auth-callback', () => {
    const url = pendingAuthCallbackUrl;
    pendingAuthCallbackUrl = '';
    return url;
  });

  ipcMain.handle('ekopuncak:recover-app', async (_event, opts = {}) => {
    try {
      await clearDesktopCaches({ includeHttpAndCodeCache: true });
      consecutiveRecoveryLoads = 0;
      const target = opts && opts.target === 'app' ? START_URL : LOGIN_URL;
      if (mainWindow && !mainWindow.isDestroyed()) {
        setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            safeLoadUrl(mainWindow, target);
          }
        }, 40);
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err && err.message) || 'Gagal memulihkan cache aplikasi.' };
    }
  });
}

function tryResolveFileWithin(baseDir, relPath) {
  const fullPath = path.resolve(baseDir, relPath);
  const rootPrefix = baseDir.endsWith(path.sep) ? baseDir : `${baseDir}${path.sep}`;
  if (!fullPath.startsWith(rootPrefix)) {
    return null;
  }
  try {
    const stat = fs.statSync(fullPath);
    if (!stat.isFile()) return null;
    return fullPath;
  } catch (e) {
    return null;
  }
}

function resolveSafeWebDistFile(rawPathname) {
  let decodedPath = '/';
  try {
    decodedPath = decodeURIComponent(String(rawPathname || '/'));
  } catch (e) {
    return null;
  }

  // Normalisasi rute ramah desktop (tanpa landing page)
  const cleanRoute = decodedPath.replace(/\\+/g, '/');
  if (
    cleanRoute === '/welcome' ||
    cleanRoute === '/welcome/' ||
    cleanRoute === '/welcome.html'
  ) {
    try {
      const stat = fs.statSync(WELCOME_HTML_FILE);
      return stat.isFile() ? WELCOME_HTML_FILE : null;
    } catch (e) {
      return null;
    }
  }
  if (
    cleanRoute === '/onboarding' ||
    cleanRoute === '/onboarding/' ||
    cleanRoute === '/onboarding.html'
  ) {
    try {
      const stat = fs.statSync(ONBOARDING_HTML_FILE);
      return stat.isFile() ? ONBOARDING_HTML_FILE : null;
    } catch (e) {
      return null;
    }
  }
  if (
    cleanRoute === '/offline' ||
    cleanRoute === '/offline/' ||
    cleanRoute === '/offline.html'
  ) {
    try {
      const stat = fs.statSync(OFFLINE_HTML_FILE);
      return stat.isFile() ? OFFLINE_HTML_FILE : null;
    } catch (e) {
      return null;
    }
  }

  let mappedPath = cleanRoute;
  if (
    cleanRoute === '/' ||
    cleanRoute === '/app' ||
    cleanRoute === '/app/' ||
    cleanRoute === '/index.html'
  ) {
    mappedPath = '/app.html';
  } else if (cleanRoute === '/login' || cleanRoute === '/login/') {
    mappedPath = '/login.html';
  } else if (cleanRoute === '/soluna' || cleanRoute === '/soluna/') {
    mappedPath = '/soluna.html';
  } else if (cleanRoute === '/privacy' || cleanRoute === '/privacy/') {
    mappedPath = '/privacy.html';
  } else if (cleanRoute === '/terms' || cleanRoute === '/terms/') {
    mappedPath = '/terms.html';
  }

  const relPath = mappedPath.replace(/^\/+/, '');
  if (!relPath || relPath.includes('\0')) return null;

  // Blokir Service Worker di lingkungan Electron Desktop
  if (relPath.toLowerCase() === 'sw.js') {
    return null;
  }

  // Tolak akses ke file tersembunyi / .env / path traversal
  const segments = relPath.split('/');
  if (segments.some((seg) => seg === '..' || seg.startsWith('.'))) {
    return null;
  }

  // 1. Cari langsung di root web-dist/
  const directHit = tryResolveFileWithin(WEB_DIST_DIR, relPath);
  if (directHit) return directHit;

  // 2. Fallback pencarian ke web-dist/public/ (mengikuti perilaku static serving Vercel)
  const publicDir = path.join(WEB_DIST_DIR, 'public');
  return tryResolveFileWithin(publicDir, relPath);
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    let parsed;
    try {
      parsed = new URL(request.url);
    } catch (e) {
      return new Response('Bad Request', { status: 400 });
    }

    if (parsed.hostname.toLowerCase() !== APP_HOST) {
      return new Response('Not Found', { status: 404 });
    }

    const pathnameLower = String(parsed.pathname || '').toLowerCase();

    // Service Worker tidak pernah aktif di Desktop Electron (seluruh aset sudah lokal)
    if (pathnameLower === '/sw.js') {
      return new Response('/* Service Worker disabled in EkoPuncak Desktop */', {
        status: 404,
        headers: {
          'Content-Type': 'text/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    // Stub ringan untuk Vercel Web Analytics agar tidak menghasilkan 404 di DevTools Desktop
    if (pathnameLower === '/_vercel/insights/script.js') {
      return new Response('/* analytics disabled in desktop shell */', {
        status: 200,
        headers: {
          'Content-Type': 'text/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }

    const targetFile = resolveSafeWebDistFile(parsed.pathname);
    if (!targetFile) {
      return new Response('Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const ext = path.extname(targetFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    try {
      const data = await fs.promises.readFile(targetFile);
      return new Response(request.method === 'HEAD' ? null : data, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'no-store',
        },
      });
    } catch (err) {
      appendDesktopLog('ERROR', 'Gagal membaca aset web-dist', {
        pathname: parsed.pathname,
        error: err && err.message,
      });
      return new Response('Internal Server Error', { status: 500 });
    }
  });
}

const MEETING_SUBDOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

function validateAllowedMeetingUrl(rawUrl) {
  const raw = String(rawUrl ?? '');
  if (/[\u0000-\u001F\u007F]/.test(raw)) return null;
  const cleaned = raw.trim();
  if (!cleaned || cleaned.length > 500 || /\s/.test(cleaned)) return null;
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch (e) {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== '443') return null;

  const host = String(parsed.hostname || '').toLowerCase().replace(/\.$/, '');
  if (!host) return null;

  const allowedExact =
    host === 'meet.google.com' ||
    host === 'teams.microsoft.com' ||
    host === 'teams.live.com' ||
    host === 'meet.livekit.io' ||
    host === 'zoom.us';

  const allowedZoomSub =
    host.endsWith('.zoom.us') &&
    host
      .slice(0, -'.zoom.us'.length)
      .split('.')
      .every((label) => MEETING_SUBDOMAIN_LABEL_RE.test(label));

  const allowedLiveKitSub =
    host.endsWith('.livekit.cloud') &&
    host
      .slice(0, -'.livekit.cloud'.length)
      .split('.')
      .every((label) => MEETING_SUBDOMAIN_LABEL_RE.test(label));

  if (!allowedExact && !allowedZoomSub && !allowedLiveKitSub) return null;
  return parsed.toString();
}

function isExternalHttpUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch (e) {
    return false;
  }
}

function createMainWindow() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 960,
    minHeight: 640,
    title: 'EkoPuncak',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    backgroundColor: '#0b1220',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Safety fallback agar jendela selalu muncul walau terjadi redirect cepat sebelum first paint
  const showFallbackTimer = setTimeout(() => {
    if (win && !win.isDestroyed() && !win.isVisible()) {
      win.show();
    }
  }, 2500);

  win.once('ready-to-show', () => {
    clearTimeout(showFallbackTimer);
    if (!win.isDestroyed()) win.show();
  });

  // Link eksternal & rapat live (target="_blank" atau window.open ke https://) dibuka di browser bawaan OS
  win.webContents.setWindowOpenHandler(({ url }) => {
    const validMeetingUrl = validateAllowedMeetingUrl(url);
    if (validMeetingUrl) {
      shell.openExternal(validMeetingUrl).catch(() => {});
      return { action: 'deny' };
    }
    if (isExternalHttpUrl(url)) {
      shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    }
    if (String(url || '').startsWith(APP_ORIGIN)) {
      safeLoadUrl(win, url);
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (isValidAuthCallbackUrl(targetUrl)) {
      event.preventDefault();
      handleIncomingAuthCallback(targetUrl);
      return;
    }
    if (isExternalHttpUrl(targetUrl)) {
      event.preventDefault();
      shell.openExternal(targetUrl).catch(() => {});
    }
  });

  // Reset penghitung recovery setiap kali halaman normal berhasil dimuat
  win.webContents.on('did-finish-load', () => {
    const currentUrl = String(win.webContents.getURL() || '');
    if (currentUrl.startsWith(APP_ORIGIN) && !isRecoveryUrl(currentUrl)) {
      consecutiveRecoveryLoads = 0;
    }
  });

  // Fallback ke offline.html via protokol app:// (bukan file://) jika main frame gagal dimuat (bukan ERR_ABORTED)
  win.webContents.on('did-fail-load', (_event, errorCode, errorDesc, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    if (isRecoveryUrl(validatedURL)) return;
    appendDesktopLog('ERROR', 'did-fail-load main frame', {
      errorCode,
      errorDesc,
      validatedURL,
    });
    scheduleRecoveryPage(win, 'load_error', `${errorDesc || 'Gagal memuat'} (${errorCode})`);
  });

  // Tangani renderer crash secara terkendali tanpa auto-relaunch loop
  win.webContents.on('render-process-gone', (_event, details) => {
    const reason = (details && details.reason) || 'crashed';
    const exitCode = details && details.exitCode;
    appendDesktopLog('ERROR', 'render-process-gone', { reason, exitCode });
    if (reason === 'clean-exit') return;
    scheduleRecoveryPage(win, 'renderer_crash', `Renderer terhenti (${reason})`);
  });

  // Deteksi window freeze secara elegan tanpa auto-kill/restart loop
  let unresponsiveTimer = null;
  win.on('unresponsive', () => {
    appendDesktopLog('WARN', 'Window menjadi tidak responsif');
    if (unresponsiveTimer || unresponsiveDialogOpen) return;
    unresponsiveTimer = setTimeout(() => {
      unresponsiveTimer = null;
      if (!win || win.isDestroyed() || unresponsiveDialogOpen) return;
      unresponsiveDialogOpen = true;
      dialog
        .showMessageBox(win, {
          type: 'warning',
          title: 'EkoPuncak Sedang Sibuk',
          message: 'Halaman EkoPuncak tidak merespons sementara waktu.',
          detail: 'Anda dapat menunggu beberapa detik atau memuat ulang ke halaman masuk dengan cache bersih.',
          buttons: ['Tunggu', 'Bersihkan Cache & Muat Ulang'],
          defaultId: 0,
          cancelId: 0,
        })
        .then(async ({ response }) => {
          unresponsiveDialogOpen = false;
          if (response === 1 && win && !win.isDestroyed()) {
            await clearDesktopCaches({ includeHttpAndCodeCache: true });
            safeLoadUrl(win, LOGIN_URL);
          }
        })
        .catch(() => {
          unresponsiveDialogOpen = false;
        });
    }, 8000);
  });

  win.on('responsive', () => {
    if (unresponsiveTimer) {
      clearTimeout(unresponsiveTimer);
      unresponsiveTimer = null;
    }
  });

  win.on('closed', () => {
    clearTimeout(showFallbackTimer);
    if (unresponsiveTimer) {
      clearTimeout(unresponsiveTimer);
      unresponsiveTimer = null;
    }
    if (mainWindow === win) mainWindow = null;
  });

  const initialUrl = pendingAuthCallbackUrl
    ? `${APP_ORIGIN}/login.html?mode=login&oauth_callback=1`
    : START_URL;
  safeLoadUrl(win, initialUrl);

  mainWindow = win;
  return win;
}

function setupAutoUpdater(win) {
  if (!app.isPackaged) return;

  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (e) {
    return;
  }
  if (!autoUpdater) return;

  const isMac = process.platform === 'darwin';
  autoUpdater.autoDownload = !isMac;
  autoUpdater.autoInstallOnAppQuit = !isMac;

  // Tangani error jaringan/offline diam-diam agar tidak mengganggu pengguna
  autoUpdater.on('error', (err) => {
    appendDesktopLog('WARN', 'autoUpdater error', { error: err && err.message });
  });

  autoUpdater.on('update-available', (info) => {
    const ver = (info && info.version) ? `v${info.version}` : 'versi terbaru';
    if (isMac) {
      dialog
        .showMessageBox(win || undefined, {
          type: 'info',
          title: 'Pembaruan EkoPuncak Tersedia',
          message: `EkoPuncak ${ver} sudah tersedia untuk macOS.`,
          detail: 'Klik "Buka Halaman Rilis" untuk mengunduh installer .dmg versi terbaru.',
          buttons: ['Buka Halaman Rilis', 'Nanti Saja'],
          defaultId: 0,
          cancelId: 1,
        })
        .then(({ response }) => {
          if (response === 0) {
            shell.openExternal(RELEASES_URL).catch(() => {});
          }
        })
        .catch(() => {});
    }
  });

  autoUpdater.on('update-downloaded', (info) => {
    const ver = (info && info.version) ? `v${info.version}` : 'versi terbaru';
    dialog
      .showMessageBox(win || undefined, {
        type: 'info',
        title: 'Pembaruan Siap Dipasang',
        message: `EkoPuncak ${ver} selesai diunduh.`,
        detail: 'Mulai ulang aplikasi sekarang untuk memasang pembaruan terbaru.',
        buttons: ['Mulai Ulang & Pasang', 'Nanti Saat Tutup'],
        defaultId: 0,
        cancelId: 1,
      })
      .then(({ response }) => {
        if (response === 0) {
          autoUpdater.quitAndInstall();
        }
      })
      .catch(() => {});
  });

  setTimeout(() => {
    autoUpdater.checkForUpdates().catch(() => {});
  }, 5000);
}

function setupYoutubeEmbedHeaders() {
  session.defaultSession.webRequest.onBeforeSendHeaders(
    { urls: [...YOUTUBE_EMBED_URLS] },
    (details, callback) => {
      const headers = { ...(details.requestHeaders || {}) };

      // Hapus header Referer lama (case-insensitive) lalu pasang Referer HTTPS resmi
      for (const key of Object.keys(headers)) {
        if (key.toLowerCase() === 'referer') {
          delete headers[key];
        }
      }
      headers['Referer'] = DESKTOP_WEB_REFERER;

      // Ganti Origin app://ekopuncak atau null ke Origin HTTPS resmi
      for (const key of Object.keys(headers)) {
        if (key.toLowerCase() === 'origin') {
          const val = String(headers[key] || '').trim().toLowerCase();
          if (val === APP_ORIGIN || val === 'null' || val === '') {
            delete headers[key];
            headers['Origin'] = DESKTOP_WEB_ORIGIN;
          }
        }
      }

      callback({ requestHeaders: headers });
    }
  );
}

const ALLOWED_MEDIA_PERMISSIONS = new Set([
  'media',
  'audioCapture',
  'videoCapture',
  'display-capture',
  'microphone',
  'camera',
  'mediaKeySystem',
]);

function isTrustedDesktopAppOrigin(rawUrl) {
  const str = String(rawUrl || '').trim().toLowerCase();
  return str === APP_ORIGIN || str.startsWith(`${APP_ORIGIN}/`);
}

function setupMediaAndScreenPermissions() {
  const ses = session.defaultSession;
  if (!ses) return;

  // Izinkan mikrofon, kamera, dan screen share khusus dari origin app://ekopuncak (termasuk /soluna)
  ses.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const reqUrl = (details && details.requestingUrl) || (webContents && webContents.getURL()) || '';
    const allowed = ALLOWED_MEDIA_PERMISSIONS.has(permission) && isTrustedDesktopAppOrigin(reqUrl);
    callback(allowed);
  });

  ses.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    const originToCheck = requestingOrigin || (webContents && webContents.getURL()) || '';
    return ALLOWED_MEDIA_PERMISSIONS.has(permission) && isTrustedDesktopAppOrigin(originToCheck);
  });

  // Izinkan navigator.mediaDevices.getDisplayMedia() pada halaman /soluna untuk Share Screen ke Gemini Live
  if (typeof ses.setDisplayMediaRequestHandler === 'function') {
    ses.setDisplayMediaRequestHandler((request, callback) => {
      const originUrl =
        (request && request.frame && request.frame.url) ||
        (request && request.securityOrigin) ||
        '';
      if (!isTrustedDesktopAppOrigin(originUrl)) {
        callback({});
        return;
      }

      desktopCapturer
        .getSources({ types: ['screen', 'window'] })
        .then((sources) => {
          if (Array.isArray(sources) && sources.length > 0 && sources[0]) {
            callback({ video: sources[0] });
          } else {
            callback({});
          }
        })
        .catch((err) => {
          appendDesktopLog('WARN', 'desktopCapturer gagal mengambil sumber layar', {
            error: err && err.message,
          });
          callback({});
        });
    });
  }
}

const initialDeepLink = extractDeepLinkUrl(process.argv);
if (initialDeepLink) {
  pendingAuthCallbackUrl = initialDeepLink;
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, commandLine) => {
    const deepLink = extractDeepLinkUrl(commandLine);
    if (deepLink) {
      handleIncomingAuthCallback(deepLink);
    } else {
      focusMainWindow();
    }
  });

  // macOS deep-link callback (ekopuncak://auth-callback?...)
  app.on('open-url', (event, url) => {
    event.preventDefault();
    if (isValidAuthCallbackUrl(url)) {
      handleIncomingAuthCallback(url);
    } else {
      focusMainWindow();
    }
  });

  app.on('child-process-gone', (_event, details) => {
    appendDesktopLog('WARN', 'child-process-gone', details || {});
    if (details && details.type === 'GPU') {
      gpuCrashCount += 1;
    }
  });

  app.whenReady().then(async () => {
    registerDeepLinkProtocol();
    registerAppProtocol();
    registerAuthIpcHandlers();
    setupYoutubeEmbedHeaders();
    setupMediaAndScreenPermissions();
    await ensureCleanCacheOnStartup();
    const win = createMainWindow();
    setupAutoUpdater(win);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
