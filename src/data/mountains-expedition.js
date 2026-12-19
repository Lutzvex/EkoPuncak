// Konfigurasi Ekspedisi Naik Gunung (10 Level · 26 Gunung + Mars)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const STAR_THRESHOLDS = Object.freeze({
    1: 60, // 1-star lulus >= 60%
    2: 80, // 2-star >= 80%
    3: 95, // 3-star >= 95%
  });

  const EXPEDITION_LEVELS = Object.freeze([
    {
      level: 1,
      code: 'Lv. 1',
      title: 'Langkah Pertama',
      bloomLabel: 'C1–C2 Mudah',
      difficultyLabel: 'Pemula',
      accent: '#10B981',
      badgeBg: '#ECFDF5',
      questionsPerPos: 5,
      subtitle: 'Pemanasan konsep dasar ekonomi & latihan hitungan ringan.',
    },
    {
      level: 2,
      code: 'Lv. 2',
      title: 'Perbukitan Nusantara',
      bloomLabel: 'C2 Dasar',
      difficultyLabel: 'Dasar',
      accent: '#059669',
      badgeBg: '#D1FAE5',
      questionsPerPos: 5,
      subtitle: 'Menapaki puncak purba dan sabana klasik Kepulauan Indonesia.',
    },
    {
      level: 3,
      code: 'Lv. 3',
      title: 'Jalur Hutan Jawa',
      bloomLabel: 'C2–C3 Menengah Bawah',
      difficultyLabel: 'Menengah Bawah',
      accent: '#0EA5E9',
      badgeBg: '#E0F2FE',
      questionsPerPos: 5,
      subtitle: 'Penerapan rumus ekonomi & studi kasus pasar nyata.',
    },
    {
      level: 4,
      code: 'Lv. 4',
      title: 'Atap Nusantara',
      bloomLabel: 'C3 Menengah',
      difficultyLabel: 'Menengah',
      accent: '#0284C7',
      badgeBg: '#E0F2FE',
      questionsPerPos: 6,
      subtitle: 'Pendakian 4 Pos menaklukkan raksasa vulkanik Indonesia.',
    },
    {
      level: 5,
      code: 'Lv. 5',
      title: 'Ikon Asia',
      bloomLabel: 'C3–C4 Menengah Atas',
      difficultyLabel: 'Menengah Atas',
      accent: '#6366F1',
      badgeBg: '#EEF2FF',
      questionsPerPos: 6,
      subtitle: 'Analisis perbandingan kebijakan & soal seleksi perguruan tinggi.',
    },
    {
      level: 6,
      code: 'Lv. 6',
      title: 'Tebing Salju & Eropa',
      bloomLabel: 'C4 Analisis',
      difficultyLabel: 'Analisis',
      accent: '#4F46E5',
      badgeBg: '#EEF2FF',
      questionsPerPos: 6,
      subtitle: 'Uji nalar analitis di tebing es Alpen dan glasier tropis Papua.',
    },
    {
      level: 7,
      code: 'Lv. 7',
      title: 'Seven Summits Dunia',
      bloomLabel: 'C4 Analisis Mendalam',
      difficultyLabel: 'Analisis Mendalam',
      accent: '#8B5CF6',
      badgeBg: '#F5F3FF',
      questionsPerPos: 6,
      subtitle: 'Ekspedisi lintas benua berhadapan dengan soal HOTS berlapis.',
    },
    {
      level: 8,
      code: 'Lv. 8',
      title: 'Raksasa Andes & Himalaya',
      bloomLabel: 'C4–C5 HOTS Sulit',
      difficultyLabel: 'HOTS Sulit',
      accent: '#D97706',
      badgeBg: '#FEF3C7',
      questionsPerPos: 7,
      subtitle: 'Dominasi arsip TKA Ekonomi, Seleksi Mandiri PTN, SIMAK UI & kalkulasi tingkat lanjut.',
    },
    {
      level: 9,
      code: 'Lv. 9',
      title: 'Zona Kematian 8.000+ m',
      bloomLabel: 'C5 HOTS Ekstrem',
      difficultyLabel: 'HOTS Ekstrem',
      accent: '#DC2626',
      badgeBg: '#FEE2E2',
      questionsPerPos: 7,
      subtitle: '5 Pos ekstrem standar OSN-K/P dan TKA Ekonomi papan atas.',
    },
    {
      level: 10,
      code: 'Lv. 10',
      title: 'Atap Dunia',
      bloomLabel: 'C5–C6 Master',
      difficultyLabel: 'Master',
      accent: '#B45309',
      badgeBg: '#FEF3C7',
      questionsPerPos: 7,
      subtitle: '6 Pos puncak legendaris Mount Everest untuk gelar Master Ekonomi.',
    },
    {
      level: 11,
      code: 'Lv. ★',
      title: 'Puncak Rahasia',
      bloomLabel: 'C5–C6 Endless HOTS',
      difficultyLabel: 'Endless TKA/OSN',
      accent: '#E11D48',
      badgeBg: '#FFE4E6',
      questionsPerPos: 7,
      isSecret: true,
      subtitle: 'Terbuka setelah Mount Everest minimal 1★: Mode Endless HOTS TKA/OSN di Mars.',
    },
  ]);

  const MOUNTAINS = Object.freeze([
    /* Lv. 1 — Langkah Pertama */
    {
      id: 'wycheproof',
      order: 1,
      level: 1,
      name: 'Mount Wycheproof',
      country: 'Australia',
      elevationMeters: 148,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 1,
      bloomRange: 'C1–C2',
      cardImageKey: 'wycheproof',
      unlockAvatarRewardId: 'headwear_14',
      unlockAvatarRewardName: 'Bandana Petualang',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Gunung terdaftar terkecil di dunia — gerbang ekspedisi ekonomimu!',
    },

    /* Lv. 2 — Perbukitan Nusantara */
    {
      id: 'nglanggeran',
      order: 2,
      level: 2,
      name: 'Gunung Nglanggeran',
      country: 'Indonesia',
      elevationMeters: 700,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 2,
      bloomRange: 'C2',
      cardImageKey: 'nglanggeran',
      unlockAvatarRewardId: 'acc_19',
      unlockAvatarRewardName: 'Kalung Kompas',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Gunung Api Purba Yogyakarta dengan lorong batuan andesit megah.',
    },
    {
      id: 'bromo',
      order: 3,
      level: 2,
      name: 'Gunung Bromo',
      country: 'Indonesia',
      elevationMeters: 2329,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 2,
      bloomRange: 'C2',
      cardImageKey: 'bromo',
      unlockAvatarRewardId: 'headwear_05',
      unlockAvatarRewardName: 'Topi Rimba',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Lautan pasir Tengger & fajar keemasan ikonik Jawa Timur.',
    },
    {
      id: 'prau',
      order: 4,
      level: 2,
      name: 'Gunung Prau',
      country: 'Indonesia',
      elevationMeters: 2590,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 2,
      bloomRange: 'C2',
      cardImageKey: 'prau',
      unlockAvatarRewardId: 'prop_07',
      unlockAvatarRewardName: 'Termos Pendaki',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Padang bukit teletubbies & golden sunrise Dataran Tinggi Dieng.',
    },

    /* Lv. 3 — Jalur Hutan Jawa */
    {
      id: 'papandayan',
      order: 5,
      level: 3,
      name: 'Gunung Papandayan',
      country: 'Indonesia',
      elevationMeters: 2665,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 3,
      bloomRange: 'C2–C3',
      cardImageKey: 'papandayan',
      unlockAvatarRewardId: 'outfit_05',
      unlockAvatarRewardName: 'Jaket Fleece Krem',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Hutan Mati eksotis & hamparan edelweiss Tegal Alun di Garut.',
    },
    {
      id: 'gede',
      order: 6,
      level: 3,
      name: 'Gunung Gede',
      country: 'Indonesia',
      elevationMeters: 2958,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 3,
      bloomRange: 'C2–C3',
      cardImageKey: 'gede',
      unlockAvatarRewardId: 'prop_04',
      unlockAvatarRewardName: 'Trekking Poles',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Alun-alun Suryakencana & hutan hujan tropis Pangrango.',
    },
    {
      id: 'merbabu',
      order: 7,
      level: 3,
      name: 'Gunung Merbabu',
      country: 'Indonesia',
      elevationMeters: 3145,
      elevationUnit: 'mdpl',
      postCount: 3,
      difficultyTier: 3,
      bloomRange: 'C2–C3',
      cardImageKey: 'merbabu',
      unlockAvatarRewardId: 'bg_03',
      unlockAvatarRewardName: 'Latar Hutan Pinus Kabut',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Jalur sabana berbukit Suwanting & Selo menuju Puncak Kenteng Songo.',
    },

    /* Lv. 4 — Atap Nusantara */
    {
      id: 'slamet',
      order: 8,
      level: 4,
      name: 'Gunung Slamet',
      country: 'Indonesia',
      elevationMeters: 3428,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 4,
      bloomRange: 'C3',
      cardImageKey: 'slamet',
      unlockAvatarRewardId: 'outfit_01',
      unlockAvatarRewardName: 'Jaket Gunung Emerald',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Atap Jawa Tengah dengan medan terjal berbatu di atas lautan awan.',
    },
    {
      id: 'semeru',
      order: 9,
      level: 4,
      name: 'Gunung Semeru',
      country: 'Indonesia',
      elevationMeters: 3676,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 4,
      bloomRange: 'C3',
      cardImageKey: 'semeru',
      unlockAvatarRewardId: 'prop_01',
      unlockAvatarRewardName: 'Tas Carrier Gunung',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Ranu Kumbolo & tanjakan pasir abadi menuju Puncak Mahameru.',
    },
    {
      id: 'rinjani',
      order: 10,
      level: 4,
      name: 'Gunung Rinjani',
      country: 'Indonesia',
      elevationMeters: 3726,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 4,
      bloomRange: 'C3',
      cardImageKey: 'rinjani',
      unlockAvatarRewardId: 'costume_03',
      unlockAvatarRewardName: 'Batik Hoodie Zamrud',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Danau kawah Segara Anak & punggungan Letter E yang legendaris.',
    },

    /* Lv. 5 — Ikon Asia */
    {
      id: 'fuji',
      order: 11,
      level: 5,
      name: 'Gunung Fuji',
      country: 'Jepang',
      elevationMeters: 3776,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 5,
      bloomRange: 'C3–C4',
      cardImageKey: 'fuji',
      unlockAvatarRewardId: 'headwear_04',
      unlockAvatarRewardName: 'Beanie Pom-Pom',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Kerucut vulkanik simetris berbalut salju dan sakura Jepang.',
    },
    {
      id: 'kerinci',
      order: 12,
      level: 5,
      name: 'Gunung Kerinci',
      country: 'Indonesia',
      elevationMeters: 3805,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 5,
      bloomRange: 'C3–C4',
      cardImageKey: 'kerinci',
      unlockAvatarRewardId: 'costume_02',
      unlockAvatarRewardName: 'Hoodie Elang Jawa',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Gunung berapi tertinggi di Indonesia & atap Pulau Sumatra.',
    },
    {
      id: 'kinabalu',
      order: 13,
      level: 5,
      name: 'Gunung Kinabalu',
      country: 'Malaysia',
      elevationMeters: 4095,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 5,
      bloomRange: 'C3–C4',
      cardImageKey: 'kinabalu',
      unlockAvatarRewardId: 'prop_09',
      unlockAvatarRewardName: 'Bayi Elang Jawa',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Menara granit purba Low’s Peak menjulang di atas rimba Kalimantan.',
    },

    /* Lv. 6 — Tebing Salju & Eropa */
    {
      id: 'matterhorn',
      order: 14,
      level: 6,
      name: 'Matterhorn',
      country: 'Swiss/Italia',
      elevationMeters: 4478,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 6,
      bloomRange: 'C4',
      cardImageKey: 'matterhorn',
      unlockAvatarRewardId: 'acc_03',
      unlockAvatarRewardName: 'Goggles Pendaki',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Piramida batu tajam paling ikonik di Pegunungan Alpen.',
    },
    {
      id: 'mont_blanc',
      order: 15,
      level: 6,
      name: 'Mont Blanc',
      country: 'Prancis/Italia',
      elevationMeters: 4808,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 6,
      bloomRange: 'C4',
      cardImageKey: 'mont_blanc',
      unlockAvatarRewardId: 'headwear_18',
      unlockAvatarRewardName: 'Earmuff Salju',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Puncak salju tertinggi Alpen Barat dengan jalur gletser berkilau.',
    },
    {
      id: 'carstensz',
      order: 16,
      level: 6,
      name: 'Puncak Jaya / Carstensz',
      country: 'Indonesia',
      elevationMeters: 4884,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 6,
      bloomRange: 'C4',
      cardImageKey: 'carstensz',
      unlockAvatarRewardId: 'headwear_06',
      unlockAvatarRewardName: 'Helm Pendaki',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Tebing kapur vertikal & salju abadi Oseania di Tanah Papua.',
    },

    /* Lv. 7 — Seven Summits Dunia */
    {
      id: 'elbrus',
      order: 17,
      level: 7,
      name: 'Mount Elbrus',
      country: 'Rusia',
      elevationMeters: 5642,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 7,
      bloomRange: 'C4',
      cardImageKey: 'elbrus',
      unlockAvatarRewardId: 'costume_01',
      unlockAvatarRewardName: 'Parka Salju Teal',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Kubah kembar bersalju abadi tertinggi di Benua Eropa.',
    },
    {
      id: 'kilimanjaro',
      order: 18,
      level: 7,
      name: 'Mount Kilimanjaro',
      country: 'Tanzania',
      elevationMeters: 5895,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 7,
      bloomRange: 'C4',
      cardImageKey: 'kilimanjaro',
      unlockAvatarRewardId: 'bg_04',
      unlockAvatarRewardName: 'Latar Kemah Senja',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Atap Benua Afrika yang menjulang megah di atas sabana tropis.',
    },
    {
      id: 'denali',
      order: 19,
      level: 7,
      name: 'Denali',
      country: 'Alaska AS',
      elevationMeters: 6190,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 7,
      bloomRange: 'C4',
      cardImageKey: 'denali',
      unlockAvatarRewardId: 'bg_02',
      unlockAvatarRewardName: 'Latar Aurora Borealis',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Puncak paling dingin Amerika Utara di bawah cahaya Aurora.',
    },

    /* Lv. 8 — Raksasa Andes & Himalaya */
    {
      id: 'ojos_del_salado',
      order: 20,
      level: 8,
      name: 'Ojos del Salado',
      country: 'Cile/Argentina',
      elevationMeters: 6893,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 8,
      bloomRange: 'C4–C5',
      cardImageKey: 'ojos_del_salado',
      unlockAvatarRewardId: 'headwear_17',
      unlockAvatarRewardName: 'Helm Ekspedisi',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Gunung berapi aktif tertinggi di planet Bumi di Gurun Atacama.',
    },
    {
      id: 'aconcagua',
      order: 21,
      level: 8,
      name: 'Aconcagua',
      country: 'Argentina',
      elevationMeters: 6961,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 8,
      bloomRange: 'C4–C5',
      cardImageKey: 'aconcagua',
      unlockAvatarRewardId: 'costume_07',
      unlockAvatarRewardName: 'Parka Salju Merah',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Penjaga Batu Andes — puncak tertinggi di luar Benua Asia.',
    },
    {
      id: 'annapurna',
      order: 22,
      level: 8,
      name: 'Annapurna I',
      country: 'Nepal',
      elevationMeters: 8091,
      elevationUnit: 'mdpl',
      postCount: 4,
      difficultyTier: 8,
      bloomRange: 'C4–C5',
      cardImageKey: 'annapurna',
      unlockAvatarRewardId: 'prop_03',
      unlockAvatarRewardName: 'Bendera Puncak',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Gerbang pertama jajaran 8.000 meter Himalaya yang penuh tantangan.',
    },

    /* Lv. 9 — Zona Kematian 8.000+ m */
    {
      id: 'makalu',
      order: 23,
      level: 9,
      name: 'Makalu',
      country: 'Nepal/Tiongkok',
      elevationMeters: 8485,
      elevationUnit: 'mdpl',
      postCount: 5,
      difficultyTier: 9,
      bloomRange: 'C5',
      cardImageKey: 'makalu',
      unlockAvatarRewardId: 'bg_01',
      unlockAvatarRewardName: 'Latar Puncak Salju Fajar',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Piramida empat sisi raksasa tertinggi kelima di dunia.',
    },
    {
      id: 'lhotse',
      order: 24,
      level: 9,
      name: 'Lhotse',
      country: 'Nepal/Tiongkok',
      elevationMeters: 8516,
      elevationUnit: 'mdpl',
      postCount: 5,
      difficultyTier: 9,
      bloomRange: 'C5',
      cardImageKey: 'lhotse',
      unlockAvatarRewardId: 'frame_emerald',
      unlockAvatarRewardName: 'Bingkai Liga Zamrud',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Dinding es curam South Col — tetangga langsung Everest.',
    },
    {
      id: 'k2',
      order: 25,
      level: 9,
      name: 'K2',
      country: 'Pakistan/Tiongkok',
      elevationMeters: 8611,
      elevationUnit: 'mdpl',
      postCount: 5,
      difficultyTier: 9,
      bloomRange: 'C5',
      cardImageKey: 'k2',
      unlockAvatarRewardId: 'costume_06',
      unlockAvatarRewardName: 'Ksatria Mahkota Zamrud',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Savage Mountain di Karakoram — ujian analisis ekonomi paling tajam.',
    },

    /* Lv. 10 — Atap Dunia */
    {
      id: 'everest',
      order: 26,
      level: 10,
      name: 'Mount Everest',
      country: 'Nepal/Tiongkok',
      elevationMeters: 8848,
      elevationUnit: 'mdpl',
      postCount: 6,
      difficultyTier: 10,
      bloomRange: 'C5–C6',
      cardImageKey: 'everest',
      unlockAvatarRewardId: 'frame_gold',
      unlockAvatarRewardName: 'Bingkai Liga Emas',
      starThresholds: STAR_THRESHOLDS,
      tagline: 'Atap Dunia 8.848 mdpl — 6 Pos puncak pembuktian Master Ekonomi!',
    },

    // Secret Lv — Puncak Rahasia
    {
      id: 'olympus_mons',
      order: 27,
      level: 11,
      name: 'Olympus Mons',
      country: 'Mars',
      elevationMeters: 21900,
      elevationUnit: 'm',
      postCount: 7,
      difficultyTier: 10,
      bloomRange: 'C5–C6 Endless',
      cardImageKey: 'olympus_mons',
      unlockAvatarRewardId: 'costume_04',
      unlockAvatarRewardName: 'Astronot Puncak',
      starThresholds: STAR_THRESHOLDS,
      isSecret: true,
      isEndless: true,
      tagline: 'Mode Endless HOTS TKA/OSN di gunung tertinggi di Tata Surya (21.900 m)!',
    },
  ]);

  const MOUNTAIN_BY_ID = Object.freeze(
    MOUNTAINS.reduce((acc, m) => {
      acc[m.id] = m;
      return acc;
    }, {})
  );

  const LEVEL_BY_NUM = Object.freeze(
    EXPEDITION_LEVELS.reduce((acc, lv) => {
      acc[lv.level] = lv;
      return acc;
    }, {})
  );

  function calcStars(accuracyPct) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(accuracyPct) || 0)));
    if (pct >= STAR_THRESHOLDS[3]) return 3;
    if (pct >= STAR_THRESHOLDS[2]) return 2;
    if (pct >= STAR_THRESHOLDS[1]) return 1;
    return 0;
  }

  function getMountainEntry(progressMap, mountainId) {
    const safe = progressMap && typeof progressMap === 'object' ? progressMap : {};
    const m = safe.mountains && typeof safe.mountains === 'object' ? safe.mountains[mountainId] : safe[mountainId];
    if (!m || typeof m !== 'object') {
      return {
        completedPos: 0,
        posStars: {},
        posAccuracy: {},
        stars: 0,
        conqueredAt: null,
        bestTimeMs: null,
        endlessWave: 0,
        rewardClaimed: false,
        chapters: {},
      };
    }
    return {
      completedPos: Math.max(0, Number(m.completedPos) || 0),
      posStars: m.posStars && typeof m.posStars === 'object' ? m.posStars : {},
      posAccuracy: m.posAccuracy && typeof m.posAccuracy === 'object' ? m.posAccuracy : {},
      stars: Math.max(0, Math.min(3, Number(m.stars) || 0)),
      conqueredAt: m.conqueredAt || null,
      bestTimeMs: m.bestTimeMs ? Number(m.bestTimeMs) : null,
      endlessWave: Math.max(0, Number(m.endlessWave) || 0),
      rewardClaimed: Boolean(m.rewardClaimed),
      chapters: m.chapters && typeof m.chapters === 'object' ? m.chapters : {},
    };
  }

  function isMountainUnlocked(mountainId, progressMap) {
    const mtn = MOUNTAIN_BY_ID[mountainId];
    if (!mtn) return false;
    if (mtn.order <= 1) return true;
    if (mtn.isSecret || mtn.id === 'olympus_mons') {
      const ev = getMountainEntry(progressMap, 'everest');
      return ev.stars >= 1;
    }
    const prev = MOUNTAINS.find((x) => x.order === mtn.order - 1);
    if (!prev) return true;
    const prevEntry = getMountainEntry(progressMap, prev.id);
    return prevEntry.stars >= 1;
  }

  function formatElevation(mtn) {
    if (!mtn) return '';
    if (window.EK && window.EK.i18n && typeof window.EK.i18n.localizeElevation === 'function') {
      return window.EK.i18n.localizeElevation(mtn.elevationMeters, mtn.elevationUnit || 'mdpl');
    }
    const num = Number(mtn.elevationMeters || 0).toLocaleString('id-ID');
    return `${num} ${mtn.elevationUnit || 'mdpl'}`;
  }

  function buildPosNodes(mountain) {
    const mtn = typeof mountain === 'string' ? MOUNTAIN_BY_ID[mountain] : mountain;
    if (!mtn) return [];
    const total = Math.max(3, Number(mtn.postCount) || 3);
    const t = (k, p) => (window.EK && typeof window.EK.t === 'function' ? window.EK.t(k, p) : k);
    const mtnName = window.EK && window.EK.i18n && typeof window.EK.i18n.localizeMountainName === 'function'
      ? window.EK.i18n.localizeMountainName(mtn)
      : mtn.name;
    const baseRaw = t('mtn.basecampLabel');
    const baseLabel = baseRaw && baseRaw !== 'mtn.basecampLabel' ? baseRaw : 'Basecamp';
    const summitRaw = t('mtn.summitNodeLabel');
    const summitWord = summitRaw && summitRaw !== 'mtn.summitNodeLabel' ? summitRaw : 'Puncak';
    const nodes = [
      {
        index: 0,
        type: 'basecamp',
        label: baseLabel,
        title: `${baseLabel} ${mtnName}`,
        elevation: Math.max(0, Math.round(mtn.elevationMeters * 0.25)),
        iconKey: 'icon_basecamp',
      },
    ];
    for (let i = 1; i <= total; i += 1) {
      const isSummit = i === total;
      const frac = 0.25 + (0.75 * i) / total;
      const posRaw = t('mtn.posNodeLabel', { pos: i });
      const posLabel = posRaw && posRaw !== 'mtn.posNodeLabel' ? posRaw : `Pos ${i}`;
      nodes.push({
        index: i,
        type: isSummit ? 'summit' : 'checkpoint',
        label: isSummit ? (mtn.isEndless ? `${summitWord} Endless` : `${summitWord} ${mtnName}`) : posLabel,
        title: isSummit
          ? (mtn.isEndless ? `${summitWord} Endless ${mtnName}` : `${summitWord} ${mtnName} (${formatElevation(mtn)})`)
          : `${posLabel} · ${mtnName}`,
        elevation: isSummit ? mtn.elevationMeters : Math.round(mtn.elevationMeters * frac),
        iconKey: isSummit ? 'icon_flag' : 'icon_checkpoint',
      });
    }
    return nodes;
  }

  function getQuestionsCountForMountain(mountain) {
    const mtn = typeof mountain === 'string' ? MOUNTAIN_BY_ID[mountain] : mountain;
    if (!mtn) return 5;
    const lv = LEVEL_BY_NUM[mtn.level];
    return (lv && lv.questionsPerPos) || (mtn.difficultyTier <= 3 ? 5 : mtn.difficultyTier <= 7 ? 6 : 7);
  }

  function summarizeExpedition(progressMap) {
    let conqueredCount = 0;
    let totalStars = 0;
    let maxElevation = 0;
    let unlockedRewards = [];
    const earthTotal = MOUNTAINS.filter((m) => !m.isSecret).length;

    MOUNTAINS.forEach((m) => {
      const e = getMountainEntry(progressMap, m.id);
      if (e.stars >= 1) {
        conqueredCount += 1;
        totalStars += e.stars;
        if (!m.isSecret && m.elevationMeters > maxElevation) maxElevation = m.elevationMeters;
        if (m.unlockAvatarRewardId) unlockedRewards.push(m.unlockAvatarRewardId);
      }
    });

    const explicitRewards = Array.isArray(progressMap && progressMap.unlockedRewards)
      ? progressMap.unlockedRewards
      : [];
    unlockedRewards = Array.from(new Set([...explicitRewards, ...unlockedRewards]));

    return {
      conqueredCount,
      earthTotal,
      totalMountains: MOUNTAINS.length,
      totalStars,
      maxStars: MOUNTAINS.length * 3,
      maxElevation,
      olympusUnlocked: isMountainUnlocked('olympus_mons', progressMap),
      unlockedRewards,
    };
  }

  const TOTAL_MOUNTAINS = MOUNTAINS.length;

  window.EK.mountainsExpedition = Object.freeze({
    STAR_THRESHOLDS,
    EXPEDITION_LEVELS,
    MOUNTAINS,
    TOTAL_MOUNTAINS,
    MOUNTAIN_BY_ID,
    LEVEL_BY_NUM,
    calcStars,
    getMountainEntry,
    isMountainUnlocked,
    formatElevation,
    buildPosNodes,
    getQuestionsCountForMountain,
    summarizeExpedition,
  });
})();
