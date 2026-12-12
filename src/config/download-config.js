// Konfigurasi Link Unduhan Aplikasi Terpusat (Web, Desktop, Android & Apple)
(function (root) {
  'use strict';

  const DOWNLOAD_CONFIG = Object.freeze({
    version: 'v1.5.5',
    updatedAt: 'Desember 2026',
    androidApkUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak.apk',
    androidFileSize: '~200 MB · Android 8.0+ (HP & Tablet)',
    iosStoreOrTestFlightUrl: '',
    supportedDevices: 'Mendukung Web, Desktop (Windows, macOS, Linux), Android, iPhone & iPad',

    /* Konfigurasi Rilis Desktop v1.5.5 (Windows x64 ~204 MB, macOS arm64 ~229 MB / x64 ~234 MB, Linux AppImage ~235 MB) */
    desktopVersion: 'v1.5.5',
    desktopUpdatedAt: 'Desember 2026',
    windowsUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak-Setup-Windows.exe',
    macArm64Url: 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak-macOS-arm64.dmg',
    macX64Url: 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak-macOS-x64.dmg',
    linuxUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/latest/download/EkoPuncak-Linux.AppImage',
    releasesPageUrl: 'https://github.com/Lutzvex/EkoPuncak/releases/latest',
  });

  if (root && typeof root === 'object') {
    root.EKOPUNCAK_DOWNLOADS = DOWNLOAD_CONFIG;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DOWNLOAD_CONFIG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
