# Design System: EkoPuncak Mobile (Playful Alpine Gamification)

**Target Platform:** React Native / Expo Go (SDK `~58.1.3`, RN `0.88.2`, React `19.3.0`)
**Design Philosophy:** Playful Alpine Gamification (tactile 3D warmth, crisp editorial contrast, zero visual clutter)
**Scope:** Single source of truth for Stage 1B Stitch prototyping and Expo mobile UI overhaul across 27 mountains (7 nodes/Pos), 1,004 Economics questions, O2 stamina, Streak, XP, Season League, Speedrun, and 11 local `Raka` `.webp` mascot assets.
**Compatibility Lock:** 100% Expo Go native-ready using **only** installed packages in `ekopuncak-mobile/package.json`. Zero new native dependencies (no `BlurView`, no Skia, no external chart libraries).

---

## 1. Visual Theme & Atmosphere

EkoPuncak Mobile terasa seperti **ekspedisi puncak pegunungan yang cerah, taktil, dan bersahabat**: udara pagi yang lapang di permukaan kanvas, tombol 3D yang membal saat ditekan, serta maskot **Raka** yang hadir sebagai teman mendaki yang ekspresif.

- **Light Mode ("Sunlit Alpine Meadow"):** Kanvas bersih putih-kabut alpine (`#F8FAF7`) dengan kartu seputih salju (`#FFFFFF`). Puncak layar Beranda disapu gradien hijau alpine lembut (`#D9F2A6` menuju `#F8FAF7`) untuk memberi nuansa ketinggian dan kesegaran tanpa mengganggu keterbacaan teks. Di tengah atmosfer terang ini, **tepat 1 Kartu Hero Gelap Pekat** (`#14281D`, border `#244732`) berdiri sebagai jangkar fokus utama (*Lanjutkan Pendakian* / *Unit Aktif*), menarik mata langsung ke aksi terpenting hari ini.
- **Dark Mode ("Alpine Night Camp"):** Kanvas obsidian-pinus yang tenang di layar OLED (`#0B1310`) dengan undakan permukaan dua tingkat (`#131F1A` dan `#1A2B24`), dipadukan aksen hijau cerah (`#58CC02` dan `#84CC16`) agar elemen interaktif menyala tajam tanpa silau.
- **Kepadatan & Ritme Visual:** Lapang di Beranda dan Kuis agar stimulus soal HOTS tetap nyaman dibaca; padat terstruktur pada deretan metrik (`StatBentoRow`, `DailyCheckInStrip`) dengan angka sejajar (`tabular-nums`). Hindari kartu berlapis dalam kartu, *glassmorphism* berlebihan, atau kotak pastel di sekitar jalur gunung.

---

## 2. Installed Expo Go Stack Lock

Semua komponen, grafik, dan animasi pada blueprint ini dikunci ketat ke dependency yang **sudah terpasang** di `ekopuncak-mobile/package.json`:

| Kategori | Library Terpasang | Peran di Blueprint |
|---|---|---|
| **Motion 60fps** | `react-native-reanimated` (`4.7.1`), `react-native-worklets` (`0.13.0`), `react-native-gesture-handler` (`~3.3.0`), RN `Animated` | Fisika tombol 3D, spring grafik batang, transisi tab bar, transisi jalur gunung |
| **Micro-FX** | `lottie-react-native` (`~7.5.0`) | Selektif: ledakan kilau tap Raka, nyala api Streak, selebrasi puncak |
| **Vector & Chart** | `react-native-svg` (`15.16.0`), `@expo/vector-icons` (`^15.0.2`, `Ionicons`) | Jalur S-curve gunung, kurva atas `CurvedBottomTabBar`, grid grafik, ikon garis tegas |
| **Surface & System** | `expo-linear-gradient` (`~58.0.4`), `expo-status-bar` (`~58.0.6`), `expo-font` (`~58.0.12`), `react-native-safe-area-context` (`~5.11.1`) | Sapuan gradien header alpine, safe-area dock, status bar |
| **Tactile Feedback** | `expo-haptics` (`~58.0.8`) via `src/utils/haptics.js` (`triggerHaptic`) | Haptic tunggal anti-tumpuk (cooldown 95 ms, sinkron `reduceMotion`) |
| **Navigation** | `@react-navigation/bottom-tabs` (`^7.2.0`), `native-stack` (`^7.2.0`), `native` (`^7.0.14`) | `MainTabs` (`Beranda`, `Belajar`, `SolunaTab`, `Ruang`, `Profil`) & stack kuis |

---

## 3. Color Palette & Roles (WCAG AA >= 4.5:1 Verified)

