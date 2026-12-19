/* Auto-synced from src/data/hots-internet-questions.js */
export const HOTS_INTERNET_QUESTIONS = [
  {
    "id": "ia-k10-01",
    "grade": 10,
    "chapter_code": "10.02",
    "subchapter_code": "10.02.01",
    "subchapter_title": "Pergeseran Kurva Permintaan & Penawaran Akibat Pajak dan Subsidi",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Perhatikan kurva keseimbangan pasar komoditas minuman berpemanis di atas! Diketahui fungsi permintaan Qd = 120 − 2P dan fungsi penawaran awal Qs = −30 + 3P (P dalam ribu rupiah). Jika pemerintah mengenakan pajak spesifik sebesar t = Rp5 ribu per unit kepada produsen, berapakah titik keseimbangan baru setelah pajak (Q_t, P_t) dan besar penerimaan pajak total pemerintah?",
    "opts": [
      "Q_t = 54 unit, P_t = Rp33 ribu; penerimaan pajak = Rp270 ribu",
      "Q_t = 60 unit, P_t = Rp30 ribu; penerimaan pajak = Rp300 ribu",
      "Q_t = 50 unit, P_t = Rp35 ribu; penerimaan pajak = Rp250 ribu",
      "Q_t = 56 unit, P_t = Rp32 ribu; penerimaan pajak = Rp280 ribu",
      "Q_t = 48 unit, P_t = Rp36 ribu; penerimaan pajak = Rp240 ribu"
    ],
    "correctIndex": 0,
    "formulaHint": "Keseimbangan awal: 120 − 2P = −30 + 3P → P = 30, Q = 60. Setelah pajak t = 5: Qs_t = −30 + 3(P − 5) = −45 + 3P.",
    "explanation": "1) Sebelum pajak: 120 − 2P = −30 + 3P → 5P = 150 → P_0 = 30, Q_0 = 60.\n2) Setelah pajak t = 5, kurva penawaran bergeser ke kiri atas: Qs_t = −30 + 3(P − 5) = −45 + 3P.\n3) Keseimbangan baru: 120 − 2P = −45 + 3P → 5P = 165 → P_t = Rp33 ribu, dan Q_t = 120 − 2(33) = 54 unit.\n4) Total penerimaan pajak pemerintah = t × Q_t = 5 × 54 = Rp270 ribu.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "supply_demand",
        "title": "Dampak Pajak Spesifik (t = Rp5 rb) — Pergeseran S1 → S2",
        "config": {
          "xLabel": "Kuantitas (Q)",
          "yLabel": "Harga (Ribu Rp)",
          "shift": "supply_left",
          "eq1Label": "E1 (60, 30)",
          "eq2Label": "E2 (54, 33)",
          "taxBox": true,
          "note": "Pajak menggeser S1 → S2 ke kiri atas; area arsir = penerimaan pajak pemerintah (Rp270 rb)"
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip TKA Ekonomi & Seleksi Mandiri PTN",
    "source_detail": "Portal Resmi SNPMB Kemendikbudristek · Penalaran Kuantitatif Keseimbangan Pasar",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id"
  },
  {
    "id": "ia-k10-02",
    "grade": 10,
    "chapter_code": "10.02",
    "subchapter_code": "10.02.04",
    "subchapter_title": "Pengaruh Harga Dasar (Floor Price) & Harga Eceran Tertinggi (Ceiling Price)",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "true_false_table",
    "type": "kasus",
    "stem": "Amati diagram kebijakan Harga Eceran Tertinggi (Price Ceiling) pada pasar beras medium di atas! Diketahui harga keseimbangan pasar P_e = Rp14.000/kg (Q_e = 500 ton) dan pemerintah menetapkan HET mengikat pada P_c = Rp11.500/kg (Qd = 640 ton, Qs = 390 ton). Tentukan status BENAR atau SALAH setiap pernyataan berikut!",
    "statements": [
      {
        "text": "Kebijakan HET sebesar Rp11.500/kg tergolong mengikat (binding) karena ditetapkan di bawah harga keseimbangan pasar Rp14.000/kg.",
        "isTrue": true,
        "explanation": "Benar! Price ceiling hanya mengikat jika P_c < P_e, sehingga memaksa harga pasar turun dari titik ekuilibrium."
      },
      {
        "text": "Pada harga HET Rp11.500/kg terjadi kelebihan pasokan (excess supply / surplus) sebesar 250 ton.",
        "isTrue": false,
        "explanation": "Salah! Karena Qd (640 ton) > Qs (390 ton), yang terjadi adalah KELANGKAAN (excess demand / shortage) sebesar 640 − 390 = 250 ton."
      },
      {
        "text": "Besarnya kelangkaan (shortage) di pasar beras akibat penetapan HET tersebut adalah 250 ton.",
        "isTrue": true,
        "explanation": "Benar! Shortage = Qd − Qs = 640 − 390 = 250 ton."
      },
      {
        "text": "Tanpa operasi pasar tambahan, HET yang terlalu rendah berisiko memicu antrean panjang dan pasar gelap (black market).",
        "isTrue": true,
        "explanation": "Benar! Excess demand kronis mendorong sebagian konsumen bersedia membayar lebih tinggi secara ilegal (black market)."
      }
    ],
    "formulaHint": "Price Ceiling mengikat (P_c < P_e) → Qd > Qs → Shortage = Qd − Qs.",
    "explanation": "HET Rp11.500/kg (< Rp14.000/kg) mengikat dan menimbulkan shortage 250 ton (bukan surplus), sehingga berisiko menimbulkan antrean & pasar gelap bila pasokan tidak ditambah pemerintah.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "supply_demand",
        "title": "Dampak Harga Eceran Tertinggi (Price Ceiling · HET Rp11.500/kg)",
        "config": {
          "xLabel": "Kuantitas Beras (Ton)",
          "yLabel": "Harga (Rp/kg)",
          "policyLine": "ceiling",
          "policyLabel": "HET (Rp11.500)",
          "eq1Label": "E (500, 14rb)",
          "note": "Pada HET Rp11.500: Qs = 390 ton < Qd = 640 ton → Shortage 250 ton"
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip OSN-K Ekonomi",
    "source_detail": "Pusat Prestasi Nasional (Puspresnas) · Modul Intervensi Harga Pasar",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id"
  },
  {
    "id": "ia-k10-03",
    "grade": 10,
    "chapter_code": "10.02",
    "subchapter_code": "10.02.06",
    "subchapter_title": "Interaksi Pelaku Ekonomi (Circular Flow Diagram 2, 3 & 4 Sektor)",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Perhatikan Diagram Aliran Melingkar (Circular Flow Diagram 4 Sektor) di atas! Panah nomor (1) menunjukkan penyerahan tenaga kerja, modal, dan tanah dari Rumah Tangga Konsumen (RTK) ke Pasar Faktor Produksi, sedangkan panah (2) menunjukkan aliran balas jasa (upah, sewa, bunga, laba) ke RTK. Apabila terjadi arus ekspor komoditas manufaktur dari RTP ke Masyarakat Luar Negeri (panah 4), dampak langsung pada arus uang dan pendapatan nasional adalah ....",
    "opts": [
      "Masuknya devisa/pembayaran ekspor dari Masyarakat Luar Negeri ke RTP yang bersifat injeksi (suntikan) pada aliran pendapatan nasional",
      "Keluarnya devisa dari RTP ke Masyarakat Luar Negeri yang bersifat kebocoran (leakage)",
      "Penurunan penerimaan pajak pemerintah karena seluruh ekspor bebas biaya produksi",
      "Berhentinya aliran faktor produksi dari RTK ke RTP di pasar input",
      "Hilangnya peran pemerintah dalam menyediakan barang publik dan subsidi"
    ],
    "correctIndex": 0,
    "formulaHint": "Dalam perekonomian 4 sektor: Ekspor (X), Investasi (I), dan Belanja Pemerintah (G) adalah INJEKSI; Impor (M), Tabungan (S), dan Pajak (T) adalah KEBOCORAN.",
    "explanation": "Penjualan barang/jasa ke Masyarakat Luar Negeri (Ekspor) menghasilkan aliran masuk uang (devisa) ke Rumah Tangga Produsen domestik, sehingga menjadi suntikan (injection) yang memperbesar aliran pendapatan nasional.",
    "stimulus_media": [
      {
        "type": "diagram",
        "diagramKind": "circular_flow",
        "title": "Circular Flow Diagram Perekonomian Terbuka 4 Sektor",
        "nodes": [
          {
            "id": "rtk",
            "label": "RTK (Konsumen)",
            "sub": "Pemilik Faktor Produksi"
          },
          {
            "id": "rtp",
            "label": "RTP (Produsen)",
            "sub": "Penghasil Barang & Jasa"
          },
          {
            "id": "gov",
            "label": "Pemerintah",
            "sub": "Pajak, Subsidi & Belanja"
          },
          {
            "id": "mln",
            "label": "Masyarakat Luar Negeri",
            "sub": "Ekspor (X) & Impor (M)"
          }
        ],
        "edges": [
          {
            "from": "rtk",
            "to": "rtp",
            "label": "(1) Faktor Produksi & Belanja"
          },
          {
            "from": "rtp",
            "to": "rtk",
            "label": "(2) Upah/Sewa/Laba & Barang"
          },
          {
            "from": "gov",
            "to": "rtk",
            "label": "(3) Pajak ↔ Subsidi & Jasa Publik"
          },
          {
            "from": "rtp",
            "to": "mln",
            "label": "(4) Ekspor Barang ↔ Devisa Masuk"
          }
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi SMA",
    "source_detail": "Pusat Asesmen Pendidikan (Pusmendik) Kemendikbudristek · Interaksi Pelaku Ekonomi",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k10-04",
    "grade": 10,
    "chapter_code": "10.02",
    "subchapter_code": "10.02.02",
    "subchapter_title": "Elastisitas Harga, Elastisitas Silang & Elastisitas Pendapatan",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "cause_effect",
    "type": "sebab_akibat",
    "stem": "PERNYATAAN 1:\nKetika sebuah perusahaan kopi kekinian menghadapi kurva permintaan yang bersifat ELASTIS (|Ed| > 1), menaikkan harga jual produk justru akan MENURUNKAN total penerimaan (Total Revenue) perusahaan.\n\nSEBAB\n\nPERNYATAAN 2:\nPada permintaan yang elastis, persentase penurunan jumlah barang yang diminta lebih besar daripada persentase kenaikan harga jual.",
    "opts": [
      "Pernyataan 1 benar, Pernyataan 2 benar, dan keduanya menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, Pernyataan 2 benar, tetapi TIDAK menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, tetapi Pernyataan 2 salah",
      "Pernyataan 1 salah, tetapi Pernyataan 2 benar",
      "Kedua pernyataan salah"
    ],
    "correctIndex": 0,
    "formulaHint": "TR = P × Q. Jika |Ed| = |%ΔQ / %ΔP| > 1, maka saat P naik (+%ΔP), penurunan Q (−%ΔQ) lebih dominan → TR turun!",
    "explanation": "Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung. Karena |%ΔQ| > |%ΔP| pada kurva elastis (|Ed| > 1), kenaikan harga P kehilangan pelanggan dalam proporsi lebih besar sehingga TR = P × Q menurun.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip SIMAK UI Ekonomi",
    "source_detail": "Portal Resmi Penerimaan SIMAK Universitas Indonesia · Elastisitas & Penerimaan Total",
    "source_url": "https://simak.ui.ac.id"
  },
  {
    "id": "ia-k10-05",
    "grade": 10,
    "chapter_code": "10.03",
    "subchapter_code": "10.03.01",
    "subchapter_title": "Syarat Laba Maksimum (MR = MC) pada Pasar Persaingan Sempurna vs Monopoli",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Perhatikan tabel fungsi biaya dan penerimaan sebuah perusahaan pada pasar persaingan sempurna (harga pasar P = Rp40.000/unit) di atas! Agar perusahaan mencapai LABA MAKSIMUM, berapakah kuantitas output optimal (Q*) yang harus diproduksi dan besar laba maksimumnya?",
    "opts": [
      "Q* = 4 unit dengan laba maksimum Rp45.000",
      "Q* = 5 unit dengan laba maksimum Rp50.000",
      "Q* = 6 unit dengan laba maksimum Rp40.000",
      "Q* = 3 unit dengan laba maksimum Rp35.000",
      "Q* = 2 unit dengan laba maksimum Rp20.000"
    ],
    "correctIndex": 1,
    "formulaHint": "Laba maksimum pada pasar persaingan sempurna tercapai saat MR = P = MC (di mana MC menanjak), atau cek langsung π = TR − TC terbesar.",
    "explanation": "Hitung TR = 40.000 × Q dan π = TR − TC:\n• Q=3: TR=120rb, TC=85rb → π=35rb (MC=25rb)\n• Q=4: TR=160rb, TC=115rb → π=45rb (MC=30rb)\n• Q=5: TR=200rb, TC=150rb → π=50rb (MC=35rb ≤ MR=40rb)\n• Q=6: TR=240rb, TC=200rb → π=40rb (MC=50rb > MR=40rb, mulai menurunkan laba!).\nJadi output optimal adalah Q* = 5 unit dengan laba maksimum Rp50.000.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Skedul Biaya Total (TC) & Biaya Marjinal (MC) pada Harga P = Rp40.000",
        "headers": [
          "Output (Q)",
          "Harga (P = MR)",
          "Biaya Total (TC)",
          "MC (ΔTC/ΔQ)"
        ],
        "rows": [
          [
            "2 unit",
            "Rp40.000",
            "Rp60.000",
            "Rp20.000"
          ],
          [
            "3 unit",
            "Rp40.000",
            "Rp85.000",
            "Rp25.000"
          ],
          [
            "4 unit",
            "Rp40.000",
            "Rp115.000",
            "Rp30.000"
          ],
          [
            "5 unit",
            "Rp40.000",
            "Rp150.000",
            "Rp35.000"
          ],
          [
            "6 unit",
            "Rp40.000",
            "Rp200.000",
            "Rp50.000"
          ]
        ],
        "align": [
          "center",
          "right",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UTUL / UM UGM Ekonomi",
    "source_detail": "Portal Resmi Ujian Masuk Universitas Gadjah Mada · Maksimisasi Laba Produsen",
    "source_url": "https://um.ugm.ac.id"
  },
  {
    "id": "ia-k10-06",
    "grade": 10,
    "chapter_code": "10.04",
    "subchapter_code": "10.04.01",
    "subchapter_title": "Peran OJK dalam Pengawasan Perbankan, IKNB & Perlindungan Konsumen",
    "difficulty": "standar",
    "bloom_level": "C4",
    "question_type": "multi_select",
    "type": "kompleks",
    "stem": "Mengacu pada modul literasi keuangan OJK Sikapiuangmu mengenai prinsip \"2L\" (Legal & Logis) untuk mencegah investasi bodong dan pinjaman online ilegal, pilihlah TIGA (3) ciri tawaran investasi yang WAJIB diwaspadai sebagai investasi ilegal!",
    "opts": [
      "Menjanjikan imbal hasil tetap luar biasa tinggi (misal 30% per bulan) tanpa risiko kerugian sedikit pun",
      "Terdaftar resmi serta diawasi izin usahanya oleh Otoritas Jasa Keuangan (OJK) atau Bappebti",
      "Skema bonus rekrutmen anggota baru (skema Ponzi / money game) jauh lebih dominan daripada produk riilnya",
      "Menyembunyikan transparansi pengelolaan dana dan mendesak calon investor segera transfer hari ini juga",
      "Menyediakan prospektus tertulis yang menjelaskan risiko fluktuasi nilai investasi secara terbuka"
    ],
    "correctIndices": [
      0,
      2,
      3
    ],
    "formulaHint": "Prinsip 2L OJK: Legal (izin resmi lembaga berwenang) & Logis (imbal hasil wajar sesuai risiko pasar).",
    "explanation": "Janji untung sangat tinggi bebas risiko (1), pola perekrutan skema Ponzi (3), dan desakan tergesa-gesa tanpa transparansi (4) adalah tanda klasik investasi ilegal. Opsi 2 dan 5 merupakan ciri investasi legal yang diawasi OJK.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Portal Literasi Keuangan OJK (Sikapiuangmu)",
    "source_detail": "Otoritas Jasa Keuangan · Panduan Waspada Investasi Ilegal Prinsip 2L",
    "source_url": "https://sikapiuangmu.ojk.go.id"
  },
  {
    "id": "ia-k10-07",
    "grade": 10,
    "chapter_code": "10.05",
    "subchapter_code": "10.05.02",
    "subchapter_title": "Arsitektur Sistem Pembayaran: BI-RTGS, SKNBI, BI-FAST & Standar QRIS",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "true_false_table",
    "type": "kasus",
    "stem": "Berdasarkan edukasi resmi Sistem Pembayaran Bank Indonesia (BI-FAST, BI-RTGS, dan QRIS), tentukan apakah setiap pernyataan berikut BENAR atau SALAH!",
    "statements": [
      {
        "text": "QRIS (Quick Response Code Indonesian Standard) hanya dapat dipindai menggunakan aplikasi milik satu bank penerbit yang sama dengan merchant.",
        "isTrue": false,
        "explanation": "Pernyataan (1) salah karena QRIS bersifat interoperabel antar-PJSP/bank/e-wallet; (2) benar (BI-RTGS untuk transaksi >Rp100 juta real-time); (3) salah karena BI-FAST beroperasi 24/7 sepanjang tahun; (4) benar (sistem pembayaran diawasi Bank Indonesia)."
      },
      {
        "text": "BI-RTGS (Real Time Gross Settlement) digunakan khusus untuk penyelesaian transaksi pembayaran bernilai besar (high value) di atas Rp100 juta secara real-time.",
        "isTrue": true,
        "explanation": "Benar! BI-RTGS memproses transaksi bernilai besar dan bersifat mendesak (minimal >Rp100 juta) secara seketika per transaksi."
      },
      {
        "text": "BI-FAST hanya beroperasi pada jam kerja bank (Senin–Jumat pukul 08.00–15.00 WIB) dan tidak dapat digunakan pada akhir pekan atau hari libur nasional.",
        "isTrue": false,
        "explanation": "Salah! Infrastruktur BI-FAST beroperasi penuh 24 jam sehari 7 hari seminggu (24/7) termasuk akhir pekan dan hari libur nasional secara real-time."
      },
      {
        "text": "Pengawasan dan pengaturan kelancaran sistem pembayaran nasional di Indonesia merupakan mandat Bank Indonesia, bukan Kementerian Perdagangan.",
        "isTrue": true,
        "explanation": "Benar! Mengatur dan menjaga kelancaran sistem pembayaran adalah salah satu pilar utama tugas Bank Indonesia sesuai UU Bank Indonesia."
      }
    ],
    "formulaHint": "Bedakan: BI-RTGS (nominal besar >Rp100 jt), BI-FAST (ritel cepat 24/7), dan QRIS (standar QR tunggal lintas aplikasi).",
    "explanation": "Pernyataan 1, 2, dan 4 benar sesuai arsitektur sistem pembayaran Bank Indonesia; pernyataan 3 salah karena QRIS dirancang untuk interoperabilitas lintas semua penyelenggara berizin BI.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Edukasi Sistem Pembayaran Bank Indonesia",
    "source_detail": "Bank Indonesia · Fungsi Utama Sistem Pembayaran (BI-RTGS, BI-FAST, QRIS)",
    "source_url": "https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/default.aspx"
  },
  {
    "id": "ia-k10-08",
    "grade": 10,
    "chapter_code": "10.04",
    "subchapter_code": "10.04.05",
    "subchapter_title": "Perkoperasian Indonesia & Perhitungan Sisa Hasil Usaha (SHU) Anggota",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Koperasi Karyawan \"Sejahtera\" memperoleh SHU bersih akhir tahun Rp80.000.000 dengan alokasi Jasa Modal 25% dan Jasa Usaha/Anggota 30%. Total simpanan pokok & wajib seluruh anggota Rp200.000.000 dan total omzet penjualan koperasi Rp400.000.000. Jika Ibu Rina memiliki total simpanan Rp10.000.000 dan total belanja di koperasi Rp12.000.000 selama setahun, berapakah total SHU yang diterima Ibu Rina?",
    "opts": [
      "Rp1.720.000",
      "Rp1.000.000",
      "Rp720.000",
      "Rp2.400.000",
      "Rp1.500.000"
    ],
    "correctIndex": 0,
    "formulaHint": "SHU Anggota = (Simpanan Anggota / Total Simpanan × Alokasi Jasa Modal) + (Belanja Anggota / Total Omzet × Alokasi Jasa Usaha).",
    "explanation": "1) Bagian Jasa Modal total = 25% × Rp80.000.000 = Rp20.000.000.\n   Jasa Modal Ibu Rina = (10 jt / 200 jt) × Rp20.000.000 = Rp1.000.000.\n2) Bagian Jasa Usaha total = 30% × Rp80.000.000 = Rp24.000.000.\n   Jasa Usaha Ibu Rina = (12 jt / 400 jt) × Rp24.000.000 = Rp720.000.\n3) Total SHU Ibu Rina = Rp1.000.000 + Rp720.000 = Rp1.720.000.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Data Keuangan Koperasi \"Sejahtera\" & Partisipasi Ibu Rina",
        "headers": [
          "Komponen Perhitungan",
          "Total Koperasi",
          "Porsi Ibu Rina"
        ],
        "rows": [
          [
            "SHU Bersih Tahun Berjalan",
            "Rp80.000.000",
            "Alokasi: Modal 25%, Usaha 30%"
          ],
          [
            "Simpanan Pokok + Wajib",
            "Rp200.000.000",
            "Rp10.000.000 (5%)"
          ],
          [
            "Omzet Penjualan Anggota",
            "Rp400.000.000",
            "Rp12.000.000 (3%)"
          ]
        ],
        "align": [
          "left",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi SMA",
    "source_detail": "Pusmendik Kemendikbudristek · Perhitungan Sisa Hasil Usaha (SHU) Koperasi",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k10-09",
    "grade": 10,
    "chapter_code": "10.01",
    "subchapter_code": "10.01.01",
    "subchapter_title": "Analisis Biaya Peluang (Opportunity Cost) & Kurva Kemungkinan Produksi (PPC)",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Cermati grafik Kurva Kemungkinan Produksi (PPC) sebuah negara agraris yang memproduksi Beras (sumbu X) dan Traktor (sumbu Y). Apabila negara tersebut awalnya berproduksi di titik A (di dalam kurva PPC) lalu meningkatkan pemanfaatan tenaga kerja pengangguran menuju titik B (tepat di garis kurva PPC), makna ekonomi dari pergerakan A → B adalah ....",
    "opts": [
      "Perekonomian sebelumnya belum efisien (ada pengangguran sumber daya) dan kini bergerak menuju efisiensi penuh tanpa mengorbankan barang lain",
      "Terjadi penurunan teknologi produksi secara permanen di sektor pertanian",
      "Biaya peluang selalu negatif sehingga negara tidak memiliki kelangkaan sumber daya",
      "Titik B mustahil dicapai dengan teknologi dan sumber daya yang tersedia saat ini",
      "Pergeseran kurva PPC ke dalam akibat bencana alam berskala nasional"
    ],
    "correctIndex": 0,
    "formulaHint": "Titik di dalam PPC = inefisien/pengangguran; titik tepat pada kurva PPC = efisien penuh (full employment); titik di luar PPC = tidak dapat dicapai saat ini.",
    "explanation": "Bergerak dari titik dalam kurva (A) ke titik pada kurva PPC (B) berarti sumber daya yang tadinya menganggur berhasil dioptimalkan sehingga output kedua barang dapat bertambah menuju kapasitas efisien penuh.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "line",
        "title": "Kurva Kemungkinan Produksi (PPC) — Beras vs Traktor",
        "config": {
          "xLabel": "Produksi Beras (Ribu Ton)",
          "yLabel": "Produksi Traktor (Unit)",
          "labels": [
            "0",
            "20",
            "40",
            "60",
            "80",
            "100"
          ],
          "series": [
            {
              "name": "Batas Efisiensi PPC",
              "color": "#0EA5E9",
              "values": [
                100,
                96,
                86,
                70,
                44,
                0
              ]
            }
          ]
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip OSN-K Ekonomi",
    "source_detail": "Puspresnas Kemendikbudristek · Analisis Kurva Kemungkinan Produksi (PPC)",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id"
  },
  {
    "id": "ia-k10-10",
    "grade": 10,
    "chapter_code": "10.04",
    "subchapter_code": "10.04.03",
    "subchapter_title": "Pasar Modal (Saham, Obligasi, Reksa Dana) & Analisis Risiko Investasi",
    "difficulty": "standar",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Perhatikan komposisi portofolio investasi reksa dana campuran pada diagram lingkaran (pie chart) di atas! Berdasarkan panduan edukasi Pasar Modal Bursa Efek Indonesia (IDX), alokasi 55% pada saham blue-chip, 30% pada obligasi negara (SBN), dan 15% pada pasar uang mencerminkan strategi ....",
    "opts": [
      "Diversifikasi risiko moderat-agresif untuk menyeimbangkan potensi pertumbuhan modal jangka panjang (saham) dan stabilitas kupon (obligasi)",
      "Konsentrasi risiko ekstrem pada satu instrumen utang tanpa peluang capital gain",
      "Skema spekulasi valuta asing harian dengan leverage penuh",
      "Simpanan giro perbankan yang dijamin penuh oleh Lembaga Penjamin Simpanan (LPS)",
      "Investasi pasif berisiko nol karena harga saham tidak pernah berfluktuasi"
    ],
    "correctIndex": 0,
    "formulaHint": "Saham memberi potensi growth/dividen lebih tinggi dengan volatilitas lebih besar; obligasi & pasar uang meredam gejolak portofolio.",
    "explanation": "Memadukan saham (55%), obligasi (30%), dan pasar uang (15%) adalah prinsip diversifikasi (\"jangan taruh semua telur dalam satu keranjang\") khas reksa dana campuran berprofil moderat-agresif untuk menyeimbangkan imbal hasil dan risiko.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "pie",
        "title": "Alokasi Aset Portofolio Reksa Dana Campuran (%)",
        "config": {
          "slices": [
            {
              "label": "Saham Blue-Chip",
              "value": 55,
              "color": "#10B981"
            },
            {
              "label": "Obligasi Negara (SBN)",
              "value": 30,
              "color": "#0EA5E9"
            },
            {
              "label": "Pasar Uang (Deposito/SBI)",
              "value": 15,
              "color": "#F59E0B"
            }
          ]
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Edukasi Sekolah Pasar Modal IDX",
    "source_detail": "Bursa Efek Indonesia (IDX) · Prinsip Diversifikasi Instrumen Pasar Modal",
    "source_url": "https://www.idx.co.id"
  },
  {
    "id": "ia-k11-01",
    "grade": 11,
    "chapter_code": "11.01",
    "subchapter_code": "11.01.04",
    "subchapter_title": "Analisis Ketimpangan: Rasio Gini (Gini Coefficient) & Kurva Lorenz",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Amati grafik Kurva Lorenz Negara Alpha dan Negara Beta di atas! Kurva Alpha lebih dekat ke garis diagonal pemerataan sempurna (45°), sedangkan Kurva Beta melengkung jauh menjauhi garis diagonal. Kesimpulan yang paling akurat mengenai perbandingan ketimpangan pendapatan kedua negara adalah ....",
    "opts": [
      "Rasio Gini Negara Alpha lebih kecil daripada Negara Beta, artinya distribusi pendapatan Negara Alpha lebih merata",
      "Rasio Gini Negara Beta lebih kecil daripada Negara Alpha karena lengkungannya lebih lebar",
      "Kedua negara memiliki ketimpangan identik karena berakhir di titik (100%, 100%)",
      "Pendapatan per kapita Negara Beta pasti lebih tinggi dari Negara Alpha",
      "Negara Alpha memiliki Rasio Gini mendekati 1,0 (ketimpangan sempurna)"
    ],
    "correctIndex": 0,
    "formulaHint": "Rasio Gini = Luas Area A (antara garis 45° dan Kurva Lorenz) / Luas Segitiga Total (A + B). Makin dekat garis diagonal → Area A kecil → Gini rendah → makin merata.",
    "explanation": "Semakin melengkung Kurva Lorenz menjauhi garis 45° (Negara Beta, Gini ≈ 0,52), semakin besar rasio Gini dan semakin timpang distribusi pendapatannya. Kurva Alpha (Gini ≈ 0,28) jauh lebih mendekati garis pemerataan sempurna sehingga lebih merata.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "lorenz",
        "title": "Perbandingan Kurva Lorenz Negara Alpha vs Negara Beta",
        "config": {
          "xLabel": "Kumulatif Penduduk (%)",
          "yLabel": "Kumulatif Pendapatan (%)",
          "curves": [
            {
              "name": "Negara Alpha (Gini ≈ 0,28)",
              "color": "#10B981",
              "points": [
                [
                  0,
                  0
                ],
                [
                  20,
                  10
                ],
                [
                  40,
                  24
                ],
                [
                  60,
                  42
                ],
                [
                  80,
                  66
                ],
                [
                  100,
                  100
                ]
              ]
            },
            {
              "name": "Negara Beta (Gini ≈ 0,52)",
              "color": "#F97316",
              "points": [
                [
                  0,
                  0
                ],
                [
                  20,
                  4
                ],
                [
                  40,
                  12
                ],
                [
                  60,
                  25
                ],
                [
                  80,
                  48
                ],
                [
                  100,
                  100
                ]
              ]
            }
          ]
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip TKA Ekonomi & Seleksi Mandiri PTN",
    "source_detail": "Portal SNPMB Kemendikbudristek · Analisis Kurva Lorenz & Koefisien Gini",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id"
  },
  {
    "id": "ia-k11-02",
    "grade": 11,
    "chapter_code": "11.02",
    "subchapter_code": "11.02.01",
    "subchapter_title": "Penghitungan Indeks Harga (Laspeyres, Paasche, Agregatif Sederhana) & Laju Inflasi",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Perhatikan tabel data harga dan kuantitas tiga komoditas pangan pokok tahun dasar 2023 (P0, Q0) dan tahun 2024 (P1, Q1) di atas! Berapakah nilai Indeks Harga Laspeyres (IL) tahun 2024 dan laju inflasi yang terjadi terhadap tahun dasar 2023?",
    "opts": [
      "IL = 112,50 → inflasi 12,50%",
      "IL = 110,00 → inflasi 10,00%",
      "IL = 115,00 → inflasi 15,00%",
      "IL = 108,25 → inflasi 8,25%",
      "IL = 120,00 → inflasi 20,00%"
    ],
    "correctIndex": 0,
    "formulaHint": "Indeks Laspeyres menggunakan bobot kuantitas tahun dasar (Q0): IL = (Σ(P1 × Q0) / Σ(P0 × Q0)) × 100.",
    "explanation": "Hitung Σ(P0 × Q0) dan Σ(P1 × Q0):\n• Beras: P0Q0 = 12.000×10 = 120.000 | P1Q0 = 13.500×10 = 135.000\n• Telur: P0Q0 = 25.000×4 = 100.000 | P1Q0 = 28.000×4 = 112.000\n• Minyak: P0Q0 = 16.000×5 = 80.000 | P1Q0 = 18.100×5 = 90.500\nTotal Σ(P0Q0) = Rp300.000; Total Σ(P1Q0) = Rp337.500.\nIL = (337.500 / 300.000) × 100 = 112,50 → Laju inflasi = 112,50 − 100 = 12,50%.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Data Harga & Kuantitas Komoditas Pangan 2023–2024 (Simulasi IHK BPS)",
        "headers": [
          "Komoditas",
          "P0 (2023)",
          "Q0 (2023)",
          "P1 (2024)",
          "Q1 (2024)"
        ],
        "rows": [
          [
            "Beras (kg)",
            "Rp12.000",
            "10",
            "Rp13.500",
            "11"
          ],
          [
            "Telur Ayam (kg)",
            "Rp25.000",
            "4",
            "Rp28.000",
            "4"
          ],
          [
            "Minyak Goreng (L)",
            "Rp16.000",
            "5",
            "Rp18.100",
            "6"
          ]
        ],
        "align": [
          "left",
          "right",
          "right",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi & Metodologi IHK BPS",
    "source_detail": "Badan Pusat Statistik (BPS) · Penghitungan Indeks Harga Laspeyres",
    "source_url": "https://www.bps.go.id"
  },
  {
    "id": "ia-k11-03",
    "grade": 11,
    "chapter_code": "11.02",
    "subchapter_code": "11.03.02",
    "subchapter_title": "Analisis Instrumen Kebijakan Moneter (BI-Rate, GWM, OPT) & Money Multiplier saat Inflasi",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Amati Diagram Mekanisme Transmisi Kebijakan Moneter Bank Indonesia melalui Jalur Suku Bunga di atas! Ketika tekanan inflasi meningkat jauh di atas sasaran 2,5% ± 1% dan Bank Indonesia menaikkan suku bunga acuan (BI-Rate), urutan dampak berantai yang tepat menuju stabilisasi inflasi adalah ....",
    "opts": [
      "Suku bunga deposito & kredit perbankan naik → permintaan kredit & belanja investasi/konsumsi melambat → permintaan agregat turun → tekanan inflasi mereda",
      "Suku bunga kredit perbankan turun drastis → kredit melonjak → inflasi langsung turun ke nol",
      "Jumlah uang beredar bertambah pesat → daya beli masyarakat melonjak → deflasi berkepanjangan",
      "Nilai tukar rupiah melemah tajam → harga barang impor naik → inflasi inti menurun",
      "APBN otomatis mengalami surplus tanpa perubahan perilaku perbankan"
    ],
    "correctIndex": 0,
    "formulaHint": "BI-Rate ↑ → Suku Bunga Pasar Uang & Kredit ↑ → Konsumsi (C) & Investasi (I) ↓ → Permintaan Agregat (AD) ↓ → Inflasi terkendali.",
    "explanation": "Sesuai kerangka mekanisme transmisi moneter Bank Indonesia, kenaikan BI-Rate ditransmisikan ke suku bunga PUAB, deposito, dan kredit perbankan. Biaya pinjaman yang lebih tinggi mengerem ekspansi kredit dan permintaan agregat sehingga inflasi kembali ke sasaran.",
    "stimulus_media": [
      {
        "type": "diagram",
        "diagramKind": "policy_flow",
        "title": "Mekanisme Transmisi Kebijakan Moneter — Jalur Suku Bunga (BI)",
        "nodes": [
          {
            "id": "n1",
            "label": "BI-Rate Dinaikkan",
            "sub": "Sinyal Moneter Kontraktif"
          },
          {
            "id": "n2",
            "label": "Bunga Kredit & Deposito ↑",
            "sub": "Respon Perbankan"
          },
          {
            "id": "n3",
            "label": "Konsumsi (C) & Investasi (I) ↓",
            "sub": "Permintaan Agregat Melambat"
          },
          {
            "id": "n4",
            "label": "Inflasi Terkendali",
            "sub": "Kembali ke Sasaran 2,5%±1%"
          }
        ],
        "edges": [
          {
            "from": "n1",
            "to": "n2",
            "label": "Transmisi PUAB"
          },
          {
            "from": "n2",
            "to": "n3",
            "label": "Biaya Dana ↑"
          },
          {
            "from": "n3",
            "to": "n4",
            "label": "Tekanan Harga ↓"
          }
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Edukasi Kebijakan Moneter Bank Indonesia",
    "source_detail": "Bank Indonesia · Mekanisme Transmisi Kebijakan Moneter (Jalur Suku Bunga)",
    "source_url": "https://www.bi.go.id/id/fungsi-utama/moneter/default.aspx"
  },
  {
    "id": "ia-k11-04",
    "grade": 11,
    "chapter_code": "11.05",
    "subchapter_code": "11.05.02",
    "subchapter_title": "Mekanisme & Penghitungan Pajak Penghasilan (PPh Pasal 21 & PTKP Progresif UU HPP)",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Mengacu pada lapisan tarif progresif PPh Orang Pribadi UU HPP No. 7 Tahun 2021 pada tabel di atas: Pak Arman berstatus menikah dengan 2 tanggungan (K/2, PTKP = Rp67.500.000/tahun) memiliki penghasilan neto setahun sebesar Rp147.500.000. Berapakah PPh Pasal 21 terutang Pak Arman dalam setahun?",
    "opts": [
      "Rp6.000.000",
      "Rp4.000.000",
      "Rp7.500.000",
      "Rp12.000.000",
      "Rp5.500.000"
    ],
    "correctIndex": 0,
    "formulaHint": "PKP = Penghasilan Neto − PTKP. Terapkan tarif UU HPP bertingkat: 5% untuk Rp0–Rp60 jt, lalu 15% untuk sisanya di atas Rp60 jt s.d. Rp250 jt.",
    "explanation": "1) PKP = Rp147.500.000 − Rp67.500.000 = Rp80.000.000.\n2) Lapisan 1 (5% × Rp60.000.000) = Rp3.000.000.\n3) Lapisan 2 (15% × sisa Rp20.000.000) = Rp3.000.000.\n4) Total PPh terutang setahun = Rp3.000.000 + Rp3.000.000 = Rp6.000.000.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Tarif Progresif PPh Orang Pribadi (Pasal 17 UU HPP No. 7/2021 · DJP)",
        "headers": [
          "Lapisan Penghasilan Kena Pajak (PKP)",
          "Tarif Pajak"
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
          ],
          [
            "Di atas Rp5.000.000.000",
            "35%"
          ]
        ],
        "align": [
          "left",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Portal Resmi Direktorat Jenderal Pajak (DJP)",
    "source_detail": "DJP Kementerian Keuangan RI · Tarif Progresif PPh OP UU HPP No. 7 Tahun 2021",
    "source_url": "https://www.pajak.go.id"
  },
  {
    "id": "ia-k11-05",
    "grade": 11,
    "chapter_code": "11.01",
    "subchapter_code": "11.01.02",
    "subchapter_title": "Turunan Pendapatan Nasional (GNP, NNP, NNI, PI, DI) & Konsumsi-Tabungan (MPC/MPS)",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Diketahui fungsi konsumsi rumah tangga suatu perekonomian tertutup adalah C = 400 + 0,75Y (dalam miliar rupiah). Jika pemerintah menaikkan belanja infrastruktur (ΔG) sebesar Rp120 miliar, berapakah angka pengganda belanja pemerintah (k_G) dan tambahan pendapatan nasional keseimbangan (ΔY) yang tercipta?",
    "opts": [
      "k_G = 4 dan ΔY = Rp480 miliar",
      "k_G = 3 dan ΔY = Rp360 miliar",
      "k_G = 4 dan ΔY = Rp360 miliar",
      "k_G = 5 dan ΔY = Rp600 miliar",
      "k_G = 1,33 dan ΔY = Rp160 miliar"
    ],
    "correctIndex": 0,
    "formulaHint": "k_G = 1 / (1 − MPC) = 1 / MPS, lalu ΔY = k_G × ΔG.",
    "explanation": "Dari C = 400 + 0,75Y diperoleh MPC = 0,75 sehingga MPS = 1 − 0,75 = 0,25.\nAngka pengganda belanja pemerintah k_G = 1 / 0,25 = 4.\nMaka kenaikan pendapatan nasional ΔY = 4 × Rp120 miliar = Rp480 miliar.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip SIMAK UI Ekonomi",
    "source_detail": "Portal SIMAK Universitas Indonesia · Fungsi Konsumsi & Angka Pengganda Fiskal",
    "source_url": "https://simak.ui.ac.id"
  },
  {
    "id": "ia-k11-06",
    "grade": 11,
    "chapter_code": "11.02",
    "subchapter_code": "11.02.03",
    "subchapter_title": "Teori Uang (Irving Fisher MV = PT), Permintaan Uang Keynes (3 Motif) & Nilai Uang",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Menurut Teori Kuantitas Uang Irving Fisher (M × V = P × T), diketahui jumlah uang beredar (M) = Rp500 triliun, kecepatan peredaran uang (V) = 6 kali/tahun, dan volume transaksi barang (T) = 300 miliar unit. Apabila Bank Sentral menaikkan M sebesar 20% sementara V dan T tetap dalam jangka pendek, tingkat harga rata-rata (P) akan berubah dari ... menjadi ....",
    "opts": [
      "Rp10.000 menjadi Rp12.000 (+20%)",
      "Rp10.000 menjadi Rp11.000 (+10%)",
      "Rp12.000 menjadi Rp10.000 (−16,7%)",
      "Rp8.000 menjadi Rp10.000 (+25%)",
      "Tetap Rp10.000 karena V tidak berubah"
    ],
    "correctIndex": 0,
    "formulaHint": "P = (M × V) / T. Jika V dan T konstan, persentase kenaikan P proporsional dengan persentase kenaikan M.",
    "explanation": "Awal: P1 = (500 triliun × 6) / 300 miliar = 3.000 triliun / 300 miliar = Rp10.000.\nSetelah M naik 20% menjadi Rp600 triliun: P2 = (600 triliun × 6) / 300 miliar = Rp12.000 (naik tepat 20%).",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip UTUL / UM UGM Ekonomi",
    "source_detail": "Portal Ujian Masuk UGM · Teori Kuantitas Uang Irving Fisher (MV = PT)",
    "source_url": "https://um.ugm.ac.id"
  },
  {
    "id": "ia-k11-07",
    "grade": 11,
    "chapter_code": "11.04",
    "subchapter_code": "11.04.02",
    "subchapter_title": "Analisis Kurs Beli vs Kurs Jual Valas, Apresiasi/Depresiasi & Devaluasi Rupiah",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Perhatikan papan kurs valuta asing Bank Devisa pada tabel di atas! Sebelum berangkat studi banding ke Tokyo, Dika menukarkan Rp30.000.000 ke Yen Jepang (JPY). Selama di Tokyo ia membelanjakan JPY 250.000, lalu sisa Yen-nya ditukar kembali ke Rupiah di bank yang sama (kurs belum berubah). Berapakah uang Rupiah yang diterima kembali oleh Dika?",
    "opts": [
      "Rp4.500.000",
      "Rp5.000.000",
      "Rp4.750.000",
      "Rp5.500.000",
      "Rp4.250.000"
    ],
    "correctIndex": 0,
    "formulaHint": "Ingat perspektif BANK: Nasabah beli valas pakai KURS JUAL bank; nasabah jual kembali valas ke bank pakai KURS BELI bank!",
    "explanation": "1) Dika membeli Yen dari bank → gunakan KURS JUAL (Rp100/JPY): Rp30.000.000 / 100 = JPY 300.000.\n2) Sisa Yen setelah belanja = JPY 300.000 − JPY 250.000 = JPY 50.000.\n3) Dika menjual sisa Yen ke bank → gunakan KURS BELI (Rp90/JPY): 50.000 × Rp90 = Rp4.500.000.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Papan Kurs Valuta Asing Bank Devisa (Rupiah per 1 Unit Valas)",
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
            "JPY (Yen Jepang)",
            "Rp90",
            "Rp100"
          ],
          [
            "SGD (Dolar Singapura)",
            "Rp11.750",
            "Rp11.950"
          ]
        ],
        "align": [
          "left",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi SMA",
    "source_detail": "Pusmendik Kemendikbudristek · Transaksi Kurs Beli dan Kurs Jual Valuta Asing",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k11-08",
    "grade": 11,
    "chapter_code": "11.02",
    "subchapter_code": "11.03.03",
    "subchapter_title": "Koordinasi Bauran Kebijakan Moneter & Fiskal Menjaga Stabilitas Ekonomi Makro",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "cause_effect",
    "type": "sebab_akibat",
    "stem": "PERNYATAAN 1:\nSaat perekonomian menghadapi resesi yang disertai pengangguran tinggi dan daya beli lemah, koordinasi bauran kebijakan yang tepat adalah kebijakan fiskal ekspansif sekaligus kebijakan moneter ekspansif.\n\nSEBAB\n\nPERNYATAAN 2:\nPenurunan tarif pajak & peningkatan belanja produktif pemerintah yang diiringi penurunan BI-Rate akan mendorong konsumsi rumah tangga serta investasi swasta sehingga output riil pulih.",
    "opts": [
      "Pernyataan 1 benar, Pernyataan 2 benar, dan keduanya menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, Pernyataan 2 benar, tetapi TIDAK menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, tetapi Pernyataan 2 salah",
      "Pernyataan 1 salah, tetapi Pernyataan 2 benar",
      "Kedua pernyataan salah"
    ],
    "correctIndex": 0,
    "formulaHint": "Resesi membutuhkan stimulus permintaan agregat (AD bergeser ke kanan) melalui sinergi fiskal (G↑, Tx↓) dan moneter (BI-Rate↓, GWM↓).",
    "explanation": "Kedua pernyataan BENAR dan berhubungan sebab-akibat. Bauran fiskal ekspansif (belanja produktif↑, pajak↓) dan moneter akomodatif (suku bunga↓) bekerja sinergis menggerakkan konsumsi dan investasi serta menekan risiko crowding out.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip OSN-P Ekonomi",
    "source_detail": "Puspresnas Kemendikbudristek · Koordinasi Bauran Kebijakan Fiskal & Moneter",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id"
  },
  {
    "id": "ia-k11-09",
    "grade": 11,
    "chapter_code": "11.05",
    "subchapter_code": "11.05.01",
    "subchapter_title": "Struktur APBN/APBD, 6 Fungsi Anggaran & Analisis Defisit/Surplus Fiskal",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "true_false_table",
    "type": "kasus",
    "stem": "Perhatikan grafik ringkasan postur APBN simulasi (Pendapatan Negara Rp2.802 T, Belanja Negara Rp3.325 T, PDB Nominal Rp22.800 T) di atas! Evaluasilah kebenaran 4 pernyataan fiskal berikut!",
    "statements": [
      {
        "text": "Postur APBN pada grafik mengalami defisit anggaran sebesar Rp523 triliun.",
        "isTrue": true,
        "explanation": "Benar! Keseimbangan anggaran = Pendapatan Rp2.802 T − Belanja Rp3.325 T = −Rp523 triliun (defisit)."
      },
      {
        "text": "Rasio defisit APBN terhadap PDB pada data tersebut sebesar 2,29% sehingga masih aman di bawah batas maksimal 3% UU Keuangan Negara.",
        "isTrue": true,
        "explanation": "Benar! (523 / 22.800) × 100% = 2,29%, masih mematuhi batas disiplin fiskal maksimal 3% PDB sesuai UU No. 17 Tahun 2003."
      },
      {
        "text": "Defisit anggaran Rp523 triliun tersebut secara otomatis melanggar ketentuan batas defisit UU Keuangan Negara.",
        "isTrue": false,
        "explanation": "Salah! Rasio defisit 2,29% masih di bawah ambang batas legal 3% dari PDB."
      },
      {
        "text": "Penerimaan perpajakan (Rp2.309 T) menyumbang lebih dari 80% terhadap total pendapatan negara.",
        "isTrue": true,
        "explanation": "Benar! (2.309 / 2.802) × 100% = 82,4%, menjadikan pajak tulang punggung utama APBN."
      }
    ],
    "formulaHint": "Defisit = Belanja − Pendapatan; Rasio Defisit terhadap PDB = (Defisit / PDB) × 100% (batas legal UU 17/2003 ≤ 3%).",
    "explanation": "Postur mengalami defisit Rp523 T atau 2,29% dari PDB (masih di bawah batas 3% UU Keuangan Negara), dengan kontribusi pajak 82,4% dari total pendapatan negara.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "bar",
        "title": "Simulasi Postur APBN & Komponen Utama (Triliun Rupiah)",
        "config": {
          "yLabel": "Triliun Rp",
          "unit": " T",
          "bars": [
            {
              "label": "Pajak",
              "value": 2309,
              "color": "#10B981"
            },
            {
              "label": "PNBP/Hibah",
              "value": 493,
              "color": "#14B8A6"
            },
            {
              "label": "Total Pend.",
              "value": 2802,
              "color": "#0EA5E9"
            },
            {
              "label": "Belanja Neg.",
              "value": 3325,
              "color": "#F97316"
            }
          ]
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip TKA Ekonomi & Edukasi APBN Kemenkeu",
    "source_detail": "Portal SNPMB Kemendikbudristek · Analisis Postur & Disiplin Fiskal APBN",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id"
  },
  {
    "id": "ia-k11-10",
    "grade": 11,
    "chapter_code": "11.06",
    "subchapter_code": "11.06.02",
    "subchapter_title": "Kalkulasi Return Saham (Dividen + Capital Gain), Kupon Obligasi & NAB Reksadana",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Rafi membeli 20 lot saham PT Nusantara Tbk di Bursa Efek Indonesia pada harga Rp2.500/lembar. Setahun kemudian ia menerima dividen tunai Rp150/lembar dan menjual seluruh sahamnya di harga Rp2.850/lembar (abaikan biaya broker). Berapakah total keuntungan (capital gain + dividen) dan tingkat imbal hasil (total return %) yang diperoleh Rafi?",
    "opts": [
      "Total keuntungan Rp1.000.000 dengan total return 20%",
      "Total keuntungan Rp700.000 dengan total return 14%",
      "Total keuntungan Rp300.000 dengan total return 6%",
      "Total keuntungan Rp1.200.000 dengan total return 24%",
      "Total keuntungan Rp850.000 dengan total return 17%"
    ],
    "correctIndex": 0,
    "formulaHint": "1 lot saham di BEI = 100 lembar. Total Return = ((P_jual − P_beli + Dividen) / P_beli) × 100%.",
    "explanation": "Jumlah saham = 20 lot × 100 lembar = 2.000 lembar.\nModal awal = 2.000 × Rp2.500 = Rp5.000.000.\nCapital gain = (2.850 − 2.500) × 2.000 = Rp700.000.\nDividen = 150 × 2.000 = Rp300.000.\nTotal keuntungan = Rp1.000.000 → Total return = (1.000.000 / 5.000.000) × 100% = 20%.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Edukasi Investasi Saham IDX",
    "source_detail": "Bursa Efek Indonesia (IDX) · Penghitungan Capital Gain, Dividen & Lot Saham",
    "source_url": "https://www.idx.co.id"
  },
  {
    "id": "ia-k12-01",
    "grade": 12,
    "chapter_code": "12.01",
    "subchapter_code": "12.01.02",
    "subchapter_title": "Analisis Bukti Transaksi ke Jurnal Umum & Posting Buku Besar 4 Kolom",
    "difficulty": "standar",
    "bloom_level": "C4",
    "question_type": "mcq",
    "type": "akuntansi",
    "stem": "Perhatikan diagram alur Siklus Akuntansi Perusahaan Jasa di atas! Apabila seorang akuntan telah menyelesaikan tahap Pencatatan Bukti Transaksi ke Jurnal Umum dan Posting ke Buku Besar, urutan 3 tahap berikutnya yang WAJIB dilakukan sebelum menyusun Laporan Keuangan adalah ....",
    "opts": [
      "Menyusun Neraca Saldo → Membuat Jurnal Penyesuaian (AJP) → Menyusun Neraca Saldo Disesuaikan / Kertas Kerja",
      "Membuat Jurnal Penutup → Menyusun Neraca Saldo → Membuat Jurnal Pembalik",
      "Membuat Jurnal Pembalik → Posting Buku Besar → Jurnal Penutup",
      "Menyusun Laporan Arus Kas → Membuat Bukti Transaksi → Neraca Saldo Awal",
      "Menutup Akun Aset dan Liabilitas → Neraca Saldo → Jurnal Umum"
    ],
    "correctIndex": 0,
    "formulaHint": "Urutan baku Siklus Akuntansi: Bukti → Jurnal Umum → Buku Besar → Neraca Saldo → AJP → Kertas Kerja → Laporan Keuangan → Jurnal Penutup → NSSP → Jurnal Pembalik.",
    "explanation": "Setelah Buku Besar, tahap pengikhtisaran berurutan adalah Neraca Saldo (sebelum penyesuaian), Jurnal Penyesuaian (AJP) akhir periode, dan Kertas Kerja / Neraca Saldo Disesuaikan sebagai dasar penyusunan Laporan Keuangan.",
    "stimulus_media": [
      {
        "type": "diagram",
        "diagramKind": "accounting_cycle",
        "title": "Alur Baku Siklus Akuntansi Perusahaan (Tahap Pencatatan → Pelaporan)",
        "nodes": [
          {
            "id": "c1",
            "label": "1. Bukti & Jurnal",
            "sub": "Analisis Transaksi"
          },
          {
            "id": "c2",
            "label": "2. Buku Besar",
            "sub": "Posting Akun"
          },
          {
            "id": "c3",
            "label": "3. Neraca Saldo & AJP",
            "sub": "Pengikhtisaran"
          },
          {
            "id": "c4",
            "label": "4. Laporan Keuangan",
            "sub": "L/R, Modal, Neraca"
          }
        ],
        "edges": [
          {
            "from": "c1",
            "to": "c2",
            "label": "Posting"
          },
          {
            "from": "c2",
            "to": "c3",
            "label": "Ikhtisar"
          },
          {
            "from": "c3",
            "to": "c4",
            "label": "Pelaporan"
          }
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi SMA",
    "source_detail": "Pusmendik Kemendikbudristek · Tahapan Siklus Akuntansi Perusahaan Jasa",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-02",
    "grade": 12,
    "chapter_code": "12.02",
    "subchapter_code": "12.02.02",
    "subchapter_title": "Pencatatan 5 Jurnal Khusus (Pembelian, Penjualan, JKM, JKK, Memorial)",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "true_false_table",
    "type": "akuntansi",
    "stem": "Cermati tabel transaksi PD \"Surya Niaga\" bulan Maret 2024 di atas! Tentukan apakah pencatatan masing-masing transaksi ke dalam jenis Jurnal Khusus Perusahaan Dagang berikut BENAR atau SALAH!",
    "statements": [
      {
        "text": "Transaksi 4 Maret (pembelian barang dagang kredit Rp18.000.000, syarat 2/10, n/30) dicatat ke dalam Jurnal Pembelian.",
        "isTrue": true,
        "explanation": "Pernyataan (1) benar (pembelian kredit masuk Jurnal Pembelian); (2) salah (retur pembelian kredit masuk Jurnal Umum, bukan JKK); (3) salah (penjualan tunai masuk JKM, bukan Jurnal Penjualan); (4) benar (utang bersih Rp18 jt − Rp2 jt = Rp16 jt, diskon 2% = Rp320.000, kas dibayar Rp15.680.000 di JKK)."
      },
      {
        "text": "Transaksi 6 Maret (pengembalian barang rusak kepada pemasok sebesar Rp2.000.000 atas pembelian kredit) dicatat ke dalam Jurnal Pengeluaran Kas.",
        "isTrue": false,
        "explanation": "Salah! Retur pembelian kredit tidak melibatkan kas keluar sehingga dicatat di JURNAL UMUM (Memorial): Utang Dagang (D) / Retur Pembelian (K)."
      },
      {
        "text": "Transaksi 10 Maret (penjualan barang dagang tunai Rp12.500.000) dicatat ke dalam Jurnal Penjualan (Sales Journal), bukan Jurnal Penerimaan Kas.",
        "isTrue": false,
        "explanation": "Salah! Jurnal Penjualan hanya untuk penjualan KREDIT; penjualan barang dagang secara TUNAI (10 Maret) wajib dicatat di Jurnal Penerimaan Kas (JKM)."
      },
      {
        "text": "Transaksi 12 Maret (pelunasan utang atas faktur 4 Maret dalam masa potongan 2%) dicatat di Jurnal Pengeluaran Kas dengan kas keluar Rp15.680.000 dan potongan pembelian Rp320.000.",
        "isTrue": true,
        "explanation": "Benar! Sisa utang setelah retur = 18.000.000 − 2.000.000 = Rp16.000.000. Potongan 2% = Rp320.000 → Kas dibayar = Rp15.680.000."
      }
    ],
    "formulaHint": "Jurnal Penjualan/Pembelian = khusus KREDIT; JKM/JKK = khusus KAS masuk/keluar; Jurnal Memorial = retur kredit & penyesuaian.",
    "explanation": "Pernyataan 1, 3, dan 4 tepat sesuai kaidah 5 Jurnal Khusus Dagang; pernyataan 2 keliru karena retur pembelian kredit harus masuk Jurnal Umum/Memorial.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Ringkasan Transaksi PD \"Surya Niaga\" — Maret 2024",
        "headers": [
          "Tanggal",
          "Uraian Transaksi",
          "Nominal"
        ],
        "rows": [
          [
            "4 Mar",
            "Beli barang dagang kredit dari PT Bintang (2/10, n/30)",
            "Rp18.000.000"
          ],
          [
            "6 Mar",
            "Kirim nota debit retur barang cacat ke PT Bintang",
            "Rp2.000.000"
          ],
          [
            "10 Mar",
            "Jual barang dagang secara tunai ke Toko Maju",
            "Rp12.500.000"
          ],
          [
            "12 Mar",
            "Lunasi faktur 4 Mar ke PT Bintang (dalam periode diskon)",
            "Sisa utang"
          ]
        ],
        "align": [
          "center",
          "left",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip TKA Ekonomi & Seleksi Mandiri PTN",
    "source_detail": "Portal SNPMB Kemendikbudristek · Jurnal Khusus & Retur Perusahaan Dagang",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-03",
    "grade": 12,
    "chapter_code": "12.02",
    "subchapter_code": "12.02.03",
    "subchapter_title": "Perhitungan Harga Pokok Penjualan (HPP), AJP Persediaan & Laporan Laba Rugi Dagang",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "akuntansi",
    "stem": "Perhatikan kutipan data akun PD \"Cakrawala\" per 31 Desember 2024 pada tabel di atas! Berdasarkan data tersebut, berapakah besarnya Harga Pokok Penjualan (HPP) dan Laba Kotor PD Cakrawala pada periode tersebut?",
    "opts": [
      "HPP = Rp134.000.000 dan Laba Kotor = Rp66.000.000",
      "HPP = Rp140.000.000 dan Laba Kotor = Rp60.000.000",
      "HPP = Rp128.000.000 dan Laba Kotor = Rp72.000.000",
      "HPP = Rp146.000.000 dan Laba Kotor = Rp54.000.000",
      "HPP = Rp150.000.000 dan Laba Kotor = Rp50.000.000"
    ],
    "correctIndex": 0,
    "formulaHint": "Pembelian Bersih = Pembelian + Beban Angkut Pembelian − Retur − Potongan. HPP = Persediaan Awal + Pembelian Bersih − Persediaan Akhir. Beban Angkut Penjualan masuk Beban Operasional (BUKAN HPP)!",
    "explanation": "1) Penjualan Bersih = 210 jt − 6 jt − 4 jt = Rp200.000.000.\n2) Pembelian Bersih = 130 jt + 5 jt − 4 jt − 3 jt = Rp128.000.000.\n3) Barang Tersedia Dijual = Persediaan Awal (38 jt) + Pembelian Bersih (128 jt) = Rp166.000.000.\n4) HPP = 166 jt − Persediaan Akhir (32 jt) = Rp134.000.000.\n5) Laba Kotor = Penjualan Bersih (200 jt) − HPP (134 jt) = Rp66.000.000.\n(Catatan jebakan HOTS: Beban Angkut Penjualan Rp3 jt adalah beban operasional, tidak masuk HPP!)",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Data Akun Dagang PD \"Cakrawala\" per 31 Desember 2024",
        "headers": [
          "Nama Akun",
          "Nominal (Rp)"
        ],
        "rows": [
          [
            "Penjualan",
            "Rp210.000.000"
          ],
          [
            "Retur & Potongan Penjualan",
            "Rp10.000.000 (6 jt + 4 jt)"
          ],
          [
            "Persediaan Barang Dagang (1 Jan)",
            "Rp38.000.000"
          ],
          [
            "Pembelian",
            "Rp130.000.000"
          ],
          [
            "Beban Angkut Pembelian",
            "Rp5.000.000"
          ],
          [
            "Retur Pembelian & Potongan Pembelian",
            "Rp7.000.000 (4 jt + 3 jt)"
          ],
          [
            "Persediaan Barang Dagang (31 Des)",
            "Rp32.000.000"
          ],
          [
            "Beban Angkut Penjualan",
            "Rp3.000.000"
          ]
        ],
        "align": [
          "left",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UN & TKA Ekonomi Akuntansi",
    "source_detail": "Pusmendik Kemendikbudristek · Perhitungan HPP & Laba Kotor Perusahaan Dagang",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-04",
    "grade": 12,
    "chapter_code": "12.01",
    "subchapter_code": "12.01.05",
    "subchapter_title": "Jurnal Penyesuaian Perusahaan Jasa (Beban Dibayar Muka, Akrual & Penyusutan)",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "akuntansi",
    "stem": "Pada tanggal 1 September 2024, CV \"Prima Jasa\" membayar sewa gedung untuk masa 1 tahun sebesar Rp24.000.000 dan mencatatnya menggunakan pendekatan BEBAN (mendebit akun Beban Sewa Rp24.000.000). Jurnal penyesuaian (AJP) yang tepat pada 31 Desember 2024 adalah ....",
    "opts": [
      "Sewa Dibayar di Muka (D) Rp16.000.000 | Beban Sewa (K) Rp16.000.000",
      "Beban Sewa (D) Rp8.000.000 | Sewa Dibayar di Muka (K) Rp8.000.000",
      "Sewa Dibayar di Muka (D) Rp8.000.000 | Beban Sewa (K) Rp8.000.000",
      "Beban Sewa (D) Rp16.000.000 | Sewa Dibayar di Muka (K) Rp16.000.000",
      "Sewa Dibayar di Muka (D) Rp24.000.000 | Kas (K) Rp24.000.000"
    ],
    "correctIndex": 0,
    "formulaHint": "Pendekatan BEBAN → AJP mencatat porsi yang BELUM terpakai (sisa aset). 1 Sep – 31 Des = 4 bulan terpakai (Rp8 jt), sisa 8 bulan belum terpakai (Rp16 jt)!",
    "explanation": "Sewa per bulan = Rp24.000.000 / 12 = Rp2.000.000. Hingga 31 Desember 2024 baru terpakai 4 bulan (Sep–Des = Rp8 jt), sehingga yang belum terpakai adalah 8 bulan (Rp16 jt). Karena awalnya dicatat sebagai Beban, AJP harus memindahkan porsi 8 bulan yang belum terpakai ke aset: Sewa Dibayar di Muka (D) Rp16.000.000 dan Beban Sewa (K) Rp16.000.000.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip SIMAK UI Ekonomi",
    "source_detail": "Portal SIMAK Universitas Indonesia · Jurnal Penyesuaian Pendekatan Harta vs Beban",
    "source_url": "https://simak.ui.ac.id"
  },
  {
    "id": "ia-k12-05",
    "grade": 12,
    "chapter_code": "12.05",
    "subchapter_code": "12.05.01",
    "subchapter_title": "Teori Perdagangan Internasional, Kebijakan Proteksi & Daya Saing Global",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "hitungan",
    "stem": "Perhatikan tabel produktivitas tenaga kerja per hari antara Negara A dan Negara B untuk komoditas Tekstil dan Elektronik di atas! Berdasarkan Teori Keunggulan Komparatif David Ricardo, spesialisasi perdagangan yang saling menguntungkan bagi kedua negara adalah ....",
    "opts": [
      "Negara A berspesialisasi memproduksi Tekstil (biaya peluang 0,25 Elektronik) dan Negara B memproduksi Elektronik (biaya peluang 2 Tekstil)",
      "Negara A memproduksi Elektronik dan Negara B memproduksi Tekstil",
      "Negara A tidak perlu berdagang dengan Negara B karena Negara A unggul mutlak pada kedua komoditas",
      "Negara B berspesialisasi pada kedua komoditas karena biaya absolutnya lebih rendah",
      "Tidak mungkin terjadi perdagangan saling menguntungkan karena rasio biaya peluang identik"
    ],
    "correctIndex": 0,
    "formulaHint": "Hitung biaya peluang (DTDN): Negara A → 1 Tekstil = 20/80 = 0,25 Elektronik (1 Elektronik = 4 Tekstil). Negara B → 1 Tekstil = 15/30 = 0,50 Elektronik (1 Elektronik = 2 Tekstil).",
    "explanation": "Meski Negara A unggul mutlak di keduanya (80 > 30 dan 20 > 15), biaya peluang 1 Tekstil di Negara A (0,25 Elektronik) lebih murah dibanding di Negara B (0,50 Elektronik). Sebaliknya, biaya peluang 1 Elektronik di Negara B (2 Tekstil) lebih murah dibanding di Negara A (4 Tekstil). Maka Negara A berspesialisasi di Tekstil dan Negara B di Elektronik!",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Produktivitas Output per Hari Kerja — Kasus Teori David Ricardo",
        "headers": [
          "Negara",
          "Tekstil (Meter/Hari)",
          "Elektronik (Unit/Hari)",
          "DTDN (1 Elektronik)"
        ],
        "rows": [
          [
            "Negara A",
            "80 meter",
            "20 unit",
            "4 meter Tekstil"
          ],
          [
            "Negara B",
            "30 meter",
            "15 unit",
            "2 meter Tekstil"
          ]
        ],
        "align": [
          "left",
          "right",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip OSN-K Ekonomi",
    "source_detail": "Puspresnas Kemendikbudristek · Teori Keunggulan Komparatif & Dasar Tukar Dalam Negeri",
    "source_url": "https://pusatprestasinasional.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-06",
    "grade": 12,
    "chapter_code": "12.05",
    "subchapter_code": "12.05.02",
    "subchapter_title": "Neraca Pembayaran, Neraca Perdagangan, Kurs Valas & Kerja Sama Global",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "multi_select",
    "type": "kompleks",
    "stem": "Pilihlah TIGA (3) transaksi ekonomi internasional berikut yang dicatat pada sisi KREDIT (+) dalam Neraca Pembayaran Indonesia (Balance of Payments) karena menimbulkan arus masuk devisa!",
    "opts": [
      "Ekspor produk baja dan olahan nikel Indonesia ke Korea Selatan",
      "Pembayaran impor mesin industri berat dari Jerman oleh pabrik domestik",
      "Belanja wisatawan mancanegara (wisman) selama berlibur di Bali dan Labuan Bajo",
      "Remitansi (kiriman uang) pekerja migran Indonesia dari luar negeri kepada keluarga di tanah air",
      "Pembayaran dividen dan bunga utang luar negeri kepada investor asing di luar negeri"
    ],
    "correctIndices": [
      0,
      2,
      3
    ],
    "formulaHint": "Kaidah Neraca Pembayaran: Arus MASUK devisa / hak menerima pembayaran = KREDIT (+); Arus KELUAR devisa / kewajiban membayar = DEBIT (−).",
    "explanation": "Ekspor barang (1), penerimaan jasa pariwisata dari wisman (3), dan transfer berjalan remitansi masuk (4) semuanya mendatangkan aliran masuk devisa sehingga dicatat di sisi KREDIT (+). Impor mesin (2) dan pembayaran dividen ke luar negeri (5) merupakan sisi DEBIT (−).",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Edukasi Neraca Pembayaran Bank Indonesia",
    "source_detail": "Bank Indonesia · Struktur & Kaidah Pencatatan Neraca Pembayaran Indonesia (NPI)",
    "source_url": "https://www.bi.go.id/id/fungsi-utama/moneter/default.aspx"
  },
  {
    "id": "ia-k12-07",
    "grade": 12,
    "chapter_code": "12.02",
    "subchapter_code": "12.02.05",
    "subchapter_title": "Penilaian Persediaan Metode Periodik vs Perpetual (FIFO, LIFO, Average)",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "akuntansi",
    "stem": "Cermati kartu data persediaan barang dagang Toko \"Andalas\" (sistem periodik) pada tabel di atas! Selama bulan Juni terjual sebanyak 140 unit barang (sisa persediaan akhir 60 unit). Jika Toko Andalas menggunakan metode FIFO (First-In First-Out) periodik, berapakah nilai Persediaan Akhir dan Harga Pokok Penjualan (HPP)-nya?",
    "opts": [
      "Persediaan Akhir = Rp7.800.000 dan HPP = Rp15.000.000",
      "Persediaan Akhir = Rp6.000.000 dan HPP = Rp16.800.000",
      "Persediaan Akhir = Rp6.840.000 dan HPP = Rp15.960.000",
      "Persediaan Akhir = Rp7.200.000 dan HPP = Rp15.600.000",
      "Persediaan Akhir = Rp8.400.000 dan HPP = Rp14.400.000"
    ],
    "correctIndex": 0,
    "formulaHint": "FIFO = barang yang pertama masuk terjual lebih dulu → Sisa Persediaan Akhir (60 unit) berasal dari pembelian PALING AKHIR!",
    "explanation": "1) Total Barang Tersedia Dijual = 60 + 80 + 60 = 200 unit dengan nilai total Rp6.000.000 + Rp9.000.000 + Rp7.800.000 = Rp22.800.000.\n2) Pada metode FIFO, 140 unit yang terjual berasal dari stok terawal (60 unit awal + 80 unit Pembelian I), sehingga 60 unit Persediaan Akhir seluruhnya berasal dari Pembelian II (20 Jun): 60 × Rp130.000 = Rp7.800.000.\n3) Harga Pokok Penjualan (HPP) = Rp22.800.000 − Rp7.800.000 = Rp15.000.000.",
    "stimulus_media": [
      {
        "type": "table",
        "title": "Data Mutasi Persediaan Toko \"Andalas\" — Juni 2024 (Total Tersedia 200 Unit)",
        "headers": [
          "Tanggal",
          "Keterangan",
          "Unit",
          "Harga/Unit",
          "Total Nilai"
        ],
        "rows": [
          [
            "1 Jun",
            "Persediaan Awal",
            "60",
            "Rp100.000",
            "Rp6.000.000"
          ],
          [
            "10 Jun",
            "Pembelian I",
            "80",
            "Rp112.500",
            "Rp9.000.000"
          ],
          [
            "20 Jun",
            "Pembelian II",
            "60",
            "Rp130.000",
            "Rp7.800.000"
          ],
          [
            "Total",
            "Barang Tersedia Dijual",
            "200",
            "—",
            "Rp22.800.000"
          ]
        ],
        "align": [
          "center",
          "left",
          "right",
          "right",
          "right"
        ]
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip UTUL / UM UGM Ekonomi",
    "source_detail": "Portal Ujian Masuk UGM · Penilaian Persediaan Metode FIFO Periodik",
    "source_url": "https://um.ugm.ac.id"
  },
  {
    "id": "ia-k12-08",
    "grade": 12,
    "chapter_code": "12.01",
    "subchapter_code": "12.01.07",
    "subchapter_title": "Jurnal Penutup, Neraca Saldo Setelah Penutupan & Jurnal Pembalik Jasa",
    "difficulty": "menengah",
    "bloom_level": "C4",
    "question_type": "multi_select",
    "type": "kompleks",
    "stem": "Pada akhir periode akuntansi, perusahaan menyusun Jurnal Penutup (Closing Entries) agar saldo akun sementara kembali menjadi nol. Pilihlah TIGA (3) akun yang WAJIB DITUTUP pada Jurnal Penutup!",
    "opts": [
      "Pendapatan Jasa dan Pendapatan Sewa",
      "Beban Gaji, Beban Listrik, dan Beban Penyusutan",
      "Prive Pemilik (Pengambilan Pribadi)",
      "Kas dan Piutang Usaha",
      "Akumulasi Penyusutan Peralatan dan Utang Bank"
    ],
    "correctIndices": [
      0,
      1,
      2
    ],
    "formulaHint": "Akun yang ditutup adalah Akun Nominal/Sementara: Pendapatan, Beban, Ikhtisar Laba Rugi, dan Prive. Akun Riil (Neraca) tidak pernah ditutup.",
    "explanation": "Pendapatan (1), Beban (2), dan Prive (3) merupakan akun sementara yang harus dinolkan ke akun Modal melalui Jurnal Penutup. Kas/Piutang (4) dan Akumulasi Penyusutan/Utang Bank (5) adalah akun riil permanen yang saldonya dibawa ke periode berikutnya.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip UN Ekonomi SMA",
    "source_detail": "Pusmendik Kemendikbudristek · Penyusunan Jurnal Penutup Akuntansi Jasa",
    "source_url": "https://pusmendik.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-09",
    "grade": 12,
    "chapter_code": "UTBK.01",
    "subchapter_code": "UTBK.01.02",
    "subchapter_title": "Dampak Pajak Ad-Valorem/Spesifik, Subsidi & Deadweight Loss",
    "difficulty": "ekstrem",
    "bloom_level": "C6",
    "question_type": "cause_effect",
    "type": "sebab_akibat",
    "stem": "PERNYATAAN 1:\nApabila pemerintah mengenakan pajak penjualan spesifik per unit atas suatu komoditas yang permintaannya jauh lebih INELASTIS dibanding penawarannya (contoh: rokok atau BBM bersubsidi), sebagian besar beban pajak (tax incidence) akan ditanggung oleh KONSUMEN.\n\nSEBAB\n\nPERNYATAAN 2:\nKonsumen dengan permintaan inelastis memiliki sedikit substitusi sehingga tidak mudah mengurangi jumlah pembelian meskipun produsen mengalihkan sebagian besar pajak ke dalam kenaikan harga jual.",
    "opts": [
      "Pernyataan 1 benar, Pernyataan 2 benar, dan keduanya menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, Pernyataan 2 benar, tetapi TIDAK menunjukkan hubungan sebab-akibat",
      "Pernyataan 1 benar, tetapi Pernyataan 2 salah",
      "Pernyataan 1 salah, tetapi Pernyataan 2 benar",
      "Kedua pernyataan salah"
    ],
    "correctIndex": 0,
    "formulaHint": "Hukum Insidensi Pajak: Beban pajak lebih besar jatuh pada sisi pasar (konsumen atau produsen) yang kurvanya LEBIH INELASTIS.",
    "explanation": "Kedua pernyataan BENAR dan berhubungan sebab-akibat. Karena konsumen sangat kurang peka terhadap kenaikan harga (inelastis), produsen dapat meneruskan (forward shifting) mayoritas pajak kepada pembeli.",
    "stimulus_media": [],
    "source_type": "internet_archive",
    "source_name": "Arsip TKA Ekonomi & Seleksi Mandiri PTN",
    "source_detail": "Portal SNPMB Kemendikbudristek · Insidensi Pajak & Elastisitas Pasar",
    "source_url": "https://snpmb.bppp.kemdikbud.go.id"
  },
  {
    "id": "ia-k12-10",
    "grade": 12,
    "chapter_code": "UTBK.02",
    "subchapter_code": "UTBK.02.04",
    "subchapter_title": "Analisis Kurs Riil, Paritas Daya Beli & Neraca Pembayaran Sistem Kurs Mengambang",
    "difficulty": "ekstrem",
    "bloom_level": "C5",
    "question_type": "mcq",
    "type": "kasus",
    "stem": "Perhatikan grafik pergerakan nilai tukar USD/IDR dari Rp15.200 menjadi Rp16.400 per 1 USD (depresiasi Rupiah sebesar 7,89%) di atas! Dalam sistem nilai tukar mengambang, kombinasi dampak jangka pendek yang paling logis terhadap pelaku perdagangan internasional Indonesia adalah ....",
    "opts": [
      "Eksportir komoditas berbahan lokal diuntungkan (penerimaan dalam Rupiah meningkat), sedangkan importir bahan baku impor menanggung kenaikan biaya produksi",
      "Importir bahan baku luar negeri diuntungkan karena harga barang impor dalam Rupiah menjadi jauh lebih murah",
      "Harga barang ekspor Indonesia menjadi jauh lebih mahal bagi pembeli asing dalam satuan Dolar AS",
      "Beban pembayaran cicilan utang luar negeri berdenominasi Dolar AS menurun drastis dalam satuan Rupiah",
      "Tidak ada dampak apa pun terhadap eksportir maupun importir karena perdagangan menggunakan mata uang lokal"
    ],
    "correctIndex": 0,
    "formulaHint": "Depresiasi Rupiah (Rp15.200 → Rp16.400 per USD): 1 USD hasil ekspor menghasilkan Rupiah lebih banyak, tetapi membayar 1 USD impor butuh Rupiah lebih banyak.",
    "explanation": "Saat Rupiah terdepresiasi, barang ekspor Indonesia terasa lebih murah dalam Dolar AS sehingga daya saing ekspor naik dan eksportir memperoleh lebih banyak Rupiah per Dolar. Sebaliknya, biaya impor bahan baku dan beban utang valas dalam Rupiah meningkat.",
    "stimulus_media": [
      {
        "type": "chart",
        "chartKind": "line",
        "title": "Tren Kurs USD/IDR (Rupiah per 1 USD — Simulasi Pasar Valas)",
        "config": {
          "xLabel": "Bulan",
          "yLabel": "Kurs (Ribu Rp/USD)",
          "labels": [
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "Mei",
            "Jun"
          ],
          "series": [
            {
              "name": "Kurs USD/IDR",
              "color": "#F59E0B",
              "values": [
                15.2,
                15.4,
                15.65,
                15.9,
                16.15,
                16.4
              ]
            }
          ]
        }
      }
    ],
    "source_type": "internet_archive",
    "source_name": "Arsip OSN-P Ekonomi & Edukasi Kurs BI",
    "source_detail": "Bank Indonesia · Dampak Apresiasi dan Depresiasi Nilai Tukar Rupiah",
    "source_url": "https://www.bi.go.id/id/fungsi-utama/moneter/default.aspx"
  }
];

export default HOTS_INTERNET_QUESTIONS;
