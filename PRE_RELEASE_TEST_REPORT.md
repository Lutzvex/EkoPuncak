# EkoPuncak — Pre-Production Test Report & Go-Live Checklist

**Tanggal Audit:** 30 November 2026  
**Cakupan:** Website EkoPuncak (Vercel), Aplikasi Mobile React Native Expo (`ekopuncak-mobile`, `id.ekopuncak.mobile` v1.0.0), & Backend Supabase (`tpmlnvzildurclxxdqkj`)  
**Status Keseluruhan:** **SIAP RILIS (GO-LIVE READY)** — 46/46 Tes Otomatis **PASS** · 0 **FAIL** · Expo Metro Bundle **PASS (2.032 modul, 270 aset)**

---

## 1. Ringkasan Hasil Pengujian Otomatis (Tahap 1, 2, & 3)

| Tahap | Skrip Uji Otomatis | Hasil | Ringkasan Verifikasi |
| :---: | :--- | :---: | :--- |
| **Tahap 1** | `node scripts/preprod-security-audit.mjs` | **17 PASS · 0 FAIL · 0 WARN** *(2 live auth opsional via ENV)* | Secret scan 154 file klien bersih (`role=anon` saja, 0 API Key LLM, 0 localhost), proxy server `api/ekotutor.js` (CORS ketat, JWT 401, rate-limit 429), Anti-XSS (`u.esc`, `u.toast`, `u.md`, `u.safeUrl`), validasi magic bytes upload JPG/PNG/WebP (tolak SVG/HTML & >2MB), header keamanan `vercel.json`, & **Live Supabase Anon RLS sudah terkunci (`user_sync_state` 0 rows, `profiles` 0 rows, RPC Guru 401)**. |
| **Tahap 2** | `node scripts/preprod-web-e2e.mjs` | **16 PASS · 0 FAIL** | Chromium Headless E2E nyata: Landing HTTP 200 (0 console error, 0 broken image, 4 pose PNG transparan Maskot Raka, meta `<head>` + `manifest.json` + `og:image` HTTP 200), Kuis Hero P1–P4 + reaksi Raka + `+10 XP`, Kurikulum expand/collapse K10–12, FAQ, Top 5 Pendaki; Light ↔ Dark Mode (no FOUC sebelum CSS di `index`/`login`/`app`), kontras WCAG AAA di Landing/Login/OTP/Dashboard/Modal/Portal Guru & **Tabel Akuntansi HOTS (`th=14.63:1`, `td=11.87:1`)**; Avatar Border `17%` vs lingkaran `50%`, 27 Hadiah Gunung, total seragam `27` Gunung; Portal Guru `verified` bebas banner kuning & tanpa Border/Badge; **Timer & Jawaban Ujian HOTS bertahan saat refresh (`39:00 → 38:54`)**; 0 horizontal overflow di `1440×900`, `768×1024`, & `375×812`. |
| **Tahap 3** | `node scripts/preprod-mobile-sync-test.mjs` + `npx expo export --platform android` | **13 PASS · 0 FAIL** + **Metro Bundle OK** | Safe profile write (verifikasi `session.user.id`, strip kolom privilege, UPDATE-first), Offline-Merge anti-overwrite (Mobile offline menang atas cloud lama + union Web), **Anti-Duplikasi XP (ActionLock + Reducer Idempoten + `QuizBattleModal.emitFinishOnce` + Web lock)**, Offline Retry Queue (`AppState` active flush), `deleteAccount` bersih 8 tabel cloud + AsyncStorage, paritas 100% 27 Gunung & Hadiah Web ↔ Mobile, **0 `console.error` redbox & 0 `console.log`** di 75 file Mobile, proteksi keyboard di 5 layar input utama, 0 `Web ↔ HP`, sapaan `getPreferredFirstName` seragam, 0 missing `require()`, safe `Linking.canOpenURL`, SecureStore-first chunked adapter (1800B), `app.json` valid (`userInterfaceStyle: "automatic"`, splash `#0B1120`, 3 izin minimal), `privacy.html` publik + Hapus Akun (Siswa & Guru), 75/75 file lolos `babel-preset-expo`, & **Expo Metro Android bundle berhasil (`AppEntry` 2.032 modul, 270 aset, 0 error)**. |

---

## 2. Daftar File yang Dibuat & Diperbaiki