Seluruh pasangan teks dan latar belakang di bawah ini terverifikasi matematis memenuhi minimal **WCAG AA 4.5:1** untuk teks normal (dan **>= 3.0:1** untuk ikon/elemen grafis). Token memetakan langsung ke `src/theme/tokens.js` (`getThemeColors(isDark)`).

### 3.1 Light Mode ("Sunlit Alpine Meadow")

| Nama Deskriptif | Hex | Peran Fungsional | Rasio Kontras Terverifikasi |
|---|---|---|---|
| **Alpine Mist Canvas** | `#F8FAF7` | Latar belakang kanvas utama layar (`theme.bg`) | Base kanvas |
| **Summit Snow Surface** | `#FFFFFF` | Permukaan kartu utama, tab bar, sheet (`theme.surface`) | Base kartu |
| **Meadow Mist Tint** | `#EEF5EC` | Permukaan chip netral, track progress, state tekan sekunder (`theme.bgSoft`) | Base chip |
| **Sunlit Lime Header Wash** | `#D9F2A6` -> `#EDF8D8` -> `#F8FAF7` | Sapuan gradien lembut di bagian atas header Beranda (0% -> 45% -> 100%) | `#102318` di `#D9F2A6` = **13.48:1** |
| **Deep Pine Hero Surface** | `#14281D` | Latar belakang **1 Kartu Hero Gelap Pekat** di Beranda (`theme.heroBg`) | `#FFFFFF` di `#14281D` = **15.54:1** |
| **Pine Canopy Border** | `#244732` | Garis tepi & lip bawah Kartu Hero gelap (`theme.heroBorder`) | Struktural |
| **Pine Ridge Track** | `#1E3A2A` | Track progress bar bersegmen & badge dalam Kartu Hero | `#C6DFD0` di `#14281D` = **11.00:1** |
| **Vivid Alpine Green (CTA Fill)** | `#58CC02` | Warna isi tombol 3D utama (*Lanjut*) & bar aktif grafik | Dengan ink `#0B1F13` = **8.24:1** (AAA) |
| **Alpine Green Lip (3D Shadow)** | `#3E9200` | Bibir bayangan solid `4px` di bawah tombol `#58CC02` | Elevasi taktil |
| **Sunlit Alpine Lime** | `#84CC16` | Isi segmen progress pada Hero Gelap & sorotan badge positif | `#84CC16` di `#14281D` = **7.87:1** |
| **Deep Pine CTA Ink** | `#0B1F13` | Teks & ikon tombol di atas `#58CC02` / `#84CC16` (wajib gelap, hindari putih di `#58CC02` karena hanya 2.09:1) | **8.24:1** di `#58CC02`, **8.72:1** di `#84CC16` |
| **Forest Text Green** | `#2D7A00` | Teks tautan, label tab aktif, dan teks badge hijau di latar terang | **5.14:1** di `#F8FAF7`, **5.39:1** dg putih |
| **Alpine Charcoal Ink** | `#102318` | Judul utama, angka statistik besar, isi teks primer (`theme.text`) | **16.46:1** di `#FFFFFF` |
| **Slate Pine Secondary** | `#3B5246` | Subjudul, metadata kartu, deskripsi (`theme.textSecondary`) | **8.46:1** di `#FFFFFF` |
| **Moss Muted Ink** | `#526A5E` | Caption, label sumbu grafik, ikon tab non-aktif (`theme.muted`) | **5.86:1** di `#FFFFFF` |
| **Dew Hairline Border** | `#DCE6DF` | Garis tepi kartu 1dp dan pemisah tipis (`theme.border`) | Struktural |

### 3.2 Dark Mode ("Alpine Night Camp")

| Nama Deskriptif | Hex | Peran Fungsional | Rasio Kontras Terverifikasi |
|---|---|---|---|
| **Alpine Obsidian Canvas** | `#0B1310` | Latar belakang utama layar AMOLED-friendly (`theme.bg`) | Base kanvas |
| **Night Pine Card** | `#131F1A` | Permukaan kartu utama, grafik, tab bar (`theme.surface`) | Base kartu |
| **Canopy Slate Elevated** | `#1A2B24` | Permukaan kartu terangkat, pill aktif, opsi terpilih (`theme.surfaceElevated`) | Base elevated |
| **Deep Pine Hero Surface** | `#14281D` | Latar Kartu Hero dengan border `#2E5C41` agar terpisah tegas dari `#0B1310` | `#FFFFFF` di `#14281D` = **15.54:1** |
| **Vibrant Alpine Green** | `#58CC02` | Aksen primer, isi tombol 3D (ink `#0B1F13`), tab aktif, bar aktif | **9.02:1** di `#0B1310`, **8.12:1** di `#131F1A` |
| **Sunlit Alpine Lime** | `#84CC16` | Aksen sekunder, progress bar bersegmen, highlight metrik naik | **8.58:1** di `#131F1A`, **7.51:1** di `#1A2B24` |
| **Glacier White Ink** | `#F1F7F3` | Teks primer & angka statistik tanpa silau putih murni (`theme.text`) | **15.61:1** di `#131F1A` |
| **Mist Sage Secondary** | `#B8CEC1` | Teks sekunder & deskripsi (`theme.textSecondary`) | **10.20:1** di `#131F1A` |
| **Lichen Muted Ink** | `#8AA596` | Label sumbu grafik, tab non-aktif, caption (`theme.muted`) | **6.38:1** di `#131F1A`, **5.59:1** di `#1A2B24` |
| **Pine Shadow Border** | `#22362D` | Garis tepi kartu 1dp pengganti bayangan jatuh (`theme.border`) | Struktural |

