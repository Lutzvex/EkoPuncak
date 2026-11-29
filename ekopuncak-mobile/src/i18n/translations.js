/* ==========================================================================
   EkoPuncak Mobile — Hybrid 0ms Core UI i18n (26 Languages)
   + Ultra-Fast Parallel LiveTranslator + True LRU AsyncStorage Cache
   File: ekopuncak-mobile/src/i18n/translations.js
   --------------------------------------------------------------------------
   4 Optimasi Kecepatan Utama:
   1. Kamus statis 0ms (`CORE_UI_DICTS`) lengkap untuk seluruh 20 bahasa dasar
      (mencakup 26 varian bahasa) khusus UI inti: Tab Navigasi, Pengaturan 14 menu,
      Tombol Aksi, Bank Soal, Ruang Belajar, Studio Avatar, & Dasbor.
   2. Parallel Batching (concurrency 4 × maks 15 string) + `prewarmLanguageCache`
      + `prefetchUpcomingQuestions` (5 soal HOTS berikutnya di latar belakang).
   3. Nol fallback Bahasa Inggris & nol regex/replace kata-per-kata!
   4. Cache LRU Persisten di AsyncStorage (`eko_tr_cache_<lang>`, maks 2.500 entri).
   ========================================================================== */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateStructuredJson } from '../config/ai-config';

export const CACHE_PREFIX = 'eko_tr_cache_';
export const BATCH_DELIMITER = '\n';
export const MAX_CACHE_ENTRIES = 2500;
const MAX_BATCH_ITEMS = 5;
const MAX_BATCH_CHARS = 420;
const MAX_CONCURRENT = 3;
const GTX_TIMEOUT_MS = 7500;
const RATE_LIMIT_COOLDOWN_MS = 25000;

let activeLangRequestId = 0;
let activeAbortController = null;
let gtxCooldownUntil = 0;
let clients5CooldownUntil = 0;
let myMemoryCooldownUntil = 0;

export function beginLanguageSession() {
  activeLangRequestId += 1;
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch (e) {}
  }
  activeAbortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
  return {
    requestId: activeLangRequestId,
    signal: activeAbortController ? activeAbortController.signal : null,
  };
}

export function getActiveLanguageRequestId() {
  return activeLangRequestId;
}

export const REGIONS = [
  { id: 'asia', icon: 'globe-outline', labelKey: 'region.asia', fallback: 'Asia' },
  { id: 'europe', icon: 'globe-outline', labelKey: 'region.europe', fallback: 'Eropa' },
  { id: 'americas', icon: 'globe-outline', labelKey: 'region.americas', fallback: 'Amerika Utara & Selatan' },
  { id: 'oceania', icon: 'globe-outline', labelKey: 'region.oceania', fallback: 'Oseania' },
];

export const LANGUAGES = [
  /* ASIA (10 Bahasa) */
  { code: 'id', flag: '🇮🇩', name: 'Bahasa Indonesia', nativeName: 'Bahasa Indonesia', region: 'asia', aiName: 'Bahasa Indonesia', rtl: false, base: 'id' },
  { code: 'ms', flag: '🇲🇾', name: 'Bahasa Melayu', nativeName: 'Bahasa Melayu', region: 'asia', aiName: 'Malay (Bahasa Melayu)', rtl: false, base: 'ms' },
  { code: 'ja', flag: '🇯🇵', name: '日本語 (Japanese)', nativeName: '日本語', region: 'asia', aiName: 'Japanese (日本語)', rtl: false, base: 'ja' },
  { code: 'ko', flag: '🇰🇷', name: '한국어 (Korean)', nativeName: '한국어', region: 'asia', aiName: 'Korean (한국어)', rtl: false, base: 'ko' },
  { code: 'zh', flag: '🇨🇳', name: '中文 (Mandarin - Simplified)', nativeName: '简体中文', region: 'asia', aiName: 'Simplified Chinese (简体中文)', rtl: false, base: 'zh' },
  { code: 'th', flag: '🇹🇭', name: 'ไทย (Thai)', nativeName: 'ภาษาไทย', region: 'asia', aiName: 'Thai (ภาษาไทย)', rtl: false, base: 'th' },
  { code: 'vi', flag: '🇻🇳', name: 'Tiếng Việt (Vietnamese)', nativeName: 'Tiếng Việt', region: 'asia', aiName: 'Vietnamese (Tiếng Việt)', rtl: false, base: 'vi' },
  { code: 'tl', flag: '🇵🇭', name: 'Filipino / Tagalog', nativeName: 'Filipino', region: 'asia', aiName: 'Filipino / Tagalog', rtl: false, base: 'tl' },
  { code: 'hi', flag: '🇮🇳', name: 'हिन्दी (Hindi)', nativeName: 'हिन्दी', region: 'asia', aiName: 'Hindi (हिन्दी)', rtl: false, base: 'hi' },
  { code: 'ar', flag: '🇸🇦', name: 'العربية (Arabic)', nativeName: 'العربية', region: 'asia', aiName: 'Arabic (العربية)', rtl: true, base: 'ar' },

  /* EROPA (10 Bahasa) */
  { code: 'en-GB', flag: '🇬🇧', name: 'English (UK)', nativeName: 'English (UK)', region: 'europe', aiName: 'British English', rtl: false, base: 'en' },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch (German)', nativeName: 'Deutsch', region: 'europe', aiName: 'German (Deutsch)', rtl: false, base: 'de' },
  { code: 'fr', flag: '🇫🇷', name: 'Français (French)', nativeName: 'Français', region: 'europe', aiName: 'French (Français)', rtl: false, base: 'fr' },
  { code: 'es-ES', flag: '🇪🇸', name: 'Español (Spain)', nativeName: 'Español (España)', region: 'europe', aiName: 'Spanish (Spain)', rtl: false, base: 'es' },
  { code: 'it', flag: '🇮🇹', name: 'Italiano (Italian)', nativeName: 'Italiano', region: 'europe', aiName: 'Italian (Italiano)', rtl: false, base: 'it' },
  { code: 'nl', flag: '🇳🇱', name: 'Nederlands (Dutch)', nativeName: 'Nederlands', region: 'europe', aiName: 'Dutch (Nederlands)', rtl: false, base: 'nl' },
  { code: 'pt-PT', flag: '🇵🇹', name: 'Português (Portugal)', nativeName: 'Português (PT)', region: 'europe', aiName: 'European Portuguese', rtl: false, base: 'pt' },
  { code: 'pl', flag: '🇵🇱', name: 'Polski (Polish)', nativeName: 'Polski', region: 'europe', aiName: 'Polish (Polski)', rtl: false, base: 'pl' },
  { code: 'tr', flag: '🇹🇷', name: 'Türkçe (Turkish)', nativeName: 'Türkçe', region: 'europe', aiName: 'Turkish (Türkçe)', rtl: false, base: 'tr' },
  { code: 'ru', flag: '🇷🇺', name: 'Русский (Russian)', nativeName: 'Русский', region: 'europe', aiName: 'Russian (Русский)', rtl: false, base: 'ru' },

  /* AMERIKA UTARA & SELATAN (4 Bahasa) */
  { code: 'en-US', flag: '🇺🇸', name: 'English (US)', nativeName: 'English (US)', region: 'americas', aiName: 'American English', rtl: false, base: 'en' },
  { code: 'es-419', flag: '🇲🇽', name: 'Español (Latin America)', nativeName: 'Español (LatAm)', region: 'americas', aiName: 'Latin American Spanish', rtl: false, base: 'es' },
  { code: 'pt-BR', flag: '🇧🇷', name: 'Português (Brasil)', nativeName: 'Português (BR)', region: 'americas', aiName: 'Brazilian Portuguese', rtl: false, base: 'pt' },
  { code: 'fr-CA', flag: '🇨🇦', name: 'Français (Canada)', nativeName: 'Français (Canada)', region: 'americas', aiName: 'Canadian French', rtl: false, base: 'fr' },

  /* OSEANIA (3 Bahasa) */
  { code: 'en-AU', flag: '🇦🇺', name: 'English (Australia)', nativeName: 'English (AU)', region: 'oceania', aiName: 'Australian English', rtl: false, base: 'en' },
  { code: 'en-NZ', flag: '🇳🇿', name: 'English (New Zealand)', nativeName: 'English (NZ)', region: 'oceania', aiName: 'New Zealand English', rtl: false, base: 'en' },
  { code: 'mi', flag: '🇳🇿', name: 'Te Reo Māori', nativeName: 'Te Reo Māori', region: 'oceania', aiName: 'Te Reo Māori', rtl: false, base: 'mi' },
];

export const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

export const API_LANG_MAP = Object.freeze({
  id: 'id',
  ms: 'ms',
  ja: 'ja',
  ko: 'ko',
  zh: 'zh-CN',
  th: 'th',
  vi: 'vi',
  tl: 'tl',
  hi: 'hi',
  ar: 'ar',
  'en-GB': 'en',
  'en-US': 'en',
  'en-AU': 'en',
  'en-NZ': 'en',
  de: 'de',
  fr: 'fr',
  'fr-CA': 'fr',
  'es-ES': 'es',
  'es-419': 'es',
  it: 'it',
  nl: 'nl',
  'pt-PT': 'pt',
  'pt-BR': 'pt',
  pl: 'pl',
  tr: 'tr',
  ru: 'ru',
  mi: 'mi',
});

export function mapApiLang(code) {
  const clean = String(code || 'id').trim();
  if (API_LANG_MAP[clean]) return API_LANG_MAP[clean];
  const base = clean.split('-')[0].toLowerCase();
  return API_LANG_MAP[base] || base || 'id';
}

