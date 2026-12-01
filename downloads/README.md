# Folder Rilis File Unduhan EkoPuncak (`/downloads/`)

Letakkan file build rilis Android `.apk` di folder ini dengan nama file yang sesuai dengan `androidApkUrl` di [`src/config/download-config.js`](../src/config/download-config.js):

- **Nama file default:** `downloads/EkoPuncak-v1.0.0.apk`

## Cara Mengganti Link Rilis (Alternatif Hosting Eksternal)
Jika file `.apk` dihosting di **GitHub Releases**, **EAS Build**, atau **Google Drive** (agar repositori tetap ringan), cukup buka `src/config/download-config.js` dan ubah:

- `version` (mis. `"v1.1.0"`)
- `updatedAt` (mis. `"Januari 2027"`)
- `androidApkUrl` (URL HTTPS langsung menuju file `.apk`)
- `iosStoreOrTestFlightUrl` (isi URL TestFlight / App Store iOS agar tombol TestFlight otomatis muncul di landing page)

> Selama file `.apk` belum tersedia di path yang dikonfigurasi, tombol **Unduh APK Android** di `index.html` secara otomatis membuka modal fallback elegan dengan opsi **Install Langsung via Browser (PWA 1 Klik)** dan panduan 3 langkah tanpa menampilkan halaman 404.