### 3.3 Semantic Gamification Accents

| Domain | Light (Text / Fill / Soft) | Dark (Text / Fill / Soft) | Kegunaan Eksklusif |
|---|---|---|---|
| **Streak & Api** | `#B45309` (5.02:1) / `#F59E0B` / `#FEF3C7` | `#FBBF24` (10.16:1) / `#F59E0B` / `rgba(251,191,36,0.16)` | Streak harian, check-in ribbon, api menyala |
| **O2 Stamina** | `#0369A1` (5.93:1) / `#0EA5E9` / `#E0F2FE` | `#38BDF8` (7.91:1) / `#0EA5E9` / `rgba(56,189,248,0.16)` | Tabung O2 (maks 5), info penguasaan konsep |
| **Salah / Bahaya** | `#B91C1C` (6.47:1) / `#DC2626` / `#FEF2F2` | `#F87171` (6.13:1) / `#DC2626` / `rgba(248,113,113,0.16)` | Jawaban salah, peringatan O2 habis, tombol hapus |
| **Soluna 3D Orb** | `#6D28D9` (7.10:1) / `#7C3AED` / `#F3EEFF` | `#C4B5FD` (9.18:1) / `#8B5CF6` / `rgba(139,92,246,0.22)` | Khusus tab tengah *Soluna 3D* di bottom dock |

### 3.4 Mountain Trail 6-Palette Rotation (Preserved `v1.5.6d`)

Dipertahankan identik dengan `src/utils/mountain-path-helpers.js` agar paritas 27 gunung Web-Mobile tetap utuh (offset per bioma: `pine: 0`, `night: 1`, `snow: 2`, `savanna: 3`, `volcanic: 5`):

| Tema Unit | Banner / Lip | Node / Lip | Trail Selesai | Kontras Banner (Putih) |
|---|---|---|---|---|
| `emerald` | `#15803D` / `#14532D` | `#22C55E` / `#15803D` | `#22C55E` | **5.02:1** |
| `violet` | `#6D28D9` / `#4C1D95` | `#8B5CF6` / `#6D28D9` | `#8B5CF6` | **7.10:1** |
| `sky` | `#0369A1` / `#0C4A6E` | `#0EA5E9` / `#0369A1` | `#0EA5E9` | **5.93:1** |
| `tangerine` | `#C2410C` / `#9A3412` | `#F97316` / `#C2410C` | `#F97316` | **5.18:1** |
| `teal` | `#0F766E` / `#115E59` | `#14B8A6` / `#0F766E` | `#14B8A6` | **5.47:1** |
| `rose` | `#BE185D` / `#831843` | `#EC4899` / `#BE185D` | `#EC4899` | **6.04:1** |

- **Node Khusus:** `chest` (Emas Peti Bekal: node `#F59E0B`, lip `#B45309`, border `#FEF3C7`), `boss` (Emas Puncak Pos: node `#EAB308`, lip `#A16207`, border `#FEF08A`; ink `#1C1302` = **9.58:1**), `locked` (Light `#E2E8F0` / lip `#CBD5E1`; Dark `#334155` / lip `#1E293B`).

---

## 4. Typography Rules

Menggunakan font sistem native yang tajam tanpa overhead bundle (San Francisco di iOS, Roboto di Android; `Menlo`/`monospace` hanya untuk kode/timer Speedrun) selaras dengan `src/theme/tokens.js`:

- **Karakter Judul:** Tebal (`700`–`800`), rapat (`letterSpacing: -0.5` hingga `-0.15`), terasa tegas dan energik khas aplikasi gim belajar.
- **Karakter Baca Soal:** Ringan dibaca (`400`), jarak baris lega (`1.56x–1.60x`) agar stimulus kasus ekonomi dan soal HOTS panjang tidak melelahkan mata.
- **Disiplin Angka (`tabular-nums`):** Wajib memakai `fontVariant: ['tabular-nums']` pada seluruh metrik bergerak: Streak, XP, Peringkat Liga, O2, timer Speedrun, persentase grafik, dan `RollingNumber`.

