# EkoPuncak

EkoPuncak adalah platform belajar Ekonomi SMA (Kelas 10–12) berbasis kurikulum merdeka dan gamifikasi progres yang tersedia di tiga klien: Web (PWA), Desktop (Electron), dan Mobile (React Native / Expo). Seluruh progres belajar, XP, streak, dan riwayat latihan disinkronkan lintas perangkat melalui Supabase dengan penyimpanan lokal sebagai cadangan saat luring.

- **Web Produksi:** https://ekopuncak.vercel.app
- **Unduhan & Rilis (Desktop & Android):** https://github.com/Lutzvex/EkoPuncak/releases
- **Repositori:** https://github.com/Lutzvex/EkoPuncak

## Fitur Utama

- **Bank Soal HOTS (840 Soal):** 840 soal terkurasi (280 soal per kelas untuk Kelas 10, 11, dan 12) dalam format pilihan ganda 5 opsi (A–E), matriks Benar/Salah, tabel data, serta grafik/diagram interaktif lengkap dengan pembahasan langkah demi langkah.
- **Mode Naik Gunung:** Jalur latihan berjenjang per bab dengan sistem pos pendakian, pencatat waktu, dan pemantauan target ketuntasan belajar tanpa pengulangan soal.
- **Materi & Video Pembelajaran:** Ringkasan konsep per jenjang kelas, tautan buku teks resmi, dan integrasi video pembelajaran YouTube.
- **EkoTutor AI (Siswa & Portal Guru):** Asisten belajar Ekonomi dan Akuntansi berbasis serverless API (`/api/ekotutor`, `/api/ekotutor-transcribe`, dan `/api/ekotutor-voice`) yang mendukung tanya-jawab teks, analisis gambar soal, mode suara, kalkulator rumus ekonomi, serta asisten khusus pedagogi dan evaluasi kelas di Portal Guru.
- **7 Kasta Liga & Sistem Season 30 Hari:** Ruang belajar kolaboratif menggunakan kode ruang (Pomodoro dan kuis bersama), misi harian, serta papan peringkat 7 kasta liga (Perunggu, Perak, Emas, Safir, Zamrud, Berlian, hingga Zenit) dengan mekanisme soft reset bulanan ("Turun Kasta") sementara XP Total dan Level akun tetap permanen.
- **Lokalisasi Instan 27 Bahasa & Dark/Light Mode:** Sistem i18n statis 0ms untuk 27 bahasa dengan paritas penuh lintas Web, Desktop, dan Mobile, serta preferensi tema Gelap/Terang tersinkronisasi tanpa kilatan tema saat perpindahan halaman.
- **Sinkronisasi Lintas Perangkat:** Penyimpanan akun dan progres pada Supabase PostgreSQL (Auth + RLS) yang berbagi data antara klien Web, Desktop, dan Mobile, dengan fallback lokal saat koneksi terputus.

## Arsitektur & Struktur Repositori

Frontend web dibangun menggunakan HTML/CSS/JavaScript modular tanpa bundler (`index.html`, `login.html`, `app.html`, `privacy.html`) bersama service worker (`sw.js`) dan tiga endpoint serverless Vercel di `api/`. Klien Desktop membungkus aplikasi web yang sama ke dalam Electron melalui `ekopuncak-desktop/scripts/sync-web.mjs` ditambah alur welcome, onboarding, dan login khusus desktop. Klien Mobile berada secara terpisah di `ekopuncak-mobile/` menggunakan Expo.

