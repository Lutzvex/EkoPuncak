// Bank Soal Terkurasi Kelas 11 (244 Soal Unik)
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
        "text": "PDB konvensional otomatis mengurangi seluruh biaya kerusakan hutan dan polusi lingkungan sehingga kenaikan PDB selalu berarti kelestarian alam ikut meningkat.",
        "answer": false,
        "explanation": "PDB konvensional tidak otomatis mengurangkan biaya kerusakan lingkungan/eksternalitas negatif; PDB tetap dapat naik meski disertai degradasi hutan dan polusi."
      },
      {
        "text": "Penerapan pajak penghasilan progresif yang dipadukan dengan bantuan pendidikan dan kesehatan tepat sasaran bagi kelompok miskin membantu menurunkan Rasio Gini.",
        "answer": true,
        "explanation": "Redistribusi fiskal (pajak progresif + belanja sosial produktif) mempersempit jurang antara kelompok terkaya dan termiskin."
      },
      {
        "text": "Apabila Koefisien Gini suatu provinsi naik dari 0,34 menjadi 0,46 dalam lima tahun, berarti pemerataan pendapatan di provinsi tersebut semakin membaik.",
        "answer": false,
        "explanation": "Kenaikan Koefisien Gini (mendekati 1) justru menunjukkan ketimpangan pendapatan semakin melebar/memburuk."
      },
      {
        "text": "Perluasan akses Kredit Usaha Rakyat (KUR) dan pelatihan vokasi bagi UMKM daerah berperan memperbaiki distribusi pendapatan dari sisi pemberdayaan produktif.",
        "answer": true,
        "explanation": "Meningkatkan kapasitas produktif kelompok berpendapatan rendah merupakan solusi struktural penurun ketimpangan."
      }
    ],
    "formulaHint": "Gini turun mendekati 0 = makin merata; Gini naik mendekati 1 = makin timpang. Kebijakan penurun Gini: pajak progresif, pendidikan/kesehatan, akses modal UMKM.",
    "solution": [
      "(1) Salah — PDB konvensional tidak otomatis mengurangkan biaya kerusakan lingkungan/eksternalitas negatif; PDB tetap dapat naik meski disertai degradasi hutan dan polusi.",
      "(2) Benar — Redistribusi fiskal (pajak progresif + belanja sosial produktif) mempersempit jurang antara kelompok terkaya dan termiskin.",
      "(3) Salah — Kenaikan Koefisien Gini (mendekati 1) justru menunjukkan ketimpangan pendapatan semakin melebar/memburuk.",
      "(4) Benar — Meningkatkan kapasitas produktif kelompok berpendapatan rendah merupakan solusi struktural penurun ketimpangan."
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
        "text": "Pembangunan ekonomi hanya mengukur kenaikan angka PDB nominal semata tanpa memperhatikan perubahan struktur ekonomi, kualitas SDM, maupun penurunan kemiskinan.",
        "answer": false,
        "explanation": "Justru pembangunan ekonomi mencakup dimensi kualitatif dan struktural—termasuk peningkatan kualitas SDM (pendidikan & kesehatan), pemerataan, dan penurunan kemiskinan."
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
      "(1) Benar — Pertumbuhan ekonomi merupakan indikator kuantitatif kenaikan kapasitas produksi suatu negara.",
      "(2) Salah — Justru pembangunan ekonomi mencakup dimensi kualitatif dan struktural—termasuk peningkatan kualitas SDM (pendidikan & kesehatan), pemerataan, dan penurunan kemiskinan.",
      "(3) Salah — Suatu negara bisa tumbuh secara PDB tetapi gagal dalam pembangunan apabila ketimpangan melebar dan kualitas pendidikan/kesehatan stagnan.",
      "(4) Benar — Pembangunan berkelanjutan menyeimbangkan pilar ekonomi, sosial, dan kelestarian lingkungan."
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
        "text": "Bonus demografi terjadi ketika proporsi penduduk usia nonproduktif jauh lebih besar daripada usia produktif sehingga rasio ketergantungan (dependency ratio) melonjak tinggi.",
        "answer": false,
        "explanation": "Bonus demografi justru terjadi saat proporsi penduduk usia produktif (15–64 tahun) mendominasi sehingga rasio ketergantungan (dependency ratio) berada pada titik rendah."
      },
      {
        "text": "Bonus demografi dapat berubah menjadi beban demografi apabila angkatan kerja mudanya berpendidikan rendah dan tidak terserap lapangan kerja formal.",
        "answer": true,
        "explanation": "Tanpa investasi SDM dan penciptaan lapangan kerja, ledakan usia produktif justru memicu pengangguran massal."
      },
      {
        "text": "Hilirisasi komoditas (mengolah bijih nikel menjadi bahan baterai kendaraan listrik di dalam negeri) menurunkan nilai tambah domestik dan mempercepat negara terjebak dalam middle-income trap.",
        "answer": false,
        "explanation": "Hilirisasi meningkatkan nilai tambah domestik, mendorong industrialisasi berteknologi lebih tinggi, dan menjadi strategi penting untuk keluar dari middle-income trap."
      },
      {
        "text": "Cara terbaik lolos dari jebakan negara berpendapatan menengah (middle-income trap) adalah terus bergantung pada upah buruh murah tanpa melakukan riset teknologi.",
        "answer": false,
        "explanation": "Mengandalkan upah murah justru penyebab utama middle-income trap; jalan keluarnya adalah inovasi, R&D, pendidikan tinggi, dan produktivitas."
      }
    ],
    "formulaHint": "Kunci lolos Middle-Income Trap: peningkatan kualitas SDM, inovasi/R&D, hilirisasi bernilai tambah tinggi, dan kepastian kelembagaan.",
    "solution": [
      "(1) Salah — Bonus demografi justru terjadi saat proporsi penduduk usia produktif (15–64 tahun) mendominasi sehingga rasio ketergantungan (dependency ratio) berada pada titik rendah.",
      "(2) Benar — Tanpa investasi SDM dan penciptaan lapangan kerja, ledakan usia produktif justru memicu pengangguran massal.",
      "(3) Salah — Hilirisasi meningkatkan nilai tambah domestik, mendorong industrialisasi berteknologi lebih tinggi, dan menjadi strategi penting untuk keluar dari middle-income trap.",
      "(4) Salah — Mengandalkan upah murah justru penyebab utama middle-income trap; jalan keluarnya adalah inovasi, R&D, pendidikan tinggi, dan produktivitas."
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
        "text": "Seluruh mitra pengemudi ojek daring otomatis dicatat BPS sebagai pengangguran terbuka karena tidak menerima slip gaji bulanan dari kantor.",
        "answer": false,
        "explanation": "Selama bekerja minimal 1 jam berturut-turut dalam seminggu terakhir dengan maksud memperoleh penghasilan, mereka dicatat sebagai penduduk BEKERJA (sektor informal)."
      },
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
        "text": "Kepesertaan Jaminan Kecelakaan Kerja (JKK) dan Jaminan Kematian (JKM) bagi pekerja informal/gig membantu mencegah keluarga jatuh miskin saat terjadi musibah kerja.",
        "answer": true,
        "explanation": "JKK dan JKM merupakan jaring pengaman finansial vital bagi pekerja sektor informal/BPU berisiko tinggi di jalan raya."
      }
    ],
    "formulaHint": "Setengah Menganggur = bekerja <35 jam/minggu & masih mencari kerja tambahan. Pekerja gig masuk kategori bekerja informal (BPU).",
    "solution": [
      "(1) Salah — Selama bekerja minimal 1 jam berturut-turut dalam seminggu terakhir dengan maksud memperoleh penghasilan, mereka dicatat sebagai penduduk BEKERJA (sektor informal).",
      "(2) Benar — BPS mengategorikan penduduk bekerja di bawah jam kerja normal (<35 jam/minggu) yang masih mencari/bersedia menerima pekerjaan tambahan sebagai setengah menganggur.",
      "(3) Benar — Karena berstatus kemitraan (bukan karyawan tetap), pekerja gig perlu mendaftar BPJS Ketenagakerjaan segmen Bukan Penerima Upah (BPU) secara mandiri.",
      "(4) Benar — JKK dan JKM merupakan jaring pengaman finansial vital bagi pekerja sektor informal/BPU berisiko tinggi di jalan raya."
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
        "text": "Kreditur (pemberi pinjaman berbunga tetap) dan penabung uang tunai di rumah sangat diuntungkan oleh tingginya inflasi tak terduga.",
        "answer": false,
        "explanation": "Sebaliknya, kreditur dan pemegang uang kas paling dirugikan karena nilai riil uang yang diterima kembali/disimpan merosot tajam."
      },
      {
        "text": "Pegawai berpenghasilan tetap (fixed income) dan pensiunan mengalami penurunan daya beli riil karena gaji nominal tidak langsung naik secepat lonjakan harga barang.",
        "answer": true,
        "explanation": "Pendapatan nominal yang stagnan ketika harga naik membuat jumlah barang riil yang bisa dibeli berkurang."
      },
      {
        "text": "Pemilik aset riil produktif seperti tanah atau stok bahan baku yang nilainya ikut naik mengikuti inflasi relatif lebih terlindungi daya belinya dibanding pemegang kas tunai.",
        "answer": true,
        "explanation": "Aset riil cenderung menyesuaikan harganya terhadap inflasi sehingga berfungsi sebagai lindung nilai (hedging)."
      },
      {
        "text": "Debitur (peminjam) yang memiliki cicilan KPR berbunga tetap (fixed rate) 7% per tahun mengalami kerugian riil berat saat inflasi melonjak 12% karena nilai riil uang yang dikembalikannya menjadi jauh lebih mahal.",
        "answer": false,
        "explanation": "Sebaliknya, debitur berbunga tetap 7% diuntungkan secara riil saat inflasi 12% karena suku bunga riil menjadi negatif (-5%) sehingga nilai riil beban cicilannya menyusut."
      }
    ],
    "formulaHint": "Suku Bunga Riil = Suku Bunga Nominal - Laju Inflasi. Inflasi tak terduga menguntungkan debitur bunga tetap & merugikan kreditur, penabung kas, serta penerima gaji tetap.",
    "solution": [
      "(1) Salah — Sebaliknya, kreditur dan pemegang uang kas paling dirugikan karena nilai riil uang yang diterima kembali/disimpan merosot tajam.",
      "(2) Benar — Pendapatan nominal yang stagnan ketika harga naik membuat jumlah barang riil yang bisa dibeli berkurang.",
      "(3) Benar — Aset riil cenderung menyesuaikan harganya terhadap inflasi sehingga berfungsi sebagai lindung nilai (hedging).",
      "(4) Salah — Sebaliknya, debitur berbunga tetap 7% diuntungkan secara riil saat inflasi 12% karena suku bunga riil menjadi negatif (-5%) sehingga nilai riil beban cicilannya menyusut."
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
        "text": "Menurut Keynes, jumlah uang yang diminta masyarakat untuk motif transaksi sama sekali tidak dipengaruhi oleh besarnya pendapatan nasional.",
        "answer": false,
        "explanation": "Justru menurut Keynes, motif transaksi dan berjaga-jaga merupakan fungsi positif dari pendapatan (L1 = f(Y))."
      },
      {
        "text": "Permintaan uang untuk Motif Spekulasi (speculative motive) berhubungan POSITIF dengan tingkat suku bunga: ketika suku bunga sangat tinggi, masyarakat lebih memilih menyimpan uang tunai menganggur dibanding obligasi/deposito.",
        "answer": false,
        "explanation": "Motif spekulasi berhubungan NEGATIF dengan suku bunga: saat suku bunga tinggi, biaya peluang memegang kas mahal sehingga masyarakat memilih aset berbunga seperti obligasi/deposito."
      },
      {
        "text": "Motif Transaksi (transaction motive) adalah memegang uang kas untuk membiayai pengeluaran rutin harian dan besarannya dipengaruhi positif oleh tingkat pendapatan.",
        "answer": true,
        "explanation": "Makin tinggi pendapatan, makin besar volume belanja rutin sehingga kebutuhan uang tunai transaksi meningkat."
      },
      {
        "text": "Motif Berjaga-jaga (precautionary motive) adalah menyisihkan dana likuid untuk menghadapi kejadian tak terduga seperti biaya berobat mendadak atau perbaikan kendaraan.",
        "answer": true,
        "explanation": "Dana darurat likuid adalah contoh nyata penerapan motif berjaga-jaga Keynes."
      }
    ],
    "formulaHint": "Keynes: L1 (Transaksi + Berjaga-jaga) = fungsi positif dari Pendapatan (Y); L2 (Spekulasi) = fungsi negatif dari Suku Bunga (r).",
    "solution": [
      "(1) Salah — Justru menurut Keynes, motif transaksi dan berjaga-jaga merupakan fungsi positif dari pendapatan (L1 = f(Y)).",
      "(2) Salah — Motif spekulasi berhubungan NEGATIF dengan suku bunga: saat suku bunga tinggi, biaya peluang memegang kas mahal sehingga masyarakat memilih aset berbunga seperti obligasi/deposito.",
      "(3) Benar — Makin tinggi pendapatan, makin besar volume belanja rutin sehingga kebutuhan uang tunai transaksi meningkat.",
      "(4) Benar — Dana darurat likuid adalah contoh nyata penerapan motif berjaga-jaga Keynes."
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
        "text": "Bank Indonesia berada di bawah struktur Kementerian Keuangan sehingga Menteri Keuangan dapat memerintahkan BI mencetak uang kapan saja untuk menutup defisit APBN.",
        "answer": false,
        "explanation": "UU menjamin independensi Bank Indonesia agar terbebas dari campur tangan fiskal/politik dan mencegah monetisasi defisit yang memicu hiperinflasi."
      },
      {
        "text": "Sinergi kebijakan fiskal yang terarah (misalnya subsidi logistik pangan) dan kebijakan moneter (stabilisasi kurs Rupiah) lebih efektif mengendalikan inflasi dibanding berjalan sendiri-sendiri.",
        "answer": true,
        "explanation": "Inflasi di Indonesia dipengaruhi sisi permintaan (domain moneter) maupun sisi pasokan pangan/energi (domain fiskal/riil)."
      },
      {
        "text": "Apabila pemerintah menerapkan fiskal ekspansif besar-besaran saat inflasi sudah sangat tinggi, kebijakan tersebut sejalan dan memperkuat upaya Bank Indonesia dalam mengerem laju inflasi.",
        "answer": false,
        "explanation": "Fiskal ekspansif besar-besaran saat inflasi tinggi justru menambah permintaan agregat sehingga berlawanan arah dengan upaya moneter kontraktif Bank Indonesia."
      }
    ],
    "formulaHint": "Crowding Out = defisit fiskal besar menaikkan suku bunga sehingga mendesak investasi swasta. BI bersifat independen namun berkoordinasi aktif dalam bauran kebijakan.",
    "solution": [
      "(1) Benar — Perebutan dana pinjaman di pasar keuangan oleh pemerintah dapat menaikkan biaya bunga dan menyusutkan ruang kredit swasta.",
      "(2) Salah — UU menjamin independensi Bank Indonesia agar terbebas dari campur tangan fiskal/politik dan mencegah monetisasi defisit yang memicu hiperinflasi.",
      "(3) Benar — Inflasi di Indonesia dipengaruhi sisi permintaan (domain moneter) maupun sisi pasokan pangan/energi (domain fiskal/riil).",
      "(4) Salah — Fiskal ekspansif besar-besaran saat inflasi tinggi justru menambah permintaan agregat sehingga berlawanan arah dengan upaya moneter kontraktif Bank Indonesia."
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
        "text": "Imbauan moral (moral suasion) dari Gubernur Bank Sentral agar perbankan menyalurkan kredit lebih pruden termasuk instrumen kebijakan moneter kuantitatif, bukan kualitatif.",
        "answer": false,
        "explanation": "Imbauan moral (moral suasion) tidak mengubah besaran numerik cadangan/suku bunga secara langsung, sehingga termasuk instrumen kebijakan moneter KUALITATIF."
      },
      {
        "text": "Kebijakan kredit selektif dengan memperketat persyaratan 5C pada kredit konsumtif mewah termasuk instrumen kebijakan fiskal yang ditetapkan Kementerian Keuangan.",
        "answer": false,
        "explanation": "Kebijakan kredit selektif merupakan instrumen kebijakan MONETER KUALITATIF dari bank sentral, bukan kebijakan fiskal Kementerian Keuangan."
      },
      {
        "text": "Menurunkan tarif Pajak Penghasilan (PPh) karyawan merupakan salah satu contoh instrumen kebijakan moneter kuantitatif Bank Indonesia.",
        "answer": false,
        "explanation": "Pengaturan tarif pajak adalah instrumen KEBIJAKAN FISKAL (pemerintah/DPR), bukan kebijakan moneter Bank Sentral."
      }
    ],
    "formulaHint": "Moneter Kuantitatif = OPT, Diskonto/BI-Rate, GWM. Moneter Kualitatif = Kredit Selektif & Imbauan Moral (Moral Suasion). Pajak = Fiskal.",
    "solution": [
      "(1) Benar — Ketiganya langsung memengaruhi besaran kuantitas jumlah uang beredar (JUB) secara agregat.",
      "(2) Salah — Imbauan moral (moral suasion) tidak mengubah besaran numerik cadangan/suku bunga secara langsung, sehingga termasuk instrumen kebijakan moneter KUALITATIF.",
      "(3) Salah — Kebijakan kredit selektif merupakan instrumen kebijakan MONETER KUALITATIF dari bank sentral, bukan kebijakan fiskal Kementerian Keuangan.",
      "(4) Salah — Pengaturan tarif pajak adalah instrumen KEBIJAKAN FISKAL (pemerintah/DPR), bukan kebijakan moneter Bank Sentral."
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
        "text": "Memberikan potongan pajak penghasilan besar-besaran sekaligus melipatgandakan anggaran belanja konsumsi kementerian termasuk kebijakan fiskal kontraktif.",
        "answer": false,
        "explanation": "Memotong pajak dan menaikkan belanja negara adalah kebijakan fiskal EKSPANSIF yang justru memperparah inflasi."
      },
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
      }
    ],
    "formulaHint": "Fiskal Kontraktif (saat inflasi/overheating): Kurangi Belanja Negara (G↓) + Naikkan Pajak (T↑) / Anggaran Surplus.",
    "solution": [
      "(1) Salah — Memotong pajak dan menaikkan belanja negara adalah kebijakan fiskal EKSPANSIF yang justru memperparah inflasi.",
      "(2) Benar — Pengurangan belanja pemerintah (G↓) langsung mengerem permintaan agregat.",
      "(3) Benar — Kenaikan pajak (T↑) menurunkan pendapatan siap dibelanjakan (disposable income) sehingga tekanan inflasi permintaan berkurang.",
      "(4) Benar — Anggaran surplus menarik lebih banyak likuiditas lewat pajak dibandingkan yang dibelanjakan negara."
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
        "text": "Pemanfaatan APBN untuk mengendalikan gejolak inflasi dan meredam resesi ekonomi nasional disebut Fungsi Pengawasan.",
        "answer": false,
        "explanation": "Peran APBN menjaga keseimbangan fundamental ekonomi makro (inflasi/resesi) adalah Fungsi STABILISASI, bukan pengawasan."
      },
      {
        "text": "Penyaluran Program Keluarga Harapan (PKH), beasiswa KIP Kuliah, dan subsidi listrik 450 VA bagi keluarga prasejahtera mencerminkan Fungsi Otorisasi APBN.",
        "answer": false,
        "explanation": "Program bantuan sosial, beasiswa, dan subsidi tepat sasaran untuk pemerataan kesejahteraan mencerminkan Fungsi DISTRIBUSI APBN, bukan Fungsi Otorisasi."
      },
      {
        "text": "Penggunaan anggaran APBN untuk membangun bendungan irigasi, pelabuhan perintis, dan ruang kelas sekolah negeri mencerminkan Fungsi Alokasi.",
        "answer": true,
        "explanation": "Fungsi Alokasi mengarahkan anggaran untuk menciptakan lapangan kerja, fasilitas publik, dan efisiensi perekonomian."
      },
      {
        "text": "Menjadikan UU APBN yang telah disahkan DPR sebagai dasar hukum resmi bagi kementerian melaksanakan penerimaan dan belanja tahun berjalan merupakan Fungsi Otorisasi.",
        "answer": true,
        "explanation": "Fungsi Otorisasi berarti APBN menjadi dasar hukum pelaksanaan pendapatan dan belanja pada tahun bersangkutan."
      }
    ],
    "formulaHint": "6 Fungsi APBN: Otorisasi (dasar hukum), Perencanaan (pedoman), Pengawasan (tolok ukur audit), Alokasi (infrastruktur/efisiensi), Distribusi (keadilan/bansos), Stabilisasi (kendali inflasi/resesi).",
    "solution": [
      "(1) Salah — Peran APBN menjaga keseimbangan fundamental ekonomi makro (inflasi/resesi) adalah Fungsi STABILISASI, bukan pengawasan.",
      "(2) Salah — Program bantuan sosial, beasiswa, dan subsidi tepat sasaran untuk pemerataan kesejahteraan mencerminkan Fungsi DISTRIBUSI APBN, bukan Fungsi Otorisasi.",
      "(3) Benar — Fungsi Alokasi mengarahkan anggaran untuk menciptakan lapangan kerja, fasilitas publik, dan efisiensi perekonomian.",
      "(4) Benar — Fungsi Otorisasi berarti APBN menjadi dasar hukum pelaksanaan pendapatan dan belanja pada tahun bersangkutan."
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
        "text": "Batas aman akumulasi total rasio utang pemerintah terhadap PDB yang ditetapkan dalam UU Keuangan Negara Indonesia adalah maksimal 3% dari PDB.",
        "answer": false,
        "explanation": "Batas maksimal 3% dari PDB adalah batas DEFISIT APBN tahunan; sedangkan batas akumulasi total rasio utang pemerintah terhadap PDB dalam UU Keuangan Negara adalah maksimal 60% dari PDB."
      },
      {
        "text": "Defisit APBN secara otomatis ditutup dengan cara meminta Bank Indonesia mencetak uang rupiah baru tanpa batas sehingga negara tidak perlu menerbitkan SBN.",
        "answer": false,
        "explanation": "Pencetakan uang sembarangan untuk membiayai defisit dilarang keras karena akan langsung memicu hiperinflasi dan meruntuhkan nilai Rupiah."
      },
      {
        "text": "Pembiayaan utang negara yang digunakan untuk membangun infrastruktur logistik, jaringan listrik, dan peningkatan kualitas pendidikan dikategorikan utang produktif karena mendorong pertumbuhan ekonomi masa depan.",
        "answer": true,
        "explanation": "Belanja modal dan SDM memperbesar kapasitas output ekonomi serta potensi penerimaan pajak jangka panjang."
      }
    ],
    "formulaHint": "Aturan Disiplin Fiskal (UU 17/2003): Defisit ≤ 3% PDB, Total Utang ≤ 60% PDB. Sumber pembiayaan utama: SBN (SUN/SBSN) domestik & pinjaman terukur.",
    "solution": [
      "(1) Benar — SBN ritel domestik memperdalam pasar keuangan dalam negeri dan mengurangi ketergantungan pada utang valuta asing.",
      "(2) Salah — Batas maksimal 3% dari PDB adalah batas DEFISIT APBN tahunan; sedangkan batas akumulasi total rasio utang pemerintah terhadap PDB dalam UU Keuangan Negara adalah maksimal 60% dari PDB.",
      "(3) Salah — Pencetakan uang sembarangan untuk membiayai defisit dilarang keras karena akan langsung memicu hiperinflasi dan meruntuhkan nilai Rupiah.",
      "(4) Benar — Belanja modal dan SDM memperbesar kapasitas output ekonomi serta potensi penerimaan pajak jangka panjang."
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
        "text": "Pajak Penghasilan (PPh) dan Pajak Bumi dan Bangunan (PBB) termasuk Pajak Tidak Langsung karena bebannya dapat dilimpahkan langsung kepada pembeli akhir di kasir.",
        "answer": false,
        "explanation": "PPh dan PBB adalah Pajak LANGSUNG karena dipikul sendiri oleh wajib pajak dan tidak dapat dialihkan kepada pihak lain."
      },
      {
        "text": "Pajak Kendaraan Bermotor (PKB) dan Bea Balik Nama Kendaraan Bermotor (BBNKB) merupakan Pajak Pusat yang seluruhnya dipungut oleh Direktorat Jenderal Pajak (DJP).",
        "answer": false,
        "explanation": "PKB dan BBNKB merupakan Pajak DAERAH yang dikelola oleh Pemerintah Provinsi, bukan Pajak Pusat DJP."
      },
      {
        "text": "Pajak Pertambahan Nilai (PPN) dan Cukai termasuk Pajak Tidak Langsung karena pemungutannya dapat dilimpahkan/digeserkan penjual ke konsumen akhir melalui harga barang.",
        "answer": true,
        "explanation": "Pengusaha menyetor PPN ke negara, tetapi beban ekonominya dibayar oleh pembeli akhir."
      },
      {
        "text": "Pajak Pertambahan Nilai (PPN) dan Bea Meterai merupakan Pajak Daerah tingkat kabupaten/kota yang hasilnya masuk 100% ke kas desa.",
        "answer": false,
        "explanation": "PPN, PPnBM, PPh, dan Bea Meterai adalah PAJAK PUSAT yang dikelola Direktorat Jenderal Pajak (Kementerian Keuangan)."
      }
    ],
    "formulaHint": "Pajak Pusat (DJP): PPh, PPN, PPnBM, Bea Meterai, PBB-P3. Pajak Daerah: PKB/BBNKB (Provinsi), PBB-P2/PBJT Hotel-Restoran/Reklame (Kab/Kota).",
    "solution": [
      "(1) Salah — PPh dan PBB adalah Pajak LANGSUNG karena dipikul sendiri oleh wajib pajak dan tidak dapat dialihkan kepada pihak lain.",
      "(2) Salah — PKB dan BBNKB merupakan Pajak DAERAH yang dikelola oleh Pemerintah Provinsi, bukan Pajak Pusat DJP.",
      "(3) Benar — Pengusaha menyetor PPN ke negara, tetapi beban ekonominya dibayar oleh pembeli akhir.",
      "(4) Salah — PPN, PPnBM, PPh, dan Bea Meterai adalah PAJAK PUSAT yang dikelola Direktorat Jenderal Pajak (Kementerian Keuangan)."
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
        "text": "Official Assessment System berarti wajib pajak bebas menentukan sendiri tarif pajak yang ingin dibayarnya tanpa ketetapan dari petugas fiskus.",
        "answer": false,
        "explanation": "Justru pada Official Assessment System (contoh: SPPT PBB), petugas pajak/fiskus yang berwenang menetapkan besarnya pajak terutang."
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
      }
    ],
    "formulaHint": "Self Assessment = wajib pajak hitung-setor-lapor sendiri; Official Assessment = ditetapkan fiskus; Withholding = dipotong pihak ketiga. Budgeter = sumber dana; Regulerend = pengatur perilaku.",
    "solution": [
      "(1) Benar — Indonesia menerapkan Self Assessment System untuk PPh Badan/Orang Pribadi dan PPN.",
      "(2) Salah — Justru pada Official Assessment System (contoh: SPPT PBB), petugas pajak/fiskus yang berwenang menetapkan besarnya pajak terutang.",
      "(3) Benar — Withholding System memberi wewenang kepada pihak ketiga (pemberi kerja/bank) untuk memotong dan menyetor pajak.",
      "(4) Benar — Fungsi Regulerend memanfaatkan instrumen pajak untuk mengarahkan perilaku ekonomi dan sosial masyarakat."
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
        "text": "Dengan berlakunya NIK sebagai NPWP, pelajar SMA yang belum berpenghasilan sama sekali otomatis wajib membayar PPh setiap bulan.",
        "answer": false,
        "explanation": "Kewajiban membayar PPh hanya berlaku bila syarat subjektif DAN syarat objektif (penghasilan melebihi PTKP) terpenuhi."
      },
      {
        "text": "Pengintegrasian Nomor Induk Kependudukan (NIK) sebagai NPWP bertujuan menyederhanakan administrasi layanan publik sekaligus meningkatkan keakuratan basis data wajib pajak.",
        "answer": true,
        "explanation": "Single Identity Number (NIK = NPWP) memudahkan wajib pajak tanpa berarti semua pemilik KTP otomatis wajib bayar pajak bila penghasilannya masih di bawah PTKP."
      },
      {
        "text": "Sesuai UU HPP, wajib pajak orang pribadi pelaku UMKM dengan omzet bruto Rp300.000.000 dalam setahun wajib langsung membayar PPh Final 0,5% dari seluruh omzetnya tanpa batas tidak kena pajak.",
        "answer": false,
        "explanation": "Sesuai UU HPP, wajib pajak orang pribadi UMKM memperoleh batas omzet tidak kena pajak sampai dengan Rp500.000.000 per tahun, sehingga omzet Rp300 juta belum dikenai PPh Final 0,5%."
      },
      {
        "text": "Pemungutan PPN Perdagangan Melalui Sistem Elektronik (PPN PMSE) atas langganan aplikasi streaming dan cloud luar negeri bertujuan menciptakan kesetaraan perlakuan (level playing field) dengan pelaku usaha dalam negeri.",
        "answer": true,
        "explanation": "Perusahaan digital global yang menikmati pasar Indonesia diwajibkan memungut PPN sebagaimana penyedia layanan domestik."
      }
    ],
    "formulaHint": "NIK = NPWP tetap mematuhi syarat objektif PTKP. UMKM Orang Pribadi: omzet ≤ Rp500 juta/tahun bebas PPh Final 0,5%. PPN PMSE: kesetaraan pajak platform digital asing.",
    "solution": [
      "(1) Salah — Kewajiban membayar PPh hanya berlaku bila syarat subjektif DAN syarat objektif (penghasilan melebihi PTKP) terpenuhi.",
      "(2) Benar — Single Identity Number (NIK = NPWP) memudahkan wajib pajak tanpa berarti semua pemilik KTP otomatis wajib bayar pajak bila penghasilannya masih di bawah PTKP.",
      "(3) Salah — Sesuai UU HPP, wajib pajak orang pribadi UMKM memperoleh batas omzet tidak kena pajak sampai dengan Rp500.000.000 per tahun, sehingga omzet Rp300 juta belum dikenai PPh Final 0,5%.",
      "(4) Benar — Perusahaan digital global yang menikmati pasar Indonesia diwajibkan memungut PPN sebagaimana penyedia layanan domestik."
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
        "text": "Kuota impor adalah pembebasan penuh jumlah barang impor tanpa batas volume yang selalu otomatis menghasilkan penerimaan bea masuk besar bagi kas negara.",
        "answer": false,
        "explanation": "Kuota impor adalah PEMBATASAN jumlah fisik maksimum barang impor dan secara langsung tidak menghasilkan penerimaan tarif bagi kas negara kecuali izin kuotanya dilelang."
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
      "(1) Salah — Kuota impor adalah PEMBATASAN jumlah fisik maksimum barang impor dan secara langsung tidak menghasilkan penerimaan tarif bagi kas negara kecuali izin kuotanya dilelang.",
      "(2) Benar — Dumping merusak persaingan sehat industri lokal negara tujuan sehingga WTO mengizinkan pengenaan BMAD.",
      "(3) Benar — Subsidi menurunkan biaya efektif eksportir sehingga mampu bersaing di pasar global.",
      "(4) Salah — Embargo justru merupakan larangan total perdagangan (ekspor dan/atau impor) terhadap negara tertentu, biasanya karena alasan politik atau keamanan."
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
        "text": "World Trade Organization (WTO) berfungsi memberikan pinjaman darurat jangka pendek kepada negara yang mengalami krisis neraca pembayaran.",
        "answer": false,
        "explanation": "Pemberian pinjaman stabilisasi neraca pembayaran adalah mandat IMF; sedangkan WTO mengatur aturan perdagangan bebas multilateral serta menyelesaikan sengketa dagang."
      },
      {
        "text": "International Monetary Fund (IMF) merupakan lembaga khusus penyelesaian sengketa tarif perdagangan dan hak kekayaan intelektual antarnegara anggota.",
        "answer": false,
        "explanation": "Penyelesaian sengketa dagang multilateral adalah peran WTO; IMF berfokus menjaga stabilitas sistem moneter global dan membantu negara yang mengalami krisis neraca pembayaran."
      },
      {
        "text": "APEC (Asia-Pacific Economic Cooperation) adalah lembaga militer eksklusif negara-negara Eropa Barat yang menggunakan mata uang Euro.",
        "answer": false,
        "explanation": "APEC adalah forum kerja sama ekonomi negara-negara lingkar Samudra Pasifik (termasuk Indonesia, AS, Jepang, Australia) yang bersifat sukarela dan non-mengikat."
      },
      {
        "text": "G20 merupakan forum kerja sama ekonomi utama yang beranggotakan 19 negara ekonomi terbesar (termasuk Indonesia) ditambah Uni Eropa dan Uni Afrika.",
        "answer": true,
        "explanation": "Indonesia adalah satu-satunya negara ASEAN anggota tetap G20 dan pernah memegang Presidensi G20 Bali 2022."
      }
    ],
    "formulaHint": "WTO = aturan & sengketa dagang; IMF = stabilitas moneter & krisis neraca pembayaran; Bank Dunia = pembiayaan proyek pembangunan; APEC = forum ekonomi Asia-Pasifik; G20 = 20 ekonomi utama dunia.",
    "solution": [
      "(1) Salah — Pemberian pinjaman stabilisasi neraca pembayaran adalah mandat IMF; sedangkan WTO mengatur aturan perdagangan bebas multilateral serta menyelesaikan sengketa dagang.",
      "(2) Salah — Penyelesaian sengketa dagang multilateral adalah peran WTO; IMF berfokus menjaga stabilitas sistem moneter global dan membantu negara yang mengalami krisis neraca pembayaran.",
      "(3) Salah — APEC adalah forum kerja sama ekonomi negara-negara lingkar Samudra Pasifik (termasuk Indonesia, AS, Jepang, Australia) yang bersifat sukarela dan non-mengikat.",
      "(4) Benar — Indonesia adalah satu-satunya negara ASEAN anggota tetap G20 dan pernah memegang Presidensi G20 Bali 2022."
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
        "text": "Hilirisasi komoditas bertujuan menurunkan harga jual produk ekspor Indonesia serendah mungkin agar tetap mengekspor tanah dan batuan mentah.",
        "answer": false,
        "explanation": "Justru tujuan utama hilirisasi adalah menghentikan ketergantungan pada ekspor bahan mentah murah dan meningkatkan nilai tambah produk olahan."
      },
      {
        "text": "Untuk memperkuat posisi diplomasi dagang di masa depan, Indonesia juga dapat memadukan bea keluar progresif, insentif investasi smelter hijau, dan perjanjian dagang bilateral/regional.",
        "answer": true,
        "explanation": "Instrumen tarif/bea keluar dan insentif industri hijau lebih fleksibel secara aturan dagang internasional dibanding larangan total semata."
      }
    ],
    "formulaHint": "Hilirisasi meningkatkan nilai tambah domestik & devisa, namun tetap perlu menavigasi aturan perdagangan bebas WTO dan standar keberlanjutan lingkungan.",
    "solution": [
      "(1) Benar — Mengolah bijih mentah menjadi produk setengah jadi/jadi menaikkan nilai ekspor berkali lipat dibanding menjual bahan mentah.",
      "(2) Benar — Negara pengimpor bahan mentah (seperti Uni Eropa) menggunakan ketentuan GATT di WTO untuk menggugat larangan ekspor bahan mentah.",
      "(3) Salah — Justru tujuan utama hilirisasi adalah menghentikan ketergantungan pada ekspor bahan mentah murah dan meningkatkan nilai tambah produk olahan.",
      "(4) Benar — Instrumen tarif/bea keluar dan insentif industri hijau lebih fleksibel secara aturan dagang internasional dibanding larangan total semata."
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
        "text": "Perusahaan domestik yang berpendapatan Rupiah namun memiliki utang obligasi dalam Dolar AS sangat diuntungkan oleh depresiasi Rupiah karena beban cicilan utangnya dalam Rupiah turun drastis.",
        "answer": false,
        "explanation": "Justru sebaliknya: depresiasi Rupiah membuat setiap 1 USD utang memerlukan lebih banyak Rupiah untuk dilunasi, sehingga beban pokok dan bunga utang valas membengkak."
      },
      {
        "text": "Wisatawan Indonesia yang berlibur ke luar negeri menjadi lebih hemat biaya akomodasi dan belanja ketika Rupiah melemah.",
        "answer": false,
        "explanation": "Sebaliknya, melemahnya Rupiah membuat biaya perjalanan ke luar negeri jauh lebih mahal dalam Rupiah (sedangkan wisatawan asing yang datang ke Indonesia yang diuntungkan)."
      },
      {
        "text": "Industri farmasi dan tekstil yang sebagian besar bahan bakunya masih diimpor dari luar negeri menghadapi kenaikan biaya produksi (imported inflation).",
        "answer": true,
        "explanation": "Importir bahan baku harus mengeluarkan Rupiah 10% lebih banyak untuk menebus nilai faktur USD yang sama."
      }
    ],
    "formulaHint": "Depresiasi Rupiah menguntungkan eksportir berbasis bahan lokal & wisatawan asing masuk, namun memberatkan importir, utang valas, dan warga Indonesia berlibur ke LN.",
    "solution": [
      "(1) Benar — Dengan kurs Rp16.500/USD, setiap USD 1.000 hasil ekspor kini bernilai Rp16.500.000 (naik dari Rp15.000.000).",
      "(2) Salah — Justru sebaliknya: depresiasi Rupiah membuat setiap 1 USD utang memerlukan lebih banyak Rupiah untuk dilunasi, sehingga beban pokok dan bunga utang valas membengkak.",
      "(3) Salah — Sebaliknya, melemahnya Rupiah membuat biaya perjalanan ke luar negeri jauh lebih mahal dalam Rupiah (sedangkan wisatawan asing yang datang ke Indonesia yang diuntungkan).",
      "(4) Benar — Importir bahan baku harus mengeluarkan Rupiah 10% lebih banyak untuk menebus nilai faktur USD yang sama."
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
        "text": "Apresiasi mata uang Rupiah berarti nilai tukar Rupiah melemah terhadap Dolar AS karena lonjakan inflasi domestik.",
        "answer": false,
        "explanation": "Apresiasi berarti mata uang MENGUAT (butuh lebih sedikit Rupiah untuk membeli 1 USD), kebalikan dari depresiasi."
      },
      {
        "text": "Pada sistem kurs tetap (fixed exchange rate), pemerintah/bank sentral mematok nilai tukar pada angka tertentu dan wajib menjaga patokan itu dengan intervensi cadangan devisa.",
        "answer": true,
        "explanation": "Sistem kurs tetap memerlukan cadangan devisa sangat besar untuk mempertahankan kurs resmi dari tekanan spekulasi."
      },
      {
        "text": "Devaluasi adalah pelemahan nilai mata uang secara otomatis akibat mekanisme permintaan dan penawaran di pasar bebas tanpa campur tangan pemerintah.",
        "answer": false,
        "explanation": "Pelemahan akibat mekanisme pasar disebut Depresiasi; sedangkan Devaluasi adalah kebijakan RESMI pemerintah menurunkan nilai mata uang dalam sistem kurs tetap."
      },
      {
        "text": "Dalam sistem kurs mengambang terkendali (managed floating), bank sentral dilarang keras melakukan intervensi di pasar valuta asing meskipun volatilitas kurs sangat ekstrem.",
        "answer": false,
        "explanation": "Dalam kurs mengambang terkendali (managed floating), kurs pada dasarnya mengikuti pasar tetapi bank sentral DAPAT melakukan intervensi untuk meredam volatilitas yang ekstrem."
      }
    ],
    "formulaHint": "Kurs Mengambang (Pasar): Menguat = Apresiasi, Melemah = Depresiasi. Kurs Tetap (Kebijakan Resmi): Menguat = Revaluasi, Melemah = Devaluasi.",
    "solution": [
      "(1) Salah — Apresiasi berarti mata uang MENGUAT (butuh lebih sedikit Rupiah untuk membeli 1 USD), kebalikan dari depresiasi.",
      "(2) Benar — Sistem kurs tetap memerlukan cadangan devisa sangat besar untuk mempertahankan kurs resmi dari tekanan spekulasi.",
      "(3) Salah — Pelemahan akibat mekanisme pasar disebut Depresiasi; sedangkan Devaluasi adalah kebijakan RESMI pemerintah menurunkan nilai mata uang dalam sistem kurs tetap.",
      "(4) Salah — Dalam kurs mengambang terkendali (managed floating), kurs pada dasarnya mengikuti pasar tetapi bank sentral DAPAT melakukan intervensi untuk meredam volatilitas yang ekstrem."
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
        "text": "Investasi portofolio asing selalu membangun pabrik fisik baru dan mempekerjakan langsung puluhan ribu buruh manufaktur di daerah.",
        "answer": false,
        "explanation": "Pembangunan pabrik fisik dan penyerapan tenaga kerja langsung merupakan karakteristik FDI, bukan investasi portofolio pasar sekunder."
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
      }
    ],
    "formulaHint": "FDI (kepemilikan >=10% / proyek fisik): jangka panjang, alih teknologi, stabil. Portofolio (<10% saham/obligasi): likuid, sensitif selisih suku bunga & sentimen global.",
    "solution": [
      "(1) Benar — FDI melibatkan penyertaan modal jangka panjang, kendali manajemen, penciptaan lapangan kerja, dan transfer teknologi.",
      "(2) Salah — Pembangunan pabrik fisik dan penyerapan tenaga kerja langsung merupakan karakteristik FDI, bukan investasi portofolio pasar sekunder.",
      "(3) Benar — Secara standar IMF/BI, investasi keuangan pada saham (<10% hak suara) atau obligasi pasar modal dicatat sebagai Investasi Portofolio.",
      "(4) Benar — Penjualan serentak saham/SBN oleh investor asing diikuti konversi Rupiah ke USD sehingga menekan kurs dan harga obligasi."
    ]
  },
  {
    "id": "k11-cur-77",
    "conceptKey": "g11:bab1:hitung-pdb-pendekatan-pengeluaran-vs-pendapatan",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan PDB Pendekatan Pengeluaran",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Data perekonomian Negara Z pada tahun 2025 (dalam Rp Triliun) disajikan pada tabel berikut. Apabila dihitung menggunakan pendekatan pengeluaran (Y = C + I + G + X − M), berapakah nilai PDB Negara Z dan mengapa pos transfer sosial pensiun tidak dimasukkan ke dalam komponen belanja pemerintah (G)?",
    "media": {
      "type": "table",
      "title": "Komponen Perekonomian Negara Z Tahun 2025 (Rp Triliun)",
      "caption": "Pilih hanya komponen pengeluaran atas barang dan jasa akhir domestik.",
      "headers": [
        "Pos Ekonomi",
        "Nominal (Rp T)"
      ],
      "rows": [
        [
          "Konsumsi Rumah Tangga (C)",
          "4.800"
        ],
        [
          "Investasi Bruto Domestik (I)",
          "1.950"
        ],
        [
          "Belanja Barang & Jasa Pemerintah (G)",
          "1.150"
        ],
        [
          "Transfer Sosial & Pensiun Pemerintah",
          "320"
        ],
        [
          "Ekspor Barang & Jasa (X)",
          "1.400"
        ],
        [
          "Impor Barang & Jasa (M)",
          "1.250"
        ]
      ]
    },
    "options": [
      "PDB Rp8.050 triliun; transfer sosial dikeluarkan karena tidak mewakili pembelian barang/jasa baru melainkan sekadar pemindahan daya beli yang nantinya tercermin pada konsumsi rumah tangga",
      "PDB Rp8.370 triliun; transfer sosial wajib dijumlahkan langsung ke belanja pemerintah agar tidak terlewat",
      "PDB Rp9.300 triliun; impor harus ditambahkan karena barang impor dikonsumsi di dalam negeri",
      "PDB Rp7.730 triliun; transfer sosial harus dikurangkan dari konsumsi rumah tangga terlebih dahulu",
      "PDB Rp6.800 triliun; selisih ekspor dan impor tidak dihitung dalam PDB pendekatan pengeluaran"
    ],
    "answerIndex": 0,
    "formulaHint": "PDB Pengeluaran = C + I + G + (X − M). Transfer payment (bansos/pensiun) BUKAN bagian G agar tidak terjadi penghitungan ganda saat dibelanjakan sebagai C.",
    "solution": [
      "Masukkan komponen pengeluaran akhir: C (4.800) + I (1.950) + G (1.150) + [X (1.400) − M (1.250)] = 7.900 + 150 = Rp8.050 triliun.",
      "Transfer sosial/pensiun Rp320 triliun bukan imbalan atas produksi barang/jasa baru; bila dimasukkan ke G lalu dibelanjakan penerima di C akan menimbulkan double counting."
    ]
  },
  {
    "id": "k11-cur-78",
    "conceptKey": "g11:bab1:pendekatan-produksi-nilai-tambah-rantai-tekstil",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Pendekatan Produksi & Nilai Tambah)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Rantai produksi pakaian jadi terdiri atas empat tahap: kebun kapas menjual kapas mentah Rp180 juta ke pemintalan, pemintalan menjual benang Rp310 juta ke pabrik kain, pabrik kain menjual kain tenun Rp520 juta ke konveksi, dan konveksi menjual pakaian jadi ke konsumen akhir senilai Rp840 juta. Jika seorang analis keliru menjumlahkan seluruh nilai jual Rp1.850 juta, berapakah kontribusi sebenarnya terhadap PDB dan besar kelebihan hitung (double counting) yang terjadi?",
    "media": {
      "type": "diagram_flow",
      "title": "Rantai Nilai Tambah Industri Pakaian Jadi (Rp Juta)",
      "caption": "PDB produksi hanya menjumlahkan Value Added tiap tahap (setara nilai barang akhir).",
      "data": {
        "steps": [
          "Kapas (180)",
          "Benang (+130)",
          "Kain (+210)",
          "Pakaian Jadi (+320)"
        ]
      }
    },
    "options": [
      "Kontribusi PDB sebenarnya Rp320 juta karena hanya tahap akhir konveksi yang menciptakan nilai tambah",
      "Kontribusi PDB sebenarnya Rp840 juta (jumlah seluruh nilai tambah), dengan kesalahan hitung ganda sebesar Rp1.010 juta",
      "Kontribusi PDB sebenarnya Rp1.010 juta, dengan kesalahan hitung ganda sebesar Rp840 juta",
      "Kontribusi PDB sebenarnya Rp1.850 juta karena keempat perusahaan melakukan transaksi sah berfaktur pajak",
      "Kontribusi PDB sebenarnya Rp660 juta karena nilai kapas mentah dari sektor pertanian tidak dihitung"
    ],
    "answerIndex": 1,
    "formulaHint": "Total Nilai Tambah = 180 + (310−180) + (520−310) + (840−520) = Nilai Barang Akhir (840). Double counting = 1.850 − 840.",
    "solution": [
      "Hitung nilai tambah tiap tahap: Kapas = 180; Benang = 310 − 180 = 130; Kain = 520 − 310 = 210; Pakaian = 840 − 520 = 320.",
      "Jumlah seluruh nilai tambah = 180 + 130 + 210 + 320 = Rp840 juta (tepat sama dengan harga barang akhir).",
      "Kesalahan hitung ganda akibat menjumlahkan barang antara = Rp1.850 juta − Rp840 juta = Rp1.010 juta."
    ]
  },
  {
    "id": "k11-cur-79",
    "conceptKey": "g11:bab1:pdb-vs-pnb-arus-pendapatan-faktor-asing-neto",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perbandingan PDB vs PNB pada Negara Berkembang",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Suatu negara berkembang mencatat PDB sebesar USD 1.420 miliar. Pendapatan faktor produksi milik investor dan tenaga kerja asing di dalam wilayah negara tersebut sebesar USD 115 miliar, sedangkan pendapatan warga negara dan korporasi domestik yang beroperasi di luar negeri sebesar USD 45 miliar. Nilai Produk Nasional Bruto (PNB) negara tersebut beserta interpretasi ekonominya adalah...",
    "options": [
      "PNB USD 1.260 miliar karena seluruh ekspor barang manufaktur harus dikurangkan dari PDB",
      "PNB sama persis dengan PDB sebesar USD 1.420 miliar karena keduanya mengukur batas geografis yang identik",
      "PNB USD 1.350 miliar (lebih kecil dari PDB) karena arus keluar repatriasi laba/pendapatan faktor asing lebih besar daripada pendapatan warga domestik di luar negeri",
      "PNB USD 1.490 miliar (lebih besar dari PDB) karena kehadiran perusahaan asing selalu menambah PNB domestik",
      "PNB USD 1.580 miliar karena pendapatan faktor asing dan warga domestik di luar negeri keduanya dijumlahkan ke PDB"
    ],
    "answerIndex": 2,
    "formulaHint": "PNB (GNP) = PDB + Pendapatan WNI di luar negeri − Pendapatan WNA di dalam negeri.",
    "solution": [
      "Hitung Pendapatan Faktor Neto terhadap Luar Negeri (PFNLN) = USD 45 miliar − USD 115 miliar = −USD 70 miliar.",
      "PNB = PDB + PFNLN = USD 1.420 miliar − USD 70 miliar = USD 1.350 miliar.",
      "Di banyak negara berkembang tujuan investasi asing (FDI), PDB > PNB karena repatriasi laba korporasi asing keluar negeri lebih besar daripada remitansi/laba domestik dari luar negeri."
    ]
  },
  {
    "id": "k11-cur-80",
    "conceptKey": "g11:bab1:pendapatan-per-kapita-vs-kesejahteraan-riil-distribusi",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Keterbatasan PDB Per Kapita sebagai Indikator Kesejahteraan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Tabel berikut membandingkan dua negara berpenduduk sama (20 juta jiwa). Meskipun PDB per kapita Negara P lebih tinggi USD 1.500 dibandingkan Negara Q, survei kualitas hidup menempatkan Negara Q jauh lebih sejahtera. Faktor ekonomi yang paling tepat menjelaskan mengapa PDB per kapita semata belum mencerminkan kesejahteraan merata adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan PDB Per Kapita & Indikator Sosial Negara P vs Q",
      "caption": "Kedua negara memiliki jumlah penduduk identik 20 juta jiwa.",
      "headers": [
        "Indikator",
        "Negara P",
        "Negara Q"
      ],
      "rows": [
        [
          "PDB Total",
          "USD 200 miliar",
          "USD 170 miliar"
        ],
        [
          "PDB Per Kapita",
          "USD 10.000",
          "USD 8.500"
        ],
        [
          "Rasio Gini",
          "0,56",
          "0,29"
        ],
        [
          "Angka Harapan Hidup",
          "67 tahun",
          "76 tahun"
        ],
        [
          "Indeks Kualitas Udara & Lingkungan",
          "Tercemar berat",
          "Sangat baik"
        ]
      ]
    },
    "options": [
      "Negara Q memiliki PDB per kapita yang sebenarnya lebih besar daripada Negara P yaitu USD 11.765",
      "Kerusakan lingkungan dan polusi industri selalu otomatis mengurangkan nilai PDB suatu negara setiap tahun",
      "Semakin tinggi Rasio Gini suatu negara maka kesejahteraan mayoritas penduduknya dijamin makin baik",
      "PDB per kapita hanya merupakan nilai rata-rata matematis yang menyembunyikan ketimpangan distribusi (Gini 0,56), mengabaikan kerusakan lingkungan, serta tidak mengukur kualitas kesehatan dan waktu luang warga",
      "Perhitungan PDB per kapita Negara P keliru karena seharusnya membagi jumlah penduduk dengan nilai PDB total"
    ],
    "answerIndex": 3,
    "formulaHint": "Kelemahan PDB per kapita: (1) tidak mencerminkan ketimpangan distribusi, (2) mengabaikan eksternalitas lingkungan & sektor informal, (3) tidak mengukur kesehatan/pendidikan.",
    "solution": [
      "PDB per kapita Negara P (USD 10.000) memang lebih tinggi secara rata-rata, tetapi Rasio Gini 0,56 menunjukkan pendapatan sangat terpusat pada segelintir elite.",
      "Selain itu, PDB tidak mendiskon biaya polusi lingkungan dan tidak menangkap capaian harapan hidup (76 vs 67 tahun), sehingga kesejahteraan riil warga Negara Q lebih tinggi."
    ]
  },
  {
    "id": "k11-cur-81",
    "conceptKey": "g11:bab1:pdb-pendekatan-pendapatan-sewa-upah-bunga-laba",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Pendekatan Pendapatan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Data perekonomian suatu negara mencatat (dalam Rp Triliun): Upah dan gaji pekerja 2.650, sewa tanah dan bangunan 480, bunga modal bersih 390, laba perusahaan 1.120, pajak tidak langsung neto 240, penyusutan barang modal 180, serta konsumsi rumah tangga 3.200. Apabila dihitung pendapatan nasional menurut pendekatan pendapatan murni (NI = w + r + i + p), berapakah nilainya?",
    "options": [
      "Rp5.060 triliun",
      "Rp4.880 triliun",
      "Rp7.840 triliun",
      "Rp4.250 triliun",
      "Rp4.640 triliun"
    ],
    "answerIndex": 4,
    "formulaHint": "Pendekatan Pendapatan (National Income): Y = w (upah) + r (sewa) + i (bunga) + p (laba). Konsumsi (C) adalah komponen pendekatan pengeluaran (jangan dicampur).",
    "solution": [
      "Identifikasi keempat balas jasa faktor produksi: upah (w) = 2.650, sewa (r) = 480, bunga (i) = 390, dan laba (p) = 1.120.",
      "Jumlahkan keempatnya: 2.650 + 480 + 390 + 1.120 = Rp4.640 triliun (konsumsi rumah tangga termasuk pendekatan pengeluaran sehingga tidak digabungkan; penyusutan & pajak tidak langsung neto dipakai bila mengonversi ke PDB harga pasar)."
    ]
  },
  {
    "id": "k11-cur-82",
    "conceptKey": "g11:bab1:hitung-berjenjang-gnp-nnp-nni-pi-di-lengkap",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Penurunan GNP hingga Disposable Income (DI)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui data makroekonomi suatu negara (dalam Rp Miliar): PNB (GNP) = 5.000, Penyusutan = 400, Pajak Tidak Langsung = 350, Subsidi = 100, Laba Ditahan = 220, Iuran Jaminan Sosial = 130, Pajak Perseroan = 150, Transfer Payment = 250, dan Pajak Langsung (PPh Pribadi) = 300. Berapakah besar Pendapatan Disposabel (Disposable Income / DI) yang siap dibelanjakan atau ditabung rumah tangga?",
    "options": [
      "Rp3.800 miliar",
      "Rp4.100 miliar",
      "Rp3.600 miliar",
      "Rp4.350 miliar",
      "Rp3.300 miliar"
    ],
    "answerIndex": 0,
    "formulaHint": "NNP = GNP − Depresiasi; NNI = NNP − PTL + Subsidi; PI = NNI − (Laba Ditahan + Jaminan Sosial + Pajak Perseroan) + Transfer Payment; DI = PI − Pajak Langsung.",
    "solution": [
      "NNP = 5.000 − 400 = 4.600.",
      "NNI = 4.600 − 350 + 100 = 4.350.",
      "PI = 4.350 − (220 + 130 + 150) + 250 = 4.350 − 500 + 250 = 4.100.",
      "DI = PI − Pajak Langsung = 4.100 − 300 = Rp3.800 miliar."
    ],
    "media": {
      "type": "table",
      "title": "Komponen Perhitungan Pendapatan Nasional & Disposable Income (Rp Miliar)",
      "caption": "Gunakan urutan konversi PNB → NNP → NNI → PI → DI.",
      "headers": [
        "Komponen Makroekonomi",
        "Nilai (Rp Miliar)"
      ],
      "rows": [
        [
          "PNB (GNP)",
          "5.000"
        ],
        [
          "Penyusutan Barang Modal",
          "400"
        ],
        [
          "Pajak Tidak Langsung",
          "350"
        ],
        [
          "Subsidi Pemerintah",
          "100"
        ],
        [
          "Laba Ditahan",
          "220"
        ],
        [
          "Iuran Jaminan Sosial",
          "130"
        ],
        [
          "Pajak Perseroan",
          "150"
        ],
        [
          "Transfer Payment",
          "250"
        ],
        [
          "Pajak Langsung (PPh Pribadi)",
          "300"
        ]
      ]
    }
  },
  {
    "id": "k11-cur-83",
    "conceptKey": "g11:bab1:fungsi-konsumsi-tabungan-mpc-mps-break-even-income",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Fungsi Konsumsi, Tabungan & Pendapatan Impas",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Ketika pendapatan disposabel suatu rumah tangga naik dari Rp4.000.000 menjadi Rp6.000.000 per bulan, konsumsi bulanannya meningkat dari Rp3.700.000 menjadi Rp5.200.000. Fungsi konsumsi (C), fungsi tabungan (S), dan tingkat pendapatan impas (Break-Even Income, saat S = 0) rumah tangga tersebut secara berturut-turut adalah...",
    "options": [
      "C = 700.000 + 0,75Y; S = +700.000 + 0,25Y; dan pendapatan impas Y = Rp2.800.000",
      "C = 700.000 + 0,75Y; S = −700.000 + 0,25Y; dan pendapatan impas Y = Rp2.800.000",
      "C = 1.000.000 + 0,75Y; S = −1.000.000 + 0,25Y; dan pendapatan impas Y = Rp4.000.000",
      "C = 700.000 + 0,25Y; S = −700.000 + 0,75Y; dan pendapatan impas Y = Rp933.333",
      "C = 500.000 + 0,80Y; S = −500.000 + 0,20Y; dan pendapatan impas Y = Rp2.500.000"
    ],
    "answerIndex": 1,
    "formulaHint": "MPC = ΔC ÷ ΔY; MPS = 1 − MPC; a = C1 − MPC·Y1; Break-Even Income (Y = C atau S = 0): Y = a ÷ MPS.",
    "solution": [
      "Hitung MPC = (5.200.000 − 3.700.000) ÷ (6.000.000 − 4.000.000) = 1.500.000 ÷ 2.000.000 = 0,75 → MPS = 1 − 0,75 = 0,25.",
      "Hitung konsumsi otonom (a): 3.700.000 = a + 0,75(4.000.000) → a = 3.700.000 − 3.000.000 = Rp700.000.",
      "Maka C = 700.000 + 0,75Y dan S = −700.000 + 0,25Y. Saat S = 0: 0,25Y = 700.000 → Y = Rp2.800.000."
    ]
  },
  {
    "id": "k11-cur-84",
    "conceptKey": "g11:bab1:hubungan-apc-mpc-dissaving-rumah-tangga",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Fungsi Konsumsi & Rasio APC-MPC",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu perekonomian memiliki fungsi konsumsi agregat C = 400 + 0,8Y (dalam Rp Triliun). Apabila pendapatan disposabel aktual saat ini sebesar Y = Rp1.600 triliun, analisis kondisi tabungan agregat dan perbandingan nilai APC terhadap MPC yang paling akurat adalah...",
    "options": [
      "Nilai APC selalu sama persis dengan MPC di angka 0,80 pada setiap tingkat pendapatan nasional",
      "Terjadi dissaving sebesar Rp400 triliun karena seluruh konsumsi otonom dibiayai dengan utang luar negeri",
      "Terjadi dissaving (menguras tabungan/berutang) sebesar Rp80 triliun dengan APC = 1,05 lebih besar daripada MPC = 0,80",
      "Terjadi tabungan positif sebesar Rp80 triliun dengan APC = 0,95 lebih kecil daripada MPC = 0,80",
      "Perekonomian berada tepat pada titik impas (S = 0) karena konsumsi sama persis dengan pendapatan"
    ],
    "answerIndex": 2,
    "formulaHint": "Hitung C(1.600) = 400 + 0,8(1.600); S = Y − C; APC = C ÷ Y.",
    "solution": [
      "Substitusi Y = 1.600: C = 400 + 0,8(1.600) = 400 + 1.280 = Rp1.680 triliun.",
      "Hitung tabungan S = Y − C = 1.600 − 1.680 = −Rp80 triliun (dissaving).",
      "Hitung APC = 1.680 ÷ 1.600 = 1,05 (> MPC = 0,80; sepanjang a > 0, APC selalu lebih besar dari MPC)."
    ]
  },
  {
    "id": "k11-cur-85",
    "conceptKey": "g11:bab1:dampak-pemotongan-pajak-terhadap-di-dan-konsumsi",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pengaruh Insentif PPh terhadap Pendapatan Disposabel",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Untuk mendorong daya beli kelas menengah, pemerintah menurunkan pajak penghasilan (PPh) orang pribadi sebesar Rp40 triliun pada perekonomian dengan MPC = 0,75. Apabila seluruh rumah tangga menggunakan tambahan pendapatan disposabel sesuai fungsi konsumsinya, dampak putaran pertama dan dampak pengganda total terhadap pendapatan nasional (asumsi pajak lump-sum & ekonomi tertutup) adalah...",
    "options": [
      "Penurunan pajak sebesar Rp40 triliun tidak memengaruhi konsumsi karena masyarakat menyimpan 100% insentif di bank",
      "Total ekspansi pendapatan nasional hanya sebesar +Rp40 triliun karena angka pengganda pajak selalu sama dengan 1",
      "Pendapatan nasional justru menyusut Rp120 triliun akibat berkurangnya penerimaan pajak negara",
      "Putaran pertama konsumsi naik Rp30 triliun dan tabungan naik Rp10 triliun, sementara total ekspansi pendapatan nasional melalui pengganda pajak mencapai +Rp120 triliun",
      "Konsumsi langsung naik Rp40 triliun pada putaran pertama dan total ekspansi pendapatan nasional mencapai +Rp160 triliun"
    ],
    "answerIndex": 3,
    "formulaHint": "Putaran 1: ΔC1 = MPC × ΔDI; Angka Pengganda Pajak (kT) = −MPC ÷ (1 − MPC) → ΔY = kT × ΔT.",
    "solution": [
      "Penurunan pajak ΔT = −Rp40 triliun meningkatkan Pendapatan Disposabel (DI) sebesar +Rp40 triliun.",
      "Pada putaran pertama: tambahan konsumsi = 0,75 × Rp40 T = Rp30 T; tambahan tabungan = 0,25 × Rp40 T = Rp10 T.",
      "Dengan pengganda pajak kT = −0,75 ÷ (1 − 0,75) = −3, total kenaikan pendapatan nasional = (−3) × (−Rp40 T) = +Rp120 triliun."
    ]
  },
  {
    "id": "k11-cur-86",
    "conceptKey": "g11:bab1:analisis-kurva-lorenz-dan-rasio-gini-pergeseran",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Kurva Lorenz & Koefisien Gini)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut membandingkan tren Koefisien Gini dua provinsi selama 2021–2025. Berdasarkan kurva tersebut, evaluasi pergeseran Kurva Lorenz dan kondisi ketimpangan di Provinsi M dibandingkan Provinsi N yang paling tepat adalah...",
    "media": {
      "type": "chart_line",
      "title": "Perkembangan Koefisien Gini Provinsi M (2021–2025)",
      "caption": "Provinsi N bertahan stabil di kisaran 0,32 pada periode yang sama.",
      "data": {
        "labels": [
          "2021",
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          0.35,
          0.38,
          0.41,
          0.44,
          0.47
        ],
        "unit": "",
        "yLabel": "Rasio Gini"
      }
    },
    "options": [
      "Kurva Lorenz Provinsi M semakin mendekati garis diagonal 45 derajat yang menandakan kesenjangan pendapatan makin menyempit",
      "Nilai Gini 0,47 membuktikan seluruh penduduk Provinsi M menerima pendapatan yang hampir sama besar",
      "Provinsi M mengalami penurunan pertumbuhan ekonomi mutlak karena Rasio Gini dan PDB selalu bergerak berlawanan arah",
      "Kurva Lorenz Provinsi M telah berimpit tepat dengan garis diagonal kemerataan sempurna pada tahun 2025",
      "Kurva Lorenz Provinsi M semakin melengkung menjauhi garis diagonal kemerataan sempurna (ketimpangan meningkat ke kategori sedang-tinggi), sedangkan Provinsi N memiliki distribusi yang relatif lebih merata"
    ],
    "answerIndex": 4,
    "formulaHint": "Gini = Luas A ÷ (Luas A + B), rentang 0 (merata sempurna) hingga 1 (timpang sempurna). Gini naik → Kurva Lorenz makin menjauhi garis diagonal 45°.",
    "solution": [
      "Rasio Gini Provinsi M naik konsisten dari 0,35 ke 0,47 (memasuki ketimpangan tinggi), artinya luas area antara garis diagonal dan Kurva Lorenz makin melebar.",
      "Provinsi N dengan Gini stabil di 0,32 berada lebih dekat ke garis diagonal sehingga distribusi pendapatannya lebih merata."
    ]
  },
  {
    "id": "k11-cur-87",
    "conceptKey": "g11:bab1:kriteria-bank-dunia-ketimpangan-40-persen-termiskin",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Pengukuran Ketimpangan Kriteria Bank Dunia",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Survei pengeluaran rumah tangga di tiga wilayah (Wilayah K, L, dan M) mencatat proporsi pendapatan nasional yang dinikmati oleh tiga kelompok penduduk pada tabel berikut. Mengacu standar Kriteria Bank Dunia (porsi 40% penduduk berpendapatan terendah), klasifikasi tingkat ketimpangan Wilayah K, L, dan M secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Distribusi Porsi Pendapatan Menurut Kelompok Penduduk (%)",
      "caption": "Bank Dunia: 40% terbawah < 12% (Tinggi), 12%–17% (Sedang), > 17% (Rendah).",
      "headers": [
        "Kelompok Penduduk",
        "Wilayah K",
        "Wilayah L",
        "Wilayah M"
      ],
      "rows": [
        [
          "40% Berpendapatan Terendah",
          "10,5%",
          "15,0%",
          "21,5%"
        ],
        [
          "40% Berpendapatan Menengah",
          "33,5%",
          "37,0%",
          "41,5%"
        ],
        [
          "20% Berpendapatan Tertinggi",
          "56,0%",
          "48,0%",
          "37,0%"
        ]
      ]
    },
    "options": [
      "Wilayah K = Ketimpangan Tinggi, Wilayah L = Ketimpangan Sedang, Wilayah M = Ketimpangan Rendah",
      "Wilayah K = Ketimpangan Rendah, Wilayah L = Ketimpangan Sedang, Wilayah M = Ketimpangan Tinggi",
      "Wilayah K = Ketimpangan Sedang, Wilayah L = Ketimpangan Tinggi, Wilayah M = Ketimpangan Rendah",
      "Ketiga wilayah tergolong ketimpangan rendah karena porsi kelompok menengah di atas 30%",
      "Wilayah M tergolong ketimpangan paling parah karena kelompok 20% teratas hanya menerima 37%"
    ],
    "answerIndex": 0,
    "formulaHint": "Standar Bank Dunia fokus pada porsi 40% penduduk terbawah: < 12% = timpang tinggi; 12%–17% = timpang sedang; > 17% = timpang rendah.",
    "solution": [
      "Wilayah K: porsi 40% terbawah 10,5% (< 12%) → ketimpangan tinggi.",
      "Wilayah L: porsi 40% terbawah 15,0% (antara 12%–17%) → ketimpangan sedang.",
      "Wilayah M: porsi 40% terbawah 21,5% (> 17%) → ketimpangan rendah."
    ]
  },
  {
    "id": "k11-cur-88",
    "conceptKey": "g11:bab1:kebijakan-redistribusi-pendapatan-pajak-progresif-pendidikan",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Strategi Kebijakan Penurunan Rasio Gini",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Sebuah negara mengalami kenaikan Rasio Gini dari 0,34 menjadi 0,43 akibat melesatnya pendapatan sektor keuangan dan teknologi sementara pekerja informal pedesaan tertinggal akses pendidikan serta modal. Paket kebijakan redistribusi yang paling efektif menurunkan ketimpangan secara struktural dalam jangka menengah-panjang tanpa mematikan insentif produktivitas adalah...",
    "options": [
      "Menerapkan tarif PPN 25% khusus pada bahan pangan pokok agar penerimaan negara meningkat cepat",
      "Menerapkan pajak penghasilan progresif yang efektif dikombinasikan dengan investasi pendidikan vokasi gratis, layanan kesehatan dasar, dan akses kredit mikro produktif bagi rumah tangga 40% terbawah",
      "Mengganti seluruh pajak penghasilan progresif dengan pajak kepala (poll tax) bernominal rupiah sama persis bagi buruh maupun konglomerat",
      "Membekukan seluruh pertumbuhan sektor teknologi dan keuangan agar seluruh warga kembali berpendapatan seragam rendah",
      "Menghapus seluruh anggaran beasiswa pendidikan dan mengalihkannya untuk subsidi bahan bakar mobil mewah"
    ],
    "answerIndex": 1,
    "formulaHint": "Redistribusi efektif memadukan sisi penerimaan progresif (mengurangi kesenjangan pasca-pajak) dan sisi belanja modal manusia/produktif (pendidikan, kesehatan, akses kredit mikro).",
    "solution": [
      "Pajak progresif menghimpun kontribusi lebih besar dari kelompok berpenghasilan tinggi secara proporsional terhadap kemampuan bayar.",
      "Pengalihan dana ke pendidikan vokasi, kesehatan, dan pembiayaan produktif meningkatkan kapasitas penghasilan kelompok 40% terbawah secara permanen, bukan sekadar bantuan sesaat."
    ]
  },
  {
    "id": "k11-cur-89",
    "conceptKey": "g11:bab1:hitung-koefisien-gini-dari-luas-kurva-lorenz",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perhitungan Koefisien Gini dari Area Kurva Lorenz",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada diagram Kurva Lorenz berskala 0 sampai 1 (sehingga total luas segitiga di bawah garis diagonal kemerataan sempurna = 0,50), diketahui luas area B di bawah Kurva Lorenz Negara R sebesar 0,31. Berapakah Koefisien Gini Negara R dan ke dalam kategori ketimpangan manakah negara tersebut termasuk?",
    "options": [
      "Koefisien Gini 0,31 (sama persis dengan luas area B di bawah Kurva Lorenz)",
      "Koefisien Gini 0,69 (ketimpangan ekstrem mendekati satu)",
      "Koefisien Gini 0,38 (ketimpangan sedang karena berada di rentang 0,30–0,50)",
      "Koefisien Gini 0,19 (ketimpangan sangat rendah karena di bawah 0,30)",
      "Koefisien Gini 0,62 (ketimpangan tinggi karena melampaui 0,50)"
    ],
    "answerIndex": 2,
    "formulaHint": "Luas A + B = 0,50 → Luas A = 0,50 − B. Koefisien Gini = A ÷ (A + B) = (0,50 − B) ÷ 0,50 = 1 − 2B.",
    "solution": [
      "Hitung luas area A (antara garis diagonal dan Kurva Lorenz): A = 0,50 − 0,31 = 0,19.",
      "Hitung Koefisien Gini = A ÷ (A + B) = 0,19 ÷ 0,50 = 0,38.",
      "Karena 0,38 berada di antara 0,30 dan 0,50, Negara R masuk kategori ketimpangan sedang."
    ]
  },
  {
    "id": "k11-cur-90",
    "conceptKey": "g11:bab1:transaksi-yang-dikecualikan-dari-perhitungan-pdb",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Ruang Lingkup Transaksi PDB)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati lima transaksi yang terjadi di Indonesia sepanjang tahun 2025: (1) Penjualan mobil bekas tahun produksi 2021 antarindividu senilai Rp180 juta, (2) Komisi jasa perantara diler mobil bekas tersebut sebesar Rp6 juta, (3) Pembelian saham emiten di pasar sekunder BEI senilai Rp50 juta, (4) Pembangunan rumah baru oleh pengembang properti senilai Rp750 juta, dan (5) Pembelian tepung oleh pabrik roti untuk bahan adonan senilai Rp25 juta. Transaksi yang SAH dimasukkan langsung ke dalam PDB tahun 2025 adalah...",
    "options": [
      "Transaksi (4) dan (5) karena tepung dan rumah sama-sama merupakan barang fisik berwujud",
      "Seluruh lima transaksi (1) sampai (5) dengan total Rp1.011 juta",
      "Hanya transaksi (1) dan (3) karena merupakan perpindahan kepemilikan aset bernilai besar",
      "Transaksi (2) komisi jasa perantara tahun berjalan dan (4) pembangunan rumah baru (total Rp756 juta)",
      "Transaksi (1), (3), dan (4) karena semuanya melibatkan pembayaran uang tunai sah di tahun 2025"
    ],
    "answerIndex": 3,
    "formulaHint": "PDB hanya menghitung barang/jasa AKHIR yang diproduksi pada tahun berjalan; barang bekas, saham pasar sekunder, dan barang antara dikecualikan (tetapi jasa komisi pialang tahun ini DIHITUNG!).",
    "solution": [
      "(1) Mobil bekas sudah dihitung pada PDB tahun 2021; (3) Jual beli saham pasar sekunder hanya transfer aset finansial; (5) Tepung untuk pabrik roti adalah barang antara (intermediate good).",
      "(2) Komisi jasa perantara Rp6 juta adalah produksi jasa baru tahun 2025, dan (4) pembangunan rumah baru Rp750 juta adalah investasi barang akhir baru tahun 2025 → total sah masuk PDB = Rp756 juta."
    ]
  },
  {
    "id": "k11-cur-91",
    "conceptKey": "g11:bab2:pertumbuhan-pdb-riil-vs-pdb-nominal-deflator",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Laju Pertumbuhan PDB Riil via PDB Deflator",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pada tahun 2024 PDB nominal suatu negara tercatat Rp11.000 triliun dengan indeks PDB Deflator = 110. Pada tahun 2025 PDB nominal meningkat menjadi Rp12.600 triliun dengan PDB Deflator naik ke 120. Berapakah laju pertumbuhan ekonomi riil negara tersebut pada tahun 2025 dan mengapa tidak boleh menggunakan pertumbuhan PDB nominal (14,5%) secara langsung?",
    "media": {
      "type": "table",
      "title": "Data PDB Nominal & PDB Deflator Tahun 2024–2025",
      "caption": "Tahun dasar indeks deflator = 100.",
      "headers": [
        "Tahun",
        "PDB Nominal (Rp T)",
        "PDB Deflator",
        "PDB Riil (Rp T)"
      ],
      "rows": [
        [
          "2024",
          "11.000",
          "110",
          "10.000"
        ],
        [
          "2025",
          "12.600",
          "120",
          "?"
        ]
      ]
    },
    "options": [
      "Pertumbuhan ekonomi riil sebesar 14,5%, karena seluruh kenaikan PDB nominal mencerminkan penambahan produksi barang fisik",
      "Pertumbuhan ekonomi riil sebesar 10,0%, dihitung dari selisih langsung angka deflator 120 dikurangi 110",
      "Pertumbuhan ekonomi riil sebesar 2,5%, karena deflator tahun 2025 lebih besar dari 100",
      "Pertumbuhan ekonomi riil negatif −4,1%, karena kenaikan inflasi melampaui pertumbuhan jumlah penduduk",
      "Pertumbuhan ekonomi riil sebesar 5,0%, karena lonjakan PDB nominal 14,5% sebagian besar berasal dari kenaikan harga (inflasi deflator 9,1%), bukan pertambahan volume output riil"
    ],
    "answerIndex": 4,
    "formulaHint": "PDB Riil = (PDB Nominal ÷ Deflator) × 100; Laju Pertumbuhan = [(PDB Riil t − PDB Riil t-1) ÷ PDB Riil t-1] × 100%.",
    "solution": [
      "PDB Riil 2024 = (11.000 ÷ 110) × 100 = Rp10.000 triliun.",
      "PDB Riil 2025 = (12.600 ÷ 120) × 100 = Rp10.500 triliun.",
      "Laju pertumbuhan ekonomi riil = [(10.500 − 10.000) ÷ 10.000] × 100% = 5,0%. PDB nominal menyesatkan karena tercampur kenaikan harga umum (inflasi)."
    ]
  },
  {
    "id": "k11-cur-92",
    "conceptKey": "g11:bab2:perbedaan-pertumbuhan-vs-pembangunan-ekonomi-kasus",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 2: Pertumbuhan vs Pembangunan Ekonomi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Suatu negara pengekspor minyak mentah mencatat lonjakan PDB riil 9% per tahun selama tiga tahun akibat booming harga minyak dunia. Namun struktur industrinya tidak berubah, angka melek huruf pedesaan stagnan, sanitasi buruk, dan angka pengangguran kaum muda tetap di atas 18%. Diagnosis makroekonomi yang paling tepat terhadap kondisi negara tersebut adalah...",
    "options": [
      "Terjadi pertumbuhan ekonomi kuantitatif yang tinggi tetapi belum disertai pembangunan ekonomi kualitatif karena tidak ada transformasi struktur produksi maupun perbaikan kualitas hidup dan pemerataan",
      "Negara tersebut sudah mencapai pembangunan ekonomi sempurna karena pertumbuhan PDB 9% merupakan satu-satunya syarat pembangunan",
      "Tidak terjadi pertumbuhan ekonomi sama sekali sebab sektor minyak mentah tidak dihitung dalam PDB",
      "Stagnasi pendidikan dan tingginya pengangguran membuktikan bahwa pertumbuhan ekonomi selalu berdampak negatif",
      "Pembangunan ekonomi hanya dapat diukur melalui lonjakan harga ekspor komoditas primer"
    ],
    "answerIndex": 0,
    "formulaHint": "Pertumbuhan = kenaikan output/PDB secara kuantitatif; Pembangunan = pertumbuhan + transformasi struktural + pemerataan + peningkatan IPM/kualitas hidup.",
    "solution": [
      "Kenaikan PDB riil 9% menunjukkan pertumbuhan ekonomi (aspek kuantitatif).",
      "Namun ketiadaan diversifikasi struktur ekonomi, stagnasi literasi/sanitasi, dan tingginya pengangguran muda menunjukkan pembangunan ekonomi (aspek kualitatif dan struktural) belum tercapai."
    ]
  },
  {
    "id": "k11-cur-93",
    "conceptKey": "g11:bab2:teori-rostow-lima-tahap-lepas-landas-takeoff",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Lima Tahap Pertumbuhan W.W. Rostow",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Negara S mengalami lonjakan rasio investasi produktif dari 4% menjadi 12% PDB, muncul beberapa sektor manufaktur unggulan (tekstil dan perakitan elektronik) yang tumbuh pesat menarik sektor pendukung, serta terbentuk kelembagaan perbankan dan regulasi modern yang mendorong ekspansi berkesinambungan. Menurut teori lima tahap W.W. Rostow pada alur berikut, Negara S sedang berada pada tahap...",
    "media": {
      "type": "diagram_flow",
      "title": "Lima Tahap Pertumbuhan Ekonomi Menurut W.W. Rostow",
      "caption": "Identifikasi tahap berdasarkan lonjakan investasi > 10% PDB dan industri pendorong utama.",
      "data": {
        "steps": [
          "Tradisional",
          "Prasyarat Lepas Landas",
          "Lepas Landas (Take-Off)",
          "Menuju Kedewasaan → Konsumsi Tinggi"
        ]
      }
    },
    "options": [
      "Tahap Stagnasi Sekuler, karena pertumbuhan industri elektronik menghentikan sektor pertanian",
      "Tahap Lepas Landas (Take-Off), ditandai investasi produktif menembus > 10% PDB, berkembangnya sektor industri utama, dan kerangka kelembagaan penopang pertumbuhan mandiri",
      "Tahap Masyarakat Tradisional, karena sektor manufaktur baru mulai menggeser ekonomi subsisten",
      "Tahap Konsumsi Massa Tinggi, karena seluruh penduduk sudah menikmati barang mewah berteknologi tinggi",
      "Tahap Prasyarat Lepas Landas, karena investasi produktif masih berada di bawah 5% PDB"
    ],
    "answerIndex": 1,
    "formulaHint": "Ciri khas Take-Off (Rostow): investasi produktif naik di atas 10% PDB, tumbuhnya 1+ sektor industri manufaktur utama, dan dukungan kelembagaan politik-sosial.",
    "solution": [
      "Rostow merumuskan tiga syarat utama tahap Take-Off (Lepas Landas): kenaikan laju investasi produktif dari ≤ 5% ke > 10% pendapatan nasional, tumbuhnya sektor manufaktur pemimpin (leading sectors), serta tersedianya kerangka institusional yang menopang ekspansi mandiri.",
      "Ketiga ciri tersebut tampak utuh pada kasus Negara S."
    ]
  },
  {
    "id": "k11-cur-94",
    "conceptKey": "g11:bab2:teori-pertumbuhan-harrod-domar-dan-icor",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Model Harrod-Domar & Efisiensi Investasi (ICOR)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam model pertumbuhan Harrod-Domar (g = s ÷ ICOR), suatu negara memiliki rasio tabungan/investasi terhadap PDB sebesar s = 30% dan Incremental Capital-Output Ratio (ICOR) sebesar 6,0 sehingga pertumbuhan ekonomi hanya mencapai 5%/tahun. Apabila pemerintah menargetkan pertumbuhan ekonomi naik ke 7,5%/tahun tanpa mampu menaikkan rasio tabungan (s tetap 30%), langkah strategis yang paling tepat dilakukan adalah...",
    "options": [
      "Menghentikan seluruh pembangunan infrastruktur pelabuhan dan jaringan listrik industri",
      "Mencetak uang baru untuk menaikkan inflasi hingga 7,5% per tahun",
      "Menurunkan ICOR dari 6,0 menjadi 4,0 melalui reformasi birokrasi perizinan, pemangkasan biaya logistik, dan peningkatan produktivitas SDM agar setiap rupiah investasi menghasilkan output lebih besar",
      "Menaikkan ICOR dari 6,0 menjadi 9,0 agar kebutuhan modal per satuan output menjadi lebih tinggi",
      "Menurunkan rasio tabungan domestik ke 20% supaya konsumsi jangka pendek melonjak"
    ],
    "answerIndex": 2,
    "formulaHint": "Harrod-Domar: g = s ÷ ICOR → ICOR target = s ÷ g = 30% ÷ 7,5% = 4,0. Semakin KECIL ICOR, semakin EFISIEN investasi!",
    "solution": [
      "Hitung ICOR yang dibutuhkan untuk g = 7,5% dengan s = 30%: ICOR = 30% ÷ 7,5% = 4,0.",
      "ICOR mengukur berapa unit tambahan modal yang dibutuhkan untuk menghasilkan 1 unit tambahan output; menurunkan ICOR dari 6,0 ke 4,0 berarti meningkatkan efisiensi investasi lewat penyederhanaan izin, logistik efisien, dan SDM produktif."
    ]
  },
  {
    "id": "k11-cur-95",
    "conceptKey": "g11:bab2:komponen-indeks-pembangunan-manusia-ipm-undp",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 2: Indeks Pembangunan Manusia / IPM)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Grafik batang berikut menunjukkan capaian tiga dimensi Indeks Pembangunan Manusia (IPM) Kabupaten X: Dimensi Kesehatan (Umur Harapan Hidup) 74,2 tahun, Dimensi Standar Hidup Layak (pengeluaran per kapita riil) meningkat pesat, tetapi Dimensi Pendidikan (Rata-rata Lama Sekolah) baru 7,1 tahun. Prioritas program APBD yang paling tepat untuk mendongkrak skor IPM Kabupaten X secara efektif adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Skor Indeks Tiga Dimensi IPM Kabupaten X (Skala 0–100)",
      "caption": "IPM mengukur umur panjang & sehat, pengetahuan, serta standar hidup layak.",
      "data": {
        "labels": [
          "Indeks Kesehatan",
          "Indeks Pendidikan",
          "Indeks Pengeluaran"
        ],
        "values": [
          83,
          61,
          78
        ],
        "unit": ""
      }
    },
    "options": [
      "Memfokuskan 100% belanja daerah pada subsidi barang impor tanpa menyentuh angka putus sekolah",
      "Meningkatkan tarif retribusi sekolah menengah agar pendapatan asli daerah melonjak cepat",
      "Menghapus program kesehatan ibu-anak karena skor kesehatan sudah mencapai angka 83",
      "Memperluas akses wajib belajar 12 tahun, beasiswa siswa miskin, sekolah kejuruan/paket kesetaraan, dan peningkatan kualitas guru untuk mengejar ketertinggalan dimensi pendidikan",
      "Membangun gedung perkantoran mewah pemerintah daerah agar rasio aset fisik daerah bertambah"
    ],
    "answerIndex": 3,
    "formulaHint": "IPM = rata-rata geometrik 3 dimensi (Kesehatan, Pendidikan, Standar Hidup Layak). Dimensi terendah (Pendidikan = 61) memberi hambatan terbesar pada skor IPM.",
    "solution": [
      "Karena IPM dihitung sebagai rata-rata geometrik tiga dimensi, ketertinggalan tajam pada satu dimensi (Pendidikan = 61) menarik turun keseluruhan indeks.",
      "Intervensi pada Rata-Rata Lama Sekolah dan Harapan Lama Sekolah (wajib belajar 12 tahun, beasiswa, kesetaraan) menjadi prioritas paling berdampak bagi lonjakan IPM."
    ]
  },
  {
    "id": "k11-cur-96",
    "conceptKey": "g11:bab2:teori-pertumbuhan-solow-total-factor-productivity",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Teori Pertumbuhan Neoklasik (Robert Solow)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Menurut teori pertumbuhan neoklasik Robert Solow, penambahan akumulasi modal fisik (mesin dan gedung) semata pada akhirnya akan mengalami penurunan hasil marjinal (diminishing returns to capital) hingga ekonomi berhenti tumbuh per kapita di titik steady state. Faktor penentu utama dalam model Solow yang memungkinkan pertumbuhan pendapatan per kapita tetap berlanjut dalam jangka panjang adalah...",
    "options": [
      "Penambahan jam kerja buruh harian tanpa perubahan keterampilan maupun peralatan kerja",
      "Peningkatan laju pertumbuhan jumlah penduduk yang jauh melampaui ketersediaan modal dan lahan",
      "Pembatasan ketat seluruh kegiatan riset ilmiah agar biaya operasional perusahaan tetap minimal",
      "Penetapan tingkat depresiasi modal sebesar 100% setiap tahun anggaran",
      "Kemajuan teknologi dan inovasi (Total Factor Productivity / TFP) yang terus menggeser fungsi produksi ke atas"
    ],
    "answerIndex": 4,
    "formulaHint": "Model Solow: Y = A·F(K, L). Akumulasi K menghadapi diminishing returns; pertumbuhan jangka panjang berkelanjutan digerakkan oleh kemajuan teknologi (A / TFP).",
    "solution": [
      "Dalam model Solow, tanpa kemajuan teknologi, akumulasi modal per pekerja akhirnya berhenti di kondisi tunak (steady state) ketika investasi baru hanya cukup mengganti penyusutan modal.",
      "Hanya kemajuan teknologi/inovasi (TFP) yang mampu meningkatkan output per pekerja secara berkelanjutan dalam jangka panjang."
    ]
  },
  {
    "id": "k11-cur-97",
    "conceptKey": "g11:bab2:bonus-demografi-peluang-vs-risiko-pengangguran",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kebijakan Memetik Bonus Demografi Indonesia",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Indonesia memasuki jendela bonus demografi di mana sekitar 69% penduduk berada pada usia produktif (15–64 tahun) sehingga rasio ketergantungan (dependency ratio) berada di titik terendah. Kondisi penentu utama agar bonus demografi benar-benar bertransformasi menjadi akselerasi pembangunan ekonomi dan bukan berubah menjadi beban sosial adalah...",
    "options": [
      "Tersedianya pendidikan vokasi dan kesehatan berkualitas tinggi serta penciptaan lapangan kerja formal produktif yang mampu menyerap seluruh angkatan kerja muda dengan upah layak",
      "Tingginya jumlah penduduk usia produktif secara otomatis menjamin pertumbuhan ekonomi di atas 8% meski mayoritas berpendidikan rendah dan menganggur",
      "Penutupan seluruh investasi padat karya agar seluruh angkatan kerja muda menunda masuk pasar kerja",
      "Meningkatkan rasio ketergantungan penduduk nonproduktif agar konsumsi rumah tangga bertambah",
      "Menghentikan program pelatihan keterampilan digital karena usia muda sudah cukup sebagai keunggulan ekonomi"
    ],
    "answerIndex": 0,
    "formulaHint": "Bonus demografi hanya menjadi dividen ekonomi bila 69% penduduk usia produktif sehat, terdidik/terampil (human capital), dan terserap di pekerjaan produktif.",
    "solution": [
      "Rasio ketergantungan rendah hanya menciptakan potensi tabungan dan produktivitas tinggi apabila penduduk usia kerja benar-benar bekerja secara produktif.",
      "Tanpa kualitas pendidikan, kesehatan, dan penciptaan lapangan kerja memadai, melimpahnya usia produktif justru memicu lonjakan pengangguran muda (demographic disaster)."
    ]
  },
  {
    "id": "k11-cur-98",
    "conceptKey": "g11:bab2:middle-income-trap-dan-strategi-hilirisasi-industri",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Strategi Keluar dari Middle Income Trap (Jebakan Pendapatan Menengah)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Sebuah negara berpendapatan menengah mengalami perlambatan pertumbuhan karena upah buruhnya mulai kalah murah dibanding negara berpendapatan rendah, namun produktivitas dan penguasaan teknologinya belum mampu bersaing dengan negara maju (Middle Income Trap). Paket kebijakan pembangunan struktural paling tepat untuk menembus status negara berpendapatan tinggi adalah...",
    "options": [
      "Menghapus standar mutu industri manufaktur agar pabrik lama tetap bertahan tanpa berinovasi",
      "Mendorong hilirisasi industri bernilai tambah tinggi, memperbesar anggaran riset dan pengembangan (R&D), memperkokoh kepastian hukum, serta meningkatkan kualitas pendidikan sains-vokasi",
      "Menekan upah buruh kembali serendah mungkin sambil mengekspor 100% bahan mentah tanpa pengolahan",
      "Menutup seluruh perdagangan internasional dan memutus transfer teknologi dari mitra global",
      "Mengandalkan utang konsumtif jangka pendek untuk membiayai impor barang konsumsi mewah"
    ],
    "answerIndex": 1,
    "formulaHint": "Keluar dari Middle Income Trap menuntut pergeseran dari pertumbuhan berbasis upah murah & komoditas mentah menuju pertumbuhan berbasis inovasi, nilai tambah industri, dan SDM unggul.",
    "solution": [
      "Negara terjebak di pendapatan menengah ketika kehilangan keunggulan biaya buruh murah tetapi belum punya keunggulan inovasi/teknologi.",
      "Hilirisasi bernilai tambah, belanja R&D, penguatan institusi/hukum, dan peningkatan mutu SDM menggeser ekonomi ke rantai nilai global berproduktivitas tinggi."
    ]
  },
  {
    "id": "k11-cur-99",
    "conceptKey": "g11:bab2:teori-pertumbuhan-klasik-adam-smith-vs-malthus",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 2: Teori Pertumbuhan Klasik)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perbandingan gagasan pertumbuhan ekonomi aliran Klasik antara Adam Smith dan Thomas Robert Malthus menunjukkan perbedaan penekanan penting terhadap peran pertambahan penduduk. Analisis yang paling akurat membedakan keduanya adalah...",
    "options": [
      "Malthus menekankan inovasi wirausahawan sebagai motor utama pertumbuhan, sedangkan Adam Smith menekankan lima tahap lepas landas",
      "Keduanya mengabaikan peran jumlah penduduk dalam menentukan tingkat kesejahteraan masyarakat",
      "Adam Smith memandang pertambahan penduduk memperluas pasar dan mendorong spesialisasi pembagian kerja (division of labor), sedangkan Malthus memperingatkan penduduk tumbuh menurut deret ukur melampaui pangan (deret hitung) sehingga berisiko menekan kesejahteraan ke batas subsisten",
      "Adam Smith melarang pembagian kerja karena mengurangi kreativitas, sedangkan Malthus meyakini pangan selalu tumbuh lebih cepat daripada penduduk",
      "Keduanya sepakat bahwa pertumbuhan ekonomi hanya dapat dipimpin oleh perencanaan pusat negara komando"
    ],
    "answerIndex": 2,
    "formulaHint": "Adam Smith: spesialisasi & perluasan pasar (invisible hand); Malthus: penduduk deret ukur vs pangan deret hitung (jebakan subsisten bila tanpa kendali/teknologi).",
    "solution": [
      "Adam Smith melihat penduduk yang bertambah memperluas skala pasar sehingga memungkinkan spesialisasi kerja dan akumulasi modal yang menaikkan output.",
      "Thomas Malthus bersikap pesimistis: pertambahan penduduk yang eksponensial (deret ukur) melampaui pertumbuhan pangan (deret hitung) jika tidak dikendalikan."
    ]
  },
  {
    "id": "k11-cur-100",
    "conceptKey": "g11:bab2:pembangunan-berkelanjutan-sdgs-ekonomi-hijau",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 2: Pembangunan Berkelanjutan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sebuah provinsi tambang dihadapkan pada pilihan membuka konsesi tambang terbuka tanpa kewajiban reklamasi demi mendongkrak PDRB 2 tahun ke depan sebesar 11%, atau menerapkan standar ekonomi hijau (wajib reklamasi, pembangkit energi terbarukan, dan pengembangan ekowisata) dengan proyeksi pertumbuhan 6,5%/tahun secara konsisten selama 25 tahun. Mengapa opsi kedua selaras dengan prinsip Pembangunan Berkelanjutan (Sustainable Development)?",
    "options": [
      "Karena menunda pertumbuhan jangka pendek selalu lebih buruk daripada mengeksploitasi seluruh sumber daya alam secepat mungkin",
      "Karena reklamasi tambang dan energi terbarukan tidak memberikan kontribusi apa pun terhadap PDRB maupun lapangan kerja",
      "Karena standar ekonomi hijau hanya berlaku di negara maju yang tidak memiliki sumber daya mineral",
      "Karena menyeimbangkan pilar ekonomi, sosial, dan lingkungan sehingga pemenuhan kebutuhan generasi sekarang tidak mengorbankan kemampuan serta daya dukung sumber daya bagi generasi mendatang",
      "Karena pembangunan berkelanjutan mewajibkan pertumbuhan ekonomi suatu daerah tetap di angka 0% setiap tahun"
    ],
    "answerIndex": 3,
    "formulaHint": "Pembangunan berkelanjutan (Triple Bottom Line): menyeimbangkan pertumbuhan ekonomi, inklusi sosial, dan kelestarian ekosistem lintas generasi.",
    "solution": [
      "Eksploitasi tambang tanpa reklamasi menciptakan pertumbuhan sesaat (boom-bust) tetapi mewariskan kerusakan ekosistem, banjir, dan biaya pemulihan masif bagi generasi berikutnya.",
      "Pembangunan hijau menjaga kelestarian daya dukung alam sambil menciptakan sumber pertumbuhan terdiversifikasi dan stabil jangka panjang."
    ],
    "media": {
      "type": "table",
      "title": "Perbandingan Dua Skenario Pembangunan Ekonomi Provinsi Tambang",
      "caption": "Bandingkan pertumbuhan jangka pendek terhadap keberlanjutan ekonomi-ekologis jangka panjang.",
      "headers": [
        "Indikator Skenario",
        "Opsi 1: Tambang Terbuka",
        "Opsi 2: Ekonomi Hijau"
      ],
      "rows": [
        [
          "Proyeksi Pertumbuhan PDRB",
          "11%/tahun",
          "6,5%/tahun"
        ],
        [
          "Horizon Keberlanjutan",
          "2 tahun (jangka pendek)",
          "25 tahun (konsisten)"
        ],
        [
          "Kewajiban Reklamasi",
          "Tanpa reklamasi",
          "Wajib reklamasi penuh"
        ],
        [
          "Diversifikasi Sektor",
          "Ekstraktif tunggal",
          "Energi terbarukan & ekowisata"
        ]
      ]
    }
  },
  {
    "id": "k11-cur-101",
    "conceptKey": "g11:bab2:perbandingan-teori-schumpeter-vs-historis-friedrich-list",
    "grade": 11,
    "chapter": "Bab 2: Pertumbuhan & Pembangunan Ekonomi",
    "subchapter_code": "11.01.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Komparasi Teori Pertumbuhan Ekonomi (Schumpeter vs Historis)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah negara kepulauan berkembang pesat karena gelombang wirausahawan digital menciptakan platform rantai dingin perikanan, metode pembayaran QRIS, dan model logistik baru yang menyingkirkan sistem lama yang tidak efisien (creative destruction). Teori pertumbuhan ekonomi yang paling tepat menjelaskan mekanisme penggerak pertumbuhan pada fenomena tersebut adalah...",
    "options": [
      "Teori Karl Bucher, yang membagi pertumbuhan semata berdasarkan jarak pertukaran rumah tangga tertutup hingga dunia",
      "Teori David Ricardo, yang memprediksi ekonomi pasti berhenti karena luas lahan pertanian bersifat tetap",
      "Teori Werner Sombart, yang hanya mengelompokkan tahap kapitalisme berdasarkan kekuasaan feodal kerajaan",
      "Teori Bruno Hildebrand, yang melihat pertumbuhan hanya dari peralihan barter ke uang tunai dan kredit",
      "Teori Joseph Schumpeter, yang menempatkan peran wirausahawan (entrepreneur) dan inovasi teknologi/kombinasi baru sebagai motor utama pertumbuhan ekonomi dinamis"
    ],
    "answerIndex": 4,
    "formulaHint": "Schumpeter: inovasi wirausaha (produk baru, metode produksi baru, pasar baru, sumber bahan baru, organisasi baru) + creative destruction.",
    "solution": [
      "Schumpeter menekankan bahwa pertumbuhan ekonomi tidak berlangsung mulus otomatis, melainkan digerakkan oleh inovasi wirausahawan yang merombak cara lama (creative destruction) didukung pembiayaan perbankan.",
      "Teori Bucher, Sombart, dan Hildebrand merupakan aliran Historis yang memetakan tahapan sejarah masyarakat, bukan mekanisme inovasi wirausaha."
    ]
  },
  {
    "id": "k11-cur-102",
    "conceptKey": "g11:bab3:hitung-tpak-tpt-dan-rasio-ketergantungan-bps",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Penghitungan TPAK dan TPT (Standar Sakernas BPS)",
    "source_url": "https://www.bps.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Survei Angkatan Kerja Nasional (Sakernas) di suatu provinsi mencatat data ketenagakerjaan (dalam juta jiwa) pada tabel berikut. Berapakah Tingkat Partisipasi Angkatan Kerja (TPAK) dan Tingkat Pengangguran Terbuka (TPT) provinsi tersebut secara berturut-turut?",
    "media": {
      "type": "table",
      "title": "Struktur Penduduk Usia Kerja Provinsi X (Juta Jiwa)",
      "caption": "Angkatan Kerja = Penduduk Bekerja + Pengangguran Terbuka.",
      "headers": [
        "Kategori Penduduk Usia Kerja (≥ 15 Tahun)",
        "Jumlah (Juta Jiwa)"
      ],
      "rows": [
        [
          "Penduduk Bekerja",
          "14,10"
        ],
        [
          "Pengangguran Terbuka",
          "0,90"
        ],
        [
          "Bukan Angkatan Kerja (Sekolah, Mengurus RT, Lainnya)",
          "5,00"
        ]
      ]
    },
    "options": [
      "TPAK = 75,0% dan TPT = 6,0%",
      "TPAK = 70,5% dan TPT = 4,5%",
      "TPAK = 75,0% dan TPT = 4,5%",
      "TPAK = 80,0% dan TPT = 6,4%",
      "TPAK = 67,5% dan TPT = 6,0%"
    ],
    "answerIndex": 0,
    "formulaHint": "Angkatan Kerja (AK) = Bekerja + Menganggur; Penduduk Usia Kerja (PUK) = AK + Bukan AK; TPAK = (AK ÷ PUK) × 100%; TPT = (Menganggur ÷ AK) × 100%.",
    "solution": [
      "Hitung Angkatan Kerja (AK) = 14,10 + 0,90 = 15,00 juta jiwa.",
      "Hitung Penduduk Usia Kerja (PUK) = 15,00 + 5,00 = 20,00 juta jiwa.",
      "TPAK = (15,00 ÷ 20,00) × 100% = 75,0%; TPT = (0,90 ÷ 15,00) × 100% = 6,0%."
    ]
  },
  {
    "id": "k11-cur-103",
    "conceptKey": "g11:bab3:diagnosis-pengangguran-struktural-siklikal-friksional",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 3: Klasifikasi Jenis Pengangguran)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tiga profil pencari kerja berikut: (1) Andi baru resign dari perusahaan lama dan sedang mengikuti tahap wawancara di dua perusahaan teknologi yang lebih cocok dengan minatnya, (2) Pak Sutarno diberhentikan pabrik tekstil karena resesi global membuat pesanan ekspor anjlok 50%, dan (3) Bu Wati kehilangan pekerjaan sebagai operator mesin ketik manual karena seluruh kantor beralih ke otomasi komputer dan ia belum menguasai keterampilan digital. Jenis pengangguran dan solusi tepat bagi masing-masing adalah...",
    "options": [
      "(1) Friksional, (2) Struktural, dan (3) Siklikal yang seluruhnya diatasi dengan melarang penggunaan komputer",
      "(1) Friksional (butuh portal informasi lowongan cepat), (2) Siklikal/Konjungtur (butuh stimulus fiskal/moneter pemulihan permintaan), dan (3) Struktural (butuh pelatihan ulang/reskilling digital)",
      "(1) Struktural, (2) Musiman, dan (3) Friksional sehingga ketiganya cukup diselesaikan dengan menaikkan suku bunga BI",
      "(1) Siklikal, (2) Friksional, dan (3) Teknologi tanpa memerlukan pelatihan ulang tenaga kerja",
      "(1) Tersembunyi, (2) Struktural, dan (3) Musiman yang akan hilang otomatis saat musim panen tiba"
    ],
    "answerIndex": 1,
    "formulaHint": "Friksional = jeda pindah kerja sementara; Siklikal = lesunya siklus bisnis/resesi; Struktural = ketidaksesuaian keterampilan (skill mismatch) akibat perubahan struktur/teknologi.",
    "solution": [
      "Andi sedang dalam masa transisi mencari pekerjaan lebih cocok → Pengangguran Friksional (solusi: efisiensi bursa kerja/informasi lowongan).",
      "Pak Sutarno terkena dampak resesi/penurunan permintaan agregat → Pengangguran Siklikal (solusi: kebijakan ekspansif mendorong ekonomi).",
      "Bu Wati mengalami ketidaksesuaian keahlian akibat perubahan teknologi → Pengangguran Struktural (solusi: reskilling/pelatihan vokasi)."
    ]
  },
  {
    "id": "k11-cur-104",
    "conceptKey": "g11:bab3:paradoks-tpt-turun-akibat-discouraged-workers",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Discouraged Workers & Bias Statistik TPT",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Selama resesi berkepanjangan, jumlah penduduk bekerja di Kota A tidak bertambah (tetap 900 ribu orang), tetapi 40 ribu penganggur putus asa berhenti melamar kerja dan keluar dari pasar kerja (discouraged workers) sehingga jumlah pengangguran tercatat turun dari 100 ribu menjadi 60 ribu. Evaluasi analitis terhadap penurunan angka TPT dari 10,0% menjadi 6,25% tersebut adalah...",
    "options": [
      "Pekerja yang berhenti mencari kerja tetap dihitung sebagai pengangguran terbuka selamanya dalam standar ILO dan BPS",
      "Jumlah penduduk bekerja sebenarnya meningkat 40 ribu orang secara otomatis mengikuti turunnya TPT",
      "Penurunan TPT tersebut bersifat semu karena bukan dipicu penciptaan lapangan kerja baru, melainkan menyusutnya Angkatan Kerja (dari 1 juta menjadi 960 ribu) akibat pekerja putus asa berpindah ke kategori Bukan Angkatan Kerja",
      "Penurunan TPT dari 10,0% ke 6,25% membuktikan pasar tenaga kerja Kota A telah pulih sepenuhnya dari resesi",
      "TPAK Kota A ikut melonjak tajam ketika 40 ribu penganggur berhenti mencari pekerjaan"
    ],
    "answerIndex": 2,
    "formulaHint": "Awal: TPT = 100/1.000 = 10%. Setelah 40 rb jadi discouraged workers (keluar dari AK): TPT = 60/960 = 6,25%, namun TPAK ikut turun dan tidak ada 1 pun lapangan kerja baru!",
    "solution": [
      "Ketika 40 ribu pencari kerja menyerah mencari pekerjaan, mereka keluar dari Angkatan Kerja (AK menyusut dari 1.000 rb ke 960 rb) dan masuk Bukan Angkatan Kerja.",
      "Akibatnya TPT tampak turun (60 ÷ 960 = 6,25%), padahal jumlah orang bekerja tetap 900 ribu dan TPAK turun; itulah sebabnya ekonom selalu membaca TPT bersamaan dengan TPAK."
    ]
  },
  {
    "id": "k11-cur-105",
    "conceptKey": "g11:bab3:dampak-upah-minimum-di-atas-keseimbangan-pasar-kerja",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Kurva Upah Minimum (Labor Market Floor)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar tenaga kerja kompetitif sektor ritel, upah keseimbangan berada di Rp3.200.000/bulan. Apabila pemerintah menetapkan Upah Minimum (floor price tenaga kerja) di Rp4.200.000/bulan tanpa disertai peningkatan produktivitas pekerja, dampak jangka pendek yang ditunjukkan kurva pasar tenaga kerja berikut adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Dampak Penetapan Upah Minimum di Atas Keseimbangan Pasar Kerja",
      "caption": "Sumbu X: Jumlah Tenaga Kerja (L); Sumbu Y: Tingkat Upah (W).",
      "data": {
        "xLabel": "Tenaga Kerja (L)",
        "yLabel": "Upah (Rp)",
        "shift": "floor",
        "eq1Label": "E (We = 3,2 jt)",
        "policyLabel": "UMP Rp4,2 jt"
      }
    },
    "options": [
      "Terjadi kekurangan tenaga kerja parah (excess demand) di sektor ritel karena pelamar menolak upah Rp4,2 juta",
      "Penetapan UMP di atas keseimbangan tidak berpengaruh apa pun terhadap keputusan perekrutan perusahaan padat karya",
      "Produktivitas pekerja otomatis berlipat ganda pada hari yang sama tanpa memerlukan pelatihan maupun teknologi",
      "Pekerja yang tetap terserap menikmati kenaikan pendapatan, namun timbul kelebihan penawaran tenaga kerja (pengangguran struktural/formal) karena jumlah pelamar naik sementara perusahaan mengurangi perekrutan dan berpotensi memperbesar sektor informal",
      "Seluruh pencari kerja otomatis terserap 100% di sektor formal karena upah lebih tinggi mendorong perusahaan membuka lebih banyak lowongan"
    ],
    "answerIndex": 3,
    "formulaHint": "Upah minimum di atas We bertindak seperti floor price: Ls (penawaran pelamar) > Ld (permintaan perusahaan) → surplus tenaga kerja (pengangguran), sehingga kenaikan UMP idealnya selaras inflasi & pertumbuhan produktivitas.",
    "solution": [
      "Pada upah Rp4,2 juta (> We Rp3,2 juta), jumlah pencari kerja yang bersedia bekerja (Ls) meningkat, tetapi perusahaan padat karya menekan permintaan tenaga kerja (Ld) atau beralih ke otomasi.",
      "Kesenjangan Ls − Ld memunculkan pengangguran atau pergeseran pekerja ke sektor informal, kecuali diimbangi kenaikan produktivitas SDM."
    ]
  },
  {
    "id": "k11-cur-106",
    "conceptKey": "g11:bab3:setengah-menganggur-vs-pengangguran-terselubung",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 3: Pengangguran Menurut Lama Kerja)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bandingkan dua kondisi ketenagakerjaan di pedesaan berikut: (Kasus 1) Pak Tono bekerja sebagai buruh angkut hanya 18 jam per minggu dan aktif mencari tambahan pekerjaan agar mencapai 40 jam kerja, sedangkan (Kasus 2) sebidang sawah kecil seluas 0,4 hektare yang idealnya cukup dikerjakan 2 orang justru digarap bersama oleh 5 anggota keluarga sehingga kontribusi tambahan (marginal product) 3 orang terakhir hampir nol. Pengelompokan yang tepat bagi kedua kasus tersebut adalah...",
    "options": [
      "Kasus 1 adalah Pengangguran Terbuka Penuh dan Kasus 2 adalah Pengangguran Friksional",
      "Kasus 1 adalah Pengangguran Terselubung dan Kasus 2 adalah Pengangguran Siklikal",
      "Kedua kasus dikategorikan sebagai Bukan Angkatan Kerja karena bukan pegawai kantoran bergaji tetap",
      "Kasus 2 menunjukkan produktivitas tenaga kerja maksimum karena seluruh anggota keluarga hadir di sawah",
      "Kasus 1 adalah Setengah Menganggur (Underemployment, jam kerja < 35 jam/minggu dan masih mencari kerja tambahan) dan Kasus 2 adalah Pengangguran Terselubung (Disguised Unemployment)"
    ],
    "answerIndex": 4,
    "formulaHint": "Setengah Menganggur (BPS): bekerja < 35 jam/minggu & masih mencari/bersedia menerima pekerjaan tambahan. Pengangguran Terselubung: tenaga kerja berlebih di satu unit kerja sehingga MP ≈ 0.",
    "solution": [
      "Pak Tono bekerja 18 jam/minggu (< 35 jam standar BPS) dan mencari tambahan jam kerja → Setengah Menganggur (Underemployment).",
      "Lima orang menggarap lahan yang hanya butuh 2 orang membuat 3 pekerja memiliki produktivitas marjinal mendekati nol (kalau ditarik keluar, hasil panen tidak turun) → Pengangguran Terselubung."
    ]
  },
  {
    "id": "k11-cur-107",
    "conceptKey": "g11:bab3:perbandingan-sistem-upah-waktu-satuan-borongan-bonus",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Pemilihan Sistem Upah pada Berbagai Jenis Pekerjaan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Manajemen sebuah perusahaan logistik dan manufaktur merancang skema pengupahan untuk tiga posisi berbeda: (P1) Satpam penjaga gudang 24 jam, (P2) Penjahit masker medis yang outputnya terstandar dan mudah dihitung per dus, serta (P3) Tim insinyur riset produk baru berkinerja jangka panjang. Kombinasi sistem upah yang paling tepat memotivasi produktivitas tanpa mengorbankan mutu untuk P1, P2, dan P3 adalah...",
    "options": [
      "P1 = Upah menurut waktu (bulanan/shift), P2 = Upah menurut satuan hasil disertai inspeksi mutu ketat, dan P3 = Upah tetap pokok plus sistem bonus/bagi hasil kinerja inovasi",
      "Ketiga posisi seluruhnya memakai sistem upah satuan hasil tanpa gaji pokok agar biaya tetap perusahaan nol",
      "P1 = Upah borongan proyek, P2 = Upah sukarela tanpa standar, dan P3 = Upah harian lepas",
      "P1 = Upah satuan jumlah tamu masuk, P2 = Upah menurut waktu tanpa target, dan P3 = Upah borongan harian",
      "Ketiga posisi cukup dibayar menggunakan sistem upah mitra usaha 100% saham tanpa uang tunai bulanan"
    ],
    "answerIndex": 0,
    "formulaHint": "Upah waktu cocok untuk pekerjaan yang sulit diukur per unit (keamanan); upah satuan cocok untuk output terstandar (wajib QC); gaji pokok + bonus cocok untuk peran inovasi.",
    "solution": [
      "Pekerjaan penjaga keamanan (P1) dinilai dari kehadiran dan kesiapsiagaan shift → tepat memakai upah menurut waktu.",
      "Penjahit produk terstandar (P2) dapat dipacu dengan upah per satuan hasil asalkan disertai quality control agar tidak asal cepat.",
      "Insinyur riset (P3) memerlukan rasa aman gaji pokok plus bonus/profit sharing berbasis keberhasilan inovasi."
    ]
  },
  {
    "id": "k11-cur-108",
    "conceptKey": "g11:bab3:upah-nominal-vs-upah-riil-saat-inflasi-tinggi",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perbandingan Kenaikan Upah Nominal vs Upah Riil",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada tahun 2024 upah nominal bulanan karyawan pabrik Rp4.000.000 saat Indeks Harga Konsumen (IHK) berada di angka 100. Tahun 2025 upah nominal naik 8% menjadi Rp4.320.000, namun inflasi sepanjang tahun mendorong IHK naik ke angka 112. Analisis perubahan daya beli (upah riil) karyawan tersebut adalah...",
    "options": [
      "Upah riil karyawan naik sebesar 4% karena selisih antara inflasi 12% dan kenaikan upah 8% bernilai positif",
      "Upah riil karyawan justru turun sekitar 3,57% (menjadi Rp3.857.143 pada harga konstan 2024) karena laju inflasi 12% melampaui kenaikan upah nominal 8%",
      "Upah riil karyawan naik sebesar 8% karena gaji yang tertulis di slip gaji bertambah Rp320.000",
      "Upah riil karyawan naik sebesar 20% karena kenaikan upah nominal dan kenaikan IHK saling menjumlahkan",
      "Upah riil karyawan tidak berubah karena sama-sama mengalami kenaikan di atas nol persen"
    ],
    "answerIndex": 1,
    "formulaHint": "Upah Riil = (Upah Nominal ÷ IHK) × 100. Jika %ΔUpah Nominal < %Inflasi → Upah Riil turun.",
    "solution": [
      "Upah riil 2024 = (Rp4.000.000 ÷ 100) × 100 = Rp4.000.000.",
      "Upah riil 2025 = (Rp4.320.000 ÷ 112) × 100 ≈ Rp3.857.143.",
      "Perubahan upah riil = (3.857.143 − 4.000.000) ÷ 4.000.000 × 100% ≈ −3,57% (daya beli menurun karena inflasi 12% > kenaikan gaji 8%)."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Kenaikan Upah Nominal vs Laju Inflasi IHK (%)",
      "caption": "Upah nominal naik Rp4.000.000 → Rp4.320.000 (+8%), sementara IHK naik 100 → 112 (+12%).",
      "data": {
        "labels": [
          "Upah Nominal",
          "Inflasi IHK"
        ],
        "values": [
          8,
          12
        ],
        "unit": "%"
      }
    }
  },
  {
    "id": "k11-cur-109",
    "conceptKey": "g11:bab3:link-and-match-smk-industri-mengatasi-pengangguran-terdidik",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 3: Upaya Peningkatan Kualitas Tenaga Kerja)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Grafik batang berikut menunjukkan TPT menurut jenjang pendidikan tertinggi di suatu daerah di mana lulusan SMK dan Diploma/Sarjana justru mencatat TPT lebih tinggi daripada lulusan SD/SMP. Analisis akar penyebab fenomena pengangguran terdidik tersebut dan solusi prioritasnya adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Tingkat Pengangguran Terbuka (%) Menurut Jenjang Pendidikan",
      "caption": "Fenomena mismatch antara kurikulum pendidikan dan kebutuhan industri modern.",
      "data": {
        "labels": [
          "SD ke Bawah",
          "SMP",
          "SMA Umum",
          "SMK",
          "Diploma/S1"
        ],
        "values": [
          2.8,
          4.7,
          7.2,
          8.9,
          5.6
        ],
        "unit": "%"
      }
    },
    "options": [
      "Solusi paling cepat adalah melarang perusahaan swasta mensyaratkan keahlian khusus saat merekrut lulusan baru",
      "Tingginya TPT lulusan SMK disebabkan 100% oleh pengangguran musiman saat musim hujan",
      "Terjadi ketidaksesuaian kompetensi (skill mismatch) antara kurikulum sekolah/kampus dengan kebutuhan industri serta ekspektasi kerja formal; solusinya penyelarasan kurikulum link-and-match, pemagangan industri, dan sertifikasi kompetensi BNSP",
      "Pendidikan tinggi terbukti tidak berguna sehingga pemerintah sebaiknya membatasi warga bersekolah hanya sampai jenjang SD",
      "Lulusan SD lebih terampil mengoperasikan perangkat otomasi pabrik dibanding lulusan SMK dan Sarjana"
    ],
    "answerIndex": 2,
    "formulaHint": "Lulusan SD umumnya segera menerima pekerjaan informal apa saja (sehingga TPT rendah tapi rentan upah rendah), sementara lulusan SMK/S1 menghadapi skill mismatch & antre kerja formal.",
    "solution": [
      "Tingginya TPT pada lulusan SMK (8,9%) dan SMA/S1 umumnya dipicu ketidaksesuaian kurikulum terhadap teknologi industri aktual (skill mismatch) serta selektivitas memilih pekerjaan formal.",
      "Solusi struktural mencakup link-and-match kurikulum bersama industri, pemagangan terstruktur, sertifikasi kompetensi, dan inkubasi kewirausahaan."
    ]
  },
  {
    "id": "k11-cur-110",
    "conceptKey": "g11:bab3:hukum-okun-hubungan-pertumbuhan-dan-pengangguran",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Elastisitas Kesempatan Kerja & Pertumbuhan Ekonomi",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Suatu negara mencatat pertumbuhan ekonomi 5,5% pada tahun 2025, namun penyerapan tenaga kerja baru turun dari 350 ribu per 1% pertumbuhan (tahun 2015) menjadi hanya 160 ribu per 1% pertumbuhan (tahun 2025). Perubahan struktur ekonomi yang paling menjelaskan fenomena \"jobless growth\" (penurunan elastisitas penyerapan tenaga kerja) tersebut adalah...",
    "options": [
      "Seluruh perusahaan swasta mengganti mesin pabrik mereka kembali dengan peralatan manual berbiaya rendah",
      "Terjadi penurunan tajam tingkat produktivitas per pekerja di seluruh sektor teknologi dan manufaktur",
      "Angka elastisitas penyerapan tenaga kerja yang menurun selalu menandakan terjadinya deflasi parah",
      "Sumber pertumbuhan ekonomi bergeser ke sektor padat modal (pertambangan otomatis, jasa keuangan digital, dan manufaktur robotik) sementara pertumbuhan industri manufaktur padat karya melambat",
      "Jumlah angkatan kerja nasional meningkat terlalu cepat sehingga pertumbuhan PDB menjadi negatif"
    ],
    "answerIndex": 3,
    "formulaHint": "Elastisitas kesempatan kerja turun ketika pertumbuhan didominasi sektor capital-intensive (padat modal) dan otomasi dibanding labor-intensive (padat karya).",
    "solution": [
      "Sektor padat modal (tambang mekanis, industri berbasis otomasi, layanan digital) menghasilkan nilai tambah PDB tinggi dengan kebutuhan pekerja relatif sedikit.",
      "Agar pertumbuhan inklusif menyerap angkatan kerja baru, diperlukan penguatan sektor padat karya berdaya saing, pariwisata, dan UMKM naik kelas."
    ]
  },
  {
    "id": "k11-cur-111",
    "conceptKey": "g11:bab3:pekerja-formal-vs-informal-perlindungan-jamsostek",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Kerentanan Pekerja Sektor Informal & Gig Economy",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Sekitar 57% tenaga kerja di suatu negara bekerja di sektor informal (pedagang kaki lima, buruh harian lepas, dan mitra pengemudi gig economy) tanpa kontrak kerja tetap maupun jaminan sosial ketenagakerjaan. Dampak makroekonomi jangka panjang dari dominasi sektor informal tersebut serta langkah kebijakan paling konstruktif adalah...",
    "options": [
      "Dominasi sektor informal membuat penerimaan PPh Pasal 21 negara melonjak drastis tanpa perlu administrasi",
      "Solusi terbaik adalah melarang seluruh pekerjaan mandiri dan mitra aplikasi daring secara mendadak",
      "Pekerja informal tidak pernah berkontribusi terhadap pemenuhan kebutuhan barang dan jasa rumah tangga",
      "Jaminan sosial ketenagakerjaan hanya boleh diberikan kepada pegawai negeri dan pejabat tinggi negara",
      "Menimbulkan kerentanan kemiskinan saat sakit/hari tua dan rendahnya basis penerimaan pajak; solusinya perluasan kepesertaan BPJS Ketenagakerjaan BPU berbiaya terjangkau, kemudahan formalisasi UMKM (NIB/OSS), dan akses kredit produktif"
    ],
    "answerIndex": 4,
    "formulaHint": "Pekerja informal rentan terhadap guncangan pendapatan & minim proteksi sosial; transformasi bertahap dilakukan via perlindungan BPU, kemudahan legalitas NIB, dan peningkatan produktivitas.",
    "solution": [
      "Tanpa jaminan kecelakaan kerja, kematian, dan hari tua, guncangan kesehatan mudah menjatuhkan rumah tangga pekerja informal ke jurang kemiskinan, sementara produktivitas dan basis pajak tetap rendah.",
      "Kebijakan afirmatif seperti BPJS Ketenagakerjaan Bukan Penerima Upah (BPU), penyederhanaan izin NIB, dan akses modal mendorong formalisasi bertahap."
    ]
  },
  {
    "id": "k11-cur-112",
    "conceptKey": "g11:bab3:hubungan-kurva-phillips-jangka-pendek-inflasi-pengangguran",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Trade-Off Kurva Phillips Jangka Pendek",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam analisis makroekonomi jangka pendek (Kurva Phillips), ketika pemerintah dan bank sentral mendorong permintaan agregat secara ekspansif untuk menekan tingkat pengangguran dari 7% turun menuju 4,5%, efek samping yang umumnya muncul pada pasar tenaga kerja dan harga umum adalah...",
    "options": [
      "Persaingan perusahaan merekrut tenaga kerja makin ketat sehingga upah nominal naik dan mendorong kenaikan inflasi (trade-off jangka pendek antara inflasi dan pengangguran)",
      "Tingkat inflasi otomatis turun ke angka negatif (deflasi) karena semakin banyak orang memiliki penghasilan",
      "Upah pekerja terus merosot tajam karena pasokan pengangguran sudah hampir habis",
      "Permintaan agregat akan jatuh di bawah kapasitas produksi nasional akibat naiknya kesempatan kerja",
      "Pengangguran dan inflasi selalu pasti bergerak ke nol persen bersamaan tanpa trade-off apa pun"
    ],
    "answerIndex": 0,
    "formulaHint": "Kurva Phillips jangka pendek berslope negatif: dorongan AD menurunkan pengangguran tetapi memicu tekanan upah dan inflasi.",
    "solution": [
      "Saat ekspansi permintaan agregat menurunkan pengangguran, pasar tenaga kerja mengetat sehingga pekerja memiliki daya tawar lebih kuat untuk menuntut kenaikan upah.",
      "Kenaikan biaya upah dan tingginya belanja konsumen diteruskan ke harga barang (inflasi naik), mencerminkan trade-off jangka pendek Kurva Phillips."
    ]
  },
  {
    "id": "k11-cur-113",
    "conceptKey": "g11:bab3:pengangguran-musiman-sektor-pertanian-diversifikasi",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 3: Penanggulangan Pengangguran Musiman)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Di sebuah kabupaten sentra padi tadah hujan, ribuan buruh tani bekerja penuh selama masa tanam dan panen (4 bulan), tetapi praktis menganggur selama 5 bulan musim kemarau panjang. Program pemberdayaan ekonomi daerah yang paling tepat sasaran untuk mengatasi jenis pengangguran tersebut adalah...",
    "options": [
      "Membiarkan buruh tani menganggur 5 bulan karena pengangguran musiman tidak memengaruhi pendapatan rumah tangga",
      "Mengatasi pengangguran musiman melalui pelatihan keterampilan pengolahan pascapanen, kerajinan/UMKM nonpertanian saat jeda tanam, serta pembangunan embung/irigasi untuk penanaman palawija tahan kering",
      "Mengatasi pengangguran siklikal dengan menurunkan suku bunga acuan bank sentral selama musim kemarau",
      "Melarang seluruh buruh tani mencari penghasilan tambahan di luar sektor persawahan",
      "Mengubah seluruh lahan persawahan produktif menjadi kawasan perbelanjaan impor secara permanen"
    ],
    "answerIndex": 1,
    "formulaHint": "Pengangguran musiman terjadi karena fluktuasi musim/cuaca; solusinya diversifikasi keterampilan & sumber penghasilan di luar musim puncak serta infrastruktur irigasi.",
    "solution": [
      "Buruh tani yang menganggur di masa jeda kemarau mengalami Pengangguran Musiman.",
      "Diversifikasi usaha (pengolahan pangan, kerajinan, palawija tahan kering) dan embung irigasi mengisi kekosongan jam kerja sehingga pendapatan rumah tangga tani stabil sepanjang tahun."
    ]
  },
  {
    "id": "k11-cur-114",
    "conceptKey": "g11:bab3:perhitungan-upah-lembur-dan-produktivitas-tenaga-kerja",
    "grade": 11,
    "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
    "subchapter_code": "11.01.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Efisiensi Penambahan Jam Lembur vs Perekrutan Shift Baru",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah pabrik komponen membutuhkan tambahan 400 jam kerja efektif per minggu untuk mengejar pesanan tetap selama satu tahun penuh. Jika memakai lembur pekerja lama, tarif upah lembur 2× upah normal (Rp60.000/jam) dan produktivitas menurun 20% karena kelelahan sehingga butuh 500 jam bayar (Rp30.000.000/minggu). Jika merekrut 10 pekerja baru untuk shift kedua pada upah normal Rp30.000/jam (40 jam/minggu = 400 jam) plus biaya pelatihan awal setara Rp2.000.000/minggu selama 4 minggu pertama, keputusan manajemen SDM paling efisien untuk kontrak satu tahun adalah...",
    "options": [
      "Menghentikan produksi 400 jam tambahan dan membayar denda pembatalan kontrak tahunan",
      "Biaya lembur dan perekrutan shift baru sama persis sebesar Rp30.000.000 per minggu",
      "Merekrut 10 pekerja shift baru karena biaya mingguan normal hanya Rp12.000.000 (atau Rp14.000.000 di 4 minggu awal), menghemat Rp18.000.000/minggu setelah pelatihan sekaligus menjaga kesehatan dan mutu kerja",
      "Memaksakan jam lembur pekerja lama sepanjang tahun agar terhindar dari biaya pelatihan Rp8.000.000 di bulan pertama",
      "Mengurangi upah normal pekerja lama menjadi Rp15.000/jam agar biaya lembur lebih murah dari shift baru"
    ],
    "answerIndex": 2,
    "formulaHint": "Bandingkan biaya mingguan: Lembur = Rp30 juta/mgg; Shift baru = 400 × Rp30.000 = Rp12 juta/mgg (plus Rp2 juta/mgg hanya selama 4 mgg pertama).",
    "solution": [
      "Opsi lembur menelan Rp30.000.000/minggu terus-menerus dan menurunkan produktivitas serta meningkatkan risiko kecelakaan kerja akibat kelelahan.",
      "Opsi shift baru hanya menelan Rp14.000.000/minggu pada 4 minggu pertama dan Rp12.000.000/minggu di 48 minggu berikutnya, menghasilkan penghematan masif sekaligus membuka 10 lapangan kerja baru."
    ],
    "media": {
      "type": "table",
      "title": "Perbandingan Struktur Biaya Tambahan 400 Jam Kerja Efektif per Minggu",
      "caption": "Kontrak pesanan bersifat tetap selama satu tahun penuh (52 minggu).",
      "headers": [
        "Komponen Biaya",
        "Opsi 1: Lembur Pekerja Lama",
        "Opsi 2: Rekrut 10 Pekerja Shift 2"
      ],
      "rows": [
        [
          "Tarif Upah per Jam",
          "Rp60.000 (2× normal)",
          "Rp30.000 (normal)"
        ],
        [
          "Jam Bayar per Minggu",
          "500 jam (efisiensi −20%)",
          "400 jam (10 × 40 jam)"
        ],
        [
          "Biaya Upah Mingguan",
          "Rp30.000.000",
          "Rp12.000.000"
        ],
        [
          "Biaya Pelatihan Awal",
          "Rp0",
          "Rp2.000.000/minggu (4 minggu)"
        ]
      ]
    }
  },
  {
    "id": "k11-cur-115",
    "conceptKey": "g11:bab4:hitung-indeks-laspeyres-dan-laju-inflasi-tabel",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Indeks Harga Laspeyres (IL)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan data harga dan kuantitas tiga bahan pokok tahun dasar 2024 (P0, Q0) dan tahun 2025 (P1, Q1). Berdasarkan metode Indeks Harga Tertimbang Laspeyres (IL), berapakah angka indeks tahun 2025 dan laju inflasinya terhadap tahun 2024?",
    "media": {
      "type": "table",
      "title": "Data Harga & Kuantitas Keranjang Pangan 2024–2025",
      "caption": "Laspeyres menggunakan kuantitas tahun dasar (Q0) sebagai penimbang.",
      "headers": [
        "Komoditas",
        "P0 (2024)",
        "Q0 (2024)",
        "P1 (2025)",
        "Q1 (2025)"
      ],
      "rows": [
        [
          "Beras (kg)",
          "Rp12.000",
          "10",
          "Rp13.500",
          "10"
        ],
        [
          "Minyak Goreng (L)",
          "Rp15.000",
          "4",
          "Rp16.500",
          "5"
        ],
        [
          "Telur (kg)",
          "Rp20.000",
          "1",
          "Rp24.000",
          "2"
        ]
      ]
    },
    "options": [
      "Indeks Laspeyres = 109,50 sehingga laju inflasi sebesar 9,50% (inflasi ringan)",
      "Indeks Laspeyres = 115,00 sehingga laju inflasi sebesar 15,00% (inflasi sedang)",
      "Indeks Laspeyres = 108,33 sehingga laju inflasi sebesar 8,33% (inflasi ringan)",
      "Indeks Laspeyres = 112,50 sehingga laju inflasi sebesar 12,50% (inflasi sedang)",
      "Indeks Laspeyres = 114,29 sehingga laju inflasi sebesar 14,29% (inflasi sedang)"
    ],
    "answerIndex": 3,
    "formulaHint": "IL = [Σ(P1 × Q0) ÷ Σ(P0 × Q0)] × 100; Inflasi = IL − 100.",
    "solution": [
      "Hitung Σ(P0 × Q0): (12.000 × 10) + (15.000 × 4) + (20.000 × 1) = 120.000 + 60.000 + 20.000 = Rp200.000.",
      "Hitung Σ(P1 × Q0): (13.500 × 10) + (16.500 × 4) + (24.000 × 1) = 135.000 + 66.000 + 24.000 = Rp225.000.",
      "IL = (225.000 ÷ 200.000) × 100 = 112,50 → laju inflasi = 112,50 − 100 = 12,50% (kategori inflasi sedang: 10%–30%)."
    ]
  },
  {
    "id": "k11-cur-116",
    "conceptKey": "g11:bab4:perbandingan-bias-indeks-laspeyres-vs-paasche",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Perbandingan Bias Substitusi Laspeyres vs Paasche",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika harga daging sapi melonjak 45% sementara harga daging ayam hanya naik 5%, rumah tangga beralih membeli ayam lebih banyak dan mengurangi konsumsi sapi (efek substitusi). Evaluasi mengapa Indeks Laspeyres cenderung menghasilkan angka inflasi lebih tinggi (overstate) dibandingkan Indeks Paasche pada situasi tersebut adalah...",
    "options": [
      "Laspeyres selalu menggunakan kuantitas tahun berjalan (Q1) yang lebih kecil dibandingkan tahun dasar",
      "Paasche hanya menghitung harga barang impor mewah sehingga nilainya selalu jauh di atas Laspeyres",
      "Perbedaan keduanya hanya muncul karena Laspeyres tidak dikalikan dengan angka 100",
      "Efek substitusi konsumen membuat angka Indeks Laspeyres dan Paasche selalu identik sama persis",
      "Laspeyres membekukan bobot keranjang belanja tahun dasar (Q0) sehingga mengabaikan perpindahan konsumen ke ayam yang lebih murah, sedangkan Paasche memakai bobot terkini (Q1) yang mencerminkan substitusi ke barang lebih murah (cenderung understate)"
    ],
    "answerIndex": 4,
    "formulaHint": "Laspeyres (bobot Q0 tetap) mengabaikan substitusi → cenderung overestimate kenaikan biaya hidup; Paasche (bobot Q1) → cenderung underestimate; Fisher = √(IL × IP) menengahi keduanya.",
    "solution": [
      "Karena Laspeyres mempertahankan kuantitas Q0 (saat daging sapi masih banyak dibeli), lonjakan harga sapi 45% diberi bobot besar sehingga biaya hidup terhitung lebih tinggi.",
      "Sebaliknya, Paasche menggunakan Q1 (konsumsi sapi sudah turun dan ayam naik) sehingga menghasilkan angka indeks lebih rendah daripada Laspeyres."
    ]
  },
  {
    "id": "k11-cur-117",
    "conceptKey": "g11:bab4:hitung-laju-inflasi-ihk-antar-tahun-dan-klasifikasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Perhitungan Laju Inflasi dari IHK)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik garis berikut mencatat perkembangan Indeks Harga Konsumen (IHK) suatu negara dari tahun 2022 sampai 2025. Pada tahun berapakah laju inflasi tahunan tertinggi terjadi dan berapakah persentase tepat laju inflasi pada tahun tersebut?",
    "media": {
      "type": "chart_line",
      "title": "Perkembangan Indeks Harga Konsumen (IHK) Tahun 2022–2025",
      "caption": "Laju inflasi tahun t = [(IHK t − IHK t-1) ÷ IHK t-1] × 100%.",
      "data": {
        "labels": [
          "2022",
          "2023",
          "2024",
          "2025"
        ],
        "values": [
          120,
          126,
          138.6,
          145.53
        ],
        "unit": "",
        "yLabel": "IHK"
      }
    },
    "options": [
      "Tahun 2024 dengan laju inflasi 10,00% (memasuki batas inflasi sedang), sedangkan tahun 2023 dan 2025 sama-sama 5,00%",
      "Tahun 2025 dengan laju inflasi 12,60% karena angka IHK tertinggi berada pada 145,53",
      "Tahun 2024 dengan laju inflasi 12,60% dihitung langsung dari selisih 138,6 dikurangi 126",
      "Tahun 2023 dengan laju inflasi 6,00% dihitung dari selisih 126 dikurangi 120",
      "Laju inflasi terus meningkat setiap tahun dari 2023 hingga 2025 tanpa pernah melandai"
    ],
    "answerIndex": 0,
    "formulaHint": "Hati-hati: Inflasi BUKAN sekadar IHK(t) − IHK(t-1), melainkan WAJIB dibagi IHK(t-1) lalu dikali 100%!",
    "solution": [
      "Inflasi 2023 = [(126 − 120) ÷ 120] × 100% = 5,00%.",
      "Inflasi 2024 = [(138,6 − 126) ÷ 126] × 100% = (12,6 ÷ 126) × 100% = 10,00% (tertinggi).",
      "Inflasi 2025 = [(145,53 − 138,6) ÷ 138,6] × 100% = (6,93 ÷ 138,6) × 100% = 5,00% (disinflasi/melandai kembali)."
    ]
  },
  {
    "id": "k11-cur-118",
    "conceptKey": "g11:bab4:indeks-paasche-dan-indeks-fisher-ideal",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Indeks Harga Paasche & Indeks Ideal Irving Fisher",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Hasil pengolahan data BPS mini di suatu kota menghasilkan Indeks Laspeyres (IL) = 121 dan Indeks Paasche (IP) = 100 untuk periode perbandingan tertentu. Berapakah nilai Indeks Harga Ideal Irving Fisher (IF) dan mengapa indeks Fisher disebut \"ideal\" dalam statistika ekonomi?",
    "options": [
      "IF = 100,0 karena hanya menggunakan bobot kuantitas tahun terkini tanpa mempertimbangkan tahun dasar",
      "IF = 110,0 (rata-rata geometrik √(121 × 100)), disebut ideal karena menetralkan bias ke atas Laspeyres dan bias ke bawah Paasche secara seimbang",
      "IF = 110,5 (rata-rata aritmetika biasa) karena indeks Fisher hanya menjumlahkan lalu membagi dua",
      "IF = 121,0 karena indeks Fisher selalu memilih nilai indeks tertinggi agar inflasi tidak tersembunyi",
      "IF = 21,0 dihitung dari selisih langsung antara Indeks Laspeyres dan Indeks Paasche"
    ],
    "answerIndex": 1,
    "formulaHint": "Indeks Fisher = √(IL × IP) = √(121 × 100) = √12.100 = 110.",
    "solution": [
      "Hitung Indeks Fisher: IF = √(121 × 100) = √12.100 = 110,0.",
      "Indeks Drobisch menggunakan rata-rata aritmetika (110,5), sedangkan Indeks Fisher menggunakan rata-rata geometrik yang memenuhi uji pembalikan waktu dan faktor sehingga mengoreksi bias kedua indeks."
    ]
  },
  {
    "id": "k11-cur-119",
    "conceptKey": "g11:bab4:demand-pull-vs-cost-push-inflation-dan-stagflasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Kurva AD-AS: Demand-Pull vs Cost-Push (Stagflasi)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Konflik geopolitik global memicu lonjakan harga minyak mentah dunia 60% dan ongkos peti kemas internasional 80% sehingga biaya produksi pabrik domestik melambung tajam. Berdasarkan pergeseran kurva penawaran agregat jangka pendek (AS) ke kiri pada grafik berikut, fenomena makroekonomi dan dilema kebijakan yang dihadapi pemerintah adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Cost-Push Inflation Akibat Guncangan Biaya Energi (AS1 → AS2)",
      "caption": "Sumbu X: Output Riil (Y); Sumbu Y: Tingkat Harga Umum (P).",
      "data": {
        "xLabel": "Output Riil (Y)",
        "yLabel": "Tingkat Harga (P)",
        "shift": "supply_left",
        "eq1Label": "E1 (Y1; P1)",
        "eq2Label": "E2 (Y2↓; P2↑)"
      }
    },
    "options": [
      "Menaikkan suku bunga secara ekstrem pasti menaikkan output produksi sekaligus menurunkan harga minyak dunia",
      "Kenaikan biaya energi hanya menggeser kurva penawaran agregat ke kanan bawah sehingga harga turun",
      "Terjadi Cost-Push Inflation yang memicu stagflasi (harga umum naik bersamaan dengan penurunan output riil dan kenaikan pengangguran), sehingga kebijakan pengendalian permintaan saja tidak cukup dan perlu reformasi sisi pasokan (subsidi logistik/diversifikasi energi)",
      "Terjadi Demand-Pull Inflation yang selalu diikuti lonjakan output riil dan penurunan pengangguran ke titik terendah",
      "Kurva permintaan agregat bergeser ke kiri sehingga harga barang umum merosot tajam mengalami deflasi"
    ],
    "answerIndex": 2,
    "formulaHint": "Cost-Push Inflation: AS geser kiri → P naik, Y turun (pengangguran naik) = STAGFLASI! Berbeda dengan Demand-Pull (AD geser kanan → P naik, Y naik).",
    "solution": [
      "Kenaikan tajam biaya energi dan logistik menggeser kurva penawaran agregat (AS) ke kiri atas, menaikkan harga (inflasi) sekaligus menurunkan output riil (stagnasi/pengangguran) — disebut stagflasi.",
      "Mengandalkan pengetatan permintaan saja memperparah resesi, sehingga dibutuhkan kebijakan sisi penawaran (efisiensi logistik, stabilisasi pasokan, diversifikasi energi)."
    ]
  },
  {
    "id": "k11-cur-120",
    "conceptKey": "g11:bab4:dampak-inflasi-tak-terduga-debitur-kreditur-gaji-tetap",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Dampak Inflasi terhadap Kelompok Masyarakat)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu negara mengalami lonjakan inflasi tak terduga sebesar 14% sepanjang tahun, padahal kontrak pinjaman perbankan disepakati pada suku bunga nominal tetap 9%/tahun. Evaluasi dampak redistribusi kekayaan riil terhadap empat kelompok masyarakat pada tabel berikut yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Dampak Inflasi Tak Terduga 14% pada Empat Kelompok Masyarakat",
      "caption": "Suku bunga riil = Suku bunga nominal − Inflasi = 9% − 14% = −5%.",
      "headers": [
        "Kelompok",
        "Posisi Kontrak Keuangan"
      ],
      "rows": [
        [
          "Debitur (Peminjam)",
          "Utang berbunga nominal tetap 9%/tahun"
        ],
        [
          "Kreditur (Pemberi Pinjaman)",
          "Piutang berbunga nominal tetap 9%/tahun"
        ],
        [
          "Pensiunan / Gaji Tetap",
          "Pendapatan nominal tetap tanpa penyesuaian inflasi"
        ],
        [
          "Pemilik Aset Riil (Properti/Emas)",
          "Aset fisik yang nilainya naik mengikuti inflasi"
        ]
      ]
    },
    "options": [
      "Debitur bunga tetap paling dirugikan karena harus membayar bunga riil sebesar +23% kepada bank",
      "Seluruh empat kelompok masyarakat mengalami kerugian persentase yang persis sama saat inflasi terjadi",
      "Pemilik aset riil seperti properti dan emas selalu kehilangan seluruh nilai asetnya saat inflasi 14%",
      "Debitur bunga tetap dan pemilik aset riil diuntungkan (nilai riil utang menyusut dengan bunga riil −5%), sedangkan kreditur bunga tetap dan penerima gaji/pensiun tetap dirugikan karena daya beli mereka tergerus",
      "Kreditur bunga tetap dan pensiunan paling diuntungkan karena nilai nominal uang yang mereka terima tidak berkurang"
    ],
    "answerIndex": 3,
    "formulaHint": "Persamaan Fisher: r (bunga riil) ≈ i (bunga nominal) − π (inflasi). Jika π > i → r negatif → menguntungkan debitur bunga tetap dan merugikan kreditur & penerima penghasilan tetap.",
    "solution": [
      "Suku bunga riil pinjaman = 9% − 14% = −5%, artinya daya beli uang yang dikembalikan debitur lebih rendah 5% dibanding saat meminjam (debitur untung, kreditur rugi).",
      "Pensiunan/pegawai berpenghasilan tetap kehilangan daya beli karena gajinya tidak naik 14%, sedangkan aset riil (properti/emas) cenderung terlindungi."
    ]
  },
  {
    "id": "k11-cur-121",
    "conceptKey": "g11:bab4:inflasi-inti-volatile-food-administered-prices-bi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Disagregasi Inflasi BI (Inti, Volatile Food & Administered Prices)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Laporan inflasi tahunan Indonesia tercatat 3,9% dengan rincian disagregasi: Inflasi Inti (Core Inflation) stabil rendah di 1,9%, Administered Prices (tarif diatur pemerintah) 2,1%, sedangkan Volatile Food (pangan bergejolak: beras, cabai, bawang) melonjak 11,2% akibat El Nino. Evaluasi instrumen kebijakan paling tepat sesuai sumber inflasi tersebut adalah...",
    "options": [
      "Menaikkan BI-Rate sebesar 400 bps seketika karena kenaikan harga cabai akibat kemarau sepenuhnya disebabkan kelebihan uang beredar",
      "Menghapus seluruh subsidi distribusi pangan dan menaikkan tarif listrik rumah tangga sekaligus",
      "Menaikkan tarif PPN komoditas pangan segar agar permintaan rumah tangga terhadap beras berhenti total",
      "Membiarkan inflasi pangan 11,2% tanpa intervensi karena inflasi inti sudah rendah di 1,9%",
      "Fokus pada stabilisasi pasokan pangan melalui Tim Pengendalian Inflasi Daerah (TPID), operasi pasar Bulog, dan kelancaran distribusi antardaerah, bukan semata menaikkan BI-Rate secara agresif yang bisa mencekik sektor riil"
    ],
    "answerIndex": 4,
    "formulaHint": "Inflasi Volatile Food dipicu guncangan pasokan/cuaca (supply shock) → paling efektif ditangani lewat kelancaran distribusi, cadangan pangan, dan sinergi TPID/TPIP.",
    "solution": [
      "Inflasi inti yang rendah (1,9%) menunjukkan tekanan permintaan agregat terkendali; lonjakan utama datang dari gangguan panen pangan (Volatile Food 11,2%).",
      "Menaikkan suku bunga terlalu agresif tidak bisa menumbuhkan hujan atau menambah stok cabai; intervensi sisi pasokan lewat TPID, operasi pasar, dan logistik pangan jauh lebih tepat sasaran."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Disagregasi Komponen Laju Inflasi Tahunan Indonesia (%)",
      "caption": "Tekanan utama berasal dari komponen Volatile Food akibat gangguan pasokan El Nino.",
      "data": {
        "labels": [
          "Inflasi Inti",
          "Administered",
          "Inflasi Umum",
          "Volatile Food"
        ],
        "values": [
          1.9,
          2.1,
          3.9,
          11.2
        ],
        "unit": "%"
      }
    }
  },
  {
    "id": "k11-cur-122",
    "conceptKey": "g11:bab4:imported-inflation-depresiasi-kurs-bahan-baku",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Inflasi Impor / Imported Inflation)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Industri tahu-tempe dan pabrik roti nasional masih mengimpor 85% kebutuhan kedelai dan gandum. Ketika nilai tukar Rupiah terdepresiasi 12% terhadap Dolar AS disertai kenaikan harga gandum dunia 10%, harga jual roti dan tempe di pasar domestik naik signifikan. Berdasarkan asalnya, jenis inflasi tersebut beserta strategi mitigasi jangka panjangnya adalah...",
    "options": [
      "Imported Inflation (inflasi dari luar negeri); mitigasi jangka panjangnya berupa substitusi bahan baku lokal (seperti tepung sorgum/mocaf), peningkatan produktivitas kedelai domestik, serta stabilisasi nilai tukar Rupiah",
      "Domestic Demand-Pull Inflation; mitigasi utamanya mencetak uang baru untuk menambah modal importir",
      "Deflasi struktural; mitigasi utamanya menurunkan produktivitas petani lokal agar lebih bergantung pada impor",
      "Hiperinflasi murni; mitigasi utamanya membekukan seluruh perdagangan luar negeri secara permanen",
      "Open Inflation yang hanya terjadi bila seluruh bahan baku diproduksi 100% di dalam negeri"
    ],
    "answerIndex": 0,
    "formulaHint": "Imported Inflation muncul ketika kenaikan harga barang impor atau pelemahan kurs menaikkan biaya produksi/harga barang konsumsi domestik.",
    "solution": [
      "Ketergantungan tinggi pada kedelai & gandum impor membuat depresiasi Rupiah dan lonjakan harga global langsung menular ke harga domestik (Imported Inflation).",
      "Pengembangan substitusi pangan lokal dan penguatan produksi kedelai domestik mengurangi kerentanan terhadap guncangan harga impor di masa depan."
    ]
  },
  {
    "id": "k11-cur-123",
    "conceptKey": "g11:bab4:bahaya-deflasi-spiral-konsumsi-terhenti",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Risiko Spiral Deflasi terhadap Ekonomi Makro",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebagian masyarakat mengira penurunan harga umum terus-menerus (deflasi berkepanjangan) selalu menguntungkan perekonomian. Mengapa bank sentral di seluruh dunia justru menargetkan inflasi rendah positif (sekitar 2%–3%) dan sangat mewaspadai terjadinya spiral deflasi?",
    "options": [
      "Karena inflasi 2%–3% bertujuan menurunkan keuntungan seluruh produsen agar harga barang jatuh",
      "Karena ekspektasi harga terus turun mendorong konsumen menunda belanja, omzet perusahaan anjlok, beban riil utang membengkak, dan memicu gelombang PHK yang memperdalam resesi",
      "Karena deflasi membuat daya beli uang kertas langsung hilang menjadi nol dalam seminggu",
      "Karena deflasi hanya terjadi ketika pertumbuhan PDB suatu negara melampaui 15% per tahun",
      "Karena saat deflasi seluruh bank sentral wajib menaikkan suku bunga acuan hingga 25%"
    ],
    "answerIndex": 1,
    "formulaHint": "Spiral Deflasi: harga turun → konsumen tunda beli → penjualan turun → PHK & potong upah → permintaan makin jatuh + beban riil utang naik.",
    "solution": [
      "Jika masyarakat meyakini barang bulan depan akan lebih murah, mereka menunda pembelian (khususnya barang tahan lama), sehingga permintaan agregat merosot.",
      "Penurunan omzet memaksa perusahaan memangkas produksi dan tenaga kerja sementara nilai riil cicilan utang meningkat, menjebak ekonomi dalam resesi berkepanjangan."
    ]
  },
  {
    "id": "k11-cur-124",
    "conceptKey": "g11:bab4:persamaan-kuantitas-irving-fisher-mv-sama-dengan-pt",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Simulasi Kuantitatif Teori Kuantitas Uang Fisher",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam persamaan pertukaran Irving Fisher (M × V = P × T), diketahui jumlah uang beredar awal M = Rp400 triliun, kecepatan peredaran uang V = 5 kali/tahun, dan volume transaksi barang T = 200 miliar unit sehingga tingkat harga umum awal P = Rp10.000. Apabila bank sentral menambah uang beredar 20% menjadi Rp480 triliun sementara V tetap 5 dan kapasitas output T hanya mampu naik 4% menjadi 208 miliar unit, berapakah tingkat harga baru (P') dan persentase inflasinya?",
    "options": [
      "Tingkat harga baru P' = Rp12.400 dengan laju inflasi 24,00%",
      "Tingkat harga baru P' tetap Rp10.000 karena kecepatan peredaran uang tidak berubah",
      "Tingkat harga baru P' ≈ Rp11.538 dengan laju inflasi sekitar 15,38%",
      "Tingkat harga baru P' = Rp12.000 dengan laju inflasi tepat 20,00%",
      "Tingkat harga baru P' = Rp10.400 dengan laju inflasi 4,00%"
    ],
    "answerIndex": 2,
    "formulaHint": "M' × V' = P' × T' → P' = (480 T × 5) ÷ 208 M = 2.400.000 ÷ 208 ≈ Rp11.538,46.",
    "solution": [
      "Hitung total nilai transaksi nominal baru: M' × V = Rp480 triliun × 5 = Rp2.400 triliun.",
      "Bagi dengan volume barang baru T' = 208 miliar unit: P' = Rp2.400.000 miliar ÷ 208 miliar ≈ Rp11.538,46.",
      "Laju inflasi = [(11.538,46 − 10.000) ÷ 10.000] × 100% ≈ 15,38% (karena pertumbuhan uang 20% melampaui pertumbuhan output 4%)."
    ]
  },
  {
    "id": "k11-cur-125",
    "conceptKey": "g11:bab4:motif-permintaan-uang-keynes-suku-bunga-obligasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Teori Preferensi Likuiditas Keynes (3 Motif Uang)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Menurut teori Liquidity Preference John Maynard Keynes, masyarakat memegang uang tunai berdasarkan tiga motif: transaksi, berjaga-jaga, dan spekulasi. Apabila suku bunga obligasi di pasar saat ini sangat tinggi (misalnya 12%/tahun) dan investor memperkirakan suku bunga akan segera turun ke 7% (yang membuat harga obligasi naik), respons rasional terhadap permintaan uang motif spekulasi adalah...",
    "options": [
      "Permintaan uang motif transaksi dan berjaga-jaga menjadi negatif karena seluruh warga berhenti membeli makanan",
      "Suku bunga pasar tidak memengaruhi motif spekulasi sebab Keynes menganggap spekulasi hanya dipengaruhi tingkat pendapatan",
      "Harga obligasi akan jatuh ke nol apabila suku bunga pasar turun dari 12% menjadi 7%",
      "Permintaan uang tunai untuk motif spekulasi MENURUN drastis karena investor menukar kas tunainya untuk membeli obligasi demi mengunci kupon tinggi dan meraih potensi capital gain saat harga obligasi naik",
      "Permintaan uang tunai untuk motif spekulasi MENINGKAT tajam karena bunga tinggi membuat memegang uang tunai lebih menguntungkan"
    ],
    "answerIndex": 3,
    "formulaHint": "Keynes: Motif Transaksi & Berjaga-jaga dipengaruhi Pendapatan (+); Motif Spekulasi dipengaruhi Suku Bunga (−), karena bunga tinggi → harga obligasi murah → beli obligasi (kurangi kas).",
    "solution": [
      "Harga obligasi berbanding terbalik dengan suku bunga pasar. Saat suku bunga sangat tinggi, harga obligasi sedang murah dan berpotensi naik (capital gain) ketika suku bunga kelak turun.",
      "Oleh karena itu, investor mengurangi kepemilikan uang tunai (permintaan uang spekulasi rendah) dan membelanjakannya untuk membeli obligasi; hubungan bunga dan permintaan uang spekulasi bersifat negatif."
    ]
  },
  {
    "id": "k11-cur-126",
    "conceptKey": "g11:bab4:dampak-digitalisasi-pembayaran-terhadap-velositas-uang",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Pengaruh QRIS & BI-FAST terhadap Velocity of Money",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Adopsi masif pembayaran instan seperti QRIS dan BI-FAST mempercepat perpindahan dana dari pembeli ke pedagang lalu ke pemasok dalam hitungan detik, sehingga meningkatkan kecepatan peredaran uang (Velocity / V). Dalam persamaan kuantitas Irving Fisher (M × V = P × T), jika V meningkat 10% sementara output barang T tidak berubah dan bank sentral ingin menjaga tingkat harga P tetap stabil, respons moneter yang konsisten adalah...",
    "options": [
      "Menambah jumlah uang beredar (M) sebesar 20% lagi agar tingkat harga P tidak naik",
      "Menghentikan seluruh layanan pembayaran digital dan mewajibkan transaksi barter",
      "Membiarkan V naik bersamaan dengan lonjakan M karena kedua variabel saling meniadakan",
      "Menurunkan kapasitas produksi barang (T) sebesar 10% supaya persamaan M × V = P × T tetap sama",
      "Menyerap/mengurangi pertumbuhan jumlah uang beredar (M) secara terukur agar hasil kali M × V tetap seimbang dengan kapasitas output riil T"
    ],
    "answerIndex": 4,
    "formulaHint": "Dari M × V = P × T: bila V naik dan T tetap, agar P stabil (tidak inflasi), pertumbuhan M harus direm secara proporsional.",
    "solution": [
      "Dalam identitas M × V = P × T, peningkatan V memperbesar aliran pengeluaran nominal meskipun M belum berubah.",
      "Untuk menjaga P tetap stabil saat T belum bertambah, bank sentral mengendalikan pertumbuhan uang beredar M agar total likuiditas tetap selaras dengan kapasitas ekonomi riil."
    ]
  },
  {
    "id": "k11-cur-127",
    "conceptKey": "g11:bab4:uang-beredar-m1-vs-m2-likuiditas-uang-kuasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Komponen Uang Beredar M1 & M2)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Statistik moneter Bank Indonesia mencatat (dalam Rp Triliun): Uang kartal di luar bank Rp1.020, Simpanan giro Rupiah Rp1.480, Tabungan dan deposito berjangka Rupiah serta simpanan valas (uang kuasi) Rp6.350, dan Surat berharga selain saham yang dimiliki sektor swasta domestik Rp150. Apabila masyarakat mencairkan deposito Rp200 triliun lalu memindahkannya seluruhnya ke rekening giro, dampak yang terjadi terhadap besaran M1 dan M2 adalah...",
    "options": [
      "M1 meningkat Rp200 triliun (dari Rp2.500 T menjadi Rp2.700 T), sedangkan M2 tetap tidak berubah di angka Rp9.000 triliun",
      "Baik M1 maupun M2 sama-sama bertambah sebesar Rp200 triliun",
      "M1 turun Rp200 triliun sedangkan M2 naik Rp200 triliun",
      "M1 tetap Rp2.500 triliun sedangkan M2 menyusut menjadi Rp8.800 triliun",
      "Baik M1 maupun M2 keduanya berkurang Rp200 triliun karena deposito telah dicairkan"
    ],
    "answerIndex": 0,
    "formulaHint": "M1 = Kartal + Giro (+ Uang Elektronik/Tabungan Rupiah tertentu sesuai definisi sempit = 1.020 + 1.480 = 2.500); M2 = M1 + Uang Kuasi + Surat Berharga selain saham = 9.000.",
    "solution": [
      "Awal: M1 = 1.020 + 1.480 = Rp2.500 T; M2 = 2.500 + 6.350 + 150 = Rp9.000 T.",
      "Pemindahan Rp200 T dari deposito (uang kuasi di dalam M2) ke giro (komponen M1) menaikkan M1 menjadi Rp2.700 T dan menurunkan uang kuasi menjadi Rp6.150 T, sehingga total M2 tetap Rp9.000 T."
    ]
  },
  {
    "id": "k11-cur-128",
    "conceptKey": "g11:bab4:ekspektasi-inflasi-dan-upah-spiral-wage-price",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Pengendalian Ekspektasi Inflasi)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika masyarakat dan serikat pekerja kehilangan kepercayaan terhadap komitmen bank sentral mengendalikan harga, pekerja menuntut kenaikan upah 15% untuk mengantisipasi inflasi tahun depan, sementara produsen menaikkan harga jual 15% lebih dulu untuk menutup perkiraan kenaikan upah (wage-price spiral). Mengapa komunikasi kredibel dan Inflation Targeting Framework (ITF) Bank Indonesia sangat vital dalam mencegah spiral tersebut?",
    "options": [
      "Karena komunikasi bank sentral menggantikan seluruh peran instrumen suku bunga dan operasi pasar terbuka",
      "Karena menambatkan ekspektasi inflasi pelaku usaha dan pekerja pada kisaran sasaran rendah (2,5% ± 1%), sehingga negosiasi upah dan penetapan harga tidak saling memicu lonjakan inflasi berkelanjutan",
      "Karena kerangka ITF mengizinkan pemerintah menetapkan sendiri harga seluruh barang di pasar tradisional tiap pagi",
      "Karena ekspektasi inflasi masyarakat tidak pernah memengaruhi perilaku penetapan harga perusahaan",
      "Karena ITF mewajibkan seluruh pekerja menerima pemotongan upah 15% setiap akhir tahun"
    ],
    "answerIndex": 1,
    "formulaHint": "Ekspektasi inflasi yang terjaga (anchored expectations) memutus lingkaran setan kenaikan upah ↔ kenaikan harga (wage-price spiral).",
    "solution": [
      "Inflasi yang bersifat self-fulfilling terjadi saat ekspektasi inflasi tinggi mendorong tuntutan upah tinggi dan kenaikan harga di muka secara berantai.",
      "Target inflasi (ITF) yang kredibel menambatkan ekspektasi publik di level rendah stabil sehingga menurunkan biaya ekonomi dalam mengendalikan inflasi."
    ]
  },
  {
    "id": "k11-cur-129",
    "conceptKey": "g11:bab5:angka-pengganda-belanja-pemerintah-vs-pajak-mpc",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Perbandingan Angka Pengganda Fiskal (kG vs kT)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Perekonomian mengalami kesenjangan resesi (recessionary gap) di mana PDB aktual Rp400 triliun di bawah PDB potensial dengan MPC = 0,80. Pemerintah membandingkan dua opsi fiskal: (Opsi 1) menaikkan belanja infrastruktur pemerintah (G) atau (Opsi 2) menurunkan pajak lump-sum (T). Berapakah besar perubahan G atau T yang diperlukan masing-masing opsi untuk menutup penuh kesenjangan Rp400 triliun tersebut?",
    "options": [
      "Menambah belanja pemerintah ΔG = +Rp50 triliun ATAU menurunkan pajak ΔT = −Rp50 triliun",
      "Menambah belanja pemerintah ΔG = +Rp80 triliun ATAU menaikkan pajak ΔT = +Rp100 triliun",
      "Menambah belanja pemerintah ΔG = +Rp80 triliun (kG = 5) ATAU menurunkan pajak ΔT = −Rp100 triliun (kT = −4)",
      "Menambah belanja pemerintah ΔG = +Rp100 triliun ATAU menurunkan pajak ΔT = −Rp80 triliun",
      "Menambah belanja pemerintah ΔG = +Rp400 triliun ATAU menurunkan pajak ΔT = −Rp400 triliun"
    ],
    "answerIndex": 2,
    "formulaHint": "kG = 1 ÷ (1 − MPC) = 1 ÷ 0,2 = 5; kT = −MPC ÷ (1 − MPC) = −0,8 ÷ 0,2 = −4.",
    "solution": [
      "Hitung angka pengganda belanja pemerintah: kG = 1 ÷ (1 − 0,8) = 5 → untuk ΔY = +Rp400 T dibutuhkan ΔG = 400 ÷ 5 = +Rp80 triliun.",
      "Hitung angka pengganda pajak: kT = −0,8 ÷ (1 − 0,8) = −4 → untuk ΔY = +Rp400 T dibutuhkan ΔT = 400 ÷ (−4) = −Rp100 triliun.",
      "Belanja pemerintah memiliki daya dorong per rupiah lebih besar daripada pemotongan pajak karena 100% belanja G langsung masuk permintaan agregat, sedangkan sebagian pemotongan pajak (20%) ditabung rumah tangga."
    ]
  },
  {
    "id": "k11-cur-130",
    "conceptKey": "g11:bab5:balanced-budget-multiplier-anggaran-berimbang",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Teorema Angka Pengganda Anggaran Berimbang",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam situasi defisit APBN tidak boleh melebar, pemerintah menaikkan belanja proyek padat karya sebesar ΔG = +Rp60 triliun dan membiayainya penuh dengan kenaikan pajak lump-sum sebesar ΔT = +Rp60 triliun pada perekonomian tertutup dengan MPC = 0,75. Berapakah dampak neto terhadap pendapatan nasional (ΔY)?",
    "options": [
      "Pendapatan nasional turun sebesar −Rp60 triliun karena pajak selalu lebih kuat daripada belanja negara",
      "Pendapatan nasional melonjak sebesar +Rp240 triliun karena kenaikan pajak tidak mengurangi konsumsi rumah tangga",
      "Pendapatan nasional hanya bertambah +Rp15 triliun sesuai nilai MPS sebesar 0,25",
      "Pendapatan nasional tetap meningkat neto sebesar +Rp60 triliun (Balanced Budget Multiplier = kG + kT = 4 − 3 = +1)",
      "Pendapatan nasional tidak berubah sama sekali (ΔY = Rp0) karena tambahan belanja persis sama dengan tambahan pajak"
    ],
    "answerIndex": 3,
    "formulaHint": "ΔY = (kG × ΔG) + (kT × ΔT) = (4 × 60) + (−3 × 60) = 240 − 180 = +Rp60 triliun.",
    "solution": [
      "Hitung kG = 1 ÷ (1 − 0,75) = 4 → dampak ΔG = 4 × (+60 T) = +Rp240 triliun.",
      "Hitung kT = −0,75 ÷ (1 − 0,75) = −3 → dampak ΔT = (−3) × (+60 T) = −Rp180 triliun.",
      "Dampak neto ΔY = +240 T − 180 T = +Rp60 triliun (selalu tepat 1× perubahan anggaran berimbang, apa pun nilai MPC)."
    ]
  },
  {
    "id": "k11-cur-131",
    "conceptKey": "g11:bab5:efek-crowding-out-defisit-fiskal-dan-investasi-swasta",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Efek Crowding Out Pembiayaan Defisit Fiskal",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Untuk membiayai defisit anggaran besar pada kondisi ekonomi mendekati kapasitas penuh, pemerintah menerbitkan Surat Berharga Negara (SBN) dalam jumlah sangat masif di pasar keuangan domestik. Diagram berikut merangkai transmisi kebijakan tersebut terhadap sektor swasta. Risiko utama yang dikenal sebagai Crowding Out Effect adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Mekanisme Transmisi Crowding Out Effect Pembiayaan Defisit",
      "caption": "Persaingan perebutan dana pinjaman (loanable funds) antara pemerintah dan swasta.",
      "data": {
        "steps": [
          "Defisit Besar → Terbit SBN Masif",
          "Permintaan Dana Naik",
          "Suku Bunga Pasar Naik",
          "Investasi Swasta Terdesak Turun"
        ]
      }
    },
    "options": [
      "Penerbitan SBN masif menurunkan suku bunga kredit perbankan hingga nol persen sehingga seluruh perusahaan swasta bebas berutang",
      "Crowding out terjadi ketika pemerintah memangkas belanja modal dan mencatat surplus anggaran besar",
      "Efek crowding out membuktikan bahwa belanja swasta dan belanja negara tidak pernah bersaing di pasar keuangan",
      "Kenaikan suku bunga akibat penerbitan SBN otomatis menaikkan investasi pabrik swasta dua kali lipat",
      "Penerbitan utang pemerintah yang terlalu besar menyedot likuiditas pasar dan mendorong suku bunga naik, sehingga mendesak turun (crowding out) investasi produktif sektor swasta dan melemahkan efek stimulasi fiskal"
    ],
    "answerIndex": 4,
    "formulaHint": "Crowding out: defisit besar dibiayai utang domestik → permintaan dana naik → suku bunga naik → investasi swasta (I) turun, mengurangi dampak ekspansi G.",
    "solution": [
      "Penerbitan SBN masif meningkatkan persaingan memperebutkan dana pinjaman (loanable funds) di pasar domestik, mendorong imbal hasil/suku bunga naik.",
      "Suku bunga tinggi meningkatkan biaya modal swasta sehingga sebagian rencana investasi pabrik swasta batal (terdesak keluar / crowded out)."
    ]
  },
  {
    "id": "k11-cur-132",
    "conceptKey": "g11:bab5:automatic-stabilizer-pajak-progresif-dan-bansos",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Stabilisator Fiskal Otomatis)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tanpa perlu menunggu persetujuan undang-undang anggaran baru di parlemen, ketika perekonomian melambat ke resesi, setoran pajak penghasilan progresif otomatis menyusut sementara pencairan jaminan kehilangan pekerjaan/bantuan sosial bagi warga terdampak otomatis meningkat. Mekanisme fiskal yang bekerja pada situasi tersebut disebut...",
    "options": [
      "Automatic Stabilizer (stabilisator otomatis), yang secara alamiah menahan kejatuhan daya beli saat resesi dan mengerem kepanasan ekonomi (overheating) saat booming",
      "Kebijakan fiskal diskresioner kontraktif karena memerlukan pengesahan rapat paripurna baru terlebih dahulu",
      "Operasi Pasar Terbuka Bank Indonesia karena langsung mengubah cadangan wajib perbankan",
      "Kebijakan anggaran berimbang ketat yang mewajibkan belanja dipotong seketika saat pajak turun",
      "Devaluasi fiskal karena langsung mengubah nilai tukar mata uang domestik terhadap valuta asing"
    ],
    "answerIndex": 0,
    "formulaHint": "Automatic Stabilizer (pajak progresif & jaring pengaman sosial) meredam fluktuasi siklus bisnis secara otomatis tanpa jeda legislasi (policy lag).",
    "solution": [
      "Saat resesi, pendapatan turun → masyarakat turun lapisan tarif pajak progresif (kebocoran pajak berkurang) dan belanja jaminan sosial naik (suntikan naik) secara otomatis.",
      "Sebaliknya saat ekonomi terlalu panas, setoran pajak progresif otomatis melonjak dan bansos menyusut, sehingga menstabilkan siklus bisnis."
    ]
  },
  {
    "id": "k11-cur-133",
    "conceptKey": "g11:bab5:money-multiplier-dan-perubahan-gwm-bank-indonesia",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Simulasi Money Multiplier & Giro Wajib Minimum",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam sistem perbankan fraksional sederhana (tanpa kebocoran kas di tangan masyarakat dan tanpa kelebihan cadangan), Bank Sentral menurunkan rasio Giro Wajib Minimum (GWM / reserve requirement) dari 10% menjadi 8%. Apabila terdapat suntikan uang inti (uang primer baru) sebesar Rp20 triliun melalui pembelian SBN oleh Bank Sentral, berapakah kenaikan potensi penciptaan uang beredar maksimum (ΔM) akibat penurunan GWM tersebut?",
    "options": [
      "Potensi penciptaan uang melonjak menjadi Rp400 triliun dengan angka pengganda 20×",
      "Potensi penciptaan uang meningkat dari Rp200 triliun (multiplier 10×) menjadi Rp250 triliun (multiplier 12,5×), atau bertambah Rp50 triliun",
      "Potensi penciptaan uang turun dari Rp200 triliun menjadi Rp160 triliun karena cadangan wajib bank diperkecil",
      "Potensi penciptaan uang tetap Rp200 triliun karena GWM tidak memengaruhi kapasitas kredit perbankan",
      "Potensi penciptaan uang meningkat hanya sebesar Rp20 triliun sesuai besarnya pembelian SBN awal"
    ],
    "answerIndex": 1,
    "formulaHint": "Money Multiplier sederhana (m) = 1 ÷ GWM. GWM 10% → m = 10; GWM 8% → m = 1 ÷ 0,08 = 12,5. ΔM = m × ΔUang Inti.",
    "solution": [
      "Pada GWM = 10% (0,10): multiplier = 1 ÷ 0,10 = 10 → ΔM = 10 × Rp20 T = Rp200 triliun.",
      "Pada GWM = 8% (0,08): multiplier = 1 ÷ 0,08 = 12,5 → ΔM = 12,5 × Rp20 T = Rp250 triliun.",
      "Penurunan GWM sebesar 2 poin persentase memperluas potensi penciptaan uang giral sebesar Rp50 triliun."
    ]
  },
  {
    "id": "k11-cur-134",
    "conceptKey": "g11:bab5:instrumen-moneter-kuantitatif-vs-kualitatif-bi",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Instrumen Kuantitatif vs Kualitatif)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan matriks lima kebijakan Bank Sentral berikut. Kebijakan yang termasuk instrumen moneter KUALITATIF (bukan kuantitatif) sekaligus bertujuan mengerem risiko kredit spekulatif properti adalah...",
    "media": {
      "type": "table",
      "title": "Lima Langkah Kebijakan Bank Sentral",
      "caption": "Bedakan instrumen kuantitatif (OPT, Diskonto, GWM) vs kualitatif (Kredit Selektif, Himbauan Moral).",
      "headers": [
        "Kode",
        "Langkah Kebijakan Bank Sentral"
      ],
      "rows": [
        [
          "M1",
          "Menjual SRBI senilai Rp30 triliun di pasar uang antarbank"
        ],
        [
          "M2",
          "Menaikkan suku bunga acuan BI-Rate sebesar 50 basis poin"
        ],
        [
          "M3",
          "Menerapkan kebijakan kredit selektif dengan memperketat syarat uang muka KPR rumah kedua/ketiga"
        ],
        [
          "M4",
          "Menaikkan Giro Wajib Minimum (GWM) Rupiah perbankan menjadi 9%"
        ],
        [
          "M5",
          "Memberikan imbauan moral (moral suasion) kepada direksi bank agar memprioritaskan kredit hijau dan UMKM"
        ]
      ]
    },
    "options": [
      "Hanya M1 karena penjualan surat berharga merupakan imbauan moral kepada perbankan",
      "M4 dan M1 karena keduanya menyasar perubahan struktur pajak properti",
      "M3 (kredit selektif) dan M5 (imbauan moral), dengan M3 secara spesifik mengerem kredit properti spekulatif",
      "M1 (OPT) dan M2 (suku bunga diskonto) karena keduanya bersifat selektif per nasabah",
      "M2 (suku bunga acuan) dan M4 (GWM) karena tidak memengaruhi jumlah uang beredar"
    ],
    "answerIndex": 2,
    "formulaHint": "Kuantitatif (mengubah volume uang secara menyeluruh): OPT, Politik Diskonto, GWM. Kualitatif (mengarahkan perilaku/alokasi kredit): Kredit Selektif & Imbauan Moral.",
    "solution": [
      "M1 (OPT), M2 (politik diskonto/suku bunga), dan M4 (GWM) adalah tiga instrumen moneter kuantitatif.",
      "M3 (kredit selektif syarat KPR rumah ke-2/3) dan M5 (moral suasion) adalah instrumen moneter kualitatif; M3 secara langsung mengerem spekulasi kredit properti."
    ]
  },
  {
    "id": "k11-cur-135",
    "conceptKey": "g11:bab5:transmisi-kebijakan-moneter-bi-rate-ke-inflasi",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Mekanisme Transmisi Moneter)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Saat Bank Indonesia menurunkan suku bunga acuan BI-Rate dari 6,00% ke 5,25% pada kondisi inflasi rendah dan pertumbuhan melambat, urutan jalur transmisi suku bunga dan kredit hingga mendorong pertumbuhan PDB yang paling logis adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Jalur Transmisi Pelonggaran Moneter (Easy Money Policy)",
      "caption": "Dampak penurunan BI-Rate terhadap biaya dana bank, kredit, dan permintaan agregat.",
      "data": {
        "steps": [
          "BI-Rate Turun",
          "Bunga Pasar Uang & Kredit Turun",
          "Konsumsi & Investasi Naik",
          "Permintaan Agregat & PDB Naik"
        ]
      }
    },
    "options": [
      "Penurunan BI-Rate membuat suku bunga kredit perbankan melonjak lebih mahal sehingga investasi terhenti",
      "Penurunan BI-Rate menyedot habis likuiditas bank sehingga jumlah uang beredar menyusut drastis",
      "Penurunan BI-Rate hanya berpengaruh pada tarif pajak penghasilan tanpa menyentuh perbankan",
      "Penurunan BI-Rate menurunkan bunga pasar uang antarbank dan biaya dana bank, lalu menekan bunga kredit modal kerja/KPR sehingga investasi swasta serta konsumsi meningkat dan mendorong pertumbuhan PDB",
      "Penurunan BI-Rate langsung memaksa seluruh perusahaan menaikkan harga barang 20% pada keesokan harinya"
    ],
    "answerIndex": 3,
    "formulaHint": "Easy Money Policy: BI-Rate ↓ → suku bunga PUAB & kredit ↓ → I & C ↑ → AD ↑ → Output/PDB ↑.",
    "solution": [
      "BI-Rate menjadi acuan bunga Pasar Uang Antarbank (PUAB) yang selanjutnya diikuti penurunan bunga deposito dan kredit perbankan.",
      "Kredit lebih murah memicu ekspansi investasi perusahaan (I) dan pembelian barang tahan lama/properti rumah tangga (C), menggeser AD ke kanan dan mendongkrak PDB."
    ]
  },
  {
    "id": "k11-cur-136",
    "conceptKey": "g11:bab5:liquidity-trap-keynes-saat-moneter-tumpul",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Jebakan Likuiditas (Liquidity Trap) & Peran Fiskal",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada masa resesi berat, Bank Sentral Negara J telah memangkas suku bunga acuan mendekati 0% dan menyuntik likuiditas besar-besaran, namun perbankan dan masyarakat tetap menimbun uang tunai karena pesimisme bisnis (Liquidity Trap). Mengapa kebijakan moneter menjadi kurang efektif dalam kondisi tersebut dan bauran kebijakan apa yang harus mengambil peran utama?",
    "options": [
      "Karena suku bunga 0% memicu hiperinflasi seketika sehingga bank sentral wajib menaikkan GWM ke 50%",
      "Karena masyarakat membelanjakan seluruh tabungan ke pasar saham sehingga pemerintah harus menaikkan tarif PPN",
      "Karena dalam Liquidity Trap angka pengganda belanja pemerintah bernilai negatif",
      "Karena bank sentral cukup mencetak uang kertas dua kali lipat lagi agar suku bunga nominal turun menjadi −20%",
      "Karena tambahan uang beredar hanya mengendap sebagai kas menganggur tanpa mampu menurunkan suku bunga lebih jauh lagi; maka kebijakan fiskal ekspansif (belanja infrastruktur & bantuan langsung pemerintah) harus menjadi motor utama penggerak permintaan agregat"
    ],
    "answerIndex": 4,
    "formulaHint": "Liquidity Trap (Keynes): pada bunga mendekati 0%, permintaan uang sangat elastis (horizontal) → injeksi moneter mengendap → stimulus fiskal (G ↑) menjadi tumpuan pemulihan.",
    "solution": [
      "Saat suku bunga sudah dekat batas bawah nol (zero lower bound) dan pelaku ekonomi pesimistis, suntikan likuiditas baru tidak tersalurkan ke kredit/investasi (mengendap di kas).",
      "Dalam situasi ini, belanja langsung pemerintah (kebijakan fiskal ekspansif) secara langsung menciptakan permintaan dan lapangan kerja tanpa harus bergantung pada transmisi suku bunga."
    ]
  },
  {
    "id": "k11-cur-137",
    "conceptKey": "g11:bab5:operasi-pasar-terbuka-beli-vs-jual-sbn-dampak-likuiditas",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Operasi Pasar Terbuka)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut membandingkan dua operasi pasar terbuka (OPT) oleh Bank Indonesia: Operasi A adalah pembelian SBN dari bank umum senilai Rp25 triliun, sedangkan Operasi B adalah penjualan Sekuritas Rupiah Bank Indonesia (SRBI) kepada perbankan senilai Rp40 triliun. Analisis arah arus uang primer dan tujuan makroekonomi masing-masing operasi adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Dua Operasi Pasar Terbuka (OPT) Bank Indonesia",
      "caption": "Arah arus kas antara BI dan perbankan menentukan ekspansi atau kontraksi likuiditas.",
      "headers": [
        "Operasi",
        "Tindakan Bank Indonesia",
        "Nilai",
        "Arah Arus Uang"
      ],
      "rows": [
        [
          "Operasi A",
          "Membeli SBN dari bank umum",
          "Rp25 triliun",
          "BI → Bank Umum"
        ],
        [
          "Operasi B",
          "Menjual SRBI kepada bank umum",
          "Rp40 triliun",
          "Bank Umum → BI"
        ]
      ]
    },
    "options": [
      "Operasi A bersifat ekspansif (menyuntik likuiditas Rp25 T ke perbankan saat ekonomi lesu), sedangkan Operasi B bersifat kontraktif (menyerap kelebihan likuiditas Rp40 T saat inflasi/tekanan kurs meningkat)",
      "Operasi A bersifat kontraktif karena BI menerima surat berharga, sedangkan Operasi B bersifat ekspansif",
      "Keduanya bersifat kontraktif karena setiap transaksi surat berharga selalu mengurangi uang beredar",
      "Operasi B meningkatkan kapasitas penyaluran kredit bank umum sebesar Rp40 triliun seketika",
      "Operasi A menurunkan cadangan bank umum di Bank Indonesia sebesar Rp25 triliun"
    ],
    "answerIndex": 0,
    "formulaHint": "BI BELI surat berharga → uang mengalir dari BI ke pasar (ekspansif); BI JUAL surat berharga → uang ditarik dari pasar ke BI (kontraktif).",
    "solution": [
      "Pada Operasi A, BI membayar Rp25 triliun ke rekening bank umum untuk membeli SBN, menambah cadangan/likuiditas bank (moneter ekspansif).",
      "Pada Operasi B, bank umum menyerahkan dana Rp40 triliun ke BI untuk membeli SRBI, menyedot kelebihan likuiditas guna meredam inflasi atau menjaga stabilitas Rupiah (moneter kontraktif)."
    ]
  },
  {
    "id": "k11-cur-138",
    "conceptKey": "g11:bab5:bauran-kebijakan-moneter-fiskal-saat-krisis-pandemi",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Bauran Kebijakan Moneter & Fiskal)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika resesi global menghantam konsumsi rumah tangga dan ekspor secara bersamaan sementara inflasi sangat rendah (1,4%), koordinasi bauran kebijakan (policy mix) yang paling sinkron antara Kementerian Keuangan (fiskal) dan Bank Indonesia (moneter) adalah...",
    "options": [
      "Fiskal menaikkan pajak penghasilan pekerja sementara moneter menjual SBN secara masif di pasar uang",
      "Fiskal ekspansif (menambah belanja perlindungan sosial, padat karya, dan insentif pajak UMKM) berpadu dengan moneter ekspansif (menurunkan BI-Rate dan melonggarkan likuiditas/GWM) agar permintaan agregat pulih tanpa crowding out",
      "Fiskal kontraktif (menaikkan PPN dan memotong belanja) berpadu dengan moneter kontraktif (menaikkan BI-Rate ke 10%)",
      "Fiskal ekspansif besar-besaran berlawanan dengan moneter sangat ketat sehingga suku bunga kredit melonjak tajam",
      "Menghapus seluruh peran fiskal pemerintah dan menyerahkan seluruh pemulihan resesi pada kenaikan tarif bea masuk"
    ],
    "answerIndex": 1,
    "formulaHint": "Saat resesi + inflasi rendah: koordinasi Ekspansif + Ekspansif (Fiskal ↑ + Moneter ↓ bunga) memaksimalkan pemulihan output & mencegah crowding out.",
    "solution": [
      "Dalam kondisi resesi dengan inflasi rendah, fiskal ekspansif langsung menopang daya beli dan lapangan kerja, sementara moneter akomodatif menjaga suku bunga rendah agar pembiayaan defisit tidak mendesak investasi swasta.",
      "Kombinasi kontraktif justru memperdalam resesi dan menambah pengangguran."
    ]
  },
  {
    "id": "k11-cur-139",
    "conceptKey": "g11:bab5:konflik-policy-mix-fiskal-longgar-moneter-ketat-kurs",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Konflik Bauran Fiskal Longgar & Moneter Ketat",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah negara mengalami inflasi 7% (di atas target) karena pemerintah menjalankan belanja defisit besar-besaran (fiskal sangat ekspansif), sehingga Bank Sentral terpaksa menaikkan suku bunga acuan berkali-kali (moneter sangat ketat) untuk meredam harga. Dampak tidak langsung dari kombinasi kebijakan yang saling tarik-menarik tersebut adalah...",
    "options": [
      "Nilai tukar mata uang domestik pasti merosot jatuh meski suku bunga domestik jauh lebih tinggi daripada global",
      "Inflasi langsung berbalik menjadi deflasi −10% dalam satu minggu tanpa mengganggu sektor swasta",
      "Suku bunga domestik melonjak sangat tinggi (memukul investasi swasta/KPR), beban bunga utang APBN membengkak, dan arus masuk modal jangka pendek mendorong apresiasi kurs yang dapat menekan daya saing ekspor",
      "Suku bunga kredit perbankan langsung turun ke titik terendah sejarah sehingga investasi properti melonjak",
      "Defisit APBN otomatis berubah menjadi surplus karena kenaikan suku bunga mengurangi bunga utang negara"
    ],
    "answerIndex": 2,
    "formulaHint": "Fiskal ekspansif + Moneter ketat → suku bunga riil sangat tinggi → crowding out investasi swasta, bunga utang negara naik, dan apresiasi kurs.",
    "solution": [
      "Defisit fiskal besar meningkatkan permintaan dana di pasar keuangan, sementara pengetatan moneter mengurangi suplai uang; keduanya mendorong suku bunga melonjak tajam.",
      "Akibatnya biaya bunga utang negara dan kredit swasta naik, serta selisih bunga tinggi menarik modal asing masuk (apresiasi kurs yang membebani eksportir)."
    ]
  },
  {
    "id": "k11-cur-140",
    "conceptKey": "g11:bab5:policy-lag-fiskal-vs-moneter-dalam-stabilisasi",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Jeda Waktu (Inside Lag vs Outside Lag) Kebijakan Makro",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam praktik stabilisasi makroekonomi dikenal perbedaan jeda waktu kebijakan (policy lag): jeda pengambilan keputusan (inside lag) dan jeda terasa dampaknya di sektor riil (outside lag). Evaluasi komparatif yang paling tepat antara kebijakan moneter dan kebijakan fiskal diskresioner adalah...",
    "options": [
      "Baik moneter maupun fiskal sama-sama memiliki inside lag dan outside lag sebesar nol hari",
      "Perubahan suku bunga acuan BI langsung menaikkan produksi pabrik secara penuh dalam waktu 24 jam",
      "Belanja proyek pemerintah baru mulai memengaruhi perputaran ekonomi setelah 10 tahun dana dibayarkan",
      "Kebijakan moneter memiliki inside lag singkat (Dewan Gubernur BI dapat rapat dan memutus cepat setiap bulan) tetapi outside lag lebih panjang (transmisi bunga butuh 3–6 kuartal), sedangkan fiskal diskresioner memiliki inside lag panjang (proses legislasi APBN di DPR) tetapi outside lag relatif cepat begitu dana dicairkan",
      "Kebijakan fiskal dapat diputuskan dalam 1 jam tanpa persetujuan parlemen, sedangkan BI butuh waktu 2 tahun mengubah BI-Rate"
    ],
    "answerIndex": 3,
    "formulaHint": "Moneter: cepat diputuskan (inside lag pendek), lambat terasa penuh di sektor riil (outside lag panjang). Fiskal diskresioner: lambat disahkan (inside lag panjang), cepat menggerakkan belanja begitu cair (outside lag pendek).",
    "solution": [
      "Rapat Dewan Gubernur (RDG) BI dilaksanakan rutin bulanan sehingga respons keputusan cepat, tetapi transmisi perubahan bunga ke kredit, investasi, dan inflasi membutuhkan beberapa kuartal.",
      "Sebaliknya, perubahan UU APBN/pajak butuh pembahasan politik panjang antara Pemerintah dan DPR, namun pencairan belanja/bansos langsung berdampak cepat ke daya beli."
    ]
  },
  {
    "id": "k11-cur-141",
    "conceptKey": "g11:bab5:kebijakan-fiskal-kontraktif-saat-ekonomi-overheating",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 5: Kebijakan Fiskal Kontraktif)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Grafik batang berikut memperlihatkan pertumbuhan konsumsi domestik yang terlalu panas (+9,8%) melampaui kapasitas produksi nasional sehingga memicu Demand-Pull Inflation sebesar 8,5% dan pelebaran defisit transaksi berjalan. Langkah kebijakan FISKAL KONTRAKTIF yang tepat untuk mendinginkan perekonomian adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Indikator Overheating Perekonomian Negara K (%)",
      "caption": "Permintaan agregat melampaui kapasitas output potensial (inflationary gap).",
      "data": {
        "labels": [
          "Pertumbuhan Konsumsi",
          "Inflasi Tahunan",
          "Batas Target Inflasi"
        ],
        "values": [
          9.8,
          8.5,
          3
        ],
        "unit": "%"
      }
    },
    "options": [
      "Menambah defisit APBN secara masif untuk membagi uang tunai ke seluruh rumah tangga tanpa syarat",
      "Menurunkan tarif pajak penghasilan dan pajak barang mewah serentak sebesar 50%",
      "Menaikkan GWM perbankan melalui keputusan sepihak Kementerian Keuangan",
      "Memangkas suku bunga acuan bank sentral agar konsumsi masyarakat meningkat lebih cepat lagi",
      "Menahan belanja pemerintah nonprioritas, mengurangi subsidi tidak tepat sasaran, dan mengoptimalkan penerimaan pajak guna menekan permintaan agregat serta memperkecil defisit anggaran"
    ],
    "answerIndex": 4,
    "formulaHint": "Fiskal Kontraktif (mengatasi inflationary gap): kurangi belanja pemerintah (G ↓) dan/atau tingkatkan penerimaan pajak (T ↑).",
    "solution": [
      "Saat terjadi inflationary gap (overheating), kebijakan fiskal harus bersifat kontraktif (counter-cyclical) dengan mengerem belanja nonprioritas dan meningkatkan penerimaan pajak.",
      "Pengaturan GWM dan suku bunga acuan adalah wewenang kebijakan moneter (Bank Sentral), bukan fiskal."
    ]
  },
  {
    "id": "k11-cur-142",
    "conceptKey": "g11:bab5:sinergi-tpip-bi-dan-kemenkeu-stabilitas-makro",
    "grade": 11,
    "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
    "subchapter_code": "11.03.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Koordinasi Kebijakan Stabilisasi Harga & Nilai Tukar",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Menjelang puncak ketidakpastian suku bunga global, Indonesia menghadapi dua tekanan sekaligus: (1) arus keluar modal asing menekan kurs Rupiah, dan (2) kenaikan ongkos pangan mengancam daya beli masyarakat miskin. Rancangan bauran kebijakan paling terukur antara Bank Indonesia dan Kementerian Keuangan untuk menghadapi kedua tantangan serentak adalah...",
    "options": [
      "Bank Indonesia menjaga daya tarik aset Rupiah melalui penyesuaian terukur BI-Rate/SRBI dan stabilisasi kurs, sementara Kementerian Keuangan menyalurkan bantuan pangan serta subsidi distribusi tepat sasaran tanpa melebarkan defisit melebihi batas aman 3% PDB",
      "Bank Indonesia menurunkan BI-Rate drastis ke 1% agar modal asing makin cepat keluar, sementara Kementerian Keuangan menghapus seluruh bantuan pangan",
      "Kementerian Keuangan mencetak uang kertas baru untuk mengganti seluruh cadangan devisa BI",
      "Bank Indonesia mengambil alih penyusunan APBN sedangkan Kementerian Keuangan menetapkan besaran GWM bank umum",
      "Kedua lembaga membekukan seluruh transaksi perdagangan luar negeri dan pasar modal selama satu tahun penuh"
    ],
    "answerIndex": 0,
    "formulaHint": "Sinergi bauran kebijakan (Policy Mix): BI menjaga stabilitas eksternal (kurs/inflasi) via moneter terukur, Kemenkeu melindungi kelompok rentan via fiskal terarah & disiplin defisit ≤ 3% PDB.",
    "solution": [
      "Menjaga selisih suku bunga menarik (BI-Rate/SRBI) dan intervensi terukur menstabilkan nilai tukar Rupiah dan menahan capital outflow.",
      "Di sisi fiskal, perlindungan sosial pangan terarah menjaga daya beli masyarakat bawah sementara disiplin defisit ≤ 3% PDB mempertahankan kepercayaan investor global."
    ]
  },
  {
    "id": "k11-cur-143",
    "conceptKey": "g11:bab6:hitung-defisit-apbn-keseimbangan-primer-dan-rasio-pdb",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Defisit APBN & Keseimbangan Primer",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Ringkasan postur APBN suatu negara (dalam Rp Triliun) pada tahun anggaran dengan PDB nominal Rp22.000 triliun disajikan pada tabel berikut. Berapakah besar defisit anggaran, persentase defisit terhadap PDB (dibanding batas aman UU Keuangan Negara 3% PDB), serta status Keseimbangan Primer (Primary Balance)-nya?",
    "media": {
      "type": "table",
      "title": "Postur Ringkas APBN Tahun Anggaran Berjalan (Rp Triliun)",
      "caption": "Keseimbangan Primer = Total Pendapatan Negara − (Total Belanja Negara − Pembayaran Bunga Utang).",
      "headers": [
        "Komponen APBN",
        "Nominal (Rp T)"
      ],
      "rows": [
        [
          "Pendapatan Negara (Pajak + PNBP + Hibah)",
          "2.850"
        ],
        [
          "Belanja Pemerintah Pusat (termasuk Bunga Utang Rp490 T)",
          "2.500"
        ],
        [
          "Transfer ke Daerah (TKD)",
          "870"
        ],
        [
          "Total Belanja Negara",
          "3.370"
        ]
      ]
    },
    "options": [
      "Defisit Rp30 triliun (0,14% PDB) dengan Keseimbangan Primer seimbang tepat nol",
      "Defisit Rp520 triliun (2,36% PDB, masih aman di bawah batas 3% PDB) dengan Keseimbangan Primer defisit sebesar −Rp30 triliun",
      "Defisit Rp520 triliun (2,36% PDB) dengan Keseimbangan Primer surplus sebesar +Rp460 triliun",
      "Surplus Rp520 triliun karena seluruh pembayaran bunga utang menambah pendapatan negara",
      "Defisit Rp1.010 triliun (4,59% PDB) sehingga melanggar batas hukum UU Keuangan Negara"
    ],
    "answerIndex": 1,
    "formulaHint": "Defisit = Pendapatan − Belanja Total = 2.850 − 3.370 = −520; Rasio = 520 ÷ 22.000; Primary Balance = Pendapatan − (Belanja Total − Bunga Utang) = 2.850 − (3.370 − 490).",
    "solution": [
      "Hitung Defisit APBN = Rp2.850 T − Rp3.370 T = −Rp520 triliun → Rasio terhadap PDB = (520 ÷ 22.000) × 100% = 2,36% (< 3% batas UU No. 17/2003).",
      "Hitung Belanja di luar bunga utang = Rp3.370 T − Rp490 T = Rp2.880 triliun.",
      "Keseimbangan Primer = Rp2.850 T − Rp2.880 T = −Rp30 triliun (defisit primer, artinya sebagian kecil belanja non-bunga masih dibiayai utang baru)."
    ]
  },
  {
    "id": "k11-cur-144",
    "conceptKey": "g11:bab6:enam-fungsi-apbn-alokasi-distribusi-stabilisasi",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Enam Fungsi APBN)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tiga kebijakan dalam APBN Indonesia berikut: (1) Alokasi Rp180 triliun untuk membangun bendungan, jalan lintas daerah tertinggal, dan pelabuhan perintis, (2) Pengalihan penerimaan pajak dari kelompok berpenghasilan tinggi untuk membiayai Program Keluarga Harapan (PKH) dan KIP Kuliah, serta (3) Penambahan stimulus fiskal sementara saat terjadi perlambatan ekonomi global agar daya beli tidak jatuh. Tiga fungsi APBN yang dijalankan secara berurutan adalah...",
    "options": [
      "Fungsi Pengawasan, Fungsi Alokasi, dan Fungsi Otorisasi",
      "Fungsi Stabilisasi, Fungsi Distribusi, dan Fungsi Pengawasan",
      "Fungsi Alokasi, Fungsi Distribusi, dan Fungsi Stabilisasi",
      "Fungsi Otorisasi, Fungsi Pengawasan, dan Fungsi Perencanaan",
      "Fungsi Distribusi, Fungsi Stabilisasi, dan Fungsi Alokasi"
    ],
    "answerIndex": 2,
    "formulaHint": "Alokasi = penyediaan barang publik/infrastruktur & lapangan kerja; Distribusi = pemerataan & keadilan sosial (bansos/beasiswa); Stabilisasi = menjaga keseimbangan makro saat resesi/inflasi.",
    "solution": [
      "(1) Pembangunan infrastruktur dasar (bendungan, jalan, pelabuhan) yang menciptakan lapangan kerja dan barang publik adalah Fungsi Alokasi.",
      "(2) Penyaluran pajak progresif ke bansos PKH dan KIP Kuliah demi keadilan dan pemerataan adalah Fungsi Distribusi.",
      "(3) Stimulus sementara meredam gejolak siklus ekonomi adalah Fungsi Stabilisasi."
    ]
  },
  {
    "id": "k11-cur-145",
    "conceptKey": "g11:bab6:mandatory-spending-20-persen-pendidikan-apbn",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Struktur Belanja Negara & Mandatory Spending)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sesuai amanat Pasal 31 ayat (4) UUD NRI Tahun 1945, negara memprioritaskan anggaran pendidikan sekurang-kurangnya 20% dari total belanja APBN (mandatory spending). Jika total belanja APBN ditetapkan Rp3.500 triliun, berapakah alokasi minimal anggaran pendidikan dan mengapa efektivitas kualitas belanja pendidikan (spending quality) sama pentingnya dengan pemenuhan angka 20% tersebut?",
    "options": [
      "Minimal Rp700 triliun; besarnya nominal anggaran secara otomatis menjamin mutu pendidikan peringkat pertama dunia tanpa evaluasi hasil",
      "Minimal Rp175 triliun; alokasi 20% hanya dihitung dari belanja pegawai pusat saja",
      "Minimal Rp700 triliun; anggaran pendidikan hanya boleh digunakan membangun gedung kementerian di ibu kota",
      "Minimal Rp700 triliun; pemenuhan angka 20% harus disertai kualitas tata kelola (fokus kompetensi guru, sarana belajar, dan beasiswa tepat sasaran) agar benar-benar meningkatkan skor literasi dan IPM, bukan habis di belanja birokrasi rutin",
      "Minimal Rp350 triliun; seluruh dana 20% wajib disimpan sebagai cadangan kas tanpa boleh dibelanjakan"
    ],
    "answerIndex": 3,
    "formulaHint": "20% × Rp3.500 triliun = Rp700 triliun; prinsip anggaran berbasis kinerja menekankan output/outcome kualitas SDM (value for money).",
    "solution": [
      "Hitung batas minimal 20% anggaran pendidikan: 20% × Rp3.500 triliun = Rp700 triliun.",
      "Kualitas belanja (spending quality) menentukan apakah dana tersebut efektif meningkatkan mutu guru, fasilitas sekolah, dan akses siswa miskin sehingga berdampak nyata pada produktivitas jangka panjang."
    ]
  },
  {
    "id": "k11-cur-146",
    "conceptKey": "g11:bab6:mekanisme-penyusunan-apbn-rapbn-dpr-pasal-23",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Mekanisme Penyusunan & Penetapan APBN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Berdasarkan Pasal 23 UUD NRI Tahun 1945 dan diagram alur siklus penyusunan APBN berikut, apabila Rancangan APBN (RAPBN) yang diajukan Presiden tidak disetujui oleh DPR hingga melewati batas akhir pembahasan, ketentuan konstitusional yang wajib dijalankan pemerintah agar pelayanan negara tidak lumpuh adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Siklus Konstitusional Penyusunan & Pengesahan APBN",
      "caption": "Merujuk Pasal 23 ayat (2) dan (3) UUD NRI Tahun 1945.",
      "data": {
        "steps": [
          "RAPBN oleh Presiden",
          "Pembahasan & Pertimbangan DPD",
          "Persetujuan DPR RI",
          "Jika Ditolak → Pakai APBN Tahun Lalu"
        ]
      }
    },
    "options": [
      "Presiden membubarkan DPR dan menetapkan RAPBN baru secara sepihak tanpa undang-undang",
      "Seluruh pembayaran gaji pegawai, listrik rumah sakit publik, dan subsidi dihentikan total hingga tahun berikutnya",
      "Bank Indonesia mengambil alih penyusunan APBN dan memungut pajak darurat dari masyarakat",
      "Pemerintah daerah wajib mengambil alih seluruh pengeluaran pertahanan dan utang luar negeri pemerintah pusat",
      "Pemerintah menjalankan APBN tahun anggaran sebelumnya sebagai dasar pelaksanaan belanja negara"
    ],
    "answerIndex": 4,
    "formulaHint": "Pasal 23 ayat (3) UUD 1945: Apabila DPR tidak menyetujui RAPBN yang diusulkan Presiden, Pemerintah menjalankan APBN tahun yang lalu.",
    "solution": [
      "UUD 1945 Pasal 23 ayat (3) menyediakan mekanisme pengaman konstitusional agar negara tidak mengalami government shutdown.",
      "Bila RAPBN ditolak DPR, pemerintah berwenang menjalankan pagu APBN tahun anggaran sebelumnya sampai tercapai kesepakatan anggaran baru."
    ]
  },
  {
    "id": "k11-cur-147",
    "conceptKey": "g11:bab6:struktur-apbd-pad-dana-transfer-kemandirian-fiskal",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Rasio Kemandirian Fiskal APBD Daerah",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Grafik batang berikut menyajikan komposisi pendapatan APBD Kabupaten P (total Rp2,0 triliun): Pendapatan Asli Daerah (PAD) Rp240 miliar, Transfer ke Daerah dari Pusat (DAU, DAK, DBH) Rp1.660 miliar, dan Lain-lain Pendapatan Sah Rp100 miliar. Diagnosis rasio kemandirian fiskal Kabupaten P dan langkah strategis peningkatan PAD yang sehat tanpa membebani rakyat miskin adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Komposisi Pendapatan APBD Kabupaten P (Rp Miliar)",
      "caption": "Total pendapatan APBD = Rp2.000 miliar (Rp2,0 triliun).",
      "data": {
        "labels": [
          "PAD",
          "Transfer Pusat (TKD)",
          "Lain-lain Sah"
        ],
        "values": [
          240,
          1660,
          100
        ],
        "unit": " M"
      }
    },
    "options": [
      "Kemandirian fiskal sangat rendah (PAD hanya 12% total APBD dan ketergantungan transfer pusat 83%); solusinya digitalisasi pemungutan pajak hotel/restoran/PBB-P2, optimalisasi aset/BUMD daerah, dan penyederhanaan izin investasi lokal",
      "Kemandirian fiskal sudah sangat tinggi karena total anggaran mencapai Rp2 triliun",
      "Solusi tercepat menaikkan PAD adalah memungut retribusi ilegal di setiap jalan desa dan menaikkan tarif PBB lahan pertanian rakyat 300%",
      "Kabupaten P sebaiknya menolak seluruh Dana Alokasi Umum dari pusat agar rasio PAD otomatis menjadi 100%",
      "Dana transfer pusat merupakan utang jangka pendek daerah yang wajib dikembalikan dengan bunga setiap akhir tahun"
    ],
    "answerIndex": 0,
    "formulaHint": "Rasio PAD terhadap total APBD = 240 ÷ 2.000 = 12% (sangat bergantung transfer pusat). Penguatan PAD sehat = ekstensifikasi/digitalisasi pajak daerah, profesionalisasi BUMD, & iklim usaha.",
    "solution": [
      "PAD Kabupaten P hanya 12% dari APBD sementara 83% bergantung pada Transfer Pusat (tingkat kemandirian fiskal rendah).",
      "Peningkatan PAD berkelanjutan dilakukan dengan menutup kebocoran melalui digitalisasi pajak daerah, mengoptimalkan dividen BUMD/aset daerah, serta memperluas basis ekonomi lewat kemudahan investasi — bukan pungutan memberatkan."
    ]
  },
  {
    "id": "k11-cur-148",
    "conceptKey": "g11:bab6:perbedaan-dau-dak-dan-dbh-dana-perimbangan",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Dana Transfer ke Daerah / TKD)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam Transfer ke Daerah (TKD) APBN terdapat tiga pos utama dana perimbangan: Dana Bagi Hasil (DBH), Dana Alokasi Umum (DAU), dan Dana Alokasi Khusus (DAK). Perbandingan tujuan dan fleksibilitas penggunaan ketiganya yang paling tepat adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Karakteristik DBH, DAU, dan DAK dalam TKD",
      "caption": "Masing-masing instrumen mengatasi ketimpangan fiskal vertikal atau horizontal secara berbeda.",
      "headers": [
        "Instrumen TKD",
        "Dasar Pembagian Utama",
        "Sifat Penggunaan di Daerah"
      ],
      "rows": [
        [
          "DBH",
          "Potensi pajak & SDA penghasil daerah",
          "Mengatasi ketimpangan vertikal pusat–daerah"
        ],
        [
          "DAU",
          "Celah fiskal (kebutuhan − kapasitas daerah)",
          "Pemerataan horizontal; dominan block grant / operasional"
        ],
        [
          "DAK",
          "Prioritas nasional (RSUD, sekolah, jalan)",
          "Specific grant (terikat peruntukan kegiatan tertentu)"
        ]
      ]
    },
    "options": [
      "DAU bersumber 100% dari pinjaman komersial bank daerah dan bukan dari anggaran APBN",
      "DBH mengembalikan sebagian penerimaan pajak/SDA kepada daerah penghasil, DAU memeratakan kemampuan keuangan antardaerah (mengatasi ketimpangan horizontal), dan DAK mendanai proyek fisik/nonfisik spesifik sesuai prioritas nasional",
      "DAK bebas digunakan pemda untuk membiayai perjalanan dinas tanpa syarat, sedangkan DAU hanya untuk daerah penghasil tambang",
      "DBH dibagikan sama rata persis nominalnya ke seluruh kabupaten tanpa mempertimbangkan kontribusi SDA/pajak",
      "Ketiga dana perimbangan tersebut hanya diberikan kepada provinsi yang sudah mengalami surplus PAD besar"
    ],
    "answerIndex": 1,
    "formulaHint": "DBH = bagi hasil daerah penghasil (vertikal); DAU = pemerataan celah fiskal antardaerah (horizontal); DAK = dana terikat kegiatan prioritas nasional (specific grant).",
    "solution": [
      "DBH mengurangi ketimpangan vertikal antara pusat dan daerah penghasil pajak/SDA.",
      "DAU mengurangi ketimpangan horizontal antar daerah kaya dan miskin kapasitas fiskal, sedangkan DAK bersifat spesifik untuk proyek prioritas nasional seperti rehabilitasi sekolah, puskesmas, dan irigasi."
    ]
  },
  {
    "id": "k11-cur-149",
    "conceptKey": "g11:bab6:evaluasi-keberlanjutan-utang-negara-rasio-utang-pdb",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Analisis Rasio Utang Pemerintah & Risiko SBN",
    "source_url": "https://www.bps.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Utang pemerintah suatu negara tercatat Rp8.400 triliun dengan PDB Rp21.000 triliun (rasio utang 40% PDB, di bawah batas UU Keuangan Negara 60% PDB). Namun porsi utang berdenominasi valuta asing naik menjadi 45% dan mayoritas digunakan untuk belanja rutin konsumtif nonproduktif. Evaluasi risiko fiskal yang paling akurat adalah...",
    "options": [
      "Penggunaan utang untuk belanja konsumtif otomatis meningkatkan penerimaan pajak dan menurunkan rasio utang",
      "Batas legal rasio utang negara menurut UU No. 17/2003 adalah maksimal 10% dari PDB",
      "Meskipun rasio utang 40% PDB masih di bawah batas legal 60%, tingginya porsi utang valas memicu kerentanan risiko kurs bila mata uang melemah, dan penggunaan untuk belanja konsumtif melemahkan kapasitas bayar jangka panjang karena tidak menghasilkan pertumbuhan PDB maupun pajak baru",
      "Utang tersebut sepenuhnya bebas risiko karena rasio 40% berada jauh di bawah batas 60% PDB",
      "Meminjam dalam valuta asing selalu lebih aman daripada menerbitkan SBN domestik Rupiah ketika nilai tukar melemah"
    ],
    "answerIndex": 2,
    "formulaHint": "Keberlanjutan utang (debt sustainability) tidak hanya melihat rasio utang/PDB (≤ 60%), tetapi juga struktur mata uang (currency mismatch) dan produktivitas penggunaan utang (belanja modal vs konsumtif).",
    "solution": [
      "Rasio utang = 8.400 ÷ 21.000 = 40% PDB (masih di bawah batas UU 60%), tetapi komposisi valas 45% membuat beban pokok & bunga melonjak tiap kali kurs domestik terdepresiasi.",
      "Utang sehat seharusnya diarahkan pada belanja produktif (infrastruktur, pendidikan, kesehatan) yang mendongkrak PDB & basis pajak masa depan serta mengutamakan pembiayaan SBN domestik."
    ]
  },
  {
    "id": "k11-cur-150",
    "conceptKey": "g11:bab6:politik-anggaran-defisit-surplus-berimbang-dinamis",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Kebijakan Anggaran Surplus, Defisit & Dinamis)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Pemerintah Negara T sedang mengalami perlambatan ekonomi berat disertai penurunan investasi swasta dan kenaikan pengangguran siklikal. Dari pilihan kebijakan penyusunan APBN (Anggaran Defisit, Anggaran Surplus, dan Anggaran Berimbang Statis), manakah strategi anggaran yang paling tepat diterapkan beserta dampaknya terhadap perekonomian?",
    "options": [
      "Kebijakan Anggaran Berimbang Statis yang melarang belanja melebihi penerimaan pajak yang sedang anjlok sehingga belanja publik ikut anjlok (pro-siklikal)",
      "Kebijakan menaikkan tarif seluruh pajak konsumsi untuk memaksa terjadinya surplus anggaran saat daya beli merosot",
      "Kebijakan menunda pengesahan anggaran selama satu tahun agar pengeluaran negara menjadi nol",
      "Kebijakan Anggaran Defisit terukur (Belanja > Pendapatan) untuk memberi suntikan permintaan agregat guna menggerakkan sektor riil dan menyerap pengangguran siklikal, dibiayai utang domestik produktif",
      "Kebijakan Anggaran Surplus ketat dengan memotong belanja 30% agar negara menumpuk kas menganggur di tengah resesi"
    ],
    "answerIndex": 3,
    "formulaHint": "Anggaran Defisit dipakai saat resesi/lesu (counter-cyclical); Anggaran Surplus dipakai saat booming/inflasi tinggi untuk mendinginkan ekonomi.",
    "solution": [
      "Saat resesi, penerimaan pajak turun alami; jika memaksakan anggaran berimbang/surplus, belanja negara harus dipangkas tajam yang justru memperparah resesi (pro-cyclical).",
      "Anggaran Defisit terukur (counter-cyclical) menyuntikkan daya beli dan investasi publik untuk memulihkan ekonomi dan lapangan kerja."
    ]
  },
  {
    "id": "k11-cur-151",
    "conceptKey": "g11:bab6:dampak-kenaikan-harga-minyak-dunia-icp-pada-apbn",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Sensitivitas Asumsi Makro APBN (Harga Minyak ICP)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "APBN disusun menggunakan asumsi harga minyak mentah Indonesia (ICP) sebesar USD 80/barel. Di tengah tahun, harga minyak dunia melonjak ke USD 105/barel sementara status Indonesia adalah negara pengimpor neto (net importer) BBM dengan skema subsidi energi terbuka. Dampak bersih yang paling mungkin terjadi pada postur APBN adalah...",
    "options": [
      "Defisit APBN otomatis berubah menjadi surplus besar karena Indonesia mengekspor 90% minyak mentah tanpa mengimpor BBM",
      "Kenaikan harga minyak dunia sama sekali tidak memengaruhi sisi pendapatan maupun belanja APBN",
      "Belanja subsidi BBM dan LPG langsung turun menjadi nol rupiah ketika harga minyak dunia menembus USD 105/barel",
      "Seluruh asumsi makro APBN tidak boleh disesuaikan meskipun terjadi lonjakan harga energi ekstrem di tengah tahun",
      "Pendapatan PNBP migas memang naik, tetapi pembengkakan belanja subsidi dan kompensasi energi (BBM/LPG) naik jauh lebih besar sehingga berpotensi melebarkan defisit APBN bila tidak direalokasi"
    ],
    "answerIndex": 4,
    "formulaHint": "Sebagai net importer BBM dengan subsidi harga jual tetap, kenaikan ICP menaikkan PNBP migas tetapi melonjakkan beban subsidi/kompensasi energi jauh lebih besar → tekanan defisit APBN.",
    "solution": [
      "Meskipun PNBP dan PPh migas meningkat saat ICP naik ke USD 105/barel, volume impor BBM/LPG Indonesia lebih besar dari ekspor minyak mentahnya.",
      "Akibatnya, selisih harga keekonomian terhadap harga jual bersubsidi membengkak drastis, menuntut realokasi belanja atau penyesuaian APBN-Perubahan (APBN-P) untuk menjaga defisit tetap aman."
    ]
  },
  {
    "id": "k11-cur-152",
    "conceptKey": "g11:bab6:sbn-ritel-ori-sbr-sukuk-sebagai-pembiayaan-apbn",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Pembiayaan Defisit melalui SBN Ritel)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah secara rutin menerbitkan Surat Berharga Negara (SBN) Ritel seperti ORI, SBR, dan Sukuk Ritel dalam denominasi Rupiah mulai dari Rp1 juta yang dapat dibeli langsung oleh warga negara Indonesia. Keuntungan makroekonomi utama dari strategi pembiayaan defisit APBN melalui SBN Ritel domestik dibandingkan utang luar negeri valas adalah...",
    "options": [
      "Memperdalam basis investor domestik sehingga mengurangi ketergantungan pada modal asing yang mudah kabur (capital outflow), meniadakan risiko selisih kurs valas bagi APBN, dan mengalirkan pembayaran kupon bunga kembali ke masyarakat dalam negeri",
      "Membebaskan pemerintah dari kewajiban membayar pokok maupun imbal hasil kepada pembeli SBN Ritel",
      "Menghilangkan peran pajak sebagai sumber pendapatan utama negara dalam struktur APBN",
      "Menjadikan pembeli SBN Ritel sebagai pemilik sah seluruh gedung kementerian negara",
      "Membuat suku bunga utang negara menjadi sama dengan nol persen setiap tahun"
    ],
    "answerIndex": 0,
    "formulaHint": "SBN Ritel domestik (Rupiah) → bebas risiko kurs, tahan guncangan arus modal asing, mendidik inklusi investasi warga, dan kupon beredar di ekonomi domestik.",
    "solution": [
      "Pembiayaan dalam Rupiah melalui warga domestik melindungi APBN dari risiko depresiasi nilai tukar dan mengurangi kerentanan penarikan mendadak investor asing.",
      "Selain itu, imbal hasil/kupon yang dibayar pemerintah tetap berputar di dalam perekonomian nasional."
    ]
  },
  {
    "id": "k11-cur-153",
    "conceptKey": "g11:bab6:dampak-realokasi-belanja-apbd-belanja-pegawai-vs-modal",
    "grade": 11,
    "chapter": "Bab 6: APBN & APBD",
    "subchapter_code": "11.05.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Kualitas Struktur Belanja APBD Daerah",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Struktur belanja APBD suatu kabupaten menunjukkan porsi Belanja Pegawai dan Operasional Birokrasi mencapai 64% dari total belanja, sementara Belanja Modal (pembangunan jalan usaha tani, irigasi, pasar, dan sekolah) hanya 9%. Mengacu UU HKPD (Hubungan Keuangan antara Pemerintah Pusat dan Pemerintahan Daerah) yang membatasi belanja pegawai maksimal 30% dan mengarahkan belanja infrastruktur publik minimal 40%, konsekuensi ekonomi bila ketimpangan struktur belanja tersebut dibiarkan adalah...",
    "options": [
      "UU HKPD mewajibkan daerah menghabiskan minimal 70% anggaran APBD untuk perjalanan dinas dan rapat",
      "APBD gagal menciptakan efek pengganda ekonomi (multiplier) jangka panjang karena mayoritas anggaran habis membiayai rutinitas birokrasi, sehingga infrastruktur rusak menghambat investasi dan pertumbuhan PDRB daerah",
      "Porsi belanja pegawai 64% otomatis mempercepat pembangunan jalan raya dan jaringan irigasi desa",
      "Menurunkan belanja modal hingga 0% merupakan cara terbaik meningkatkan produktivitas petani lokal",
      "Struktur belanja APBD tidak berpengaruh terhadap daya saing iklim usaha maupun pertumbuhan ekonomi daerah"
    ],
    "answerIndex": 1,
    "formulaHint": "Belanja Modal/Infrastruktur publik memperbesar kapasitas produksi jangka panjang & menarik investasi swasta; dominasi belanja rutin birokrasi menghambat pertumbuhan daerah.",
    "solution": [
      "Belanja pegawai yang membengkak hingga 64% menyisakan ruang fiskal sangat sempit (9%) untuk belanja modal infrastruktur yang langsung dirasakan rakyat dan pelaku usaha.",
      "Reformasi anggaran sesuai UU HKPD (belanja pegawai ≤ 30%, infrastruktur publik ≥ 40%) bertujuan meningkatkan kualitas pelayanan publik dan mendorong pertumbuhan PDRB daerah."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Struktur Belanja APBD Kabupaten vs Amanat Batas UU HKPD (%)",
      "caption": "Belanja pegawai aktual jauh melampaui batas maksimal 30%, sementara belanja modal tertinggal.",
      "data": {
        "labels": [
          "Pegawai Aktual",
          "Batas UU HKPD",
          "Modal Aktual",
          "Target Min Modal"
        ],
        "values": [
          64,
          30,
          9,
          40
        ],
        "unit": "%"
      }
    }
  },
  {
    "id": "k11-cur-154",
    "conceptKey": "g11:bab7:hitung-pph-21-uu-hpp-lapisan-progresif-k1",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan PPh Pasal 21 Progresif UU HPP",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Pak Arman (berstatus menikah dengan 1 tanggungan anak / K/1, memiliki NPWP) memperoleh penghasilan neto setahun sebesar Rp163.000.000. Mengacu tarif PPh Orang Pribadi UU HPP pada tabel berikut (PTKP K/1 = Rp54.000.000 + Rp4.500.000 + Rp4.500.000 = Rp63.000.000), berapakah PPh terutang Pak Arman dalam setahun?",
    "media": {
      "type": "table",
      "title": "Lapisan Tarif Progresif PPh Orang Pribadi (UU HPP No. 7/2021)",
      "caption": "PKP = Penghasilan Neto Setahun − PTKP.",
      "headers": [
        "Lapisan Penghasilan Kena Pajak (PKP)",
        "Tarif PPh"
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
      "Rp18.450.000 per tahun karena PPh dihitung langsung dari penghasilan neto tanpa dikurangi PTKP",
      "Rp10.000.000 per tahun (5% × Rp50 juta + 15% × Rp50 juta)",
      "Rp9.000.000 per tahun (5% × Rp60 juta + 15% × Rp40 juta)",
      "Rp15.000.000 per tahun karena seluruh PKP Rp100 juta langsung dikalikan tarif 15%",
      "Rp5.000.000 per tahun karena seluruh PKP cukup dikenakan tarif lapisan pertama 5%"
    ],
    "answerIndex": 2,
    "formulaHint": "PKP = Rp163 jt − Rp63 jt = Rp100 jt. Lapis 1 (s.d. Rp60 jt) × 5% = Rp3 jt; Lapis 2 (sisa Rp40 jt) × 15% = Rp6 jt.",
    "solution": [
      "Hitung PKP = Penghasilan Neto − PTKP (K/1) = Rp163.000.000 − Rp63.000.000 = Rp100.000.000.",
      "Lapisan 1 (UU HPP batas Rp60 juta): 5% × Rp60.000.000 = Rp3.000.000.",
      "Lapisan 2 (sisa Rp100 jt − Rp60 jt = Rp40 juta): 15% × Rp40.000.000 = Rp6.000.000.",
      "Total PPh terutang setahun = Rp3.000.000 + Rp6.000.000 = Rp9.000.000."
    ]
  },
  {
    "id": "k11-cur-155",
    "conceptKey": "g11:bab7:hitung-pph-21-dari-gaji-bruto-biaya-jabatan-tk0",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Perhitungan PPh 21 Pegawai Tetap)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Sinta (belum menikah dan tanpa tanggungan / TK/0, PTKP = Rp54.000.000) bekerja sebagai pegawai tetap dengan gaji bruto Rp10.000.000/bulan. Biaya jabatan yang diperkenankan sebesar 5% dari bruto (maksimal Rp500.000/bulan) dan iuran pensiun yang dibayar sendiri Rp100.000/bulan. Berapakah PPh Pasal 21 terutang Sinta per tahun menurut UU HPP?",
    "options": [
      "Rp6.000.000 per tahun karena gaji bruto setahun Rp120 juta langsung dikalikan tarif 5%",
      "Rp3.000.000 per tahun karena PKP Sinta tepat Rp60.000.000",
      "Rp8.820.000 per tahun karena seluruh PKP dikalikan tarif 15%",
      "Rp2.940.000 per tahun (PKP Rp58.800.000 seluruhnya masuk lapisan 5%)",
      "Rp3.300.000 per tahun karena biaya jabatan dan iuran pensiun tidak boleh menjadi pengurang bruto"
    ],
    "answerIndex": 3,
    "formulaHint": "Neto/bln = Bruto − Biaya Jabatan (5%, maks 500 rb) − Iuran Pensiun; Neto/thn = 12 × Neto/bln; PKP = Neto/thn − PTKP.",
    "solution": [
      "Biaya jabatan/bulan = 5% × Rp10.000.000 = Rp500.000 (tepat di batas maksimal Rp500.000).",
      "Penghasilan neto/bulan = Rp10.000.000 − Rp500.000 − Rp100.000 = Rp9.400.000 → Neto setahun = 12 × Rp9.400.000 = Rp112.800.000.",
      "PKP = Rp112.800.000 − Rp54.000.000 = Rp58.800.000 (masih ≤ Rp60 juta sehingga seluruhnya kena 5%).",
      "PPh 21 setahun = 5% × Rp58.800.000 = Rp2.940.000."
    ]
  },
  {
    "id": "k11-cur-156",
    "conceptKey": "g11:bab7:dampak-perluasan-lapisan-5-persen-uu-hpp-50-ke-60-juta",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Reformasi Tarif Progresif UU HPP bagi Pekerja Menengah",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "UU HPP memperlebar batas lapisan tarif terendah 5% PPh Orang Pribadi dari semula Rp50 juta menjadi Rp60 juta, sekaligus menambahkan lapisan tarif tertinggi baru 35% untuk PKP di atas Rp5 miliar. Evaluasi dampak keadilan fiskal dan penghematan pajak bagi wajib pajak dengan PKP Rp80 juta/tahun dibandingkan aturan lama adalah...",
    "options": [
      "Wajib pajak ber-PKP Rp80 juta membayar pajak lebih mahal Rp1.000.000/tahun akibat kenaikan lapisan tertinggi",
      "Tidak ada perubahan pajak sama sekali bagi wajib pajak ber-PKP Rp80 juta karena PKP-nya di atas Rp60 juta",
      "Wajib pajak ber-PKP di atas Rp5 miliar terkena tarif 35% atas seluruh penghasilan brutonya sejak rupiah pertama",
      "Perubahan UU HPP menghapuskan hak PTKP bagi seluruh pekerja berpenghasilan di bawah Rp100 juta",
      "Wajib pajak ber-PKP Rp80 juta menghemat Rp1.000.000/tahun (dari Rp7 juta turun ke Rp6 juta) karena Rp10 juta bagian PKP-nya turun tarif dari 15% ke 5%, sementara tambahan lapisan 35% meningkatkan progresivitas dan keadilan vertikal"
    ],
    "answerIndex": 4,
    "formulaHint": "Aturan lama (PKP 80 jt): 5%×50jt + 15%×30jt = 2,5jt + 4,5jt = Rp7 jt. UU HPP (PKP 80 jt): 5%×60jt + 15%×20jt = 3jt + 3jt = Rp6 jt → hemat Rp1 juta.",
    "solution": [
      "Hitung PPh aturan lama (batas 5% di Rp50 jt): (5% × Rp50 jt) + (15% × Rp30 jt) = Rp2,5 jt + Rp4,5 jt = Rp7.000.000.",
      "Hitung PPh UU HPP (batas 5% di Rp60 jt): (5% × Rp60 jt) + (15% × Rp20 jt) = Rp3,0 jt + Rp3,0 jt = Rp6.000.000 (hemat Rp1.000.000).",
      "Secara kebijakan, pelebaran bracket 5% meringankan kelas menengah bawah sementara lapisan 35% (> Rp5 miliar) memperkuat keadilan vertikal (ability-to-pay principle)."
    ]
  },
  {
    "id": "k11-cur-157",
    "conceptKey": "g11:bab7:pph-final-umkm-0-5-persen-batas-omzet-bebas-500-juta",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Insentif PPh Final UMKM 0,5% (UU HPP)",
    "source_url": "https://ojk.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Berdasarkan ketentuan UU HPP, Wajib Pajak Orang Pribadi pelaku UMKM dengan omzet di bawah Rp4,8 miliar/tahun mendapat fasilitas bebas PPh Final atas bagian omzet sampai Rp500.000.000/tahun, dan baru dikenakan tarif PPh Final 0,5% atas kelebihan omzet di atas Rp500.000.000. Jika toko kue milik Bu Lina mencatat total omzet setahun Rp900.000.000, berapakah PPh Final terutang Bu Lina setahun?",
    "options": [
      "Rp2.000.000 (0,5% × kelebihan omzet Rp400.000.000)",
      "Rp4.500.000 (0,5% × seluruh omzet Rp900.000.000)",
      "Rp2.500.000 (0,5% × Rp500.000.000)",
      "Rp0 karena omzetnya masih di bawah batas Rp4,8 miliar",
      "Rp20.000.000 (5% × kelebihan omzet Rp400.000.000)"
    ],
    "answerIndex": 0,
    "formulaHint": "Omzet kena pajak = Rp900 juta − Rp500 juta (batas bebas WP OP UMKM UU HPP) = Rp400 juta; PPh Final = 0,5% × Rp400 juta.",
    "solution": [
      "Hitung omzet di atas batas bebas pajak WP OP UMKM: Rp900.000.000 − Rp500.000.000 = Rp400.000.000.",
      "Kalikan dengan tarif PPh Final UMKM 0,5%: 0,005 × Rp400.000.000 = Rp2.000.000/tahun.",
      "Insentif ini melindungi pelaku usaha mikro dan mendorong UMKM kecil tetap patuh pajak tanpa terbebani."
    ]
  },
  {
    "id": "k11-cur-158",
    "conceptKey": "g11:bab7:hitung-pbb-p2-njop-njoptkp-tarif-daerah",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Perhitungan PBB-P2)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pak Hendra memiliki sebidang tanah seluas 300 m² dengan NJOP Rp2.000.000/m² dan bangunan rumah seluas 150 m² dengan NJOP Rp2.400.000/m² di Kota M. Peraturan daerah menetapkan NJOPTKP sebesar Rp10.000.000 dan tarif PBB-P2 sebesar 0,2% dari NJOP Kena Pajak (skema langsung NJOP − NJOPTKP sesuai Perda). Berapakah PBB-P2 terutang Pak Hendra per tahun?",
    "media": {
      "type": "table",
      "title": "Rincian Objek Pajak Bumi dan Bangunan Pak Hendra",
      "caption": "NJOPTKP = Rp10.000.000; Tarif PBB-P2 Kota M = 0,2%.",
      "headers": [
        "Objek PBB",
        "Luas",
        "NJOP per m²",
        "Total NJOP"
      ],
      "rows": [
        [
          "Tanah (Bumi)",
          "300 m²",
          "Rp2.000.000",
          "Rp600.000.000"
        ],
        [
          "Bangunan Rumah",
          "150 m²",
          "Rp2.400.000",
          "Rp360.000.000"
        ]
      ]
    },
    "options": [
      "Rp3.800.000 per tahun",
      "Rp1.900.000 per tahun",
      "Rp1.920.000 per tahun",
      "Rp1.180.000 per tahun",
      "Rp950.000 per tahun"
    ],
    "answerIndex": 1,
    "formulaHint": "Total NJOP = NJOP Tanah + NJOP Bangunan; NJOP Kena Pajak = Total NJOP − NJOPTKP; PBB = Tarif × NJOP Kena Pajak.",
    "solution": [
      "Hitung Total NJOP = (300 × Rp2.000.000) + (150 × Rp2.400.000) = Rp600.000.000 + Rp360.000.000 = Rp960.000.000.",
      "Kurangi NJOPTKP = Rp960.000.000 − Rp10.000.000 = Rp950.000.000.",
      "PBB-P2 terutang = 0,2% × Rp950.000.000 = 0,002 × Rp950.000.000 = Rp1.900.000."
    ]
  },
  {
    "id": "k11-cur-159",
    "conceptKey": "g11:bab7:mekanisme-pajak-masukan-keluaran-ppn-11-persen",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan PPN Keluaran vs PPN Masukan (PKP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "PT Elektronik Karya (Pengusaha Kena Pajak / PKP) pada bulan Juni membeli bahan baku komponen senilai Rp400.000.000 (sebelum PPN 11%) dari pemasok PKP, lalu merakit dan menjual seluruh produk jadinya ke distributor senilai Rp650.000.000 (sebelum PPN 11%). Berapakah besar PPN Kurang Bayar yang wajib disetor PT Elektronik Karya ke kas negara bulan tersebut dan mengapa sistem pengkreditan ini mencegah pajak berganda?",
    "options": [
      "PPN Lebih Bayar Rp27.500.000 karena nilai penjualan lebih besar daripada pembelian bahan baku",
      "PPN wajib setor Rp44.000.000 sesuai nilai pembelian bahan baku awal perusahaan",
      "PPN Kurang Bayar Rp27.500.000 (PPN Keluaran Rp71,5 jt − PPN Masukan Rp44 jt), tepat 11% dari nilai tambah Rp250 juta sehingga mencegah pemajakan berulang atas bahan baku",
      "PPN wajib setor Rp71.500.000 karena PPN Masukan dari pembelian bahan baku tidak boleh dikreditkan",
      "PPN wajib setor Rp115.500.000 karena PPN Masukan dan PPN Keluaran harus dijumlahkan bersama"
    ],
    "answerIndex": 2,
    "formulaHint": "PPN Masukan = 11% × Pembelian; PPN Keluaran = 11% × Penjualan; PPN disetor = PPN Keluaran − PPN Masukan = 11% × Nilai Tambah.",
    "solution": [
      "PPN Masukan (dibayar saat beli bahan baku) = 11% × Rp400.000.000 = Rp44.000.000.",
      "PPN Keluaran (dipungut saat jual ke distributor) = 11% × Rp650.000.000 = Rp71.500.000.",
      "PPN Kurang Bayar yang disetor ke negara = Rp71.500.000 − Rp44.000.000 = Rp27.500.000 (tepat 11% dari nilai tambah Rp250 juta, sehingga tidak ada pajak berganda / cascading tax)."
    ]
  },
  {
    "id": "k11-cur-160",
    "conceptKey": "g11:bab7:ppnbm-barang-mewah-dan-ppn-pengecualian-bahan-pokok",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: PPN, PPnBM & Keadilan Konsumsi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Mengapa dalam sistem perpajakan Indonesia bahan kebutuhan pokok seperti beras, gabah, daging segar, dan layanan pendidikan-kesehatan dasar dibebaskan dari PPN, sedangkan mobil sport mewah dan kapal pesiar justru dikenakan PPN 11% ditambah PPnBM (Pajak Penjualan atas Barang Mewah) hingga puluhan persen?",
    "options": [
      "Karena PPnBM dikenakan berulang kali pada setiap rantai grosir dan eceran agar harganya naik terus-menerus",
      "Karena konsumsi mobil mewah merupakan kebutuhan primer bagi sebagian besar penduduk Indonesia",
      "Karena pembebasan PPN bahan pokok bertujuan meningkatkan impor beras dan daging dari luar negeri",
      "Untuk menetralkan sifat regresif PPN terhadap keluarga berpenghasilan rendah (yang menghabiskan porsi besar pendapatannya untuk pangan) sekaligus menjalankan fungsi regulerend dan keadilan pembebanan pada konsumsi mewah",
      "Karena harga bahan pokok terlalu murah sehingga biaya administrasi pemungutan pajaknya tidak menghasilkan angka bulat"
    ],
    "answerIndex": 3,
    "formulaHint": "PPN bertarif tunggal (proporsional) cenderung regresif terhadap pendapatan → pembebasan barang pokok melindungi kelompok bawah, sementara PPnBM (sekali pungut di produsen/impor) membebani konsumsi mewah.",
    "solution": [
      "Rumah tangga miskin membelanjakan hampir seluruh pendapatannya untuk kebutuhan pokok; membebaskan PPN pangan, pendidikan, dan kesehatan menjaga daya beli mereka dan mengurangi efek regresif pajak konsumsi.",
      "Sementara PPnBM (dipungut satu kali pada tingkat pabrikan atau impor) mengendalikan pola konsumsi mewah serta memperkuat keadilan pembebanan pajak."
    ]
  },
  {
    "id": "k11-cur-161",
    "conceptKey": "g11:bab7:perbedaan-pajak-langsung-vs-tidak-langsung-insidensi",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Klasifikasi Pajak Langsung, Pajak Tidak Langsung & Pajak Daerah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan lima jenis pungutan pajak berikut: (1) PPh Pasal 21 Karyawan, (2) Pajak Pertambahan Nilai (PPN), (3) Cukai Minuman Beralkohol/Rokok, (4) Pajak Kendaraan Bermotor (PKB), dan (5) Bea Masuk Impor. Pasangan yang merupakan PAJAK TIDAK LANGSUNG (bebannya dapat digeserkan kepada konsumen akhir) sekaligus dipungut oleh PEMERINTAH PUSAT adalah...",
    "options": [
      "(1) PPh Pasal 21 dan (4) Pajak Kendaraan Bermotor",
      "(1) PPh Pasal 21, (2) PPN, dan (4) Pajak Kendaraan Bermotor",
      "(3) Cukai dan (4) Pajak Kendaraan Bermotor",
      "Seluruh lima jenis pajak tersebut karena semuanya dipungut oleh pemerintah provinsi",
      "(2) PPN, (3) Cukai, dan (5) Bea Masuk Impor"
    ],
    "answerIndex": 4,
    "formulaHint": "Pajak Langsung = ditanggung sendiri wajib pajak (PPh, PBB, PKB); Pajak Tidak Langsung = beban bisa dialihkan ke pembeli (PPN, PPnBM, Cukai, Bea Masuk). PKB adalah pajak daerah provinsi.",
    "solution": [
      "PPN (2), Cukai (3), dan Bea Masuk (5) seluruhnya dikelola Pemerintah Pusat (DJP & DJBC Kemenkeu) dan bebannya dapat diteruskan ke dalam harga jual barang yang dibayar konsumen akhir (pajak tidak langsung).",
      "PPh Pasal 21 (1) adalah pajak langsung pusat, sedangkan PKB (4) adalah pajak langsung daerah provinsi."
    ]
  },
  {
    "id": "k11-cur-162",
    "conceptKey": "g11:bab7:perbandingan-tarif-progresif-proporsional-degresif-regresif",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Struktur Tarif Pajak)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menampilkan dua skema pemungutan pajak (Skema X dan Skema Y) pada tiga tingkat dasar pengenaan pajak. Analisis jenis struktur tarif Skema X dan Skema Y beserta dampaknya terhadap ketimpangan pendapatan adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Beban Pajak pada Skema Tarif X vs Skema Tarif Y",
      "caption": "Hitung persentase pajak efektif = (Pajak Dibayar ÷ Dasar Pajak) × 100%.",
      "headers": [
        "Dasar Pengenaan Pajak",
        "Pajak Skema X",
        "Pajak Skema Y"
      ],
      "rows": [
        [
          "Rp50.000.000",
          "Rp5.000.000 (10%)",
          "Rp7.500.000 (15%)"
        ],
        [
          "Rp100.000.000",
          "Rp10.000.000 (10%)",
          "Rp12.000.000 (12%)"
        ],
        [
          "Rp200.000.000",
          "Rp20.000.000 (10%)",
          "Rp18.000.000 (9%)"
        ]
      ]
    },
    "options": [
      "Skema X bertarif Proporsional (persentase tetap 10% di semua lapisan), sedangkan Skema Y bertarif Degresif (persentase menurun 15% → 12% → 9% saat dasar pajak naik) yang bersifat tidak adil bagi kelompok berpenghasilan rendah",
      "Skema X bertarif Tetap (nominal sama) dan Skema Y bertarif Progresif karena nominal pajaknya naik dari Rp7,5 jt ke Rp18 jt",
      "Skema X bertarif Degresif dan Skema Y bertarif Proporsional",
      "Skema Y paling efektif mempersempit ketimpangan karena persentase pajak bagi orang kaya lebih kecil",
      "Kedua skema merupakan tarif Progresif karena jumlah rupiah pajak sama-sama meningkat saat pendapatan bertambah"
    ],
    "answerIndex": 0,
    "formulaHint": "Lihat PERSENTASE tarifnya: Proporsional = % tetap (10%→10%→10%); Progresif = % naik; Degresif = % turun (15%→12%→9%) walau rupiah naik.",
    "solution": [
      "Pada Skema X, persentase pajak selalu tetap 10% di seluruh tingkat penghasilan → Tarif Proporsional (seperti PPN).",
      "Pada Skema Y, meskipun rupiah pajak naik, persentasenya justru turun dari 15% → 12% → 9% → Tarif Degresif (regresif secara efektif terhadap penghasilan, membebani kelompok bawah lebih berat secara proporsional)."
    ]
  },
  {
    "id": "k11-cur-163",
    "conceptKey": "g11:bab7:empat-asas-pemungutan-pajak-adam-smith-four-maxims",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Evaluasi Four Maxims Adam Smith dalam Sistem Pajak",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Penerapan sistem e-Filing, e-Billing, dan pemotongan PPh Pasal 21 langsung saat karyawan menerima gaji bulanan (Pay-As-You-Earn) membuat biaya administrasi pemungutan negara sangat hemat sekaligus memudahkan karyawan melapor tanpa antre berhari-hari dan tahu persis jadwal serta rumus tarifnya. Prinsip pemungutan pajak menurut Adam Smith (Four Maxims) yang diwujudkan secara simultan oleh reformasi digital tersebut adalah...",
    "options": [
      "Asas Retribusi Langsung karena setiap wajib pajak menerima barang fisik senilai setoran PPh-nya di loket",
      "Asas Certainty (kepastian hukum tarif & jadwal), Convenience of Payment (kemudahan waktu bayar saat menerima penghasilan), dan Efficiency/Economy (biaya pemungutan rendah dibanding hasil pajak)",
      "Hanya Asas Domisili dan Asas Kebangsaan untuk wajib pajak luar negeri",
      "Asas Retroaktif agar aturan pajak baru dapat menagih denda mundur sepuluh tahun ke belakang",
      "Asas Kerahasiaan Tarif supaya wajib pajak tidak mengetahui berapa persen penghasilannya dipotong"
    ],
    "answerIndex": 1,
    "formulaHint": "Four Maxims Adam Smith: Equality (keadilan), Certainty (kepastian hukum), Convenience (kemudahan saat menerima uang), dan Economy/Efficiency (biaya pungut rendah).",
    "solution": [
      "Aturan tarif/jadwal yang jelas memenuhi asas Certainty; pemotongan saat gajian dan pelaporan daring e-Filing memenuhi asas Convenience of Payment.",
      "Digitalisasi yang memangkas biaya operasional pengumpulan pajak dibanding total penerimaan mewujudkan asas Economy/Efficiency."
    ]
  },
  {
    "id": "k11-cur-164",
    "conceptKey": "g11:bab7:analisis-tax-ratio-rendah-dan-reformasi-coretax-djp",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Tax Ratio Indonesia & Strategi Ekstensifikasi Pajak",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Grafik batang berikut membandingkan Rasio Pajak terhadap PDB (Tax Ratio) Indonesia (~10,3%) dengan rata-rata negara ASEAN (~14%) dan negara OECD (~34%). Penyebab struktural rendahnya tax ratio Indonesia dan solusi reformasi paling berkelanjutan tanpa mematikan UMKM adalah...",
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Rasio Pajak terhadap PDB (Tax Ratio, %)",
      "caption": "Tax Ratio = (Total Penerimaan Perpajakan ÷ PDB Nominal) × 100%.",
      "data": {
        "labels": [
          "Indonesia",
          "Rata-rata ASEAN",
          "Rata-rata OECD"
        ],
        "values": [
          10.3,
          14,
          34
        ],
        "unit": "%"
      }
    },
    "options": [
      "Solusi paling tepat adalah membebankan seluruh kekurangan pajak hanya kepada pegawai bergaji UMR yang sudah rutin dipotong",
      "Tax ratio Indonesia rendah karena seluruh perusahaan besar telah membayar pajak 100% melebihi tarif undang-undang",
      "Dipicu besarnya sektor informal (shadow economy), tingkat kepatuhan pelaporan yang belum merata, serta banyaknya fasilitas pengecualian; solusinya integrasi NIK-NPWP, digitalisasi Core Tax System untuk ekstensifikasi basis pajak (memperluas jumlah pembayar patuh), dan penegakan hukum penghindaran pajak korporasi besar",
      "Dipicu terlalu rendahnya tarif PPh tertinggi; solusinya menaikkan PPN menjadi 30% untuk semua barang pokok besok pagi",
      "Tax ratio rendah berarti ekonomi Indonesia tidak membutuhkan pendapatan pajak untuk membiayai APBN"
    ],
    "answerIndex": 2,
    "formulaHint": "Menaikkan tax ratio secara sehat mengutamakan EKSTENSIFIKASI (memperluas basis wajib pajak & mengintegrasikan ekonomi informal/digital) ketimbang terus memeras wajib pajak patuh yang sama.",
    "solution": [
      "Besarnya sektor informal dan celah penghindaran pajak (tax avoidance/evasion) membuat banyak aktivitas ekonomi belum terekam dalam basis pajak.",
      "Integrasi data NIK-NPWP, pembaruan sistem Core Tax DJP, dan pengawasan kepatuhan wajib pajak besar memperluas basis pajak secara adil tanpa mencekik UMKM mikro."
    ]
  },
  {
    "id": "k11-cur-165",
    "conceptKey": "g11:bab7:fungsi-regulerend-pajak-cukai-rokok-dan-pajak-karbon",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Fungsi Budgetair vs Fungsi Regulerend)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pemerintah menerapkan dua instrumen sekaligus: (1) pajak karbon atas emisi berlebih pembangkit listrik tenaga batu bara, dan (2) pembebasan bea masuk serta PPnBM 0% untuk kendaraan listrik berbasis baterai. Analisis fungsi utama perpajakan yang sedang dijalankan pemerintah pada kedua kebijakan tersebut adalah...",
    "options": [
      "Fungsi Retribusi Langsung karena setiap pengguna jalan tol membayar pajak karbon per kilometer",
      "Fungsi Stabilisasi Kurs karena pajak karbon langsung ditetapkan oleh Bank Indonesia",
      "Pelanggaran asas kesetaraan pajak karena pajak dilarang digunakan untuk tujuan perlindungan lingkungan",
      "Fungsi Regulerend (mengatur), karena instrumen pajak dan insentif pajak dipakai untuk mengubah perilaku industri/konsumen menuju energi bersih dan menekan eksternalitas negatif emisi karbon",
      "Murni Fungsi Budgetair karena pembebasan pajak 0% kendaraan listrik langsung mendatangkan setoran kas terbesar hari itu juga"
    ],
    "answerIndex": 3,
    "formulaHint": "Fungsi Budgetair = mengumpulkan dana mengisi kas negara; Fungsi Regulerend = alat pengatur perilaku sosial-ekonomi (pajak tinggi untuk barang negatif, insentif/bebas pajak untuk sektor prioritas).",
    "solution": [
      "Pajak karbon memberi disinsentif bagi emisi polutan tinggi, sementara insentif PPnBM 0% kendaraan listrik memberi dorongan adopsi teknologi ramah lingkungan.",
      "Penggunaan pajak maupun keringanan pajak untuk mengarahkan perilaku ekonomi masyarakat merupakan esensi Fungsi Regulerend."
    ]
  },
  {
    "id": "k11-cur-166",
    "conceptKey": "g11:bab7:sistem-pemungutan-self-assessment-vs-official-withholding",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Analisis Sistem Pemungutan Pajak di Indonesia",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Indonesia mengombinasikan tiga sistem pemungutan pajak: Self Assessment, Official Assessment, dan Withholding System. Pasangan contoh penerapan nyata ketiganya yang paling tepat di Indonesia adalah...",
    "options": [
      "Self Assessment: Pemda menerbitkan tagihan PBB; Official Assessment: karyawan menghitung sendiri potongan pajaknya; Withholding System: warga membayar pajak ke bank sentral",
      "Self Assessment hanya berlaku bagi wajib pajak luar negeri, sedangkan seluruh warga lokal memakai Official Assessment penuh",
      "Withholding System berarti wajib pajak bebas menunda pembayaran pajak selama lima tahun tanpa sanksi",
      "Official Assessment membuat wajib pajak tidak perlu memiliki nomor identitas perpajakan",
      "Self Assessment: Wajib Pajak menghitung, menyetor, dan melapor sendiri SPT Tahunan PPh; Official Assessment: fiskus/Pemda menetapkan besaran PBB-P2 melalui SPPT; Withholding System: bendahara perusahaan memotong PPh Pasal 21 dari gaji karyawan"
    ],
    "answerIndex": 4,
    "formulaHint": "Self Assessment = WP aktif hitung-bayar-lapor sendiri (PPh/PPN); Official = fiskus tetapkan pajak (SPPT PBB); Withholding = pihak ketiga memotong/memungut (bendahara potong PPh 21).",
    "solution": [
      "Pelaporan SPT Tahunan PPh memberi kepercayaan kepada Wajib Pajak menghitung, membayar, dan melaporkan pajaknya sendiri (Self Assessment).",
      "Penetapan SPPT PBB-P2 oleh otoritas daerah adalah Official Assessment, dan pemotongan PPh 21 oleh pemberi kerja/bendahara adalah Withholding System."
    ]
  },
  {
    "id": "k11-cur-167",
    "conceptKey": "g11:bab7:kurva-laffer-hubungan-tarif-pajak-dan-penerimaan-negara",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan di Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Kurva Laffer (Tarif Optimal vs Penghindaran Pajak)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Grafik Kurva Laffer berikut menggambarkan hubungan antara tingkat tarif pajak (%) pada sumbu horizontal dan total penerimaan pajak negara pada sumbu vertikal. Apabila suatu negara berada jauh di sebelah kanan titik puncak optimal t* (tarif pajak penghasilan sudah ekstrem di 75%), mengapa menaikkan tarif lebih tinggi lagi ke 85% justru dapat MENURUNKAN total penerimaan pajak negara?",
    "media": {
      "type": "chart_line",
      "title": "Ilustrasi Kurva Laffer: Tarif Pajak (%) vs Penerimaan Pajak (Rp T)",
      "caption": "Penerimaan pajak mencapai puncak di tarif optimal t* (50%), lalu turun pada tarif ekstrem.",
      "data": {
        "labels": [
          "0%",
          "25%",
          "50% (t*)",
          "75%",
          "100%"
        ],
        "values": [
          0,
          750,
          1000,
          700,
          0
        ],
        "unit": " T",
        "yLabel": "Penerimaan (Rp T)"
      }
    },
    "options": [
      "Karena tarif ekstrem di atas titik optimal menurunkan insentif bekerja/berinvestasi secara tajam dan memicu pelarian modal serta penghindaran pajak ke ekonomi bayangan, sehingga basis pajak menyusut lebih cepat daripada kenaikan tarif",
      "Karena pada tarif 85% masyarakat otomatis memperoleh pendapatan dua kali lipat lebih tinggi",
      "Karena penerimaan pajak negara selalu maksimal tepat saat tarif pajak ditetapkan sebesar 100%",
      "Karena Kurva Laffer membuktikan bahwa menurunkan tarif dari 5% ke 0% pasti melipatgandakan penerimaan pajak",
      "Karena tarif pajak sama sekali tidak memengaruhi keputusan bekerja atau berinvestasi pelaku ekonomi"
    ],
    "answerIndex": 0,
    "formulaHint": "Penerimaan Pajak = Tarif × Basis Pajak. Di sisi kanan t* Kurva Laffer, kenaikan tarif merusak insentif kerja & mendorong tax evasion sehingga Basis Pajak anjlok tajam.",
    "solution": [
      "Pada tarif 0% penerimaan = 0; pada tarif 100% penerimaan juga = 0 karena tidak ada orang rasional yang mau bekerja bila 100% hasilnya disita pajak.",
      "Di sebelah kanan titik optimal t*, menaikkan tarif lagi (75% → 85%) membuat pelaku usaha mengurangi produksi, memindahkan modal ke luar negeri, atau menyembunyikan omzet sehingga total setoran pajak justru merosot."
    ]
  },
  {
    "id": "k11-cur-168",
    "conceptKey": "g11:bab8:keunggulan-komparatif-david-ricardo-dan-dtdn",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Teori Keunggulan Komparatif David Ricardo",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menunjukkan hasil produksi per hari kerja di Indonesia dan Vietnam untuk komoditas Kopi dan Kain. Meskipun Indonesia memiliki keunggulan mutlak pada kedua komoditas, berdasarkan teori Keunggulan Komparatif David Ricardo, spesialisasi perdagangan dan rentang nilai tukar (Terms of Trade) yang saling menguntungkan kedua negara adalah...",
    "media": {
      "type": "table",
      "title": "Output Per Hari Kerja Indonesia vs Vietnam (Kopi & Kain)",
      "caption": "Hitung Dasar Tukar Dalam Negeri (DTDN / biaya peluang) di masing-masing negara.",
      "headers": [
        "Negara",
        "Kopi (kg/hari)",
        "Kain (meter/hari)"
      ],
      "rows": [
        [
          "Indonesia",
          "20 kg",
          "10 meter"
        ],
        [
          "Vietnam",
          "8 kg",
          "8 meter"
        ]
      ]
    },
    "options": [
      "Syarat tukar saling menguntungkan hanya terjadi jika 1 meter kain ditukar dengan 0,4 kg kopi",
      "Indonesia berspesialisasi mengekspor Kopi (biaya peluang 0,5 m kain/kg) dan Vietnam mengekspor Kain (biaya peluang 1 kg kopi/m), dengan syarat tukar saling menguntungkan di antara 1 m kain = 1 kg s.d. 2 kg kopi (misal 1 m kain = 1,5 kg kopi)",
      "Indonesia tidak perlu berdagang dengan Vietnam karena sudah unggul mutlak di kopi maupun kain",
      "Indonesia berspesialisasi mengekspor Kain dan Vietnam mengekspor Kopi dengan syarat tukar 1 m kain = 3 kg kopi",
      "Vietnam mengekspor kedua komoditas ke Indonesia karena memiliki biaya peluang lebih tinggi di kopi"
    ],
    "answerIndex": 1,
    "formulaHint": "DTDN Indonesia: 20 kopi = 10 kain → 1 kain = 2 kopi (1 kopi = 0,5 kain). DTDN Vietnam: 8 kopi = 8 kain → 1 kain = 1 kopi. Rentang ToT: 1 < harga 1 m kain < 2 kg kopi.",
    "solution": [
      "Biaya peluang di Indonesia: 1 kg kopi = 0,5 m kain; 1 m kain = 2 kg kopi (unggul komparatif di Kopi karena 0,5 < 1).",
      "Biaya peluang di Vietnam: 1 kg kopi = 1 m kain; 1 m kain = 1 kg kopi (unggul komparatif di Kain karena 1 < 2).",
      "Perdagangan saling menguntungkan bila nilai tukar berada di antara kedua DTDN, yaitu 1 meter kain ditukar antara 1 kg hingga 2 kg kopi (contoh 1,5 kg kopi)."
    ]
  },
  {
    "id": "k11-cur-169",
    "conceptKey": "g11:bab8:keunggulan-mutlak-adam-smith-keuntungan-spesialisasi",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 8: Teori Keunggulan Mutlak Adam Smith)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam satu satuan input kerja, Negara A mampu memproduksi 40 ton kakao atau 10 unit mesin bubut, sedangkan Negara B mampu memproduksi 15 ton kakao atau 30 unit mesin bubut. Apabila kedua negara berspesialisasi penuh sesuai Keunggulan Mutlak Adam Smith dan sepakat berdagang pada dasar tukar 1 unit mesin bubut = 2 ton kakao, besar keuntungan perdagangan (gain from trade) per unit mesin bubut yang diperoleh Negara A dan Negara B adalah...",
    "options": [
      "Kedua negara hanya untung bila menukar 1 unit mesin bubut dengan tepat 4 ton kakao",
      "Negara A seharusnya berspesialisasi membuat mesin bubut dan mengimpor seluruh kakao dari Negara B",
      "Negara A hemat 2 ton kakao (biaya domestik 4 ton vs impor 2 ton per mesin) dan Negara B untung 1,5 ton kakao (domestik 0,5 ton vs ekspor dapat 2 ton per mesin)",
      "Negara A merugi 2 ton kakao karena harus menyerahkan hasil perkebunan kakaonya ke luar negeri",
      "Negara B tidak memperoleh keuntungan apa pun karena biaya domestiknya sudah 2 ton kakao per mesin"
    ],
    "answerIndex": 2,
    "formulaHint": "DTDN Negara A: 1 mesin = 4 kakao; DTDN Negara B: 1 mesin = 0,5 kakao. Pada ToT 1 mesin = 2 kakao: A hemat (4 − 2) = 2 kakao; B untung (2 − 0,5) = 1,5 kakao.",
    "solution": [
      "Negara A unggul mutlak di kakao (40 > 15; DTDN: 1 mesin = 4 ton kakao). Dengan mengimpor 1 mesin seharga 2 ton kakao, Negara A menghemat 2 ton kakao per mesin.",
      "Negara B unggul mutlak di mesin bubut (30 > 10; DTDN: 1 mesin = 0,5 ton kakao). Dengan mengekspor 1 mesin dan memperoleh 2 ton kakao, Negara B meraih tambahan 1,5 ton kakao per mesin."
    ],
    "media": {
      "type": "table",
      "title": "Kapasitas Produksi per Satuan Input Kerja Negara A vs Negara B",
      "caption": "Dasar tukar internasional yang disepakati: 1 unit mesin bubut = 2 ton kakao.",
      "headers": [
        "Negara",
        "Kakao (ton)",
        "Mesin Bubut (unit)"
      ],
      "rows": [
        [
          "Negara A",
          "40",
          "10"
        ],
        [
          "Negara B",
          "15",
          "30"
        ]
      ]
    }
  },
  {
    "id": "k11-cur-170",
    "conceptKey": "g11:bab8:teori-heckscher-ohlin-kelimpahan-faktor-produksi",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Teori Modern Heckscher-Ohlin (Factor Endowment)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Negara X memiliki kelimpahan tenaga kerja muda terampil berbiaya relatif kompetitif, sedangkan Negara Y memiliki kelimpahan modal finansial dan mesin berteknologi tinggi dengan rasio modal-per-pekerja sangat besar. Berdasarkan Teori Perdagangan Internasional Modern Heckscher-Ohlin (H-O), pola ekspor-impor paling efisien antara kedua negara adalah...",
    "options": [
      "Kedua negara mengekspor jenis barang yang persis sama tanpa memperhatikan kelimpahan faktor produksi",
      "Teori Heckscher-Ohlin hanya menjelaskan perdagangan berdasarkan perbedaan jam kerja tunggal tanpa modal maupun tanah",
      "Negara Y wajib melarang ekspor barang padat modal agar upah tenaga kerjanya turun drastis",
      "Negara X mengekspor barang padat karya (seperti alas kaki dan garmen) serta mengimpor barang padat modal (mesin presisi/semikonduktor) dari Negara Y",
      "Negara X mengekspor mesin presisi padat modal dan mengimpor garmen padat karya dari Negara Y"
    ],
    "answerIndex": 3,
    "formulaHint": "Heckscher-Ohlin: suatu negara mengekspor komoditas yang secara intensif menggunakan faktor produksi yang relatif melimpah (murah) di negara tersebut.",
    "solution": [
      "Berbeda dengan Ricardo yang berfokus pada produktivitas tenaga kerja, teori Heckscher-Ohlin menekankan perbedaan kelimpahan faktor produksi (factor endowment).",
      "Negara X yang kaya tenaga kerja (labor-abundant) mengekspor barang padat karya, sedangkan Negara Y yang kaya modal (capital-abundant) mengekspor barang padat modal."
    ]
  },
  {
    "id": "k11-cur-171",
    "conceptKey": "g11:bab8:analisis-tarif-bea-masuk-surplus-konsumen-penerimaan-negara",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Analisis Kesejahteraan Kebijakan Tarif Bea Masuk",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pada pasar baja domestik negara kecil terbuka, harga dunia sebesar Rp10.000/kg di mana produksi domestik 200 ton dan konsumsi domestik 500 ton (impor = 300 ton). Pemerintah mengenakan tarif bea masuk Rp2.000/kg sehingga harga domestik naik ke Rp12.000/kg, produksi domestik bertambah menjadi 280 ton, dan konsumsi turun menjadi 430 ton (impor turun ke 150 ton). Evaluasi dampak tarif tersebut terhadap penerimaan negara, produsen lokal, dan konsumen domestik adalah...",
    "media": {
      "type": "table",
      "title": "Dampak Pengenaan Tarif Bea Masuk Rp2.000/kg di Pasar Baja",
      "caption": "1 ton = 1.000 kg; volume impor menyusut dari 300 ton menjadi 150 ton.",
      "headers": [
        "Kondisi Pasar Baja",
        "Harga Domestik",
        "Produksi Lokal",
        "Konsumsi Lokal",
        "Volume Impor"
      ],
      "rows": [
        [
          "Perdagangan Bebas",
          "Rp10.000/kg",
          "200 ton",
          "500 ton",
          "300 ton"
        ],
        [
          "Setelah Tarif Rp2.000/kg",
          "Rp12.000/kg",
          "280 ton",
          "430 ton",
          "150 ton"
        ]
      ]
    },
    "options": [
      "Pemerintah memperoleh penerimaan bea masuk Rp600 juta sementara konsumen domestik ikut untung karena harga naik",
      "Produsen lokal merugi besar akibat tarif karena volume produksinya turun dari 280 ton ke 200 ton",
      "Tarif bea masuk meniadakan seluruh kerugian bobot mati karena seluruh penurunan surplus konsumen masuk ke kas negara",
      "Volume impor naik menjadi 430 ton karena harga domestik Rp12.000/kg lebih mahal daripada harga dunia",
      "Pemerintah memperoleh penerimaan bea masuk Rp300 juta (150 ton × Rp2.000/kg) dan surplus produsen baja lokal meningkat, namun surplus konsumen turun lebih besar sehingga timbul kerugian efisiensi neto (deadweight loss)"
    ],
    "answerIndex": 4,
    "formulaHint": "Penerimaan Tarif = Tarif/kg × Impor Baru = Rp2.000 × 150.000 kg = Rp300 juta. Tarif memindahkan surplus dari konsumen ke produsen & negara plus DWL produksi & konsumsi.",
    "solution": [
      "Hitung penerimaan tarif negara = Rp2.000/kg × 150.000 kg (150 ton) = Rp300.000.000.",
      "Produsen lokal menikmati harga lebih tinggi (+Rp2.000/kg) dan output lebih besar (200 → 280 ton), namun konsumen dirugikan oleh harga mahal dan konsumsi berkurang (500 → 430 ton).",
      "Karena kerugian surplus konsumen melebihi gabungan keuntungan produsen dan penerimaan tarif, muncul Deadweight Loss (inefisiensi alokatif)."
    ]
  },
  {
    "id": "k11-cur-172",
    "conceptKey": "g11:bab8:perbandingan-tarif-bea-masuk-vs-kuota-impor-penerimaan",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 8: Kebijakan Proteksi Tarif vs Kuota)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Untuk melindungi industri garmen domestik, pemerintah mempertimbangkan dua instrumen proteksi yang sama-sama membatasi volume impor di angka 100 ribu potong: (1) Tarif Bea Masuk atau (2) Kuota Impor yang izinnya dibagikan gratis kepada importir tertentu. Perbedaan dampak fiskal dan ekonomi yang paling krusial antara keduanya adalah...",
    "options": [
      "Tarif menghasilkan penerimaan bea masuk bagi kas APBN negara, sedangkan kuota impor gratis mengalihkan selisih harga tersebut menjadi keuntungan rente (quota rent) bagi segelintir pemegang lisensi impor dan lebih rawan praktik perburuan rente",
      "Kuota impor gratis selalu menghasilkan penerimaan kas APBN jauh lebih besar dibandingkan tarif bea masuk",
      "Tarif melarang 100% barang luar negeri masuk sedangkan kuota impor menurunkan harga barang lokal",
      "Kuota impor otomatis mendorong persaingan sempurna di kalangan importir tanpa hambatan lisensi",
      "Tidak ada perbedaan dampak apa pun antara tarif dan kuota terhadap pendapatan pemerintah maupun importir"
    ],
    "answerIndex": 0,
    "formulaHint": "Perbedaan kunci Tarif vs Kuota (saat volume impor setara): pada Tarif, selisih harga masuk kas negara; pada Kuota gratis, selisih harga jadi quota rent milik pemegang izin impor.",
    "solution": [
      "Baik tarif maupun kuota menaikkan harga domestik dan melindungi produsen lokal dengan memangkas volume impor.",
      "Namun pada tarif, pendapatan selisih harga masuk ke APBN (bisa dipakai belanja publik), sedangkan pada kuota tanpa lelang, keuntungan (quota rent) dinikmati pemegang kuota impor dan rawan korupsi/rent-seeking."
    ]
  },
  {
    "id": "k11-cur-173",
    "conceptKey": "g11:bab8:praktik-dumping-dan-bea-masuk-anti-dumping-wto",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Politik Dumping & Tindakan Anti-Dumping (WTO)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Produsen keramik dari Negara Z menjual ubin di pasar domestiknya seharga USD 12/m², tetapi mengekspor ubin bermutu sama ke Indonesia seharga USD 7,5/m² (di bawah biaya produksi normalnya) sehingga pangsa pasar pabrik keramik lokal anjlok drastis dan mengancam PHK massal. Praktik perdagangan tersebut dan instrumen hukum internasional (WTO) yang sah ditempuh Indonesia adalah...",
    "options": [
      "Politik kuota ekspor; Indonesia harus membatasi pembelian keramik oleh warga lokal",
      "Politik Dumping (predatory pricing lintas negara); Indonesia berhak melakukan investigasi cedera industri melalui KADI lalu mengenakan Bea Masuk Anti-Dumping (BMAD) setara margin dumping untuk memulihkan persaingan adil",
      "Keunggulan komparatif alami; Indonesia dilarang mengenakan bea masuk apa pun karena melanggar aturan WTO",
      "Embargo total sepihak; Indonesia wajib menghentikan seluruh hubungan diplomatik dan ekspor dengan Negara Z",
      "Subsidi ekspor domestik; Indonesia harus memaksa pabrik keramik lokal menjual rugi di bawah USD 5/m² selamanya"
    ],
    "answerIndex": 1,
    "formulaHint": "Dumping = menjual barang di pasar ekspor jauh lebih murah daripada harga normal di pasar domestik asal untuk mematikan pesaing → dibalas sah via Bea Masuk Anti-Dumping (BMAD).",
    "solution": [
      "Menjual barang ekspor jauh di bawah harga normal domestik (USD 7,5 vs USD 12) hingga mencederai industri negara tujuan merupakan praktik Dumping.",
      "Sesuai ketentuan WTO, negara tujuan berhak membuktikan kerugian materiil (melalui Komite Anti Dumping Indonesia / KADI) dan mengenakan Bea Masuk Anti-Dumping (BMAD)."
    ]
  },
  {
    "id": "k11-cur-174",
    "conceptKey": "g11:bab8:argumen-infant-industry-proteksi-sementara-vs-permanen",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 8: Evaluasi Proteksi Infant Industry)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah negara menerapkan proteksi tarif tinggi selama 5 tahun bagi industri baterai kendaraan listrik yang baru berdiri (infant industry argument) agar sempat mencapai skala ekonomi sebelum bersaing bebas. Mengapa ekonom memperingatkan bahwa proteksi tersebut harus memiliki batas waktu tegas (sunset clause) dan target efisiensi terukur?",
    "options": [
      "Karena aturan perdagangan internasional melarang negara berkembang membangun industri berteknologi tinggi",
      "Karena proteksi tarif otomatis menurunkan biaya seluruh komponen impor pabrik baterai hingga 0%",
      "Karena proteksi permanen tanpa batas waktu justru menghilangkan insentif inovasi, memelihara industri lokal yang tidak efisien selamanya, dan membebani konsumen domestik dengan harga tinggi berkepanjangan",
      "Karena industri baru selalu langsung bangkrut apabila dilindungi selama lebih dari satu minggu",
      "Karena setelah 5 tahun harga produk global pasti meningkat tiga kali lipat secara otomatis"
    ],
    "answerIndex": 2,
    "formulaHint": "Infant Industry Argument hanya efektif jika proteksi bersifat SEMENTARA (ada sunset clause) dan disertai target peningkatan produktivitas/ekspor agar industri benar-benar mandiri.",
    "solution": [
      "Proteksi awal memberi ruang belajar dan pencapaian skala ekonomi bagi industri strategis baru.",
      "Namun bila dibiarkan permanen tanpa batas waktu dan target daya saing, perusahaan terlena dalam zona nyaman (tidak berinovasi) sementara konsumen terus menanggung harga mahal."
    ]
  },
  {
    "id": "k11-cur-175",
    "conceptKey": "g11:bab8:tahapan-integrasi-ekonomi-fta-customs-union-common-market",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Tingkatan Integrasi Ekonomi Regional (AFTA vs Uni Eropa)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diagram alur berikut menampilkan tingkatan integrasi ekonomi regional dari yang paling longgar hingga paling terpadu. Perbedaan struktural mendasar antara Free Trade Area (seperti AFTA/ASEAN) dibandingkan Customs Union dan Economic Union (seperti Zona Euro Uni Eropa) adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Tahapan Integrasi Ekonomi Regional Antarnegara",
      "caption": "Semakin ke kanan, semakin dalam harmonisasi tarif, faktor produksi, dan kebijakan makro.",
      "data": {
        "steps": [
          "Free Trade Area (FTA)",
          "Customs Union",
          "Common Market",
          "Economic & Monetary Union"
        ]
      }
    },
    "options": [
      "Customs Union melarang seluruh perdagangan antarnegara anggota dan hanya berdagang dengan negara di luar blok",
      "Common Market menghapus kebebasan mobilitas tenaga kerja dan modal lintas negara anggota",
      "AFTA dan Zona Euro berada pada tahap integrasi yang identik karena keduanya sama-sama memakai mata uang bersama",
      "Pada FTA tarif antaranggota dihapus tetapi tiap negara tetap bebas menentukan tarif sendiri terhadap negara luar, pada Customs Union diterapkan tarif eksternal bersama (CET), sedangkan pada Economic & Monetary Union kebijakan moneter dan mata uang ikut disatukan",
      "Pada FTA seluruh negara anggota wajib menggunakan satu mata uang tunggal dan satu bank sentral bersama"
    ],
    "answerIndex": 3,
    "formulaHint": "FTA = hapus tarif internal saja; Customs Union = FTA + tarif eksternal bersama; Common Market = + bebas gerak tenaga kerja/modal; Economic/Monetary Union = + harmonisasi makro & mata uang tunggal.",
    "solution": [
      "Di dalam Free Trade Area (AFTA), anggota menurunkan tarif internal (0%–5%) namun masing-masing bebas menetapkan tarif terhadap negara non-ASEAN.",
      "Customs Union menambahkan Common External Tariff (tarif luar seragam), Common Market menambahkan kebebasan aliran faktor produksi, dan Monetary Union (Zona Euro) menyatukan mata uang serta bank sentral."
    ]
  },
  {
    "id": "k11-cur-176",
    "conceptKey": "g11:bab8:peran-lembaga-ekonomi-global-wto-imf-world-bank-g20",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 8: Lembaga Kerja Sama Ekonomi Internasional)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Perhatikan tiga situasi masalah ekonomi internasional berikut: (1) Sengketa dagang akibat diskriminasi tarif produk minyak sawit antara dua negara anggota, (2) Krisis cadangan devisa mendadak yang mengancam gagal bayar neraca pembayaran jangka pendek suatu negara, serta (3) Kebutuhan pinjaman pembangunan infrastruktur irigasi dan pengentasan kemiskinan berjangka panjang 20 tahun. Lembaga internasional yang paling sesuai mandatnya untuk masing-masing situasi adalah...",
    "options": [
      "(1) IMF, (2) OPEC, dan (3) WTO",
      "(1) Bank Dunia, (2) WTO, dan (3) APEC",
      "(1) ILO, (2) Bank Dunia, dan (3) UNESCO",
      "(1) WTO, (2) Bank Dunia, dan (3) IMF",
      "(1) WTO (penyelesaian sengketa dagang), (2) IMF (bantuan likuiditas neraca pembayaran jangka pendek), dan (3) Bank Dunia / World Bank (pembiayaan pembangunan jangka panjang)"
    ],
    "answerIndex": 4,
    "formulaHint": "WTO = aturan & sengketa perdagangan global; IMF = stabilitas moneter & pinjaman krisis neraca pembayaran; World Bank = pembiayaan proyek pembangunan & pengentasan kemiskinan jangka panjang.",
    "solution": [
      "World Trade Organization (WTO) menangani aturan perdagangan multilateral dan panel penyelesaian sengketa dagang.",
      "International Monetary Fund (IMF) menyediakan bantuan pembiayaan darurat bagi krisis neraca pembayaran/likuiditas jangka pendek, sedangkan World Bank membiayai proyek pembangunan jangka panjang."
    ]
  },
  {
    "id": "k11-cur-177",
    "conceptKey": "g11:bab8:dampak-asean-economic-community-mea-bagi-umkm-sdm",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Strategi Daya Saing UMKM Indonesia di Era MEA & RCEP",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C6",
    "prompt": "Implementasi Masyarakat Ekonomi ASEAN (MEA) dan kemitraan RCEP membuka pasar ekspor berpenduduk lebih dari 2 miliar jiwa, namun sekaligus membanjiri pasar domestik Indonesia dengan produk manufaktur impor berbiaya murah. Strategi paling berdaya saing agar UMKM dan tenaga kerja Indonesia memetik manfaat neto positif dari integrasi ekonomi tersebut adalah...",
    "options": [
      "Meningkatkan sertifikasi standar mutu/halal, penguasaan bahasa asing & sertifikasi profesi (MRA), digitalisasi ekspor lintas batas, serta fokus pada produk bernilai tambah khas yang sulit ditiru",
      "Menutup total seluruh pelabuhan ekspor-impor Indonesia agar tidak ada satu pun produk negara mitra yang masuk",
      "Menurunkan standar kualitas produk lokal agar harga jualnya di bawah biaya bahan baku",
      "Melarang tenaga kerja Indonesia mengikuti pelatihan sertifikasi internasional agar tetap di dalam negeri",
      "Membiarkan UMKM bersaing tanpa dukungan logistik, pembiayaan ekspor, maupun perlindungan hak kekayaan intelektual"
    ],
    "answerIndex": 0,
    "formulaHint": "Kunci menang dalam integrasi regional (MEA/RCEP): upgrading mutu & sertifikasi produk/profesi, efisiensi logistik, dan diferensiasi nilai tambah tinggi.",
    "solution": [
      "Integrasi pasar bebas menguntungkan pelaku usaha yang berstandar mutu internasional, efisien secara logistik, dan memiliki keunikan nilai tambah (seperti kuliner halal, kriya modern, fesyen, dan jasa digital).",
      "Pengakuan sertifikasi profesi ASEAN (Mutual Recognition Arrangement / MRA) juga membuka peluang mobilitas tenaga ahli Indonesia di pasar regional."
    ]
  },
  {
    "id": "k11-cur-178",
    "conceptKey": "g11:bab8:trade-creation-vs-trade-diversion-blok-dagang",
    "grade": 11,
    "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
    "subchapter_code": "11.04.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Trade Creation vs Trade Diversion dalam Kerja Sama Regional",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebelum bergabung ke blok perdagangan bebas regional, Negara A mengimpor gandum dari Negara C (non-anggota, produsen paling efisien seharga USD 200/ton + tarif 20% = USD 240/ton) karena Negara B (calon mitra blok) menjual seharga USD 225/ton (+ tarif 20% = USD 270/ton). Setelah Negara A dan Negara B membentuk blok bebas tarif 0% (sementara tarif terhadap Negara C tetap 20%), Negara A beralih mengimpor gandum dari Negara B seharga USD 225/ton. Fenomena tersebut dalam ekonomi internasional disebut...",
    "options": [
      "Politik dumping yang dilakukan oleh Negara C agar tidak lolos masuk ke blok regional",
      "Trade Diversion (pengalihan perdagangan), yakni beralihnya impor dari produsen dunia paling efisien (Negara C, USD 200) ke negara anggota blok yang kurang efisien (Negara B, USD 225) akibat preferensi tarif",
      "Trade Creation (penciptaan perdagangan), karena Negara A beralih ke produsen dengan biaya produksi terendah di dunia",
      "Keunggulan mutlak murni Negara B karena mampu menjual lebih murah dibandingkan seluruh negara di dunia",
      "Surplus penerimaan bea masuk bagi Negara A sebesar USD 40 per ton gandum yang diimpor dari Negara B"
    ],
    "answerIndex": 1,
    "formulaHint": "Trade Creation = ganti produksi domestik mahal dengan impor anggota yang lebih efisien; Trade Diversion = ganti impor dari non-anggota lebih efisien (200) ke anggota kurang efisien (225).",
    "solution": [
      "Secara biaya produksi riil sebelum tarif, Negara C (USD 200/ton) jauh lebih efisien dibanding Negara B (USD 225/ton).",
      "Namun karena pembebasan tarif diskriminatif hanya bagi Negara B, konsumen Negara A membayar USD 225 (lebih murah dari USD 240), tetapi negara kehilangan tarif dan sumber pasokan bergeser ke produsen kurang efisien → Trade Diversion."
    ],
    "media": {
      "type": "chart_bar",
      "title": "Perbandingan Harga Impor Gandum ke Negara A Sebelum & Sesudah Blok Dagang (USD/ton)",
      "caption": "Pembebasan tarif 0% khusus untuk Negara B mengalihkan impor dari produsen paling efisien (Negara C).",
      "data": {
        "labels": [
          "Negara C (Awal)",
          "Negara B (Awal)",
          "Negara C (Blok)",
          "Negara B (Blok)"
        ],
        "values": [
          240,
          270,
          240,
          225
        ],
        "unit": " USD"
      }
    }
  },
  {
    "id": "k11-cur-179",
    "conceptKey": "g11:bab9:transaksi-kurs-beli-vs-kurs-jual-wisatawan-bank",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi — Perhitungan Kurs Beli vs Kurs Jual Valuta Asing",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Papan kurs sebuah bank devisa menampilkan kurs USD terhadap Rupiah: Kurs Beli = Rp15.800/USD dan Kurs Jual = Rp16.000/USD. Nadya hendak berangkat kuliah singkat ke luar negeri sehingga menukarkan uang Rupiahnya untuk membeli USD 2.500 di bank tersebut. Setelah pulang, ia masih menyisakan USD 300 dan menukarkannya kembali menjadi Rupiah pada papan kurs yang sama. Berapakah total pengeluaran bersih Rupiah Nadya (selisih Rupiah dibayarkan dikurangi Rupiah diterima kembali)?",
    "media": {
      "type": "table",
      "title": "Papan Kurs Valuta Asing Bank Devisa (USD/IDR)",
      "caption": "Sudut pandang selalu dari BANK: Bank menjual valas pakai Kurs Jual; Bank membeli valas pakai Kurs Beli.",
      "headers": [
        "Mata Uang",
        "Kurs Beli (Bank Membeli USD)",
        "Kurs Jual (Bank Menjual USD)"
      ],
      "rows": [
        [
          "1 USD",
          "Rp15.800",
          "Rp16.000"
        ]
      ]
    },
    "options": [
      "Rp35.140.000 karena bank mengenakan rata-rata kurs tengah Rp15.900 untuk semua nasabah",
      "Rp44.740.000 karena kedua transaksi penukaran dijumlahkan seluruhnya",
      "Rp35.260.000 (keluar Rp40.000.000 saat membeli USD 2.500, kembali Rp4.740.000 saat menjual sisa USD 300)",
      "Rp35.200.000 karena kedua transaksi menggunakan kurs jual Rp16.000/USD",
      "Rp34.760.000 karena pembelian USD memakai kurs beli Rp15.800/USD dan penjualan sisa memakai kurs jual"
    ],
    "answerIndex": 2,
    "formulaHint": "Nasabah beli USD (Bank JUAL) → 2.500 × Rp16.000 = Rp40.000.000. Nasabah tukar sisa USD ke Rp (Bank BELI) → 300 × Rp15.800 = Rp4.740.000.",
    "solution": [
      "Saat berangkat, Nadya membeli USD dari bank (bank menjual USD → Kurs Jual): 2.500 × Rp16.000 = Rp40.000.000.",
      "Saat pulang, Nadya menukar sisa USD 300 ke Rupiah (bank membeli USD → Kurs Beli): 300 × Rp15.800 = Rp4.740.000.",
      "Pengeluaran bersih Rupiah Nadya = Rp40.000.000 − Rp4.740.000 = Rp35.260.000."
    ]
  },
  {
    "id": "k11-cur-180",
    "conceptKey": "g11:bab9:dampak-depresiasi-rupiah-eksportir-vs-importir-dan-utang-valas",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Dampak Depresiasi Kurs pada Korporasi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Nilai tukar Rupiah melemah (terdepresiasi) dari Rp15.000/USD menjadi Rp16.500/USD (+10%). Bandingkan dampak langsung perubahan kurs tersebut terhadap dua perusahaan: PT Kayu Nusantara (eksportir mebel dengan 95% bahan baku kayu lokal, menerima pembayaran USD) dan PT Obat Sehat (produsen farmasi yang 80% bahan bakunya impor USD, menjual 100% di pasar domestik dalam Rupiah, serta memiliki utang obligasi USD 10 juta). Analisis paling tepat adalah...",
    "options": [
      "PT Kayu Nusantara dirugikan karena harga mebelnya dalam mata uang USD menjadi jauh lebih mahal bagi pembeli Eropa",
      "Depresiasi Rupiah tidak berdampak pada laporan laba rugi kedua perusahaan selama volume produksinya tetap",
      "Kedua perusahaan sama-sama diuntungkan sebesar 10% karena peredaran uang domestik bertambah",
      "PT Kayu Nusantara diuntungkan (penerimaan Rupiah naik 10% dan produk makin kompetitif di pasar dunia), sedangkan PT Obat Sehat tertekan ganda dari lonjakan biaya bahan baku impor dan kenaikan beban utang USD sebesar Rp15 miliar",
      "PT Obat Sehat sangat diuntungkan karena nilai kewajiban utang USD-nya menyusut Rp15 miliar"
    ],
    "answerIndex": 3,
    "formulaHint": "Depresiasi Rupiah (Rp15.000 → Rp16.500/USD): eksportir berbahan lokal UNTUNG; importir & debitur utang valas RUGI (utang USD 10 jt naik dari Rp150 M → Rp165 M = +Rp15 M).",
    "solution": [
      "Bagi PT Kayu Nusantara (eksportir bahan lokal), setiap USD 1 hasil ekspor kini bernilai Rp16.500 (naik 10%) sementara biaya lokal tetap dalam Rupiah → margin laba naik.",
      "Bagi PT Obat Sehat, biaya impor bahan baku naik 10% dan nilai utang USD 10 juta membengkak dari Rp150 miliar menjadi Rp165 miliar (+Rp15 miliar) sementara pendapatannya dalam Rupiah."
    ]
  },
  {
    "id": "k11-cur-181",
    "conceptKey": "g11:bab9:pergeseran-kurva-valas-kenaikan-suku-bunga-the-fed",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Mekanisme Pasar Valas (Permintaan & Penawaran USD)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Ketika Bank Sentral AS (The Fed) menaikkan suku bunga acuan secara agresif, investor portofolio menjual aset obligasi Rupiah untuk membeli Dolar AS dan menempatkannya pada aset Treasury AS. Berdasarkan mekanisme kurva permintaan dan penawaran Dolar AS di pasar valas Indonesia berikut, perubahan keseimbangan nilai tukar yang terjadi adalah...",
    "media": {
      "type": "curve_supply_demand",
      "title": "Pasar Valuta Asing USD di Indonesia (Permintaan USD Bergeser Kanan)",
      "caption": "Sumbu X: Kuantitas USD; Sumbu Y: Harga 1 USD dalam Rupiah (Rp/USD).",
      "data": {
        "xLabel": "Kuantitas Dolar AS (USD)",
        "yLabel": "Kurs (Rp/USD)",
        "shift": "demand_right",
        "eq1Label": "E1 (15.400)",
        "eq2Label": "E2 (16.200)"
      }
    },
    "options": [
      "Kurva permintaan USD bergeser ke kiri sehingga Rupiah menguat (terapresiasi) tajam ke Rp14.000/USD",
      "Kurva penawaran USD bergeser ke kanan secara otomatis sehingga harga Dolar AS langsung anjlok",
      "Kenaikan suku bunga The Fed hanya memengaruhi negara yang menganut sistem kurs tetap murni",
      "Untuk menahan depresiasi Rupiah, Bank Indonesia harus membeli sebanyak mungkin Dolar AS dari pasar domestik",
      "Kurva permintaan USD bergeser ke kanan sehingga harga USD naik (Rupiah terdepresiasi dari Rp15.400 ke Rp16.200/USD), dan BI dapat meredamnya dengan menaikkan daya tarik imbal hasil Rupiah atau menjual cadangan devisa USD (menggeser penawaran USD ke kanan)"
    ],
    "answerIndex": 4,
    "formulaHint": "Capital outflow → permintaan USD naik (D geser kanan) → kurs Rp/USD naik (Rupiah melemah/depresiasi). Intervensi BI: JUAL USD dari cadangan devisa (S geser kanan) + naikkan imbal hasil Rupiah.",
    "solution": [
      "Konversi dana investor dari Rupiah ke USD menggeser kurva permintaan USD ke kanan, mendorong kurs Rp/USD naik (Rupiah terdepresiasi).",
      "Bank Indonesia dapat menstabilkan kurs melalui triple intervention (menjual cadangan devisa USD untuk menggeser penawaran USD ke kanan) dan menjaga daya tarik suku bunga domestik."
    ]
  },
  {
    "id": "k11-cur-182",
    "conceptKey": "g11:bab9:perbedaan-sistem-kurs-tetap-mengambang-bebas-terkendali",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 9: Sistem Nilai Tukar Mata Uang)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Perhatikan perbandingan tiga rezim nilai tukar: Kurs Tetap (Fixed), Kurs Mengambang Bebas (Free Floating), dan Kurs Mengambang Terkendali (Managed Floating) yang diterapkan Indonesia. Alasan ekonomi utama mengapa Indonesia beralih dari kurs tetap/terkendali sempit (sebelum 1998) ke kurs mengambang dengan intervensi stabilisasi volatilitas adalah...",
    "options": [
      "Sistem kurs tetap rentan menguras habis cadangan devisa saat terjadi serangan spekulasi valas (krisis 1997/1998), sedangkan sistem mengambang terkendali memberi fleksibilitas penyesuaian pasar sekaligus ruang intervensi BI meredam gejolak ekstrem",
      "Sistem kurs tetap melarang negara melakukan ekspor barang manufaktur ke luar negeri",
      "Sistem mengambang terkendali menjamin nilai tukar Rupiah tidak pernah bergeser satu rupiah pun sepanjang dekade",
      "Pada sistem mengambang bebas penuh, Bank Sentral wajib menetapkan satu angka kurs resmi setiap pagi",
      "Sistem kurs tetap tidak memerlukan cadangan devisa sama sekali di brankas bank sentral"
    ],
    "answerIndex": 0,
    "formulaHint": "Kurs tetap butuh cadangan devisa besar untuk mempertahankan patokan (rawan krisis spekulatif); kurs mengambang memberi peredam guncangan otomatis sambil BI menjaga volatilitas tetap terkendali.",
    "solution": [
      "Mempertahankan patokan kurs tetap di tengah arus modal keluar masif dapat menghabiskan cadangan devisa bank sentral hingga berujung devaluasi mendadak yang merusak sistem perbankan.",
      "Sistem mengambang dengan intervensi terukur (managed floating) membiarkan kurs menyesuaikan fundamental sembari menjaga stabilitas dari kepanikan jangka pendek."
    ]
  },
  {
    "id": "k11-cur-183",
    "conceptKey": "g11:bab9:perbedaan-istilah-depresiasi-vs-devaluasi-dan-apresiasi-revaluasi",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Konseptual Depresiasi vs Devaluasi & Apresiasi vs Revaluasi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Bandingkan dua berita ekonomi berikut: (Berita 1) Di Negara X yang menganut sistem kurs tetap, pemerintah secara resmi menurunkan patokan mata uangnya dari 100 X/USD menjadi 125 X/USD untuk mendongkrak ekspor; (Berita 2) Di Negara Y yang menganut sistem kurs mengambang, melonjaknya arus masuk FDI dan ekspor komoditas mendorong kurs pasar bergerak dari 15.800 Y/USD menjadi 14.900 Y/USD. Istilah ekonomi yang tepat untuk Berita 1 dan Berita 2 secara berurutan adalah...",
    "options": [
      "Berita 1 = Inflasi nilai tukar dan Berita 2 = Deflasi nilai tukar",
      "Berita 1 = Devaluasi (pelemahan disengaja otoritas pada kurs tetap) dan Berita 2 = Apresiasi (penguatan alami lewat mekanisme pasar pada kurs mengambang)",
      "Berita 1 = Depresiasi dan Berita 2 = Revaluasi",
      "Berita 1 = Revaluasi dan Berita 2 = Depresiasi",
      "Berita 1 = Apresiasi dan Berita 2 = Devaluasi"
    ],
    "answerIndex": 1,
    "formulaHint": "Kurs Tetap (keputusan resmi pemerintah): melemahkan = Devaluasi, menguatkan = Revaluasi. Kurs Mengambang (mekanisme pasar): melemah = Depresiasi, menguat = Apresiasi.",
    "solution": [
      "Pelemahan mata uang melalui kebijakan resmi pemerintah pada sistem kurs tetap (100 → 125 per USD) disebut Devaluasi.",
      "Penguatan mata uang akibat mekanisme permintaan-penawaran pasar (15.800 → 14.900 per USD) pada sistem kurs mengambang disebut Apresiasi."
    ]
  },
  {
    "id": "k11-cur-184",
    "conceptKey": "g11:bab9:hitung-neraca-pembayaran-bop-current-dan-financial-account",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi — Perhitungan Saldo Neraca Pembayaran (BoP)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Tabel berikut menyajikan ringkasan komponen Neraca Pembayaran Indonesia (Balance of Payments / BoP) dalam USD Miliar. Berapakah saldo Transaksi Berjalan (Current Account), saldo Neraca Keseluruhan (Overall Balance), dan dampaknya terhadap cadangan devisa Bank Indonesia?",
    "media": {
      "type": "table",
      "title": "Ringkasan Komponen Neraca Pembayaran Negara M (USD Miliar)",
      "caption": "Tanda (+) = arus masuk devisa (kredit); tanda (−) = arus keluar devisa (debit).",
      "headers": [
        "Komponen Neraca Pembayaran",
        "Saldo (USD Miliar)"
      ],
      "rows": [
        [
          "Neraca Perdagangan Barang (Ekspor − Impor)",
          "+32,0"
        ],
        [
          "Neraca Jasa (Transportasi, Pariwisata, dll.)",
          "−14,5"
        ],
        [
          "Pendapatan Primer (Repatriasi Dividen & Bunga)",
          "−26,5"
        ],
        [
          "Pendapatan Sekunder (Remitansi & Hibah Neto)",
          "+5,0"
        ],
        [
          "Transaksi Modal & Finansial (FDI + Portofolio Neto)",
          "+11,0"
        ]
      ]
    },
    "options": [
      "Transaksi Berjalan surplus +USD 4,0 miliar dan Neraca Keseluruhan surplus +USD 15,0 miliar",
      "Transaksi Berjalan seimbang 0 dan cadangan devisa berkurang sebesar USD 11,0 miliar",
      "Transaksi Berjalan defisit −USD 4,0 miliar, Neraca Keseluruhan surplus +USD 7,0 miliar, sehingga cadangan devisa bertambah USD 7,0 miliar",
      "Transaksi Berjalan surplus +USD 32,0 miliar, Neraca Keseluruhan surplus +USD 43,0 miliar",
      "Transaksi Berjalan defisit −USD 9,0 miliar, Neraca Keseluruhan defisit −USD 2,0 miliar sehingga cadangan devisa menyusut"
    ],
    "answerIndex": 2,
    "formulaHint": "Transaksi Berjalan (CA) = Barang + Jasa + Pendapatan Primer + Pendapatan Sekunder; Overall Balance = CA + Transaksi Modal & Finansial.",
    "solution": [
      "Hitung Transaksi Berjalan (CA) = +32,0 − 14,5 − 26,5 + 5,0 = −USD 4,0 miliar (defisit transaksi berjalan).",
      "Hitung Neraca Keseluruhan (Overall Balance) = CA (−4,0) + Transaksi Modal & Finansial (+11,0) = +USD 7,0 miliar (surplus BoP).",
      "Karena surplus keseluruhan +USD 7,0 miliar (aliran modal masuk menutup defisit CA), cadangan devisa Bank Sentral bertambah sebesar USD 7,0 miliar."
    ]
  },
  {
    "id": "k11-cur-185",
    "conceptKey": "g11:bab9:transaksi-kredit-vs-debit-dalam-neraca-pembayaran",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 9: Pencatatan Kredit & Debit BoP)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Cermati lima transaksi ekonomi internasional Indonesia berikut: (1) Wisatawan mancanegara berlibur dan berbelanja di Bali, (2) Pengiriman remitansi oleh Pekerja Migran Indonesia dari Taiwan ke keluarganya di Jawa Timur, (3) Perusahaan Indonesia membayar jasa pengangkutan kapal kargo milik perusahaan Singapura, (4) Investor Jepang membangun pabrik suku cadang mobil di Bekasi, dan (5) Pemerintah melunasi cicilan bunga obligasi global kepada kreditur luar negeri. Transaksi yang dicatat pada SISI KREDIT (+) Neraca Pembayaran Indonesia karena mendatangkan devisa masuk adalah...",
    "options": [
      "(2), (3), dan (4)",
      "(3), (4), dan (5)",
      "(1), (2), dan (5)",
      "(1), (2), dan (4)",
      "(1), (3), dan (5)"
    ],
    "answerIndex": 3,
    "formulaHint": "Prinsip BoP: setiap transaksi yang menimbulkan hak menerima devisa / arus uang MASUK ke Indonesia dicatat KREDIT (+); kewajiban membayar keluar dicatat DEBIT (−).",
    "solution": [
      "(1) Wisatawan asing belanja di Bali = ekspor jasa pariwisata (devisa masuk → Kredit +).",
      "(2) Remitansi PMI masuk ke Indonesia = pendapatan sekunder masuk (devisa masuk → Kredit +).",
      "(4) Investor Jepang membangun pabrik di Bekasi = arus masuk FDI (devisa masuk → Kredit +).",
      "Sementara (3) pembayaran jasa kapal asing dan (5) pembayaran bunga utang luar negeri adalah arus devisa keluar (Debit −)."
    ]
  },
  {
    "id": "k11-cur-186",
    "conceptKey": "g11:bab9:evaluasi-kecukupan-cadangan-devisa-standar-imf",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Evaluasi Rasio Kecukupan Cadangan Devisa (Standar Internasional)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Grafik batang berikut membandingkan kecukupan cadangan devisa Negara R, S, dan T dalam satuan bulan pembiayaan impor (standar kecukupan internasional minimal 3 bulan impor). Apabila terjadi gejolak global mendadak, negara mana yang paling rentan mengalami krisis neraca pembayaran dan kebijakan apa yang paling efektif memperkuat cadangan devisanya secara berkelanjutan?",
    "media": {
      "type": "chart_bar",
      "title": "Kecukupan Cadangan Devisa (Satuan Bulan Impor)",
      "caption": "Batas aman kecukupan internasional minimal: 3,0 bulan impor.",
      "data": {
        "labels": [
          "Negara R",
          "Negara S",
          "Negara T",
          "Batas Aman"
        ],
        "values": [
          6.4,
          1.8,
          4.5,
          3
        ],
        "unit": " bln"
      }
    },
    "options": [
      "Negara R paling rentan karena menyimpan cadangan devisa terlalu tinggi sebesar 6,4 bulan impor",
      "Negara S cukup mencetak mata uang domestiknya lebih banyak untuk menggantikan cadangan devisa USD dan emas",
      "Negara T wajib melarang seluruh ekspor komoditas agar cadangan devisanya tidak berkurang",
      "Kecukupan 1,8 bulan impor sudah sangat aman selama negara tersebut terus menambah utang impor konsumtif",
      "Negara S (hanya 1,8 bulan impor, jauh di bawah batas aman 3 bulan); solusi berkelanjutannya adalah diversifikasi ekspor manufaktur bernilai tambah, penguatan pariwisata, serta menarik FDI berorientasi ekspor"
    ],
    "answerIndex": 4,
    "formulaHint": "Cadangan devisa ideal ≥ 3 bulan impor (+ pembayaran utang luar negeri pemerintah). Sumber devisa sehat & berkelanjutan: ekspor bernilai tambah, pariwisata, remitansi, dan FDI.",
    "solution": [
      "Cadangan devisa Negara S hanya cukup membiayai 1,8 bulan impor (< batas aman 3 bulan), membuatnya rentan gagal bayar impor energi/pangan serta kepanikan nilai tukar.",
      "Mencetak uang lokal tidak bisa menciptakan devisa asing; penguatan permanen dilakukan lewat ekspor bernilai tambah, jasa pariwisata, dan FDI produktif."
    ]
  },
  {
    "id": "k11-cur-187",
    "conceptKey": "g11:bab9:mengapa-surplus-neraca-dagang-tetapi-defisit-transaksi-berjalan",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi SMA — Diagnosis Struktural Neraca Jasa & Pendapatan Primer",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Indonesia kerap mencatat surplus Neraca Perdagangan Barang hingga puluhan miliar Dolar AS per tahun, namun Transaksi Berjalan (Current Account) beberapa kali masih mengalami defisit tipis. Penyebab struktural utama fenomena tersebut pada komponen neraca pembayaran adalah...",
    "options": [
      "Defisit besar pada Neraca Jasa (khususnya jasa angkutan kapal ekspor-impor asing dan asuransi kargo) serta defisit Neraca Pendapatan Primer (repatriasi dividen investasi asing dan bunga utang luar negeri) yang melampaui surplus perdagangan barang",
      "Karena seluruh nilai ekspor barang tambang dan manufaktur Indonesia tidak dicatat dalam Transaksi Berjalan",
      "Karena remitansi pekerja migran Indonesia selalu dicatat sebagai arus devisa keluar (debit)",
      "Karena pembelian mesin pabrik asing selalu mengurangi saldo neraca perdagangan barang dua kali lipat",
      "Karena Bank Indonesia memotong 50% devisa hasil ekspor untuk dimusnahkan setiap akhir kuartal"
    ],
    "answerIndex": 0,
    "formulaHint": "Transaksi Berjalan = Neraca Barang (+) + Neraca Jasa (−) + Pendapatan Primer (−) + Pendapatan Sekunder (+). Defisit jasa freight & repatriasi laba dapat membalik surplus barang menjadi defisit CA.",
    "solution": [
      "Sebagian besar pengiriman ekspor-impor Indonesia masih memakai kapal pengangkut dan asuransi luar negeri (defisit Neraca Jasa).",
      "Di samping itu, pembayaran dividen korporasi asing yang beroperasi di Indonesia serta bunga utang luar negeri menciptakan defisit besar pada Neraca Pendapatan Primer; jika gabungan defisit keduanya melampaui surplus barang, Transaksi Berjalan menjadi defisit."
    ]
  },
  {
    "id": "k11-cur-188",
    "conceptKey": "g11:bab9:kebijakan-local-currency-transaction-lct-dan-dhe-sda",
    "grade": 11,
    "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
    "subchapter_code": "11.04.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Strategi Local Currency Transaction (LCT) & Devisa Hasil Ekspor (DHE)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Bank Indonesia memperluas kerja sama Local Currency Transaction (LCT) dengan Jepang, Tiongkok, Malaysia, dan Thailand sehingga transaksi dagang dan investasi dapat diselesaikan langsung menggunakan mata uang lokal masing-masing tanpa perantara Dolar AS, disertai kewajiban penempatan sebagian Devisa Hasil Ekspor Sumber Daya Alam (DHE SDA) di perbankan domestik. Manfaat makroekonomi utama dari kombinasi kedua kebijakan tersebut adalah...",
    "options": [
      "Menggantikan mata uang Rupiah dengan Yen Jepang atau Yuan Tiongkok untuk transaksi pasar dalam negeri",
      "Mengurangi ketergantungan pada satu mata uang global (USD), menurunkan biaya konversi valas eksportir-importir, serta memperdalam pasokan likuiditas valas domestik untuk memperkuat ketahanan kurs Rupiah",
      "Menghapus seluruh transaksi ekspor-impor Indonesia dengan Amerika Serikat dan Eropa secara hukum",
      "Mewajibkan seluruh wisatawan asing membayar menggunakan emas batangan fisik di bandara",
      "Mengurangi cadangan devisa perbankan domestik agar kurs Rupiah melemah lebih cepat"
    ],
    "answerIndex": 1,
    "formulaHint": "LCT (diversifikasi mata uang transaksi langsung) + DHE SDA (menjaga devisa ekspor masuk & berputar di sistem keuangan dalam negeri) = stabilitas kurs & efisiensi biaya konversi.",
    "solution": [
      "Penyelesaian langsung lintas mata uang lokal (LCT) memangkas biaya spread konversi ganda melalui USD sekaligus mendiversifikasi risiko gejolak Dolar AS.",
      "Kewajiban retensi DHE SDA di perbankan nasional menambah suplai valas di pasar domestik sehingga memperkuat cadangan devisa dan stabilitas nilai tukar Rupiah."
    ]
  },
  {
    "id": "k11-cur-189",
    "conceptKey": "g11:bab10:pasar-perdana-ipo-vs-pasar-sekunder-pendanaan-emiten",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 10: Mekanisme Pasar Perdana vs Sekunder)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PT Energi Surya Nusantara melaksanakan penawaran umum perdana (IPO) di Pasar Perdana dengan melepas 500 juta lembar saham baru seharga Rp1.000/lembar. Enam bulan kemudian, harga sahamnya naik ke Rp1.450/lembar di Pasar Sekunder BEI dan Investor A menjual 100 ribu lembar sahamnya kepada Investor B. Perbedaan arus dana yang terjadi pada transaksi Pasar Perdana dibandingkan Pasar Sekunder tersebut adalah...",
    "media": {
      "type": "diagram_flow",
      "title": "Perbedaan Aliran Dana pada Pasar Perdana (IPO) vs Pasar Sekunder (BEI)",
      "caption": "Emiten hanya menerima dana segar saat penjualan saham baru di Pasar Perdana.",
      "data": {
        "steps": [
          "Pasar Perdana: Investor → Emiten (Rp500 M)",
          "Pencatatan Saham di BEI",
          "Pasar Sekunder: Investor B → Investor A",
          "Likuiditas & Pembentukan Harga Pasar"
        ]
      }
    },
    "options": [
      "Harga saham di Pasar Sekunder ditetapkan tetap Rp1.000/lembar selamanya oleh OJK tanpa mekanisme permintaan-penawaran",
      "Investor yang membeli saham di Pasar Perdana dilarang menjual kembali sahamnya di Pasar Sekunder selama 30 tahun",
      "Pada Pasar Perdana dana Rp500 miliar masuk langsung ke kas PT Energi Surya untuk ekspansi bisnis, sedangkan pada transaksi Pasar Sekunder dana Rp145 juta mengalir dari Investor B ke Investor A (tidak masuk kas emiten) tetapi memberi likuiditas bagi investor",
      "Pada transaksi Pasar Sekunder seluruh dana Rp145 juta masuk langsung ke kas PT Energi Surya sebagai modal kerja baru",
      "Pada Pasar Perdana emiten tidak memperoleh uang sama sekali karena seluruh dana menjadi milik Bursa Efek Indonesia"
    ],
    "answerIndex": 2,
    "formulaHint": "Pasar Perdana (IPO) = dana Investor → Emiten (modal ekspansi); Pasar Sekunder (BEI) = dana antar-Investor (menciptakan likuiditas & price discovery).",
    "solution": [
      "Saat IPO di Pasar Perdana, emiten menerbitkan saham baru sehingga dana 500 juta × Rp1.000 = Rp500 miliar masuk ke perusahaan untuk membiayai ekspansi pabrik/proyek.",
      "Di Pasar Sekunder BEI, perdagangan berlangsung antarinvestor (Investor B membayar Rp145 juta ke Investor A); emiten tidak menerima kas langsung, tetapi pasar sekunder likuid membuat investor percaya diri membeli saat IPO."
    ]
  },
  {
    "id": "k11-cur-190",
    "conceptKey": "g11:bab10:hubungan-terbalik-harga-obligasi-dan-suku-bunga-pasar",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA — Valuasi Obligasi, Kupon Tetap & Perubahan Suku Bunga Pasar",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Investor membeli Obligasi Negara bertenor 10 tahun bernilai nominal Rp100.000.000 dengan kupon tetap 6,5%/tahun. Satu tahun kemudian, Bank Indonesia menaikkan suku bunga acuan sehingga obligasi negara seri terbaru diterbitkan dengan kupon 8,0%/tahun. Apabila investor ingin menjual obligasi lama (kupon 6,5%) di pasar sekunder saat ini, dampak yang pasti terjadi terhadap harga jual obligasi lama tersebut adalah...",
    "options": [
      "Harga obligasi lama tetap mutlak Rp100.000.000 di pasar sekunder tanpa terpengaruh perubahan suku bunga pasar",
      "Pemerintah wajib mengganti tingkat kupon obligasi lama dari 6,5% menjadi 8,0% secara otomatis",
      "Obligasi negara berkupon tetap tidak pernah bisa diperdagangkan di pasar sekunder sebelum jatuh tempo",
      "Harga jual obligasi lama di pasar sekunder turun di bawah nilai nominal (terjual pada harga diskon), karena investor baru menuntut imbal hasil setara 8,0% sehingga hanya bersedia membeli obligasi berkupon 6,5% dengan harga lebih murah",
      "Harga jual obligasi lama melonjak di atas nilai nominal (harga premium) karena memiliki kupon 6,5% lebih kecil dari 8,0%"
    ],
    "answerIndex": 3,
    "formulaHint": "Harga Obligasi berbanding TERBALIK dengan suku bunga pasar: Bunga pasar ↑ → Harga obligasi lama ↓ (diskon); Bunga pasar ↓ → Harga obligasi lama ↑ (premium).",
    "solution": [
      "Obligasi lama hanya memberi kupon Rp6,5 juta/tahun, sementara obligasi baru bernominal sama memberi Rp8,0 juta/tahun.",
      "Agar menarik bagi pembeli di pasar sekunder, harga obligasi lama harus turun di bawah nominal (diskon) sehingga yield-to-maturity-nya naik mendekati 8,0%."
    ]
  },
  {
    "id": "k11-cur-191",
    "conceptKey": "g11:bab10:perhitungan-nab-unit-penyertaan-dan-return-reksa-dana",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Studi Kasus Imbal Hasil Reksa Dana Indeks",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Raka berinvestasi sebesar Rp15.000.000 pada sebuah Reksa Dana Indeks saat Nilai Aktiva Bersih per Unit Penyertaan (NAB/UP) sebesar Rp1.500 (tanpa biaya pembelian). Dua tahun kemudian, NAB/UP reksa dana tersebut naik menjadi Rp1.860 lalu Raka mencairkan seluruh unitnya. Berapakah jumlah unit penyertaan yang dimiliki Raka, total dana cair, dan persentase keuntungannya?",
    "options": [
      "10.000 unit penyertaan, dana cair Rp18.000.000, dan keuntungan investasi Rp3.000.000 (+20%)",
      "8.065 unit penyertaan, dana cair Rp15.000.000, dan keuntungan investasi Rp0 (0%)",
      "15.000 unit penyertaan, dana cair Rp27.900.000, dan keuntungan investasi Rp12.900.000 (+86%)",
      "10.000 unit penyertaan, dana cair Rp18.600.000, dan keuntungan investasi Rp3.600.000 (+19,35%)",
      "10.000 unit penyertaan, dana cair Rp18.600.000, dan keuntungan investasi Rp3.600.000 (+24%)"
    ],
    "answerIndex": 4,
    "formulaHint": "Unit = Modal ÷ NAB awal; Nilai Cair = Unit × NAB akhir; Return (%) = [(NAB akhir − NAB awal) ÷ NAB awal] × 100%.",
    "solution": [
      "Hitung jumlah unit penyertaan = Rp15.000.000 ÷ Rp1.500 = 10.000 unit.",
      "Hitung nilai pencairan akhir = 10.000 unit × Rp1.860 = Rp18.600.000 → keuntungan = Rp18.600.000 − Rp15.000.000 = Rp3.600.000.",
      "Persentase keuntungan = (Rp3.600.000 ÷ Rp15.000.000) × 100% = +24% (setara [1.860 − 1.500] ÷ 1.500)."
    ],
    "media": {
      "type": "table",
      "title": "Ringkasan Transaksi Investasi Reksa Dana Indeks Raka",
      "caption": "Transaksi pembelian tanpa biaya pembelian (subscription fee 0%).",
      "headers": [
        "Parameter Investasi",
        "Nilai"
      ],
      "rows": [
        [
          "Modal Investasi Awal",
          "Rp15.000.000"
        ],
        [
          "NAB/UP Saat Pembelian",
          "Rp1.500"
        ],
        [
          "Biaya Pembelian (Fee)",
          "0%"
        ],
        [
          "NAB/UP Saat Pencairan (Tahun ke-2)",
          "Rp1.860"
        ]
      ]
    }
  },
  {
    "id": "k11-cur-192",
    "conceptKey": "g11:bab10:perbandingan-saham-vs-obligasi-hak-risiko-dan-likuidasi",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 10: Perbandingan Saham vs Obligasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut merangkum perbandingan posisi hukum, bentuk imbal hasil, dan urutan hak klaim aset antara pemegang Saham Biasa dan pemegang Obligasi Korporasi apabila emiten mengalami kepailitan (likuidasi). Evaluasi yang paling akurat berdasarkan tabel tersebut adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Karakteristik Saham Biasa vs Obligasi Korporasi",
      "caption": "Investor wajib memahami perbedaan status kepemilikan dan prioritas klaim.",
      "headers": [
        "Aspek",
        "Saham Biasa (Ekuitas)",
        "Obligasi Korporasi (Utang)"
      ],
      "rows": [
        [
          "Status Pemegang",
          "Pemilik sebagian perusahaan",
          "Kreditur (pemberi pinjaman)"
        ],
        [
          "Imbal Hasil",
          "Dividen (fluktuatif) & capital gain",
          "Kupon bunga berkala & pokok saat jatuh tempo"
        ],
        [
          "Hak Suara RUPS",
          "Memiliki hak suara",
          "Tidak memiliki hak suara"
        ],
        [
          "Urutan Klaim Likuidasi",
          "Terakhir (residual claim)",
          "Lebih diprioritaskan sebelum pemegang saham"
        ]
      ]
    },
    "options": [
      "Pemegang obligasi menanggung risiko likuidasi lebih rendah karena berstatus kreditur dengan hak klaim lebih dulu dan imbal hasil terukur, sementara pemegang saham berpotensi meraih capital gain tak terbatas namun menjadi pihak terakhir penerima sisa aset saat pailit",
      "Pemegang saham biasa selalu didahulukan menerima pengembalian modal penuh sebelum seluruh utang obligasi dibayar saat perusahaan pailit",
      "Pemegang obligasi berhak memilih direksi perusahaan dalam RUPS karena telah meminjamkan modal",
      "Dividen saham bersifat wajib dibayarkan tetap setiap kuartal meskipun perusahaan mengalami kerugian besar",
      "Obligasi korporasi tidak memiliki tanggal jatuh tempo sehingga pokok pinjaman tidak pernah dikembalikan"
    ],
    "answerIndex": 0,
    "formulaHint": "Saham = bukti kepemilikan (return potensi tinggi, risiko tinggi, klaim terakhir); Obligasi = surat utang (kupon tetap/terukur, ada jatuh tempo, prioritas klaim di atas saham).",
    "solution": [
      "Secara hukum perseroan, kewajiban kepada karyawan, negara, dan kreditur (termasuk pemegang obligasi) dilunasi lebih dulu sebelum sisa aset dibagikan kepada pemegang saham (residual claimant).",
      "Sebagai kompensasi atas risiko lebih tinggi, pemegang saham memiliki hak suara di RUPS dan potensi kenaikan harga saham (capital gain) tanpa batas atas."
    ]
  },
  {
    "id": "k11-cur-193",
    "conceptKey": "g11:bab10:diversifikasi-portofolio-risiko-sistematis-vs-nonsistematis",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Analisis Manajemen Risiko Portofolio & Diversifikasi",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Investor A menempatkan 100% dananya pada satu saham perusahaan tambang batu bara. Investor B menyebar dananya ke 15 saham lintas sektor (perbankan, barang konsumsi, kesehatan, telekomunikasi) serta Obligasi Negara. Mengacu teori portofolio modern, jenis risiko yang berhasil ditekan oleh Investor B melalui diversifikasi dan jenis risiko yang tetap melekat pada seluruh pasar adalah...",
    "options": [
      "Menyebar dana pada 15 saham dari satu sektor tambang yang persis sama sudah memberikan diversifikasi sempurna",
      "Diversifikasi menekan risiko tidak sistematis (risiko spesifik satu emiten/sektor, seperti kebakaran pabrik atau salah kelola manajemen), tetapi tidak dapat menghilangkan risiko sistematis (risiko pasar menyeluruh seperti resesi global atau lonjakan suku bunga)",
      "Diversifikasi menghilangkan 100% seluruh risiko pasar termasuk dampak krisis keuangan global maupun perang",
      "Diversifikasi justru memperbesar risiko spesifik perusahaan dibandingkan membeli satu saham tunggal",
      "Risiko tidak sistematis hanya menimpa Obligasi Negara sedangkan saham tunggal bebas dari risiko perusahaan"
    ],
    "answerIndex": 1,
    "formulaHint": "Unsystematic risk (spesifik emiten) BISA dikurangi lewat diversifikasi lintas sektor/aset; Systematic risk (risiko makro/pasar) TIDAK bisa hilang sepenuhnya oleh diversifikasi.",
    "solution": [
      "Jika satu perusahaan mengalami skandal manajemen atau gangguan tambang, kerugian Investor B tertahan oleh kinerja 14 emiten sektor lain dan obligasi (unsystematic risk terdiversifikasi).",
      "Namun guncangan makroekonomi luas (seperti krisis global atau kenaikan suku bunga agresif) memengaruhi hampir semua aset secara bersamaan (systematic/market risk)."
    ]
  },
  {
    "id": "k11-cur-194",
    "conceptKey": "g11:bab10:indeks-ihsg-lq45-dan-analisis-fundamental-vs-teknikal",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 10: Indeks Saham & Analisis Investasi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Seorang investor jangka panjang (horizon 10 tahun) memeriksa laporan keuangan emiten perbankan yang tergabung dalam indeks LQ45: pertumbuhan laba bersih stabil 12%/tahun, rasio Return on Equity (ROE) 18%, rasio utang sehat, dan harga saham berada di bawah nilai intrinsik (PER wajar). Pendekatan analisis yang digunakan investor tersebut dan alasan pemilihan anggota indeks LQ45 adalah...",
    "options": [
      "Analisis Fundamental hanya berguna untuk perdagangan obligasi negara tanpa bisa dipakai pada saham",
      "Anggota indeks LQ45 dijamin oleh Bursa Efek Indonesia tidak pernah mengalami penurunan harga harian",
      "Analisis Fundamental untuk menilai nilai intrinsik dan kesehatan kinerja jangka panjang perusahaan, sedangkan LQ45 dipilih karena menghimpun 45 saham berlikuiditas tinggi, berkapitalisasi besar, dan berfundamental solid",
      "Analisis Teknikal murni karena hanya membaca pola grafik candlestick harian tanpa melihat laporan laba rugi",
      "Spekulasi gorengan jangka pendek karena indeks LQ45 berisi 45 saham termurah yang sering dihentikan perdagangannya"
    ],
    "answerIndex": 2,
    "formulaHint": "Analisis Fundamental = menilai laporan keuangan, ROE, PER, laba, & prospek bisnis (nilai intrinsik); Analisis Teknikal = pola pergerakan harga & volume historis. LQ45 = 45 saham paling likuid & fundamental kuat di BEI.",
    "solution": [
      "Evaluasi pertumbuhan laba bersih, ROE, struktur utang, dan valuasi PER terhadap nilai intrinsik merupakan inti Analisis Fundamental.",
      "Indeks LQ45 menyeleksi 45 saham dengan likuiditas transaksi tertinggi, kapitalisasi pasar besar, dan dukungan fundamental baik sehingga risiko saham tidak likuid lebih kecil."
    ]
  },
  {
    "id": "k11-cur-195",
    "conceptKey": "g11:bab10:dampak-kenaikan-bunga-global-terhadap-ihsg-dan-yield-sbn",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI — Transmisi Gejolak Pasar Keuangan Global ke Pasar Modal Domestik",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika imbal hasil obligasi pemerintah AS (US Treasury 10 tahun) melonjak dari 3,5% ke 5,0%, terjadi aksi jual oleh investor asing di pasar saham dan pasar obligasi negara berkembang (emerging markets), termasuk Indonesia. Rangkaian dampak transmisi pasar keuangan global tersebut dan strategi mitigasi domestik yang paling tepat adalah...",
    "options": [
      "Aksi jual SBN oleh investor asing menyebabkan harga SBN domestik melambung tinggi dan imbal hasilnya turun ke 1%",
      "Satu-satunya cara mencegah dampak global adalah menutup permanen Bursa Efek Indonesia dari seluruh investor",
      "Pergerakan suku bunga Amerika Serikat tidak memiliki jalur transmisi apa pun terhadap pasar modal negara terbuka",
      "Arus keluar portofolio asing (capital outflow) menekan IHSG, menurunkan harga SBN (mendorong yield SBN naik), dan melemahkan Rupiah; mitigasinya memperkuat basis investor ritel/institusi domestik, menjaga fundamental inflasi-fiskal, dan menstabilkan kurs secara terukur",
      "Kenaikan yield US Treasury membuat seluruh investor asing berbondong-bondong memindahkan dana masuk ke pasar saham negara berkembang"
    ],
    "answerIndex": 3,
    "formulaHint": "Yield US Treasury ↑ → selisih imbal hasil menyempit → outflow portofolio dari emerging markets → IHSG tertekan, harga SBN ↓ (yield ↑), kurs melemah → diredam basis investor domestik kuat & fundamental makro sehat.",
    "solution": [
      "Aset US Treasury dianggap berisiko sangat rendah (safe haven); saat yield-nya naik ke 5%, sebagian manajer dana global menarik modal portofolio dari negara berkembang.",
      "Memperdalam basis investor domestik (dana pensiun, asuransi, ritel SBN/reksa dana) serta menjaga defisit APBN dan inflasi tetap rendah membuat pasar keuangan domestik jauh lebih tahan banting."
    ],
    "media": {
      "type": "diagram_flow",
      "title": "Alur Transmisi Kenaikan Yield US Treasury ke Pasar Keuangan Emerging Markets",
      "caption": "Lonjakan imbal hasil aset aman global memicu penyesuaian portofolio lintas negara.",
      "data": {
        "steps": [
          "Yield US Treasury 3,5% → 5,0%",
          "Aksi Jual Investor Asing",
          "Tekanan IHSG, SBN & Kurs",
          "Strategi Mitigasi Domestik"
        ]
      }
    }
  },
  {
    "id": "k11-cur-196",
    "conceptKey": "g11:bab10:peran-g20-dan-kerja-sama-perpajakan-global-pilar-dua",
    "grade": 11,
    "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
    "subchapter_code": "11.06.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip Ekonomi Global — Kesepakatan Pajak Minimum Global 15% (G20 / OECD)",
    "source_url": "https://www.bi.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Forum ekonomi G20 dan OECD menyepakati aturan Pajak Minimum Global (Global Minimum Tax / Pilar 2) sebesar 15% bagi perusahaan multinasional raksasa beromzet global di atas EUR 750 juta. Masalah ekonomi global utama yang ingin diselesaikan melalui kerja sama multilateral tersebut adalah...",
    "options": [
      "Mewajibkan seluruh UMKM lokal di Indonesia membayar tarif pajak penghasilan minimum sebesar 15% dari omzet",
      "Menghapus kewenangan negara berkembang memungut pajak atas perusahaan tambang di wilayahnya sendiri",
      "Mendorong perusahaan teknologi raksasa memindahkan seluruh kantor pusatnya ke negara bertarif pajak 0%",
      "Menggantikan seluruh tarif bea masuk perdagangan barang internasional dengan pajak minimum global",
      "Menghentikan perlombaan penurunan tarif pajak antarnegara ke titik terendah (race to the bottom) dan praktik pengalihan laba korporasi multinasional ke negara suaka pajak (tax haven) yang menggerus penerimaan negara berkembang"
    ],
    "answerIndex": 4,
    "formulaHint": "Global Minimum Tax 15% (G20/OECD) menutup celah BEPS (Base Erosion and Profit Shifting) ke tax havens dan mengakhiri perang insentif pajak (race to the bottom) khusus korporasi multinasional raksasa.",
    "solution": [
      "Selama ini korporasi multinasional raksasa kerap memindahkan pencatatan laba ke negara suaka pajak bertarif mendekati 0% (profit shifting) sehingga negara tempat pasar/produksi berada kehilangan hak pajak.",
      "Kesepakatan G20 menetapkan pajak efektif minimum 15% (hanya bagi korporasi global beromzet > EUR 750 juta, bukan UMKM) guna menciptakan keadilan perpajakan internasional."
    ]
  },
  {
    "id": "k11-cur-197",
    "conceptKey": "g11:bab7:pph-op-uu-hpp-status-k2-dua-lapisan",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Penghitungan PPh Pasal 21 UU HPP)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pak Hendra berstatus menikah dengan 2 orang anak tanggungan (K/2) dan memiliki penghasilan neto sebesar Rp187.500.000 per tahun. Dengan PTKP wajib pajak pribadi Rp54.000.000, tambahan kawin Rp4.500.000, dan tambahan per tanggungan Rp4.500.000, berapakah PPh terutang Pak Hendra per tahun berdasarkan tarif progresif UU HPP (5% sampai Rp60 juta; 15% di atas Rp60 juta sampai Rp250 juta)?",
    "media": {
      "type": "table",
      "title": "Ringkasan Data Penghasilan & Tarif PPh OP (UU HPP)",
      "caption": "Hitung PKP = Penghasilan Neto - PTKP, lalu terapkan tarif berlapis.",
      "headers": [
        "Komponen",
        "Nilai"
      ],
      "rows": [
        [
          "Penghasilan Neto Setahun",
          "Rp187.500.000"
        ],
        [
          "Status Wajib Pajak",
          "K/2 (PTKP = Rp67.500.000)"
        ],
        [
          "Lapisan Tarif UU HPP",
          "5% (s.d. Rp60 jt); 15% (>Rp60 jt - Rp250 jt)"
        ]
      ]
    },
    "options": [
      "Rp12.000.000 per tahun (Rp1.000.000 per bulan)",
      "Rp18.000.000 per tahun (Rp1.500.000 per bulan)",
      "Rp6.000.000 per tahun (Rp500.000 per bulan)",
      "Rp13.000.000 per tahun (Rp1.083.333 per bulan)",
      "Rp10.500.000 per tahun (Rp875.000 per bulan)"
    ],
    "answerIndex": 0,
    "formulaHint": "PTKP K/2 = Rp54 jt + Rp4,5 jt + (2 x Rp4,5 jt) = Rp67,5 jt. PKP = Neto - PTKP, lalu hitung pajak bertingkat per lapisan.",
    "solution": [
      "Hitung PTKP status K/2: Rp54.000.000 + Rp4.500.000 + Rp9.000.000 = Rp67.500.000.",
      "Hitung Penghasilan Kena Pajak (PKP): Rp187.500.000 - Rp67.500.000 = Rp120.000.000.",
      "Terapkan tarif progresif UU HPP: Lapisan I (5% x Rp60.000.000 = Rp3.000.000) + Lapisan II (15% x Rp60.000.000 = Rp9.000.000) = Rp12.000.000 per tahun."
    ]
  },
  {
    "id": "k11-cur-198",
    "conceptKey": "g11:bab7:pph-op-uu-hpp-tiga-lapisan-tarif-25-persen",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Penghitungan PPh Progresif 3 Lapisan UU HPP",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Seorang konsultan lajang tanpa tanggungan (TK/0, PTKP Rp54.000.000) memperoleh penghasilan neto sebesar Rp354.000.000 dalam setahun. Dengan lapisan tarif UU HPP sebesar 5% (0 - Rp60 juta), 15% (>Rp60 juta - Rp250 juta), dan 25% (>Rp250 juta - Rp500 juta), berapakah total PPh Orang Pribadi yang harus dibayar konsultan tersebut?",
    "options": [
      "Rp75.000.000",
      "Rp44.000.000",
      "Rp45.000.000",
      "Rp39.000.000",
      "Rp57.500.000"
    ],
    "answerIndex": 1,
    "formulaHint": "PKP = Rp354 jt - Rp54 jt = Rp300 jt. Pecah PKP ke 3 lapisan: Rp60 jt (5%), Rp190 jt (15%), dan sisa Rp50 jt (25%).",
    "solution": [
      "Hitung PKP = Rp354.000.000 - Rp54.000.000 = Rp300.000.000.",
      "Lapisan I (5% x Rp60.000.000) = Rp3.000.000; Lapisan II (15% x Rp190.000.000) = Rp28.500.000; Lapisan III (25% x Rp50.000.000) = Rp12.500.000.",
      "Total PPh terutang = Rp3.000.000 + Rp28.500.000 + Rp12.500.000 = Rp44.000.000."
    ]
  },
  {
    "id": "k11-cur-199",
    "conceptKey": "g11:bab7:pph-21-batas-maksimum-biaya-jabatan-status-k1",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penghitungan PPh 21 dengan Plafon Biaya Jabatan",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Bu Ratna (status menikah dengan 1 anak / K/1, PTKP Rp63.000.000) bekerja sebagai manajer dengan gaji bruto Rp12.000.000/bulan. Ia membayar iuran pensiun sendiri Rp200.000/bulan dan berhak atas pengurang biaya jabatan sebesar 5% dari gaji bruto dengan batas maksimal Rp500.000/bulan. Berapakah PPh Pasal 21 terutang Bu Ratna dalam setahun berdasarkan tarif UU HPP?",
    "options": [
      "Rp4.710.000 per tahun",
      "Rp6.750.000 per tahun",
      "Rp4.890.000 per tahun",
      "Rp3.630.000 per tahun",
      "Rp5.190.000 per tahun"
    ],
    "answerIndex": 2,
    "formulaHint": "Cek batas biaya jabatan: 5% x Rp12 jt = Rp600.000, tetapi dibatasi maksimal Rp500.000/bulan. Hitung neto setahun, kurangi PTKP K/1, lalu terapkan tarif UU HPP.",
    "solution": [
      "Biaya jabatan = min(5% x Rp12.000.000; Rp500.000) = Rp500.000/bulan. Pengurang total/bulan = Rp500.000 + Rp200.000 = Rp700.000.",
      "Penghasilan neto/bulan = Rp12.000.000 - Rp700.000 = Rp11.300.000 -> Neto setahun = 12 x Rp11.300.000 = Rp135.600.000.",
      "PKP = Rp135.600.000 - Rp63.000.000 = Rp72.600.000. PPh terutang = (5% x Rp60.000.000) + (15% x Rp12.600.000) = Rp3.000.000 + Rp1.890.000 = Rp4.890.000/tahun."
    ]
  },
  {
    "id": "k11-cur-200",
    "conceptKey": "g11:bab7:pph-uu-hpp-evaluasi-perluasan-bracket-keadilan-vertikal",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Reformasi Tarif Progresif UU HPP)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C5",
    "prompt": "Melalui UU Harmonisasi Peraturan Perpajakan (UU HPP), pemerintah memperluas batas lapisan tarif 5% dari semula Rp50 juta menjadi Rp60 juta sekaligus menambah lapisan tarif baru 35% bagi PKP di atas Rp5 miliar. Evaluasi dampak reformasi struktur lapisan tarif tersebut terhadap asas keadilan perpajakan adalah...",
    "options": [
      "Menambah beban pajak kelompok pekerja berpenghasilan menengah ke bawah karena batas tarif 5% dipersempit",
      "Mengubah sistem PPh Orang Pribadi Indonesia dari tarif progresif menjadi tarif degresif",
      "Menghapus kewajiban pelaporan SPT tahunan bagi seluruh wajib pajak berpenghasilan di atas Rp5 miliar",
      "Meningkatkan keadilan vertikal: meringankan beban pajak kelompok berpenghasilan menengah-bawah melalui pelebaran lapisan 5% sekaligus menaikkan kontribusi wajib pajak super kaya pada lapisan 35%",
      "Menyamakan persentase potongan pajak semua warga negara tanpa mempertimbangkan kemampuan membayar"
    ],
    "answerIndex": 3,
    "formulaHint": "Keadilan vertikal (ability to pay) = semakin tinggi kemampuan ekonomis, semakin tinggi porsi kontribusi pajak; pelebaran lapisan 5% meringankan pekerja menengah.",
    "solution": [
      "Melebarkan batas tarif 5% hingga Rp60 juta membuat tambahan Rp10 juta PKP pekerja kelas menengah tidak lagi kena tarif 15%, sehingga menghemat pajak Rp1.000.000/tahun.",
      "Penambahan lapisan 35% di atas Rp5 miliar memperkuat sifat progresif pajak sesuai asas daya pikul (ability to pay) bagi wajib pajak berpenghasilan sangat tinggi."
    ]
  },
  {
    "id": "k11-cur-201",
    "conceptKey": "g11:bab7:pbb-p2-hitung-njop-njoptkp-njkp-tarif-daerah",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Penghitungan PBB-P2)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pak Darto memiliki sebidang tanah seluas 300 m² dengan NJOP Rp1.500.000/m² dan bangunan seluas 150 m² dengan NJOP Rp2.000.000/m². Berdasarkan Perda kabupaten setempat, NJOPTKP ditetapkan Rp15.000.000, persentase dasar pengenaan (NJKP) sebesar 40%, dan tarif PBB-P2 sebesar 0,2%. Berapakah PBB-P2 yang harus dibayar Pak Darto dalam satu tahun?",
    "media": {
      "type": "table",
      "title": "Rincian Objek PBB-P2 Milik Pak Darto",
      "caption": "NJOPTKP = Rp15.000.000; NJKP = 40%; Tarif PBB-P2 = 0,2%.",
      "headers": [
        "Objek Pajak",
        "Luas",
        "NJOP per m²"
      ],
      "rows": [
        [
          "Tanah / Bumi",
          "300 m²",
          "Rp1.500.000"
        ],
        [
          "Bangunan",
          "150 m²",
          "Rp2.000.000"
        ]
      ]
    },
    "options": [
      "Rp1.470.000",
      "Rp1.500.000",
      "Rp600.000",
      "Rp294.000",
      "Rp588.000"
    ],
    "answerIndex": 4,
    "formulaHint": "PBB-P2 = Tarif x NJKP% x (NJOP Total - NJOPTKP). Hitung dulu NJOP Tanah + NJOP Bangunan.",
    "solution": [
      "NJOP Tanah = 300 x Rp1.500.000 = Rp450.000.000; NJOP Bangunan = 150 x Rp2.000.000 = Rp300.000.000 -> Total NJOP = Rp750.000.000.",
      "NJOP Kena Pajak = Rp750.000.000 - Rp15.000.000 = Rp735.000.000.",
      "NJKP (40%) = 40% x Rp735.000.000 = Rp294.000.000 -> PBB-P2 terutang = 0,2% x Rp294.000.000 = Rp588.000."
    ]
  },
  {
    "id": "k11-cur-202",
    "conceptKey": "g11:bab7:ppn-11-mekanisme-pajak-keluaran-vs-pajak-masukan",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Mekanisme Pengkreditan PPN 11%",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "PT Sinar Furnitur (Pengusaha Kena Pajak) pada bulan Oktober membeli bahan baku kayu olahan kena PPN senilai Rp250.000.000 (belum termasuk PPN) dan menjual seluruh produk mebel jadi senilai Rp400.000.000 (belum termasuk PPN). Dengan tarif PPN 11%, berapakah status dan nominal PPN yang wajib disetorkan PT Sinar Furnitur ke kas negara?",
    "options": [
      "PPN Kurang Bayar sebesar Rp16.500.000 (Pajak Keluaran Rp44.000.000 dikurangi Pajak Masukan Rp27.500.000)",
      "PPN Kurang Bayar sebesar Rp44.000.000 karena Pajak Masukan tidak pernah dapat dikreditkan",
      "PPN Lebih Bayar sebesar Rp16.500.000 sehingga perusahaan meminta restitusi ke negara",
      "PPN Kurang Bayar sebesar Rp27.500.000 berdasarkan nilai pembelian bahan baku kayu",
      "PPN Kurang Bayar sebesar Rp71.500.000 karena Pajak Keluaran dan Pajak Masukan dijumlahkan"
    ],
    "answerIndex": 0,
    "formulaHint": "PPN Disetor = Pajak Keluaran (11% x Penjualan) - Pajak Masukan (11% x Pembelian BKP). Hanya nilai tambah (Rp150 jt) yang dikenai pajak bersih.",
    "solution": [
      "Hitung Pajak Keluaran (PPN saat menjual): 11% x Rp400.000.000 = Rp44.000.000.",
      "Hitung Pajak Masukan (PPN saat membeli bahan baku): 11% x Rp250.000.000 = Rp27.500.000.",
      "Karena Pajak Keluaran > Pajak Masukan, terjadi PPN Kurang Bayar sebesar Rp44.000.000 - Rp27.500.000 = Rp16.500.000 (tepat 11% dari nilai tambah Rp150.000.000)."
    ]
  },
  {
    "id": "k11-cur-203",
    "conceptKey": "g11:bab7:ppn-dan-ppnbm-hitung-harga-mobil-mewah-dan-sifat",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penghitungan PPN 11% dan PPnBM 20% atas Barang Mewah",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Sebuah dealer mengimpor mobil sedan mewah dengan Dasar Pengenaan Pajak (DPP) Rp600.000.000 yang dikenai PPN 11% sekaligus PPnBM sebesar 20%. Berapakah total harga yang harus dibayar termasuk kedua pajak tersebut, dan bagaimana perbedaan pemungutan PPnBM dibandingkan PPN?",
    "options": [
      "Total Rp720.000.000; PPnBM dipungut berulang pada setiap rantai distribusi hingga pembeli akhir",
      "Total Rp786.000.000 (PPN Rp66 juta + PPnBM Rp120 juta); PPnBM hanya dipungut satu kali pada tingkat pabrikan atau impor dan tidak dapat dikreditkan",
      "Total Rp799.200.000; PPnBM dapat dikreditkan terhadap PPN Masukan setiap bulan",
      "Total Rp666.000.000; mobil mewah yang sudah dikenai PPnBM dibebaskan dari PPN 11%",
      "Total Rp786.000.000; PPnBM merupakan pajak daerah yang masuk ke kas pemerintah kabupaten/kota"
    ],
    "answerIndex": 1,
    "formulaHint": "Total Bayar = DPP + (11% x DPP) + (20% x DPP). PPnBM = pajak pusat, dipungut 1 kali di hulu (pabrikan/impor), dan tidak bisa dikreditkan.",
    "solution": [
      "Hitung PPN = 11% x Rp600.000.000 = Rp66.000.000; PPnBM = 20% x Rp600.000.000 = Rp120.000.000 (total pajak Rp186.000.000).",
      "Total harga termasuk pajak = Rp600.000.000 + Rp186.000.000 = Rp786.000.000.",
      "Berbeda dengan PPN yang dipungut di tiap mata rantai dan dapat dikreditkan, PPnBM hanya dipungut satu kali pada saat impor atau penyerahan oleh pabrikan serta tidak dapat dikreditkan."
    ]
  },
  {
    "id": "k11-cur-204",
    "conceptKey": "g11:bab7:ppn-evaluasi-sifat-objektif-dampak-regresif-pangan",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Dampak Sosial PPN & Fasilitas Bebas PPN)",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Meskipun tarif PPN secara hukum bersifat proporsional (11% untuk semua pembeli), para ekonom menilai PPN dapat menimbulkan beban efektif yang bersifat regresif terhadap rumah tangga miskin. Mengapa demikian, dan instrumen kebijakan apa yang digunakan pemerintah untuk meredam dampak regresif tersebut?",
    "options": [
      "Karena rumah tangga kaya membayar tarif PPN 2% sedangkan rumah tangga miskin membayar 11% di kasir",
      "Karena PPN hanya dipungut pada wilayah pedesaan dan tidak berlaku di pusat perbelanjaan kota",
      "Karena proporsi pendapatan rumah tangga miskin yang habis untuk konsumsi jauh lebih besar daripada orang kaya, sehingga pemerintah membebaskan PPN atas kebutuhan pokok strategis, jasa pendidikan, dan kesehatan dasar",
      "Karena rumah tangga miskin wajib membayar PPN sekaligus PPnBM atas seluruh bahan pangan pokok",
      "Karena PPN tidak dapat dialihkan dari produsen kepada konsumen akhir melalui harga jual barang"
    ],
    "answerIndex": 2,
    "formulaHint": "Beban efektif PPN = (PPN dibayar / Total Pendapatan). Karena APC orang miskin mendekati 1, porsi PPN terhadap pendapatannya lebih besar -> diredam lewat pembebasan PPN kebutuhan pokok.",
    "solution": [
      "Rumah tangga berpendapatan rendah membelanjakan hampir seluruh penghasilannya untuk konsumsi, sedangkan rumah tangga kaya menabung sebagian besar pendapatannya. Akibatnya rasio PPN terhadap pendapatan lebih tinggi pada kelompok miskin (efek regresif).",
      "Untuk menjaga keadilan, UU perpajakan memberi fasilitas pembebasan PPN pada bahan pangan pokok, jasa kesehatan medis, pendidikan, serta angkutan umum."
    ]
  },
  {
    "id": "k11-cur-205",
    "conceptKey": "g11:bab7:utang-negara-hitung-rasio-utang-pdb-batas-60-persen",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Batas Aman Rasio Utang Negara)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada akhir tahun anggaran, total akumulasi utang pemerintah pusat suatu negara tercatat sebesar Rp8.400 triliun, sedangkan Produk Domestik Bruto (PDB) nominal tahun tersebut mencapai Rp21.000 triliun. Berapakah rasio utang terhadap PDB negara tersebut dan bagaimana statusnya terhadap batas maksimal UU Keuangan Negara (60% dari PDB)?",
    "options": [
      "Rasio 25% terhadap PDB; melampaui batas maksimal undang-undang",
      "Rasio 60% terhadap PDB; tepat menyentuh ambang batas darurat fiskal",
      "Rasio 45% terhadap PDB; melampaui batas maksimal 30% yang ditetapkan UU",
      "Rasio 40% terhadap PDB; masih berada dalam koridor aman di bawah batas maksimal 60% PDB",
      "Rasio 4% terhadap PDB; utang negara dianggap telah lunas sepenuhnya"
    ],
    "answerIndex": 3,
    "formulaHint": "Rasio Utang terhadap PDB = (Total Utang Pemerintah / PDB Nominal) x 100%. Batas UU No. 17 Tahun 2003 adalah maksimal 60% dari PDB.",
    "solution": [
      "Hitung rasio utang terhadap PDB = (Rp8.400 triliun / Rp21.000 triliun) x 100% = 40%.",
      "Sesuai UU No. 17 Tahun 2003 tentang Keuangan Negara, ambang batas kumulatif utang pemerintah pusat dan daerah maksimal 60% dari PDB, sehingga rasio 40% masih tergolong aman secara hukum fiskal."
    ]
  },
  {
    "id": "k11-cur-206",
    "conceptKey": "g11:bab7:sbn-ritel-domestik-vs-utang-valas-risiko-kurs",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.05",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Analisis Pembiayaan Defisit via SBN Ritel Domestik vs Valas",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Untuk membiayai defisit APBN pembangunan infrastruktur, Kementerian Keuangan semakin memprioritaskan penerbitan Surat Berharga Negara (SBN) ritel dalam mata uang Rupiah (seperti ORI dan Sukuk Ritel) kepada investor domestik dibandingkan pinjaman luar negeri berdenominasi Dolar AS. Keunggulan strategis utama dari kebijakan tersebut adalah...",
    "options": [
      "Menghapus seluruh kewajiban pemerintah membayar kupon atau imbal hasil kepada investor",
      "Membuat pemerintah tidak perlu lagi mengembalikan pokok utang saat SBN jatuh tempo",
      "Menjamin nilai tukar Rupiah tidak akan pernah berubah sepanjang sejarah",
      "Mewajibkan Bank Indonesia mencetak uang baru setiap bulan untuk melunasi kupon SBN",
      "Mengurangi risiko gejolak nilai tukar (currency mismatch) saat Rupiah melemah, menjaga aliran pembayaran kupon tetap berputar di dalam negeri, serta memperdalam inklusi pasar keuangan domestik"
    ],
    "answerIndex": 4,
    "formulaHint": "Utang Rupiah domestik (SBN Ritel) bebas risiko lonjakan beban pokok akibat depresiasi kurs (currency mismatch) dan mempertahankan imbal hasil di dalam perekonomian nasional.",
    "solution": [
      "Ketika Rupiah melemah terhadap Dolar AS, nilai pokok dan bunga utang valas dalam Rupiah otomatis membengkak (currency mismatch), sementara SBN Rupiah tetap stabil dalam mata uang lokal.",
      "Selain itu, pembayaran kupon ORI/Sukuk Ritel mengalir kembali ke masyarakat domestik sehingga turut menggerakkan konsumsi dan tabungan nasional."
    ]
  },
  {
    "id": "k11-cur-207",
    "conceptKey": "g11:bab7:dana-perimbangan-klasifikasi-dau-dak-dbh-kasus",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.05",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Dana Perimbangan / Transfer ke Daerah)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam skema Transfer ke Daerah (TKD), pemerintah pusat menyalurkan tiga jenis dana dengan tujuan berbeda: (1) Dana bersumber dari persentase penerimaan pajak pusat dan sumber daya alam migas/minerba yang dihasilkan daerah penghasil, (2) Dana blok untuk memeratakan kemampuan keuangan antardaerah dan menutup celah fiskal termasuk belanja pegawai ASN daerah, serta (3) Dana khusus bertarget untuk membangun ruang kelas sekolah dan irigasi prioritas nasional. Ketiga dana tersebut secara berurutan adalah...",
    "options": [
      "Dana Bagi Hasil (DBH), Dana Alokasi Umum (DAU), dan Dana Alokasi Khusus (DAK)",
      "Dana Alokasi Umum (DAU), Dana Alokasi Khusus (DAK), dan Dana Bagi Hasil (DBH)",
      "Dana Alokasi Khusus (DAK), Dana Desa, dan Dana Bagi Hasil (DBH)",
      "Pendapatan Asli Daerah (PAD), Dana Alokasi Umum (DAU), dan Dana Bagi Hasil (DBH)",
      "Dana Bagi Hasil (DBH), Dana Alokasi Khusus (DAK), dan Dana Alokasi Umum (DAU)"
    ],
    "answerIndex": 0,
    "formulaHint": "DBH = bagi hasil pajak pusat & SDA daerah; DAU = pemerataan celah fiskal antardaerah; DAK = pendanaan kegiatan fisik/nonfisik prioritas nasional tertentu.",
    "solution": [
      "(1) Pembagian persentase penerimaan pajak pusat & SDA kepada daerah penghasil adalah Dana Bagi Hasil (DBH).",
      "(2) Dana pemerataan kapasitas fiskal antardaerah (horizontal) adalah Dana Alokasi Umum (DAU).",
      "(3) Dana yang penggunaannya dikhususkan untuk proyek prioritas nasional tertentu (pendidikan, kesehatan, irigasi) adalah Dana Alokasi Khusus (DAK)."
    ]
  },
  {
    "id": "k11-cur-208",
    "conceptKey": "g11:bab7:evaluasi-kesinambungan-utang-r-vs-g-debt-sustainability",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.05",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Analisis Kesinambungan Utang (Debt Sustainability)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Para ekonom menilai rasio utang pemerintah terhadap PDB tidak cukup dilihat dari besar nominal utangnya saja, melainkan dari syarat kesinambungan utang (debt sustainability). Apabila keseimbangan primer APBN dijaga seimbang (mendekati nol), kondisi makroekonomi yang menyebabkan rasio utang terhadap PDB secara alami menurun dari tahun ke tahun adalah...",
    "options": [
      "Suku bunga rata-rata utang negara (r) jauh lebih tinggi dibandingkan laju pertumbuhan PDB nominal (g)",
      "Laju pertumbuhan ekonomi/PDB nominal (g) lebih tinggi dibandingkan suku bunga rata-rata utang negara (r), ditopang penggunaan utang pada belanja produktif yang memicu ekspansi PDB",
      "Pemerintah terus meminjam dana baru hanya untuk membayar bunga utang lama sementara PDB menyusut",
      "Seluruh penerimaan pajak dihapuskan dan diganti penerbitan surat utang jangka pendek setiap bulan",
      "Nilai tukar mata uang domestik mengalami depresiasi tajam sementara 100% utang berbentuk valuta asing"
    ],
    "answerIndex": 1,
    "formulaHint": "Dinamika rasio utang: jika keseimbangan primer = 0, rasio Utang/PDB akan turun selama pertumbuhan PDB nominal (g) > suku bunga utang efektif (r).",
    "solution": [
      "Rasio Utang/PDB memiliki pembilang (Utang, tumbuh sebesar suku bunga r bila primer seimbang) dan penyebut (PDB nominal, tumbuh sebesar g).",
      "Jika g > r, pertumbuhan penyebut (kapasitas ekonomi & basis pajak) lebih cepat daripada pertumbuhan beban bunga utang sehingga rasio Utang/PDB menyusut secara sehat dan berkelanjutan."
    ]
  },
  {
    "id": "k11-cur-209",
    "conceptKey": "g11:bab4:fisher-hitung-mv-pt-kenaikan-jumlah-uang-beredar",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Teori Kuantitas Uang Irving Fisher)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam perekonomian Negara Bahari berlaku persamaan kuantitas Irving Fisher MV = PT. Mula-mula jumlah uang beredar (M) = Rp400 miliar, kecepatan peredaran uang (V) = 5 kali/tahun, dan volume transaksi barang (T) = 200 juta unit. Jika bank sentral menambah jumlah uang beredar sebesar 25% sementara V dan T diasumsikan tetap dalam jangka pendek, tingkat harga umum (P) akan berubah dari...",
    "options": [
      "Rp10.000/unit menjadi Rp10.500/unit",
      "Rp8.000/unit menjadi Rp10.000/unit",
      "Rp10.000/unit menjadi Rp12.500/unit (naik proporsional tepat 25%)",
      "Rp12.500/unit menjadi Rp10.000/unit (turun 20%)",
      "Rp2.000/unit menjadi Rp2.500/unit"
    ],
    "answerIndex": 2,
    "formulaHint": "P = (M x V) / T. Jika V dan T konstan, persentase kenaikan M akan menaikkan tingkat harga P dengan persentase yang persis sama.",
    "solution": [
      "Tingkat harga awal: P1 = (Rp400.000 juta x 5) / 200 juta = Rp10.000/unit.",
      "Setelah M naik 25%: M2 = 1,25 x Rp400 miliar = Rp500 miliar.",
      "Tingkat harga baru: P2 = (Rp500.000 juta x 5) / 200 juta = Rp12.500/unit (naik tepat 25% sesuai proporsi kenaikan M)."
    ]
  },
  {
    "id": "k11-cur-210",
    "conceptKey": "g11:bab4:fisher-perubahan-simultan-m-v-t-tingkat-harga-stabil",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT / OSN Ekonomi - Analisis Simultan Persamaan MV = PT",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Selama satu tahun, jumlah uang beredar (M) di suatu negara meningkat 20%, kecepatan peredaran uang (V) menurun 10% karena masyarakat lebih gemar menahan kas, dan volume produksi/transaksi barang (T) tumbuh 8%. Berdasarkan persamaan kuantitas Irving Fisher MV = PT, perubahan tingkat harga umum (P) pada tahun tersebut adalah...",
    "options": [
      "Naik sebesar 20% karena mengikuti persentase pertumbuhan jumlah uang beredar",
      "Naik sebesar 18% dari penjumlahan perubahan M dan T dikurangi V",
      "Turun sebesar 2% karena penurunan kecepatan uang lebih dominan",
      "Tetap stabil (inflasi 0%) karena faktor pembilang (1,20 x 0,90 = 1,08) tepat sama dengan pertumbuhan volume barang (1,08)",
      "Naik sebesar 2% karena pertumbuhan M melebihi penjumlahan penurunan V dan kenaikan T"
    ],
    "answerIndex": 3,
    "formulaHint": "Gunakan rasio pengali: P2/P1 = (M2/M1 x V2/V1) / (T2/T1). Hitung (1,20 x 0,90) / 1,08.",
    "solution": [
      "Nyatakan setiap variabel dalam faktor pengali terhadap kondisi awal: M2 = 1,20 M1, V2 = 0,90 V1, dan T2 = 1,08 T1.",
      "Substitusi ke rasio P: P2 / P1 = (1,20 x 0,90) / 1,08 = 1,08 / 1,08 = 1,00.",
      "Karena P2 = P1, tingkat harga umum tidak berubah (laju inflasi = 0%)."
    ]
  },
  {
    "id": "k11-cur-211",
    "conceptKey": "g11:bab4:keynes-klasifikasi-tiga-motif-memegang-uang-kasus",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Teori Liquidity Preference Keynes)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Perhatikan tiga keputusan pengelolaan kas rumah tangga berikut: (1) Pak Adi menyimpan Rp3.000.000 di dompet digital untuk membayar listrik, ongkos transportasi, dan belanja harian bulan ini, (2) Bu Sari menyisihkan Rp15.000.000 di tabungan likuid sebagai dana darurat kesehatan bila sewaktu-waktu anggota keluarga sakit, dan (3) Riko menahan dana kas Rp40.000.000 menunggu harga obligasi turun agar bisa membeli saat suku bunga naik. Ketiga perilaku tersebut mencerminkan motif memegang uang Keynes secara berurutan, yaitu...",
    "options": [
      "Motif spekulasi, motif transaksi, dan motif berjaga-jaga",
      "Motif berjaga-jaga, motif spekulasi, dan motif transaksi",
      "Motif transaksi, motif spekulasi, dan motif berjaga-jaga",
      "Motif investasi riil, motif transaksi, dan motif tabungan wajib",
      "Motif transaksi, motif berjaga-jaga (precautionary), dan motif spekulasi"
    ],
    "answerIndex": 4,
    "formulaHint": "Teori Liquidity Preference Keynes: Transaksi (kebutuhan rutin, dipengaruhi Y), Berjaga-jaga (risiko tak terduga, dipengaruhi Y), Spekulasi (peluang pasar obligasi/aset, dipengaruhi suku bunga i).",
    "solution": [
      "(1) Menyimpan uang untuk pembayaran kebutuhan rutin bulanan adalah Motif Transaksi.",
      "(2) Menyisihkan dana likuid untuk kejadian tak terduga (sakit/darurat) adalah Motif Berjaga-jaga (precautionary motive).",
      "(3) Menahan kas demi memanfaatkan pergerakan harga obligasi/suku bunga adalah Motif Spekulasi."
    ]
  },
  {
    "id": "k11-cur-212",
    "conceptKey": "g11:bab4:keynes-hubungan-suku-bunga-harga-obligasi-spekulasi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Analisis Permintaan Uang Spekulasi & Harga Obligasi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Dalam teori permintaan uang Keynes, mengapa permintaan uang untuk motif spekulasi berhubungan NEGATIF (berbanding terbalik) dengan tingkat suku bunga pasar?",
    "options": [
      "Karena saat suku bunga pasar tinggi, biaya peluang memegang uang tunai mahal dan harga obligasi sedang murah (berpotensi naik di masa depan), sehingga investor lebih memilih membeli obligasi daripada memegang kas",
      "Karena saat suku bunga pasar naik, bank melarang masyarakat menarik uang tunai di ATM",
      "Karena motif spekulasi hanya dipengaruhi oleh besarnya pendapatan gaji bulanan dan tidak terkait suku bunga",
      "Karena kenaikan suku bunga otomatis membuat harga seluruh obligasi lama melonjak setinggi-tingginya",
      "Karena saat suku bunga sangat rendah, obligasi memberikan imbal hasil kupon paling tinggi dibanding kas"
    ],
    "answerIndex": 0,
    "formulaHint": "Harga obligasi berbanding terbalik dengan suku bunga pasar. Saat bunga tinggi -> obligasi murah & biaya peluang kas mahal -> orang beli obligasi -> permintaan kas spekulasi turun.",
    "solution": [
      "Uang tunai tidak memberi bunga, sehingga suku bunga merupakan biaya peluang (opportunity cost) dari memegang kas.",
      "Ketika suku bunga tinggi, harga obligasi sedang rendah dan berpeluang memberi capital gain jika suku bunga turun nanti; investor pun mengalihkan kas ke obligasi sehingga permintaan uang spekulasi rendah."
    ]
  },
  {
    "id": "k11-cur-213",
    "conceptKey": "g11:bab4:keynes-evaluasi-liquidity-trap-kebijakan-moneter-fiskal",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Fenomena Perangkap Likuiditas (Liquidity Trap)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Sebuah negara mengalami resesi berkepanjangan dengan suku bunga acuan sudah sangat rendah mendekati 0%, namun masyarakat dan perbankan memilih menimbun uang tunai daripada membeli obligasi atau menyalurkan kredit (kondisi Liquidity Trap). Implikasi kondisi tersebut terhadap efektivitas kebijakan ekonomi makro adalah...",
    "options": [
      "Kebijakan moneter ekspansif menjadi paling ampuh karena tambahan uang beredar langsung menurunkan suku bunga menjadi negatif ekstrem",
      "Kebijakan moneter ekspansif menjadi tidak efektif karena kurva permintaan uang mendatar (elastis sempurna) sehingga tambahan uang hanya ditahan sebagai kas; pemerintah perlu mengandalkan kebijakan fiskal ekspansif (belanja G) untuk menggerakkan ekonomi",
      "Pemerintah wajib menaikkan pajak setinggi mungkin agar masyarakat semakin banyak menyimpan uang tunai",
      "Permintaan uang spekulasi turun ke nol sehingga seluruh warga memborong obligasi berimbal hasil 0%",
      "Inflasi langsung melonjak melampaui 100% pada hari yang sama saat suku bunga mendekati nol"
    ],
    "answerIndex": 1,
    "formulaHint": "Liquidity Trap: suku bunga di batas bawah, kurva Md horizontal -> ekspansi Ms tidak menurunkan suku bunga -> moneter tumpul, fiskal ekspansif menjadi kunci utama.",
    "solution": [
      "Pada kondisi Liquidity Trap, publik memperkirakan suku bunga tidak bisa turun lebih rendah lagi (harga obligasi terlalu mahal dan berisiko rugi modal), sehingga mereka rela memegang berapa pun tambahan uang sebagai kas.",
      "Akibatnya ekspansi moneter gagal menurunkan suku bunga maupun mendorong investasi, sehingga stimulus fiskal langsung (belanja infrastruktur/padat karya) menjadi instrumen paling efektif."
    ]
  },
  {
    "id": "k11-cur-214",
    "conceptKey": "g11:bab4:fisher-hitung-velocity-dan-dampak-pembayaran-digital",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.03",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Velocity of Money & Digitalisasi Pembayaran",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diketahui PDB nominal (P x T) suatu perekonomian sebesar Rp18.000 triliun dan jumlah uang beredar (M) sebesar Rp3.000 triliun. Berapakah kecepatan perputaran uang (V) saat ini, dan jika perluasan sistem pembayaran instan QRIS mempercepat V menjadi 7,5 kali/tahun sementara M dan output riil T tetap, berapakah persentase kenaikan tingkat harga (P)?",
    "options": [
      "V awal = 5 kali/tahun; tingkat harga P naik 50%",
      "V awal = 6 kali/tahun; tingkat harga P turun 20%",
      "V awal = 6 kali/tahun; tingkat harga P naik sebesar 25%",
      "V awal = 0,17 kali/tahun; tingkat harga P tetap 0%",
      "V awal = 6 kali/tahun; tingkat harga P naik sebesar 15%"
    ],
    "answerIndex": 2,
    "formulaHint": "V = (P x T) / M. Jika M dan T tetap, persentase kenaikan P sama dengan persentase kenaikan V = ((V2 - V1) / V1) x 100%.",
    "solution": [
      "Hitung kecepatan perputaran uang awal: V1 = Rp18.000 triliun / Rp3.000 triliun = 6 kali per tahun.",
      "Kenaikan V dari 6 menjadi 7,5 berarti pertumbuhan V sebesar ((7,5 - 6) / 6) x 100% = 25%.",
      "Dari persamaan MV = PT dengan M dan T konstan, naiknya V sebesar 25% mendorong kenaikan tingkat harga P sebesar 25%."
    ]
  },
  {
    "id": "k11-cur-215",
    "conceptKey": "g11:bab4:indeks-harga-hitung-laspeyres-tiga-komoditas",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Indeks Harga Laspeyres)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Tabel berikut memuat harga dan kuantitas tiga bahan pangan pokok pada tahun dasar (2024) dan tahun berjalan (2025). Berdasarkan metode Indeks Harga Laspeyres (IL), berapakah nilai indeks harga tahun 2025 dan persentase kenaikan harga tertimbangnya?",
    "media": {
      "type": "table",
      "title": "Data Harga & Kuantitas Bahan Pangan Pokok (2024 - 2025)",
      "caption": "Laspeyres memakai kuantitas tahun dasar (Q0) sebagai penimbang.",
      "headers": [
        "Komoditas",
        "P2024 (P0)",
        "Q2024 (Q0)",
        "P2025 (Pn)"
      ],
      "rows": [
        [
          "Beras (kg)",
          "Rp10.000",
          "10",
          "Rp12.000"
        ],
        [
          "Minyak (liter)",
          "Rp15.000",
          "4",
          "Rp16.500"
        ],
        [
          "Gula (kg)",
          "Rp8.000",
          "5",
          "Rp8.800"
        ]
      ]
    },
    "options": [
      "IL = 110,0 (kenaikan harga tertimbang 10%)",
      "IL = 112,5 (kenaikan harga tertimbang 12,5%)",
      "IL = 120,0 (kenaikan harga tertimbang 20%)",
      "IL = 115,0 (kenaikan harga tertimbang 15%)",
      "IL = 113,3 (kenaikan harga tertimbang 13,3%)"
    ],
    "answerIndex": 3,
    "formulaHint": "IL = (Jumlah Pn x Q0) / (Jumlah P0 x Q0) x 100.",
    "solution": [
      "Hitung total nilai tahun dasar (P0 x Q0): (10.000 x 10) + (15.000 x 4) + (8.000 x 5) = 100.000 + 60.000 + 40.000 = Rp200.000.",
      "Hitung total nilai tahun berjalan dengan bobot Q0 (Pn x Q0): (12.000 x 10) + (16.500 x 4) + (8.800 x 5) = 120.000 + 66.000 + 44.000 = Rp230.000.",
      "Indeks Laspeyres = (230.000 / 200.000) x 100 = 115,0 (kenaikan harga tertimbang sebesar 15%)."
    ]
  },
  {
    "id": "k11-cur-216",
    "conceptKey": "g11:bab4:indeks-harga-hitung-paasche-dan-bias-substitusi",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Perhitungan Indeks Paasche & Bias Substitusi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui data tiga komoditas konsumsi berikut: Komoditas A (P0 = Rp10.000, Pn = Rp12.500, Qn = 8), Komoditas B (P0 = Rp15.000, Pn = Rp16.000, Qn = 6), dan Komoditas C (P0 = Rp10.000, Pn = Rp10.000, Qn = 3). Berapakah Indeks Harga Paasche (IP) dan mengapa nilai IP lazimnya sedikit lebih rendah dibanding Indeks Laspeyres saat harga barang berubah tajam?",
    "options": [
      "IP = 115,0; karena Paasche mengabaikan perubahan kuantitas pembelian konsumen",
      "IP = 112,0; karena Paasche hanya menghitung barang yang harganya turun",
      "IP = 118,0; karena Paasche menggunakan kuantitas tahun dasar yang tidak berubah",
      "IP = 108,5; karena Paasche tidak memasukkan harga tahun dasar dalam pembagi",
      "IP = 113,0; karena Paasche memakai bobot kuantitas tahun berjalan (Qn) yang sudah mencerminkan peralihan konsumen dari barang mahal ke substitusi lebih murah"
    ],
    "answerIndex": 4,
    "formulaHint": "IP = (Jumlah Pn x Qn) / (Jumlah P0 x Qn) x 100. Paasche mencerminkan efek substitusi konsumen pada tahun berjalan.",
    "solution": [
      "Hitung jumlah P0 x Qn = (10.000 x 8) + (15.000 x 6) + (10.000 x 3) = 80.000 + 90.000 + 30.000 = Rp200.000.",
      "Hitung jumlah Pn x Qn = (12.500 x 8) + (16.000 x 6) + (10.000 x 3) = 100.000 + 96.000 + 30.000 = Rp226.000.",
      "IP = (226.000 / 200.000) x 100 = 113,0. Karena konsumen mengurangi pembelian barang yang naik tajam pada Qn, indeks Paasche cenderung lebih rendah dari Laspeyres."
    ]
  },
  {
    "id": "k11-cur-217",
    "conceptKey": "g11:bab4:inflasi-hitung-laju-dari-ihk-dan-klasifikasi-keparahan",
    "grade": 11,
    "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
    "subchapter_code": "11.02.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 4: Laju Inflasi & Kategori Inflasi)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Indeks Harga Konsumen (IHK) Kota Harmoni tercatat sebesar 120,0 pada Desember 2024 dan meningkat menjadi 129,6 pada Desember 2025. Berapakah laju inflasi tahunan (year-on-year) tahun 2025 dan termasuk kategori tingkat keparahan apakah inflasi tersebut?",
    "options": [
      "8,0% per tahun dan tergolong inflasi ringan (kurang dari 10% per tahun)",
      "9,6% per tahun dan tergolong inflasi sedang (10% - 30% per tahun)",
      "7,4% per tahun dan tergolong inflasi berat (30% - 100% per tahun)",
      "8,0% per tahun dan tergolong hiperinflasi (di atas 100% per tahun)",
      "9,6% per tahun dan tergolong deflasi ringan"
    ],
    "answerIndex": 0,
    "formulaHint": "Laju Inflasi = ((IHKt - IHKt-1) / IHKt-1) x 100%. Kategori: <10% ringan, 10-30% sedang, 30-100% berat, >100% hiperinflasi.",
    "solution": [
      "Hitung selisih IHK = 129,6 - 120,0 = 9,6.",
      "Hitung laju inflasi = (9,6 / 120,0) x 100% = 8,0% per tahun (bukan langsung 9,6% karena pembaginya IHK tahun sebelumnya 120, bukan 100).",
      "Karena 8,0% berada di bawah 10% per tahun, inflasi tersebut tergolong inflasi ringan."
    ]
  },
  {
    "id": "k11-cur-218",
    "conceptKey": "g11:bab7:asas-pajak-four-maxims-adam-smith-kasus-digital",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Asas Pemungutan Pajak Adam Smith)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Direktorat Jenderal Pajak menyediakan layanan pelaporan daring (e-Filing) yang memangkas biaya administrasi pemungutan serta menjadwalkan pemotongan PPh Pasal 21 karyawan tepat pada tanggal gajian setiap bulan agar tidak memberatkan arus kas wajib pajak. Kedua kebijakan tersebut masing-masing paling kuat mencerminkan asas pemungutan pajak Adam Smith berupa...",
    "options": [
      "Asas Equality dan Asas Domisili",
      "Asas Efficiency (Economy) dan Asas Convenience of Payment",
      "Asas Certainty dan Asas Kebangsaan",
      "Asas Convenience of Payment dan Asas Regresivitas",
      "Asas Sumber dan Asas Official Assessment"
    ],
    "answerIndex": 1,
    "formulaHint": "Four Maxims Adam Smith: Equality (adil sesuai kemampuan), Certainty (kepastian hukum/tarif), Convenience of Payment (waktu bayar paling tepat/saat terima penghasilan), Efficiency (biaya pungut rendah).",
    "solution": [
      "Pemangkasan biaya administrasi pemungutan melalui sistem daring e-Filing agar biaya pungut jauh lebih kecil daripada hasil pajak mencerminkan asas Efficiency (Economy).",
      "Pemotongan pajak tepat saat karyawan menerima gaji (pay-as-you-earn) mencerminkan asas Convenience of Payment (kemudahan waktu pembayaran)."
    ]
  },
  {
    "id": "k11-cur-219",
    "conceptKey": "g11:bab7:sistem-pemungutan-self-official-withholding-assessment",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 7: Tiga Sistem Pemungutan Pajak)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Perhatikan tiga mekanisme pajak di Indonesia berikut: (1) Pemilik toko daring menghitung, menyetor, dan melaporkan sendiri PPh usahanya melalui SPT Tahunan, (2) Pemerintah daerah menetapkan nominal PBB-P2 terutang melalui penerbitan SPPT tahunan, dan (3) Bendahara perusahaan memotong PPh Pasal 21 dari gaji karyawan lalu menyetorkannya ke kas negara. Ketiga sistem pemungutan pajak tersebut secara berurutan adalah...",
    "options": [
      "Official Assessment, Self Assessment, dan Withholding System",
      "Withholding System, Official Assessment, dan Self Assessment",
      "Self Assessment System, Official Assessment System, dan Withholding System",
      "Self Assessment System, Withholding System, dan Official Assessment System",
      "Official Assessment, Withholding System, dan Self Assessment System"
    ],
    "answerIndex": 2,
    "formulaHint": "Self Assessment = wajib pajak hitung/bayar/lapor sendiri; Official Assessment = fiskus/pemerintah yang tetapkan pajak (SPPT PBB); Withholding = pihak ketiga memotong/memungut (bendahara/pemberi kerja).",
    "solution": [
      "(1) Wajib pajak diberi kepercayaan penuh menghitung, menyetor, dan melapor sendiri -> Self Assessment System.",
      "(2) Aparat pajak (fiskus) menetapkan besarnya pajak terutang via SPPT PBB -> Official Assessment System.",
      "(3) Pihak ketiga (bendahara/perusahaan) diberi wewenang memotong pajak dari penghasilan pihak lain -> Withholding System."
    ]
  },
  {
    "id": "k11-cur-220",
    "conceptKey": "g11:bab7:tax-ratio-hitung-dan-strategi-ekstensifikasi-intensifikasi",
    "grade": 11,
    "chapter": "Bab 7: Perpajakan & Sistem Fiskal Indonesia",
    "subchapter_code": "11.05.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perhitungan Tax Ratio & Evaluasi Basis Perpajakan",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Total penerimaan perpajakan suatu negara dalam setahun mencapai Rp2.200 triliun dengan PDB nominal sebesar Rp20.000 triliun. Berapakah rasio pajak (tax ratio) negara tersebut, dan langkah manakah yang termasuk strategi EKSTENSIFIKASI pajak untuk menaikkan rasio tersebut secara sehat?",
    "options": [
      "Tax ratio 9,1%; menaikkan tarif PPN menjadi 30% bagi wajib pajak yang sudah patuh",
      "Tax ratio 11,0%; memungut pajak berganda terhadap perusahaan yang sama dalam satu bulan",
      "Tax ratio 22,0%; menghapus seluruh PTKP pekerja berpenghasilan rendah",
      "Tax ratio 11,0%; memperluas basis wajib pajak baru melalui integrasi NIK sebagai NPWP dan pendataan pelaku ekonomi informal yang telah memenuhi syarat subjektif dan objektif",
      "Tax ratio 1,1%; membebaskan seluruh sektor korporasi besar dari pelaporan SPT"
    ],
    "answerIndex": 3,
    "formulaHint": "Tax Ratio = (Total Penerimaan Perpajakan / PDB Nominal) x 100%. Ekstensifikasi = memperluas jumlah wajib pajak & objek pajak baru yang belum terdaftar.",
    "solution": [
      "Hitung tax ratio = (Rp2.200 triliun / Rp20.000 triliun) x 100% = 11,0%.",
      "Ekstensifikasi pajak berfokus memperluas basis wajib pajak baru yang sudah memenuhi syarat namun belum masuk sistem (seperti integrasi NIK-NPWP dan pemetaan sektor ekonomi digital/informal), bukan membebani wajib pajak patuh secara berlebihan."
    ]
  },
  {
    "id": "k11-cur-221",
    "conceptKey": "g11:bab1:hitung-berjenjang-gdp-gnp-nnp-nni",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Konsep Turunan Pendapatan Nasional)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Data neraca nasional Negara Khatulistiwa (dalam Rp triliun) mencatat: Produk Domestik Bruto (GDP) = 4.000, pendapatan faktor produksi WNI di luar negeri = 250, pendapatan faktor produksi WNA di dalam negeri = 450, penyusutan barang modal = 300, dan pajak tidak langsung neto (pajak tidak langsung dikurangi subsidi) = 200. Besarnya Produk Nasional Neto (NNP) dan Pendapatan Nasional Neto (NNI) secara berurutan adalah...",
    "media": {
      "type": "table",
      "title": "Data Turunan Pendapatan Nasional Negara Khatulistiwa (Rp Triliun)",
      "caption": "Ikuti alur: GDP -> GNP -> NNP -> NNI.",
      "headers": [
        "Komponen",
        "Nilai (Rp Triliun)"
      ],
      "rows": [
        [
          "Produk Domestik Bruto (GDP)",
          "4.000"
        ],
        [
          "Pendapatan WNI di Luar Negeri",
          "250"
        ],
        [
          "Pendapatan WNA di Dalam Negeri",
          "450"
        ],
        [
          "Penyusutan (Depresiasi)",
          "300"
        ],
        [
          "Pajak Tidak Langsung Neto",
          "200"
        ]
      ]
    },
    "options": [
      "NNP = Rp3.900 triliun dan NNI = Rp3.700 triliun",
      "NNP = Rp3.800 triliun dan NNI = Rp3.500 triliun",
      "NNP = Rp3.700 triliun dan NNI = Rp3.500 triliun",
      "NNP = Rp3.500 triliun dan NNI = Rp3.700 triliun",
      "NNP = Rp3.500 triliun dan NNI = Rp3.300 triliun"
    ],
    "answerIndex": 4,
    "formulaHint": "GNP = GDP + (WNI di LN - WNA di DN); NNP = GNP - Penyusutan; NNI = NNP - Pajak Tidak Langsung Neto.",
    "solution": [
      "Hitung GNP = 4.000 + (250 - 450) = 4.000 - 200 = Rp3.800 triliun.",
      "Hitung NNP = GNP - Penyusutan = 3.800 - 300 = Rp3.500 triliun.",
      "Hitung NNI = NNP - Pajak Tidak Langsung Neto = 3.500 - 200 = Rp3.300 triliun."
    ]
  },
  {
    "id": "k11-cur-222",
    "conceptKey": "g11:bab1:hitung-berjenjang-nni-pi-disposable-income",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Penghitungan Personal Income (PI) & Disposable Income (DI)",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Diketahui data makro suatu negara (dalam Rp triliun): Pendapatan Nasional Neto (NNI) = 3.200, laba ditahan perusahaan = 180, iuran jaminan sosial = 120, pajak perseroan = 150, transfer payment pemerintah (bantuan sosial & pensiun) = 250, dan pajak langsung (PPh pribadi) = 300. Berapakah Pendapatan Perseorangan (PI) dan Pendapatan Bebas Dibelanjakan (Disposable Income / DI)?",
    "options": [
      "PI = Rp3.000 triliun dan DI = Rp2.700 triliun",
      "PI = Rp2.500 triliun dan DI = Rp2.200 triliun",
      "PI = Rp3.400 triliun dan DI = Rp3.100 triliun",
      "PI = Rp3.000 triliun dan DI = Rp3.300 triliun",
      "PI = Rp2.750 triliun dan DI = Rp2.450 triliun"
    ],
    "answerIndex": 0,
    "formulaHint": "PI = NNI - (Laba Ditahan + Iuran Jaminan Sosial + Pajak Perseroan) + Transfer Payment; DI = PI - Pajak Langsung.",
    "solution": [
      "Total komponen yang tidak sampai ke tangan rumah tangga = 180 + 120 + 150 = Rp450 triliun.",
      "Hitung PI = 3.200 - 450 + 250 (transfer payment) = Rp3.000 triliun.",
      "Hitung DI = PI - Pajak Langsung = 3.000 - 300 = Rp2.700 triliun."
    ]
  },
  {
    "id": "k11-cur-223",
    "conceptKey": "g11:bab1:susun-fungsi-konsumsi-tabungan-dan-titik-impas",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Fungsi Konsumsi & Tabungan)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Ketika pendapatan rumah tangga sebesar Rp2.000.000/bulan, pengeluaran konsumsinya Rp1.800.000/bulan. Saat pendapatan naik menjadi Rp4.000.000/bulan, konsumsi meningkat menjadi Rp3.400.000/bulan. Persamaan fungsi konsumsi (C), fungsi tabungan (S), serta tingkat pendapatan impas (break-even income saat S = 0) yang benar adalah...",
    "options": [
      "C = 200.000 + 0,75Y; S = -200.000 + 0,25Y; impas pada Y = Rp800.000",
      "C = 200.000 + 0,8Y; S = -200.000 + 0,2Y; impas pada Y = Rp1.000.000",
      "C = 400.000 + 0,8Y; S = -400.000 + 0,2Y; impas pada Y = Rp2.000.000",
      "C = 200.000 + 0,2Y; S = -200.000 + 0,8Y; impas pada Y = Rp250.000",
      "C = 1.000.000 + 0,8Y; S = -1.000.000 + 0,2Y; impas pada Y = Rp5.000.000"
    ],
    "answerIndex": 1,
    "formulaHint": "MPC (b) = delta C / delta Y; a = C1 - bY1; C = a + bY; S = -a + (1 - b)Y; Titik impas Y = a / (1 - b).",
    "solution": [
      "Hitung MPC (b) = (3.400.000 - 1.800.000) / (4.000.000 - 2.000.000) = 1.600.000 / 2.000.000 = 0,8.",
      "Cari konsumsi otonom (a) = 1.800.000 - 0,8(2.000.000) = Rp200.000 -> C = 200.000 + 0,8Y dan S = -200.000 + 0,2Y.",
      "Titik impas (S = 0): 0,2Y = 200.000 -> Y = Rp1.000.000 (pada Y ini seluruh pendapatan habis untuk konsumsi)."
    ]
  },
  {
    "id": "k11-cur-224",
    "conceptKey": "g11:bab1:hitung-apc-aps-mpc-mps-dari-tabel-keluarga",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Perbandingan APC/APS dan MPC/MPS",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pada bulan Januari, Keluarga Bima memiliki pendapatan disposabel Rp6.000.000 dengan konsumsi Rp4.500.000. Pada bulan Februari, pendapatan naik menjadi Rp8.000.000 dan konsumsi meningkat menjadi Rp5.900.000. Nilai APC bulan Januari, APS bulan Januari, MPC, dan MPS secara berturut-turut adalah...",
    "options": [
      "APC = 0,70; APS = 0,30; MPC = 0,75; MPS = 0,25",
      "APC = 0,75; APS = 0,25; MPC = 0,80; MPS = 0,20",
      "APC = 0,75; APS = 0,25; MPC = 0,70; MPS = 0,30",
      "APC = 0,25; APS = 0,75; MPC = 0,30; MPS = 0,70",
      "APC = 0,74; APS = 0,26; MPC = 0,65; MPS = 0,35"
    ],
    "answerIndex": 2,
    "formulaHint": "APC = C/Y; APS = S/Y (APC + APS = 1). MPC = delta C / delta Y; MPS = 1 - MPC.",
    "solution": [
      "Bulan Januari: APC = 4.500.000 / 6.000.000 = 0,75; Tabungan S = 1.500.000 -> APS = 1.500.000 / 6.000.000 = 0,25.",
      "Perubahan Jan ke Feb: delta Y = Rp2.000.000, delta C = Rp1.400.000 -> MPC = 1.400.000 / 2.000.000 = 0,70.",
      "Karena MPC + MPS = 1, maka MPS = 1 - 0,70 = 0,30."
    ]
  },
  {
    "id": "k11-cur-225",
    "conceptKey": "g11:bab1:hitung-multiplier-investasi-dari-fungsi-tabungan",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Angka Pengganda (Multiplier) Investasi",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu perekonomian tertutup dua sektor memiliki fungsi tabungan S = -50 + 0,25Y (dalam Rp miliar). Apabila sektor swasta menanamkan tambahan investasi baru sebesar Rp150 miliar, berapakah angka pengganda investasi (kI) dan total kenaikan pendapatan nasional (delta Y) yang dihasilkan?",
    "options": [
      "kI = 1,33 dan delta Y = Rp200 miliar",
      "kI = 3 dan delta Y = Rp450 miliar",
      "kI = 5 dan delta Y = Rp750 miliar",
      "kI = 4 dan delta Y = Rp600 miliar",
      "kI = 2,5 dan delta Y = Rp375 miliar"
    ],
    "answerIndex": 3,
    "formulaHint": "Dari S = -a + MPS(Y), koefisien Y adalah MPS = 0,25. Angka pengganda investasi kI = 1 / MPS; delta Y = kI x delta I.",
    "solution": [
      "Identifikasi MPS dari fungsi tabungan S = -50 + 0,25Y, yaitu MPS = 0,25 (sehingga MPC = 0,75).",
      "Hitung angka pengganda investasi: kI = 1 / MPS = 1 / 0,25 = 4.",
      "Tambahan pendapatan nasional: delta Y = 4 x Rp150 miliar = Rp600 miliar."
    ]
  },
  {
    "id": "k11-cur-226",
    "conceptKey": "g11:bab1:hitung-balanced-budget-multiplier-belanja-dan-pajak",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Balanced Budget Multiplier (kG + kTx = 1)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Dalam perekonomian dengan MPC = 0,8 (MPS = 0,2), pemerintah ingin menaikkan belanja infrastruktur (G) sebesar Rp50 triliun sekaligus menutup seluruh biaya tersebut dengan menaikkan pajak tetap (Tx) sebesar Rp50 triliun agar anggaran tetap berimbang. Bagaimana efek bersih kebijakan anggaran berimbang tersebut terhadap pendapatan nasional (delta Y)?",
    "options": [
      "Pendapatan nasional tidak berubah (delta Y = Rp0) karena kenaikan G dan kenaikan Tx saling meniadakan 100%",
      "Pendapatan nasional turun Rp50 triliun karena pajak selalu menghambat seluruh pengeluaran konsumsi",
      "Pendapatan nasional naik Rp250 triliun karena pajak lump-sum tidak mengurangi daya beli masyarakat",
      "Pendapatan nasional naik Rp450 triliun karena efek pengganda G dan Tx keduanya bernilai positif",
      "Pendapatan nasional tetap naik bersih sebesar Rp50 triliun (efek belanja +Rp250 triliun dikurangi efek pajak -Rp200 triliun, sesuai Balanced Budget Multiplier = 1)"
    ],
    "answerIndex": 4,
    "formulaHint": "kG = 1 / MPS; kTx = -MPC / MPS. Jika delta G = delta Tx, maka delta Y = (kG + kTx) x delta G = 1 x delta G.",
    "solution": [
      "Hitung dampak kenaikan belanja G: kG = 1 / 0,2 = 5 -> delta Y dari G = 5 x Rp50 triliun = +Rp250 triliun.",
      "Hitung dampak kenaikan pajak Tx: kTx = -0,8 / 0,2 = -4 -> delta Y dari Tx = -4 x Rp50 triliun = -Rp200 triliun.",
      "Efek bersih delta Y = +Rp250 T - Rp200 T = +Rp50 triliun. Belanja G langsung masuk 100% ke permintaan agregat, sedangkan sebagian pajak Rp50 T diambil dari porsi tabungan (MPS = 20%)."
    ]
  },
  {
    "id": "k11-cur-227",
    "conceptKey": "g11:bab1:hitung-keseimbangan-pendapatan-nasional-3-sektor",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penghitungan Keseimbangan Pendapatan Nasional 3 Sektor",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Diketahui model perekonomian 3 sektor (dalam Rp triliun): fungsi konsumsi C = 100 + 0,75Yd (dengan Yd = Y - Tx), investasi swasta I = 150, belanja pemerintah G = 200, dan pajak tetap Tx = 80. Berapakah tingkat pendapatan nasional keseimbangan (Ye) pada perekonomian tersebut?",
    "options": [
      "Rp1.560 triliun",
      "Rp1.800 triliun",
      "Rp1.480 triliun",
      "Rp1.240 triliun",
      "Rp1.640 triliun"
    ],
    "answerIndex": 0,
    "formulaHint": "Substitusi Yd = Y - Tx ke C, lalu selesaikan syarat keseimbangan 3 sektor: Y = C + I + G.",
    "solution": [
      "Ubah fungsi konsumsi terhadap Y: C = 100 + 0,75(Y - 80) = 100 + 0,75Y - 60 = 40 + 0,75Y.",
      "Masukkan ke persamaan keseimbangan Y = C + I + G: Y = (40 + 0,75Y) + 150 + 200 = 390 + 0,75Y.",
      "Pindahkan 0,75Y: 0,25Y = 390 -> Ye = 390 / 0,25 = Rp1.560 triliun."
    ]
  },
  {
    "id": "k11-cur-228",
    "conceptKey": "g11:bab1:evaluasi-paradox-of-thrift-tabungan-saat-resesi",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.02",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Analisis Paradox of Thrift Keynes",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Saat perekonomian sedang melemah dan terancam resesi, seluruh rumah tangga secara serentak memangkas konsumsi secara drastis demi menaikkan tabungan berjaga-jaga (fenomena Paradox of Thrift). Mengapa perilaku yang terasa bijak bagi satu keluarga tersebut justru dapat memperburuk perekonomian secara agregat dalam jangka pendek?",
    "options": [
      "Karena menabung di bank otomatis menyebabkan hiperinflasi akibat kelebihan permintaan barang konsumsi",
      "Karena pemangkasan konsumsi massal menurunkan permintaan agregat, memicu penurunan penjualan perusahaan, pemutusan hubungan kerja, dan penyusutan pendapatan nasional sehingga total tabungan agregat pun tidak meningkat",
      "Karena tabungan rumah tangga dilarang digunakan bank untuk penyaluran kredit modal kerja",
      "Karena kenaikan hasrat menabung selalu memperbesar angka pengganda (multiplier) belanja pemerintah",
      "Karena penurunan konsumsi otomatis meningkatkan penerimaan PPN pemerintah secara drastis"
    ],
    "answerIndex": 1,
    "formulaHint": "Paradox of Thrift: pengeluaran satu orang adalah pendapatan orang lain. Jika semua serentak memotong C saat resesi -> AD jatuh -> Y turun -> total S gagal naik.",
    "solution": [
      "Dalam ekonomi makro, pengeluaran konsumsi satu rumah tangga merupakan pendapatan bagi produsen dan pekerja lain.",
      "Ketika semua orang serentak menaikkan MPS dan menekan konsumsi saat ekonomi lesu, permintaan agregat anjlok sehingga output (Y) dan pendapatan nasional menyusut lebih dalam."
    ]
  },
  {
    "id": "k11-cur-229",
    "conceptKey": "g11:bab1:gini-interpretasi-perbandingan-empat-provinsi",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Indikator Koefisien Gini)",
    "questionType": "pg",
    "difficulty": 2,
    "bloom_level": "C2",
    "prompt": "Tabel BPS berikut menyajikan data Rasio Gini empat provinsi pada tahun berjalan. Berdasarkan standar interpretasi koefisien Gini (0 = merata sempurna; 1 = timpang sempurna), simpulan yang paling akurat adalah...",
    "media": {
      "type": "table",
      "title": "Perbandingan Rasio Gini Empat Provinsi",
      "caption": "Rentang acuan: <0,30 rendah; 0,30 - 0,50 sedang; >0,50 tinggi.",
      "headers": [
        "Provinsi",
        "Rasio Gini"
      ],
      "rows": [
        [
          "Provinsi K",
          "0,27"
        ],
        [
          "Provinsi L",
          "0,38"
        ],
        [
          "Provinsi M",
          "0,44"
        ],
        [
          "Provinsi N",
          "0,53"
        ]
      ]
    },
    "options": [
      "Provinsi N memiliki distribusi pendapatan paling merata dibandingkan seluruh provinsi lain",
      "Provinsi K mengalami ketimpangan pendapatan tertinggi karena angkanya paling dekat dengan nol",
      "Provinsi K memiliki distribusi pendapatan paling merata (ketimpangan rendah < 0,30), sedangkan Provinsi N mengalami ketimpangan tinggi (> 0,50)",
      "Provinsi L dan M berada pada kategori ketimpangan sempurna karena mendekati 0,50",
      "Rasio Gini 0,53 berarti 53% penduduk Provinsi N tidak memiliki pekerjaan sama sekali"
    ],
    "answerIndex": 2,
    "formulaHint": "Makin dekat 0 -> makin merata; makin dekat 1 -> makin timpang. Kategori umum: <0,30 rendah, 0,30-0,50 sedang, >0,50 tinggi.",
    "solution": [
      "Semakin kecil nilai Koefisien Gini (mendekati 0), semakin merata distribusi pendapatan masyarakat; semakin besar (mendekati 1), semakin lebar kesenjangannya.",
      "Provinsi K (0,27) tergolong ketimpangan rendah (< 0,30), L (0,38) dan M (0,44) ketimpangan sedang, serta N (0,53) ketimpangan tinggi (> 0,50)."
    ]
  },
  {
    "id": "k11-cur-230",
    "conceptKey": "g11:bab1:gini-hitung-dari-luas-daerah-kurva-lorenz",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip UTBK-SNBT Ekonomi - Penghitungan Koefisien Gini dari Kurva Lorenz",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Pada grafik Kurva Lorenz persegi satuan (total luas segitiga di bawah garis kemerataan sempurna = 0,50), luas area A yang berada di antara garis diagonal pemerataan sempurna dan Kurva Lorenz suatu negara adalah 0,18, sedangkan luas area B di bawah Kurva Lorenz adalah 0,32. Berapakah nilai Koefisien Gini negara tersebut dan kategorinya?",
    "options": [
      "0,18 (ketimpangan rendah)",
      "0,64 (ketimpangan tinggi)",
      "0,56 (ketimpangan tinggi)",
      "0,36 (ketimpangan sedang, karena G = 0,18 / 0,50)",
      "0,32 (ketimpangan sedang, karena G = luas B)"
    ],
    "answerIndex": 3,
    "formulaHint": "Koefisien Gini G = Luas A / (Luas A + Luas B) = Luas A / 0,50 = 2 x Luas A.",
    "solution": [
      "Total luas segitiga di bawah garis diagonal pemerataan sempurna = A + B = 0,18 + 0,32 = 0,50.",
      "Hitung Koefisien Gini: G = A / (A + B) = 0,18 / 0,50 = 0,36.",
      "Nilai 0,36 berada di rentang 0,30 - 0,50 sehingga termasuk kategori ketimpangan sedang."
    ]
  },
  {
    "id": "k11-cur-231",
    "conceptKey": "g11:bab1:kriteria-bank-dunia-porsi-40-persen-termiskin",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Kriteria Ketimpangan Bank Dunia)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Data survei distribusi pendapatan mencatat bagian pendapatan nasional yang dinikmati kelompok 40% penduduk berpendapatan terendah di tiga negara: Negara P sebesar 10,5%, Negara Q sebesar 14,8%, dan Negara R sebesar 19,2%. Berdasarkan kriteria ketimpangan Bank Dunia, klasifikasi ketimpangan Negara P, Q, dan R secara berurutan adalah...",
    "options": [
      "P = rendah, Q = sedang, R = tinggi",
      "P = sedang, Q = tinggi, R = rendah",
      "P = tinggi, Q = rendah, R = sedang",
      "Ketiganya tergolong ketimpangan rendah karena masih di bawah 20%",
      "P = tinggi (<12%), Q = sedang (12% - 17%), dan R = rendah (>17%)"
    ],
    "answerIndex": 4,
    "formulaHint": "Kriteria Bank Dunia (porsi 40% penduduk termiskin): <12% = ketimpangan TINGGI; 12%-17% = SEDANG; >17% = RENDAH.",
    "solution": [
      "Negara P: porsi 40% termiskin hanya 10,5% (< 12%) -> ketimpangan TINGGI.",
      "Negara Q: porsi 40% termiskin 14,8% (berada pada rentang 12% - 17%) -> ketimpangan SEDANG.",
      "Negara R: porsi 40% termiskin 19,2% (> 17%) -> ketimpangan RENDAH."
    ]
  },
  {
    "id": "k11-cur-232",
    "conceptKey": "g11:bab1:kurva-lorenz-pergeseran-mendekati-garis-diagonal",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Interpretasi Pergeseran Kurva Lorenz)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam lima tahun terakhir, Kurva Lorenz suatu provinsi bergeser ke dalam (semakin melengkung tipis mendekati garis diagonal 45 derajat). Makna ekonomi yang paling tepat dari pergeseran geometri Kurva Lorenz tersebut adalah...",
    "options": [
      "Distribusi pendapatan masyarakat semakin merata, luas area kesenjangan mengecil, dan nilai Rasio Gini menurun mendekati nol",
      "Ketimpangan pendapatan semakin melebar karena porsi kelompok terkaya makin mendominasi",
      "Total Produk Domestik Regional Bruto (PDRB) provinsi tersebut pasti menyusut hingga nol",
      "Nilai Rasio Gini meningkat mendekati angka 1,00",
      "Seluruh penduduk provinsi tersebut kini memiliki penghasilan yang lebih rendah dari garis kemiskinan"
    ],
    "answerIndex": 0,
    "formulaHint": "Kurva Lorenz makin dekat ke garis diagonal 45° -> area A mengecil -> Rasio Gini turun -> distribusi pendapatan makin merata.",
    "solution": [
      "Garis diagonal 45° pada Kurva Lorenz merepresentasikan pemerataan sempurna (misalnya 40% penduduk menikmati tepat 40% pendapatan).",
      "Ketika Kurva Lorenz bergeser mendekati garis diagonal, jurang distribusi mengecil sehingga Rasio Gini menurun dan pemerataan membaik."
    ]
  },
  {
    "id": "k11-cur-233",
    "conceptKey": "g11:bab1:evaluasi-pertumbuhan-tinggi-vs-ketimpangan-inklusif",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Evaluasi Pertumbuhan Ekonomi Tinggi Disertai Kenaikan Gini",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Suatu negara berkembang mencatat pertumbuhan PDB riil yang impresif sebesar 6,5% per tahun selama tiga tahun berturut-turut, tetapi pada periode yang sama Rasio Gini melonjak dari 0,34 menjadi 0,44. Diagnosis ekonomi pembangunan yang paling tepat menjelaskan paradoks tersebut adalah...",
    "options": [
      "Pertumbuhan PDB sebesar 6,5% selalu mustahil terjadi apabila Rasio Gini meningkat",
      "Pertumbuhan ekonomi belum bersifat inklusif karena mesin pertumbuhan terkonsentrasi pada sektor padat modal atau wilayah tertentu sehingga manfaat ekspansi lebih banyak dinikmati kelompok berpendapatan atas",
      "Kenaikan Rasio Gini dari 0,34 ke 0,44 menunjukkan bahwa pendapatan kelompok miskin tumbuh lebih cepat daripada kelompok kaya",
      "Data PDB riil pasti keliru karena setiap pertumbuhan ekonomi otomatis menurunkan Rasio Gini",
      "Negara tersebut sebaiknya memperlambat pertumbuhan PDB hingga negatif agar distribusi pendapatan membaik"
    ],
    "answerIndex": 1,
    "formulaHint": "PDB mengukur total output (ukuran kue ekonomi), sedangkan Rasio Gini mengukur pembagian kue. Pertumbuhan yang hanya bertumpu sektor padat modal bisa memicu ketimpangan.",
    "solution": [
      "Pertumbuhan PDB tinggi bisa terjadi bersamaan dengan melebarnya ketimpangan apabila tambahan output didominasi sektor ekstraktif/padat modal dengan serapan tenaga kerja lokal rendah.",
      "Solusi pembangunan bukan menghentikan pertumbuhan, melainkan mendorong pertumbuhan inklusif (padat karya, penguatan UMKM, pendidikan vokasi, dan pemerataan infrastruktur)."
    ]
  },
  {
    "id": "k11-cur-234",
    "conceptKey": "g11:bab1:kebijakan-fiskal-redistributif-progresif-vs-subsidi-umum",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Efektivitas Kebijakan Redistribusi Pendapatan",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Pemerintah membandingkan dua opsi belanja fiskal untuk menurunkan Rasio Gini secara efektif: Opsi X memperbesar subsidi harga BBM umum yang bebas dibeli semua pemilik kendaraan, sedangkan Opsi Y mengalihkan anggaran tersebut ke bantuan pendidikan (KIP), jaminan kesehatan PBI, dan akses kredit mikro bagi 40% rumah tangga termiskin yang didanai pajak progresif. Opsi yang jauh lebih efektif menurunkan ketimpangan jangka panjang adalah...",
    "options": [
      "Opsi X, karena rumah tangga termiskin memiliki jumlah kendaraan pribadi paling banyak di perkotaan",
      "Kedua opsi memberikan dampak penurunan Rasio Gini yang identik karena nominal anggarannya sama",
      "Opsi Y, karena subsidi BBM umum bersifat kurang tepat sasaran (lebih banyak dinikmati kelas menengah-atas pemilik kendaraan), sedangkan transfer tepat sasaran plus investasi modal manusia menaikkan produktivitas jangka panjang kelompok 40% terbawah",
      "Opsi X, karena menurunkan harga BBM otomatis menghilangkan seluruh kesenjangan pendidikan antardaerah",
      "Tidak satu pun efektif karena kebijakan fiskal pemerintah tidak dapat menggeser Kurva Lorenz"
    ],
    "answerIndex": 2,
    "formulaHint": "Subsidi berbasis komoditas terbuka sering bocor ke kelompok mampu; redistribusi efektif memadukan pajak progresif + transfer tepat sasaran + investasi pendidikan/kesehatan.",
    "solution": [
      "Subsidi harga BBM umum dinikmati proporsional terhadap volume konsumsi bahan bakar, sehingga porsi terbesarnya justru mengalir ke kelompok menengah-atas pemilik mobil/motor besar.",
      "Sebaliknya, Opsi Y (pajak progresif + transfer langsung tepat sasaran + investasi pendidikan & kesehatan) menggeser Kurva Lorenz ke dalam sekaligus meningkatkan kapasitas penghasilan generasi berikutnya."
    ]
  },
  {
    "id": "k11-cur-235",
    "conceptKey": "g11:bab1:faktor-struktural-penyebab-ketimpangan-antarwilayah",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 1: Penyebab Kesenjangan Ekonomi)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Manakah kombinasi faktor struktural yang paling utama memicu melebarnya kesenjangan ekonomi antarwilayah dan antarkelompok pendapatan di negara kepulauan berkembang?",
    "options": [
      "Tingginya partisipasi koperasi sekolah dan meratanya akses internet serat optik di seluruh desa",
      "Penerapan tarif PPh progresif dan perluasan beasiswa pendidikan tinggi bagi siswa daerah tertinggal",
      "Penurunan biaya logistik antarpulau serta pembangunan pelabuhan dan jalan desa secara merata",
      "Ketimpangan kualitas pendidikan dan keterampilan tenaga kerja, konsentrasi infrastruktur/investasi di pusat kota besar, serta ketimpangan kepemilikan aset produktif dan akses pembiayaan formal",
      "Kesamaan tingkat upah minimum di seluruh sektor tanpa perbedaan produktivitas"
    ],
    "answerIndex": 3,
    "formulaHint": "Akar ketimpangan struktural: disparitas human capital (pendidikan/kesehatan), konsentrasi infrastruktur/modal di wilayah tertentu, dan akses kredit/aset yang timpang.",
    "solution": [
      "Kesenjangan jangka panjang berakar pada disparitas kualitas sumber daya manusia (pendidikan & kesehatan), konsentrasi investasi serta infrastruktur di pusat pertumbuhan tertentu, dan terbatasnya akses aset/pembiayaan bagi kelompok bawah.",
      "Sebaliknya, pemerataan logistik, beasiswa daerah tertinggal, dan pajak progresif justru mempersempit kesenjangan."
    ]
  },
  {
    "id": "k11-cur-236",
    "conceptKey": "g11:bab1:hitung-dampak-redistribusi-terhadap-kriteria-bank-dunia",
    "grade": 11,
    "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
    "subchapter_code": "11.01.04",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Simulasi Numerik Kriteria Bank Dunia Sebelum & Sesudah Redistribusi",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Total pendapatan nasional suatu negara tetap sebesar Rp1.000 triliun. Sebelum program redistribusi fiskal, kelompok 40% penduduk termiskin hanya menerima total pendapatan Rp110 triliun. Setelah program redistribusi dan pemberdayaan UMKM berjalan, porsi pendapatan kelompok 40% termiskin meningkat menjadi Rp150 triliun. Perubahan status ketimpangan negara tersebut menurut kriteria Bank Dunia adalah...",
    "options": [
      "Tetap pada kategori ketimpangan tinggi karena masih di bawah Rp200 triliun",
      "Berubah dari ketimpangan rendah (11%) menjadi ketimpangan sedang (15%)",
      "Berubah dari ketimpangan sedang (11%) menjadi ketimpangan rendah (15%)",
      "Berubah dari ketimpangan tinggi (11%) menjadi ketimpangan rendah (15%)",
      "Berubah dari ketimpangan tinggi (11% < 12%) membaik menjadi ketimpangan sedang (15%, berada di rentang 12% - 17%)"
    ],
    "answerIndex": 4,
    "formulaHint": "Hitung persentase porsi 40% termiskin = (Pendapatan 40% termiskin / Total Pendapatan) x 100%, lalu cocokan ke kriteria Bank Dunia (<12% tinggi; 12-17% sedang; >17% rendah).",
    "solution": [
      "Porsi sebelum program = (Rp110 T / Rp1.000 T) x 100% = 11% -> masuk kategori ketimpangan TINGGI (< 12%).",
      "Porsi setelah program = (Rp150 T / Rp1.000 T) x 100% = 15% -> membaik ke kategori ketimpangan SEDANG (rentang 12% - 17%)."
    ]
  },
  {
    "id": "k11-cur-237",
    "conceptKey": "g11:bab6:apbn-klasifikasi-fungsi-alokasi-distribusi-stabilisasi",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Fungsi-Fungsi APBN)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Perhatikan tiga pos kebijakan dalam APBN berikut: (1) Pembangunan bendungan, jalan raya, dan jaringan listrik perdesaan sebagai barang publik, (2) Penyaluran dana bantuan sosial PKH serta subsidi iuran BPJS bagi warga kurang mampu, dan (3) Penyesuaian belanja fiskal dan insentif pajak guna meredam gejolak inflasi serta menjaga pertumbuhan ekonomi saat krisis global. Ketiga kebijakan tersebut secara berurutan mencerminkan fungsi APBN berupa...",
    "options": [
      "Fungsi Alokasi, Fungsi Distribusi, dan Fungsi Stabilisasi",
      "Fungsi Distribusi, Fungsi Alokasi, dan Fungsi Otorisasi",
      "Fungsi Stabilisasi, Fungsi Pengawasan, dan Fungsi Perencanaan",
      "Fungsi Otorisasi, Fungsi Distribusi, dan Fungsi Alokasi",
      "Fungsi Alokasi, Fungsi Stabilisasi, dan Fungsi Distribusi"
    ],
    "answerIndex": 0,
    "formulaHint": "Alokasi = penyediaan barang publik & penciptaan lapangan kerja; Distribusi = pemerataan/keadilan sosial (subsidi, bansos); Stabilisasi = menjaga keseimbangan makro (inflasi, resesi).",
    "solution": [
      "(1) Pengarahan anggaran untuk membangun infrastruktur/barang publik yang tidak cukup disediakan swasta adalah Fungsi Alokasi.",
      "(2) Pemerataan kesejahteraan lewat bantuan sosial dan subsidi tepat sasaran adalah Fungsi Distribusi.",
      "(3) Menjaga stabilitas harga, nilai tukar, dan siklus ekonomi makro dari guncangan adalah Fungsi Stabilisasi."
    ]
  },
  {
    "id": "k11-cur-238",
    "conceptKey": "g11:bab6:apbn-hitung-defisit-dan-rasio-terhadap-pdb-maks-3-persen",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Penghitungan Defisit APBN)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Postur APBN suatu tahun anggaran mencatat Pendapatan Negara Rp2.800 triliun dan total Belanja Negara Rp3.350 triliun, dengan proyeksi PDB nominal sebesar Rp22.000 triliun. Berapakah besar defisit anggaran dan rasio defisit terhadap PDB, serta apakah masih mematuhi batas disiplin fiskal UU No. 17 Tahun 2003 (maksimal 3% dari PDB)?",
    "media": {
      "type": "table",
      "title": "Ringkasan Postur APBN & Proyeksi PDB (Rp Triliun)",
      "caption": "Batas maksimal defisit APBN sesuai UU No. 17/2003 adalah 3% dari PDB.",
      "headers": [
        "Indikator Fiskal",
        "Nilai (Rp Triliun)"
      ],
      "rows": [
        [
          "Pendapatan Negara & Hibah",
          "2.800"
        ],
        [
          "Total Belanja Negara",
          "3.350"
        ],
        [
          "Proyeksi PDB Nominal",
          "22.000"
        ]
      ]
    },
    "options": [
      "Surplus Rp550 triliun (2,5% PDB); melanggar batas minimal UU Keuangan Negara",
      "Defisit Rp550 triliun dengan rasio 2,5% terhadap PDB; masih aman dan mematuhi batas maksimal 3% PDB",
      "Defisit Rp550 triliun dengan rasio 3,5% terhadap PDB; melampaui batas disiplin fiskal",
      "Defisit Rp660 triliun dengan rasio 3,0% terhadap PDB; tepat pada ambang batas maksimal",
      "Defisit Rp550 triliun dengan rasio 19,6% terhadap PDB; membahayakan APBN"
    ],
    "answerIndex": 1,
    "formulaHint": "Defisit = Belanja Negara - Pendapatan Negara; Rasio Defisit = (Defisit / PDB Nominal) x 100%.",
    "solution": [
      "Hitung selisih anggaran: Rp2.800 triliun - Rp3.350 triliun = -Rp550 triliun (defisit Rp550 triliun).",
      "Hitung rasio defisit terhadap PDB = (550 / 22.000) x 100% = 2,5%.",
      "Karena 2,5% < 3,0%, postur defisit APBN tersebut mematuhi batas disiplin fiskal UU No. 17 Tahun 2003."
    ]
  },
  {
    "id": "k11-cur-239",
    "conceptKey": "g11:bab6:apbn-hitung-keseimbangan-primer-primary-balance",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Analisis Keseimbangan Primer (Primary Balance) APBN",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C4",
    "prompt": "Dalam realisasi APBN tercatat total Pendapatan Negara Rp2.700 triliun dan total Belanja Negara Rp3.100 triliun (sehingga anggaran total mengalami defisit Rp400 triliun). Diketahui di dalam Belanja Negara terdapat pos Pembayaran Bunga Utang sebesar Rp460 triliun. Berapakah nilai Keseimbangan Primer (Primary Balance) APBN tersebut dan apa maknanya?",
    "options": [
      "Defisit primer Rp400 triliun; pemerintah harus berutang untuk membayar seluruh belanja rutin maupun bunga utang",
      "Defisit primer Rp860 triliun; beban bunga utang ditambah defisit total anggaran",
      "Surplus primer sebesar Rp60 triliun; artinya pendapatan negara sudah cukup membiayai seluruh belanja non-bunga utang (Rp2.640 triliun) bahkan menyisakan Rp60 triliun untuk membantu membayar bunga utang",
      "Surplus primer sebesar Rp460 triliun karena seluruh pembayaran bunga utang dianggap sebagai pendapatan negara",
      "Impas (Rp0) karena pembayaran bunga utang selalu persis sama dengan defisit anggaran"
    ],
    "answerIndex": 2,
    "formulaHint": "Keseimbangan Primer = Pendapatan Negara - (Belanja Negara - Pembayaran Bunga Utang).",
    "solution": [
      "Hitung Belanja Negara di luar pembayaran bunga utang = Rp3.100 triliun - Rp460 triliun = Rp2.640 triliun.",
      "Hitung Keseimbangan Primer = Rp2.700 triliun - Rp2.640 triliun = +Rp60 triliun (surplus primer).",
      "Surplus primer positif menandakan kesehatan fiskal membaik karena negara tidak perlu berutang baru hanya untuk menutup belanja operasional/pembangunan dasar di luar bunga."
    ]
  },
  {
    "id": "k11-cur-240",
    "conceptKey": "g11:bab6:apbn-pemilahan-belanja-pemerintah-pusat-vs-tkd",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Struktur Belanja Negara APBN)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Dalam struktur Belanja Negara pada APBN Indonesia, seluruh pengeluaran terbagi menjadi dua kelompok besar: Belanja Pemerintah Pusat (BPP) dan Transfer ke Daerah (TKD). Kelompok pos yang seluruhnya termasuk BELANJA PEMERINTAH PUSAT adalah...",
    "options": [
      "Dana Alokasi Umum (DAU), Dana Desa, dan subsidi energi",
      "Dana Bagi Hasil (DBH), Dana Alokasi Khusus (DAK), dan belanja pegawai kementerian",
      "Belanja modal kementerian, Dana Otonomi Khusus, dan pembayaran bunga utang",
      "Belanja pegawai kementerian/lembaga, belanja barang/modal pusat, pembayaran bunga utang, dan subsidi energi",
      "Retribusi daerah, Dana Desa, dan Dana Alokasi Umum (DAU)"
    ],
    "answerIndex": 3,
    "formulaHint": "Belanja Negara = Belanja Pemerintah Pusat (pegawai, barang, modal, bunga utang, subsidi, hibah, bansos) + Transfer ke Daerah (DBH, DAU, DAK, Otsus, Dana Desa).",
    "solution": [
      "Belanja pegawai kementerian/lembaga, belanja barang/modal pusat, pembayaran bunga utang, dan subsidi energi seluruhnya dikelola dalam kelompok Belanja Pemerintah Pusat.",
      "Sebaliknya, DBH, DAU, DAK, Dana Otonomi Khusus, dan Dana Desa merupakan bagian dari kelompok Transfer ke Daerah (TKD)."
    ]
  },
  {
    "id": "k11-cur-241",
    "conceptKey": "g11:bab6:apbd-klasifikasi-sumber-pad-vs-dana-transfer",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Struktur Pendapatan APBD)",
    "questionType": "pg",
    "difficulty": 3,
    "bloom_level": "C3",
    "prompt": "Pemerintah Kabupaten Makmur menyusun pos penerimaan APBD dari beberapa sumber berikut: (1) Pajak Restoran dan Pajak Hotel lokal, (2) Retribusi pelayanan parkir dan pasar daerah, (3) Dividen laba BUMD air minum daerah, (4) Dana Alokasi Umum dari pusat, dan (5) Dana Bagi Hasil migas dari pusat. Sumber yang termasuk Pendapatan Asli Daerah (PAD) ditunjukkan oleh nomor...",
    "options": [
      "(3), (4), dan (5)",
      "(1), (4), dan (5)",
      "(2), (3), dan (4)",
      "(1), (2), dan (4)",
      "(1), (2), dan (3)"
    ],
    "answerIndex": 4,
    "formulaHint": "4 Komponen PAD: Pajak Daerah, Retribusi Daerah, Hasil Pengelolaan Kekayaan Daerah yang Dipisahkan (laba BUMD), dan Lain-lain PAD yang sah.",
    "solution": [
      "(1) Pajak Restoran & Hotel = Pajak Daerah (PAD); (2) Retribusi parkir/pasar = Retribusi Daerah (PAD); (3) Laba BUMD = Hasil Pengelolaan Kekayaan Daerah yang Dipisahkan (PAD).",
      "Sementara (4) DAU dan (5) DBH merupakan Pendapatan Transfer dari Pemerintah Pusat, bukan PAD."
    ]
  },
  {
    "id": "k11-cur-242",
    "conceptKey": "g11:bab6:kebijakan-fiskal-ekspansif-vs-kontraktif-siklus-ekonomi",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "adaptif_ai",
    "sourceLabel": "Adaptif AI - Penentuan Bauran Kebijakan Fiskal Counter-Cyclical",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Suatu negara menghadapi tekanan ekonomi terlalu panas (overheating) dengan lonjakan permintaan agregat yang memicu inflasi tinggi sebesar 14% per tahun dan tingkat pengangguran sangat rendah. Kebijakan fiskal KONTRAKTIF yang paling tepat diterapkan melalui APBN untuk mendinginkan inflasi tersebut adalah...",
    "options": [
      "Menunda/memangkas belanja pemerintah yang kurang prioritas (menurunkan G) dan menaikkan tarif pajak tertentu (menaikkan T) untuk meredam permintaan agregat berlebih",
      "Memperbesar defisit anggaran dengan menambah belanja subsidi konsumtif dan menurunkan pajak serentak",
      "Meminta bank sentral mencetak uang kartal baru untuk dibagi rata kepada seluruh rumah tangga",
      "Menghapus seluruh PPh dan PPN agar konsumsi masyarakat semakin melesat",
      "Menambah utang luar negeri jangka pendek untuk menaikkan gaji seluruh pegawai sebesar 50%"
    ],
    "answerIndex": 0,
    "formulaHint": "Inflasi tinggi (overheating) -> Fiskal Kontraktif (G turun, T naik, anggaran cenderung surplus) untuk menekan AD. Resesi -> Fiskal Ekspansif (G naik, T turun, defisit terukur).",
    "solution": [
      "Ketika inflasi tinggi dipicu kelebihan permintaan agregat (demand-pull inflation), kebijakan fiskal yang tepat bersifat kontraktif (counter-cyclical).",
      "Mengurangi belanja pemerintah (G) dan/atau menaikkan pajak (T) menahan laju konsumsi dan permintaan agregat sehingga tekanan harga mereda."
    ]
  },
  {
    "id": "k11-cur-243",
    "conceptKey": "g11:bab6:apbn-mekanisme-penyusunan-pengesahan-pasal-23-uud",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "buku_paket",
    "sourceLabel": "Buku Ekonomi SMA Kelas XI Kemendikbudristek (Bab 6: Mekanisme Penyusunan APBN)",
    "questionType": "pg",
    "difficulty": 4,
    "bloom_level": "C4",
    "prompt": "Berdasarkan Pasal 23 UUD NRI Tahun 1945, Presiden mengajukan Rancangan Undang-Undang APBN untuk dibahas bersama DPR dengan memperhatikan pertimbangan DPD. Apabila DPR tidak menyetujui Rancangan APBN yang diusulkan Presiden, langkah konstitusional yang berlaku adalah...",
    "options": [
      "Pemerintah langsung menghentikan seluruh layanan publik, gaji guru, dan pembayaran utang sepanjang tahun",
      "Pemerintah menjalankan APBN tahun anggaran yang lalu sebagai dasar pengeluaran negara agar roda pemerintahan tetap berjalan",
      "Presiden dapat mengesahkan RAPBN baru secara sepihak tanpa perlu persetujuan lembaga legislatif",
      "Bank Indonesia otomatis mengambil alih penyusunan APBN dan memungut pajak pengganti",
      "Mahkamah Agung menetapkan rincian belanja setiap kementerian menggantikan DPR"
    ],
    "answerIndex": 1,
    "formulaHint": "Pasal 23 ayat (3) UUD 1945: Apabila DPR tidak menyetujui RAPBN yang diusulkan Presiden, Pemerintah menjalankan APBN tahun yang lalu.",
    "solution": [
      "UUD 1945 Pasal 23 ayat (3) menjamin kelangsungan layanan negara (anti-shutdown) apabila terjadi kebuntuan pembahasan RAPBN antara Presiden dan DPR.",
      "Dalam kondisi tersebut, pemerintah secara sah melaksanakan pagu APBN tahun anggaran sebelumnya hingga kesepakatan baru tercapai."
    ]
  },
  {
    "id": "k11-cur-244",
    "conceptKey": "g11:bab6:kebijakan-fiskal-evaluasi-automatic-stabilizer-resesi",
    "grade": 11,
    "chapter": "Bab 6: APBN, APBD & Kebijakan Fiskal",
    "subchapter_code": "11.05.01",
    "sourceType": "arsip_internet",
    "sourceLabel": "Arsip OSN Ekonomi SMA - Mekanisme Penstabil Otomatis (Automatic Stabilizer) Fiskal",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id",
    "questionType": "pg",
    "difficulty": 5,
    "bloom_level": "C5",
    "prompt": "Ketika perekonomian mendadak melambat ke arah resesi, bahkan sebelum pemerintah dan parlemen selesai mengesahkan undang-undang stimulus baru, sistem PPh progresif dan program jaminan kehilangan pekerjaan otomatis bekerja sebagai penstabil otomatis (automatic stabilizer). Bagaimana mekanisme kerja keduanya menahan kejatuhan ekonomi?",
    "options": [
      "Saat pendapatan warga turun, tarif pajak progresif otomatis melonjak naik sehingga konsumsi makin menyusut",
      "Program jaminan sosial otomatis dihentikan saat pengangguran meningkat demi menjaga surplus anggaran",
      "Saat pendapatan turun di masa resesi, beban pajak PPh progresif warga otomatis mengecil dan pencairan jaring pengaman sosial meningkat, sehingga daya beli disposabel tertahan agar konsumsi tidak jatuh terlalu dalam",
      "Automatic stabilizer memaksa bank sentral menaikkan suku bunga acuan dua kali lipat setiap kali PDB menyusut",
      "Penstabil otomatis hanya bekerja pada negara yang tidak memungut pajak penghasilan sama sekali"
    ],
    "answerIndex": 2,
    "formulaHint": "Automatic stabilizer bekerja tanpa jeda legislasi: saat resesi, PPh progresif otomatis menyusut (lebih banyak pendapatan tersisa) & transfer sosial otomatis naik -> menahan penurunan AD.",
    "solution": [
      "Berbeda dengan kebijakan fiskal diskresioner yang butuh proses pembahasan UU, automatic stabilizer langsung bereaksi mengikuti siklus ekonomi.",
      "Saat resesi, turunnya pendapatan otomatis menggeser wajib pajak ke lapisan tarif lebih rendah (potongan pajak menyusut) sementara klaim bantuan sosial meningkat, sehingga meredam kejatuhan konsumsi agregat."
    ]
  }
];

export default CURATED_BANK_KELAS11;