| Token | Size / LineHeight | Weight | Tracking | Penggunaan |
|---|---|---|---|---|
| `display` | `28sp / 34sp` | `800` | `-0.5` | Angka KPI utama, judul sambutan, judul Puncak |
| `h1` | `22sp / 29sp` | `800` | `-0.35` | Judul layar, judul Kartu Hero Gelap, judul Pos |
| `h2` | `18sp / 25sp` | `700` | `-0.25` | Header seksi (*Aktivitas Mingguan*, *Check-in Harian*) |
| `h3` | `16sp / 23sp` | `700` | `-0.15` | Judul kartu statistik, sub-unit bab, header modal |
| `body` | `15sp / 24sp` | `400` | `0` | Teks soal HOTS, materi konsep, opsi jawaban |
| `bodySmall` | `13.5sp / 21sp` | `400` | `0` | Subjudul kartu, penjelasan pembahasan |
| `label` | `13sp / 18sp` | `600–800` | `+0.1` | Teks tombol 3D, badge status, label tab |
| `caption` | `12sp / 17sp` | `500–600` | `+0.1` | Hari `Sen–Min`, metadata elevasi, label kecil |

---

## 5. Raka Mascot Integration (11 Local `.webp` Assets)

EkoPuncak sudah memiliki **11 aset lokal `.webp`** di `ekopuncak-mobile/assets/mascot/path/` yang dimuat melalui `src/data/raka-path-assets.js` (`getRakaPathAsset(key)`):

`campfire` (`raka-campfire.webp`) · `map` (`raka-map.webp`) · `climb` (`raka-climb.webp`) · `summit` (`raka-summit.webp`) · `chest` (`raka-chest.webp`) · `study` (`raka-study.webp`) · `chart` (`raka-chart.webp`) · `speedrun` (`raka-speedrun.webp`) · `thumbsUp` (`raka-thumbs-up.webp`) · `restO2` (`raka-rest-o2.webp`) · `snack` (`raka-snack.webp`).

*(Untuk ekspresi reaksi kuis jarak dekat dengan kedipan mata otomatis, tetap gunakan 6 frame `.png` pada `src/components/ui/RakaMascot.js`: `idle`, `blink`, `cheering`, `thinking`, `encouraging`, `oops`.)*

### Aturan Penempatan Maskot
1. **Raka Peek di 3 Kartu Statistik Beranda (`StatBentoRow`):**
   - Setiap kartu pada baris 3-kolom memiliki satu ilustrasi Raka `.webp` berukuran `44–48dp` yang **mengintip dari tepi atas kartu** (`position: 'absolute'`, `top: -22`, `alignSelf: 'center'`, `zIndex: 2`, wadah kartu `overflow: 'visible'`, `paddingTop: 28`).
   - Pemetaan semantik wajib: **Streak** -> `campfire` (api unggun), **XP** -> `thumbsUp` (jempol apresiasi), **Peringkat** -> `summit` (bendera puncak).
   - Beri ruang atas kontainer (`marginTop: 22`) agar kepala Raka tidak pernah terpotong oleh header atau kartu Hero di atasnya.
2. **Raka Pendamping Jalur S-Curve Gunung (`RakaTrackCompanion`):**
   - Tepat **1 Raka utama per Pos** duduk di kantong kosong sisi kiri/kanan bergantian sepanjang kurva S 7-node (`campfire` di Basecamp, `map` di Pos 1, `climb` di tengah, `snack` sebelum puncak, `summit` di Pos akhir; konteks langkah memakai `STEP_TO_RAKA_ASSET`: `study`, `chart`, `chest`, `restO2`, `speedrun`).
   - **Larangan Tegas:** Nol pil stiker `"Tips"` / `"Info"` di bawah kaki Raka. Ketuk Raka memicu pantulan lembut + gelembung tip kontras tinggi di **atas** kepalanya (otomatis menutup dalam 4.2 detik).

---

## 6. Core Gamification Components