/* Sumber Teks Tunggal 100% Bahasa Indonesia Baku (Source of Truth) */
export const SOURCE_ID = Object.freeze({
  'nav.home': 'Beranda',
  'nav.mountainShort': 'Gunung',
  'nav.questionBankShort': 'Bank Soal',
  'nav.tutor': 'EkoTutor',
  'nav.roomShort': 'Ruang',
  'nav.leagueShort': 'Liga',
  'nav.settings': 'Pengaturan',
  'common.done': 'Selesai',
  'common.back': 'Kembali',
  'common.save': 'Simpan',
  'common.saved': 'Tersimpan!',
  'common.cancel': 'Batal',
  'common.close': 'Tutup',
  'common.days': 'hari',
  'common.chapterWord': 'Bab',
  'common.gradeLabel': 'Kelas {grade}',
  'rank.1': 'Pendaki Pemula',
  'rank.2': 'Penjelajah Mikro',
  'rank.3': 'Analis Pasar',
  'rank.4': 'Strategis Makro',
  'rank.5': 'Auditor Akuntansi',
  'rank.6': 'Ekonom Puncak',
  'rank.7': 'Master Olimpiade',
  'rank.8': 'Legenda EkoPuncak',
  'league.bronze': 'Liga Perunggu',
  'league.silver': 'Liga Perak',
  'league.gold': 'Liga Emas',
  'league.sapphire': 'Liga Safir',
  'league.emerald': 'Liga Zamrud',
  'settings.title': 'Pengaturan',
  'settings.group.account': 'AKUN',
  'settings.group.display': 'TAMPILAN, BAHASA & PERANGKAT',
  'settings.group.support': 'DUKUNGAN & TENTANG',
  'settings.item.profile': 'Profil & Studio Avatar',
  'settings.item.grade': 'Kelas & Kurikulum Aktif',
  'settings.item.learning': 'Preferensi Belajar',
  'settings.item.notifications': 'Notifikasi',
  'settings.item.privacy': 'Privasi & Data Saya',
  'settings.item.appearance': 'Tampilan (Mode Gelap / Terang)',
  'settings.item.language': 'Bahasa Aplikasi',
  'settings.item.accessibility': 'Aksesibilitas',
  'settings.item.offline': 'Unduhan & Penyimpanan Luring',
  'settings.item.help': 'Pusat Bantuan',
  'settings.item.feedback': 'Kirim Saran & Masukan',
  'settings.item.terms': 'Ketentuan Layanan',
  'settings.item.privacyPolicy': 'Kebijakan Privasi',
  'settings.item.about': 'Ucapan Terima Kasih & Tentang',
  'settings.logout': 'KELUAR AKUN',
  'settings.signedInAs': 'Masuk sebagai {email}',
  'settings.footerTerms': 'KETENTUAN',
  'settings.footerPrivacy': 'KEBIJAKAN PRIVASI',
  'settings.footerThanks': 'UCAPAN TERIMA KASIH',
  'theme.light': 'Mode Terang',
  'theme.lightShort': 'Terang',
  'theme.lightDesc': 'Latar bersih cerah & nyaman untuk belajar di siang hari',
  'theme.dark': 'Mode Gelap',
  'theme.darkShort': 'Gelap',
  'theme.darkDesc': 'Kontras tajam & nyaman di mata saat belajar malam hari',
  'theme.system': 'Ikuti Sistem',
  'theme.systemShort': 'Sistem',
  'theme.systemDesc': 'Menyesuaikan tema perangkat secara otomatis waktu nyata',
  'theme.toastChanged': 'Tema diubah ke {theme}',
  'lang.searchPlaceholder': 'Cari bahasa (contoh: Indonesia, Русский, 日本語, 中文, हिन्दी, العربية)...',
  'lang.toastChanged': 'Bahasa diubah ke {lang}',
  'lang.aiNote': 'Seluruh layar aplikasi, soal HOTS, dan EkoTutor AI otomatis diterjemahkan ke bahasa pilihanmu.',
  'region.asia': 'Asia',
  'region.europe': 'Eropa',
  'region.americas': 'Amerika Utara & Selatan',
  'region.oceania': 'Oseania',
  'a11y.textSize': 'Ukuran Teks',
  'a11y.normal': 'Normal',
  'a11y.large': 'Besar',
  'a11y.xlarge': 'Ekstra Besar',
  'a11y.highContrast': 'Mode Kontras Tinggi',
  'a11y.highContrastSub': 'Pertegas garis tepi, tombol, dan kontras huruf',
  'a11y.reduceMotion': 'Kurangi Animasi',
  'a11y.reduceMotionSub': 'Minimalkan efek gerak & transisi layar',
  'notif.dailyStreak': 'Pengingat Rentetan Belajar Harian',
  'notif.dailyStreakSub': 'Ingatkan sebelum tengah malam agar rentetan belajar tetap menyala',
  'notif.dailyQuests': 'Misi Harian & Tantangan',
  'notif.dailyQuestsSub': 'Kabar misi XP baru, Uji Cepat, dan Ujian Bos Bab',
  'notif.studyRoom': 'Undangan Ruang Belajar',
  'notif.studyRoomSub': 'Notifikasi saat teman mengajak Adu Kuis',
  'notif.weeklyLeague': 'Laporan Mingguan Liga',
  'notif.weeklyLeagueSub': 'Ringkasan promosi/degradasi 5 Liga Ekonomi akhir pekan',
  'notif.sendTestBtn': 'Kirim Tes Notifikasi Sekarang',
  'notif.testSentToast': 'Tes notifikasi telah dikirim ke perangkatmu!',
  'notif.permGranted': 'Izin Aktif',
  'notif.permDenied': 'Belum Diizinkan',
  'notif.promptTitle': 'Aktifkan Pengingat Belajar?',
  'notif.promptBody': 'Dapatkan pengingat harian agar streak belajarmu tidak putus dan misi harian selalu terpantau.',
  'notif.promptAllow': 'Aktifkan Notifikasi',
  'notif.promptLater': 'Nanti Saja',
  'notif.modalTitle': 'Aktifkan Pengingat Belajar?',
  'notif.modalBody': 'Dapatkan pengingat harian agar streak belajarmu tidak putus dan misi harian selalu terpantau.',
  'notif.modalAllow': 'Aktifkan Notifikasi',
  'notif.modalLater': 'Nanti Saja',
  'privacy.showLeaderboard': 'Tampilkan Profil di Papan Peringkat Nasional',
  'privacy.showLeaderboardSub': 'Izinkan nama & sekolahmu tampil di Liga Angkatan',
  'privacy.downloadJson': 'Unduh Laporan Belajar (.json)',
  'privacy.downloadPdf': 'Unduh Laporan Belajar (.pdf)',
  'privacy.dangerZone': 'Zona Berbahaya',
  'offline.clearCache': 'Bersihkan Singgahan',
  'offline.cacheCleared': 'Singgahan luring berhasil dibersihkan!',
  'feedback.submit': 'Kirim Masukan',
  'feedback.sent': 'Terima kasih! Saran & masukanmu telah tersimpan.',
  'pref.savedToast': 'Preferensi berhasil disimpan',
  'qb.diffAll': 'Semua Tingkat',
  'qb.diffStandard': 'HOTS Standar',
  'qb.diffMedium': 'HOTS Menengah',
  'qb.diffExtreme': 'HOTS Ekstrem',
  'qb.predMaster': 'Penguasa Sub-Bab',
  'qb.predGood': 'Progres Bagus',
  'qb.predRetry': 'Perlu Latihan Lagi',
  'qb.finishBtn': 'Selesai & Lihat Hasil',
  'qb.endBtn': 'Akhiri & Lihat Hasil',
  'lb.speedrunTitle': 'Uji Cepat Hitungan (3 Menit)',
  'lb.suddenDeathTitle': 'Tantangan HOTS 1 Nyawa',
  'lb.bossBattleTitle': 'Ujian Bos Bab',
  'lb.dailyQuestsTitle': '4 Misi Harian',
  'lb.weeklyExpTitle': '3 Ekspedisi Mingguan',
});

/* Kamus Statis 0ms Lengkap untuk UI Inti React Native (20 Bahasa Dasar -> 26 Varian) */
export const CORE_UI_KEYS = [
  'nav.home', 'nav.mountainShort', 'nav.questionBankShort', 'nav.tutor', 'nav.roomShort', 'nav.leagueShort', 'nav.settings',
  'common.done', 'common.back', 'common.save', 'common.saved', 'common.cancel', 'common.close', 'common.days', 'common.gradeLabel',
  'settings.title', 'settings.group.account', 'settings.group.display', 'settings.group.support',
  'settings.item.profile', 'settings.item.grade', 'settings.item.learning', 'settings.item.notifications',
  'settings.item.privacy', 'settings.item.appearance', 'settings.item.language', 'settings.item.accessibility',
  'settings.item.offline', 'settings.item.help', 'settings.item.feedback', 'settings.item.terms',
  'settings.item.privacyPolicy', 'settings.item.about', 'settings.logout',
  'settings.footerTerms', 'settings.footerPrivacy', 'settings.footerThanks',
  'theme.light', 'theme.dark', 'theme.system',
  'theme.lightShort', 'theme.darkShort', 'theme.systemShort',
  'a11y.normal', 'a11y.large', 'a11y.xlarge',
  'league.bronze', 'league.silver', 'league.gold', 'league.sapphire', 'league.emerald',
  'region.asia', 'region.europe', 'region.americas', 'region.oceania',
  'qb.finishBtn', 'qb.endBtn', 'qb.predMaster', 'qb.predGood', 'qb.predRetry',
  'lb.dailyQuestsTitle', 'lb.weeklyExpTitle', 'notif.sendTestBtn',
  'notif.promptTitle', 'notif.promptBody', 'notif.promptAllow', 'notif.promptLater',
];

