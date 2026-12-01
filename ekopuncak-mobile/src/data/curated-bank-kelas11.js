/* ==========================================================================
   EkoPuncak Mobile — Bank Soal Terkurasi Kelas 11 (76 Soal Unik)
   Disinkronkan 100% dari Web src/data/curated-bank-kelas11.js
   ========================================================================== */
export const CURATED_BANK_KELAS11 = [
  {
    "id": "k11-cur-01",
    "conceptKey": "g11:bab1:pdb-pendekatan-pengeluaran-neraca-makro",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Pendapatan Nasional)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan data komponen makroekonomi Negara Nusantara dalam satu tahun anggaran (dalam Rp triliun). Berdasarkan data tersebut, besarnya Produk Domestik Bruto (PDB) yang dihitung menggunakan Pendekatan Pengeluaran adalah...",
    "media": {
      "type": "table",
      "title": "Komponen Makroekonomi Negara Nusantara (Rp Triliun)",
      "caption": "Pilih hanya pos yang termasuk komponen Pendekatan Pengeluaran (C, I, G, X, M).",
      "headers": [
        "Komponen Ekonomi",
        "Nilai (Rp Triliun)"
      ],
      "rows": [
        [
          "Konsumsi Rumah Tangga (C)",
          "1.450"
        ],
        [
          "Pembentukan Modal / Investasi (I)",
          "520"
        ],
        [
          "Belanja Pemerintah (G)",
          "410"
        ],
        [
          "Ekspor Barang & Jasa (X)",
          "380"
        ],
        [
          "Impor Barang & Jasa (M)",
          "290"
        ],
        [
          "Bunga Modal & Sewa Tanah",
          "320"
        ]
      ]
    },
    "options": [
      "Rp2.380 triliun",
      "Rp2.470 triliun",
      "Rp2.760 triliun",
      "Rp2.790 triliun",
      "Rp3.050 triliun"
    ],
    "answerIndex": 1,
    "formulaHint": "PDB Pendekatan Pengeluaran: Y = C + I + G + (X - M). Bunga dan sewa adalah komponen pendekatan pendapatan sehingga tidak dijumlahkan di sini.",
    "solution": [
      "Identifikasi komponen pendekatan pengeluaran: C = 1.450, I = 520, G = 410, X = 380, dan M = 290 (abaikan bunga modal & sewa tanah agar tidak terjadi pencampuran metode).",
      "Hitung ekspor neto (X - M): 380 - 290 = Rp90 triliun.",
      "Jumlahkan seluruh komponen: Y = 1.450 + 520 + 410 + 90 = Rp2.470 triliun."
    ]
  },
  {
    "id": "k11-cur-02",
    "conceptKey": "g11:bab1:pdb-pendekatan-pendapatan-balas-jasa-faktor",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — PDB Pendekatan Pendapatan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Data perekonomian suatu negara pada tahun 2025 tercatat pada tabel berikut (dalam Rp triliun). Apabila pendapatan nasional dihitung secara tepat menggunakan Pendekatan Pendapatan (Income Approach), nilai pendapatan nasional negara tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Catatan Arus Pendapatan & Belanja Negara X (Rp Triliun)",
      "caption": "Hanya balas jasa 4 faktor produksi (upah, sewa, bunga, laba) yang dihitung dalam pendekatan pendapatan.",
      "headers": [
        "Pos Pencatatan",
        "Nominal (Rp Triliun)"
      ],
      "rows": [
        [
          "Upah dan Gaji Pekerja (w)",
          "980"
        ],
        [
          "Sewa Lahan dan Properti (r)",
          "260"
        ],
        [
          "Bunga Modal (i)",
          "210"
        ],
        [
          "Laba Usaha / Profit (p)",
          "350"
        ],
        [
          "Konsumsi Rumah Tangga (C)",
          "1.200"
        ],
        [
          "Subsidi Energi Pemerintah",
          "95"
        ]
      ]
    },
    "options": [
      "Rp1.450 triliun",
      "Rp1.705 triliun",
      "Rp1.800 triliun",
      "Rp1.895 triliun",
      "Rp3.000 triliun"
    ],
    "answerIndex": 2,
    "formulaHint": "Pendapatan Nasional Pendekatan Pendapatan: Y = w (upah) + r (sewa) + i (bunga) + p (laba).",
    "solution": [
      "Pilih hanya empat komponen balas jasa faktor produksi: upah (980), sewa (260), bunga (210), dan laba (350).",
      "Konsumsi rumah tangga termasuk pendekatan pengeluaran dan subsidi bukan balas jasa faktor produksi sehingga dikeluarkan.",
      "Hitung total: Y = 980 + 260 + 210 + 350 = Rp1.800 triliun."
    ]
  },
  {
    "id": "k11-cur-03",
    "conceptKey": "g11:bab1:turunan-pdb-pnb-nnp-nni-pi-disposable-income",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Turunan PDB hingga Disposable Income (DI)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perhatikan data neraca pendapatan nasional suatu negara berikut (dalam Rp triliun). Berdasarkan alur penurunan konsep pendapatan nasional dari PDB hingga pendapatan siap dibelanjakan, berapakah nilai Personal Income (PI) dan Disposable Income (DI) secara berurutan?",
    "media": {
      "type": "table",
      "title": "Komponen Turunan Pendapatan Nasional (Rp Triliun)",
      "caption": "Pendapatan faktor neto terhadap luar negeri negatif berarti pendapatan WNA di dalam negeri lebih besar dari WNI di luar negeri.",
      "headers": [
        "Komponen",
        "Nilai",
        "Komponen",
        "Nilai"
      ],
      "rows": [
        [
          "PDB (GDP)",
          "5.000",
          "Laba Ditahan",
          "180"
        ],
        [
          "Pendapatan Faktor Neto LN",
          "-200",
          "Iuran Jaminan Sosial",
          "90"
        ],
        [
          "Penyusutan Modal",
          "350",
          "Pajak Perseroan",
          "130"
        ],
        [
          "Pajak Tidak Langsung",
          "300",
          "Transfer Payment",
          "150"
        ],
        [
          "Subsidi Pemerintah",
          "50",
          "Pajak Langsung (PPh Pribadi)",
          "250"
        ]
      ]
    },
    "options": [
      "PI = Rp3.800 triliun dan DI = Rp3.550 triliun",
      "PI = Rp3.900 triliun dan DI = Rp3.650 triliun",
      "PI = Rp3.950 triliun dan DI = Rp3.700 triliun",
      "PI = Rp4.100 triliun dan DI = Rp3.850 triliun",
      "PI = Rp4.200 triliun dan DI = Rp3.950 triliun"
    ],
    "answerIndex": 2,
    "formulaHint": "PNB = PDB + PFNLN; NNP = PNB - Penyusutan; NNI = NNP - Pajak Tdk Langsung + Subsidi; PI = NNI - (Laba Ditahan + Jaminan Sosial + Pajak Perseroan) + Transfer Payment; DI = PI - Pajak Langsung.",
    "solution": [
      "Hitung PNB: 5.000 + (-200) = Rp4.800 triliun; lalu NNP = 4.800 - 350 = Rp4.450 triliun.",
      "Hitung NNI: 4.450 - 300 + 50 = Rp4.200 triliun.",
      "Hitung PI: 4.200 - (180 + 90 + 130) + 150 = 4.200 - 400 + 150 = Rp3.950 triliun.",
      "Hitung DI: 3.950 - 250 = Rp3.700 triliun."
    ]
  },
  {
    "id": "k11-cur-04",
    "conceptKey": "g11:bab1:pendekatan-produksi-nilai-tambah-anti-double-counting",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Nilai Tambah Rantai Industri Pangan",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memperlihatkan tiga tahapan pengolahan gandum menjadi roti gandum utuh yang dijual ke konsumen akhir. Untuk menghindari penghitungan ganda (double counting), kontribusi total rantai produksi tersebut terhadap PDB menurut Pendekatan Produksi adalah...",
    "media": {
      "type": "table",
      "title": "Rantai Produksi & Nilai Tambah Industri Roti Gandum",
      "caption": "Nilai Tambah (Value Added) = Nilai Output - Biaya Input Antara.",
      "headers": [
        "Tahap Produksi",
        "Nilai Output",
        "Biaya Bahan Antara",
        "Nilai Tambah"
      ],
      "rows": [
        [
          "1. Petani Gandum",
          "Rp4.000",
          "Rp0",
          "Rp4.000"
        ],
        [
          "2. Pabrik Tepung Terigu",
          "Rp7.500",
          "Rp4.000",
          "Rp3.500"
        ],
        [
          "3. Toko Roti Gandum",
          "Rp13.000",
          "Rp7.500",
          "Rp5.500"
        ]
      ]
    },
    "options": [
      "Rp24.500 karena seluruh nilai penjualan dari ketiga produsen dijumlahkan",
      "Rp11.500 karena hanya menjumlahkan biaya input antara yang dibeli pabrik dan toko",
      "Rp9.000 karena hanya menghitung nilai tambah di sektor industri dan ritel",
      "Rp13.000 karena merupakan jumlah total nilai tambah (Rp4.000 + Rp3.500 + Rp5.500) yang setara nilai barang akhir",
      "Rp5.500 karena hanya nilai tambah tahap terakhir yang masuk ke dalam PDB"
    ],
    "answerIndex": 3,
    "formulaHint": "PDB Pendekatan Produksi = Jumlah seluruh Nilai Tambah (Σ Value Added) = Nilai Barang Akhir.",
    "solution": [
      "Menjumlahkan seluruh nilai output (Rp4.000 + Rp7.500 + Rp13.000 = Rp24.500) keliru karena harga gandum dan tepung terhitung berulang kali (double counting).",
      "Jumlahkan nilai tambah tiap tahapan: Rp4.000 + Rp3.500 + Rp5.500 = Rp13.000.",
      "Hasil Rp13.000 persis sama dengan harga jual roti sebagai barang akhir kepada konsumen."
    ]
  },
  {
    "id": "k11-cur-05",
    "conceptKey": "g11:bab1:kurva-lorenz-rasio-gini-kriteria-bank-dunia",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / BPS — Kurva Lorenz & Rasio Gini",
    "source_url": "https://www.bps.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik Kurva Lorenz berikut memperlihatkan distribusi kumulatif pendapatan Nasional suatu wilayah dibandingkan garis kemerataan sempurna (diagonal 45 derajat). Pada titik 40% penduduk termiskin, pangsa pendapatan yang mereka nikmati hanya sebesar 11% dari total pendapatan nasional. Berdasarkan kriteria ketimpangan Bank Dunia dan sifat Kurva Lorenz, analisis yang paling tepat adalah...",
    "media": {
      "type": "chart_line",
      "title": "Kurva Lorenz Distribusi Pendapatan Wilayah X (%)",
      "caption": "Sumbu horizontal: Kumulatif Penduduk (%); Nilai kurva: Kumulatif Pendapatan (%).",
      "data": {
        "labels": [
          "0%",
          "20%",
          "40%",
          "60%",
          "80%",
          "100%"
        ],
        "values": [
          0,
          4,
          11,
          24,
          46,
          100
        ],
        "unit": "%",
        "yLabel": "Pendapatan (%)"
      }
    },
    "options": [
      "Wilayah mengalami ketimpangan RENDAH karena 20% penduduk terkaya menerima 54% pendapatan nasional",
      "Wilayah mengalami ketimpangan TINGGI (karena 40% termiskin menerima < 12% pendapatan) dan lengkungan kurva semakin menjauh dari garis diagonal berarti Rasio Gini makin mendekati 1",
      "Semakin melengkung Kurva Lorenz menjauh dari garis diagonal, nilai Koefisien Gini akan semakin mendekati 0",
      "Garis kemerataan sempurna terjadi apabila 40% penduduk termiskin hanya menerima 10% total pendapatan",
      "Kriteria Bank Dunia menilai ketimpangan moderat apabila 40% penduduk termiskin menerima kurang dari 12% pendapatan"
    ],
    "answerIndex": 1,
    "formulaHint": "Kriteria Bank Dunia (pangsa 40% termiskin): <12% = Ketimpangan Tinggi; 12%–17% = Sedang; >17% = Rendah. Gini 0 = merata sempurna, Gini 1 = timpang sempurna.",
    "solution": [
      "Dari kurva terlihat 40% penduduk terbawah hanya menerima 11% dari total pendapatan nasional (< 12%).",
      "Menurut kriteria Bank Dunia, pangsa di bawah 12% untuk 40% penduduk termiskin menandakan tingkat ketimpangan TINGGI.",
      "Secara geometris, makin jauh Kurva Lorenz melengkung dari garis diagonal 45 derajat, makin besar area ketimpangan dan makin mendekati 1 nilai Rasio Gini."
    ]
  },
  {
    "id": "k11-cur-06",
    "conceptKey": "g11:bab1:perbandingan-pendapatan-per-kapita-kesejahteraan",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pendapatan Per Kapita Lintas Negara",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan Pendapatan Per Kapita (GNI per kapita dalam USD) empat negara berkembang pada tahun berjalan. Jika Negara P memiliki PDB total Rp18.000 triliun dengan jumlah penduduk 280 juta jiwa sementara Negara Q memiliki PDB total jauh lebih kecil namun penduduknya hanya 6 juta jiwa, kesimpulan paling tepat dari grafik adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan GNI Per Kapita Empat Negara (USD)",
      "caption": "Pendapatan per kapita = Total Pendapatan Nasional ÷ Jumlah Penduduk.",
      "data": {
        "labels": [
          "Negara P",
          "Negara Q",
          "Negara R",
          "Negara S"
        ],
        "values": [
          4800,
          12500,
          3900,
          8200
        ],
        "unit": ""
      }
    },
    "options": [
      "Negara dengan total PDB terbesar selalu otomatis memiliki pendapatan per kapita tertinggi",
      "Negara Q memiliki rata-rata pendapatan per kapita tertinggi (USD 12.500) karena pembagi jumlah penduduknya kecil dibandingkan output ekonominya",
      "Negara R lebih makmur secara rata-rata daripada Negara S karena total penduduk Negara R lebih sedikit",
      "Pendapatan per kapita sudah cukup membuktikan bahwa tidak ada kemiskinan sama sekali di Negara Q",
      "Kenaikan jumlah penduduk yang lebih cepat dari pertumbuhan PDB akan selalu menaikkan pendapatan per kapita"
    ],
    "answerIndex": 1,
    "formulaHint": "Pendapatan Per Kapita = PDB (atau PNB) ÷ Jumlah Penduduk. Negara berpenduduk sedikit bisa memiliki pendapatan per kapita jauh lebih tinggi walau PDB totalnya lebih kecil.",
    "solution": [
      "Pendapatan per kapita adalah rasio antara total pendapatan nasional dan jumlah penduduk.",
      "Oleh sebab itu, Negara Q dengan jumlah penduduk jauh lebih sedikit dapat mencapai pendapatan per kapita USD 12.500 meski total PDB-nya lebih kecil dari Negara P.",
      "Namun pendapatan per kapita hanya nilai rata-rata dan belum mencerminkan pemerataan distribusi pendapatan (Rasio Gini)."
    ]
  },
  {
    "id": "k11-cur-07",
    "conceptKey": "g11:bab1:fungsi-konsumsi-tabungan-mpc-mps-titik-impas",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Fungsi Konsumsi & Tabungan",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Grafik garis berikut memperlihatkan fungsi konsumsi agregat rumah tangga C = 200 + 0,75Y (dalam Rp miliar). Berdasarkan fungsi konsumsi tersebut, berapakah tingkat pendapatan saat rumah tangga mencapai titik impas konsumsi (break-even income, S = 0) serta besarnya tabungan (S) saat pendapatan Y = Rp1.200 miliar?",
    "media": {
      "type": "chart_line",
      "title": "Kurva Fungsi Konsumsi Agregat C = 200 + 0,75Y (Rp Miliar)",
      "caption": "Sumbu horizontal: Pendapatan Nasional (Y dalam Rp Miliar); Garis: Nilai Konsumsi (C).",
      "data": {
        "labels": [
          "Y=0",
          "Y=400",
          "Y=800",
          "Y=1200",
          "Y=1600"
        ],
        "values": [
          200,
          500,
          800,
          1100,
          1400
        ],
        "unit": "",
        "yLabel": "Konsumsi (C)"
      }
    },
    "options": [
      "Titik impas pada Y = Rp400 miliar dan tabungan saat Y = Rp1.200 miliar sebesar Rp200 miliar",
      "Titik impas pada Y = Rp600 miliar dan tabungan saat Y = Rp1.200 miliar sebesar Rp150 miliar",
      "Titik impas pada Y = Rp1.000 miliar dan tabungan saat Y = Rp1.200 miliar sebesar Rp50 miliar",
      "Titik impas pada Y = Rp800 miliar dan tabungan saat Y = Rp1.200 miliar sebesar Rp300 miliar",
      "Titik impas pada Y = Rp800 miliar dan tabungan saat Y = Rp1.200 miliar sebesar Rp100 miliar"
    ],
    "answerIndex": 4,
    "formulaHint": "Fungsi Tabungan: S = -a + (1 - b)Y. Titik impas konsumsi (Y = C atau S = 0): Y_BEP = a ÷ (1 - b).",
    "solution": [
      "Dari C = 200 + 0,75Y diperoleh konsumsi otonom a = 200 dan MPC (b) = 0,75, sehingga MPS = 1 - 0,75 = 0,25 dan fungsi tabungan S = -200 + 0,25Y.",
      "Cari titik impas (Y = C): Y = 200 + 0,75Y → 0,25Y = 200 → Y = Rp800 miliar (terlihat di grafik C = 800 saat Y = 800).",
      "Hitung tabungan saat Y = 1.200: C = 200 + 0,75(1.200) = 1.100, maka S = Y - C = 1.200 - 1.100 = Rp100 miliar."
    ]
  },
  {
    "id": "k11-cur-08",
    "conceptKey": "g11:bab1:transaksi-masuk-vs-dikecualikan-dari-pdb",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Audit Cakupan Penghitungan PDB Nasional",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tidak semua transaksi keuangan yang terjadi sepanjang tahun dimasukkan dalam penghitungan Produk Domestik Bruto (PDB). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Pembelian rumah baru yang dibangun pengembang tahun 2025 masuk dalam penghitungan PDB tahun 2025 sebagai komponen investasi (I).",
        "answer": true,
        "explanation": "Konstruksi perumahan baru mencerminkan output produksi baru pada tahun berjalan dan dicatat di komponen Investasi."
      },
      {
        "text": "Penjualan mobil bekas buatan tahun 2019 yang dibeli kembali pada tahun 2025 nilai kendaraannya langsung ditambahkan penuh ke PDB tahun 2025.",
        "answer": false,
        "explanation": "Barang bekas sudah dihitung pada PDB tahun pembuatannya (2019); hanya jasa komisi makelar/dealer (jika ada) yang dihitung di 2025."
      },
      {
        "text": "Produksi pabrik elektronik milik perusahaan asing (WNA) yang berlokasi di kawasan industri Cikarang tetap dimasukkan dalam PDB Indonesia.",
        "answer": true,
        "explanation": "PDB menganut prinsip batas wilayah geografis (domestik), tanpa memandang kewarganegaraan pemilik pabrik."
      },
      {
        "text": "Pembelian tepung terigu oleh pabrik roti untuk diolah kembali menjadi roti dimasukkan sebagai nilai output akhir terpisah di dalam PDB.",
        "answer": false,
        "explanation": "Tepung yang dibeli pabrik adalah barang antara (intermediate good); memasukkannya terpisah akan menyebabkan penghitungan ganda."
      }
    ],
    "formulaHint": "PDB hanya menghitung nilai pasar barang & jasa AKHIR yang diproduksi BARU di dalam batas wilayah negara pada periode berjalan.",
    "solution": [
      "(1) Benar — Pembelian rumah baru merupakan produksi baru dan masuk komponen Investasi residensial dalam PDB.",
      "(2) Salah — Transaksi barang bekas hanya memindahkan kepemilikan aset lama, bukan menciptakan produksi baru tahun berjalan.",
      "(3) Benar — PDB berbasis batas teritorial negara (semua output yang dihasilkan di wilayah Indonesia, termasuk milik WNA).",
      "(4) Salah — Barang antara tidak dihitung terpisah agar terhindar dari double counting; nilainya sudah tercakup pada harga roti akhir."
    ]
  },
  {
    "id": "k11-cur-09",
    "conceptKey": "g11:bab1:kebijakan-pemerataan-pendapatan-dan-kelemahan-pdb",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kesenjangan Ekonomi & Keterbatasan PDB",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Evaluasilah keterbatasan PDB sebagai ukuran kesejahteraan serta efektivitas instrumen kebijakan pemerataan distribusi pendapatan berikut!",
    "statements": [
      {
        "text": "PDB dapat meningkat pesat meskipun diiringi kerusakan hutan dan polusi berat karena PDB konvensional tidak otomatis mengurangi biaya kerusakan lingkungan.",
        "answer": true,
        "explanation": "Kelemahan utama PDB konvensional adalah mengabaikan eksternalitas lingkungan dan kualitas hidup non-materiil."
      },
      {
        "text": "Penerapan pajak penghasilan progresif yang dipadukan dengan bantuan pendidikan dan kesehatan tepat sasaran bagi kelompok miskin membantu menurunkan Rasio Gini.",
        "answer": true,
        "explanation": "Redistribusi fiskal (pajak progresif + belanja sosial produktif) mempersempit jurang antara kelompok terkaya dan termiskin."
      },
      {
        "text": "Perluasan akses Kredit Usaha Rakyat (KUR) dan pelatihan vokasi bagi UMKM daerah berperan memperbaiki distribusi pendapatan dari sisi pemberdayaan produktif.",
        "answer": true,
        "explanation": "Meningkatkan kapasitas produktif kelompok berpendapatan rendah merupakan solusi struktural penurun ketimpangan."
      },
      {
        "text": "Apabila Koefisien Gini suatu provinsi naik dari 0,34 menjadi 0,46 dalam lima tahun, berarti pemerataan pendapatan di provinsi tersebut semakin membaik.",
        "answer": false,
        "explanation": "Kenaikan Koefisien Gini (mendekati 1) justru menunjukkan ketimpangan pendapatan semakin melebar/memburuk."
      }
    ],
    "formulaHint": "Gini turun mendekati 0 = makin merata; Gini naik mendekati 1 = makin timpang. Kebijakan penurun Gini: pajak progresif, pendidikan/kesehatan, akses modal UMKM.",
    "solution": [
      "(1) Benar — PDB konvensional tidak mengurangkan biaya degradasi lingkungan (sehingga muncul gagasan Green GDP).",
      "(2) Benar — Kombinasi pajak progresif dan transfer layanan dasar adalah instrumen redistribusi fiskal yang efektif.",
      "(3) Benar — Akses permodalan dan keterampilan meningkatkan daya saing serta pendapatan kelompok bawah secara berkelanjutan.",
      "(4) Salah — Kenaikan Gini dari 0,34 ke 0,46 menandakan ketimpangan semakin tinggi, bukan membaik."
    ]
  },
  {
    "id": "k11-cur-10",
    "conceptKey": "g11:bab2:perhitungan-laju-pertumbuhan-ekonomi-pdb-riil",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 2: Pertumbuhan Ekonomi)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan catatan PDB Nominal dan PDB Riil (atas dasar harga konstan) Negara Jaya selama periode 2023–2025. Berdasarkan metode standar ilmu ekonomi, berapakah laju pertumbuhan ekonomi Negara Jaya pada tahun 2025?",
    "media": {
      "type": "table",
      "title": "Data PDB Nominal & PDB Riil Negara Jaya (Rp Triliun)",
      "caption": "Laju pertumbuhan ekonomi riil dihitung dari PDB atas dasar harga konstan (PDB Riil).",
      "headers": [
        "Tahun",
        "PDB Nominal (Rp T)",
        "PDB Riil / Harga Konstan (Rp T)"
      ],
      "rows": [
        [
          "2023",
          "12.600",
          "12.000"
        ],
        [
          "2024",
          "13.860",
          "12.600"
        ],
        [
          "2025",
          "15.246",
          "13.293"
        ]
      ]
    },
    "options": [
      "4,8%",
      "5,0%",
      "5,5%",
      "8,2%",
      "10,0%"
    ],
    "answerIndex": 2,
    "formulaHint": "Laju Pertumbuhan Ekonomi (g) = [(PDB Riil_t - PDB Riil_{t-1}) ÷ PDB Riil_{t-1}] × 100%.",
    "solution": [
      "Gunakan kolom PDB Riil (harga konstan) agar pengaruh inflasi dikeluarkan: PDB Riil 2024 = Rp12.600 T dan PDB Riil 2025 = Rp13.293 T.",
      "Hitung selisih kenaikan: 13.293 - 12.600 = Rp693 triliun.",
      "Hitung persentase pertumbuhan: (693 ÷ 12.600) × 100% = 5,5%. (Angka 10,0% keliru karena dihitung dari PDB Nominal yang masih mengandung inflasi)."
    ]
  },
  {
    "id": "k11-cur-11",
    "conceptKey": "g11:bab2:gdp-deflator-pdb-nominal-vs-pdb-riil",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — PDB Nominal, PDB Riil & GDP Deflator",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut menunjukkan tren PDB Nominal suatu negara dari tahun 2021 hingga 2025 (dalam Rp triliun). Apabila pada tahun 2024 nilai PDB Nominal mencapai Rp15.000 triliun sementara PDB Riilnya sebesar Rp12.500 triliun (tahun dasar 2021 = 100), berapakah nilai GDP Deflator tahun 2024 dan apa artinya?",
    "media": {
      "type": "chart_line",
      "title": "Tren PDB Nominal Negara Makmur (Rp Triliun)",
      "caption": "PDB Nominal mencerminkan perubahan kuantitas output sekaligus kenaikan harga.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          11000,
          12200,
          13600,
          15000,
          16400
        ],
        "unit": " T",
        "yLabel": "PDB Nominal"
      }
    },
    "options": [
      "GDP Deflator = 83,3; artinya terjadi deflasi sebesar 16,7% dibanding tahun dasar",
      "GDP Deflator = 112; artinya harga umum naik rata-rata 12% sejak tahun dasar",
      "GDP Deflator = 125; artinya volume output riil bertambah 25% tanpa inflasi",
      "GDP Deflator = 120; artinya tingkat harga umum seluruh barang/jasa domestik meningkat 20% dibandingkan tahun dasar",
      "GDP Deflator = 150; artinya pertumbuhan ekonomi riil mencapai 50% pada tahun 2024"
    ],
    "answerIndex": 3,
    "formulaHint": "GDP Deflator = (PDB Nominal ÷ PDB Riil) × 100. Selisih dari 100 menunjukkan persentase kenaikan harga kumulatif sejak tahun dasar.",
    "solution": [
      "Masukkan data tahun 2024 ke rumus: GDP Deflator = (15.000 ÷ 12.500) × 100 = 1,2 × 100 = 120.",
      "Karena tahun dasar bernilai 100, angka 120 menunjukkan tingkat harga umum barang/jasa produksi domestik telah naik sebesar 20% sejak tahun dasar."
    ]
  },
  {
    "id": "k11-cur-12",
    "conceptKey": "g11:bab2:lima-tahap-pertumbuhan-ekonomi-rostow",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Tahap Pertumbuhan W.W. Rostow",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menggambarkan tahapan pertumbuhan ekonomi menurut W.W. Rostow (dari masyarakat tradisional menuju masyarakat konsumsi massa tinggi). Ciri paling menonjol saat suatu negara memasuki tahap Lepas Landas (Take-Off) adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Tahapan Pertumbuhan Ekonomi Menurut W.W. Rostow",
      "caption": "Transformasi struktur ekonomi dari agraris tradisional menuju industrialisasi modern.",
      "data": {
        "steps": [
          "Tradisional",
          "Prasyarat Lepas",
          "Take-Off",
          "Dewasa & Massal"
        ]
      }
    },
    "options": [
      "Perekonomian sepenuhnya tertutup, mengandalkan sistem barter, dan tanpa perubahan teknologi",
      "Seluruh penduduk sudah menikmati standar hidup serba otomatis dan sektor manufaktur mulai menyusut",
      "Negara menghapus seluruh peran lembaga perbankan dan ekspor barang manufaktur",
      "Kegiatan produksi kembali ke pertanian subsisten akibat kehabisan bahan bakar fosil",
      "Terjadi lonjakan investasi produktif (melampaui 10% pendapatan nasional), pertumbuhan pesat sektor industri unggulan, dan kerangka kelembagaan politik-ekonomi yang menopang ekspansi berkelanjutan"
    ],
    "answerIndex": 4,
    "formulaHint": "5 Tahap Rostow: (1) Masyarakat Tradisional, (2) Prasyarat Lepas Landas, (3) Lepas Landas (Take-Off: investasi >10% PDB & industri penggerak tumbuh cepat), (4) Menuju Kedewasaan, (5) Konsumsi Massa Tinggi.",
    "solution": [
      "Pada tahap Lepas Landas (Take-Off), hambatan pertumbuhan tradisional berhasil diatasi sehingga pertumbuhan ekonomi menjadi proses yang berlangsung otomatis (self-sustained growth).",
      "Tiga ciri utamanya menurut Rostow: tingkat investasi produktif naik di atas 10% pendapatan nasional, munculnya satu atau lebih sektor manufaktur unggulan berpertumbuhan tinggi, serta dukungan kerangka kelembagaan modern."
    ]
  },
  {
    "id": "k11-cur-13",
    "conceptKey": "g11:bab2:indeks-pembangunan-manusia-ipm-tiga-dimensi",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Indeks Pembangunan Manusia (IPM) Antarwilayah",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut membandingkan capaian Indeks Pembangunan Manusia (IPM / HDI) empat provinsi di Indonesia (skala 0–100). Apabila Provinsi D mencatat pertumbuhan PDB tinggi dari sektor pertambangan namun skor IPM-nya paling tertinggal (66,4), tiga dimensi utama yang harus segera diperbaiki pemerintah daerah untuk mengangkat IPM adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Capaian Indeks Pembangunan Manusia (IPM) Empat Provinsi",
      "caption": "Kategori BPS/UNDP: <60 Rendah, 60–69,9 Sedang, 70–79,9 Tinggi, >=80 Sangat Tinggi.",
      "data": {
        "labels": [
          "Prov A",
          "Prov B",
          "Prov C",
          "Prov D"
        ],
        "values": [
          82.5,
          75.8,
          71.2,
          66.4
        ],
        "unit": ""
      }
    },
    "options": [
      "Jumlah gedung pencakar langit, nilai tukar valas, dan volume ekspor batu bara",
      "Umur panjang & hidup sehat (Angka Harapan Hidup), pengetahuan (Harapan & Rata-rata Lama Sekolah), serta standar hidup layak (pengeluaran riil per kapita)",
      "Banyaknya cabang bank asing, harga saham bursa, dan tarif pajak barang mewah",
      "Jumlah kendaraan bermotor, cadangan devisa pusat, dan suku bunga kredit ekspor",
      "Luas lahan tambang terbuka, jumlah pelabuhan kontainer, dan tarif bea masuk"
    ],
    "answerIndex": 1,
    "formulaHint": "3 Dimensi IPM (UNDP/BPS): (1) Kesehatan (Umur Harapan Hidup), (2) Pendidikan (HLS & RLS), (3) Standar Hidup Layak (Pengeluaran riil per kapita disesuaikan).",
    "solution": [
      "IPM diukur dari tiga dimensi dasar pembangunan manusia: umur panjang dan hidup sehat (kesehatan), pengetahuan (pendidikan), dan standar hidup layak (daya beli riil masyarakat).",
      "Pertumbuhan PDB tambang yang tinggi tidak otomatis menaikkan IPM bila hasilnya tidak diinvestasikan kembali ke fasilitas kesehatan, akses sekolah, dan pemberdayaan ekonomi warga lokal."
    ]
  },
  {
    "id": "k11-cur-14",
    "conceptKey": "g11:bab2:perbandingan-teori-pertumbuhan-klasik-solow-schumpeter",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Pemetaan Tokoh Teori Pertumbuhan Ekonomi",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memuat empat tokoh ekonom terkemuka beserta faktor penggerak utama pertumbuhan ekonomi menurut teorinya. Pasangan tokoh dan gagasan inti yang 100% TEPAT ditunjukkan oleh baris...",
    "media": {
      "type": "table",
      "title": "Pemetaan Tokoh & Faktor Kunci Teori Pertumbuhan Ekonomi",
      "caption": "Cermati perbedaan penekanan teori Klasik, Harrod-Domar, Neoklasik Solow, dan Schumpeter.",
      "headers": [
        "Baris",
        "Tokoh / Aliran",
        "Faktor Penggerak Utama Pertumbuhan"
      ],
      "rows": [
        [
          "(1)",
          "Joseph Schumpeter",
          "Inovasi wirausahawan (produk baru, metode baru, pasar baru)"
        ],
        [
          "(2)",
          "Harrod–Domar",
          "Pembentukan modal/investasi (tabungan & ICOR) sebagai penggerak output"
        ],
        [
          "(3)",
          "Robert Solow (Neoklasik)",
          "Akumulasi modal, tenaga kerja, dan kemajuan teknologi (TFP)"
        ],
        [
          "(4)",
          "Adam Smith (Klasik)",
          "Penghapusan spesialisasi kerja dan larangan total perdagangan bebas"
        ]
      ]
    },
    "options": [
      "(1), (2), dan (4)",
      "(1), (2), dan (3)",
      "(1), (3), dan (4)",
      "(2), (3), dan (4)",
      "(2) dan (4) saja"
    ],
    "answerIndex": 1,
    "formulaHint": "Smith: spesialisasi/pembagian kerja & pasar bebas; Harrod-Domar: investasi/modal; Solow: modal, tenaga kerja & teknologi; Schumpeter: inovasi pengusaha.",
    "solution": [
      "Baris (1) tepat: Schumpeter menekankan peran sentral inovator/wirausaha dalam menciptakan \"creative destruction\" dan pertumbuhan.",
      "Baris (2) tepat: Harrod-Domar menyoroti peran tabungan dan investasi modal dalam memperluas kapasitas produksi.",
      "Baris (3) tepat: Model Neoklasik Solow-Swan menempatkan kemajuan teknologi sebagai pendorong utama pertumbuhan per kapita jangka panjang.",
      "Baris (4) keliru karena Adam Smith justru mendukung pembagian kerja (division of labor) dan kebebasan perdagangan."
    ]
  },
  {
    "id": "k11-cur-15",
    "conceptKey": "g11:bab2:perbedaan-pertumbuhan-vs-pembangunan-ekonomi",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Konsep Dasar Pertumbuhan vs Pembangunan Ekonomi",
    "questionType": "matrix_tf",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai perbedaan antara Pertumbuhan Ekonomi (Economic Growth) dan Pembangunan Ekonomi (Economic Development) berikut!",
    "statements": [
      {
        "text": "Pertumbuhan ekonomi berfokus pada peningkatan output barang dan jasa (PDB riil) secara kuantitatif tanpa selalu melihat pemerataan pendapatan atau perubahan struktur sosial.",
        "answer": true,
        "explanation": "Pertumbuhan ekonomi merupakan indikator kuantitatif kenaikan kapasitas produksi suatu negara."
      },
      {
        "text": "Pembangunan ekonomi mencakup pertumbuhan PDB riil yang disertai perubahan struktural, perbaikan kualitas SDM (pendidikan & kesehatan), serta penurunan kemiskinan.",
        "answer": true,
        "explanation": "Pembangunan ekonomi berdimensi lebih luas (kuantitatif sekaligus kualitatif)."
      },
      {
        "text": "Pertumbuhan ekonomi selalu otomatis menjamin tercapainya pembangunan ekonomi yang merata dan berkelanjutan di seluruh daerah.",
        "answer": false,
        "explanation": "Suatu negara bisa tumbuh secara PDB tetapi gagal dalam pembangunan apabila ketimpangan melebar dan kualitas pendidikan/kesehatan stagnan."
      },
      {
        "text": "Pembangunan berkelanjutan (sustainable development) menuntut pemenuhan kebutuhan generasi sekarang tanpa mengorbankan kemampuan generasi mendatang.",
        "answer": true,
        "explanation": "Pembangunan berkelanjutan menyeimbangkan pilar ekonomi, sosial, dan kelestarian lingkungan."
      }
    ],
    "formulaHint": "Pertumbuhan = kuantitatif (kenaikan PDB riil). Pembangunan = pertumbuhan + transformasi struktur + pemerataan + peningkatan kualitas hidup (IPM).",
    "solution": [
      "(1) Benar — Pertumbuhan ekonomi diukur secara kuantitatif lewat persentase kenaikan PDB riil.",
      "(2) Benar — Pembangunan ekonomi memadukan kenaikan output dengan perubahan struktur ekonomi, IPM, dan pemerataan.",
      "(3) Salah — Pertumbuhan tinggi tanpa pemerataan dan perbaikan layanan dasar belum berarti pembangunan berhasil.",
      "(4) Benar — Definisi klasik pembangunan berkelanjutan (Laporan Brundtland/SDGs) menjaga keberlanjutan antargenerasi."
    ]
  },
  {
    "id": "k11-cur-16",
    "conceptKey": "g11:bab2:bonus-demografi-hilirisasi-dan-middle-income-trap",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Strategi Keluar dari Middle-Income Trap Indonesia",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Indonesia menargetkan menjadi negara berpendapatan tinggi pada 2045 dengan memanfaatkan puncak bonus demografi dan hilirisasi industri. Evaluasilah pernyataan strategi pembangunan berikut!",
    "statements": [
      {
        "text": "Bonus demografi terjadi ketika proporsi penduduk usia produktif (15–64 tahun) jauh lebih besar daripada usia nonproduktif sehingga rasio ketergantungan (dependency ratio) rendah.",
        "answer": true,
        "explanation": "Struktur penduduk usia produktif yang dominan membuka peluang lonjakan tabungan dan pertumbuhan ekonomi."
      },
      {
        "text": "Bonus demografi dapat berubah menjadi beban demografi apabila angkatan kerja mudanya berpendidikan rendah dan tidak terserap lapangan kerja formal.",
        "answer": true,
        "explanation": "Tanpa investasi SDM dan penciptaan lapangan kerja, ledakan usia produktif justru memicu pengangguran massal."
      },
      {
        "text": "Hilirisasi komoditas (mengolah bijih nikel menjadi baterai kendaraan listrik di dalam negeri) meningkatkan nilai tambah domestik dan membantu menghindari middle-income trap.",
        "answer": true,
        "explanation": "Transisi dari ekspor bahan mentah ke manufaktur bernilai tambah tinggi mendorong lonjakan produktivitas dan pendapatan per kapita."
      },
      {
        "text": "Cara terbaik lolos dari jebakan negara berpendapatan menengah (middle-income trap) adalah terus bergantung pada upah buruh murah tanpa melakukan riset teknologi.",
        "answer": false,
        "explanation": "Mengandalkan upah murah justru penyebab utama middle-income trap; jalan keluarnya adalah inovasi, R&D, pendidikan tinggi, dan produktivitas."
      }
    ],
    "formulaHint": "Kunci lolos Middle-Income Trap: peningkatan kualitas SDM, inovasi/R&D, hilirisasi bernilai tambah tinggi, dan kepastian kelembagaan.",
    "solution": [
      "(1) Benar — Rasio ketergantungan rendah memberi ruang akumulasi produktivitas dan tabungan nasional.",
      "(2) Benar — Kualitas pendidikan dan ketersediaan lapangan kerja menentukan apakah bonus demografi menjadi berkah atau bencana.",
      "(3) Benar — Hilirisasi memindahkan rantai nilai tambah ke dalam negeri serta memperluas industri berteknologi.",
      "(4) Salah — Negara terjebak di kelas menengah bila hanya mengandalkan upah murah tanpa lompatan inovasi dan produktivitas."
    ]
  },
  {
    "id": "k11-cur-17",
    "conceptKey": "g11:bab3:perhitungan-tpak-dan-tpt-sakernas-bps",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 3: Ketenagakerjaan)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan hasil Survei Angkatan Kerja Nasional (Sakernas) pada suatu negara (dalam juta jiwa). Berdasarkan data tersebut, berapakah Tingkat Partisipasi Angkatan Kerja (TPAK) dan Tingkat Pengangguran Terbuka (TPT) secara berurutan?",
    "media": {
      "type": "table",
      "title": "Struktur Penduduk Usia Kerja & Ketenagakerjaan (Juta Jiwa)",
      "caption": "Angkatan Kerja = Penduduk Bekerja + Pengangguran Terbuka.",
      "headers": [
        "Kategori Ketenagakerjaan",
        "Jumlah (Juta Jiwa)"
      ],
      "rows": [
        [
          "Penduduk Usia Kerja (15 tahun ke atas)",
          "200"
        ],
        [
          "Penduduk Bekerja",
          "133"
        ],
        [
          "Pengangguran Terbuka",
          "7"
        ],
        [
          "Bukan Angkatan Kerja (Sekolah, IRT, Pensiun)",
          "60"
        ]
      ]
    },
    "options": [
      "TPAK = 66,5% dan TPT = 3,5%",
      "TPAK = 70,0% dan TPT = 3,5%",
      "TPAK = 66,5% dan TPT = 5,0%",
      "TPAK = 70,0% dan TPT = 5,0%",
      "TPAK = 75,0% dan TPT = 5,3%"
    ],
    "answerIndex": 3,
    "formulaHint": "Angkatan Kerja (AK) = Bekerja + Menganggur. TPAK = (AK ÷ Penduduk Usia Kerja) × 100%. TPT = (Menganggur ÷ AK) × 100%.",
    "solution": [
      "Hitung jumlah Angkatan Kerja (AK): 133 juta + 7 juta = 140 juta jiwa.",
      "Hitung TPAK: (140 ÷ 200) × 100% = 70,0%.",
      "Hitung TPT: (7 ÷ 140) × 100% = 5,0% (pembaginya adalah Angkatan Kerja 140 juta, bukan seluruh penduduk usia kerja 200 juta)."
    ]
  },
  {
    "id": "k11-cur-18",
    "conceptKey": "g11:bab3:pengangguran-struktural-skill-mismatch-pendidikan",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip BPS / UTBK Ekonomi — TPT Menurut Jenjang Pendidikan",
    "source_url": "https://www.bps.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menggambarkan Tingkat Pengangguran Terbuka (TPT) berdasarkan jenjang pendidikan tertinggi yang ditamatkan (dalam persen). Tingginya TPT pada lulusan SMK/SMA dibandingkan lulusan SD terutama mencerminkan jenis pengangguran dan kebijakan solusi paling relevan berupa...",
    "media": {
      "type": "chart_bar",
      "title": "Tingkat Pengangguran Terbuka (TPT) per Jenjang Pendidikan (%)",
      "caption": "Ilustrasi pola ketimpangan kompetensi lulusan dengan kebutuhan industri (data Sakernas).",
      "data": {
        "labels": [
          "SD/Bawah",
          "SMP",
          "SMA",
          "SMK",
          "Univ"
        ],
        "values": [
          2.5,
          4.4,
          7.1,
          8.9,
          5.2
        ],
        "unit": "%"
      }
    },
    "options": [
      "Pengangguran musiman yang diatasi dengan menunda jadwal kelulusan sekolah menengah",
      "Pengangguran struktural (skill mismatch) yang diatasi melalui revitalisasi kurikulum vokasi link-and-match industri, pemagangan, dan sertifikasi kompetensi",
      "Pengangguran friksional yang diatasi dengan melarang lulusan SMK melamar pekerjaan di sektor formal",
      "Pengangguran siklikal yang semata disebabkan turunnya curah hujan di musim kemarau",
      "Pengangguran sukarela karena seluruh lulusan SMK menolak bekerja di bidang teknik"
    ],
    "answerIndex": 1,
    "formulaHint": "Pengangguran Struktural muncul akibat ketidaksesuaian (mismatch) antara keterampilan pencari kerja dengan kompetensi yang dibutuhkan industri modern.",
    "solution": [
      "Lulusan SD cenderung segera menerima pekerjaan informal apa saja sehingga TPT-nya rendah, sedangkan lulusan SMK/SMA mengincar pekerjaan formal namun sering menghadapi ketidaksesuaian keahlian dengan tuntutan teknologi industri.",
      "Fenomena ketidakcocokan kompetensi ini merupakan Pengangguran Struktural.",
      "Solusi struktural paling tepat adalah penyelarasan kurikulum vokasi dengan industri (link and match), program magang bersertifikat, dan pelatihan ulang (reskilling)."
    ]
  },
  {
    "id": "k11-cur-19",
    "conceptKey": "g11:bab3:kurva-pasar-tenaga-kerja-dampak-upah-minimum",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Analisis Kurva Upah Minimum (UMP)",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Kurva pasar tenaga kerja berikut mengilustrasikan kebijakan pemerintah menetapkan Upah Minimum Provinsi (UMP) sebagai batas bawah upah (price floor) di atas tingkat upah keseimbangan pasar kompetitif E1. Analisis mikroekonomi yang paling tepat mengenai dampak penetapan UMP jauh di atas keseimbangan produktivitas lokal adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Kebijakan Upah Minimum (Price Floor) di Pasar Tenaga Kerja",
      "caption": "Sumbu vertikal: Tingkat Upah (W); Sumbu horizontal: Jumlah Tenaga Kerja (L).",
      "data": {
        "xLabel": "Tenaga Kerja (L)",
        "yLabel": "Tingkat Upah (W)",
        "shift": "floor",
        "eq1Label": "E1 (We; Le)",
        "policyLabel": "UMP (Price Floor)"
      }
    },
    "options": [
      "Menjamin 100% angkatan kerja langsung terserap pada sektor formal tanpa memengaruhi biaya produksi perusahaan",
      "Menciptakan kelangkaan tenaga kerja (shortage) karena jumlah perusahaan yang merekrut melonjak jauh melampaui pencari kerja",
      "Menurunkan jumlah orang yang bersedia melamar pekerjaan karena tingkat upah yang ditawarkan terlalu tinggi",
      "Meningkatkan pendapatan pekerja yang tetap terserap, namun pada pasar kompetitif dapat menimbulkan surplus pencari kerja (pengangguran) jika perusahaan mengurangi permintaan tenaga kerja atau beralih ke otomatisasi",
      "Menggeser kurva permintaan tenaga kerja otomatis ke kanan tanpa peningkatan produktivitas pekerja"
    ],
    "answerIndex": 3,
    "formulaHint": "UMP bekerja seperti Harga Dasar (Price Floor) di pasar tenaga kerja: W_min > We menyebabkan penawaran tenaga kerja (Ls) > permintaan tenaga kerja (Ld) → surplus tenaga kerja (pengangguran).",
    "solution": [
      "Di atas upah keseimbangan We, lebih banyak orang terdorong masuk ke pasar kerja (Ls meningkat), sementara perusahaan berbiaya sensitif cenderung mengerem perekrutan (Ld menurun).",
      "Selisih Ls - Ld menimbulkan kelebihan penawaran tenaga kerja (pengangguran) pada sektor berproduktivitas rendah, meski pekerja yang tetap bekerja memperoleh perlindungan daya beli lebih baik.",
      "Oleh karena itu, penetapan UMP perlu diimbangi dengan peningkatan produktivitas tenaga kerja dan dukungan bagi UMKM padat karya."
    ]
  },
  {
    "id": "k11-cur-20",
    "conceptKey": "g11:bab3:klasifikasi-empat-jenis-pengangguran-dan-solusi",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Identifikasi Jenis Pengangguran & Kebijakan Penanganan",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Tabel berikut memuat empat kasus individu yang sedang tidak bekerja di berbagai daerah. Pasangan jenis pengangguran untuk Kasus 1, 2, 3, dan 4 secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Empat Kasus Pengangguran di Pasar Kerja Indonesia",
      "caption": "Klasifikasikan berdasarkan penyebab utama: Friksional, Struktural, Siklikal, atau Musiman.",
      "headers": [
        "Kasus",
        "Deskripsi Kondisi Pencari Kerja"
      ],
      "rows": [
        [
          "Kasus 1",
          "Dita baru lulus kuliah dan menganggur 2 bulan sambil menyeleksi tawaran kerja terbaik"
        ],
        [
          "Kasus 2",
          "Buruh pemetik kopi tidak bekerja selama 3 bulan jeda antara musim panen dan masa tanam"
        ],
        [
          "Kasus 3",
          "Karyawan pabrik ekspor terkena PHK karena ekonomi global mengalami resesi dan pesanan anjlok"
        ],
        [
          "Kasus 4",
          "Penjaga loket tol kehilangan pekerjaan akibat penerapan penuh sistem pembayaran nirsentuh (e-Toll)"
        ]
      ]
    },
    "options": [
      "Struktural, Siklikal, Musiman, dan Friksional",
      "Friksional, Siklikal, Struktural, dan Musiman",
      "Siklikal, Musiman, Friksional, dan Struktural",
      "Musiman, Friksional, Struktural, dan Siklikal",
      "Friksional, Musiman, Siklikal, dan Struktural"
    ],
    "answerIndex": 4,
    "formulaHint": "Friksional = jeda mencari kerja lebih baik; Musiman = jeda musim panen/iklim; Siklikal = resesi/lesunya ekonomi; Struktural = perubahan teknologi/struktur industri.",
    "solution": [
      "Kasus 1 (lulusan baru sedang mencari kecocokan kerja terbaik dalam jeda singkat) = Pengangguran Friksional.",
      "Kasus 2 (berhenti kerja di luar musim panen kopi) = Pengangguran Musiman.",
      "Kasus 3 (PHK akibat resesi ekonomi global dan merosotnya permintaan agregat) = Pengangguran Siklikal (Konjungtur).",
      "Kasus 4 (digantikan otomatisasi teknologi e-Toll) = Pengangguran Struktural."
    ]
  },
  {
    "id": "k11-cur-21",
    "conceptKey": "g11:bab3:alur-peningkatan-kualitas-sdm-vokasi-sertifikasi",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Ekosistem Pelatihan Kerja & Produktivitas SDM",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan kebijakan pasar tenaga kerja aktif (Active Labor Market Policy) untuk meningkatkan daya saing tenaga kerja Indonesia di era digital. Dampak jangka menengah paling langsung dari alur tersebut terhadap perekonomian adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Alur Peningkatan Kualitas & Daya Serap Tenaga Kerja",
      "caption": "Integrasi pelatihan vokasi, sertifikasi BNSP, dan portal bursa kerja digital.",
      "data": {
        "steps": [
          "Pelatihan BLK",
          "Sertifikasi BNSP",
          "Bursa Kerja SIAP",
          "Produktivitas Naik"
        ]
      }
    },
    "options": [
      "Memaksa seluruh pekerja sektor industri berpindah kembali ke pertanian tradisional",
      "Menghilangkan kebutuhan perusahaan terhadap investasi mesin dan teknologi produksi",
      "Menurunkan tingkat upah riil pekerja terampil karena sertifikasi membuat kompetensi seragam",
      "Mempersempit kesenjangan informasi bursa kerja dan menaikkan produktivitas pekerja sehingga pengangguran struktural serta friksional menurun",
      "Menghapus seluruh jenis pengangguran musiman di sektor perkebunan dan pariwisata"
    ],
    "answerIndex": 3,
    "formulaHint": "Pelatihan + Sertifikasi menekan pengangguran struktural; Bursa kerja digital (informasi lowongan) menekan pengangguran friksional.",
    "solution": [
      "Pelatihan di BLK/Prakerja dan sertifikasi kompetensi BNSP meningkatkan keterampilan sesuai kebutuhan pasar kerja (menekan pengangguran struktural).",
      "Integrasi portal bursa kerja mempercepat pertemuan pencari kerja dengan perusahaan yang tepat (menekan pengangguran friksional).",
      "Kenaikan produktivitas tenaga kerja memungkinkan dunia usaha membayar upah lebih baik sekaligus mendorong pertumbuhan PDB."
    ]
  },
  {
    "id": "k11-cur-22",
    "conceptKey": "g11:bab3:perbandingan-sistem-upah-waktu-satuan-bonus-indeks",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Sistem Pengupahan Modern di Industri",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perusahaan menerapkan sistem pengupahan berbeda sesuai sifat pekerjaan agar produktivitas dan keadilan terjaga. Berdasarkan tabel berikut, kelemahan potensial yang perlu diantisipasi manajemen apabila menerapkan Sistem Upah Satuan (Piece Rate) secara murni pada lini jahit garmen adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Empat Sistem Pengupahan di Dunia Usaha",
      "caption": "Pemilihan sistem upah memengaruhi kualitas output dan motivasi pekerja.",
      "headers": [
        "Sistem Upah",
        "Dasar Perhitungan",
        "Contoh Profesi"
      ],
      "rows": [
        [
          "Upah Menurut Waktu",
          "Jam / hari / bulan kerja",
          "Staf administrasi & guru"
        ],
        [
          "Upah Menurut Satuan",
          "Jumlah unit produk selesai",
          "Penjahit garmen & pelinting"
        ],
        [
          "Upah Komisi / Bonus",
          "Persentase target penjualan / laba",
          "Agen properti & tenaga penjualan"
        ],
        [
          "Upah Indeks",
          "Disesuaikan indeks biaya hidup (IHK)",
          "Pegawai kontrak jangka panjang"
        ]
      ]
    },
    "options": [
      "Penghasilan pekerja otomatis sama rata antara pekerja cepat dan pekerja lambat",
      "Pekerja sama sekali tidak memiliki motivasi untuk bekerja lebih cepat dan produktif",
      "Biaya upah per unit menjadi tidak terukur dan selalu meningkat saat jumlah produksi nol",
      "Sistem upah satuan melarang perusahaan menetapkan standar jam istirahat pekerja",
      "Pekerja cenderung mengejar kuantitas unit sebanyak mungkin sehingga mutu jahitan berisiko turun jika tidak disertai pengawasan kualitas (quality control)"
    ],
    "answerIndex": 4,
    "formulaHint": "Upah Satuan memicu kecepatan output tinggi, namun rentan mengorbankan kualitas/keselamatan kerja sehingga wajib dibarengi inspeksi mutu (QC).",
    "solution": [
      "Pada sistem upah menurut satuan (piece rate), penghasilan berbanding lurus dengan jumlah potong/unit yang diselesaikan.",
      "Keunggulannya adalah memacu pekerja rajin berproduksi cepat; namun kelemahan utamanya ialah risiko pekerja terburu-buru hingga kualitas produk menurun atau terjadi kelelahan kerja.",
      "Oleh karena itu, perusahaan wajib menerapkan quality control ketat agar hanya produk memenuhi standar yang dihitung."
    ]
  },
  {
    "id": "k11-cur-23",
    "conceptKey": "g11:bab3:gig-economy-setengah-menganggur-jaminan-sosial",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Gig Economy & Perlindungan Pekerja Digital",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pertumbuhan ekonomi platform melahirkan jutaan pekerja gig economy (mitra pengemudi daring, kurir aplikasi, dan pekerja lepas digital). Evaluasilah kebenaran pernyataan ketenagakerjaan modern berikut!",
    "statements": [
      {
        "text": "Seorang pekerja lepas yang hanya mendapat order rata-rata 18 jam per minggu dan masih aktif mencari tambahan pekerjaan termasuk kategori setengah menganggur (underemployed).",
        "answer": true,
        "explanation": "BPS mengategorikan penduduk bekerja di bawah jam kerja normal (<35 jam/minggu) yang masih mencari/bersedia menerima pekerjaan tambahan sebagai setengah menganggur."
      },
      {
        "text": "Fleksibilitas waktu merupakan daya tarik utama gig economy, namun tantangan utamanya adalah ketidakpastian pendapatan harian dan terbatasnya perlindungan jaminan sosial otomatis dari pemberi kerja.",
        "answer": true,
        "explanation": "Karena berstatus kemitraan (bukan karyawan tetap), pekerja gig perlu mendaftar BPJS Ketenagakerjaan segmen Bukan Penerima Upah (BPU) secara mandiri."
      },
      {
        "text": "Seluruh mitra pengemudi ojek daring otomatis dicatat BPS sebagai pengangguran terbuka karena tidak menerima slip gaji bulanan dari kantor.",
        "answer": false,
        "explanation": "Selama bekerja minimal 1 jam berturut-turut dalam seminggu terakhir dengan maksud memperoleh penghasilan, mereka dicatat sebagai penduduk BEKERJA (sektor informal)."
      },
      {
        "text": "Kepesertaan Jaminan Kecelakaan Kerja (JKK) dan Jaminan Kematian (JKM) bagi pekerja informal/gig membantu mencegah keluarga jatuh miskin saat terjadi musibah kerja.",
        "answer": true,
        "explanation": "JKK dan JKM merupakan jaring pengaman finansial vital bagi pekerja sektor informal/BPU berisiko tinggi di jalan raya."
      }
    ],
    "formulaHint": "Setengah Menganggur = bekerja <35 jam/minggu & masih mencari kerja tambahan. Pekerja gig masuk kategori bekerja informal (BPU).",
    "solution": [
      "(1) Benar — Jam kerja kurang dari 35 jam/minggu disertai keinginan menambah jam kerja memenuhi definisi setengah menganggur.",
      "(2) Benar — Pekerja gig memperoleh fleksibilitas tetapi menghadapi fluktuasi pendapatan dan celah proteksi ketenagakerjaan.",
      "(3) Salah — Mitra platform daring yang aktif menarik pesanan tetap dihitung sebagai penduduk bekerja di sektor informal, bukan pengangguran terbuka.",
      "(4) Benar — Program JKK dan JKM BPJS Ketenagakerjaan segmen BPU melindungi pekerja informal dari risiko ekonomi akibat kecelakaan kerja."
    ]
  },
  {
    "id": "k11-cur-24",
    "conceptKey": "g11:bab3:bukan-angkatan-kerja-vs-pengangguran-terselubung",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Angkatan Kerja & Pengangguran Terselubung",
    "source_url": "https://www.bps.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai klasifikasi Angkatan Kerja, Bukan Angkatan Kerja, dan Pengangguran Terselubung berikut!",
    "statements": [
      {
        "text": "Siswa SMA kelas XI berusia 17 tahun yang fokus bersekolah penuh waktu dan tidak sedang bekerja maupun mencari kerja masuk kelompok Bukan Angkatan Kerja.",
        "answer": true,
        "explanation": "Penduduk usia kerja yang sedang bersekolah penuh, mengurus rumah tangga, atau penerima pendapatan/pensiun tidak masuk Angkatan Kerja."
      },
      {
        "text": "Sawah seluas 0,5 hektare yang idealnya cukup dikerjakan 2 orang namun dikerjakan 5 anggota keluarga sehingga produktivitas tambahan orang ke-3 hingga ke-5 hampir nol merupakan contoh pengangguran terselubung (disguised unemployment).",
        "answer": true,
        "explanation": "Pengangguran terselubung terjadi ketika kelebihan tenaga kerja membuat produk marjinal pekerja tambahan mendekati nol."
      },
      {
        "text": "Seorang lulusan sarjana teknik mesin yang bekerja sebagai kasir paruh waktu dengan jam kerja 15 jam/minggu merupakan contoh kesesuaian penuh antara pendidikan dan pekerjaan.",
        "answer": false,
        "explanation": "Kondisi tersebut mencerminkan mismatch kompetensi sekaligus potensi setengah menganggur/pengangguran terselubung."
      },
      {
        "text": "Pensiunan ASN berusia 62 tahun yang hidup dari uang pensiun dan tidak lagi mencari pekerjaan termasuk kategori pengangguran terbuka.",
        "answer": false,
        "explanation": "Pensiunan yang tidak bekerja dan tidak mencari kerja termasuk kelompok Bukan Angkatan Kerja, bukan pengangguran terbuka."
      }
    ],
    "formulaHint": "Bukan Angkatan Kerja = sekolah, mengurus rumah tangga, pensiunan/tidak cari kerja. Pengangguran Terselubung = bekerja tetapi tidak optimal (MP ≈ 0).",
    "solution": [
      "(1) Benar — Pelajar penuh waktu usia 15+ tahun tergolong penduduk usia kerja tetapi Bukan Angkatan Kerja.",
      "(2) Benar — Kelebihan tenaga kerja pada lahan/kantor sempit sehingga penambahan pekerja tidak menaikkan output adalah ciri pengangguran terselubung.",
      "(3) Salah — Bekerja jauh di bawah kualifikasi dan jam kerja normal menunjukkan ketidakcocokan kompetensi (underutilization).",
      "(4) Salah — Pensiunan yang tidak aktif mencari kerja masuk Bukan Angkatan Kerja, bukan pengangguran terbuka."
    ]
  },
  {
    "id": "k11-cur-25",
    "conceptKey": "g11:bab4:indeks-harga-agregatif-sederhana-kebutuhan-pokok",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Indeks Harga)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut memuat daftar harga empat komoditas kebutuhan pokok pada tahun dasar (P0) dan tahun berjalan (Pn). Berdasarkan metode Indeks Harga Agregatif Tidak Tertimbang (Sederhana), nilai indeks harga dan persentase kenaikan rata-rata harga keranjang barang tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Daftar Harga Empat Komoditas Pokok (Rupiah/kg atau liter)",
      "caption": "Perbandingan harga pada tahun dasar (P0) dan tahun berjalan (Pn).",
      "headers": [
        "Komoditas",
        "Harga Tahun Dasar (P0)",
        "Harga Tahun Berjalan (Pn)"
      ],
      "rows": [
        [
          "Beras Medium",
          "Rp12.000",
          "Rp13.500"
        ],
        [
          "Minyak Goreng",
          "Rp15.000",
          "Rp16.500"
        ],
        [
          "Gula Pasir",
          "Rp13.000",
          "Rp15.000"
        ],
        [
          "Telur Ayam",
          "Rp20.000",
          "Rp21.000"
        ]
      ]
    },
    "options": [
      "IA = 108,5 (harga naik 8,5%)",
      "IA = 110,0 (harga naik 10,0%)",
      "IA = 111,5 (harga naik 11,5%)",
      "IA = 112,0 (harga naik 12,0%)",
      "IA = 115,0 (harga naik 15,0%)"
    ],
    "answerIndex": 1,
    "formulaHint": "Indeks Agregatif Sederhana: IA = (ΣPn ÷ ΣP0) × 100.",
    "solution": [
      "Jumlahkan seluruh harga tahun dasar (ΣP0): 12.000 + 15.000 + 13.000 + 20.000 = Rp60.000.",
      "Jumlahkan seluruh harga tahun berjalan (ΣPn): 13.500 + 16.500 + 15.000 + 21.000 = Rp66.000.",
      "Hitung indeks harga: IA = (66.000 ÷ 60.000) × 100 = 110,0. Artinya harga keranjang barang naik sebesar 110 - 100 = 10,0%."
    ]
  },
  {
    "id": "k11-cur-26",
    "conceptKey": "g11:bab4:perhitungan-indeks-laspeyres-dan-paasche",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Indeks Harga Laspeyres & Paasche",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut mencatat harga (dalam ribu rupiah) dan kuantitas konsumsi tiga barang kebutuhan rumah tangga pada tahun dasar (P0, Q0) dan tahun berjalan (Pn, Qn). Berapakah nilai Indeks Harga Laspeyres (IL) dan Indeks Harga Paasche (IP) secara berurutan?",
    "media": {
      "type": "table",
      "title": "Data Harga (Ribu Rp) & Kuantitas Tiga Komoditas Rumah Tangga",
      "caption": "Laspeyres menimbang dengan kuantitas tahun dasar (Q0); Paasche menimbang dengan kuantitas tahun berjalan (Qn).",
      "headers": [
        "Barang",
        "P0",
        "Q0",
        "Pn",
        "Qn"
      ],
      "rows": [
        [
          "Barang A",
          "10",
          "20",
          "12",
          "25"
        ],
        [
          "Barang B",
          "20",
          "10",
          "22",
          "10"
        ],
        [
          "Barang C",
          "10",
          "10",
          "14",
          "5"
        ]
      ]
    },
    "options": [
      "IL = 118 dan IP = 120",
      "IL = 116 dan IP = 114",
      "IL = 120 dan IP = 118",
      "IL = 122 dan IP = 120",
      "IL = 125 dan IP = 118"
    ],
    "answerIndex": 2,
    "formulaHint": "IL = (ΣPn·Q0 ÷ ΣP0·Q0) × 100; IP = (ΣPn·Qn ÷ ΣP0·Qn) × 100.",
    "solution": [
      "Hitung untuk Laspeyres (pakai Q0): ΣP0·Q0 = (10×20) + (20×10) + (10×10) = 200 + 200 + 100 = 500; ΣPn·Q0 = (12×20) + (22×10) + (14×10) = 240 + 220 + 140 = 600. Maka IL = (600 ÷ 500) × 100 = 120.",
      "Hitung untuk Paasche (pakai Qn): ΣP0·Qn = (10×25) + (20×10) + (10×5) = 250 + 200 + 50 = 500; ΣPn·Qn = (12×25) + (22×10) + (14×5) = 300 + 220 + 70 = 590. Maka IP = (590 ÷ 500) × 100 = 118.",
      "Terlihat IP (118) lebih kecil daripada IL (120) karena konsumen mengurangi pembelian Barang C yang naik paling mahal (efek substitusi)."
    ]
  },
  {
    "id": "k11-cur-27",
    "conceptKey": "g11:bab4:grafik-ihk-laju-inflasi-tahunan-dan-klasifikasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip BPS / UTBK Ekonomi — Kalkulasi Laju Inflasi dari IHK",
    "source_url": "https://www.bps.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut memperlihatkan pergerakan Indeks Harga Konsumen (IHK) suatu negara pada tahun 2021 hingga 2025. Berdasarkan data IHK tersebut, berapakah laju inflasi tahun 2024 serta termasuk kategori keparahan inflasi apakah?",
    "media": {
      "type": "chart_line",
      "title": "Tren Indeks Harga Konsumen (IHK) Tahun 2021–2025",
      "caption": "Tahun dasar 2021 = 100; inflasi tahunan dihitung relatif terhadap IHK tahun sebelumnya.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          100,
          105,
          110,
          115.5,
          120
        ],
        "unit": "",
        "yLabel": "IHK"
      }
    },
    "options": [
      "5,5% — Inflasi Sedang",
      "15,5% — Inflasi Sedang",
      "4,8% — Inflasi Ringan",
      "5,0% — Inflasi Ringan",
      "5,5% — Inflasi Ringan"
    ],
    "answerIndex": 3,
    "formulaHint": "Laju Inflasi_t = [(IHK_t - IHK_{t-1}) ÷ IHK_{t-1}] × 100%. Ringan: <10%; Sedang: 10%–30%; Berat: 30%–100%; Hiperinflasi: >100%.",
    "solution": [
      "Ambil IHK tahun 2023 = 110 dan IHK tahun 2024 = 115,5.",
      "Hitung selisih: 115,5 - 110 = 5,5 poin indeks.",
      "Bagi dengan IHK tahun sebelumnya (110): (5,5 ÷ 110) × 100% = 5,0%. Karena berada di bawah 10% per tahun, maka termasuk Inflasi Ringan."
    ]
  },
  {
    "id": "k11-cur-28",
    "conceptKey": "g11:bab4:kurva-ad-as-demand-pull-inflation",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Demand-Pull Inflation",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Kurva makroekonomi AD–AS berikut memperlihatkan pergeseran Kurva Permintaan Agregat ke kanan (AD1 → AD2) ketika kapasitas produksi nasional mendekati tingkat kesempatan kerja penuh (full employment). Fenomena inflasi yang digambarkan kurva tersebut beserta pemicu utamanya adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pergeseran Permintaan Agregat (AD1 → AD2) pada Kurva AD–AS",
      "caption": "E1 adalah keseimbangan makro awal; E2 adalah keseimbangan baru dengan tingkat harga lebih tinggi.",
      "data": {
        "xLabel": "Output Riil / PDB (Y)",
        "yLabel": "Tingkat Harga (P)",
        "shift": "demand_right",
        "eq1Label": "E1 (Y1; P1)",
        "eq2Label": "E2 (Y2; P2)"
      }
    },
    "options": [
      "Demand-Pull Inflation (inflasi tarikan permintaan), dipicu lonjakan belanja agregat konsumsi, investasi, atau ekspansi moneter yang melampaui kapasitas pasokan barang",
      "Cost-Push Inflation (inflasi dorongan biaya), dipicu kenaikan tajam harga minyak mentah dunia dan upah buruh",
      "Imported Deflation, dipicu masuknya barang impor murah dalam jumlah besar",
      "Stagflasi parah, ditandai kenaikan harga barang sekaligus anjloknya output PDB riil",
      "Inflasi inti negatif akibat turunnya permintaan kredit konsumsi rumah tangga"
    ],
    "answerIndex": 0,
    "formulaHint": "AD geser kanan (AD1 → AD2) = Demand-Pull Inflation (P naik, Y naik). AS geser kiri (AS1 → AS2) = Cost-Push Inflation / Stagflasi (P naik, Y turun).",
    "solution": [
      "Pergeseran kurva permintaan agregat ke kanan (D1/AD1 → D2/AD2) menunjukkan belanja agregat masyarakat, swasta, atau pemerintah melonjak melebihi kapasitas pasokan (too much money chasing too few goods).",
      "Akibatnya tingkat harga umum naik (P1 → P2) bersamaan dengan ekspansi output riil (Y1 → Y2) — inilah ciri khas Demand-Pull Inflation."
    ]
  },
  {
    "id": "k11-cur-29",
    "conceptKey": "g11:bab4:kurva-ad-as-cost-push-inflation-dan-stagflasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Guncangan Pasokan Pangan & Energi (Stagflasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Gangguan iklim El Nino dan konflik geopolitik menyebabkan lonjakan harga pupuk, energi, serta tarif logistik global secara bersamaan sehingga Kurva Penawaran Agregat (AS) bergeser ke kiri atas (AS1 → AS2) seperti gambar berikut. Risiko makroekonomi ganda (stagflasi) yang tercermin dari perpindahan E1 ke E2 adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Guncangan Biaya Produksi (Cost-Push Inflation: AS1 → AS2)",
      "caption": "Biaya input melonjak menggeser kurva penawaran agregat ke kiri atas.",
      "data": {
        "xLabel": "Output Riil / PDB (Y)",
        "yLabel": "Tingkat Harga (P)",
        "shift": "supply_left",
        "eq1Label": "E1 (Y1; P1)",
        "eq2Label": "E2 (Y2; P2)"
      }
    },
    "options": [
      "Tingkat harga turun bersamaan dengan turunnya pengangguran",
      "Output riil meningkat pesat diikuti kestabilan harga kebutuhan pokok",
      "Permintaan agregat melonjak melampaui kapasitas penuh pabrik domestik",
      "Nilai tukar Rupiah otomatis menguat tajam karena biaya logistik naik",
      "Tingkat harga umum melonjak (inflasi) sementara output riil menyusut (stagnasi & kenaikan pengangguran)"
    ],
    "answerIndex": 4,
    "formulaHint": "Cost-Push Inflation (AS bergeser ke kiri) → P naik (Inflasi) + Y turun (Stagnasi/Pengangguran naik) = Stagflasi.",
    "solution": [
      "Lonjakan biaya energi, pupuk, dan logistik meningkatkan ongkos produksi seluruh perusahaan sehingga penawaran agregat menyusut (AS1 → AS2).",
      "Pada titik E2 yang baru, harga barang umum naik lebih tinggi (P2 > P1) sekaligus volume output riil nasional turun (Y2 < Y1).",
      "Kombinasi inflasi tinggi dan perlambatan ekonomi/pengangguran tinggi inilah yang disebut Stagflasi."
    ]
  },
  {
    "id": "k11-cur-30",
    "conceptKey": "g11:bab4:teori-kuantitas-uang-irving-fisher-mv-pt",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / OSN Ekonomi — Teori Kuantitas Uang Irving Fisher",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut menunjukkan kondisi variabel moneter suatu wilayah menurut persamaan pertukaran Irving Fisher (M × V = P × T). Apabila jumlah uang beredar (M) dinaikkan sebesar 25% dari Rp100 miliar menjadi Rp125 miliar sementara kecepatan peredaran uang (V) dan volume transaksi barang (T) diasumsikan tetap, berapakah tingkat harga umum baru (P2)?",
    "media": {
      "type": "table",
      "title": "Parameter Persamaan Kuantitas Uang Irving Fisher (M × V = P × T)",
      "caption": "Asumsi Klasik: dalam jangka pendek V dan T dianggap konstan pada kapasitas penuh.",
      "headers": [
        "Variabel",
        "Periode Awal (1)",
        "Periode Baru (2)"
      ],
      "rows": [
        [
          "Jumlah Uang Beredar (M)",
          "Rp100 miliar",
          "Rp125 miliar"
        ],
        [
          "Kecepatan Peredaran Uang (V)",
          "6 kali",
          "6 kali"
        ],
        [
          "Volume Transaksi Barang (T)",
          "300 juta unit",
          "300 juta unit"
        ],
        [
          "Tingkat Harga Umum (P)",
          "Rp2.000/unit",
          "P2 = ..."
        ]
      ]
    },
    "options": [
      "Rp2.125/unit",
      "Rp2.250/unit",
      "Rp2.400/unit",
      "Rp2.500/unit",
      "Rp2.750/unit"
    ],
    "answerIndex": 3,
    "formulaHint": "Irving Fisher: M × V = P × T → P = (M × V) ÷ T. Bila V dan T tetap, persentase kenaikan P sama persis dengan persentase kenaikan M.",
    "solution": [
      "Substitusikan nilai periode 2 ke persamaan M × V = P × T: Rp125.000.000.000 × 6 = P2 × 300.000.000.",
      "Hitung ruas kiri: Rp750.000.000.000 = P2 × 300.000.000.",
      "Hitung P2: Rp750.000.000.000 ÷ 300.000.000 = Rp2.500/unit (naik tepat 25% dari Rp2.000, proporsional terhadap kenaikan M sebesar 25%)."
    ]
  },
  {
    "id": "k11-cur-31",
    "conceptKey": "g11:bab4:disagregasi-inflasi-core-volatile-food-administered",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Komponen Inflasi Pangan (Volatile Food) & TPID",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan laju inflasi tahunan (YoY) tiga komponen utama inflasi di Indonesia: Inflasi Inti (Core), Harga Diatur Pemerintah (Administered Prices), dan Pangan Bergejolak (Volatile Food). Melihat lonjakan paling tajam pada Volatile Food (8,4%), strategi pengendalian inflasi paling tepat sasaran adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Disagregasi Laju Inflasi Tahunan Menurut Komponen (%)",
      "caption": "Data ilustrasi pemantauan komponen IHK Bank Indonesia dan BPS.",
      "data": {
        "labels": [
          "Inflasi Inti",
          "Administered",
          "Volatile Food"
        ],
        "values": [
          1.9,
          2.6,
          8.4
        ],
        "unit": "%"
      }
    },
    "options": [
      "Menghapus seluruh subsidi listrik dan menaikkan harga BBM bersubsidi bersamaan",
      "Menaikkan tarif pajak penghasilan pegawai negeri sebesar 20% secara mendadak",
      "Melarang seluruh petani menjual hasil panen ke luar kabupaten selama satu tahun penuh",
      "Mencetak uang kartal baru secara besar-besaran agar daya beli konsumen meningkat",
      "Memperkuat operasi pasar pangan, kelancaran distribusi antardaerah (TPIP/TPID), cadangan beras pemerintah, dan gerakan tanam komoditas hortikultura"
    ],
    "answerIndex": 4,
    "formulaHint": "Inflasi Volatile Food (beras, cabai, bawang) bersumber dari gangguan pasokan & distribusi → diatasi lewat operasi pasar, kelancaran logistik (TPIP/TPID), & produktivitas pangan.",
    "solution": [
      "Inflasi Inti (1,9%) dan Administered Prices (2,6%) masih sangat terkendali, sedangkan sumber lonjakan utama adalah Volatile Food (8,4%) seperti beras, cabai, dan bawang.",
      "Karena penyebabnya adalah guncangan pasokan dan hambatan distribusi pangan, solusi paling efektif bukan sekadar menaikkan suku bunga, melainkan penguatan pasokan, operasi pasar murah, dan koordinasi Tim Pengendalian Inflasi Pusat/Daerah (TPIP/TPID)."
    ]
  },
  {
    "id": "k11-cur-32",
    "conceptKey": "g11:bab4:pihak-diuntungkan-dan-dirugikan-inflasi-tak-terduga",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Dampak Redistribusi Inflasi Tak Terduga",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Apabila terjadi lonjakan inflasi tak terduga sebesar 12% dalam setahun (jauh di atas ekspektasi awal 3%), tentukan Benar atau Salah dampaknya terhadap kelompok masyarakat berikut!",
    "statements": [
      {
        "text": "Pegawai berpenghasilan tetap (fixed income) dan pensiunan mengalami penurunan daya beli riil karena gaji nominal tidak langsung naik secepat lonjakan harga barang.",
        "answer": true,
        "explanation": "Pendapatan nominal yang stagnan ketika harga naik membuat jumlah barang riil yang bisa dibeli berkurang."
      },
      {
        "text": "Debitur (peminjam) yang memiliki cicilan KPR berbunga tetap (fixed rate) 7% per tahun secara riil diuntungkan karena nilai riil uang yang dikembalikannya menyusut.",
        "answer": true,
        "explanation": "Suku bunga riil = bunga nominal (7%) - inflasi (12%) = -5%, sehingga beban riil pengembalian utang debitur lebih ringan."
      },
      {
        "text": "Kreditur (pemberi pinjaman berbunga tetap) dan penabung uang tunai di rumah sangat diuntungkan oleh tingginya inflasi tak terduga.",
        "answer": false,
        "explanation": "Sebaliknya, kreditur dan pemegang uang kas paling dirugikan karena nilai riil uang yang diterima kembali/disimpan merosot tajam."
      },
      {
        "text": "Pemilik aset riil produktif seperti tanah atau stok bahan baku yang nilainya ikut naik mengikuti inflasi relatif lebih terlindungi daya belinya dibanding pemegang kas tunai.",
        "answer": true,
        "explanation": "Aset riil cenderung menyesuaikan harganya terhadap inflasi sehingga berfungsi sebagai lindung nilai (hedging)."
      }
    ],
    "formulaHint": "Suku Bunga Riil = Suku Bunga Nominal - Laju Inflasi. Inflasi tak terduga menguntungkan debitur bunga tetap & merugikan kreditur, penabung kas, serta penerima gaji tetap.",
    "solution": [
      "(1) Benar — Penerima pendapatan tetap mengalami erosi pendapatan riil saat inflasi melonjak.",
      "(2) Benar — Debitur bunga tetap membayar utang dengan uang yang nilai riilnya lebih rendah (bunga riil negatif).",
      "(3) Salah — Kreditur dan penyimpan uang kas justru merugi karena daya beli uang mereka tergerus inflasi.",
      "(4) Benar — Nilai nominal aset riil biasanya ikut naik saat inflasi sehingga lebih menjaga kekayaan riil."
    ]
  },
  {
    "id": "k11-cur-33",
    "conceptKey": "g11:bab4:teori-permintaan-uang-tiga-motif-keynes",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Teori Liquidity Preference John Maynard Keynes",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "John Maynard Keynes menjelaskan bahwa masyarakat memegang uang tunai berdasarkan tiga motif utama (Liquidity Preference). Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Motif Transaksi (transaction motive) adalah memegang uang kas untuk membiayai pengeluaran rutin harian dan besarannya dipengaruhi positif oleh tingkat pendapatan.",
        "answer": true,
        "explanation": "Makin tinggi pendapatan, makin besar volume belanja rutin sehingga kebutuhan uang tunai transaksi meningkat."
      },
      {
        "text": "Motif Berjaga-jaga (precautionary motive) adalah menyisihkan dana likuid untuk menghadapi kejadian tak terduga seperti biaya berobat mendadak atau perbaikan kendaraan.",
        "answer": true,
        "explanation": "Dana darurat likuid adalah contoh nyata penerapan motif berjaga-jaga Keynes."
      },
      {
        "text": "Permintaan uang untuk Motif Spekulasi (speculative motive) berhubungan NEGATIF dengan tingkat suku bunga: ketika suku bunga sangat tinggi, masyarakat lebih memilih menyimpan obligasi/deposito dibanding uang tunai menganggur.",
        "answer": true,
        "explanation": "Biaya peluang memegang uang tunai meningkat saat suku bunga tinggi, sehingga permintaan uang spekulasi turun."
      },
      {
        "text": "Menurut Keynes, jumlah uang yang diminta masyarakat untuk motif transaksi sama sekali tidak dipengaruhi oleh besarnya pendapatan nasional.",
        "answer": false,
        "explanation": "Justru menurut Keynes, motif transaksi dan berjaga-jaga merupakan fungsi positif dari pendapatan (L1 = f(Y))."
      }
    ],
    "formulaHint": "Keynes: L1 (Transaksi + Berjaga-jaga) = fungsi positif dari Pendapatan (Y); L2 (Spekulasi) = fungsi negatif dari Suku Bunga (r).",
    "solution": [
      "(1) Benar — Permintaan uang transaksi naik seiring meningkatnya pendapatan rumah tangga/perusahaan.",
      "(2) Benar — Penyediaan dana darurat untuk risiko tak terduga mencerminkan motif berjaga-jaga.",
      "(3) Benar — Suku bunga tinggi memperbesar imbal hasil obligasi/deposito sehingga orang mengurangi pegangan uang tunai spekulatif.",
      "(4) Salah — Motif transaksi dan berjaga-jaga sangat dipengaruhi secara positif oleh tingkat pendapatan."
    ]
  },
  {
    "id": "k11-cur-34",
    "conceptKey": "g11:bab5:alur-transmisi-kebijakan-moneter-kontraktif-bi-rate",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Kebijakan Moneter)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menunjukkan jalur transmisi Kebijakan Moneter Kontraktif (Tight Money Policy) oleh Bank Indonesia ketika tekanan inflasi melonjak tinggi. Urutan mekanisme yang paling tepat menjelaskan bagaimana kenaikan BI-Rate meredam inflasi adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Jalur Transmisi Kebijakan Moneter Kontraktif (Suku Bunga)",
      "caption": "Respons Bank Indonesia untuk menjangkar ekspektasi inflasi dan menstabilkan Rupiah.",
      "data": {
        "diagramKind": "policy_flow",
        "instrument": "Naikkan BI-Rate",
        "channel": "Kredit & AD Turun",
        "impact": "Inflasi Terkendali"
      }
    },
    "options": [
      "Kenaikan BI-Rate mendorong bunga kredit dan deposito bank naik → masyarakat lebih gemar menabung dan mengerem pinjaman konsumsi/investasi → jumlah uang beredar & permintaan agregat melambat → tekanan inflasi mereda",
      "Kenaikan BI-Rate membuat suku bunga kredit bank turun drastis → belanja konsumen melonjak → inflasi segera turun",
      "Kenaikan BI-Rate langsung memotong tarif PPN dan PPh badan sehingga penerimaan pajak berkurang",
      "Kenaikan BI-Rate mewajibkan bank menyalurkan kredit bebas bunga kepada seluruh rumah tangga",
      "Kenaikan BI-Rate mendorong bank sentral mencetak lebih banyak uang kartal untuk memperbesar uang beredar"
    ],
    "answerIndex": 0,
    "formulaHint": "Tight Money Policy (saat inflasi): Naikkan BI-Rate / Naikkan GWM / Jual SBN (OPT) → Uang beredar (JUB) berkurang → Inflasi mereda.",
    "solution": [
      "Ketika BI menaikkan BI-Rate, perbankan menyesuaikan suku bunga deposito dan kredit naik.",
      "Bunga deposito yang menarik mendorong masyarakat menabung, sementara bunga kredit lebih mahal menahan ekspansi pinjaman konsumsi dan investasi.",
      "Akibatnya pertumbuhan jumlah uang beredar dan permintaan agregat melandai sehingga laju inflasi kembali ke sasaran."
    ]
  },
  {
    "id": "k11-cur-35",
    "conceptKey": "g11:bab5:matriks-instrumen-moneter-ekspansif-vs-kontraktif",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Paket Kebijakan Moneter Ekspansif vs Kontraktif",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perekonomian suatu negara sedang mengalami resesi berkepanjangan disertai pengangguran siklikal tinggi dan deflasi. Berdasarkan tabel instrumen kebijakan moneter berikut, kombinasi langkah Bank Sentral yang tepat untuk menjalankan Kebijakan Moneter Ekspansif (Easy Money Policy) adalah...",
    "media": {
      "type": "table",
      "title": "Pilihan Langkah Instrumen Kebijakan Moneter Bank Sentral",
      "caption": "Identifikasi kombinasi instrumen untuk menambah jumlah uang beredar (JUB) saat resesi.",
      "headers": [
        "Kode",
        "Instrumen Moneter",
        "Arah Tindakan Bank Sentral"
      ],
      "rows": [
        [
          "(1)",
          "Operasi Pasar Terbuka (OPT)",
          "Membeli kembali surat berharga negara (SBN/SBI) dari pasar"
        ],
        [
          "(2)",
          "Operasi Pasar Terbuka (OPT)",
          "Menjual surat berharga negara (SBN/SBI) kepada perbankan"
        ],
        [
          "(3)",
          "Politik Diskonto (Suku Bunga)",
          "Menurunkan suku bunga acuan bank sentral"
        ],
        [
          "(4)",
          "Giro Wajib Minimum (GWM)",
          "Menaikkan rasio cadangan wajib perbankan"
        ],
        [
          "(5)",
          "Giro Wajib Minimum (GWM)",
          "Menurunkan rasio cadangan wajib perbankan"
        ]
      ]
    },
    "options": [
      "(1), (3), dan (4)",
      "(1), (3), dan (5)",
      "(2), (3), dan (5)",
      "(2), (4), dan (5)",
      "(1), (2), dan (4)"
    ],
    "answerIndex": 1,
    "formulaHint": "Easy Money Policy (saat resesi/deflasi): Beli SBN + Turunkan BI-Rate + Turunkan GWM → likuiditas perbankan longgar → kredit & pertumbuhan ekonomi bangkit.",
    "solution": [
      "(1) Membeli SBN dari pasar menyuntikkan uang tunai dari Bank Sentral ke perbankan/masyarakat (Ekspansif).",
      "(3) Menurunkan suku bunga acuan membuat biaya kredit lebih murah sehingga investasi & konsumsi bangkit (Ekspansif).",
      "(5) Menurunkan GWM memperbesar porsi dana bank yang boleh disalurkan sebagai kredit (Ekspansif). Sebaliknya (2) dan (4) adalah langkah kontraktif."
    ]
  },
  {
    "id": "k11-cur-36",
    "conceptKey": "g11:bab5:perhitungan-money-multiplier-dan-gwm-penciptaan-uang",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Giro Wajib Minimum & Money Multiplier",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut memperlihatkan parameter penciptaan uang giral sistem perbankan ketika Bank Sentral menetapkan rasio Giro Wajib Minimum (GWM / reserve requirement) sebesar 10% dan seluruh kelebihan cadangan disalurkan sebagai kredit tanpa kebocoran tunai. Jika masuk setoran giro baru awal sebesar Rp200.000.000, berapakah angka pengganda uang (money multiplier) serta total maksimum uang giral yang tercipta di seluruh sistem perbankan?",
    "media": {
      "type": "table",
      "title": "Parameter Penciptaan Uang Giral Sistem Perbankan",
      "caption": "Asumsi model pengganda uang sederhana: bank tidak menyimpan kelebihan cadangan menganggur.",
      "headers": [
        "Parameter Perbankan",
        "Nilai"
      ],
      "rows": [
        [
          "Setoran Giro Baru Awal (D)",
          "Rp200.000.000"
        ],
        [
          "Rasio Giro Wajib Minimum (rr / GWM)",
          "10% (0,10)"
        ],
        [
          "Kelebihan Cadangan Awal Siap Dipinjamkan",
          "Rp180.000.000"
        ]
      ]
    },
    "options": [
      "Multiplier = 5 kali; total uang giral maksimum = Rp1.000.000.000",
      "Multiplier = 8 kali; total uang giral maksimum = Rp1.600.000.000",
      "Multiplier = 10 kali; total uang giral maksimum = Rp1.800.000.000",
      "Multiplier = 10 kali; total uang giral maksimum = Rp2.000.000.000 (tambahan kredit baru Rp1.800.000.000)",
      "Multiplier = 20 kali; total uang giral maksimum = Rp4.000.000.000"
    ],
    "answerIndex": 3,
    "formulaHint": "Money Multiplier (m) = 1 ÷ rr. Total Uang Giral Maksimum = m × D. Tambahan Uang Giral Baru = Total - D.",
    "solution": [
      "Hitung angka pengganda uang (m): 1 ÷ 0,10 = 10 kali.",
      "Hitung total uang giral maksimum di sistem perbankan: 10 × Rp200.000.000 = Rp2.000.000.000 (Rp2 miliar).",
      "Dari total Rp2.000.000.000 tersebut, Rp200.000.000 adalah setoran awal dan Rp1.800.000.000 merupakan ekspansi kredit/uang giral baru."
    ]
  },
  {
    "id": "k11-cur-37",
    "conceptKey": "g11:bab5:angka-pengganda-fiskal-belanja-negara-vs-pajak",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / UTBK — Fiscal Multiplier Belanja vs Pajak",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut menyajikan dua alternatif paket stimulus fiskal senilai Rp50 triliun yang dipertimbangkan pemerintah saat perekonomian memiliki kecenderungan mengonsumsi marjinal (MPC) sebesar 0,75. Berapakah kenaikan pendapatan nasional (ΔY) untuk Opsi A (tambahan belanja infrastruktur ΔG = +Rp50 T) dibandingkan Opsi B (pemotongan pajak lump-sum ΔT = -Rp50 T)?",
    "media": {
      "type": "table",
      "title": "Simulasi Dua Paket Stimulus Fiskal (MPC = 0,75)",
      "caption": "Bandingkan efek pengganda belanja pemerintah (kG) dengan pengganda pajak (kT).",
      "headers": [
        "Paket Kebijakan",
        "Instrumen Fiskal",
        "Nilai Stimulus"
      ],
      "rows": [
        [
          "Opsi A",
          "Kenaikan Belanja Infrastruktur (ΔG)",
          "+Rp50 triliun"
        ],
        [
          "Opsi B",
          "Pemotongan Pajak Lump-Sum (ΔT)",
          "-Rp50 triliun"
        ]
      ]
    },
    "options": [
      "Opsi A menaikkan Y sebesar Rp150 triliun dan Opsi B menaikkan Y sebesar Rp200 triliun",
      "Opsi A menaikkan Y sebesar Rp200 triliun dan Opsi B menaikkan Y sebesar Rp200 triliun (identik)",
      "Opsi A menaikkan Y sebesar Rp250 triliun dan Opsi B menaikkan Y sebesar Rp150 triliun",
      "Opsi A menaikkan Y sebesar Rp125 triliun dan Opsi B menaikkan Y sebesar Rp100 triliun",
      "Opsi A menaikkan Y sebesar Rp200 triliun dan Opsi B menaikkan Y sebesar Rp150 triliun"
    ],
    "answerIndex": 4,
    "formulaHint": "kG = 1 ÷ (1 - MPC); kT = -MPC ÷ (1 - MPC); ΔY = k × ΔInstrumen. Belanja langsung (G) berdampak lebih besar daripada pemotongan pajak bernilai sama karena sebagian potongan pajak ditabung.",
    "solution": [
      "Hitung pengganda belanja pemerintah (kG): 1 ÷ (1 - 0,75) = 1 ÷ 0,25 = 4. Untuk Opsi A: ΔY = 4 × Rp50 triliun = +Rp200 triliun.",
      "Hitung pengganda pajak (kT): -0,75 ÷ (1 - 0,75) = -0,75 ÷ 0,25 = -3. Untuk Opsi B (ΔT = -50): ΔY = (-3) × (-Rp50 triliun) = +Rp150 triliun.",
      "Opsi A menghasilkan dorongan Rp50 triliun lebih besar karena 100% belanja pemerintah langsung masuk ke permintaan agregat pada putaran pertama, sedangkan 25% potongan pajak ditabung (MPS = 0,25)."
    ]
  },
  {
    "id": "k11-cur-38",
    "conceptKey": "g11:bab5:alur-kebijakan-fiskal-ekspansif-saat-perlambatan",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Stimulus Fiskal Pemulihan Ekonomi",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menunjukkan transmisi Kebijakan Fiskal Ekspansif yang ditempuh Kementerian Keuangan saat pertumbuhan ekonomi melemah dan konsumsi rumah tangga melambat. Contoh konkret instrumen kebijakan yang tepat pada tahap awal alur tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Transmisi Kebijakan Fiskal Ekspansif Pemerintah",
      "caption": "Kebijakan fiskal menggunakan instrumen APBN (pajak & belanja negara).",
      "data": {
        "diagramKind": "policy_flow",
        "instrument": "Stimulus APBN",
        "channel": "Daya Beli Naik",
        "impact": "Output & Kerja Naik"
      }
    },
    "options": [
      "Menaikkan tarif PPN secara drastis sekaligus memangkas anggaran proyek padat karya daerah",
      "Menaikkan rasio Giro Wajib Minimum (GWM) perbankan dan menjual Sertifikat Bank Indonesia",
      "Menghentikan seluruh bantuan sosial dan menaikkan suku bunga kredit UMKM",
      "Memberikan insentif pengurangan tarif pajak UMKM/PPN ditanggung pemerintah serta menambah belanja proyek infrastruktur padat karya dan bantuan sosial tepat sasaran",
      "Membekukan dana transfer ke daerah (DAU dan DAK) selama dua kuartal berturut-turut"
    ],
    "answerIndex": 3,
    "formulaHint": "Fiskal Ekspansif (saat lesu/resesi): Turunkan Pajak (T↓) dan/atau Naikkan Belanja Negara (G↑) untuk mendongkrak permintaan agregat (AD).",
    "solution": [
      "Kebijakan fiskal merupakan kewenangan pemerintah (Kemenkeu) melalui pengaturan belanja negara (G) dan perpajakan (T).",
      "Saat ekonomi lesu, fiskal ekspansif dijalankan dengan menurunkan beban pajak/memberi insentif pajak serta meningkatkan belanja produktif (padat karya, bansos) guna mengangkat daya beli dan penciptaan lapangan kerja."
    ]
  },
  {
    "id": "k11-cur-39",
    "conceptKey": "g11:bab5:grafik-efektivitas-kenaikan-bi-rate-terhadap-inflasi",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Transmisi BI-Rate Terhadap Laju Inflasi",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan penurunan bertahap laju inflasi tahunan (YoY %) selama lima kuartal setelah Bank Indonesia secara konsisten mempertahankan kebijakan suku bunga acuan (BI-Rate) tinggi di kisaran 6,00%. Kesimpulan makroekonomi paling tepat mengenai jeda waktu transmisi (time lag) kebijakan moneter berdasarkan grafik adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Penurunan Laju Inflasi Pasca Kenaikan BI-Rate (%)",
      "caption": "Respons inflasi terhadap pengetatan suku bunga berlangsung bertahap lintas kuartal.",
      "data": {
        "labels": [
          "Q1",
          "Q2",
          "Q3",
          "Q4",
          "Q5"
        ],
        "values": [
          5.6,
          4.9,
          3.8,
          3.1,
          2.5
        ],
        "unit": "%",
        "yLabel": "Inflasi (%)"
      }
    },
    "options": [
      "Kebijakan moneter bekerja melalui jeda waktu transmisi (time lag) beberapa kuartal untuk mendinginkan permintaan agregat dan mengembalikan inflasi ke rentang sasaran",
      "Kenaikan BI-Rate langsung menurunkan inflasi menjadi 0% dalam waktu 24 jam sejak pengumuman RDG BI",
      "Suku bunga acuan Bank Indonesia tidak memiliki keterkaitan apa pun dengan tingkat inflasi nasional",
      "Penurunan inflasi dari 5,6% ke 2,5% berarti negara mengalami hiperinflasi parah",
      "Penurunan inflasi pada Q5 mengharuskan Bank Indonesia terus menaikkan BI-Rate hingga 25%"
    ],
    "answerIndex": 0,
    "formulaHint": "Transmisi kebijakan moneter memiliki time lag (jeda waktu) karena perbankan, pelaku usaha, dan konsumen memerlukan waktu menyesuaikan bunga kredit, investasi, dan ekspektasi harga.",
    "solution": [
      "Grafik menunjukkan inflasi turun secara bertahap dari 5,6% (Q1) ke 2,5% (Q5) seiring transmisi suku bunga bekerja ke perbankan dan sektor riil.",
      "Hal ini membuktikan pentingnya kebijakan moneter yang bersifat forward-looking dan konsisten karena adanya jeda waktu transmisi (policy lag)."
    ]
  },
  {
    "id": "k11-cur-40",
    "conceptKey": "g11:bab5:bauran-kebijakan-policy-mix-dan-crowding-out",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Bauran Kebijakan BI-Kemenkeu & Efek Crowding Out",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Koordinasi bauran kebijakan (policy mix) antara Bank Indonesia dan Kementerian Keuangan krusial menjaga stabilitas makro. Evaluasilah pernyataan berikut!",
    "statements": [
      {
        "text": "Apabila pemerintah menerbitkan surat utang (SBN) terlalu besar untuk membiayai defisit APBN saat likuiditas ketat, suku bunga pasar dapat terdorong naik dan mendesak turun investasi swasta (crowding out effect).",
        "answer": true,
        "explanation": "Perebutan dana pinjaman di pasar keuangan oleh pemerintah dapat menaikkan biaya bunga dan menyusutkan ruang kredit swasta."
      },
      {
        "text": "Sinergi kebijakan fiskal yang terarah (misalnya subsidi logistik pangan) dan kebijakan moneter (stabilisasi kurs Rupiah) lebih efektif mengendalikan inflasi dibanding berjalan sendiri-sendiri.",
        "answer": true,
        "explanation": "Inflasi di Indonesia dipengaruhi sisi permintaan (domain moneter) maupun sisi pasokan pangan/energi (domain fiskal/riil)."
      },
      {
        "text": "Apabila pemerintah menerapkan fiskal ekspansif besar-besaran saat inflasi sudah sangat tinggi, kebijakan tersebut dapat berlawanan arah dengan upaya Bank Indonesia yang sedang mengerem inflasi.",
        "answer": true,
        "explanation": "Ketidaksinkronan (fiskal longgar vs moneter ketat) memaksa suku bunga naik lebih tinggi untuk menahan inflasi."
      },
      {
        "text": "Bank Indonesia berada di bawah struktur Kementerian Keuangan sehingga Menteri Keuangan dapat memerintahkan BI mencetak uang kapan saja untuk menutup defisit APBN.",
        "answer": false,
        "explanation": "UU menjamin independensi Bank Indonesia agar terbebas dari campur tangan fiskal/politik dan mencegah monetisasi defisit yang memicu hiperinflasi."
      }
    ],
    "formulaHint": "Crowding Out = defisit fiskal besar menaikkan suku bunga sehingga mendesak investasi swasta. BI bersifat independen namun berkoordinasi aktif dalam bauran kebijakan.",
    "solution": [
      "(1) Benar — Penerbitan utang pemerintah yang berlebihan dapat menyedot likuiditas pasar dan mendesak investasi swasta (crowding out).",
      "(2) Benar — Koordinasi moneter (stabilitas kurs & suku bunga) dan fiskal (pasokan & subsidi terarah) menciptakan stabilitas harga optimal.",
      "(3) Benar — Fiskal ekspansif di tengah overheating justru memperberat beban pengendalian inflasi oleh bank sentral.",
      "(4) Salah — Bank Indonesia adalah lembaga negara independen, bukan bawahan Kementerian Keuangan."
    ]
  },
  {
    "id": "k11-cur-41",
    "conceptKey": "g11:bab5:instrumen-moneter-kuantitatif-vs-kualitatif",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Klasifikasi Instrumen Moneter",
    "source_url": "https://www.bi.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pengelompokan instrumen kebijakan moneter kuantitatif dan kualitatif berikut ini!",
    "statements": [
      {
        "text": "Operasi Pasar Terbuka (jual-beli surat berharga), Politik Diskonto (suku bunga acuan), dan Giro Wajib Minimum (cash ratio) termasuk instrumen kebijakan moneter kuantitatif.",
        "answer": true,
        "explanation": "Ketiganya langsung memengaruhi besaran kuantitas jumlah uang beredar (JUB) secara agregat."
      },
      {
        "text": "Imbauan moral (moral suasion) dari Gubernur Bank Sentral agar perbankan menyalurkan kredit lebih pruden dan berorientasi sektor produktif termasuk instrumen moneter kualitatif.",
        "answer": true,
        "explanation": "Imbauan moral dan kredit selektif mengarahkan kualitas/alokasi kredit, bukan mengubah angka cadangan wajib secara langsung."
      },
      {
        "text": "Kebijakan kredit selektif dengan memperketat persyaratan 5C (Character, Capacity, Capital, Collateral, Condition) pada kredit konsumtif mewah termasuk instrumen moneter kualitatif.",
        "answer": true,
        "explanation": "Pengendalian syarat dan arah sektor penerima kredit adalah wujud kebijakan moneter kualitatif."
      },
      {
        "text": "Menurunkan tarif Pajak Penghasilan (PPh) karyawan merupakan salah satu contoh instrumen kebijakan moneter kuantitatif Bank Indonesia.",
        "answer": false,
        "explanation": "Pengaturan tarif pajak adalah instrumen KEBIJAKAN FISKAL (pemerintah/DPR), bukan kebijakan moneter Bank Sentral."
      }
    ],
    "formulaHint": "Moneter Kuantitatif = OPT, Diskonto/BI-Rate, GWM. Moneter Kualitatif = Kredit Selektif & Imbauan Moral (Moral Suasion). Pajak = Fiskal.",
    "solution": [
      "(1) Benar — OPT, Diskonto, dan GWM adalah tiga instrumen kuantitatif utama pengendali JUB.",
      "(2) Benar — Imbauan moral mengarahkan perilaku perbankan secara persuasif (kualitatif).",
      "(3) Benar — Pengaturan persyaratan dan prioritas sektor kredit adalah instrumen kredit selektif (kualitatif).",
      "(4) Salah — Penyesuaian tarif PPh adalah instrumen kebijakan fiskal, bukan kebijakan moneter."
    ]
  },
  {
    "id": "k11-cur-42",
    "conceptKey": "g11:bab5:kebijakan-fiskal-kontraktif-mengatasi-overheating",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kebijakan Fiskal Kontraktif saat Overheating",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Ketika perekonomian mengalami pemanasan berlebih (overheating) yang ditandai lonjakan permintaan agregat dan inflasi tinggi, pemerintah menempuh Kebijakan Fiskal Kontraktif. Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Menunda proyek belanja negara yang tidak mendesak dan melakukan efisiensi belanja operasional kementerian merupakan langkah kebijakan fiskal kontraktif.",
        "answer": true,
        "explanation": "Pengurangan belanja pemerintah (G↓) langsung mengerem permintaan agregat."
      },
      {
        "text": "Mengoptimalkan penerimaan pajak atau menaikkan tarif pajak barang mewah (PPnBM) dapat mengurangi kelebihan daya beli konsumtif di masyarakat.",
        "answer": true,
        "explanation": "Kenaikan pajak (T↑) menurunkan pendapatan siap dibelanjakan (disposable income) sehingga tekanan inflasi permintaan berkurang."
      },
      {
        "text": "Kebijakan anggaran surplus (pendapatan negara lebih besar dari belanja negara) selaras dengan tujuan kebijakan fiskal kontraktif untuk meredam inflasi.",
        "answer": true,
        "explanation": "Anggaran surplus menarik lebih banyak likuiditas lewat pajak dibandingkan yang dibelanjakan negara."
      },
      {
        "text": "Memberikan potongan pajak penghasilan besar-besaran sekaligus melipatgandakan anggaran belanja konsumsi kementerian termasuk kebijakan fiskal kontraktif.",
        "answer": false,
        "explanation": "Memotong pajak dan menaikkan belanja negara adalah kebijakan fiskal EKSPANSIF yang justru memperparah inflasi."
      }
    ],
    "formulaHint": "Fiskal Kontraktif (saat inflasi/overheating): Kurangi Belanja Negara (G↓) + Naikkan Pajak (T↑) / Anggaran Surplus.",
    "solution": [
      "(1) Benar — Pemangkasan belanja non-prioritas menurunkan permintaan agregat (G↓).",
      "(2) Benar — Peningkatan pajak mengurangi kelebihan permintaan barang mewah dan konsumsi berlebih (T↑).",
      "(3) Benar — Anggaran surplus bersifat kontraktif karena mengurangi arus uang beredar ke masyarakat.",
      "(4) Salah — Kombinasi potongan pajak dan kenaikan belanja adalah fiskal ekspansif, bukan kontraktif."
    ]
  },
  {
    "id": "k11-cur-43",
    "conceptKey": "g11:bab6:postur-apbn-defisit-rasio-pdb-dan-keseimbangan-primer",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: APBN & APBD)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menyajikan postur ringkas APBN suatu negara beserta nilai PDB nominal tahun anggaran yang sama (Rp20.000 triliun). Berdasarkan data tersebut, berapakah rasio defisit APBN terhadap PDB serta besarnya Keseimbangan Primer?",
    "media": {
      "type": "table",
      "title": "Postur Ringkas APBN Tahun Anggaran Berjalan (Rp Triliun)",
      "caption": "Batas maksimal defisit APBN menurut UU Keuangan Negara adalah 3,0% terhadap PDB.",
      "headers": [
        "Komponen APBN",
        "Nominal (Rp Triliun)"
      ],
      "rows": [
        [
          "Penerimaan Perpajakan",
          "2.300"
        ],
        [
          "Penerimaan Negara Bukan Pajak (PNBP)",
          "500"
        ],
        [
          "Belanja Pemerintah Pusat (termasuk Bunga Utang Rp450 T)",
          "2.450"
        ],
        [
          "Transfer ke Daerah (TKD)",
          "850"
        ]
      ]
    },
    "options": [
      "Defisit Rp950 T (4,75% PDB — melampaui batas UU) dan Keseimbangan Primer -Rp500 T",
      "Defisit Rp500 T (2,5% PDB) dan Keseimbangan Primer +Rp50 T",
      "Defisit Rp350 T (1,75% PDB) dan Keseimbangan Primer -Rp50 T",
      "Surplus Rp500 T (2,5% PDB) dan Keseimbangan Primer +Rp450 T",
      "Defisit Rp500 T (2,5% PDB — aman di bawah 3%) dan Keseimbangan Primer -Rp50 T"
    ],
    "answerIndex": 4,
    "formulaHint": "Defisit/Surplus = Total Pendapatan - Total Belanja. Keseimbangan Primer = Total Pendapatan - (Total Belanja - Pembayaran Bunga Utang).",
    "solution": [
      "Hitung Total Pendapatan Negara: Rp2.300 T + Rp500 T = Rp2.800 triliun.",
      "Hitung Total Belanja Negara: Rp2.450 T + Rp850 T = Rp3.300 triliun.",
      "Hitung Defisit APBN: Rp2.800 T - Rp3.300 T = -Rp500 triliun. Rasio terhadap PDB = (500 ÷ 20.000) × 100% = 2,5% PDB (aman di bawah batas 3%).",
      "Hitung Keseimbangan Primer: Rp2.800 T - (Rp3.300 T - Rp450 T) = Rp2.800 T - Rp2.850 T = -Rp50 triliun."
    ]
  },
  {
    "id": "k11-cur-44",
    "conceptKey": "g11:bab6:struktur-penerimaan-negara-dominasi-pajak-apbn",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Kemenkeu / UTBK Ekonomi — Komposisi Penerimaan Negara APBN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan komposisi empat sumber penerimaan utama APBN (dalam Rp triliun). Berdasarkan kontribusi setiap pos terhadap total penerimaan negara sebesar Rp2.800 triliun, simpulan fiskal yang paling akurat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Struktur Sumber Penerimaan Negara dalam APBN (Rp Triliun)",
      "caption": "Total penerimaan negara = Rp2.800 triliun (PPh + PPN/PPnBM + Bea Cukai + PNBP).",
      "data": {
        "labels": [
          "PPh",
          "PPN/PPnBM",
          "Bea Cukai",
          "PNBP"
        ],
        "values": [
          1150,
          830,
          320,
          500
        ],
        "unit": " T"
      }
    },
    "options": [
      "Penerimaan Bukan Pajak (PNBP) menyumbang lebih dari 50% total penerimaan negara sehingga pajak dapat dihapuskan",
      "Penerimaan perpajakan (PPh, PPN/PPnBM, dan Bea Cukai) menyumbang Rp2.300 triliun atau sekitar 82,1% total pendapatan negara sehingga menjadi tulang punggung pembiayaan APBN",
      "Bea Cukai merupakan sumber penerimaan terbesar pertama melampaui Pajak Penghasilan",
      "Penurunan aktivitas konsumsi masyarakat tidak akan memengaruhi pos PPN/PPnBM sama sekali",
      "Hibah luar negeri tercatat sebagai pos penerimaan terbesar dalam grafik tersebut"
    ],
    "answerIndex": 1,
    "formulaHint": "Penerimaan Perpajakan = Pajak Dalam Negeri (PPh, PPN/PPnBM, Cukai, PBB P3) + Pajak Perdagangan Internasional (Bea Masuk/Keluar).",
    "solution": [
      "Jumlahkan seluruh komponen perpajakan: PPh (1.150) + PPN/PPnBM (830) + Bea Cukai (320) = Rp2.300 triliun.",
      "Hitung porsinya terhadap total pendapatan Rp2.800 triliun: (2.300 ÷ 2.800) × 100% ≈ 82,1%, sedangkan PNBP sebesar 17,9%.",
      "Artinya kepatuhan pajak dan kesehatan perekonomian sangat menentukan keberlanjutan pembiayaan pembangunan nasional."
    ]
  },
  {
    "id": "k11-cur-45",
    "conceptKey": "g11:bab6:alur-penyusunan-pengesahan-dan-audit-apbn",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Mekanisme Penyusunan & Pengesahan APBN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Diagram alur berikut menggambarkan siklus penyusunan hingga pertanggungjawaban APBN sesuai UUD NRI Tahun 1945 Pasal 23. Apabila Rancangan APBN (RAPBN) yang diajukan Presiden tidak disetujui oleh DPR, langkah konstitusional yang ditempuh pemerintah adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Siklus Konstitusional Penyusunan & Audit APBN",
      "caption": "Pelibatan eksekutif (Presiden), legislatif (DPR), dan auditor negara (BPK).",
      "data": {
        "steps": [
          "RAPBN Presiden",
          "Bahasan & DPR",
          "UU APBN Jalan",
          "Audit oleh BPK"
        ]
      }
    },
    "options": [
      "Membekukan seluruh operasional sekolah negeri dan rumah sakit selama satu tahun",
      "Presiden mengesahkan RAPBN secara sepihak tanpa persetujuan DPR",
      "Pemerintah menjalankan APBN tahun anggaran sebelumnya sesuai amanat Pasal 23 ayat (3) UUD 1945",
      "Menyerahkan penyusunan anggaran negara sepenuhnya kepada Bank Indonesia",
      "Meminta BPK menggantikan peran DPR dalam menetapkan tarif pajak baru"
    ],
    "answerIndex": 2,
    "formulaHint": "Pasal 23 ayat (3) UUD 1945: Apabila DPR tidak menyetujui RAPBN yang diusulkan Presiden, Pemerintah menjalankan APBN tahun yang lalu.",
    "solution": [
      "Dalam siklus APBN, Presiden menyusun dan mengajukan RAPBN beserta Nota Keuangan kepada DPR untuk dibahas dan disetujui menjadi UU APBN (dengan pertimbangan DPD).",
      "Jika DPR tidak menyetujui RAPBN tersebut, Pasal 23 ayat (3) UUD 1945 secara tegas mengatur bahwa pemerintah menjalankan APBN tahun sebelumnya agar layanan publik tetap berjalan.",
      "Setelah pelaksanaan berakhir, laporan realisasi APBN diaudit oleh Badan Pemeriksa Keuangan (BPK)."
    ]
  },
  {
    "id": "k11-cur-46",
    "conceptKey": "g11:bab6:komponen-pad-dan-dana-transfer-daerah-dbh-dau-dak",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Struktur Pendapatan APBD & Dana Perimbangan",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut membandingkan empat sumber pendapatan dalam APBD sebuah kabupaten. Berdasarkan UU Hubungan Keuangan antara Pemerintah Pusat dan Pemerintahan Daerah (UU HKPD), sumber pendapatan daerah yang bertujuan memeratakan kemampuan keuangan antardaerah agar layanan dasar tetap terpenuhi (bersifat block grant) serta pos yang masuk Pendapatan Asli Daerah (PAD) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Sumber Pendapatan dalam Postur APBD Kabupaten",
      "caption": "Bedakan Pendapatan Asli Daerah (PAD) dengan Dana Transfer ke Daerah (TKD) dari APBN.",
      "headers": [
        "Kode",
        "Pos Pendapatan APBD",
        "Karakteristik Penggunaan"
      ],
      "rows": [
        [
          "P1",
          "Pajak Hotel/Restoran, Retribusi Pasar & Laba BUMD",
          "Dipungut langsung oleh Pemda sesuai Perda"
        ],
        [
          "P2",
          "Dana Bagi Hasil (DBH)",
          "Persentase penerimaan pajak pusat/SDA dari wilayah penghasil"
        ],
        [
          "P3",
          "Dana Alokasi Umum (DAU)",
          "Memeratakan kapasitas fiskal antardaerah"
        ],
        [
          "P4",
          "Dana Alokasi Khusus (DAK)",
          "Membiayai kegiatan fisik/nonfisik prioritas nasional tertentu"
        ]
      ]
    },
    "options": [
      "P2 dan P4",
      "P4 dan P2",
      "P3 (DAU) dan P1 (PAD)",
      "P1 (PAD) dan P3 (DAU)",
      "P3 (DAU) dan P4 (DAK)"
    ],
    "answerIndex": 2,
    "formulaHint": "PAD = Pajak Daerah + Retribusi Daerah + Hasil BUMD + Lain-lain PAD. DAU = pemerataan kemampuan keuangan antardaerah; DAK = proyek spesifik prioritas nasional; DBH = bagi hasil pajak/SDA.",
    "solution": [
      "Dana Alokasi Umum (P3) dirancang untuk mengurangi ketimpangan fiskal horizontal antardaerah (memeratakan kemampuan keuangan pemda).",
      "Sementara Pajak Daerah (hotel, restoran, PBB-P2), Retribusi Daerah, dan dividen BUMD (P1) merupakan komponen utama Pendapatan Asli Daerah (PAD)."
    ]
  },
  {
    "id": "k11-cur-47",
    "conceptKey": "g11:bab6:konsolidasi-fiskal-rasio-defisit-apbn-terhadap-pdb",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Konsolidasi Fiskal Pascapandemi Indonesia",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut menampilkan tren rasio defisit APBN terhadap PDB Indonesia sejak lonjakan belanja penanganan pandemi 2020 hingga konsolidasi fiskal 2024–2025 (dalam %). Alasan kebijakan makroekonomi paling tepat mengapa pemerintah memperlebar defisit melampaui 3% pada 2020–2021 lalu menurunkannya kembali ke bawah 3% sejak 2023 adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Rasio Defisit APBN Terhadap PDB (%) Tahun 2020–2025",
      "caption": "Relaksasi sementara UU No. 2/2020 mengizinkan defisit >3% selama 2020–2022.",
      "data": {
        "labels": [
          "2020",
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          6.1,
          4.6,
          2.4,
          1.6,
          2.3,
          2.5
        ],
        "unit": "%",
        "yLabel": "Defisit/PDB"
      }
    },
    "options": [
      "Menjalankan fungsi counter-cyclical (ekspansif saat krisis 2020–2021 untuk menyelamatkan kesehatan & UMKM), lalu melakukan konsolidasi fiskal saat ekonomi pulih agar kredibilitas APBN dan keberlanjutan utang terjaga",
      "Meningkatkan defisit saat ekonomi tumbuh pesat dan memangkas belanja kesehatan saat krisis pandemi",
      "Menghindari penerimaan pajak selama pandemi agar negara sepenuhnya bergantung pada pinjaman luar negeri",
      "Karena batas 3% PDB hanya berlaku bagi anggaran pemerintah provinsi (APBD), bukan APBN pusat",
      "Menurunkan defisit ke 1,6% pada 2023 berarti seluruh utang negara Indonesia sudah lunas menjadi nol"
    ],
    "answerIndex": 0,
    "formulaHint": "Kebijakan Fiskal Counter-Cyclical: memperlebar defisit (shock absorber) saat resesi/krisis, lalu melakukan konsolidasi fiskal saat ekonomi pulih untuk menjaga disiplin utang (<3% PDB).",
    "solution": [
      "Saat guncangan pandemi 2020–2021, APBN bekerja sebagai peredam kejut (shock absorber / counter-cyclical) melalui belanja kesehatan, bansos, dan insentif UMKM meski defisit sementara melampaui 3% (payung hukum UU No. 2/2020).",
      "Begitu perekonomian pulih (2022–2025), konsolidasi fiskal mengembalikan defisit di bawah batas aman 3% PDB guna menjaga kredibilitas fiskal, menekan biaya bunga SBN, dan memastikan utang tetap berkelanjutan."
    ]
  },
  {
    "id": "k11-cur-48",
    "conceptKey": "g11:bab6:enam-fungsi-apbn-otorisasi-alokasi-distribusi-stabilisasi",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Identifikasi 6 Fungsi APBN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah kesesuaian contoh kebijakan APBN dengan fungsi-fungsi anggaran negara berikut ini!",
    "statements": [
      {
        "text": "Penggunaan anggaran APBN untuk membangun bendungan irigasi, pelabuhan perintis, dan ruang kelas sekolah negeri mencerminkan Fungsi Alokasi.",
        "answer": true,
        "explanation": "Fungsi Alokasi mengarahkan anggaran untuk menciptakan lapangan kerja, fasilitas publik, dan efisiensi perekonomian."
      },
      {
        "text": "Penyaluran Program Keluarga Harapan (PKH), beasiswa KIP Kuliah, dan subsidi listrik 450 VA bagi keluarga prasejahtera mencerminkan Fungsi Distribusi.",
        "answer": true,
        "explanation": "Fungsi Distribusi memperhatikan rasa keadilan dan pemerataan kesejahteraan antar-kelompok masyarakat."
      },
      {
        "text": "Menjadikan UU APBN yang telah disahkan DPR sebagai dasar hukum resmi bagi kementerian melaksanakan penerimaan dan belanja tahun berjalan merupakan Fungsi Otorisasi.",
        "answer": true,
        "explanation": "Fungsi Otorisasi berarti APBN menjadi dasar hukum pelaksanaan pendapatan dan belanja pada tahun bersangkutan."
      },
      {
        "text": "Pemanfaatan APBN untuk mengendalikan gejolak inflasi dan meredam resesi ekonomi nasional disebut Fungsi Pengawasan.",
        "answer": false,
        "explanation": "Peran APBN menjaga keseimbangan fundamental ekonomi makro (inflasi/resesi) adalah Fungsi STABILISASI, bukan pengawasan."
      }
    ],
    "formulaHint": "6 Fungsi APBN: Otorisasi (dasar hukum), Perencanaan (pedoman), Pengawasan (tolok ukur audit), Alokasi (infrastruktur/efisiensi), Distribusi (keadilan/bansos), Stabilisasi (kendali inflasi/resesi).",
    "solution": [
      "(1) Benar — Penyediaan infrastruktur publik dan pengurangan pengangguran adalah wujud Fungsi Alokasi.",
      "(2) Benar — Bantuan sosial dan subsidi tepat sasaran untuk pemerataan adalah wujud Fungsi Distribusi.",
      "(3) Benar — APBN sebagai payung hukum pelaksanaan belanja/penerimaan tahun berjalan adalah Fungsi Otorisasi.",
      "(4) Salah — Peran menjaga keseimbangan ekonomi makro (inflasi & resesi) adalah Fungsi Stabilisasi."
    ]
  },
  {
    "id": "k11-cur-49",
    "conceptKey": "g11:bab6:pembiayaan-defisit-apbn-sbn-dan-utang-produktif",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pembiayaan Defisit APBN & Penerbitan SBN",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Ketika belanja negara melampaui pendapatan negara (APBN defisit), pemerintah menutup selisihnya melalui pos Pembiayaan Anggaran. Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Penerbitan Surat Berharga Negara (SBN) domestik seperti Obligasi Negara Ritel (ORI) dan Sukuk Ritel (SR) merupakan salah satu sumber utama pembiayaan defisit APBN sekaligus melibatkan partisipasi warga negara.",
        "answer": true,
        "explanation": "SBN ritel domestik memperdalam pasar keuangan dalam negeri dan mengurangi ketergantungan pada utang valuta asing."
      },
      {
        "text": "Batas aman akumulasi total rasio utang pemerintah terhadap PDB yang ditetapkan dalam UU Keuangan Negara Indonesia adalah maksimal 60% dari PDB.",
        "answer": true,
        "explanation": "UU No. 17 Tahun 2003 membatasi defisit tahunan maksimal 3% PDB dan total rasio utang maksimal 60% PDB."
      },
      {
        "text": "Pembiayaan utang negara yang digunakan untuk membangun infrastruktur logistik, jaringan listrik, dan peningkatan kualitas pendidikan dikategorikan utang produktif karena mendorong pertumbuhan ekonomi masa depan.",
        "answer": true,
        "explanation": "Belanja modal dan SDM memperbesar kapasitas output ekonomi serta potensi penerimaan pajak jangka panjang."
      },
      {
        "text": "Defisit APBN secara otomatis ditutup dengan cara meminta Bank Indonesia mencetak uang rupiah baru tanpa batas sehingga negara tidak perlu menerbitkan SBN.",
        "answer": false,
        "explanation": "Pencetakan uang sembarangan untuk membiayai defisit dilarang keras karena akan langsung memicu hiperinflasi dan meruntuhkan nilai Rupiah."
      }
    ],
    "formulaHint": "Aturan Disiplin Fiskal (UU 17/2003): Defisit ≤ 3% PDB, Total Utang ≤ 60% PDB. Sumber pembiayaan utama: SBN (SUN/SBSN) domestik & pinjaman terukur.",
    "solution": [
      "(1) Benar — SBN domestik (termasuk ORI/Sukuk Ritel) mendominasi pembiayaan APBN dan meminimalkan risiko kurs valas.",
      "(2) Benar — Batas rasio utang maksimal 60% PDB menjaga solvabilitas keuangan negara.",
      "(3) Benar — Utang yang dialokasikan ke aset produktif (infrastruktur/pendidikan) menciptakan imbal balik ekonomi jangka panjang.",
      "(4) Salah — Mencetak uang untuk menutup defisit merusak kestabilan moneter dan memicu hiperinflasi."
    ]
  },
  {
    "id": "k11-cur-50",
    "conceptKey": "g11:bab7:perhitungan-pph-21-uu-hpp-status-kawin-tanggungan",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Perpajakan UU HPP)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pak Ridwan merupakan wajib pajak orang pribadi berstatus Kawin dengan 1 anak tanggungan (K/1) yang memperoleh penghasilan neto sebesar Rp163.000.000 dalam setahun. Dengan mengacu pada tabel PTKP dan lapisan tarif progresif UU Harmonisasi Peraturan Perpajakan (UU HPP) berikut, berapakah PPh Pasal 21 terutang Pak Ridwan dalam satu tahun?",
    "media": {
      "type": "table",
      "title": "Ketentuan PTKP & Tarif Progresif PPh Orang Pribadi (UU HPP)",
      "caption": "PTKP: WP Sendiri Rp54 juta; Kawin +Rp4,5 juta; per tanggungan (maks 3) +Rp4,5 juta.",
      "headers": [
        "Lapisan Penghasilan Kena Pajak (PKP)",
        "Tarif PPh Progresif"
      ],
      "rows": [
        [
          "Sampai dengan Rp60.000.000",
          "5%"
        ],
        [
          "Di atas Rp60.000.000 s.d. Rp250.000.000",
          "15%"
        ],
        [
          "Di atas Rp250.000.000 s.d. Rp500.000.000",
          "25%"
        ],
        [
          "Di atas Rp500.000.000 s.d. Rp5.000.000.000",
          "30%"
        ]
      ]
    },
    "options": [
      "Rp5.000.000",
      "Rp7.500.000",
      "Rp9.000.000",
      "Rp10.000.000",
      "Rp15.000.000"
    ],
    "answerIndex": 2,
    "formulaHint": "PKP = Penghasilan Neto Setahun - PTKP. PPh dihitung berlapis (bukan langsung dikalikan tarif tertinggi!).",
    "solution": [
      "Hitung PTKP status K/1: Rp54.000.000 (WP sendiri) + Rp4.500.000 (kawin) + Rp4.500.000 (1 anak) = Rp63.000.000.",
      "Hitung PKP setahun: Rp163.000.000 - Rp63.000.000 = Rp100.000.000.",
      "Hitung PPh berlapis UU HPP: Lapisan I = 5% × Rp60.000.000 = Rp3.000.000; Lapisan II = 15% × (Rp100.000.000 - Rp60.000.000) = 15% × Rp40.000.000 = Rp6.000.000.",
      "Total PPh Pasal 21 terutang setahun = Rp3.000.000 + Rp6.000.000 = Rp9.000.000 (atau Rp750.000/bulan)."
    ]
  },
  {
    "id": "k11-cur-51",
    "conceptKey": "g11:bab7:pph-21-pegawai-tetap-biaya-jabatan-iuran-pensiun",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Simulasi Perhitungan PPh 21 Pegawai Tetap Status TK/0",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ibu Rina bekerja sebagai analis keuangan berstatus belum menikah tanpa tanggungan (TK/0, PTKP Rp54.000.000/tahun). Rincian penghasilan bruto dan pengurang wajib bulanan tertera pada tabel berikut. Berapakah PPh Pasal 21 terutang Ibu Rina untuk satu tahun penuh (tarif Lapisan I UU HPP = 5% hingga PKP Rp60.000.000)?",
    "media": {
      "type": "table",
      "title": "Rincian Slip Gaji Bulanan Ibu Rina (Status TK/0)",
      "caption": "Biaya jabatan sebesar 5% dari penghasilan bruto, maksimal Rp500.000/bulan.",
      "headers": [
        "Komponen Penghasilan / Pengurang",
        "Nilai per Bulan"
      ],
      "rows": [
        [
          "Gaji Pokok + Tunjangan Bruto",
          "Rp10.000.000"
        ],
        [
          "Biaya Jabatan (5%, maks Rp500.000)",
          "Rp500.000"
        ],
        [
          "Iuran Pensiun Dibayar Pegawai",
          "Rp200.000"
        ]
      ]
    },
    "options": [
      "Rp2.400.000",
      "Rp2.760.000",
      "Rp2.880.000",
      "Rp3.300.000",
      "Rp3.600.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Neto Sebulan = Bruto - Biaya Jabatan - Iuran Pensiun. Neto Setahun = 12 × Neto Sebulan. PKP = Neto Setahun - PTKP.",
    "solution": [
      "Hitung penghasilan neto sebulan: Rp10.000.000 - Rp500.000 (biaya jabatan 5%) - Rp200.000 (iuran pensiun) = Rp9.300.000/bulan.",
      "Hitung penghasilan neto setahun: 12 × Rp9.300.000 = Rp111.600.000.",
      "Hitung PKP: Rp111.600.000 - Rp54.000.000 (PTKP TK/0) = Rp57.600.000.",
      "Karena seluruh PKP berada di bawah Rp60.000.000, kenakan tarif Lapisan I (5%): 5% × Rp57.600.000 = Rp2.880.000/tahun (Rp240.000/bulan)."
    ]
  },
  {
    "id": "k11-cur-52",
    "conceptKey": "g11:bab7:perhitungan-pbb-p2-njop-tanah-bangunan-njoptkp",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Perhitungan PBB-P2 (NJOP & NJOPTKP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pak Hadi memiliki sebidang tanah beserta rumah tinggal di kawasan perkotaan dengan rincian Nilai Jual Objek Pajak (NJOP) pada tabel berikut. Apabila Pemerintah Kota menetapkan NJOPTKP sebesar Rp12.000.000 dan tarif PBB-P2 sebesar 0,1% dari NJOP Kena Pajak (NJOP - NJOPTKP), berapakah PBB-P2 terutang Pak Hadi setiap tahun?",
    "media": {
      "type": "table",
      "title": "Rincian Objek Pajak Bumi dan Bangunan (PBB-P2) Pak Hadi",
      "caption": "Tarif Perda PBB-P2: 0,1% × (Total NJOP - NJOPTKP).",
      "headers": [
        "Objek Pajak",
        "Luas (m²)",
        "NJOP per m²"
      ],
      "rows": [
        [
          "Tanah (Bumi)",
          "200 m²",
          "Rp1.500.000"
        ],
        [
          "Bangunan Rumah",
          "120 m²",
          "Rp2.000.000"
        ]
      ]
    },
    "options": [
      "Rp300.000",
      "Rp516.000",
      "Rp528.000",
      "Rp540.000",
      "Rp600.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Total NJOP = (Luas Tanah × NJOP Tanah) + (Luas Bangunan × NJOP Bangunan). PBB-P2 = Tarif × (Total NJOP - NJOPTKP).",
    "solution": [
      "Hitung NJOP Tanah: 200 × Rp1.500.000 = Rp300.000.000.",
      "Hitung NJOP Bangunan: 120 × Rp2.000.000 = Rp240.000.000.",
      "Jumlahkan Total NJOP: Rp300.000.000 + Rp240.000.000 = Rp540.000.000.",
      "Kurangkan NJOPTKP: Rp540.000.000 - Rp12.000.000 = Rp528.000.000. Maka PBB-P2 terutang = 0,1% × Rp528.000.000 = Rp528.000/tahun."
    ]
  },
  {
    "id": "k11-cur-53",
    "conceptKey": "g11:bab7:mekanisme-kredit-pajak-ppn-11-persen-kurang-bayar",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus PPN 11% Pajak Masukan vs Pajak Keluaran",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "PT Sinar Elektronik merupakan Pengusaha Kena Pajak (PKP) yang mencatat transaksi pembelian dan penjualan barang kena pajak selama masa pajak Maret (tarif PPN 11%) seperti pada tabel berikut. Berapakah PPN Kurang Bayar yang wajib disetorkan PT Sinar Elektronik ke kas negara?",
    "media": {
      "type": "table",
      "title": "Rekapitulasi Faktur Pajak PPN 11% PT Sinar Elektronik",
      "caption": "PPN Kurang/Lebih Bayar = Pajak Keluaran (PK) - Pajak Masukan (PM).",
      "headers": [
        "Jenis Transaksi",
        "Dasar Pengenaan Pajak (DPP)",
        "PPN 11%"
      ],
      "rows": [
        [
          "Pembelian stok dari pabrik (Pajak Masukan)",
          "Rp200.000.000",
          "Rp22.000.000"
        ],
        [
          "Penjualan ke toko ritel (Pajak Keluaran)",
          "Rp280.000.000",
          "Rp30.800.000"
        ]
      ]
    },
    "options": [
      "Rp8.800.000",
      "Rp22.000.000",
      "Rp30.800.000",
      "Rp52.800.000",
      "Rp8.000.000"
    ],
    "answerIndex": 0,
    "formulaHint": "PPN Kurang Bayar = Pajak Keluaran - Pajak Masukan = 11% × Nilai Tambah Penjualan.",
    "solution": [
      "Hitung Pajak Masukan (PPN yang dibayar saat membeli barang): 11% × Rp200.000.000 = Rp22.000.000.",
      "Hitung Pajak Keluaran (PPN yang dipungut saat menjual barang): 11% × Rp280.000.000 = Rp30.800.000.",
      "Kurangkan Pajak Masukan dari Pajak Keluaran: Rp30.800.000 - Rp22.000.000 = Rp8.800.000 (persis 11% dari nilai tambah Rp80.000.000)."
    ]
  },
  {
    "id": "k11-cur-54",
    "conceptKey": "g11:bab7:grafik-tax-ratio-asean-dan-kapasitas-fiskal",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Kemenkeu / OECD — Analisis Tax Ratio Kawasan ASEAN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan perbandingan rasio penerimaan pajak terhadap PDB (Tax Ratio dalam %) empat negara anggota ASEAN. Apabila Negara A memiliki Tax Ratio masih rendah di kisaran 10,3% dibandingkan standar ideal negara berkembang (15%+), strategi reformasi perpajakan paling sehat untuk mendongkrak Tax Ratio tanpa melumpuhkan dunia usaha adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Rasio Pajak Terhadap PDB (Tax Ratio %)",
      "caption": "Tax Ratio = (Total Penerimaan Perpajakan ÷ PDB Nominal) × 100%.",
      "data": {
        "labels": [
          "Negara A",
          "Negara B",
          "Negara C",
          "Negara D"
        ],
        "values": [
          10.3,
          12.6,
          15.8,
          17.4
        ],
        "unit": "%"
      }
    },
    "options": [
      "Menaikkan tarif pajak berkali-kali lipat hanya pada karyawan formal yang sudah patuh tanpa memperluas basis wajib pajak",
      "Ekstensifikasi basis pajak (mendata sektor informal/ekonomi digital yang belum terjamah), digitalisasi sistem inti administrasi pajak (Coretax), dan meningkatkan kepatuhan sukarela",
      "Menghapus seluruh faktur pajak elektronik agar pengusaha tidak perlu melapor SPT tahunan",
      "Menurunkan PDB nasional secara sengaja agar angka persentase rasio pajak terlihat lebih besar",
      "Menghentikan seluruh layanan publik sehingga negara tidak lagi memerlukan penerimaan pajak"
    ],
    "answerIndex": 1,
    "formulaHint": "Menaikkan Tax Ratio secara sehat dilakukan lewat EKSTENSIFIKASI (memperluas jumlah wajib pajak/basis ekonomi) dan digitalisasi kepatuhan, bukan membebani pembayar pajak yang sama secara berlebihan.",
    "solution": [
      "Tax Ratio rendah umumnya disebabkan besarnya sektor informal (shadow economy) dan celah kepatuhan wajib pajak.",
      "Memperluas basis pajak ke sektor yang selama ini belum terdata, memanfaatkan teknologi digitalisasi administrasi perpajakan, dan mendorong kepatuhan sukarela meningkatkan penerimaan negara secara adil tanpa mencekik pelaku usaha formal."
    ]
  },
  {
    "id": "k11-cur-55",
    "conceptKey": "g11:bab7:kurva-tarif-pajak-progresif-vs-proporsional-keadilan",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Jenis Tarif Pajak & Keadilan Vertikal",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan persentase tarif pajak pada lima lapisan Penghasilan Kena Pajak (PKP) Orang Pribadi di Indonesia berdasarkan UU HPP (5%, 15%, 25%, 30%, dan 35%). Karakteristik jenis tarif pajak pada grafik tersebut beserta asas keadilan yang diwujudkannya adalah...",
    "media": {
      "type": "chart_line",
      "title": "Struktur Lapisan Tarif Pajak Penghasilan Orang Pribadi (%)",
      "caption": "Lapisan I (<=60jt), II (60–250jt), III (250–500jt), IV (500jt–5M), V (>5M).",
      "data": {
        "labels": [
          "Lap I",
          "Lap II",
          "Lap III",
          "Lap IV",
          "Lap V"
        ],
        "values": [
          5,
          15,
          25,
          30,
          35
        ],
        "unit": "%",
        "yLabel": "Tarif (%)"
      }
    },
    "options": [
      "Tarif Degresif — persentase tarif menurun seiring bertambahnya pendapatan",
      "Tarif Proporsional — persentase tarif selalu tetap pada setiap lapisan pendapatan",
      "Tarif Tetap — nominal rupiah pajak sama persis bagi semua penduduk tanpa melihat penghasilan",
      "Tarif Progresif — persentase tarif meningkat seiring naiknya dasar pengenaan pajak guna mewujudkan keadilan vertikal (ability to pay)",
      "Tarif Regresif — beban persentase pajak paling berat dipikul masyarakat berpenghasilan terendah"
    ],
    "answerIndex": 3,
    "formulaHint": "Tarif Progresif (PPh OP): % tarif naik saat PKP naik → adil secara vertikal. Tarif Proporsional (PPN 11%): % tarif tetap. Tarif Tetap (Bea Meterai Rp10.000): nominal Rp tetap.",
    "solution": [
      "Grafik jelas menunjukkan persentase tarif naik bertahap dari 5% hingga 35% seiring naiknya lapisan PKP — inilah ciri Tarif Progresif.",
      "Tarif progresif menerapkan asas kemampuan membayar (ability to pay / keadilan vertikal): wajib pajak berpenghasilan jauh lebih besar berkontribusi dengan persentase lebih tinggi."
    ]
  },
  {
    "id": "k11-cur-56",
    "conceptKey": "g11:bab7:pajak-langsung-tidak-langsung-pusat-dan-daerah",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN Ekonomi SMA — Klasifikasi Jenis Pajak di Indonesia",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Tentukan Benar atau Salah penggolongan pajak berdasarkan golongan (langsung vs tidak langsung) dan lembaga pemungutnya (pusat vs daerah) berikut!",
    "statements": [
      {
        "text": "Pajak Penghasilan (PPh) dan Pajak Bumi dan Bangunan (PBB) termasuk Pajak Langsung karena bebannya dipikul sendiri oleh wajib pajak dan tidak dapat dilimpahkan kepada pihak lain.",
        "answer": true,
        "explanation": "Pajak langsung dikenakan berkala atas subjek/harta wajib pajak dan ditanggung langsung oleh wajib pajak tersebut."
      },
      {
        "text": "Pajak Pertambahan Nilai (PPN) dan Cukai termasuk Pajak Tidak Langsung karena pemungutannya dapat dilimpahkan/digeserkan penjual ke konsumen akhir melalui harga barang.",
        "answer": true,
        "explanation": "Pengusaha menyetor PPN ke negara, tetapi beban ekonominya dibayar oleh pembeli akhir."
      },
      {
        "text": "Pajak Kendaraan Bermotor (PKB) dan Bea Balik Nama Kendaraan Bermotor (BBNKB) merupakan Pajak Daerah yang dikelola oleh Pemerintah Provinsi.",
        "answer": true,
        "explanation": "PKB, BBNKB, dan Pajak Bahan Bakar Kendaraan Bermotor adalah pajak daerah tingkat provinsi."
      },
      {
        "text": "Pajak Pertambahan Nilai (PPN) dan Bea Meterai merupakan Pajak Daerah tingkat kabupaten/kota yang hasilnya masuk 100% ke kas desa.",
        "answer": false,
        "explanation": "PPN, PPnBM, PPh, dan Bea Meterai adalah PAJAK PUSAT yang dikelola Direktorat Jenderal Pajak (Kementerian Keuangan)."
      }
    ],
    "formulaHint": "Pajak Pusat (DJP): PPh, PPN, PPnBM, Bea Meterai, PBB-P3. Pajak Daerah: PKB/BBNKB (Provinsi), PBB-P2/PBJT Hotel-Restoran/Reklame (Kab/Kota).",
    "solution": [
      "(1) Benar — PPh dan PBB adalah pajak langsung yang ditanggung langsung oleh wajib pajak terdaftar.",
      "(2) Benar — PPN dan cukai adalah pajak tidak langsung karena bebannya digeserkan ke konsumen akhir.",
      "(3) Benar — PKB dan BBNKB merupakan pajak daerah kewenangan pemerintah provinsi.",
      "(4) Salah — PPN dan Bea Meterai adalah pajak pusat yang dikelola DJP untuk APBN."
    ]
  },
  {
    "id": "k11-cur-57",
    "conceptKey": "g11:bab7:sistem-pemungutan-pajak-dan-empat-fungsi-pajak",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Sistem Pemungutan & Fungsi Regulerend Pajak",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai sistem pemungutan pajak dan fungsi pajak dalam perekonomian berikut ini!",
    "statements": [
      {
        "text": "Pada Self Assessment System, wajib pajak diberi kepercayaan untuk menghitung, memperhitungkan, menyetor, dan melaporkan sendiri (melalui SPT) besarnya pajak terutang.",
        "answer": true,
        "explanation": "Indonesia menerapkan Self Assessment System untuk PPh Badan/Orang Pribadi dan PPN."
      },
      {
        "text": "Pemotongan PPh Pasal 21 oleh bendahara perusahaan dari gaji bulanan pegawai lalu disetorkan ke kas negara merupakan contoh Withholding System.",
        "answer": true,
        "explanation": "Withholding System memberi wewenang kepada pihak ketiga (pemberi kerja/bank) untuk memotong dan menyetor pajak."
      },
      {
        "text": "Pengenaan tarif PPnBM tinggi pada kendaraan mewah dan cukai tinggi pada rokok untuk mengendalikan konsumsi barang tertentu mencerminkan Fungsi Mengatur (Regulerend).",
        "answer": true,
        "explanation": "Fungsi Regulerend memanfaatkan instrumen pajak untuk mengarahkan perilaku ekonomi dan sosial masyarakat."
      },
      {
        "text": "Official Assessment System berarti wajib pajak bebas menentukan sendiri tarif pajak yang ingin dibayarnya tanpa ketetapan dari petugas fiskus.",
        "answer": false,
        "explanation": "Justru pada Official Assessment System (contoh: SPPT PBB), petugas pajak/fiskus yang berwenang menetapkan besarnya pajak terutang."
      }
    ],
    "formulaHint": "Self Assessment = wajib pajak hitung-setor-lapor sendiri; Official Assessment = ditetapkan fiskus; Withholding = dipotong pihak ketiga. Budgeter = sumber dana; Regulerend = pengatur perilaku.",
    "solution": [
      "(1) Benar — Pelaporan SPT Tahunan oleh wajib pajak adalah ciri utama Self Assessment System.",
      "(2) Benar — Pemberi kerja bertindak sebagai pihak ketiga pemotong PPh 21 (Withholding System).",
      "(3) Benar — Pengendalian konsumsi barang mewah/rokok lewat pajak tinggi adalah wujud Fungsi Regulerend.",
      "(4) Salah — Pada Official Assessment System, fiskus (aparat pajak) yang menetapkan besarnya pajak terutang."
    ]
  },
  {
    "id": "k11-cur-58",
    "conceptKey": "g11:bab7:reformasi-pajak-modern-nik-npwp-pmse-umkm",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Reformasi Pajak Digital & Insentif UMKM UU HPP",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah memberlakukan sejumlah pembaruan perpajakan melalui UU HPP untuk menyesuaikan diri dengan ekonomi digital dan melindungi pelaku UMKM. Evaluasilah kebenaran pernyataan berikut!",
    "statements": [
      {
        "text": "Pengintegrasian Nomor Induk Kependudukan (NIK) sebagai NPWP bertujuan menyederhanakan administrasi layanan publik sekaligus meningkatkan keakuratan basis data wajib pajak.",
        "answer": true,
        "explanation": "Single Identity Number (NIK = NPWP) memudahkan wajib pajak tanpa berarti semua pemilik KTP otomatis wajib bayar pajak bila penghasilannya masih di bawah PTKP."
      },
      {
        "text": "Sesuai UU HPP, wajib pajak orang pribadi pelaku UMKM dengan omzet bruto sampai dengan Rp500.000.000 dalam satu tahun pajak tidak dikenai PPh Final 0,5% (batas tidak kena pajak UMKM).",
        "answer": true,
        "explanation": "Insentif omzet bebas pajak hingga Rp500 juta/tahun melindungi pedagang mikro dan usaha rintisan pemula."
      },
      {
        "text": "Pemungutan PPN Perdagangan Melalui Sistem Elektronik (PPN PMSE) atas langganan aplikasi streaming dan cloud luar negeri bertujuan menciptakan kesetaraan perlakuan (level playing field) dengan pelaku usaha dalam negeri.",
        "answer": true,
        "explanation": "Perusahaan digital global yang menikmati pasar Indonesia diwajibkan memungut PPN sebagaimana penyedia layanan domestik."
      },
      {
        "text": "Dengan berlakunya NIK sebagai NPWP, pelajar SMA yang belum berpenghasilan sama sekali otomatis wajib membayar PPh setiap bulan.",
        "answer": false,
        "explanation": "Kewajiban membayar PPh hanya berlaku bila syarat subjektif DAN syarat objektif (penghasilan melebihi PTKP) terpenuhi."
      }
    ],
    "formulaHint": "NIK = NPWP tetap mematuhi syarat objektif PTKP. UMKM Orang Pribadi: omzet ≤ Rp500 juta/tahun bebas PPh Final 0,5%. PPN PMSE: kesetaraan pajak platform digital asing.",
    "solution": [
      "(1) Benar — Integrasi NIK-NPWP mempermudah administrasi dan memperkuat transparansi data pajak.",
      "(2) Benar — UU HPP membebaskan PPh Final 0,5% atas bagian omzet hingga Rp500 juta/tahun bagi UMKM orang pribadi.",
      "(3) Benar — PPN PMSE menciptakan keadilan pajak antara platform digital lintas negara dan usaha dalam negeri.",
      "(4) Salah — Pelajar tanpa penghasilan di atas PTKP tidak memiliki kewajiban membayar PPh meski sudah memiliki NIK."
    ]
  },
  {
    "id": "k11-cur-59",
    "conceptKey": "g11:bab8:keunggulan-komparatif-david-ricardo-dtdn-dan-keuntungan-tukar",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 8: Perdagangan Internasional)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut menunjukkan kapasitas produksi per hari per pekerja di Indonesia dan Vietnam untuk komoditas Kopi dan Kain. Meskipun Indonesia unggul mutlak pada kedua komoditas, menurut Teori Keunggulan Komparatif David Ricardo, spesialisasi yang saling menguntungkan serta keuntungan Indonesia jika Dasar Tukar Internasional (DTI) disepakati 1 m Kain = 3 kg Kopi adalah...",
    "media": {
      "type": "table",
      "title": "Kapasitas Produksi per Hari per Pekerja (Kopi vs Kain)",
      "caption": "Bandingkan biaya peluang (Dasar Tukar Dalam Negeri / DTDN) di kedua negara.",
      "headers": [
        "Negara",
        "Kopi (kg)",
        "Kain (meter)"
      ],
      "rows": [
        [
          "Indonesia",
          "12 kg",
          "6 meter"
        ],
        [
          "Vietnam",
          "8 kg",
          "2 meter"
        ]
      ]
    },
    "options": [
      "Indonesia berspesialisasi di Kopi dan Vietnam di Kain dengan keuntungan 2 kg kopi per meter kain",
      "Indonesia berspesialisasi di Kain (biaya peluang 2 kg kopi < Vietnam 4 kg kopi), dan saat mengekspor 1 m Kain pada DTI 3 kg Kopi, Indonesia untung 1 kg Kopi per meter",
      "Vietnam tidak mungkin berdagang dengan Indonesia karena kalah produktif di kedua barang",
      "Indonesia berspesialisasi di Kain dengan keuntungan 4 kg kopi per meter kain",
      "Vietnam berspesialisasi di Kain (biaya peluang 0,25 kg kopi) dan Indonesia di Kopi"
    ],
    "answerIndex": 1,
    "formulaHint": "Biaya peluang Kain (DTDN): Indonesia = 12/6 = 2 kg Kopi; Vietnam = 8/2 = 4 kg Kopi. Spesialisasi negara pada barang dengan biaya peluang TERKECIL.",
    "solution": [
      "Hitung DTDN di Indonesia: 6 m Kain = 12 kg Kopi → 1 m Kain = 2 kg Kopi (dan 1 kg Kopi = 0,5 m Kain).",
      "Hitung DTDN di Vietnam: 2 m Kain = 8 kg Kopi → 1 m Kain = 4 kg Kopi (dan 1 kg Kopi = 0,25 m Kain).",
      "Bandingkan biaya peluang: Indonesia lebih murah memproduksi Kain (2 kg Kopi < 4 kg Kopi) → Indonesia spesialisasi KAIN; Vietnam lebih murah memproduksi Kopi (0,25 m Kain < 0,5 m Kain) → Vietnam spesialisasi KOPI.",
      "Pada DTI 1 m Kain = 3 kg Kopi: Indonesia menukar 1 m Kain (biaya dalam negeri 2 kg Kopi) dan memperoleh 3 kg Kopi → untung 3 - 2 = 1 kg Kopi per meter kain (Vietnam juga hemat 4 - 3 = 1 kg Kopi)."
    ]
  },
  {
    "id": "k11-cur-60",
    "conceptKey": "g11:bab8:keunggulan-mutlak-adam-smith-spesialisasi-dua-negara",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Teori Keunggulan Mutlak Adam Smith",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tabel berikut menampilkan hasil produksi per jam kerja untuk komoditas Beras dan Teh di Negara X dan Negara Y. Berdasarkan Teori Keunggulan Mutlak (Absolute Advantage) dari Adam Smith, arah spesialisasi dan perdagangan yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Output Produksi per Jam Kerja (Beras vs Teh)",
      "caption": "Keunggulan mutlak dimiliki negara yang menghasilkan output lebih besar dengan input sama.",
      "headers": [
        "Negara",
        "Beras (kg/jam)",
        "Teh (kg/jam)"
      ],
      "rows": [
        [
          "Negara X",
          "25 kg",
          "10 kg"
        ],
        [
          "Negara Y",
          "15 kg",
          "30 kg"
        ]
      ]
    },
    "options": [
      "Negara X mengekspor Teh dan mengimpor Beras dari Negara Y",
      "Negara X memproduksi sendiri kedua komoditas karena lebih unggul di keduanya",
      "Negara Y mengekspor Beras dan mengimpor Teh dari Negara X",
      "Kedua negara menghentikan perdagangan agar neraca tetap nol",
      "Negara X berspesialisasi mengekspor Beras (25 > 15) dan mengimpor Teh, sedangkan Negara Y berspesialisasi mengekspor Teh (30 > 10) dan mengimpor Beras"
    ],
    "answerIndex": 4,
    "formulaHint": "Absolute Advantage (Adam Smith): negara mengekspor barang yang produktivitas absolutnya lebih tinggi daripada mitra dagangnya.",
    "solution": [
      "Pada komoditas Beras, Negara X menghasilkan 25 kg/jam (> 15 kg/jam milik Negara Y), sehingga Negara X unggul mutlak di Beras.",
      "Pada komoditas Teh, Negara Y menghasilkan 30 kg/jam (> 10 kg/jam milik Negara X), sehingga Negara Y unggul mutlak di Teh.",
      "Sesuai teori Adam Smith, Negara X fokus mengekspor Beras dan mengimpor Teh, sementara Negara Y mengekspor Teh dan mengimpor Beras."
    ]
  },
  {
    "id": "k11-cur-61",
    "conceptKey": "g11:bab8:kurva-dampak-tarif-bea-masuk-impor-baja",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / SIMAK UI — Dampak Kesejahteraan Tarif Bea Masuk",
    "source_url": "https://simak.ui.ac.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah mengenakan tarif bea masuk sebesar 15% atas baja impor murah guna melindungi industri baja nasional sehingga kurva pasokan pasar domestik bergeser ke kiri atas (S1 → S2) dan harga domestik naik seperti pada grafik berikut. Dampak ekonomi menyeluruh dari kebijakan tarif bea masuk tersebut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Pengenaan Tarif Bea Masuk Impor Baja",
      "caption": "Area berwarna menunjukkan tambahan penerimaan bea masuk negara; harga domestik naik dari E1 ke E2.",
      "data": {
        "xLabel": "Kuantitas Baja (Q)",
        "yLabel": "Harga Baja (P)",
        "shift": "supply_left",
        "eq1Label": "E1 (Tanpa Tarif)",
        "eq2Label": "E2 (Dengan Tarif)",
        "taxBox": true
      }
    },
    "options": [
      "Produsen baja domestik diuntungkan dan pemerintah memperoleh penerimaan bea masuk, namun konsumen/industri pengguna baja membayar harga lebih mahal sehingga surplus konsumen turun dan muncul deadweight loss",
      "Konsumen domestik menikmati harga baja jauh lebih murah sementara produsen domestik gulung tikar",
      "Volume impor baja melonjak tajam karena tarif menurunkan harga barang luar negeri",
      "Pemerintah tidak memperoleh penerimaan apa pun karena seluruh selisih harga diberikan ke eksportir asing",
      "Surplus konsumen dan surplus produsen keduanya meningkat secara bersamaan tanpa biaya efisiensi"
    ],
    "answerIndex": 0,
    "formulaHint": "Dampak Tarif Bea Masuk: Harga domestik ↑, Produksi lokal ↑ (Surplus Produsen ↑), Impor ↓, Konsumsi ↓ (Surplus Konsumen ↓), Penerimaan Negara ↑, muncul Deadweight Loss.",
    "solution": [
      "Pengenaan tarif bea masuk menaikkan harga baja di dalam negeri sehingga melindungi produsen baja lokal (surplus produsen naik) dan memberi penerimaan fiskal bea masuk bagi APBN.",
      "Namun di sisi lain, industri konstruksi/konsumen harus membayar harga lebih mahal (surplus konsumen turun tajam) dan timbul beban baku inefisiensi alokasi (deadweight loss)."
    ]
  },
  {
    "id": "k11-cur-62",
    "conceptKey": "g11:bab8:tahapan-integrasi-ekonomi-regional-fta-hingga-uni-ekonomi",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Tingkat Integrasi Ekonomi Regional (AFTA & MEA)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menggambarkan empat tingkatan integrasi ekonomi regional dari yang paling longgar hingga paling terpadu. Perbedaan utama antara tahap Common Market (Pasar Bersama, seperti aspirasi Masyarakat Ekonomi ASEAN/MEA) dibandingkan Free Trade Area (FTA seperti AFTA) adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Tahapan Integrasi Ekonomi Regional Internasional",
      "caption": "Dari penghapusan tarif internal hingga harmonisasi kebijakan moneter/fiskal.",
      "data": {
        "steps": [
          "Free Trade Area",
          "Customs Union",
          "Common Market",
          "Economic Union"
        ]
      }
    },
    "options": [
      "Pada Common Market setiap negara anggota justru menaikkan tarif bea masuk sebesar 100% terhadap sesama anggota",
      "Common Market hanya menghapus tarif barang pertanian tanpa mengatur mobilitas tenaga kerja atau modal",
      "Customs Union melarang seluruh perdagangan barang dengan negara di luar kawasan",
      "Free Trade Area sudah memiliki mata uang tunggal seperti Euro sedangkan Common Market belum",
      "Common Market melangkah lebih jauh dari FTA dengan menerapkan tarif eksternal seragam sekaligus membuka arus bebas faktor produksi (tenaga kerja terampil dan modal/investasi) antarnegara anggota"
    ],
    "answerIndex": 4,
    "formulaHint": "FTA: hapus tarif internal; Customs Union: + tarif eksternal bersama; Common Market: + arus bebas modal & tenaga kerja; Economic Union: + harmonisasi kebijakan ekonomi/mata uang.",
    "solution": [
      "Pada Free Trade Area (FTA), anggota hanya menghapus hambatan tarif di antara mereka sendiri tetapi masing-masing bebas menetapkan tarif terhadap negara non-anggota.",
      "Common Market menambahkan tarif eksternal bersama (dari Customs Union) PLUS kebebasan pergerakan faktor produksi (modal, investasi, jasa, dan tenaga kerja terampil) lintas batas negara anggota."
    ]
  },
  {
    "id": "k11-cur-63",
    "conceptKey": "g11:bab8:instrumen-proteksi-kuota-subsidi-ekspor-dan-dumping",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Instrumen Proteksi & Politik Dumping",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Berbagai negara menerapkan instrumen kebijakan perdagangan untuk melindungi industri domestiknya. Tentukan Benar atau Salah pernyataan mengenai instrumen proteksi berikut!",
    "statements": [
      {
        "text": "Kuota impor adalah pembatasan jumlah fisik maksimum barang tertentu yang boleh masuk ke suatu negara dalam periode tertentu, yang tidak secara langsung menghasilkan penerimaan tarif bagi kas negara kecuali izin kuotanya dilelang.",
        "answer": true,
        "explanation": "Berbeda dari tarif yang langsung menyumbang kas negara, kuota membatasi volume fisik barang impor."
      },
      {
        "text": "Politik Dumping terjadi ketika eksportir menjual barang di pasar luar negeri dengan harga lebih murah daripada harga di pasar domestiknya sendiri untuk merebut pangsa pasar, dan dapat dibalas dengan Bea Masuk Anti-Dumping (BMAD).",
        "answer": true,
        "explanation": "Dumping merusak persaingan sehat industri lokal negara tujuan sehingga WTO mengizinkan pengenaan BMAD."
      },
      {
        "text": "Subsidi ekspor diberikan pemerintah kepada produsen dalam negeri agar harga jual produk ekspor mereka lebih kompetitif di pasar internasional.",
        "answer": true,
        "explanation": "Subsidi menurunkan biaya efektif eksportir sehingga mampu bersaing di pasar global."
      },
      {
        "text": "Embargo perdagangan adalah kebijakan membebaskan seluruh bea masuk impor hingga 0% terhadap negara mitra strategis.",
        "answer": false,
        "explanation": "Embargo justru merupakan larangan total perdagangan (ekspor dan/atau impor) terhadap negara tertentu, biasanya karena alasan politik atau keamanan."
      }
    ],
    "formulaHint": "Tarif = pajak impor; Kuota = batas volume impor; Dumping = jual lebih murah di LN; Embargo = larangan dagang total.",
    "solution": [
      "(1) Benar — Kuota membatasi jumlah fisik impor sehingga rente kuota umumnya dinikmati pemegang izin impor (kecuali dilelang).",
      "(2) Benar — Dumping adalah diskriminasi harga lebih rendah di pasar ekspor yang ditangkal melalui BMAD.",
      "(3) Benar — Subsidi ekspor membantu meningkatkan daya saing harga produk ekspor nasional.",
      "(4) Salah — Embargo adalah larangan perdagangan total, bukan pembebasan tarif."
    ]
  },
  {
    "id": "k11-cur-64",
    "conceptKey": "g11:bab8:organisasi-kerja-sama-ekonomi-wto-imf-apec-g20",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UN / UTBK Ekonomi — Peran Lembaga Kerja Sama Ekonomi Global",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "matrix_tf",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Tentukan Benar atau Salah kesesuaian nama lembaga kerja sama ekonomi internasional dengan mandat utamanya berikut ini!",
    "statements": [
      {
        "text": "World Trade Organization (WTO) berfungsi mengatur aturan perdagangan bebas multilateral serta menyelesaikan sengketa dagang antarnegara anggota secara hukum.",
        "answer": true,
        "explanation": "WTO meneruskan GATT sebagai wasit aturan dan penyelesai sengketa perdagangan global."
      },
      {
        "text": "International Monetary Fund (IMF) berperan menjaga stabilitas sistem moneter global dan menyediakan bantuan pinjaman jangka pendek bagi negara yang mengalami krisis neraca pembayaran.",
        "answer": true,
        "explanation": "IMF berfokus pada stabilitas moneter/kurs dan krisis neraca pembayaran, berbeda dengan Bank Dunia yang fokus proyek pembangunan jangka panjang."
      },
      {
        "text": "G20 merupakan forum kerja sama ekonomi utama yang beranggotakan 19 negara ekonomi terbesar (termasuk Indonesia) ditambah Uni Eropa dan Uni Afrika.",
        "answer": true,
        "explanation": "Indonesia adalah satu-satunya negara ASEAN anggota tetap G20 dan pernah memegang Presidensi G20 Bali 2022."
      },
      {
        "text": "APEC (Asia-Pacific Economic Cooperation) adalah lembaga militer eksklusif negara-negara Eropa Barat yang menggunakan mata uang Euro.",
        "answer": false,
        "explanation": "APEC adalah forum kerja sama ekonomi negara-negara lingkar Samudra Pasifik (termasuk Indonesia, AS, Jepang, Australia) yang bersifat sukarela dan non-mengikat."
      }
    ],
    "formulaHint": "WTO = aturan & sengketa dagang; IMF = stabilitas moneter & krisis neraca pembayaran; Bank Dunia = pembiayaan proyek pembangunan; APEC = forum ekonomi Asia-Pasifik; G20 = 20 ekonomi utama dunia.",
    "solution": [
      "(1) Benar — WTO memfasilitasi perjanjian dagang multilateral dan panel penyelesaian sengketa dagang.",
      "(2) Benar — IMF membantu negara menghadapi krisis neraca pembayaran dan menjaga stabilitas moneter internasional.",
      "(3) Benar — G20 mempertemukan perekonomian utama dunia termasuk Indonesia dalam koordinasi makroekonomi global.",
      "(4) Salah — APEC adalah forum ekonomi kawasan Asia-Pasifik, bukan pakta militer Eropa."
    ]
  },
  {
    "id": "k11-cur-65",
    "conceptKey": "g11:bab8:evaluasi-hilirisasi-larangan-ekspor-mentah-dan-sengketa-wto",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Hilirisasi Nikel & Tantangan Perdagangan Global",
    "questionType": "matrix_tf",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Kebijakan Indonesia melarang ekspor bijih nikel mentah untuk mendorong pembangunan smelter hilirisasi di dalam negeri memicu lonjakan ekspor produk olahan sekaligus gugatan dari mitra dagang di WTO. Evaluasilah pernyataan berikut!",
    "statements": [
      {
        "text": "Kebijakan hilirisasi berhasil melipatgandakan nilai tambah ekspor produk turunan nikel (feronikel, bahan baterai EV) dan membuka lapangan kerja industri pengolahan di daerah tambang.",
        "answer": true,
        "explanation": "Mengolah bijih mentah menjadi produk setengah jadi/jadi menaikkan nilai ekspor berkali lipat dibanding menjual bahan mentah."
      },
      {
        "text": "Di sisi perdagangan internasional, pembatasan ekspor bahan mentah berisiko menghadapi gugatan di panel WTO karena dianggap melanggar prinsip penghapusan pembatasan kuantitatif (GATT Pasal XI).",
        "answer": true,
        "explanation": "Negara pengimpor bahan mentah (seperti Uni Eropa) menggunakan ketentuan GATT di WTO untuk menggugat larangan ekspor bahan mentah."
      },
      {
        "text": "Untuk memperkuat posisi diplomasi dagang di masa depan, Indonesia juga dapat memadukan bea keluar progresif, insentif investasi smelter hijau, dan perjanjian dagang bilateral/regional.",
        "answer": true,
        "explanation": "Instrumen tarif/bea keluar dan insentif industri hijau lebih fleksibel secara aturan dagang internasional dibanding larangan total semata."
      },
      {
        "text": "Hilirisasi komoditas bertujuan menurunkan harga jual produk ekspor Indonesia serendah mungkin agar tetap mengekspor tanah dan batuan mentah.",
        "answer": false,
        "explanation": "Justru tujuan utama hilirisasi adalah menghentikan ketergantungan pada ekspor bahan mentah murah dan meningkatkan nilai tambah produk olahan."
      }
    ],
    "formulaHint": "Hilirisasi meningkatkan nilai tambah domestik & devisa, namun tetap perlu menavigasi aturan perdagangan bebas WTO dan standar keberlanjutan lingkungan.",
    "solution": [
      "(1) Benar — Nilai ekspor produk olahan nikel meningkat drastis dan menumbuhkan pusat industri baru di luar Jawa.",
      "(2) Benar — Larangan ekspor kuantitatif kerap disengketakan mitra dagang berdasarkan aturan GATT/WTO.",
      "(3) Benar — Kombinasi bea keluar, standar ramah lingkungan (ESG), dan diplomasi perjanjian dagang memperkuat daya tahan hilirisasi.",
      "(4) Salah — Hilirisasi justru meninggalkan ekspor bahan mentah menuju produk industri bernilai jual tinggi."
    ]
  },
  {
    "id": "k11-cur-66",
    "conceptKey": "g11:bab9:kalkulasi-kurs-beli-dan-kurs-jual-valuta-asing-bank",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 9: Kurs Valuta Asing)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebelum berangkat mengikuti konferensi pelajar di luar negeri, Dinda menukarkan Rupiah untuk membeli uang tunai USD 2.500 di bank devisa. Sepulang ke Indonesia, ia masih memiliki sisa USD 300 dan menukarkannya kembali menjadi Rupiah pada tabel kurs bank yang sama berikut. Berapakah Rupiah yang dibayar Dinda saat berangkat dan Rupiah yang diterima kembali saat pulang?",
    "media": {
      "type": "table",
      "title": "Daftar Kurs Valuta Asing Bank Devisa Nusantara",
      "caption": "Ingat sudut pandang BANK: Kurs Jual saat bank menjual valas ke nasabah; Kurs Beli saat bank membeli valas dari nasabah.",
      "headers": [
        "Mata Uang",
        "Kurs Beli (Bank Membeli)",
        "Kurs Jual (Bank Menjual)"
      ],
      "rows": [
        [
          "USD (Dolar AS)",
          "Rp15.800",
          "Rp16.000"
        ],
        [
          "SGD (Dolar Singapura)",
          "Rp11.750",
          "Rp11.900"
        ],
        [
          "JPY (Yen Jepang)",
          "Rp104",
          "Rp108"
        ]
      ]
    },
    "options": [
      "Membayar Rp39.500.000 saat berangkat dan menerima Rp4.800.000 saat pulang",
      "Membayar Rp40.000.000 saat berangkat dan menerima Rp4.800.000 saat pulang",
      "Membayar Rp39.500.000 saat berangkat dan menerima Rp4.740.000 saat pulang",
      "Membayar Rp40.000.000 saat berangkat dan menerima Rp4.740.000 saat pulang",
      "Membayar Rp40.500.000 saat berangkat dan menerima Rp4.500.000 saat pulang"
    ],
    "answerIndex": 3,
    "formulaHint": "Selalu pakai sudut pandang BANK/MONEY CHANGER: Rp → Valas = Bank MENJUAL valas (pakai Kurs Jual). Valas → Rp = Bank MEMBELI valas (pakai Kurs Beli).",
    "solution": [
      "Saat berangkat, Dinda menukar Rupiah menjadi USD 2.500 berarti bank MENJUAL USD → gunakan Kurs Jual (Rp16.000): 2.500 × Rp16.000 = Rp40.000.000.",
      "Saat pulang, Dinda menukar sisa USD 300 kembali ke Rupiah berarti bank MEMBELI USD → gunakan Kurs Beli (Rp15.800): 300 × Rp15.800 = Rp4.740.000.",
      "Jadi pengeluaran awal Rp40.000.000 dan penerimaan kembali Rp4.740.000 (pengeluaran bersih Rp35.260.000)."
    ]
  },
  {
    "id": "k11-cur-67",
    "conceptKey": "g11:bab9:kalkulasi-saldo-neraca-pembayaran-current-dan-financial",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi / BI — Struktur & Saldo Neraca Pembayaran (BOP)",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat ringkasan komponen Neraca Pembayaran (Balance of Payments) suatu negara selama satu tahun (dalam USD miliar). Berapakah saldo Transaksi Berjalan (Current Account) dan Saldo Neraca Pembayaran Keseluruhan negara tersebut?",
    "media": {
      "type": "table",
      "title": "Ringkasan Neraca Pembayaran Internasional (USD Miliar)",
      "caption": "Tanda (+) = arus masuk devisa (kredit); Tanda (-) = arus keluar devisa (debit).",
      "headers": [
        "Pos Neraca Pembayaran",
        "Nilai (USD Miliar)"
      ],
      "rows": [
        [
          "Ekspor Barang",
          "+240"
        ],
        [
          "Impor Barang",
          "-205"
        ],
        [
          "Neraca Jasa (Neto)",
          "-18"
        ],
        [
          "Pendapatan Primer (Neto)",
          "-25"
        ],
        [
          "Pendapatan Sekunder / Remitansi (Neto)",
          "+6"
        ],
        [
          "Transaksi Modal & Finansial (Neto)",
          "+14"
        ]
      ]
    },
    "options": [
      "Transaksi Berjalan Defisit USD 2 miliar; Neraca Pembayaran Keseluruhan Surplus USD 12 miliar (cadangan devisa bertambah)",
      "Transaksi Berjalan Surplus USD 35 miliar; Neraca Pembayaran Keseluruhan Surplus USD 49 miliar",
      "Transaksi Berjalan Defisit USD 8 miliar; Neraca Pembayaran Keseluruhan Surplus USD 6 miliar",
      "Transaksi Berjalan Surplus USD 2 miliar; Neraca Pembayaran Keseluruhan Surplus USD 16 miliar",
      "Transaksi Berjalan Defisit USD 2 miliar; Neraca Pembayaran Keseluruhan Defisit USD 16 miliar"
    ],
    "answerIndex": 0,
    "formulaHint": "Transaksi Berjalan = (Ekspor - Impor Barang) + Jasa + Pendapatan Primer + Sekunder. Saldo BOP = Transaksi Berjalan + Transaksi Modal & Finansial.",
    "solution": [
      "Hitung Neraca Perdagangan Barang: +240 - 205 = +USD 35 miliar.",
      "Hitung saldo Transaksi Berjalan (Current Account): +35 - 18 - 25 + 6 = -USD 2 miliar (Defisit USD 2 miliar).",
      "Jumlahkan dengan Transaksi Modal & Finansial (+USD 14 miliar): Saldo BOP Keseluruhan = -2 + 14 = +USD 12 miliar (Surplus USD 12 miliar, yang menambah posisi cadangan devisa negara)."
    ]
  },
  {
    "id": "k11-cur-68",
    "conceptKey": "g11:bab9:kurva-pasar-valas-lonjakan-permintaan-usd-depresiasi",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Mekanisme Permintaan Valas & Depresiasi Kurs",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Kurva pasar valuta asing (USD terhadap Rupiah) berikut memperlihatkan pergeseran kurva permintaan Dolar AS ke kanan (D1 → D2) sehingga kurs keseimbangan bergeser dari E1 (Rp15.500/USD) naik ke E2 (Rp16.200/USD). Pemicu dan istilah perubahan nilai tukar yang tepat menggambarkan perpindahan E1 ke E2 dalam sistem kurs mengambang adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pasar Valuta Asing: Lonjakan Permintaan USD (D1 → D2)",
      "caption": "Sumbu vertikal: Harga 1 USD dalam Rupiah; Sumbu horizontal: Kuantitas USD.",
      "data": {
        "xLabel": "Kuantitas USD (Q)",
        "yLabel": "Kurs (Rp/USD)",
        "shift": "demand_right",
        "eq1Label": "E1 (Rp15.500)",
        "eq2Label": "E2 (Rp16.200)"
      }
    },
    "options": [
      "Rupiah mengalami APRESIASI akibat melonjaknya kunjungan wisatawan asing dan ekspor sawit Indonesia",
      "Rupiah mengalami REVALUASI karena pemerintah secara resmi menurunkan nilai mata uang asing",
      "Rupiah mengalami DEPRESIASI akibat melonjaknya permintaan USD untuk pembayaran impor barang modal, repatriasi dividen asing, dan jatuh tempo utang luar negeri",
      "Dolar AS mengalami DEPRESIASI karena jumlah Rupiah yang dibutuhkan untuk membeli 1 USD bertambah",
      "Rupiah mengalami DEVALUASI karena kurs ditetapkan secara kaku oleh parlemen tanpa mekanisme pasar"
    ],
    "answerIndex": 2,
    "formulaHint": "Rp15.500 → Rp16.200 per USD berarti butuh lebih banyak Rupiah untuk 1 USD → Rupiah melemah (DEPRESIASI di kurs mengambang; DEVALUASI hanya bila kebijakan resmi kurs tetap).",
    "solution": [
      "Kenaikan kurs dari Rp15.500 menjadi Rp16.200 per USD berarti nilai tukar Rupiah melemah terhadap Dolar AS (sebaliknya USD menguat).",
      "Karena terjadi melalui mekanisme permintaan-penawaran pasar (D1 → D2 akibat kebutuhan impor/pembayaran utang/dividen dalam USD), pelemahan ini disebut DEPRESIASI Rupiah (bukan devaluasi yang merupakan keputusan resmi sistem kurs tetap)."
    ]
  },
  {
    "id": "k11-cur-69",
    "conceptKey": "g11:bab9:grafik-cadangan-devisa-dan-standar-kecukupan-impor",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Posisi Cadangan Devisa & Ketahanan Eksternal",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut memperlihatkan posisi Cadangan Devisa Indonesia pada akhir tahun 2022–2025 (dalam USD miliar). Jika pada akhir 2025 cadangan devisa mencapai USD 154 miliar yang setara dengan pembiayaan 6,5 bulan impor dan pembayaran utang luar negeri pemerintah, penilaian ketahanan eksternal yang paling tepat adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Posisi Cadangan Devisa Nasional (USD Miliar)",
      "caption": "Standar kecukupan internasional (IMF) minimum setara 3 bulan pembiayaan impor.",
      "data": {
        "labels": [
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          137,
          146,
          150,
          154
        ],
        "unit": " M"
      }
    },
    "options": [
      "Cadangan devisa berada jauh di atas standar kecukupan internasional (minimal 3 bulan impor) sehingga memberikan bantalan kuat bagi Bank Indonesia menstabilkan kurs Rupiah dan membayar kewajiban luar negeri",
      "Cadangan devisa sudah berada di zona krisis kritis karena berada di bawah batas aman 12 bulan impor",
      "Cadangan devisa hanya boleh disimpan dalam bentuk uang kertas Rupiah di brankas bank daerah",
      "Kenaikan cadangan devisa otomatis disebabkan oleh lonjakan defisit neraca perdagangan",
      "Cadangan devisa tidak berperan sama sekali dalam menjaga kepercayaan investor dan kreditor global"
    ],
    "answerIndex": 0,
    "formulaHint": "Standar kecukupan cadangan devisa internasional ≥ 3 bulan impor. Fungsi devisa: pembiayaan impor, pembayaran utang luar negeri, dan stabilisasi nilai tukar.",
    "solution": [
      "Posisi cadangan devisa USD 154 miliar (setara 6,5 bulan impor + utang luar negeri pemerintah) melampaui dua kali lipat standar aman internasional (3 bulan impor).",
      "Cadangan devisa yang kuat meningkatkan kepercayaan pasar, menjamin kelancaran impor dan pembayaran utang luar negeri, serta menjadi amunisi intervensi BI saat kurs Rupiah bergejolak."
    ]
  },
  {
    "id": "k11-cur-70",
    "conceptKey": "g11:bab9:dampak-depresiasi-rupiah-eksportir-importir-utang-valas",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Dampak Depresiasi Rupiah di Sektor Riil",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Apabila nilai tukar Rupiah terdepresiasi tajam dari Rp15.000/USD menjadi Rp16.500/USD (melemah 10%), tentukan Benar atau Salah dampaknya terhadap empat pihak ekonomi berikut!",
    "statements": [
      {
        "text": "Eksportir kopi dan furnitur kayu berbahan baku 100% lokal diuntungkan karena harga produknya menjadi lebih kompetitif dalam USD dan penerimaan hasil ekspor saat dikonversi ke Rupiah meningkat.",
        "answer": true,
        "explanation": "Dengan kurs Rp16.500/USD, setiap USD 1.000 hasil ekspor kini bernilai Rp16.500.000 (naik dari Rp15.000.000)."
      },
      {
        "text": "Industri farmasi dan tekstil yang sebagian besar bahan bakunya masih diimpor dari luar negeri menghadapi kenaikan biaya produksi (imported inflation).",
        "answer": true,
        "explanation": "Importir bahan baku harus mengeluarkan Rupiah 10% lebih banyak untuk menebus nilai faktur USD yang sama."
      },
      {
        "text": "Perusahaan domestik yang berpendapatan Rupiah namun memiliki utang obligasi dalam Dolar AS mengalami kenaikan beban cicilan pokok dan bunga dalam hitungan Rupiah.",
        "answer": true,
        "explanation": "Ketidaksesuaian mata uang (currency mismatch) membuat beban utang valas membengkak saat Rupiah terdepresiasi."
      },
      {
        "text": "Wisatawan Indonesia yang berlibur ke luar negeri menjadi lebih hemat biaya akomodasi dan belanja ketika Rupiah melemah.",
        "answer": false,
        "explanation": "Sebaliknya, melemahnya Rupiah membuat biaya perjalanan ke luar negeri jauh lebih mahal dalam Rupiah (sedangkan wisatawan asing yang datang ke Indonesia yang diuntungkan)."
      }
    ],
    "formulaHint": "Depresiasi Rupiah menguntungkan eksportir berbasis bahan lokal & wisatawan asing masuk, namun memberatkan importir, utang valas, dan warga Indonesia berlibur ke LN.",
    "solution": [
      "(1) Benar — Eksportir berbahan lokal memperoleh konversi Rupiah lebih besar dan daya saing harga di pasar global.",
      "(2) Benar — Harga bahan baku impor dalam Rupiah naik sehingga memicu tekanan biaya produksi (imported inflation).",
      "(3) Benar — Pembayaran utang dalam USD memerlukan lebih banyak Rupiah.",
      "(4) Salah — Biaya wisata warga Indonesia ke luar negeri justru makin mahal ketika Rupiah melemah."
    ]
  },
  {
    "id": "k11-cur-71",
    "conceptKey": "g11:bab9:sistem-kurs-tetap-mengambang-depresiasi-vs-devaluasi",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK / UN Ekonomi — Sistem Nilai Tukar & Terminologi Kurs",
    "source_url": "https://www.bi.go.id",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Tentukan Benar atau Salah pernyataan mengenai perbandingan sistem nilai tukar (kurs) dan perbedaan istilah Depresiasi, Apresiasi, Devaluasi, dan Revaluasi berikut!",
    "statements": [
      {
        "text": "Pada sistem kurs tetap (fixed exchange rate), pemerintah/bank sentral mematok nilai tukar pada angka tertentu dan wajib menjaga patokan itu dengan intervensi cadangan devisa.",
        "answer": true,
        "explanation": "Sistem kurs tetap memerlukan cadangan devisa sangat besar untuk mempertahankan kurs resmi dari tekanan spekulasi."
      },
      {
        "text": "Devaluasi adalah kebijakan resmi pemerintah menurunkan nilai mata uang sendiri terhadap valuta asing dalam sistem kurs tetap (misalnya untuk mendorong ekspor), bukan akibat mekanisme pasar bebas.",
        "answer": true,
        "explanation": "Devaluasi & Revaluasi = kebijakan resmi di kurs tetap; Depresiasi & Apresiasi = mekanisme pasar di kurs mengambang."
      },
      {
        "text": "Dalam sistem kurs mengambang terkendali (managed floating), kurs pada dasarnya ditentukan pasar tetapi bank sentral dapat melakukan intervensi bila volatilitas kurs terlalu ekstrem.",
        "answer": true,
        "explanation": "Indonesia menganut sistem kurs mengambang dengan intervensi terukur BI (triple intervention) untuk menjaga stabilitas volatilitas."
      },
      {
        "text": "Apresiasi mata uang Rupiah berarti nilai tukar Rupiah melemah terhadap Dolar AS karena lonjakan inflasi domestik.",
        "answer": false,
        "explanation": "Apresiasi berarti mata uang MENGUAT (butuh lebih sedikit Rupiah untuk membeli 1 USD), kebalikan dari depresiasi."
      }
    ],
    "formulaHint": "Kurs Mengambang (Pasar): Menguat = Apresiasi, Melemah = Depresiasi. Kurs Tetap (Kebijakan Resmi): Menguat = Revaluasi, Melemah = Devaluasi.",
    "solution": [
      "(1) Benar — Kurs tetap dipatok oleh otoritas dan dipertahankan melalui jual-beli cadangan devisa.",
      "(2) Benar — Devaluasi merupakan keputusan resmi pemerintah menurunkan nilai mata uang pada rezim kurs tetap.",
      "(3) Benar — Mengambang terkendali memberi fleksibilitas pasar sekaligus ruang intervensi bank sentral meredam gejolak ekstrem.",
      "(4) Salah — Apresiasi adalah penguatan mata uang, bukan pelemahan."
    ]
  },
  {
    "id": "k11-cur-72",
    "conceptKey": "g11:bab10:alur-pasar-perdana-ipo-menuju-pasar-sekunder-bei",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 10: Pasar Modal)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Diagram alur berikut menampilkan perjalanan penerbitan saham sebuah perusahaan terbuka dari Pasar Perdana (Initial Public Offering / IPO) menuju perdagangan harian di Pasar Sekunder (Bursa Efek Indonesia). Perbedaan mendasar antara Pasar Perdana dan Pasar Sekunder bagi emiten dan investor adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Mekanisme Penawaran Umum (IPO) ke Pasar Sekunder BEI",
      "caption": "Emiten mendaftar ke OJK, menawarkan saham via Underwriter, lalu tercatat di BEI.",
      "data": {
        "steps": [
          "Pernyataan OJK",
          "Pasar Perdana IPO",
          "Listing di BEI",
          "Pasar Sekunder"
        ]
      }
    },
    "options": [
      "Di Pasar Perdana dana penjualan saham masuk langsung ke kas perusahaan emiten sebagai tambahan modal ekspansi dengan harga penawaran tetap, sedangkan di Pasar Sekunder transaksi berlangsung antar-investor dengan harga berfluktuasi sesuai permintaan-penawaran",
      "Di Pasar Sekunder seluruh uang hasil jual-beli saham harian setiap detiknya langsung masuk ke rekening bank milik direktur perusahaan emiten",
      "Di Pasar Perdana saham diperdagangkan secara bebas antar-investor di bursa tanpa melibatkan Penjamin Emisi (Underwriter)",
      "Harga saham di Pasar Sekunder bersifat kaku dan tidak pernah boleh berubah dari harga IPO awal",
      "Emiten tidak memerlukan pernyataan efektif dari OJK sebelum menawarkan sahamnya kepada publik di Pasar Perdana"
    ],
    "answerIndex": 0,
    "formulaHint": "Pasar Perdana (IPO): Emiten → Investor (dana masuk ke kas emiten, harga tetap, lewat Underwriter). Pasar Sekunder (BEI): Investor ↔ Investor (harga fluktuatif, memberi likuiditas).",
    "solution": [
      "Pada Pasar Perdana (IPO), perusahaan emiten menjual saham pertama kali kepada publik melalui Penjamin Emisi (Underwriter) setelah memperoleh pernyataan efektif OJK, dan dana hasil IPO masuk ke perusahaan untuk ekspansi.",
      "Setelah saham tercatat (listing) di BEI (Pasar Sekunder), perdagangan terjadi antar-investor melalui perusahaan sekuritas dengan harga pasar yang bergerak dinamis sesuai mekanisme permintaan dan penawaran."
    ]
  },
  {
    "id": "k11-cur-73",
    "conceptKey": "g11:bab10:kalkulasi-nab-unit-penyertaan-dan-return-reksa-dana",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Simulasi Perhitungan NAB/UP & Keuntungan Reksa Dana",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang mahasiswa berinvestasi Rp12.000.000 pada Reksa Dana Campuran melalui agen penjual berizin OJK (tanpa biaya beli dan biaya jual) sesuai data Nilai Aktiva Bersih per Unit Penyertaan (NAB/UP) pada tabel berikut. Berapakah jumlah Unit Penyertaan (UP) yang diperoleh serta keuntungan bersih saat seluruh unit dicairkan pada akhir tahun?",
    "media": {
      "type": "table",
      "title": "Catatan Transaksi Reksa Dana Campuran Nusantara",
      "caption": "Jumlah UP = Dana Investasi ÷ NAB/UP awal; Nilai Akhir = Jumlah UP × NAB/UP akhir.",
      "headers": [
        "Tanggal Transaksi",
        "Keterangan",
        "Nilai"
      ],
      "rows": [
        [
          "10 Januari",
          "Dana Investasi Awal",
          "Rp12.000.000"
        ],
        [
          "10 Januari",
          "NAB/UP Pembelian Awal",
          "Rp1.500 / unit"
        ],
        [
          "10 Desember",
          "NAB/UP Pencairan Akhir",
          "Rp1.750 / unit"
        ]
      ]
    },
    "options": [
      "6.857 unit penyertaan dengan keuntungan bersih Rp1.500.000",
      "8.000 unit penyertaan dengan keuntungan bersih Rp1.750.000",
      "8.000 unit penyertaan dengan keuntungan bersih Rp2.000.000 (imbal hasil 16,67%)",
      "8.500 unit penyertaan dengan keuntungan bersih Rp2.125.000",
      "9.000 unit penyertaan dengan keuntungan bersih Rp2.250.000"
    ],
    "answerIndex": 2,
    "formulaHint": "Jumlah UP = Modal ÷ NAB awal. Nilai Pencairan = Jumlah UP × NAB akhir. Laba = Nilai Pencairan - Modal.",
    "solution": [
      "Hitung jumlah Unit Penyertaan (UP) yang diperoleh pada 10 Januari: Rp12.000.000 ÷ Rp1.500 = 8.000 unit.",
      "Hitung nilai pencairan pada 10 Desember: 8.000 unit × Rp1.750 = Rp14.000.000.",
      "Hitung keuntungan bersih: Rp14.000.000 - Rp12.000.000 = Rp2.000.000 (persentase return = Rp2.000.000 ÷ Rp12.000.000 × 100% ≈ 16,67%)."
    ]
  },
  {
    "id": "k11-cur-74",
    "conceptKey": "g11:bab10:pertumbuhan-investor-domestik-sid-ketahanan-pasar-modal",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pertumbuhan Investor Domestik (SID) Pasar Modal",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik batang berikut menunjukkan lonjakan jumlah investor pasar modal domestik (Single Investor Identification / SID dalam juta investor) di Indonesia periode 2021–2024 yang mayoritas berasal dari generasi muda. Manfaat makroekonomi utama dari semakin kuatnya basis investor domestik di BEI dan pasar SBN adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Pertumbuhan Jumlah Investor Pasar Modal Indonesia (Juta SID)",
      "caption": "Ilustrasi penguatan partisipasi investor domestik berbasis data KSEI.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024"
        ],
        "values": [
          7.5,
          10.3,
          12.2,
          14.8
        ],
        "unit": " jt"
      }
    },
    "options": [
      "Meningkatkan ketahanan pasar keuangan domestik sehingga IHSG dan imbal hasil SBN tidak mudah goyah saat terjadi penarikan dana mendadak oleh investor asing (capital outflow)",
      "Menghilangkan seluruh risiko fluktuasi harga saham sehingga setiap investor pasti untung setiap hari",
      "Membuat perusahaan di Indonesia tidak perlu lagi menerbitkan laporan keuangan tahunan",
      "Menutup akses investor asing secara permanen dari Bursa Efek Indonesia",
      "Menurunkan likuiditas perdagangan harian saham dan reksa dana nasional"
    ],
    "answerIndex": 0,
    "formulaHint": "Basis investor domestik yang kuat memperdalam likuiditas pasar modal dan menjadi peredam gejolak saat terjadi arus modal keluar (capital outflow) asing.",
    "solution": [
      "Ketika kepemilikan saham dan SBN terlalu didominasi investor asing, gejolak ekonomi global dapat memicu penarikan modal mendadak (capital outflow) yang menjatuhkan IHSG dan nilai tukar.",
      "Pertumbuhan investor ritel dan institusi domestik memperkuat bantalan likuiditas lokal sehingga pasar keuangan nasional jauh lebih tangguh."
    ]
  },
  {
    "id": "k11-cur-75",
    "conceptKey": "g11:bab10:volatilitas-arus-fdi-vs-portofolio-saat-gejolak-global",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Stabilitas FDI vs Investasi Portofolio Global",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Grafik garis berikut memperlihatkan tren stabilitas arus masuk Investasi Langsung Asing (Foreign Direct Investment / FDI dalam USD miliar) di Indonesia sepanjang 2021–2025 meskipun suku bunga global (The Fed) sempat naik tinggi. Alasan utama mengapa arus FDI jauh lebih stabil dan tahan guncangan dibandingkan investasi portofolio (hot money) adalah...",
    "media": {
      "type": "chart_line",
      "title": "Tren Realisasi Arus Masuk FDI Indonesia (USD Miliar)",
      "caption": "FDI berwujud pembangunan pabrik, smelter, infrastruktur & penyertaan modal jangka panjang.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          20,
          22,
          24,
          26,
          29
        ],
        "unit": " M",
        "yLabel": "FDI (USD M)"
      }
    },
    "options": [
      "FDI ditanamkan dalam bentuk aset fisik jangka panjang (pabrik, mesin, jaringan bisnis) sehingga tidak mudah ditarik keluar dalam hitungan hari hanya karena perubahan sentimen suku bunga jangka pendek",
      "FDI tidak pernah memerlukan izin usaha maupun investasi modal tetap di negara tujuan",
      "FDI seluruhnya berbentuk jual-beli saham harian berjangka kurang dari satu minggu",
      "Investor FDI bebas menarik seluruh bangunan pabrik kembali ke negaranya dalam satu kali klik aplikasi",
      "FDI hanya dipengaruhi pergerakan rumor harian bursa saham tanpa mempertimbangkan fundamental ekonomi"
    ],
    "answerIndex": 0,
    "formulaHint": "FDI = investasi fisik/kendali bisnis jangka panjang (stabil, transfer teknologi, serap tenaga kerja). Portofolio = saham/obligasi likuid (mudah keluar-masuk / hot money).",
    "solution": [
      "FDI berbentuk pendirian pabrik, pengadaan mesin, dan kemitraan bisnis berjangka panjang yang berlandaskan prospek pasar serta fundamental ekonomi domestik.",
      "Karena berbentuk aset fisik yang tidak likuid seketika, FDI jauh lebih stabil dibanding investasi portofolio (saham/obligasi) yang mudah keluar cepat (capital reversal) saat suku bunga global naik."
    ]
  },
  {
    "id": "k11-cur-76",
    "conceptKey": "g11:bab10:perbandingan-fdi-vs-investasi-portofolio-asing",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Dampak Aliran Modal Asing (FDI vs Portofolio)",
    "questionType": "matrix_tf",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam Transaksi Finansial Neraca Pembayaran, aliran modal asing dibedakan menjadi Investasi Langsung (FDI) dan Investasi Portofolio. Tentukan Benar atau Salah pernyataan berikut!",
    "statements": [
      {
        "text": "Pembangunan pabrik baterai kendaraan listrik oleh konsorsium asing di Karawang yang menyerap ribuan pekerja dan membawa alih teknologi termasuk Foreign Direct Investment (FDI).",
        "answer": true,
        "explanation": "FDI melibatkan penyertaan modal jangka panjang, kendali manajemen, penciptaan lapangan kerja, dan transfer teknologi."
      },
      {
        "text": "Pembelian surat utang negara (SBN) dan saham blue-chip di Bursa Efek Indonesia oleh manajer investasi luar negeri dengan porsi kepemilikan di bawah 10% termasuk Investasi Portofolio.",
        "answer": true,
        "explanation": "Secara standar IMF/BI, investasi keuangan pada saham (<10% hak suara) atau obligasi pasar modal dicatat sebagai Investasi Portofolio."
      },
      {
        "text": "Arus keluar mendadak dana investasi portofolio asing (sudden capital outflow) dapat menekan nilai tukar Rupiah dan menaikkan imbal hasil (yield) SBN di pasar keuangan.",
        "answer": true,
        "explanation": "Penjualan serentak saham/SBN oleh investor asing diikuti konversi Rupiah ke USD sehingga menekan kurs dan harga obligasi."
      },
      {
        "text": "Investasi portofolio asing selalu membangun pabrik fisik baru dan mempekerjakan langsung puluhan ribu buruh manufaktur di daerah.",
        "answer": false,
        "explanation": "Pembangunan pabrik fisik dan penyerapan tenaga kerja langsung merupakan karakteristik FDI, bukan investasi portofolio pasar sekunder."
      }
    ],
    "formulaHint": "FDI (kepemilikan >=10% / proyek fisik): jangka panjang, alih teknologi, stabil. Portofolio (<10% saham/obligasi): likuid, sensitif selisih suku bunga & sentimen global.",
    "solution": [
      "(1) Benar — Pembangunan pabrik dan alih teknologi adalah contoh klasik FDI.",
      "(2) Benar — Pembelian saham minoritas (<10%) dan obligasi di pasar modal dicatat sebagai Investasi Portofolio.",
      "(3) Benar — Penarikan dana portofolio asing meningkatkan permintaan valas (menekan Rupiah) serta menekan harga SBN (yield naik).",
      "(4) Salah — Pembangunan pabrik manufaktur fisik adalah ciri FDI, bukan investasi portofolio."
    ]
  }
];

export default CURATED_BANK_KELAS11;