### 6.1 `HeroContinueCard` (Dark Focal Anchor)
- **Visual:** Kartu gelap pekat sudut sangat membulat (`24dp`), permukaan `#14281D`, border `1.5dp` `#244732` (Dark Mode: `#2E5C41`), lip bawah halus `4dp` `#0C1A12` untuk efek solid.
- **Hierarki Internal:**
  1. Baris atas: pil kecil nama gunung & bioma (mis. `Gunung Merbabu · Pos 3/6`, latar `#1E3A2A`, teks `#84CC16`) + badge O2/bintang kanan.
  2. Judul bab aktif (`h1`, `#FFFFFF`, maks 2 baris) + subjudul langkah berikutnya (`bodySmall`, `#C6DFD0`, mis. `Langkah 4: Peti Bekal`).
  3. **Progress Bar Bersegmen (7 segmen):** merepresentasikan 7 node dalam Pos aktif (`height: 8dp`, `gap: 4dp`, `borderRadius: 4dp`; segmen selesai `#58CC02`, segmen aktif `#84CC16` berdenyut lembut, segmen belum `#1E3A2A`).
  4. Baris bawah: mini metadata (`4/7 pos selesai · +120 XP`) di kiri + `Tactile3DButton` hijau cerah (`#58CC02`, lip `#3E9200`, teks `#0B1F13`) berlabel **"Lanjut"** dengan ikon panah kanan.

### 6.2 `StatBentoRow` (3-Card Metric Strip + Raka Peek)
- **Layout:** Baris horizontal 3 kartu sejajar (`flex: 1`, `gap: 10dp`, `marginTop: 22dp` untuk ruang Raka Peek). Pada layar ultra-sempit (`< 350dp`), turunkan ukuran angka ke `18sp` dan `paddingHorizontal: 8dp` agar tidak pernah meluber.
- **Anatomi per Kartu:** Sudut membulat sedang (`20dp`), latar `#FFFFFF` (Dark: `#131F1A`), border `1dp` (`#DCE6DF` / `#22362D`), lip bawah tipis `3dp` (`#DCE6DF` / `#0D1612`), Raka `.webp` mengintip di tepi atas.
  - **Kartu 1 (Streak):** Raka `campfire` + angka `RollingNumber` (`tabular-nums`, mis. `14`) + label `Hari Streak` (aksen `#B45309` / `#FBBF24`).
  - **Kartu 2 (XP):** Raka `thumbsUp` + angka `RollingNumber` (mis. `2.450`) + label `Total XP` (aksen `#2D7A00` / `#84CC16`).
  - **Kartu 3 (Peringkat):** Raka `summit` + posisi/liga (mis. `#3 · Emas`) + label `Peringkat` (aksen `#0369A1` / `#38BDF8`).

### 6.3 `DailyCheckInStrip` (7-Day Check-in + Milestone Reward)
- **Evolusi dari:** `src/components/WeeklyStreakCardSection.js`.
- **Anatomi:** Kartu permukaan `#FFFFFF` (Dark: `#131F1A`), radius `22dp`, padding `16dp`.
  - **Header:** Judul `Check-in 7 Hari` + status api (Padam / Jaga Hari Ini / Menyala) + pil target milestone (`Hadiah Hari ke-7: +150 XP & +1 O2`).
  - **Rel 7 Hari (`Sen`–`Min`):** 7 node lingkaran `34dp` terdistribusi merata. Hari berturut-turut yang selesai dihubungkan pita tipis transparan (`rgba(245,158,11,0.22)`).
    - *Selesai:* Lingkaran solid `#58CC02` (atau amber `#F59E0B` saat streak aktif) dengan centang tajam `#0B1F13` / `#FFFFFF`.
    - *Hari Ini (Belum):* Garis tepi putus/tegas `2dp` `#58CC02` + cincin denyut halus.
    - *Hari ke-7 (Milestone):* Ikon peti emas `#F59E0B` dengan badge kilau saat terbuka.

### 6.4 `Tactile3DButton` (Unified 3D Press Primitive)
- **Evolusi dari:** `src/components/ui/AppButton.js` + `src/components/TactileButton.js`.
- **Geometri:** Sudut membulat taktil `16dp` (ukuran `sm`/`md`) hingga `20dp` (`lg`/CTA Hero), tinggi sentuh minimal **`48dp`** (`54dp` untuk `lg`), bibir bayangan bawah solid **`4dp`** (`borderBottomWidth: 4`).
- **Varian Warna Terverifikasi:**
  - `primary` (Alpine Vivid): face `#58CC02`, lip `#3E9200`, ink `#0B1F13` (**8.24:1**).
  - `pine` (Deep Alpine): face `#15803D`, lip `#14532D`, ink `#FFFFFF` (**5.02:1**).
  - `gold` (Chest/Milestone): face `#F59E0B`, lip `#B45309`, ink `#1C1302` (**8.55:1**).
  - `secondary`: face `#FFFFFF` (Dark `#1A2B24`), border `#DCE6DF` (`#2A4137`), lip `#C4D4CA` (`#0D1612`), ink `theme.text`.
  - `danger`: face `#DC2626`, lip `#991B1B`, ink `#FFFFFF` (**4.83:1**).
