/* =========================================================
   Naik Gunung — 31 Pos Pendakian Berjenjang per Kelas (100% Grade-Locked)
   - Kelas 10 (Fase E): 12 Pos (Basecamp – Pos 12) · Gunung Mikroekonomi & Kelembagaan
   - Kelas 11 (Fase F1): 10 Pos (Pos 13 – Pos 22) · Gunung Makroekonomi, Kebijakan & Pasar Modal
   - Kelas 12 (Fase F2): 9 Pos  (Pos 23 – Puncak 31) · Gunung Akuntansi, Ekonomi Digital & UTBK
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.data = EK.data || {};

(function () {
  const EK = window.EK;

  EK.data.trails = [
    {
      id: 'mikro',
      kelas: 10,
      phase: 'Fase E',
      posRange: 'Basecamp – Pos 12',
      maxPos: 12,
      mapHeight: 1180,
      tint: 'g10',
      name: 'Gunung Fase E (12 Pos)',
      full: 'Gunung Mikroekonomi & Kelembagaan · Kelas 10 (Fase E: 12 Pos)',
      icon: 'chart-line',
      color: '#0EA5E9',
      dark: '#0284C7',
      soft: '#E0F2FE',
      peakName: 'Puncak Fase E · Pos 12 Ekonomi Syariah',
      layout: [
        [300, 1110], // 0: Basecamp
        [155, 1025], // 1: Pos 1
        [445, 940],  // 2: Pos 2
        [165, 855],  // 3: Pos 3
        [435, 770],  // 4: Pos 4
        [165, 685],  // 5: Pos 5
        [435, 600],  // 6: Pos 6
        [175, 515],  // 7: Pos 7
        [425, 430],  // 8: Pos 8
        [185, 345],  // 9: Pos 9
        [415, 260],  // 10: Pos 10
        [205, 175],  // 11: Pos 11
        [300, 88],   // 12: Pos 12 (Puncak Fase E)
      ],
      nodes: [
        { label: 'Basecamp Fase E', posOrder: 0, topic: 'Gerbang Pendakian Kelas 10 (Bab 1–12)', alt: 1200 },
        { label: 'Pos 1', posOrder: 1, topic: 'Bab 1: Konsep Dasar Ilmu Ekonomi', chapter: 'k10-1', alt: 1350, diff: 'Dasar', code: 'POS-01' },
        { label: 'Pos 2', posOrder: 2, topic: 'Bab 2: Masalah Pokok & Sistem Ekonomi', chapter: 'k10-2', alt: 1550, diff: 'Dasar', code: 'POS-02' },
        { label: 'Pos 3', posOrder: 3, topic: 'Bab 3: Perilaku Konsumen & Produsen', chapter: 'k10-3', alt: 1750, diff: 'Sedang', code: 'POS-03' },
        { label: 'Pos 4', posOrder: 4, topic: 'Bab 4: Pelaku Ekonomi & Circular Flow', chapter: 'k10-4', alt: 1950, diff: 'Sedang', code: 'POS-04' },
        { label: 'Pos 5', posOrder: 5, topic: 'Bab 5: Permintaan, Penawaran & Elastisitas', chapter: 'k10-5', alt: 2150, diff: 'Menantang', code: 'POS-05' },
        { label: 'Pos 6', posOrder: 6, topic: 'Bab 6: Struktur & Bentuk Pasar', chapter: 'k10-6', alt: 2350, diff: 'Sedang', code: 'POS-06' },
        { label: 'Pos 7', posOrder: 7, topic: 'Bab 7: Lembaga Jasa Keuangan (OJK & BEI)', chapter: 'k10-7', alt: 2550, diff: 'Sedang', code: 'POS-07' },
        { label: 'Pos 8', posOrder: 8, topic: 'Bab 8: Bank Sentral & Sistem Pembayaran', chapter: 'k10-8', alt: 2750, diff: 'Sedang', code: 'POS-08' },
        { label: 'Pos 9', posOrder: 9, topic: 'Bab 9: Badan Usaha (BUMN, BUMD, BUMS)', chapter: 'k10-9', alt: 2950, diff: 'Sedang', code: 'POS-09' },
        { label: 'Pos 10', posOrder: 10, topic: 'Bab 10: Perkoperasian & Hitungan SHU', chapter: 'k10-10', alt: 3150, diff: 'Menantang', code: 'POS-10' },
        { label: 'Pos 11', posOrder: 11, topic: 'Bab 11: Konsep Manajemen (POAC & 6M)', chapter: 'k10-11', alt: 3400, diff: 'Sedang', code: 'POS-11' },
        { label: 'Pos 12 (Puncak Fase E)', posOrder: 12, topic: 'Bab 12: Ekonomi Syariah & Akad Muamalah', chapter: 'k10-12', alt: 3676, diff: 'HOTS Fase E', code: 'POS-12' },
      ],
    },
    {
      id: 'makro',
      kelas: 11,
      phase: 'Fase F1',
      posRange: 'Pos 13 – Pos 22',
      maxPos: 10,
      mapHeight: 1060,
      tint: 'g11',
      name: 'Gunung Fase F1 (10 Pos)',
      full: 'Gunung Makroekonomi & Pasar Global · Kelas 11 (Fase F1: 10 Pos)',
      icon: 'landmark',
      color: '#6366F1',
      dark: '#4F46E5',
      soft: '#E0E7FF',
      peakName: 'Puncak Fase F1 · Pos 22 Pasar Modal & Kerja Sama Global',
      /* 11 Titik (Basecamp + 10 Pos: Pos 13..22) pada kanvas 600 × 1060 */
      layout: [
        [300, 990], // 0: Basecamp Fase F1
        [430, 900], // 1: Pos 13
        [170, 810], // 2: Pos 14
        [430, 720], // 3: Pos 15
        [170, 630], // 4: Pos 16
        [425, 540], // 5: Pos 17
        [175, 450], // 6: Pos 18
        [420, 360], // 7: Pos 19
        [185, 270], // 8: Pos 20
        [410, 180], // 9: Pos 21
        [300, 90],  // 10: Pos 22 (Puncak Fase F1)
      ],
      nodes: [
        { label: 'Basecamp Fase F1', posOrder: 0, topic: 'Gerbang Pendakian Kelas 11 (Bab 1–10)', alt: 1300 },
        { label: 'Pos 13', posOrder: 13, topic: 'Bab 1: Pendapatan Nasional & Kesenjangan', chapter: 'k11-1', alt: 1500, diff: 'Sedang', code: 'POS-13' },
        { label: 'Pos 14', posOrder: 14, topic: 'Bab 2: Pertumbuhan & Pembangunan Ekonomi', chapter: 'k11-2', alt: 1750, diff: 'Sedang', code: 'POS-14' },
        { label: 'Pos 15', posOrder: 15, topic: 'Bab 3: Ketenagakerjaan, Upah & Pengangguran', chapter: 'k11-3', alt: 2000, diff: 'Sedang', code: 'POS-15' },
        { label: 'Pos 16', posOrder: 16, topic: 'Bab 4: Teori Uang, Indeks Harga & Inflasi', chapter: 'k11-4', alt: 2250, diff: 'Menantang', code: 'POS-16' },
        { label: 'Pos 17', posOrder: 17, topic: 'Bab 5: Kebijakan Moneter & Fiskal', chapter: 'k11-5', alt: 2500, diff: 'Menantang', code: 'POS-17' },
        { label: 'Pos 18', posOrder: 18, topic: 'Bab 6: APBN & APBD', chapter: 'k11-6', alt: 2750, diff: 'Sedang', code: 'POS-18' },
        { label: 'Pos 19', posOrder: 19, topic: 'Bab 7: Perpajakan di Indonesia (PPh, PPN, PBB)', chapter: 'k11-7', alt: 3000, diff: 'Menantang', code: 'POS-19' },
        { label: 'Pos 20', posOrder: 20, topic: 'Bab 8: Perdagangan Internasional & Proteksi', chapter: 'k11-8', alt: 3250, diff: 'Menantang', code: 'POS-20' },
        { label: 'Pos 21', posOrder: 21, topic: 'Bab 9: Neraca Pembayaran, Kurs Valas & Devisa', chapter: 'k11-9', alt: 3500, diff: 'Menantang', code: 'POS-21' },
        { label: 'Pos 22 (Puncak Fase F1)', posOrder: 22, topic: 'Bab 10: Pasar Modal, Investasi & Kerja Sama Global', chapter: 'k11-10', alt: 3726, diff: 'HOTS Fase F1', code: 'POS-22' },
      ],
    },
    {
      id: 'akuntansi',
      kelas: 12,
      phase: 'Fase F2',
      posRange: 'Pos 23 – Puncak 31',
      maxPos: 9,
      mapHeight: 980,
      tint: 'g12',
      name: 'Gunung Fase F2 (9 Pos)',
      full: 'Gunung Akuntansi, Fintech & UTBK · Kelas 12 (Fase F2: 9 Pos)',
      icon: 'notebook-pen',
      color: '#10B981',
      dark: '#059669',
      soft: '#D1FAE5',
      peakName: 'Puncak 31 · Master Akuntansi & Ekonomi Digital',
      /* 10 Titik (Basecamp + 9 Pos: Pos 23..Puncak 31) pada kanvas 600 × 980 */
      layout: [
        [300, 910], // 0: Basecamp Fase F2
        [170, 820], // 1: Pos 23
        [430, 730], // 2: Pos 24
        [170, 640], // 3: Pos 25
        [430, 550], // 4: Pos 26
        [175, 460], // 5: Pos 27
        [425, 370], // 6: Pos 28
        [185, 280], // 7: Pos 29
        [410, 185], // 8: Pos 30
        [300, 92],  // 9: Puncak 31
      ],
      nodes: [
        { label: 'Basecamp Fase F2', posOrder: 0, topic: 'Gerbang Pendakian Kelas 12 (Bab 1–9)', alt: 1400 },
        { label: 'Pos 23', posOrder: 23, topic: 'Bab 1: Akuntansi sebagai Sistem Informasi', chapter: 'k12-1', alt: 1700, diff: 'Dasar', code: 'POS-23' },
        { label: 'Pos 24', posOrder: 24, topic: 'Bab 2: Persamaan Dasar Akuntansi (PDA)', chapter: 'k12-2', alt: 1960, diff: 'Dasar', code: 'POS-24' },
        { label: 'Pos 25', posOrder: 25, topic: 'Bab 3: Jurnal Umum, Buku Besar & Neraca Saldo Jasa', chapter: 'k12-3', alt: 2220, diff: 'Sedang', code: 'POS-25' },
        { label: 'Pos 26', posOrder: 26, topic: 'Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Jasa', chapter: 'k12-4', alt: 2480, diff: 'Menantang', code: 'POS-26' },
        { label: 'Pos 27', posOrder: 27, topic: 'Bab 5: Laporan Keuangan, Penutup & Pembalik Jasa', chapter: 'k12-5', alt: 2740, diff: 'Menantang', code: 'POS-27' },
        { label: 'Pos 28', posOrder: 28, topic: 'Bab 6: 5 Jurnal Khusus & Buku Pembantu Dagang', chapter: 'k12-6', alt: 3000, diff: 'Menantang', code: 'POS-28' },
        { label: 'Pos 29', posOrder: 29, topic: 'Bab 7: HPP & Penilaian Persediaan Dagang', chapter: 'k12-7', alt: 3270, diff: 'Menantang', code: 'POS-29' },
        { label: 'Pos 30', posOrder: 30, topic: 'Bab 8: Kertas Kerja, Laba Rugi & Penutup Dagang', chapter: 'k12-8', alt: 3540, diff: 'HOTS', code: 'POS-30' },
        { label: 'Puncak 31', posOrder: 31, topic: 'Bab 9: Ekonomi Digital, Fintech & Sintesis UTBK', chapter: 'k12-9', alt: 3805, diff: 'PUNCAK TERTINGGI', code: 'PUNCAK-31' },
      ],
    },
  ];

  const EXTRA_HOTS_BY_CHAPTER = {
    'k10-1': {
      q: '[HOTS POS 1] Andi memiliki waktu luang 2 jam sepulang sekolah: mengikuti les Ekonomi, bermain futsal (kepuasan setara Rp50.000), atau mengerjakan desain grafis lepas dengan bayaran Rp85.000. Jika Andi memilih les Ekonomi, berapakah biaya peluang yang ditanggung Andi?',
      opts: ['Rp85.000', 'Rp50.000', 'Rp135.000', 'Rp35.000', 'Rp0 karena belajar gratis'],
      a: 0,
      exp: 'Biaya peluang adalah nilai dari satu alternatif terbaik yang dikorbankan (Rp85.000 > Rp50.000), bukan penjumlahan seluruh alternatif.',
    },
    'k10-2': {
      q: '[HOTS POS 2] Pemerintah daerah membangun rumah susun sederhana sewa (Rusunawa) khusus bagi pekerja berpenghasilan rendah di perkotaan. Kebijakan ini menjawab masalah pokok ekonomi modern yaitu…',
      opts: ['For Whom (Untuk siapa barang/jasa diproduksi)', 'What (Barang apa yang diproduksi)', 'How (Bagaimana teknik memproduksinya)', 'When (Kapan diproduksi)', 'Why (Mengapa diproduksi)'],
      a: 0,
      exp: 'Penentuan kelompok sasaran penerima manfaat barang/jasa (pekerja berpenghasilan rendah) menjawab pertanyaan For Whom.',
    },
    'k10-3': {
      q: '[HOTS POS 3] Konsumen mencapai titik keseimbangan konsumsi maksimum pada pendekatan ordinal ketika…',
      opts: ['Kurva Indiferensi (Indifference Curve) menyinggung Garis Anggaran (Budget Line)', 'Kurva Isoquant berpotongan tegak lurus dengan Kurva Isocost', 'Marginal Utility (MU) bernilai negatif', 'Total Product (TP) sama dengan Marginal Product (MP)', 'Garis anggaran bergeser ke kiri bawah'],
      a: 0,
      exp: 'Keseimbangan konsumen pada pendekatan ordinal tercapai saat Kurva Indiferensi tertinggi menyinggung garis anggaran (Budget Line).',
    },
    'k10-4': {
      q: '[HOTS POS 4] Dalam diagram Circular Flow 4 sektor, arus devisa yang mengalir masuk dari Masyarakat Luar Negeri menuju Rumah Tangga Produsen (RTP) di dalam negeri merupakan imbalan atas kegiatan…',
      opts: ['Ekspor barang dan jasa ke luar negeri', 'Impor bahan baku dari luar negeri', 'Pembayaran pajak penghasilan badan ke pemerintah', 'Pemberian subsidi pupuk kepada petani', 'Pembayaran upah tenaga kerja domestik'],
      a: 0,
      exp: 'Ketika RTP mengekspor barang/jasa ke Masyarakat Luar Negeri, akan mengalir arus uang/devisa masuk dari MLN ke RTP.',
    },
    'k10-5': {
      q: '[HOTS POS 5] Diketahui fungsi permintaan Qd = 60 − P dan fungsi penawaran Qs = −20 + P. Jika pemerintah menetapkan harga eceran tertinggi (ceiling price) sebesar P = 35, maka kondisi yang terjadi di pasar adalah…',
      opts: ['Kelebihan permintaan (excess demand / shortage) sebesar 10 unit', 'Kelebihan penawaran (surplus) sebesar 10 unit', 'Kelebihan permintaan sebesar 5 unit', 'Kelebihan penawaran sebesar 20 unit', 'Pasar tetap berada pada titik ekuilibrium'],
      a: 0,
      exp: 'Pada P = 35: Qd = 60 − 35 = 25 unit, sedangkan Qs = −20 + 35 = 15 unit. Terjadi excess demand (shortage) sebesar 25 − 15 = 10 unit.',
    },
    'k10-6': {
      q: '[HOTS POS 6] Kurva permintaan yang dihadapi oleh masing-masing perusahaan di dalam Pasar Oligopoli berbentuk patah (kinked demand curve) karena…',
      opts: ['Jika perusahaan menurunkan harga pesaing ikut menurunkan harga, namun jika menaikkan harga pesaing tidak mengikuti', 'Produk yang dijual tidak memiliki barang substitusi sama sekali', 'Hanya ada satu pembeli tunggal di pasar', 'Pemerintah mematok harga jual secara tetap setiap hari', 'Biaya produksi perusahaan selalu nol'],
      a: 0,
      exp: 'Interdependensi oligopoli menyebabkan pesaing bereaksi cepat saat harga diturunkan (inelastis di bawah titik patah), tapi enggan ikut saat harga dinaikkan (elastis di atas titik patah).',
    },
    'k10-7': {
      q: '[HOTS POS 7] Lembaga Penjamin Simpanan (LPS) menjamin simpanan nasabah bank hingga Rp2 miliar per nasabah per bank apabila memenuhi syarat "3T", yaitu…',
      opts: ['Tercatat pada pembukuan bank, Tingkat bunga tidak melebihi bunga penjaminan LPS, dan Tidak melakukan tindakan yang merugikan bank (kredit macet)', 'Terdaftar di bursa saham, Membayar pajak tepat waktu, dan Memiliki kartu kredit', 'Tabungan dalam mata uang asing, Tanpa biaya admin, dan Tanpa bunga', 'Tercatat di Kementerian Perdagangan, Terbuka untuk umum, dan Tanpa agunan', 'Tingkat bunga di atas 15% per tahun dan Memiliki polis asuransi jiwa'],
      a: 0,
      exp: 'Syarat penjaminan LPS dikenal dengan 3T: Tercatat di pembukuan bank, Tingkat bunga tidak melebihi tingkat bunga penjaminan LPS, dan Tidak merugikan bank.',
    },
    'k10-8': {
      q: '[HOTS POS 8] Nasabah melakukan transfer uang sebesar Rp500.000.000 untuk pelunasan pembelian gedung dan menginginkan dana sampai ke rekening tujuan detik itu juga pada jam kerja. Sistem pembayaran Bank Indonesia yang digunakan adalah…',
      opts: ['BI-RTGS (Bank Indonesia Real Time Gross Settlement)', 'SKNBI (Sistem Kliring Nasional Bank Indonesia)', 'Uang Logam Rupiah', 'Cek Mundur', 'Warkat Debit'],
      a: 0,
      exp: 'BI-RTGS digunakan untuk penyelesaian transaksi bernilai besar (di atas Rp100 juta) dan bersifat penting/urgent secara real-time.',
    },
    'k10-9': {
      q: '[HOTS POS 9] Beberapa perusahaan sejenis sepakat meleburkan diri dan membentuk satu perusahaan baru yang jauh lebih besar sehingga perusahaan-perusahaan lama bubar secara hukum. Bentuk penggabungan ini disebut…',
      opts: ['Trust', 'Kartel Harga', 'Holding Company', 'Waralaba (Franchise)', 'Perusahaan Perseorangan'],
      a: 0,
      exp: 'Trust adalah peleburan beberapa badan usaha menjadi satu perusahaan baru yang besar.',
    },
    'k10-10': {
      q: '[HOTS POS 10] Koperasi Sekolah memiliki SHU Rp20.000.000 (Jasa Modal 20%, Jasa Usaha 30%). Total simpanan anggota Rp25.000.000 dan total penjualan Rp50.000.000. Raka memiliki simpanan pokok & wajib Rp1.250.000 serta belanja Rp2.500.000. SHU yang diterima Raka adalah…',
      opts: ['Rp500.000', 'Rp200.000', 'Rp300.000', 'Rp450.000', 'Rp600.000'],
      a: 0,
      exp: 'Bagian JM = 20% × 20 jt = 4 jt → JM Raka = (1,25 jt / 25 jt) × 4 jt = Rp200.000. Bagian JU = 30% × 20 jt = 6 jt → JU Raka = (2,5 jt / 50 jt) × 6 jt = Rp300.000. Total SHU = Rp500.000.',
    },
    'k10-11': {
      q: '[HOTS POS 11] Manajer produksi menyusun struktur pembagian kerja pabrik dan menempatkan teknisi senior sebagai kepala regu mesin sesuai keahliannya. Tindakan ini merupakan penerapan fungsi manajemen…',
      opts: ['Organizing (Pengorganisasian)', 'Planning (Perencanaan)', 'Controlling (Pengawasan)', 'Budgeting (Penganggaran)', 'Auditing (Pemeriksaan)'],
      a: 0,
      exp: 'Organizing mencakup pembagian tugas, wewenang, dan penempatan orang yang tepat pada posisi yang tepat (the right man on the right place).',
    },
    'k10-12': {
      q: '[HOTS PUNCAK FASE E - POS 12] Seorang nasabah ingin menyewa ruko milik Bank Syariah selama 5 tahun, dan pada akhir tahun ke-5 kepemilikan ruko tersebut akan berpindah menjadi milik nasabah. Akad syariah yang tepat untuk transaksi ini adalah…',
      opts: ['Ijarah Muntahiyah Bittamlik (IMBT)', 'Wadiah Yad Dhamanah', 'Qardhul Hasan', 'Mudharabah Muthlaqah', 'Hiwalah'],
      a: 0,
      exp: 'Ijarah Muntahiyah Bittamlik (IMBT) adalah akad sewa-menyewa yang diakhiri dengan perpindahan hak milik objek sewa kepada penyewa.',
    },
    'k11-1': {
      q: '[HOTS POS 13] Data ekonomi suatu negara: PDB = Rp3.000 T, Pendapatan WNI di luar negeri = Rp120 T, Pendapatan WNA di dalam negeri = Rp200 T, Penyusutan = Rp150 T. Besarnya Net National Product (NNP) adalah…',
      opts: ['Rp2.770 Triliun', 'Rp2.920 Triliun', 'Rp2.850 Triliun', 'Rp3.080 Triliun', 'Rp2.650 Triliun'],
      a: 0,
      exp: 'GNP = 3.000 + (120 − 200) = 2.920 T. NNP = GNP − Penyusutan = 2.920 − 150 = Rp2.770 Triliun.',
    },
    'k11-2': {
      q: '[HOTS POS 14] Dalam tahapan pertumbuhan ekonomi W.W. Rostow, tahap di mana investasi produktif melonjak di atas 10% dari pendapatan nasional dan sektor industri manufaktur tumbuh pesat memimpin perekonomian disebut tahap…',
      opts: ['Lepas Landas (Take-Off)', 'Masyarakat Tradisional (Traditional Society)', 'Prasyarat Lepas Landas (Pre-conditions for Take-Off)', 'Gerak Menuju Kedewasaan (Drive to Maturity)', 'Masa Konsumsi Tinggi (High Mass Consumption)'],
      a: 0,
      exp: 'Tahap Lepas Landas (Take-Off) ditandai oleh lonjakan investasi produktif dan tumbuhnya industri-industri pemimpin.',
    },
    'k11-3': {
      q: '[HOTS POS 15] Resesi global menyebabkan permintaan ekspor tekstil turun drastis sehingga pabrik terpaksa mengurangi kapasitas produksi dan merumahkan sebagian pekerja. Pengangguran yang timbul termasuk…',
      opts: ['Pengangguran Siklikal (Konjungtural)', 'Pengangguran Friksional', 'Pengangguran Musiman', 'Pengangguran Teknologi', 'Pengangguran Sukarela'],
      a: 0,
      exp: 'Pengangguran akibat gelombang konjungtur ekonomi (resesi/penurunan permintaan agregat) disebut pengangguran siklikal.',
    },
    'k11-4': {
      q: '[HOTS POS 16] Indeks Harga Konsumen (IHK) bulan Oktober 2026 sebesar 120 dan pada bulan November 2026 naik menjadi 123,6. Laju inflasi bulan November 2026 adalah…',
      opts: ['3,0%', '3,6%', '2,91%', '4,0%', '2,5%'],
      a: 0,
      exp: 'Inflasi = ((123,6 − 120) / 120) × 100% = (3,6 / 120) × 100% = 3,0%.',
    },
    'k11-5': {
      q: '[HOTS POS 17] Rantai transmisi yang benar ketika Bank Indonesia menaikkan suku bunga acuan (BI-Rate) untuk meredam inflasi adalah…',
      opts: ['BI-Rate naik → bunga kredit & tabungan naik → kredit turun → jumlah uang beredar turun → inflasi terkendali', 'BI-Rate naik → bunga kredit turun → investasi naik → jumlah uang beredar naik', 'BI-Rate naik → pajak penghasilan turun → belanja pemerintah naik', 'BI-Rate naik → masyarakat menarik seluruh deposito → konsumsi melonjak', 'BI-Rate naik → GWM otomatis menjadi nol persen'],
      a: 0,
      exp: 'Kenaikan BI-Rate mendorong kenaikan bunga simpanan dan kredit, mengerem ekspansi kredit, menurunkan JUB, dan meredam inflasi.',
    },
    'k11-6': {
      q: '[HOTS POS 18] Dalam APBN tercatat Pendapatan Negara Rp2.800 triliun dan Belanja Negara Rp3.150 triliun. Kondisi anggaran tersebut adalah…',
      opts: ['Defisit Rp350 triliun yang ditutup melalui pembiayaan anggaran (penerbitan SBN)', 'Surplus Rp350 triliun yang disimpan sebagai cadangan devisa', 'Anggaran berimbang dengan saldo nol', 'Defisit Rp5.950 triliun', 'Surplus Rp2.800 triliun'],
      a: 0,
      exp: 'Saldo = Pendapatan − Belanja = 2.800 − 3.150 = −350 triliun (Defisit Rp350 triliun).',
    },
    'k11-7': {
      q: '[HOTS POS 19] Pak Dimas membeli laptop baru di pusat perbelanjaan dengan harga sebelum pajak Rp10.000.000. Jika tarif Pajak Pertambahan Nilai (PPN) adalah 11%, maka total uang yang harus dibayar Pak Dimas di kasir adalah…',
      opts: ['Rp11.100.000', 'Rp11.000.000', 'Rp10.110.000', 'Rp8.900.000', 'Rp12.000.000'],
      a: 0,
      exp: 'PPN = 11% × Rp10.000.000 = Rp1.100.000. Total bayar = Rp10.000.000 + Rp1.100.000 = Rp11.100.000.',
    },
    'k11-8': {
      q: '[HOTS POS 20] Pemerintah memberikan bantuan dana produksi kepada petani kopi dalam negeri agar harga jual kopi Indonesia di pasar dunia bisa lebih murah dan mampu bersaing. Kebijakan ini disebut…',
      opts: ['Subsidi Ekspor', 'Kuota Impor', 'Tarif Bea Masuk', 'Embargo', 'Larangan Ekspor'],
      a: 0,
      exp: 'Subsidi ekspor diberikan pemerintah kepada produsen domestik yang berorientasi ekspor agar harga produknya lebih kompetitif di pasar internasional.',
    },
    'k11-9': {
      q: '[HOTS POS 21] Wisatawan Amerika datang ke Bali membawa USD 1.500 untuk ditukar ke Rupiah, kemudian saat pulang ia menukar kembali sisa Rp3.300.000 menjadi USD. Jika Kurs Beli Rp16.200/USD dan Kurs Jual Rp16.500/USD, berapa USD yang ia bawa pulang?',
      opts: ['USD 200', 'USD 203,7', 'USD 1.500', 'USD 250', 'USD 180'],
      a: 0,
      exp: 'Saat pulang ia menukar Rp3.300.000 ke USD (membeli USD dari bank → pakai Kurs Jual Rp16.500): Rp3.300.000 ÷ Rp16.500 = USD 200.',
    },
    'k11-10': {
      q: '[HOTS PUNCAK FASE F1 - POS 22] Rina membeli 15 lot saham (1 lot = 100 lembar) di harga Rp2.000/lembar, menerima dividen Rp200/lembar, lalu menjualnya di harga Rp2.400/lembar. Persentase total return investasi Rina adalah…',
      opts: ['30%', '20%', '10%', '25%', '35%'],
      a: 0,
      exp: 'Modal = 1.500 × 2.000 = Rp3.000.000. Keuntungan = Capital Gain (400 × 1.500 = 600 rb) + Dividen (200 × 1.500 = 300 rb) = Rp900.000. Return = (900 rb / 3 jt) × 100% = 30%.',
    },
    'k12-1': {
      q: '[HOTS POS 23] Sebuah perusahaan manufaktur mencatat transaksi penjualan barang kredit pada bulan Desember meski uangnya baru diterima bulan Januari tahun berikutnya. Pencatatan ini sesuai dengan prinsip…',
      opts: ['Basis Akrual (Accrual Basis)', 'Basis Kas (Cash Basis)', 'Prinsip Entitas Pemilik', 'Prinsip Konservatisme Kas', 'Prinsip Pengurangan Modal'],
      a: 0,
      exp: 'Basis akrual mengakui pendapatan saat hak tagih timbul (penyerahan barang/jasa terjadi), bukan saat kas diterima.',
    },
    'k12-2': {
      q: '[HOTS POS 24] Pemilik usaha fotokopi mengambil uang kas perusahaan sebesar Rp1.200.000 untuk membayar uang sekolah anaknya. Pengaruh transaksi ini terhadap Persamaan Dasar Akuntansi adalah…',
      opts: ['Harta (Kas) berkurang Rp1.200.000 dan Modal berkurang Rp1.200.000 (Prive)', 'Harta (Kas) berkurang Rp1.200.000 dan Utang berkurang Rp1.200.000', 'Beban Gaji bertambah Rp1.200.000 dan Modal bertambah Rp1.200.000', 'Peralatan berkurang Rp1.200.000 dan Kas bertambah Rp1.200.000', 'Tidak memengaruhi persamaan dasar akuntansi perusahaan'],
      a: 0,
      exp: 'Pengambilan uang perusahaan untuk keperluan pribadi pemilik disebut Prive, yang mengurangi Kas (Aset) dan mengurangi Modal (Ekuitas).',
    },
    'k12-3': {
      q: '[HOTS POS 25] Di antara kelompok akun berikut ini, manakah yang seluruhnya memiliki saldo normal di sisi KREDIT?',
      opts: ['Utang Usaha, Pendapatan Jasa, dan Modal Pemilik', 'Kas, Piutang Usaha, dan Peralatan', 'Beban Sewa, Beban Gaji, dan Prive', 'Perlengkapan, Piutang, dan Utang Bank', 'Kas, Modal, dan Beban Listrik'],
      a: 0,
      exp: 'Akun yang bersaldo normal Kredit adalah Utang (Liabilitas), Modal (Ekuitas), dan Pendapatan.',
    },
    'k12-4': {
      q: '[HOTS POS 26] Pada 1 September 2026 perusahaan membayar sewa gedung Rp12.000.000 untuk 1 tahun (dicatat pada akun Sewa Dibayar di Muka / pendekatan Harta). Jurnal Penyesuaian per 31 Desember 2026 adalah…',
      opts: ['Beban Sewa (D) Rp4.000.000 dan Sewa Dibayar di Muka (K) Rp4.000.000', 'Sewa Dibayar di Muka (D) Rp8.000.000 dan Beban Sewa (K) Rp8.000.000', 'Beban Sewa (D) Rp8.000.000 dan Sewa Dibayar di Muka (K) Rp8.000.000', 'Beban Sewa (D) Rp12.000.000 dan Kas (K) Rp12.000.000', 'Sewa Dibayar di Muka (D) Rp4.000.000 dan Kas (K) Rp4.000.000'],
      a: 0,
      exp: 'Dicatat sebagai Harta → AJP mencatat bagian SUDAH TERPAKAI (1 Sep–31 Des = 4 bulan): (4/12) × Rp12.000.000 = Rp4.000.000 → Beban Sewa (D), Sewa Dibayar di Muka (K).',
    },
    'k12-5': {
      q: '[HOTS POS 27] Setelah seluruh Jurnal Penutup diposting pada akhir periode akuntansi perusahaan jasa, saldo yang tersisa pada Neraca Saldo Setelah Penutupan hanyalah kelompok…',
      opts: ['Akun Riil (Harta, Utang, dan Modal Akhir)', 'Akun Nominal (Pendapatan dan Beban)', 'Ikhtisar Laba Rugi dan Prive Pemilik', 'Pendapatan Jasa dan Akumulasi Penyusutan saja', 'Seluruh akun Beban Operasional'],
      a: 0,
      exp: 'Jurnal penutup mengenolkan Pendapatan, Beban, Ikhtisar L/R, dan Prive, sehingga hanya akun riil (Neraca) yang memiliki saldo akhir.',
    },
    'k12-6': {
      q: '[HOTS POS 28] PD Makmur mengirimkan kembali sebagian barang dagang yang dibeli secara kredit minggu lalu karena tidak sesuai pesanan (retur pembelian kredit). Transaksi ini dicatat pada…',
      opts: ['Jurnal Umum (Memorial) dan Buku Besar Pembantu Utang', 'Jurnal Pembelian dan Buku Besar Pembantu Piutang', 'Jurnal Pengeluaran Kas', 'Jurnal Penerimaan Kas', 'Jurnal Penjualan'],
      a: 0,
      exp: 'Retur pembelian kredit dicatat di Jurnal Umum (Utang Dagang [D] pada Retur Pembelian [K]) serta mengurangi saldo di Buku Besar Pembantu Utang.',
    },
    'k12-7': {
      q: '[HOTS POS 29] Jika saat stock opname akhir tahun, nilai Persediaan Barang Dagang Akhir tidak sengaja dicatat Rp15.000.000 LEBIH RENDAH dari kondisi sebenarnya, dampak langsungnya terhadap Laporan Laba Rugi tahun berjalan adalah…',
      opts: ['HPP tercatat terlalu tinggi Rp15.000.000 sehingga Laba Kotor terlalu rendah Rp15.000.000', 'HPP tercatat terlalu rendah Rp15.000.000 sehingga Laba Kotor terlalu tinggi Rp15.000.000', 'HPP tidak terpengaruh sama sekali', 'Penjualan Bersih ikut turun Rp15.000.000', 'Beban Operasional naik Rp15.000.000'],
      a: 0,
      exp: 'Karena HPP = BTUD − Persediaan Akhir, pengurang yang terlalu kecil membuat HPP terlalu besar (+Rp15 jt) dan Laba Kotor terlalu rendah (−Rp15 jt).',
    },
    'k12-8': {
      q: '[HOTS POS 30] PD Cahaya memiliki data: Penjualan Rp250 juta, Retur Penjualan Rp10 juta, Potongan Penjualan Rp5 juta, Beban Angkut Penjualan Rp4 juta, dan HPP Rp160 juta. Besarnya Laba Kotor PD Cahaya adalah…',
      opts: ['Rp75.000.000', 'Rp71.000.000', 'Rp90.000.000', 'Rp85.000.000', 'Rp79.000.000'],
      a: 0,
      exp: 'Penjualan Bersih = 250 − 10 − 5 = Rp235 juta (Beban Angkut Penjualan Rp4 juta masuk beban operasional!). Laba Kotor = 235 − 160 = Rp75.000.000.',
    },
    'k12-9': {
      q: '[HOTS PUNCAK 31] Ketika bertransaksi menggunakan dompet digital (e-wallet) dan mobile banking, langkah keamanan siber yang paling tepat untuk mencegah pembobolan rekening (social engineering) adalah…',
      opts: ['Tidak pernah membagikan kode OTP (One-Time Password) dan PIN kepada siapa pun termasuk pihak yang mengaku petugas bank', 'Mengirimkan kode OTP melalui WhatsApp jika diminta kurir paket', 'Menggunakan tanggal lahir sebagai PIN di seluruh aplikasi keuangan', 'Mengklik tautan hadiah undian tidak dikenal di pesan singkat (SMS)', 'Menyimpan kata sandi di kolom komentar media sosial publik'],
      a: 0,
      exp: 'Kode OTP dan PIN bersifat sangat rahasia; petugas resmi bank/fintech tidak pernah meminta kode OTP nasabah.',
    },
  };

  function buildMountainBank() {
    const bank = { mikro: {}, makro: {}, akuntansi: {} };
    const chapters = EK.data.chapters || [];

    EK.data.trails.forEach((trail) => {
      trail.nodes.forEach((node, idx) => {
        if (idx === 0) return;
        const ch = chapters.find((c) => c.id === node.chapter);
        const list = [];
        if (EXTRA_HOTS_BY_CHAPTER[node.chapter]) {
          list.push(EXTRA_HOTS_BY_CHAPTER[node.chapter]);
        }
        if (ch && Array.isArray(ch.quiz)) {
          ch.quiz.forEach((qItem) => {
            list.push({
              q: qItem.q,
              opts: qItem.opts.length >= 5 ? qItem.opts : [...qItem.opts, 'Semua jawaban di atas tidak relevan'],
              a: qItem.a,
              exp: qItem.exp,
            });
          });
        }
        bank[trail.id][idx] = list;
      });
    });

    return bank;
  }

  EK.data.mountainBank = buildMountainBank();
  EK.data.rebuildMountainBank = function () {
    EK.data.mountainBank = buildMountainBank();
    return EK.data.mountainBank;
  };
})();
