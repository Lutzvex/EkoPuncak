// Electron main process: serves web-dist via app://ekopuncak with path-traversal guard,
// disables Service Workers, cleans stale caches on version change, handles navigation aborts
// safely without cross-scheme races, and provides non-looping crash/load recovery.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, desktopCapturer, dialog, ipcMain, Menu, protocol, session, shell } = require('electron');
const examGuardHelper = require('./exam-guard-desktop');
const whatsNewStoreHelper = require('./whats-new-store');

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
const RELEASES_BASE_PREFIX = 'https://github.com/Lutzvex/EkoPuncak/releases/';
const GITHUB_RELEASES_API_URL = 'https://api.github.com/repos/Lutzvex/EkoPuncak/releases/latest';
const UPDATER_STATUS_CHANNEL = 'updater-status';
const CHECK_UPDATE_TIMEOUT_MS = 4000;
const DEV_SPLASH_MS = 600;
const APPLY_UPDATE_DELAY_MS = 600;
const PREVIEW_UPDATER_FLAG = '--preview-updater';
const PREVIEW_UPDATER_MANUAL_FLAG = '--preview-updater-manual';
const WEB_DIST_DIR = path.resolve(__dirname, 'web-dist');
const SPLASH_HTML_FILE = path.resolve(__dirname, 'splash.html');
const SPLASH_PRELOAD_FILE = path.resolve(__dirname, 'splash-preload.js');
const WELCOME_HTML_FILE = path.resolve(__dirname, 'welcome.html');
const ONBOARDING_HTML_FILE = path.resolve(__dirname, 'onboarding.html');
const OFFLINE_HTML_FILE = path.resolve(__dirname, 'offline.html');
const CHANGELOG_FILE = path.resolve(__dirname, 'changelog.json');
const WHATS_NEW_CSS_FILE = path.resolve(__dirname, 'whats-new-modal.css');
const APP_ICON_FILE = path.resolve(__dirname, 'build', 'icon.png');
const WHATS_NEW_CSS_ROUTE = '/__desktop/whats-new.css';
const WHATS_NEW_ICON_ROUTE = '/__desktop/icon.png';
const WHATS_NEW_SHOW_CHANNEL = 'ekopuncak:whats-new-show';
const WHATS_NEW_HIDE_CHANNEL = 'ekopuncak:whats-new-hide';
const WHATS_NEW_HOST_CSS = [
  '#ekopuncak-whats-new-host {',
  '  position: fixed !important;',
  '  inset: 0 !important;',
  '  z-index: 2147483000 !important;',
  '  display: block !important;',
  '  margin: 0 !important;',
  '  padding: 0 !important;',
  '  border: 0 !important;',
  '  background: transparent !important;',
  '  pointer-events: auto !important;',
  '  -webkit-app-region: no-drag !important;',
  '}',
  'html.ekopuncak-whats-new-open,',
  'html.ekopuncak-whats-new-open body {',
  '  overflow: hidden !important;',
  '  overscroll-behavior: none !important;',
  '}',
].join('\n');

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
let splashWindow = null;
let mainWindowLaunched = false;
let splashClosedByUser = false;
let isAppQuitting = false;
let isQuittingForUpdate = false;
let waitingForManualAction = false;
let latestSplashStatus = null;
let manualDownloadUrl = RELEASES_URL;
let startupPrepPromise = Promise.resolve();
let updaterCheckTimeout = null;
const activeSplashTimers = new Set();
let pendingAuthCallbackUrl = '';
let consecutiveRecoveryLoads = 0;
let lastRecoveryAt = 0;
let recoveryInFlight = false;
let unresponsiveDialogOpen = false;
let gpuCrashCount = 0;
let whatsNewStore = null;
let pendingWhatsNewPayload = null;
let whatsNewScheduleTimer = null;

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

const examGuardController = examGuardHelper.createExamGuardController({
  platform: process.platform,
  transitionGraceMs: 500,
  logFn: appendDesktopLog,
});

function isAppHtmlUrl(rawUrl) {
  if (!isTrustedDesktopAppOrigin(rawUrl)) return false;
  try {
    const parsed = new URL(String(rawUrl));
    const pathname = String(parsed.pathname || '/').toLowerCase();
    return (
      pathname === '/' ||
      pathname === '/app' ||
      pathname === '/app/' ||
      pathname === '/app.html' ||
      pathname === '/index.html'
    );
  } catch (e) {
    return false;
  }
}

function isTrustedMainWindowSender(event) {
  if (!event || !event.sender || !mainWindow || mainWindow.isDestroyed()) return false;
  if (event.sender !== mainWindow.webContents) return false;
  let senderUrl = '';
  try {
    senderUrl = String(event.sender.getURL() || '');
  } catch (e) {
    return false;
  }
  if (!isTrustedDesktopAppOrigin(senderUrl)) return false;
  const frameUrl = (event.senderFrame && event.senderFrame.url) || '';
  if (frameUrl && !isTrustedDesktopAppOrigin(frameUrl)) return false;
  return true;
}

function clearWhatsNewScheduleTimer() {
  if (whatsNewScheduleTimer) {
    clearTimeout(whatsNewScheduleTimer);
    whatsNewScheduleTimer = null;
  }
}

function hideWhatsNewInMainWindow(reason = 'exam_guard') {
  clearWhatsNewScheduleTimer();
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    mainWindow.webContents.send(WHATS_NEW_HIDE_CHANNEL, { reason: String(reason || 'exam_guard') });
  } catch (e) {}
}