const CORE_UI_ROWS = {
  en: ['Home', 'Climb', 'Questions', 'EkoTutor', 'Room', 'League', 'Settings', 'DONE', 'Back', 'Save', 'Saved!', 'Cancel', 'Close', 'days', 'Grade {grade}', 'Settings', 'ACCOUNT', 'APPEARANCE, LANGUAGE & DEVICE', 'SUPPORT & ABOUT', 'Profile & Avatar Studio', 'Active Grade & Curriculum', 'Learning Preferences', 'Notifications', 'Privacy & My Data', 'Appearance (Dark / Light Mode)', 'App Language', 'Accessibility', 'Offline Downloads & Storage', 'Help Center', 'Send Feedback', 'Terms of Service', 'Privacy Policy', 'Acknowledgements & About', 'LOG OUT', 'TERMS', 'PRIVACY POLICY', 'ACKNOWLEDGEMENTS', 'Light Mode', 'Dark Mode', 'Follow System', 'Light', 'Dark', 'System', 'Normal', 'Large', 'Extra Large', 'Bronze League', 'Silver League', 'Gold League', 'Sapphire League', 'Emerald League', 'Asia', 'Europe', 'North & South America', 'Oceania', 'Finish & View Results', 'End & View Results', 'Subchapter Master', 'Good Progress', 'Needs More Practice', '4 Daily Missions', '3 Weekly Expeditions', 'Send Test Notification Now', 'Enable Study Reminders?', 'Get daily reminders so your learning streak stays alive and daily missions stay on track.', 'Enable Notifications', 'Maybe Later'],
  ms: ['Utama', 'Gunung', 'Soalan', 'EkoTutor', 'Bilik', 'Liga', 'Tetapan', 'SELESAI', 'Kembali', 'Simpan', 'Disimpan!', 'Batal', 'Tutup', 'hari', 'Tingkatan {grade}', 'Tetapan', 'AKAUN', 'PAPARAN, BAHASA & PERANTI', 'SOKONGAN & PERIHAL', 'Profil & Studio Avatar', 'Kelas & Kurikulum Aktif', 'Keutamaan Belajar', 'Notifikasi', 'Privasi & Data Saya', 'Paparan (Mod Gelap / Cerah)', 'Bahasa Aplikasi', 'Kebolehcapaian', 'Muat Turun & Storan Luar Talian', 'Pusat Bantuan', 'Hantar Maklum Balas', 'Terma Perkhidmatan', 'Dasar Privasi', 'Penghargaan & Perihal', 'LOG KELUAR', 'TERMA', 'DASAR PRIVASI', 'PENGHARGAAN', 'Mod Cerah', 'Mod Gelap', 'Ikut Sistem', 'Cerah', 'Gelap', 'Sistem', 'Normal', 'Besar', 'Ekstra Besar', 'Liga Gangsa', 'Liga Perak', 'Liga Emas', 'Liga Nilam', 'Liga Zamrud', 'Asia', 'Eropah', 'Amerika Utara & Selatan', 'Oseania', 'Tamat & Lihat Keputusan', 'Akhiri & Lihat Keputusan', 'Penguasa Sub-Bab', 'Kemajuan Baik', 'Perlu Latihan Lagi', '4 Misi Harian', '3 Ekspedisi Mingguan', 'Hantar Notifikasi Ujian Sekarang', 'Aktifkan Peringatan Belajar?', 'Dapatkan peringatan harian supaya streak belajar anda tidak terputus dan misi harian sentiasa dipantau.', 'Aktifkan Notifikasi', 'Nanti Sahaja'],
  ja: ['ホーム', '登山', '問題集', 'EkoTutor', '自習室', 'リーグ', '設定', '完了', '戻る', '保存', '保存しました', 'キャンセル', '閉じる', '日', '第{grade}学年', '設定', 'アカウント', '表示・言語・デバイス', 'サポートと情報', 'プロフィール＆アバタースタジオ', '学年とカリキュラム', '学習設定', '通知', 'プライバシーとデータ', '外観（ダーク／ライト）', 'アプリの言語', 'アクセシビリティ', 'オフライン保存とキャッシュ', 'ヘルプセンター', 'フィードバックを送信', '利用規約', 'プライバシーポリシー', '謝辞とアプリについて', 'ログアウト', '利用規約', 'プライバシー', '謝辞', 'ライトモード', 'ダークモード', 'システムに従う', 'ライト', 'ダーク', 'システム', '標準', '大', '特大', 'ブロンズリーグ', 'シルバーリーグ', 'ゴールドリーグ', 'サファイアリーグ', 'エメラルドリーグ', 'アジア', 'ヨーロッパ', '南北アメリカ', 'オセアニア', '終了して結果を見る', '終了して結果を見る', '単元マスター', '順調な進歩', 'さらに練習が必要', '4つのデイリーミッション', '3つの週間遠征', 'テスト通知を今すぐ送信', '学習リマインダーを有効にしますか？', '毎日のリマインダーで学習連続記録とデイリーミッションを維持しましょう。', '通知を有効にする', 'あとで'],
  ko: ['홈', '등산', '문제은행', 'EkoTutor', '스터디룸', '리그', '설정', '완료', '뒤로', '저장', '저장됨!', '취소', '닫기', '일', '{grade}학년', '설정', '계정', '화면, 언어 및 기기', '지원 및 정보', '프로필 및 아바타 스튜디오', '학년 및 커리큘럼', '학습 기본 설정', '알림', '개인정보 및 내 데이터', '화면 테마 (다크 / 라이트)', '앱 언어', '접근성', '오프라인 다운로드 및 저장소', '고객센터', '의견 보내기', '서비스 약관', '개인정보 처리방침', '감사 인사 및 정보', '로그아웃', '약관', '개인정보 처리방침', '감사 인사', '라이트 모드', '다크 모드', '시스템 설정 따르기', '라이트', '다크', '시스템', '보통', '크게', '매우 크게', '브론즈 리그', '실버 리그', '골드 리그', '사파이어 리그', '에메랄드 리그', '아시아', '유럽', '북미 및 남미', '오세아니아', '완료 및 결과 보기', '종료 및 결과 보기', '소단원 마스터', '좋은 진전', '추가 연습 필요', '일일 미션 4개', '주간 원정 3개', '지금 테스트 알림 보내기', '학습 알림을 켤까요?', '학습 연속 기록과 일일 미션을 놓치지 않도록 매일 알림을 받아보세요.', '알림 활성화', '나중에'],
  zh: ['首页', '登山', '题库', 'EkoTutor', '学习室', '联赛', '设置', '完成', '返回', '保存', '已保存！', '取消', '关闭', '天', '{grade}年级', '设置', '账户', '外观、语言与设备', '支持与关于', '个人资料与头像工作室', '当前年级与课程', '学习偏好', '通知', '隐私与我的数据', '外观（深色 / 浅色模式）', '应用语言', '无障碍辅助', '离线下载与缓存', '帮助中心', '发送建议与反馈', '服务条款', '隐私政策', '致谢与关于', '退出登录', '条款', '隐私政策', '致谢', '浅色模式', '深色模式', '跟随系统', '浅色', '深色', '系统', '标准', '大号', '特大号', '青铜联赛', '白银联赛', '黄金联赛', '蓝宝石联赛', '翡翠联赛', '亚洲', '欧洲', '北美洲与南美洲', '大洋洲', '完成并查看结果', '结束并查看结果', '小节大师', '进步良好', '需要更多练习', '4 项每日任务', '3 项每周探险', '立即发送测试通知', '开启学习提醒？', '获取每日提醒，保持连续学习记录并随时跟进每日任务。', '开启通知', '以后再说'],
  th: ['หน้าหลัก', 'ยอดเขา', 'ข้อสอบ', 'EkoTutor', 'ห้องติว', 'ลีก', 'การตั้งค่า', 'เสร็จสิ้น', 'ย้อนกลับ', 'บันทึก', 'บันทึกแล้ว!', 'ยกเลิก', 'ปิด', 'วัน', 'ชั้นปีที่ {grade}', 'การตั้งค่า', 'บัญชี', 'ธีม ภาษา และอุปกรณ์', 'ช่วยเหลือและเกี่ยวกับ', 'โปรไฟล์และสตูดิโออวตาร', 'ระดับชั้นและหลักสูตร', 'การตั้งค่าการเรียน', 'การแจ้งเตือน', 'ความเป็นส่วนตัวและข้อมูล', 'ธีม (โหมดมืด / สว่าง)', 'ภาษาของแอป', 'การช่วยการเข้าถึง', 'ดาวน์โหลดและพื้นที่ออฟไลน์', 'ศูนย์ช่วยเหลือ', 'ส่งข้อเสนอแนะ', 'เงื่อนไขการให้บริการ', 'นโยบายความเป็นส่วนตัว', 'กิตติกรรมประกาศและเกี่ยวกับ', 'ออกจากระบบ', 'เงื่อนไข', 'ความเป็นส่วนตัว', 'กิตติกรรมประกาศ', 'โหมดสว่าง', 'โหมดมืด', 'ตามระบบ', 'สว่าง', 'มืด', 'ระบบ', 'ปกติ', 'ใหญ่', 'ใหญ่พิเศษ', 'ลีกบรอนซ์', 'ลีกซิลเวอร์', 'ลีกโกลด์', 'ลีกแซฟไฟร์', 'ลีกเอเมอรัลด์', 'เอเชีย', 'ยุโรป', 'อเมริกาเหนือและใต้', 'โอเชียเนีย', 'เสร็จสิ้นและดูผล', 'จบและดูผลลัพธ์', 'ผู้เชี่ยวชาญหัวข้อ', 'ความก้าวหน้าดี', 'ต้องฝึกเพิ่ม', '4 ภารกิจรายวัน', '3 ภารกิจรายสัปดาห์', 'ส่งการแจ้งเตือนทดสอบตอนนี้', 'เปิดการแจ้งเตือนการเรียนไหม?', 'รับการแจ้งเตือนรายวันเพื่อรักษาสถิติต่อเนื่องและติดตามภารกิจรายวันของคุณ', 'เปิดการแจ้งเตือน', 'ไว้ทีหลัง'],
  vi: ['Trang chủ', 'Leo núi', 'Câu hỏi', 'EkoTutor', 'Phòng', 'Xếp hạng', 'Cài đặt', 'XONG', 'Quay lại', 'Lưu', 'Đã lưu!', 'Hủy', 'Đóng', 'ngày', 'Lớp {grade}', 'Cài đặt', 'TÀI KHOẢN', 'GIAO DIỆN, NGÔN NGỮ & THIẾT BỊ', 'HỖ TRỢ & GIỚI THIỆU', 'Hồ sơ & Studio Avatar', 'Lớp & Chương trình học', 'Tùy chọn học tập', 'Thông báo', 'Quyền riêng tư & Dữ liệu', 'Giao diện (Chế độ Tối / Sáng)', 'Ngôn ngữ ứng dụng', 'Trợ năng', 'Tải xuống & Bộ nhớ ngoại tuyến', 'Trung tâm trợ giúp', 'Gửi góp ý', 'Điều khoản dịch vụ', 'Chính sách bảo mật', 'Lời cảm ơn & Giới thiệu', 'ĐĂNG XUẤT', 'ĐIỀU KHOẢN', 'BẢO MẬT', 'LỜI CẢM ƠN', 'Chế độ sáng', 'Chế độ tối', 'Theo hệ thống', 'Sáng', 'Tối', 'Hệ thống', 'Bình thường', 'Lớn', 'Rất lớn', 'Giải Đồng', 'Giải Bạc', 'Giải Vàng', 'Giải Sapphire', 'Giải Ngọc lục bảo', 'Châu Á', 'Châu Âu', 'Bắc & Nam Mỹ', 'Châu Đại Dương', 'Hoàn thành & Xem kết quả', 'Kết thúc & Xem kết quả', 'Bậc thầy chuyên đề', 'Tiến bộ tốt', 'Cần luyện thêm', '4 Nhiệm vụ hằng ngày', '3 Hành trình hằng tuần', 'Gửi thông báo thử nghiệm ngay', 'Bật lời nhắc học tập?', 'Nhận lời nhắc mỗi ngày để giữ chuỗi học liên tục và theo dõi nhiệm vụ hằng ngày.', 'Bật thông báo', 'Để sau'],
  tl: ['Home', 'Bundok', 'Tanong', 'EkoTutor', 'Room', 'Liga', 'Setting', 'TAPOS NA', 'Bumalik', 'I-save', 'Nai-save na!', 'Kanselahin', 'Isara', 'araw', 'Baitang {grade}', 'Mga Setting', 'ACCOUNT', 'ANYO, WIKA AT DEVICE', 'SUPORTA AT TUNGKOL', 'Profile at Avatar Studio', 'Aktibong Baitang at Kurikulum', 'Mga Kagustuhan sa Pag-aaral', 'Mga Abiso', 'Privacy at Aking Data', 'Anyo (Dark / Light Mode)', 'Wika ng App', 'Accessibility', 'Mga Offline Download at Storage', 'Help Center', 'Magpadala ng Feedback', 'Mga Tuntunin ng Serbisyo', 'Patakaran sa Privacy', 'Pasasalamat at Tungkol', 'MAG-LOG OUT', 'MGA TUNTUNIN', 'PRIVACY', 'PASASALAMAT', 'Light Mode', 'Dark Mode', 'Sundin ang System', 'Light', 'Dark', 'System', 'Normal', 'Malaki', 'Mas Malaki', 'Ligang Tanso', 'Ligang Pilak', 'Ligang Ginto', 'Ligang Sapiro', 'Ligang Esmeralda', 'Asya', 'Europa', 'Hilaga at Timog Amerika', 'Oceania', 'Tapusin at Tingnan ang Resulta', 'Wakasan at Tingnan ang Resulta', 'Dalubhasa ng Paksa', 'Magandang Progreso', 'Kailangan Pa ng Pagsasanay', '4 Araw-araw na Misyon', '3 Lingguhang Ekspedisyon', 'Magpadala ng Test Notification', 'I-enable ang Study Reminders?', 'Makatanggap ng araw-araw na paalala para tuloy-tuloy ang iyong streak at misyon.', 'I-enable ang Notipikasyon', 'Mamaya Na'],
  hi: ['होम', 'पर्वत', 'प्रश्न बैंक', 'EkoTutor', 'रूम', 'लीग', 'सेटिंग्स', 'पूर्ण', 'वापस', 'सहेजें', 'सहेजा गया!', 'रद्द करें', 'बंद करें', 'दिन', 'कक्षा {grade}', 'सेटिंग्स', 'खाता', 'दिखावट, भाषा और उपकरण', 'सहायता और परिचय', 'प्रोफ़ाइल और अवतार स्टूडियो', 'सक्रिय कक्षा और पाठ्यक्रम', 'अध्ययन प्राथमिकताएँ', 'सूचनाएँ', 'गोपनीयता और मेरा डेटा', 'दिखावट (डार्क / लाइट मोड)', 'ऐप की भाषा', 'सुलभता', 'ऑफ़लाइन डाउनलोड और स्टोरेज', 'सहायता केंद्र', 'सुझाव भेजें', 'सेवा की शर्तें', 'गोपनीयता नीति', 'आभार और परिचय', 'लॉग आउट', 'शर्तें', 'गोपनीयता नीति', 'आभार', 'लाइट मोड', 'डार्क मोड', 'सिस्टम के अनुसार', 'लाइट', 'डार्क', 'सिस्टम', 'सामान्य', 'बड़ा', 'अतिरिक्त बड़ा', 'कांस्य लीग', 'रजत लीग', 'स्वर्ण लीग', 'नीलम लीग', 'पन्ना लीग', 'एशिया', 'यूरोप', 'उत्तर और दक्षिण अमेरिका', 'ओशिनिया', 'समाप्त करें और परिणाम देखें', 'समाप्त करें और परिणाम देखें', 'उप-अध्याय विशेषज्ञ', 'अच्छी प्रगति', 'और अभ्यास आवश्यक', '4 दैनिक मिशन', '3 साप्ताहिक अभियान', 'अभी परीक्षण सूचना भेजें', 'अध्ययन रिमाइंडर चालू करें?', 'दैनिक रिमाइंडर पाएं ताकि आपकी लर्निंग स्ट्रीक बनी रहे और दैनिक मिशन पूरे हों।', 'सूचनाएँ चालू करें', 'बाद में'],
  ar: ['الرئيسية', 'القمة', 'الأسئلة', 'EkoTutor', 'الغرفة', 'الدوري', 'الإعدادات', 'تم', 'رجوع', 'حفظ', 'تم الحفظ!', 'إلغاء', 'إغلاق', 'أيام', 'الصف {grade}', 'الإعدادات', 'الحساب', 'المظهر واللغة والجهاز', 'الدعم وحول التطبيق', 'الملف الشخصي واستوديو الصورة', 'الصف والمنهج النشط', 'تفضيلات التعلم', 'الإشعارات', 'الخصوصية وبياناتي', 'المظهر (الوضع الداكن / الفاتح)', 'لغة التطبيق', 'إمكانية الوصول', 'التنزيلات والتخزين دون اتصال', 'مركز المساعدة', 'إرسال ملاحظات', 'شروط الخدمة', 'سياسة الخصوصية', 'الشكر وحول التطبيق', 'تسجيل الخروج', 'الشروط', 'الخصوصية', 'الشكر', 'الوضع الفاتح', 'الوضع الداكن', 'مطابقة النظام', 'فاتح', 'داكن', 'النظام', 'عادي', 'كبير', 'كبير جداً', 'الدوري البرونزي', 'الدوري الفضي', 'الدوري الذهبي', 'دوري الياقوت', 'دوري الزمرد', 'آسيا', 'أوروبا', 'الأمريكتان', 'أوقيانوسيا', 'إنهاء وعرض النتيجة', 'إنهاء وعرض النتيجة', 'متقن القسم', 'تقدم جيد', 'يحتاج لمزيد من التدريب', '4 مهام يومية', '3 بعثات أسبوعية', 'إرسال إشعار تجريبي الآن', 'تفعيل تذكيرات الدراسة؟', 'احصل على تذكيرات يومية للحفاظ على سلسلة التعلم ومتابعة مهامك اليومية.', 'تفعيل الإشعارات', 'لاحقاً'],
  de: ['Start', 'Berg', 'Fragen', 'EkoTutor', 'Raum', 'Liga', 'Einstellungen', 'FERTIG', 'Zurück', 'Speichern', 'Gespeichert!', 'Abbrechen', 'Schließen', 'Tage', 'Klasse {grade}', 'Einstellungen', 'KONTO', 'DARSTELLUNG, SPRACHE & GERÄT', 'SUPPORT & ÜBER', 'Profil & Avatar-Studio', 'Aktive Klasse & Lehrplan', 'Lernpräferenzen', 'Benachrichtigungen', 'Datenschutz & Meine Daten', 'Darstellung (Dunkel / Hell)', 'App-Sprache', 'Barrierefreiheit', 'Offline-Downloads & Speicher', 'Hilfecenter', 'Feedback senden', 'Nutzungsbedingungen', 'Datenschutzerklärung', 'Danksagungen & Über', 'ABMELDEN', 'BEDINGUNGEN', 'DATENSCHUTZ', 'DANKSAGUNGEN', 'Heller Modus', 'Dunkler Modus', 'Systemstandard', 'Hell', 'Dunkel', 'System', 'Normal', 'Groß', 'Sehr groß', 'Bronze-Liga', 'Silber-Liga', 'Gold-Liga', 'Saphir-Liga', 'Smaragd-Liga', 'Asien', 'Europa', 'Nord- & Südamerika', 'Ozeanien', 'Beenden & Ergebnis ansehen', 'Beenden & Ergebnis ansehen', 'Kapitel-Meister', 'Guter Fortschritt', 'Weiter üben', '4 Tagesmissionen', '3 Wochen-Expeditionen', 'Testbenachrichtigung jetzt senden', 'Lernerinnerungen aktivieren?', 'Erhalte tägliche Erinnerungen, damit dein Lern-Streak nicht reißt und Tagesmissionen im Blick bleiben.', 'Benachrichtigungen aktivieren', 'Später'],
  fr: ['Accueil', 'Montagne', 'Questions', 'EkoTutor', 'Salle', 'Ligue', 'Paramètres', 'TERMINÉ', 'Retour', 'Enregistrer', 'Enregistré !', 'Annuler', 'Fermer', 'jours', 'Classe {grade}', 'Paramètres', 'COMPTE', 'APPARENCE, LANGUE ET APPAREIL', 'ASSISTANCE ET À PROPOS', 'Profil et Studio Avatar', 'Classe et Programme Actifs', 'Préférences d’apprentissage', 'Notifications', 'Confidentialité et Données', 'Apparence (Sombre / Clair)', 'Langue de l’application', 'Accessibilité', 'Téléchargements Hors-ligne', 'Centre d’aide', 'Envoyer un avis', 'Conditions d’utilisation', 'Politique de confidentialité', 'Remerciements et À propos', 'SE DÉCONNECTER', 'CONDITIONS', 'CONFIDENTIALITÉ', 'REMERCIEMENTS', 'Mode Clair', 'Mode Sombre', 'Suivre le système', 'Clair', 'Sombre', 'Système', 'Normal', 'Grand', 'Très grand', 'Ligue Bronze', 'Ligue Argent', 'Ligue Or', 'Ligue Saphir', 'Ligue Émeraude', 'Asie', 'Europe', 'Amériques', 'Océanie', 'Terminer et voir les résultats', 'Terminer et voir les résultats', 'Maître du Chapitre', 'Bon Progrès', 'Besoin de plus de pratique', '4 Missions quotidiennes', '3 Expéditions hebdomadaires', 'Envoyer une notification test', 'Activer les rappels d’étude ?', 'Recevez des rappels quotidiens pour maintenir votre série et suivre vos missions.', 'Activer les notifications', 'Plus tard'],
  es: ['Inicio', 'Montaña', 'Preguntas', 'EkoTutor', 'Sala', 'Liga', 'Ajustes', 'LISTO', 'Volver', 'Guardar', '¡Guardado!', 'Cancelar', 'Cerrar', 'días', 'Grado {grade}', 'Configuración', 'CUENTA', 'APARIENCIA, IDIOMA Y DISPOSITIVO', 'SOPORTE Y ACERCA DE', 'Perfil y Estudio de Avatar', 'Grado y Currículo Activo', 'Preferencias de Aprendizaje', 'Notificaciones', 'Privacidad y Mis Datos', 'Apariencia (Oscuro / Claro)', 'Idioma de la aplicación', 'Accesibilidad', 'Descargas Sin Conexión', 'Centro de Ayuda', 'Enviar Comentarios', 'Términos de Servicio', 'Política de Privacidad', 'Agradecimientos y Acerca de', 'CERRAR SESIÓN', 'TÉRMINOS', 'PRIVACIDAD', 'AGRADECIMIENTOS', 'Modo Claro', 'Modo Oscuro', 'Seguir al Sistema', 'Claro', 'Oscuro', 'Sistema', 'Normal', 'Grande', 'Extra grande', 'Liga Bronce', 'Liga Plata', 'Liga Oro', 'Liga Zafiro', 'Liga Esmeralda', 'Asia', 'Europa', 'América del Norte y del Sur', 'Oceanía', 'Finalizar y Ver Resultados', 'Terminar y Ver Resultados', 'Maestro del Subtema', 'Buen Progreso', 'Necesita más práctica', '4 Misiones Diarias', '3 Expediciones Semanales', 'Enviar notificación de prueba', '¿Activar recordatorios de estudio?', 'Recibe recordatorios diarios para mantener tu racha activa y completar tus misiones.', 'Activar notificaciones', 'Más tarde'],
  it: ['Home', 'Montagna', 'Domande', 'EkoTutor', 'Aula', 'Lega', 'Impostazioni', 'FATTO', 'Indietro', 'Salva', 'Salvato!', 'Annulla', 'Chiudi', 'giorni', 'Classe {grade}', 'Impostazioni', 'ACCOUNT', 'ASPETTO, LINGUA E DISPOSITIVO', 'SUPPORTO E INFO', 'Profilo e Studio Avatar', 'Classe e Programma Attivo', 'Preferenze di Studio', 'Notifiche', 'Privacy e I Miei Dati', 'Aspetto (Chiaro / Scuro)', 'Lingua dell’app', 'Accessibilità', 'Download Offline', 'Centro Assistenza', 'Invia Feedback', 'Termini di Servizio', 'Informativa sulla Privacy', 'Ringraziamenti e Info', 'ESCI', 'TERMINI', 'PRIVACY', 'RINGRAZIAMENTI', 'Modalità Chiara', 'Modalità Scura', 'Segui il Sistema', 'Chiaro', 'Scuro', 'Sistema', 'Normale', 'Grande', 'Molto grande', 'Lega Bronzo', 'Lega Argento', 'Lega Oro', 'Lega Zaffiro', 'Lega Smeraldo', 'Asia', 'Europa', 'Nord e Sud America', 'Oceania', 'Termina e Vedi Risultati', 'Concludi e Vedi Risultati', 'Esperto del Capitolo', 'Buon Progresso', 'Serve più pratica', '4 Missioni Giornaliere', '3 Spedizioni Settimanali', 'Invia notifica di prova ora', 'Attivare i promemoria di studio?', 'Ricevi promemoria giornalieri per mantenere la serie attiva e seguire le missioni.', 'Attiva notifiche', 'Più tardi'],
  nl: ['Start', 'Berg', 'Vragen', 'EkoTutor', 'Ruimte', 'Liga', 'Instellingen', 'KLAAR', 'Terug', 'Opslaan', 'Opgeslagen!', 'Annuleren', 'Sluiten', 'dagen', 'Klas {grade}', 'Instellingen', 'ACCOUNT', 'WEERGAVE, TAAL & APPARAAT', 'ONDERSTEUNING & OVER', 'Profiel & Avatar Studio', 'Actieve Klas & Curriculum', 'Leervoorkeuren', 'Meldingen', 'Privacy & Mijn Gegevens', 'Weergave (Donker / Licht)', 'App-taal', 'Toegankelijkheid', 'Offline Downloads', 'Helpcentrum', 'Feedback versturen', 'Servicevoorwaarden', 'Privacybeleid', 'Dankwoord & Over', 'UITLOGGEN', 'VOORWAARDEN', 'PRIVACY', 'DANKWOORD', 'Lichte Modus', 'Donkere Modus', 'Systeem volgen', 'Licht', 'Donker', 'Systeem', 'Normaal', 'Groot', 'Extra groot', 'Brons Liga', 'Zilver Liga', 'Goud Liga', 'Saffier Liga', 'Smaragd Liga', 'Azië', 'Europa', 'Noord- & Zuid-Amerika', 'Oceanië', 'Voltooien & Resultaat bekijken', 'Beëindigen & Resultaat', 'Hoofdstuk-meester', 'Goede Voortgang', 'Meer oefening nodig', '4 Dagmissies', '3 Weekexpedities', 'Nu testmelding versturen', 'Studieherinneringen inschakelen?', 'Ontvang dagelijkse herinneringen om je reeks levend te houden en missies te volgen.', 'Meldingen inschakelen', 'Later'],
  pt: ['Início', 'Montanha', 'Questões', 'EkoTutor', 'Sala', 'Liga', 'Ajustes', 'CONCLUÍDO', 'Voltar', 'Salvar', 'Salvo!', 'Cancelar', 'Fechar', 'dias', 'Série {grade}', 'Configurações', 'CONTA', 'APARÊNCIA, IDIOMA E DISPOSITIVO', 'SUPORTE E SOBRE', 'Perfil e Estúdio de Avatar', 'Série e Currículo Ativo', 'Preferências de Estudo', 'Notificações', 'Privacidade e Meus Dados', 'Aparência (Escuro / Claro)', 'Idioma do Aplicativo', 'Acessibilidade', 'Downloads Offline', 'Central de Ajuda', 'Enviar Sugestões', 'Termos de Serviço', 'Política de Privacidade', 'Agradecimentos e Sobre', 'SAIR', 'TERMOS', 'PRIVACIDADE', 'AGRADECIMENTOS', 'Modo Claro', 'Modo Escuro', 'Seguir Sistema', 'Claro', 'Escuro', 'Sistema', 'Normal', 'Grande', 'Extra grande', 'Liga Bronze', 'Liga Prata', 'Liga Ouro', 'Liga Safira', 'Liga Esmeralda', 'Ásia', 'Europa', 'América do Norte e do Sul', 'Oceania', 'Finalizar e Ver Resultado', 'Encerrar e Ver Resultado', 'Mestre do Subcapítulo', 'Bom Progresso', 'Precisa praticar mais', '4 Missões Diárias', '3 Expedições Semanais', 'Enviar notificação de teste', 'Ativar lembretes de estudo?', 'Receba lembretes diários para manter sua ofensiva ativa e acompanhar suas missões.', 'Ativar notificações', 'Mais tarde'],
  pl: ['Start', 'Góry', 'Pytania', 'EkoTutor', 'Pokój', 'Liga', 'Ustawienia', 'GOTOWE', 'Wstecz', 'Zapisz', 'Zapisano!', 'Anuluj', 'Zamknij', 'dni', 'Klasa {grade}', 'Ustawienia', 'KONTO', 'WYGLĄD, JĘZYK I URZĄDZENIE', 'WSPARCIE I INFORMACJE', 'Profil i Studio Awatara', 'Aktywna Klasa i Program', 'Preferencje Nauki', 'Powiadomienia', 'Prywatność i Moje Dane', 'Wygląd (Ciemny / Jasny)', 'Język aplikacji', 'Dostępność', 'Pobrane Offline', 'Centrum Pomocy', 'Wyślij Opinię', 'Warunki Korzystania', 'Polityka Prywatności', 'Podziękowania i O Aplikacji', 'WYLOGUJ SIĘ', 'WARUNKI', 'PRYWATNOŚĆ', 'PODZIĘKOWANIA', 'Tryb Jasny', 'Tryb Ciemny', 'Zgodnie z Systemem', 'Jasny', 'Ciemny', 'System', 'Normalny', 'Duży', 'Bardzo duży', 'Liga Brązowa', 'Liga Srebrna', 'Liga Złota', 'Liga Szafirowa', 'Liga Szmaragdowa', 'Azja', 'Europa', 'Ameryka Płn. i Płd.', 'Oceania', 'Zakończ i Zobacz Wynik', 'Zakończ i Zobacz Wynik', 'Mistrz Podrozdziału', 'Dobry Postęp', 'Wymaga więcej ćwiczeń', '4 Misje Dzienne', '3 Ekspedycje Tygodniowe', 'Wyślij testowe powiadomienie', 'Włączyć przypomnienia o nauce?', 'Otrzymuj codzienne przypomnienia, aby utrzymać serię nauki i realizować misje.', 'Włącz powiadomienia', 'Później'],
  tr: ['Ana Sayfa', 'Dağ', 'Sorular', 'EkoTutor', 'Oda', 'Lig', 'Ayarlar', 'BİTTİ', 'Geri', 'Kaydet', 'Kaydedildi!', 'İptal', 'Kapat', 'gün', 'Sınıf {grade}', 'Ayarlar', 'HESAP', 'GÖRÜNÜM, DİL VE CİHAZ', 'DESTEK VE HAKKINDA', 'Profil ve Avatar Stüdyosu', 'Aktif Sınıf ve Müfredat', 'Öğrenme Tercihleri', 'Bildirimler', 'Gizlilik ve Verilerim', 'Görünüm (Koyu / Açık)', 'Uygulama Dili', 'Erişilebilirlik', 'Çevrimdışı İndirmeler', 'Yardım Merkezi', 'Geri Bildirim Gönder', 'Hizmet Şartları', 'Gizlilik Politikası', 'Teşekkürler ve Hakkında', 'ÇIKIŞ YAP', 'ŞARTLAR', 'GİZLİLİK', 'TEŞEKKÜRLER', 'Açık Mod', 'Koyu Mod', 'Sistemi Takip Et', 'Açık', 'Koyu', 'Sistem', 'Normal', 'Büyük', 'Çok Büyük', 'Bronz Ligi', 'Gümüş Ligi', 'Altın Ligi', 'Safir Ligi', 'Zümrüt Ligi', 'Asya', 'Avrupa', 'Kuzey ve Güney Amerika', 'Okyanusya', 'Bitir ve Sonucu Gör', 'Bitir ve Sonucu Gör', 'Alt Konu Ustası', 'İyi İlerleme', 'Daha Fazla Pratik Gerekli', '4 Günlük Görev', '3 Haftalık Sefer', 'Şimdi Test Bildirimi Gönder', 'Çalışma Hatırlatıcıları Açılsın mı?', 'Çalışma serini korumak ve günlük görevleri takip etmek için hatırlatıcı al.', 'Bildirimleri Etkinleştir', 'Daha Sonra'],
  ru: ['Главная', 'Гора', 'Задания', 'EkoTutor', 'Комната', 'Лига', 'Настройки', 'ГОТОВО', 'Назад', 'Сохранить', 'Сохранено!', 'Отмена', 'Закрыть', 'дн.', '{grade} класс', 'Настройки', 'АККАУНТ', 'ЭКРАН, ЯЗЫК И УСТРОЙСТВО', 'ПОДДЕРЖКА И О ПРИЛОЖЕНИИ', 'Профиль и студия аватара', 'Активный класс и программа', 'Настройки обучения', 'Уведомления', 'Конфиденциальность и данные', 'Оформление (тёмная / светлая)', 'Язык приложения', 'Доступность', 'Офлайн-загрузки и память', 'Справочный центр', 'Отправить отзыв', 'Условия использования', 'Политика конфиденциальности', 'Благодарности и о нас', 'ВЫЙТИ', 'УСЛОВИЯ', 'КОНФИДЕНЦИАЛЬНОСТЬ', 'БЛАГОДАРНОСТИ', 'Светлая тема', 'Тёмная тема', 'Системная', 'Светлая', 'Тёмная', 'Система', 'Обычный', 'Крупный', 'Очень крупный', 'Бронзовая лига', 'Серебряная лига', 'Золотая лига', 'Сапфировая лига', 'Изумрудная лига', 'Азия', 'Европа', 'Северная и Южная Америка', 'Океания', 'Завершить и смотреть итоги', 'Закончить и смотреть итоги', 'Мастер подраздела', 'Хороший прогресс', 'Нужна практика', '4 дневные миссии', '3 недельные экспедиции', 'Отправить тестовое уведомление', 'Включить напоминания об учёбе?', 'Получайте ежедневные напоминания, чтобы не потерять серию дней и следить за миссиями.', 'Включить уведомления', 'Позже'],
  mi: ['Kāinga', 'Maunga', 'Pātai', 'EkoTutor', 'Rūma', 'Rīki', 'Tautuhinga', 'KUA OTI', 'Hoki', 'Tiaki', 'Kua tiakina!', 'Whakakore', 'Kati', 'rā', 'Tau {grade}', 'Ngā Tautuhinga', 'PŪKETE', 'ĀHUA, REO ME TE PŪRERE', 'TAUTOKO ME TE MŌHIOHIO', 'Kōtaha me te Taiwhanga Avatar', 'Tau me te Marautanga', 'Manakohanga Ako', 'Ngā Whakamōhiotanga', 'Tūmataiti me aku Raraunga', 'Āhua (Pōuri / Mārama)', 'Reo o te Taupānga', 'Urunga Ngāwari', 'Tikiake Tuimotu', 'Pokapū Āwhina', 'Tuku Urupare', 'Ngā Tikanga Ratonga', 'Kaupapahere Tūmataiti', 'Ngā Mihi me te Mōhiohio', 'TAKIUTA', 'NGĀ TIKANGA', 'TŪMATAITI', 'NGĀ MIHI', 'Aratau Mārama', 'Aratau Pōuri', 'Whai Pūnaha', 'Mārama', 'Pōuri', 'Pūnaha', 'Noa', 'Nui', 'Nui Rawa', 'Rīki Parāhe', 'Rīki Hiriwa', 'Rīki Kōura', 'Rīki Hāpaia', 'Rīki Emerara', 'Āhia', 'Ūropi', 'Amerika', 'Ōheania', 'Whakaoti me te Tiro Hua', 'Whakamutu me te Tiro Hua', 'Tohunga Upoko', 'Koke Pai', 'Me Whakaharatau Anō', '4 Kaupapa ia Rā', '3 Haerenga ia Wiki', 'Tuku Whakamōhiotanga Whakamātau', 'Whakakā Whakamaharatanga Ako?', 'Whiwhi whakamaharatanga ia rā kia mau tonu tō rārangi ako me ngā kaupapa.', 'Whakakā Whakamōhiotanga', 'Ā muri ake'],
};

