// Electron main process: serves web-dist via app://ekopuncak with path-traversal guard,
// injects HTTPS Referer for YouTube embeds, and runs electron-updater on packaged builds.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow, dialog, ipcMain, protocol, session, shell } = require('electron');

const APP_SCHEME = 'app';
const APP_HOST = 'ekopuncak';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const AUTH_PROTOCOL_SCHEME = 'ekopuncak';
const AUTH_CALLBACK_IPC_CHANNEL = 'ekopuncak:auth-callback';
const DESKTOP_WEB_ORIGIN = 'https://www.ekopuncak.my.id';
const DESKTOP_WEB_REFERER = `${DESKTOP_WEB_ORIGIN}/`;
const START_URL = `${APP_ORIGIN}/app.html`;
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

let mainWindow = null;
let pendingAuthCallbackUrl = '';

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
    console.warn('[EkoPuncak Desktop] Gagal mendaftarkan protokol ekopuncak://:', e && e.message);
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
    mainWindow
      .loadURL(`${APP_ORIGIN}/login.html?mode=login&oauth_callback=1`)
      .catch(() => {});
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

  ipcMain.handle('ekopuncak:consume-pending-auth-callback', () => {
    const url = pendingAuthCallbackUrl;
    pendingAuthCallbackUrl = '';
    return url;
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
  } else if (cleanRoute === '/privacy' || cleanRoute === '/privacy/') {
    mappedPath = '/privacy.html';
  }

  const relPath = mappedPath.replace(/^\/+/, '');
  if (!relPath || relPath.includes('\0')) return null;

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
      return new Response(data, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'no-cache',
        },
      });
    } catch (err) {
      return new Response('Internal Server Error', { status: 500 });
    }
  });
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

  win.once('ready-to-show', () => {
    win.show();
  });

  // Link eksternal (target="_blank" atau window.open ke https://) dibuka di browser bawaan OS
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalHttpUrl(url)) {
      shell.openExternal(url).catch(() => {});
      return { action: 'deny' };
    }
    if (String(url || '').startsWith(APP_ORIGIN)) {
      win.loadURL(url).catch(() => {});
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

  // Fallback ke offline.html jika main frame gagal dimuat
  win.webContents.on('did-fail-load', (_event, errorCode, _errorDesc, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return;
    if (String(validatedURL || '').endsWith('offline.html')) return;
    win.loadFile(path.join(__dirname, 'offline.html')).catch(() => {});
  });

  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
  });

  const initialUrl = pendingAuthCallbackUrl
    ? `${APP_ORIGIN}/login.html?mode=login&oauth_callback=1`
    : START_URL;
  win.loadURL(initialUrl).catch(() => {
    win.loadFile(path.join(__dirname, 'offline.html')).catch(() => {});
  });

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
  autoUpdater.on('error', () => {});

  autoUpdater.on('update-available', (info) => {
    const ver = (info && info.version) ? `v${info.version}` : 'versi terbaru';
    if (isMac) {
      // Di macOS unsigned build, tawarkan buka halaman GitHub Releases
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
  }, 4500);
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

  app.whenReady().then(() => {
    registerDeepLinkProtocol();
    registerAppProtocol();
    registerAuthIpcHandlers();
    setupYoutubeEmbedHeaders();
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