async function pushWhatsNewToMainWindow(payload) {
  if (!payload || !mainWindow || mainWindow.isDestroyed()) return false;
  if (examGuardController.isActive()) return false;
  let currentUrl = '';
  try {
    currentUrl = String(mainWindow.webContents.getURL() || '');
  } catch (e) {
    return false;
  }
  if (!isAppHtmlUrl(currentUrl)) return false;

  try {
    await mainWindow.webContents.insertCSS(WHATS_NEW_HOST_CSS);
  } catch (err) {
    appendDesktopLog('WARN', 'Gagal menyuntikkan CSS host What\'s New', {
      error: err && err.message,
    });
  }

  if (!mainWindow || mainWindow.isDestroyed() || examGuardController.isActive()) return false;
  try {
    if (!isAppHtmlUrl(mainWindow.webContents.getURL())) return false;
    mainWindow.webContents.send(WHATS_NEW_SHOW_CHANNEL, payload);
    return true;
  } catch (e) {
    return false;
  }
}

function schedulePendingWhatsNew(delayMs = 240) {
  clearWhatsNewScheduleTimer();
  if (!pendingWhatsNewPayload) return;
  if (examGuardController.isActive()) return;
  if (!mainWindow || mainWindow.isDestroyed()) return;
  whatsNewScheduleTimer = setTimeout(() => {
    whatsNewScheduleTimer = null;
    if (!pendingWhatsNewPayload || examGuardController.isActive()) return;
    pushWhatsNewToMainWindow(pendingWhatsNewPayload).catch(() => {});
  }, Math.max(0, Number(delayMs) || 0));
}

function openWhatsNewManually() {
  if (examGuardController.isActive()) return false;
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  let currentUrl = '';
  try {
    currentUrl = String(mainWindow.webContents.getURL() || '');
  } catch (e) {
    return false;
  }
  if (!isAppHtmlUrl(currentUrl)) return false;
  const payload =
    pendingWhatsNewPayload || (whatsNewStore ? whatsNewStore.getManualReopenPayload() : null);
  if (!payload) return false;
  focusMainWindow();
  pushWhatsNewToMainWindow(payload).catch(() => {});
  return true;
}