export const CORE_UI_DICTS = { id: SOURCE_ID };
const STATIC_BY_ID_TEXT = {};

const CHAPTER_WORD_BY_BASE = Object.freeze({
  id: 'Bab',
  en: 'Chapter',
  ms: 'Bab',
  ja: '章',
  ko: '단원',
  zh: '章',
  th: 'บทที่',
  vi: 'Chương',
  tl: 'Kabanata',
  hi: 'अध्याय',
  ar: 'الفصل',
  de: 'Kapitel',
  fr: 'Chapitre',
  es: 'Capítulo',
  it: 'Capitolo',
  nl: 'Hoofdstuk',
  pt: 'Capítulo',
  pl: 'Rozdział',
  tr: 'Bölüm',
  ru: 'Глава',
  mi: 'Upoko',
});

function formatChapterNumberStatic(numStr, baseLang) {
  const n = String(numStr || '').trim();
  if (!n) return CHAPTER_WORD_BY_BASE[baseLang] || 'Bab';
  if (baseLang === 'ja' || baseLang === 'zh') return `第${n}章`;
  if (baseLang === 'ko') return `제${n}단원`;
  const word = CHAPTER_WORD_BY_BASE[baseLang] || 'Bab';
  return `${word} ${n}`;
}

Object.keys(CORE_UI_ROWS).forEach((baseLang) => {
  const row = CORE_UI_ROWS[baseLang];
  const dict = {};
  const fwd = new Map();
  for (let i = 0; i < CORE_UI_KEYS.length; i++) {
    const k = CORE_UI_KEYS[i];
    const trVal = row[i];
    if (!trVal) continue;
    dict[k] = trVal;
    const idVal = SOURCE_ID[k];
    if (idVal && !idVal.includes('{')) {
      fwd.set(idVal.trim(), trVal.trim());
    }
  }
  if (CHAPTER_WORD_BY_BASE[baseLang]) {
    const cw = CHAPTER_WORD_BY_BASE[baseLang];
    dict['common.chapterWord'] = cw;
    fwd.set('Bab', cw);
  }
  CORE_UI_DICTS[baseLang] = dict;
  STATIC_BY_ID_TEXT[baseLang] = fwd;
});

