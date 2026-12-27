<div align="center">

<img src="assets/brand/logo-192.png" alt="Logo EkoPuncak" width="88" />

<h1>EkoPuncak</h1>

<p>Platform belajar Ekonomi SMA Kelas 10-12 (Kurikulum Merdeka) berbasis gamifikasi yang berjalan di Web, Desktop Windows, dan Android.</p>

<p>
  <a href="https://github.com/Lutzvex/EkoPuncak/releases/latest">
    <img src="https://img.shields.io/github/v/release/Lutzvex/EkoPuncak?label=Rilis%20Terbaru&color=047857" alt="Rilis Terbaru" />
  </a>
  <img src="https://img.shields.io/badge/Platform-Web%20%7C%20Windows%20%7C%20Android-14532D" alt="Platform Web, Windows, Android" />
  <img src="https://img.shields.io/badge/Stack-Electron%20%7C%20Expo%20%7C%20Vercel-1F2937" alt="Stack Electron, Expo, Vercel" />
  <a href="https://ekopuncak.vercel.app">
    <img src="https://img.shields.io/badge/Web%20Live-ekopuncak.vercel.app-0F766E" alt="Web Live ekopuncak.vercel.app" />
  </a>
</p>

<p>
  <a href="#demo-singkat">Demo Singkat</a> ·
  <a href="#unduh-aplikasi">Unduh Aplikasi</a> ·
  <a href="#fitur-utama">Fitur Utama</a> ·
  <a href="#widget-android">Widget Android</a> ·
  <a href="#arsitektur-proyek">Arsitektur Proyek</a> ·
  <a href="#pengembangan-lokal">Pengembangan Lokal</a> ·
  <a href="#pertanyaan-umum">Pertanyaan Umum</a>
</p>

<br />

<img src="assets/img/ekopuncak-desktop.png" alt="Pratinjau Dasbor Web dan Desktop EkoPuncak" width="820" />

</div>

---

EkoPuncak dirancang untuk membantu siswa SMA mempelajari konsep Ekonomi dan Akuntansi secara bertahap lewat latihan soal terkurasi, jalur ekspedisi per bab, pendamping belajar AI, dan kelas daring bersama guru. Satu akun yang sama menyinkronkan XP, streak harian, liga, dan progres belajar secara otomatis di Web, Windows, dan Android dengan cadangan penyimpanan lokal saat koneksi terputus.

## Demo Singkat

