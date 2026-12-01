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
    androidApkUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/download/v1.0.0/EkoPuncak-v1.0.0.apk.apk',
    androidFileSize: '~138 MB · Android 8.0+ (HP & Tablet)',
    iosStoreOrTestFlightUrl: '',
    supportedDevices: 'Mendukung Android, iPhone, iPad, serta Desktop (Windows, macOS, Linux)',

    /* Konfigurasi Rilis Desktop (Tag terpisah v1.1.0 agar tidak bentrok dengan APK v1.0.0) */
    desktopVersion: 'v1.1.0',
    desktopUpdatedAt: 'Desember 2026',
    windowsUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/download/v1.1.0/EkoPuncak-Setup-Windows.exe',
    macArm64Url: 'https://github.com/Lutzvex/EkoPuncak/releases/download/v1.1.0/EkoPuncak-macOS-arm64.dmg',
    macX64Url: 'https://github.com/Lutzvex/EkoPuncak/releases/download/v1.1.0/EkoPuncak-macOS-x64.dmg',
    linuxUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/download/v1.1.0/EkoPuncak-Linux.AppImage',
    releasesPageUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/tag/v1.1.0',
  });

  if (root && typeof root === 'object') {
    root.EKOPUNCAK_DOWNLOADS = DOWNLOAD_CONFIG;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DOWNLOAD_CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