export function getLangMeta(code = 'id') {
  return LANG_MAP.get(code) || LANG_MAP.get('id');
}

export function isRTL(code = 'id') {
  return Boolean(getLangMeta(code).rtl);
}

export function lookupStaticTranslation(idText, langCode = 'id') {
  const meta = getLangMeta(langCode);
  if (!meta || meta.code === 'id') return idText;
  const trimmed = String(idText ?? '').trim();
  const chapMatch = trimmed.match(/^(?:Bab|Chapter|Kapitel|Chapitre|Capítulo|Capitolo|Hoofdstuk|Rozdział|Bölüm|Глава|الفصل|Chương|Kabanata|Upoko|अध्याय|บทที่)\s*(\d+[A-Z]?)$/i);
  if (chapMatch) {
    return formatChapterNumberStatic(chapMatch[1], meta.base);
  }
  const cjkChapMatch = trimmed.match(/^第(\d+[A-Z]?)章$|^제(\d+[A-Z]?)단원$/);
  if (cjkChapMatch) {
    return formatChapterNumberStatic(cjkChapMatch[1] || cjkChapMatch[2], meta.base);
  }
  const fwd = STATIC_BY_ID_TEXT[meta.base];
  if (!fwd) return null;
  const hit = fwd.get(trimmed);
  return hit !== undefined ? hit : null;
}