### Tahap 1 — Keamanan, Supabase RLS/RPC, EkoTutor AI & Infrastruktur
- **Baru:** `api/ekotutor.js` — Proxy Serverless Vercel untuk EkoTutor AI (kunci dari `process.env`, CORS allowlist tanpa `*`, verifikasi JWT Supabase, rate limiter 20 req/mnt + cooldown 1,8 dtk → HTTP `429`, `AbortController` timeout 11 dtk).
- **Baru:** `supabase/migrations/20261130_security_hardening_rls.sql` — Trigger Anti-Mass Assignment (`protect_profile_privileged_columns`), helper `SECURITY DEFINER` anti-recursion `42P17` & safe casting `::text` (`can_view_profile_via_class`, `is_teacher_of_student`), RLS ketat `profiles`/`user_sync_state`/`ai_chat_sessions`/`chat_sessions`/`storage.objects` (`avatars` 2 MB), RPC non-PII `get_leaderboard_public`, & normalisasi nama sekolah pada RPC Portal Guru.
- **Baru:** `scripts/preprod-security-audit.mjs` — Suite uji keamanan & RLS otomatis (native Node.js).
- **Diubah:** `vercel.json`, `supabase_sync_schema.sql`, `src/config/ai-config.js`, `ekopuncak-mobile/src/config/ai-config.js`, `src/views/tutor-view.js`, `ekopuncak-mobile/src/screens/TutorScreen.js`, `src/core/utils.js`, `src/core/db-client.js`, `src/core/teacher-service.js`, `src/core/state.js`, `src/components/avatar-studio.js`, `src/components/student-class-hub.js`, `src/views/teacher/teacher-announcements-view.js`, `ekopuncak-mobile/src/config/supabase-mobile.js`, `ekopuncak-mobile/src/components/AvatarStudioModal.js`, `ekopuncak-mobile/src/context/SyncStateContext.js`.

### Tahap 2 — Pengujian E2E & Audit Fungsional Website
- **Baru:** `scripts/preprod-web-e2e.mjs` — Suite uji E2E Chromium Headless (CDP native Node.js, tanpa npm bloat) untuk pengujian lokal & produksi Vercel.
- **Baru:** `manifest.json` — Alias PWA manifest identik dengan `site.webmanifest` agar `/manifest.json` selalu HTTP 200.
- **Diubah:** `index.html`, `login.html`, `app.html` (urutan script anti-FOUC sebelum CSS + Dark Mode & toggle `#authThemeToggle` di `login.html` + seragamkan teks `27 Gunung Ekspedisi`), `assets/css/landing-auth.css` (harmonisasi Dark Mode Deep Navy Slate untuk Login/OTP/Portal Guru), `src/pages/auth-page.js`, `src/core/state.js`, `src/views/dashboard-view.js` (lencana live `X/27 Gunung`), `src/views/question-bank-view.js` (persistensi Mode Ujian Berwaktu + deadline `endsAt` anti-reset saat refresh tab).

### Tahap 3 — Mobile, Sinkronisasi Web ↔ Mobile & Kesiapan Store
- **Baru:** `ekopuncak-mobile/src/utils/syncLogic.js` — Engine murni Offline-Merge, `createActionLock`, `applyClaimQuestIdempotent`, & `applyQuestionAttemptIdempotent`.
- **Baru:** `scripts/preprod-mobile-sync-test.mjs` — Unit test sync, anti-duplikasi XP, audit UI/keyboard/aset, & full Babel transpilation check.
- **Baru:** `privacy.html` — Halaman publik HTTPS Kebijakan Privasi & Prosedur Hapus Akun (untuk syarat Google Play Console & Apple App Store).
- **Diubah:** `ekopuncak-mobile/src/context/SyncStateContext.js` (wire `actionLockRef`, reducer idempoten, offline retry queue saat `AppState` aktif, `deleteAccount` 8 tabel, ganti 7 `console.error` → `devWarn`), `ekopuncak-mobile/src/components/QuizBattleModal.js` (`finishCalledRef` / `emitFinishOnce`), `ekopuncak-mobile/src/utils/teacher-service.js` (UPDATE-first bebas `42501` & ganti 4 `console.error` → `devWarn`), `ekopuncak-mobile/src/config/supabase-mobile.js` (SecureStore-first chunked token storage adapter 1800B + migrasi otomatis dari AsyncStorage), `ekopuncak-mobile/app.json` (`userInterfaceStyle: "automatic"`), `ekopuncak-mobile/src/screens/SettingsScreen.js` (sapaan `getPreferredFirstName`, `KeyboardAvoidingView` pada halaman & modal Hapus Akun, tautan `privacy.html`), `ekopuncak-mobile/src/screens/teacher/TeacherProfileScreen.js` (`KeyboardAvoidingView`, ganti `console.error` → `console.warn` dev-only, tautan Kebijakan Privasi & Hapus Akun Guru), `ekopuncak-mobile/src/screens/LearningScreen.js` (guard `Linking.canOpenURL` + `try/catch` pemutar YouTube), `src/core/state.js` (action lock `recordExpeditionPosResult` di Web).

