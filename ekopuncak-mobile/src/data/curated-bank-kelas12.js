/* ==========================================================================
   EkoPuncak Mobile — Bank Soal Terkurasi Kelas 12 (72 Soal Unik)
   Disinkronkan 100% dari Web src/data/curated-bank-kelas12.js
   ========================================================================== */
export const CURATED_BANK_KELAS12 = [
  {
    "id": "k12-cur-01",
    "conceptKey": "g12:bab1:alur-sistem-informasi-akuntansi-keputusan",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Sistem Informasi Akuntansi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut menampilkan rangkaian kerja akuntansi sebagai sistem informasi keuangan. Tujuan akhir dari seluruh proses identifikasi, pencatatan, dan pengikhtisaran transaksi keuangan tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Kerja Akuntansi sebagai Sistem Informasi",
      "caption": "Transformasi data transaksi mentah menjadi laporan keuangan yang dapat dipertanggungjawabkan.",
      "data": {
        "diagramKind": "accounting_cycle"
      }
    },
    "options": [
      "Menyediakan informasi keuangan yang relevan dan andal sebagai dasar pengambilan keputusan ekonomi bagi pemakai internal maupun eksternal",
      "Menghilangkan seluruh kewajiban pembayaran pajak perusahaan kepada negara",
      "Menentukan harga jual eceran tertinggi barang kebutuhan pokok di pasar tradisional",
      "Menghapus kebutuhan audit eksternal pada perusahaan terbuka di bursa efek",
      "Memastikan seluruh transaksi perusahaan hanya dicatat ketika kas fisik diterima tanpa bukti"
    ],
    "answerIndex": 0,
    "formulaHint": "Akuntansi sebagai sistem informasi: Input (bukti transaksi) → Proses (jurnal, buku besar, penyesuaian) → Output (laporan keuangan untuk pengambilan keputusan).",
    "solution": [
      "Akuntansi berperan mengolah data keuangan historis secara sistematis menjadi laporan keuangan (Laba Rugi, Perubahan Ekuitas, Posisi Keuangan, Arus Kas).",
      "Output laporan keuangan tersebut digunakan oleh manajemen (internal) dan investor, kreditor, serta pemerintah (eksternal) untuk mengambil keputusan ekonomi yang rasional."
    ]
  },
  {
    "id": "k12-cur-02",
    "conceptKey": "g12:bab1:pemakai-informasi-akuntansi-internal-eksternal",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Pemakai Informasi Akuntansi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memetakan lima pihak pemakai laporan keuangan perusahaan beserta contoh keputusan yang mereka ambil. Pasangan pihak pemakai EKSTERNAL dan kegunaan informasi akuntansi yang paling tepat ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Pemakai Informasi Akuntansi & Fokus Keputusan Ekonomi",
      "caption": "Bedakan pemakai internal (manajemen) dan pemakai eksternal perusahaan.",
      "headers": [
        "No",
        "Pemakai Informasi",
        "Fokus Penggunaan Laporan Keuangan"
      ],
      "rows": [
        [
          "(1)",
          "Bank / Kreditor",
          "Menilai kemampuan perusahaan melunasi pokok pinjaman dan bunga tepat waktu"
        ],
        [
          "(2)",
          "Investor Pasar Modal",
          "Menganalisis prospek laba dan dividen untuk memutuskan beli, tahan, atau jual saham"
        ],
        [
          "(3)",
          "Direktur Operasional",
          "Menyusun efisiensi anggaran biaya produksi dan strategi ekspansi internal"
        ],
        [
          "(4)",
          "Direktorat Jenderal Pajak",
          "Memverifikasi besarnya Penghasilan Kena Pajak dan kepatuhan pelaporan SPT"
        ]
      ]
    },
    "options": [
      "(1), (2), dan (3)",
      "(1), (2), dan (4)",
      "(1), (3), dan (4)",
      "(2), (3), dan (4)",
      "(3) dan (4) saja"
    ],
    "answerIndex": 1,
    "formulaHint": "Pemakai Internal = Manajemen/Direksi. Pemakai Eksternal = Investor, Kreditor/Bank, Pemerintah/DJP, Pemasok, Karyawan/Serikat Pekerja, Masyarakat.",
    "solution": [
      "(1) Bank/Kreditor adalah pihak eksternal yang mengevaluasi likuiditas dan solvabilitas calon debitur.",
      "(2) Investor adalah pihak eksternal yang menilai profitabilitas serta risiko penanaman modal.",
      "(4) DJP/Pemerintah adalah pihak eksternal yang menetapkan dan mengawasi kewajiban perpajakan. Sementara (3) Direktur Operasional adalah pihak INTERNAL."
    ]
  },
  {
    "id": "k12-cur-03",
    "conceptKey": "g12:bab1:profesi-dan-bidang-spesialisasi-akuntansi",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pemetaan Profesi & Bidang Spesialisasi Akuntansi Modern",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah kesesuaian bidang spesialisasi dan profesi akuntansi berikut dalam praktik bisnis modern!",
    "statements": [
      {
        "text": "Akuntan Publik (CPA) bekerja secara independen di Kantor Akuntan Publik (KAP) untuk memeriksa kewajaran laporan keuangan perusahaan dan memberikan opini audit.",
        "answer": true,
        "explanation": "Independensi adalah syarat mutlak akuntan publik agar opini audit dipercaya investor dan kreditor."
      },
      {
        "text": "Bidang Akuntansi Biaya (Cost Accounting) berfokus menghitung, menganalisis, dan mengendalikan biaya produksi per unit produk pada perusahaan manufaktur.",
        "answer": true,
        "explanation": "Akuntansi biaya membantu manajemen menetapkan harga pokok produksi dan menekan pemborosan pabrik."
      },
      {
        "text": "Bidang Akuntansi Manajemen menyusun laporan keuangan khusus untuk pihak internal perusahaan guna mendukung perencanaan anggaran dan pengambilan keputusan operasional.",
        "answer": true,
        "explanation": "Laporan akuntansi manajemen bersifat fleksibel, berorientasi masa depan, dan ditujukan bagi manajer internal."
      },
      {
        "text": "Akuntan Internal perusahaan diperbolehkan menerbitkan opini audit independen bagi publik atas laporan keuangan perusahaannya sendiri.",
        "answer": false,
        "explanation": "Opini audit eksternal yang independen hanya boleh diberikan oleh Akuntan Publik (KAP) di luar struktur perusahaan."
      }
    ],
    "formulaHint": "Akuntan Publik = auditor independen eksternal; Akuntan Internal = bekerja di dalam perusahaan; Akuntan Pemerintah = BPK/BPKP/kementerian; Akuntan Pendidik = guru/dosen.",
    "solution": [
      "(1) Benar — Akuntan Publik memberikan jasa asurans/audit independen atas kewajaran laporan keuangan.",
      "(2) Benar — Akuntansi biaya menghitung harga pokok produksi dan efisiensi penggunaan bahan, tenaga kerja, serta overhead.",
      "(3) Benar — Akuntansi manajemen fokus menyediakan analisis biaya-manfaat dan anggaran bagi manajer internal.",
      "(4) Salah — Auditor eksternal wajib independen sehingga tidak boleh berasal dari karyawan internal perusahaan yang diaudit."
    ]
  },
  {
    "id": "k12-cur-04",
    "conceptKey": "g12:bab1:karakteristik-kualitatif-sak-dan-prinsip-entitas",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / UTBK Ekonomi — Prinsip Dasar & Kualitas Laporan Keuangan SAK",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Evaluasilah kebenaran pernyataan mengenai Standar Akuntansi Keuangan (SAK), prinsip dasar akuntansi, dan karakteristik kualitatif laporan keuangan berikut!",
    "statements": [
      {
        "text": "Prinsip Kesatuan Usaha (Business Entity Concept) mengharuskan pencatatan keuangan bisnis dipisahkan secara tegas dari pengeluaran pribadi pemilik usaha.",
        "answer": true,
        "explanation": "Pencampuran kas pribadi dan kas usaha melanggar prinsip entitas bisnis dan membuat laba usaha tidak akurat."
      },
      {
        "text": "Karakteristik \"Dapat Dibandingkan (Comparability)\" menuntut perusahaan menerapkan metode akuntansi secara konsisten antarperiode agar kinerja tahun ini dapat dibandingkan dengan tahun sebelumnya.",
        "answer": true,
        "explanation": "Konsistensi metode (misalnya metode penyusutan) memungkinkan analisis tren antarperiode maupun antarperusahaan."
      },
      {
        "text": "Karakteristik \"Relevan (Relevance)\" berarti informasi keuangan mampu memengaruhi keputusan ekonomi pengguna melalui nilai prediktif dan/atau nilai konfirmatori.",
        "answer": true,
        "explanation": "Relevansi dan representasi tepat adalah dua karakteristik kualitatif fundamental dalam SAK."
      },
      {
        "text": "Prinsip Biaya Historis (Historical Cost) mewajibkan perusahaan selalu mengubah nilai perolehan tanah di pembukuan setiap minggu mengikuti rumor harga pasar.",
        "answer": false,
        "explanation": "Biaya historis justru mencatat aset sebesar harga perolehan aktual berdasarkan bukti transaksi objektif saat pembelian."
      }
    ],
    "formulaHint": "Kualitas Fundamental SAK: Relevan & Representasi Tepat (Andal). Kualitas Peningkat: Dapat Dibandingkan, Dapat Diverifikasi, Tepat Waktu, Dapat Dipahami.",
    "solution": [
      "(1) Benar — Business Entity Concept memisahkan aset, utang, dan beban usaha dari keuangan pribadi pemilik.",
      "(2) Benar — Konsistensi penerapan kebijakan akuntansi mewujudkan daya banding (comparability).",
      "(3) Benar — Informasi relevan membantu pemakai mengevaluasi masa lalu (konfirmatori) dan memprediksi masa depan (prediktif).",
      "(4) Salah — Prinsip biaya historis mencatat aset berdasarkan harga perolehan objektif saat transaksi terjadi."
    ]
  },
  {
    "id": "k12-cur-05",
    "conceptKey": "g12:bab1:kode-etik-akuntan-integritas-objektivitas-startup",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Etika Profesi Akuntan di Startup",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Seorang akuntan di sebuah startup e-commerce diminta direktur untuk mencatat pesanan fiktif senilai Rp500 juta sebagai pendapatan agar valuasi perusahaan tampak tinggi di depan calon investor. Evaluasilah tindakan tersebut menurut Kode Etik Akuntan Indonesia!",
    "statements": [
      {
        "text": "Mencatat pendapatan fiktif melanggar prinsip Integritas karena akuntan wajib bersikap jujur dan lugas serta tidak boleh dikaitkan dengan laporan yang menyesatkan.",
        "answer": true,
        "explanation": "Integritas mewajibkan akuntan menolak manipulasi angka laporan keuangan dalam bentuk apa pun."
      },
      {
        "text": "Menuruti tekanan atasan untuk merekayasa laporan demi bonus akhir tahun melanggar prinsip Objektivitas karena keputusan profesional terpengaruh benturan kepentingan.",
        "answer": true,
        "explanation": "Objektivitas menuntut pertimbangan profesional bebas dari bias, konflik kepentingan, atau tekanan pihak lain."
      },
      {
        "text": "Prinsip Kerahasiaan (Confidentiality) melarang akuntan membocorkan data keuangan klien ke kompetitor untuk keuntungan pribadi, kecuali ada kewajiban hukum/profesional.",
        "answer": true,
        "explanation": "Data internal klien harus dijaga kerahasiaannya dan tidak boleh disalahgunakan."
      },
      {
        "text": "Manipulasi laporan keuangan diperbolehkan oleh kode etik selama perusahaan masih berstatus rintisan (startup) dan belum melantai di Bursa Efek Indonesia.",
        "answer": false,
        "explanation": "Kode etik akuntan dan kejujuran pelaporan keuangan berlaku universal untuk semua entitas bisnis, baik UMKM, startup, maupun perusahaan publik."
      }
    ],
    "formulaHint": "5 Prinsip Dasar Kode Etik Akuntan: Integritas, Objektivitas, Kompetensi & Kehati-hatian Profesional, Kerahasiaan, dan Perilaku Profesional.",
    "solution": [
      "(1) Benar — Pencatatan fiktif adalah pelanggaran berat terhadap prinsip Integritas.",
      "(2) Benar — Tunduk pada tekanan atau konflik kepentingan mencederai prinsip Objektivitas.",
      "(3) Benar — Kerahasiaan mewajibkan akuntan menjaga informasi perusahaan dari kebocoran tidak sah.",
      "(4) Salah — Rekayasa laporan keuangan (window dressing/fraud) selalu dilarang tanpa memandang skala atau status perusahaan."
    ]
  },
  {
    "id": "k12-cur-06",
    "conceptKey": "g12:bab2:keseimbangan-persamaan-dasar-akuntansi-bengkel",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 2: Persamaan Dasar Akuntansi)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memuat rekapitulasi saldo akhir komponen Persamaan Dasar Akuntansi Bengkel Kreatif Nusantara pada akhir bulan pertama operasi. Berdasarkan prinsip keseimbangan Aset = Liabilitas + Ekuitas, berapakah saldo Modal Pemilik (X) yang tepat?",
    "media": {
      "type": "table",
      "title": "Ringkasan Posisi Persamaan Dasar Akuntansi Bengkel Kreatif",
      "caption": "Total sisi Aset wajib selalu sama dengan Total Liabilitas + Ekuitas.",
      "headers": [
        "Kelompok Akun",
        "Nama Akun",
        "Saldo (Rp)"
      ],
      "rows": [
        [
          "Aset",
          "Kas",
          "Rp25.000.000"
        ],
        [
          "Aset",
          "Piutang Usaha",
          "Rp8.000.000"
        ],
        [
          "Aset",
          "Perlengkapan Bengkel",
          "Rp3.000.000"
        ],
        [
          "Aset",
          "Peralatan Bengkel",
          "Rp34.000.000"
        ],
        [
          "Liabilitas",
          "Utang Usaha",
          "Rp18.000.000"
        ],
        [
          "Ekuitas",
          "Modal Pemilik",
          "X = ..."
        ]
      ]
    },
    "options": [
      "Rp48.000.000",
      "Rp50.000.000",
      "Rp52.000.000",
      "Rp56.000.000",
      "Rp88.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Persamaan Dasar Akuntansi: Aset = Liabilitas + Ekuitas → Ekuitas = Total Aset - Total Liabilitas.",
    "solution": [
      "Jumlahkan seluruh komponen Aset: Kas (Rp25.000.000) + Piutang (Rp8.000.000) + Perlengkapan (Rp3.000.000) + Peralatan (Rp34.000.000) = Rp70.000.000.",
      "Kurangkan Liabilitas (Utang Usaha Rp18.000.000) dari Total Aset: Modal Pemilik = Rp70.000.000 - Rp18.000.000 = Rp52.000.000.",
      "Verifikasi keseimbangan: Aset (Rp70.000.000) = Liabilitas (Rp18.000.000) + Ekuitas (Rp52.000.000)."
    ]
  },
  {
    "id": "k12-cur-07",
    "conceptKey": "g12:bab2:analisis-transaksi-pendapatan-campuran-tunai-kredit",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Akuntansi — Analisis Transaksi Campuran PDA",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Studio Desain Grafis Karsa telah menyelesaikan seluruh proyek rebranding klien senilai Rp10.000.000. Klien membayar tunai Rp6.000.000 saat serah terima, sedangkan sisanya Rp4.000.000 akan dilunasi 30 hari kemudian. Tabel analisis dampak transaksi terhadap Persamaan Dasar Akuntansi yang 100% TEPAT adalah baris...",
    "media": {
      "type": "table",
      "title": "Alternatif Pencatatan Transaksi Pendapatan Jasa Campuran",
      "caption": "Proyek sudah selesai 100% sehingga seluruh pendapatan diakui pada saat penyerahan (accrual basis).",
      "headers": [
        "Baris",
        "Kas",
        "Piutang Usaha",
        "Utang Usaha",
        "Ekuitas (Modal)"
      ],
      "rows": [
        [
          "(1)",
          "+Rp6.000.000",
          "Rp0",
          "+Rp4.000.000",
          "+Rp2.000.000"
        ],
        [
          "(2)",
          "+Rp6.000.000",
          "+Rp4.000.000",
          "Rp0",
          "+Rp6.000.000"
        ],
        [
          "(3)",
          "+Rp6.000.000",
          "+Rp4.000.000",
          "Rp0",
          "+Rp10.000.000"
        ],
        [
          "(4)",
          "+Rp10.000.000",
          "-Rp4.000.000",
          "Rp0",
          "+Rp6.000.000"
        ],
        [
          "(5)",
          "+Rp6.000.000",
          "Rp0",
          "-Rp4.000.000",
          "+Rp10.000.000"
        ]
      ]
    },
    "options": [
      "Baris (1)",
      "Baris (2)",
      "Baris (3)",
      "Baris (4)",
      "Baris (5)"
    ],
    "answerIndex": 2,
    "formulaHint": "Basis Akrual: pendapatan diakui saat jasa selesai diserahkan meski sebagian pembayaran belum diterima tunai (menjadi Piutang Usaha).",
    "solution": [
      "Karena jasa telah selesai 100%, perusahaan berhak mengakui pendapatan penuh Rp10.000.000 yang menambah Ekuitas (+Rp10.000.000).",
      "Pada sisi Aset, pembayaran tunai menambah Kas (+Rp6.000.000) dan sisa tagihan menambah Piutang Usaha (+Rp4.000.000).",
      "Total kenaikan Aset (+Rp6.000.000 + Rp4.000.000 = +Rp10.000.000) seimbang tepat dengan kenaikan Ekuitas (+Rp10.000.000) pada Baris (3)."
    ]
  },
  {
    "id": "k12-cur-08",
    "conceptKey": "g12:bab2:rekayasa-balik-laba-bersih-dari-perubahan-aset-liabilitas",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Rekayasa Balik Ekuitas & Laba Usaha Laundry",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menunjukkan perbandingan posisi Aset dan Liabilitas usaha Laundry Ekspres pada awal dan akhir tahun 2025. Sepanjang tahun 2025, pemilik melakukan tambahan setoran modal sebesar Rp15.000.000 dan mengambil prive untuk keperluan pribadi Rp5.000.000. Berapakah besar Laba Bersih usaha selama tahun 2025?",
    "media": {
      "type": "table",
      "title": "Posisi Keuangan Awal & Akhir Tahun 2025 Laundry Ekspres",
      "caption": "Hitung Modal Awal dan Modal Akhir lebih dulu menggunakan persamaan Aset - Liabilitas.",
      "headers": [
        "Komponen Posisi Keuangan",
        "1 Januari 2025",
        "31 Desember 2025"
      ],
      "rows": [
        [
          "Total Aset",
          "Rp120.000.000",
          "Rp168.000.000"
        ],
        [
          "Total Liabilitas",
          "Rp45.000.000",
          "Rp53.000.000"
        ]
      ]
    },
    "options": [
      "Rp20.000.000",
      "Rp25.000.000",
      "Rp30.000.000",
      "Rp35.000.000",
      "Rp40.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Modal Akhir = Modal Awal + Setoran Tambahan + Laba Bersih - Prive.",
    "solution": [
      "Hitung Modal Awal (1 Jan): Rp120.000.000 - Rp45.000.000 = Rp75.000.000.",
      "Hitung Modal Akhir (31 Des): Rp168.000.000 - Rp53.000.000 = Rp115.000.000.",
      "Substitusikan ke rumus perubahan modal: Rp115.000.000 = Rp75.000.000 + Rp15.000.000 + Laba Bersih - Rp5.000.000.",
      "Rp115.000.000 = Rp85.000.000 + Laba Bersih → Laba Bersih = Rp30.000.000."
    ]
  },
  {
    "id": "k12-cur-09",
    "conceptKey": "g12:bab2:komposisi-neraca-awal-aset-liabilitas-ekuitas",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / UTBK Ekonomi — Struktur Pendanaan Aset & Liabilitas",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan struktur laporan posisi keuangan sebuah perusahaan jasa konsultasi (dalam Rp juta): Aset Lancar Rp60 juta, Aset Tetap Rp140 juta, dan Total Liabilitas Rp70 juta. Berdasarkan Persamaan Dasar Akuntansi, besarnya Ekuitas pemilik serta porsi pendanaan aset yang berasal dari modal sendiri adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Komposisi Posisi Keuangan Perusahaan Jasa (Rp Juta)",
      "caption": "Total Aset = Aset Lancar + Aset Tetap = Liabilitas + Ekuitas.",
      "data": {
        "labels": [
          "Aset Lancar",
          "Aset Tetap",
          "Liabilitas",
          "Ekuitas"
        ],
        "values": [
          60,
          140,
          70,
          130
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Ekuitas Rp200 juta; perusahaan tidak memiliki kewajiban utang kepada pihak eksternal",
      "Ekuitas Rp130 juta; 35% total aset didanai dari modal sendiri dan 65% dari utang bank",
      "Ekuitas Rp70 juta; perusahaan berada dalam kondisi bangkrut karena aset lancar lebih kecil dari utang",
      "Ekuitas Rp130 juta; 65% total aset perusahaan didanai dari modal sendiri (ekuitas) dan 35% dari utang",
      "Ekuitas Rp80 juta; total aset perusahaan hanya sebesar Rp150 juta"
    ],
    "answerIndex": 3,
    "formulaHint": "Total Aset = Aset Lancar + Aset Tetap. Porsi Ekuitas = (Ekuitas ÷ Total Aset) × 100%.",
    "solution": [
      "Total Aset = Rp60 juta + Rp140 juta = Rp200 juta.",
      "Ekuitas = Total Aset - Liabilitas = Rp200 juta - Rp70 juta = Rp130 juta (cocok dengan batang grafik).",
      "Persentase pendanaan modal sendiri = (Rp130 juta ÷ Rp200 juta) × 100% = 65%, sedangkan porsi utang sebesar 35%."
    ]
  },
  {
    "id": "k12-cur-10",
    "conceptKey": "g12:bab2:alur-pengaruh-pendapatan-beban-prive-ke-ekuitas",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pemetaan Unsur Penambah & Pengurang Ekuitas",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut memperlihatkan empat transaksi yang secara langsung mengubah saldo Ekuitas (Modal Pemilik) pada Persamaan Dasar Akuntansi. Dua unsur yang bersifat MENAMBAH Ekuitas dan dua unsur yang bersifat MENGURANGI Ekuitas secara berurutan adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Pengaruh Transaksi Terhadap Ekuitas Pemilik",
      "caption": "Ekuitas bertumbuh oleh investasi/pendapatan dan berkurang oleh beban/prive.",
      "data": {
        "steps": [
          "Modal Awal",
          "+Setor & Laba",
          "-Beban & Prive",
          "Modal Akhir"
        ]
      }
    },
    "options": [
      "Penambah: Utang Bank dan Beban Gaji; Pengurang: Pendapatan Jasa dan Kas",
      "Penambah: Pembelian Peralatan Kredit dan Beban Listrik; Pengurang: Setoran Modal dan Utang Usaha",
      "Penambah: Prive Pemilik dan Pembelian Tunai; Pengurang: Pelunasan Piutang dan Pendapatan",
      "Penambah: Setoran Investasi Pemilik dan Pendapatan Jasa; Pengurang: Beban Usaha dan Prive (pengambilan pribadi)",
      "Penambah: Pendapatan Diterima di Muka dan Utang Usaha; Pengurang: Aset Tetap dan Kas"
    ],
    "answerIndex": 3,
    "formulaHint": "Ekuitas (+) = Setoran Modal + Pendapatan. Ekuitas (-) = Beban + Prive.",
    "solution": [
      "Setoran modal pemilik dan perolehan pendapatan usaha meningkatkan nilai kekayaan bersih pemilik (Ekuitas bertambah).",
      "Sebaliknya, timbulnya beban operasional (gaji, listrik, sewa) dan pengambilan prive untuk kepentingan pribadi pemilik mengurangi Ekuitas."
    ]
  },
  {
    "id": "k12-cur-11",
    "conceptKey": "g12:bab2:dampak-empat-transaksi-kunci-pada-persamaan-akuntansi",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Akuntansi — Analisis Pengaruh Transaksi PDA",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah analisis pengaruh empat transaksi berikut terhadap keseimbangan Persamaan Dasar Akuntansi (Aset = Liabilitas + Ekuitas)!",
    "statements": [
      {
        "text": "Menerima pelunasan piutang usaha dari pelanggan secara tunai Rp3.000.000 menyebabkan Kas bertambah Rp3.000.000 dan Piutang Usaha berkurang Rp3.000.000 tanpa mengubah total Aset maupun Ekuitas.",
        "answer": true,
        "explanation": "Pelunasan piutang hanya mengubah komposisi antar-aset (piutang berubah menjadi kas); pendapatan sudah diakui saat jasa diserahkan sebelumnya."
      },
      {
        "text": "Membeli mesin fotokopi secara kredit Rp12.000.000 mengakibatkan Aset (Peralatan) bertambah Rp12.000.000 dan Liabilitas (Utang Usaha) bertambah Rp12.000.000.",
        "answer": true,
        "explanation": "Pembelian aset secara kredit memperbesar sisi Aset sekaligus Liabilitas secara seimbang."
      },
      {
        "text": "Membayar utang usaha sebesar Rp4.000.000 secara tunai akan menurunkan Aset (Kas) Rp4.000.000 dan menurunkan Liabilitas (Utang Usaha) Rp4.000.000.",
        "answer": true,
        "explanation": "Pelunasan utang mengurangi kas dan menghapus kewajiban dalam nominal identik."
      },
      {
        "text": "Pengambilan uang kas perusahaan sebesar Rp2.000.000 oleh pemilik untuk biaya liburan keluarga (Prive) dicatat sebagai penambah Liabilitas perusahaan.",
        "answer": false,
        "explanation": "Prive mengurangi Kas (Aset -Rp2 jt) dan mengurangi Ekuitas pemilik (-Rp2 jt), bukan menambah Liabilitas."
      }
    ],
    "formulaHint": "Pelunasan piutang = ubah komposisi Aset saja. Beli kredit = Aset(+) & Utang(+). Bayar utang = Aset(-) & Utang(-). Prive = Aset(-) & Ekuitas(-).",
    "solution": [
      "(1) Benar — Pelunasan piutang tidak menambah pendapatan lagi, melainkan menggeser Piutang menjadi Kas.",
      "(2) Benar — Peralatan bertambah dan Utang Usaha bertambah dalam jumlah sama.",
      "(3) Benar — Kas berkurang bersamaan dengan berkurangnya Utang Usaha.",
      "(4) Salah — Prive mengurangi Aset (Kas) dan mengurangi Ekuitas, bukan menambah utang."
    ]
  },
  {
    "id": "k12-cur-12",
    "conceptKey": "g12:bab2:beban-dibayar-di-muka-vs-pendapatan-diterima-di-muka",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Perbedaan Akun Dibayar di Muka vs Diterima di Muka",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Siswa kerap tertukar antara \"Beban Dibayar di Muka\" dan \"Pendapatan Diterima di Muka\" dalam Persamaan Dasar Akuntansi. Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Sewa Gedung Dibayar di Muka untuk 12 bulan ke depan dicatat sebagai ASET (Harta Lancar) karena perusahaan memiliki hak manfaat menggunakan gedung tersebut di masa mendatang.",
        "answer": true,
        "explanation": "Prepaid Expense (Beban Dibayar di Muka) adalah aset hingga manfaatnya terpakai seiring waktu."
      },
      {
        "text": "Uang muka berlangganan kursus 6 bulan yang sudah dibayar siswa di awal (Pendapatan Diterima di Muka) dicatat lembaga kursus sebagai LIABILITAS (Utang) sebelum kelas dilaksanakan.",
        "answer": true,
        "explanation": "Unearned Revenue adalah kewajiban menyerahkan jasa di masa depan; baru menjadi pendapatan saat jasa diberikan."
      },
      {
        "text": "Apabila perusahaan menerima uang muka jasa Rp5.000.000 sebelum pekerjaan dimulai, sisi Aset (Kas) naik Rp5.000.000 dan sisi Liabilitas (Pendapatan Diterima di Muka) naik Rp5.000.000.",
        "answer": true,
        "explanation": "Basis akrual belum mengakui uang muka tersebut sebagai ekuitas/pendapatan sampai kewajiban jasa ditunaikan."
      },
      {
        "text": "Asuransi Dibayar di Muka dan Iklan Dibayar di Muka merupakan akun Liabilitas Jangka Pendek yang mengurangi Ekuitas saat awal pembayaran.",
        "answer": false,
        "explanation": "Keduanya adalah akun ASET lancar (hak manfaat masa depan), bukan liabilitas."
      }
    ],
    "formulaHint": "Dibayar di Muka (Prepaid) = ASET. Diterima di Muka (Unearned) = LIABILITAS. Masih Harus Dibayar (Accrued Expense) = LIABILITAS. Masih Harus Diterima (Accrued Revenue) = ASET (Piutang).",
    "solution": [
      "(1) Benar — Beban dibayar di muka adalah aset lancar berupa hak atas manfaat jasa di masa depan.",
      "(2) Benar — Pendapatan diterima di muka adalah kewajiban/liabilitas untuk menyerahkan barang/jasa di periode mendatang.",
      "(3) Benar — Kas (+) Rp5 juta diseimbangkan oleh Pendapatan Diterima di Muka (+) Rp5 juta di sisi Liabilitas.",
      "(4) Salah — Asuransi dan Iklan Dibayar di Muka adalah Aset Lancar, bukan liabilitas."
    ]
  },
  {
    "id": "k12-cur-13",
    "conceptKey": "g12:bab3:aturan-saldo-normal-debit-kredit-lima-golongan-akun",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Jurnal Umum & Saldo Normal)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan mekanisme Debit, Kredit, dan Saldo Normal lima kelompok akun utama akuntansi. Baris manakah yang menunjukkan mekanisme pencatatan 100% TEPAT?",
    "media": {
      "type": "table",
      "title": "Mekanisme Debit, Kredit & Saldo Normal Lima Kelompok Akun",
      "caption": "Harta & Beban bersaldo normal Debit; Utang, Modal & Pendapatan bersaldo normal Kredit.",
      "headers": [
        "Baris",
        "Kelompok Akun",
        "Bertambah di",
        "Berkurang di",
        "Saldo Normal"
      ],
      "rows": [
        [
          "(1)",
          "Aset (Harta)",
          "Debit",
          "Kredit",
          "Debit"
        ],
        [
          "(2)",
          "Liabilitas (Utang)",
          "Kredit",
          "Debit",
          "Kredit"
        ],
        [
          "(3)",
          "Pendapatan",
          "Debit",
          "Kredit",
          "Debit"
        ],
        [
          "(4)",
          "Beban Usaha",
          "Debit",
          "Kredit",
          "Debit"
        ],
        [
          "(5)",
          "Ekuitas (Modal)",
          "Kredit",
          "Debit",
          "Kredit"
        ]
      ]
    },
    "options": [
      "(1), (2), (3), dan (4)",
      "(1), (2), (4), dan (5)",
      "(2), (3), (4), dan (5)",
      "(1), (3), dan (5)",
      "(1), (2), dan (3)"
    ],
    "answerIndex": 1,
    "formulaHint": "Jembatan keledai saldo normal DEBIT: Harta (Aset), Beban, Prive. Saldo normal KREDIT: Utang (Liabilitas), Modal (Ekuitas), Pendapatan, Akumulasi Penyusutan.",
    "solution": [
      "Baris (1) Aset, (2) Liabilitas, (4) Beban Usaha, dan (5) Ekuitas sudah 100% tepat mekanisme tambah, kurang, dan saldo normalnya.",
      "Baris (3) keliru karena Pendapatan bertambah di KREDIT, berkurang di DEBIT, dan bersaldo normal KREDIT."
    ]
  },
  {
    "id": "k12-cur-14",
    "conceptKey": "g12:bab3:jurnal-umum-pembelian-peralatan-tunai-dan-kredit",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — Jurnal Umum Majemuk Pembelian Peralatan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada 12 Maret, Salon Cantika membeli peralatan pengering rambut senilai Rp15.000.000. Sebesar Rp5.000.000 dibayar tunai dan sisanya Rp10.000.000 akan dilunasi bulan depan (kredit). Bentuk pencatatan Jurnal Umum yang benar untuk transaksi tersebut sesuai tabel pilihan berikut adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Bukti Faktur Pembelian Peralatan Salon Cantika",
      "caption": "Pastikan total sisi Debit selalu sama dengan total sisi Kredit pada jurnal majemuk.",
      "headers": [
        "Tanggal",
        "Keterangan Transaksi",
        "Nilai"
      ],
      "rows": [
        [
          "12 Maret",
          "Harga perolehan peralatan salon",
          "Rp15.000.000"
        ],
        [
          "12 Maret",
          "Pembayaran uang muka tunai (Kas)",
          "Rp5.000.000"
        ],
        [
          "12 Maret",
          "Sisa terutang kepada pemasok (Kredit)",
          "Rp10.000.000"
        ]
      ]
    },
    "options": [
      "Debit: Peralatan Rp15.000.000; Kredit: Kas Rp15.000.000",
      "Debit: Peralatan Rp5.000.000, Utang Usaha Rp10.000.000; Kredit: Kas Rp15.000.000",
      "Debit: Kas Rp5.000.000, Utang Usaha Rp10.000.000; Kredit: Peralatan Rp15.000.000",
      "Debit: Peralatan Rp15.000.000; Kredit: Kas Rp5.000.000, Utang Usaha Rp10.000.000",
      "Debit: Beban Peralatan Rp15.000.000; Kredit: Modal Rp15.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Aset Peralatan (+) → Debit Rp15 jt. Aset Kas (-) → Kredit Rp5 jt. Liabilitas Utang Usaha (+) → Kredit Rp10 jt.",
    "solution": [
      "Peralatan (aset tetap) bertambah Rp15.000.000 → dicatat di sisi DEBIT Rp15.000.000.",
      "Kas (aset lancar) berkurang Rp5.000.000 → dicatat di sisi KREDIT Rp5.000.000.",
      "Utang Usaha (liabilitas) bertambah Rp10.000.000 → dicatat di sisi KREDIT Rp10.000.000. Cek keseimbangan: Debit Rp15.000.000 = Kredit (Rp5.000.000 + Rp10.000.000)."
    ]
  },
  {
    "id": "k12-cur-15",
    "conceptKey": "g12:bab3:posting-buku-besar-empat-kolom-kas-dan-piutang",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Posting Buku Besar 4 Kolom Studio Foto",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat mutasi Jurnal Umum Studio Foto Lensa selama minggu pertama April. Apabila saldo awal 1 April untuk akun Kas sebesar Rp18.000.000 (Debit) dan akun Piutang Usaha sebesar Rp10.000.000 (Debit), berapakah saldo akhir kedua akun tersebut pada Buku Besar 4 Kolom per 7 April?",
    "media": {
      "type": "table",
      "title": "Mutasi Jurnal Umum Studio Foto Lensa (1–7 April)",
      "caption": "Hitung mutasi Debit/Kredit masing-masing akun secara terpisah.",
      "headers": [
        "Tanggal",
        "Akun Debit",
        "Akun Kredit",
        "Nominal"
      ],
      "rows": [
        [
          "2 April",
          "Piutang Usaha",
          "Pendapatan Jasa",
          "Rp5.000.000"
        ],
        [
          "4 April",
          "Kas",
          "Piutang Usaha",
          "Rp6.000.000"
        ],
        [
          "5 April",
          "Beban Sewa",
          "Kas",
          "Rp4.500.000"
        ],
        [
          "7 April",
          "Utang Usaha",
          "Kas",
          "Rp3.500.000"
        ]
      ]
    },
    "options": [
      "Kas = Rp14.000.000 (Debit) dan Piutang Usaha = Rp9.000.000 (Debit)",
      "Kas = Rp19.500.000 (Debit) dan Piutang Usaha = Rp9.000.000 (Debit)",
      "Kas = Rp16.000.000 (Debit) dan Piutang Usaha = Rp11.000.000 (Debit)",
      "Kas = Rp16.000.000 (Debit) dan Piutang Usaha = Rp9.000.000 (Debit)",
      "Kas = Rp16.000.000 (Kredit) dan Piutang Usaha = Rp15.000.000 (Debit)"
    ],
    "answerIndex": 3,
    "formulaHint": "Saldo Akhir Akun Aset (Normal Debit) = Saldo Awal (D) + Total Mutasi Debit - Total Mutasi Kredit.",
    "solution": [
      "Hitung saldo akhir Kas: Rp18.000.000 (awal) + Rp6.000.000 (4 Apr) - Rp4.500.000 (5 Apr) - Rp3.500.000 (7 Apr) = Rp16.000.000 (Debit).",
      "Hitung saldo akhir Piutang Usaha: Rp10.000.000 (awal) + Rp5.000.000 (2 Apr) - Rp6.000.000 (4 Apr) = Rp9.000.000 (Debit)."
    ]
  },
  {
    "id": "k12-cur-16",
    "conceptKey": "g12:bab3:audit-koreksi-neraca-saldo-salah-sisi-posting",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Deteksi Kesalahan Posting Neraca Saldo",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat menyusun Neraca Saldo sementara pada akhir bulan, staf akuntansi mendapati total sisi Debit (Rp84.000.000) tidak sama dengan total sisi Kredit (Rp78.000.000) seperti tertera pada tabel. Setelah diperiksa, penyebab tunggalnya adalah saldo Utang Usaha sebesar Rp3.000.000 keliru dimasukkan ke kolom Debit. Setelah dikoreksi, berapakah jumlah keseimbangan Neraca Saldo yang benar?",
    "media": {
      "type": "table",
      "title": "Temuan Ketidakseimbangan Neraca Saldo Sementara",
      "caption": "Kesalahan penempatan sisi (Debit vs Kredit) menciptakan selisih sebesar 2 kali nilai akun.",
      "headers": [
        "Keterangan",
        "Kolom Debit",
        "Kolom Kredit"
      ],
      "rows": [
        [
          "Total Neraca Saldo Sebelum Koreksi",
          "Rp84.000.000",
          "Rp78.000.000"
        ],
        [
          "Selisih Sementara (Debit - Kredit)",
          "Rp6.000.000",
          "-"
        ],
        [
          "Temuan: Utang Usaha Rp3.000.000 salah masuk Debit",
          "-Rp3.000.000",
          "+Rp3.000.000"
        ]
      ]
    },
    "options": [
      "Debit Rp78.000.000 = Kredit Rp78.000.000",
      "Debit Rp84.000.000 = Kredit Rp84.000.000",
      "Debit Rp80.000.000 = Kredit Rp80.000.000",
      "Debit Rp87.000.000 = Kredit Rp87.000.000",
      "Debit Rp81.000.000 = Kredit Rp81.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Jika 1 akun salah sisi (Kredit masuk Debit), selisih total = 2 × nominal akun. Koreksi: Debit dikurangi X, Kredit ditambah X.",
    "solution": [
      "Akun Utang Usaha bersaldo normal KREDIT sebesar Rp3.000.000, namun telanjur dicatat di kolom Debit sehingga Debit kelebihan Rp3.000.000 dan Kredit kekurangan Rp3.000.000 (selisih Rp6.000.000).",
      "Lakukan koreksi: Kolom Debit = Rp84.000.000 - Rp3.000.000 = Rp81.000.000; Kolom Kredit = Rp78.000.000 + Rp3.000.000 = Rp81.000.000.",
      "Neraca Saldo kini seimbang tepat pada angka Rp81.000.000."
    ]
  },
  {
    "id": "k12-cur-17",
    "conceptKey": "g12:bab3:tahap-pencatatan-dan-pengikhtisaran-siklus-jasa",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Urutan Tahap Pencatatan & Pengikhtisaran Jasa",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut menampilkan empat tahap awal Siklus Akuntansi Perusahaan Jasa sebelum penyusunan Jurnal Penyesuaian. Fungsi utama dari tahap \"Posting ke Buku Besar\" dalam alur tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Tahap Pencatatan hingga Neraca Saldo Perusahaan Jasa",
      "caption": "Setiap tahap dilengkapi referensi nomor halaman jurnal & kode akun untuk jejak audit.",
      "data": {
        "steps": [
          "Bukti Transaksi",
          "Jurnal Umum",
          "Buku Besar",
          "Neraca Saldo"
        ]
      }
    },
    "options": [
      "Mengelompokkan dan memindahkan catatan transaksi dari Jurnal Umum ke masing-masing akun sejenis untuk mengetahui saldo akhir tiap akun",
      "Menghapus seluruh bukti kuitansi dan faktur agar ruang arsip lebih hemat",
      "Menutup saldo akun Pendapatan dan Beban menjadi nol di tengah bulan berjalan",
      "Menghitung Harga Pokok Penjualan persediaan barang dagang grosir",
      "Menggantikan seluruh kebutuhan penyusunan Laporan Laba Rugi tahunan"
    ],
    "answerIndex": 0,
    "formulaHint": "Jurnal Umum = pencatatan kronologis; Buku Besar = pengelompokan per akun (klasifikasi) untuk mengetahui saldo akhir masing-masing akun.",
    "solution": [
      "Jurnal Umum mencatat transaksi secara berurutan menurut tanggal (kronologis), sehingga saldo masing-masing akun belum terlihat langsung.",
      "Posting ke Buku Besar mengelompokkan seluruh mutasi Debit dan Kredit berdasarkan nama/kode akun (Kas, Piutang, Utang, dll.) sehingga saldo akhirnya siap diringkas ke Neraca Saldo."
    ]
  },
  {
    "id": "k12-cur-18",
    "conceptKey": "g12:bab3:analisis-grafik-neraca-saldo-konsultan-arsitektur",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pembacaan Saldo Akun Neraca Saldo Konsultan",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menyajikan saldo sementara lima akun utama pada Neraca Saldo Biro Arsitektur Prima (dalam Rp juta): Kas (45), Peralatan (75), Beban Gaji (20), Utang Usaha (30), dan Pendapatan Jasa (50). Jika akun terakhir yang tersisa di Neraca Saldo adalah Modal Pemilik, berapakah saldo Modal Pemilik agar total Debit = total Kredit?",
    "media": {
      "type": "chart_bar",
      "title": "Saldo Akun Sementara Neraca Saldo Biro Arsitektur (Rp Juta)",
      "caption": "Kelompokkan dulu akun bersaldo normal Debit vs akun bersaldo normal Kredit.",
      "data": {
        "labels": [
          "Kas",
          "Peralatan",
          "Bbn Gaji",
          "Utang Ush",
          "Pendapatan"
        ],
        "values": [
          45,
          75,
          20,
          30,
          50
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Rp40 juta (Kredit)",
      "Rp50 juta (Kredit)",
      "Rp60 juta (Kredit)",
      "Rp60 juta (Debit)",
      "Rp80 juta (Kredit)"
    ],
    "answerIndex": 2,
    "formulaHint": "Kelompok Debit: Kas + Peralatan + Beban Gaji. Kelompok Kredit: Utang Usaha + Pendapatan Jasa + Modal Pemilik.",
    "solution": [
      "Jumlahkan akun bersaldo normal Debit: Kas (Rp45 jt) + Peralatan (Rp75 jt) + Beban Gaji (Rp20 jt) = Rp140 juta.",
      "Jumlahkan akun bersaldo normal Kredit yang diketahui: Utang Usaha (Rp30 jt) + Pendapatan Jasa (Rp50 jt) = Rp80 juta.",
      "Agar Debit = Kredit (Rp140 juta), maka Modal Pemilik (bersaldo normal Kredit) = Rp140 juta - Rp80 juta = Rp60 juta (Kredit)."
    ]
  },
  {
    "id": "k12-cur-19",
    "conceptKey": "g12:bab3:verifikasi-jurnal-umum-empat-transaksi-jasa",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Akuntansi — Pengujian Kebenaran Jurnal Umum Jasa",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Periksalah kebenaran analisis Jurnal Umum (Debit dan Kredit) untuk empat transaksi perusahaan jasa berikut ini!",
    "statements": [
      {
        "text": "Diterima uang tunai Rp4.000.000 untuk jasa konsultasi yang baru akan dikerjakan bulan depan → Debit: Kas Rp4.000.000; Kredit: Pendapatan Diterima di Muka Rp4.000.000.",
        "answer": true,
        "explanation": "Karena jasa belum dikerjakan, penerimaan kas menimbulkan liabilitas (Pendapatan Diterima di Muka) di sisi Kredit."
      },
      {
        "text": "Dibayar tagihan listrik dan internet kantor bulan berjalan Rp1.200.000 tunai → Debit: Beban Listrik & Internet Rp1.200.000; Kredit: Kas Rp1.200.000.",
        "answer": true,
        "explanation": "Beban bertambah dicatat di Debit dan Kas berkurang dicatat di Kredit."
      },
      {
        "text": "Pemilik mengambil kas perusahaan Rp2.500.000 untuk keperluan pribadi → Debit: Prive Rp2.500.000; Kredit: Kas Rp2.500.000.",
        "answer": true,
        "explanation": "Prive bersaldo normal Debit (pengurang ekuitas) dan Kas berkurang di Kredit."
      },
      {
        "text": "Diterima pelunasan piutang dari klien sebesar Rp3.000.000 tunai → Debit: Kas Rp3.000.000; Kredit: Pendapatan Jasa Rp3.000.000.",
        "answer": false,
        "explanation": "Pelunasan piutang seharusnya mengkredit PIUTANG USAHA (bukan Pendapatan Jasa) agar pendapatan tidak tercatat ganda."
      }
    ],
    "formulaHint": "Cek dua hal di tiap jurnal: (1) nama akun sesuai substansi akrual, (2) posisi Debit/Kredit sesuai saldo normal.",
    "solution": [
      "(1) Benar — Jasa belum diberikan sehingga dikredit ke Pendapatan Diterima di Muka (liabilitas).",
      "(2) Benar — Beban bertambah di Debit dan Kas berkurang di Kredit.",
      "(3) Benar — Prive bertambah di Debit dan Kas berkurang di Kredit.",
      "(4) Salah — Kredit yang benar adalah Piutang Usaha Rp3.000.000, bukan Pendapatan Jasa."
    ]
  },
  {
    "id": "k12-cur-20",
    "conceptKey": "g12:bab3:kesalahan-pencatatan-tidak-terdeteksi-neraca-saldo",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Kesalahan Akuntansi yang Tetap Seimbang di Neraca Saldo",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Total kolom Debit sama dengan kolom Kredit pada Neraca Saldo tidak otomatis menjamin pembukuan 100% bebas kesalahan. Evaluasilah jenis kesalahan berikut apakah TETAP membuat Neraca Saldo seimbang!",
    "statements": [
      {
        "text": "Sebuah transaksi pembayaran beban iklan tunai Rp2.000.000 sama sekali lupa dijurnal dan lupa diposting (error of omission) — Neraca Saldo tetap tampak seimbang.",
        "answer": true,
        "explanation": "Karena baik Debit maupun Kredit sama-sama tidak dicatat, total kedua kolom tetap sama."
      },
      {
        "text": "Pembelian Perlengkapan tunai Rp1.500.000 keliru didebit ke akun Peralatan (error of principle/commission) dengan nominal benar Rp1.500.000 — Neraca Saldo tetap seimbang.",
        "answer": true,
        "explanation": "Kedua akun sama-sama berada di sisi Debit dengan angka benar sehingga total Debit = total Kredit meski klasifikasi akun keliru."
      },
      {
        "text": "Satu faktur penjualan jasa kredit Rp4.000.000 tidak sengaja dijurnal dan diposting dua kali persis (Debit Piutang & Kredit Pendapatan ganda) — Neraca Saldo tetap seimbang.",
        "answer": true,
        "explanation": "Pencatatan ganda identik menaikkan Debit dan Kredit sebesar Rp4.000.000 secara bersamaan."
      },
      {
        "text": "Pembayaran utang Rp5.000.000 didebit ke Utang Usaha Rp5.000.000 tetapi keliru dikredit ke Kas Rp500.000 — Neraca Saldo tetap seimbang.",
        "answer": false,
        "explanation": "Perbedaan angka antara Debit (Rp5 jt) dan Kredit (Rp500 rb) langsung membuat Neraca Saldo tidak seimbang sebesar Rp4.500.000."
      }
    ],
    "formulaHint": "Neraca Saldo hanya mendeteksi ketidakseimbangan matematis (Debit ≠ Kredit), tetapi tidak otomatis mendeteksi lupa catat, salah klasifikasi akun se-sisi, atau pencatatan ganda.",
    "solution": [
      "(1) Benar — Transaksi yang terlewat sepenuhnya tidak mengganggu keseimbangan matematis Debit = Kredit.",
      "(2) Benar — Kesalahan memilih akun di sisi yang sama (Peralatan vs Perlengkapan) tetap menghasilkan total Debit = Kredit.",
      "(3) Benar — Pencatatan ganda di kedua sisi tetap seimbang meskipun nilai Piutang dan Pendapatan menjadi terlalu tinggi.",
      "(4) Salah — Perbedaan nominal antara Debit dan Kredit langsung terdeteksi sebagai ketidakseimbangan di Neraca Saldo."
    ]
  },
  {
    "id": "k12-cur-21",
    "conceptKey": "g12:bab4:ajp-sewa-dibayar-di-muka-pendekatan-harta-vs-beban",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Jurnal Penyesuaian)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 September 2025, Klinik Fisioterapi Sehat membayar sewa ruko untuk 1 tahun (12 bulan) sebesar Rp12.000.000. Perhatikan perbandingan pencatatan awal pada tabel berikut. Jurnal Penyesuaian (AJP) per 31 Desember 2025 jika saat pembayaran awal dicatat menggunakan Pendekatan Harta (Sewa Dibayar di Muka) adalah...",
    "media": {
      "type": "table",
      "title": "Data Pembayaran Sewa Ruko 1 Tahun (Mulai 1 September 2025)",
      "caption": "Masa terpakai 1 Sep–31 Des = 4 bulan; masa tersisa 1 Jan–31 Agu = 8 bulan.",
      "headers": [
        "Pendekatan Awal",
        "Akun di Neraca Saldo (31 Des)",
        "Nominal di NS"
      ],
      "rows": [
        [
          "Pendekatan Harta",
          "Sewa Dibayar di Muka (Debit)",
          "Rp12.000.000"
        ],
        [
          "Pendekatan Beban",
          "Beban Sewa (Debit)",
          "Rp12.000.000"
        ]
      ]
    },
    "options": [
      "Debit: Sewa Dibayar di Muka Rp8.000.000; Kredit: Beban Sewa Rp8.000.000",
      "Debit: Beban Sewa Rp8.000.000; Kredit: Sewa Dibayar di Muka Rp8.000.000",
      "Debit: Beban Sewa Rp4.000.000; Kredit: Sewa Dibayar di Muka Rp4.000.000",
      "Debit: Sewa Dibayar di Muka Rp4.000.000; Kredit: Kas Rp4.000.000",
      "Debit: Beban Sewa Rp3.000.000; Kredit: Utang Sewa Rp3.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Pendekatan Harta → AJP mencatat bagian yang SUDAH TERPAKAI (4/12 × Rp12 jt = Rp4 jt) sebagai Beban Sewa (D). Pendekatan Beban → AJP mencatat bagian yang BELUM TERPAKAI (8/12 = Rp8 jt).",
    "solution": [
      "Hitung biaya sewa per bulan: Rp12.000.000 ÷ 12 bulan = Rp1.000.000/bulan.",
      "Hitung masa yang sudah dijalani (1 September hingga 31 Desember): 4 bulan (Sep, Okt, Nov, Des) = Rp4.000.000.",
      "Karena saat awal dicatat sebagai Harta (Sewa Dibayar di Muka), maka AJP mengurangi harta sebesar yang sudah terpakai: Debit Beban Sewa Rp4.000.000 dan Kredit Sewa Dibayar di Muka Rp4.000.000 (sisa aset menjadi Rp8.000.000)."
    ]
  },
  {
    "id": "k12-cur-22",
    "conceptKey": "g12:bab4:ajp-perlengkapan-terpakai-dan-utang-gaji-akrual",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Akuntansi — AJP Perlengkapan & Beban Akrual Gaji",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat data penyesuaian akhir tahun 31 Desember 2025 pada Bengkel Motor Andalan. Besarnya angka Jurnal Penyesuaian yang tepat untuk akun Beban Perlengkapan dan Utang Gaji secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Data Penyesuaian Akhir Periode 31 Desember 2025",
      "caption": "Hitung perlengkapan yang benar-benar terpakai dan total gaji yang masih terutang.",
      "headers": [
        "Pos Penyesuaian",
        "Data Neraca Saldo",
        "Keterangan Fisik / Akrual 31 Desember"
      ],
      "rows": [
        [
          "Perlengkapan Bengkel",
          "Rp4.200.000 (Debit)",
          "Hasil opname fisik: perlengkapan yang masih tersisa Rp1.500.000"
        ],
        [
          "Gaji Mekanik",
          "Dibayar tiap Sabtu",
          "5 mekanik @ Rp150.000/hari sudah bekerja 4 hari (Senin–Kamis) belum dibayar"
        ]
      ]
    },
    "options": [
      "Beban Perlengkapan Rp1.500.000 dan Utang Gaji Rp3.000.000",
      "Beban Perlengkapan Rp4.200.000 dan Utang Gaji Rp3.000.000",
      "Beban Perlengkapan Rp2.700.000 dan Utang Gaji Rp2.250.000",
      "Beban Perlengkapan Rp2.700.000 dan Utang Gaji Rp3.000.000",
      "Beban Perlengkapan Rp1.500.000 dan Utang Gaji Rp750.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Beban Perlengkapan = Saldo NS - Sisa Fisik Akhir. Utang Gaji = Jumlah Pegawai × Upah Harian × Jumlah Hari Belum Dibayar.",
    "solution": [
      "Hitung perlengkapan terpakai: Rp4.200.000 - Rp1.500.000 = Rp2.700.000 (Jurnal AJP: Debit Beban Perlengkapan Rp2.700.000; Kredit Perlengkapan Rp2.700.000).",
      "Hitung utang gaji 4 hari kerja (Senin–Kamis): 5 mekanik × Rp150.000 × 4 hari = Rp3.000.000 (Jurnal AJP: Debit Beban Gaji Rp3.000.000; Kredit Utang Gaji Rp3.000.000)."
    ]
  },
  {
    "id": "k12-cur-23",
    "conceptKey": "g12:bab4:ajp-pendapatan-diterima-di-muka-langganan-software",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus AJP Pendapatan Langganan SaaS UMKM",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah perusahaan software kasir menerima pembayaran langganan di muka untuk 6 bulan (1 Oktober 2025 – 31 Maret 2026) sebesar Rp18.000.000 dari sebuah jaringan restoran. Rincian pencatatan awal tertera pada tabel berikut. Jurnal Penyesuaian per 31 Desember 2025 yang paling akurat untuk mengakui porsi pendapatan tahun 2025 adalah...",
    "media": {
      "type": "table",
      "title": "Informasi Kontrak Langganan Software Kasir (6 Bulan)",
      "caption": "Saat kas diterima 1 Oktober, perusahaan mencatatnya dengan Pendekatan Liabilitas.",
      "headers": [
        "Tanggal",
        "Keterangan",
        "Nilai"
      ],
      "rows": [
        [
          "1 Okt 2025",
          "Kas diterima di muka untuk layanan 6 bulan",
          "Rp18.000.000"
        ],
        [
          "1 Okt 2025",
          "Jurnal awal: (D) Kas / (K) Pendapatan Diterima di Muka",
          "Rp18.000.000"
        ],
        [
          "31 Des 2025",
          "Layanan telah berjalan 3 bulan (Okt, Nov, Des 2025)",
          "3/6 × Rp18.000.000"
        ]
      ]
    },
    "options": [
      "Debit: Pendapatan Jasa Rp9.000.000; Kredit: Pendapatan Diterima di Muka Rp9.000.000",
      "Debit: Kas Rp9.000.000; Kredit: Pendapatan Jasa Rp9.000.000",
      "Debit: Pendapatan Diterima di Muka Rp18.000.000; Kredit: Pendapatan Jasa Rp18.000.000",
      "Debit: Pendapatan Diterima di Muka Rp9.000.000; Kredit: Pendapatan Jasa Rp9.000.000",
      "Debit: Piutang Jasa Rp9.000.000; Kredit: Pendapatan Jasa Rp9.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Pendekatan Liabilitas: AJP mengurangi Pendapatan Diterima di Muka (Debit) dan mengakui Pendapatan Jasa (Kredit) sebesar bagian yang SUDAH direalisasikan.",
    "solution": [
      "Hitung nilai pendapatan per bulan: Rp18.000.000 ÷ 6 bulan = Rp3.000.000/bulan.",
      "Selama Oktober–Desember 2025 (3 bulan), layanan telah diberikan sehingga hak pendapatan sebesar 3 × Rp3.000.000 = Rp9.000.000 resmi diakui.",
      "Jurnal AJP 31 Desember: Debit Pendapatan Diterima di Muka Rp9.000.000 (liabilitas berkurang) dan Kredit Pendapatan Jasa Rp9.000.000 (pendapatan bertambah). Sisa Rp9.000.000 tetap menjadi liabilitas untuk Jan–Mar 2026."
    ]
  },
  {
    "id": "k12-cur-24",
    "conceptKey": "g12:bab4:audit-kertas-kerja-sepuluh-kolom-perusahaan-jasa",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Audit Penyelesaian Kertas Kerja 10 Kolom",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perhatikan potongan penyelesaian Kertas Kerja (Worksheet) 10 kolom milik CV Jasa Mandiri berikut (dalam Rp juta). Baris akun manakah yang penyelesaian pemindahannya dari Neraca Saldo Disesuaikan (NSD) ke kolom Laba Rugi dan Neraca dilakukan secara 100% BENAR?",
    "media": {
      "type": "table",
      "title": "Potongan Kertas Kerja 10 Kolom CV Jasa Mandiri (Rp Juta)",
      "caption": "Akun Nominal (Pendapatan & Beban) masuk Laba Rugi; Akun Riil (Aset, Akumulasi, Utang, Modal, Prive) masuk Neraca.",
      "headers": [
        "Baris",
        "Nama Akun",
        "NSD",
        "Laba Rugi",
        "Neraca"
      ],
      "rows": [
        [
          "(1)",
          "Sewa Dibayar di Muka",
          "D 8",
          "-",
          "D 8"
        ],
        [
          "(2)",
          "Akumulasi Penyusutan Peralatan",
          "K 12",
          "K 12",
          "-"
        ],
        [
          "(3)",
          "Beban Penyusutan Peralatan",
          "D 4",
          "D 4",
          "-"
        ],
        [
          "(4)",
          "Prive Pemilik",
          "D 6",
          "D 6",
          "-"
        ],
        [
          "(5)",
          "Utang Gaji",
          "K 3",
          "-",
          "K 3"
        ]
      ]
    },
    "options": [
      "(1), (2), dan (3)",
      "(2), (4), dan (5)",
      "(2), (3), dan (4)",
      "(1), (4), dan (5)",
      "(1), (3), dan (5)"
    ],
    "answerIndex": 4,
    "formulaHint": "Akumulasi Penyusutan (kontra aset) & Prive (pengurang ekuitas) WAJIB masuk kolom NERACA, bukan Laba Rugi!",
    "solution": [
      "(1) Benar: Sewa Dibayar di Muka adalah Aset (Riil) → masuk Neraca Debit Rp8 juta.",
      "(2) Keliru: Akumulasi Penyusutan adalah akun kontra-aset (Riil) sehingga wajib masuk Neraca Kredit, bukan Laba Rugi.",
      "(3) Benar: Beban Penyusutan adalah akun Nominal → masuk Laba Rugi Debit Rp4 juta.",
      "(4) Keliru: Prive bukan beban usaha melainkan pengurang ekuitas → wajib masuk Neraca Debit. (5) Benar: Utang Gaji adalah Liabilitas → masuk Neraca Kredit Rp3 juta."
    ]
  },
  {
    "id": "k12-cur-25",
    "conceptKey": "g12:bab4:grafik-penyusutan-garis-lurus-nilai-buku-kendaraan",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Nilai Buku & Penyusutan Metode Garis Lurus",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan penurunan Nilai Buku sebuah mobil operasional jasa kurir (harga perolehan Rp180 juta, nilai residu Rp20 juta, umur ekonomis 5 tahun) dengan metode penyusutan Garis Lurus (Straight-Line). Besarnya Beban Penyusutan tahunan serta saldo Akumulasi Penyusutan pada akhir tahun ke-3 adalah...",
    "media": {
      "type": "chart_line",
      "title": "Penurunan Nilai Buku Mobil Operasional Metode Garis Lurus (Rp Juta)",
      "caption": "Nilai Buku = Harga Perolehan - Akumulasi Penyusutan.",
      "data": {
        "labels": [
          "Th 0",
          "Th 1",
          "Th 2",
          "Th 3",
          "Th 4",
          "Th 5"
        ],
        "values": [
          180,
          148,
          116,
          84,
          52,
          20
        ],
        "unit": " jt",
        "yLabel": "Nilai Buku"
      }
    },
    "options": [
      "Beban penyusutan Rp36 juta/tahun dan akumulasi akhir tahun ke-3 sebesar Rp108 juta",
      "Beban penyusutan Rp32 juta/tahun dan akumulasi akhir tahun ke-3 sebesar Rp84 juta",
      "Beban penyusutan Rp30 juta/tahun dan akumulasi akhir tahun ke-3 sebesar Rp90 juta",
      "Beban penyusutan Rp32 juta/tahun dan akumulasi akhir tahun ke-3 sebesar Rp96 juta",
      "Beban penyusutan Rp20 juta/tahun dan akumulasi akhir tahun ke-3 sebesar Rp60 juta"
    ],
    "answerIndex": 3,
    "formulaHint": "Penyusutan Garis Lurus per Tahun = (Harga Perolehan - Nilai Residu) ÷ Umur Ekonomis. Akumulasi Th-3 = 3 × Penyusutan Tahunan.",
    "solution": [
      "Hitung penyusutan per tahun: (Rp180 juta - Rp20 juta) ÷ 5 tahun = Rp160 juta ÷ 5 = Rp32 juta/tahun.",
      "Hitung Akumulasi Penyusutan akhir tahun ke-3: 3 × Rp32 juta = Rp96 juta.",
      "Verifikasi terhadap grafik: Nilai Buku akhir tahun ke-3 = Rp180 juta - Rp96 juta = Rp84 juta (persis cocok dengan titik Th 3 di grafik)."
    ]
  },
  {
    "id": "k12-cur-26",
    "conceptKey": "g12:bab4:alur-penyusunan-kertas-kerja-sepuluh-kolom",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Akuntansi — Alur Penyusunan Kertas Kerja (Worksheet)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menggambarkan tahapan penyusunan Kertas Kerja (Neraca Lajur) 10 kolom sebagai alat bantu menyusun laporan keuangan. Fungsi utama dari kolom Neraca Saldo Disesuaikan (NSD) di tengah proses tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Kerja Neraca Lajur (Kertas Kerja) 10 Kolom",
      "caption": "Penggabungan saldo awal dan jurnal penyesuaian sebelum dipisah ke laporan keuangan.",
      "data": {
        "steps": [
          "Neraca Saldo",
          "Kolom AJP",
          "NSD (Saldo Riil)",
          "LR & Neraca"
        ]
      }
    },
    "options": [
      "Menghilangkan fungsi Jurnal Penutup pada akhir tahun buku",
      "Menghapus seluruh saldo utang jangka panjang agar laporan terlihat bebas kewajiban",
      "Menggantikan kedudukan Laporan Keuangan resmi yang disampaikan kepada investor publik",
      "Menggabungkan saldo Neraca Saldo dengan mutasi AJP untuk menghasilkan saldo akhir akurat tiap akun sebelum dipisahkan ke kolom Laba Rugi dan Neraca",
      "Menjumlahkan seluruh akun Aset dan Beban ke dalam satu kolom tunggal tanpa pemisahan"
    ],
    "answerIndex": 3,
    "formulaHint": "Kertas Kerja bukan laporan keuangan resmi, melainkan alat bantu internal yang menggabungkan NS + AJP → NSD → pemisahan Nominal (LR) & Riil (Neraca).",
    "solution": [
      "Kolom NSD mengombinasikan saldo awal dari Neraca Saldo dan penyesuaian akhir periode dari kolom AJP (Debit + Debit dijumlah, Debit vs Kredit diselisihkan).",
      "Hasil saldo akhir yang sudah mencerminkan basis akrual di NSD kemudian dipilah secara sistematis: akun nominal ke kolom Laba Rugi dan akun riil ke kolom Neraca."
    ]
  },
  {
    "id": "k12-cur-27",
    "conceptKey": "g12:bab4:dampak-ajp-terlewat-terhadap-laba-aset-dan-liabilitas",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Analisis Kesalahan AJP Terlewat",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Apabila seorang akuntan LUPA membuat Jurnal Penyesuaian pada tanggal 31 Desember, laporan keuangan akan terdistorsi (terlalu tinggi/overstated atau terlalu rendah/understated). Evaluasilah dampak kesalahan berikut!",
    "statements": [
      {
        "text": "Jika AJP Beban Penyusutan Peralatan Rp5.000.000 lupa dibuat, maka Total Beban terlalu rendah (understated) sehingga Laba Bersih dan Total Aset tampak terlalu tinggi (overstated) Rp5.000.000.",
        "answer": true,
        "explanation": "Beban yang tidak dicatat membuat laba tampak terlalu besar, dan akumulasi penyusutan yang nol membuat nilai buku aset terlalu tinggi."
      },
      {
        "text": "Jika AJP Utang Gaji karyawan Rp3.000.000 lupa dibuat, maka Liabilitas terlalu rendah (understated) dan Laba Bersih terlalu tinggi (overstated) Rp3.000.000.",
        "answer": true,
        "explanation": "Beban gaji terlewat (laba terlalu tinggi) sekaligus kewajiban utang gaji tidak muncul di neraca (liabilitas terlalu rendah)."
      },
      {
        "text": "Jika AJP Pendapatan Jasa yang Masih Harus Diterima (Piutang Jasa) Rp4.000.000 lupa dibuat, maka Aset dan Laba Bersih keduanya terlalu rendah (understated) Rp4.000.000.",
        "answer": true,
        "explanation": "Piutang (aset) dan Pendapatan (penambah laba) sama-sama tidak tercatat sehingga keduanya understated."
      },
      {
        "text": "Jika AJP Perlengkapan Terpakai Rp2.000.000 lupa dibuat, maka Laba Bersih akan terlihat terlalu RENDAH (understated) Rp2.000.000.",
        "answer": false,
        "explanation": "Lupa mencatat beban perlengkapan membuat beban terlalu kecil sehingga Laba Bersih justru tampak terlalu TINGGI (overstated), bukan rendah."
      }
    ],
    "formulaHint": "Lupa catat BEBAN → Beban rendah → Laba & Ekuitas OVERSTATED. Lupa catat PENDAPATAN → Laba & Ekuitas UNDERSTATED.",
    "solution": [
      "(1) Benar — Penyusutan terlewat membuat beban kurang, laba overstated, dan aset bersih overstated.",
      "(2) Benar — Utang gaji terlewat membuat liabilitas understated dan laba overstated.",
      "(3) Benar — Piutang pendapatan akrual terlewat membuat aset dan laba sama-sama understated.",
      "(4) Salah — Beban perlengkapan yang lupa dicatat membuat Laba Bersih terlalu tinggi (overstated), bukan terlalu rendah."
    ]
  },
  {
    "id": "k12-cur-28",
    "conceptKey": "g12:bab4:posisi-angka-laba-rugi-pada-kertas-kerja-sepuluh-kolom",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Aturan Keseimbangan Kolom Laba Rugi & Neraca di Worksheet",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah aturan pembacaan saldo Laba Bersih atau Rugi Bersih pada baris penyeimbang di bagian bawah Kertas Kerja 10 Kolom!",
    "statements": [
      {
        "text": "Jika pada kolom Laba Rugi jumlah sisi Kredit (Pendapatan) lebih besar daripada sisi Debit (Beban), perusahaan memperoleh LABA BERSIH dan angka selisihnya ditulis penyeimbang di Debit Laba Rugi serta Kredit Neraca.",
        "answer": true,
        "explanation": "Kredit LR > Debit LR = Laba Bersih, yang menambah Ekuitas (saldo normal Kredit) di kolom Neraca."
      },
      {
        "text": "Jika pada kolom Laba Rugi jumlah sisi Debit (Beban) lebih besar daripada sisi Kredit (Pendapatan), perusahaan mengalami RUGI BERSIH dan selisihnya ditulis di Kredit Laba Rugi serta Debit Neraca.",
        "answer": true,
        "explanation": "Rugi bersih mengurangi Ekuitas sehingga posisi penyeimbangnya berada di sisi Debit Neraca."
      },
      {
        "text": "Besarnya selisih antara Debit dan Kredit pada kolom Laba Rugi HARUS selalu sama persis nilainya dengan selisih antara Debit dan Kredit pada kolom Neraca.",
        "answer": true,
        "explanation": "Kesamaan selisih tersebut menjadi bukti matematis bahwa pemindahan seluruh akun dari NSD telah akurat."
      },
      {
        "text": "Akun Pendapatan Jasa dan Beban Listrik tetap dipindahkan ke kolom Neraca bersamaan dengan kolom Laba Rugi agar kedua kolom penuh.",
        "answer": false,
        "explanation": "Setiap baris akun di NSD hanya dipindahkan ke SALAH SATU laporan saja: akun nominal hanya ke Laba Rugi, akun riil hanya ke Neraca."
      }
    ],
    "formulaHint": "Laba Bersih: Kredit LR > Debit LR (penyeimbang di Debit LR & Kredit Neraca). Rugi Bersih: Debit LR > Kredit LR (penyeimbang di Kredit LR & Debit Neraca).",
    "solution": [
      "(1) Benar — Laba bersih menyeimbangkan sisi Debit Laba Rugi dan sisi Kredit Neraca (penambah ekuitas).",
      "(2) Benar — Rugi bersih menyeimbangkan sisi Kredit Laba Rugi dan sisi Debit Neraca (pengurang ekuitas).",
      "(3) Benar — Selisih kolom Laba Rugi dan kolom Neraca wajib bernilai identik.",
      "(4) Salah — Akun nominal (Pendapatan & Beban) hanya masuk kolom Laba Rugi, tidak boleh ganda ke kolom Neraca."
    ]
  },
  {
    "id": "k12-cur-29",
    "conceptKey": "g12:bab5:laporan-laba-rugi-dan-perubahan-ekuitas-klinik-gigi",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 5: Laporan Keuangan Jasa)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan ringkasan akun setelah penyesuaian milik Klinik Gigi Senyum per 31 Desember 2025. Berdasarkan data tersebut, besarnya Laba Bersih dan Modal Akhir pada Laporan Perubahan Ekuitas secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Saldo Akun Disesuaikan Klinik Gigi Senyum (31 Des 2025)",
      "caption": "Hitung Laba Bersih terlebih dahulu sebelum menyusun Laporan Perubahan Ekuitas.",
      "headers": [
        "Nama Akun",
        "Saldo (Rp)"
      ],
      "rows": [
        [
          "Modal Awal (1 Jan 2025)",
          "Rp110.000.000"
        ],
        [
          "Pendapatan Jasa Klinik",
          "Rp95.000.000"
        ],
        [
          "Beban Gaji Dokter & Perawat",
          "Rp34.000.000"
        ],
        [
          "Beban Sewa & Listrik",
          "Rp26.000.000"
        ],
        [
          "Prive Pemilik",
          "Rp10.000.000"
        ]
      ]
    },
    "options": [
      "Laba Bersih Rp25.000.000 dan Modal Akhir Rp125.000.000",
      "Laba Bersih Rp35.000.000 dan Modal Akhir Rp135.000.000",
      "Laba Bersih Rp35.000.000 dan Modal Akhir Rp145.000.000",
      "Laba Bersih Rp45.000.000 dan Modal Akhir Rp145.000.000",
      "Laba Bersih Rp35.000.000 dan Modal Akhir Rp155.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Laba Bersih = Total Pendapatan - Total Beban (Prive tidak masuk Laba Rugi!). Modal Akhir = Modal Awal + Laba Bersih - Prive.",
    "solution": [
      "Hitung Total Beban: Rp34.000.000 + Rp26.000.000 = Rp60.000.000.",
      "Hitung Laba Bersih: Rp95.000.000 - Rp60.000.000 = Rp35.000.000 (Prive tidak mengurangi Laba Bersih).",
      "Hitung Modal Akhir: Rp110.000.000 + Rp35.000.000 - Rp10.000.000 = Rp135.000.000."
    ]
  },
  {
    "id": "k12-cur-30",
    "conceptKey": "g12:bab5:empat-langkah-jurnal-penutup-perusahaan-jasa",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Akuntansi — Penyusunan Jurnal Penutup (Closing Entries)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Berdasarkan ringkasan akun nominal dan prive pada tabel berikut (Pendapatan Jasa Rp80 jt, Total Beban Rp52 jt, Prive Rp8 jt), pasangan Jurnal Penutup yang tepat untuk menutup saldo Laba Bersih (melalui Ikhtisar Laba Rugi) serta menutup akun Prive ke akun Modal adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Akun Sementara Siap Ditutup (31 Desember)",
      "caption": "Seluruh akun nominal (Pendapatan & Beban) dan Prive dinolkan pada akhir tahun buku.",
      "headers": [
        "Akun Sementara",
        "Saldo NSD",
        "Tindakan Penutupan"
      ],
      "rows": [
        [
          "Pendapatan Jasa",
          "Kredit Rp80.000.000",
          "Ditutup ke Ikhtisar Laba Rugi"
        ],
        [
          "Total Beban Usaha",
          "Debit Rp52.000.000",
          "Ditutup ke Ikhtisar Laba Rugi"
        ],
        [
          "Laba Bersih (Selisih ILR)",
          "Kredit Rp28.000.000",
          "Ditutup ke Modal"
        ],
        [
          "Prive Pemilik",
          "Debit Rp8.000.000",
          "Ditutup langsung ke Modal"
        ]
      ]
    },
    "options": [
      "Tutup Laba: (D) Modal Rp28 jt / (K) Ikhtisar LR Rp28 jt; Tutup Prive: (D) Prive Rp8 jt / (K) Modal Rp8 jt",
      "Tutup Laba: (D) Ikhtisar LR Rp80 jt / (K) Modal Rp80 jt; Tutup Prive: (D) Modal Rp52 jt / (K) Prive Rp52 jt",
      "Tutup Laba: (D) Ikhtisar LR Rp20 jt / (K) Kas Rp20 jt; Tutup Prive: (D) Beban Prive Rp8 jt / (K) Prive Rp8 jt",
      "Tutup Laba: (D) Pendapatan Jasa Rp28 jt / (K) Modal Rp28 jt; Tutup Prive: (D) Ikhtisar LR Rp8 jt / (K) Prive Rp8 jt",
      "Tutup Laba: (D) Ikhtisar LR Rp28 jt / (K) Modal Rp28 jt; Tutup Prive: (D) Modal Rp8 jt / (K) Prive Rp8 jt"
    ],
    "answerIndex": 4,
    "formulaHint": "Menutup Laba (ILR bersaldo Kredit) → (D) Ikhtisar LR / (K) Modal (Modal bertambah). Menutup Prive (bersaldo Debit) → (D) Modal / (K) Prive (Modal berkurang).",
    "solution": [
      "Setelah Pendapatan (K Rp80 jt) dan Beban (D Rp52 jt) ditutup ke Ikhtisar Laba Rugi, akun Ikhtisar LR memiliki saldo Kredit Rp28.000.000 (Laba Bersih).",
      "Untuk menutup saldo Kredit Ikhtisar LR dan memindahkan laba ke Modal: Debit Ikhtisar Laba Rugi Rp28.000.000 dan Kredit Modal Rp28.000.000.",
      "Untuk menutup akun Prive (bersaldo Debit Rp8.000.000): Debit Modal Rp8.000.000 dan Kredit Prive Rp8.000.000."
    ]
  },
  {
    "id": "k12-cur-31",
    "conceptKey": "g12:bab5:grafik-laba-bersih-dan-net-profit-margin-jasa-logistik",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Laba Bersih & Net Profit Margin Jasa Logistik",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan ringkasan kinerja kuartalan sebuah perusahaan jasa logistik lokal (dalam Rp juta): Pendapatan Kuartal IV mencapai Rp200 juta sementara Total Beban Operasional sebesar Rp164 juta. Berapakah rasio Margin Laba Bersih (Net Profit Margin) pada Kuartal IV?",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Pendapatan & Beban Jasa Logistik Q4 (Rp Juta)",
      "caption": "Net Profit Margin mengukur porsi laba bersih yang dihasilkan dari setiap Rp100 pendapatan.",
      "data": {
        "labels": [
          "Pendapatan",
          "Bbn Gaji",
          "Bbn BBM",
          "Bbn Lain",
          "Laba Bersih"
        ],
        "values": [
          200,
          72,
          58,
          34,
          36
        ],
        "unit": " jt"
      }
    },
    "options": [
      "15,0%",
      "16,4%",
      "18,0%",
      "22,0%",
      "36,0%"
    ],
    "answerIndex": 2,
    "formulaHint": "Net Profit Margin (NPM) = (Laba Bersih ÷ Pendapatan) × 100%.",
    "solution": [
      "Hitung Total Beban: Rp72 jt + Rp58 jt + Rp34 jt = Rp164 juta.",
      "Hitung Laba Bersih: Rp200 jt - Rp164 jt = Rp36 juta.",
      "Hitung Net Profit Margin: (Rp36 juta ÷ Rp200 juta) × 100% = 18,0%. Artinya setiap Rp100 pendapatan menghasilkan laba bersih Rp18."
    ]
  },
  {
    "id": "k12-cur-32",
    "conceptKey": "g12:bab5:alur-tahap-pelaporan-dan-penutupan-siklus-akuntansi",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Akuntansi — Urutan Tahap Pelaporan & Penutupan Siklus",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan rangkaian akhir siklus akuntansi setelah Neraca Saldo Disesuaikan rampung. Alasan teknis mengapa Laporan Laba Rugi WAJIB disusun lebih dahulu sebelum Laporan Perubahan Ekuitas dan Laporan Posisi Keuangan (Neraca) adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Urutan Penyusunan Laporan Keuangan & Penutupan Periode",
      "caption": "Angka output satu laporan menjadi input bagi laporan keuangan berikutnya.",
      "data": {
        "steps": [
          "Lap. Laba Rugi",
          "Perubahan Ekuitas",
          "Neraca (Posisi)",
          "Penutup & NSSP"
        ]
      }
    },
    "options": [
      "Karena angka Laba/Rugi Bersih dari Laporan Laba Rugi diperlukan untuk menghitung Modal Akhir pada Laporan Perubahan Ekuitas, dan Modal Akhir tersebut dimasukkan ke sisi Ekuitas pada Neraca",
      "Karena Laporan Laba Rugi hanya memuat saldo Kas dan Utang Bank pada akhir tahun",
      "Karena Neraca tidak memerlukan angka Modal Akhir dari Laporan Perubahan Ekuitas",
      "Karena Jurnal Penutup harus disusun terlebih dahulu sebelum seluruh angka Pendapatan masuk ke Laporan Laba Rugi",
      "Karena Laporan Perubahan Ekuitas hanya dibuat oleh perusahaan yang mengalami kerugian"
    ],
    "answerIndex": 0,
    "formulaHint": "Keterkaitan antar-laporan: Laba Bersih (LR) → Modal Akhir (Perubahan Ekuitas) → Ekuitas Akhir (Neraca).",
    "solution": [
      "Urutan laporan keuangan bersifat berantai: Laporan Laba Rugi menghasilkan angka Laba/Rugi Bersih.",
      "Angka Laba/Rugi Bersih diteruskan ke Laporan Perubahan Ekuitas untuk menghitung Modal Akhir.",
      "Selanjutnya Modal Akhir tersebut dicantumkan pada bagian Ekuitas Laporan Posisi Keuangan (Neraca) agar Aset = Liabilitas + Ekuitas seimbang."
    ]
  },
  {
    "id": "k12-cur-33",
    "conceptKey": "g12:bab5:grafik-pertumbuhan-modal-akhir-vs-prive-berlebih",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pengaruh Prive Berlebih Terhadap Ekuitas UMKM",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan perkembangan saldo Modal Akhir sebuah biro perjalanan wisata dari tahun 2022 hingga 2025 (dalam Rp juta). Meskipun pada tahun 2025 biro perjalanan tetap membukukan Laba Bersih Rp40 juta, saldo Modal Akhirnya justru turun dari Rp210 juta (2024) menjadi Rp195 juta (2025). Penyebab akuntansi paling tepat dari penurunan ekuitas tersebut adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Saldo Modal Akhir Biro Perjalanan Wisata (Rp Juta)",
      "caption": "Evaluasi hubungan antara Laba Bersih, Setoran Modal, dan Prive Pemilik.",
      "data": {
        "labels": [
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          140,
          175,
          210,
          195
        ],
        "unit": " jt",
        "yLabel": "Ekuitas (Rp jt)"
      }
    },
    "options": [
      "Biro perjalanan memperoleh pinjaman bank jangka panjang baru sebesar Rp55 juta",
      "Pemilik mengambil Prive sebesar Rp55 juta pada tahun 2025, melebihi Laba Bersih Rp40 juta sehingga modal bersih tergerus Rp15 juta",
      "Seluruh beban listrik tahun 2025 tidak dicatat di Laporan Laba Rugi",
      "Biro perjalanan membeli mobil operasional secara tunai sebesar Rp15 juta",
      "Pemilik menyetor tambahan modal baru sebesar Rp15 juta pada pertengahan 2025"
    ],
    "answerIndex": 1,
    "formulaHint": "Perubahan Modal = Laba Bersih - Prive (jika tanpa setoran baru). Bila Modal turun meski Laba (+), berarti Prive > Laba Bersih.",
    "solution": [
      "Hitung perubahan modal tahun 2025: Rp195 juta - Rp210 juta = -Rp15 juta (turun Rp15 juta).",
      "Substitusikan ke rumus: Modal Akhir = Modal Awal + Laba Bersih - Prive → 195 = 210 + 40 - Prive → Prive = 250 - 195 = Rp55 juta.",
      "Pengambilan prive Rp55 juta yang melampaui laba bersih Rp40 juta menggerus modal usaha sebesar Rp15 juta."
    ]
  },
  {
    "id": "k12-cur-34",
    "conceptKey": "g12:bab5:karakteristik-neraca-saldo-setelah-penutupan-nssp",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — Neraca Saldo Setelah Penutupan (NSSP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai isi dan fungsi Neraca Saldo Setelah Penutupan (Post-Closing Trial Balance / NSSP) pada akhir siklus akuntansi!",
    "statements": [
      {
        "text": "NSSP hanya memuat akun-akun riil (permanen), yaitu Aset, Akumulasi Penyusutan, Liabilitas, dan Modal Akhir yang saldonya dibawa ke awal periode berikutnya.",
        "answer": true,
        "explanation": "Akun nominal dan prive sudah bersaldo nol setelah posting Jurnal Penutup."
      },
      {
        "text": "Akun Pendapatan Jasa, Beban Gaji, Beban Sewa, Ikhtisar Laba Rugi, dan Prive TIDAK lagi muncul bersaldo di dalam NSSP.",
        "answer": true,
        "explanation": "Seluruh akun sementara (temporary accounts) telah dinolkan melalui Jurnal Penutup."
      },
      {
        "text": "Saldo Modal yang tercantum di dalam NSSP harus sama persis dengan angka Modal Akhir pada Laporan Perubahan Ekuitas dan Neraca.",
        "answer": true,
        "explanation": "Setelah laba bersih dan prive ditutup ke akun Modal, saldo Modal di buku besar mencerminkan Modal Akhir."
      },
      {
        "text": "NSSP berfungsi menghitung ulang besarnya Laba Bersih tahun berjalan dengan mengurangkan seluruh saldo Beban dari Pendapatan.",
        "answer": false,
        "explanation": "NSSP tidak lagi memiliki akun Pendapatan dan Beban; fungsinya adalah memverifikasi keseimbangan akun riil sebelum membuka periode akuntansi baru."
      }
    ],
    "formulaHint": "Isi NSSP = HANYA Akun Riil (Aset, Liabilitas, Ekuitas Akhir). Seluruh Akun Nominal & Prive = Rp0.",
    "solution": [
      "(1) Benar — NSSP hanya menampilkan akun riil/neraca yang menjadi saldo awal tahun buku berikutnya.",
      "(2) Benar — Seluruh akun sementara (Pendapatan, Beban, ILR, Prive) sudah dinolkan.",
      "(3) Benar — Saldo Modal di NSSP identik dengan Modal Akhir pada Laporan Perubahan Ekuitas.",
      "(4) Salah — Perhitungan Laba Bersih dilakukan sebelum Jurnal Penutup, bukan di NSSP."
    ]
  },
  {
    "id": "k12-cur-35",
    "conceptKey": "g12:bab5:kriteria-empat-ajp-memerlukan-jurnal-pembalik",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Akun yang Memerlukan Jurnal Pembalik (Reversing)",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Jurnal Pembalik (Reversing Entries) bersifat opsional dan dibuat pada awal periode baru (1 Januari) untuk mencegah pencatatan ganda serta memudahkan pencatatan rutin. Tentukan Benar atau Salah apakah AJP berikut memerlukan Jurnal Pembalik!",
    "statements": [
      {
        "text": "AJP Beban Gaji yang Masih Harus Dibayar (Debit Beban Gaji / Kredit Utang Gaji) memerlukan Jurnal Pembalik pada 1 Januari agar saat gaji dibayar rutin tidak terjadi pencatatan beban ganda.",
        "answer": true,
        "explanation": "Seluruh beban akrual (masih harus dibayar) termasuk 4 pos utama yang dibalik pada awal periode baru."
      },
      {
        "text": "AJP Pendapatan Bunga yang Masih Harus Diterima (Debit Piutang Bunga / Kredit Pendapatan Bunga) memerlukan Jurnal Pembalik pada 1 Januari.",
        "answer": true,
        "explanation": "Pendapatan akrual (masih harus diterima) menimbulkan akun riil baru (piutang) sehingga lazim dibalik."
      },
      {
        "text": "AJP Sewa Dibayar di Muka yang pada awalnya dicatat dengan Pendekatan Beban (AJP: Debit Sewa Dibayar di Muka / Kredit Beban Sewa) memerlukan Jurnal Pembalik agar konsisten dengan pencatatan rutin.",
        "answer": true,
        "explanation": "Beban dibayar di muka pendekatan beban dan pendapatan diterima di muka pendekatan pendapatan termasuk pos yang dibalik."
      },
      {
        "text": "AJP Beban Penyusutan Peralatan (Debit Beban Penyusutan / Kredit Akumulasi Penyusutan) wajib dibuatkan Jurnal Pembalik setiap tanggal 1 Januari.",
        "answer": false,
        "explanation": "Akumulasi Penyusutan merupakan akun permanen yang terakumulasi sepanjang umur aset sehingga TIDAK PERNAH dibalik."
      }
    ],
    "formulaHint": "4 AJP yang dibalik: (1) Beban masih harus dibayar, (2) Pendapatan masih harus diterima, (3) Beban dibayar di muka (pendekatan beban), (4) Pendapatan diterima di muka (pendekatan pendapatan). Penyusutan & Perlengkapan (harta) TIDAK dibalik!",
    "solution": [
      "(1) Benar — Beban akrual (Utang Gaji) dibalik agar pembayaran gaji perdana bulan Januari cukup didebit ke Beban Gaji secara rutin.",
      "(2) Benar — Pendapatan akrual (Piutang Bunga) dibalik pada 1 Januari untuk menghindari pengakuan ganda saat kas diterima.",
      "(3) Benar — Beban dibayar di muka yang awalnya dicatat sebagai beban dibalik agar akun beban kembali aktif di awal tahun.",
      "(4) Salah — AJP Penyusutan aset tetap tidak pernah dibuatkan jurnal pembalik."
    ]
  },
  {
    "id": "k12-cur-36",
    "conceptKey": "g12:bab6:perhitungan-syarat-pembayaran-2-10-n-30-dan-retur",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Transaksi Perusahaan Dagang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut mencatat rangkaian transaksi pembelian barang dagang UD Harapan dari pemasok PT Grosir Prima. Berdasarkan syarat pembayaran 2/10, n/30 dan retur yang terjadi, jurnal pelunasan pada tanggal 11 Mei yang tepat adalah...",
    "media": {
      "type": "table",
      "title": "Riwayat Transaksi Pembelian Kredit & Retur UD Harapan",
      "caption": "Potongan 2% hanya dihitung dari sisa utang bersih setelah dikurangi retur (jika dilunasi ≤ 10 hari).",
      "headers": [
        "Tanggal",
        "Transaksi Dagang",
        "Nominal"
      ],
      "rows": [
        [
          "3 Mei",
          "Pembelian barang dagang secara kredit, syarat 2/10, n/30",
          "Rp25.000.000"
        ],
        [
          "6 Mei",
          "Mengembalikan sebagian barang yang cacat (Retur Pembelian)",
          "Rp3.000.000"
        ],
        [
          "11 Mei",
          "Melunasi seluruh sisa utang faktur tanggal 3 Mei",
          "..."
        ]
      ]
    },
    "options": [
      "Debit: Utang Dagang Rp25.000.000; Kredit: Kas Rp24.500.000, Potongan Pembelian Rp500.000",
      "Debit: Utang Dagang Rp22.000.000; Kredit: Kas Rp22.000.000 (tidak mendapat potongan)",
      "Debit: Utang Dagang Rp22.000.000; Kredit: Kas Rp21.500.000, Potongan Pembelian Rp500.000",
      "Debit: Utang Dagang Rp22.000.000; Kredit: Kas Rp21.560.000, Potongan Pembelian Rp440.000",
      "Debit: Pembelian Rp22.000.000; Kredit: Kas Rp21.560.000, Potongan Pembelian Rp440.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Sisa Utang = Faktur Awal - Retur. Jika jeda pelunasan ≤ 10 hari, Potongan = 2% × Sisa Utang; Kas Dibayar = Sisa Utang - Potongan.",
    "solution": [
      "Hitung sisa Utang Dagang setelah retur 6 Mei: Rp25.000.000 - Rp3.000.000 = Rp22.000.000.",
      "Cek masa potongan: dari 3 Mei ke 11 Mei berjarak 8 hari (≤ 10 hari) sehingga UD Harapan berhak atas potongan 2%.",
      "Hitung potongan pembelian: 2% × Rp22.000.000 = Rp440.000. Kas bersih dibayar = Rp22.000.000 - Rp440.000 = Rp21.560.000.",
      "Jurnal 11 Mei: Debit Utang Dagang Rp22.000.000; Kredit Kas Rp21.560.000 dan Kredit Potongan Pembelian Rp440.000."
    ]
  },
  {
    "id": "k12-cur-37",
    "conceptKey": "g12:bab6:klasifikasi-lima-jurnal-khusus-perusahaan-dagang",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — Pemetaan 5 Jurnal Khusus Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memuat empat transaksi harian pada PD Bintang Jaya. Pasangan Jurnal Khusus yang paling tepat untuk mencatat Transaksi T1, T2, T3, dan T4 secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Empat Transaksi Harian PD Bintang Jaya",
      "caption": "Pilih antara Jurnal Pembelian (JB), Jurnal Penjualan (JJ), Jurnal Penerimaan Kas (JKM), Jurnal Pengeluaran Kas (JKK), atau Memorial (JU).",
      "headers": [
        "Kode",
        "Uraian Transaksi Dagang"
      ],
      "rows": [
        [
          "T1",
          "Menjual barang dagang Rp12.000.000 kepada Toko Mawar dengan syarat 2/10, n/30"
        ],
        [
          "T2",
          "Membeli barang dagang secara tunai Rp8.500.000 dari CV Cahaya"
        ],
        [
          "T3",
          "Menerima pelunasan piutang dari Toko Melati Rp6.000.000 dengan potongan 2%"
        ],
        [
          "T4",
          "Membeli barang dagang secara kredit Rp18.000.000 dari PT Sentosa"
        ]
      ]
    },
    "options": [
      "T1: JJ, T2: JB, T3: JKM, T4: JKK",
      "T1: JJ, T2: JKK, T3: JU, T4: JB",
      "T1: JKM, T2: JKK, T3: JJ, T4: JB",
      "T1: JB, T2: JKK, T3: JKM, T4: JJ",
      "T1: JJ, T2: JKK, T3: JKM, T4: JB"
    ],
    "answerIndex": 4,
    "formulaHint": "JB = beli kredit; JJ = jual kredit; JKM = semua kas masuk (jual tunai/tagih piutang); JKK = semua kas keluar (beli tunai/bayar utang/beban); JU = retur kredit & AJP.",
    "solution": [
      "T1 (penjualan barang dagang secara kredit) → Jurnal Penjualan (JJ).",
      "T2 (pembelian barang dagang secara TUNAI → ada kas keluar!) → Jurnal Pengeluaran Kas (JKK), bukan Jurnal Pembelian.",
      "T3 (menerima kas pelunasan piutang) → Jurnal Penerimaan Kas (JKM).",
      "T4 (pembelian barang dagang secara kredit) → Jurnal Pembelian (JB)."
    ]
  },
  {
    "id": "k12-cur-38",
    "conceptKey": "g12:bab6:rekapitulasi-jurnal-penerimaan-kas-distributor-sembako",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Rekapitulasi Jurnal Penerimaan Kas (JKM)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menunjukkan dua transaksi kas masuk pada Distributor Sembako Laris selama satu pekan. Apabila keduanya dicatat dalam Jurnal Penerimaan Kas (JKM) dan dibuatkan rekapitulasinya, komposisi total kolom Debit dan Kredit yang seimbang 100% adalah...",
    "media": {
      "type": "table",
      "title": "Transaksi Kas Masuk Distributor Sembako Laris",
      "caption": "Potongan Penjualan bersaldo normal Debit (pengurang kas yang diterima dari pelunasan piutang).",
      "headers": [
        "Tanggal",
        "Transaksi Kas Masuk",
        "Detail Nominal"
      ],
      "rows": [
        [
          "2 Jun",
          "Penjualan tunai barang dagang kepada pelanggan",
          "Rp14.000.000"
        ],
        [
          "5 Jun",
          "Pelunasan piutang Toko Sinar Rp10.000.000 (syarat 2/10, n/30 dalam masa diskon)",
          "Potongan 2% = Rp200.000"
        ]
      ]
    },
    "options": [
      "Debit: Kas Rp24.200.000; Kredit: Penjualan Rp14.000.000, Piutang Dagang Rp10.000.000 & Potongan Penjualan Rp200.000",
      "Debit: Kas Rp24.000.000; Kredit: Penjualan Rp14.000.000, Piutang Dagang Rp9.800.000 & Potongan Penjualan Rp200.000",
      "Debit: Kas Rp23.800.000; Kredit: Penjualan Rp14.000.000 & Piutang Dagang Rp9.800.000",
      "Debit: Kas Rp23.800.000 & Potongan Penjualan Rp200.000 (Total Rp24.000.000); Kredit: Penjualan Rp14.000.000 & Piutang Dagang Rp10.000.000 (Total Rp24.000.000)",
      "Debit: Kas Rp14.000.000 & Piutang Dagang Rp10.000.000; Kredit: Penjualan Rp24.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "JKM sisi Debit = Kas + Potongan Penjualan. JKM sisi Kredit = Penjualan + Piutang Dagang + Serba-Serbi. Total Debit wajib = Total Kredit.",
    "solution": [
      "Transaksi 2 Jun: Debit Kas Rp14.000.000; Kredit Penjualan Rp14.000.000.",
      "Transaksi 5 Jun: Debit Kas Rp9.800.000 dan Debit Potongan Penjualan Rp200.000; Kredit Piutang Dagang Rp10.000.000.",
      "Rekapitulasi JKM: Total Debit = Kas (Rp23.800.000) + Potongan Penjualan (Rp200.000) = Rp24.000.000. Total Kredit = Penjualan (Rp14.000.000) + Piutang Dagang (Rp10.000.000) = Rp24.000.000."
    ]
  },
  {
    "id": "k12-cur-39",
    "conceptKey": "g12:bab6:fungsi-rekonsiliasi-buku-besar-pembantu-utang-piutang",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — Buku Besar Pembantu Piutang & Utang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai peran dan mekanisme rekonsiliasi Buku Besar Pembantu (Subsidiary Ledger) pada perusahaan dagang!",
    "statements": [
      {
        "text": "Buku Besar Pembantu Piutang mencatat rincian mutasi tagihan untuk setiap pelanggan secara individu (misalnya kartu Toko A, Toko B, Toko C) agar perusahaan tahu persis siapa yang menunggak.",
        "answer": true,
        "explanation": "Buku besar pembantu merinci saldo akun pengendali per nama debitur/pelanggan atau kreditur/pemasok."
      },
      {
        "text": "Pada akhir bulan, jumlah total seluruh saldo dalam Daftar Saldo Buku Besar Pembantu Utang WAJIB sama persis dengan saldo akhir akun pengendali Utang Dagang di Buku Besar Utama.",
        "answer": true,
        "explanation": "Jika total daftar pembantu tidak sama dengan saldo Buku Besar Utama, berarti terdapat kesalahan posting yang harus segera ditelusuri."
      },
      {
        "text": "Pencatatan ke Buku Besar Pembantu Piutang dilakukan secara harian langsung dari bukti transaksi atau Jurnal Penjualan, JKM (pelunasan piutang), dan Jurnal Umum (retur penjualan kredit).",
        "answer": true,
        "explanation": "Buku pembantu diperbarui harian agar informasi sisa tagihan tiap pelanggan selalu terkini."
      },
      {
        "text": "Pembelian barang dagang secara tunai harus selalu dicatat ke dalam Buku Besar Pembantu Utang agar daftar pemasok terlihat lengkap.",
        "answer": false,
        "explanation": "Pembelian tunai tidak menimbulkan utang dagang sehingga tidak dicatat di Buku Besar Pembantu Utang."
      }
    ],
    "formulaHint": "Total Saldo Buku Besar Pembantu Piutang = Saldo Buku Besar Utama Piutang Dagang (demikian pula untuk Utang Dagang).",
    "solution": [
      "(1) Benar — Buku pembantu piutang menyajikan rincian tagihan per individu pelanggan.",
      "(2) Benar — Kesesuaian antara total daftar pembantu dan saldo akun pengendali di Buku Besar Utama menjadi kontrol pengendalian internal.",
      "(3) Benar — Mutasi piutang tiap pelanggan dicatat harian dari faktur jual kredit, pelunasan (JKM), dan nota kredit retur (JU).",
      "(4) Salah — Transaksi tunai tidak memengaruhi akun Utang Dagang maupun Buku Besar Pembantu Utang."
    ]
  },
  {
    "id": "k12-cur-40",
    "conceptKey": "g12:bab6:alur-jurnal-khusus-rekapitulasi-ke-buku-besar",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Alur Rekapitulasi Jurnal Khusus ke Buku Besar",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut memperlihatkan proses pemindahan data dari Jurnal Khusus ke Buku Besar Utama pada perusahaan dagang berskala menengah. Manfaat utama penyusunan tahap \"Rekapitulasi Jurnal Khusus\" pada akhir bulan sebelum posting adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Posting Jurnal Khusus ke Buku Besar Perusahaan Dagang",
      "caption": "Efisiensi pencatatan transaksi dagang yang berfrekuensi tinggi.",
      "data": {
        "steps": [
          "Bukti Dagang",
          "Jurnal Khusus",
          "Rekapitulasi",
          "Buku Besar Utama"
        ]
      }
    },
    "options": [
      "Memastikan total Debit sama dengan total Kredit pada setiap Jurnal Khusus serta meringkas angka posting bulanan ke Buku Besar Utama agar efisien dan minim kesalahan",
      "Menghapus seluruh rincian faktur pelanggan dari catatan akuntansi perusahaan",
      "Mengubah seluruh penjualan kredit menjadi penjualan tunai secara otomatis",
      "Menggantikan kewajiban penghitungan fisik persediaan barang di gudang",
      "Memisahkan kas pemilik pribadi ke dalam Buku Besar Pembantu Piutang"
    ],
    "answerIndex": 0,
    "formulaHint": "Rekapitulasi Jurnal Khusus menguji keseimbangan Debit = Kredit tiap jurnal khusus sekaligus meringkas total akun per kode agar posting ke Buku Besar Utama cukup 1 kali per bulan.",
    "solution": [
      "Perusahaan dagang memiliki ratusan hingga ribuan transaksi sejenis per bulan; memposting satu per satu ke Buku Besar Utama sangat tidak efisien.",
      "Tahap Rekapitulasi menjumlahkan total per nomor akun di masing-masing Jurnal Khusus, menguji keseimbangan Debit = Kredit, lalu memposting totalnya sekali sebulan ke Buku Besar Utama."
    ]
  },
  {
    "id": "k12-cur-41",
    "conceptKey": "g12:bab6:grafik-penjualan-kredit-dan-manfaat-potongan-tunai",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / UTBK Ekonomi — Kebijakan Kredit Dagang & Arus Kas",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan rata-rata waktu penagihan piutang (hari) sebuah distributor sebelum dan sesudah memberlakukan syarat potongan tunai 2/10, n/30 kepada toko ritel mitranya. Tujuan manajerial utama perusahaan menawarkan potongan penjualan 2/10, n/30 meskipun sedikit mengurangi penerimaan bruto adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Rata-Rata Periode Penagihan Piutang Distributor (Hari)",
      "caption": "Syarat 2/10, n/30 memberi diskon 2% bila pembeli melunasi maksimal 10 hari sejak tanggal faktur.",
      "data": {
        "labels": [
          "Q1 (n/30)",
          "Q2 (n/30)",
          "Q3 (2/10)",
          "Q4 (2/10)"
        ],
        "values": [
          29,
          31,
          14,
          11
        ],
        "unit": " hr"
      }
    },
    "options": [
      "Membuat seluruh pelanggan beralih membayar melebihi jatuh tempo 30 hari",
      "Meningkatkan beban pajak pertambahan nilai yang harus disetor setiap kuartal",
      "Memperlambat pembayaran pelanggan agar nilai piutang di neraca tampak sangat besar",
      "Menghapus akun Penjualan dari Laporan Laba Rugi perusahaan dagang",
      "Mempercepat perputaran arus kas masuk (likuiditas) dan menekan risiko piutang tak tertagih (bad debt)"
    ],
    "answerIndex": 4,
    "formulaHint": "Diskon 2/10, n/30 mempercepat arus kas masuk (dari ~30 hari ke ~11 hari) sehingga modal kerja lebih cepat berputar dan risiko gagal bayar turun.",
    "solution": [
      "Grafik menunjukkan rata-rata pelunasan piutang terpangkas drastis dari 29–31 hari menjadi 11–14 hari setelah diskon 2/10, n/30 diterapkan.",
      "Meskipun perusahaan memberikan potongan 2%, arus kas yang masuk jauh lebih cepat meningkatkan likuiditas modal kerja dan menurunkan risiko piutang macet."
    ]
  },
  {
    "id": "k12-cur-42",
    "conceptKey": "g12:bab6:syarat-penyerahan-fob-shipping-vs-destination-point",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — FOB Shipping Point vs FOB Destination Point",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada 29 Desember, PT Surabaya mengirim barang dagang ke Toko Makassar dan barang masih berada di kapal laut pada 31 Desember (tiba 3 Januari). Evaluasilah implikasi syarat FOB Shipping Point vs FOB Destination Point berikut!",
    "statements": [
      {
        "text": "Dengan syarat FOB Shipping Point (prangko gudang penjual), hak milik, ongkos angkut, dan risiko kerusakan di perjalanan berpindah ke pembeli sejak barang keluar dari gudang penjual.",
        "answer": true,
        "explanation": "Pada FOB Shipping Point, transaksi dianggap sah terjadi saat barang diserahkan ke kurir/kapal di lokasi penjual."
      },
      {
        "text": "Jika memakai FOB Shipping Point, barang yang masih berada di kapal pada 31 Desember sudah masuk sebagai Persediaan Akhir milik PEMBELI (Toko Makassar).",
        "answer": true,
        "explanation": "Karena hak milik sudah berpindah saat pengiriman 29 Desember, barang dalam perjalanan tersebut adalah aset pembeli."
      },
      {
        "text": "Dengan syarat FOB Destination Point (prangko gudang pembeli), penjual menanggung ongkos kirim dan risiko di perjalanan sehingga barang di kapal per 31 Desember masih menjadi persediaan PENJUAL (PT Surabaya).",
        "answer": true,
        "explanation": "Hak milik baru berpindah saat barang benar-benar tiba di gudang pembeli pada 3 Januari."
      },
      {
        "text": "Pada syarat FOB Shipping Point, biaya ongkos angkut yang dibayar pembeli dicatat oleh penjual sebagai Beban Angkut Pembelian.",
        "answer": false,
        "explanation": "Pembeli yang menanggung dan mencatatnya sebagai Beban Angkut Pembelian; penjual tidak menanggung ongkos angkut pada FOB Shipping Point."
      }
    ],
    "formulaHint": "FOB Shipping Point = hak milik & ongkir pindah di gudang penjual (milik pembeli saat di jalan). FOB Destination Point = hak milik & ongkir pindah di gudang pembeli (masih milik penjual saat di jalan).",
    "solution": [
      "(1) Benar — FOB Shipping Point memindahkan risiko, ongkir, dan kepemilikan saat barang keluar dari gudang penjual.",
      "(2) Benar — Barang dalam perjalanan per 31 Desember masuk persediaan akhir pembeli bila syaratnya FOB Shipping Point.",
      "(3) Benar — Pada FOB Destination Point, barang belum berpindah kepemilikan sampai tiba di gudang pembeli.",
      "(4) Salah — Pada FOB Shipping Point, ongkir ditanggung dan dicatat oleh pembeli (Beban Angkut Pembelian), bukan penjual."
    ]
  },
  {
    "id": "k12-cur-43",
    "conceptKey": "g12:bab6:transaksi-khusus-masuk-jurnal-umum-memorial-dagang",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Identifikasi Transaksi Jurnal Memorial Perusahaan Dagang",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Meskipun perusahaan dagang menggunakan empat Jurnal Khusus (JB, JJ, JKM, JKK), Jurnal Umum (Memorial) tetap diperlukan. Tentukan Benar atau Salah apakah transaksi berikut dicatat di Jurnal Umum (Memorial)!",
    "statements": [
      {
        "text": "Mengembalikan barang dagang yang rusak atas pembelian kredit sebelumnya (Retur Pembelian Kredit) → dicatat di Jurnal Umum (Debit Utang Dagang / Kredit Retur Pembelian).",
        "answer": true,
        "explanation": "Retur pembelian kredit tidak melibatkan kas dan bukan transaksi pembelian baru sehingga masuk Jurnal Memorial."
      },
      {
        "text": "Menerima kembali barang dagang rusak dari pelanggan atas penjualan kredit sebelumnya (Retur Penjualan Kredit) → dicatat di Jurnal Umum (Debit Retur Penjualan / Kredit Piutang Dagang).",
        "answer": true,
        "explanation": "Retur penjualan kredit mengurangi piutang tanpa kas keluar sehingga dicatat di Jurnal Memorial."
      },
      {
        "text": "Jurnal Penyesuaian (AJP) dan Jurnal Penutup pada akhir periode akuntansi perusahaan dagang → dicatat di Jurnal Umum (Memorial).",
        "answer": true,
        "explanation": "Seluruh AJP, jurnal koreksi, dan jurnal penutup dicatat dalam Jurnal Umum."
      },
      {
        "text": "Menerima pengembalian barang dagang atas penjualan TUNAI dan langsung mengembalikan uang kas kepada pembeli → dicatat di Jurnal Umum (Memorial).",
        "answer": false,
        "explanation": "Karena ada pengeluaran uang kas langsung kepada pembeli, transaksi tersebut dicatat di Jurnal Pengeluaran Kas (JKK), bukan Jurnal Memorial."
      }
    ],
    "formulaHint": "Jurnal Umum (Memorial) dagang menampung: Retur pembelian/penjualan KREDIT, AJP, Jurnal Koreksi, Jurnal Penutup, dan beli aset non-dagang kredit (bila JB khusus persediaan).",
    "solution": [
      "(1) Benar — Retur pembelian kredit dicatat di Jurnal Umum (Memorial).",
      "(2) Benar — Retur penjualan kredit dicatat di Jurnal Umum (Memorial).",
      "(3) Benar — AJP dan Jurnal Penutup selalu dicatat di Jurnal Umum.",
      "(4) Salah — Retur penjualan yang disertai pengembalian uang tunai melibatkan kas keluar sehingga dicatat di JKK."
    ]
  },
  {
    "id": "k12-cur-44",
    "conceptKey": "g12:bab7:perhitungan-pembelian-bersih-btud-dan-hpp-dagang",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Harga Pokok Penjualan)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan data akun persediaan dan pembelian PD Sejahtera selama tahun 2025. Berdasarkan data tersebut, berapakah nilai Barang Tersedia untuk Dijual (BTUD) dan Harga Pokok Penjualan (HPP) secara berurutan?",
    "media": {
      "type": "table",
      "title": "Komponen Harga Pokok Penjualan PD Sejahtera Tahun 2025",
      "caption": "Hati-hati membedakan Beban Angkut Pembelian (masuk HPP) dari Beban Angkut Penjualan (beban usaha).",
      "headers": [
        "Akun Perusahaan Dagang",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Persediaan Barang Dagang Awal (1 Jan)",
          "Rp42.000.000"
        ],
        [
          "Pembelian",
          "Rp130.000.000"
        ],
        [
          "Beban Angkut Pembelian",
          "Rp6.000.000"
        ],
        [
          "Retur Pembelian",
          "Rp4.000.000"
        ],
        [
          "Potongan Pembelian",
          "Rp2.000.000"
        ],
        [
          "Beban Angkut Penjualan",
          "Rp5.000.000"
        ],
        [
          "Persediaan Barang Dagang Akhir (31 Des)",
          "Rp37.000.000"
        ]
      ]
    },
    "options": [
      "BTUD = Rp172.000.000 dan HPP = Rp135.000.000",
      "BTUD = Rp177.000.000 dan HPP = Rp140.000.000",
      "BTUD = Rp166.000.000 dan HPP = Rp129.000.000",
      "BTUD = Rp172.000.000 dan HPP = Rp140.000.000",
      "BTUD = Rp178.000.000 dan HPP = Rp141.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Pembelian Bersih = Pembelian + Beban Angkut Pembelian - Retur - Potongan. BTUD = Persediaan Awal + Pembelian Bersih. HPP = BTUD - Persediaan Akhir.",
    "solution": [
      "Hitung Pembelian Bersih: Rp130.000.000 + Rp6.000.000 - Rp4.000.000 - Rp2.000.000 = Rp130.000.000 (Beban Angkut Penjualan adalah beban usaha, bukan komponen HPP).",
      "Hitung BTUD: Persediaan Awal (Rp42.000.000) + Pembelian Bersih (Rp130.000.000) = Rp172.000.000.",
      "Hitung HPP: BTUD (Rp172.000.000) - Persediaan Akhir (Rp37.000.000) = Rp135.000.000."
    ]
  },
  {
    "id": "k12-cur-45",
    "conceptKey": "g12:bab7:rekayasa-balik-persediaan-akhir-dari-laba-kotor-dan-hpp",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Rekayasa Balik Persediaan Akhir Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebagian catatan gudang Toko Elektronika Nusantara rusak akibat banjir, namun data keuangan pada tabel berikut masih tersimpan utuh. Dengan metode rekayasa balik (reverse engineering) dari Laba Kotor dan BTUD, berapakah nilai Persediaan Barang Dagang Akhir per 31 Desember?",
    "media": {
      "type": "table",
      "title": "Data Keuangan Terselamatkan Toko Elektronika Nusantara",
      "caption": "Gunakan hubungan Laba Kotor = Penjualan Bersih - HPP dan HPP = BTUD - Persediaan Akhir.",
      "headers": [
        "Komponen Laporan Laba Rugi",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Penjualan Bersih",
          "Rp250.000.000"
        ],
        [
          "Laba Kotor",
          "Rp75.000.000"
        ],
        [
          "Persediaan Barang Dagang Awal",
          "Rp45.000.000"
        ],
        [
          "Pembelian Bersih",
          "Rp168.000.000"
        ],
        [
          "Persediaan Barang Dagang Akhir",
          "X = ..."
        ]
      ]
    },
    "options": [
      "Rp32.000.000",
      "Rp35.000.000",
      "Rp38.000.000",
      "Rp42.000.000",
      "Rp48.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "HPP = Penjualan Bersih - Laba Kotor. BTUD = Persediaan Awal + Pembelian Bersih. Persediaan Akhir = BTUD - HPP.",
    "solution": [
      "Cari HPP dari Laba Kotor: HPP = Penjualan Bersih (Rp250.000.000) - Laba Kotor (Rp75.000.000) = Rp175.000.000.",
      "Hitung BTUD: Persediaan Awal (Rp45.000.000) + Pembelian Bersih (Rp168.000.000) = Rp213.000.000.",
      "Cari Persediaan Akhir: BTUD (Rp213.000.000) - HPP (Rp175.000.000) = Rp38.000.000."
    ]
  },
  {
    "id": "k12-cur-46",
    "conceptKey": "g12:bab7:penilaian-persediaan-periodik-fifo-vs-average",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Penilaian Persediaan Periodik FIFO vs Average",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memuat mutasi pembelian semen pada Toko Bahan Bangunan Karya selama bulan Mei (sistem periodik). Hasil penghitungan fisik pada 31 Mei menunjukkan sisa persediaan akhir sebanyak 100 sak (300 sak terjual). Berapakah nilai Persediaan Akhir menurut metode FIFO dan metode Rata-Rata Tertimbang (Average) secara berurutan?",
    "media": {
      "type": "table",
      "title": "Mutasi Stok Semen Toko Bahan Bangunan Karya (Mei)",
      "caption": "Total tersedia dijual: 400 sak dengan total biaya perolehan Rp4.900.000.",
      "headers": [
        "Tanggal",
        "Keterangan",
        "Kuantitas",
        "Harga Beli / Sak",
        "Total Biaya"
      ],
      "rows": [
        [
          "1 Mei",
          "Persediaan Awal",
          "100 sak",
          "Rp10.000",
          "Rp1.000.000"
        ],
        [
          "10 Mei",
          "Pembelian I",
          "150 sak",
          "Rp12.000",
          "Rp1.800.000"
        ],
        [
          "22 Mei",
          "Pembelian II",
          "150 sak",
          "Rp14.000",
          "Rp2.100.000"
        ]
      ]
    },
    "options": [
      "FIFO = Rp1.000.000 dan Average = Rp1.225.000",
      "FIFO = Rp1.400.000 dan Average = Rp1.200.000",
      "FIFO = Rp1.400.000 dan Average = Rp1.225.000",
      "FIFO = Rp1.200.000 dan Average = Rp1.225.000",
      "FIFO = Rp1.400.000 dan Average = Rp1.300.000"
    ],
    "answerIndex": 2,
    "formulaHint": "FIFO Periodik: stok sisa berasal dari pembelian TERAKHIR. Average Periodik: Harga Rata-Rata = Total Biaya BTUD ÷ Total Unit Tersedia.",
    "solution": [
      "Metode FIFO (First-In First-Out): 300 sak yang terjual diambil dari batch paling awal, sehingga sisa 100 sak berasal dari Pembelian II (22 Mei @ Rp14.000) → Persediaan Akhir FIFO = 100 × Rp14.000 = Rp1.400.000 (HPP = Rp3.500.000).",
      "Metode Rata-Rata Tertimbang (Average): Biaya rata-rata per sak = Rp4.900.000 ÷ 400 sak = Rp12.250/sak.",
      "Persediaan Akhir Average = 100 × Rp12.250 = Rp1.225.000 (HPP = Rp3.675.000)."
    ]
  },
  {
    "id": "k12-cur-47",
    "conceptKey": "g12:bab7:kartu-persediaan-perpetual-fifo-suku-cadang",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Kartu Persediaan Perpetual FIFO Suku Cadang",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Toko Suku Cadang Motor Cepat menggunakan sistem pencatatan PERPETUAL metode FIFO dengan kartu mutasi barang pada tabel berikut. Berapakah besarnya Harga Pokok Penjualan (HPP) khusus pada transaksi Penjualan ke-2 tanggal 20 April (30 unit)?",
    "media": {
      "type": "table",
      "title": "Mutasi Stok Filter Oli (Sistem Perpetual Metode FIFO)",
      "caption": "Pada sistem perpetual, HPP dihitung seketika setiap kali terjadi penjualan.",
      "headers": [
        "Tanggal",
        "Transaksi",
        "Unit",
        "Harga Beli / Unit"
      ],
      "rows": [
        [
          "1 April",
          "Saldo Awal",
          "20 unit",
          "Rp50.000"
        ],
        [
          "5 April",
          "Pembelian I",
          "30 unit",
          "Rp60.000"
        ],
        [
          "10 April",
          "Penjualan ke-1",
          "25 unit",
          "(keluar FIFO)"
        ],
        [
          "15 April",
          "Pembelian II",
          "20 unit",
          "Rp65.000"
        ],
        [
          "20 April",
          "Penjualan ke-2",
          "30 unit",
          "(hitung HPP!)"
        ]
      ]
    },
    "options": [
      "Rp1.750.000",
      "Rp1.800.000",
      "Rp1.825.000",
      "Rp1.900.000",
      "Rp1.950.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Telusuri sisa stok secara kronologis setiap transaksi! Pada 10 Apr keluar 20 @ Rp50rb + 5 @ Rp60rb, sehingga tersisa 25 @ Rp60rb sebelum pembelian 15 Apr.",
    "solution": [
      "Stok sebelum 10 April: 20 unit @ Rp50.000 dan 30 unit @ Rp60.000.",
      "Penjualan ke-1 (10 Apr, 25 unit) secara FIFO mengeluarkan 20 unit @ Rp50.000 dan 5 unit @ Rp60.000 → sisa stok: 25 unit @ Rp60.000.",
      "Pembelian II (15 Apr): stok menjadi 25 unit @ Rp60.000 dan 20 unit @ Rp65.000.",
      "Penjualan ke-2 (20 Apr, 30 unit) secara FIFO mengeluarkan 25 unit @ Rp60.000 (Rp1.500.000) + 5 unit @ Rp65.000 (Rp325.000) → HPP Penjualan ke-2 = Rp1.825.000 (sisa akhir 15 unit @ Rp65.000 = Rp975.000)."
    ]
  },
  {
    "id": "k12-cur-48",
    "conceptKey": "g12:bab7:dampak-inflasi-harga-beli-terhadap-fifo-average-lifo",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Komparasi FIFO, Average & LIFO saat Inflasi",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan besarnya HPP (dalam Rp juta) yang dihasilkan oleh metode FIFO, Rata-Rata Tertimbang (Average), dan LIFO pada periode inflasi (ketika harga beli barang dari pemasok terus naik). Kesimpulan akuntansi dan perpajakan yang paling tepat berdasarkan grafik adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan HPP Metode FIFO, Average & LIFO Saat Harga Naik (Rp Juta)",
      "caption": "Penjualan bersih sama sebesar Rp500 juta untuk ketiga metode.",
      "data": {
        "labels": [
          "HPP FIFO",
          "HPP Average",
          "HPP LIFO"
        ],
        "values": [
          310,
          335,
          360
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Perbedaan metode penilaian persediaan tidak berpengaruh terhadap Laba Kotor maupun nilai Persediaan Akhir",
      "Saat harga beli naik, metode LIFO menghasilkan Laba Kotor paling besar dibandingkan FIFO",
      "Metode Average selalu menghasilkan HPP lebih tinggi daripada LIFO pada kondisi inflasi",
      "Di Indonesia, PSAK mewajibkan seluruh perusahaan terbuka memakai metode LIFO demi menghemat pajak",
      "Saat harga beli terus naik, metode FIFO menghasilkan HPP terendah (Rp310 jt), nilai Persediaan Akhir tertinggi di Neraca, dan Laba Kotor tertinggi (Rp190 jt); di Indonesia PSAK hanya mengizinkan FIFO dan Average (melarang LIFO)"
    ],
    "answerIndex": 4,
    "formulaHint": "Saat harga naik (Inflasi): FIFO → HPP terendah, Persediaan Akhir tertinggi, Laba tertinggi. PSAK 14 (IAS 2) mengizinkan FIFO & Average, melarang LIFO.",
    "solution": [
      "Pada kondisi harga beli naik, FIFO membebankan harga beli lama yang lebih murah ke HPP (Rp310 jt) sehingga Laba Kotor paling tinggi (Rp500 jt - Rp310 jt = Rp190 jt) dan nilai Persediaan Akhir di neraca paling mendekati harga pasar terkini.",
      "Metode Average selalu menghasilkan angka di tengah antara FIFO dan LIFO.",
      "Berdasarkan PSAK 14 (konvergensi IFRS/IAS 2), hanya metode Identifikasi Khusus, FIFO, dan Rata-Rata Tertimbang yang diperbolehkan di Indonesia (LIFO dilarang)."
    ]
  },
  {
    "id": "k12-cur-49",
    "conceptKey": "g12:bab7:grafik-tren-gross-profit-margin-ritel-fesyen",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Tren Gross Profit Margin (GPM) Ritel Fesyen",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan tren Gross Profit Margin (GPM = Laba Kotor ÷ Penjualan Bersih dalam %) sebuah perusahaan ritel fesyen selama 2022–2025. Apabila pada tahun 2025 Penjualan Bersih tercatat Rp400 juta dengan GPM 35%, berapakah besarnya HPP pada tahun 2025 dan penyebab logis penurunan GPM dari 44% (2022) menjadi 35% (2025)?",
    "media": {
      "type": "chart_line",
      "title": "Tren Gross Profit Margin (GPM) Ritel Fesyen (%)",
      "caption": "Gross Profit Margin = (Penjualan Bersih - HPP) ÷ Penjualan Bersih × 100%.",
      "data": {
        "labels": [
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          44,
          41,
          38,
          35
        ],
        "unit": "%",
        "yLabel": "GPM (%)"
      }
    },
    "options": [
      "HPP 2025 = Rp140 juta; disebabkan kenaikan drastis harga jual ke konsumen",
      "HPP 2025 = Rp260 juta (65% dari penjualan); dapat disebabkan kenaikan harga beli kain/pemasok atau perang diskon jual yang menggerus margin",
      "HPP 2025 = Rp350 juta; disebabkan efisiensi pembelian barang dagang dari pabrik",
      "HPP 2025 = Rp220 juta; disebabkan turunnya beban listrik dan gaji admin kantor",
      "HPP 2025 = Rp260 juta; disebabkan kenaikan beban penyusutan gedung kantor pusat"
    ],
    "answerIndex": 1,
    "formulaHint": "Jika GPM = 35%, maka Rasio HPP = 100% - 35% = 65% dari Penjualan Bersih. (Beban admin/listrik kantor tidak memengaruhi Laba Kotor/GPM).",
    "solution": [
      "Hitung Laba Kotor 2025: 35% × Rp400 juta = Rp140 juta.",
      "Hitung HPP 2025: Rp400 juta - Rp140 juta = Rp260 juta (65% dari Penjualan Bersih).",
      "Penurunan GPM dari 44% ke 35% mencerminkan porsi HPP yang makin membengkak (kenaikan biaya beli pemasok atau pemberian diskon penjualan besar-besaran)."
    ]
  },
  {
    "id": "k12-cur-50",
    "conceptKey": "g12:bab7:alur-rumus-berantai-hpp-dan-laba-kotor-dagang",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Struktur Alur Penghitungan HPP & Laba Kotor",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut menggambarkan tahapan berantai perhitungan Harga Pokok Penjualan (HPP) hingga Laba Kotor pada perusahaan dagang sistem periodik. Komponen yang ditambahkan pada tahap Pembelian Bersih untuk menghasilkan Barang Tersedia untuk Dijual (BTUD) adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Berantai Perhitungan HPP & Laba Kotor Perusahaan Dagang",
      "caption": "Penentuan biaya perolehan barang yang terjual selama satu periode.",
      "data": {
        "steps": [
          "Pembelian Bersih",
          "+Persediaan Awal",
          "-Persediaan Akhir",
          "HPP & Laba Kotor"
        ]
      }
    },
    "options": [
      "Persediaan Barang Dagang Awal periode",
      "Persediaan Barang Dagang Akhir periode",
      "Beban Gaji Staf Administrasi dan Umum",
      "Retur Penjualan dan Potongan Penjualan",
      "Prive Pemilik dan Beban Bunga Bank"
    ],
    "answerIndex": 0,
    "formulaHint": "BTUD = Persediaan Awal + Pembelian Bersih. HPP = BTUD - Persediaan Akhir. Laba Kotor = Penjualan Bersih - HPP.",
    "solution": [
      "Total stok yang siap dijual selama satu tahun (BTUD) terdiri atas sisa stok di awal tahun (Persediaan Awal) ditambah stok baru yang dibeli bersih selama tahun berjalan (Pembelian Bersih).",
      "Setelah dikurangi stok yang belum terjual di akhir tahun (Persediaan Akhir), diperoleh biaya barang yang benar-benar terjual (HPP)."
    ]
  },
  {
    "id": "k12-cur-51",
    "conceptKey": "g12:bab7:perbedaan-sistem-persediaan-periodik-vs-perpetual",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Akuntansi — Sistem Periodik vs Sistem Perpetual",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perusahaan ritel modern dengan pemindai barcode (POS) umumnya memakai sistem pencatatan persediaan PERPETUAL dibandingkan sistem PERIODIK. Evaluasilah perbedaan keduanya!",
    "statements": [
      {
        "text": "Pada sistem PERPETUAL, setiap kali terjadi penjualan barang dagang, dibuat dua pasang ayat jurnal sekaligus: mencatat pendapatan penjualan (Kas/Piutang pada Penjualan) DAN mencatat biaya barang keluar (Debit HPP / Kredit Persediaan Barang Dagang).",
        "answer": true,
        "explanation": "Sistem perpetual memutakhirkan saldo Persediaan dan HPP secara real-time di setiap transaksi penjualan."
      },
      {
        "text": "Pada sistem PERPETUAL, pembelian barang dagang dan ongkos angkut pembelian langsung didebit ke akun \"Persediaan Barang Dagang\", tanpa menggunakan akun sementara \"Pembelian\".",
        "answer": true,
        "explanation": "Akun Pembelian, Beban Angkut Pembelian, Retur & Potongan Pembelian hanya dipakai pada sistem periodik."
      },
      {
        "text": "Pada sistem PERIODIK, saldo akhir persediaan dan nilai HPP baru diketahui pada akhir periode setelah dilakukan penghitungan fisik stok di gudang (stock opname).",
        "answer": true,
        "explanation": "Karena mutasi stok keluar tidak dijurnal tiap penjualan, stock opname akhir periode mutlak diperlukan di sistem periodik."
      },
      {
        "text": "Perusahaan yang memakai sistem PERPETUAL tidak perlu lagi melakukan pemeriksaan fisik gudang (stock opname) sama sekali karena komputer mustahil berbeda dari stok fisik.",
        "answer": false,
        "explanation": "Tetap wajib dilakukan stock opname berkala di sistem perpetual untuk mendeteksi barang hilang, rusak, kedaluwarsa, atau pencurian (inventory shrinkage)."
      }
    ],
    "formulaHint": "Perpetual: mutasi langsung ke akun Persediaan & HPP di tiap transaksi (tetap butuh stock opname cek kehilangan). Periodik: pakai akun Pembelian, HPP dihitung akhir periode.",
    "solution": [
      "(1) Benar — Dua jurnal sekaligus (Penjualan dan HPP/Persediaan) adalah ciri utama sistem perpetual.",
      "(2) Benar — Pembelian barang dagang langsung masuk ke akun Persediaan Barang Dagang pada sistem perpetual.",
      "(3) Benar — Sistem periodik menentukan Persediaan Akhir dan HPP melalui stock opname di akhir periode.",
      "(4) Salah — Stock opname tetap penting pada sistem perpetual untuk memverifikasi penyusutan/kehilangan fisik barang."
    ]
  },
  {
    "id": "k12-cur-52",
    "conceptKey": "g12:bab7:dampak-kesalahan-stock-opname-persediaan-akhir-overstated",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Dampak Kesalahan Fisik Persediaan Akhir (Overstated)",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Akibat kelalaian penghitungan gudang (stock opname) pada 31 Desember 2025, nilai Persediaan Barang Dagang Akhir tercatat TERLALU TINGGI (overstated) sebesar Rp10.000.000 dari nilai seharusnya. Evaluasilah efek berantai kesalahan ini pada laporan keuangan 2025!",
    "statements": [
      {
        "text": "Karena Persediaan Akhir menjadi pengurang dalam rumus HPP (HPP = BTUD - Persediaan Akhir), maka HPP tahun 2025 menjadi terlalu RENDAH (understated) sebesar Rp10.000.000.",
        "answer": true,
        "explanation": "Pengurang terlalu besar menyebabkan hasil HPP terlalu kecil Rp10 juta."
      },
      {
        "text": "Akibat HPP terlalu rendah Rp10.000.000, maka Laba Kotor dan Laba Bersih tahun 2025 akan terlihat terlalu TINGGI (overstated) sebesar Rp10.000.000.",
        "answer": true,
        "explanation": "Biaya HPP yang terlalu kecil membuat laba melambung semu sebesar Rp10 juta."
      },
      {
        "text": "Pada Laporan Posisi Keuangan (Neraca) 31 Desember 2025, Total Aset Lancar dan Ekuitas (Modal Akhir) keduanya terlalu TINGGI (overstated) Rp10.000.000.",
        "answer": true,
        "explanation": "Persediaan (Aset) terlalu tinggi Rp10 jt dan Laba Bersih (menambah Ekuitas) juga terlalu tinggi Rp10 jt."
      },
      {
        "text": "Kesalahan Persediaan Akhir tahun 2025 tidak akan berdampak sedikit pun pada perhitungan HPP tahun 2026.",
        "answer": false,
        "explanation": "Persediaan Akhir 2025 menjadi Persediaan Awal 2026! Maka Persediaan Awal 2026 ikut overstated Rp10 jt sehingga HPP 2026 menjadi overstated dan Laba 2026 understated Rp10 jt."
      }
    ],
    "formulaHint": "Persediaan Akhir ↑ (Overstated) → HPP ↓ (Understated) → Laba & Ekuitas ↑ (Overstated) → Tahun depan Persediaan Awal ↑ → HPP ↑ → Laba ↓ (efek berbalik / counterbalancing).",
    "solution": [
      "(1) Benar — Pengurang (Persediaan Akhir) terlalu besar membuat HPP tahun 2025 understated Rp10 juta.",
      "(2) Benar — HPP yang lebih kecil membuat Laba Kotor dan Laba Bersih 2025 overstated Rp10 juta.",
      "(3) Benar — Di Neraca 2025, baik Aset (Persediaan) maupun Ekuitas (lewat Laba) overstated Rp10 juta.",
      "(4) Salah — Persediaan Akhir 2025 terbawa menjadi Persediaan Awal 2026 sehingga memengaruhi HPP dan Laba 2026 secara berlawanan."
    ]
  },
  {
    "id": "k12-cur-53",
    "conceptKey": "g12:bab8:ajp-persediaan-dagang-pendekatan-ikhtisar-lr-vs-hpp",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Penyesuaian & Kertas Kerja Dagang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut mencatat saldo Persediaan Awal (Rp28.000.000) dan Persediaan Akhir (Rp34.000.000) sebuah toko grosir pada sistem periodik. Apabila perusahaan menyusun AJP persediaan dengan Pendekatan Ikhtisar Laba Rugi, dua ayat jurnal penyesuaian yang 100% TEPAT per 31 Desember adalah...",
    "media": {
      "type": "table",
      "title": "Data Persediaan Awal & Akhir Toko Grosir (31 Desember)",
      "caption": "Pendekatan Ikhtisar Laba Rugi menghapus Persediaan Awal dan memunculkan Persediaan Akhir.",
      "headers": [
        "Keterangan Persediaan",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Persediaan Barang Dagang Awal (di Neraca Saldo)",
          "Rp28.000.000"
        ],
        [
          "Persediaan Barang Dagang Akhir (hasil opname 31 Des)",
          "Rp34.000.000"
        ]
      ]
    },
    "options": [
      "Menghapus Awal: (D) Persediaan Rp28 jt / (K) Ikhtisar LR Rp28 jt; Memunculkan Akhir: (D) Ikhtisar LR Rp34 jt / (K) Persediaan Rp34 jt",
      "Menghapus Awal: (D) Pembelian Rp28 jt / (K) Persediaan Rp28 jt; Memunculkan Akhir: (D) Persediaan Rp34 jt / (K) Penjualan Rp34 jt",
      "Hanya mencatat selisih: (D) Ikhtisar LR Rp6 jt / (K) Kas Rp6 jt",
      "Menghapus Awal: (D) HPP Rp34 jt / (K) Persediaan Rp34 jt; Memunculkan Akhir: (D) Persediaan Rp28 jt / (K) HPP Rp28 jt",
      "Menghapus Awal: (D) Ikhtisar LR Rp28 jt / (K) Persediaan Rp28 jt; Memunculkan Akhir: (D) Persediaan Rp34 jt / (K) Ikhtisar LR Rp34 jt"
    ],
    "answerIndex": 4,
    "formulaHint": "Pendekatan Ikhtisar LR: (1) Hapus Awal → (D) Ikhtisar LR / (K) Persediaan Awal; (2) Munculkan Akhir → (D) Persediaan Akhir / (K) Ikhtisar LR.",
    "solution": [
      "Jurnal 1 (menghapus saldo Persediaan Awal Rp28 jt yang sudah masuk aliran barang terjual): Debit Ikhtisar Laba Rugi Rp28.000.000; Kredit Persediaan Barang Dagang Rp28.000.000.",
      "Jurnal 2 (memunculkan saldo Persediaan Akhir Rp34 jt hasil stock opname ke Neraca): Debit Persediaan Barang Dagang Rp34.000.000; Kredit Ikhtisar Laba Rugi Rp34.000.000."
    ]
  },
  {
    "id": "k12-cur-54",
    "conceptKey": "g12:bab8:laporan-laba-rugi-multiple-step-perusahaan-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Akuntansi — Laporan Laba Rugi Bertahap (Multiple-Step)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan ringkasan akun nominal UD Makmur pada akhir tahun 2025. Berdasarkan penyusunan Laporan Laba Rugi Bertahap (Multiple-Step), berapakah Laba Usaha (Operasional) dan Laba Bersih Sebelum Pajak secara berurutan?",
    "media": {
      "type": "table",
      "title": "Data Laporan Laba Rugi UD Makmur (Rp Juta)",
      "caption": "Pisahkan pos Operasional (Laba Kotor - Beban Usaha) dari pos Di Luar Usaha (Pendapatan/Beban Bunga).",
      "headers": [
        "Komponen Laba Rugi",
        "Nilai (Rp Juta)"
      ],
      "rows": [
        [
          "Penjualan Bruto",
          "320"
        ],
        [
          "Retur & Potongan Penjualan",
          "20"
        ],
        [
          "Harga Pokok Penjualan (HPP)",
          "185"
        ],
        [
          "Beban Penjualan & Beban Adm. Umum",
          "55"
        ],
        [
          "Pendapatan Bunga Bank (Di Luar Usaha)",
          "4"
        ],
        [
          "Beban Bunga Pinjaman (Di Luar Usaha)",
          "9"
        ]
      ]
    },
    "options": [
      "Laba Usaha Rp80 juta dan Laba Bersih Sebelum Pajak Rp75 juta",
      "Laba Usaha Rp60 juta dan Laba Bersih Sebelum Pajak Rp65 juta",
      "Laba Usaha Rp115 juta dan Laba Bersih Sebelum Pajak Rp60 juta",
      "Laba Usaha Rp55 juta dan Laba Bersih Sebelum Pajak Rp50 juta",
      "Laba Usaha Rp60 juta dan Laba Bersih Sebelum Pajak Rp55 juta"
    ],
    "answerIndex": 4,
    "formulaHint": "Penjualan Bersih = Penjualan - Retur - Potongan. Laba Kotor = Penjualan Bersih - HPP. Laba Usaha = Laba Kotor - Beban Usaha. Laba Bersih = Laba Usaha + Pend. Luar Usaha - Beban Luar Usaha.",
    "solution": [
      "Penjualan Bersih = Rp320 jt - Rp20 jt = Rp300 juta.",
      "Laba Kotor = Rp300 jt - HPP (Rp185 jt) = Rp115 juta.",
      "Laba Usaha (Operasional) = Rp115 jt - Beban Usaha (Rp55 jt) = Rp60 juta.",
      "Laba Bersih Sebelum Pajak = Rp60 jt + Pendapatan Bunga (Rp4 jt) - Beban Bunga (Rp9 jt) = Rp55 juta."
    ]
  },
  {
    "id": "k12-cur-55",
    "conceptKey": "g12:bab8:kertas-kerja-dagang-pemindahan-akun-ikhtisar-laba-rugi",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UN Akuntansi — Aturan Akun Ikhtisar LR di Kertas Kerja Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perhatikan potongan Kertas Kerja Perusahaan Dagang yang memakai Pendekatan Ikhtisar Laba Rugi (AJP: Debit Ikhtisar LR Rp28 juta dan Kredit Ikhtisar LR Rp34 juta) pada tabel berikut. Aturan akuntansi yang paling TEPAT saat memindahkan baris akun Ikhtisar Laba Rugi dari kolom AJP ke NSD dan kolom Laba Rugi adalah...",
    "media": {
      "type": "table",
      "title": "Potongan Baris Akun Ikhtisar Laba Rugi di Kertas Kerja Dagang (Rp Juta)",
      "caption": "Ikhtisar Laba Rugi pada pendekatan ILR memiliki perlakuan khusus dibandingkan akun lainnya.",
      "headers": [
        "Nama Akun",
        "NS",
        "AJP Debit",
        "AJP Kredit",
        "NSD & Laba Rugi"
      ],
      "rows": [
        [
          "Persediaan Barang Dagang",
          "D 28",
          "34",
          "28",
          "Neraca: D 34"
        ],
        [
          "Ikhtisar Laba Rugi",
          "-",
          "28",
          "34",
          "Bagaimana pemindahannya?"
        ]
      ]
    },
    "options": [
      "Saldo Debit Rp28 juta dan Kredit Rp34 juta pada baris Ikhtisar Laba Rugi dipindahkan APA ADANYA (tanpa diselisihkan) ke sisi Debit (28) dan sisi Kredit (34) kolom NSD serta kolom Laba Rugi",
      "Kedua angka Ikhtisar Laba Rugi tidak boleh dipindahkan ke kolom Laba Rugi melainkan ke kolom Neraca",
      "Baris Ikhtisar Laba Rugi dihapus total dari Kertas Kerja karena angkanya sudah muncul di baris Persediaan",
      "Angka Debit Rp28 juta dipindahkan ke kolom Neraca Debit dan Kredit Rp34 juta ke kolom Laba Rugi Kredit",
      "Kedua angka dijumlahkan menjadi Rp62 juta lalu dicatat hanya pada sisi Debit kolom Laba Rugi"
    ],
    "answerIndex": 0,
    "formulaHint": "Pada Kertas Kerja Dagang pendekatan Ikhtisar Laba Rugi, angka AJP Debit (Persediaan Awal) & AJP Kredit (Persediaan Akhir) di baris Ikhtisar LR dipindahkan utuh tanpa diselisihkan ke NSD dan Laba Rugi agar informasi Persediaan Awal & Akhir tetap tampak di Laba Rugi.",
    "solution": [
      "Secara unik pada Pendekatan Ikhtisar Laba Rugi, angka Debit Rp28 juta (Persediaan Awal) dan Kredit Rp34 juta (Persediaan Akhir) dipindahkan secara penuh ke kedua sisi (D 28 dan K 34) pada kolom NSD dan kolom Laba Rugi.",
      "Tujuannya agar kedua komponen Persediaan Awal dan Persediaan Akhir tetap terlihat utuh untuk perhitungan HPP saat menyusun Laporan Laba Rugi, sementara selisih bersihnya (+Rp6 juta di Kredit) tetap otomatis memengaruhi Laba Bersih secara akurat."
    ]
  },
  {
    "id": "k12-cur-56",
    "conceptKey": "g12:bab8:grafik-struktur-beban-penjualan-vs-administrasi-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Efisiensi Beban Usaha Perusahaan Ritel",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan rincian beban operasional toko ritel modern pada kuartal terakhir (dalam Rp juta): Iklan & Promosi (24), Ongkir Penjualan (16), Gaji Staf Kantor (30), dan Sewa & Utilitas Kantor (18). Berapakah perbandingan Total Beban Penjualan terhadap Total Beban Administrasi & Umum?",
    "media": {
      "type": "chart_bar",
      "title": "Struktur Beban Usaha Toko Ritel Modern (Rp Juta)",
      "caption": "Klasifikasi beban operasional: Beban Penjualan (terkait pemasaran/distribusi) vs Beban Adm & Umum.",
      "data": {
        "labels": [
          "Iklan/Promo",
          "Ongkir Jual",
          "Gaji Kantor",
          "Sewa Kantor"
        ],
        "values": [
          24,
          16,
          30,
          18
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Beban Penjualan Rp24 juta dan Beban Administrasi & Umum Rp64 juta",
      "Beban Penjualan Rp40 juta dan Beban Administrasi & Umum Rp48 juta",
      "Beban Penjualan Rp54 juta dan Beban Administrasi & Umum Rp34 juta",
      "Beban Penjualan Rp48 juta dan Beban Administrasi & Umum Rp40 juta",
      "Beban Penjualan Rp40 juta dan Beban Administrasi & Umum Rp30 juta"
    ],
    "answerIndex": 1,
    "formulaHint": "Beban Penjualan = seluruh beban terkait promosi, komisi sales, & pengiriman jual. Beban Adm & Umum = beban operasional kantor pusat.",
    "solution": [
      "Kelompokkan Beban Penjualan: Iklan & Promosi (Rp24 jt) + Ongkir Penjualan (Rp16 jt) = Rp40 juta.",
      "Kelompokkan Beban Administrasi & Umum: Gaji Staf Kantor (Rp30 jt) + Sewa & Utilitas Kantor (Rp18 jt) = Rp48 juta.",
      "Total seluruh beban operasional = Rp88 juta (45,5% penjualan dan 54,5% administrasi & umum)."
    ]
  },
  {
    "id": "k12-cur-57",
    "conceptKey": "g12:bab8:grafik-tren-roe-profitabilitas-modal-perusahaan-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Return on Equity (ROE) Perusahaan Dagang Grosir",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan tren Return on Equity (ROE = Laba Bersih ÷ Total Ekuitas dalam %) sebuah perusahaan dagang grosir selama 2022–2025. Apabila pada tahun 2025 Total Ekuitas perusahaan sebesar Rp500 juta dengan ROE 22%, berapakah Laba Bersih yang dicapai tahun 2025 dan makna tren ROE yang meningkat dari 14% menjadi 22%?",
    "media": {
      "type": "chart_line",
      "title": "Tren Return on Equity (ROE) Perusahaan Dagang Grosir (%)",
      "caption": "ROE mengukur efisiensi perusahaan menghasilkan laba bersih dari setiap rupiah ekuitas pemilik.",
      "data": {
        "labels": [
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          14,
          17,
          19,
          22
        ],
        "unit": "%",
        "yLabel": "ROE (%)"
      }
    },
    "options": [
      "Laba Bersih Rp90 juta; efisiensi penggunaan ekuitas terus melemah",
      "Laba Bersih Rp110 juta; manajemen semakin efektif menghasilkan keuntungan dari modal yang ditanamkan pemilik",
      "Laba Bersih Rp120 juta; perusahaan tidak lagi membutuhkan persediaan barang dagang",
      "Laba Bersih Rp85 juta; seluruh ekuitas perusahaan berasal dari utang jangka pendek",
      "Laba Bersih Rp110 juta; perusahaan mengalami kerugian operasional sebesar 22%"
    ],
    "answerIndex": 1,
    "formulaHint": "ROE = (Laba Bersih ÷ Ekuitas) × 100% → Laba Bersih = ROE × Ekuitas.",
    "solution": [
      "Hitung Laba Bersih 2025: 22% × Rp500.000.000 = Rp110.000.000.",
      "Kenaikan ROE secara konsisten dari 14% (2022) hingga 22% (2025) menandakan efektivitas manajemen mengoptimalkan modal pemilik untuk mencetak laba bersih semakin baik."
    ]
  },
  {
    "id": "k12-cur-58",
    "conceptKey": "g12:bab8:aturan-jurnal-penutup-akun-dagang-dan-nssp",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Akuntansi — Jurnal Penutup Perusahaan Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah mekanisme penyusunan Jurnal Penutup pada perusahaan dagang sistem periodik berikut ini!",
    "statements": [
      {
        "text": "Akun Penjualan, Retur Pembelian, dan Potongan Pembelian (semuanya bersaldo normal Kredit) ditutup dengan cara mendebit akun-akun tersebut dan mengkredit Ikhtisar Laba Rugi.",
        "answer": true,
        "explanation": "Semua akun nominal bersaldo Kredit dinolkan dengan mendebitnya ke Ikhtisar Laba Rugi."
      },
      {
        "text": "Akun Pembelian, Beban Angkut Pembelian, Retur Penjualan, Potongan Penjualan, dan seluruh Beban Usaha (bersaldo normal Debit) ditutup dengan mengkredit akun-akun tersebut dan mendebit Ikhtisar Laba Rugi.",
        "answer": true,
        "explanation": "Semua akun nominal bersaldo Debit dinolkan dengan mengkreditnya ke Ikhtisar Laba Rugi."
      },
      {
        "text": "Akun Persediaan Barang Dagang Akhir (hasil penyesuaian 31 Desember) harus ikut ditutup menjadi nol dalam Jurnal Penutup.",
        "answer": false,
        "explanation": "Persediaan Barang Dagang Akhir adalah akun ASET (akun riil) sehingga TIDAK ditutup dan wajib tampil pada NSSP serta Neraca."
      },
      {
        "text": "Setelah Jurnal Penutup diposting, akun-akun seperti Penjualan, Pembelian, Retur, Potongan, dan Prive semuanya bersaldo Rp0 untuk memulai tahun buku baru.",
        "answer": true,
        "explanation": "Tujuan utama penutupan adalah menolkan seluruh akun sementara agar pencatatan laba periode baru dimulai dari nol."
      }
    ],
    "formulaHint": "Penutupan Dagang: Debit semua akun nominal bersaldo Kredit (Penjualan, Retur/Pot. Pembelian); Kredit semua akun nominal bersaldo Debit (Pembelian, Retur/Pot. Penjualan, Beban). Persediaan Akhir TIDAK ditutup!",
    "solution": [
      "(1) Benar — Akun nominal bersaldo Kredit ditutup dengan mendebitnya terhadap Ikhtisar Laba Rugi.",
      "(2) Benar — Akun nominal bersaldo Debit ditutup dengan mengkreditnya terhadap Ikhtisar Laba Rugi.",
      "(3) Salah — Persediaan Barang Dagang Akhir adalah aset lancar (akun riil) yang dibawa ke tahun buku berikutnya.",
      "(4) Benar — Seluruh akun sementara kembali ke saldo nol pada awal periode baru."
    ]
  },
  {
    "id": "k12-cur-59",
    "conceptKey": "g12:bab8:klasifikasi-akun-khusus-dagang-laba-rugi-vs-neraca",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pemilahan Akun Khusus Perusahaan Dagang pada Laporan Keuangan",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pengelompokan akun-akun khas perusahaan dagang berikut ke dalam Laporan Laba Rugi atau Laporan Posisi Keuangan (Neraca)!",
    "statements": [
      {
        "text": "Retur Penjualan dan Potongan Penjualan merupakan akun kontra-pendapatan yang mengurangi Penjualan Bruto di Laporan Laba Rugi.",
        "answer": true,
        "explanation": "Penjualan Bersih = Penjualan Bruto - Retur Penjualan - Potongan Penjualan."
      },
      {
        "text": "Beban Angkut Pembelian masuk dalam perhitungan Pembelian Bersih (komponen HPP), sedangkan Beban Angkut Penjualan masuk kelompok Beban Usaha (Beban Penjualan) di bawah Laba Kotor.",
        "answer": true,
        "explanation": "Keduanya berada di Laporan Laba Rugi namun pada bagian berbeda (HPP vs Beban Usaha)."
      },
      {
        "text": "Persediaan Barang Dagang Akhir disajikan sebagai bagian dari Aset Lancar pada Laporan Posisi Keuangan (Neraca).",
        "answer": true,
        "explanation": "Persediaan barang dagang yang belum terjual merupakan aset lancar utama perusahaan dagang."
      },
      {
        "text": "Utang Dagang dan Piutang Dagang dicatat di dalam Laporan Laba Rugi untuk menambah Laba Kotor perusahaan.",
        "answer": false,
        "explanation": "Piutang Dagang (Aset Lancar) dan Utang Dagang (Liabilitas Lancar) merupakan akun riil yang dilaporkan di NERACA, bukan Laporan Laba Rugi."
      }
    ],
    "formulaHint": "Laba Rugi: Penjualan, Retur/Potongan, HPP/Pembelian, Beban Angkut Pembelian & Penjualan. Neraca: Persediaan Akhir, Piutang Dagang, Utang Dagang.",
    "solution": [
      "(1) Benar — Retur dan Potongan Penjualan mengurangi Penjualan Bruto menjadi Penjualan Bersih.",
      "(2) Benar — Beban Angkut Pembelian menambah biaya perolehan barang (HPP), sedangkan Beban Angkut Penjualan adalah beban operasional penjualan.",
      "(3) Benar — Persediaan Akhir dilaporkan sebagai Aset Lancar di Neraca.",
      "(4) Salah — Piutang Dagang dan Utang Dagang adalah pos Neraca, bukan Laba Rugi."
    ]
  },
  {
    "id": "k12-cur-60",
    "conceptKey": "g12:bab9:rasio-likuiditas-current-ratio-dan-solvabilitas-der-umkm",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Rasio Likuiditas & Solvabilitas UMKM Daring",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan ringkasan Neraca akhir tahun sebuah UMKM fesyen daring yang hendak mengajukan kredit modal kerja ke bank. Berapakah Rasio Lancar (Current Ratio) dan Debt-to-Equity Ratio (DER) UMKM tersebut serta penilaian kesehatannya?",
    "media": {
      "type": "table",
      "title": "Ringkasan Neraca UMKM Fesyen Daring (Rp Juta)",
      "caption": "Current Ratio mengukur kemampuan bayar utang jangka pendek; DER mengukur struktur utang terhadap modal sendiri.",
      "headers": [
        "Komponen Neraca",
        "Nominal (Rp Juta)"
      ],
      "rows": [
        [
          "Aset Lancar (Kas, Piutang Marketplace, Stok)",
          "90"
        ],
        [
          "Aset Tetap (Mesin & Komputer)",
          "110"
        ],
        [
          "Liabilitas Lancar (Utang Pemasok & Gaji)",
          "45"
        ],
        [
          "Utang Jangka Panjang (KUR Bank)",
          "35"
        ],
        [
          "Total Ekuitas Pemilik",
          "120"
        ]
      ]
    },
    "options": [
      "Current Ratio = 2,0x dan DER = 1,67x — total utang lebih besar dari modal sendiri",
      "Current Ratio = 1,12x dan DER = 1,50x — perusahaan mengalami kesulitan likuiditas akut",
      "Current Ratio = 2,5x dan DER = 0,38x — utang jangka panjang tidak dimasukkan ke dalam DER",
      "Current Ratio = 0,5x dan DER = 0,67x — aset lancar tidak cukup menutup kewajiban jangka pendek",
      "Current Ratio = 2,0x (200%) dan DER = 0,67x (66,7%) — likuiditas dan solvabilitas tergolong sehat karena aset lancar 2 kali utang lancar dan modal sendiri lebih besar dari total utang"
    ],
    "answerIndex": 4,
    "formulaHint": "Current Ratio = Aset Lancar ÷ Liabilitas Lancar. DER = Total Liabilitas (Lancar + Jangka Panjang) ÷ Total Ekuitas.",
    "solution": [
      "Hitung Current Ratio: Rp90 juta ÷ Rp45 juta = 2,0 kali (200%) — sangat likuid (ideal di atas 1,5x–2,0x).",
      "Hitung Total Liabilitas: Rp45 juta + Rp35 juta = Rp80 juta.",
      "Hitung DER: Rp80 juta ÷ Rp120 juta = 0,67 kali (66,7% — di bawah 1,0x berarti solvabel/konservatif karena modal sendiri masih lebih besar daripada total utang)."
    ]
  },
  {
    "id": "k12-cur-61",
    "conceptKey": "g12:bab9:rekonsiliasi-bank-dan-settlement-ecommerce",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.04.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Rekonsiliasi Bank & Settlement Toko Daring",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir bulan, saldo rekening bank Toko Daring Sentosa (Rp64.500.000) berbeda dari saldo buku kas akuntansi perusahaan (Rp70.000.000) karena empat selisih pencatatan pada tabel berikut. Setelah dilakukan Rekonsiliasi Bank dua sisi, berapakah Saldo Kas yang BENAR untuk dilaporkan di Neraca?",
    "media": {
      "type": "table",
      "title": "Data Rekonsiliasi Bank & Settlement E-Commerce Toko Sentosa",
      "caption": "Sesuaikan sisi Rekening Bank (deposit in transit & outstanding check) dan sisi Buku Perusahaan (jasa giro & biaya admin).",
      "headers": [
        "Item Rekonsiliasi",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Saldo menurut Rekening Koran Bank (31 Des)",
          "Rp64.500.000"
        ],
        [
          "Saldo menurut Buku Kas Perusahaan (31 Des)",
          "Rp70.000.000"
        ],
        [
          "Setoran settlement marketplace dalam perjalanan (Deposit in Transit)",
          "Rp12.000.000"
        ],
        [
          "Cek untuk pemasok belum dicairkan di bank (Outstanding Check)",
          "Rp6.000.000"
        ],
        [
          "Pendapatan jasa giro bank belum dicatat perusahaan",
          "Rp750.000"
        ],
        [
          "Biaya administrasi bank belum dicatat perusahaan",
          "Rp250.000"
        ]
      ]
    },
    "options": [
      "Rp69.500.000",
      "Rp70.000.000",
      "Rp70.500.000",
      "Rp71.000.000",
      "Rp76.500.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Sisi Bank: Saldo Bank + Deposit in Transit - Outstanding Check. Sisi Buku: Saldo Buku + Jasa Giro - Biaya Admin. Kedua sisi HARUS menghasilkan angka saldo benar yang sama!",
    "solution": [
      "Hitung Saldo Benar dari sisi Rekening Koran Bank: Rp64.500.000 + Rp12.000.000 (deposit in transit) - Rp6.000.000 (outstanding check) = Rp70.500.000.",
      "Verifikasi dari sisi Buku Kas Perusahaan: Rp70.000.000 + Rp750.000 (jasa giro) - Rp250.000 (biaya admin bank) = Rp70.500.000.",
      "Kedua sisi cocok persis pada Rp70.500.000 (dan perusahaan wajib membuat AJP atas jasa giro +Rp750 rb dan biaya admin -Rp250 rb)."
    ]
  },
  {
    "id": "k12-cur-62",
    "conceptKey": "g12:bab9:pertumbuhan-ekonomi-digital-ecommerce-indonesia",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Ekonomi Digital)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan pertumbuhan Gross Merchandise Value (GMV) ekonomi digital Indonesia dari tahun 2021 hingga 2025 (dalam USD miliar). Faktor pendorong struktural paling dominan yang mempercepat transformasi ekonomi digital nasional sekaligus membuka peluang bagi UMKM daerah adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Nilai Transaksi Ekonomi Digital (GMV) Indonesia (USD Miliar)",
      "caption": "Ilustrasi ekspansi ekosistem e-commerce, transportasi daring, dan pembayaran digital.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          70,
          77,
          82,
          90,
          102
        ],
        "unit": " M",
        "yLabel": "GMV (USD M)"
      }
    },
    "options": [
      "Meningkatnya penetrasi internet ponsel, interoperabilitas pembayaran QRIS/BI-FAST, perluasan logistik nasional, dan masuknya jutaan UMKM ke marketplace daring",
      "Penghapusan seluruh peraturan perlindungan konsumen dan keamanan data pribadi di internet",
      "Penutupan seluruh pasar tradisional dan larangan penggunaan uang tunai Rupiah",
      "Kenaikan biaya ongkos kirim antarpulau hingga 300% dalam lima tahun terakhir",
      "Monopoli akses internet oleh satu perusahaan swasta di kota besar saja"
    ],
    "answerIndex": 0,
    "formulaHint": "Pilar Ekonomi Digital: konektivitas internet, sistem pembayaran digital (QRIS/BI-FAST), logistik/distribusi, dan onboarding UMKM.",
    "solution": [
      "Pertumbuhan GMV dari USD 70 miliar ke USD 102 miliar ditopang oleh tingginya adopsi smartphone/internet, integrasi pembayaran cepat (QRIS/BI-FAST), perbaikan infrastruktur logistik, serta digitalisasi UMKM di berbagai daerah.",
      "Ekosistem ini memangkas biaya perantara distribusi sehingga produk UMKM daerah bisa menjangkau pembeli lintas provinsi secara efisien."
    ]
  },
  {
    "id": "k12-cur-63",
    "conceptKey": "g12:bab9:komposisi-segmen-fintech-dan-securities-crowdfunding",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pemetaan Segmen Industri Fintech Modern Indonesia",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan persentase pangsa pengguna empat layanan utama Teknologi Finansial (Fintech) di Indonesia. Apabila sebuah UMKM kopi ingin menghimpun modal ekspansi Rp1,5 miliar dari banyak investor ritel melalui penerbitan saham/sukuk digital tanpa harus melantai di papan utama BEI, segmen fintech legal berizin OJK yang paling sesuai adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Pangsa Penggunaan Empat Segmen Fintech di Indonesia (%)",
      "caption": "Pembayaran digital mendominasi adopsi harian, disusul pembiayaan, investasi, dan urun dana.",
      "data": {
        "labels": [
          "E-Payment",
          "P2P Lend",
          "WealthTech",
          "SCF"
        ],
        "values": [
          52,
          24,
          16,
          8
        ],
        "unit": "%"
      }
    },
    "options": [
      "E-Payment (Dompet Digital) karena berfungsi menerbitkan saham perusahaan",
      "Securities Crowdfunding (SCF — Layanan Urun Dana berbasis efek) yang diawasi OJK khusus bagi UMKM/startup menghimpun dana publik lewat saham, obligasi, atau sukuk",
      "Pinjaman online ilegal tanpa izin karena proses pencairannya tanpa verifikasi usaha",
      "WealthTech khusus jual beli emas fisik perhiasan rumah tangga",
      "Kartu uang elektronik berbasis chip untuk pembayaran jalan tol"
    ],
    "answerIndex": 1,
    "formulaHint": "SCF (Securities Crowdfunding) = pasar modal mini berbasis digital berizin OJK untuk pendanaan UMKM lewat saham/obligasi/sukuk (maks penghimpunan Rp10 miliar).",
    "solution": [
      "Securities Crowdfunding (SCF) adalah penyelenggaraan layanan penawaran efek (saham, obligasi, atau sukuk) melalui platform daring berizin OJK untuk membantu UMKM dan usaha rintisan memperoleh modal usaha.",
      "Berbeda dari P2P Lending (pinjam-meminjam utang), SCF memungkinkan pembiayaan berbasis ekuitas/efek bagi UMKM."
    ]
  },
  {
    "id": "k12-cur-64",
    "conceptKey": "g12:bab9:kewenangan-pengawasan-fintech-bi-vs-ojk-dan-keamanan-otp",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Regulasi Fintech BI vs OJK & Literasi Keamanan Siber",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai pembagian pengawasan fintech di Indonesia serta prinsip keamanan transaksi digital berikut!",
    "statements": [
      {
        "text": "Bank Indonesia berwenang mengatur dan mengawasi fintech di sektor sistem pembayaran (seperti uang elektronik/e-wallet, payment gateway, dan penyelenggara QRIS).",
        "answer": true,
        "explanation": "Domain sistem pembayaran nasional berada di bawah pengaturan dan pengawasan Bank Indonesia."
      },
      {
        "text": "Otoritas Jasa Keuangan (OJK) berwenang mengatur dan mengawasi fintech di sektor jasa keuangan seperti P2P Lending (LPBBTI), Securities Crowdfunding, dan layanan agregator/investasi digital.",
        "answer": true,
        "explanation": "Fintech pembiayaan, pasar modal digital, insurtech, dan inovasi teknologi sektor keuangan diawasi OJK."
      },
      {
        "text": "Kode One-Time Password (OTP) yang dikirim via SMS/aplikasi bersifat sangat rahasia dan TIDAK BOLEH diberikan kepada siapa pun, termasuk pihak yang mengaku petugas bank atau customer service.",
        "answer": true,
        "explanation": "Rekayasa sosial (social engineering) pencurian OTP adalah modus utama pembobolan akun keuangan digital."
      },
      {
        "text": "Aplikasi P2P Lending yang tidak terdaftar dan tidak berizin OJK namun meminta akses penuh ke seluruh kontak telepon dan galeri foto nasabah tergolong lembaga keuangan legal.",
        "answer": false,
        "explanation": "Fintech lending legal berizin OJK hanya boleh mengakses Camilan (Camera, Microphone, Location) dan dilarang keras mengakses daftar kontak/galeri untuk intimidasi penagihan."
      }
    ],
    "formulaHint": "BI = Fintech Sistem Pembayaran (e-wallet, QRIS, payment gateway). OJK = Fintech Jasa Keuangan (P2P Lending, SCF, WealthTech). OTP wajib dijaga rahasia.",
    "solution": [
      "(1) Benar — Bank Indonesia mengawasi penyelenggara jasa sistem pembayaran digital.",
      "(2) Benar — OJK mengawasi P2P Lending, SCF, dan inovasi teknologi sektor jasa keuangan.",
      "(3) Benar — Petugas bank resmi tidak pernah meminta kode OTP, PIN, atau CVV kartu nasabah.",
      "(4) Salah — Akses ke daftar kontak/galeri dan ketiadaan izin OJK merupakan ciri tegas pinjol ilegal."
    ]
  },
  {
    "id": "k12-cur-65",
    "conceptKey": "g12:bab9:model-ecommerce-b2b-b2c-c2c-dan-akuntansi-komisi",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis UTBK-SNBT",
    "subchapter_code": "12.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Model Bisnis E-Commerce & Akuntansi Penjualan Daring",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai klasifikasi model bisnis E-Commerce dan perlakuan akuntansi transaksi toko daring berikut!",
    "statements": [
      {
        "text": "Transaksi pabrik kemasan kardus menjual pasokan grosir kepada ratusan UMKM kuliner melalui portal pengadaan daring termasuk model Business-to-Business (B2B).",
        "answer": true,
        "explanation": "B2B menghubungkan transaksi pengadaan antar-entitas bisnis (produsen/distributor ke perusahaan lain)."
      },
      {
        "text": "Penjualan langsung sepatu melalui situs resmi merek (official brand website) kepada pembeli individu termasuk model Business-to-Consumer (B2C).",
        "answer": true,
        "explanation": "B2C merupakan penjualan langsung dari perusahaan ke konsumen akhir."
      },
      {
        "text": "Jika toko daring menjual produk seharga Rp1.000.000 di marketplace dan dikenai biaya layanan/komisi platform 5% (Rp50.000) sehingga dana cair bersih Rp950.000, secara akuntansi Penjualan tetap dicatat Rp1.000.000 (Kredit) dan komisi Rp50.000 dicatat sebagai Beban Komisi Penjualan (Debit).",
        "answer": true,
        "explanation": "Prinsip gross presentation mencatat pendapatan sebesar harga jual bruto Rp1.000.000 dan biaya komisi platform Rp50.000 secara terpisah sebagai beban penjualan."
      },
      {
        "text": "Model Consumer-to-Consumer (C2C) terjadi ketika pemerintah membeli armada bus listrik dari perusahaan manufaktur melalui sistem e-Katalog.",
        "answer": false,
        "explanation": "Pengadaan pemerintah dari swasta adalah Business-to-Government (B2G), sedangkan C2C adalah transaksi antarkonsumen individu (misalnya jual beli barang preloved)."
      }
    ],
    "formulaHint": "B2B = bisnis ke bisnis; B2C = bisnis ke konsumen; C2C = antar-konsumen; B2G = bisnis ke pemerintah. Komisi marketplace dicatat terpisah sebagai Beban Penjualan.",
    "solution": [
      "(1) Benar — Pengadaan bahan baku/kemasan antarperusahaan adalah model B2B.",
      "(2) Benar — Merek menjual langsung ke pembeli akhir adalah model B2C.",
      "(3) Benar — Jurnal: Debit Kas/Piutang Marketplace Rp950.000, Debit Beban Komisi Marketplace Rp50.000; Kredit Penjualan Rp1.000.000.",
      "(4) Salah — Pengadaan oleh pemerintah (e-Katalog) merupakan model B2G, bukan C2C."
    ]
  },
  {
    "id": "k12-cur-66",
    "conceptKey": "g12:bab10:kurva-tarif-impor-komoditas-dan-kesejahteraan-pasar",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 10: Ekonomi Internasional)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Kurva berikut menggambarkan dampak pengenaan tarif bea masuk impor (pajak per unit barang impor) pada pasar tekstil dalam negeri yang mendorong harga domestik naik dari E1 ke E2. Dalam analisis biaya-manfaat perdagangan internasional, area persegi panjang berwarna pada grafik tersebut melambangkan...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Analisis Kesejahteraan Pengenaan Tarif Bea Masuk Impor",
      "caption": "Tarif menaikkan harga barang impor sehingga melindungi produsen lokal dan memberi kas negara.",
      "data": {
        "xLabel": "Kuantitas Tekstil (Q)",
        "yLabel": "Harga (Rp)",
        "shift": "supply_left",
        "eq1Label": "E1 (Harga Dunia)",
        "eq2Label": "E2 (Harga + Tarif)",
        "taxBox": true
      }
    },
    "options": [
      "Tambahan penerimaan fiskal negara dari bea masuk impor (besar tarif per unit × kuantitas barang yang tetap diimpor)",
      "Tambahan surplus konsumen akibat penurunan harga barang tekstil di dalam negeri",
      "Total nilai subsidi ekspor yang dibayarkan pemerintah kepada negara mitra dagang",
      "Kerugian total yang dialami pemerintah karena kehilangan seluruh pendapatan pajak",
      "Kenaikan daya beli rumah tangga akibat harga tekstil impor yang makin murah"
    ],
    "answerIndex": 0,
    "formulaHint": "Penerimaan Tarif Negara = Tarif per Unit (t) × Volume Impor Setelah Tarif (Q_impor'). Di luar itu muncul Deadweight Loss produksi & konsumsi.",
    "solution": [
      "Pengenaan tarif impor menaikkan harga domestik sehingga produsen lokal terdorong memperbesar produksi dan volume impor menyusut.",
      "Atas sisa barang yang tetap diimpor, negara memperoleh penerimaan bea masuk (area persegi panjang = t × Q_impor'), namun masyarakat secara agregat menanggung penurunan surplus konsumen dan deadweight loss."
    ]
  },
  {
    "id": "k12-cur-67",
    "conceptKey": "g12:bab10:kurva-pembatasan-kuota-impor-dan-rente-kuota",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Analisis Kuota Impor vs Harga Pasar",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Ketika pasokan bawang putih domestik sangat terbatas, pemerintah memberlakukan kuota impor ketat sekaligus patokan harga di bawah harga kelangkaan pasar seperti ilustrasi kurva berikut. Risiko ekonomi utama dari pembatasan kuota impor dibandingkan tarif bea masuk adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Distorsi Pasokan & Kelangkaan Akibat Kuota Impor Ketat",
      "caption": "Pembatasan kuantitas impor secara fisik berpotensi memicu kelangkaan (shortage) dan rente impor.",
      "data": {
        "xLabel": "Kuantitas Impor (Q)",
        "yLabel": "Harga Domestik (P)",
        "shift": "ceiling",
        "eq1Label": "E1 (Pasar Terbuka)",
        "policyLabel": "Batas Pasokan / Harga"
      }
    },
    "options": [
      "Kuota selalu menghasilkan penerimaan APBN lebih besar dibandingkan tarif bea masuk tanpa perlu pelelangan izin",
      "Kuota menciptakan selisih harga pasar (rente kuota) yang dinikmati pemegang lisensi impor — bukan otomatis masuk kas negara — serta rentan memicu kelangkaan bila permintaan melonjak",
      "Kuota membuat harga komoditas di dalam negeri otomatis turun jauh di bawah harga pasar internasional",
      "Kuota tidak memengaruhi volume barang impor yang masuk ke pelabuhan nasional",
      "Kuota menghapus seluruh keuntungan importir berizin sehingga semua importir merugi"
    ],
    "answerIndex": 1,
    "formulaHint": "Perbedaan kunci Tarif vs Kuota: Tarif menghasilkan penerimaan langsung bagi APBN; Kuota menghasilkan \"rente kuota\" yang dinikmati pemegang izin impor (kecuali izinnya dilelang negara).",
    "solution": [
      "Berbeda dari tarif yang secara otomatis menyumbang penerimaan pajak bea masuk ke kas negara, kuota membatasi volume fisik impor sehingga selisih harga domestik di atas harga dunia (quota rent) jatuh ke tangan pemegang lisensi impor.",
      "Selain itu, bila terjadi lonjakan permintaan musiman (seperti hari raya), kuota kaku tidak bisa menyesuaikan pasokan secara otomatis sehingga memicu lonjakan harga atau kelangkaan."
    ]
  },
  {
    "id": "k12-cur-68",
    "conceptKey": "g12:bab10:kurva-subsidi-ekspor-dan-countervailing-duty",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip SIMAK UI / OSN — Dampak Subsidi Ekspor di Perdagangan Global",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah negara memberikan subsidi ekspor besar kepada industri panel surya domestiknya sehingga kurva penawaran ekspor di pasar global bergeser ke kanan (S1 → S2) dan harga jual internasional turun seperti tampak pada kurva berikut. Respons balasan legal yang diizinkan aturan WTO bagi negara tujuan ekspor apabila industri lokalnya dirugikan oleh subsidi tersebut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Penawaran Pasar Global Akibat Subsidi Ekspor (S1 → S2)",
      "caption": "Subsidi menekan biaya efektif eksportir sehingga penawaran ekspor meningkat dari E1 ke E2.",
      "data": {
        "xLabel": "Volume Ekspor (Q)",
        "yLabel": "Harga Global (P)",
        "shift": "supply_right",
        "eq1Label": "E1 (Awal)",
        "eq2Label": "E2 (Pasca Subsidi)"
      }
    },
    "options": [
      "Memberikan hadiah bebas pajak tambahan kepada negara pemberi subsidi",
      "Membubarkan keanggotaan seluruh negara mitra di WTO",
      "Menghapus seluruh ketentuan hak kekayaan intelektual di dalam negeri",
      "Mendevaluasi mata uang sendiri sebesar 90% dalam satu hari",
      "Mengenakan Bea Masuk Imbalan (Countervailing Duty) sebesar margin subsidi untuk memulihkan kesetaraan persaingan industri domestik"
    ],
    "answerIndex": 4,
    "formulaHint": "Balasan sah aturan WTO: atas Dumping → Bea Masuk Anti-Dumping (BMAD); atas Subsidi Ekspor tidak adil → Bea Masuk Imbalan (Countervailing Duty / BMI).",
    "solution": [
      "Subsidi ekspor menurunkan biaya produsen negara pengekspor sehingga harga jualnya di luar negeri menjadi terlalu murah secara tidak adil.",
      "Aturan perdagangan WTO (Agreement on Subsidies and Countervailing Measures) mengizinkan negara pengimpor mengenakan Bea Masuk Imbalan (Countervailing Duty) setelah terbukti menimbulkan kerugian material bagi industri domestiknya."
    ]
  },
  {
    "id": "k12-cur-69",
    "conceptKey": "g12:bab10:kurva-valas-kenaikan-suku-bunga-the-fed-capital-outflow",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Dampak Suku Bunga The Fed pada Kurs Rupiah",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Ketika Bank Sentral AS (The Fed) menaikkan suku bunga acuan secara agresif, investor portofolio global menarik dananya dari pasar keuangan negara berkembang untuk membeli obligasi AS sehingga permintaan USD melonjak (D1 → D2) seperti kurva berikut. Langkah stabilisasi nilai tukar yang lazim ditempuh Bank Indonesia menghadapi tekanan depresiasi tersebut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Tekanan Capital Outflow pada Pasar Valas USD/IDR (D1 → D2)",
      "caption": "Lonjakan permintaan USD mendorong kurs bergerak dari E1 ke E2 (Rupiah terdepresiasi).",
      "data": {
        "xLabel": "Kuantitas USD (Q)",
        "yLabel": "Kurs (Rp/USD)",
        "shift": "demand_right",
        "eq1Label": "E1 (Rp15.200)",
        "eq2Label": "E2 (Rp16.100)"
      }
    },
    "options": [
      "Menurunkan BI-Rate hingga 0% agar seluruh investor asing segera memindahkan modalnya ke AS",
      "Melakukan intervensi pasar valas dengan menjual cadangan devisa USD (menambah pasokan USD) serta menjaga daya tarik selisih suku bunga (BI-Rate/SRBI) agar modal asing bertahan",
      "Membeli Dolar AS dalam jumlah besar di pasar spot untuk mempercepat pelemahan Rupiah",
      "Melarang seluruh perusahaan Indonesia mengekspor komoditas ke Amerika Serikat",
      "Mencetak uang Rupiah baru secara masif untuk dibagikan ke bursa valuta asing"
    ],
    "answerIndex": 1,
    "formulaHint": "Menahan depresiasi Rupiah saat capital outflow: BI menjual cadangan devisa USD di pasar valas (geser S USD ke kanan) + menjaga daya tarik imbal hasil (BI-Rate / SRBI).",
    "solution": [
      "Kenaikan suku bunga The Fed mempersempit selisih imbal hasil (interest rate differential) sehingga memicu arus keluar modal portofolio (capital outflow) dan lonjakan permintaan USD.",
      "Bank Indonesia meredam depresiasi Rupiah melalui intervensi jual valas (memasok USD dari cadangan devisa di pasar spot/DNDF) serta menjaga daya tarik instrumen moneter (BI-Rate/SRBI)."
    ]
  },
  {
    "id": "k12-cur-70",
    "conceptKey": "g12:bab10:kurva-valas-surplus-ekspor-hilirisasi-apresiasi-rupiah",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Penguatan Rupiah dari Hilirisasi & Pariwisata",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Kurva pasar valuta asing berikut memperlihatkan penurunan permintaan neto USD (D1 → D2) seiring substitusi impor energi domestik dan melonjaknya penerimaan devisa hasil ekspor hilirisasi serta pariwisata, sehingga kurs turun dari E1 (Rp16.000/USD) menjadi E2 (Rp15.200/USD). Kondisi yang dialami Rupiah serta manfaatnya bagi perekonomian dalam negeri adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Penguatan Nilai Tukar Rupiah pada Pasar Valas (D1 → D2)",
      "caption": "Penurunan angka kurs Rp/USD berarti dibutuhkan lebih sedikit Rupiah untuk membeli 1 USD.",
      "data": {
        "xLabel": "Kuantitas USD (Q)",
        "yLabel": "Kurs (Rp/USD)",
        "shift": "demand_left",
        "eq1Label": "E1 (Rp16.000)",
        "eq2Label": "E2 (Rp15.200)"
      }
    },
    "options": [
      "Rupiah mengalami DEPRESIASI sehingga harga bahan baku impor dan gandum menjadi jauh lebih mahal",
      "Rupiah mengalami APRESIASI sehingga biaya impor bahan baku industri, obat-obatan, serta beban cicilan utang luar negeri dalam Rupiah menjadi lebih ringan dan meredam imported inflation",
      "Dolar AS mengalami APRESIASI karena kini nilainya turun dari Rp16.000 menjadi Rp15.200",
      "Rupiah mengalami DEVALUASI resmi akibat keputusan parlemen",
      "Cadangan devisa nasional otomatis habis menjadi nol saat Rupiah menguat"
    ],
    "answerIndex": 1,
    "formulaHint": "Rp16.000 → Rp15.200 per USD = Rupiah menguat (APRESIASI). Manfaat apresiasi: menekan harga bahan baku impor (redam imported inflation) & meringankan beban utang valas.",
    "solution": [
      "Penurunan kurs dari Rp16.000 menjadi Rp15.200 per USD berarti nilai tukar Rupiah MENGUAT (Apresiasi sebesar 5%).",
      "Apresiasi Rupiah menurunkan biaya impor bahan baku industri dan pangan (meredam imported inflation) sekaligus meringankan beban pembayaran pokok dan bunga utang luar negeri dalam hitungan Rupiah."
    ]
  },
  {
    "id": "k12-cur-71",
    "conceptKey": "g12:bab10:kalkulasi-arus-kas-valas-eksportir-importir-garmen",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / UTBK Ekonomi — Transaksi Ekspor-Impor Kurs Beli vs Kurs Jual",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PT Garmen Nusantara menerima pembayaran hasil ekspor jaket sebesar USD 15.000 lalu langsung menukarkannya ke Rupiah melalui bank devisa. Pada hari yang sama, perusahaan juga membeli USD 4.000 dari bank tersebut untuk membayar impor kancing dan ritsleting khusus dari Jepang. Mengacu pada tabel kurs bank berikut, berapakah arus kas neto (penerimaan bersih dalam Rupiah) perusahaan hari itu?",
    "media": {
      "type": "table",
      "title": "Transaksi Valuta Asing PT Garmen Nusantara & Kurs Bank Devisa",
      "caption": "USD → Rp = Bank MEMBELI valas (Kurs Beli); Rp → USD = Bank MENJUAL valas (Kurs Jual).",
      "headers": [
        "Keterangan",
        "Nilai / Tarif"
      ],
      "rows": [
        [
          "Penerimaan hasil ekspor ditukar ke Rupiah",
          "USD 15.000"
        ],
        [
          "Pembelian USD untuk bayar impor aksesori",
          "USD 4.000"
        ],
        [
          "Kurs Beli Bank (USD)",
          "Rp15.900 / USD"
        ],
        [
          "Kurs Jual Bank (USD)",
          "Rp16.100 / USD"
        ]
      ]
    },
    "options": [
      "Rp174.100.000",
      "Rp174.900.000",
      "Rp175.000.000",
      "Rp177.100.000",
      "Rp177.900.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Jual USD ke Bank (terima Rp) → pakai KURS BELI Bank. Beli USD dari Bank (keluar Rp) → pakai KURS JUAL Bank.",
    "solution": [
      "Konversi penerimaan ekspor USD 15.000 ke Rupiah (bank membeli USD → Kurs Beli Rp15.900): 15.000 × Rp15.900 = Rp238.500.000.",
      "Pembelian USD 4.000 untuk bayar impor (bank menjual USD → Kurs Jual Rp16.100): 4.000 × Rp16.100 = Rp64.400.000.",
      "Arus kas neto Rupiah PT Garmen Nusantara = Rp238.500.000 - Rp64.400.000 = Rp174.100.000."
    ]
  },
  {
    "id": "k12-cur-72",
    "conceptKey": "g12:bab10:fluktuasi-kurs-usd-dan-local-currency-transaction-asean",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Fluktuasi Kurs USD & Kerja Sama LCT ASEAN",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan fluktuasi rata-rata nilai tukar Rupiah terhadap Dolar AS (Rp/USD) selama periode 2021–2025. Untuk mengurangi kerentanan perdagangan regional terhadap gejolak Dolar AS, Bank Indonesia bersama bank sentral Malaysia, Thailand, Singapura, Jepang, dan Tiongkok memperluas skema Local Currency Transaction (LCT). Manfaat strategis LCT bagi eksportir dan importir Indonesia adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Rata-Rata Nilai Tukar Rupiah Terhadap USD (2021–2025)",
      "caption": "Dalam Rupiah per 1 USD; ketergantungan pada satu mata uang global memicu risiko biaya konversi ganda.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          14300,
          14850,
          15250,
          15850,
          15600
        ],
        "unit": "",
        "yLabel": "Rp / USD"
      }
    },
    "options": [
      "Menyelesaikan transaksi perdagangan dan investasi lintas negara secara langsung menggunakan mata uang lokal (misalnya Rupiah–Ringgit atau Rupiah–Baht) sehingga menekan biaya konversi ganda lewat USD dan memperkuat stabilitas kurs",
      "Mewajibkan seluruh transaksi ekspor ke ASEAN dibayar menggunakan uang koin emas fisik",
      "Menghapus seluruh sistem pembayaran QRIS antarnegara di kawasan Asia Tenggara",
      "Mematok nilai tukar Rupiah terhadap Dolar AS secara permanen tanpa memperhitungkan neraca pembayaran",
      "Menghentikan seluruh perdagangan internasional Indonesia dengan negara di luar ASEAN"
    ],
    "answerIndex": 0,
    "formulaHint": "LCT (Local Currency Transaction) = penyelesaian dagang/investasi langsung memakai mata uang lokal negara mitra (diversifikasi valas, hemat biaya konversi ganda USD).",
    "solution": [
      "Selama ini perdagangan Indonesia–Thailand atau Indonesia–Malaysia sering harus dikonversi dua kali melalui USD (Rp → USD → Baht), menimbulkan biaya spread kurs ganda dan kerentanan terhadap kebijakan moneter AS.",
      "Skema LCT (yang juga mendukung QRIS Cross-Border ASEAN) memungkinkan penyelesaian langsung menggunakan mata uang lokal masing-masing negara sehingga lebih murah, efisien, dan menjaga ketahanan stabilitas Rupiah."
    ]
  }
];

export default CURATED_BANK_KELAS12;