export function isTranslationValid(origText, translatedText, apiLang) {
  const orig = String(origText || '').trim();
  const tr = String(translatedText || '').trim();
  if (!orig || !tr) return false;
  if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|\[\[\[SEP\]\]\]|\[\[\[7791\]\]\]/i.test(tr)) {
    return false;
  }
  if (apiLang === 'id' || apiLang === 'ms') return true;
  if (tr.toLowerCase() === orig.toLowerCase()) {
    const latinLetters = (orig.match(/[A-Za-z]/g) || []).length;
    const wordCount = orig.split(/\s+/).filter(Boolean).length;
    if (latinLetters >= 6 || wordCount >= 2) {
      return false;
    }
  }
  return true;
}

export function isLongOrComplexText(str) {
  const s = String(str || '');
  return s.length > 110 || s.includes('\n') || /\(\s*[1-5]\s*\)/.test(s);
}

/* ---------------- Persistent TRUE LRU AsyncStorage Cache (0ms In-Memory Map) ---------------- */
const memCaches = new Map();
const loadedLangs = new Set();
const inFlightTexts = new Map();

export function getMemCache(langCode) {
  const key = String(langCode || 'id');
  if (!memCaches.has(key)) memCaches.set(key, new Map());
  return memCaches.get(key);
}

function touchLru(map, key, val) {
  map.delete(key);
  map.set(key, val);
}

function evictLruIfNeeded(map) {
  while (map.size > MAX_CACHE_ENTRIES) {
    const lruKey = map.keys().next().value;
    map.delete(lruKey);
  }
}

export async function loadLangCache(langCode) {
  const key = String(langCode || 'id');
  if (key === 'id' || loadedLangs.has(key)) return getMemCache(key);
  loadedLangs.add(key);
  const map = getMemCache(key);
  const apiLang = mapApiLang(key);
  let sanitized = false;
  try {
    const raw = await AsyncStorage.getItem(CACHE_PREFIX + key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        Object.entries(parsed).forEach(([k, v]) => {
          if (typeof v === 'string' && isTranslationValid(k, v, apiLang)) {
            map.set(k, v);
          } else {
            sanitized = true;
          }
        });
      }
    }
  } catch (e) {}
  if (sanitized) {
    flushLangCache(key).catch(() => {});
  }
  return map;
}

export async function flushLangCache(langCode) {
  const key = String(langCode || 'id');
  if (key === 'id') return;
  const map = getMemCache(key);
  evictLruIfNeeded(map);
  const obj = {};
  map.forEach((v, k) => { obj[k] = v; });
  try {
    await AsyncStorage.setItem(CACHE_PREFIX + key, JSON.stringify(obj));
  } catch (e) {}
}

export async function clearTranslationCache(langCode = null) {
  if (langCode) {
    memCaches.delete(langCode);
    loadedLangs.delete(langCode);
    try { await AsyncStorage.removeItem(CACHE_PREFIX + langCode); } catch (e) {}
    return;
  }
  memCaches.clear();
  loadedLangs.clear();
  try {
    await Promise.all(
      Object.keys(API_LANG_MAP).map((k) => AsyncStorage.removeItem(CACHE_PREFIX + k).catch(() => {}))
    );
  } catch (e) {}
}

/* ---------------- Do-Not-Translate Guard & Inline Masking ---------------- */
function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function preserveEdgeWhitespace(raw, translatedCore) {
  const s = String(raw ?? '');
  const mLead = s.match(/^\s*/);
  const mTrail = s.match(/\s*$/);
  return (mLead ? mLead[0] : '') + String(translatedCore ?? '').trim() + (mTrail ? mTrail[0] : '');
}

export function shouldSkipText(rawText, protectedList = []) {
  const s = String(rawText ?? '').trim();
  if (!s) return true;
  if (/^[\d\s.,:%+\-−–—/×÷=<>≤≥≈()[\]{}#@!?•·|…'"+*°✓✕✗→←↑↓↔⇄]+$/.test(s)) return true;
  if (/^[A-E]$/i.test(s)) return true;
  if (/^(?:XP|PDF|IRT|HOTS|UTBK|SNBT|TKA|OTP|FAQ|OK|VIP|LIVE|PRO)$/i.test(s)) return true;
  if (/^[+\-]?\d+(?:[.,]\d+)?\s*(?:XP|%|pts?|mdpl|px|ms|s|mnt)$/i.test(s)) return true;
  if (/^(?:EkoPuncak(?:\s+v\d+(?:\.\d+)*)?|EkoTutor(?:\s+AI)?)$/i.test(s)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || /^https?:\/\//i.test(s)) return true;
  if (/^\(?\d{2}\.\d{2}(?:\.\d{2})?\)?$/.test(s)) return true;
  if (/^(?:EKO-[A-Z0-9]{2,8}|UTBK-HOTS)$/i.test(s)) return true;
  if (/^-?Rp\s?[\d.,]+(?:\s*(?:Jt|Juta|M|Miliar|T|Triliun))?$/i.test(s)) return true;
  if (/^\d{1,2}:\d{2}(?::\d{2}|\.\d{2})?$/.test(s)) return true;
  if (/^[A-Za-z0-9_^*|()+\-−×÷/=\s.,]+$/.test(s) && /=/.test(s) && !/[a-z]{4,}/i.test(s)) return true;
  if (Array.isArray(protectedList)) {
    for (let i = 0; i < protectedList.length; i++) {
      if (protectedList[i] && s === String(protectedList[i]).trim()) return true;
    }
  }
  return false;
}

const INLINE_PROTECT_PATTERNS = [
  /\bEkoPuncak(?:\s+v\d+(?:\.\d+)*)?\b/g,
  /\bEkoTutor\s+AI\b/g,
  /\bEkoTutor\b/g,
  /\b(?:EKO-(?:X01|XI02|XII03|[A-Z0-9]{4,6})|UTBK-HOTS)\b/g,
  /\(\d{2}\.\d{2}\.\d{2}\)/g,
  /Rp\s?\d{1,3}(?:\.\d{3})+(?:,\d+)?/g,
  /Rp\s?\d+(?:[.,]\d+)?/g,
  /\b\d{2}:\d{2}\.\d{2}\b/g,
  /\bH\s*=\s*U\s*\+\s*M\b/g,
  /\bY\s*=\s*C\s*\+\s*I\s*\+\s*G\s*\+\s*(?:\(X\s*[-−]\s*M\)|X\s*[-−]\s*M)\b/g,
  /\bQd\s*=\s*Qs\b/g,
  /\b(?:XP|PDF)\b/g,
];

export function maskProtectedTokens(text, protectedList = []) {
  let masked = String(text ?? '');
  const tokens = [];
  const addMask = (match) => {
    const idx = tokens.length;
    tokens.push(match);
    return `{{${idx}}}`;
  };

  (Array.isArray(protectedList) ? [...protectedList] : [])
    .filter((x) => x && String(x).trim().length >= 2)
    .sort((a, b) => String(b).length - String(a).length)
    .forEach((up) => {
      const re = new RegExp(escapeRegex(String(up).trim()), 'g');
      masked = masked.replace(re, addMask);
    });

  INLINE_PROTECT_PATTERNS.forEach((re) => {
    masked = masked.replace(re, addMask);
  });

  return { masked, tokens };
}

export function restoreProtectedTokens(translatedText, tokens) {
  let out = String(translatedText ?? '').replace(/(?:\{|｛){2}\s*([0-9٠-٩۰-۹०-९０-９]+)\s*(?:\}|｝){2}/g, (_, d) => {
    const ascii = d.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
      .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06F0))
      .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966))
      .replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 0xFF10));
    return `{{${ascii}}}`;
  });
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    out = out.replace(new RegExp(`\\{\\{${i}\\}\\}`, 'g'), () => tok);
  }
  return out;
}

/* ---------------- Multi-Tier Reliable Translation Engine (GTX -> Clients5 -> MyMemory -> AI) ---------------- */
const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error('TRANSLATE_TIMEOUT')), ms)),
  ]);

function fetchWithSignal(url, opts = {}, signal = null) {
  const finalOpts = signal ? { ...opts, signal } : opts;
  return withTimeout(fetch(url, finalOpts), GTX_TIMEOUT_MS);
}

