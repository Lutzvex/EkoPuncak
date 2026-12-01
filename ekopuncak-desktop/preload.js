/* ==========================================================================
   EkoPuncak Desktop — Secure Preload Bridge
   File: ekopuncak-desktop/preload.js
   --------------------------------------------------------------------------
   Mengekspos identitas desktop read-only melalui contextBridge tanpa membuka
   akses Node.js ke renderer (contextIsolation: true, nodeIntegration: false).
   ========================================================================== */
'use strict';

const { contextBridge } = require('electron');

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
  })
);