- **Interaksi:** Tekan ke bawah `translateY(+3px)` dan `borderBottomWidth: 4 -> 1` pada UI thread + `triggerHaptic('light')`. Lebar tombol terkunci saat `loading` (spinner overlay, teks disembunyikan `opacity: 0`).

### 6.5 `WeeklyActivityBarChart` (Pure RN + SVG Bar Chart)
- **Tanpa Library Eksternal:** Dirender murni dengan `View` + `Animated.View` (Reanimated) + garis grid horizontal putus-putus `1dp` (`theme.border`) atau `react-native-svg`.
- **Anatomi Kartu (`22dp` radius):**
  - **Baris Header:** Kiri = judul `Aktivitas Belajar` + angka ringkas (`420 XP` dengan `tabular-nums`) + **Badge Persentase** (pil lembut `#EEF8E4` / Dark `rgba(88,204,2,0.16)`, teks `#266B00` / `#84CC16`, mis. `+18%`). Kanan = **Pil Segmen `Minggu | Bulan`** (`height: 34dp`, radius `999dp`, track `#EEF5EC` / `#1A2B24`, kapsul aktif `#FFFFFF` / `#14281D`).
  - **Area Grafik (`height: 156dp`):** 7 batang vertikal berujung atas membulat (`borderTopLeftRadius: 8`, `borderTopRightRadius: 8`, lebar `22–26dp`) untuk `Sen`, `Sel`, `Rab`, `Kam`, `Jum`, `Sab`, `Min`.
  - **Pewarnaan Batang:** Hari aktif / tertinggi = `#58CC02` (Dark: `#84CC16`); hari dengan aktivitas normal = `#A3E635` (Light) / `#366828` (Dark); hari 0 XP = tiang stub `6dp` warna `#E2EAE4` / `#1E3028`. Ketuk batang menampilkan tooltip angka XP tepat di atas batang + `triggerHaptic('selection')`.

### 6.6 `AdaptiveStudentTabBar` (Minimalist Floating Pill Dock)
- **Komponen:** `src/components/ui/AdaptiveStudentTabBar.js` (mempertahankan 5 rute siswa: `Beranda`, `Belajar`, `SolunaTab`, `Ruang`, `Profil`, mode left-rail untuk tablet `>= 840dp`, `tabBarHideOnKeyboard`, `triggerHaptic('selection')`, serta `reduceMotion`).
- **Geometri Kapsul Melayang:** Wadah pil penuh (`borderRadius: 999`, tinggi `66dp`, margin horizontal `18dp`, melayang bersih di atas `insets.bottom` dalam normal layout flow agar nol konten tertutup).
  - *Light Mode:* Permukaan putih `#FFFFFF`, garis tepi halus `rgba(16, 35, 24, 0.06)`, bayangan ambient lembut (`shadowColor: '#0F1B17'`, `opacity: 0.09`, `radius: 18`, `offsetY: 6`, `elevation: 6`).
  - *Dark Mode:* Permukaan `#131F1A` + border `1dp` `#22362D`, nol drop-shadow (`elevation: 0`).
- **5 Tab Sejajar Simetris (Tanpa Orb Menonjol):** Seluruh 5 tab duduk rata dalam 1 garis horizontal (`flex: 1`, target sentuh `minHeight: 52dp`, `minWidth: 48dp`) tanpa orb ungu menonjol maupun kotak pil warna solid di belakang tab aktif.
- **Ikon & Status Kontras (WCAG AA >= 4.5:1):** Ikon `Ionicons` garis minimalis `23dp` (`home-outline`, `book-outline`, `sparkles-outline` untuk Soluna, `people-outline`, `person-outline`; berganti ke varian terisi saat aktif) + label ringkas `11.5sp` (`numberOfLines={1}`).
  - *Aktif:* `#102318` di Light Mode (**16.46:1**) / `#58CC02` di Dark Mode (**8.12:1**), `fontWeight: '700'`.
  - *Non-Aktif:* `#526A5E` di Light Mode (**5.86:1**) / `#8AA596` di Dark Mode (**6.38:1**), `fontWeight: '500'`.

---

## 7. Geometry, Elevation & Layout Principles

- **Margin & Grid:** Skala `4dp`; margin horizontal layar konsisten `20dp` (`spacing.screen`), jarak antar seksi `16–20dp`, jarak antar kartu rapat `10–12dp`.
- **Radius Konsentris:** Kartu luar / Hero `24dp` -> Kartu metrik / grafik `20–22dp` -> Tombol 3D / input `16–20dp` -> Badge / chip `10–12dp` -> Pil segmen `999dp`.
- **Elevasi Disiplin:**
  - *Light Mode:* Bayangan jatuh sangat halus hanya pada kartu utama (`shadowColor: '#0F1B17'`, `opacity: 0.06`, `radius: 14`, `offsetY: 4`, `elevation: 2`) ditambah bibir 3D solid `3–4dp` pada elemen yang bisa ditekan.
  - *Dark Mode:* Nol drop-shadow gelap (`elevation: 0`); kedalaman dibentuk murni oleh undakan warna permukaan (`#0B1310` -> `#131F1A` -> `#1A2B24`) dan garis tepi `1dp` (`#22362D`).
