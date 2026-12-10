# EkoPuncak Mobile — Design System & UI/UX Contract (Play Store Flagship)

> **Status:** Aktif — *Adventure-Tactile Gamified Learning*  
> **Ruang Lingkup:** Khusus aplikasi APK Mobile di dalam `ekopuncak-mobile/`.  
> **Aturan Baca Wajib:** Setiap perubahan layar **wajib** merujuk dokumen ini, memakai token dari `src/theme/`, preset animasi dari `src/utils/motion-presets.js`, dan komponen primitif dari `src/components/ui/`.

---

## 1. Design Genre & Vibe Guardrails

### Genre Inti
**Adventure-Tactile Companion × Gamified Mastery**
- **Raka (Maskot Utama EkoPuncak):** Jantung visual, sapaan hidup Beranda, pemandu jalur pendakian berkelok (*winding path*), dan penyemangat real-time saat kuis & selebrasi (`RakaMascot.js`). **Dilarang** mengganti Raka dengan bintang polos atau Luna di Beranda.
- **Soluna 3D (Luna / Ren):** Ruang fokus khusus Pomodoro & Live Voice 3D lokal (`127.0.0.1`), tetap terhubung lewat kartu pintas *Ruang Soluna* di Beranda dan tab tengah `Soluna`.
- **Adventure-Tactile (Selaras Tab Gunung):** Permukaan hangat berdimensi, tombol 3D taktil (`borderBottomWidth: 4 -> 1`), siluet topografi pegunungan, dan *game loop* kuis 60 FPS (bukan template SaaS datar yang dingin).

### Harus Terasa
- **Hidup, Hangat & Bermakna:** Sapaan jam sinkron (`04:00–10:59` Pagi, `11:00–14:59` Siang, `15:00–17:59` Sore, `18:00–03:59` Malam via `src/utils/greeting-time.js`), dialog Raka berbasis data progres aktual, dan garis finis harian yang terasa dekat (*Goal Gradient*).
- **Taktil 60 FPS (UI Thread):** Tombol `primary`, `hero`, `gold`, dan `danger` amblas turun saat ditekan (`translateY: 3`, `borderBottomWidth: 1` dalam `~85 ms`) via `react-native-reanimated` + 1 getaran haptic presisi.
- **Crisp di AMOLED & LCD:** Kontras teks WCAG AA (`>= 4.5:1`) di Light (`#F3F7F4`) dan Dark (`#0B1210`) tanpa kilatan layar putih saat pindah tab.

### Dilarang Keras (Hard Guardrails)
1. **Dilarang warna ungu/neon generik khas AI** pada elemen baru.
2. **Dilarang teks terpotong (`"..."`) pada elemen utama** (nama pengguna di HUD Beranda, sub-tab Materi, chip filter Bank HOTS, placeholder kode ruang, dan baris bahasa `🇮🇩 Bahasa Indonesia`).
3. **Dilarang konten melintas di belakang Status Bar / jam & baterai Android** — setiap layar **wajib** memasang `StatusBarShield` solid atau `SafeAreaView edges={['top']}` **di luar** `ScrollView` / `FlatList`.
4. **Dilarang lebih dari 1 Primary CTA per layar** dan dilarang menduplikasi tombol aksi utama.
5. **Dilarang target sentuh `< 48 × 48 dp`** (`MIN_TOUCH_TARGET = 48`).

---

## 2. Palet Warna Adventure-Tactile (Light & Dark Mode — WCAG AA)

| Peran Token | Light Mode (*Morning Ridge*) | Dark Mode (*Alpine Night*) | Peran & Kontras |
| :--- | :--- | :--- | :--- |
| `bg` | `#F3F7F4` | `#0B1210` | Kanvas utama ramah mata & AMOLED |
| `bgSoft` / `bgSubtle` | `#E8F0EC` | `#111B18` | Track progress, sumur input, wadah chip |
| `surface` / `card` | `#FFFFFF` | `#14201C` | Permukaan kartu utama |
| `surfaceElevated` | `#FFFFFF` | `#1C2B26` | Bottom sheet, modal, pill aktif |
| `surfaceTinted` | `#EAF6F0` | `#122721` | Kartu sapaan Raka & highlight lembut |
| `accent` / `primary` | `#047857` | `#34D399` | **Alpine Pine** CTA & aksen utama (`accentEdge`: `#064E3B` / `#047857`) |
| `heroBg` → `heroBgEnd` | `#064E3B` → `#047857` | `#0F2922` → `#123B2F` | Panggung Jalur Pendakian Berkelok (dengan siluet topografi SVG) |
| `gold` / `goldEdge` | `#F59E0B` / `#B45309` | `#FBBF24` / `#B45309` | **Summit Gold** — Streak, Combo, Bintang 1–3, tombol `gold` (`onGold: #1C1302`) |
| `sky` / `skySoft` | `#0284C7` / `#EEF7FC` | `#38BDF8` / `rgba(56,189,248,0.14)` | **Sky Info** — Penguasaan skill & progres materi |
| `coral` / `coralEdge` | `#DC2626` / `#991B1B` | `#F87171` / `#991B1B` | **Coral** — Koreksi jawaban salah & feedback tray salah |
| `text` / `textSecondary` | `#0F1B17` / `#3F524B` | `#EEF4F1` / `#B8C7C0` | Teks primer & sekunder (`>= 8.3:1`) |
| `muted` | `#576B63` | `#8BA097` | Metadata & label (`>= 5.6:1`, WCAG AA) |
| `border` / `borderSubtle` | `#DDE5E1` / `#E9EFEC` | `#23342E` / `#1C2B26` | Hairline 1 dp lembut |