---

## 3. Perintah Menjalankan Ulang Seluruh Tes Otomatis

```powershell
# Tahap 1 — Audit Keamanan & Live RLS/RPC:
node scripts/preprod-security-audit.mjs

# Tahap 1 (Mode Penuh dengan akun tes Siswa & Guru setelah login):
$env:TEST_STUDENT_EMAIL="siswa1@domain.com"; $env:TEST_STUDENT_PASSWORD="***"
$env:TEST_TEACHER_EMAIL="guru@domain.com"; $env:TEST_TEACHER_PASSWORD="***"
node scripts/preprod-security-audit.mjs --require-live

# Tahap 2 — E2E Website (Lokal & Produksi Vercel):
node scripts/preprod-web-e2e.mjs
node scripts/preprod-web-e2e.mjs --url=https://ekopuncak.vercel.app

# Tahap 3 — Unit Test Sync, Anti-Duplikasi XP, Aset & Transpilasi Mobile:
node scripts/preprod-mobile-sync-test.mjs
```

---

## 4. Aksi Pra-Deploy & Checklist Manual Singkat di HP Fisik

### A. Konfigurasi Server & Store (Wajib Sebelum Publish)
- [ ] **Rotasi Kunci Gemini Lama & Set ENV Vercel:** Hapus/cabut API Key Gemini lama berawalan `AQ.Ab8RN6...` di Google Cloud/AI Studio, lalu tambahkan `GEMINI_API_KEY` (baru) dan `SUPABASE_ANON_KEY` di **Vercel → Settings → Environment Variables**, kemudian redeploy Vercel.
- [ ] **Aktifkan Enkripsi Keystore/Keychain Token Mobile (Direkomendasikan sebelum build APK/AAB):**
  ```powershell
  cd ekopuncak-mobile
  npx expo install expo-secure-store
  ```
  *(Adapter chunked SecureStore di `src/config/supabase-mobile.js` sudah siap pakai dan akan otomatis aktif begitu paket terpasang.)*
- [ ] **Tautan Kebijakan Privasi di Play Console / App Store Connect:** Daftarkan URL `https://ekopuncak.vercel.app/privacy.html` (dan URL Penghapusan Akun: `https://ekopuncak.vercel.app/privacy.html#hapus-akun`).

### B. Checklist Verifikasi Singkat di HP Fisik (Android / iOS)
- [ ] **Tes Keyboard Nyata:** Buka layar **EkoTutor AI**, **Login/OTP 6 Digit**, **Study Room**, dan **Edit Profil / Modal Hapus Akun** di HP fisik — pastikan kotak input & tombol kirim terdorong rapi tepat di atas keyboard tanpa terpotong.
- [ ] **Tes Mode Pesawat (Offline → Online):** Aktifkan Mode Pesawat, selesaikan 1 pos gunung / jawab 1 soal HOTS — pastikan **tidak muncul layar merah**, lalu matikan Mode Pesawat dan buka kembali aplikasi (foreground) untuk memastikan XP & pos otomatis naik ke Supabase dan muncul di Web.
- [ ] **Tes Adaptive Icon & Splash Screen (APK/AAB Build):** Instal build APK/AAB (`eas build` / preview build) di HP Android, cek ikon launcher bentuk lingkaran & squircle agar wajah + pom-pom Raka tidak terpotong, dan pastikan Splash Screen berlatar Deep Navy `#0B1120`.
- [ ] **Tes Bagikan Tautan WhatsApp / Media Sosial:** Kirim tautan `https://ekopuncak.vercel.app` ke WhatsApp/Telegram setelah deploy untuk memastikan thumbnail OpenGraph (`og-ekopuncak.png`, 1200×630) dan judul *EkoPuncak* muncul tajam.
