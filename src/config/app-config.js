// Application Configuration
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;

  EK.config = {
    APP_NAME: 'EkoPuncak',
    VERSION: '1.5.9',
    STATE_VERSION: 'v3_clean_zero',

    /* Engine Level Akun 1-100: kuadratik 500 + (lv - 1) * 100 per level (Lv. 10 = 8.100 XP, Lv. 100 = 534.600 XP). */
    XP_PER_LEVEL: 500,
    MAX_LEVEL: (EK.levelEngine && EK.levelEngine.MAX_LEVEL) || 100,
    levelTitles: (EK.levelEngine && EK.levelEngine.CLIMBER_TITLES) || [
      'Pendaki Pemula',      // Lv 1-10
      'Penjelajah Lereng',   // Lv 11-25
      'Penakluk Punggungan', // Lv 26-45
      'Pendaki Tangguh',     // Lv 46-65
      'Master Puncak',       // Lv 66-89
      'Legenda Olympus',     // Lv 90-100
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

    /* Sistem 7 Kasta Liga Musiman berbasis Season XP (sumber tunggal dari season-engine.js) */
    LEAGUE_TIERS: (EK.seasonEngine && EK.seasonEngine.LEAGUE_TIERS) || [
      { id: 'bronze', slug: 'perunggu', order: 1, name: 'Liga Perunggu', label: 'Liga Perunggu', minXP: 0, maxXP: 2499, nextMinXP: 2500, nextId: 'silver', resetToId: 'bronze', resetStartXp: 0, icon: 'public/assets/ranks/rank_bronze.png', color: '#B45309', accent: '#D97706', bg: '#FEF3C7', border: '#FCD34D', shieldFill: '#D97706', shieldStroke: '#92400E', shieldInner: '#F59E0B' },
      { id: 'silver', slug: 'perak', order: 2, name: 'Liga Perak', label: 'Liga Perak', minXP: 2500, maxXP: 7499, nextMinXP: 7500, nextId: 'gold', resetToId: 'bronze', resetStartXp: 0, icon: 'public/assets/ranks/rank_silver.png', color: '#475569', accent: '#64748B', bg: '#F1F5F9', border: '#CBD5E1', shieldFill: '#94A3B8', shieldStroke: '#475569', shieldInner: '#CBD5E1' },
      { id: 'gold', slug: 'emas', order: 3, name: 'Liga Emas', label: 'Liga Emas', minXP: 7500, maxXP: 17999, nextMinXP: 18000, nextId: 'sapphire', resetToId: 'silver', resetStartXp: 2500, icon: 'public/assets/ranks/rank_gold.png', color: '#B45309', accent: '#F59E0B', bg: '#FEF3C7', border: '#FDE68A', shieldFill: '#F59E0B', shieldStroke: '#B45309', shieldInner: '#FBBF24' },
      { id: 'sapphire', slug: 'safir', order: 4, name: 'Liga Safir', label: 'Liga Safir', minXP: 18000, maxXP: 34999, nextMinXP: 35000, nextId: 'emerald', resetToId: 'silver', resetStartXp: 2500, icon: 'public/assets/ranks/rank_sapphire.png', color: '#0369A1', accent: '#0EA5E9', bg: '#E0F2FE', border: '#7DD3FC', shieldFill: '#0EA5E9', shieldStroke: '#0369A1', shieldInner: '#38BDF8' },
      { id: 'emerald', slug: 'zamrud', order: 5, name: 'Liga Zamrud', label: 'Liga Zamrud', minXP: 35000, maxXP: 59999, nextMinXP: 60000, nextId: 'diamond', resetToId: 'gold', resetStartXp: 7500, icon: 'public/assets/ranks/rank_emerald.png', color: '#047857', accent: '#10B981', bg: '#ECFDF5', border: '#6EE7B7', shieldFill: '#10B981', shieldStroke: '#047857', shieldInner: '#34D399' },
      { id: 'diamond', slug: 'berlian', order: 6, name: 'Liga Berlian', label: 'Liga Berlian', minXP: 60000, maxXP: 99999, nextMinXP: 100000, nextId: 'zenith', resetToId: 'sapphire', resetStartXp: 18000, icon: 'public/assets/ranks/rank_diamond.png', color: '#0284C7', accent: '#38BDF8', bg: '#E0F2FE', border: '#38BDF8', shieldFill: '#38BDF8', shieldStroke: '#0284C7', shieldInner: '#7DD3FC' },
      { id: 'zenith', slug: 'zenit', order: 7, name: 'Liga Zenit', label: 'Liga Zenit', minXP: 100000, maxXP: Infinity, nextMinXP: null, nextId: null, resetToId: 'emerald', resetStartXp: 35000, icon: 'public/assets/ranks/rank_zenith.png', color: '#7E22CE', accent: '#A855F7', bg: '#F3E8FF', border: '#C084FC', shieldFill: '#9333EA', shieldStroke: '#6B21A8', shieldInner: '#C084FC' },
    ],
    league: {
      name: 'Liga Pendaki Nasional',
      season: (EK.seasonEngine && EK.seasonEngine.getCurrentSeasonInfo().number) || 1,
      promotionRatio: 0.3,
      demotionRatio: 0.25,
      resetDay: 'Tanggal 1 pukul 00:00 WIB',
    },

    /* Pilihan di pendaftaran & pengaturan */
    dailyTargets: [100, 200, 300, 500],
    passingDefault: 80,
    evalFocus: [
      { id: 'sekolah', label: 'Ujian Sekolah', desc: 'Fokus materi kurikulum & PAS/PAT' },
      { id: 'utbk', label: 'TKA & Mandiri PTN', desc: 'Soal HOTS & penalaran kuantitatif' },
      { id: 'osn', label: 'OSN Ekonomi', desc: 'Analisis mendalam tingkat olimpiade' },
    ],
    tutorStyles: [
      { id: 'santai', label: 'Kakak Mentor (Santai)', greet: 'Halo! Yuk kita bedah pelan-pelan ya 😊' },
      { id: 'akademik', label: 'Dosen Akademik (Formal)', greet: 'Selamat datang. Mari kita tinjau konsepnya secara sistematis.' },
      { id: 'utbk', label: 'Coach TKA (Ringkas)', greet: 'Langsung ke inti: konsep → rumus → trik cepat.' },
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
