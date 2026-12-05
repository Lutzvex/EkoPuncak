// Preload bridge: exposes desktop metadata and safe Google OAuth deep-link IPC via contextBridge.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const OAUTH_CALLBACK_CHANNEL = 'ekopuncak:auth-callback';
const OAUTH_REDIRECT_URL = 'ekopuncak://auth-callback';

let appVersion = '1.0.0';
try {
  const pkg = require('./package.json');
  if (pkg && pkg.version) appVersion = String(pkg.version);
} catch (e) {}

contextBridge.exposeInMainWorld(
  'EKOPUNCAK_DESKTOP',
  Object.freeze({
    isDesktop: true,
    platform: process.platform,
    version: appVersion,
    oauthRedirectUrl: OAUTH_REDIRECT_URL,
    openExternalOAuth(url) {
      return ipcRenderer.invoke('ekopuncak:open-external-oauth', String(url || ''));
    },
    consumePendingAuthCallback() {
      return ipcRenderer.invoke('ekopuncak:consume-pending-auth-callback');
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
  })
);