async function callGtxEndpoint(text, apiLang, signal = null) {
  if (Date.now() < gtxCooldownUntil) throw new Error('GTX_COOLDOWN');
  const encodedQ = encodeURIComponent(text);
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=${encodeURIComponent(apiLang)}&dt=t&q=${encodedQ}`;
  const res = await fetchWithSignal(url, { headers: { Accept: 'application/json, text/plain, */*' } }, signal);
  if (!res) throw new Error('GTX_NO_RES');
  if (res.status === 429 || res.status === 403) {
    gtxCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
    throw new Error(`GTX_HTTP_${res.status}`);
  }
  if (!res.ok) throw new Error(`GTX_HTTP_${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('GTX_BAD_PAYLOAD');
  const full = data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('');
  if (!full.trim()) throw new Error('GTX_EMPTY');
  return full;
}

async function callClients5Endpoint(text, apiLang, signal = null) {
  if (Date.now() < clients5CooldownUntil) throw new Error('CLIENTS5_COOLDOWN');
  const encodedQ = encodeURIComponent(text);
  const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=id&tl=${encodeURIComponent(apiLang)}&q=${encodedQ}`;
  const res = await fetchWithSignal(url, { headers: { Accept: 'application/json, text/plain, */*' } }, signal);
  if (!res) throw new Error('CLIENTS5_NO_RES');
  if (res.status === 429 || res.status === 403) {
    clients5CooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
    throw new Error(`CLIENTS5_HTTP_${res.status}`);
  }
  if (!res.ok) throw new Error(`CLIENTS5_HTTP_${res.status}`);
  const data = await res.json();
  let full = '';
  if (typeof data === 'string') full = data;
  else if (Array.isArray(data)) {
    if (typeof data[0] === 'string') full = data[0];
    else if (Array.isArray(data[0])) full = String(data[0][0] || '');
  }
  if (!full.trim()) throw new Error('CLIENTS5_EMPTY');
  return full;
}

async function callMyMemorySingle(segment, apiLang, signal = null) {
  const mmLang = apiLang === 'zh-CN' ? 'zh-CN' : apiLang;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(segment)}&langpair=id|${encodeURIComponent(mmLang)}&de=ekopuncak.edu@gmail.com`;
  const res = await fetchWithSignal(url, { headers: { Accept: 'application/json' } }, signal);
  if (!res) throw new Error('MYMEMORY_NO_RES');
  if (res.status === 429) {
    myMemoryCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
    throw new Error('MYMEMORY_HTTP_429');
  }
  if (!res.ok) throw new Error(`MYMEMORY_HTTP_${res.status}`);
  const data = await res.json();
  const out = String(data?.responseData?.translatedText || '').trim();
  if (!out || data?.quotaFinished || /MYMEMORY WARNING/i.test(out)) {
    if (data?.quotaFinished) myMemoryCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS * 2;
    throw new Error('MYMEMORY_INVALID');
  }
  return out;
}

function splitForMyMemory(text, maxLen = 450) {
  const lines = String(text || '').split('\n');
  const blocks = [];
  let cur = '';
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (ln.length > maxLen) {
      if (cur) { blocks.push(cur); cur = ''; }
      const sents = ln.split(/(?<=[.!?])\s+/);
      let sBuf = '';
      for (let j = 0; j < sents.length; j++) {
        const part = sents[j];
        if (sBuf && sBuf.length + part.length + 1 > maxLen) {
          blocks.push(sBuf);
          sBuf = part;
        } else {
          sBuf = sBuf ? `${sBuf} ${part}` : part;
        }
      }
      if (sBuf) blocks.push(sBuf);
    } else if (cur && cur.length + ln.length + 1 > maxLen) {
      blocks.push(cur);
      cur = ln;
    } else {
      cur = cur ? `${cur}\n${ln}` : ln;
    }
  }
  if (cur) blocks.push(cur);
  return blocks;
}

async function callMyMemoryEndpoint(text, apiLang, signal = null) {
  if (Date.now() < myMemoryCooldownUntil) throw new Error('MYMEMORY_COOLDOWN');
  const clean = String(text || '').trim();
  if (!clean) throw new Error('MYMEMORY_EMPTY');
  if (clean.length <= 460) {
    return callMyMemorySingle(clean, apiLang, signal);
  }
  const parts = splitForMyMemory(clean, 440);
  const outParts = [];
  for (let i = 0; i < parts.length; i++) {
    if (signal?.aborted) throw new Error('ABORTED');
    outParts.push(await callMyMemorySingle(parts[i], apiLang, signal));
  }
  return outParts.join('\n');
}

async function callAiFallbackBatch(maskedBatch, targetLang) {
  const meta = getLangMeta(targetLang);
  const targetName = meta.aiName || meta.name || targetLang;
  const sysPrompt = `You are a professional UI & high-school Economics translator. Translate EVERY string in the JSON input array from Indonesian 100% into ${targetName} (${targetLang}). Preserve all placeholder tokens like {{0}}, {{1}} and numbered points like (1), (2), (3) verbatim. Return ONLY a valid JSON array of strings with EXACT length ${maskedBatch.length} in the exact same order. Never leave Indonesian words untranslated and never fall back to English unless target language is English.`;
  try {
    const parsed = await generateStructuredJson(JSON.stringify(maskedBatch), sysPrompt, {
      timeoutMs: 11000,
      maxTokens: 2000,
      temperature: 0.15,
    });
    if (Array.isArray(parsed) && parsed.length === maskedBatch.length) {
      return parsed.map((x, idx) => String(x || maskedBatch[idx]).trim());
    }
  } catch (e) {}
  return null;
}

async function translateSingleReliable(origStr, targetLang, apiLang, protectedList, signal = null) {
  const { masked, tokens } = maskProtectedTokens(origStr, protectedList);
  const tryValidate = (rawTr) => {
    const restored = restoreProtectedTokens(String(rawTr || '').trim(), tokens);
    return isTranslationValid(origStr, restored, apiLang) ? restored : null;
  };

  try {
    const g1 = await callGtxEndpoint(masked, apiLang, signal);
    const v1 = tryValidate(g1);
    if (v1) return v1;
  } catch (e) {
    if (signal?.aborted) return null;
  }

  try {
    const g2 = await callClients5Endpoint(masked, apiLang, signal);
    const v2 = tryValidate(g2);
    if (v2) return v2;
  } catch (e) {
    if (signal?.aborted) return null;
  }

  try {
    const g3 = await callMyMemoryEndpoint(masked, apiLang, signal);
    const v3 = tryValidate(g3);
    if (v3) return v3;
  } catch (e) {
    if (signal?.aborted) return null;
  }

  if (signal?.aborted) return null;
  const aiArr = await callAiFallbackBatch([masked], targetLang);
  if (aiArr && aiArr[0]) {
    const v4 = tryValidate(aiArr[0]);
    if (v4) return v4;
  }
  return null;
}

async function translateChunkReliable(origChunk, targetLang, apiLang, protectedList, signal = null) {
  if (!origChunk.length) return [];
  if (origChunk.length === 1) {
    const one = await translateSingleReliable(origChunk[0], targetLang, apiLang, protectedList, signal);
    return [one];
  }

  const maskedEntries = origChunk.map((t) => maskProtectedTokens(t, protectedList));
  const maskedStrings = maskedEntries.map((m) => m.masked);
  const joinedByNewline = maskedStrings.join('\n');

  const trySplitNewlines = (rawJoined) => {
    const lines = String(rawJoined || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length !== origChunk.length) return null;
    const out = [];
    let validCount = 0;
    for (let i = 0; i < origChunk.length; i++) {
      const restored = restoreProtectedTokens(lines[i], maskedEntries[i].tokens);
      if (isTranslationValid(origChunk[i], restored, apiLang)) {
        out.push(restored);
        validCount++;
      } else {
        out.push(null);
      }
    }
    return validCount > 0 ? out : null;
  };

  let batchOut = null;
  try {
    const r1 = await callGtxEndpoint(joinedByNewline, apiLang, signal);
    batchOut = trySplitNewlines(r1);
  } catch (e) {
    if (signal?.aborted) return origChunk.map(() => null);
  }

  if (!batchOut) {
    try {
      const r2 = await callClients5Endpoint(joinedByNewline, apiLang, signal);
      batchOut = trySplitNewlines(r2);
    } catch (e) {
      if (signal?.aborted) return origChunk.map(() => null);
    }
  }

  if (batchOut && batchOut.every((x) => x !== null)) {
    return batchOut;
  }

  const missingIdx = [];
  const baseOut = batchOut || origChunk.map(() => null);
  for (let i = 0; i < origChunk.length; i++) {
    if (!baseOut[i]) missingIdx.push(i);
  }
  if (missingIdx.length >= 2 && !signal?.aborted) {
    const aiSub = await callAiFallbackBatch(missingIdx.map((i) => maskedStrings[i]), targetLang);
    if (aiSub && aiSub.length === missingIdx.length) {
      missingIdx.forEach((origI, k) => {
        const restored = restoreProtectedTokens(aiSub[k], maskedEntries[origI].tokens);
        if (isTranslationValid(origChunk[origI], restored, apiLang)) {
          baseOut[origI] = restored;
        }
      });
    }
  }

  const stillMissing = [];
  for (let i = 0; i < origChunk.length; i++) {
    if (!baseOut[i]) stillMissing.push(i);
  }
  if (stillMissing.length > 0 && !signal?.aborted) {
    await runWithConcurrency(stillMissing, MAX_CONCURRENT, async (origI) => {
      if (signal?.aborted) return;
      const single = await translateSingleReliable(origChunk[origI], targetLang, apiLang, protectedList, signal);
      if (single) baseOut[origI] = single;
    });
  }
  return baseOut;
}