Ingin melihat alur belajar EkoPuncak secara langsung? Buka versi Web produksi di [ekopuncak.vercel.app](https://ekopuncak.vercel.app) tanpa perlu instalasi.

### Web dan Desktop (Mode Naik Gunung, Bank Soal HOTS, dan Progres XP)

https://github.com/user-attachments/assets/58aedd1e-98fb-447b-b274-9dbe60525466

<details>
<summary><strong>Demo EkoTutor AI: Mode Berpikir Mendalam (HOTS)</strong></summary>

https://github.com/user-attachments/assets/3d4d2c49-7381-48ce-ae11-9dfed298900c

</details>

<details>
<summary><strong>Demo Aplikasi Android (Mobile, Materi PDF, dan Soluna 3D)</strong></summary>

https://github.com/user-attachments/assets/cf6fc868-dd2f-44b4-88ff-2c1b9bed75f3

</details>

## Unduh Aplikasi

| Platform | Tautan | Mulai Cepat |
| :--- | :--- | :--- |
| **Web (PWA)** | [ekopuncak.vercel.app](https://ekopuncak.vercel.app) | Langsung buka di browser modern (Chrome, Edge, Safari) atau pasang sebagai PWA. |
| **Desktop Windows (Electron)** | [GitHub Releases](https://github.com/Lutzvex/EkoPuncak/releases/latest) | Unduh installer `EkoPuncak-Setup-Windows.exe` untuk pengalaman aplikasi desktop mandiri dengan auto-update. |
| **Mobile Android (APK / Expo)** | [GitHub Releases](https://github.com/Lutzvex/EkoPuncak/releases/latest) | Unduh berkas APK rilis terbaru untuk latihan di HP lengkap dengan Widget Layar Utama Android. |

## Fitur Utama

<table>
  <tr>
    <td align="center" width="38%">
      <img src="assets/mascot/landing/preview-mobile.webp" alt="Antarmuka Mobile Android EkoPuncak" width="240" />
      <br />
      <sub><strong>Aplikasi Android:</strong> Kartu ekspedisi harian, 7 langkah pos gunung, check-in mingguan, dan maskot Raka.</sub>
    </td>
    <td align="center" width="62%">
      <img src="assets/mascot/landing/preview-teacher.webp" alt="Portal Guru EkoPuncak" width="480" />
      <br />
      <sub><strong>Portal Guru:</strong> Pantauan progres satu sekolah, manajemen kelas, bank 1.004 soal plus kunci, dan ekspor nilai.</sub>
    </td>
  </tr>
</table>

- **Bank Soal HOTS (1.004 Soal Terkurasi):** Terbagi merata untuk Kelas 10 (336 soal), Kelas 11 (328 soal), dan Kelas 12 (340 soal) dengan 624 soal tingkat HOTS. Tersedia format pilihan ganda 5 opsi (A-E), 191 soal bermedia tabel, 169 grafik dan diagram interaktif, serta 70 matriks Benar/Salah lengkap dengan pembahasan bertahap.
- **Mode Naik Gunung:** Jalur latihan berjenjang per bab yang membagi materi ke beberapa pos pendakian, dilengkapi stamina O2, pencatat waktu Speedrun, dan sistem latihan tanpa pengulangan soal.
- **EkoTutor AI dan Pendamping 3D Soluna:** Asisten belajar Ekonomi dan Akuntansi untuk siswa maupun guru (tanya-jawab teks, analisis foto soal, dikte, dan percakapan suara) bersama ruang belajar 3D Soluna yang menyediakan interaksi suara langsung dan pengatur waktu Pomodoro.
- **7 Kasta Liga dan Kelas Live dengan Exam Guard:** Kompetisi musim 30 hari dari kasta Perunggu hingga Zenit, Ruang Belajar kolaboratif memakai kode ruang, serta Kelas Live dan ujian guru yang dilindungi **Mode Ujian Aman (Exam Guard)**.
- **Aksesibilitas dan Lokalisasi:** Mendukung 27 bahasa, tema Gelap dan Terang tersinkronisasi, serta opsi **Kurangi Gerakan (Reduce Motion)** di seluruh animasi dan modal.

## Widget Android

Aplikasi Android menyertakan **17 variasi ekspresi maskot Raka** untuk Widget Layar Utama ukuran `2x2`, `4x2`, dan `4x4`. Tampilan widget menyesuaikan kondisi streak, waktu harian WIB (pagi, sore, malam siaga), status Streak Freeze, hingga sapaan bertahap saat lama tidak membuka aplikasi, ditemani selebrasi streak harian berbasis animasi Lottie offline.

<table>
  <tr>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_semangat.jpg" alt="Widget Raka Semangat Pagi" width="260" />
      <br />
      <sub><strong>Semangat Harian</strong><br />Pengingat pagi hingga sore WIB</sub>
    </td>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_streak_fire.jpg" alt="Widget Raka Streak Membara" width="260" />
      <br />
      <sub><strong>Streak Membara</strong><br />Aktif saat streak beruntun terjaga</sub>
    </td>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_nudge_evening.jpg" alt="Widget Raka Pengingat Sore" width="260" />
      <br />
      <sub><strong>Pengingat Sore</strong><br />Mulai 17:00 WIB sebelum hari berakhir</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_panik.jpg" alt="Widget Raka Siaga Malam" width="260" />
      <br />
      <sub><strong>Siaga Malam</strong><br />Peringatan 21:00-23:59 WIB</sub>
    </td>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_freeze_shield.jpg" alt="Widget Raka Perisai Streak Freeze" width="260" />
      <br />
      <sub><strong>Perisai Streak Freeze</strong><br />Melindungi streak saat jeda belajar</sub>
    </td>
    <td align="center" width="33%">
      <img src="ekopuncak-mobile/assets/widget/widget_wide_absent_peek.jpg" alt="Widget Raka Sapaan Saat Absen" width="260" />
      <br />
      <sub><strong>Sapaan Kembali</strong><br />Eskalasi ramah saat beberapa hari absen</sub>
    </td>
  </tr>
</table>

## Arsitektur Proyek

Seluruh klien berbagi basis data dan lapisan autentikasi yang sama, sementara seluruh operasi sensitif (AI, kuota harian, sinkronisasi langganan, dan klaim reward) berjalan melalui 8 endpoint serverless Vercel di `api/` dengan helper bersama di `api/_lib/`.

```mermaid
flowchart LR
  WEB["Web PWA (HTML, JS, Vite Soluna)"]
  DESK["Desktop Windows (Electron)"]
  MOB["Mobile Android (Expo SDK 58 / RN 0.88)"]
  API["Vercel Serverless API (8 Endpoints)"]
  DB["Supabase (Auth, PostgreSQL, RLS, Sync)"]
  EXT["Layanan Eksternal (Gemini, Groq, RevenueCat, Resend)"]

  WEB --> API
  DESK --> API
  MOB --> API
  WEB --> DB
  DESK --> DB
  MOB --> DB
  API --> DB
  API --> EXT
```

### 8 Endpoint Serverless Aktif (`api/`)

- `api/ekotutor.js`: chat teks dan analisis foto soal EkoTutor AI (siswa dan guru) dengan penegakan kuota.
- `api/ekotutor-transcribe.js`: transkripsi audio untuk input dikte EkoTutor.
- `api/ekotutor-voice.js`: percakapan suara 1-hop EkoTutor AI.
- `api/soluna/token.js`: penerbitan token sesi sementara untuk Soluna 3D Live.
- `api/monetization.js`: status paket/kuota AI (`GET`), webhook dan sinkronisasi RevenueCat (`POST ?action=webhook`, `?action=sync`), serta klaim hadiah iklan sukarela Android (`POST ?action=claim-reward`).
- `api/public-leaderboard.js`: papan peringkat publik non-PII.
- `api/translate.js`: terjemahan konten dinamis dengan cache basis data.
- `api/feedback.js`: pengiriman umpan balik pengguna dan survei uninstall.

### Struktur Direktori

```text
.
├── index.html / login.html / app.html / soluna.html
├── privacy.html / terms.html / uninstall.html
├── sw.js / manifest.webmanifest / robots.txt / sitemap.xml
├── vercel.json / vite.config.mts / tsconfig.json / eslint.config.mjs
├── package.json                           # Skrip Web, Soluna (Vite/TS), dan validasi
├── api/                                   # 8 Vercel Serverless Functions + api/_lib/
├── assets/                                # CSS, audio, brand, gambar, maskot, dan bundel Soluna
├── public/                                # Aset statis publik (ikon liga, media soal, model 3D)
├── src/                                   # Kode sumber Web PWA, Bank Soal 1.004 soal, dan Soluna TS/React
├── database/                              # Skema awal (schema.sql) dan data dasar (seed.sql)
├── supabase/migrations/                   # 12 migrasi SQL (RLS, Season, Exam Guard, Monetisasi, AdMob)
├── supabase_*.sql                         # Skrip SQL sinkronisasi, bank soal, dan Portal Guru
├── scripts/                               # Server dev lokal, validator bank soal, dan audit keamanan
├── ekopuncak-desktop/                     # Aplikasi Electron Windows (main, preload, Exam Guard, sync-web.mjs)
├── ekopuncak-mobile/                      # Aplikasi Expo / React Native (widget nodpi, Lottie, Soluna lokal)
└── .github/workflows/release-desktop.yml  # Workflow build dan rilis installer Desktop
```

## Pengembangan Lokal

### Prasyarat

- Node.js 22 atau lebih baru
- Proyek Supabase aktif untuk autentikasi dan sinkronisasi basis data
- Kunci API Google Gemini dan/atau Groq jika ingin menguji endpoint AI secara lokal

### Konfigurasi `.env.local`

Buat berkas `.env.local` di root repositori (otomatis diabaikan oleh `.gitignore`). Daftar nama variabel utama yang digunakan lintas platform:

- **Supabase dan Server Lokal:** `PORT`, `ALLOWED_ORIGINS`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- **AI (EkoTutor dan Soluna 3D):** `GEMINI_API_KEY`, `GROQ_API_KEY`, `VITE_GEMINI_LIVE_MODEL`, `EKOTUTOR_REQUIRE_AUTH`, `SOLUNA_REQUIRE_AUTH`
- **Email dan Umpan Balik (Resend):** `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FEEDBACK_TO_EMAIL`
- **Monetisasi dan Iklan Android:** `REVENUECAT_SECRET_API_KEY`, `REVENUECAT_WEBHOOK_SECRET`, `REVENUECAT_ENTITLEMENT_ID`, `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`, `EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID`, `EXPO_PUBLIC_ADMOB_REWARDED_UNIT_ID`

### Menjalankan Web dan Soluna 3D

```bash
npm install

# Server pengembangan lokal (file statis + rute /api/* di http://localhost:3000)
npm run dev

# Dev server Vite khusus pengembangan antarmuka Soluna 3D
npm run dev:soluna

# Pengecekan tipe TypeScript, lint Soluna, dan build produksi
npm run typecheck
npm run lint
npm run build
```

### Menjalankan Desktop Windows (Electron)

```bash
cd ekopuncak-desktop
npm install
npm start
```

Perintah `npm start` otomatis menjalankan `npm run sync` (`scripts/sync-web.mjs`) untuk menyalin aset Web terbaru ke `ekopuncak-desktop/web-dist/` sebelum membuka jendela Electron.

### Menjalankan Mobile Android (Expo)

```bash
cd ekopuncak-mobile
npm install

# Menjalankan Expo Dev Server
npm start

# Atau jalankan langsung ke emulator/perangkat
npm run android
npm run ios

# Sinkronisasi bundel lokal Soluna 3D ke Mobile dan pengecekan tipe
npm run sync:soluna
npm run typecheck
```

### Skrip Validasi Proyek

```bash
# Validasi format, distribusi, dan bebas duplikasi 1.004 soal Bank HOTS
npm run validate:bank

# Audit keamanan pra-rilis offline (headers, XSS, proteksi API, dan kunci klien)
npm run audit:security
```

## Pertanyaan Umum

<details>
<summary>Apakah progres belajar saya sinkron antara Web, Desktop, dan Android?</summary>

Ya. Selama Anda masuk menggunakan akun EkoPuncak yang sama, progres XP, streak harian, status pos gunung, peringkat liga, serta status paket akan disinkronkan secara otomatis melalui Supabase di ketiga platform.

</details>

<details>
<summary>Apakah EkoPuncak tetap bisa dipakai saat koneksi internet tidak stabil?</summary>

Progres latihan dan materi dasar tetap tersimpan di penyimpanan lokal perangkat (fallback offline), lalu disinkronkan kembali ke server saat koneksi pulih. Fitur yang bergantung pada pemrosesan server seperti EkoTutor AI, Soluna 3D Live, dan Kelas Live memerlukan koneksi internet aktif.

</details>

<details>
<summary>Bagaimana cara kerja Mode Ujian Aman (Exam Guard) dan perlindungan privasi data?</summary>

Saat guru mengaktifkan Exam Guard pada ujian kelas, aplikasi mengunci gangguan promosi, modal selebrasi, dan iklan agar siswa fokus mengerjakan ujian. Seluruh data akun dilindungi kebijakan Row Level Security (RLS) berbasis akun sendiri, papan peringkat publik menggunakan endpoint non-PII tanpa mengekspos email/NIP/NUPTK, dan rahasia server hanya berjalan di sisi backend.

</details>

<details>
<summary>Apa perbedaan akses Gratis, Mitra Sekolah, Guru, dan EkoPuncak Pro?</summary>

Seluruh siswa dapat mengakses materi, Mode Naik Gunung, dan Bank Soal HOTS secara gratis dengan kuota harian EkoTutor AI dan Soluna 3D yang terisi ulang otomatis setiap pukul 00:00 WIB. Siswa yang tergabung di kelas aktif guru sekolah mitra mendapatkan akses fitur premium gratis dengan batas pemakaian wajar (FUP) lebih tinggi tanpa iklan interstitial. Akun Guru dan pelanggan EkoPuncak Pro mendapatkan akses AI tanpa batas harian dan bebas iklan sepenuhnya.

</details>

<details>
<summary>Apakah Widget Android, RevenueCat, dan AdMob bisa dicoba langsung di Expo Go?</summary>

Modul native seperti Widget Layar Utama Android, RevenueCat Billing, dan AdMob memerlukan Development Build (EAS Build atau `expo prebuild`). Meski begitu, aplikasi tetap dapat dijalankan di Expo Go tanpa crash karena setiap wrapper native dilengkapi pengecekan ketersediaan dan fallback aman.

</details>