- **Kelengkapan State & Aksesibilitas:** Setiap layar data wajib mendukung `Loading` (shimmer skeleton via `ScreenSkeletons.js`), `Empty` (ilustrasi Raka `map` + CTA jelas), dan `Error/Offline` (`OfflineBanner.js` + tombol coba ulang). Semua kontrol memiliki `minHeight: 48dp`, `accessibilityRole`, dan `accessibilityLabel`.

---

## 8. 60fps Motion & Haptics Specification

Semua animasi berjalan di **UI Thread** via `react-native-reanimated` (`4.7.1`, preset di `src/utils/motion-presets.js`), sementara komponen jalur gunung lama (`MountainWindingTrailView`, `RakaTrackCompanion`) tetap aman dengan RN `Animated` (`useNativeDriver: true`).

| Pola Gerak | Engine | Parameter Fisika | Trigger & Haptic | Perilaku `reduceMotion` |
|---|---|---|---|---|
| **3D Button Press Depth** | Reanimated (`useTactilePress3D`) | Press-in: `withTiming(1, 85ms, Easing.out(quad))` -> `translateY(+3px)`, `borderBottomWidth: 4->1`. Release: `withSpring(0, { damping: 16, stiffness: 360, mass: 0.9 })` | `onPressIn` -> `triggerHaptic('light')` | Tanpa geser `translateY`, langsung ubah warna pressed, haptic non-aktif |
| **Count-Up Angka** | `RollingNumber` (`requestAnimationFrame`) | Durasi `680ms`, kurva `easeOutCubic`, wajib `tabular-nums`, mendukung `delayMs` pasca modal selebrasi | Saat data XP / Streak bertambah | Langsung snap ke angka target (`0ms`) |
| **Spring Grafik Batang** | Reanimated (`useSharedValue` `scaleY` anchor bawah) | Stagger `40ms` per batang (`Sen` -> `Min`), `withSpring(targetRatio, { damping: 16, stiffness: 220, mass: 0.85 })`; ganti `Minggu/Bulan` transisi mulus `260ms` | Mount layar & tap pil `Minggu/Bulan` -> `triggerHaptic('selection')` | Langsung tampil pada tinggi akhir tanpa stagger |
| **Staggered Card Entrance** | Reanimated (`useStaggeredEntrance`) | One-shot per mount, lift `10dp -> 0`, delay `45ms * idx` (maks `250ms`), failsafe settle timeout `420ms` agar tidak pernah macet di `opacity: 0` | Mount layar pertama | Langsung `opacity: 1`, `translateY: 0` |
| **Raka Peek & Trail Bounce** | Reanimated / RN `Animated` | Idle bobbing lembut `±3dp` (`1500ms` sinusoidal), tap bounce `scale 1.09` + `translateY(-6dp)` | Ketuk Raka -> `triggerHaptic('selection')` | Diam statis, bubble tip tetap terbuka normal |
| **Quiz Wrong Shake & Combo** | Reanimated (`triggerWrongShake`, `triggerComboPop`) | Salah: `-8 -> +8 -> -5 -> +5 -> 0` (`280ms`) + `triggerHaptic('error')`. Benar/Combo: `0.82 -> 1.18 -> 1.0` (`POP_SPRING`) + `triggerHaptic('success')` | Submit jawaban | Tanpa guncangan; hanya indikator warna + ikon status |

**Aturan Wajib `reduceMotion`:** Seluruh komponen membaca `const skip = Boolean(useUiRuntime().reduceMotion || useReducedMotion())`. Saat aktif, semua animasi loop (denyut node, levitasi Soluna, bobbing Raka) berhenti total dan `triggerHaptic` otomatis senyap.

---

## 9. Target 4-Screen Blueprint Map

Peta arsitektur 4 layar prioritas untuk prototyping Stitch (Tahap 1B) dan implementasi komponen (Tahap 2+):