function chunkTexts(uniqueTexts) {
  const chunks = [];
  let cur = [];
  let curLen = 0;
  for (let i = 0; i < uniqueTexts.length; i++) {
    const s = uniqueTexts[i];
    /* Narasi panjang / soal HOTS poin (1)(2)(3) / multi-baris WAJIB diterjemahkan tunggal utuh! */
    if (isLongOrComplexText(s)) {
      if (cur.length) {
        chunks.push(cur);
        cur = [];
        curLen = 0;
      }
      chunks.push([s]);
      continue;
    }
    const added = s.length + 1;
    if (cur.length > 0 && (cur.length >= MAX_BATCH_ITEMS || curLen + added > MAX_BATCH_CHARS)) {
      chunks.push(cur);
      cur = [];
      curLen = 0;
    }
    cur.push(s);
    curLen += added;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

async function runWithConcurrency(items, limit, fn) {
  const res = new Array(items.length);
  let nextIdx = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      res[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return res;
}

export function getCachedTranslation(origText, targetLang = 'id', protectedList = []) {
  const lang = String(targetLang || 'id');
  const raw = String(origText ?? '');
  if (!raw || lang === 'id') return raw;
  const trimmed = raw.trim();
  if (!trimmed || shouldSkipText(trimmed, protectedList)) return raw;

  const staticHit = lookupStaticTranslation(trimmed, lang);
  if (staticHit !== null) return preserveEdgeWhitespace(raw, staticHit);

  const cache = getMemCache(lang);
  const hit = cache.get(trimmed);
  if (hit === undefined) return null;
  if (!isTranslationValid(trimmed, hit, mapApiLang(lang))) {
    cache.delete(trimmed);
    return null;
  }
  touchLru(cache, trimmed, hit);
  return preserveEdgeWhitespace(raw, hit);
}

export async function fetchTranslationBatch(
  textsArray,
  targetLang = 'id',
  { protectedList = [], requestId = activeLangRequestId, signal = null } = {}
) {
  const list = Array.isArray(textsArray) ? textsArray : [];
  const lang = String(targetLang || 'id');
  if (!list.length || lang === 'id') return list.map((x) => String(x ?? ''));

  const reqSignal = signal || (activeAbortController ? activeAbortController.signal : null);
  await loadLangCache(lang);
  const apiLang = mapApiLang(lang);
  const cache = getMemCache(lang);
  const out = new Array(list.length);
  const pendingWait = [];
  const missingOrder = [];
  const missingSet = new Set();

  for (let i = 0; i < list.length; i++) {
    const raw = String(list[i] ?? '');
    const trimmed = raw.trim();
    if (!trimmed || shouldSkipText(trimmed, protectedList)) {
      out[i] = raw;
      continue;
    }
    const staticHit = lookupStaticTranslation(trimmed, lang);
    if (staticHit !== null) {
      out[i] = preserveEdgeWhitespace(raw, staticHit);
      continue;
    }
    const hit = cache.get(trimmed);
    if (hit !== undefined && isTranslationValid(trimmed, hit, apiLang)) {
      touchLru(cache, trimmed, hit);
      out[i] = preserveEdgeWhitespace(raw, hit);
      continue;
    }
    const flightKey = `${lang}::${trimmed}`;
    if (inFlightTexts.has(flightKey)) {
      pendingWait.push({ idx: i, raw, promise: inFlightTexts.get(flightKey) });
      continue;
    }
    if (!missingSet.has(trimmed)) {
      missingSet.add(trimmed);
      missingOrder.push(trimmed);
    }
  }

  if (missingOrder.length > 0) {
    const chunks = chunkTexts(missingOrder);
    const resolvers = new Map();
    missingOrder.forEach((txt) => {
      const flightKey = `${lang}::${txt}`;
      let resolveFn;
      const p = new Promise((r) => { resolveFn = r; });
      inFlightTexts.set(flightKey, p);
      resolvers.set(txt, resolveFn);
    });

    try {
      await runWithConcurrency(chunks, MAX_CONCURRENT, async (chunk) => {
        if (reqSignal?.aborted || requestId !== activeLangRequestId) {
          chunk.forEach((orig) => {
            const resFn = resolvers.get(orig);
            if (resFn) resFn(orig);
            inFlightTexts.delete(`${lang}::${orig}`);
          });
          return;
        }
        const translatedArr = await translateChunkReliable(chunk, lang, apiLang, protectedList, reqSignal);
        for (let j = 0; j < chunk.length; j++) {
          const orig = chunk[j];
          const maybeTr = translatedArr[j];
          const valid = Boolean(maybeTr && isTranslationValid(orig, maybeTr, apiLang));
          if (valid) {
            /* HANYA simpan hasil terjemahan valid ke cache permanen — JANGAN pernah cache teks Indonesia gagal! */
            touchLru(cache, orig, maybeTr);
            evictLruIfNeeded(cache);
          }
          const resFn = resolvers.get(orig);
          if (resFn) resFn(valid ? maybeTr : orig);
          inFlightTexts.delete(`${lang}::${orig}`);
        }
      });
      await flushLangCache(lang);
    } catch (e) {
      missingOrder.forEach((orig) => {
        const resFn = resolvers.get(orig);
        if (resFn) resFn(orig);
        inFlightTexts.delete(`${lang}::${orig}`);
      });
    }
  }

  if (pendingWait.length > 0) {
    await Promise.all(
      pendingWait.map(async (item) => {
        try {
          const tr = await item.promise;
          out[item.idx] = preserveEdgeWhitespace(item.raw, tr || item.raw);
        } catch (e) {
          out[item.idx] = item.raw;
        }
      })
    );
  }

  for (let i = 0; i < list.length; i++) {
    if (out[i] !== undefined) continue;
    const raw = String(list[i] ?? '');
    const tr = cache.get(raw.trim());
    out[i] = tr !== undefined ? preserveEdgeWhitespace(raw, tr) : raw;
  }
  return out;
}

/* ---------------- Background Pre-Warm Cache & 5-Question Prefetch ---------------- */
export async function prewarmLanguageCache(
  targetLang,
  extraTexts = [],
  { protectedList = [], requestId = activeLangRequestId, signal = null } = {}
) {
  const lang = String(targetLang || 'id');
  if (lang === 'id') return { warmed: 0 };
  await loadLangCache(lang);
  const cache = getMemCache(lang);

  const candidates = new Set();
  Object.values(SOURCE_ID).forEach((v) => {
    if (v && !v.includes('{') && !shouldSkipText(v, protectedList)) candidates.add(v.trim());
  });
  (Array.isArray(extraTexts) ? extraTexts : []).forEach((s) => {
    const clean = String(s || '').trim();
    if (clean && clean.length >= 2 && clean.length <= 220 && !shouldSkipText(clean, protectedList)) {
      candidates.add(clean);
    }
  });

  const missing = Array.from(candidates).filter((s) => !lookupStaticTranslation(s, lang) && !cache.has(s));
  if (!missing.length) return { warmed: 0, alreadyCached: candidates.size };

  const chunks = chunkTexts(missing);
  let warmed = 0;
  for (let i = 0; i < chunks.length; i += 2) {
    if (requestId !== activeLangRequestId || signal?.aborted) break;
    const slice = chunks.slice(i, i + 2);
    await Promise.all(
      slice.map((ch) => fetchTranslationBatch(ch, lang, { protectedList, requestId, signal }).catch(() => []))
    );
    warmed += slice.reduce((a, b) => a + b.length, 0);
  }
  return { warmed };
}

export async function prefetchUpcomingQuestions(
  subchapterCode,
  currentIndex,
  targetLang,
  { getInstantQuestion, totalQuestions = 24, count = 5, protectedList = [] } = {}
) {
  const lang = String(targetLang || 'id');
  if (lang === 'id' || !subchapterCode || typeof getInstantQuestion !== 'function') {
    return { prefetched: 0 };
  }
  const start = Math.max(1, Number(currentIndex) + 1);
  const end = Math.min(Number(totalQuestions) || 24, start + Math.max(1, Number(count) || 5) - 1);
  if (start > end) return { prefetched: 0 };

  const texts = [];
  for (let idx = start; idx <= end; idx++) {
    const q = getInstantQuestion(subchapterCode, idx);
    if (!q) continue;
    if (q.stem) texts.push(q.stem);
    if (Array.isArray(q.opts)) q.opts.forEach((o) => o && texts.push(o));
    if (q.formulaHint) texts.push(q.formulaHint);
    if (q.explanation) texts.push(q.explanation);
  }
  if (!texts.length) return { prefetched: 0 };
  await fetchTranslationBatch(texts, lang, { protectedList });
  return { prefetched: end - start + 1, textsCount: texts.length };
}

/* ---------------- Hybrid 0ms Core UI Helpers (Zero English Fallback / Zero Regex Mangling) ---------------- */
function interpolate(raw, params) {
  let out = String(raw ?? '');
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
    });
  }
  return out;
}

export function getSourceText(key, params = {}) {
  return interpolate(SOURCE_ID[key] ?? String(key ?? ''), params);
}

export function translate(key, code = 'id', params = {}) {
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') return getSourceText(key, params);
  const coreDict = CORE_UI_DICTS[meta.base];
  if (coreDict && coreDict[key]) return interpolate(coreDict[key], params);
  const idText = getSourceText(key, params);
  return getCachedTranslation(idText, meta.code) || idText;
}

export function localizeContent(text, code = 'id') {
  const raw = String(text ?? '');
  const meta = getLangMeta(code);
  if (!raw || !meta || meta.code === 'id') return raw;
  return getCachedTranslation(raw, meta.code) || raw;
}

export function localizeLeague(leagueId, code = 'id', fallback = '') {
  const key = `league.${String(leagueId || 'bronze').toLowerCase()}`;
  return translate(SOURCE_ID[key] ? key : (fallback || 'league.bronze'), code);
}

export function localizeRankTitle(level, code = 'id', fallback = '') {
  const idx = Math.max(1, Math.min(8, Math.floor((Math.max(1, Number(level) || 1) - 1) / 2) + 1));
  return translate(`rank.${idx}`, code) || fallback;
}

export function getLocalizedQuestion(qObj, code = 'id') {
  if (!qObj || typeof qObj !== 'object') return qObj;
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') return qObj;
  const stemSrc = qObj.stem || qObj.q || '';
  const stemHit = getCachedTranslation(stemSrc, meta.code);
  const optsSrc = Array.isArray(qObj.opts) ? qObj.opts : [];
  const optsHit = optsSrc.map((o) => getCachedTranslation(o, meta.code));
  if (stemHit !== null && optsSrc.length === 5 && optsHit.every((x) => x !== null)) {
    const expSrc = qObj.explanation || qObj.exp || '';
    const expHit = getCachedTranslation(expSrc, meta.code) || expSrc;
    const hintSrc = qObj.formulaHint || '';
    const hintHit = hintSrc ? (getCachedTranslation(hintSrc, meta.code) || hintSrc) : '';
    return {
      ...qObj,
      stem: stemHit,
      q: stemHit,
      opts: optsHit,
      formulaHint: hintHit,
      explanation: expHit,
      exp: expHit,
      _translatedLang: meta.code,
    };
  }
  return qObj;
}

export async function localizeQuestionAsync(qObj, code = 'id') {
  if (!qObj || typeof qObj !== 'object') return qObj;
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') return qObj;
  const apiLang = mapApiLang(meta.code);

  const stemSrc = String(qObj.stem || qObj.q || '');
  const optsSrc = Array.isArray(qObj.opts) ? qObj.opts.map((o) => String(o || '')) : [];
  const expSrc = String(qObj.explanation || qObj.exp || '');
  const hintSrc = String(qObj.formulaHint || '');

  const translated = await fetchTranslationBatch([stemSrc, ...optsSrc, expSrc, hintSrc], meta.code);
  const trStem = translated[0] || stemSrc;
  const trOpts = optsSrc.length === 5 ? translated.slice(1, 6) : optsSrc;
  const trExp = translated[1 + optsSrc.length] || expSrc;
  const trHint = translated[2 + optsSrc.length] || hintSrc;

  /* JANGAN pernah menandai _translatedLang apabila wacana utama HOTS gagal diterjemahkan (masih Indonesia mentah)! */
  const stemSucceeded = !stemSrc || shouldSkipText(stemSrc) || isTranslationValid(stemSrc, trStem, apiLang);
  const optsSucceeded = trOpts.every((trO, i) => !optsSrc[i] || shouldSkipText(optsSrc[i]) || isTranslationValid(optsSrc[i], trO, apiLang));

  return {
    ...qObj,
    stem: trStem,
    q: trStem,
    opts: trOpts,
    formulaHint: trHint,
    explanation: trExp,
    exp: trExp,
    _translatedLang: stemSucceeded && optsSucceeded ? meta.code : null,
  };
}

export function getAiLanguageInstruction(code = 'id') {
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') {
    return 'Jawab 100% menggunakan Bahasa Indonesia yang jelas, ramah, dan mudah dipahami siswa SMA.';
  }
  return `CRITICAL LANGUAGE DIRECTIVE: You MUST respond 100% in ${meta.aiName} (language code: ${meta.code}). NEVER answer in Indonesian or mix Indonesian or English words unless the target language is English. Translate all economic concepts, accounting terms, and step-by-step explanations naturally into ${meta.aiName}.`;
}
