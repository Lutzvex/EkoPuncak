/* =========================================================
   EkoPuncak — Ekspansi Masif Kurikulum Video & Perpustakaan Modul PDF (Per Kelas)
   - Kelas 10 (Fase E): 12 Bab · 40 Video Pembelajaran · 36 Dokumen PDF
   - Kelas 11 (Fase F1): 10 Bab · 37 Video Pembelajaran · 30 Dokumen PDF
   - Kelas 12 (Fase F2): 9 Bab  · 36 Video Pembelajaran · 27 Dokumen PDF
   - TOTAL: 31 Bab · 113 Video Terkurasi (3 Kategori) · 93 Modul PDF Siap Baca & Unduh
   100% White-Label (Tanpa Google Drive/Docs/Sheets mentah, tanpa merek pihak lain)
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.data = EK.data || {};

(function () {
  const EK = window.EK;

  const VIDEO_CATEGORIES = Object.freeze({
    konsep: {
      id: 'konsep',
      shortLabel: 'Konsep Inti',
      badge: '🎬 Video 1: Bedah Konsep Inti',
      pill: '🎬 Konsep Inti',
      tone: 't-sky',
    },
    praktik: {
      id: 'praktik',
      shortLabel: 'Simulasi & Hitungan',
      badge: '📐 Video 2: Simulasi Kurva / Langkah Hitungan / Jurnal',
      pill: '📐 Simulasi / Hitungan',
      tone: 't-indigo',
    },
    hots: {
      id: 'hots',
      shortLabel: 'Soal HOTS & Jebakan',
      badge: '🔥 Video 3: Pembahasan Soal HOTS & Jebakan Ujian',
      pill: '🔥 Soal HOTS',
      tone: 't-gold',
    },
  });

  const PDF_TYPES = Object.freeze({
    modul: {
      id: 'modul',
      badge: '📘 Modul Lengkap Bab (.pdf)',
      shortLabel: 'Modul Lengkap',
      icon: 'book-open',
      tone: 't-sky',
      pages: 4,
      desc: 'Materi mendalam, konsep inti, studi kasus ekonomi nyata & rangkuman bab.',
    },
    cheatsheet: {
      id: 'cheatsheet',
      badge: '⚡ Cheat Sheet Rumus & Kurva (.pdf)',
      shortLabel: 'Cheat Sheet',
      icon: 'zap',
      tone: 't-gold',
      pages: 2,
      desc: 'Ringkasan 1–2 halaman super-padat rumus kunci, kurva penting & trik cepat ujian.',
    },
    lks: {
      id: 'lks',
      badge: '📝 Lembar Kerja Latihan Mandiri (.pdf)',
      shortLabel: 'LKS + Kunci',
      icon: 'clipboard-check',
      tone: 't-green',
      pages: 3,
      desc: 'Latihan soal HOTS terstruktur lengkap dengan Kunci Jawaban & Pembahasan di halaman akhir.',
    },
  });

  /* Katalog lengkap 113 video pembelajaran terkurasi (3–4 video per bab) */
  const CHAPTER_VIDEOS_MAP = {
    /* ==================== KELAS 10 (12 BAB · 40 VIDEO) ==================== */
    'k10-1': [
      { id: 'k10-1-v1', category: 'konsep', title: 'Bedah Konsep Inti: Kelangkaan, Pilihan & Pembagian Ilmu Ekonomi', channel: 'Shafira Mentari Putri', duration: '20:57', youtubeId: '30-QRbUA_w4', focus: 'Kelangkaan (Scarcity), motif ekonomi, ekonomi mikro vs makro.' },
      { id: 'k10-1-v2', category: 'praktik', title: 'Langkah Hitungan Biaya Peluang (Opportunity Cost) & Skala Prioritas', channel: 'Edcent', duration: '07:41', youtubeId: 'PnrCODo7pd8', focus: 'Menghitung biaya peluang pada kasus pilihan usaha & kuliah.' },
      { id: 'k10-1-v3', category: 'hots', title: 'Pembahasan Soal HOTS & Jebakan Biaya Peluang vs Biaya Eksplisit', channel: 'Edcent', duration: '19:25', youtubeId: 'uqZuwBKvQo4', focus: 'Membedakan opportunity cost dari penjumlahan alternatif.' },
      { id: 'k10-1-v4', category: 'hots', title: 'Studi Kasus Kelangkaan Energi & Prioritas Anggaran Rumah Tangga', channel: 'edufast', duration: '06:34', youtubeId: 'FINL8ks8DvQ', focus: 'Aplikasi prinsip ekonomi rasional pada keterbatasan dana.' },
    ],
    'k10-2': [
      { id: 'k10-2-v1', category: 'konsep', title: 'Bedah Konsep Inti: Masalah Pokok Ekonomi Klasik & Modern (What, How, For Whom)', channel: 'Edcent', duration: '19:25', youtubeId: 'uqZuwBKvQo4', focus: 'Perbedaan aliran klasik dan modern Paul Samuelson.' },
      { id: 'k10-2-v2', category: 'praktik', title: 'Matriks Perbandingan 4 Sistem Ekonomi Dunia & Ekonomi Pancasila', channel: 'edufast', duration: '06:34', youtubeId: 'FINL8ks8DvQ', focus: 'Kelebihan dan kelemahan pasar, komando, campuran & Pasal 33.' },
      { id: 'k10-2-v3', category: 'hots', title: 'Pembahasan Soal HOTS Analisis Kasus Kebijakan Sistem Ekonomi', channel: 'Shafira Mentari Putri', duration: '20:57', youtubeId: '30-QRbUA_w4', focus: 'Mengidentifikasi ciri free fight liberalism vs etatisme pada soal wacana.' },
    ],
    'k10-3': [
      { id: 'k10-3-v1', category: 'konsep', title: 'Bedah Konsep Inti: Teori Perilaku Konsumen Kardinal (Gossen I & II) & Ordinal', channel: 'Roeang Belajar', duration: '24:37', youtubeId: 'a9_du6b2834', focus: 'Marginal Utility, Indifference Curve & Budget Line.' },
      { id: 'k10-3-v2', category: 'praktik', title: 'Simulasi Kurva Produsen: Isoquant, Isocost & Law of Diminishing Returns', channel: 'Alternatifa.Project', duration: '20:20', youtubeId: 'k3hDL4H71Yo', focus: 'Menentukan titik keseimbangan produsen dan kurva TP, AP, MP.' },
      { id: 'k10-3-v3', category: 'praktik', title: 'Langkah Hitungan Tabel TU-MU & Keseimbangan Konsumen (MUx/Px = MUy/Py)', channel: 'Roeang Belajar', duration: '24:37', youtubeId: 'a9_du6b2834', focus: 'Perhitungan alokasi anggaran konsumen untuk utilitas maksimal.' },
      { id: 'k10-3-v4', category: 'hots', title: 'Pembahasan Soal HOTS Pergeseran Budget Line & Tahap Produksi Rasional', channel: 'Alternatifa.Project', duration: '20:20', youtubeId: 'k3hDL4H71Yo', focus: 'Jebakan soal tahap I, II, III produksi dan MRS kurva indiferensi.' },
    ],
    'k10-4': [
      { id: 'k10-4-v1', category: 'konsep', title: 'Bedah Konsep Inti: Peran 4 Pelaku Ekonomi (RTK, RTP, Pemerintah & MLN)', channel: 'Ayu Nurfitria', duration: '17:51', youtubeId: 'MHSgrODSqHc', focus: 'Aliran arus barang, jasa, faktor produksi, dan arus uang.' },
      { id: 'k10-4-v2', category: 'praktik', title: 'Simulasi Diagram Circular Flow 2 Sektor, 3 Sektor & 4 Sektor', channel: 'Eduraya Teknologi', duration: '04:29', youtubeId: 'o0kBjCXM1W0', focus: 'Membaca nomor anak panah pasar input vs pasar output.' },
      { id: 'k10-4-v3', category: 'hots', title: 'Pembahasan Soal HOTS Analisis Nomor Arus Devisa, Pajak & Subsidi', channel: 'Ayu Nurfitria', duration: '17:51', youtubeId: 'MHSgrODSqHc', focus: 'Trik anti-tertukar membaca panah impor vs ekspor pada soal ujian.' },
    ],
    'k10-5': [
      { id: 'k10-5-v1', category: 'konsep', title: 'Bedah Konsep Inti: Hukum Permintaan, Penawaran & Faktor Penggeser Kurva', channel: 'Edcent', duration: '29:55', youtubeId: 'VMiJ0fRytE8', focus: 'Movement along curve vs shifting curve.' },
      { id: 'k10-5-v2', category: 'praktik', title: 'Simulasi Kurva & Rumus Ekuilibrium Pasar, Pajak Spesifik & Subsidi', channel: 'Edcent', duration: '29:55', youtubeId: 'VMiJ0fRytE8', focus: 'Mencari (Pe, Qe) sebelum dan sesudah pajak/subsidi serta premi.' },
      { id: 'k10-5-v3', category: 'praktik', title: 'Langkah Hitungan Elastisitas Harga, Silang & Pendapatan (5 Jenis Kurva)', channel: 'Quipper Indonesia', duration: '15:25', youtubeId: 'SJmSv8nxp8A', focus: 'Rumus titik, busur, dan turunan fungsi elastisitas Ed & Es.' },
      { id: 'k10-5-v4', category: 'hots', title: 'Pembahasan Soal HOTS Ceiling Price, Floor Price & Beban Pajak Konsumen', channel: 'Quipper Indonesia', duration: '15:25', youtubeId: 'SJmSv8nxp8A', focus: 'Menghitung excess demand/supply & hubungan elastisitas dengan TR.' },
    ],
    'k10-6': [
      { id: 'k10-6-v1', category: 'konsep', title: 'Bedah Konsep Inti: Pasar Persaingan Sempurna, Monopoli, Oligopoli & Monopolistik', channel: 'Rian Boltok', duration: '28:42', youtubeId: 'VPSjJpYWVsQ', focus: 'Ciri struktural, hambatan masuk & kekuatan penentu harga.' },
      { id: 'k10-6-v2', category: 'praktik', title: 'Simulasi Kurva Laba Maksimum (MR = MC) & Kinked Demand Oligopoli', channel: 'Eduraya Teknologi', duration: '05:13', youtubeId: 'VbBHbXjbECU', focus: 'Analisis kurva P = AR = MR di PPS vs kurva menurun di Monopoli.' },
      { id: 'k10-6-v3', category: 'praktik', title: 'Analisis Pasar Input (Tenaga Kerja, Modal, Tanah) & Monopsoni', channel: 'Rian Boltok', duration: '28:42', youtubeId: 'VPSjJpYWVsQ', focus: 'Perbedaan pasar output dan pasar faktor produksi.' },
      { id: 'k10-6-v4', category: 'hots', title: 'Pembahasan Soal HOTS Menghitung Laba Maksimum & Titik Impas (BEP)', channel: 'Eduraya Teknologi', duration: '05:13', youtubeId: 'VbBHbXjbECU', focus: 'Soal turunan fungsi TC dan TR untuk menentukan Q laba maksimum.' },
    ],
    'k10-7': [
      { id: 'k10-7-v1', category: 'konsep', title: 'Bedah Konsep Inti: OJK, Bank Umum, BPR, LPS & IKNB', channel: 'Portal Sekolah', duration: '19:30', youtubeId: 'DGGpElXCmcY', focus: 'Wewenang pengawasan mikroprudensial OJK & syarat 3T LPS.' },
      { id: 'k10-7-v2', category: 'praktik', title: 'Simulasi Produk Pasar Modal: Saham, Obligasi, Reksadana & Pegadaian', channel: 'Eduraya Teknologi', duration: '05:33', youtubeId: 'oJ6YRCQnHus', focus: 'Memilih produk keuangan sesuai profil risiko & jangka waktu.' },
      { id: 'k10-7-v3', category: 'hots', title: 'Pembahasan Soal HOTS Batas Wewenang OJK vs BI & Kasus Leasing-Asuransi', channel: 'Portal Sekolah', duration: '19:30', youtubeId: 'DGGpElXCmcY', focus: 'Jebakan perbedaan tugas pengawasan bank (OJK) vs moneter (BI).' },
    ],
    'k10-8': [
      { id: 'k10-8-v1', category: 'konsep', title: 'Bedah Konsep Inti: Bank Indonesia, Sistem Pembayaran & Fungsi Uang', channel: 'Zenda Education', duration: '30:10', youtubeId: 'b8__znSPStY', focus: 'Tujuan tunggal kestabilan Rupiah & 3 pilar tugas BI.' },
      { id: 'k10-8-v2', category: 'praktik', title: 'Simulasi Perbandingan BI-RTGS, SKNBI, BI-FAST, QRIS & Uang Giral', channel: 'Edcent', duration: '15:55', youtubeId: 'tBkrQrwaZCo', focus: 'Memilih kanal transfer tepat untuk nominal kecil vs besar (>Rp100 jt).' },
      { id: 'k10-8-v3', category: 'hots', title: 'Pembahasan Soal HOTS Nilai Intrinsik-Nominal & Syarat Uang Modern', channel: 'Zenda Education', duration: '30:10', youtubeId: 'b8__znSPStY', focus: 'Analisis soal uang kartal, uang giral, cek, bilyet giro & e-money.' },
    ],
    'k10-9': [
      { id: 'k10-9-v1', category: 'konsep', title: 'Bedah Konsep Inti: BUMN (Persero & Perum), BUMD & BUMS (PO, Firma, CV, PT)', channel: 'Aji Suhendra', duration: '08:08', youtubeId: '3ZphSM35Ixo', focus: 'Status hukum, kepemilikan modal & tanggung jawab pemilik.' },
      { id: 'k10-9-v2', category: 'praktik', title: 'Simulasi Struktur Penggabungan Usaha: Trust, Kartel, Holding, Merger & Akuisisi', channel: 'Vika Iin Nurjannah', duration: '13:11', youtubeId: 'CTzQsNva5bM', focus: 'Membedakan penggabungan vertikal, horizontal, dan konglomerasi.' },
      { id: 'k10-9-v3', category: 'hots', title: 'Pembahasan Soal HOTS Studi Kasus Sekutu Aktif/Pasif CV & RUPS PT', channel: 'Aji Suhendra', duration: '08:08', youtubeId: '3ZphSM35Ixo', focus: 'Menganalisis tanggung jawab terbatas vs tidak terbatas saat pailit.' },
    ],
    'k10-10': [
      { id: 'k10-10-v1', category: 'konsep', title: 'Bedah Konsep Inti: Prinsip, Landasan, Perangkat & Modal Koperasi Indonesia', channel: 'AR_Project', duration: '10:08', youtubeId: 'yZEFYVGYlSw', focus: 'Rapat Anggota (kekuasaan tertinggi), simpanan pokok, wajib & sukarela.' },
      { id: 'k10-10-v2', category: 'praktik', title: 'Langkah Hitungan SHU Anggota: Jasa Modal & Jasa Usaha (Penjualan/Pinjaman)', channel: 'dewi noor sani', duration: '20:26', youtubeId: 'cRxLRR35Dtg', focus: 'Contoh perhitungan SHU lengkap untuk koperasi konsumsi & simpan pinjam.' },
      { id: 'k10-10-v3', category: 'hots', title: 'Pembahasan Soal HOTS Jebakan Simpanan Sukarela dalam Perhitungan SHU', channel: 'dewi noor sani', duration: '20:26', youtubeId: 'cRxLRR35Dtg', focus: 'Mengapa simpanan sukarela tidak masuk komponen modal pembagi SHU.' },
    ],
    'k10-11': [
      { id: 'k10-11-v1', category: 'konsep', title: 'Bedah Konsep Inti: Fungsi Manajemen POAC, Unsur 6M & Tingkatan Manajemen', channel: 'Edcent', duration: '24:30', youtubeId: 'kuuWL-p0yiw', focus: 'George R. Terry POAC, Top/Middle/Lower Management & keahliannya.' },
      { id: 'k10-11-v2', category: 'praktik', title: 'Simulasi Penerapan 5 Bidang Manajemen (Produksi, Pemasaran, Keuangan, SDM)', channel: 'Eduraya Teknologi', duration: '04:11', youtubeId: 'yfQbyrDVKe8', focus: 'Bauran pemasaran 4P & penempatan strategi pada studi kasus usaha.' },
      { id: 'k10-11-v3', category: 'hots', title: 'Pembahasan Soal HOTS Diagnosis Masalah Perusahaan & Solusi Bidang Manajemen', channel: 'Edcent', duration: '24:30', youtubeId: 'kuuWL-p0yiw', focus: 'Menentukan fungsi POAC dan bidang manajemen tepat untuk kasus krisis.' },
    ],
    'k10-12': [
      { id: 'k10-12-v1', category: 'konsep', title: 'Bedah Konsep Inti: Prinsip Ekonomi Syariah (Larangan Riba, Maysir, Gharar)', channel: 'Bank Indonesia Channel', duration: '03:41', youtubeId: 'rD_b9IXq0xE', focus: 'Nilai keadilan, kemaslahatan & perbedaan bank syariah vs konvensional.' },
      { id: 'k10-12-v2', category: 'praktik', title: 'Simulasi Akad Muamalah: Mudharabah, Musyarakah, Murabahah, Wadiah & Ijarah', channel: 'dewi noor sani', duration: '10:15', youtubeId: 'iDqAp61WaRo', focus: 'Skema bagi hasil (nisbah) vs jual-beli margin & sewa beli (IMBT).' },
      { id: 'k10-12-v3', category: 'hots', title: 'Pembahasan Soal HOTS Pemilihan Akad Pembiayaan UMKM & Perhitungan Nisbah', channel: 'dewi noor sani', duration: '10:15', youtubeId: 'iDqAp61WaRo', focus: 'Membedakan pembagian kerugian pada Mudharabah vs Musyarakah.' },
    ],

    /* ==================== KELAS 11 (10 BAB · 37 VIDEO) ==================== */
    'k11-1': [
      { id: 'k11-1-v1', category: 'konsep', title: 'Bedah Konsep Inti: Urutan PDB/GDP, PNB/GNP, NNP, NNI, PI & DI', channel: 'Edcent', duration: '26:15', youtubeId: 'zqQJ2_IQP8o', focus: 'Perbedaan kewilayahan (GDP) vs kewarganegaraan (GNP) & transfer payment.' },
      { id: 'k11-1-v2', category: 'praktik', title: 'Langkah Hitungan 3 Metode PDB (Produksi/Value Added, Pendapatan, Pengeluaran)', channel: 'Edcent', duration: '26:15', youtubeId: 'zqQJ2_IQP8o', focus: 'Menghindari double counting pada metode nilai tambah.' },
      { id: 'k11-1-v3', category: 'praktik', title: 'Simulasi Kurva Lorenz, Rasio Gini & Pendapatan Per Kapita', channel: 'ekopedia', duration: '18:45', youtubeId: '1aJGC2seOwo', focus: 'Membaca tingkat ketimpangan distribusi pendapatan dari kurva.' },
      { id: 'k11-1-v4', category: 'hots', title: 'Pembahasan Soal HOTS Perhitungan Terbalik (Mencari Pajak Langsung & PFLN)', channel: 'ekopedia', duration: '18:45', youtubeId: '1aJGC2seOwo', focus: 'Jebakan angka pengalih pada tabel data pendapatan nasional UTBK.' },
    ],
    'k11-2': [
      { id: 'k11-2-v1', category: 'konsep', title: 'Bedah Konsep Inti: Pertumbuhan vs Pembangunan & Teori Rostow-Schumpeter-Solow', channel: 'Husna Nurdina', duration: '23:52', youtubeId: 'zFxZP1Vlopg', focus: '5 tahap Rostow, inovasi entrepreneur Schumpeter & model Harrod-Domar.' },
      { id: 'k11-2-v2', category: 'praktik', title: 'Langkah Hitungan Laju Pertumbuhan Ekonomi (PDB Riil) & Analisis 3 Dimensi IPM', channel: 'Indra Edu', duration: '09:54', youtubeId: 'akrcn6V9PI8', focus: 'Menghitung g(%) dari PDB harga konstan & membandingkan pertumbuhan antarnegara.' },
      { id: 'k11-2-v3', category: 'hots', title: 'Pembahasan Soal HOTS Jebakan PDB Nominal vs Riil & Indikator Pembangunan', channel: 'Husna Nurdina', duration: '23:52', youtubeId: 'zFxZP1Vlopg', focus: 'Mengapa pertumbuhan ekonomi tinggi tidak selalu berarti pembangunan merata.' },
    ],
    'k11-3': [
      { id: 'k11-3-v1', category: 'konsep', title: 'Bedah Konsep Inti: Tenaga Kerja, Angkatan Kerja, Sistem Upah & Jenis Pengangguran', channel: 'Shafira Mentari Putri', duration: '14:13', youtubeId: 'c5YKIxZx1u0', focus: 'Klasifikasi BPS: angkatan kerja vs bukan angkatan kerja & 4 jenis pengangguran.' },
      { id: 'k11-3-v2', category: 'praktik', title: 'Langkah Hitungan TPAK, TPT & Rasio Ketergantungan (Dependency Ratio)', channel: 'Edcent', duration: '16:10', youtubeId: 'FgUss6AmO00', focus: 'Menghitung persentase pengangguran terbuka & dampaknya pada upah.' },
      { id: 'k11-3-v3', category: 'hots', title: 'Pembahasan Soal HOTS Diagnosis Pengangguran Struktural vs Siklikal & Solusinya', channel: 'Edcent', duration: '16:10', youtubeId: 'FgUss6AmO00', focus: 'Menjodohkan kebijakan pemerintah paling tepat dengan jenis pengangguran.' },
    ],
    'k11-4': [
      { id: 'k11-4-v1', category: 'konsep', title: 'Bedah Konsep Inti: Inflasi (Demand-Pull vs Cost-Push), Jenis & Dampaknya', channel: 'Edcent', duration: '24:03', youtubeId: 'PHBteYXahck', focus: 'Pihak yang diuntungkan & dirugikan saat inflasi serta kurva AD-AS.' },
      { id: 'k11-4-v2', category: 'praktik', title: 'Langkah Hitungan Teori Kuantitas Uang Irving Fisher (MV=PT) & Motif Keynes', channel: 'Husna Nurdina', duration: '16:31', youtubeId: 'AvYsIoV5hh4', focus: 'Menghitung dampak kenaikan JUB (M) terhadap harga (P) & kurva spekulasi.' },
      { id: 'k11-4-v3', category: 'praktik', title: 'Simulasi Perhitungan Indeks Harga Agregatif, Laspeyres (Q0) & Paasche (Qn)', channel: 'Edcent', duration: '24:03', youtubeId: 'PHBteYXahck', focus: 'Tabel harga-kuantitas dan konversi IHK menjadi laju inflasi bulanan/tahunan.' },
      { id: 'k11-4-v4', category: 'hots', title: 'Pembahasan Soal HOTS Analisis Kurva Stagflasi & Perbandingan Laspeyres vs Paasche', channel: 'Husna Nurdina', duration: '16:31', youtubeId: 'AvYsIoV5hh4', focus: 'Jebakan soal indeks harga tertimbang dan inflasi inti vs volatile food.' },
    ],
    'k11-5': [
      { id: 'k11-5-v1', category: 'konsep', title: 'Bedah Konsep Inti: Instrumen Kebijakan Moneter (BI) vs Fiskal (Kemenkeu)', channel: 'Roeang Belajar', duration: '13:02', youtubeId: 'Z1Wp-SgYXws', focus: 'OPT, BI-Rate, GWM, kredit selektif vs pajak, belanja negara & subsidi.' },
      { id: 'k11-5-v2', category: 'praktik', title: 'Simulasi Transmisi Kebijakan Moneter Kontraktif vs Ekspansif & Pengganda Uang', channel: 'Husna Nurdina', duration: '16:15', youtubeId: '_Nej9RgC7Mk', focus: 'Menghitung dampak perubahan GWM (k = 1/GWM) terhadap penciptaan uang giral.' },
      { id: 'k11-5-v3', category: 'praktik', title: 'Simulasi Kebijakan Fiskal & Multiplier Pengeluaran Pemerintah (kG & kTx)', channel: 'Roeang Belajar', duration: '13:02', youtubeId: 'Z1Wp-SgYXws', focus: 'Hubungan MPC, MPS dengan angka pengganda fiskal.' },
      { id: 'k11-5-v4', category: 'hots', title: 'Pembahasan Soal HOTS Bauran Kebijakan BI + Pemerintah Mengatasi Inflasi & Resesi', channel: 'Husna Nurdina', duration: '16:15', youtubeId: '_Nej9RgC7Mk', focus: 'Anti-tertukar menjual vs membeli SBI/SRBI pada Operasi Pasar Terbuka.' },
    ],
    'k11-6': [
      { id: 'k11-6-v1', category: 'konsep', title: 'Bedah Konsep Inti: 6 Fungsi APBN/APBD & Mekanisme Penyusunan bersama DPR', channel: 'Edcent', duration: '16:59', youtubeId: 'LH9iHoRhHGM', focus: 'Otorisasi, Perencanaan, Pengawasan, Alokasi, Distribusi & Stabilisasi.' },
      { id: 'k11-6-v2', category: 'praktik', title: 'Simulasi Struktur Pendapatan, Belanja Pusat, TKDD (DBH/DAU/DAK) & Pembiayaan', channel: 'Husna Nurdina', duration: '17:07', youtubeId: 'Vd1bAkXZvaY', focus: 'Membaca pos APBN-APBD dan menghitung keseimbangan primer serta defisit.' },
      { id: 'k11-6-v3', category: 'praktik', title: 'Langkah Hitungan Rasio Defisit terhadap PDB (Batas UU 3%) & SBN', channel: 'Edcent', duration: '16:59', youtubeId: 'LH9iHoRhHGM', focus: 'Analisis pembiayaan utang negara dan belanja wajib (mandatory spending).' },
      { id: 'k11-6-v4', category: 'hots', title: 'Pembahasan Soal HOTS Perbedaan DAU, DAK, DBH & Dampak Defisit APBN ke Pasar', channel: 'Husna Nurdina', duration: '17:07', youtubeId: 'Vd1bAkXZvaY', focus: 'Kasus crowding-out effect dan fungsi distribusi vs alokasi.' },
    ],
    'k11-7': [
      { id: 'k11-7-v1', category: 'konsep', title: 'Bedah Konsep Inti: Fungsi, Tarif Pajak (Progresif/Proporsional) & Sistem Pemungutan', channel: 'Husna Nurdina', duration: '25:39', youtubeId: 'f-HMvtcH710', focus: 'Budgeter vs Regulerend, Self Assessment vs Official Assessment, Pajak Pusat vs Daerah.' },
      { id: 'k11-7-v2', category: 'praktik', title: 'Langkah Hitungan PPh Pasal 21 Progresif (PTKP & Tarif UU HPP 5%–35%)', channel: 'Eduraya Teknologi', duration: '06:43', youtubeId: 'JC3lyq_ayYE', focus: 'Menghitung PKP status TK/0, K/1, K/3 dan pajak berlapis.' },
      { id: 'k11-7-v3', category: 'praktik', title: 'Langkah Hitungan PBB-P2 (NJOP, NJOPTKP, NJKP) & PPN 11%', channel: 'Husna Nurdina', duration: '25:39', youtubeId: 'f-HMvtcH710', focus: 'Latihan berjenjang menghitung PBB rumah/tanah dan faktur PPN.' },
      { id: 'k11-7-v4', category: 'hots', title: 'Pembahasan Soal HOTS PPh Berlapis (Lapisan 5% + 15% + 25%) & Jebakan PTKP', channel: 'Eduraya Teknologi', duration: '06:43', youtubeId: 'JC3lyq_ayYE', focus: 'Kesalahan umum menghitung pajak progresif tanpa memotong batas 60 juta.' },
    ],
    'k11-8': [
      { id: 'k11-8-v1', category: 'konsep', title: 'Bedah Konsep Inti: Faktor Pendorong, Manfaat & Kebijakan Perdagangan Internasional', channel: 'Edcent', duration: '26:06', youtubeId: 'Y5CATMbHApU', focus: 'Tarif bea masuk, kuota impor, subsidi ekspor, dumping & embargo.' },
      { id: 'k11-8-v2', category: 'praktik', title: 'Langkah Hitungan Teori Keunggulan Mutlak (Smith) & Komparatif (David Ricardo)', channel: 'Edcent', duration: '26:06', youtubeId: 'Y5CATMbHApU', focus: 'Menghitung Dasar Tukar Dalam Negeri (DTDN) dan keuntungan spesialisasi.' },
      { id: 'k11-8-v3', category: 'praktik', title: 'Simulasi Kurva Dampak Tarif Impor & Kuota terhadap Surplus Konsumen-Produsen', channel: 'Eduraya Teknologi', duration: '03:40', youtubeId: 'epShAA3-YeY', focus: 'Menghitung penerimaan pemerintah dari tarif dan deadweight loss.' },
      { id: 'k11-8-v4', category: 'hots', title: 'Pembahasan Soal HOTS Tabel Produksi 2 Negara & Batas Kurs Tukar Menguntungkan', channel: 'Edcent', duration: '26:06', youtubeId: 'Y5CATMbHApU', focus: 'Menentukan rentang harga ekspor agar kedua negara sama-sama untung.' },
    ],
    'k11-9': [
      { id: 'k11-9-v1', category: 'konsep', title: 'Bedah Konsep Inti: Neraca Pembayaran (Transaksi Berjalan, Modal, Finansial) & Devisa', channel: 'Ruang Edukatif', duration: '07:37', youtubeId: '17dGGvZNIFI', focus: 'Transaksi kredit (+) vs debit (−) serta sumber devisa umum vs kredit.' },
      { id: 'k11-9-v2', category: 'praktik', title: 'Langkah Hitungan Kurs Jual & Kurs Beli Valuta Asing (Anti Terbalik!)', channel: 'Edcent', duration: '21:32', youtubeId: 'phaD6317SWw', focus: 'Trik sudut pandang Bank/Money Changer pada wisata & impor-ekspor.' },
      { id: 'k11-9-v3', category: 'praktik', title: 'Simulasi Sistem Kurs Tetap, Mengambang Bebas & Terkendali (Depresiasi vs Devaluasi)', channel: 'Ruang Edukatif', duration: '07:37', youtubeId: '17dGGvZNIFI', focus: 'Dampak melemahnya Rupiah terhadap eksportir, importir, dan utang valas.' },
      { id: 'k11-9-v4', category: 'hots', title: 'Pembahasan Soal HOTS Konversi Kurs Dua Arah & Analisis Defisit Current Account', channel: 'Edcent', duration: '21:32', youtubeId: 'phaD6317SWw', focus: 'Menghitung sisa uang wisatawan yang ditukar bolak-balik USD ⇄ IDR.' },
    ],
    'k11-10': [
      { id: 'k11-10-v1', category: 'konsep', title: 'Bedah Konsep Inti: Pasar Perdana (IPO), Pasar Sekunder (BEI) & Instrumen Investasi', channel: 'Eduraya Teknologi', duration: '05:33', youtubeId: 'oJ6YRCQnHus', focus: 'Saham, obligasi, reksadana, sukuk serta peran OJK, KPEI, KSEI.' },
      { id: 'k11-10-v2', category: 'praktik', title: 'Simulasi Hitungan Capital Gain, Dividen & Perbandingan Kerja Sama Global (ASEAN–WTO–IMF)', channel: 'Eduraya Teknologi', duration: '03:40', youtubeId: 'epShAA3-YeY', focus: 'Menghitung return total saham & membedakan fungsi IMF vs World Bank.' },
      { id: 'k11-10-v3', category: 'hots', title: 'Pembahasan Soal HOTS Analisis Risiko-Return Portofolio & Dampak Kerja Sama Regional', channel: 'Portal Sekolah', duration: '19:30', youtubeId: 'DGGpElXCmcY', focus: 'Kasus aliran modal asing (FDI vs portofolio) di pasar modal Indonesia.' },
    ],

    /* ==================== KELAS 12 (9 BAB · 36 VIDEO) ==================== */
    'k12-1': [
      { id: 'k12-1-v1', category: 'konsep', title: 'Bedah Konsep Inti: Akuntansi sebagai Sistem Informasi & Pemakai Internal-Eksternal', channel: 'Biper Pusat', duration: '25:21', youtubeId: 'Ub8sE6cmGKs', focus: 'Kebutuhan informasi investor, kreditur, pemerintah, dan manajemen.' },
      { id: 'k12-1-v2', category: 'praktik', title: 'Simulasi Klasifikasi Akun (Riil vs Nominal), Kode Akun & Aturan Saldo Normal', channel: 'dewi noor sani', duration: '09:44', youtubeId: '_s6QryxaPdQ', focus: 'Menghafal kode 1–5 dan mekanisme saldo normal H-U-M-P-B.' },
      { id: 'k12-1-v3', category: 'praktik', title: 'Pemetaan 7 Bidang Spesialisasi & 4 Profesi Akuntan (Publik, Intern, Pemerintah, Pendidik)', channel: 'Biper Pusat', duration: '25:21', youtubeId: 'Ub8sE6cmGKs', focus: 'Contoh nyata peran Akuntan Publik (KAP) vs Akuntan Pemerintah (BPK).' },
      { id: 'k12-1-v4', category: 'hots', title: 'Pembahasan Soal HOTS Pelanggaran Prinsip Entitas, Basis Akrual & Karakteristik Kualitatif', channel: 'dewi noor sani', duration: '09:44', youtubeId: '_s6QryxaPdQ', focus: 'Studi kasus etika profesi akuntan dan keandalan laporan keuangan.' },
    ],
    'k12-2': [
      { id: 'k12-2-v1', category: 'konsep', title: 'Bedah Konsep Inti: Logika Keseimbangan Aset = Liabilitas + Ekuitas', channel: 'Biper Pusat', duration: '25:21', youtubeId: 'Ub8sE6cmGKs', focus: 'Mengapa setiap transaksi minimal menyentuh 2 akun agar selalu balance.' },
      { id: 'k12-2-v2', category: 'praktik', title: 'Simulasi Tabel Persamaan Dasar Akuntansi: Studi Kasus Penjahit Safitri', channel: 'dewi noor sani', duration: '09:44', youtubeId: '_s6QryxaPdQ', focus: 'Mencatat 10 transaksi riil dari setoran modal hingga prive ke tabel PDA.' },
      { id: 'k12-2-v3', category: 'praktik', title: 'Langkah Menyusun Laporan Laba Rugi, Perubahan Modal & Neraca dari Tabel PDA', channel: 'dewi noor sani', duration: '39:26', youtubeId: 'hD9jHl9bY4w', focus: 'Membaca kolom keterangan Modal untuk menyusun laporan keuangan.' },
      { id: 'k12-2-v4', category: 'hots', title: 'Pembahasan Soal HOTS Jebakan Pelunasan Piutang, Utang & Transaksi Campuran Tunai-Kredit', channel: 'ekopedia', duration: '1:03:35', youtubeId: 'RSbaJGd70QA', focus: 'Mengapa bayar utang dan beli peralatan tidak mengurangi Modal.' },
    ],
    'k12-3': [
      { id: 'k12-3-v1', category: 'konsep', title: 'Bedah Konsep Inti: Analisis Bukti Transaksi (Faktur, Kuitansi, Nota) & Aturan Debit-Kredit', channel: 'dewi noor sani', duration: '39:26', youtubeId: 'hD9jHl9bY4w', focus: 'Membedakan bukti transaksi tunai, kredit, dan memo internal.' },
      { id: 'k12-3-v2', category: 'praktik', title: 'Langkah Jurnal Umum & Posting Buku Besar (Bentuk T & Stafel 4 Kolom)', channel: 'ekopedia', duration: '1:03:35', youtubeId: 'RSbaJGd70QA', focus: 'Teknik mengisi kolom Ref dan menjaga saldo berjalan buku besar.' },
      { id: 'k12-3-v3', category: 'praktik', title: 'Simulasi Penyusunan Neraca Saldo & Deteksi Kesalahan Posting', channel: 'dewi noor sani', duration: '39:26', youtubeId: 'hD9jHl9bY4w', focus: 'Menguji keseimbangan total Debit dan Kredit akhir bulan.' },
      { id: 'k12-3-v4', category: 'hots', title: 'Pembahasan Soal HOTS Kesalahan Jurnal yang Tetap Seimbang di Neraca Saldo', channel: 'ekopedia', duration: '1:03:35', youtubeId: 'RSbaJGd70QA', focus: 'Analisis jurnal koreksi (salah akun vs salah nominal).' },
    ],
    'k12-4': [
      { id: 'k12-4-v1', category: 'konsep', title: 'Bedah Konsep Inti: 6 Akun Wajib Disesuaikan (AJP) pada Akhir Periode Jasa', channel: 'Akuntansi Pendidik', duration: '24:06', youtubeId: '5mPr1vaTWVo', focus: 'Perlengkapan, penyusutan, dibayar di muka, diterima di muka & akrual.' },
      { id: 'k12-4-v2', category: 'praktik', title: 'Langkah Pembuatan AJP Beban Dibayar di Muka: Pendekatan Harta vs Pendekatan Beban', channel: 'Akuntansi Pendidik', duration: '24:06', youtubeId: '5mPr1vaTWVo', focus: 'Trik cepat menentukan nominal yang sudah terpakai vs belum terpakai.' },
      { id: 'k12-4-v3', category: 'praktik', title: 'Simulasi Penyusunan Kertas Kerja (Worksheet 10 Kolom) Perusahaan Jasa', channel: 'dewi noor sani', duration: '1:15:55', youtubeId: 'CX57HM76WMc', focus: 'Memindahkan NSD ke kolom Laba Rugi vs kolom Neraca tanpa salah posisi.' },
      { id: 'k12-4-v4', category: 'hots', title: 'Pembahasan Soal HOTS Jebakan AJP Gaji Akrual, Prive di Kertas Kerja & Nilai Buku', channel: 'Akuntansi Pendidik', duration: '24:06', youtubeId: '5mPr1vaTWVo', focus: 'Mengecek kebenaran baris kertas kerja parsial (tipe soal UTBK).' },
    ],
    'k12-5': [
      { id: 'k12-5-v1', category: 'konsep', title: 'Bedah Konsep Inti: Keterkaitan Laba Rugi, Perubahan Modal & Neraca Perusahaan Jasa', channel: 'dewi noor sani', duration: '1:15:55', youtubeId: 'CX57HM76WMc', focus: 'Alur angka dari Laba Bersih → Modal Akhir → Neraca balance.' },
      { id: 'k12-5-v2', category: 'praktik', title: 'Langkah 4 Ayat Jurnal Penutup & Neraca Saldo Setelah Penutupan', channel: 'dewi noor sani', duration: '1:15:55', youtubeId: 'CX57HM76WMc', focus: 'Menutup Pendapatan, Beban, Ikhtisar L/R (Laba/Rugi) dan Prive.' },
      { id: 'k12-5-v3', category: 'praktik', title: 'Simulasi Jurnal Pembalik Awal Periode: 4 Jenis AJP yang Dibalik', channel: 'ekopedia', duration: '1:03:35', youtubeId: 'RSbaJGd70QA', focus: 'Membedakan AJP yang butuh jurnal pembalik vs yang tidak dibalik.' },
      { id: 'k12-5-v4', category: 'hots', title: 'Pembahasan Soal HOTS Menghitung Modal Awal, Pendapatan & Prive Tersembunyi', channel: 'ekopedia', duration: '1:03:35', youtubeId: 'RSbaJGd70QA', focus: 'Soal persamaan terbalik laporan perubahan modal dan akun riil.' },
    ],
    'k12-6': [
      { id: 'k12-6-v1', category: 'konsep', title: 'Bedah Konsep Inti: Karakteristik Perusahaan Dagang, Syarat 2/10 n/30 & FOB', channel: 'dewi noor sani', duration: '1:20:24', youtubeId: 'Oq6UY4q6x2U', focus: 'FOB Shipping Point vs Destination Point, sistem periodik vs perpetual.' },
      { id: 'k12-6-v2', category: 'praktik', title: 'Langkah Pencatatan 5 Jurnal Khusus Perusahaan Dagang (JB, JP, JKM, JKK, JU)', channel: 'Akuntansi Pendidik', duration: '1:17:03', youtubeId: 'xEDV8ZVTWIs', focus: 'Memilah 15 transaksi dagang ke 5 jurnal khusus dengan akurat.' },
      { id: 'k12-6-v3', category: 'praktik', title: 'Simulasi Rekapitulasi Jurnal Khusus & Posting Buku Besar Pembantu Utang-Piutang', channel: 'Akuntansi Pendidik', duration: '1:17:03', youtubeId: 'xEDV8ZVTWIs', focus: 'Mencocokkan daftar saldo piutang/utang dengan Buku Besar Utama.' },
      { id: 'k12-6-v4', category: 'hots', title: 'Pembahasan Soal HOTS Retur Kredit + Pelunasan dalam Masa Potongan Tunai', channel: 'dewi noor sani', duration: '1:20:24', youtubeId: 'Oq6UY4q6x2U', focus: 'Menghitung potongan 2% setelah dikurangi retur (bukan dari nilai faktur awal!).' },
    ],
    'k12-7': [
      { id: 'k12-7-v1', category: 'konsep', title: 'Bedah Konsep Inti: Struktur Pembelian Bersih, BTUD & Harga Pokok Penjualan (HPP)', channel: 'dewi noor sani', duration: '12:15', youtubeId: 'okgyt5WSit4', focus: 'Urutan komponen HPP dan bedanya dengan Beban Operasional.' },
      { id: 'k12-7-v2', category: 'praktik', title: 'Langkah AJP Persediaan Barang Dagang: Metode Ikhtisar L/R vs Metode HPP', channel: 'Akuntansi Pendidik', duration: '21:47', youtubeId: 'TIUO06OvA3g', focus: 'Perbandingan tuntas jurnal penyesuaian dua metode paling sering keluar.' },
      { id: 'k12-7-v3', category: 'praktik', title: 'Simulasi Penilaian Persediaan FIFO vs Average (Rata-Rata Tertimbang)', channel: 'dewi noor sani', duration: '12:15', youtubeId: 'okgyt5WSit4', focus: 'Menghitung nilai persediaan akhir & dampaknya terhadap laba saat inflasi.' },
      { id: 'k12-7-v4', category: 'hots', title: 'Pembahasan Soal HOTS Mencari Persediaan Akhir/Pembelian dari HPP Diketahui', channel: 'Akuntansi Pendidik', duration: '21:47', youtubeId: 'TIUO06OvA3g', focus: 'Analisis dampak salah hitung persediaan akhir terhadap laba 2 periode.' },
    ],
    'k12-8': [
      { id: 'k12-8-v1', category: 'konsep', title: 'Bedah Konsep Inti: Kertas Kerja 10 Kolom Dagang (Aturan Baris Ikhtisar L/R)', channel: 'Akuntansi Pendidik', duration: '21:47', youtubeId: 'TIUO06OvA3g', focus: 'Mengapa Debit & Kredit Ikhtisar L/R tidak boleh diselisihkan di NSD.' },
      { id: 'k12-8-v2', category: 'praktik', title: 'Langkah Menyusun Laporan Laba Rugi Multi-Step, Perubahan Modal & Neraca Dagang', channel: 'dewi noor sani', duration: '1:20:24', youtubeId: 'Oq6UY4q6x2U', focus: 'Memisahkan Penjualan Bersih, Laba Kotor, Beban Penjualan & Beban Umum.' },
      { id: 'k12-8-v3', category: 'praktik', title: 'Simulasi Jurnal Penutup Perusahaan Dagang & Neraca Saldo Setelah Penutupan', channel: 'Akuntansi Pendidik', duration: '1:17:03', youtubeId: 'xEDV8ZVTWIs', focus: 'Menutup Penjualan, Retur/Potongan Pembelian vs Pembelian & Retur Penjualan.' },
      { id: 'k12-8-v4', category: 'hots', title: 'Pembahasan Soal HOTS Jebakan Beban Angkut Penjualan vs Pembelian di Laba Kotor', channel: 'dewi noor sani', duration: '12:15', youtubeId: 'okgyt5WSit4', focus: 'Beban angkut penjualan masuk beban usaha, bukan pengurang penjualan bersih!' },
    ],
    'k12-9': [
      { id: 'k12-9-v1', category: 'konsep', title: 'Bedah Konsep Inti: Ekonomi Digital, E-Commerce (B2B/B2C/C2C) & Fintech BI vs OJK', channel: 'kejarcita', duration: '08:16', youtubeId: 'HIVWlZAHJvY', focus: 'Peta pengawasan Fintech Payment (BI) vs P2P Lending & Crowdfunding (OJK).' },
      { id: 'k12-9-v2', category: 'praktik', title: 'Simulasi Literasi Keuangan (50/30/20), Prinsip 2L & Analisis Net Profit Margin', channel: 'Kelas Aaranna', duration: '22:38', youtubeId: 'wqXitRwOxJU', focus: 'Menyusun anggaran bulanan sehat dan menilai rasio keuangan usaha.' },
      { id: 'k12-9-v3', category: 'hots', title: 'Bedah Soal HOTS UTBK-SNBT: Integrasi Kebijakan Moneter-Fiskal ke Laporan Keuangan', channel: 'Kelas Aaranna', duration: '22:38', youtubeId: 'wqXitRwOxJU', focus: 'Menghubungkan suku bunga, kurs valas, dan biaya modal perusahaan.' },
      { id: 'k12-9-v4', category: 'hots', title: 'Trik Cepat Menaklukkan Soal Analitis Multi-Pernyataan & Sebab-Akibat Ekonomi', channel: 'kejarcita', duration: '08:16', youtubeId: 'HIVWlZAHJvY', focus: 'Strategi eliminasi dan pengecekan logika kausalitas soal UTBK.' },
    ],
    'k12-10': [
      { id: 'k12-10-v1', category: 'konsep', title: 'Bedah Konsep Inti: Faktor Pendorong, Manfaat & Kebijakan Perdagangan Internasional', channel: 'Edcent', duration: '26:06', youtubeId: 'Y5CATMbHApU', focus: 'Tarif bea masuk, kuota impor, subsidi ekspor, dumping & embargo (Buku Paket XII Bab 2).' },
      { id: 'k12-10-v2', category: 'praktik', title: 'Langkah Hitungan Keunggulan Mutlak (Smith) & Komparatif (David Ricardo)', channel: 'Edcent', duration: '26:06', youtubeId: 'Y5CATMbHApU', focus: 'Menghitung Dasar Tukar Dalam Negeri (DTDN) dan spesialisasi saling menguntungkan.' },
      { id: 'k12-10-v3', category: 'praktik', title: 'Simulasi Neraca Pembayaran (BOP) & Konversi Kurs Jual-Beli Valuta Asing', channel: 'Edcent', duration: '21:32', youtubeId: 'phaD6317SWw', focus: 'Transaksi kredit/debit BOP & trik kurs sudut pandang Bank/Money Changer.' },
      { id: 'k12-10-v4', category: 'hots', title: 'Pembahasan Soal HOTS Kerja Sama Internasional (ASEAN, WTO, IMF) & Dampak Kurs', channel: 'Ruang Edukatif', duration: '07:37', youtubeId: '17dGGvZNIFI', focus: 'Analisis dampak depresiasi kurs dan peran lembaga kerja sama ekonomi dunia.' },
    ],
  };

  function shortChapterTitle(title) {
    return String(title || '').replace(/^Bab\s+\d+\s*:\s*/i, '').trim();
  }

  function buildChapterPdfs(ch) {
    const shortT = shortChapterTitle(ch.title);
    const tb = EK.data.textbookLibrary && typeof EK.data.textbookLibrary.getTextbookForChapter === 'function'
      ? EK.data.textbookLibrary.getTextbookForChapter(ch.id)
      : null;
    const list = [];
    if (tb) {
      list.push({
        id: tb.id,
        chapterId: ch.id,
        chapterNo: ch.no || ch.chapter_number || 1,
        chapterTitle: ch.title,
        grade: ch.kelas || ch.grade_level || 10,
        type: 'textbook',
        textbookId: tb.id,
        badge: `📘 Buku Paket Resmi · ${tb.badge}`,
        shortLabel: 'Buku Paket (PDF Bab)',
        icon: 'book-open',
        tone: 't-sky',
        pages: tb.pageCount,
        bookPageRange: tb.bookPageRange,
        sizeLabel: tb.sizeLabel,
        title: tb.title,
        subtitle: `${tb.bookPageRange} · ${tb.pageCount} hlm · ${tb.sizeLabel}`,
        fileName: tb.fileName,
        localPath: tb.localPath,
        storageUrl: tb.storageUrl,
      });
    }
    const csMeta = PDF_TYPES.cheatsheet;
    list.push({
      id: `${ch.id}-cheatsheet`,
      chapterId: ch.id,
      chapterNo: ch.no || ch.chapter_number || 1,
      chapterTitle: ch.title,
      grade: ch.kelas || ch.grade_level || 10,
      type: 'cheatsheet',
      badge: csMeta.badge,
      shortLabel: csMeta.shortLabel,
      icon: csMeta.icon,
      tone: csMeta.tone,
      pages: csMeta.pages,
      title: `Cheat Sheet Rumus & Poin Inti — ${shortT}`,
      subtitle: csMeta.desc,
      fileName: `EkoPuncak-Kls${ch.kelas || 10}-Bab${ch.no || 1}-cheatsheet.pdf`,
    });
    return list;
  }

  function enrichChapters() {
    const chapters = EK.data.chapters || [];
    chapters.forEach((ch) => {
      const rawVids = CHAPTER_VIDEOS_MAP[ch.id] || [];
      ch.videos = rawVids.map((v, idx) => {
        const catMeta = VIDEO_CATEGORIES[v.category] || VIDEO_CATEGORIES.konsep;
        return {
          ...v,
          index: idx + 1,
          chapterId: ch.id,
          chapterTitle: ch.title,
          grade: ch.kelas || ch.grade_level || 10,
          categoryLabel: catMeta.shortLabel,
          categoryBadge: catMeta.badge,
          categoryPill: catMeta.pill,
          categoryTone: catMeta.tone,
          url: `https://www.youtube.com/watch?v=${v.youtubeId}`,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(v.youtubeId)}?rel=0&modestbranding=1`,
          xpReward: 20,
        };
      });
      ch.textbook = EK.data.textbookLibrary && typeof EK.data.textbookLibrary.getTextbookForChapter === 'function'
        ? EK.data.textbookLibrary.getTextbookForChapter(ch.id)
        : null;
      ch.pdfs = buildChapterPdfs(ch);
      /* Pertahankan kompatibilitas primary/secondary dengan video[0] & video[1] */
      if (ch.videos[0] && !ch.primary_youtube_id) {
        ch.primary_youtube_id = ch.videos[0].youtubeId;
        ch.primary_video_title = ch.videos[0].title;
        ch.primary_video_channel = ch.videos[0].channel;
        ch.primary_video_duration = ch.videos[0].duration;
        ch.primary_video_url = ch.videos[0].url;
      }
      if (ch.videos[1] && !ch.secondary_youtube_id) {
        ch.secondary_youtube_id = ch.videos[1].youtubeId;
        ch.secondary_video_title = ch.videos[1].title;
        ch.secondary_video_channel = ch.videos[1].channel;
        ch.secondary_video_duration = ch.videos[1].duration;
        ch.secondary_video_url = ch.videos[1].url;
      }
    });
  }

  enrichChapters();

  EK.data.curriculum = {
    VIDEO_CATEGORIES,
    PDF_TYPES,
    enrichChapters,
    getChaptersByGrade(grade) {
      const g = Number(grade) || 10;
      return (EK.data.chapters || []).filter((c) => Number(c.kelas || c.grade_level) === g);
    },
    getVideosByGrade(grade) {
      return this.getChaptersByGrade(grade).flatMap((c) => c.videos || []);
    },
    getAllVideos() {
      return (EK.data.chapters || []).flatMap((c) => c.videos || []);
    },
    getVideoById(videoId) {
      return this.getAllVideos().find((v) => v.id === videoId) || null;
    },
    getPdfsByGrade(grade) {
      return this.getChaptersByGrade(grade).flatMap((c) => c.pdfs || []);
    },
    getAllPdfs() {
      return (EK.data.chapters || []).flatMap((c) => c.pdfs || []);
    },
    getPdfById(pdfId) {
      return this.getAllPdfs().find((p) => p.id === pdfId) || null;
    },
    getGradeStats(grade) {
      const g = Number(grade) || 10;
      const chs = this.getChaptersByGrade(g);
      const vids = chs.flatMap((c) => c.videos || []);
      const pdfs = chs.flatMap((c) => c.pdfs || []);
      const hotsCount = EK.data.hotsBank && typeof EK.data.hotsBank.getPackagesByGrade === 'function'
        ? EK.data.hotsBank.getPackagesByGrade(g).reduce((a, p) => a + (p.totalQuestions || 0), 0)
        : (g === 10 ? 420 : g === 11 ? 440 : 660);
      return {
        grade: g,
        chapters: chs.length,
        videos: vids.length,
        pdfs: pdfs.length,
        hotsCount,
      };
    },
  };
})();
