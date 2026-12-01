// Preload bridge: exposes read-only desktop metadata via contextBridge without Node access.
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
