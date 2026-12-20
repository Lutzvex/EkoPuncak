// Konfigurasi Ekspedisi Naik Gunung (20 Level + 1 Rahasia, 57 Gunung, 365 Pos)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const STAR_THRESHOLDS = Object.freeze({"1":60,"2":80,"3":95});

  const EXPEDITION_LEVELS = Object.freeze([
    {
      "level": 1,
      "code": "Lv. 1",
      "title": "Langkah Pertama",
      "bloomLabel": "C1-C2 Mudah",
      "difficultyLabel": "Pemula",
      "accent": "#10B981",
      "badgeBg": "#ECFDF5",
      "postCount": 4,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Pemanasan konsep dasar ilmu ekonomi dan latihan hitungan ringan."
    },
    {
      "level": 2,
      "code": "Lv. 2",
      "title": "Bukit & Danau Nusantara",
      "bloomLabel": "C2 Dasar",
      "difficultyLabel": "Dasar",
      "accent": "#059669",
      "badgeBg": "#D1FAE5",
      "postCount": 4,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Menapaki gunung purba, danau tiga warna, dan punggungan sabana Nusantara."
    },
    {
      "level": 3,
      "code": "Lv. 3",
      "title": "Kaldera & Hutan Pasundan",
      "bloomLabel": "C2 Dasar",
      "difficultyLabel": "Dasar",
      "accent": "#0D9488",
      "badgeBg": "#CCFBF1",
      "postCount": 4,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Membaca pola pasar dari kawah Pasundan hingga lautan pasir Tengger."
    },
    {
      "level": 4,
      "code": "Lv. 4",
      "title": "Kawah & Sabana Jawa",
      "bloomLabel": "C2-C3 Menengah Bawah",
      "difficultyLabel": "Menengah Bawah",
      "accent": "#0891B2",
      "badgeBg": "#CFFAFE",
      "postCount": 5,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Pendakian 5 Pos melatih penerapan rumus ekonomi pada kasus nyata."
    },
    {
      "level": 5,
      "code": "Lv. 5",
      "title": "Jalur Vulkanik Jawa",
      "bloomLabel": "C2-C3 Menengah Bawah",
      "difficultyLabel": "Menengah Bawah",
      "accent": "#0EA5E9",
      "badgeBg": "#E0F2FE",
      "postCount": 5,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Menaklukkan jalur hutan hujan dan kerucut vulkanik aktif Pulau Jawa."
    },
    {
      "level": 6,
      "code": "Lv. 6",
      "title": "Atap Barat & Bali",
      "bloomLabel": "C3 Menengah",
      "difficultyLabel": "Menengah",
      "accent": "#0284C7",
      "badgeBg": "#E0F2FE",
      "postCount": 5,
      "questionsPerPos": 5,
      "maxOxygen": 4,
      "subtitle": "Uji ketelitian kurva dan akuntansi dari Bali hingga atap Jawa Barat."
    },
    {
      "level": 7,
      "code": "Lv. 7",
      "title": "Tiga Puncak Jawa Tengah",
      "bloomLabel": "C3 Menengah",
      "difficultyLabel": "Menengah",
      "accent": "#2563EB",
      "badgeBg": "#DBEAFE",
      "postCount": 5,
      "questionsPerPos": 6,
      "maxOxygen": 4,
      "subtitle": "Naik ke 6 soal per Pos melintasi Sindoro, Lawu, dan Sumbing."
    },
    {
      "level": 8,
      "code": "Lv. 8",
      "title": "Atap Nusantara",
      "bloomLabel": "C3 Menengah",
      "difficultyLabel": "Menengah",
      "accent": "#1D4ED8",
      "badgeBg": "#DBEAFE",
      "postCount": 6,
      "questionsPerPos": 6,
      "maxOxygen": 4,
      "subtitle": "Ekspedisi 6 Pos menuju puncak tertinggi Jawa dan Sulawesi."
    },
    {
      "level": 9,
      "code": "Lv. 9",
      "title": "Ikon Nusantara & Jepang",
      "bloomLabel": "C3-C4 Menengah Atas",
      "difficultyLabel": "Menengah Atas",
      "accent": "#4F46E5",
      "badgeBg": "#EEF2FF",
      "postCount": 6,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Tabung oksigen turun menjadi 3: analisis kebijakan lintas wilayah Asia."
    },
    {
      "level": 10,
      "code": "Lv. 10",
      "title": "Puncak Asia & Pasifik",
      "bloomLabel": "C3-C4 Menengah Atas",
      "difficultyLabel": "Menengah Atas",
      "accent": "#6366F1",
      "badgeBg": "#EEF2FF",
      "postCount": 6,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Menjelajah puncak granit Kalimantan, Taiwan, hingga kepulauan Pasifik."
    },
    {
      "level": 11,
      "code": "Lv. 11",
      "title": "Tebing Salju & Alpen",
      "bloomLabel": "C4 Analisis",
      "difficultyLabel": "Analisis",
      "accent": "#7C3AED",
      "badgeBg": "#F5F3FF",
      "postCount": 6,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Membedah data kuantitatif C4 di tebing salju Amerika dan Alpen."
    },
    {
      "level": 12,
      "code": "Lv. 12",
      "title": "Puncak Gletser Dunia",
      "bloomLabel": "C4 Analisis",
      "difficultyLabel": "Analisis",
      "accent": "#8B5CF6",
      "badgeBg": "#F5F3FF",
      "postCount": 7,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Tujuh Pos berantai melintasi gletser Alpen, Papua, dan Antarktika."
    },
    {
      "level": 13,
      "code": "Lv. 13",
      "title": "Kaukasus & Sabana Afrika",
      "bloomLabel": "C4 Analisis",
      "difficultyLabel": "Analisis",
      "accent": "#9333EA",
      "badgeBg": "#FAF5FF",
      "postCount": 7,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Menghubungkan kebijakan makro, perpajakan, dan neraca pembayaran global."
    },
    {
      "level": 14,
      "code": "Lv. 14",
      "title": "Seven Summits Dunia",
      "bloomLabel": "C4 Analisis Mendalam",
      "difficultyLabel": "Analisis Mendalam",
      "accent": "#A21CAF",
      "badgeBg": "#FDF4FF",
      "postCount": 7,
      "questionsPerPos": 6,
      "maxOxygen": 3,
      "subtitle": "Ekspedisi lintas benua menghadapi studi kasus HOTS berlapis."
    },
    {
      "level": 15,
      "code": "Lv. 15",
      "title": "Kutub Utara & Ekuator",
      "bloomLabel": "C4-C5 HOTS Sulit",
      "difficultyLabel": "HOTS Sulit",
      "accent": "#C2410C",
      "badgeBg": "#FFEDD5",
      "postCount": 7,
      "questionsPerPos": 7,
      "maxOxygen": 3,
      "subtitle": "Tujuh soal per Pos di udara dingin Alaska dan jajaran puncak Andes."
    },
    {
      "level": 16,
      "code": "Lv. 16",
      "title": "Raksasa Andes & Pamir",
      "bloomLabel": "C4-C5 HOTS Sulit",
      "difficultyLabel": "HOTS Sulit",
      "accent": "#D97706",
      "badgeBg": "#FEF3C7",
      "postCount": 8,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "subtitle": "Hanya 2 tabung oksigen per Pos pada rute 8 Pos di atas 6.800 mdpl."
    },
    {
      "level": 17,
      "code": "Lv. 17",
      "title": "Gerbang Himalaya 8.000 m",
      "bloomLabel": "C5 HOTS Ekstrem",
      "difficultyLabel": "HOTS Ekstrem",
      "accent": "#EA580C",
      "badgeBg": "#FFEDD5",
      "postCount": 8,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "subtitle": "Gerbang zona 8.000 meter dengan arsip OSN-K dan TKA Ekonomi tingkat lanjut."
    },
    {
      "level": 18,
      "code": "Lv. 18",
      "title": "Delapan Ribu Meter",
      "bloomLabel": "C5 HOTS Ekstrem",
      "difficultyLabel": "HOTS Ekstrem",
      "accent": "#DC2626",
      "badgeBg": "#FEE2E2",
      "postCount": 8,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "subtitle": "Tiga puncak delapan ribu meter dengan soal OSN-P dan seleksi PTN ketat."
    },
    {
      "level": 19,
      "code": "Lv. 19",
      "title": "Zona Kematian 8.400+ m",
      "bloomLabel": "C5 HOTS Ekstrem",
      "difficultyLabel": "HOTS Ekstrem",
      "accent": "#B91C1C",
      "badgeBg": "#FEE2E2",
      "postCount": 9,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "subtitle": "Sembilan Pos berantai di Makalu, Lhotse, dan K2 untuk ujian ketahanan HOTS."
    },
    {
      "level": 20,
      "code": "Lv. 20",
      "title": "Atap Dunia",
      "bloomLabel": "C5-C6 Master",
      "difficultyLabel": "Master",
      "accent": "#B45309",
      "badgeBg": "#FEF3C7",
      "postCount": 10,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "subtitle": "Sepuluh Pos puncak Mount Everest (8.849 m) menuju gelar Master Ekonomi."
    },
    {
      "level": 21,
      "code": "Lv. ★",
      "title": "Puncak Rahasia",
      "bloomLabel": "C6 Endless HOTS",
      "difficultyLabel": "Endless TKA/OSN",
      "accent": "#E11D48",
      "badgeBg": "#FFE4E6",
      "postCount": 12,
      "questionsPerPos": 7,
      "maxOxygen": 2,
      "isSecret": true,
      "subtitle": "Terbuka setelah Mount Everest minimal 1★: 12 Pos HOTS TKA/OSN di Planet Mars."
    }
  ]);

  // Tabel EXP terkalibrasi v1.5.9 (20 Level + Lv. ★ Olympus Mons):
  // Total 1x menamatkan penuh 57 gunung / 365 pos = 154.330 XP (2★), rentang 1★-3★ = 147.950-160.710 XP (Lv. 51-53).
  const MOUNTAIN_LEVEL_XP_TABLE = Object.freeze({
    1:  Object.freeze({ concept: 10, practice: 15, applied: 15, chest: 10, review: 10, match: 10, bossBase: 20,  starBonus: 5,  summitXp: 100 }),
    2:  Object.freeze({ concept: 10, practice: 15, applied: 20, chest: 10, review: 10, match: 10, bossBase: 25,  starBonus: 5,  summitXp: 130 }),
    3:  Object.freeze({ concept: 10, practice: 15, applied: 20, chest: 15, review: 15, match: 15, bossBase: 30,  starBonus: 5,  summitXp: 160 }),
    4:  Object.freeze({ concept: 10, practice: 20, applied: 20, chest: 15, review: 15, match: 15, bossBase: 35,  starBonus: 10, summitXp: 200 }),
    5:  Object.freeze({ concept: 15, practice: 20, applied: 25, chest: 15, review: 15, match: 15, bossBase: 40,  starBonus: 10, summitXp: 240 }),
    6:  Object.freeze({ concept: 15, practice: 25, applied: 25, chest: 20, review: 20, match: 20, bossBase: 45,  starBonus: 10, summitXp: 280 }),
    7:  Object.freeze({ concept: 15, practice: 25, applied: 30, chest: 20, review: 20, match: 20, bossBase: 50,  starBonus: 10, summitXp: 320 }),
    8:  Object.freeze({ concept: 15, practice: 30, applied: 30, chest: 25, review: 25, match: 25, bossBase: 55,  starBonus: 10, summitXp: 370 }),
    9:  Object.freeze({ concept: 20, practice: 30, applied: 35, chest: 25, review: 25, match: 25, bossBase: 60,  starBonus: 15, summitXp: 420 }),
    10: Object.freeze({ concept: 20, practice: 35, applied: 40, chest: 30, review: 25, match: 25, bossBase: 65,  starBonus: 15, summitXp: 470 }),
    11: Object.freeze({ concept: 20, practice: 35, applied: 40, chest: 30, review: 30, match: 30, bossBase: 75,  starBonus: 15, summitXp: 530 }),
    12: Object.freeze({ concept: 20, practice: 40, applied: 45, chest: 35, review: 30, match: 30, bossBase: 80,  starBonus: 15, summitXp: 590 }),
    13: Object.freeze({ concept: 25, practice: 40, applied: 45, chest: 35, review: 35, match: 35, bossBase: 85,  starBonus: 20, summitXp: 650 }),
    14: Object.freeze({ concept: 25, practice: 40, applied: 50, chest: 40, review: 35, match: 35, bossBase: 95,  starBonus: 20, summitXp: 720 }),
    15: Object.freeze({ concept: 25, practice: 45, applied: 55, chest: 40, review: 40, match: 40, bossBase: 100, starBonus: 20, summitXp: 790 }),
    16: Object.freeze({ concept: 30, practice: 45, applied: 55, chest: 45, review: 40, match: 40, bossBase: 110, starBonus: 20, summitXp: 870 }),
    17: Object.freeze({ concept: 30, practice: 50, applied: 60, chest: 45, review: 45, match: 45, bossBase: 115, starBonus: 25, summitXp: 960 }),
    18: Object.freeze({ concept: 30, practice: 55, applied: 65, chest: 50, review: 45, match: 45, bossBase: 125, starBonus: 25, summitXp: 1080 }),
    19: Object.freeze({ concept: 35, practice: 55, applied: 70, chest: 55, review: 50, match: 50, bossBase: 135, starBonus: 25, summitXp: 1250 }),
    20: Object.freeze({ concept: 40, practice: 65, applied: 80, chest: 60, review: 55, match: 55, bossBase: 155, starBonus: 30, summitXp: 1600 }),
    21: Object.freeze({ concept: 45, practice: 75, applied: 90, chest: 70, review: 65, match: 65, bossBase: 180, starBonus: 35, summitXp: 2200 }),
  });

  function resolveMountainLevelNumber(mountainOrLevel) {
    if (typeof mountainOrLevel === 'number' && Number.isFinite(mountainOrLevel)) {
      return Math.max(1, Math.min(21, Math.floor(mountainOrLevel)));
    }
    if (mountainOrLevel && typeof mountainOrLevel === 'object') {
      const lv = Number(mountainOrLevel.level) || (mountainOrLevel.isSecret || mountainOrLevel.id === 'olympus_mons' ? 21 : 1);
      return Math.max(1, Math.min(21, Math.floor(lv)));
    }
    if (typeof mountainOrLevel === 'string' && typeof MOUNTAIN_BY_ID === 'object' && MOUNTAIN_BY_ID[mountainOrLevel]) {
      return Math.max(1, Math.min(21, Math.floor(Number(MOUNTAIN_BY_ID[mountainOrLevel].level) || 1)));
    }
    return 1;
  }

  function getMountainXpConfig(mountainOrLevel) {
    const lv = resolveMountainLevelNumber(mountainOrLevel);
    const row = MOUNTAIN_LEVEL_XP_TABLE[lv] || MOUNTAIN_LEVEL_XP_TABLE[1];
    const basePosXp = row.concept + row.practice + row.applied + row.chest + row.review + row.match + row.bossBase;
    const posXp = basePosXp + row.starBonus * 2;
    const bossXp = row.bossBase + row.starBonus * 2;
    const jumpTestXp = Math.max(40, Math.round((posXp * 0.6) / 5) * 5);
    return {
      level: lv,
      concept: row.concept,
      practice: row.practice,
      applied: row.applied,
      chest: row.chest,
      review: row.review,
      match: row.match,
      bossBase: row.bossBase,
      starBonus: row.starBonus,
      bossXp,
      posXp,
      jumpTestXp,
      summitXp: row.summitXp,
    };
  }

  function calculateMountainPosXp(mountainOrLevel, posStars = 2, { conqueredNow = false } = {}) {
    const cfg = getMountainXpConfig(mountainOrLevel);
    const stars = Math.max(1, Math.min(3, Math.round(Number(posStars) || 1)));
    return cfg.bossBase + stars * cfg.starBonus + (conqueredNow ? cfg.summitXp : 0);
  }

  function calculateMountainStepXp(
    mountainOrLevel,
    stepType = 'boss',
    { earnedStars = 2, alreadyDoneStep = false, alreadyClaimedChest = false, conqueredNow = false } = {}
  ) {
    const cfg = getMountainXpConfig(mountainOrLevel);
    const st = String(stepType || 'boss').trim().toLowerCase();
    if (st === 'jump_test' || st === 'jumptest') {
      return cfg.jumpTestXp + (conqueredNow ? cfg.summitXp : 0);
    }
    if (st === 'boss') {
      return calculateMountainPosXp(cfg.level, earnedStars, { conqueredNow });
    }
    if (st === 'chest') {
      return alreadyClaimedChest ? 0 : cfg.chest;
    }
    const baseStepXp =
      st === 'concept' ? cfg.concept
      : st === 'practice' ? cfg.practice
      : st === 'applied' ? cfg.applied
      : st === 'review' ? cfg.review
      : cfg.match;
    return alreadyDoneStep ? Math.round(baseStepXp * 0.4) : baseStepXp;
  }

  const RAW_MOUNTAINS = [
    {
      "id": "wycheproof",
      "order": 1,
      "level": 1,
      "name": "Mount Wycheproof",
      "country": "Australia",
      "elevationMeters": 148,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 1,
      "bloomRange": "C1-C2",
      "cardImageKey": "wycheproof",
      "unlockAvatarRewardId": "headwear_14",
      "unlockAvatarRewardName": "Bandana Petualang",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung terdaftar terkecil di dunia sebagai gerbang awal ekspedisi ekonomimu.",
      "posts": [
        {
          "index": 1,
          "name": "Gerbang Kota Wycheproof",
          "elevationMeters": 65,
          "xpReward": 85
        },
        {
          "index": 2,
          "name": "Lereng Granit Selatan",
          "elevationMeters": 93,
          "xpReward": 95
        },
        {
          "index": 3,
          "name": "Batu Pandang Victoria",
          "elevationMeters": 120,
          "xpReward": 105
        },
        {
          "index": 4,
          "name": "Puncak Mount Wycheproof",
          "elevationMeters": 148,
          "xpReward": 155
        }
      ]
    },
    {
      "id": "nglanggeran",
      "order": 2,
      "level": 2,
      "name": "Gunung Nglanggeran",
      "country": "Indonesia",
      "elevationMeters": 700,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 1,
      "bloomRange": "C2",
      "cardImageKey": "nglanggeran",
      "unlockAvatarRewardId": "acc_19",
      "unlockAvatarRewardName": "Kalung Kompas",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung Api Purba Yogyakarta dengan lorong batuan andesit dan desa wisata.",
      "posts": [
        {
          "index": 1,
          "name": "Pendopo Kalisong",
          "elevationMeters": 306,
          "xpReward": 85
        },
        {
          "index": 2,
          "name": "Song Gudel",
          "elevationMeters": 438,
          "xpReward": 95
        },
        {
          "index": 3,
          "name": "Lorong Sumpitan",
          "elevationMeters": 569,
          "xpReward": 105
        },
        {
          "index": 4,
          "name": "Puncak Gedhe Nglanggeran",
          "elevationMeters": 700,
          "xpReward": 155
        }
      ]
    },
    {
      "id": "kelimutu",
      "order": 3,
      "level": 2,
      "name": "Gunung Kelimutu",
      "country": "Indonesia",
      "elevationMeters": 1639,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 1,
      "bloomRange": "C2",
      "cardImageKey": "kelimutu",
      "unlockAvatarRewardId": "headwear_13",
      "unlockAvatarRewardName": "Topi Trucker",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Tiga danau kawah berwarna kontras di Flores yang berubah warna secara alami.",
      "posts": [
        {
          "index": 1,
          "name": "Gerbang Moni",
          "elevationMeters": 717,
          "xpReward": 85
        },
        {
          "index": 2,
          "name": "Jalur Hutan Cemara",
          "elevationMeters": 1025,
          "xpReward": 95
        },
        {
          "index": 3,
          "name": "Balkon Tiwu Ata Mbupu",
          "elevationMeters": 1332,
          "xpReward": 105
        },
        {
          "index": 4,
          "name": "Puncak Kelimutu",
          "elevationMeters": 1639,
          "xpReward": 155
        }
      ]
    },
    {
      "id": "andong",
      "order": 4,
      "level": 2,
      "name": "Gunung Andong",
      "country": "Indonesia",
      "elevationMeters": 1726,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 1,
      "bloomRange": "C2",
      "cardImageKey": "andong",
      "unlockAvatarRewardId": "outfit_14",
      "unlockAvatarRewardName": "Kemeja Flanel",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Punggungan hijau menyerupai punuk sapi di Magelang dengan panorama gunung Jawa Tengah.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Sawit",
          "elevationMeters": 756,
          "xpReward": 85
        },
        {
          "index": 2,
          "name": "Pos 1 Hutan Pinus",
          "elevationMeters": 1079,
          "xpReward": 95
        },
        {
          "index": 3,
          "name": "Mata Air Watu Pocong",
          "elevationMeters": 1403,
          "xpReward": 105
        },
        {
          "index": 4,
          "name": "Puncak Alap-Alap Andong",
          "elevationMeters": 1726,
          "xpReward": 155
        }
      ]
    },
    {
      "id": "tangkuban_perahu",
      "order": 5,
      "level": 3,
      "name": "Gunung Tangkuban Perahu",
      "country": "Indonesia",
      "elevationMeters": 2084,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 2,
      "bloomRange": "C2",
      "cardImageKey": "tangkuban_perahu",
      "unlockAvatarRewardId": "acc_20",
      "unlockAvatarRewardName": "Lanyard Pelajar",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kawah Ratu legendaris di utara Bandung dengan dinding kaldera berlapis belerang.",
      "posts": [
        {
          "index": 1,
          "name": "Gerbang Cikole",
          "elevationMeters": 912,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Jalur Kawah Domas",
          "elevationMeters": 1303,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Tepi Kawah Upas",
          "elevationMeters": 1693,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Bibir Kawah Ratu",
          "elevationMeters": 2084,
          "xpReward": 170
        }
      ]
    },
    {
      "id": "salak",
      "order": 6,
      "level": 3,
      "name": "Gunung Salak",
      "country": "Indonesia",
      "elevationMeters": 2211,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 2,
      "bloomRange": "C2",
      "cardImageKey": "salak",
      "unlockAvatarRewardId": "headwear_09",
      "unlockAvatarRewardName": "Headphone Emerald",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Hutan hujan berkabut tebal di Bogor dan Sukabumi dengan lembah curam penuh lumut.",
      "posts": [
        {
          "index": 1,
          "name": "Pos Cidahu",
          "elevationMeters": 968,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Kawah Ratu Salak",
          "elevationMeters": 1382,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Bajuri Camp",
          "elevationMeters": 1797,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Puncak Manik Salak",
          "elevationMeters": 2211,
          "xpReward": 170
        }
      ]
    },
    {
      "id": "bromo",
      "order": 7,
      "level": 3,
      "name": "Gunung Bromo",
      "country": "Indonesia",
      "elevationMeters": 2329,
      "elevationUnit": "mdpl",
      "postCount": 4,
      "difficultyTier": 2,
      "bloomRange": "C2",
      "cardImageKey": "bromo",
      "unlockAvatarRewardId": "headwear_05",
      "unlockAvatarRewardName": "Topi Rimba",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Lautan pasir Tengger dan fajar keemasan paling dikenal di Jawa Timur.",
      "posts": [
        {
          "index": 1,
          "name": "Cemoro Lawang",
          "elevationMeters": 1019,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Lautan Pasir Tengger",
          "elevationMeters": 1456,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Pura Luhur Poten",
          "elevationMeters": 1892,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Bibir Kawah Bromo",
          "elevationMeters": 2329,
          "xpReward": 170
        }
      ]
    },
    {
      "id": "ijen",
      "order": 8,
      "level": 4,
      "name": "Gunung Ijen",
      "country": "Indonesia",
      "elevationMeters": 2386,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 2,
      "bloomRange": "C2-C3",
      "cardImageKey": "ijen",
      "unlockAvatarRewardId": "acc_04",
      "unlockAvatarRewardName": "Sunglasses Emerald",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kawah asam biru toska di Banyuwangi yang terkenal dengan fenomena api biru.",
      "posts": [
        {
          "index": 1,
          "name": "Paltuding Basecamp",
          "elevationMeters": 955,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Pos Bundar",
          "elevationMeters": 1313,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Pos Penimbangan Belerang",
          "elevationMeters": 1670,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Bibir Kawah Ijen",
          "elevationMeters": 2028,
          "xpReward": 130
        },
        {
          "index": 5,
          "name": "Puncak Kawah Ijen",
          "elevationMeters": 2386,
          "xpReward": 180
        }
      ]
    },
    {
      "id": "prau",
      "order": 9,
      "level": 4,
      "name": "Gunung Prau",
      "country": "Indonesia",
      "elevationMeters": 2565,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 2,
      "bloomRange": "C2-C3",
      "cardImageKey": "prau",
      "unlockAvatarRewardId": "prop_07",
      "unlockAvatarRewardName": "Termos Pendaki",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Padang bukit sabana dan golden sunrise di Dataran Tinggi Dieng.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Patak Banteng",
          "elevationMeters": 1026,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Pos 1 Sikut Dewo",
          "elevationMeters": 1411,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Pos 2 Canggal Walangan",
          "elevationMeters": 1795,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Pos 3 Bukit Teletubbies",
          "elevationMeters": 2180,
          "xpReward": 130
        },
        {
          "index": 5,
          "name": "Puncak Gunung Prau",
          "elevationMeters": 2565,
          "xpReward": 180
        }
      ]
    },
    {
      "id": "papandayan",
      "order": 10,
      "level": 4,
      "name": "Gunung Papandayan",
      "country": "Indonesia",
      "elevationMeters": 2665,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 2,
      "bloomRange": "C2-C3",
      "cardImageKey": "papandayan",
      "unlockAvatarRewardId": "outfit_05",
      "unlockAvatarRewardName": "Jaket Fleece Krem",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kawah belerang, Hutan Mati eksotis, dan padang edelweiss Tegal Alun di Garut.",
      "posts": [
        {
          "index": 1,
          "name": "Camp David Garut",
          "elevationMeters": 1066,
          "xpReward": 100
        },
        {
          "index": 2,
          "name": "Kawah Baru",
          "elevationMeters": 1466,
          "xpReward": 110
        },
        {
          "index": 3,
          "name": "Pondok Saladah",
          "elevationMeters": 1865,
          "xpReward": 120
        },
        {
          "index": 4,
          "name": "Hutan Mati",
          "elevationMeters": 2265,
          "xpReward": 130
        },
        {
          "index": 5,
          "name": "Puncak Tegal Alun",
          "elevationMeters": 2665,
          "xpReward": 180
        }
      ]
    },
    {
      "id": "cikuray",
      "order": 11,
      "level": 5,
      "name": "Gunung Cikuray",
      "country": "Indonesia",
      "elevationMeters": 2821,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C2-C3",
      "cardImageKey": "cikuray",
      "unlockAvatarRewardId": "outfit_12",
      "unlockAvatarRewardName": "Jaket Denim Kasual",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kerucut vulkanik terjal di Garut dengan lautan awan tanpa kawah aktif.",
      "posts": [
        {
          "index": 1,
          "name": "Pemancar Cilawu",
          "elevationMeters": 1128,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Pos 2 Kebun Teh",
          "elevationMeters": 1551,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Pos 4 Hutan Lumut",
          "elevationMeters": 1975,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Pos 6 Punggungan Curam",
          "elevationMeters": 2398,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Gunung Cikuray",
          "elevationMeters": 2821,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "merapi",
      "order": 12,
      "level": 5,
      "name": "Gunung Merapi",
      "country": "Indonesia",
      "elevationMeters": 2930,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C2-C3",
      "cardImageKey": "merapi",
      "unlockAvatarRewardId": "acc_18",
      "unlockAvatarRewardName": "Syal Rajut Maroon",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung api paling aktif di Indonesia dengan lereng subur di perbatasan DIY dan Jawa Tengah.",
      "posts": [
        {
          "index": 1,
          "name": "New Selo Basecamp",
          "elevationMeters": 1172,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Pos 1 Watu Belah",
          "elevationMeters": 1612,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Pos 2 Batu Tulis",
          "elevationMeters": 2051,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Pasar Bubrah",
          "elevationMeters": 2491,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Garuda Merapi",
          "elevationMeters": 2930,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "gede",
      "order": 13,
      "level": 5,
      "name": "Gunung Gede",
      "country": "Indonesia",
      "elevationMeters": 2958,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C2-C3",
      "cardImageKey": "gede",
      "unlockAvatarRewardId": "prop_04",
      "unlockAvatarRewardName": "Trekking Poles",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Alun-alun Suryakencana dan hutan hujan tropis di Taman Nasional Gede Pangrango.",
      "posts": [
        {
          "index": 1,
          "name": "Pos Cibodas",
          "elevationMeters": 1184,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Air Terjun Cibeureum",
          "elevationMeters": 1627,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Kandang Batu",
          "elevationMeters": 2071,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Kandang Badak",
          "elevationMeters": 2514,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Gunung Gede",
          "elevationMeters": 2958,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "agung",
      "order": 14,
      "level": 6,
      "name": "Gunung Agung",
      "country": "Indonesia",
      "elevationMeters": 3031,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C3",
      "cardImageKey": "agung",
      "unlockAvatarRewardId": "outfit_09",
      "unlockAvatarRewardName": "Batik Nusantara Hijau",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi Pulau Bali yang menjulang gagah di atas Pura Besakih.",
      "posts": [
        {
          "index": 1,
          "name": "Pura Pasar Agung",
          "elevationMeters": 1213,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Pos 1 Hutan Cemara",
          "elevationMeters": 1667,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Pos 2 Batas Vegetasi",
          "elevationMeters": 2122,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Punggungan Batu Lava",
          "elevationMeters": 2576,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Gunung Agung",
          "elevationMeters": 3031,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "ciremai",
      "order": 15,
      "level": 6,
      "name": "Gunung Ciremai",
      "country": "Indonesia",
      "elevationMeters": 3078,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C3",
      "cardImageKey": "ciremai",
      "unlockAvatarRewardId": "headwear_16",
      "unlockAvatarRewardName": "Baret Maroon",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Atap Jawa Barat dengan kawah ganda luas di perbatasan Kuningan dan Majalengka.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Palutungan",
          "elevationMeters": 1232,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Pos Cigowong",
          "elevationMeters": 1693,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Pos Pangguyangan Badak",
          "elevationMeters": 2155,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Pos Sanghyang Ropoh",
          "elevationMeters": 2616,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Gunung Ciremai",
          "elevationMeters": 3078,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "merbabu",
      "order": 16,
      "level": 6,
      "name": "Gunung Merbabu",
      "country": "Indonesia",
      "elevationMeters": 3145,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 3,
      "bloomRange": "C3",
      "cardImageKey": "merbabu",
      "unlockAvatarRewardId": "bg_03",
      "unlockAvatarRewardName": "Latar Hutan Pinus Kabut",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Jalur sabana berbukit Selo dan Suwanting menuju Puncak Kenteng Songo.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Selo",
          "elevationMeters": 1258,
          "xpReward": 115
        },
        {
          "index": 2,
          "name": "Pos 2 Pandean",
          "elevationMeters": 1730,
          "xpReward": 125
        },
        {
          "index": 3,
          "name": "Pos 3 Batu Tulis",
          "elevationMeters": 2201,
          "xpReward": 135
        },
        {
          "index": 4,
          "name": "Sabana 1 & Sabana 2",
          "elevationMeters": 2673,
          "xpReward": 145
        },
        {
          "index": 5,
          "name": "Puncak Kenteng Songo",
          "elevationMeters": 3145,
          "xpReward": 195
        }
      ]
    },
    {
      "id": "sindoro",
      "order": 17,
      "level": 7,
      "name": "Gunung Sindoro",
      "country": "Indonesia",
      "elevationMeters": 3153,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "sindoro",
      "unlockAvatarRewardId": "outfit_06",
      "unlockAvatarRewardName": "Varsity Mint",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kerucut kembar Sumbing di Wonosobo dengan hamparan edelweiss Sunrise Camp.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Kledung",
          "elevationMeters": 1261,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Pos 1 Watu Gede",
          "elevationMeters": 1734,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Pos 3 Sunrise Camp",
          "elevationMeters": 2207,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Batu Tatah",
          "elevationMeters": 2680,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Puncak Kawah Sindoro",
          "elevationMeters": 3153,
          "xpReward": 210
        }
      ]
    },
    {
      "id": "lawu",
      "order": 18,
      "level": 7,
      "name": "Gunung Lawu",
      "country": "Indonesia",
      "elevationMeters": 3265,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "lawu",
      "unlockAvatarRewardId": "prop_05",
      "unlockAvatarRewardName": "Buku Ekonomi & Kalkulator",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung bersejarah di perbatasan Jawa Tengah dan Jawa Timur dengan warung tertinggi di Indonesia.",
      "posts": [
        {
          "index": 1,
          "name": "Cemoro Sewu",
          "elevationMeters": 1306,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Pos 2 Watu Jago",
          "elevationMeters": 1796,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Pos 4 Watu Kapur",
          "elevationMeters": 2285,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Sendang Drajat",
          "elevationMeters": 2775,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Puncak Hargo Dumilah",
          "elevationMeters": 3265,
          "xpReward": 210
        }
      ]
    },
    {
      "id": "sumbing",
      "order": 19,
      "level": 7,
      "name": "Gunung Sumbing",
      "country": "Indonesia",
      "elevationMeters": 3371,
      "elevationUnit": "mdpl",
      "postCount": 5,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "sumbing",
      "unlockAvatarRewardId": "outfit_13",
      "unlockAvatarRewardName": "Bomber Charcoal",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung tertinggi ketiga di Pulau Jawa dengan puncak Sejati dan Rajawali yang curam.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Garung",
          "elevationMeters": 1349,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Pos 1 Malim",
          "elevationMeters": 1854,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Pos 3 Pestan",
          "elevationMeters": 2360,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Pasar Watu",
          "elevationMeters": 2865,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Puncak Sejati Sumbing",
          "elevationMeters": 3371,
          "xpReward": 210
        }
      ]
    },
    {
      "id": "slamet",
      "order": 20,
      "level": 8,
      "name": "Gunung Slamet",
      "country": "Indonesia",
      "elevationMeters": 3428,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "slamet",
      "unlockAvatarRewardId": "outfit_01",
      "unlockAvatarRewardName": "Jaket Gunung Emerald",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Atap Jawa Tengah dengan medan batu vulkanik terbuka di atas lautan awan.",
      "posts": [
        {
          "index": 1,
          "name": "Basecamp Bambangan",
          "elevationMeters": 1286,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Pos 2 Walang",
          "elevationMeters": 1714,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Pos 4 Samarantu",
          "elevationMeters": 2143,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Pos 7 Samyang Kendit",
          "elevationMeters": 2571,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Pos 9 Plawangan",
          "elevationMeters": 3000,
          "xpReward": 170
        },
        {
          "index": 6,
          "name": "Puncak Surono Slamet",
          "elevationMeters": 3428,
          "xpReward": 220
        }
      ]
    },
    {
      "id": "latimojong",
      "order": 21,
      "level": 8,
      "name": "Gunung Latimojong",
      "country": "Indonesia",
      "elevationMeters": 3478,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "latimojong",
      "unlockAvatarRewardId": "acc_01",
      "unlockAvatarRewardName": "Kacamata Bulat Emas",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak Rantemario tertinggi di Pulau Sulawesi dengan hutan lumut pegunungan.",
      "posts": [
        {
          "index": 1,
          "name": "Desa Karangan",
          "elevationMeters": 1305,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Pos 2 Buntu Kaciling",
          "elevationMeters": 1739,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Pos 4 Soloh Tama",
          "elevationMeters": 2174,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Pos 6 Hutan Lumut",
          "elevationMeters": 2609,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Pos 7 Kolong Buntu",
          "elevationMeters": 3043,
          "xpReward": 170
        },
        {
          "index": 6,
          "name": "Puncak Rantemario",
          "elevationMeters": 3478,
          "xpReward": 220
        }
      ]
    },
    {
      "id": "semeru",
      "order": 22,
      "level": 8,
      "name": "Gunung Semeru",
      "country": "Indonesia",
      "elevationMeters": 3676,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 4,
      "bloomRange": "C3",
      "cardImageKey": "semeru",
      "unlockAvatarRewardId": "prop_01",
      "unlockAvatarRewardName": "Tas Carrier Gunung",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Ranu Kumbolo dan tanjakan pasir abadi menuju Puncak Mahameru di atap Pulau Jawa.",
      "posts": [
        {
          "index": 1,
          "name": "Ranu Pani",
          "elevationMeters": 1379,
          "xpReward": 130
        },
        {
          "index": 2,
          "name": "Ranu Kumbolo",
          "elevationMeters": 1838,
          "xpReward": 140
        },
        {
          "index": 3,
          "name": "Oro-Oro Ombo",
          "elevationMeters": 2298,
          "xpReward": 150
        },
        {
          "index": 4,
          "name": "Kalimati",
          "elevationMeters": 2757,
          "xpReward": 160
        },
        {
          "index": 5,
          "name": "Arcopodo",
          "elevationMeters": 3217,
          "xpReward": 170
        },
        {
          "index": 6,
          "name": "Puncak Mahameru",
          "elevationMeters": 3676,
          "xpReward": 220
        }
      ]
    },
    {
      "id": "rinjani",
      "order": 23,
      "level": 9,
      "name": "Gunung Rinjani",
      "country": "Indonesia",
      "elevationMeters": 3726,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "rinjani",
      "unlockAvatarRewardId": "costume_03",
      "unlockAvatarRewardName": "Batik Hoodie Zamrud",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kaldera raksasa Segara Anak dan punggungan Letter E di Pulau Lombok.",
      "posts": [
        {
          "index": 1,
          "name": "Desa Sembalun",
          "elevationMeters": 1398,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Pos 2 Tengengean",
          "elevationMeters": 1863,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Pos 3 Pada Balong",
          "elevationMeters": 2329,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Pelawangan Sembalun",
          "elevationMeters": 2795,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Punggungan Letter E",
          "elevationMeters": 3260,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Puncak Dewi Anjani",
          "elevationMeters": 3726,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "fuji",
      "order": 24,
      "level": 9,
      "name": "Gunung Fuji",
      "country": "Jepang",
      "elevationMeters": 3776,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "fuji",
      "unlockAvatarRewardId": "headwear_04",
      "unlockAvatarRewardName": "Beanie Pom-Pom",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kerucut vulkanik simetris berbalut salju yang menjadi simbol negeri sakura.",
      "posts": [
        {
          "index": 1,
          "name": "Stasiun 5 Yoshida",
          "elevationMeters": 1416,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Stasiun 6 Pusat Keamanan",
          "elevationMeters": 1888,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Stasiun 7 Pondok Batu",
          "elevationMeters": 2360,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Stasiun 8 Hon-Hachigome",
          "elevationMeters": 2832,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Torii Stasiun 9",
          "elevationMeters": 3304,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Puncak Kengamine Fuji",
          "elevationMeters": 3776,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "kerinci",
      "order": 25,
      "level": 9,
      "name": "Gunung Kerinci",
      "country": "Indonesia",
      "elevationMeters": 3805,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "kerinci",
      "unlockAvatarRewardId": "costume_02",
      "unlockAvatarRewardName": "Hoodie Elang Jawa",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung berapi tertinggi di Indonesia dan atap Pulau Sumatra di Jambi.",
      "posts": [
        {
          "index": 1,
          "name": "Kersik Tuo",
          "elevationMeters": 1427,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Pintu Rimba",
          "elevationMeters": 1902,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Pos 3 Pondok Panorama",
          "elevationMeters": 2378,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Shelter 1 Bangku Panjang",
          "elevationMeters": 2854,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Shelter 3 Batas Vegetasi",
          "elevationMeters": 3329,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Puncak Indrapura Kerinci",
          "elevationMeters": 3805,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "yushan",
      "order": 26,
      "level": 10,
      "name": "Yu Shan",
      "country": "Taiwan",
      "elevationMeters": 3952,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "yushan",
      "unlockAvatarRewardId": "outfit_02",
      "unlockAvatarRewardName": "Rompi Akademik Navy",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak Giok tertinggi di Asia Timur Laut dengan tebing terjal dan lautan awan.",
      "posts": [
        {
          "index": 1,
          "name": "Tataka Trailhead",
          "elevationMeters": 1482,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Paviliun Menglu",
          "elevationMeters": 1976,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Tebing Putih",
          "elevationMeters": 2470,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Pondok Paiyun",
          "elevationMeters": 2964,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Persimpangan Puncak Utara",
          "elevationMeters": 3458,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Puncak Utama Yu Shan",
          "elevationMeters": 3952,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "kinabalu",
      "order": 27,
      "level": 10,
      "name": "Gunung Kinabalu",
      "country": "Malaysia",
      "elevationMeters": 4095,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "kinabalu",
      "unlockAvatarRewardId": "prop_09",
      "unlockAvatarRewardName": "Bayi Elang Jawa",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Menara granit purba Low Peak menjulang di atas hutan hujan Pulau Kalimantan.",
      "posts": [
        {
          "index": 1,
          "name": "Timpohon Gate",
          "elevationMeters": 1536,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Pondok Kandis",
          "elevationMeters": 2048,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Pondok Layang-Layang",
          "elevationMeters": 2560,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Panalaban Basecamp",
          "elevationMeters": 3071,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Sayat-Sayat Checkpoint",
          "elevationMeters": 3583,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Low Peak Kinabalu",
          "elevationMeters": 4095,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "mauna_kea",
      "order": 28,
      "level": 10,
      "name": "Mauna Kea",
      "country": "Hawaii AS",
      "elevationMeters": 4207,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 5,
      "bloomRange": "C3-C4",
      "cardImageKey": "mauna_kea",
      "unlockAvatarRewardId": "bg_07",
      "unlockAvatarRewardName": "Langit Awan Cerah",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung vulkanik raksasa Pasifik yang puncaknya menjadi pusat observatorium astronomi dunia.",
      "posts": [
        {
          "index": 1,
          "name": "Onizuka Visitor Station",
          "elevationMeters": 1578,
          "xpReward": 145
        },
        {
          "index": 2,
          "name": "Jalur Humuula",
          "elevationMeters": 2104,
          "xpReward": 155
        },
        {
          "index": 3,
          "name": "Danau Waiau",
          "elevationMeters": 2630,
          "xpReward": 165
        },
        {
          "index": 4,
          "name": "Punggungan Observatorium",
          "elevationMeters": 3155,
          "xpReward": 175
        },
        {
          "index": 5,
          "name": "Kubah Teleskop Puncak",
          "elevationMeters": 3681,
          "xpReward": 185
        },
        {
          "index": 6,
          "name": "Puncak Pu Wekiu",
          "elevationMeters": 4207,
          "xpReward": 235
        }
      ]
    },
    {
      "id": "rainier",
      "order": 29,
      "level": 11,
      "name": "Mount Rainier",
      "country": "Amerika Serikat",
      "elevationMeters": 4392,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "rainier",
      "unlockAvatarRewardId": "outfit_15",
      "unlockAvatarRewardName": "Tracksuit Puncak",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Stratovolcano berselimut 25 gletser besar di Negara Bagian Washington.",
      "posts": [
        {
          "index": 1,
          "name": "Paradise Basecamp",
          "elevationMeters": 1647,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Pebble Creek",
          "elevationMeters": 2196,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Muir Snowfield",
          "elevationMeters": 2745,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Camp Muir",
          "elevationMeters": 3294,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "Disappointment Cleaver",
          "elevationMeters": 3843,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "Columbia Crest Rainier",
          "elevationMeters": 4392,
          "xpReward": 250
        }
      ]
    },
    {
      "id": "whitney",
      "order": 30,
      "level": 11,
      "name": "Mount Whitney",
      "country": "Amerika Serikat",
      "elevationMeters": 4421,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "whitney",
      "unlockAvatarRewardId": "acc_02",
      "unlockAvatarRewardName": "Kacamata Kotak Navy",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak granit tertinggi di jajaran Sierra Nevada dengan 99 kelokan tajam.",
      "posts": [
        {
          "index": 1,
          "name": "Whitney Portal",
          "elevationMeters": 1658,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Lone Pine Lake",
          "elevationMeters": 2210,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Outpost Camp",
          "elevationMeters": 2763,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Trail Camp",
          "elevationMeters": 3316,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "99 Switchbacks Trail Crest",
          "elevationMeters": 3868,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "Puncak Mount Whitney",
          "elevationMeters": 4421,
          "xpReward": 250
        }
      ]
    },
    {
      "id": "matterhorn",
      "order": 31,
      "level": 11,
      "name": "Matterhorn",
      "country": "Swiss/Italia",
      "elevationMeters": 4478,
      "elevationUnit": "mdpl",
      "postCount": 6,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "matterhorn",
      "unlockAvatarRewardId": "acc_03",
      "unlockAvatarRewardName": "Goggles Pendaki",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Piramida batu bersudut tajam paling dikenal di Pegunungan Alpen.",
      "posts": [
        {
          "index": 1,
          "name": "Zermatt Village",
          "elevationMeters": 1680,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Schwarzsee",
          "elevationMeters": 2239,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Hornli Hut",
          "elevationMeters": 2799,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Solvay Refuge",
          "elevationMeters": 3359,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "Shoulder Ridge",
          "elevationMeters": 3918,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "Puncak Matterhorn",
          "elevationMeters": 4478,
          "xpReward": 250
        }
      ]
    },
    {
      "id": "mont_blanc",
      "order": 32,
      "level": 12,
      "name": "Mont Blanc",
      "country": "Prancis/Italia",
      "elevationMeters": 4808,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "mont_blanc",
      "unlockAvatarRewardId": "headwear_18",
      "unlockAvatarRewardName": "Earmuff Salju",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak salju tertinggi Alpen Barat dengan lintasan gletser berkilau.",
      "posts": [
        {
          "index": 1,
          "name": "Chamonix Valley",
          "elevationMeters": 1717,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Nid d Aigle",
          "elevationMeters": 2232,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Tete Rousse Hut",
          "elevationMeters": 2747,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Grand Couloir",
          "elevationMeters": 3263,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "Gouter Hut",
          "elevationMeters": 3778,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "Vallot Shelter",
          "elevationMeters": 4293,
          "xpReward": 210
        },
        {
          "index": 7,
          "name": "Puncak Mont Blanc",
          "elevationMeters": 4808,
          "xpReward": 260
        }
      ]
    },
    {
      "id": "carstensz",
      "order": 33,
      "level": 12,
      "name": "Puncak Jaya / Carstensz",
      "country": "Indonesia",
      "elevationMeters": 4884,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "carstensz",
      "unlockAvatarRewardId": "headwear_06",
      "unlockAvatarRewardName": "Helm Pendaki",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Tebing kapur vertikal dan gletser tropis tertinggi di Oseania di Tanah Papua.",
      "posts": [
        {
          "index": 1,
          "name": "Sugapa Base",
          "elevationMeters": 1744,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Lembah Kuning",
          "elevationMeters": 2268,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Teras Pertama",
          "elevationMeters": 2791,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Teras Kedua",
          "elevationMeters": 3314,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "Summit Ridge",
          "elevationMeters": 3837,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "Jembatan Tyrolean",
          "elevationMeters": 4361,
          "xpReward": 210
        },
        {
          "index": 7,
          "name": "Puncak Carstensz Pyramid",
          "elevationMeters": 4884,
          "xpReward": 260
        }
      ]
    },
    {
      "id": "vinson",
      "order": 34,
      "level": 12,
      "name": "Mount Vinson",
      "country": "Antarktika",
      "elevationMeters": 4892,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 6,
      "bloomRange": "C4",
      "cardImageKey": "vinson",
      "unlockAvatarRewardId": "costume_12",
      "unlockAvatarRewardName": "Panda Ekspedisi",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi Benua Antarktika di tengah hamparan es abadi Kutub Selatan.",
      "posts": [
        {
          "index": 1,
          "name": "Union Glacier Camp",
          "elevationMeters": 1747,
          "xpReward": 160
        },
        {
          "index": 2,
          "name": "Vinson Base Camp",
          "elevationMeters": 2271,
          "xpReward": 170
        },
        {
          "index": 3,
          "name": "Branscomb Glacier",
          "elevationMeters": 2795,
          "xpReward": 180
        },
        {
          "index": 4,
          "name": "Low Camp",
          "elevationMeters": 3320,
          "xpReward": 190
        },
        {
          "index": 5,
          "name": "Headwall Fixed Lines",
          "elevationMeters": 3844,
          "xpReward": 200
        },
        {
          "index": 6,
          "name": "High Camp",
          "elevationMeters": 4368,
          "xpReward": 210
        },
        {
          "index": 7,
          "name": "Puncak Mount Vinson",
          "elevationMeters": 4892,
          "xpReward": 260
        }
      ]
    },
    {
      "id": "kazbek",
      "order": 35,
      "level": 13,
      "name": "Mount Kazbek",
      "country": "Georgia/Rusia",
      "elevationMeters": 5054,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "kazbek",
      "unlockAvatarRewardId": "acc_12",
      "unlockAvatarRewardName": "Monokel Emas",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak vulkanik bersalju di Pegunungan Kaukasus yang menembus batas 5.000 meter.",
      "posts": [
        {
          "index": 1,
          "name": "Stepantsminda",
          "elevationMeters": 1805,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "Gereja Gergeti Trinity",
          "elevationMeters": 2347,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Sabertse Pass",
          "elevationMeters": 2888,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "Gletser Gergeti",
          "elevationMeters": 3430,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Bethlemi Hut",
          "elevationMeters": 3971,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Plateau Maili",
          "elevationMeters": 4513,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Puncak Mount Kazbek",
          "elevationMeters": 5054,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "kenya",
      "order": 36,
      "level": 13,
      "name": "Mount Kenya",
      "country": "Kenya",
      "elevationMeters": 5199,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "kenya",
      "unlockAvatarRewardId": "outfit_04",
      "unlockAvatarRewardName": "Jas Eksekutif Muda",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi kedua Afrika tepat di garis khatulistiwa dengan menara batu Batian.",
      "posts": [
        {
          "index": 1,
          "name": "Sirimon Gate",
          "elevationMeters": 1857,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "Old Moses Camp",
          "elevationMeters": 2414,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Lembah Mackinder",
          "elevationMeters": 2971,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "Shipton Camp",
          "elevationMeters": 3528,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Hausberg Col",
          "elevationMeters": 4085,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Point Lenana",
          "elevationMeters": 4642,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Puncak Batian Mount Kenya",
          "elevationMeters": 5199,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "damavand",
      "order": 37,
      "level": 13,
      "name": "Mount Damavand",
      "country": "Iran",
      "elevationMeters": 5610,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "damavand",
      "unlockAvatarRewardId": "headwear_08",
      "unlockAvatarRewardName": "Topi Toga",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung berapi tertinggi di Benua Asia yang menjulang di Pegunungan Alborz.",
      "posts": [
        {
          "index": 1,
          "name": "Polour Camp",
          "elevationMeters": 2004,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "Goosfand Sara",
          "elevationMeters": 2605,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Bargah Sevom Shelter",
          "elevationMeters": 3206,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "Abshar Yakhi Air Terjun Es",
          "elevationMeters": 3807,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Tebing Belerang Selatan",
          "elevationMeters": 4408,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Bibir Kawah Damavand",
          "elevationMeters": 5009,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Puncak Mount Damavand",
          "elevationMeters": 5610,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "elbrus",
      "order": 38,
      "level": 14,
      "name": "Mount Elbrus",
      "country": "Rusia",
      "elevationMeters": 5642,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "elbrus",
      "unlockAvatarRewardId": "costume_01",
      "unlockAvatarRewardName": "Parka Salju Teal",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Kubah kembar bersalju abadi tertinggi di Benua Eropa.",
      "posts": [
        {
          "index": 1,
          "name": "Azau Station",
          "elevationMeters": 2015,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "Garabashi Barrels",
          "elevationMeters": 2620,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Diesel Hut",
          "elevationMeters": 3224,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "Pastukhov Rocks",
          "elevationMeters": 3829,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Traverse Punggungan",
          "elevationMeters": 4433,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Saddle Elbrus",
          "elevationMeters": 5038,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Puncak Barat Elbrus",
          "elevationMeters": 5642,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "kilimanjaro",
      "order": 39,
      "level": 14,
      "name": "Mount Kilimanjaro",
      "country": "Tanzania",
      "elevationMeters": 5895,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "kilimanjaro",
      "unlockAvatarRewardId": "bg_04",
      "unlockAvatarRewardName": "Latar Kemah Senja",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung berdiri bebas tertinggi di dunia yang menjulang di atas sabana Afrika.",
      "posts": [
        {
          "index": 1,
          "name": "Machame Gate",
          "elevationMeters": 2106,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "Machame Camp",
          "elevationMeters": 2737,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Shira Plateau",
          "elevationMeters": 3369,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "Lava Tower",
          "elevationMeters": 4000,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Barranco Wall",
          "elevationMeters": 4632,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Barafu Camp",
          "elevationMeters": 5263,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Uhuru Peak Kilimanjaro",
          "elevationMeters": 5895,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "logan",
      "order": 40,
      "level": 14,
      "name": "Mount Logan",
      "country": "Kanada",
      "elevationMeters": 5959,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 7,
      "bloomRange": "C4",
      "cardImageKey": "logan",
      "unlockAvatarRewardId": "costume_08",
      "unlockAvatarRewardName": "Detektif Ekonomi",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung tertinggi di Kanada dengan massif dasar paling masif di permukaan Bumi.",
      "posts": [
        {
          "index": 1,
          "name": "Quintino Sella Base",
          "elevationMeters": 2128,
          "xpReward": 175
        },
        {
          "index": 2,
          "name": "King Trench Camp 1",
          "elevationMeters": 2767,
          "xpReward": 185
        },
        {
          "index": 3,
          "name": "Camp 2 Icefall",
          "elevationMeters": 3405,
          "xpReward": 195
        },
        {
          "index": 4,
          "name": "King Col",
          "elevationMeters": 4044,
          "xpReward": 205
        },
        {
          "index": 5,
          "name": "Prospector Col",
          "elevationMeters": 4682,
          "xpReward": 215
        },
        {
          "index": 6,
          "name": "Plateau Tinggi 5.300 m",
          "elevationMeters": 5321,
          "xpReward": 225
        },
        {
          "index": 7,
          "name": "Puncak Utama Mount Logan",
          "elevationMeters": 5959,
          "xpReward": 275
        }
      ]
    },
    {
      "id": "denali",
      "order": 41,
      "level": 15,
      "name": "Denali",
      "country": "Alaska AS",
      "elevationMeters": 6190,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "denali",
      "unlockAvatarRewardId": "bg_02",
      "unlockAvatarRewardName": "Latar Aurora Borealis",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi Amerika Utara dengan suhu ekstrem di bawah cahaya Aurora.",
      "posts": [
        {
          "index": 1,
          "name": "Kahiltna Base Camp",
          "elevationMeters": 2211,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Ski Hill Camp 1",
          "elevationMeters": 2874,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "Kahiltna Pass",
          "elevationMeters": 3537,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Camp 11 Ribu Kaki",
          "elevationMeters": 4201,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Windy Corner",
          "elevationMeters": 4864,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "High Camp 17 Ribu Kaki",
          "elevationMeters": 5527,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "Puncak Denali",
          "elevationMeters": 6190,
          "xpReward": 290
        }
      ]
    },
    {
      "id": "chimborazo",
      "order": 42,
      "level": 15,
      "name": "Chimborazo",
      "country": "Ekuador",
      "elevationMeters": 6263,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "chimborazo",
      "unlockAvatarRewardId": "bg_05",
      "unlockAvatarRewardName": "Grafik Bullish Ekonomi",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Titik terjauh dari pusat Bumi berkat tonjolan khatulistiwa di Andes Ekuador.",
      "posts": [
        {
          "index": 1,
          "name": "Carrel Refuge",
          "elevationMeters": 2237,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Whymper Refuge",
          "elevationMeters": 2908,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "El Castillo",
          "elevationMeters": 3579,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Punggungan Thielmann",
          "elevationMeters": 4250,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Puncak Veintimilla",
          "elevationMeters": 4921,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "Saddle Es Chimborazo",
          "elevationMeters": 5592,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "Puncak Whymper Chimborazo",
          "elevationMeters": 6263,
          "xpReward": 290
        }
      ]
    },
    {
      "id": "huascaran",
      "order": 43,
      "level": 15,
      "name": "Huascaran",
      "country": "Peru",
      "elevationMeters": 6768,
      "elevationUnit": "mdpl",
      "postCount": 7,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "huascaran",
      "unlockAvatarRewardId": "costume_05",
      "unlockAvatarRewardName": "Beruang Rimba",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tropis tertinggi di dunia di jantung Pegunungan Cordillera Blanca, Peru.",
      "posts": [
        {
          "index": 1,
          "name": "Musho Village",
          "elevationMeters": 2417,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Base Camp Huascaran",
          "elevationMeters": 3142,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "Moraine Camp",
          "elevationMeters": 3867,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Camp 1 Gletser",
          "elevationMeters": 4593,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Kanal La Canaleta",
          "elevationMeters": 5318,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "La Garganta Col",
          "elevationMeters": 6043,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "Puncak Selatan Huascaran",
          "elevationMeters": 6768,
          "xpReward": 290
        }
      ]
    },
    {
      "id": "ojos_del_salado",
      "order": 44,
      "level": 16,
      "name": "Ojos del Salado",
      "country": "Cile/Argentina",
      "elevationMeters": 6893,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "ojos_del_salado",
      "unlockAvatarRewardId": "headwear_17",
      "unlockAvatarRewardName": "Helm Ekspedisi",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung berapi aktif tertinggi di Bumi di tepi Gurun Atacama yang kering.",
      "posts": [
        {
          "index": 1,
          "name": "Laguna Verde",
          "elevationMeters": 2369,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Refugio Atacama",
          "elevationMeters": 3016,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "Refugio Tejos",
          "elevationMeters": 3662,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Lereng Pasir Vulkanik",
          "elevationMeters": 4308,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Bibir Kawah Barat",
          "elevationMeters": 4954,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "Punggungan Batu Andes",
          "elevationMeters": 5601,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "Menara Puncak Timur",
          "elevationMeters": 6247,
          "xpReward": 250
        },
        {
          "index": 8,
          "name": "Puncak Ojos del Salado",
          "elevationMeters": 6893,
          "xpReward": 300
        }
      ]
    },
    {
      "id": "aconcagua",
      "order": 45,
      "level": 16,
      "name": "Aconcagua",
      "country": "Argentina",
      "elevationMeters": 6961,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "aconcagua",
      "unlockAvatarRewardId": "costume_07",
      "unlockAvatarRewardName": "Parka Salju Merah",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Penjaga Batu Andes, puncak tertinggi di seluruh Belahan Bumi Barat dan Selatan.",
      "posts": [
        {
          "index": 1,
          "name": "Horcones Gate",
          "elevationMeters": 2393,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Confluencia Camp",
          "elevationMeters": 3045,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "Plaza de Mulas",
          "elevationMeters": 3698,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Camp Canada",
          "elevationMeters": 4351,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Nido de Condores",
          "elevationMeters": 5003,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "Camp Colera",
          "elevationMeters": 5656,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "La Canaleta",
          "elevationMeters": 6308,
          "xpReward": 250
        },
        {
          "index": 8,
          "name": "Puncak Aconcagua",
          "elevationMeters": 6961,
          "xpReward": 300
        }
      ]
    },
    {
      "id": "lenin_peak",
      "order": 46,
      "level": 16,
      "name": "Lenin Peak",
      "country": "Kirgizstan/Tajikistan",
      "elevationMeters": 7134,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 8,
      "bloomRange": "C4-C5",
      "cardImageKey": "lenin_peak",
      "unlockAvatarRewardId": "costume_10",
      "unlockAvatarRewardName": "Penyihir Kurva",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak 7.000 meter pertama di Pegunungan Pamir yang membentang di Jalur Sutra.",
      "posts": [
        {
          "index": 1,
          "name": "Achik-Tash Base Camp",
          "elevationMeters": 2453,
          "xpReward": 190
        },
        {
          "index": 2,
          "name": "Travelers Pass",
          "elevationMeters": 3122,
          "xpReward": 200
        },
        {
          "index": 3,
          "name": "Camp 1 Gletser Lenin",
          "elevationMeters": 3790,
          "xpReward": 210
        },
        {
          "index": 4,
          "name": "Dinding Utara Camp 2",
          "elevationMeters": 4459,
          "xpReward": 220
        },
        {
          "index": 5,
          "name": "Razdelnaya Peak Camp 3",
          "elevationMeters": 5128,
          "xpReward": 230
        },
        {
          "index": 6,
          "name": "Punggungan Pisau",
          "elevationMeters": 5797,
          "xpReward": 240
        },
        {
          "index": 7,
          "name": "Plateau 6.900 m",
          "elevationMeters": 6465,
          "xpReward": 250
        },
        {
          "index": 8,
          "name": "Puncak Lenin Peak",
          "elevationMeters": 7134,
          "xpReward": 300
        }
      ]
    },
    {
      "id": "jengish_chokusu",
      "order": 47,
      "level": 17,
      "name": "Jengish Chokusu",
      "country": "Kirgizstan/Tiongkok",
      "elevationMeters": 7439,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "jengish_chokusu",
      "unlockAvatarRewardId": "bg_06",
      "unlockAvatarRewardName": "Perpustakaan Klasik",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi Pegunungan Tian Shan yang terkenal dengan angin kutub dan tebing es panjang.",
      "posts": [
        {
          "index": 1,
          "name": "South Inylchek Base",
          "elevationMeters": 2557,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Camp 1 Gletser Zvezdochka",
          "elevationMeters": 3255,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Camp 2 Salju Dalam",
          "elevationMeters": 3952,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Diky Pass Camp 3",
          "elevationMeters": 4650,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Vazha Pshavela",
          "elevationMeters": 5347,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Obelisk Camp 4",
          "elevationMeters": 6044,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Punggungan Barat 7.100 m",
          "elevationMeters": 6742,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Puncak Jengish Chokusu",
          "elevationMeters": 7439,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "shishapangma",
      "order": 48,
      "level": 17,
      "name": "Shishapangma",
      "country": "Tiongkok/Tibet",
      "elevationMeters": 8027,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "shishapangma",
      "unlockAvatarRewardId": "costume_09",
      "unlockAvatarRewardName": "Cyber Netrunner",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak 8.000 meter pertama yang seluruhnya berada di Dataran Tinggi Tibet.",
      "posts": [
        {
          "index": 1,
          "name": "Chinese Base Camp",
          "elevationMeters": 2760,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Interim Camp",
          "elevationMeters": 3512,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Advanced Base Camp",
          "elevationMeters": 4265,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Camp 1 Moraine Es",
          "elevationMeters": 5017,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Camp 2 Serac Utara",
          "elevationMeters": 5770,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Camp 3 Dinding Salju",
          "elevationMeters": 6522,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Central Summit Ridge",
          "elevationMeters": 7275,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Puncak Utama Shishapangma",
          "elevationMeters": 8027,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "annapurna",
      "order": 49,
      "level": 17,
      "name": "Annapurna I",
      "country": "Nepal",
      "elevationMeters": 8091,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "annapurna",
      "unlockAvatarRewardId": "prop_03",
      "unlockAvatarRewardName": "Bendera Puncak",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Raksasa Himalaya Nepal yang menjadi puncak 8.000 meter pertama yang pernah didaki manusia.",
      "posts": [
        {
          "index": 1,
          "name": "Annapurna North Base Camp",
          "elevationMeters": 2782,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Camp 1 Salju Bawah",
          "elevationMeters": 3540,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Camp 2 Koridor Es",
          "elevationMeters": 4299,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Dutch Rib",
          "elevationMeters": 5057,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Camp 3 Dinding Curam",
          "elevationMeters": 5816,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Camp 4 Punggungan Atas",
          "elevationMeters": 6574,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Couloir Puncak",
          "elevationMeters": 7333,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Puncak Annapurna I",
          "elevationMeters": 8091,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "nanga_parbat",
      "order": 50,
      "level": 18,
      "name": "Nanga Parbat",
      "country": "Pakistan",
      "elevationMeters": 8126,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "nanga_parbat",
      "unlockAvatarRewardId": "costume_11",
      "unlockAvatarRewardName": "Ninja Bayangan",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Dinding Rupal raksasa di barat Himalaya yang menjulang curam di atas lembah Indus.",
      "posts": [
        {
          "index": 1,
          "name": "Diamir Base Camp",
          "elevationMeters": 2794,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Camp 1 Gletser Diamir",
          "elevationMeters": 3556,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Kinshofer Wall",
          "elevationMeters": 4317,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Camp 2 Punggungan Es",
          "elevationMeters": 5079,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Camp 3 Plateau Tinggi",
          "elevationMeters": 5841,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Camp 4 Bazhin Basin",
          "elevationMeters": 6603,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Trapezoid Salju",
          "elevationMeters": 7364,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Puncak Nanga Parbat",
          "elevationMeters": 8126,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "manaslu",
      "order": 51,
      "level": 18,
      "name": "Manaslu",
      "country": "Nepal",
      "elevationMeters": 8163,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "manaslu",
      "unlockAvatarRewardId": "prop_06",
      "unlockAvatarRewardName": "Piala Juara Emas",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Gunung tertinggi kedelapan di dunia yang dijuluki Gunung Jiwa di Himalaya Nepal.",
      "posts": [
        {
          "index": 1,
          "name": "Samagaon Village",
          "elevationMeters": 2806,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Manaslu Base Camp",
          "elevationMeters": 3572,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Camp 1 Crampon Point",
          "elevationMeters": 4337,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Icefall Wall",
          "elevationMeters": 5102,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Camp 2 Serac",
          "elevationMeters": 5867,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Camp 3 Punggungan Timur",
          "elevationMeters": 6633,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Camp 4 High Camp",
          "elevationMeters": 7398,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Puncak Sejati Manaslu",
          "elevationMeters": 8163,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "cho_oyu",
      "order": 52,
      "level": 18,
      "name": "Cho Oyu",
      "country": "Nepal/Tiongkok",
      "elevationMeters": 8188,
      "elevationUnit": "mdpl",
      "postCount": 8,
      "difficultyTier": 9,
      "bloomRange": "C5",
      "cardImageKey": "cho_oyu",
      "unlockAvatarRewardId": "prop_08",
      "unlockAvatarRewardName": "Kucing Belajar",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Dewi Pirus setinggi 8.188 mdpl di perbatasan Tibet dan lembah Khumbu Nepal.",
      "posts": [
        {
          "index": 1,
          "name": "Tingri Acclimatization",
          "elevationMeters": 2815,
          "xpReward": 205
        },
        {
          "index": 2,
          "name": "Chinese Base Camp",
          "elevationMeters": 3582,
          "xpReward": 215
        },
        {
          "index": 3,
          "name": "Interim Camp",
          "elevationMeters": 4350,
          "xpReward": 225
        },
        {
          "index": 4,
          "name": "Advanced Base Camp 5.700 m",
          "elevationMeters": 5118,
          "xpReward": 235
        },
        {
          "index": 5,
          "name": "Camp 1 Punggungan Barat",
          "elevationMeters": 5885,
          "xpReward": 245
        },
        {
          "index": 6,
          "name": "Ice Cliff 6.600 m",
          "elevationMeters": 6653,
          "xpReward": 255
        },
        {
          "index": 7,
          "name": "Camp 2 & Camp 3",
          "elevationMeters": 7420,
          "xpReward": 265
        },
        {
          "index": 8,
          "name": "Plateau Puncak Cho Oyu",
          "elevationMeters": 8188,
          "xpReward": 315
        }
      ]
    },
    {
      "id": "makalu",
      "order": 53,
      "level": 19,
      "name": "Makalu",
      "country": "Nepal/Tiongkok",
      "elevationMeters": 8485,
      "elevationUnit": "mdpl",
      "postCount": 9,
      "difficultyTier": 10,
      "bloomRange": "C5",
      "cardImageKey": "makalu",
      "unlockAvatarRewardId": "bg_01",
      "unlockAvatarRewardName": "Latar Puncak Salju Fajar",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Piramida empat sisi raksasa tertinggi kelima di dunia di timur Everest.",
      "posts": [
        {
          "index": 1,
          "name": "Makalu Base Camp",
          "elevationMeters": 2828,
          "xpReward": 220
        },
        {
          "index": 2,
          "name": "Advanced Base Camp 5.600 m",
          "elevationMeters": 3535,
          "xpReward": 230
        },
        {
          "index": 3,
          "name": "Camp 1 Gletser Barun",
          "elevationMeters": 4242,
          "xpReward": 240
        },
        {
          "index": 4,
          "name": "Camp 2 Icefall",
          "elevationMeters": 4949,
          "xpReward": 250
        },
        {
          "index": 5,
          "name": "Makalu La 7.400 m",
          "elevationMeters": 5657,
          "xpReward": 260
        },
        {
          "index": 6,
          "name": "Camp 3 Punggungan Utara",
          "elevationMeters": 6364,
          "xpReward": 270
        },
        {
          "index": 7,
          "name": "Camp 4 French Couloir",
          "elevationMeters": 7071,
          "xpReward": 280
        },
        {
          "index": 8,
          "name": "Summit Pyramid",
          "elevationMeters": 7778,
          "xpReward": 290
        },
        {
          "index": 9,
          "name": "Puncak Makalu",
          "elevationMeters": 8485,
          "xpReward": 340
        }
      ]
    },
    {
      "id": "lhotse",
      "order": 54,
      "level": 19,
      "name": "Lhotse",
      "country": "Nepal/Tiongkok",
      "elevationMeters": 8516,
      "elevationUnit": "mdpl",
      "postCount": 9,
      "difficultyTier": 10,
      "bloomRange": "C5",
      "cardImageKey": "lhotse",
      "unlockAvatarRewardId": "frame_emerald",
      "unlockAvatarRewardName": "Bingkai Liga Zamrud",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Dinding es curam South Col, tetangga langsung Mount Everest dan puncak keempat tertinggi di Bumi.",
      "posts": [
        {
          "index": 1,
          "name": "Khumbu Base Camp",
          "elevationMeters": 2839,
          "xpReward": 220
        },
        {
          "index": 2,
          "name": "Khumbu Icefall",
          "elevationMeters": 3548,
          "xpReward": 230
        },
        {
          "index": 3,
          "name": "Camp 1 Western Cwm",
          "elevationMeters": 4258,
          "xpReward": 240
        },
        {
          "index": 4,
          "name": "Camp 2 Advance Base",
          "elevationMeters": 4968,
          "xpReward": 250
        },
        {
          "index": 5,
          "name": "Lhotse Face Bawah",
          "elevationMeters": 5677,
          "xpReward": 260
        },
        {
          "index": 6,
          "name": "Camp 3 Lhotse Face",
          "elevationMeters": 6387,
          "xpReward": 270
        },
        {
          "index": 7,
          "name": "Yellow Band",
          "elevationMeters": 7097,
          "xpReward": 280
        },
        {
          "index": 8,
          "name": "Camp 4 Lhotse Couloir",
          "elevationMeters": 7806,
          "xpReward": 290
        },
        {
          "index": 9,
          "name": "Puncak Lhotse",
          "elevationMeters": 8516,
          "xpReward": 340
        }
      ]
    },
    {
      "id": "k2",
      "order": 55,
      "level": 19,
      "name": "K2",
      "country": "Pakistan/Tiongkok",
      "elevationMeters": 8611,
      "elevationUnit": "mdpl",
      "postCount": 9,
      "difficultyTier": 10,
      "bloomRange": "C5",
      "cardImageKey": "k2",
      "unlockAvatarRewardId": "costume_06",
      "unlockAvatarRewardName": "Ksatria Mahkota Zamrud",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Puncak tertinggi kedua di Bumi di Pegunungan Karakoram dengan jalur teknis Abruzzi Spur.",
      "posts": [
        {
          "index": 1,
          "name": "Baltoro Base Camp",
          "elevationMeters": 2871,
          "xpReward": 220
        },
        {
          "index": 2,
          "name": "Advanced Base Camp",
          "elevationMeters": 3588,
          "xpReward": 230
        },
        {
          "index": 3,
          "name": "Camp 1 Abruzzi Spur",
          "elevationMeters": 4306,
          "xpReward": 240
        },
        {
          "index": 4,
          "name": "House Chimney",
          "elevationMeters": 5023,
          "xpReward": 250
        },
        {
          "index": 5,
          "name": "Camp 2 Black Pyramid",
          "elevationMeters": 5741,
          "xpReward": 260
        },
        {
          "index": 6,
          "name": "Camp 3 Shoulder",
          "elevationMeters": 6458,
          "xpReward": 270
        },
        {
          "index": 7,
          "name": "Camp 4 Zona Kematian",
          "elevationMeters": 7176,
          "xpReward": 280
        },
        {
          "index": 8,
          "name": "Bottleneck Traverse",
          "elevationMeters": 7893,
          "xpReward": 290
        },
        {
          "index": 9,
          "name": "Puncak K2",
          "elevationMeters": 8611,
          "xpReward": 340
        }
      ]
    },
    {
      "id": "everest",
      "order": 56,
      "level": 20,
      "name": "Mount Everest",
      "country": "Nepal/Tiongkok",
      "elevationMeters": 8849,
      "elevationUnit": "mdpl",
      "postCount": 10,
      "difficultyTier": 10,
      "bloomRange": "C5-C6",
      "cardImageKey": "everest",
      "unlockAvatarRewardId": "frame_gold",
      "unlockAvatarRewardName": "Bingkai Liga Emas",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "tagline": "Atap Dunia 8.849 mdpl dengan 10 Pos pembuktian Master Ekonomi.",
      "posts": [
        {
          "index": 1,
          "name": "Everest Base Camp",
          "elevationMeters": 2876,
          "xpReward": 220
        },
        {
          "index": 2,
          "name": "Khumbu Icefall",
          "elevationMeters": 3539,
          "xpReward": 230
        },
        {
          "index": 3,
          "name": "Camp I Western Cwm",
          "elevationMeters": 4203,
          "xpReward": 240
        },
        {
          "index": 4,
          "name": "Camp II Advance Base",
          "elevationMeters": 4867,
          "xpReward": 250
        },
        {
          "index": 5,
          "name": "Lhotse Face",
          "elevationMeters": 5531,
          "xpReward": 260
        },
        {
          "index": 6,
          "name": "Camp III Yellow Band",
          "elevationMeters": 6194,
          "xpReward": 270
        },
        {
          "index": 7,
          "name": "Geneva Spur",
          "elevationMeters": 6858,
          "xpReward": 280
        },
        {
          "index": 8,
          "name": "Camp IV South Col",
          "elevationMeters": 7522,
          "xpReward": 290
        },
        {
          "index": 9,
          "name": "Balcony & South Summit",
          "elevationMeters": 8185,
          "xpReward": 300
        },
        {
          "index": 10,
          "name": "Puncak Mount Everest",
          "elevationMeters": 8849,
          "xpReward": 350
        }
      ]
    },
    {
      "id": "olympus_mons",
      "order": 57,
      "level": 21,
      "name": "Olympus Mons",
      "country": "Mars",
      "elevationMeters": 21900,
      "elevationUnit": "m",
      "postCount": 12,
      "difficultyTier": 10,
      "bloomRange": "C6 Endless",
      "cardImageKey": "olympus_mons",
      "unlockAvatarRewardId": "costume_04",
      "unlockAvatarRewardName": "Astronot Puncak",
      "starThresholds": {
        "1": 60,
        "2": 80,
        "3": 95
      },
      "isSecret": true,
      "isEndless": true,
      "tagline": "Mode Endless HOTS TKA/OSN di gunung tertinggi di Tata Surya (21.900 m).",
      "posts": [
        {
          "index": 1,
          "name": "Zona Mendarat Tharsis",
          "elevationMeters": 6844,
          "xpReward": 220
        },
        {
          "index": 2,
          "name": "Dataran Aureole Barat",
          "elevationMeters": 8213,
          "xpReward": 230
        },
        {
          "index": 3,
          "name": "Tebing Basal 8 km",
          "elevationMeters": 9581,
          "xpReward": 240
        },
        {
          "index": 4,
          "name": "Koridor Aliran Lava",
          "elevationMeters": 10950,
          "xpReward": 250
        },
        {
          "index": 5,
          "name": "Lereng Perisai Bawah",
          "elevationMeters": 12319,
          "xpReward": 260
        },
        {
          "index": 6,
          "name": "Stasiun Oksigen Mars",
          "elevationMeters": 13688,
          "xpReward": 270
        },
        {
          "index": 7,
          "name": "Punggungan Tengah 13 km",
          "elevationMeters": 15056,
          "xpReward": 280
        },
        {
          "index": 8,
          "name": "Lembah Debu Merah",
          "elevationMeters": 16425,
          "xpReward": 290
        },
        {
          "index": 9,
          "name": "Terusan Lava Purba",
          "elevationMeters": 17794,
          "xpReward": 300
        },
        {
          "index": 10,
          "name": "Teras Kaldera Luar",
          "elevationMeters": 19163,
          "xpReward": 310
        },
        {
          "index": 11,
          "name": "Bibir Kaldera 21 km",
          "elevationMeters": 20531,
          "xpReward": 320
        },
        {
          "index": 12,
          "name": "Puncak Kaldera Olympus Mons",
          "elevationMeters": 21900,
          "xpReward": 370
        }
      ]
    }
  ];

  const MOUNTAINS = Object.freeze(
    RAW_MOUNTAINS.map((rawMtn) => {
      const xpCfg = getMountainXpConfig(rawMtn.level);
      const postCount = Math.max(1, Number(rawMtn.postCount) || (Array.isArray(rawMtn.posts) ? rawMtn.posts.length : 4));
      const calibratedPosts = Object.freeze(
        (Array.isArray(rawMtn.posts) ? rawMtn.posts : []).map((p, idx, arr) =>
          Object.freeze({
            ...p,
            xpReward: idx === arr.length - 1 ? xpCfg.posXp + xpCfg.summitXp : xpCfg.posXp,
          })
        )
      );
      return Object.freeze({
        ...rawMtn,
        posXp: xpCfg.posXp,
        summitXp: xpCfg.summitXp,
        xpReward: postCount * xpCfg.posXp + xpCfg.summitXp,
        posts: calibratedPosts,
      });
    })
  );

  const TOTAL_EXPEDITION_XP_POTENTIAL = MOUNTAINS.reduce((sum, m) => sum + (Number(m.xpReward) || 0), 0);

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

  const TOTAL_MOUNTAINS = MOUNTAINS.length;
  const TOTAL_LEVELS = EXPEDITION_LEVELS.filter((lv) => !lv.isSecret).length;
  const TOTAL_POSTS = MOUNTAINS.reduce((sum, m) => sum + (Number(m.postCount) || 0), 0);
  const EXPEDITION_SCHEMA_VERSION = 3;
  const ISOLATED_PROGRESS_SCOPE = 'mountain_v3';
  const REGULAR_MOUNTAINS = Object.freeze(MOUNTAINS.filter((m) => !m.isSecret && m.id !== 'olympus_mons'));
  const REGULAR_INDEX_BY_ID = Object.freeze(
    REGULAR_MOUNTAINS.reduce((acc, m, idx) => {
      acc[m.id] = idx;
      return acc;
    }, {})
  );
  const LEGACY_MOUNTAIN_POST_COUNTS = Object.freeze({
    wycheproof: 3,
    nglanggeran: 3,
    bromo: 3,
    prau: 3,
    papandayan: 3,
    gede: 3,
    merbabu: 3,
    slamet: 4,
    semeru: 4,
    rinjani: 4,
    fuji: 4,
    kerinci: 4,
    kinabalu: 4,
    matterhorn: 4,
    mont_blanc: 4,
    carstensz: 4,
    elbrus: 4,
    kilimanjaro: 4,
    denali: 4,
    ojos_del_salado: 4,
    aconcagua: 4,
    annapurna: 4,
    makalu: 5,
    lhotse: 5,
    k2: 5,
    everest: 6,
    olympus_mons: 7,
  });
  const LEGACY_MOUNTAIN_IDS = Object.freeze(Object.keys(LEGACY_MOUNTAIN_POST_COUNTS));
  const MOUNTAIN_REWARD_ID_SET = new Set(
    MOUNTAINS.map((m) => m.unlockAvatarRewardId).filter(Boolean)
  );
  const STEP_TYPES_REF = Object.freeze(['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss']);

  function isLegacyMountainId(mountainId) {
    return Object.prototype.hasOwnProperty.call(LEGACY_MOUNTAIN_POST_COUNTS, String(mountainId || '').trim());
  }

  function calcStars(accuracyPct) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(accuracyPct) || 0)));
    if (pct >= STAR_THRESHOLDS[3]) return 3;
    if (pct >= STAR_THRESHOLDS[2]) return 2;
    if (pct >= STAR_THRESHOLDS[1]) return 1;
    return 0;
  }

  function createEmptyMountainEntry() {
    return {
      completedPos: 0,
      posStars: {},
      posAccuracy: {},
      stars: 0,
      conquered: false,
      conqueredAt: null,
      bestTimeMs: null,
      endlessWave: 0,
      rewardClaimed: false,
      chapters: {},
      progressScope: ISOLATED_PROGRESS_SCOPE,
      isolated: true,
    };
  }

  function sanitizeChaptersBag(rawChapters, maxPostCount) {
    const out = {};
    if (!rawChapters || typeof rawChapters !== 'object') return out;
    Object.entries(rawChapters).forEach(([k, v]) => {
      const pNum = Number(k);
      if (!Number.isFinite(pNum) || pNum < 1 || (maxPostCount && pNum > maxPostCount)) return;
      if (!v || typeof v !== 'object') return;
      const completedSteps = Array.from(
        new Set(
          (Array.isArray(v.completedSteps) ? v.completedSteps : [])
            .map((s) => String(s || '').trim())
            .filter(Boolean)
        )
      );
      const stepStars = {};
      Object.entries(v.stepStars || {}).forEach(([sk, sv]) => {
        const n = Number(sv);
        if (Number.isFinite(n) && n >= 0) stepStars[String(sk)] = Math.min(3, Math.round(n));
      });
      const stepAccuracy = {};
      Object.entries(v.stepAccuracy || {}).forEach(([sk, sv]) => {
        const n = Number(sv);
        if (Number.isFinite(n) && n >= 0) stepAccuracy[String(sk)] = Math.min(100, Math.round(n));
      });
      if (
        completedSteps.length === 0 &&
        Object.keys(stepStars).length === 0 &&
        Object.keys(stepAccuracy).length === 0 &&
        !v.chestClaimed &&
        !v.jumped
      ) {
        return;
      }
      out[String(pNum)] = {
        completedSteps,
        stepStars,
        stepAccuracy,
        chestClaimed: Boolean(v.chestClaimed),
        jumped: Boolean(v.jumped),
        updatedAt: Math.max(0, Number(v.updatedAt) || 0),
      };
    });
    return out;
  }

  function hasAuthenticMountainPlayEvidence(rawEntry, mountainId) {
    if (!rawEntry || typeof rawEntry !== 'object') return false;
    if (
      rawEntry.derivedFromChapter === true ||
      rawEntry.source === 'legacy_fallback' ||
      rawEntry.source === 'chapter_sync'
    ) {
      return false;
    }
    const mid = String(mountainId || '').trim();
    if (!mid || !MOUNTAIN_BY_ID[mid]) return false;

    const rawCompletedPos = Math.max(
      Number(rawEntry.completedPos) || 0,
      Number(rawEntry.completed_pos) || 0,
      Number(rawEntry.best_pos) || 0,
      Number(rawEntry.current_pos) || 0,
      Number(rawEntry.pos) || 0
    );
    const rawStars = Math.max(Number(rawEntry.stars) || 0, Number(rawEntry.star) || 0);
    const rawConqueredFlag = Boolean(
      rawEntry.conqueredAt ||
      rawEntry.conquered_at ||
      rawEntry.conquered === true ||
      rawEntry.completed === true ||
      rawEntry.summit_reached === true ||
      Number(rawEntry.summits) > 0 ||
      rawEntry.rewardClaimed === true ||
      rawEntry.reward_claimed === true
    );
    const rawPosStars = rawEntry.posStars || rawEntry.pos_stars || {};
    const rawPosAcc = rawEntry.posAccuracy || rawEntry.pos_accuracy || {};
    const rawChapters = rawEntry.chapters && typeof rawEntry.chapters === 'object' ? rawEntry.chapters : {};
    const hasAnyPosStar = Object.values(rawPosStars).some((v) => Number(v) >= 1);
    const hasAnyChapterStep = Object.values(rawChapters).some(
      (ch) => ch && typeof ch === 'object' && Array.isArray(ch.completedSteps) && ch.completedSteps.length > 0
    );

    if (rawCompletedPos <= 0 && rawStars <= 0 && !rawConqueredFlag && !hasAnyPosStar && !hasAnyChapterStep) {
      return false;
    }

    // Legacy 27 mountains are always preserved as historical progress.
    if (isLegacyMountainId(mid)) {
      return true;
    }

    // 30 newly inserted mountains require authentic per-mountainId evidence.
    if (rawEntry.progressScope === ISOLATED_PROGRESS_SCOPE || rawEntry.isolated === true) {
      return true;
    }
    const hasBestTime =
      Number(rawEntry.bestTimeMs ?? rawEntry.best_time_ms) > 0 ||
      Number(rawEntry.best_time_sec) > 0;
    const hasPosAccuracy = Object.values(rawPosAcc).some((v) => Number(v) > 0);
    let hasChapterStepAcc = false;
    let hasPartialRealStepTs = false;
    Object.values(rawChapters).forEach((ch) => {
      if (!ch || typeof ch !== 'object') return;
      const steps = Array.isArray(ch.completedSteps) ? ch.completedSteps : [];
      if (ch.stepAccuracy && typeof ch.stepAccuracy === 'object') {
        if (Object.values(ch.stepAccuracy).some((v) => Number(v) > 0)) {
          hasChapterStepAcc = true;
        }
      }
      if (Number(ch.updatedAt) > 0 && steps.length > 0 && !steps.includes('boss')) {
        hasPartialRealStepTs = true;
      }
    });

    if (hasBestTime || hasPosAccuracy || hasChapterStepAcc) {
      return true;
    }
    if (rawCompletedPos <= 0 && rawStars <= 0 && !rawConqueredFlag && hasPartialRealStepTs) {
      return true;
    }
    return false;
  }

  function reconcileMountainEntry(mountainId, rawEntry) {
    const mid = String(mountainId || '').trim();
    const meta = MOUNTAIN_BY_ID[mid];
    if (!meta || !rawEntry || typeof rawEntry !== 'object') {
      return createEmptyMountainEntry();
    }
    if (!hasAuthenticMountainPlayEvidence(rawEntry, mid)) {
      return createEmptyMountainEntry();
    }

    const postCount = Math.max(1, Number(meta.postCount) || 4);
    const rawPosStars = rawEntry.posStars || rawEntry.pos_stars || {};
    const rawPosAcc = rawEntry.posAccuracy || rawEntry.pos_accuracy || {};
    const chapters = sanitizeChaptersBag(rawEntry.chapters, postCount);

    const posStars = {};
    Object.entries(rawPosStars).forEach(([k, v]) => {
      const pNum = Number(k);
      const val = Math.min(3, Math.round(Number(v) || 0));
      if (Number.isFinite(pNum) && pNum >= 1 && pNum <= postCount && val >= 1) {
        posStars[String(pNum)] = val;
      }
    });

    const posAccuracy = {};
    Object.entries(rawPosAcc).forEach(([k, v]) => {
      const pNum = Number(k);
      const val = Math.min(100, Math.round(Number(v) || 0));
      if (Number.isFinite(pNum) && pNum >= 1 && pNum <= postCount && val > 0) {
        posAccuracy[String(pNum)] = val;
      }
    });

    let maxPosFromStars = 0;
    Object.entries(posStars).forEach(([k, v]) => {
      const pNum = Number(k) || 0;
      if (pNum >= 1 && pNum <= postCount && Number(v) >= 1 && pNum > maxPosFromStars) {
        maxPosFromStars = pNum;
      }
    });

    let maxPosFromChapters = 0;
    Object.entries(chapters).forEach(([k, ch]) => {
      const pNum = Number(k) || 0;
      if (pNum < 1 || pNum > postCount || !ch) return;
      const steps = Array.isArray(ch.completedSteps) ? ch.completedSteps : [];
      const bossDone = steps.includes('boss') || Boolean(ch.jumped) || steps.length >= STEP_TYPES_REF.length;
      if (bossDone) {
        if (pNum > maxPosFromChapters) maxPosFromChapters = pNum;
        const bossStar = Math.max(Number(ch.stepStars && ch.stepStars.boss) || 0, 1);
        posStars[String(pNum)] = Math.max(Number(posStars[String(pNum)]) || 0, bossStar);
        if (Number(ch.stepAccuracy && ch.stepAccuracy.boss) > 0) {
          posAccuracy[String(pNum)] = Math.max(
            Number(posAccuracy[String(pNum)]) || 0,
            Number(ch.stepAccuracy.boss)
          );
        }
      }
    });

    const rawCompletedPos = Math.max(
      Number(rawEntry.completedPos) || 0,
      Number(rawEntry.completed_pos) || 0,
      Number(rawEntry.best_pos) || 0,
      Number(rawEntry.current_pos) || 0,
      Number(rawEntry.pos) || 0
    );
    let completedPos = Math.min(postCount, Math.max(rawCompletedPos, maxPosFromStars, maxPosFromChapters));
    let stars = Math.max(0, Math.min(3, Math.round(Math.max(Number(rawEntry.stars) || 0, Number(rawEntry.star) || 0))));
    const conqueredAtRaw = rawEntry.conqueredAt || rawEntry.conquered_at || null;
    const wasConquered = Boolean(
      stars >= 1 ||
      conqueredAtRaw ||
      rawEntry.conquered === true ||
      rawEntry.completed === true ||
      rawEntry.summit_reached === true ||
      Number(rawEntry.summits) > 0 ||
      rawEntry.rewardClaimed === true ||
      rawEntry.reward_claimed === true
    );

    let everyPostStarred = true;
    for (let p = 1; p <= postCount; p += 1) {
      if ((Number(posStars[String(p)]) || 0) < 1) {
        everyPostStarred = false;
        break;
      }
    }
    if (everyPostStarred) {
      completedPos = postCount;
    }
    const allPostsCleared = completedPos >= postCount;

    // Invariant 1: Completing all posts MUST award at least 1 star (never 4/4 Pos with 0 stars).
    if (allPostsCleared && stars < 1) {
      let accSum = 0;
      let accCount = 0;
      for (let p = 1; p <= postCount; p += 1) {
        const pk = String(p);
        const pAcc = Number(posAccuracy[pk]) || 0;
        if (pAcc > 0) {
          accSum += pAcc;
          accCount += 1;
        } else {
          const pSt = Number(posStars[pk]) || 0;
          if (pSt >= 3) { accSum += 95; accCount += 1; }
          else if (pSt === 2) { accSum += 80; accCount += 1; }
          else if (pSt === 1) { accSum += 65; accCount += 1; }
        }
      }
      const avgAcc = accCount > 0 ? accSum / accCount : 65;
      stars = Math.max(1, calcStars(avgAcc));
    }

    // Invariant 2: Conquered mountains MUST keep stars >= 1 and completedPos >= 1
    // (reconstruct legacy post count if completedPos was 0 while keeping new extra posts playable).
    if (wasConquered) {
      stars = Math.max(1, Math.min(3, stars));
      if (completedPos <= 0) {
        const legacyBase = LEGACY_MOUNTAIN_POST_COUNTS[mid] || postCount;
        completedPos = Math.min(postCount, Math.max(1, legacyBase));
      }
    }

    // Invariant 3: Pos 1..completedPos always carry >= 1 posStar so world map and trail view match 100%.
    if (completedPos > 0) {
      for (let p = 1; p <= completedPos; p += 1) {
        const pk = String(p);
        if ((Number(posStars[pk]) || 0) < 1) {
          posStars[pk] = 1;
        }
      }
    }

    const conquered = stars >= 1;
    const bestTimeMs =
      Number(rawEntry.bestTimeMs ?? rawEntry.best_time_ms) > 0
        ? Math.round(Number(rawEntry.bestTimeMs ?? rawEntry.best_time_ms))
        : Number(rawEntry.best_time_sec) > 0
          ? Math.round(Number(rawEntry.best_time_sec) * 1000)
          : null;

    return {
      completedPos,
      posStars,
      posAccuracy,
      stars,
      conquered,
      conqueredAt: conquered ? conqueredAtRaw : null,
      bestTimeMs,
      endlessWave: Math.max(0, Math.round(Number(rawEntry.endlessWave ?? rawEntry.endless_wave) || 0)),
      rewardClaimed: conquered ? true : Boolean(rawEntry.rewardClaimed ?? rawEntry.reward_claimed),
      chapters,
      progressScope: ISOLATED_PROGRESS_SCOPE,
      isolated: true,
    };
  }

  function hasMountainConquered(entry) {
    if (!entry || typeof entry !== 'object') return false;
    return Number(entry.stars) >= 1 || entry.conquered === true;
  }

  function getMountainEntry(progressMap, mountainId) {
    const safe = progressMap && typeof progressMap === 'object' ? progressMap : {};
    const raw =
      safe.mountains && typeof safe.mountains === 'object'
        ? safe.mountains[mountainId]
        : safe[mountainId];
    return reconcileMountainEntry(mountainId, raw);
  }

  function sanitizeExpeditionProgress(progressMap) {
    const safe = progressMap && typeof progressMap === 'object' ? progressMap : {};
    const rawBag =
      safe.mountains && typeof safe.mountains === 'object' ? safe.mountains : safe;
    const mountains = {};
    const conqueredRewardSet = new Set();

    MOUNTAINS.forEach((m) => {
      const raw = rawBag && typeof rawBag === 'object' ? rawBag[m.id] : null;
      if (!raw || typeof raw !== 'object') return;
      const clean = reconcileMountainEntry(m.id, raw);
      const hasAnyProgress =
        clean.completedPos > 0 ||
        clean.stars >= 1 ||
        clean.conquered ||
        Object.keys(clean.chapters || {}).length > 0;
      if (!hasAnyProgress) return;
      mountains[m.id] = clean;
      if (clean.conquered && m.unlockAvatarRewardId) {
        conqueredRewardSet.add(m.unlockAvatarRewardId);
      }
    });

    const explicitRewards = Array.isArray(safe.unlockedRewards) ? safe.unlockedRewards : [];
    const unlockedRewards = Array.from(
      new Set([
        ...explicitRewards.filter((rid) => !MOUNTAIN_REWARD_ID_SET.has(rid) || conqueredRewardSet.has(rid)),
        ...conqueredRewardSet,
      ])
    );

    const rawSeen = safe.seenStories && typeof safe.seenStories === 'object' ? safe.seenStories : {};
    const seenStories = {
      levels: Array.isArray(rawSeen.levels) ? Array.from(new Set(rawSeen.levels)) : [],
      summits: Array.isArray(rawSeen.summits) ? Array.from(new Set(rawSeen.summits)) : [],
    };

    return {
      schemaVersion: EXPEDITION_SCHEMA_VERSION,
      mountains,
      unlockedRewards,
      seenStories,
    };
  }

  function getHighestConqueredRegularIndex(progressMap) {
    let highest = -1;
    for (let i = 0; i < REGULAR_MOUNTAINS.length; i += 1) {
      const entry = getMountainEntry(progressMap, REGULAR_MOUNTAINS[i].id);
      if (hasMountainConquered(entry)) highest = i;
    }
    return highest;
  }

  function isMountainUnlocked(mountainId, progressMap) {
    const mtn = MOUNTAIN_BY_ID[mountainId];
    if (!mtn) return false;
    const ownEntry = getMountainEntry(progressMap, mtn.id);
    if (mtn.isSecret || mtn.id === 'olympus_mons') {
      if (hasMountainConquered(ownEntry) || ownEntry.completedPos >= 1) return true;
      const ev = getMountainEntry(progressMap, 'everest');
      return hasMountainConquered(ev);
    }
    const idx = REGULAR_INDEX_BY_ID[mtn.id];
    if (idx === undefined) return false;
    if (idx === 0) return true;
    if (hasMountainConquered(ownEntry) || ownEntry.completedPos >= 1) return true;
    const prev = REGULAR_MOUNTAINS[idx - 1];
    if (prev && hasMountainConquered(getMountainEntry(progressMap, prev.id))) return true;
    const highestConqueredIdx = getHighestConqueredRegularIndex(progressMap);
    if (highestConqueredIdx >= 0 && idx < highestConqueredIdx) return true;
    return false;
  }

  function findActiveMountainTarget(progressMap) {
    const safeProg = progressMap && typeof progressMap === 'object' ? progressMap : { mountains: {} };
    if (!MOUNTAINS.length) return null;

    // 1. Unlocked mountain currently in progress (completedPos > 0 && !conquered)
    for (let i = 0; i < MOUNTAINS.length; i += 1) {
      const mtn = MOUNTAINS[i];
      if (!isMountainUnlocked(mtn.id, safeProg)) continue;
      const entry = getMountainEntry(safeProg, mtn.id);
      if (entry.completedPos > 0 && !hasMountainConquered(entry)) {
        return mtn;
      }
    }

    // 2. Leading frontier mountain right after highestConqueredIdx
    const highestConqueredIdx = getHighestConqueredRegularIndex(safeProg);
    if (highestConqueredIdx < 0) {
      return REGULAR_MOUNTAINS[0] || MOUNTAINS[0];
    }
    if (highestConqueredIdx < REGULAR_MOUNTAINS.length - 1) {
      const frontier = REGULAR_MOUNTAINS[highestConqueredIdx + 1];
      if (frontier && isMountainUnlocked(frontier.id, safeProg) && !hasMountainConquered(getMountainEntry(safeProg, frontier.id))) {
        return frontier;
      }
    } else {
      const olympus = MOUNTAIN_BY_ID.olympus_mons;
      if (olympus && isMountainUnlocked(olympus.id, safeProg) && !hasMountainConquered(getMountainEntry(safeProg, olympus.id))) {
        return olympus;
      }
    }

    // 3. Any remaining unlocked unconquered mountain (sweeps inserted mountains after frontier)
    for (let i = 0; i < MOUNTAINS.length; i += 1) {
      const mtn = MOUNTAINS[i];
      if (!isMountainUnlocked(mtn.id, safeProg)) continue;
      if (!hasMountainConquered(getMountainEntry(safeProg, mtn.id))) {
        return mtn;
      }
    }

    // 4. Fallback #57 Olympus Mons when all 57 mountains are conquered
    return MOUNTAIN_BY_ID.olympus_mons || MOUNTAINS[MOUNTAINS.length - 1];
  }

  function getQuestionsCountForMountain(mountain) {
    const mtn = typeof mountain === 'string' ? MOUNTAIN_BY_ID[mountain] : mountain;
    if (!mtn) return 5;
    const lv = LEVEL_BY_NUM[mtn.level];
    return (lv && lv.questionsPerPos) || (mtn.level <= 6 ? 5 : mtn.level <= 14 ? 6 : 7);
  }

  function summarizeExpedition(progressMap) {
    let conqueredCount = 0;
    let totalStars = 0;
    let totalPostsCleared = 0;
    let maxElevation = 0;
    const conqueredRewards = new Set();
    const earthTotal = REGULAR_MOUNTAINS.length;

    MOUNTAINS.forEach((m) => {
      const e = getMountainEntry(progressMap, m.id);
      totalPostsCleared += Math.min(m.postCount, e.completedPos);
      if (hasMountainConquered(e)) {
        conqueredCount += 1;
        totalStars += Math.max(1, Math.min(3, e.stars));
        if (!m.isSecret && m.elevationMeters > maxElevation) maxElevation = m.elevationMeters;
        if (m.unlockAvatarRewardId) conqueredRewards.add(m.unlockAvatarRewardId);
      }
    });

    const explicitRewards = Array.isArray(progressMap && progressMap.unlockedRewards)
      ? progressMap.unlockedRewards.filter((rid) => !MOUNTAIN_REWARD_ID_SET.has(rid) || conqueredRewards.has(rid))
      : [];
    const unlockedRewards = Array.from(new Set([...explicitRewards, ...conqueredRewards]));

    return {
      conqueredCount,
      earthTotal,
      totalMountains: MOUNTAINS.length,
      totalLevels: TOTAL_LEVELS,
      totalPosts: TOTAL_POSTS,
      totalPostsCleared,
      totalStars,
      maxStars: MOUNTAINS.length * 3,
      maxElevation,
      highestConqueredIdx: getHighestConqueredRegularIndex(progressMap),
      olympusUnlocked: isMountainUnlocked('olympus_mons', progressMap),
      unlockedRewards,
    };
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
    const postsArr = Array.isArray(mtn.posts) ? mtn.posts : [];
    for (let i = 1; i <= total; i += 1) {
      const isSummit = i === total;
      const postDef = postsArr[i - 1] || null;
      const frac = 0.25 + (0.75 * i) / total;
      const posRaw = t('mtn.posNodeLabel', { pos: i });
      const posLabel = posRaw && posRaw !== 'mtn.posNodeLabel' ? posRaw : `Pos ${i}`;
      const authenticName = postDef && postDef.name ? postDef.name : (isSummit ? `${summitWord} ${mtnName}` : posLabel);
      const elevVal = postDef && Number.isFinite(postDef.elevationMeters)
        ? postDef.elevationMeters
        : (isSummit ? mtn.elevationMeters : Math.round(mtn.elevationMeters * frac));
      nodes.push({
        index: i,
        type: isSummit ? 'summit' : 'checkpoint',
        label: isSummit ? (mtn.isEndless ? `${summitWord} Endless` : authenticName) : authenticName,
        title: isSummit
          ? (mtn.isEndless ? `${summitWord} Endless ${mtnName}` : `${authenticName} (${formatElevation(mtn)})`)
          : `${posLabel} · ${authenticName}`,
        elevation: elevVal,
        xpReward: (postDef && postDef.xpReward) || getMountainXpConfig(mtn).posXp,
        iconKey: isSummit ? 'icon_flag' : 'icon_checkpoint',
      });
    }
    return nodes;
  }

  window.EK.mountainsExpedition = Object.freeze({
    STAR_THRESHOLDS,
    EXPEDITION_LEVELS,
    MOUNTAINS,
    REGULAR_MOUNTAINS,
    TOTAL_MOUNTAINS,
    TOTAL_LEVELS,
    TOTAL_POSTS,
    TOTAL_EXPEDITION_XP_POTENTIAL,
    MOUNTAIN_LEVEL_XP_TABLE,
    EXPEDITION_SCHEMA_VERSION,
    ISOLATED_PROGRESS_SCOPE,
    LEGACY_MOUNTAIN_IDS,
    LEGACY_MOUNTAIN_POST_COUNTS,
    MOUNTAIN_BY_ID,
    LEVEL_BY_NUM,
    getMountainXpConfig,
    calculateMountainPosXp,
    calculateMountainStepXp,
    isLegacyMountainId,
    calcStars,
    hasAuthenticMountainPlayEvidence,
    reconcileMountainEntry,
    hasMountainConquered,
    getMountainEntry,
    sanitizeExpeditionProgress,
    getHighestConqueredRegularIndex,
    isMountainUnlocked,
    findActiveMountainTarget,
    formatElevation,
    buildPosNodes,
    getQuestionsCountForMountain,
    summarizeExpedition,
  });
})();
