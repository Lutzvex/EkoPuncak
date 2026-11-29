/* =========================================================
   EkoPuncak — Application Configuration
   Gelar level, ambang XP, aturan Liga Zamrud, pilihan target,
   dan preferensi default pengguna.
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;

  EK.config = {
    APP_NAME: 'EkoPuncak',
    VERSION: '3.1.0',
    STATE_VERSION: 'v3_clean_zero',

    /* Setiap level membutuhkan 500 XP. Gelar berganti setiap 2 level. */
    XP_PER_LEVEL: 500,
    levelTitles: [
      'Pendaki Pemula',     // Lv 1–2
      'Penjelajah Lereng',  // Lv 3–4
      'Pemburu Pos',        // Lv 5–6
      'Pendaki Tangguh',    // Lv 7–8
      'Penakluk Tebing',    // Lv 9–10
      'Ranger Ekonomi',     // Lv 11–12
      'Sang Navigator',     // Lv 13–14
      'Legenda Puncak',     // Lv 15+
    ],

    /* Hadiah XP utama */
    XP_REWARDS: {
      chapterRead: 30,
      quizCorrect: 25,
      videoFinished: 40,
      tutorMessage: 10,
      posBase: 80,      // XP pos = posBase + pos × posStep
      posStep: 20,
      summit: 200,
    },

    /* Sistem 5 Kasta Liga Mingguan ala Duolingo (Berdasarkan XP Total Akun Asli) */
    LEAGUE_TIERS: [
      { id: 'bronze', order: 1, emoji: '🥉', name: 'Liga Perunggu', label: 'Liga Perunggu (Bronze)', minXP: 0, maxXP: 499, nextMinXP: 500, nextId: 'silver', color: '#B45309', accent: '#D97706', bg: '#FEF3C7', border: '#FCD34D', shieldFill: '#D97706', shieldStroke: '#92400E', shieldInner: '#F59E0B' },
      { id: 'silver', order: 2, emoji: '🥈', name: 'Liga Perak', label: 'Liga Perak (Silver)', minXP: 500, maxXP: 1499, nextMinXP: 1500, nextId: 'gold', color: '#475569', accent: '#64748B', bg: '#F1F5F9', border: '#CBD5E1', shieldFill: '#94A3B8', shieldStroke: '#475569', shieldInner: '#CBD5E1' },
      { id: 'gold', order: 3, emoji: '🥇', name: 'Liga Emas', label: 'Liga Emas (Gold)', minXP: 1500, maxXP: 2999, nextMinXP: 3000, nextId: 'sapphire', color: '#B45309', accent: '#F59E0B', bg: '#FEF3C7', border: '#FDE68A', shieldFill: '#F59E0B', shieldStroke: '#B45309', shieldInner: '#FBBF24' },
      { id: 'sapphire', order: 4, emoji: '💎', name: 'Liga Safir', label: 'Liga Safir (Sapphire)', minXP: 3000, maxXP: 4999, nextMinXP: 5000, nextId: 'emerald', color: '#0369A1', accent: '#0EA5E9', bg: '#E0F2FE', border: '#7DD3FC', shieldFill: '#0EA5E9', shieldStroke: '#0369A1', shieldInner: '#38BDF8' },
      { id: 'emerald', order: 5, emoji: '👑', name: 'Liga Zamrud', label: 'Liga Zamrud (Emerald)', minXP: 5000, maxXP: Infinity, nextMinXP: null, nextId: null, color: '#047857', accent: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', shieldFill: '#10B981', shieldStroke: '#047857', shieldInner: '#34D399' },
    ],
    league: {
      name: 'Liga Pendaki Nasional',
      season: 4,
      promotionRatio: 0.3,
      demotionRatio: 0.25,
      resetDay: 'Senin 00:00 WIB',
    },

    /* Pilihan di pendaftaran & pengaturan */
    dailyTargets: [100, 200, 300, 500],
    passingDefault: 80,
    evalFocus: [
      { id: 'sekolah', label: 'Ujian Sekolah', desc: 'Fokus materi kurikulum & PAS/PAT' },
      { id: 'utbk', label: 'UTBK-SNBT', desc: 'Soal HOTS & penalaran kuantitatif' },
      { id: 'osn', label: 'OSN Ekonomi', desc: 'Analisis mendalam tingkat olimpiade' },
    ],
    tutorStyles: [
      { id: 'santai', label: 'Kakak Mentor (Santai)', greet: 'Halo! Yuk kita bedah pelan-pelan ya 😊' },
      { id: 'akademik', label: 'Dosen Akademik (Formal)', greet: 'Selamat datang. Mari kita tinjau konsepnya secara sistematis.' },
      { id: 'utbk', label: 'Coach UTBK (Ringkas)', greet: 'Langsung ke inti: konsep → rumus → trik cepat.' },
    ],
    videoQualities: [
      { id: 'hemat', label: 'Hemat Data (480p)' },
      { id: 'hd', label: 'HD (720p)' },
      { id: 'fhd', label: 'Full HD (1080p)' },
    ],

    /* Preferensi default (Pengaturan → Gamifikasi & Suara) */
    defaultPrefs: {
      sound: true,
      mapAnim: true,
      autoStopwatch: true,
      streakFreeze: true,
      tutorStyle: 'santai',
      videoQuality: 'fhd',
      evalFocus: 'utbk',
    },
    STREAK_FREEZE_PER_WEEK: 2,
  };

  EK.appConfig = EK.config;
})();
