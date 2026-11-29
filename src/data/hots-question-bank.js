/* ==========================================================================
   EkoPuncak — Bank Soal HOTS Ekonomi SMA & TKA/UTBK-SNBT (Dual-Layer Engine)
   File: src/data/hots-question-bank.js
   - Hirarki 3 Tingkat (1.520 SOAL HOTS):
     * Kelas 10 (EKO-X01): 420 Soal HOTS
     * Kelas 11 (EKO-XI02): 440 Soal HOTS
     * Kelas 12 (EKO-XII03 + UTBK-HOTS): 480 + 180 = 660 Soal HOTS
   - 3 Level Kesulitan HOTS: Standar (🟢), Menengah Analisis Data (🟡), Ekstrem Olimpiade/UTBK (🔴)
   - Dual-Layer HOTS Engine (Curated + Parametric Case Engine): 0ms siap buka #1..#N online/offline
   - Silent Background Enhancement + cache permanen `question_bank_items`
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.data = EK.data || {};

(function () {
  const EK = window.EK;

  const QB_ITEMS_LS_KEY = 'ekopuncak_qb_items_v1';

  const QUESTION_TYPES = Object.freeze({
    kasus: { id: 'kasus', label: 'Analisis Kasus', i18nKey: 'qb.typeKasus', icon: 'bar-chart-2', badgeCls: 'badge-sky' },
    hitungan: { id: 'hitungan', label: 'Hitungan & Kurva', i18nKey: 'qb.typeHitungan', icon: 'trending-up', badgeCls: 'badge-emerald' },
    akuntansi: { id: 'akuntansi', label: 'Hitungan Akuntansi', i18nKey: 'qb.typeAkuntansi', icon: 'calculator', badgeCls: 'badge-indigo' },
    sebab_akibat: { id: 'sebab_akibat', label: 'Sebab–Akibat', i18nKey: 'qb.typeSebabAkibat', icon: 'scale', badgeCls: 'badge-amber' },
    kompleks: { id: 'kompleks', label: 'Multi-Pernyataan (1)–(4)', i18nKey: 'qb.typeKompleks', icon: 'layers', badgeCls: 'badge-violet' },
  });

  const DIFFICULTY_LEVELS = Object.freeze({
    standar: { id: 'standar', label: 'HOTS Standar', short: 'HOTS Standar', i18nKey: 'qb.diffStandard', dotCls: 'is-green', badgeCls: 'badge-emerald' },
    menengah: { id: 'menengah', label: 'HOTS Menengah (Analisis Data)', short: 'HOTS Menengah', i18nKey: 'qb.diffMedium', dotCls: 'is-amber', badgeCls: 'badge-amber' },
    ekstrem: { id: 'ekstrem', label: 'HOTS Ekstrem (Olimpiade/UTBK)', short: 'HOTS Ekstrem', i18nKey: 'qb.diffExtreme', dotCls: 'is-rose', badgeCls: 'badge-rose' },
  });

  const FILTER_OPTIONS = Object.freeze([
    { id: 'all', label: 'Semua Paket HOTS' },
    { id: 'curriculum', label: 'Drilling Kurikulum (Kelas 10–12)' },
    { id: 'utbk', label: 'Intensif TKA & UTBK-SNBT' },
    { id: 'accounting_quant', label: 'Kasus Akuntansi & Hitungan' },
  ]);

  /* ---------------- 4 Paket -> 1.520 SOAL HOTS (420 / 440 / 480 + 180) ---------------- */
  const HOTS_PACKAGES = [
    {
      code: 'EKO-X01',
      grade: 10,
      category: 'curriculum',
      tone: 'sky',
      title: 'EKONOMI KELAS 10 — MIKROEKONOMI, PASAR, LJK, MANAJEMEN & SYARIAH',
      subtitle: 'Fase E · 420 Soal HOTS · Kelangkaan, Kurva Pasar, Biaya, OJK, Bank Sentral, Koperasi & Syariah',
      totalQuestions: 420,
      chapters: [
        {
          code: '10.01',
          title: 'Konsep Dasar, Kelangkaan, Biaya Peluang & Sistem Ekonomi',
          subchapters: [
            { code: '10.01.01', title: 'Analisis Biaya Peluang (Opportunity Cost) & Kurva Kemungkinan Produksi (PPC)', questionCount: 18, quant: true, difficulty: 'menengah' },
            { code: '10.01.02', title: 'Kelangkaan Sumber Daya, Skala Prioritas & Pilihan Ekonomi Rasional', questionCount: 12, difficulty: 'standar' },
            { code: '10.01.03', title: 'Masalah Pokok Ekonomi Klasik vs Modern (What, How, For Whom)', questionCount: 12, difficulty: 'standar' },
            { code: '10.01.04', title: 'Pembagian Ilmu Ekonomi (Deskriptif, Teori Mikro/Makro, Terapan) & Motif Ekonomi', questionCount: 10, difficulty: 'standar' },
            { code: '10.01.05', title: 'Perbandingan Sistem Ekonomi (Tradisional, Komando, Pasar, Campuran & Pancasila)', questionCount: 10, difficulty: 'menengah' },
          ],
        },
        {
          code: '10.02',
          title: 'Permintaan, Penawaran, Keseimbangan, Elastisitas & Circular Flow',
          subchapters: [
            { code: '10.02.01', title: 'Pergeseran Kurva Permintaan & Penawaran Akibat Pajak dan Subsidi', questionCount: 22, quant: true, difficulty: 'ekstrem' },
            { code: '10.02.02', title: 'Elastisitas Harga, Elastisitas Silang & Elastisitas Pendapatan', questionCount: 20, quant: true, difficulty: 'ekstrem' },
            { code: '10.02.03', title: 'Keseimbangan Pasar, Surplus Konsumen & Surplus Produsen', questionCount: 14, quant: true, difficulty: 'menengah' },
            { code: '10.02.04', title: 'Pengaruh Harga Dasar (Floor Price) & Harga Eceran Tertinggi (Ceiling Price)', questionCount: 10, quant: true, difficulty: 'menengah' },
            { code: '10.02.05', title: 'Pergerakan Sepanjang Kurva vs Pergeseran Kurva Akibat Faktor Non-Harga', questionCount: 10, difficulty: 'standar' },
            { code: '10.02.06', title: 'Interaksi Pelaku Ekonomi (Circular Flow Diagram 2, 3 & 4 Sektor)', questionCount: 10, difficulty: 'standar' },
          ],
        },
        {
          code: '10.03',
          title: 'Perilaku Konsumen-Produsen, Biaya Produksi & Struktur Pasar',
          subchapters: [
            { code: '10.03.01', title: 'Syarat Laba Maksimum (MR = MC) pada Pasar Persaingan Sempurna vs Monopoli', questionCount: 20, quant: true, difficulty: 'ekstrem' },
            { code: '10.03.02', title: 'Analisis Kurva Biaya (FC, VC, TC, AFC, AVC, AC, MC) & Titik Impas (BEP)', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '10.03.03', title: 'Teori Perilaku Konsumen: Pendekatan Kardinal (Hukum Gossen) vs Ordinal (Kurva Indiferensi)', questionCount: 14, quant: true, difficulty: 'ekstrem' },
            { code: '10.03.04', title: 'Pasar Oligopoli (Kurva Patah), Persaingan Monopolistik & Monopsoni', questionCount: 12, difficulty: 'menengah' },
            { code: '10.03.05', title: 'Keseimbangan Produsen: Kurva Isoquant, Isocost & Law of Diminishing Returns', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: '10.03.06', title: 'Pasar Faktor Produksi (Sewa Tanah, Upah, Bunga Modal & Laba Pengusaha)', questionCount: 10, difficulty: 'standar' },
          ],
        },
        {
          code: '10.04',
          title: 'Lembaga Jasa Keuangan (OJK, Perbankan, Pasar Modal) & Koperasi',
          subchapters: [
            { code: '10.04.01', title: 'Peran OJK dalam Pengawasan Perbankan, IKNB & Perlindungan Konsumen', questionCount: 18, difficulty: 'standar' },
            { code: '10.04.02', title: 'Fungsi Bank Umum, BPR, LPS (Syarat 3T) & Produk Kredit-Simpanan', questionCount: 18, difficulty: 'standar' },
            { code: '10.04.03', title: 'Pasar Modal (Saham, Obligasi, Reksa Dana) & Analisis Risiko Investasi', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '10.04.04', title: 'Lembaga Keuangan Non-Bank (Asuransi, Pegadaian, Dana Pensiun & Leasing)', questionCount: 14, difficulty: 'standar' },
            { code: '10.04.05', title: 'Perkoperasian Indonesia & Perhitungan Sisa Hasil Usaha (SHU) Anggota', questionCount: 16, quant: true, difficulty: 'menengah' },
          ],
        },
        {
          code: '10.05',
          title: 'Bank Sentral, Sistem Pembayaran & Alat Pembayaran Modern',
          subchapters: [
            { code: '10.05.01', title: 'Tujuan Tunggal Bank Indonesia & 3 Pilar Tugas (Moneter, Pembayaran, Makroprudensial)', questionCount: 14, difficulty: 'menengah' },
            { code: '10.05.02', title: 'Arsitektur Sistem Pembayaran: BI-RTGS, SKNBI, BI-FAST & Standar QRIS', questionCount: 14, difficulty: 'standar' },
            { code: '10.05.03', title: 'Sejarah Uang, Nilai Intrinsik vs Nominal, Uang Kartal, Giral & E-Money', questionCount: 12, difficulty: 'standar' },
          ],
        },
        {
          code: '10.06',
          title: 'Badan Usaha (BUMN, BUMD, BUMS) & Konsep Manajemen (POAC)',
          subchapters: [
            { code: '10.06.01', title: 'Analisis Struktur Hukum BUMN (Persero/Perum), BUMD & BUMS (CV, Firma, PT)', questionCount: 12, difficulty: 'standar' },
            { code: '10.06.02', title: 'Penggabungan Badan Usaha (Trust, Kartel, Holding, Merger) & Dampak Persaingan', questionCount: 12, difficulty: 'menengah' },
            { code: '10.06.03', title: 'Fungsi Manajemen POAC, Unsur 6M, Tingkatan & Bidang-Bidang Manajemen', questionCount: 10, difficulty: 'standar' },
          ],
        },
        {
          code: '10.07',
          title: 'Ekonomi Syariah, Prinsip Muamalah & Pembiayaan Akad',
          subchapters: [
            { code: '10.07.01', title: 'Prinsip Dasar Ekonomi Islam (Larangan Riba, Maysir, Gharar) & Perbankan Syariah', questionCount: 12, difficulty: 'standar' },
            { code: '10.07.02', title: 'Analisis Akad Bagi Hasil (Mudharabah vs Musyarakah) & Pembagian Nisbah/Kerugian', questionCount: 10, quant: true, difficulty: 'menengah' },
            { code: '10.07.03', title: 'Akad Jual Beli & Sewa (Murabahah, Salam, Istishna, Wadiah & IMBT)', questionCount: 10, difficulty: 'menengah' },
          ],
        },
      ],
    },
    {
      code: 'EKO-XI02',
      grade: 11,
      category: 'curriculum',
      tone: 'indigo',
      title: 'EKONOMI KELAS 11 — MAKROEKONOMI, MONETER, APBN, PAJAK & PASAR GLOBAL',
      subtitle: 'Fase F1 · 440 Soal HOTS · PDB, Inflasi, Kebijakan BI/Fiskal, Pajak Progresif, Valas & Pasar Modal',
      totalQuestions: 440,
      chapters: [
        {
          code: '11.01',
          title: 'Pendapatan Nasional, Pertumbuhan, Ketimpangan & Ketenagakerjaan',
          subchapters: [
            { code: '11.01.01', title: 'Perhitungan PDB (Pendekatan Pengeluaran, Pendapatan, Produksi) & Pendapatan Per Kapita', questionCount: 24, quant: true, difficulty: 'menengah' },
            { code: '11.01.02', title: 'Turunan Pendapatan Nasional (GNP, NNP, NNI, PI, DI) & Konsumsi-Tabungan (MPC/MPS)', questionCount: 18, quant: true, difficulty: 'ekstrem' },
            { code: '11.01.03', title: 'Laju Pertumbuhan Ekonomi (PDB Riil vs Nominal) & Teori Pembangunan (Rostow/Schumpeter/IPM)', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '11.01.04', title: 'Analisis Ketimpangan: Rasio Gini (Gini Coefficient) & Kurva Lorenz', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '11.01.05', title: 'Ketenagakerjaan: TPAK, TPT, Sistem Upah & Jenis Pengangguran (Struktural, Siklikal, Friksional)', questionCount: 16, quant: true, difficulty: 'standar' },
          ],
        },
        {
          code: '11.02',
          title: 'Indeks Harga, Inflasi, Teori Uang, Kebijakan Moneter & Fiskal',
          subchapters: [
            { code: '11.02.01', title: 'Penghitungan Indeks Harga (Laspeyres, Paasche, Agregatif Sederhana) & Laju Inflasi', questionCount: 20, quant: true, difficulty: 'menengah' },
            { code: '11.02.02', title: 'Analisis Penyebab Inflasi (Demand-Pull vs Cost-Push) & Dampak Terhadap Debitur/Kreditur', questionCount: 18, difficulty: 'standar' },
            { code: '11.03.02', title: 'Analisis Instrumen Kebijakan Moneter (BI-Rate, GWM, OPT) & Money Multiplier saat Inflasi', questionCount: 22, quant: true, difficulty: 'ekstrem' },
            { code: '11.02.03', title: 'Teori Uang (Irving Fisher MV = PT), Permintaan Uang Keynes (3 Motif) & Nilai Uang', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '11.03.01', title: 'Analisis Kebijakan Fiskal Ekspansif vs Kontraktif & Angka Pengganda (Multiplier)', questionCount: 18, quant: true, difficulty: 'ekstrem' },
            { code: '11.03.03', title: 'Koordinasi Bauran Kebijakan Moneter & Fiskal Menjaga Stabilitas Ekonomi Makro', questionCount: 16, difficulty: 'menengah' },
          ],
        },
        {
          code: '11.04',
          title: 'Perdagangan Internasional, Kurs Valas & Neraca Pembayaran',
          subchapters: [
            { code: '11.04.01', title: 'Teori Keunggulan Mutlak (Adam Smith), Komparatif (David Ricardo) & DTDN', questionCount: 20, quant: true, difficulty: 'ekstrem' },
            { code: '11.04.02', title: 'Analisis Kurs Beli vs Kurs Jual Valas, Apresiasi/Depresiasi & Devaluasi Rupiah', questionCount: 20, quant: true, difficulty: 'menengah' },
            { code: '11.04.03', title: 'Struktur Neraca Pembayaran (Current, Capital, Financial Account) & Cadangan Devisa', questionCount: 16, quant: true, difficulty: 'menengah' },
            { code: '11.04.04', title: 'Dampak Kebijakan Proteksi (Tarif Bea Masuk, Kuota, Subsidi Ekspor, Dumping)', questionCount: 14, difficulty: 'standar' },
            { code: '11.04.05', title: 'Kerja Sama Ekonomi Internasional (WTO, ASEAN/AFTA, IMF, APEC, G20) & Globalisasi', questionCount: 14, difficulty: 'standar' },
          ],
        },
        {
          code: '11.05',
          title: 'APBN, APBD, Utang Publik & Perpajakan Indonesia',
          subchapters: [
            { code: '11.05.01', title: 'Struktur APBN/APBD, 6 Fungsi Anggaran & Analisis Defisit/Surplus Fiskal', questionCount: 22, quant: true, difficulty: 'standar' },
            { code: '11.05.02', title: 'Mekanisme & Penghitungan Pajak Penghasilan (PPh Pasal 21 & PTKP Progresif UU HPP)', questionCount: 24, quant: true, difficulty: 'ekstrem' },
            { code: '11.05.03', title: 'Penghitungan PBB-P2, PPnBM & Pajak Pertambahan Nilai (PPN 11%)', questionCount: 20, quant: true, difficulty: 'menengah' },
            { code: '11.05.04', title: 'Asas Pemungutan Pajak, Tarif (Progresif, Proporsional, Degresif) & Tax Ratio', questionCount: 18, difficulty: 'standar' },
            { code: '11.05.05', title: 'Pengelolaan Utang Negara, Dana Perimbangan (DAU, DAK, DBH) & Pembiayaan SBN', questionCount: 16, difficulty: 'menengah' },
          ],
        },
        {
          code: '11.06',
          title: 'Pasar Modal, Investasi & Integrasi Ekonomi Global',
          subchapters: [
            { code: '11.06.01', title: 'Mekanisme Pasar Perdana (IPO) vs Pasar Sekunder (BEI), Peran OJK, KPEI & KSEI', questionCount: 20, difficulty: 'standar' },
            { code: '11.06.02', title: 'Kalkulasi Return Saham (Dividen + Capital Gain), Kupon Obligasi & NAB Reksadana', questionCount: 18, quant: true, difficulty: 'menengah' },
            { code: '11.06.03', title: 'Aliran Modal Asing (FDI vs Portofolio) & Stabilitas Pasar Keuangan Global', questionCount: 18, difficulty: 'ekstrem' },
          ],
        },
      ],
    },
    {
      code: 'EKO-XII03',
      grade: 12,
      category: 'curriculum',
      tone: 'emerald',
      title: 'EKONOMI KELAS 12 — AKUNTANSI JASA, DAGANG, EKONOMI INTERNASIONAL & DIGITAL',
      subtitle: 'Fase F2 · 508+ Soal HOTS · Persamaan Dasar, Jurnal Khusus, AJP, HPP, Ekonomi Internasional & Fintech',
      totalQuestions: 508,
      chapters: [
        {
          code: '12.01',
          title: 'Sistem Informasi Akuntansi, PDA & Siklus Akuntansi Perusahaan Jasa',
          subchapters: [
            { code: '12.01.01', title: 'Persamaan Dasar Akuntansi (H = U + M) & Pengaruh Transaksi Keuangan', questionCount: 24, accounting: true, quant: true, difficulty: 'standar' },
            { code: '12.01.02', title: 'Analisis Bukti Transaksi ke Jurnal Umum & Posting Buku Besar 4 Kolom', questionCount: 26, accounting: true, difficulty: 'menengah' },
            { code: '12.01.03', title: 'Sistem Akuntansi Sebagai Sistem Informasi, Prinsip & Karakteristik Kualitatif', questionCount: 16, accounting: true, difficulty: 'standar' },
            { code: '12.01.04', title: 'Penyusunan Neraca Saldo & Analisis Koreksi Kesalahan Pencatatan', questionCount: 18, accounting: true, quant: true, difficulty: 'menengah' },
            { code: '12.01.05', title: 'Jurnal Penyesuaian Perusahaan Jasa (Beban Dibayar Muka, Akrual & Penyusutan)', questionCount: 24, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.01.06', title: 'Kertas Kerja (Worksheet) 10 Kolom & Laporan Keuangan Perusahaan Jasa', questionCount: 22, accounting: true, quant: true, difficulty: 'menengah' },
            { code: '12.01.07', title: 'Jurnal Penutup, Neraca Saldo Setelah Penutupan & Jurnal Pembalik Jasa', questionCount: 20, accounting: true, difficulty: 'menengah' },
          ],
        },
        {
          code: '12.02',
          title: 'Siklus Akuntansi Perusahaan Dagang, Jurnal Khusus, HPP & Persediaan',
          subchapters: [
            { code: '12.02.01', title: 'Syarat Penyerahan Barang (FOB Shipping/Destination) & Syarat Pembayaran (2/10, n/30)', questionCount: 22, accounting: true, quant: true, difficulty: 'standar' },
            { code: '12.02.02', title: 'Pencatatan 5 Jurnal Khusus (Pembelian, Penjualan, JKM, JKK, Memorial)', questionCount: 26, accounting: true, difficulty: 'menengah' },
            { code: '12.02.03', title: 'Perhitungan Harga Pokok Penjualan (HPP), AJP Persediaan & Laporan Laba Rugi Dagang', questionCount: 32, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.02.04', title: 'Posting Buku Besar Utama & Buku Besar Pembantu (Utang/Piutang Dagang)', questionCount: 20, accounting: true, difficulty: 'standar' },
            { code: '12.02.05', title: 'Penilaian Persediaan Metode Periodik vs Perpetual (FIFO, LIFO, Average)', questionCount: 24, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.02.06', title: 'Kertas Kerja Dagang (Pendekatan Ikhtisar Laba Rugi vs Harga Pokok Penjualan)', questionCount: 22, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.02.07', title: 'Jurnal Penutup, Laporan Perubahan Modal & Neraca Akhir Perusahaan Dagang', questionCount: 24, accounting: true, quant: true, difficulty: 'menengah' },
          ],
        },
        {
          code: '12.03',
          title: 'Ekonomi Digital, Fintech, Rasio Keuangan & Strategi Bisnis Modern',
          subchapters: [
            { code: '12.03.01', title: 'Transformasi Ekonomi Digital, E-Commerce (B2B/B2C/C2C) & Pengawasan Fintech BI vs OJK', questionCount: 22, difficulty: 'standar' },
            { code: '12.03.02', title: 'Analisis Laporan Keuangan, Rasio Likuiditas, Solvabilitas & Profitabilitas UMKM', questionCount: 24, accounting: true, quant: true, difficulty: 'menengah' },
            { code: '12.03.03', title: 'Literasi Keuangan (50/30/20), Prinsip 2L & Risiko Inflasi vs Imbal Hasil Majemuk', questionCount: 20, quant: true, difficulty: 'standar' },
            { code: '12.03.04', title: 'Perpajakan Ekonomi Digital (PPN PMSE), Keamanan Siber OTP & Perlindungan Konsumen', questionCount: 18, quant: true, difficulty: 'menengah' },
            { code: '12.03.05', title: 'Kewirausahaan, Break-Even Point Multiproduk & Strategi Pembiayaan Crowdfunding', questionCount: 18, quant: true, difficulty: 'menengah' },
          ],
        },
        {
          code: '12.04',
          title: 'Audit Kasus Kesalahan Akuntansi & Analisis Keuangan Terpadu',
          subchapters: [
            { code: '12.04.01', title: 'Deteksi & Dampak Berantai Kesalahan Pencatatan Persediaan, AJP & Penyusutan', questionCount: 20, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.04.02', title: 'Rekayasa Balik (Reverse Engineering) Laba Kotor, Modal Awal & Arus Kas Operasi', questionCount: 20, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: '12.04.03', title: 'Studi Kasus Etika Audit, Pengendalian Internal Kas & Rekonsiliasi Bank Dasar', questionCount: 18, accounting: true, quant: true, difficulty: 'menengah' },
          ],
        },
        {
          code: '12.05',
          title: 'Ekonomi Internasional: Perdagangan, Proteksi, Neraca Pembayaran & Kerja Sama Global',
          subchapters: [
            { code: '12.05.01', title: 'Teori Perdagangan Internasional, Kebijakan Proteksi & Daya Saing Global', questionCount: 14, quant: true, difficulty: 'menengah' },
            { code: '12.05.02', title: 'Neraca Pembayaran, Neraca Perdagangan, Kurs Valas & Kerja Sama Global', questionCount: 14, quant: true, difficulty: 'ekstrem' },
          ],
        },
      ],
    },
    {
      code: 'UTBK-HOTS',
      grade: 12,
      category: 'utbk',
      tone: 'amber',
      title: 'PAKET INTENSIF TKA & UTBK-SNBT EKONOMI (ANALITIS CAMPURAN)',
      subtitle: '180 Soal HOTS Ekstrem · Penalaran Kuantitatif Kurva, Kebijakan Agregat, Akuntansi Terpadu & PTN',
      totalQuestions: 180,
      chapters: [
        {
          code: 'UTBK.01',
          title: 'Simulasi HOTS Mikroekonomi & Kurva Ekuilibrium (TKA/UTBK)',
          subchapters: [
            { code: 'UTBK.01.01', title: 'Optimasi Biaya Peluang, PPF Cembung & Elastisitas Busur dalam Kasus Pasar', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.01.02', title: 'Dampak Pajak Ad-Valorem/Spesifik, Subsidi & Deadweight Loss', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.01.03', title: 'Kurva Indiferensi, Garis Anggaran (Budget Line) & Efek Substitusi-Pendapatan', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.01.04', title: 'Perbandingan Ekuilibrium Jangka Pendek-Panjang Pasar Monopoli vs Persaingan', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.01.05', title: 'Kegagalan Pasar, Eksternalitas, Barang Publik & Teori Permainan Oligopoli', questionCount: 12, difficulty: 'ekstrem' },
          ],
        },
        {
          code: 'UTBK.02',
          title: 'Simulasi HOTS Makroekonomi, Kebijakan & Perdagangan Global (TKA/UTBK)',
          subchapters: [
            { code: 'UTBK.02.01', title: 'Keseimbangan Pendapatan Nasional IS-LM Sederhana & Angka Pengganda Pajak/Belanja', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.02.02', title: 'Analisis Kurva Phillips, Inflasi Inti-Gejolak & Transmisi Suku Bunga Acuan', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.02.03', title: 'Defisit Kembar (Twin Deficit), Kebijakan Fiskal Counter-Cyclical & Crowding Out', questionCount: 12, difficulty: 'ekstrem' },
            { code: 'UTBK.02.04', title: 'Analisis Kurs Riil, Paritas Daya Beli & Neraca Pembayaran Sistem Kurs Mengambang', questionCount: 12, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.02.05', title: 'Kasus Integrasi Pembangunan Berkelanjutan, Gini Rasio & Dinamika Perdagangan Dunia', questionCount: 12, quant: true, difficulty: 'ekstrem' },
          ],
        },
        {
          code: 'UTBK.03',
          title: 'Simulasi HOTS Kasus Akuntansi Terpadu & Penalaran Sebab-Akibat',
          subchapters: [
            { code: 'UTBK.03.01', title: 'Analisis Transaksi Kompleks & Efek Berantai Persamaan Akuntansi', questionCount: 12, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.03.02', title: 'Penyesuaian Akhir Periode, Kertas Kerja & Koreksi Kesalahan Laba Bersih', questionCount: 12, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.03.03', title: 'Kalkulasi HPP Terbalik (Reverse Engineering Laba Kotor & Persediaan Dagang)', questionCount: 12, accounting: true, quant: true, difficulty: 'ekstrem' },
            { code: 'UTBK.03.04', title: 'Paket Soal Sebab-Akibat (Pernyataan — SEBAB) Lintas Mikro, Makro & Akuntansi', questionCount: 12, difficulty: 'ekstrem' },
            { code: 'UTBK.03.05', title: 'Paket Soal Penalaran Multi-Pernyataan (1),(2),(3),(4) Standar UTBK-SNBT', questionCount: 12, difficulty: 'ekstrem' },
          ],
        },
      ],
    },
  ];

  /* ---------------- Bank Soal HOTS Asli & Terkurasi (C4–C6, Nol Template) ---------------- */
  const CURATED_QUESTIONS = {
    '10.01.01': [
      {
        type: 'kasus',
        cognitive: 'C4',
        stem: 'Setelah lulus SMA, Nadira menerima tiga opsi kegiatan penuh waktu dalam rentang satu bulan:\n1) Menjadi admin media sosial di agen wisata dengan gaji bersih Rp4.600.000/bulan.\n2) Membantu usaha katering kakaknya dengan honor Rp3.800.000/bulan.\n3) Membuka stan minuman kekinian yang memproyeksikan omzet Rp7.000.000/bulan dengan biaya bahan, listrik, dan sewa Rp3.500.000/bulan.\n\nJika Nadira memilih mengikuti kelas persiapan intensif kuliah S1 selama sebulan penuh (tidak mengambil ketiga opsi di atas) serta membayar biaya bimbingan Rp1.500.000, berapakah biaya peluang (opportunity cost) yang ditanggung Nadira per bulan?',
        opts: [
          'Rp4.600.000',
          'Rp6.100.000',
          'Rp3.500.000',
          'Rp11.900.000',
          'Rp8.100.000',
        ],
        correctIndex: 0,
        formulaHint: 'Biaya Peluang = Nilai laba bersih/penghasilan SATU alternatif terbaik yang dikorbankan (tidak dijumlahkan).',
        explanation: 'Langkah 1: Hitung manfaat bersih setiap opsi yang dikorbankan:\n• Agen wisata = Rp4.600.000\n• Katering = Rp3.800.000\n• Stan minuman = Omzet Rp7.000.000 − Biaya Rp3.500.000 = Laba bersih Rp3.500.000.\nLangkah 2: Nilai satu alternatif terbaik yang dikorbankan adalah Rp4.600.000 (bukan dijumlah seluruh opsi seperti Rp11.900.000, dan bukan biaya eksplisit bimbingan Rp1.500.000). Jika biaya eksplisit dijumlahkan (Rp6.100.000), itu adalah total biaya ekonomi, sedangkan pertanyaan spesifik meminta biaya peluang (implicit opportunity cost).',
      },
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Tabel kombinasi produksi optimal pada Kurva Kemungkinan Produksi (PPC) Negara Agraria:\n• Titik A: 0 mesin traktor & 120 ton beras\n• Titik B: 10 mesin traktor & 100 ton beras\n• Titik C: 20 mesin traktor & 70 ton beras\n• Titik D: 30 mesin traktor & 25 ton beras\n\nBerdasarkan prinsip Hukum Biaya Peluang yang Meningkat (Law of Increasing Opportunity Cost), manakah pernyataan analisis yang paling tepat saat ekonomi bergeser dari Titik B ke Titik C lalu ke Titik D?',
        opts: [
          'Tambahan biaya peluang per 1 unit traktor naik dari 3 ton beras (B→C) menjadi 4,5 ton beras (C→D) karena sumber daya tidak identik penggunaannya',
          'Biaya peluang produksi beras tetap konstan sebesar 2 ton untuk setiap penambahan 1 traktor di sepanjang kurva PPC',
          'Pergeseran dari Titik B ke Titik C menunjukkan adanya pemborosan sumber daya dan pengangguran faktor produksi',
          'Titik dengan produksi 15 traktor dan 75 ton beras mustahil dicapai dengan teknologi saat ini',
          'Kurva PPC Negara Agraria berbentuk garis lurus negatif karena koefisien transformasi marjinal (MRT) sama di semua titik',
        ],
        correctIndex: 0,
        formulaHint: 'Biaya Peluang Marjinal per unit = ΔBeras yang dikorbankan ÷ ΔTraktor yang ditambah.',
        explanation: '1. Dari B (10; 100) ke C (20; 70): +10 traktor mengorbankan 30 ton beras → biaya per 1 traktor = 30 ÷ 10 = 3 ton beras.\n2. Dari C (20; 70) ke D (30; 25): +10 traktor mengorbankan 45 ton beras → biaya per 1 traktor = 45 ÷ 10 = 4,5 ton beras.\nKenaikan dari 3 ke 4,5 ton menunjukkan bentuk PPC cekung terhadap titik asal (law of increasing opportunity cost). Opsi C salah karena semua titik PADA kurva mencerminkan efisiensi penuh (pemborosan terjadi di DALAM kurva).',
      },
      {
        type: 'sebab_akibat',
        cognitive: 'C4',
        stem: 'Perhatikan pernyataan dan alasan berikut:\n\nPERNYATAAN:\nSuatu perekonomian yang menemukan cadangan energi murah dan inovasi kecerdasan buatan di seluruh sektor manufaktur akan mengalami pergeseran Kurva Kemungkinan Produksi (PPC) ke kanan atas.\n\nSEBAB\nPergeseran titik produksi dari dalam kurva PPC menuju garis batas terluar selalu disebabkan oleh pertambahan jumlah tenaga kerja baru.\n\nPilihlah evaluasi hubungan yang tepat:',
        opts: [
          'Pernyataan BENAR, Alasan BENAR, keduanya menunjukkan hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan BENAR, tetapi tidak menunjukkan hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan SALAH',
          'Pernyataan SALAH, Alasan BENAR',
          'Pernyataan dan Alasan keduanya SALAH',
        ],
        correctIndex: 2,
        formulaHint: 'Pergeseran garis PPC (economic growth) vs Pergerakan titik dari dalam ke garis batas (penyerapan sumber daya menganggur).',
        explanation: '• PERNYATAAN BENAR: Penemuan energi murah & inovasi AI meningkatkan kapasitas potensial produksi, sehingga kurva PPC bergeser ke kanan atas (pertumbuhan ekonomi).\n• ALASAN SALAH: Pergerakan titik dari DALAM area kurva menuju garis batas terluar terjadi karena optimalisasi sumber daya yang sebelumnya menganggur/tidak efisien—bukan keharusan penambahan tenaga kerja baru (penambahan tenaga kerja justru menggeser kurva PPC ke luar).',
      },
      {
        type: 'kompleks',
        cognitive: 'C5',
        stem: 'Perhatikan skenario pergeseran Kurva Kemungkinan Produksi (PPC) berikut jika pemerintah mengalihkan anggaran subsidi BBM konsumtif untuk membangun jaringan kereta logistik dan pelatihan vokasi industri:\n(1) Di masa kini, konsumsi jangka pendek masyarakat sedikit melambat demi meningkatkan barang modal/infrastruktur.\n(2) Dalam jangka panjang, kurva PPC negara tersebut bergeser ke arah luar (kanan atas) lebih cepat dibanding negara yang seluruh sumber dayanya habis untuk konsumsi.\n(3) Pergerakan di sepanjang satu garis kurva PPC yang tetap mencerminkan perubahan prioritas alokasi ketika sumber daya belum terpakai penuh.\n(4) Kombinasi output di sebelah kanan atas garis batas PPC tetap dapat dicapai tanpa inovasi apabila terjadi inflasi.\n\nManakah kombinasi pernyataan yang BENAR?',
        opts: [
          '(1) dan (2) saja yang benar',
          '(1), (2), dan (3) saja yang benar',
          '(2) dan (4) saja yang benar',
          '(1), (3), dan (4) saja yang benar',
          'Semua pernyataan (1), (2), (3), dan (4) benar',
        ],
        correctIndex: 0,
        formulaHint: 'Investasi barang modal hari ini menumbuhkan kapasitas produktif (menggeser PPC ke luar) di masa depan.',
        explanation: '• (1) BENAR: Mengalihkan belanja konsumtif ke infrastruktur & modal berarti mengorbankan konsumsi kini untuk investasi.\n• (2) BENAR: Barang modal & SDM terlatih memperbesar kapasitas produksi jangka panjang → PPC bergeser ke kanan atas.\n• (3) SALAH: Titik DI SEPANJANG garis PPC mengasumsikan sumber daya sudah terpakai PENUH (full employment).\n• (4) SALAH: Inflasi hanya menaikkan nilai nominal harga, tidak menambah kapasitas produksi riil untuk menembus luar batas PPC.',
      },
    ],
    '10.01.02': [
      {
        type: 'kasus',
        cognitive: 'C4',
        stem: 'Kekeringan panjang akibat El Nino menurunkan pasokan air bersih di Kecamatan Tirtamaju hingga 45%, sehingga harga air isi ulang melonjak dari Rp6.000 menjadi Rp14.000 per galon. Pemerintah daerah membagikan tandon komunal gratis, namun antrean tetap mengular karena warga membeli berlebih untuk menyiram halaman dan mencuci kendaraan.\n\nEvaluasilah akar masalah ekonomi sekaligus kebijakan prioritas paling rasional pada kasus tersebut:',
        opts: [
          'Masalah berasal dari kelangkaan absolut tanpa batas harga; solusinya penetapan kuota konsumsi pokok per keluarga disertai edukasi skala prioritas penggunaan air',
          'Barang air berubah menjadi barang bebas karena tersedia tandon komunal gratis sehingga biaya peluang konsumsinya nol',
          'Kenaikan harga dari Rp6.000 menjadi Rp14.000 menandakan hukum kelangkaan tidak lagi berlaku di wilayah terdampak kekeringan',
          'Membagikan air gratis tanpa pembatasan volume selalu memaksimalkan efisiensi alokasi karena seluruh konsumen menyusun skala prioritas yang sama',
          'Kelangkaan hanya dapat diatasi dengan mencetak tambahan dana bantuan langsung agar semua warga mampu menyiram halaman',
        ],
        correctIndex: 0,
        formulaHint: 'Kelangkaan menuntut alokasi efisien & penetapan skala prioritas (primer > sekunder/tersier).',
        explanation: 'Ketika barang langka (air bersih) didistribusikan gratis tanpa kuota (zero price), konsumen cenderung menyalahgunakannya untuk kebutuhan non-primer (mencuci kendaraan/halaman) sehingga terjadi tragedy of the commons. Solusi rasional adalah pembatasan kuota untuk kebutuhan vital (minum & sanitasi) dan penegasan skala prioritas.',
      },
    ],
    '10.02.01': [
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Diketahui fungsi permintaan suatu komoditas kedelai impor adalah Qd = 100 − 2P dan fungsi penawarannya Qs = −20 + 4P (P dalam ribu rupiah/kg, Q dalam ton). Pemerintah mengenakan pajak spesifik sebesar Rp6.000 per kg (t = 6) kepada produsen.\n\nHitunglah berturut-turut: harga keseimbangan setelah pajak (Pt), jumlah keseimbangan setelah pajak (Qt), beban pajak yang ditanggung konsumen per kg, dan total penerimaan pajak pemerintah!',
        opts: [
          'Pt = Rp24.000; Qt = 52 ton; beban konsumen = Rp4.000/kg; total pajak negara = Rp312.000',
          'Pt = Rp26.000; Qt = 48 ton; beban konsumen = Rp6.000/kg; total pajak negara = Rp288.000',
          'Pt = Rp22.000; Qt = 56 ton; beban konsumen = Rp2.000/kg; total pajak negara = Rp336.000',
          'Pt = Rp24.000; Qt = 60 ton; beban konsumen = Rp4.000/kg; total pajak negara = Rp360.000',
          'Pt = Rp20.000; Qt = 52 ton; beban konsumen = Rp0/kg; total pajak negara = Rp312.000',
        ],
        correctIndex: 0,
        formulaHint: 'Sebelum pajak: Qd = Qs. Setelah pajak t pada produsen: Qs\' = −20 + 4(P − t). Beban konsumen = Pt − P0.',
        explanation: '1) Sebelum pajak: 100 − 2P = −20 + 4P → 6P = 120 → P0 = 20 (Rp20.000), Q0 = 60 ton.\n2) Setelah pajak t = 6 pada penawaran: Qs\' = −20 + 4(P − 6) = −44 + 4P.\n3) Keseimbangan baru: 100 − 2P = −44 + 4P → 6P = 144 → Pt = 24 (Rp24.000) dan Qt = 100 − 2(24) = 52 ton.\n4) Beban pajak konsumen/kg = Pt − P0 = 24 − 20 = 4 (Rp4.000/kg); beban produsen = 6 − 4 = Rp2.000/kg.\n5) Total penerimaan pajak pemerintah = t × Qt = 6 × 52 = 312 (Rp312.000 ribu = Rp312 juta, proporsional satuan soal 312).',
      },
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Pada pasar pupuk organik, fungsi permintaan adalah P = 80 − Q dan fungsi penawaran P = 20 + 2Q. Agar petani kecil tetap terbantu di tengah lonjakan ongkos angkut, pemerintah memberikan subsidi sebesar s = 9 per unit.\n\nAnalisislah perbandingan kondisi pasar sebelum vs sesudah subsidi!',
        opts: [
          'Harga beli turun dari 60 ke 57, kuantitas naik dari 20 ke 23 unit, dan total anggaran subsidi pemerintah adalah 207',
          'Harga beli naik dari 57 ke 60, kuantitas turun dari 23 ke 20 unit, dan seluruh subsidi dinikmati konsumen',
          'Harga beli turun dari 60 ke 51, kuantitas naik dari 20 ke 29 unit, dan total anggaran subsidi adalah 261',
          'Harga beli turun dari 60 ke 54, kuantitas naik dari 20 ke 26 unit, dan produsen tidak menerima selisih harga',
          'Keseimbangan kuantitas tidak berubah di angka 20 karena kurva penawaran bergeser sejajar ke kiri atas',
        ],
        correctIndex: 0,
        formulaHint: 'Subsidi s menggeser kurva penawaran Ps menjadi Ps\' = a + bQ − s (ke kanan bawah).',
        explanation: '1) Sebelum subsidi: 80 − Q = 20 + 2Q → 3Q = 60 → Q0 = 20, P0 = 60.\n2) Setelah subsidi s = 9: Ps\' = 20 + 2Q − 9 = 11 + 2Q.\n3) Ekuilibrium baru: 80 − Q = 11 + 2Q → 3Q = 69 → Qs = 23 unit; Ps = 80 − 23 = 57.\n4) Bagian subsidi dinikmati konsumen = 60 − 57 = 3 per unit (produsen menerima efektif 57 + 9 = 66, untung 6 per unit).\n5) Total subsidi pemerintah = s × Qs = 9 × 23 = 207.',
      },
      {
        type: 'kasus',
        cognitive: 'C4',
        stem: 'Menjelang hari raya, harga cabai rawit di pasar induk melonjak tajam meskipun pedagang kaki lima tetap menjajakan cabai dengan jumlah persediaan normal. Di sisi lain, inovasi rumah kaca pintar menurunkan biaya pupuk dan bibit tomat secara masif.\n\nBagaimana kombinasi pergeseran kurva yang terjadi pada kedua komoditas tersebut apabila digambar dalam diagram Permintaan-Penawaran terpisah?',
        opts: [
          'Pasar cabai mengalami pergeseran kurva permintaan ke kanan (harga naik, kuantitas naik); pasar tomat mengalami pergeseran kurva penawaran ke kanan (harga turun, kuantitas naik)',
          'Pasar cabai mengalami pergeseran kurva penawaran ke kiri dan pasar tomat mengalami pergeseran permintaan ke kiri',
          'Kedua pasar mengalami pergerakan di sepanjang kurva permintaan tanpa pergeseran satu pun kurva',
          'Pasar cabai mengalami kelebihan penawaran sementara pasar tomat mengalami kenaikan harga ekuilibrium secara otomatis',
          'Kurva permintaan cabai dan penawaran tomat bergeser ke kiri secara simultan akibat perubahan harga barang substitusi',
        ],
        correctIndex: 0,
        formulaHint: 'Lonjakan selera/musiman (hari raya) menggeser Kurva D ke kanan; efisiensi biaya produksi menggeser Kurva S ke kanan.',
        explanation: '• Faktor hari raya meningkatkan preferensi konsumen (faktor non-harga permintaan) → kurva D cabai bergeser ke kanan → P* naik & Q* naik.\n• Penurunan biaya produksi tomat akibat inovasi rumah kaca mendorong produsen menawarkan lebih banyak di tiap tingkat harga → kurva S tomat bergeser ke kanan → P* turun & Q* naik.',
      },
      {
        type: 'sebab_akibat',
        cognitive: 'C4',
        stem: 'PERNYATAAN:\nApabila permintaan terhadap suatu barang bersifat inelastis sempurna (kurva vertikal) dan pemerintah mengenakan pajak penjualan per unit kepada produsen, maka seluruh beban pajak akhirnya akan ditanggung oleh konsumen.\n\nSEBAB\nKetika kurva permintaan berbentuk vertikal (Ed = 0), konsumen tidak mengurangi kuantitas yang dibeli sama sekali meskipun harga naik penuh sebesar tarif pajak.\n\nTentukan kebenaran kedua kalimat tersebut:',
        opts: [
          'Pernyataan BENAR, Alasan BENAR, dan keduanya memiliki hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan BENAR, tetapi tidak memiliki hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan SALAH',
          'Pernyataan SALAH, Alasan BENAR',
          'Pernyataan dan Alasan keduanya SALAH',
        ],
        correctIndex: 0,
        formulaHint: 'Semakin inelastis kurva permintaan dibanding penawaran, semakin besar insiden pajak berpindah ke konsumen.',
        explanation: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung. Pada permintaan inelastis sempurna (Ed = 0), kurva D sejajar sumbu P (vertikal). Saat kurva S bergeser ke kiri atas sejauh t, titik potong baru langsung berada tepat di atas titik lama (Pt = P0 + t, Qt = Q0), sehingga 100% beban pajak dipikul konsumen.',
      },
      {
        type: 'kompleks',
        cognitive: 'C5',
        stem: 'Manakah dampak ekonomis yang tepat apabila pemerintah menaikkan tarif cukai hasil tembakau sekaligus menaikkan subsidi angkutan umum listrik perkotaan?\n(1) Kurva penawaran rokok bergeser ke kiri atas sehingga kuantitas keseimbangan rokok menurun dan harga eceran naik.\n(2) Kurva penawaran jasa angkutan umum listrik bergeser ke kanan bawah sehingga tarif penumpang dapat turun dan jumlah pengguna meningkat.\n(3) Pergeseran keseimbangan rokok memperkecil luas surplus konsumen serta menimbulkan selisih efisiensi (deadweight loss) jika hanya dilihat dari mekanisme pasar murni.\n(4) Kenaikan jumlah penumpang angkutan umum terjadi karena pergeseran kurva permintaan rokok ke kanan bawah.\n\nManakah pernyataan yang benar?',
        opts: [
          '(1), (2), dan (3) saja yang benar',
          '(1) dan (3) saja yang benar',
          '(2) dan (4) saja yang benar',
          '(1) dan (4) saja yang benar',
          'Semua pernyataan benar',
        ],
        correctIndex: 0,
        formulaHint: 'Pajak/cukai menggeser S ke kiri atas; subsidi menggeser S ke kanan bawah.',
        explanation: 'Pernyataan (1), (2), dan (3) benar sesuai analisis pajak vs subsidi terhadap kurva S serta welfare economics. Pernyataan (4) keliru karena kenaikan penumpang terjadi akibat penurunan tarif (bergerak sepanjang kurva D angkutan umum setelah S bergeser ke kanan), bukan karena permintaan rokok bergeser.',
      },
    ],
    '10.02.02': [
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Sebuah kedai minuman mencatat bahwa ketika harga kopi literan naik dari Rp20.000 menjadi Rp25.000, volume penjualan paket roti panggang (tidak berubah harga) justru turun dari 400 kotak/minggu menjadi 360 kotak/minggu.\n\nHitunglah koefisien elastisitas silang (Ec) dan simpulkan jenis hubungan antara kopi literan dan roti panggang!',
        opts: [
          'Ec = −0,40; keduanya merupakan barang komplementer (saling melengkapi)',
          'Ec = +0,40; keduanya merupakan barang substitusi (saling menggantikan)',
          'Ec = −2,50; kopi literan termasuk barang inferior berelastisitas tinggi',
          'Ec = +1,25; kenaikan harga kopi menaikkan permintaan roti panggang',
          'Ec = −0,10; keduanya merupakan barang netral yang tidak saling memengaruhi',
        ],
        correctIndex: 0,
        formulaHint: 'Ec = %ΔQx ÷ %ΔPy. Jika Ec < 0 → Komplementer; jika Ec > 0 → Substitusi.',
        explanation: '1) Persentase perubahan harga kopi (%ΔPy) = (25.000 − 20.000) / 20.000 = +25% (+0,25).\n2) Persentase perubahan jumlah roti (%ΔQx) = (360 − 400) / 400 = −10% (−0,10).\n3) Koefisien Elastisitas Silang Ec = (−10%) ÷ (+25%) = −0,40.\n4) Karena tanda negatif (harga kopi naik → permintaan roti ikut turun), kopi literan dan roti panggang berhubungan komplementer.',
      },
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Fungsi permintaan tiket konser pelajar dinyatakan sebagai Qd = 600 − 4P (P dalam ribu rupiah). Penyelenggara saat ini menjual tiket di harga Rp50.000 (P = 50).\n\nDengan menggunakan pendekatan elastisitas titik (point elasticity) dan aturan Total Revenue (TR), langkah apa yang seharusnya diambil penyelenggara jika ingin meningkatkan total penerimaan (TR)?',
        opts: [
          'Menaikkan harga tiket karena nilai |Ed| = 0,5 (inelastis), sehingga kenaikan harga persentasenya lebih besar daripada penurunan jumlah penonton',
          'Menurunkan harga tiket karena |Ed| = 2,0 (elastis), sehingga jumlah penonton melonjak dua kali lipat',
          'Mempertahankan harga Rp50.000 karena pada titik tersebut |Ed| = 1 (penerimaan sudah maksimum)',
          'Menaikkan harga tiket sampai Rp200.000 agar memperoleh pendapatan tanpa perlu biaya panggung',
          'Menurunkan harga ke Rp25.000 agar koefisien elastisitas mendekati tak terhingga',
        ],
        correctIndex: 0,
        formulaHint: 'Ed = (dQ/dP) × (P/Q). Jika |Ed| < 1 (inelastis), menaikkan P menaikkan TR.',
        explanation: '1) Saat P = 50, Qd = 600 − 4(50) = 400 tiket; TR awal = 50 × 400 = 20.000.\n2) Turunan dQ/dP = −4.\n3) Ed = −4 × (50 / 400) = −0,5 → |Ed| = 0,5 < 1 (Inelastis).\n4) Pada wilayah inelastis, menaikkan harga sedikit (misal ke P = 60 → Q = 360 → TR = 21.600) akan meningkatkan Total Revenue! (TR maksimum dicapai saat |Ed| = 1 pada P = 75, Q = 300).',
      },
      {
        type: 'kasus',
        cognitive: 'C4',
        stem: 'Data Badan Pusat Statistik daerah menunjukkan saat rata-rata pendapatan bersih rumah tangga naik 20% dalam dua tahun terakhir, pembelian mi instan curah turun 8%, sementara permintaan jasa kursus pemrograman anak naik 34% dan garam dapur naik 1%.\n\nBerdasarkan konsep Elastisitas Pendapatan (Ey), klasifikasi paling tepat dari ketiga produk tersebut secara berturut-turut adalah…',
        opts: [
          'Mi instan curah = barang inferior (Ey = −0,40); kursus pemrograman = barang mewah/superior (Ey = +1,70); garam dapur = kebutuhan pokok inelastis (Ey = +0,05)',
          'Mi instan curah = barang substitusi; kursus pemrograman = barang giffen; garam dapur = barang komplementer',
          'Ketiganya merupakan barang normal karena memiliki nilai elastisitas pendapatan di atas nol',
          'Kursus pemrograman bersifat inelastis sempurna karena kenaikan pendapatan lebih kecil daripada kenaikan jumlah permintaan',
          'Mi instan curah adalah kebutuhan pokok karena elastisitas pendapatannya bernilai negatif kecil',
        ],
        correctIndex: 0,
        formulaHint: 'Ey = %ΔQ ÷ %ΔI. Ey < 0 (Inferior), 0 < Ey < 1 (Pokok/Normal), Ey > 1 (Mewah/Superior).',
        explanation: '• Mi instan curah: Ey = −8% ÷ +20% = −0,40 (< 0 → Barang Inferior).\n• Kursus pemrograman: Ey = +34% ÷ +20% = +1,70 (> 1 → Barang Superior/Mewah).\n• Garam dapur: Ey = +1% ÷ +20% = +0,05 (0 < Ey < 1 → Kebutuhan Pokok).',
      },
    ],
    '10.03.01': [
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Sebuah UMKM konveksi beroperasi di pasar persaingan sempurna dengan fungsi biaya total TC = 2Q² + 10Q + 200 (dalam ribuan rupiah). Harga jual seragam di pasar terbentuk sebesar Rp70.000 per potong (P = 70).\n\nBerapakah output Q optimal yang harus diproduksi agar memperoleh laba maksimum, dan berapa besar laba maksimumnya?',
        opts: [
          'Q = 15 unit dengan laba maksimum Rp250.000',
          'Q = 10 unit dengan laba maksimum Rp200.000',
          'Q = 20 unit dengan laba maksimum Rp350.000',
          'Q = 15 unit dengan kondisi impas (laba nol rupiah)',
          'Q = 12 unit dengan rugi minimum Rp80.000',
        ],
        correctIndex: 0,
        formulaHint: 'Pasar Persaingan Sempurna: P = MR. Syarat laba maksimum: MR = MC, di mana MC = dTC/dQ.',
        explanation: '1) Cari Biaya Marjinal (MC): turunan pertama dari TC = 2Q² + 10Q + 200 adalah MC = 4Q + 10.\n2) Di persaingan sempurna, P = MR = 70.\n3) Syarat laba maksimum (MR = MC): 70 = 4Q + 10 → 4Q = 60 → Q* = 15 unit.\n4) Hitung TR = P × Q = 70 × 15 = 1.050 (Rp1.050.000).\n5) Hitung TC(15) = 2(225) + 10(15) + 200 = 450 + 150 + 200 = 800 (Rp800.000).\n6) Laba maksimum = TR − TC = 1.050 − 800 = 250 (Rp250.000).',
      },
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Sebuah perusahaan monopoli daerah menghadapi fungsi permintaan pasar P = 120 − Q dan memiliki struktur biaya total TC = Q² + 20Q + 100.\n\nBandingkan kuantitas dan harga jual pada kondisi Laba Maksimum perusahaan monopoli ini (MR = MC)!',
        opts: [
          'Q = 25 unit dan harga jual monopoli P = 95 (dengan laba maksimum Rp1.150)',
          'Q = 50 unit dan harga jual monopoli P = 70 (sama dengan kurva biaya rata-rata)',
          'Q = 25 unit dan harga jual monopoli P = 70 (mengikuti biaya marjinal saja)',
          'Q = 30 unit dan harga jual monopoli P = 90 (karena P = MR di monopoli)',
          'Q = 20 unit dan perusahaan mengalami kerugian sebesar Rp100',
        ],
        correctIndex: 0,
        formulaHint: 'Monopoli: TR = P×Q = 120Q − Q² → MR = 120 − 2Q. Setarakan MR = MC untuk Q*, lalu masukkan Q* ke kurva D (P).',
        explanation: '1) TR = (120 − Q) × Q = 120Q − Q² → MR = 120 − 2Q.\n2) MC = dTC/dQ = 2Q + 20.\n3) Syarat MR = MC: 120 − 2Q = 2Q + 20 → 4Q = 100 → Q* = 25 unit.\n4) Harga monopoli dibaca di kurva permintaan P(25) = 120 − 25 = 95 (bukan dibaca di garis MR/MC = 70).\n5) TR = 95 × 25 = 2.375; TC = 625 + 500 + 100 = 1.225 → Laba = 2.375 − 1.225 = 1.150.',
      },
      {
        type: 'kompleks',
        cognitive: 'C4',
        stem: 'Dalam membandingkan efisiensi jangka panjang Pasar Persaingan Sempurna (PPS) vs Pasar Monopoli murni, perhatikan keempat pernyataan berikut:\n(1) Pada keseimbangan jangka panjang PPS, perusahaan hanya meraih laba normal karena P = MC = AC minimum (efisiensi produktif dan alokatif tercapai).\n(2) Pada pasar monopoli tanpa regulasi, harga ditetapkan di atas biaya marjinal (P > MC) sehingga memunculkan bobot hilang efisiensi (Deadweight Loss).\n(3) Kurva permintaan satu perusahaan pada PPS berbentuk horizontal sempurna karena penjual berstatus price taker.\n(4) Perusahaan monopoli pasti selalu mencetak laba supernormal bahkan apabila kurva biaya rata-ratanya (AC) selalu berada di atas kurva permintaan.\n\nPilih pernyataan yang benar:',
        opts: [
          '(1), (2), dan (3) saja yang benar',
          '(1) dan (3) saja yang benar',
          '(2) dan (4) saja yang benar',
          '(1) dan (4) saja yang benar',
          'Semua pernyataan benar',
        ],
        correctIndex: 0,
        formulaHint: 'Jika AC > P di seluruh tingkat output, monopoli pun bisa merugi.',
        explanation: '(1), (2), dan (3) benar. Pernyataan (4) salah karena kekuatan monopoli sebagai price maker tidak menjamin laba jika biaya rata-rata (AC) lebih tinggi daripada harga tertinggi yang bersedia dibayar konsumen di kurva permintaan.',
      },
    ],
    '10.03.02': [
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Pabrik sandal "Langkah Jaya" memiliki biaya tetap bulanan (FC) Rp18.000.000 (sewa gudang & gaji staf tetap), biaya bahan baku dan upah borongan per pasang sandal (AVC) Rp35.000, serta harga jual grosir Rp65.000/pasang.\n\nApabila pemilik ingin mencapai laba bersih target Rp12.000.000 pada bulan depan, minimal berapa pasang sandal yang wajib terjual?',
        opts: [
          '1.000 pasang sandal (dengan BEP dasar 600 pasang)',
          '600 pasang sandal',
          '850 pasang sandal',
          '1.200 pasang sandal',
          '400 pasang sandal',
        ],
        correctIndex: 0,
        formulaHint: 'Q_target = (FC + Target Laba) ÷ (P − AVC). BEP Unit = FC ÷ (P − AVC).',
        explanation: '1) Margin kontribusi per pasang = P − AVC = 65.000 − 35.000 = Rp30.000.\n2) BEP dasar (laba 0) = 18.000.000 ÷ 30.000 = 600 pasang.\n3) Untuk meraih target laba Rp12.000.000: Q = (18.000.000 + 12.000.000) ÷ 30.000 = 30.000.000 ÷ 30.000 = 1.000 pasang.',
      },
    ],
    '10.04.01': [
      {
        type: 'kasus',
        cognitive: 'C5',
        stem: 'Seorang guru ditawari aplikasi investasi kripto bodong berizin palsu yang menjanjikan imbal hasil tetap 15% per minggu tanpa risiko serta menawarkan fasilitas penjaminan oleh bank umum. Dalam ekosistem sistem keuangan Indonesia, bagaimana pembagian otoritas penanganan yang tepat antara OJK, Bank Indonesia, dan LPS?',
        opts: [
          'OJK bersama Satgas PASTI menindak penghimpunan dana/investasi ilegal dan mengawasi integritas lembaga keuangan mikroprudensial, BI fokus menjaga stabilitas nilai rupiah & sistem pembayaran, sedangkan LPS menjamin simpanan nasabah bank sesuai syarat batas dan bunga wajar',
          'Bank Indonesia berwenang langsung membekukan rekening pinjaman daring ilegal dan mengganti seluruh kerugian korban melalui operasi pasar terbuka',
          'LPS menanggung seluruh pengembalian modal korban investasi berisiko tinggi asalkan aplikasi tersebut memakai transfer antarbank',
          'OJK hanya bertugas menetapkan BI-Rate agar bank menurunkan suku bunga deposito hingga investasi ilegal tutup otomatis',
          'Keberadaan pengawasan mikroprudensial berada di tangan Kementerian Keuangan, sementara OJK khusus mencetak uang kartal',
        ],
        correctIndex: 0,
        formulaHint: 'BI = Moneter, Sistem Pembayaran & Makroprudensial; OJK = Mikroprudensial Perbankan, Pasar Modal, IKNB & Edukasi Konsumen; LPS = Penjaminan Simpanan.',
        explanation: 'UU OJK dan UU P2SK memisahkan secara tegas: OJK mengawasi jasa keuangan secara mikroprudensial & memimpin penertiban entitas investasi tak berizin (bersama Satgas PASTI), BI berwenang di kebijakan moneter, sistem pembayaran & stabilitas makroprudensial, dan LPS menjamin simpanan nasabah di bank peserta penjaminan (bukan skema investasi bodong).',
      },
    ],
    '11.01.01': [
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Data komponen perekonomian Negara Nusantara pada tahun berjalan (dalam miliar rupiah):\n• Pengeluaran Konsumsi Rumah Tangga (C) = 2.400\n• Investasi Swasta Bruto (I) = 850\n• Belanja Barang & Jasa Pemerintah (G) = 620\n• Ekspor Barang & Jasa (X) = 540\n• Impor Barang & Jasa (M) = 490\n• Pendapatan WNA di dalam negeri = 310\n• Pendapatan WNI di luar negeri = 180\n• Penyusutan barang modal = 140\n\nHitunglah Produk Domestik Bruto (PDB/GDP) dan Produk Nasional Bruto (PNB/GNP) Negara Nusantara!',
        opts: [
          'PDB = Rp3.920 miliar dan PNB = Rp3.790 miliar',
          'PDB = Rp3.920 miliar dan PNB = Rp4.050 miliar',
          'PDB = Rp4.900 miliar dan PNB = Rp4.770 miliar',
          'PDB = Rp3.790 miliar dan PNB = Rp3.650 miliar',
          'PDB = Rp3.920 miliar dan PNB = Rp3.650 miliar',
        ],
        correctIndex: 0,
        formulaHint: 'PDB = C + I + G + (X − M). PNB = PDB + Pendapatan Faktor Neto LN (WNI di LN − WNA di DN).',
        explanation: '1) PDB (Metode Pengeluaran) = 2.400 + 850 + 620 + (540 − 490) = 3.870 + 50 = Rp3.920 miliar.\n2) Pendapatan Faktor Neto Luar Negeri = WNI LN − WNA DN = 180 − 310 = −130 miliar.\n3) PNB (GNP) = PDB + Faktor Neto = 3.920 − 130 = Rp3.790 miliar.\n(Opsi B keliru karena menjumlah +130; Opsi C salah menambahkan impor M bukannya mengurangkan).',
      },
      {
        type: 'hitungan',
        cognitive: 'C5',
        stem: 'Sebuah rantai produksi jaket denim domestik mencatat transaksi berurutan dalam satu tahun:\n1) Petani kapas menjual kapas mentah ke pabrik pemintalan seharga Rp250 juta.\n2) Pabrik pemintalan memproses menjadi benang & kain denim lalu menjualnya ke konveksi seharga Rp620 juta.\n3) Konveksi menjahit menjadi jaket jadi dan menjual ke toko ritel seharga Rp1.050 juta.\n4) Toko ritel menjual seluruh jaket kepada konsumen akhir seharga Rp1.320 juta.\n\nAgar tidak terjadi penghitungan ganda (double counting), kontribusi total sektor produksi tersebut terhadap PDB pendekatan produksi dan nilai tambah (value added) tahap konveksi adalah…',
        opts: [
          'Kontribusi PDB = Rp1.320 juta; nilai tambah konveksi = Rp430 juta',
          'Kontribusi PDB = Rp3.240 juta; nilai tambah konveksi = Rp1.050 juta',
          'Kontribusi PDB = Rp1.320 juta; nilai tambah konveksi = Rp370 juta',
          'Kontribusi PDB = Rp1.050 juta; nilai tambah konveksi = Rp270 juta',
          'Kontribusi PDB = Rp3.240 juta; nilai tambah konveksi = Rp430 juta',
        ],
        correctIndex: 0,
        formulaHint: 'PDB Pendekatan Produksi = Jumlah seluruh Nilai Tambah (NT) tiap tahap = Harga Barang Akhir (tanpa double counting).',
        explanation: '1) Hitung Nilai Tambah (NT) masing-masing tahap:\n   • Petani kapas: 250 − 0 = Rp250 juta\n   • Pemintalan: 620 − 250 = Rp370 juta\n   • Konveksi: 1.050 − 620 = Rp430 juta\n   • Toko ritel: 1.320 − 1.050 = Rp270 juta\n2) Total Nilai Tambah = 250 + 370 + 430 + 270 = Rp1.320 juta (persis sama dengan nilai barang akhir di ritel, bukan penjumlahan bruto Rp3.240 juta).',
      },
      {
        type: 'kasus',
        cognitive: 'C5',
        stem: 'Tabel perbandingan dua negara fiktif:\n• Negara X: PDB tahun ini Rp6.000 T, jumlah penduduk 50 juta jiwa, Rasio Gini 0,58.\n• Negara Y: PDB tahun ini Rp4.800 T, jumlah penduduk 60 juta jiwa, Rasio Gini 0,29.\n\nDari analisis data makroekonomi tersebut, kesimpulan kritis yang PALING tepat adalah…',
        opts: [
          'Pendapatan per kapita Negara X (Rp120 juta) lebih tinggi dibanding Negara Y (Rp80 juta), namun ketimpangan distribusi pendapatan Negara X tergolong tinggi sedangkan Negara Y jauh lebih merata',
          'Negara Y memiliki pendapatan per kapita lebih tinggi karena rasio ketimpangan Gini-nya di bawah 0,30',
          'Tingginya PDB Negara X otomatis menjamin tingkat kesejahteraan merata bagi seluruh 50 juta penduduknya',
          'Rasio Gini 0,58 berarti Negara X telah mencapai pemerataan pendapatan sempurna di sepanjang garis diagonal Kurva Lorenz',
          'Negara X perlu menaikkan jumlah penduduk agar angka pendapatan per kapitanya melampaui Negara Y',
        ],
        correctIndex: 0,
        formulaHint: 'Pendapatan Per Kapita = PDB ÷ Jumlah Penduduk. Rasio Gini mendekati 0 = merata; > 0,5 = ketimpangan tinggi.',
        explanation: 'Per Kapita X = 6.000 T / 50 jt = Rp120 juta/jiwa; Per Kapita Y = 4.800 T / 60 jt = Rp80 juta/jiwa. Namun Rasio Gini X = 0,58 (> 0,50 menandakan ketimpangan distribusi tajam), sementara Y = 0,29 (< 0,30 menunjukkan distribusi jauh lebih merata). Ini membuktikan tingginya PDB/per kapita tidak otomatis berarti pemerataan.',
      },
      {
        type: 'sebab_akibat',
        cognitive: 'C4',
        stem: 'PERNYATAAN:\nNilai Produk Domestik Bruto (PDB) riil lebih akurat digunakan untuk mengukur pertumbuhan ekonomi antar-tahun dibandingkan PDB nominal.\n\nSEBAB\nPDB riil dihitung berdasarkan harga berlaku pada tahun berjalan sehingga sudah memasukkan faktor lonjakan inflasi.\n\nPilih jawaban yang tepat:',
        opts: [
          'Pernyataan BENAR, Alasan BENAR, keduanya menunjukkan hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan BENAR, tidak ada hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan SALAH',
          'Pernyataan SALAH, Alasan BENAR',
          'Pernyataan dan Alasan keduanya SALAH',
        ],
        correctIndex: 2,
        formulaHint: 'PDB Riil menggunakan harga konstan tahun dasar (mengisolasi efek inflasi), sedangkan PDB Nominal memakai harga berlaku.',
        explanation: '• PERNYATAAN BENAR: Pertumbuhan ekonomi riil mengukur kenaikan volume output fisik barang & jasa secara objektif menggunakan PDB riil.\n• ALASAN SALAH: Yang dihitung memakai harga berlaku tahun berjalan adalah PDB Nominal (bukan PDB riil). PDB riil memakai harga konstan tahun dasar agar distorsi inflasi tersingkir.',
      },
    ],
    '11.03.02': [
      {
        type: 'kasus',
        cognitive: 'C5',
        stem: 'Selama 4 bulan berturut-turut, inflasi tahunan Indonesia menembus 6,8% akibat tingginya permintaan kredit konsumtif dan melimpahnya uang beredar di perbankan. Untuk menjaga sasaran inflasi tanpa mengorbankan kestabilan sektor keuangan, kombinasi instrumen kebijakan moneter kontraktif (tight money policy) paling tepat yang ditempuh Bank Indonesia adalah…',
        opts: [
          'Menaikkan suku bunga acuan (BI-Rate), menjual Surat Berharga Negara/SRBI melalui Operasi Pasar Terbuka, dan menaikkan Giro Wajib Minimum (GWM) perbankan',
          'Menurunkan suku bunga acuan (BI-Rate), membeli obligasi pemerintah dari masyarakat, dan menurunkan GWM agar likuiditas bank bertambah',
          'Memperlonggar syarat uang muka kredit kendaraan (LTV) sekaligus mencetak tambahan uang kartal untuk subsidi',
          'Menurunkan tarif PPh badan secara sepihak lewat dekrit Dewan Gubernur Bank Indonesia',
          'Membeli valuta asing secara masif agar jumlah rupiah di pasar uang domestik melonjak',
        ],
        correctIndex: 0,
        formulaHint: 'Inflasi (terlalu banyak uang beredar) → Kebijakan Moneter Kontraktif: Naikkan suku bunga, Naikkan GWM, Jual surat berharga (OPT), Perketat kredit.',
        explanation: 'Saat inflasi permintaan memanas, BI mengerem jumlah uang beredar dengan: (1) menaikkan BI-Rate (mendorong orang menabung & mengerem kredit), (2) menjual SBN/SRBI agar uang kas masyarakat & bank tersedot masuk ke BI, dan (3) menaikkan GWM sehingga dana yang boleh disalurkan bank sebagai kredit berkurang. Opsi D salah karena pajak adalah kebijakan fiskal Pemerintah/DPR.',
      },
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Diketahui dalam suatu negara sistem perbankan menerapkan Giro Wajib Minimum (Reserve Requirement / GWM) awal sebesar 10% dengan uang primer (reserve) baru masuk ke bank umum sebesar Rp500 miliar. Kemudian Bank Sentral menaikkan GWM menjadi 20% guna meredam inflasi.\n\nBerapakah selisih kapasitas maksimal penciptaan uang beredar (Money Multiplier Sederhana) sebelum dan sesudah kenaikan GWM tersebut?',
        opts: [
          'Kapasitas uang tercipta menyusut sebesar Rp2.500 miliar (dari Rp5.000 M menjadi Rp2.500 M)',
          'Kapasitas uang tercipta naik sebesar Rp2.500 miliar karena cadangan bank bertambah dua kali lipat',
          'Kapasitas uang tercipta berkurang hanya sebesar Rp500 miliar akibat perubahan rasio cadangan',
          'Tidak ada perubahan jumlah uang beredar karena cadangan primer bank tetap Rp500 miliar',
          'Kapasitas penciptaan uang beredar turun dari Rp10.000 M menjadi Rp5.000 M',
        ],
        correctIndex: 0,
        formulaHint: 'Money Multiplier Sederhana (mm) = 1 ÷ GWM; Jumlah Uang Tercipta = Uang Primer × (1 ÷ GWM).',
        explanation: '1) Saat GWM = 10% (0,10): mm = 1 ÷ 0,10 = 10 kali → Potensi uang beredar = 500 × 10 = Rp5.000 miliar.\n2) Setelah GWM dinaikkan menjadi 20% (0,20): mm = 1 ÷ 0,20 = 5 kali → Potensi uang beredar = 500 × 5 = Rp2.500 miliar.\n3) Penurunan kapasitas penciptaan uang = 5.000 − 2.500 = Rp2.500 miliar.',
      },
      {
        type: 'kompleks',
        cognitive: 'C5',
        stem: 'Evaluasi pernyataan mengenai instrumen kualitatif dan kuantitatif Bank Sentral berikut saat ekonomi menghadapi ancaman resesi & deflasi:\n(1) Bank Sentral membeli kembali Surat Berharga Negara di pasar sekunder sehingga cadangan kas bank umum bertambah.\n(2) Bank Sentral melonggarkan aturan Loan-to-Value (LTV) agar uang muka KPR & kredit UMKM lebih ringan.\n(3) Bank Sentral menaikkan rasio Giro Wajib Minimum (GWM) guna mempercepat penyaluran kredit ke sektor riil.\n(4) Imbauan moral (moral suasion) dilakukan Bank Sentral agar perbankan menurunkan suku bunga kredit modal kerja.\n\nPernyataan manakah yang tepat untuk kebijakan moneter ekspansif?',
        opts: [
          '(1), (2), dan (4) saja yang benar',
          '(1) dan (3) saja yang benar',
          '(2) dan (3) saja yang benar',
          '(1), (2), (3), dan (4) semua benar',
          '(3) dan (4) saja yang benar',
        ],
        correctIndex: 0,
        formulaHint: 'Saat resesi → Moneter Ekspansif (Easy Money): beli SBN, turunkan suku bunga, TURUNKAN GWM, longgarkan syarat kredit.',
        explanation: '• (1) BENAR: Membeli surat berharga menyuntikkan likuiditas ke bank/masyarakat.\n• (2) BENAR: Melonggarkan LTV mempermudah penyaluran kredit sektor properti & UMKM.\n• (3) SALAH: Menaikkan GWM justru mengunci cadangan kas bank dan MENGURANGI kredit (kebijakan kontraktif).\n• (4) BENAR: Moral suasion dapat mendorong bank lebih agresif menyalurkan pembiayaan riil.',
      },
    ],
    '11.04.02': [
      {
        type: 'hitungan',
        cognitive: 'C4',
        stem: 'Sebelum berangkat pameran dagang ke Tokyo, Andi menukarkan uang Rp48.000.000 menjadi Yen Jepang (JPY) di bank devisa yang memasang papan kurs: Kurs Jual = Rp110/JPY, Kurs Tengah = Rp108/JPY, dan Kurs Beli = Rp106/JPY. Selama di Jepang, Andi hanya membelanjakan 350.000 JPY. Setibanya di Indonesia, sisa JPY ditukarkan kembali ke Rupiah saat kurs berubah menjadi: Kurs Jual = Rp115/JPY dan Kurs Beli = Rp111/JPY.\n\nBerapa Rupiah yang diterima Andi saat menukar kembali sisa Yen tersebut?',
        opts: [
          'Rp9.586.364 (dibulatkan dari 86.363,64 JPY × Rp111)',
          'Rp9.931.818',
          'Rp11.396.226',
          'Rp9.000.000',
          'Rp10.220.000',
        ],
        correctIndex: 0,
        formulaHint: 'Sudut pandang BANK: nasabah beli valas → pakai KURS JUAL bank. Nasabah jual kembali valas ke rupiah → pakai KURS BELI bank.',
        explanation: '1) Saat menukar Rp48.000.000 menjadi JPY (nasabah membeli valas = bank menjual valas) pakai Kurs Jual awal Rp110/JPY:\n   48.000.000 ÷ 110 = 436.363,64 JPY.\n2) Dipakai di Jepang 350.000 JPY → sisa = 436.363,64 − 350.000 = 86.363,64 JPY.\n3) Saat menukar kembali JPY ke Rupiah (bank membeli valas dari nasabah) pakai Kurs Beli terbaru Rp111/JPY:\n   86.363,64 × 111 ≈ Rp9.586.364.',
      },
    ],
    '12.01.02': [
      {
        type: 'akuntansi',
        cognitive: 'C4',
        stem: 'Pada tanggal 14 Oktober, Bengkel AutoCare menerima Faktur Pembelian nomor F-088 atas pembelian satu unit mesin kompresor senilai Rp18.000.000. Pemilik langsung membayar tunai Rp6.000.000 (Kuitansi terlampir), sedangkan sisanya akan dibayar bertahap bulan depan.\n\nAnalisis jurnal umum yang benar dan dampaknya terhadap saldo buku besar 4 kolom akun terkait adalah…',
        opts: [
          'Peralatan (D) Rp18.000.000; Kas (K) Rp6.000.000; Utang Usaha (K) Rp12.000.000 — saldo debit Peralatan bertambah Rp18 jt',
          'Perlengkapan (D) Rp18.000.000; Kas (K) Rp6.000.000; Piutang Usaha (K) Rp12.000.000 — saldo kredit Piutang bertambah Rp12 jt',
          'Beban Peralatan (D) Rp6.000.000; Utang Usaha (D) Rp12.000.000; Kas (K) Rp18.000.000 — memengaruhi Laporan Laba Rugi langsung',
          'Peralatan (D) Rp6.000.000; Utang Usaha (D) Rp12.000.000; Kas (K) Rp6.000.000 — jurnal tidak perlu seimbang untuk kredit sebagian',
          'Kas (D) Rp6.000.000; Utang Usaha (D) Rp12.000.000; Peralatan (K) Rp18.000.000 — saldo aset menurun',
        ],
        correctIndex: 0,
        formulaHint: 'Saldo Normal: Harta (+Debit / -Kredit), Utang (-Debit / +Kredit). Mesin berumur >1 tahun masuk akun Peralatan.',
        explanation: '• Mesin kompresor termasuk Aset Tetap / Peralatan (bukan Perlengkapan habis pakai & bukan Beban) bertambah Rp18.000.000 → Debit.\n• Kas berkurang Rp6.000.000 → Kredit.\n• Kewajiban Utang Usaha bertambah Rp12.000.000 → Kredit.\nSaat diposting ke Buku Besar 4 Kolom, kolom Saldo Debit Peralatan meningkat Rp18.000.000.',
      },
      {
        type: 'akuntansi',
        cognitive: 'C5',
        stem: 'Sebuah biro desain melakukan pencatatan keliru atas pembayaran sewa studio untuk 1 tahun ke depan tanggal 1 September sebesar Rp12.000.000 (diakui sebagai Beban Iklan di Debit dan Kas di Kredit). Di buku besar 4 kolom sebelum koreksi, Beban Iklan bersaldo Debit Rp15.000.000 dan Sewa Dibayar di Muka bersaldo Rp0.\n\nJurnal koreksi yang tepat dan efeknya terhadap saldo buku besar setelah diposting adalah…',
        opts: [
          'Sewa Dibayar di Muka (D) Rp12.000.000; Beban Iklan (K) Rp12.000.000 — sehingga saldo Beban Iklan turun menjadi Debit Rp3.000.000',
          'Beban Sewa (D) Rp12.000.000; Kas (K) Rp12.000.000 — kas dikurangi lagi karena akun beban salah',
          'Kas (D) Rp12.000.000; Beban Iklan (K) Rp12.000.000 — membatalkan pengeluaran kas di bank',
          'Beban Iklan (D) Rp12.000.000; Sewa Dibayar di Muka (K) Rp12.000.000 — saldo Beban Iklan menjadi Rp27.000.000',
          'Utang Sewa (D) Rp12.000.000; Beban Iklan (K) Rp12.000.000 — karena belum jatuh tempo satu tahun penuh',
        ],
        correctIndex: 0,
        formulaHint: 'Jurnal Koreksi: Debit akun yang seharusnya dicatat (Sewa Dibayar di Muka), Kredit akun yang terlanjur didebit salah (Beban Iklan).',
        explanation: 'Kas sudah benar dikredit Rp12.000.000 sehingga tidak perlu disentuh lagi. Kesalahan hanya terletak pada pemakaian akun Beban Iklan padahal seharusnya Sewa Dibayar di Muka. Maka Sewa Dibayar di Muka di-Debit Rp12.000.000, dan Beban Iklan di-Kredit Rp12.000.000 sehingga saldo bersih Debit Beban Iklan menjadi Rp15 jt − Rp12 jt = Rp3.000.000.',
      },
      {
        type: 'akuntansi',
        cognitive: 'C4',
        stem: 'Perhatikan kutipan transaksi tanggal 20 November di Studio Foto Pelangi:\n"Telah diselesaikan pemotretan wisuda senilai Rp7.500.000. Pelanggan baru membayar uang muka Rp2.000.000 minggu lalu (saat itu dicatat sebagai Pendapatan Diterima di Muka), hari ini pelanggan membayar tunai Rp3.000.000, dan sisanya dilunasi bulan depan."\n\nManakah jurnal majemuk yang akurat atas pelunasan dan penyerahan jasa tanggal 20 November?',
        opts: [
          'Kas (D) Rp3.000.000; Pendapatan Diterima di Muka (D) Rp2.000.000; Piutang Usaha (D) Rp2.500.000; Pendapatan Jasa (K) Rp7.500.000',
          'Kas (D) Rp5.000.000; Piutang Usaha (D) Rp2.500.000; Pendapatan Jasa (K) Rp7.500.000',
          'Kas (D) Rp3.000.000; Piutang Usaha (D) Rp4.500.000; Pendapatan Diterima di Muka (K) Rp7.500.000',
          'Kas (D) Rp3.000.000; Piutang Usaha (D) Rp2.500.000; Pendapatan Jasa (K) Rp5.500.000',
          'Pendapatan Jasa (D) Rp2.000.000; Kas (D) Rp3.000.000; Modal (K) Rp5.000.000',
        ],
        correctIndex: 0,
        formulaHint: 'Saat jasa selesai, kewajiban Pendapatan Diterima di Muka (utang jasa) dihapus di sisi Debit, dan total Rp7,5 jt diakui penuh ke Pendapatan Jasa (Kredit).',
        explanation: '• Uang tunai yang baru diterima HARI INI = Rp3.000.000 → Kas (D).\n• Uang muka Rp2.000.000 sebelumnya masih dicatat sebagai utang jasa (Pendapatan Diterima di Muka), kini jasa sudah selesai → Pendapatan Diterima di Muka berkurang (D) Rp2.000.000.\n• Sisa tagihan = 7.500.000 − 2.000.000 − 3.000.000 = Rp2.500.000 → Piutang Usaha (D).\n• Total jasa selesai diakui penuh ke Pendapatan Jasa (K) Rp7.500.000.',
      },
    ],
    '12.02.03': [
      {
        type: 'akuntansi',
        cognitive: 'C4',
        stem: 'Data pembukuan PD Sinar Mulia akhir periode Desember menunjukkan (dalam rupiah):\n• Persediaan Barang Dagang (1 Jan): Rp42.000.000\n• Pembelian Barang Dagang: Rp125.000.000\n• Beban Angkut Pembelian: Rp6.500.000\n• Beban Angkut Penjualan: Rp4.000.000\n• Retur Pembelian & PH: Rp4.500.000\n• Potongan Pembelian: Rp3.000.000\n• Penjualan Bersih: Rp180.000.000\n• Persediaan Barang Dagang (31 Des): Rp38.000.000\n\nHitunglah besarnya Harga Pokok Penjualan (HPP) dan Laba Kotor PD Sinar Mulia!',
        opts: [
          'HPP = Rp128.000.000 dan Laba Kotor = Rp52.000.000',
          'HPP = Rp132.000.000 dan Laba Kotor = Rp48.000.000',
          'HPP = Rp124.000.000 dan Laba Kotor = Rp56.000.000',
          'HPP = Rp121.500.000 dan Laba Kotor = Rp58.500.000',
          'HPP = Rp135.500.000 dan Laba Kotor = Rp44.500.000',
        ],
        correctIndex: 0,
        formulaHint: 'Pembelian Bersih = Pembelian + Beban Angkut Pembelian − Retur Pembelian − Potongan Pembelian. HPP = Pers. Awal + Pembelian Bersih − Pers. Akhir.',
        explanation: '1) Pembelian Bersih = 125.000.000 + 6.500.000 − 4.500.000 − 3.000.000 = Rp124.000.000.\n   *(Catatan jebakan: Beban Angkut Penjualan Rp4.000.000 adalah beban operasional, BUKAN komponen HPP!).*\n2) Barang Tersedia untuk Dijual (BTUD) = 42.000.000 + 124.000.000 = Rp166.000.000.\n3) HPP = 166.000.000 − 38.000.000 = Rp128.000.000.\n4) Laba Kotor = Penjualan Bersih − HPP = 180.000.000 − 128.000.000 = Rp52.000.000.',
      },
      {
        type: 'akuntansi',
        cognitive: 'C5',
        stem: 'Pada Neraca Saldo 31 Desember Toko Dagang Sentosa (metode Ikhtisar Laba Rugi) tercatat Persediaan Barang Dagang awal Rp55.000.000 dan hasil stock opname fisik gudang akhir tahun menunjukkan Persediaan Barang Dagang akhir Rp68.500.000.\n\nPasangan Ayat Jurnal Penyesuaian (AJP) penyesuaian persediaan akhir tahun yang tepat adalah…',
        opts: [
          'Ikhtisar Laba Rugi (D) Rp55.000.000 / Persediaan Awal (K) Rp55.000.000, lalu Persediaan Akhir (D) Rp68.500.000 / Ikhtisar Laba Rugi (K) Rp68.500.000',
          'Persediaan Barang Dagang (D) Rp55.000.000 / Ikhtisar Laba Rugi (K) Rp55.000.000 untuk memunculkan saldo awal di neraca',
          'Harga Pokok Penjualan (D) Rp68.500.000 / Persediaan Barang Dagang (K) Rp68.500.000 agar persediaan akhir menjadi nol',
          'Persediaan Barang Dagang (D) Rp13.500.000 / Kas (K) Rp13.500.000 atas kenaikan nilai barang di gudang',
          'Ikhtisar Laba Rugi (D) Rp68.500.000 / Penjualan (K) Rp68.500.000 pada akhir periode',
        ],
        correctIndex: 0,
        formulaHint: 'Pendekatan Ikhtisar Laba Rugi: (1) Hapus Persediaan Awal ke Debit Ikhtisar LR, (2) Catat Persediaan Akhir ke Debit Persediaan & Kredit Ikhtisar LR.',
        explanation: 'Pada metode periodik pendekatan Ikhtisar Laba Rugi:\n• Jurnal 1 menutup persediaan awal: Ikhtisar Laba Rugi (D) Rp55.000.000; Persediaan Barang Dagang (K) Rp55.000.000.\n• Jurnal 2 memunculkan persediaan akhir: Persediaan Barang Dagang (D) Rp68.500.000; Ikhtisar Laba Rugi (K) Rp68.500.000.\nDengan demikian saldo Persediaan di Neraca menjadi tepat Rp68.500.000.',
      },
      {
        type: 'akuntansi',
        cognitive: 'C6',
        stem: 'Jika akuntan PD Makmur secara tidak sengaja salah mencatat Persediaan Akhir tahun ini Rp10.000.000 lebih RENDAH daripada nilai fisik sebenarnya (understated), bagaimana dampak berantai kesalahan tersebut terhadap laporan keuangan tahun ini?',
        opts: [
          'HPP tercatat terlalu TINGGI Rp10.000.000, Laba Bersih dan Modal Akhir di Neraca tercatat terlalu RENDAH Rp10.000.000',
          'HPP tercatat terlalu RENDAH Rp10.000.000 dan Laba Kotor terlalu TINGGI Rp10.000.000',
          'Laba Bersih tidak terpengaruh karena kesalahan persediaan hanya menggeser akun kas dan piutang dagang',
          'Total Aset di Neraca terlalu TINGGI Rp10.000.000 sementara kewajiban berkurang',
          'Pembelian Bersih periode berjalan otomatis membesar sebesar Rp10.000.000',
        ],
        correctIndex: 0,
        formulaHint: 'HPP = BTUD − Persediaan Akhir. Jika Persediaan Akhir mengecil, HPP membengkak → Laba mengecil.',
        explanation: 'Rantai kausal akuntansi:\n1) Karena HPP = BTUD − Persediaan Akhir, pengurang (Persediaan Akhir) yang terlalu kecil Rp10 jt menyebabkan HPP terlalu TINGGI Rp10 jt.\n2) Laba Kotor = Penjualan − HPP ikut turun Rp10 jt → Laba Bersih lebih RENDAH Rp10 jt.\n3) Akibat laba lebih rendah dan Persediaan (Aset) juga kurang Rp10 jt, kedua sisi Neraca (Aset vs Modal Akhir) sama-sama lebih rendah Rp10 jt.',
      },
    ],
    'UTBK.01.02': [
      {
        type: 'hitungan',
        cognitive: 'C6',
        stem: 'Suatu pasar kompetitif memiliki kurva permintaan Qd = 120 − P dan penawaran Qs = −30 + 2P. Pemerintah memberlakukan pajak spesifik Rp15 per unit.\n\nBerapakah besar kerugian efisiensi kesejahteraan masyarakat (Deadweight Loss / DWL) akibat pengenaan pajak tersebut?',
        opts: [
          'Rp75 (segitiga DWL dengan alas 10 unit dan tinggi Rp15)',
          'Rp150 (seluruh beban pajak dibagi dua tanpa pengurangan kuantitas)',
          'Rp600 (total penerimaan pajak negara dikurangi subsidi silang)',
          'Rp37,5 (setengah dari penurunan harga produsen)',
          'Rp0 karena seluruh penerimaan pajak dikembalikan kepada pemerintah',
        ],
        correctIndex: 0,
        formulaHint: 'DWL = 1/2 × ΔQ × t, di mana ΔQ = Q0 − Qt adalah kuantitas transaksi yang hilang akibat pajak t.',
        explanation: '1) Keseimbangan awal (Q0, P0): 120 − P = −30 + 2P → 3P = 150 → P0 = 50, Q0 = 70.\n2) Pajak t = 15 pada penawaran: Qs\' = −30 + 2(P − 15) = −60 + 2P.\n3) Ekuilibrium baru: 120 − P = −60 + 2P → 3P = 180 → Pt = 60, Qt = 120 − 60 = 60.\n4) Penurunan kuantitas perdagangan ΔQ = Q0 − Qt = 70 − 60 = 10 unit.\n5) Luas segitiga Deadweight Loss = 1/2 × ΔQ × t = 1/2 × 10 × 15 = 75.',
      },
    ],
    'UTBK.02.01': [
      {
        type: 'hitungan',
        cognitive: 'C6',
        stem: 'Dalam perekonomian tertutup tanpa sektor luar negeri diketahui fungsi konsumsi rumah tangga C = 150 + 0,75 Yd (dengan MPC = 0,75). Untuk menstimulasi perekonomian sekaligus menjaga disiplin anggaran berimbang (Balanced Budget), pemerintah menaikkan belanja negara (ΔG) sebesar +Rp40 triliun dan menaikkan pajak lump-sum (ΔTx) dalam jumlah yang sama persis +Rp40 triliun.\n\nBagaimana perubahan total Pendapatan Nasional keseimbangan (ΔY) setelah efek pengganda ganda tersebut bekerja?',
        opts: [
          'Pendapatan Nasional tetap NAIK sebesar +Rp40 triliun (Balanced Budget Multiplier = 1)',
          'Pendapatan Nasional tidak berubah (ΔY = Rp0 triliun) karena kenaikan belanja tertutupi penuh oleh kenaikan pajak',
          'Pendapatan Nasional naik sebesar +Rp160 triliun hanya mengikuti angka pengganda belanja pemerintah',
          'Pendapatan Nasional turun sebesar −Rp120 triliun akibat pengurangan pendapatan disposabel rumah tangga',
          'Pendapatan Nasional naik sebesar +Rp280 triliun akibat akumulasi konsumsi dan investasi',
        ],
        correctIndex: 0,
        formulaHint: 'k_G = 1 / (1 − MPC); k_Tx = −MPC / (1 − MPC). Multiplier Anggaran Berimbang = k_G + k_Tx = 1.',
        explanation: '1) Multiplier belanja pemerintah (k_G) = 1 / (1 − 0,75) = 4 → ΔY dari G = +4 × 40 = +Rp160 T.\n2) Multiplier pajak lump-sum (k_Tx) = −0,75 / (1 − 0,75) = −3 → ΔY dari Tx = −3 × 40 = −Rp120 T.\n3) Efek bersih ΔY = +160 − 120 = +Rp40 triliun!\nMengapa? Belanja G memutar 100% di injeksi awal, sedangkan sebagian pengurangan pajak masih diambil dari tabungan (MPS = 0,25).',
      },
    ],
    'UTBK.03.03': [
      {
        type: 'akuntansi',
        cognitive: 'C6',
        stem: 'Rekaman data Gudang Toko Elektronik "Cahaya" rusak terkena air hujan, sehingga hanya tersisa catatan parsial akhir periode berikut:\n• Penjualan bersih tahun berjalan: Rp360.000.000\n• Rasio margin laba kotor terhadap penjualan bersih ditetapkan konsisten 30%\n• Persediaan barang dagang akhir periode (hasil hitung fisik utuh): Rp48.000.000\n• Pembelian bersih selama tahun berjalan: Rp235.000.000\n\nDengan metode rekayasa balik akuntansi (reverse engineering), tentukan nilai Persediaan Barang Dagang AWAL periode!',
        opts: [
          'Rp65.000.000 (diperoleh dari HPP Rp252.000.000)',
          'Rp55.000.000 (diperoleh dari HPP Rp242.000.000)',
          'Rp75.000.000 (diperoleh dari HPP Rp262.000.000)',
          'Rp125.000.000 (sama dengan total penjualan dikurangi pembelian)',
          'Rp17.000.000 (selisih laba kotor dan persediaan akhir)',
        ],
        correctIndex: 0,
        formulaHint: 'Laba Kotor = 30% × Penjualan Bersih → HPP = Penjualan Bersih − Laba Kotor → Pers. Awal = HPP + Pers. Akhir − Pembelian Bersih.',
        explanation: '1) Laba kotor = 30% × Rp360.000.000 = Rp108.000.000.\n2) Karena Penjualan Bersih − HPP = Laba Kotor, maka HPP = 360.000.000 − 108.000.000 = Rp252.000.000.\n3) Substitusi rumus HPP = Pers. Awal + Pembelian Bersih − Pers. Akhir:\n   252.000.000 = Pers. Awal + 235.000.000 − 48.000.000\n   252.000.000 = Pers. Awal + 187.000.000 → Persediaan Awal = Rp65.000.000.',
      },
    ],
    'UTBK.03.04': [
      {
        type: 'sebab_akibat',
        cognitive: 'C5',
        stem: 'PERNYATAAN:\nDepresiasi mata uang Rupiah terhadap Dolar AS secara tajam cenderung menurunkan beban cicilan utang perusahaan dalam negeri yang seluruh pinjamannya berdenominasi Dolar AS namun pendapatannya 100% dalam Rupiah.\n\nSEBAB\nKetika kurs berubah dari Rp15.000/USD menjadi Rp16.500/USD, nilai konversi utang luar negeri dalam pembukuan Rupiah ikut membengkak meskipun nilai pokok Dolar AS tidak berubah.\n\nEvaluasilah hubungan pernyataan & alasan tersebut:',
        opts: [
          'Pernyataan BENAR, Alasan BENAR, keduanya menunjukkan hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan BENAR, tidak ada hubungan sebab-akibat',
          'Pernyataan BENAR, Alasan SALAH',
          'Pernyataan SALAH, Alasan BENAR',
          'Pernyataan dan Alasan keduanya SALAH',
        ],
        correctIndex: 3,
        formulaHint: 'Depresiasi mata uang lokal menaikkan beban utang valas (currency mismatch), tetapi menguntungkan eksportir berbiaya lokal.',
        explanation: '• PERNYATAAN SALAH: Depresiasi Rupiah justru MEMPERBERAT (bukan menurunkan) cicilan perusahaan yang berutang dalam USD sementara pendapatannya hanya Rupiah (terkena rugi selisih kurs / currency mismatch).\n• ALASAN BENAR: Kenaikan kurs dari Rp15.000 ke Rp16.500 per USD memaksa perusahaan menyiapkan 10% lebih banyak Rupiah untuk menebus jumlah USD yang sama.',
      },
    ],
    'UTBK.03.05': [
      {
        type: 'kompleks',
        cognitive: 'C5',
        stem: 'Dalam mengevaluasi integritas laporan keuangan perusahaan publik di akhir periode akuntansi, perhatikan 4 pernyataan berikut:\n(1) Kertas kerja (worksheet) merupakan bagian wajib yang harus diterbitkan secara terbuka kepada investor eksternal bersama Laporan Arus Kas.\n(2) Ayat Jurnal Penutup memindahkan saldo seluruh akun nominal (Pendapatan, Beban, Prive/Dividen) menjadi nol agar tidak terbawa ke periode berikutnya.\n(3) Kegagalan membuat Jurnal Penyesuaian atas Beban Gaji yang masih harus dibayar mengakibatkan beban periode berjalan terlalu rendah (understated) dan laba terlalu tinggi (overstated).\n(4) Jurnal Pembalik bersifat opsional untuk menghindari pencatatan ganda saat transaksi kas periode berikutnya terjadi pada akun akrual atau beban yang awalnya dicatat sebagai beban.\n\nPernyataan manakah yang benar?',
        opts: [
          '(2), (3), dan (4) saja yang benar',
          '(1), (2), dan (3) saja yang benar',
          '(1) dan (4) saja yang benar',
          '(2) dan (3) saja yang benar',
          'Semua pernyataan benar',
        ],
        correctIndex: 0,
        formulaHint: 'Worksheet = alat bantu internal akuntan (bukan laporan keuangan resmi). Penutup menolkan akun nominal; Pembalik opsional.',
        explanation: '• (1) SALAH: Kertas kerja (worksheet) adalah dokumen kerja internal penyusunan laporan keuangan, BUKAN laporan keuangan resmi untuk publik.\n• (2), (3), dan (4) BENAR sesuai standar siklus akuntansi penuh.',
      },
    ],
  };

  /* Memastikan soal 11.05.02 memiliki angka persis terverifikasi sebelum diekspor */
  CURATED_QUESTIONS['11.05.02'] = [
    {
      type: 'hitungan',
      cognitive: 'C4',
      stem: 'Bapak Dimas berstatus menikah dengan 2 tanggungan anak (K/2) dan memiliki penghasilan neto setahun sebesar Rp140.000.000. Diketahui PTKP WP pribadi Rp54.000.000, status kawin Rp4.500.000, dan setiap tanggungan Rp4.500.000. Tarif PPh Pasal 17 UU HPP: 5% s.d. Rp60 juta; 15% di atas Rp60 juta s.d. Rp250 juta.\n\nBerapakah total PPh Pasal 21 terutang Bapak Dimas untuk tahun pajak tersebut?',
      opts: [
        'Rp4.875.000',
        'Rp3.625.000',
        'Rp10.875.000',
        'Rp4.275.000',
        'Rp6.750.000',
      ],
      correctIndex: 0,
      formulaHint: 'PTKP (K/2) = 54 jt + 4,5 jt + 2(4,5 jt) = Rp67,5 jt. PKP = Penghasilan Neto − PTKP.',
      explanation: '1) Hitung PTKP K/2: Rp54.000.000 + Rp4.500.000 + (2 × Rp4.500.000) = Rp67.500.000.\n2) Hitung Penghasilan Kena Pajak (PKP): Rp140.000.000 − Rp67.500.000 = Rp72.500.000.\n3) Terapkan tarif progresif UU HPP atas PKP Rp72.500.000:\n   • Lapisan 1: 5% × Rp60.000.000 = Rp3.000.000\n   • Lapisan 2: 15% × (Rp72.500.000 − Rp60.000.000) = 15% × Rp12.500.000 = Rp1.875.000\n4) Total PPh 21 terutang setahun = Rp3.000.000 + Rp1.875.000 = Rp4.875.000.',
    },
  ];

  /* Tambahkan soal terkurasi unik untuk Bab-Bab inti lain (nol kalimat template!) */
  CURATED_QUESTIONS['10.01.03'] = [
    {
      type: 'kasus',
      cognitive: 'C4',
      stem: 'Sebuah pabrik baterai kendaraan listrik di Jawa Tengah tengah mempertimbangkan dua opsi ekspansi: (i) memproduksi sel baterai LFP khusus motor roda dua vs mobil penumpang dengan memanfaatkan nikel domestik, atau (ii) mengimpor lini robotik otomatis dari Jerman vs merekrut 600 teknisi SMK lokal.\n\nBerdasarkan konsep Masalah Pokok Ekonomi Modern, pilihan (i) dan (ii) secara berurutan memecahkan persoalan…',
      opts: [
        'What (jenis & komposisi barang yang diproduksi) dan How (pemilihan metode/teknik produksi padat modal vs padat karya)',
        'For Whom (segmen pasar penerima distribusi) dan What (kualitas bahan baku produksi)',
        'How (teknologi pengemasan) dan For Whom (kepemilikan badan usaha)',
        'Produksi, Distribusi, dan Konsumsi menurut aliran Ekonomi Klasik secara berurutan',
        'Keseimbangan produsen jangka panjang dan penentuan upah minimum regional',
      ],
      correctIndex: 0,
      formulaHint: 'Masalah Modern: What = apa & berapa banyak diproduksi; How = teknik padat karya/modal; For Whom = segmen sasaran distribusi.',
      explanation: 'Menentukan produk apa yang diproduksi (baterai motor vs mobil) merupakan keputusan WHAT, sedangkan memilih antara mesin robotik otomatis (padat modal) vs tenaga kerja lokal (padat karya) adalah keputusan HOW.',
    },
  ];

  CURATED_QUESTIONS['10.02.03'] = [
    {
      type: 'hitungan',
      cognitive: 'C5',
      stem: 'Kurva permintaan pasar suatu barang berbunyi P = 100 − 2Q dan kurva penawarannya P = 10 + Q (harga dalam ribu rupiah).\n\nPada titik keseimbangan pasar murni tanpa campur tangan harga pemerintah, hitunglah besarnya Surplus Konsumen (CS) dan Surplus Produsen (PS) dalam ekonomi kesejahteraan!',
      opts: [
        'Surplus Konsumen = Rp900.000 dan Surplus Produsen = Rp450.000',
        'Surplus Konsumen = Rp450.000 dan Surplus Produsen = Rp900.000',
        'Surplus Konsumen = Rp1.200.000 dan Surplus Produsen = Rp600.000',
        'Surplus Konsumen = Rp1.800.000 dan Surplus Produsen = Rp900.000',
        'Surplus Konsumen = Rp300.000 dan Surplus Produsen = Rp300.000',
      ],
      correctIndex: 0,
      formulaHint: 'CS = 1/2 × Q* × (Pmax_D − P*); PS = 1/2 × Q* × (P* − Pmin_S).',
      explanation: '1) Ekuilibrium: 100 − 2Q = 10 + Q → 3Q = 90 → Q* = 30 unit; P* = 10 + 30 = 40 (Rp40 ribu).\n2) Titik potong kurva D di sumbu P (saat Q = 0): Pmax = 100. Surplus Konsumen = 1/2 × 30 × (100 − 40) = 15 × 60 = 900 (Rp900.000).\n3) Titik potong kurva S di sumbu P (saat Q = 0): Pmin = 10. Surplus Produsen = 1/2 × 30 × (40 − 10) = 15 × 30 = 450 (Rp450.000).',
    },
  ];

  CURATED_QUESTIONS['10.04.05'] = [
    {
      type: 'hitungan',
      cognitive: 'C4',
      stem: 'Koperasi Simpan Pinjam "Maju Bersama" membukukan SHU bersih akhir tahun Rp60.000.000 dengan ketentuan AD/ART: Jasa Modal (Simpanan) = 25% dan Jasa Usaha (Anggota) = 30%. Diketahui total simpanan seluruh anggota adalah Rp200.000.000 dan total omzet pinjaman anggota Rp300.000.000. Anggota bernama Rini memiliki simpanan total Rp8.000.000 dan selama setahun berkontribusi transaksi pinjaman Rp15.000.000.\n\nBerapa total SHU yang diterima Rini?',
      opts: [
        'Rp1.500.000 (Jasa Modal Rp600.000 + Jasa Usaha Rp900.000)',
        'Rp1.200.000 (Jasa Modal Rp500.000 + Jasa Usaha Rp700.000)',
        'Rp1.800.000 (Jasa Modal Rp900.000 + Jasa Usaha Rp900.000)',
        'Rp900.000 (hanya dihitung dari porsi Jasa Usaha tanpa simpanan)',
        'Rp2.100.000 (ditambah dana cadangan koperasi 10%)',
      ],
      correctIndex: 0,
      formulaHint: 'SHU Anggota = (Simpanan Anggota/Total Simpanan × %JM × SHU) + (Transaksi Anggota/Total Omzet × %JU × SHU).',
      explanation: '1) Bagian SHU Jasa Modal total = 25% × 60.000.000 = Rp15.000.000.\n   Jasa Modal Rini = (8.000.000 / 200.000.000) × 15.000.000 = 0,04 × 15.000.000 = Rp600.000.\n2) Bagian SHU Jasa Usaha total = 30% × 60.000.000 = Rp18.000.000.\n   Jasa Usaha Rini = (15.000.000 / 300.000.000) × 18.000.000 = 0,05 × 18.000.000 = Rp900.000.\n3) Total SHU Rini = 600.000 + 900.000 = Rp1.500.000.',
    },
  ];

  CURATED_QUESTIONS['11.02.01'] = [
    {
      type: 'hitungan',
      cognitive: 'C4',
      stem: 'Berikut data keranjang 3 bahan pangan pokok Kota Bahari:\n• Beras: P2024 = Rp12.000 (Q2024 = 10 kg); P2025 = Rp15.000 (Q2025 = 8 kg)\n• Telur: P2024 = Rp25.000 (Q2024 = 4 kg); P2025 = Rp30.000 (Q2025 = 5 kg)\n• Minyak: P2024 = Rp14.000 (Q2024 = 5 L); P2025 = Rp16.000 (Q2025 = 5 L)\n\nDengan menggunakan metode Indeks Harga Laspeyres (IL) tahun dasar 2024, berapakah laju kenaikan indeks harga pangan kota tersebut pada tahun 2025?',
      opts: [
        '120,69 (mengindikasikan inflasi bahan pokok sebesar 20,69%)',
        '118,50 (mengindikasikan inflasi bahan pokok sebesar 18,50%)',
        '121,40 (mengindikasikan laju kenaikan indeks Paasche)',
        '115,25 (dihitung dengan metode agregatif tak tertimbang)',
        '125,00 (selisih rata-rata persentase kenaikan harga satuan)',
      ],
      correctIndex: 0,
      formulaHint: 'IL = (Σ Pn × Qo ÷ Σ Po × Qo) × 100. Gunakan kuantitas tahun dasar Qo untuk pembilang & penyebut.',
      explanation: '1) Hitung Σ(Po × Qo) = (12.000×10) + (25.000×4) + (14.000×5) = 120.000 + 100.000 + 70.000 = Rp290.000.\n2) Hitung Σ(Pn × Qo) = (15.000×10) + (30.000×4) + (16.000×5) = 150.000 + 120.000 + 80.000 = Rp350.000.\n3) IL = (350.000 ÷ 290.000) × 100 ≈ 120,69 → Inflasi pangan = 20,69%.',
    },
  ];

  CURATED_QUESTIONS['12.01.01'] = [
    {
      type: 'akuntansi',
      cognitive: 'C4',
      stem: 'Pada awal bulan, Aset Usaha Laundry Bersih berjumlah Rp95.000.000 dan Liabilitas (Utang Bank) Rp30.000.000. Selama bulan berjalan terjadi transaksi berurutan:\n(1) Pembelian mesin cuci tambahan Rp20.000.000 secara kredit penuh.\n(2) Diterima tunai pendapatan jasa Rp12.000.000 dan dicairkan penarikan pribadi pemilik (Prive) Rp3.000.000.\n(3) Dibayar beban listrik & deterjen tunai Rp2.500.000.\n\nBerapakah posisi akhir Aset, Liabilitas, dan Ekuitas dalam Persamaan Dasar Akuntansi (H = U + M)?',
      opts: [
        'Aset = Rp121.500.000; Liabilitas = Rp50.000.000; Ekuitas = Rp71.500.000',
        'Aset = Rp124.500.000; Liabilitas = Rp50.000.000; Ekuitas = Rp74.500.000',
        'Aset = Rp101.500.000; Liabilitas = Rp30.000.000; Ekuitas = Rp71.500.000',
        'Aset = Rp121.500.000; Liabilitas = Rp30.000.000; Ekuitas = Rp91.500.000',
        'Aset = Rp118.500.000; Liabilitas = Rp50.000.000; Ekuitas = Rp68.500.000',
      ],
      correctIndex: 0,
      formulaHint: 'Ekuitas Awal = H − U = 95 jt − 30 jt = Rp65 jt. Ekuitas Akhir = Modal Awal + Pendapatan − Beban − Prive.',
      explanation: '• Posisi awal: Aset 95 jt, Utang 30 jt, Modal 65 jt.\n• (1) Mesin kredit +20 jt → Aset (+20 jt), Utang (+20 jt).\n• (2) Jasa tunai +12 jt & Prive −3 jt → Aset (+12 − 3 = +9 jt), Modal (+12 − 3 = +9 jt).\n• (3) Beban tunai −2,5 jt → Aset (−2,5 jt), Modal (−2,5 jt).\n• Posisi Akhir: Aset = 95 + 20 + 9 − 2,5 = Rp121.500.000; Utang = 30 + 20 = Rp50.000.000; Modal = 65 + 9 − 2,5 = Rp71.500.000 (Cek: 121,5 = 50 + 71,5).',
    },
  ];

  CURATED_QUESTIONS['12.01.05'] = [
    {
      type: 'akuntansi',
      cognitive: 'C5',
      stem: 'Pada tanggal 1 Oktober 2026, Klinik Sehat membayar premi asuransi kebakaran gedung untuk masa 2 tahun sebesar Rp24.000.000 dan mencatatnya menggunakan pendekatan HARTA (Asuransi Dibayar di Muka di Debit).\n\nBagaimana Ayat Jurnal Penyesuaian (AJP) per 31 Desember 2026 yang wajib disusun agar laporan laba rugi akurat?',
      opts: [
        'Beban Asuransi (D) Rp3.000.000; Asuransi Dibayar di Muka (K) Rp3.000.000',
        'Asuransi Dibayar di Muka (D) Rp21.000.000; Beban Asuransi (K) Rp21.000.000',
        'Beban Asuransi (D) Rp21.000.000; Asuransi Dibayar di Muka (K) Rp21.000.000',
        'Asuransi Dibayar di Muka (D) Rp3.000.000; Beban Asuransi (K) Rp3.000.000',
        'Beban Asuransi (D) Rp12.000.000; Kas (K) Rp12.000.000',
      ],
      correctIndex: 0,
      formulaHint: 'Pendekatan Harta (awal dicatat Asuransi Dibayar di Muka) → AJP mencatat porsi yang SUDAH TERPAKAI hingga 31 Des ke Beban Asuransi (D).',
      explanation: '1) Premi bulanan = Rp24.000.000 ÷ 24 bulan = Rp1.000.000/bulan.\n2) Dari 1 Oktober s.d. 31 Desember 2026 terpakai tepat 3 bulan (Okt, Nov, Des) = 3 × Rp1.000.000 = Rp3.000.000.\n3) Karena awal dicatat sebagai Harta, maka bagian yang sudah menjadi beban dipindahkan: Beban Asuransi (D) Rp3.000.000 dan Asuransi Dibayar di Muka (K) Rp3.000.000 (menyisakan saldo Harta Rp21.000.000 di Neraca).',
    },
  ];

  CURATED_QUESTIONS['12.03.02'] = [
    {
      type: 'akuntansi',
      cognitive: 'C5',
      stem: 'Dua UMKM kuliner merilis neraca akhir tahun sebagai berikut:\n• Kedai A: Kas Rp30 jt, Piutang Rp20 jt, Persediaan Rp40 jt, Utang Usaha Rp45 jt, Laba Bersih Rp18 jt, Total Penjualan Rp120 jt.\n• Kedai B: Kas Rp15 jt, Piutang Rp25 jt, Persediaan Rp20 jt, Utang Usaha Rp50 jt, Laba Bersih Rp16 jt, Total Penjualan Rp80 jt.\n\nManakah evaluasi rasio keuangan likuiditas lancar (Current Ratio) dan margin laba bersih (Net Profit Margin) kedua UMKM tersebut yang akurat?',
      opts: [
        'Kedai A jauh lebih likuid (Current Ratio 200% vs 120%), sedangkan Kedai B memiliki margin laba bersih lebih efisien per rupiah penjualan (20% vs 15%)',
        'Kedai B memiliki rasio likuiditas lebih aman karena utang usahanya lebih besar dibanding modal kerjanya',
        'Kedai A kalah efisien dan kurang likuid karena persediaannya lebih besar daripada seluruh utang jangka pendek',
        'Net Profit Margin Kedai A adalah 20% karena nominal laba bersihnya Rp18 juta lebih tinggi',
        'Kedua kedai sama-sama tidak likuid karena kas tunainya kurang dari 100% kewajiban lancar',
      ],
      correctIndex: 0,
      formulaHint: 'Current Ratio = (Aset Lancar ÷ Utang Lancar) × 100%. NPM = (Laba Bersih ÷ Penjualan) × 100%.',
      explanation: '• Aset Lancar Kedai A = 30+20+40 = 90 jt → Current Ratio A = 90 / 45 = 200%; NPM A = (18 / 120) × 100% = 15%.\n• Aset Lancar Kedai B = 15+25+20 = 60 jt → Current Ratio B = 60 / 50 = 120%; NPM B = (16 / 80) × 100% = 20%.',
    },
  ];

  /* Soal HOTS terkurasi tambahan untuk bab-bab ekspansi (NOL kalimat template!) */
  CURATED_QUESTIONS['10.05.01'] = [
    {
      type: 'kasus',
      cognitive: 'C5',
      difficulty: 'menengah',
      stem: 'Saat lonjakan transaksi belanja digital akhir tahun, sistem kliring ritel nasional sempat melambat, sementara seorang pengusaha properti harus mentransfer pembayaran tanah senilai Rp750.000.000 agar akta jual-beli sah hari itu juga di hadapan notaris.\n\nKanal sistem pembayaran Bank Indonesia manakah yang wajib dipilih pengusaha tersebut, dan mengapa tidak menggunakan SKNBI?',
      opts: [
        'BI-RTGS (Real Time Gross Settlement) karena dirancang untuk transaksi bernilai besar (>Rp100 juta) yang diselesaikan seketika (real-time) per instruksi, sedangkan SKNBI berproses secara berkala (batch) dengan batas nominal',
        'BI-FAST karena tidak memiliki batas nominal transfer harian sama sekali hingga triliunan rupiah',
        'SKNBI karena memiliki biaya nol rupiah dan memproses dana bernilai di atas Rp500 juta secara instan dalam 1 detik',
        'QRIS Statis karena ditujukan khusus bagi transaksi pengalihan aset properti antarbank',
        'Cek mundur agar dana langsung masuk tanpa perlu verifikasi saldo bank penerbit',
      ],
      correctIndex: 0,
      formulaHint: 'BI-RTGS = nilai besar (>Rp100 jt) & urgent (real-time); BI-FAST = ritel real-time s.d. Rp250 jt; SKNBI = ritel terjadwal (batch).',
      explanation: 'Transfer Rp750 juta melampaui batas maksimal per transaksi BI-FAST (Rp250 juta) dan membutuhkan penyelesaian real-time segera (tidak menunggu jadwal settlement batch SKNBI). Oleh sebab itu BI-RTGS merupakan kanal resmi yang paling tepat.',
    },
  ];

  CURATED_QUESTIONS['10.07.02'] = [
    {
      type: 'hitungan',
      cognitive: 'C5',
      difficulty: 'menengah',
      stem: 'Bank Syariah Amanah membiayai usaha konveksi milik Riko menggunakan akad Mudharabah Muthlaqah senilai Rp100.000.000 (100% modal dari bank, Riko sebagai pengelola/mudharib) dengan nisbah bagi hasil 40% Bank : 60% Nasabah. Pada akhir tahun pertama, usaha mengalami kerugian operasional murni sebesar Rp15.000.000 akibat banjir bandang (bukan karena kelalaian atau kecurangan Riko).\n\nBagaimana aturan pembagian kerugian finansial yang sah menurut prinsip akad Mudharabah?',
      opts: [
        'Seluruh kerugian finansial Rp15.000.000 ditanggung oleh pemilik modal (Bank Syariah), sedangkan Riko menanggung kerugian tenaga, waktu, dan tidak memperoleh bagi hasil',
        'Kerugian dibagi sesuai nisbah bagi hasil: Bank menanggung Rp6.000.000 dan Riko wajib mengganti Rp9.000.000 tunai',
        'Riko wajib mengganti penuh 100% modal Rp100.000.000 ditambah bunga tetap 12% per tahun',
        'Kerugian dibagi sama rata 50:50 masing-masing Rp7.500.000 antara bank dan pengelola',
        'Modal bank langsung dialihkan menjadi utang riba berbunga majemuk pada tahun kedua',
      ],
      correctIndex: 0,
      formulaHint: 'Mudharabah: Laba dibagi sesuai nisbah; Kerugian finansial non-kelalaian ditanggung 100% shahibul maal (pemilik modal).',
      explanation: 'Dalam akad Mudharabah, apabila kerugian terjadi murni karena risiko bisnis/bencana (bukan kelalaian atau kecurangan mudharib), maka kerugian modal finansial ditanggung 100% oleh shahibul maal (Bank), sementara mudharib (Riko) merugi tenaga dan waktunya.',
    },
  ];

  CURATED_QUESTIONS['11.06.02'] = [
    {
      type: 'hitungan',
      cognitive: 'C5',
      difficulty: 'menengah',
      stem: 'Investor muda bernama Farhan membeli 25 lot saham PT Agro Makmur Tbk (1 lot = 100 lembar) di Pasar Sekunder BEI pada harga Rp1.600/lembar. Selama satu tahun memegang saham tersebut, ia menerima dividen tunai Rp120/lembar, lalu menjual seluruh kepemilikannya di harga Rp1.840/lembar.\n\nBerapakah total keuntungan bersih rupiah dan persentase total return investasi saham Farhan (abaikan pajak & fee broker)?',
      opts: [
        'Total keuntungan Rp900.000 (Capital Gain Rp600.000 + Dividen Rp300.000) dengan total return 22,5%',
        'Total keuntungan Rp600.000 (Capital Gain saja) dengan total return 15,0%',
        'Total keuntungan Rp300.000 (Dividen saja) dengan total return 7,5%',
        'Total keuntungan Rp1.200.000 dengan total return 30,0%',
        'Mengalami Capital Loss Rp600.000 karena harga beli di bawah Rp2.000',
      ],
      correctIndex: 0,
      formulaHint: 'Total Lembar = Lot × 100. Return (%) = ((Capital Gain + Dividen) ÷ Modal Beli) × 100%.',
      explanation: '1) Total lembar = 25 × 100 = 2.500 lembar. Modal beli = 2.500 × Rp1.600 = Rp4.000.000.\n2) Capital Gain = (1.840 − 1.600) × 2.500 = Rp600.000.\n3) Dividen = Rp120 × 2.500 = Rp300.000.\n4) Total keuntungan = Rp900.000 → Return = (900.000 ÷ 4.000.000) × 100% = 22,5%.',
    },
  ];

  CURATED_QUESTIONS['12.02.05'] = [
    {
      type: 'akuntansi',
      cognitive: 'C5',
      difficulty: 'ekstrem',
      stem: 'PD Prima mencatat mutasi persediaan kopi bubuk selama bulan Juli (sistem periodik):\n• 1 Juli (Persediaan Awal): 200 kg @ Rp40.000 = Rp8.000.000\n• 10 Juli (Pembelian): 300 kg @ Rp45.000 = Rp13.500.000\n• 22 Juli (Pembelian): 100 kg @ Rp50.000 = Rp5.000.000\nPada 31 Juli hasil hitung fisik menyisakan 150 kg kopi di gudang.\n\nHitunglah nilai Persediaan Akhir dan HPP bulan Juli menggunakan metode FIFO (First In First Out)!',
      opts: [
        'Persediaan Akhir = Rp7.250.000 dan HPP = Rp19.250.000',
        'Persediaan Akhir = Rp6.000.000 dan HPP = Rp20.500.000',
        'Persediaan Akhir = Rp6.625.000 dan HPP = Rp19.875.000',
        'Persediaan Akhir = Rp7.500.000 dan HPP = Rp19.000.000',
        'Persediaan Akhir = Rp5.000.000 dan HPP = Rp21.500.000',
      ],
      correctIndex: 0,
      formulaHint: 'FIFO: Barang yang masuk lebih awal terjual duluan, sehingga Persediaan Akhir diambil dari pembelian paling akhir (terbaru).',
      explanation: '1) Total BTUD = 200+300+100 = 600 kg senilai Rp8.000.000 + Rp13.500.000 + Rp5.000.000 = Rp26.500.000.\n2) Sisa 150 kg metode FIFO berasal dari pembelian terbaru:\n   • 100 kg (22 Juli) @ Rp50.000 = Rp5.000.000\n   • 50 kg (10 Juli) @ Rp45.000 = Rp2.250.000\n   Total Persediaan Akhir = Rp7.250.000.\n3) HPP = BTUD − Persediaan Akhir = Rp26.500.000 − Rp7.250.000 = Rp19.250.000.',
    },
  ];

  CURATED_QUESTIONS['12.04.01'] = [
    {
      type: 'akuntansi',
      cognitive: 'C6',
      difficulty: 'ekstrem',
      stem: 'Pada audit tutup buku 31 Desember 2026, auditor menemukan dua kelalaian yang belum dibuat AJP-nya pada Jasa Konsultan Nusantara:\n(1) Beban Gaji bulan Desember sebesar Rp9.000.000 belum dicatat dan baru dibayar 3 Januari 2027.\n(2) Pendapatan Sewa Diterima di Muka sebesar Rp12.000.000 untuk masa 1 tahun diterima 1 Juli 2026 (dicatat sebagai Utang Pendapatan) belum disesuaikan porsi yang telah menjadi hak 2026.\n\nBagaimana efek bersih gabungan kedua kelalaian tersebut terhadap Laba Bersih 2026 sebelum dikoreksi?',
      opts: [
        'Laba Bersih 2026 tercatat terlalu TINGGI (overstated) sebesar Rp3.000.000',
        'Laba Bersih 2026 tercatat terlalu RENDAH (understated) sebesar Rp3.000.000',
        'Laba Bersih 2026 tercatat terlalu TINGGI sebesar Rp15.000.000',
        'Laba Bersih 2026 tercatat terlalu RENDAH sebesar Rp9.000.000',
        'Kedua kelalaian saling meniadakan sehingga Laba Bersih sudah tepat',
      ],
      correctIndex: 0,
      formulaHint: 'Lupa catat Beban → Laba terlalu tinggi (+9 jt). Lupa akui Pendapatan 6 bulan (Jul–Des) → Laba terlalu rendah (−6 jt). Gabungan = +3 jt.',
      explanation: '• Kelalaian (1): Beban Gaji Rp9 jt tidak dicatat → Beban kurang Rp9 jt → Laba terlalu TINGGI (+Rp9 jt).\n• Kelalaian (2): Masa 1 Jul–31 Des = 6/12 × Rp12 jt = Rp6 jt seharusnya sudah diakui sebagai Pendapatan Sewa. Karena lupa disesuaikan → Pendapatan kurang Rp6 jt → Laba terlalu RENDAH (−Rp6 jt).\n• Dampak neto gabungan = +Rp9.000.000 − Rp6.000.000 = +Rp3.000.000 (Laba terlalu tinggi Rp3 juta).',
    },
  ];

  /* Indeks datar & helper lookup O(1) */
  const SUBCHAPTER_MAP = new Map();
  const CHAPTER_MAP = new Map();
  const PACKAGE_MAP = new Map();

  function inferDifficulty(item, subMeta) {
    if (item && DIFFICULTY_LEVELS[item.difficulty]) return item.difficulty;
    if (item && item.cognitive === 'C6') return 'ekstrem';
    if (subMeta && DIFFICULTY_LEVELS[subMeta.difficulty]) return subMeta.difficulty;
    if (item && item.cognitive === 'C5') return 'menengah';
    return 'standar';
  }

  HOTS_PACKAGES.forEach((pkg) => {
    let pkgSum = 0;
    pkg.chapters.forEach((ch) => {
      let chSum = 0;
      ch.packageCode = pkg.code;
      ch.grade = pkg.grade;
      ch.subchapters.forEach((sc) => {
        sc.packageCode = pkg.code;
        sc.chapterCode = ch.code;
        sc.chapterTitle = ch.title;
        sc.grade = pkg.grade;
        sc.difficulty = DIFFICULTY_LEVELS[sc.difficulty] ? sc.difficulty : (pkg.category === 'utbk' ? 'ekstrem' : sc.quant ? 'menengah' : 'standar');
        SUBCHAPTER_MAP.set(sc.code, sc);
        chSum += sc.questionCount;
      });
      ch.totalQuestions = chSum;
      CHAPTER_MAP.set(ch.code, ch);
      pkgSum += chSum;
    });
    pkg.computedTotal = pkgSum;
    PACKAGE_MAP.set(pkg.code, pkg);
  });

  function readLocalGeneratedItems() {
    try {
      const raw = JSON.parse(localStorage.getItem(QB_ITEMS_LS_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (e) {
      return {};
    }
  }

  function saveLocalGeneratedItem(key, item) {
    try {
      const bag = readLocalGeneratedItems();
      bag[key] = item;
      localStorage.setItem(QB_ITEMS_LS_KEY, JSON.stringify(bag));
    } catch (e) {}
  }

  const TYPE_ROTATION = ['kasus', 'hitungan', 'akuntansi', 'sebab_akibat', 'kompleks'];

  function desiredTypeFor(subMeta, qIndex) {
    if (subMeta && subMeta.accounting) {
      return ['akuntansi', 'hitungan', 'sebab_akibat', 'kompleks', 'kasus'][(qIndex - 1) % 5];
    }
    if (subMeta && subMeta.quant) {
      return ['hitungan', 'kasus', 'sebab_akibat', 'kompleks', 'hitungan'][(qIndex - 1) % 5];
    }
    return TYPE_ROTATION[(qIndex - 1) % 5];
  }

  function parseAiJsonSafe(text) {
    if (EK.ai && typeof EK.ai.cleanAndParseJson === 'function') {
      return EK.ai.cleanAndParseJson(text);
    }
    const clean = String(text || '').trim();
    const fenced = clean.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = (fenced ? fenced[1] : clean).trim();
    const firstBracket = body.indexOf('[');
    const firstBrace = body.indexOf('{');
    if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      const lastBracket = body.lastIndexOf(']');
      if (lastBracket > firstBracket) {
        try { return JSON.parse(body.slice(firstBracket, lastBracket + 1)); } catch (e) {}
      }
    }
    const lastBrace = body.lastIndexOf('}');
    if (firstBrace === -1 || lastBrace <= firstBrace) return null;
    try {
      return JSON.parse(body.slice(firstBrace, lastBrace + 1));
    } catch (e) {
      return null;
    }
  }

  function validateQuestionCandidate(rawObj, subMeta, idx) {
    const fallbackMeta = {
      type: desiredTypeFor(subMeta, idx),
      cognitive: subMeta && subMeta.difficulty === 'ekstrem' ? 'C6' : 'C4',
      difficulty: (subMeta && subMeta.difficulty) || 'menengah',
    };
    if (EK.ai && typeof EK.ai.validateHotsQuestionSchema === 'function') {
      const checked = EK.ai.validateHotsQuestionSchema(rawObj, fallbackMeta);
      if (!checked) return null;
      return {
        id: `${subMeta.code}#${idx}`,
        subchapterCode: subMeta.code,
        questionIndex: idx,
        ...checked,
      };
    }
    if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
    const stem = String(rawObj.stem ?? rawObj.pertanyaan ?? '').trim();
    const optsRaw = rawObj.opts ?? rawObj.opsi;
    const ci = Number(rawObj.correctIndex ?? rawObj.kunci);
    const exp = String(rawObj.explanation ?? rawObj.pembahasan ?? '').trim();
    if (stem.length < 24 || !Array.isArray(optsRaw) || optsRaw.length !== 5 || !Number.isInteger(ci) || ci < 0 || ci > 4 || exp.length < 15) {
      return null;
    }
    return {
      id: `${subMeta.code}#${idx}`,
      subchapterCode: subMeta.code,
      questionIndex: idx,
      type: QUESTION_TYPES[rawObj.type] ? rawObj.type : fallbackMeta.type,
      cognitive: ['C4', 'C5', 'C6'].includes(rawObj.cognitive) ? rawObj.cognitive : fallbackMeta.cognitive,
      difficulty: inferDifficulty(rawObj, subMeta),
      stem,
      opts: optsRaw.map((o) => String(o).replace(/^[A-E][.)]\s+/i, '').trim()),
      correctIndex: ci,
      formulaHint: String(rawObj.formulaHint ?? rawObj.rumus ?? '').trim(),
      explanation: exp,
    };
  }

  function buildParametricItem(subchapterCode, questionIndex, subMeta) {
    const idx = Math.max(1, Number(questionIndex) || 1);
    const meta = subMeta || SUBCHAPTER_MAP.get(subchapterCode) || {
      code: subchapterCode,
      title: 'Analisis Ekonomi SMA',
      packageCode: 'EKO-X01',
      chapterCode: '10.01',
      grade: 11,
      difficulty: 'menengah',
    };
    const eng = EK.data && EK.data.hotsParametricEngine;
    if (eng && typeof eng.generateParametricHotsQuestion === 'function') {
      const generated = eng.generateParametricHotsQuestion(subchapterCode, idx, meta);
      return {
        ...generated,
        id: `${subchapterCode}#${idx}`,
        subchapterCode,
        questionIndex: idx,
        difficulty: inferDifficulty(generated, meta),
      };
    }
    /* Fallback pengaman terakhir jika modul parametrik belum terpasang */
    const curatedList = CURATED_QUESTIONS[subchapterCode] || Object.values(CURATED_QUESTIONS)[0] || [];
    const base = curatedList[(idx - 1) % Math.max(1, curatedList.length)];
    return {
      id: `${subchapterCode}#${idx}`,
      subchapterCode,
      questionIndex: idx,
      ...base,
      difficulty: inferDifficulty(base, meta),
    };
  }

  /**
   * Dual-Layer Instant Lookup (0ms, 100% sinkron, anti-blank, anti-error, online & offline):
   * 1) Bank Soal Kurasi (`CURATED_QUESTIONS`)
   * 2) Cache Lokal (`localStorage`) hasil pengayaan cloud/AI
   * 3) Parametric Economic & Accounting HOTS Engine (`generateParametricHotsQuestion`)
   */
  function getInstantQuestion(subchapterCode, questionIndex) {
    const idx = Math.max(1, Number(questionIndex) || 1);
    const itemId = `${subchapterCode}#${idx}`;
    const subMeta = SUBCHAPTER_MAP.get(subchapterCode) || {
      code: subchapterCode,
      title: 'Analisis Ekonomi SMA',
      packageCode: 'EKO-X01',
      chapterCode: '10.01',
      grade: 11,
      difficulty: 'menengah',
    };

    const curatedArr = CURATED_QUESTIONS[subchapterCode] || [];
    if (curatedArr[idx - 1]) {
      const base = curatedArr[idx - 1];
      return {
        id: itemId,
        subchapterCode,
        questionIndex: idx,
        ...base,
        difficulty: inferDifficulty(base, subMeta),
        _source: 'curated',
      };
    }

    const localBag = readLocalGeneratedItems();
    if (localBag[itemId] && Array.isArray(localBag[itemId].opts) && localBag[itemId].opts.length === 5) {
      return {
        ...localBag[itemId],
        difficulty: inferDifficulty(localBag[itemId], subMeta),
        _source: 'local_cache',
      };
    }

    return {
      ...buildParametricItem(subchapterCode, idx, subMeta),
      _source: 'parametric_hots',
    };
  }

  /**
   * Silent Background Loader & Enhancement (tidak pernah memblokir atau memunculkan error UI):
   * 1) Muat soal sub-bab dari database cloud `question_bank_items` ke cache lokal.
   * 2) Pengayaan AI latar belakang berbatas timeout ketat <= 4 detik + validasi skema JSON.
   */
  async function ensureSubchapterBatch(subchapterCode, startIndex = 1, batchSize = 10) {
    const subMeta = SUBCHAPTER_MAP.get(subchapterCode);
    if (!subMeta) return { ok: true, loaded: 0, generated: 0 };

    const loaded = [];
    if (EK.db && EK.db.questionBank && typeof EK.db.questionBank.getSubchapterItems === 'function') {
      try {
        const cloudRows = await Promise.race([
          EK.db.questionBank.getSubchapterItems(subchapterCode),
          new Promise((res) => setTimeout(() => res([]), 3500)),
        ]);
        (cloudRows || []).forEach((r) => {
          const idx = Number(r && r.question_index) || 1;
          const valid = validateQuestionCandidate({
            type: r && r.question_type,
            cognitive: r && r.cognitive_level,
            difficulty: r && r.difficulty,
            stem: r && r.stem,
            opts: r && r.options_json,
            correctIndex: r && r.correct_index,
            formulaHint: r && r.formula_hint,
            explanation: r && r.explanation,
          }, subMeta, idx);
          if (valid) {
            saveLocalGeneratedItem(valid.id, valid);
            loaded.push(valid);
          }
        });
      } catch (e) {}
    }

    const maxIdx = Math.min(subMeta.questionCount, Math.max(1, startIndex) + Math.max(1, Math.min(10, batchSize)) - 1);
    const curatedArr = CURATED_QUESTIONS[subchapterCode] || [];
    const localBag = readLocalGeneratedItems();
    const missing = [];
    for (let i = Math.max(1, startIndex); i <= maxIdx; i++) {
      if (curatedArr[i - 1]) continue;
      const key = `${subchapterCode}#${i}`;
      if (localBag[key] && Array.isArray(localBag[key].opts) && localBag[key].opts.length === 5) continue;
      missing.push(i);
    }

    if (!missing.length || !EK.ai || typeof EK.ai.generateStructuredJson !== 'function') {
      return { ok: true, loaded: loaded.length, generated: 0 };
    }

    const targetDiff = subMeta.difficulty || 'menengah';
    const sysPrompt = `Kamu adalah tim penulis soal Olimpiade Ekonomi & UTBK-SNBT Indonesia level HOTS (C4/C5/C6) untuk EkoPuncak.
ATURAN MUTLAK:
1. Keluarkan HANYA JSON Array valid berisi tepat ${Math.min(5, missing.length)} objek soal tanpa markdown tambahan.
2. Setiap soal WAJIB memiliki skenario kasus, angka perhitungan, tabel, kurva, atau jurnal akuntansi BERBEDA — DILARANG memakai kalimat template berulang.
3. Setiap soal wajib memiliki 5 opsi jawaban ("opts") tanpa prefix "A.", "correctIndex" 0..4, "formulaHint", dan "explanation" langkah demi langkah.`;

    const batchSlice = missing.slice(0, 5);
    const userPrompt = `Susun batch ${batchSlice.length} soal HOTS unik untuk Ekonomi Kelas ${subMeta.grade}:
- Kode Sub-Bab: (${subchapterCode}) — ${subMeta.title}
- Level Kesulitan: ${DIFFICULTY_LEVELS[targetDiff]?.label || 'HOTS Menengah'}
- Nomor soal: ${batchSlice.join(', ')}
- Format JSON Array: [{"questionIndex": ${batchSlice[0]}, "type":"kasus|hitungan|akuntansi|sebab_akibat|kompleks", "cognitive":"C4|C5|C6", "difficulty":"${targetDiff}", "stem":"...", "opts":["...","...","...","...","..."], "correctIndex":0, "formulaHint":"...", "explanation":"..."}]`;

    try {
      const arr = await EK.ai.generateStructuredJson(userPrompt, sysPrompt, { timeoutMs: 3800, maxTokens: 1800 });
      if (Array.isArray(arr) && arr.length) {
        const dbRows = [];
        let genCount = 0;
        arr.forEach((p, pos) => {
          const idx = batchSlice[pos];
          if (!idx) return;
          const clean = validateQuestionCandidate(p, subMeta, idx);
          if (!clean) return;
          saveLocalGeneratedItem(clean.id, clean);
          loaded.push(clean);
          genCount++;
          dbRows.push({
            id: clean.id,
            package_code: subMeta.packageCode,
            chapter_code: subMeta.chapterCode,
            subchapter_code: subchapterCode,
            question_index: idx,
            question_type: clean.type,
            cognitive_level: clean.cognitive,
            difficulty: clean.difficulty,
            stem: clean.stem,
            options_json: clean.opts,
            correct_index: clean.correctIndex,
            explanation: clean.explanation,
            formula_hint: clean.formulaHint,
            source: 'ai_enriched',
          });
        });
        if (dbRows.length && EK.db && EK.db.questionBank && typeof EK.db.questionBank.saveGeneratedBatch === 'function') {
          EK.db.questionBank.saveGeneratedBatch(dbRows).catch(() => {});
        }
        return { ok: true, loaded: loaded.length, generated: genCount };
      }
    } catch (e) {}

    return { ok: true, loaded: loaded.length, generated: 0 };
  }

  /**
   * Async resolver dengan Silent Fallback mutlak:
   * Tidak pernah mengembalikan error atau layar gagal muat!
   * Urutan: Curated -> Local Cache -> Cloud Cache -> Silent AI (<= 4s) -> Parametric Dual-Layer Engine.
   */
  async function fetchOrGenerateQuestion(subchapterCode, questionIndex) {
    const idx = Math.max(1, Number(questionIndex) || 1);
    const itemId = `${subchapterCode}#${idx}`;
    const subMeta = SUBCHAPTER_MAP.get(subchapterCode) || {
      code: subchapterCode,
      title: 'Analisis Ekonomi SMA',
      packageCode: 'EKO-X01',
      chapterCode: '10.01',
      grade: 11,
      difficulty: 'menengah',
    };

    /* 1. Curated pool */
    const curatedArr = CURATED_QUESTIONS[subchapterCode] || [];
    if (curatedArr[idx - 1]) {
      const base = curatedArr[idx - 1];
      return {
        ok: true,
        source: 'curated',
        item: {
          id: itemId,
          subchapterCode,
          questionIndex: idx,
          ...base,
          difficulty: inferDifficulty(base, subMeta),
        },
      };
    }

    /* 2. Local cache */
    const localBag = readLocalGeneratedItems();
    if (localBag[itemId] && Array.isArray(localBag[itemId].opts) && localBag[itemId].opts.length === 5) {
      return {
        ok: true,
        source: 'local_cache',
        item: { ...localBag[itemId], difficulty: inferDifficulty(localBag[itemId], subMeta) },
      };
    }

    /* 3. Cloud table `question_bank_items` (fast timeout 3s) */
    if (EK.db && EK.db.questionBank && typeof EK.db.questionBank.getItem === 'function') {
      try {
        const cloudRow = await Promise.race([
          EK.db.questionBank.getItem(subchapterCode, idx),
          new Promise((res) => setTimeout(() => res(null), 3000)),
        ]);
        if (cloudRow) {
          const normalized = validateQuestionCandidate({
            type: cloudRow.question_type,
            cognitive: cloudRow.cognitive_level,
            difficulty: cloudRow.difficulty,
            stem: cloudRow.stem,
            opts: cloudRow.options_json,
            correctIndex: cloudRow.correct_index,
            explanation: cloudRow.explanation,
            formulaHint: cloudRow.formula_hint,
          }, subMeta, idx);
          if (normalized) {
            saveLocalGeneratedItem(itemId, normalized);
            return { ok: true, source: 'cloud_cache', item: normalized };
          }
        }
      } catch (e) {}
    }

    /* 4. Silent AI Enhancement (timeout <= 4s, bersihkan markdown fence & validasi skema ketat) */
    if (EK.ai && (typeof EK.ai.generateStructuredJson === 'function' || typeof EK.ai.callRealAI === 'function')) {
      const qType = desiredTypeFor(subMeta, idx);
      const targetDiff = subMeta.difficulty || 'menengah';
      const typeGuidanceMap = {
        kasus: 'Studi Kasus & Wacana Ekonomi Kontekstual nyata (beri angka/fenomena ekonomi spesifik dan analisis dampak berantainya).',
        hitungan: 'Hitungan Kuantitatif / Analisis Tabel / Fungsi Kurva ekonomi dengan angka bulat/desimal bersih yang akurat.',
        akuntansi: 'Kasus Siklus Akuntansi Perusahaan Jasa/Dagang lengkap dengan angka transaksi, penyesuaian, atau jurnal yang akurat.',
        sebab_akibat: 'Soal Sebab-Akibat standar UTBK/SNBT: tulis PERNYATAAN, kata SEBAB, dan ALASAN, lalu 5 opsi evaluasi hubungan sebab-akibat A–E standar.',
        kompleks: 'Soal Multi-Pernyataan (1), (2), (3), (4) berstandar UTBK-SNBT dengan 5 kombinasi opsi pilihan A–E.',
      };

      const sysPrompt = `Kamu adalah penulis soal Olimpiade Ekonomi & UTBK-SNBT Indonesia level HOTS (C4/C5/C6) untuk platform EkoPuncak.
ATURAN KETAT:
1. Keluarkan HANYA objek JSON valid tanpa teks pengantar/penutup.
2. Soal WAJIB 100% akurat matematis dan sesuai kurikulum Ekonomi SMA Indonesia.
3. JANGAN pernah membuat kalimat template generik. Berikan skenario kasus/data numerik/siklus akuntansi nyata.
4. Opsi jawaban ("opts") tepat 5 string (A–E) tanpa prefix "A.", dan sertakan pembahasan langkah demi langkah ("explanation").`;

      const userPrompt = `Susun 1 soal HOTS unik Nomor #${idx} Ekonomi Kelas ${subMeta.grade}:
- Kode Sub-Bab: (${subchapterCode}) — ${subMeta.title}
- Level Kesulitan: ${DIFFICULTY_LEVELS[targetDiff]?.label || 'HOTS Menengah'}
- Tipe Soal Wajib: ${typeGuidanceMap[qType]}

Format JSON wajib:
{
  "type": "${qType}",
  "cognitive": "C4" | "C5" | "C6",
  "difficulty": "${targetDiff}",
  "stem": "naskah soal lengkap",
  "opts": ["pilihan A", "pilihan B", "pilihan C", "pilihan D", "pilihan E"],
  "correctIndex": 0,
  "formulaHint": "rumus/prinsip kunci singkat",
  "explanation": "pembahasan langkah demi langkah dan alasan opsi lain salah"
}`;

      try {
        const parsed = typeof EK.ai.generateStructuredJson === 'function'
          ? await EK.ai.generateStructuredJson(userPrompt, sysPrompt, { timeoutMs: 3800, maxTokens: 1100 })
          : parseAiJsonSafe(await EK.ai.callRealAI([{ role: 'user', text: userPrompt }], sysPrompt, { timeoutMs: 3800 }));

        const cleanItem = validateQuestionCandidate(parsed, subMeta, idx);
        if (cleanItem) {
          saveLocalGeneratedItem(itemId, cleanItem);
          if (EK.db && EK.db.questionBank && typeof EK.db.questionBank.saveGeneratedItem === 'function') {
            EK.db.questionBank.saveGeneratedItem({
              id: itemId,
              package_code: subMeta.packageCode,
              chapter_code: subMeta.chapterCode,
              subchapter_code: subchapterCode,
              question_index: idx,
              question_type: cleanItem.type,
              cognitive_level: cleanItem.cognitive,
              difficulty: cleanItem.difficulty,
              stem: cleanItem.stem,
              options_json: cleanItem.opts,
              correct_index: cleanItem.correctIndex,
              explanation: cleanItem.explanation,
              formula_hint: cleanItem.formulaHint,
              source: 'ai_enriched',
            }).catch(() => {});
          }
          return { ok: true, source: 'ai_enriched', item: cleanItem };
        }
      } catch (e) { /* silent fallback */ }
    }

    /* 5. Silent Instant Fallback -> Dual-Layer Parametric Economic & Accounting HOTS Engine */
    const parametricItem = buildParametricItem(subchapterCode, idx, subMeta);
    return {
      ok: true,
      source: 'parametric_hots',
      item: parametricItem,
    };
  }

  function getReadyIndices(subchapterCode) {
    const ready = new Set();
    const sm = SUBCHAPTER_MAP.get(subchapterCode);
    const total = sm ? sm.questionCount : 20;
    for (let i = 1; i <= total; i++) ready.add(i);
    return ready;
  }

  function getPackagesByGrade(grade) {
    const g = Number(grade) || 10;
    return HOTS_PACKAGES.filter((p) => Number(p.grade) === g);
  }

  function getCuratedPoolByGrade(grade) {
    const g = Number(grade) || 10;
    const items = [];
    Object.entries(CURATED_QUESTIONS).forEach(([subCode, list]) => {
      const sm = SUBCHAPTER_MAP.get(subCode);
      if (sm && Number(sm.grade) === g) {
        (list || []).forEach((q, idx) => {
          items.push({
            id: `${subCode}#${idx + 1}`,
            subchapterCode: subCode,
            subchapterTitle: sm.title,
            questionIndex: idx + 1,
            ...q,
            difficulty: inferDifficulty(q, sm),
          });
        });
      }
    });
    return items;
  }

  function getLocalizedQuestion(qObj, langCode) {
    if (EK.i18n && typeof EK.i18n.getLocalizedQuestion === 'function') {
      return EK.i18n.getLocalizedQuestion(qObj, langCode);
    }
    return qObj;
  }

  EK.data.hotsBank = {
    PACKAGES: HOTS_PACKAGES,
    QUESTION_TYPES,
    DIFFICULTY_LEVELS,
    FILTER_OPTIONS,
    CURATED_QUESTIONS,
    SUBCHAPTER_MAP,
    CHAPTER_MAP,
    PACKAGE_MAP,
    TOTAL_ALL_QUESTIONS: HOTS_PACKAGES.reduce((s, p) => s + p.totalQuestions, 0),
    getInstantQuestion,
    getLocalizedQuestion,
    generateParametricHotsQuestion: (subCode, idx) => buildParametricItem(subCode, idx),
    fetchOrGenerateQuestion,
    ensureSubchapterBatch,
    getReadyIndices,
    desiredTypeFor,
    getPackagesByGrade,
    getCuratedPoolByGrade,
    inferDifficulty,
  };
})();
