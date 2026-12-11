// Isolated preload bridge for the frameless EkoPuncak Splash Auto-Updater window.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const UPDATER_STATUS_CHANNEL = 'updater-status';

let appVersion = '1.5.4';
try {
  const pkg = require('./package.json');
  if (pkg && pkg.version) appVersion = String(pkg.version);
} catch (e) {}

contextBridge.exposeInMainWorld(
  'EKOPUNCAK_SPLASH',
  Object.freeze({
    version: appVersion,
    platform: process.platform,
    onUpdaterStatus(listener) {
      if (typeof listener !== 'function') return () => {};
      const wrapped = (_event, payload) => {
        try {
          listener(payload && typeof payload === 'object' ? payload : {});
        } catch (e) {}
      };
      ipcRenderer.on(UPDATER_STATUS_CHANNEL, wrapped);
      return () => {
        ipcRenderer.removeListener(UPDATER_STATUS_CHANNEL, wrapped);
      };
    },
    notifyReady() {
      ipcRenderer.send('splash:ready');
    },
    closeWindow() {
      ipcRenderer.send('splash:close');
    },
    openDownloadPage() {
      ipcRenderer.send('splash:open-download');
    },
    skipUpdate() {
      ipcRenderer.send('splash:skip-update');
    },
  })
);
