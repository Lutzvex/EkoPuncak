/* ==========================================================================
   EkoPuncak — Perpustakaan Buku Paket Resmi Kemendikbudristek (Kelas 10–12)
   File: src/data/textbook-library.js
   --------------------------------------------------------------------------
   Memetakan seluruh 21 file potongan PDF resmi dari 3 buku paket Kurikulum
   Merdeka (`public/assets/textbooks/` + fallback Supabase Storage `textbooks`)
   ke setiap bab pada Tab 1 (Kurikulum & Video) dan Tab 2 (Buku Paket & Rangkuman).
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.data = EK.data || {};

(function () {
  const EK = window.EK;

  const SUPABASE_BASE_URL =
    (EK.SUPABASE_CONFIG && EK.SUPABASE_CONFIG.SUPABASE_URL) ||
    'https://tpmlnvzildurclxxdqkj.supabase.co';
  const TEXTBOOK_BUCKET = 'textbooks';
  const LOCAL_BASE_PATH = 'public/assets/textbooks';

  const makePaths = (fileName) => ({
    fileName,
    localPath: `${LOCAL_BASE_PATH}/${fileName}`,
    storageUrl: `${SUPABASE_BASE_URL}/storage/v1/object/public/${TEXTBOOK_BUCKET}/${encodeURIComponent(fileName)}`,
  });

  /* 3 Buku Paket Resmi Kemendikbudristek (Banner Utama per Kelas) */
  const OFFICIAL_BOOKS = Object.freeze({
    10: Object.freeze({
      id: 'k10_full_ekonomi',
      grade: 10,
      phase: 'Fase E',
      section: 'full',
      badge: 'Tema 03 Utuh · IPS Kelas X',
      bookTitle: 'Ilmu Pengetahuan Sosial untuk SMA Kelas X',
      title: 'Tema 03 Utuh: Ilmu Ekonomi — Manusia & Upaya Pemenuhan Kebutuhan',
      subtitle: 'Buku Siswa Resmi Kemendikbudristek — khusus bagian Ilmu Ekonomi (tanpa Sejarah, Sosiologi & Geografi).',
      publisher: 'Kemendikbudristek Kurikulum Merdeka',
      edition: 'Edisi 2021',
      year: 2021,
      isbn: '978-602-244-361-2',
      specialNote: 'Ekstrak Khusus Tema 03: Ilmu Ekonomi — 68 Halaman',
      bookStart: 145,
      bookEnd: 212,
      bookPageRange: 'Hal. 145–212',
      pageCount: 68,
      sizeBytes: 941872,
      sizeLabel: '920 KB',
      primaryChapterId: 'k10-1',
      relatedChapterIds: ['k10-1', 'k10-2', 'k10-3', 'k10-4', 'k10-5', 'k10-6', 'k10-7', 'k10-8', 'k10-9', 'k10-10', 'k10-11', 'k10-12'],
      ...makePaths('k10_full_ekonomi.pdf'),
    }),
    11: Object.freeze({
      id: 'k11_full',
      grade: 11,
      phase: 'Fase F1',
      section: 'full',
      badge: 'Buku Paket Utuh · Kelas XI',
      bookTitle: 'Ekonomi untuk SMA/MA Kelas XI (Edisi Revisi)',
      title: 'Ekonomi untuk SMA/MA Kelas XI (Edisi Revisi 2024)',
      subtitle: 'Buku Siswa Resmi Kemendikbudristek Edisi Revisi 2024 lengkap dari Bab I hingga Glosarium.',
      publisher: 'Kemendikbudristek Kurikulum Merdeka',
      edition: 'Edisi Revisi 2024',
      year: 2024,
      isbn: '978-623-388-196-8',
      specialNote: 'Buku Paket Utuh Edisi Revisi 2024 — 216 Halaman',
      bookStart: 1,
      bookEnd: 206,
      bookPageRange: 'Hal. 1–206',
      pageCount: 216,
      sizeBytes: 10017083,
      sizeLabel: '9.6 MB',
      primaryChapterId: 'k11-1',
      relatedChapterIds: ['k11-1', 'k11-2', 'k11-3', 'k11-4', 'k11-5', 'k11-6', 'k11-7', 'k11-8', 'k11-9', 'k11-10'],
      ...makePaths('k11_full.pdf'),
    }),
    12: Object.freeze({
      id: 'k12_full',
      grade: 12,
      phase: 'Fase F2',
      section: 'full',
      badge: 'Buku Paket Utuh · Kelas XII',
      bookTitle: 'Ekonomi untuk SMA/MA Kelas XII',
      title: 'Ekonomi untuk SMA/MA Kelas XII (Kurikulum Merdeka)',
      subtitle: 'Buku Siswa Resmi Kemendikbudristek 2022 mencakup Ekonomi Internasional, Akuntansi & Review UTBK.',
      publisher: 'Kemendikbudristek Kurikulum Merdeka',
      edition: 'Edisi 2022',
      year: 2022,
      isbn: '978-602-427-972-1',
      specialNote: 'Buku Paket Utuh Kelas XII — 232 Halaman (Ekonomi Internasional, Akuntansi & Lampiran Review UTBK)',
      bookStart: 1,
      bookEnd: 220,
      bookPageRange: 'Hal. 1–220',
      pageCount: 232,
      sizeBytes: 12912196,
      sizeLabel: '12.3 MB',
      primaryChapterId: 'k12-10',
      relatedChapterIds: ['k12-1', 'k12-2', 'k12-3', 'k12-4', 'k12-5', 'k12-6', 'k12-7', 'k12-8', 'k12-9', 'k12-10'],
      ...makePaths('k12_full.pdf'),
    }),
  });

  /* 18 Potongan PDF per Bab & Lampiran Review UTBK (total 21 file bersama 3 buku utuh) */
  const TEXTBOOK_SLICES = Object.freeze([
    /* ===================== KELAS 10 (5 POTONGAN TEMA 03) ===================== */
    {
      id: 'k10_bab1_pengantar_ekonomi',
      grade: 10,
      section: 'chapter',
      badge: 'Bab 1',
      shortTitle: 'Pengantar Ilmu Ekonomi & Kelangkaan',
      title: 'Pengantar Ilmu Ekonomi, Kelangkaan, Skala Prioritas & Literasi Keuangan',
      subtitle: 'Sejarah & pengertian ilmu ekonomi, kelangkaan, biaya peluang, skala prioritas, dan literasi keuangan.',
      bookStart: 145,
      bookEnd: 166,
      bookPageRange: 'Hal. 145–166',
      pageCount: 22,
      sizeBytes: 340222,
      sizeLabel: '332 KB',
      primaryChapterId: 'k10-1',
      relatedChapterIds: ['k10-1', 'k10-2'],
      ...makePaths('k10_bab1_pengantar_ekonomi.pdf'),
    },
    {
      id: 'k10_bab2_kegiatan_ekonomi',
      grade: 10,
      section: 'chapter',
      badge: 'Bab 2',
      shortTitle: 'Kegiatan Ekonomi (P-D-K)',
      title: 'Kegiatan Ekonomi (Produksi, Distribusi, Konsumsi)',
      subtitle: 'Ringkasan konsep inti produksi, distribusi, konsumsi dan keterkaitan antarpelaku ekonomi.',
      bookStart: 167,
      bookEnd: 168,
      bookPageRange: 'Hal. 167–168',
      pageCount: 2,
      sizeBytes: 121493,
      sizeLabel: '119 KB',
      primaryChapterId: 'k10-3',
      relatedChapterIds: ['k10-3', 'k10-4'],
      ...makePaths('k10_bab2_kegiatan_ekonomi.pdf'),
    },
    {
      id: 'k10_bab3_pasar_harga',
      grade: 10,
      section: 'chapter',
      badge: 'Bab 3',
      shortTitle: 'Pasar & Harga Keseimbangan',
      title: 'Pasar & Terbentuknya Harga Pasar (Permintaan, Penawaran, Keseimbangan)',
      subtitle: 'Hukum permintaan-penawaran, pergeseran kurva, keseimbangan harga pasar, dan struktur pasar.',
      bookStart: 169,
      bookEnd: 184,
      bookPageRange: 'Hal. 169–184',
      pageCount: 16,
      sizeBytes: 346360,
      sizeLabel: '338 KB',
      primaryChapterId: 'k10-5',
      relatedChapterIds: ['k10-5', 'k10-6'],
      ...makePaths('k10_bab3_pasar_harga.pdf'),
    },
    {
      id: 'k10_bab4_lembaga_keuangan',
      grade: 10,
      section: 'chapter',
      badge: 'Bab 4',
      shortTitle: 'Lembaga Keuangan & OJK',
      title: 'Lembaga Keuangan (Bank, IKNB, Pasar Modal & OJK)',
      subtitle: 'Perbankan konvensional & syariah, IKNB (asuransi, pegadaian, dana pensiun), pasar modal & OJK.',
      bookStart: 185,
      bookEnd: 205,
      bookPageRange: 'Hal. 185–205',
      pageCount: 21,
      sizeBytes: 302413,
      sizeLabel: '295 KB',
      primaryChapterId: 'k10-7',
      relatedChapterIds: ['k10-7', 'k10-8', 'k10-10', 'k10-12'],
      ...makePaths('k10_bab4_lembaga_keuangan.pdf'),
    },
    {
      id: 'k10_evaluasi_ekonomi',
      grade: 10,
      section: 'chapter',
      badge: 'Evaluasi',
      shortTitle: 'Kesimpulan Visual & Evaluasi',
      title: 'Kesimpulan Visual & Evaluasi Tema Ilmu Ekonomi',
      subtitle: 'Peta konsep visual Tema 03, proyek refleksi, uji kompetensi akhir tema & penilaian diri.',
      bookStart: 206,
      bookEnd: 212,
      bookPageRange: 'Hal. 206–212',
      pageCount: 7,
      sizeBytes: 240384,
      sizeLabel: '235 KB',
      primaryChapterId: 'k10-9',
      relatedChapterIds: ['k10-9', 'k10-11'],
      ...makePaths('k10_evaluasi_ekonomi.pdf'),
    },

    /* ===================== KELAS 11 (8 POTONGAN BAB & SUB-BAB) ===================== */
    {
      id: 'k11_bab1_pertumbuhan_kemiskinan',
      grade: 11,
      section: 'chapter',
      badge: 'Bab I (Utuh)',
      shortTitle: 'Bab I: Pertumbuhan & Kemiskinan',
      title: 'Bab I: Pertumbuhan Ekonomi & Kemiskinan',
      subtitle: 'Satu bab utuh mencakup Pendapatan Nasional, Pertumbuhan Ekonomi, Kesenjangan/Gini & Ekonomi Digital.',
      bookStart: 1,
      bookEnd: 54,
      bookPageRange: 'Hal. 1–54',
      pageCount: 54,
      sizeBytes: 3376089,
      sizeLabel: '3.2 MB',
      primaryChapterId: 'k11-1',
      relatedChapterIds: ['k11-1', 'k11-2', 'k11-8'],
      ...makePaths('k11_bab1_pertumbuhan_kemiskinan.pdf'),
    },
    {
      id: 'k11_bab1a_pendapatan_nasional',
      grade: 11,
      section: 'chapter',
      badge: 'Bab IA',
      shortTitle: 'Pendapatan Nasional & Per Kapita',
      title: 'Pendapatan Nasional & Pendapatan per Kapita',
      subtitle: 'Konsep PDB/GDP, PNB/GNP, NNP, NNI, PI, DI, 3 pendekatan perhitungan & pendapatan per kapita.',
      bookStart: 1,
      bookEnd: 15,
      bookPageRange: 'Hal. 1–15',
      pageCount: 15,
      sizeBytes: 1467165,
      sizeLabel: '1.4 MB',
      primaryChapterId: 'k11-1',
      relatedChapterIds: ['k11-1'],
      ...makePaths('k11_bab1a_pendapatan_nasional.pdf'),
    },
    {
      id: 'k11_bab1b_pertumbuhan_ekonomi',
      grade: 11,
      section: 'chapter',
      badge: 'Bab IB',
      shortTitle: 'Pertumbuhan Ekonomi & Teori',
      title: 'Pertumbuhan Ekonomi & Teorinya',
      subtitle: 'Rumus laju pertumbuhan ekonomi (PDB riil), teori pertumbuhan Klasik, Neoklasik, Historis & Schumpeter.',
      bookStart: 16,
      bookEnd: 24,
      bookPageRange: 'Hal. 16–24',
      pageCount: 9,
      sizeBytes: 568492,
      sizeLabel: '555 KB',
      primaryChapterId: 'k11-2',
      relatedChapterIds: ['k11-2'],
      ...makePaths('k11_bab1b_pertumbuhan_ekonomi.pdf'),
    },
    {
      id: 'k11_bab1c_kesenjangan_kemiskinan',
      grade: 11,
      section: 'chapter',
      badge: 'Bab IC',
      shortTitle: 'Kesenjangan & Kurva Lorenz',
      title: 'Kesenjangan Ekonomi, Kurva Lorenz/Gini & Kemiskinan',
      subtitle: 'Distribusi pendapatan, pembacaan Kurva Lorenz, Koefisien Gini, faktor kemiskinan & solusinya.',
      bookStart: 25,
      bookEnd: 42,
      bookPageRange: 'Hal. 25–42',
      pageCount: 18,
      sizeBytes: 1357362,
      sizeLabel: '1.3 MB',
      primaryChapterId: 'k11-1',
      relatedChapterIds: ['k11-1', 'k11-2'],
      ...makePaths('k11_bab1c_kesenjangan_kemiskinan.pdf'),
    },
    {
      id: 'k11_bab1d_ekonomi_digital',
      grade: 11,
      section: 'chapter',
      badge: 'Bab ID',
      shortTitle: 'Ekonomi Digital & Fintech',
      title: 'Ekonomi Digital & Fintech',
      subtitle: 'Transformasi ekonomi digital, e-commerce, fintech, inklusi keuangan & asesmen akhir Bab I.',
      bookStart: 43,
      bookEnd: 54,
      bookPageRange: 'Hal. 43–54',
      pageCount: 12,
      sizeBytes: 580117,
      sizeLabel: '567 KB',
      primaryChapterId: 'k11-10',
      relatedChapterIds: ['k11-10'],
      ...makePaths('k11_bab1d_ekonomi_digital.pdf'),
    },
    {
      id: 'k11_bab2_ketenagakerjaan',
      grade: 11,
      section: 'chapter',
      badge: 'Bab II',
      shortTitle: 'Ketenagakerjaan & Upah',
      title: 'Bab II: Ketenagakerjaan, Pengangguran & Sistem Upah',
      subtitle: 'Angkatan kerja, TPAK, TPT, peningkatan kualitas tenaga kerja, sistem upah & jenis pengangguran.',
      bookStart: 55,
      bookEnd: 90,
      bookPageRange: 'Hal. 55–90',
      pageCount: 36,
      sizeBytes: 1841842,
      sizeLabel: '1.8 MB',
      primaryChapterId: 'k11-3',
      relatedChapterIds: ['k11-3'],
      ...makePaths('k11_bab2_ketenagakerjaan.pdf'),
    },
    {
      id: 'k11_bab3_uang_inflasi_moneter',
      grade: 11,
      section: 'chapter',
      badge: 'Bab III',
      shortTitle: 'Uang, Inflasi & Moneter',
      title: 'Bab III: Uang, Inflasi & Kebijakan Moneter',
      subtitle: 'Teori permintaan & penawaran uang, indeks harga (IHK), inflasi, serta instrumen kebijakan moneter BI.',
      bookStart: 91,
      bookEnd: 138,
      bookPageRange: 'Hal. 91–138',
      pageCount: 48,
      sizeBytes: 2174552,
      sizeLabel: '2.1 MB',
      primaryChapterId: 'k11-4',
      relatedChapterIds: ['k11-4', 'k11-5', 'k11-9'],
      ...makePaths('k11_bab3_uang_inflasi_moneter.pdf'),
    },
    {
      id: 'k11_bab4_apbn_apbd_fiskal',
      grade: 11,
      section: 'chapter',
      badge: 'Bab IV',
      shortTitle: 'APBN, APBD & Fiskal',
      title: 'Bab IV: APBN, APBD, Perpajakan & Kebijakan Fiskal',
      subtitle: 'Struktur & fungsi APBN/APBD, pajak PPh/PBB/PPN, belanja negara & instrumen kebijakan fiskal.',
      bookStart: 139,
      bookEnd: 186,
      bookPageRange: 'Hal. 139–186',
      pageCount: 48,
      sizeBytes: 3296296,
      sizeLabel: '3.1 MB',
      primaryChapterId: 'k11-6',
      relatedChapterIds: ['k11-6', 'k11-7'],
      ...makePaths('k11_bab4_apbn_apbd_fiskal.pdf'),
    },

    /* ===================== KELAS 12 (3 BAB UTAMA + 2 REVIEW UTBK) ===================== */
    {
      id: 'k12_bab_ekonomi_internasional',
      grade: 12,
      section: 'chapter',
      badge: 'Bab 2 · Buku XII',
      shortTitle: 'Ekonomi Internasional',
      title: 'Ekonomi Internasional (Perdagangan, Kebijakan, Neraca Pembayaran & Kerja Sama)',
      subtitle: 'Teori keunggulan mutlak/komparatif, tarif & kuota, neraca pembayaran, kurs valas & kerja sama global.',
      bookStart: 39,
      bookEnd: 90,
      bookPageRange: 'Hal. 39–90',
      pageCount: 52,
      sizeBytes: 3412078,
      sizeLabel: '3.3 MB',
      primaryChapterId: 'k12-10',
      relatedChapterIds: ['k12-10'],
      ...makePaths('k12_bab_ekonomi_internasional.pdf'),
    },
    {
      id: 'k12_bab_akuntansi_pda',
      grade: 12,
      section: 'chapter',
      badge: 'Bab 4A · Akuntansi',
      shortTitle: 'Akuntansi 1: PDA & Transaksi',
      title: 'Akuntansi — Bagian 1: Persamaan Dasar Akuntansi, Bukti & Analisis Transaksi',
      subtitle: 'Sistem informasi akuntansi, persamaan Aset = Liabilitas + Ekuitas, bukti & analisis transaksi.',
      bookStart: 133,
      bookEnd: 169,
      bookPageRange: 'Hal. 133–169',
      pageCount: 37,
      sizeBytes: 2894934,
      sizeLabel: '2.8 MB',
      primaryChapterId: 'k12-2',
      relatedChapterIds: ['k12-1', 'k12-2', 'k12-3', 'k12-6'],
      ...makePaths('k12_bab_akuntansi_pda.pdf'),
    },
    {
      id: 'k12_bab_akuntansi_laporan',
      grade: 12,
      section: 'chapter',
      badge: 'Bab 4B · Akuntansi',
      shortTitle: 'Akuntansi 2: Laporan Keuangan',
      title: 'Akuntansi — Bagian 2: Laporan Keuangan',
      subtitle: 'Penyusunan Laporan Laba Rugi, Perubahan Ekuitas, Posisi Keuangan (Neraca) & latihan kasus akhir bab.',
      bookStart: 170,
      bookEnd: 197,
      bookPageRange: 'Hal. 170–197',
      pageCount: 28,
      sizeBytes: 931431,
      sizeLabel: '910 KB',
      primaryChapterId: 'k12-5',
      relatedChapterIds: ['k12-4', 'k12-5', 'k12-7', 'k12-8'],
      ...makePaths('k12_bab_akuntansi_laporan.pdf'),
    },
    {
      id: 'k12_review_pembangunan_ekonomi',
      grade: 12,
      section: 'review_utbk',
      badge: 'Review UTBK · Bab 1',
      shortTitle: 'Review UTBK: Pembangunan & Digital',
      title: 'Review UTBK: Pertumbuhan, Pembangunan Ekonomi & Ekonomi Digital',
      subtitle: 'Lampiran review buku Kelas XII 2022 untuk pemantapan materi pembangunan ekonomi & transformasi digital.',
      bookStart: 1,
      bookEnd: 38,
      bookPageRange: 'Hal. 1–38',
      pageCount: 38,
      sizeBytes: 3079113,
      sizeLabel: '2.9 MB',
      primaryChapterId: 'k12-9',
      relatedChapterIds: ['k12-9'],
      ...makePaths('k12_review_pembangunan_ekonomi.pdf'),
    },
    {
      id: 'k12_review_apbn_apbd_pajak',
      grade: 12,
      section: 'review_utbk',
      badge: 'Review UTBK · Bab 3',
      shortTitle: 'Review UTBK: APBN, APBD & Pajak',
      title: 'Review UTBK: APBN, APBD & Perpajakan',
      subtitle: 'Lampiran review buku Kelas XII 2022 untuk bedah cepat APBN, APBD, PPh, PBB & kebijakan fiskal UTBK.',
      bookStart: 91,
      bookEnd: 132,
      bookPageRange: 'Hal. 91–132',
      pageCount: 42,
      sizeBytes: 2876382,
      sizeLabel: '2.7 MB',
      primaryChapterId: 'k12-9',
      relatedChapterIds: ['k12-9'],
      ...makePaths('k12_review_apbn_apbd_pajak.pdf'),
    },
  ]);

  /* Pemetaan 1-ke-1 setiap bab Tab 1 -> potongan PDF Buku Paket paling relevan */
  const CHAPTER_TEXTBOOK_MAP = Object.freeze({
    /* Kelas 10 (12 Bab) */
    'k10-1': 'k10_bab1_pengantar_ekonomi',
    'k10-2': 'k10_bab1_pengantar_ekonomi',
    'k10-3': 'k10_bab2_kegiatan_ekonomi',
    'k10-4': 'k10_bab2_kegiatan_ekonomi',
    'k10-5': 'k10_bab3_pasar_harga',
    'k10-6': 'k10_bab3_pasar_harga',
    'k10-7': 'k10_bab4_lembaga_keuangan',
    'k10-8': 'k10_bab4_lembaga_keuangan',
    'k10-9': 'k10_evaluasi_ekonomi',
    'k10-10': 'k10_bab4_lembaga_keuangan',
    'k10-11': 'k10_evaluasi_ekonomi',
    'k10-12': 'k10_bab4_lembaga_keuangan',

    /* Kelas 11 (10 Bab) */
    'k11-1': 'k11_bab1a_pendapatan_nasional',
    'k11-2': 'k11_bab1b_pertumbuhan_ekonomi',
    'k11-3': 'k11_bab2_ketenagakerjaan',
    'k11-4': 'k11_bab3_uang_inflasi_moneter',
    'k11-5': 'k11_bab3_uang_inflasi_moneter',
    'k11-6': 'k11_bab4_apbn_apbd_fiskal',
    'k11-7': 'k11_bab4_apbn_apbd_fiskal',
    'k11-8': 'k11_bab1_pertumbuhan_kemiskinan',
    'k11-9': 'k11_bab3_uang_inflasi_moneter',
    'k11-10': 'k11_bab1d_ekonomi_digital',

    /* Kelas 12 (10 Bab — Siklus Akuntansi + Ekonomi Digital + Ekonomi Internasional) */
    'k12-1': 'k12_bab_akuntansi_pda',
    'k12-2': 'k12_bab_akuntansi_pda',
    'k12-3': 'k12_bab_akuntansi_pda',
    'k12-4': 'k12_bab_akuntansi_laporan',
    'k12-5': 'k12_bab_akuntansi_laporan',
    'k12-6': 'k12_bab_akuntansi_pda',
    'k12-7': 'k12_bab_akuntansi_laporan',
    'k12-8': 'k12_bab_akuntansi_laporan',
    'k12-9': 'k12_review_pembangunan_ekonomi',
    'k12-10': 'k12_bab_ekonomi_internasional',
  });

  const ALL_ITEMS = Object.freeze([
    OFFICIAL_BOOKS[10],
    OFFICIAL_BOOKS[11],
    OFFICIAL_BOOKS[12],
    ...TEXTBOOK_SLICES,
  ]);

  const BY_ID = Object.freeze(
    ALL_ITEMS.reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {})
  );

  function getOfficialBook(grade) {
    const g = Number(grade) || 11;
    return OFFICIAL_BOOKS[g] || OFFICIAL_BOOKS[11];
  }

  function getChapterSlices(grade) {
    const g = Number(grade) || 11;
    return TEXTBOOK_SLICES.filter((it) => it.grade === g && it.section === 'chapter');
  }

  function getReviewUtbkSlices(grade) {
    const g = Number(grade) || 11;
    return TEXTBOOK_SLICES.filter((it) => it.grade === g && it.section === 'review_utbk');
  }

  /** Semua PDF buku paket untuk 1 kelas (1 buku utuh + potongan bab + review UTBK jika ada) */
  function getGradeTextbooks(grade) {
    const g = Number(grade) || 11;
    const book = OFFICIAL_BOOKS[g];
    const slices = TEXTBOOK_SLICES.filter((it) => it.grade === g);
    return book ? [book, ...slices] : slices;
  }

  function getById(id) {
    if (!id) return null;
    const clean = String(id).replace(/\.pdf$/i, '');
    return BY_ID[clean] || null;
  }

  function getTextbookForChapter(chapterId) {
    const mappedId = CHAPTER_TEXTBOOK_MAP[String(chapterId || '')];
    if (mappedId && BY_ID[mappedId]) return BY_ID[mappedId];
    const m = String(chapterId || '').match(/^k(10|11|12)-/);
    if (m) return OFFICIAL_BOOKS[Number(m[1])] || null;
    return null;
  }

  function countReadForGrade(grade, readIds) {
    const list = getGradeTextbooks(grade);
    const set = new Set((Array.isArray(readIds) ? readIds : []).map(String));
    const read = list.filter((it) => set.has(it.id) || set.has(it.fileName)).length;
    return { read, total: list.length };
  }

  EK.data.textbookLibrary = Object.freeze({
    BUCKET: TEXTBOOK_BUCKET,
    LOCAL_BASE_PATH,
    OFFICIAL_BOOKS,
    TEXTBOOK_SLICES,
    CHAPTER_TEXTBOOK_MAP,
    ALL_ITEMS,
    getOfficialBook,
    getChapterSlices,
    getReviewUtbkSlices,
    getGradeTextbooks,
    getById,
    getTextbookForChapter,
    countReadForGrade,
  });
})();