### Layar 1: Beranda (`DashboardScreen.js`)
1. **Top Alpine Wash Header (`#D9F2A6` -> `#F8FAF7` di Light; `#0B1310` di Dark):** Sapaan personal (`Halo, [Nama]!`), avatar ringkas di kiri, pil **O2** (`5/5` biru langit) + tombol notifikasi/tema di kanan.
2. **`HeroContinueCard` (1 Kartu Gelap Pekat `#14281D`):** Fokus tunggal melanjutkan gunung & Pos aktif, progress bar 7 segmen, tombol 3D hijau *"Lanjut"*.
3. **`StatBentoRow` (3 Kartu + Raka Peek):** *Streak* (`campfire`), *XP* (`thumbsUp`), *Peringkat* (`summit`) dengan angka `RollingNumber`.
4. **`DailyCheckInStrip`:** Rel check-in 7 hari (`Sen–Min`) + indikator milestone Hari ke-7.
5. **Aksi Cepat Ekspedisi:** 2 kartu aksi sekunder sejajar (mis. *Bank 1.004 Soal HOTS* & *Mode Speedrun*) dengan ikon semantik dan permukaan netral.
6. **`AdaptiveStudentTabBar` (Floating Pill):** Tab aktif `Beranda`.

### Layar 2: Progres & Profil (`ProfileScreen.js` + `LeaderboardScreen.js`)
1. **Identity & League Banner:** Avatar berbingkai (`AvatarWithFrame`), nama, gelar level (`LEVEL_TITLES`, 500 XP/level), progress bar ke level berikut, dan emblem Liga Musim (`assets/ranks/rank_*.png`).
2. **`WeeklyActivityBarChart`:** Grafik batang `Sen–Min`, total XP mingguan, badge persentase tren (`+18%`), dan toggle pil `Minggu | Bulan`.
3. **Ringkasan Penguasaan (3 Metrik Ringkas):** Gunung ditaklukkan (`X/27`), Soal terselesaikan (`X/1.004`), Akurasi rata-rata & Rekor Speedrun (`tabular-nums`).
4. **Klasemen Liga & Koleksi Lencana:** Cuplikan 3 posisi terdekat di papan peringkat (`LeaderboardScreen` shortcut) + grid lencana pencapaian (`assets/avatar-badges/`) & akses *Avatar Studio* / *Pengaturan*.

### Layar 3: Jalur Gunung 7-Node (`MountainScreen.js` / `MountainWindingTrailView.js`)
1. **Sticky Compact Expedition Bar:** Pemilih gunung (27 gunung, 3 fase Kelas X/XI/XII), progres total gunung, pil O2, dan tombol cepat *Speedrun*.
2. **Seamless Open Trail Canvas:** Kanvas terbuka menerus (`#F8FAF7` / `#0B1310`) tanpa kotak pembungkus pastel di tiap Pos.
3. **Pos Header Banner (`v1.5.6d` 6-Palette Rotation):** Banner taktil berbibir 3D (`emerald` -> `violet` -> `sky` -> `tangerine` -> `teal` -> `rose`), eyebrow `POS X · [Elevasi] · [Bab]`, progress `X/7`, tombol *Panduan* & *Loncat*.
4. **S-Curve 7-Node Track:** Garis putus-putus `react-native-svg` mengikuti `S_CURVE_SHIFTS`, 7 node bulat 3D (`66dp`, `boss` `74dp`) dengan balon *"MULAI"* melayang di node aktif, aksen emas `chest` (`#F59E0B`) & `boss` (`#EAB308`), dan **1 `RakaTrackCompanion` `.webp` per Pos** bergantian kiri/kanan tanpa pil di bawah kaki.

### Layar 4: Kuis & Tantangan (`LearningScreen.js` / `QuestionBankScreen.js` / `QuizBattleModal.js`)
1. **Focus Top Bar:** Tombol keluar (`X`), progress bar soal animasi mulus (`#58CC02`), indikator **O2** (`5/5` dengan ikon biru langit), serta pil timer/combo saat *Speedrun* atau *Quiz Battle*.
2. **Stimulus & Soal Card:** Permukaan bersih `#FFFFFF` / `#131F1A` (`radius: 20dp`), teks soal `15–16sp` (`lineHeight: 24sp`) + media grafik/tabel BPS/BI (`QuestionMediaRenderer`) dan alat bantu kalkulator bila diperlukan.
3. **Daftar Opsi Taktil (A–E):** Kartu opsi `minHeight: 54dp`, `radius: 16dp`, bibir bawah `3dp` saat normal/terpilih; status warna + ikon eksplisit (terpilih hijau lembut, benar `#58CC02`/`#15803D`, salah `#DC2626` + micro-shake `280ms`).
4. **Bottom Docked Action & Feedback Sheet:** Tombol `Tactile3DButton` lebar penuh (*Periksa Jawaban* -> *Lanjut*). Saat terkunci, panel pembahasan muncul dari bawah lengkap dengan ekspresi `RakaMascot` (`cheering` / `oops` / `encouraging`), ringkasan alasan ekonomi, dan `+XP` melayang.
