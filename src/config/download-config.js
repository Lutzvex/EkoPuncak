/* ==========================================================================
   EkoPuncak — Konfigurasi Link Unduhan Aplikasi Terpusat (Android & Apple)
   File: src/config/download-config.js
   --------------------------------------------------------------------------
   Cukup ubah file ini saat merilis versi baru aplikasi Android (.apk) atau
   ketika tautan TestFlight / App Store iOS sudah tersedia.
   ========================================================================== */
(function (root) {
  'use strict';

  const DOWNLOAD_CONFIG = Object.freeze({
    version: 'v1.0.0',
    updatedAt: 'Desember 2026',
    androidApkUrl: '/downloads/EkoPuncak-v1.0.0.apk',
    androidFileSize: '~38 MB · Android 8.0+ (HP & Tablet)',
    iosStoreOrTestFlightUrl: '',
    supportedDevices: 'Mendukung HP & Tablet Android, iPhone, serta iPad',
  });

  if (root && typeof root === 'object') {
    root.EKOPUNCAK_DOWNLOADS = DOWNLOAD_CONFIG;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DOWNLOAD_CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
