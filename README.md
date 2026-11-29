# 🏔️ EkoPuncak — Platform Gamifikasi & Studio 3D Ekonomi SMA (Kelas 10–12)

**Repository Resmi:** [`https://github.com/Lutzvex/EkoPuncak.git`](https://github.com/Lutzvex/EkoPuncak.git)  
**Database Cloud:** Supabase PostgreSQL (`https://tpmlnvzildurclxxdqkj.supabase.co`)  
**Arsitektur:** Multi-Page + Hash SPA (`index.html`, `login.html`, `app.html`) dengan **Hybrid Cloud-First + LocalStorage Fallback** (100% bebas layar kosong/CORS baik di `file://`, VS Code Live Server `127.0.0.1:5500`, maupun Vercel Production).

---

## ✨ Identitas Visual: Vibrant Light Mode (Duolingo × Ruangguru × GO Expert)

EkoPuncak dirancang secara khusus menggunakan **Vibrant Light Mode** (`#F4F6F9` & `#FFFFFF`) yang nyaman untuk membaca soal Ekonomi SMA serta memadukan keunggulan 3 aplikasi EdTech terbaik:

1. **Gaya Duolingo (Gamifikasi Taktil 3D & Jalur Gunung)**
   - Tombol 3D dengan *chunky bottom border* yang membal saat ditekan, efek suara interaktif berbasis *Web Audio API Synthesizer*, rentetan belajar harian (*Streak Api*), dan peta jalur pendakian vertikal dari Basecamp hingga Puncak.
2. **Gaya Ruangguru (Visual Belajar Terstruktur per Jenjang Kelas)**
   - Sistem kode warna jelas per kelas:
     - **Kelas 10 (Biru Cerah `#0EA5E9`)**: Kelangkaan, Biaya Peluang, Permintaan-Penawaran, Elastisitas, Struktur Pasar, & Bank Sentral.
     - **Kelas 11 (Indigo `#6366F1`)**: Pendapatan Nasional (PDB), Ketenagakerjaan, Indeks Harga & Inflasi, Kebijakan Moneter-Fiskal, & APBN/APBD.
     - **Kelas 12 (Emerald `#10B981`)**: Perdagangan Internasional & Kurs, Persamaan Dasar Akuntansi ($H = U + M$), Siklus Akuntansi Jasa, & HPP Perusahaan Dagang.
   - **Studio Video AI 3D Interaktif (60 FPS Canvas)**: Geser kurva secara langsung, amati aliran uang *Circular Flow 4 Sektor*, atur *BI-Rate*, dan seimbangkan *Timbangan Neraca Akuntansi*.
3. **Gaya GO Expert (Analitik Presisi & Tryout 5 Opsi A–E)**
   - Grafik penguasaan materi per bab dengan garis indikator **Target Lulus/Puncak** yang dapat dikalibrasi (default `80%`).
   - Seluruh kuis bab, pos gunung, dan *Quiz Battle* menggunakan standar **5 opsi jawaban (A–E)** lengkap dengan timer dan **Pembahasan Langkah-demi-Langkah (*Step-by-Step*)**.
   - **Meja Kerja Kalkulator Rumus Ekonomi** di dalam *EkoTutor AI* untuk menghitung Ekuilibrium Pasar ($P^*, Q^*$), Elastisitas Harga ($E_d$), PDB Pengeluaran ($Y = C+I+G+(X-M)$), Inflasi, dan HPP Dagang.

---

## 📁 Struktur Direktori Proyek

```text
ekopuncak-project/
├── index.html                          # 1. PUBLIC LANDING PAGE (Showcase, Simulasi Pos Gunung, & Kurikulum)
├── login.html                          # 2. AUTHENTICATION PAGE (Cloud Login, Daftar Pendaki, & 1-Klik Demo)
├── app.html                            # 3. MAIN APPLICATION SHELL (Sidebar, Topbar, & 7 Tampilan Utama)
├── README.md                           # Dokumentasi Lengkap Proyek
├── .gitignore                          # Aturan Git Ignore standar
├── vercel.json                         # Konfigurasi routing & header untuk Vercel
├── deploy-github.sh                    # Script otomatis git init, remote add, commit, & push ke GitHub
├── database/
│   ├── schema.sql                      # Skema DDL PostgreSQL Supabase (profiles, mountain_progress, study_rooms, curriculum_chapters, learning_videos)
│   └── seed.sql                        # Data awal Liga Zamrud Nasional, rekor gunung, & Study Room
├── supabase/
│   └── migrations/
│       └── seed_economics_videos.sql   # Migrasi & Seeder 27 Bab Kurikulum + 54 Video YouTube (ON CONFLICT DO UPDATE)
├── assets/
│   ├── vendor/
│   │   └── lucide.min.js               # Library ikon lokal (anti gagal muat saat offline)
│   └── css/
│       ├── core-theme.css              # Design tokens, tipografi Plus Jakarta Sans & Nunito, Light Mode
│       ├── components-3d.css           # Tombol 3D Duolingo, toggle 3D, badge Ruangguru, progress bar GO Expert
│       ├── landing-auth.css            # Styling khusus halaman publik (index.html) & autentikasi (login.html)
│       └── app-views.css               # Styling 7 tampilan utama aplikasi, peta gunung SVG, & Studio 3D
└── src/
    ├── config/
    │   ├── supabase-config.js          # Kredensial aktif Supabase (tpmlnvzildurclxxdqkj.supabase.co) & Master Links
    │   ├── app-config.js               # Gelar level, aturan Liga Zamrud, target harian, & preferensi default
    │   └── audio-fx.js                 # Efek suara Web Audio API (klik 3D, benar, salah, naik level, puncak)
    ├── core/
    │   ├── utils.js                    # Helper DOM, format angka Rupiah/persen, modal, toast, & confetti
    │   ├── db-client.js                # Klien Hybrid Supabase Cloud + LocalStorage Fallback otomatis
    │   ├── state.js                    # Reactive state store (profil, XP, streak, progres 27 bab, 54 video & gunung)
    │   ├── auth-guard.js               # Validator sesi & sinkronisasi awal ke Supabase Cloud
    │   └── router.js                   # Hash router (#dashboard, #learning, #mountain, #tutor, #room, #leaderboard, #settings)
    ├── data/
    │   ├── economicsCurriculumVideos.ts # Typed constant TypeScript: ECONOMICS_CURRICULUM_VIDEOS (27 Bab & 54 Video)
    │   ├── economics-curriculum-videos.js # Browser runtime dataset 27 Bab & 54 Video YouTube + Master References
    │   ├── curriculum-kelas10.js       # 12 Bab Lengkap (Pos 1–12 Fase E) Ekonomi Kelas 10 + 24 Video YouTube
    │   ├── curriculum-kelas11.js       # 9 Bab Lengkap (Pos 13–21 Fase F1) Ekonomi Kelas 11 + 18 Video YouTube
    │   ├── curriculum-kelas12.js       # 6 Bab Lengkap (Pos 22–Puncak 27 Fase F2) Akuntansi & Digital Kelas 12 + 12 Video
    │   ├── studio-videos-data.js       # Simulasi Studio Video 3D Interaktif + Narasi Suara
    │   ├── mountain-questions.js       # 27 Pos Pendakian Berjenjang + Bank Soal Multi-Varian 5 Opsi (A–E)
    │   └── community-data.js           # Data awal Study Room (EKO-XII7, AKT-2026), Liga Zamrud, & Misi
    ├── components/
    │   ├── illustrations.js            # Ilustrasi SVG pegunungan, maskot pendaki, & grafik ring
    │   ├── sidebar.js                  # Navigasi Sidebar + Kartu Profil Bawah (klik -> #settings)
    │   ├── topbar.js                   # Pemilih Kelas 10/11/12, Streak, XP, Badge Cloud Supabase, & Tombol Settings
    │   ├── video-player.js             # Mesin pemutar Studio Video 3D & Web Speech API
    │   ├── quiz-modal.js               # Komponen modal kuis 5 opsi (A–E) dengan timer & pembahasan
    │   └── toast.js                    # Notifikasi toast & dialog konfirmasi 3D
    ├── views/
    │   ├── dashboard-view.js           # #dashboard   — Analitik GO Expert, Target Lulus, & Grafik 7 Hari
    │   ├── learning-view.js            # #learning    — Modul Belajar Kelas 10–12 & Studio Video 3D
    │   ├── mountain-view.js            # #mountain    — Peta Naik Gunung Duolingo & Speedrun Stopwatch
    │   ├── tutor-view.js               # #tutor       — EkoTutor AI + Kalkulator Rumus Ekonomi Interaktif
    │   ├── room-view.js                # #room        — Study Room Kolaboratif, Kode Room, Pomodoro & Quiz Battle
    │   ├── leaderboard-view.js         # #leaderboard — Klasemen Liga Zamrud, Rekor Puncak & Misi Harian
    │   └── settings-view.js            # #settings    — Edit Profil, Kalibrasi Target, Toggle Audio/Animasi & Cloud Sync
    └── pages/
        ├── landing-page.js             # Controller interaktif untuk index.html
        └── auth-page.js                # Controller autentikasi Cloud & 1-Klik Demo untuk login.html
```

---

## ☁️ Konfigurasi Database Supabase Cloud

Kredensial proyek Supabase sudah dikonfigurasi langsung di [`src/config/supabase-config.js`](src/config/supabase-config.js):

- **Project URL:** `https://tpmlnvzildurclxxdqkj.supabase.co`
- **REST Endpoint:** `https://tpmlnvzildurclxxdqkj.supabase.co/rest/v1/`

### Cara Mengaktifkan Tabel di Supabase SQL Editor:
1. Buka dashboard proyek Supabase Anda (`tpmlnvzildurclxxdqkj`).
2. Masuk ke menu **SQL Editor** -> klik **New Query**.
3. Salin seluruh isi file [`database/schema.sql`](database/schema.sql) lalu klik **Run** (atau salin langsung dari tombol **"Lihat Skema SQL Supabase"** di menu `#settings` dalam aplikasi).
4. *(Opsional)* Salin dan jalankan [`database/seed.sql`](database/seed.sql) untuk mengisi data awal papan peringkat nasional dan Study Room.
5. Klik tombol **"🔄 Test & Sinkronkan Cloud Database"** di halaman `#settings` aplikasi.

> **Catatan Ketahanan (Hybrid Fallback):** Bahkan jika tabel SQL belum dijalankan atau pengguna sedang offline, `src/core/db-client.js` secara otomatis menangkap error dan menyimpan seluruh progres di `LocalStorage` sehingga aplikasi **tidak pernah mengalami crash atau layar kosong**.

---

## 🚀 Cara Menjalankan & Deploy

### 1. Menjalankan secara Lokal (VS Code Live Server / Browser Langsung)
- Buka folder proyek di VS Code lalu klik **"Go Live"** (Live Server di `http://127.0.0.1:5500/index.html` atau `http://127.0.0.1:5500/app.html`).
- Atau klik dua kali langsung file `index.html` / `app.html` di File Explorer (seluruh script dimuat secara berurutan tanpa kendala CORS).

### 2. Push ke GitHub (`https://github.com/Lutzvex/EkoPuncak.git`)
Jalankan script helper:
```bash
bash deploy-github.sh
```

### 3. Deploy ke Vercel
1. Buka [Vercel Dashboard](https://vercel.com/new) dan impor repository `Lutzvex/EkoPuncak`.
2. Biarkan pengaturan *Framework Preset* sebagai **Other** (Static Site) karena [`vercel.json`](vercel.json) sudah mengatur routing dengan rapi.
3. Klik **Deploy** — selesai!
