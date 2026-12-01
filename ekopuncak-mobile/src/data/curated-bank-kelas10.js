/* ==========================================================================
   EkoPuncak Mobile — Bank Soal Terkurasi Kelas 10 (66 Soal Unik)
   Disinkronkan 100% dari Web src/data/curated-bank-kelas10.js
   ========================================================================== */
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
        "text": "Kelangkaan ekonomi tetap ada di negara maju karena sumber daya produktif selalu terbatas dibandingkan keinginan manusia yang terus berkembang.",
        "answer": true,
        "explanation": "Kelangkaan (scarcity) bersifat universal dan dialami seluruh negara, baik negara berkembang maupun negara maju."
      },
      {
        "text": "Jika pemerintah menaikkan anggaran subsidi energi secara besar-besaran pada APBN terbatas, maka muncul trade-off berupa berkurangnya ruang fiskal untuk pendidikan atau infrastruktur.",
        "answer": true,
        "explanation": "Pada anggaran yang terbatas, penambahan satu pos pengeluaran selalu mengandung biaya peluang bagi pos lainnya."
      },
      {
        "text": "Barang bebas (free goods) seperti udara bersih di pegunungan dapat berubah menjadi barang ekonomi ketika pencemaran berat membuat masyarakat harus membeli alat pemurni udara.",
        "answer": true,
        "explanation": "Status barang ekonomi bergantung pada kelangkaan dan pengorbanan yang dibutuhkan untuk memperolehnya."
      },
      {
        "text": "Prinsip ekonomi rasional berarti memperoleh hasil sebesar-besarnya tanpa mengeluarkan biaya apa pun sama sekali.",
        "answer": false,
        "explanation": "Dalam ilmu ekonomi tidak ada output tanpa pengorbanan; prinsip ekonomi adalah mencapai hasil maksimal dengan pengorbanan tertentu, atau hasil tertentu dengan pengorbanan minimal."
      }
    ],
    "formulaHint": "Kelangkaan bersifat universal; Trade-off menuntut pengorbanan alternatif; Prinsip ekonomi mengoptimalkan rasio manfaat terhadap pengorbanan.",
    "solution": [
      "(1) Benar — Kelangkaan bukan sekadar kemiskinan, melainkan ketidakseimbangan permanen antara sumber daya terbatas dan kebutuhan tak terbatas.",
      "(2) Benar — Anggaran negara bersifat terbatas sehingga setiap alokasi tambahan menciptakan biaya peluang pada sektor lain.",
      "(3) Benar — Ketika pasokan alami terganggu sehingga butuh biaya produksi/pembelian, barang bebas bergeser menjadi barang ekonomi.",
      "(4) Salah — Rumusan \"hasil maksimal dengan pengorbanan nol\" keliru; yang tepat adalah hasil maksimal dengan sumber daya tertentu atau hasil tertentu dengan biaya minimal."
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
        "text": "Pada sistem ekonomi pasar murni tanpa regulasi, polusi industri sering tidak tercakup dalam harga pasar sehingga menimbulkan kegagalan pasar berupa eksternalitas negatif.",
        "answer": true,
        "explanation": "Biaya sosial polusi tidak otomatis dibayar produsen tanpa regulasi/pajak lingkungan dari pemerintah."
      },
      {
        "text": "Sistem ekonomi pasar murni selalu menjamin pemerataan distribusi pendapatan sehingga ketimpangan kaya dan miskin pasti menghilang.",
        "answer": false,
        "explanation": "Sebaliknya, sistem pasar murni cenderung memperlebar ketimpangan karena pemilik modal besar memperoleh imbal hasil jauh lebih tinggi."
      },
      {
        "text": "Salah satu kelemahan utama sistem ekonomi komando adalah lambannya inovasi dan sering munculnya kekurangan/kelebihan stok karena hilangnya sinyal harga pasar.",
        "answer": true,
        "explanation": "Tanpa mekanisme harga yang fleksibel dan insentif laba, perencana pusat sulit membaca preferensi jutaan konsumen secara akurat."
      },
      {
        "text": "Penyediaan barang publik murni seperti pertahanan nasional dan mercusuar cenderung kurang disediakan oleh swasta karena sifatnya non-excludable (sulit mencegah penikmat gratis).",
        "answer": true,
        "explanation": "Masalah free rider membuat swasta enggan membiayai barang publik murni sehingga negara harus turun tangan."
      }
    ],
    "formulaHint": "Kegagalan Pasar: eksternalitas, barang publik, monopoli, ketimpangan. Kelemahan Komando: krisis informasi harga & rendahnya insentif inovasi.",
    "solution": [
      "(1) Benar — Eksternalitas negatif (polusi) merupakan contoh klasik kegagalan pasar yang memerlukan intervensi regulasi atau pajak Pigouvian.",
      "(2) Salah — Pasar murni mengejar efisiensi alokatif, bukan pemerataan distribusi pendapatan, sehingga rentan ketimpangan tajam.",
      "(3) Benar — Tidak adanya sinyal harga pasar dan insentif laba menghambat kreativitas serta memicu salah alokasi (shortage/surplus kronis).",
      "(4) Benar — Karena siapa pun dapat menikmati tanpa membayar (free-rider problem), barang publik murni wajib disediakan oleh pemerintah."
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
        "text": "Di wilayah dengan angkatan kerja melimpah dan modal mesin impor sangat mahal, metode padat karya dapat menekan biaya investasi awal sekaligus menyerap banyak tenaga kerja lokal.",
        "answer": true,
        "explanation": "Pemanfaatan faktor produksi yang relatif melimpah menurunkan biaya per unit dan memberi dampak sosial positif."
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
      "(1) Benar — Penentuan kombinasi mesin dan tenaga kerja secara langsung menjawab pertanyaan \"How\".",
      "(2) Benar — Menggunakan input yang melimpah dan terjangkau lebih efisien sekaligus mengurangi pengangguran daerah.",
      "(3) Salah — Untuk usaha mikro berskala kecil, biaya tetap mesin yang besar justru tidak ekonomis dan meningkatkan risiko kerugian.",
      "(4) Benar — Penentuan target konsumen dan jalur distribusi menjawab masalah pokok \"For Whom\"."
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
        "text": "Dua kurva indiferensi milik konsumen yang rasional tidak boleh saling berpotongan karena melanggar sifat transitivitas preferensi.",
        "answer": true,
        "explanation": "Jika berpotongan, satu kombinasi akan dianggap memberi kepuasan sama dengan dua titik yang tingkat kepuasannya berbeda — kontradiksi logis."
      },
      {
        "text": "Kurva indiferensi yang posisinya semakin jauh ke kanan atas dari titik asal (0,0) menunjukkan tingkat kepuasan total yang semakin tinggi.",
        "answer": true,
        "explanation": "Semakin jauh ke kanan atas berarti jumlah kedua barang yang dikonsumsi lebih banyak (asumsi more is better)."
      },
      {
        "text": "Apabila pendapatan konsumen meningkat sementara harga kedua barang tetap, Garis Anggaran (Budget Line) akan bergeser sejajar ke kanan atas.",
        "answer": true,
        "explanation": "Kenaikan pendapatan memperbesar daya beli kedua barang secara proporsional tanpa mengubah rasio harga (kemiringan garis tetap)."
      },
      {
        "text": "Pendekatan ordinal mengharuskan konsumen memberi skor numerik pasti dalam satuan util untuk setiap barang yang dikonsumsi.",
        "answer": false,
        "explanation": "Pengukuran kepuasan secara numerik (util) adalah ciri pendekatan kardinal; pendekatan ordinal cukup menggunakan pemeringkatan preferensi."
      }
    ],
    "formulaHint": "Ciri Kurva Indiferensi: miring negatif, cembung ke titik asal, tidak berpotongan, semakin ke kanan atas semakin tinggi kepuasannya.",
    "solution": [
      "(1) Benar — Perpotongan kurva indiferensi melanggar konsistensi/transitivitas preferensi konsumen.",
      "(2) Benar — Pergeseran ke kanan atas mencerminkan paket konsumsi lebih besar dengan kepuasan lebih tinggi.",
      "(3) Benar — Pendapatan naik menggeser budget line sejajar keluar; perubahan harga satu barang saja yang merotasi kemiringannya.",
      "(4) Salah — Penilaian dalam angka util merupakan ciri pendekatan kardinal, bukan ordinal."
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
        "text": "Tabungan rumah tangga (S), pajak (T), dan impor (M) merupakan kebocoran karena mengurangi arus pengeluaran konsumsi domestik secara langsung.",
        "answer": true,
        "explanation": "Leakages = S + T + M (keluar dari lingkaran pengeluaran barang/jasa domestik)."
      },
      {
        "text": "Ekspor komoditas CPO dan kerajinan ke luar negeri (X) bertindak sebagai suntikan karena mendatangkan arus uang devisa ke produsen dalam negeri.",
        "answer": true,
        "explanation": "Injections = I + G + X (menambah arus pendapatan perekonomian domestik)."
      },
      {
        "text": "Pengiriman remitansi dari Pekerja Migran Indonesia (PMI) kepada keluarganya di tanah air termasuk arus transaksi dengan sektor Masyarakat Luar Negeri.",
        "answer": true,
        "explanation": "Tenaga kerja yang bekerja di luar negeri berinteraksi dengan sektor luar negeri dan mengirimkan devisa/remitansi ke RTK domestik."
      },
      {
        "text": "Pembelian bahan baku mesin dari luar negeri (impor) akan meningkatkan arus masuk devisa dan tercatat sebagai komponen suntikan.",
        "answer": false,
        "explanation": "Impor menyebabkan aliran devisa keluar untuk membayar produsen asing, sehingga termasuk kebocoran (leakage)."
      }
    ],
    "formulaHint": "Kebocoran (Leakages) = S + T + M; Suntikan (Injections) = I + G + X. Keseimbangan makro tercapai saat S + T + M = I + G + X.",
    "solution": [
      "(1) Benar — Tabungan (S), pajak (T), dan impor (M) menahan sebagian pendapatan agar tidak langsung dibelanjakan ke produsen domestik.",
      "(2) Benar — Ekspor (X), investasi (I), dan belanja pemerintah (G) menyuntikkan arus pendapatan baru ke dalam negeri.",
      "(3) Benar — Remitansi merupakan bagian dari interaksi faktor tenaga kerja dengan Masyarakat Luar Negeri (sektor ke-4).",
      "(4) Salah — Impor mengeluarkan uang/devisa ke luar negeri sehingga merupakan kebocoran, bukan suntikan."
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
        "text": "Semakin banyak jumlah barang substitusi yang dekat di pasar, permintaan terhadap suatu merek barang akan semakin inelastis.",
        "answer": false,
        "explanation": "Justru semakin banyak substitusi dekat, konsumen semakin mudah berpindah merek ketika harga naik, sehingga permintaan semakin ELASTIS."
      },
      {
        "text": "Jika dua barang memiliki koefisien elastisitas silang negatif (Ec = -0,85), maka kedua barang tersebut saling melengkapi (komplementer), seperti sepeda motor dan bensin.",
        "answer": true,
        "explanation": "Ec < 0 berarti kenaikan harga barang X menurunkan permintaan barang Y (sifat barang komplementer)."
      }
    ],
    "formulaHint": "Pihak lebih inelastis menanggung beban pajak lebih besar. Ec > 0: Substitusi; Ec < 0: Komplementer.",
    "solution": [
      "(1) Benar — Keterbatasan waktu tanam membuat penawaran komoditas pertanian jangka pendek sangat inelastis.",
      "(2) Benar — Karena konsumen obat tidak bisa menunda pembelian (inelastis), produsen mudah meneruskan mayoritas pajak ke harga jual.",
      "(3) Salah — Banyaknya substitusi dekat justru membuat permintaan semakin elastis, bukan inelastis.",
      "(4) Benar — Elastisitas silang negatif (Ec < 0) menandakan hubungan komplementer antara dua barang."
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
        "text": "Diferensiasi produk melalui resep rasa, kemasan, desain logo, dan suasana toko menjadi senjata utama persaingan non-harga untuk membangun loyalitas konsumen.",
        "answer": true,
        "explanation": "Produk serupa namun terdiferensiasi merupakan ciri pembeda utama pasar persaingan monopolistik."
      },
      {
        "text": "Karena hambatan masuk pasar relatif rendah, laba ekonomi luar biasa (supernormal profit) yang dinikmati merek perintis akan menarik pesaing baru hingga laba ekonomi jangka panjang mendekati nol (laba normal).",
        "answer": true,
        "explanation": "Masuknya kedai/merek baru menggeser permintaan tiap penjual ke kiri sampai P = AC (laba normal) di jangka panjang."
      },
      {
        "text": "Setiap pemilik kedai kopi tidak memiliki kendali sama sekali atas harga jualnya karena produknya 100% identik seperti komoditas gandum mentah.",
        "answer": false,
        "explanation": "Karena memiliki diferensiasi merek, penjual monopolistik punya sedikit kekuatan mengatur harga (kurva permintaan miring negatif, bukan horizontal)."
      },
      {
        "text": "Konsumen di pasar persaingan monopolistik diuntungkan oleh beragamnya pilihan variasi produk dan inovasi layanan.",
        "answer": true,
        "explanation": "Variasi produk yang tinggi memenuhi selera konsumen yang beragam meskipun ada biaya promosi/iklan."
      }
    ],
    "formulaHint": "Persaingan Monopolistik: banyak penjual, produk terdiferensiasi, promosi/iklan aktif, bebas masuk-keluar → laba normal jangka panjang.",
    "solution": [
      "(1) Benar — Persaingan non-harga (kualitas, merek, kemasan, iklan) sangat dominan di pasar monopolistik.",
      "(2) Benar — Kebebasan masuk usaha baru mengikis laba ekonomi hingga tinggal laba normal pada keseimbangan jangka panjang.",
      "(3) Salah — Penjual memiliki kekuatan harga terbatas karena merek dan kualitasnya dibedakan dari pesaing.",
      "(4) Benar — Keunggulan utama pasar ini bagi konsumen adalah melimpahnya variasi produk dan inovasi."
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
        "text": "Posisi tawar pembeli tunggal (pabrik) sangat kuat sehingga berpotensi menekan harga beli susu di bawah tingkat harga pasar kompetitif.",
        "answer": true,
        "explanation": "Pada pasar monopsoni, pembeli tunggal memiliki daya pasar (monopsony power) untuk menekan harga input."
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
      "(1) Benar — Karena peternak tidak punya pembeli alternatif sementara susu cepat basi, pembeli tunggal mampu menekan harga beli.",
      "(2) Benar — Koperasi produsen dan diversifikasi pengolahan (yogurt/keju) memperkuat daya tawar petani/peternak.",
      "(3) Salah — Monopsoni adalah kekuasaan pembeli tunggal (bukan penjual tunggal seperti monopoli)."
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
        "text": "Di Pasar Modal Indonesia, Bursa Efek Indonesia (BEI), KPEI (Kliring dan Penjaminan), serta KSEI (Kustodian Sentral/penyimpanan efek) merupakan tiga lembaga Self-Regulatory Organization (SRO).",
        "answer": true,
        "explanation": "BEI memfasilitasi perdagangan, KPEI menjamin penyelesaian transaksi, dan KSEI menyimpan catatan kepemilikan efek investor."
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
      "(1) Benar — Pengecekan izin (Legal) dan kewajaran imbal hasil dibanding suku bunga/pasar (Logis) mencegah jebakan investasi ilegal.",
      "(2) Benar — BEI, KPEI, dan KSEI adalah tiga SRO resmi di bawah pengawasan OJK.",
      "(3) Salah — SBN/ORI justru instrumen berisiko sangat rendah karena dijamin penuh oleh negara (APBN).",
      "(4) Benar — Manajer Investasi mengelola portofolio terdiversifikasi sehingga memudahkan investor pemula."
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
        "text": "Saldo uang elektronik berbasis chip tersimpan di dalam cip kartu sehingga transaksi gerbang tol tetap dapat berlangsung sangat cepat (offline) tanpa koneksi internet di ponsel pengguna.",
        "answer": true,
        "explanation": "Keunggulan utama e-money chip (seperti e-Toll/Flazz/Brizzi) adalah kecepatan transaksi offline dalam hitungan milidetik."
      },
      {
        "text": "Apabila kartu uang elektronik berbasis chip (unregistered) hilang, pemblokiran saldo secara langsung sangat sulit dilakukan dan saldo dapat dipakai penemu kartu.",
        "answer": true,
        "explanation": "Karena saldo tersimpan di cip fisik kartu dan umumnya tanpa PIN, kartu yang hilang berisiko seperti kehilangan uang tunai."
      },
      {
        "text": "Uang elektronik berbasis server (e-wallet) umumnya dilindungi autentikasi PIN/biometrik dan kode OTP sehingga lebih mudah diblokir jika ponsel hilang.",
        "answer": true,
        "explanation": "Data saldo e-wallet tercatat di server penerbit dan dilindungi kredensial akun."
      },
      {
        "text": "Uang elektronik (e-money) identik dengan kartu kredit karena pengguna bisa berbelanja memakai dana pinjaman bank yang dibayar bulan depan.",
        "answer": false,
        "explanation": "E-money bersifat prabayar (prepaid — harus diisi saldo lebih dulu), sedangkan kartu kredit bersifat pascabayar (pinjaman/kredit bank)."
      }
    ],
    "formulaHint": "E-money = prabayar (chip: cepat/offline, risiko fisik; server: butuh internet, terlindungi PIN/OTP). Kartu kredit = fasilitas pinjaman pascabayar.",
    "solution": [
      "(1) Benar — Penyimpanan saldo pada cip memungkinkan autentikasi offline supercepat di gerbang tol dan transportasi publik.",
      "(2) Benar — Uang elektronik berbasis cip bersifat bearer instrument seperti uang tunai; jika hilang, saldo sulit ditarik kembali.",
      "(3) Benar — Uang elektronik berbasis server menyimpan saldo di pusat data penerbit dengan proteksi PIN, biometrik, dan layanan pemblokiran.",
      "(4) Salah — E-money menggunakan dana milik sendiri yang disetor di muka (prepaid), bukan dana pinjaman seperti kartu kredit."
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
        "text": "Bank Indonesia menjalankan fungsi Lender of the Last Resort (LoLR) dengan menyediakan fasilitas pembiayaan likuiditas jangka pendek beragunan kepada bank yang sehat namun kesulitan likuiditas sementara.",
        "answer": true,
        "explanation": "Fungsi LoLR mencegah kepanikan likuiditas sementara pada bank berdampak sistemik menyebar ke seluruh perbankan."
      },
      {
        "text": "Pemeriksaan kepatuhan tingkat kesehatan modal (CAR) dan tata kelola masing-masing bank secara individual (mikroprudensial) merupakan kewenangan OJK.",
        "answer": true,
        "explanation": "Sejak beroperasinya OJK, pengawasan mikroprudensial tiap lembaga perbankan dialihkan dari BI ke OJK."
      },
      {
        "text": "Bank Indonesia berwenang langsung memberikan pinjaman tanpa bunga kepada perusahaan swasta ritel yang bangkrut akibat kalah bersaing.",
        "answer": false,
        "explanation": "BI adalah bank-nya para bank (bankers' bank) dan tidak menyalurkan kredit komersial langsung kepada korporasi swasta non-bank."
      }
    ],
    "formulaHint": "BI = Makroprudensial (sistemik) + LoLR ke perbankan. OJK = Mikroprudensial (kesehatan tiap lembaga). LPS = Penjaminan & resolusi bank gagal.",
    "solution": [
      "(1) Benar — Instrumen LTV/FTV dan rasio penyangga likuiditas makro adalah perangkat kebijakan makroprudensial BI.",
      "(2) Benar — LoLR (Pinjaman Likuiditas Jangka Pendek) hanya diberikan BI kepada bank dengan agunan berkualitas tinggi untuk mencegah krisis sistemik.",
      "(3) Benar — Pengawasan kesehatan individual setiap bank (mikroprudensial) menjadi domain utama OJK.",
      "(4) Salah — Bank Sentral tidak berfungsi sebagai bank komersial pemberi kredit langsung bagi perusahaan swasta umum."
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
        "text": "Pada CV, sekutu aktif (komplementer) mengelola operasional usaha dan menanggung tanggung jawab tidak terbatas hingga harta pribadi jika usaha gagal bayar utang.",
        "answer": true,
        "explanation": "Sekutu komplementer bertindak sebagai pengurus aktif sekaligus memikul tanggung jawab hukum tak terbatas."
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
      },
      {
        "text": "Pada Firma (Fa), setiap sekutu memiliki tanggung jawab terbatas sehingga harta pribadi para sekutu selalu aman dari tuntutan kreditor perusahaan.",
        "answer": false,
        "explanation": "Firma bukan badan hukum terpisah; seluruh sekutu Firma menanggung kewajiban secara tanggung-renteng (tidak terbatas hingga harta pribadi)."
      }
    ],
    "formulaHint": "CV: Sekutu Aktif (tanggung jawab tak terbatas) + Sekutu Pasif (terbatas modal). Firma: tanggung-renteng tak terbatas. PT: badan hukum, tanggung jawab terbatas saham.",
    "solution": [
      "(1) Benar — Sekutu komplementer (aktif) menjalankan perusahaan dan bertanggung jawab penuh sampai harta pribadi.",
      "(2) Benar — Sekutu komanditer (pasif) hanya menyetor modal dengan tanggung jawab sebatas setoran modalnya.",
      "(3) Benar — Status badan hukum PT memisahkan harta perusahaan dari kekayaan pribadi pemilik saham.",
      "(4) Salah — Pada Firma, semua sekutu bertanggung jawab secara tanggung-renteng tidak terbatas."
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
        "text": "Sektor BUMS dan UMKM menyumbang porsi penyerapan tenaga kerja terbesar di Indonesia sehingga menjadi tulang punggung ketahanan ekonomi domestik.",
        "answer": true,
        "explanation": "Data Kemenkop UKM/BPS menunjukkan UMKM menyerap lebih dari 96% tenaga kerja nasional dan berkontribusi >60% terhadap PDB."
      },
      {
        "text": "BUMN dapat menjalankan penugasan perintis (Public Service Obligation / PSO) seperti transportasi ke wilayah 3T yang secara komersial kurang menarik bagi swasta.",
        "answer": true,
        "explanation": "Peran agen pembangunan (agent of development) memungkinkan BUMN membuka akses logistik dan listrik hingga pelosok 3T."
      },
      {
        "text": "Keberadaan BUMS dilarang beroperasi di Indonesia karena seluruh kegiatan perdagangan barang konsumsi wajib dimonopoli oleh pemerintah.",
        "answer": false,
        "explanation": "BUMS justru mitra strategis negara dalam mendorong inovasi, investasi, pajak, dan penciptaan lapangan kerja."
      }
    ],
    "formulaHint": "BUMN/BUMD = agen pembangunan, layanan publik & sumber APBN/PAD. BUMS/UMKM = motor pertumbuhan, inovasi, pajak & penyerapan tenaga kerja terbanyak.",
    "solution": [
      "(1) Benar — BUMD memiliki fungsi ganda: pelayanan masyarakat daerah dan kontributor PAD.",
      "(2) Benar — UMKM dan BUMS menyerap mayoritas angkatan kerja Indonesia dan menggerakkan PDB.",
      "(3) Benar — Melalui skema PSO, BUMN menjangkau daerah 3T (terdepan, terluar, tertinggal) yang belum ekonomis bagi swasta murni.",
      "(4) Salah — Sistem ekonomi Indonesia memberi ruang luas bagi BUMS untuk tumbuh berdampingan dengan BUMN dan koperasi."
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
        "text": "Keanggotaan koperasi bersifat paksaan dan tertutup hanya bagi warga yang memiliki modal minimal Rp50 juta.",
        "answer": false,
        "explanation": "Prinsip utama koperasi adalah keanggotaan bersifat sukarela dan terbuka tanpa diskriminasi."
      },
      {
        "text": "Pembagian SHU kepada anggota dilakukan secara adil sebanding dengan besarnya jasa usaha (transaksi) masing-masing anggota terhadap koperasi.",
        "answer": true,
        "explanation": "Anggota yang aktif bertransaksi/berbelanja atau meminjam secara tertib di koperasi memperoleh jasa usaha lebih besar."
      }
    ],
    "formulaHint": "Perangkat Koperasi: Rapat Anggota (tertinggi), Pengurus (pelaksana), Pengawas (pemeriksa). Prinsip: sukarela/terbuka, demokratis (1 anggota 1 suara), SHU sebanding jasa.",
    "solution": [
      "(1) Benar — Demokrasi ekonomi koperasi menjamin 1 anggota 1 suara, berbeda dengan PT yang berbasis jumlah saham.",
      "(2) Benar — Rapat Anggota memegang otoritas tertinggi dalam menentukan kebijakan umum, pengurus, pengawas, dan SHU.",
      "(3) Salah — Keanggotaan koperasi justru bersifat sukarela dan terbuka.",
      "(4) Benar — Proporsi SHU jasa usaha mencerminkan kontribusi nyata anggota dalam memajukan usaha koperasi."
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
        "text": "Fungsi Controlling tidak dapat berjalan efektif tanpa adanya standar target (KPI) yang sebelumnya ditetapkan pada tahap Planning.",
        "answer": true,
        "explanation": "Pengawasan selalu membandingkan realisasi aktual dengan tolok ukur/standar yang dirumuskan dalam perencanaan."
      },
      {
        "text": "Tahapan utama Controlling meliputi penetapan standar, pengukuran kinerja aktual, pembandingan hasil dengan standar untuk mendeteksi deviasi, dan pelaksanaan tindakan korektif.",
        "answer": true,
        "explanation": "Keempat langkah tersebut merupakan siklus baku pengawasan manajerial."
      },
      {
        "text": "Tujuan utama tindakan korektif dalam Controlling adalah semata-mata menghukum operator produksi tanpa perlu mencari akar penyebab teknis pada mesin pengemas.",
        "answer": false,
        "explanation": "Controlling modern bersifat konstruktif dan preventif: menemukan akar masalah (misalnya kalibrasi mesin/SOP) agar penyimpangan tidak terulang."
      }
    ],
    "formulaHint": "Controlling = Bandingkan Realisasi vs Standar (Planning) → Deteksi Deviasi → Tindakan Korektif Konstruktif.",
    "solution": [
      "(1) Benar — Planning dan Controlling bagaikan dua sisi mata uang; standar dari perencanaan menjadi acuan pengawasan.",
      "(2) Benar — Empat langkah sistematis Controlling memastikan penyimpangan segera terdeteksi dan diperbaiki.",
      "(3) Salah — Pengawasan bertujuan memperbaiki proses dan mencegah kesalahan berulang, bukan sekadar menghukum tanpa solusi akar masalah."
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
        "text": "Pada pembiayaan bagi hasil bank syariah, nominal imbal hasil yang diterima bank berfluktuasi mengikuti keuntungan riil usaha nasabah sesuai nisbah, bukan persentase tetap dari pokok pinjaman.",
        "answer": true,
        "explanation": "Sistem bagi hasil (profit and loss sharing) mengaitkan imbal hasil langsung pada produktivitas sektor riil."
      },
      {
        "text": "Setiap Bank Syariah di Indonesia wajib memiliki Dewan Pengawas Syariah (DPS) yang direkomendasikan oleh DSN-MUI untuk memastikan seluruh produk dan operasional mematuhi prinsip syariah.",
        "answer": true,
        "explanation": "Keberadaan DPS adalah pembeda tata kelola struktural bank syariah dari bank konvensional."
      },
      {
        "text": "Bank Syariah hanya menyalurkan pembiayaan kepada usaha yang halal secara objek dan prosesnya, serta dilarang membiayai kegiatan perjudian atau minuman keras.",
        "answer": true,
        "explanation": "Filter kehalalan (halal screening) adalah syarat mutlak penyaluran dana bank syariah."
      },
      {
        "text": "Simpanan nasabah pada Bank Syariah tidak dapat dijamin oleh Lembaga Penjamin Simpanan (LPS) karena tidak menggunakan skema bunga konvensional.",
        "answer": false,
        "explanation": "LPS menjamin simpanan baik di Bank Konvensional maupun Bank Syariah (berbasis wadiah/mudharabah) sesuai ketentuan penjaminan syariah."
      }
    ],
    "formulaHint": "Ciri Bank Syariah: bebas riba/gharar/maysir, berbasis aset/sektor riil & bagi hasil, wajib ada DPS (DSN-MUI), tetap diawasi OJK & dijamin LPS.",
    "solution": [
      "(1) Benar — Besar imbal hasil bagi hasil mengikuti laba aktual usaha yang dibiayai berdasarkan nisbah kesepakatan.",
      "(2) Benar — Dewan Pengawas Syariah (DPS) mengawal kesesuaian akad dan operasional terhadap fatwa DSN-MUI.",
      "(3) Benar — Penyaluran dana wajib memenuhi aspek halal dan thayyib (baik serta bermanfaat bagi masyarakat).",
      "(4) Salah — LPS menjamin simpanan nasabah Bank Syariah sebagaimana Bank Konvensional hingga Rp2 miliar per nasabah per bank."
    ]
  }
];

export default CURATED_BANK_KELAS10;