---

## 3. Grid, Spasi, Sudut Konsentris & Safe Area

- **Spasi (`spacing`):** Kelipatan `4 dp` (`4, 8, 12, 16, 20, 24, 32, 40`), margin horizontal seragam **`20 dp` (`spacing.screen`)**.
- **Sudut Konsentris (`radius`):** Kartu besar **`24`**, tombol & kartu opsi dalam **`16–18`**, badge **`12`**, chip **`10`**, pill penuh **`999`**.
- **Target Sentuh Minimum:** **`48 × 48 dp`** (`MIN_TOUCH_TARGET = 48`).
- **Status Bar Shield:** Setiap layar menempatkan `<StatusBarShield />` (atau header solid `insets.top`) **di luar** `ScrollView` / `FlatList`.
- **Anti Tab White Flash:** `Tab.Navigator` wajib mengunci `sceneStyle: { backgroundColor: theme.bg }` dan `Stack.Navigator` mengunci `contentStyle: { backgroundColor: theme.bg }`.

---

## 4. Sistem Animasi 60 FPS (`src/utils/motion-presets.js`) & Maskot (`RakaMascot.js`)

Seluruh animasi berjalan di UI thread lewat `react-native-reanimated` dan **100% menghormati `reduceMotion`** (OS `AccessibilityInfo.isReduceMotionEnabled` + preferensi in-app):

| Preset / Komponen | Mekanik 60 FPS | Perilaku Reduce Motion |
| :--- | :--- | :--- |
| `useTactilePress3D` (`AppButton`) | `borderBottomWidth: 4 -> 1`, `translateY: 0 -> 3` dalam `85 ms`, memantul `damping: 16, stiffness: 360` | Tanpa geser vertikal, umpan balik kontras instan |
| `RakaMascot` (`idle`, `happy`, `cheering`, `encouraging`, `focus`, `thinking`) | `idle`: breathing ±3 dp; `cheering`: *squash-and-stretch* `scaleY 0.92 -> 1.08 -> 1.0` & lompat `-10 dp`; `encouraging`: miring kepala `±6°`; `thinking`: anggukan tenang | Pose PNG ekspresi tetap tampil tajam secara statis |
| `triggerWrongShake` | Goyang horizontal `-8 -> 8 -> -5 -> 5 -> 0` dalam `280 ms` | Statis dengan border Coral langsung |
| `triggerComboPop` | Pop `0.82 -> 1.18 -> 1.0` saat combo naik (`🔥 2x`, `🔥 3x`) | Tampil langsung `scale: 1` |
| `triggerFloatXp` | Teks `+XP` melayang naik `-34 dp` sambil memudar | Fade tenang tanpa geser |
| `startPulsingBeacon` | Cincin denyut lembut di simpul Pos aktif jalur pendakian | Cincin halo statis tenang |
| `useStaggeredEntrance` | Masuk berurutan `delay: 50 ms`, geser `12 dp` sekali saat mount | Langsung `opacity: 1, translateY: 0` |
| `useStarSlamIn` | Bintang 1–3 menghantam masuk `scale 0.2 -> 1.18 -> 1.0`, jeda `180 ms` per bintang | Bintang tampil langsung tanpa delay |

### Peta Haptics Terpusat (`triggerHaptic` — Anti Tumpuk)
- Pindah tab / filter / segmen: `'selection'`
- Tekan tombol CTA / opsi jawaban: `'light'` (1x tepat di `onPressIn`)
- Jawaban benar / tuntas pos / selebrasi: `'success'` (1x tunggal)
- Jawaban salah / error validasi: `'error'` (1x tunggal)

---

## 5. Pustaka Primitif (`ekopuncak-mobile/src/components/ui/`)

- **`RakaMascot`** — Maskot utama EkoPuncak (`512×512` RGBA terkompresi) dengan animasi Reanimated per mood (`idle`, `happy`, `cheering`, `encouraging`, `focus`, `thinking`).
- **`AppButton`** — Tombol 3D taktil (`primary`, `hero`, `gold`, `danger`, `secondary`, `ghost`).
- **`StatusBarShield`** — Pelindung Status Bar solid di luar scroll agar konten tidak pernah tumpang tindih dengan jam & baterai.
- **`AppCard`**, **`AnimatedProgressBar`**, **`SkeletonBox`**, **`ScreenSkeletons`**, **`RollingNumber`**, **`CelebrationModal`** (1–3 bintang slam-in + Raka cheering + combo terbaik), **`EmptyState`** (mendukung `mascotMood` Raka), **`ErrorState`**, **`OfflineBanner`**, **`SectionHeader`**, **`QuotaBadge`**.
