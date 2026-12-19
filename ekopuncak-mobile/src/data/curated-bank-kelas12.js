// Bank Soal Terkurasi Kelas 12 (252 Soal Unik)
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
    "sourceLabel": "Arsip UN / TKA Ekonomi - Pemakai Informasi Akuntansi",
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
        "text": "Akuntan Internal perusahaan diperbolehkan menerbitkan opini audit independen bagi publik atas laporan keuangan perusahaannya sendiri.",
        "answer": false,
        "explanation": "Opini audit eksternal yang independen hanya boleh diberikan oleh Akuntan Publik (KAP) di luar struktur perusahaan."
      },
      {
        "text": "Akuntan Publik (CPA) bekerja secara independen di Kantor Akuntan Publik (KAP) untuk memeriksa kewajaran laporan keuangan perusahaan dan memberikan opini audit.",
        "answer": true,
        "explanation": "Independensi adalah syarat mutlak akuntan publik agar opini audit dipercaya investor dan kreditor."
      },
      {
        "text": "Bidang Akuntansi Manajemen menyusun laporan keuangan wajib yang ditujukan terutama bagi pemegang saham publik dan kantor pajak, bukan bagi manajer internal.",
        "answer": false,
        "explanation": "Laporan bagi pihak eksternal adalah ruang lingkup Akuntansi Keuangan; Akuntansi Manajemen menyusun laporan khusus untuk pihak internal (manajer) guna perencanaan dan pengambilan keputusan."
      },
      {
        "text": "Bidang Akuntansi Biaya (Cost Accounting) berfokus menghitung, menganalisis, dan mengendalikan biaya produksi per unit produk pada perusahaan manufaktur.",
        "answer": true,
        "explanation": "Akuntansi biaya membantu manajemen menetapkan harga pokok produksi dan menekan pemborosan pabrik."
      }
    ],
    "formulaHint": "Akuntan Publik = auditor independen eksternal; Akuntan Internal = bekerja di dalam perusahaan; Akuntan Pemerintah = BPK/BPKP/kementerian; Akuntan Pendidik = guru/dosen.",
    "solution": [
      "(1) Salah — Opini audit eksternal yang independen hanya boleh diberikan oleh Akuntan Publik (KAP) di luar struktur perusahaan.",
      "(2) Benar — Independensi adalah syarat mutlak akuntan publik agar opini audit dipercaya investor dan kreditor.",
      "(3) Salah — Laporan bagi pihak eksternal adalah ruang lingkup Akuntansi Keuangan; Akuntansi Manajemen menyusun laporan khusus untuk pihak internal (manajer) guna perencanaan dan pengambilan keputusan.",
      "(4) Benar — Akuntansi biaya membantu manajemen menetapkan harga pokok produksi dan menekan pemborosan pabrik."
    ]
  },
  {
    "id": "k12-cur-04",
    "conceptKey": "g12:bab1:karakteristik-kualitatif-sak-dan-prinsip-entitas",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Prinsip Dasar & Kualitas Laporan Keuangan SAK",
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
        "text": "Karakteristik \"Dapat Dibandingkan (Comparability)\" mewajibkan perusahaan mengganti metode penyusutan aset setiap tahun agar laporan selalu mengikuti tren terbaru.",
        "answer": false,
        "explanation": "Dapat Dibandingkan justru menuntut KONSISTENSI penerapan metode akuntansi antarperiode agar kinerja lintas tahun bisa dibandingkan secara wajar."
      },
      {
        "text": "Prinsip Biaya Historis (Historical Cost) mewajibkan perusahaan selalu mengubah nilai perolehan tanah di pembukuan setiap minggu mengikuti rumor harga pasar.",
        "answer": false,
        "explanation": "Biaya historis justru mencatat aset sebesar harga perolehan aktual berdasarkan bukti transaksi objektif saat pembelian."
      },
      {
        "text": "Karakteristik \"Relevan (Relevance)\" berarti informasi keuangan mampu memengaruhi keputusan ekonomi pengguna melalui nilai prediktif dan/atau nilai konfirmatori.",
        "answer": true,
        "explanation": "Relevansi dan representasi tepat adalah dua karakteristik kualitatif fundamental dalam SAK."
      }
    ],
    "formulaHint": "Kualitas Fundamental SAK: Relevan & Representasi Tepat (Andal). Kualitas Peningkat: Dapat Dibandingkan, Dapat Diverifikasi, Tepat Waktu, Dapat Dipahami.",
    "solution": [
      "(1) Benar — Pencampuran kas pribadi dan kas usaha melanggar prinsip entitas bisnis dan membuat laba usaha tidak akurat.",
      "(2) Salah — Dapat Dibandingkan justru menuntut KONSISTENSI penerapan metode akuntansi antarperiode agar kinerja lintas tahun bisa dibandingkan secara wajar.",
      "(3) Salah — Biaya historis justru mencatat aset sebesar harga perolehan aktual berdasarkan bukti transaksi objektif saat pembelian.",
      "(4) Benar — Relevansi dan representasi tepat adalah dua karakteristik kualitatif fundamental dalam SAK."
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
        "text": "Manipulasi laporan keuangan diperbolehkan oleh kode etik selama perusahaan masih berstatus rintisan (startup) dan belum melantai di Bursa Efek Indonesia.",
        "answer": false,
        "explanation": "Kode etik akuntan dan kejujuran pelaporan keuangan berlaku universal untuk semua entitas bisnis, baik UMKM, startup, maupun perusahaan publik."
      },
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
      }
    ],
    "formulaHint": "5 Prinsip Dasar Kode Etik Akuntan: Integritas, Objektivitas, Kompetensi & Kehati-hatian Profesional, Kerahasiaan, dan Perilaku Profesional.",
    "solution": [
      "(1) Salah — Kode etik akuntan dan kejujuran pelaporan keuangan berlaku universal untuk semua entitas bisnis, baik UMKM, startup, maupun perusahaan publik.",
      "(2) Benar — Integritas mewajibkan akuntan menolak manipulasi angka laporan keuangan dalam bentuk apa pun.",
      "(3) Benar — Objektivitas menuntut pertimbangan profesional bebas dari bias, konflik kepentingan, atau tekanan pihak lain.",
      "(4) Benar — Data internal klien harus dijaga kerahasiaannya dan tidak boleh disalahgunakan."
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
    "sourceLabel": "Arsip TKA / UN Akuntansi - Analisis Transaksi Campuran PDA",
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Struktur Pendanaan Aset & Liabilitas",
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
        "text": "Pengambilan uang kas perusahaan sebesar Rp2.000.000 oleh pemilik untuk biaya liburan keluarga (Prive) dicatat sebagai penambah Liabilitas perusahaan.",
        "answer": false,
        "explanation": "Prive mengurangi Kas (Aset -Rp2 jt) dan mengurangi Ekuitas pemilik (-Rp2 jt), bukan menambah Liabilitas."
      },
      {
        "text": "Menerima pelunasan piutang usaha dari pelanggan secara tunai Rp3.000.000 menyebabkan Total Aset bertambah Rp3.000.000 dan Ekuitas ikut naik Rp3.000.000.",
        "answer": false,
        "explanation": "Pelunasan piutang hanya menukar satu aset ke aset lain (Kas +Rp3 juta, Piutang −Rp3 juta), sehingga Total Aset maupun Ekuitas TIDAK berubah."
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
      }
    ],
    "formulaHint": "Pelunasan piutang = ubah komposisi Aset saja. Beli kredit = Aset(+) & Utang(+). Bayar utang = Aset(-) & Utang(-). Prive = Aset(-) & Ekuitas(-).",
    "solution": [
      "(1) Salah — Prive mengurangi Kas (Aset -Rp2 jt) dan mengurangi Ekuitas pemilik (-Rp2 jt), bukan menambah Liabilitas.",
      "(2) Salah — Pelunasan piutang hanya menukar satu aset ke aset lain (Kas +Rp3 juta, Piutang −Rp3 juta), sehingga Total Aset maupun Ekuitas TIDAK berubah.",
      "(3) Benar — Pembelian aset secara kredit memperbesar sisi Aset sekaligus Liabilitas secara seimbang.",
      "(4) Benar — Pelunasan utang mengurangi kas dan menghapus kewajiban dalam nominal identik."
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
        "text": "Sewa Gedung Dibayar di Muka untuk 12 bulan ke depan dicatat sebagai LIABILITAS (Utang Jangka Pendek) karena perusahaan sudah mengeluarkan kas di awal.",
        "answer": false,
        "explanation": "Sewa Dibayar di Muka adalah ASET (Harta Lancar) karena perusahaan memiliki hak manfaat menggunakan gedung selama 12 bulan ke depan."
      },
      {
        "text": "Uang muka berlangganan kursus 6 bulan yang sudah dibayar siswa di awal (Pendapatan Diterima di Muka) dicatat lembaga kursus sebagai LIABILITAS (Utang) sebelum kelas dilaksanakan.",
        "answer": true,
        "explanation": "Unearned Revenue adalah kewajiban menyerahkan jasa di masa depan; baru menjadi pendapatan saat jasa diberikan."
      },
      {
        "text": "Apabila perusahaan menerima uang muka jasa Rp5.000.000 sebelum pekerjaan dimulai, sisi Aset (Kas) naik Rp5.000.000 dan langsung diakui seluruhnya sebagai Ekuitas (Pendapatan Jasa) Rp5.000.000.",
        "answer": false,
        "explanation": "Sebelum jasa dikerjakan, uang muka pelanggan harus dicatat sebagai LIABILITAS (Pendapatan Diterima di Muka), bukan langsung sebagai Pendapatan Jasa/Ekuitas."
      },
      {
        "text": "Asuransi Dibayar di Muka dan Iklan Dibayar di Muka merupakan akun Liabilitas Jangka Pendek yang mengurangi Ekuitas saat awal pembayaran.",
        "answer": false,
        "explanation": "Keduanya adalah akun ASET lancar (hak manfaat masa depan), bukan liabilitas."
      }
    ],
    "formulaHint": "Dibayar di Muka (Prepaid) = ASET. Diterima di Muka (Unearned) = LIABILITAS. Masih Harus Dibayar (Accrued Expense) = LIABILITAS. Masih Harus Diterima (Accrued Revenue) = ASET (Piutang).",
    "solution": [
      "(1) Salah — Sewa Dibayar di Muka adalah ASET (Harta Lancar) karena perusahaan memiliki hak manfaat menggunakan gedung selama 12 bulan ke depan.",
      "(2) Benar — Unearned Revenue adalah kewajiban menyerahkan jasa di masa depan; baru menjadi pendapatan saat jasa diberikan.",
      "(3) Salah — Sebelum jasa dikerjakan, uang muka pelanggan harus dicatat sebagai LIABILITAS (Pendapatan Diterima di Muka), bukan langsung sebagai Pendapatan Jasa/Ekuitas.",
      "(4) Salah — Keduanya adalah akun ASET lancar (hak manfaat masa depan), bukan liabilitas."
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - Jurnal Umum Majemuk Pembelian Peralatan",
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Deteksi Kesalahan Posting Neraca Saldo",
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
    "sourceLabel": "Arsip TKA / UN Akuntansi - Pengujian Kebenaran Jurnal Umum Jasa",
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
        "text": "Pemilik mengambil kas perusahaan Rp2.500.000 untuk keperluan pribadi → Debit: Kas Rp2.500.000; Kredit: Prive Rp2.500.000.",
        "answer": false,
        "explanation": "Pengambilan kas pribadi mengurangi Kas (Kredit) dan menambah Prive (Debit), sehingga jurnal yang benar adalah Debit: Prive Rp2.500.000; Kredit: Kas Rp2.500.000."
      },
      {
        "text": "Dibayar tagihan listrik dan internet kantor bulan berjalan Rp1.200.000 tunai → Debit: Beban Listrik & Internet Rp1.200.000; Kredit: Kas Rp1.200.000.",
        "answer": true,
        "explanation": "Beban bertambah dicatat di Debit dan Kas berkurang dicatat di Kredit."
      },
      {
        "text": "Diterima pelunasan piutang dari klien sebesar Rp3.000.000 tunai → Debit: Kas Rp3.000.000; Kredit: Pendapatan Jasa Rp3.000.000.",
        "answer": false,
        "explanation": "Pelunasan piutang seharusnya mengkredit PIUTANG USAHA (bukan Pendapatan Jasa) agar pendapatan tidak tercatat ganda."
      }
    ],
    "formulaHint": "Cek dua hal di tiap jurnal: (1) nama akun sesuai substansi akrual, (2) posisi Debit/Kredit sesuai saldo normal.",
    "solution": [
      "(1) Benar — Karena jasa belum dikerjakan, penerimaan kas menimbulkan liabilitas (Pendapatan Diterima di Muka) di sisi Kredit.",
      "(2) Salah — Pengambilan kas pribadi mengurangi Kas (Kredit) dan menambah Prive (Debit), sehingga jurnal yang benar adalah Debit: Prive Rp2.500.000; Kredit: Kas Rp2.500.000.",
      "(3) Benar — Beban bertambah dicatat di Debit dan Kas berkurang dicatat di Kredit.",
      "(4) Salah — Pelunasan piutang seharusnya mengkredit PIUTANG USAHA (bukan Pendapatan Jasa) agar pendapatan tidak tercatat ganda."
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
        "text": "Pembayaran utang Rp5.000.000 didebit ke Utang Usaha Rp5.000.000 tetapi keliru dikredit ke Kas Rp500.000 — Neraca Saldo tetap seimbang.",
        "answer": false,
        "explanation": "Perbedaan angka antara Debit (Rp5 jt) dan Kredit (Rp500 rb) langsung membuat Neraca Saldo tidak seimbang sebesar Rp4.500.000."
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
      }
    ],
    "formulaHint": "Neraca Saldo hanya mendeteksi ketidakseimbangan matematis (Debit ≠ Kredit), tetapi tidak otomatis mendeteksi lupa catat, salah klasifikasi akun se-sisi, atau pencatatan ganda.",
    "solution": [
      "(1) Benar — Karena baik Debit maupun Kredit sama-sama tidak dicatat, total kedua kolom tetap sama.",
      "(2) Salah — Perbedaan angka antara Debit (Rp5 jt) dan Kredit (Rp500 rb) langsung membuat Neraca Saldo tidak seimbang sebesar Rp4.500.000.",
      "(3) Benar — Kedua akun sama-sama berada di sisi Debit dengan angka benar sehingga total Debit = total Kredit meski klasifikasi akun keliru.",
      "(4) Benar — Pencatatan ganda identik menaikkan Debit dan Kredit sebesar Rp4.000.000 secara bersamaan."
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
    "sourceLabel": "Arsip TKA / UN Akuntansi - AJP Perlengkapan & Beban Akrual Gaji",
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Audit Penyelesaian Kertas Kerja 10 Kolom",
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
        "text": "Jika AJP Perlengkapan Terpakai Rp2.000.000 lupa dibuat, maka Laba Bersih akan terlihat terlalu RENDAH (understated) Rp2.000.000.",
        "answer": false,
        "explanation": "Lupa mencatat beban perlengkapan membuat beban terlalu kecil sehingga Laba Bersih justru tampak terlalu TINGGI (overstated), bukan rendah."
      },
      {
        "text": "Jika AJP Beban Penyusutan Peralatan Rp5.000.000 lupa dibuat, maka Total Beban terlalu rendah (understated) sehingga Laba Bersih dan Total Aset tampak terlalu tinggi (overstated) Rp5.000.000.",
        "answer": true,
        "explanation": "Beban yang tidak dicatat membuat laba tampak terlalu besar, dan akumulasi penyusutan yang nol membuat nilai buku aset terlalu tinggi."
      },
      {
        "text": "Jika AJP Pendapatan Jasa yang Masih Harus Diterima (Piutang Jasa) Rp4.000.000 lupa dibuat, maka Aset dan Laba Bersih keduanya terlalu rendah (understated) Rp4.000.000.",
        "answer": true,
        "explanation": "Piutang (aset) dan Pendapatan (penambah laba) sama-sama tidak tercatat sehingga keduanya understated."
      },
      {
        "text": "Jika AJP Utang Gaji karyawan Rp3.000.000 lupa dibuat, maka Liabilitas tampak terlalu TINGGI (overstated) dan Laba Bersih tampak terlalu RENDAH (understated) Rp3.000.000.",
        "answer": false,
        "explanation": "Jika AJP Utang Gaji lupa dicatat, Beban Gaji dan Utang Gaji tidak bertambah; akibatnya Liabilitas terlalu RENDAH (understated) dan Laba Bersih justru terlalu TINGGI (overstated) Rp3.000.000."
      }
    ],
    "formulaHint": "Lupa catat BEBAN → Beban rendah → Laba & Ekuitas OVERSTATED. Lupa catat PENDAPATAN → Laba & Ekuitas UNDERSTATED.",
    "solution": [
      "(1) Salah — Lupa mencatat beban perlengkapan membuat beban terlalu kecil sehingga Laba Bersih justru tampak terlalu TINGGI (overstated), bukan rendah.",
      "(2) Benar — Beban yang tidak dicatat membuat laba tampak terlalu besar, dan akumulasi penyusutan yang nol membuat nilai buku aset terlalu tinggi.",
      "(3) Benar — Piutang (aset) dan Pendapatan (penambah laba) sama-sama tidak tercatat sehingga keduanya understated.",
      "(4) Salah — Jika AJP Utang Gaji lupa dicatat, Beban Gaji dan Utang Gaji tidak bertambah; akibatnya Liabilitas terlalu RENDAH (understated) dan Laba Bersih justru terlalu TINGGI (overstated) Rp3.000.000."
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
        "text": "Besarnya selisih antara Debit dan Kredit pada kolom Laba Rugi HARUS selalu sama persis nilainya dengan selisih antara Debit dan Kredit pada kolom Neraca.",
        "answer": true,
        "explanation": "Kesamaan selisih tersebut menjadi bukti matematis bahwa pemindahan seluruh akun dari NSD telah akurat."
      },
      {
        "text": "Jika pada kolom Laba Rugi jumlah sisi Kredit (Pendapatan) lebih besar daripada sisi Debit (Beban), perusahaan mengalami RUGI BERSIH dan selisihnya ditulis di Kredit Laba Rugi.",
        "answer": false,
        "explanation": "Jika Kredit (Pendapatan) > Debit (Beban), perusahaan memperoleh LABA BERSIH, dan selisih penyeimbangnya ditulis di Debit Laba Rugi serta Kredit Neraca."
      },
      {
        "text": "Jika pada kolom Laba Rugi jumlah sisi Debit (Beban) lebih besar daripada sisi Kredit (Pendapatan), perusahaan memperoleh LABA BERSIH dan selisihnya ditulis di Kredit Neraca.",
        "answer": false,
        "explanation": "Jika Debit (Beban) > Kredit (Pendapatan), perusahaan mengalami RUGI BERSIH, dan selisihnya ditulis di Kredit Laba Rugi serta Debit Neraca."
      },
      {
        "text": "Akun Pendapatan Jasa dan Beban Listrik tetap dipindahkan ke kolom Neraca bersamaan dengan kolom Laba Rugi agar kedua kolom penuh.",
        "answer": false,
        "explanation": "Setiap baris akun di NSD hanya dipindahkan ke SALAH SATU laporan saja: akun nominal hanya ke Laba Rugi, akun riil hanya ke Neraca."
      }
    ],
    "formulaHint": "Laba Bersih: Kredit LR > Debit LR (penyeimbang di Debit LR & Kredit Neraca). Rugi Bersih: Debit LR > Kredit LR (penyeimbang di Kredit LR & Debit Neraca).",
    "solution": [
      "(1) Benar — Kesamaan selisih tersebut menjadi bukti matematis bahwa pemindahan seluruh akun dari NSD telah akurat.",
      "(2) Salah — Jika Kredit (Pendapatan) > Debit (Beban), perusahaan memperoleh LABA BERSIH, dan selisih penyeimbangnya ditulis di Debit Laba Rugi serta Kredit Neraca.",
      "(3) Salah — Jika Debit (Beban) > Kredit (Pendapatan), perusahaan mengalami RUGI BERSIH, dan selisihnya ditulis di Kredit Laba Rugi serta Debit Neraca.",
      "(4) Salah — Setiap baris akun di NSD hanya dipindahkan ke SALAH SATU laporan saja: akun nominal hanya ke Laba Rugi, akun riil hanya ke Neraca."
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
    "sourceLabel": "Arsip TKA / UN Akuntansi - Penyusunan Jurnal Penutup (Closing Entries)",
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - Neraca Saldo Setelah Penutupan (NSSP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai isi dan fungsi Neraca Saldo Setelah Penutupan (Post-Closing Trial Balance / NSSP) pada akhir siklus akuntansi!",
    "statements": [
      {
        "text": "NSSP berfungsi menghitung ulang besarnya Laba Bersih tahun berjalan dengan mengurangkan seluruh saldo Beban dari Pendapatan.",
        "answer": false,
        "explanation": "NSSP tidak lagi memiliki akun Pendapatan dan Beban; fungsinya adalah memverifikasi keseimbangan akun riil sebelum membuka periode akuntansi baru."
      },
      {
        "text": "Akun Pendapatan Jasa, Beban Gaji, Beban Sewa, Ikhtisar Laba Rugi, dan Prive tetap harus dicantumkan bersaldo lengkap di dalam Neraca Saldo Setelah Penutupan (NSSP).",
        "answer": false,
        "explanation": "Seluruh akun nominal (Pendapatan, Beban, Ikhtisar Laba Rugi, dan Prive) sudah bersaldo Rp0 setelah Jurnal Penutup sehingga TIDAK muncul lagi di NSSP."
      },
      {
        "text": "NSSP hanya memuat akun-akun riil (permanen), yaitu Aset, Akumulasi Penyusutan, Liabilitas, dan Modal Akhir yang saldonya dibawa ke awal periode berikutnya.",
        "answer": true,
        "explanation": "Akun nominal dan prive sudah bersaldo nol setelah posting Jurnal Penutup."
      },
      {
        "text": "Saldo Modal yang tercantum di dalam NSSP harus sama persis dengan angka Modal Akhir pada Laporan Perubahan Ekuitas dan Neraca.",
        "answer": true,
        "explanation": "Setelah laba bersih dan prive ditutup ke akun Modal, saldo Modal di buku besar mencerminkan Modal Akhir."
      }
    ],
    "formulaHint": "Isi NSSP = HANYA Akun Riil (Aset, Liabilitas, Ekuitas Akhir). Seluruh Akun Nominal & Prive = Rp0.",
    "solution": [
      "(1) Salah — NSSP tidak lagi memiliki akun Pendapatan dan Beban; fungsinya adalah memverifikasi keseimbangan akun riil sebelum membuka periode akuntansi baru.",
      "(2) Salah — Seluruh akun nominal (Pendapatan, Beban, Ikhtisar Laba Rugi, dan Prive) sudah bersaldo Rp0 setelah Jurnal Penutup sehingga TIDAK muncul lagi di NSSP.",
      "(3) Benar — Akun nominal dan prive sudah bersaldo nol setelah posting Jurnal Penutup.",
      "(4) Benar — Setelah laba bersih dan prive ditutup ke akun Modal, saldo Modal di buku besar mencerminkan Modal Akhir."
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
        "text": "AJP Sewa Dibayar di Muka yang pada awalnya dicatat dengan Pendekatan Harta (AJP: Debit Beban Sewa / Kredit Sewa Dibayar di Muka) wajib dibuatkan Jurnal Pembalik pada 1 Januari.",
        "answer": false,
        "explanation": "Beban dibayar di muka yang awalnya dicatat dengan Pendekatan Harta TIDAK memerlukan Jurnal Pembalik; Jurnal Pembalik hanya diperlukan bila awalnya dicatat dengan Pendekatan Beban."
      },
      {
        "text": "AJP Beban Gaji yang Masih Harus Dibayar (Debit Beban Gaji / Kredit Utang Gaji) memerlukan Jurnal Pembalik pada 1 Januari agar saat gaji dibayar rutin tidak terjadi pencatatan beban ganda.",
        "answer": true,
        "explanation": "Seluruh beban akrual (masih harus dibayar) termasuk 4 pos utama yang dibalik pada awal periode baru."
      },
      {
        "text": "AJP Beban Penyusutan Peralatan (Debit Beban Penyusutan / Kredit Akumulasi Penyusutan) wajib dibuatkan Jurnal Pembalik setiap tanggal 1 Januari.",
        "answer": false,
        "explanation": "Akumulasi Penyusutan merupakan akun permanen yang terakumulasi sepanjang umur aset sehingga TIDAK PERNAH dibalik."
      },
      {
        "text": "AJP Pendapatan Bunga yang Masih Harus Diterima (Debit Piutang Bunga / Kredit Pendapatan Bunga) memerlukan Jurnal Pembalik pada 1 Januari.",
        "answer": true,
        "explanation": "Pendapatan akrual (masih harus diterima) menimbulkan akun riil baru (piutang) sehingga lazim dibalik."
      }
    ],
    "formulaHint": "4 AJP yang dibalik: (1) Beban masih harus dibayar, (2) Pendapatan masih harus diterima, (3) Beban dibayar di muka (pendekatan beban), (4) Pendapatan diterima di muka (pendekatan pendapatan). Penyusutan & Perlengkapan (harta) TIDAK dibalik!",
    "solution": [
      "(1) Salah — Beban dibayar di muka yang awalnya dicatat dengan Pendekatan Harta TIDAK memerlukan Jurnal Pembalik; Jurnal Pembalik hanya diperlukan bila awalnya dicatat dengan Pendekatan Beban.",
      "(2) Benar — Seluruh beban akrual (masih harus dibayar) termasuk 4 pos utama yang dibalik pada awal periode baru.",
      "(3) Salah — Akumulasi Penyusutan merupakan akun permanen yang terakumulasi sepanjang umur aset sehingga TIDAK PERNAH dibalik.",
      "(4) Benar — Pendapatan akrual (masih harus diterima) menimbulkan akun riil baru (piutang) sehingga lazim dibalik."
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - Pemetaan 5 Jurnal Khusus Dagang",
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - Buku Besar Pembantu Piutang & Utang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai peran dan mekanisme rekonsiliasi Buku Besar Pembantu (Subsidiary Ledger) pada perusahaan dagang!",
    "statements": [
      {
        "text": "Buku Besar Pembantu Piutang hanya mencatat total piutang gabungan seluruh pelanggan dalam satu akun tanpa memisahkan rincian saldo masing-masing debitur.",
        "answer": false,
        "explanation": "Justru Buku Besar Pembantu Piutang merinci mutasi dan saldo tagihan untuk SETIAP pelanggan secara individual (Toko A, Toko B, dst.); total gabungannya ada di Buku Besar Utama."
      },
      {
        "text": "Pencatatan ke Buku Besar Pembantu Piutang hanya dilakukan satu kali setahun pada tanggal 31 Desember berdasarkan angka Neraca Saldo.",
        "answer": false,
        "explanation": "Buku Besar Pembantu Piutang dicatat secara HARIAN langsung dari bukti transaksi atau Jurnal Penjualan, JKM, dan Jurnal Umum agar saldo piutang tiap pelanggan selalu mutakhir."
      },
      {
        "text": "Pada akhir bulan, jumlah total seluruh saldo dalam Daftar Saldo Buku Besar Pembantu Utang WAJIB sama persis dengan saldo akhir akun pengendali Utang Dagang di Buku Besar Utama.",
        "answer": true,
        "explanation": "Jika total daftar pembantu tidak sama dengan saldo Buku Besar Utama, berarti terdapat kesalahan posting yang harus segera ditelusuri."
      },
      {
        "text": "Pembelian barang dagang secara tunai harus selalu dicatat ke dalam Buku Besar Pembantu Utang agar daftar pemasok terlihat lengkap.",
        "answer": false,
        "explanation": "Pembelian tunai tidak menimbulkan utang dagang sehingga tidak dicatat di Buku Besar Pembantu Utang."
      }
    ],
    "formulaHint": "Total Saldo Buku Besar Pembantu Piutang = Saldo Buku Besar Utama Piutang Dagang (demikian pula untuk Utang Dagang).",
    "solution": [
      "(1) Salah — Justru Buku Besar Pembantu Piutang merinci mutasi dan saldo tagihan untuk SETIAP pelanggan secara individual (Toko A, Toko B, dst.); total gabungannya ada di Buku Besar Utama.",
      "(2) Salah — Buku Besar Pembantu Piutang dicatat secara HARIAN langsung dari bukti transaksi atau Jurnal Penjualan, JKM, dan Jurnal Umum agar saldo piutang tiap pelanggan selalu mutakhir.",
      "(3) Benar — Jika total daftar pembantu tidak sama dengan saldo Buku Besar Utama, berarti terdapat kesalahan posting yang harus segera ditelusuri.",
      "(4) Salah — Pembelian tunai tidak menimbulkan utang dagang sehingga tidak dicatat di Buku Besar Pembantu Utang."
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Kebijakan Kredit Dagang & Arus Kas",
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - FOB Shipping Point vs FOB Destination Point",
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
        "text": "Jika memakai FOB Shipping Point, barang yang masih berada di kapal pada 31 Desember tetap menjadi Persediaan Akhir milik PENJUAL (PT Surabaya) hingga tiba di gudang pembeli.",
        "answer": false,
        "explanation": "Dengan FOB Shipping Point, hak milik berpindah sejak barang keluar dari gudang penjual, sehingga barang di kapal pada 31 Desember sudah menjadi Persediaan Akhir milik PEMBELI (Toko Makassar)."
      },
      {
        "text": "Pada syarat FOB Shipping Point, biaya ongkos angkut yang dibayar pembeli dicatat oleh penjual sebagai Beban Angkut Pembelian.",
        "answer": false,
        "explanation": "Pembeli yang menanggung dan mencatatnya sebagai Beban Angkut Pembelian; penjual tidak menanggung ongkos angkut pada FOB Shipping Point."
      },
      {
        "text": "Dengan syarat FOB Destination Point (prangko gudang pembeli), penjual menanggung ongkos kirim dan risiko di perjalanan sehingga barang di kapal per 31 Desember masih menjadi persediaan PENJUAL (PT Surabaya).",
        "answer": true,
        "explanation": "Hak milik baru berpindah saat barang benar-benar tiba di gudang pembeli pada 3 Januari."
      }
    ],
    "formulaHint": "FOB Shipping Point = hak milik & ongkir pindah di gudang penjual (milik pembeli saat di jalan). FOB Destination Point = hak milik & ongkir pindah di gudang pembeli (masih milik penjual saat di jalan).",
    "solution": [
      "(1) Benar — Pada FOB Shipping Point, transaksi dianggap sah terjadi saat barang diserahkan ke kurir/kapal di lokasi penjual.",
      "(2) Salah — Dengan FOB Shipping Point, hak milik berpindah sejak barang keluar dari gudang penjual, sehingga barang di kapal pada 31 Desember sudah menjadi Persediaan Akhir milik PEMBELI (Toko Makassar).",
      "(3) Salah — Pembeli yang menanggung dan mencatatnya sebagai Beban Angkut Pembelian; penjual tidak menanggung ongkos angkut pada FOB Shipping Point.",
      "(4) Benar — Hak milik baru berpindah saat barang benar-benar tiba di gudang pembeli pada 3 Januari."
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
        "text": "Menerima pengembalian barang dagang atas penjualan TUNAI dan langsung mengembalikan uang kas kepada pembeli → dicatat di Jurnal Umum (Memorial).",
        "answer": false,
        "explanation": "Karena ada pengeluaran uang kas langsung kepada pembeli, transaksi tersebut dicatat di Jurnal Pengeluaran Kas (JKK), bukan Jurnal Memorial."
      },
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
      }
    ],
    "formulaHint": "Jurnal Umum (Memorial) dagang menampung: Retur pembelian/penjualan KREDIT, AJP, Jurnal Koreksi, Jurnal Penutup, dan beli aset non-dagang kredit (bila JB khusus persediaan).",
    "solution": [
      "(1) Salah — Karena ada pengeluaran uang kas langsung kepada pembeli, transaksi tersebut dicatat di Jurnal Pengeluaran Kas (JKK), bukan Jurnal Memorial.",
      "(2) Benar — Retur pembelian kredit tidak melibatkan kas dan bukan transaksi pembelian baru sehingga masuk Jurnal Memorial.",
      "(3) Benar — Retur penjualan kredit mengurangi piutang tanpa kas keluar sehingga dicatat di Jurnal Memorial.",
      "(4) Benar — Seluruh AJP, jurnal koreksi, dan jurnal penutup dicatat dalam Jurnal Umum."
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Rekayasa Balik Persediaan Akhir Dagang",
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
    "sourceLabel": "Arsip TKA / OSN Akuntansi - Sistem Periodik vs Sistem Perpetual",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perusahaan ritel modern dengan pemindai barcode (POS) umumnya memakai sistem pencatatan persediaan PERPETUAL dibandingkan sistem PERIODIK. Evaluasilah perbedaan keduanya!",
    "statements": [
      {
        "text": "Perusahaan yang memakai sistem PERPETUAL tidak perlu lagi melakukan pemeriksaan fisik gudang (stock opname) sama sekali karena komputer mustahil berbeda dari stok fisik.",
        "answer": false,
        "explanation": "Tetap wajib dilakukan stock opname berkala di sistem perpetual untuk mendeteksi barang hilang, rusak, kedaluwarsa, atau pencurian (inventory shrinkage)."
      },
      {
        "text": "Pada sistem PERPETUAL, setiap kali terjadi penjualan barang dagang, dibuat dua pasang ayat jurnal sekaligus: mencatat pendapatan penjualan (Kas/Piutang pada Penjualan) DAN mencatat biaya barang keluar (Debit HPP / Kredit Persediaan Barang Dagang).",
        "answer": true,
        "explanation": "Sistem perpetual memutakhirkan saldo Persediaan dan HPP secara real-time di setiap transaksi penjualan."
      },
      {
        "text": "Pada sistem PERIODIK, saldo akhir persediaan dan nilai HPP baru diketahui pada akhir periode setelah dilakukan penghitungan fisik stok di gudang (stock opname).",
        "answer": true,
        "explanation": "Karena mutasi stok keluar tidak dijurnal tiap penjualan, stock opname akhir periode mutlak diperlukan di sistem periodik."
      },
      {
        "text": "Pada sistem PERPETUAL, setiap pembelian barang dagang dicatat dengan mendebit akun sementara \"Pembelian\" dan tidak pernah memperbarui akun \"Persediaan Barang Dagang\" selama periode berjalan.",
        "answer": false,
        "explanation": "Mencatat ke akun sementara \"Pembelian\" adalah ciri sistem PERIODIK; pada sistem PERPETUAL, pembelian dan ongkos angkut langsung didebit ke akun \"Persediaan Barang Dagang\"."
      }
    ],
    "formulaHint": "Perpetual: mutasi langsung ke akun Persediaan & HPP di tiap transaksi (tetap butuh stock opname cek kehilangan). Periodik: pakai akun Pembelian, HPP dihitung akhir periode.",
    "solution": [
      "(1) Salah — Tetap wajib dilakukan stock opname berkala di sistem perpetual untuk mendeteksi barang hilang, rusak, kedaluwarsa, atau pencurian (inventory shrinkage).",
      "(2) Benar — Sistem perpetual memutakhirkan saldo Persediaan dan HPP secara real-time di setiap transaksi penjualan.",
      "(3) Benar — Karena mutasi stok keluar tidak dijurnal tiap penjualan, stock opname akhir periode mutlak diperlukan di sistem periodik.",
      "(4) Salah — Mencatat ke akun sementara \"Pembelian\" adalah ciri sistem PERIODIK; pada sistem PERPETUAL, pembelian dan ongkos angkut langsung didebit ke akun \"Persediaan Barang Dagang\"."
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
        "text": "Karena Persediaan Akhir menjadi penambah dalam rumus HPP, maka kesalahan Persediaan Akhir terlalu tinggi Rp10.000.000 membuat HPP tahun 2025 terlalu TINGGI (overstated) Rp10.000.000.",
        "answer": false,
        "explanation": "Dalam rumus HPP = BTUD − Persediaan Akhir, Persediaan Akhir adalah PENGURANG; sehingga Persediaan Akhir terlalu tinggi Rp10 juta justru membuat HPP terlalu RENDAH (understated) Rp10 juta."
      },
      {
        "text": "Akibat Persediaan Akhir dicatat terlalu tinggi Rp10.000.000, Laba Kotor dan Laba Bersih tahun 2025 terlihat terlalu RENDAH (understated) sebesar Rp10.000.000.",
        "answer": false,
        "explanation": "Karena HPP terlalu rendah Rp10 juta, Laba Kotor dan Laba Bersih tahun 2025 justru tampak terlalu TINGGI (overstated) Rp10.000.000."
      },
      {
        "text": "Kesalahan Persediaan Akhir tahun 2025 tidak akan berdampak sedikit pun pada perhitungan HPP tahun 2026.",
        "answer": false,
        "explanation": "Persediaan Akhir 2025 menjadi Persediaan Awal 2026! Maka Persediaan Awal 2026 ikut overstated Rp10 jt sehingga HPP 2026 menjadi overstated dan Laba 2026 understated Rp10 jt."
      },
      {
        "text": "Pada Laporan Posisi Keuangan (Neraca) 31 Desember 2025, Total Aset Lancar dan Ekuitas (Modal Akhir) keduanya terlalu TINGGI (overstated) Rp10.000.000.",
        "answer": true,
        "explanation": "Persediaan (Aset) terlalu tinggi Rp10 jt dan Laba Bersih (menambah Ekuitas) juga terlalu tinggi Rp10 jt."
      }
    ],
    "formulaHint": "Persediaan Akhir ↑ (Overstated) → HPP ↓ (Understated) → Laba & Ekuitas ↑ (Overstated) → Tahun depan Persediaan Awal ↑ → HPP ↑ → Laba ↓ (efek berbalik / counterbalancing).",
    "solution": [
      "(1) Salah — Dalam rumus HPP = BTUD − Persediaan Akhir, Persediaan Akhir adalah PENGURANG; sehingga Persediaan Akhir terlalu tinggi Rp10 juta justru membuat HPP terlalu RENDAH (understated) Rp10 juta.",
      "(2) Salah — Karena HPP terlalu rendah Rp10 juta, Laba Kotor dan Laba Bersih tahun 2025 justru tampak terlalu TINGGI (overstated) Rp10.000.000.",
      "(3) Salah — Persediaan Akhir 2025 menjadi Persediaan Awal 2026! Maka Persediaan Awal 2026 ikut overstated Rp10 jt sehingga HPP 2026 menjadi overstated dan Laba 2026 understated Rp10 jt.",
      "(4) Benar — Persediaan (Aset) terlalu tinggi Rp10 jt dan Laba Bersih (menambah Ekuitas) juga terlalu tinggi Rp10 jt."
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
    "sourceLabel": "Arsip TKA / UN Akuntansi - Laporan Laba Rugi Bertahap (Multiple-Step)",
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
    "sourceLabel": "Arsip UN / TKA Akuntansi - Jurnal Penutup Perusahaan Dagang",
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
        "text": "Persediaan Barang Dagang Akhir disajikan sebagai bagian dari Liabilitas Jangka Pendek pada Laporan Posisi Keuangan (Neraca).",
        "answer": false,
        "explanation": "Persediaan Barang Dagang Akhir adalah barang milik perusahaan yang siap dijual, sehingga disajikan sebagai bagian dari ASET LANCAR pada Neraca, bukan Liabilitas."
      },
      {
        "text": "Beban Angkut Pembelian masuk dalam perhitungan Pembelian Bersih (komponen HPP), sedangkan Beban Angkut Penjualan masuk kelompok Beban Usaha (Beban Penjualan) di bawah Laba Kotor.",
        "answer": true,
        "explanation": "Keduanya berada di Laporan Laba Rugi namun pada bagian berbeda (HPP vs Beban Usaha)."
      },
      {
        "text": "Utang Dagang dan Piutang Dagang dicatat di dalam Laporan Laba Rugi untuk menambah Laba Kotor perusahaan.",
        "answer": false,
        "explanation": "Piutang Dagang (Aset Lancar) dan Utang Dagang (Liabilitas Lancar) merupakan akun riil yang dilaporkan di NERACA, bukan Laporan Laba Rugi."
      }
    ],
    "formulaHint": "Laba Rugi: Penjualan, Retur/Potongan, HPP/Pembelian, Beban Angkut Pembelian & Penjualan. Neraca: Persediaan Akhir, Piutang Dagang, Utang Dagang.",
    "solution": [
      "(1) Benar — Penjualan Bersih = Penjualan Bruto - Retur Penjualan - Potongan Penjualan.",
      "(2) Salah — Persediaan Barang Dagang Akhir adalah barang milik perusahaan yang siap dijual, sehingga disajikan sebagai bagian dari ASET LANCAR pada Neraca, bukan Liabilitas.",
      "(3) Benar — Keduanya berada di Laporan Laba Rugi namun pada bagian berbeda (HPP vs Beban Usaha).",
      "(4) Salah — Piutang Dagang (Aset Lancar) dan Utang Dagang (Liabilitas Lancar) merupakan akun riil yang dilaporkan di NERACA, bukan Laporan Laba Rugi."
    ]
  },
  {
    "id": "k12-cur-60",
    "conceptKey": "g12:bab9:rasio-likuiditas-current-ratio-dan-solvabilitas-der-umkm",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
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
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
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
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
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
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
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
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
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
        "text": "Aplikasi P2P Lending yang tidak terdaftar dan tidak berizin OJK namun meminta akses penuh ke seluruh kontak telepon dan galeri foto nasabah tergolong lembaga keuangan legal.",
        "answer": false,
        "explanation": "Fintech lending legal berizin OJK hanya boleh mengakses Camilan (Camera, Microphone, Location) dan dilarang keras mengakses daftar kontak/galeri untuk intimidasi penagihan."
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
      }
    ],
    "formulaHint": "BI = Fintech Sistem Pembayaran (e-wallet, QRIS, payment gateway). OJK = Fintech Jasa Keuangan (P2P Lending, SCF, WealthTech). OTP wajib dijaga rahasia.",
    "solution": [
      "(1) Benar — Domain sistem pembayaran nasional berada di bawah pengaturan dan pengawasan Bank Indonesia.",
      "(2) Salah — Fintech lending legal berizin OJK hanya boleh mengakses Camilan (Camera, Microphone, Location) dan dilarang keras mengakses daftar kontak/galeri untuk intimidasi penagihan.",
      "(3) Benar — Fintech pembiayaan, pasar modal digital, insurtech, dan inovasi teknologi sektor keuangan diawasi OJK.",
      "(4) Benar — Rekayasa sosial (social engineering) pencurian OTP adalah modus utama pembobolan akun keuangan digital."
    ]
  },
  {
    "id": "k12-cur-65",
    "conceptKey": "g12:bab9:model-ecommerce-b2b-b2c-c2c-dan-akuntansi-komisi",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Model Bisnis E-Commerce & Akuntansi Penjualan Daring",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai klasifikasi model bisnis E-Commerce dan perlakuan akuntansi transaksi toko daring berikut!",
    "statements": [
      {
        "text": "Transaksi pabrik kemasan kardus menjual pasokan grosir kepada ratusan UMKM kuliner melalui portal pengadaan daring termasuk model Consumer-to-Consumer (C2C).",
        "answer": false,
        "explanation": "Transaksi antarpelaku usaha (pabrik kemasan ke ratusan UMKM kuliner) termasuk model Business-to-Business (B2B), bukan C2C."
      },
      {
        "text": "Penjualan langsung sepatu melalui situs resmi merek (official brand website) kepada pembeli individu termasuk model Business-to-Consumer (B2C).",
        "answer": true,
        "explanation": "B2C merupakan penjualan langsung dari perusahaan ke konsumen akhir."
      },
      {
        "text": "Model Consumer-to-Consumer (C2C) terjadi ketika pemerintah membeli armada bus listrik dari perusahaan manufaktur melalui sistem e-Katalog.",
        "answer": false,
        "explanation": "Pengadaan pemerintah dari swasta adalah Business-to-Government (B2G), sedangkan C2C adalah transaksi antarkonsumen individu (misalnya jual beli barang preloved)."
      },
      {
        "text": "Jika toko daring menjual produk seharga Rp1.000.000 di marketplace dan dikenai biaya layanan/komisi platform 5% (Rp50.000) sehingga dana cair bersih Rp950.000, secara akuntansi Penjualan tetap dicatat Rp1.000.000 (Kredit) dan komisi Rp50.000 dicatat sebagai Beban Komisi Penjualan (Debit).",
        "answer": true,
        "explanation": "Prinsip gross presentation mencatat pendapatan sebesar harga jual bruto Rp1.000.000 dan biaya komisi platform Rp50.000 secara terpisah sebagai beban penjualan."
      }
    ],
    "formulaHint": "B2B = bisnis ke bisnis; B2C = bisnis ke konsumen; C2C = antar-konsumen; B2G = bisnis ke pemerintah. Komisi marketplace dicatat terpisah sebagai Beban Penjualan.",
    "solution": [
      "(1) Salah — Transaksi antarpelaku usaha (pabrik kemasan ke ratusan UMKM kuliner) termasuk model Business-to-Business (B2B), bukan C2C.",
      "(2) Benar — B2C merupakan penjualan langsung dari perusahaan ke konsumen akhir.",
      "(3) Salah — Pengadaan pemerintah dari swasta adalah Business-to-Government (B2G), sedangkan C2C adalah transaksi antarkonsumen individu (misalnya jual beli barang preloved).",
      "(4) Benar — Prinsip gross presentation mencatat pendapatan sebesar harga jual bruto Rp1.000.000 dan biaya komisi platform Rp50.000 secara terpisah sebagai beban penjualan."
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Analisis Kuota Impor vs Harga Pasar",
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
    "sourceLabel": "Arsip TKA / OSN Ekonomi - Dampak Suku Bunga The Fed pada Kurs Rupiah",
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
    "sourceLabel": "Arsip OSN / TKA Ekonomi - Transaksi Ekspor-Impor Kurs Beli vs Kurs Jual",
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
  },
  {
    "id": "k12-cur-73",
    "conceptKey": "g12:bab1:pelanggaran-entitas-ekonomi-beban-pribadi-kafe",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Prinsip Dasar Akuntansi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemilik kafe perseorangan membayar cicilan mobil keluarga Rp4.500.000 dan biaya kuliah anaknya Rp6.500.000 langsung dari rekening bank kafe, lalu staf administrasi mencatat seluruh Rp11.000.000 tersebut sebagai Beban Operasional kafe. Berdasarkan konsep dasar akuntansi, prinsip yang dilanggar, dampak pada laporan laba rugi, dan koreksi yang tepat adalah...",
    "options": [
      "Melanggar konsep Entitas Ekonomi (Economic Entity); beban usaha menjadi terlalu tinggi dan laba bersih terlalu rendah sebesar Rp11.000.000, sehingga transaksi tersebut harus direklasifikasi ke akun Prive pemilik",
      "Melanggar prinsip Biaya Historis; total aset kafe menjadi terlalu tinggi sebesar Rp11.000.000 sehingga harus dicatat sebagai Piutang Usaha",
      "Melanggar prinsip Kelangsungan Usaha (Going Concern); seluruh pengeluaran pribadi wajib dibebankan sebagai Utang Bank jangka panjang kafe",
      "Melanggar prinsip Pengakuan Pendapatan; transaksi tersebut tidak mengubah laba bersih maupun ekuitas pemilik karena kas tetap keluar",
      "Tidak melanggar prinsip apa pun pada perusahaan perseorangan karena seluruh harta pemilik dan harta perusahaan secara akuntansi wajib digabung"
    ],
    "answerIndex": 0,
    "formulaHint": "Konsep Entitas Ekonomi: transaksi pribadi pemilik dipisahkan dari aktivitas operasional usaha. Penarikan kas untuk keperluan pribadi dicatat sebagai Prive (mengurangi ekuitas langsung), bukan Beban Operasional.",
    "solution": [
      "Menurut konsep Entitas Ekonomi (Economic Entity Principle), pencatatan keuangan entitas usaha harus terpisah tegas dari transaksi keuangan pribadi pemiliknya meskipun berbentuk usaha perseorangan.",
      "Mencatat cicilan mobil keluarga dan biaya kuliah sebesar Rp11.000.000 sebagai Beban Operasional menyebabkan total beban overstated Rp11.000.000 dan laba bersih understated Rp11.000.000.",
      "Koreksi yang tepat adalah memindahkan pencatatan dari Beban Operasional ke akun Prive sebesar Rp11.000.000 sehingga laporan kinerja usaha mencerminkan hasil operasional yang objektif."
    ]
  },
  {
    "id": "k12-cur-74",
    "conceptKey": "g12:bab1:audit-empat-prinsip-sak-manufaktur",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & TKA Ekonomi - Evaluasi Prinsip Dasar Akuntansi SAK",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Auditor internal menemukan empat praktik pencatatan pada PT Tekstil Jaya sebagaimana tercantum pada tabel berikut. Pasangan praktik pencatatan yang melanggar Prinsip Penandingan (Matching Principle) dan Prinsip Pengungkapan Penuh (Full Disclosure) secara berurutan ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Temuan Praktik Pencatatan Keuangan PT Tekstil Jaya",
      "caption": "Evaluasi kesesuaian tiap praktik terhadap prinsip dasar Standar Akuntansi Keuangan.",
      "headers": [
        "No",
        "Praktik Pencatatan Perusahaan"
      ],
      "rows": [
        [
          "(1)",
          "Mesin pabrik dibeli Rp800 juta dicatat sebesar nilai taksiran pribadi pemilik Rp1,1 miliar tanpa penilaian independen"
        ],
        [
          "(2)",
          "Beban komisi tenaga penjual bulan Desember Rp45 juta sengaja ditunda pencatatannya ke Januari agar laba tahun ini terlihat tinggi"
        ],
        [
          "(3)",
          "Gugatan hukum pencemaran limbah senilai Rp5 miliar yang sedang berlangsung tidak dicantumkan sama sekali dalam Catatan atas Laporan Keuangan"
        ],
        [
          "(4)",
          "Pembelian perlengkapan kantor senilai Rp15 juta langsung dicatat dalam satuan mata uang Rupiah"
        ]
      ]
    },
    "options": [
      "(3) melanggar Matching Principle dan (4) melanggar Full Disclosure",
      "(2) melanggar Matching Principle dan (3) melanggar Full Disclosure",
      "(1) melanggar Matching Principle dan (2) melanggar Full Disclosure",
      "(2) melanggar Matching Principle dan (4) melanggar Full Disclosure",
      "(1) melanggar Matching Principle dan (3) melanggar Full Disclosure"
    ],
    "answerIndex": 1,
    "formulaHint": "Matching Principle = beban harus diakui pada periode yang sama dengan pendapatan yang dihasilkannya. Full Disclosure = informasi material yang memengaruhi keputusan pengguna wajib diungkapkan dalam CaLK.",
    "solution": [
      "Praktik (2) menunda pencatatan beban komisi penjualan Desember ke Januari memisahkan beban dari pendapatan Desember yang menghasilkannya, sehingga melanggar Matching Principle (Prinsip Penandingan).",
      "Praktik (3) menyembunyikan gugatan hukum material Rp5 miliar dari Catatan atas Laporan Keuangan (CaLK) melanggar Prinsip Pengungkapan Penuh (Full Disclosure) karena menyesatkan investor dan kreditor.",
      "Sementara itu, praktik (1) melanggar Prinsip Biaya Historis (Historical Cost) dan praktik (4) sudah sesuai dengan asumsi Unit Moneter."
    ]
  },
  {
    "id": "k12-cur-75",
    "conceptKey": "g12:bab1:tradeoff-relevansi-vs-representasi-tepat",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Karakteristik Kualitatif Laporan Keuangan SAK",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Manajemen sebuah emiten perkebunan ingin menerbitkan laporan keuangan tahunan hanya 5 hari setelah tutup buku dengan mengabaikan hasil perhitungan fisik persediaan (stock opname) dan estimasi kerugian sengketa lahan agar pemegang saham mendapat angka secepat mungkin. Evaluasi paling tepat terhadap keputusan manajemen ditinjau dari karakteristik kualitatif informasi akuntansi adalah...",
    "options": [
      "Tidak tepat karena laporan keuangan emiten publik dilarang diterbitkan sebelum seluruh persediaan habis terjual menjadi kas tunai",
      "Sangat tepat karena investor hanya memerlukan nilai konfirmasi (confirmatory value) dan tidak membutuhkan keterverifikasian laporan",
      "Tidak tepat karena mengorbankan Representasi Tepat (kelengkapan dan bebas kesalahan material) secara ekstrem demi ketepatan waktu (timeliness), sehingga informasi cepat tersebut justru menyesatkan keputusan ekonomi",
      "Sangat tepat karena dalam Kerangka Konseptual SAK ketepatan waktu adalah satu-satunya karakteristik fundamental yang boleh mengabaikan keakuratan data",
      "Tepat selama angka persediaan diganti menggunakan angka tahun lalu tanpa penjelasan apa pun kepada auditor eksternal"
    ],
    "answerIndex": 2,
    "formulaHint": "Dua karakteristik kualitatif fundamental SAK: Relevansi dan Representasi Tepat (lengkap, netral, bebas kesalahan). Ketepatan waktu (timeliness) adalah karakteristik peningkat yang harus seimbang dengan keandalan.",
    "solution": [
      "Informasi keuangan yang berguna wajib memenuhi dua karakteristik kualitatif fundamental sekaligus: Relevansi dan Representasi Tepat (faithful representation).",
      "Meskipun ketepatan waktu (timeliness) mendukung relevansi, penerbitan laporan tanpa stock opname dan tanpa estimasi sengketa lahan material merusak kelengkapan serta keandalan informasi.",
      "Informasi yang tersedia sangat cepat tetapi mengandung salah saji material tidak dapat dijadikan dasar pengambilan keputusan rasional oleh investor maupun kreditor."
    ]
  },
  {
    "id": "k12-cur-76",
    "conceptKey": "g12:bab1:sinergi-empat-bidang-spesialisasi-akuntansi-ipo",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Bidang Spesialisasi Akuntansi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut menggambarkan persiapan sebuah perusahaan manufaktur garmen sebelum melakukan penawaran saham perdana (IPO) di Bursa Efek Indonesia. Pasangan bidang spesialisasi akuntansi yang tepat menangani Tahap 1 (pengendalian biaya per potong baju), Tahap 2 (penyusunan laporan sesuai SAK), dan Tahap 3 (pemberian opini kewajaran independen) secara berurutan adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Rangkaian Kesiapan Pelaporan Keuangan Menuju IPO",
      "caption": "Setiap tahap membutuhkan keahlian bidang spesialisasi akuntansi yang berbeda.",
      "data": {
        "steps": [
          "Tahap 1: Hitung HPP & Efisiensi Pabrik",
          "Tahap 2: Susun Laporan Sesuai SAK",
          "Tahap 3: Opini Kewajaran Independen",
          "Tahap 4: Prospektus Publik di BEI"
        ]
      }
    },
    "options": [
      "Akuntansi Pemeriksaan → Akuntansi Biaya → Akuntansi Manajemen",
      "Akuntansi Perpajakan → Sistem Informasi Akuntansi → Akuntansi Biaya",
      "Akuntansi Keuangan → Akuntansi Pemerintahan → Akuntansi Pendidikan",
      "Akuntansi Biaya → Akuntansi Keuangan → Akuntansi Pemeriksaan (Auditing)",
      "Akuntansi Pemerintahan → Akuntansi Perpajakan → Akuntansi Anggaran"
    ],
    "answerIndex": 3,
    "formulaHint": "Akuntansi Biaya (penetapan & pengendalian biaya produksi) → Akuntansi Keuangan (laporan eksternal sesuai SAK) → Auditing (pemeriksaan independen kewajaran laporan oleh Akuntan Publik).",
    "solution": [
      "Tahap 1 berfokus pada perhitungan harga pokok produksi per unit dan pengendalian efisiensi pabrik, yang merupakan ruang lingkup Akuntansi Biaya.",
      "Tahap 2 menghasilkan laporan keuangan bertujuan umum bagi publik sesuai SAK, yaitu ranah Akuntansi Keuangan.",
      "Tahap 3 memberikan opini independen atas kewajaran laporan keuangan sebelum IPO, yang wajib dilakukan oleh Akuntan Publik melalui Akuntansi Pemeriksaan (Auditing)."
    ]
  },
  {
    "id": "k12-cur-77",
    "conceptKey": "g12:bab1:dilema-kode-etik-akuntan-publik-kredit-bank",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Soal Kompetisi Akuntansi & IAI — Kode Etik Profesi Akuntan",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Seorang akuntan publik yang mengaudit laporan keuangan PT Karya Mandiri ditawari imbalan tambahan Rp200 juta oleh direktur klien agar tidak melaporkan adanya piutang fiktif Rp15 miliar sehingga perusahaan lolos pengajuan kredit bank. Jika akuntan publik tersebut menerima tawaran itu, prinsip dasar Kode Etik Akuntan Indonesia yang paling fatal dilanggar beserta tindakan etis yang seharusnya diambil adalah...",
    "options": [
      "Hanya melanggar prinsip Kerahasiaan; akuntan boleh menerima imbalan asalkan melaporkan piutang fiktif secara lisan kepada pemilik perusahaan",
      "Melanggar prinsip Kompetensi; akuntan cukup menaikkan tarif audit resmi tanpa perlu mencantumkan temuan piutang fiktif dalam laporan audit",
      "Tidak melanggar kode etik selama kredit bank yang cair nanti mampu dibayar kembali oleh perusahaan dari hasil penjualan tahun berikutnya",
      "Melanggar prinsip Biaya Historis; akuntan wajib melunasi sendiri piutang fiktif klien agar neraca perusahaan kembali seimbang",
      "Melanggar prinsip Integritas, Objektivitas, dan Perilaku Profesional; akuntan wajib menolak imbalan tambahan, meminta koreksi laporan, atau menerbitkan opini modifikasi/mengundurkan diri dari perikatan"
    ],
    "answerIndex": 4,
    "formulaHint": "Lima prinsip dasar Kode Etik Akuntan: Integritas, Objektivitas, Kompetensi & Kehati-hatian Profesional, Kerahasiaan, serta Perilaku Profesional.",
    "solution": [
      "Menerima suap untuk menutupi piutang fiktif Rp15 miliar menghancurkan Integritas (kejujuran), Objektivitas (bebas benturan kepentingan/tekanan), serta Perilaku Profesional (mematuhi hukum dan menjaga reputasi profesi).",
      "Opini audit menyesatkan dapat menimbulkan kerugian kredit macet bagi perbankan dan meruntuhkan kepercayaan publik terhadap profesi akuntan.",
      "Sikap profesional yang wajib ditempuh adalah menolak tawaran tersebut, meminta manajemen mengoreksi salah saji material, dan memberikan opini modifikasi (wajar dengan pengecualian/tidak wajar) atau menarik diri bila klien menolak koreksi."
    ]
  },
  {
    "id": "k12-cur-78",
    "conceptKey": "g12:bab1:prioritas-analisis-empat-pemakai-eksternal",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pemetaan Fokus Analisis Pemakai Laporan Keuangan",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat empat pihak eksternal yang sedang menelaah laporan keuangan tahunan PT Pangan Nusantara. Kombinasi fokus analisis yang paling tepat bagi Pemasok Kredit 30 Hari dan Serikat Pekerja Perusahaan secara berturut-turut adalah...",
    "media": {
      "type": "table",
      "title": "Profil Pemakai Eksternal & Kepentingan Ekonomi pada PT Pangan Nusantara",
      "caption": "Setiap pemakai laporan keuangan memprioritaskan indikator keuangan sesuai jenis risikonya.",
      "headers": [
        "Pemakai Eksternal",
        "Hubungan Ekonomi dengan Perusahaan"
      ],
      "rows": [
        [
          "Pemasok Bahan Baku",
          "Menjual bahan baku dengan termin kredit 30 hari"
        ],
        [
          "Investor Saham Jangka Panjang",
          "Menanamkan modal saham untuk dividen dan pertumbuhan 5–10 tahun"
        ],
        [
          "Serikat Pekerja",
          "Merundingkan kestabilan lapangan kerja, upah, dan tunjangan pensiun"
        ],
        [
          "Direktorat Jenderal Pajak",
          "Memverifikasi kesesuaian laba fiskal dan setoran PPh Badan"
        ]
      ]
    },
    "options": [
      "Pemasok memprioritaskan likuiditas jangka pendek (kas & rasio lancar), sedangkan Serikat Pekerja memprioritaskan stabilitas profitabilitas dan keberlanjutan usaha jangka menengah-panjang",
      "Pemasok memprioritaskan harga saham di bursa 10 tahun mendatang, sedangkan Serikat Pekerja hanya memeriksa tarif PPN keluaran",
      "Pemasok memprioritaskan rencana ekspansi gedung 15 tahun ke depan, sedangkan Serikat Pekerja memprioritaskan saldo prive pemilik",
      "Keduanya sama-sama hanya memeriksa nilai penyusutan mesin pabrik tanpa melihat kas maupun laba bersih",
      "Pemasok memprioritaskan besaran pajak penghasilan direksi, sedangkan Serikat Pekerja memprioritaskan nilai kurs valuta asing harian"
    ],
    "answerIndex": 0,
    "formulaHint": "Kreditor jangka pendek/pemasok fokus pada likuiditas (kemampuan bayar jatuh tempo cepat); karyawan/serikat pekerja fokus pada stabilitas profitabilitas & kelangsungan usaha.",
    "solution": [
      "Pemasok yang memberikan termin kredit 30 hari menghadapi risiko gagal bayar jangka pendek, sehingga indikator utamanya adalah likuiditas (ketersediaan kas, rasio lancar, dan perputaran arus kas operasi).",
      "Serikat Pekerja berkepentingan memastikan perusahaan cukup stabil dan menguntungkan secara berkelanjutan untuk membayar gaji, bonus, serta jaminan sosial/pensiun di masa mendatang.",
      "Dengan demikian, kesesuaian indikator bergantung langsung pada horizon waktu dan bentuk hak klaim masing-masing pemakai eksternal."
    ]
  },
  {
    "id": "k12-cur-79",
    "conceptKey": "g12:bab1:evaluasi-asumsi-going-concern-vs-likuidasi",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Asumsi Dasar Akuntansi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PT Ritel Lama mengalami kerugian operasional lima tahun berturut-turut, gagal membayar utang obligasi jatuh tempo, dan telah diputuskan pailit oleh Pengadilan Niaga sehingga seluruh aset akan segera dilelang dalam 6 bulan. Mengapa asumsi dasar Kelangsungan Usaha (Going Concern) tidak lagi dapat digunakan dalam penyusunan laporan keuangan perusahaan tersebut?",
    "options": [
      "Karena perusahaan pailit harus mengubah pencatatan dari satuan Rupiah ke satuan unit fisik barang dagangan",
      "Karena entitas akan segera berhenti beroperasi sehingga aset tidak lagi relevan dinilai memakai biaya historis terdepresiasi, melainkan harus diukur berdasarkan nilai realisasi bersih/likuidasi dan klasifikasi aset-utang jangka panjang menjadi tidak relevan",
      "Karena perusahaan pailit otomatis dibebaskan dari kewajiban menyusun laporan keuangan dan seluruh utang kreditor dianggap lunas",
      "Karena asumsi Going Concern hanya berlaku untuk perusahaan milik negara (BUMN) dan tidak pernah berlaku bagi perusahaan swasta",
      "Karena seluruh aset tetap perusahaan pailit wajib dicatat pada nilai nol Rupiah pada saat keputusan pengadilan dibacakan"
    ],
    "answerIndex": 1,
    "formulaHint": "Going Concern berasumsi perusahaan beroperasi terus di masa depan (dasar penyusutan aset tetap & pemisahan lancar/tidak lancar). Jika pasti dilikuidasi, gunakan basis nilai likuidasi (net realizable value).",
    "solution": [
      "Asumsi Kelangsungan Usaha (Going Concern) menjadi alasan mengapa aset tetap dicatat pada biaya historis dan disusutkan bertahap serta aset/liabilitas dipisahkan menjadi lancar dan jangka panjang.",
      "Ketika perusahaan diputuskan pailit dan akan segera dilikuidasi, informasi yang relevan bagi kreditor dan kurator adalah estimasi kas yang benar-benar bisa diperoleh dari pelelangan aset (nilai likuidasi).",
      "Oleh karena itu, laporan keuangan tidak lagi memakai basis kelangsungan usaha melainkan basis likuidasi disertai pengungkapan penuh status kepailitan."
    ]
  },
  {
    "id": "k12-cur-80",
    "conceptKey": "g12:bab1:prinsip-materialitas-dan-kehati-hatian-persediaan-usang",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi & PSAK — Prinsip Materialitas dan Kehati-hatian",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun buku, gudang distributor elektronik mengalami kebanjiran yang merusak persediaan telepon genggam bernilai tercatat Rp450.000.000 sehingga nilai jual bersihnya (Net Realizable Value) anjlok tinggal Rp90.000.000. Total aset perusahaan hanya Rp2.000.000.000. Jika direktur menolak mengakui kerugian penurunan nilai Rp360.000.000 dengan dalih \"barang belum dijual\", evaluasi paling tepat berdasarkan prinsip materialitas dan kehati-hatian (prudence) adalah...",
    "options": [
      "Perusahaan cukup menaikkan nilai gedung kantor sebesar Rp360.000.000 agar total aset tetap Rp2 miliar tanpa mengakui kerugian",
      "Persediaan rusak tetap wajib dicatat Rp450.000.000 selamanya karena prinsip biaya historis melarang penurunan nilai aset dalam kondisi apa pun",
      "Penolakan direktur salah karena kerugian Rp360.000.000 mencapai 18% dari total aset (sangat material); sesuai prinsip kehati-hatian dan penilaian persediaan (LCNRV), kerugian wajib segera diakui agar aset dan laba tidak disajikan terlalu tinggi",
      "Keputusan direktur benar karena kerugian persediaan baru boleh dicatat apabila seluruh barang rusak sudah dibuang ke tempat pembuangan akhir",
      "Penolakan direktur dapat diterima karena angka Rp360.000.000 tergolong tidak material dibanding total aset Rp2 miliar"
    ],
    "answerIndex": 2,
    "formulaHint": "Materialitas = dampak signifikan terhadap keputusan pengguna (18% aset sangat material). Prudence/LCNRV = persediaan dinilai pada nilai terendah antara biaya perolehan dan nilai realisasi neto.",
    "solution": [
      "Penurunan nilai persediaan sebesar Rp450.000.000 − Rp90.000.000 = Rp360.000.000 setara 18% dari total aset Rp2.000.000.000, sehingga sangat material dan memengaruhi penilaian kesehatan keuangan perusahaan.",
      "Sesuai prinsip kehati-hatian (prudence) dan aturan PSAK persediaan (Lower of Cost or Net Realizable Value), aset tidak boleh disajikan melebihi nilai manfaat ekonomi yang dapat direalisasikan.",
      "Menunda pengakuan kerugian akan membuat Persediaan dan Laba Bersih overstated Rp360.000.000 serta menyesatkan pemakai laporan keuangan."
    ]
  },
  {
    "id": "k12-cur-81",
    "conceptKey": "g12:bab1:pengendalian-internal-pemisahan-fungsi-kas",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Desain Sistem Pengendalian Internal Akuntansi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Pada sebuah koperasi simpan pinjam, satu staf bernama Dodi merangkap tiga tugas sekaligus sebagaimana skema alur berikut: menerima setoran tunai anggota, mencatat buku pembantu piutang anggota, dan menyetujui penghapusan piutang macet. Mengapa perangkapan fungsi tersebut menciptakan celah kecurangan fatal dan desain pemisahan fungsi (segregation of duties) apa yang paling tepat dirancang manajemen?",
    "media": {
      "type": "diagram_flow",
      "title": "Celah Risiko Pengendalian pada Perangkapan Fungsi Kas & Piutang",
      "caption": "Penguasaan tiga fungsi inti oleh satu orang memudahkan penyembunyian penggelapan kas.",
      "data": {
        "steps": [
          "Terima Kas Setoran (Penyimpanan)",
          "Catat Buku Piutang (Pencatatan)",
          "Setujui Hapus Buku (Otorisasi)",
          "Risiko Fraud Tidak Terdeteksi"
        ]
      }
    },
    "options": [
      "Celah kecurangan hanya terjadi jika Dodi memakai kalkulator manual, sehingga cukup diganti perangkat lunak spreadsheet yang tetap dioperasikan Dodi",
      "Solusi terbaik adalah menghapus seluruh pencatatan buku pembantu piutang anggota agar beban kerja Dodi berkurang",
      "Pemisahan fungsi hanya wajib diterapkan pada perusahaan perbankan terbuka dan tidak relevan bagi koperasi simpan pinjam",
      "Dodi dapat menggelapkan kas setoran anggota lalu menutup jejaknya dengan mencatat penghapusan piutang fiktif; manajemen wajib memisahkan fungsi penyimpanan kas (Kasir), pencatatan (Bagian Akuntansi), dan otorisasi penghapusan (Manajer/Pengurus) ke tiga personel berbeda",
      "Perangkapan tugas justru paling efisien karena menghemat biaya gaji, cukup ditambahkan kunci brankas digital yang tetap dipegang Dodi sendiri"
    ],
    "answerIndex": 3,
    "formulaHint": "Prinsip Segregation of Duties: pisahkan 3 fungsi inti kepada pihak berbeda — (1) Otorisasi transaksi, (2) Penyimpanan aset fisik, dan (3) Pencatatan akuntansi.",
    "solution": [
      "Ketika satu orang memegang penyimpanan aset (kas), pencatatan (piutang), dan otorisasi (penghapusan piutang), ia bisa mengambil uang setoran anggota dan menyembunyikannya dengan menghapus piutang anggota tersebut secara sepihak (fraud skimming/write-off).",
      "Desain sistem informasi akuntansi yang sehat mensyaratkan pemisahan tegas ketiga fungsi: Kasir hanya menangani fisik kas dan bukti setor, Bagian Akuntansi mencatat berdasarkan bukti transaksi tanpa memegang kas, serta Manajer/Pengurus mengotorisasi transaksi khusus.",
      "Dengan pemisahan ini, kecurangan oleh satu orang akan segera terdeteksi melalui pencocokan silang antarbagian (reconciling control)."
    ]
  },
  {
    "id": "k12-cur-82",
    "conceptKey": "g12:bab2:simulasi-empat-transaksi-bengkel-prima",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 2: Persamaan Dasar Akuntansi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bengkel Mobil \"Prima\" memiliki saldo awal 1 Mei: Kas Rp60.000.000, Peralatan Rp40.000.000, Utang Usaha Rp20.000.000, dan Modal Rp80.000.000. Sepanjang minggu pertama terjadi empat transaksi sebagaimana tabel berikut. Posisi akhir Kas, Total Aset, Total Liabilitas, dan Modal Akhir Bengkel \"Prima\" yang benar adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Transaksi Minggu Pertama Mei — Bengkel Mobil \"Prima\"",
      "caption": "Analisis pengaruh setiap transaksi terhadap Aset = Liabilitas + Ekuitas.",
      "headers": [
        "No",
        "Uraian Transaksi"
      ],
      "rows": [
        [
          "(1)",
          "Membeli perlengkapan bengkel Rp8.000.000; dibayar tunai Rp3.000.000 dan sisanya kredit"
        ],
        [
          "(2)",
          "Menyelesaikan jasa servis Rp15.000.000; diterima tunai Rp9.000.000 dan sisanya tagihan"
        ],
        [
          "(3)",
          "Membayar sebagian utang usaha kepada pemasok sebesar Rp7.000.000"
        ],
        [
          "(4)",
          "Membayar gaji mekanik Rp4.500.000 dan pemilik mengambil kas untuk keperluan pribadi Rp2.500.000"
        ]
      ]
    },
    "options": [
      "Kas Rp52.000.000; Total Aset Rp108.500.000; Total Liabilitas Rp18.000.000; Modal Akhir Rp90.500.000",
      "Kas Rp54.500.000; Total Aset Rp106.000.000; Total Liabilitas Rp25.000.000; Modal Akhir Rp81.000.000",
      "Kas Rp46.000.000; Total Aset Rp100.000.000; Total Liabilitas Rp18.000.000; Modal Akhir Rp82.000.000",
      "Kas Rp59.000.000; Total Aset Rp113.000.000; Total Liabilitas Rp25.000.000; Modal Akhir Rp88.000.000",
      "Kas Rp52.000.000; Total Aset Rp106.000.000; Total Liabilitas Rp18.000.000; Modal Akhir Rp88.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Hitung saldo tiap akun secara bertahap lalu uji keseimbangan akhir: (Kas + Piutang + Perlengkapan + Peralatan) = Utang Usaha + Modal Akhir.",
    "solution": [
      "Mutasi Kas = Rp60.000.000 − Rp3.000.000 + Rp9.000.000 − Rp7.000.000 − Rp4.500.000 − Rp2.500.000 = Rp52.000.000. Aset lain: Piutang Rp6.000.000, Perlengkapan Rp8.000.000, Peralatan Rp40.000.000 → Total Aset = Rp106.000.000.",
      "Mutasi Utang Usaha = Rp20.000.000 + Rp5.000.000 − Rp7.000.000 = Rp18.000.000.",
      "Mutasi Modal = Rp80.000.000 + Rp15.000.000 (pendapatan) − Rp4.500.000 (beban gaji) − Rp2.500.000 (prive) = Rp88.000.000. Uji keseimbangan: Rp106.000.000 = Rp18.000.000 + Rp88.000.000 (seimbang)."
    ]
  },
  {
    "id": "k12-cur-83",
    "conceptKey": "g12:bab2:rekayasa-balik-pendapatan-dari-neraca-awal-akhir",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN & OSN Ekonomi - Rekayasa Balik Persamaan Ekuitas",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 1 Januari, Jasa Ekspedisi \"Cepat\" memiliki total aset Rp240.000.000 dan total liabilitas Rp90.000.000. Pada 31 Desember, total aset naik menjadi Rp315.000.000 dan total liabilitas menjadi Rp110.000.000. Selama tahun berjalan, pemilik menyetor tambahan modal Rp25.000.000, mengambil prive Rp18.000.000, dan perusahaan menanggung total beban operasional Rp72.000.000. Berapakah besar Laba Bersih dan Total Pendapatan Jasa perusahaan sepanjang tahun tersebut?",
    "options": [
      "Laba Bersih Rp48.000.000 dan Total Pendapatan Jasa Rp120.000.000",
      "Laba Bersih Rp55.000.000 dan Total Pendapatan Jasa Rp127.000.000",
      "Laba Bersih Rp62.000.000 dan Total Pendapatan Jasa Rp134.000.000",
      "Laba Bersih Rp30.000.000 dan Total Pendapatan Jasa Rp102.000.000",
      "Laba Bersih Rp80.000.000 dan Total Pendapatan Jasa Rp152.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Ekuitas = Aset − Liabilitas. Ekuitas Akhir = Ekuitas Awal + Setoran Modal + Laba Bersih − Prive, dan Pendapatan = Laba Bersih + Total Beban.",
    "solution": [
      "Ekuitas Awal = Rp240.000.000 − Rp90.000.000 = Rp150.000.000. Ekuitas Akhir = Rp315.000.000 − Rp110.000.000 = Rp205.000.000.",
      "Substitusi ke persamaan perubahan ekuitas: Rp205.000.000 = Rp150.000.000 + Rp25.000.000 + Laba Bersih − Rp18.000.000 → Rp205.000.000 = Rp157.000.000 + Laba Bersih → Laba Bersih = Rp48.000.000.",
      "Karena Laba Bersih = Pendapatan − Beban, maka Total Pendapatan Jasa = Rp48.000.000 + Rp72.000.000 = Rp120.000.000."
    ]
  },
  {
    "id": "k12-cur-84",
    "conceptKey": "g12:bab2:analisis-grafik-struktur-pendanaan-aset-utang-ekuitas",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Perubahan Struktur Pendanaan Persamaan Akuntansi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan posisi Aset, Liabilitas, dan Ekuitas Studio Desain \"Karsa\" antara Awal Tahun (Q1) dan Akhir Tahun (Q4) dalam jutaan Rupiah. Evaluasi keuangan yang paling akurat terhadap ekspansi aset perusahaan tersebut adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Struktur Aset, Liabilitas & Ekuitas Studio \"Karsa\" (Rp Juta)",
      "caption": "Q1: Aset 100 = Utang 30 + Ekuitas 70; Q4: Aset 220 = Utang 140 + Ekuitas 80.",
      "data": {
        "labels": [
          "Aset Q1",
          "Utang Q1",
          "Ekuitas Q1",
          "Aset Q4",
          "Utang Q4",
          "Ekuitas Q4"
        ],
        "values": [
          100,
          30,
          70,
          220,
          140,
          80
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Rasio utang terhadap aset turun dari 70% menjadi 36,4% sehingga kemampuan meminjam tambahan sangat longgar",
      "Aset tumbuh Rp120 juta (+120%), tetapi 91,7% pertumbuhannya (Rp110 juta) dibiayai utang sehingga rasio utang terhadap ekuitas (DER) melonjak dari 0,43× menjadi 1,75× dan meningkatkan risiko solvabilitas",
      "Struktur keuangan perusahaan semakin sehat karena ekuitas tumbuh lebih cepat daripada liabilitas sepanjang tahun",
      "Persamaan dasar akuntansi pada Q4 tidak seimbang karena liabilitas kini lebih besar daripada ekuitas pemilik",
      "Seluruh pertumbuhan aset Rp120 juta berasal dari laba bersih ditahan sehingga perusahaan tidak memiliki beban bunga tambahan"
    ],
    "answerIndex": 1,
    "formulaHint": "Periksa proporsi sumber kenaikan Aset (ΔAset = ΔLiabilitas + ΔEkuitas) dan perubahan rasio Debt-to-Equity (DER = Liabilitas ÷ Ekuitas).",
    "solution": [
      "Total Aset meningkat sebesar Rp220 juta − Rp100 juta = Rp120 juta. Peningkatan ini berasal dari kenaikan Liabilitas Rp110 juta (91,7%) dan kenaikan Ekuitas hanya Rp10 juta (8,3%).",
      "Rasio Debt-to-Equity (DER) melonjak tajam dari 30 ÷ 70 = 0,43× di Q1 menjadi 140 ÷ 80 = 1,75× di Q4 (aset masih seimbang 220 = 140 + 80, tetapi didominasi klaim kreditor).",
      "Ekspansi agresif berbasis utang meningkatkan risiko beban bunga dan tekanan pelunasan apabila pendapatan melambat."
    ]
  },
  {
    "id": "k12-cur-85",
    "conceptKey": "g12:bab2:permutasi-aset-vs-perubahan-total-neraca",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 2: Analisis Pengaruh Transaksi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati lima transaksi berikut pada sebuah perusahaan jasa konsultan: (1) Menerima pelunasan piutang dari klien Rp12.000.000, (2) Membeli dua unit komputer secara tunai Rp22.000.000, (3) Membayar utang bank sebesar Rp15.000.000, (4) Membayar sewa gedung di muka untuk 12 bulan Rp24.000.000 secara tunai, dan (5) Menagih jasa konsultansi yang telah selesai secara kredit Rp18.000.000. Transaksi yang TIDAK mengubah Total Aset maupun Total Ekuitas (hanya mengubah komposisi aset) ditunjukkan oleh nomor...",
    "options": [
      "(1), (4), dan (5)",
      "(3), (4), dan (5)",
      "(1), (2), dan (4)",
      "(1), (2), dan (3)",
      "(2), (3), dan (5)"
    ],
    "answerIndex": 2,
    "formulaHint": "Transaksi pertukaran antar-aset (aset satu bertambah, aset lain berkurang dalam nominal sama) membuat Total Aset, Total Liabilitas, dan Total Ekuitas tetap tidak berubah.",
    "solution": [
      "(1) Kas +Rp12 juta dan Piutang Usaha −Rp12 juta → perubahan neto Aset = Rp0; Ekuitas tetap.",
      "(2) Peralatan +Rp22 juta dan Kas −Rp22 juta → perubahan neto Aset = Rp0; Ekuitas tetap.",
      "(4) Sewa Dibayar di Muka (Aset) +Rp24 juta dan Kas −Rp24 juta → perubahan neto Aset = Rp0; Ekuitas tetap. Sebaliknya, (3) menurunkan Aset & Liabilitas, sedangkan (5) menaikkan Aset & Ekuitas."
    ]
  },
  {
    "id": "k12-cur-86",
    "conceptKey": "g12:bab2:audit-koreksi-dua-kesalahan-klasifikasi-persamaan",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Soal OSN Akuntansi SMA — Audit Koreksi Persamaan Dasar",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir bulan, ikhtisar persamaan akuntansi Biro Wisata \"Nusa\" menampilkan Aset Rp180.000.000, Liabilitas Rp50.000.000, dan Ekuitas Rp130.000.000. Pemeriksaan bukti transaksi menemukan dua kesalahan pencatatan sebagaimana tabel berikut. Setelah kedua kesalahan dikoreksi, posisi Total Aset, Total Liabilitas, dan Ekuitas yang benar adalah...",
    "media": {
      "type": "table",
      "title": "Temuan Kesalahan Pencatatan Biro Wisata \"Nusa\"",
      "caption": "Kedua kesalahan melibatkan salah klasifikasi antara Liabilitas dan Ekuitas (Kas sudah dicatat benar).",
      "headers": [
        "No",
        "Transaksi Sebenarnya",
        "Pencatatan Keliru yang Telanjur Dibuat"
      ],
      "rows": [
        [
          "(1)",
          "Uang muka paket tur Rp15.000.000 untuk keberangkatan bulan depan",
          "Kas +Rp15 juta; langsung dicatat Pendapatan (+Ekuitas Rp15 juta)"
        ],
        [
          "(2)",
          "Pembayaran cicilan pokok utang bank Rp10.000.000",
          "Kas −Rp10 juta; keliru dicatat Beban Operasional (−Ekuitas Rp10 juta)"
        ]
      ]
    },
    "options": [
      "Aset tetap Rp180.000.000; Liabilitas turun menjadi Rp45.000.000; Ekuitas naik menjadi Rp135.000.000",
      "Aset turun menjadi Rp170.000.000; Liabilitas menjadi Rp55.000.000; Ekuitas menjadi Rp115.000.000",
      "Aset tetap Rp180.000.000; Liabilitas menjadi Rp65.000.000; Ekuitas menjadi Rp115.000.000",
      "Aset tetap Rp180.000.000; Liabilitas naik menjadi Rp55.000.000; Ekuitas turun menjadi Rp125.000.000",
      "Aset naik menjadi Rp195.000.000; Liabilitas menjadi Rp65.000.000; Ekuitas tetap Rp130.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Uang muka layanan belum dikerjakan = Liabilitas (Pendapatan Diterima di Muka), bukan Ekuitas. Pelunasan pokok utang mengurangi Liabilitas, bukan Beban/Ekuitas.",
    "solution": [
      "Koreksi (1): Uang muka paket tur yang belum dilaksanakan adalah Liabilitas (Pendapatan Diterima di Muka), bukan Pendapatan → Liabilitas +Rp15.000.000 dan Ekuitas −Rp15.000.000.",
      "Koreksi (2): Pelunasan pokok utang bank seharusnya mengurangi Utang Bank, bukan Beban → Liabilitas −Rp10.000.000 dan Ekuitas +Rp10.000.000 (memulihkan beban keliru).",
      "Karena mutasi Kas sudah benar, Aset tetap Rp180.000.000; Liabilitas benar = Rp50 jt + Rp15 jt − Rp10 jt = Rp55.000.000; Ekuitas benar = Rp130 jt − Rp15 jt + Rp10 jt = Rp125.000.000 (55 + 125 = 180)."
    ]
  },
  {
    "id": "k12-cur-87",
    "conceptKey": "g12:bab2:perbedaan-dampak-prive-vs-beban-gaji-pada-laba",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Perbandingan Dampak Prive vs Beban Operasional",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada bulan Juni, Klinik Fisioterapi \"Gerak\" mencatat dua pengeluaran tunai bernominal identik: (A) Pembayaran gaji terapis Rp10.000.000 dan (B) Penarikan kas oleh pemilik untuk keperluan keluarga (Prive) Rp10.000.000. Perbedaan analitis paling tepat antara kedua transaksi tersebut dalam persamaan akuntansi dan laporan keuangan adalah...",
    "options": [
      "Transaksi (A) menurunkan Laba Bersih dan Ekuitas, sedangkan transaksi (B) menambah Aset Piutang Pemilik sehingga Ekuitas tidak berubah",
      "Baik transaksi (A) maupun transaksi (B) sama-sama dicatat sebagai beban usaha pada Laporan Laba Rugi untuk mengurangi pajak",
      "Transaksi (B) menurunkan Laba Bersih lebih besar daripada transaksi (A) karena tidak menghasilkan pendapatan",
      "Transaksi (A) menambah Liabilitas Utang Gaji, sedangkan transaksi (B) menambah Liabilitas Utang Pemilik",
      "Keduanya sama-sama menurunkan Aset (Kas) dan Ekuitas masing-masing Rp10.000.000, tetapi hanya pembayaran gaji (A) yang menurunkan Laba Bersih di Laporan Laba Rugi sedangkan Prive (B) langsung mengurangi modal pada Laporan Perubahan Ekuitas"
    ],
    "answerIndex": 4,
    "formulaHint": "Beban Gaji: Kas (−), Ekuitas (−) melalui pengurangan Laba Bersih. Prive: Kas (−), Ekuitas (−) langsung di Laporan Perubahan Ekuitas tanpa memengaruhi Laba Bersih.",
    "solution": [
      "Pada persamaan dasar akuntansi, kedua transaksi sama-sama mengurangi Kas Rp10.000.000 dan mengurangi Ekuitas Rp10.000.000.",
      "Namun secara konseptual, Beban Gaji merupakan pengorbanan ekonomi untuk memperoleh pendapatan sehingga mengurangi Laba Bersih di Laporan Laba Rugi.",
      "Sebaliknya, Prive adalah distribusi kekayaan kepada pemilik (bukan beban operasional) sehingga tidak masuk Laporan Laba Rugi melainkan langsung mengurangi modal di Laporan Perubahan Ekuitas."
    ]
  },
  {
    "id": "k12-cur-88",
    "conceptKey": "g12:bab2:komposisi-aset-lancar-tetap-setelah-ekspansi-ruko",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 2: Ekspansi Aset & Pendanaan)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Saldo awal Jasa Percetakan \"Sinar\" terdiri atas Kas Rp40.000.000, Peralatan Rp60.000.000, Utang Usaha Rp20.000.000, dan Modal Rp80.000.000. Kemudian terjadi tiga transaksi beruntun: (1) Memperoleh pinjaman kredit bank Rp100.000.000 yang masuk ke kas, (2) Membeli ruko seharga Rp120.000.000 dengan membayar tunai Rp80.000.000 dan sisanya utang hipotek Rp40.000.000, serta (3) Pemilik menyerahkan mobil operasional senilai Rp90.000.000 sebagai tambahan modal. Komposisi akhir Aset Lancar, Aset Tetap, Total Liabilitas, dan Ekuitas adalah...",
    "options": [
      "Aset Lancar Rp60.000.000; Aset Tetap Rp270.000.000; Total Liabilitas Rp160.000.000; Ekuitas Rp170.000.000",
      "Aset Lancar Rp60.000.000; Aset Tetap Rp180.000.000; Total Liabilitas Rp120.000.000; Ekuitas Rp120.000.000",
      "Aset Lancar Rp140.000.000; Aset Tetap Rp270.000.000; Total Liabilitas Rp160.000.000; Ekuitas Rp250.000.000",
      "Aset Lancar Rp60.000.000; Aset Tetap Rp270.000.000; Total Liabilitas Rp120.000.000; Ekuitas Rp210.000.000",
      "Aset Lancar Rp20.000.000; Aset Tetap Rp270.000.000; Total Liabilitas Rp160.000.000; Ekuitas Rp130.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Hitung mutasi Kas (Aset Lancar), jumlahkan Aset Tetap (Peralatan + Ruko + Mobil), jumlahkan seluruh Utang, dan tambahkan setoran modal mobil ke Ekuitas.",
    "solution": [
      "Aset Lancar (Kas) = Rp40 jt + Rp100 jt (kredit bank) − Rp80 jt (uang muka ruko) = Rp60.000.000.",
      "Aset Tetap = Peralatan Rp60 jt + Ruko Rp120 jt + Mobil Rp90 jt = Rp270.000.000 → Total Aset = Rp60 jt + Rp270 jt = Rp330.000.000.",
      "Total Liabilitas = Utang Usaha Rp20 jt + Utang Bank Rp100 jt + Utang Hipotek Rp40 jt = Rp160.000.000; Ekuitas = Modal Awal Rp80 jt + Setoran Mobil Rp90 jt = Rp170.000.000 (160 + 170 = 330, seimbang)."
    ]
  },
  {
    "id": "k12-cur-89",
    "conceptKey": "g12:bab2:divergensi-laba-bersih-naik-vs-kas-turun",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Analisis Keuangan UMKM - Perbedaan Laba Akrual vs Kas",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut memperlihatkan tren saldo Kas dan Laba Bersih bulanan Jasa Katering Korporasi \"Selera\" selama empat bulan berturut-turut: Laba Bersih terus melonjak dari Rp10 juta ke Rp35 juta, tetapi saldo Kas justru merosot dari Rp40 juta menjadi Rp12 juta. Penjelasan akuntansi berbasis akrual yang paling logis atas paradoks tersebut adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Saldo Kas Akhir Bulan vs Laba Bersih Bulanan (Rp Juta)",
      "caption": "Laba bersih meningkat pesat (10 → 18 → 26 → 35 jt), sementara kas terus menyusut (40 → 32 → 20 → 12 jt).",
      "data": {
        "labels": [
          "Jan (Kas 40)",
          "Feb (Kas 32)",
          "Mar (Kas 20)",
          "Apr (Kas 12)"
        ],
        "values": [
          10,
          18,
          26,
          35
        ],
        "unit": " jt",
        "yLabel": "Laba Bersih (Rp Juta)"
      }
    },
    "options": [
      "Penurunan kas membuktikan perusahaan sedang mengalami kerugian operasional meski angka laba bersih bertanda positif",
      "Sebagian besar pendapatan jasa diakui secara kredit sehingga menumpuk di akun Piutang Usaha yang lambat tertagih, sementara pembelian bahan pangan dan gaji koki harus dibayar tunai",
      "Perusahaan pasti mengalami kesalahan hitung matematika karena secara akuntansi saldo kas akhir harus selalu sama dengan laba bersih",
      "Kenaikan laba bersih otomatis memotong saldo kas perusahaan sebesar nilai laba yang diperoleh setiap bulan",
      "Seluruh tagihan pelanggan pasti dibayar tunai di muka, namun perusahaan lupa mencatat pendapatan tersebut ke dalam ekuitas"
    ],
    "answerIndex": 1,
    "formulaHint": "Basis Akrual: pendapatan diakui saat jasa selesai (bisa berupa Piutang Usaha, belum masuk Kas). Jika penagihan piutang lambat atau belanja aset/prive besar, Kas bisa menyusut meski Laba tinggi.",
    "solution": [
      "Dalam akuntansi berbasis akrual, pendapatan diakui saat jasa katering diserahkan kepada klien korporasi walaupun pembayaran baru jatuh tempo 60–90 hari kemudian (tercatat sebagai Piutang Usaha).",
      "Sementara itu, operasional katering menuntut pengeluaran kas segera untuk bahan baku segar, gas, transportasi, dan upah karyawan (atau pembelian peralatan/penarikan prive).",
      "Akibatnya perusahaan tampak sangat menguntungkan secara laba, tetapi menghadapi risiko krisis likuiditas (kekeringan kas) bila manajemen penagihan piutang tidak diperketat."
    ]
  },
  {
    "id": "k12-cur-90",
    "conceptKey": "g12:bab2:pengaruh-pemakaian-perlengkapan-dan-penyusutan-pada-pda",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Transaksi Internal Non-Kas pada Persamaan Akuntansi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 31 Desember, hasil pemeriksaan fisik menunjukkan saldo Perlengkapan awal Rp6.500.000 kini hanya tersisa Rp2.300.000 di lemari penyimpanan, dan peralatan kantor mengalami penyusutan periode berjalan sebesar Rp1.800.000. Pengaruh kedua penyesuaian internal non-kas tersebut terhadap unsur-unsur Persamaan Dasar Akuntansi adalah...",
    "options": [
      "Total Aset turun Rp4.200.000, Liabilitas naik Rp1.800.000 (Utang Penyusutan), dan Ekuitas turun Rp6.000.000",
      "Total Aset tidak berubah karena perlengkapan dan penyusutan hanya berpindah antar-pos di dalam sisi aset saja",
      "Total Aset turun Rp6.000.000 (Perlengkapan −Rp4.200.000 dan Akumulasi Penyusutan +Rp1.800.000 yang mengurangi nilai buku peralatan) dan Ekuitas turun Rp6.000.000 (Beban Perlengkapan & Beban Penyusutan); Kas dan Liabilitas tidak berubah",
      "Kas turun Rp6.000.000 dan Ekuitas turun Rp6.000.000 karena perusahaan harus membayar biaya pemakaian dan penyusutan secara tunai",
      "Total Aset turun Rp4.100.000 (sisa perlengkapan Rp2.300.000 ditambah penyusutan Rp1.800.000) dan Ekuitas turun Rp4.100.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Perlengkapan terpakai = Saldo Awal − Saldo Akhir (6,5 jt − 2,3 jt = 4,2 jt). Akumulasi Penyusutan adalah akun kontra-aset (mengurangi total aset). Keduanya transaksi non-kas yang mengurangi Ekuitas lewat beban.",
    "solution": [
      "Nilai perlengkapan yang benar-benar terpakai = Rp6.500.000 − Rp2.300.000 = Rp4.200.000, sehingga aset Perlengkapan berkurang Rp4.200.000 dan Ekuitas berkurang Rp4.200.000 (Beban Perlengkapan).",
      "Penyusutan peralatan Rp1.800.000 menambah akun kontra-aset Akumulasi Penyusutan Rp1.800.000 (menurunkan nilai buku total aset Rp1.800.000) dan mengurangi Ekuitas Rp1.800.000 (Beban Penyusutan).",
      "Total penurunan Aset = Rp4.200.000 + Rp1.800.000 = Rp6.000.000, diimbangi penurunan Ekuitas Rp6.000.000 tanpa melibatkan keluarnya Kas ataupun timbulnya Liabilitas."
    ]
  },
  {
    "id": "k12-cur-91",
    "conceptKey": "g12:bab2:alokasi-kontrak-pendapatan-diterima-di-muka-akhir-tahun",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 2: Pendapatan Diterima di Muka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 November, Lembaga Konsultansi Pajak \"Tepat\" menandatangani kontrak pendampingan selama 6 bulan (November hingga April tahun depan) senilai Rp36.000.000 dan klien langsung mentransfer seluruh dana Rp36.000.000 di awal. Pada tanggal tutup buku 31 Desember, posisi paling tepat atas kontrak tersebut dalam Persamaan Dasar Akuntansi adalah...",
    "options": [
      "Kas bertambah Rp36.000.000 dan seluruh Rp36.000.000 tetap menjadi Liabilitas hingga seluruh 6 bulan kontrak selesai penuh pada April tahun depan",
      "Kas bertambah Rp12.000.000, Piutang Usaha bertambah Rp24.000.000, dan Ekuitas bertambah Rp36.000.000",
      "Kas bertambah Rp36.000.000, Liabilitas bertambah Rp12.000.000, dan Ekuitas bertambah Rp24.000.000",
      "Kas bertambah Rp36.000.000, diimbangi pengakuan Pendapatan Jasa (+Ekuitas) sebesar Rp12.000.000 untuk jasa 2 bulan yang telah terlaksana dan Pendapatan Diterima di Muka (+Liabilitas) sebesar Rp24.000.000 untuk sisa 4 bulan",
      "Kas bertambah Rp36.000.000 dan seluruh Rp36.000.000 diakui langsung sebagai Ekuitas (Pendapatan Jasa) karena uang sudah masuk penuh di rekening"
    ],
    "answerIndex": 3,
    "formulaHint": "Tarif jasa per bulan = Rp36.000.000 ÷ 6 = Rp6.000.000/bulan. 1 Nov–31 Des = 2 bulan sudah menjadi hak (Pendapatan/+Ekuitas), sisa 4 bulan = kewajiban jasa (Liabilitas).",
    "solution": [
      "Nilai kontrak bulanan = Rp36.000.000 ÷ 6 bulan = Rp6.000.000 per bulan.",
      "Hingga 31 Desember, jasa telah diberikan selama 2 bulan (November dan Desember), sehingga hak pendapatan yang sah diakui ke Ekuitas = 2 × Rp6.000.000 = Rp12.000.000.",
      "Sisa 4 bulan (Januari–April) senilai 4 × Rp6.000.000 = Rp24.000.000 masih merupakan kewajiban pelaksanaan jasa kepada klien (Liabilitas Pendapatan Diterima di Muka). Total: Aset (+36 jt) = Liabilitas (+24 jt) + Ekuitas (+12 jt)."
    ]
  },
  {
    "id": "k12-cur-92",
    "conceptKey": "g12:bab2:tukar-tambah-peralatan-tanpa-laba-rugi-pda",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Transaksi Pertukaran Aset Tetap",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah studio fotografi membeli kamera sinema baru seharga Rp30.000.000 dengan skema tukar tambah: menyerahkan kamera lama yang memiliki nilai buku Rp8.000.000 (dihargai sama persis Rp8.000.000 oleh toko), membayar uang tunai Rp12.000.000, dan sisanya dicicil secara kredit kepada toko. Perubahan neto Total Aset, Total Liabilitas, dan Ekuitas akibat transaksi tersebut adalah...",
    "options": [
      "Total Aset naik Rp30.000.000, Liabilitas naik Rp10.000.000, dan Ekuitas naik Rp20.000.000",
      "Total Aset naik neto Rp18.000.000, Liabilitas naik Rp10.000.000, dan Ekuitas naik Rp8.000.000",
      "Total Aset turun Rp20.000.000, Liabilitas turun Rp10.000.000, dan Ekuitas turun Rp10.000.000",
      "Total Aset tidak berubah (Rp0), Liabilitas naik Rp10.000.000, dan Ekuitas turun Rp10.000.000",
      "Total Aset naik neto Rp10.000.000 (+Rp30 juta kamera baru, −Rp8 juta kamera lama, −Rp12 juta kas), Liabilitas naik Rp10.000.000, dan Ekuitas tidak berubah (Rp0)"
    ],
    "answerIndex": 4,
    "formulaHint": "Utang yang timbul = Harga Baru − Nilai Tukar Aset Lama − Kas Dibayar. Hitung selisih neto seluruh aset masuk dan aset keluar.",
    "solution": [
      "Sisa yang dicicil secara kredit (Utang Usaha) = Rp30.000.000 − Rp8.000.000 − Rp12.000.000 = Rp10.000.000.",
      "Di sisi Aset: Peralatan baru (+Rp30.000.000), pelepasan nilai buku peralatan lama (−Rp8.000.000), dan pembayaran Kas (−Rp12.000.000) → kenaikan neto Total Aset = +Rp10.000.000.",
      "Karena harga tukar sama persis dengan nilai buku kamera lama (Rp8.000.000), tidak timbul laba maupun rugi pelepasan aset sehingga Ekuitas tetap Rp0. Persamaan seimbang: ΔAset (+10 jt) = ΔLiabilitas (+10 jt) + ΔEkuitas (0)."
    ]
  },
  {
    "id": "k12-cur-93",
    "conceptKey": "g12:bab2:keputusan-struktur-pendanaan-ekspansi-armada-der",
    "grade": 12,
    "chapter": "Bab 2: Persamaan Dasar Akuntansi & Analisis Transaksi",
    "subchapter_code": "12.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Sintesis Keputusan Pendanaan Ekspansi Usaha",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Jasa Logistik \"Kilat\" saat ini memiliki Aset Rp600 juta, Liabilitas Rp400 juta, dan Ekuitas Rp200 juta (DER = 2,0×). Untuk membeli armada baru Rp500 juta, manajemen membandingkan dua skenario pada diagram alur berikut: Skenario A (100% kredit bank bunga 12%/tahun) vs Skenario B (50% setoran modal sekutu baru Rp250 juta + 50% kredit bank bunga 10%/tahun). Rekomendasi pendanaan paling sehat beserta dasar perhitungan rasio utang terhadap ekuitas (DER) dan beban bunganya adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Evaluasi Dua Opsi Pendanaan Ekspansi Armada Rp500 Juta",
      "caption": "Posisi awal: Aset Rp600 juta = Utang Rp400 juta + Ekuitas Rp200 juta.",
      "data": {
        "steps": [
          "Kebutuhan Armada Rp500 Jt",
          "Opsi A: 100% Utang (12%)",
          "Opsi B: 50% Modal + 50% Utang (10%)",
          "Bandingkan DER & Beban Bunga"
        ]
      }
    },
    "options": [
      "Memilih Skenario B karena DER justru membaik turun dari 2,0× menjadi 1,44× (Rp650 jt ÷ Rp450 jt) dengan tambahan bunga hanya Rp25 juta/tahun, sedangkan Skenario A melonjakkan DER ke 4,5× (Rp900 jt ÷ Rp200 jt) dan beban bunga Rp60 juta/tahun",
      "Memilih Skenario A karena menambah utang Rp500 juta tidak akan mengubah DER perusahaan selama aset ikut bertambah Rp500 juta",
      "Memilih Skenario A karena bunga 12% atas Rp500 juta (Rp60 juta) lebih kecil dibandingkan 10% atas Rp250 juta",
      "Memilih Skenario B hanya karena setoran modal sekutu Rp250 juta langsung dicatat sebagai pendapatan operasional tahun berjalan",
      "Kedua skenario menghasilkan DER identik sebesar 2,0× sehingga keputusan pendanaan tidak berdampak pada risiko keuangan"
    ],
    "answerIndex": 0,
    "formulaHint": "DER = Total Liabilitas ÷ Total Ekuitas. Hitung posisi baru Liabilitas, Ekuitas, dan tambahan bunga tahunan pada Skenario A vs Skenario B.",
    "solution": [
      "Pada Skenario A: Liabilitas menjadi Rp400 jt + Rp500 jt = Rp900 jt, Ekuitas tetap Rp200 jt → DER melonjak ke 900 ÷ 200 = 4,5× dan tambahan bunga = 12% × Rp500 jt = Rp60 juta/tahun.",
      "Pada Skenario B: Liabilitas menjadi Rp400 jt + Rp250 jt = Rp650 jt, Ekuitas menjadi Rp200 jt + Rp250 jt = Rp450 jt → DER membaik turun ke 650 ÷ 450 = 1,44× dan tambahan bunga hanya 10% × Rp250 jt = Rp25 juta/tahun.",
      "Dengan demikian, Skenario B jauh lebih aman dari risiko gagal bayar dan menyisakan ruang laba bersih lebih kuat bagi pengembangan usaha."
    ]
  },
  {
    "id": "k12-cur-94",
    "conceptKey": "g12:bab3:mekanisme-saldo-normal-akun-kontra-dan-prive",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Mekanisme Debit-Kredit)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang siswa pemula menyusun neraca saldo perusahaan jasa dan menempatkan Akumulasi Penyusutan Peralatan di kolom Debit karena termasuk kelompok aset, serta menempatkan Prive di kolom Kredit karena termasuk kelompok ekuitas. Analisis mekanisme debit-kredit yang paling tepat untuk meluruskan kedua kekeliruan tersebut adalah...",
    "options": [
      "Penempatan kolom Debit atau Kredit pada kedua akun tersebut bebas dipilih manajemen asalkan total akhir neraca saldo sama",
      "Akumulasi Penyusutan adalah akun kontra-aset yang mengurangi nilai aset tetap sehingga bersaldo normal Kredit, sedangkan Prive adalah akun kontra-ekuitas yang mengurangi modal sehingga bersaldo normal Debit",
      "Akumulasi Penyusutan memang bersaldo normal Debit, sedangkan Prive harus bersaldo nol sebelum penyusunan neraca saldo",
      "Keduanya bersaldo normal Debit karena sama-sama merupakan pengeluaran biaya perusahaan selama satu periode",
      "Keduanya bersaldo normal Kredit karena sama-sama disajikan pada sisi kanan laporan posisi keuangan (neraca)"
    ],
    "answerIndex": 1,
    "formulaHint": "Akun kontra memiliki saldo normal BERLAWANAN dengan akun induknya: Aset (D) → Akumulasi Penyusutan (K); Ekuitas/Modal (K) → Prive (D).",
    "solution": [
      "Akumulasi Penyusutan Peralatan merupakan akun kontra-aset (contra-asset) yang berfungsi mengurangi nilai tercatat peralatan menuju nilai bukunya, sehingga saldo normalnya berlawanan dengan aset, yaitu di sisi Kredit.",
      "Prive merupakan akun kontra-ekuitas (contra-equity) yang mengurangi hak modal pemilik, sehingga saldo normalnya berlawanan dengan Modal, yaitu di sisi Debit.",
      "Kesalahan menempatkan akun kontra pada sisi yang sama dengan akun induknya akan menyebabkan neraca saldo timpang sebesar dua kali nilai akun tersebut."
    ]
  },
  {
    "id": "k12-cur-95",
    "conceptKey": "g12:bab3:audit-neraca-saldo-timpang-salah-kolom-saldo-kredit",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Pelacakan Selisih Neraca Saldo",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Neraca Saldo Jasa Laundry \"Bersih\" pada tabel berikut tidak seimbang: Total Debit Rp184.500.000 sedangkan Total Kredit Rp172.500.000 (selisih Rp12.000.000). Setelah ditelusuri, seluruh buku besar sudah benar, tetapi saat menyusun daftar Neraca Saldo, akun Pendapatan Komisi yang bersaldo Kredit Rp6.000.000 keliru dimasukkan ke kolom Debit. Dampak kesalahan tersebut dan total keseimbangan Neraca Saldo yang benar setelah koreksi adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Neraca Saldo Sebelum Koreksi — Jasa Laundry \"Bersih\"",
      "caption": "Selisih Rp12.000.000 habis dibagi 2 (= Rp6.000.000), indikasi kuat salah penempatan kolom.",
      "headers": [
        "Keterangan Neraca Saldo",
        "Sisi Debit",
        "Sisi Kredit"
      ],
      "rows": [
        [
          "Total Saldo Sebelum Koreksi",
          "Rp184.500.000",
          "Rp172.500.000"
        ],
        [
          "Selisih Awal (Debit − Kredit)",
          "Rp12.000.000",
          "—"
        ]
      ]
    },
    "options": [
      "Kesalahan pemindahan saldo Rp6.000.000 hanya menciptakan selisih Rp6.000.000, sehingga masih ada kesalahan lain sebesar Rp6.000.000",
      "Setelah dikoreksi, Pendapatan Komisi harus dihapus sehingga kedua sisi seimbang pada Rp172.500.000",
      "Salah kolom sebesar Rp6.000.000 menciptakan selisih 2× (Rp12.000.000) karena Debit kelebihan Rp6.000.000 sekaligus Kredit kekurangan Rp6.000.000; setelah dipindahkan ke kolom Kredit, kedua sisi seimbang pada Rp178.500.000",
      "Koreksi cukup menambah sisi Kredit Rp12.000.000 tanpa mengubah sisi Debit sehingga kedua sisi seimbang pada Rp184.500.000",
      "Koreksi cukup mengurangi sisi Debit Rp12.000.000 tanpa mengubah sisi Kredit sehingga kedua sisi seimbang pada Rp172.500.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Menempatkan saldo Kredit senilai X ke kolom Debit menyebabkan ketimpangan 2X. Setelah dipindah ke kolom Kredit: Total Debit baru = Debit Awal − X; Total Kredit baru = Kredit Awal + X.",
    "solution": [
      "Karena akun Pendapatan Komisi bersaldo Kredit Rp6.000.000 salah ditempatkan di kolom Debit, sisi Debit menjadi kelebihan Rp6.000.000 sekaligus sisi Kredit kehilangan Rp6.000.000, sehingga menimbulkan selisih sebesar 2 × Rp6.000.000 = Rp12.000.000.",
      "Ketika saldo Rp6.000.000 dikeluarkan dari kolom Debit dan dipindahkan ke kolom Kredit, Total Debit turun menjadi Rp184.500.000 − Rp6.000.000 = Rp178.500.000.",
      "Pada saat bersamaan, Total Kredit naik menjadi Rp172.500.000 + Rp6.000.000 = Rp178.500.000 sehingga Neraca Saldo kembali tepat seimbang."
    ]
  },
  {
    "id": "k12-cur-96",
    "conceptKey": "g12:bab3:deteksi-transposition-error-habis-dibagi-sembilan",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Teknik Audit Deteksi Transposition & Slide Error",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat menyusun neraca saldo perusahaan jasa bengkel, jumlah kolom Kredit lebih besar Rp27.000.000 dibandingkan jumlah kolom Debit. Auditor memeriksa bahwa selisih Rp27.000.000 habis dibagi 9. Transaksi pembelian peralatan secara kredit senilai Rp47.000.000 yang paling mungkin menjadi penyebab tunggal selisih tersebut (transposition error) adalah...",
    "options": [
      "Akun Peralatan diposting di Debit Rp4.700.000 dan Utang Usaha diposting di Kredit Rp4.700.000",
      "Akun Peralatan diposting di Debit Rp74.000.000 dan Utang Usaha diposting di Kredit Rp47.000.000",
      "Akun Peralatan diposting di Kredit Rp47.000.000 dan Utang Usaha diposting di Kredit Rp47.000.000",
      "Akun Peralatan diposting benar di Debit Rp47.000.000, tetapi akun Utang Usaha keliru diposting di Kredit sebesar Rp74.000.000 (angka 4 dan 7 tertukar)",
      "Baik akun Peralatan maupun Utang Usaha sama-sama lupa diposting ke buku besar"
    ],
    "answerIndex": 3,
    "formulaHint": "Transposition error (tertukar urutan dua digit angka bersebelahan) selalu menghasilkan selisih yang habis dibagi 9 (74 − 47 = 27). Cek arah sisi mana yang lebih besar!",
    "solution": [
      "Ciri khas transposition error (tertukarnya posisi digit angka, misalnya 47 ditulis 74) adalah selisihnya selalu merupakan kelipatan 9: Rp74.000.000 − Rp47.000.000 = Rp27.000.000 (habis dibagi 9).",
      "Karena kolom Kredit yang lebih besar Rp27.000.000 dibanding kolom Debit, berarti angka lebih besar (Rp74.000.000) tercatat di sisi Kredit (Utang Usaha), sedangkan sisi Debit (Peralatan) tercatat benar Rp47.000.000.",
      "Jika yang tertukar justru di Debit (Rp74 jt vs Rp47 jt di Kredit), maka kolom Debit yang akan lebih besar Rp27.000.000."
    ]
  },
  {
    "id": "k12-cur-97",
    "conceptKey": "g12:bab3:jurnal-majemuk-pendapatan-kas-piutang-uang-muka",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Jurnal Umum Majemuk)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Firma Konsultan Hukum \"Adil\" menyelesaikan kontrak penyusunan dokumen hukum senilai Rp25.000.000 untuk PT Maju. Sebelumnya klien telah menitipkan uang muka jasa Rp3.000.000 (saat itu dicatat sebagai Pendapatan Diterima di Muka). Saat pekerjaan tuntas hari ini, klien mentransfer tunai Rp10.000.000 dan sisanya akan dilunasi 30 hari lagi. Pencatatan jurnal umum majemuk yang paling tepat adalah...",
    "options": [
      "Debit Kas Rp13.000.000, Debit Piutang Usaha Rp12.000.000; Kredit Pendapatan Jasa Rp25.000.000",
      "Debit Kas Rp10.000.000, Debit Piutang Usaha Rp15.000.000; Kredit Pendapatan Jasa Rp22.000.000, Kredit Pendapatan Diterima di Muka Rp3.000.000",
      "Debit Kas Rp10.000.000, Debit Piutang Usaha Rp12.000.000; Kredit Pendapatan Jasa Rp22.000.000",
      "Debit Pendapatan Jasa Rp25.000.000; Kredit Kas Rp10.000.000, Kredit Piutang Usaha Rp12.000.000, Kredit Utang Usaha Rp3.000.000",
      "Debit Kas Rp10.000.000, Debit Piutang Usaha Rp12.000.000, Debit Pendapatan Diterima di Muka Rp3.000.000; Kredit Pendapatan Jasa Rp25.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Total Pendapatan Jasa yang diakui = Rp25.000.000 (Kredit). Sisa piutang = 25 jt − 3 jt (uang muka) − 10 jt (kas hari ini) = Rp12.000.000. Liabilitas uang muka dihapus di sisi Debit.",
    "solution": [
      "Karena seluruh pekerjaan Rp25.000.000 telah selesai, Pendapatan Jasa diakui penuh di sisi Kredit sebesar Rp25.000.000.",
      "Kewajiban uang muka (Pendapatan Diterima di Muka) Rp3.000.000 telah terlunasi dengan jasa sehingga berkurang di sisi Debit Rp3.000.000; penerimaan transfer menambah Kas di Debit Rp10.000.000.",
      "Sisa hak tagih (Piutang Usaha) = Rp25.000.000 − Rp3.000.000 − Rp10.000.000 = Rp12.000.000 dicatat di sisi Debit. Uji keseimbangan: Total Debit (10 + 12 + 3 = 25 jt) = Total Kredit (25 jt)."
    ]
  },
  {
    "id": "k12-cur-98",
    "conceptKey": "g12:bab3:posting-buku-besar-empat-kolom-piutang-usaha",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Posting Buku Besar Empat Kolom",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 Oktober, akun Piutang Usaha (kode 112) milik Agensi Digital \"Pixel\" memiliki saldo awal Debit Rp14.000.000. Selama Oktober tercatat empat transaksi terkait piutang sebagaimana tabel berikut. Apabila seluruh transaksi diposting ke Buku Besar 4 Kolom, urutan saldo berjalan pada tanggal 14 Oktober dan saldo akhir 29 Oktober yang benar adalah...",
    "media": {
      "type": "table",
      "title": "Mutasi Transaksi Piutang Usaha — Agensi Digital \"Pixel\" (Oktober)",
      "caption": "Saldo normal Piutang Usaha di sisi Debit: tagihan baru menambah Debit, pelunasan mengurangi lewat Kredit.",
      "headers": [
        "Tanggal",
        "Uraian Transaksi",
        "Nominal"
      ],
      "rows": [
        [
          "6 Okt",
          "Mengirim faktur tagihan jasa kampanye digital secara kredit",
          "Rp18.500.000"
        ],
        [
          "14 Okt",
          "Menerima transfer pelunasan piutang dari klien korporasi",
          "Rp11.000.000"
        ],
        [
          "22 Okt",
          "Menyelesaikan proyek pembuatan situs web secara kredit",
          "Rp9.500.000"
        ],
        [
          "29 Okt",
          "Menerima pelunasan sebagian tagihan dari klien",
          "Rp15.000.000"
        ]
      ]
    },
    "options": [
      "Saldo 14 Oktober: Debit Rp21.500.000; Saldo akhir 29 Oktober: Debit Rp16.000.000",
      "Saldo 14 Oktober: Debit Rp43.500.000; Saldo akhir 29 Oktober: Debit Rp38.000.000",
      "Saldo 14 Oktober: Debit Rp21.500.000; Saldo akhir 29 Oktober: Debit Rp31.000.000",
      "Saldo 14 Oktober: Debit Rp7.500.000; Saldo akhir 29 Oktober: Debit Rp2.000.000",
      "Saldo 14 Oktober: Kredit Rp21.500.000; Saldo akhir 29 Oktober: Kredit Rp16.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Saldo Piutang berjalan = Saldo Sebelumnya + Debit (tagihan baru) − Kredit (pelunasan diterima).",
    "solution": [
      "1 Okt saldo awal = Debit Rp14.000.000. Setelah 6 Okt (+Debit Rp18.500.000) → saldo menjadi Debit Rp32.500.000.",
      "Pada 14 Okt (Kredit Rp11.000.000) → saldo turun menjadi Rp32.500.000 − Rp11.000.000 = Debit Rp21.500.000.",
      "Pada 22 Okt (+Debit Rp9.500.000) → Debit Rp31.000.000; pada 29 Okt (Kredit Rp15.000.000) → saldo akhir = Rp31.000.000 − Rp15.000.000 = Debit Rp16.000.000."
    ]
  },
  {
    "id": "k12-cur-99",
    "conceptKey": "g12:bab3:kesalahan-yang-tetap-membuat-neraca-saldo-seimbang",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Batasan Fungsi Neraca Saldo",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Meskipun kolom Debit dan Kredit Neraca Saldo menunjukkan angka yang sama persis, laporan keuangan belum tentu bebas dari kesalahan. Cermati empat kekeliruan pencatatan berikut: (1) Faktur pendapatan jasa kredit Rp8.000.000 terlewat tidak dijurnal sama sekali, (2) Pembelian peralatan kantor tunai Rp15.000.000 keliru didebit ke akun Beban Pemeliharaan, (3) Pembayaran gaji Rp5.000.000 dijurnal dan diposting dua kali, dan (4) Pembayaran utang usaha Rp4.000.000 didebit ke Utang Usaha Rp4.000.000 tetapi dikredit ke Kas hanya Rp400.000. Kekeliruan yang TIDAK terdeteksi oleh ketidakseimbangan Neraca Saldo adalah...",
    "options": [
      "(2) dan (4) saja",
      "(1), (2), dan (3)",
      "(1), (2), dan (4)",
      "(1), (3), dan (4)",
      "(2), (3), dan (4)"
    ],
    "answerIndex": 1,
    "formulaHint": "Neraca saldo tetap seimbang bila setiap kesalahan tetap menjaga ΔDebit = ΔKredit (omission/lupa catat, error of principle/salah akun sesisi, duplikasi jurnal penuh).",
    "solution": [
      "(1) Transaksi yang tidak dijurnal sama sekali (error of omission) tidak mengubah Debit maupun Kredit sehingga saldo tetap seimbang.",
      "(2) Salah memilih akun sesisi Debit (Beban Pemeliharaan menggantikan Peralatan, error of principle) tetap menjaga total Debit sama dengan total Kredit meski merusak laba dan aset.",
      "(3) Pencatatan ganda (duplication) menambah Debit dan Kredit sama besar sehingga tetap seimbang. Hanya (4) yang membuat Debit lebih besar Rp3.600.000 daripada Kredit (slide error) sehingga langsung terdeteksi timpang."
    ]
  },
  {
    "id": "k12-cur-100",
    "conceptKey": "g12:bab3:jurnal-koreksi-salah-akun-pelunasan-utang-ke-beban",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Jurnal Koreksi)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 18 Juli, staf akuntansi membayarkan utang usaha kepada pemasok sebesar Rp9.000.000 via transfer bank, tetapi secara keliru menjurnal: Debit Beban Listrik & Air Rp9.000.000 dan Kredit Kas Rp9.000.000. Jurnal tersebut telah diposting ke buku besar. Jurnal koreksi (correcting entry) yang paling ringkas dan tepat tanpa mengubah mutasi Kas adalah...",
    "options": [
      "Debit Kas Rp9.000.000; Kredit Beban Listrik & Air Rp9.000.000",
      "Debit Utang Usaha Rp18.000.000; Kredit Beban Listrik & Air Rp18.000.000",
      "Debit Utang Usaha Rp9.000.000; Kredit Beban Listrik & Air Rp9.000.000",
      "Debit Beban Listrik & Air Rp9.000.000; Kredit Utang Usaha Rp9.000.000",
      "Debit Utang Usaha Rp9.000.000; Kredit Kas Rp9.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Bandingkan Jurnal Seharusnya (D Utang Usaha / K Kas) dengan Jurnal Salah (D Beban Listrik / K Kas). Akun Kas sudah benar di Kredit, jadi cukup balik akun salah dan catat akun yang benar.",
    "solution": [
      "Jurnal yang seharusnya dicatat: Debit Utang Usaha Rp9.000.000 dan Kredit Kas Rp9.000.000. Jurnal salah yang telanjur diposting: Debit Beban Listrik & Air Rp9.000.000 dan Kredit Kas Rp9.000.000.",
      "Karena pengurangan Kas di sisi Kredit Rp9.000.000 sudah benar, akun Kas tidak perlu disentuh lagi.",
      "Jurnal koreksi langsung cukup membatalkan Beban Listrik & Air di sisi Kredit Rp9.000.000 dan mencatat pengurangan Utang Usaha yang seharusnya di sisi Debit Rp9.000.000."
    ]
  },
  {
    "id": "k12-cur-101",
    "conceptKey": "g12:bab3:analisis-grafik-neraca-saldo-nilai-buku-dan-likuiditas",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Analisis Neraca Saldo - Evaluasi Aset Lancar & Nilai Buku",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut menyajikan sebagian saldo akun Neraca Saldo seimbang Biro Arsitek \"Rupa\" (Total Debit = Total Kredit = Rp230 juta; akun lainnya: Modal Rp110 juta, Pendapatan Jasa Rp80 juta, Beban Operasional Rp50 juta). Berdasarkan data neraca saldo tersebut, besar Nilai Buku Aset Tetap bersih dan Rasio Lancar (Aset Lancar ÷ Liabilitas Lancar) perusahaan adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Saldo Akun Aset, Kontra-Aset & Utang — Biro Arsitek \"Rupa\" (Rp Juta)",
      "caption": "Aset Lancar: Kas, Piutang, Perlengkapan; Aset Tetap: Peralatan dikurangi Akum. Penyusutan.",
      "data": {
        "labels": [
          "Kas",
          "Piutang",
          "Perlengk.",
          "Peralatan",
          "Akum. Peny.",
          "Utang Usaha"
        ],
        "values": [
          45,
          35,
          10,
          90,
          15,
          25
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Nilai Buku Aset Tetap Rp105.000.000 dan Rasio Lancar 3,60×",
      "Nilai Buku Aset Tetap Rp75.000.000 dan Rasio Lancar 1,80×",
      "Nilai Buku Aset Tetap Rp65.000.000 dan Rasio Lancar 4,00×",
      "Nilai Buku Aset Tetap Rp75.000.000 dan Rasio Lancar 3,60×",
      "Nilai Buku Aset Tetap Rp90.000.000 dan Rasio Lancar 3,20×"
    ],
    "answerIndex": 3,
    "formulaHint": "Nilai Buku Aset Tetap = Harga Perolehan Peralatan − Akumulasi Penyusutan. Aset Lancar = Kas + Piutang + Perlengkapan. Rasio Lancar = Aset Lancar ÷ Utang Lancar.",
    "solution": [
      "Nilai Buku Aset Tetap = Peralatan Rp90.000.000 − Akumulasi Penyusutan Rp15.000.000 = Rp75.000.000.",
      "Total Aset Lancar = Kas Rp45.000.000 + Piutang Usaha Rp35.000.000 + Perlengkapan Rp10.000.000 = Rp90.000.000.",
      "Rasio Lancar = Rp90.000.000 ÷ Utang Usaha Rp25.000.000 = 3,60× (menunjukkan kemampuan sangat kuat melunasi kewajiban jangka pendek)."
    ]
  },
  {
    "id": "k12-cur-102",
    "conceptKey": "g12:bab3:audit-trail-kolom-referensi-jurnal-dan-buku-besar",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Tata Kelola Jejak Audit Kolom Referensi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang akuntan baru langsung mengisi seluruh kolom Referensi (Ref) dengan nomor akun pada lembar Jurnal Umum sebelum sempat memindahkan satu pun transaksi ke Buku Besar. Ketika terjadi pemadaman listrik di tengah pekerjaan, ia kebingungan melacak transaksi mana yang sudah dan belum diposting. Evaluasi prosedur kolom Referensi yang benar sesuai praktik akuntansi adalah...",
    "options": [
      "Kolom Ref Jurnal Umum memang wajib diisi sebelum posting agar staf menghafal daftar kode akun perusahaan",
      "Kolom Ref Buku Besar diisi nomor faktur pelanggan, sedangkan kolom Ref Jurnal Umum selalu dibiarkan kosong sampai tutup buku",
      "Kolom Ref tidak memiliki fungsi pengendalian apa pun sehingga boleh diisi tanda centang sembarang di akhir bulan",
      "Nomor akun hanya ditulis di kolom Ref Jurnal Umum apabila transaksi melibatkan pembayaran tunai di atas Rp10 juta",
      "Kode nomor akun (misalnya 111) baru boleh ditulis pada kolom Ref Jurnal Umum TEPAT SETELAH nominal diposting ke Buku Besar, dan kode halaman jurnal (misalnya JU-02) ditulis di kolom Ref Buku Besar sebagai jejak audit (audit trail) sekaligus pencegah posting ganda atau terlewat"
    ],
    "answerIndex": 4,
    "formulaHint": "Cross-referencing (Audit Trail): Jurnal Umum (Ref = Nomor Akun, diisi sesudah posting) ↔ Buku Besar (Ref = Halaman Jurnal, mis. JU-01).",
    "solution": [
      "Pengisian kolom Ref secara bertahap tepat setelah setiap baris diposting berfungsi sebagai penanda status posting sehingga bila pekerjaan terhenti, staf langsung tahu titik lanjutan tanpa risiko posting ganda atau terlewat.",
      "Kombinasi nomor akun di Jurnal Umum dan nomor halaman jurnal (misalnya JU-02) di Buku Besar membentuk sistem referensi silang (cross-referencing) untuk melacak asal transaksi saat pemeriksaan audit.",
      "Mengisi kolom Ref sebelum posting menghilangkan fungsi pengendalian tersebut dan memperbesar peluang ketimpangan neraca saldo."
    ]
  },
  {
    "id": "k12-cur-103",
    "conceptKey": "g12:bab3:pelunasan-pokok-dan-bunga-pinjaman-bank-dampak-kesalahan",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Jurnal Pelunasan Pinjaman & Bunga)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Jasa Pengiriman \"Laju\" melunasi angsuran pinjaman bank sebesar Rp21.600.000 melalui transfer kas, yang terdiri atas cicilan pokok pinjaman Rp20.000.000 dan beban bunga bulan berjalan Rp1.600.000. Jika staf keliru mencatat seluruh Rp21.600.000 sebagai pengurang Utang Bank (Debit Utang Bank Rp21.600.000 / Kredit Kas Rp21.600.000), jurnal yang seharusnya dan dampak kesalahan terhadap laporan keuangan adalah...",
    "options": [
      "Seharusnya Debit Utang Bank Rp20.000.000, Debit Beban Bunga Rp1.600.000, Kredit Kas Rp21.600.000; kesalahan tersebut membuat Utang Bank terlalu rendah Rp1.600.000 dan Laba Bersih terlalu tinggi Rp1.600.000",
      "Seharusnya Debit Beban Bunga Rp21.600.000, Kredit Kas Rp21.600.000; kesalahan membuat Laba Bersih terlalu rendah Rp20.000.000",
      "Seharusnya Debit Utang Bank Rp20.000.000, Kredit Beban Bunga Rp1.600.000, Kredit Kas Rp18.400.000; kesalahan tidak berdampak pada Laba Bersih",
      "Kesalahan tersebut hanya membuat saldo Kas terlalu rendah Rp1.600.000 tanpa mengubah Utang Bank maupun Laba Bersih",
      "Kesalahan tersebut membuat Utang Bank terlalu tinggi Rp1.600.000 dan Laba Bersih terlalu rendah Rp1.600.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Pisahkan pelunasan pokok (Debit Utang Bank) dari biaya jasa pinjaman (Debit Beban Bunga). Jika bunga masuk Utang Bank, Beban Bunga hilang (Laba naik) dan Utang Bank terpotong berlebihan.",
    "solution": [
      "Jurnal yang benar memisahkan pengurangan kewajiban pokok dan pengakuan biaya pembiayaan: Debit Utang Bank Rp20.000.000, Debit Beban Bunga Rp1.600.000, dan Kredit Kas Rp21.600.000.",
      "Apabila seluruh Rp21.600.000 didebit ke Utang Bank, maka Utang Bank terkurangi Rp1.600.000 lebih banyak dari semestinya (Liabilitas understated Rp1.600.000).",
      "Di sisi lain, Beban Bunga Rp1.600.000 tidak tercatat sehingga total beban terlalu rendah dan Laba Bersih serta Ekuitas menjadi overstated Rp1.600.000."
    ]
  },
  {
    "id": "k12-cur-104",
    "conceptKey": "g12:bab3:diagnosis-saldo-abnormal-kredit-pada-akun-piutang",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Soal Kompetisi Akuntansi — Analisis Saldo Abnormal Buku Besar",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Saat menyusun Neraca Saldo bulanan, akuntan mendapati akun Piutang Usaha pelanggan PT Bintang menunjukkan saldo abnormal di sisi Kredit sebesar Rp2.500.000. Setelah ditelusuri, PT Bintang memang sudah melunasi seluruh tagihannya dan tidak sengaja mentransfer kelebihan bayar Rp2.500.000 yang belum dikembalikan perusahaan. Evaluasi penyebab serta perlakuan pelaporan paling tepat untuk saldo Kredit Rp2.500.000 tersebut adalah...",
    "options": [
      "Saldo abnormal Kredit pada Piutang Usaha selalu membuktikan bahwa jurnal umum tidak seimbang dan harus diulang dari awal tahun",
      "Saldo Kredit Rp2.500.000 mencerminkan kewajiban perusahaan untuk mengembalikan uang atau memotong tagihan masa depan PT Bintang, sehingga pada laporan posisi keuangan wajib direklasifikasi ke Liabilitas Jangka Pendek (bukan dibiarkan mengurangi saldo piutang pelanggan lain)",
      "Saldo Kredit Rp2.500.000 otomatis diakui sebagai Pendapatan Jasa Lain-lain karena uang sudah masuk ke rekening bank perusahaan",
      "Saldo Kredit tersebut dibiarkan saja mengurangi saldo Piutang Usaha pelanggan lain agar total piutang terlihat lebih kecil",
      "Akuntan wajib menghapus kelebihan transfer Rp2.500.000 dari saldo Kas agar akun Piutang kembali menjadi nol"
    ],
    "answerIndex": 1,
    "formulaHint": "Saldo kredit pada akun Piutang Usaha pelanggan tertentu berarti perusahaan berutang kepada pelanggan (kelebihan bayar/uang muka) → sajikan sebagai Liabilitas Lancar, jangan saling hapus (offset) dengan piutang pelanggan lain.",
    "solution": [
      "Secara normal Piutang Usaha bersaldo Debit (hak tagih perusahaan). Jika saldo berbalik menjadi Kredit Rp2.500.000 karena kelebihan bayar pelanggan, maknanya perusahaan justru memiliki kewajiban kepada PT Bintang.",
      "Menyalinghapuskan (offsetting) saldo kredit tersebut dengan saldo debit piutang pelanggan lain akan menyembunyikan nilai riil aset piutang dan kewajiban jangka pendek perusahaan.",
      "Sesuai prinsip penyajian wajar SAK, saldo abnormal kredit Rp2.500.000 tersebut wajib direklasifikasi ke kelompok Liabilitas Lancar (misalnya Utang Kelebihan Bayar / Uang Muka Pelanggan)."
    ]
  },
  {
    "id": "k12-cur-105",
    "conceptKey": "g12:bab3:verifikasi-bukti-transaksi-sumber-terhadap-jurnal-umum",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: Bukti Transaksi & Pencatatan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut menunjukkan rantai verifikasi bukti transaksi menuju pencatatan jurnal umum pada perusahaan jasa. Apabila staf mencatat Beban Pemeliharaan Rp7.500.000 hanya berdasarkan catatan pesan singkat tanpa kuitansi resmi, tanpa nomor seri, dan tanpa tanda tangan otorisasi manajer, kelemahan mendasar pada kualitas informasi akuntansi tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Rantai Validasi Bukti Transaksi Menuju Jurnal Umum",
      "caption": "Bukti sumber eksternal & internal yang terotorisasi merupakan fondasi objektivitas akuntansi.",
      "data": {
        "steps": [
          "Transaksi Terjadi",
          "Bukti Sah & Terotorisasi",
          "Verifikasi Akuntansi",
          "Pencatatan Jurnal Umum"
        ]
      }
    },
    "options": [
      "Menyebabkan Neraca Saldo otomatis tidak seimbang pada akhir bulan sebesar Rp7.500.000",
      "Membuat transaksi tersebut wajib dipindahkan ke kelompok Pendapatan Diterima di Muka hingga kuitansi ditemukan",
      "Gagal memenuhi prinsip bukti objektif dan keterverifikasian (verifiability) sehingga rawan beban fiktif, ditolak dalam pemeriksaan audit, dan berisiko dikoreksi fiskal oleh otoritas pajak",
      "Tidak menjadi masalah sepanjang angka Rp7.500.000 dicatat seimbang antara sisi Debit Beban dan sisi Kredit Kas",
      "Hanya memengaruhi kerapian pengarsipan kertas tanpa berdampak pada kewajaran laporan laba rugi"
    ],
    "answerIndex": 2,
    "formulaHint": "Pencatatan akuntansi harus berbasis bukti transaksi objektif dan dapat diverifikasi (verifiability). Tanpa bukti sah, beban rawan rekayasa dan tidak dapat dikurangkan secara fiskal.",
    "solution": [
      "Setiap ayat jurnal wajib bertumpu pada dokumen sumber yang sah (faktur, kuitansi, bukti transfer, memo otorisasi) agar pihak independen dapat memverifikasi bahwa transaksi benar-benar terjadi dalam jumlah yang akurat.",
      "Mencatat beban Rp7.500.000 tanpa bukti sah merusak karakteristik keterverifikasian (verifiability) dan membuka celah pengeluaran fiktif yang menggerus laba.",
      "Dalam audit eksternal maupun pemeriksaan pajak, biaya tanpa bukti pendukung memadai dapat dikeluarkan dari pengurang penghasilan kena pajak (koreksi fiskal positif)."
    ]
  },
  {
    "id": "k12-cur-106",
    "conceptKey": "g12:bab3:penentuan-saldo-utang-usaha-dari-keseimbangan-neraca-saldo",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi Jasa — Jurnal Umum, Buku Besar & Neraca Saldo",
    "subchapter_code": "12.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Penentuan Akun Hilang pada Neraca Saldo",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memuat seluruh daftar akun dan saldo milik Biro Konsultansi \"Cendekia\" per 31 Desember yang telah bebas dari kesalahan pencatatan, kecuali saldo Utang Usaha (X) yang datanya terhapus. Dengan menempatkan setiap akun pada saldo normalnya secara tepat, besar Total Keseimbangan Neraca Saldo dan nilai Utang Usaha (X) adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Saldo Akun Biro Konsultansi \"Cendekia\" per 31 Desember (Rp Juta)",
      "caption": "Klasifikasikan setiap akun ke kolom Debit atau Kredit sesuai saldo normalnya.",
      "headers": [
        "Nama Akun",
        "Saldo (Rp Juta)",
        "Nama Akun",
        "Saldo (Rp Juta)"
      ],
      "rows": [
        [
          "Kas",
          "52",
          "Akumulasi Penyusutan",
          "24"
        ],
        [
          "Piutang Usaha",
          "28",
          "Utang Usaha",
          "X"
        ],
        [
          "Perlengkapan",
          "8",
          "Modal Pemilik",
          "140"
        ],
        [
          "Peralatan Kantor",
          "120",
          "Pendapatan Jasa",
          "78"
        ],
        [
          "Prive Pemilik",
          "12",
          "Beban Gaji",
          "34"
        ],
        [
          "Beban Sewa",
          "16",
          "—",
          "—"
        ]
      ]
    },
    "options": [
      "Total Neraca Saldo Rp258.000.000 dan Utang Usaha (X) sebesar Rp4.000.000",
      "Total Neraca Saldo Rp270.000.000 dan Utang Usaha (X) sebesar Rp52.000.000",
      "Total Neraca Saldo Rp246.000.000 dan Utang Usaha (X) sebesar Rp4.000.000",
      "Total Neraca Saldo Rp270.000.000 dan Utang Usaha (X) sebesar Rp28.000.000",
      "Total Neraca Saldo Rp294.000.000 dan Utang Usaha (X) sebesar Rp76.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Kelompokkan akun bersaldo normal Debit (Aset, Prive, Beban) dan Kredit (Akum. Penyusutan, Utang, Modal, Pendapatan), lalu hitung X = Total Debit − Total Kredit lainnya.",
    "solution": [
      "Jumlah akun bersaldo normal Debit = Kas (52) + Piutang (28) + Perlengkapan (8) + Peralatan (120) + Prive (12) + Beban Gaji (34) + Beban Sewa (16) = Rp270.000.000.",
      "Jumlah akun bersaldo normal Kredit selain Utang Usaha = Akumulasi Penyusutan (24) + Modal Pemilik (140) + Pendapatan Jasa (78) = Rp242.000.000.",
      "Agar Neraca Saldo seimbang (Total Debit = Total Kredit = Rp270.000.000), maka Utang Usaha (X) = Rp270.000.000 − Rp242.000.000 = Rp28.000.000."
    ]
  },
  {
    "id": "k12-cur-107",
    "conceptKey": "g12:bab4:ajp-asuransi-dibayar-di-muka-pendekatan-beban",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penyesuaian Beban Dibayar di Muka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 September, Jasa Ekspedisi \"Andalas\" membayar premi asuransi kebakaran untuk jangka waktu 1 tahun (12 bulan) sebesar Rp18.000.000 dan saat pembayaran langsung dicatat pada akun Beban Asuransi (pendekatan beban). Jurnal Penyesuaian (AJP) pada 31 Desember beserta saldo akhir Beban Asuransi dan Asuransi Dibayar di Muka yang benar setelah disesuaikan adalah...",
    "options": [
      "Debit Beban Asuransi Rp6.000.000 / Kredit Asuransi Dibayar di Muka Rp6.000.000; saldo akhir Beban Asuransi Rp6.000.000 dan Asuransi Dibayar di Muka Rp12.000.000",
      "Debit Asuransi Dibayar di Muka Rp6.000.000 / Kredit Beban Asuransi Rp6.000.000; saldo akhir Beban Asuransi Rp12.000.000 dan Asuransi Dibayar di Muka Rp6.000.000",
      "Debit Beban Asuransi Rp12.000.000 / Kredit Asuransi Dibayar di Muka Rp12.000.000; saldo akhir Beban Asuransi Rp30.000.000",
      "Tidak perlu dibuat jurnal penyesuaian karena seluruh Rp18.000.000 sudah dibayar tunai pada tahun berjalan",
      "Debit Asuransi Dibayar di Muka Rp12.000.000 / Kredit Beban Asuransi Rp12.000.000; saldo akhir Beban Asuransi Rp6.000.000 dan Asuransi Dibayar di Muka Rp12.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Pendekatan Beban: AJP mencatat bagian yang BELUM terpakai (masih menjadi aset). Premi per bulan = Rp18.000.000 ÷ 12 = Rp1.500.000. Terpakai 1 Sep–31 Des = 4 bulan; sisa = 8 bulan.",
    "solution": [
      "Premi per bulan = Rp18.000.000 ÷ 12 = Rp1.500.000. Hingga 31 Desember, manfaat yang telah terpakai baru 4 bulan (September–Desember) = Rp6.000.000, sedangkan sisa 8 bulan (Januari–Agustus tahun depan) = Rp12.000.000 masih berupa aset.",
      "Karena saat bayar seluruh Rp18.000.000 dicatat ke Beban Asuransi, AJP harus mengeluarkan porsi 8 bulan yang belum terpakai dari Beban Asuransi ke akun aset: Debit Asuransi Dibayar di Muka Rp12.000.000 dan Kredit Beban Asuransi Rp12.000.000.",
      "Setelah penyesuaian, saldo Beban Asuransi tersisa Rp18.000.000 − Rp12.000.000 = Rp6.000.000 (masuk Laba Rugi) dan Asuransi Dibayar di Muka Rp12.000.000 (masuk Neraca)."
    ]
  },
  {
    "id": "k12-cur-108",
    "conceptKey": "g12:bab4:ajp-utang-gaji-akrual-mingguan-dan-pelunasan-januari",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN & OSN Ekonomi - Akrual Beban Gaji Akhir Tahun",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Bengkel \"Mekar\" mempekerjakan 15 mekanik dengan jadwal kerja dan skema pengupahan sebagaimana tabel berikut. Apabila tanggal tutup buku 31 Desember jatuh pada hari Kamis dan perusahaan TIDAK membuat jurnal pembalik, maka AJP tanggal 31 Desember dan jurnal pembayaran gaji hari Sabtu 2 Januari yang tepat adalah...",
    "media": {
      "type": "table",
      "title": "Skema Pengupahan Mingguan Bengkel \"Mekar\"",
      "caption": "Karyawan bekerja 6 hari penuh per minggu (Senin–Sabtu) dan menerima gaji tiap hari Sabtu sore.",
      "headers": [
        "Parameter Upah",
        "Keterangan / Nilai"
      ],
      "rows": [
        [
          "Jumlah Mekanik",
          "15 orang"
        ],
        [
          "Tarif Upah per Hari per Orang",
          "Rp200.000 (total Rp3.000.000/hari)"
        ],
        [
          "Jadwal Gajian Mingguan",
          "Setiap hari Sabtu untuk 6 hari kerja (Rp18.000.000)"
        ],
        [
          "Posisi Tanggal 31 Desember",
          "Hari Kamis (4 hari kerja: Senin–Kamis sudah berjalan)"
        ]
      ]
    },
    "options": [
      "AJP 31 Des: Debit Beban Gaji Rp12.000.000 / Kredit Utang Gaji Rp12.000.000; Jurnal 2 Jan: Debit Utang Gaji Rp12.000.000, Debit Beban Gaji Rp6.000.000 / Kredit Kas Rp18.000.000",
      "AJP 31 Des: Debit Beban Gaji Rp12.000.000 / Kredit Kas Rp12.000.000; Jurnal 2 Jan: Debit Beban Gaji Rp6.000.000 / Kredit Kas Rp6.000.000",
      "AJP 31 Des: Debit Beban Gaji Rp6.000.000 / Kredit Utang Gaji Rp6.000.000; Jurnal 2 Jan: Debit Utang Gaji Rp6.000.000, Debit Beban Gaji Rp12.000.000 / Kredit Kas Rp18.000.000",
      "AJP 31 Des: Debit Utang Gaji Rp12.000.000 / Kredit Beban Gaji Rp12.000.000; Jurnal 2 Jan: Debit Beban Gaji Rp18.000.000 / Kredit Kas Rp18.000.000",
      "AJP 31 Des tidak diperlukan; Jurnal 2 Jan langsung Debit Beban Gaji Rp18.000.000 / Kredit Kas Rp18.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Upah harian seluruh mekanik = 15 × Rp200.000 = Rp3.000.000/hari. Porsi Desember = 4 hari (Senin–Kamis) → Utang Gaji; Porsi Januari = 2 hari (Jumat–Sabtu) → Beban Gaji periode baru.",
    "solution": [
      "Hingga Kamis 31 Desember, 15 mekanik sudah bekerja 4 hari (Senin–Kamis) sehingga beban gaji periode Desember yang belum dibayar = 4 × Rp3.000.000 = Rp12.000.000. AJP 31 Des: Debit Beban Gaji Rp12.000.000 / Kredit Utang Gaji Rp12.000.000.",
      "Pada Sabtu 2 Januari saat perusahaan membayar gaji mingguan penuh Rp18.000.000 tanpa jurnal pembalik, perusahaan melunasi Utang Gaji Desember Rp12.000.000 dan mengakui Beban Gaji 2 hari Januari (Jumat–Sabtu = Rp6.000.000).",
      "Jurnal 2 Jan: Debit Utang Gaji Rp12.000.000, Debit Beban Gaji Rp6.000.000, dan Kredit Kas Rp18.000.000 (menghindari pembebanan ganda di Januari)."
    ]
  },
  {
    "id": "k12-cur-109",
    "conceptKey": "g12:bab4:ajp-piutang-bunga-deposito-berjangka",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Penyesuaian Pendapatan Akrual Bunga Deposito",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perusahaan jasa konsultansi menempatkan dana kas berlebih pada deposito berjangka sebesar Rp200.000.000 berbunga tetap 6% per tahun. Bank membayarkan bunga secara berkala setiap 6 bulan sekali pada tanggal 1 Mei dan 1 November. Ayat Jurnal Penyesuaian yang harus dibuat per 31 Desember agar pendapatan bunga tahun berjalan tersaji akurat adalah...",
    "options": [
      "Debit Piutang Bunga Rp4.000.000; Kredit Pendapatan Bunga Rp4.000.000",
      "Debit Piutang Bunga Rp2.000.000; Kredit Pendapatan Bunga Rp2.000.000",
      "Debit Kas Rp2.000.000; Kredit Pendapatan Bunga Rp2.000.000",
      "Debit Piutang Bunga Rp6.000.000; Kredit Pendapatan Bunga Rp6.000.000",
      "Debit Pendapatan Bunga Rp2.000.000; Kredit Pendapatan Diterima di Muka Rp2.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Bunga akrual = Pokok × Suku Bunga Tahunan × (Bulan Berjalan ÷ 12). Sejak pembayaran terakhir 1 November hingga 31 Desember = 2 bulan (November & Desember).",
    "solution": [
      "Pembayaran bunga terakhir terjadi pada 1 November, sehingga pada tanggal tutup buku 31 Desember terdapat hak bunga yang sudah berjalan selama 2 bulan (November dan Desember) namun baru akan dibayar bank pada 1 Mei tahun depan.",
      "Besar bunga akrual = Rp200.000.000 × 6% × (2 ÷ 12) = Rp12.000.000 × (2 ÷ 12) = Rp2.000.000.",
      "Sesuai basis akrual, hak tersebut dicatat sebagai aset lancar dan pendapatan tahun berjalan: Debit Piutang Bunga Rp2.000.000 dan Kredit Pendapatan Bunga Rp2.000.000."
    ]
  },
  {
    "id": "k12-cur-110",
    "conceptKey": "g12:bab4:penyusutan-garis-lurus-prorata-pembelian-april",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penyusutan Aset Tetap)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 1 April 2024, Percetakan \"Cakra\" membeli mesin cetak digital dengan struktur komponen harga perolehan dan estimasi nilai residu pada grafik batang berikut (umur ekonomis 5 tahun, metode garis lurus). Berapakah Beban Penyusutan tahun 2024 (pro-rata), saldo Akumulasi Penyusutan per 31 Desember 2025, serta Nilai Buku mesin pada 31 Desember 2025?",
    "media": {
      "type": "chart_bar",
      "title": "Komponen Harga Perolehan & Dasar Penyusutan Mesin Cetak (Rp Juta)",
      "caption": "Harga Perolehan = Harga Faktur (130 jt) + Biaya Instalasi (10 jt) = Rp140 juta; Nilai Residu Rp20 juta.",
      "data": {
        "labels": [
          "Harga Faktur",
          "Instalasi",
          "Harga Perolehan",
          "Nilai Residu",
          "Dasar Susut"
        ],
        "values": [
          130,
          10,
          140,
          20,
          120
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Penyusutan 2024 Rp21.000.000; Akumulasi Penyusutan 31 Des 2025 Rp49.000.000; Nilai Buku 31 Des 2025 Rp91.000.000",
      "Penyusutan 2024 Rp16.500.000; Akumulasi Penyusutan 31 Des 2025 Rp38.500.000; Nilai Buku 31 Des 2025 Rp91.500.000",
      "Penyusutan 2024 Rp18.000.000; Akumulasi Penyusutan 31 Des 2025 Rp42.000.000; Nilai Buku 31 Des 2025 Rp98.000.000",
      "Penyusutan 2024 Rp24.000.000; Akumulasi Penyusutan 31 Des 2025 Rp48.000.000; Nilai Buku 31 Des 2025 Rp92.000.000",
      "Penyusutan 2024 Rp18.000.000; Akumulasi Penyusutan 31 Des 2025 Rp36.000.000; Nilai Buku 31 Des 2025 Rp104.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Penyusutan per tahun = (Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis. Pemakaian 1 April–31 Des 2024 = 9 bulan (9/12). Nilai Buku = Harga Perolehan − Akumulasi Penyusutan.",
    "solution": [
      "Harga Perolehan = Rp130.000.000 + Rp10.000.000 (biaya instalasi wajib dikapitalisasi) = Rp140.000.000. Penyusutan penuh per tahun = (Rp140.000.000 − Rp20.000.000) ÷ 5 tahun = Rp24.000.000/tahun (Rp2.000.000/bulan).",
      "Sepanjang 2024 mesin digunakan 9 bulan (April–Desember) → Beban Penyusutan 2024 = (9 ÷ 12) × Rp24.000.000 = Rp18.000.000. Sepanjang 2025 penuh 12 bulan → Rp24.000.000.",
      "Akumulasi Penyusutan per 31 Des 2025 = Rp18.000.000 + Rp24.000.000 = Rp42.000.000, sehingga Nilai Buku = Rp140.000.000 − Rp42.000.000 = Rp98.000.000."
    ]
  },
  {
    "id": "k12-cur-111",
    "conceptKey": "g12:bab4:ajp-cadangan-kerugian-piutang-persentase-saldo-akhir",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA — Penyesuaian Cadangan Kerugian Piutang",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Neraca Saldo sebelum penyesuaian per 31 Desember menunjukkan Piutang Usaha sebesar Rp150.000.000 (Debit) dan Cadangan Kerugian Piutang (CKP) bersaldo Kredit sebesar Rp1.200.000. Berdasarkan analisis umur piutang, manajemen menaksir total piutang tak tertagih sebesar 4% dari saldo Piutang Usaha akhir. Ayat Jurnal Penyesuaian dan Nilai Realisasi Bersih (NRV) Piutang di Neraca adalah...",
    "options": [
      "Debit Beban Kerugian Piutang Rp7.200.000 / Kredit Cadangan Kerugian Piutang Rp7.200.000; Piutang Bersih di Neraca Rp142.800.000",
      "Debit Beban Kerugian Piutang Rp6.000.000 / Kredit Piutang Usaha Rp6.000.000; Piutang Bersih di Neraca Rp144.000.000",
      "Debit Cadangan Kerugian Piutang Rp4.800.000 / Kredit Beban Kerugian Piutang Rp4.800.000; Piutang Bersih di Neraca Rp148.800.000",
      "Debit Beban Kerugian Piutang Rp4.800.000 / Kredit Cadangan Kerugian Piutang Rp4.800.000; Piutang Bersih di Neraca Rp144.000.000",
      "Debit Beban Kerugian Piutang Rp6.000.000 / Kredit Cadangan Kerugian Piutang Rp6.000.000; Piutang Bersih di Neraca Rp142.800.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Pendekatan Neraca (% saldo piutang): Target CKP Akhir = 4% × Piutang. Nominal AJP = Target CKP Akhir − Saldo Kredit CKP Sebelum AJP. Piutang Bersih = Piutang − CKP Akhir.",
    "solution": [
      "Target saldo akhir Cadangan Kerugian Piutang = 4% × Rp150.000.000 = Rp6.000.000 (Kredit).",
      "Karena akun CKP sudah memiliki saldo Kredit Rp1.200.000 sebelum penyesuaian, tambahan yang perlu dicatat dalam AJP hanya selisihnya: Rp6.000.000 − Rp1.200.000 = Rp4.800.000.",
      "AJP: Debit Beban Kerugian Piutang Rp4.800.000 / Kredit CKP Rp4.800.000. Nilai Realisasi Bersih Piutang di Neraca = Rp150.000.000 − Rp6.000.000 = Rp144.000.000."
    ]
  },
  {
    "id": "k12-cur-112",
    "conceptKey": "g12:bab4:dampak-kumulatif-tiga-ajp-terlewat-laba-vs-neraca",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Dampak Kumulatif Kelalaian Penyesuaian",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Laporan Laba Rugi awal Jasa Konsultansi \"Gema\" mencatat Laba Bersih Rp95.000.000 sebelum auditor menemukan tiga data penyesuaian yang seluruhnya terlewat dicatat pada tabel berikut. Evaluasi dampak bersih kelalaian tersebut terhadap Laba Bersih, Total Aset, dan Total Liabilitas yang paling akurat adalah...",
    "media": {
      "type": "table",
      "title": "Tiga Data Penyesuaian Akhir Tahun yang Terlewat — Jasa \"Gema\"",
      "caption": "Hitung dampak setiap AJP terhadap Laba Bersih, Aset, dan Liabilitas secara simultan.",
      "headers": [
        "No",
        "Penyesuaian yang Terlewat Dicatat",
        "Nominal"
      ],
      "rows": [
        [
          "(1)",
          "Penyusutan peralatan kantor tahun berjalan",
          "Rp6.000.000"
        ],
        [
          "(2)",
          "Pendapatan Diterima di Muka yang jasanya sudah selesai dikerjakan",
          "Rp8.500.000"
        ],
        [
          "(3)",
          "Tagihan listrik bulan Desember yang baru akan dibayar Januari",
          "Rp2.500.000"
        ]
      ]
    },
    "options": [
      "Laba Bersih terlalu tinggi Rp17.000.000, Total Aset terlalu tinggi Rp6.000.000, dan Total Liabilitas terlalu rendah Rp11.000.000",
      "Karena Laba Bersih sudah tepat Rp95.000.000, maka Neraca otomatis bebas dari salah saji dan ketiga AJP boleh diabaikan",
      "Laba Bersih terlalu rendah Rp8.500.000, Total Aset terlalu rendah Rp6.000.000, dan Total Liabilitas terlalu rendah Rp2.500.000",
      "Laba Bersih terlalu tinggi Rp6.000.000, Total Aset terlalu tinggi Rp6.000.000, dan Total Liabilitas tidak terpengaruh",
      "Laba Bersih kebetulan tetap tepat Rp95.000.000 (saling meniadakan), tetapi Neraca tetap salah saji karena Total Aset terlalu tinggi Rp6.000.000 dan Total Liabilitas terlalu tinggi Rp6.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Uji tiap koreksi: (1) Aset −6, Laba −6; (2) Liabilitas −8,5, Laba +8,5; (3) Liabilitas +2,5, Laba −2,5. Jumlahkan dampak bersih pada Laba, Aset, dan Liabilitas!",
    "solution": [
      "Dampak koreksi terhadap Laba Bersih: −Rp6.000.000 (beban penyusutan) + Rp8.500.000 (pengakuan pendapatan) − Rp2.500.000 (beban listrik) = Rp0, sehingga Laba Bersih benar tetap Rp95.000.000.",
      "Namun pada Neraca: karena (1) terlewat, Akumulasi Penyusutan kurang Rp6.000.000 sehingga Total Aset overstated Rp6.000.000.",
      "Di sisi Liabilitas: (2) membuat Pendapatan Diterima di Muka overstated Rp8.500.000, sedangkan (3) membuat Utang Listrik understated Rp2.500.000 → neto Total Liabilitas overstated Rp6.000.000. Ketiga AJP tetap wajib dibuat agar Neraca akurat."
    ]
  },
  {
    "id": "k12-cur-113",
    "conceptKey": "g12:bab4:ajp-pendapatan-diterima-di-muka-pendekatan-pendapatan",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Pendapatan Diterima di Muka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 Agustus, Lembaga Kursus Bahasa \"Lingga\" menerima uang pendaftaran paket kursus 12 bulan (Agustus–Juli tahun depan) sebesar Rp24.000.000 dan saat penerimaan kas dicatat pada akun Pendapatan Kursus (pendekatan pendapatan). Ayat Jurnal Penyesuaian yang tepat pada 31 Desember beserta nilai pendapatan yang diakui di Laporan Laba Rugi tahun ini adalah...",
    "options": [
      "Debit Pendapatan Kursus Rp14.000.000 / Kredit Pendapatan Diterima di Muka Rp14.000.000; Pendapatan diakui di Laba Rugi Rp10.000.000",
      "Debit Pendapatan Diterima di Muka Rp10.000.000 / Kredit Pendapatan Kursus Rp10.000.000; Pendapatan diakui di Laba Rugi Rp10.000.000",
      "Debit Pendapatan Kursus Rp10.000.000 / Kredit Pendapatan Diterima di Muka Rp10.000.000; Pendapatan diakui di Laba Rugi Rp14.000.000",
      "Debit Pendapatan Diterima di Muka Rp14.000.000 / Kredit Pendapatan Kursus Rp14.000.000; Pendapatan diakui di Laba Rugi Rp38.000.000",
      "Debit Kas Rp14.000.000 / Kredit Pendapatan Diterima di Muka Rp14.000.000; Pendapatan diakui di Laba Rugi Rp10.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Pendekatan Pendapatan: AJP mencatat porsi yang BELUM menjadi hak (sisa kewajiban). Tarif/bulan = Rp24 jt ÷ 12 = Rp2 jt. Berjalan Agu–Des = 5 bulan (Rp10 jt); sisa Jan–Jul = 7 bulan (Rp14 jt).",
    "solution": [
      "Tarif kursus per bulan = Rp24.000.000 ÷ 12 = Rp2.000.000. Periode 1 Agustus–31 Desember baru berlangsung 5 bulan (Rp10.000.000 hak tahun ini), sedangkan sisa 7 bulan (Rp14.000.000) masih merupakan kewajiban jasa tahun depan.",
      "Karena seluruh Rp24.000.000 awal dicatat sebagai Pendapatan Kursus, AJP harus memindahkan porsi 7 bulan yang belum menjadi hak ke Liabilitas: Debit Pendapatan Kursus Rp14.000.000 / Kredit Pendapatan Diterima di Muka Rp14.000.000.",
      "Saldo akhir Pendapatan Kursus di Laba Rugi menjadi Rp24.000.000 − Rp14.000.000 = Rp10.000.000 dan Liabilitas Pendapatan Diterima di Muka sebesar Rp14.000.000."
    ]
  },
  {
    "id": "k12-cur-114",
    "conceptKey": "g12:bab4:audit-lima-baris-kertas-kerja-sepuluh-kolom",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Audit Penyelesaian Kertas Kerja 10 Kolom",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Cermati sebagian penyelesaian Kertas Kerja 10 Kolom perusahaan jasa pada tabel berikut (dalam Rp Juta). Baris penyelesaian akun yang TEPAT dari Neraca Saldo (NS), Penyesuaian (AJP), Neraca Saldo Disesuaikan (NSD), hingga pemindahannya ke kolom Laba Rugi (LR) atau Neraca (NRC) ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Cuplikan Kertas Kerja 10 Kolom Perusahaan Jasa (Rp Juta)",
      "caption": "Periksa arah penjumlahan/pengurangan AJP serta ketepatan pemindahan akun nominal vs riil.",
      "headers": [
        "No",
        "Nama Akun",
        "NS",
        "AJP",
        "NSD",
        "LR / NRC"
      ],
      "rows": [
        [
          "(1)",
          "Sewa Dibayar di Muka",
          "D 18",
          "K 6",
          "D 12",
          "NRC D 12"
        ],
        [
          "(2)",
          "Beban Perlengkapan",
          "—",
          "D 4",
          "D 4",
          "LR D 4"
        ],
        [
          "(3)",
          "Utang Gaji",
          "—",
          "K 5",
          "K 5",
          "LR K 5"
        ],
        [
          "(4)",
          "Akumulasi Penyusutan",
          "K 10",
          "K 3",
          "K 13",
          "NRC K 13"
        ],
        [
          "(5)",
          "Prive Pemilik",
          "D 8",
          "—",
          "D 8",
          "LR D 8"
        ]
      ]
    },
    "options": [
      "(3), (4), dan (5)",
      "(1), (2), dan (4)",
      "(1), (2), dan (3)",
      "(1), (3), dan (5)",
      "(2), (4), dan (5)"
    ],
    "answerIndex": 1,
    "formulaHint": "Kolom Laba Rugi (LR) HANYA menerima Pendapatan dan Beban. Kolom Neraca (NRC) menerima Aset, Akumulasi Penyusutan, Liabilitas, Modal, dan Prive.",
    "solution": [
      "Baris (1) Sewa Dibayar di Muka: D 18 − K 6 = NSD D 12, masuk Neraca Debit (akun aset) → Benar. Baris (2) Beban Perlengkapan: NSD D 4, masuk Laba Rugi Debit (akun beban) → Benar. Baris (4) Akumulasi Penyusutan: K 10 + K 3 = NSD K 13, masuk Neraca Kredit (akun kontra-aset) → Benar.",
      "Baris (3) Utang Gaji salah karena merupakan akun Liabilitas (riil) yang seharusnya dipindahkan ke kolom Neraca Kredit, bukan Laba Rugi.",
      "Baris (5) Prive Pemilik salah karena bukan beban operasional melainkan pengurang ekuitas yang seharusnya dipindahkan ke kolom Neraca Debit."
    ]
  },
  {
    "id": "k12-cur-115",
    "conceptKey": "g12:bab4:posisi-rugi-bersih-pada-kertas-kerja-sepuluh-kolom",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Posisi Selisih Rugi Bersih di Kertas Kerja",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada baris penjumlahan sementara Kertas Kerja 10 Kolom suatu perusahaan jasa, kolom Laba Rugi menunjukkan Total Debit Rp142.000.000 dan Total Kredit Rp128.000.000, sedangkan kolom Neraca menunjukkan Total Debit Rp310.000.000 dan Total Kredit Rp324.000.000. Makna kondisi finansial perusahaan dan penempatan angka penyeimbang Rp14.000.000 pada baris bawah Kertas Kerja yang tepat adalah...",
    "options": [
      "Perusahaan mengalami Rugi Bersih Rp14.000.000; angka penyeimbang ditulis pada kolom Laba Rugi sisi Debit Rp14.000.000 dan kolom Neraca sisi Debit Rp14.000.000",
      "Perusahaan memperoleh Laba Bersih Rp14.000.000; angka penyeimbang cukup ditulis di kolom Laba Rugi sisi Kredit saja",
      "Perusahaan mengalami Rugi Bersih Rp14.000.000; angka penyeimbang ditulis pada kolom Laba Rugi sisi Kredit Rp14.000.000 dan kolom Neraca sisi Debit Rp14.000.000 sehingga kedua pasang kolom seimbang",
      "Perusahaan memperoleh Laba Bersih Rp14.000.000; angka penyeimbang ditulis pada kolom Laba Rugi sisi Debit Rp14.000.000 dan kolom Neraca sisi Kredit Rp14.000.000",
      "Terjadi kesalahan hitung pada Neraca Saldo Disesuaikan karena Total Debit kolom Neraca tidak boleh lebih kecil daripada Total Kredit kolom Neraca"
    ],
    "answerIndex": 2,
    "formulaHint": "Di kolom Laba Rugi: Debit = Beban, Kredit = Pendapatan. Jika Debit > Kredit → RUGI BERSIH. Penyeimbang ditulis di sisi yang lebih kecil (LR Kredit & Neraca Debit).",
    "solution": [
      "Pada kolom Laba Rugi, sisi Debit merepresentasikan Total Beban (Rp142 juta) sedangkan sisi Kredit merepresentasikan Total Pendapatan (Rp128 juta). Karena Beban melampaui Pendapatan sebesar Rp14.000.000, perusahaan menderita Rugi Bersih Rp14.000.000.",
      "Agar kolom Laba Rugi seimbang pada Rp142 juta, selisih Rp14.000.000 ditambahkan pada sisi yang lebih kecil yaitu Laba Rugi Kredit.",
      "Di kolom Neraca, karena rugi mengurangi ekuitas (kredit), sisi Debit Neraca lebih kecil Rp14 juta dari Kredit (Rp310 jt vs Rp324 jt), sehingga penyeimbang Rp14.000.000 ditambahkan di Neraca sisi Debit agar seimbang di Rp324 juta."
    ]
  },
  {
    "id": "k12-cur-116",
    "conceptKey": "g12:bab4:ajp-perlengkapan-terpakai-dan-rusak-stock-opname",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penyesuaian Perlengkapan)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Saldo akun Perlengkapan pada 1 Januari sebesar Rp3.200.000. Sepanjang tahun perusahaan membeli tambahan perlengkapan Rp5.800.000 yang seluruhnya didebit ke akun Perlengkapan. Hasil perhitungan fisik (stock opname) 31 Desember menemukan perlengkapan fisik senilai Rp2.400.000, namun Rp400.000 di antaranya rusak berat terkena rembesan air sehingga tidak dapat dipakai lagi. Besar penyesuaian yang harus dibebankan per 31 Desember dan saldo akhir Perlengkapan di Neraca adalah...",
    "options": [
      "Debit Beban Perlengkapan Rp2.000.000 / Kredit Perlengkapan Rp2.000.000; saldo akhir Perlengkapan di Neraca Rp7.000.000",
      "Debit Beban Perlengkapan Rp3.800.000 / Kredit Perlengkapan Rp3.800.000; saldo akhir Perlengkapan di Neraca Rp2.000.000",
      "Debit Perlengkapan Rp2.000.000 / Kredit Beban Perlengkapan Rp2.000.000; saldo akhir Perlengkapan di Neraca Rp11.000.000",
      "Debit Beban Perlengkapan (termasuk kerugian usang) Rp7.000.000 / Kredit Perlengkapan Rp7.000.000; saldo akhir Perlengkapan layak pakai di Neraca Rp2.000.000",
      "Debit Beban Perlengkapan Rp6.600.000 / Kredit Perlengkapan Rp6.600.000; saldo akhir Perlengkapan di Neraca Rp2.400.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Saldo Perlengkapan NS = Awal + Pembelian. Aset di Neraca hanya boleh mencerminkan perlengkapan yang masih memiliki manfaat ekonomi (layak pakai).",
    "solution": [
      "Total Perlengkapan tercatat di Neraca Saldo sebelum AJP = Rp3.200.000 + Rp5.800.000 = Rp9.000.000.",
      "Perlengkapan yang masih memiliki manfaat ekonomi masa depan (layak pakai) = Rp2.400.000 − Rp400.000 (rusak) = Rp2.000.000.",
      "Dengan demikian, total perlengkapan yang habis dipakai maupun rusak = Rp9.000.000 − Rp2.000.000 = Rp7.000.000 (Debit Beban Perlengkapan Rp7.000.000 / Kredit Perlengkapan Rp7.000.000), menyisakan saldo akhir Rp2.000.000 di Neraca."
    ]
  },
  {
    "id": "k12-cur-117",
    "conceptKey": "g12:bab4:mengapa-ajp-tidak-pernah-melibatkan-akun-kas",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Karakteristik Dasar Ayat Jurnal Penyesuaian",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut memetakan dua kategori utama Ayat Jurnal Penyesuaian (Deferral/Penangguhan dan Akrual). Alasan konseptual paling mendasar mengapa setiap Ayat Jurnal Penyesuaian pada akhir periode selalu melibatkan minimal satu akun Laba Rugi dan satu akun Neraca serta TIDAK PERNAH melibatkan akun Kas adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Klasifikasi Konseptual Ayat Jurnal Penyesuaian (Basis Akrual)",
      "caption": "AJP menyelaraskan pengakuan pendapatan dan beban lintas periode tanpa perpindahan kas di akhir periode.",
      "data": {
        "steps": [
          "Deferral (Kas Sudah Terjadi)",
          "Akrual (Kas Belum Terjadi)",
          "1 Akun Laba Rugi + 1 Akun Neraca",
          "Tanpa Melibatkan Akun Kas"
        ]
      }
    },
    "options": [
      "Karena akun Kas hanya boleh dicatat pada awal tahun buku dan dibekukan sejak bulan November",
      "Karena seluruh transaksi yang melibatkan akun Kas tidak memengaruhi Laporan Laba Rugi maupun Laporan Posisi Keuangan",
      "Karena perusahaan jasa di Indonesia dilarang menerima pembayaran tunai pada tanggal 31 Desember",
      "Karena seluruh ayat jurnal penyesuaian merupakan koreksi kesalahan hitung pada buku kas kecil",
      "Pada kelompok Deferral kas sudah keluar/masuk di tanggal transaksi sebelumnya sehingga AJP tinggal mengalokasikan beban/pendapatannya, sedangkan pada kelompok Akrual kas baru akan diterima/dibayar di periode berikutnya sehingga AJP memunculkan piutang/utang"
    ],
    "answerIndex": 4,
    "formulaHint": "Deferral = kas duluan, pengakuan belakangan (sewa dibayar di muka, pendapatan diterima di muka, penyusutan). Akrual = pengakuan duluan, kas belakangan (utang gaji, piutang bunga).",
    "solution": [
      "AJP bertujuan menerapkan basis akrual dan prinsip penandingan agar setiap pendapatan dan beban jatuh pada periode yang tepat.",
      "Untuk kelompok Deferral (beban dibayar di muka, perlengkapan, penyusutan, pendapatan diterima di muka), arus kas sudah dicatat saat transaksi awal; pada akhir periode AJP hanya mengubah porsi Aset/Liabilitas menjadi Beban/Pendapatan.",
      "Untuk kelompok Akrual (utang beban dan piutang pendapatan), arus kas baru terjadi di periode mendatang sehingga AJP mengakui Beban/Pendapatan berpasangan dengan Utang/Piutang tanpa menyentuh Kas."
    ]
  },
  {
    "id": "k12-cur-118",
    "conceptKey": "g12:bab4:ajp-beban-bunga-wesel-bayar-lintas-tahun",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Perhitungan Akrual Bunga Wesel Bayar Lintas Tahun",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 1 Oktober 2025, Jasa Event Organizer \"Harmoni\" menerbitkan wesel bayar senilai Rp120.000.000 berjangka waktu 6 bulan dengan tingkat bunga 10% per tahun (pokok dan seluruh bunga dibayar sekaligus saat jatuh tempo 1 April 2026). Jika staf akuntansi lupa membuat AJP bunga wesel pada 31 Desember 2025, ayat jurnal penyesuaian yang seharusnya dicatat dan dampak kelalaiannya terhadap laporan keuangan 2025 adalah...",
    "options": [
      "Seharusnya Debit Beban Bunga Rp3.000.000 / Kredit Utang Bunga Rp3.000.000; jika terlewat, Laba Bersih 2025 terlalu tinggi Rp3.000.000 dan Liabilitas Lancar terlalu rendah Rp3.000.000",
      "Seharusnya Debit Beban Bunga Rp6.000.000 / Kredit Utang Bunga Rp6.000.000; jika terlewat, Laba Bersih 2025 terlalu tinggi Rp6.000.000",
      "Seharusnya Debit Beban Bunga Rp3.000.000 / Kredit Kas Rp3.000.000; jika terlewat, saldo Kas terlalu tinggi Rp3.000.000",
      "Seharusnya Debit Utang Wesel Rp3.000.000 / Kredit Beban Bunga Rp3.000.000; jika terlewat, Laba Bersih terlalu rendah Rp3.000.000",
      "Tidak perlu AJP pada 2025 karena seluruh bunga Rp6.000.000 baru menjadi beban pada tanggal jatuh tempo 1 April 2026"
    ],
    "answerIndex": 0,
    "formulaHint": "Bunga berjalan 2025 (1 Okt–31 Des = 3 bulan) = Pokok × 10% × (3 ÷ 12). Beban yang terlewat membuat Laba overstated dan Utang Bunga understated.",
    "solution": [
      "Dari 1 Oktober hingga 31 Desember 2025, wesel bayar telah berjalan selama 3 bulan (Oktober, November, Desember).",
      "Beban bunga akrual 2025 = Rp120.000.000 × 10% × (3 ÷ 12) = Rp3.000.000 → AJP: Debit Beban Bunga Rp3.000.000 / Kredit Utang Bunga Rp3.000.000.",
      "Apabila AJP ini terlewat, Beban Bunga 2025 kurang tercatat Rp3.000.000 (Laba Bersih & Ekuitas overstated Rp3.000.000) sekaligus Utang Bunga tidak muncul (Liabilitas Lancar understated Rp3.000.000)."
    ]
  },
  {
    "id": "k12-cur-119",
    "conceptKey": "g12:bab4:ekuivalensi-saldo-nsd-pendekatan-harta-vs-beban-sewa",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Perbandingan Pendekatan AJP)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 Juli, Kantor Akuntan \"Pilar\" membayar sewa gedung untuk 24 bulan (2 tahun) sebesar Rp48.000.000 secara tunai. Bandingkan hasil akhir pada Neraca Saldo Disesuaikan (NSD) per 31 Desember apabila transaksi awal dicatat menggunakan Pendekatan Harta (Sewa Dibayar di Muka) versus Pendekatan Beban (Beban Sewa). Pernyataan evaluasi yang paling tepat adalah...",
    "options": [
      "Kedua pendekatan sama-sama menggunakan nominal AJP Rp24.000.000 karena kontrak sewa berdurasi 2 tahun",
      "Meskipun nominal AJP berbeda (Rp12 juta pada pendekatan harta vs Rp36 juta pada pendekatan beban), kedua pendekatan menghasilkan saldo NSD akhir yang persis sama: Beban Sewa Rp12.000.000 dan Sewa Dibayar di Muka Rp36.000.000",
      "Pendekatan Harta menghasilkan Laba Bersih lebih besar Rp24.000.000 dibandingkan Pendekatan Beban pada akhir tahun pertama",
      "Pendekatan Beban menghasilkan saldo akhir Sewa Dibayar di Muka Rp12.000.000 dan Beban Sewa Rp36.000.000",
      "Pendekatan Harta tidak memerlukan AJP pada 31 Desember sehingga seluruh Rp48.000.000 tetap tersaji di Neraca"
    ],
    "answerIndex": 1,
    "formulaHint": "Sewa/bulan = Rp48 jt ÷ 24 = Rp2 jt. Terpakai 1 Jul–31 Des = 6 bulan (Rp12 jt); sisa = 18 bulan (Rp36 jt). Uji saldo akhir NSD pada kedua pendekatan!",
    "solution": [
      "Sewa per bulan = Rp48.000.000 ÷ 24 = Rp2.000.000. Selama 1 Juli–31 Desember terpakai 6 bulan (Rp12.000.000) dan tersisa 18 bulan (Rp36.000.000).",
      "Pada Pendekatan Harta: AJP = D Beban Sewa Rp12 jt / K Sewa Dibayar di Muka Rp12 jt → NSD akhir: Beban Sewa Rp12 jt, Sewa Dibayar di Muka Rp48 jt − Rp12 jt = Rp36 jt.",
      "Pada Pendekatan Beban: AJP = D Sewa Dibayar di Muka Rp36 jt / K Beban Sewa Rp36 jt → NSD akhir: Beban Sewa Rp48 jt − Rp36 jt = Rp12 jt, Sewa Dibayar di Muka Rp36 jt. Hasil akhirnya 100% identik di laporan keuangan."
    ]
  },
  {
    "id": "k12-cur-120",
    "conceptKey": "g12:bab4:rekayasa-balik-penyusutan-dan-laba-dari-kolom-kertas-kerja",
    "grade": 12,
    "chapter": "Bab 4: Jurnal Penyesuaian (AJP) & Kertas Kerja Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Rekayasa Balik Kolom Penyesuaian & Laba Rugi",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada Kertas Kerja 10 Kolom Jasa Katering \"Prima\", Neraca Saldo awal mencatat Pendapatan Jasa Rp145.000.000 dan total seluruh akun Beban sebelum penyesuaian Rp82.000.000. Hanya ada tiga ayat penyesuaian yang memengaruhi beban: Beban Perlengkapan Rp7.000.000, Beban Gaji Akrual Rp9.000.000, serta Beban Penyusutan Peralatan sebesar X (tidak ada penyesuaian pada pendapatan). Apabila jumlah kolom Laba Rugi sisi Debit pada Kertas Kerja mencapai Rp106.000.000, berapakah nilai Beban Penyusutan (X) dan Laba Bersih perusahaan?",
    "options": [
      "Beban Penyusutan (X) sebesar Rp16.000.000 dan Laba Bersih sebesar Rp31.000.000",
      "Beban Penyusutan (X) sebesar Rp10.000.000 dan Laba Bersih sebesar Rp41.000.000",
      "Beban Penyusutan (X) sebesar Rp8.000.000 dan Laba Bersih sebesar Rp39.000.000",
      "Beban Penyusutan (X) sebesar Rp24.000.000 dan Laba Bersih sebesar Rp39.000.000",
      "Beban Penyusutan (X) sebesar Rp8.000.000 dan Laba Bersih sebesar Rp63.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Total Debit Laba Rugi = Beban Sebelum AJP + seluruh tambahan Beban di AJP. Laba Bersih = Total Kredit Laba Rugi (Pendapatan) − Total Debit Laba Rugi (Beban).",
    "solution": [
      "Jumlah seluruh beban setelah penyesuaian = Total Debit kolom Laba Rugi = Rp106.000.000.",
      "Substitusi komponen beban: Rp82.000.000 + Rp7.000.000 + Rp9.000.000 + X = Rp106.000.000 → Rp98.000.000 + X = Rp106.000.000 → X (Beban Penyusutan) = Rp8.000.000.",
      "Karena Pendapatan Jasa tetap Rp145.000.000, maka Laba Bersih = Rp145.000.000 − Rp106.000.000 = Rp39.000.000."
    ]
  },
  {
    "id": "k12-cur-121",
    "conceptKey": "g12:bab5:laporan-laba-rugi-dan-modal-akhir-klinik-hewan",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 5: Laporan Laba Rugi & Perubahan Ekuitas)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan daftar saldo akun setelah penyesuaian milik Klinik Hewan \"Sehat\" per 31 Desember. Berdasarkan data tersebut, besar Laba Bersih tahun berjalan, Perubahan Modal neto, dan Modal Akhir per 31 Desember secara berturut-turut adalah...",
    "media": {
      "type": "table",
      "title": "Saldo Akun Terpilih Setelah Penyesuaian — Klinik Hewan \"Sehat\" (Rp Juta)",
      "caption": "Hitung Total Pendapatan (usaha + luar usaha), Total Beban, lalu hubungkan ke Modal Awal dan Prive.",
      "headers": [
        "Nama Akun",
        "Saldo (Rp Juta)",
        "Nama Akun",
        "Saldo (Rp Juta)"
      ],
      "rows": [
        [
          "Modal Awal (1 Jan)",
          "165",
          "Beban Sewa Klinik",
          "18"
        ],
        [
          "Pendapatan Jasa Medis",
          "132",
          "Beban Perlengkapan",
          "11"
        ],
        [
          "Pendapatan Bunga Bank",
          "4",
          "Beban Penyusutan Alat",
          "9"
        ],
        [
          "Beban Gaji Dokter & Staf",
          "48",
          "Beban Listrik & Air",
          "6"
        ],
        [
          "Prive Pemilik",
          "15",
          "Utang Bank (pengecoh)",
          "40"
        ]
      ]
    },
    "options": [
      "Laba Bersih Rp29.000.000; Kenaikan Modal Rp14.000.000; Modal Akhir Rp179.000.000",
      "Laba Bersih Rp44.000.000; Kenaikan Modal Rp59.000.000; Modal Akhir Rp224.000.000",
      "Laba Bersih Rp4.000.000; Penurunan Modal Rp11.000.000; Modal Akhir Rp154.000.000",
      "Laba Bersih Rp44.000.000; Kenaikan Modal Rp29.000.000; Modal Akhir Rp194.000.000",
      "Laba Bersih Rp40.000.000; Kenaikan Modal Rp25.000.000; Modal Akhir Rp190.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Laba Bersih = (Pendapatan Jasa + Pendapatan Bunga) − Seluruh Beban (Utang Bank & Prive bukan beban!). Modal Akhir = Modal Awal + Laba Bersih − Prive.",
    "solution": [
      "Total Pendapatan = Pendapatan Jasa Rp132 jt + Pendapatan Bunga Rp4 jt = Rp136.000.000. Total Beban = 48 + 18 + 11 + 9 + 6 = Rp92.000.000 (Utang Bank adalah liabilitas, Prive bukan beban).",
      "Laba Bersih = Rp136.000.000 − Rp92.000.000 = Rp44.000.000.",
      "Kenaikan Modal neto = Laba Bersih Rp44 jt − Prive Rp15 jt = Rp29.000.000, sehingga Modal Akhir = Rp165 jt + Rp29 jt = Rp194.000.000."
    ]
  },
  {
    "id": "k12-cur-122",
    "conceptKey": "g12:bab5:artikulasi-rambatan-kesalahan-empat-laporan-keuangan",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & TKA Ekonomi - Keterkaitan (Artikulasi) Empat Laporan Keuangan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Apabila staf akuntansi lupa mencatat AJP Beban Gaji yang masih harus dibayar (Utang Gaji) sebesar Rp10.000.000 pada akhir tahun, bagaimana rambatan (artikulasi) salah saji tersebut menembus keempat laporan keuangan utama perusahaan jasa?",
    "options": [
      "Laba Bersih terlalu rendah Rp10 juta → Modal Akhir terlalu rendah Rp10 juta → Saldo Kas di Laporan Arus Kas terlalu rendah Rp10 juta",
      "Hanya memengaruhi Laporan Laba Rugi tanpa mengubah Laporan Perubahan Ekuitas maupun Neraca karena gaji belum dibayar tunai",
      "Laba Bersih terlalu tinggi Rp10 juta → Total Aset di Neraca terlalu tinggi Rp10 juta → Arus Kas Pendanaan terlalu tinggi Rp10 juta",
      "Keempat laporan keuangan sama-sama salah saji Rp10 juta termasuk saldo Kas Akhir di Laporan Arus Kas",
      "Laba Bersih di Laporan Laba Rugi terlalu tinggi Rp10 juta → Modal Akhir di Laporan Perubahan Ekuitas terlalu tinggi Rp10 juta → Ekuitas terlalu tinggi Rp10 juta dan Liabilitas terlalu rendah Rp10 juta di Neraca → Arus Kas Operasional tetap akurat karena belum ada kas keluar"
    ],
    "answerIndex": 4,
    "formulaHint": "Telusuri artikulasi: Laba Rugi → Perubahan Ekuitas (Modal Akhir) → Neraca (Ekuitas vs Liabilitas). Cek apakah akun Kas terlibat untuk mengetahui dampaknya pada Laporan Arus Kas!",
    "solution": [
      "Kelalaian mencatat Beban Gaji Rp10 juta membuat total beban terlalu rendah sehingga Laba Bersih di Laporan Laba Rugi overstated Rp10 juta.",
      "Angka Laba Bersih mengalir ke Laporan Perubahan Ekuitas sehingga Modal Akhir ikut overstated Rp10 juta; selanjutnya di Neraca, Ekuitas overstated Rp10 juta dan Liabilitas (Utang Gaji) understated Rp10 juta.",
      "Karena gaji akrual tersebut belum dibayarkan secara tunai hingga 31 Desember, tidak ada mutasi Kas sehingga Laporan Arus Kas (metode langsung) dan saldo Kas akhir tetap akurat."
    ]
  },
  {
    "id": "k12-cur-123",
    "conceptKey": "g12:bab5:klasifikasi-aktivitas-operasi-investasi-pendanaan-arus-kas",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Klasifikasi Laporan Arus Kas Perusahaan Jasa",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sepanjang tahun berjalan, Biro Perjalanan \"Lestari\" mencatat lima transaksi tunai: (1) Penerimaan kas dari penjualan tiket & paket tur Rp420 juta, (2) Pembayaran gaji pegawai dan sewa kantor Rp290 juta, (3) Pembelian satu unit bus pariwisata tunai Rp350 juta, (4) Pencairan kredit investasi jangka panjang dari bank Rp300 juta, dan (5) Penarikan Prive tunai oleh pemilik Rp40 juta. Besar arus kas neto dari Aktivitas Operasi, Aktivitas Investasi, dan Aktivitas Pendanaan secara berurutan adalah...",
    "options": [
      "Operasi +Rp130 juta; Investasi −Rp350 juta; Pendanaan +Rp260 juta (kenaikan kas neto +Rp40 juta)",
      "Operasi −Rp220 juta; Investasi +Rp300 juta; Pendanaan −Rp40 juta (kenaikan kas neto +Rp40 juta)",
      "Operasi +Rp90 juta; Investasi −Rp350 juta; Pendanaan +Rp300 juta (kenaikan kas neto +Rp40 juta)",
      "Operasi +Rp130 juta; Investasi −Rp50 juta; Pendanaan −Rp40 juta (kenaikan kas neto +Rp40 juta)",
      "Operasi +Rp420 juta; Investasi −Rp640 juta; Pendanaan +Rp260 juta (kenaikan kas neto +Rp40 juta)"
    ],
    "answerIndex": 0,
    "formulaHint": "Operasi = pendapatan & beban operasional tunai; Investasi = beli/jual aset tetap/investasi jangka panjang; Pendanaan = utang bank jangka panjang, setoran modal, prive/dividen.",
    "solution": [
      "Aktivitas Operasi = Penerimaan pelanggan Rp420 jt − Pembayaran gaji & sewa Rp290 jt = +Rp130 juta.",
      "Aktivitas Investasi = Pembelian aset tetap bus pariwisata = −Rp350 juta.",
      "Aktivitas Pendanaan = Pencairan kredit bank jangka panjang (+Rp300 jt) − Penarikan Prive pemilik (Rp40 jt) = +Rp260 juta. Cek total perubahan kas = +130 − 350 + 260 = +Rp40 juta."
    ]
  },
  {
    "id": "k12-cur-124",
    "conceptKey": "g12:bab5:jurnal-penutup-pada-kondisi-rugi-bersih-dan-prive",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 5: Jurnal Penutup Saat Rugi)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun pertama operasinya, Jasa Cuci Mobil \"Kilau\" mencatat Total Pendapatan Jasa Rp74.000.000, Total Beban Usaha Rp92.000.000, dan Prive Pemilik Rp7.000.000. Ayat Jurnal Penutup yang tepat untuk menutup akun Ikhtisar Laba Rugi dan akun Prive ke akun Modal adalah...",
    "options": [
      "Debit Modal Rp92.000.000 / Kredit Pendapatan Jasa Rp74.000.000, Kredit Prive Rp18.000.000",
      "Debit Modal Rp18.000.000 / Kredit Ikhtisar Laba Rugi Rp18.000.000; serta Debit Modal Rp7.000.000 / Kredit Prive Rp7.000.000",
      "Debit Ikhtisar Laba Rugi Rp18.000.000 / Kredit Modal Rp18.000.000; serta Debit Modal Rp7.000.000 / Kredit Prive Rp7.000.000",
      "Debit Modal Rp18.000.000 / Kredit Ikhtisar Laba Rugi Rp18.000.000; serta Debit Prive Rp7.000.000 / Kredit Modal Rp7.000.000",
      "Debit Ikhtisar Laba Rugi Rp25.000.000 / Kredit Modal Rp25.000.000 (menggabungkan rugi dan prive sekaligus)"
    ],
    "answerIndex": 1,
    "formulaHint": "Setelah Pendapatan (K 74 jt) dan Beban (D 92 jt) ditutup ke Ikhtisar Laba Rugi, saldo Ikhtisar Laba Rugi berada di sisi Debit Rp18 jt (Rugi). Untuk menolkannya, Ikhtisar LR dikredit dan Modal didebit!",
    "solution": [
      "Penutupan Pendapatan mengkredit Ikhtisar LR Rp74 jt; penutupan Beban mendebit Ikhtisar LR Rp92 jt → saldo Ikhtisar LR bersaldo Debit Rp18.000.000 (mencerminkan Rugi Bersih).",
      "Untuk menolkan Ikhtisar Laba Rugi sekaligus menurunkan modal pemilik, jurnal penutup ke-3 adalah Debit Modal Rp18.000.000 dan Kredit Ikhtisar Laba Rugi Rp18.000.000.",
      "Penutupan Prive (bersaldo normal Debit Rp7 juta) dilakukan dengan jurnal penutup ke-4: Debit Modal Rp7.000.000 dan Kredit Prive Rp7.000.000 (total penurunan modal Rp25 juta)."
    ]
  },
  {
    "id": "k12-cur-125",
    "conceptKey": "g12:bab5:perbandingan-kinerja-npm-dan-roe-dua-cabang-jasa",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Analisis Laporan Keuangan - Perbandingan NPM dan ROE",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan Pendapatan Jasa, Laba Bersih, dan Ekuitas Akhir antara Cabang Barat dan Cabang Timur PT Jasa Kurir Nusantara. Jika direksi ingin menilai efisiensi margin laba (Net Profit Margin / NPM) dan efektivitas pemanfaatan modal pemilik (Return on Equity / ROE), evaluasi paling tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Kinerja Keuangan Cabang Barat vs Cabang Timur (Rp Juta)",
      "caption": "Cabang Barat: Pendapatan 250, Laba 45, Ekuitas 300; Cabang Timur: Pendapatan 180, Laba 36, Ekuitas 150.",
      "data": {
        "labels": [
          "Pend. Barat",
          "Laba Barat",
          "Ekuit. Barat",
          "Pend. Timur",
          "Laba Timur",
          "Ekuit. Timur"
        ],
        "values": [
          250,
          45,
          300,
          180,
          36,
          150
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Cabang Timur lebih lemah secara operasional karena ROE 15% berada di bawah Cabang Barat yang mencapai 24%",
      "Rasio NPM Cabang Barat mencapai 82% karena beban operasionalnya hanya Rp45 juta",
      "Meskipun omzet dan laba nominal Cabang Barat lebih besar, Cabang Timur lebih unggul secara efisiensi maupun produktivitas modal karena mencatat NPM 20% (vs 18%) dan ROE 24% (vs 15%)",
      "Cabang Barat jauh lebih efisien daripada Cabang Timur pada semua indikator rasio karena laba nominalnya Rp9 juta lebih tinggi",
      "Kedua cabang memiliki efisiensi biaya dan produktivitas modal yang identik karena selisih ekuitas sebanding dengan selisih laba"
    ],
    "answerIndex": 2,
    "formulaHint": "NPM = (Laba Bersih ÷ Pendapatan) × 100%; ROE = (Laba Bersih ÷ Ekuitas) × 100%. Bandingkan kedua rasio secara objektif, jangan hanya terpaku pada nominal Rupiah!",
    "solution": [
      "Cabang Barat: NPM = (45 ÷ 250) × 100% = 18,0% dan ROE = (45 ÷ 300) × 100% = 15,0%.",
      "Cabang Timur: NPM = (36 ÷ 180) × 100% = 20,0% dan ROE = (36 ÷ 150) × 100% = 24,0%.",
      "Dengan demikian, setiap Rp100 pendapatan dan setiap Rp100 modal di Cabang Timur menghasilkan laba bersih lebih tinggi daripada Cabang Barat."
    ]
  },
  {
    "id": "k12-cur-126",
    "conceptKey": "g12:bab5:dampak-lupa-menutup-akun-prive-terhadap-nssp-dan-modal",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Kesalahan Tahap Penutupan Siklus Akuntansi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun, staf akuntansi sudah menutup akun Pendapatan, Beban, dan Ikhtisar Laba Rugi dengan benar, tetapi LUPA membuat jurnal penutup untuk akun Prive pemilik sebesar Rp12.000.000. Evaluasi dampak kesalahan tersebut terhadap keseimbangan Neraca Saldo Setelah Penutupan (NSSP) dan kewajaran saldo Modal Akhir di buku besar adalah...",
    "options": [
      "Laba Bersih tahun berjalan menjadi terlalu tinggi Rp12.000.000 karena Prive seharusnya masuk ke akun Ikhtisar Laba Rugi",
      "Saldo Kas pada awal tahun berikutnya akan kekurangan Rp12.000.000 akibat belum ditutupnya akun Prive",
      "Tidak menimbulkan kesalahan apa pun karena akun Prive memang termasuk akun riil yang saldonya wajib terbawa ke periode berikutnya",
      "NSSP secara matematis tetap seimbang (Debit = Kredit), tetapi penyajiannya keliru karena akun sementara Prive masih muncul bersaldo Debit Rp12.000.000 dan saldo Modal Akhir terlalu tinggi (overstated) Rp12.000.000",
      "NSSP langsung tidak seimbang karena sisi Debit kelebihan Rp12.000.000 dibandingkan sisi Kredit"
    ],
    "answerIndex": 3,
    "formulaHint": "Prive adalah akun sementara (nominal/kontra-ekuitas) bersaldo Debit yang wajib ditutup langsung ke Modal (D Modal / K Prive). Jika lupa ditutup, kedua sisi NSSP sama-sama lebih besar Rp12 jt!",
    "solution": [
      "Jika jurnal penutup Prive (Debit Modal Rp12 jt / Kredit Prive Rp12 jt) terlewat, maka di sisi Debit NSSP masih tercantum saldo Prive Rp12 jt, dan di sisi Kredit NSSP saldo Modal belum berkurang Rp12 jt.",
      "Akibatnya Total Debit dan Total Kredit NSSP tetap sama (seimbang), namun melanggar aturan NSSP karena akun sementara Prive belum bersaldo nol.",
      "Kesalahan ini juga membuat saldo Modal Awal periode berikutnya tercatat terlalu tinggi (overstated) Rp12.000.000 dan saldo Prive tahun lalu bercampur dengan transaksi tahun baru."
    ]
  },
  {
    "id": "k12-cur-127",
    "conceptKey": "g12:bab5:penyusunan-dan-validasi-total-nssp-perusahaan-jasa",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 5: Neraca Saldo Setelah Penutupan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat daftar saldo akun setelah penyesuaian milik Studio Rekaman \"Nada\" (Modal Akhir setelah penutupan telah dihitung sebesar Rp110 juta). Apabila seluruh jurnal penutup telah diposting sempurna, akun mana saja yang MASIH tampil pada Neraca Saldo Setelah Penutupan (NSSP) beserta total keseimbangan NSSP-nya?",
    "media": {
      "type": "table",
      "title": "Daftar Akun Studio Rekaman \"Nada\" per 31 Desember (Rp Juta)",
      "caption": "Saring akun riil (permanen) dari akun nominal/sementara yang bersaldo nol sesudah penutupan.",
      "headers": [
        "Nama Akun",
        "Saldo (Rp Juta)",
        "Nama Akun",
        "Saldo (Rp Juta)"
      ],
      "rows": [
        [
          "Kas",
          "48",
          "Akumulasi Penyusutan",
          "18"
        ],
        [
          "Piutang Usaha",
          "22",
          "Utang Gaji",
          "7"
        ],
        [
          "Sewa Dibayar di Muka",
          "15",
          "Utang Bank",
          "35"
        ],
        [
          "Peralatan Studio",
          "85",
          "Modal Akhir (setelah tutup)",
          "110"
        ],
        [
          "Pendapatan Jasa",
          "90",
          "Beban Gaji",
          "52"
        ],
        [
          "Prive Pemilik",
          "10",
          "—",
          "—"
        ]
      ]
    },
    "options": [
      "Seluruh 11 akun pada tabel tetap tampil dengan Total Debit = Total Kredit = Rp260.000.000",
      "Akun riil ditambah Prive Pemilik dengan Total Debit = Total Kredit = Rp180.000.000",
      "Hanya Kas, Piutang, Peralatan, Utang Bank, dan Modal Akhir dengan Total NSSP Rp155.000.000",
      "Hanya Pendapatan Jasa, Beban Gaji, dan Prive dengan Total NSSP Rp152.000.000",
      "Hanya akun riil (Kas, Piutang, Sewa Dibayar di Muka, Peralatan, Akumulasi Penyusutan, Utang Gaji, Utang Bank, dan Modal Akhir) dengan Total Debit = Total Kredit = Rp170.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "NSSP hanya memuat akun RIIL (Aset, Kontra-Aset, Liabilitas, Modal Akhir). Pendapatan, Beban, dan Prive sudah bersaldo nol setelah jurnal penutup.",
    "solution": [
      "Sesudah jurnal penutup diposting, seluruh akun nominal/sementara (Pendapatan Jasa Rp90 jt, Beban Gaji Rp52 jt, dan Prive Rp10 jt) bersaldo nol sehingga tidak lagi tercantum pada NSSP.",
      "Sisi Debit NSSP (Aset) = Kas (48) + Piutang (22) + Sewa Dibayar di Muka (15) + Peralatan (85) = Rp170.000.000.",
      "Sisi Kredit NSSP (Kontra-Aset, Liabilitas & Modal Akhir) = Akumulasi Penyusutan (18) + Utang Gaji (7) + Utang Bank (35) + Modal Akhir (110) = Rp170.000.000 (tepat seimbang)."
    ]
  },
  {
    "id": "k12-cur-128",
    "conceptKey": "g12:bab5:mekanisme-jurnal-pembalik-utang-gaji-dan-pembayaran-rutin",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Jurnal Pembalik Akrual Beban Gaji",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 31 Desember 2025, perusahaan membuat AJP: Debit Beban Gaji Rp12.000.000 dan Kredit Utang Gaji Rp12.000.000. Pada awal periode 2 Januari 2026 perusahaan membuat Jurnal Pembalik, lalu pada 4 Januari 2026 membayar gaji mingguan penuh Rp18.000.000 dengan jurnal rutin (Debit Beban Gaji Rp18.000.000 / Kredit Kas Rp18.000.000). Bagaimana bunyi Jurnal Pembalik 2 Januari serta saldo akhir akun Utang Gaji dan Beban Gaji setelah 4 Januari 2026?",
    "options": [
      "Jurnal Pembalik 2 Jan: Debit Utang Gaji Rp12.000.000 / Kredit Beban Gaji Rp12.000.000; setelah 4 Jan, saldo Utang Gaji Rp0 dan saldo Beban Gaji periode 2026 tepat Rp6.000.000 (Debit)",
      "Jurnal Pembalik 2 Jan: Debit Beban Gaji Rp12.000.000 / Kredit Utang Gaji Rp12.000.000; setelah 4 Jan, saldo Beban Gaji Rp30.000.000",
      "Jurnal Pembalik 2 Jan: Debit Utang Gaji Rp18.000.000 / Kredit Kas Rp18.000.000; setelah 4 Jan, saldo Beban Gaji Rp0",
      "Jurnal Pembalik 2 Jan: Debit Utang Gaji Rp12.000.000 / Kredit Ikhtisar Laba Rugi Rp12.000.000; setelah 4 Jan, saldo Beban Gaji Rp18.000.000",
      "Jurnal Pembalik 2 Jan: Debit Kas Rp12.000.000 / Kredit Utang Gaji Rp12.000.000; setelah 4 Jan, saldo Beban Gaji Rp6.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Jurnal Pembalik membalik persis sisi Debit dan Kredit dari AJP akrual. Tujuannya agar saat pembayaran kas rutin dilakukan (D Beban Gaji 18 jt), selisih buku besarnya otomatis tepat sebesar beban periode baru (18 − 12 = 6 jt).",
    "solution": [
      "Jurnal Pembalik tanggal 2 Januari membalik AJP 31 Desember: Debit Utang Gaji Rp12.000.000 dan Kredit Beban Gaji Rp12.000.000. Akibatnya akun Utang Gaji langsung menjadi Rp0 dan akun Beban Gaji tahun 2026 diawali saldo Kredit Rp12.000.000.",
      "Ketika pada 4 Januari kasir mencatat pembayaran rutin Debit Beban Gaji Rp18.000.000 / Kredit Kas Rp18.000.000, buku besar Beban Gaji otomatis terselisih: Debit Rp18 jt − Kredit Rp12 jt = Debit Rp6.000.000.",
      "Angka Rp6.000.000 tersebut tepat mencerminkan beban gaji milik tahun 2026 tanpa mengharuskan kasir memecah porsi Desember dan Januari secara manual."
    ]
  },
  {
    "id": "k12-cur-129",
    "conceptKey": "g12:bab5:identifikasi-ajp-yang-dilarang-dibuatkan-jurnal-pembalik",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kriteria AJP yang Tidak Memerlukan Jurnal Pembalik",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut menggambarkan aturan penyaringan AJP untuk penyusunan Jurnal Pembalik di awal periode akuntansi baru. Di antara lima AJP berikut, pasangan yang TIDAK BOLEH dibuatkan Jurnal Pembalik karena justru akan merusak saldo akun riil atau meniadakan akumulasi aset tetap adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Penyaringan AJP yang Memerlukan vs Tidak Memerlukan Jurnal Pembalik",
      "caption": "Hanya AJP yang memunculkan akun riil baru (utang/piutang akrual atau deferal pendekatan beban/pendapatan) yang dibalik.",
      "data": {
        "steps": [
          "Periksa AJP 31 Desember",
          "Akrual Utang/Piutang → Boleh Dibalik",
          "Deferal Pendekatan Beban/Pendapatan → Boleh Dibalik",
          "Penyusutan & Pendekatan Harta/Utang → JANGAN Dibalik"
        ]
      }
    },
    "options": [
      "Seluruh AJP yang melibatkan kata \"Beban\" wajib dibalik tanpa terkecuali agar buku besar bersih",
      "AJP Penyusutan Aset Tetap (D Beban Penyusutan / K Akumulasi Penyusutan) dan AJP Sewa Dibayar di Muka yang awal pencatatannya memakai Pendekatan Harta (D Beban Sewa / K Sewa Dibayar di Muka)",
      "AJP Utang Gaji Akrual (D Beban Gaji / K Utang Gaji) dan AJP Piutang Bunga Akrual (D Piutang Bunga / K Pendapatan Bunga)",
      "AJP Asuransi Dibayar di Muka pendekatan Beban (D Asuransi Dibayar di Muka / K Beban Asuransi) dan AJP Utang Listrik Akrual",
      "AJP Pendapatan Diterima di Muka pendekatan Pendapatan (D Pendapatan Jasa / K Pendapatan Diterima di Muka) dan AJP Piutang Jasa"
    ],
    "answerIndex": 1,
    "formulaHint": "Jurnal pembalik bersifat opsional dan HANYA untuk 4 jenis AJP: (1) Beban akrual/utang, (2) Pendapatan akrual/piutang, (3) Beban dibayar di muka pendekatan beban, (4) Pendapatan diterima di muka pendekatan pendapatan.",
    "solution": [
      "AJP Penyusutan tidak boleh dibalik karena Akumulasi Penyusutan harus terus terakumulasi sepanjang umur aset; membaliknya justru menghapus penyusutan tahun lalu dan membuat beban penyusutan bersaldo kredit.",
      "AJP Sewa Dibayar di Muka pendekatan Harta (D Beban Sewa / K Sewa Dibayar di Muka) juga tidak boleh dibalik karena tidak memunculkan akun riil baru; membaliknya akan mengembalikan nilai sewa yang sudah hangus kembali ke aset.",
      "Sebaliknya, empat jenis AJP akrual dan deferal berbasis beban/pendapatan boleh dibalik untuk memudahkan pencatatan rutin periode berikutnya."
    ]
  },
  {
    "id": "k12-cur-130",
    "conceptKey": "g12:bab5:jurnal-pembalik-sewa-dibayar-di-muka-pendekatan-beban",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 5: Jurnal Pembalik Pendekatan Beban)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perusahaan jasa selalu menerapkan kebijakan mencatat pembayaran sewa di muka langsung ke akun Beban Sewa. Pada 31 Desember 2025 dibuat AJP: Debit Sewa Dibayar di Muka Rp15.000.000 / Kredit Beban Sewa Rp15.000.000 (untuk sisa manfaat sewa Januari–Mei 2026). Jurnal Pembalik yang tepat pada 2 Januari 2026 beserta alasan operasionalnya adalah...",
    "options": [
      "Debit Ikhtisar Laba Rugi Rp15.000.000 / Kredit Sewa Dibayar di Muka Rp15.000.000; untuk menutup saldo sewa akhir tahun",
      "Tidak perlu Jurnal Pembalik karena sisa sewa Rp15.000.000 otomatis hilang saat Jurnal Penutup dibuat pada 31 Desember",
      "Debit Beban Sewa Rp15.000.000 / Kredit Sewa Dibayar di Muka Rp15.000.000; agar akun sementara aset Sewa Dibayar di Muka kembali nol dan porsi sewa Rp15 juta otomatis tercatat di Beban Sewa tahun 2026 secara konsisten",
      "Debit Sewa Dibayar di Muka Rp15.000.000 / Kredit Beban Sewa Rp15.000.000; agar saldo aset bertambah dua kali lipat di tahun 2026",
      "Debit Beban Sewa Rp15.000.000 / Kredit Kas Rp15.000.000; untuk menandai sewa telah dibayar ulang di tahun baru"
    ],
    "answerIndex": 2,
    "formulaHint": "AJP pendekatan beban memunculkan akun riil baru (Sewa Dibayar di Muka Rp15 jt). Membaliknya di 2 Januari (D Beban Sewa / K Sewa Dibayar di Muka) menjaga konsistensi pencatatan seluruh beban sewa di akun Beban Sewa.",
    "solution": [
      "Pada 31 Desember, AJP memunculkan akun Sewa Dibayar di Muka Rp15.000.000 yang terbawa ke NSSP awal 2026 karena termasuk akun riil.",
      "Jika dibuat Jurnal Pembalik 2 Januari (Debit Beban Sewa Rp15.000.000 / Kredit Sewa Dibayar di Muka Rp15.000.000), maka akun Sewa Dibayar di Muka kembali nol dan nilai manfaat sewa untuk Januari–Mei 2026 sudah otomatis berada di akun Beban Sewa tahun 2026.",
      "Langkah ini mencegah kelalaian lupa memindahkan Sewa Dibayar di Muka ke Beban Sewa pada akhir tahun 2026 dan menjaga konsistensi kebijakan pendekatan beban."
    ]
  },
  {
    "id": "k12-cur-131",
    "conceptKey": "g12:bab5:rekayasa-balik-modal-awal-dari-neraca-akhir-dan-laba-rugi",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Penelusuran Modal Awal dari Laporan Keuangan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Laporan Posisi Keuangan (Neraca) per 31 Desember Jasa Konsultan Teknik \"Mandiri\" melaporkan Total Aset Rp410.000.000 dan Total Liabilitas Rp145.000.000. Dari Laporan Laba Rugi diketahui Total Pendapatan Rp180.000.000 dan Total Beban Rp128.000.000. Catatan perubahan ekuitas mencatat adanya tambahan setoran modal pemilik Rp30.000.000 dan penarikan Prive Rp22.000.000. Berapakah besar Modal Awal perusahaan pada 1 Januari?",
    "options": [
      "Rp235.000.000",
      "Rp213.000.000",
      "Rp183.000.000",
      "Rp205.000.000",
      "Rp265.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Modal Akhir = Total Aset − Total Liabilitas. Laba Bersih = Pendapatan − Beban. Modal Awal = Modal Akhir − Setoran Modal − Laba Bersih + Prive.",
    "solution": [
      "Modal Akhir (31 Desember) = Total Aset Rp410.000.000 − Total Liabilitas Rp145.000.000 = Rp265.000.000.",
      "Laba Bersih = Rp180.000.000 − Rp128.000.000 = Rp52.000.000.",
      "Substitusi ke rumus perubahan ekuitas: Rp265.000.000 = Modal Awal + Rp30.000.000 + Rp52.000.000 − Rp22.000.000 → Rp265.000.000 = Modal Awal + Rp60.000.000 → Modal Awal = Rp205.000.000."
    ]
  },
  {
    "id": "k12-cur-132",
    "conceptKey": "g12:bab5:desain-kebijakan-prive-vs-akumulasi-modal-jangka-panjang",
    "grade": 12,
    "chapter": "Bab 5: Laporan Keuangan, Jurnal Penutup & Pembalik Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Keberlanjutan Ekuitas & Batas Penarikan Prive",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Grafik garis berikut memperlihatkan tren saldo Modal Akhir sebuah perusahaan jasa selama 4 tahun (2022–2025) yang terus tergerus dari Rp200 juta turun ke Rp178 juta, padahal perusahaan selalu membukukan Laba Bersih positif stabil Rp40 juta setiap tahun (tanpa setoran modal baru). Penyebab tergerusnya modal serta kebijakan batas maksimum Prive tahun 2026 agar Modal Akhir dapat tumbuh minimal 10% (naik Rp17,8 juta) dengan proyeksi Laba Bersih tetap Rp40 juta adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Penurunan Modal Akhir Meskipun Laba Bersih Stabil Rp40 Juta/Tahun (Rp Juta)",
      "caption": "Prive tahunan meningkat terus: 2022 (Rp25 jt), 2023 (Rp42 jt), 2024 (Rp55 jt), 2025 (Rp60 jt).",
      "data": {
        "labels": [
          "Awal 2022",
          "Akhir 2022",
          "Akhir 2023",
          "Akhir 2024",
          "Akhir 2025"
        ],
        "values": [
          200,
          215,
          213,
          198,
          178
        ],
        "unit": " jt",
        "yLabel": "Modal Akhir (Rp Juta)"
      }
    },
    "options": [
      "Modal tergerus karena laba Rp40 juta tidak pernah ditutup ke Modal; pemilik tetap bebas menarik Prive Rp50 juta asalkan perusahaan meminjam kas dari bank",
      "Penurunan modal disebabkan oleh penyusutan kas; agar modal tumbuh 10% di 2026, pemilik cukup menaikkan Prive menjadi Rp40 juta tepat sama dengan laba",
      "Untuk menaikkan Modal Akhir sebesar Rp17,8 juta, batas maksimum Prive tahun 2026 adalah Rp35 juta",
      "Modal Akhir tidak dipengaruhi oleh Prive sehingga perusahaan wajib menaikkan tarif jasa tanpa perlu membatasi penarikan pribadi pemilik",
      "Modal tergerus karena penarikan Prive pada 2023–2025 melampaui Laba Bersih (konsumsi modal inti); untuk tumbuh minimal 10% (+Rp17,8 juta) pada 2026, Prive maksimal harus dibatasi tidak melebihi Rp22,2 juta (Rp40 juta − Rp17,8 juta)"
    ],
    "answerIndex": 4,
    "formulaHint": "Perubahan Modal = Laba Bersih − Prive. Jika Prive > Laba Bersih, modal inti usaha menyusut! Target Prive Maks = Proyeksi Laba − Target Kenaikan Modal.",
    "solution": [
      "Sepanjang 2023–2025, Prive berturut-turut Rp42 jt, Rp55 jt, dan Rp60 jt selalu melebihi Laba Bersih Rp40 jt/tahun, sehingga terjadi disinvestasi (modal turun Rp2 jt di 2023, Rp15 jt di 2024, dan Rp20 jt di 2025 hingga tersisa Rp178 juta).",
      "Agar Modal Akhir 2026 tumbuh minimal 10% dari Rp178 juta (yaitu bertambah Rp17,8 juta menjadi Rp195,8 juta) dengan proyeksi Laba Bersih Rp40 juta, porsi laba yang wajib ditahan minimal Rp17,8 juta.",
      "Dengan demikian, batas maksimum penarikan Prive tahun 2026 = Rp40.000.000 − Rp17.800.000 = Rp22.200.000."
    ]
  },
  {
    "id": "k12-cur-133",
    "conceptKey": "g12:bab6:pelunasan-piutang-dagang-setelah-retur-syarat-3-10-n-30",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Syarat Pembayaran & Retur Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 4 Mei, PD Maju menjual barang dagang secara kredit kepada Toko Jaya senilai Rp30.000.000 dengan syarat pembayaran 3/10, n/30. Pada 7 Mei, Toko Jaya mengembalikan barang cacat senilai Rp4.000.000 yang telah diterbitkan Nota Kreditnya. Pada 13 Mei, Toko Jaya melunasi seluruh sisa tagihannya. Pencatatan yang benar oleh PD Maju pada tanggal 13 Mei beserta jurnal khusus tempat mencatatnya adalah...",
    "options": [
      "Jurnal Penerimaan Kas: Debit Kas Rp25.220.000, Debit Potongan Penjualan Rp780.000; Kredit Piutang Dagang Rp26.000.000",
      "Jurnal Penerimaan Kas: Debit Kas Rp25.100.000, Debit Potongan Penjualan Rp900.000; Kredit Piutang Dagang Rp26.000.000",
      "Jurnal Penerimaan Kas: Debit Kas Rp26.000.000; Kredit Piutang Dagang Rp26.000.000 karena masa potongan 10 hari sudah lewat",
      "Jurnal Penjualan: Debit Kas Rp25.220.000, Debit Potongan Penjualan Rp780.000; Kredit Penjualan Rp26.000.000",
      "Jurnal Pengeluaran Kas: Debit Utang Dagang Rp26.000.000; Kredit Kas Rp25.220.000, Kredit Potongan Pembelian Rp780.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Sisa Piutang setelah retur = Faktur Awal − Retur Penjualan. Cek rentang hari (13 Mei − 4 Mei = 9 hari ≤ 10 hari → berhak diskon 3%). Potongan dihitung dari SISA piutang, bukan faktur awal.",
    "solution": [
      "Setelah retur barang cacat Rp4.000.000 pada 7 Mei, saldo Piutang Dagang Toko Jaya berkurang menjadi Rp30.000.000 − Rp4.000.000 = Rp26.000.000.",
      "Pelunasan tanggal 13 Mei berjarak 9 hari sejak tanggal faktur 4 Mei (masih dalam batas 10 hari pada syarat 3/10, n/30), sehingga berhak atas potongan 3% × Rp26.000.000 = Rp780.000.",
      "Kas yang diterima = Rp26.000.000 − Rp780.000 = Rp25.220.000; dicatat pada Jurnal Penerimaan Kas: Debit Kas Rp25.220.000, Debit Potongan Penjualan Rp780.000, dan Kredit Piutang Dagang Rp26.000.000."
    ]
  },
  {
    "id": "k12-cur-134",
    "conceptKey": "g12:bab6:klasifikasi-lima-transaksi-dagang-ke-jurnal-khusus",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Klasifikasi Transaksi ke Lima Jurnal Khusus",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Cermati lima transaksi harian PD Sembako \"Sentosa\" pada tabel berikut. Pasangan klasifikasi buku jurnal yang 100% tepat untuk seluruh transaksi (1) hingga (5) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Transaksi Harian PD Sembako \"Sentosa\"",
      "caption": "Bedakan transaksi kredit berulang, tunai masuk, tunai keluar, dan transaksi memorial.",
      "headers": [
        "No",
        "Uraian Transaksi Dagang"
      ],
      "rows": [
        [
          "(1)",
          "Membeli rak display toko (Peralatan) secara kredit Rp12.000.000 dari PT Rakindo"
        ],
        [
          "(2)",
          "Mengirim Nota Debet atas pengembalian barang dagang rusak senilai Rp3.000.000 (pembelian kredit)"
        ],
        [
          "(3)",
          "Menjual barang dagang secara tunai Rp15.000.000 kepada pembeli eceran"
        ],
        [
          "(4)",
          "Membayar gaji karyawan toko Rp8.500.000 via transfer bank"
        ],
        [
          "(5)",
          "Menjual barang dagang secara kredit Rp22.000.000 syarat 2/10, n/30 kepada Toko Rina"
        ]
      ]
    },
    "options": [
      "(1) Jurnal Pembelian, (2) Jurnal Umum, (3) Jurnal Penjualan, (4) Jurnal Pengeluaran Kas, (5) Jurnal Penerimaan Kas",
      "(1) Jurnal Pembelian, (2) Jurnal Umum, (3) Jurnal Penerimaan Kas, (4) Jurnal Pengeluaran Kas, (5) Jurnal Penjualan",
      "(1) Jurnal Umum, (2) Jurnal Pembelian, (3) Jurnal Penjualan, (4) Jurnal Pengeluaran Kas, (5) Jurnal Penjualan",
      "(1) Jurnal Pembelian, (2) Jurnal Pengeluaran Kas, (3) Jurnal Penerimaan Kas, (4) Jurnal Umum, (5) Jurnal Penjualan",
      "(1) Jurnal Pengeluaran Kas, (2) Jurnal Umum, (3) Jurnal Penjualan, (4) Jurnal Pengeluaran Kas, (5) Jurnal Penerimaan Kas"
    ],
    "answerIndex": 1,
    "formulaHint": "Jurnal Pembelian (pembelian barang/aset kredit), Jurnal Penjualan (penjualan barang dagang kredit), JKM (semua kas masuk), JKK (semua kas keluar), Jurnal Umum (retur kredit, koreksi, AJP, penutup).",
    "solution": [
      "(1) Pembelian aset/peralatan secara kredit dicatat pada Jurnal Pembelian (kolom serba-serbi Debit Peralatan / Kredit Utang Usaha).",
      "(2) Retur pembelian atas transaksi kredit tidak melibatkan kas sehingga dicatat pada Jurnal Umum (Memorial). (3) Penjualan tunai menghasilkan kas masuk sehingga dicatat pada Jurnal Penerimaan Kas, bukan Jurnal Penjualan.",
      "(4) Pembayaran gaji mengeluarkan kas sehingga dicatat pada Jurnal Pengeluaran Kas, dan (5) penjualan barang dagang secara kredit dicatat pada Jurnal Penjualan."
    ]
  },
  {
    "id": "k12-cur-135",
    "conceptKey": "g12:bab6:fob-shipping-point-talangan-ongkir-dan-basis-potongan",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Syarat FOB Shipping Point & Talangan Biaya Angkut",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada 5 Juni, PT Grosir Nusantara menjual barang dagang senilai Rp40.000.000 kepada Toko Ritel dengan syarat 2/10, n/30 dan syarat penyerahan FOB Shipping Point. Ongkos angkut ekspedisi Rp1.500.000 dibayarkan terlebih dahulu oleh PT Grosir dan ditambahkan ke faktur tagihan sehingga total tagihan sebesar Rp41.500.000. Apabila Toko Ritel melunasi seluruh tagihan pada 12 Juni, besar potongan tunai dan jumlah kas yang harus dibayar Toko Ritel adalah...",
    "options": [
      "Tidak ada potongan tunai karena adanya biaya angkut menggugurkan syarat 2/10, n/30 sehingga kas dibayar Rp41.500.000",
      "Potongan tunai Rp1.500.000 dan kas yang dibayar sebesar Rp40.000.000",
      "Potongan tunai Rp800.000 (dihitung hanya dari harga barang Rp40.000.000) dan kas yang dibayar sebesar Rp40.700.000",
      "Potongan tunai Rp830.000 (dihitung dari total tagihan Rp41.500.000) dan kas yang dibayar sebesar Rp40.670.000",
      "Potongan tunai Rp800.000 dan kas yang dibayar sebesar Rp39.200.000 karena ongkos angkut ditanggung penjual"
    ],
    "answerIndex": 2,
    "formulaHint": "Pada FOB Shipping Point, ongkos angkut menjadi beban pembeli. Jika ditalangi penjual pada faktur, potongan tunai (cash discount) HANYA dihitung dari harga bersih barang, TIDAK berlaku atas ongkos angkut.",
    "solution": [
      "Syarat FOB Shipping Point menempatkan tanggung jawab ongkos angkut Rp1.500.000 pada pembeli (Toko Ritel). Karena ditalangi PT Grosir, pembeli wajib mengganti penuh Rp1.500.000 tersebut.",
      "Pelunasan pada 12 Juni (7 hari setelah 5 Juni) masih dalam masa potongan 10 hari, namun diskon 2% hanya berlaku atas harga barang dagang: 2% × Rp40.000.000 = Rp800.000 (tidak termasuk ongkos angkut ekspedisi).",
      "Total kas yang dibayar Toko Ritel = (Rp40.000.000 − Rp800.000) + Rp1.500.000 = Rp40.700.000."
    ]
  },
  {
    "id": "k12-cur-136",
    "conceptKey": "g12:bab6:rekapitulasi-jurnal-pengeluaran-kas-dan-uji-keseimbangan",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Rekapitulasi Jurnal Khusus)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memperlihatkan ringkasan jumlah kolom Jurnal Pengeluaran Kas (JKK) PD Mitra Niaga pada akhir bulan Agustus sebelum diposting ke Buku Besar Utama, dengan nilai kolom Potongan Pembelian (X) yang terhapus. Besar nilai Potongan Pembelian (X) dan prosedur posting rekapitulasi kolom Serba-Serbi yang benar adalah...",
    "media": {
      "type": "table",
      "title": "Rekapitulasi Kolom Jurnal Pengeluaran Kas — PD Mitra Niaga (Rp Juta)",
      "caption": "Uji keseimbangan Total Debit = Total Kredit sebelum seluruh rekapitulasi diposting.",
      "headers": [
        "Sisi & Nama Kolom JKK",
        "Rincian / Saldo (Rp Juta)"
      ],
      "rows": [
        [
          "Debit — Utang Dagang",
          "45,0"
        ],
        [
          "Debit — Pembelian",
          "28,0"
        ],
        [
          "Debit — Serba-Serbi (Beban Gaji 14,0 + Beban Angkut Pembelian 3,0)",
          "17,0"
        ],
        [
          "Kredit — Kas",
          "88,2"
        ],
        [
          "Kredit — Potongan Pembelian",
          "X"
        ]
      ]
    },
    "options": [
      "Potongan Pembelian (X) sebesar Rp15.200.000; kolom Serba-Serbi diposting ke sisi Kredit Buku Besar Utama",
      "Potongan Pembelian (X) sebesar Rp3.000.000; kolom Kas tidak perlu diposting ke Buku Besar Utama",
      "Potongan Pembelian (X) sebesar Rp2.800.000; Utang Dagang dan Pembelian digabung menjadi satu akun saat posting",
      "Potongan Pembelian (X) sebesar Rp1.800.000; kolom Serba-Serbi tidak diposting sebagai satu akun gabungan melainkan diposting terpisah ke akun Beban Gaji Rp14 juta dan Beban Angkut Pembelian Rp3 juta",
      "Potongan Pembelian (X) sebesar Rp1.800.000; seluruh Rp17 juta diposting sekaligus ke satu akun tunggal bernama \"Akun Serba-Serbi\""
    ],
    "answerIndex": 3,
    "formulaHint": "Total Debit JKK (Utang Dagang + Pembelian + Serba-Serbi) = Total Kredit JKK (Kas + Potongan Pembelian). Kolom serba-serbi selalu diposting per masing-masing kode akun aslinya.",
    "solution": [
      "Total sisi Debit JKK = Utang Dagang Rp45,0 jt + Pembelian Rp28,0 jt + Serba-Serbi Rp17,0 jt = Rp90.000.000.",
      "Agar rekapitulasi seimbang dengan Total Kredit Rp90.000.000, maka Potongan Pembelian (X) = Rp90.000.000 − Rp88.200.000 = Rp1.800.000.",
      "Saat posting ke Buku Besar Utama, kolom khusus diposting dari totalnya, sedangkan kolom Serba-Serbi wajib diurai dan diposting ke buku besar masing-masing akunnya (Debit Beban Gaji Rp14 jt dan Debit Beban Angkut Pembelian Rp3 jt)."
    ]
  },
  {
    "id": "k12-cur-137",
    "conceptKey": "g12:bab6:evaluasi-biaya-implisit-melewatkan-diskon-2-10-n-30",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & Manajemen Keuangan — Analisis Biaya Implisit Diskon Tunai",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PD Elektronik \"Prima\" membeli persediaan senilai Rp100.000.000 dengan syarat pembayaran 2/10, n/30. Pada hari ke-10 saldo kas sedang menipis, tetapi perusahaan memiliki fasilitas kredit modal kerja dari bank dengan bunga efektif 12% per tahun yang dapat ditarik dan dilunasi kapan saja. Ditinjau dari biaya implisit tahunan melewatkan potongan tunai (basis 360 hari), keputusan manajemen keuangan yang paling rasional adalah...",
    "options": [
      "Membiarkan masa potongan hangus dan membayar penuh pada hari ke-30 karena bunga kredit bank 12% lebih besar daripada angka potongan 2%",
      "Menunda pembayaran hingga hari ke-30 karena kredit pemasok pada syarat 2/10, n/30 selalu bebas biaya finansial selama 30 hari penuh",
      "Kedua pilihan menghasilkan biaya keuangan yang sama persis sebesar Rp2.000.000 dalam 20 hari",
      "Meminta pemasok membatalkan faktur karena diskon 2% setara dengan biaya bunga 2% per tahun",
      "Menarik fasilitas kredit bank (12%/tahun) untuk melunasi pemasok pada hari ke-10 dan mengambil potongan 2%, karena melewatkan diskon 2% demi penundaan 20 hari setara dengan biaya pinjaman sangat mahal sekitar 36,7% per tahun"
    ],
    "answerIndex": 4,
    "formulaHint": "Biaya implisit tahunan melewatkan diskon = [Diskon% ÷ (100% − Diskon%)] × [360 ÷ (Hari Jatuh Tempo − Hari Diskon)]. Bandingkan hasilnya dengan bunga bank 12%/tahun!",
    "solution": [
      "Jika perusahaan melewatkan potongan 2% (Rp2.000.000) agar bisa menunda pembayaran Rp98.000.000 selama 20 hari (hari ke-10 ke hari ke-30), suku bunga tahunan implisitnya = (2 ÷ 98) × (360 ÷ 20) = 0,02041 × 18 ≈ 36,7% per tahun.",
      "Sebaliknya, jika meminjam Rp98.000.000 dari fasilitas bank berbunga 12%/tahun selama 20 hari saja, beban bunganya hanya Rp98.000.000 × 12% × (20 ÷ 360) ≈ Rp653.333.",
      "Dengan mengambil kredit bank untuk mengejar potongan Rp2.000.000, perusahaan menghemat biaya bersih sekitar Rp1.346.667 pada satu transaksi tersebut."
    ]
  },
  {
    "id": "k12-cur-138",
    "conceptKey": "g12:bab6:rekonsiliasi-selisih-buku-besar-utama-vs-pembantu-piutang",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Rekonsiliasi Buku Besar Utama vs Pembantu Piutang",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada akhir bulan, saldo akun pengendali Piutang Dagang di Buku Besar Utama menunjukkan Debit Rp78.500.000, sedangkan rekapitulasi Daftar Saldo Buku Besar Pembantu Piutang tiga pelanggan pada tabel berikut hanya berjumlah Rp74.500.000 (selisih Rp4.000.000). Penyebab paling mungkin dan tindakan koreksi yang tepat adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Saldo Buku Besar Utama vs Pembantu Piutang Dagang",
      "caption": "Total kartu pembantu seluruh debitur wajib selalu sama persis dengan saldo akun kontrol Piutang Dagang.",
      "headers": [
        "Sumber Catatan Piutang",
        "Saldo Debit (Rp)"
      ],
      "rows": [
        [
          "Buku Besar Utama — Akun Kontrol Piutang Dagang",
          "Rp78.500.000"
        ],
        [
          "Buku Pembantu — Toko Abadi",
          "Rp26.000.000"
        ],
        [
          "Buku Pembantu — Toko Berkah",
          "Rp31.500.000"
        ],
        [
          "Buku Pembantu — Toko Ceria",
          "Rp17.000.000"
        ],
        [
          "Total Daftar Saldo Buku Pembantu (3 Debitur)",
          "Rp74.500.000"
        ]
      ]
    },
    "options": [
      "Terdapat faktur penjualan kredit Rp4.000.000 (misalnya kepada Toko Ceria) yang sudah masuk total Jurnal Penjualan ke Buku Besar Utama tetapi terlewat belum diposting ke kartu Buku Pembantu Piutang pelanggan terkait; koreksi dilakukan dengan memposting faktur tersebut ke kartu pembantu terkait",
      "Terdapat retur penjualan kredit Rp4.000.000 yang terlewat dicatat di Jurnal Umum maupun di buku pembantu",
      "Akuntan cukup mengurangi saldo Buku Besar Utama Piutang Dagang Rp4.000.000 tanpa memeriksa faktur penjualan",
      "Selisih Rp4.000.000 menandakan perusahaan memperoleh tambahan laba penjualan tunai Rp4.000.000",
      "Selisih antara Buku Besar Utama dan Buku Pembantu hal wajar karena keduanya memang menggunakan periode pelaporan berbeda"
    ],
    "answerIndex": 0,
    "formulaHint": "Buku Besar Utama (Rp78,5 jt) > Total Buku Pembantu (Rp74,5 jt) sebesar Rp4 jt. Kemungkinan terbesar: debit penjualan kredit Rp4 jt belum masuk ke salah satu kartu pembantu, atau kredit pelunasan Rp4 jt dobel masuk di kartu pembantu.",
    "solution": [
      "Fungsi pengendalian Buku Besar Pembantu adalah mencocokkan (rekonsiliasi) jumlah saldo seluruh debitur terhadap akun kontrol Piutang Dagang di Buku Besar Utama.",
      "Karena Buku Besar Utama lebih besar Rp4.000.000 daripada total Buku Pembantu, indikasi kuatnya adalah ada faktur penjualan kredit Rp4.000.000 yang sudah ikut direkap ke Buku Besar Utama namun terlewat belum dicatat di sisi Debit kartu pembantu pelanggan yang bersangkutan.",
      "Setelah faktur Rp4.000.000 tersebut diposting ke kartu pembantu pelanggan terkait, daftar saldo pembantu naik menjadi Rp78.500.000 dan kembali cocok 100% dengan akun pengendali."
    ]
  },
  {
    "id": "k12-cur-139",
    "conceptKey": "g12:bab6:perbedaan-frekuensi-posting-buku-utama-vs-buku-pembantu",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Posting Buku Besar Utama & Pembantu)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut membandingkan dua jalur pemindahbukuan (posting) dari Jurnal Khusus pada perusahaan dagang bertransaksi tinggi. Alasan operasional mengapa posting ke Buku Besar Pembantu Utang/Piutang dilakukan HARIAN setiap transaksi terjadi, sementara posting ke Buku Besar Utama cukup dilakukan BERKALA (akhir bulan) dari total rekapitulasi adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Dua Jalur Posting Jurnal Khusus pada Perusahaan Dagang",
      "caption": "Pemisahan frekuensi posting menjaga akurasi penagihan harian sekaligus efisiensi pembukuan bulanan.",
      "data": {
        "steps": [
          "Faktur & Bukti Harian",
          "Catat di Jurnal Khusus",
          "Posting Harian → Buku Pembantu",
          "Posting Total Bulanan → Buku Besar Utama"
        ]
      }
    },
    "options": [
      "Karena perusahaan dagang dilarang mencatat transaksi tunai pada Buku Besar Utama sebelum akhir bulan",
      "Agar manajemen dapat langsung memantau batas kredit, tanggal jatuh tempo, dan sisa utang/piutang tiap pelanggan atau pemasok secara real-time setiap hari, sekaligus menghemat ribuan baris posting berulang pada Buku Besar Utama",
      "Karena Buku Besar Pembantu wajib dilampirkan pada surat tagihan pajak harian sedangkan Buku Besar Utama hanya dibuat setahun sekali",
      "Agar angka pada Buku Besar Utama sengaja dibuat berbeda dari Buku Besar Pembantu hingga akhir tahun buku",
      "Karena kolom Jurnal Khusus tidak pernah memuat nama pelanggan maupun nama pemasok secara rinci"
    ],
    "answerIndex": 1,
    "formulaHint": "Buku Pembantu (harian per nama mitra) = kendali penagihan, plafon kredit & jatuh tempo utang real-time. Buku Besar Utama (bulanan dari total kolom) = efisiensi pelaporan keuangan.",
    "solution": [
      "Ketika seorang pelanggan datang hendak melunasi tagihan atau mengajukan pembelian kredit baru di pertengahan bulan, staf penjualan harus langsung mengetahui saldo piutang terakhir pelanggan tersebut — itulah mengapa Buku Pembantu diposting harian.",
      "Demikian pula untuk Buku Pembantu Utang, pencatatan harian mencegah keterlambatan bayar yang menyebabkan hilangnya diskon tunai (misalnya 2/10, n/30).",
      "Sebaliknya, Buku Besar Utama bertujuan menyusun neraca saldo dan laporan keuangan periodik, sehingga memposting total rekapitulasi bulanan jauh lebih efisien dan minim kesalahan salin."
    ]
  },
  {
    "id": "k12-cur-140",
    "conceptKey": "g12:bab6:perbedaan-jurnal-retur-pembelian-periodik-vs-perpetual",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Perbandingan Pencatatan Retur Sistem Periodik vs Perpetual",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PD Bahan Bangunan \"Kokoh\" mengembalikan 50 sak semen yang mengeras senilai Rp5.000.000 kepada pemasok PT Semen Raya atas transaksi pembelian kredit minggu lalu. Perbandingan ayat jurnal di Jurnal Umum yang benar apabila PD \"Kokoh\" menggunakan Sistem Periodik versus Sistem Perpetual adalah...",
    "options": [
      "Periodik: Debit Kas Rp5.000.000 / Kredit Retur Pembelian Rp5.000.000; Perpetual: Debit Kas Rp5.000.000 / Kredit HPP Rp5.000.000",
      "Periodik tidak perlu menjurnal retur; Perpetual mencatat Debit HPP Rp5.000.000 / Kredit Persediaan Rp5.000.000",
      "Periodik: Debit Utang Dagang Rp5.000.000 / Kredit Retur Pembelian Rp5.000.000; Perpetual: Debit Utang Dagang Rp5.000.000 / Kredit Persediaan Barang Dagang Rp5.000.000",
      "Periodik: Debit Utang Dagang Rp5.000.000 / Kredit Persediaan Rp5.000.000; Perpetual: Debit Utang Dagang Rp5.000.000 / Kredit Retur Pembelian Rp5.000.000",
      "Keduanya mencatat identik: Debit Utang Dagang Rp5.000.000 / Kredit Pembelian Rp5.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Periodik menggunakan akun khusus (Pembelian, Retur Pembelian, Potongan Pembelian, Beban Angkut Pembelian). Perpetual TIDAK memakai akun-akun tersebut, melainkan langsung mendebit/mengkredit akun Persediaan Barang Dagang!",
    "solution": [
      "Pada sistem pencatatan Periodik, seluruh mutasi pengembalian barang ke pemasok ditampung pada akun kontra-pembelian sehingga dijurnal: Debit Utang Dagang Rp5.000.000 / Kredit Retur Pembelian & PH Rp5.000.000.",
      "Pada sistem pencatatan Perpetual, buku persediaan diperbarui secara terus-menerus setiap ada barang masuk atau keluar sehingga tidak memakai akun Retur Pembelian, melainkan langsung mengurangi aset persediaan: Debit Utang Dagang Rp5.000.000 / Kredit Persediaan Barang Dagang Rp5.000.000.",
      "Pada kedua sistem, kartu Buku Pembantu Utang milik PT Semen Raya sama-sama dikurangi di sisi Debit sebesar Rp5.000.000."
    ]
  },
  {
    "id": "k12-cur-141",
    "conceptKey": "g12:bab6:perbandingan-batas-potongan-syarat-2-10-eom-vs-2-10-n-30",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perbandingan Termin Pembayaran EOM vs n/30",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 18 Maret, Toko Busana \"Anggun\" membeli barang dagang secara kredit senilai Rp50.000.000 dan baru mampu melunasinya pada 8 April. Bandingkan hak potongan tunai dan jumlah kas yang dibayarkan Toko \"Anggun\" apabila faktur tersebut memakai syarat (A) 2/10, EOM dibandingkan syarat (B) 2/10, n/30!",
    "options": [
      "Pada syarat 2/10, EOM jatuh tempo penuh pada 31 Maret sehingga pembayaran 8 April terkena denda keterlambatan",
      "Pada syarat 2/10, n/30 pembayaran 8 April tetap mendapat diskon Rp1.000.000 karena masih di bawah 30 hari sejak 18 Maret",
      "Pada syarat 2/10, EOM potongan hanya 1% (Rp500.000) karena sudah melewati pergantian bulan kalender",
      "Pada syarat 2/10, EOM, masa diskon berlaku hingga 10 April sehingga pembayaran 8 April tetap memperoleh diskon Rp1.000.000 (kas keluar Rp49.000.000); sedangkan pada 2/10, n/30 masa diskon habis 28 Maret sehingga kas keluar penuh Rp50.000.000",
      "Pada kedua syarat, masa diskon sama-sama sudah berakhir pada 28 Maret sehingga Toko \"Anggun\" wajib membayar penuh Rp50.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "2/10, EOM (End of Month) berarti potongan 2% berlaku apabila dilunasi paling lambat 10 hari SETELAH AKHIR BULAN transaksi (10 April). Sedangkan 2/10, n/30 dihitung 10 hari sejak tanggal faktur (18 + 10 = 28 Maret).",
    "solution": [
      "Pada syarat 2/10, EOM untuk faktur tertanggal 18 Maret, hitungan 10 hari diskon dimulai setelah akhir bulan Maret (31 Maret), sehingga batas akhir diskon jatuh pada 10 April. Pelunasan tanggal 8 April berhak diskon 2% × Rp50 jt = Rp1.000.000 → kas dibayar Rp49.000.000.",
      "Pada syarat 2/10, n/30, batas diskon 10 hari dihitung langsung dari 18 Maret, yakni berakhir 28 Maret. Pembayaran tanggal 8 April (hari ke-21) masih sebelum jatuh tempo 17 April, tetapi diskonnya sudah hangus → bayar penuh Rp50.000.000.",
      "Pemahaman termin EOM sangat penting agar bagian keuangan tidak keliru kehilangan potongan tunai maupun meleset menjadwalkan arus kas."
    ]
  },
  {
    "id": "k12-cur-142",
    "conceptKey": "g12:bab6:analisis-grafik-rekapitulasi-jurnal-penerimaan-kas",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Rekapitulasi Jurnal Penerimaan Kas)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut menyajikan rincian sisi Kredit Jurnal Penerimaan Kas (JKM) PD Karya Makmur selama bulan Oktober (dalam Rp Juta). Apabila dari pelunasan Piutang Dagang Rp180 juta tersebut terdapat pemberian Potongan Penjualan sebesar 2% (Rp3,6 juta), berapakah total nominal Debit Kas yang diposting ke Buku Besar Utama dan total keseimbangan rekapitulasi JKM bulan Oktober?",
    "media": {
      "type": "chart_bar",
      "title": "Rincian Kolom Kredit Jurnal Penerimaan Kas — PD Karya Makmur (Rp Juta)",
      "caption": "Total kredit JKM = Penjualan Tunai (120) + Piutang Dagang (180) + Pendapatan Sewa (15) + Utang Bank (50).",
      "data": {
        "labels": [
          "Penjualan Tunai",
          "Pelunasan Piutang",
          "Pend. Sewa",
          "Pinjaman Bank"
        ],
        "values": [
          120,
          180,
          15,
          50
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Debit Kas sebesar Rp365.000.000 dan total keseimbangan rekapitulasi JKM sebesar Rp368.600.000",
      "Debit Kas sebesar Rp311.400.000 dan total keseimbangan rekapitulasi JKM sebesar Rp315.000.000",
      "Debit Kas sebesar Rp296.400.000 dan total keseimbangan rekapitulasi JKM sebesar Rp300.000.000",
      "Debit Kas sebesar Rp368.600.000 dan total keseimbangan rekapitulasi JKM sebesar Rp365.000.000",
      "Debit Kas sebesar Rp361.400.000 dan total keseimbangan rekapitulasi JKM (Debit = Kredit) sebesar Rp365.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Total Kredit JKM = Penjualan + Piutang Dagang + Serba-serbi (Sewa + Utang Bank). Di sisi Debit JKM: Kas + Potongan Penjualan = Total Kredit JKM.",
    "solution": [
      "Total sisi Kredit JKM = Penjualan Tunai (Rp120 jt) + Piutang Dagang (Rp180 jt) + Serba-serbi (Pendapatan Sewa Rp15 jt + Utang Bank Rp50 jt) = Rp365.000.000.",
      "Karena Potongan Penjualan dicatat di sisi Debit sebesar Rp3.600.000, maka uang tunai masuk (Debit Kas) = Rp365.000.000 − Rp3.600.000 = Rp361.400.000.",
      "Uji keseimbangan rekapitulasi JKM: Total Debit (Kas Rp361,4 jt + Potongan Penjualan Rp3,6 jt = Rp365 jt) = Total Kredit (Rp365 jt)."
    ]
  },
  {
    "id": "k12-cur-143",
    "conceptKey": "g12:bab6:perbedaan-trade-discount-vs-cash-discount-faktur-pembelian",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA — Perlakuan Trade Discount vs Cash Discount",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PD Nusantara membeli grosir barang dagang dengan harga katalog Rp80.000.000. Karena membeli dalam jumlah besar, pemasok memberikan diskon dagang (trade discount) langsung sebesar 15%, dengan syarat pelunasan kredit 2/10, n/30. Apabila PD Nusantara melunasi pada hari ke-8 (sistem periodik), perlakuan akuntansi yang benar pada tanggal pembelian dan tanggal pelunasan adalah...",
    "options": [
      "Saat beli: Debit Pembelian Rp68.000.000 / Kredit Utang Dagang Rp68.000.000 (trade discount tidak dicatat di akun tersendiri); saat lunas: Debit Utang Dagang Rp68.000.000 / Kredit Kas Rp66.640.000, Kredit Potongan Pembelian Rp1.360.000",
      "Saat beli: Debit Pembelian Rp80.000.000 / Kredit Utang Dagang Rp68.000.000, Kredit Potongan Pembelian Rp12.000.000; saat lunas: Debit Utang Dagang Rp68.000.000 / Kredit Kas Rp66.400.000, Kredit Potongan Pembelian Rp1.600.000",
      "Saat beli: Debit Pembelian Rp68.000.000 / Kredit Utang Dagang Rp68.000.000; saat lunas: Debit Utang Dagang Rp68.000.000 / Kredit Kas Rp66.400.000, Kredit Potongan Pembelian Rp1.600.000",
      "Saat beli: Debit Pembelian Rp66.640.000 / Kredit Utang Dagang Rp66.640.000; saat lunas tidak ada akun Potongan Pembelian",
      "Baik trade discount 15% maupun cash discount 2% dijumlahkan menjadi 17% dan langsung memotong harga katalog menjadi Rp66.400.000 di Jurnal Pembelian"
    ],
    "answerIndex": 0,
    "formulaHint": "Trade Discount = potongan harga katalog sebelum faktur (TIDAK dijurnal; langsung kurangi harga: 85% × Rp80 jt = Rp68 jt). Cash Discount = potongan pelunasan cepat atas nilai faktur bersih (2% × Rp68 jt = Rp1,36 jt, DICATAT di Potongan Pembelian).",
    "solution": [
      "Diskon dagang (trade discount) 15% × Rp80.000.000 = Rp12.000.000 hanya penentuan harga jual bersih antara pemasok dan pembeli grosir sehingga tidak dicatat ke buku besar. Nilai faktur resmi = Rp80.000.000 − Rp12.000.000 = Rp68.000.000.",
      "Pada Jurnal Pembelian dicatat: Debit Pembelian Rp68.000.000 dan Kredit Utang Dagang Rp68.000.000.",
      "Saat dilunasi hari ke-8 (dalam masa 2/10), potongan tunai (cash discount) dihitung dari nilai faktur bersih: 2% × Rp68.000.000 = Rp1.360.000, sehingga Kas dibayar = Rp68.000.000 − Rp1.360.000 = Rp66.640.000."
    ]
  },
  {
    "id": "k12-cur-144",
    "conceptKey": "g12:bab6:transaksi-penjualan-aset-tetap-kredit-bukan-jurnal-penjualan",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Batasan Jurnal Penjualan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PD Bahan Pangan \"Sejahtera\" menjual satu unit mobil boks operasional lamanya (nilai buku Rp45.000.000) secara kredit kepada pihak lain dengan harga jual tepat Rp45.000.000 (dibayar 30 hari lagi). Staf baru memasukkan transaksi tersebut ke dalam Jurnal Penjualan. Mengapa penempatan tersebut salah dan di jurnal mana transaksi itu seharusnya dicatat?",
    "options": [
      "Salah karena transaksi tersebut seharusnya dicatat pada Jurnal Pembelian di sisi Kredit",
      "Salah karena Jurnal Penjualan dikhususkan untuk penjualan BARANG DAGANG secara kredit; memasukkan penjualan mobil operasional akan menggelembungkan omzet akun Penjualan dan merusak rasio laba kotor, sehingga wajib dicatat pada Jurnal Umum (Memorial)",
      "Benar karena setiap transaksi penjualan apa pun yang pembayarannya kredit wajib masuk ke Jurnal Penjualan",
      "Salah karena penjualan aset tetap secara kredit wajib dicatat pada Jurnal Penerimaan Kas terlebih dahulu",
      "Salah karena penjualan mobil bekas tidak boleh dicatat sebelum pembeli melunasi seluruh uangnya 30 hari kemudian"
    ],
    "answerIndex": 1,
    "formulaHint": "Jurnal Penjualan (hanya 1 pasang kolom utama: D Piutang Dagang / K Penjualan) HANYA untuk penjualan barang dagang kredit. Penjualan aset tetap secara kredit masuk Jurnal Umum (D Piutang Lain-lain / K Kendaraan).",
    "solution": [
      "Jurnal Penjualan pada perusahaan dagang dirancang khusus hanya menampung penjualan barang dagang secara kredit sehingga totalnya langsung diposting ke Kredit akun Penjualan dan Debit Piutang Dagang.",
      "Mobil boks operasional adalah Aset Tetap, bukan barang dagang. Jika dimasukkan ke Jurnal Penjualan, total Penjualan (omzet) akan overstated Rp45 juta dan akun Kendaraan tidak berkurang di buku besar.",
      "Oleh karena itu, pelepasan aset tetap secara kredit wajib dicatat di Jurnal Umum (Memorial) dengan mendebit Piutang Lain-lain (serta Akumulasi Penyusutan) dan mengkredit Kendaraan."
    ]
  },
  {
    "id": "k12-cur-145",
    "conceptKey": "g12:bab6:jurnal-penjualan-dan-retur-ganda-sistem-perpetual",
    "grade": 12,
    "chapter": "Bab 6: Siklus Akuntansi Dagang — Jurnal Khusus & Buku Besar Pembantu",
    "subchapter_code": "12.02.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pencatatan Sistem Perpetual Penjualan & Retur Barang Layak Jual",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Diagram alur berikut menunjukkan transaksi penjualan kredit barang dagang senilai Rp24.000.000 (HPP Rp16.500.000) pada sistem Perpetual, yang tiga hari kemudian diikuti pengembalian (retur) sebagian barang layak jual senilai harga jual Rp4.000.000 (HPP Rp2.750.000). Rancangan ayat jurnal retur pada sistem Perpetual beserta Laba Kotor bersih dari transaksi pelanggan tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Transaksi Penjualan & Retur pada Sistem Persediaan Perpetual",
      "caption": "Setiap penjualan dan retur barang layak jual selalu menghasilkan dua pasang ayat jurnal (harga jual & HPP).",
      "data": {
        "steps": [
          "Jual Kredit Rp24 jt (HPP Rp16,5 jt)",
          "Retur Layak Jual Rp4 jt (HPP Rp2,75 jt)",
          "Catat 2 Pasang Jurnal Retur",
          "Hitung Laba Kotor Bersih"
        ]
      }
    },
    "options": [
      "Jurnal Retur: (1) Debit Penjualan Rp4.000.000 / Kredit Kas Rp4.000.000 dan (2) Debit Persediaan Rp4.000.000 / Kredit HPP Rp4.000.000; Laba Kotor bersih Rp7.500.000",
      "Jurnal Retur hanya membalik HPP sebesar Rp2.750.000 tanpa mengurangi Piutang Dagang; Laba Kotor bersih Rp10.250.000",
      "Jurnal Retur: (1) Debit Retur Penjualan Rp4.000.000 / Kredit Piutang Dagang Rp4.000.000 dan (2) Debit Persediaan Barang Dagang Rp2.750.000 / Kredit HPP Rp2.750.000; Laba Kotor bersih Rp6.250.000",
      "Jurnal Retur cukup satu pasang: Debit Retur Penjualan Rp4.000.000 / Kredit Piutang Dagang Rp4.000.000; Laba Kotor bersih Rp3.500.000",
      "Jurnal Retur: (1) Debit Retur Penjualan Rp4.000.000 / Kredit Piutang Rp4.000.000 dan (2) Debit HPP Rp2.750.000 / Kredit Persediaan Rp2.750.000; Laba Kotor bersih Rp750.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Saat barang retur layak jual masuk kembali ke gudang (Perpetual): (1) kurangi tagihan (D Retur Penjualan / K Piutang) sebesar harga jual, dan (2) pulihkan stok (D Persediaan / K HPP) sebesar HPP-nya.",
    "solution": [
      "Pada sistem Perpetual, retur barang layak jual wajib dicatat dalam dua pasang jurnal: pertama mengakui pengurangan penjualan/piutang (Debit Retur Penjualan Rp4.000.000 / Kredit Piutang Dagang Rp4.000.000), kedua mengembalikan barang ke gudang sekaligus mengurangi HPP (Debit Persediaan Barang Dagang Rp2.750.000 / Kredit HPP Rp2.750.000).",
      "Penjualan Bersih transaksi = Rp24.000.000 − Rp4.000.000 = Rp20.000.000; HPP Bersih transaksi = Rp16.500.000 − Rp2.750.000 = Rp13.750.000.",
      "Laba Kotor bersih yang dihasilkan = Rp20.000.000 − Rp13.750.000 = Rp6.250.000."
    ]
  },
  {
    "id": "k12-cur-146",
    "conceptKey": "g12:bab7:perhitungan-lengkap-pembelian-bersih-btud-hpp-laba-kotor",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Perhitungan HPP & Laba Kotor)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat ikhtisar data perdagangan PD Sembako \"Makmur\" sepanjang tahun 2025. Dengan memisahkan secara cermat komponen Harga Pokok Penjualan (HPP) dari beban operasional, besar Pembelian Bersih, Barang Tersedia Untuk Dijual (BTUD), HPP, dan Laba Kotor PD \"Makmur\" secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Data Akun Perdagangan PD Sembako \"Makmur\" Tahun 2025 (Rp Juta)",
      "caption": "Perhatikan perbedaan Beban Angkut Pembelian (masuk HPP) vs Beban Angkut Penjualan (beban operasional).",
      "headers": [
        "Pos Perdagangan",
        "Nilai (Rp Juta)",
        "Pos Perdagangan",
        "Nilai (Rp Juta)"
      ],
      "rows": [
        [
          "Persediaan Awal (1 Jan)",
          "42",
          "Penjualan Bruto",
          "315"
        ],
        [
          "Pembelian Bruto",
          "210",
          "Retur Penjualan",
          "10"
        ],
        [
          "Beban Angkut Pembelian",
          "12",
          "Potongan Penjualan",
          "5"
        ],
        [
          "Retur Pembelian",
          "8",
          "Beban Angkut Penjualan",
          "7"
        ],
        [
          "Potongan Pembelian",
          "6",
          "Persediaan Akhir (31 Des)",
          "50"
        ]
      ]
    },
    "options": [
      "Pembelian Bersih Rp208 juta; BTUD Rp250 juta; HPP Rp200 juta; Laba Kotor Rp115 juta",
      "Pembelian Bersih Rp196 juta; BTUD Rp238 juta; HPP Rp188 juta; Laba Kotor Rp112 juta",
      "Pembelian Bersih Rp208 juta; BTUD Rp258 juta; HPP Rp216 juta; Laba Kotor Rp84 juta",
      "Pembelian Bersih Rp208 juta; BTUD Rp250 juta; HPP Rp200 juta; Laba Kotor Rp100 juta",
      "Pembelian Bersih Rp215 juta; BTUD Rp257 juta; HPP Rp207 juta; Laba Kotor Rp93 juta"
    ],
    "answerIndex": 3,
    "formulaHint": "Pembelian Bersih = Pembelian + Beban Angkut Pembelian − Retur Pembelian − Potongan Pembelian. BTUD = Pers. Awal + Pembelian Bersih. HPP = BTUD − Pers. Akhir. Laba Kotor = Penjualan Bersih − HPP.",
    "solution": [
      "Pembelian Bersih = Rp210 jt + Rp12 jt − Rp8 jt − Rp6 jt = Rp208.000.000 (Beban Angkut Penjualan Rp7 jt dikeluarkan karena merupakan beban operasional penjualan, bukan komponen HPP).",
      "BTUD = Persediaan Awal Rp42 jt + Pembelian Bersih Rp208 jt = Rp250.000.000 → HPP = Rp250 jt − Persediaan Akhir Rp50 jt = Rp200.000.000.",
      "Penjualan Bersih = Rp315 jt − Rp10 jt − Rp5 jt = Rp300.000.000 → Laba Kotor = Rp300 jt − Rp200 jt = Rp100.000.000."
    ]
  },
  {
    "id": "k12-cur-147",
    "conceptKey": "g12:bab7:rekayasa-balik-pembelian-bruto-dari-margin-laba-kotor",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN & OSN Ekonomi - Rekayasa Balik Komponen HPP",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PD Logam \"Utama\" membukukan Penjualan Bersih sebesar Rp450.000.000 dengan rasio Laba Kotor (Gross Profit Margin) tepat 30% dari Penjualan Bersih. Data gudang mencatat Persediaan Awal Rp65.000.000 dan Persediaan Akhir Rp80.000.000. Selain itu diketahui Beban Angkut Pembelian Rp15.000.000, Retur Pembelian Rp12.000.000, dan Potongan Pembelian Rp8.000.000. Berapakah besar HPP dan Pembelian Bruto PD \"Utama\"?",
    "options": [
      "HPP sebesar Rp315.000.000 dan Pembelian Bruto sebesar Rp325.000.000",
      "HPP sebesar Rp315.000.000 dan Pembelian Bruto sebesar Rp330.000.000",
      "HPP sebesar Rp135.000.000 dan Pembelian Bruto sebesar Rp155.000.000",
      "HPP sebesar Rp315.000.000 dan Pembelian Bruto sebesar Rp305.000.000",
      "HPP sebesar Rp315.000.000 dan Pembelian Bruto sebesar Rp335.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Laba Kotor = 30% × Penjualan Bersih → HPP = 70% × Penjualan Bersih. BTUD = HPP + Pers. Akhir → Pembelian Bersih = BTUD − Pers. Awal → Pembelian Bruto = Pembelian Bersih − Angkut + Retur + Potongan.",
    "solution": [
      "Laba Kotor = 30% × Rp450.000.000 = Rp135.000.000, sehingga HPP = Rp450.000.000 − Rp135.000.000 = Rp315.000.000.",
      "BTUD = HPP Rp315 jt + Persediaan Akhir Rp80 jt = Rp395.000.000 → Pembelian Bersih = Rp395 jt − Persediaan Awal Rp65 jt = Rp330.000.000.",
      "Pembelian Bersih = Pembelian Bruto + Angkut (15) − Retur (12) − Potongan (8) → Rp330 jt = Pembelian Bruto − Rp5 jt → Pembelian Bruto = Rp335.000.000."
    ]
  },
  {
    "id": "k12-cur-148",
    "conceptKey": "g12:bab7:komparasi-periodik-fifo-vs-weighted-average-selisih-laba",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Komparatif Penilaian Persediaan FIFO vs Average",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut mencatat data persediaan awal dan pembelian suku cadang motor pada PD \"Otomotif\" selama bulan Maret (total 500 unit; BTUD Rp28.200.000). Hasil stock opname 31 Maret menunjukkan tersisa 120 unit di gudang (380 unit terjual). Apabila menggunakan sistem Periodik, perbandingan nilai Persediaan Akhir, HPP, dan selisih Laba Kotor antara metode FIFO dan Rata-Rata Tertimbang (Weighted Average) adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Persediaan Awal & Pembelian Suku Cadang — Bulan Maret",
      "caption": "Harga beli pemasok meningkat bertahap dari Rp50.000 hingga Rp64.000 per unit.",
      "headers": [
        "Tanggal",
        "Keterangan",
        "Jumlah Unit",
        "Harga/Unit",
        "Total Biaya"
      ],
      "rows": [
        [
          "1 Mar",
          "Persediaan Awal",
          "100 unit",
          "Rp50.000",
          "Rp5.000.000"
        ],
        [
          "9 Mar",
          "Pembelian I",
          "200 unit",
          "Rp55.000",
          "Rp11.000.000"
        ],
        [
          "18 Mar",
          "Pembelian II",
          "150 unit",
          "Rp60.000",
          "Rp9.000.000"
        ],
        [
          "26 Mar",
          "Pembelian III",
          "50 unit",
          "Rp64.000",
          "Rp3.200.000"
        ]
      ]
    },
    "options": [
      "FIFO: Persediaan Akhir Rp7.400.000 & HPP Rp20.800.000; Average: Persediaan Akhir Rp6.768.000 & HPP Rp21.432.000; Laba Kotor FIFO lebih tinggi Rp632.000 dibanding Average",
      "FIFO: Persediaan Akhir Rp6.100.000 & HPP Rp22.100.000; Average: Persediaan Akhir Rp6.768.000 & HPP Rp21.432.000; Laba Kotor Average lebih tinggi Rp668.000",
      "FIFO: Persediaan Akhir Rp7.400.000 & HPP Rp20.800.000; Average: Persediaan Akhir Rp7.080.000 & HPP Rp21.120.000; selisih Rp320.000",
      "FIFO: Persediaan Akhir Rp7.680.000 & HPP Rp20.520.000; Average: Persediaan Akhir Rp6.768.000 & HPP Rp21.432.000; selisih Rp912.000",
      "Kedua metode menghasilkan HPP identik sebesar Rp21.432.000 karena total unit yang terjual sama-sama 380 unit"
    ],
    "answerIndex": 0,
    "formulaHint": "FIFO: 120 unit akhir berasal dari pembelian TERAKHIR (50 unit 26 Mar + 70 unit 18 Mar). Average: Biaya/unit = BTUD ÷ Total Unit (Rp28.200.000 ÷ 500 = Rp56.400/unit).",
    "solution": [
      "Metode FIFO (120 unit sisa berasal dari lapisan terbaru): (50 × Rp64.000) + (70 × Rp60.000) = Rp3.200.000 + Rp4.200.000 = Rp7.400.000 → HPP FIFO = Rp28.200.000 − Rp7.400.000 = Rp20.800.000.",
      "Metode Weighted Average: harga rata-rata = Rp28.200.000 ÷ 500 unit = Rp56.400/unit → Persediaan Akhir = 120 × Rp56.400 = Rp6.768.000 → HPP Average = Rp28.200.000 − Rp6.768.000 = Rp21.432.000.",
      "Karena harga tren naik, HPP FIFO lebih rendah Rp632.000 (Rp21.432.000 − Rp20.800.000) sehingga Laba Kotor FIFO lebih tinggi Rp632.000 dibandingkan Average."
    ]
  },
  {
    "id": "k12-cur-149",
    "conceptKey": "g12:bab7:kartu-persediaan-perpetual-moving-average-april",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Kartu Persediaan Perpetual Moving Average)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "PD Mesin Jahit \"Rapi\" mencatat stoknya menggunakan Sistem Perpetual metode Rata-Rata Bergerak (Moving Average) dengan mutasi bulan April pada tabel berikut. Berapakah harga pokok rata-rata per unit setelah pembelian 20 April, Total HPP seluruh penjualan bulan April, dan nilai Persediaan Akhir per 30 April?",
    "media": {
      "type": "table",
      "title": "Mutasi Barang Dagang PD \"Rapi\" Bulan April (Perpetual Moving Average)",
      "caption": "Biaya rata-rata per unit dihitung ulang setiap kali terjadi transaksi pembelian baru.",
      "headers": [
        "Tanggal",
        "Transaksi",
        "Kuantitas",
        "Harga Beli / Unit"
      ],
      "rows": [
        [
          "1 Apr",
          "Persediaan Awal",
          "40 unit",
          "Rp100.000"
        ],
        [
          "5 Apr",
          "Pembelian",
          "60 unit",
          "Rp120.000"
        ],
        [
          "12 Apr",
          "Penjualan",
          "70 unit",
          "—"
        ],
        [
          "20 Apr",
          "Pembelian",
          "50 unit",
          "Rp128.000"
        ],
        [
          "28 Apr",
          "Penjualan",
          "40 unit",
          "—"
        ]
      ]
    },
    "options": [
      "Rata-rata 20 Apr Rp122.000/unit; Total HPP April Rp12.480.000; Persediaan Akhir Rp5.120.000",
      "Rata-rata 20 Apr Rp122.000/unit; Total HPP April Rp12.720.000; Persediaan Akhir Rp4.880.000",
      "Rata-rata 20 Apr Rp117.333/unit; Total HPP April Rp12.906.667; Persediaan Akhir Rp4.693.333",
      "Rata-rata 20 Apr Rp120.000/unit; Total HPP April Rp12.640.000; Persediaan Akhir Rp4.960.000",
      "Rata-rata 20 Apr Rp124.000/unit; Total HPP April Rp12.800.000; Persediaan Akhir Rp4.800.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Hitung rata-rata baru tepat setelah tiap pembelian: (Saldo Nilai Lama + Nilai Beli Baru) ÷ (Unit Lama + Unit Baru). Gunakan rata-rata terbaru tersebut sebagai HPP saat penjualan berikutnya.",
    "solution": [
      "Setelah pembelian 5 Apr: (40 × Rp100.000 + 60 × Rp120.000) ÷ 100 = (Rp4.000.000 + Rp7.200.000) ÷ 100 = Rp112.000/unit. Penjualan 12 Apr (70 unit): HPP = 70 × Rp112.000 = Rp7.840.000; sisa 30 unit senilai Rp3.360.000.",
      "Setelah pembelian 20 Apr (50 × Rp128.000 = Rp6.400.000): total 80 unit bernilai Rp3.360.000 + Rp6.400.000 = Rp9.760.000 → rata-rata bergerak baru = Rp9.760.000 ÷ 80 = Rp122.000/unit.",
      "Penjualan 28 Apr (40 unit): HPP = 40 × Rp122.000 = Rp4.880.000; sisa akhir 40 unit × Rp122.000 = Rp4.880.000. Total HPP April = Rp7.840.000 + Rp4.880.000 = Rp12.720.000 (cek BTUD: 12.720 + 4.880 = Rp17.600.000)."
    ]
  },
  {
    "id": "k12-cur-150",
    "conceptKey": "g12:bab7:rambatan-kesalahan-persediaan-akhir-understated-dua-periode",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA — Analisis Counterbalancing Error Persediaan",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Saat stock opname 31 Desember 2024, satu rak gudang senilai Rp25.000.000 terlewat tidak dihitung sehingga Persediaan Akhir 2024 dicatat terlalu rendah (understated) Rp25.000.000. Pada 31 Desember 2025, seluruh perhitungan fisik persediaan telah akurat 100% dan tidak ada kesalahan lain. Evaluasi dampak kesalahan tersebut terhadap Laba Bersih 2024, Laba Bersih 2025, dan Modal Akhir per 31 Desember 2025 adalah...",
    "options": [
      "Baik Laba Bersih 2024 maupun Laba Bersih 2025 sama-sama terlalu rendah Rp25 juta sehingga Modal Akhir 2025 kurang Rp50 juta",
      "Kesalahan persediaan akhir hanya memengaruhi Neraca tanpa pernah memengaruhi Laba Bersih tahun 2024 maupun 2025",
      "Laba Bersih 2024 terlalu rendah Rp25 juta (HPP 2024 terlalu tinggi), Laba Bersih 2025 terlalu tinggi Rp25 juta (karena Persediaan Awal 2025 terlalu rendah), sedangkan Modal Akhir per 31 Des 2025 kembali tepat karena kesalahan saling meniadakan (counterbalancing)",
      "Laba Bersih 2024 terlalu tinggi Rp25 juta, Laba Bersih 2025 terlalu rendah Rp25 juta, dan Modal Akhir 2025 terlalu rendah Rp25 juta",
      "Laba Bersih 2024 terlalu rendah Rp25 juta, Laba Bersih 2025 tidak terpengaruh sama sekali, dan Modal Akhir 2025 tetap terlalu rendah Rp25 juta"
    ],
    "answerIndex": 2,
    "formulaHint": "HPP = Pers. Awal + Pembelian Bersih − Pers. Akhir. Pers. Akhir 2024 = Pers. Awal 2025! Hubungan Pers. Akhir dengan Laba SEARAH; hubungan Pers. Awal dengan Laba BERLAWANAN arah.",
    "solution": [
      "Tahun 2024: Persediaan Akhir terlalu rendah Rp25 jt (pengurang HPP mengecil) → HPP 2024 terlalu tinggi Rp25 jt → Laba Bersih 2024 terlalu rendah Rp25 jt.",
      "Tahun 2025: Karena Persediaan Akhir 2024 otomatis menjadi Persediaan Awal 2025, Persediaan Awal 2025 terlalu rendah Rp25 jt → HPP 2025 terlalu rendah Rp25 jt → Laba Bersih 2025 terlalu tinggi Rp25 jt.",
      "Secara kumulatif dua tahun pada 31 Des 2025, salah saji −Rp25 jt (2024) dan +Rp25 jt (2025) saling meniadakan sehingga Modal Akhir 2025 kembali tepat, namun analisis perbandingan kinerja laba antar-tahun tetap menyesatkan."
    ]
  },
  {
    "id": "k12-cur-151",
    "conceptKey": "g12:bab7:dampak-deflasi-harga-beli-terhadap-fifo-vs-average",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Metode Penilaian Persediaan Saat Tren Harga Turun",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sepanjang tahun 2025, harga beli komponen panel surya dari pemasok global terus mengalami penurunan konsisten (tren deflasi: Rp100.000/unit di Januari → Rp85.000/unit di Juni → Rp70.000/unit di Desember). Pada kondisi harga terus menurun tersebut, perbandingan dampak metode FIFO versus Rata-Rata Tertimbang (Average) yang paling akurat adalah...",
    "options": [
      "Metode Average menghasilkan Persediaan Akhir lebih rendah daripada FIFO karena memakai harga pembelian terakhir yang paling murah",
      "Pada kondisi deflasi, FIFO menghasilkan nilai Persediaan Akhir tertinggi di Neraca karena menyisakan unit lama berharga Rp100.000",
      "Tren penurunan harga membuat selisih HPP antara FIFO dan Average menghilang menjadi nol",
      "FIFO membebankan lapisan stok lama berharga tinggi terlebih dahulu ke HPP sehingga menghasilkan HPP lebih tinggi, nilai Persediaan Akhir lebih rendah, dan Laba Kotor (serta beban pajak) lebih rendah dibandingkan metode Average",
      "FIFO selalu menghasilkan Laba Kotor lebih tinggi dan HPP lebih rendah dalam segala kondisi tren harga, baik inflasi maupun deflasi"
    ],
    "answerIndex": 3,
    "formulaHint": "Jangan menghafal buta \"FIFO = laba tinggi\"! Cek arah harga: saat harga TURUN, stok masuk duluan (FIFO → HPP) justru paling MAHAL, sedangkan stok terakhir (Persediaan Akhir FIFO) paling MURAH!",
    "solution": [
      "Dalam metode FIFO (First-In, First-Out), unit yang pertama masuk (berharga mahal Rp100.000) dibebankan lebih dulu menjadi HPP, sedangkan unit yang terakhir dibeli (berharga murah Rp70.000) tinggal sebagai Persediaan Akhir.",
      "Sebaliknya, metode Average mencampurkan harga tinggi dan rendah ke biaya rata-rata di tengah, sehingga HPP Average lebih rendah dan Persediaan Akhir Average lebih tinggi daripada FIFO.",
      "Akibatnya pada periode penurunan harga (deflasi), FIFO menghasilkan HPP tertinggi, Persediaan Akhir terendah, dan Laba Kotor terendah dibanding Average — tepat berkebalikan dengan periode inflasi."
    ]
  },
  {
    "id": "k12-cur-152",
    "conceptKey": "g12:bab7:alasan-pelarangan-lifo-dalam-psak-dan-uu-pph",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Standar PSAK Penilaian Persediaan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Standar Akuntansi Keuangan Indonesia (PSAK 202 / konvergensi IFRS) dan UU Pajak Penghasilan hanya memperbolehkan metode Identifikasi Khusus, FIFO, dan Rata-Rata Tertimbang, serta secara tegas MELARANG penggunaan metode LIFO (Last-In, First-Out). Alasan akuntansi dan fiskal paling mendasar di balik pelarangan metode LIFO tersebut adalah...",
    "options": [
      "LIFO tidak dapat dihitung dengan rumus matematika apabila perusahaan memiliki lebih dari dua jenis barang dagang",
      "LIFO selalu membuat beban pajak perusahaan terlalu besar saat inflasi sehingga memberatkan dunia usaha",
      "LIFO mewajibkan perusahaan menjual barang yang sudah kedaluwarsa terlebih dahulu kepada konsumen",
      "LIFO membuat Total Debit Neraca Saldo tidak pernah seimbang dengan Total Kredit pada akhir periode",
      "LIFO menyebabkan nilai Persediaan Akhir di Neraca tercatat menggunakan harga perolehan lama yang sudah usang (tidak mencerminkan nilai ekonomi terkini) serta berpotensi mengecilkan laba kena pajak dan membuka celah manipulasi laba lewat likuidasi lapisan lama"
    ],
    "answerIndex": 4,
    "formulaHint": "LIFO (Last-In, First-Out): stok baru masuk HPP, stok kuno mengendap bertahun-tahun di Neraca → Neraca tidak relevan (understated saat inflasi) dan menyusutkan penerimaan pajak negara.",
    "solution": [
      "Karena LIFO mengasumsikan barang yang terakhir dibeli keluar lebih dulu sebagai HPP, lapisan persediaan bertahun-tahun lalu yang harganya sudah jauh tertinggal akan terus tersimpan di Neraca sehingga mendistorsi nilai aset lancar.",
      "Pada kondisi inflasi umum, LIFO membebankan biaya terbaru tertinggi ke HPP yang menekan laba kena pajak (mengurangi setoran PPh Badan) sekaligus rawan rekayasa laba saat perusahaan sengaja menunda pembelian (LIFO liquidation).",
      "Oleh sebab itu, IFRS/PSAK dan aturan perpajakan Indonesia menyelaraskan penilaian persediaan hanya pada Identifikasi Khusus, FIFO, dan Rata-Rata."
    ]
  },
  {
    "id": "k12-cur-153",
    "conceptKey": "g12:bab7:penentuan-kepemilikan-barang-dalam-perjalanan-dan-konsinyasi",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & Kompetisi Akuntansi — Cut-Off Persediaan & Konsinyasi",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Hasil perhitungan fisik (stock opname) di gudang Toko \"Surya\" per 31 Desember berjumlah Rp180.000.000. Audit pisah batas (cut-off) menemukan tiga kondisi khusus per 31 Desember: (1) Pembelian barang dari pemasok Rp22.000.000 masih dalam perjalanan di kapal dengan syarat FOB Shipping Point, (2) Penjualan kepada pelanggan dengan HPP Rp15.000.000 masih berada di truk ekspedisi dengan syarat FOB Destination Point, dan (3) Barang titipan konsinyasi milik PT Mitra senilai Rp12.000.000 yang ada di etalase ikut terhitung dalam angka Rp180.000.000. Berapakah nilai Persediaan Akhir sah Toko \"Surya\" per 31 Desember?",
    "options": [
      "Rp205.000.000",
      "Rp190.000.000",
      "Rp217.000.000",
      "Rp175.000.000",
      "Rp168.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Persediaan milik kita = Fisik di Gudang + Beli dalam perjalanan (FOB Shipping Point) + Jual dalam perjalanan (FOB Destination Point) − Barang titipan/konsinyasi milik pihak lain yang ikut terhitung.",
    "solution": [
      "(1) Pembelian FOB Shipping Point Rp22.000.000: hak milik berpindah ke Toko Surya sejak barang diserahkan ke kapal pengangkut, sehingga WAJIB ditambahkan (+Rp22 juta).",
      "(2) Penjualan FOB Destination Point (HPP Rp15.000.000): hak milik belum berpindah sampai barang tiba di gudang pelanggan, sehingga per 31 Des masih sah milik Toko Surya (+Rp15 juta).",
      "(3) Barang konsinyasi milik PT Mitra Rp12.000.000 bukan milik Toko Surya, sehingga wajib dikeluarkan (−Rp12 juta). Persediaan Akhir sah = Rp180 jt + Rp22 jt + Rp15 jt − Rp12 jt = Rp205.000.000."
    ]
  },
  {
    "id": "k12-cur-154",
    "conceptKey": "g12:bab7:metode-laba-kotor-estimasi-klaim-asuransi-kebakaran-gudang",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Estimasi Kerugian Persediaan Metode Laba Kotor",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 15 Agustus, kebakaran menghanguskan sebagian besar gudang PD Bahan Kue \"Harum\" sehingga stock opname fisik tidak bisa dilakukan. Dari catatan sistem cloud perusahaan diperoleh data periode 1 Januari–15 Agustus pada grafik batang berikut, dengan rata-rata historis Gross Profit Margin sebesar 24% dari Penjualan Bersih. Apabila persediaan utuh yang berhasil diselamatkan dari kebakaran bernilai Rp14.000.000, berapakah estimasi nilai kerugian persediaan terbakar yang dapat diklaim ke perusahaan asuransi?",
    "media": {
      "type": "chart_bar",
      "title": "Data Akuntansi PD \"Harum\" Periode 1 Jan–15 Agu Sebelum Kebakaran (Rp Juta)",
      "caption": "Rata-rata historis Gross Profit Margin = 24% dari Penjualan Bersih; barang terselamatkan Rp14 juta.",
      "data": {
        "labels": [
          "Pers. Awal",
          "Pemb. Bersih",
          "BTUD",
          "Penj. Bersih",
          "Terselamatkan"
        ],
        "values": [
          90,
          360,
          450,
          500,
          14
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Rp84.000.000 (estimasi persediaan akhir Rp70.000.000 ditambah barang selamat Rp14.000.000)",
      "Rp56.000.000 (estimasi persediaan sebelum kebakaran Rp70.000.000 dikurangi barang selamat Rp14.000.000)",
      "Rp70.000.000 (seluruh estimasi persediaan sebelum kebakaran tanpa dikurangi barang selamat)",
      "Rp106.000.000 (estimasi laba kotor Rp120.000.000 dikurangi barang selamat Rp14.000.000)",
      "Rp36.000.000 (selisih Penjualan Bersih Rp500 juta dan BTUD Rp450 juta dikurangi barang selamat)"
    ],
    "answerIndex": 1,
    "formulaHint": "Estimasi HPP = (100% − 24%) × Penjualan Bersih. Estimasi Persediaan Akhir = BTUD − Estimasi HPP. Kerugian Kebakaran = Estimasi Persediaan Akhir − Barang Terselamatkan.",
    "solution": [
      "BTUD = Persediaan Awal Rp90 jt + Pembelian Bersih Rp360 jt = Rp450.000.000.",
      "Dengan Gross Profit Margin 24%, estimasi Laba Kotor = 24% × Rp500 jt = Rp120 jt → Estimasi HPP = Rp500 jt − Rp120 jt = Rp380.000.000.",
      "Estimasi Persediaan sebelum kebakaran = Rp450 jt − Rp380 jt = Rp70.000.000. Setelah dikurangi stok yang berhasil diselamatkan Rp14.000.000, kerugian persediaan yang terbakar = Rp70 jt − Rp14 jt = Rp56.000.000."
    ]
  },
  {
    "id": "k12-cur-155",
    "conceptKey": "g12:bab7:dampak-salah-klasifikasi-beban-angkut-pembelian-vs-penjualan",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Klasifikasi Beban Angkut)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang staf pembukuan keliru memasukkan Beban Angkut Penjualan (Freight-Out) sebesar Rp18.000.000 ke dalam perhitungan Pembelian Bersih/HPP alih-alih menyajikannya pada kelompok Beban Operasional Penjualan di Laporan Laba Rugi Multiple-Step. Evaluasi dampak kekeliruan klasifikasi tersebut terhadap HPP, Laba Kotor, dan Laba Bersih adalah...",
    "options": [
      "Tidak berdampak pada HPP maupun Laba Kotor karena kedua jenis beban angkut selalu dijumlahkan di atas Laba Kotor",
      "Menyebabkan nilai Persediaan Akhir di Neraca terlalu tinggi Rp18.000.000 dan Neraca menjadi tidak seimbang",
      "HPP terlalu tinggi Rp18.000.000 dan Laba Kotor terlalu rendah Rp18.000.000 (merusak Gross Profit Margin), tetapi Laba Bersih akhir tetap sama karena Beban Operasional menjadi lebih rendah Rp18.000.000",
      "HPP, Laba Kotor, dan Laba Bersih seluruhnya sama-sama terlalu rendah Rp18.000.000",
      "HPP terlalu rendah Rp18.000.000, Laba Kotor terlalu tinggi Rp18.000.000, dan Laba Bersih terlalu tinggi Rp18.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Beban Angkut Pembelian (Freight-In) → komponen HPP (memengaruhi Laba Kotor). Beban Angkut Penjualan (Freight-Out) → Beban Operasional (di bawah Laba Kotor).",
    "solution": [
      "Memasukkan Freight-Out Rp18 juta ke dalam HPP membuat HPP overstated Rp18 juta sehingga Laba Kotor (Penjualan Bersih − HPP) understated Rp18 juta dan rasio Gross Profit Margin tampak lebih buruk dari realitas.",
      "Namun karena Rp18 juta tersebut tidak lagi muncul di kelompok Beban Operasional, total pengurangan beban dari Penjualan hingga Laba Bersih tetap sama sehingga Laba Operasi dan Laba Bersih akhir tidak berubah.",
      "Meskipun Laba Bersih sama, pemisahan Laba Kotor vs Beban Operasional sangat krusial bagi manajemen untuk membedakan efisiensi pengadaan barang dari efisiensi logistik pengiriman pelanggan."
    ]
  },
  {
    "id": "k12-cur-156",
    "conceptKey": "g12:bab7:penilaian-lcnrv-per-item-vs-agregat-persediaan-elektronik",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & PSAK 202 — Penerapan Lower of Cost or Net Realizable Value",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun, Toko Elektronik \"Volt\" memiliki tiga jenis stok barang dengan perbandingan Biaya Perolehan (Cost) dan Nilai Realisasi Neto (NRV): (1) Laptop X: Cost Rp60 juta, NRV Rp66 juta; (2) Tablet Y: Cost Rp45 juta, NRV Rp38 juta; dan (3) Printer Z: Cost Rp25 juta, NRV Rp21 juta. Sesuai aturan PSAK 202 (penerapan LCNRV per item/kelompok sejenis), nilai Persediaan Akhir di Neraca dan kerugian penurunan nilai yang wajib diakui adalah...",
    "options": [
      "Persediaan Akhir Rp130.000.000 tanpa kerugian penurunan nilai karena biaya historis tidak boleh diubah",
      "Persediaan Akhir Rp136.000.000 dengan keuntungan kenaikan nilai Rp6.000.000 dari Laptop X",
      "Persediaan Akhir Rp114.000.000 dan kerugian penurunan nilai Rp16.000.000",
      "Persediaan Akhir Rp119.000.000 dan kerugian penurunan nilai Rp11.000.000 (Tablet Y turun Rp7 juta + Printer Z turun Rp4 juta; kenaikan NRV Laptop X tidak boleh mengompensasi kerugian item lain)",
      "Persediaan Akhir Rp125.000.000 dan kerugian penurunan nilai Rp5.000.000 (dihitung dari selisih Total Cost Rp130 juta vs Total NRV Rp125 juta)"
    ],
    "answerIndex": 3,
    "formulaHint": "LCNRV per item = min(Cost, NRV) untuk masing-masing jenis barang! Kenaikan NRV di atas Cost pada item sehat (Laptop X) TIDAK boleh dipakai menutupi kerugian penurunan nilai item rusak/usang.",
    "solution": [
      "Evaluasi per item: Laptop X = min(60, 66) = Rp60 juta (tidak diakui laba belum terealisasi); Tablet Y = min(45, 38) = Rp38 juta (turun Rp7 juta); Printer Z = min(25, 21) = Rp21 juta (turun Rp4 juta).",
      "Total Persediaan Akhir sah di Neraca = Rp60 jt + Rp38 jt + Rp21 jt = Rp119.000.000.",
      "Total kerugian penurunan nilai persediaan = Rp130.000.000 − Rp119.000.000 = Rp11.000.000. Penerapan agregat (Rp125 juta) dilarang karena menyembunyikan Rp6 juta kerugian dengan keuntungan semu Laptop X."
    ]
  },
  {
    "id": "k12-cur-157",
    "conceptKey": "g12:bab7:analisis-perputaran-persediaan-ito-dan-hari-simpan-dsi",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Efisiensi Perputaran Persediaan (ITO & DSI)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut memantau perkembangan rasio Perputaran Persediaan (Inventory Turnover = HPP ÷ Rata-rata Persediaan) perusahaan ritel busana selama tiga tahun (2023–2025): HPP tumbuh tipis (Rp720 jt → Rp750 jt → Rp760 jt), tetapi Rata-rata Persediaan melonjak tajam (Rp90 jt → Rp125 jt → Rp190 jt). Interpretasi manajerial dan implikasi Days Sales in Inventory (basis 360 hari) yang paling akurat adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Penurunan Rasio Perputaran Persediaan (Inventory Turnover, Kali/Tahun)",
      "caption": "2023: 720 ÷ 90 = 8,0×; 2024: 750 ÷ 125 = 6,0×; 2025: 760 ÷ 190 = 4,0×.",
      "data": {
        "labels": [
          "2023 (Stok 90 jt)",
          "2024 (Stok 125 jt)",
          "2025 (Stok 190 jt)"
        ],
        "values": [
          8,
          6,
          4
        ],
        "unit": "×",
        "yLabel": "Perputaran (Kali)"
      }
    },
    "options": [
      "Kinerja ritel semakin prima karena lonjakan persediaan ke Rp190 juta menandakan permintaan konsumen meningkat dua kali lipat",
      "Waktu simpan rata-rata barang justru semakin cepat dari 90 hari turun menjadi 45 hari pada tahun 2025",
      "Penurunan rasio perputaran dari 8× ke 4× tidak berdampak pada arus kas selama HPP tetap tumbuh tipis",
      "Perusahaan harus segera menggandakan lagi volume pembelian stok agar rasio perputaran kembali naik ke 8×",
      "Efisiensi pengelolaan stok memburuk drastis karena waktu rata-rata barang mengendap di gudang berlipat ganda dari 45 hari (2023) menjadi 90 hari (2025), meningkatkan risiko busana ketinggalan tren, biaya simpan, dan terikatnya kas modal kerja"
    ],
    "answerIndex": 4,
    "formulaHint": "Days Sales in Inventory (DSI) = 360 ÷ Inventory Turnover. Semakin rendah ITO, semakin lama barang mengendap tidak terjual di gudang!",
    "solution": [
      "Tahun 2023: ITO = 8,0× → DSI = 360 ÷ 8 = 45 hari. Tahun 2024: ITO = 6,0× → DSI = 360 ÷ 6 = 60 hari. Tahun 2025: ITO = 4,0× → DSI = 360 ÷ 4 = 90 hari.",
      "Pada industri ritel busana yang cepat berganti tren, penumpukan stok hingga mengendap 90 hari (naik 2× lipat) menunjukkan overstocking atau melemahnya daya serap pasar terhadap koleksi produk.",
      "Konsekuensinya meliputi kenaikan biaya gudang, potensi diskon cuci gudang (penurunan margin), serta menumpuknya kas pada persediaan lambat terjual."
    ]
  },
  {
    "id": "k12-cur-158",
    "conceptKey": "g12:bab7:deteksi-selisih-persediaan-shrinkage-perpetual-vs-periodik",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Pengendalian Fisik Persediaan)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada akhir tahun, saldo buku Persediaan Barang Dagang di sistem Perpetual minimarket \"Sinar\" tercatat Rp95.000.000, namun hasil stock opname fisik menemukan stok yang benar-benar ada di rak dan gudang hanya Rp91.500.000 (selisih susut/hilang Rp3.500.000). Jurnal penyesuaian yang diperlukan serta keunggulan pengendalian Sistem Perpetual dibanding Sistem Periodik pada temuan tersebut adalah...",
    "options": [
      "AJP: Debit HPP (atau Kerugian Selisih Persediaan) Rp3.500.000 / Kredit Persediaan Barang Dagang Rp3.500.000; keunggulan Perpetual adalah mampu mendeteksi nominal barang hilang/susut secara terpisah, sedangkan pada Periodik angka Rp3,5 juta tersembunyi melebur ke dalam HPP",
      "AJP: Debit Persediaan Barang Dagang Rp3.500.000 / Kredit HPP Rp3.500.000; sistem Periodik lebih unggul dalam mendeteksi pencurian barang",
      "Tidak diperlukan AJP karena catatan komputer Perpetual selalu lebih akurat daripada perhitungan fisik gudang",
      "AJP: Debit Kas Rp3.500.000 / Kredit Persediaan Rp3.500.000 karena barang yang hilang pasti sudah dibayar tunai oleh konsumen",
      "Sistem Perpetual tidak perlu melakukan stock opname fisik sama sekali sepanjang tahun karena sudah memiliki kartu persediaan"
    ],
    "answerIndex": 0,
    "formulaHint": "Perpetual punya catatan saldo \"seharusnya\" (Rp95 jt) untuk dibandingkan dengan fisik \"aktual\" (Rp91,5 jt) → shrinkage Rp3,5 jt langsung terdeteksi! Periodik tidak punya pembanding saldo buku sehingga shrinkage lebur ke HPP.",
    "solution": [
      "Meskipun memakai sistem Perpetual, stock opname fisik tetap wajib dilakukan minimal setahun sekali untuk mendeteksi susut, rusak, kesalahan input kasir, atau pencurian (inventory shrinkage).",
      "Selisih Rp95.000.000 − Rp91.500.000 = Rp3.500.000 disesuaikan melalui AJP: Debit HPP (atau Beban Selisih Persediaan) Rp3.500.000 dan Kredit Persediaan Barang Dagang Rp3.500.000 agar saldo buku cocok dengan fisik.",
      "Pada sistem Periodik, tidak ada saldo buku berjalan sebagai pembanding sehingga seluruh kehilangan Rp3,5 juta otomatis masuk ke angka HPP tanpa pernah disadari manajemen."
    ]
  },
  {
    "id": "k12-cur-159",
    "conceptKey": "g12:bab7:pemilihan-metode-identifikasi-khusus-vs-fifo-karakter-produk",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & PSAK 202 - Kesesuaian Metode Identifikasi Khusus vs FIFO",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Mengapa metode Identifikasi Khusus (Specific Identification) sangat tepat diterapkan pada dealer mobil sport mewah dan butik perhiasan berlian, tetapi justru dilarang atau tidak tepat dipakai pada distributor beras kemasan dan bahan bakar minyak (BBM) yang homogen?",
    "options": [
      "Karena barang mewah tidak termasuk kategori persediaan barang dagang sehingga tidak perlu dihitung HPP-nya",
      "Mobil mewah dan berlian memiliki identitas unik (nomor rangka/sertifikat), bernilai tinggi, dan tidak saling menggantikan; sedangkan pada produk homogen bervolume massal, Identifikasi Khusus tidak praktis secara fisik dan rawan disalahgunakan manajemen untuk memilih lapisan harga tertentu guna memanipulasi laba",
      "Karena metode Identifikasi Khusus hanya boleh digunakan oleh perusahaan yang tidak membayar pajak pertambahan nilai (PPN)",
      "Karena distributor beras dan BBM tidak diperbolehkan menyimpan persediaan lebih dari 7 hari di dalam gudang",
      "Karena metode Identifikasi Khusus selalu menghasilkan HPP lebih kecil 50% dibandingkan metode FIFO dan Rata-Rata"
    ],
    "answerIndex": 1,
    "formulaHint": "Identifikasi Khusus = setiap unit unik, bernilai tinggi, tidak dapat saling menggantikan (mobil bernomor rangka, berlian bersertifikat). Produk homogen (beras, BBM, semen) → FIFO atau Average.",
    "solution": [
      "Sesuai PSAK 202, metode Identifikasi Khusus diterapkan untuk barang yang lazimnya tidak dapat saling menggantikan serta barang yang diproduksi/dipisahkan untuk proyek khusus (misalnya mobil bernomor rangka unik atau perhiasan bersertifikat).",
      "Pada komoditas homogen dalam jumlah besar (beras, BBM, gula), membedakan unit mana berasal dari faktur tanggal tertentu tidak mungkin dilakukan secara ekonomis.",
      "Jika Identifikasi Khusus dipaksakan pada barang identik, manajemen bisa dengan mudah merekayasa laba (earnings management) hanya dengan menunjuk faktur mahal atau murah saat pencatatan penjualan."
    ]
  },
  {
    "id": "k12-cur-160",
    "conceptKey": "g12:bab7:hubungan-markup-atas-hpp-vs-gross-profit-margin-penjualan",
    "grade": 12,
    "chapter": "Bab 7: Harga Pokok Penjualan (HPP) & Penilaian Persediaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Konversi Markup atas HPP ke Margin Laba Kotor",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Manajer sebuah toko perkakas menetapkan strategi penetapan harga seragam dengan MARKUP 25% di atas Harga Pokok Penjualan (Harga Jual = HPP + 25% × HPP). Pada akhir bulan, laporan kasir mencatat Penjualan Bersih sebesar Rp250.000.000. Seorang staf keliru menghitung Laba Kotor sebesar 25% × Rp250.000.000 = Rp62.500.000. Koreksi perhitungan HPP, Laba Kotor, dan persentase Gross Profit Margin (terhadap penjualan) yang tepat adalah...",
    "options": [
      "HPP sebesar Rp190.000.000, Laba Kotor sebesar Rp60.000.000, dan Gross Profit Margin sebesar 24% dari Penjualan Bersih",
      "Perhitungan staf sudah benar karena markup 25% atas HPP selalu identik dengan margin laba kotor 25% dari penjualan",
      "HPP sebesar Rp200.000.000 (Rp250 juta ÷ 1,25), Laba Kotor tepat Rp50.000.000, dan Gross Profit Margin sebesar 20% dari Penjualan Bersih",
      "HPP sebesar Rp187.500.000, Laba Kotor tetap Rp62.500.000, dan Gross Profit Margin sebesar 25% dari Penjualan Bersih",
      "HPP sebesar Rp210.000.000, Laba Kotor sebesar Rp40.000.000, dan Gross Profit Margin sebesar 16% dari Penjualan Bersih"
    ],
    "answerIndex": 2,
    "formulaHint": "Markup berbasis HPP: Penjualan = 125% × HPP → HPP = Penjualan ÷ 1,25. Gross Profit Margin berbasis Penjualan = Laba Kotor ÷ Penjualan = 25 ÷ 125 = 20%!",
    "solution": [
      "Karena markup 25% dihitung dari HPP (bukan dari harga jual), maka Harga Jual = 100% HPP + 25% HPP = 125% HPP (1,25 × HPP).",
      "Dari Penjualan Bersih Rp250.000.000, maka HPP sebenarnya = Rp250.000.000 ÷ 1,25 = Rp200.000.000, dan Laba Kotor = Rp250.000.000 − Rp200.000.000 = Rp50.000.000 (cek: 25% × Rp200 jt = Rp50 jt).",
      "Persentase Gross Profit Margin terhadap penjualan = (Rp50.000.000 ÷ Rp250.000.000) × 100% = 20%. Kesalahan menyamakan markup dengan margin akan membuat proyeksi laba overstated Rp12.500.000."
    ]
  },
  {
    "id": "k12-cur-161",
    "conceptKey": "g12:bab8:ajp-persediaan-dagang-pendekatan-hpp-lengkap",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: AJP Persediaan Pendekatan HPP)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PD Logam \"Surya\" menggunakan sistem pencatatan Periodik dan menyusun Ayat Jurnal Penyesuaian (AJP) persediaan dengan Pendekatan Harga Pokok Penjualan (HPP). Diketahui data per 31 Desember: Persediaan Awal Rp38.000.000, Pembelian Rp190.000.000, Beban Angkut Pembelian Rp10.000.000, Retur Pembelian Rp9.000.000, Potongan Pembelian Rp5.000.000, dan Persediaan Akhir hasil stock opname Rp44.000.000. Setelah seluruh AJP Pendekatan HPP diposting, saldo akun HPP di Neraca Saldo Disesuaikan (NSD) dan status akun Pembelian, Retur Pembelian, serta Potongan Pembelian adalah...",
    "options": [
      "Akun HPP bersaldo Debit Rp238.000.000 dan Persediaan Akhir dicatat pada sisi Kredit Neraca",
      "Akun HPP bersaldo Kredit Rp180.000.000 dan Persediaan Awal Rp38.000.000 masih tampil di kolom Neraca",
      "Akun HPP bersaldo Debit Rp170.000.000 karena Beban Angkut Pembelian tidak dimasukkan ke dalam AJP HPP",
      "Akun HPP bersaldo Debit Rp180.000.000, Persediaan Barang Dagang bersaldo Debit Rp44.000.000, sedangkan akun Pembelian, Beban Angkut Pembelian, Retur Pembelian, dan Potongan Pembelian seluruhnya sudah bersaldo Rp0 di NSD",
      "Akun HPP bersaldo Debit Rp194.000.000 dan akun Retur serta Potongan Pembelian tetap bersaldo Kredit di NSD"
    ],
    "answerIndex": 3,
    "formulaHint": "AJP Pendekatan HPP: (1) Debit HPP / Kredit Pers. Awal, Pembelian, Beban Angkut Pembelian; (2) Debit Pers. Akhir, Retur Pembelian, Potongan Pembelian / Kredit HPP. Saldo HPP = Total Debit HPP − Total Kredit HPP.",
    "solution": [
      "AJP pemindahan komponen penambah HPP ke sisi Debit HPP: Persediaan Awal (Rp38 jt) + Pembelian (Rp190 jt) + Beban Angkut Pembelian (Rp10 jt) = Total Debit HPP Rp238.000.000.",
      "AJP pemindahan komponen pengurang HPP ke sisi Kredit HPP: Persediaan Akhir (Rp44 jt) + Retur Pembelian (Rp9 jt) + Potongan Pembelian (Rp5 jt) = Total Kredit HPP Rp58.000.000.",
      "Saldo bersih akun HPP di NSD = Rp238.000.000 − Rp58.000.000 = Debit Rp180.000.000. Seluruh akun Pembelian, Beban Angkut Pembelian, Retur Pembelian, dan Potongan Pembelian otomatis menjadi Rp0 di NSD."
    ]
  },
  {
    "id": "k12-cur-162",
    "conceptKey": "g12:bab8:audit-lima-baris-kertas-kerja-dagang-ikhtisar-lr",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Audit Kertas Kerja Perusahaan Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Cermati lima baris penyelesaian Kertas Kerja 10 Kolom perusahaan dagang (Pendekatan Ikhtisar Laba Rugi) pada tabel berikut dalam jutaan Rupiah. Baris penyelesaian akun yang TEPAT dari Neraca Saldo hingga kolom Laba Rugi (LR) atau Neraca (NRC) ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Cuplikan Kertas Kerja 10 Kolom Perusahaan Dagang (Rp Juta)",
      "caption": "Perhatikan kaidah khusus akun Ikhtisar Laba Rugi dan klasifikasi akun nominal dagang.",
      "headers": [
        "No",
        "Nama Akun",
        "NS",
        "AJP",
        "NSD",
        "LR / NRC"
      ],
      "rows": [
        [
          "(1)",
          "Persediaan Barang Dagang",
          "D 30",
          "K 30 / D 42",
          "D 42",
          "NRC D 42"
        ],
        [
          "(2)",
          "Ikhtisar Laba Rugi",
          "—",
          "D 30 / K 42",
          "D 30 / K 42",
          "LR D 30 / K 42"
        ],
        [
          "(3)",
          "Retur Penjualan",
          "D 8",
          "—",
          "D 8",
          "LR D 8"
        ],
        [
          "(4)",
          "Potongan Pembelian",
          "K 5",
          "—",
          "K 5",
          "NRC K 5"
        ],
        [
          "(5)",
          "Beban Angkut Penjualan",
          "D 6",
          "—",
          "D 6",
          "NRC D 6"
        ]
      ]
    },
    "options": [
      "(1), (3), dan (4)",
      "(1), (2), dan (5)",
      "(2), (3), dan (4)",
      "(3), (4), dan (5)",
      "(1), (2), dan (3)"
    ],
    "answerIndex": 4,
    "formulaHint": "Pada pendekatan Ikhtisar Laba Rugi, angka Debit (Pers. Awal) & Kredit (Pers. Akhir) pada baris Ikhtisar LR dipindah ke NSD dan kolom Laba Rugi TANPA diselisihkan! Potongan Pembelian & Beban Angkut Penjualan adalah akun nominal (LR).",
    "solution": [
      "Baris (1) benar: Persediaan Awal Rp30 jt dinolkan dan diganti Persediaan Akhir Rp42 jt yang masuk ke Neraca Debit. Baris (2) benar: Ikhtisar LR dipindah dua sisi (D 30 dan K 42) ke kolom Laba Rugi tanpa diselisihkan agar rincian persediaan awal dan akhir terlihat. Baris (3) benar: Retur Penjualan masuk Laba Rugi Debit.",
      "Baris (4) salah karena Potongan Pembelian adalah pengurang pembelian/komponen HPP yang seharusnya masuk kolom Laba Rugi Kredit, bukan Neraca.",
      "Baris (5) salah karena Beban Angkut Penjualan adalah beban operasional penjualan yang wajib masuk kolom Laba Rugi Debit, bukan Neraca."
    ]
  },
  {
    "id": "k12-cur-163",
    "conceptKey": "g12:bab8:laporan-laba-rugi-multiple-step-lengkap-hingga-laba-bersih",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Penyusunan Laporan Laba Rugi Multiple-Step Dagang",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan ringkasan akun nominal akhir tahun PD Elektronika \"Prima\" untuk penyusunan Laporan Laba Rugi bentuk bertahap (Multiple-Step). Berdasarkan data tersebut, besar Laba Kotor, Laba Operasional (EBIT), Laba Sebelum Pajak (EBT), dan Laba Bersih Setelah Pajak secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Pos Laba Rugi PD Elektronika \"Prima\" (Rp Juta)",
      "caption": "Pisahkan aktivitas perdagangan inti (operasional) dari pendapatan/beban di luar usaha dan pajak.",
      "headers": [
        "Pos Laporan Laba Rugi",
        "Nilai (Rp Juta)",
        "Pos Laporan Laba Rugi",
        "Nilai (Rp Juta)"
      ],
      "rows": [
        [
          "Penjualan Bersih",
          "600",
          "Beban Administrasi & Umum",
          "55"
        ],
        [
          "Harga Pokok Penjualan (HPP)",
          "390",
          "Pendapatan Sewa Gudang (Luar Usaha)",
          "12"
        ],
        [
          "Beban Penjualan",
          "65",
          "Beban Bunga Pinjaman Bank",
          "18"
        ],
        [
          "Beban Pajak Penghasilan (PPh)",
          "14",
          "Prive Pemilik (pengecoh)",
          "25"
        ]
      ]
    },
    "options": [
      "Laba Kotor Rp210 juta; Laba Operasional Rp90 juta; Laba Sebelum Pajak Rp84 juta; Laba Bersih Rp70 juta",
      "Laba Kotor Rp210 juta; Laba Operasional Rp84 juta; Laba Sebelum Pajak Rp70 juta; Laba Bersih Rp45 juta",
      "Laba Kotor Rp210 juta; Laba Operasional Rp90 juta; Laba Sebelum Pajak Rp96 juta; Laba Bersih Rp82 juta",
      "Laba Kotor Rp222 juta; Laba Operasional Rp102 juta; Laba Sebelum Pajak Rp84 juta; Laba Bersih Rp70 juta",
      "Laba Kotor Rp210 juta; Laba Operasional Rp145 juta; Laba Sebelum Pajak Rp139 juta; Laba Bersih Rp125 juta"
    ],
    "answerIndex": 0,
    "formulaHint": "Laba Kotor = Penjualan Bersih − HPP; Laba Operasional = Laba Kotor − (Beban Penjualan + Beban Adm. Umum); EBT = Laba Operasional + Pend. Luar Usaha − Beban Luar Usaha; Laba Bersih = EBT − Pajak (Prive TIDAK masuk Laba Rugi!).",
    "solution": [
      "Laba Kotor = Penjualan Bersih Rp600 jt − HPP Rp390 jt = Rp210.000.000.",
      "Total Beban Operasional = Beban Penjualan Rp65 jt + Beban Administrasi & Umum Rp55 jt = Rp120 jt → Laba Operasional (EBIT) = Rp210 jt − Rp120 jt = Rp90.000.000.",
      "Pos Luar Usaha neto = Pendapatan Sewa Rp12 jt − Beban Bunga Rp18 jt = −Rp6 jt → Laba Sebelum Pajak (EBT) = Rp90 jt − Rp6 jt = Rp84 jt → Laba Bersih Setelah Pajak = Rp84 jt − PPh Rp14 jt = Rp70.000.000 (Prive masuk Laporan Perubahan Ekuitas)."
    ]
  },
  {
    "id": "k12-cur-164",
    "conceptKey": "g12:bab8:keunggulan-analisis-multiple-step-vs-single-step-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Format Laporan Laba Rugi Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah perusahaan dagang mencatat Laba Bersih Rp120 juta di Laporan Laba Rugi Single-Step, tampak meningkat tajam dibanding tahun lalu Rp80 juta. Namun ketika seorang analis menyusun ulang laporan tersebut ke format Multiple-Step, terungkap bahwa Laba Operasional dari perdagangan inti justru anjlok menjadi Rp15 juta sementara Rp105 juta berasal dari keuntungan satu kali penjualan tanah bekas gudang. Keunggulan utama format Multiple-Step yang ditunjukkan kasus ini adalah...",
    "options": [
      "Menghapus akun Retur Penjualan dan Potongan Penjualan dari perhitungan penjualan bersih",
      "Memisahkan secara transparan kualitas laba dari kegiatan perdagangan inti (Laba Kotor & Laba Operasional) terhadap pos non-operasional yang tidak berulang, sehingga investor tidak terkecoh oleh laba semu satu kali",
      "Menghasilkan angka Laba Bersih akhir yang lebih besar daripada format Single-Step agar perusahaan mudah memperoleh pinjaman bank",
      "Menghilangkan kewajiban perusahaan melaporkan keuntungan penjualan tanah dan beban bunga bank",
      "Menggabungkan HPP dan seluruh beban administrasi ke dalam satu baris tunggal agar lebih ringkas dibaca"
    ],
    "answerIndex": 1,
    "formulaHint": "Single-Step hanya mengelompokkan Total Pendapatan − Total Beban (Laba Bersih akhir sama persis). Multiple-Step memecah Laba Kotor, Laba Operasional, dan Laba/Rugi Non-Operasional untuk menilai kualitas & keberlanjutan laba.",
    "solution": [
      "Meskipun Single-Step dan Multiple-Step selalu menghasilkan Laba Bersih akhir yang identik (Rp120 juta), Single-Step menyatukan seluruh pendapatan sehingga menyembunyikan merosotnya kinerja bisnis dagang utama.",
      "Format Multiple-Step menampilkan subtotal Laba Kotor dan Laba Operasional secara terpisah dari pos di luar usaha seperti keuntungan penjualan tanah (one-off gain).",
      "Dengan pemisahan tersebut, analis dan kreditor segera menyadari bahwa prospek laba tahun depan berisiko turun drastis karena tanah tidak mungkin dijual berulang kali."
    ]
  },
  {
    "id": "k12-cur-165",
    "conceptKey": "g12:bab8:jurnal-penutup-akun-kontra-pembelian-dan-kontra-penjualan",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / TKA Ekonomi - Jurnal Penutup Akun Khusus Perusahaan Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir periode sistem Periodik (Pendekatan Ikhtisar Laba Rugi), PD Niaga memiliki saldo akun nominal: Penjualan Rp400 juta, Retur Penjualan Rp12 juta, Potongan Penjualan Rp8 juta, Pembelian Rp250 juta, Beban Angkut Pembelian Rp10 juta, Retur Pembelian Rp14 juta, Potongan Pembelian Rp6 juta, dan Beban Gaji Rp60 juta. Ayat Jurnal Penutup yang TEPAT untuk menutup seluruh akun nominal bersaldo KREDIT ke Ikhtisar Laba Rugi adalah...",
    "options": [
      "Debit Ikhtisar Laba Rugi Rp420 juta; Kredit Penjualan Rp400 juta, Kredit Retur Pembelian Rp14 juta, Kredit Potongan Pembelian Rp6 juta",
      "Debit Penjualan Rp400 juta, Debit Pembelian Rp250 juta; Kredit Ikhtisar Laba Rugi Rp650 juta",
      "Debit Penjualan Rp400 juta, Debit Retur Pembelian Rp14 juta, Debit Potongan Pembelian Rp6 juta; Kredit Ikhtisar Laba Rugi Rp420 juta",
      "Debit Penjualan Rp400 juta, Debit Retur Penjualan Rp12 juta, Debit Potongan Penjualan Rp8 juta; Kredit Ikhtisar Laba Rugi Rp420 juta",
      "Debit Penjualan Rp380 juta (langsung dikurangi retur & potongan penjualan); Kredit Ikhtisar Laba Rugi Rp380 juta"
    ],
    "answerIndex": 2,
    "formulaHint": "Untuk menolkan akun nominal, posisikan akun pada sisi BERLAWANAN dari saldo normalnya. Akun nominal dagang bersaldo normal Kredit: Penjualan, Retur Pembelian, Potongan Pembelian, dan Pendapatan Luar Usaha.",
    "solution": [
      "Akun nominal dagang yang bersaldo normal Kredit adalah Penjualan (Rp400 jt), Retur Pembelian (Rp14 jt), dan Potongan Pembelian (Rp6 jt) — total Rp420 juta.",
      "Agar saldo ketiganya menjadi nol, jurnal penutup pertama mendebit ketiga akun tersebut sekaligus dan mengkredit Ikhtisar Laba Rugi sebesar Rp420.000.000.",
      "Sebaliknya, Retur Penjualan, Potongan Penjualan, Pembelian, Beban Angkut Pembelian, dan Beban Gaji bersaldo normal Debit sehingga ditutup pada jurnal penutup kedua (Debit Ikhtisar LR / Kredit akun-akun tersebut)."
    ]
  },
  {
    "id": "k12-cur-166",
    "conceptKey": "g12:bab8:dampak-lupa-ajp-persediaan-awal-akhir-pada-laporan-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Dampak Kelalaian AJP Persediaan Sistem Periodik",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun buku sistem Periodik, neraca saldo PD Karya mencatat Persediaan Awal Rp50.000.000, sementara hasil stock opname 31 Desember menunjukkan Persediaan Akhir Rp65.000.000. Karena terburu-buru, staf LUPA membuat AJP persediaan barang dagang dan langsung memindahkan Persediaan Awal Rp50.000.000 ke kolom Neraca. Dampak bersih kelalaian tersebut terhadap nilai Persediaan di Neraca dan Laba Bersih tahun berjalan adalah...",
    "options": [
      "Persediaan di Neraca terlalu rendah Rp65.000.000 dan Laba Bersih terlalu rendah Rp50.000.000",
      "Neraca menjadi tidak seimbang sebesar Rp15.000.000 karena Laba Bersih tidak terpengaruh oleh AJP persediaan",
      "Laba Bersih terlalu tinggi Rp15.000.000 karena Persediaan Awal Rp50.000.000 tidak masuk sebagai beban di Laba Rugi",
      "Persediaan (Total Aset) di Neraca terlalu rendah Rp15.000.000 dan Laba Bersih (serta Ekuitas) juga terlalu rendah Rp15.000.000",
      "Persediaan di Neraca terlalu tinggi Rp15.000.000 dan Laba Bersih terlalu tinggi Rp15.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Tanpa AJP persediaan: Neraca menampilkan Rp50 jt (seharusnya Rp65 jt → Aset kurang Rp15 jt). Di Laba Rugi, dampak bersih AJP persediaan adalah +Pers. Akhir (65) − Pers. Awal (50) = +Rp15 jt terhadap laba!",
    "solution": [
      "Di Neraca, aset Persediaan hanya disajikan sebesar Persediaan Awal Rp50.000.000 padahal nilai fisik aktual Rp65.000.000, sehingga Total Aset understated sebesar Rp15.000.000.",
      "Di Laporan Laba Rugi, AJP persediaan seharusnya mendebit Ikhtisar LR Rp50 jt (mengurangi laba) dan mengkredit Ikhtisar LR Rp65 jt (menambah laba) → dampak neto seharusnya menaikkan Laba Bersih sebesar +Rp15.000.000.",
      "Karena AJP tersebut terlewat, Laba Bersih dan Modal Akhir ikut understated sebesar Rp15.000.000 (Neraca tampak seimbang secara angka karena Aset dan Ekuitas sama-sama kurang Rp15 juta, namun salah saji material)."
    ]
  },
  {
    "id": "k12-cur-167",
    "conceptKey": "g12:bab8:komparasi-gpm-vs-opm-efisiensi-beban-operasional-ritel",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Analisis Profitabilitas Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan struktur Laba Kotor, Beban Operasional, dan Laba Operasional antara PT Ritel A dan PT Ritel B yang keduanya mencatat Penjualan Bersih identik sebesar Rp500 juta. Evaluasi analitis yang paling tepat membandingkan efisiensi kedua perusahaan dagang tersebut adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Struktur Profitabilitas PT Ritel A vs PT Ritel B (Penjualan Rp500 Juta)",
      "caption": "Ritel A: Laba Kotor 175, Beban Ops 135, Laba Ops 40; Ritel B: Laba Kotor 140, Beban Ops 75, Laba Ops 65.",
      "data": {
        "labels": [
          "Laba Kotor A",
          "Beban Ops A",
          "Laba Ops A",
          "Laba Kotor B",
          "Beban Ops B",
          "Laba Ops B"
        ],
        "values": [
          175,
          135,
          40,
          140,
          75,
          65
        ],
        "unit": " jt"
      }
    },
    "options": [
      "PT Ritel A lebih efisien secara menyeluruh dibanding PT Ritel B karena memiliki HPP lebih rendah Rp35 juta",
      "PT Ritel B memiliki Gross Profit Margin 35% dan Operating Profit Margin 13%, lebih unggul di semua lini dibanding PT Ritel A",
      "Beban Operasional PT Ritel A hanya 8% dari penjualan sehingga tidak memerlukan efisiensi biaya toko maupun promosi",
      "Kedua perusahaan memiliki kualitas laba operasi setara karena omzet penjualannya sama-sama Rp500 juta",
      "PT Ritel A unggul dalam margin pengadaan barang (GPM 35% vs 28%), namun boros di biaya operasional (27% vs 15% penjualan) sehingga kalah telak dalam efisiensi operasi akhir (OPM 8% dibanding PT Ritel B sebesar 13%)"
    ],
    "answerIndex": 4,
    "formulaHint": "GPM = (Laba Kotor ÷ Penjualan) × 100%; OPM = (Laba Operasional ÷ Penjualan) × 100%. GPM mengukur keunggulan harga jual/HPP; OPM mengukur kendali beban operasional.",
    "solution": [
      "PT Ritel A: GPM = 175 ÷ 500 = 35%, rasio Beban Operasional = 135 ÷ 500 = 27%, dan OPM = 40 ÷ 500 = 8%.",
      "PT Ritel B: GPM = 140 ÷ 500 = 28%, rasio Beban Operasional = 75 ÷ 500 = 15%, dan OPM = 65 ÷ 500 = 13%.",
      "Meskipun PT Ritel A mampu menekan HPP lebih baik (GPM 35%), keunggulan tersebut habis tergerus oleh tingginya biaya operasional sehingga PT Ritel B menghasilkan laba operasional Rp25 juta lebih tinggi."
    ]
  },
  {
    "id": "k12-cur-168",
    "conceptKey": "g12:bab8:penyaringan-akun-riil-nssp-perusahaan-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Akun yang Muncul di NSSP Perusahaan Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati enam akun berikut pada buku besar sebuah perusahaan dagang setelah seluruh Jurnal Penutup diposting pada 31 Desember: (1) Persediaan Barang Dagang (saldo akhir 31 Des), (2) Retur Pembelian dan Pengurangan Harga, (3) Akumulasi Penyusutan Gedung Toko, (4) Beban Angkut Pembelian, (5) Utang Gaji Karyawan Toko, dan (6) Harga Pokok Penjualan. Kelompok akun yang MASIH memiliki saldo dan tampil di Neraca Saldo Setelah Penutupan (NSSP) adalah...",
    "options": [
      "(1), (3), dan (5)",
      "(1), (2), dan (3)",
      "(1), (3), dan (6)",
      "(2), (4), dan (6)",
      "(1), (4), dan (5)"
    ],
    "answerIndex": 0,
    "formulaHint": "NSSP perusahaan dagang hanya memuat akun RIIL (Aset termasuk Persediaan Akhir, Kontra-Aset, Liabilitas, Modal Akhir). Seluruh akun Pembelian, Retur, Potongan, Beban Angkut, HPP, Penjualan, dan Prive sudah bersaldo nol.",
    "solution": [
      "(1) Persediaan Barang Dagang akhir adalah Aset Lancar (akun riil), (3) Akumulasi Penyusutan adalah Kontra-Aset (akun riil), dan (5) Utang Gaji adalah Liabilitas Lancar (akun riil) — ketiganya wajib tampil di NSSP.",
      "Sebaliknya, (2) Retur Pembelian, (4) Beban Angkut Pembelian, dan (6) Harga Pokok Penjualan merupakan akun nominal/sementara yang telah dinolkan pada tahap penyesuaian/penutupan."
    ]
  },
  {
    "id": "k12-cur-169",
    "conceptKey": "g12:bab8:perhitungan-modal-akhir-dagang-dari-nsd-pendekatan-hpp",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Integrasi Laba Rugi & Laporan Perubahan Ekuitas Dagang",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Neraca Saldo Disesuaikan (NSD) PD \"Bina Niaga\" per 31 Desember mencatat: Modal Awal Rp240.000.000, Penjualan Rp520.000.000, Retur Penjualan Rp15.000.000, Potongan Penjualan Rp5.000.000, Harga Pokok Penjualan Rp330.000.000, Beban Penjualan Rp58.000.000, Beban Administrasi Rp42.000.000, Beban Bunga Rp8.000.000, dan Prive Pemilik Rp22.000.000. Besar Laba Bersih tahun berjalan dan Modal Akhir per 31 Desember adalah...",
    "options": [
      "Laba Bersih Rp40.000.000 dan Modal Akhir Rp258.000.000",
      "Laba Bersih Rp62.000.000 dan Modal Akhir Rp280.000.000",
      "Laba Bersih Rp70.000.000 dan Modal Akhir Rp288.000.000",
      "Laba Bersih Rp82.000.000 dan Modal Akhir Rp300.000.000",
      "Laba Bersih Rp62.000.000 dan Modal Akhir Rp302.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Penjualan Bersih = Penjualan − Retur − Potongan. Laba Bersih = Penjualan Bersih − HPP − Beban Operasional − Beban Bunga. Modal Akhir = Modal Awal + Laba Bersih − Prive.",
    "solution": [
      "Penjualan Bersih = Rp520 jt − Rp15 jt − Rp5 jt = Rp500.000.000 → Laba Kotor = Rp500 jt − HPP Rp330 jt = Rp170.000.000.",
      "Laba Operasional = Rp170 jt − (Rp58 jt + Rp42 jt) = Rp70.000.000 → Laba Bersih = Rp70 jt − Beban Bunga Rp8 jt = Rp62.000.000.",
      "Modal Akhir = Modal Awal Rp240 jt + Laba Bersih Rp62 jt − Prive Rp22 jt = Rp280.000.000."
    ]
  },
  {
    "id": "k12-cur-170",
    "conceptKey": "g12:bab8:perbandingan-alur-penutupan-periodik-hpp-vs-perpetual",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Penutupan Periodik vs Perpetual)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut membandingkan tahap penyesuaian dan penutupan buku akhir tahun antara Sistem Periodik (Pendekatan HPP) dan Sistem Perpetual. Perbedaan struktural yang paling tepat antara kedua sistem pada tahap Jurnal Penutup adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Perbandingan Alur Penyesuaian & Penutupan Buku Dagang",
      "caption": "Kedua sistem bermuara pada penutupan saldo HPP dan akun nominal lain ke Ikhtisar Laba Rugi.",
      "data": {
        "steps": [
          "Periodik (HPP): Tutup Pembelian di AJP → HPP",
          "Perpetual: HPP Terbentuk Harian (AJP Shrinkage)",
          "Jurnal Penutup: Tutup Penjualan, HPP & Beban",
          "NSSP: Persediaan Akhir & Modal Akhir"
        ]
      }
    },
    "options": [
      "Pada Sistem Perpetual, akun Penjualan dan Retur Penjualan tidak perlu dibuatkan jurnal penutup pada 31 Desember",
      "Sistem Periodik dan Sistem Perpetual menghasilkan saldo Modal Akhir dan Persediaan Akhir yang selalu berbeda di NSSP",
      "Pada Sistem Perpetual tidak terdapat akun Pembelian, Retur Pembelian, maupun Potongan Pembelian yang perlu ditutup dan tidak ada AJP pemindahan Persediaan Awal/Akhir ke Ikhtisar LR; akun HPP yang sudah terakumulasi harian langsung ditutup bersama beban lain ke Ikhtisar Laba Rugi",
      "Pada Sistem Perpetual, akun Persediaan Barang Dagang ikut ditutup menjadi Rp0 bersama akun HPP di akhir tahun",
      "Pada Sistem Periodik Pendekatan HPP, akun Pembelian dan Retur Pembelian tidak perlu disesuaikan di AJP melainkan dibiarkan hingga NSSP"
    ],
    "answerIndex": 2,
    "formulaHint": "Perpetual tidak memakai akun sementara pembelian (langsung Persediaan) dan langsung mendebit HPP saat jual; pada akhir tahun cukup AJP selisih fisik (jika ada), lalu tutup Penjualan, Retur/Potongan Penjualan, HPP, Beban, dan Prive.",
    "solution": [
      "Dalam Sistem Perpetual, setiap pembelian/retur/potongan pembelian langsung memperbarui akun Persediaan Barang Dagang dan setiap penjualan langsung mencatat HPP, sehingga pada akhir tahun tidak ada akun Pembelian/Retur Pembelian/Potongan Pembelian untuk disesuaikan maupun ditutup.",
      "Penyesuaian persediaan di Sistem Perpetual hanya dilakukan jika terdapat selisih antara catatan buku dan hasil stock opname fisik (shrinkage), bukan memindahkan Persediaan Awal dan Akhir.",
      "Pada tahap Jurnal Penutup, kedua sistem sama-sama menutup Penjualan, Retur/Potongan Penjualan, HPP, seluruh Beban Operasional, Ikhtisar Laba Rugi, serta Prive sehingga NSSP hanya menyisakan akun riil."
    ]
  },
  {
    "id": "k12-cur-171",
    "conceptKey": "g12:bab8:analisis-modal-kerja-bersih-dan-quick-ratio-neraca-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & Analisis Laporan Keuangan — Modal Kerja Bersih & Quick Ratio",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut menyajikan sebagian pos Laporan Posisi Keuangan (Neraca) Berklasifikasi milik PT Distribusi Pangan per 31 Desember. Dengan mengelompokkan Aset Lancar, Aset Cepat (Quick Assets), dan Liabilitas Lancar secara presisi, besar Modal Kerja Bersih (Net Working Capital), Current Ratio, dan Quick Ratio (Acid-Test Ratio) perusahaan secara berturut-turut adalah...",
    "media": {
      "type": "table",
      "title": "Cuplikan Neraca Berklasifikasi PT Distribusi Pangan (Rp Juta)",
      "caption": "Utang Obligasi 5 tahun termasuk Liabilitas Jangka Panjang, bukan Liabilitas Lancar.",
      "headers": [
        "Pos Aset",
        "Nilai (Rp Juta)",
        "Pos Liabilitas",
        "Nilai (Rp Juta)"
      ],
      "rows": [
        [
          "Kas & Setara Kas",
          "45",
          "Utang Dagang",
          "65"
        ],
        [
          "Piutang Dagang Bersih",
          "55",
          "Utang Gaji",
          "15"
        ],
        [
          "Persediaan Barang Dagang",
          "80",
          "Utang Bank Jangka Pendek",
          "20"
        ],
        [
          "Sewa Dibayar di Muka",
          "20",
          "Utang Obligasi (5 Tahun)",
          "150"
        ]
      ]
    },
    "options": [
      "Modal Kerja Bersih −Rp50 juta; Current Ratio 0,80×; Quick Ratio 0,40×",
      "Modal Kerja Bersih Rp80 juta; Current Ratio 1,80×; Quick Ratio 1,00×",
      "Modal Kerja Bersih Rp100 juta; Current Ratio 2,00×; Quick Ratio 1,20×",
      "Modal Kerja Bersih Rp100 juta; Current Ratio 2,00×; Quick Ratio 1,00×",
      "Modal Kerja Bersih Rp100 juta; Current Ratio 2,00×; Quick Ratio 1,80×"
    ],
    "answerIndex": 3,
    "formulaHint": "Aset Lancar = Kas + Piutang + Persediaan + Sewa Dibayar di Muka. Liabilitas Lancar = Utang Dagang + Utang Gaji + Utang Bank Jangka Pendek. Quick Assets = Kas + Piutang (keluarkan Persediaan & Sewa Dibayar di Muka!).",
    "solution": [
      "Total Aset Lancar = Kas (45) + Piutang (55) + Persediaan (80) + Sewa Dibayar di Muka (20) = Rp200.000.000. Total Liabilitas Lancar = Utang Dagang (65) + Utang Gaji (15) + Utang Bank Jangka Pendek (20) = Rp100.000.000 (Utang Obligasi 5 tahun dikeluarkan karena jangka panjang).",
      "Modal Kerja Bersih (NWC) = Rp200 jt − Rp100 jt = Rp100.000.000; Current Ratio = 200 ÷ 100 = 2,00×.",
      "Quick Assets = Kas (45) + Piutang (55) = Rp100.000.000 (Persediaan dan Sewa Dibayar di Muka dikeluarkan karena tidak serta-merta cair menjadi kas) → Quick Ratio = 100 ÷ 100 = 1,00×."
    ]
  },
  {
    "id": "k12-cur-172",
    "conceptKey": "g12:bab8:audit-window-dressing-penjualan-fiktif-akhir-tahun-cutoff",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Laporan Keuangan & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Deteksi Rekayasa Cut-Off Penjualan (Window Dressing)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Demi mengejar target bonus tahunan, seorang manajer cabang perusahaan dagang pada 30 Desember 2025 sengaja mencatat pengiriman barang titipan konsinyasi senilai harga jual Rp80.000.000 (HPP Rp52.000.000) seolah-olah telah terjual kredit ke toko rekanan, lalu mencatat pembatalan/retur penuh pada 3 Januari 2026. Evaluasi dampak manipulasi pisah batas (cut-off / window dressing) tersebut pada laporan keuangan 2025 dan cara auditor mendeteksinya adalah...",
    "options": [
      "Hanya memengaruhi Laba Kotor 2025 sebesar Rp80 juta tanpa mengubah saldo Piutang maupun Persediaan di Neraca",
      "Tidak menimbulkan salah saji material karena transaksi langsung dibatalkan pada 3 Januari 2026",
      "Laba Kotor 2025 menjadi terlalu rendah Rp28 juta dan Persediaan terlalu tinggi Rp52 juta",
      "Auditor cukup memeriksa keseimbangan Total Debit dan Kredit Neraca Saldo 2025 untuk langsung membuktikan adanya manipulasi tersebut",
      "Penjualan dan Piutang 2025 overstated Rp80 juta, Persediaan understated Rp52 juta, dan Laba Kotor 2025 overstated Rp28 juta; auditor mendeteksinya lewat uji pisah batas (cut-off test) faktur akhir Desember serta memeriksa lonjakan retur penjualan tidak wajar di awal Januari"
    ],
    "answerIndex": 4,
    "formulaHint": "Barang konsinyasi belum terjual ke konsumen akhir BELUM boleh diakui sebagai penjualan. Rekayasa penjualan (Rp80 jt) & HPP (Rp52 jt) menggelembungkan Laba Kotor Rp28 jt dan selalu meninggalkan jejak retur jumbo di awal Januari!",
    "solution": [
      "Secara substansi, hak milik barang konsinyasi belum berpindah sehingga pengakuan penjualan pada 30 Des 2025 melanggar prinsip pengakuan pendapatan (PSAK 115).",
      "Akibatnya pada laporan 2025: Penjualan & Piutang Dagang overstated Rp80 juta, HPP overstated Rp52 juta (Persediaan understated Rp52 juta), sehingga Laba Kotor & Laba Bersih overstated sebesar Rp80 jt − Rp52 jt = Rp28.000.000.",
      "Karena jurnal fiktif tetap seimbang Debit = Kredit, auditor mendeteksinya melalui pengujian cut-off dokumen pengiriman akhir Desember, konfirmasi piutang eksternal, serta menelaah lonjakan Nota Kredit/retur penjualan di awal Januari 2026."
    ]
  },
  {
    "id": "k12-cur-173",
    "conceptKey": "g12:bab9:rekonsiliasi-bank-dua-sisi-dan-jurnal-penyesuaian-kas",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Pengendalian Kas & Rekonsiliasi Bank)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 31 Oktober, saldo Kas menurut Rekening Koran Bank sebesar Rp124.500.000 berbeda dengan saldo Kas menurut buku besar toko e-commerce \"Karya\" sebesar Rp118.200.000 akibat empat pos rekonsiliasi pada tabel berikut. Berapakah saldo Kas yang benar setelah rekonsiliasi dan pos mana saja yang WAJIB dibuatkan ayat jurnal penyesuaian oleh perusahaan?",
    "media": {
      "type": "table",
      "title": "Data Pos Rekonsiliasi Bank Toko \"Karya\" per 31 Oktober",
      "caption": "Pisahkan pos penyesuaian sisi Bank (belum dicatat bank) dari sisi Buku (belum dicatat perusahaan).",
      "headers": [
        "No",
        "Uraian Pos Selisih Rekonsiliasi",
        "Nominal"
      ],
      "rows": [
        [
          "(1)",
          "Setoran hasil settlement e-commerce dalam perjalanan (Deposit in Transit)",
          "Rp16.800.000"
        ],
        [
          "(2)",
          "Cek pembayaran pemasok yang belum dicairkan ke bank (Outstanding Check)",
          "Rp21.300.000"
        ],
        [
          "(3)",
          "Pendapatan jasa giro (bunga bank) Oktober belum dicatat perusahaan",
          "Rp2.400.000"
        ],
        [
          "(4)",
          "Biaya administrasi bulanan bank belum dicatat perusahaan",
          "Rp600.000"
        ]
      ]
    },
    "options": [
      "Saldo Kas benar Rp120.000.000; perusahaan hanya wajib membuat jurnal penyesuaian untuk pos (3) Jasa Giro (+Kas) dan pos (4) Biaya Administrasi Bank (−Kas)",
      "Saldo Kas benar Rp120.000.000; perusahaan wajib membuat jurnal penyesuaian untuk keempat pos (1), (2), (3), dan (4)",
      "Saldo Kas benar Rp129.000.000; perusahaan hanya perlu menjurnal pos (1) dan pos (2)",
      "Saldo Kas benar Rp116.400.000; hanya pos (2) dan pos (4) yang dijurnal perusahaan",
      "Saldo Kas benar Rp122.700.000; tidak ada pos yang perlu dijurnal karena saldo bank otomatis benar"
    ],
    "answerIndex": 0,
    "formulaHint": "Sisi Bank benar = Saldo Bank + Deposit in Transit − Outstanding Check. Sisi Buku benar = Saldo Buku + Jasa Giro − Biaya Admin. Jurnal penyesuaian HANYA untuk pos sisi Buku!",
    "solution": [
      "Rekonsiliasi sisi Bank = Rp124.500.000 + Rp16.800.000 (Deposit in Transit) − Rp21.300.000 (Outstanding Check) = Rp120.000.000.",
      "Rekonsiliasi sisi Buku = Rp118.200.000 + Rp2.400.000 (Jasa Giro) − Rp600.000 (Biaya Administrasi) = Rp120.000.000 (cocok seimbang).",
      "Pos (1) dan (2) sudah dicatat benar oleh perusahaan (tinggal menunggu kliring di bank), sehingga ayat jurnal penyesuaian di pembukuan perusahaan HANYA dibuat untuk pos (3) D Kas / K Pendapatan Bunga Rp2,4 juta dan pos (4) D Beban Administrasi Bank / K Kas Rp600 ribu."
    ]
  },
  {
    "id": "k12-cur-174",
    "conceptKey": "g12:bab9:pengakuan-pendapatan-agen-vs-prinsipal-gmv-marketplace",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN & PSAK 115 — Pengakuan Pendapatan Platform Marketplace",
    "source_url": "https://web.iaiglobal.or.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sepanjang kuartal I, sebuah platform marketplace digital memfasilitasi total nilai transaksi (Gross Merchandise Value / GMV) milik ribuan penjual UMKM sebesar Rp500.000.000. Platform mengenakan biaya komisi layanan sebesar 6% dari GMV, sedangkan kepemilikan barang, penetapan harga jual, serta risiko kerusakan stok sepenuhnya berada pada penjual UMKM (dana pembeli hanya singgah di rekening bersama / escrow). Sesuai standar akuntansi pengakuan pendapatan (Agen vs Prinsipal), nominal pendapatan yang sah diakui platform dan perlakuan sisa dananya adalah...",
    "options": [
      "GMV Rp500.000.000 langsung menambah Ekuitas platform sebagai Modal Disetor Tambahan",
      "Platform bertindak sebagai Agen sehingga hanya sah mengakui pendapatan komisi sebesar Rp30.000.000 (6% × Rp500 juta), sementara Rp470.000.000 dicatat sebagai Liabilitas Utang Titipan Penjual (Escrow) sampai diteruskan ke penjual",
      "Platform wajib mengakui seluruh GMV Rp500.000.000 sebagai Pendapatan Penjualan dan mencatat Rp470.000.000 sebagai HPP agar skala bisnis terlihat besar",
      "Platform tidak mengakui pendapatan apa pun sampai seluruh penjual UMKM menerbitkan laporan keuangan tahunan",
      "Platform mengakui pendapatan Rp470.000.000 dan mencatat komisi Rp30.000.000 sebagai Beban Promosi"
    ],
    "answerIndex": 1,
    "formulaHint": "Jika entitas tidak mengendalikan barang/risiko persediaan sebelum diserahkan ke pembeli, entitas adalah AGEN (akui pendapatan NETO berupa komisi/fee saja, bukan GMV bruto!).",
    "solution": [
      "Dalam PSAK 115 (Pendapatan dari Kontrak dengan Pelanggan), marketplace yang hanya mempertemukan pembeli dan penjual tanpa menguasai stok maupun menentukan harga berperan sebagai Agen, bukan Prinsipal.",
      "Oleh karena itu, pendapatan yang sah diakui pada Laporan Laba Rugi hanyalah komisi layanan sebesar 6% × Rp500.000.000 = Rp30.000.000.",
      "Dana milik penjual sebesar Rp470.000.000 yang ditampung sementara di rekening escrow merupakan kewajiban jangka pendek (Utang Titipan Penjual), bukan pendapatan platform."
    ]
  },
  {
    "id": "k12-cur-175",
    "conceptKey": "g12:bab9:analisis-unit-economics-cac-vs-ltv-startup-digital",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Unit Economics CAC, LTV & Keberlanjutan Startup",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan biaya akuisisi pelanggan (Customer Acquisition Cost / CAC) dan nilai kontribusi laba bersih seumur hidup pelanggan (Customer Lifetime Value / LTV) antara Startup A (ekspansi promo bakar uang agresif) dan Startup B (fokus retensi pelanggan) dalam ribuan Rupiah. Diagnosis keberlanjutan model bisnis yang paling akurat berdasarkan rasio LTV ÷ CAC adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Unit Economics CAC vs LTV Startup A dan Startup B (Rp Ribu)",
      "caption": "Startup A: CAC 180 vs LTV 120; Startup B: CAC 150 vs LTV 540 (patokan sehat umumnya LTV ÷ CAC ≥ 3×).",
      "data": {
        "labels": [
          "CAC Startup A",
          "LTV Startup A",
          "CAC Startup B",
          "LTV Startup B"
        ],
        "values": [
          180,
          120,
          150,
          540
        ],
        "unit": " rb"
      }
    },
    "options": [
      "Startup B berada dalam kondisi tidak sehat karena selisih LTV terhadap CAC terlalu besar",
      "Rasio LTV ÷ CAC tidak memengaruhi arus kas maupun kebutuhan pendanaan modal ventura startup",
      "Model bisnis Startup A tidak berkelanjutan karena rasio LTV ÷ CAC hanya 0,67× (rugi bersih Rp60.000 per pelanggan baru) sehingga makin cepat pengguna tumbuh makin cepat modal habis; Startup B sehat dengan rasio 3,60×",
      "Startup A lebih unggul karena berani mengeluarkan biaya pemasaran CAC lebih besar Rp30.000 daripada Startup B",
      "Startup A akan otomatis mencetak laba bersih segera setelah jumlah penggunanya bertambah sepuluh kali lipat tanpa mengubah CAC maupun LTV"
    ],
    "answerIndex": 2,
    "formulaHint": "Unit economics sehat mensyaratkan LTV > CAC (idealnya LTV ÷ CAC ≥ 3×). Jika LTV < CAC, setiap tambahan pelanggan baru justru menghasilkan kerugian marjinal negatif!",
    "solution": [
      "Startup A mengeluarkan biaya Rp180.000 untuk mendatangkan pelanggan yang sepanjang masa aktifnya hanya menghasilkan kontribusi margin Rp120.000 (LTV ÷ CAC = 0,67×; rugi Rp60.000/pelanggan).",
      "Sebaliknya, Startup B meraih rasio LTV ÷ CAC = 540 ÷ 150 = 3,60× (surplus kontribusi Rp390.000/pelanggan), menunjukkan retensi kuat dan biaya akuisisi terkendali.",
      "Tanpa memotong subsidi akuisisi atau menaikkan retensi/monetisasi, ekspansi cepat Startup A justru mempercepat pengurasan kas (cash burn)."
    ]
  },
  {
    "id": "k12-cur-176",
    "conceptKey": "g12:bab9:efek-jaringan-dua-sisi-dan-interoperabilitas-qris",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Ekonomi Platform & Sistem Pembayaran Digital)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebelum hadirnya standar nasional QRIS oleh Bank Indonesia, setiap aplikasi dompet digital mencetak kode QR eksklusif sehingga kasir warung terpaksa memajang lima stiker QR berbeda dan pelaku kecil terancam tersingkir oleh dominasi satu aplikasi terbesar. Ditinjau dari teori ekonomi platform (Two-Sided Network Effect), dampak ekonomi utama dari penerapan standar terbuka interoperabel QRIS adalah...",
    "options": [
      "Mewajibkan seluruh UMKM memiliki lima rekening bank berbeda untuk menerima pembayaran lintas dompet digital",
      "Menghapus kewenangan Bank Indonesia dalam mengawasi penyelenggara jasa sistem pembayaran",
      "Menggantikan seluruh fungsi uang kartal sehingga masyarakat dilarang bertransaksi memakai uang tunai",
      "Memperluas efek jaringan lintas sisi secara inklusif tanpa mengunci pedagang maupun konsumen ke satu penyedia monopoli, menekan biaya transaksi merchant, dan memicu persaingan sehat berbasis mutu layanan",
      "Menghilangkan seluruh manfaat efek jaringan sehingga jumlah transaksi non-tunai UMKM menurun drastis"
    ],
    "answerIndex": 3,
    "formulaHint": "Two-Sided Network Effect pada platform tertutup rawan memicu pasar \"winner-takes-all\" (monopoli). Standar interoperabilitas terbuka (QRIS) menyatukan jaringan lintas penyedia sehingga persaingan tetap terjaga.",
    "solution": [
      "Pada pasar dua sisi (pedagang dan konsumen), efek jaringan tertutup mendorong dominasi satu pemain raksasa yang kelak dapat menaikkan biaya transaksi (MDR) sepihak karena merchant tidak punya pilihan lain.",
      "Interoperabilitas QRIS (satu kode QR untuk semua bank dan dompet digital) memungkinkan seluruh UMKM menikmati skala jaringan nasional sekaligus mencegah fragmentasi dan penguncian (lock-in) monopoli.",
      "Penyedia jasa pembayaran kini bersaing pada kecepatan, keamanan, dan fitur nilai tambah, bukan pada penguasaan stiker QR eksklusif di kasir."
    ]
  },
  {
    "id": "k12-cur-177",
    "conceptKey": "g12:bab9:perbandingan-p2p-lending-berizin-ojk-vs-pinjol-ilegal",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Edukasi Literasi Keuangan OJK — Mitigasi Risiko Fintech Lending",
    "source_url": "https://www.ojk.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Seorang pelaku UMKM mikro membutuhkan dana cepat Rp5.000.000 untuk membeli stok menjelang Lebaran dan membandingkan dua aplikasi pinjaman daring: Aplikasi X (tidak terdaftar OJK, menawarkan cair 5 menit dengan syarat izin akses seluruh daftar kontak telepon & galeri foto, serta potongan biaya awal 25% plus bunga harian 1,5%) versus Aplikasi Y (berizin OJK, mewajibkan verifikasi e-KYC, hanya mengakses kamera-mikrofon-lokasi, dan mematuhi batas manfaat ekonomi harian OJK). Evaluasi risiko keuangan dan perlindungan konsumen yang paling tepat adalah...",
    "options": [
      "Aplikasi X lebih menguntungkan bagi UMKM karena tidak memerlukan verifikasi e-KYC sehingga data pribadi tetap aman",
      "Potongan awal 25% pada Aplikasi X berarti UMKM hanya perlu mengembalikan Rp3.750.000 saat jatuh tempo",
      "Bunga harian 1,5% pada Aplikasi X lebih murah daripada bunga kredit perbankan 12% per tahun",
      "Aplikasi Y berizin OJK otomatis membebaskan peminjam dari kewajiban melunasi pokok pinjaman jika usaha sepi",
      "Aplikasi X adalah pinjol ilegal berbiaya efektif mencekik (>500%/tahun termasuk potongan awal 25%) yang berisiko teror penagihan dan penyalahgunaan data pribadi; UMKM wajib memilih Aplikasi Y yang diawasi OJK atau KUR perbankan serta memastikan rasio cicilan tidak melampaui 30% arus kas bersih"
    ],
    "answerIndex": 4,
    "formulaHint": "Ciri P2P Lending legal OJK: prinsip CAMILAN (hanya akses Camera, Microphone, Location), terverifikasi di kanal resmi OJK, bunga transparan dibatasi regulasi, dan penagihan beretika. Bunga harian 1,5% = 45%/bulan (>540%/tahun)!",
    "solution": [
      "Pada Aplikasi X (ilegal), potongan awal 25% membuat dana cair hanya Rp3.750.000 namun kewajiban pokok tetap Rp5.000.000 ditambah bunga 1,5%/hari (45%/bulan), menjerumuskan UMKM ke jerat gali lubang tutup lubang sekaligus membahayakan privasi seluruh kontak telepon.",
      "Sesuai regulasi OJK, fintech lending legal hanya boleh mengakses Kamera, Mikrofon, dan Lokasi (CAMILAN), memiliki batas maksimum manfaat ekonomi harian, dan tunduk pada kode etik penagihan serta pelaporan kredit resmi.",
      "Keputusan finansial yang sehat adalah memilih penyedia berizin OJK (atau fasilitas KUR berbunga rendah) serta menghitung kemampuan bayar agar total cicilan aman di bawah 30% pendapatan bersih bulanan."
    ]
  },
  {
    "id": "k12-cur-178",
    "conceptKey": "g12:bab9:bedah-utbk-sensitivitas-icr-dan-laba-saat-suku-bunga-naik",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.04.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Bedah Lintas Topik TKA Ekonomi: Rasio Keuangan & Suku Bunga Makro",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "PT Logistik Nusantara memiliki Laba Operasional (EBIT) stabil sebesar Rp90.000.000/tahun dan Utang Bank berbunga mengambang (floating rate) sebesar Rp500.000.000. Ketika Bank Indonesia menaikkan suku bunga acuan guna meredam inflasi, suku bunga kredit perusahaan ikut melonjak dari 9%/tahun menjadi 12%/tahun. Dampak gabungan kebijakan moneter ketat tersebut terhadap Interest Coverage Ratio (ICR = EBIT ÷ Beban Bunga) dan Laba Sebelum Pajak (EBT) perusahaan adalah...",
    "options": [
      "Beban bunga naik dari Rp45 juta menjadi Rp60 juta (+33,3%), ICR merosot dari 2,00× menjadi 1,50× (ruang pengaman bunga menyempit), dan EBT anjlok 33,3% dari Rp45 juta turun menjadi Rp30 juta",
      "Beban bunga naik Rp15 juta, ICR naik dari 1,50× menjadi 2,00×, dan EBT turun hanya 3%",
      "Kenaikan suku bunga acuan Bank Indonesia tidak memengaruhi laporan laba rugi perusahaan selama EBIT stabil Rp90 juta",
      "Beban bunga naik menjadi Rp75 juta sehingga perusahaan langsung menderita rugi operasional",
      "ICR turun dari 3,00× menjadi 2,00× sementara EBT tetap Rp45 juta karena beban bunga tidak memotong EBT"
    ],
    "answerIndex": 0,
    "formulaHint": "Beban Bunga = Pokok Utang × Suku Bunga. EBT = EBIT − Beban Bunga. ICR = EBIT ÷ Beban Bunga (semakin rendah ICR, semakin rentan perusahaan terhadap risiko gagal bayar bunga).",
    "solution": [
      "Pada suku bunga 9%: Beban Bunga = 9% × Rp500 jt = Rp45 jt; ICR = 90 ÷ 45 = 2,00×; EBT = Rp90 jt − Rp45 jt = Rp45 juta.",
      "Pada suku bunga 12%: Beban Bunga = 12% × Rp500 jt = Rp60 jt; ICR = 90 ÷ 60 = 1,50×; EBT = Rp90 jt − Rp60 jt = Rp30 juta.",
      "Penurunan EBT = (Rp45 jt − Rp30 jt) ÷ Rp45 jt = 33,3%. Kasus ini menunjukkan transmisi langsung kebijakan moneter ketat terhadap risiko solvabilitas korporasi yang bergantung pada utang bunga mengambang."
    ]
  },
  {
    "id": "k12-cur-179",
    "conceptKey": "g12:bab9:pengelolaan-kas-kecil-metode-imprest-vs-fluktuatif",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Akuntansi Dana Kas Kecil)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perusahaan rintisan teknologi membentuk dana Kas Kecil (Petty Cash) sebesar Rp5.000.000 menggunakan Metode Dana Tetap (Imprest Fund System). Selama dua minggu pertama, pemegang kas kecil mengeluarkan uang untuk kurir dokumen Rp1.200.000, pembelian alat tulis kantor Rp1.500.000, dan konsumsi rapat Rp700.000 (sisa uang tunai di brankas Rp1.600.000). Pencatatan jurnal yang tepat pada saat PENGISIAN KEMBALI (replenishment) dana kas kecil beserta saldo buku besar akun Kas Kecil adalah...",
    "options": [
      "Debit Beban Kurir Rp1.200.000, Debit Beban ATK Rp1.500.000, Debit Beban Rapat Rp700.000 / Kredit Kas Kecil Rp3.400.000; saldo akun Kas Kecil menjadi Rp1.600.000",
      "Debit Beban Kurir Rp1.200.000, Debit Beban ATK Rp1.500.000, Debit Beban Rapat Rp700.000 / Kredit Kas Bank Rp3.400.000; saldo akun Kas Kecil di buku besar tetap statis Rp5.000.000",
      "Debit Kas Kecil Rp3.400.000 / Kredit Kas Bank Rp3.400.000; seluruh beban sudah dijurnal satu per satu saat kuitansi keluar",
      "Debit Beban Operasional Rp5.000.000 / Kredit Kas Kecil Rp5.000.000; saldo akun Kas Kecil menjadi Rp0",
      "Debit Kas Kecil Rp5.000.000 / Kredit Kas Bank Rp5.000.000; saldo akun Kas Kecil menjadi Rp8.400.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Metode Imprest (Dana Tetap): saat terjadi pengeluaran hanya kumpulkan bukti/nota (tidak dijurnal). Saat pengisian kembali: Debit masing-masing akun Beban / Kredit Kas Bank → akun Kas Kecil tidak tersentuh (tetap Rp5 juta)!",
    "solution": [
      "Pada metode Imprest, saldo buku besar akun Kas Kecil tidak berubah sejak pembentukan (tetap Rp5.000.000) kecuali manajemen secara resmi menaikkan atau menurunkan plafon dana.",
      "Pengeluaran harian Rp1.200.000 + Rp1.500.000 + Rp700.000 = Rp3.400.000 dicatat sekaligus saat kasir menyerahkan kumpulan bukti untuk pengisian kembali.",
      "Ayat jurnal pengisian kembali: Debit Beban Kurir Rp1.200.000, Debit Beban ATK Rp1.500.000, Debit Beban Rapat Rp700.000, dan Kredit Kas Bank Rp3.400.000 sehingga uang fisik di kotak kembali penuh Rp1.600.000 + Rp3.400.000 = Rp5.000.000."
    ]
  },
  {
    "id": "k12-cur-180",
    "conceptKey": "g12:bab9:bedah-utbk-bep-unit-rupiah-dan-margin-of-safety-umkm",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN & OSN Ekonomi - Analisis Titik Impas (BEP) & Margin of Safety",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut menyajikan struktur biaya dan volume penjualan bulanan sebuah UMKM produsen kemasan ramah lingkungan. Berdasarkan analisis titik impas (Break-Even Point / BEP) dan batas keamanan penjualan (Margin of Safety), kesimpulan paling akurat adalah...",
    "media": {
      "type": "table",
      "title": "Struktur Biaya & Volume Penjualan Bulanan UMKM Kemasan Hijau",
      "caption": "Margin Kontribusi per unit = Harga Jual − Biaya Variabel per unit.",
      "headers": [
        "Parameter Operasional",
        "Nilai"
      ],
      "rows": [
        [
          "Biaya Tetap Bulanan (FC)",
          "Rp48.000.000"
        ],
        [
          "Harga Jual per Paket (P)",
          "Rp80.000"
        ],
        [
          "Biaya Variabel per Paket (VC)",
          "Rp50.000"
        ],
        [
          "Penjualan Aktual Bulan Ini (Q)",
          "2.000 paket (Rp160.000.000)"
        ]
      ]
    },
    "options": [
      "BEP tercapai pada 1.600 paket (Rp128.000.000), Laba Operasi Rp32.000.000, dan Margin of Safety sebesar 25%",
      "UMKM sedang merugi karena Biaya Tetap Rp48 juta lebih besar daripada Margin Kontribusi total",
      "BEP tercapai pada 1.600 paket (Rp128.000.000), Laba Operasi aktual sebesar Rp12.000.000, dan Margin of Safety sebesar 20% (penjualan boleh turun maksimal 400 paket sebelum perusahaan mulai merugi)",
      "BEP tercapai pada 960 paket (Rp76.800.000), Laba Operasi Rp31.200.000, dan Margin of Safety sebesar 52%",
      "BEP tercapai pada 600 paket (Rp48.000.000), Laba Operasi Rp42.000.000, dan Margin of Safety sebesar 70%"
    ],
    "answerIndex": 2,
    "formulaHint": "BEP Unit = FC ÷ (P − VC); BEP Rupiah = BEP Unit × P; Laba = (Q − BEP Unit) × (P − VC); Margin of Safety = [(Q − BEP Unit) ÷ Q] × 100%.",
    "solution": [
      "Margin Kontribusi per paket = Rp80.000 − Rp50.000 = Rp30.000. BEP Unit = Rp48.000.000 ÷ Rp30.000 = 1.600 paket; BEP Rupiah = 1.600 × Rp80.000 = Rp128.000.000.",
      "Pada penjualan aktual 2.000 paket (surplus 400 paket di atas BEP), Laba Operasi = 400 × Rp30.000 = Rp12.000.000 (cek: Omzet Rp160 jt − VC Rp100 jt − FC Rp48 jt = Rp12 jt).",
      "Margin of Safety = [(2.000 − 1.600) ÷ 2.000] × 100% = 20%, artinya perusahaan memiliki bantalan aman penurunan omzet maksimal 20% sebelum menyentuh titik rugi."
    ]
  },
  {
    "id": "k12-cur-181",
    "conceptKey": "g12:bab9:perbandingan-ekosistem-bnpl-vs-securities-crowdfunding-ojk",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Komparatif Model Fintech BNPL vs SCF",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut membandingkan dua layanan fintech modern yang sama-sama diawasi OJK: Buy Now Pay Later (BNPL) dan Securities Crowdfunding (SCF / Layanan Urun Dana). Perbedaan fungsi ekonomi, profil risiko, dan pencatatan pada SLIK OJK yang paling tepat antara keduanya adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Perbandingan Alur Fintech Konsumtif (BNPL) vs Pendanaan Produktif (SCF)",
      "caption": "Pemilihan instrumen fintech harus selaras dengan tujuan konsumsi vs ekspansi modal usaha.",
      "data": {
        "steps": [
          "BNPL: Kredit Konsumsi Instan",
          "Catat SLIK → Risiko Gagal Bayar",
          "SCF: Urun Dana Saham/Sukuk UMKM",
          "Pembiayaan Ekspansi Usaha Produktif"
        ]
      }
    },
    "options": [
      "SCF merupakan pinjaman konsumtif tanpa batas yang khusus digunakan individu untuk berbelanja gaya hidup di e-commerce",
      "Baik BNPL maupun SCF keduanya mengharuskan peminjam menyerahkan sertifikat rumah sebagai agunan wajib",
      "Penggunaan BNPL untuk konsumsi rutin secara otomatis meningkatkan aset produktif dan rasio tabungan rumah tangga",
      "BNPL adalah fasilitas pembiayaan konsumsi jangka pendek yang tercatat di SLIK OJK sehingga penunggakan merusak skor kredit (mempersulit pengajuan KPR/kredit usaha), sedangkan SCF adalah alternatif pendanaan pasar modal berbasis urun dana efek (saham/obligasi/sukuk) bagi ekspansi UMKM produktif",
      "BNPL tidak pernah dilaporkan ke sistem informasi kredit OJK sehingga keterlambatan bayar tidak berdampak pada riwayat kredit perbankan"
    ],
    "answerIndex": 3,
    "formulaHint": "BNPL = kredit cicilan konsumtif (tercatat di SLIK OJK, rawan over-indebtedness jika tidak disiplin). SCF = pasar modal mini bagi UMKM menghimpun modal produktif dari pemodal ritel berizin OJK.",
    "solution": [
      "BNPL mempermudah transaksi belanja e-commerce, namun tetap merupakan utang pembiayaan resmi yang dilaporkan ke SLIK OJK; menumpuk cicilan konsumtif di atas kapasitas bayar akan menurunkan kolektibilitas kredit dan menghambat akses kredit produktif di masa depan.",
      "Sebaliknya, Securities Crowdfunding (SCF) memungkinkan UMKM berbadan hukum menghimpun modal ekspansi melalui penerbitan saham, obligasi, atau sukuk kepada investor publik di bawah pengawasan OJK.",
      "Literasi digital ekonomi menuntut masyarakat membedakan secara tegas utang konsumtif jangka pendek dari instrumen pendanaan usaha produktif."
    ]
  },
  {
    "id": "k12-cur-182",
    "conceptKey": "g12:bab9:dampak-ekonomi-ppn-pmse-layanan-digital-lintas-negara",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Fintech & Bedah Analitis TKA Ekonomi",
    "subchapter_code": "12.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Kebijakan Fiskal Kemenkeu & TKA - Pajak Pertambahan Nilai PMSE",
    "source_url": "https://www.pajak.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pemerintah Indonesia menunjuk perusahaan teknologi global penyedia layanan streaming, komputasi awan (cloud), dan gim daring tanpa kantor fisik di Indonesia sebagai pemungut Pajak Pertambahan Nilai Perdagangan Melalui Sistem Elektronik (PPN PMSE). Tujuan kebijakan ekonomi dan keadilan fiskal utama dari regulasi tersebut adalah...",
    "options": [
      "Melarang seluruh perusahaan teknologi asing menjual layanan perangkat lunak dan cloud kepada masyarakat Indonesia",
      "Mengenakan pajak berganda kepada pengembang aplikasi lokal agar beralih ke pasar ekspor",
      "Menggantikan seluruh pungutan Pajak Penghasilan (PPh) badan perusahaan multinasional menjadi nol persen",
      "Menurunkan harga langganan seluruh layanan hiburan asing di pasar domestik sebesar 11%",
      "Menciptakan kesetaraan perlakuan pajak (level playing field) antara penyedia layanan digital luar negeri dan pelaku usaha domestik yang selama ini sudah dipungut PPN, sekaligus menjaga penerimaan negara dari basis konsumsi digital domestik"
    ],
    "answerIndex": 4,
    "formulaHint": "PPN berbasis destinasi konsumsi (destination principle): jasa digital yang dikonsumsi di Indonesia wajib dikenai PPN setara penyedia lokal agar adil (level playing field) dan mencegah erosi penerimaan pajak.",
    "solution": [
      "Sebelum berlakunya PPN PMSE, konsumen Indonesia yang membeli layanan digital lokal dikenakan PPN, sedangkan layanan serupa dari raksasa teknologi luar negeri tanpa kehadiran fisik tidak terpungut PPN — menciptakan ketimpangan daya saing harga.",
      "Dengan menunjuk platform global sebagai pemungut PPN PMSE berdasarkan prinsip negara tujuan konsumsi (destination principle), kompetisi antara penyedia lokal dan asing menjadi setara (level playing field).",
      "Kebijakan ini juga mengamankan basis penerimaan fiskal Indonesia di tengah lonjakan pesat transaksi barang tidak berwujud dan jasa digital lintas batas."
    ]
  },
  {
    "id": "k12-cur-183",
    "conceptKey": "g12:bab10:kalkulasi-penerimaan-tarif-dan-dwl-kurva-impor-baja",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 10: Analisis Kesejahteraan Tarif Impor)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada kurva permintaan dan penawaran pasar baja domestik berikut, harga pasar dunia bebas (Pw) adalah Rp10.000/kg di mana produksi domestik 20 ton (20.000 kg) dan konsumsi domestik 80 ton (80.000 kg) sehingga impor 60 ton. Pemerintah kemudian menerapkan tarif impor Rp2.000/kg sehingga harga domestik naik ke Rp12.000/kg, produksi domestik naik menjadi 35 ton, dan konsumsi turun menjadi 65 ton (impor tinggal 30 ton). Berapakah penerimaan kas negara dari tarif serta total kerugian bobot mati (Deadweight Loss / DWL) akibat tarif tersebut?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Tarif Impor Rp2.000/kg terhadap Pasar Baja Domestik",
      "caption": "Impor menyusut dari 60 ton (80 − 20) menjadi 30 ton (65 − 35) saat harga naik Rp10.000 → Rp12.000/kg.",
      "data": {
        "xLabel": "Kuantitas Baja (Ton)",
        "yLabel": "Harga (Rp/kg)",
        "shift": "supply_left",
        "eq1Label": "Pw = Rp10.000 (Impor 60t)",
        "eq2Label": "Pw+t = Rp12.000 (Impor 30t)"
      }
    },
    "options": [
      "Penerimaan tarif negara sebesar Rp60.000.000 dan total Deadweight Loss (DWL) sebesar Rp30.000.000 (Rp15 juta inefisiensi produksi + Rp15 juta hilangnya konsumsi)",
      "Penerimaan tarif negara sebesar Rp120.000.000 dan total Deadweight Loss sebesar Rp60.000.000",
      "Penerimaan tarif negara sebesar Rp60.000.000 dan total Deadweight Loss sebesar Rp15.000.000",
      "Penerimaan tarif negara sebesar Rp70.000.000 dan tidak ada Deadweight Loss karena produsen lokal diuntungkan",
      "Penerimaan tarif negara sebesar Rp30.000.000 dan total Deadweight Loss sebesar Rp60.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Penerimaan Tarif = Volume Impor Setelah Tarif × Tarif/kg. DWL = Luas 2 segitiga = ½ × ΔProduksi × Tarif + ½ × ΔKonsumsi × Tarif (1 ton = 1.000 kg).",
    "solution": [
      "Volume impor setelah tarif = 65 ton − 35 ton = 30 ton = 30.000 kg. Penerimaan tarif negara = 30.000 kg × Rp2.000/kg = Rp60.000.000.",
      "Segitiga DWL efisiensi produksi (pengalihan produksi ke produsen lokal berbiaya lebih mahal) = ½ × (35.000 − 20.000) × Rp2.000 = ½ × 15.000 × Rp2.000 = Rp15.000.000.",
      "Segitiga DWL konsumsi (konsumen tersingkir akibat harga naik) = ½ × (80.000 − 65.000) × Rp2.000 = Rp15.000.000 → Total Deadweight Loss = Rp15 juta + Rp15 juta = Rp30.000.000."
    ]
  },
  {
    "id": "k12-cur-184",
    "conceptKey": "g12:bab10:analisis-transaksi-berjalan-dan-neraca-keseluruhan-npi",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN & Statistik Bank Indonesia - Struktur Neraca Pembayaran",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan ikhtisar Neraca Pembayaran suatu negara selama satu tahun (dalam USD Miliar, tanpa selisih perhitungan bersih). Berdasarkan data tersebut, posisi Transaksi Berjalan (Current Account), Neraca Keseluruhan (Overall Balance), serta dampaknya terhadap posisi Cadangan Devisa bank sentral adalah...",
    "media": {
      "type": "table",
      "title": "Ikhtisar Komponen Neraca Pembayaran Tahunan (USD Miliar)",
      "caption": "Transaksi Berjalan = Barang + Jasa + Pendapatan Primer + Pendapatan Sekunder.",
      "headers": [
        "Komponen Neraca Pembayaran",
        "Saldo Neto (USD Miliar)"
      ],
      "rows": [
        [
          "Neraca Perdagangan Barang (Ekspor − Impor)",
          "+38,0"
        ],
        [
          "Neraca Jasa (Pengangkutan, Wisata, Asuransi)",
          "−18,5"
        ],
        [
          "Neraca Pendapatan Primer (Dividen & Bunga)",
          "−32,0"
        ],
        [
          "Neraca Pendapatan Sekunder (Remitansi Pekerja Migran)",
          "+6,5"
        ],
        [
          "Transaksi Modal & Finansial (FDI & Portofolio Neto)",
          "+14,0"
        ]
      ]
    },
    "options": [
      "Transaksi Berjalan defisit USD 6,0 miliar; Neraca Keseluruhan defisit USD 20,0 miliar sehingga Cadangan Devisa turun USD 20,0 miliar",
      "Transaksi Berjalan defisit USD 6,0 miliar; Neraca Keseluruhan surplus USD 8,0 miliar sehingga Cadangan Devisa negara bertambah USD 8,0 miliar",
      "Transaksi Berjalan surplus USD 19,5 miliar; Neraca Keseluruhan surplus USD 33,5 miliar sehingga Cadangan Devisa naik USD 33,5 miliar",
      "Transaksi Berjalan defisit USD 12,5 miliar; Neraca Keseluruhan surplus USD 1,5 miliar sehingga Cadangan Devisa naik USD 1,5 miliar",
      "Transaksi Berjalan surplus USD 6,0 miliar; Neraca Keseluruhan defisit USD 8,0 miliar sehingga Cadangan Devisa berkurang USD 8,0 miliar"
    ],
    "answerIndex": 1,
    "formulaHint": "Transaksi Berjalan (CA) = Barang + Jasa + Pendapatan Primer + Pendapatan Sekunder. Neraca Keseluruhan = CA + Transaksi Modal & Finansial (surplus menambah cadangan devisa).",
    "solution": [
      "Transaksi Berjalan (Current Account) = +38,0 − 18,5 − 32,0 + 6,5 = −USD 6,0 miliar (defisit akibat defisit jasa dan pembayaran dividen/bunga ke luar negeri lebih besar daripada surplus perdagangan barang).",
      "Neraca Keseluruhan (Overall Balance) = Transaksi Berjalan (−6,0) + Transaksi Modal & Finansial (+14,0) = +USD 8,0 miliar (surplus karena derasnya arus modal FDI dan portofolio masuk).",
      "Surplus Neraca Keseluruhan +USD 8,0 miliar berarti aliran devisa masuk neto melampaui devisa keluar, sehingga Cadangan Devisa bank sentral bertambah USD 8,0 miliar."
    ]
  },
  {
    "id": "k12-cur-185",
    "conceptKey": "g12:bab10:kurva-valas-kenaikan-bunga-global-dan-intervensi-bi",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Dinamika Kurva Pasar Valuta Asing & Intervensi Bank Sentral",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Kurva pasar valuta asing (Rp per 1 USD) berikut menggambarkan tekanan pasar ketika bank sentral AS menaikkan suku bunga secara agresif sehingga investor asing menarik dana dari pasar SBN domestik dan memborong USD (kurva permintaan USD bergeser ke kanan dari D1 ke D2, mendorong kurs dari Rp15.400 menjadi Rp16.200/USD). Apabila Bank Indonesia melakukan intervensi stabilisasi di pasar spot valas, mekanisme kurva dan konsekuensi cadangan devisa yang terjadi adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Tekanan Capital Outflow pada Pasar Valuta Asing (Rp / USD)",
      "caption": "Lonjakan permintaan USD (D1 → D2) mendorong depresiasi Rupiah bila tanpa penyeimbangan suplai valas.",
      "data": {
        "xLabel": "Kuantitas Valas (USD)",
        "yLabel": "Kurs (Rp / USD)",
        "shift": "demand_right",
        "eq1Label": "E1 (Rp15.400)",
        "eq2Label": "E2 (Rp16.200)"
      }
    },
    "options": [
      "Bank Indonesia mencetak uang Rupiah baru secara masif untuk menggeser kurva penawaran USD ke kiri",
      "Intervensi penjualan USD oleh Bank Indonesia secara otomatis menggandakan saldo cadangan devisa negara",
      "Bank Indonesia menjual USD dari cadangan devisa ke pasar valas sehingga menggeser kurva penawaran USD (S) ke kanan untuk menahan pelemahan Rupiah, dengan konsekuensi saldo cadangan devisa berkurang sementara",
      "Bank Indonesia membeli USD di pasar valas sehingga menggeser kurva permintaan USD makin jauh ke kanan agar Rupiah menguat",
      "Bank Indonesia menurunkan suku bunga BI-Rate mendekati nol agar investor asing tertarik kembali membeli SBN Rupiah"
    ],
    "answerIndex": 2,
    "formulaHint": "Untuk meredam kenaikan kurs Rp/USD (depresiasi Rupiah) akibat lonjakan permintaan USD, bank sentral harus MENAMBAH pasokan USD di pasar (menjual cadangan devisa USD → kurva S bergeser ke kanan).",
    "solution": [
      "Capital outflow mendorong investor asing menukar Rupiah ke USD sehingga permintaan USD melonjak (D1 → D2) dan kurs Rp/USD merangkak naik (Rupiah terdepresiasi).",
      "Intervensi stabilisasi Bank Indonesia dilakukan dengan menjual pasokan Dolar AS dari cadangan devisa ke pasar spot/DNDF, menggeser kurva penawaran USD (S) ke kanan sehingga titik keseimbangan kurs tertahan dari gejolak ekstrem.",
      "Konsekuensi langsung penjualan USD tersebut adalah berkurangnya sebagian cadangan devisa sementara waktu sampai arus modal kembali stabil."
    ]
  },
  {
    "id": "k12-cur-186",
    "conceptKey": "g12:bab10:perhitungan-kurs-jual-kurs-beli-dan-spread-bank-devisa",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 10: Perhitungan Kurs Jual & Kurs Beli)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada suatu hari kerja, papan kurs sebuah bank devisa menampilkan Kurs Beli Rp15.400/USD dan Kurs Jual Rp15.700/USD. Pada hari yang sama, seorang importir menukarkan Rupiah untuk membeli USD 20.000 guna melunasi faktur bahan baku, sedangkan seorang eksportir menukarkan hasil ekspornya sebesar USD 20.000 menjadi Rupiah di bank yang sama. Jumlah Rupiah yang dibayar importir, jumlah Rupiah yang diterima eksportir, dan margin spread keuntungan bank dari kedua transaksi tersebut adalah...",
    "options": [
      "Keduanya memakai kurs tengah Rp15.550/USD sehingga sama-sama bernilai Rp311.000.000 dan margin bank Rp0",
      "Importir membayar Rp314.000.000 dan eksportir juga menerima Rp314.000.000 karena nominal valas sama",
      "Importir membayar Rp308.000.000 dan margin spread bank sebesar Rp3.000.000",
      "Importir membayar Rp314.000.000 (Kurs Jual), eksportir menerima Rp308.000.000 (Kurs Beli), dan margin spread bank sebesar Rp6.000.000",
      "Importir membayar Rp308.000.000 (Kurs Beli), eksportir menerima Rp314.000.000 (Kurs Jual), dan bank rugi Rp6.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Selalu lihat dari sudut pandang BANK! Nasabah beli USD (Rupiah → USD) = Bank MENJUAL USD → pakai KURS JUAL. Nasabah jual USD (USD → Rupiah) = Bank MEMBELI USD → pakai KURS BELI.",
    "solution": [
      "Importir membeli USD 20.000 (bank menjual USD) → menggunakan Kurs Jual: 20.000 × Rp15.700 = Rp314.000.000.",
      "Eksportir menukar USD 20.000 ke Rupiah (bank membeli USD) → menggunakan Kurs Beli: 20.000 × Rp15.400 = Rp308.000.000.",
      "Selisih kurs (bid-ask spread) Rp300/USD × 20.000 = Rp314.000.000 − Rp308.000.000 = Rp6.000.000 menjadi pendapatan jasa perdagangan valuta asing bank."
    ]
  },
  {
    "id": "k12-cur-187",
    "conceptKey": "g12:bab10:efek-kurva-j-dan-kondisi-marshall-lerner-pasca-depresiasi",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi Internasional — Efek Kurva-J & Marshall-Lerner",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Suatu negara membiarkan mata uangnya terdepresiasi 15% dengan harapan mendongkrak ekspor dan memperbaiki defisit neraca perdagangan. Namun selama tiga bulan pertama setelah depresiasi, defisit neraca perdagangan dalam mata uang domestik justru melebar terlebih dahulu sebelum akhirnya berbalik membaik tajam pada kuartal-kuartal berikutnya (J-Curve Effect). Penjelasan ekonomi paling akurat terhadap fenomena jangka pendek vs jangka menengah tersebut adalah...",
    "options": [
      "Depresiasi mata uang membuat harga produk ekspor menjadi lebih mahal di pasar dunia dalam jangka pendek sehingga pembeli asing membatalkan pesanan",
      "Dalam jangka pendek bank sentral melarang seluruh aktivitas ekspor sehingga hanya impor yang dicatat di neraca perdagangan",
      "Efek Kurva-J terjadi karena dalam jangka menengah harga barang impor otomatis kembali turun ke level sebelum depresiasi",
      "Kondisi Marshall-Lerner mensyaratkan elastisitas ekspor dan impor sama dengan nol agar depresiasi mampu memperbaiki neraca perdagangan",
      "Dalam jangka sangat pendek volume kontrak impor-ekspor masih kaku (inelastis) sehingga nilai tagihan impor dalam mata uang domestik langsung melonjak; baru pada jangka menengah saat pelaku usaha menyesuaikan kontrak dan jumlah elastisitas ekspor + impor melebihi 1 (Kondisi Marshall-Lerner), neraca perdagangan membaik"
    ],
    "answerIndex": 4,
    "formulaHint": "J-Curve Effect: Jangka pendek = efek harga langsung mendominasi (kontrak volume impor-ekspor inelastis → defisit melebar dulu). Jangka menengah = efek volume menyesuaikan (|Ex| + |Em| > 1 / Marshall-Lerner → neraca membaik).",
    "solution": [
      "Segera setelah kurs terdepresiasi, pengiriman impor yang kontraknya sudah diteken sebelumnya langsung menjadi 15% lebih mahal dalam mata uang domestik, sedangkan eksportir belum sempat memperluas kapasitas produksi maupun mencari pembeli baru (inelastis jangka pendek).",
      "Seiring berjalannya waktu (jangka menengah), konsumen domestik beralih dari produk impor mahal ke substitusi lokal dan pembeli asing menambah pesanan produk ekspor yang kini lebih murah dalam valas.",
      "Apabila penjumlahan nilai mutlak elastisitas permintaan ekspor dan impor melampaui 1 (Kondisi Marshall-Lerner terpenuhi), perbaikan volume melampaui efek harga sehingga neraca perdagangan membentuk pola huruf J dan berbalik membaik."
    ]
  },
  {
    "id": "k12-cur-188",
    "conceptKey": "g12:bab10:analisis-grafik-terms-of-trade-dan-urgensi-hilirisasi",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Dasar Tukar Perdagangan (Terms of Trade)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut menunjukkan tren indeks Dasar Tukar Perdagangan (Terms of Trade = [Indeks Harga Ekspor ÷ Indeks Harga Impor] × 100) sebuah negara berkembang pengekspor komoditas mentah selama 2023–2025: 2023 (Ix = 120, Im = 100), 2024 (Ix = 110, Im = 110), dan 2025 (Ix = 96, Im = 120). Interpretasi makroekonomi dan strategi struktural yang paling tepat merespons tren tersebut adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Tren Penurunan Indeks Terms of Trade (ToT) Negara Eksportir Komoditas (2023–2025)",
      "caption": "2023: (120÷100)×100 = 120; 2024: (110÷110)×100 = 100; 2025: (96÷120)×100 = 80.",
      "data": {
        "labels": [
          "ToT 2023",
          "ToT 2024",
          "ToT 2025"
        ],
        "values": [
          120,
          100,
          80
        ],
        "unit": ""
      }
    },
    "options": [
      "Daya beli ekspor terhadap impor memburuk tajam (ToT turun 120 → 80) sehingga pada 2025 negara harus mengekspor volume komoditas 50% lebih banyak dibanding 2023 demi memperoleh volume impor yang sama; strategi tepat adalah hilirisasi dan diversifikasi ekspor manufaktur bernilai tambah",
      "Posisi perdagangan negara semakin menguntungkan karena penurunan indeks ToT dari 120 ke 80 menunjukkan barang impor menjadi 40% lebih murah",
      "Penurunan ToT disebabkan melonjaknya harga komoditas ekspor sementara harga mesin impor turun drastis",
      "Strategi paling tepat adalah mengekspor lebih banyak bahan mentah tanpa pengolahan agar volume fisik terus meningkat",
      "Indeks ToT sebesar 80 berarti negara memperoleh surplus neraca perdagangan sebesar 80% dari PDB"
    ],
    "answerIndex": 0,
    "formulaHint": "ToT = (Ix ÷ Im) × 100. Jika ToT turun dari 120 ke 80, daya beli 1 unit ekspor menyusut (120 ÷ 80 = 1,5 → butuh 50% lebih banyak volume ekspor untuk membeli paket impor yang sama!).",
    "solution": [
      "Pada 2023 (ToT = 120), 100 unit ekspor mampu membiayai 120 unit impor. Pada 2025 (ToT = 80), 100 unit ekspor hanya mampu membeli 80 unit impor — artinya butuh 120 ÷ 80 = 1,5× (50% lebih banyak) volume ekspor untuk memperoleh volume impor setara 2023.",
      "Ketergantungan pada ekspor bahan mentah membuat negara sangat rentan terhadap penurunan harga komoditas dunia sementara harga barang modal/manufaktur impor terus menanjak (hipotesis Prebisch-Singer).",
      "Solusi struktural jangka panjang adalah hilirisasi industri dan diversifikasi produk ekspor berteknologi serta bernilai tambah lebih stabil."
    ]
  },
  {
    "id": "k12-cur-189",
    "conceptKey": "g12:bab10:trilema-kebijakan-ekonomi-terbuka-impossible-trinity",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 10: Rezim Nilai Tukar & Arus Modal)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam makroekonomi internasional dikenal prinsip Trilema Kebijakan (Impossible Trinity / Mundell-Fleming): suatu negara hanya dapat memilih maksimal dua dari tiga pilar sekaligus — (1) kurs tetap, (2) lalu lintas modal bebas, dan (3) independensi kebijakan moneter domestik. Karena Indonesia secara hukum menganut lalu lintas devisa bebas sekaligus membutuhkan independensi suku bunga Bank Indonesia untuk mengendalikan inflasi dalam negeri, pilihan rezim nilai tukar yang secara teoretis konsisten adalah...",
    "options": [
      "Menyerahkan penetapan suku bunga domestik sepenuhnya kepada bank sentral Amerika Serikat sambil tetap menerapkan kurs mengambang bebas",
      "Melepaskan patokan kurs tetap dan menerapkan rezim nilai tukar mengambang (terkendali terhadap volatilitas ekstrem), sehingga BI tetap leluasa mengarahkan suku bunga demi stabilitas inflasi domestik",
      "Mengunci kurs Rupiah secara permanen pada angka tunggal tetap sambil tetap membebaskan keluar-masuk modal asing dan mengatur suku bunga sesuka hati",
      "Menghapus seluruh cadangan devisa negara agar nilai tukar tidak pernah bergerak terhadap Dolar AS",
      "Menutup total investasi asing dan ekspor-impor agar Indonesia bisa mempertahankan ketiga pilar sekaligus"
    ],
    "answerIndex": 1,
    "formulaHint": "Impossible Trinity = pilih 2 dari 3: (Kurs Tetap, Arus Modal Bebas, Moneter Independen). Indonesia memilih Arus Modal Bebas + Moneter Independen → konsekuensinya Kurs harus Mengambang (fleksibel).",
    "solution": [
      "Jika suatu negara memaksakan kurs tetap bersamaan dengan arus modal bebas, setiap perbedaan suku bunga domestik terhadap suku bunga global langsung memicu arus modal raksasa yang memaksa bank sentral menyamakan suku bunganya (kehilangan independensi moneter).",
      "Pengalaman krisis 1997–1998 membuktikan bahwa mempertahankan patokan kurs sempit saat arus modal keluar deras menguras cadangan devisa hingga krisis.",
      "Dengan memilih arus modal bebas + kebijakan moneter independen (ITF), Indonesia secara konsisten menjalankan rezim nilai tukar mengambang yang hanya diintervensi untuk meredam gejolak jangka pendek berlebihan."
    ]
  },
  {
    "id": "k12-cur-190",
    "conceptKey": "g12:bab10:tantangan-hilirisasi-ekspor-dan-mekanisme-cbam-uni-eropa",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi Global & Kebijakan Dagang — Hilirisasi & Hambatan Hijau CBAM",
    "source_url": "https://www.kemendag.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Kebijakan hilirisasi nikel dan logam olahan berhasil mendongkrak nilai ekspor Indonesia secara signifikan, tetapi pada saat bersamaan kawasan Uni Eropa memberlakukan Carbon Border Adjustment Mechanism (CBAM) yang mengenakan pungutan karbon atas impor besi, baja, aluminium, dan produk olahan beremisi tinggi. Evaluasi tantangan daya saing ekspor tersebut dan strategi adaptasi industri Indonesia yang paling tepat adalah...",
    "options": [
      "Penerapan CBAM akan langsung menaikkan volume ekspor baja beremisi tinggi dari negara berkembang ke Eropa sebesar 50%",
      "Perusahaan eksportir cukup mengubah satuan mata uang faktur dari Euro ke Dolar AS agar terbebas dari kewajiban verifikasi emisi CBAM",
      "CBAM berfungsi sebagai hambatan non-tarif berbasis lingkungan yang dapat menggerus daya saing harga produk smelter Indonesia apabila pembangkit listriknya masih didominasi batu bara; strategi adaptasi paling efektif adalah transisi energi terbarukan di kawasan industri smelter, efisiensi energi, serta verifikasi sertifikat emisi rendah karbon",
      "CBAM hanya berlaku untuk komoditas pertanian mentah sehingga produk smelter baja dan nikel Indonesia otomatis bebas dari pungutan karbon",
      "Indonesia cukup menghentikan seluruh program hilirisasi dan kembali mengekspor bijih mentah agar lolos dari aturan lingkungan global"
    ],
    "answerIndex": 2,
    "formulaHint": "CBAM Uni Eropa = pungutan penyesuaian karbon perbatasan (green trade barrier) atas produk impor intensif karbon. Agar ekspor hilirisasi tetap kompetitif, turunkan intensitas emisi karbon hulu-hilirnya.",
    "solution": [
      "Meski hilirisasi berhasil menaikkan nilai tambah ekonomi, standar perdagangan internasional modern semakin mengaitkan akses pasar dengan jejak karbon (green protectionism / hambatan non-tarif lingkungan seperti CBAM).",
      "Apabila smelter logam Indonesia tetap mengandalkan PLTU batu bara beremisi tinggi, importir Eropa wajib membeli sertifikat karbon CBAM tambahan yang menaikkan harga efektif produk Indonesia di pasar Eropa.",
      "Solusi jangka panjang paling berkelanjutan adalah dekarbonisasi kawasan industri hilir (PLTA, panas bumi, surya), penerapan pajak/bursa karbon domestik yang diakui setara, dan transparansi pelaporan emisi produk."
    ]
  },
  {
    "id": "k12-cur-191",
    "conceptKey": "g12:bab10:mitigasi-risiko-pembayaran-internasional-irrevocable-lc",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 10: Cara Pembayaran Internasional)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang eksportir mebel asal Jepara menerima pesanan perdana senilai USD 150.000 dari importir baru di Jerman yang belum pernah bekerja sama sebelumnya. Eksportir khawatir barang tidak dibayar jika memakai skema Open Account, sementara importir khawatir barang tidak dikirim sesuai spesifikasi jika membayar di muka (Advance Payment). Instrumen pembayaran internasional yang paling adil menengahi risiko kedua pihak beserta mekanisme jaminannya adalah...",
    "options": [
      "Konsinyasi internasional agar eksportir baru menerima uang setelah mebel terjual habis di toko ritel Eropa",
      "Pembayaran tunai memakai uang kertas Rupiah fisik yang dikirim melalui jasa paket pos internasional",
      "Revocable L/C karena dapat dibatalkan sepihak sewaktu-waktu oleh importir saat kapal sedang berada di tengah laut",
      "Irrevocable Letter of Credit (L/C), karena bank penerbit (Issuing Bank) di negara importir mengambil alih jaminan pembayaran kepada eksportir segera setelah eksportir menyerahkan dokumen pengapalan sah (Bill of Lading, faktur, sertifikat mutu) sesuai syarat kontrak",
      "Open Account jangka 90 hari karena hukum dagang Jerman otomatis menjamin seluruh risiko gagal bayar tanpa melibatkan bank"
    ],
    "answerIndex": 3,
    "formulaHint": "Advance Payment = risiko besar di importir. Open Account = risiko besar di eksportir. Irrevocable L/C = bank menjadi penengah penjamin yang tidak dapat dibatalkan sepihak (pembayaran cair berbasis kesesuaian dokumen pengapalan).",
    "solution": [
      "Pada perdagangan perdana lintas negara dengan tingkat kepercayaan awal rendah, Advance Payment merugikan importir (risiko barang tak dikirim) sementara Open Account merugikan eksportir (risiko gagal bayar).",
      "Dengan Irrevocable Letter of Credit (L/C yang tidak dapat dibatalkan sepihak), risiko kredit importir digantikan oleh kredibilitas Issuing Bank yang mengikatkan diri membayar eksportir asalkan dokumen pengiriman lengkap dan sesuai syarat L/C.",
      "Di sisi lain, importir terlindungi karena bank tidak akan mencairkan dana sebelum bukti fisik pengapalan (Bill of Lading) dan dokumen inspeksi kualitas benar-benar terverifikasi."
    ]
  },
  {
    "id": "k12-cur-192",
    "conceptKey": "g12:bab10:evaluasi-tahap-integrasi-ekonomi-mea-vs-uni-moneter-euro",
    "grade": 12,
    "chapter": "Bab 10: Ekonomi Internasional — Perdagangan, Neraca Pembayaran & Kerja Sama",
    "subchapter_code": "12.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Tingkat Integrasi Ekonomi Regional ASEAN vs Zona Euro",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Dalam teori tahapan integrasi ekonomi regional (Free Trade Area → Customs Union → Common Market → Economic & Monetary Union), kawasan ASEAN memilih skema Masyarakat Ekonomi ASEAN (MEA) yang mempertahankan mata uang nasional masing-masing (diperkuat konektivitas pembayaran QRIS & LCT) dan belum membentuk Uni Moneter bermata uang tunggal seperti Zona Euro. Alasan makroekonomi paling fundamental di balik pilihan hati-hati ASEAN tersebut adalah...",
    "options": [
      "Negara-negara ASEAN belum memiliki bank sentral nasional masing-masing sehingga belum mampu mencetak mata uang bersama",
      "Kerja sama perdagangan bebas ASEAN (AFTA) melarang negara anggota menjalin hubungan dagang dengan negara di luar Asia Tenggara",
      "Penggunaan satu mata uang tunggal selalu meningkatkan tarif bea masuk antarnegara anggota secara otomatis",
      "Penerapan QRIS Cross-Border dan LCT hanya dapat berfungsi apabila seluruh negara ASEAN menghapus mata uang Rupiah, Baht, dan Ringgit",
      "Disparitas tajam tingkat pendapatan, struktur industri, dan kapasitas fiskal antarnegara anggota ASEAN membuat penerapan satu mata uang tunggal akan melucuti fleksibilitas kurs serta kebijakan suku bunga domestik saat terjadi guncangan ekonomi asimetris"
    ],
    "answerIndex": 4,
    "formulaHint": "Optimum Currency Area (Mundell): mata uang tunggal (Uni Moneter) hanya stabil bila struktur ekonomi, siklus bisnis, mobilitas tenaga kerja, dan transfer fiskal antaranggota sudah konvergen; jika timpang, kehilangan kurs & suku bunga sendiri rawan memicu krisis!",
    "solution": [
      "Membentuk Uni Moneter bermata uang tunggal (seperti Zona Euro) mengharuskan setiap negara menyerahkan kedaulatan kebijakan moneter dan penyesuaian nilai tukarnya kepada satu bank sentral supranasional.",
      "Karena kesenjangan ekonomi antaranggota ASEAN sangat lebar (misalnya Singapura dibanding negara berkembang ASEAN lainnya) serta tidak ada mekanisme transfer fiskal bersama, guncangan ekonomi asimetris tidak lagi bisa diredam lewat depresiasi kurs maupun pemangkasan suku bunga domestik (seperti pelajaran krisis utang Yunani di Zona Euro).",
      "Oleh sebab itu, mengintegrasikan perdagangan dan konektivitas pembayaran lintas batas (LCT & QRIS Cross-Border) sambil menjaga kedaulatan mata uang nasional merupakan desain integrasi paling realistis dan resilien bagi ASEAN."
    ]
  },
  {
    "id": "k12-cur-193",
    "conceptKey": "g12:bab6:buku-pembantu-piutang-hitung-saldo-akhir-pelanggan",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Buku Besar Pembantu Piutang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Kartu Buku Besar Pembantu Piutang atas nama Toko Melati per 1 Maret memiliki saldo awal Debit Rp14.500.000. Sepanjang bulan Maret tercatat: penjualan kredit kepada Toko Melati Rp22.000.000 (Jurnal Penjualan), retur penjualan dari Toko Melati Rp2.500.000 (Jurnal Umum), dan pelunasan piutang dari Toko Melati Rp18.000.000 (Jurnal Penerimaan Kas). Berapakah saldo akhir Buku Pembantu Piutang Toko Melati per 31 Maret?",
    "media": {
      "type": "table",
      "title": "Mutasi Buku Besar Pembantu Piutang - Toko Melati (Maret)",
      "caption": "Piutang bertambah di sisi Debit dan berkurang di sisi Kredit.",
      "headers": [
        "Sumber Jurnal",
        "Keterangan Transaksi",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Saldo Awal",
          "Piutang 1 Maret (Debit)",
          "Rp14.500.000"
        ],
        [
          "Jurnal Penjualan",
          "Penjualan kredit faktur #104",
          "Rp22.000.000"
        ],
        [
          "Jurnal Umum",
          "Retur penjualan kredit",
          "Rp2.500.000"
        ],
        [
          "Jurnal Penerimaan Kas",
          "Pelunasan faktur dari Toko Melati",
          "Rp18.000.000"
        ]
      ]
    },
    "options": [
      "Debit Rp16.000.000",
      "Debit Rp18.500.000",
      "Debit Rp21.000.000",
      "Kredit Rp16.000.000",
      "Debit Rp13.500.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Saldo Akhir Piutang = Saldo Awal (D) + Penjualan Kredit (D) - Retur Penjualan (K) - Pelunasan (K).",
    "solution": [
      "Tambahkan penjualan kredit pada saldo awal: Rp14.500.000 + Rp22.000.000 = Rp36.500.000 (Debit).",
      "Kurangkan retur penjualan dan pelunasan piutang: Rp36.500.000 - Rp2.500.000 - Rp18.000.000 = Rp16.000.000.",
      "Karena piutang bersaldo normal Debit, saldo akhir Buku Pembantu Toko Melati adalah Debit Rp16.000.000."
    ]
  },
  {
    "id": "k12-cur-194",
    "conceptKey": "g12:bab6:buku-pembantu-utang-hitung-saldo-akhir-pemasok",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Buku Besar Pembantu Utang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada 1 April, Kartu Buku Besar Pembantu Utang kepada pemasok PT Nusantara menunjukkan saldo Kredit Rp25.000.000. Selama April terjadi: pembelian barang dagang secara kredit dari PT Nusantara Rp36.000.000 (Jurnal Pembelian), pengiriman kembali barang rusak senilai Rp4.000.000 (Jurnal Umum), dan pembayaran utang faktur senilai Rp28.000.000 (Jurnal Pengeluaran Kas). Berapakah saldo akhir utang kepada PT Nusantara per 30 April?",
    "options": [
      "Kredit Rp33.000.000",
      "Kredit Rp29.000.000",
      "Debit Rp29.000.000",
      "Kredit Rp37.000.000",
      "Kredit Rp21.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Saldo Akhir Utang (K) = Saldo Awal (K) + Pembelian Kredit (K) - Retur Pembelian (D) - Pelunasan Utang (D).",
    "solution": [
      "Utang bersaldo normal Kredit: bertambah dari pembelian kredit -> Rp25.000.000 + Rp36.000.000 = Rp61.000.000 (Kredit).",
      "Kurangkan retur pembelian dan pelunasan utang (sisi Debit): Rp61.000.000 - Rp4.000.000 - Rp28.000.000 = Rp29.000.000 (Kredit)."
    ]
  },
  {
    "id": "k12-cur-195",
    "conceptKey": "g12:bab6:rekapitulasi-jurnal-penerimaan-kas-posting-utama",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Rekapitulasi Jurnal Penerimaan Kas ke Buku Besar Utama",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada akhir bulan, hasil penjumlahan kolom Jurnal Penerimaan Kas UD Sentosa menunjukkan: Kas (Debit) Rp48.500.000, Potongan Penjualan (Debit) Rp1.500.000, Piutang Dagang (Kredit) Rp30.000.000, Penjualan (Kredit) Rp15.000.000, dan kolom Serba-Serbi (Kredit) berisi Pendapatan Sewa Rp5.000.000. Pernyataan yang tepat mengenai validitas rekapitulasi dan cara pemindahbukuan (posting) ke Buku Besar Utama adalah...",
    "media": {
      "type": "table",
      "title": "Rekapitulasi Jurnal Penerimaan Kas UD Sentosa",
      "caption": "Pastikan keseimbangan total Debit dan total Kredit sebelum posting.",
      "headers": [
        "Sisi",
        "Akun",
        "Jumlah (Rp)"
      ],
      "rows": [
        [
          "Debit",
          "Kas / Potongan Penjualan",
          "Rp48.500.000 / Rp1.500.000"
        ],
        [
          "Kredit",
          "Piutang Dagang / Penjualan / Serba-Serbi (Pendapatan Sewa)",
          "Rp30.000.000 / Rp15.000.000 / Rp5.000.000"
        ]
      ]
    },
    "options": [
      "Rekapitulasi tidak seimbang karena Potongan Penjualan seharusnya berada di sisi Kredit",
      "Seluruh akun diposting satu per satu per tanggal transaksi tanpa perlu menjumlahkan kolom khusus",
      "Rekapitulasi seimbang (Debit Rp50.000.000 = Kredit Rp50.000.000); akun kolom khusus (Kas, Potongan Penjualan, Piutang, Penjualan) diposting secara total akhir bulan, sedangkan akun kolom Serba-Serbi (Pendapatan Sewa) diposting per akun secara rinci",
      "Akun Piutang Dagang Rp30.000.000 diposting ke sisi Debit Buku Besar Utama Piutang Dagang",
      "Kolom Serba-Serbi tidak perlu diposting ke Buku Besar Utama karena nominalnya paling kecil"
    ],
    "answerIndex": 2,
    "formulaHint": "Rekapitulasi wajib seimbang (Total D = Total K). Kolom akun khusus diposting secara kolektif akhir bulan; kolom Serba-Serbi diposting individual per nama akun.",
    "solution": [
      "Cek keseimbangan: Total Debit = Rp48.500.000 + Rp1.500.000 = Rp50.000.000; Total Kredit = Rp30.000.000 + Rp15.000.000 + Rp5.000.000 = Rp50.000.000 (seimbang).",
      "Prinsip posting jurnal khusus: kolom akun khusus (Kas, Potongan Penjualan, Piutang, Penjualan) diposting angka totalnya di akhir bulan, sementara kolom Serba-Serbi (Pendapatan Sewa) diposting sesuai akun masing-masing."
    ]
  },
  {
    "id": "k12-cur-196",
    "conceptKey": "g12:bab6:rekonsiliasi-buku-besar-utama-vs-buku-pembantu-piutang",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA / OSN Akuntansi - Rekonsiliasi Saldo Buku Besar Utama & Pembantu",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Per 31 Mei, daftar saldo Buku Besar Pembantu Piutang menunjukkan rincian: Toko Anggrek Rp18.500.000, Toko Dahlia Rp24.000.000, dan Toko Kenanga Rp12.500.000. Namun saldo akun Piutang Dagang di Buku Besar Utama tercatat Debit Rp58.500.000. Setelah ditelusuri, terdapat satu transaksi retur penjualan kredit Rp3.500.000 dari Toko Anggrek di Jurnal Umum. Penyebab selisih tersebut dan tindakan koreksi yang tepat adalah...",
    "options": [
      "Selisih Rp3.500.000 wajar terjadi karena saldo Buku Besar Utama memang selalu lebih besar daripada Buku Pembantu",
      "Retur penjualan Rp3.500.000 belum dicatat di Buku Pembantu Toko Anggrek sehingga saldo Toko Anggrek harus dikurangi lagi",
      "Daftar Buku Pembantu salah menjumlahkan karena totalnya seharusnya Rp58.500.000",
      "Total Buku Pembantu Rp55.000.000 lebih kecil Rp3.500.000 dari Buku Besar Utama Rp58.500.000 karena retur penjualan di Jurnal Umum sudah diposting ke Buku Pembantu Toko Anggrek tetapi lupa diposting ke Kredit akun Piutang Dagang di Buku Besar Utama; segera posting Kredit Rp3.500.000 ke Buku Besar Utama",
      "Selisih Rp3.500.000 harus dihapuskan sebagai kerugian piutang tak tertagih tanpa memeriksa jurnal"
    ],
    "answerIndex": 3,
    "formulaHint": "Aturan kontrol akuntansi: Saldo Buku Besar Utama Piutang WAJIB sama dengan jumlah seluruh saldo Buku Pembantu Piutang.",
    "solution": [
      "Jumlahkan seluruh saldo Buku Pembantu: Rp18.500.000 + Rp24.000.000 + Rp12.500.000 = Rp55.000.000.",
      "Selisih Buku Besar Utama - Buku Pembantu = Rp58.500.000 - Rp55.000.000 = Rp3.500.000, persis sama dengan nilai retur penjualan kredit Toko Anggrek.",
      "Artinya pengurangan piutang (Kredit Rp3.500.000) sudah mengurangi kartu Toko Anggrek namun terlewat diposting ke Buku Besar Utama Piutang Dagang. Posting Kredit Rp3.500.000 akan menyamakan saldo keduanya menjadi Rp55.000.000."
    ]
  },
  {
    "id": "k12-cur-197",
    "conceptKey": "g12:bab6:posting-jurnal-pengeluaran-kas-pelunasan-dengan-diskon",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Posting Pelunasan Utang & Potongan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PD Makmur melunasi faktur pembelian kredit Rp20.000.000 kepada CV Jaya dalam masa potongan syarat 2/10, n/30. Ketika transaksi tersebut diposting dari Jurnal Pengeluaran Kas ke Buku Besar Utama dan Buku Pembantu Utang CV Jaya, pencatatan yang paling akurat adalah...",
    "options": [
      "Buku Pembantu Utang CV Jaya didebit Rp19.600.000 agar sama dengan kas yang keluar",
      "Buku Besar Utama: Utang Dagang (Debit) Rp19.600.000, Kas (Kredit) Rp19.600.000 tanpa mencatat potongan",
      "Buku Besar Utama: Utang Dagang (Kredit) Rp20.000.000, Potongan Pembelian (Debit) Rp400.000, Kas (Debit) Rp19.600.000",
      "Buku Pembantu Utang CV Jaya dikredit Rp20.000.000 dan Potongan Pembelian didebit Rp400.000",
      "Buku Besar Utama: Utang Dagang (Debit) Rp20.000.000, Kas (Kredit) Rp19.600.000, dan Potongan Pembelian (Kredit) Rp400.000; Buku Pembantu Utang CV Jaya didebit penuh Rp20.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Pelunasan dalam masa diskon 2/10: Utang berkurang penuh 100% (Rp20 jt Debit), Potongan Pembelian 2% (Rp400 rb Kredit), Kas keluar bersih (Rp19,6 jt Kredit).",
    "solution": [
      "Hitung potongan pembelian 2%: 2% x Rp20.000.000 = Rp400.000 (Kredit Potongan Pembelian); kas dibayar = Rp20.000.000 - Rp400.000 = Rp19.600.000 (Kredit Kas).",
      "Kewajiban kepada CV Jaya lunas 100% sebesar Rp20.000.000, sehingga baik Buku Besar Utama Utang Dagang maupun Kartu Pembantu CV Jaya didebit penuh Rp20.000.000."
    ]
  },
  {
    "id": "k12-cur-198",
    "conceptKey": "g12:bab6:buku-besar-utama-utang-gabungan-tiga-sumber-jurnal",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Akumulasi Posting Buku Besar Utama Utang Dagang",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saldo awal akun Utang Dagang di Buku Besar Utama PD Karya per 1 Juni adalah Kredit Rp32.000.000. Pada akhir Juni diperoleh rekapitulasi posting dari tiga jurnal: Jurnal Pembelian (kolom Utang Dagang Kredit Rp54.000.000), Jurnal Umum (retur pembelian Debit Rp6.000.000), dan Jurnal Pengeluaran Kas (kolom Utang Dagang Debit Rp41.000.000). Berapakah saldo akhir akun Utang Dagang di Buku Besar Utama per 30 Juni?",
    "options": [
      "Kredit Rp39.000.000",
      "Kredit Rp45.000.000",
      "Debit Rp39.000.000",
      "Kredit Rp51.000.000",
      "Kredit Rp33.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Utang Dagang (saldo normal Kredit) = Saldo Awal (K) + Jurnal Pembelian (K) - Jurnal Umum Retur (D) - Jurnal Pengeluaran Kas (D).",
    "solution": [
      "Total sisi Kredit = Saldo awal Rp32.000.000 + Jurnal Pembelian Rp54.000.000 = Rp86.000.000.",
      "Total sisi Debit = Retur pembelian Rp6.000.000 + Pelunasan JKK Rp41.000.000 = Rp47.000.000.",
      "Saldo akhir Utang Dagang = Rp86.000.000 - Rp47.000.000 = Rp39.000.000 (Kredit)."
    ]
  },
  {
    "id": "k12-cur-199",
    "conceptKey": "g12:bab6:fungsi-tanda-referensi-posting-buku-pembantu-vs-utama",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 6: Jejak Audit & Kode Referensi Posting)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam kolom Referensi (Ref) pada Jurnal Penjualan, akuntan menuliskan tanda centang (v) di samping nama masing-masing pelanggan saat transaksi terjadi, lalu menuliskan nomor akun (112/411) di bawah baris total kolom pada akhir bulan. Makna prosedur akuntansi tersebut adalah...",
    "options": [
      "Tanda centang menandakan faktur dibatalkan, sedangkan nomor akun menandakan transaksi tunai",
      "Tanda centang (v) menandakan transaksi telah diposting harian ke Buku Besar Pembantu Piutang tiap pelanggan, sedangkan nomor akun di bawah total menandakan jumlah bulanan telah diposting ke Buku Besar Utama",
      "Tanda centang menandakan transaksi sudah diaudit kantor pajak, sedangkan nomor akun adalah nomor telepon pelanggan",
      "Kedua simbol tersebut hanya hiasan opsional agar tabel jurnal terlihat rapi",
      "Nomor akun di bawah total menandakan posting ke Buku Pembantu, sedangkan tanda centang ke Buku Besar Utama"
    ],
    "answerIndex": 1,
    "formulaHint": "Ref baris harian = tanda centang (v) untuk posting ke Buku Pembantu; Ref bawah kolom total = kode akun (misal 112/411) untuk posting kolektif akhir bulan ke Buku Besar Utama.",
    "solution": [
      "Buku Besar Pembantu Piutang perlu selalu mutakhir harian agar perusahaan mengetahui sisa tagihan tiap pelanggan secara cepat; penandaan posting hariannya memakai tanda centang (v) di kolom Ref.",
      "Sementara posting ke Buku Besar Utama dilakukan secara kolektif akhir bulan menggunakan angka total kolom, yang ditandai dengan kode akun (112 Piutang Dagang / 411 Penjualan) di bawah baris jumlah."
    ]
  },
  {
    "id": "k12-cur-200",
    "conceptKey": "g12:bab6:pemetaan-sumber-jurnal-khusus-ke-buku-pembantu",
    "grade": 12,
    "chapter": "Bab 6: Pencatatan & Posting Perusahaan Dagang",
    "subchapter_code": "12.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Pemetaan Alur Posting 5 Jurnal ke Buku Pembantu",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Manakah pasangan sumber jurnal yang secara langsung memengaruhi mutasi pada BUKU BESAR PEMBANTU UTANG DAGANG (seluruhnya menambah atau mengurangi kewajiban kepada pemasok tertentu)?",
    "options": [
      "Jurnal Penjualan, Jurnal Penerimaan Kas, dan Retur Penjualan di Jurnal Umum",
      "Jurnal Pembelian, Jurnal Penjualan, dan Jurnal Penerimaan Kas",
      "Jurnal Pembelian (kredit), Jurnal Pengeluaran Kas (pelunasan utang), dan Jurnal Umum (retur pembelian kredit)",
      "Hanya Jurnal Pembelian saja karena pelunasan utang tidak dicatat di Buku Pembantu",
      "Jurnal Penerimaan Kas, Jurnal Pengeluaran Kas (pembelian tunai), dan Jurnal Penutup"
    ],
    "answerIndex": 2,
    "formulaHint": "Buku Pembantu Utang bersumber dari: Jurnal Pembelian (menambah utang di Kredit), Jurnal Pengeluaran Kas & Retur Pembelian di Jurnal Umum (mengurangi utang di Debit).",
    "solution": [
      "Utang kepada pemasok bertambah melalui pembelian kredit di Jurnal Pembelian.",
      "Utang kepada pemasok berkurang melalui pembayaran utang di Jurnal Pengeluaran Kas serta retur/pengurangan harga pembelian kredit di Jurnal Umum."
    ]
  },
  {
    "id": "k12-cur-201",
    "conceptKey": "g12:bab10:audit-dampak-overstated-persediaan-akhir-terhadap-laba",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA - Dampak Berantai Kesalahan Persediaan Akhir",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada akhir tahun 2025, tim gudang keliru menghitung persediaan barang dagang akhir terlalu tinggi (overstated) sebesar Rp12.000.000 sehingga laporan laba bersih tercatat Rp85.000.000. Dampak berantai kesalahan tersebut terhadap HPP, laba bersih yang seharusnya pada tahun 2025, serta ekuitas akhir 2025 adalah...",
    "options": [
      "HPP terlalu tinggi Rp12.000.000, laba bersih seharusnya Rp97.000.000, dan ekuitas terlalu rendah Rp12.000.000",
      "HPP tidak terpengaruh, laba bersih tetap Rp85.000.000, dan hanya aset persediaan yang terlalu tinggi",
      "HPP terlalu rendah Rp12.000.000, laba bersih seharusnya Rp97.000.000, dan ekuitas akhir sudah tepat",
      "HPP terlalu rendah Rp12.000.000, laba bersih yang seharusnya adalah Rp73.000.000 (tercatat terlalu tinggi Rp12.000.000), dan ekuitas akhir 2025 tercatat terlalu tinggi Rp12.000.000",
      "Kesalahan persediaan akhir otomatis saling menghapus pada tahun 2025 sehingga laba bersih tetap benar"
    ],
    "answerIndex": 3,
    "formulaHint": "HPP = BTUD - Persediaan Akhir. Jika Persediaan Akhir terlalu tinggi (+12 jt) -> HPP terlalu rendah (-12 jt) -> Laba & Ekuitas terlalu tinggi (+12 jt).",
    "solution": [
      "Karena Persediaan Akhir merupakan pengurang dalam rumus HPP (BTUD - Persediaan Akhir), pencatatan persediaan akhir lebih tinggi Rp12.000.000 membuat HPP terlalu rendah Rp12.000.000.",
      "HPP terlalu rendah menggelembungkan laba bersih dan ekuitas akhir sebesar Rp12.000.000, sehingga laba bersih yang benar adalah Rp85.000.000 - Rp12.000.000 = Rp73.000.000."
    ]
  },
  {
    "id": "k12-cur-202",
    "conceptKey": "g12:bab10:audit-koreksi-lupa-ajp-utang-gaji-dan-penyusutan",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Audit Koreksi Laba Akibat Kelalaian Jurnal Penyesuaian",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Sebelum diaudit, perusahaan jasa logistik melaporkan laba bersih Rp94.000.000. Auditor internal menemukan dua jurnal penyesuaian akhir periode yang terlewat dicatat: (1) gaji kurir bulan Desember yang baru dibayar Januari sebesar Rp6.500.000, dan (2) beban penyusutan kendaraan operasional tahun berjalan sebesar Rp4.500.000. Setelah kedua penyesuaian dikoreksi, berapakah laba bersih yang benar dan bagaimana dampaknya terhadap neraca?",
    "options": [
      "Laba bersih naik menjadi Rp105.000.000; liabilitas turun Rp6.500.000 dan aset naik Rp4.500.000",
      "Laba bersih menjadi Rp87.500.000 karena beban penyusutan tidak mengurangi laba bersih akuntansi",
      "Laba bersih menjadi Rp89.500.000 karena gaji yang belum dibayar kas baru dicatat saat kas keluar",
      "Laba bersih tetap Rp94.000.000 karena kedua pos tersebut hanya memengaruhi laporan arus kas",
      "Laba bersih terkoreksi turun menjadi Rp83.000.000; liabilitas (Utang Gaji) naik Rp6.500.000, nilai buku aset turun Rp4.500.000, dan ekuitas turun Rp11.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Lupa catat beban akrual & penyusutan membuat beban terlalu rendah dan laba/ekuitas terlalu tinggi. Koreksi = Laba Awal - (Rp6,5 jt + Rp4,5 jt).",
    "solution": [
      "Kedua AJP yang terlewat menambah total beban sebesar Rp6.500.000 + Rp4.500.000 = Rp11.000.000.",
      "Laba bersih terkoreksi = Rp94.000.000 - Rp11.000.000 = Rp83.000.000 (ekuitas berkurang Rp11.000.000).",
      "Di neraca, Utang Gaji (liabilitas) naik Rp6.500.000 dan Akumulasi Penyusutan menambah kontra-aset Rp4.500.000 (nilai buku aset turun Rp4.500.000), sehingga persamaan Aset = Liabilitas + Ekuitas tetap seimbang."
    ]
  },
  {
    "id": "k12-cur-203",
    "conceptKey": "g12:bab10:audit-kesalahan-kapitalisasi-peralatan-dicatat-beban",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA - Kesalahan Pengeluaran Modal vs Pendapatan",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada 2 Januari 2025, perusahaan membeli peralatan kantor Rp15.000.000 berumur ekonomis 5 tahun tanpa nilai residu (metode garis lurus), tetapi staf akuntansi keliru mencatat seluruhnya sebagai Beban Perlengkapan. Dampak bersih kesalahan kapitalisasi tersebut terhadap Laporan Laba Rugi dan Neraca per 31 Desember 2025 adalah...",
    "options": [
      "Beban tahun 2025 terlalu tinggi Rp12.000.000 (laba bersih terlalu rendah Rp12.000.000) dan nilai buku aset tetap di neraca terlalu rendah Rp12.000.000",
      "Beban tahun 2025 terlalu tinggi Rp15.000.000 dan aset tetap terlalu rendah Rp15.000.000 tanpa memperhitungkan penyusutan",
      "Beban tahun 2025 terlalu rendah Rp12.000.000 sehingga laba bersih tercatat terlalu tinggi Rp12.000.000",
      "Laba bersih tahun 2025 sudah tepat karena kas yang keluar sama-sama Rp15.000.000",
      "Beban tahun 2025 terlalu tinggi Rp3.000.000 dan ekuitas akhir terlalu tinggi Rp3.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Seharusnya 2025 hanya mengakui beban penyusutan = Rp15 jt / 5 = Rp3 jt (nilai buku aset sisa Rp12 jt). Karena dibebankan penuh Rp15 jt, beban kelebihan Rp12 jt dan laba kekurangan Rp12 jt.",
    "solution": [
      "Perlakuan benar (capital expenditure): catat Peralatan Rp15.000.000 dan susutkan 1 tahun = Rp15.000.000 / 5 = Rp3.000.000 (nilai buku akhir tahun = Rp12.000.000).",
      "Perlakuan keliru: seluruh Rp15.000.000 langsung menjadi beban (selisih beban lebih tinggi Rp15.000.000 - Rp3.000.000 = Rp12.000.000).",
      "Akibatnya laba bersih dan nilai buku aset di neraca sama-sama tercatat terlalu rendah Rp12.000.000."
    ]
  },
  {
    "id": "k12-cur-204",
    "conceptKey": "g12:bab10:reverse-engineering-modal-awal-dari-perubahan-ekuitas",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN Akuntansi - Rekayasa Balik Modal Awal",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Arsip neraca awal sebuah usaha jasa rusak terkena air, tetapi catatan akhir tahun lengkap: Modal Akhir per 31 Desember sebesar Rp215.000.000, Laba Bersih tahun berjalan Rp48.000.000, tambahan setoran modal pemilik di pertengahan tahun Rp20.000.000, dan pengambilan pribadi (Prive) sebesar Rp13.000.000. Berapakah Modal Awal usaha tersebut pada 1 Januari?",
    "options": [
      "Rp134.000.000",
      "Rp160.000.000",
      "Rp180.000.000",
      "Rp147.000.000",
      "Rp174.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Modal Akhir = Modal Awal + Investasi Tambahan + Laba Bersih - Prive -> Modal Awal = Modal Akhir - Investasi - Laba + Prive.",
    "solution": [
      "Susun rumus balik: Modal Awal = Modal Akhir - Tambahan Investasi - Laba Bersih + Prive.",
      "Substitusi data: Rp215.000.000 - Rp20.000.000 - Rp48.000.000 + Rp13.000.000 = Rp160.000.000.",
      "Cek maju: Rp160 jt + Rp20 jt + Rp48 jt - Rp13 jt = Rp215.000.000 (cocok)."
    ]
  },
  {
    "id": "k12-cur-205",
    "conceptKey": "g12:bab10:reverse-engineering-pembelian-bersih-dari-margin-kotor",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Rekayasa Balik Pembelian Bersih dari Rasio Laba Kotor",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "PD Lintas Niaga mencatat Penjualan Bersih sebesar Rp420.000.000 dengan marjin laba kotor (gross profit margin) konsisten sebesar 30% dari penjualan bersih. Diketahui Persediaan Awal Rp46.000.000 dan Persediaan Akhir Rp52.000.000. Berapakah nilai Pembelian Bersih selama periode berjalan?",
    "media": {
      "type": "table",
      "title": "Data Rekayasa Balik HPP & Pembelian Bersih PD Lintas Niaga",
      "caption": "Gunakan relasi Laba Kotor = 30% x Penjualan Bersih untuk menemukan HPP.",
      "headers": [
        "Komponen",
        "Nilai"
      ],
      "rows": [
        [
          "Penjualan Bersih",
          "Rp420.000.000"
        ],
        [
          "Marjin Laba Kotor",
          "30% dari Penjualan Bersih"
        ],
        [
          "Persediaan Awal / Akhir",
          "Rp46.000.000 / Rp52.000.000"
        ]
      ]
    },
    "options": [
      "Rp288.000.000",
      "Rp294.000.000",
      "Rp300.000.000",
      "Rp346.000.000",
      "Rp132.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "HPP = (1 - Marjin Kotor) x Penjualan Bersih; Pembelian Bersih = HPP + Persediaan Akhir - Persediaan Awal.",
    "solution": [
      "Hitung Laba Kotor = 30% x Rp420.000.000 = Rp126.000.000, sehingga HPP = Rp420.000.000 - Rp126.000.000 = Rp294.000.000.",
      "Dari HPP = Persediaan Awal + Pembelian Bersih - Persediaan Akhir, diperoleh Pembelian Bersih = Rp294.000.000 + Rp52.000.000 - Rp46.000.000 = Rp300.000.000."
    ]
  },
  {
    "id": "k12-cur-206",
    "conceptKey": "g12:bab10:reverse-engineering-arus-kas-diterima-dari-pelanggan",
    "grade": 12,
    "chapter": "Bab 10: Analisis Kesalahan & Audit Akuntansi Lanjutan",
    "subchapter_code": "12.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Akuntansi SMA - Konversi Penjualan Akrual ke Arus Kas Operasi",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Laporan Laba Rugi berbasis akrual PT Prima mencatat pendapatan penjualan tahun 2025 sebesar Rp360.000.000. Pada Laporan Posisi Keuangan komparatif diketahui saldo Piutang Dagang meningkat dari Rp42.000.000 (awal tahun) menjadi Rp57.000.000 (akhir tahun). Berapakah jumlah kas tunai yang benar-benar diterima dari pelanggan pada Laporan Arus Kas metode langsung?",
    "options": [
      "Rp375.000.000 karena kenaikan piutang menambah penerimaan kas tahun berjalan",
      "Rp360.000.000 karena arus kas masuk dari pelanggan selalu sama persis dengan angka penjualan",
      "Rp303.000.000 karena seluruh saldo piutang akhir dikurangkan dari penjualan",
      "Rp345.000.000 (Penjualan Rp360.000.000 dikurangi kenaikan piutang Rp15.000.000)",
      "Rp318.000.000 karena seluruh saldo piutang awal dikurangkan dari penjualan"
    ],
    "answerIndex": 3,
    "formulaHint": "Kas Diterima dari Pelanggan = Penjualan + Piutang Awal - Piutang Akhir (atau Penjualan - Kenaikan Piutang).",
    "solution": [
      "Kenaikan piutang = Rp57.000.000 - Rp42.000.000 = Rp15.000.000, yang berarti Rp15.000.000 dari penjualan akrual tahun ini belum tertagih secara tunai.",
      "Kas diterima dari pelanggan = Rp360.000.000 - Rp15.000.000 = Rp345.000.000."
    ]
  },
  {
    "id": "k12-cur-207",
    "conceptKey": "g12:utbk:makro-multiplier-simultan-belanja-dan-pemotongan-pajak",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Makroekonomi & Fiskal Terpadu",
    "subchapter_code": "UTBK.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Efek Simultan Multiplier Belanja & Pajak",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui fungsi konsumsi suatu perekonomian C = 200 + 0,8Yd (dalam Rp triliun). Untuk mempercepat pemulihan ekonomi, pemerintah secara serentak menaikkan belanja infrastruktur (delta G) sebesar Rp30 triliun DAN memangkas pajak lump-sum (delta Tx) sebesar Rp20 triliun. Berapakah total kenaikan pendapatan nasional keseimbangan (delta Y) akibat kombinasi stimulus fiskal tersebut?",
    "options": [
      "Rp50 triliun",
      "Rp70 triliun",
      "Rp150 triliun",
      "Rp250 triliun",
      "Rp230 triliun (Rp150 triliun dari belanja pemerintah + Rp80 triliun dari pemotongan pajak)"
    ],
    "answerIndex": 4,
    "formulaHint": "kG = 1 / MPS = 5; kTx = -MPC / MPS = -4. Total delta Y = (kG x delta G) + (kTx x delta Tx). Ingat pemotongan pajak berarti delta Tx = -20.",
    "solution": [
      "Dari C = 200 + 0,8Yd, diperoleh MPC = 0,8 dan MPS = 0,2, sehingga kG = 1 / 0,2 = 5 dan kTx = -0,8 / 0,2 = -4.",
      "Efek kenaikan belanja G: 5 x (+Rp30 T) = +Rp150 triliun.",
      "Efek pemotongan pajak (delta Tx = -Rp20 T): (-4) x (-Rp20 T) = +Rp80 triliun. Total delta Y = Rp150 T + Rp80 T = Rp230 triliun."
    ]
  },
  {
    "id": "k12-cur-208",
    "conceptKey": "g12:utbk:internasional-hitung-kurs-riil-dan-daya-saing-ekspor",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Ekonomi Internasional & Kurs",
    "subchapter_code": "UTBK.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN / OSN Ekonomi - Kurs Riil & Paritas Daya Beli",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Harga satu keranjang pakaian jadi identik adalah USD 50 di Amerika Serikat dan Rp640.000 di Indonesia, sementara kurs nominal berlaku Rp16.000 per USD 1. Berapakah nilai kurs riil (rasio harga barang AS dalam Rupiah dibagi harga barang Indonesia) dan bagaimana implikasinya terhadap daya saing ekspor pakaian Indonesia?",
    "options": [
      "Kurs riil = 1,25 (barang AS setara Rp800.000, lebih mahal 25% daripada Indonesia Rp640.000); barang Indonesia relatif lebih murah sehingga berdaya saing kuat untuk ekspor ke AS",
      "Kurs riil = 0,80; barang Indonesia lebih mahal daripada barang AS sehingga ekspor turun drastis",
      "Kurs riil = 1,00; harga kedua negara tepat berada pada paritas daya beli mutlak",
      "Kurs riil = 1,25; masyarakat Indonesia cenderung mengimpor pakaian dari AS karena harganya jauh lebih murah",
      "Kurs riil = 2,00; Bank Indonesia wajib menaikkan harga pakaian domestik dua kali lipat"
    ],
    "answerIndex": 0,
    "formulaHint": "Kurs Riil (epsilon) = (Kurs Nominal e x Harga Luar Negeri P*) / Harga Domestik P. Jika > 1, produk domestik relatif lebih murah dan kompetitif.",
    "solution": [
      "Konversi harga pakaian AS ke Rupiah: USD 50 x Rp16.000 = Rp800.000.",
      "Hitung kurs riil = Rp800.000 / Rp640.000 = 1,25 (artinya 1 keranjang pakaian AS dapat ditukar 1,25 keranjang pakaian Indonesia).",
      "Karena produk Indonesia lebih murah secara riil (Rp640.000 vs Rp800.000), ekspor pakaian Indonesia ke AS memiliki daya saing harga yang tinggi."
    ]
  },
  {
    "id": "k12-cur-209",
    "conceptKey": "g12:utbk:integrasi-pembangunan-berkelanjutan-gini-dan-dagang",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Integrasi Pembangunan & Perdagangan",
    "subchapter_code": "UTBK.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Integrasi Pembangunan Berkelanjutan, Hilirisasi & Pemerataan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Uni Eropa menerapkan mekanisme penyesuaian batas karbon (CBAM) yang mengenakan pungutan tambahan atas impor produk industri beremisi tinggi, sementara sebuah negara pengekspor ingin sekaligus menjaga pertumbuhan ekspor dan menurunkan Rasio Gini domestik. Bauran kebijakan ekonomi jangka panjang yang paling tepat menjawab tantangan ganda tersebut adalah...",
    "options": [
      "Menghentikan seluruh ekspor manufaktur dan kembali mengekspor bahan mentah tambang tanpa pengolahan",
      "Mendorong transisi energi terbarukan industri ekspor (dekarbonisasi) yang terintegrasi dengan rantai pasok UMKM daerah serta pelatihan tenaga kerja hijau, agar lolos standar CBAM sekaligus memperluas penciptaan lapangan kerja inklusif",
      "Menurunkan standar lingkungan domestik demi menekan biaya produksi sesaat tanpa memedulikan tarif karbon tujuan ekspor",
      "Memberikan seluruh subsidi energi fosil kepada korporasi besar di ibu kota tanpa melibatkan daerah penghasil",
      "Menghapus sistem pajak progresif dan membekukan seluruh investasi pendidikan vokasi daerah"
    ],
    "answerIndex": 1,
    "formulaHint": "Pembangunan berkelanjutan (SDGs) memadukan daya saing hijau (lolos hambatan dagang berbasis karbon) dengan pertumbuhan inklusif (melibatkan UMKM & tenaga kerja lokal).",
    "solution": [
      "Kebijakan seperti CBAM menuntut penurunan intensitas emisi karbon agar ekspor tetap kompetitif di pasar global tanpa terkena pungutan karbon.",
      "Mengaitkan proyek hilirisasi hijau dengan rantai pasok UMKM daerah dan peningkatan keterampilan pekerja lokal menjawab tujuan ganda: menjaga neraca perdagangan sekaligus menurunkan ketimpangan (Rasio Gini)."
    ]
  },
  {
    "id": "k12-cur-210",
    "conceptKey": "g12:utbk:akuntansi-hpp-terbalik-estimasi-kerugian-persediaan",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Akuntansi Dagang Lanjutan",
    "subchapter_code": "UTBK.03.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN / OSN Akuntansi - Metode Laba Kotor & Estimasi Persediaan Hilang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Gudang PD Samudra mengalami banjir sehingga sebagian persediaan rusak total. Dari catatan akuntansi yang terselamatkan diketahui: Persediaan Awal Rp30.000.000, Pembelian Bersih Rp210.000.000, Penjualan Bersih sebelum banjir Rp250.000.000 dengan rata-rata marjin laba kotor historis 24%, serta nilai barang fisik yang berhasil diselamatkan Rp38.000.000. Menggunakan metode laba kotor, berapakah estimasi nilai kerugian persediaan yang rusak akibat banjir?",
    "options": [
      "Rp60.000.000",
      "Rp22.000.000",
      "Rp12.000.000 (estimasi persediaan seharusnya Rp50.000.000 dikurangi barang selamat Rp38.000.000)",
      "Rp50.000.000",
      "Rp18.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "BTUD = PersAwal + PembBersih; Estimasi HPP = (1 - Marjin Kotor) x Penjualan Bersih; Persediaan Seharusnya = BTUD - HPP; Rugi = Seharusnya - Selamat.",
    "solution": [
      "Hitung Barang Tersedia Untuk Dijual (BTUD) = Rp30.000.000 + Rp210.000.000 = Rp240.000.000.",
      "Estimasi Laba Kotor = 24% x Rp250.000.000 = Rp60.000.000 -> Estimasi HPP = Rp250.000.000 - Rp60.000.000 = Rp190.000.000.",
      "Persediaan yang seharusnya ada = Rp240.000.000 - Rp190.000.000 = Rp50.000.000 -> Estimasi kerugian banjir = Rp50.000.000 - Rp38.000.000 = Rp12.000.000."
    ]
  },
  {
    "id": "k12-cur-211",
    "conceptKey": "g12:utbk:sebab-akibat-depresiasi-rupiah-dan-kinerja-ekspor",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Penalaran Sebab-Akibat Ekonomi",
    "subchapter_code": "UTBK.03.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Penalaran Sebab-Akibat Kurs & Perdagangan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Cermati hubungan Pernyataan dan Alasan berikut. PERNYATAAN: Depresiasi nilai tukar Rupiah terhadap Dolar AS (ceteris paribus) cenderung mendorong peningkatan volume ekspor produk berbasis bahan baku lokal Indonesia ke pasar Amerika Serikat. SEBAB: Ketika Rupiah terdepresiasi, harga barang Indonesia yang dinyatakan dalam Dolar AS menjadi relatif lebih murah bagi pembeli di Amerika Serikat. Evaluasi kebenaran hubungan keduanya adalah...",
    "options": [
      "Pernyataan benar, alasan benar, tetapi keduanya tidak menunjukkan hubungan sebab-akibat",
      "Pernyataan benar, sedangkan alasan salah",
      "Pernyataan salah, sedangkan alasan benar",
      "Pernyataan benar, alasan benar, dan keduanya menunjukkan hubungan sebab-akibat yang tepat",
      "Baik pernyataan maupun alasan keduanya salah"
    ],
    "answerIndex": 3,
    "formulaHint": "Uji kebenaran Pernyataan, uji kebenaran Alasan, lalu uji apakah Alasan menjelaskan langsung mekanisme Pernyataan.",
    "solution": [
      "Pernyataan BENAR: pelemahan Rupiah meningkatkan daya saing harga produk ekspor berbahan lokal sehingga volume ekspor cenderung naik.",
      "Alasan BENAR: misalnya barang seharga Rp160.000 berharga USD 10,67 saat kurs Rp15.000/USD, namun turun menjadi USD 10,00 saat kurs terdepresiasi ke Rp16.000/USD.",
      "Alasan tersebut secara langsung menjelaskan mengapa volume ekspor meningkat, sehingga keduanya benar dan berhubungan sebab-akibat."
    ]
  },
  {
    "id": "k12-cur-212",
    "conceptKey": "g12:utbk:multi-pernyataan-akun-riil-vs-nominal-jurnal-penutup",
    "grade": 12,
    "chapter": "Paket TKA & Mandiri PTN: Penalaran Multi-Pernyataan Akuntansi",
    "subchapter_code": "UTBK.03.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Analisis Multi-Pernyataan Akun Neraca Saldo Penutup",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Perhatikan empat akun berikut setelah penyusunan Jurnal Penutup akhir periode perusahaan dagang: (1) Persediaan Barang Dagang akhir, (2) Utang Gaji, (3) Beban Penyusutan Peralatan, dan (4) Ikhtisar Laba Rugi. Akun yang MASIH memiliki saldo dan tercantum dalam Neraca Saldo Setelah Penutupan (NSSP) ditunjukkan oleh nomor...",
    "options": [
      "(1), (2), dan (3) benar",
      "(1) dan (3) benar",
      "(2) dan (4) benar",
      "Hanya (4) yang benar",
      "(1) dan (2) benar (keduanya akun riil / permanen, sedangkan 3 dan 4 adalah akun nominal yang saldonya sudah dinolkan)"
    ],
    "answerIndex": 4,
    "formulaHint": "Neraca Saldo Setelah Penutupan (NSSP) HANYA berisi Akun Riil (Aset, Liabilitas, Ekuitas Akhir). Akun Nominal (Pendapatan, Beban, Prive, Ikhtisar L/R) bersaldo Rp0.",
    "solution": [
      "(1) Persediaan Barang Dagang akhir adalah Aset (akun riil) dan (2) Utang Gaji adalah Liabilitas (akun riil), sehingga keduanya tetap bersaldo di NSSP.",
      "(3) Beban Penyusutan Peralatan dan (4) Ikhtisar Laba Rugi adalah akun nominal/sementara yang telah ditutup ke Modal sehingga saldonya menjadi Rp0."
    ]
  },
  {
    "id": "k12-cur-213",
    "conceptKey": "g12:bab4:kertas-kerja-10-kolom-hitung-nsd-sewa-dibayar-muka",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penyelesaian Kertas Kerja 10 Kolom)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada Kertas Kerja 10 Kolom sebuah biro desain, akun Sewa Dibayar di Muka tercatat di kolom Neraca Saldo sebelah Debit Rp24.000.000 dan di kolom Ayat Jurnal Penyesuaian sebelah Kredit Rp8.000.000. Pengisian yang benar untuk akun tersebut pada kolom Neraca Saldo Disesuaikan (NSD) dan kolom laporan keuangan adalah...",
    "options": [
      "NSD Debit Rp16.000.000, lalu dipindahkan ke kolom Neraca sebelah Debit Rp16.000.000",
      "NSD Debit Rp32.000.000, lalu dipindahkan ke kolom Neraca sebelah Debit Rp32.000.000",
      "NSD Debit Rp16.000.000, lalu dipindahkan ke kolom Laba/Rugi sebelah Debit Rp16.000.000",
      "NSD Kredit Rp16.000.000, lalu dipindahkan ke kolom Neraca sebelah Kredit Rp16.000.000",
      "NSD Debit Rp8.000.000, lalu dipindahkan ke kolom Laba/Rugi sebelah Debit Rp8.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "NS (D) berlawanan dengan AJP (K) -> diselisihkan (Rp24 jt - Rp8 jt = Rp16 jt D). Sewa Dibayar di Muka adalah Aset -> masuk kolom Neraca Debit.",
    "solution": [
      "Karena sisi Neraca Saldo (Debit Rp24 jt) berlawanan dengan AJP (Kredit Rp8 jt), saldo NSD adalah selisihnya di sisi yang lebih besar = Debit Rp16.000.000.",
      "Akun Sewa Dibayar di Muka merupakan aset lancar (akun riil), sehingga dipindahkan ke kolom Neraca sebelah Debit Rp16.000.000 (sementara Rp8 jt yang sudah terpakai masuk Beban Sewa di kolom Laba/Rugi)."
    ]
  },
  {
    "id": "k12-cur-214",
    "conceptKey": "g12:bab4:kertas-kerja-10-kolom-penentuan-posisi-laba-bersih",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Saldo Laba/Rugi di Kertas Kerja)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Hasil penjumlahan sementara kolom Laba/Rugi pada Kertas Kerja 10 Kolom Bengkel Maju menunjukkan sisi Debit Rp68.500.000 dan sisi Kredit Rp92.000.000. Besarnya hasil usaha serta posisi pencatatan selisih penyeimbang pada baris Laba/Rugi di Kertas Kerja yang benar adalah...",
    "options": [
      "Rugi bersih Rp23.500.000; dicatat di kolom Laba/Rugi Kredit dan kolom Neraca Debit",
      "Laba bersih Rp23.500.000; dicatat di kolom Laba/Rugi Debit Rp23.500.000 dan kolom Neraca Kredit Rp23.500.000",
      "Laba bersih Rp23.500.000; dicatat di kolom Laba/Rugi Kredit Rp23.500.000 dan kolom Neraca Debit Rp23.500.000",
      "Laba bersih Rp23.500.000; hanya dicatat di kolom Laba/Rugi Debit tanpa memengaruhi kolom Neraca",
      "Rugi bersih Rp23.500.000; dicatat di kolom Laba/Rugi Debit dan kolom Neraca Kredit"
    ],
    "answerIndex": 1,
    "formulaHint": "Kolom L/R: Kredit = Pendapatan, Debit = Beban. Jika Kredit > Debit -> LABA, selisih penyeimbang ditulis di L/R (Debit) dan Neraca (Kredit karena menambah Modal).",
    "solution": [
      "Pendapatan (L/R Kredit Rp92.000.000) > Beban (L/R Debit Rp68.500.000), sehingga perusahaan memperoleh Laba Bersih Rp92.000.000 - Rp68.500.000 = Rp23.500.000.",
      "Untuk menyeimbangkan kolom, laba Rp23.500.000 dicatat di kolom Laba/Rugi sisi Debit dan di kolom Neraca sisi Kredit (mencerminkan penambahan ekuitas)."
    ]
  },
  {
    "id": "k12-cur-215",
    "conceptKey": "g12:bab4:laporan-perubahan-modal-perusahaan-jasa-hitung-akhir",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Laporan Perubahan Ekuitas Jasa)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dari Kertas Kerja Studio Foto Cemerlang diperoleh data: Modal Awal Rp145.000.000, Pendapatan Jasa Rp84.000.000, Total Beban Usaha Rp51.000.000, dan Prive pemilik Rp8.000.000. Berapakah Laba Bersih dan Modal Akhir pada Laporan Perubahan Ekuitas?",
    "options": [
      "Laba Bersih Rp33.000.000 dan Modal Akhir Rp186.000.000",
      "Laba Bersih Rp25.000.000 dan Modal Akhir Rp170.000.000",
      "Laba Bersih Rp33.000.000 dan Modal Akhir Rp170.000.000",
      "Laba Bersih Rp33.000.000 dan Modal Akhir Rp178.000.000",
      "Laba Bersih Rp41.000.000 dan Modal Akhir Rp178.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Laba Bersih = Pendapatan - Beban; Modal Akhir = Modal Awal + Laba Bersih - Prive (Prive bukan beban usaha).",
    "solution": [
      "Hitung Laba Bersih = Rp84.000.000 - Rp51.000.000 = Rp33.000.000 (Prive tidak mengurangi laba bersih).",
      "Hitung penambahan modal bersih = Rp33.000.000 - Prive Rp8.000.000 = Rp25.000.000.",
      "Modal Akhir = Rp145.000.000 + Rp25.000.000 = Rp170.000.000."
    ]
  },
  {
    "id": "k12-cur-216",
    "conceptKey": "g12:bab4:kertas-kerja-10-kolom-akumulasi-penyusutan-nsd-neraca",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penempatan Akun Kontra-Aset pada Kertas Kerja 10 Kolom",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam Kertas Kerja 10 Kolom, akun Akumulasi Penyusutan Peralatan bersaldo Kredit Rp18.000.000 pada Neraca Saldo dan mendapat penyesuaian Kredit Rp6.000.000 di kolom AJP. Pengisian yang tepat pada kolom NSD dan kolom laporan keuangan adalah...",
    "options": [
      "NSD Kredit Rp12.000.000 -> kolom Neraca Kredit Rp12.000.000",
      "NSD Debit Rp24.000.000 -> kolom Laba/Rugi Debit Rp24.000.000",
      "NSD Kredit Rp24.000.000 -> kolom Laba/Rugi Kredit Rp24.000.000",
      "NSD Kredit Rp24.000.000 -> kolom Neraca Kredit Rp24.000.000 (sebagai akun kontra-aset tetap)",
      "NSD Kredit Rp6.000.000 -> kolom Neraca Kredit Rp6.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "NS (K) searah AJP (K) -> dijumlahkan (Rp18 jt + Rp6 jt = Rp24 jt K). Akumulasi Penyusutan adalah akun kontra-aset (riil) -> masuk Neraca Kredit.",
    "solution": [
      "Karena kedua angka berada di sisi Kredit, saldo NSD dijumlahkan: Rp18.000.000 + Rp6.000.000 = Rp24.000.000 (Kredit).",
      "Akumulasi Penyusutan merupakan akun riil (kontra-aset pengurang nilai buku Peralatan), sehingga masuk kolom Neraca sisi Kredit Rp24.000.000."
    ]
  },
  {
    "id": "k12-cur-217",
    "conceptKey": "g12:bab4:neraca-jasa-hitung-liabilitas-dengan-kontra-aset",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penyusunan Neraca Perusahaan Jasa)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada akhir tahun, data kolom Neraca Kertas Kerja Klinik Sehat menunjukkan: Kas Rp45.000.000, Piutang Jasa Rp25.000.000, Peralatan Medis Rp90.000.000, Akumulasi Penyusutan Peralatan Rp15.000.000, dan Modal Akhir hasil Laporan Perubahan Ekuitas sebesar Rp110.000.000. Berapakah Total Aset bersih dan Total Liabilitas yang disajikan di Laporan Posisi Keuangan (Neraca)?",
    "media": {
      "type": "table",
      "title": "Ringkasan Pos Aset & Ekuitas Akhir Klinik Sehat",
      "caption": "Ingat: Akumulasi Penyusutan mengurangi nilai buku Peralatan Medis.",
      "headers": [
        "Akun Neraca",
        "Saldo (Rp)"
      ],
      "rows": [
        [
          "Kas & Piutang Jasa",
          "Rp45.000.000 & Rp25.000.000"
        ],
        [
          "Peralatan Medis / Akumulasi Penyusutan",
          "Rp90.000.000 / (Rp15.000.000)"
        ],
        [
          "Modal Akhir",
          "Rp110.000.000"
        ]
      ]
    },
    "options": [
      "Total Aset Rp160.000.000 dan Total Liabilitas Rp50.000.000",
      "Total Aset Rp175.000.000 dan Total Liabilitas Rp65.000.000",
      "Total Aset Rp145.000.000 dan Total Liabilitas Rp50.000.000",
      "Total Aset Rp130.000.000 dan Total Liabilitas Rp20.000.000",
      "Total Aset Rp145.000.000 dan Total Liabilitas Rp35.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Total Aset = Aset Lancar + (Peralatan - Akumulasi Penyusutan); Liabilitas = Total Aset - Modal Akhir.",
    "solution": [
      "Nilai buku Peralatan Medis = Rp90.000.000 - Rp15.000.000 = Rp75.000.000.",
      "Total Aset bersih = Kas Rp45.000.000 + Piutang Rp25.000.000 + Nilai buku Peralatan Rp75.000.000 = Rp145.000.000.",
      "Total Liabilitas = Total Aset Rp145.000.000 - Modal Akhir Rp110.000.000 = Rp35.000.000."
    ]
  },
  {
    "id": "k12-cur-218",
    "conceptKey": "g12:bab4:kertas-kerja-klasifikasi-akun-prive-vs-beban",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Penempatan Prive di Kertas Kerja)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Saat memindahkan saldo dari kolom Neraca Saldo Disesuaikan (NSD) ke kolom laporan keuangan pada Kertas Kerja 10 Kolom, ke kolom manakah akun Prive Pemilik dan akun Pendapatan Diterima di Muka harus ditempatkan?",
    "options": [
      "Prive Pemilik ke kolom Neraca sebelah Debit; Pendapatan Diterima di Muka ke kolom Neraca sebelah Kredit",
      "Prive Pemilik ke kolom Laba/Rugi sebelah Debit; Pendapatan Diterima di Muka ke kolom Laba/Rugi sebelah Kredit",
      "Prive Pemilik ke kolom Neraca sebelah Kredit; Pendapatan Diterima di Muka ke kolom Laba/Rugi sebelah Kredit",
      "Keduanya masuk ke kolom Laba/Rugi sebelah Debit karena bersifat sementara",
      "Prive Pemilik ke kolom Laba/Rugi sebelah Debit; Pendapatan Diterima di Muka ke kolom Neraca sebelah Debit"
    ],
    "answerIndex": 0,
    "formulaHint": "Prive = pengurang Ekuitas (Neraca Debit, bukan beban di L/R); Pendapatan Diterima di Muka = Liabilitas (Neraca Kredit, bukan pendapatan L/R).",
    "solution": [
      "Prive bukan beban operasional sehingga tidak masuk kolom Laba/Rugi, melainkan masuk kolom Neraca sisi Debit karena mengurangi ekuitas.",
      "Pendapatan Diterima di Muka merupakan kewajiban/utang jasa kepada pelanggan sehingga masuk kolom Neraca sisi Kredit."
    ]
  },
  {
    "id": "k12-cur-219",
    "conceptKey": "g12:bab4:kertas-kerja-analisis-kesalahan-pindah-beban-ke-neraca",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Dampak Salah Penempatan Akun Beban di Kertas Kerja",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Seorang staf akuntansi secara keliru memindahkan saldo akun Beban Gaji dari NSD Debit Rp9.000.000 ke kolom NERACA sebelah Debit (seharusnya ke kolom Laba/Rugi sebelah Debit). Dampak kesalahan tersebut terhadap angka Laba Bersih dan Total Aset pada Kertas Kerja adalah...",
    "options": [
      "Laba bersih tercatat terlalu rendah Rp9.000.000 dan total aset terlalu rendah Rp9.000.000",
      "Laba bersih tercatat terlalu tinggi Rp9.000.000 (karena beban di L/R berkurang) dan total sisi Debit Neraca (Aset) tercatat terlalu tinggi Rp9.000.000, padahal selisih penyeimbang Kertas Kerja tetap tampak seimbang",
      "Kertas Kerja langsung tidak seimbang antara selisih kolom L/R dan selisih kolom Neraca",
      "Hanya memengaruhi Laporan Arus Kas tanpa mengubah Laba Bersih maupun Neraca",
      "Laba bersih tetap tepat namun liabilitas menjadi terlalu tinggi Rp9.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Memindahkan Debit L/R ke Debit Neraca tetap menjaga keseimbangan matematis Kertas Kerja (selisih L/R = selisih Neraca naik Rp9 jt), tetapi menyesatkan Laba & Aset sama-sama +Rp9 jt.",
    "solution": [
      "Hilangnya Beban Gaji Rp9.000.000 dari L/R Debit menggelembungkan Laba Bersih sebesar Rp9.000.000.",
      "Masuknya Rp9.000.000 ke Neraca Debit menggelembungkan Total Aset sebesar Rp9.000.000. Karena kedua kolom bergeser sama besar, Kertas Kerja tampak seimbang secara matematis padahal substansi laporannya keliru."
    ]
  },
  {
    "id": "k12-cur-220",
    "conceptKey": "g12:bab4:urutan-keterkaitan-empat-laporan-keuangan-sak",
    "grade": 12,
    "chapter": "Bab 4: Kertas Kerja & Laporan Keuangan Perusahaan Jasa",
    "subchapter_code": "12.01.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 4: Artikulasi Laporan Keuangan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Mengapa dalam siklus akuntansi penyusunan Laporan Keuangan wajib dimulai secara berurutan dari Laporan Laba Rugi, dilanjutkan Laporan Perubahan Ekuitas, baru kemudian Laporan Posisi Keuangan (Neraca)?",
    "options": [
      "Karena urutan tersebut sekadar kebiasaan administratif yang boleh dibalik kapan saja tanpa hambatan data",
      "Karena saldo Kas di Neraca diperlukan terlebih dahulu untuk menghitung Pendapatan Jasa di Laporan Laba Rugi",
      "Karena angka Laba/Rugi Bersih dari Laporan Laba Rugi menjadi input untuk menghitung Modal Akhir di Laporan Perubahan Ekuitas, lalu Modal Akhir tersebut masuk ke pos Ekuitas pada Laporan Posisi Keuangan",
      "Karena akun Liabilitas di Neraca hanya dapat dihitung setelah Prive ditutup ke Beban Usaha",
      "Karena Laporan Perubahan Ekuitas tidak membutuhkan data Laba/Rugi Bersih tahun berjalan"
    ],
    "answerIndex": 2,
    "formulaHint": "Artikulasi Laporan Keuangan: Laba/Rugi -> menghasilkan Laba Bersih -> masuk Perubahan Ekuitas -> menghasilkan Modal Akhir -> masuk Neraca.",
    "solution": [
      "Laporan keuangan saling terhubung (artikulasi): Laba/Rugi Bersih dari Laporan Laba Rugi dibutuhkan untuk menyusun Laporan Perubahan Ekuitas.",
      "Selanjutnya, saldo Modal Akhir hasil Laporan Perubahan Ekuitas dimasukkan ke bagian Ekuitas pada Laporan Posisi Keuangan agar Aset = Liabilitas + Ekuitas seimbang."
    ]
  },
  {
    "id": "k12-cur-221",
    "conceptKey": "g12:bab7:hpp-hitung-pembelian-bersih-btud-dan-hpp-lengkap",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Penghitungan Harga Pokok Penjualan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat sebagian data akun PD Mandiri selama tahun 2025. Berdasarkan data tersebut, besarnya Pembelian Bersih, Barang Tersedia Untuk Dijual (BTUD), dan Harga Pokok Penjualan (HPP) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Data Persediaan & Pembelian PD Mandiri (Tahun 2025)",
      "caption": "Abaikan beban angkut penjualan jika ada; hitung hanya komponen HPP.",
      "headers": [
        "Akun",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Persediaan Barang Dagang Awal",
          "Rp35.000.000"
        ],
        [
          "Pembelian",
          "Rp180.000.000"
        ],
        [
          "Beban Angkut Pembelian",
          "Rp8.000.000"
        ],
        [
          "Retur Pembelian",
          "Rp7.000.000"
        ],
        [
          "Potongan Pembelian",
          "Rp6.000.000"
        ],
        [
          "Persediaan Barang Dagang Akhir",
          "Rp42.000.000"
        ]
      ]
    },
    "options": [
      "Pembelian Bersih Rp188.000.000; BTUD Rp223.000.000; HPP Rp181.000.000",
      "Pembelian Bersih Rp167.000.000; BTUD Rp202.000.000; HPP Rp160.000.000",
      "Pembelian Bersih Rp175.000.000; BTUD Rp210.000.000; HPP Rp252.000.000",
      "Pembelian Bersih Rp175.000.000; BTUD Rp210.000.000; HPP Rp168.000.000",
      "Pembelian Bersih Rp175.000.000; BTUD Rp175.000.000; HPP Rp133.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Pembelian Bersih = Pembelian + Beban Angkut Pembelian - Retur Pembelian - Potongan Pembelian; BTUD = PersAwal + PembBersih; HPP = BTUD - PersAkhir.",
    "solution": [
      "Pembelian Bersih = Rp180 jt + Rp8 jt - Rp7 jt - Rp6 jt = Rp175.000.000.",
      "BTUD = Persediaan Awal Rp35 jt + Pembelian Bersih Rp175 jt = Rp210.000.000.",
      "HPP = BTUD Rp210 jt - Persediaan Akhir Rp42 jt = Rp168.000.000."
    ]
  },
  {
    "id": "k12-cur-222",
    "conceptKey": "g12:bab7:laba-rugi-dagang-hitung-penjualan-bersih-laba-kotor-usaha",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Laporan Laba Rugi Dagang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "PD Berkah membukukan Penjualan Rp310.000.000, Retur Penjualan Rp10.000.000, Potongan Penjualan Rp5.000.000, Harga Pokok Penjualan (HPP) Rp195.000.000, serta Total Beban Operasional (penjualan & administrasi) Rp48.000.000. Berapakah Laba Kotor dan Laba Usaha Bersih PD Berkah?",
    "options": [
      "Laba Kotor Rp115.000.000 dan Laba Usaha Bersih Rp67.000.000",
      "Laba Kotor Rp100.000.000 dan Laba Usaha Bersih Rp67.000.000",
      "Laba Kotor Rp105.000.000 dan Laba Usaha Bersih Rp57.000.000",
      "Laba Kotor Rp100.000.000 dan Laba Usaha Bersih Rp148.000.000",
      "Laba Kotor Rp100.000.000 dan Laba Usaha Bersih Rp52.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Penjualan Bersih = Penjualan - Retur Penjualan - Potongan Penjualan; Laba Kotor = Penjualan Bersih - HPP; Laba Usaha = Laba Kotor - Beban Operasional.",
    "solution": [
      "Penjualan Bersih = Rp310.000.000 - Rp10.000.000 - Rp5.000.000 = Rp295.000.000.",
      "Laba Kotor = Rp295.000.000 - HPP Rp195.000.000 = Rp100.000.000.",
      "Laba Usaha Bersih = Rp100.000.000 - Beban Operasional Rp48.000.000 = Rp52.000.000."
    ]
  },
  {
    "id": "k12-cur-223",
    "conceptKey": "g12:bab7:ajp-persediaan-dagang-pendekatan-ikhtisar-laba-rugi",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: AJP Persediaan Metode Ikhtisar L/R)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada Neraca Saldo 31 Desember, akun Persediaan Barang Dagang (awal) bersaldo Rp28.000.000, sedangkan hasil opname fisik gudang akhir tahun menunjukkan Persediaan Barang Dagang (akhir) sebesar Rp34.000.000. Pasangan Ayat Jurnal Penyesuaian (AJP) yang benar dengan pendekatan IKHTISAR LABA RUGI adalah...",
    "options": [
      "(1) Debit Ikhtisar Laba Rugi Rp28.000.000 / Kredit Persediaan Barang Dagang Rp28.000.000; (2) Debit Persediaan Barang Dagang Rp34.000.000 / Kredit Ikhtisar Laba Rugi Rp34.000.000",
      "(1) Debit Persediaan Barang Dagang Rp28.000.000 / Kredit Ikhtisar Laba Rugi Rp28.000.000; (2) Debit Ikhtisar Laba Rugi Rp34.000.000 / Kredit Persediaan Barang Dagang Rp34.000.000",
      "Hanya satu jurnal: Debit Persediaan Barang Dagang Rp6.000.000 / Kredit Penjualan Rp6.000.000",
      "Debit HPP Rp34.000.000 / Kredit Persediaan Barang Dagang Rp34.000.000",
      "Debit Ikhtisar Laba Rugi Rp62.000.000 / Kredit Persediaan Barang Dagang Rp62.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "AJP Ikhtisar L/R: (1) Hapus Persediaan Awal -> D Ikhtisar L/R, K Persediaan; (2) Munculkan Persediaan Akhir -> D Persediaan, K Ikhtisar L/R.",
    "solution": [
      "Jurnal pertama menolkan saldo Persediaan Awal (Rp28.000.000): Debit Ikhtisar Laba Rugi Rp28.000.000, Kredit Persediaan Barang Dagang Rp28.000.000.",
      "Jurnal kedua memunculkan saldo Persediaan Akhir hasil opname (Rp34.000.000): Debit Persediaan Barang Dagang Rp34.000.000, Kredit Ikhtisar Laba Rugi Rp34.000.000."
    ]
  },
  {
    "id": "k12-cur-224",
    "conceptKey": "g12:bab7:ajp-persediaan-dagang-pendekatan-hpp-akun-dipindahkan",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN Akuntansi - AJP Perusahaan Dagang Pendekatan HPP",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Apabila perusahaan dagang menggunakan pendekatan HARGA POKOK PENJUALAN (HPP) dalam menyusun Ayat Jurnal Penyesuaian sistem periodik, kelompok akun yang harus DIKREDIT untuk dipindahkan ke sisi Debit akun HPP adalah...",
    "options": [
      "Persediaan Barang Dagang Akhir, Retur Pembelian, dan Potongan Pembelian",
      "Persediaan Barang Dagang Awal, Pembelian, dan Beban Angkut Pembelian",
      "Penjualan, Retur Penjualan, dan Potongan Penjualan",
      "Beban Angkut Penjualan, Beban Gaji Toko, dan Beban Sewa Gudang",
      "Persediaan Barang Dagang Awal, Retur Pembelian, dan Penjualan"
    ],
    "answerIndex": 1,
    "formulaHint": "Pendekatan HPP: Akun penambah HPP (PersAwal, Pembelian, Beban Angkut Pembelian) di-Kredit (lawan Debit HPP); akun pengurang HPP (PersAkhir, Retur & Potongan Pembelian) di-Debit (lawan Kredit HPP).",
    "solution": [
      "Komponen penambah HPP bersaldo normal Debit (Persediaan Awal, Pembelian, Beban Angkut Pembelian), sehingga saat dipindahkan ke akun HPP, akun HPP di-Debit dan ketiganya di-Kredit.",
      "Sebaliknya, Persediaan Akhir, Retur Pembelian, dan Potongan Pembelian mengurangi HPP sehingga diposting di sisi Kredit akun HPP."
    ]
  },
  {
    "id": "k12-cur-225",
    "conceptKey": "g12:bab7:hpp-hitung-persediaan-akhir-dari-btud-dan-laba-kotor",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penentuan Persediaan Akhir dari Data Laba Kotor & BTUD",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah toko grosir melaporkan Penjualan Bersih Rp280.000.000, Laba Kotor Rp85.000.000, dan Barang Tersedia Untuk Dijual (BTUD) sebesar Rp240.000.000. Berapakah nilai Harga Pokok Penjualan (HPP) dan Persediaan Barang Dagang Akhir toko tersebut?",
    "options": [
      "HPP = Rp195.000.000 dan Persediaan Akhir = Rp85.000.000",
      "HPP = Rp155.000.000 dan Persediaan Akhir = Rp85.000.000",
      "HPP = Rp195.000.000 dan Persediaan Akhir = Rp45.000.000",
      "HPP = Rp240.000.000 dan Persediaan Akhir = Rp40.000.000",
      "HPP = Rp195.000.000 dan Persediaan Akhir = Rp35.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "HPP = Penjualan Bersih - Laba Kotor; Persediaan Akhir = BTUD - HPP.",
    "solution": [
      "Hitung HPP = Penjualan Bersih Rp280.000.000 - Laba Kotor Rp85.000.000 = Rp195.000.000.",
      "Hitung Persediaan Akhir = BTUD Rp240.000.000 - HPP Rp195.000.000 = Rp45.000.000."
    ]
  },
  {
    "id": "k12-cur-226",
    "conceptKey": "g12:bab7:bedakan-beban-angkut-pembelian-vs-penjualan-fob",
    "grade": 12,
    "chapter": "Bab 7: HPP & Laporan Keuangan Perusahaan Dagang",
    "subchapter_code": "12.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 7: Syarat FOB & Posisi Beban Angkut)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam penyusunan Laporan Laba Rugi Perusahaan Dagang, mengapa Beban Angkut Pembelian dimasukkan ke dalam komponen perhitungan Harga Pokok Penjualan (HPP), sedangkan Beban Angkut Penjualan dikelompokkan dalam Beban Operasional (Beban Penjualan)?",
    "options": [
      "Karena Beban Angkut Pembelian selalu dibayar penjual (FOB Destination), sedangkan Beban Angkut Penjualan dibayar pembeli",
      "Karena kedua akun tersebut sebenarnya sama dan boleh saling ditukar posisinya tanpa mengubah Laba Kotor",
      "Karena Beban Angkut Penjualan termasuk komponen penambah nilai Persediaan Akhir di Neraca",
      "Karena Beban Angkut Pembelian merupakan bagian dari harga perolehan barang hingga siap dijual (menambah HPP), sedangkan Beban Angkut Penjualan terjadi sesudah penjualan sebagai biaya pemasaran/distribusi (mengurangi Laba Kotor menuju Laba Usaha)",
      "Karena Beban Angkut Pembelian dikurangkan dari Penjualan Bersih sedangkan Beban Angkut Penjualan ditambahkan ke Pembelian"
    ],
    "answerIndex": 3,
    "formulaHint": "Beban Angkut Pembelian (FOB Shipping Point ditanggung pembeli) = komponen harga perolehan (masuk HPP); Beban Angkut Penjualan (FOB Destination ditanggung penjual) = Beban Operasional.",
    "solution": [
      "Sesuai prinsip harga perolehan (cost principle), ongkos angkut pembelian untuk membawa barang hingga siap dijual di gudang menambah Pembelian Bersih dan HPP.",
      "Sebaliknya, ongkos angkut pengiriman kepada pelanggan adalah biaya distribusi/penjualan yang disajikan pada kelompok Beban Operasional di bawah Laba Kotor."
    ]
  },
  {
    "id": "k12-cur-227",
    "conceptKey": "g12:bab3:ajp-sewa-dibayar-muka-pendekatan-beban-oktober",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi & Jurnal Penyesuaian Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: AJP Beban Dibayar di Muka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 Oktober 2025, Biro Konsultan Arsitektur membayar sewa kantor untuk masa 1 tahun sebesar Rp18.000.000 dan saat transaksi dicatat dengan PENDEKATAN BEBAN (Debit Beban Sewa Rp18.000.000; Kredit Kas Rp18.000.000). Jurnal penyesuaian (AJP) yang tepat pada 31 Desember 2025 adalah...",
    "options": [
      "Debit Beban Sewa Rp4.500.000 / Kredit Sewa Dibayar di Muka Rp4.500.000",
      "Debit Beban Sewa Rp13.500.000 / Kredit Sewa Dibayar di Muka Rp13.500.000",
      "Debit Sewa Dibayar di Muka Rp4.500.000 / Kredit Beban Sewa Rp4.500.000",
      "Debit Sewa Dibayar di Muka Rp18.000.000 / Kredit Kas Rp18.000.000",
      "Debit Sewa Dibayar di Muka Rp13.500.000 / Kredit Beban Sewa Rp13.500.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Pendekatan Beban -> AJP memunculkan bagian yang BELUM terpakai (9 bulan: Jan-Sep 2026) sebagai aset Sewa Dibayar di Muka (D) dan mengurangi Beban Sewa (K).",
    "solution": [
      "Masa sewa yang sudah terpakai di tahun 2025 (Okt, Nov, Des) = 3 bulan = (3/12) x Rp18.000.000 = Rp4.500.000.",
      "Masa sewa yang BELUM terpakai (9 bulan untuk 2026) = (9/12) x Rp18.000.000 = Rp13.500.000.",
      "Karena awalnya dicatat ke Beban Sewa Rp18.000.000, AJP memindahkan sisa belum terpakai: Debit Sewa Dibayar di Muka Rp13.500.000 / Kredit Beban Sewa Rp13.500.000."
    ]
  },
  {
    "id": "k12-cur-228",
    "conceptKey": "g12:bab3:ajp-pendapatan-diterima-muka-pendekatan-kewajiban",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi & Jurnal Penyesuaian Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: AJP Pendapatan Diterima di Muka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada 1 Agustus 2025, lembaga kursus bahasa menerima pembayaran uang kursus untuk program 10 bulan sebesar Rp20.000.000 dan mencatatnya pada akun Pendapatan Diterima di Muka (pendekatan kewajiban). Jurnal penyesuaian yang tepat per 31 Desember 2025 adalah...",
    "options": [
      "Debit Pendapatan Diterima di Muka Rp10.000.000 / Kredit Pendapatan Jasa Kursus Rp10.000.000",
      "Debit Pendapatan Jasa Kursus Rp10.000.000 / Kredit Pendapatan Diterima di Muka Rp10.000.000",
      "Debit Pendapatan Diterima di Muka Rp8.000.000 / Kredit Pendapatan Jasa Kursus Rp8.000.000",
      "Debit Kas Rp10.000.000 / Kredit Pendapatan Jasa Kursus Rp10.000.000",
      "Debit Pendapatan Diterima di Muka Rp12.000.000 / Kredit Pendapatan Jasa Kursus Rp12.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Pendekatan Kewajiban -> AJP mengakui porsi jasa yang SUDAH diselesaikan (Agt-Des = 5 bulan dari 10 bulan) sebagai Pendapatan Jasa.",
    "solution": [
      "Hitung bulan yang sudah dijalankan dari 1 Agustus sampai 31 Desember 2025: Agt, Sep, Okt, Nov, Des = 5 bulan.",
      "Porsi pendapatan yang sudah menjadi hak = (5/10) x Rp20.000.000 = Rp10.000.000.",
      "Jurnal AJP mengurangi liabilitas dan mengakui pendapatan: Debit Pendapatan Diterima di Muka Rp10.000.000 / Kredit Pendapatan Jasa Kursus Rp10.000.000."
    ]
  },
  {
    "id": "k12-cur-229",
    "conceptKey": "g12:bab3:ajp-penyusutan-garis-lurus-pro-rata-9-bulan",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi & Jurnal Penyesuaian Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN Akuntansi - AJP Penyusutan Aset Tetap Pro-Rata",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada 1 April 2025, usaha laundry industri membeli mesin pengering seharga perolehan Rp56.000.000 dengan taksiran nilai residu Rp8.000.000 dan masa manfaat 4 tahun (metode garis lurus). Jurnal penyesuaian penyusutan mesin yang tepat pada 31 Desember 2025 adalah...",
    "options": [
      "Debit Beban Penyusutan Mesin Rp12.000.000 / Kredit Akumulasi Penyusutan Mesin Rp12.000.000",
      "Debit Beban Penyusutan Mesin Rp9.000.000 / Kredit Akumulasi Penyusutan Mesin Rp9.000.000",
      "Debit Beban Penyusutan Mesin Rp10.500.000 / Kredit Akumulasi Penyusutan Mesin Rp10.500.000",
      "Debit Beban Penyusutan Mesin Rp9.000.000 / Kredit Mesin Rp9.000.000",
      "Debit Akumulasi Penyusutan Mesin Rp9.000.000 / Kredit Beban Penyusutan Mesin Rp9.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Penyusutan/tahun = (Harga Perolehan - Nilai Residu) / Umur Ekonomis. Karena dipakai mulai 1 April - 31 Des = 9 bulan -> kalikan 9/12.",
    "solution": [
      "Penyusutan per tahun = (Rp56.000.000 - Rp8.000.000) / 4 tahun = Rp48.000.000 / 4 = Rp12.000.000/tahun.",
      "Masa pemakaian tahun 2025 (1 April s.d. 31 Desember) = 9 bulan -> (9/12) x Rp12.000.000 = Rp9.000.000.",
      "AJP penyusutan selalu mengkredit akun kontra-aset: Debit Beban Penyusutan Mesin Rp9.000.000 / Kredit Akumulasi Penyusutan Mesin Rp9.000.000."
    ]
  },
  {
    "id": "k12-cur-230",
    "conceptKey": "g12:bab3:ajp-beban-gaji-masih-harus-dibayar-akrual",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi & Jurnal Penyesuaian Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - AJP Beban Gaji Terutang Akhir Periode",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah bengkel mempekerjakan 5 teknisi dengan upah Rp150.000/orang per hari yang dibayarkan setiap Sabtu untuk 6 hari kerja (Senin - Sabtu). Jika tanggal 31 Desember jatuh pada hari Kamis, jurnal penyesuaian yang wajib dibuat pada 31 Desember adalah...",
    "options": [
      "Debit Beban Gaji Rp4.500.000 / Kredit Utang Gaji Rp4.500.000",
      "Debit Utang Gaji Rp3.000.000 / Kredit Kas Rp3.000.000",
      "Debit Beban Gaji Rp3.000.000 / Kredit Utang Gaji Rp3.000.000",
      "Debit Beban Gaji Rp1.500.000 / Kredit Utang Gaji Rp1.500.000",
      "Tidak perlu AJP karena pembayaran kas baru dilakukan pada hari Sabtu bulan Januari"
    ],
    "answerIndex": 2,
    "formulaHint": "Hitung hari kerja yang sudah dijalani di bulan Desember (Senin, Selasa, Rabu, Kamis = 4 hari) x 5 orang x Rp150.000.",
    "solution": [
      "Dari Senin hingga Kamis (31 Desember) terdapat 4 hari kerja yang jasanya sudah dinikmati perusahaan pada periode berjalan namun belum dibayar.",
      "Beban gaji terutang = 5 orang x 4 hari x Rp150.000 = Rp3.000.000.",
      "Jurnal penyesuaian akrual: Debit Beban Gaji Rp3.000.000 / Kredit Utang Gaji Rp3.000.000."
    ]
  },
  {
    "id": "k12-cur-231",
    "conceptKey": "g12:bab3:ajp-perlengkapan-terpakai-vs-sisa-fisik-gudang",
    "grade": 12,
    "chapter": "Bab 3: Siklus Akuntansi & Jurnal Penyesuaian Perusahaan Jasa",
    "subchapter_code": "12.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 3: AJP Pemakaian Perlengkapan)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Saldo akun Perlengkapan pada Neraca Saldo Salon Cantik per 31 Desember tercatat Rp8.400.000. Setelah pemeriksaan fisik di akhir tahun, perlengkapan yang MASIH TERSISA di lemari persediaan bernilai Rp2.900.000. Jurnal penyesuaian yang tepat untuk akun perlengkapan adalah...",
    "options": [
      "Debit Beban Perlengkapan Rp2.900.000 / Kredit Perlengkapan Rp2.900.000",
      "Debit Perlengkapan Rp5.500.000 / Kredit Beban Perlengkapan Rp5.500.000",
      "Debit Beban Perlengkapan Rp8.400.000 / Kredit Perlengkapan Rp8.400.000",
      "Debit Beban Perlengkapan Rp5.500.000 / Kredit Perlengkapan Rp5.500.000",
      "Debit Beban Perlengkapan Rp5.500.000 / Kredit Kas Rp5.500.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Perlengkapan terpakai (menjadi Beban) = Saldo Neraca Saldo - Sisa Fisik di Akhir Periode.",
    "solution": [
      "Hitung nilai perlengkapan yang sudah habis terpakai: Rp8.400.000 - Rp2.900.000 = Rp5.500.000.",
      "Jurnal penyesuaian: Debit Beban Perlengkapan Rp5.500.000 / Kredit Perlengkapan Rp5.500.000, sehingga saldo akhir aset Perlengkapan di neraca menjadi tepat Rp2.900.000."
    ]
  },
  {
    "id": "k12-cur-232",
    "conceptKey": "g12:bab1:prinsip-business-entity-pemisahan-harta-pemilik",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Prinsip Entitas Ekonomi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Pemilik kedai kopi mengambil uang kas toko Rp3.000.000 untuk membayar biaya liburan keluarga, lalu meminta kasir mencatatnya sebagai Beban Operasional Kedai agar laporan pajak kedai terlihat kecil. Tindakan tersebut secara langsung melanggar prinsip dasar akuntansi...",
    "options": [
      "Prinsip Kesinambungan Usaha (Going Concern)",
      "Prinsip Biaya Historis (Historical Cost)",
      "Prinsip Pengungkapan Penuh (Full Disclosure)",
      "Prinsip Periode Akuntansi (Time Period)",
      "Prinsip Kesatuan Usaha (Business Entity Concept), yang mewajibkan pemisahan tegas antara kekayaan dan transaksi bisnis dengan transaksi pribadi pemilik"
    ],
    "answerIndex": 4,
    "formulaHint": "Business Entity Concept = perusahaan adalah entitas akuntansi terpisah dari pemiliknya; pengambilan pribadi harus dicatat sebagai Prive, bukan beban usaha.",
    "solution": [
      "Menurut Prinsip Kesatuan Usaha (Business Entity Concept), transaksi keuangan perusahaan harus dipisahkan secara tegas dari transaksi pribadi pemilik.",
      "Pengambilan uang usaha untuk keperluan pribadi wajib dicatat sebagai Prive (pengurang modal), bukan Beban Operasional."
    ]
  },
  {
    "id": "k12-cur-233",
    "conceptKey": "g12:bab1:karakteristik-kualitatif-relevan-andal-dapat-dibandingkan",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Karakteristik Kualitatif Laporan Keuangan)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Sebuah perusahaan terbuka menerapkan metode penyusutan aset tetap yang konsisten dari tahun ke tahun dan menyajikan angka laporan keuangan 2024 berdampingan dengan 2025 sehingga investor dapat mengevaluasi tren kinerja perusahaan maupun membandingkannya dengan pesaing seindustri. Karakteristik kualitatif informasi akuntansi yang paling utama tercermin dari praktik tersebut adalah...",
    "options": [
      "Dapat dibandingkan (Comparability)",
      "Tepat waktu (Timeliness) semata",
      "Konservatisme ekstrem",
      "Materialitas transaksi kas kecil",
      "Subjektivitas manajemen internal"
    ],
    "answerIndex": 0,
    "formulaHint": "Karakteristik kualitatif SAK: Fundamental (Relevansi & Representasi Tepat) dan Peningkat (Dapat Dibandingkan, Dapat Diverifikasi, Tepat Waktu, Dapat Dipahami).",
    "solution": [
      "Konsistensi metode akuntansi antarperiode dan penyajian data komparatif memungkinkan pengguna melihat tren kinerja perusahaan sendiri serta membandingkannya dengan entitas lain (Comparability)."
    ]
  },
  {
    "id": "k12-cur-234",
    "conceptKey": "g12:bab1:bidang-spesialisasi-akuntansi-auditing-biaya-manajemen",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Bidang-Bidang Akuntansi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Perhatikan tiga penugasan profesional berikut: (1) Menghitung rincian harga pokok produksi per unit sepatu di pabrik manufaktur, (2) Memeriksa kewajaran laporan keuangan klien secara independen dan menerbitkan opini audit sesuai SAK, serta (3) Merencanakan strategi kepatuhan pelaporan SPT dan penghematan pajak legal (tax planning). Ketiga bidang akuntansi tersebut secara berurutan adalah...",
    "options": [
      "Akuntansi Pemerintahan, Akuntansi Keuangan, dan Akuntansi Pendidikan",
      "Akuntansi Biaya (Cost Accounting), Akuntansi Pemeriksaan (Auditing), dan Akuntansi Perpajakan (Tax Accounting)",
      "Akuntansi Manajemen, Akuntansi Anggaran, dan Akuntansi Syariah",
      "Akuntansi Pemeriksaan, Akuntansi Biaya, dan Akuntansi Sektor Publik",
      "Akuntansi Keuangan, Akuntansi Biaya, dan Sistem Informasi Akuntansi"
    ],
    "answerIndex": 1,
    "formulaHint": "Akuntansi Biaya = kalkulasi & pengendalian biaya produksi; Auditing = pemeriksaan independen kewajaran laporan; Akuntansi Pajak = kepatuhan & perencanaan perpajakan.",
    "solution": [
      "(1) Penghitungan biaya produksi per unit barang manufaktur adalah fokus Akuntansi Biaya.",
      "(2) Pemeriksaan independen untuk memberikan opini kewajaran laporan keuangan adalah Akuntansi Pemeriksaan (Auditing).",
      "(3) Penyusunan SPT dan perencanaan kepatuhan pajak adalah Akuntansi Perpajakan."
    ]
  },
  {
    "id": "k12-cur-235",
    "conceptKey": "g12:bab1:prinsip-matching-principle-dan-basis-akrual",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penerapan Prinsip Penandingan (Matching Principle) & Basis Akrual",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada bulan Desember 2025, perusahaan event organizer telah menyelesaikan penyelenggaraan konser dan mengakui pendapatannya di tahun 2025, meskipun tagihan sewa tata suara untuk konser tersebut baru dibayar tunai pada 10 Januari 2026. Mengapa biaya sewa tata suara tersebut tetap wajib diakui sebagai beban pada Laporan Laba Rugi tahun 2025?",
    "options": [
      "Karena basis kas (cash basis) mewajibkan semua transaksi diakui sebelum kas dibayar",
      "Karena prinsip biaya historis melarang perusahaan mencatat utang usaha pada akhir tahun",
      "Karena Prinsip Penandingan (Matching Principle) dalam basis akrual mewajibkan seluruh beban yang timbul untuk menghasilkan pendapatan periode 2025 ditandingkan pada periode yang sama agar laba tidak bias",
      "Karena seluruh tagihan Januari otomatis dibebankan ke tahun sebelumnya tanpa melihat hubungannya dengan pendapatan",
      "Karena perusahaan tidak boleh memiliki saldo kas di akhir tahun anggaran"
    ],
    "answerIndex": 2,
    "formulaHint": "Matching Principle (prinsip penandingan): beban harus diakui pada periode yang sama dengan pendapatan yang dibantu penciptaannya (esensi akuntansi akrual).",
    "solution": [
      "Sesuai Matching Principle, beban sewa tata suara dikorbankan untuk menghasilkan pendapatan konser Desember 2025.",
      "Jika beban tersebut ditunda ke 2026, laba 2025 akan terlihat terlalu tinggi dan laba 2026 terlalu rendah; oleh karena itu dicatat AJP Beban (D) / Utang (K) per 31 Desember 2025."
    ]
  },
  {
    "id": "k12-cur-236",
    "conceptKey": "g12:bab1:kebutuhan-informasi-pemakai-eksternal-kreditor-vs-investor",
    "grade": 12,
    "chapter": "Bab 1: Akuntansi sebagai Sistem Informasi",
    "subchapter_code": "12.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 1: Pemakai Informasi Akuntansi)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perbedaan utama fokus informasi yang dicari oleh KREDITOR (bank pemberi pinjaman) dibandingkan INVESTOR SAHAM saat menganalisis laporan keuangan suatu perusahaan adalah...",
    "options": [
      "Kreditor adalah pemakai internal perusahaan, sedangkan investor saham adalah pemakai eksternal",
      "Kreditor hanya tertarik pada warna logo perusahaan, sedangkan investor hanya memeriksa gaji manajer",
      "Investor saham tidak membutuhkan laporan laba rugi karena dividen dibayar tanpa memperhatikan laba",
      "Kreditor berfokus pada kemampuan likuiditas dan solvabilitas perusahaan dalam melunasi pokok pinjaman beserta bunganya tepat waktu, sedangkan investor berfokus pada prospek profitabilitas, dividen, dan pertumbuhan nilai saham",
      "Kreditor berwenang mengendalikan operasional harian pabrik, sedangkan investor menyusun jurnal umum harian"
    ],
    "answerIndex": 3,
    "formulaHint": "Keduanya pemakai eksternal: Kreditor menilai risiko gagal bayar (likuiditas & solvabilitas); Investor menilai potensi imbal hasil (profitabilitas, dividen, pertumbuhan).",
    "solution": [
      "Baik kreditor maupun investor merupakan pemakai eksternal laporan keuangan, tetapi keputusan ekonominya berbeda.",
      "Kreditor berkepentingan memastikan arus kas, jaminan, dan rasio utang sehat agar cicilan pokok & bunga lancar, sedangkan investor menilai prospek laba dan pertumbuhan untuk keputusan beli/tahan/jual saham."
    ]
  },
  {
    "id": "k12-cur-237",
    "conceptKey": "g12:bab12:keunggulan-komparatif-ricardo-dan-dtdn-beras-kain",
    "grade": 12,
    "chapter": "Bab 12: Perdagangan Internasional & Kerjasama Ekonomi",
    "subchapter_code": "12.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA Ekonomi - Teori Keunggulan Komparatif David Ricardo",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menunjukkan kapasitas produksi per hari kerja di Negara X dan Negara Y. Berdasarkan teori Keunggulan Komparatif David Ricardo, spesialisasi masing-masing negara dan rentang Dasar Tukar Internasional (DTI) yang saling menguntungkan kedua negara adalah...",
    "media": {
      "type": "table",
      "title": "Kapasitas Produksi per Hari Kerja (Negara X vs Negara Y)",
      "caption": "Bandingkan biaya peluang (Dasar Tukar Dalam Negeri) masing-masing negara.",
      "headers": [
        "Negara",
        "Beras (kg/hari)",
        "Kain (meter/hari)"
      ],
      "rows": [
        [
          "Negara X",
          "80 kg",
          "40 meter"
        ],
        [
          "Negara Y",
          "60 kg",
          "15 meter"
        ]
      ]
    },
    "options": [
      "Perdagangan tidak mungkin saling menguntungkan karena Negara X unggul mutlak di kedua komoditas",
      "Negara X spesialisasi beras dan Negara Y spesialisasi kain dengan DTI 1 meter kain = 5 kg beras",
      "Negara X spesialisasi kain dan Negara Y spesialisasi beras dengan DTI 1 meter kain = 1,5 kg beras",
      "Kedua negara sama-sama hanya memproduksi kain tanpa perlu melakukan ekspor-impor",
      "Negara X spesialisasi kain (biaya peluang 2 kg beras < 4 kg) dan Negara Y spesialisasi beras (biaya peluang 0,25 m kain < 0,5 m), dengan DTI saling menguntungkan di antara 2 kg dan 4 kg beras per 1 meter kain (misal 1 kain = 3 beras)"
    ],
    "answerIndex": 4,
    "formulaHint": "Hitung DTDN 1 meter kain: Negara X = 80/40 = 2 beras; Negara Y = 60/15 = 4 beras. Biaya peluang kain lebih murah di X -> X produksi kain, Y produksi beras; DTI di antara 2 dan 4.",
    "solution": [
      "Di Negara X: 1 meter kain = 80/40 = 2 kg beras (1 kg beras = 0,5 m kain). Di Negara Y: 1 meter kain = 60/15 = 4 kg beras (1 kg beras = 0,25 m kain).",
      "Biaya peluang kain lebih rendah di X (2 < 4) -> X unggul komparatif di KAIN; biaya peluang beras lebih rendah di Y (0,25 < 0,5) -> Y unggul komparatif di BERAS.",
      "Rentang tukar saling menguntungkan berada di antara kedua DTDN, yakni 2 kg beras < 1 meter kain < 4 kg beras (contohnya 1 kain = 3 beras memberi keuntungan +1 beras bagi X dan menghemat 1 beras bagi Y)."
    ]
  },
  {
    "id": "k12-cur-238",
    "conceptKey": "g12:bab12:keunggulan-mutlak-adam-smith-kopi-dan-teh",
    "grade": 12,
    "chapter": "Bab 12: Perdagangan Internasional & Kerjasama Ekonomi",
    "subchapter_code": "12.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 12: Teori Keunggulan Mutlak Adam Smith)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dengan jumlah jam kerja yang sama, Negara A mampu menghasilkan 100 kg kopi atau 40 kg teh, sedangkan Negara B mampu menghasilkan 50 kg kopi atau 80 kg teh. Menurut teori Keunggulan Mutlak (Absolute Advantage) Adam Smith, pola spesialisasi perdagangan yang tepat adalah...",
    "options": [
      "Negara A berspesialisasi mengekspor kopi (100 > 50) dan mengimpor teh; Negara B berspesialisasi mengekspor teh (80 > 40) dan mengimpor kopi",
      "Negara A mengekspor teh dan Negara B mengekspor kopi",
      "Negara A mengekspor kopi sekaligus teh sementara Negara B hanya menjadi konsumen impor",
      "Kedua negara harus melarang impor demi memproduksi kedua komoditas sendiri secara swasembada",
      "Tidak terjadi keunggulan mutlak pada kedua negara karena total output berbeda"
    ],
    "answerIndex": 0,
    "formulaHint": "Keunggulan Mutlak (Adam Smith): negara memproduksi barang dengan produktivitas output per jam kerja paling tinggi secara absolut.",
    "solution": [
      "Negara A lebih produktif secara mutlak dalam produksi kopi (100 kg > 50 kg), sedangkan Negara B lebih produktif secara mutlak dalam produksi teh (80 kg > 40 kg).",
      "Sesuai Adam Smith, spesialisasi A pada kopi dan B pada teh akan memperbesar total output dunia dan memberi manfaat perdagangan bagi kedua pihak."
    ]
  },
  {
    "id": "k12-cur-239",
    "conceptKey": "g12:bab12:perbandingan-tarif-bea-masuk-vs-kuota-impor-penerimaan",
    "grade": 12,
    "chapter": "Bab 12: Perdagangan Internasional & Kerjasama Ekonomi",
    "subchapter_code": "12.05.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perbandingan Dampak Fiskal Tarif Bea Masuk vs Kuota Impor",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah sedang mempertimbangkan kebijakan proteksi industri baja domestik melalui pengenaan Tarif Bea Masuk 20% dibandingkan penetapan Kuota Impor (pembatasan jumlah ton impor tanpa bea). Perbedaan dampak ekonomi utama antara Tarif Bea Masuk dan Kuota Impor bagi negara pengimpor adalah...",
    "options": [
      "Kuota impor selalu menurunkan harga baja domestik lebih murah daripada harga dunia",
      "Tarif bea masuk menghasilkan penerimaan pajak langsung bagi APBN negara pengimpor, sedangkan kuota impor tanpa lelang lisensi memindahkan selisih keuntungan (quota rent) kepada pemegang izin impor atau eksportir asing",
      "Tarif bea masuk melarang seluruh impor menjadi nol, sedangkan kuota membebaskan impor tanpa batas",
      "Kuota impor tidak pernah memengaruhi harga pasar dalam negeri sama sekali",
      "Tarif bea masuk hanya dapat diterapkan pada komoditas pertanian dan dilarang untuk baja"
    ],
    "answerIndex": 1,
    "formulaHint": "Baik tarif maupun kuota menaikkan harga domestik & melindungi produsen lokal, tetapi TARIF memberi penerimaan APBN (t x Qimpor), sedangkan KUOTA memberi quota rent ke pemegang izin.",
    "solution": [
      "Tarif bea masuk dan kuota sama-sama memperkecil volume impor dan menaikkan harga domestik di atas harga dunia.",
      "Perbedaan fiskal kunci: tarif langsung menambah penerimaan kas negara (bea masuk), sedangkan kuota gratis menciptakan rente ekonomi (quota rent) yang dinikmati importir pemegang kuota."
    ]
  },
  {
    "id": "k12-cur-240",
    "conceptKey": "g12:bab12:evaluasi-praktik-dumping-dan-bea-masuk-anti-dumping",
    "grade": 12,
    "chapter": "Bab 12: Perdagangan Internasional & Kerjasama Ekonomi",
    "subchapter_code": "12.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 12: Politik Dumping & Anti-Dumping)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Produsen keramik dari Negara Z menjual keramik ekspornya ke Indonesia seharga Rp45.000/m², jauh lebih murah daripada harga jual normal di pasar domestik Negara Z sendiri sebesar Rp75.000/m², sehingga mengancam kelangsungan ratusan pabrik keramik lokal. Praktik perdagangan tersebut serta instrumen balasan yang diakui aturan WTO adalah...",
    "options": [
      "Praktik subsidi konsumen; dibalas dengan penghapusan seluruh bea masuk impor keramik",
      "Praktik keunggulan mutlak alami; negara pengimpor dilarang mengambil tindakan apa pun oleh WTO",
      "Praktik politik dumping; pemerintah Indonesia melalui KADI dapat menyelidiki kerugian industri domestik dan mengenakan Bea Masuk Anti-Dumping (BMAD) untuk memulihkan persaingan adil",
      "Praktik embargo dagang; dibalas dengan larangan ekspor seluruh produk pertanian Indonesia",
      "Praktik kuota sukarela; diatasi dengan menaikkan tarif PPN produk keramik lokal"
    ],
    "answerIndex": 2,
    "formulaHint": "Dumping = diskriminasi harga internasional (harga ekspor < harga normal di negara asal) yang dapat mematikan industri negara tujuan -> ditangkal via BMAD sesuai aturan WTO.",
    "solution": [
      "Menjual barang ekspor di bawah nilai normal pasar domestik negara asal demi menguasai pasar negara tujuan disebut politik dumping.",
      "Sesuai ketentuan WTO, jika investigasi Komite Anti Dumping Indonesia (KADI) membuktikan adanya dumping dan kerugian material industri dalam negeri, pemerintah sah mengenakan Bea Masuk Anti-Dumping (BMAD)."
    ]
  },
  {
    "id": "k12-cur-241",
    "conceptKey": "g12:bab8:penutupan-dagang-tutup-ikhtisar-lr-dan-prive-ke-modal",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Jurnal Penutup Perusahaan Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada akhir tahun 2025, UD Karya memiliki Modal Awal Rp180.000.000, memperoleh Laba Bersih Rp42.000.000 (saldo Kredit Ikhtisar Laba Rugi setelah penutupan pendapatan dan beban), serta Prive Pemilik Rp12.000.000. Jurnal penutup untuk akun Ikhtisar Laba Rugi dan Prive serta saldo Modal Akhir di Neraca Saldo Setelah Penutupan (NSSP) adalah...",
    "options": [
      "Debit Modal Rp42.000.000 / Kredit Ikhtisar L/R Rp42.000.000; Debit Prive Rp12.000.000 / Kredit Modal Rp12.000.000; Modal Akhir Rp150.000.000",
      "Debit Ikhtisar L/R Rp42.000.000 / Kredit Modal Rp42.000.000; Debit Prive Rp12.000.000 / Kredit Kas Rp12.000.000; Modal Akhir Rp222.000.000",
      "Debit Ikhtisar L/R Rp30.000.000 / Kredit Modal Rp30.000.000 tanpa perlu menutup akun Prive; Modal Akhir Rp210.000.000",
      "Debit Ikhtisar L/R Rp42.000.000 / Kredit Modal Rp42.000.000; Debit Modal Rp12.000.000 / Kredit Prive Rp12.000.000; Modal Akhir Rp210.000.000",
      "Debit Modal Rp30.000.000 / Kredit Ikhtisar L/R Rp30.000.000; Modal Akhir Rp150.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Menutup Laba: D Ikhtisar L/R, K Modal (+42 jt). Menutup Prive: D Modal, K Prive (-12 jt). Modal Akhir = 180 + 42 - 12 = Rp210 jt.",
    "solution": [
      "Menutup saldo Laba Bersih Rp42.000.000 ke Modal: Debit Ikhtisar Laba Rugi Rp42.000.000 / Kredit Modal Rp42.000.000.",
      "Menutup Prive Rp12.000.000 ke Modal: Debit Modal Rp12.000.000 / Kredit Prive Rp12.000.000.",
      "Saldo Modal Akhir pada NSSP = Rp180.000.000 + Rp42.000.000 - Rp12.000.000 = Rp210.000.000."
    ]
  },
  {
    "id": "k12-cur-242",
    "conceptKey": "g12:bab8:jurnal-penutup-akun-penjualan-retur-dan-potongan-dagang",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Penutupan Akun Nominal Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam perusahaan dagang sistem periodik (pendekatan Ikhtisar Laba Rugi), akun Penjualan, Retur Pembelian, dan Potongan Pembelian sama-sama bersaldo normal Kredit. Bagaimanakah cara menutup ketiga akun tersebut pada 31 Desember agar saldonya menjadi nol?",
    "options": [
      "Mengkredit Penjualan, Retur Pembelian, dan Potongan Pembelian serta mendebit Ikhtisar Laba Rugi",
      "Mendebit Modal dan mengkredit Penjualan, Retur Pembelian, serta Potongan Pembelian",
      "Membiarkan Retur Pembelian dan Potongan Pembelian tetap bersaldo di Neraca Saldo Setelah Penutupan",
      "Mendebit Kas dan mengkredit Penjualan, Retur Pembelian, serta Potongan Pembelian",
      "Mendebit Penjualan, Retur Pembelian, dan Potongan Pembelian, lalu mengkredit Ikhtisar Laba Rugi sebesar total ketiganya"
    ],
    "answerIndex": 4,
    "formulaHint": "Menolkan akun nominal bersaldo Kredit (Penjualan, Retur Pembelian, Potongan Pembelian) dilakukan dengan MENDEBIT akun-akun tersebut dan MENGKREDIT Ikhtisar Laba Rugi.",
    "solution": [
      "Prinsip jurnal penutup adalah membalik saldo normal akun nominal agar menjadi Rp0 di awal periode berikutnya.",
      "Karena Penjualan, Retur Pembelian, dan Potongan Pembelian bersaldo normal Kredit, ketiganya di-Debit dengan akun lawan Kredit Ikhtisar Laba Rugi."
    ]
  },
  {
    "id": "k12-cur-243",
    "conceptKey": "g12:bab8:jurnal-penutup-saat-perusahaan-mengalami-rugi-bersih",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Jurnal Penutup Kondisi Rugi Bersih Perusahaan Dagang",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Akibat penurunan omzet, akun Ikhtisar Laba Rugi PD Harapan setelah penutupan seluruh pendapatan dan beban menunjukkan saldo DEBIT sebesar Rp15.000.000 (rugi bersih). Jurnal penutup yang benar untuk memindahkan saldo rugi bersih tersebut ke akun Modal adalah...",
    "options": [
      "Debit Modal Rp15.000.000 / Kredit Ikhtisar Laba Rugi Rp15.000.000",
      "Debit Ikhtisar Laba Rugi Rp15.000.000 / Kredit Modal Rp15.000.000",
      "Debit Rugi Usaha Rp15.000.000 / Kredit Kas Rp15.000.000",
      "Debit Modal Rp15.000.000 / Kredit Prive Rp15.000.000",
      "Debit Ikhtisar Laba Rugi Rp15.000.000 / Kredit Utang Usaha Rp15.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Rugi bersih = Ikhtisar L/R bersaldo Debit -> tutup dengan mengkredit Ikhtisar L/R dan mendebit Modal (mengurangi ekuitas).",
    "solution": [
      "Rugi bersih berarti beban melebihi pendapatan sehingga akun Ikhtisar Laba Rugi bersaldo Debit Rp15.000.000.",
      "Untuk menolkan Ikhtisar Laba Rugi sekaligus mengurangi ekuitas pemilik, jurnal penutupnya adalah Debit Modal Rp15.000.000 / Kredit Ikhtisar Laba Rugi Rp15.000.000."
    ]
  },
  {
    "id": "k12-cur-244",
    "conceptKey": "g12:bab8:jurnal-pembalik-tujuan-dan-empat-akun-layak-dibalik",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.07",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN Akuntansi - Identifikasi AJP yang Memerlukan Jurnal Pembalik",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada awal periode akuntansi baru (1 Januari), perusahaan dagang opsional menyusun Jurnal Pembalik (Reversing Entries) untuk menjaga konsistensi pencatatan rutin dan mencegah pencatatan ganda. Manakah jenis Ayat Jurnal Penyesuaian (AJP) 31 Desember berikut yang TIDAK perlu dibuatkan Jurnal Pembalik?",
    "options": [
      "Beban gaji yang masih harus dibayar (Debit Beban Gaji / Kredit Utang Gaji)",
      "Beban penyusutan peralatan (Debit Beban Penyusutan / Kredit Akumulasi Penyusutan) dan pemakaian perlengkapan yang dicatat sebagai aset",
      "Pendapatan bunga yang masih harus diterima (Debit Piutang Bunga / Kredit Pendapatan Bunga)",
      "Sewa dibayar di muka yang saat awal dicatat dengan pendekatan beban (Debit Sewa Dibayar di Muka / Kredit Beban Sewa)",
      "Pendapatan sewa diterima di muka yang saat awal dicatat dengan pendekatan pendapatan (Debit Pendapatan Sewa / Kredit Sewa Diterima di Muka)"
    ],
    "answerIndex": 1,
    "formulaHint": "4 AJP yang lazim dibalik: beban akrual (utang beban), pendapatan akrual (piutang pendapatan), beban dibayar di muka (pendekatan beban), pendapatan diterima di muka (pendekatan pendapatan). Penyusutan TIDAK dibalik.",
    "solution": [
      "Jurnal pembalik hanya digunakan pada AJP yang memunculkan akun riil baru (utang/piutang akrual atau deferal pendekatan beban/pendapatan) agar pencatatan kas periode berikutnya konsisten.",
      "Penyusutan aset tetap dan pemakaian perlengkapan (pendekatan aset) tidak pernah dibalik karena tidak menimbulkan transaksi kas lanjutan yang berisiko tercatat ganda."
    ]
  },
  {
    "id": "k12-cur-245",
    "conceptKey": "g12:bab8:kertas-kerja-dagang-ikhtisar-lr-tidak-diselisihkan",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 8: Perlakuan Ikhtisar L/R di Kertas Kerja Dagang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada Kertas Kerja Perusahaan Dagang pendekatan Ikhtisar Laba Rugi, akun Ikhtisar Laba Rugi di kolom AJP mencatat sisi Debit Rp22.000.000 (persediaan awal) dan sisi Kredit Rp27.000.000 (persediaan akhir). Cara pemindahan akun Ikhtisar Laba Rugi yang benar ke kolom NSD dan kolom Laba/Rugi adalah...",
    "options": [
      "Diselisihkan terlebih dahulu sehingga hanya dicatat Kredit Rp5.000.000 di NSD dan Neraca Kredit",
      "Dipindahkan seluruhnya ke kolom Neraca Debit Rp22.000.000 dan Kredit Rp27.000.000",
      "TIDAK diselisihkan, melainkan dipindahkan utuh kedua sisinya (Debit Rp22.000.000 dan Kredit Rp27.000.000) ke kolom NSD dan kolom Laba/Rugi agar informasi persediaan awal serta akhir tetap tampak jelas",
      "Hanya memindahkan persediaan akhir Rp27.000.000 ke kolom Laba/Rugi Debit",
      "Menghapus akun Ikhtisar Laba Rugi dari kolom NSD karena sudah muncul di baris Persediaan"
    ],
    "answerIndex": 2,
    "formulaHint": "Aturan khas Kertas Kerja Dagang pendekatan Ikhtisar L/R: angka Debit (persediaan awal) dan Kredit (persediaan akhir) pada baris Ikhtisar L/R dipindahkan UTUH (tidak diselisihkan) ke NSD dan Laba/Rugi.",
    "solution": [
      "Berbeda dari akun lain yang diselisihkan saldonya di NSD, baris Ikhtisar Laba Rugi dipindahkan secara utuh di sisi Debit (Rp22.000.000) dan sisi Kredit (Rp27.000.000) ke kolom NSD serta kolom Laba/Rugi.",
      "Hal ini memudahkan pembacaan persediaan awal dan persediaan akhir secara transparan saat menyusun Laporan Laba Rugi dan perhitungan HPP."
    ]
  },
  {
    "id": "k12-cur-246",
    "conceptKey": "g12:bab8:kertas-kerja-dagang-penempatan-retur-potongan-hpp",
    "grade": 12,
    "chapter": "Bab 8: Kertas Kerja, Jurnal Penutup & Penutupan Perusahaan Dagang",
    "subchapter_code": "12.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perbandingan Kertas Kerja Pendekatan Ikhtisar L/R vs Pendekatan HPP",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada Kertas Kerja Perusahaan Dagang yang menggunakan PENDEKATAN HPP, setelah seluruh AJP selesai disusun, bagaimanakah saldo akun Pembelian, Beban Angkut Pembelian, Retur Pembelian, dan Potongan Pembelian di kolom Neraca Saldo Disesuaikan (NSD) dibandingkan pendekatan Ikhtisar Laba Rugi?",
    "options": [
      "Keempat akun tersebut tetap bersaldo penuh di NSD dan dipindahkan ke kolom Neraca",
      "Akun HPP di NSD akan bersaldo nol karena seluruh nilainya dipindahkan ke kolom Persediaan",
      "Hanya Retur Pembelian yang dinolkan, sedangkan Pembelian tetap dipindahkan ke Laba/Rugi Debit",
      "Keempat akun tersebut menjadi BERSALDO NOL di kolom NSD karena seluruh nilainya sudah dipindahkan melalui AJP ke akun Harga Pokok Penjualan (HPP), sehingga hanya satu saldo bersih akun HPP yang masuk ke kolom Laba/Rugi Debit",
      "Laba bersih akhir yang dihasilkan pendekatan HPP pasti berbeda daripada pendekatan Ikhtisar Laba Rugi"
    ],
    "answerIndex": 3,
    "formulaHint": "Pendekatan HPP menyatukan PersAwal, Pembelian, Beban Angkut, Retur/Potongan Pembelian, dan PersAkhir ke 1 akun HPP di AJP -> akun-akun komponen menjadi Rp0 di NSD, dan hasil Laba Bersih tetap 100% sama.",
    "solution": [
      "Pada pendekatan HPP, ayat jurnal penyesuaian memindahkan seluruh komponen pembentuk HPP ke akun HPP sehingga akun Pembelian, Beban Angkut Pembelian, Retur Pembelian, dan Potongan Pembelian bersaldo Rp0 di kolom NSD.",
      "Di kolom Laba/Rugi sisi Debit cukup tampil satu angka saldo bersih akun HPP, dan hasil Laba Bersih akhirnya tetap identik dengan pendekatan Ikhtisar Laba Rugi."
    ]
  },
  {
    "id": "k12-cur-247",
    "conceptKey": "g12:bab9:pajak-digital-hitung-ppn-pmse-11-layanan-cloud",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: PPN Perdagangan Melalui Sistem Elektronik)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Sebuah startup kreatif Indonesia berlangganan layanan perangkat lunak desain dan penyimpanan cloud dari penyedia global di luar negeri yang telah ditunjuk pemerintah sebagai Pemungut PPN PMSE, dengan nilai tagihan dasar Rp4.500.000/bulan. Dengan tarif PPN 11%, berapakah PPN PMSE yang dipungut dan total pembayaran bulanan startup tersebut, serta apa tujuan kebijakan PPN PMSE?",
    "options": [
      "PPN PMSE Rp450.000 (total Rp4.950.000); bertujuan melarang masyarakat memakai layanan digital asing",
      "PPN PMSE Rp0 karena layanan digital luar negeri bebas pajak di Indonesia",
      "PPN PMSE Rp540.000 (total Rp5.040.000); dipungut langsung oleh pemerintah daerah setempat",
      "PPN PMSE Rp495.000 (total Rp4.995.000); hanya berlaku bagi perusahaan tambang berskala besar",
      "PPN PMSE Rp495.000 (total Rp4.995.000); bertujuan menciptakan kesetaraan perlakuan pajak (level playing field) antara pelaku usaha digital luar negeri dan pelaku usaha dalam negeri"
    ],
    "answerIndex": 4,
    "formulaHint": "PPN PMSE = 11% x Nilai Tagihan Dasar. Tujuan utama PMSE = menciptakan level playing field pajak antara produk digital domestik dan platform lintas negara.",
    "solution": [
      "Hitung PPN PMSE 11%: 11% x Rp4.500.000 = Rp495.000; total pembayaran = Rp4.500.000 + Rp495.000 = Rp4.995.000.",
      "Pemungutan PPN PMSE mewujudkan keadilan kompetisi (level playing field) antara penyedia produk digital luar negeri dan pelaku usaha lokal yang sama-sama melayani konsumen Indonesia."
    ]
  },
  {
    "id": "k12-cur-248",
    "conceptKey": "g12:bab9:keamanan-siber-phishing-otp-social-engineering-fintech",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Mitigasi Kejahatan Social Engineering & OTP Transaksi Digital",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang pemilik toko daring menerima pesan WhatsApp dari nomor tak dikenal yang mengaku petugas layanan bank, mengirimkan tautan file berekstensi .apk bertuliskan \"Undangan Perubahan Tarif Transfer\", dan meminta kode OTP 6 digit yang baru masuk ke SMS agar tarif tidak naik. Jenis ancaman keamanan digital tersebut dan tindakan perlindungan paling tepat adalah...",
    "options": [
      "Ancaman phishing dan rekayasa sosial (social engineering) pencurian kredensial; segera blokir nomor, jangan pernah mengklik tautan/file .apk maupun membagikan kode OTP kepada siapa pun (termasuk pihak yang mengaku bank), lalu verifikasi hanya lewat kanal call center resmi bank",
      "Layanan pembaruan sistem resmi perbankan; segera instal file .apk dan kirimkan kode OTP sebelum 60 detik",
      "Skema pemungutan PPN PMSE resmi pemerintah sehingga wajib diikuti oleh seluruh pemilik rekening",
      "Prosedur standar verifikasi OJK agar saldo dompet digital mendapat jaminan LPS tambahan",
      "Cukup bagikan kode OTP saja tanpa mengklik file .apk agar tarif transfer tidak berubah"
    ],
    "answerIndex": 0,
    "formulaHint": "Kode OTP, PIN, dan CVV bersifat RAHASIA MUTLAK; bank maupun OJK resmi tidak pernah meminta OTP atau mengirim file .apk melalui pesan pribadi.",
    "solution": [
      "Pengiriman file berbahaya (.apk) dan permintaan kode OTP dengan tekanan rasa takut/urgensi merupakan modus social engineering (phishing) untuk mengambil alih mobile banking.",
      "Perlindungan paling efektif adalah tidak mengklik tautan/file mencurigakan, menjaga kerahasiaan mutlak kode OTP/PIN, dan selalu mengonfirmasi informasi melalui kanal resmi bank."
    ]
  },
  {
    "id": "k12-cur-249",
    "conceptKey": "g12:bab9:perlindungan-konsumen-e-commerce-escrow-dan-sengketa",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Perlindungan Konsumen Transaksi Digital)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Mengapa transaksi di lokapasar (marketplace) yang memakai rekening bersama (escrow) memberikan tingkat perlindungan konsumen jauh lebih baik dibandingkan transfer langsung ke rekening pribadi penjual tak dikenal, dan bagaimana mekanisme penyelesaiannya jika barang yang tiba tidak sesuai pesanan?",
    "options": [
      "Karena rekening bersama menghapus seluruh biaya ongkos kirim dan pajak PPN transaksi",
      "Karena dana pembeli ditahan sementara oleh platform hingga barang diterima sesuai deskripsi; bila terjadi ketidaksesuaian, pembeli dapat mengajukan komplain disertai bukti video unboxing agar dana ditahan dan dikembalikan (refund) lewat mediasi platform",
      "Karena penjual langsung menerima 100% uang tunai sebelum barang dikemas atau dikirim oleh kurir",
      "Karena pembeli tidak perlu memeriksa spesifikasi barang maupun syarat garansi sama sekali",
      "Karena platform secara otomatis menanggung ganti rugi walaupun transaksi dilakukan di luar aplikasi lewat transfer pribadi"
    ],
    "answerIndex": 1,
    "formulaHint": "Rekening bersama (escrow) meminimalkan risiko asimetri informasi & penipuan e-commerce dengan menahan dana sampai serah terima sesuai pesanan terkonfirmasi.",
    "solution": [
      "Sistem escrow (rekening bersama) bertindak sebagai pihak ketiga netral yang menahan pembayaran pembeli hingga pesanan terverifikasi diterima dalam kondisi sesuai.",
      "Jika barang cacat atau palsu, bukti transaksi dan video unboxing di dalam platform memungkinkan dana dikembalikan ke pembeli sebelum diteruskan ke penjual."
    ]
  },
  {
    "id": "k12-cur-250",
    "conceptKey": "g12:bab9:rasio-likuiditas-hitung-current-ratio-dan-quick-ratio",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XII Kemendikbudristek (Bab 9: Rasio Likuiditas UMKM)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Neraca UMKM Olahan Kopi mencatat Aset Lancar Rp180.000.000 (di dalamnya terdapat Persediaan Barang Dagang Rp60.000.000) serta Liabilitas Lancar Rp90.000.000. Berapakah Rasio Lancar (Current Ratio) dan Rasio Cepat (Quick Ratio) UMKM tersebut, serta bagaimana interpretasi kondisi likuiditasnya?",
    "media": {
      "type": "table",
      "title": "Ringkasan Pos Likuiditas UMKM Olahan Kopi",
      "caption": "Quick Ratio mengeluarkan persediaan karena paling lambat dikonversi menjadi kas.",
      "headers": [
        "Komponen Neraca",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Total Aset Lancar",
          "Rp180.000.000"
        ],
        [
          "Persediaan Barang Dagang",
          "Rp60.000.000"
        ],
        [
          "Total Liabilitas Lancar",
          "Rp90.000.000"
        ]
      ]
    },
    "options": [
      "Current Ratio = 1,33 kali dan Quick Ratio = 2,00 kali; likuiditas lemah",
      "Current Ratio = 2,00 kali dan Quick Ratio = 0,67 kali; usaha tidak mampu membayar utang jangka pendek",
      "Current Ratio = 2,00 kali (200%) dan Quick Ratio = 1,33 kali (133%); likuiditas sehat karena setiap Rp1 utang lancar dijamin Rp2 aset lancar dan Rp1,33 aset sangat likuid di luar persediaan",
      "Current Ratio = 3,00 kali dan Quick Ratio = 2,00 kali; persediaan dijumlahkan dua kali",
      "Current Ratio = 0,50 kali dan Quick Ratio = 0,75 kali; kewajiban lancar melebihi aset lancar"
    ],
    "answerIndex": 2,
    "formulaHint": "Current Ratio = Aset Lancar / Liabilitas Lancar; Quick Ratio = (Aset Lancar - Persediaan) / Liabilitas Lancar.",
    "solution": [
      "Current Ratio = Rp180.000.000 / Rp90.000.000 = 2,00 kali (200%).",
      "Quick Ratio = (Rp180.000.000 - Rp60.000.000) / Rp90.000.000 = Rp120.000.000 / Rp90.000.000 = 1,33 kali (133%).",
      "Nilai Current Ratio 2x dan Quick Ratio > 1x menunjukkan kemampuan sangat baik dalam memenuhi kewajiban jangka pendek tanpa bergantung pada penjualan persediaan terburu-buru."
    ]
  },
  {
    "id": "k12-cur-251",
    "conceptKey": "g12:bab9:rasio-solvabilitas-der-dan-profitabilitas-npm-roa",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip TKA & Mandiri PTN / OSN Akuntansi - Analisis Rasio DER, NPM & ROA",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Laporan keuangan tahunan UMKM Fesyen Lokal menunjukkan: Total Liabilitas Rp120.000.000, Total Ekuitas Rp200.000.000 (Total Aset Rp320.000.000), Penjualan Bersih Rp400.000.000, dan Laba Bersih Rp48.000.000. Nilai Debt to Equity Ratio (DER), Net Profit Margin (NPM), dan Return on Assets (ROA) secara berurutan adalah...",
    "options": [
      "DER = 37,5%; NPM = 15%; ROA = 12%",
      "DER = 60%; NPM = 24%; ROA = 15%",
      "DER = 166,7%; NPM = 12%; ROA = 24%",
      "DER = 60% (0,6x); NPM = 12%; ROA = 15%",
      "DER = 60%; NPM = 15%; ROA = 12%"
    ],
    "answerIndex": 3,
    "formulaHint": "DER = (Total Utang / Ekuitas) x 100%; NPM = (Laba Bersih / Penjualan Bersih) x 100%; ROA = (Laba Bersih / Total Aset) x 100%.",
    "solution": [
      "DER = (Rp120.000.000 / Rp200.000.000) x 100% = 60% (0,6 kali; struktur modal konservatif karena modal sendiri lebih besar daripada utang).",
      "NPM = (Rp48.000.000 / Rp400.000.000) x 100% = 12% (setiap Rp100 penjualan menghasilkan Rp12 laba bersih).",
      "ROA = (Rp48.000.000 / Rp320.000.000) x 100% = 15% (efisiensi pemanfaatan total aset menghasilkan laba)."
    ]
  },
  {
    "id": "k12-cur-252",
    "conceptKey": "g12:bab9:evaluasi-profitabilitas-tinggi-vs-risiko-likuiditas-umkm",
    "grade": 12,
    "chapter": "Bab 9: Ekonomi Digital, Rasio Keuangan & Pajak PMSE",
    "subchapter_code": "12.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Diagnosis Konflik Laba Tinggi vs Arus Kas Ketat UMKM",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Hasil analisis rasio sebuah UMKM distributor bahan kue menunjukkan Net Profit Margin (NPM) sangat baik sebesar 18%, tetapi Current Ratio turun tajam ke 0,75 kali dan saldo kas hampir habis akibat sebagian besar penjualan dilakukan secara kredit jangka panjang (piutang menumpuk) serta stok barang menumpuk di gudang. Diagnosis dan langkah manajerial paling prioritas adalah...",
    "options": [
      "Kondisi usaha 100% aman tanpa risiko gagal bayar selama NPM tetap di atas 15%",
      "Perusahaan harus terus memperpanjang tempo kredit pelanggan hingga 120 hari agar omzet makin besar",
      "Meminjam utang jangka pendek berbunga tinggi lagi untuk membeli tambahan stok persediaan baru",
      "Menutup usaha secara permanen karena UMKM yang berlaba tidak mungkin memperbaiki likuiditasnya",
      "Usaha menghadapi risiko krisis likuiditas meskipun profitabel (illiquid but profitable); manajemen wajib mempercepat penagihan piutang (diskon pelunasan tunai), menekan penumpukan persediaan lambat terjual, dan menata ulang jatuh tempo utang jangka pendek"
    ],
    "answerIndex": 4,
    "formulaHint": "Profitabilitas (NPM) mengukur laba akrual, bukan kas tunai; Current Ratio < 1 menunjukkan risiko gagal bayar kewajiban jangka pendek meski perusahaan mencetak laba.",
    "solution": [
      "Perusahaan bisa tampak sangat menguntungkan secara akrual (NPM 18%) tetapi kesulitan membayar gaji dan pemasok (Current Ratio 0,75x) apabila kasnya terikat di piutang macet dan persediaan berlebih.",
      "Solusi prioritas adalah memperbaiki siklus konversi kas: percepat penagihan piutang, kurangi stok mati (dead stock), dan negosiasi ulang termin pembayaran utang lancar."
    ]
  }
];

export default CURATED_BANK_KELAS12;