```text
.
├── index.html                           # Halaman landing publik dan tautan unduhan aplikasi
├── login.html                           # Halaman autentikasi (login, registrasi, mode demo)
├── app.html                             # Shell utama aplikasi web (hash SPA)
├── privacy.html                         # Kebijakan privasi
├── sw.js                                # Service worker caching PWA
├── manifest.webmanifest                 # Manifest aplikasi web
├── vercel.json                          # Rewrites dan security headers Vercel
├── api/
│   ├── ekotutor.js                      # Endpoint chat/vision EkoTutor AI siswa & guru (Groq & Gemini)
│   ├── ekotutor-transcribe.js           # Endpoint transkripsi audio EkoTutor
│   └── ekotutor-voice.js                # Endpoint mode suara 1-hop EkoTutor
├── assets/                              # CSS (assets/css/), audio, avatar, brand, gambar, mascot, vendor
├── public/                              # Aset statis publik (ikon 7 kasta liga, media soal, PDF buku paket)
├── src/
│   ├── components/                      # Komponen UI (sidebar, topbar, modal kuis, toast, ilustrasi)
│   ├── config/                          # Konfigurasi Supabase, aplikasi, audio, dan tautan unduhan
│   ├── core/                            # State store, hash router, auth guard, i18n, season-engine, klien DB
│   ├── data/                            # Kurikulum Kelas 10–12, video, Bank Soal 840 soal, data komunitas
│   ├── i18n/                            # Kamus statis 27 bahasa
│   ├── pages/                           # Controller halaman landing dan autentikasi
│   ├── utils/                           # Utilitas bersama
│   └── views/                           # Tampilan siswa (#dashboard..#settings) dan Portal Guru (views/teacher/)
├── database/
│   ├── schema.sql                       # Skema utama tabel PostgreSQL Supabase
│   └── seed.sql                         # Data awal papan peringkat dan ruang belajar
├── supabase/
│   └── migrations/
│       ├── seed_economics_videos.sql    # Migrasi & seeder bab kurikulum serta daftar video
│       ├── 20261130_security_hardening_rls.sql  # Penguatan kebijakan Row Level Security (RLS)
│       └── 20261202_rank_season_system.sql      # Skema XP Musim & 7 kasta liga (Season 30 hari)
├── supabase_*.sql                       # Skrip SQL tambahan (sinkronisasi, bank soal HOTS/hybrid, portal guru)
├── scripts/
│   ├── dev-server.mjs                   # Server pengembangan lokal (file statis + routing /api/*)
│   ├── validate-question-bank.mjs       # Validator struktur dan konsistensi bank soal
│   ├── preprod-security-audit.mjs       # Audit keamanan pra-rilis (headers, API guard, RLS, secrets)
│   ├── preprod-web-e2e.mjs              # Pengujian end-to-end klien web
│   └── preprod-mobile-sync-test.mjs     # Pengujian sinkronisasi data klien mobile
├── ekopuncak-desktop/
│   ├── main.js                          # Proses utama Electron, protokol app://ekopuncak, auto-updater
│   ├── preload.js                       # Bridge IPC terbatas (contextIsolation aktif)
│   ├── welcome.html                     # Layar sambutan desktop
│   ├── onboarding.html                  # Alur pemetaan jalur belajar 6 tahap
│   ├── offline.html                     # Halaman cadangan saat luring
│   ├── build/                           # Aset ikon build installer
│   ├── scripts/sync-web.mjs             # Sinkronisasi aset web ke bundel desktop (web-dist/)
│   └── package.json                     # Konfigurasi Electron & electron-builder (v1.1.0)
├── ekopuncak-mobile/
│   ├── App.js                           # Entry point aplikasi Expo / React Native
│   ├── app.json                         # Konfigurasi aplikasi Expo
│   ├── eas.json                         # Profil build EAS (development, preview, production)
│   ├── src/                             # Komponen, screen, context, tema, i18n, dan data mobile
│   └── package.json                     # Dependensi Expo & React Native
└── .github/
    └── workflows/
        └── release-desktop.yml          # Pipeline CI/CD build dan rilis installer Desktop lintas OS
```

## Menjalankan Secara Lokal

### Prasyarat

- Node.js 22 atau lebih baru
- Proyek Supabase aktif (untuk autentikasi dan sinkronisasi cloud)
- API key Groq dan/atau Google Gemini jika ingin menguji endpoint EkoTutor AI (`/api/ekotutor` dan `/api/ekotutor-transcribe`)

### Konfigurasi Variabel Lingkungan

Buat file `.env.local` di root repositori (jangan di-commit ke Git) untuk menjalankan server pengembangan dan endpoint EkoTutor AI secara lokal:

```env
# Server lokal (opsional, default 3000)
PORT=3000

# Provider LLM untuk EkoTutor AI (isi minimal salah satu)
GROQ_API_KEY=<your-groq-api-key>
GEMINI_API_KEY=<your-gemini-api-key>

# Override model (opsional)
GROQ_TEXT_MODEL=
GROQ_VISION_MODEL=
GEMINI_PRIMARY_MODEL=
GEMINI_FALLBACK_MODEL=

# Verifikasi token & kebijakan API (opsional saat lokal, disarankan di produksi)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<your-supabase-anon-key>
EKOTUTOR_REQUIRE_AUTH=false
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

Pengaturan rate-limit tambahan (`AI_RATE_LIMIT_PER_MIN`, `AI_MIN_COOLDOWN_MS`, `AI_TIMEOUT_MS`, `AI_TRANSCRIBE_RATE_LIMIT_PER_MIN`, `AI_TRANSCRIBE_MIN_COOLDOWN_MS`) dapat ditambahkan bila diperlukan di `.env.local` atau Environment Variables Vercel.

### 1. Menjalankan Aplikasi Web

```bash
node scripts/dev-server.mjs
```

Server berjalan di `http://localhost:3000` (melayani file statis sekaligus memetakan rute `/api/ekotutor` dan `/api/ekotutor-transcribe`).

