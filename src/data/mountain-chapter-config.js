// Konfigurasi Topik 57 Gunung x 3 Kelas, 7-Step per Pos, & Adapter Progres v2 (Web)
(function (root, factory) {
  const api = factory(root);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.data = root.EK.data || {};
    root.EK.mountainChapterConfig = api;
    root.EK.data.mountainChapterConfig = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  const SCHEMA_VERSION = 3;
  const ISOLATED_PROGRESS_SCOPE = 'mountain_v3';
  const BIOMES = Object.freeze(['pine', 'savanna', 'volcanic', 'night', 'snow']);
  const RAKA_POSES = Object.freeze(['raka-campfire', 'raka-map', 'raka-climb', 'raka-summit']);
  const STEP_TYPES = Object.freeze(['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss']);
  const STAR_THRESHOLDS = Object.freeze({ 1: 60, 2: 80, 3: 95 });

  function buildRakaPoseMap(postCount) {
    const total = Math.max(3, Number(postCount) || 3);
    const map = { 0: 'raka-campfire' };
    for (let pos = 1; pos <= total; pos += 1) {
      if (pos === total) map[pos] = 'raka-summit';
      else if (pos === 1) map[pos] = 'raka-map';
      else if (total >= 6 && pos === Math.ceil(total / 2)) map[pos] = 'raka-campfire';
      else map[pos] = 'raka-climb';
    }
    return Object.freeze(map);
  }

  function makeMountainConfig({
    mountainId,
    level,
    postCount,
    difficultyTier,
    biome,
    isEndless = false,
    g10,
    g11,
    g12,
  }) {
    const chapterTitleByGrade = Object.freeze({
      10: g10.title,
      11: g11.title,
      12: g12.title,
    });
    const grades = Object.freeze({
      10: Object.freeze({
        chapterTitle: g10.title,
        primaryTopics: Object.freeze(g10.primary.slice()),
        fallbackTopics: Object.freeze(g10.fallback.slice()),
        curriculumChapterIds: Object.freeze(g10.chapters.slice()),
      }),
      11: Object.freeze({
        chapterTitle: g11.title,
        primaryTopics: Object.freeze(g11.primary.slice()),
        fallbackTopics: Object.freeze(g11.fallback.slice()),
        curriculumChapterIds: Object.freeze(g11.chapters.slice()),
      }),
      12: Object.freeze({
        chapterTitle: g12.title,
        primaryTopics: Object.freeze(g12.primary.slice()),
        fallbackTopics: Object.freeze(g12.fallback.slice()),
        curriculumChapterIds: Object.freeze(g12.chapters.slice()),
      }),
    });
    return Object.freeze({
      mountainId,
      level,
      postCount,
      difficultyTier,
      isEndless,
      biome,
      rakaPose: buildRakaPoseMap(postCount),
      chapterTitleByGrade,
      grades,
    });
  }

  /* Pemetaan 57 Gunung x 3 Kelas (kode subbab terverifikasi dari bank soal) */
  const MOUNTAIN_TOPIC_MAP = Object.freeze({
    wycheproof: makeMountainConfig({
      mountainId: "wycheproof",
      level: 1,
      postCount: 4,
      difficultyTier: 1,
      biome: "savanna",
      g10: {"title":"Kelangkaan & Skala Prioritas","primary":["10.01.02","10.01.04"],"fallback":["10.01.01","10.01.03","10.01.05"],"chapters":["k10-1"]},
      g11: {"title":"Konsep PDB & Pendapatan Nasional","primary":["11.01.01"],"fallback":["11.01.03","11.01.02"],"chapters":["k11-1"]},
      g12: {"title":"Akuntansi sebagai Sistem Informasi","primary":["12.01.03"],"fallback":["12.01.01","12.01.02"],"chapters":["k12-1"]},
    }),
    nglanggeran: makeMountainConfig({
      mountainId: "nglanggeran",
      level: 2,
      postCount: 4,
      difficultyTier: 1,
      biome: "volcanic",
      g10: {"title":"Biaya Peluang & Pilihan Rasional","primary":["10.01.01","10.01.02"],"fallback":["10.01.03","10.01.04","10.01.05"],"chapters":["k10-1"]},
      g11: {"title":"Pertumbuhan & Pembangunan Ekonomi","primary":["11.01.03"],"fallback":["11.01.01","11.01.04"],"chapters":["k11-2"]},
      g12: {"title":"Persamaan Dasar Akuntansi (PDA)","primary":["12.01.01"],"fallback":["12.01.03","12.01.02"],"chapters":["k12-2"]},
    }),
    kelimutu: makeMountainConfig({
      mountainId: "kelimutu",
      level: 2,
      postCount: 4,
      difficultyTier: 1,
      biome: "volcanic",
      g10: {"title":"Masalah Pokok Ekonomi","primary":["10.01.03","10.01.04"],"fallback":["10.01.01","10.01.02","10.01.05"],"chapters":["k10-2"]},
      g11: {"title":"Pendapatan Nasional & Per Kapita","primary":["11.01.01","11.01.03"],"fallback":["11.01.02","11.01.04"],"chapters":["k11-1"]},
      g12: {"title":"Analisis Transaksi & Akun Dasar","primary":["12.01.01","12.01.03"],"fallback":["12.01.02","12.01.04"],"chapters":["k12-2"]},
    }),
    andong: makeMountainConfig({
      mountainId: "andong",
      level: 2,
      postCount: 4,
      difficultyTier: 1,
      biome: "savanna",
      g10: {"title":"Sistem Ekonomi & Peran Negara","primary":["10.01.05","10.01.03"],"fallback":["10.01.01","10.01.02","10.01.04"],"chapters":["k10-2"]},
      g11: {"title":"Indikator Pembangunan & IPM","primary":["11.01.03","11.01.04"],"fallback":["11.01.01","11.01.05"],"chapters":["k11-2"]},
      g12: {"title":"Saldo Normal & Jurnal Umum Awal","primary":["12.01.02","12.01.03"],"fallback":["12.01.01","12.01.04"],"chapters":["k12-3"]},
    }),
    tangkuban_perahu: makeMountainConfig({
      mountainId: "tangkuban_perahu",
      level: 3,
      postCount: 4,
      difficultyTier: 2,
      biome: "volcanic",
      g10: {"title":"Pelaku Ekonomi & Arus Melingkar","primary":["10.02.06","10.01.05"],"fallback":["10.02.05","10.03.06","10.01.03"],"chapters":["k10-4"]},
      g11: {"title":"Angkatan Kerja & Pasar Tenaga Kerja","primary":["11.01.05"],"fallback":["11.01.03","11.01.04"],"chapters":["k11-3"]},
      g12: {"title":"Jurnal Umum Perusahaan Jasa","primary":["12.01.02"],"fallback":["12.01.01","12.01.03"],"chapters":["k12-3"]},
    }),
    salak: makeMountainConfig({
      mountainId: "salak",
      level: 3,
      postCount: 4,
      difficultyTier: 2,
      biome: "pine",
      g10: {"title":"Kegiatan Produksi & Konsumsi","primary":["10.03.06","10.02.06"],"fallback":["10.03.03","10.03.05","10.02.05"],"chapters":["k10-3","k10-4"]},
      g11: {"title":"Jenis Pengangguran & Upah","primary":["11.01.05","11.01.04"],"fallback":["11.01.03","11.01.01"],"chapters":["k11-3"]},
      g12: {"title":"Posting Buku Besar & Neraca Saldo","primary":["12.01.02","12.01.04"],"fallback":["12.01.01","12.01.03"],"chapters":["k12-3"]},
    }),
    bromo: makeMountainConfig({
      mountainId: "bromo",
      level: 3,
      postCount: 4,
      difficultyTier: 2,
      biome: "volcanic",
      g10: {"title":"Masalah Pokok & Mekanisme Pasar","primary":["10.01.03","10.02.05"],"fallback":["10.01.05","10.02.03","10.02.06"],"chapters":["k10-2","k10-5"]},
      g11: {"title":"Ketenagakerjaan & Pengangguran","primary":["11.01.05"],"fallback":["11.01.03","11.01.04"],"chapters":["k11-3"]},
      g12: {"title":"Jurnal Umum & Buku Besar Jasa","primary":["12.01.02"],"fallback":["12.01.01","12.01.04"],"chapters":["k12-3"]},
    }),
    ijen: makeMountainConfig({
      mountainId: "ijen",
      level: 4,
      postCount: 5,
      difficultyTier: 2,
      biome: "volcanic",
      g10: {"title":"Hukum Permintaan & Penawaran","primary":["10.02.05","10.02.03"],"fallback":["10.02.04","10.02.06","10.02.02"],"chapters":["k10-5"]},
      g11: {"title":"Konsep & Penyebab Inflasi","primary":["11.02.02","11.02.03"],"fallback":["11.02.01","11.03.02"],"chapters":["k11-4"]},
      g12: {"title":"Analisis Neraca Saldo & Bukti Transaksi","primary":["12.01.04","12.01.02"],"fallback":["12.01.01","12.01.03"],"chapters":["k12-3"]},
    }),
    prau: makeMountainConfig({
      mountainId: "prau",
      level: 4,
      postCount: 5,
      difficultyTier: 2,
      biome: "savanna",
      g10: {"title":"Pelaku Ekonomi & Circular Flow","primary":["10.02.06","10.03.06"],"fallback":["10.02.05","10.02.03","10.01.02"],"chapters":["k10-4"]},
      g11: {"title":"Indeks Harga & Dampak Inflasi","primary":["11.02.02","11.02.01"],"fallback":["11.02.03","11.03.02"],"chapters":["k11-4"]},
      g12: {"title":"Analisis Transaksi & Neraca Saldo","primary":["12.01.01","12.01.04"],"fallback":["12.01.02","12.01.03"],"chapters":["k12-2","k12-3"]},
    }),
    papandayan: makeMountainConfig({
      mountainId: "papandayan",
      level: 4,
      postCount: 5,
      difficultyTier: 2,
      biome: "pine",
      g10: {"title":"Uang & Sistem Pembayaran Modern","primary":["10.05.02","10.05.03","10.05.01"],"fallback":["10.04.01","10.04.02"],"chapters":["k10-8"]},
      g11: {"title":"Struktur & Fungsi APBN/APBD","primary":["11.05.01"],"fallback":["11.05.04","11.05.05"],"chapters":["k11-6"]},
      g12: {"title":"Syarat Penyerahan & Pembayaran Dagang","primary":["12.02.01","12.02.02"],"fallback":["12.02.04","12.02.03"],"chapters":["k12-6"]},
    }),
    cikuray: makeMountainConfig({
      mountainId: "cikuray",
      level: 5,
      postCount: 5,
      difficultyTier: 3,
      biome: "pine",
      g10: {"title":"Bank Sentral & Alat Pembayaran","primary":["10.05.01","10.05.02"],"fallback":["10.05.03","10.04.01","10.04.02"],"chapters":["k10-8"]},
      g11: {"title":"Penerimaan & Belanja APBN","primary":["11.05.01","11.05.05"],"fallback":["11.05.04","11.05.03"],"chapters":["k11-6"]},
      g12: {"title":"Karakteristik Perusahaan Dagang","primary":["12.02.01","12.02.04"],"fallback":["12.02.02","12.02.03"],"chapters":["k12-6"]},
    }),
    merapi: makeMountainConfig({
      mountainId: "merapi",
      level: 5,
      postCount: 5,
      difficultyTier: 3,
      biome: "volcanic",
      g10: {"title":"Perbankan & Stabilitas Sistem Keuangan","primary":["10.04.01","10.04.02"],"fallback":["10.04.03","10.04.04","10.05.01"],"chapters":["k10-7"]},
      g11: {"title":"Sistem Perpajakan & Fungsi Pajak","primary":["11.05.04","11.05.03"],"fallback":["11.05.01","11.05.02"],"chapters":["k11-7"]},
      g12: {"title":"Ekonomi Digital & Sistem Pembayaran","primary":["12.03.01","12.03.02"],"fallback":["12.03.04","12.01.03"],"chapters":["k12-9"]},
    }),
    gede: makeMountainConfig({
      mountainId: "gede",
      level: 5,
      postCount: 5,
      difficultyTier: 3,
      biome: "pine",
      g10: {"title":"OJK, Perbankan & IKNB","primary":["10.04.01","10.04.02","10.04.04"],"fallback":["10.04.03","10.05.01","10.05.02"],"chapters":["k10-7"]},
      g11: {"title":"Asas & Sistem Perpajakan","primary":["11.05.04","11.05.03"],"fallback":["11.05.01","11.05.02"],"chapters":["k11-7"]},
      g12: {"title":"Ekonomi Digital, E-Commerce & Fintech","primary":["12.03.01","12.03.02","12.03.04"],"fallback":["12.01.03","12.05.01"],"chapters":["k12-9"]},
    }),
    agung: makeMountainConfig({
      mountainId: "agung",
      level: 6,
      postCount: 5,
      difficultyTier: 3,
      biome: "volcanic",
      g10: {"title":"Badan Usaha BUMN, BUMD & BUMS","primary":["10.06.01","10.06.02"],"fallback":["10.06.03","10.04.05"],"chapters":["k10-9"]},
      g11: {"title":"Kerja Sama Ekonomi Internasional","primary":["11.04.05","11.04.04"],"fallback":["11.04.01","11.04.03"],"chapters":["k11-8"]},
      g12: {"title":"Dasar Perdagangan Internasional","primary":["12.05.01"],"fallback":["12.05.02","12.03.01"],"chapters":["k12-10"]},
    }),
    ciremai: makeMountainConfig({
      mountainId: "ciremai",
      level: 6,
      postCount: 5,
      difficultyTier: 3,
      biome: "pine",
      g10: {"title":"Fungsi Manajemen POAC & Unsur 6M","primary":["10.06.03","10.06.01"],"fallback":["10.06.02","10.04.05"],"chapters":["k10-11","k10-9"]},
      g11: {"title":"Proteksi & Kebijakan Perdagangan","primary":["11.04.04","11.04.01"],"fallback":["11.04.05","11.04.03"],"chapters":["k11-8"]},
      g12: {"title":"Ekspor Impor & Keunggulan Dagang","primary":["12.05.01","12.05.02"],"fallback":["12.03.04","12.03.01"],"chapters":["k12-10"]},
    }),
    merbabu: makeMountainConfig({
      mountainId: "merbabu",
      level: 6,
      postCount: 5,
      difficultyTier: 3,
      biome: "savanna",
      g10: {"title":"Badan Usaha & Manajemen POAC","primary":["10.06.01","10.06.03"],"fallback":["10.06.02","10.04.05"],"chapters":["k10-9","k10-11"]},
      g11: {"title":"Kerja Sama & Proteksi Perdagangan","primary":["11.04.05","11.04.04"],"fallback":["11.04.01","11.04.03"],"chapters":["k11-8"]},
      g12: {"title":"Dasar Perdagangan Internasional","primary":["12.05.01"],"fallback":["12.05.02","12.03.01"],"chapters":["k12-10"]},
    }),
    sindoro: makeMountainConfig({
      mountainId: "sindoro",
      level: 7,
      postCount: 5,
      difficultyTier: 4,
      biome: "volcanic",
      g10: {"title":"Kurva Permintaan & Penawaran","primary":["10.02.05","10.02.03"],"fallback":["10.02.04","10.02.02","10.02.06"],"chapters":["k10-5"]},
      g11: {"title":"Komponen PDB & Pendapatan Nasional","primary":["11.01.01","11.01.02"],"fallback":["11.01.03","11.01.04"],"chapters":["k11-1"]},
      g12: {"title":"Jurnal Penyesuaian Perlengkapan & Beban","primary":["12.01.05"],"fallback":["12.01.04","12.01.06"],"chapters":["k12-4"]},
    }),
    lawu: makeMountainConfig({
      mountainId: "lawu",
      level: 7,
      postCount: 5,
      difficultyTier: 4,
      biome: "pine",
      g10: {"title":"Harga Keseimbangan & Surplus Pasar","primary":["10.02.03","10.02.04"],"fallback":["10.02.05","10.02.02","10.02.01"],"chapters":["k10-5"]},
      g11: {"title":"Distribusi Pendapatan & Rasio Gini","primary":["11.01.04","11.01.01"],"fallback":["11.01.02","11.01.03"],"chapters":["k11-1"]},
      g12: {"title":"Jurnal Penyesuaian Penyusutan & Akrual","primary":["12.01.05","12.01.06"],"fallback":["12.01.04","12.01.07"],"chapters":["k12-4"]},
    }),
    sumbing: makeMountainConfig({
      mountainId: "sumbing",
      level: 7,
      postCount: 5,
      difficultyTier: 4,
      biome: "volcanic",
      g10: {"title":"Elastisitas Harga & Penerimaan Total","primary":["10.02.02","10.02.03"],"fallback":["10.02.01","10.02.04","10.02.05"],"chapters":["k10-5"]},
      g11: {"title":"Perhitungan NNP, NNI, PI & DI","primary":["11.01.02","11.01.01"],"fallback":["11.01.03","11.01.04"],"chapters":["k11-1"]},
      g12: {"title":"Kertas Kerja 10 Kolom Jasa","primary":["12.01.06","12.01.05"],"fallback":["12.01.04","12.01.07"],"chapters":["k12-4"]},
    }),
    slamet: makeMountainConfig({
      mountainId: "slamet",
      level: 8,
      postCount: 6,
      difficultyTier: 4,
      biome: "volcanic",
      g10: {"title":"Permintaan & Penawaran Pasar","primary":["10.02.05","10.02.03"],"fallback":["10.02.04","10.02.02","10.02.06"],"chapters":["k10-5"]},
      g11: {"title":"Hitungan PDB, GNP hingga DI","primary":["11.01.01","11.01.02"],"fallback":["11.01.03","11.01.04"],"chapters":["k11-1"]},
      g12: {"title":"Jurnal Penyesuaian (AJP) Jasa","primary":["12.01.05"],"fallback":["12.01.04","12.01.06"],"chapters":["k12-4"]},
    }),
    latimojong: makeMountainConfig({
      mountainId: "latimojong",
      level: 8,
      postCount: 6,
      difficultyTier: 4,
      biome: "pine",
      g10: {"title":"Intervensi Harga: Floor & Ceiling Price","primary":["10.02.04","10.02.03"],"fallback":["10.02.01","10.02.05","10.02.02"],"chapters":["k10-5"]},
      g11: {"title":"Ketimpangan, Kurva Lorenz & Kemiskinan","primary":["11.01.04","11.01.03"],"fallback":["11.01.01","11.01.05"],"chapters":["k11-1","k11-2"]},
      g12: {"title":"Laporan Laba Rugi & Perubahan Modal Jasa","primary":["12.01.06","12.01.07"],"fallback":["12.01.05","12.01.04"],"chapters":["k12-5"]},
    }),
    semeru: makeMountainConfig({
      mountainId: "semeru",
      level: 8,
      postCount: 6,
      difficultyTier: 4,
      biome: "pine",
      g10: {"title":"Keseimbangan, Floor & Ceiling Price","primary":["10.02.03","10.02.04","10.02.05"],"fallback":["10.02.01","10.02.02"],"chapters":["k10-5"]},
      g11: {"title":"Rasio Gini, Kurva Lorenz & IPM","primary":["11.01.04","11.01.03"],"fallback":["11.01.01","11.01.05"],"chapters":["k11-1","k11-2"]},
      g12: {"title":"Kertas Kerja & Laporan Keuangan Jasa","primary":["12.01.06"],"fallback":["12.01.05","12.01.07"],"chapters":["k12-4","k12-5"]},
    }),
    rinjani: makeMountainConfig({
      mountainId: "rinjani",
      level: 9,
      postCount: 6,
      difficultyTier: 5,
      biome: "savanna",
      g10: {"title":"Elastisitas Harga, Silang & Pendapatan","primary":["10.02.02","10.02.03"],"fallback":["10.02.01","10.02.04","10.02.05"],"chapters":["k10-5"]},
      g11: {"title":"TPAK, TPT & Sistem Pengupahan","primary":["11.01.05","11.01.04"],"fallback":["11.01.03","11.01.01"],"chapters":["k11-3"]},
      g12: {"title":"Jurnal Penutup & Pembalik Jasa","primary":["12.01.07","12.01.06"],"fallback":["12.01.05","12.01.04"],"chapters":["k12-5"]},
    }),
    fuji: makeMountainConfig({
      mountainId: "fuji",
      level: 9,
      postCount: 6,
      difficultyTier: 5,
      biome: "volcanic",
      g10: {"title":"Koperasi & Perhitungan SHU","primary":["10.04.05"],"fallback":["10.04.01","10.04.02","10.06.01"],"chapters":["k10-10"]},
      g11: {"title":"Indeks Harga & Teori Uang Fisher","primary":["11.02.01","11.02.03"],"fallback":["11.02.02","11.03.02"],"chapters":["k11-4"]},
      g12: {"title":"5 Jurnal Khusus & Buku Pembantu","primary":["12.02.02","12.02.04"],"fallback":["12.02.01","12.02.03"],"chapters":["k12-6"]},
    }),
    kerinci: makeMountainConfig({
      mountainId: "kerinci",
      level: 9,
      postCount: 6,
      difficultyTier: 5,
      biome: "pine",
      g10: {"title":"Pasar Modal & Bank Sentral","primary":["10.04.03","10.05.01","10.05.02"],"fallback":["10.04.01","10.04.02","10.05.03"],"chapters":["k10-7","k10-8"]},
      g11: {"title":"Kebijakan Moneter Bank Sentral","primary":["11.03.02","11.02.02"],"fallback":["11.02.03","11.03.03"],"chapters":["k11-5"]},
      g12: {"title":"Harga Pokok Penjualan (HPP) Dagang","primary":["12.02.03"],"fallback":["12.02.05","12.02.06"],"chapters":["k12-7"]},
    }),
    yushan: makeMountainConfig({
      mountainId: "yushan",
      level: 10,
      postCount: 6,
      difficultyTier: 5,
      biome: "pine",
      g10: {"title":"Pasar Modal, Saham & OJK","primary":["10.04.03","10.04.04"],"fallback":["10.04.01","10.04.02","10.05.01"],"chapters":["k10-7"]},
      g11: {"title":"Instrumen Kebijakan Moneter & Fiskal","primary":["11.03.02","11.03.01"],"fallback":["11.03.03","11.02.03"],"chapters":["k11-5"]},
      g12: {"title":"Jurnal Khusus & HPP Terintegrasi","primary":["12.02.02","12.02.03"],"fallback":["12.02.04","12.02.05"],"chapters":["k12-6","k12-7"]},
    }),
    kinabalu: makeMountainConfig({
      mountainId: "kinabalu",
      level: 10,
      postCount: 6,
      difficultyTier: 5,
      biome: "pine",
      g10: {"title":"Ekonomi Syariah & Akad Bagi Hasil","primary":["10.07.01","10.07.02","10.07.03"],"fallback":["10.04.01","10.04.02","10.04.05"],"chapters":["k10-12"]},
      g11: {"title":"Pasar Modal, Saham & Reksadana","primary":["11.06.01","11.06.02","11.06.03"],"fallback":["11.04.02","11.04.03"],"chapters":["k11-10"]},
      g12: {"title":"Penilaian Persediaan FIFO/LIFO/Average","primary":["12.02.05","12.02.03"],"fallback":["12.02.01","12.02.06"],"chapters":["k12-7"]},
    }),
    mauna_kea: makeMountainConfig({
      mountainId: "mauna_kea",
      level: 10,
      postCount: 6,
      difficultyTier: 5,
      biome: "night",
      g10: {"title":"Akad Muamalah & Lembaga Keuangan Syariah","primary":["10.07.02","10.07.03"],"fallback":["10.07.01","10.04.05","10.04.01"],"chapters":["k10-12"]},
      g11: {"title":"Investasi Efek, Dividen & Risiko Pasar","primary":["11.06.02","11.06.03"],"fallback":["11.06.01","11.04.02"],"chapters":["k11-10"]},
      g12: {"title":"Persediaan Perpetual & Periodik","primary":["12.02.05","12.02.06"],"fallback":["12.02.03","12.02.07"],"chapters":["k12-7","k12-8"]},
    }),
    rainier: makeMountainConfig({
      mountainId: "rainier",
      level: 11,
      postCount: 6,
      difficultyTier: 6,
      biome: "snow",
      g10: {"title":"Teori Perilaku Konsumen & Gossen","primary":["10.03.03","10.03.05"],"fallback":["10.03.02","10.03.06","10.02.02"],"chapters":["k10-3"]},
      g11: {"title":"Perhitungan PPh 21 & PTKP","primary":["11.05.02","11.05.04"],"fallback":["11.05.03","11.05.01"],"chapters":["k11-7"]},
      g12: {"title":"AJP Persediaan & Kertas Kerja Dagang","primary":["12.02.06","12.02.07"],"fallback":["12.02.03","12.02.05"],"chapters":["k12-8"]},
    }),
    whitney: makeMountainConfig({
      mountainId: "whitney",
      level: 11,
      postCount: 6,
      difficultyTier: 6,
      biome: "snow",
      g10: {"title":"Kurva Indiferensi & Garis Anggaran","primary":["10.03.05","10.03.03"],"fallback":["10.03.02","10.03.01"],"chapters":["k10-3"]},
      g11: {"title":"PPN, PBB & Kepatuhan Pajak","primary":["11.05.03","11.05.02"],"fallback":["11.05.04","11.05.05"],"chapters":["k11-7"]},
      g12: {"title":"Laporan Laba Rugi & Penutupan Dagang","primary":["12.02.07","12.02.06"],"fallback":["12.02.03","12.02.05"],"chapters":["k12-8"]},
    }),
    matterhorn: makeMountainConfig({
      mountainId: "matterhorn",
      level: 11,
      postCount: 6,
      difficultyTier: 6,
      biome: "snow",
      g10: {"title":"Perilaku Konsumen: Gossen & Indiferensi","primary":["10.03.03","10.03.05"],"fallback":["10.03.02","10.03.06","10.02.02"],"chapters":["k10-3"]},
      g11: {"title":"Kalkulasi PPh 21, PPN & PBB","primary":["11.05.02","11.05.03","11.05.04"],"fallback":["11.05.01","11.05.05"],"chapters":["k11-7"]},
      g12: {"title":"Kertas Kerja & Penutupan Dagang","primary":["12.02.06","12.02.07"],"fallback":["12.02.03","12.02.05"],"chapters":["k12-8"]},
    }),
    mont_blanc: makeMountainConfig({
      mountainId: "mont_blanc",
      level: 12,
      postCount: 7,
      difficultyTier: 6,
      biome: "snow",
      g10: {"title":"Kurva Biaya Produksi & Titik Impas","primary":["10.03.02","10.03.05","10.03.06"],"fallback":["10.03.01","10.03.03"],"chapters":["k10-3"]},
      g11: {"title":"Kurs Valuta Asing & Devisa","primary":["11.04.02","11.04.03"],"fallback":["11.04.01","11.04.04","11.06.03"],"chapters":["k11-9"]},
      g12: {"title":"Neraca Pembayaran & Kurs Valas","primary":["12.05.02","12.05.01"],"fallback":["12.03.04","UTBK.02.04"],"chapters":["k12-10"]},
    }),
    carstensz: makeMountainConfig({
      mountainId: "carstensz",
      level: 12,
      postCount: 7,
      difficultyTier: 6,
      biome: "night",
      g10: {"title":"Manajemen Bisnis & Konsolidasi Usaha","primary":["10.06.03","10.06.02","10.06.01"],"fallback":["10.04.05","10.03.04"],"chapters":["k10-11","k10-9"]},
      g11: {"title":"Keunggulan Komparatif & Perdagangan","primary":["11.04.01","11.04.04","11.04.05"],"fallback":["11.04.02","11.04.03"],"chapters":["k11-8"]},
      g12: {"title":"Rasio Keuangan & Pajak Digital PMSE","primary":["12.03.02","12.03.04","12.03.01"],"fallback":["12.01.06","12.02.07"],"chapters":["k12-9"]},
    }),
    vinson: makeMountainConfig({
      mountainId: "vinson",
      level: 12,
      postCount: 7,
      difficultyTier: 6,
      biome: "snow",
      g10: {"title":"Efisiensi Produksi & Skala Ekonomi","primary":["10.03.02","10.03.06"],"fallback":["10.03.01","10.03.05","10.06.03"],"chapters":["k10-3"]},
      g11: {"title":"Neraca Pembayaran & Cadangan Devisa","primary":["11.04.03","11.04.02"],"fallback":["11.04.01","11.04.05"],"chapters":["k11-9"]},
      g12: {"title":"Analisis Rasio Likuiditas & Profitabilitas","primary":["12.03.02","12.03.04"],"fallback":["12.01.06","12.02.07"],"chapters":["k12-9"]},
    }),
    kazbek: makeMountainConfig({
      mountainId: "kazbek",
      level: 13,
      postCount: 7,
      difficultyTier: 7,
      biome: "snow",
      g10: {"title":"Pajak Spesifik & Beban Pajak Pasar","primary":["10.02.01","10.02.04"],"fallback":["10.02.02","10.02.03"],"chapters":["k10-5"]},
      g11: {"title":"Fungsi Konsumsi, Tabungan & MPC/MPS","primary":["11.01.02","11.01.01"],"fallback":["11.01.04","11.01.03"],"chapters":["k11-1"]},
      g12: {"title":"Koreksi Jurnal & Penyesuaian Kompleks","primary":["12.01.04","12.01.05"],"fallback":["12.01.06","12.01.07"],"chapters":["k12-4"]},
    }),
    kenya: makeMountainConfig({
      mountainId: "kenya",
      level: 13,
      postCount: 7,
      difficultyTier: 7,
      biome: "savanna",
      g10: {"title":"Subsidi Pemerintah & Surplus Kesejahteraan","primary":["10.02.01","10.02.02"],"fallback":["10.02.03","10.02.04"],"chapters":["k10-5"]},
      g11: {"title":"Angka Pengganda & Kebijakan Fiskal","primary":["11.03.01","11.05.01"],"fallback":["11.05.05","11.03.03"],"chapters":["k11-5","k11-6"]},
      g12: {"title":"Laporan Keuangan Jasa & Rekonsiliasi","primary":["12.01.06","12.01.07"],"fallback":["12.01.05","12.04.03"],"chapters":["k12-5"]},
    }),
    damavand: makeMountainConfig({
      mountainId: "damavand",
      level: 13,
      postCount: 7,
      difficultyTier: 7,
      biome: "volcanic",
      g10: {"title":"Struktur Pasar Persaingan & Monopoli","primary":["10.03.01","10.03.02"],"fallback":["10.03.04","10.03.05"],"chapters":["k10-6"]},
      g11: {"title":"Inflasi Dorongan Biaya & Stabilisasi","primary":["11.02.01","11.02.02","11.03.02"],"fallback":["11.02.03","11.03.03"],"chapters":["k11-4","k11-5"]},
      g12: {"title":"Analisis HPP & Margin Laba Dagang","primary":["12.02.03","12.02.05"],"fallback":["12.02.06","12.02.07"],"chapters":["k12-7"]},
    }),
    elbrus: makeMountainConfig({
      mountainId: "elbrus",
      level: 14,
      postCount: 7,
      difficultyTier: 7,
      biome: "snow",
      g10: {"title":"Pajak Spesifik, Subsidi & Kurva Pasar","primary":["10.02.01","10.02.04"],"fallback":["10.02.02","10.02.03"],"chapters":["k10-5"]},
      g11: {"title":"Konsumsi, Tabungan (MPC/MPS) & PDB","primary":["11.01.02","11.01.01","11.01.04"],"fallback":["11.01.03","11.01.05"],"chapters":["k11-1"]},
      g12: {"title":"Koreksi Kesalahan & AJP Jasa Lanjut","primary":["12.01.04","12.01.05"],"fallback":["12.01.06","12.01.07"],"chapters":["k12-4","k12-3"]},
    }),
    kilimanjaro: makeMountainConfig({
      mountainId: "kilimanjaro",
      level: 14,
      postCount: 7,
      difficultyTier: 7,
      biome: "savanna",
      g10: {"title":"Elastisitas & Intervensi Harga","primary":["10.02.02","10.02.01"],"fallback":["10.02.03","10.02.04"],"chapters":["k10-5"]},
      g11: {"title":"Kebijakan Fiskal & Multiplier","primary":["11.03.01","11.05.01","11.05.05"],"fallback":["11.03.03","11.05.02"],"chapters":["k11-5","k11-6"]},
      g12: {"title":"Siklus Penutupan & Laporan Jasa Kompleks","primary":["12.01.06","12.01.07","12.01.05"],"fallback":["12.01.04","12.04.03"],"chapters":["k12-5"]},
    }),
    logan: makeMountainConfig({
      mountainId: "logan",
      level: 14,
      postCount: 7,
      difficultyTier: 7,
      biome: "snow",
      g10: {"title":"Struktur Pasar & Laba Maksimum MR = MC","primary":["10.03.01","10.03.04"],"fallback":["10.03.02","10.03.05"],"chapters":["k10-6"]},
      g11: {"title":"Transmisi Moneter & Kestabilan Harga","primary":["11.03.02","11.02.01"],"fallback":["11.02.03","11.03.03"],"chapters":["k11-5","k11-4"]},
      g12: {"title":"Audit Saldo & Rekonsiliasi Dagang","primary":["12.02.06","12.04.01"],"fallback":["12.02.03","12.02.05"],"chapters":["k12-8","k12-7"]},
    }),
    denali: makeMountainConfig({
      mountainId: "denali",
      level: 15,
      postCount: 7,
      difficultyTier: 8,
      biome: "night",
      g10: {"title":"Pasar Persaingan Sempurna & Monopoli","primary":["10.03.01","10.03.02"],"fallback":["10.03.04","10.03.05"],"chapters":["k10-6","k10-3"]},
      g11: {"title":"Inflasi, Indeks Harga & Transmisi Uang","primary":["11.02.01","11.02.02","11.02.03"],"fallback":["11.03.02","11.03.03"],"chapters":["k11-4"]},
      g12: {"title":"HPP & Metode Persediaan Perpetual","primary":["12.02.03","12.02.05"],"fallback":["12.02.06","12.02.01"],"chapters":["k12-7"]},
    }),
    chimborazo: makeMountainConfig({
      mountainId: "chimborazo",
      level: 15,
      postCount: 7,
      difficultyTier: 8,
      biome: "snow",
      g10: {"title":"Oligopoli, Kartel & Kurva Patah","primary":["10.03.04","10.03.01"],"fallback":["10.03.02","10.06.02"],"chapters":["k10-6"]},
      g11: {"title":"Dolarisasi, Kurs & Stabilitas Moneter","primary":["11.04.02","11.03.02"],"fallback":["11.04.03","11.02.01"],"chapters":["k11-9","k11-5"]},
      g12: {"title":"Analisis Laporan Dagang & Rasio Usaha","primary":["12.02.06","12.02.07","12.03.02"],"fallback":["12.02.03","12.02.05"],"chapters":["k12-8","k12-9"]},
    }),
    huascaran: makeMountainConfig({
      mountainId: "huascaran",
      level: 15,
      postCount: 7,
      difficultyTier: 8,
      biome: "snow",
      g10: {"title":"Optimasi Produsen & Shutdown Point","primary":["10.03.02","10.03.01","10.03.05"],"fallback":["10.03.03","10.03.04"],"chapters":["k10-3","k10-6"]},
      g11: {"title":"Bauran Moneter-Fiskal & Crowding Out","primary":["11.03.01","11.03.02","11.03.03"],"fallback":["11.05.01","11.05.05"],"chapters":["k11-5"]},
      g12: {"title":"Rekayasa Balik & Koreksi Akuntansi","primary":["12.04.01","12.04.02","12.01.05"],"fallback":["12.04.03","12.02.03"],"chapters":["k12-4","k12-7"]},
    }),
    ojos_del_salado: makeMountainConfig({
      mountainId: "ojos_del_salado",
      level: 16,
      postCount: 8,
      difficultyTier: 8,
      biome: "volcanic",
      g10: {"title":"Oligopoli, Monopolistik & Monopsoni","primary":["10.03.04","10.03.01"],"fallback":["10.03.02","10.06.02"],"chapters":["k10-6"]},
      g11: {"title":"Bauran Kebijakan Moneter & Fiskal","primary":["11.03.02","11.03.01","11.03.03"],"fallback":["11.02.01","11.05.01","11.05.05"],"chapters":["k11-5"]},
      g12: {"title":"Kertas Kerja & Laporan Dagang Lanjut","primary":["12.02.06","12.02.07","12.02.03"],"fallback":["12.02.05","12.02.02"],"chapters":["k12-8"]},
    }),
    aconcagua: makeMountainConfig({
      mountainId: "aconcagua",
      level: 16,
      postCount: 8,
      difficultyTier: 8,
      biome: "snow",
      g10: {"title":"Optimasi Konsumen & Produsen Lanjut","primary":["10.03.03","10.03.05","10.03.02"],"fallback":["10.03.01","10.01.01"],"chapters":["k10-3"]},
      g11: {"title":"PPh Progresif UU HPP & Utang Negara","primary":["11.05.02","11.05.05","11.05.03"],"fallback":["11.05.01","11.05.04","11.03.01"],"chapters":["k11-7","k11-6"]},
      g12: {"title":"Audit Kesalahan & Rekayasa Balik Akuntansi","primary":["12.04.01","12.04.02","12.04.03","12.01.05","12.02.03"],"fallback":["12.01.04","12.02.05","UTBK.03.03"],"chapters":["k12-4","k12-7"]},
    }),
    lenin_peak: makeMountainConfig({
      mountainId: "lenin_peak",
      level: 16,
      postCount: 8,
      difficultyTier: 8,
      biome: "snow",
      g10: {"title":"Kegagalan Pasar, Eksternalitas & Kebijakan","primary":["10.02.01","10.03.01","10.03.04"],"fallback":["10.02.04","10.03.02"],"chapters":["k10-5","k10-6"]},
      g11: {"title":"Perdagangan Bebas, Tarif & Surplus Sosial","primary":["11.04.01","11.04.04","11.04.03"],"fallback":["11.04.02","11.04.05"],"chapters":["k11-8","k11-9"]},
      g12: {"title":"Integrasi Siklus Akuntansi & Perdagangan","primary":["12.02.03","12.02.06","12.05.01","UTBK.02.04"],"fallback":["12.02.05","12.05.02"],"chapters":["k12-7","k12-10"]},
    }),
    jengish_chokusu: makeMountainConfig({
      mountainId: "jengish_chokusu",
      level: 17,
      postCount: 8,
      difficultyTier: 9,
      biome: "snow",
      g10: {"title":"HOTS Mikroekonomi & Bank Sentral","primary":["10.05.01","10.04.01","10.02.01"],"fallback":["10.05.02","10.04.03","10.02.02"],"chapters":["k10-8","k10-7"]},
      g11: {"title":"HOTS Makro: Kurs, Neraca & Moneter","primary":["11.04.03","11.04.02","11.03.02"],"fallback":["11.04.01","11.03.01","11.02.01"],"chapters":["k11-9","k11-5"]},
      g12: {"title":"TKA Akuntansi Jasa & Ekonomi Global","primary":["12.01.05","12.01.06","12.05.01","UTBK.02.01"],"fallback":["12.04.01","12.05.02"],"chapters":["k12-4","k12-10"]},
    }),
    shishapangma: makeMountainConfig({
      mountainId: "shishapangma",
      level: 17,
      postCount: 8,
      difficultyTier: 9,
      biome: "snow",
      g10: {"title":"HOTS Keseimbangan, Pajak & Monopoli","primary":["10.02.01","10.02.02","10.03.01"],"fallback":["10.02.03","10.03.04","10.03.02"],"chapters":["k10-5","k10-6"]},
      g11: {"title":"HOTS APBN, Pajak & Stabilitas Makro","primary":["11.05.02","11.05.01","11.03.01"],"fallback":["11.05.05","11.03.02","11.02.01"],"chapters":["k11-7","k11-6"]},
      g12: {"title":"TKA HPP, Persediaan & Rasio Keuangan","primary":["12.02.03","12.02.05","12.03.02","UTBK.03.03"],"fallback":["12.02.06","12.04.02"],"chapters":["k12-7","k12-9"]},
    }),
    annapurna: makeMountainConfig({
      mountainId: "annapurna",
      level: 17,
      postCount: 8,
      difficultyTier: 9,
      biome: "snow",
      g10: {"title":"Kebijakan Bank Sentral & Stabilitas LJK","primary":["10.05.01","10.04.01","10.04.03"],"fallback":["10.05.02","10.04.02","10.04.04"],"chapters":["k10-8","k10-7"]},
      g11: {"title":"Neraca Pembayaran & Gejolak Kurs","primary":["11.04.03","11.04.02","11.04.01"],"fallback":["11.04.04","11.04.05","11.06.03"],"chapters":["k11-9","k11-8"]},
      g12: {"title":"Perdagangan Global, Kurs & Proteksi HOTS","primary":["12.05.01","12.05.02","UTBK.02.04","UTBK.02.05"],"fallback":["12.03.04","UTBK.02.01"],"chapters":["k12-10"]},
    }),
    nanga_parbat: makeMountainConfig({
      mountainId: "nanga_parbat",
      level: 18,
      postCount: 8,
      difficultyTier: 9,
      biome: "night",
      g10: {"title":"Analisis Elastisitas, DWL & Kesejahteraan","primary":["10.02.01","10.02.02","10.03.03"],"fallback":["10.02.03","10.02.04","10.01.01"],"chapters":["k10-5","k10-3"]},
      g11: {"title":"Inflasi, Kurva Phillips & Moneter Lanjut","primary":["11.02.01","11.03.02","11.03.03"],"fallback":["11.02.02","11.02.03","11.03.01"],"chapters":["k11-4","k11-5"]},
      g12: {"title":"TKA Jurnal Penyesuaian, HPP & Audit","primary":["12.01.05","12.02.03","12.04.01","UTBK.03.03"],"fallback":["12.02.05","12.04.02"],"chapters":["k12-4","k12-7"]},
    }),
    manaslu: makeMountainConfig({
      mountainId: "manaslu",
      level: 18,
      postCount: 8,
      difficultyTier: 9,
      biome: "snow",
      g10: {"title":"Optimasi Monopoli, Oligopoli & Biaya","primary":["10.03.01","10.03.02","10.03.04"],"fallback":["10.03.05","10.03.03","10.06.02"],"chapters":["k10-6","k10-3"]},
      g11: {"title":"Fiskal, APBN, Pajak & Investasi Global","primary":["11.05.01","11.05.02","11.06.02"],"fallback":["11.05.05","11.06.03","11.03.01"],"chapters":["k11-6","k11-7","k11-10"]},
      g12: {"title":"TKA Laporan Dagang, Penutupan & Digital","primary":["12.02.06","12.02.07","12.03.02","UTBK.03.04"],"fallback":["12.03.04","12.04.03"],"chapters":["k12-8","k12-9"]},
    }),
    cho_oyu: makeMountainConfig({
      mountainId: "cho_oyu",
      level: 18,
      postCount: 8,
      difficultyTier: 9,
      biome: "night",
      g10: {"title":"Kelembagaan Keuangan, Koperasi & Syariah","primary":["10.04.05","10.05.01","10.07.02"],"fallback":["10.04.03","10.07.01","10.06.03"],"chapters":["k10-10","k10-8","k10-12"]},
      g11: {"title":"Neraca Pembayaran, FDI & Kurs Mengambang","primary":["11.04.02","11.04.03","11.06.03"],"fallback":["11.04.01","11.04.04","11.06.02"],"chapters":["k11-9","k11-10"]},
      g12: {"title":"TKA Terpadu Akuntansi & Perdagangan","primary":["12.05.02","12.04.02","12.02.05","UTBK.03.05"],"fallback":["12.05.01","12.01.07"],"chapters":["k12-10","k12-7"]},
    }),
    makalu: makeMountainConfig({
      mountainId: "makalu",
      level: 19,
      postCount: 9,
      difficultyTier: 10,
      biome: "night",
      g10: {"title":"Analisis Kesejahteraan & Pajak Pasar","primary":["10.02.01","10.02.02","10.02.03"],"fallback":["10.02.04","10.01.01"],"chapters":["k10-5"]},
      g11: {"title":"Investasi Global, FDI & Return Aset","primary":["11.06.02","11.06.03","11.06.01","11.04.03"],"fallback":["11.04.02","11.03.02"],"chapters":["k11-10","k11-9"]},
      g12: {"title":"Siklus Jasa & Dagang Terintegrasi","primary":["12.01.05","12.01.06","12.02.03","12.02.05","12.02.06"],"fallback":["12.01.07","12.02.07","12.04.01","12.04.02"],"chapters":["k12-4","k12-7","k12-8"]},
    }),
    lhotse: makeMountainConfig({
      mountainId: "lhotse",
      level: 19,
      postCount: 9,
      difficultyTier: 10,
      biome: "snow",
      g10: {"title":"Ekuilibrium Perusahaan & Struktur Pasar","primary":["10.03.01","10.03.04","10.03.02"],"fallback":["10.03.03","10.03.05","10.06.02"],"chapters":["k10-6","k10-3"]},
      g11: {"title":"Stabilitas Makro: Inflasi, BI-Rate & Fiskal","primary":["11.03.02","11.03.01","11.03.03","11.02.01"],"fallback":["11.02.02","11.05.01","11.05.05"],"chapters":["k11-5","k11-4"]},
      g12: {"title":"Audit Internal, Rasio UMKM & Digital","primary":["12.04.01","12.04.02","12.04.03","12.03.02","12.03.04","12.01.04"],"fallback":["12.01.05","12.02.06","12.03.01"],"chapters":["k12-9","k12-5"]},
    }),
    k2: makeMountainConfig({
      mountainId: "k2",
      level: 19,
      postCount: 9,
      difficultyTier: 10,
      biome: "night",
      g10: {"title":"Koperasi, Keuangan Syariah & Tata Kelola","primary":["10.04.05","10.07.01","10.07.02","10.06.02","10.06.03"],"fallback":["10.07.03","10.04.03","10.05.01"],"chapters":["k10-10","k10-12","k10-11"]},
      g11: {"title":"Perdagangan Global, Proteksi & Pajak","primary":["11.04.01","11.04.04","11.04.02","11.05.02"],"fallback":["11.04.03","11.04.05","11.05.05"],"chapters":["k11-8","k11-9","k11-7"]},
      g12: {"title":"Analisis Kasus Dagang, HPP & Global","primary":["12.02.03","12.02.05","12.02.06","12.05.02","UTBK.03.03"],"fallback":["12.02.07","12.05.01","12.04.02"],"chapters":["k12-7","k12-8","k12-10"]},
    }),
    everest: makeMountainConfig({
      mountainId: "everest",
      level: 20,
      postCount: 10,
      difficultyTier: 10,
      biome: "snow",
      g10: {"title":"HOTS Mikroekonomi & Pasar Terpadu","primary":["10.01.01","10.02.01","10.02.02","10.03.01","10.03.03","10.03.04"],"fallback":["10.02.03","10.03.02","10.03.05","10.04.05","10.05.01"],"chapters":["k10-1","k10-5","k10-6"]},
      g11: {"title":"HOTS Makroekonomi & Kebijakan Terpadu","primary":["11.01.02","11.02.01","11.03.01","11.03.02","11.03.03","11.04.01","11.05.02"],"fallback":["11.01.01","11.01.05","11.04.02","11.04.03","11.05.01","11.06.02"],"chapters":["k11-5","k11-4","k11-7","k11-9"]},
      g12: {"title":"Simulasi TKA & Seleksi Mandiri PTN Akuntansi-Ekonomi","primary":["UTBK.01.02","UTBK.02.01","UTBK.02.04","UTBK.02.05","UTBK.03.03","UTBK.03.04","UTBK.03.05","12.01.05","12.02.03","12.02.05","12.04.01","12.04.02","12.05.02"],"fallback":["12.01.06","12.02.06","12.04.03","12.05.01","12.03.02"],"chapters":["k12-9","k12-7","k12-10"]},
    }),
    olympus_mons: makeMountainConfig({
      mountainId: "olympus_mons",
      level: 21,
      postCount: 12,
      difficultyTier: 10,
      biome: "night",
      isEndless: true,
      g10: {"title":"Master HOTS Lintas Bab Kelas 10","primary":["10.02.01","10.02.02","10.03.01","10.03.03","10.03.05","10.04.05","10.05.01","10.07.02"],"fallback":["10.01.01","10.02.03","10.03.02","10.03.04","10.04.03","10.06.03"],"chapters":["k10-5","k10-6","k10-10","k10-12"]},
      g11: {"title":"Master HOTS Lintas Bab Kelas 11","primary":["11.01.02","11.01.04","11.01.05","11.02.01","11.03.02","11.03.03","11.04.02","11.05.02","11.06.03"],"fallback":["11.01.03","11.03.01","11.04.01","11.04.03","11.05.05","11.06.02"],"chapters":["k11-1","k11-5","k11-9","k11-10"]},
      g12: {"title":"Master Endless HOTS TKA & Seleksi Mandiri PTN","primary":["UTBK.01.02","UTBK.02.01","UTBK.02.04","UTBK.02.05","UTBK.03.03","UTBK.03.04","UTBK.03.05","12.04.01","12.04.02","12.04.03","12.01.05","12.02.03","12.02.05","12.02.06","12.05.01","12.05.02"],"fallback":["12.01.04","12.01.06","12.01.07","12.02.07","12.03.02","12.03.04"],"chapters":["k12-9","k12-4","k12-7","k12-10"]},
    }),
  });

  const CHAPTER_MATCH_PAIRS = Object.freeze({
    'k10-1': [
      { term: 'Kelangkaan (Scarcity)', match: 'Kebutuhan tak terbatas vs sumber daya terbatas' },
      { term: 'Biaya Peluang (OC)', match: 'Nilai 1 alternatif terbaik yang dikorbankan' },
      { term: 'Skala Prioritas', match: 'Urutan pemenuhan kebutuhan dari paling mendesak' },
      { term: 'Ekonomi Mikro', match: 'Analisis perilaku konsumen, produsen, & pasar' },
      { term: 'Ekonomi Makro', match: 'Analisis agregat PDB, inflasi, & pengangguran' },
      { term: 'Kurva PPC', match: 'Batas kombinasi produksi maksimal efisien' },
    ],
    'k10-2': [
      { term: 'Masalah What', match: 'Barang apa & berapa banyak yang diproduksi' },
      { term: 'Masalah How', match: 'Teknik & kombinasi faktor produksi yang dipakai' },
      { term: 'Masalah For Whom', match: 'Sasaran konsumen & distribusi hasil produksi' },
      { term: 'Sistem Komando', match: 'Seluruh faktor produksi dikendalikan pemerintah' },
      { term: 'Sistem Pasar', match: 'Harga dibentuk mekanisme permintaan–penawaran' },
      { term: 'Ekonomi Pancasila', match: 'Demokrasi ekonomi berasas kekeluargaan (Pasal 33)' },
    ],
    'k10-3': [
      { term: 'Hukum Gossen I', match: 'Tambahan kepuasan (MU) makin menurun saat konsumsi naik' },
      { term: 'Hukum Gossen II', match: 'Keseimbangan konsumsi saat MUx/Px = MUy/Py' },
      { term: 'Kurva Indiferensi', match: 'Kombinasi 2 barang dengan tingkat kepuasan sama' },
      { term: 'Isoquant', match: 'Kombinasi 2 input yang menghasilkan output sama' },
      { term: 'Isocost', match: 'Kombinasi 2 input dengan total biaya produksi sama' },
      { term: 'Marginal Cost (MC)', match: 'ΔTC ÷ ΔQ (tambahan biaya per 1 unit output)' },
    ],
    'k10-4': [
      { term: 'RTK (Rumah Tangga Konsumsi)', match: 'Pemilik faktor produksi & konsumen akhir' },
      { term: 'RTP (Rumah Tangga Produksi)', match: 'Pengolah faktor produksi menjadi barang/jasa' },
      { term: 'Sewa (Rent)', match: 'Balas jasa atas faktor produksi tanah/alam' },
      { term: 'Upah (Wage)', match: 'Balas jasa atas faktor produksi tenaga kerja' },
      { term: 'Bunga (Interest)', match: 'Balas jasa atas faktor produksi modal' },
      { term: 'Laba (Profit)', match: 'Balas jasa atas keahlian kewirausahaan' },
    ],
    'k10-5': [
      { term: 'Keseimbangan Pasar', match: 'Kondisi Qd = Qs atau Pd = Ps' },
      { term: 'Elastisitas Harga (Ed)', match: '|(ΔQ / ΔP) × (P₁ / Q₁)|' },
      { term: 'Floor Price', match: 'Harga dasar minimum di atas ekuilibrium (surplus)' },
      { term: 'Ceiling Price', match: 'Harga eceran tertinggi di bawah ekuilibrium (shortage)' },
      { term: 'Pajak Spesifik (t)', match: 'Menggeser kurva penawaran ke kiri atas (Ps′ = Ps + t)' },
      { term: 'Subsidi (s)', match: 'Menggeser kurva penawaran ke kanan bawah (Ps′ = Ps − s)' },
    ],
    'k10-6': [
      { term: 'Syarat Laba Maksimum', match: 'MR = MC (Marginal Revenue = Marginal Cost)' },
      { term: 'Persaingan Sempurna', match: 'Produk homogen, banyak penjual, price taker (P = MR)' },
      { term: 'Pasar Monopoli', match: 'Satu penjual dominan, hambatan masuk tinggi, price maker' },
      { term: 'Pasar Oligopoli', match: 'Sedikit perusahaan besar, kurva permintaan patah' },
      { term: 'Persaingan Monopolistik', match: 'Banyak penjual dengan diferensiasi produk' },
      { term: 'Pasar Monopsoni', match: 'Satu pembeli tunggal menguasai permintaan pasar' },
    ],
    'k10-7': [
      { term: 'OJK', match: 'Pengawas sektor perbankan, pasar modal, & IKNB' },
      { term: 'LPS (Syarat 3T)', match: 'Tercatat di pembukuan, bunga wajar, tak merugikan bank' },
      { term: 'Capital Gain', match: '(Harga Jual − Harga Beli) × Jumlah Lembar Saham' },
      { term: 'Obligasi', match: 'Surat utang jangka panjang berimbal kupon tetap' },
      { term: 'Asuransi', match: 'Pengalihan risiko finansial melalui pembayaran premi' },
      { term: 'Leasing (Sewa Guna)', match: 'Pembiayaan barang modal dengan opsi beli/sewa' },
    ],
    'k10-8': [
      { term: 'Bank Indonesia', match: 'Bank sentral penjaga kestabilan nilai Rupiah' },
      { term: 'BI-RTGS', match: 'Setelmen transaksi bernilai besar secara real-time' },
      { term: 'BI-FAST', match: 'Infrastruktur transfer ritel cepat 24/7 biaya murah' },
      { term: 'QRIS', match: 'Standar kode QR pembayaran nasional terpadu' },
      { term: 'Uang Kartal', match: 'Uang kertas & logam alat bayar sah beredar luas' },
      { term: 'Uang Giral', match: 'Simpanan rekening giro yang ditarik via cek/bilyet' },
    ],
    'k10-9': [
      { term: 'BUMN Persero', match: 'Berbentuk PT, modal negara ≥51%, berorientasi laba' },
      { term: 'BUMN Perum', match: 'Modal 100% negara, fokus kemanfaatan umum' },
      { term: 'CV (Persekutuan Komanditer)', match: 'Sekutu aktif (pengelola) & sekutu pasif (pemodal)' },
      { term: 'Firma (Fa)', match: 'Tanggung jawab renteng tak terbatas antar sekutu' },
      { term: 'Perseroan Terbatas (PT)', match: 'Tanggung jawab terbatas sebesar modal saham disetor' },
      { term: 'Merger & Holding', match: 'Penggabungan badan usaha untuk sinergi skala usaha' },
    ],
    'k10-10': [
      { term: 'Jasa Modal (JM)', match: '(Simpanan Anggota ÷ Total Simpanan) × %JM × SHU' },
      { term: 'Jasa Usaha (JU)', match: '(Transaksi Anggota ÷ Total Usaha) × %JU × SHU' },
      { term: 'Simpanan Pokok', match: 'Setoran wajib sekali saat masuk menjadi anggota' },
      { term: 'Simpanan Wajib', match: 'Setoran rutin berkala anggota, tak diambil selama aktif' },
      { term: 'RAT (Rapat Anggota)', match: 'Pemegang kekuasaan tertinggi dalam koperasi' },
      { term: 'Sisa Hasil Usaha (SHU)', match: 'Selisih pendapatan koperasi dikurangi biaya & pajak' },
    ],
    'k10-11': [
      { term: 'Planning (P)', match: 'Menetapkan tujuan, strategi, & rencana kerja' },
      { term: 'Organizing (O)', match: 'Pembagian tugas, wewenang, & struktur tim' },
      { term: 'Actuating (A)', match: 'Menggerakkan & memotivasi anggota mencapai target' },
      { term: 'Controlling (C)', match: 'Memantau hasil & mengoreksi penyimpangan rencana' },
      { term: 'Unsur 6M', match: 'Man, Money, Material, Machine, Method, Market' },
      { term: 'Top Management', match: 'Penentu visi strategis jangka panjang (Direksi/CEO)' },
    ],
    'k10-12': [
      { term: 'Riba', match: 'Tambahan bunga pinjaman yang dilarang dalam syariah' },
      { term: 'Gharar', match: 'Ketidakjelasan objek/harga transaksi yang merugikan' },
      { term: 'Maysir', match: 'Unsur judi atau spekulasi murni tanpa aset riil' },
      { term: 'Mudharabah', match: 'Kerja sama 100% modal shahibul maal & keahlian mudharib' },
      { term: 'Musyarakah', match: 'Kemitraan patungan modal bersama dengan bagi nisbah' },
      { term: 'Murabahah', match: 'Jual beli barang dengan harga pokok + margin disepakati' },
    ],
    'k11-1': [
      { term: 'PDB Pengeluaran', match: 'Y = C + I + G + (X − M)' },
      { term: 'PDB Pendapatan', match: 'Y = r + w + i + p' },
      { term: 'NNI', match: 'NNP − Pajak Tak Langsung + Subsidi' },
      { term: 'Disposable Income (DI)', match: 'Personal Income (PI) − Pajak Langsung' },
      { term: 'Rasio Gini → 0', match: 'Distribusi pendapatan makin merata (dekat garis diagonal)' },
      { term: 'Kurva Lorenz', match: 'Grafik persentase kumulatif penduduk vs pendapatan' },
    ],
    'k11-2': [
      { term: 'Laju Pertumbuhan (g)', match: '((PDB Riil_t − PDB Riil_{t−1}) ÷ PDB Riil_{t−1}) × 100%' },
      { term: 'PDB Riil', match: 'Output dinilai pakai harga tahun dasar (bebas inflasi)' },
      { term: 'IPM (HDI)', match: 'Indikator kesehatan, pendidikan, & standar hidup layak' },
      { term: 'Teori Schumpeter', match: 'Inovasi wirausahawan motor utama pertumbuhan ekonomi' },
      { term: 'Teori Rostow', match: '5 tahap pembangunan dari tradisional hingga konsumsi tinggi' },
      { term: 'Pembangunan Ekonomi', match: 'Kenaikan PDB disertai perubahan struktur & pemerataan' },
    ],
    'k11-3': [
      { term: 'TPAK', match: '(Angkatan Kerja ÷ Penduduk Usia Kerja) × 100%' },
      { term: 'TPT', match: '(Jumlah Pengangguran ÷ Angkatan Kerja) × 100%' },
      { term: 'Pengangguran Struktural', match: 'Ketidakcocokan keahlian akibat perubahan struktur industri' },
      { term: 'Pengangguran Siklikal', match: 'PHK akibat resesi & turunnya permintaan agregat' },
      { term: 'Pengangguran Friksional', match: 'Jeda sementara saat mencari pekerjaan yang lebih sesuai' },
      { term: 'Upah Riil', match: 'Daya beli upah nominal terhadap tingkat harga/IHK' },
    ],
    'k11-4': [
      { term: 'Persamaan Fisher', match: 'M × V = P × T' },
      { term: 'Indeks Laspeyres (IL)', match: '(Σ(Pₙ·Q₀) ÷ Σ(P₀·Q₀)) × 100' },
      { term: 'Laju Inflasi', match: '((IHKₙ − IHKₙ₋₁) ÷ IHKₙ₋₁) × 100%' },
      { term: 'Demand-Pull Inflation', match: 'Inflasi dipicu lonjakan permintaan agregat melebihi kapasitas' },
      { term: 'Cost-Push Inflation', match: 'Inflasi dipicu kenaikan biaya produksi (BBM/bahan baku)' },
      { term: 'Motif Uang Keynes', match: 'Transaksi, berjaga-jaga, & spekulasi' },
    ],
    'k11-5': [
      { term: 'Money Multiplier', match: 'k = 1 ÷ GWM (Giro Wajib Minimum)' },
      { term: 'Moneter Kontraktif', match: 'Naikkan BI-Rate, naikkan GWM, jual SBN/SBI (redam inflasi)' },
      { term: 'Moneter Ekspansif', match: 'Turunkan BI-Rate, turunkan GWM, beli SBN (dorong ekonomi)' },
      { term: 'Fiskal Ekspansif', match: 'Naikkan belanja negara (G) atau turunkan tarif pajak (T)' },
      { term: 'Fiskal Kontraktif', match: 'Pangkas belanja negara (G) atau naikkan pajak (T)' },
      { term: 'Multiplier Belanja (kG)', match: '1 ÷ (1 − MPC) = 1 ÷ MPS' },
    ],
    'k11-6': [
      { term: 'Defisit APBN', match: 'Total Belanja Negara > Total Pendapatan Negara' },
      { term: 'Fungsi Alokasi', match: 'Mengarahkan anggaran untuk infrastruktur & barang publik' },
      { term: 'Fungsi Distribusi', match: 'Pemerataan pendapatan lewat subsidi & bansos tepat sasaran' },
      { term: 'Fungsi Stabilisasi', match: 'Menjaga keseimbangan ekonomi dari inflasi atau resesi' },
      { term: 'DAU / DAK / DBH', match: 'Komponen Dana Perimbangan transfer pusat ke daerah' },
      { term: 'Pembiayaan SBN', match: 'Penerbitan surat utang negara untuk menutup defisit APBN' },
    ],
    'k11-7': [
      { term: 'PKP (Penghasilan Kena Pajak)', match: 'Penghasilan Neto Setahun − PTKP' },
      { term: 'Tarif Progresif UU HPP', match: '5% (0–60jt), 15% (60–250jt), 25%, 30%, 35%' },
      { term: 'PPN 11%', match: 'Pajak tidak langsung atas konsumsi barang/jasa kena pajak' },
      { term: 'PBB-P2', match: 'Pajak daerah atas kepemilikan / pemanfaatan bumi & bangunan' },
      { term: 'Tax Ratio', match: '(Total Penerimaan Pajak ÷ PDB Nominal) × 100%' },
      { term: 'Asas Equity (Keadilan)', match: 'Pemungutan pajak sebanding dengan kemampuan membayar' },
    ],
    'k11-8': [
      { term: 'Keunggulan Mutlak', match: 'Adam Smith: negara memproduksi lebih banyak per input' },
      { term: 'Keunggulan Komparatif', match: 'David Ricardo: negara punya biaya peluang lebih rendah' },
      { term: 'Tarif Bea Masuk', match: 'Pajak atas barang impor untuk lindungi industri lokal' },
      { term: 'Kuota Impor', match: 'Pembatasan jumlah fisik maksimal barang masuk' },
      { term: 'Dumping', match: 'Menjual ekspor lebih murah daripada harga dalam negeri' },
      { term: 'AFTA / WTO', match: 'Kerja sama liberalisasi & aturan perdagangan multilateral' },
    ],
    'k11-9': [
      { term: 'IDR → Valas (Bank)', match: 'Nominal Rupiah ÷ Kurs Jual' },
      { term: 'Valas → IDR (Bank)', match: 'Nominal Valas × Kurs Beli' },
      { term: 'Depresiasi Rupiah', match: 'Melemahnya kurs Rupiah oleh mekanisme pasar (dorong ekspor)' },
      { term: 'Apresiasi Rupiah', match: 'Menguatnya kurs Rupiah oleh pasar (impor lebih murah)' },
      { term: 'Current Account', match: 'Transaksi barang, jasa, pendapatan primer & sekunder' },
      { term: 'Cadangan Devisa', match: 'Aset valas & emas bank sentral untuk stabilisasi kurs' },
    ],
    'k11-10': [
      { term: 'Pasar Perdana (IPO)', match: 'Penawaran saham pertama kali dari emiten ke investor' },
      { term: 'Pasar Sekunder (BEI)', match: 'Perdagangan efek antar investor di bursa efek' },
      { term: 'Return Total Saham', match: '((Harga Jual − Harga Beli + Dividen) ÷ Harga Beli) × 100%' },
      { term: 'NAB/UP Reksadana', match: 'Nilai aset bersih per unit penyertaan reksadana' },
      { term: 'FDI (Investasi Langsung)', match: 'Penanaman modal jangka panjang membangun pabrik/usaha riil' },
      { term: 'KSEI & KPEI', match: 'Lembaga penyimpanan penyelesaian & kliring penjaminan bursa' },
    ],
    'k12-1': [
      { term: 'Akun Kepala 1 (Aset)', match: 'Saldo normal Debit: Kas, Piutang, Perlengkapan, Peralatan' },
      { term: 'Akun Kepala 2 (Liabilitas)', match: 'Saldo normal Kredit: Utang Usaha, Utang Bank' },
      { term: 'Akun Kepala 3 (Ekuitas)', match: 'Saldo normal Kredit: Modal Pemilik (Prive di Debit)' },
      { term: 'Akun Kepala 4 (Pendapatan)', match: 'Saldo normal Kredit: menambah ekuitas pemilik' },
      { term: 'Akun Kepala 5 (Beban)', match: 'Saldo normal Debit: mengurangi ekuitas pemilik' },
      { term: 'Prinsip Relevan & Andal', match: 'Karakteristik kualitatif informasi laporan keuangan' },
    ],
    'k12-2': [
      { term: 'Persamaan Dasar (PDA)', match: 'Aset (Harta) = Liabilitas (Utang) + Ekuitas (Modal)' },
      { term: 'PDA Diperluas', match: 'Aset = Utang + Modal Awal + Pendapatan − Beban − Prive' },
      { term: 'Beli Peralatan Kredit', match: 'Peralatan (+) di Aset & Utang Usaha (+) di Liabilitas' },
      { term: 'Terima Pendapatan Tunai', match: 'Kas (+) di Aset & Modal (+) di Ekuitas' },
      { term: 'Bayar Beban Listrik', match: 'Kas (−) di Aset & Modal (−) di Ekuitas' },
      { term: 'Prive Pemilik', match: 'Kas (−) di Aset & Modal (−) di Ekuitas (bukan beban)' },
    ],
    'k12-3': [
      { term: 'Jurnal Umum', match: 'Pencatatan kronologis transaksi dengan Σ Debit = Σ Kredit' },
      { term: 'Posting Buku Besar', match: 'Memindahkan akun dari jurnal ke rekening masing-masing' },
      { term: 'Neraca Saldo', match: 'Daftar ringkas saldo akhir seluruh akun buku besar' },
      { term: 'Piutang Bertambah', match: 'Dicatat di sisi Debit (akun aset lancar)' },
      { term: 'Utang Dilunasi', match: 'Utang Usaha (Debit) & Kas (Kredit)' },
      { term: 'Koreksi Kesalahan', match: 'Jurnal pembalik salah catat + entri nominal yang benar' },
    ],
    'k12-4': [
      { term: 'AJP Perlengkapan', match: 'Beban Perlengkapan (D), Perlengkapan (K) sebesar terpakai' },
      { term: 'AJP Penyusutan', match: 'Beban Penyusutan (D), Akumulasi Penyusutan (K)' },
      { term: 'Penyusutan Garis Lurus', match: '(Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis' },
      { term: 'Beban Dibayar di Muka', match: 'Pendekatan Harta: akui bagian yang sudah dijalani' },
      { term: 'Beban Masih Harus Dibayar', match: 'Beban Gaji (D), Utang Gaji (K): akrual akhir periode' },
      { term: 'Kertas Kerja 10 Kolom', match: 'NS → AJP → NSD → Laba Rugi → Neraca' },
    ],
    'k12-5': [
      { term: 'Modal Akhir', match: 'Modal Awal + Laba Bersih − Prive' },
      { term: 'Menutup Pendapatan', match: 'Pendapatan (D), Ikhtisar Laba Rugi (K)' },
      { term: 'Menutup Beban', match: 'Ikhtisar Laba Rugi (D), Beban-Beban (K)' },
      { term: 'Menutup Laba Bersih', match: 'Ikhtisar Laba Rugi (D), Modal (K)' },
      { term: 'Menutup Prive', match: 'Modal (D), Prive (K)' },
      { term: 'NSSP', match: 'Hanya berisi akun riil (Aset, Liabilitas, Modal Akhir)' },
    ],
    'k12-6': [
      { term: 'FOB Shipping Point', match: 'Ongkir & risiko ditanggung pembeli sejak gudang penjual' },
      { term: 'FOB Destination Point', match: 'Ongkir & risiko ditanggung penjual hingga gudang pembeli' },
      { term: 'Syarat 2/10, n/30', match: 'Diskon 2% jika lunas ≤10 hari, jatuh tempo 30 hari' },
      { term: 'Jurnal Pembelian (JB)', match: 'Khusus pembelian barang dagang secara kredit' },
      { term: 'Jurnal Pengeluaran Kas', match: 'Pembelian tunai, pelunasan utang dagang, & bayar beban' },
      { term: 'Buku Besar Pembantu', match: 'Rincian saldo piutang per pelanggan & utang per pemasok' },
    ],
    'k12-7': [
      { term: 'Pembelian Bersih', match: 'Pembelian + Beban Angkut − Retur − Potongan Pembelian' },
      { term: 'BTUD', match: 'Persediaan Awal + Pembelian Bersih' },
      { term: 'Rumus Inti HPP', match: 'BTUD − Persediaan Barang Dagang Akhir' },
      { term: 'Metode FIFO', match: 'Barang pertama masuk dianggap pertama keluar (persediaan akhir terbaru)' },
      { term: 'Metode LIFO', match: 'Barang terakhir masuk dianggap pertama keluar' },
      { term: 'Metode Average', match: 'Harga pokok per unit = Total Biaya BTUD ÷ Total Unit BTUD' },
    ],
    'k12-8': [
      { term: 'Penjualan Bersih', match: 'Penjualan − Retur Penjualan − Potongan Penjualan' },
      { term: 'Laba Kotor', match: 'Penjualan Bersih − Harga Pokok Penjualan (HPP)' },
      { term: 'Laba Bersih Usaha', match: 'Laba Kotor − (Beban Penjualan + Beban Adm. & Umum)' },
      { term: 'AJP Ikhtisar L/R', match: 'Hapus Persediaan Awal (D Ikhtisar), catat Akhir (K Ikhtisar)' },
      { term: 'AJP Pendekatan HPP', match: 'Pindahkan Persediaan Awal, Pembelian, & Beban Angkut ke HPP' },
      { term: 'Laporan Neraca Dagang', match: 'Menyajikan Aset (termasuk Persediaan Akhir) = Utang + Modal' },
    ],
    'k12-9': [
      { term: 'Aturan 50/30/20', match: '50% Kebutuhan Pokok, 30% Keinginan, 20% Tabungan/Investasi' },
      { term: 'Prinsip 2L OJK', match: 'Legal (berizin resmi) & Logis (imbal hasil masuk akal)' },
      { term: 'Net Profit Margin (NPM)', match: '(Laba Bersih ÷ Penjualan Bersih) × 100%' },
      { term: 'Current Ratio', match: 'Aset Lancar ÷ Liabilitas Jangka Pendek (likuiditas)' },
      { term: 'PPN PMSE', match: 'Pajak pertambahan nilai atas transaksi digital lintas negara' },
      { term: 'Fintech Lending vs Payment', match: 'Diawasi OJK (pinjaman) vs Bank Indonesia (pembayaran)' },
    ],
    'k12-10': [
      { term: 'Neraca Perdagangan', match: 'Total Ekspor Barang (X) − Total Impor Barang (M)' },
      { term: 'Kurs Jual Bank', match: 'Dipakai saat nasabah menukar Rupiah ke Valuta Asing' },
      { term: 'Kurs Beli Bank', match: 'Dipakai saat nasabah menukar Valuta Asing ke Rupiah' },
      { term: 'Surplus Neraca Pembayaran', match: 'Aliran masuk devisa > aliran keluar devisa' },
      { term: 'Subsidi Ekspor', match: 'Bantuan pemerintah menekan harga produk lokal di pasar dunia' },
      { term: 'Proteksi Tarif', match: 'Bea masuk impor menaikkan harga barang asing di pasar domestik' },
    ],
  });

  const RAKA_CHEST_TIPS = Object.freeze([
    'Cek kata kunci pada soal terlebih dulu: sering kali satu angka atau istilah sudah mengeliminasi 3 opsi pengecoh!',
    'Untuk soal kurva & pajak, gambar cepat arah pergeseran S atau D sebelum menghitung ekuilibrium baru.',
    'Di soal akuntansi, selalu pastikan sisi Debit = Kredit dan bedakan akun riil vs nominal.',
    'Perhatikan apakah soal memakai PDB Riil atau Nominal: pertumbuhan ekonomi selalu diukur dari PDB Riil!',
    'Untuk konversi kurs di bank, ingat sudut pandang bank: beli valas dari bank pakai Kurs Jual, jual valas ke bank pakai Kurs Beli.',
    'Pada soal Matriks Benar/Salah, uji setiap pernyataan secara mandiri satu per satu: jangan terburu-buru!',
  ]);

  const JUMP_TEST_CONFIG = Object.freeze({
    stepId: 'jump_test',
    stepType: 'jump_test',
    title: 'Tes Loncat Pos',
    badge: '>>',
    icon: 'fast-forward',
    mobileIcon: 'play-forward-outline',
    questionCount: 5,
    passThresholdPct: 80,
    usesMainBank: true,
    difficultyBias: 'hots',
    xpReward: 80,
  });

  function normalizeGrade(grade) {
    const n = Number(grade);
    return n === 10 || n === 12 ? n : 11;
  }

  function calcStarsLocal(accuracyPct) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(accuracyPct) || 0)));
    if (pct >= STAR_THRESHOLDS[3]) return 3;
    if (pct >= STAR_THRESHOLDS[2]) return 2;
    if (pct >= STAR_THRESHOLDS[1]) return 1;
    return 0;
  }

  function hashDeterministic(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function getMountainTopicConfig(mountainId, grade = 11) {
    const g = normalizeGrade(grade);
    const mid = String(mountainId || '').trim();
    const entry = MOUNTAIN_TOPIC_MAP[mid];
    if (!entry) return null;
    const gCfg = entry.grades[g] || entry.grades[11];
    return {
      mountainId: entry.mountainId,
      level: entry.level,
      postCount: entry.postCount,
      difficultyTier: entry.difficultyTier,
      isEndless: entry.isEndless,
      grade: g,
      biome: entry.biome,
      rakaPose: entry.rakaPose,
      chapterTitle: gCfg.chapterTitle,
      chapterTitleByGrade: entry.chapterTitleByGrade,
      primaryTopics: gCfg.primaryTopics.slice(),
      fallbackTopics: gCfg.fallbackTopics.slice(),
      curriculumChapterIds: gCfg.curriculumChapterIds.slice(),
    };
  }

  function getRakaPoseForPos(mountainId, posIndex = 0, totalPos = null) {
    const cfg = MOUNTAIN_TOPIC_MAP[String(mountainId || '').trim()];
    const pos = Math.max(0, Math.floor(Number(posIndex) || 0));
    if (cfg && cfg.rakaPose && cfg.rakaPose[pos]) {
      return cfg.rakaPose[pos];
    }
    const tot = Math.max(3, Number(totalPos) || (cfg && cfg.postCount) || 3);
    if (pos <= 0) return 'raka-campfire';
    if (pos >= tot) return 'raka-summit';
    if (pos === 1) return 'raka-map';
    if (tot >= 6 && pos === Math.ceil(tot / 2)) return 'raka-campfire';
    return 'raka-climb';
  }

  function getMatchPairsForTopic(mountainId, posIndex = 1, grade = 11, pairCount = 4) {
    const cfg = getMountainTopicConfig(mountainId, grade);
    const chIds = cfg && cfg.curriculumChapterIds.length
      ? cfg.curriculumChapterIds
      : [grade === 10 ? 'k10-1' : grade === 12 ? 'k12-1' : 'k11-1'];
    const pool = [];
    const seenTerms = new Set();
    chIds.forEach((cid) => {
      const list = CHAPTER_MATCH_PAIRS[cid] || [];
      list.forEach((pair, idx) => {
        if (!pair || seenTerms.has(pair.term)) return;
        seenTerms.add(pair.term);
        pool.push({
          id: `${cid}-m${idx + 1}`,
          chapterId: cid,
          term: pair.term,
          match: pair.match,
        });
      });
    });
    if (!pool.length) return [];
    const count = Math.max(2, Math.min(pool.length, Number(pairCount) || 4));
    const offset = (hashDeterministic(`${mountainId}:${grade}:${posIndex}`) + Math.max(0, Number(posIndex) - 1) * 2) % pool.length;
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push(pool[(offset + i) % pool.length]);
    }
    return out;
  }

  function getMountainPosSteps(mountainId, posIndex = 1, grade = 11) {
    const g = normalizeGrade(grade);
    const mid = String(mountainId || 'wycheproof').trim();
    const cfg = getMountainTopicConfig(mid, g) || getMountainTopicConfig('wycheproof', g);
    const pos = Math.max(1, Math.min(cfg.postCount, Math.floor(Number(posIndex) || 1)));
    const lv = cfg.level;
    const bossCount = lv >= 15 ? 7 : lv >= 7 ? 6 : 5;
    const tipIndex = hashDeterministic(`${mid}:${g}:${pos}:tip`) % RAKA_CHEST_TIPS.length;
    const rakaPose = getRakaPoseForPos(mid, pos, cfg.postCount);
    const matchPairs = getMatchPairsForTopic(mid, pos, g, lv >= 11 ? 5 : 4);
    const prefix = `pos${pos}`;
    const expApi = root && root.EK && root.EK.mountainsExpedition;
    const xpCfg =
      expApi && typeof expApi.getMountainXpConfig === 'function'
        ? expApi.getMountainXpConfig(lv)
        : { concept: 10, practice: 15, applied: 15, chest: 10, review: 10, match: 10, bossBase: 20, starBonus: 5, bossXp: 30, jumpTestXp: 60, summitXp: 100 };

    return [
      {
        id: `${prefix}_concept`,
        stepId: 'concept',
        stepIndex: 1,
        stepType: 'concept',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Pahami Konsep',
        subtitle: cfg.chapterTitle,
        icon: 'book-open',
        mobileIcon: 'book-outline',
        questionCount: 0,
        usesMainBank: false,
        xpReward: xpCfg.concept,
        rakaPose,
        conceptRef: {
          grade: g,
          chapterTitle: cfg.chapterTitle,
          chapterIds: cfg.curriculumChapterIds.slice(),
          primaryTopics: cfg.primaryTopics.slice(),
        },
      },
      {
        id: `${prefix}_practice`,
        stepId: 'practice',
        stepIndex: 2,
        stepType: 'practice',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Latihan Inti',
        subtitle: `4 soal inti · ${cfg.chapterTitle}`,
        icon: 'star',
        mobileIcon: 'star-outline',
        questionCount: 4,
        usesMainBank: true,
        difficultyBias: 'standard',
        xpReward: xpCfg.practice,
        rakaPose,
        topics: cfg.primaryTopics.slice(),
        fallbackTopics: cfg.fallbackTopics.slice(),
      },
      {
        id: `${prefix}_applied`,
        stepId: 'applied',
        stepIndex: 3,
        stepType: 'applied',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Kasus & Hitungan',
        subtitle: '3 soal terapan, matriks B/S, & hitungan',
        icon: 'bar-chart-2',
        altIcon: 'mic',
        mobileIcon: 'stats-chart-outline',
        questionCount: 3,
        usesMainBank: true,
        difficultyBias: 'applied',
        preferApplied: true,
        preferMatrixTf: true,
        preferQuantitative: true,
        xpReward: xpCfg.applied,
        rakaPose,
        topics: cfg.primaryTopics.slice(),
        fallbackTopics: cfg.fallbackTopics.slice(),
      },
      {
        id: `${prefix}_chest`,
        stepId: 'chest',
        stepIndex: 4,
        stepType: 'chest',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Peti Bekal',
        subtitle: 'Klaim bonus XP, O2 & tips Raka',
        icon: 'gift',
        mobileIcon: 'gift-outline',
        questionCount: 0,
        usesMainBank: false,
        xpReward: xpCfg.chest,
        rakaPose,
        reward: {
          bonusXp: xpCfg.chest,
          bonusOxygen: 1,
          rakaTip: RAKA_CHEST_TIPS[tipIndex],
        },
      },
      {
        id: `${prefix}_review`,
        stepId: 'review',
        stepIndex: 5,
        stepType: 'review',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Review Kesalahan',
        subtitle: 'Ulangi soal keliru atau pemantapan ringan',
        icon: 'rotate-ccw',
        mobileIcon: 'refresh-outline',
        questionCount: 3,
        usesMainBank: true,
        preferWrongHistory: true,
        fallbackReinforcementCount: 3,
        difficultyBias: 'light',
        xpReward: xpCfg.review,
        rakaPose,
        topics: cfg.primaryTopics.slice(),
        fallbackTopics: cfg.fallbackTopics.slice(),
      },
      {
        id: `${prefix}_match`,
        stepId: 'match',
        stepIndex: 6,
        stepType: 'match',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Pasangkan Konsep',
        subtitle: 'Pasangkan istilah, rumus, & akun ekonomi',
        icon: 'layers',
        mobileIcon: 'albums-outline',
        questionCount: 0,
        usesMainBank: false,
        xpReward: xpCfg.match,
        rakaPose,
        matchPairs,
      },
      {
        id: `${prefix}_boss`,
        stepId: 'boss',
        stepIndex: 7,
        stepType: 'boss',
        mountainId: mid,
        posIndex: pos,
        grade: g,
        title: 'Uji Puncak Pos',
        subtitle: `${bossCount} soal HOTS penentu 1-3 ★ Pos ${pos}`,
        icon: 'trophy',
        mobileIcon: 'trophy-outline',
        questionCount: bossCount,
        usesMainBank: true,
        difficultyBias: 'hots',
        isPosGate: true,
        grantsPosStars: true,
        passThresholdPct: STAR_THRESHOLDS[1],
        xpReward: xpCfg.bossXp,
        rakaPose: pos === cfg.postCount ? 'raka-summit' : rakaPose,
        topics: cfg.primaryTopics.slice(),
        fallbackTopics: cfg.fallbackTopics.slice(),
      },
    ];
  }

  function getMountainAllSteps(mountainId, grade = 11) {
    const g = normalizeGrade(grade);
    const cfg = getMountainTopicConfig(mountainId, g);
    if (!cfg) return { mountainId, grade: g, postCount: 0, totalNodes: 0, posList: [] };
    const posList = [];
    for (let p = 1; p <= cfg.postCount; p += 1) {
      const steps = getMountainPosSteps(mountainId, p, g);
      posList.push({
        posIndex: p,
        isSummit: p === cfg.postCount,
        rakaPose: getRakaPoseForPos(mountainId, p, cfg.postCount),
        steps,
        jumpTest: getJumpTestConfig(mountainId, p, g),
      });
    }
    return {
      mountainId: cfg.mountainId,
      grade: g,
      level: cfg.level,
      postCount: cfg.postCount,
      totalNodes: cfg.postCount * STEP_TYPES.length,
      biome: cfg.biome,
      chapterTitle: cfg.chapterTitle,
      posList,
    };
  }

  function getJumpTestConfig(mountainId, targetPosIndex = 1, grade = 11) {
    const g = normalizeGrade(grade);
    const mid = String(mountainId || 'wycheproof').trim();
    const cfg = getMountainTopicConfig(mid, g) || getMountainTopicConfig('wycheproof', g);
    const pos = Math.max(1, Math.min(cfg.postCount, Math.floor(Number(targetPosIndex) || 1)));
    const expApi = root && root.EK && root.EK.mountainsExpedition;
    const xpCfg =
      expApi && typeof expApi.getMountainXpConfig === 'function'
        ? expApi.getMountainXpConfig(cfg.level)
        : null;
    return {
      ...JUMP_TEST_CONFIG,
      xpReward: xpCfg ? xpCfg.jumpTestXp : JUMP_TEST_CONFIG.xpReward,
      id: `pos${pos}_jump_test`,
      mountainId: mid,
      posIndex: pos,
      grade: g,
      chapterTitle: cfg.chapterTitle,
      primaryTopics: cfg.primaryTopics.slice(),
      fallbackTopics: cfg.fallbackTopics.slice(),
    };
  }

  function sanitizeChapterNode(rawCh) {
    const src = rawCh && typeof rawCh === 'object' ? rawCh : {};
    const completedSteps = Array.from(
      new Set(
        (Array.isArray(src.completedSteps) ? src.completedSteps : [])
          .map((s) => String(s || '').trim())
          .filter(Boolean)
      )
    );
    const stepStars = {};
    Object.entries(src.stepStars || {}).forEach(([k, v]) => {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) stepStars[String(k)] = Math.min(3, Math.round(n));
    });
    const stepAccuracy = {};
    Object.entries(src.stepAccuracy || {}).forEach(([k, v]) => {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) stepAccuracy[String(k)] = Math.min(100, Math.round(n));
    });
    return {
      completedSteps,
      stepStars,
      stepAccuracy,
      chestClaimed: Boolean(src.chestClaimed),
      jumped: Boolean(src.jumped),
      updatedAt: Math.max(0, Number(src.updatedAt) || 0),
    };
  }

  function extractRawEntryForMountain(progress, mountainId) {
    if (!progress || typeof progress !== 'object') return {};
    if (mountainId) {
      if (progress.mountains && typeof progress.mountains === 'object') {
        return progress.mountains[mountainId] && typeof progress.mountains[mountainId] === 'object'
          ? progress.mountains[mountainId]
          : {};
      }
      if (progress[mountainId] && typeof progress[mountainId] === 'object') {
        return progress[mountainId];
      }
    }
    if (
      'completedPos' in progress ||
      'posStars' in progress ||
      'posAccuracy' in progress ||
      'stars' in progress ||
      'chapters' in progress
    ) {
      return progress;
    }
    return {};
  }

  function normalizeMountainProgress(progress, mountain) {
    const mtnMeta = getMountainMeta(mountain);
    const mid = mtnMeta ? mtnMeta.id : (typeof mountain === 'string' ? mountain : null);
    const rawExtracted = extractRawEntryForMountain(progress, mid);
    const expApi = root && root.EK && root.EK.mountainsExpedition;
    const raw =
      mid && expApi && typeof expApi.reconcileMountainEntry === 'function'
        ? expApi.reconcileMountainEntry(mid, rawExtracted)
        : rawExtracted;

    const completedPos = Math.max(0, Number(raw.completedPos) || 0);
    const posStars = raw.posStars && typeof raw.posStars === 'object' ? { ...raw.posStars } : {};
    const posAccuracy = raw.posAccuracy && typeof raw.posAccuracy === 'object' ? { ...raw.posAccuracy } : {};
    const rawChapters = raw.chapters && typeof raw.chapters === 'object' ? raw.chapters : {};

    let maxPosDetected = mtnMeta ? mtnMeta.postCount : 4;
    maxPosDetected = Math.max(maxPosDetected, completedPos);
    Object.keys(posStars).forEach((k) => {
      const n = Number(k);
      if (Number.isFinite(n) && n > maxPosDetected) maxPosDetected = n;
    });
    Object.keys(rawChapters).forEach((k) => {
      const n = Number(k);
      if (Number.isFinite(n) && n > maxPosDetected) maxPosDetected = n;
    });

    const conqueredMs = raw.conqueredAt ? Date.parse(raw.conqueredAt) || 0 : 0;
    const chapters = {};

    for (let pos = 1; pos <= maxPosDetected; pos += 1) {
      const posKey = String(pos);
      const hasRawChapter = Boolean(rawChapters[posKey] && typeof rawChapters[posKey] === 'object');
      const starForPos = Math.max(0, Number(posStars[posKey]) || 0);
      const accForPos = Math.max(0, Number(posAccuracy[posKey]) || 0);
      const legacyDone = completedPos >= pos || starForPos >= 1;

      if (hasRawChapter) {
        const clean = sanitizeChapterNode(rawChapters[posKey]);
        if (legacyDone) {
          clean.completedSteps = Array.from(new Set([...STEP_TYPES, ...clean.completedSteps]));
          clean.stepStars.boss = Math.max(Number(clean.stepStars.boss) || 0, Math.max(1, starForPos));
          if (accForPos > 0) {
            clean.stepAccuracy.boss = Math.max(Number(clean.stepAccuracy.boss) || 0, accForPos);
          }
          if (!clean.jumped) clean.chestClaimed = true;
        }
        chapters[posKey] = clean;
      } else if (legacyDone) {
        chapters[posKey] = {
          completedSteps: STEP_TYPES.slice(),
          stepStars: { boss: Math.max(1, starForPos) },
          stepAccuracy: accForPos > 0 ? { boss: accForPos } : {},
          chestClaimed: true,
          jumped: false,
          updatedAt: conqueredMs,
        };
      }
    }

    const starsVal = Math.max(0, Math.min(3, Number(raw.stars) || 0));
    return {
      schemaVersion: SCHEMA_VERSION,
      completedPos,
      posStars,
      posAccuracy,
      stars: starsVal,
      conquered: starsVal >= 1,
      conqueredAt: starsVal >= 1 ? (raw.conqueredAt || null) : null,
      bestTimeMs: raw.bestTimeMs ? Number(raw.bestTimeMs) : null,
      endlessWave: Math.max(0, Number(raw.endlessWave) || 0),
      rewardClaimed: starsVal >= 1 ? true : Boolean(raw.rewardClaimed),
      chapters,
      progressScope: ISOLATED_PROGRESS_SCOPE,
      isolated: true,
    };
  }

  function applyMountainStepCompletion(progress, params = {}, explicitMountain = null) {
    const {
      mountainId,
      posIndex = 1,
      stepId,
      stepType,
      score = null,
      total = null,
      accuracyPct = null,
      elapsedMs = null,
      isJumpTest = false,
      passed = null,
      comboBonusXp = 0,
      nowMs = Date.now(),
    } = params || {};

    const mtn = getMountainMeta(explicitMountain || mountainId);
    const mid = (mtn && mtn.id) || String(mountainId || '').trim();
    const baseProg = progress && typeof progress === 'object' ? progress : {};
    const baseMtns = baseProg.mountains && typeof baseProg.mountains === 'object' ? { ...baseProg.mountains } : {};
    const baseRewards = Array.isArray(baseProg.unlockedRewards) ? baseProg.unlockedRewards.slice() : [];
    const baseSeen = baseProg.seenStories && typeof baseProg.seenStories === 'object'
      ? {
          levels: Array.isArray(baseProg.seenStories.levels) ? baseProg.seenStories.levels.slice() : [],
          summits: Array.isArray(baseProg.seenStories.summits) ? baseProg.seenStories.summits.slice() : [],
        }
      : { levels: [], summits: [] };

    if (!mid || !mtn) {
      return {
        nextProgress: {
          schemaVersion: SCHEMA_VERSION,
          mountains: baseMtns,
          unlockedRewards: baseRewards,
          seenStories: baseSeen,
        },
        entry: null,
        chapter: null,
        passed: false,
        posStars: 0,
        accuracyPct: 0,
        mountainStars: 0,
        conqueredNow: false,
        isPosCompleted: false,
        isSummitPass: false,
        xpGain: 0,
        rewardId: null,
        rewardName: null,
      };
    }

    const pos = Math.max(1, Math.min(mtn.postCount, Math.floor(Number(posIndex) || 1)));
    const posKey = String(pos);
    const rawStep = String(stepId || stepType || '').trim().toLowerCase();
    const jumpMode = Boolean(isJumpTest || rawStep === 'jump_test' || rawStep === 'jumptest');
    const canonicalStep = jumpMode ? 'jump_test' : (STEP_TYPES.includes(rawStep) ? rawStep : 'boss');

    let resolvedAcc = 100;
    if (accuracyPct !== null && accuracyPct !== undefined && Number.isFinite(Number(accuracyPct))) {
      resolvedAcc = Math.max(0, Math.min(100, Math.round(Number(accuracyPct))));
    } else if (total !== null && total !== undefined && Number(total) > 0) {
      const safeTotal = Math.max(1, Number(total));
      const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
      resolvedAcc = Math.round((safeScore / safeTotal) * 100);
    }

    const earnedStars = calcStarsLocal(resolvedAcc);
    let didPass;
    if (jumpMode) {
      didPass = resolvedAcc >= JUMP_TEST_CONFIG.passThresholdPct;
    } else if (canonicalStep === 'boss') {
      didPass = earnedStars >= 1;
    } else if (passed !== null && passed !== undefined) {
      didPass = Boolean(passed);
    } else {
      didPass = true;
    }

    const prevNorm = normalizeMountainProgress(baseProg, mtn);
    const cur = {
      completedPos: prevNorm.completedPos,
      posStars: { ...prevNorm.posStars },
      posAccuracy: { ...prevNorm.posAccuracy },
      stars: prevNorm.stars,
      conquered: prevNorm.stars >= 1,
      conqueredAt: prevNorm.conqueredAt,
      bestTimeMs: prevNorm.bestTimeMs,
      endlessWave: prevNorm.endlessWave,
      rewardClaimed: prevNorm.rewardClaimed,
      chapters: {},
      progressScope: ISOLATED_PROGRESS_SCOPE,
      isolated: true,
    };
    Object.entries(prevNorm.chapters || {}).forEach(([k, v]) => {
      cur.chapters[k] = sanitizeChapterNode(v);
    });

    const prevCh = cur.chapters[posKey]
      ? sanitizeChapterNode(cur.chapters[posKey])
      : {
          completedSteps: [],
          stepStars: {},
          stepAccuracy: {},
          chestClaimed: false,
          jumped: false,
          updatedAt: 0,
        };
    const prevStars = Number(cur.stars) || 0;
    const alreadyDoneStep = prevCh.completedSteps.includes(canonicalStep);
    const alreadyClaimedChest = prevCh.chestClaimed;

    const nextCh = {
      completedSteps: prevCh.completedSteps.slice(),
      stepStars: { ...prevCh.stepStars },
      stepAccuracy: { ...prevCh.stepAccuracy },
      chestClaimed: prevCh.chestClaimed,
      jumped: prevCh.jumped,
      updatedAt: Number(nowMs) || Date.now(),
    };

    if (jumpMode) {
      if (didPass) {
        nextCh.completedSteps = Array.from(new Set([...STEP_TYPES, ...nextCh.completedSteps]));
        nextCh.jumped = true;
        nextCh.stepStars.boss = Math.max(Number(nextCh.stepStars.boss) || 0, Math.max(1, earnedStars));
        nextCh.stepStars.jump_test = Math.max(Number(nextCh.stepStars.jump_test) || 0, Math.max(1, earnedStars));
        nextCh.stepAccuracy.boss = Math.max(Number(nextCh.stepAccuracy.boss) || 0, resolvedAcc);
        nextCh.stepAccuracy.jump_test = Math.max(Number(nextCh.stepAccuracy.jump_test) || 0, resolvedAcc);
      }
    } else if (didPass) {
      if (!nextCh.completedSteps.includes(canonicalStep)) {
        nextCh.completedSteps.push(canonicalStep);
      }
      nextCh.completedSteps.sort((a, b) => {
        const ia = STEP_TYPES.indexOf(a);
        const ib = STEP_TYPES.indexOf(b);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
      if (canonicalStep === 'chest') {
        nextCh.chestClaimed = true;
      }
      if (['practice', 'applied', 'review', 'boss'].includes(canonicalStep)) {
        nextCh.stepAccuracy[canonicalStep] = Math.max(Number(nextCh.stepAccuracy[canonicalStep]) || 0, resolvedAcc);
        nextCh.stepStars[canonicalStep] = Math.max(Number(nextCh.stepStars[canonicalStep]) || 0, earnedStars);
      }
    }

    cur.chapters[posKey] = nextCh;

    const triggersPosCompletion = didPass && (canonicalStep === 'boss' || jumpMode);
    if (triggersPosCompletion) {
      const posStarVal = Math.max(1, earnedStars);
      cur.posStars[posKey] = Math.max(Number(cur.posStars[posKey]) || 0, posStarVal);
      cur.posAccuracy[posKey] = Math.max(Number(cur.posAccuracy[posKey]) || 0, resolvedAcc);
      cur.completedPos = Math.max(Number(cur.completedPos) || 0, pos);
      for (let p = 1; p <= cur.completedPos; p += 1) {
        const pk = String(p);
        if ((Number(cur.posStars[pk]) || 0) < 1) cur.posStars[pk] = 1;
      }
      if (elapsedMs && Number(elapsedMs) > 0) {
        const ms = Math.round(Number(elapsedMs));
        if (!cur.bestTimeMs || ms < cur.bestTimeMs) cur.bestTimeMs = ms;
      }

      let allCleared = true;
      let accSum = 0;
      for (let p = 1; p <= mtn.postCount; p += 1) {
        const ps = Number(cur.posStars[String(p)]) || 0;
        if (ps < 1) {
          allCleared = false;
          break;
        }
        accSum += Number(cur.posAccuracy[String(p)]) || STAR_THRESHOLDS[1];
      }
      if (mtn.isEndless && pos >= mtn.postCount) {
        cur.endlessWave = (Number(cur.endlessWave) || 0) + 1;
        allCleared = true;
        accSum = resolvedAcc * mtn.postCount;
      }
      if (allCleared) {
        const avgAcc = accSum / Math.max(1, mtn.postCount);
        const mtnStars = Math.max(1, calcStarsLocal(avgAcc));
        cur.stars = Math.max(prevStars, mtnStars);
        if (!cur.conqueredAt) cur.conqueredAt = new Date(nextCh.updatedAt).toISOString();
        cur.rewardClaimed = true;
        if (mtn.unlockAvatarRewardId && !baseRewards.includes(mtn.unlockAvatarRewardId)) {
          baseRewards.push(mtn.unlockAvatarRewardId);
        }
      }
    }

    cur.conquered = Number(cur.stars) >= 1;
    cur.progressScope = ISOLATED_PROGRESS_SCOPE;
    cur.isolated = true;
    baseMtns[mid] = cur;
    const conqueredNow = prevStars < 1 && cur.stars >= 1;
    const isSummitPass = triggersPosCompletion && pos >= mtn.postCount;
    const safeComboXp = Math.max(0, Math.round(Number(comboBonusXp) || 0));

    let xpGain = safeComboXp;
    if (didPass) {
      const expApi = root && root.EK && root.EK.mountainsExpedition;
      if (expApi && typeof expApi.calculateMountainStepXp === 'function') {
        xpGain += expApi.calculateMountainStepXp(mtn, jumpMode ? 'jump_test' : canonicalStep, {
          earnedStars: Math.max(1, earnedStars),
          alreadyDoneStep,
          alreadyClaimedChest,
          conqueredNow,
        });
      } else if (jumpMode) {
        xpGain += JUMP_TEST_CONFIG.xpReward + mtn.difficultyTier * 10 + (conqueredNow ? 180 : 0);
      } else if (canonicalStep === 'boss') {
        xpGain += 60 + mtn.difficultyTier * 15 + Math.max(1, earnedStars) * 20 + (conqueredNow ? 180 : 0);
      } else if (canonicalStep === 'chest') {
        xpGain += alreadyClaimedChest ? 0 : (25 + mtn.difficultyTier * 5);
      } else {
        const baseStepXp = canonicalStep === 'concept' ? 15 : canonicalStep === 'applied' ? 35 : canonicalStep === 'practice' ? 30 : 25;
        xpGain += alreadyDoneStep ? Math.round(baseStepXp * 0.4) : baseStepXp;
      }
    }

    return {
      nextProgress: {
        schemaVersion: SCHEMA_VERSION,
        mountains: baseMtns,
        unlockedRewards: baseRewards,
        seenStories: baseSeen,
      },
      entry: cur,
      chapter: nextCh,
      passed: didPass,
      posStars: triggersPosCompletion ? Math.max(1, earnedStars) : 0,
      stepStars: didPass ? earnedStars : 0,
      accuracyPct: resolvedAcc,
      mountainStars: cur.stars,
      conqueredNow,
      isPosCompleted: triggersPosCompletion,
      isSummitPass,
      conqueredAt: cur.conqueredAt || null,
      xpGain,
      comboBonusXp: safeComboXp,
      rewardId: conqueredNow ? mtn.unlockAvatarRewardId : null,
      rewardName: conqueredNow ? mtn.unlockAvatarRewardName : null,
    };
  }

  function getMountainMeta(mountainOrId) {
    const expApi = root && root.EK && root.EK.mountainsExpedition;
    if (mountainOrId && typeof mountainOrId === 'object') {
      const mid = mountainOrId.id || mountainOrId.mountainId;
      const cfg = mid ? MOUNTAIN_TOPIC_MAP[mid] : null;
      return {
        id: mid || 'wycheproof',
        name: mountainOrId.name || (mid || 'Gunung'),
        level: Number(mountainOrId.level) || (cfg && cfg.level) || 1,
        postCount: Math.max(3, Number(mountainOrId.postCount) || (cfg && cfg.postCount) || 4),
        difficultyTier: Number(mountainOrId.difficultyTier) || (cfg && cfg.difficultyTier) || 1,
        isEndless: Boolean(mountainOrId.isEndless || (cfg && cfg.isEndless)),
        unlockAvatarRewardId: mountainOrId.unlockAvatarRewardId || null,
        unlockAvatarRewardName: mountainOrId.unlockAvatarRewardName || null,
      };
    }
    const mid = String(mountainOrId || '').trim();
    const fromExp = expApi && expApi.MOUNTAIN_BY_ID ? expApi.MOUNTAIN_BY_ID[mid] : null;
    if (fromExp) return fromExp;
    const cfg = MOUNTAIN_TOPIC_MAP[mid];
    if (cfg) {
      return {
        id: cfg.mountainId,
        name: cfg.mountainId,
        level: cfg.level,
        postCount: cfg.postCount,
        difficultyTier: cfg.difficultyTier,
        isEndless: Boolean(cfg.isEndless),
        unlockAvatarRewardId: null,
        unlockAvatarRewardName: null,
      };
    }
    return null;
  }

  return Object.freeze({
    SCHEMA_VERSION,
    BIOMES,
    RAKA_POSES,
    STEP_TYPES,
    STAR_THRESHOLDS,
    MOUNTAIN_TOPIC_MAP,
    CHAPTER_MATCH_PAIRS,
    JUMP_TEST_CONFIG,
    getMountainTopicConfig,
    getRakaPoseForPos,
    getMatchPairsForTopic,
    getMountainPosSteps,
    getMountainAllSteps,
    getJumpTestConfig,
    normalizeMountainProgress,
    applyMountainStepCompletion,
    recordMountainStepCompletion: applyMountainStepCompletion,
  });
});
