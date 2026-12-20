// Standarisasi Skema Soal Universal (Backward-Compatible)
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.utils = root.EK.utils || {};
    root.EK.questionSchema = api;
    root.EK.utils.questionSchema = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  /* Daftar resmi 32 Bab Kurikulum Ekonomi SMA EkoPuncak */
  const CURRICULUM_CHAPTERS = Object.freeze({
    10: Object.freeze([
      'Bab 1: Konsep Dasar Ilmu Ekonomi',
      'Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi',
      'Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen',
      'Bab 4: Pelaku Ekonomi & Circular Flow Diagram',
      'Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas',
      'Bab 6: Struktur & Bentuk Pasar dalam Perekonomian',
      'Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)',
      'Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran',
      'Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)',
      'Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)',
      'Bab 11: Konsep Manajemen',
      'Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)',
    ]),
    11: Object.freeze([
      'Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi',
      'Bab 2: Pertumbuhan & Pembangunan Ekonomi',
      'Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran',
      'Bab 4: Teori Uang, Indeks Harga & Inflasi',
      'Bab 5: Kebijakan Moneter & Kebijakan Fiskal',
      'Bab 6: APBN & APBD',
      'Bab 7: Perpajakan di Indonesia',
      'Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional',
      'Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa',
      'Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global',
    ]),
    12: Object.freeze([
      'Bab 1: Akuntansi sebagai Sistem Informasi',
      'Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi',
      'Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo',
      'Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa',
      'Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa',
      'Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu',
      'Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang',
      'Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang',
      'Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi',
      'Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama',
    ]),
  });

  /* Peta konversi kode bab/sub-bab lama ke nomor bab resmi (1-based) */
  const LEGACY_CHAPTER_MAP = Object.freeze({
    // Kelas 10
    '10.01': 1, '10.01.01': 1, '10.01.02': 1, '10.01.03': 2, '10.01.04': 1, '10.01.05': 2,
    '10.02': 5, '10.02.06': 4,
    '10.03': 6, '10.03.02': 3, '10.03.03': 3, '10.03.05': 3,
    '10.04': 7, '10.04.05': 10,
    '10.05': 8,
    '10.06': 9, '10.06.03': 11,
    '10.07': 12,
    'k10-kelangkaan': 1, 'k10-sistem': 2, 'k10-produksi': 3, 'k10-konsumen': 3,
    'k10-circular': 4, 'k10-pasar': 5, 'k10-elastisitas': 5, 'k10-struktur-pasar': 6,
    'k10-lembaga-keuangan': 7, 'k10-bank-sentral': 8, 'k10-badan-usaha': 9,
    'k10-koperasi': 10, 'k10-manajemen': 11, 'k10-syariah': 12,
    // Kelas 11
    '11.01': 1, '11.01.04': 2,
    '11.02': 3,
    '11.03': 4, '11.03.04': 5, '11.03.05': 5,
    '11.04': 6, '11.04.03': 7, '11.04.04': 7, '11.04.05': 7,
    '11.05': 8, '11.05.03': 9, '11.05.04': 9, '11.05.05': 10,
    '11.06': 10,
    'k11-pdb': 1, 'k11-pertumbuhan': 2, 'k11-ketenagakerjaan': 3, 'k11-inflasi': 4,
    'k11-moneter': 5, 'k11-fiskal': 5, 'k11-apbn': 6, 'k11-pajak': 7,
    'k11-perdagangan': 8, 'k11-kurs': 9, 'k11-neraca': 9, 'k11-pasar-modal': 10,
    // Kelas 12
    '12.01': 2, '12.01.01': 1, '12.01.02': 2,
    '12.02': 3, '12.02.03': 4, '12.02.04': 4, '12.02.05': 5, '12.02.06': 5,
    '12.03': 6, '12.03.03': 7, '12.03.04': 7, '12.03.05': 8, '12.03.06': 8,
    '12.04': 9, '12.05': 10,
    'utbk': 9,
    'k12-akuntansi': 1, 'k12-pda': 2, 'k12-jurnal': 3, 'k12-jasa': 3,
    'k12-ajp': 4, 'k12-penyesuaian': 4, 'k12-laporan-jasa': 5,
    'k12-dagang': 6, 'k12-hpp': 7, 'k12-laporan-dagang': 8,
    'k12-digital': 9, 'k12-utbk': 9, 'k12-internasional': 10,
  });

  const SEED_CHAPTER_TO_SUB = Object.freeze({
    'k10-kelangkaan': '10.01.01',
    'k10-pasar': '10.02.03',
    'k10-elastisitas': '10.02.02',
    'k10-struktur-pasar': '10.03.01',
    'k10-lembaga-keuangan': '10.04.01',
    'k10-produksi': '10.03.02',
    'k10-koperasi': '10.04.05',
    'k11-pdb': '11.01.01',
    'k11-ketenagakerjaan': '11.01.05',
    'k11-pertumbuhan': '11.01.03',
    'k11-apbn': '11.05.01',
    'k11-inflasi': '11.02.01',
    'k11-moneter': '11.03.02',
    'k11-perdagangan': '11.04.01',
    'k11-kurs': '11.04.02',
    'k12-pda': '12.01.01',
    'k12-jasa': '12.01.02',
    'k12-dagang': '12.02.02',
    'k12-penyesuaian': '12.01.05',
    'k12-hpp': '12.02.03',
  });

  const CURRICULUM_CH_TO_SUB = Object.freeze({
    'k10-1': '10.01.02', 'k10-2': '10.01.05', 'k10-3': '10.03.03', 'k10-4': '10.02.06',
    'k10-5': '10.02.05', 'k10-6': '10.03.04', 'k10-7': '10.04.02', 'k10-8': '10.05.01',
    'k10-9': '10.06.01', 'k10-10': '10.04.05', 'k10-11': '10.06.03', 'k10-12': '10.07.01',
    'k11-1': '11.01.01', 'k11-2': '11.01.03', 'k11-3': '11.01.05', 'k11-4': '11.02.02',
    'k11-5': '11.03.03', 'k11-6': '11.05.01', 'k11-7': '11.05.04', 'k11-8': '11.04.05',
    'k11-9': '11.04.03', 'k11-10': '11.06.01',
    'k12-1': '12.01.03', 'k12-2': '12.01.01', 'k12-3': '12.01.02', 'k12-4': '12.01.05',
    'k12-5': '12.01.07', 'k12-6': '12.02.02', 'k12-7': '12.02.03', 'k12-8': '12.02.07',
    'k12-9': '12.03.01', 'k12-10': '12.05.01',
  });

  function resolveSubchapterCode(raw, grade) {
    if (!raw || typeof raw !== 'object') return '';
    const direct = String(raw.subchapter_code || raw.subchapterCode || '').trim();
    if (direct && /^(?:10|11|12|UTBK)\.\d{2}\.\d{2}$/i.test(direct)) {
      return direct.toUpperCase().startsWith('UTBK') ? `UTBK${direct.slice(4)}` : direct;
    }
    const chCode = String(raw.chapter_code || raw.chapterCode || raw.chapterId || raw.chapter_id || '').trim().toLowerCase();
    if (chCode) {
      if (SEED_CHAPTER_TO_SUB[chCode]) return SEED_CHAPTER_TO_SUB[chCode];
      if (CURRICULUM_CH_TO_SUB[chCode]) return CURRICULUM_CH_TO_SUB[chCode];
    }
    if (direct) return direct;
    const g = Number(grade) || 10;
    return g === 11 ? '11.01.01' : g === 12 ? '12.01.01' : '10.01.01';
  }

  const DEFAULT_SOURCE_LABELS = Object.freeze({
    buku_paket: {
      10: 'Buku Ekonomi SMA Kelas X Kemendikbudristek',
      11: 'Buku Ekonomi SMA Kelas XI Kemendikbudristek',
      12: 'Buku Ekonomi SMA Kelas XII Kemendikbudristek',
    },
    arsip_internet: 'Arsip TKA & Seleksi Mandiri PTN / OSN Ekonomi',
    adaptif_ai: 'Adaptif AI — Studi Kasus Modern',
  });

  const STOP_WORDS = new Set([
    'yang', 'dan', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'dalam', 'adalah',
    'oleh', 'atau', 'jika', 'apabila', 'maka', 'akan', 'tersebut', 'suatu', 'sebuah',
    'seorang', 'berikut', 'ini', 'itu', 'atas', 'sebesar', 'sebagai', 'secara', 'dapat',
    'perhatikan', 'amati', 'diketahui', 'tentukan', 'berdasarkan', 'berapakah', 'manakah',
    'paling', 'tepat', 'benar', 'salah', 'pernyataan', 'nilai', 'jumlah', 'total', 'tahun',
    'bulan', 'hari', 'unit', 'orang', 'kota', 'negara', 'perusahaan', 'toko', 'usaha',
    'juta', 'ribu', 'triliun', 'miliar', 'rupiah', 'persen', 'data', 'tabel', 'grafik',
    'diagram', 'kurva', 'diatas', 'atas', 'bawah', 'soal',
  ]);

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  /**
   * Menghapus sintaks LaTeX mentah agar teks soal/pembahasan langsung bersih dibaca.
   */
  function stripRawLatex(rawText) {
    if (Array.isArray(rawText)) {
      return rawText.map((step) => stripRawLatex(step)).filter(Boolean);
    }
    let out = String(rawText ?? '')
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
      .replace(/\u2011/g, '-')
      .replace(/[\u200B-\u200D\uFEFF]/g, '');

    if (out.includes('\\') || out.includes('&=')) {
      out = out
        .replace(/\\begin\{(?:aligned|align\*?|equation\*?|gather\*?|cases)\}/gi, '\n')
        .replace(/\\end\{(?:aligned|align\*?|equation\*?|gather\*?|cases)\}/gi, '\n')
        .replace(/\\\[/g, '\n')
        .replace(/\\\]/g, '\n')
        .replace(/\\\(/g, '')
        .replace(/\\\)/g, '');
      for (let i = 0; i < 3; i += 1) {
        out = out
          .replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1')
          .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) ÷ ($2)');
      }
      out = out
        .replace(/&=/g, ' = ')
        .replace(/\\times\b/g, '×')
        .replace(/\\cdot\b/g, '×')
        .replace(/\\div\b/g, '÷')
        .replace(/\\pm\b/g, '±')
        .replace(/\\(?:leq|le)\b/g, '≤')
        .replace(/\\(?:geq|ge)\b/g, '≥')
        .replace(/\\(?:neq|ne)\b/g, '≠')
        .replace(/\\approx\b/g, '≈')
        .replace(/\\(?:rightarrow|to)\b/g, '→')
        .replace(/\\Rightarrow\b/g, '⇒')
        .replace(/\\checkmark\b/g, '✓')
        .replace(/\\Delta\b/g, 'Δ')
        .replace(/\\sum\b/g, 'Σ')
        .replace(/\\pi\b/g, 'π')
        .replace(/\\%/g, '%')
        .replace(/\\(?:q?quad|,|;|:|!)/g, ' ')
        .replace(/\\\\(?=\s*(?:\n|$))/g, '\n');
    }
    return out.replace(/[ \t]{2,}/g, ' ').trim();
  }

  function normalizeGrade(val, fallback = 11) {
    const n = Number(val);
    if (n === 10 || n === 11 || n === 12) return n;
    const str = String(val || '').toUpperCase();
    if (/\b(12|XII)\b/.test(str)) return 12;
    if (/\b(11|XI)\b/.test(str)) return 11;
    if (/\b(10|X)\b/.test(str)) return 10;
    return fallback === 10 || fallback === 12 ? fallback : 11;
  }

  function resolveChapter(raw, grade) {
    const list = CURRICULUM_CHAPTERS[grade] || CURRICULUM_CHAPTERS[11];
    if (typeof raw.chapter === 'number' && raw.chapter >= 1 && raw.chapter <= list.length) {
      return list[raw.chapter - 1];
    }
    const directStr = String(raw.chapter || '').trim();
    if (directStr) {
      const mNum = directStr.match(/^Bab\s*(\d+)/i);
      if (mNum) {
        const idx = Number(mNum[1]);
        if (idx >= 1 && idx <= list.length) return list[idx - 1];
      }
      const exactMatch = list.find((c) => c.toLowerCase() === directStr.toLowerCase());
      if (exactMatch) return exactMatch;
      // Cek kecocokan parsial judul bab resmi
      const partial = list.find((c) => c.toLowerCase().includes(directStr.toLowerCase()));
      if (partial) return partial;
    }

    const candidates = [
      raw.subchapter_code,
      raw.subchapterCode,
      raw.chapter_code,
      raw.chapterCode,
      raw.chapterId,
      raw.chapter_id,
    ]
      .map((s) => String(s || '').trim().toLowerCase())
      .filter(Boolean);

    for (const code of candidates) {
      if (LEGACY_CHAPTER_MAP[code]) {
        return list[Math.min(list.length, LEGACY_CHAPTER_MAP[code]) - 1];
      }
      const mCh = code.match(/^k(?:10|11|12)-(\d+)$/);
      if (mCh) {
        const n = Number(mCh[1]);
        if (n >= 1 && n <= list.length) return list[n - 1];
      }
      const mPrefix = code.match(/^(?:10|11|12)\.(\d{2})/);
      if (mPrefix) {
        const mapped = LEGACY_CHAPTER_MAP[`${grade}.${mPrefix[1]}`];
        if (mapped && mapped >= 1 && mapped <= list.length) return list[mapped - 1];
      }
    }

    // Fallback berbasis kata kunci dari judul sub-bab / teks soal
    const probe = `${raw.subchapter_title || ''} ${raw.subchapterTitle || ''} ${raw.chapterTitle || ''} ${raw.stem || raw.question_text || ''}`.toLowerCase();
    if (grade === 10) {
      if (/syariah|mudharabah|murabahah|riba|muamalah/.test(probe)) return list[11];
      if (/manajemen|poac|6m/.test(probe)) return list[10];
      if (/koperasi|shu\b/.test(probe)) return list[9];
      if (/bumn|bumd|bums|persero|firma|cv\b/.test(probe)) return list[8];
      if (/bank indonesia|bank sentral|qris|bi-fast|rtgs|sistem pembayaran/.test(probe)) return list[7];
      if (/ojk|lps|pasar modal|asuransi|pegadaian|lembaga jasa keuangan/.test(probe)) return list[6];
      if (/monopoli|oligopoli|persaingan sempurna|monopolistik|struktur pasar|kinked/.test(probe)) return list[5];
      if (/permintaan|penawaran|elastisitas|ekuilibrium|keseimbangan|floor price|ceiling|pajak spesifik|subsidi/.test(probe)) return list[4];
      if (/circular flow|pelaku ekonomi|rtk|rtp/.test(probe)) return list[3];
      if (/konsumen|produsen|gossen|indiferensi|isoquant|isocost|bep|biaya marjinal|shutdown/.test(probe)) return list[2];
      if (/sistem ekonomi|komando|tradisional|campuran|masalah pokok/.test(probe)) return list[1];
      return list[0];
    }
    if (grade === 11) {
      if (/pasar modal|saham|obligasi|reksa dana|ihsg|idx/.test(probe)) return list[9];
      if (/kurs|valas|valuta asing|devisa|neraca pembayaran|fdi|depresiasi|apresiasi/.test(probe)) return list[8];
      if (/perdagangan internasional|ekspor|impor|tarif|kuota|keunggulan komparatif|ricardo|wto|asean/.test(probe)) return list[7];
      if (/pajak|pph|ppn|pbb|ptkp|pkp|uu hpp/.test(probe)) return list[6];
      if (/apbn|apbd|belanja negara|defisit|multiplier|crowding/.test(probe)) return list[5];
      if (/moneter|fiskal|bi-rate|gwm|operasi pasar terbuka|mundell/.test(probe)) return list[4];
      if (/inflasi|ihk|indeks harga|fisher|uang beredar|phillips|stagflasi|deflasi/.test(probe)) return list[3];
      if (/pengangguran|angkatan kerja|upah|ketenagakerjaan|tpt/.test(probe)) return list[2];
      if (/pertumbuhan ekonomi|pembangunan ekonomi|ipm|solow|harrod/.test(probe)) return list[1];
      return list[0];
    }
    // Kelas 12
    if (/ekonomi internasional|perdagangan internasional|neraca pembayaran|kurs|tarif impor/.test(probe)) return list[9];
    if (/fintech|ekonomi digital|tka|mandiri|utbk|snbt|e-commerce|startup|qris/.test(probe)) return list[8];
    if (/kertas kerja.*dagang|laporan.*dagang|penutup.*dagang|laba kotor.*dagang/.test(probe)) return list[7];
    if (/hpp|harga pokok penjualan|persediaan|fifo|lifo|average|btud/.test(probe)) return list[6];
    if (/jurnal khusus|buku besar pembantu|perusahaan dagang|fob|syarat pembayaran|2\/10/.test(probe)) return list[5];
    if (/laporan keuangan|jurnal penutup|jurnal pembalik|perubahan modal|neraca akhir/.test(probe)) return list[4];
    if (/penyesuaian|ajp|kertas kerja|neraca lajur|beban dibayar di muka|penyusutan/.test(probe)) return list[3];
    if (/jurnal umum|buku besar|neraca saldo|siklus akuntansi jasa/.test(probe)) return list[2];
    if (/persamaan dasar akuntansi|pda|harta = utang|analisis transaksi/.test(probe)) return list[1];
    return list[0];
  }

  function normalizeSourceType(raw) {
    const s = String(raw.sourceType || raw.source_type || '').trim().toLowerCase();
    const label = String(raw.sourceLabel || raw.source_label || raw.source_name || '').trim();
    if (s === 'buku_paket' || s === 'textbook' || s === 'curriculum') return 'buku_paket';
    if (s === 'arsip_internet' || s === 'internet_archive') return 'arsip_internet';
    if (s === 'official_archive') {
      if (/buku\s+paket|modul\s+ekonomi\s+kemendikbud/i.test(label)) return 'buku_paket';
      return 'arsip_internet';
    }
    if (s === 'adaptif_ai' || s === 'ai_generated' || s === 'parametric_dynamic' || s === 'parametric_hots' || s === 'curated_hots') {
      return 'adaptif_ai';
    }
    if (/kemendikbud|buku\s+paket|buku\s+ekonomi/i.test(label)) return 'buku_paket';
    if (/tka|seleksi\s+mandiri|utbk|sbmptn|osn|simak|utul|snbt|un\s+ekonomi|arsip/i.test(label)) return 'arsip_internet';
    return 'adaptif_ai';
  }

  function resolveSourceLabel(raw, sourceType, grade) {
    const direct = String(raw.sourceLabel || raw.source_label || raw.source_name || '').trim();
    const detail = String(raw.source_detail || '').trim();
    if (direct) {
      return detail && !direct.includes(detail) && direct.length < 70
        ? `${direct} — ${detail}`
        : direct;
    }
    if (sourceType === 'buku_paket') {
      return DEFAULT_SOURCE_LABELS.buku_paket[grade] || DEFAULT_SOURCE_LABELS.buku_paket[11];
    }
    return DEFAULT_SOURCE_LABELS[sourceType] || DEFAULT_SOURCE_LABELS.adaptif_ai;
  }

  function normalizeQuestionType(raw) {
    const qt = String(raw.questionType || raw.question_type || raw.type || '').trim().toLowerCase();
    if (qt === 'matrix_tf' || qt === 'true_false_table') return 'matrix_tf';
    if (qt === 'multi_select' || qt === 'pgk' || qt === 'multiple_select') return 'multi_select';
    if (Array.isArray(raw.correctIndices) && raw.correctIndices.length > 0) return 'multi_select';
    if (Array.isArray(raw.correctAnswers) && raw.correctAnswers.length > 0) return 'multi_select';
    if (Array.isArray(raw.answerIndices) && raw.answerIndices.length > 0) return 'multi_select';
    if (Array.isArray(raw.statements) && raw.statements.length >= 2 && !Array.isArray(raw.options) && !Array.isArray(raw.opts)) {
      return 'matrix_tf';
    }
    return 'pg';
  }

  function normalizeDifficulty(raw) {
    // 1. Sudah dalam skala 1..5 eksplisit
    if (typeof raw.difficulty === 'number' && Number.isFinite(raw.difficulty)) {
      const n = Math.round(raw.difficulty);
      if (n >= 1 && n <= 5) return n;
      if (n > 5) return Math.min(5, Math.max(1, Math.ceil(n / 2)));
    }
    // 2. Skala warisan 1..10 (`difficulty_level` dari Hybrid Engine)
    if (typeof raw.difficulty_level === 'number' && Number.isFinite(raw.difficulty_level)) {
      const dl = Math.round(raw.difficulty_level);
      if (dl <= 2) return 1;
      if (dl <= 4) return 2;
      if (dl <= 6) return 3;
      if (dl <= 8) return 4;
      return 5;
    }
    // 3. Label teks (`standar` / `menengah` / `ekstrem` / `dasar` / `sulit`)
    const str = String(raw.difficulty || raw.diff || '').trim().toLowerCase();
    if (str) {
      if (/^(?:1|pemula|dasar|mudah|lots)$/.test(str)) return 1;
      if (/^(?:2|standar|c2)$/.test(str)) return 2;
      if (/^(?:3|sedang|menengah|mots|c3)$/.test(str)) return 3;
      if (/^(?:4|sulit|menantang|hots|c4)$/.test(str)) return 4;
      if (/^(?:5|ekstrem|olimpiade|master|utbk|c5|c6)$/.test(str)) return 5;
    }
    // 4. Fallback berbasis Taksonomi Bloom
    const bloom = String(raw.bloom_level || raw.cognitive || '').trim().toUpperCase();
    if (bloom === 'C1') return 1;
    if (bloom === 'C2') return 2;
    if (bloom === 'C3') return 3;
    if (bloom === 'C4') return 4;
    if (bloom === 'C5' || bloom === 'C6') return 5;
    return 3;
  }

  function getDifficultyTier(difficulty) {
    const d = Number(difficulty) || 3;
    if (d <= 2) return 'LOTS';
    if (d === 3) return 'MOTS';
    return 'HOTS';
  }

  function normalizeSingleMedia(m) {
    if (!m || typeof m !== 'object') return null;
    const t = String(m.type || '').trim().toLowerCase();
    const title = stripRawLatex(m.title || '');
    const caption = stripRawLatex(m.caption || (m.config && m.config.note) || (m.data && m.data.note) || '');

    if (t === 'table') {
      const headers = Array.isArray(m.headers) ? m.headers.map((h) => stripRawLatex(h)) : [];
      const rows = Array.isArray(m.rows)
        ? m.rows.map((r) => (Array.isArray(r) ? r.map((c) => stripRawLatex(c)) : [stripRawLatex(r)]))
        : [];
      if (!headers.length && !rows.length) return null;
      return {
        type: 'table',
        title,
        caption,
        headers,
        rows,
        ...(Array.isArray(m.align) ? { align: m.align.slice() } : {}),
      };
    }

    if (t === 'image') {
      const src = String(m.src || '').trim();
      if (!src) return null;
      return {
        type: 'image',
        src,
        alt: stripRawLatex(m.alt || caption || title || 'Ilustrasi soal Ekonomi'),
        caption: caption || title,
      };
    }

    if (t === 'chart_line' || t === 'chart_bar' || t === 'curve_supply_demand' || t === 'diagram_flow') {
      return {
        type: t,
        title,
        caption,
        data: m.data && typeof m.data === 'object' ? { ...m.data } : (m.config && typeof m.config === 'object' ? { ...m.config } : {}),
      };
    }

    /* Konversi otomatis format warisan `stimulus_media` */
    if (t === 'chart') {
      const kind = String(m.chartKind || m.kind || '').trim().toLowerCase();
      const cfg = m.config && typeof m.config === 'object' ? { ...m.config } : {};
      if (kind === 'supply_demand' || kind === 'demand_supply') {
        return { type: 'curve_supply_demand', title, caption, data: cfg };
      }
      if (kind === 'line' || kind === 'lorenz') {
        return { type: 'chart_line', title, caption, data: { ...cfg, chartKind: kind } };
      }
      return { type: 'chart_bar', title, caption, data: { ...cfg, chartKind: kind || 'bar' } };
    }

    if (t === 'diagram') {
      const cfg = m.config && typeof m.config === 'object' ? { ...m.config } : {};
      return {
        type: 'diagram_flow',
        title,
        caption,
        data: { diagramKind: m.diagramKind || cfg.diagramKind || 'circular_flow', ...cfg },
      };
    }

    return null;
  }

  function normalizeMedia(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (raw.media && !Array.isArray(raw.media)) {
      return normalizeSingleMedia(raw.media);
    }
    const list = Array.isArray(raw.media)
      ? raw.media
      : Array.isArray(raw.stimulus_media)
        ? raw.stimulus_media
        : [];
    const cleaned = list.map(normalizeSingleMedia).filter(Boolean);
    if (!cleaned.length) return null;
    return cleaned.length === 1 ? cleaned[0] : cleaned;
  }

  /**
   * Menghasilkan fingerprint teks bebas-angka untuk mendeteksi soal kembar yang hanya ganti nominal.
   */
  function normalizeStemFingerprint(text) {
    return stripRawLatex(text || '')
      .toLowerCase()
      // Masking mata uang, angka desimal, persen, serta koefisien variabel (mis. 2P, 0,75Y)
      .replace(/rp\.?\s*[\d.,]+(?:\s*(?:juta|ribu|miliar|triliun|rb|jt))?/gi, ' <num> ')
      .replace(/\b\d+(?:[.,]\d+)?(?=[a-z%]*\b)/gi, '<num>')
      .replace(/[^a-z0-9<>\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function extractCoreKeywords(text, limit = 8) {
    const fp = normalizeStemFingerprint(text).replace(/<num>/g, ' ');
    const tokens = fp.split(/\s+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
    const unique = [];
    const seen = new Set();
    for (const tok of tokens) {
      if (seen.has(tok)) continue;
      seen.add(tok);
      unique.push(tok);
      if (unique.length >= limit) break;
    }
    return unique;
  }

  // Menentukan `conceptKey` mikro yang stabil:
  function deriveConceptKey(raw, grade, chapter) {
    const explicit = String(raw.conceptKey || raw.concept_key || '').trim();
    if (explicit) {
      return explicit.toLowerCase().replace(/[^a-z0-9:_-]+/g, '-').replace(/-+/g, '-');
    }

    const stem = String(raw.stem || raw.question_text || raw.prompt || raw.q || '');
    const idStr = String(raw.id || '').toLowerCase();
    const chNumMatch = String(chapter || '').match(/^Bab\s*(\d+)/i);
    const chNum = chNumMatch ? chNumMatch[1] : '0';

    // Deteksi khusus soal parametrik agar variasi angka dari generator yang sama berbagi conceptKey
    const paramMatch = idStr.match(/^param-k(\d+)-([a-z0-9_-]+?)(?:-\d+)?$/);
    if (paramMatch) {
      return `g${grade}:bab${chNum}:param-${paramMatch[2]}`;
    }

    // Jika memakai template dari `hots-parametric-engine` (format `10.02.01#12` dengan pola identik)
    const fp = normalizeStemFingerprint(stem);
    const kw = extractCoreKeywords(stem, 6);
    const stemTag = kw.length >= 3 ? kw.slice(0, 4).join('-') : hashString(fp).slice(0, 6);
    const sigHash = hashString(fp).slice(0, 6);
    return `g${grade}:bab${chNum}:${stemTag}-${sigHash}`;
  }

  function normalizePgOptions(raw) {
    const srcOpts = Array.isArray(raw.options)
      ? raw.options
      : Array.isArray(raw.opts)
        ? raw.opts
        : [];
    const clean = srcOpts.map((o) => stripRawLatex(o)).filter((o) => o.length > 0);
    const fillers = [
      'Tidak terjadi perubahan dalam jangka pendek maupun jangka panjang',
      'Hanya dipengaruhi oleh faktor musiman tanpa kaitan variabel utama',
      'Nilai keseimbangan menjadi nol secara permanen',
      'Seluruh variabel bergerak searah tanpa kendala sumber daya',
      'Semua pernyataan pada opsi sebelumnya belum tepat',
    ];
    let fIdx = 0;
    while (clean.length < 5 && fIdx < fillers.length) {
      if (!clean.includes(fillers[fIdx])) clean.push(fillers[fIdx]);
      fIdx += 1;
    }
    const rawAns =
      raw.answerIndex !== undefined
        ? raw.answerIndex
        : raw.correctIndex !== undefined
          ? raw.correctIndex
          : raw.correct_index !== undefined
            ? raw.correct_index
            : raw.a !== undefined
              ? raw.a
              : 0;
    const answerIndex = Math.max(0, Math.min(4, Number(rawAns) || 0));
    return { options: clean.slice(0, 5), answerIndex };
  }

  function normalizeMultiSelectOptions(raw) {
    const srcOpts = Array.isArray(raw.options)
      ? raw.options
      : Array.isArray(raw.opts)
        ? raw.opts
        : [];
    const clean = srcOpts.map((o) => stripRawLatex(o)).filter((o) => o.length > 0).slice(0, 5);
    const rawKeys = Array.isArray(raw.correctIndices)
      ? raw.correctIndices
      : Array.isArray(raw.correctAnswers)
        ? raw.correctAnswers
        : Array.isArray(raw.answerIndices)
          ? raw.answerIndices
          : Array.isArray(raw.correct_indices)
            ? raw.correct_indices
            : [];
    const maxIdx = Math.max(0, clean.length - 1);
    const correctIndices = Array.from(
      new Set(
        rawKeys
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 0 && n <= maxIdx)
      )
    ).sort((a, b) => a - b);
    return { options: clean, correctIndices };
  }

  function normalizeMatrixStatements(raw) {
    const rawStmts = Array.isArray(raw.statements) ? raw.statements : [];
    const stmts = rawStmts
      .filter((s) => s && typeof s === 'object' && String(s.text || '').trim())
      .map((s) => {
        const ans = typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue);
        return {
          text: stripRawLatex(s.text),
          answer: ans,
          isTrue: ans,
          ...(s.explanation ? { explanation: stripRawLatex(s.explanation) } : {}),
        };
      });
    return stmts;
  }

  /**
   * Normalisasi 1 objek soal (skema baru maupun warisan) menjadi objek universal.
   */
  function normalizeQuestion(raw, defaults = {}) {
    if (!raw || typeof raw !== 'object') return null;

    const grade = normalizeGrade(raw.grade ?? raw.kelas ?? defaults.grade, defaults.grade || 11);
    const chapter = resolveChapter(raw, grade);
    const subchapterCode = resolveSubchapterCode(raw, grade);
    const sourceType = normalizeSourceType(raw);
    const sourceLabel = resolveSourceLabel(raw, sourceType, grade);
    const questionType = normalizeQuestionType(raw);
    const difficulty = normalizeDifficulty(raw);
    const promptText = stripRawLatex(raw.prompt || raw.stem || raw.question_text || raw.q || '');
    if (!promptText) return null;

    const rawSol = raw.solution !== undefined ? raw.solution : (raw.explanation ?? raw.exp ?? '');
    const solution = stripRawLatex(rawSol);
    const media = normalizeMedia(raw);
    const conceptKey = deriveConceptKey(raw, grade, chapter);
    const id = String(raw.id || `q-g${grade}-${hashString(`${chapter}|${promptText}`)}`).trim();

    const bloomLevel =
      raw.bloom_level ||
      raw.cognitive ||
      (difficulty === 1 ? 'C1' : difficulty === 2 ? 'C2' : difficulty === 3 ? 'C3' : difficulty === 4 ? 'C4' : 'C5');

    const base = {
      /* Field Wajib Skema Universal */
      id,
      conceptKey,
      grade,
      chapter,
      subchapter_code: subchapterCode,
      subchapterCode,
      ...(raw.type ? { type: raw.type } : {}),
      sourceType,
      sourceLabel,
      questionType,
      difficulty,
      difficultyTier: getDifficultyTier(difficulty),
      prompt: promptText,
      solution: Array.isArray(solution) ? solution : String(solution || ''),
      ...(media ? { media } : {}),

      /* Alias Backward-Compatible untuk View Lama (Mountain / Bank Soal / Portal Guru) */
      stem: promptText,
      question_text: promptText,
      explanation: Array.isArray(solution) ? solution.join('\n') : String(solution || ''),
      formulaHint: raw.formulaHint ? stripRawLatex(raw.formulaHint) : '',
      bloom_level: bloomLevel,
      difficulty_level: Number(raw.difficulty_level) || difficulty * 2,
      source_type: raw.source_type || (sourceType === 'buku_paket' ? 'textbook' : sourceType === 'arsip_internet' ? 'internet_archive' : 'ai_generated'),
      source_label: sourceLabel,
      source_url: raw.source_url || null,
      ...(raw.translationId ? { translationId: stripRawLatex(raw.translationId) } : {}),
      ...(raw.language ? { language: String(raw.language).trim() } : {}),
      ...(raw.level && /^OSN-/i.test(String(raw.level))
        ? { level: String(raw.level).trim(), osnLevel: String(raw.level).trim(), isOsnQuestion: true }
        : raw.osnLevel
          ? { level: String(raw.osnLevel).trim(), osnLevel: String(raw.osnLevel).trim(), isOsnQuestion: true }
          : {}),
      ...(raw.sourceName ? { sourceName: String(raw.sourceName).trim() } : {}),
      ...(raw.sourceRef ? { sourceRef: String(raw.sourceRef).trim() } : {}),
      ...(raw.year ? { year: Number(raw.year) || raw.year } : {}),
      ...(raw.questionNumber ? { questionNumber: Number(raw.questionNumber) || raw.questionNumber } : {}),
      question_type: questionType === 'matrix_tf'
        ? 'true_false_table'
        : questionType === 'multi_select'
          ? 'multi_select'
          : (raw.question_type || 'mcq'),
      ...(Array.isArray(raw.stimulus_media) && raw.stimulus_media.length
        ? { stimulus_media: raw.stimulus_media }
        : media
          ? { stimulus_media: Array.isArray(media) ? media : [media] }
          : {}),
    };

    if (questionType === 'matrix_tf') {
      const statements = normalizeMatrixStatements(raw);
      if (statements.length < 3) {
        // Jika soal matrix_tf warisan hanya punya 2 baris, tetap pertahankan tanpa crash
        if (statements.length < 2) return null;
      }
      base.statements = statements;
      if (raw._tfShuffled) base._tfShuffled = true;
      if (raw._tfSeed) base._tfSeed = raw._tfSeed;
    } else if (questionType === 'multi_select') {
      const { options, correctIndices } = normalizeMultiSelectOptions(raw);
      if (options.length < 4 || !correctIndices.length) return null;
      base.options = options;
      base.opts = options;
      base.correctIndices = correctIndices;
      base.correctAnswers = correctIndices.slice();
    } else {
      const { options, answerIndex } = normalizePgOptions(raw);
      base.options = options;
      base.answerIndex = answerIndex;
      /* Alias backward-compatible */
      base.opts = options;
      base.correctIndex = answerIndex;
      base.correct_index = answerIndex;
    }

    return base;
  }

  return Object.freeze({
    CURRICULUM_CHAPTERS,
    DEFAULT_SOURCE_LABELS,
    stripRawLatex,
    normalizeGrade,
    resolveChapter,
    resolveSubchapterCode,
    normalizeSourceType,
    resolveSourceLabel,
    normalizeQuestionType,
    normalizeDifficulty,
    getDifficultyTier,
    normalizeSingleMedia,
    normalizeMedia,
    normalizeStemFingerprint,
    deriveConceptKey,
    normalizeQuestion,
  });
});
