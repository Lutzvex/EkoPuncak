// Bank Soal Terkurasi Kelas 10 (242 Soal Unik)
export const CURATED_BANK_KELAS10 = [
  {
    "id": "k10-cur-01",
    "conceptKey": "g10:bab1:biaya-peluang-manfaat-bersih-kerja",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Kelangkaan & Biaya Peluang)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Raka baru lulus SMA dan menerima tiga tawaran pekerjaan paruh waktu sambil berkuliah. Rincian penghasilan kotor dan biaya operasional bulanan setiap tawaran disajikan pada tabel berikut. Jika Raka memilih menjadi Tutor Les Privat karena jadwalnya paling fleksibel, berapakah biaya peluang (opportunity cost) yang dikorbankan Raka per bulan?",
    "media": {
      "type": "table",
      "title": "Perbandingan Alternatif Pekerjaan Paruh Waktu Raka",
      "caption": "Seluruh angka dalam Rupiah per bulan.",
      "headers": [
        "Alternatif Pekerjaan",
        "Gaji Kotor",
        "Biaya Transport & Kuota",
        "Manfaat Bersih"
      ],
      "rows": [
        [
          "Barista Kedai Kopi",
          "Rp2.400.000",
          "Rp300.000",
          "Rp2.100.000"
        ],
        [
          "Asisten Admin Toko Daring",
          "Rp2.750.000",
          "Rp250.000",
          "Rp2.500.000"
        ],
        [
          "Tutor Les Privat SMP",
          "Rp2.200.000",
          "Rp100.000",
          "Rp2.100.000"
        ]
      ]
    },
    "options": [
      "Rp2.500.000 karena merupakan manfaat bersih tertinggi dari alternatif yang tidak dipilih",
      "Rp2.100.000 karena setara dengan manfaat bersih menjadi barista",
      "Rp2.750.000 karena diambil dari gaji kotor tertinggi tanpa dikurangi biaya operasional",
      "Rp4.600.000 karena merupakan penjumlahan manfaat bersih barista dan asisten admin",
      "Rp5.150.000 karena merupakan total gaji kotor dua pekerjaan yang dilepaskan"
    ],
    "answerIndex": 0,
    "formulaHint": "Biaya Peluang = Nilai manfaat bersih tertinggi dari SATU alternatif terbaik yang dikorbankan (bukan total semua pilihan yang ditinggalkan).",
    "solution": [
      "Identifikasi pilihan yang diambil Raka: Tutor Les Privat SMP (manfaat bersih Rp2.100.000/bulan).",
      "Bandingkan alternatif yang ditinggalkan: Barista (manfaat bersih Rp2.100.000) dan Asisten Admin Toko Daring (manfaat bersih Rp2.500.000).",
      "Sesuai konsep ekonomi, biaya peluang hanya menghitung nilai terbaik yang dikorbankan, yakni Asisten Admin Toko Daring sebesar Rp2.500.000/bulan."
    ]
  },
  {
    "id": "k10-cur-02",
    "conceptKey": "g10:bab1:kurva-batas-kemungkinan-produksi-ppc",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Analisis Kurva PPC (Kemendikbud)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik berikut menunjukkan Kurva Batas Kemungkinan Produksi (Production Possibility Curve / PPC) suatu wilayah yang mengalokasikan seluruh sumber dayanya secara penuh untuk memproduksi Pangan (ribu ton) dan Tekstil (ribu bal). Apabila wilayah tersebut menggeser kombinasi produksi dari titik C (40 ribu ton pangan; 72 ribu bal tekstil) ke titik D (60 ribu ton pangan; 45 ribu bal tekstil), analisis yang paling tepat adalah...",
    "media": {
      "type": "chart_line",
      "title": "Kurva Batas Kemungkinan Produksi (PPC) Pangan vs Tekstil",
      "caption": "Sumbu horizontal: Pangan (ribu ton); titik A(0;100), B(20;90), C(40;72), D(60;45), E(80;0).",
      "data": {
        "labels": [
          "0",
          "20",
          "40",
          "60",
          "80"
        ],
        "values": [
          100,
          90,
          72,
          45,
          0
        ],
        "unit": " rb",
        "yLabel": "Tekstil (rb bal)"
      }
    },
    "options": [
      "Menambah 20 ribu ton pangan membutuhkan biaya peluang sebesar 27 ribu bal tekstil dengan sifat biaya peluang meningkat",
      "Menambah 20 ribu ton pangan hanya mengorbankan 18 ribu bal tekstil karena biaya peluang bersifat konstan",
      "Kombinasi produksi (40 ribu ton pangan; 50 ribu bal tekstil) tidak dapat dicapai oleh sumber daya yang ada",
      "Pergeseran dari titik C ke titik D menunjukkan terjadinya penurunan efisiensi penggunaan faktor produksi",
      "Kombinasi produksi (60 ribu ton pangan; 60 ribu bal tekstil) menggambarkan adanya pengangguran tenaga kerja"
    ],
    "answerIndex": 0,
    "formulaHint": "Biaya peluang perpindahan C ke D = Penurunan Tekstil ÷ Kenaikan Pangan; kurva cekung ke titik asal menunjukkan Increasing Opportunity Cost.",
    "solution": [
      "Hitung pengorbanan tekstil dari C ke D: 72 ribu bal - 45 ribu bal = 27 ribu bal untuk tambahan 60 - 40 = 20 ribu ton pangan (rata-rata 1,35 ribu bal per ribu ton).",
      "Bandingkan dengan interval sebelumnya: A ke B mengorbankan 10 ribu bal (0,5/ton), B ke C mengorbankan 18 ribu bal (0,9/ton), dan C ke D 27 ribu bal (1,35/ton) — terbukti biaya peluang semakin meningkat (increasing opportunity cost).",
      "Titik (40;50) berada di dalam kurva (inefisien/menganggur), sedangkan (60;60) di luar kurva (belum dapat dicapai dengan teknologi saat ini)."
    ]
  },
  {
    "id": "k10-cur-03",
    "conceptKey": "g10:bab1:skala-prioritas-kebutuhan-pelajar",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Literasi Keuangan Pelajar",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Nadia adalah pelajar kelas X yang memperoleh uang saku bulanan Rp600.000. Ia mencatat lima rencana pengeluaran bulanan pada tabel di bawah ini. Berdasarkan prinsip skala prioritas dan pengelolaan keuangan sehat, kombinasi pos yang WAJIB didahulukan agar uang saku Nadia cukup sekaligus masih menyisakan dana darurat adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Rencana Pengeluaran Bulanan Nadia",
      "caption": "Total uang saku tersedia: Rp600.000/bulan.",
      "headers": [
        "No",
        "Pos Pengeluaran",
        "Nominal",
        "Kategori Kebutuhan"
      ],
      "rows": [
        [
          "1",
          "Transportasi & bekal sekolah",
          "Rp320.000",
          "Primer (Mendesak)"
        ],
        [
          "2",
          "Buku latihan & alat tulis",
          "Rp110.000",
          "Primer Pendidikan"
        ],
        [
          "3",
          "Kuota internet tugas sekolah",
          "Rp70.000",
          "Penunjang Belajar"
        ],
        [
          "4",
          "Top-up gim & skin terbatas",
          "Rp180.000",
          "Keinginan (Tersier)"
        ],
        [
          "5",
          "Sepatu edisi kolektor",
          "Rp350.000",
          "Keinginan (Tersier)"
        ]
      ]
    },
    "options": [
      "Pos 1, 2, dan 3 (total Rp500.000) sehingga tersisa Rp100.000 untuk tabungan dana darurat",
      "Pos 1, 2, dan 4 (total Rp610.000) dengan meminjam Rp10.000 dari teman sebangku",
      "Pos 1, 3, dan 4 (total Rp570.000) lalu menunda pembelian buku latihan semester ini",
      "Pos 2, 3, dan 5 (total Rp530.000) dengan memangkas uang makan dan transportasi sekolah",
      "Pos 1 dan 5 (total Rp670.000) menggunakan layanan cicilan daring tanpa bunga"
    ],
    "answerIndex": 0,
    "formulaHint": "Skala Prioritas mengurutkan kebutuhan dari yang paling penting & mendesak (primer) sebelum memenuhi keinginan (tersier).",
    "solution": [
      "Jumlahkan kebutuhan primer dan penunjang belajar wajib (Pos 1 + Pos 2 + Pos 3): Rp320.000 + Rp110.000 + Rp70.000 = Rp500.000.",
      "Sisa uang saku: Rp600.000 - Rp500.000 = Rp100.000 yang sangat ideal disimpan sebagai tabungan atau dana darurat.",
      "Pos 4 dan Pos 5 merupakan keinginan yang dapat ditunda sampai tabungan khusus terkumpul tanpa mengganggu kebutuhan pokok atau berutang."
    ]
  },
  {
    "id": "k10-cur-04",
    "conceptKey": "g10:bab1:ekonomi-positif-normatif-mikro-makro",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip SIMAK UI / UTBK — Pembagian Ilmu Ekonomi",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan apakah setiap pernyataan mengenai klasifikasi ilmu ekonomi (positif, normatif, mikro, dan makro) berikut Benar atau Salah!",
    "statements": [
      {
        "text": "Pernyataan \"Kenaikan tarif cukai rokok sebesar 10% menurunkan volume penjualan rokok legal\" termasuk kajian ekonomi positif karena dapat diuji secara empiris.",
        "answer": true,
        "explanation": "Ekonomi positif menjelaskan hubungan sebab-akibat berbasis fakta dan data tanpa pertimbangan nilai."
      },
      {
        "text": "Pernyataan \"Pemerintah seharusnya menaikkan anggaran bantuan sosial agar keadilan tercapai\" termasuk ekonomi deskriptif.",
        "answer": false,
        "explanation": "Kata \"seharusnya\" mencerminkan pertimbangan nilai (value judgment), sehingga termasuk ekonomi normatif, bukan deskriptif."
      },
      {
        "text": "Analisis penentuan harga keseimbangan daging ayam di pasar tradisional dan struktur biaya sebuah pabrik sepatu merupakan ruang lingkup ekonomi mikro.",
        "answer": true,
        "explanation": "Ekonomi mikro membahas perilaku unit individu (konsumen, perusahaan, dan pasar satu komoditas)."
      },
      {
        "text": "Kajian tentang laju inflasi nasional, tingkat pengangguran terbuka, dan pertumbuhan PDB masuk ke dalam ruang lingkup ekonomi mikro.",
        "answer": false,
        "explanation": "Inflasi, pengangguran nasional, dan PDB adalah variabel agregat dalam ruang lingkup ekonomi makro."
      }
    ],
    "formulaHint": "Positif = fakta \"apa adanya\" (dapat diuji); Normatif = opini/saran \"apa yang seharusnya\"; Mikro = unit individu; Makro = agregat nasional.",
    "solution": [
      "(1) Benar — Pernyataan kausal berbasis data yang bisa dibuktikan benar/salah secara statistik adalah ekonomi positif.",
      "(2) Salah — Pernyataan berisi anjuran moral (\"seharusnya\") merupakan ekonomi normatif, bukan ekonomi deskriptif.",
      "(3) Benar — Pembentukan harga satu pasar komoditas dan perilaku biaya perusahaan adalah inti ekonomi mikro.",
      "(4) Salah — Inflasi nasional, pengangguran, dan pertumbuhan PDB merupakan indikator agregat ekonomi makro."
    ]
  },
  {
    "id": "k10-cur-05",
    "conceptKey": "g10:bab1:literasi-keuangan-aturan-50-30-20",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Anggaran Pribadi 50-30-20",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dimas memperoleh pendapatan Rp3.000.000/bulan dari kerja magang desain grafis. Grafik batang berikut menampilkan realisasi pembagian anggarannya bulan lalu (dalam persen). Jika Dimas ingin menerapkan standar literasi keuangan sehat 50% Kebutuhan Pokok, 30% Keinginan, dan 20% Tabungan/Dana Darurat, langkah koreksi paling tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Realisasi Alokasi Pendapatan Bulanan Dimas (%)",
      "caption": "Total pendapatan bersih: Rp3.000.000/bulan.",
      "data": {
        "labels": [
          "Kebutuhan",
          "Gaya Hidup",
          "Tabungan"
        ],
        "values": [
          50,
          42,
          8
        ],
        "unit": "%"
      }
    },
    "options": [
      "Mempertahankan komposisi saat ini karena pos kebutuhan pokok sudah tepat di angka 50%",
      "Memangkas pengeluaran kebutuhan pokok sebesar Rp360.000/bulan untuk menambah dana darurat",
      "Menambah pengeluaran gaya hidup sebesar Rp240.000/bulan agar konsumsi lebih seimbang",
      "Memindahkan Rp600.000 dari pos kebutuhan pokok ke pos tabungan agar mencapai 28%",
      "Memangkas pengeluaran gaya hidup sebesar Rp360.000/bulan dan mengalihkannya ke pos tabungan"
    ],
    "answerIndex": 4,
    "formulaHint": "Target Tabungan = 20% × Pendapatan; Realisasi Tabungan = 8% × Pendapatan; Selisih = 12% × Pendapatan.",
    "solution": [
      "Hitung target tabungan 20%: 20% × Rp3.000.000 = Rp600.000/bulan.",
      "Hitung realisasi tabungan saat ini (8%): 8% × Rp3.000.000 = Rp240.000/bulan, sehingga masih kurang Rp360.000 (12%).",
      "Pos kebutuhan sudah pas di 50% (Rp1.500.000), sementara gaya hidup kelebihan 12% (42% dibanding batas 30% = Rp360.000). Maka Rp360.000 harus dipangkas dari gaya hidup dan dialihkan ke tabungan."
    ]
  },
  {
    "id": "k10-cur-06",
    "conceptKey": "g10:bab1:kelangkaan-energi-tradeoff-prinsip-rasional",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Kelangkaan & Pilihan Rasional",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Krisis pasokan bahan bakar fosil mendorong banyak negara mempercepat transisi menuju panel surya meskipun biaya investasi awalnya tinggi. Evaluasilah kebenaran pernyataan ekonomi berikut!",
    "statements": [
      {
        "text": "Prinsip ekonomi rasional berarti memperoleh hasil sebesar-besarnya tanpa mengeluarkan biaya apa pun sama sekali.",
        "answer": false,
        "explanation": "Dalam ilmu ekonomi tidak ada output tanpa pengorbanan; prinsip ekonomi adalah mencapai hasil maksimal dengan pengorbanan tertentu, atau hasil tertentu dengan pengorbanan minimal."
      },
      {
        "text": "Kelangkaan ekonomi tetap ada di negara maju karena sumber daya produktif selalu terbatas dibandingkan keinginan manusia yang terus berkembang.",
        "answer": true,
        "explanation": "Kelangkaan (scarcity) bersifat universal dan dialami seluruh negara, baik negara berkembang maupun negara maju."
      },
      {
        "text": "Jika pemerintah menaikkan anggaran subsidi energi secara besar-besaran pada APBN terbatas, maka tidak akan muncul trade-off maupun biaya peluang terhadap pos belanja pendidikan atau infrastruktur.",
        "answer": false,
        "explanation": "Pada anggaran yang terbatas (kelangkaan fiskal), penambahan satu pos pengeluaran selalu menimbulkan trade-off dan biaya peluang bagi pos belanja lainnya."
      },
      {
        "text": "Barang bebas (free goods) seperti udara bersih di pegunungan dapat berubah menjadi barang ekonomi ketika pencemaran berat membuat masyarakat harus membeli alat pemurni udara.",
        "answer": true,
        "explanation": "Status barang ekonomi bergantung pada kelangkaan dan pengorbanan yang dibutuhkan untuk memperolehnya."
      }
    ],
    "formulaHint": "Kelangkaan bersifat universal; Trade-off menuntut pengorbanan alternatif; Prinsip ekonomi mengoptimalkan rasio manfaat terhadap pengorbanan.",
    "solution": [
      "(1) Salah — Dalam ilmu ekonomi tidak ada output tanpa pengorbanan; prinsip ekonomi adalah mencapai hasil maksimal dengan pengorbanan tertentu, atau hasil tertentu dengan pengorbanan minimal.",
      "(2) Benar — Kelangkaan (scarcity) bersifat universal dan dialami seluruh negara, baik negara berkembang maupun negara maju.",
      "(3) Salah — Pada anggaran yang terbatas (kelangkaan fiskal), penambahan satu pos pengeluaran selalu menimbulkan trade-off dan biaya peluang bagi pos belanja lainnya.",
      "(4) Benar — Status barang ekonomi bergantung pada kelangkaan dan pengorbanan yang dibutuhkan untuk memperolehnya."
    ]
  },
  {
    "id": "k10-cur-07",
    "conceptKey": "g10:bab2:masalah-pokok-ekonomi-modern-umkm",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Masalah Pokok Ekonomi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Sebuah sentra UMKM kerajinan bambu di Tasikmalaya sedang merancang strategi produksi baru dan mencatat empat keputusan utama pada tabel berikut. Pasangan keputusan yang tepat menggambarkan masalah pokok ekonomi modern \"How (Bagaimana cara memproduksi)\" dan \"For Whom (Untuk siapa barang diproduksi)\" secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Keputusan Strategis Sentra UMKM Kerajinan Bambu",
      "caption": "Pemetaan keputusan produksi ke dalam masalah pokok ekonomi modern.",
      "headers": [
        "Kode",
        "Keputusan Manajemen UMKM"
      ],
      "rows": [
        [
          "K1",
          "Memutuskan memproduksi lampu hias dan tas anyaman ramah lingkungan"
        ],
        [
          "K2",
          "Mengombinasikan mesin pemotong bambu presisi dengan perajin anyaman lokal"
        ],
        [
          "K3",
          "Menentukan segmen pembeli utama yakni hotel butik di Bali dan ekspor ke Jepang"
        ],
        [
          "K4",
          "Menetapkan jumlah produksi awal sebanyak 800 unit per bulan"
        ]
      ]
    },
    "options": [
      "K1 dan K2",
      "K2 dan K3",
      "K2 dan K4",
      "K3 dan K1",
      "K4 dan K3"
    ],
    "answerIndex": 1,
    "formulaHint": "What = jenis & jumlah barang; How = teknik/metode & kombinasi faktor produksi; For Whom = sasaran pasar/distribusi konsumen.",
    "solution": [
      "K1 (jenis produk) dan K4 (kuantitas 800 unit) termasuk masalah \"What (Barang apa dan berapa banyak yang diproduksi)\".",
      "K2 membahas metode/teknik produksi (kombinasi mesin dan perajin), sehingga tepat menjawab masalah \"How\".",
      "K3 menentukan target segmen konsumen (hotel butik Bali & pasar Jepang), sehingga tepat menjawab masalah \"For Whom\"."
    ]
  },
  {
    "id": "k10-cur-08",
    "conceptKey": "g10:bab2:perbandingan-empat-sistem-ekonomi",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Perbandingan Sistem Ekonomi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan matriks perbandingan empat karakteristik sistem ekonomi pada tabel di bawah ini. Negara yang menerapkan Sistem Ekonomi Campuran (Mixed Economy) ditunjukkan oleh kolom...",
    "media": {
      "type": "table",
      "title": "Matriks Karakteristik Empat Sistem Ekonomi",
      "caption": "Perbandingan kepemilikan sumber daya, mekanisme harga, dan peran pemerintah.",
      "headers": [
        "Aspek",
        "Sistem P",
        "Sistem Q",
        "Sistem R",
        "Sistem S"
      ],
      "rows": [
        [
          "Kepemilikan Aset",
          "Adat / komunal",
          "100% Negara",
          "100% Swasta",
          "Swasta & Negara"
        ],
        [
          "Penentu Harga",
          "Barter / kebiasaan",
          "Perencana pusat",
          "Mekanisme pasar murni",
          "Pasar dengan regulasi"
        ],
        [
          "Cabang Vital",
          "Subsisten keluarga",
          "Dikuasai negara",
          "Diserahkan ke korporasi",
          "Dikelola/diawasi negara"
        ],
        [
          "Kebebasan Usaha",
          "Sangat rendah",
          "Tidak ada swasta",
          "Bebas tanpa batas",
          "Bebas dalam koridor hukum"
        ]
      ]
    },
    "options": [
      "Sistem P karena mengandalkan kesepakatan sosial dan tradisi lokal",
      "Sistem Q karena seluruh kegiatan produksi dikendalikan agar merata",
      "Sistem R karena mengoptimalkan mekanisme pasar bebas tanpa campur tangan",
      "Sistem S karena memadukan inisiatif swasta, mekanisme pasar, serta regulasi negara pada cabang vital",
      "Sistem Q dan R secara bersamaan tanpa pemisahan peran publik"
    ],
    "answerIndex": 3,
    "formulaHint": "Sistem Campuran = kepemilikan swasta & negara berdampingan, harga terbentuk di pasar namun negara mengintervensi untuk mencegah monopoli & melindungi hajat hidup orang banyak.",
    "solution": [
      "Sistem P adalah Sistem Ekonomi Tradisional (barter/adat/subsisten).",
      "Sistem Q adalah Sistem Ekonomi Komando/Terpusat (aset 100% milik negara, harga ditetapkan perencana pusat).",
      "Sistem R adalah Sistem Ekonomi Pasar Murni/Liberal (swasta penuh, tanpa intervensi negara).",
      "Sistem S adalah Sistem Ekonomi Campuran yang menggabungkan kreativitas swasta dan mekanisme pasar dengan peran aktif negara sebagai regulator serta pengelola sektor vital."
    ]
  },
  {
    "id": "k10-cur-09",
    "conceptKey": "g10:bab2:alur-sistem-ekonomi-pancasila-pasal-33",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Implementasi Ekonomi Pancasila",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menggambarkan kerangka kerja Sistem Ekonomi Pancasila berdasarkan amanat Pasal 33 UUD NRI Tahun 1945. Penerapan nyata yang paling sesuai dengan peran ketiga pilar pelaku ekonomi pada alur tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Tata Kelola Sistem Ekonomi Pancasila",
      "caption": "Sinergi negara, koperasi, dan swasta untuk sebesar-besarnya kemakmuran rakyat.",
      "data": {
        "steps": [
          "Amanat Pasal 33",
          "BUMN Kelola Vital",
          "Swasta & Koperasi",
          "Makmur Merata"
        ]
      }
    },
    "options": [
      "Menyerahkan pengelolaan penuh air bersih dan jaringan transmisi listrik kepada monopoli swasta asing",
      "Melarang seluruh usaha swasta dan memusatkan distribusi seluruh barang konsumsi di kementerian",
      "Negara mengelola listrik dan air melalui BUMN/BUMD, sementara swasta dan koperasi bersaing sehat di sektor non-vital dengan pengawasan KPPU",
      "Menghapus seluruh koperasi simpan pinjam karena dianggap kalah efisien dari korporasi raksasa",
      "Membebaskan kartel pangan menentukan harga pasar agar keuntungan produsen mencapai titik tertinggi"
    ],
    "answerIndex": 2,
    "formulaHint": "Pasal 33 UUD 1945: perekonomian disusun atas asas kekeluargaan, cabang produksi vital dikuasai negara, serta menolak monopoli merugikan (free fight liberalism & etatisme).",
    "solution": [
      "Sistem Ekonomi Pancasila menghindari ekstrem etatisme (monopoli total negara) maupun free fight liberalism (persaingan bebas tanpa batas).",
      "Sektor yang menguasai hajat hidup orang banyak (listrik, air, transportasi strategis) dikelola atau dikendalikan negara melalui BUMN/BUMD.",
      "Sektor lainnya terbuka bagi swasta dan koperasi secara adil di bawah pengawasan hukum persaingan usaha (KPPU)."
    ]
  },
  {
    "id": "k10-cur-10",
    "conceptKey": "g10:bab2:kegagalan-pasar-vs-inefisiensi-komando",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Kelemahan Sistem Pasar vs Komando",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Evaluasilah kelebihan serta kelemahan struktural Sistem Ekonomi Pasar Murni dibandingkan Sistem Ekonomi Komando pada tabel pernyataan berikut!",
    "statements": [
      {
        "text": "Sistem ekonomi pasar murni selalu menjamin pemerataan distribusi pendapatan sehingga ketimpangan kaya dan miskin pasti menghilang.",
        "answer": false,
        "explanation": "Sebaliknya, sistem pasar murni cenderung memperlebar ketimpangan karena pemilik modal besar memperoleh imbal hasil jauh lebih tinggi."
      },
      {
        "text": "Pada sistem ekonomi pasar murni tanpa regulasi, polusi industri sering tidak tercakup dalam harga pasar sehingga menimbulkan kegagalan pasar berupa eksternalitas negatif.",
        "answer": true,
        "explanation": "Biaya sosial polusi tidak otomatis dibayar produsen tanpa regulasi/pajak lingkungan dari pemerintah."
      },
      {
        "text": "Salah satu kelemahan utama sistem ekonomi komando adalah lambannya inovasi dan sering munculnya kekurangan/kelebihan stok karena hilangnya sinyal harga pasar.",
        "answer": true,
        "explanation": "Tanpa mekanisme harga yang fleksibel dan insentif laba, perencana pusat sulit membaca preferensi jutaan konsumen secara akurat."
      },
      {
        "text": "Penyediaan barang publik murni seperti pertahanan nasional dan mercusuar selalu diminati penuh oleh perusahaan swasta karena sifatnya excludable sehingga penikmat gratis mudah dicegah.",
        "answer": false,
        "explanation": "Barang publik murni bersifat non-excludable dan non-rivalrous sehingga sulit memungut bayaran dari free-rider; akibatnya swasta enggan menyediakannya secara optimal."
      }
    ],
    "formulaHint": "Kegagalan Pasar: eksternalitas, barang publik, monopoli, ketimpangan. Kelemahan Komando: krisis informasi harga & rendahnya insentif inovasi.",
    "solution": [
      "(1) Salah — Sebaliknya, sistem pasar murni cenderung memperlebar ketimpangan karena pemilik modal besar memperoleh imbal hasil jauh lebih tinggi.",
      "(2) Benar — Biaya sosial polusi tidak otomatis dibayar produsen tanpa regulasi/pajak lingkungan dari pemerintah.",
      "(3) Benar — Tanpa mekanisme harga yang fleksibel dan insentif laba, perencana pusat sulit membaca preferensi jutaan konsumen secara akurat.",
      "(4) Salah — Barang publik murni bersifat non-excludable dan non-rivalrous sehingga sulit memungut bayaran dari free-rider; akibatnya swasta enggan menyediakannya secara optimal."
    ]
  },
  {
    "id": "k10-cur-11",
    "conceptKey": "g10:bab2:pilihan-teknik-padat-karya-vs-padat-modal",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Metode Produksi Industri Garmen",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Sebuah pabrik garmen di Jawa Tengah yang berada di daerah berpenduduk padat dengan upah regional relatif kompetitif sedang mempertimbangkan pilihan antara lini jahit padat karya (labor-intensive) dan lini otomatisasi penuh padat modal (capital-intensive). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Pemilihan antara teknik produksi padat karya atau padat modal termasuk penyelesaian masalah pokok ekonomi modern \"How (Bagaimana cara memproduksi)\".",
        "answer": true,
        "explanation": "Pertanyaan \"How\" berkaitan dengan pemilihan teknologi dan kombinasi input tenaga kerja vs mesin."
      },
      {
        "text": "Di wilayah dengan angkatan kerja melimpah dan modal mesin impor sangat mahal, metode padat modal selalu menekan biaya investasi awal jauh lebih rendah daripada metode padat karya.",
        "answer": false,
        "explanation": "Saat tenaga kerja melimpah dan mesin impor mahal, justru metode padat karya yang menekan biaya investasi awal serta menyerap banyak tenaga kerja lokal."
      },
      {
        "text": "Metode padat modal selalu lebih menguntungkan bagi semua jenis usaha mikro meskipun skala penjualan harian masih sangat kecil.",
        "answer": false,
        "explanation": "Mesin mahal menimbulkan biaya tetap (FC) sangat besar; jika volume penjualan kecil, biaya per unit justru melonjak tajam."
      },
      {
        "text": "Keputusan pabrik menentukan apakah produknya dijual untuk seragam sekolah dalam negeri atau merek ritel ekspor berkaitan dengan masalah \"For Whom\".",
        "answer": true,
        "explanation": "Penentuan segmen penerima/konsumen akhir produk merupakan inti masalah \"For Whom\"."
      }
    ],
    "formulaHint": "Padat karya cocok saat tenaga kerja melimpah/fleksibel; Padat modal cocok untuk skala produksi massal berstandar presisi tinggi.",
    "solution": [
      "(1) Benar — Pertanyaan \"How\" berkaitan dengan pemilihan teknologi dan kombinasi input tenaga kerja vs mesin.",
      "(2) Salah — Saat tenaga kerja melimpah dan mesin impor mahal, justru metode padat karya yang menekan biaya investasi awal serta menyerap banyak tenaga kerja lokal.",
      "(3) Salah — Mesin mahal menimbulkan biaya tetap (FC) sangat besar; jika volume penjualan kecil, biaya per unit justru melonjak tajam.",
      "(4) Benar — Penentuan segmen penerima/konsumen akhir produk merupakan inti masalah \"For Whom\"."
    ]
  },
  {
    "id": "k10-cur-12",
    "conceptKey": "g10:bab3:hukum-gossen-1-utilitas-total-marjinal",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Perilaku Konsumen)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan catatan Total Utility (TU) dan Marginal Utility (MU) yang dirasakan Bima ketika meminum beberapa gelas air mineral setelah berlari maraton. Berdasarkan Hukum Gossen I (Law of Diminishing Marginal Utility), nilai X pada tabel dan gelas yang menandai titik kepuasan maksimum (titik jenuh) adalah...",
    "media": {
      "type": "table",
      "title": "Skedul Total Utility (TU) & Marginal Utility (MU) Konsumsi Air Mineral",
      "caption": "Satuan utilitas diukur dalam util (pendekatan kardinal).",
      "headers": [
        "Jumlah Gelas (Q)",
        "Total Utility (TU)",
        "Marginal Utility (MU)"
      ],
      "rows": [
        [
          "1",
          "30",
          "30"
        ],
        [
          "2",
          "55",
          "25"
        ],
        [
          "3",
          "72",
          "17"
        ],
        [
          "4",
          "80",
          "X"
        ],
        [
          "5",
          "80",
          "0"
        ],
        [
          "6",
          "74",
          "-6"
        ]
      ]
    },
    "options": [
      "X = 8 util dan titik jenuh tercapai pada gelas ke-6",
      "X = 12 util dan titik jenuh tercapai pada gelas ke-4",
      "X = 8 util dan titik jenuh tercapai pada gelas ke-5",
      "X = 20 util dan titik jenuh tercapai pada gelas ke-5",
      "X = 0 util dan titik jenuh tercapai pada gelas ke-3"
    ],
    "answerIndex": 2,
    "formulaHint": "MU = ΔTU ÷ ΔQ; Titik kepuasan maksimum (jenuh) tercapai ketika TU maksimal dan MU = 0.",
    "solution": [
      "Hitung nilai X (MU pada gelas ke-4): MU(4) = TU(4) - TU(3) = 80 - 72 = 8 util.",
      "Periksa kondisi titik jenuh: pada gelas ke-5, TU mencapai puncak (80 util) dan tambahan kepuasan MU = 80 - 80 = 0 util.",
      "Pada gelas ke-6, MU bernilai negatif (-6) sehingga TU justru menurun menjadi 74 util (kembung/disutility)."
    ]
  },
  {
    "id": "k10-cur-13",
    "conceptKey": "g10:bab3:hukum-gossen-2-keseimbangan-konsumen-anggaran",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Keseimbangan Konsumen Hukum Gossen II",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sinta memiliki anggaran Rp50.000 untuk membeli Jus Alpukat (harga Rp10.000/gelas) dan Roti Bakar (harga Rp5.000/porsi). Grafik berikut menunjukkan nilai Marginal Utility (MU) Jus Alpukat untuk pembelian 1 hingga 5 gelas. Sementara itu, nilai MU Roti Bakar berturut-turut untuk porsi ke-1 hingga ke-4 adalah 30, 25, 20, dan 15 util. Agar mencapai kepuasan total maksimum (Hukum Gossen II), kombinasi pembelian terbaik Sinta adalah...",
    "media": {
      "type": "chart_line",
      "title": "Kurva Marginal Utility (MU) Jus Alpukat per Gelas",
      "caption": "Harga Jus Alpukat (Px) = Rp10.000/gelas; Anggaran total = Rp50.000.",
      "data": {
        "labels": [
          "Q=1",
          "Q=2",
          "Q=3",
          "Q=4",
          "Q=5"
        ],
        "values": [
          50,
          40,
          30,
          20,
          10
        ],
        "unit": " util",
        "yLabel": "MU Jus"
      }
    },
    "options": [
      "1 gelas jus alpukat dan 8 porsi roti bakar",
      "2 gelas jus alpukat dan 6 porsi roti bakar",
      "3 gelas jus alpukat dan 4 porsi roti bakar",
      "4 gelas jus alpukat dan 2 porsi roti bakar",
      "5 gelas jus alpukat dan 0 porsi roti bakar"
    ],
    "answerIndex": 2,
    "formulaHint": "Syarat Keseimbangan Gossen II: (MUx ÷ Px) = (MUy ÷ Py) dan (Px × Qx) + (Py × Qy) = Anggaran.",
    "solution": [
      "Hitung rasio MU ÷ Harga per Rp1.000 untuk Jus Alpukat (Px = Rp10.000): Q=1 → 5; Q=2 → 4; Q=3 → 3; Q=4 → 2; Q=5 → 1.",
      "Hitung rasio MU ÷ Harga per Rp1.000 untuk Roti Bakar (Py = Rp5.000): Q=1 → 6; Q=2 → 5; Q=3 → 4; Q=4 → 3.",
      "Uji pasangan dengan rasio sama-sama bernilai 3: Qx = 3 gelas jus (3 × Rp10.000 = Rp30.000) dan Qy = 4 porsi roti (4 × Rp5.000 = Rp20.000).",
      "Cek anggaran: Rp30.000 + Rp20.000 = Rp50.000 (habis tepat sesuai anggaran) dengan MUx/Px = 30/10.000 = 0,003 = MUy/Py = 15/5.000."
    ]
  },
  {
    "id": "k10-cur-14",
    "conceptKey": "g10:bab3:fungsi-produksi-tp-mp-ap-diminishing-returns",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Law of Diminishing Returns",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah bengkel mebel beroperasi dengan jumlah mesin tetap dan memvariasikan jumlah tukang kayu (L). Data Total Product (TP) disajikan pada tabel berikut. Mulai tenaga kerja ke berapakah Hukum Hasil Lebih yang Semakin Berkurang (Law of Diminishing Returns) mulai berlaku, dan berapakah Average Product (AP) saat L = 5 orang?",
    "media": {
      "type": "table",
      "title": "Fungsi Produksi Jangka Pendek Bengkel Mebel",
      "caption": "Output diukur dalam unit kursi per minggu dengan mesin tetap.",
      "headers": [
        "Tenaga Kerja (L)",
        "Total Product (TP)",
        "Marginal Product (MP)",
        "Average Product (AP)"
      ],
      "rows": [
        [
          "1",
          "12",
          "12",
          "12"
        ],
        [
          "2",
          "30",
          "18",
          "15"
        ],
        [
          "3",
          "54",
          "24",
          "18"
        ],
        [
          "4",
          "72",
          "...",
          "18"
        ],
        [
          "5",
          "80",
          "8",
          "..."
        ],
        [
          "6",
          "78",
          "-2",
          "13"
        ]
      ]
    },
    "options": [
      "Mulai tenaga kerja ke-4 dengan AP saat L = 5 sebesar 16 unit",
      "Mulai tenaga kerja ke-3 dengan AP saat L = 5 sebesar 18 unit",
      "Mulai tenaga kerja ke-5 dengan AP saat L = 5 sebesar 16 unit",
      "Mulai tenaga kerja ke-6 dengan AP saat L = 5 sebesar 15 unit",
      "Mulai tenaga kerja ke-4 dengan AP saat L = 5 sebesar 14 unit"
    ],
    "answerIndex": 0,
    "formulaHint": "MP = ΔTP ÷ ΔL; AP = TP ÷ L; Law of Diminishing Returns mulai berlaku tepat saat MP mulai menurun setelah mencapai puncaknya.",
    "solution": [
      "Hitung MP pada L = 4: MP(4) = TP(4) - TP(3) = 72 - 54 = 18 unit.",
      "Amati tren MP: L=1 (12) → L=2 (18) → L=3 (24, puncak) → L=4 (turun menjadi 18). Artinya Law of Diminishing Returns mulai terjadi pada tenaga kerja ke-4.",
      "Hitung AP pada L = 5: AP(5) = TP(5) ÷ L = 80 ÷ 5 = 16 unit per pekerja."
    ]
  },
  {
    "id": "k10-cur-15",
    "conceptKey": "g10:bab3:analisis-biaya-produksi-tc-mc-bep-konveksi",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Analisis Biaya & Break-Even Point (BEP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memuat data struktur biaya bulanan sebuah konveksi jaket lokal. Apabila konveksi menjual setiap jaket dengan harga Rp140.000, berapakah besar Biaya Marginal (MC) per jaket serta jumlah penjualan minimum agar mencapai Titik Impas (Break-Even Point / BEP)?",
    "media": {
      "type": "table",
      "title": "Struktur Biaya Produksi Konveksi Jaket (Rupiah)",
      "caption": "Biaya tetap mencakup sewa tempat & penyusutan mesin jahit.",
      "headers": [
        "Output (Q)",
        "Fixed Cost (FC)",
        "Variable Cost (VC)",
        "Total Cost (TC)"
      ],
      "rows": [
        [
          "0 unit",
          "Rp6.000.000",
          "Rp0",
          "Rp6.000.000"
        ],
        [
          "50 unit",
          "Rp6.000.000",
          "Rp4.000.000",
          "Rp10.000.000"
        ],
        [
          "100 unit",
          "Rp6.000.000",
          "Rp8.000.000",
          "Rp14.000.000"
        ],
        [
          "150 unit",
          "Rp6.000.000",
          "Rp12.000.000",
          "Rp18.000.000"
        ]
      ]
    },
    "options": [
      "MC = Rp60.000/unit dan BEP = 75 unit (Rp10.500.000)",
      "MC = Rp80.000/unit dan BEP = 100 unit (Rp14.000.000)",
      "MC = Rp80.000/unit dan BEP = 120 unit (Rp16.800.000)",
      "MC = Rp100.000/unit dan BEP = 150 unit (Rp21.000.000)",
      "MC = Rp120.000/unit dan BEP = 100 unit (Rp14.000.000)"
    ],
    "answerIndex": 1,
    "formulaHint": "MC = ΔTC ÷ ΔQ; BEP (unit) = FC ÷ (P - AVC); BEP (Rupiah) = BEP (unit) × P.",
    "solution": [
      "Hitung MC (sekaligus AVC konstan): ΔTC ÷ ΔQ = (Rp10.000.000 - Rp6.000.000) ÷ (50 - 0) = Rp4.000.000 ÷ 50 = Rp80.000/unit.",
      "Hitung margin kontribusi per jaket: P - AVC = Rp140.000 - Rp80.000 = Rp60.000/unit.",
      "Hitung BEP unit: FC ÷ (P - AVC) = Rp6.000.000 ÷ Rp60.000 = 100 unit.",
      "Verifikasi BEP Rupiah: pada Q = 100 unit, TR = 100 × Rp140.000 = Rp14.000.000, tepat sama dengan TC = Rp14.000.000 (laba nol)."
    ]
  },
  {
    "id": "k10-cur-16",
    "conceptKey": "g10:bab3:pendekatan-ordinal-indiferensi-budget-line",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pendekatan Ordinal Konsumen",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam teori perilaku konsumen pendekatan ordinal, preferensi digambarkan melalui Kurva Indiferensi (Indifference Curve) dan kendala daya beli melalui Garis Anggaran (Budget Line). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Pendekatan ordinal mengharuskan konsumen memberi skor numerik pasti dalam satuan util untuk setiap barang yang dikonsumsi.",
        "answer": false,
        "explanation": "Pengukuran kepuasan secara numerik (util) adalah ciri pendekatan kardinal; pendekatan ordinal cukup menggunakan pemeringkatan preferensi."
      },
      {
        "text": "Kurva indiferensi yang posisinya semakin mendekati titik asal (0,0) menunjukkan tingkat kepuasan total konsumen yang semakin tinggi.",
        "answer": false,
        "explanation": "Sesuai asumsi nonsatiation (more is better), kurva indiferensi yang semakin JAUH ke kanan atas dari titik asal (0,0) menunjukkan kepuasan total yang lebih tinggi."
      },
      {
        "text": "Dua kurva indiferensi milik konsumen yang rasional tidak boleh saling berpotongan karena melanggar sifat transitivitas preferensi.",
        "answer": true,
        "explanation": "Jika berpotongan, satu kombinasi akan dianggap memberi kepuasan sama dengan dua titik yang tingkat kepuasannya berbeda — kontradiksi logis."
      },
      {
        "text": "Apabila pendapatan konsumen meningkat sementara harga kedua barang tetap, Garis Anggaran (Budget Line) akan bergeser sejajar ke kanan atas.",
        "answer": true,
        "explanation": "Kenaikan pendapatan memperbesar daya beli kedua barang secara proporsional tanpa mengubah rasio harga (kemiringan garis tetap)."
      }
    ],
    "formulaHint": "Ciri Kurva Indiferensi: miring negatif, cembung ke titik asal, tidak berpotongan, semakin ke kanan atas semakin tinggi kepuasannya.",
    "solution": [
      "(1) Salah — Pengukuran kepuasan secara numerik (util) adalah ciri pendekatan kardinal; pendekatan ordinal cukup menggunakan pemeringkatan preferensi.",
      "(2) Salah — Sesuai asumsi nonsatiation (more is better), kurva indiferensi yang semakin JAUH ke kanan atas dari titik asal (0,0) menunjukkan kepuasan total yang lebih tinggi.",
      "(3) Benar — Jika berpotongan, satu kombinasi akan dianggap memberi kepuasan sama dengan dua titik yang tingkat kepuasannya berbeda — kontradiksi logis.",
      "(4) Benar — Kenaikan pendapatan memperbesar daya beli kedua barang secara proporsional tanpa mengubah rasio harga (kemiringan garis tetap)."
    ]
  },
  {
    "id": "k10-cur-17",
    "conceptKey": "g10:bab3:kurva-lrac-economies-of-scale-pabrik",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Skala Ekonomis Pabrik Minuman Lokal",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut menunjukkan perubahan Biaya Rata-Rata Jangka Panjang (LRAC) per botol pada pabrik minuman teh herbal lokal saat kapasitas produksi diperluas dari 10 ribu menjadi 50 ribu botol per bulan. Interpretasi paling tepat dari pergerakan biaya pada kapasitas 10 ribu hingga 30 ribu botol dibandingkan 30 ribu hingga 50 ribu botol adalah...",
    "media": {
      "type": "chart_line",
      "title": "Biaya Rata-Rata Jangka Panjang (LRAC) per Botol",
      "caption": "Sumbu horizontal: Kapasitas produksi (ribu botol/bulan); Nilai: Rp/botol.",
      "data": {
        "labels": [
          "10 rb",
          "20 rb",
          "30 rb",
          "40 rb",
          "50 rb"
        ],
        "values": [
          6200,
          4900,
          4100,
          4600,
          5400
        ],
        "unit": "",
        "yLabel": "LRAC (Rp)"
      }
    },
    "options": [
      "Kenaikan LRAC dari Rp4.100 ke Rp5.400 membuktikan bahwa pabrik mengalami penurunan pajak penghasilan",
      "Pada 10–30 ribu botol terjadi diseconomies of scale karena biaya total pabrik terus bertambah",
      "Kapasitas paling efisien secara biaya jangka panjang berada pada 50 ribu botol per bulan",
      "Pada 10–30 ribu botol terjadi skala ekonomis (economies of scale), lalu pada 30–50 ribu botol muncul diseconomies of scale akibat kesulitan koordinasi",
      "Skala produksi optimal pabrik berada pada 10 ribu botol karena biaya rata-ratanya tertinggi"
    ],
    "answerIndex": 3,
    "formulaHint": "LRAC turun saat output naik = Economies of Scale (skala ekonomis); LRAC naik saat output terus diperbesar = Diseconomies of Scale.",
    "solution": [
      "Dari 10 ribu ke 30 ribu botol, LRAC turun dari Rp6.200 menjadi Rp4.100/botol (titik skala efisiensi minimum) berkat spesialisasi kerja dan pembelian bahan baku grosir — ini disebut economies of scale.",
      "Melewati 30 ribu botol (ke 40–50 ribu botol), LRAC justru naik ke Rp4.600 dan Rp5.400/botol karena birokrasi/koordinasi terlalu rumit — ini disebut diseconomies of scale.",
      "Maka rentang 10–30 ribu botol adalah economies of scale dan 30–50 ribu botol adalah diseconomies of scale."
    ]
  },
  {
    "id": "k10-cur-18",
    "conceptKey": "g10:bab4:circular-flow-dua-sektor-pasar-input-output",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 4: Pelaku Ekonomi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Perhatikan Diagram Arus Lingkar Kegiatan Ekonomi (Circular Flow Diagram) antara Rumah Tangga Konsumen (RTK) dan Rumah Tangga Produsen (RTP) berikut. Pada Pasar Input (Pasar Faktor Produksi), peran masing-masing pelaku serta arus yang terjadi adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Circular Flow Diagram Interaksi RTK & RTP",
      "caption": "Arus barang/faktor produksi selalu berlawanan arah dengan arus uang.",
      "data": {
        "diagramKind": "circular_flow"
      }
    },
    "options": [
      "Arus barang dan arus uang pada Pasar Input selalu bergerak searah dari RTP menuju RTK",
      "RTP bertindak sebagai penjual faktor produksi sementara RTK membayar sewa dan upah kepada RTP",
      "RTK membeli barang dan jasa jadi dari Pasar Input menggunakan pendapatan dividen perusahaan",
      "RTP hanya berperan menyalurkan tenaga kerja ke Pasar Output tanpa membayar balas jasa apa pun",
      "RTK bertindak sebagai penyedia faktor produksi (tenaga kerja, tanah, modal) dan menerima arus uang berupa upah, sewa, bunga, dan laba dari RTP"
    ],
    "answerIndex": 4,
    "formulaHint": "Pasar Input: RTK = penjual faktor produksi, RTP = pembeli faktor produksi (arus uang: RTP -> RTK berupa sewa, upah, bunga, laba).",
    "solution": [
      "Di Pasar Input (faktor produksi), RTK adalah pemilik sekaligus pemasok faktor produksi (alam, tenaga kerja, modal, kewirausahaan) kepada RTP.",
      "Sebagai balas jasanya, RTP mengalirkan arus uang berupa sewa, upah, bunga, dan laba kepada RTK.",
      "Sebaliknya, di Pasar Output (barang/jasa), RTP menjual produk dan RTK membelinya dengan pengeluaran konsumsi."
    ]
  },
  {
    "id": "k10-cur-19",
    "conceptKey": "g10:bab4:circular-flow-tiga-sektor-peran-pemerintah",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Interaksi 3 Sektor (RTK, RTP, Pemerintah)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan mekanisme keterlibatan Rumah Tangga Pemerintah (RTG) dalam perekonomian 3 sektor. Salah satu bentuk arus balik pemerintah kepada RTK dan RTP atas penerimaan pajak yang dipungut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Fiskal Pemerintah pada Perekonomian 3 Sektor",
      "caption": "Pajak dari RTK & RTP dikelola pemerintah menjadi belanja barang/jasa publik dan subsidi.",
      "data": {
        "steps": [
          "Pajak RTK & RTP",
          "Kas Negara APBN",
          "Subsidi & Publik",
          "Ekonomi Stabil"
        ]
      }
    },
    "options": [
      "Pemerintah menyalurkan fasilitas publik (jalan raya, sekolah negeri), subsidi usaha, serta gaji ASN bagi pegawai yang berasal dari RTK",
      "Pemerintah mengambil alih seluruh upah pekerja swasta dan meniadakan transaksi di Pasar Output",
      "Pemerintah hanya bertindak sebagai konsumen akhir tanpa pernah menjadi produsen barang/jasa publik",
      "Pajak yang dibayar RTP secara otomatis dikembalikan utuh dalam bentuk saham perusahaan swasta",
      "Pemerintah menetapkan harga seluruh barang kebutuhan sekunder agar tidak terjadi perdagangan"
    ],
    "answerIndex": 0,
    "formulaHint": "Peran Pemerintah (3 Sektor): Regulator (pajak/aturan), Konsumen (belanja barang/pegawai), dan Produsen (infrastruktur/layanan publik/BUMN).",
    "solution": [
      "Pemerintah memungut pajak dari RTK (PPh, PPN) dan RTP (PPh Badan) ke dalam kas negara.",
      "Sebagai timbal baliknya, pemerintah menyediakan infrastruktur dan layanan publik, menyalurkan subsidi bagi produsen/masyarakat rentan, serta membayar gaji aparatur negara yang menjadi pendapatan RTK.",
      "Selain itu, pemerintah juga membeli barang dan jasa dari RTP (misalnya pengadaan alat kesehatan atau konstruksi) di Pasar Output."
    ]
  },
  {
    "id": "k10-cur-20",
    "conceptKey": "g10:bab4:klasifikasi-faktor-produksi-dan-balas-jasa",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Ekonomi SMA — Pasar Faktor Produksi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan tabel pasangan faktor produksi dan balas jasa ekonomi pada sebuah perusahaan pengolahan kopi berikut. Baris manakah yang menunjukkan klasifikasi jenis faktor produksi (asli vs turunan) beserta balas jasanya secara 100% tepat?",
    "media": {
      "type": "table",
      "title": "Pemetaan Faktor Produksi & Balas Jasa di Pasar Input",
      "caption": "Faktor asli: Alam & Tenaga Kerja; Faktor turunan: Modal & Kewirausahaan.",
      "headers": [
        "Baris",
        "Faktor Produksi",
        "Jenis Faktor",
        "Balas Jasa"
      ],
      "rows": [
        [
          "(1)",
          "Lahan perkebunan kopi",
          "Asli",
          "Sewa (Rent)"
        ],
        [
          "(2)",
          "Barista & roaster terlatih",
          "Turunan",
          "Upah (Wage)"
        ],
        [
          "(3)",
          "Mesin sangrai & dana pinjaman",
          "Turunan",
          "Bunga (Interest)"
        ],
        [
          "(4)",
          "Kemampuan inovasi pemilik usaha",
          "Turunan",
          "Laba (Profit)"
        ],
        [
          "(5)",
          "Biji kopi mentah & air pegunungan",
          "Turunan",
          "Sewa (Rent)"
        ]
      ]
    },
    "options": [
      "(1), (2), dan (3)",
      "(1), (3), dan (4)",
      "(2), (3), dan (5)",
      "(1), (4), dan (5)",
      "(2), (4), dan (5)"
    ],
    "answerIndex": 1,
    "formulaHint": "Faktor Asli = Alam (Sewa) & Tenaga Kerja (Upah). Faktor Turunan = Modal (Bunga) & Kewirausahaan (Laba).",
    "solution": [
      "Baris (1) tepat: lahan perkebunan adalah faktor alam (asli) dengan balas jasa sewa (rent).",
      "Baris (2) keliru: tenaga kerja (barista/roaster) adalah faktor produksi ASLI, bukan turunan.",
      "Baris (3) tepat: mesin dan dana adalah modal (turunan) dengan balas jasa bunga (interest).",
      "Baris (4) tepat: kewirausahaan adalah faktor turunan dengan balas jasa laba (profit). Baris (5) keliru karena sumber daya alam adalah faktor asli."
    ]
  },
  {
    "id": "k10-cur-21",
    "conceptKey": "g10:bab4:kebocoran-suntikan-circular-flow-empat-sektor",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Kebocoran & Suntikan Ekonomi 4 Sektor",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam Circular Flow Diagram perekonomian terbuka (4 sektor), arus pendapatan dipengaruhi oleh kebocoran (leakages) dan suntikan (injections). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Tabungan rumah tangga (S), pajak (T), dan impor (M) merupakan komponen suntikan (injections) karena langsung menambah arus pengeluaran konsumsi domestik.",
        "answer": false,
        "explanation": "Tabungan (S), pajak (T), dan impor (M) adalah KEBOCORAN (leakages) karena menarik sebagian pendapatan keluar dari arus pengeluaran konsumsi domestik."
      },
      {
        "text": "Ekspor komoditas CPO dan kerajinan ke luar negeri (X) bertindak sebagai suntikan karena mendatangkan arus uang devisa ke produsen dalam negeri.",
        "answer": true,
        "explanation": "Injections = I + G + X (menambah arus pendapatan perekonomian domestik)."
      },
      {
        "text": "Pengiriman remitansi dari Pekerja Migran Indonesia (PMI) kepada keluarganya di tanah air termasuk arus transaksi murni perekonomian tertutup dua sektor tanpa melibatkan Masyarakat Luar Negeri.",
        "answer": false,
        "explanation": "Remitansi PMI merupakan aliran pendapatan faktor produksi lintas negara yang secara langsung melibatkan sektor Masyarakat Luar Negeri (perekonomian terbuka 4 sektor)."
      },
      {
        "text": "Pembelian bahan baku mesin dari luar negeri (impor) akan meningkatkan arus masuk devisa dan tercatat sebagai komponen suntikan.",
        "answer": false,
        "explanation": "Impor menyebabkan aliran devisa keluar untuk membayar produsen asing, sehingga termasuk kebocoran (leakage)."
      }
    ],
    "formulaHint": "Kebocoran (Leakages) = S + T + M; Suntikan (Injections) = I + G + X. Keseimbangan makro tercapai saat S + T + M = I + G + X.",
    "solution": [
      "(1) Salah — Tabungan (S), pajak (T), dan impor (M) adalah KEBOCORAN (leakages) karena menarik sebagian pendapatan keluar dari arus pengeluaran konsumsi domestik.",
      "(2) Benar — Injections = I + G + X (menambah arus pendapatan perekonomian domestik).",
      "(3) Salah — Remitansi PMI merupakan aliran pendapatan faktor produksi lintas negara yang secara langsung melibatkan sektor Masyarakat Luar Negeri (perekonomian terbuka 4 sektor).",
      "(4) Salah — Impor menyebabkan aliran devisa keluar untuk membayar produsen asing, sehingga termasuk kebocoran (leakage)."
    ]
  },
  {
    "id": "k10-cur-22",
    "conceptKey": "g10:bab4:dampak-ekspor-impor-ekonomi-terbuka",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Interaksi Masyarakat Luar Negeri",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut menunjukkan nilai transaksi perdagangan sebuah daerah industri dengan Masyarakat Luar Negeri selama satu tahun (dalam triliun rupiah). Apabila nilai Ekspor Barang dan Jasa dibandingkan dengan Impornya, dampak neto interaksi sektor keempat tersebut terhadap arus pendapatan RTP daerah adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Transaksi Sektor Luar Negeri Daerah Industri (Rp Triliun)",
      "caption": "Perbandingan arus masuk (ekspor) dan arus keluar (impor).",
      "data": {
        "labels": [
          "Ekspor Brg",
          "Ekspor Jasa",
          "Impor Brg",
          "Impor Jasa"
        ],
        "values": [
          84,
          16,
          62,
          18
        ],
        "unit": " T"
      }
    },
    "options": [
      "Tidak memengaruhi arus pendapatan RTP karena seluruh transaksi luar negeri hanya dicatat oleh bank sentral",
      "Menghasilkan defisit perdagangan neto Rp20 triliun karena impor jasa melebihi ekspor jasa",
      "Menghasilkan surplus perdagangan neto Rp22 triliun karena ekspor jasa tidak dihitung dalam neraca perdagangan",
      "Menghasilkan surplus perdagangan neto Rp20 triliun yang bertindak sebagai tambahan arus kas masuk (suntikan neto) bagi perekonomian domestik",
      "Menghasilkan defisit neto Rp4 triliun karena impor barang lebih tinggi dari ekspor jasa"
    ],
    "answerIndex": 3,
    "formulaHint": "Ekspor Neto (NX) = (Ekspor Barang + Ekspor Jasa) - (Impor Barang + Impor Jasa).",
    "solution": [
      "Hitung total ekspor (arus masuk): Rp84 triliun + Rp16 triliun = Rp100 triliun.",
      "Hitung total impor (arus keluar): Rp62 triliun + Rp18 triliun = Rp80 triliun.",
      "Hitung ekspor neto (NX): Rp100 triliun - Rp80 triliun = +Rp20 triliun (surplus perdagangan neto), yang menjadi suntikan neto arus kas bagi RTP dan tenaga kerja domestik."
    ]
  },
  {
    "id": "k10-cur-23",
    "conceptKey": "g10:bab5:skedul-keseimbangan-excess-supply-beras",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Keseimbangan Pasar)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menunjukkan skedul permintaan (Qd) dan penawaran (Qs) beras medium di pasar induk setempat. Apabila harga jual yang berlaku saat ini berada di tingkat Rp14.000/kg, kondisi pasar yang terjadi beserta arah penyesuaian mekanisme pasar adalah...",
    "media": {
      "type": "table",
      "title": "Skedul Permintaan & Penawaran Beras Medium per Hari",
      "caption": "Harga dalam Rupiah per kg; Kuantitas dalam kg.",
      "headers": [
        "Harga (P)",
        "Permintaan (Qd)",
        "Penawaran (Qs)"
      ],
      "rows": [
        [
          "Rp11.000",
          "900 kg",
          "500 kg"
        ],
        [
          "Rp12.000",
          "800 kg",
          "600 kg"
        ],
        [
          "Rp13.000",
          "700 kg",
          "700 kg"
        ],
        [
          "Rp14.000",
          "600 kg",
          "800 kg"
        ],
        [
          "Rp15.000",
          "500 kg",
          "900 kg"
        ]
      ]
    },
    "options": [
      "Terjadi kelebihan penawaran sebesar 400 kg dan titik keseimbangan baru berada pada Rp12.000/kg",
      "Terjadi kelebihan permintaan (excess demand) sebesar 200 kg sehingga harga terdorong naik ke Rp15.000/kg",
      "Pasar sudah berada dalam kondisi ekuilibrium sempurna karena penawaran melebihi permintaan",
      "Terjadi kelangkaan beras sebanyak 400 kg sehingga pedagang harus menaikkan harga",
      "Terjadi kelebihan penawaran (excess supply) sebesar 200 kg sehingga harga cenderung turun menuju Rp13.000/kg pada kuantitas 700 kg"
    ],
    "answerIndex": 4,
    "formulaHint": "Ekuilibrium tercapai saat Qd = Qs. Jika P > Pe maka Qs > Qd (excess supply) dan harga turun menuju Pe.",
    "solution": [
      "Pada harga Rp14.000/kg, jumlah yang ditawarkan (Qs = 800 kg) lebih besar daripada jumlah yang diminta (Qd = 600 kg).",
      "Selisih kelebihan penawaran (excess supply/surplus): 800 kg - 600 kg = 200 kg beras belum terjual.",
      "Untuk menghabiskan stok yang menumpuk, pedagang menurunkan harga hingga tercapai keseimbangan di mana Qd = Qs = 700 kg pada harga Rp13.000/kg."
    ]
  },
  {
    "id": "k10-cur-24",
    "conceptKey": "g10:bab5:pergeseran-kurva-permintaan-vs-movement",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Shift vs Movement Kurva Permintaan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Kurva berikut memperlihatkan pergeseran kurva permintaan daging ayam dari D1 ke D2 (titik keseimbangan berpindah dari E1 ke E2) sementara kurva penawaran S1 tetap. Faktor penyebab paling tepat yang memicu pergeseran kurva dari D1 ke D2 tersebut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Kurva Permintaan Daging Ayam (D1 → D2)",
      "caption": "E1 adalah keseimbangan awal; E2 adalah keseimbangan baru setelah permintaan bergeser ke kanan.",
      "data": {
        "xLabel": "Kuantitas Ayam (Q)",
        "yLabel": "Harga Ayam (P)",
        "shift": "demand_right",
        "eq1Label": "E1",
        "eq2Label": "E2"
      }
    },
    "options": [
      "Penurunan harga daging ayam itu sendiri sehingga masyarakat membeli lebih banyak",
      "Kenaikan tajam harga daging sapi sebagai barang substitusi dan meningkatnya pendapatan rumah tangga menjelang hari raya",
      "Penurunan biaya pakan ternak unggas yang membuat peternak menambah pasokan",
      "Penerapan teknologi kandang modern yang meningkatkan produktivitas peternakan ayam",
      "Munculnya isu wabah flu burung yang menurunkan selera konsumsi daging unggas"
    ],
    "answerIndex": 1,
    "formulaHint": "Perubahan harga barang itu sendiri = pergerakan sepanjang kurva (movement). Faktor non-harga (selera, pendapatan, harga barang substitusi/komplementer) = pergeseran kurva (shift).",
    "solution": [
      "Pergeseran D1 ke kanan (D2) menunjukkan kenaikan permintaan di setiap tingkat harga, yang menaikkan harga dan kuantitas keseimbangan (E1 → E2).",
      "Pergeseran ini hanya disebabkan faktor non-harga permintaan, seperti naiknya harga barang substitusi (daging sapi) atau kenaikan pendapatan masyarakat.",
      "Opsi A hanya menyebabkan pergerakan sepanjang kurva (movement), sedangkan opsi C dan D menggeser kurva penawaran (S), bukan permintaan (D)."
    ]
  },
  {
    "id": "k10-cur-25",
    "conceptKey": "g10:bab5:keseimbangan-pajak-spesifik-insiden-konsumen",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Pajak Spesifik & Beban Pajak",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pasar minuman kemasan memiliki fungsi permintaan Pd = 20.000 - 20Q dan fungsi penawaran Ps = 4.000 + 20Q. Pemerintah kemudian mengenakan pajak spesifik t = Rp2.000 per unit kepada produsen sehingga kurva penawaran bergeser ke kiri atas (S1 → S2) seperti pada gambar. Berapakah keseimbangan baru (Qt, Pt) serta besarnya beban pajak yang ditanggung konsumen per unit?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Pajak Spesifik t = Rp2.000/unit pada Pasar",
      "caption": "Area berwarna menunjukkan total penerimaan pajak pemerintah (t × Qt).",
      "data": {
        "xLabel": "Kuantitas (Q)",
        "yLabel": "Harga (Rp)",
        "shift": "supply_left",
        "eq1Label": "E1 (400; 12rb)",
        "eq2Label": "E2 (Qt; Pt)",
        "taxBox": true
      }
    },
    "options": [
      "Qt = 300 unit, Pt = Rp14.000, beban pajak konsumen Rp2.000/unit",
      "Qt = 350 unit, Pt = Rp14.000, beban pajak konsumen Rp2.000/unit",
      "Qt = 350 unit, Pt = Rp13.000, beban pajak konsumen Rp1.000/unit",
      "Qt = 360 unit, Pt = Rp12.800, beban pajak konsumen Rp800/unit",
      "Qt = 400 unit, Pt = Rp14.000, beban pajak konsumen Rp1.500/unit"
    ],
    "answerIndex": 2,
    "formulaHint": "Pajak menggeser Ps menjadi Ps' = Ps + t. Keseimbangan baru: Pd = Ps'. Beban pajak konsumen = Pt - Pe.",
    "solution": [
      "Cari keseimbangan awal (sebelum pajak): 20.000 - 20Q = 4.000 + 20Q → 40Q = 16.000 → Qe = 400 unit dan Pe = 20.000 - 20(400) = Rp12.000.",
      "Susun fungsi penawaran setelah pajak (t = 2.000): Ps' = 4.000 + 20Q + 2.000 = 6.000 + 20Q.",
      "Cari keseimbangan setelah pajak: 20.000 - 20Q = 6.000 + 20Q → 40Q = 14.000 → Qt = 350 unit dan Pt = 20.000 - 20(350) = Rp13.000.",
      "Beban pajak konsumen = Pt - Pe = Rp13.000 - Rp12.000 = Rp1.000/unit (dan sisanya Rp1.000/unit ditanggung produsen; total penerimaan negara = 350 × Rp2.000 = Rp700.000)."
    ]
  },
  {
    "id": "k10-cur-26",
    "conceptKey": "g10:bab5:keseimbangan-subsidi-pupuk-konsumen-produsen",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Dampak Subsidi Pupuk Pertanian",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pasar pupuk organik memiliki fungsi permintaan Pd = 15.000 - 10Q dan penawaran Ps = 3.000 + 20Q. Untuk meringankan petani, pemerintah memberikan subsidi s = Rp1.500/unit sehingga kurva penawaran bergeser ke kanan bawah (S1 → S2) seperti grafik berikut. Berapakah harga & kuantitas keseimbangan baru (Qs', Ps') serta total anggaran subsidi yang dikeluarkan pemerintah?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Kurva Penawaran Akibat Subsidi s = Rp1.500/unit",
      "caption": "Subsidi menurunkan biaya efektif produsen sehingga S1 bergeser ke kanan menjadi S2.",
      "data": {
        "xLabel": "Kuantitas Pupuk (Q)",
        "yLabel": "Harga (Rp)",
        "shift": "supply_right",
        "eq1Label": "E1 (400; 11rb)",
        "eq2Label": "E2 (Qs'; Ps')"
      }
    },
    "options": [
      "Qs' = 500 unit, Ps' = Rp10.000, total anggaran subsidi Rp750.000",
      "Qs' = 450 unit, Ps' = Rp9.500, total anggaran subsidi Rp675.000",
      "Qs' = 420 unit, Ps' = Rp10.800, total anggaran subsidi Rp630.000",
      "Qs' = 450 unit, Ps' = Rp10.500, total anggaran subsidi Rp675.000",
      "Qs' = 400 unit, Ps' = Rp9.500, total anggaran subsidi Rp600.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Subsidi menggeser Ps menjadi Ps' = Ps - s. Total anggaran subsidi pemerintah = s × Qs'.",
    "solution": [
      "Keseimbangan awal: 15.000 - 10Q = 3.000 + 20Q → 30Q = 12.000 → Qe = 400 unit, Pe = Rp11.000.",
      "Fungsi penawaran setelah subsidi (s = 1.500): Ps' = 3.000 + 20Q - 1.500 = 1.500 + 20Q.",
      "Keseimbangan setelah subsidi: 15.000 - 10Q = 1.500 + 20Q → 30Q = 13.500 → Qs' = 450 unit dan Ps' = 15.000 - 10(450) = Rp10.500.",
      "Total anggaran subsidi pemerintah = 450 × Rp1.500 = Rp675.000 (konsumen menikmati penurunan harga Rp500/unit, produsen menikmati Rp1.000/unit)."
    ]
  },
  {
    "id": "k10-cur-27",
    "conceptKey": "g10:bab5:kebijakan-het-price-ceiling-shortage-minyak",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Harga Eceran Tertinggi (Price Ceiling)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pasar minyak goreng kemasan di sebuah kecamatan memiliki fungsi permintaan Qd = 500 - 0,02P dan fungsi penawaran Qs = -100 + 0,02P (Q dalam liter, P dalam Rupiah). Pemerintah menetapkan Harga Eceran Tertinggi (HET / Price Ceiling) sebesar Rp13.000/liter di bawah harga keseimbangan seperti tampak pada kurva. Dampak langsung yang muncul di pasar adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Kebijakan Harga Eceran Tertinggi (HET) Minyak Goreng",
      "caption": "HET efektif selalu ditetapkan di bawah harga keseimbangan pasar (Pe).",
      "data": {
        "xLabel": "Kuantitas (Liter)",
        "yLabel": "Harga (Rp)",
        "shift": "ceiling",
        "eq1Label": "E1 (200; 15rb)",
        "policyLabel": "HET Rp13.000"
      }
    },
    "options": [
      "Terjadi kelangkaan (shortage / excess demand) sebesar 80 liter karena Qd = 240 liter sedangkan Qs = 160 liter",
      "Terjadi kelebihan penawaran (surplus) sebesar 80 liter yang menumpuk di gudang distributor",
      "Terjadi kelangkaan (shortage) sebesar 40 liter karena Qd = 240 liter sedangkan Qs = 200 liter",
      "Tidak terjadi perubahan apa pun karena HET berada di bawah keseimbangan pasar Rp15.000/liter",
      "Kuantitas yang benar-benar terjual di pasar meningkat menjadi 240 liter"
    ],
    "answerIndex": 0,
    "formulaHint": "Substitusikan P = HET ke Qd dan Qs. Shortage = Qd - Qs (terjadi jika HET < Pe).",
    "solution": [
      "Cek keseimbangan awal: 500 - 0,02P = -100 + 0,02P → 0,04P = 600 → Pe = Rp15.000/liter dan Qe = 200 liter.",
      "Karena HET (Rp13.000) < Pe (Rp15.000), maka kebijakan mengikat (binding).",
      "Hitung Qd pada P = 13.000: Qd = 500 - 0,02(13.000) = 500 - 260 = 240 liter.",
      "Hitung Qs pada P = 13.000: Qs = -100 + 0,02(13.000) = -100 + 260 = 160 liter. Maka terjadi shortage sebesar 240 - 160 = 80 liter (dan transaksi aktual hanya 160 liter)."
    ]
  },
  {
    "id": "k10-cur-28",
    "conceptKey": "g10:bab5:kebijakan-harga-dasar-price-floor-gabah",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Harga Dasar (Price Floor) Gabah",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Untuk melindungi pendapatan petani saat panen raya, pemerintah menetapkan Harga Pembelian Pemerintah / Harga Dasar (Price Floor) gabah kering panen di atas harga keseimbangan pasar seperti digambarkan pada kurva berikut. Konsekuensi ekonomi yang terjadi beserta langkah pendamping yang lazim dilakukan pemerintah adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Kebijakan Harga Dasar (Price Floor) Gabah Kering Panen",
      "caption": "Harga Dasar efektif ditetapkan di atas harga keseimbangan pasar (Pe).",
      "data": {
        "xLabel": "Kuantitas Gabah (Q)",
        "yLabel": "Harga (Rp)",
        "shift": "floor",
        "eq1Label": "E1",
        "policyLabel": "Harga Dasar (HPP)"
      }
    },
    "options": [
      "Kebijakan harga dasar hanya bertujuan menurunkan biaya produksi industri penggilingan padi",
      "Timbul kelangkaan (shortage) gabah di tingkat petani sehingga pemerintah harus mengimpor gabah darurat",
      "Harga gabah di tingkat petani turun lebih rendah dari titik E1 akibat daya beli konsumen melemah",
      "Kurva permintaan bergeser otomatis ke kanan hingga seluruh surplus terserap tanpa intervensi negara",
      "Timbul kelebihan penawaran (surplus) gabah di pasar, sehingga pemerintah melalui Bulog membeli kelebihan pasokan tersebut sebagai cadangan beras"
    ],
    "answerIndex": 4,
    "formulaHint": "Price Floor efektif (P_floor > Pe) melindungi produsen tetapi menciptakan excess supply (surplus) yang perlu diserap pemerintah.",
    "solution": [
      "Pada tingkat Harga Dasar di atas Pe, petani terdorong menawarkan jumlah lebih besar (Qs naik), sedangkan pembeli swasta mengurangi pembelian (Qd turun).",
      "Akibatnya muncul kelebihan penawaran (surplus = Qs - Qd) di pasar.",
      "Agar harga tidak jatuh ke pasar gelap di bawah HPP, pemerintah (melalui Bulog) membeli surplus gabah tersebut sekaligus memperkuat cadangan pangan nasional."
    ]
  },
  {
    "id": "k10-cur-29",
    "conceptKey": "g10:bab5:perhitungan-surplus-konsumen-dan-produsen",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Surplus Konsumen & Surplus Produsen",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Kurva permintaan dan penawaran pasar sepatu sekolah mengikuti persamaan Pd = 100 - 2Q dan Ps = 20 + 2Q (dengan P dalam ribu rupiah dan Q dalam unit). Berdasarkan kurva keseimbangan pasar berikut, berapakah nilai Surplus Konsumen (CS) dan Total Surplus Pasar pada titik ekuilibrium E1?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Keseimbangan Pasar & Luas Surplus Konsumen-Produsen",
      "caption": "Pd = 100 - 2Q (potong sumbu P di 100); Ps = 20 + 2Q (potong sumbu P di 20).",
      "data": {
        "xLabel": "Kuantitas (Unit)",
        "yLabel": "Harga (Ribu Rp)",
        "shift": "",
        "eq1Label": "E1 (20; 60)"
      }
    },
    "options": [
      "Surplus Konsumen = Rp800.000 dan Total Surplus Pasar = Rp1.600.000",
      "Surplus Konsumen = Rp600.000 dan Total Surplus Pasar = Rp1.200.000",
      "Surplus Konsumen = Rp400.000 dan Total Surplus Pasar = Rp800.000",
      "Surplus Konsumen = Rp200.000 dan Total Surplus Pasar = Rp400.000",
      "Surplus Konsumen = Rp400.000 dan Total Surplus Pasar = Rp600.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Surplus Konsumen = 1/2 × (P_max - Pe) × Qe; Surplus Produsen = 1/2 × (Pe - P_min) × Qe; Total Surplus = CS + PS.",
    "solution": [
      "Tentukan titik keseimbangan E1: 100 - 2Q = 20 + 2Q → 4Q = 80 → Qe = 20 unit, dan Pe = 100 - 2(20) = 60 (Rp60.000).",
      "Tentukan titik potong sumbu P saat Q = 0: P_max permintaan = 100 (Rp100.000) dan P_min penawaran = 20 (Rp20.000).",
      "Hitung Surplus Konsumen (CS): 1/2 × (100 - 60) × 20 = 1/2 × 40 × 20 = 400 (dalam ribu) = Rp400.000.",
      "Hitung Surplus Produsen (PS): 1/2 × (60 - 20) × 20 = 400 (Rp400.000). Maka Total Surplus Pasar = Rp400.000 + Rp400.000 = Rp800.000."
    ]
  },
  {
    "id": "k10-cur-30",
    "conceptKey": "g10:bab5:elastisitas-harga-permintaan-dan-total-revenue",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Koefisien Elastisitas Harga & Total Revenue",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah kedai kopi susu kekinian menaikkan harga jualnya pada Bulan ke-2 seperti data pada tabel di bawah ini. Berapakah koefisien elastisitas harga permintaan (|Ed|) produk tersebut dan bagaimana dampaknya terhadap penerimaan total (Total Revenue / TR) kedai?",
    "media": {
      "type": "table",
      "title": "Data Harga & Penjualan Kopi Susu Kekinian",
      "caption": "Evaluasi respons konsumen terhadap kenaikan harga 20%.",
      "headers": [
        "Periode",
        "Harga per Gelas (P)",
        "Jumlah Terjual (Q)",
        "Penerimaan Total (TR)"
      ],
      "rows": [
        [
          "Bulan 1",
          "Rp20.000",
          "500 gelas",
          "Rp10.000.000"
        ],
        [
          "Bulan 2",
          "Rp24.000",
          "350 gelas",
          "Rp8.400.000"
        ]
      ]
    },
    "options": [
      "|Ed| = 1,5 (Inelastis); penurunan volume lebih kecil dari kenaikan harga",
      "|Ed| = 0,67 (Inelastis); kenaikan harga meningkatkan Total Revenue sebesar Rp1.600.000",
      "|Ed| = 1,0 (Uniter); kenaikan harga tidak mengubah Total Revenue kedai",
      "|Ed| = 1,5 (Elastis); kenaikan harga justru menurunkan Total Revenue sebesar Rp1.600.000",
      "|Ed| = 2,0 (Elastis); kedai seharusnya terus menaikkan harga agar omzet meningkat"
    ],
    "answerIndex": 3,
    "formulaHint": "Ed = (%ΔQ ÷ %ΔP) = (ΔQ ÷ ΔP) × (P1 ÷ Q1). Pada barang elastis (|Ed| > 1), menaikkan harga menurunkan TR.",
    "solution": [
      "Hitung persentase perubahan jumlah diminta: %ΔQ = (350 - 500) ÷ 500 = -150 ÷ 500 = -30%.",
      "Hitung persentase perubahan harga: %ΔP = (24.000 - 20.000) ÷ 20.000 = +4.000 ÷ 20.000 = +20%.",
      "Hitung koefisien elastisitas: |Ed| = |-30% ÷ 20%| = 1,5 (lebih besar dari 1 → Permintaan Elastis).",
      "Karena permintaan elastis (banyak merek kopi substitusi), kenaikan harga menurunkan TR dari Rp10.000.000 menjadi Rp8.400.000 (turun Rp1.600.000)."
    ]
  },
  {
    "id": "k10-cur-31",
    "conceptKey": "g10:bab5:elastisitas-silang-dan-elastisitas-pendapatan",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Klasifikasi Elastisitas Silang (Ec) & Pendapatan (Ey)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut menyajikan hasil riset elastisitas pendapatan (Ey) terhadap empat kelompok produk rumah tangga di kota besar (dalam nilai koefisien × 10 untuk memudahkan pembacaan: mis. +18 berarti Ey = +1,8; -6 berarti Ey = -0,6). Berdasarkan data tersebut, klasifikasi yang paling tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Hasil Riset Koefisien Elastisitas Pendapatan (Ey × 10)",
      "caption": "Nilai negatif: Ey < 0; Nilai 0–10: 0 < Ey < 1; Nilai > 10: Ey > 1.",
      "data": {
        "labels": [
          "Beras",
          "Wisata LN",
          "Susu UHT",
          "HP Flagship"
        ],
        "values": [
          3,
          18,
          8,
          15
        ],
        "unit": ""
      }
    },
    "options": [
      "Beras memiliki sifat permintaan elastis sempurna terhadap perubahan pendapatan konsumen",
      "Beras (Ey = 0,3) termasuk barang inferior karena koefisiennya lebih kecil daripada 1",
      "Wisata LN dan HP Flagship termasuk barang kebutuhan pokok karena permintaannya tidak peka terhadap pendapatan",
      "Keempat barang tersebut adalah barang komplementer yang selalu dibeli bersamaan",
      "Beras (Ey = 0,3) dan Susu UHT (Ey = 0,8) termasuk barang normal kebutuhan pokok, sedangkan Wisata LN (Ey = 1,8) dan HP Flagship (Ey = 1,5) termasuk barang mewah"
    ],
    "answerIndex": 4,
    "formulaHint": "Ey < 0: Barang Inferior; 0 < Ey < 1: Barang Normal Kebutuhan Pokok; Ey > 1: Barang Normal Mewah (Luxury).",
    "solution": [
      "Konversikan nilai grafik kembali ke Ey (dibagi 10): Beras = +0,3; Wisata LN = +1,8; Susu UHT = +0,8; HP Flagship = +1,5.",
      "Karena 0 < Ey < 1, Beras (0,3) dan Susu UHT (0,8) adalah barang normal kebutuhan pokok (saat pendapatan naik, konsumsi naik lebih kecil secara persentase).",
      "Karena Ey > 1, Wisata LN (1,8) dan HP Flagship (1,5) adalah barang mewah (konsumsi melonjak lebih tinggi daripada persentase kenaikan pendapatan)."
    ]
  },
  {
    "id": "k10-cur-32",
    "conceptKey": "g10:bab5:determinan-elastisitas-penawaran-dan-beban-pajak",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Elastisitas Penawaran & Insiden Pajak",
    "questionType": "matrix_tf",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Analisis keterkaitan antara elastisitas permintaan/penawaran, horizon waktu produksi, dan pembagian beban pajak (tax incidence) pada tabel pernyataan berikut. Tentukan Benar atau Salah!",
    "statements": [
      {
        "text": "Semakin banyak jumlah barang substitusi yang dekat di pasar, permintaan terhadap suatu merek barang akan semakin inelastis.",
        "answer": false,
        "explanation": "Justru semakin banyak substitusi dekat, konsumen semakin mudah berpindah merek ketika harga naik, sehingga permintaan semakin ELASTIS."
      },
      {
        "text": "Penawaran hasil pertanian segar seperti cabai dalam jangka sangat pendek (hari panen) cenderung inelastis karena petani tidak bisa seketika menambah hasil panen saat harga melonjak.",
        "answer": true,
        "explanation": "Waktu tanam yang butuh berbulan-bulan membuat kuantitas pasokan jangka sangat pendek sulit diubah (inelastis)."
      },
      {
        "text": "Apabila permintaan obat-obatan esensial bersifat sangat inelastis sementara penawarannya elastis, maka sebagian besar beban pajak penjualan akhirnya akan ditanggung oleh konsumen.",
        "answer": true,
        "explanation": "Prinsip insiden pajak: pihak yang kurvanya lebih inelastis (sulit menghindar/beralih) akan memikul porsi beban pajak lebih besar."
      },
      {
        "text": "Jika dua barang memiliki koefisien elastisitas silang negatif (Ec = -0,85), maka kedua barang tersebut saling melengkapi (komplementer), seperti sepeda motor dan bensin.",
        "answer": true,
        "explanation": "Ec < 0 berarti kenaikan harga barang X menurunkan permintaan barang Y (sifat barang komplementer)."
      }
    ],
    "formulaHint": "Pihak lebih inelastis menanggung beban pajak lebih besar. Ec > 0: Substitusi; Ec < 0: Komplementer.",
    "solution": [
      "(1) Salah — Justru semakin banyak substitusi dekat, konsumen semakin mudah berpindah merek ketika harga naik, sehingga permintaan semakin ELASTIS.",
      "(2) Benar — Waktu tanam yang butuh berbulan-bulan membuat kuantitas pasokan jangka sangat pendek sulit diubah (inelastis).",
      "(3) Benar — Prinsip insiden pajak: pihak yang kurvanya lebih inelastis (sulit menghindar/beralih) akan memikul porsi beban pajak lebih besar.",
      "(4) Benar — Ec < 0 berarti kenaikan harga barang X menurunkan permintaan barang Y (sifat barang komplementer)."
    ]
  },
  {
    "id": "k10-cur-33",
    "conceptKey": "g10:bab6:matriks-empat-struktur-pasar-utama",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 6: Struktur Pasar)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut membandingkan empat jenis struktur pasar berdasarkan jumlah penjual, sifat produk, hambatan masuk (barrier to entry), dan kekuatan menentukan harga. Struktur Pasar Persaingan Monopolistik dan Pasar Monopoli berturut-turut ditunjukkan oleh kode...",
    "media": {
      "type": "table",
      "title": "Karakteristik Empat Struktur Pasar Utama",
      "caption": "Identifikasi ciri struktural tiap bentuk pasar.",
      "headers": [
        "Kode",
        "Jumlah Penjual",
        "Sifat Produk",
        "Hambatan Masuk",
        "Posisi Harga"
      ],
      "rows": [
        [
          "M1",
          "Sangat banyak",
          "Homogen sempurna",
          "Sangat rendah (bebas)",
          "Price taker"
        ],
        [
          "M2",
          "Banyak",
          "Terdiferensiasi (merek)",
          "Relatif rendah",
          "Pengaruh terbatas"
        ],
        [
          "M3",
          "Sedikit (2–6 besar)",
          "Homogen / terdiferensiasi",
          "Tinggi (modal besar)",
          "Saling tergantung"
        ],
        [
          "M4",
          "Tunggal (1 penjual)",
          "Unik tanpa substitusi dekat",
          "Sangat tinggi / legal",
          "Price maker"
        ]
      ]
    },
    "options": [
      "M1 dan M3",
      "M2 dan M4",
      "M2 dan M3",
      "M3 dan M4",
      "M1 dan M4"
    ],
    "answerIndex": 1,
    "formulaHint": "M1 = Persaingan Sempurna; M2 = Persaingan Monopolistik; M3 = Oligopoli; M4 = Monopoli.",
    "solution": [
      "M1 (sangat banyak penjual, produk homogen, price taker) adalah Pasar Persaingan Sempurna.",
      "M2 (banyak penjual, produk terdiferensiasi lewat merek/kemasan, hambatan rendah) adalah Pasar Persaingan Monopolistik.",
      "M3 (sedikit penjual besar saling memengaruhi) adalah Pasar Oligopoli.",
      "M4 (penjual tunggal, tanpa substitusi dekat, price maker) adalah Pasar Monopoli. Jadi jawabannya M2 dan M4."
    ]
  },
  {
    "id": "k10-cur-34",
    "conceptKey": "g10:bab6:laba-maksimum-mr-sama-dengan-mc-pps",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Syarat Laba Maksimum MR = MC",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah usaha tani cabai beroperasi di Pasar Persaingan Sempurna sebagai price taker dengan harga pasar tetap P = MR = Rp50.000/kg. Tabel berikut memuat catatan Total Revenue (TR) dan Total Cost (TC) untuk berbagai tingkat output (Q). Pada kuantitas berapakah syarat optimal MR = MC tepat terpenuhi, dan berapakah laba maksimumnya?",
    "media": {
      "type": "table",
      "title": "Skedul Penerimaan & Biaya Usaha Tani di Pasar Persaingan Sempurna",
      "caption": "Harga pasar P = MR = Rp50.000/kg (konstan).",
      "headers": [
        "Output (Q)",
        "TR (Rp)",
        "TC (Rp)",
        "MC (Rp)",
        "Laba = TR - TC"
      ],
      "rows": [
        [
          "10 kg",
          "Rp500.000",
          "Rp420.000",
          "-",
          "Rp80.000"
        ],
        [
          "11 kg",
          "Rp550.000",
          "Rp450.000",
          "Rp30.000",
          "Rp100.000"
        ],
        [
          "12 kg",
          "Rp600.000",
          "Rp490.000",
          "Rp40.000",
          "Rp110.000"
        ],
        [
          "13 kg",
          "Rp650.000",
          "Rp540.000",
          "...",
          "..."
        ],
        [
          "14 kg",
          "Rp700.000",
          "Rp605.000",
          "Rp65.000",
          "Rp95.000"
        ]
      ]
    },
    "options": [
      "Q = 11 kg dengan laba maksimum Rp100.000 karena MC paling rendah",
      "Q = 13 kg dengan MC = Rp50.000 (tepat MR = MC) dan laba maksimum Rp110.000",
      "Q = 14 kg dengan laba maksimum Rp115.000 karena penerimaan total tertinggi",
      "Q = 10 kg dengan laba maksimum Rp80.000 karena biaya total paling hemat",
      "Q = 13 kg dengan MC = Rp45.000 dan laba maksimum Rp120.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Syarat Laba Maksimum: MR = MC (saat MC menanjak). Laba = TR - TC.",
    "solution": [
      "Hitung MC pada Q = 13 kg: MC(13) = TC(13) - TC(12) = Rp540.000 - Rp490.000 = Rp50.000.",
      "Bandingkan dengan MR = P = Rp50.000: tepat pada Q = 13 kg tercapai syarat optimal MR = MC = Rp50.000.",
      "Hitung laba pada Q = 13 kg: TR - TC = Rp650.000 - Rp540.000 = Rp110.000. Jika ditambah ke Q = 14 kg, MC (Rp65.000) > MR (Rp50.000) sehingga laba turun menjadi Rp95.000."
    ]
  },
  {
    "id": "k10-cur-35",
    "conceptKey": "g10:bab6:efisiensi-monopoli-vs-pps-deadweight-loss",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip SIMAK UI / OSN — Keseimbangan Monopoli vs Persaingan Sempurna",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Kurva berikut mengilustrasikan penurunan permintaan atau pembatasan output pada pasar yang dikuasai oleh produsen monopolis dibandingkan kondisi persaingan sempurna (E1). Ketika perusahaan monopolis memaksimalkan laba dengan menetapkan output pada MR = MC sehingga harga jual lebih tinggi dan output lebih sedikit daripada persaingan sempurna, dampak kesejahteraan ekonomi yang muncul adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Ilustrasi Kontraksi Output & Kesejahteraan Pasar",
      "caption": "Perbandingan keseimbangan kompetitif E1 dengan posisi pasar ketika output menyusut.",
      "data": {
        "xLabel": "Output (Q)",
        "yLabel": "Harga & Biaya (P, MC)",
        "shift": "demand_left",
        "eq1Label": "E1 (Kompetitif)",
        "eq2Label": "Output Terbatas"
      }
    },
    "options": [
      "Surplus konsumen meningkat drastis karena monopolis tidak perlu mengeluarkan biaya iklan",
      "Harga monopoli selalu sama dengan biaya rata-rata minimum (P = AC min) dalam jangka panjang",
      "Harga monopoli berada di atas biaya marjinal (P > MC) sehingga menimbulkan hilangnya sebagian surplus masyarakat (deadweight loss)",
      "Laba ekonomi monopolis dalam jangka panjang selalu otomatis menjadi nol akibat masuknya pesaing baru",
      "Monopolis selalu memproduksi kuantitas jauh lebih banyak dibandingkan pasar persaingan sempurna"
    ],
    "answerIndex": 2,
    "formulaHint": "Persaingan Sempurna: P = MC (efisien alokatif). Monopoli: P > MR = MC (output lebih kecil, harga lebih tinggi → Deadweight Loss).",
    "solution": [
      "Pada Pasar Persaingan Sempurna, keseimbangan terjadi saat P = MC sehingga total surplus konsumen dan produsen maksimal.",
      "Pada Pasar Monopoli, kurva MR berada di bawah kurva permintaan (P > MR). Saat monopolis memproduksi di MR = MC, harga jual P menjadi lebih tinggi daripada MC dan output lebih sedikit.",
      "Pembatasan output ini menghilangkan sebagian transaksi yang sebenarnya menguntungkan masyarakat — disebut deadweight loss (beban baku inefisiensi)."
    ]
  },
  {
    "id": "k10-cur-36",
    "conceptKey": "g10:bab6:konsentrasi-pasar-cr4-oligopoli-kinked-demand",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi — Rasio Konsentrasi CR4 & Pasar Oligopoli",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut memperlihatkan pangsa pasar empat operator telekomunikasi terbesar (Op A hingga Op D) dan gabungan operator kecil lainnya di suatu negara. Berdasarkan rasio konsentrasi 4 perusahaan terbesar (CR4) dan teori Kurva Permintaan Patah (Kinked Demand Curve), kesimpulan yang tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Pangsa Pasar Industri Telekomunikasi Seluler (%)",
      "caption": "CR4 adalah jumlah pangsa pasar 4 perusahaan terbesar dalam satu industri.",
      "data": {
        "labels": [
          "Op A",
          "Op B",
          "Op C",
          "Op D",
          "Lainnya"
        ],
        "values": [
          42,
          24,
          16,
          10,
          8
        ],
        "unit": "%"
      }
    },
    "options": [
      "CR4 = 92% menandakan struktur Pasar Oligopoli ketat; harga cenderung kaku karena penurunan harga akan diikuti pesaing sementara kenaikan harga tidak diikuti pesaing",
      "CR4 = 50% menandakan struktur Pasar Persaingan Sempurna dengan kebebasan keluar-masuk pasar penuh",
      "CR4 = 92% menandakan Pasar Monopoli murni karena hanya ada satu perusahaan di seluruh industri",
      "Jika Op A menaikkan tarif paket data 25%, semua operator lain pasti serentak ikut menaikkan tarif agar pelanggan tidak berpindah",
      "Struktur ini tidak memiliki hambatan masuk karena menara BTS dan lisensi spektrum frekuensi sangat murah"
    ],
    "answerIndex": 0,
    "formulaHint": "CR4 = S1 + S2 + S3 + S4. CR4 > 60% umumnya menunjukkan struktur Oligopoli ketat dengan saling ketergantungan strategis.",
    "solution": [
      "Hitung CR4: 42% + 24% + 16% + 10% = 92% (sangat terkonsentrasi di 4 pemain utama → Pasar Oligopoli ketat).",
      "Dalam model Kurva Permintaan Patah (Paul Sweezy), jika satu operator menaikkan harga, pesaing tidak mengikuti sehingga pangsa pasarnya turun tajam (elastis di atas harga pasar).",
      "Sebaliknya, jika satu operator memotong harga, pesaing akan segera ikut memotong harga (perang harga), sehingga volume penjualan hanya naik sedikit (inelastis). Akibatnya harga oligopoli cenderung kaku (price rigidity)."
    ]
  },
  {
    "id": "k10-cur-37",
    "conceptKey": "g10:bab6:karakteristik-pasar-persaingan-monopolistik",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Kedai Kopi & Fesyen Lokal",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Industri kedai kopi kekinian dan merek pakaian lokal (local streetwear) di Indonesia merupakan contoh nyata Pasar Persaingan Monopolistik. Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Setiap pemilik kedai kopi tidak memiliki kendali sama sekali atas harga jualnya karena produknya 100% identik seperti komoditas gandum mentah.",
        "answer": false,
        "explanation": "Karena memiliki diferensiasi merek, penjual monopolistik punya sedikit kekuatan mengatur harga (kurva permintaan miring negatif, bukan horizontal)."
      },
      {
        "text": "Karena hambatan masuk pasar sangat tinggi seperti monopoli murni, perusahaan di pasar persaingan monopolistik pasti mempertahankan laba ekonomi supernormal secara permanen dalam jangka panjang.",
        "answer": false,
        "explanation": "Hambatan masuk pasar persaingan monopolistik relatif rendah, sehingga masuknya pesaing baru akan menggerus laba supernormal menjadi laba normal (laba ekonomi nol) di jangka panjang."
      },
      {
        "text": "Diferensiasi produk melalui resep rasa, kemasan, desain logo, dan suasana toko menjadi senjata utama persaingan non-harga untuk membangun loyalitas konsumen.",
        "answer": true,
        "explanation": "Produk serupa namun terdiferensiasi merupakan ciri pembeda utama pasar persaingan monopolistik."
      },
      {
        "text": "Konsumen di pasar persaingan monopolistik hanya memperoleh satu variasi produk seragam tanpa pilihan merek, kemasan, maupun inovasi layanan.",
        "answer": false,
        "explanation": "Ciri utama pasar persaingan monopolistik adalah diferensiasi produk sehingga konsumen menikmati beragam variasi rasa, desain, merek, dan inovasi layanan."
      }
    ],
    "formulaHint": "Persaingan Monopolistik: banyak penjual, produk terdiferensiasi, promosi/iklan aktif, bebas masuk-keluar → laba normal jangka panjang.",
    "solution": [
      "(1) Salah — Karena memiliki diferensiasi merek, penjual monopolistik punya sedikit kekuatan mengatur harga (kurva permintaan miring negatif, bukan horizontal).",
      "(2) Salah — Hambatan masuk pasar persaingan monopolistik relatif rendah, sehingga masuknya pesaing baru akan menggerus laba supernormal menjadi laba normal (laba ekonomi nol) di jangka panjang.",
      "(3) Benar — Produk serupa namun terdiferensiasi merupakan ciri pembeda utama pasar persaingan monopolistik.",
      "(4) Salah — Ciri utama pasar persaingan monopolistik adalah diferensiasi produk sehingga konsumen menikmati beragam variasi rasa, desain, merek, dan inovasi layanan."
    ]
  },
  {
    "id": "k10-cur-38",
    "conceptKey": "g10:bab6:analisis-pasar-monopsoni-komoditas-rakyat",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pasar Monopsoni Susu Peternak Rakyat",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Di suatu kawasan pegunungan, ratusan peternak sapi perah rakyat hanya dapat menjual susu segarnya kepada satu-satunya pabrik pengolahan susu di wilayah tersebut (struktur Pasar Monopsoni). Evaluasilah pernyataan berikut!",
    "statements": [
      {
        "text": "Posisi tawar pembeli tunggal (pabrik) sangat lemah sehingga para peternak dapat dengan mudah menetapkan harga jual susu jauh di atas harga pasar kompetitif.",
        "answer": false,
        "explanation": "Di pasar monopsoni, pembeli tunggal memiliki posisi tawar dominan sehingga justru berpotensi menekan harga beli di bawah harga pasar kompetitif."
      },
      {
        "text": "Salah satu solusi strategis bagi peternak rakyat untuk meningkatkan daya tawar di pasar monopsoni adalah membentuk koperasi peternak atau mengolah produk turunan secara kolektif.",
        "answer": true,
        "explanation": "Koperasi menyatukan pasokan ratusan peternak kecil sehingga menciptakan daya tawar kolektif (countervailing power)."
      },
      {
        "text": "Pasar monopsoni identik dengan pasar monopoli karena keduanya sama-sama hanya memiliki satu penjual tunggal di pasar.",
        "answer": false,
        "explanation": "Monopoli berarti PENJUAL tunggal, sedangkan monopsoni berarti PEMBELI tunggal dengan banyak penjual."
      }
    ],
    "formulaHint": "Monopoli = 1 Penjual (banyak pembeli). Monopsoni = 1 Pembeli (banyak penjual).",
    "solution": [
      "(1) Salah — Di pasar monopsoni, pembeli tunggal memiliki posisi tawar dominan sehingga justru berpotensi menekan harga beli di bawah harga pasar kompetitif.",
      "(2) Benar — Koperasi menyatukan pasokan ratusan peternak kecil sehingga menciptakan daya tawar kolektif (countervailing power).",
      "(3) Salah — Monopoli berarti PENJUAL tunggal, sedangkan monopsoni berarti PEMBELI tunggal dengan banyak penjual."
    ]
  },
  {
    "id": "k10-cur-39",
    "conceptKey": "g10:bab7:alur-tugas-pengawasan-terintegrasi-ojk",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: OJK & LJK)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menggambarkan mandat Otoritas Jasa Keuangan (OJK) sesuai UU No. 21 Tahun 2011 (yang diperkuat UU P2SK). Kewenangan utama OJK pada sektor jasa keuangan mencakup...",
    "media": {
      "type": "diagram_flow",
      "title": "Mandat Pengawasan Terintegrasi Otoritas Jasa Keuangan (OJK)",
      "caption": "OJK bersifat independen dan bebas campur tangan pihak lain dalam pengawasan mikroprudensial.",
      "data": {
        "steps": [
          "Regulasi LJK",
          "Pengawasan Bank",
          "Pasar Modal IKNB",
          "Lindungi Nasabah"
        ]
      }
    },
    "options": [
      "Pengaturan dan pengawasan terintegrasi atas kegiatan Perbankan (mikroprudensial), Pasar Modal, serta Industri Keuangan Non-Bank (IKNB) sekaligus edukasi dan perlindungan konsumen",
      "Mencetak dan mengedarkan uang kartal Rupiah serta menetapkan suku bunga acuan BI-Rate setiap bulan",
      "Menjamin seluruh simpanan nasabah bank hingga Rp2 miliar dan melikuidasi bank gagal secara langsung",
      "Menyusun RAPBN tahunan dan memungut pajak penghasilan dari seluruh perusahaan publik",
      "Memberikan pinjaman modal usaha berbunga rendah langsung kepada pelaku UMKM tanpa melalui bank"
    ],
    "answerIndex": 0,
    "formulaHint": "OJK = Pengaturan & pengawasan terintegrasi Perbankan, Pasar Modal, IKNB + Perlindungan Konsumen. BI = Moneter & Sistem Pembayaran. LPS = Penjaminan Simpanan.",
    "solution": [
      "Berdasarkan UU OJK, OJK menyelenggarakan sistem pengaturan dan pengawasan yang terintegrasi terhadap seluruh sektor jasa keuangan: Perbankan (mikroprudensial), Pasar Modal, dan IKNB (Asuransi, Dana Pensiun, Lembaga Pembiayaan, Fintech).",
      "Opsi B adalah wewenang Bank Indonesia; Opsi C adalah wewenang Lembaga Penjamin Simpanan (LPS); Opsi D adalah wewenang Kementerian Keuangan/DPR."
    ]
  },
  {
    "id": "k10-cur-40",
    "conceptKey": "g10:bab7:perbandingan-bank-umum-bpr-dan-lps-3t",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / Portal Resmi OJK & LPS — Perbankan & Syarat 3T",
    "source_url": "https://www.ojk.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan tabel perbandingan kegiatan usaha Bank Umum dan Bank Perekonomian Rakyat (BPR) berikut. Apabila seorang nasabah menyimpan deposito di BPR sebesar Rp500.000.000 dengan bunga sesuai tingkat bunga penjaminan LPS, pernyataan yang paling tepat mengenai layanan BPR dan penjaminan LPS adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Layanan Bank Umum vs BPR",
      "caption": "Sesuai regulasi perbankan Indonesia dan aturan LPS.",
      "headers": [
        "Jenis Layanan",
        "Bank Umum",
        "BPR"
      ],
      "rows": [
        [
          "Menghimpun tabungan & deposito",
          "Ya",
          "Ya"
        ],
        [
          "Menerima simpanan giro & cek",
          "Ya",
          "Tidak"
        ],
        [
          "Lalu lintas pembayaran (kliring/valas penuh)",
          "Ya",
          "Terbatas/Tidak"
        ],
        [
          "Menyalurkan kredit UMKM/masyarakat",
          "Ya",
          "Ya"
        ],
        [
          "Peserta penjaminan simpanan LPS",
          "Ya (wajib)",
          "Ya (wajib)"
        ]
      ]
    },
    "options": [
      "BPR dilarang menerima deposito berjangka dan hanya boleh menyalurkan dana hibah sosial",
      "Simpanan di BPR sama sekali tidak dijamin LPS karena LPS hanya menjamin bank umum milik negara (BUMN)",
      "BPR bebas menerbitkan kartu kredit internasional, rekening giro, dan transaksi valas tanpa batas seperti bank devisa",
      "Syarat 3T LPS berarti simpanan harus berjangka minimal 3 tahun dan bunga di atas 10% per tahun",
      "Simpanan deposito nasabah di BPR tetap dijamin LPS selama memenuhi syarat 3T (Tercatat pada pembukuan bank, Tingkat bunga tidak melebihi batas LPS, dan Tidak terindikasi fraud/merugikan bank), meskipun BPR tidak membuka rekening giro"
    ],
    "answerIndex": 4,
    "formulaHint": "BPR tidak menerima simpanan giro dan tidak melakukan usaha perasuransian, tetapi WAJIB ikut penjaminan LPS (maks Rp2 miliar/nasabah/bank dengan syarat 3T).",
    "solution": [
      "Baik Bank Umum maupun BPR wajib menjadi peserta penjaminan simpanan Lembaga Penjamin Simpanan (LPS) dengan batas penjaminan hingga Rp2 miliar per nasabah per bank.",
      "Agar simpanan layak bayar oleh LPS, harus memenuhi syarat 3T: (1) Tercatat dalam pembukuan bank, (2) Tingkat bunga yang diterima tidak melebihi tingkat bunga penjaminan LPS, dan (3) Tidak melakukan tindakan yang merugikan bank (misalnya kredit macet/fraud).",
      "Perbedaan utamanya, BPR tidak menyediakan layanan simpanan giro/penciptaan uang giral sebagaimana Bank Umum."
    ]
  },
  {
    "id": "k10-cur-41",
    "conceptKey": "g10:bab7:return-investasi-saham-capital-gain-dividen",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / Literasi Pasar Modal BEI — Imbal Hasil Saham",
    "source_url": "https://www.ojk.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik berikut menampilkan pergerakan harga penutupan tahunan saham PT Nusantara Energi (Rp/lembar) di Bursa Efek Indonesia. Pada tahun 2023, Ibu Ratna membeli 20 lot saham tersebut (1 lot = 100 lembar) di harga Rp2.000/lembar. Pada tahun 2025, ia menjual seluruh sahamnya di harga Rp2.500/lembar setelah menerima dividen tunai total Rp100/lembar. Berapakah total imbal hasil (capital gain + dividen) dan persentase keuntungan terhadap modal awalnya (abaikan biaya transaksi)?",
    "media": {
      "type": "chart_line",
      "title": "Tren Harga Saham PT Nusantara Energi (Rp/Lembar)",
      "caption": "1 lot saham di Bursa Efek Indonesia = 100 lembar saham.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          1600,
          1850,
          2000,
          2250,
          2500
        ],
        "unit": "",
        "yLabel": "Harga (Rp)"
      }
    },
    "options": [
      "Total keuntungan Rp1.000.000 (25%) hanya berasal dari selisih harga jual",
      "Total keuntungan Rp1.200.000 (30%) terdiri atas capital gain Rp1.000.000 dan dividen Rp200.000",
      "Total keuntungan Rp1.200.000 (24%) dihitung dari harga jual tahun 2025",
      "Total keuntungan Rp600.000 (15%) karena 1 lot hanya bernilai 50 lembar",
      "Total keuntungan Rp120.000 (3%) karena dividen mengurangi nilai modal awal"
    ],
    "answerIndex": 1,
    "formulaHint": "Jumlah lembar = Lot × 100; Capital Gain = (Harga Jual - Harga Beli) × Lembar; Total Return (%) = (Total Untung ÷ Modal Awal) × 100%.",
    "solution": [
      "Hitung jumlah lembar saham: 20 lot × 100 lembar = 2.000 lembar.",
      "Hitung modal pembelian tahun 2023: 2.000 × Rp2.000 = Rp4.000.000.",
      "Hitung Capital Gain: (Rp2.500 - Rp2.000) × 2.000 = Rp500 × 2.000 = Rp1.000.000.",
      "Hitung Dividen Tunai: Rp100 × 2.000 = Rp200.000. Total keuntungan = Rp1.000.000 + Rp200.000 = Rp1.200.000, atau (Rp1.200.000 ÷ Rp4.000.000) × 100% = 30%."
    ]
  },
  {
    "id": "k10-cur-42",
    "conceptKey": "g10:bab7:gap-literasi-dan-inklusi-keuangan-snlik-ojk",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Data SNLIK OJK & Risiko Pinjol Ilegal",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut membandingkan Indeks Inklusi Keuangan (akses kepemilikan produk keuangan) dengan Indeks Literasi Keuangan (pemahaman risiko, biaya, dan hak/kewajiban) pada dua periode survei nasional. Risiko utama yang muncul apabila tingkat inklusi melonjak jauh lebih cepat dibandingkan tingkat literasi keuangan masyarakat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Indeks Literasi vs Inklusi Keuangan Nasional (%)",
      "caption": "Ilustrasi tren gap literasi-inklusi keuangan berdasarkan survei literasi OJK.",
      "data": {
        "labels": [
          "Lit 2019",
          "Ink 2019",
          "Lit 2022",
          "Ink 2022"
        ],
        "values": [
          38,
          76,
          50,
          85
        ],
        "unit": "%"
      }
    },
    "options": [
      "Seluruh transaksi keuangan digital di Indonesia akan otomatis bebas dari kejahatan siber dan penipuan",
      "Bank umum akan menutup seluruh kantor cabang karena tidak ada lagi nasabah yang memiliki rekening tabungan",
      "Masyarakat mudah mengakses layanan keuangan digital namun rentan terjebak pinjaman online (pinjol) ilegal, investasi bodong, dan gagal bayar akibat kurang memahami bunga serta risiko",
      "Masyarakat menolak menggunakan uang kartal dan beralih ke sistem barter tradisional",
      "Imbal hasil seluruh reksa dana dan obligasi pemerintah turun menjadi nol persen"
    ],
    "answerIndex": 2,
    "formulaHint": "Inklusi = akses produk keuangan; Literasi = pengetahuan, keterampilan & sikap bijak mengelola risiko keuangan.",
    "solution": [
      "Pada 2022 terlihat masih ada kesenjangan (gap) sebesar 35 poin persen antara inklusi (85%) dan literasi (50%).",
      "Artinya banyak warga sudah memiliki rekening/dompet digital atau akses kredit, tetapi belum sepenuhnya memahami perhitungan bunga majemuk, denda, legalitas izin OJK, dan profil risiko investasi.",
      "Kondisi ini meningkatkan kerentanan terhadap jeratan pinjol ilegal, skema ponzi/investasi bodong, dan konsumsi impulsif paylater."
    ]
  },
  {
    "id": "k10-cur-43",
    "conceptKey": "g10:bab7:pencocokan-produk-iknb-asuransi-pegadaian-leasing",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pemilihan Layanan IKNB untuk UMKM",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Empat warga memiliki kebutuhan keuangan yang berbeda dan mendatangi Industri Keuangan Non-Bank (IKNB) seperti tercantum pada tabel berikut. Pasangan antara kebutuhan nasabah dan lembaga IKNB yang paling tepat ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Kebutuhan Keuangan Warga & Pilihan Lembaga IKNB",
      "caption": "Evaluasi kesesuaian fungsi utama tiap lembaga keuangan non-bank.",
      "headers": [
        "No",
        "Kebutuhan Keuangan Nasabah",
        "Lembaga IKNB yang Dipilih"
      ],
      "rows": [
        [
          "(1)",
          "Butuh dana cepat Rp8 juta dengan menjaminkan perhiasan emas tanpa menjualnya",
          "Pegadaian"
        ],
        [
          "(2)",
          "Ingin mengalihkan risiko biaya kerugian akibat kebakaran gudang toko",
          "Perusahaan Asuransi Umum"
        ],
        [
          "(3)",
          "Menyiapkan penghasilan berkala secara terencana setelah memasuki usia pensiun",
          "Perusahaan Pembiayaan (Leasing)"
        ],
        [
          "(4)",
          "Membutuhkan pengadaan 2 unit mobil boks pengiriman melalui skema sewa guna usaha",
          "Dana Pensiun"
        ]
      ]
    },
    "options": [
      "(3) dan (4)",
      "(1) dan (3)",
      "(2) dan (4)",
      "(1) dan (2)",
      "(1), (2), dan (3)"
    ],
    "answerIndex": 3,
    "formulaHint": "Pegadaian = kredit hukum gadai agunan; Asuransi = pengalihan risiko lewat premi; Dana Pensiun = jaminan hari tua; Leasing = sewa guna usaha barang modal.",
    "solution": [
      "(1) Tepat: Pegadaian menyalurkan pinjaman cepat beragunan barang bergerak (emas/elektronik/BPKB) tanpa melepas kepemilikan.",
      "(2) Tepat: Asuransi Umum (kerugian) berfungsi mengalihkan risiko finansial kebakaran/kerusakan aset melalui pembayaran premi.",
      "(3) dan (4) tertukar: jaminan penghasilan hari tua adalah fungsi Dana Pensiun, sedangkan pembiayaan pengadaan kendaraan operasional secara sewa guna usaha adalah fungsi Perusahaan Pembiayaan (Leasing)."
    ]
  },
  {
    "id": "k10-cur-44",
    "conceptKey": "g10:bab7:evaluasi-legalitas-investasi-2l-dan-sro-pasar-modal",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OJK & BEI — Prinsip 2L & Struktur Pasar Modal Indonesia",
    "source_url": "https://www.ojk.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Evaluasilah kebenaran pernyataan mengenai prinsip keamanan investasi dan kelembagaan Pasar Modal Indonesia berikut ini!",
    "statements": [
      {
        "text": "Prinsip 2L dari OJK (Legal dan Logis) mengingatkan calon investor untuk memastikan perusahaan memiliki izin resmi sekaligus mewaspadai janji imbal hasil tetap 20% per bulan tanpa risiko.",
        "answer": true,
        "explanation": "Janji imbal hasil ekstrem tetap tanpa risiko melanggar prinsip \"Logis\" dan menjadi ciri khas investasi bodong/ponzi."
      },
      {
        "text": "Di Pasar Modal Indonesia, Bank Indonesia, LPS, dan Kementerian Perdagangan merupakan tiga lembaga Self-Regulatory Organization (SRO) penyelenggara transaksi bursa.",
        "answer": false,
        "explanation": "Tiga lembaga Self-Regulatory Organization (SRO) di Pasar Modal Indonesia adalah Bursa Efek Indonesia (BEI), KPEI (Kliring dan Penjaminan), dan KSEI (Kustodian Sentral)."
      },
      {
        "text": "Obligasi Negara Ritel (ORI/SBR) memberikan risiko fluktuasi harga yang lebih tinggi daripada saham gorengan karena kupon bunganya tidak dijamin undang-undang.",
        "answer": false,
        "explanation": "Sebaliknya, pembayaran kupon dan pokok SBN/ORI dijamin penuh oleh negara melalui UU SUN sehingga risikonya jauh lebih rendah dibanding saham."
      },
      {
        "text": "Reksa dana cocok bagi investor pemula bermodal terbatas karena dana dikelola secara terdiversifikasi oleh Manajer Investasi berizin OJK.",
        "answer": true,
        "explanation": "Reksa dana memungkinkan diversifikasi ke banyak instrumen oleh Manajer Investasi profesional mulai dari nominal kecil."
      }
    ],
    "formulaHint": "SRO Pasar Modal = BEI + KPEI + KSEI. Prinsip anti-penipuan OJK = 2L (Legal & Logis). Hubungan risiko-return = High Risk, High Return.",
    "solution": [
      "(1) Benar — Janji imbal hasil ekstrem tetap tanpa risiko melanggar prinsip \"Logis\" dan menjadi ciri khas investasi bodong/ponzi.",
      "(2) Salah — Tiga lembaga Self-Regulatory Organization (SRO) di Pasar Modal Indonesia adalah Bursa Efek Indonesia (BEI), KPEI (Kliring dan Penjaminan), dan KSEI (Kustodian Sentral).",
      "(3) Salah — Sebaliknya, pembayaran kupon dan pokok SBN/ORI dijamin penuh oleh negara melalui UU SUN sehingga risikonya jauh lebih rendah dibanding saham.",
      "(4) Benar — Reksa dana memungkinkan diversifikasi ke banyak instrumen oleh Manajer Investasi profesional mulai dari nominal kecil."
    ]
  },
  {
    "id": "k10-cur-45",
    "conceptKey": "g10:bab8:tiga-pilar-tugas-bank-indonesia-stabilitas-rupiah",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 8: Bank Sentral)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan mekanisme kerja Bank Indonesia dalam menjalankan tujuan tunggalnya, yaitu mencapai dan memelihara kestabilan nilai Rupiah (terhadap barang/jasa serta terhadap mata uang negara lain). Tiga pilar tugas utama Bank Indonesia untuk mewujudkan tujuan tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Transmisi Kebijakan Bank Indonesia Menjaga Nilai Rupiah",
      "caption": "Kestabilan nilai Rupiah mencakup inflasi terkendali dan kurs stabil.",
      "data": {
        "diagramKind": "policy_flow",
        "instrument": "3 Pilar Tugas BI",
        "channel": "Moneter & Bayar",
        "impact": "Rupiah Stabil"
      }
    },
    "options": [
      "Menjamin seluruh dana deposito nasabah hingga Rp2 miliar serta menjual polis asuransi jiwa negara",
      "Menghimpun tabungan rumah tangga, menyalurkan KPR bersubsidi, dan memungut pajak pertambahan nilai",
      "Mengawasi kesehatan individual setiap BPR, menerbitkan izin perusahaan asuransi, dan mengelola Bursa Efek Indonesia",
      "Menyusun anggaran APBD daerah, membangun jalan tol nasional, dan menetapkan harga eceran tertinggi beras",
      "Menetapkan dan melaksanakan kebijakan moneter, mengatur dan menjaga kelancaran sistem pembayaran, serta menjaga stabilitas sistem keuangan (makroprudensial)"
    ],
    "answerIndex": 4,
    "formulaHint": "3 Pilar Tugas BI: (1) Kebijakan Moneter, (2) Sistem Pembayaran, (3) Makroprudensial / Stabilitas Sistem Keuangan.",
    "solution": [
      "Sesuai UU Bank Indonesia dan penguatan UU P2SK, Bank Indonesia memiliki tujuan menjaga stabilitas nilai Rupiah dan mendukung pertumbuhan ekonomi berkelanjutan.",
      "Tiga pilar tugas utamanya meliputi: perumusan & pelaksanaan kebijakan moneter, pengaturan & penyelenggaraan sistem pembayaran (termasuk pengedaran uang Rupiah), serta kebijakan makroprudensial untuk stabilitas sistem keuangan.",
      "Pengawasan mikroprudensial bank/IKNB/Pasar Modal berada di OJK, sedangkan penjaminan simpanan berada di LPS."
    ]
  },
  {
    "id": "k10-cur-46",
    "conceptKey": "g10:bab8:perbandingan-bi-rtgs-sknbi-bi-fast-qris",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Portal Resmi Bank Indonesia — Arsitektur Sistem Pembayaran",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut membandingkan empat infrastruktur sistem pembayaran nontunai yang dikelola dan diatur Bank Indonesia. Apabila seorang distributor bahan bangunan ingin mentransfer dana sebesar Rp450.000.000 antarbank secara seketika (real-time) dengan kepastian penyelesaian akhir (final settlement) tinggi, serta seorang pemilik warung ingin menerima pembayaran ritel Rp35.000 lintas aplikasi dompet digital, pasangan kanal yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Infrastruktur Sistem Pembayaran Nasional",
      "caption": "Standar layanan pembayaran nontunai Bank Indonesia.",
      "headers": [
        "Kanal",
        "Segmen Nilai",
        "Waktu Proses",
        "Karakteristik Utama"
      ],
      "rows": [
        [
          "BI-RTGS",
          "Nilai besar (>Rp100 juta)",
          "Real-time (seketika)",
          "Penyelesaian bruto transaksi penting"
        ],
        [
          "SKNBI",
          "Ritel & kliring warkat",
          "Berkala (batch)",
          "Kliring cek, bilyet giro & transfer berkala"
        ],
        [
          "BI-FAST",
          "Ritel hingga Rp250 juta",
          "Real-time 24/7",
          "Biaya maks Rp2.500, proxy nomor HP/email"
        ],
        [
          "QRIS",
          "Ritel mikro s.d. Rp10 juta",
          "Real-time 24/7",
          "1 kode QR standar lintas bank & e-wallet"
        ]
      ]
    },
    "options": [
      "QRIS untuk transfer Rp450.000.000 sekali pindai dan SKNBI untuk pembelian kopi Rp35.000",
      "BI-FAST untuk transfer Rp450.000.000 sekali kirim dan BI-RTGS untuk transaksi warung Rp35.000",
      "SKNBI untuk transfer seketika Rp450.000.000 dan BI-RTGS untuk pembayaran warung Rp35.000",
      "BI-RTGS untuk transfer Rp450.000.000 dan QRIS untuk transaksi warung Rp35.000",
      "BI-FAST untuk transfer Rp450.000.000 sekaligus dan kliring cek fisik untuk belanja warung"
    ],
    "answerIndex": 3,
    "formulaHint": "BI-RTGS = transaksi bernilai besar (>Rp100 juta) & real-time; BI-FAST = transfer ritel 24/7 maks Rp250 juta/transaksi; QRIS = standar QR pembayaran ritel lintas aplikasi.",
    "solution": [
      "Transaksi Rp450.000.000 melampaui batas satu kali transaksi BI-FAST (maks Rp250 juta) dan termasuk transaksi bernilai besar (>Rp100 juta), sehingga paling tepat menggunakan BI-RTGS (Real Time Gross Settlement).",
      "Pembayaran ritel Rp35.000 lintas bank/dompet digital paling praktis menggunakan QRIS (Quick Response Code Indonesian Standard) yang hanya butuh satu kode QR untuk semua aplikasi."
    ]
  },
  {
    "id": "k10-cur-47",
    "conceptKey": "g10:bab8:pertumbuhan-transaksi-qris-efisiensi-umkm",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Adopsi QRIS UMKM & Digitalisasi Pembayaran",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan tren lonjakan volume transaksi tahunan QRIS (dalam miliar transaksi) pada periode 2021–2025. Bagi pelaku UMKM kuliner dan ritel, manfaat ekonomi paling signifikan dari pesatnya adopsi QRIS tersebut adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Volume Transaksi Tahunan QRIS (Miliar Transaksi)",
      "caption": "Ilustrasi pertumbuhan pembayaran digital berbasis QRIS di Indonesia.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          0.4,
          1,
          2.2,
          4.6,
          7.8
        ],
        "unit": " M",
        "yLabel": "Miliar Trx"
      }
    },
    "options": [
      "Menghentikan seluruh aktivitas transfer antarbank melalui BI-RTGS dan SKNBI",
      "Menghapus kewajiban UMKM untuk mencatat persediaan barang dan biaya operasional",
      "Membuat uang kartal Rupiah tidak lagi sah sebagai alat pembayaran di seluruh Indonesia",
      "Menjamin setiap pedagang QRIS bebas dari persaingan harga dengan toko sekitar",
      "Menghilangkan kendala uang kembalian, menekan risiko uang palsu, serta membangun jejak pembukuan digital yang memudahkan UMKM memperoleh pembiayaan bank (credit scoring)"
    ],
    "answerIndex": 4,
    "formulaHint": "QRIS meningkatkan efisiensi transaksi (cepat, akurat, bebas uang palsu) dan inklusi kredit UMKM melalui riwayat arus kas digital.",
    "solution": [
      "Pembayaran melalui QRIS memproses nominal persis tanpa repot mencari uang kembalian dan terhindar dari risiko menerima uang kertas palsu.",
      "Setiap penjualan terekam otomatis secara digital sehingga menjadi bukti riwayat arus kas (credit history) yang membantu UMKM lebih mudah mengakses kredit produktif dari bank.",
      "Uang kartal Rupiah tetap sah sebagai alat pembayaran; QRIS hadir melengkapi ekosistem pembayaran nontunai."
    ]
  },
  {
    "id": "k10-cur-48",
    "conceptKey": "g10:bab8:fungsi-asli-turunan-dan-nilai-uang",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Ekonomi SMA — Fungsi Uang & Nilai Nominal vs Intrinsik",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Perhatikan tabel contoh aktivitas penggunaan uang dalam kehidupan sehari-hari berikut. Aktivitas yang menunjukkan FUNGSI ASLI uang (alat tukar dan satuan hitung) secara tepat ditunjukkan oleh nomor...",
    "media": {
      "type": "table",
      "title": "Identifikasi Fungsi Uang dalam Aktivitas Ekonomi",
      "caption": "Bedakan fungsi asli (primer) dengan fungsi turunan (sekunder) uang.",
      "headers": [
        "No",
        "Aktivitas Ekonomi Menggunakan Uang"
      ],
      "rows": [
        [
          "(1)",
          "Siti membayar Rp25.000 secara tunai untuk membeli satu paket buku tulis di koperasi"
        ],
        [
          "(2)",
          "Toko mencantumkan label harga tas Rp180.000 dan sepatu Rp360.000 untuk membandingkan nilainya"
        ],
        [
          "(3)",
          "Pak Arman menyisihkan Rp2.000.000/bulan ke deposito untuk biaya kuliah anaknya 5 tahun lagi"
        ],
        [
          "(4)",
          "Bu Dini menjual rumah di Bandung lalu membelikannya tanah di Yogyakarta sebagai pemindah kekayaan"
        ]
      ]
    },
    "options": [
      "(3) dan (4)",
      "(1) dan (3)",
      "(2) dan (3)",
      "(2) dan (4)",
      "(1) dan (2)"
    ],
    "answerIndex": 4,
    "formulaHint": "Fungsi Asli Uang (2): Alat tukar (medium of exchange) & Satuan hitung (unit of account). Fungsi Turunan: penyimpan nilai, pembayaran sah/utang, pemindah kekayaan.",
    "solution": [
      "(1) Membeli buku tulis dengan uang adalah fungsi asli sebagai alat tukar (medium of exchange).",
      "(2) Mencantumkan label harga untuk mengukur dan membandingkan nilai barang adalah fungsi asli sebagai satuan hitung (unit of account).",
      "(3) Menabung/deposito adalah fungsi turunan sebagai alat penyimpan nilai (store of value), dan (4) adalah fungsi turunan sebagai alat pemindah kekayaan."
    ]
  },
  {
    "id": "k10-cur-49",
    "conceptKey": "g10:bab8:uang-elektronik-chip-vs-server-keamanan-digital",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Uang Elektronik Chip vs Server",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam ekosistem pembayaran modern, masyarakat mengenal uang elektronik berbasis chip (kartu tap tol/KRL) dan berbasis server (aplikasi dompet digital di ponsel). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Saldo uang elektronik berbasis chip (kartu tap tol/KRL) wajib menggunakan koneksi internet aktif di ponsel pengguna setiap kali ditempelkan pada mesin pembaca gerbang.",
        "answer": false,
        "explanation": "Saldo uang elektronik berbasis chip tersimpan langsung di dalam cip kartu sehingga transaksi gerbang tol/KRL berjalan cepat secara offline tanpa internet di ponsel."
      },
      {
        "text": "Apabila kartu uang elektronik berbasis chip (unregistered) hilang, pemblokiran saldo secara langsung sangat sulit dilakukan dan saldo dapat dipakai penemu kartu.",
        "answer": true,
        "explanation": "Karena saldo tersimpan di cip fisik kartu dan umumnya tanpa PIN, kartu yang hilang berisiko seperti kehilangan uang tunai."
      },
      {
        "text": "Uang elektronik (e-money) identik dengan kartu kredit karena pengguna bisa berbelanja memakai dana pinjaman bank yang dibayar bulan depan.",
        "answer": false,
        "explanation": "E-money bersifat prabayar (prepaid — harus diisi saldo lebih dulu), sedangkan kartu kredit bersifat pascabayar (pinjaman/kredit bank)."
      },
      {
        "text": "Uang elektronik berbasis server (e-wallet) umumnya dilindungi autentikasi PIN/biometrik dan kode OTP sehingga lebih mudah diblokir jika ponsel hilang.",
        "answer": true,
        "explanation": "Data saldo e-wallet tercatat di server penerbit dan dilindungi kredensial akun."
      }
    ],
    "formulaHint": "E-money = prabayar (chip: cepat/offline, risiko fisik; server: butuh internet, terlindungi PIN/OTP). Kartu kredit = fasilitas pinjaman pascabayar.",
    "solution": [
      "(1) Salah — Saldo uang elektronik berbasis chip tersimpan langsung di dalam cip kartu sehingga transaksi gerbang tol/KRL berjalan cepat secara offline tanpa internet di ponsel.",
      "(2) Benar — Karena saldo tersimpan di cip fisik kartu dan umumnya tanpa PIN, kartu yang hilang berisiko seperti kehilangan uang tunai.",
      "(3) Salah — E-money bersifat prabayar (prepaid — harus diisi saldo lebih dulu), sedangkan kartu kredit bersifat pascabayar (pinjaman/kredit bank).",
      "(4) Benar — Data saldo e-wallet tercatat di server penerbit dan dilindungi kredensial akun."
    ]
  },
  {
    "id": "k10-cur-50",
    "conceptKey": "g10:bab8:pembagian-kewenangan-bi-makroprudensial-vs-ojk",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / BI — Makroprudensial vs Mikroprudensial",
    "source_url": "https://www.bi.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Stabilitas Sistem Keuangan Indonesia dijaga melalui koordinasi Komite Stabilitas Sistem Keuangan (KSSK) yang melibatkan Kemenkeu, Bank Indonesia, OJK, dan LPS. Evaluasilah pembagian kewenangan berikut!",
    "statements": [
      {
        "text": "Kebijakan makroprudensial Bank Indonesia berfokus mencegah risiko sistemik pada keseluruhan sistem keuangan, misalnya melalui pengaturan rasio uang muka kredit properti (LTV/FTV).",
        "answer": true,
        "explanation": "Makroprudensial menjaga stabilitas sistemik secara agregat, bukan sekadar kesehatan satu bank individual."
      },
      {
        "text": "Fungsi Lender of the Last Resort (LoLR) dijalankan oleh Otoritas Jasa Keuangan (OJK) dengan memberikan hibah tunai tanpa agunan kepada seluruh bank yang bermasalah.",
        "answer": false,
        "explanation": "Fungsi Lender of the Last Resort (LoLR) merupakan mandat Bank Indonesia berupa fasilitas pembiayaan likuiditas jangka pendek beragunan kepada bank yang sehat namun kesulitan likuiditas sementara."
      },
      {
        "text": "Pemeriksaan kepatuhan tingkat kesehatan modal (CAR) dan tata kelola masing-masing bank secara individual (mikroprudensial) merupakan kewenangan eksklusif Kementerian Keuangan, bukan OJK.",
        "answer": false,
        "explanation": "Pengawasan mikroprudensial atas tingkat kesehatan modal (CAR), likuiditas, dan tata kelola masing-masing bank secara individual merupakan kewenangan OJK."
      },
      {
        "text": "Bank Indonesia berwenang langsung memberikan pinjaman tanpa bunga kepada perusahaan swasta ritel yang bangkrut akibat kalah bersaing.",
        "answer": false,
        "explanation": "BI adalah bank-nya para bank (bankers' bank) dan tidak menyalurkan kredit komersial langsung kepada korporasi swasta non-bank."
      }
    ],
    "formulaHint": "BI = Makroprudensial (sistemik) + LoLR ke perbankan. OJK = Mikroprudensial (kesehatan tiap lembaga). LPS = Penjaminan & resolusi bank gagal.",
    "solution": [
      "(1) Benar — Makroprudensial menjaga stabilitas sistemik secara agregat, bukan sekadar kesehatan satu bank individual.",
      "(2) Salah — Fungsi Lender of the Last Resort (LoLR) merupakan mandat Bank Indonesia berupa fasilitas pembiayaan likuiditas jangka pendek beragunan kepada bank yang sehat namun kesulitan likuiditas sementara.",
      "(3) Salah — Pengawasan mikroprudensial atas tingkat kesehatan modal (CAR), likuiditas, dan tata kelola masing-masing bank secara individual merupakan kewenangan OJK.",
      "(4) Salah — BI adalah bank-nya para bank (bankers' bank) dan tidak menyalurkan kredit komersial langsung kepada korporasi swasta non-bank."
    ]
  },
  {
    "id": "k10-cur-51",
    "conceptKey": "g10:bab9:perbandingan-perum-persero-bumd-bums",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 9: Badan Usaha)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut merangkum ciri kepemilikan modal, status hukum, dan orientasi usaha tiga bentuk badan usaha di Indonesia. Pasangan nama bentuk badan usaha yang tepat untuk Kolom X, Y, dan Z secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Karakteristik Bentuk Badan Usaha",
      "caption": "Sesuai UU BUMN dan ketentuan hukum badan usaha di Indonesia.",
      "headers": [
        "Aspek",
        "Badan Usaha X",
        "Badan Usaha Y",
        "Badan Usaha Z"
      ],
      "rows": [
        [
          "Kepemilikan Modal",
          "100% Negara, tidak terbagi atas saham",
          "Minimal 51% saham dimiliki Negara",
          "Seluruh modal dari swasta (terbagi saham)"
        ],
        [
          "Tujuan Utama",
          "Pelayanan kemanfaatan umum (public service)",
          "Mengejar keuntungan & pelayanan publik",
          "Memaksimalkan nilai & laba pemegang saham"
        ],
        [
          "Contoh Nyata",
          "Perum Bulog / Perum Damri",
          "PT PLN / PT Bank Mandiri Tbk",
          "PT Indofood / PT Astra International Tbk"
        ]
      ]
    },
    "options": [
      "Koperasi Produsen, BUMD, dan BUMN Persero",
      "BUMD, BUMN Perum, dan Persekutuan Komanditer (CV)",
      "BUMN Persero, BUMN Perum, dan Firma (Fa)",
      "BUMN Perum, BUMN Persero, dan BUMS Perseroan Terbatas (PT)",
      "BUMS PT, BUMN Perum, dan BUMD"
    ],
    "answerIndex": 3,
    "formulaHint": "Perum: modal 100% negara tidak terbagi saham, fokus layanan publik. Persero: PT dengan >=51% saham milik negara, berorientasi laba.",
    "solution": [
      "Badan Usaha X (modal 100% negara, tidak terbagi atas saham, fokus pelayanan umum seperti Bulog/Damri) adalah BUMN berbentuk Perum (Perusahaan Umum).",
      "Badan Usaha Y (modal terbagi atas saham dengan minimal 51% milik negara, mengejar laba seperti PT PLN/Bank Mandiri) adalah BUMN berbentuk Persero.",
      "Badan Usaha Z (modal swasta terbagi atas saham, tanggung jawab terbatas) adalah BUMS berbentuk Perseroan Terbatas (PT)."
    ]
  },
  {
    "id": "k10-cur-52",
    "conceptKey": "g10:bab9:penggabungan-usaha-merger-holding-vs-kartel",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Merger, Holding Company & Larangan Kartel",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut menggambarkan proses pembentukan Holding BUMN (misalnya Holding Ultra Mikro atau Holding Pertambangan) untuk meningkatkan efisiensi dan skala usaha. Perbedaan prinsipil antara pembentukan Holding Company / Merger legal dibandingkan Kartel adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Sinergi Pembentukan Holding Company BUMN",
      "caption": "Konsolidasi strategis untuk efisiensi rantai pasok dan penguatan permodalan.",
      "data": {
        "steps": [
          "Anak Usaha Sejenis",
          "Induk Holding",
          "Efisiensi Biaya",
          "Daya Saing Global"
        ]
      }
    },
    "options": [
      "Pada Holding Company, seluruh anak perusahaan otomatis kehilangan badan hukumnya dan berganti nama menjadi satu merek tunggal",
      "Kartel diwajibkan oleh KPPU untuk melindungi konsumen dari harga murah, sedangkan Merger selalu dilarang hukum",
      "Holding dan Merger adalah penggabungan struktur kepemilikan secara terbuka dan legal di bawah regulasi untuk efisiensi, sedangkan Kartel adalah persekongkolan diam-diam antarpesaing untuk mengatur harga/kuota yang dilarang UU Persaingan Usaha",
      "Merger dan Kartel memiliki status hukum yang sama karena keduanya meniadakan seluruh pajak perusahaan",
      "Holding Company hanya boleh dibentuk oleh perusahaan perorangan tanpa kepemilikan saham mayoritas"
    ],
    "answerIndex": 2,
    "formulaHint": "Merger/Akuisisi/Holding = konsolidasi korporasi legal (diawasi KPPU agar tidak memonopoli). Kartel = perjanjian kolusif penetapan harga/wilayah yang merugikan konsumen (dilarang UU No. 5/1999).",
    "solution": [
      "Holding Company menyatukan kendali strategis melalui kepemilikan saham mayoritas oleh perusahaan induk sementara anak usaha tetap berbadan hukum terpisah demi efisiensi dan sinergi permodalan.",
      "Merger menggabungkan dua atau lebih perusahaan di mana satu badan hukum dipertahankan dan wajib melapor ke KPPU jika melampaui ambang batas aset/omzet.",
      "Sebaliknya, Kartel adalah kolusi antarperusahaan independen untuk mematok harga tinggi atau membagi wilayah pasar sehingga merugikan konsumen dan dilarang keras UU Larangan Praktik Monopoli."
    ]
  },
  {
    "id": "k10-cur-53",
    "conceptKey": "g10:bab9:sekutu-komplementer-komanditer-cv-dan-pt",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pendirian CV vs PT bagi Wirausaha Muda",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tiga alumni SMA mendirikan usaha agensi kreatif dan sedang membandingkan risiko hukum antara Persekutuan Komanditer (CV), Firma (Fa), dan Perseroan Terbatas (PT). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Pada Firma (Fa), setiap sekutu memiliki tanggung jawab terbatas sehingga harta pribadi para sekutu selalu aman dari tuntutan kreditor perusahaan.",
        "answer": false,
        "explanation": "Firma bukan badan hukum terpisah; seluruh sekutu Firma menanggung kewajiban secara tanggung-renteng (tidak terbatas hingga harta pribadi)."
      },
      {
        "text": "Pada CV, sekutu aktif (komplementer) tidak ikut mengelola operasional usaha dan tanggung jawabnya terbatas hanya sebesar modal yang disetor.",
        "answer": false,
        "explanation": "Pada CV, sekutu aktif (komplementer) justru mengelola operasional harian usaha dan menanggung tanggung jawab tidak terbatas hingga harta pribadi; yang terbatas adalah sekutu pasif (komanditer)."
      },
      {
        "text": "Pada CV, sekutu pasif (komanditer) hanya menyetorkan modal tanpa ikut mengurus operasional harian dan tanggung jawabnya terbatas sebesar modal yang disetor.",
        "answer": true,
        "explanation": "Sekutu komanditer menikmati tanggung jawab terbatas selama tidak melanggar aturan ikut campur pengurusan eksternal."
      },
      {
        "text": "Pada Perseroan Terbatas (PT), terdapat pemisahan kekayaan yang tegas antara harta pribadi pemegang saham dan aset perusahaan karena PT merupakan badan hukum mandiri.",
        "answer": true,
        "explanation": "Pemisahan harta (limited liability) adalah keunggulan utama PT sehingga lebih mudah menarik investor besar."
      }
    ],
    "formulaHint": "CV: Sekutu Aktif (tanggung jawab tak terbatas) + Sekutu Pasif (terbatas modal). Firma: tanggung-renteng tak terbatas. PT: badan hukum, tanggung jawab terbatas saham.",
    "solution": [
      "(1) Salah — Firma bukan badan hukum terpisah; seluruh sekutu Firma menanggung kewajiban secara tanggung-renteng (tidak terbatas hingga harta pribadi).",
      "(2) Salah — Pada CV, sekutu aktif (komplementer) justru mengelola operasional harian usaha dan menanggung tanggung jawab tidak terbatas hingga harta pribadi; yang terbatas adalah sekutu pasif (komanditer).",
      "(3) Benar — Sekutu komanditer menikmati tanggung jawab terbatas selama tidak melanggar aturan ikut campur pengurusan eksternal.",
      "(4) Benar — Pemisahan harta (limited liability) adalah keunggulan utama PT sehingga lebih mudah menarik investor besar."
    ]
  },
  {
    "id": "k10-cur-54",
    "conceptKey": "g10:bab9:peran-strategis-bumn-bumd-umkm-perekonomian",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Sinergi BUMN, BUMD & BUMS/UMKM Nasional",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perekonomian Indonesia ditopang secara sinergis oleh BUMN, BUMD, BUMS (termasuk UMKM), dan Koperasi. Evaluasilah kebenaran pernyataan mengenai peran strategis masing-masing pelaku usaha berikut!",
    "statements": [
      {
        "text": "BUMD seperti PDAM (Perusahaan Umum Daerah Air Minum) dan Bank Pembangunan Daerah (BPD) berperan melayani kebutuhan dasar warga sekaligus menjadi sumber Pendapatan Asli Daerah (PAD).",
        "answer": true,
        "explanation": "BUMD didirikan pemerintah daerah untuk pelayanan publik lokal dan kontribusi dividen ke APBD/PAD."
      },
      {
        "text": "Keberadaan BUMS dilarang beroperasi di Indonesia karena seluruh kegiatan perdagangan barang konsumsi wajib dimonopoli oleh pemerintah.",
        "answer": false,
        "explanation": "BUMS justru mitra strategis negara dalam mendorong inovasi, investasi, pajak, dan penciptaan lapangan kerja."
      },
      {
        "text": "Sektor BUMS dan UMKM menyumbang porsi penyerapan tenaga kerja terbesar di Indonesia sehingga menjadi tulang punggung ketahanan ekonomi domestik.",
        "answer": true,
        "explanation": "Data Kemenkop UKM/BPS menunjukkan UMKM menyerap lebih dari 96% tenaga kerja nasional dan berkontribusi >60% terhadap PDB."
      },
      {
        "text": "BUMN dapat menjalankan penugasan perintis (Public Service Obligation / PSO) seperti transportasi ke wilayah 3T yang secara komersial kurang menarik bagi swasta.",
        "answer": true,
        "explanation": "Peran agen pembangunan (agent of development) memungkinkan BUMN membuka akses logistik dan listrik hingga pelosok 3T."
      }
    ],
    "formulaHint": "BUMN/BUMD = agen pembangunan, layanan publik & sumber APBN/PAD. BUMS/UMKM = motor pertumbuhan, inovasi, pajak & penyerapan tenaga kerja terbanyak.",
    "solution": [
      "(1) Benar — BUMD didirikan pemerintah daerah untuk pelayanan publik lokal dan kontribusi dividen ke APBD/PAD.",
      "(2) Salah — BUMS justru mitra strategis negara dalam mendorong inovasi, investasi, pajak, dan penciptaan lapangan kerja.",
      "(3) Benar — Data Kemenkop UKM/BPS menunjukkan UMKM menyerap lebih dari 96% tenaga kerja nasional dan berkontribusi >60% terhadap PDB.",
      "(4) Benar — Peran agen pembangunan (agent of development) memungkinkan BUMN membuka akses logistik dan listrik hingga pelosok 3T."
    ]
  },
  {
    "id": "k10-cur-55",
    "conceptKey": "g10:bab10:perhitungan-shu-koperasi-konsumsi-jasa-modal-usaha",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Perhitungan SHU Koperasi Konsumsi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan laporan pembagian Sisa Hasil Usaha (SHU) Koperasi Konsumsi Sejahtera Mandiri tahun buku berjalan beserta catatan partisipasi Ibu Sari sebagai anggota aktif. Berapakah total SHU yang berhak diterima Ibu Sari?",
    "media": {
      "type": "table",
      "title": "Laporan SHU Koperasi Sejahtera Mandiri & Data Anggota Ibu Sari",
      "caption": "Alokasi AD/ART: Jasa Modal = 25% dari SHU; Jasa Pembelian Anggota = 30% dari SHU.",
      "headers": [
        "Komponen Data",
        "Total Koperasi",
        "Kontribusi Ibu Sari"
      ],
      "rows": [
        [
          "Total SHU Tahun Berjalan",
          "Rp80.000.000",
          "-"
        ],
        [
          "Simpanan Pokok + Simpanan Wajib",
          "Rp200.000.000",
          "Rp5.000.000"
        ],
        [
          "Total Penjualan / Belanja Anggota",
          "Rp480.000.000",
          "Rp12.000.000"
        ]
      ]
    },
    "options": [
      "Rp900.000",
      "Rp1.000.000",
      "Rp1.100.000",
      "Rp1.250.000",
      "Rp1.400.000"
    ],
    "answerIndex": 2,
    "formulaHint": "SHU Anggota = Jasa Modal + Jasa Usaha. JM = (Simpanan Anggota ÷ Total Simpanan) × Alokasi JM; JU = (Belanja Anggota ÷ Total Penjualan) × Alokasi JU.",
    "solution": [
      "Hitung dana alokasi SHU: Jasa Modal (25%) = 25% × Rp80.000.000 = Rp20.000.000; Jasa Pembelian (30%) = 30% × Rp80.000.000 = Rp24.000.000.",
      "Hitung SHU Jasa Modal Ibu Sari: (Rp5.000.000 ÷ Rp200.000.000) × Rp20.000.000 = 0,025 × Rp20.000.000 = Rp500.000.",
      "Hitung SHU Jasa Pembelian Ibu Sari: (Rp12.000.000 ÷ Rp480.000.000) × Rp24.000.000 = 0,025 × Rp24.000.000 = Rp600.000.",
      "Total SHU diterima Ibu Sari = Rp500.000 + Rp600.000 = Rp1.100.000."
    ]
  },
  {
    "id": "k10-cur-56",
    "conceptKey": "g10:bab10:shu-koperasi-simpan-pinjam-simpanan-sukarela",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus HOTS SHU KSP & Perlakuan Simpanan Sukarela",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Koperasi Simpan Pinjam (KSP) Harapan mencatat SHU Rp100.000.000 dengan ketentuan AD/ART: Jasa Modal 20% dan Jasa Pinjaman 25%. Data modal dan transaksi Pak Hendra tampak pada tabel berikut. Dengan memperhatikan prinsip akuntansi koperasi terhadap simpanan sukarela, berapakah total SHU yang diterima Pak Hendra?",
    "media": {
      "type": "table",
      "title": "Data Modal & Pinjaman KSP Harapan (Rupiah)",
      "caption": "Hati-hati membedakan komponen modal sendiri koperasi dengan kewajiban/utang koperasi.",
      "headers": [
        "Pos Koperasi",
        "Total KSP Harapan",
        "Data Pak Hendra"
      ],
      "rows": [
        [
          "Simpanan Pokok",
          "Rp100.000.000",
          "Rp1.000.000"
        ],
        [
          "Simpanan Wajib",
          "Rp150.000.000",
          "Rp4.000.000"
        ],
        [
          "Simpanan Sukarela",
          "Rp50.000.000",
          "Rp3.000.000"
        ],
        [
          "Total Pinjaman Anggota",
          "Rp500.000.000",
          "Rp20.000.000"
        ]
      ]
    },
    "options": [
      "Rp1.200.000",
      "Rp1.400.000",
      "Rp1.533.333",
      "Rp1.640.000",
      "Rp1.800.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Simpanan Sukarela adalah UTANG koperasi (bukan modal sendiri), sehingga TIDAK dimasukkan dalam perhitungan SHU Jasa Modal! Modal Sendiri = Simpanan Pokok + Simpanan Wajib.",
    "solution": [
      "Keluarkan Simpanan Sukarela dari dasar perhitungan Jasa Modal karena sifatnya dapat ditarik sewaktu-waktu (utang koperasi, bukan modal sendiri).",
      "Total Modal Sendiri KSP = Rp100.000.000 + Rp150.000.000 = Rp250.000.000; Modal Pak Hendra = Rp1.000.000 + Rp4.000.000 = Rp5.000.000.",
      "Hitung dana alokasi: Jasa Modal (20%) = Rp20.000.000; Jasa Pinjaman (25%) = Rp25.000.000.",
      "SHU Jasa Modal = (Rp5.000.000 ÷ Rp250.000.000) × Rp20.000.000 = Rp400.000. SHU Jasa Pinjaman = (Rp20.000.000 ÷ Rp500.000.000) × Rp25.000.000 = Rp1.000.000. Total SHU = Rp1.400.000."
    ]
  },
  {
    "id": "k10-cur-57",
    "conceptKey": "g10:bab10:proporsi-alokasi-shu-dan-dana-cadangan-koperasi",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Alokasi SHU & Dana Cadangan Koperasi",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan persentase alokasi pembagian SHU yang disepakati dalam Rapat Anggota Tahunan (RAT) sebuah koperasi sekolah. Alasan ekonomi utama mengapa porsi Dana Cadangan wajib disisihkan setiap tahun sebelum dibagikan ke pos lain adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Komposisi Alokasi SHU Hasil RAT Koperasi (%)",
      "caption": "Total alokasi = 100% dari SHU bersih tahun buku.",
      "data": {
        "labels": [
          "J. Usaha",
          "J. Modal",
          "Cadangan",
          "Pengurus",
          "Pendidikan"
        ],
        "values": [
          35,
          25,
          20,
          10,
          10
        ],
        "unit": "%"
      }
    },
    "options": [
      "Agar anggota tidak perlu lagi menyetor simpanan wajib mulai tahun buku berikutnya",
      "Sebagai bonus pribadi tahunan bagi ketua pengurus koperasi tanpa perlu laporan pertanggungjawaban",
      "Untuk membayar dividen khusus kepada investor non-anggota yang membeli saham di bursa efek",
      "Memupuk modal sendiri koperasi untuk ekspansi usaha dan menjadi bantalan penutup kerugian apabila koperasi mengalami defisit di masa depan",
      "Menggantikan seluruh kewajiban pembayaran pajak koperasi kepada pemerintah"
    ],
    "answerIndex": 3,
    "formulaHint": "Dana Cadangan Koperasi (UU No. 25/1992) bertujuan memperkuat permodalan internal dan menutup risiko kerugian koperasi, bukan dibagikan ke anggota.",
    "solution": [
      "Sesuai UU Perkoperasian, sebagian SHU wajib disisihkan untuk Dana Cadangan sebelum dibagi ke pos jasa anggota dan lainnya.",
      "Dana Cadangan berfungsi memupuk modal sendiri koperasi agar semakin mandiri dan menjadi penyangga utama bila suatu saat koperasi mengalami kerugian usaha.",
      "Sementara porsi terbesar (35% Jasa Usaha + 25% Jasa Modal = 60%) kembali ke anggota secara adil berdasarkan keaktifan transaksi dan simpanannya."
    ]
  },
  {
    "id": "k10-cur-58",
    "conceptKey": "g10:bab10:prinsip-dasar-dan-perangkat-organisasi-koperasi",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Perkoperasian)",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai prinsip dasar dan perangkat organisasi koperasi Indonesia menurut UU No. 25 Tahun 1992 berikut ini!",
    "statements": [
      {
        "text": "Keanggotaan koperasi bersifat paksaan dan tertutup hanya bagi warga yang memiliki modal minimal Rp50 juta.",
        "answer": false,
        "explanation": "Prinsip utama koperasi adalah keanggotaan bersifat sukarela dan terbuka tanpa diskriminasi."
      },
      {
        "text": "Pengelolaan koperasi dilakukan secara demokratis dengan asas satu anggota satu suara (one member one vote), bukan berdasarkan besarnya modal simpanan.",
        "answer": true,
        "explanation": "Berbeda dari PT (one share one vote), hak suara anggota koperasi setara tanpa memandang besaran simpanan."
      },
      {
        "text": "Rapat Anggota merupakan pemegang kekuasaan tertinggi dalam koperasi yang menetapkan AD/ART, memilih pengurus/pengawas, serta mengesahkan pembagian SHU.",
        "answer": true,
        "explanation": "Perangkat organisasi koperasi terdiri atas Rapat Anggota (tertinggi), Pengurus, dan Pengawas."
      },
      {
        "text": "Pembagian Sisa Hasil Usaha (SHU) koperasi kepada anggota ditentukan semata-mata berdasarkan lamanya usia anggota, bukan berdasarkan jasa usaha dan partisipasi modal.",
        "answer": false,
        "explanation": "Menurut UU No. 25 Tahun 1992, pembagian SHU koperasi dilakukan secara adil sebanding dengan besarnya jasa usaha (transaksi) dan partisipasi modal masing-masing anggota."
      }
    ],
    "formulaHint": "Perangkat Koperasi: Rapat Anggota (tertinggi), Pengurus (pelaksana), Pengawas (pemeriksa). Prinsip: sukarela/terbuka, demokratis (1 anggota 1 suara), SHU sebanding jasa.",
    "solution": [
      "(1) Salah — Prinsip utama koperasi adalah keanggotaan bersifat sukarela dan terbuka tanpa diskriminasi.",
      "(2) Benar — Berbeda dari PT (one share one vote), hak suara anggota koperasi setara tanpa memandang besaran simpanan.",
      "(3) Benar — Perangkat organisasi koperasi terdiri atas Rapat Anggota (tertinggi), Pengurus, dan Pengawas.",
      "(4) Salah — Menurut UU No. 25 Tahun 1992, pembagian SHU koperasi dilakukan secara adil sebanding dengan besarnya jasa usaha (transaksi) dan partisipasi modal masing-masing anggota."
    ]
  },
  {
    "id": "k10-cur-59",
    "conceptKey": "g10:bab11:siklus-fungsi-manajemen-poac-peluncuran-produk",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Fungsi Manajemen POAC Kedai Roti",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan rangkaian fungsi manajemen POAC menurut George R. Terry dalam peluncuran lini roti sourdough di sebuah toko roti modern. Ketika manajer membagi tim ke dalam divisi dapur, pengemasan, dan kasir sekaligus menetapkan garis wewenang tiap koordinator shift, kegiatan tersebut termasuk tahap...",
    "media": {
      "type": "diagram_flow",
      "title": "Siklus Fungsi Manajemen POAC (George R. Terry)",
      "caption": "Empat fungsi manajemen saling terhubung secara berkesinambungan.",
      "data": {
        "steps": [
          "Planning (Plan)",
          "Organizing",
          "Actuating",
          "Controlling"
        ]
      }
    },
    "options": [
      "Planning karena masih menyusun target penjualan kuartalan",
      "Organizing karena mengelompokkan pekerjaan, membagi tugas, dan menetapkan struktur wewenang",
      "Actuating karena berfokus memotivasi karyawan saat jam sibuk berlangsung",
      "Controlling karena sedang membandingkan realisasi penjualan dengan anggaran",
      "Forecasting karena memprediksi tren harga tepung gandum tahun depan"
    ],
    "answerIndex": 1,
    "formulaHint": "POAC: Planning (rencana/target), Organizing (struktur/pembagian tugas & wewenang), Actuating (pengarahan/motivasi), Controlling (evaluasi & koreksi).",
    "solution": [
      "Planning merumuskan tujuan, strategi, anggaran, dan jadwal kerja.",
      "Organizing membagi pekerjaan ke dalam unit/divisi, menempatkan sumber daya, dan menetapkan garis wewenang serta tanggung jawab — persis seperti pembagian tim dapur, kemasan, dan kasir.",
      "Actuating menggerakkan dan memotivasi tim agar bekerja sesuai rencana, sedangkan Controlling memantau capaian dan memperbaiki penyimpangan."
    ]
  },
  {
    "id": "k10-cur-60",
    "conceptKey": "g10:bab11:tingkatan-manajemen-dan-keterampilan-manajerial",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Tingkatan & Keterampilan Manajemen",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memetakan tiga tingkatan manajemen dalam struktur perusahaan manufaktur beserta jabatan dan kebutuhan dominan keterampilannya (Robert L. Katz). Baris manakah yang memadankan tingkatan manajemen, jabatan, dan keterampilan dominan secara 100% tepat?",
    "media": {
      "type": "table",
      "title": "Pemetaan Tingkatan Manajemen & Keterampilan Dominan",
      "caption": "Tiga keterampilan utama: Konseptual, Interpersonal (Human), dan Teknis.",
      "headers": [
        "Tingkatan",
        "Contoh Jabatan",
        "Keterampilan Dominan",
        "Fokus Keputusan"
      ],
      "rows": [
        [
          "(1) Top Management",
          "Direktur Utama / CEO",
          "Konseptual (strategi jangka panjang)",
          "Visi & ekspansi korporasi"
        ],
        [
          "(2) Middle Management",
          "Manajer Pemasaran / Kepala Pabrik",
          "Interpersonal & penerjemah strategi",
          "Koordinasi antar-departemen"
        ],
        [
          "(3) Lower Management",
          "Supervisor / Mandor Lini",
          "Konseptual murni tanpa teknis",
          "Kebijakan merger korporasi"
        ],
        [
          "(4) Lower Management",
          "Supervisor / Kepala Shift",
          "Teknis operasional & supervisi langsung",
          "Mutu harian & jadwal operator"
        ]
      ]
    },
    "options": [
      "(1), (2), dan (3)",
      "(1), (2), dan (4)",
      "(1), (3), dan (4)",
      "(2) dan (3)",
      "(3) dan (4)"
    ],
    "answerIndex": 1,
    "formulaHint": "Semakin tinggi jabatan → keterampilan KONSEPTUAL makin dominan. Semakin operasional (Lower) → keterampilan TEKNIS makin dominan. Keterampilan INTERPERSONAL penting di semua level.",
    "solution": [
      "(1) Tepat: Top Management (CEO/Direksi) paling membutuhkan keterampilan konseptual untuk merumuskan strategi jangka panjang.",
      "(2) Tepat: Middle Management (Manajer Divisi/Kepala Cabang) menjembatani arahan direksi ke operasional sehingga keterampilan interpersonal & koordinasi sangat krusial.",
      "(3) Keliru karena Lower Management tidak memutuskan merger korporasi; (4) Tepat karena Supervisor/Kepala Shift paling mengandalkan keterampilan teknis operasional harian."
    ]
  },
  {
    "id": "k10-cur-61",
    "conceptKey": "g10:bab11:bidang-manajemen-dan-unsur-6m-startup",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Bidang Manajemen & Unsur 6M Startup Kuliner",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Sebuah startup makanan sehat rumahan menata operasionalnya menggunakan pendekatan 5 bidang manajemen dan unsur manajemen 6M (Man, Money, Material, Machine, Method, Market). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Penyusunan strategi bauran pemasaran 4P (Product, Price, Place, Promotion) serta riset segmen konsumen termasuk tugas Bidang Manajemen Pemasaran.",
        "answer": true,
        "explanation": "Manajemen Pemasaran bertanggung jawab meneliti kebutuhan pasar dan menyusun strategi 4P agar produk diserap konsumen."
      },
      {
        "text": "Pemilihan sumber pendanaan usaha, pengaturan arus kas (cash flow), dan alokasi anggaran investasi alat dapur termasuk Bidang Manajemen Keuangan.",
        "answer": true,
        "explanation": "Manajemen Keuangan mengelola perolehan dana (financing) dan penggunaan dana secara efektif."
      },
      {
        "text": "Proses rekrutmen koki, pelatihan standar higienitas, penilaian kinerja, dan kompensasi pegawai merupakan tanggung jawab Bidang Manajemen Produksi semata, bukan Manajemen SDM.",
        "answer": false,
        "explanation": "Rekrutmen, pelatihan, pengembangan karier, dan kompensasi pegawai merupakan inti Bidang Manajemen Sumber Daya Manusia (SDM / Personalia)."
      },
      {
        "text": "Dalam unsur manajemen 6M, penyusunan Standar Operasional Prosedur (SOP) memasak dan alur kerja pengemasan termasuk unsur Method.",
        "answer": true,
        "explanation": "Method mencakup tata cara, sistem kerja, dan SOP agar pelaksanaan tugas efektif dan efisien."
      }
    ],
    "formulaHint": "5 Bidang Manajemen: Produksi, Pemasaran (4P), Keuangan, SDM/Personalia, Administrasi. 6M: Man, Money, Material, Machine, Method, Market.",
    "solution": [
      "(1) Benar — Analisis pasar dan eksekusi 4P adalah fokus Manajemen Pemasaran.",
      "(2) Benar — Pengelolaan sumber modal, likuiditas kas, dan penganggaran masuk Manajemen Keuangan.",
      "(3) Salah — Rekrutmen, pelatihan, dan kompensasi karyawan adalah tugas utama Manajemen SDM (Personalia).",
      "(4) Benar — SOP dan metode kerja sistematis mencerminkan unsur Method dalam 6M."
    ]
  },
  {
    "id": "k10-cur-62",
    "conceptKey": "g10:bab11:evaluasi-fungsi-controlling-dan-umpan-balik",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN / UTBK Ekonomi — Fungsi Pengawasan (Controlling)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Audit akhir bulan pada sebuah pabrik minuman botol menemukan tingkat kecacatan kemasan mencapai 7%, jauh di atas batas toleransi standar mutu sebesar 2%. Evaluasilah penerapan fungsi Controlling berikut!",
    "statements": [
      {
        "text": "Tujuan utama tindakan korektif dalam Controlling adalah semata-mata menghukum operator produksi tanpa perlu mencari akar penyebab teknis pada mesin pengemas.",
        "answer": false,
        "explanation": "Controlling modern bersifat konstruktif dan preventif: menemukan akar masalah (misalnya kalibrasi mesin/SOP) agar penyimpangan tidak terulang."
      },
      {
        "text": "Fungsi Controlling tidak dapat berjalan efektif tanpa adanya standar target (KPI) yang sebelumnya ditetapkan pada tahap Planning.",
        "answer": true,
        "explanation": "Pengawasan selalu membandingkan realisasi aktual dengan tolok ukur/standar yang dirumuskan dalam perencanaan."
      },
      {
        "text": "Tahapan utama Controlling meliputi penetapan standar, pengukuran kinerja aktual, pembandingan hasil dengan standar untuk mendeteksi deviasi, dan pelaksanaan tindakan korektif.",
        "answer": true,
        "explanation": "Keempat langkah tersebut merupakan siklus baku pengawasan manajerial."
      }
    ],
    "formulaHint": "Controlling = Bandingkan Realisasi vs Standar (Planning) → Deteksi Deviasi → Tindakan Korektif Konstruktif.",
    "solution": [
      "(1) Salah — Controlling modern bersifat konstruktif dan preventif: menemukan akar masalah (misalnya kalibrasi mesin/SOP) agar penyimpangan tidak terulang.",
      "(2) Benar — Pengawasan selalu membandingkan realisasi aktual dengan tolok ukur/standar yang dirumuskan dalam perencanaan.",
      "(3) Benar — Keempat langkah tersebut merupakan siklus baku pengawasan manajerial."
    ]
  },
  {
    "id": "k10-cur-63",
    "conceptKey": "g10:bab12:perhitungan-nisbah-dan-risiko-akad-mudharabah",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / OJK Syariah — Akad Mudharabah & Pembagian Risiko",
    "source_url": "https://www.ojk.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bank Syariah Amanah menyalurkan pembiayaan modal penuh Rp120.000.000 kepada UMKM Batik Sekar dengan akad Mudharabah (nisbah bagi hasil 40% Bank : 60% UMKM). Kinerja dua kuartal pertama dirangkum pada tabel berikut. Pembagian hasil Kuartal I dan penanggungan kerugian Kuartal II yang sah sesuai prinsip akad Mudharabah adalah...",
    "media": {
      "type": "table",
      "title": "Realisasi Kinerja Pembiayaan Mudharabah UMKM Batik Sekar",
      "caption": "Bank Syariah = Shahibul Maal (100% modal); UMKM = Mudharib (keahlian & pengelolaan).",
      "headers": [
        "Periode",
        "Hasil Usaha Bersih",
        "Penyebab Kondisi"
      ],
      "rows": [
        [
          "Kuartal I",
          "Laba Rp15.000.000",
          "Penjualan pameran melampaui target"
        ],
        [
          "Kuartal II",
          "Rugi Rp8.000.000",
          "Banjir bandang merusak gudang (bukan kelalaian pengelola)"
        ]
      ]
    },
    "options": [
      "Kuartal I: Bank Rp6.000.000 & UMKM Rp9.000.000; Kuartal II: kerugian Rp8.000.000 dibagi 40% Bank dan 60% UMKM sesuai nisbah",
      "Kuartal I: Bank Rp9.000.000 & UMKM Rp6.000.000; Kuartal II: kerugian Rp8.000.000 wajib ditanggung 100% oleh UMKM",
      "Kuartal I: Bank Rp6.000.000 & UMKM Rp9.000.000; Kuartal II: kerugian finansial Rp8.000.000 ditanggung 100% oleh Bank (Shahibul Maal) dan UMKM menanggung kerugian tenaga/waktu",
      "Bank tetap berhak menagih imbal hasil tetap Rp6.000.000 di Kuartal II meskipun usaha mengalami kerugian akibat bencana",
      "Kuartal I: seluruh laba Rp15.000.000 menjadi milik UMKM karena Bank hanya menerima bunga pokok 10%"
    ],
    "answerIndex": 2,
    "formulaHint": "Mudharabah: Laba dibagi sesuai nisbah kesepakatan; Kerugian finansial murni (bukan kelalaian mudharib) ditanggung 100% pemilik modal (Shahibul Maal).",
    "solution": [
      "Hitung pembagian laba Kuartal I sesuai nisbah 40:60: Bagian Bank = 40% × Rp15.000.000 = Rp6.000.000; Bagian UMKM = 60% × Rp15.000.000 = Rp9.000.000.",
      "Pada Kuartal II terjadi kerugian usaha murni akibat bencana (bukan kecurangan atau kelalaian mudharib).",
      "Sesuai prinsip fikih muamalah akad Mudharabah, kerugian finansial sebesar Rp8.000.000 ditanggung sepenuhnya oleh Shahibul Maal (Bank Syariah), sedangkan Mudharib menanggung kerugian tenaga, waktu, dan hilangnya imbal hasil. (Berbeda dengan Musyarakah di mana kedua pihak menyetor modal sehingga kerugian finansial dibagi sesuai porsi modal)."
    ]
  },
  {
    "id": "k10-cur-64",
    "conceptKey": "g10:bab12:pencocokan-akad-murabahah-istishna-wadiah-imbt",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pemilihan Akad Produk Bank Syariah",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Empat nasabah mengajukan kebutuhan layanan keuangan ke Bank Syariah seperti disajikan pada tabel berikut. Pasangan skema akad syariah yang tepat untuk Nasabah A, B, C, dan D secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Kebutuhan Transaksi Nasabah di Bank Syariah",
      "caption": "Identifikasi akad jual beli, titipan, dan sewa-beli syariah.",
      "headers": [
        "Nasabah",
        "Deskripsi Kebutuhan Transaksi"
      ],
      "rows": [
        [
          "A",
          "Membeli mesin jahit siap pakai dengan harga pokok + margin keuntungan transparan dicicil 24 bulan"
        ],
        [
          "B",
          "Memesan pembuatan kapal kayu nelayan sesuai spesifikasi khusus dengan pembayaran bertahap saat konstruksi"
        ],
        [
          "C",
          "Menitipkan dana tabungan di bank yang boleh dimanfaatkan bank dan dijamin utuh kapan saja ditarik"
        ],
        [
          "D",
          "Menyewa ruko milik bank syariah selama 5 tahun dengan opsi kepemilikan pindah di akhir masa sewa"
        ]
      ]
    },
    "options": [
      "Istishna, Murabahah, Wadiah Yad Amanah, dan Musyarakah",
      "Mudharabah, Salam, Qardh, dan Wakalah",
      "Musyarakah, Murabahah, Kafalah, dan Hawalah",
      "Murabahah, Istishna, Wadiah Yad Dhamanah, dan Ijarah Muntahiya Bit Tamlik (IMBT)",
      "Murabahah, Wadiah Yad Dhamanah, Istishna, dan Qardh"
    ],
    "answerIndex": 3,
    "formulaHint": "Murabahah = jual beli + margin transparan; Istishna = pesanan manufaktur/konstruksi bayar bertahap; Wadiah Yad Dhamanah = titipan boleh dikelola & dijamin utuh; IMBT = sewa berujung kepemilikan.",
    "solution": [
      "Nasabah A (jual beli barang siap pakai dengan harga perolehan + margin disepakati di awal) menggunakan akad Murabahah.",
      "Nasabah B (pesanan barang manufaktur/konstruksi sesuai spesifikasi dengan pembayaran bertahap) menggunakan akad Istishna.",
      "Nasabah C (titipan yang boleh dikelola penerima titipan dengan jaminan pengembalian utuh) menggunakan akad Wadiah Yad Dhamanah.",
      "Nasabah D (sewa dengan opsi pemindahan kepemilikan di akhir periode) menggunakan akad Ijarah Muntahiya Bit Tamlik (IMBT)."
    ]
  },
  {
    "id": "k10-cur-65",
    "conceptKey": "g10:bab12:pertumbuhan-perbankan-syariah-larangan-riba-gharar-maysir",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Tren Aset Keuangan Syariah & Prinsip Bebas Maghrib",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut menunjukkan pertumbuhan total aset Perbankan Syariah Indonesia (dalam Rp Triliun) periode 2021–2025. Dalam operasionalnya, seluruh produk perbankan syariah wajib bebas dari tiga larangan utama transaksi (Riba, Gharar, dan Maysir). Contoh praktik yang secara tegas mencerminkan penghindaran unsur GHARAR adalah...",
    "media": {
      "type": "chart_line",
      "title": "Pertumbuhan Aset Perbankan Syariah Indonesia (Rp Triliun)",
      "caption": "Ilustrasi tren pertumbuhan aset keuangan syariah nasional.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          694,
          802,
          892,
          965,
          1050
        ],
        "unit": " T",
        "yLabel": "Aset (Rp T)"
      }
    },
    "options": [
      "Mencantumkan secara transparan harga beli barang, besaran margin, kualitas objek, dan jadwal angsuran di muka agar tidak ada ketidakjelasan/penipuan informasi",
      "Menetapkan tambahan bunga berbunga sebesar 3% per bulan atas pinjaman uang tunai",
      "Menjual produk undian berhadiah spekulatif yang hasil untung-ruginya semata bergantung pada keberuntungan",
      "Menutup informasi rincian biaya administrasi hingga nasabah terlanjur menandatangani perjanjian",
      "Menyamaratakan seluruh jenis akad tanpa membedakan objek jual beli dan bagi hasil"
    ],
    "answerIndex": 0,
    "formulaHint": "Riba = tambahan tidak sah atas pinjaman; Gharar = ketidakjelasan objek/harga/syarat yang merugikan; Maysir = judi/spekulasi untung-untungan.",
    "solution": [
      "Gharar berarti ketidakpastian atau ketidakjelasan berlebihan terkait objek, kuantitas, kualitas, harga, maupun waktu penyerahan dalam suatu akad.",
      "Transparansi penuh terhadap spesifikasi barang, harga pokok, margin, dan skema angsuran sejak awal akad adalah wujud nyata menghindari gharar.",
      "Sementara opsi B adalah contoh Riba dan opsi C adalah contoh Maysir (judi/spekulasi)."
    ]
  },
  {
    "id": "k10-cur-66",
    "conceptKey": "g10:bab12:bank-syariah-vs-konvensional-dan-peran-dps",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Perbedaan Sistem Syariah & Fungsi DPS",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai karakteristik tata kelola dan operasional Bank Syariah dibandingkan Bank Konvensional berikut ini!",
    "statements": [
      {
        "text": "Pada pembiayaan bagi hasil bank syariah, nominal imbal hasil yang diterima bank bersifat tetap (fixed) setiap bulan berdasarkan persentase bunga pokok pinjaman tanpa melihat laba/rugi usaha nasabah.",
        "answer": false,
        "explanation": "Pada pembiayaan bagi hasil syariah (mudharabah/musyarakah), nominal imbal hasil berfluktuasi mengikuti keuntungan riil usaha nasabah sesuai nisbah yang disepakati, bukan bunga tetap."
      },
      {
        "text": "Simpanan nasabah pada Bank Syariah tidak dapat dijamin oleh Lembaga Penjamin Simpanan (LPS) karena tidak menggunakan skema bunga konvensional.",
        "answer": false,
        "explanation": "LPS menjamin simpanan baik di Bank Konvensional maupun Bank Syariah (berbasis wadiah/mudharabah) sesuai ketentuan penjaminan syariah."
      },
      {
        "text": "Bank Syariah diperbolehkan menyalurkan pembiayaan kepada segala jenis usaha komersial termasuk usaha perjudian atau minuman keras asalkan menghasilkan keuntungan besar.",
        "answer": false,
        "explanation": "Bank Syariah wajib mematuhi prinsip halal pada objek maupun proses usaha dan dilarang keras membiayai kegiatan haram seperti perjudian atau minuman keras."
      },
      {
        "text": "Setiap Bank Syariah di Indonesia wajib memiliki Dewan Pengawas Syariah (DPS) yang direkomendasikan oleh DSN-MUI untuk memastikan seluruh produk dan operasional mematuhi prinsip syariah.",
        "answer": true,
        "explanation": "Keberadaan DPS adalah pembeda tata kelola struktural bank syariah dari bank konvensional."
      }
    ],
    "formulaHint": "Ciri Bank Syariah: bebas riba/gharar/maysir, berbasis aset/sektor riil & bagi hasil, wajib ada DPS (DSN-MUI), tetap diawasi OJK & dijamin LPS.",
    "solution": [
      "(1) Salah — Pada pembiayaan bagi hasil syariah (mudharabah/musyarakah), nominal imbal hasil berfluktuasi mengikuti keuntungan riil usaha nasabah sesuai nisbah yang disepakati, bukan bunga tetap.",
      "(2) Salah — LPS menjamin simpanan baik di Bank Konvensional maupun Bank Syariah (berbasis wadiah/mudharabah) sesuai ketentuan penjaminan syariah.",
      "(3) Salah — Bank Syariah wajib mematuhi prinsip halal pada objek maupun proses usaha dan dilarang keras membiayai kegiatan haram seperti perjudian atau minuman keras.",
      "(4) Benar — Keberadaan DPS adalah pembeda tata kelola struktural bank syariah dari bank konvensional."
    ]
  },
  {
    "id": "k10-cur-67",
    "conceptKey": "g10:bab1:biaya-eksplisit-implisit-kafe-alumni",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Biaya Eksplisit vs Biaya Implisit",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Bima mengundurkan diri dari jabatannya sebagai analis data bergaji Rp8.500.000/bulan untuk membuka kedai minuman herbal di ruko milik pribadinya yang sebelumnya disewakan Rp3.500.000/bulan. Pada bulan pertama, kedai mencatat omzet Rp28.000.000 dengan biaya bahan baku, listrik, dan upah karyawan Rp19.000.000. Evaluasi laba akuntansi dan laba ekonomi kedai Bima yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Arus Pendapatan & Pengorbanan Usaha Bima (Per Bulan)",
      "caption": "Seluruh angka dalam Rupiah.",
      "headers": [
        "Komponen",
        "Nominal",
        "Klasifikasi"
      ],
      "rows": [
        [
          "Omzet penjualan kedai",
          "Rp28.000.000",
          "Penerimaan Total (TR)"
        ],
        [
          "Bahan baku, listrik & upah pegawai",
          "Rp19.000.000",
          "Biaya Eksplisit"
        ],
        [
          "Gaji analis data yang dilepas",
          "Rp8.500.000",
          "Biaya Implisit"
        ],
        [
          "Pendapatan sewa ruko yang hilang",
          "Rp3.500.000",
          "Biaya Implisit"
        ]
      ]
    },
    "options": [
      "Laba akuntansi Rp9.000.000, tetapi secara ekonomi rugi Rp3.000.000 karena penerimaan belum menutup seluruh biaya implisit",
      "Laba akuntansi Rp9.000.000 sekaligus laba ekonomi Rp5.500.000 karena sewa ruko pribadi tidak dibayarkan tunai",
      "Laba akuntansi Rp500.000 dan laba ekonomi minus Rp3.000.000 karena gaji pribadi dicatat sebagai beban kas",
      "Laba akuntansi Rp16.000.000 dan laba ekonomi Rp9.000.000 karena biaya implisit menambah nilai aset usaha",
      "Laba akuntansi maupun laba ekonomi sama-sama Rp9.000.000 selama arus kas kedai menunjukkan saldo positif"
    ],
    "answerIndex": 0,
    "formulaHint": "Laba Akuntansi = TR − Biaya Eksplisit; Laba Ekonomi = TR − (Biaya Eksplisit + Biaya Implisit).",
    "solution": [
      "Hitung Laba Akuntansi: Rp28.000.000 − Rp19.000.000 = Rp9.000.000.",
      "Hitung total Biaya Implisit (biaya peluang): gaji yang dilepas Rp8.500.000 + potensi sewa ruko Rp3.500.000 = Rp12.000.000.",
      "Hitung Laba Ekonomi: Rp28.000.000 − (Rp19.000.000 + Rp12.000.000) = −Rp3.000.000 (rugi ekonomi Rp3.000.000 karena alternatif terbaik di luar kedai menghasilkan lebih besar)."
    ]
  },
  {
    "id": "k10-cur-68",
    "conceptKey": "g10:bab1:pergeseran-ppc-asimetris-inovasi-sektor",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Kurva PPC & Pertumbuhan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu kabupaten agraris memproduksi Beras (sumbu horizontal) dan Kerajinan Rotan (sumbu vertikal). Tahun ini pemerintah daerah berhasil menerapkan bibit padi unggul dan irigasi pintar yang meningkatkan produktivitas sawah 35%, sedangkan teknologi dan tenaga kerja kerajinan rotan tetap sama. Dampak perubahan tersebut terhadap Kurva Batas Kemungkinan Produksi (PPC) adalah...",
    "media": {
      "type": "chart_line",
      "title": "Kapasitas Produksi Maksimum Beras vs Rotan Sebelum Inovasi",
      "caption": "Sumbu X: Beras (ribu ton); Sumbu Y: Kerajinan Rotan (ribu unit).",
      "data": {
        "labels": [
          "0",
          "15",
          "30",
          "45",
          "60"
        ],
        "values": [
          80,
          74,
          62,
          40,
          0
        ],
        "unit": " rb",
        "yLabel": "Rotan (rb unit)"
      }
    },
    "options": [
      "Kurva PPC bergeser ke dalam mendekati titik asal akibat biaya investasi irigasi pintar yang mahal",
      "Titik potong sumbu horizontal (Beras) bergeser keluar ke kanan, sedangkan titik potong sumbu vertikal (Rotan) tetap di 80 ribu unit",
      "Seluruh kurva PPC bergeser sejajar ke kanan atas pada kedua sumbu dengan persentase yang sama besar",
      "Kurva PPC tidak bergeser, melainkan titik produksi aktual hanya bergerak dari dalam kurva menuju garis kurva",
      "Titik potong sumbu vertikal bergeser ke atas karena sebagian petani otomatis berpindah membuat kerajinan rotan"
    ],
    "answerIndex": 1,
    "formulaHint": "Inovasi spesifik satu sektor memperluas batas maksimum produksi pada sumbu sektor tersebut secara asimetris (pivot outward).",
    "solution": [
      "Jika seluruh sumber daya dikerahkan untuk Beras, output maksimum naik 35% (dari 60 ribu ton menjadi 81 ribu ton) sehingga titik potong sumbu horizontal bergeser ke kanan.",
      "Jika seluruh sumber daya dikerahkan untuk Kerajinan Rotan, tidak ada inovasi di sektor rotan sehingga batas maksimumnya tetap 80 ribu unit.",
      "Akibatnya kurva PPC berotasi keluar (pivotal outward shift) pada sumbu Beras, sekaligus menurunkan biaya peluang produksi beras."
    ]
  },
  {
    "id": "k10-cur-69",
    "conceptKey": "g10:bab1:biaya-peluang-kuliah-vs-kerja-empat-tahun",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Biaya Peluang Pendidikan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Salsa mempertimbangkan kuliah S1 selama 4 tahun dengan biaya UKT dan buku Rp14.000.000/tahun serta biaya kos dan makan Rp18.000.000/tahun. Apabila tidak kuliah, Salsa telah diterima bekerja sebagai staf administrasi dengan gaji Rp42.000.000/tahun dan tetap harus membayar biaya kos serta makan Rp18.000.000/tahun karena bekerja di luar kota. Berapakah total biaya ekonomi (eksplisit relevan + implisit) kuliah Salsa selama 4 tahun?",
    "options": [
      "Rp56.000.000 karena hanya menghitung UKT dan buku yang dibayarkan ke kampus",
      "Rp128.000.000 karena menjumlahkan UKT, buku, kos, dan makan selama empat tahun",
      "Rp224.000.000 karena mencakup UKT-buku selama 4 tahun ditambah gaji yang dikorbankan selama 4 tahun",
      "Rp296.000.000 karena mencakup seluruh biaya hidup, UKT-buku, serta gaji kerja yang dilepaskan",
      "Rp168.000.000 karena hanya menghitung potensi gaji yang hilang tanpa memasukkan biaya UKT"
    ],
    "answerIndex": 2,
    "formulaHint": "Biaya hidup (kos & makan) yang tetap keluar pada kedua pilihan BUKAN tambahan biaya peluang kuliah; hitung UKT-buku + pendapatan yang dilepas.",
    "solution": [
      "Identifikasi biaya eksplisit khusus kuliah: UKT & buku = Rp14.000.000 × 4 tahun = Rp56.000.000.",
      "Biaya kos & makan Rp18.000.000/tahun tetap dikeluarkan baik saat kuliah maupun saat bekerja, sehingga bukan biaya inkremental pilihan kuliah.",
      "Identifikasi biaya implisit (gaji yang dikorbankan): Rp42.000.000 × 4 tahun = Rp168.000.000.",
      "Total biaya ekonomi relevan kuliah selama 4 tahun = Rp56.000.000 + Rp168.000.000 = Rp224.000.000."
    ]
  },
  {
    "id": "k10-cur-70",
    "conceptKey": "g10:bab1:tradeoff-alokasi-apbd-daerah-terbatas",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Trade-Off Anggaran Publik Daerah",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Pemerintah kota memiliki sisa ruang fiskal Rp40 miliar untuk tahun anggaran mendatang dan menghadapi tiga proposal proyek strategis: (1) Revitalisasi pasar rakyat dengan estimasi manfaat sosial-ekonomi Rp64 miliar, (2) Pembangunan taman tematik dengan manfaat Rp46 miliar, dan (3) Pelatihan vokasi digital UMKM dengan manfaat Rp58 miliar. Jika seluruh proyek masing-masing membutuhkan Rp40 miliar, keputusan kebijakan paling rasional beserta biaya peluangnya adalah...",
    "options": [
      "Memilih revitalisasi pasar rakyat dengan biaya peluang Rp104 miliar dari gabungan dua proyek lain yang batal",
      "Membagi anggaran rata ke tiga proyek agar tidak timbul biaya peluang bagi pemerintah kota",
      "Memilih taman tematik karena selisih manfaat terhadap biaya paling aman dan bebas risiko kegagalan",
      "Memilih revitalisasi pasar rakyat dengan biaya peluang sebesar Rp58 miliar dari pelatihan vokasi digital yang dikorbankan",
      "Memilih pelatihan vokasi digital dengan biaya peluang sebesar Rp46 miliar dari taman tematik yang tidak dibangun"
    ],
    "answerIndex": 3,
    "formulaHint": "Keputusan rasional memilih manfaat bersih tertinggi; biaya peluangnya adalah manfaat dari SATU alternatif terbaik berikutnya yang dilepas.",
    "solution": [
      "Karena anggaran Rp40 miliar hanya cukup untuk satu proyek, pilihan paling rasional adalah yang menghasilkan manfaat sosial-ekonomi tertinggi: Revitalisasi pasar rakyat (Rp64 miliar).",
      "Alternatif terbaik berikutnya yang tidak dipilih adalah Pelatihan vokasi digital UMKM (Rp58 miliar).",
      "Dengan demikian biaya peluang keputusan tersebut sebesar Rp58 miliar (bukan penjumlahan Rp58 miliar + Rp46 miliar)."
    ],
    "media": {
      "type": "table",
      "title": "Perbandingan Proposal Proyek Strategis Pemkot (Anggaran Rp40 Miliar)",
      "caption": "Setiap proyek membutuhkan biaya investasi identik Rp40 miliar.",
      "headers": [
        "Proposal Proyek",
        "Biaya Investasi",
        "Estimasi Manfaat Sosial-Ekonomi"
      ],
      "rows": [
        [
          "Revitalisasi Pasar Rakyat",
          "Rp40 miliar",
          "Rp64 miliar"
        ],
        [
          "Pembangunan Taman Tematik",
          "Rp40 miliar",
          "Rp46 miliar"
        ],
        [
          "Pelatihan Vokasi Digital UMKM",
          "Rp40 miliar",
          "Rp58 miliar"
        ]
      ]
    }
  },
  {
    "id": "k10-cur-71",
    "conceptKey": "g10:bab1:kelangkaan-air-bersih-eksternalitas-solusi",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Kelangkaan Air Tanah Pesisir",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pertumbuhan kawasan industri dan pemukiman padat di pesisir utara menyebabkan debit air tanah turun drastis hingga terjadi intrusi air laut. Warga yang dulu memperoleh air sumur secara gratis kini harus berlangganan PDAM atau membeli air galon. Analisis penyebab utama kelangkaan dan solusi ekonomi jangka panjang yang paling tepat adalah...",
    "options": [
      "Kelangkaan semata disebabkan cuaca musiman; solusinya menggratiskan izin pengeboran sumur dalam bagi seluruh pabrik baru",
      "Air bersih tetap termasuk barang bebas sehingga tidak memerlukan instrumen harga atau regulasi pemerintah daerah",
      "Solusi paling efisien adalah melarang seluruh aktivitas industri di pesisir tanpa menyediakan alternatif pasokan air baku",
      "Kelangkaan akan hilang otomatis jika warga menimbun air kemasan dalam jumlah besar setiap musim kemarau",
      "Kelangkaan dipicu penyedotan berlebihan tanpa harga konservasi; solusinya tarif progresif air tanah, daur ulang air industri, dan perluasan jaringan PDAM"
    ],
    "answerIndex": 4,
    "formulaHint": "Kelangkaan ekonomi muncul saat laju eksploitasi melampaui daya dukung alam; mekanisme tarif progresif & substitusi sumber air mengendalikan permintaan.",
    "solution": [
      "Eksploitasi air tanah berlebih mengubah air dari barang bebas menjadi barang ekonomi langka karena biaya perolehan dan dampak lingkungan meningkat.",
      "Menggratiskan izin pengeboran justru mempercepat krisis (tragedy of the commons).",
      "Kombinasi tarif progresif, kewajiban daur ulang air industri, dan perluasan layanan PDAM mengatasi kelangkaan dari sisi permintaan sekaligus pasokan."
    ]
  },
  {
    "id": "k10-cur-72",
    "conceptKey": "g10:bab1:rasio-cicilan-dana-darurat-keluarga-muda",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kesehatan Keuangan Rumah Tangga (OJK)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Keluarga Ardi memiliki penghasilan bersih Rp9.000.000/bulan dengan rincian pengeluaran rutin Rp5.400.000/bulan, cicilan konsumtif PayLater dan kredit gawai Rp3.150.000/bulan, serta saldo dana darurat Rp4.000.000. Mengacu standar literasi keuangan OJK (rasio cicilan sehat ≤ 30% penghasilan dan dana darurat keluarga minimal 6× pengeluaran bulanan), diagnosis dan rencana perbaikan prioritas yang paling tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Proporsi Pengeluaran Bulanan Keluarga Ardi (% dari Rp9 Juta)",
      "caption": "Batas sehat rasio utang/cicilan OJK: maksimal 30% penghasilan.",
      "data": {
        "labels": [
          "Kebutuhan Rutin",
          "Cicilan Utang",
          "Sisa Kas/Tabungan"
        ],
        "values": [
          60,
          35,
          5
        ],
        "unit": "%"
      }
    },
    "options": [
      "Rasio cicilan sudah melewati batas aman (35% > 30%) dan dana darurat jauh di bawah target Rp32.400.000; hentikan utang konsumtif baru, lunasi cicilan berbunga tertinggi, lalu bangun dana darurat",
      "Keuangan keluarga Ardi sudah sehat karena masih terdapat sisa kas 5% setiap bulan untuk investasi saham berisiko tinggi",
      "Dana darurat Rp4.000.000 sudah mencukupi kebutuhan keluarga selama 6 bulan sehingga cicilan baru untuk kendaraan masih aman diambil",
      "Langkah terbaik adalah menambah pinjaman daring baru untuk menutupi dana darurat hingga mencapai Rp32.400.000 sekaligus",
      "Keluarga Ardi perlu memangkas seluruh biaya pangan dan kesehatan hingga tersisa 20% agar bisa melunasi PayLater dalam satu bulan"
    ],
    "answerIndex": 0,
    "formulaHint": "Rasio Cicilan = Cicilan ÷ Penghasilan (sehat ≤ 30%); Dana Darurat Keluarga = 6 × Pengeluaran Rutin Bulanan.",
    "solution": [
      "Hitung rasio cicilan: Rp3.150.000 ÷ Rp9.000.000 = 35%, melampaui batas aman maksimal 30% (Rp2.700.000).",
      "Hitung target dana darurat minimal 6 bulan pengeluaran rutin: 6 × Rp5.400.000 = Rp32.400.000 (saat ini baru Rp4.000.000).",
      "Prioritas perbaikan: setop utang konsumtif, percepat pelunasan cicilan berbunga tinggi, dan alihkan penghematan untuk membentuk dana darurat likuid."
    ]
  },
  {
    "id": "k10-cur-73",
    "conceptKey": "g10:bab1:klasifikasi-barang-substitusi-komplementer-kasus",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Alat Pemuas Kebutuhan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Ketika tarif tiket pesawat rute Jakarta–Yogyakarta melonjak 40% menjelang libur panjang, penjualan tiket kereta api eksekutif naik 28% sementara pembelian layanan bagasi tambahan pesawat turun 32%. Pengelompokan hubungan antarbarang dan implikasi strategi bisnis yang paling tepat dari fenomena tersebut adalah...",
    "options": [
      "Penurunan pembelian bagasi pesawat membuktikan bahwa bagasi dan kereta api merupakan pasangan barang substitusi langsung",
      "Pesawat dan kereta api bersifat substitusi, sedangkan tiket pesawat dan bagasi tambahan bersifat komplementer sehingga operator kereta dapat menambah gerbong saat puncak liburan",
      "Pesawat dan kereta api bersifat komplementer, sedangkan tiket pesawat dan bagasi tambahan bersifat substitusi karena keduanya dipakai penumpang yang sama",
      "Ketiga jasa tersebut merupakan barang bebas yang tidak saling memengaruhi ketika terjadi perubahan tarif",
      "Tiket kereta api merupakan barang inferior karena permintaannya naik saat tarif moda transportasi lain meningkat"
    ],
    "answerIndex": 1,
    "formulaHint": "Substitusi: harga barang A naik → permintaan barang B naik; Komplementer: harga barang A naik → permintaan barang C turun.",
    "solution": [
      "Kenaikan tarif pesawat mendorong konsumen beralih ke kereta api (+28%), menandakan keduanya barang substitusi (saling menggantikan).",
      "Bagasi tambahan pesawat dipakai bersama tiket pesawat; saat penumpang pesawat berkurang, permintaan bagasi ikut merosot (−32%), menandakan barang komplementer.",
      "Respons bisnis strategis: operator kereta dapat menambah kapasitas kursi/gerbong untuk menangkap limpahan permintaan."
    ]
  },
  {
    "id": "k10-cur-74",
    "conceptKey": "g10:bab1:skala-prioritas-umkm-krisis-modal-kerja",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Pengambilan Keputusan Skala Prioritas UMKM",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "UMKM roti rumahan milik Bu Santi menghadapi kenaikan harga tepung 25% sementara kas tunai yang tersedia minggu ini hanya Rp12.000.000. Berdasarkan tabel kebutuhan pengeluaran mendesak di bawah ini, urutan keputusan alokasi dana paling rasional untuk menjaga kelangsungan produksi sekaligus reputasi pelanggan adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Kebutuhan Kas Mingguan UMKM Roti Bu Santi",
      "caption": "Saldo kas tersedia saat ini: Rp12.000.000.",
      "headers": [
        "Pos",
        "Kebutuhan",
        "Nominal",
        "Dampak Jika Ditunda"
      ],
      "rows": [
        [
          "P1",
          "Pembelian tepung & ragi untuk pesanan masuk",
          "Rp6.500.000",
          "Produksi berhenti total & penalti batal"
        ],
        [
          "P2",
          "Upah mingguan 4 karyawan produksi",
          "Rp4.000.000",
          "Mogok kerja & operasional lumpuh"
        ],
        [
          "P3",
          "Renovasi neon box etalase depan",
          "Rp4.500.000",
          "Tampilan toko tetap layak seperti biasa"
        ],
        [
          "P4",
          "Servis ringan termostat oven utama",
          "Rp1.200.000",
          "Suhu tidak stabil, risiko roti gosong"
        ]
      ]
    },
    "options": [
      "Meminjam Rp4.200.000 berbunga harian tinggi agar keempat pos langsung dieksekusi bersamaan minggu ini",
      "Membagi Rp12.000.000 secara merata Rp3.000.000 per pos supaya setiap kebutuhan mendapat alokasi adil",
      "Mendahulukan P1, P2, dan P4 (total Rp11.700.000) lalu menunda P3 hingga arus kas dari penjualan pesanan terkumpul",
      "Mendahulukan P1 dan P3 (total Rp11.000.000) agar tampilan toko menarik pembeli baru sambil menunda upah karyawan",
      "Mendahulukan P2, P3, dan P4 (total Rp9.700.000) lalu membatalkan seluruh pesanan tepung minggu ini"
    ],
    "answerIndex": 2,
    "formulaHint": "Alokasikan kas terbatas ke pos Penting & Mendesak (kuadran I) yang menjaga keberlanjutan produksi dan kualitas sebelum pos estetika.",
    "solution": [
      "P1 (bahan baku pesanan Rp6.500.000), P2 (upah pekerja Rp4.000.000), dan P4 (servis oven Rp1.200.000) krusial agar produksi berjalan dan kualitas roti terjaga.",
      "Total P1 + P2 + P4 = Rp11.700.000 (masih di bawah kas Rp12.000.000, menyisakan cadangan Rp300.000).",
      "P3 (renovasi neon box) bersifat penting-tidak mendesak sehingga rasional ditunda tanpa perlu utang berbunga tinggi."
    ]
  },
  {
    "id": "k10-cur-75",
    "conceptKey": "g10:bab1:debat-positif-normatif-kebijakan-upah-minimum",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Pernyataan Positif vs Normatif",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam rapat dewan pengupahan provinsi muncul lima pernyataan dari perwakilan buruh, pengusaha, dan akademisi mengenai rencana kenaikan UMP sebesar 8%. Pernyataan yang merupakan analisis EKONOMI POSITIF sekaligus berada dalam ruang lingkup EKONOMI MIKRO adalah...",
    "options": [
      "Berdasarkan data BPS, inflasi tahunan nasional pada kuartal III tercatat sebesar 2,8% dan pertumbuhan PDB mencapai 5,05%",
      "Pengusaha sebaiknya menyisihkan sebagian keuntungan untuk program jaminan pendidikan anak-anak pekerja kontrak",
      "Kenaikan suku bunga acuan Bank Indonesia berpotensi memperlambat laju pertumbuhan kredit investasi agregat nasional",
      "Kenaikan UMP 8% diperkirakan meningkatkan biaya tenaga kerja pabrik garmen sebesar 5,2% dan berpotensi menurunkan jam lembur pekerja baru",
      "Pemerintah provinsi seharusnya menetapkan kenaikan UMP minimal 12% demi mewujudkan keadilan sosial bagi seluruh buruh"
    ],
    "answerIndex": 3,
    "formulaHint": "Ekonomi Positif = hubungan sebab-akibat berbasis fakta/prediksi empiris tanpa kata \"seharusnya/sebaiknya\"; Ekonomi Mikro = lingkup satu industri/perusahaan.",
    "solution": [
      "Pernyataan tentang dampak kenaikan UMP 8% terhadap biaya tenaga kerja pabrik garmen (+5,2%) dan penurunan jam lembur merupakan prediksi kausal terukur tanpa opini moral (ekonomi positif) pada unit industri/perusahaan (ekonomi mikro).",
      "Pernyataan yang mengandung kata \"seharusnya\" atau \"sebaiknya\" merupakan ekonomi normatif karena memuat pertimbangan nilai.",
      "Pernyataan tentang inflasi nasional, PDB, suku bunga BI, dan kredit agregat bersifat positif tetapi berada dalam ruang lingkup ekonomi makro."
    ]
  },
  {
    "id": "k10-cur-76",
    "conceptKey": "g10:bab1:interaksi-mikro-makro-guncangan-harga-pangan",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Keterkaitan Mikro & Makro)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan alur transmisi guncangan ekonomi berikut dari tingkat perusahaan/pasar komoditas hingga indikator nasional. Analisis yang paling tepat menjelaskan hubungan antara kajian ekonomi mikro dan ekonomi makro pada diagram tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Transmisi Guncangan Gagal Panen ke Perekonomian Nasional",
      "caption": "Keterkaitan keputusan rumah tangga/pasar komoditas dengan variabel agregat.",
      "data": {
        "steps": [
          "Gagal Panen Cabai",
          "Harga Pasar Melonjak",
          "IHK & Inflasi Naik",
          "Daya Beli Agregat Turun"
        ]
      }
    },
    "options": [
      "Kajian ekonomi mikro dan makro sepenuhnya terpisah sehingga lonjakan harga komoditas tidak pernah memengaruhi indeks harga konsumen",
      "Kenaikan inflasi nasional hanya disebabkan oleh kebijakan bank sentral dan tidak berkaitan dengan perilaku produsen pertanian",
      "Penurunan daya beli agregat masyarakat merupakan variabel ekonomi mikro karena hanya dialami satu rumah tangga saja",
      "Gagal panen pada satu daerah termasuk kajian ekonomi deskriptif yang tidak memerlukan analisis teori ekonomi",
      "Ketidakseimbangan pasokan pada pasar satu komoditas (mikro) dapat merambat menjadi tekanan inflasi umum dan pelemahan konsumsi nasional (makro)"
    ],
    "answerIndex": 4,
    "formulaHint": "Peristiwa mikro (guncangan pasokan komoditas strategis berbobot besar) dapat beragregasi memengaruhi indikator makro (IHK, inflasi, konsumsi nasional).",
    "solution": [
      "Gagal panen dan lonjakan harga pada pasar cabai/beras adalah fenomena ekonomi mikro (penawaran-permintaan satu komoditas).",
      "Karena pangan memiliki bobot besar dalam keranjang IHK, lonjakan harga pangan mendorong inflasi nasional dan menekan daya beli agregat (ekonomi makro).",
      "Hal ini menunjukkan ekonomi mikro menjadi fondasi bagi dinamika ekonomi makro."
    ]
  },
  {
    "id": "k10-cur-77",
    "conceptKey": "g10:bab1:motif-ekonomi-ekstrinsik-sosial-csr-perusahaan",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Motif Ekonomi & Rasionalitas Pelaku",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah perusahaan minuman lokal menyisihkan Rp500 dari setiap botol terjual untuk program penanaman mangrove pesisir. Setelah kampanye dipublikasikan, pangsa pasar perusahaan naik 18% karena konsumen muda menyukai merek peduli lingkungan. Evaluasi motif ekonomi yang paling akurat dari kasus tersebut adalah...",
    "options": [
      "Perusahaan memadukan motif sosial (pelestarian lingkungan) dengan motif memperoleh laba jangka panjang melalui peningkatan loyalitas merek",
      "Perusahaan melanggar prinsip ekonomi karena mengeluarkan dana tambahan yang mengurangi margin keuntungan per botol",
      "Tindakan perusahaan murni didorong motif non-ekonomi karena seluruh program lingkungan pasti merugikan keuangan usaha",
      "Konsumen yang membeli produk tersebut bertindak tidak rasional sebab kepuasan psikologis tidak diakui dalam ilmu ekonomi",
      "Motif mencari kekuasaan ekonomi merupakan satu-satunya pendorong perusahaan melaksanakan kegiatan sosial"
    ],
    "answerIndex": 0,
    "formulaHint": "Pelaku ekonomi rasional dapat memadukan motif laba, penghargaan/reputasi, dan motif sosial secara sinergis (shared value).",
    "solution": [
      "Program mangrove memenuhi motif sosial sekaligus membangun reputasi merek yang meningkatkan penjualan (+18%), sehingga selaras dengan motif mencari laba berkelanjutan.",
      "Dalam ekonomi modern, utilitas konsumen juga mencakup nilai kepedulian sosial sehingga pembelian produk ramah lingkungan tetap rasional.",
      "Prinsip ekonomi tidak melarang biaya tambahan selama manfaat marjinal yang diperoleh melebihi biaya marjinalnya."
    ]
  },
  {
    "id": "k10-cur-78",
    "conceptKey": "g10:bab2:pilihan-padat-karya-vs-padat-modal-how",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Masalah Pokok How)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah pabrik keripik singkong di kabupaten dengan tingkat pengangguran tinggi dan upah tenaga kerja relatif rendah membandingkan dua teknik produksi untuk menghasilkan 10.000 bungkus per bulan pada tabel berikut. Evaluasi keputusan paling efisien untuk menjawab masalah pokok ekonomi modern \"How\" adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Teknik Produksi 10.000 Bungkus Keripik/Bulan",
      "caption": "Biaya sewa mesin dan upah tenaga kerja dalam Rupiah per bulan.",
      "headers": [
        "Teknik Produksi",
        "Tenaga Kerja",
        "Biaya Upah Total",
        "Biaya Sewa & Listrik Mesin",
        "Total Biaya"
      ],
      "rows": [
        [
          "Teknik A (Padat Karya)",
          "15 orang",
          "Rp30.000.000",
          "Rp6.000.000",
          "Rp36.000.000"
        ],
        [
          "Teknik B (Padat Modal)",
          "3 orang",
          "Rp9.000.000",
          "Rp32.000.000",
          "Rp41.000.000"
        ]
      ]
    },
    "options": [
      "Menggabungkan seluruh biaya Teknik A dan B agar kapasitas pabrik menjadi dua kali lipat tanpa melihat permintaan pasar",
      "Memilih Teknik A (padat karya) karena biaya per bungkus lebih rendah Rp500 sekaligus menyerap tenaga kerja lokal yang melimpah",
      "Memilih Teknik B (padat modal) karena setiap industri modern wajib memakai otomatisasi penuh meski biayanya lebih mahal",
      "Memilih Teknik B karena biaya upah tenaga kerjanya hanya Rp9.000.000 sehingga otomatis menghasilkan laba tertinggi",
      "Menghentikan produksi keripik karena masalah \"How\" hanya ditentukan oleh selera konsumen akhir"
    ],
    "answerIndex": 1,
    "formulaHint": "Masalah \"How\" memilih kombinasi faktor produksi dengan biaya minimum (least-cost combination) sesuai kelimpahan sumber daya setempat.",
    "solution": [
      "Hitung biaya rata-rata Teknik A: Rp36.000.000 ÷ 10.000 bungkus = Rp3.600/bungkus.",
      "Hitung biaya rata-rata Teknik B: Rp41.000.000 ÷ 10.000 bungkus = Rp4.100/bungkus (lebih mahal Rp500/bungkus).",
      "Selain lebih hemat Rp5.000.000/bulan, Teknik A memanfaatkan faktor produksi tenaga kerja lokal yang berlimpah sehingga paling efisien secara ekonomi maupun sosial."
    ]
  },
  {
    "id": "k10-cur-79",
    "conceptKey": "g10:bab2:masalah-ekonomi-klasik-vs-modern-pangan",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Masalah Pokok Klasik vs Modern",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Panen raya tomat di dataran tinggi Garut menyebabkan harga di tingkat petani jatuh ke Rp1.500/kg, sementara pada saat bersamaan konsumen di Kalimantan harus membayar Rp18.000/kg akibat terbatasnya armada kapal berpendingin. Analisis kesenjangan tersebut dalam perspektif masalah pokok ekonomi klasik dan modern adalah...",
    "options": [
      "Masalah modern \"What\" belum terjawab sebab petani seharusnya tidak menanam komoditas hortikultura sama sekali",
      "Perbedaan harga antarwilayah tidak termasuk masalah pokok ekonomi karena harga selalu sama di seluruh pasar",
      "Pada teori klasik terjadi hambatan masalah distribusi (penyaluran), sedangkan pada teori modern belum optimalnya jawaban \"For Whom\" agar barang menjangkau konsumen lintas wilayah secara terjangkau",
      "Kasus tersebut murni masalah konsumsi karena masyarakat di luar Jawa tidak menyukai tomat segar dari Garut",
      "Kasus tersebut semata masalah produksi karena petani gagal menghasilkan jumlah tomat yang mencukupi"
    ],
    "answerIndex": 2,
    "formulaHint": "Klasik: Produksi, Distribusi, Konsumsi; Modern: What, How, For Whom (bagaimana hasil produksi didistribusikan kepada masyarakat).",
    "solution": [
      "Produksi tomat sebenarnya melimpah, tetapi rantai logistik/armada berpendingin lemah sehingga menimbulkan masalah Distribusi (aliran klasik).",
      "Dalam aliran modern, penentuan mekanisme penyaluran dan siapa yang dapat mengakses produk pada harga wajar merupakan inti masalah \"For Whom\".",
      "Solusi logistik rantai dingin (cold chain) akan memperbaiki efisiensi distribusi sekaligus menstabilkan harga petani dan konsumen."
    ],
    "media": {
      "type": "diagram_flow",
      "title": "Rantai Pasok Hortikultura & Hambatan Distribusi Antarwilayah",
      "caption": "Keterbatasan rantai dingin menciptakan disparitas harga Rp1.500/kg vs Rp18.000/kg.",
      "data": {
        "steps": [
          "Panen Raya Garut (Rp1.500)",
          "Hambatan Kapal Dingin",
          "Pasokan Luar Pulau Sempit",
          "Harga Konsumen Rp18.000"
        ]
      }
    }
  },
  {
    "id": "k10-cur-80",
    "conceptKey": "g10:bab2:masalah-for-whom-subsidi-energi-tepat-sasaran",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Distribusi Subsidi Energi (For Whom)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Audit fiskal menunjukkan bahwa 68% manfaat subsidi BBM berbasis barang terbuka justru dinikmati oleh 40% rumah tangga berpendapatan teratas yang memiliki kendaraan pribadi lebih banyak. Jika pemerintah mengubah skema menjadi subsidi tertutup berbasis data terpadu keluarga miskin, masalah pokok ekonomi modern yang sedang dikoreksi beserta alasannya adalah...",
    "options": [
      "Masalah \"What\", karena pemerintah menghentikan seluruh impor bahan bakar dan melarang kendaraan bermotor",
      "Masalah produksi klasik, karena subsidi tertutup secara langsung meningkatkan cadangan minyak mentah di perut bumi",
      "Masalah kelangkaan absolut, karena perubahan skema membuat pasokan energi fosil menjadi tidak terbatas",
      "Masalah \"For Whom\", karena perubahan skema memastikan alokasi manfaat sumber daya publik tersalur tepat kepada kelompok masyarakat yang paling membutuhkan",
      "Masalah \"How\", karena pemerintah mengganti kilang minyak lama dengan teknologi energi nuklir berbiaya rendah"
    ],
    "answerIndex": 3,
    "formulaHint": "For Whom menyangkut keadilan dan ketepatan sasaran distribusi output/manfaat ekonomi antarkelompok masyarakat.",
    "solution": [
      "Subsidi berbasis barang terbuka membuat kelompok mampu menikmati porsi terbesar karena konsumsi BBM mereka lebih tinggi.",
      "Transformasi ke subsidi tertutup (berbasis penerima manfaat terverifikasi) secara langsung menjawab pertanyaan \"Untuk siapa (For Whom) subsidi tersebut diperuntukkan?\" agar distribusi lebih adil dan fiskal lebih efisien."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Distribusi Penikmat Subsidi BBM Terbuka Menurut Kelompok Pendapatan (%)",
      "caption": "Ketidaktepatan sasaran subsidi barang terbuka menjadi dasar reformasi subsidi tertutup.",
      "data": {
        "labels": [
          "40% Terbawah",
          "20% Menengah",
          "40% Teratas"
        ],
        "values": [
          14,
          18,
          68
        ],
        "unit": "%"
      }
    }
  },
  {
    "id": "k10-cur-81",
    "conceptKey": "g10:bab2:keputusan-what-diversifikasi-pabrik-tekstil",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Masalah Pokok What)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah produsen tekstil domestik mengamati penurunan permintaan kain konvensional sebesar 22% dalam dua tahun terakhir, sementara permintaan kain serat daur ulang ramah lingkungan untuk merek pakaian olahraga tumbuh 35% per tahun. Keputusan strategis perusahaan untuk mengalihkan 60% kapasitas mesin ke kain serat daur ulang menjawab masalah pokok ekonomi modern...",
    "options": [
      "For Whom semata karena perusahaan hanya memindahkan gudang distribusi ke luar pulau",
      "How semata karena perusahaan tidak mengubah jenis maupun komposisi produk yang dijual",
      "Distribusi klasik karena perusahaan hanya memangkas jumlah perantara pedagang grosir",
      "Konsumsi klasik karena perusahaan menentukan sendiri tingkat pendapatan para pembelinya",
      "What (apa dan berapa banyak barang diproduksi) berdasarkan sinyal perubahan preferensi dan tren permintaan pasar"
    ],
    "answerIndex": 4,
    "formulaHint": "Menentukan jenis barang/jasa yang diproduksi dan porsi kapasitasnya (60% kain daur ulang) merupakan inti masalah \"What\".",
    "solution": [
      "Perusahaan menanggapi sinyal pasar (kain biasa turun 22%, kain serat daur ulang naik 35%) dengan menentukan jenis produk dan proporsi produksinya (60% kapasitas).",
      "Penentuan jenis dan komposisi jumlah barang yang dihasilkan merupakan perwujudan masalah pokok ekonomi modern \"What\"."
    ]
  },
  {
    "id": "k10-cur-82",
    "conceptKey": "g10:bab2:kegagalan-pasar-barang-publik-lampu-jalan",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Kegagalan Pasar & Penyediaan Barang Publik",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam sistem ekonomi pasar murni, perusahaan swasta hampir tidak pernah mau membangun mercusuar laut atau penerangan jalan umum secara komersial. Analisis ekonomi paling tepat yang menjelaskan fenomena kegagalan pasar (market failure) tersebut adalah...",
    "options": [
      "Barang publik bersifat non-excludable dan non-rivalrous sehingga memicu perilaku penumpang gelap (free rider) yang membuat swasta sulit menarik bayaran",
      "Biaya pembangunan mercusuar lebih rendah daripada lampu rumah tangga sehingga keuntungan swasta terlalu kecil",
      "Masyarakat tidak membutuhkan penerangan jalan maupun mercusuar sehingga permintaannya bernilai nol",
      "Pemerintah melarang swasta memiliki bahan baku baja dan lampu LED dalam sistem ekonomi pasar murni",
      "Barang publik selalu mengalami penurunan harga terus-menerus akibat persaingan sempurna antarpengusaha"
    ],
    "answerIndex": 0,
    "formulaHint": "Barang publik murni = Non-rivalrous (dipakai bersama tidak saling mengurangi) & Non-excludable (sulit melarang orang yang tidak membayar) → masalah free rider.",
    "solution": [
      "Sifat non-excludable membuat kapal atau pejalan kaki yang tidak membayar tetap dapat menikmati cahaya mercusuar/lampu jalan (free rider problem).",
      "Sifat non-rivalrous berarti tambahan pengguna tidak mengurangi manfaat bagi pengguna lain.",
      "Karena swasta tidak dapat menagih biaya secara efektif, pasar gagal menyediakan barang publik secara optimal sehingga diperlukan intervensi pemerintah melalui pembiayaan pajak."
    ]
  },
  {
    "id": "k10-cur-83",
    "conceptKey": "g10:bab2:transisi-ekonomi-komando-ke-campuran-evaluasi",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip SIMAK UI / UTBK — Evaluasi Transformasi Sistem Ekonomi",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Negara X selama puluhan tahun menerapkan sistem ekonomi komando penuh dengan harga seluruh komoditas ditetapkan biro perencana pusat. Akibatnya antrean panjang barang pokok sering terjadi sementara gudang penuh barang berkualitas rendah yang tidak diminati warga. Jika Negara X melakukan reformasi menuju sistem ekonomi campuran, paket kebijakan paling konsisten adalah...",
    "options": [
      "Menetapkan harga seluruh barang konsumen tetap beku selamanya meskipun biaya bahan baku global berubah tajam",
      "Membuka kepemilikan swasta pada sektor non-strategis dan membiarkan harga menjadi sinyal kelangkaan, sembari mempertahankan regulasi antimonopoli serta jaring pengaman sosial",
      "Menghapus seluruh badan hukum publik, membubarkan regulator persaingan, dan membiarkan monopoli swasta menguasai air serta listrik tanpa pengawasan",
      "Memperketat larangan usaha swasta dan menaikkan kuota produksi pabrik negara tanpa survei kebutuhan konsumen",
      "Mengembalikan seluruh transaksi perdagangan menjadi sistem barter tradisional antarwilayah"
    ],
    "answerIndex": 1,
    "formulaHint": "Sistem Campuran memulihkan insentif & sinyal harga pasar di sektor swasta sambil menjaga peran korektif negara pada barang publik, antimonopoli, dan perlindungan sosial.",
    "solution": [
      "Antrean panjang (shortage) dan barang tak laku (surplus) di sistem komando muncul karena ketiadaan sinyal harga pasar dan rendahnya insentif inovasi.",
      "Transisi ke sistem campuran membuka ruang swasta serta mekanisme harga untuk memperbaiki efisiensi alokasi, namun tetap mempertahankan fungsi negara mencegah monopoli dan melindungi kelompok rentan."
    ]
  },
  {
    "id": "k10-cur-84",
    "conceptKey": "g10:bab2:ciri-negatif-ekonomi-pancasila-etatisme-monopoli",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Sistem Ekonomi Pancasila)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tabel tiga penyimpangan praktik ekonomi berikut dalam konteks Sistem Demokrasi Ekonomi Pancasila (Pasal 33 UUD NRI 1945). Pasangan identifikasi penyimpangan yang tepat untuk kasus X, Y, dan Z secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Tiga Kasus Penyimpangan Tata Kelola Perekonomian",
      "caption": "Klasifikasi penyimpangan yang ditolak dalam Sistem Demokrasi Ekonomi Indonesia.",
      "headers": [
        "Kasus",
        "Gambaran Praktik di Lapangan"
      ],
      "rows": [
        [
          "Kasus X",
          "Perusahaan besar bebas memangkas harga di bawah biaya produksi demi mematikan seluruh pesaing UMKM tanpa aturan"
        ],
        [
          "Kasus Y",
          "Aparatur negara mengambil alih seluruh usaha ritel dan melarang inisiatif swasta sehingga daya kreasi rakyat mati"
        ],
        [
          "Kasus Z",
          "Dua grup korporasi menguasai 90% distribusi pangan dan sepakat menahan pasokan agar harga melonjak"
        ]
      ]
    },
    "options": [
      "X = Sistem tradisional, Y = Pemusatan kartel swasta, Z = Free fight liberalism",
      "X = Ekonomi campuran, Y = Etatisme, Z = Persaingan sempurna yang efisien",
      "X = Free fight liberalism, Y = Etatisme, Z = Pemusatan kekuatan ekonomi (monopoli/kartel merugikan)",
      "X = Etatisme, Y = Free fight liberalism, Z = Ekonomi kerakyatan berbasis koperasi",
      "X = Monopoli alamiah BUMN, Y = Mekanisme pasar sehat, Z = Etatisme daerah"
    ],
    "answerIndex": 2,
    "formulaHint": "3 hal yang ditolak Demokrasi Ekonomi Pancasila: Free fight liberalism (persaingan bebas saling mematikan), Etatisme (dominasi negara mematikan kreasi rakyat), dan Monopoli/pemusatan ekonomi merugikan.",
    "solution": [
      "Kasus X menggambarkan persaingan bebas tanpa aturan yang menumbuhkan eksploitasi dan mematikan pelaku lemah (Free fight liberalism).",
      "Kasus Y menggambarkan dominasi mutlak negara dan aparaturnya yang mematikan potensi serta daya kreasi unit ekonomi luar sektor negara (Etatisme).",
      "Kasus Z menggambarkan pemusatan kekuatan ekonomi pada satu kelompok dalam bentuk monopoli/kartel yang merugikan masyarakat."
    ]
  },
  {
    "id": "k10-cur-85",
    "conceptKey": "g10:bab2:peran-negara-eksternalitas-pajak-pigouvian",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Intervensi Pemerintah pada Sistem Campuran",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah kawasan industri tekstil membuang limbah cair tanpa pengolahan ke sungai sehingga petambak ikan di hilir mengalami kerugian Rp1,2 miliar/tahun. Dalam kerangka sistem ekonomi campuran, instrumen kebijakan ekonomi yang paling tepat untuk menginternalisasi eksternalitas negatif tanpa mematikan industri secara langsung adalah...",
    "options": [
      "Membiarkan masalah selesai sendiri melalui pasar bebas tanpa sanksi agar iklim investasi tetap longgar",
      "Menutup permanen seluruh petambak ikan di hilir karena kontribusi pajaknya lebih kecil daripada pabrik tekstil",
      "Menetapkan harga jual pakaian jadi serendah mungkin agar pabrik tidak memiliki anggaran untuk berproduksi",
      "Mengenakan pajak lingkungan berbasis volume limbah (pajak Pigouvian) serta insentif keringanan pajak bagi pabrik yang memasang instalasi pengolahan air limbah (IPAL)",
      "Memberikan subsidi tambahan bahan pewarna kimia kepada pabrik agar biaya produksinya makin rendah"
    ],
    "answerIndex": 3,
    "formulaHint": "Eksternalitas negatif dikoreksi melalui pajak lingkungan (membuat biaya privat mencerminkan biaya sosial) dan insentif teknologi bersih.",
    "solution": [
      "Tanpa intervensi, pabrik hanya menanggung biaya privat dan mengabaikan biaya eksternal (kerugian petambak Rp1,2 miliar/tahun).",
      "Pajak lingkungan berbasis volume limbah memaksa produsen menginternalisasi biaya sosialnya, sedangkan insentif IPAL mendorong adopsi produksi bersih.",
      "Kebijakan ini menyeimbangkan pertumbuhan industri dengan kelestarian lingkungan dan hak ekonomi petambak."
    ]
  },
  {
    "id": "k10-cur-86",
    "conceptKey": "g10:bab2:evaluasi-sistem-ekonomi-indeks-gini-pertumbuhan",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
    "subchapter_code": "10.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perbandingan Kinerja Sistem Ekonomi",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menampilkan indikator kinerja ekonomi dua negara imajiner selama 10 tahun terakhir. Negara Alpha menganut pasar bebas dengan pajak sangat minimal, sedangkan Negara Beta menganut sistem campuran dengan pajak progresif dan jaminan pendidikan-kesehatan universal. Kesimpulan analitis yang paling akurat adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Indikator Ekonomi Negara Alpha vs Negara Beta",
      "caption": "Rasio Gini mendekati 1 menandakan ketimpangan pendapatan semakin tinggi.",
      "headers": [
        "Indikator (Rata-rata 10 Tahun)",
        "Negara Alpha (Pasar Bebas)",
        "Negara Beta (Campuran)"
      ],
      "rows": [
        [
          "Pertumbuhan PDB/tahun",
          "6,4%",
          "5,1%"
        ],
        [
          "Rasio Gini (Ketimpangan)",
          "0,52",
          "0,31"
        ],
        [
          "Akses Layanan Kesehatan Dasar",
          "68% penduduk",
          "98% penduduk"
        ],
        [
          "Jumlah Paten Inovasi Swasta",
          "Tinggi",
          "Tinggi"
        ]
      ]
    },
    "options": [
      "Negara Beta mengalami kegagalan total karena pertumbuhan PDB-nya 1,3% lebih rendah dibandingkan Negara Alpha",
      "Pajak progresif di Negara Beta terbukti mematikan seluruh kegiatan inovasi dan paten sektor swasta",
      "Rasio Gini 0,52 di Negara Alpha menunjukkan distribusi pendapatan jauh lebih merata daripada 0,31 di Negara Beta",
      "Sistem campuran selalu menghasilkan pertumbuhan PDB lebih cepat daripada seluruh sistem ekonomi lainnya tanpa pengecualian",
      "Negara Alpha unggul dalam laju pertumbuhan agregat tetapi menanggung ketimpangan dan kesenjangan akses layanan dasar lebih tinggi, sedangkan Negara Beta menyeimbangkan inovasi pasar dengan pemerataan"
    ],
    "answerIndex": 4,
    "formulaHint": "Trade-off efisiensi vs pemerataan: rasio Gini makin kecil = makin merata; sistem campuran menyeimbangkan insentif pasar dan redistribusi.",
    "solution": [
      "Negara Alpha mencatat pertumbuhan lebih tinggi (6,4%), namun ketimpangannya tinggi (Gini 0,52) dan 32% penduduk belum mengakses layanan kesehatan dasar.",
      "Negara Beta mempertahankan inovasi swasta tinggi dengan ketimpangan jauh lebih rendah (Gini 0,31) dan akses kesehatan 98% melalui pajak progresif dan belanja publik.",
      "Perbandingan ini menggambarkan trade-off klasik antara akselerasi pertumbuhan pasar murni dan pemerataan kesejahteraan pada sistem campuran."
    ]
  },
  {
    "id": "k10-cur-87",
    "conceptKey": "g10:bab3:keseimbangan-konsumen-gossen-ii-anggaran",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Keseimbangan Konsumen (Hukum Gossen II)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dina memiliki anggaran Rp50.000 untuk membeli Roti (harga Px = Rp10.000/buah) dan Jus Buah (harga Py = Rp10.000/gelas). Tabel berikut menunjukkan tambahan kepuasan (Marginal Utility / MU) tiap unit konsumsi. Kombinasi pembelian yang memaksimumkan kepuasan total Dina sesuai Hukum Gossen II adalah...",
    "media": {
      "type": "table",
      "title": "Skedul Utilitas Marjinal (MU) Roti dan Jus Buah Dina",
      "caption": "Anggaran total I = Rp50.000; Px = Rp10.000 dan Py = Rp10.000.",
      "headers": [
        "Unit ke-",
        "MU Roti (util)",
        "MU Jus Buah (util)"
      ],
      "rows": [
        [
          "1",
          "50",
          "40"
        ],
        [
          "2",
          "40",
          "35"
        ],
        [
          "3",
          "30",
          "25"
        ],
        [
          "4",
          "20",
          "15"
        ]
      ]
    },
    "options": [
      "3 Roti dan 2 Jus Buah dengan total utilitas 195 util",
      "4 Roti dan 1 Jus Buah dengan total utilitas 180 util",
      "2 Roti dan 3 Jus Buah dengan total utilitas 190 util",
      "1 Roti dan 4 Jus Buah dengan total utilitas 165 util",
      "3 Roti dan 3 Jus Buah dengan total utilitas 220 util"
    ],
    "answerIndex": 0,
    "formulaHint": "Syarat keseimbangan konsumen: MUx ÷ Px = MUy ÷ Py dan seluruh anggaran habis terpakai (Px·Qx + Py·Qy = I).",
    "solution": [
      "Karena Px = Py = Rp10.000 dan anggaran Rp50.000, Dina dapat membeli total 5 unit gabungan Roti + Jus Buah.",
      "Alokasikan tiap Rp10.000 ke unit dengan MU tertinggi secara berturut-turut: (1) Roti-1 = 50, (2) Roti-2 = 40, (3) Jus-1 = 40, (4) Jus-2 = 35, (5) Roti-3 = 30.",
      "Total belanja: 3 Roti + 2 Jus Buah = Rp30.000 + Rp20.000 = Rp50.000, menghasilkan Total Utility = (50 + 40 + 30) + (40 + 35) = 195 util (tertinggi yang terjangkau; kombinasi 3 Roti + 3 Jus Buah membutuhkan Rp60.000 sehingga melampaui anggaran)."
    ]
  },
  {
    "id": "k10-cur-88",
    "conceptKey": "g10:bab3:hukum-gossen-i-titik-jenuh-utilitas-marjinal",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Pendekatan Kardinal)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut menampilkan Total Utility (TU) seorang pelari yang meminum air kelapa gelas demi gelas seusai maraton. Berdasarkan kurva tersebut, hubungan antara Total Utility (TU) dan Marginal Utility (MU) sesuai Hukum Gossen I yang paling tepat adalah...",
    "media": {
      "type": "chart_line",
      "title": "Kurva Total Utility (TU) Konsumsi Air Kelapa",
      "caption": "Sumbu X: Jumlah gelas air kelapa; Sumbu Y: Total Utility (util).",
      "data": {
        "labels": [
          "1",
          "2",
          "3",
          "4",
          "5",
          "6"
        ],
        "values": [
          30,
          52,
          66,
          72,
          72,
          65
        ],
        "unit": " util",
        "yLabel": "Total Utility (TU)"
      }
    },
    "options": [
      "Hukum Gossen I tidak berlaku pada grafik tersebut karena TU sempat bernilai konstan antara gelas ke-4 dan ke-5",
      "Titik jenuh tercapai pada gelas ke-5 saat TU maksimum (72 util) dan MU = 0, sedangkan gelas ke-6 menghasilkan MU negatif (−7 util)",
      "MU terus meningkat dari gelas ke-1 hingga gelas ke-4 karena nilai TU bergerak naik menuju 72 util",
      "Titik jenuh terjadi pada gelas ke-1 sebab tambahan kepuasan paling besar muncul di gelas pertama",
      "Konsumsi gelas ke-6 masih meningkatkan kepuasan total karena nilainya 65 util masih lebih besar daripada nol"
    ],
    "answerIndex": 1,
    "formulaHint": "MU = ΔTU ÷ ΔQ. Saat TU mencapai puncak maksimum, MU = 0 (titik jenuh); setelah itu TU turun dan MU < 0.",
    "solution": [
      "Hitung MU tiap gelas: gelas 1 = +30, gelas 2 = +22, gelas 3 = +14, gelas 4 = +6, gelas 5 = 72 − 72 = 0, gelas 6 = 65 − 72 = −7 util.",
      "Terlihat MU terus menurun sejak gelas ke-2 (Law of Diminishing Marginal Utility / Hukum Gossen I).",
      "Saat TU maksimum di gelas ke-5 (72 util), MU = 0 (titik jenuh), dan menambah gelas ke-6 menurunkan TU (MU = −7 util)."
    ]
  },
  {
    "id": "k10-cur-89",
    "conceptKey": "g10:bab3:kurva-indiferensi-pergeseran-budget-line-harga",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Pendekatan Ordinal (Indifference Curve & Budget Line)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam pendekatan perilaku konsumen ordinal, garis anggaran (budget line) Rina menghubungkan konsumsi Buku (sumbu X) dan Kopi (sumbu Y). Apabila pendapatan bulanan Rina tetap, harga Kopi tetap, tetapi harga Buku turun 25% karena diskon festival literasi, dampak geometris dan ekonomi yang terjadi adalah...",
    "options": [
      "Dua kurva indiferensi Rina akan saling berpotongan pada titik kombinasi pembelian yang baru",
      "Titik keseimbangan konsumen berpindah ke kurva indiferensi yang lebih rendah karena harga barang X turun",
      "Garis anggaran berotasi keluar pada sumbu X (Buku) sehingga Rina dapat mencapai kurva indiferensi yang lebih tinggi",
      "Seluruh garis anggaran bergeser sejajar ke kanan atas pada sumbu X maupun sumbu Y dengan kemiringan tetap",
      "Garis anggaran berotasi ke dalam pada sumbu Y (Kopi) sehingga daya beli riil Rina berkurang"
    ],
    "answerIndex": 2,
    "formulaHint": "Penurunan Px saja meningkatkan jumlah maksimum X yang terbeli (I ÷ Px naik), sehingga budget line berotasi keluar di sumbu X (slope −Px/Py makin landai).",
    "solution": [
      "Saat Px turun 25% sementara I dan Py tetap, titik potong sumbu Y (I ÷ Py) tidak berubah, sedangkan titik potong sumbu X (I ÷ Px) bergeser lebih jauh ke kanan.",
      "Rotasi keluar ini memperluas himpunan konsumsi terjangkau sehingga titik singgung baru berada pada kurva indiferensi yang lebih tinggi (kepuasan meningkat).",
      "Kurva indiferensi tidak pernah saling berpotongan karena melanggar asumsi konsistensi/transitivitas preferensi."
    ]
  },
  {
    "id": "k10-cur-90",
    "conceptKey": "g10:bab3:keseimbangan-konsumen-harga-berbeda-rasio-mu",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Optimalisasi Alokasi Belanja Konsumen Rasional",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Saat ini Fajar mengonsumsi kombinasi barang A (harga Pa = Rp20.000) dan barang B (harga Pb = Rp5.000) dengan seluruh anggarannya habis terpakai. Pada kombinasi tersebut, utilitas marjinal barang A adalah MUa = 80 util dan barang B adalah MUb = 30 util. Agar kepuasan total Fajar meningkat tanpa menambah anggaran, penyesuaian konsumsi yang harus dilakukan adalah...",
    "options": [
      "Mempertahankan kombinasi saat ini karena anggaran Fajar sudah habis terpakai seluruhnya",
      "Menambah pembelian barang A dan B secara bersamaan dengan mengambil pinjaman konsumtif",
      "Menghentikan pembelian barang B seluruhnya sebab harganya terlalu murah dibanding barang A",
      "Mengurangi pembelian barang A dan mengalihkan dananya untuk menambah barang B hingga MUa ÷ Pa = MUb ÷ Pb",
      "Menambah pembelian barang A dan mengurangi barang B karena MUa (80) lebih besar daripada MUb (30)"
    ],
    "answerIndex": 3,
    "formulaHint": "Bandingkan kepuasan per Rupiah: MUa ÷ Pa vs MUb ÷ Pb. Alihkan belanja ke barang dengan MU per Rupiah lebih tinggi.",
    "solution": [
      "Hitung kepuasan per Rp1.000 barang A: 80 ÷ 20 = 4 util per Rp1.000.",
      "Hitung kepuasan per Rp1.000 barang B: 30 ÷ 5 = 6 util per Rp1.000.",
      "Karena setiap rupiah yang dibelanjakan pada barang B memberi tambahan utilitas lebih besar (6 > 4), Fajar harus mengurangi A dan menambah B hingga rasio MU/P keduanya seimbang."
    ]
  },
  {
    "id": "k10-cur-91",
    "conceptKey": "g10:bab3:law-of-diminishing-returns-tabel-tp-mp-ap",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Hukum Hasil Tambahan Makin Berkurang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah bengkel konveksi dengan 3 mesin jahit tetap mencatat output kemeja per hari saat jumlah penjahit ditambah bertahap pada tabel berikut. Mulai pekerja ke berapakah Hukum Hasil Tambahan yang Semakin Berkurang (Law of Diminishing Marginal Returns) mulai berlaku dan kapan tahap produksi rasional (Tahap II) berakhir?",
    "media": {
      "type": "table",
      "title": "Fungsi Produksi Jangka Pendek Konveksi (Modal Mesin Tetap)",
      "caption": "L = jumlah penjahit; TP = Total Product (kemeja/hari).",
      "headers": [
        "Tenaga Kerja (L)",
        "Total Product (TP)",
        "Marginal Product (MP)",
        "Average Product (AP)"
      ],
      "rows": [
        [
          "1",
          "12",
          "12",
          "12,0"
        ],
        [
          "2",
          "30",
          "18",
          "15,0"
        ],
        [
          "3",
          "54",
          "24",
          "18,0"
        ],
        [
          "4",
          "72",
          "18",
          "18,0"
        ],
        [
          "5",
          "80",
          "8",
          "16,0"
        ],
        [
          "6",
          "80",
          "0",
          "13,3"
        ],
        [
          "7",
          "74",
          "−6",
          "10,6"
        ]
      ]
    },
    "options": [
      "Hukum diminishing returns mulai berlaku pada pekerja ke-7 saat MP bernilai negatif (−6) dan Tahap II berakhir di pekerja ke-3",
      "Hukum diminishing returns mulai berlaku pada pekerja ke-2 karena mesin jahit hanya berjumlah tiga unit",
      "Tahap II (daerah rasional produksi) berlangsung dari pekerja ke-1 sampai pekerja ke-3 saat AP terus naik",
      "Pabrik paling rasional mempekerjakan 7 penjahit agar seluruh tenaga kerja di sekitar bengkel terserap",
      "Hukum diminishing returns mulai berlaku pada pekerja ke-4 (MP turun dari 24 ke 18) dan Tahap II berakhir pada pekerja ke-6 saat TP maksimum (MP = 0)"
    ],
    "answerIndex": 4,
    "formulaHint": "Diminishing Marginal Returns dimulai tepat ketika MP mulai menurun setelah mencapai puncaknya; Tahap II berlangsung sejak AP maksimum (MP = AP) hingga TP maksimum (MP = 0).",
    "solution": [
      "Amati kolom MP: 12 → 18 → 24 (puncak pada L = 3) → 18 (L = 4). Jadi Law of Diminishing Marginal Returns mulai bekerja pada pekerja ke-4.",
      "AP mencapai maksimum (18,0) saat L = 3–4 (berpotongan dengan MP di L = 4), yang menandai awal Tahap II (daerah produksi rasional).",
      "TP mencapai maksimum 80 unit pada L = 6 (MP = 0), yang menandai batas akhir Tahap II; pekerja ke-7 masuk Tahap III (MP negatif) yang tidak efisien."
    ]
  },
  {
    "id": "k10-cur-92",
    "conceptKey": "g10:bab3:keseimbangan-produsen-isoquant-isocost-mrts",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Least-Cost Combination (Isoquant & Isocost)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perusahaan manufaktur memproduksi komponen elektronik menggunakan Tenaga Kerja (upah w = Rp100.000/jam) dan Mesin (sewa r = Rp200.000/jam). Saat ini produk marjinal tenaga kerja MPL = 40 unit dan produk marjinal mesin MPK = 50 unit. Untuk meminimalkan biaya produksi pada target output yang sama, keputusan kombinasi input yang tepat adalah...",
    "options": [
      "Menambah penggunaan tenaga kerja dan mengurangi sewa mesin hingga rasio MPL ÷ w sama dengan MPK ÷ r",
      "Menambah sewa mesin dan mengurangi tenaga kerja karena MPK (50 unit) lebih tinggi daripada MPL (40 unit)",
      "Mempertahankan kombinasi saat ini karena kedua faktor produksi sudah memiliki produk marjinal positif",
      "Mengurangi tenaga kerja dan mesin bersamaan sebesar 50% agar garis isocost bergeser mendekati titik nol",
      "Menaikkan tarif sewa mesin menjadi Rp250.000/jam agar produktivitas per rupiah mesin menjadi lebih tinggi"
    ],
    "answerIndex": 0,
    "formulaHint": "Keseimbangan produsen (least-cost): MPL ÷ w = MPK ÷ r. Perbanyak input dengan produktivitas per rupiah tertinggi.",
    "solution": [
      "Hitung output per Rp100.000 tenaga kerja: MPL ÷ w = 40 ÷ 1 = 40 unit per Rp100.000.",
      "Hitung output per Rp100.000 mesin: MPK ÷ r = 50 ÷ 2 = 25 unit per Rp100.000.",
      "Karena tenaga kerja menghasilkan output lebih besar per rupiah (40 > 25), perusahaan harus mensubstitusi sebagian mesin dengan tenaga kerja hingga MPL ÷ w = MPK ÷ r (titik singgung isoquant dan isocost)."
    ]
  },
  {
    "id": "k10-cur-93",
    "conceptKey": "g10:bab3:skala-ekonomis-vs-disekonomis-jangka-panjang",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Skala Hasil & Biaya Rata-Rata Jangka Panjang",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah perusahaan minuman memperluas pabriknya dengan menggandakan seluruh input (lahan, mesin, dan tenaga kerja naik 100%). Hasilnya, kapasitas output meningkat sebesar 135% sehingga biaya rata-rata jangka panjang (LRAC) turun dari Rp4.200 menjadi Rp3.570 per botol. Kondisi produksi jangka panjang tersebut menggambarkan...",
    "options": [
      "Titik tutup usaha karena harga jual per botol harus diturunkan mengikuti biaya rata-rata jangka panjang",
      "Increasing returns to scale (skala ekonomi) yang didorong spesialisasi kerja, diskon pembelian bahan baku curah, dan efisiensi mesin berkapasitas besar",
      "Decreasing returns to scale (disekonomi skala) karena biaya total perusahaan meningkat seiring penambahan mesin baru",
      "Law of diminishing marginal returns jangka pendek karena sebagian faktor produksi diasumsikan tetap",
      "Constant returns to scale karena rasio peningkatan output selalu sebanding dengan perubahan jumlah pekerja"
    ],
    "answerIndex": 1,
    "formulaHint": "Jangka panjang (semua input berubah): jika %ΔOutput > %ΔInput → Increasing Returns to Scale (Economies of Scale, LRAC turun).",
    "solution": [
      "Seluruh input berubah (100%), sehingga ini analisis jangka panjang, bukan diminishing returns jangka pendek.",
      "Karena kenaikan output (135%) melampaui kenaikan seluruh input (100%), perusahaan menikmati Increasing Returns to Scale (skala ekonomis) yang menekan biaya rata-rata jangka panjang (LRAC)."
    ],
    "media": {
      "type": "chart_line",
      "title": "Penurunan Biaya Rata-Rata Jangka Panjang (LRAC) Saat Skala Diperluas",
      "caption": "Output naik 135% ketika seluruh input digandakan 100%.",
      "data": {
        "labels": [
          "100 rb",
          "150 rb",
          "200 rb",
          "235 rb"
        ],
        "values": [
          4200,
          3920,
          3710,
          3570
        ],
        "unit": " Rp",
        "yLabel": "LRAC (Rp/botol)"
      }
    }
  },
  {
    "id": "k10-cur-94",
    "conceptKey": "g10:bab3:kurva-isoquant-cembung-substitusi-input",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Analisis Isoquant)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada sebuah kurva isoquant tingkat output Q = 1.000 unit, perpindahan dari titik A (20 mesin; 10 pekerja) ke titik B (14 mesin; 12 pekerja) menghemat 6 mesin untuk 2 pekerja tambahan, sedangkan dari titik B ke titik C (11 mesin; 14 pekerja) hanya menghemat 3 mesin untuk 2 pekerja tambahan. Makna ekonomi dari bentuk kurva isoquant yang cembung ke titik asal tersebut adalah...",
    "options": [
      "Tenaga kerja dan mesin harus selalu dipakai dalam rasio tetap sehingga tidak dapat saling menggantikan sama sekali",
      "Produktivitas tenaga kerja terus meningkat tanpa batas ketika jumlah mesin mendekati nol",
      "Tingkat substitusi teknis marjinal (MRTS) semakin menurun karena mesin dan tenaga kerja bukan substitusi sempurna",
      "Total output yang dihasilkan pada titik C lebih kecil dibandingkan output pada titik A karena jumlah mesin berkurang",
      "Biaya total produksi pada titik A, B, dan C pasti sama besar tanpa memperhatikan harga upah maupun sewa mesin"
    ],
    "answerIndex": 2,
    "formulaHint": "Sepanjang satu isoquant output selalu sama (Q = 1.000); kecembungan mencerminkan MRTS menurun (makin sulit mengganti mesin dengan pekerja).",
    "solution": [
      "Seluruh titik pada satu kurva isoquant menghasilkan tingkat output yang identik (1.000 unit), sehingga perpindahan dari titik A ke titik C tidak menurunkan output.",
      "MRTS dari A ke B = 6 ÷ 2 = 3 mesin/pekerja, lalu turun menjadi 3 ÷ 2 = 1,5 mesin/pekerja dari B ke C.",
      "Penurunan MRTS inilah yang membuat kurva isoquant cembung ke titik asal karena mesin dan tenaga kerja bukan substitusi sempurna."
    ]
  },
  {
    "id": "k10-cur-95",
    "conceptKey": "g10:bab3:analisis-bep-unit-rupiah-target-laba-umkm",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Biaya & Break-Even Point (BEP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah kedai kopi memiliki biaya tetap (sewa tempat, penyusutan mesin, dan gaji tetap) sebesar Rp18.000.000/bulan, biaya variabel rata-rata Rp9.000/gelas, dan harga jual Rp24.000/gelas. Berapakah jumlah penjualan minimal agar mencapai titik impas (BEP) serta jumlah penjualan yang dibutuhkan untuk meraih laba bersih Rp12.000.000/bulan?",
    "options": [
      "BEP 1.200 gelas/bulan dan target laba tercapai pada 1.700 gelas/bulan",
      "BEP 2.000 gelas/bulan dan target laba tercapai pada 3.333 gelas/bulan",
      "BEP 1.500 gelas/bulan dan target laba tercapai pada 2.500 gelas/bulan",
      "BEP 1.200 gelas/bulan dan target laba tercapai pada 2.000 gelas/bulan",
      "BEP 750 gelas/bulan dan target laba tercapai pada 1.250 gelas/bulan"
    ],
    "answerIndex": 3,
    "formulaHint": "Margin Kontribusi = P − AVC; BEP (unit) = FC ÷ (P − AVC); Q Target Laba = (FC + Laba) ÷ (P − AVC).",
    "solution": [
      "Hitung margin kontribusi per gelas: Rp24.000 − Rp9.000 = Rp15.000/gelas.",
      "Hitung BEP (unit): Rp18.000.000 ÷ Rp15.000 = 1.200 gelas/bulan (BEP Rupiah = Rp28.800.000).",
      "Hitung volume target laba Rp12.000.000: (Rp18.000.000 + Rp12.000.000) ÷ Rp15.000 = Rp30.000.000 ÷ Rp15.000 = 2.000 gelas/bulan."
    ]
  },
  {
    "id": "k10-cur-96",
    "conceptKey": "g10:bab3:shutdown-point-p-vs-avc-keputusan-jangka-pendek",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Titik Tutup Usaha (Shutdown Point)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Akibat banjir yang menurunkan kunjungan wisata sementara, sebuah hotel kecil mencatat harga sewa kamar pasar turun ke Rp260.000/malam pada tingkat output optimal 50 kamar/malam. Biaya tetap hotel Rp5.000.000/malam (AFC = Rp100.000) dan biaya variabel rata-rata AVC = Rp210.000/kamar (sehingga AC = Rp310.000). Keputusan jangka pendek paling rasional bagi manajemen hotel adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Kerugian Harian: Tetap Beroperasi vs Tutup Sementara",
      "caption": "Volume operasi optimal = 50 kamar/malam; harga pasar = Rp260.000/kamar.",
      "headers": [
        "Indikator Harian",
        "Tetap Beroperasi (50 Kamar)",
        "Tutup Sementara (0 Kamar)"
      ],
      "rows": [
        [
          "Penerimaan Total (TR)",
          "Rp13.000.000",
          "Rp0"
        ],
        [
          "Biaya Variabel Total (TVC)",
          "Rp10.500.000",
          "Rp0"
        ],
        [
          "Biaya Tetap Total (TFC)",
          "Rp5.000.000",
          "Rp5.000.000"
        ],
        [
          "Laba / Rugi Bersih",
          "−Rp2.500.000",
          "−Rp5.000.000"
        ]
      ]
    },
    "options": [
      "Langsung menutup operasional hari ini juga karena harga pasar lebih rendah daripada biaya rata-rata total (AC = Rp310.000)",
      "Tetap beroperasi karena hotel masih membukukan laba ekonomi bersih sebesar Rp2.500.000 per malam",
      "Menaikkan harga sepihak menjadi Rp350.000/kamar meskipun pasar kompetitif agar menutup seluruh biaya tetap",
      "Menghapus seluruh biaya tetap sewa dan penyusutan gedung karena hotel mengalami penurunan tamu",
      "Tetap beroperasi sementara karena harga (Rp260.000) masih di atas AVC (Rp210.000) sehingga menyumbang Rp2.500.000 untuk mengurangi kerugian biaya tetap"
    ],
    "answerIndex": 4,
    "formulaHint": "Jangka pendek: jika AVC < P < AC, tetap beroperasi (rugi lebih kecil daripada TFC); tutup usaha (shutdown) baru dipilih jika P < AVC.",
    "solution": [
      "Jika tetap beroperasi: TR Rp13.000.000 menutup seluruh TVC Rp10.500.000 dan menyisakan kontribusi Rp2.500.000 untuk sebagian TFC, sehingga rugi hanya Rp2.500.000.",
      "Jika tutup sementara: TR = 0 dan TVC = 0, tetapi TFC Rp5.000.000 tetap wajib dibayar (rugi Rp5.000.000).",
      "Karena P (Rp260.000) > AVC (Rp210.000), tetap beroperasi meminimalkan kerugian jangka pendek."
    ]
  },
  {
    "id": "k10-cur-97",
    "conceptKey": "g10:bab3:hubungan-mc-memotong-ac-dan-avc-di-titik-minimum",
    "grade": 10,
    "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
    "subchapter_code": "10.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Struktur Kurva Biaya MC, AC, dan AFC",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diketahui fungsi biaya total jangka pendek sebuah pabrik sepatu adalah TC = 2.000 + 40Q + 2Q² (dalam ribuan rupiah). Ketika output pabrik ditambah dari Q = 10 unit menjadi Q = 25 unit, analisis perilaku biaya tetap rata-rata (AFC) dan hubungan biaya marjinal (MC) terhadap biaya rata-rata (AC) yang paling tepat adalah...",
    "options": [
      "AFC terus turun dari 200 menjadi 80 ribu rupiah, sedangkan MC memotong AC tepat di titik minimum AC saat Q = 31,6 unit (di bawah itu MC < AC sehingga AC masih menurun)",
      "AFC meningkat mengikuti pertambahan output karena total biaya tetap selalu membesar saat produksi ditambah",
      "Pada saat Q = 25 unit, nilai MC sudah lebih besar daripada AC sehingga biaya rata-rata mulai menanjak tajam",
      "Jarak vertikal antara kurva AC dan AVC semakin melebar seiring bertambahnya volume produksi sepatu",
      "Biaya marjinal (MC) bersifat konstan di angka 40 ribu rupiah pada seluruh tingkat output"
    ],
    "answerIndex": 0,
    "formulaHint": "Dari TC = 2.000 + 40Q + 2Q² → FC = 2.000, AFC = 2.000 ÷ Q, AC = 2.000/Q + 40 + 2Q, MC = 40 + 4Q. Titik minimum AC saat MC = AC.",
    "solution": [
      "Hitung AFC: pada Q = 10 → 2.000 ÷ 10 = 200; pada Q = 25 → 2.000 ÷ 25 = 80 (AFC selalu menurun, sehingga jarak AC − AVC makin menyempit).",
      "Cari titik minimum AC (MC = AC): 40 + 4Q = 2.000/Q + 40 + 2Q → 2Q = 2.000/Q → Q² = 1.000 → Q ≈ 31,6 unit.",
      "Pada Q = 25: MC = 40 + 4(25) = 140, sedangkan AC = 80 + 40 + 50 = 170. Karena MC (140) < AC (170), kurva AC masih menurun."
    ]
  },
  {
    "id": "k10-cur-98",
    "conceptKey": "g10:bab4:circular-flow-2-sektor-tabungan-investasi",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 4: Arus Melingkar 2 Sektor)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam perekonomian dua sektor dengan lembaga keuangan, Rumah Tangga Konsumen (RTK) tiba-tiba meningkatkan porsi tabungan karena kekhawatiran ekonomi sementara perbankan menahan penyaluran kredit investasi ke Rumah Tangga Produsen (RTP). Berdasarkan alur circular flow berikut, dampak langsung dari ketidakseimbangan kebocoran dan suntikan tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Jalur Kebocoran Tabungan & Suntikan Investasi (2 Sektor)",
      "caption": "Keseimbangan arus melingkar 2 sektor mensyaratkan Tabungan (S) tersalurkan menjadi Investasi (I).",
      "data": {
        "steps": [
          "Pendapatan RTK",
          "Tabungan (Kebocoran)",
          "Lembaga Keuangan",
          "Investasi RTP (Suntikan)"
        ]
      }
    },
    "options": [
      "Pasar faktor produksi mengalami kelangkaan tenaga kerja akibat lonjakan belanja barang modal oleh RTP",
      "Arus pengeluaran total menyusut (S > I), persediaan barang di RTP menumpuk, dan produksi serta pendapatan RTK pada periode berikutnya menurun",
      "Pendapatan nasional langsung melonjak karena semakin besar tabungan menganggur di bank semakin cepat barang terjual",
      "RTP akan menaikkan produksi dan perekrutan tenaga kerja secara agresif meskipun kredit investasi tertahan",
      "Tidak terjadi perubahan apa pun pada arus uang sebab tabungan dan konsumsi memiliki dampak identik dalam jangka pendek"
    ],
    "answerIndex": 1,
    "formulaHint": "Tabungan (S) = Kebocoran (leakage); Investasi (I) = Suntikan (injection). Jika S > I, arus pendapatan melingkar berkontraksi.",
    "solution": [
      "Tabungan RTK keluar dari arus belanja konsumsi (kebocoran) dan seharusnya masuk kembali lewat kredit investasi RTP (suntikan).",
      "Ketika S > I karena kredit tertahan, permintaan agregat di pasar output melemah, stok barang menumpuk, sehingga RTP mengurangi output dan pendapatan faktor produksi RTK ikut turun."
    ]
  },
  {
    "id": "k10-cur-99",
    "conceptKey": "g10:bab4:circular-flow-3-sektor-pajak-dan-subsidi",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Arus Melingkar 3 Sektor",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tabel aliran dana pada perekonomian 3 sektor (RTK, RTP, dan Pemerintah) berikut. Apabila pemerintah memungut pajak dari RTK dan RTP lalu membelanjakannya untuk proyek jalan tol dan bantuan sosial langsung tunai, evaluasi peran ganda pemerintah dalam diagram arus melingkar yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Peta Aliran Uang & Barang Perekonomian 3 Sektor",
      "caption": "Identifikasi arah arus antar pelaku ekonomi.",
      "headers": [
        "Kode Arus",
        "Dari → Ke",
        "Bentuk Aliran"
      ],
      "rows": [
        [
          "A1",
          "RTK & RTP → Pemerintah",
          "Pembayaran pajak penghasilan & pajak usaha"
        ],
        [
          "A2",
          "Pemerintah → RTP",
          "Belanja pengadaan barang/jasa & subsidi produksi"
        ],
        [
          "A3",
          "Pemerintah → RTK",
          "Gaji ASN, transfer sosial & fasilitas publik"
        ],
        [
          "A4",
          "RTK → Pasar Input → RTP",
          "Penyerahan tenaga kerja, tanah, modal & keahlian"
        ]
      ]
    },
    "options": [
      "Arus A4 menunjukkan pembelian barang konsumsi akhir oleh rumah tangga di pasar output",
      "Jika A2 + A3 lebih besar daripada A1, maka pemerintah sedang menjalankan kebijakan pengurangan arus uang melingkar",
      "Arus A1 merupakan kebocoran pajak, sedangkan A2 dan A3 merupakan suntikan belanja/transfer yang menjaga daya beli RTK serta permintaan output RTP",
      "Arus A1 dan A2 keduanya merupakan aliran barang di pasar output tanpa melibatkan peredaran uang",
      "Pemerintah hanya bertindak sebagai regulator pasif tanpa pernah menjadi pembeli barang di pasar output"
    ],
    "answerIndex": 2,
    "formulaHint": "Pajak (T) = kebocoran dari arus belanja privat; Belanja Pemerintah (G) & Transfer = suntikan kembali ke pasar output dan RTK.",
    "solution": [
      "Arus A1 (pajak) menarik sebagian daya beli RTK/RTP ke kas negara (kebocoran).",
      "Arus A2 (belanja barang/jasa ke RTP) dan A3 (gaji/bansos ke RTK) menyuntikkan dana kembali ke perekonomian sehingga menggerakkan produksi dan konsumsi.",
      "Arus A4 adalah aliran riil di pasar faktor produksi (input), bukan pasar output."
    ]
  },
  {
    "id": "k10-cur-100",
    "conceptKey": "g10:bab4:circular-flow-4-sektor-ekspor-impor-remitansi",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perekonomian Terbuka 4 Sektor",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam perekonomian terbuka 4 sektor, terjadi dua peristiwa serentak: (1) lonjakan ekspor produk olahan nikel dari RTP domestik ke pasar global senilai Rp180 triliun dan (2) peningkatan pengiriman remitansi pekerja migran Indonesia kepada keluarga (RTK) di tanah air. Analisis dampak kombinasi kedua arus tersebut pada diagram circular flow adalah...",
    "options": [
      "Keduanya menurunkan penerimaan pajak pemerintah karena transaksi dengan luar negeri selalu bebas dari aktivitas domestik",
      "Lonjakan ekspor menurunkan permintaan tenaga kerja di pasar faktor produksi dalam negeri",
      "Remitansi merupakan arus pembayaran impor dari RTK domestik menuju produsen luar negeri",
      "Keduanya bertindak sebagai suntikan devisa (arus uang masuk dari Masyarakat Luar Negeri) yang memperbesar pendapatan RTP domestik dan daya beli RTK",
      "Ekspor merupakan kebocoran arus uang karena barang dikirim ke luar negeri, sedangkan remitansi tidak memengaruhi konsumsi rumah tangga"
    ],
    "answerIndex": 3,
    "formulaHint": "Ekspor (X) & Remitansi masuk = arus uang masuk (suntikan) dari Masyarakat Luar Negeri (MLN); Impor (M) = arus uang keluar (kebocoran).",
    "solution": [
      "Ekspor membawa aliran uang/devisa masuk dari Masyarakat Luar Negeri ke RTP domestik (suntikan), mendorong ekspansi produksi dan permintaan input dari RTK.",
      "Remitansi pekerja migran mengalirkan pendapatan langsung dari luar negeri ke RTK domestik sehingga memperkuat konsumsi dan tabungan rumah tangga."
    ]
  },
  {
    "id": "k10-cur-101",
    "conceptKey": "g10:bab4:dampak-resesi-mitra-dagang-terhadap-rtk-rtp",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Simulasi Dampak Resesi Global pada 4 Sektor",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Negara mitra dagang utama mengalami resesi sehingga permintaan ekspor furnitur Indonesia anjlok 35%. Untuk mencegah kontraksi berantai dari RTP ke RTK pada perekonomian 4 sektor, bauran respons pemerintah yang paling tepat menjaga kestabilan arus melingkar adalah...",
    "options": [
      "Menaikkan tarif pajak penghasilan RTK dan PPN secara drastis guna menambal berkurangnya devisa ekspor",
      "Memangkas seluruh anggaran belanja modal pemerintah dan menghentikan fasilitas pembiayaan ekspor UMKM",
      "Mewajibkan RTK membelanjakan seluruh tabungan untuk membeli barang impor mewah",
      "Membiarkan pabrik furnitur menutup seluruh lini produksi tanpa kebijakan mitigasi ketenagakerjaan",
      "Mempercepat belanja proyek padat karya dan diversifikasi pasar ekspor baru sebagai suntikan pengganti agar pendapatan RTK dan kapasitas RTP tetap terjaga"
    ],
    "answerIndex": 4,
    "formulaHint": "Saat suntikan ekspor (X) melemah, kebijakan fiskal counter-cyclical (suntikan G) dan pembukaan pasar ekspor baru menahan efek pengganda negatif.",
    "solution": [
      "Anjloknya ekspor mengurangi pendapatan RTP furnitur, yang berisiko memicu PHK dan menurunkan konsumsi RTK.",
      "Belanja padat karya (suntikan G) dan dukungan diversifikasi tujuan ekspor mengompensasi turunnya suntikan X sehingga arus melingkar tidak jatuh ke resesi.",
      "Menaikkan pajak justru menambah kebocoran dan memperburuk pelemahan daya beli."
    ]
  },
  {
    "id": "k10-cur-102",
    "conceptKey": "g10:bab4:keseimbangan-kebocoran-vs-suntikan-numerik",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 4: Kebocoran & Suntikan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Data makro perekonomian terbuka 4 sektor (dalam Rp Triliun) menunjukkan: Tabungan (S) = 420, Pajak (T) = 360, Impor (M) = 310, Investasi (I) = 450, Belanja Pemerintah (G) = 390, dan Ekspor (X) = 340. Berdasarkan perbandingan total kebocoran dan total suntikan, arah pergerakan arus pendapatan melingkar adalah...",
    "options": [
      "Mengalami ekspansi karena total suntikan (Rp1.180 T) lebih besar Rp90 T dibandingkan total kebocoran (Rp1.090 T)",
      "Mengalami kontraksi karena total kebocoran (Rp1.180 T) melebihi total suntikan (Rp1.090 T)",
      "Berada dalam keseimbangan statis karena nilai S + T + M tepat sama dengan I + G + X",
      "Mengalami defisit neraca perdagangan sebesar Rp30 T yang otomatis menghentikan seluruh investasi domestik",
      "Mengalami kontraksi karena tabungan domestik lebih kecil daripada pajak yang dipungut pemerintah"
    ],
    "answerIndex": 0,
    "formulaHint": "Kebocoran = S + T + M; Suntikan = I + G + X. Jika Suntikan > Kebocoran → ekonomi berekspansi.",
    "solution": [
      "Hitung total kebocoran (leakages): S + T + M = 420 + 360 + 310 = Rp1.090 triliun.",
      "Hitung total suntikan (injections): I + G + X = 450 + 390 + 340 = Rp1.180 triliun.",
      "Karena total suntikan lebih besar Rp90 triliun daripada total kebocoran (1.180 > 1.090), arus pendapatan melingkar berekspansi."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Komponen Kebocoran vs Suntikan (Rp Triliun)",
      "caption": "Kebocoran = S + T + M (Rp1.090 T); Suntikan = I + G + X (Rp1.180 T).",
      "data": {
        "labels": [
          "S (420)",
          "T (360)",
          "M (310)",
          "I (450)",
          "G (390)",
          "X (340)"
        ],
        "values": [
          420,
          360,
          310,
          450,
          390,
          340
        ],
        "unit": " T"
      }
    }
  },
  {
    "id": "k10-cur-103",
    "conceptKey": "g10:bab4:perbedaan-pasar-input-dan-pasar-output-kasus",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.02.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Identifikasi Transaksi Pasar Input vs Pasar Output",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati lima transaksi ekonomi yang berlangsung di Kota Bandung berikut ini: (1) PT Pangan Sehat membayar dividen kepada pemegang saham perorangan, (2) Keluarga Budi membeli beras kemasan di minimarket, (3) Pemkot Bandung menyewa gedung milik warga untuk pusat layanan publik, (4) Mahasiswa membayar tarif kereta cepat, dan (5) Klinik kesehatan membayar gaji dokter umum. Transaksi yang terjadi di PASAR FAKTOR PRODUKSI (Pasar Input) ditunjukkan oleh nomor...",
    "options": [
      "(3), (4), dan (5)",
      "(1), (3), dan (5)",
      "(1), (2), dan (4)",
      "(2), (3), dan (4)",
      "(2), (4), dan (5)"
    ],
    "answerIndex": 1,
    "formulaHint": "Pasar Input memperdagangkan faktor produksi (tanah/sewa, tenaga kerja/upah, modal/bunga, kewirausahaan/laba-dividen); Pasar Output memperdagangkan barang & jasa jadi.",
    "solution": [
      "(1) Pembayaran dividen = balas jasa faktor modal/kewirausahaan (Pasar Input).",
      "(3) Sewa gedung milik warga = balas jasa faktor tanah/bangunan (Pasar Input).",
      "(5) Pembayaran gaji dokter = balas jasa faktor tenaga kerja (Pasar Input).",
      "Sementara (2) pembelian beras dan (4) tiket kereta cepat adalah transaksi barang/jasa jadi di Pasar Output."
    ]
  },
  {
    "id": "k10-cur-104",
    "conceptKey": "g10:bab4:pasar-faktor-produksi-sewa-tanah-diferensial-ricardo",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Teori Sewa Tanah Diferensial David Ricardo",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Menurut teori sewa tanah diferensial David Ricardo, perbedaan kesuburan dan lokasi strategis lahan menentukan besaran sewa ekonomi. Tabel berikut menyajikan produktivitas tiga kelas lahan sawah dengan biaya garap identik Rp12.000.000/hektare/musim dan harga gabah Rp6.000/kg. Apabila lahan Kelas III merupakan lahan marjinal (sewa ekonomi = Rp0), berapakah sewa ekonomi lahan Kelas I per hektare?",
    "media": {
      "type": "table",
      "title": "Produktivitas Tiga Kelas Lahan Pertanian",
      "caption": "Biaya garap identik Rp12.000.000/ha; harga gabah Rp6.000/kg.",
      "headers": [
        "Kelas Lahan",
        "Hasil Panen (kg/ha)",
        "Nilai Penerimaan (Rp/ha)"
      ],
      "rows": [
        [
          "Kelas I (Sangat Subur)",
          "3.500 kg",
          "Rp21.000.000"
        ],
        [
          "Kelas II (Subur Sedang)",
          "2.700 kg",
          "Rp16.200.000"
        ],
        [
          "Kelas III (Lahan Marjinal)",
          "2.000 kg",
          "Rp12.000.000"
        ]
      ]
    },
    "options": [
      "Rp21.000.000 per hektare",
      "Rp4.800.000 per hektare",
      "Rp9.000.000 per hektare",
      "Rp4.200.000 per hektare",
      "Rp12.000.000 per hektare"
    ],
    "answerIndex": 2,
    "formulaHint": "Sewa Diferensial = Penerimaan Lahan Lebih Subur − Penerimaan Lahan Marjinal (atau selisih hasil panen × harga).",
    "solution": [
      "Pada lahan marjinal Kelas III, penerimaan Rp12.000.000 tepat sama dengan biaya garap Rp12.000.000 (sewa = Rp0).",
      "Selisih produktivitas Kelas I dibanding Kelas III = 3.500 kg − 2.000 kg = 1.500 kg/ha.",
      "Sewa ekonomi diferensial lahan Kelas I = 1.500 kg × Rp6.000/kg = Rp9.000.000/ha (atau Rp21.000.000 − Rp12.000.000)."
    ]
  },
  {
    "id": "k10-cur-105",
    "conceptKey": "g10:bab4:pasar-tenaga-kerja-vmpl-dan-upah-minimum",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 4: Pasar Faktor Tenaga Kerja)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah pabrik komponen menjual produknya di pasar kompetitif seharga Rp50.000/unit. Tambahan output dari pekerja ke-10 adalah 5 unit/hari, pekerja ke-11 adalah 4 unit/hari, dan pekerja ke-12 adalah 2 unit/hari. Apabila tarif upah pasar yang berlaku sebesar Rp180.000/hari, berapakah jumlah pekerja optimal yang direkrut perusahaan dan mengapa?",
    "options": [
      "12 pekerja, karena pekerja ke-12 masih memberikan tambahan output positif sebesar 2 unit/hari",
      "9 pekerja, karena upah Rp180.000 lebih besar daripada harga jual satu unit produk",
      "11 pekerja, karena upah pasar Rp180.000 sama persis dengan nilai produk marjinal pekerja ke-11",
      "11 pekerja, karena nilai produk marjinal pekerja ke-11 (Rp200.000) masih melampaui upah Rp180.000, sedangkan pekerja ke-12 hanya menyumbang Rp100.000",
      "10 pekerja, karena hanya pekerja ke-10 yang menghasilkan 5 unit penuh setiap hari"
    ],
    "answerIndex": 3,
    "formulaHint": "Rekrut tenaga kerja selama Nilai Produk Marjinal (VMPL = MPL × P) ≥ Upah (w).",
    "solution": [
      "Hitung VMPL tiap pekerja: pekerja ke-10 = 5 × Rp50.000 = Rp250.000 (> Rp180.000, menguntungkan).",
      "Pekerja ke-11 = 4 × Rp50.000 = Rp200.000 (> Rp180.000, menambah laba bersih Rp20.000/hari).",
      "Pekerja ke-12 = 2 × Rp50.000 = Rp100.000 (< Rp180.000, merugikan Rp80.000/hari). Maka jumlah optimal adalah 11 pekerja."
    ]
  },
  {
    "id": "k10-cur-106",
    "conceptKey": "g10:bab4:teori-laba-kewirausahaan-inovasi-schumpeter",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Balas Jasa Kewirausahaan & Teori Laba",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang pendiri rintisan teknologi pangan menciptakan mesin pengering tenaga surya murah yang memangkas biaya produksi keripik buah sebesar 30% sehingga usahanya meraih laba jauh di atas rata-rata industri selama dua tahun sebelum pesaing berhasil menirunya. Dalam teori balas jasa faktor produksi kewirausahaan, sumber laba utama tersebut paling tepat dijelaskan oleh...",
    "options": [
      "Teori Sewa Tanah Absolut, karena mesin pengering hanya memanfaatkan energi matahari yang gratis",
      "Teori Upah Besi, karena laba semata berasal dari penekanan upah pekerja di bawah standar hidup layak",
      "Teori Abstinence Bunga Modal, karena laba hanya muncul akibat pengusaha menunda konsumsi pribadinya",
      "Teori Monopoli Alamiah Pemerintah, sebab seluruh rintisan teknologi pangan wajib dilindungi tanpa pesaing selamanya",
      "Teori Inovasi (Joseph Schumpeter), yakni laba sebagai imbalan atas keberhasilan kombinasi baru teknologi dan metode produksi yang lebih efisien"
    ],
    "answerIndex": 4,
    "formulaHint": "Teori Laba Kewirausahaan: Schumpeter menekankan inovasi produk/proses/pasar sebagai sumber laba dinamis sementara sebelum ditiru pesaing.",
    "solution": [
      "Joseph Schumpeter menjelaskan bahwa wirausahawan memperoleh laba ekonomi melalui inovasi (teknologi produksi baru, produk baru, atau pembukaan pasar baru) yang menekan biaya atau menciptakan nilai unggul.",
      "Laba inovasi tersebut bersifat dinamis dan berangsur normal kembali ketika pesaing mulai mengadopsi teknologi serupa."
    ]
  },
  {
    "id": "k10-cur-107",
    "conceptKey": "g10:bab5:pajak-spesifik-beban-konsumen-produsen-linear",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Keseimbangan & Pajak Spesifik",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui fungsi permintaan suatu minuman kemasan adalah Pd = 20.000 − 20Q dan fungsi penawaran Ps = 5.000 + 30Q (harga dalam Rupiah). Pemerintah mengenakan pajak cukai spesifik sebesar Rp2.500 per botol kepada produsen. Berdasarkan kurva pergeseran penawaran ke kiri atas, harga keseimbangan baru dan pembagian beban pajak per botol yang benar adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Pajak Spesifik Rp2.500/botol terhadap Keseimbangan",
      "caption": "Kurva penawaran bergeser vertikal ke atas sebesar t = Rp2.500 dari S1 ke S2.",
      "data": {
        "xLabel": "Kuantitas Minuman (Q)",
        "yLabel": "Harga (Rp)",
        "shift": "supply_left",
        "eq1Label": "E1 (300; 14rb)",
        "eq2Label": "E2 (250; 15rb)",
        "taxBox": true
      }
    },
    "options": [
      "Harga naik dari Rp14.000 menjadi Rp15.000 (Q turun ke 250); konsumen menanggung Rp1.000/botol dan produsen menanggung Rp1.500/botol",
      "Harga naik dari Rp14.000 menjadi Rp16.500 (Q tetap 300); seluruh pajak Rp2.500 ditanggung konsumen",
      "Harga naik dari Rp14.000 menjadi Rp15.500 (Q turun ke 225); konsumen menanggung Rp1.500/botol dan produsen Rp1.000/botol",
      "Harga tetap Rp14.000 (Q turun ke 250); seluruh beban pajak Rp2.500 ditanggung oleh produsen",
      "Harga naik dari Rp14.000 menjadi Rp15.000 (Q naik ke 350); total penerimaan pajak negara Rp875.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Sebelum pajak: Pd = Ps. Sesudah pajak t: Ps' = Ps + t. Beban konsumen = Pt − P0; beban produsen = t − (Pt − P0).",
    "solution": [
      "Keseimbangan awal: 20.000 − 20Q = 5.000 + 30Q → 50Q = 15.000 → Q0 = 300, P0 = 20.000 − 6.000 = Rp14.000.",
      "Fungsi penawaran setelah pajak Rp2.500: Ps' = 5.000 + 30Q + 2.500 = 7.500 + 30Q.",
      "Keseimbangan baru: 20.000 − 20Q = 7.500 + 30Q → 50Q = 12.500 → Qt = 250, Pt = 20.000 − 5.000 = Rp15.000.",
      "Beban konsumen = Rp15.000 − Rp14.000 = Rp1.000/botol; beban produsen = Rp2.500 − Rp1.000 = Rp1.500/botol."
    ]
  },
  {
    "id": "k10-cur-108",
    "conceptKey": "g10:bab5:subsidi-per-unit-manfaat-dan-belanja-negara",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Pengaruh Subsidi terhadap Pasar)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pasar benih jagung unggul memiliki fungsi permintaan Pd = 16.000 − 10Q dan penawaran Ps = 4.000 + 20Q. Pemerintah memberikan subsidi sebesar Rp3.000 per kg untuk menurunkan biaya petani. Berapakah keseimbangan baru setelah subsidi serta total anggaran subsidi yang dikeluarkan pemerintah?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Penawaran Benih Jagung Akibat Subsidi Rp3.000/kg",
      "caption": "Subsidi menggeser kurva penawaran ke kanan bawah (S1 → S2).",
      "data": {
        "xLabel": "Kuantitas Benih (kg)",
        "yLabel": "Harga (Rp)",
        "shift": "supply_right",
        "eq1Label": "E1 (400; 12rb)",
        "eq2Label": "E2 (500; 11rb)"
      }
    },
    "options": [
      "Harga turun ke Rp11.000/kg, kuantitas naik ke 500 kg, dan total anggaran subsidi pemerintah Rp500.000",
      "Harga turun ke Rp11.000/kg, kuantitas naik ke 500 kg, dan total anggaran subsidi pemerintah Rp1.500.000",
      "Harga turun ke Rp9.000/kg, kuantitas tetap 400 kg, dan total anggaran subsidi pemerintah Rp1.200.000",
      "Harga turun ke Rp10.000/kg, kuantitas naik ke 600 kg, dan total anggaran subsidi pemerintah Rp1.800.000",
      "Harga naik ke Rp13.000/kg, kuantitas turun ke 300 kg, dan total anggaran subsidi pemerintah Rp900.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Sesudah subsidi s: Ps' = Ps − s. Anggaran Subsidi Pemerintah = s × Qs.",
    "solution": [
      "Keseimbangan awal: 16.000 − 10Q = 4.000 + 20Q → 30Q = 12.000 → Q0 = 400 kg, P0 = Rp12.000.",
      "Penawaran setelah subsidi Rp3.000: Ps' = 4.000 + 20Q − 3.000 = 1.000 + 20Q.",
      "Keseimbangan baru: 16.000 − 10Q = 1.000 + 20Q → 30Q = 15.000 → Qs = 500 kg, Ps = 16.000 − 5.000 = Rp11.000.",
      "Total belanja subsidi pemerintah = Rp3.000 × 500 kg = Rp1.500.000 (konsumen menikmati penurunan Rp1.000/kg, produsen menikmati tambahan penerimaan Rp2.000/kg)."
    ]
  },
  {
    "id": "k10-cur-109",
    "conceptKey": "g10:bab5:insidensi-pajak-dan-elastisitas-relatif",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Insidensi Pajak (Tax Incidence) & Elastisitas",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pemerintah menaikkan cukai pada dua komoditas berbeda: (1) Obat resep kronis yang permintaannya sangat inelastis (|Ed| = 0,2) dengan penawaran elastis (Es = 2,0), serta (2) Perhiasan mewah yang permintaannya sangat elastis (|Ed| = 2,5) dengan penawaran inelastis (Es = 0,5). Evaluasi pihak yang menanggung porsi beban pajak (tax incidence) lebih besar pada masing-masing pasar adalah...",
    "options": [
      "Pada kedua pasar beban pajak selalu terbagi tepat 50% konsumen dan 50% produsen tanpa dipengaruhi elastisitas",
      "Pajak pada obat resep tidak menaikkan harga eceran sama sekali karena pasien memiliki daya tawar lebih tinggi",
      "Pada pasar obat resep sebagian besar beban pajak ditanggung konsumen, sedangkan pada pasar perhiasan mewah sebagian besar beban pajak ditanggung produsen",
      "Pada kedua pasar seluruh beban pajak 100% ditanggung produsen karena undang-undang menagih cukai melalui pabrik",
      "Pada pasar obat resep beban utama jatuh ke produsen, sedangkan pada perhiasan mewah beban utama jatuh ke konsumen"
    ],
    "answerIndex": 2,
    "formulaHint": "Pihak yang kurvanya lebih INELASTIS (kurang fleksibel menghindari transaksi) selalu menanggung porsi beban pajak lebih besar.",
    "solution": [
      "Insidensi pajak ekonomi tidak ditentukan oleh siapa yang secara hukum menyetor pajak, melainkan oleh elastisitas relatif permintaan dan penawaran.",
      "Pada obat resep (|Ed| = 0,2 < Es = 2,0), konsumen sulit mengurangi konsumsi sehingga produsen dapat meneruskan sebagian besar pajak ke harga jual.",
      "Pada perhiasan mewah (|Ed| = 2,5 > Es = 0,5), konsumen mudah membatalkan pembelian sehingga produsen terpaksa menyerap sebagian besar beban pajak."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Koefisien Elastisitas Harga (|Ed| vs Es)",
      "caption": "Pihak dengan kurva lebih inelastis menanggung porsi beban cukai lebih besar.",
      "data": {
        "labels": [
          "|Ed| Obat",
          "Es Obat",
          "|Ed| Perhiasan",
          "Es Perhiasan"
        ],
        "values": [
          0.2,
          2,
          2.5,
          0.5
        ],
        "unit": ""
      }
    }
  },
  {
    "id": "k10-cur-110",
    "conceptKey": "g10:bab5:pajak-proporsional-ad-valorem-fungsi-penawaran",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pajak Ad Valorem (%) pada Kurva Penawaran",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada pasar gadget aksesori diketahui fungsi permintaan Pd = 150 − Q dan fungsi penawaran awal Ps = 30 + Q (harga dalam ribuan rupiah). Jika pemerintah menerapkan pajak proporsional (ad valorem) sebesar 25% dari harga jual produsen sehingga Ps' = 1,25 × Ps, perubahan keseimbangan pasar yang terjadi adalah...",
    "options": [
      "Kuantitas keseimbangan turun dari 60 menjadi 45 unit dan harga pasar naik menjadi Rp105.000",
      "Kuantitas keseimbangan naik dari 60 menjadi 75 unit karena penawaran bergeser ke kanan",
      "Harga keseimbangan tetap Rp90.000 sementara kuantitas berkurang menjadi 48 unit",
      "Kuantitas keseimbangan turun dari 60 menjadi 50 unit, sedangkan harga pasar naik dari Rp90.000 menjadi Rp100.000",
      "Kuantitas keseimbangan tetap 60 unit dan harga pasar naik tepat 25% menjadi Rp112.500"
    ],
    "answerIndex": 3,
    "formulaHint": "Pajak ad valorem 25%: Ps' = (1 + 0,25) × (30 + Q) = 37,5 + 1,25Q. Samakan dengan Pd = 150 − Q.",
    "solution": [
      "Keseimbangan awal: 150 − Q = 30 + Q → 2Q = 120 → Q0 = 60, P0 = Rp90.000.",
      "Fungsi penawaran setelah pajak ad valorem 25%: Ps' = 1,25(30 + Q) = 37,5 + 1,25Q.",
      "Keseimbangan baru: 150 − Q = 37,5 + 1,25Q → 2,25Q = 112,5 → Qt = 50 unit; Pt = 150 − 50 = 100 (Rp100.000)."
    ]
  },
  {
    "id": "k10-cur-111",
    "conceptKey": "g10:bab5:elastisitas-harga-dan-strategi-total-revenue",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Elastisitas & Penerimaan Total)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Manajemen jaringan bioskop dan pengelola jalan tol sama-sama ingin menaikkan total penerimaan (Total Revenue / TR). Hasil riset menunjukkan koefisien elastisitas harga tiket bioskop |Ed| = 1,8 (elastis), sedangkan tarif tol komuter harian |Ed| = 0,35 (inelastis). Rekomendasi strategi harga yang paling tepat bagi masing-masing pengelola adalah...",
    "media": {
      "type": "table",
      "title": "Hasil Riset Elastisitas Harga Dua Layanan Jasa",
      "caption": "Hubungan arah perubahan harga terhadap Total Revenue (TR = P × Q).",
      "headers": [
        "Layanan",
        "Koefisien |Ed|",
        "Sifat Permintaan",
        "Target Manajemen"
      ],
      "rows": [
        [
          "Tiket Bioskop Hari Kerja",
          "1,80",
          "Elastis (|Ed| > 1)",
          "Menaikkan TR"
        ],
        [
          "Tarif Tol Komuter Pagi",
          "0,35",
          "Inelastis (|Ed| < 1)",
          "Menaikkan TR"
        ]
      ]
    },
    "options": [
      "Keduanya wajib menaikkan harga sebesar 20% karena kenaikan harga selalu otomatis meningkatkan penerimaan total perusahaan",
      "Bioskop wajib menaikkan harga tiket dan operator tol wajib menurunkan tarif agar penerimaan keduanya meningkat",
      "Keduanya wajib menurunkan harga sebesar 15% karena permintaan setiap jasa selalu sensitif terhadap potongan harga",
      "Perubahan harga tidak akan mengubah TR pada kedua layanan karena elastisitas hanya berlaku untuk barang fisik",
      "Bioskop menurunkan harga/memberi diskon karena lonjakan jumlah penonton melebihi persentase potongan harga, sedangkan operator tol dapat menaikkan tarif karena penurunan volume kendaraan sangat kecil"
    ],
    "answerIndex": 4,
    "formulaHint": "Permintaan Elastis (|Ed| > 1): P turun → TR naik; Permintaan Inelastis (|Ed| < 1): P naik → TR naik.",
    "solution": [
      "Pada bioskop (|Ed| = 1,8 > 1), penurunan harga 10% memicu kenaikan volume tiket 18%, sehingga TR = P × Q meningkat.",
      "Pada tol komuter (|Ed| = 0,35 < 1), kenaikan tarif 10% hanya menurunkan volume kendaraan 3,5%, sehingga TR tetap naik."
    ]
  },
  {
    "id": "k10-cur-112",
    "conceptKey": "g10:bab5:elastisitas-silang-kopi-teh-gula-tabel",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Elastisitas Silang (Cross Elasticity)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Ketika harga kopi bubuk naik dari Rp20.000 menjadi Rp25.000 per bungkus (+25%), penjualan teh celup di supermarket meningkat dari 400 menjadi 460 kotak, sedangkan penjualan krimer kopi turun dari 500 menjadi 425 botol. Nilai elastisitas silang (Ec) teh terhadap kopi dan krimer terhadap kopi beserta interpretasinya adalah...",
    "options": [
      "Ec teh = +0,60 (substitusi) dan Ec krimer = −0,60 (komplementer)",
      "Ec teh = −0,60 (komplementer) dan Ec krimer = +0,60 (substitusi)",
      "Ec teh = +1,67 (substitusi) dan Ec krimer = −1,67 (komplementer)",
      "Ec teh = +0,15 (barang bebas) dan Ec krimer = −0,15 (barang inferior)",
      "Ec teh = +0,60 (komplementer) dan Ec krimer = −0,60 (substitusi)"
    ],
    "answerIndex": 0,
    "formulaHint": "Ec = %ΔQ barang Y ÷ %ΔP barang X. Jika Ec > 0 → substitusi; jika Ec < 0 → komplementer.",
    "solution": [
      "Hitung %ΔP kopi = (25.000 − 20.000) ÷ 20.000 = +25%.",
      "Hitung %ΔQ teh = (460 − 400) ÷ 400 = +15% → Ec teh = +15% ÷ +25% = +0,60 (positif → barang substitusi).",
      "Hitung %ΔQ krimer = (425 − 500) ÷ 500 = −15% → Ec krimer = −15% ÷ +25% = −0,60 (negatif → barang komplementer)."
    ]
  },
  {
    "id": "k10-cur-113",
    "conceptKey": "g10:bab5:elastisitas-pendapatan-normal-mewah-inferior",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Klasifikasi Barang via Elastisitas Pendapatan (Ey)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Rata-rata pendapatan rumah tangga di suatu kota meningkat 20% dalam dua tahun. Survei ritel mencatat perubahan volume konsumsi tiga komoditas pada grafik batang berikut. Klasifikasi jenis barang untuk Komoditas K, L, dan M berdasarkan koefisien elastisitas pendapatannya (Ey) adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Persentase Perubahan Konsumsi Saat Pendapatan Naik 20%",
      "caption": "Nilai negatif berarti konsumsi turun ketika pendapatan naik.",
      "data": {
        "labels": [
          "Komoditas K",
          "Komoditas L",
          "Komoditas M"
        ],
        "values": [
          -10,
          8,
          36
        ],
        "unit": "%"
      }
    },
    "options": [
      "Ketiganya merupakan barang normal karena masih dibeli masyarakat sesudah pendapatan meningkat",
      "K = barang inferior (Ey = −0,5), L = barang normal/pokok (Ey = +0,4), M = barang mewah/superior (Ey = +1,8)",
      "K = barang mewah (Ey = −0,5), L = barang inferior (Ey = +0,4), M = barang pokok (Ey = +1,8)",
      "K = barang normal (Ey = −2,0), L = barang superior (Ey = +2,5), M = barang bebas (Ey = +0,55)",
      "K = barang komplementer (Ey = −0,5), L = barang substitusi (Ey = +0,4), M = barang publik (Ey = +1,8)"
    ],
    "answerIndex": 1,
    "formulaHint": "Ey = %ΔQ ÷ %ΔY. Ey < 0 = inferior; 0 < Ey ≤ 1 = normal/kebutuhan pokok; Ey > 1 = mewah/superior.",
    "solution": [
      "Hitung Ey masing-masing dengan %ΔY = +20%:",
      "Komoditas K: −10% ÷ 20% = −0,5 (Ey < 0 → barang inferior, konsumsi berkurang saat warga makin makmur).",
      "Komoditas L: +8% ÷ 20% = +0,4 (0 < Ey < 1 → barang normal kebutuhan pokok).",
      "Komoditas M: +36% ÷ 20% = +1,8 (Ey > 1 → barang mewah/superior)."
    ]
  },
  {
    "id": "k10-cur-114",
    "conceptKey": "g10:bab5:elastisitas-titik-fungsi-permintaan-linear",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip SIMAK UI / UTBK — Elastisitas Titik pada Fungsi Linear",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Fungsi permintaan sepatu lari merek lokal dinyatakan sebagai Qd = 600 − 0,002P (P dalam Rupiah). Berapakah koefisien elastisitas harga permintaan (|Ed|) pada saat harga P = Rp200.000/pasang, dan pada tingkat harga berapakah permintaan bersifat elastis uniter (|Ed| = 1) sehingga penerimaan total mencapai maksimum?",
    "options": [
      "|Ed| = 2,0 (elastis) pada P = Rp200.000, dan elastis uniter tercapai pada P = Rp300.000",
      "|Ed| = 1,5 (elastis) pada P = Rp200.000, dan elastis uniter tercapai pada P = Rp180.000",
      "|Ed| = 2,0 (elastis) pada P = Rp200.000, dan elastis uniter (TR maksimum) tercapai pada P = Rp150.000",
      "|Ed| = 0,5 (inelastis) pada P = Rp200.000, dan elastis uniter tercapai pada P = Rp100.000",
      "|Ed| = 1,0 (uniter) pada P = Rp200.000, dan TR maksimum tercapai pada P = Rp200.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Ed = (ΔQ ÷ ΔP) × (P ÷ Q). Pada kurva permintaan linear, |Ed| = 1 selalu berada tepat di titik tengah (P = ½ Pmax).",
    "solution": [
      "Pada P = Rp200.000 → Q = 600 − 0,002(200.000) = 600 − 400 = 200 pasang.",
      "Hitung |Ed| = |−0,002 × (200.000 ÷ 200)| = |−0,002 × 1.000| = 2,0 (elastis).",
      "Cari Pmax saat Q = 0: 0,002P = 600 → Pmax = Rp300.000. Titik tengah elastis uniter (|Ed| = 1, TR maksimum) berada pada P = ½ × Rp300.000 = Rp150.000 (Q = 300)."
    ]
  },
  {
    "id": "k10-cur-115",
    "conceptKey": "g10:bab5:elastisitas-penawaran-pertanian-vs-manufaktur",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Faktor Elastisitas Penawaran)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat harga jual naik 30% menjelang hari raya, produsen pakaian jadi mampu menambah pasokan hingga 45% dalam dua minggu, sementara petani cengkeh hanya mampu menambah pasokan 6% dalam periode yang sama. Penjelasan faktor penentu elastisitas penawaran (Es) yang paling akurat dari perbedaan tersebut adalah...",
    "options": [
      "Penawaran pakaian jadi inelastis (Es = 0,67) karena membutuhkan waktu bertahun-tahun untuk menambah jam lembur penjahit",
      "Elastisitas penawaran semata ditentukan oleh selera konsumen, bukan waktu produksi atau daya simpan barang",
      "Kenaikan harga 30% membuktikan bahwa hukum penawaran tidak berlaku pada sektor perkebunan rakyat",
      "Penawaran cengkeh sangat inelastis (Es = 0,2) karena siklus tanam-panen panjang dan stok terbatas, sedangkan pakaian jadi elastis (Es = 1,5) karena kapasitas mesin dan bahan kain fleksibel ditambah",
      "Penawaran cengkeh bersifat elastis sempurna (Es = ∞) karena komoditas pertanian bergantung pada cuaca alami"
    ],
    "answerIndex": 3,
    "formulaHint": "Es = %ΔQs ÷ %ΔP. Faktor utama Es: lama waktu produksi, ketersediaan kapasitas cadangan, dan daya tahan penyimpanan stok.",
    "solution": [
      "Hitung Es pakaian jadi = 45% ÷ 30% = 1,5 (elastis); Es cengkeh = 6% ÷ 30% = 0,2 (inelastis).",
      "Tanaman keras seperti cengkeh memerlukan waktu bertahun-tahun untuk memperluas produksi sehingga sangat tidak responsif dalam jangka pendek, berbeda dengan manufaktur garmen yang dapat menambah shift kerja cepat."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Respons Penambahan Pasokan (%) Saat Harga Naik 30%",
      "caption": "Pakaian jadi (Es = 1,5) jauh lebih responsif daripada cengkeh (Es = 0,2).",
      "data": {
        "labels": [
          "Kenaikan Harga",
          "Pasokan Pakaian Jadi",
          "Pasokan Cengkeh"
        ],
        "values": [
          30,
          45,
          6
        ],
        "unit": "%"
      }
    }
  },
  {
    "id": "k10-cur-116",
    "conceptKey": "g10:bab5:surplus-konsumen-dan-produsen-segitiga-pasar",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perhitungan Surplus Konsumen & Surplus Produsen",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pasar kopi sangrai lokal memiliki fungsi permintaan Pd = 100 − 2Q dan fungsi penawaran Ps = 20 + 2Q (P dalam ribuan rupiah per kg; Q dalam kg). Berdasarkan keseimbangan pasar bebas tersebut, besarnya Surplus Konsumen (CS) dan Surplus Produsen (PS) secara berturut-turut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Keseimbangan Pasar & Area Surplus Kopi Sangrai",
      "caption": "CS = luas segitiga di bawah kurva D dan di atas Pe; PS = luas segitiga di atas kurva S dan di bawah Pe.",
      "data": {
        "xLabel": "Kuantitas Kopi (kg)",
        "yLabel": "Harga (Ribu Rp)",
        "shift": "",
        "eq1Label": "E (20; 60rb)"
      }
    },
    "options": [
      "Surplus Konsumen Rp800.000 dan Surplus Produsen Rp800.000 (Surplus Total Rp1.600.000)",
      "Surplus Konsumen Rp600.000 dan Surplus Produsen Rp200.000 (Surplus Total Rp800.000)",
      "Surplus Konsumen Rp400.000 dan Surplus Produsen Rp200.000 (Surplus Total Rp600.000)",
      "Surplus Konsumen Rp1.200.000 dan Surplus Produsen Rp400.000 (Surplus Total Rp1.600.000)",
      "Surplus Konsumen Rp400.000 dan Surplus Produsen Rp400.000 (Surplus Total Rp800.000)"
    ],
    "answerIndex": 4,
    "formulaHint": "CS = ½ × Qe × (Pmax − Pe); PS = ½ × Qe × (Pe − Pmin).",
    "solution": [
      "Cari keseimbangan: 100 − 2Q = 20 + 2Q → 4Q = 80 → Qe = 20 kg; Pe = 100 − 40 = 60 (Rp60.000).",
      "Titik potong harga permintaan (Q = 0): Pmax = Rp100.000 → CS = ½ × 20 × (Rp100.000 − Rp60.000) = Rp400.000.",
      "Titik potong harga penawaran (Q = 0): Pmin = Rp20.000 → PS = ½ × 20 × (Rp60.000 − Rp20.000) = Rp400.000."
    ]
  },
  {
    "id": "k10-cur-117",
    "conceptKey": "g10:bab5:pembentukan-fungsi-linear-dari-skedul-tabel",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Fungsi Permintaan & Penawaran)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut mencatat data kuantitas diminta (Qd) dan kuantitas ditawarkan (Qs) buku catatan pada dua tingkat harga berbeda dengan pola linear. Berdasarkan data tersebut, harga dan kuantitas keseimbangan pasar yang tepat adalah...",
    "media": {
      "type": "table",
      "title": "Skedul Permintaan & Penawaran Buku Catatan",
      "caption": "Hubungan P terhadap Qd dan Qs bersifat linear.",
      "headers": [
        "Harga (Rp)",
        "Kuantitas Diminta (Qd)",
        "Kuantitas Ditawarkan (Qs)"
      ],
      "rows": [
        [
          "Rp10.000",
          "500 unit",
          "200 unit"
        ],
        [
          "Rp14.000",
          "300 unit",
          "400 unit"
        ]
      ]
    },
    "options": [
      "Harga keseimbangan Rp13.000 dengan kuantitas keseimbangan 350 unit",
      "Harga keseimbangan Rp12.000 dengan kuantitas keseimbangan 400 unit",
      "Harga keseimbangan Rp12.500 dengan kuantitas keseimbangan 375 unit",
      "Harga keseimbangan Rp13.500 dengan kuantitas keseimbangan 325 unit",
      "Harga keseimbangan Rp11.000 dengan kuantitas keseimbangan 450 unit"
    ],
    "answerIndex": 0,
    "formulaHint": "Susun fungsi linear Qd dan Qs dari dua titik (P1, Q1) dan (P2, Q2), lalu selesaikan Qd = Qs.",
    "solution": [
      "Slope permintaan: ΔQd ÷ ΔP = (300 − 500) ÷ 4.000 = −0,05 → Qd = 1.000 − 0,05P.",
      "Slope penawaran: ΔQs ÷ ΔP = (400 − 200) ÷ 4.000 = +0,05 → Qs = −300 + 0,05P.",
      "Keseimbangan (Qd = Qs): 1.000 − 0,05P = −300 + 0,05P → 0,1P = 1.300 → Pe = Rp13.000; Qe = 1.000 − 0,05(13.000) = 350 unit."
    ]
  },
  {
    "id": "k10-cur-118",
    "conceptKey": "g10:bab5:deadweight-loss-pajak-pasar-kompetitif",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Kerugian Bobot Mati (Deadweight Loss) Pajak",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada sebuah pasar kompetitif, keseimbangan awal terjadi pada kuantitas Q0 = 500 unit. Sesudah pemerintah mengenakan pajak spesifik sebesar t = Rp4.000/unit, kuantitas transaksi turun menjadi Qt = 420 unit. Berapakah besarnya penerimaan pajak pemerintah dan kerugian bobot mati (Deadweight Loss / DWL) akibat hilangnya 80 unit transaksi saling menguntungkan tersebut?",
    "options": [
      "Penerimaan pajak Rp320.000 dan Deadweight Loss sebesar Rp1.680.000",
      "Penerimaan pajak Rp1.680.000 dan Deadweight Loss sebesar Rp160.000",
      "Penerimaan pajak Rp2.000.000 dan Deadweight Loss sebesar Rp320.000",
      "Penerimaan pajak Rp1.680.000 dan Deadweight Loss sebesar Rp320.000",
      "Penerimaan pajak Rp1.680.000 dan tidak ada Deadweight Loss karena pajak kembali ke kas negara"
    ],
    "answerIndex": 1,
    "formulaHint": "Penerimaan Pajak = t × Qt; Deadweight Loss (segitiga Harberger) = ½ × t × (Q0 − Qt).",
    "solution": [
      "Hitung penerimaan pajak negara: t × Qt = Rp4.000 × 420 unit = Rp1.680.000.",
      "Hitung penurunan transaksi (ΔQ): 500 − 420 = 80 unit.",
      "Hitung Deadweight Loss (surplus yang hilang dan tidak masuk ke konsumen, produsen, maupun negara): ½ × Rp4.000 × 80 = Rp160.000."
    ]
  },
  {
    "id": "k10-cur-119",
    "conceptKey": "g10:bab5:golongan-pembeli-penjual-supermarjinal-submarjinal",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Premi Konsumen & Produsen)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Harga keseimbangan pasar untuk tas sekolah kanvas terbentuk di angka Rp150.000/unit. Lima pelaku pasar memiliki daya beli atau harga pokok produksi sebagai berikut: Pembeli A (daya beli Rp190.000), Pembeli B (Rp150.000), Pembeli C (Rp120.000), Penjual X (biaya pokok Rp115.000), dan Penjual Y (biaya pokok Rp175.000). Pengelompokan pelaku yang menikmati premi konsumen dan premi produsen adalah...",
    "options": [
      "Pembeli A dan Pembeli C sama-sama memperoleh premi konsumen karena keduanya menginginkan tas tersebut",
      "Penjual Y adalah penjual supermarjinal karena mampu menjual tasnya lebih mahal daripada harga keseimbangan",
      "Pembeli A (supermarjinal, premi Rp40.000) dan Penjual X (supermarjinal, premi Rp35.000), sedangkan Pembeli C dan Penjual Y tidak bertransaksi (submarjinal)",
      "Pembeli C (premi Rp30.000) dan Penjual Y (premi Rp25.000) karena harga pasar berada di antara batas keduanya",
      "Pembeli B dan Penjual X masing-masing memperoleh premi Rp150.000 karena mampu melakukan transaksi"
    ],
    "answerIndex": 2,
    "formulaHint": "Pembeli supermarjinal: daya beli > Pe (dapat premi); Penjual supermarjinal: biaya pokok < Pe (dapat premi).",
    "solution": [
      "Pembeli A bersedia membayar Rp190.000 namun hanya membayar Pe Rp150.000 → pembeli supermarjinal dengan premi konsumen Rp40.000.",
      "Penjual X mampu memproduksi pada biaya Rp115.000 namun menjual di Rp150.000 → penjual supermarjinal dengan premi produsen Rp35.000.",
      "Pembeli B adalah pembeli marjinal (premi Rp0); Pembeli C (Rp120.000 < Rp150.000) dan Penjual Y (Rp175.000 > Rp150.000) berstatus submarjinal dan tidak bertransaksi."
    ],
    "media": {
      "type": "table",
      "title": "Daftar Daya Beli Konsumen & Harga Pokok Produsen Tas Kanvas",
      "caption": "Harga keseimbangan pasar (Pe) terbentuk pada Rp150.000/unit.",
      "headers": [
        "Pelaku Pasar",
        "Peran",
        "Daya Beli / Harga Pokok"
      ],
      "rows": [
        [
          "Pembeli A",
          "Konsumen",
          "Rp190.000"
        ],
        [
          "Pembeli B",
          "Konsumen",
          "Rp150.000"
        ],
        [
          "Pembeli C",
          "Konsumen",
          "Rp120.000"
        ],
        [
          "Penjual X",
          "Produsen",
          "Rp115.000"
        ],
        [
          "Penjual Y",
          "Produsen",
          "Rp175.000"
        ]
      ]
    }
  },
  {
    "id": "k10-cur-120",
    "conceptKey": "g10:bab5:ceiling-price-mengikat-vs-tidak-mengikat-het",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Harga Eceran Tertinggi (Ceiling Price)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar gula pasir diketahui Qd = 1.000 − 0,04P dan Qs = −200 + 0,04P (P dalam Rupiah/kg). Untuk melindungi konsumen menjelang Ramadan, pemerintah menetapkan Harga Eceran Tertinggi (HET / ceiling price) sebesar Rp13.000/kg. Evaluasi dampak kebijakan tersebut terhadap kondisi pasar adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Penetapan HET Rp13.000/kg di Bawah Harga Keseimbangan Rp15.000/kg",
      "caption": "Ceiling price yang mengikat menciptakan kesenjangan antara Qd dan Qs.",
      "data": {
        "xLabel": "Kuantitas Gula (kg)",
        "yLabel": "Harga (Rp)",
        "shift": "ceiling",
        "eq1Label": "E1 (400; 15rb)",
        "policyLabel": "HET Rp13.000"
      }
    },
    "options": [
      "HET menciptakan kelebihan pasokan (excess supply) sebesar 160 kg sehingga petani kesulitan menjual gula",
      "Kuantitas yang terjual di pasar meningkat dari 400 kg menjadi 480 kg karena harga lebih terjangkau",
      "Kelangkaan hanya sebesar 80 kg karena produsen tetap menawarkan 400 kg pada harga Rp13.000/kg",
      "HET mengikat karena di bawah Pe Rp15.000/kg sehingga memicu kelangkaan (excess demand) sebesar 160 kg dan risiko munculnya pasar gelap jika tidak disertai operasi pasar",
      "HET tidak berdampak apa pun terhadap pasar karena berada di atas harga keseimbangan alami gula pasir"
    ],
    "answerIndex": 3,
    "formulaHint": "Cari Pe dulu (Qd = Qs). Jika HET < Pe, kebijakan mengikat → hitung shortage = Qd(HET) − Qs(HET).",
    "solution": [
      "Keseimbangan awal: 1.000 − 0,04P = −200 + 0,04P → 0,08P = 1.200 → Pe = Rp15.000/kg, Qe = 400 kg.",
      "Pada HET Rp13.000/kg (< Pe, mengikat): Qd = 1.000 − 0,04(13.000) = 480 kg; Qs = −200 + 0,04(13.000) = 320 kg.",
      "Terjadi kekurangan pasokan (excess demand / shortage) sebesar 480 − 320 = 160 kg; tanpa pasokan cadangan/operasi pasar, antrean dan pasar gelap berisiko muncul."
    ]
  },
  {
    "id": "k10-cur-121",
    "conceptKey": "g10:bab5:floor-price-gabah-surplus-pembelian-bulog",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Harga Dasar / Floor Price)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pasar gabah kering panen memiliki fungsi permintaan Qd = 900 − 0,1P dan penawaran Qs = −300 + 0,1P (Q dalam ton, P dalam Rp/kg). Untuk melindungi pendapatan petani saat panen raya, pemerintah menetapkan Harga Pembelian Pemerintah (HPP / floor price) sebesar Rp6.500/kg dan menugaskan Bulog menyerap seluruh surplus pasar. Berapakah surplus gabah yang harus dibeli Bulog dan berapa anggarannya?",
    "media": {
      "type": "curve_supply_demand",
      "title": "Penetapan Harga Dasar (HPP) Rp6.500/kg di Atas Keseimbangan Rp6.000/kg",
      "caption": "Floor price mengikat memunculkan excess supply yang perlu diserap pemerintah.",
      "data": {
        "xLabel": "Kuantitas Gabah (ton)",
        "yLabel": "Harga (Rp/kg)",
        "shift": "floor",
        "eq1Label": "E1 (300; 6.000)",
        "policyLabel": "HPP Rp6.500/kg"
      }
    },
    "options": [
      "Surplus 50 ton (50.000 kg) dengan kebutuhan anggaran pembelian Bulog sebesar Rp325.000.000",
      "Kekurangan pasokan 100 ton sehingga Bulog harus segera melakukan impor beras darurat",
      "Surplus 100 ton dengan anggaran pembelian Rp600.000.000 karena Bulog membeli pada harga keseimbangan lama",
      "Tidak timbul surplus karena HPP Rp6.500/kg berada di bawah harga keseimbangan pasar",
      "Surplus 100 ton (100.000 kg) dengan kebutuhan anggaran pembelian Bulog sebesar Rp650.000.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Jika Floor Price > Pe, surplus = Qs(Pf) − Qd(Pf). Anggaran = Surplus (kg) × Pf.",
    "solution": [
      "Keseimbangan awal: 900 − 0,1P = −300 + 0,1P → 0,2P = 1.200 → Pe = Rp6.000/kg, Qe = 300 ton.",
      "Pada HPP Rp6.500/kg (> Pe, mengikat): Qd = 900 − 650 = 250 ton; Qs = −300 + 650 = 350 ton.",
      "Surplus gabah = 350 − 250 = 100 ton = 100.000 kg. Anggaran serap Bulog = 100.000 kg × Rp6.500 = Rp650.000.000."
    ]
  },
  {
    "id": "k10-cur-122",
    "conceptKey": "g10:bab5:evaluasi-ceiling-tidak-mengikat-vs-mengikat",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Efektivitas Batas Harga Mengikat vs Tidak Mengikat",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Harga keseimbangan telur ayam ras di pasar tradisional saat ini adalah Rp28.000/kg. Apabila pemerintah daerah menerbitkan aturan Harga Eceran Tertinggi (HET) sebesar Rp32.000/kg tanpa perubahan faktor pasar lainnya, evaluasi ekonomi yang paling tepat adalah...",
    "options": [
      "Aturan HET Rp32.000/kg bersifat tidak mengikat (non-binding) karena berada di atas harga keseimbangan, sehingga pasar tetap bertransaksi di Rp28.000/kg tanpa kelangkaan",
      "Harga telur di pasar akan langsung melonjak paksa ke Rp32.000/kg diikuti kelebihan pasokan besar",
      "Terjadi kelangkaan telur parah karena batas atas harga selalu menimbulkan antrean konsumen",
      "Peternak akan mengurangi produksi telur sebab harga acuan pemerintah lebih tinggi dari biaya pakan",
      "HET Rp32.000/kg secara otomatis berfungsi sebagai harga dasar (floor price) minimum bagi peternak"
    ],
    "answerIndex": 0,
    "formulaHint": "Ceiling price (batas maksimum) hanya mengikat jika ditetapkan DI BAWAH Pe; jika di atas Pe, pasar tetap bertahan di Pe.",
    "solution": [
      "Ceiling price melarang penjualan di atas Rp32.000/kg, tetapi tidak melarang transaksi di bawahnya.",
      "Karena harga keseimbangan aktual Rp28.000/kg sudah memenuhi aturan (≤ Rp32.000/kg), batas tersebut tidak mengikat (non-binding) dan tidak mengubah harga maupun kuantitas keseimbangan."
    ]
  },
  {
    "id": "k10-cur-123",
    "conceptKey": "g10:bab5:pergeseran-simultan-permintaan-dan-penawaran-ambigu",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Pergeseran Simultan Kurva D dan S",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar mobil listrik nasional terjadi dua perubahan serentak: (1) kampanye bebas emisi dan kenaikan harga BBM menggeser kurva permintaan ke kanan, sekaligus (2) terobosan teknologi baterai baru menurunkan biaya produksi sehingga kurva penawaran ikut bergeser ke kanan. Prediksi yang paling tepat terhadap keseimbangan pasar baru adalah...",
    "options": [
      "Keseimbangan pasar tidak berubah karena dua pergeseran ke kanan selalu saling meniadakan",
      "Kuantitas keseimbangan PASTI meningkat, sedangkan arah perubahan harga keseimbangan belum pasti (bergantung besarnya pergeseran permintaan dibanding penawaran)",
      "Harga keseimbangan PASTI naik tajam, sedangkan kuantitas keseimbangan belum dapat dipastikan",
      "Harga keseimbangan PASTI turun dan kuantitas keseimbangan PASTI ikut menyusut",
      "Baik harga maupun kuantitas keseimbangan sama-sama pasti meningkat tanpa pengecualian"
    ],
    "answerIndex": 1,
    "formulaHint": "D kanan → (P naik, Q naik); S kanan → (P turun, Q naik). Gabungan simultan: Q pasti naik, P ambigu (indeterminate).",
    "solution": [
      "Pergeseran permintaan ke kanan mendorong P naik dan Q naik.",
      "Pergeseran penawaran ke kanan mendorong P turun dan Q naik.",
      "Ketika terjadi bersamaan, efek terhadap Q saling memperkuat (Q pasti naik), sedangkan efek terhadap P berlawanan sehingga arah akhir P bergantung pada kurva mana yang bergeser lebih besar."
    ],
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Simultan Permintaan (Kanan) & Penawaran (Kanan) Mobil Listrik",
      "caption": "Kedua kurva bergeser ke kanan sehingga Q pasti bertambah sementara arah P bergantung besarnya pergeseran.",
      "data": {
        "xLabel": "Kuantitas Mobil Listrik (Q)",
        "yLabel": "Harga (P)",
        "shift": "demand_right",
        "eq1Label": "E1 (Awal)",
        "eq2Label": "E2 (Q pasti naik)"
      }
    }
  },
  {
    "id": "k10-cur-124",
    "conceptKey": "g10:bab5:movement-along-vs-shift-kurva-permintaan-penawaran",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pergerakan Sepanjang Kurva vs Pergeseran Kurva",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat empat peristiwa ekonomi di pasar sepeda lipat. Pasangan peristiwa yang menyebabkan PERGERAKAN SEPANJANG KURVA permintaan (movement along) dan PERGESERAN KURVA penawaran ke kiri (shift left) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Empat Peristiwa di Pasar Sepeda Lipat",
      "caption": "Bedakan faktor harga barang itu sendiri (movement) dengan faktor non-harga (shift).",
      "headers": [
        "Kode",
        "Peristiwa di Pasar Sepeda Lipat"
      ],
      "rows": [
        [
          "E1",
          "Diskon harga jual sepeda lipat sebesar 20% mendorong kenaikan volume pembelian"
        ],
        [
          "E2",
          "Kenaikan harga baja dan komponen rantai impor sebesar 35% bagi seluruh pabrik"
        ],
        [
          "E3",
          "Tren gaya hidup sehat perkotaan membuat minat bersepeda melonjak drastis"
        ],
        [
          "E4",
          "Pemberian subsidi mesin las otomatis bagi industri perakitan sepeda nasional"
        ]
      ]
    },
    "options": [
      "E2 (movement along kurva permintaan) dan E3 (pergeseran kurva penawaran ke kiri)",
      "E3 (movement along kurva permintaan) dan E2 (pergeseran kurva penawaran ke kiri)",
      "E1 (movement along kurva permintaan) dan E2 (pergeseran kurva penawaran ke kiri)",
      "E3 (movement along kurva permintaan) dan E4 (pergeseran kurva penawaran ke kiri)",
      "E1 (movement along kurva permintaan) dan E4 (pergeseran kurva penawaran ke kiri)"
    ],
    "answerIndex": 2,
    "formulaHint": "Perubahan harga barang itu sendiri = pergerakan sepanjang kurva; kenaikan biaya bahan baku = kurva penawaran bergeser ke kiri.",
    "solution": [
      "E1 adalah perubahan harga sepeda lipat itu sendiri (−20%), sehingga menyebabkan pergerakan sepanjang kurva permintaan ke kanan bawah.",
      "E2 adalah kenaikan biaya input (baja & rantai), faktor non-harga bagi produsen yang menurunkan kesediaan memasok sehingga kurva penawaran bergeser ke kiri.",
      "E3 menggeser permintaan ke kanan; E4 (subsidi teknologi) menggeser penawaran ke kanan."
    ]
  },
  {
    "id": "k10-cur-125",
    "conceptKey": "g10:bab6:laba-maksimum-persaingan-sempurna-jangka-pendek",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Keseimbangan Perusahaan Persaingan Sempurna",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Seorang peternak lele beroperasi di pasar persaingan sempurna dengan harga pasar P = Rp24.000/kg dan fungsi biaya total TC = 400.000 + 4.000Q + 25Q² (dalam Rupiah). Berapakah jumlah produksi yang memaksimumkan laba peternak tersebut dan berapa besar laba maksimumnya?",
    "options": [
      "Output 200 kg dengan laba maksimum Rp2.600.000",
      "Output 480 kg dengan laba maksimum Rp3.200.000",
      "Output 320 kg dengan laba maksimum Rp2.800.000",
      "Output 400 kg dengan laba maksimum Rp3.600.000",
      "Output 400 kg dengan laba maksimum Rp4.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Persaingan sempurna: P = MR = MC. Turunkan TC → MC = 4.000 + 50Q, lalu hitung Laba = (P × Q) − TC.",
    "solution": [
      "Tentukan MC dari TC = 400.000 + 4.000Q + 25Q² → MC = 4.000 + 50Q.",
      "Syarat laba maksimum persaingan sempurna (P = MC): 24.000 = 4.000 + 50Q → 50Q = 20.000 → Q = 400 kg.",
      "Hitung TR = 24.000 × 400 = Rp9.600.000; TC = 400.000 + 4.000(400) + 25(160.000) = 400.000 + 1.600.000 + 4.000.000 = Rp6.000.000.",
      "Laba maksimum = Rp9.600.000 − Rp6.000.000 = Rp3.600.000."
    ]
  },
  {
    "id": "k10-cur-126",
    "conceptKey": "g10:bab6:penyesuaian-jangka-panjang-zero-economic-profit",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 6: Persaingan Sempurna Jangka Panjang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada jangka pendek, usaha budidaya jamur tiram di pasar persaingan sempurna menikmati laba supernormal (P > AC) yang tinggi. Diagram alur berikut memetakan mekanisme penyesuaian menuju keseimbangan jangka panjang. Kondisi akhir yang pasti terjadi di pasar persaingan sempurna dalam jangka panjang adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Mekanisme Penyesuaian Jangka Panjang Pasar Persaingan Sempurna",
      "caption": "Syarat kebebasan masuk-keluar pasar (free entry and exit).",
      "data": {
        "steps": [
          "Laba Supernormal",
          "Produsen Baru Masuk",
          "Kurva S Bergeser Kanan",
          "Harga Turun ke AC Min"
        ]
      }
    },
    "options": [
      "Seluruh produsen jamur tiram mengalami kebangkrutan karena penawaran terus bertambah tanpa batas",
      "Struktur pasar otomatis berubah menjadi monopoli murni karena ukuran setiap kebun jamur menjadi raksasa",
      "Kurva permintaan pasar bergeser ke kiri sampai konsumen berhenti mengonsumsi jamur tiram",
      "Harga pasar bertahan di atas AC selamanya karena produsen lama dapat menutup akses bagi pesaing baru",
      "Perusahaan yang bertahan memperoleh laba normal (laba ekonomi = 0) pada titik P = MC = AC minimum"
    ],
    "answerIndex": 4,
    "formulaHint": "Free entry di persaingan sempurna: laba supernormal menarik masuknya perusahaan baru → penawaran naik → P turun hingga P = AC minimum (laba ekonomi nol / laba normal).",
    "solution": [
      "Karena tidak ada hambatan masuk (free entry), laba supernormal menarik banyak produsen baru masuk ke industri.",
      "Kurva penawaran pasar bergeser ke kanan sehingga harga keseimbangan turun terus sampai menyentuh titik minimum biaya rata-rata (P = MC = AC min).",
      "Pada titik tersebut, perusahaan hanya meraih laba normal (zero economic profit) dan aliran masuk produsen baru berhenti."
    ]
  },
  {
    "id": "k10-cur-127",
    "conceptKey": "g10:bab6:laba-maksimum-monopoli-mr-sama-dengan-mc",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perhitungan Harga & Output Monopoli",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Suatu perusahaan pemegang hak paten tunggal menghadapi kurva permintaan P = 200 − 2Q dan memiliki fungsi biaya total TC = 400 + 40Q + 2Q² (P dan TC dalam ribuan rupiah). Untuk memaksimumkan keuntungan, berapakah kuantitas output yang diproduksi, harga jual yang ditetapkan, dan besar laba monopoli tersebut?",
    "options": [
      "Q = 20 unit, P = Rp160.000, dan laba = Rp1.200.000",
      "Q = 25 unit, P = Rp150.000, dan laba = Rp1.100.000",
      "Q = 30 unit, P = Rp140.000, dan laba = Rp800.000",
      "Q = 40 unit, P = Rp120.000, dan laba = Rp1.200.000",
      "Q = 20 unit, P = Rp140.000, dan laba = Rp1.600.000"
    ],
    "answerIndex": 0,
    "formulaHint": "Monopoli: TR = P·Q = 200Q − 2Q² → MR = 200 − 4Q; MC = 40 + 4Q. Laba maks saat MR = MC, lalu masukkan Q ke fungsi P.",
    "solution": [
      "Susun TR = (200 − 2Q)Q = 200Q − 2Q² → MR = 200 − 4Q.",
      "Turunkan TC = 400 + 40Q + 2Q² → MC = 40 + 4Q.",
      "Syarat laba maksimum (MR = MC): 200 − 4Q = 40 + 4Q → 8Q = 160 → Q = 20 unit.",
      "Harga monopoli dari kurva permintaan: P = 200 − 2(20) = 160 (Rp160.000).",
      "TR = 160 × 20 = 3.200; TC = 400 + 800 + 800 = 2.000 → Laba = 3.200 − 2.000 = 1.200 (Rp1.200.000)."
    ]
  },
  {
    "id": "k10-cur-128",
    "conceptKey": "g10:bab6:diskriminasi-harga-monopoli-tarif-pelajar-umum",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Strategi Diskriminasi Harga Derajat Ketiga",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pengelola wahana edukasi sains tunggal di suatu provinsi memberlakukan tarif masuk Rp85.000 untuk pengunjung umum dewasa (permintaan kurang elastis) dan Rp45.000 bagi pelajar berseragam/kartu pelajar (permintaan sangat elastis). Syarat ekonomi agar praktik diskriminasi harga tersebut berhasil meningkatkan laba pengelola adalah...",
    "options": [
      "Pengelola dilarang memverifikasi kartu pelajar agar tidak memperlambat antrean masuk",
      "Pengelola harus memiliki kekuatan pasar, mampu memisahkan segmen berdasarkan perbedaan elastisitas permintaan, serta mencegah penjualan ulang tiket pelajar kepada pengunjung umum",
      "Biaya operasional melayani satu pelajar harus jauh lebih mahal daripada melayani pengunjung umum dewasa",
      "Pasar harus berbentuk persaingan sempurna dengan ratusan wahana identik di sepanjang jalan yang sama",
      "Tarif lebih tinggi harus dikenakan pada segmen pelajar yang elastisitas permintaannya lebih besar"
    ],
    "answerIndex": 1,
    "formulaHint": "Diskriminasi harga (price discrimination) mensyaratkan: (1) market power, (2) segmentasi elastisitas berbeda, (3) pencegahan arbitrase/jual ulang.",
    "solution": [
      "Tarif lebih rendah diberikan pada segmen berpermintaan lebih elastis (pelajar) untuk menarik volume, dan tarif lebih tinggi pada segmen lebih inelastis (umum).",
      "Agar efektif, pasar harus dipisahkan (verifikasi kartu pelajar) sehingga tiket murah tidak bisa diperjualbelikan ulang kepada segmen umum (mencegah arbitrase)."
    ]
  },
  {
    "id": "k10-cur-129",
    "conceptKey": "g10:bab6:regulasi-monopoli-alamiah-p-mc-vs-p-ac",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Regulasi Monopoli Alamiah (Marginal vs Average Cost Pricing)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perusahaan penyedia jaringan air bersih perpipaan merupakan monopoli alamiah yang biaya rata-ratanya (AC) terus menurun seiring bertambahnya pelanggan sehingga MC selalu berada di bawah AC. Jika regulator memaksa tarif ditetapkan pada P = MC (efisiensi alokatif), konsekuensi finansial dan solusi kebijakan yang paling tepat adalah...",
    "options": [
      "Konsumen akan mengurangi pemakaian air bersih karena tarif P = MC selalu lebih mahal daripada tarif monopoli bebas",
      "Perusahaan akan mencatat laba supernormal terbesar karena volume konsumsi air naik drastis",
      "Perusahaan akan mengalami kerugian (karena P = MC < AC) sehingga membutuhkan subsidi pemerintah atau alternatif penetapan tarif wajar di P = AC (fair-return pricing)",
      "Perusahaan otomatis terpecah menjadi puluhan perusahaan pipa air kecil yang saling bersaing di tiap rumah",
      "Biaya tetap pemasangan jaringan pipa otomatis hilang sehingga AC menjadi sama dengan nol"
    ],
    "answerIndex": 2,
    "formulaHint": "Pada monopoli alamiah (LRAC terus menurun), MC < AC. Menetapkan P = MC memicu rugi (P < AC) → perlu subsidi atau fair-return pricing P = AC.",
    "solution": [
      "Pada monopoli alamiah dengan biaya tetap jaringan sangat besar, AC terus menurun sehingga MC < AC.",
      "Jika regulator memaksa P = MC, penerimaan per unit lebih kecil dari biaya rata-rata sehingga perusahaan merugi dan butuh subsidi publik agar tetap beroperasi; alternatifnya adalah fair-return pricing (P = AC) agar impas tanpa subsidi."
    ]
  },
  {
    "id": "k10-cur-130",
    "conceptKey": "g10:bab6:perbandingan-efisiensi-empat-struktur-pasar",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 6: Matriks Struktur Pasar)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut membandingkan empat struktur pasar berdasarkan sifat produk, hambatan masuk, dan daya kendali harga. Identifikasi struktur pasar yang tepat untuk Pasar P, Q, R, dan S secara berturut-turut adalah...",
    "media": {
      "type": "table",
      "title": "Karakteristik Empat Struktur Pasar dalam Perekonomian",
      "caption": "Bandingkan jenis produk, hambatan masuk, dan kendali harga.",
      "headers": [
        "Indikator",
        "Pasar P",
        "Pasar Q",
        "Pasar R",
        "Pasar S"
      ],
      "rows": [
        [
          "Jumlah Penjual",
          "Sangat banyak",
          "Banyak",
          "Sedikit (3–5 dominan)",
          "Satu tunggal"
        ],
        [
          "Jenis Produk",
          "Homogen",
          "Terdiferensiasi",
          "Homogen / terdiferensiasi",
          "Unik tanpa substitusi dekat"
        ],
        [
          "Hambatan Masuk",
          "Tidak ada",
          "Rendah",
          "Tinggi (modal/skala)",
          "Sangat tinggi (hukum/alamiah)"
        ],
        [
          "Kendali Harga",
          "Price taker",
          "Terbatas lewat merek",
          "Saling bergantung",
          "Price maker penuh"
        ]
      ]
    },
    "options": [
      "P = Persaingan Sempurna, Q = Monopoli, R = Oligopoli, S = Persaingan Monopolistik",
      "P = Monopolistik, Q = Persaingan Sempurna, R = Monopoli, S = Oligopoli",
      "P = Persaingan Sempurna, Q = Oligopoli, R = Monopolistik, S = Monopoli",
      "P = Persaingan Sempurna, Q = Persaingan Monopolistik, R = Oligopoli, S = Monopoli",
      "P = Oligopoli, Q = Persaingan Monopolistik, R = Persaingan Sempurna, S = Monopsoni"
    ],
    "answerIndex": 3,
    "formulaHint": "Homogen + banyak = Persaingan Sempurna; Banyak + diferensiasi = Monopolistik; Sedikit + saling bergantung = Oligopoli; Satu penjual = Monopoli.",
    "solution": [
      "Pasar P: penjual sangat banyak, produk homogen, bebas masuk, price taker → Persaingan Sempurna.",
      "Pasar Q: penjual banyak, produk terdiferensiasi, hambatan rendah, kendali harga via merek → Persaingan Monopolistik.",
      "Pasar R: sedikit perusahaan dominan, saling ketergantungan strategis → Oligopoli.",
      "Pasar S: penjual tunggal, produk unik, price maker → Monopoli."
    ]
  },
  {
    "id": "k10-cur-131",
    "conceptKey": "g10:bab6:oligopoli-kurva-permintaan-patah-kekakuan-harga",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Model Kurva Permintaan Patah (Kinked Demand) Oligopoli",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Empat operator telekomunikasi besar menguasai 95% pasar paket data nasional. Apabila Operator A menaikkan tarif, tiga pesaing lain memilih diam sehingga pelanggan A kabur massal (permintaan sangat elastis di atas harga pasar). Sebaliknya, jika Operator A menurunkan tarif, pesaing langsung ikut banting harga sehingga pangsa pasar A nyaris tidak naik (permintaan inelastis di bawah harga pasar). Konsekuensi utama dari struktur kurva permintaan patah (kinked demand) tersebut adalah...",
    "options": [
      "Harga paket data berubah setiap jam mengikuti fluktuasi biaya listrik harian secara persis",
      "Keempat operator otomatis keluar dari pasar karena tidak mampu memperoleh penerimaan marjinal positif",
      "Operator A akan menjadi monopoli tunggal dengan menaikkan tarif sebesar 50% secara sepihak",
      "Kurva permintaan di bawah titik patahan menjadi elastis sempurna seperti pada pasar persaingan sempurna",
      "Terjadi kekakuan harga (price rigidity) di sekitar titik patahan sehingga perusahaan lebih memilih bersaing lewat kualitas sinyal, bonus konten, dan iklan daripada perang harga"
    ],
    "answerIndex": 4,
    "formulaHint": "Kinked demand curve menimbulkan celah diskontinu pada kurva MR → perubahan biaya MC moderat tidak mengubah harga keseimbangan (price rigidity).",
    "solution": [
      "Karena menaikkan harga membuat pelanggan kabur dan menurunkan harga langsung dibalas pesaing, tidak ada insentif mengubah harga.",
      "Patahan kurva permintaan menciptakan celah (gap) vertikal pada kurva MR sehingga meski biaya MC naik/turun sedikit, harga tetap kaku (rigid) dan persaingan bergeser ke persaingan non-harga (kualitas layanan & promosi)."
    ],
    "media": {
      "type": "diagram_flow",
      "title": "Mekanisme Reaksi Asimetris Pesaing pada Pasar Oligopoli",
      "caption": "Kenaikan harga tidak diikuti pesaing; penurunan harga langsung dibalas pesaing.",
      "data": {
        "steps": [
          "Naik Harga → Ditinggal",
          "Turun Harga → Perang Tarif",
          "Harga Kaku (Rigid)",
          "Saing Mutu & Promosi"
        ]
      }
    }
  },
  {
    "id": "k10-cur-132",
    "conceptKey": "g10:bab6:persaingan-monopolistik-diferensiasi-kapasitas-berlebih",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 6: Pasar Persaingan Monopolistik)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Di sebuah kawasan kampus terdapat lebih dari 40 kedai kopi kekinian yang menawarkan cita rasa khas, kemasan estetis, dan ruang kerja nyaman dengan harga berkisar Rp20.000–Rp28.000. Evaluasi keseimbangan jangka panjang pasar persaingan monopolistik tersebut dibandingkan pasar persaingan sempurna adalah...",
    "options": [
      "Kedai kopi memperoleh laba normal (P = AC), tetapi berproduksi di bawah skala efisien (kapasitas berlebih) dengan harga sedikit di atas MC sebagai imbalan atas keragaman pilihan konsumen",
      "Setiap kedai kopi pasti meraih laba supernormal permanen karena hambatan membuka kedai baru sangat tinggi",
      "Seluruh kedai kopi menjual produk identik seragam sehingga iklan dan kemasan tidak memiliki pengaruh sama sekali",
      "Kedai kopi berproduksi tepat pada titik AC minimum dan menjual pada harga P = MC persis seperti petani beras",
      "Konsumen dirugikan secara mutlak karena hanya terdapat satu pilihan rasa kopi di seluruh kawasan kampus"
    ],
    "answerIndex": 0,
    "formulaHint": "Persaingan monopolistik jangka panjang: kurva D miring negatif bersinggungan dengan AC di sisi menurun → laba ekonomi 0, P > MC, dan ada excess capacity.",
    "solution": [
      "Karena masuk-keluar pasar mudah, laba ekonomi jangka panjang kembali nol (P = AC), sama seperti persaingan sempurna.",
      "Namun karena kurva permintaan per kedai miring negatif (akibat diferensiasi produk), titik singgung terjadi di sebelah kiri AC minimum sehingga timbul kapasitas berlebih (excess capacity) dan P > MC, diimbangi manfaat variasi produk bagi konsumen."
    ]
  },
  {
    "id": "k10-cur-133",
    "conceptKey": "g10:bab6:pasar-monopsoni-petani-susu-daya-tawar",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Monopsoni Pembelian Hasil Pertanian",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Ratusan peternak sapi perah skala kecil di suatu kecamatan hanya dapat menjual susu segar yang cepat basi kepada satu pabrik pengolahan susu tunggal di wilayah tersebut. Akibatnya pabrik menekan harga beli jauh di bawah harga wajar pasar regional. Bentuk struktur pasar dan langkah strategis paling realistis bagi para peternak untuk memperbaiki posisi tawar adalah...",
    "options": [
      "Struktur oligopoli murni; solusinya melarang masyarakat minum susu segar agar pasokan menyusut",
      "Struktur monopsoni (pembeli tunggal); solusinya membentuk koperasi peternak bersama dengan fasilitas pendingin (cooling unit) dan pengolahan pasteurisasi agar memiliki daya tawar serta akses pembeli alternatif",
      "Struktur persaingan sempurna; solusinya tidak perlu tindakan apa pun karena harga beli otomatis menyamakan diri",
      "Struktur duopoli; solusinya menghentikan seluruh produksi susu secara permanen dan menjual seluruh ternak",
      "Struktur monopoli murni; solusinya tiap peternak bersaing menurunkan harga jual masing-masing agar pabrik membeli lebih banyak"
    ],
    "answerIndex": 1,
    "formulaHint": "Monopsoni = 1 pembeli dominan menghadapi banyak penjual kecil → diimbangi dengan penguatan daya tawar kolektif (koperasi) & rantai pendingin.",
    "solution": [
      "Satu pembeli tunggal menghadapi ratusan penjual kecil tanpa alternatif disebut pasar Monopsoni.",
      "Koperasi peternak menyatukan pasokan (countervailing power) dan fasilitas cooling unit memperpanjang daya tahan susu sehingga peternak bisa menjangkau pembeli di luar kecamatan atau mengolah produk turunan."
    ]
  },
  {
    "id": "k10-cur-134",
    "conceptKey": "g10:bab6:peran-kppu-kartel-dan-predatory-pricing",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 6: Pengawasan Persaingan Usaha)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Komisi Pengawas Persaingan Usaha (KPPU) menemukan bukti rekaman rapat tiga produsen semen terbesar yang menyepakati pembagian wilayah pemasaran dan kenaikan harga serentak sebesar 18% padahal biaya energi sedang turun. Dampak praktik kartel tersebut terhadap kesejahteraan pasar dan tindakan penegakan hukum yang tepat adalah...",
    "options": [
      "Perjanjian pembagian wilayah tidak termasuk praktik anti-persaingan apabila produk yang dijual bersifat homogen",
      "Kartel menurunkan harga jual di bawah biaya produksi sehingga konsumen menikmati surplus terbesar dalam jangka panjang",
      "Kartel membatasi output dan menaikkan harga mendekati level monopoli (memindahkan surplus konsumen ke produsen serta menciptakan deadweight loss), sehingga KPPU berwenang membatalkan perjanjian dan menjatuhkan denda administratif",
      "Kartel legal dilakukan selama ketiga produsen menyetor pajak penghasilan tepat waktu kepada negara",
      "KPPU wajib menasionalisasi seluruh pabrik semen tanpa proses pembuktian hukum terlebih dahulu"
    ],
    "answerIndex": 2,
    "formulaHint": "Kartel (persekongkolan penetapan harga & pembagian wilayah) dilarang UU No. 5/1999 karena merugikan konsumen dan menurunkan efisiensi alokatif.",
    "solution": [
      "Kesepakatan harga dan pembagian wilayah antarpelaku oligopoli adalah praktik kartel yang membuat pasar berperilaku seperti monopoli.",
      "Akibatnya harga melambung, kuantitas dibatasi, surplus konsumen tergerus, dan muncul kerugian bobot mati (DWL). KPPU berwenang membatalkan perjanjian dan mengenakan sanksi denda sesuai UU Persaingan Usaha."
    ]
  },
  {
    "id": "k10-cur-135",
    "conceptKey": "g10:bab6:dilema-kartel-oligopoli-insentif-curang",
    "grade": 10,
    "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
    "subchapter_code": "10.03.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Stabilitas Kartel & Dilema Oligopoli",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dua perusahaan maskapai kargo sepakat diam-diam membatasi kapasitas angkut agar tarif bertahan tinggi dan masing-masing meraih laba Rp50 miliar. Namun secara internal, jika satu maskapai diam-diam memberi diskon tersembunyi sementara pesaingnya patuh, maskapai yang melanggar akan meraih Rp75 miliar (dan yang patuh turun ke Rp20 miliar); bila keduanya saling banting harga, laba masing-masing menjadi Rp30 miliar. Mengapa kesepakatan kartel dalam oligopoli secara historis sering rapuh dan runtuh?",
    "media": {
      "type": "table",
      "title": "Matriks Payoff Laba Dua Maskapai Kargo (Rp Miliar)",
      "caption": "Format sel: (Laba Maskapai A ; Laba Maskapai B).",
      "headers": [
        "Strategi Maskapai A \\ B",
        "Patuh Tarif Tinggi (B)",
        "Diskon Tersembunyi (B)"
      ],
      "rows": [
        [
          "Patuh Tarif Tinggi (A)",
          "(Rp50 M ; Rp50 M)",
          "(Rp20 M ; Rp75 M)"
        ],
        [
          "Diskon Tersembunyi (A)",
          "(Rp75 M ; Rp20 M)",
          "(Rp30 M ; Rp30 M)"
        ]
      ]
    },
    "options": [
      "Karena konsumen dalam pasar oligopoli selalu memilih membayar tarif termahal meski tersedia diskon",
      "Karena biaya operasional maskapai kargo otomatis menjadi nol apabila terjadi perang tarif",
      "Karena kesepakatan kartel selalu dilindungi pengadilan niaga sehingga anggota tidak takut memberi diskon",
      "Karena masing-masing anggota memiliki insentif sepihak untuk curang (memberi diskon tersembunyi guna meraih Rp75 M), yang akhirnya memicu perang harga hingga kedua pihak jatuh ke laba Rp30 M",
      "Karena total laba gabungan terbesar terjadi saat kedua maskapai saling memberi diskon tersembunyi"
    ],
    "answerIndex": 3,
    "formulaHint": "Prisoner's Dilemma dalam kartel: strategi dominan individu adalah melanggar kesepakatan (75 > 50 dan 30 > 20), sehingga kartel cenderung tidak stabil.",
    "solution": [
      "Jika B patuh, A lebih untung curang (Rp75 M > Rp50 M). Jika B curang, A juga lebih aman ikut diskon (Rp30 M > Rp20 M).",
      "Karena alasan simetris berlaku bagi B, keduanya terdorong melanggar kesepakatan (strategi dominan), menyebabkan kartel rapuh dan jatuh ke keseimbangan perang harga (Rp30 M ; Rp30 M)."
    ]
  },
  {
    "id": "k10-cur-136",
    "conceptKey": "g10:bab7:wewenang-ojk-mikroprudensial-vs-bi-makroprudensial",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Peran & Wewenang OJK)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu bank umum swasta nasional mengalami lonjakan rasio kredit bermasalah (NPL) hingga 9% akibat lemahnya tata kelola internal dan pemberian kredit kepada pihak terafiliasi melampaui batas maksimum. Lembaga yang paling berwenang melakukan pemeriksaan kesehatan bank secara individual, mewajibkan rencana penyehatan, hingga mencabut izin usaha bank tersebut adalah...",
    "options": [
      "Bursa Efek Indonesia (BEI) melalui mekanisme perdagangan saham harian di pasar sekunder",
      "Kementerian Perdagangan melalui penetapan harga eceran tertinggi suku bunga kredit perbankan",
      "Lembaga Penjamin Simpanan (LPS) sebelum status bank ditetapkan dalam pengawasan resolusi",
      "Bank Indonesia melalui kebijakan perubahan suku bunga acuan BI-Rate dan operasi pasar terbuka",
      "Otoritas Jasa Keuangan (OJK) sebagai pemegang mandat pengaturan dan pengawasan mikroprudensial sektor jasa keuangan"
    ],
    "answerIndex": 4,
    "formulaHint": "OJK = pengawasan mikroprudensial (kesehatan individual bank, IKNB, pasar modal, izin usaha); BI = moneter, sistem pembayaran & makroprudensial.",
    "solution": [
      "Sesuai UU OJK, pengawasan kesehatan individual bank (rasio NPL, CAR, tata kelola, batas maksimum pemberian kredit, izin usaha) merupakan kewenangan pengawasan mikroprudensial OJK.",
      "Bank Indonesia berfokus pada stabilitas moneter, sistem pembayaran, dan makroprudensial (risiko sistemik keseluruhan sistem keuangan)."
    ]
  },
  {
    "id": "k10-cur-137",
    "conceptKey": "g10:bab7:deteksi-investasi-bodong-pinjol-ilegal-2l-ojk",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Perlindungan Konsumen & Satgas PASTI OJK",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah aplikasi penawaran investasi dan pinjaman kilat mempromosikan imbal hasil pasti 18% per bulan tanpa risiko kerugian, menawarkan pencairan pinjaman lewat pesan pribadi tanpa izin di direktori resmi OJK, serta meminta akses penuh ke seluruh kontak telepon dan galeri foto pengguna. Evaluasi berdasarkan prinsip 2L (Legal dan Logis) OJK beserta langkah perlindungan konsumen yang paling tepat adalah...",
    "options": [
      "Menolak dan melaporkan aplikasi tersebut ke Kontak OJK 157 / Satgas PASTI karena gagal memenuhi unsur Legal (tidak berizin OJK) maupun Logis (imbal hasil 18%/bulan tanpa risiko tidak masuk akal)",
      "Mencoba berinvestasi dengan nominal kecil terlebih dahulu karena imbal hasil tinggi pada bulan pertama menjamin keamanan jangka panjang",
      "Menyetujui izin akses kontak telepon karena seluruh fintech resmi OJK memang wajib mengakses seluruh galeri foto nasabah",
      "Menganggap tawaran tersebut aman selama aplikasi memiliki tampilan profesional dan testimoni di media sosial",
      "Mengajukan pinjaman untuk diinvestasikan kembali ke aplikasi yang sama agar keuntungan berlipat ganda"
    ],
    "answerIndex": 0,
    "formulaHint": "Prinsip 2L OJK: Legal (terdaftar & berizin resmi OJK) dan Logis (imbal hasil wajar sesuai risiko; pinjol legal hanya boleh akses CAMILAN: Camera, Microphone, Location).",
    "solution": [
      "Unsur Legal tidak terpenuhi karena tidak terdaftar/berizin OJK dan meminta akses kontak/galeri (pinjol legal OJK dilarang mengakses daftar kontak & galeri foto).",
      "Unsur Logis tidak terpenuhi karena janji imbal hasil tetap 18%/bulan (216%/tahun) tanpa risiko melanggar prinsip risk-return dan merupakan ciri skema Ponzi/investasi ilegal.",
      "Langkah tepat adalah menolak dan melaporkannya ke OJK 157 / Satgas PASTI."
    ]
  },
  {
    "id": "k10-cur-138",
    "conceptKey": "g10:bab7:koordinasi-kssk-ojk-bi-lps-kemenkeu-krisis",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Sinergi Komite Stabilitas Sistem Keuangan (KSSK)",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Ketika gejolak finansial global menekan likuiditas perbankan domestik secara luas, empat lembaga anggota Komite Stabilitas Sistem Keuangan (KSSK) berkoordinasi sesuai diagram berikut. Pembagian peran yang paling tepat di antara keempat lembaga tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Arsitektur Jaring Pengaman Sistem Keuangan (KSSK)",
      "caption": "Sinergi pencegahan dan penanganan krisis sistem keuangan nasional.",
      "data": {
        "steps": [
          "Kemenkeu (Fiskal)",
          "Bank Indonesia (Likuiditas)",
          "OJK (Pengawasan)",
          "LPS (Penjaminan/Resolusi)"
        ]
      }
    },
    "options": [
      "OJK mencetak uang kartal darurat, BI memungut pajak tambahan, dan LPS menerbitkan izin perusahaan asuransi",
      "Kemenkeu bertindak sebagai koordinator fiskal, BI menjaga likuiditas sebagai lender of the last resort, OJK mengawasi solvabilitas lembaga keuangan, dan LPS menjamin simpanan serta menangani resolusi bank gagal",
      "Keempat lembaga memiliki tugas identik sehingga seluruhnya berwenang langsung menutup bank tanpa koordinasi",
      "LPS bertugas mengatur suku bunga acuan sementara Kemenkeu mengawasi perdagangan harian saham di bursa",
      "BI mengambil alih seluruh pengawasan pasar modal dan dana pensiun secara permanen saat kondisi normal"
    ],
    "answerIndex": 1,
    "formulaHint": "KSSK = Kemenkeu (koordinator/fiskal), BI (moneter/makroprudensial/LoLR), OJK (mikroprudensial), LPS (penjaminan simpanan & resolusi bank gagal).",
    "solution": [
      "Masing-masing anggota KSSK menjalankan mandat spesifik sesuai UU PPKSK: Kementerian Keuangan berperan sebagai koordinator sekaligus penanggung jawab kebijakan fiskal, sementara Bank Indonesia menjaga stabilitas moneter dan menjadi penyedia likuiditas jangka pendek (lender of the last resort).",
      "OJK menjalankan pengawasan mikroprudensial atas kesehatan bank, IKNB, dan pasar modal, sedangkan LPS menjamin simpanan nasabah serta melaksanakan resolusi bank gagal agar krisis tidak menular secara sistemik."
    ]
  },
  {
    "id": "k10-cur-139",
    "conceptKey": "g10:bab7:syarat-3t-penjaminan-simpanan-lps-kasus",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Perbankan & Penjaminan LPS)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Suatu BPR dicabut izin usahanya oleh OJK saat tingkat bunga penjaminan LPS untuk BPR ditetapkan sebesar 6,75%/tahun. Tabel berikut memuat data simpanan empat nasabah di BPR tersebut (batas penjaminan LPS Rp2 miliar per nasabah per bank). Evaluasi kelayakan klaim penjaminan LPS berdasarkan syarat 3T yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Profil Simpanan Empat Nasabah BPR Terlikuidasi",
      "caption": "Tingkat Bunga Penjaminan (TBP) LPS BPR = 6,75%/tahun; plafon maksimal Rp2 miliar.",
      "headers": [
        "Nasabah",
        "Saldo Deposito",
        "Bunga Diterima",
        "Tercatat di Bank",
        "Status Kredit"
      ],
      "rows": [
        [
          "Pak Hendra",
          "Rp850.000.000",
          "6,50%/thn",
          "Ya",
          "Tidak ada kredit macet"
        ],
        [
          "Bu Laras",
          "Rp400.000.000",
          "9,00%/thn",
          "Ya",
          "Tidak ada kredit macet"
        ],
        [
          "Pak Anton",
          "Rp2.600.000.000",
          "6,25%/thn",
          "Ya",
          "Tidak ada kredit macet"
        ],
        [
          "Bu Rina",
          "Rp300.000.000",
          "6,00%/thn",
          "Ya",
          "Punya kredit macet Rp450 juta"
        ]
      ]
    },
    "options": [
      "Tidak satu pun nasabah yang mendapat penjaminan karena LPS hanya menjamin Bank Umum BUMN, bukan BPR",
      "Seluruh empat nasabah dibayar penuh 100% oleh LPS karena semua simpanannya tercatat dalam pembukuan BPR",
      "Pak Hendra dijamin penuh Rp850 juta dan Pak Anton dijamin maksimal Rp2 miliar, sedangkan Bu Laras (bunga > 6,75%) dan Bu Rina (penyebab bank gagal / kredit macet) tidak layak dibayar LPS",
      "Hanya Bu Laras yang dibayar penuh karena memperoleh suku bunga deposito paling tinggi dari pihak BPR",
      "Pak Anton dijamin penuh Rp2,6 miliar sementara Pak Hendra tidak dijamin karena saldonya di bawah Rp1 miliar"
    ],
    "answerIndex": 2,
    "formulaHint": "Syarat 3T LPS: (1) Tercatat dalam pembukuan bank, (2) Tingkat bunga ≤ TBP LPS, (3) Tidak melakukan tindakan merugikan bank (kredit macet); plafon maks Rp2 miliar/nasabah/bank.",
    "solution": [
      "Pak Hendra memenuhi seluruh syarat 3T dan saldo ≤ Rp2 miliar → dijamin penuh Rp850 juta.",
      "Pak Anton memenuhi 3T tetapi saldonya Rp2,6 miliar → LPS menjamin sampai batas maksimal Rp2 miliar (sisa Rp600 juta mengikuti hasil likuidasi aset bank).",
      "Bu Laras menerima bunga 9,00% (> TBP 6,75%) sehingga gugur syarat T kedua; Bu Rina memiliki kredit macet yang merugikan bank sehingga gugur syarat T ketiga."
    ]
  },
  {
    "id": "k10-cur-140",
    "conceptKey": "g10:bab7:analisis-kredit-5c-perbankan-umkm",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Prinsip 5C Penyaluran Kredit)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Analis kredit sebuah bank umum mengevaluasi permohonan pinjaman modal kerja Rp500 juta dari dua pemilik usaha. Calon Debitur X memiliki agunan tanah senilai Rp1,2 miliar, namun laporan SLIK OJK menunjukkan dua kali tunggakan kartu kredit dan arus kas usahanya terus defisit selama 6 bulan. Calon Debitur Y memiliki agunan Rp600 juta, rekam jejak pembayaran lancar 100%, serta arus kas bersih Rp45 juta/bulan (cukup menutup cicilan Rp18 juta/bulan). Berdasarkan prinsip 5C perbankan, keputusan kredit yang paling prudent adalah...",
    "options": [
      "Menyetujui kedua permohonan sekaligus agar target ekspansi penyaluran kredit cabang tercapai bulan ini",
      "Meminta Calon Debitur X menambah agunan lagi tanpa memeriksa penyebab defisit arus kas usahanya",
      "Menyetujui Calon Debitur X karena nilai agunan (Collateral) dua kali lipat lebih besar dari Calon Debitur Y",
      "Menyetujui Calon Debitur Y karena memenuhi aspek Character (rekam jejak baik) dan Capacity (kemampuan arus kas membayar cicilan) secara kuat, sedangkan agunan X tidak cukup menutupi risiko gagal bayar",
      "Menolak kedua calon debitur karena bank hanya boleh menyalurkan kredit kepada perusahaan multinasional besar"
    ],
    "answerIndex": 3,
    "formulaHint": "Prinsip 5C: Character, Capacity, Capital, Collateral, Condition. Agunan (Collateral) adalah jalan keluar terakhir; Character & Capacity adalah fondasi utama kelancaran cicilan.",
    "solution": [
      "Dalam prinsip kehati-hatian perbankan (prudential banking), Character (itikad baik/riwayat SLIK) dan Capacity (arus kas membayar cicilan) jauh lebih menentukan daripada besarnya agunan semata.",
      "Calon Debitur Y menunjukkan arus kas kuat (Rp45 juta vs cicilan Rp18 juta) dan riwayat bersih, sedangkan X berisiko tinggi menimbulkan kredit macet (NPL)."
    ]
  },
  {
    "id": "k10-cur-141",
    "conceptKey": "g10:bab7:perbedaan-layanan-bank-umum-vs-bpr",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pemilihan Bank Umum vs BPR",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah perusahaan ekspor kopi membutuhkan rekening giro untuk penerbitan cek/bilyet giro, fasilitas transfer valuta asing antarnegara, serta penerbitan Letter of Credit (L/C) bagi pembeli di Eropa. Mengapa perusahaan tersebut wajib bermitra dengan Bank Umum Devisa dan bukan Bank Perekonomian Rakyat (BPR)?",
    "options": [
      "Karena BPR hanya melayani pinjaman bagi perusahaan tambang berskala internasional",
      "Karena simpanan di Bank Umum tidak perlu diawasi oleh OJK maupun dijamin oleh LPS",
      "Karena BPR hanya diperbolehkan beroperasi pada wilayah ibu kota negara saja",
      "Karena BPR tidak diperbolehkan menghimpun dana masyarakat dalam bentuk tabungan maupun deposito berjangka",
      "Karena BPR secara hukum dilarang menerima simpanan berupa giro, ikut serta dalam lalu lintas pembayaran nasional secara langsung, dan menjalankan kegiatan usaha valuta asing"
    ],
    "answerIndex": 4,
    "formulaHint": "BPR fokus menghimpun tabungan/deposito & menyalurkan kredit mikro/UMKM; BPR dilarang membuka rekening giro, kegiatan valas (kecuali penukaran terbatas), dan asuransi.",
    "solution": [
      "Sesuai UU Perbankan, BPR tidak memberikan jasa dalam lalu lintas pembayaran (tidak menerima simpanan giro/cek/bilyet giro) dan tidak melayani transaksi perdagangan internasional seperti L/C maupun transfer valas lintas negara.",
      "Seluruh layanan tersebut merupakan domain Bank Umum (khususnya Bank Umum Devisa)."
    ]
  },
  {
    "id": "k10-cur-142",
    "conceptKey": "g10:bab7:hitung-return-saham-dividen-dan-capital-gain",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Imbal Hasil Investasi Saham",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Investor muda bernama Yoga membeli 40 lot saham PT Nusantara Energi (1 lot = 100 lembar) pada harga Rp2.500/lembar. Selama satu tahun kepemilikan, perusahaan membagikan dividen tunai Rp125/lembar, lalu Yoga menjual seluruh sahamnya saat harga naik ke Rp2.900/lembar (abaikan biaya transaksi & pajak). Berapakah total keuntungan Yoga dan tingkat pengembalian (total return) dalam persen?",
    "options": [
      "Total keuntungan Rp2.100.000 (capital gain Rp1.600.000 + dividen Rp500.000) dengan total return 21% per tahun",
      "Total keuntungan Rp500.000 dengan total return 5% per tahun",
      "Total keuntungan Rp2.100.000 dengan total return 18,1% per tahun",
      "Total keuntungan Rp1.100.000 dengan total return 11% per tahun",
      "Total keuntungan Rp1.600.000 dengan total return 16% per tahun"
    ],
    "answerIndex": 0,
    "formulaHint": "Jumlah lembar = 40 × 100 = 4.000 lembar; Modal awal = 4.000 × Pbeli; Total Return = (Capital Gain + Dividen) ÷ Modal Awal × 100%.",
    "solution": [
      "Jumlah saham = 40 lot × 100 lembar = 4.000 lembar; Modal beli = 4.000 × Rp2.500 = Rp10.000.000.",
      "Capital gain = 4.000 × (Rp2.900 − Rp2.500) = Rp1.600.000.",
      "Dividen = 4.000 × Rp125 = Rp500.000.",
      "Total keuntungan = Rp1.600.000 + Rp500.000 = Rp2.100.000 → Total return = (Rp2.100.000 ÷ Rp10.000.000) × 100% = 21%."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Rincian Komponen Keuntungan Investasi 40 Lot Saham Yoga (Rp Ribu)",
      "caption": "Modal awal Rp10.000.000; total keuntungan Rp2.100.000.",
      "data": {
        "labels": [
          "Capital Gain",
          "Dividen Tunai",
          "Total Keuntungan"
        ],
        "values": [
          1600,
          500,
          2100
        ],
        "unit": " rb"
      }
    }
  },
  {
    "id": "k10-cur-143",
    "conceptKey": "g10:bab7:pemilihan-reksa-dana-profil-risiko-horizon-waktu",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pemilihan Instrumen Pasar Modal & Reksa Dana",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Bu Dewi menyiapkan dua tujuan keuangan terpisah: (Tujuan A) dana masuk kuliah anaknya yang wajib cair tepat 10 bulan lagi dengan nilai pokok tidak boleh tergerus, dan (Tujuan B) dana pensiun pribadi untuk 18 tahun mendatang agar mampu melampaui inflasi jangka panjang. Berdasarkan profil instrumen pasar modal berikut, alokasi investasi paling tepat untuk Tujuan A dan Tujuan B adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Karakteristik Empat Jenis Reksa Dana",
      "caption": "Prinsip dasar investasi: semakin tinggi potensi imbal hasil, semakin tinggi volatilitas jangka pendek.",
      "headers": [
        "Jenis Reksa Dana",
        "Komposisi Portofolio",
        "Volatilitas",
        "Horizon Ideal"
      ],
      "rows": [
        [
          "Pasar Uang",
          "100% deposito & obligasi < 1 thn",
          "Sangat rendah",
          "< 1 tahun"
        ],
        [
          "Pendapatan Tetap",
          "≥ 80% obligasi negara/korporasi",
          "Rendah–sedang",
          "1–3 tahun"
        ],
        [
          "Campuran",
          "Saham, obligasi & pasar uang",
          "Sedang–tinggi",
          "3–5 tahun"
        ],
        [
          "Saham",
          "≥ 80% saham perusahaan tercatat",
          "Tinggi",
          "> 5 tahun"
        ]
      ]
    },
    "options": [
      "Tujuan A ke Reksa Dana Saham agar cepat berlipat dalam 10 bulan, dan Tujuan B ke Reksa Dana Pasar Uang",
      "Tujuan A ke Reksa Dana Pasar Uang (stabil, likuid, risiko fluktuasi minimal) dan Tujuan B ke Reksa Dana Saham/Indeks terdiversifikasi untuk pertumbuhan optimal jangka panjang",
      "Kedua tujuan ditempatkan 100% pada satu saham tunggal berkapitalisasi kecil agar imbal hasil maksimal",
      "Tujuan A ke obligasi korporasi tenor 15 tahun dan Tujuan B disimpan tunai seluruhnya di bawah bantal",
      "Kedua tujuan ditempatkan pada Reksa Dana Pasar Uang karena saham selalu merugi dalam rentang 18 tahun"
    ],
    "answerIndex": 1,
    "formulaHint": "Cocokkan horizon waktu & toleransi risiko: jangka sangat pendek (< 1 thn) = Pasar Uang; jangka panjang (> 5 thn) = Saham/Campuran.",
    "solution": [
      "Dana pendidikan 10 bulan lagi tidak boleh menghadapi risiko anjloknya harga saham jangka pendek, sehingga Reksa Dana Pasar Uang paling tepat.",
      "Dana pensiun 18 tahun memiliki horizon panjang untuk meredam volatilitas jangka pendek sekaligus menangkap potensi pertumbuhan majemuk Reksa Dana Saham/Indeks."
    ]
  },
  {
    "id": "k10-cur-144",
    "conceptKey": "g10:bab7:peran-sro-pasar-modal-bei-kpei-ksei",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Struktur Pasar Modal Indonesia)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat seorang investor membeli saham melalui aplikasi sekuritas daring, transaksi tersebut berjalan aman tanpa sertifikat kertas berkat tiga Self-Regulatory Organization (SRO) Pasar Modal Indonesia: BEI, KPEI, dan KSEI. Pasangan tugas yang tepat bagi ketiga lembaga tersebut dalam satu siklus transaksi saham adalah...",
    "options": [
      "BEI, KPEI, dan KSEI sama-sama bertugas memungut pajak penjualan ritel di seluruh minimarket",
      "KPEI hanya melayani obligasi pemerintah, sedangkan KSEI khusus menampung dana pinjaman koperasi simpan pinjam",
      "BEI menyelenggarakan sistem perdagangan saham, KPEI menjamin kliring dan penyelesaian transaksi antarsekuritas, dan KSEI menyimpan serta mencatat kepemilikan efek secara elektronik (scripless)",
      "BEI menentukan besaran dividen tiap emiten, KPEI menerbitkan surat utang negara, dan KSEI menggantikan peran OJK sebagai pengawas bank",
      "KSEI mempertemukan order jual-beli di bursa, BEI menjamin dana nasabah hingga Rp2 miliar, dan KPEI mencetak lembaran saham fisik"
    ],
    "answerIndex": 2,
    "formulaHint": "3 SRO Pasar Modal: BEI (penyelenggara perdagangan), KPEI (kliring & penjaminan penyelesaian), KSEI (kustodian sentral & penyimpanan elektronik/SID).",
    "solution": [
      "Bursa Efek Indonesia (BEI) menyediakan sarana/sistem perdagangan efek teratur, wajar, dan efisien.",
      "Kliring Penjaminan Efek Indonesia (KPEI) melakukan kliring serta menjamin penyelesaian hak dan kewajiban transaksi bursa.",
      "Kustodian Sentral Efek Indonesia (KSEI) menyediakan jasa kustodian sentral dan pencatatan kepemilikan efek tanpa warkat (scripless)."
    ]
  },
  {
    "id": "k10-cur-145",
    "conceptKey": "g10:bab7:iknb-leasing-hak-opsi-vs-kredit-dan-pegadaian",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Pembiayaan Finance Lease UMKM",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah percetakan digital membutuhkan mesin cetak baru senilai Rp360 juta untuk memenuhi kontrak jangka panjang, tetapi kas lancar perusahaan ingin tetap dipertahankan sebagai modal kerja. Jika perusahaan memilih pembiayaan Finance Lease (Sewa Guna Usaha dengan hak opsi) dari perusahaan pembiayaan dibandingkan membeli tunai sekaligus, keunggulan strategis utama yang diperoleh adalah...",
    "options": [
      "Hak milik hukum atas mesin langsung berpindah penuh kepada percetakan sejak hari pertama tanpa agunan apa pun",
      "Biaya total pembiayaan sewa guna usaha pasti jauh lebih murah daripada harga beli tunai karena tidak ada unsur margin/bunga",
      "Perusahaan pembiayaan wajib menanggung seluruh gaji operator mesin dan biaya kertas percetakan",
      "Perusahaan dapat langsung mengoperasikan mesin produktif dengan pembayaran sewa berkala sehingga likuiditas kas tetap terjaga, dan di akhir masa kontrak memiliki opsi membeli mesin pada nilai sisa",
      "Perusahaan terbebas dari seluruh kewajiban membayar angsuran apabila pesanan cetak sedang sepi"
    ],
    "answerIndex": 3,
    "formulaHint": "Finance Lease (SGU dengan hak opsi): lessor membiayai aset modal produktif, lessee membayar cicilan sewa menjaga cashflow, dan punya hak membeli/memperpanjang di akhir kontrak.",
    "solution": [
      "Finance lease memungkinkan pelaku usaha memperoleh aset produktif mahal tanpa menguras modal kerja tunai di muka.",
      "Di akhir periode sewa, lessee memiliki hak opsi untuk membeli mesin sebesar nilai residu yang disepakati atau memperpanjang masa sewa."
    ]
  },
  {
    "id": "k10-cur-146",
    "conceptKey": "g10:bab7:asuransi-transfer-risiko-dan-dana-pensiun-ppip-ppmp",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Fungsi Asuransi & Program Dana Pensiun",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Seorang tulang punggung keluarga mempertimbangkan ikut asuransi jiwa murni serta memilih antara Program Pensiun Manfaat Pasti (PPMP) dan Program Pensiun Iuran Pasti (PPIP) di tempat kerjanya. Analisis ekonomi paling tepat mengenai mekanisme kerja asuransi dan perbedaan risiko kedua program pensiun tersebut adalah...",
    "options": [
      "Asuransi jiwa merupakan tabungan bebas risiko yang pasti mengembalikan seluruh premi setiap bulan meski tidak terjadi klaim",
      "Pada PPIP nominal pensiun bulanan dijamin tetap tanpa dipengaruhi hasil investasi, sedangkan pada PPMP sepenuhnya fluktuatif mengikuti pasar saham",
      "Membeli asuransi jiwa berarti menjamin peserta tidak akan pernah mengalami sakit atau kecelakaan",
      "Dana Pensiun Lembaga Keuangan (DPLK) hanya boleh diikuti oleh pegawai negeri sipil dan tertutup bagi pekerja mandiri",
      "Asuransi jiwa berfungsi memindahkan risiko finansial akibat musibah (risk transfer) melalui premi berkala; pada PPMP risiko investasi ditanggung pemberi kerja/dana pensiun, sedangkan pada PPIP manfaat akhir bergantung akumulasi iuran dan hasil pengembangan sehingga risiko investasi berada di peserta"
    ],
    "answerIndex": 4,
    "formulaHint": "Asuransi = pengalihan risiko (risk transfer); PPMP = rumus manfaat pasti (risiko investasi di pengelola/perusahaan); PPIP = iuran pasti, manfaat = iuran + hasil investasi (risiko di peserta).",
    "solution": [
      "Asuransi tidak menghilangkan musibah, melainkan mengalihkan dampak kerugian finansial (risk transfer) dari tertanggung ke penanggung dengan membayar premi.",
      "Pada PPMP (Defined Benefit), besar manfaat pensiun ditetapkan dengan rumus tertentu sehingga perusahaan/pengelola menanggung risiko hasil investasi; pada PPIP (Defined Contribution), iurannya pasti sementara besarnya dana pensiun akhir bergantung pada kinerja investasi."
    ]
  },
  {
    "id": "k10-cur-147",
    "conceptKey": "g10:bab8:tujuan-tunggal-bank-indonesia-nilai-rupiah-ganda",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 8: Tujuan Tunggal Bank Indonesia)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut menunjukkan kenaikan inflasi IHK tahunan bersamaan dengan pelemahan kurs Rupiah terhadap Dolar AS dalam empat kuartal terakhir. Dalam kerangka tujuan tunggal Bank Indonesia (mencapai dan memelihara kestabilan nilai Rupiah), mengapa kedua indikator pada grafik tersebut sama-sama menjadi fokus utama kebijakan BI?",
    "media": {
      "type": "chart_line",
      "title": "Tren Tekanan Inflasi Tahunan (%) pada Empat Kuartal",
      "caption": "Sasaran inflasi Bank Indonesia berada di rentang 2,5% ± 1%.",
      "data": {
        "labels": [
          "Q1",
          "Q2",
          "Q3",
          "Q4"
        ],
        "values": [
          2.6,
          3.3,
          4.1,
          4.9
        ],
        "unit": "%",
        "yLabel": "Inflasi IHK (%)"
      }
    },
    "options": [
      "Karena kestabilan nilai Rupiah memiliki dua dimensi: kestabilan terhadap barang dan jasa domestik (tercermin dari laju inflasi) serta kestabilan terhadap mata uang negara lain (tercermin dari nilai tukar/kurs)",
      "Karena Bank Indonesia bertanggung jawab menetapkan harga eceran seluruh bahan pokok dan mencetak anggaran APBN",
      "Karena inflasi 4,9% berarti nilai tukar Rupiah otomatis menguat drastis terhadap mata uang asing",
      "Karena tugas tunggal BI hanya menjaga pertumbuhan laba bank-bank swasta nasional di bursa saham",
      "Karena BI tidak memiliki kewenangan melakukan intervensi di pasar valuta asing untuk meredam volatilitas kurs"
    ],
    "answerIndex": 0,
    "formulaHint": "Stabilitas nilai Rupiah (UU BI): (1) terhadap barang/jasa = inflasi terkendali, (2) terhadap mata uang asing = stabilitas kurs Rupiah.",
    "solution": [
      "Sesuai UU Bank Indonesia, kestabilan nilai Rupiah mengandung dua aspek: kestabilan daya beli Rupiah terhadap barang/jasa (inflasi) dan kestabilan nilai tukar Rupiah terhadap valuta asing.",
      "Ketika inflasi menembus 4,9% (di atas sasaran) disertai pelemahan kurs, BI merespons dengan instrumen moneter (seperti kenaikan BI-Rate dan stabilisasi nilai tukar) untuk menjaga kedua dimensi tersebut."
    ]
  },
  {
    "id": "k10-cur-148",
    "conceptKey": "g10:bab8:kebijakan-makroprudensial-ltv-bi-vs-mikro-ojk",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Kebijakan Makroprudensial Bank Indonesia (LTV/FTV)",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika pertumbuhan kredit properti melambat tajam pascapandemi sehingga menghambat pemulihan sektor konstruksi, Bank Indonesia melonggarkan rasio Loan-to-Value (LTV) KPR hingga 100% (uang muka 0%) khusus bagi bank yang memenuhi standar rasio kredit bermasalah rendah. Evaluasi tujuan dan klasifikasi pilar kebijakan BI tersebut adalah...",
    "options": [
      "Merupakan kebijakan fiskal kementerian keuangan melalui penurunan tarif pajak penghasilan badan",
      "Termasuk pilar kebijakan makroprudensial bersifat akomodatif (counter-cyclical) untuk mendorong permintaan kredit properti tanpa mengorbankan risiko sistemik perbankan",
      "Termasuk pilar sistem pembayaran tunai karena langsung mencetak uang kertas baru untuk pengembang perumahan",
      "Merupakan pengambilalihan fungsi pengawasan mikroprudensial OJK atas laporan keuangan individual nasabah",
      "Bertujuan mengerem kredit properti secara drastis agar masyarakat tidak mampu membeli rumah pertama"
    ],
    "answerIndex": 1,
    "formulaHint": "LTV/FTV (batas uang muka kredit properti/kendaraan) adalah instrumen kebijakan Makroprudensial BI untuk mengelola siklus kredit & mencegah risiko sistemik.",
    "solution": [
      "Rasio LTV mengatur besaran kredit terhadap nilai agunan secara menyeluruh di sistem perbankan (makroprudensial).",
      "Melonggarkan LTV hingga 100% saat ekonomi melambat bersifat counter-cyclical (mendorong kredit), sementara syarat NPL rendah menjaga agar perbankan tetap sehat dan terhindar dari risiko sistemik."
    ]
  },
  {
    "id": "k10-cur-149",
    "conceptKey": "g10:bab8:independensi-bank-sentral-dan-larangan-beli-sbn-primer",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Independensi Bank Sentral & Stabilitas Moneter",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam tata kelola modern, Bank Indonesia berstatus sebagai lembaga negara yang independen dan dalam kondisi normal dilarang membiayai defisit APBN secara langsung melalui pencetakan uang (pembelian surat utang negara langsung di pasar perdana secara tidak terbatas). Alasan ekonomi fundamental di balik prinsip independensi bank sentral tersebut adalah...",
    "options": [
      "Agar suku bunga perbankan selalu dipertahankan di level 0% sepanjang masa pemerintahan",
      "Agar pemerintah bisa lebih leluasa meminjam uang dari luar negeri dengan bunga yang sangat tinggi",
      "Mencegah tekanan politik jangka pendek yang memicu pencetakan uang berlebih (monetisasi defisit) sehingga berisiko menimbulkan hiperinflasi dan menggerus kepercayaan terhadap Rupiah",
      "Supaya Bank Indonesia tidak perlu berkoordinasi sama sekali dengan pemerintah dalam meredam krisis pangan",
      "Karena Bank Indonesia merupakan perusahaan swasta milik pemegang saham asing di luar struktur negara"
    ],
    "answerIndex": 2,
    "formulaHint": "Independensi bank sentral mencegah monetisasi defisit fiskal (pencetakan uang berlebihan) yang secara historis memicu inflasi tinggi.",
    "solution": [
      "Jika bank sentral berada di bawah perintah langsung eksekutif, ada godaan membiayai defisit anggaran dengan mencetak uang secara masif.",
      "Kelebihan uang beredar yang tidak diimbangi produksi barang akan memicu lonjakan inflasi (hiperinflasi) dan meruntuhkan kredibilitas mata uang. Independensi menjaga fokus BI pada stabilitas nilai Rupiah jangka panjang."
    ]
  },
  {
    "id": "k10-cur-150",
    "conceptKey": "g10:bab8:instrumen-moneter-bi-rate-gwm-opt-kontraktif",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 8: Tugas Menetapkan Kebijakan Moneter)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tekanan permintaan agregat yang terlalu panas mendorong inflasi inti melonjak melampaui target Bank Indonesia. Paket bauran instrumen kebijakan moneter kontraktif (tight money policy) yang konsisten diterapkan Bank Indonesia untuk menyerap kelebihan uang beredar adalah...",
    "options": [
      "Membeli seluruh surat berharga di pasar sekunder dan menghapus batas maksimal penarikan tunai ATM",
      "Menurunkan tarif PPN barang konsumsi dan menambah subsidi bahan bakar melalui keputusan Dewan Gubernur BI",
      "Menurunkan BI-Rate, menurunkan Giro Wajib Minimum (GWM), dan membeli surat berharga negara dari perbankan",
      "Menaikkan BI-Rate, menaikkan rasio Giro Wajib Minimum (GWM), serta menjual surat berharga (SRBI/SBN) melalui Operasi Pasar Terbuka",
      "Menaikkan BI-Rate sambil menurunkan GWM ke 0% agar bank bebas menyalurkan kredit konsumtif"
    ],
    "answerIndex": 3,
    "formulaHint": "Moneter kontraktif (redam inflasi / kurangi jumlah uang beredar): naikkan suku bunga, naikkan GWM, dan JUAL surat berharga di OPT.",
    "solution": [
      "Kenaikan BI-Rate meningkatkan biaya pinjaman dan menarik minat menabung sehingga belanja kredit melambat.",
      "Kenaikan GWM memperbesar cadangan wajib bank di BI sehingga dana yang bisa disalurkan menjadi kredit berkurang.",
      "Menjual surat berharga (SRBI/SBN) di Operasi Pasar Terbuka langsung menyedot likuiditas uang dari perbankan ke BI."
    ]
  },
  {
    "id": "k10-cur-151",
    "conceptKey": "g10:bab8:pemilihan-kanal-pembayaran-bi-rtgs-sknbi-bi-fast",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 8: Arsitektur Sistem Pembayaran BI)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memuat karakteristik tiga infrastruktur sistem pembayaran nasional yang dikelola Bank Indonesia. Sebuah pabrik komponen harus segera melunasi pembelian bahan baku Rp850.000.000 hari ini pada pukul 11.00 WIB dengan kepastian setelmen seketika dan final, sementara seorang pedagang kuliner ingin mentransfer Rp15.000.000 pada Minggu malam pukul 21.30 WIB dengan biaya paling hemat. Pilihan kanal pembayaran paling tepat untuk kedua transaksi tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Kanal Sistem Pembayaran Bank Indonesia",
      "caption": "Bandingkan batas nominal, waktu operasional, kecepatan setelmen, dan tarif maksimal.",
      "headers": [
        "Kanal BI",
        "Nominal / Transaksi",
        "Waktu Layanan",
        "Setelmen",
        "Biaya Nasabah"
      ],
      "rows": [
        [
          "BI-RTGS",
          "> Rp100 juta (nilai besar)",
          "Hari & jam kerja",
          "Real-time gross & final",
          "± Rp25.000–Rp30.000"
        ],
        [
          "SKNBI",
          "Hingga Rp1 miliar (ritel)",
          "Hari & jam kerja",
          "Berkala (batch)",
          "Maks Rp2.900"
        ],
        [
          "BI-FAST",
          "Hingga Rp250 juta (ritel)",
          "24/7 real-time",
          "Seketika (< detik)",
          "Maks Rp2.500"
        ]
      ]
    },
    "options": [
      "Pabrik menggunakan BI-FAST dalam satu transaksi tunggal Rp850 juta, sedangkan pedagang menggunakan BI-RTGS pada Minggu malam",
      "Keduanya wajib menggunakan SKNBI karena merupakan satu-satunya kanal yang aktif 24 jam di hari libur",
      "Pabrik membayar tunai menggunakan uang kertas pecahan Rp100.000 agar terbebas dari pengawasan sistem perbankan",
      "Pedagang kuliner wajib menunggu hari Senin pagi menggunakan BI-RTGS karena nominal Rp15 juta termasuk nilai besar",
      "Pabrik menggunakan BI-RTGS (nominal > Rp250 juta dan butuh setelmen gross seketika), sedangkan pedagang kuliner menggunakan BI-FAST (layanan 24/7 hari Minggu dengan biaya maks Rp2.500)"
    ],
    "answerIndex": 4,
    "formulaHint": "BI-RTGS = nilai besar (> Rp100 juta, real-time final jam kerja); BI-FAST = ritel cepat 24/7 s.d. Rp250 juta/transaksi biaya maks Rp2.500.",
    "solution": [
      "Transaksi pabrik Rp850 juta melampaui batas satu kali transaksi BI-FAST (Rp250 juta) dan membutuhkan setelmen seketika-final di jam kerja → paling tepat BI-RTGS.",
      "Transaksi pedagang Rp15 juta terjadi Minggu malam (di luar jam kerja RTGS/SKNBI) dan butuh biaya hemat → paling tepat BI-FAST (aktif 24/7, maks Rp2.500)."
    ]
  },
  {
    "id": "k10-cur-152",
    "conceptKey": "g10:bab8:interoperabilitas-qris-dan-qris-antarnegara",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Dampak Ekonomi Standar QRIS & QRIS Cross-Border",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebelum hadirnya QRIS (Quick Response Code Indonesian Standard), meja kasir UMKM kerap dipenuhi 5 hingga 6 stiker kode QR dari dompet digital berbeda. Kini dengan satu kode QRIS nasional yang juga terhubung lintas negara (QRIS Cross-Border ke Thailand, Malaysia, dan Singapura), manfaat ekonomi strategis yang paling tepat dari standardisasi tersebut adalah...",
    "options": [
      "Menciptakan interoperabilitas penuh antarpenyelenggara jasa pembayaran, menurunkan biaya transaksi/pencatatan UMKM, memperluas inklusi keuangan, serta mempermudah transaksi wisatawan dengan konversi mata uang lokal langsung",
      "Menghapus seluruh peran Bank Indonesia sebagai regulator sistem pembayaran digital",
      "Memaksa setiap pembeli memiliki enam aplikasi dompet digital sekaligus agar dapat membayar di satu toko",
      "Menggantikan mata uang Rupiah dengan mata uang negara tetangga untuk seluruh transaksi domestik",
      "Menghilangkan pencatatan riwayat transaksi UMKM sehingga pedagang tidak perlu menyusun pembukuan"
    ],
    "answerIndex": 0,
    "formulaHint": "QRIS = satu standar QR terinterkoneksi (UNGGUL: Universal, Gampang, Untung, Langsung) + mendorong digitalisasi pencatatan kredit UMKM & efisiensi lintas negara.",
    "solution": [
      "Interoperabilitas QRIS memungkinkan satu kode QR menerima pembayaran dari semua aplikasi bank dan dompet digital, menghemat biaya operasional merchant dan mencatat riwayat penjualan digital (mempermudah akses kredit perbankan).",
      "QRIS Cross-Border mengurangi ketergantungan penukaran valas tunai melalui penyelesaian langsung mata uang lokal (Local Currency Transaction)."
    ],
    "media": {
      "type": "diagram_flow",
      "title": "Alur Interoperabilitas Standar QRIS & QRIS Cross-Border",
      "caption": "Satu kode QR menerima seluruh aplikasi pembayaran domestik & mitra lintas negara.",
      "data": {
        "steps": [
          "1 Kode QRIS UMKM",
          "Scan Bank/E-Wallet",
          "Konversi LCT Otomatis",
          "Setelmen & Catatan Digital"
        ]
      }
    }
  },
  {
    "id": "k10-cur-153",
    "conceptKey": "g10:bab8:risiko-sistem-pembayaran-dan-prinsip-aman-efisien",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Empat Prinsip Pengaturan Sistem Pembayaran BI",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Suatu penyelenggara dompet digital mengalami kebocoran data keamanan dan keterlambatan penyelesaian dana merchant hingga 5 hari sehingga memicu kepanikan penarikan dana pengguna. Dalam kerangka empat prinsip sistem pembayaran Bank Indonesia (Aman, Efisien, Kesetaraan Akses, dan Perlindungan Konsumen), kombinasi prinsip yang dilanggar beserta langkah mitigasi regulator adalah...",
    "options": [
      "Penyelenggara bebas menggunakan dana saldo pengguna untuk spekulasi aset berisiko guna menutup kerugian sistem",
      "Melanggar prinsip Aman (risiko siber & likuiditas) serta Perlindungan Konsumen; BI berwenang mewajibkan audit keamanan sistem, dana mengendap terpisah (escrow/floating fund), hingga pembekuan sementara izin jika membahayakan pengguna",
      "Hanya melanggar prinsip Efisien karena biaya admin aplikasi terlalu mahal dibandingkan uang logam",
      "Tidak melanggar prinsip apa pun selama aplikasi tersebut masih memiliki jutaan pengunduh aktif",
      "Solusi terbaik adalah melarang seluruh pembayaran nontunai secara nasional dan kembali ke transaksi tunai penuh"
    ],
    "answerIndex": 1,
    "formulaHint": "4 Prinsip Sistem Pembayaran BI: Aman (mitigasi risiko likuiditas, kredit, fraud/siber), Efisien, Kesetaraan Akses, dan Perlindungan Konsumen.",
    "solution": [
      "Kebocoran data dan keterlambatan setelmen melanggar prinsip Aman (risiko operasional/siber dan risiko likuiditas) sekaligus Perlindungan Konsumen.",
      "BI mengatur kewajiban standar keamanan siber, pemisahan dana pengguna (floating fund) agar 100% likuid, serta mekanisme pengenaan sanksi administratif bila ketentuan dilanggar."
    ]
  },
  {
    "id": "k10-cur-154",
    "conceptKey": "g10:bab8:uang-elektronik-chip-based-vs-server-based",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Alat Pembayaran Elektronik Berbasis Chip vs Server",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pengguna komuter harian memakai kartu uang elektronik (berbasis chip) untuk gerbang tol dan KRL, sementara untuk belanja daring memakai dompet digital di ponsel (berbasis server). Perbedaan karakteristik teknis dan profil risiko antara kedua jenis uang elektronik tersebut yang paling akurat adalah...",
    "options": [
      "Saldo pada kartu berbasis chip tidak memiliki batas maksimum penyimpanan, sedangkan dompet server dibatasi maksimal Rp500.000",
      "Baik uang elektronik berbasis chip maupun server merupakan simpanan deposito berjangka yang mendapat bunga bank bulanan",
      "Kartu berbasis chip memproses transaksi sangat cepat secara luring (offline) namun bila kartu fisik hilang saldo berisiko langsung dipakai penemu, sedangkan berbasis server memerlukan koneksi internet tetapi terlindungi PIN/biometrik dan dapat diblokir dari jarak jauh",
      "Kartu berbasis chip merupakan kartu kredit utang berbunga bulanan, sedangkan dompet berbasis server adalah uang kartal resmi",
      "Dompet berbasis server dapat digunakan tanpa jaringan internet sama sekali, sedangkan kartu chip wajib tersambung sinyal seluler 5G"
    ],
    "answerIndex": 2,
    "formulaHint": "Chip-based (kartu e-toll/KRL): cepat offline, tanpa PIN, risiko hilang fisik; Server-based (e-wallet): butuh internet, ada PIN/OTP & blokir akun, batas saldo teregistrasi lebih besar.",
    "solution": [
      "Uang elektronik berbasis chip menyimpan nilai di cip kartu sehingga sangat cepat (< 1 detik) untuk transportasi massal/tol tanpa sinyal, namun tidak memiliki PIN sehingga rawan jika kartu hilang.",
      "Uang elektronik berbasis server menyimpan saldo di server penerbit dengan otentikasi PIN/biometrik sehingga lebih aman bila ponsel hilang karena akun dapat segera dibekukan."
    ]
  },
  {
    "id": "k10-cur-155",
    "conceptKey": "g10:bab8:nilai-intrinsik-nominal-dan-nilai-riil-saat-inflasi",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Nilai Intrinsik, Nominal, dan Nilai Riil Uang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada tahun 2020 uang kertas Rp100.000 dapat membeli 8 kg beras kualitas medium (Rp12.500/kg). Pada tahun 2026, uang kertas Rp100.000 yang sama hanya mampu membeli 6,25 kg beras karena harga beras naik ke Rp16.000/kg, sementara biaya bahan cetak selembar uang kertas tersebut sekitar Rp1.000. Evaluasi hubungan nilai intrinsik, nilai nominal, dan nilai riil (internal) uang pada kasus tersebut adalah...",
    "options": [
      "Nilai intrinsik uang kertas meningkat menjadi Rp16.000 karena harga bahan pangan nasional naik",
      "Uang kertas Rupiah termasuk full-bodied money karena biaya cetak kertasnya sama persis dengan Rp100.000",
      "Nilai riil uang meningkat sebesar 28% karena harga satu kilogram beras bertambah mahal",
      "Nilai nominal tetap Rp100.000 dan jauh melampaui nilai intrinsik (±Rp1.000, ciri fiat/token money), namun nilai riil (daya beli internal) menyusut sebesar 21,875% akibat kenaikan harga beras",
      "Nilai nominal uang turun menjadi Rp78.125 mengikuti berkurangnya jumlah kilogram beras yang dapat dibeli"
    ],
    "answerIndex": 3,
    "formulaHint": "Nilai nominal = angka tertera (tetap Rp100.000); Nilai intrinsik = nilai bahan pembuat (±Rp1.000); Nilai riil = daya beli terhadap barang (turun dari 8 kg ke 6,25 kg).",
    "solution": [
      "Nilai nominal tidak berubah (tetap Rp100.000) dan jauh di atas nilai bahan kertas/tinta (nilai intrinsik), yang menandakan uang kertas modern adalah token/fiat money.",
      "Daya beli riil terhadap beras turun dari 8 kg menjadi 6,25 kg → penyusutan = (8 − 6,25) ÷ 8 × 100% = 1,75 ÷ 8 × 100% = 21,875%."
    ]
  },
  {
    "id": "k10-cur-156",
    "conceptKey": "g10:bab8:fungsi-asli-vs-turunan-uang-penimbun-kekayaan",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 8: Fungsi Asli & Fungsi Turunan Uang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang perajin mebel menjual rumah tuanya di desa seharga Rp450.000.000 lalu menggunakan dana tersebut untuk membeli kios workshop baru di pinggir kota, sekaligus menetapkan label harga Rp3.500.000 pada setiap meja jati buatannya. Analisis fungsi uang yang dijalankan dalam kedua tindakan tersebut secara berurutan adalah...",
    "options": [
      "Fungsi asli sebagai alat tukar langsung dan fungsi turunan sebagai pendorong kegiatan produksi nasional",
      "Keduanya merupakan fungsi asli uang sebagai alat pembayaran utang jangka panjang",
      "Fungsi turunan sebagai alat penimbun kekayaan pasif dan fungsi turunan sebagai standar pembayaran yang ditangguhkan",
      "Fungsi asli sebagai satuan hitung untuk penjualan rumah dan fungsi turunan sebagai alat tukar untuk label harga",
      "Fungsi turunan sebagai alat pemindah kekayaan (mengubah aset rumah desa menjadi kios kota) dan fungsi asli sebagai satuan hitung (menentukan harga meja jati)"
    ],
    "answerIndex": 4,
    "formulaHint": "Fungsi Asli: alat tukar & satuan hitung (unit of account). Fungsi Turunan: alat pembayaran sah, penimbun kekayaan, pemindah kekayaan, standar pembayaran utang.",
    "solution": [
      "Menjual rumah di desa lalu membeli kios di kota melalui perantara uang merupakan wujud fungsi turunan uang sebagai alat pemindah kekayaan (transfer of wealth).",
      "Menetapkan label harga Rp3.500.000 per meja untuk mengukur dan membandingkan nilai barang adalah fungsi asli uang sebagai satuan hitung (unit of account)."
    ]
  },
  {
    "id": "k10-cur-157",
    "conceptKey": "g10:bab8:uang-kartal-vs-uang-giral-dan-unsur-keaslian-rupiah",
    "grade": 10,
    "chapter": "Bab 8: Bank Sentral, Sistem Pembayaran & Alat Pembayaran",
    "subchapter_code": "10.05.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Sifat Hukum Uang Kartal, Uang Giral & 3D Rupiah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Seorang pemasok bahan bangunan di pasar tradisional menolak pembayaran menggunakan cek senilai Rp40.000.000 dari pembeli yang belum dikenalnya dan meminta pembayaran tunai atau transfer BI-FAST yang langsung masuk rekening. Evaluasi keabsahan hukum penolakan tersebut berdasarkan perbedaan uang kartal dan uang giral adalah...",
    "options": [
      "Penolakan cek sah secara hukum karena uang giral (cek/bilyet giro) tidak bersifat alat pembayaran yang wajib diterima semua pihak (berisiko cek kosong), sedangkan uang kartal Rupiah wajib diterima sebagai alat pembayaran sah di wilayah NKRI",
      "Penolakan cek melanggar UU Mata Uang karena seluruh pedagang pasar wajib menerima cek tanpa memverifikasi saldo penerbit",
      "Uang giral diterbitkan langsung oleh Bank Indonesia sehingga kedudukan hukumnya lebih tinggi daripada uang kertas Rupiah",
      "Cek dan bilyet giro otomatis berubah menjadi uang kartal begitu ditandatangani oleh pembelinya",
      "Pembayaran menggunakan uang kartal Rupiah boleh ditolak secara sepihak oleh pedagang ritel demi alasan kepraktisan"
    ],
    "answerIndex": 0,
    "formulaHint": "Uang kartal (kertas & logam dari BI) = legal tender (wajib diterima); Uang giral (cek, bilyet giro dari bank umum) = tidak wajib diterima (butuh kepercayaan/kejelasan dana).",
    "solution": [
      "Sesuai UU Mata Uang, uang kartal Rupiah (diterbitkan BI) adalah alat pembayaran yang sah dan wajib diterima untuk transaksi di wilayah Indonesia.",
      "Uang giral seperti cek diterbitkan berdasarkan rekening giro di bank umum, memiliki risiko dana tidak cukup (cek kosong), sehingga penerima berhak menolak dan meminta metode pembayaran yang pasti."
    ]
  },
  {
    "id": "k10-cur-158",
    "conceptKey": "g10:bab9:perbandingan-perum-vs-persero-bumn-kasus",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 9: Bentuk Hukum BUMN)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut membandingkan dua BUMN Indonesia: Perusahaan A bergerak di bidang pencetakan uang dan dokumen sekuriti negara yang seluruh modalnya dimiliki negara tanpa terbagi atas saham, sedangkan Perusahaan B bergerak di bidang jasa telekomunikasi yang 52% sahamnya dimiliki negara dan 48% dimiliki publik di BEI. Klasifikasi bentuk hukum dan implikasi tata kelola kedua BUMN tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Struktur Kepemilikan & Orientasi Dua BUMN",
      "caption": "Merujuk UU BUMN mengenai Perum dan Persero.",
      "headers": [
        "Aspek",
        "BUMN A",
        "BUMN B"
      ],
      "rows": [
        [
          "Struktur Modal",
          "100% Negara, tidak terbagi saham",
          "Terbagi saham (52% Negara, 48% Publik)"
        ],
        [
          "Tujuan Utama",
          "Pelayanan umum & kemanfaatan publik",
          "Memupuk keuntungan & layanan berkualitas"
        ],
        [
          "Organ Tertinggi",
          "Menteri BUMN sebagai pemilik modal",
          "Rapat Umum Pemegang Saham (RUPS)"
        ]
      ]
    },
    "options": [
      "BUMN B tidak lagi termasuk BUMN karena 48% sahamnya telah dibeli oleh investor publik di bursa",
      "BUMN A adalah Perum (fokus layanan publik & modal 100% negara) dan BUMN B adalah Persero Tbk (berorientasi profit, tunduk pada UU PT & mekanisme RUPS)",
      "BUMN A adalah Persero dan BUMN B adalah Perusahaan Daerah (BUMD) milik pemerintah provinsi",
      "BUMN A adalah BUMS berbentuk Firma dan BUMN B adalah Perum terbuka yang menjual saham ke publik",
      "Keduanya merupakan Perum karena negara masih memegang kepemilikan mayoritas di atas 51%"
    ],
    "answerIndex": 1,
    "formulaHint": "Perum = modal 100% negara tidak terbagi saham (fokus public service); Persero = PT dengan ≥ 51% saham milik negara (fokus profit + layanan, bisa Tbk).",
    "solution": [
      "BUMN A memiliki modal 100% milik negara tanpa terbagi saham dan berorientasi kemanfaatan umum (contoh Peruri/Bulog) → Perusahaan Umum (Perum).",
      "BUMN B berbentuk PT dengan kepemilikan negara ≥ 51% (52%), sisanya publik di BEI, dan organ tertingginya RUPS → Perusahaan Perseroan (Persero Tbk)."
    ]
  },
  {
    "id": "k10-cur-159",
    "conceptKey": "g10:bab9:pemilihan-bentuk-bums-cv-vs-pt-tanggung-jawab",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Bentuk Badan Usaha Swasta (CV, Firma, PT)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Tiga insinyur muda mendirikan perusahaan pengembang perangkat lunak yang mulai menerima proyek bernilai Rp8 miliar dan berencana mengundang investor modal ventura. Mereka ingin agar harta pribadi para pendiri terlindungi secara hukum jika suatu saat perusahaan mengalami kepailitan, serta kepemilikan mudah dialihkan melalui saham. Bentuk badan usaha BUMS yang paling tepat dipilih beserta alasannya adalah...",
    "options": [
      "Firma (Fa), karena seluruh sekutu cukup menanggung utang sebatas gaji bulanan masing-masing",
      "Persekutuan Komanditer (CV), karena seluruh pendiri yang ikut mengelola usaha otomatis terbebas dari tanggung jawab harta pribadi",
      "Perseroan Terbatas (PT), karena berstatus badan hukum terpisah dengan tanggung jawab pemegang saham terbatas pada modal disetor serta modal terbagi dalam saham yang mudah menerima investor",
      "Usaha Perseorangan, karena tidak memerlukan pemisahan harta antara pemilik dan perusahaan sehingga lebih aman dari tuntutan utang",
      "Koperasi Konsumen, karena investor modal ventura dapat membeli mayoritas hak suara melalui besarnya setoran modal"
    ],
    "answerIndex": 2,
    "formulaHint": "PT = badan hukum terpisah (limited liability, harta pribadi aman, modal terbagi saham); pada Firma & sekutu aktif CV tanggung jawab bersifat tidak terbatas (hingga harta pribadi).",
    "solution": [
      "Pada Usaha Perseorangan, Firma, maupun sekutu aktif (komplementer) pada CV, tanggung jawab terhadap utang usaha bersifat tidak terbatas hingga menyentuh harta pribadi.",
      "Perseroan Terbatas (PT) memisahkan kekayaan perusahaan dan pribadi secara hukum (tanggung jawab terbatas pada modal saham) serta mempermudah masuknya investor ventura melalui penerbitan saham baru."
    ]
  },
  {
    "id": "k10-cur-160",
    "conceptKey": "g10:bab9:perbedaan-sekutu-aktif-dan-pasif-pada-cv",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 9: Persekutuan Komanditer / CV)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "CV Nusantara Logistik didirikan oleh Roni (sekutu komplementer/aktif, modal Rp200 juta) dan Pak Hadi (sekutu komanditer/pasif, modal Rp500 juta). Akibat kerugian kontrak, CV tersebut menyisakan utang sah Rp1,1 miliar sementara sisa aset usaha hanya Rp400 juta (defisit utang Rp700 juta). Berdasarkan hukum persekutuan komanditer, pembagian tanggungan kerugian yang benar apabila Pak Hadi tidak pernah mencampuri kepengurusan CV adalah...",
    "options": [
      "Roni dan Pak Hadi membagi rata kekurangan utang masing-masing Rp350 juta dari harta pribadi keduanya",
      "Baik Roni maupun Pak Hadi tidak perlu membayar sisa utang Rp700 juta karena CV berstatus badan hukum penuh seperti PT",
      "Kreditor dilarang menagih utang kepada Roni selama modal awal Rp200 juta miliknya sudah habis di dalam usaha",
      "Pak Hadi hanya menanggung kerugian maksimal sebesar modal yang disetornya (Rp500 juta yang telah menjadi aset CV), sedangkan sisa kekurangan utang Rp700 juta wajib ditanggung penuh hingga harta pribadi oleh Roni sebagai sekutu aktif",
      "Pak Hadi wajib melunasi seluruh defisit Rp700 juta dari harta pribadinya karena porsi modalnya paling besar"
    ],
    "answerIndex": 3,
    "formulaHint": "CV: Sekutu Aktif (Komplementer) mengelola usaha & tanggung jawab tak terbatas (hingga harta pribadi); Sekutu Pasif (Komanditer) hanya setor modal & tanggung jawab terbatas sebatas modal disetor.",
    "solution": [
      "Pak Hadi sebagai sekutu komanditer/pasif yang tidak ikut mengurus operasional bertanggung jawab terbatas hanya sebesar modal Rp500 juta yang telah disetorkan ke CV.",
      "Roni sebagai sekutu komplementer/aktif yang menjalankan kepengurusan menanggung tanggung jawab renteng/tak terbatas hingga harta pribadinya untuk melunasi sisa utang usaha Rp700 juta."
    ]
  },
  {
    "id": "k10-cur-161",
    "conceptKey": "g10:bab9:evaluasi-kinerja-bumd-pad-dan-layanan-publik",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Peran Strategis BUMD bagi Ekonomi Daerah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah Bank Pembangunan Daerah (BUMD) selama tiga tahun berturut-turut mencatat kenaikan penyaluran kredit UMKM lokal sebesar 24% dan menyetor dividen Rp180 miliar ke kas APBD provinsi. Namun pada saat sama, sebuah BUMD air minum daerah mengalami kebocoran pipa distribusi 38% sehingga terus merugi. Evaluasi paling komprehensif terhadap tata kelola kedua BUMD tersebut adalah...",
    "options": [
      "Seluruh BUMD yang belum menghasilkan dividen besar harus segera dibubarkan meskipun mengelola air bersih rakyat",
      "BUMD perbankan seharusnya berhenti menyalurkan kredit UMKM agar seluruh dananya disimpan dalam bentuk uang tunai",
      "Kerugian BUMD air minum tidak perlu diperbaiki karena pemerintah pusat otomatis menanggung seluruh biaya operasional BUMD",
      "Dividen BUMD tidak termasuk sumber Pendapatan Asli Daerah (PAD) dalam struktur APBD provinsi",
      "BUMD perbankan berhasil menjalankan fungsi ganda (mendorong ekonomi lokal sekaligus menambah PAD), sedangkan BUMD air minum memerlukan audit efisiensi teknis dan profesionalisasi manajemen tanpa menelantarkan akses air warga"
    ],
    "answerIndex": 4,
    "formulaHint": "BUMD mengemban peran ekonomi daerah (mendorong UMKM/layanan dasar) sekaligus kontributor PAD; efisiensi operasional wajib dijaga lewat Good Corporate Governance.",
    "solution": [
      "Dividen BUMD merupakan komponen penting PAD (bagian hasil pengelolaan kekayaan daerah yang dipisahkan) sekaligus penggerak UMKM lokal.",
      "Untuk BUMD layanan dasar (PDAM) yang mengalami kebocoran teknis 38%, perbaikan tata kelola, peremajaan jaringan pipa, dan manajemen profesional diperlukan agar layanan publik terjaga sekaligus beban subsidi APBD berkurang."
    ]
  },
  {
    "id": "k10-cur-162",
    "conceptKey": "g10:bab9:merger-vertikal-vs-horizontal-dan-akuisisi",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Penggabungan Badan Usaha (Merger & Akuisisi)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Perhatikan tiga aksi korporasi berikut: (1) Produsen baterai kendaraan listrik mengambil alih perusahaan tambang nikel pemasok bahan bakunya, (2) Dua jaringan apotek ritel bergabung menjadi satu entitas hukum baru untuk memperluas cabang, dan (3) Perusahaan ritel membeli 70% saham startup logistik sementara nama dan badan hukum startup tersebut tetap berdiri. Klasifikasi ketiga bentuk penggabungan usaha secara berurutan adalah...",
    "options": [
      "(1) Integrasi vertikal (hulu), (2) Konsolidasi/merger horizontal, (3) Akuisisi",
      "(1) Akuisisi konglomerat, (2) Integrasi vertikal, (3) Joint venture",
      "(1) Holding company, (2) Kartel wilayah, (3) Likuidasi usaha",
      "(1) Integrasi vertikal, (2) Joint venture sementara, (3) Monopsoni",
      "(1) Integrasi/merger horizontal, (2) Kartel, (3) Trust"
    ],
    "answerIndex": 0,
    "formulaHint": "Vertikal = rantai pasok hulu–hilir; Horizontal = bidang usaha sejenis; Akuisisi = pengambilalihan saham mayoritas sementara badan hukum target tetap ada.",
    "solution": [
      "(1) Pabrik baterai mengambil alih pemasok nikel (hulu dalam satu rantai pasok) → integrasi vertikal ke hulu.",
      "(2) Dua jaringan apotek sejenis melebur menjadi satu entitas baru → konsolidasi/merger horizontal.",
      "(3) Pembelian 70% saham dengan mempertahankan entitas hukum startup target → akuisisi."
    ]
  },
  {
    "id": "k10-cur-163",
    "conceptKey": "g10:bab9:holding-bumn-vs-trust-dan-sindikat-evaluasi",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 9: Penggabungan Badan Usaha)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah membentuk Holding BUMN Pertambangan (MIND ID) yang membawahi beberapa anak perusahaan tambang (seperti PT Antam, PT Bukit Asam, dan PT Timah) dengan tetap mempertahankan operasional entitas masing-masing anak usaha. Tujuan ekonomi strategis utama dari pembentukan Holding Company tersebut dibandingkan membiarkan setiap BUMN berdiri terpisah adalah...",
    "options": [
      "Menghindari pengawasan Kementerian BUMN dan Badan Pemeriksa Keuangan (BPK)",
      "Menyatukan kekuatan permodalan untuk proyek hilirisasi berskala besar, efisiensi rantai pasok, serta sinergi riset tanpa menghapus identitas operasional tiap anak usaha",
      "Menghapus seluruh kewajiban laporan keuangan audit karena seluruh aset anak usaha tidak lagi dicatat terpisah",
      "Membubarkan seluruh anak usaha tambang dan menghentikan ekspor produk olahan mineral",
      "Mengubah seluruh status anak perusahaan BUMN menjadi usaha perseorangan milik direksi"
    ],
    "answerIndex": 1,
    "formulaHint": "Holding company = induk pengelola kepemilikan saham beberapa anak perusahaan untuk sinergi modal, efisiensi pengadaan, dan strategi jangka panjang.",
    "solution": [
      "Holding company mengonsolidasikan kekuatan finansial dan negosiasi sehingga lebih mampu mendanai proyek hilirisasi smelter bernilai puluhan triliun.",
      "Setiap anak usaha tetap beroperasi sebagai entitas legal terpisah dengan laporan keuangan teraudit dan akuntabilitas publik."
    ]
  },
  {
    "id": "k10-cur-164",
    "conceptKey": "g10:bab9:dampak-merger-horizontal-konsentrasi-pasar-kppu",
    "grade": 10,
    "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
    "subchapter_code": "10.06.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Notifikasi Merger Horizontal & Persaingan Usaha",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dua perusahaan maskapai penerbangan domestik yang masing-masing menguasai pangsa pasar 42% dan 36% berencana melakukan merger horizontal. Alasan utama regulator persaingan usaha (KPPU) wajib mengkaji ketat rencana merger tersebut sebelum disetujui tanpa syarat adalah...",
    "options": [
      "Penggabungan dua maskapai akan langsung mengubah struktur pasar penerbangan menjadi persaingan sempurna",
      "KPPU hanya bertugas menetapkan warna seragam awak kabin pascamerger kedua maskapai",
      "Penggabungan akan menciptakan pangsa pasar dominan 78% yang berisiko tinggi menimbulkan posisi monopoli, kenaikan tarif tiket, dan berkurangnya pilihan rute bagi penumpang",
      "Merger horizontal selalu meningkatkan biaya operasional per kursi karena jumlah pesawat bertambah banyak",
      "Setiap merger antarperusahaan swasta dilarang mutlak oleh hukum meskipun pangsa pasar gabungannya hanya 5%"
    ],
    "answerIndex": 2,
    "formulaHint": "Merger horizontal dengan pangsa pasar gabungan sangat tinggi (78%) meningkatkan konsentrasi pasar secara drastis → risiko penyalahgunaan posisi dominan.",
    "solution": [
      "Pangsa pasar gabungan 42% + 36% = 78% menciptakan dominasi pasar ekstrem (HHI melonjak tajam).",
      "Tanpa syarat perlindungan persaingan (misalnya pelepasan sebagian slot bandara ke pesaing), konsumen berisiko menghadapi tarif lebih mahal dan layanan menurun."
    ]
  },
  {
    "id": "k10-cur-165",
    "conceptKey": "g10:bab10:hitung-shu-koperasi-konsumsi-jasa-modal-usaha",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan SHU Anggota Koperasi Konsumsi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Koperasi Konsumsi \"Sejahtera Bersama\" mencatat data akhir tahun pada tabel berikut. Apabila Ibu Ratna memiliki simpanan pokok Rp1.000.000, simpanan wajib Rp3.000.000, dan total belanja di toko koperasi selama setahun Rp12.000.000, berapakah total Sisa Hasil Usaha (SHU) yang diterima Ibu Ratna?",
    "media": {
      "type": "table",
      "title": "Ringkasan Data Keuangan Koperasi Konsumsi \"Sejahtera Bersama\"",
      "caption": "Alokasi SHU sesuai RAT: Jasa Modal 20%, Jasa Usaha/Pembelian 25%.",
      "headers": [
        "Komponen Keuangan Koperasi",
        "Nominal"
      ],
      "rows": [
        [
          "Total SHU Tahun Berjalan",
          "Rp80.000.000"
        ],
        [
          "Total Simpanan Anggota (Pokok + Wajib)",
          "Rp160.000.000"
        ],
        [
          "Total Penjualan kepada Anggota",
          "Rp200.000.000"
        ],
        [
          "Alokasi Jasa Modal (20%) / Jasa Usaha (25%)",
          "Rp16.000.000 / Rp20.000.000"
        ]
      ]
    },
    "options": [
      "Rp2.400.000",
      "Rp1.800.000",
      "Rp1.200.000",
      "Rp1.600.000",
      "Rp2.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "SHU Anggota = (Simpanan Anggota ÷ Total Simpanan) × Jasa Modal + (Belanja Anggota ÷ Total Penjualan Anggota) × Jasa Usaha.",
    "solution": [
      "Simpanan Ibu Ratna (Pokok + Wajib) = Rp1.000.000 + Rp3.000.000 = Rp4.000.000.",
      "SHU Jasa Modal Ibu Ratna = (Rp4.000.000 ÷ Rp160.000.000) × Rp16.000.000 = 0,025 × Rp16.000.000 = Rp400.000.",
      "SHU Jasa Usaha Ibu Ratna = (Rp12.000.000 ÷ Rp200.000.000) × Rp20.000.000 = 0,06 × Rp20.000.000 = Rp1.200.000.",
      "Total SHU diterima Ibu Ratna = Rp400.000 + Rp1.200.000 = Rp1.600.000."
    ]
  },
  {
    "id": "k10-cur-166",
    "conceptKey": "g10:bab10:hitung-shu-koperasi-simpan-pinjam-simpanan-sukarela",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — SHU Koperasi Simpan Pinjam & Pengecualian Simpanan Sukarela",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Koperasi Simpan Pinjam \"Maju Mandiri\" membukukan SHU Rp100.000.000 dengan alokasi 25% Jasa Modal dan 30% Jasa Pinjaman. Total simpanan pokok Rp50.000.000, simpanan wajib Rp200.000.000, simpanan sukarela Rp100.000.000, serta total piutang/pinjaman anggota Rp500.000.000. Pak Doni memiliki simpanan pokok Rp500.000, simpanan wajib Rp4.500.000, simpanan sukarela Rp10.000.000, dan pinjaman aktif Rp25.000.000. Berapakah SHU Pak Doni (mengingat simpanan sukarela adalah modal pinjaman/utang koperasi, bukan modal sendiri)?",
    "options": [
      "Rp2.571.428 karena simpanan sukarela digabungkan ke dalam modal sendiri koperasi",
      "Rp3.000.000 karena seluruh jenis simpanan menerima persentase bunga SHU yang sama",
      "Rp500.000 karena anggota yang sedang meminjam tidak berhak memperoleh SHU jasa pinjaman",
      "Rp1.500.000 karena hanya menghitung jasa pinjaman tanpa jasa modal",
      "Rp2.000.000 (Jasa Modal Rp500.000 dari simpanan pokok+wajib + Jasa Pinjaman Rp1.500.000)"
    ],
    "answerIndex": 4,
    "formulaHint": "Modal sendiri anggota untuk SHU Jasa Modal HANYA Simpanan Pokok + Simpanan Wajib (Simpanan Sukarela diklasifikasikan utang lancar/modal pinjaman).",
    "solution": [
      "Alokasi Jasa Modal = 25% × Rp100.000.000 = Rp25.000.000; Alokasi Jasa Pinjaman = 30% × Rp100.000.000 = Rp30.000.000.",
      "Total modal simpanan (Pokok + Wajib) = Rp50.000.000 + Rp200.000.000 = Rp250.000.000; simpanan Pak Doni (Pokok + Wajib) = Rp5.000.000 (simpanan sukarela tidak masuk komponen modal sendiri SHU).",
      "Jasa Modal Pak Doni = (Rp5.000.000 ÷ Rp250.000.000) × Rp25.000.000 = Rp500.000.",
      "Jasa Pinjaman Pak Doni = (Rp25.000.000 ÷ Rp500.000.000) × Rp30.000.000 = Rp1.500.000. Total SHU = Rp2.000.000."
    ]
  },
  {
    "id": "k10-cur-167",
    "conceptKey": "g10:bab10:perbandingan-insentif-shu-dua-anggota-aktif-vs-pasif",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Prinsip Partisipasi Anggota pada SHU Koperasi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada sebuah koperasi mahasiswa (alokasi Jasa Modal 20% = Rp10 juta dari total simpanan Rp100 juta; Jasa Usaha 30% = Rp15 juta dari total belanja anggota Rp150 juta), Anggota A menyetor simpanan Rp4.000.000 tetapi tidak pernah berbelanja di koperasi, sedangkan Anggota B menyetor simpanan Rp1.000.000 tetapi rutin berbelanja Rp6.000.000/tahun. Perbandingan SHU keduanya dan prinsip koperasi yang tercermin adalah...",
    "options": [
      "Anggota B menerima SHU lebih besar (Rp700.000 vs Rp400.000) karena SHU dibagikan sebanding jasa usaha/partisipasi aktif anggota, bukan semata besarnya modal seperti pada PT",
      "Anggota A menerima SHU empat kali lebih besar daripada Anggota B karena besar simpanannya empat kali lipat",
      "Keduanya menerima SHU sama persis Rp550.000 karena asas kekeluargaan mewajibkan pembagian rata ke seluruh anggota",
      "Anggota B tidak berhak menerima SHU karena modal simpanannya lebih kecil dibandingkan Anggota A",
      "Anggota A kehilangan hak suara dalam Rapat Anggota Tahunan karena tidak pernah berbelanja"
    ],
    "answerIndex": 0,
    "formulaHint": "Hitung masing-masing: SHU A = (4/100)×10jt + 0; SHU B = (1/100)×10jt + (6/150)×15jt.",
    "solution": [
      "SHU Anggota A = (Rp4 jt ÷ Rp100 jt) × Rp10 jt + Rp0 = Rp400.000.",
      "SHU Anggota B = (Rp1 jt ÷ Rp100 jt) × Rp10 jt + (Rp6 jt ÷ Rp150 jt) × Rp15 jt = Rp100.000 + Rp600.000 = Rp700.000.",
      "Hal ini mencerminkan prinsip koperasi: pembagian SHU dilakukan secara adil sebanding dengan besarnya jasa usaha masing-masing anggota."
    ]
  },
  {
    "id": "k10-cur-168",
    "conceptKey": "g10:bab10:prinsip-satu-anggota-satu-suara-vs-pt-rat",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Prinsip Demokrasi Koperasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam Rapat Anggota Tahunan (RAT) Koperasi Tani Makmur, seorang anggota senior yang memiliki simpanan wajib Rp60 juta mengusulkan hak suaranya dihitung 10 suara dibandingkan anggota baru yang simpanannya Rp6 juta agar arah kebijakan koperasi menguntungkan pemilik modal terbesar. Evaluasi usulan tersebut berdasarkan UU Perkoperasian Indonesia adalah...",
    "options": [
      "Hak suara dalam RAT ditentukan berdasarkan besarnya transaksi belanja anggota pada bulan terakhir",
      "Usulan wajib ditolak karena koperasi menganut pengelolaan demokratis \"satu anggota satu suara\" (one member one vote), berbeda dengan PT yang hak suaranya proporsional terhadap jumlah saham",
      "Usulan sah diterima karena penyetor modal terbesar selalu otomatis menjadi ketua koperasi seumur hidup",
      "Usulan dapat diterima jika disetujui oleh Pengurus tanpa perlu meminta persetujuan Rapat Anggota",
      "Anggota baru tidak memiliki hak suara sama sekali selama simpanan wajibnya belum mencapai Rp50 juta"
    ],
    "answerIndex": 1,
    "formulaHint": "Prinsip Koperasi: pengelolaan dilakukan secara demokratis (1 anggota = 1 suara, tidak boleh diwakilkan secara dominasi modal) dan kekuasaan tertinggi ada pada Rapat Anggota.",
    "solution": [
      "Koperasi adalah kumpulan orang (bukan sekadar kumpulan modal seperti PT), sehingga hak suara dalam RAT mutlak menganut asas satu anggota satu suara tanpa melihat besarnya simpanan.",
      "Menolak usulan dominasi modal menjaga prinsip pengelolaan demokratis koperasi."
    ]
  },
  {
    "id": "k10-cur-169",
    "conceptKey": "g10:bab10:perangkat-organisasi-koperasi-rat-pengurus-pengawas",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Perangkat Organisasi Koperasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Pengawas Koperasi Pegawai menemukan bahwa bendahara (Pengurus) menandatangani utang proyek properti Rp2 miliar tanpa persetujuan Rapat Anggota serta tidak melampirkan laporan arus kas selama dua kuartal. Berdasarkan struktur perangkat organisasi koperasi pada diagram berikut, langkah kelembagaan paling sah untuk memulihkan akuntabilitas koperasi adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Struktur Pertanggungjawaban Perangkat Organisasi Koperasi",
      "caption": "Rapat Anggota adalah pemegang kekuasaan tertinggi koperasi.",
      "data": {
        "steps": [
          "Rapat Anggota (RAT)",
          "Memilih Pengurus & Pengawas",
          "Pengawas Audit Pengurus",
          "Laporan ke RAT/RALB"
        ]
      }
    },
    "options": [
      "Pengawas merangkap jabatan sebagai bendahara baru sekaligus auditor agar pengawasan lebih cepat",
      "Pengawas langsung menjual seluruh aset gedung koperasi secara sepihak tanpa melibatkan anggota",
      "Pengawas menyusun laporan hasil pemeriksaan tertulis dan mendorong diselenggarakannya Rapat Anggota Luar Biasa (RALB) untuk meminta pertanggungjawaban atau memberhentikan pengurus yang menyimpang",
      "Pengurus berwenang membubarkan tim Pengawas agar proyek properti dapat segera dilanjutkan",
      "Kasus cukup diselesaikan tertutup antar-pengurus tanpa melaporkan temuan kepada anggota koperasi"
    ],
    "answerIndex": 2,
    "formulaHint": "Pengawas dipilih oleh dan bertanggung jawab kepada Rapat Anggota; Pengawas dilarang merangkap Pengurus; keputusan pemberhentian pengurus adalah wewenang Rapat Anggota/RALB.",
    "solution": [
      "Pengawas bertugas memeriksa tata kehidupan dan keuangan koperasi serta melaporkan hasilnya secara tertulis kepada Rapat Anggota (atau melalui RALB bila mendesak).",
      "Kekuasaan tertinggi untuk memberhentikan pengurus dan membatalkan kebijakan menyimpang berada pada Rapat Anggota, bukan tindakan sepihak Pengawas atau Pengurus."
    ]
  },
  {
    "id": "k10-cur-170",
    "conceptKey": "g10:bab10:hitung-balik-total-shu-dari-bagian-anggota",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Numerik Mundur Perhitungan SHU",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada Koperasi Produksi Susu \"Lembang Jaya\", alokasi SHU untuk Jasa Modal adalah 20% dan Jasa Penjualan Anggota adalah 30%. Total simpanan anggota Rp200.000.000 dan total setoran susu seluruh anggota Rp400.000.000. Jika Pak Ujang memiliki simpanan Rp4.000.000 (2% total simpanan), menyetor susu Rp12.000.000 (3% total setoran), dan menerima total SHU Rp1.950.000, berapakah Total SHU koperasi tahun tersebut?",
    "options": [
      "Rp200.000.000",
      "Rp100.000.000",
      "Rp120.000.000",
      "Rp150.000.000",
      "Rp180.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Porsi SHU Pak Ujang terhadap Total SHU (X) = (2% × 20% × X) + (3% × 30% × X) = (0,4% + 0,9%) × X = 1,3% × X.",
    "solution": [
      "Hitung persentase SHU Pak Ujang dari Jasa Modal: 2% × 20% = 0,4% dari Total SHU.",
      "Hitung persentase SHU Pak Ujang dari Jasa Usaha: 3% × 30% = 0,9% dari Total SHU.",
      "Total bagian Pak Ujang = 0,4% + 0,9% = 1,3% (= 0,013) dari Total SHU.",
      "Total SHU = Rp1.950.000 ÷ 0,013 = Rp150.000.000."
    ]
  },
  {
    "id": "k10-cur-171",
    "conceptKey": "g10:bab10:sumber-modal-sendiri-vs-modal-pinjaman-koperasi",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Permodalan Koperasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Neraca akhir tahun Koperasi Serba Usaha \"Mandiri\" memuat enam pos sumber dana: (1) Simpanan Pokok Rp80 jt, (2) Simpanan Wajib Rp220 jt, (3) Simpanan Sukarela Rp95 jt, (4) Dana Cadangan Rp60 jt, (5) Hibah Pemda Rp40 jt, dan (6) Kredit Bank Rp150 jt. Berapakah total MODAL SENDIRI koperasi tersebut dan mengapa dana cadangan wajib disisihkan dari SHU setiap tahun?",
    "options": [
      "Modal sendiri Rp495 juta karena simpanan sukarela tidak boleh ditarik kembali oleh anggota kapan pun",
      "Modal sendiri Rp300 juta karena hibah dan dana cadangan merupakan kewajiban utang jangka panjang",
      "Modal sendiri Rp645 juta karena kredit perbankan otomatis menjadi ekuitas permanen koperasi",
      "Modal sendiri Rp245 juta karena simpanan pokok hanya berlaku satu tahun lalu dikembalikan setiap RAT",
      "Modal sendiri Rp400 juta (pos 1, 2, 4, dan 5), sedangkan dana cadangan berfungsi memperkuat struktur modal jangka panjang dan menutup potensi kerugian koperasi di masa depan"
    ],
    "answerIndex": 4,
    "formulaHint": "Modal Sendiri Koperasi (UU 25/1992): Simpanan Pokok + Simpanan Wajib + Dana Cadangan + Hibah. Simpanan Sukarela & Kredit Bank = Modal Pinjaman.",
    "solution": [
      "Jumlahkan komponen Modal Sendiri: Simpanan Pokok (Rp80 jt) + Simpanan Wajib (Rp220 jt) + Dana Cadangan (Rp60 jt) + Hibah (Rp40 jt) = Rp400 juta.",
      "Simpanan Sukarela (Rp95 jt) dapat ditarik sewaktu-waktu dan Kredit Bank (Rp150 jt) adalah Modal Pinjaman.",
      "Dana cadangan disisihkan dari SHU agar koperasi memiliki penyangga ekuitas untuk ekspansi serta meredam risiko kerugian tanpa membebani anggota."
    ],
    "media": {
      "type": "table",
      "title": "Komponen Sumber Dana Neraca Koperasi Serba Usaha \"Mandiri\"",
      "caption": "Klasifikasikan ke dalam Modal Sendiri vs Modal Pinjaman sesuai UU Perkoperasian.",
      "headers": [
        "No",
        "Pos Sumber Dana",
        "Nominal"
      ],
      "rows": [
        [
          "1",
          "Simpanan Pokok",
          "Rp80.000.000"
        ],
        [
          "2",
          "Simpanan Wajib",
          "Rp220.000.000"
        ],
        [
          "3",
          "Simpanan Sukarela",
          "Rp95.000.000"
        ],
        [
          "4",
          "Dana Cadangan",
          "Rp60.000.000"
        ],
        [
          "5",
          "Hibah Pemerintah Daerah",
          "Rp40.000.000"
        ],
        [
          "6",
          "Kredit Modal Kerja Bank",
          "Rp150.000.000"
        ]
      ]
    }
  },
  {
    "id": "k10-cur-172",
    "conceptKey": "g10:bab10:strategi-revitalisasi-koperasi-sekolah-digitalisasi",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian & Perhitungan Sisa Hasil Usaha (SHU)",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Revitalisasi Koperasi Siswa Berbasis Literasi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Koperasi siswa di sebuah SMA mengalami penurunan omzet 40% dalam dua semester karena antrean kasir manual terlalu lama saat jam istirahat, stok alat tulis sering kosong, dan siswa merasa pencatatan poin belanja untuk SHU tidak transparan. Rancangan solusi manajerial paling terpadu yang tetap menjunjung jati diri koperasi sekolah adalah...",
    "options": [
      "Menerapkan sistem kasir digital QRIS terintegrasi nomor anggota untuk pencatatan otomatis transaksi SHU, memperbarui tata letak rak cepat-ambil, dan mempublikasikan laporan keuangan bulanan secara transparan",
      "Mewajibkan seluruh siswa membayar iuran denda Rp50.000/bulan bila tidak berbelanja di koperasi",
      "Menghapus seluruh pembagian SHU anggota dan menaikkan harga jual alat tulis 30% di atas harga pasar",
      "Menutup operasional koperasi pada jam istirahat agar petugas piket siswa tidak kewalahan melayani antrean",
      "Mengubah koperasi sekolah menjadi toko waralaba swasta agar seluruh keuntungan masuk ke satu investor"
    ],
    "answerIndex": 0,
    "formulaHint": "Revitalisasi koperasi modern memadukan efisiensi layanan/digitalisasi (QRIS & pencatatan real-time) dengan prinsip transparansi, partisipasi sukarela, dan edukasi siswa.",
    "solution": [
      "Digitalisasi kasir + QRIS memangkas antrean di jam istirahat pendek dan mencatat kontribusi belanja anggota secara akurat untuk pembagian SHU yang adil.",
      "Transparansi laporan bulanan membangun kepercayaan anggota sekaligus menjadi laboratorium praktik akuntansi dan manajemen siswa."
    ]
  },
  {
    "id": "k10-cur-173",
    "conceptKey": "g10:bab11:diagnosis-fungsi-poac-kegagalan-proyek-pensi",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 11: Fungsi Manajemen POAC)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Panitia festival kewirausahaan SMA sudah menetapkan target 1.000 pengunjung dan anggaran Rp45 juta. Namun menjelang hari-H muncul dua kendala serius: (1) seksi konsumsi dan seksi acara saling tumpang tindih memesan panggung yang sama karena tidak ada pembagian tugas jelas, serta (2) pengeluaran dekorasi membengkak 35% melebihi anggaran dan baru ketahuan sesudah acara selesai. Fungsi manajemen George Terry (POAC) yang gagal dijalankan pada kendala (1) dan (2) secara berurutan adalah...",
    "options": [
      "Budgeting saja tanpa keterkaitan dengan fungsi pengorganisasian maupun pengawasan",
      "Organizing (pengorganisasian & pembagian wewenang) dan Controlling (pengawasan & evaluasi kesesuaian realisasi anggaran)",
      "Planning (perencanaan) dan Actuating (penggerakan motivasi panitia)",
      "Actuating (penggerakan) dan Planning (perencanaan tujuan awal)",
      "Controlling (pengawasan) dan Organizing (pembagian struktur panitia)"
    ],
    "answerIndex": 1,
    "formulaHint": "Planning = tetapkan tujuan/anggaran; Organizing = bagi tugas & wewenang tanpa tumpang tindih; Actuating = gerakkan/motivasi tim; Controlling = pantau realisasi vs standar & koreksi.",
    "solution": [
      "Kendala (1) berupa tumpang tindih tugas antarseksi menunjukkan lemahnya fungsi Organizing (struktur kerja, delegasi wewenang, dan koordinasi).",
      "Kendala (2) berupa pembengkakan biaya 35% yang tidak terdeteksi hingga acara usai menunjukkan kegagalan fungsi Controlling (pemantauan berkala dan tindakan korektif)."
    ]
  },
  {
    "id": "k10-cur-174",
    "conceptKey": "g10:bab11:unsur-manajemen-6m-diagnosis-bottleneck-pabrik",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Bottleneck Unsur Manajemen 6M",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah pabrik pengolahan keripik apel memiliki modal kas kuat, pasokan apel segar melimpah, operator terlatih, dan mesin penggoreng vakum baru. Namun tingkat cacat produk mencapai 22% karena tidak adanya SOP pengaturan suhu-waktu serta permintaan terus stagnan akibat distribusi hanya mengandalkan satu toko oleh-oleh. Dua unsur manajemen (6M) yang menjadi titik lemah utama (bottleneck) pabrik tersebut adalah...",
    "options": [
      "Money dan Materials",
      "Man dan Machines",
      "Method (metode/SOP produksi) dan Market (pemasaran & perluasan saluran pasar)",
      "Machines dan Materials",
      "Money dan Man"
    ],
    "answerIndex": 2,
    "formulaHint": "6M Manajemen: Man (SDM), Money (modal), Materials (bahan), Machines (peralatan), Method (prosedur/SOP), Market (pasar/distribusi).",
    "solution": [
      "Ketiadaan SOP suhu-waktu yang memicu cacat produk 22% adalah kelemahan unsur Method.",
      "Ketergantungan pada satu toko sehingga penjualan stagnan adalah kelemahan unsur Market (perlu perluasan kanal distribusi dan promosi)."
    ]
  },
  {
    "id": "k10-cur-175",
    "conceptKey": "g10:bab11:keterampilan-manajerial-top-middle-lower-management",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Tingkatan & Keterampilan Manajemen (Robert Katz)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut membandingkan kebutuhan proporsi keterampilan Konseptual, Manusiawi (Human), dan Teknis pada tiga tingkatan manajemen perusahaan manufaktur. Berdasarkan teori manajemen Robert Katz, keputusan rekrutmen dan penempatan yang paling sesuai dengan grafik tersebut adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Kebutuhan Keterampilan Konseptual (%) Menurut Tingkatan Manajemen",
      "caption": "Semakin tinggi jabatan, porsi keterampilan konseptual meningkat dan porsi teknis menurun.",
      "data": {
        "labels": [
          "Lower (Supervisor)",
          "Middle (Manajer Cabang)",
          "Top (Direksi/CEO)"
        ],
        "values": [
          15,
          40,
          65
        ],
        "unit": "%"
      }
    },
    "options": [
      "Lower Management tidak membutuhkan keterampilan manusiawi sama sekali karena hanya berinteraksi dengan mesin",
      "Middle Management bertugas menetapkan anggaran negara dan tidak berkoordinasi dengan supervisor lini depan",
      "Ketiga tingkatan manajemen memerlukan porsi keterampilan teknis, konseptual, dan manusiawi yang sama persis di angka 33%",
      "Top Management (Direksi) membutuhkan porsi keterampilan konseptual terbesar untuk merumuskan visi jangka panjang, sedangkan Lower Management (Supervisor) membutuhkan porsi keterampilan teknis terbesar untuk membimbing operasional harian, dan keterampilan manusiawi krusial di ketiga tingkatan",
      "Top Management wajib menguasai 65% keterampilan teknis operasional mesin pabrik dan tidak memerlukan keterampilan konseptual"
    ],
    "answerIndex": 3,
    "formulaHint": "Robert Katz: Top → dominan Konseptual; Lower → dominan Teknis; Human Skill (komunikasi & kepemimpinan) penting di SEMUA tingkatan.",
    "solution": [
      "Manajemen puncak (Top) menetapkan strategi perusahaan lintas 5–10 tahun sehingga keterampilan konseptual paling dominan.",
      "Manajemen lini pertama (Lower/Supervisor) mengawasi langsung pekerja operasional sehingga keterampilan teknis paling tinggi; sementara Human Skill tetap esensial di seluruh level karena manajemen bekerja melalui manusia."
    ]
  },
  {
    "id": "k10-cur-176",
    "conceptKey": "g10:bab11:bidang-manajemen-pemasaran-bauran-4p-umkm",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 11: Bidang Manajemen Pemasaran)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Sebuah merek sepatu lokal berkualitas tinggi kesulitan menembus segmen pelajar SMA karena harga jualnya Rp750.000 terlalu mahal bagi kantong pelajar, hanya dijual di satu butik pusat kota, dan belum pernah bekerja sama dengan komunitas olahraga sekolah. Jika manajer pemasaran menyusun strategi bauran pemasaran (4P: Product, Price, Place, Promotion), paket tindakan yang menyentuh seluruh empat elemen secara sinkron adalah...",
    "options": [
      "Menaikkan harga menjadi Rp1.200.000 tanpa mengubah desain maupun kanal penjualan agar terlihat eksklusif",
      "Menambah jam lembur karyawan pabrik dan membeli mesin jahit baru tanpa riset kebutuhan konsumen",
      "Memangkas gaji tim penjualan dan menutup seluruh akun media sosial merek untuk menghemat anggaran",
      "Hanya mengganti warna kotak kemasan tanpa meninjau harga, distribusi, maupun strategi promosi",
      "Menghadirkan seri edisi pelajar berdesain ringan (Product), menetapkan harga terjangkau Rp299.000 (Price), menjual di lokapasar daring dan toko sekitar sekolah (Place), serta menggandeng turnamen basket antar-SMA dan kreator konten muda (Promotion)"
    ],
    "answerIndex": 4,
    "formulaHint": "Marketing Mix 4P: Product (spesifikasi sesuai segmen), Price (keterjangkauan), Place (saluran distribusi), Promotion (komunikasi & aktivasi target).",
    "solution": [
      "Menghadirkan seri edisi pelajar berdesain ringan (Product) dan menetapkan harga Rp299.000 yang selaras dengan daya beli pelajar (Price) langsung mengatasi hambatan keterjangkauan.",
      "Memperluas saluran distribusi ke lokapasar daring serta toko dekat sekolah (Place) dan mengaktifkan kolaborasi turnamen olahraga SMA serta kreator muda (Promotion) melengkapi strategi bauran 4P secara terpadu."
    ]
  },
  {
    "id": "k10-cur-177",
    "conceptKey": "g10:bab11:koordinasi-lintas-bidang-produksi-keuangan-sdm",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Integrasi Bidang Manajemen Perusahaan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tim Pemasaran berhasil memperoleh kontrak pesanan ekspor tas kulit naik 80% untuk kuartal depan. Namun kapasitas mesin hanya sanggup naik 30%, arus kas lancar belum cukup membeli kulit impor di muka, dan 15 pengrajin baru perlu dilatih standar ekspor. Pembagian tanggung jawab lintas bidang manajemen yang paling tepat untuk menyukseskan kontrak tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Pemetaan Tantangan Ekspansi Pesanan Ekspor (+80%)",
      "caption": "Sinergi empat bidang utama manajemen perusahaan.",
      "headers": [
        "Tantangan Utama",
        "Bidang Manajemen Penanggung Jawab"
      ],
      "rows": [
        [
          "Pembiayaan bahan baku kulit di muka & kelola arus kas",
          "Manajemen Keuangan"
        ],
        [
          "Penjadwalan 2 shift kerja & kendali mutu standar ekspor",
          "Manajemen Produksi / Operasional"
        ],
        [
          "Rekrutmen dan pelatihan cepat 15 pengrajin terampil",
          "Manajemen SDM (Personalia)"
        ],
        [
          "Negosiasi jadwal kirim & kepuasan pembeli luar negeri",
          "Manajemen Pemasaran"
        ]
      ]
    },
    "options": [
      "Mengintegrasikan Manajemen Keuangan (kredit modal kerja/L/C), Produksi (penjadwalan shift & quality control), SDM (rekrutmen-pelatihan 15 pengrajin), dan Pemasaran (komunikasi jadwal pengiriman bertahap)",
      "Menolak seluruh kontrak ekspor tanpa mengevaluasi opsi kredit modal kerja maupun penambahan shift produksi",
      "Memotong standar kualitas jahitan sebesar 50% agar tim Produksi mampu mengejar target tanpa pelatihan SDM",
      "Mengalihkan anggaran gaji karyawan untuk membeli iklan televisi baru sementara pabrik belum memiliki bahan baku",
      "Menyerahkan seluruh pengadaan bahan, pelatihan pekerja, dan pinjaman modal kerja hanya kepada tim Pemasaran"
    ],
    "answerIndex": 0,
    "formulaHint": "Empat bidang fungsional manajemen (Keuangan, Produksi, SDM, Pemasaran) saling bergantung sebagai satu sistem terintegrasi.",
    "solution": [
      "Lonjakan pesanan ekspor +80% memerlukan sinergi lintas divisi: Manajemen Keuangan mengamankan kredit modal kerja atau fasilitas L/C untuk pembelian kulit, sementara Manajemen SDM merekrut serta melatih 15 pengrajin baru.",
      "Pada saat bersamaan, Manajemen Produksi mengatur dua shift kerja beserta kendali mutu standar ekspor dan Manajemen Pemasaran mengomunikasikan jadwal pengiriman bertahap kepada pembeli luar negeri."
    ]
  },
  {
    "id": "k10-cur-178",
    "conceptKey": "g10:bab11:efektivitas-vs-efisiensi-dalam-evaluasi-manajemen",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Evaluasi Efektivitas vs Efisiensi Kinerja Manajerial",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Dua cabang pabrik roti diberi target identik memproduksi 5.000 roti berkualitas ekspor dengan anggaran standar Rp25.000.000 (Rp5.000/roti). Cabang Utara menghasilkan 5.050 roti sesuai standar dengan biaya Rp30.300.000 (Rp6.000/roti), sedangkan Cabang Selatan menghasilkan 3.800 roti dengan biaya Rp17.100.000 (Rp4.500/roti). Evaluasi kinerja efektivitas dan efisiensi kedua cabang tersebut adalah...",
    "options": [
      "Efisiensi hanya diukur dari jumlah output tercapai, sedangkan efektivitas hanya diukur dari penghematan biaya bahan",
      "Cabang Utara efektif (mencapai target 5.050 ≥ 5.000) tetapi tidak efisien (biaya/roti melebihi standar Rp5.000), sedangkan Cabang Selatan efisien (biaya/roti Rp4.500 hemat) tetapi tidak efektif (gagal mencapai target 5.000 roti)",
      "Cabang Utara sekaligus efektif dan efisien karena menghasilkan roti paling banyak tanpa melihat biaya",
      "Cabang Selatan sekaligus efektif dan efisien karena pengeluaran totalnya paling rendah di bawah anggaran",
      "Kedua cabang sama-sama tidak efektif dan tidak efisien sehingga keduanya harus langsung ditutup"
    ],
    "answerIndex": 1,
    "formulaHint": "Efektif = tepat sasaran/tujuan tercapai (\"doing the right things\"); Efisien = hemat rasio input terhadap output (\"doing things right\").",
    "solution": [
      "Cabang Utara menembus target volume (5.050 ≥ 5.000 → efektif), tetapi boros biaya per unit (Rp6.000 > standar Rp5.000 → tidak efisien).",
      "Cabang Selatan hemat biaya per unit (Rp4.500 < Rp5.000 → efisien), tetapi meleset jauh dari target 5.000 roti (3.800 < 5.000 → tidak efektif).",
      "Manajemen ideal mengupayakan keduanya: efektif sekaligus efisien."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Biaya per Roti (Rp) Cabang Utara vs Cabang Selatan",
      "caption": "Standar anggaran: Rp5.000/roti untuk target 5.000 roti.",
      "data": {
        "labels": [
          "Standar Target",
          "Cabang Utara (5.050)",
          "Cabang Selatan (3.800)"
        ],
        "values": [
          5000,
          6000,
          4500
        ],
        "unit": " Rp"
      }
    }
  },
  {
    "id": "k10-cur-179",
    "conceptKey": "g10:bab11:gaya-kepemimpinan-actuating-dan-kpi-controlling",
    "grade": 10,
    "chapter": "Bab 11: Konsep Manajemen",
    "subchapter_code": "10.06.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 11: Penerapan POAC di Organisasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Manajer cabang ritel mendapati tingkat perputaran karyawan (turnover) melonjak 30% dan skor kepuasan pelanggan merosot dalam dua bulan terakhir. Setelah survei internal, ternyata target penjualan tidak pernah dikomunikasikan secara terbuka, tidak ada pelatihan layanan, dan supervisor hanya memarahi staf tanpa memberi umpan balik solusi. Langkah perbaikan fungsi Actuating dan Controlling yang paling tepat adalah...",
    "options": [
      "Mengganti seluruh staf setiap bulan dengan pekerja harian tanpa orientasi kerja",
      "Memusatkan seluruh komunikasi hanya lewat papan pengumuman tertutup tanpa diskusi dua arah",
      "Menerapkan kepemimpinan partisipatif dengan pelatihan berkala dan insentif kinerja transparan (Actuating), disertai indikator layanan (KPI) terukur dan tinjauan mingguan berbasis solusi (Controlling)",
      "Menambah beban denda gaji harian bagi setiap staf yang dikeluhkan pelanggan tanpa memberikan pelatihan",
      "Menghapus seluruh target penjualan dan evaluasi kinerja agar karyawan bebas bekerja tanpa standar apa pun"
    ],
    "answerIndex": 2,
    "formulaHint": "Actuating yang sehat membangun motivasi, komunikasi dua arah, dan bimbingan; Controlling yang konstruktif mengukur KPI secara objektif dan mengoreksi akar masalah.",
    "solution": [
      "Fungsi Actuating bukan sekadar memberi perintah keras, melainkan memotivasi, melatih, dan menyelaraskan tim terhadap tujuan bersama.",
      "Fungsi Controlling melalui KPI terukur dan evaluasi mingguan yang solutif memperbaiki kualitas layanan sekaligus menekan turnover karyawan."
    ]
  },
  {
    "id": "k10-cur-180",
    "conceptKey": "g10:bab12:analisis-larangan-riba-gharar-maysir-transaksi-modern",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Prinsip Muamalah Syariah)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tiga skenario transaksi di masyarakat berikut: (1) Pinjaman uang Rp10 juta dengan syarat pengembalian Rp11,5 juta dalam 3 bulan plus denda bunga berbunga bila terlambat, (2) Jual beli \"kotak misteri\" bernilai Rp500.000 yang isinya sama sekali tidak diketahui pembeli dan berpeluang hanya berisi barang senilai Rp20.000, serta (3) Aplikasi tebak naik-turun harga aset dalam 60 detik di mana pemenang mengambil taruhan pihak yang kalah tanpa ada serah terima aset riil. Pelanggaran prinsip ekonomi syariah pada skenario (1), (2), dan (3) secara berurutan adalah...",
    "options": [
      "(1) Mudharabah, (2) Gharar, (3) Wakalah",
      "(1) Riba, (2) Maysir murni, (3) Akad Salam yang sah",
      "(1) Gharar, (2) Riba, (3) Ijarah",
      "(1) Riba (Nasi'ah), (2) Gharar (ketidakjelasan ekstrem objek), (3) Maysir (perjudian/spekulasi zero-sum)",
      "(1) Maysir, (2) Riba Fadhl, (3) Murabahah"
    ],
    "answerIndex": 3,
    "formulaHint": "Riba = tambahan tidak sah atas pinjaman/penundaan; Gharar = ketidakjelasan objek/harga yang merugikan; Maysir = judi/taruhan spekulatif tanpa aset riil.",
    "solution": [
      "Skenario (1) menetapkan tambahan bunga atas pinjaman dan denda berbunga akibat penundaan waktu → Riba Nasi'ah.",
      "Skenario (2) memperjualbelikan barang tanpa kejelasan jenis, kualitas, dan nilainya → Gharar.",
      "Skenario (3) merupakan taruhan tebak harga jangka detik (binary option) yang bersifat zero-sum game tanpa transaksi aset riil → Maysir."
    ]
  },
  {
    "id": "k10-cur-181",
    "conceptKey": "g10:bab12:peran-ziswaf-wakaf-produktif-pemerataan-ekonomi",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Instrumen Sosial Ekonomi Syariah (ZISWAF & Wakaf Produktif)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah lembaga nazhir mengelola dana wakaf uang (Cash Waqf Linked Sukuk / CWLS) sebesar Rp20 miliar untuk membangun klinik mata dan pusat pelatihan jahit bagi warga prasejahtera, di mana pokok wakaf tetap utuh 100% sementara imbal hasilnya membiayai layanan gratis berkelanjutan. Evaluasi keunggulan strategis instrumen wakaf produktif dalam sistem ekonomi syariah dibandingkan bantuan konsumtif sesaat adalah...",
    "options": [
      "Dana pokok wakaf boleh dihabiskan seluruhnya dalam satu bulan untuk belanja konsumtif pengurus lembaga",
      "Wakaf produktif hanya diperbolehkan untuk sektor properti mewah yang hasilnya dibagikan kepada pemilik modal awal",
      "Zakat dan wakaf menggantikan seluruh fungsi pajak negara sehingga APBN tidak lagi memerlukan penerimaan pajak",
      "Imbal hasil wakaf produktif wajib ditetapkan menggunakan sistem bunga tetap konvensional agar nilainya pasti",
      "Pokok aset wakaf bersifat kekal dan terus menghasilkan manfaat ekonomi-sosial jangka panjang untuk pemberdayaan mustahik, sehingga mempercepat pemerataan kesejahteraan secara berkelanjutan"
    ],
    "answerIndex": 4,
    "formulaHint": "Wakaf produktif menjaga keutuhan pokok aset (mauquf) dan menyalurkan surplus/imbal hasilnya secara berkelanjutan untuk kemaslahatan umat (mauquf 'alaih).",
    "solution": [
      "Berbeda dengan bantuan tunai sekali habis, wakaf produktif melestarikan pokok dana/aset (corpus) sambil memutar manfaat ekonominya di sektor riil syariah.",
      "Hasil pengelolaan (surplus/kupon sukuk) terus membiayai layanan kesehatan dan pelatihan keterampilan sehingga memberdayakan kelompok dhuafa menjadi produktif secara berkelanjutan."
    ]
  },
  {
    "id": "k10-cur-182",
    "conceptKey": "g10:bab12:perhitungan-nisbah-dan-kerugian-akad-mudharabah",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perhitungan Bagi Hasil & Risiko Akad Mudharabah",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Bank Syariah Amanah (shahibul maal) menyalurkan pembiayaan akad Mudharabah 100% modal sebesar Rp200.000.000 kepada Pak Arif (mudharib) untuk usaha katering sehat dengan kesepakatan nisbah bagi hasil 40% Bank : 60% Pak Arif. Pada tahun pertama usaha meraih laba bersih Rp50.000.000. Namun pada tahun kedua terjadi bencana banjir besar di luar kelalaian Pak Arif sehingga usaha rugi Rp30.000.000. Pembagian hasil tahun pertama dan tanggungan kerugian finansial tahun kedua sesuai fikih muamalah adalah...",
    "media": {
      "type": "table",
      "title": "Ringkasan Akad Mudharabah Bank Syariah Amanah & Pak Arif",
      "caption": "Modal 100% dari shahibul maal; keahlian/pengelolaan dari mudharib; nisbah laba 40 : 60.",
      "headers": [
        "Periode",
        "Kinerja Usaha Katering",
        "Penyebab"
      ],
      "rows": [
        [
          "Tahun ke-1",
          "Laba bersih Rp50.000.000",
          "Operasional berjalan optimal"
        ],
        [
          "Tahun ke-2",
          "Rugi bersih Rp30.000.000",
          "Force majeure (banjir, bukan kelalaian)"
        ]
      ]
    },
    "options": [
      "Tahun ke-1: Bank Rp20 juta & Pak Arif Rp30 juta; Tahun ke-2: kerugian modal Rp30 juta ditanggung sepenuhnya oleh Bank (shahibul maal) sedangkan Pak Arif menanggung rugi tenaga/waktu pengelolaan",
      "Tahun ke-1: Bank Rp30 juta & Pak Arif Rp20 juta; Tahun ke-2: Pak Arif wajib mengganti seluruh rugi Rp30 juta dari harta pribadinya",
      "Tahun ke-1: Bank Rp20 juta & Pak Arif Rp30 juta; Tahun ke-2: rugi Rp30 juta dibagi 40:60 (Bank Rp12 juta & Pak Arif Rp18 juta)",
      "Tahun ke-1: Bank menerima bunga tetap 10% (Rp20 juta); Tahun ke-2: Bank tetap menagih bunga tetap Rp20 juta meski usaha merugi",
      "Tahun ke-1: seluruh laba Rp50 juta menjadi milik Bank hingga pokok Rp200 juta lunas seluruhnya"
    ],
    "answerIndex": 0,
    "formulaHint": "Mudharabah: Laba dibagi sesuai nisbah (40:60). Kerugian finansial non-kelalaian 100% ditanggung Shahibul Maal; Mudharib menanggung rugi waktu, tenaga, dan tidak mendapat bagi hasil.",
    "solution": [
      "Tahun ke-1 (Laba Rp50 juta): Bank = 40% × Rp50 juta = Rp20.000.000; Pak Arif = 60% × Rp50 juta = Rp30.000.000.",
      "Tahun ke-2 (Rugi Rp30 juta bukan akibat kelalaian/kecurangan mudharib): sesuai prinsip Mudharabah, kerugian modal finansial Rp30 juta ditanggung 100% oleh pemilik modal (Bank), sementara Pak Arif kehilangan imbalan atas kerja keras dan waktunya."
    ]
  },
  {
    "id": "k10-cur-183",
    "conceptKey": "g10:bab12:perhitungan-laba-dan-rugi-akad-musyarakah-proporsional",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Perhitungan Akad Musyarakah",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Untuk membangun proyek perumahan ramah lingkungan senilai Rp1.000.000.000, Bank Syariah berkontribusi modal Rp600.000.000 (60%) dan PT Karya Hijau berkontribusi Rp400.000.000 (40%) dengan akad Musyarakah. Kedua pihak menyepakati nisbah pembagian keuntungan 50% : 50% karena PT Karya Hijau menjadi pengelola aktif proyek. Apabila proyek mencatat laba Rp200.000.000 atau sebaliknya mengalami kerugian non-kelalaian Rp100.000.000, perhitungan yang sah menurut Fatwa DSN-MUI tentang Musyarakah adalah...",
    "options": [
      "PT Karya Hijau wajib membayar imbal hasil tetap 12%/tahun kepada Bank baik proyek untung maupun rugi",
      "Jika untung Rp200 juta dibagi sesuai nisbah kesepakatan (masing-masing Rp100 juta); jika rugi Rp100 juta wajib ditanggung sesuai porsi modal (Bank Rp60 juta dan PT Karya Hijau Rp40 juta)",
      "Baik untung maupun rugi sama-sama wajib dibagi 50% : 50% tanpa melihat proporsi penyertaan modal",
      "Jika untung dibagi 60 : 40 sesuai porsi modal, sedangkan jika rugi 100% dibebankan kepada PT Karya Hijau",
      "Jika rugi Rp100 juta ditanggung seluruhnya oleh Bank Syariah seperti pada akad Mudharabah murni"
    ],
    "answerIndex": 1,
    "formulaHint": "Musyarakah (Fatwa DSN-MUI): Keuntungan dibagi sesuai nisbah yang disepakati di awal (boleh berbeda dari porsi modal); Kerugian WAJIB ditanggung proporsional sesuai porsi modal masing-masing (60:40).",
    "solution": [
      "Pada Musyarakah, laba dibagi menurut nisbah kesepakatan: 50% × Rp200 juta = Rp100 juta untuk Bank dan Rp100 juta untuk PT Karya Hijau.",
      "Namun apabila terjadi kerugian (bukan karena kelalaian), syariah menetapkan kerugian wajib dibagi tepat sesuai rasio modal: Bank 60% × Rp100 juta = Rp60 juta, PT Karya Hijau 40% × Rp100 juta = Rp40 juta."
    ]
  },
  {
    "id": "k10-cur-184",
    "conceptKey": "g10:bab12:evaluasi-kelalaian-mudharib-dan-mitigasi-moral-hazard",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Mitigasi Moral Hazard pada Pembiayaan Bagi Hasil",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam praktik pembiayaan Mudharabah, salah satu tantangan utama perbankan syariah adalah risiko informasi asimetris (moral hazard), misalnya pengelola usaha memalsukan laporan omzet atau menyalahgunakan dana modal di luar kesepakatan akad. Apabila audit membuktikan kerugian Rp40 juta terjadi akibat mudharib menyalahgunakan dana modal untuk spekulasi pribadi yang dilarang akad, konsekuensi syariah dan langkah mitigasi bank yang tepat adalah...",
    "options": [
      "Bank dapat mengenakan denda berlipat ganda setiap hari sebagai tambahan keuntungan bersih bagi pemegang saham bank",
      "Bank tetap wajib menanggung seluruh kerugian Rp40 juta meskipun terbukti terjadi penyalahgunaan akad oleh mudharib",
      "Tanggung jawab ganti rugi Rp40 juta beralih kepada mudharib (karena melanggar syarat akad/ta'addi), dan bank dapat meminta agunan khusus sebagai jaminan atas risiko kelalaian/kecurangan serta menerapkan pelaporan kas digital transparan",
      "Bank syariah harus beralih sepenuhnya menjadi sistem bunga berbunga agar tidak perlu mengaudit laporan usaha nasabah",
      "Seluruh akad bagi hasil dinyatakan batal secara permanen di Indonesia dan diganti dengan pinjaman tanpa catatan"
    ],
    "answerIndex": 2,
    "formulaHint": "Pengecualian risiko Mudharabah: jika kerugian timbul karena kelalaian (taqshir), pelanggaran syarat (ta'addi), atau kecurangan mudharib, maka mudharib wajib bertanggung jawab mengganti kerugian.",
    "solution": [
      "Meskipun kerugian normal ditanggung shahibul maal, fikih muamalah dan Fatwa DSN-MUI menegaskan bahwa kerugian akibat kelalaian/kecurangan (ta'addi/taqshir) menjadi tanggung jawab mudharib.",
      "Oleh sebab itu bank syariah boleh meminta jaminan (hanya dieksekusi bila terbukti wanprestasi/kecurangan) dan menerapkan pembukuan transparan."
    ]
  },
  {
    "id": "k10-cur-185",
    "conceptKey": "g10:bab12:hitung-cicilan-murabahah-vs-suku-bunga-mengambang",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Akad Jual Beli Murabahah)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bu Nisa membeli sebuah rumah subsidi seharga perolehan Rp240.000.000 melalui KPR Syariah akad Murabahah. Ia membayar uang muka Rp40.000.000 sehingga porsi pembiayaan bank Rp200.000.000, lalu bank dan Bu Nisa menyepakati margin keuntungan jual-beli total Rp100.000.000 untuk tenor 10 tahun (120 bulan). Berapakah angsuran bulanan Bu Nisa dan apa keunggulan kepastian akad Murabahah saat suku bunga acuan pasar melonjak di tahun ke-5?",
    "options": [
      "Angsuran Rp2.833.333/bulan karena uang muka Rp40.000.000 tetap dihitung sebagai pokok utang kepada bank",
      "Angsuran Rp2.500.000/bulan namun bank berhak menaikkan margin sepihak bila inflasi melebihi 5%",
      "Angsuran Rp2.000.000/bulan karena margin keuntungan hanya dibayar pada bulan terakhir pelunasan",
      "Angsuran Rp2.500.000/bulan dan nilainya tetap pasti hingga lunas meski suku bunga pasar naik, karena harga jual Rp300.000.000 sudah dikunci sah sejak akad jual-beli",
      "Angsuran Rp1.666.667/bulan dan otomatis melonjak mengikuti kenaikan suku bunga BI pada tahun ke-5"
    ],
    "answerIndex": 3,
    "formulaHint": "Harga Jual Murabahah (sisa dibiayai) = Pokok Pembiayaan + Margin Disepakati = Rp200 jt + Rp100 jt = Rp300 jt. Angsuran/bulan = Rp300 jt ÷ 120 bulan (tetap/fixed).",
    "solution": [
      "Pokok pembiayaan bank = Harga rumah Rp240.000.000 − Uang muka Rp40.000.000 = Rp200.000.000.",
      "Total kewajiban jual-beli Murabahah = Rp200.000.000 + Margin Rp100.000.000 = Rp300.000.000.",
      "Angsuran tetap per bulan = Rp300.000.000 ÷ 120 bulan = Rp2.500.000/bulan. Karena akadnya jual-beli dengan harga terkunci di awal, angsuran tidak berubah meski suku bunga pasar berfluktuasi."
    ]
  },
  {
    "id": "k10-cur-186",
    "conceptKey": "g10:bab12:pemilihan-akad-salam-istishna-wadiah-imbt-kasus",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Pemetaan Akad Syariah)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memaparkan empat kebutuhan pembiayaan dan simpanan nasabah di Lembaga Keuangan Syariah. Pemetaan akad syariah yang paling tepat untuk kebutuhan N1, N2, N3, dan N4 secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Pemetaan Kebutuhan Nasabah pada Produk Keuangan Syariah",
      "caption": "Pilih akad yang sesuai karakteristik objek, waktu serah, dan skema pembayaran.",
      "headers": [
        "Kode",
        "Kebutuhan Nasabah"
      ],
      "rows": [
        [
          "N1",
          "Petani butuh modal tunai penuh di awal untuk menjual 10 ton gabah yang diserahkan saat panen 4 bulan lagi"
        ],
        [
          "N2",
          "Pengembang memesan konstruksi gedung sekolah khusus sesuai cetak biru dengan pembayaran bertahap per progres"
        ],
        [
          "N3",
          "Klinik menyewa alat CT-Scan selama 5 tahun disertai janji pengalihan kepemilikan di akhir masa sewa"
        ],
        [
          "N4",
          "Pelajar membuka rekening titipan aman bebas biaya admin dan dana dapat ditarik sewaktu-waktu tanpa janji bagi hasil tetap"
        ]
      ]
    },
    "options": [
      "N1 = Istishna', N2 = Salam, N3 = Wadiah, N4 = Mudharabah Muqayyadah",
      "N1 = Murabahah, N2 = IMBT, N3 = Qardh, N4 = Musyarakah",
      "N1 = Wadiah, N2 = Musyarakah, N3 = Salam, N4 = Istishna'",
      "N1 = Salam, N2 = Murabahah tunai, N3 = Wakalah, N4 = Rahn",
      "N1 = Salam, N2 = Istishna', N3 = Ijarah Muntahiya Bittamlik (IMBT), N4 = Wadiah Yad Dhamanah"
    ],
    "answerIndex": 4,
    "formulaHint": "Salam = pesan barang (pertanian) bayar tunai di muka; Istishna' = pesan bangun/manufaktur bayar bertahap; IMBT = sewa berujung kepemilikan; Wadiah = titipan.",
    "solution": [
      "N1 (pesanan hasil panen dengan pembayaran lunas di muka dan penyerahan tangguh) → Akad Salam.",
      "N2 (pemesanan manufaktur/konstruksi sesuai spesifikasi dengan pembayaran termin/bertahap) → Akad Istishna'.",
      "N3 (sewa manfaat aset disertai opsi pengalihan hak milik di akhir periode) → Ijarah Muntahiya Bittamlik (IMBT).",
      "N4 (titipan dana fleksibel tanpa janji imbal hasil tetap; bank boleh memberi bonus sukarela) → Wadiah Yad Dhamanah."
    ]
  },
  {
    "id": "k10-cur-187",
    "conceptKey": "g10:bab7:iknb-klasifikasi-empat-lembaga-non-bank",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Industri Keuangan Non-Bank)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Seorang pemilik bengkel ingin memperoleh dana tunai cepat selama 60 hari dengan menjaminkan perhiasan emas batangan tanpa menjualnya, sekaligus menyiapkan program tabungan hari tua jangka panjang untuk para montirnya. Dua jenis Industri Keuangan Non-Bank (IKNB) yang paling sesuai untuk kedua kebutuhan tersebut secara berurutan adalah...",
    "options": [
      "Perusahaan Pegadaian dan Lembaga Dana Pensiun",
      "Perusahaan Anjak Piutang dan Bursa Efek Indonesia",
      "Perusahaan Asuransi Kerugian dan Bank Perekonomian Rakyat",
      "Perusahaan Modal Ventura dan Lembaga Penjamin Simpanan",
      "Perusahaan Pembiayaan Konsumen dan Otoritas Jasa Keuangan"
    ],
    "answerIndex": 0,
    "formulaHint": "Pegadaian = pinjaman cepat dengan agunan barang bergerak (gadai); Dana Pensiun = pengelolaan iuran jangka panjang untuk manfaat hari tua.",
    "solution": [
      "Kebutuhan dana cepat dengan jaminan barang berharga (emas) tanpa melepas kepemilikan dilayani oleh Perusahaan Pegadaian melalui mekanisme hukum gadai.",
      "Kebutuhan persiapan penghasilan hari tua bagi pekerja dilayani oleh Lembaga Dana Pensiun (DPLK atau DPPK) yang menghimpun dan menginvestasikan iuran jangka panjang.",
      "Oleh karena itu, pasangan IKNB yang tepat adalah Perusahaan Pegadaian dan Lembaga Dana Pensiun."
    ]
  },
  {
    "id": "k10-cur-188",
    "conceptKey": "g10:bab7:iknb-hitung-klaim-asuransi-pro-rata-underinsurance",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Klaim Asuransi Pro Rata (Underinsurance)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah gudang distribusi bernilai pasar Rp500.000.000 diasuransikan terhadap risiko kebakaran dengan nilai pertanggungan hanya Rp300.000.000 (underinsurance). Akibat korsleting listrik, sebagian bangunan terbakar dan menimbulkan kerugian aktual terverifikasi sebesar Rp150.000.000. Berdasarkan klausul pro rata (average clause) dalam asuransi kerugian, berapakah ganti rugi maksimum yang dibayarkan perusahaan asuransi?",
    "media": {
      "type": "table",
      "title": "Data Polis Asuransi Kebakaran Gudang Distribusi",
      "caption": "Klaim underinsurance dihitung proporsional terhadap rasio pertanggungan.",
      "headers": [
        "Komponen Polis",
        "Nominal (Rp)"
      ],
      "rows": [
        [
          "Nilai Pasar Sebenarnya",
          "Rp500.000.000"
        ],
        [
          "Nilai Pertanggungan Polis",
          "Rp300.000.000"
        ],
        [
          "Kerugian Aktual Kebakaran",
          "Rp150.000.000"
        ]
      ]
    },
    "options": [
      "Rp150.000.000 karena kerugian masih berada di bawah batas nilai pertanggungan Rp300.000.000",
      "Rp90.000.000 karena penggantian dihitung proporsional (Rp300 juta / Rp500 juta) x Rp150 juta",
      "Rp60.000.000 karena pemegang polis menanggung 60% dari total nilai kerugian kebakaran",
      "Rp120.000.000 setelah dipotong risiko sendiri tetap sebesar 20% dari kerugian aktual",
      "Rp300.000.000 karena perusahaan asuransi wajib melunasi seluruh plafon polis saat terjadi kebakaran"
    ],
    "answerIndex": 1,
    "formulaHint": "Klaim Pro Rata = (Nilai Pertanggungan / Nilai Pasar Aset) x Kerugian Aktual.",
    "solution": [
      "Rasio pertanggungan terhadap nilai aset sesungguhnya = Rp300.000.000 / Rp500.000.000 = 0,60 (60%).",
      "Sesuai prinsip indemnitas dan klausul pro rata, klaim yang dibayar = 60% x Rp150.000.000 = Rp90.000.000.",
      "Sisa kerugian Rp60.000.000 menjadi tanggungan pemilik gudang sendiri (self-insured) karena aset diasuransikan di bawah nilai sebenarnya."
    ]
  },
  {
    "id": "k10-cur-189",
    "conceptKey": "g10:bab7:iknb-hitung-pinjaman-dan-sewa-modal-pegadaian",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Perhitungan Gadai & Sewa Modal)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Bu Nita menggadaikan perhiasan emas dengan nilai taksiran resmi Rp24.000.000 di perusahaan pegadaian. Plafon uang pinjaman yang dicairkan adalah 85% dari nilai taksiran dengan tarif sewa modal 1,1% per 15 hari. Jika Bu Nita melunasi seluruh pinjamannya tepat pada hari ke-60, berapakah uang pinjaman yang diterima di awal dan total uang yang harus dibayarkan saat menebus emas?",
    "options": [
      "Pinjaman Rp20.400.000 dan total tebusan Rp20.624.400",
      "Pinjaman Rp24.000.000 dan total tebusan Rp25.056.000",
      "Pinjaman Rp20.400.000 dan total tebusan Rp21.297.600",
      "Pinjaman Rp19.200.000 dan total tebusan Rp20.044.800",
      "Pinjaman Rp20.400.000 dan total tebusan Rp21.746.400"
    ],
    "answerIndex": 2,
    "formulaHint": "Uang Pinjaman = % Plafon x Nilai Taksiran; Sewa Modal = Pinjaman x Tarif per 15 hari x (Hari / 15).",
    "solution": [
      "Hitung uang pinjaman awal: 85% x Rp24.000.000 = Rp20.400.000.",
      "Lama pinjaman 60 hari = 60 / 15 = 4 periode sewa modal (total tarif = 4 x 1,1% = 4,4%).",
      "Biaya sewa modal = 4,4% x Rp20.400.000 = Rp897.600, sehingga total tebusan = Rp20.400.000 + Rp897.600 = Rp21.297.600."
    ]
  },
  {
    "id": "k10-cur-190",
    "conceptKey": "g10:bab7:iknb-hitung-cicilan-leasing-mesin-produksi",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Pembiayaan Sewa Guna Usaha (Leasing)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Usaha konveksi membeli mesin bordir komputer seharga Rp120.000.000 melalui perusahaan leasing (finance lease). Usaha tersebut membayar uang muka 20%, sedangkan sisanya dibiayai selama 2 tahun (24 bulan) dengan bunga flat 10% per tahun. Berapakah besar angsuran tetap yang wajib dibayar konveksi setiap bulan?",
    "options": [
      "Rp4.000.000 per bulan",
      "Rp4.400.000 per bulan",
      "Rp5.000.000 per bulan",
      "Rp4.800.000 per bulan",
      "Rp5.600.000 per bulan"
    ],
    "answerIndex": 3,
    "formulaHint": "Pokok Pembiayaan = Harga - Uang Muka; Total Bunga Flat = Pokok x %Bunga/tahun x Tahun; Cicilan/bulan = (Pokok + Total Bunga) / Jumlah Bulan.",
    "solution": [
      "Uang muka (DP) = 20% x Rp120.000.000 = Rp24.000.000, sehingga pokok pembiayaan = Rp120.000.000 - Rp24.000.000 = Rp96.000.000.",
      "Total bunga flat 2 tahun = Rp96.000.000 x 10% x 2 = Rp19.200.000.",
      "Total kewajiban cicilan = Rp96.000.000 + Rp19.200.000 = Rp115.200.000; angsuran bulanan = Rp115.200.000 / 24 = Rp4.800.000 per bulan."
    ]
  },
  {
    "id": "k10-cur-191",
    "conceptKey": "g10:bab7:iknb-evaluasi-prinsip-utmost-good-faith-asuransi",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Edukasi OJK - Prinsip Dasar Perasuransian Indonesia",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Saat mengisi formulir pengajuan polis asuransi kesehatan, calon tertanggung sengaja menyembunyikan riwayat penyakit jantung bawaan yang telah didiagnosis dua tahun sebelumnya agar premi bulanannya murah. Enam bulan kemudian ia mengajukan klaim operasi jantung dan perusahaan asuransi menolak klaim tersebut. Penolakan itu dibenarkan secara hukum asuransi karena tertanggung melanggar prinsip...",
    "options": [
      "Subrogasi, yaitu larangan menuntut pihak ketiga setelah klaim dibayar oleh penanggung",
      "Kontribusi, yaitu pembagian pembayaran klaim antar beberapa perusahaan asuransi sekaligus",
      "Kausa Proksima, yaitu kewajiban memastikan risiko terjadi akibat bencana alam langsung",
      "Insurable Interest, yaitu kewajiban membuktikan adanya hubungan keluarga sedarah dengan penerima manfaat",
      "Utmost Good Faith (itikad sangat baik), yaitu kewajiban mengungkapkan seluruh fakta material secara jujur sejak awal perjanjian"
    ],
    "answerIndex": 4,
    "formulaHint": "Utmost Good Faith (uberrimae fidei) mewajibkan kedua pihak transparan atas fakta material; penyembunyian fakta (non-disclosure) dapat membatalkan klaim.",
    "solution": [
      "Riwayat penyakit kronis merupakan fakta material yang menentukan penilaian risiko (underwriting) dan besaran premi asuransi kesehatan.",
      "Menyembunyikan informasi tersebut melanggar prinsip Utmost Good Faith (itikad sangat baik), sehingga perusahaan asuransi berhak menolak klaim bahkan membatalkan polis."
    ]
  },
  {
    "id": "k10-cur-192",
    "conceptKey": "g10:bab12:syariah-klasifikasi-riba-gharar-maysir-kasus",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Transaksi Terlarang Syariah)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan tiga praktik transaksi berikut: (1) Pinjaman uang Rp10.000.000 yang mewajibkan pengembalian Rp11.500.000 beserta denda berlipat bila telat, (2) Jual-beli hasil tangkapan ikan di dalam jaring yang belum diangkat ke perahu tanpa kepastian jumlah maupun jenisnya, dan (3) Undian berbayar yang pemenangnya mendapat hadiah dari kekalahan uang peserta lain. Klasifikasi larangan ekonomi syariah untuk (1), (2), dan (3) secara berurutan adalah...",
    "options": [
      "Riba, Gharar, dan Maysir",
      "Gharar, Maysir, dan Riba",
      "Maysir, Riba, dan Gharar",
      "Riba, Maysir, dan Tadlis",
      "Tadlis, Gharar, dan Ikhtikar"
    ],
    "answerIndex": 0,
    "formulaHint": "Riba = tambahan disyaratkan pada pinjaman/utang; Gharar = ketidakjelasan objek/kuantitas transaksi; Maysir = unsur spekulasi untung-untungan/judi.",
    "solution": [
      "Transaksi (1) menetapkan tambahan pasti atas pokok pinjaman uang tanpa jual-beli aset riil, yang termasuk Riba (riba qardh/nasi'ah).",
      "Transaksi (2) memperjualbelikan barang yang tidak jelas wujud dan takarannya sehingga memicu ketidakpastian tinggi, yang termasuk Gharar.",
      "Transaksi (3) bersifat zero-sum game di mana keuntungan satu pihak berasal dari kerugian peserta lain secara untung-untungan, yang termasuk Maysir."
    ]
  },
  {
    "id": "k10-cur-193",
    "conceptKey": "g10:bab12:syariah-perbedaan-perbankan-syariah-vs-konvensional",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Perbankan Syariah)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut membandingkan mekanisme operasional Bank Syariah dan Bank Konvensional. Perbedaan mendasar yang paling tepat terkait pola hubungan nasabah, struktur pengawasan, dan orientasi penyaluran dana pada Bank Syariah adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Karakteristik Bank Syariah vs Bank Konvensional",
      "caption": "Fokus pada aspek akad, dewan pengawas, dan sektor usaha yang dibiayai.",
      "headers": [
        "Aspek",
        "Bank Syariah",
        "Bank Konvensional"
      ],
      "rows": [
        [
          "Dasar Imbal Hasil",
          "Nisbah bagi hasil / margin jual-beli / ujrah",
          "Suku bunga tetap atau mengambang"
        ],
        [
          "Pengawasan Khusus",
          "OJK + Dewan Pengawas Syariah (DPS)",
          "OJK"
        ],
        [
          "Sektor Pembiayaan",
          "Hanya sektor riil halal",
          "Seluruh sektor legal umum"
        ]
      ]
    },
    "options": [
      "Bank Syariah tidak diawasi oleh OJK karena seluruh pengawasannya telah diambil alih oleh Dewan Pengawas Syariah",
      "Hubungan Bank Syariah dengan nasabah berbentuk kemitraan/jual-beli yang terikat aset riil halal serta diawasi oleh OJK dan Dewan Pengawas Syariah (DPS)",
      "Bank Syariah bebas menyalurkan pembiayaan ke sektor usaha apa pun selama memberikan nisbah bagi hasil tertinggi",
      "Simpanan nasabah di Bank Syariah tidak termasuk objek penjaminan Lembaga Penjamin Simpanan (LPS)",
      "Bank Syariah menjamin tingkat persentase keuntungan tetap atas pokok dana usaha nasabah meski usaha mengalami kerugian murni"
    ],
    "answerIndex": 1,
    "formulaHint": "Bank Syariah menerapkan dual supervision (OJK & DPS), hubungan kemitraan/jual-beli berbasis aset riil halal, dan simpanannya tetap dijamin LPS sesuai syarat 3T.",
    "solution": [
      "Bank Syariah berada di bawah pengawasan ganda: OJK (aspek prudensial/kesehatan bank) dan Dewan Pengawas Syariah (kepatuhan fatwa DSN-MUI).",
      "Setiap pembiayaan wajib terkait transaksi sektor riil halal dan membangun relasi kemitraan, penjual-pembeli, atau penyewa-pemberi sewa, bukan sekadar kreditur-debitur berbasis bunga."
    ]
  },
  {
    "id": "k10-cur-194",
    "conceptKey": "g10:bab12:syariah-peran-ziswaf-distribusi-pendapatan",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Analisis Instrumen Sosial Keuangan Syariah (ZISWAF)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam arsitektur keuangan syariah, instrumen zakat produktif dan wakaf uang (Cash Waqf Linked Sukuk / CWLS) dimanfaatkan untuk membangun klinik gratis serta modal kerja petani kecil. Dampak makroekonomi jangka panjang dari pengelolaan ZISWAF produktif tersebut terhadap struktur perekonomian adalah...",
    "options": [
      "Menghilangkan peran pajak negara sehingga pemerintah tidak lagi perlu menyusun APBN",
      "Meningkatkan ketimpangan pendapatan karena hanya pemilik modal besar yang menerima dana zakat",
      "Mempercepat pemerataan distribusi pendapatan dan mengubah mustahik (penerima zakat) menjadi muzakki mandiri sambil menjaga pokok aset wakaf tetap utuh produktif",
      "Menyebabkan inflasi tinggi karena dana wakaf wajib dibelanjakan habis untuk konsumsi sesaat dalam satu hari",
      "Mengurangi partisipasi sektor riil karena modal usaha petani tidak boleh digunakan untuk kegiatan produksi pertanian"
    ],
    "answerIndex": 2,
    "formulaHint": "Zakat produktif memberdayakan mustahik agar mandiri secara ekonomi; wakaf produktif menjaga nilai pokok aset tetap abadi dan menyalurkan imbal hasilnya bagi kemaslahatan sosial.",
    "solution": [
      "Zakat produktif tidak berhenti pada bantuan konsumtif, melainkan memberi modal dan pendampingan agar mustahik bertransformasi menjadi pelaku usaha mandiri (muzakki).",
      "Sementara itu, pokok wakaf uang/CWLS dijaga kelestariannya dan diinvestasikan pada instrumen syariah aman, lalu imbal hasilnya membiayai fasilitas sosial berkelanjutan seperti klinik atau pendidikan."
    ]
  },
  {
    "id": "k10-cur-195",
    "conceptKey": "g10:bab12:syariah-evaluasi-ikhtikar-penimbunan-pasar",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi Syariah BI - Etika Mekanisme Pasar Islami",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Menjelang puncak musim kemarau, seorang distributor besar memborong 70% stok beras lokal lalu sengaja menahannya di gudang selama dua bulan agar terjadi kelangkaan buatan dan harga melonjak dua kali lipat sebelum ia melepasnya kembali ke pasar. Dalam prinsip etika pasar ekonomi syariah, praktik tersebut dilarang keras karena termasuk...",
    "options": [
      "Qardhul Hasan, yaitu pemberian pinjaman sosial tanpa tambahan imbalan apa pun",
      "Ta'awun, yaitu kerja sama menjaga cadangan logistik pangan untuk dibagikan gratis saat bencana",
      "Mudharabah, yaitu kemitraan usaha antara pemilik modal gudang dan petani penggarap",
      "Ikhtikar, yaitu penimbunan kebutuhan pokok untuk menciptakan kelangkaan buatan dan meraih keuntungan eksploitatif yang merugikan masyarakat luas",
      "Bai' al-Wafa, yaitu jual-beli bersyarat yang dilakukan dengan harga pokok lebih rendah dari harga pasar"
    ],
    "answerIndex": 3,
    "formulaHint": "Ikhtikar = penimbunan barang kebutuhan pokok saat masyarakat membutuhkan dengan niat menaikkan harga secara tidak wajar (distorsi penawaran).",
    "solution": [
      "Ekonomi syariah menghormati mekanisme harga pasar yang adil (tas'ir alami berdasarkan permintaan dan penawaran riil), tetapi melarang distorsi pasokan buatan.",
      "Menahan barang kebutuhan pokok di saat kelangkaan demi melambungkan harga disebut Ikhtikar dan dilarang karena menzalimi daya beli masyarakat luas."
    ]
  },
  {
    "id": "k10-cur-196",
    "conceptKey": "g10:bab12:syariah-perbedaan-mudharabah-vs-musyarakah-modal",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Akad Mudharabah & Musyarakah)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dua pengusaha kuliner mengajukan pembiayaan ke Bank Syariah. Pengusaha Rina memiliki resep dan keahlian manajemen penuh namun tidak menyetor modal uang sama sekali (100% modal dari bank), sedangkan Pengusaha Dani menyetor 40% modal sendiri dan bank menyetor 60% untuk mengelola cabang restoran bersama. Pasangan akad bagi hasil yang paling tepat bagi Rina dan Dani secara berurutan adalah...",
    "options": [
      "Rina = Musyarakah; Dani = Mudharabah",
      "Rina = Murabahah; Dani = Ijarah",
      "Rina = Salam; Dani = Istishna'",
      "Rina = Wadiah; Dani = Qardh",
      "Rina = Mudharabah; Dani = Musyarakah"
    ],
    "answerIndex": 4,
    "formulaHint": "Mudharabah = 100% modal dari shahibul maal (bank), 100% pengelolaan dari mudharib; Musyarakah = kedua pihak sama-sama menyetor porsi modal.",
    "solution": [
      "Pada kasus Rina, seluruh modal finansial (100%) berasal dari bank sebagai shahibul maal, sedangkan Rina berkontribusi penuh dalam keahlian/tenaga sebagai mudharib -> Akad Mudharabah.",
      "Pada kasus Dani, kedua pihak bersama-sama menyetor modal (40% dan 60%) untuk menjalankan proyek patungan -> Akad Musyarakah."
    ]
  },
  {
    "id": "k10-cur-197",
    "conceptKey": "g10:bab12:syariah-hitung-bagi-hasil-dan-risiko-mudharabah",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Nisbah & Risiko Kerugian Akad Mudharabah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bank Syariah menyalurkan modal Mudharabah sebesar Rp200.000.000 kepada pengelola usaha katering sehat dengan kesepakatan nisbah bagi hasil 40% untuk bank dan 60% untuk pengelola. Pada tahun pertama usaha meraih laba bersih Rp45.000.000. Berapakah bagian laba bank dan pengelola tahun pertama, serta bagaimana ketentuan pembagian kerugian finansial apabila tahun kedua terjadi rugi murni akibat bencana banjir (bukan kelalaian pengelola)?",
    "options": [
      "Tahun pertama bank menerima Rp18.000.000 dan pengelola Rp27.000.000; jika tahun kedua rugi murni bukan karena kelalaian, kerugian finansial modal ditanggung oleh bank (shahibul maal) sementara pengelola menanggung rugi tenaga dan waktu",
      "Tahun pertama bank menerima Rp27.000.000 dan pengelola Rp18.000.000; jika rugi murni, pengelola wajib mengembalikan 100% modal bank plus denda",
      "Tahun pertama bank menerima Rp18.000.000 dan pengelola Rp27.000.000; jika rugi murni, kerugian modal dibagi 40% bank dan 60% pengelola",
      "Tahun pertama bank menerima Rp20.000.000 tetap dari 10% modal; jika rugi murni, bank tetap menerima Rp20.000.000",
      "Tahun pertama bank menerima Rp22.500.000 dan pengelola Rp22.500.000; kerugian finansial sepenuhnya ditanggung pengelola"
    ],
    "answerIndex": 0,
    "formulaHint": "Laba Mudharabah dibagi sesuai nisbah (40:60). Kerugian finansial non-kelalaian (force majeure) ditanggung 100% oleh pemilik modal (shahibul maal).",
    "solution": [
      "Bagian laba bank = 40% x Rp45.000.000 = Rp18.000.000; bagian laba pengelola = 60% x Rp45.000.000 = Rp27.000.000.",
      "Dalam akad Mudharabah, apabila terjadi kerugian bisnis murni bukan akibat kecurangan atau kelalaian mudharib, kerugian finansial modal ditanggung oleh shahibul maal (bank), sedangkan mudharib kehilangan imbalan atas kerja dan waktunya."
    ]
  },
  {
    "id": "k10-cur-198",
    "conceptKey": "g10:bab12:syariah-hitung-proporsi-rugi-akad-musyarakah",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi Syariah - Pembagian Laba vs Rugi Musyarakah",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam kemitraan Musyarakah proyek peternakan unggas, Mitra A menyetor modal Rp120.000.000 dan Mitra B menyetor modal Rp80.000.000 (total Rp200.000.000). Karena Mitra B aktif mengelola operasional harian, keduanya menyepakati nisbah pembagian laba 50% : 50%. Namun akibat wabah penyakit tak terduga (non-kelalaian), proyek mengalami kerugian bersih Rp30.000.000. Sesuai kaidah fikih muamalah Musyarakah, berapakah porsi kerugian yang ditanggung Mitra A dan Mitra B?",
    "media": {
      "type": "table",
      "title": "Struktur Modal & Kesepakatan Kemitraan Musyarakah",
      "caption": "Laba dibagi sesuai nisbah kesepakatan; kerugian finansial wajib sesuai porsi modal.",
      "headers": [
        "Mitra",
        "Setoran Modal",
        "Porsi Modal",
        "Nisbah Laba"
      ],
      "rows": [
        [
          "Mitra A",
          "Rp120.000.000",
          "60%",
          "50%"
        ],
        [
          "Mitra B (Pengelola)",
          "Rp80.000.000",
          "40%",
          "50%"
        ]
      ]
    },
    "options": [
      "Mitra A menanggung Rp15.000.000 dan Mitra B Rp15.000.000 mengikuti nisbah laba 50:50",
      "Mitra A menanggung Rp18.000.000 (60%) dan Mitra B menanggung Rp12.000.000 (40%) sesuai proporsi penyertaan modal masing-masing",
      "Seluruh kerugian Rp30.000.000 ditanggung Mitra A karena menyetor modal lebih besar",
      "Seluruh kerugian Rp30.000.000 ditanggung Mitra B karena bertugas mengelola operasional harian",
      "Mitra A menanggung Rp12.000.000 dan Mitra B menanggung Rp18.000.000 secara terbalik dari porsi modal"
    ],
    "answerIndex": 1,
    "formulaHint": "Musyarakah: Laba dibagi sesuai nisbah yang disepakati, tetapi Kerugian (non-kelalaian) WAJIB dibagi berdasarkan proporsi setoran modal.",
    "solution": [
      "Hitung porsi setoran modal: Mitra A = Rp120 jt / Rp200 jt = 60%; Mitra B = Rp80 jt / Rp200 jt = 40%.",
      "Sesuai kaidah Musyarakah (al-ghunmu bil ghurmi), meskipun nisbah laba 50:50, pembagian kerugian finansial wajib mengikuti rasio modal.",
      "Tanggungan rugi Mitra A = 60% x Rp30.000.000 = Rp18.000.000; Mitra B = 40% x Rp30.000.000 = Rp12.000.000."
    ]
  },
  {
    "id": "k10-cur-199",
    "conceptKey": "g10:bab12:syariah-bandingkan-revenue-sharing-vs-profit-sharing",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perbandingan Skema Revenue Sharing vs Profit Sharing",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Sebuah usaha konveksi bermitra dengan Bank Syariah dan membukukan pendapatan kotor (omzet) Rp100.000.000 dengan total biaya operasional Rp65.000.000 (laba bersih Rp35.000.000). Jika skema A memakai Revenue Sharing dengan nisbah bank 15% dari omzet, sedangkan skema B memakai Profit Sharing dengan nisbah bank 40% dari laba bersih, perbandingan penerimaan bagi hasil bank antara kedua skema adalah...",
    "options": [
      "Skema A memberi bank Rp14.000.000 dan Skema B memberi Rp15.000.000 (selisih Rp1.000.000 lebih tinggi pada Profit Sharing)",
      "Kedua skema menghasilkan nilai bagi hasil identik sebesar Rp15.000.000 untuk bank",
      "Skema A (Revenue Sharing) memberi bank Rp15.000.000, lebih tinggi Rp1.000.000 dibandingkan Skema B (Profit Sharing) sebesar Rp14.000.000",
      "Skema A memberi bank Rp9.750.000 dan Skema B memberi Rp26.000.000 karena biaya operasional dihitung sebagai pendapatan",
      "Skema A memberi bank Rp35.000.000 dan Skema B memberi Rp14.000.000 (selisih Rp21.000.000)"
    ],
    "answerIndex": 2,
    "formulaHint": "Revenue Sharing = Nisbah x Pendapatan Kotor (Omzet); Profit Sharing = Nisbah x Laba Bersih (Omzet - Biaya Operasional).",
    "solution": [
      "Hitung bagian bank pada Skema A (Revenue Sharing): 15% x Rp100.000.000 = Rp15.000.000.",
      "Hitung laba bersih usaha = Rp100.000.000 - Rp65.000.000 = Rp35.000.000.",
      "Hitung bagian bank pada Skema B (Profit Sharing): 40% x Rp35.000.000 = Rp14.000.000. Jadi Revenue Sharing lebih tinggi Rp1.000.000 dibandingkan Profit Sharing."
    ]
  },
  {
    "id": "k10-cur-200",
    "conceptKey": "g10:bab12:syariah-perbedaan-salam-dan-istishna-pembayaran",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Akad Salam vs Istishna)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Akad Salam dan Akad Istishna' sama-sama digunakan untuk transaksi jual-beli barang pesanan yang belum tersedia saat akad ditandatangani. Perbedaan teknis utama antara keduanya dalam praktik lembaga keuangan syariah terletak pada...",
    "options": [
      "Akad Salam hanya berlaku untuk jasa konstruksi gedung, sedangkan Istishna' khusus untuk komoditas hasil panen pertanian",
      "Akad Salam melarang penetapan spesifikasi mutu barang, sedangkan Istishna' tidak menetapkan harga hingga proyek selesai",
      "Pada Akad Salam harga boleh berubah mengikuti inflasi, sedangkan pada Istishna' harga wajib dibayar 100% di akhir tahun kelima",
      "Pada Akad Salam pembayaran wajib dilunasi tunai di muka (biasanya untuk komoditas pertanian/agribisnis), sedangkan pada Istishna' pembayaran dapat dicicil bertahap sesuai progres pembuatan/manufaktur",
      "Akad Salam menggunakan sistem bunga mengambang, sedangkan Istishna' menggunakan sistem bagi hasil kerugian bersama"
    ],
    "answerIndex": 3,
    "formulaHint": "Salam = pesanan barang komoditas, bayar lunas 100% di awal; Istishna' = pesanan manufaktur/konstruksi, bayar fleksibel (muka, termin progres, atau akhir).",
    "solution": [
      "Dalam Akad Salam, pembeli wajib melunasi seluruh harga pesanan di awal agar petani/produsen memiliki modal kerja, sedangkan barang diserahkan pada waktu jatuh tempo sesuai spesifikasi.",
      "Dalam Akad Istishna', objek berupa barang manufaktur/konstruksi sesuai pesanan khusus dan pembayarannya fleksibel (tunai di awal, bertahap per termin, atau tangguh)."
    ]
  },
  {
    "id": "k10-cur-201",
    "conceptKey": "g10:bab12:syariah-hitung-angsuran-murabahah-bengkel",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Harga Jual & Cicilan Akad Murabahah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bengkel motor mengajukan pembiayaan Murabahah ke Bank Syariah untuk membeli peralatan hidrolik seharga perolehan Rp75.000.000. Bank membelinya secara sah lalu menjualnya kembali kepada pemilik bengkel dengan margin transparan 24% dari harga perolehan. Pemilik bengkel membayar uang muka Rp15.000.000 dan mengangsur sisanya selama 24 bulan. Berapakah harga jual Murabahah dan angsuran tetap per bulannya?",
    "options": [
      "Harga jual Rp90.000.000 dengan angsuran tetap Rp3.125.000/bulan",
      "Harga jual Rp93.000.000 dengan angsuran tetap Rp3.875.000/bulan",
      "Harga jual Rp78.000.000 dengan angsuran tetap Rp3.250.000/bulan",
      "Harga jual Rp89.400.000 dengan angsuran tetap Rp3.100.000/bulan",
      "Harga jual Rp93.000.000 dengan angsuran tetap Rp3.250.000/bulan"
    ],
    "answerIndex": 4,
    "formulaHint": "Harga Jual Murabahah = Harga Perolehan + Margin; Angsuran/bulan = (Harga Jual - Uang Muka) / Tenor Bulan.",
    "solution": [
      "Hitung margin bank yang disepakati di awal: 24% x Rp75.000.000 = Rp18.000.000.",
      "Harga jual Murabahah transparan = Rp75.000.000 + Rp18.000.000 = Rp93.000.000.",
      "Sisa kewajiban setelah uang muka = Rp93.000.000 - Rp15.000.000 = Rp78.000.000; angsuran tetap = Rp78.000.000 / 24 bulan = Rp3.250.000/bulan."
    ]
  },
  {
    "id": "k10-cur-202",
    "conceptKey": "g10:bab12:syariah-hitung-sewa-ijarah-imbt-mobil-operasional",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 12: Akad Ijarah & IMBT)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah koperasi logistik memanfaatkan akad Ijarah Muntahiya Bittamlik (IMBT) dengan Bank Syariah untuk menyewa mobil boks selama 36 bulan dengan uang sewa (ujrah) tetap Rp3.500.000/bulan dan janji hibah kepemilikan di akhir masa sewa. Total pembayaran ujrah selama masa akad serta karakteristik kepindahan hak milik pada IMBT yang benar adalah...",
    "options": [
      "Total ujrah Rp126.000.000; selama masa sewa hak milik aset tetap berada pada bank (mu'jir) dan berpindah kepada koperasi melalui akad hibah terpisah setelah seluruh sewa tuntas",
      "Total ujrah Rp126.000.000; hak milik mobil langsung berpindah ke koperasi sejak bulan pertama sebelum sewa selesai",
      "Total ujrah Rp108.000.000; biaya pemeliharaan kerusakan berat akibat cacat pabrik sepenuhnya menjadi beban penyewa",
      "Total ujrah Rp126.000.000; jika koperasi telat membayar, ujrah otomatis berubah menjadi bunga majemuk tahunan",
      "Total ujrah Rp144.000.000; akad sewa dan akad hibah wajib digabungkan menjadi satu transaksi tunggal yang tidak dapat dipisahkan"
    ],
    "answerIndex": 0,
    "formulaHint": "Total Ujrah = Sewa/bulan x Jumlah Bulan; dalam IMBT, perpindahan hak milik dilakukan melalui akad terpisah (hibah atau jual-beli) setelah masa sewa berakhir.",
    "solution": [
      "Hitung total pembayaran sewa (ujrah): Rp3.500.000 x 36 bulan = Rp126.000.000.",
      "Sesuai Fatwa DSN-MUI tentang IMBT, sepanjang masa sewa aset adalah milik pemberi sewa (bank) dan pengalihan hak milik (hibah) dilaksanakan lewat akad tersendiri setelah masa sewa selesai agar terhindar dari dua akad bertumpuk (shafqatain fi shafqah)."
    ]
  },
  {
    "id": "k10-cur-203",
    "conceptKey": "g10:bab12:syariah-perbedaan-wadiah-yad-amanah-vs-dhamanah",
    "grade": 10,
    "chapter": "Bab 12: Ekonomi Syariah (Prinsip, Karakteristik & Akad)",
    "subchapter_code": "10.07.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Edukasi Perbankan Syariah OJK - Akad Titipan Wadiah",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Mengapa rekening tabungan pelajar di Bank Syariah umumnya memakai akad Wadiah Yad Dhamanah dan bukan Wadiah Yad Amanah, serta bagaimana aturan pemberian bonus kepada nasabah?",
    "options": [
      "Karena Wadiah Yad Dhamanah melarang bank memanfaatkan dana nasabah dan mewajibkan bank membayar bunga tetap 5% per tahun",
      "Karena pada Wadiah Yad Dhamanah bank diizinkan mengelola dana titipan secara produktif dengan jaminan pengembalian utuh kapan saja, serta boleh memberi bonus (athaya) secara sukarela tanpa diperjanjikan di awal",
      "Karena pada Wadiah Yad Amanah bank wajib menjamin imbal hasil lebih tinggi daripada deposito berjangka",
      "Karena Wadiah Yad Dhamanah hanya berlaku untuk penyimpanan kotak emas (safe deposit box) di lemari besi bank",
      "Karena pada Wadiah Yad Dhamanah nasabah menanggung seluruh risiko kerugian investasi bank apabila penyaluran dana bermasalah"
    ],
    "answerIndex": 1,
    "formulaHint": "Wadiah Yad Amanah = murni titipan tak boleh dipakai (contoh: safe deposit box); Wadiah Yad Dhamanah = boleh dikelola bank, wajib utuh saat ditarik, bonus bersifat sukarela.",
    "solution": [
      "Pada Wadiah Yad Amanah, penerima titipan dilarang memanfaatkan barang titipan dan tidak menanggung risiko kehilangan di luar kelalaian (cocok untuk safe deposit box).",
      "Pada Wadiah Yad Dhamanah, bank boleh menyalurkan dana titipan ke sektor produktif dengan garansi dana kembali 100% sewaktu ditarik; bonus boleh diberikan secara sukarela dan tidak boleh disyaratkan di muka agar bebas dari unsur riba."
    ]
  },
  {
    "id": "k10-cur-204",
    "conceptKey": "g10:bab10:koperasi-hitung-shu-jasa-modal-dan-jasa-usaha",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian dalam Perekonomian Indonesia",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Perhitungan SHU Anggota)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Koperasi Konsumen \"Maju Bersama\" memperoleh SHU tahun buku berjalan sebesar Rp120.000.000 dengan alokasi 25% untuk Jasa Modal dan 30% untuk Jasa Usaha. Total simpanan pokok dan wajib seluruh anggota berjumlah Rp300.000.000, sedangkan total penjualan koperasi kepada anggota mencapai Rp600.000.000. Jika Dina memiliki total simpanan Rp9.000.000 dan berbelanja di koperasi sebesar Rp15.000.000 selama setahun, berapakah total SHU yang diterima Dina?",
    "media": {
      "type": "table",
      "title": "Ringkasan Data SHU Koperasi Konsumen \"Maju Bersama\"",
      "caption": "SHU Total = Rp120.000.000 (Jasa Modal 25%, Jasa Usaha 30%).",
      "headers": [
        "Komponen",
        "Total Koperasi",
        "Kontribusi Dina"
      ],
      "rows": [
        [
          "Simpanan Pokok + Wajib",
          "Rp300.000.000",
          "Rp9.000.000"
        ],
        [
          "Volume Belanja Anggota",
          "Rp600.000.000",
          "Rp15.000.000"
        ]
      ]
    },
    "options": [
      "Rp900.000 (hanya dari Jasa Modal)",
      "Rp1.500.000 (Jasa Modal Rp600.000 + Jasa Usaha Rp900.000)",
      "Rp1.800.000 (Jasa Modal Rp900.000 + Jasa Usaha Rp900.000)",
      "Rp2.100.000 (Jasa Modal Rp900.000 + Jasa Usaha Rp1.200.000)",
      "Rp2.400.000 (Jasa Modal Rp1.200.000 + Jasa Usaha Rp1.200.000)"
    ],
    "answerIndex": 2,
    "formulaHint": "SHU Anggota = (Simpanan Anggota / Total Simpanan x Alokasi JM) + (Belanja Anggota / Total Penjualan x Alokasi JU).",
    "solution": [
      "Hitung dana Jasa Modal (25% x Rp120 jt = Rp30.000.000) dan Jasa Usaha (30% x Rp120 jt = Rp36.000.000).",
      "Jasa Modal Dina = (Rp9.000.000 / Rp300.000.000) x Rp30.000.000 = 3% x Rp30.000.000 = Rp900.000.",
      "Jasa Usaha Dina = (Rp15.000.000 / Rp600.000.000) x Rp36.000.000 = 2,5% x Rp36.000.000 = Rp900.000.",
      "Total SHU Dina = Rp900.000 + Rp900.000 = Rp1.800.000."
    ]
  },
  {
    "id": "k10-cur-205",
    "conceptKey": "g10:bab10:koperasi-hitung-shu-simpan-pinjam-jasa-pinjaman",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian dalam Perekonomian Indonesia",
    "subchapter_code": "10.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Perhitungan SHU Koperasi Simpan Pinjam",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Koperasi Simpan Pinjam \"Sejahtera\" mencatat SHU sebesar Rp80.000.000 (alokasi Jasa Simpanan 20% dan Jasa Pinjaman 25%). Diketahui total simpanan pokok dan wajib anggota Rp400.000.000 serta total piutang/pinjaman anggota Rp500.000.000. Apabila Pak Budi memiliki simpanan Rp10.000.000 dan meminjam modal kerja sebesar Rp25.000.000 secara lancar, berapakah total SHU yang diterima Pak Budi?",
    "options": [
      "Rp1.000.000",
      "Rp1.200.000",
      "Rp1.600.000",
      "Rp1.400.000",
      "Rp1.800.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Alokasi Jasa Simpanan = 20% x SHU; Alokasi Jasa Pinjaman = 25% x SHU. Jumlahkan porsi simpanan dan porsi pinjaman anggota.",
    "solution": [
      "Alokasi Jasa Simpanan = 20% x Rp80.000.000 = Rp16.000.000; Alokasi Jasa Pinjaman = 25% x Rp80.000.000 = Rp20.000.000.",
      "Jasa Simpanan Pak Budi = (Rp10 jt / Rp400 jt) x Rp16.000.000 = 2,5% x Rp16.000.000 = Rp400.000.",
      "Jasa Pinjaman Pak Budi = (Rp25 jt / Rp500 jt) x Rp20.000.000 = 5% x Rp20.000.000 = Rp1.000.000.",
      "Total SHU Pak Budi = Rp400.000 + Rp1.000.000 = Rp1.400.000."
    ]
  },
  {
    "id": "k10-cur-206",
    "conceptKey": "g10:bab10:koperasi-hitung-shu-pengecoh-simpanan-sukarela",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian dalam Perekonomian Indonesia",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Analisis Modal Sendiri vs Simpanan Sukarela dalam SHU",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Koperasi sekolah membagikan SHU sebesar Rp60.000.000 dengan porsi Jasa Modal 25%. Total modal sendiri koperasi (gabungan simpanan pokok dan simpanan wajib seluruh anggota) adalah Rp150.000.000. Siti tercatat memiliki simpanan pokok Rp1.000.000, simpanan wajib Rp5.000.000, dan simpanan sukarela Rp4.000.000. Berapakah SHU Jasa Modal yang sah diterima Siti dan mengapa?",
    "options": [
      "Rp1.000.000 karena simpanan sukarela otomatis dijumlahkan dengan simpanan pokok dan wajib",
      "Rp500.000 karena hanya simpanan wajib yang diakui dalam pembagian Jasa Modal koperasi",
      "Rp400.000 karena perhitungan Jasa Modal hanya memakai saldo simpanan sukarela anggota",
      "Rp900.000 karena simpanan sukarela dihitung sebesar 75% dari nilai nominalnya",
      "Rp600.000 karena hanya simpanan pokok dan wajib (Rp6.000.000) yang termasuk modal sendiri koperasi, sedangkan simpanan sukarela tergolong kewajiban/utang koperasi"
    ],
    "answerIndex": 4,
    "formulaHint": "Modal sendiri anggota untuk SHU Jasa Modal = Simpanan Pokok + Simpanan Wajib. Simpanan Sukarela adalah titipan/utang jangka pendek (bukan dasar Jasa Modal).",
    "solution": [
      "Dana Jasa Modal = 25% x Rp60.000.000 = Rp15.000.000.",
      "Simpanan Siti yang diperhitungkan sebagai modal sendiri = Simpanan Pokok Rp1.000.000 + Simpanan Wajib Rp5.000.000 = Rp6.000.000 (simpanan sukarela Rp4.000.000 tidak dihitung karena dapat ditarik sewaktu-waktu dan berstatus kewajiban).",
      "SHU Jasa Modal Siti = (Rp6.000.000 / Rp150.000.000) x Rp15.000.000 = 4% x Rp15.000.000 = Rp600.000."
    ]
  },
  {
    "id": "k10-cur-207",
    "conceptKey": "g10:bab10:koperasi-evaluasi-wewenang-rat-vs-pengurus-pengawas",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian dalam Perekonomian Indonesia",
    "subchapter_code": "10.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 10: Perangkat Organisasi Koperasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pengurus sebuah koperasi produksi berencana mengubah persentase pembagian SHU dalam Anggaran Dasar sekaligus menjual sebagian aset tanah koperasi tanpa meminta persetujuan anggota, dengan alasan transaksi harus cepat. Evaluasi tata kelola yang paling tepat sesuai UU Perkoperasian adalah...",
    "options": [
      "Rencana tersebut melanggar prinsip demokrasi ekonomi koperasi karena perubahan Anggaran Dasar dan kebijakan strategis pembagian SHU merupakan kewenangan mutlak Rapat Anggota (RAT)",
      "Pengurus berhak mengubah Anggaran Dasar secara sepihak selama disetujui oleh manajer toko koperasi",
      "Pengawas dapat mengambil alih langsung operasional penjualan tanah sekaligus menandatangani perubahan Anggaran Dasar tanpa RAT",
      "Anggota dengan simpanan terbesar dapat mengeluarkan keputusan tertulis menggantikan forum Rapat Anggota",
      "Perubahan pembagian SHU sah berlaku otomatis apabila diumumkan di papan pengumuman selama 7 hari"
    ],
    "answerIndex": 0,
    "formulaHint": "Rapat Anggota (RAT) adalah pemegang kekuasaan tertinggi koperasi (1 anggota = 1 suara); Pengurus menjalankan operasional harian, Pengawas melakukan pemeriksaan.",
    "solution": [
      "Berdasarkan UU No. 25 Tahun 1992 tentang Perkoperasian, Rapat Anggota merupakan pemegang kekuasaan tertinggi yang menetapkan Anggaran Dasar, kebijakan umum, rencana kerja, dan pembagian SHU.",
      "Pengurus bertindak sebagai pelaksana mandat RAT dan tidak boleh mengubah AD atau melepas aset strategis tanpa persetujuan Rapat Anggota."
    ]
  },
  {
    "id": "k10-cur-208",
    "conceptKey": "g10:bab10:koperasi-prinsip-one-man-one-vote-vs-pt",
    "grade": 10,
    "chapter": "Bab 10: Perkoperasian dalam Perekonomian Indonesia",
    "subchapter_code": "10.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perbandingan Prinsip Demokrasi Koperasi vs Perseroan Terbatas",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam Rapat Anggota Tahunan (RAT) Koperasi Tani, Pak Arman memiliki total simpanan Rp80.000.000 (20% dari seluruh modal koperasi), sedangkan 39 anggota lainnya masing-masing memiliki simpanan jauh lebih kecil. Ketika pemungutan suara pemilihan ketua pengurus dilakukan, Pak Arman menuntut bobot suaranya dihitung 20% seperti pada RUPS Perseroan Terbatas. Tanggapan yang paling sesuai dengan jati diri koperasi adalah...",
    "options": [
      "Menyetujui tuntutan Pak Arman agar pemilik modal besar bersedia terus menyetor simpanan wajib",
      "Menolak tuntutan tersebut karena koperasi merupakan kumpulan orang yang menganut prinsip satu anggota satu suara (one member, one vote), bukan kumpulan modal seperti PT",
      "Memberikan Pak Arman hak veto khusus namun melarangnya menerima pembagian SHU Jasa Modal",
      "Mengubah status badan hukum koperasi menjadi firma dagang saat rapat berlangsung agar suara sebanding modal",
      "Menghapus hak suara anggota baru yang masa keanggotaannya di bawah dua tahun"
    ],
    "answerIndex": 1,
    "formulaHint": "Koperasi = perkumpulan orang (1 anggota = 1 suara, demokratis); PT = perkumpulan modal (1 saham = 1 suara).",
    "solution": [
      "Salah satu prinsip fundamental koperasi adalah pengelolaan yang demokratis: setiap anggota memiliki hak suara yang sama (satu anggota, satu suara) tanpa memandang besar kecilnya simpanan.",
      "Sebaliknya, kontribusi modal Pak Arman tetap dihargai secara adil melalui porsi SHU Jasa Modal yang proporsional terhadap simpanannya."
    ]
  },
  {
    "id": "k10-cur-209",
    "conceptKey": "g10:bab5:movement-along-vs-shift-permintaan-kopi-gula",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Pergerakan vs Pergeseran Kurva)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Cermati perubahan di pasar minuman teh kemasan botol berikut: (A) Produsen menurunkan harga jual teh botol dari Rp6.000 menjadi Rp4.500 saat promo akhir pekan, dan (B) Pendapatan masyarakat naik serta muncul tren hidup sehat yang membuat minuman teh rendah gula makin digemari. Efek masing-masing kejadian terhadap kurva permintaan teh kemasan adalah...",
    "options": [
      "Kejadian (A) menggeser kurva permintaan ke kanan; Kejadian (B) menyebabkan pergerakan sepanjang kurva ke kiri atas",
      "Kedua kejadian sama-sama menggeser kurva permintaan teh kemasan ke sebelah kanan",
      "Kejadian (A) menyebabkan pergerakan sepanjang kurva permintaan ke kanan bawah (kuantitas diminta naik), sedangkan Kejadian (B) menggeser seluruh kurva permintaan ke kanan",
      "Kejadian (A) menggeser kurva penawaran ke kiri; Kejadian (B) menyebabkan pergerakan sepanjang kurva permintaan ke kanan bawah",
      "Kedua kejadian hanya menyebabkan pergerakan sepanjang kurva permintaan tanpa menggeser kurva"
    ],
    "answerIndex": 2,
    "formulaHint": "Perubahan harga barang itu sendiri = pergerakan sepanjang kurva (movement along); perubahan pendapatan/selera/harga barang terkait = pergeseran kurva (shift).",
    "solution": [
      "Pada kejadian (A), yang berubah adalah harga teh kemasan itu sendiri (turun Rp6.000 -> Rp4.500), sehingga terjadi pergerakan sepanjang kurva permintaan (movement along demand curve) ke kanan bawah.",
      "Pada kejadian (B), faktor yang berubah adalah faktor non-harga (pendapatan dan selera konsumen), sehingga pada setiap tingkat harga konsumen membeli lebih banyak dan kurva permintaan bergeser ke kanan."
    ]
  },
  {
    "id": "k10-cur-210",
    "conceptKey": "g10:bab5:pergeseran-kurva-barang-substitusi-dan-komplementer",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Efek Harga Barang Terkait)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Harga bahan bakar bensin melonjak tajam sebesar 35% akibat gejolak energi dunia. Dampak pergeseran kurva permintaan (ceteris paribus) yang paling tepat terjadi pada pasar mobil berbahan bakar bensin (barang komplementer) dan pasar sepeda motor listrik (barang substitusi) adalah...",
    "media": {
      "type": "table",
      "title": "Dampak Kenaikan Harga Bensin +35% terhadap Pasar Barang Terkait",
      "caption": "Amati hubungan komplementer dan substitusi terhadap kurva permintaan.",
      "headers": [
        "Pasar Terkait",
        "Hubungan dengan Bensin",
        "Arah Kurva Permintaan?"
      ],
      "rows": [
        [
          "Mobil Bensin Konvensional",
          "Komplementer",
          "Dicari"
        ],
        [
          "Sepeda Motor Listrik",
          "Substitusi Penggunaan",
          "Dicari"
        ]
      ]
    },
    "options": [
      "Kurva permintaan mobil bensin bergeser ke kanan; kurva permintaan motor listrik bergeser ke kiri",
      "Kedua kurva permintaan bergeser ke kanan karena masyarakat tetap membutuhkan transportasi",
      "Kedua pasar hanya mengalami pergerakan sepanjang kurva tanpa pergeseran kurva permintaan",
      "Kurva permintaan mobil bensin bergeser ke kiri (turun), sedangkan kurva permintaan sepeda motor listrik bergeser ke kanan (naik)",
      "Kurva penawaran mobil bensin bergeser ke kanan, sedangkan kurva penawaran motor listrik bergeser ke kiri"
    ],
    "answerIndex": 3,
    "formulaHint": "Harga barang X naik -> Permintaan komplementernya turun (geser kiri), Permintaan substitusinya naik (geser kanan).",
    "solution": [
      "Mobil bensin bersifat komplementer dengan bensin: saat bensin jauh lebih mahal, biaya pemakaian mobil bensin meningkat sehingga permintaan mobil bensin turun (kurva D bergeser ke kiri).",
      "Sebaliknya, motor listrik menjadi alternatif hemat (substitusi), sehingga permintaan motor listrik meningkat (kurva D bergeser ke kanan)."
    ]
  },
  {
    "id": "k10-cur-211",
    "conceptKey": "g10:bab5:pergeseran-kurva-penawaran-teknologi-vs-biaya-input",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Identifikasi Faktor Penggeser Kurva Penawaran",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan lima peristiwa pada industri roti lokal berikut: (1) Harga tepung terigu impor naik 25%, (2) Ditemukan oven hemat energi yang memangkas biaya produksi per loyang, (3) Pemerintah memberi subsidi listrik bagi UMKM pangan, (4) Harga jual roti di etalase naik 10%, dan (5) Jumlah produsen roti baru bertambah pesat. Peristiwa yang menggeser kurva penawaran roti ke KANAN ditunjukkan oleh nomor...",
    "options": [
      "(1), (2), dan (3)",
      "(1), (4), dan (5)",
      "(2), (3), dan (4)",
      "(1), (3), dan (5)",
      "(2), (3), dan (5)"
    ],
    "answerIndex": 4,
    "formulaHint": "Penawaran bergeser ke KANAN (naik) akibat inovasi teknologi hemat biaya, subsidi produksi, turunnya harga input, atau bertambahnya jumlah produsen.",
    "solution": [
      "(2) Inovasi teknologi oven hemat energi, (3) subsidi biaya listrik UMKM, dan (5) bertambahnya jumlah produsen semuanya meningkatkan kapasitas/kesediaan memasok -> kurva penawaran bergeser ke kanan.",
      "(1) Kenaikan harga tepung menggeser penawaran ke kiri; (4) kenaikan harga roti itu sendiri hanya menimbulkan pergerakan sepanjang kurva penawaran."
    ]
  },
  {
    "id": "k10-cur-212",
    "conceptKey": "g10:bab5:pergeseran-simultan-permintaan-kanan-penawaran-kiri",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Analisis Pergeseran Simultan Kurva D dan S",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Menjelang hari raya, permintaan buah kurma melonjak tajam (kurva D bergeser ke kanan), namun pada saat bersamaan gangguan pelayaran internasional menaikkan ongkos kirim dan menurunkan pasokan kurma (kurva S bergeser ke kiri). Jika besarnya kedua pergeseran tersebut tidak diketahui secara pasti, kesimpulan yang PASTI benar mengenai titik keseimbangan baru adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Simultan: Permintaan Naik & Penawaran Turun",
      "caption": "Kedua guncangan mendorong harga ke arah yang sama, tetapi kuantitas berlawanan arah.",
      "data": {
        "xLabel": "Kuantitas Kurma (Q)",
        "yLabel": "Harga (P)",
        "shift": "supply_left",
        "eq1Label": "E1",
        "eq2Label": "E2 (P pasti naik)"
      }
    },
    "options": [
      "Harga keseimbangan PASTI naik, sedangkan kuantitas keseimbangan tidak dapat dipastikan (bisa naik, turun, atau tetap bergantung mana pergeseran yang lebih besar)",
      "Kuantitas keseimbangan PASTI naik, sedangkan harga keseimbangan tidak dapat dipastikan arahnya",
      "Harga keseimbangan PASTI turun dan kuantitas keseimbangan PASTI bertambah drastis",
      "Harga keseimbangan maupun kuantitas keseimbangan keduanya PASTI tetap sama seperti sebelum hari raya",
      "Harga keseimbangan tidak berubah, sedangkan kuantitas keseimbangan PASTI turun ke nol"
    ],
    "answerIndex": 0,
    "formulaHint": "D kanan -> (P naik, Q naik); S kiri -> (P naik, Q turun). Efek searah pasti terjadi (P naik), efek berlawanan menjadi ambigu/tidak pasti (Q).",
    "solution": [
      "Pergeseran kurva D ke kanan mendorong P naik dan Q naik.",
      "Pergeseran kurva S ke kiri mendorong P naik dan Q turun.",
      "Karena kedua faktor mendorong harga ke atas, harga keseimbangan PASTI naik; sedangkan perubahan kuantitas (Q) saling meniadakan sehingga arahnya bergantung pada dominasi besar pergeseran D versus S."
    ]
  },
  {
    "id": "k10-cur-213",
    "conceptKey": "g10:bab5:pergeseran-simultan-d-kanan-s-kanan-panen-dan-tren",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Pergeseran Simultan Permintaan & Penawaran ke Kanan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar alpukat mentega terjadi dua peristiwa serentak: kampanye gizi di media sosial meningkatkan minat beli masyarakat (D bergeser ke kanan), sementara adopsi bibit unggul menghasilkan panen raya melimpah dengan pergeseran penawaran (S ke kanan) yang jauh lebih besar dibandingkan pergeseran permintaan. Efek akhir terhadap harga (Pe) dan kuantitas keseimbangan (Qe) alpukat adalah...",
    "options": [
      "Harga keseimbangan naik tajam dan kuantitas keseimbangan turun",
      "Kuantitas keseimbangan PASTI meningkat, sedangkan harga keseimbangan cenderung turun karena lonjakan penawaran lebih dominan daripada kenaikan permintaan",
      "Harga keseimbangan maupun kuantitas keseimbangan sama-sama turun",
      "Kuantitas keseimbangan tetap sama karena permintaan dan penawaran bergerak searah",
      "Harga keseimbangan naik tajam sementara kuantitas keseimbangan tidak berubah"
    ],
    "answerIndex": 1,
    "formulaHint": "D kanan (P naik, Q naik) + S kanan dominan (P turun kuat, Q naik) -> Q pasti naik, P bersih turun.",
    "solution": [
      "Baik kenaikan permintaan maupun kenaikan penawaran sama-sama memperbesar volume transaksi sehingga kuantitas keseimbangan (Qe) PASTI meningkat.",
      "Untuk harga, kenaikan permintaan menekan harga naik namun lonjakan penawaran yang jauh lebih besar menekan harga turun lebih kuat, sehingga hasil bersihnya harga keseimbangan (Pe) turun."
    ]
  },
  {
    "id": "k10-cur-214",
    "conceptKey": "g10:bab5:ekspektasi-harga-masa-depan-penggeser-kurva",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Ekspektasi Harga & Kurva Pasar)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah mengumumkan secara resmi bahwa tarif cukai atas produk kertas kemasan tertentu akan naik signifikan mulai bulan depan. Pada minggu ini (sebelum tarif berlaku), konsumen perusahaan memborong stok lebih awal, sementara sebagian produsen menahan penjualan untuk menunggu harga bulan depan. Pergeseran kurva yang terjadi pada minggu ini adalah...",
    "options": [
      "Kurva permintaan bergeser ke kiri dan kurva penawaran bergeser ke kanan sehingga harga anjlok",
      "Hanya terjadi pergerakan sepanjang kurva permintaan karena harga belum berubah",
      "Kurva permintaan bergeser ke kanan dan kurva penawaran bergeser ke kiri, sehingga harga pasar mulai terdorong naik bahkan sebelum cukai resmi berlaku",
      "Kurva permintaan maupun penawaran tidak berubah hingga tanggal pemberlakuan cukai tiba",
      "Kurva penawaran bergeser ke kanan secara tajam karena produsen ingin menjual habis seluruh stok di harga murah"
    ],
    "answerIndex": 2,
    "formulaHint": "Ekspektasi harga naik bulan depan -> Pembeli beli sekarang (D geser kanan), Penjual tahan stok sekarang (S geser kiri) -> Harga saat ini langsung terdorong naik.",
    "solution": [
      "Ekspektasi harga masa depan merupakan faktor non-harga yang menggeser kurva permintaan sekaligus kurva penawaran pada periode saat ini.",
      "Konsumen mempercepat pembelian (D geser kanan) dan produsen menahan pasokan sementara (S geser kiri), sehingga tercipta tekanan kenaikan harga seketika."
    ]
  },
  {
    "id": "k10-cur-215",
    "conceptKey": "g10:bab5:hitung-floor-price-gabah-surplus-dan-anggaran-bulog",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Analisis Harga Dasar (Floor Price) & Surplus",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pasar gabah kering di suatu daerah memiliki fungsi permintaan Qd = 900 - 0,05P dan fungsi penawaran Qs = -300 + 0,10P (P dalam Rupiah/kg; Q dalam kg). Untuk melindungi pendapatan petani saat panen raya, pemerintah menetapkan harga dasar (floor price) sebesar Rp9.000/kg dan menyerap seluruh kelebihan pasokan melalui Bulog. Berapakah kelebihan penawaran (surplus) yang terjadi dan anggaran pembelian yang dibutuhkan Bulog?",
    "options": [
      "Surplus 100 kg dengan anggaran pembelian Rp800.000",
      "Shortage 150 kg dengan anggaran pembelian Rp1.350.000",
      "Tidak terjadi surplus maupun shortage karena Rp9.000/kg berada di bawah keseimbangan",
      "Surplus 150 kg (Qs = 600 kg vs Qd = 450 kg) dengan anggaran pembelian Bulog Rp1.350.000",
      "Surplus 300 kg dengan anggaran pembelian Bulog Rp2.700.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Cek keseimbangan awal (Qd = Qs). Jika Pfloor > Pe (mengikat), Surplus = Qs(Pfloor) - Qd(Pfloor); Anggaran serapan = Surplus x Pfloor.",
    "solution": [
      "Cari keseimbangan awal: 900 - 0,05P = -300 + 0,10P -> 0,15P = 1.200 -> Pe = Rp8.000/kg, Qe = 500 kg.",
      "Karena Pfloor Rp9.000 > Pe Rp8.000, kebijakan mengikat: Qd = 900 - 0,05(9.000) = 450 kg; Qs = -300 + 0,10(9.000) = 600 kg.",
      "Kelebihan penawaran (surplus) = 600 - 450 = 150 kg. Anggaran pembelian Bulog = 150 kg x Rp9.000 = Rp1.350.000."
    ]
  },
  {
    "id": "k10-cur-216",
    "conceptKey": "g10:bab5:hitung-ceiling-price-het-shortage-dan-pasar-gelap",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Dampak HET / Ceiling Price)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui pasar minyak goreng curah memiliki fungsi Qd = 800 - 0,02P dan Qs = -100 + 0,04P (P dalam Rupiah/liter; Q dalam liter). Pemerintah menetapkan Harga Eceran Tertinggi (HET) sebesar Rp12.500/liter. Berapakah kekurangan pasokan (shortage) yang muncul dan harga maksimum yang bersedia dibayar konsumen di pasar gelap pada tingkat pasokan tersebut?",
    "media": {
      "type": "table",
      "title": "Parameter Pasar Minyak Goreng Curah Saat Kebijakan HET",
      "caption": "Fungsi pasar: Qd = 800 - 0,02P dan Qs = -100 + 0,04P.",
      "headers": [
        "Indikator",
        "Nilai"
      ],
      "rows": [
        [
          "Harga Keseimbangan Pasar Bebas (Pe)",
          "Rp15.000/liter (Qe = 500 liter)"
        ],
        [
          "HET Pemerintah (Ceiling Price)",
          "Rp12.500/liter"
        ]
      ]
    },
    "options": [
      "Surplus 150 liter dengan harga pasar gelap Rp12.500/liter",
      "Shortage 100 liter dengan harga pasar gelap Rp17.500/liter",
      "Shortage 250 liter dengan harga pasar gelap Rp18.000/liter",
      "Shortage 150 liter dengan harga pasar gelap maksimum Rp15.000/liter",
      "Shortage 150 liter (Qd = 550 vs Qs = 400 liter) dengan harga pasar gelap maksimum Rp20.000/liter"
    ],
    "answerIndex": 4,
    "formulaHint": "Pada Phet < Pe: Shortage = Qd(Phet) - Qs(Phet). Harga pasar gelap maksimum diperoleh dengan memasukkan Q = Qs(Phet) ke fungsi permintaan Qd.",
    "solution": [
      "Cek keseimbangan awal: 800 - 0,02P = -100 + 0,04P -> 0,06P = 900 -> Pe = Rp15.000, Qe = 500 liter.",
      "Pada HET Rp12.500: Qd = 800 - 0,02(12.500) = 550 liter; Qs = -100 + 0,04(12.500) = 400 liter -> Shortage = 550 - 400 = 150 liter.",
      "Pada pasokan terbatas Q = 400 liter, kesediaan membayar tertinggi (harga pasar gelap): 400 = 800 - 0,02P -> 0,02P = 400 -> P = Rp20.000/liter."
    ]
  },
  {
    "id": "k10-cur-217",
    "conceptKey": "g10:bab5:analisis-ceiling-price-tidak-mengikat-non-binding",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Evaluasi HET Mengikat vs Tidak Mengikat",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu komoditas telur ayam memiliki fungsi permintaan Pd = 50 - 0,5Q dan fungsi penawaran Ps = 10 + 0,5Q (P dalam ribuan rupiah/kg). Apabila pemerintah menetapkan Harga Eceran Tertinggi (ceiling price) sebesar Rp35.000/kg, dampak riil yang terjadi di pasar adalah...",
    "options": [
      "Kebijakan HET tidak mengikat (non-binding) karena ditetapkan di atas harga keseimbangan Rp30.000/kg, sehingga transaksi tetap berlangsung pada Pe = Rp30.000/kg dan Qe = 40 kg tanpa kelangkaan",
      "Terjadi kelangkaan (shortage) sebesar 10 kg karena penjual dilarang menjual di bawah Rp35.000/kg",
      "Terjadi kelebihan penawaran (surplus) sebesar 20 kg karena harga pasar dipaksa naik ke Rp35.000/kg",
      "Kuantitas transaksi turun dari 40 kg menjadi 30 kg akibat intervensi pemerintah",
      "Pasar langsung runtuh dan muncul antrean panjang di seluruh agen telur"
    ],
    "answerIndex": 0,
    "formulaHint": "Ceiling price hanya mengikat jika Phet < Pe; Floor price hanya mengikat jika Pfloor > Pe.",
    "solution": [
      "Cari keseimbangan pasar bebas: 50 - 0,5Q = 10 + 0,5Q -> Q = 40 kg; Pe = 50 - 0,5(40) = 30 (Rp30.000/kg).",
      "HET Rp35.000/kg adalah batas atas maksimum, sedangkan harga pasar alami Rp30.000/kg sudah berada di bawah batas tersebut.",
      "Maka HET bersifat tidak mengikat (non-binding) dan tidak mengubah harga maupun kuantitas keseimbangan."
    ]
  },
  {
    "id": "k10-cur-218",
    "conceptKey": "g10:bab5:hitung-dwl-deadweight-loss-ceiling-price",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Perhitungan Deadweight Loss Kebijakan HET",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar komoditas pangan dengan Pd = 100 - Q dan Ps = 20 + Q (P dalam ribuan rupiah/kg), keseimbangan awal berada di Pe = Rp60.000 dan Qe = 40 kg. Pemerintah menetapkan HET mengikat pada Rp40.000/kg sehingga produsen hanya memasok 20 kg. Berapakah besarnya kerugian efisiensi pasar (Deadweight Loss / DWL) akibat hilangnya 20 kg transaksi tersebut?",
    "options": [
      "Rp200.000",
      "Rp400.000",
      "Rp800.000",
      "Rp600.000",
      "Rp1.200.000"
    ],
    "answerIndex": 1,
    "formulaHint": "Pada Q = Qs(Phet) = 20, hitung Pd(20) dan Ps(20). DWL = 1/2 x (Pd - Ps) x (Qe - Qs).",
    "solution": [
      "Pada HET Rp40.000 (P = 40), kuantitas yang dipasok Qs = 40 - 20 = 20 kg.",
      "Pada Q = 20 kg, nilai kesediaan bayar konsumen Pd = 100 - 20 = 80 (Rp80.000) dan biaya marjinal produsen Ps = 40 (Rp40.000).",
      "Hitung luas segitiga DWL = 1/2 x (Rp80.000 - Rp40.000) x (40 - 20) = 1/2 x Rp40.000 x 20 = Rp400.000."
    ]
  },
  {
    "id": "k10-cur-219",
    "conceptKey": "g10:bab5:evaluasi-dampak-upah-minimum-sebagai-floor-price",
    "grade": 10,
    "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
    "subchapter_code": "10.02.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 5: Aplikasi Floor Price di Pasar Kerja)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Penetapan Upah Minimum Provinsi (UMP) pada pasar tenaga kerja berketerampilan rendah secara teori ekonomi merupakan contoh penerapan kebijakan harga dasar (floor price). Jika UMP ditetapkan jauh di atas upah keseimbangan pasar kompetitif (ceteris paribus), konsekuensi yang perlu diantisipasi pemerintah adalah...",
    "options": [
      "Terjadi kekurangan pelamar kerja (shortage tenaga kerja) karena pekerja menolak bekerja pada upah lebih tinggi",
      "Perusahaan akan merekrut tenaga kerja jauh lebih banyak daripada titik keseimbangan pasar",
      "Timbul kelebihan penawaran tenaga kerja (surplus pelamar kerja / potensi pengangguran friksional-struktural) karena jumlah pencari kerja bertambah sementara penyerapan perusahaan menurun",
      "Seluruh pekerja otomatis berpindah ke sektor pertanian tradisional tanpa memengaruhi biaya perusahaan",
      "Upah minimum tidak pernah memengaruhi biaya produksi perusahaan padat karya"
    ],
    "answerIndex": 2,
    "formulaHint": "UMP di atas upah keseimbangan = Floor Price mengikat di pasar tenaga kerja -> Qs tenaga kerja (pelamar) > Qd tenaga kerja (lowongan) = surplus tenaga kerja.",
    "solution": [
      "Sama seperti floor price di pasar barang, upah minimum di atas keseimbangan menarik lebih banyak orang melamar kerja (Qs naik), tetapi menaikkan biaya tenaga kerja sehingga perusahaan mengurangi jumlah perekrutan (Qd turun).",
      "Selisih Qs > Qd memunculkan kelebihan penawaran tenaga kerja yang perlu diimbangi pelatihan produktivitas dan dukungan UMKM."
    ]
  },
  {
    "id": "k10-cur-220",
    "conceptKey": "g10:bab3:biaya-hitung-bep-unit-dan-bep-rupiah-roti",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Titik Impas / Break-Even Point)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Usaha bakery rumahan menanggung biaya tetap (FC) Rp18.000.000 per bulan untuk sewa kios dan penyusutan oven. Biaya variabel (VC) pembuatan setiap kotak roti sebesar Rp12.000 dan harga jualnya Rp20.000 per kotak. Berapakah titik impas dalam unit (BEP unit) dan dalam omzet penjualan (BEP rupiah) agar usaha tidak mengalami kerugian?",
    "options": [
      "BEP = 1.500 kotak dan BEP Rupiah = Rp30.000.000",
      "BEP = 900 kotak dan BEP Rupiah = Rp18.000.000",
      "BEP = 2.000 kotak dan BEP Rupiah = Rp40.000.000",
      "BEP = 2.250 kotak dan BEP Rupiah = Rp45.000.000",
      "BEP = 2.500 kotak dan BEP Rupiah = Rp50.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "BEP Unit = FC / (P - AVC); BEP Rupiah = BEP Unit x P.",
    "solution": [
      "Hitung margin kontribusi per kotak: P - AVC = Rp20.000 - Rp12.000 = Rp8.000/kotak.",
      "BEP Unit = Rp18.000.000 / Rp8.000 = 2.250 kotak roti.",
      "BEP Rupiah = 2.250 kotak x Rp20.000 = Rp45.000.000 (pada titik ini TR = TC = Rp45.000.000 dan laba = Rp0)."
    ]
  },
  {
    "id": "k10-cur-221",
    "conceptKey": "g10:bab3:biaya-hitung-volume-penjualan-target-laba-bep",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perencanaan Target Laba dengan Analisis BEP",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Produsen kaus sablon lokal memiliki biaya tetap Rp24.000.000/bulan, biaya variabel Rp35.000/potong, dan harga jual Rp65.000/potong. Jika manajemen menargetkan laba bersih sebesar Rp15.000.000 pada bulan depan, berapakah jumlah minimal kaus yang harus terjual?",
    "options": [
      "800 potong kaus",
      "1.000 potong kaus",
      "1.150 potong kaus",
      "1.500 potong kaus",
      "1.300 potong kaus"
    ],
    "answerIndex": 4,
    "formulaHint": "Q Target Laba = (FC + Target Laba) / (P - AVC).",
    "solution": [
      "Margin kontribusi per potong kaus = Rp65.000 - Rp35.000 = Rp30.000.",
      "Total kontribusi yang dibutuhkan untuk menutup biaya tetap plus laba = Rp24.000.000 + Rp15.000.000 = Rp39.000.000.",
      "Jumlah kaus minimal = Rp39.000.000 / Rp30.000 = 1.300 potong (cek: TR Rp84,5 jt - VC Rp45,5 jt - FC Rp24 jt = Laba Rp15 jt)."
    ]
  },
  {
    "id": "k10-cur-222",
    "conceptKey": "g10:bab3:biaya-hitung-mc-ac-afc-avc-dari-tabel-produksi",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Komponen Biaya Produksi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan biaya produksi jangka pendek sebuah bengkel kerajinan kayu yang memiliki biaya tetap (FC) konstan Rp600.000. Pada tingkat output Q = 4 unit, nilai Biaya Marjinal (MC), Biaya Rata-rata (AC), Biaya Tetap Rata-rata (AFC), dan Biaya Variabel Rata-rata (AVC) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Skedul Biaya Produksi Bengkel Kerajinan Kayu",
      "caption": "Biaya tetap (FC) = Rp600.000 untuk seluruh tingkat output.",
      "headers": [
        "Output (Q)",
        "Biaya Tetap (FC)",
        "Biaya Variabel (VC)",
        "Biaya Total (TC)"
      ],
      "rows": [
        [
          "3 unit",
          "Rp600.000",
          "Rp900.000",
          "Rp1.500.000"
        ],
        [
          "4 unit",
          "Rp600.000",
          "Rp1.200.000",
          "Rp1.800.000"
        ]
      ]
    },
    "options": [
      "MC = Rp300.000; AC = Rp450.000; AFC = Rp150.000; AVC = Rp300.000",
      "MC = Rp450.000; AC = Rp300.000; AFC = Rp150.000; AVC = Rp300.000",
      "MC = Rp300.000; AC = Rp500.000; AFC = Rp200.000; AVC = Rp300.000",
      "MC = Rp600.000; AC = Rp450.000; AFC = Rp150.000; AVC = Rp225.000",
      "MC = Rp300.000; AC = Rp450.000; AFC = Rp300.000; AVC = Rp150.000"
    ],
    "answerIndex": 0,
    "formulaHint": "MC = delta TC / delta Q; AC = TC / Q; AFC = FC / Q; AVC = VC / Q (cek: AFC + AVC = AC).",
    "solution": [
      "MC pada Q = 4: (Rp1.800.000 - Rp1.500.000) / (4 - 3) = Rp300.000.",
      "AC pada Q = 4: Rp1.800.000 / 4 = Rp450.000.",
      "AFC pada Q = 4: Rp600.000 / 4 = Rp150.000; AVC pada Q = 4: Rp1.200.000 / 4 = Rp300.000 (cek: Rp150.000 + Rp300.000 = Rp450.000 = AC)."
    ]
  },
  {
    "id": "k10-cur-223",
    "conceptKey": "g10:bab3:biaya-fungsi-tc-kuadrat-titik-minimum-ac-sama-mc",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Hubungan Kurva MC Memotong AC Minimum",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Suatu pabrik komponen elektronik memiliki fungsi biaya total TC = 800 + 20Q + 2Q² (dalam ribuan rupiah). Pada tingkat output berapakah biaya rata-rata (AC) mencapai titik minimum, dan berapakah besar biaya rata-rata minimum tersebut?",
    "options": [
      "Q = 10 unit dengan AC minimum Rp120.000",
      "Q = 20 unit dengan AC minimum Rp100.000 (tepat saat MC memotong AC di titik terendahnya)",
      "Q = 25 unit dengan AC minimum Rp102.000",
      "Q = 40 unit dengan AC minimum Rp120.000",
      "Q = 20 unit dengan AC minimum Rp80.000"
    ],
    "answerIndex": 1,
    "formulaHint": "AC = TC / Q = 800/Q + 20 + 2Q; MC = 20 + 4Q. Titik AC minimum selalu tercapai ketika AC = MC.",
    "solution": [
      "Susun fungsi AC = TC / Q = 800/Q + 20 + 2Q dan turunan fungsi MC = 20 + 4Q.",
      "Syarat AC minimum (AC = MC): 800/Q + 20 + 2Q = 20 + 4Q -> 800/Q = 2Q -> Q² = 400 -> Q = 20 unit.",
      "Substitusi Q = 20 ke AC: 800/20 + 20 + 2(20) = 40 + 20 + 40 = 100 (Rp100.000/unit). Cek MC(20) = 20 + 80 = 100."
    ]
  },
  {
    "id": "k10-cur-224",
    "conceptKey": "g10:bab3:biaya-keputusan-shut-down-point-harga-vs-avc",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Evaluasi Keputusan Lanjut Produksi vs Tutup Usaha (Shut-Down Point)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah kedai mi memproduksi 500 mangkuk per minggu dengan biaya tetap (FC) Rp4.000.000 dan biaya variabel total (VC) Rp7.500.000 (sehingga AVC = Rp15.000 dan AC = Rp23.000). Akibat persaingan ketat sementara, harga pasar turun menjadi Rp18.000/mangkuk. Keputusan jangka pendek yang paling rasional secara ekonomi bagi pemilik kedai adalah...",
    "options": [
      "Segera menutup kedai sementara karena harga Rp18.000 berada di bawah AC Rp23.000 sehingga menutup usaha meniadakan seluruh kerugian",
      "Menaikkan harga sepihak ke Rp25.000 meski seluruh pelanggan berpindah ke pesaing",
      "Tetap beroperasi sementara karena harga Rp18.000 masih di atas AVC Rp15.000 (menyumbang Rp1.500.000 untuk menutup sebagian biaya tetap, sehingga rugi Rp2.500.000 lebih kecil daripada rugi tutup Rp4.000.000)",
      "Memproduksi nol mangkuk agar biaya tetap Rp4.000.000 otomatis hilang menjadi Rp0",
      "Menambah utang konsumtif tanpa menghitung perbandingan harga terhadap AVC"
    ],
    "answerIndex": 2,
    "formulaHint": "Aturan jangka pendek: jika AVC < P < AC, tetap beroperasi karena rugi operasi lebih kecil daripada rugi tutup (-FC). Tutup hanya bila P < AVC.",
    "solution": [
      "Jika tetap beroperasi: TR = 500 x Rp18.000 = Rp9.000.000; TC = Rp4.000.000 + Rp7.500.000 = Rp11.500.000 -> Rugi = Rp2.500.000.",
      "Jika langsung tutup: TR = Rp0 dan VC = Rp0, tetapi sewa/biaya tetap FC Rp4.000.000 tetap harus dibayar -> Rugi = Rp4.000.000.",
      "Karena P (Rp18.000) > AVC (Rp15.000), tetap beroperasi meminimalkan kerugian jangka pendek sebesar Rp1.500.000."
    ]
  },
  {
    "id": "k10-cur-225",
    "conceptKey": "g10:bab3:biaya-karakteristik-kurva-afc-menurun-asimtotis",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Bentuk Geometri Kurva Biaya)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat volume produksi bertambah terus-menerus dalam jangka pendek, kurva Biaya Tetap Rata-rata (AFC) selalu bergerak turun dari kiri atas ke kanan bawah mendekati sumbu horizontal namun tidak pernah menyentuh nol. Implikasi geometris dari perilaku AFC tersebut terhadap jarak vertikal antara kurva AC dan kurva AVC adalah...",
    "options": [
      "Jarak vertikal antara kurva AC dan AVC semakin melebar seiring bertambahnya output Q",
      "Kurva AC akan memotong dan berada di bawah kurva AVC pada tingkat produksi sangat tinggi",
      "Kurva AC dan kurva AVC selalu sejajar dengan jarak tetap sepanjang seluruh tingkat produksi",
      "Jarak vertikal antara kurva AC dan AVC semakin menyempit (mendekat) seiring meningkatnya Q, karena selisih AC - AVC tepat sama dengan AFC yang terus mengecil",
      "Kurva AFC berbentuk huruf U persis seperti kurva MC dan kurva AVC"
    ],
    "answerIndex": 3,
    "formulaHint": "AC = AVC + AFC -> Selisih vertikal AC - AVC = AFC = FC / Q. Semakin besar Q, AFC makin kecil (mendekati 0).",
    "solution": [
      "Karena FC bernilai tetap, pembagian AFC = FC / Q menghasilkan angka yang terus mengecil saat Q meningkat (spreading overhead), tetapi tidak pernah nol selama FC > 0.",
      "Akibatnya, selisih vertikal AC - AVC (= AFC) terus menyempit dan kurva AC makin mendekati kurva AVC di sisi kanan grafik."
    ]
  },
  {
    "id": "k10-cur-226",
    "conceptKey": "g10:bab3:produsen-hitung-garis-isocost-dan-slope-input",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Garis Anggaran Produksi / Isocost)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu pabrik garmen memiliki anggaran produksi (C) sebesar Rp12.000.000 per minggu untuk menyewa tenaga kerja (L) dengan upah w = Rp600.000/orang dan mesin jahit otomatis (K) dengan biaya sewa r = Rp1.500.000/unit. Jika sumbu horizontal adalah L dan sumbu vertikal adalah K, berapakah titik potong maksimum L, titik potong maksimum K, serta kemiringan absolut (slope) garis isocost tersebut?",
    "options": [
      "Maksimum L = 8 orang, maksimum K = 20 unit, dan slope absolut = 2,5",
      "Maksimum L = 20 orang, maksimum K = 10 unit, dan slope absolut = 0,5",
      "Maksimum L = 15 orang, maksimum K = 8 unit, dan slope absolut = 0,53",
      "Maksimum L = 20 orang, maksimum K = 8 unit, dan slope absolut = 2,5",
      "Maksimum L = 20 orang, maksimum K = 8 unit, dan slope absolut (w/r) = 0,4"
    ],
    "answerIndex": 4,
    "formulaHint": "Persamaan Isocost: C = wL + rK. Maks L = C/w; Maks K = C/r; Slope absolut = w/r (sekaligus = Maks K / Maks L).",
    "solution": [
      "Titik potong sumbu horizontal (saat K = 0): L maks = Rp12.000.000 / Rp600.000 = 20 tenaga kerja.",
      "Titik potong sumbu vertikal (saat L = 0): K maks = Rp12.000.000 / Rp1.500.000 = 8 unit mesin.",
      "Kemiringan absolut garis isocost = w / r = Rp600.000 / Rp1.500.000 = 0,4 (artinya menambah 1 tenaga kerja mengorbankan 0,4 unit sewa mesin)."
    ]
  },
  {
    "id": "k10-cur-227",
    "conceptKey": "g10:bab3:produsen-keseimbangan-least-cost-combination-realokasi",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Kombinasi Input Biaya Minimum (Least-Cost Combination)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada proses produksi keramik diketahui Produk Marjinal Tenaga Kerja (MPL) = 30 unit dengan upah w = Rp150.000, sedangkan Produk Marjinal Mesin (MPK) = 60 unit dengan biaya sewa r = Rp600.000. Berdasarkan syarat keseimbangan produsen (least-cost combination), apakah kombinasi input saat ini sudah efisien dan langkah realokasi apa yang harus diambil?",
    "media": {
      "type": "table",
      "title": "Perbandingan Produktivitas Marjinal per Rupiah Input",
      "caption": "Bandingkan rasio MPL/w terhadap MPK/r untuk mencapai efisiensi biaya.",
      "headers": [
        "Input",
        "Produk Marjinal (MP)",
        "Harga Input",
        "Output per Rp10.000"
      ],
      "rows": [
        [
          "Tenaga Kerja (L)",
          "30 unit",
          "Rp150.000",
          "2 unit"
        ],
        [
          "Mesin (K)",
          "60 unit",
          "Rp600.000",
          "1 unit"
        ]
      ]
    },
    "options": [
      "Belum efisien karena MPL/w (2 unit per Rp10.000) > MPK/r (1 unit per Rp10.000); perusahaan harus menambah penggunaan tenaga kerja (L) dan mengurangi mesin (K) sampai MPL/w = MPK/r",
      "Sudah efisien optimal karena MPK (60 unit) lebih besar dua kali lipat daripada MPL (30 unit)",
      "Belum efisien; perusahaan harus menambah mesin (K) dan mengurangi tenaga kerja (L) karena mesin menghasilkan 60 unit",
      "Sudah efisien optimal karena rasio harga mesin terhadap upah adalah 4 berbanding 1",
      "Belum efisien; perusahaan wajib menghentikan seluruh penggunaan mesin dan tenaga kerja secara bersamaan"
    ],
    "answerIndex": 0,
    "formulaHint": "Keseimbangan produsen (persinggungan isoquant-isocost): MPL / w = MPK / r. Jika MPL / w > MPK / r, setiap rupiah pada L lebih produktif -> tambah L, kurangi K.",
    "solution": [
      "Hitung efisiensi per Rp10.000: tenaga kerja menghasilkan 30 / 15 = 2 unit, sedangkan mesin hanya menghasilkan 60 / 60 = 1 unit.",
      "Karena MPL / w > MPK / r, pengalihan anggaran dari mesin (K) ke tenaga kerja (L) akan menghasilkan output lebih banyak dengan anggaran yang sama.",
      "Realokasi terus dilakukan (MPL perlahan turun, MPK naik) hingga tercapai keseimbangan MPL / w = MPK / r."
    ]
  },
  {
    "id": "k10-cur-228",
    "conceptKey": "g10:bab3:produsen-tabel-law-of-diminishing-returns-tahap-ii",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Law of Diminishing Returns)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menunjukkan Total Produk (TP) lahan pertanian tetap seiring penambahan jumlah pekerja (L). Pada pekerja ke berapakah Hukum Tambahan Hasil yang Semakin Berkurang (Law of Diminishing Returns) mulai berlaku, serta rentang jumlah pekerja manakah yang merupakan Tahap II (daerah produksi rasional)?",
    "media": {
      "type": "table",
      "title": "Hubungan Jumlah Pekerja (L) dan Total Produk (TP)",
      "caption": "Hitung Produk Marjinal (MP = delta TP / delta L) dan Produk Rata-rata (AP = TP / L).",
      "headers": [
        "Pekerja (L)",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7"
      ],
      "rows": [
        [
          "Total Produk (TP)",
          "15",
          "36",
          "60",
          "76",
          "85",
          "85",
          "80"
        ]
      ]
    },
    "options": [
      "LDR mulai berlaku pada pekerja ke-6; daerah produksi rasional Tahap II berada pada 1 sampai 3 pekerja",
      "LDR mulai berlaku pada pekerja ke-4 (MP turun dari 24 menjadi 16); daerah produksi rasional Tahap II berada pada rentang 3 hingga 6 pekerja (AP maksimum hingga MP = 0)",
      "LDR mulai berlaku pada pekerja ke-2; daerah produksi rasional berada pada pekerja ke-7 karena jumlah tenaga kerja terbanyak",
      "LDR mulai berlaku pada pekerja ke-7 karena baru saat itulah TP menurun ke 80 unit",
      "LDR tidak terjadi pada tabel ini karena TP terus bernilai positif hingga pekerja ke-7"
    ],
    "answerIndex": 1,
    "formulaHint": "LDR mulai bekerja tepat saat MP mulai menurun (meski masih positif). Tahap II (rasional) dimulai dari AP maksimum (AP = MP) hingga TP maksimum (MP = 0).",
    "solution": [
      "Hitung MP tiap pekerja: L1 = 15, L2 = 21, L3 = 24 (puncak MP), L4 = 16, L5 = 9, L6 = 0 (TP maksimum 85), L7 = -5.",
      "MP mulai menurun pada pekerja ke-4 (24 -> 16), sehingga Law of Diminishing Returns mulai berlaku di pekerja ke-4.",
      "AP mencapai maksimum di L = 3 (60/3 = 20) dan MP = 0 di L = 6, sehingga Tahap II (daerah produksi rasional) adalah L = 3 sampai L = 6 pekerja."
    ]
  },
  {
    "id": "k10-cur-229",
    "conceptKey": "g10:bab3:produsen-hitung-mrts-substitusi-modal-tenaga-kerja",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Marginal Rate of Technical Substitution (MRTS)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sepanjang satu kurva isoquant yang menghasilkan tepat 500 unit produk, pabrik mengubah kombinasi input dari titik P (4 tenaga kerja; 18 unit mesin) ke titik Q (7 tenaga kerja; 9 unit mesin). Berapakah nilai Marginal Rate of Technical Substitution tenaga kerja terhadap modal (MRTS L,K) dan apa maknanya?",
    "options": [
      "MRTS = 0,33; artinya menambah 1 mesin dapat menggantikan 3 tenaga kerja tanpa mengubah output",
      "MRTS = 9; artinya menambah 1 tenaga kerja menggantikan 9 unit mesin sekaligus",
      "MRTS = 3; artinya setiap penambahan 1 tenaga kerja mampu menggantikan 3 unit mesin sambil mempertahankan output tetap 500 unit",
      "MRTS = 2,25; artinya total output meningkat sebesar 2,25 kali lipat",
      "MRTS = 6; artinya rasio biaya sewa mesin terhadap upah pasti 6 berbanding 1"
    ],
    "answerIndex": 2,
    "formulaHint": "MRTS L,K = |delta K / delta L| sepanjang kurva isoquant yang sama (output tetap).",
    "solution": [
      "Hitung perubahan modal: delta K = 9 - 18 = -9 unit mesin.",
      "Hitung perubahan tenaga kerja: delta L = 7 - 4 = +3 orang.",
      "MRTS L,K = |-9 / 3| = 3, bermakna rata-rata 1 tambahan tenaga kerja dapat mensubstitusi 3 unit mesin tanpa mengurangi total output 500 unit."
    ]
  },
  {
    "id": "k10-cur-230",
    "conceptKey": "g10:bab3:produsen-sifat-kurva-isoquant-cembung-tidak-berpotongan",
    "grade": 10,
    "chapter": "Bab 3: Perilaku Konsumen & Produsen dalam Kegiatan Ekonomi",
    "subchapter_code": "10.03.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 3: Karakteristik Kurva Isoquant)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam analisis produksi jangka panjang, dua kurva isoquant yang mewakili tingkat output berbeda (misalnya Q = 200 unit dan Q = 350 unit) mustahil saling berpotongan dan umumnya berbentuk cembung ke arah titik asal (convex to the origin). Alasan ekonomi di balik kedua sifat tersebut adalah...",
    "options": [
      "Dua isoquant tidak berpotongan karena harga input selalu nol, dan cembung karena modal dan tenaga kerja tidak dapat saling menggantikan sama sekali",
      "Isoquant cembung menunjukkan bahwa semakin banyak tenaga kerja ditambah, semakin banyak mesin yang bisa digantikan oleh setiap pekerja baru",
      "Isoquant yang semakin dekat ke titik asal selalu menunjukkan volume output produksi yang lebih besar",
      "Berpotongan berarti satu kombinasi input identik menghasilkan dua output maksimum berbeda (kontradiksi efisiensi teknis), sedangkan bentuk cembung mencerminkan MRTS yang semakin menurun saat substitusi input makin sulit",
      "Bentuk cembung terjadi karena biaya tetap perusahaan terus berubah setiap hari dalam jangka pendek"
    ],
    "answerIndex": 3,
    "formulaHint": "Sifat isoquant: (1) makin ke kanan atas Q makin besar, (2) tidak saling berpotongan (konsistensi efisiensi teknis), (3) cembung ke origin (diminishing MRTS).",
    "solution": [
      "Jika isoquant Q = 200 dan Q = 350 berpotongan di satu titik (L0, K0), kombinasi input persis sama akan menghasilkan 200 sekaligus 350 unit output maksimum, yang kontradiktif secara logis.",
      "Bentuk cembung mencerminkan diminishing MRTS: tenaga kerja dan modal bukan substitusi sempurna, sehingga semakin sedikit mesin tersisa, semakin banyak tenaga kerja dibutuhkan untuk menggantikan 1 unit mesin lagi."
    ]
  },
  {
    "id": "k10-cur-231",
    "conceptKey": "g10:bab1:ekonomi-positif-vs-normatif-pernyataan-kebijakan",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Ekonomi Positif & Normatif)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan dua pernyataan berikut: (1) \"Kenaikan tarif PPN sebesar 1% menurunkan daya beli rumah tangga berpendapatan menengah ke bawah sebesar 0,4% menurut data survei BPS\", dan (2) \"Pemerintah seharusnya membebaskan PPN seluruh bahan pangan pokok demi keadilan sosial bagi masyarakat kecil\". Klasifikasi kedua pernyataan tersebut dalam ilmu ekonomi adalah...",
    "options": [
      "Keduanya merupakan pernyataan ekonomi positif karena sama-sama membahas pajak PPN",
      "Pernyataan (1) ekonomi normatif; Pernyataan (2) ekonomi positif",
      "Keduanya merupakan pernyataan ekonomi normatif karena mengandung istilah pemerintah dan masyarakat",
      "Pernyataan (1) ekonomi deskriptif murni tanpa teori; Pernyataan (2) ekonomi mikro matematis",
      "Pernyataan (1) ekonomi positif karena objektif dan dapat diuji dengan data empiris; Pernyataan (2) ekonomi normatif karena memuat pertimbangan nilai tentang apa yang seharusnya dilakukan"
    ],
    "answerIndex": 4,
    "formulaHint": "Ekonomi Positif = fakta sebab-akibat objektif (\"apa yang terjadi\", dapat diuji data); Ekonomi Normatif = opini nilai/rekomendasi (\"apa yang seharusnya\").",
    "solution": [
      "Pernyataan (1) menjelaskan hubungan sebab-akibat yang dapat diverifikasi benar atau salahnya menggunakan data statistik BPS -> Ekonomi Positif.",
      "Pernyataan (2) memuat penilaian etis (\"seharusnya\", \"demi keadilan sosial\") yang bersifat preskriptif -> Ekonomi Normatif."
    ]
  },
  {
    "id": "k10-cur-232",
    "conceptKey": "g10:bab1:cabang-ilmu-ekonomi-deskriptif-teori-terapan",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 1: Pembagian Ilmu Ekonomi)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Badan Pusat Statistik (BPS) memublikasikan tabel data inflasi bulanan dan angka pengangguran terbuka di 38 provinsi Indonesia tanpa menyusun model sebab-akibat atau rekomendasi kebijakan. Kegiatan pengumpulan dan pemaparan fakta ekonomi aktual tersebut termasuk cabang...",
    "options": [
      "Ilmu Ekonomi Deskriptif",
      "Ilmu Ekonomi Teori Mikro",
      "Ilmu Ekonomi Terapan",
      "Ilmu Ekonomi Moneter Normatif",
      "Ilmu Ekonomi Syariah Terapan"
    ],
    "answerIndex": 0,
    "formulaHint": "Pembagian ilmu ekonomi: Deskriptif (pemaparan fakta/data), Teori (model/hukum Mikro & Makro), Terapan (penerapan teori untuk solusi praktis kebijakan/manajemen).",
    "solution": [
      "Ilmu Ekonomi Deskriptif bertugas mengumpulkan, menggambarkan, dan menyajikan fakta serta data statistik fenomena ekonomi sebagaimana adanya (contoh: laporan data BPS).",
      "Sementara Ekonomi Teori merumuskan hubungan sebab-akibat (hukum permintaan, teori inflasi) dan Ekonomi Terapan memakai teori tersebut untuk merumuskan solusi nyata."
    ]
  },
  {
    "id": "k10-cur-233",
    "conceptKey": "g10:bab1:klasifikasi-ruang-lingkup-mikro-vs-makro-ekonomi",
    "grade": 10,
    "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
    "subchapter_code": "10.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Pemilahan Analisis Ekonomi Mikro vs Makro",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati lima topik kajian ekonomi berikut: (1) Strategi penetapan harga tiket oleh maskapai domestik, (2) Laju inflasi tahunan nasional dan suku bunga BI-Rate, (3) Efisiensi penggunaan mesin pada pabrik tekstil, (4) Pertumbuhan PDB riil dan defisit APBN, serta (5) Perilaku konsumen memilih kuota internet. Topik yang termasuk kajian EKONOMI MIKRO ditunjukkan oleh nomor...",
    "options": [
      "(2), (4), dan (5)",
      "(1), (3), dan (5)",
      "(1), (2), dan (4)",
      "(2), (3), dan (4)",
      "(1), (2), dan (3)"
    ],
    "answerIndex": 1,
    "formulaHint": "Ekonomi Mikro = unit individual (konsumen, perusahaan, pasar komoditas tertentu); Ekonomi Makro = agregat nasional (PDB, inflasi, pengangguran, APBN, BI-Rate).",
    "solution": [
      "Topik (1) penetapan harga maskapai, (3) efisiensi pabrik tekstil, dan (5) pilihan konsumen kuota internet menganalisis keputusan pelaku individu dan pasar spesifik -> Ekonomi Mikro.",
      "Topik (2) inflasi nasional & BI-Rate serta (4) PDB riil & APBN adalah variabel agregat perekonomian keseluruhan -> Ekonomi Makro."
    ]
  },
  {
    "id": "k10-cur-234",
    "conceptKey": "g10:bab4:pasar-faktor-permintaan-turunan-derived-demand",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 4: Karakteristik Pasar Input)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Ketika permintaan masyarakat terhadap mobil listrik meningkat pesat, permintaan pabrik otomotif terhadap insinyur baterai dan logam nikel turut melonjak tajam. Mengapa permintaan di pasar faktor produksi disebut sebagai permintaan turunan (derived demand)?",
    "options": [
      "Karena harga faktor produksi selalu ditentukan turun-temurun oleh pemerintah daerah",
      "Karena permintaan tenaga kerja dan bahan baku selalu menurun setiap kali output barang jadi bertambah",
      "Karena permintaan terhadap input produksi tidak muncul untuk dikonsumsi langsung, melainkan diturunkan dari permintaan konsumen atas barang dan jasa akhir yang dihasilkannya",
      "Karena seluruh faktor produksi hanya dimiliki oleh rumah tangga luar negeri",
      "Karena kurva permintaan faktor produksi selalu berbentuk garis horizontal sejajar sumbu kuantitas"
    ],
    "answerIndex": 2,
    "formulaHint": "Derived Demand = permintaan atas faktor produksi (L, K, bahan baku) bergantung pada permintaan atas output akhir yang diproduksinya.",
    "solution": [
      "Perusahaan tidak merekrut insinyur atau membeli nikel untuk kepuasan konsumsi pribadi, melainkan karena produk akhir (mobil listrik) laku diminta konsumen.",
      "Jika permintaan mobil listrik naik, permintaan input ikut naik (dan sebaliknya). Sifat ketergantungan inilah yang dinamakan derived demand."
    ]
  },
  {
    "id": "k10-cur-235",
    "conceptKey": "g10:bab4:pasar-faktor-modal-hitung-bunga-riil-fisher",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Balas Jasa Modal (Suku Bunga Nominal vs Riil)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Di pasar faktor modal, pemilik dana menerima balas jasa berupa bunga. Apabila suku bunga nominal pinjaman modal usaha adalah 9,5% per tahun sementara tingkat inflasi pada tahun yang sama tercatat 3,5%, berapakah suku bunga riil (berdasarkan pendekatan persamaan Fisher) dan apa maknanya bagi pemilik modal?",
    "options": [
      "Suku bunga riil 13,0%; daya beli imbal hasil pemilik modal naik melebihi bunga nominal",
      "Suku bunga riil 3,5%; seluruh imbal hasil pemilik modal habis tergerus inflasi",
      "Suku bunga riil 9,5%; inflasi tidak memengaruhi nilai riil balas jasa modal sama sekali",
      "Suku bunga riil 6,0%; daya beli riil imbal hasil yang benar-benar dinikmati pemilik modal tumbuh sebesar 6,0% setelah dikurangi laju inflasi",
      "Suku bunga riil -6,0%; pemilik modal mengalami kerugian daya beli sebesar 6,0% per tahun"
    ],
    "answerIndex": 3,
    "formulaHint": "Pendekatan Fisher: Suku Bunga Riil = Suku Bunga Nominal - Tingkat Inflasi.",
    "solution": [
      "Gunakan persamaan Fisher sederhana: Bunga Riil = Bunga Nominal - Inflasi = 9,5% - 3,5% = 6,0%.",
      "Angka 6,0% menunjukkan tambahan daya beli bersih (riil) yang sesungguhnya diterima pemilik modal setelah memperhitungkan kenaikan harga umum (inflasi)."
    ]
  },
  {
    "id": "k10-cur-236",
    "conceptKey": "g10:bab4:pasar-faktor-kerja-hitung-vmpl-dan-tambahan-laba",
    "grade": 10,
    "chapter": "Bab 4: Pelaku Ekonomi & Circular Flow Diagram",
    "subchapter_code": "10.03.06",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Nilai Produk Marjinal Tenaga Kerja (VMPL)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Usaha konveksi tas menjual produknya di pasar kompetitif seharga Rp40.000/buah. Merekrut satu penjahit tambahan meningkatkan output harian sebanyak 6 tas (MPL = 6 tas/hari) dengan upah harian pasar sebesar Rp200.000. Berapakah Nilai Produk Marjinal Tenaga Kerja (VMPL) penjahit tersebut dan dampaknya terhadap laba harian usaha?",
    "options": [
      "VMPL = Rp200.000; merekrut penjahit tersebut tidak mengubah laba harian usaha",
      "VMPL = Rp160.000; merekrut penjahit tersebut menurunkan laba harian sebesar Rp40.000",
      "VMPL = Rp240.000; merekrut penjahit tersebut menurunkan laba harian sebesar Rp40.000",
      "VMPL = Rp300.000; merekrut penjahit tersebut menambah laba harian sebesar Rp100.000",
      "VMPL = Rp240.000; merekrut penjahit tersebut layak dilakukan karena menambah laba bersih harian sebesar Rp40.000"
    ],
    "answerIndex": 4,
    "formulaHint": "VMPL = MPL x Harga Jual (P); Tambahan Laba = VMPL - Upah (w).",
    "solution": [
      "Hitung Nilai Produk Marjinal Tenaga Kerja: VMPL = 6 tas x Rp40.000 = Rp240.000/hari.",
      "Bandingkan VMPL dengan upah harian: Rp240.000 - Rp200.000 = +Rp40.000/hari.",
      "Karena VMPL > upah, perekrutan penjahit tersebut secara rasional menambah keuntungan bersih usaha sebesar Rp40.000 setiap hari."
    ]
  },
  {
    "id": "k10-cur-237",
    "conceptKey": "g10:bab2:masalah-ekonomi-modern-what-how-for-whom-kasus",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Masalah Pokok Ekonomi Modern)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Manajemen sebuah pabrik makanan sehat melakukan rapat strategis: (1) menentukan apakah akan memproduksi keripik bayam atau granola madu, (2) memilih antara sistem pengeringan mesin otomatis padat modal atau padat karya, dan (3) menetapkan segmen pasar bagi pelajar dan pekerja muda perkotaan. Ketiga keputusan tersebut menjawab masalah pokok ekonomi modern secara berurutan, yakni...",
    "options": [
      "What (barang apa yang diproduksi), How (bagaimana cara memproduksi), dan For Whom (untuk siapa barang diproduksi)",
      "How (bagaimana memproduksi), What (barang apa), dan For Whom (untuk siapa)",
      "Produksi, Distribusi, dan Konsumsi dalam teori ekonomi klasik",
      "For Whom (untuk siapa), How (bagaimana memproduksi), dan What (barang apa)",
      "What (barang apa), Where (di mana pabrik dibangun), dan When (kapan dipasarkan)"
    ],
    "answerIndex": 0,
    "formulaHint": "3 Masalah Pokok Ekonomi Modern: What (jenis & jumlah barang), How (teknologi/kombinasi input), For Whom (sasaran konsumen & distribusi).",
    "solution": [
      "Memilih jenis produk (keripik bayam vs granola madu) menjawab masalah What.",
      "Memilih metode produksi (padat modal vs padat karya) menjawab masalah How.",
      "Menentukan target segmen konsumen (pelajar & pekerja muda) menjawab masalah For Whom."
    ]
  },
  {
    "id": "k10-cur-238",
    "conceptKey": "g10:bab2:masalah-ekonomi-klasik-vs-modern-distribusi-pangan",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 2: Perbandingan Ekonomi Klasik & Modern)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Hasil panen sayur petani di dataran tinggi melimpah, tetapi banyak yang membusuk di desa karena rusaknya jalan angkut menuju pasar kota sehingga harga di kota tetap mahal. Dalam sudut pandang masalah pokok ekonomi KLASIK, hambatan utama yang sedang terjadi berada pada tahap...",
    "options": [
      "Konsumsi, karena warga kota tidak menyukai sayuran segar dari dataran tinggi",
      "Distribusi, yaitu kendala penyaluran barang dari produsen di desa agar sampai tepat waktu dan efisien kepada konsumen di kota",
      "Produksi, karena petani gagal menanam sayuran akibat kemarau panjang",
      "Masalah What dalam ekonomi modern karena petani salah memilih jenis komoditas",
      "Konsumsi dan teknologi padat modal karena tidak adanya mesin pemetik sayur"
    ],
    "answerIndex": 1,
    "formulaHint": "Masalah Pokok Ekonomi Klasik terdiri atas 3 pilar: Produksi (penciptaan barang), Distribusi (penyaluran ke konsumen), dan Konsumsi (pemanfaatan barang).",
    "solution": [
      "Barang sudah berhasil diproduksi secara melimpah di tingkat petani, tetapi gagal disalurkan secara lancar ke konsumen kota akibat infrastruktur jalan rusak.",
      "Hambatan pada rantai angkut dan pemasaran tersebut merupakan inti masalah Distribusi dalam konsep ekonomi klasik."
    ]
  },
  {
    "id": "k10-cur-239",
    "conceptKey": "g10:bab2:evaluasi-masalah-how-padat-karya-vs-padat-modal",
    "grade": 10,
    "chapter": "Bab 2: Masalah Pokok & Sistem Ekonomi",
    "subchapter_code": "10.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Evaluasi Keputusan Masalah \"How\" bagi UMKM Daerah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah kabupaten memiliki jumlah angkatan kerja terampil melimpah dengan upah kompetitif, namun pasokan listrik industri masih sering padam dan harga mesin impor sangat mahal. Jika seorang wirausahawan membuka sentra anyaman ekspor di daerah tersebut, pemecahan masalah \"How\" (bagaimana memproduksi) yang paling efisien sekaligus berdampak sosial positif adalah...",
    "options": [
      "Memaksakan pembelian mesin robotik impor 100% dengan pinjaman berbunga tinggi agar tampak modern",
      "Memindahkan seluruh usaha ke luar negeri tanpa memanfaatkan tenaga kerja lokal sama sekali",
      "Menerapkan teknik produksi padat karya (labor-intensive) yang dipadukan alat bantu semimekanis hemat daya agar biaya unit rendah dan menyerap tenaga kerja setempat",
      "Menghentikan produksi sepanjang tahun sampai jaringan listrik berkapasitas raksasa selesai dibangun",
      "Menghasilkan produk tanpa standar kualitas karena tenaga kerja manual dianggap tidak perlu pelatihan"
    ],
    "answerIndex": 2,
    "formulaHint": "Keputusan \"How\" yang efisien menyesuaikan ketersediaan faktor produksi relatif: padat karya saat tenaga kerja melimpah & modal/energi langka.",
    "solution": [
      "Prinsip efisiensi dalam menjawab masalah \"How\" adalah memanfaatkan faktor produksi yang relatif melimpah dan murah di wilayah setempat.",
      "Teknik padat karya berbantuan alat semimekanis menekan biaya investasi mesin impor, tahan terhadap gangguan listrik, sekaligus menciptakan lapangan kerja produktif bagi warga sekitar."
    ]
  },
  {
    "id": "k10-cur-240",
    "conceptKey": "g10:bab7:bank-klasifikasi-fungsi-kredit-pasif-dan-aktif",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas X Kemendikbudristek (Bab 7: Produk Penghimpunan & Penyaluran Bank)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Dalam operasional perbankan sebagai lembaga intermediasi, bank menjalankan kegiatan kredit pasif (menghimpun dana) dan kredit aktif (menyalurkan dana). Kelompok produk yang seluruhnya termasuk kegiatan KREDIT AKTIF bank umum adalah...",
    "options": [
      "Tabungan pelajar, deposito berjangka, dan giro",
      "Sertifikat deposito, tabungan haji, dan simpanan giro valas",
      "Transfer antarbank, safe deposit box, dan inkaso cek",
      "Kredit Modal Kerja (KMK), Kredit Pemilikan Rumah (KPR), dan Kredit Usaha Rakyat (KUR)",
      "Giro rupiah, Kredit Usaha Rakyat (KUR), dan tabungan berencana"
    ],
    "answerIndex": 3,
    "formulaHint": "Kredit Pasif = menghimpun dana masyarakat (giro, tabungan, deposito); Kredit Aktif = menyalurkan pembiayaan/pinjaman (KPR, KMK, KUR, kredit investasi).",
    "solution": [
      "Kredit aktif adalah kegiatan bank menyalurkan dana kepada masyarakat atau pelaku usaha dalam bentuk pinjaman produktif maupun konsumtif (KMK, KPR, KUR).",
      "Sebaliknya, tabungan, giro, dan deposito adalah produk penghimpunan dana (kredit pasif), sedangkan transfer dan safe deposit box termasuk jasa lalu lintas pembayaran/layanan tambahan."
    ]
  },
  {
    "id": "k10-cur-241",
    "conceptKey": "g10:bab7:bank-hitung-bunga-deposito-bersih-pph-final-20",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Bunga Deposito Berjangka Setelah Pajak Final",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pak Hadi menempatkan deposito berjangka sebesar Rp50.000.000 di sebuah bank umum untuk tenor 3 bulan dengan suku bunga 6% per tahun (di bawah batas penjaminan LPS). Sesuai ketentuan perpajakan Indonesia, bunga deposito atas simpanan di atas Rp7.500.000 dikenai PPh Final sebesar 20%. Berapakah bunga bersih yang diterima Pak Hadi saat deposito jatuh tempo 3 bulan kemudian?",
    "options": [
      "Rp750.000",
      "Rp3.000.000",
      "Rp2.400.000",
      "Rp500.000",
      "Rp600.000"
    ],
    "answerIndex": 4,
    "formulaHint": "Bunga Kotor = Pokok x Rate/tahun x (Bulan / 12); Bunga Bersih = Bunga Kotor x (1 - 20%).",
    "solution": [
      "Hitung bunga kotor selama 3 bulan: Rp50.000.000 x 6% x (3 / 12) = Rp750.000.",
      "Hitung pajak PPh Final 20%: 20% x Rp750.000 = Rp150.000.",
      "Bunga bersih yang masuk ke rekening Pak Hadi = Rp750.000 - Rp150.000 = Rp600.000."
    ]
  },
  {
    "id": "k10-cur-242",
    "conceptKey": "g10:bab7:bank-hitung-spread-pendapatan-bunga-bersih-intermediasi",
    "grade": 10,
    "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
    "subchapter_code": "10.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Edukasi Perbankan BI & OJK - Mekanisme Spread Intermediasi Bank",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah kantor cabang bank menghimpun Dana Pihak Ketiga (DPK) sebesar Rp400.000.000 dengan rata-rata bunga simpanan 4% per tahun, lalu menyalurkan kredit produktif sebesar Rp350.000.000 (sisa Rp50.000.000 disimpan sebagai cadangan likuiditas/GWM) dengan bunga kredit 12% per tahun. Berapakah pendapatan bunga bersih (interest spread) cabang bank tersebut dalam setahun?",
    "media": {
      "type": "table",
      "title": "Ringkasan Intermediasi Dana Kantor Cabang Bank (1 Tahun)",
      "caption": "Pendapatan bunga bersih = Pendapatan bunga kredit - Beban bunga simpanan.",
      "headers": [
        "Pos Intermediasi",
        "Nominal Dana",
        "Suku Bunga/Thn"
      ],
      "rows": [
        [
          "Dana Pihak Ketiga (Simpanan)",
          "Rp400.000.000",
          "4%"
        ],
        [
          "Penyaluran Kredit Produktif",
          "Rp350.000.000",
          "12%"
        ]
      ]
    },
    "options": [
      "Rp26.000.000 (pendapatan bunga kredit Rp42.000.000 dikurangi beban bunga simpanan Rp16.000.000)",
      "Rp32.000.000 (selisih suku bunga 8% dikalikan seluruh DPK Rp400.000.000)",
      "Rp28.000.000 (selisih suku bunga 8% dikalikan kredit Rp350.000.000)",
      "Rp42.000.000 karena beban bunga simpanan nasabah tidak mengurangi pendapatan bank",
      "Rp16.000.000 karena cadangan likuiditas Rp50.000.000 langsung dikurangkan sebagai kerugian"
    ],
    "answerIndex": 0,
    "formulaHint": "Pendapatan Bunga Bersih = (Kredit Disalurkan x %Bunga Kredit) - (Total DPK x %Bunga Simpanan).",
    "solution": [
      "Pendapatan bunga dari kredit produktif = Rp350.000.000 x 12% = Rp42.000.000.",
      "Beban bunga yang dibayarkan kepada penabung (DPK) = Rp400.000.000 x 4% = Rp16.000.000.",
      "Pendapatan bunga bersih (spread intermediasi) = Rp42.000.000 - Rp16.000.000 = Rp26.000.000 per tahun."
    ]
  }
];

export default CURATED_BANK_KELAS10;