function releaseExamGuard(win, reason = 'manual') {
  const res = examGuardController.release(win || mainWindow, reason);
  const nonReshowReasons = new Set([
    'app_quit',
    'before_quit',
    'window_closed',
    'render_process_gone',
    'recover_app',
    'auth_navigation',
  ]);
  if (res && res.released && !nonReshowReasons.has(String(reason || ''))) {
    schedulePendingWhatsNew(450);
  }
  return res;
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
  const targetWin =
    mainWindow && !mainWindow.isDestroyed()
      ? mainWindow
      : splashWindow && !splashWindow.isDestroyed()
        ? splashWindow
        : null;
  if (!targetWin) return;
  if (targetWin.isMinimized()) targetWin.restore();
  if (!targetWin.isVisible()) targetWin.show();
  if (process.platform === 'win32') {
    try {
      if (examGuardController.isActive()) {
        targetWin.setAlwaysOnTop(true, 'screen-saver');
        targetWin.focus();
      } else {
        targetWin.setAlwaysOnTop(true);
        targetWin.focus();
        targetWin.setAlwaysOnTop(false);
      }
    } catch (e) {
      targetWin.focus();
    }
  } else {
    targetWin.focus();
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
      releaseExamGuard(mainWindow, 'recover_app');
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

function registerExamGuardIpcHandlers() {
  ipcMain.handle('exam-guard:set', (event, rawPayload) => {
    if (!examGuardHelper.isTrustedExamGuardSender(event, mainWindow, APP_ORIGIN)) {
      appendDesktopLog('WARN', 'Menolak IPC exam-guard:set dari sender/origin tidak tepercaya');
      return {
        ok: false,
        active: examGuardController.isActive(),
        contentProtectionActive: examGuardController.isContentProtectionActive(),
        platform: process.platform,
        error: 'Akses IPC Exam Guard ditolak.',
      };
    }

    const enabled = typeof rawPayload === 'boolean'
      ? rawPayload
      : Boolean(rawPayload && typeof rawPayload === 'object' && rawPayload.enabled);
    const options = rawPayload && typeof rawPayload === 'object' ? rawPayload : {};

    if (enabled) {
      hideWhatsNewInMainWindow('exam_guard');
      return examGuardController.enable(mainWindow, options);
    }
    return releaseExamGuard(mainWindow, 'ipc_disable');
  });

  ipcMain.handle('exam-guard:status', (event) => {
    if (!examGuardHelper.isTrustedExamGuardSender(event, mainWindow, APP_ORIGIN)) {
      return {
        ok: false,
        active: false,
        contentProtectionActive: false,
        platform: process.platform,
        error: 'Akses IPC Exam Guard ditolak.',
      };
    }
    return examGuardController.getStatus();
  });
}

function registerWhatsNewIpcHandlers() {
  ipcMain.handle('ekopuncak:whats-new-get-pending', async (event) => {
    if (!isTrustedMainWindowSender(event)) {
      return { ok: false, payload: null, error: 'Pengirim IPC tidak diizinkan.' };
    }
    if (examGuardController.isActive()) {
      return { ok: true, payload: null, suppressedByExamGuard: true };
    }
    let senderUrl = '';
    try {
      senderUrl = String(event.sender.getURL() || '');
    } catch (e) {}
    if (!isAppHtmlUrl(senderUrl)) {
      return { ok: true, payload: null };
    }
    if (!pendingWhatsNewPayload) {
      return { ok: true, payload: null };
    }
    try {
      await mainWindow.webContents.insertCSS(WHATS_NEW_HOST_CSS);
    } catch (e) {}
    return { ok: true, payload: pendingWhatsNewPayload };
  });

  ipcMain.handle('ekopuncak:whats-new-dismiss', (event, rawOpts) => {
    if (!isTrustedMainWindowSender(event)) {
      return { ok: false, error: 'Pengirim IPC tidak diizinkan.' };
    }
    const reason =
      rawOpts && typeof rawOpts === 'object' && typeof rawOpts.reason === 'string'
        ? rawOpts.reason.slice(0, 32)
        : 'dismiss';
    const activePayload = pendingWhatsNewPayload;
    pendingWhatsNewPayload = null;
    clearWhatsNewScheduleTimer();
    let persisted = false;
    if (whatsNewStore && activePayload && activePayload.shouldPersistOnDismiss === true) {
      persisted = whatsNewStore.markDismissed(activePayload);
    }
    appendDesktopLog('INFO', 'Modal What\'s New ditutup pengguna', {
      reason,
      persisted,
      isPreview: Boolean(activePayload && activePayload.isPreview),
    });
    return { ok: true, persisted };
  });

  ipcMain.handle('ekopuncak:whats-new-open-release', async (event, rawUrl) => {
    if (!isTrustedMainWindowSender(event)) {
      return { ok: false, error: 'Pengirim IPC tidak diizinkan.' };
    }
    if (examGuardController.isActive()) {
      return { ok: false, error: 'Tautan eksternal diblokir selama Mode Ujian Aman.' };
    }
    const candidate = String(rawUrl || '').trim();
    if (!whatsNewStoreHelper.isAllowedReleaseUrl(candidate)) {
      appendDesktopLog('WARN', 'Menolak URL catatan rilis tidak sah', { candidate });
      return { ok: false, error: 'URL catatan rilis tidak diizinkan.' };
    }
    try {
      await shell.openExternal(new URL(candidate).href);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: (err && err.message) || 'Gagal membuka catatan rilis di browser eksternal.',
      };
    }
  });
}

function setupDesktopApplicationMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { label: 'Tentang EkoPuncak', role: 'about' },
              { type: 'separator' },
              { label: 'Sembunyikan EkoPuncak', role: 'hide' },
              { label: 'Sembunyikan Lainnya', role: 'hideOthers' },
              { label: 'Tampilkan Semua', role: 'unhide' },
              { type: 'separator' },
              { label: 'Keluar', role: 'quit' },
            ],
          },
        ]
      : [
          {
            label: 'Berkas',
            submenu: [{ label: 'Keluar', role: 'quit' }],
          },
        ]),
    {
      label: 'Sunting',
      submenu: [
        { label: 'Urungkan', role: 'undo' },
        { label: 'Ulangi', role: 'redo' },
        { type: 'separator' },
        { label: 'Potong', role: 'cut' },
        { label: 'Salin', role: 'copy' },
        { label: 'Tempel', role: 'paste' },
        { label: 'Pilih Semua', role: 'selectAll' },
      ],
    },
    {
      label: 'Tampilan',
      submenu: [
        {
          label: 'Muat Ulang',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (examGuardController.isActive()) return;
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.reload();
            }
          },
        },
        { type: 'separator' },
        { label: 'Perbesar', role: 'zoomIn' },
        { label: 'Perkecil', role: 'zoomOut' },
        { label: 'Ukuran Asli', role: 'resetZoom' },
        { type: 'separator' },
        {
          label: 'Layar Penuh',
          accelerator: isMac ? 'Ctrl+Cmd+F' : 'F11',
          click: () => {
            if (examGuardController.isActive()) return;
            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.setFullScreen(!mainWindow.isFullScreen());
            }
          },
        },
        ...(!app.isPackaged
          ? [
              { type: 'separator' },
              {
                label: 'DevTools',
                accelerator: isMac ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
                click: () => {
                  if (examGuardController.isActive()) return;
                  if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.webContents.toggleDevTools();
                  }
                },
              },
            ]
          : []),
      ],
    },
    {
      label: 'Bantuan',
      submenu: [
        {
          label: 'Apa yang Baru',
          accelerator: 'CmdOrCtrl+Shift+N',
          click: () => {
            openWhatsNewManually();
          },
        },
        {
          label: 'Catatan Rilis di GitHub',
          click: () => {
            if (examGuardController.isActive()) return;
            if (whatsNewStoreHelper.isAllowedReleaseUrl(RELEASES_URL)) {
              shell.openExternal(RELEASES_URL).catch(() => {});
            }
          },
        },
      ],
    },
  ];

  try {
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  } catch (err) {
    appendDesktopLog('WARN', 'Gagal mengatur menu aplikasi desktop', {
      error: err && err.message,
    });
  }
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

  // Cek root web-dist/ dulu, lalu fallback ke web-dist/public/ seperti Vercel
  const directHit = tryResolveFileWithin(WEB_DIST_DIR, relPath);
  if (directHit) return directHit;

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

    // Aset khusus Desktop terverifikasi untuk modal What's New (same-origin 'self', aman CSP)
    if (pathnameLower === WHATS_NEW_CSS_ROUTE || pathnameLower === WHATS_NEW_ICON_ROUTE) {
      const desktopAssetPath =
        pathnameLower === WHATS_NEW_CSS_ROUTE ? WHATS_NEW_CSS_FILE : APP_ICON_FILE;
      const desktopContentType =
        pathnameLower === WHATS_NEW_CSS_ROUTE ? 'text/css; charset=utf-8' : 'image/png';
      try {
        const assetData = await fs.promises.readFile(desktopAssetPath);
        return new Response(request.method === 'HEAD' ? null : assetData, {
          status: 200,
          headers: {
            'Content-Type': desktopContentType,
            'Cache-Control': 'no-store',
          },
        });
      } catch (err) {
        return new Response('Not Found', {
          status: 404,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      }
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

function createMainWindow(opts = {}) {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  const onBeforeShow = typeof opts.onBeforeShow === 'function' ? opts.onBeforeShow : null;
  let didShowMain = false;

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

  let showFallbackTimer = null;
  const revealMainWindow = () => {
    if (didShowMain || !win || win.isDestroyed()) return;
    didShowMain = true;
    if (showFallbackTimer) {
      clearTimeout(showFallbackTimer);
      showFallbackTimer = null;
    }
    if (onBeforeShow) {
      try {
        onBeforeShow();
      } catch (e) {}
    }
    if (!win.isVisible()) win.show();
    win.focus();
  };

  // Safety fallback agar jendela selalu muncul walau terjadi redirect cepat sebelum first paint
  showFallbackTimer = setTimeout(revealMainWindow, 2000);

  win.once('ready-to-show', revealMainWindow);

  // Link eksternal & rapat live (target="_blank" atau window.open ke https://) dibuka di browser bawaan OS
  // Saat Mode Ujian Aman aktif, tolak seluruh pembukaan jendela baru.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (examGuardController.isActive()) {
      return { action: 'deny' };
    }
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

  // Blokir shortcut berisiko (F11, F12, F5, Alt+F4, Cmd+Q, Ctrl/Cmd+C/V/X/A/R/P/N/W, PrintScreen, dll.) saat Exam Guard aktif
  win.webContents.on('before-input-event', (event, input) => {
    const verdict = examGuardHelper.shouldBlockInputEvent(input, {
      active: examGuardController.isActive(),
      platform: process.platform,
    });
    if (verdict.block) {
      event.preventDefault();
    }
  });

  // Blokir menu klik kanan bawaan saat Exam Guard aktif
  win.webContents.on('context-menu', (event) => {
    if (examGuardController.isActive()) {
      event.preventDefault();
    }
  });

  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (examGuardController.isActive()) {
      if (examGuardHelper.isAuthOrRecoveryNavigationUrl(targetUrl, APP_ORIGIN)) {
        releaseExamGuard(win, 'auth_navigation');
        return;
      }
      event.preventDefault();
      return;
    }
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

  win.webContents.on('did-navigate', (_event, targetUrl) => {
    if (examGuardController.isActive() && examGuardHelper.isAuthOrRecoveryNavigationUrl(targetUrl, APP_ORIGIN)) {
      releaseExamGuard(win, 'auth_navigation');
    }
  });

  // Reset penghitung recovery setiap kali halaman normal berhasil dimuat, dan flush deep-link OAuth tertunda di login.html
  win.webContents.on('did-finish-load', () => {
    const currentUrl = String(win.webContents.getURL() || '');
    if (currentUrl.startsWith(APP_ORIGIN) && !isRecoveryUrl(currentUrl)) {
      consecutiveRecoveryLoads = 0;
    }
    if (pendingAuthCallbackUrl && /^app:\/\/ekopuncak\/login(?:\.html)?(?:[?#]|$)/i.test(currentUrl)) {
      try {
        win.webContents.send(AUTH_CALLBACK_IPC_CHANNEL, pendingAuthCallbackUrl);
      } catch (e) {}
    }
    if (pendingWhatsNewPayload && isAppHtmlUrl(currentUrl) && !examGuardController.isActive()) {
      schedulePendingWhatsNew(240);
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
    releaseExamGuard(win, 'render_process_gone');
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

  // Tangani upaya tutup jendela & pelacakan fokus saat Mode Ujian Aman aktif (tanpa menahan shutdown OS)
  win.on('close', (event) => {
    if (!examGuardController.isActive()) return;
    if (!isAppQuitting && !isQuittingForUpdate) {
      event.preventDefault();
      examGuardController.emitEvent(win, 'close_attempt');
      return;
    }
    releaseExamGuard(win, 'app_quit');
  });

  win.on('blur', () => {
    examGuardController.emitEvent(win, 'window_blur');
  });

  win.on('minimize', () => {
    examGuardController.emitEvent(win, 'window_minimize');
  });

  win.on('leave-full-screen', () => {
    examGuardController.emitEvent(win, 'leave_fullscreen');
  });

  win.on('leave-html-full-screen', () => {
    examGuardController.emitEvent(win, 'leave_fullscreen');
  });

  win.on('closed', () => {
    clearWhatsNewScheduleTimer();
    releaseExamGuard(win, 'window_closed');
    if (showFallbackTimer) {
      clearTimeout(showFallbackTimer);
      showFallbackTimer = null;
    }
    if (onBeforeShow && !didShowMain) {
      didShowMain = true;
      try {
        onBeforeShow();
      } catch (e) {}
    }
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

function sanitizeVersionString(raw) {
  const cleaned = String(raw || '').trim().replace(/^v/i, '');
  if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function compareSemverStrings(latestRaw, currentRaw) {
  const latest = sanitizeVersionString(latestRaw);
  const current = sanitizeVersionString(currentRaw);
  if (!latest || !current) return 0;
  const parseCore = (v) => v.split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
  const a = parseCore(latest);
  const b = parseCore(current);
  for (let i = 0; i < 3; i += 1) {
    if (a[i] > b[i]) return 1;
    if (a[i] < b[i]) return -1;
  }
  const aPre = latest.includes('-');
  const bPre = current.includes('-');
  if (!aPre && bPre) return 1;
  if (aPre && !bPre) return -1;
  return 0;
}

function resolveSafeReleaseUrl(version) {
  const cleanVer = sanitizeVersionString(version);
  if (!cleanVer) return RELEASES_URL;
  const candidate = `${RELEASES_BASE_PREFIX}tag/v${cleanVer}`;
  return candidate.startsWith(RELEASES_BASE_PREFIX) ? candidate : RELEASES_URL;
}

function clampUpdaterPercent(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  if (num < 0) return 0;
  if (num > 100) return 100;
  return num;
}

function scheduleSplashTimer(fn, delayMs) {
  const id = setTimeout(() => {
    activeSplashTimers.delete(id);
    fn();
  }, delayMs);
  activeSplashTimers.add(id);
  return id;
}

function cancelUpdaterCheckTimeout() {
  if (updaterCheckTimeout) {
    clearTimeout(updaterCheckTimeout);
    updaterCheckTimeout = null;
  }
}

function clearAllSplashTimers() {
  cancelUpdaterCheckTimeout();
  for (const id of activeSplashTimers) {
    clearTimeout(id);
    clearInterval(id);
  }
  activeSplashTimers.clear();
}

function sendUpdaterStatus(payload) {
  if (!payload || typeof payload !== 'object') return;
  latestSplashStatus = payload;
  if (!splashWindow || splashWindow.isDestroyed()) return;
  try {
    if (!splashWindow.webContents.isLoading()) {
      splashWindow.webContents.send(UPDATER_STATUS_CHANNEL, payload);
    }
  } catch (e) {}
}

function closeSplashWindowSilently() {
  const win = splashWindow;
  splashWindow = null;
  if (!win || win.isDestroyed()) return;
  try {
    win.destroy();
  } catch (e) {
    try {
      win.close();
    } catch (_ignored) {}
  }
}

function createSplashWindow() {
  const iconPath = path.join(__dirname, 'build', 'icon.png');
  const win = new BrowserWindow({
    width: 400,
    height: 420,
    frame: false,
    resizable: false,
    maximizable: false,
    center: true,
    transparent: false,
    backgroundColor: '#0B1210',
    show: true,
    title: 'EkoPuncak',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: SPLASH_PRELOAD_FILE,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  win.webContents.on('did-finish-load', () => {
    if (latestSplashStatus && !win.isDestroyed()) {
      try {
        win.webContents.send(UPDATER_STATUS_CHANNEL, latestSplashStatus);
      } catch (e) {}
    }
  });

  win.on('closed', () => {
    if (splashWindow === win) splashWindow = null;
    if (!mainWindowLaunched && !isQuittingForUpdate) {
      splashClosedByUser = true;
      clearAllSplashTimers();
      app.quit();
    }
  });

  splashWindow = win;
  win.loadFile(SPLASH_HTML_FILE).catch((err) => {
    appendDesktopLog('WARN', 'Gagal memuat splash.html, membuka aplikasi langsung', {
      error: err && err.message,
    });
    launchMainWindow();
  });

  return win;
}

function launchMainWindow() {
  if (mainWindowLaunched || splashClosedByUser || isQuittingForUpdate) {
    return mainWindow;
  }
  mainWindowLaunched = true;
  waitingForManualAction = false;
  clearAllSplashTimers();

  sendUpdaterStatus({
    state: 'launching',
    status: 'Membuka EkoPuncak...',
    detail: 'Menyiapkan ruang belajar...',
    percent: 100,
    indeterminate: false,
  });

  const openNow = () => {
    if (splashClosedByUser || isQuittingForUpdate) return;
    const win = createMainWindow({
      onBeforeShow: () => {
        closeSplashWindowSilently();
      },
    });
    if (win && !win.isDestroyed() && win.isVisible()) {
      closeSplashWindowSilently();
    }
  };

  Promise.resolve(startupPrepPromise)
    .catch(() => {})
    .finally(openNow);

  return mainWindow;
}

function registerSplashIpcHandlers() {
  ipcMain.on('splash:ready', (event) => {
    if (!latestSplashStatus || !splashWindow || splashWindow.isDestroyed()) return;
    if (event.sender !== splashWindow.webContents) return;
    try {
      splashWindow.webContents.send(UPDATER_STATUS_CHANNEL, latestSplashStatus);
    } catch (e) {}
  });

  ipcMain.on('splash:close', (event) => {
    if (!splashWindow || splashWindow.isDestroyed()) return;
    if (event.sender !== splashWindow.webContents) return;
    splashClosedByUser = true;
    clearAllSplashTimers();
    closeSplashWindowSilently();
    if (!mainWindowLaunched) {
      app.quit();
    }
  });

  ipcMain.on('splash:skip-update', (event) => {
    if (!splashWindow || splashWindow.isDestroyed()) return;
    if (event.sender !== splashWindow.webContents) return;
    waitingForManualAction = false;
    launchMainWindow();
  });

  ipcMain.on('splash:open-download', (event) => {
    if (!splashWindow || splashWindow.isDestroyed()) return;
    if (event.sender !== splashWindow.webContents) return;
    const targetUrl =
      typeof manualDownloadUrl === 'string' && manualDownloadUrl.startsWith(RELEASES_BASE_PREFIX)
        ? manualDownloadUrl
        : RELEASES_URL;
    shell.openExternal(targetUrl).catch((err) => {
      appendDesktopLog('WARN', 'Gagal membuka halaman GitHub Releases', {
        error: err && err.message,
      });
    });
    waitingForManualAction = false;
    scheduleSplashTimer(() => {
      launchMainWindow();
    }, 250);
  });
}

function runPreviewUpdaterSimulation() {
  const previewVersion = '1.6.0';
  const showManualFallback = process.argv.includes(PREVIEW_UPDATER_MANUAL_FLAG);

  sendUpdaterStatus({
    state: 'checking',
    status: 'Memeriksa pembaruan...',
    detail: 'Simulasi koneksi ke GitHub Releases',
    indeterminate: true,
    isPreview: true,
  });

  if (showManualFallback) {
    scheduleSplashTimer(() => {
      if (mainWindowLaunched || splashClosedByUser) return;
      waitingForManualAction = true;
      manualDownloadUrl = resolveSafeReleaseUrl(previewVersion);
      sendUpdaterStatus({
        state: 'manual-update',
        version: previewVersion,
        status: `Pembaruan EkoPuncak v${previewVersion} tersedia`,
        detail: 'Simulasi fallback manual macOS / Linux non-AppImage',
        manualAction: true,
        percent: 100,
        indeterminate: false,
        isPreview: true,
      });
    }, 1200);
    return;
  }

  scheduleSplashTimer(() => {
    if (mainWindowLaunched || splashClosedByUser) return;
    const totalBytes = Math.round(42.6 * 1024 * 1024);
    const totalSteps = 44;
    let step = 0;

    sendUpdaterStatus({
      state: 'downloading',
      version: previewVersion,
      status: `Mengunduh EkoPuncak v${previewVersion}...`,
      detail: 'Mengunduh paket pembaruan secara aman',
      percent: 0,
      bytesPerSecond: Math.round(2.9 * 1024 * 1024),
      transferred: 0,
      total: totalBytes,
      indeterminate: false,
      isPreview: true,
    });

    const intervalId = setInterval(() => {
      if (mainWindowLaunched || splashClosedByUser) {
        clearInterval(intervalId);
        activeSplashTimers.delete(intervalId);
        return;
      }

      step += 1;
      const progress = Math.min(1, step / totalSteps);
      const percent = progress * 100;
      const transferred = Math.round(totalBytes * progress);
      const speedMb = 3.1 + Math.sin(step * 0.45) * 0.55 + progress * 0.55;
      const bytesPerSecond = Math.round(speedMb * 1024 * 1024);

      sendUpdaterStatus({
        state: 'downloading',
        version: previewVersion,
        status: `Mengunduh EkoPuncak v${previewVersion}...`,
        detail: 'Mengunduh paket pembaruan secara aman',
        percent,
        bytesPerSecond,
        transferred,
        total: totalBytes,
        indeterminate: false,
        isPreview: true,
      });

      if (step >= totalSteps) {
        clearInterval(intervalId);
        activeSplashTimers.delete(intervalId);

        sendUpdaterStatus({
          state: 'applying',
          version: previewVersion,
          status: 'Menerapkan pembaruan...',
          detail: 'Simulasi selesai — membuka EkoPuncak Desktop',
          percent: 100,
          indeterminate: false,
          isPreview: true,
        });

        scheduleSplashTimer(() => {
          launchMainWindow();
        }, 900);
      }
    }, 75);

    activeSplashTimers.add(intervalId);
  }, 1200);
}

async function checkManualReleaseViaGithubApi(platformLabel) {
  const controller = new AbortController();
  const abortTimer = scheduleSplashTimer(() => {
    try {
      controller.abort();
    } catch (e) {}
  }, CHECK_UPDATE_TIMEOUT_MS);

  try {
    const response = await fetch(GITHUB_RELEASES_API_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': `EkoPuncak-Desktop/${app.getVersion()}`,
      },
      signal: controller.signal,
    });
    clearTimeout(abortTimer);
    activeSplashTimers.delete(abortTimer);

    if (!response.ok || mainWindowLaunched || splashClosedByUser) {
      cancelUpdaterCheckTimeout();
      launchMainWindow();
      return;
    }

    const releaseData = await response.json();
    const latestVersion = sanitizeVersionString(releaseData && releaseData.tag_name);
    if (latestVersion && compareSemverStrings(latestVersion, app.getVersion()) > 0) {
      cancelUpdaterCheckTimeout();
      waitingForManualAction = true;
      manualDownloadUrl = resolveSafeReleaseUrl(latestVersion);
      sendUpdaterStatus({
        state: 'manual-update',
        version: latestVersion,
        status: `Pembaruan EkoPuncak v${latestVersion} tersedia`,
        detail: `Unduh paket ${platformLabel} terbaru melalui GitHub Releases`,
        manualAction: true,
        percent: 100,
        indeterminate: false,
      });
      return;
    }
  } catch (err) {
    appendDesktopLog('INFO', 'Pengecekan rilis fallback dilewati', {
      error: err && err.message,
    });
  } finally {
    clearTimeout(abortTimer);
    activeSplashTimers.delete(abortTimer);
  }

  cancelUpdaterCheckTimeout();
  launchMainWindow();
}

function startSplashAutoUpdater() {
  const isPreviewMode = !app.isPackaged && process.argv.includes(PREVIEW_UPDATER_FLAG);

  // Mode dev: simulasi lengkap bila --preview-updater diberikan, atau splash singkat ~600 ms
  if (!app.isPackaged) {
    if (isPreviewMode) {
      runPreviewUpdaterSimulation();
      return;
    }

    sendUpdaterStatus({
      state: 'checking',
      status: 'Memeriksa pembaruan...',
      detail: 'Mode pengembangan lokal',
      indeterminate: true,
    });
    scheduleSplashTimer(() => {
      launchMainWindow();
    }, DEV_SPLASH_MS);
    return;
  }

  // Mode produksi (app.isPackaged === true)
  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (err) {
    appendDesktopLog('WARN', 'electron-updater tidak tersedia', { error: err && err.message });
    launchMainWindow();
    return;
  }
  if (!autoUpdater) {
    launchMainWindow();
    return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.logger = {
    info: (msg) => appendDesktopLog('INFO', `[updater] ${String(msg || '')}`),
    warn: (msg) => appendDesktopLog('WARN', `[updater] ${String(msg || '')}`),
    error: (msg) => appendDesktopLog('ERROR', `[updater] ${String(msg || '')}`),
    debug: () => {},
  };

  const isMacUnsigned = process.platform === 'darwin';
  const isLinuxNonAppImage = process.platform === 'linux' && !process.env.APPIMAGE;

  let checkTimedOut = false;
  let updateFound = false;
  let activeUpdateVersion = '';

  const armCheckTimeout = () => {
    cancelUpdaterCheckTimeout();
    updaterCheckTimeout = setTimeout(() => {
      updaterCheckTimeout = null;
      if (updateFound || waitingForManualAction || mainWindowLaunched || splashClosedByUser) {
        return;
      }
      checkTimedOut = true;
      autoUpdater.autoDownload = false;
      appendDesktopLog('INFO', 'Pemeriksaan pembaruan melebihi 4 detik, melanjutkan ke aplikasi utama');
      launchMainWindow();
    }, CHECK_UPDATE_TIMEOUT_MS);
  };

  // Linux non-AppImage: AppImageUpdater menonaktifkan auto-update secara internal,
  // lakukan pengecekan ringan ke GitHub Releases dengan tombol fallback manual.
  if (isLinuxNonAppImage) {
    sendUpdaterStatus({
      state: 'checking',
      status: 'Memeriksa pembaruan...',
      detail: 'Menghubungkan ke GitHub Releases',
      indeterminate: true,
    });
    armCheckTimeout();
    checkManualReleaseViaGithubApi('Linux AppImage');
    return;
  }

  autoUpdater.on('checking-for-update', () => {
    if (mainWindowLaunched || splashClosedByUser) return;
    sendUpdaterStatus({
      state: 'checking',
      status: 'Memeriksa pembaruan...',
      detail: 'Menghubungkan ke GitHub Releases',
      indeterminate: true,
    });
  });

  autoUpdater.on('update-available', (info) => {
    cancelUpdaterCheckTimeout();
    if (mainWindowLaunched || checkTimedOut || splashClosedByUser) {
      autoUpdater.autoDownload = false;
      return;
    }

    updateFound = true;
    activeUpdateVersion = sanitizeVersionString(info && info.version);
    const versionLabel = activeUpdateVersion ? `v${activeUpdateVersion}` : 'versi terbaru';

    // macOS unsigned tidak dapat menerapkan auto-install Squirrel.Mac tanpa Apple Developer ID
    if (isMacUnsigned) {
      autoUpdater.autoDownload = false;
      waitingForManualAction = true;
      manualDownloadUrl = resolveSafeReleaseUrl(activeUpdateVersion);
      sendUpdaterStatus({
        state: 'manual-update',
        version: activeUpdateVersion,
        status: `Pembaruan EkoPuncak ${versionLabel} tersedia`,
        detail: 'Unduh installer .dmg terbaru melalui GitHub Releases',
        manualAction: true,
        percent: 100,
        indeterminate: false,
      });
      return;
    }

    // Windows NSIS & Linux AppImage: lanjut unduh otomatis via electron-updater
    sendUpdaterStatus({
      state: 'downloading',
      version: activeUpdateVersion,
      status: `Mengunduh EkoPuncak ${versionLabel}...`,
      detail: 'Menyiapkan paket pembaruan...',
      percent: 0,
      bytesPerSecond: 0,
      transferred: 0,
      total: 0,
      indeterminate: false,
    });
  });

  autoUpdater.on('download-progress', (progressObj) => {
    cancelUpdaterCheckTimeout();
    if (mainWindowLaunched || splashClosedByUser || waitingForManualAction) return;

    const versionLabel = activeUpdateVersion ? `v${activeUpdateVersion}` : 'versi terbaru';
    sendUpdaterStatus({
      state: 'downloading',
      version: activeUpdateVersion,
      status: `Mengunduh EkoPuncak ${versionLabel}...`,
      detail: 'Mengunduh paket pembaruan secara aman',
      percent: clampUpdaterPercent(progressObj && progressObj.percent),
      bytesPerSecond: Number((progressObj && progressObj.bytesPerSecond) || 0),
      transferred: Number((progressObj && progressObj.transferred) || 0),
      total: Number((progressObj && progressObj.total) || 0),
      indeterminate: false,
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    cancelUpdaterCheckTimeout();
    if (mainWindowLaunched || splashClosedByUser || waitingForManualAction) return;

    const ver = activeUpdateVersion || sanitizeVersionString(info && info.version);
    isQuittingForUpdate = true;
    sendUpdaterStatus({
      state: 'applying',
      version: ver,
      status: 'Menerapkan pembaruan...',
      detail: 'Memasang versi terbaru & memulai ulang aplikasi',
      percent: 100,
      indeterminate: false,
    });

    scheduleSplashTimer(() => {
      try {
        if (whatsNewStore) {
          whatsNewStore.recordPreUpdateVersion(app.getVersion());
        }
        autoUpdater.quitAndInstall(true, true);
      } catch (err) {
        appendDesktopLog('ERROR', 'autoUpdater.quitAndInstall gagal', {
          error: err && err.message,
        });
        isQuittingForUpdate = false;
        launchMainWindow();
      }
    }, APPLY_UPDATE_DELAY_MS);
  });

  autoUpdater.on('update-not-available', (info) => {
    cancelUpdaterCheckTimeout();
    appendDesktopLog('INFO', 'EkoPuncak sudah versi terbaru', {
      version: info && info.version,
    });
    launchMainWindow();
  });

  autoUpdater.on('error', (err) => {
    cancelUpdaterCheckTimeout();
    appendDesktopLog('WARN', 'autoUpdater error (melanjutkan ke aplikasi utama)', {
      error: err && err.message,
    });
    if (!waitingForManualAction) {
      launchMainWindow();
    }
  });

  sendUpdaterStatus({
    state: 'checking',
    status: 'Memeriksa pembaruan...',
    detail: 'Menghubungkan ke GitHub Releases',
    indeterminate: true,
  });
  armCheckTimeout();

  autoUpdater
    .checkForUpdates()
    .then((result) => {
      if (result == null && !updateFound && !waitingForManualAction) {
        cancelUpdaterCheckTimeout();
        launchMainWindow();
      }
    })
    .catch((err) => {
      cancelUpdaterCheckTimeout();
      appendDesktopLog('WARN', 'checkForUpdates gagal (melanjutkan ke aplikasi utama)', {
        error: err && err.message,
      });
      if (!waitingForManualAction) {
        launchMainWindow();
      }
    });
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

  // Batasi izin mic, kamera, dan screen share khusus ke origin app://ekopuncak
  // Saat Mode Ujian Aman aktif, blokir display-capture agar layar ujian tidak bisa direkam.
  ses.setPermissionRequestHandler((webContents, permission, callback, details) => {
    if (examGuardController.isActive() && permission === 'display-capture') {
      callback(false);
      return;
    }
    const reqUrl = (details && details.requestingUrl) || (webContents && webContents.getURL()) || '';
    const allowed = ALLOWED_MEDIA_PERMISSIONS.has(permission) && isTrustedDesktopAppOrigin(reqUrl);
    callback(allowed);
  });

  ses.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    if (examGuardController.isActive() && permission === 'display-capture') {
      return false;
    }
    const originToCheck = requestingOrigin || (webContents && webContents.getURL()) || '';
    return ALLOWED_MEDIA_PERMISSIONS.has(permission) && isTrustedDesktopAppOrigin(originToCheck);
  });

  // Tangani getDisplayMedia() dari app://ekopuncak untuk Share Screen Soluna
  if (typeof ses.setDisplayMediaRequestHandler === 'function') {
    ses.setDisplayMediaRequestHandler((request, callback) => {
      if (examGuardController.isActive()) {
        callback({});
        return;
      }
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

  app.whenReady().then(() => {
    registerSplashIpcHandlers();
    createSplashWindow();

    registerDeepLinkProtocol();
    registerAppProtocol();
    registerAuthIpcHandlers();
    registerExamGuardIpcHandlers();
    registerWhatsNewIpcHandlers();
    setupDesktopApplicationMenu();

    whatsNewStore = whatsNewStoreHelper.createWhatsNewStore({
      userDataDir: app.getPath('userData'),
      changelogPath: CHANGELOG_FILE,
      currentVersion: app.getVersion(),
      logFn: appendDesktopLog,
    });
    const previewMode = whatsNewStoreHelper.resolvePreviewMode({
      env: process.env,
      argv: process.argv,
    });
    const startupEvaluation = whatsNewStore.evaluateOnStartup({ previewMode });
    if (startupEvaluation && startupEvaluation.shouldShow && startupEvaluation.payload) {
      pendingWhatsNewPayload = startupEvaluation.payload;
      appendDesktopLog('INFO', 'Modal What\'s New dijadwalkan untuk ditampilkan di app.html', {
        reason: startupEvaluation.reason,
        prevVersion: pendingWhatsNewPayload.prevVersion,
        currentVersion: pendingWhatsNewPayload.currentVersion,
      });
    }

    setupYoutubeEmbedHeaders();
    setupMediaAndScreenPermissions();
    startupPrepPromise = ensureCleanCacheOnStartup().catch((err) => {
      appendDesktopLog('WARN', 'ensureCleanCacheOnStartup gagal', {
        error: err && err.message,
      });
    });

    startSplashAutoUpdater();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindowLaunched = true;
        createMainWindow();
      }
    });
  });

  app.on('before-quit', () => {
    isAppQuitting = true;
    releaseExamGuard(mainWindow, 'before_quit');
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
