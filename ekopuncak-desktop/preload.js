// Preload bridge: exposes desktop metadata, safe Google OAuth deep-link IPC,
// recovery IPC, Exam Guard OS lockdown IPC, and ensures no stale Service Worker remains active.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const OAUTH_CALLBACK_CHANNEL = 'ekopuncak:auth-callback';
const OAUTH_REDIRECT_URL = 'ekopuncak://auth-callback';
const EXAM_GUARD_EVENT_CHANNEL = 'exam-guard:event';

let appVersion = '1.5.7';
try {
  const pkg = require('./package.json');
  if (pkg && pkg.version) appVersion = String(pkg.version);
} catch (e) {}

// Pastikan tidak ada Service Worker / CacheStorage stale yang tersisa di origin app://ekopuncak
try {
  if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.getRegistrations === 'function') {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => {
        if (!Array.isArray(regs)) return;
        regs.forEach((reg) => {
          try { reg.unregister().catch(() => {}); } catch (e) {}
        });
      })
      .catch(() => {});
  }
  if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
    caches
      .keys()
      .then((keys) => {
        if (!Array.isArray(keys)) return;
        keys.forEach((k) => {
          if (/^ekopuncak-/i.test(String(k || ''))) {
            caches.delete(k).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
} catch (e) {}

const desktopBridge = Object.freeze({
  isDesktop: true,
  platform: process.platform,
  version: appVersion,
  oauthRedirectUrl: OAUTH_REDIRECT_URL,
  openExternalOAuth(url) {
    return ipcRenderer.invoke('ekopuncak:open-external-oauth', String(url || ''));
  },
  openMeetingUrl(url) {
    return ipcRenderer.invoke('ekopuncak:open-meeting-url', String(url || ''));
  },
  consumePendingAuthCallback() {
    return ipcRenderer.invoke('ekopuncak:consume-pending-auth-callback');
  },
  recoverApp(opts) {
    return ipcRenderer.invoke('ekopuncak:recover-app', opts && typeof opts === 'object' ? opts : {});
  },
  onAuthCallback(listener) {
    if (typeof listener !== 'function') return () => {};
    const wrapped = (_event, callbackUrl) => {
      try {
        listener(String(callbackUrl || ''));
      } catch (e) {}
    };
    ipcRenderer.on(OAUTH_CALLBACK_CHANNEL, wrapped);
    return () => {
      ipcRenderer.removeListener(OAUTH_CALLBACK_CHANNEL, wrapped);
    };
  },
  setExamGuard(enabled, options) {
    const payload = {
      enabled: Boolean(enabled),
      ...(options && typeof options === 'object' ? options : {}),
    };
    return ipcRenderer.invoke('exam-guard:set', payload);
  },
  getExamGuardStatus() {
    return ipcRenderer.invoke('exam-guard:status');
  },
  onExamGuardEvent(callback) {
    if (typeof callback !== 'function') return () => {};
    const wrapped = (_event, payload) => {
      try {
        callback(payload && typeof payload === 'object' ? payload : { type: String(payload || 'window_blur') });
      } catch (e) {}
    };
    ipcRenderer.on(EXAM_GUARD_EVENT_CHANNEL, wrapped);
    return () => {
      ipcRenderer.removeListener(EXAM_GUARD_EVENT_CHANNEL, wrapped);
    };
  },
});

// Ekspos kedua namespace agar deteksi Web Exam Guard (`window.ekopuncakDesktop`)
// dan seluruh caller Desktop eksisting (`window.EKOPUNCAK_DESKTOP`) 100% sinkron.
contextBridge.exposeInMainWorld('EKOPUNCAK_DESKTOP', desktopBridge);
contextBridge.exposeInMainWorld('ekopuncakDesktop', desktopBridge);