### 2. Menjalankan Aplikasi Desktop (Electron)

```bash
cd ekopuncak-desktop
npm install
npm start
```

Perintah `npm start` otomatis menjalankan `npm run sync` (`scripts/sync-web.mjs`) untuk menyalin aset web terbaru ke `ekopuncak-desktop/web-dist/` sebelum membuka jendela Electron.

### 3. Menjalankan Aplikasi Mobile (Expo)

```bash
cd ekopuncak-mobile
npm install
npx expo start
```

Buka menggunakan Expo Go, Android Emulator, atau iOS Simulator.

## Database & Validasi

### Menyiapkan Skema Supabase

Jalankan file SQL melalui Supabase SQL Editor dengan urutan berikut:

1. `database/schema.sql` — membuat tabel inti (`profiles`, progres gunung, ruang belajar, bab kurikulum, video).
2. `supabase_sync_schema.sql` — penyesuaian tabel/kolom sinkronisasi lintas perangkat.
3. `supabase/migrations/seed_economics_videos.sql` — mengisi daftar bab kurikulum dan video pembelajaran.
4. `supabase/migrations/20261130_security_hardening_rls.sql` — menerapkan kebijakan Row Level Security (RLS).
5. `supabase/migrations/20261202_rank_season_system.sql` — menyiapkan kolom XP Musim dan sistem 7 kasta liga (Season 30 hari).
6. *(Opsional)* `database/seed.sql`, `supabase_hots_rich_questions.sql`, `supabase_mountain_hybrid_questions.sql`, dan `supabase_teacher_portal.sql` sesuai kebutuhan data awal dan fitur bank soal/portal guru.

### Skrip Pengecekan & Pengujian

Jalankan skrip validasi dari root repositori sebelum melakukan commit atau rilis:

```bash
# Validasi integritas dan format seluruh Bank Soal
node scripts/validate-question-bank.mjs

# Audit keamanan pra-rilis (headers, proteksi API, RLS, pencegahan kebocoran kunci)
node scripts/preprod-security-audit.mjs
```

Tersedia juga pengujian tambahan untuk alur web dan sinkronisasi mobile:

```bash
node scripts/preprod-web-e2e.mjs
node scripts/preprod-mobile-sync-test.mjs
```

## Rilis & Deployment

### Web (Vercel)

Repositori terhubung ke Vercel dengan konfigurasi pada `vercel.json` (rewrites `/app` dan `/login`, serta security headers untuk halaman web dan `/api/*`). Pastikan variabel lingkungan produksi (`GROQ_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `EKOTUTOR_REQUIRE_AUTH`, `ALLOWED_ORIGINS`) telah diatur di pengaturan proyek Vercel. Setiap push ke branch utama otomatis memicu deployment produksi.

### Desktop (GitHub Actions & GitHub Releases)

Build dan publikasi installer Desktop diotomatiskan oleh workflow `.github/workflows/release-desktop.yml`.

1. Pastikan versi di `ekopuncak-desktop/package.json` sudah sesuai dengan tag rilis yang akan dibuat.
2. Buat dan push tag berawalan `v` (contoh: `v1.1.0`):

```bash
git tag v1.1.0
git push origin v1.1.0
```

Workflow akan menjalankan `npm run sync` dan membangun installer di runner Windows, macOS, serta Linux menggunakan `electron-builder`, lalu memublikasikan artefak ke GitHub Releases:

- **Windows (x64):** `EkoPuncak-Setup-Windows.exe`
- **macOS (Apple Silicon & Intel):** `EkoPuncak-macOS-arm64.dmg`, `EkoPuncak-macOS-x64.dmg`
- **Linux (x64):** `EkoPuncak-Linux.AppImage`

Workflow juga mendukung pemicu manual (`workflow_dispatch`) untuk verifikasi build tanpa menerbitkan rilis.

### Mobile (Expo EAS Build)

Build aplikasi Android dan iOS menggunakan konfigurasi profil di `ekopuncak-mobile/eas.json`:

```bash
cd ekopuncak-mobile

# Build APK internal/preview untuk Android
npx eas build -p android --profile preview

# Build rilis produksi (Android App Bundle / iOS)
npx eas build -p android --profile production
npx eas build -p ios --profile production
```
