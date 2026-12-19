// Dataset Sumber Tunggal OSN Ekonomi SMA (OSN-K, OSN-P, OSN-N) - Khusus Kelas 10 & 11
// 100% Soal Asli Terverifikasi dari Naskah Resmi Puspresnas/BPTI & Video YouTube Terverifikasi oEmbed
(function (root, factory) {
  const dataset = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = dataset;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.data = root.EK.data || {};
    root.EK.data.osnEkonomi = dataset;
    root.OSN_EKONOMI_DATA = dataset;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const OSN_EKONOMI_DATA = {
  "meta": {
    "moduleId": "osn-ekonomi",
    "title": "OSN Ekonomi SMA (OSN-K, OSN-P, OSN-N)",
    "subtitle": "Dataset Resmi Terverifikasi Khusus Kelas 10 dan 11 (Silabus Puspresnas/BPTI)",
    "version": "1.5.8-stage-a",
    "eligibleGrades": [
      10,
      11
    ],
    "totalQuestions": 75,
    "totalSyllabusModules": 6,
    "totalCaseStudies": 4,
    "totalVideos": 15,
    "countsByLevel": {
      "OSN-K": 30,
      "OSN-P": 25,
      "OSN-N": 20
    },
    "sourceArchives": [
      "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf",
      "docs/osn-sources/OSN-K_2024_FolderOSN.pdf",
      "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf",
      "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf",
      "docs/osn-sources/OSN-P_2023_FolderOSN.pdf",
      "docs/osn-sources/OSN-N_Ekonomi_2025_SemiFinal_Defantri.pdf",
      "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf",
      "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf"
    ]
  },
  "eligibleGrades": [
    10,
    11
  ],
  "syllabusModules": [
    {
      "id": "osn-mod-1",
      "order": 1,
      "title": "Mikroekonomi Menengah & Struktur Pasar",
      "subtitle": "Perilaku Konsumen, Produksi, Biaya, Elastisitas, Struktur Pasar, Teori Permainan & Kegagalan Pasar",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Fondasi utama olimpiade ekonomi SMA Puspresnas yang mencakup pengambilan keputusan rasional di batas marginal, keseimbangan pasar beserta pajak dan deadweight loss, struktur pasar dari persaingan sempurna hingga monopoli alamiah, oligopoli Cournot, monopsoni, teori permainan (Nash equilibrium), serta koreksi eksternalitas melalui pajak Pigouvian dan Teorema Coase.",
      "sections": [
        {
          "h": "Perilaku Konsumen & Pilihan Optimal",
          "p": "Konsumen memaksimalkan kepuasan pada garis anggaran saat rasio utilitas marginal terhadap harga sama di seluruh barang (MUx/Px = MUy/Py), atau secara ordinal ketika Marginal Rate of Substitution (MRS) sama dengan rasio harga (Px/Py). Kenaikan upah memunculkan efek substitusi (mengurangi waktu luang) dan efek pendapatan (menambah waktu luang)."
        },
        {
          "h": "Fungsi Produksi, Biaya & Minimisasi Biaya",
          "p": "Produsen meminimalkan biaya produksi pada titik singgung isoquant dan isocost (MPL/w = MPK/r). Dalam jangka pendek, kurva MC selalu memotong kurva ATC dan AVC di titik minimumnya: ketika MC > ATC, ATC sedang meningkat; ketika MC < ATC, ATC sedang menurun. Skala ekonomi (economies of scale) terjadi saat kurva LRAC menurun seiring ekspansi output."
        },
        {
          "h": "Keseimbangan Pasar, Elastisitas & Insiden Pajak",
          "p": "Pergeseran simultan permintaan dan penawaran membuat satu variabel pasti arahnya dan variabel lain ambigu. Beban pajak spesifik lebih banyak ditanggung pihak yang kurvanya lebih inelastis, sekaligus menciptakan beban baku (deadweight loss = 1/2 x t x delta Q). Price floor di atas keseimbangan memicu surplus, sedangkan price ceiling di bawah keseimbangan memicu kelangkaan."
        },
        {
          "h": "Struktur Pasar, Oligopoli Cournot & Teori Permainan",
          "p": "Semua perusahaan pemaksimal laba memilih output saat MR = MC. Pada persaingan sempurna P = MR = MC; pada monopoli dan monopolistik P > MR = MC; pada duopoli Cournot simetris (P = a - bQ, MC = c), tiap perusahaan memproduksi q* = (a - c) / (3b). Di pasar tenaga kerja monopsoni, perusahaan menyamakan Marginal Cost of Labor (MCL) dengan Value of Marginal Product of Labor (VMPL). Dalam teori permainan, keseimbangan Nash tercapai saat tidak ada pemain yang untung jika menyimpang sepihak."
        },
        {
          "h": "Kegagalan Pasar, Eksternalitas & Kesejahteraan",
          "p": "Teorema Kesejahteraan Pertama menyatakan keseimbangan pasar kompetitif tanpa eksternalitas bersifat Pareto efisien. Saat terdapat eksternalitas negatif (MSC > MPC), pajak Pigouvian sebesar biaya marginal eksternal mengembalikan output ke titik optimal sosial. Jika biaya transaksi rendah dan hak kepemilikan jelas, Teorema Coase menunjukkan negosiasi swasta dapat mencapai hasil efisien."
        }
      ],
      "coreFormulas": [
        {
          "name": "Keseimbangan Konsumen",
          "f": "MUx / Px = MUy / Py  atau  MRSxy = Px / Py",
          "note": "Gunakan rasio utilitas marginal per rupiah untuk menentukan apakah perlu menambah barang X atau Y."
        },
        {
          "name": "Minimisasi Biaya Produsen",
          "f": "MPL / w = MPK / r",
          "note": "Kondisi optimal kombinasi input tenaga kerja (L) dan modal (K)."
        },
        {
          "name": "Elastisitas Titik & Busur",
          "f": "Ed = (dQ / dP) x (P / Q)",
          "note": "Untuk pajak spesifik t, insiden jatuh lebih berat pada sisi yang lebih inelastis."
        },
        {
          "name": "Surplus Konsumen & DWL Pajak",
          "f": "CS = 1/2 x (P_max - Pe) x Qe  |  DWL = 1/2 x t x (Q0 - Q1)",
          "note": "Berlaku pada kurva permintaan dan penawaran linear."
        },
        {
          "name": "Duopoli Cournot Simetris",
          "f": "q1* = q2* = (a - c) / (3b)  untuk P = a - b(q1 + q2), MC = c",
          "note": "Total output Cournot berada di antara output monopoli dan persaingan sempurna."
        },
        {
          "name": "Keseimbangan Monopsoni",
          "f": "MCL = d(W x L) / dL = VMPL",
          "note": "Karena kurva penawaran tenaga kerja menanjak, MCL selalu berada di atas tingkat upah W."
        }
      ],
      "commonTraps": [
        "Tertukar antara pergerakan sepanjang kurva (akibat harga barang itu sendiri) dan pergeseran kurva (akibat faktor non-harga).",
        "Menganggap harga jual monopoli sama dengan nilai MR = MC; lupa mensubstitusikan Q* kembali ke kurva permintaan P(Q).",
        "Menghitung biaya ekonomi hanya dari biaya eksplisit tanpa memasukkan opportunity cost (biaya implisit).",
        "Mengira regulasi P = MC pada monopoli alamiah membuat perusahaan untung, padahal saat ATC menurun berlaku MC < ATC sehingga perusahaan butuh subsidi."
      ],
      "workedExamples": [
        {
          "questionId": "osn-k-2024-03",
          "title": "Keseimbangan Pasar Setelah Pajak Spesifik (OSN-K 2024 No. 3)",
          "summary": "Qd = 50.000 - 3P dan Qs = -20.000 + 5P dengan pajak Rp500/unit. Ubah Qs' = -20.000 + 5(P - 500) = -22.500 + 5P, lalu samakan Qd = Qs' sehingga 8P = 72.500 dan P* = 9.062,5."
        },
        {
          "questionId": "osn-p-2025-26",
          "title": "Penetapan Harga Laba Maksimum Monopolis (OSN-P 2025 No. 26)",
          "summary": "Dengan P = 100 - Q, MR = 100 - 2Q, dan MC = $20: samakan 100 - 2Q = 20 -> Q* = 40, lalu masukkan ke fungsi permintaan P* = 100 - 40 = $60."
        },
        {
          "questionId": "osn-n-2025-06",
          "title": "Output Keseimbangan Duopoli Cournot (OSN-N Final 2025 No. 6)",
          "summary": "Dengan P = 100 - (q1 + q2) dan MC = 20, fungsi reaksi q1 = (80 - q2)/2 menghasilkan keseimbangan simetris q1* = q2* = 80 / 3 = 26,7 unit."
        }
      ],
      "caseStudies": [
        {
          "id": "osn-case-n2025-sf02",
          "title": "Studi Kasus Esai OSN-N 2025 Semifinal #2: Analisis 4 Struktur Pasar di Negara Ekonomia",
          "level": "OSN-N",
          "year": 2025,
          "sourceName": "Naskah Resmi OSN-N Semifinal Ekonomi 2025 - Puspresnas",
          "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_SemiFinal_Defantri.pdf | https://drive.google.com/file/d/1aM18b0_nP4JonO7k4DBl9V1iVR7Wtc8l/view",
          "keySource": "computed_verified",
          "prompt": "Negara Ekonomia memiliki empat perusahaan pada struktur pasar berbeda: (A) PT Agrikultur Jaya di pasar persaingan sempurna dengan harga pasar gandum P = Rp10.000/kg dan TC = 200.000 + 4.000Q + 20Q^2; (B) PT Kopi Nikmat di pasar persaingan monopolistik dengan P = 100.000 - 1.000Q dan TC = 50.000 + 10.000Q + 500Q^2; (C) PT Semen Kuat di pasar oligopoli dengan P = 500.000 - 500Q dan TC = 1.000.000 + 50.000Q + 250Q^2; (D) PT Listrik Negara sebagai monopoli alami dengan P = 1.000.000 - 100Q dan TC = 10.000.000 + 5.000Q + 25Q^2. Untuk masing-masing perusahaan, tentukan fungsi MR dan MC, kuantitas optimal Q*, harga jual P*, serta total keuntungan (pi).",
          "solutionSteps": [
            "A. PT Agrikultur Jaya (Persaingan Sempurna): MR = P = Rp10.000; MC = 4.000 + 40Q. Syarat MR = MC -> 10.000 = 4.000 + 40Q -> Q* = 150 kg; P* = Rp10.000. TR = Rp1.500.000; TC = 200.000 + 600.000 + 450.000 = Rp1.250.000; Laba = Rp250.000.",
            "B. PT Kopi Nikmat (Monopolistik): MR = 100.000 - 2.000Q; MC = 10.000 + 1.000Q. Syarat MR = MC -> 3.000Q = 90.000 -> Q* = 30 unit; P* = 100.000 - 30.000 = Rp70.000. TR = Rp2.100.000; TC = 50.000 + 300.000 + 450.000 = Rp800.000; Laba = Rp1.300.000.",
            "C. PT Semen Kuat (Oligopoli): MR = 500.000 - 1.000Q; MC = 50.000 + 500Q. Syarat MR = MC -> 1.500Q = 450.000 -> Q* = 300 unit; P* = 500.000 - 150.000 = Rp350.000. TR = Rp105.000.000; TC = 1.000.000 + 15.000.000 + 22.500.000 = Rp38.500.000; Laba = Rp66.500.000.",
            "D. PT Listrik Negara (Monopoli Alami): MR = 1.000.000 - 200Q; MC = 5.000 + 50Q. Syarat MR = MC -> 250Q = 995.000 -> Q* = 3.980 unit; P* = 1.000.000 - 398.000 = Rp602.000. TR = Rp2.395.960.000; TC = 10.000.000 + 19.900.000 + 396.010.000 = Rp425.910.000; Laba terverifikasi = Rp1.970.050.000 (catatan: rubrik naskah mencetak Rp1.971.050.000 karena selisih hitung Rp1 juta pada biaya tetap)."
          ]
        },
        {
          "id": "osn-case-n2024-e01",
          "title": "Studi Kasus Esai OSN-N 2024 #1: Duopoli Pizza IKN (Kolusi vs Deviasi)",
          "level": "OSN-N",
          "year": 2024,
          "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
          "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
          "keySource": "computed_verified",
          "prompt": "Ahmad dan Dhani membuka kedai pizza homogen di IKN dengan permintaan pasar P = $20 - 0,02Q (Q = q_A + q_D) dan biaya AC = MC = $4 per pizza. (a) Jika keduanya sepakat berkolusi dan membagi produksi sama rata X per minggu untuk memaksimalkan laba gabungan, berapakah X? (b) Apakah kesepakatan tersebut stabil? Jika Dhani percaya Ahmad tetap memproduksi X, berapa output terbaik Dhani? (c) Berapa pembayaran mingguan maksimum yang bersedia diberikan Ahmad agar Dhani keluar dari pasar, dan akankah Dhani menerimanya?",
          "solutionSteps": [
            "(a) Kolusi memaksimalkan laba monopoli bersama: TR = 20Q - 0,02Q^2 -> MR = 20 - 0,04Q = MC = 4 -> 0,04Q = 16 -> Q_total = 400 pizza/minggu. Dibagi rata: X = 200 pizza masing-masing, P = $12, dan laba masing-masing = ($12 - $4) x 200 = $1.600/minggu (total $3.200).",
            "(b) Kesepakatan TIDAK stabil. Jika q_A = 200 tetap, kurva permintaan residual Dhani adalah P = 20 - 0,02(200 + q_D) = 16 - 0,02q_D, sehingga MR_D = 16 - 0,04q_D = 4 -> q_D* = 300 pizza. Total Q = 500, harga turun ke P = $10, laba Dhani naik menjadi ($10 - $4) x 300 = $1.800 (> $1.600), sedangkan laba Ahmad turun ke $1.200.",
            "(c) Jika Dhani keluar, Ahmad menjadi monopolis penuh dengan laba $3.200/minggu. Dibandingkan kondisi saat Dhani menyimpang (laba Ahmad $1.200), batas maksimum kesediaan bayar Ahmad adalah $3.200 - $1.200 = $2.000/minggu. Karena $2.000 > $1.800 (laba deviasi Dhani), terdapat ruang kesepakatan buyout antara $1.800 dan $2.000 yang menguntungkan kedua pihak (demikian pula terhadap keseimbangan Cournot q* = 266,67 dengan laba $1.422,22, batas bayar $1.777,78 tetap melebihi $1.422,22)."
          ]
        }
      ]
    },
    {
      "id": "osn-mod-2",
      "order": 2,
      "title": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "subtitle": "Pendapatan Nasional, Deflator PDB, Ketimpangan Gini, Multiplier, AD-AS, Bank Sentral & Makroprudensial",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Penguasaan indikator agregat makroekonomi (PDB nominal vs riil, turunan PNB hingga DI, distribusi pendapatan dan koefisien Gini, TPAK dan pengangguran), analisis permintaan dan penawaran agregat (AD-AS), efek pengganda (multiplier) termasuk rumah tangga terkendala kredit, serta instrumen kebijakan moneter, fiskal, makroprudensial, dan liquidity trap.",
      "sections": [
        {
          "h": "Akuntansi Pendapatan Nasional & Deflator PDB",
          "p": "PDB pendekatan pengeluaran adalah Y = C + I + G + (X - M). Dari PDB diperoleh PNB = PDB + Pendapatan Faktor Neto Luar Negeri, NNP = PNB - Penyusutan, dan Pendapatan Nasional (NI/NNI) = NNP - Pajak Tidak Langsung + Subsidi. PDB Riil menghilangkan efek inflasi dengan membagi PDB Nominal dengan Deflator PDB (skala 100)."
        },
        {
          "h": "Distribusi Pendapatan, Kurva Lorenz & Koefisien Gini",
          "p": "Koefisien Gini bernilai 0 (pemerataan sempurna) hingga 1 (ketimpangan sempurna). Untuk data berkelompok per kuintil atau desil, koefisien Gini dapat dihitung presisi melalui pendekatan luas trapesium: G = 1 - Sum[f_income x (f_pop + 2 x f_richer)]. Kebijakan transfer tunai bersyarat dan pajak penghasilan progresif menggeser Kurva Lorenz mendekati garis diagonal."
        },
        {
          "h": "Konsumsi, Tabungan & Angka Pengganda (Multiplier)",
          "p": "Fungsi konsumsi linear C = a + bYd (dengan Yd = Y - Tx) berpasangan dengan fungsi tabungan S = -a + (1 - b)Yd. Pada ekonomi tertutup tanpa pajak, angka pengganda investasi k = 1 / (1 - MPC). Dalam pendekatan CORE Econ yang sering muncul di OSN-N, rumah tangga credit-constrained memiliki MPC = 1 sedangkan yang tidak terkendala meratakan konsumsi, sehingga MPC agregat bergantung pada pangsa rumah tangga terkendala kredit."
        },
        {
          "h": "Guncangan AD-AS, Kebijakan Moneter, Makroprudensial & Liquidity Trap",
          "p": "Guncangan teknologi positif menggeser AS ke kanan (output naik, inflasi turun), sedangkan guncangan AD positif menaikkan output sekaligus inflasi. Bank Indonesia menggunakan BI Rate, OPT (jual/beli SBN), dan GWM untuk mengendalikan likuiditas, serta kebijakan makroprudensial untuk mencegah risiko sistemik (too-big-to-fail dan interconnectedness). Pada kondisi liquidity trap (suku bunga mendekati 0%), kebijakan moneter konvensional kehilangan efektivitas sehingga stimulus fiskal dan quantitative easing menjadi tumpuan."
        }
      ],
      "coreFormulas": [
        {
          "name": "PDB Pendekatan Pengeluaran",
          "f": "PDB = C + I + G + (X - M)",
          "note": "Ekspor neto (X - M) bernilai negatif jika terjadi defisit neraca perdagangan."
        },
        {
          "name": "PDB Riil & Deflator",
          "f": "PDB Riil = (PDB Nominal / Deflator PDB) x 100",
          "note": "Jika daya beli uang turun 50%, indeks harga naik dua kali lipat sehingga PDB Riil = 0,5 x PDB Nominal."
        },
        {
          "name": "Turunan Pendapatan Nasional",
          "f": "GNP = NI + Pajak Tidak Langsung - Subsidi + Penyusutan",
          "note": "Pajak langsung tidak masuk perhitungan GNP maupun NNI, melainkan dipakai pada DI = PI - Pajak Langsung."
        },
        {
          "name": "Koefisien Gini Data Berkelompok",
          "f": "G = 1 - Sum[ f_inc x (f_pop + 2 x f_richer) ]",
          "note": "Semakin besar G, semakin tinggi ketimpangan pendapatan."
        },
        {
          "name": "Tingkat Partisipasi Angkatan Kerja",
          "f": "TPAK = [(Bekerja + Menganggur) / Penduduk Usia Kerja] x 100%",
          "note": "Angkatan kerja mencakup penduduk yang bekerja maupun yang aktif mencari kerja."
        },
        {
          "name": "Multiplier Pengeluaran",
          "f": "k = 1 / (1 - MPC)  |  delta Y = k x delta I",
          "note": "Semakin besar MPC atau pangsa rumah tangga terkendala kredit, semakin besar efek pengganda."
        }
      ],
      "commonTraps": [
        "Memasukkan pajak langsung saat mengonversi NI ke GNP; padahal hanya pajak tidak langsung dan penyusutan yang memisahkan NI dari GNP.",
        "Keliru memakai Y (bukan Yd = Y - Tx) saat memasukkan angka ke fungsi konsumsi C = a + bYd.",
        "Mengira menjual SBN oleh Bank Indonesia adalah kebijakan ekspansif, padahal menjual SBN menarik uang dari masyarakat (kontraktif).",
        "Menyamakan kebijakan mikroprudensial (OJK, fokus kesehatan bank individu) dengan makroprudensial (BI, fokus risiko sistemik agregat)."
      ],
      "workedExamples": [
        {
          "questionId": "osn-k-2025-26",
          "title": "Menghitung PDB Riil dari Deflator (OSN-K 2025 No. 26)",
          "summary": "PDB Nominal $1,2 triliun dengan Deflator 120 menghasilkan PDB Riil = ($1,2 triliun / 120) x 100 = $1,0 triliun."
        },
        {
          "questionId": "osn-p-2023-07",
          "title": "Tabungan Rumah Tangga dengan Pajak (OSN-P 2023 No. 7)",
          "summary": "Dengan C = 300 + 0,80Yd, Y = 4.000, Tx = 500: hitung dulu Yd = 3.500, maka C = 3.100 dan S = Yd - C = 400."
        },
        {
          "questionId": "osn-n-2024-39",
          "title": "Efek Pengganda Rumah Tangga Terkendala Kredit (OSN-N 2024 No. 39)",
          "summary": "Jika 20% rumah tangga credit-constrained (MPC agregat = 0,2), multiplier k = 1 / (1 - 0,2) = 1,25 sehingga kenaikan investasi €2,5 miliar menaikkan AD sebesar €3,125 miliar."
        }
      ],
      "caseStudies": [
        {
          "id": "osn-case-n2025-sf01",
          "title": "Studi Kasus Esai OSN-N 2025 Semifinal #1: PDB, PNB, NI & Redistribusi Negara Harmoni Nusa",
          "level": "OSN-N",
          "year": 2025,
          "sourceName": "Naskah Resmi OSN-N Semifinal Ekonomi 2025 - Puspresnas",
          "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_SemiFinal_Defantri.pdf | https://drive.google.com/file/d/1aM18b0_nP4JonO7k4DBl9V1iVR7Wtc8l/view",
          "keySource": "official_key",
          "prompt": "Data ekonomi Negara Harmoni Nusa tahun 2023 (dalam Rp triliun): C = 7.500; I = 2.500; G = 2.000; X = 1.800; M = 1.300; Pendapatan Faktor Neto LN = -200; Pajak Tidak Langsung = 400; Subsidi = 150; Penyusutan = 600. Distribusi PNB 2023: 20% termiskin = 6%, menengah bawah = 11%, menengah = 16%, menengah atas = 24%, 20% terkaya = 43%. Pada Program Keadilan Ekonomi 2024, pemerintah memberi transfer tunai Rp100 triliun ke 20% termiskin yang didanai kenaikan pajak progresif Rp100 triliun pada 20% terkaya (nominal PNB diasumsikan tetap). Hitunglah: (A) PDB, (B) PNB, (C) Pendapatan Nasional (NI), dan (D) distribusi pendapatan absolut tiap kuintil sebelum dan sesudah kebijakan.",
          "solutionSteps": [
            "A. PDB (Pendekatan Pengeluaran) = C + I + G + (X - M) = 7.500 + 2.500 + 2.000 + (1.800 - 1.300) = Rp12.500 triliun.",
            "B. PNB (GNP) = PDB + Pendapatan Faktor Neto LN = 12.500 + (-200) = Rp12.300 triliun.",
            "C. NNP = PNB - Penyusutan = 12.300 - 600 = Rp11.700 triliun; Pendapatan Nasional (NI) = NNP - Pajak Tidak Langsung + Subsidi = 11.700 - 400 + 150 = Rp11.450 triliun.",
            "D. Distribusi Absolut SEBELUM kebijakan (basis PNB Rp12.300 T): 20% termiskin = 6% x 12.300 = Rp738 T; menengah bawah = 11% = Rp1.353 T; menengah = 16% = Rp1.968 T; menengah atas = 24% = Rp2.952 T; 20% terkaya = 43% = Rp5.289 T.",
            "E. Distribusi Absolut SESUDAH kebijakan: 20% termiskin naik menjadi Rp738 T + Rp100 T = Rp838 T (6,81%); tiga kuintil tengah tetap (Rp1.353 T, Rp1.968 T, Rp2.952 T); 20% terkaya turun menjadi Rp5.289 T - Rp100 T = Rp5.189 T (42,19%). Total tetap Rp12.300 T dengan ketimpangan berkurang."
          ]
        }
      ]
    },
    {
      "id": "osn-mod-3",
      "order": 3,
      "title": "Ekonomi Internasional, Perdagangan & Kurs Valas",
      "subtitle": "Keunggulan Komparatif Ricardo, Proteksi Tarif-Kuota, Neraca Pembayaran, Devisa & Mekanisme Nilai Tukar",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Analisis manfaat perdagangan internasional berbasis biaya peluang (David Ricardo), instrumen kebijakan perdagangan (tarif, kuota, subsidi ekspor, anti-dumping, FTA), komponen sumber devisa pada neraca pembayaran, serta dinamika kurs valuta asing dalam rezim mengambang akibat arus modal (capital flow) dan guncangan harga komoditas global.",
      "sections": [
        {
          "h": "Keunggulan Absolut vs Keunggulan Komparatif",
          "p": "Keunggulan absolut (Adam Smith) melihat siapa yang menghasilkan output lebih banyak dengan sumber daya sama (atau butuh jam kerja paling sedikit). Keunggulan komparatif (David Ricardo) melihat siapa yang memiliki biaya peluang (opportunity cost) terkecil; meski satu negara unggul absolut di semua barang, perdagangan tetap menguntungkan kedua negara selama rasio biaya peluangnya berbeda."
        },
        {
          "h": "Kebijakan Proteksi vs Integrasi Perdagangan",
          "p": "Hambatan perdagangan terdiri dari hambatan tarif (bea masuk, bea anti-dumping) dan hambatan non-tarif (kuota impor, subsidi domestik, standar teknis/sanitasi ketat). Sebaliknya, Free Trade Area (FTA) menghapus tarif antarnegara anggota untuk memperluas volume perdagangan."
        },
        {
          "h": "Sumber Devisa & Mekanisme Kurs Valuta Asing",
          "p": "Sumber devisa berasal dari transaksi yang mendatangkan valas (ekspor, pariwisata masuk, remitansi pekerja migran, hibah/bantuan luar negeri, capital inflow). Pada rezim floating exchange rate, lonjakan impor menaikkan permintaan valas sehingga mata uang domestik terdepresiasi, sedangkan capital inflow besar menaikkan permintaan mata uang domestik sehingga menguat (apresiasi)."
        }
      ],
      "coreFormulas": [
        {
          "name": "Biaya Peluang Barang X",
          "f": "OC_X = Output Maksimum Y / Output Maksimum X  (atau Jam Kerja X / Jam Kerja Y)",
          "note": "Negara dengan OC_X lebih kecil memiliki keunggulan komparatif pada barang X."
        },
        {
          "name": "Batas Dasar Tukar (Terms of Trade)",
          "f": "OC_X(Negara A) < Harga Tukar 1 X < OC_X(Negara B)",
          "note": "Perdagangan menguntungkan kedua pihak jika harga tukar berada di antara biaya peluang kedua negara."
        },
        {
          "name": "Arah Kurs Mengambang",
          "f": "Capital Inflow / Ekspor naik -> Apresiasi | Capital Outflow / Impor naik -> Depresiasi",
          "note": "Kenaikan suku bunga domestik relatif terhadap luar negeri menarik capital inflow dan menahan depresiasi."
        }
      ],
      "commonTraps": [
        "Menghitung keunggulan komparatif dari angka produksi mentah tanpa mengubahnya dulu menjadi rasio biaya peluang.",
        "Tertukar antara sumber devisa (uang asing masuk: remitansi TKI, turis asing) dan penggunaan devisa (membayar tenaga ahli asing, memberi pinjaman ke luar negeri).",
        "Mengira kenaikan harga minyak dunia menguatkan mata uang negara pengimpor minyak; faktanya tagihan impor naik sehingga permintaan valas melonjak dan mata uang lokal melemah."
      ],
      "workedExamples": [
        {
          "questionId": "osn-k-2025-14",
          "title": "Dampak Defisit Impor Energi terhadap Nilai Tukar (OSN-K 2025 No. 14)",
          "summary": "Saat harga minyak melonjak, negara pengimpor energi harus membeli lebih banyak valas untuk membayar impor, sehingga nilai tukar mata uang domestiknya melemah."
        },
        {
          "questionId": "osn-k-2024-15",
          "title": "Landasan Teori Keunggulan Komparatif (OSN-K 2024 No. 15)",
          "summary": "Negara tanpa keunggulan absolut tetap untung berdagang karena perbedaan opportunity cost dalam teori Comparative Advantage David Ricardo."
        },
        {
          "questionId": "osn-n-2024-32",
          "title": "Matriks Kapasitas Produksi Alex & Jose (OSN-N 2024 No. 32)",
          "summary": "Jose memproduksi lebih banyak melon (15.000 vs 10.000) dan jeruk (30.000 vs 15.000) sehingga unggul absolut di keduanya, namun OC 1 melon Alex (1,5 jeruk) lebih rendah dari Jose (2 jeruk) sehingga Alex unggul komparatif di melon."
        }
      ],
      "caseStudies": []
    },
    {
      "id": "osn-mod-4",
      "order": 4,
      "title": "Akuntansi Keuangan & Analisis Laporan Keuangan",
      "subtitle": "Laporan Posisi Keuangan, Persediaan Periodik FIFO, Laba Akuntansi vs Ekonomi & Rasio Profitabilitas ROA",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Penguasaan akuntansi yang diujikan di OSN Ekonomi untuk siswa kelas 10 dan 11 (meski akuntansi baru diajarkan di kelas 12 reguler): klasifikasi akun riil vs nominal, perhitungan persediaan akhir dan HPP metode FIFO sistem periodik, pembedaan laba akuntansi terhadap laba ekonomi, serta evaluasi rasio profitabilitas perusahaan seperti Return on Assets (ROA).",
      "sections": [
        {
          "h": "Klasifikasi Laporan Posisi Keuangan (Neraca) vs Laba Rugi",
          "p": "Laporan Posisi Keuangan (Balance Sheet) hanya memuat akun riil per tanggal tertentu: Aset (kas, piutang, persediaan, peralatan, paten), Liabilitas (utang usaha, utang bank), dan Ekuitas. Akun nominal (pendapatan dan beban/biaya) dilaporkan di Laporan Laba Rugi lalu ditutup ke modal/laba ditahan pada akhir periode."
        },
        {
          "h": "Penilaian Persediaan Sistem Periodik (FIFO vs Rata-rata)",
          "p": "Pada metode FIFO (First-In, First-Out) sistem periodik, barang yang masuk pertama dianggap terjual lebih dahulu, sehingga nilai persediaan akhir dihitung dari lapisan pembelian paling akhir. Total Barang Tersedia untuk Dijual (BTUD) dikurangi Persediaan Akhir menghasilkan Harga Pokok Penjualan (HPP)."
        },
        {
          "h": "Laba Akuntansi, Laba Ekonomi & Rasio Profitabilitas (ROA)",
          "p": "Laba akuntansi mengurangkan seluruh biaya eksplisit (termasuk biaya tetap, biaya variabel, dan beban bunga pinjaman) dari total pendapatan. Laba ekonomi mengurangkan lagi biaya implisit (biaya peluang pemilik). Return on Assets (ROA) mengukur efisiensi pemanfaatan aset untuk mencetak laba bersih: ROA = (Laba Bersih / Total Aset) x 100%."
        }
      ],
      "coreFormulas": [
        {
          "name": "Persamaan Dasar Akuntansi",
          "f": "Aset = Liabilitas + Ekuitas",
          "note": "Pendapatan dan beban memengaruhi ekuitas melalui laba bersih, tetapi tidak tampil langsung sebagai baris neraca."
        },
        {
          "name": "Persediaan Akhir & HPP (Periodik)",
          "f": "BTUD = Persediaan Awal + Pembelian Bersih  |  HPP = BTUD - Persediaan Akhir",
          "note": "Pada FIFO, unit persediaan akhir diambil dari harga pembelian paling mutakhir."
        },
        {
          "name": "Laba Akuntansi vs Laba Ekonomi",
          "f": "Laba Akuntansi = TR - Biaya Eksplisit  |  Laba Ekonomi = Laba Akuntansi - Biaya Implisit",
          "note": "Beban bunga bank adalah biaya eksplisit; potensi gaji yang dikorbankan pemilik adalah biaya implisit."
        },
        {
          "name": "Return on Assets (ROA)",
          "f": "ROA = (Laba Bersih / Total Aset) x 100%",
          "note": "Jumlahkan seluruh biaya variabel dan tetap (manufaktur maupun pemasaran) untuk menghitung laba bersih."
        }
      ],
      "commonTraps": [
        "Lupa memasukkan beban bunga pinjaman (misal 5% x pokok pinjaman) saat menghitung total biaya eksplisit tahunan usaha.",
        "Mengambil lapisan pembelian paling awal (alih-alih paling akhir) saat menghitung persediaan akhir metode FIFO.",
        "Mengira paten (aset tak berwujud) bukan bagian dari neraca, sementara beban (expense) dimasukkan ke neraca.",
        "Keliru memakai pendapatan kotor (revenue) sebagai pembilang ROA alih-alih laba bersih (net income)."
      ],
      "workedExamples": [
        {
          "questionId": "osn-k-2025-42",
          "title": "Identifikasi Akun Laporan Posisi Keuangan (OSN-K 2025 No. 42)",
          "summary": "Piutang, utang, persediaan, dan paten termasuk akun riil di neraca; biaya (expense) adalah akun nominal Laporan Laba Rugi."
        },
        {
          "questionId": "osn-p-2023-43",
          "title": "Persediaan Akhir FIFO Periodik PT TRADINGQU (OSN-P 2023 No. 43)",
          "summary": "Dari 100 unit tersedia dan 40 terjual, sisa 60 unit dinilai dari lapisan terbaru: 20 @Rp4.750 (Rp95.000) + 40 @Rp4.400 (Rp176.000) = Rp271.000."
        },
        {
          "questionId": "osn-p-2023-45",
          "title": "Menghitung Return on Assets CV KOKOH (OSN-P 2023 No. 45)",
          "summary": "Pendapatan Rp130 juta dikurangi total biaya Rp90 juta (30+10+35+15) menghasilkan laba bersih Rp40 juta; dibagi total aset Rp100 juta diperoleh ROA = 40%."
        }
      ],
      "caseStudies": []
    },
    {
      "id": "osn-mod-5",
      "order": 5,
      "title": "Literasi Keuangan, Pasar Modal, OJK & Risiko",
      "subtitle": "Peran OJK vs BI, Nilai Waktu Uang, Rule of 72, Valuasi Obligasi, Portofolio Terdiversifikasi & Perencanaan Keuangan",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Sejak OSN 2024 dan 2025, porsi Literasi Keuangan dan Pasar Modal sangat besar (bahkan menjadi sesi khusus di OSN-N Final). Modul ini merangkum pemisahan tugas OJK vs Bank Indonesia, perhitungan bunga majemuk dan Rule of 72, total return saham, valuasi harga wajar obligasi kupon periodik, expected return portofolio terdiversifikasi, dan penyusunan rencana keuangan rumah tangga.",
      "sections": [
        {
          "h": "Otoritas Jasa Keuangan (OJK), Bank Indonesia & Pasar Modal",
          "p": "OJK mengatur dan mengawasi kesehatan individual lembaga jasa keuangan (perbankan mikroprudensial, pasar modal, asuransi, dana pensiun, pembiayaan, dan fintech P2P lending). Saham memberi hak kepemilikan, dividen, dan potensi capital gain; obligasi memberi status kreditor dengan kupon tetap serta prioritas klaim lebih tinggi saat likuidasi."
        },
        {
          "h": "Nilai Waktu Uang (Time Value of Money) & Valuasi Obligasi",
          "p": "Bunga majemuk membuat modal maupun utang tumbuh eksponensial: FV = PV x (1 + r)^n, dengan pendekatan cepat penggandaan melalui Rule of 72 (t = 72 / r%). Harga obligasi bergerak berlawanan arah dengan imbal hasil pasar (YTM): jika kupon lebih kecil dari YTM yang disyaratkan, obligasi dijual pada harga diskon (di bawah nilai par)."
        },
        {
          "h": "Diversifikasi Portofolio & Perencanaan Keuangan",
          "p": "Return ekspektasi portofolio adalah rata-rata tertimbang return tiap aset: E(Rp) = Sum(wi x E(Ri)), sementara diversifikasi lintas aset menekan risiko tidak sistematis. Urutan prioritas keuangan sehat dimulai dari kewajiban pokok/cicilan, dana darurat (minimal 6 bulan pengeluaran), proteksi asuransi jiwa/kesehatan, lalu investasi jangka menengah dan panjang sesuai profil risiko."
        }
      ],
      "coreFormulas": [
        {
          "name": "Bunga Majemuk (Compound Interest)",
          "f": "FV = PV x (1 + r)^n  |  Profit = FV - PV",
          "note": "Perhatikan apakah soal menanyakan nilai akhir (FV) atau hanya keuntungannya saja (FV - PV)."
        },
        {
          "name": "Rule of 72",
          "f": "Waktu Lipat Ganda (tahun) = 72 / r(%)",
          "note": "Contoh: pada return 7%/tahun, dana berlipat dua setiap sekitar 10,3 tahun."
        },
        {
          "name": "Valuasi Obligasi Kupon Periodik",
          "f": "PV = C x [1 - (1 + r)^(-N)] / r  +  Par / (1 + r)^N",
          "note": "Untuk kupon kuartalan, bagi tarif kupon dan YTM tahunan dengan 4, lalu kalikan tenor tahun dengan 4."
        },
        {
          "name": "Expected Return Portofolio",
          "f": "E(Rp) = w1 x E(R1) + w2 x E(R2) + ... + wn x E(Rn)",
          "note": "Jumlah seluruh bobot portofolio (w1 + w2 + ... + wn) harus sama dengan 1 (100%)."
        },
        {
          "name": "Total Return Saham",
          "f": "Profit = Jumlah Saham x [(Harga Jual - Harga Beli) + Dividen per Lembar]",
          "note": "Jangan lupa menjumlahkan dividen dan capital gain."
        }
      ],
      "commonTraps": [
        "Menjawab nilai akhir (FV) padahal soal menanyakan profit bersih bunga majemuk (FV - Modal Awal), seperti pada OSN-P 2024 No. 42.",
        "Lupa membagi tingkat kupon dan YTM tahunan dengan frekuensi pembayaran kupon (2 untuk semesteran, 4 untuk kuartalan) saat menilai obligasi.",
        "Memilih membeli obligasi saat harga pasar lebih tinggi daripada harga wajar PV (padahal itu overvalued, seharusnya tidak dibeli).",
        "Mengabaikan horizon waktu dan profil risiko saat memilih jenis reksa dana (pasar uang, pendapatan tetap, campuran, saham)."
      ],
      "workedExamples": [
        {
          "questionId": "osn-p-2025-15",
          "title": "Estimasi Dana Pensiun dengan Rule of 72 (OSN-P 2025 No. 15)",
          "summary": "Pada return 7%/tahun, waktu lipat ganda = 72/7 = 10,29 tahun. Dalam 20 tahun, dana $50.000 berlipat sekitar 2 kali menjadi $50.000 x 4 = $200.000."
        },
        {
          "questionId": "osn-p-2025-37",
          "title": "Total Profit Investasi Saham dan Dividen (OSN-P 2025 No. 37)",
          "summary": "100 saham dibeli Rp6.500, dividen Rp250, dijual Rp7.200 -> 100 x [(7.200 - 6.500) + 250] = Rp95.000."
        },
        {
          "questionId": "osn-n-2025-fl03",
          "title": "Valuasi Obligasi Kupon Kuartalan (OSN-N Final Literasi 2025 No. 3)",
          "summary": "Kupon $20/kuartal, r = 3%/kuartal, N = 40 kuartal menghasilkan PV = $768,85. Karena dijual $850 (> $768,85), obligasi terlalu mahal sehingga tidak dibeli."
        }
      ],
      "caseStudies": [
        {
          "id": "osn-case-n2025-sf03",
          "title": "Studi Kasus Esai OSN-N 2025 Semifinal #3: Perencanaan Keuangan Keluarga Pak Toni & Ibu Lia",
          "level": "OSN-N",
          "year": 2025,
          "sourceName": "Naskah Resmi OSN-N Semifinal Ekonomi 2025 - Puspresnas",
          "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_SemiFinal_Defantri.pdf | https://drive.google.com/file/d/1aM18b0_nP4JonO7k4DBl9V1iVR7Wtc8l/view",
          "keySource": "official_key",
          "prompt": "Pak Toni (30 tahun, gaji Rp8 juta/bulan) dan Ibu Lia (30 tahun, gaji Rp6 juta/bulan) memiliki satu anak usia 2 tahun. Pengeluaran tetap bulanan: KPR Rp4 juta (sisa 20 tahun), utilitas Rp1 juta, transportasi Rp800 ribu, kebutuhan pokok Rp2,5 juta, pengasuh Rp1,2 juta. Pengeluaran variabel: hiburan Rp1,5 juta, pakaian Rp700 ribu. Tabungan awal Rp15 juta. Asumsi inflasi 4%/tahun, imbal hasil investasi jangka panjang 8%/tahun. Biaya masuk pendidikan saat ini: SD (usia 7) Rp30 juta, SMP (usia 13) Rp40 juta, SMA (usia 16) Rp50 juta, Kuliah (usia 19) Rp150 juta. Hitung: (1) rincian anggaran dan sisa kas bulanan, (2) target dana darurat 6 bulan dan waktu pencapaiannya, (3) estimasi uang pertanggungan asuransi jiwa Pak Toni (5-10x gaji tahunan), (4) biaya pendidikan terinflasi 4%/tahun, dan (5) estimasi pengeluaran bulanan saat pensiun usia 60 tahun (setelah KPR lunas).",
          "solutionSteps": [
            "1. Anggaran Bulanan: Total pendapatan = Rp14.000.000; Pengeluaran tetap = Rp9.500.000; Pengeluaran variabel = Rp2.200.000; Total pengeluaran = Rp11.700.000; Sisa kas bulanan = Rp14.000.000 - Rp11.700.000 = Rp2.300.000.",
            "2. Dana Darurat: Target 6 bulan = 6 x Rp11.700.000 = Rp70.200.000. Kekurangan dana = Rp70.200.000 - Rp15.000.000 = Rp55.200.000. Waktu pencapaian dengan sisa kas Rp2.300.000/bulan = 55.200.000 / 2.300.000 = tepat 24 bulan.",
            "3. Asuransi Jiwa Pak Toni: Gaji tahunan Pak Toni = 12 x Rp8.000.000 = Rp96.000.000. Uang pertanggungan minimal (5x) = Rp480.000.000; ideal (10x) = Rp960.000.000.",
            "4. Dana Pendidikan Terinflasi 4%/tahun: SD (5 tahun lagi) = 30 jt x (1,04)^5 = Rp36.499.587; SMP (11 tahun) = 40 jt x (1,04)^11 = Rp61.578.162; SMA (14 tahun) = 50 jt x (1,04)^14 = Rp86.583.822; Kuliah (17 tahun) = 150 jt x (1,04)^17 = Rp292.185.074. Total = Rp476.846.646 (rubrik resmi: Rp476.846.000).",
            "5. Pengeluaran Saat Pensiun (30 tahun lagi, KPR lunas): Pengeluaran dasar tanpa KPR = Rp11.700.000 - Rp4.000.000 = Rp7.700.000/bulan. Disesuaikan inflasi 4% selama 30 tahun: Rp7.700.000 x (1,04)^30 = Rp24.974.161/bulan (rubrik resmi: Rp24.974.180). Dengan imbal hasil 8%/tahun selama 20 tahun masa pensiun, dana lump sum yang dibutuhkan sekitar Rp2,94 miliar hingga Rp2,99 miliar (tergantung konvensi bunga efektif vs nominal bulanan)."
          ]
        }
      ]
    },
    {
      "id": "osn-mod-6",
      "order": 6,
      "title": "Strategi & Peta Jalan OSN-K, OSN-P, hingga OSN-N",
      "subtitle": "Khusus Kelas 10 & 11: Format Bilingual IEO/Puspresnas, Pembobotan Materi, Manajemen Waktu & Peta Latihan",
      "targetLevels": [
        "OSN-K",
        "OSN-P",
        "OSN-N"
      ],
      "eligibleGrades": [
        10,
        11
      ],
      "summary": "Panduan strategis menembus seleksi bertingkat Puspresnas dari tingkat Kabupaten/Kota (OSN-K), Provinsi (OSN-P), hingga Nasional (OSN-N) bagi siswa kelas 10 dan 11 SMA. Disusun berdasarkan pola aktual naskah resmi OSN Ekonomi 2023 hingga 2025.",
      "sections": [
        {
          "h": "Syarat Peserta & Arsitektur Seleksi Puspresnas",
          "p": "Sesuai ketentuan Puspresnas/BPTI, peserta OSN Ekonomi SMA adalah siswa aktif kelas 10 dan kelas 11 (siswa kelas 12 tidak lagi mengikuti siklus seleksi tahun berjalan). Seleksi berjenjang dimulai dari OSN-K (50 soal pilihan ganda berbasis CBT), dilanjutkan OSN-P (45 soal PG ditambah 2 hingga 5 soal esai kuantitatif), dan berpuncak pada OSN-N (babak Semifinal esai studi kasus mendalam serta babak Final Ekonomi dan Literasi Keuangan)."
        },
        {
          "h": "Penguasaan Terminologi Bilingual (Standar CORE Econ & IEO)",
          "p": "Analisis naskah resmi OSN-K, OSN-P, dan OSN-N 2023 sampai 2025 menunjukkan 50% hingga 80% soal ditulis dalam bahasa Inggris mengacu pada buku ajar Mankiw, Varian, Mishkin, dan CORE Econ. Siswa wajib terbiasa dengan istilah seperti deadweight loss, tax incidence, wage-setting curve, adverse selection, economic rent, dan compounding."
        },
        {
          "h": "Manajemen Waktu & Prioritas Pengerjaan Soal",
          "p": "Pada OSN-K (50 soal dalam 120 menit = rata-rata 2,4 menit/soal), selesaikan soal konseptual cepat terlebih dahulu dalam 45 menit pertama, lalu alokasikan waktu lebih panjang untuk soal hitungan keseimbangan pajak, elastisitas, dan literasi keuangan. Pada OSN-P dan OSN-N, tuliskan rumus dan langkah antara secara eksplisit pada soal esai agar tetap meraih skor parsial maksimal."
        },
        {
          "h": "Peta Latihan Bertahap 12 Minggu untuk Kelas 10 & 11",
          "p": "Minggu 1-4: kuasai Mikroekonomi Menengah dan Akuntansi Dasar (terutama bagi siswa kelas 10 dan 11 yang belum mendapat akuntansi reguler). Minggu 5-8: dalami Makroekonomi, Ekonomi Internasional, dan Literasi Keuangan (bunga majemuk, obligasi, portofolio). Minggu 9-12: simulasi waktu penuh menggunakan naskah asli OSN-K, OSN-P, dan studi kasus esai OSN-N."
        }
      ],
      "coreFormulas": [
        {
          "name": "Anggaran Waktu OSN-K",
          "f": "50 Soal PG / 120 Menit = 2,4 Menit per Soal",
          "note": "Jangan tertahan lebih dari 3 menit di satu soal hitungan pada putaran pertama."
        },
        {
          "name": "Struktur OSN-P",
          "f": "45 Soal PG + 2 hingga 5 Soal Esai Kuantitatif",
          "note": "Soal esai berbobot besar dan menguji perhitungan langsung tanpa opsi tebakan."
        },
        {
          "name": "Struktur OSN-N",
          "f": "Semifinal (3 Studi Kasus Esai Terpadu) + Final (Ekonomi + Literasi Keuangan)",
          "note": "Kuasai sekaligus teori ekonomi menengah dan matematika keuangan (NPV, obligasi, anuitas)."
        }
      ],
      "commonTraps": [
        "Menunda belajar Akuntansi sampai kelas 12, padahal soal FIFO, neraca, laba bersih, dan ROA rutin muncul sejak OSN-K dan OSN-P.",
        "Terjebak kosakata bahasa Inggris ekonomi seperti 'inferior good' (barang inferior, bukan barang cacat) atau 'economic rent' (bukan sewa properti biasa).",
        "Salah membaca satuan angka (juta vs miliar, kuartalan vs tahunan, persen vs desimal) saat mengerjakan soal hitungan cepat."
      ],
      "workedExamples": [
        {
          "questionId": "osn-k-2025-01",
          "title": "Membaca Soal Bilingual Cepat (OSN-K 2025 No. 1)",
          "summary": "Tangkap kata kunci 'increase in demand' dan 'decrease in supply' dalam 10 detik: kedua arah mendorong harga naik, sedangkan efek kuantitas berlawanan sehingga 'quantity ambiguous'."
        },
        {
          "questionId": "osn-p-2024-42",
          "title": "Menghindari Jebakan Pertanyaan Profit vs Nilai Akhir (OSN-P 2024 No. 42)",
          "summary": "Opsi A (42,24 juta) adalah jebakan FV total, sedangkan yang diminta adalah profit (42,24 - 21 = 21,24 juta pada opsi C). Selalu garis bawahi kata tanya terakhir."
        }
      ],
      "caseStudies": []
    }
  ],
  "videos": [
    {
      "id": "osn-vid-01",
      "title": "Pembahasan Soal Asli OSN-K Ekonomi 2025 Nomor 1-10",
      "oembedTitle": "PEMBAHASAN OSNK EKONOMI 2025 || NOMOR 1-10",
      "channel": "GEODIKA",
      "youtubeId": "qxI1Pah_KJA",
      "url": "https://www.youtube.com/watch?v=qxI1Pah_KJA",
      "embedUrl": "https://www.youtube.com/embed/qxI1Pah_KJA?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/qxI1Pah_KJA/hqdefault.jpg",
      "duration": "12:00",
      "level": "OSN-K",
      "topic": "Mikroekonomi Menengah",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Bedah cepat soal bilingual OSN-K 2025: pergeseran simultan kurva, utilitas marginal, insiden pajak, dan biaya produksi.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-02",
      "title": "Pembahasan OSN-K Ekonomi SMA 2024 Episode 1",
      "oembedTitle": "Ep.1 Pembahasan OSN-K Ekonomi 2024 | OSK Ekonomi SMA 2024",
      "channel": "ekopedia",
      "youtubeId": "H3805qyryco",
      "url": "https://www.youtube.com/watch?v=H3805qyryco",
      "embedUrl": "https://www.youtube.com/embed/H3805qyryco?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/H3805qyryco/hqdefault.jpg",
      "duration": "12:55",
      "level": "OSN-K",
      "topic": "Mikroekonomi Menengah",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Analisis terstruktur soal resmi OSN-K 2024 mencakup mekanisme pasar, pajak spesifik, dan elastisitas.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-03",
      "title": "Pembahasan Soal Asli OSN-K Ekonomi 2024 Bagian 1",
      "oembedTitle": "PEMBAHASAN SOAL ASLI OSNK EKONOMI 2024 BAGIAN 1",
      "channel": "GEODIKA",
      "youtubeId": "WlAedUnDrQ0",
      "url": "https://www.youtube.com/watch?v=WlAedUnDrQ0",
      "embedUrl": "https://www.youtube.com/embed/WlAedUnDrQ0?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/WlAedUnDrQ0/hqdefault.jpg",
      "duration": "15:18",
      "level": "OSN-K",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Pendalaman konsep keseimbangan pasar, fungsi bank sentral, dan kebijakan moneter pada naskah OSN-K 2024.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-04",
      "title": "Pembahasan Soal OSN-K Ekonomi 2023 Episode 1",
      "oembedTitle": "Pembahasan Soal OSNK Ekonomi 2023 SMA Eps.1 | OSN-K Ekonomi 2023",
      "channel": "ekopedia",
      "youtubeId": "xiTnpT7YstM",
      "url": "https://www.youtube.com/watch?v=xiTnpT7YstM",
      "embedUrl": "https://www.youtube.com/embed/xiTnpT7YstM?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/xiTnpT7YstM/hqdefault.jpg",
      "duration": "15:41",
      "level": "OSN-K",
      "topic": "Strategi & Peta Jalan OSN",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Latihan pembacaan pola soal pilihan ganda OSN tingkat kabupaten beserta strategi eliminasi opsi.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-05",
      "title": "Pembahasan Lengkap OSN-K Ekonomi SMA 2022",
      "oembedTitle": "Pembahasan OSN-K Ekonomi SMA 2022",
      "channel": "ekopedia",
      "youtubeId": "o-o-UPiAeo0",
      "url": "https://www.youtube.com/watch?v=o-o-UPiAeo0",
      "embedUrl": "https://www.youtube.com/embed/o-o-UPiAeo0?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/o-o-UPiAeo0/hqdefault.jpg",
      "duration": "20:33",
      "level": "OSN-K",
      "topic": "Strategi & Peta Jalan OSN",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Kajian komprehensif soal lintas topik OSN-K untuk menguatkan fondasi kelas 10 dan 11.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-06",
      "title": "Bedah Soal OSN-K Ekonomi: Permintaan dan Penawaran",
      "oembedTitle": "Pembahasan soal OSN-K Ekonomi. Materi Permintaan Penawaran | Persiapan OSN-K Ekonomi 2024 | PART 4",
      "channel": "Rian Boltok",
      "youtubeId": "XdIMSPazEH8",
      "url": "https://www.youtube.com/watch?v=XdIMSPazEH8",
      "embedUrl": "https://www.youtube.com/embed/XdIMSPazEH8?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/XdIMSPazEH8/hqdefault.jpg",
      "duration": "06:48",
      "level": "OSN-K",
      "topic": "Mikroekonomi Menengah",
      "category": "praktik",
      "categoryLabel": "Simulasi & Hitungan",
      "focus": "Latihan soal grafik dan perhitungan keseimbangan permintaan-penawaran khas seleksi kabupaten.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-07",
      "title": "Bedah Soal OSN-K Ekonomi: Materi Akuntansi Bagian 1",
      "oembedTitle": "Pembahasan soal OSN-K Ekonomi. Materi Akuntansi | Persiapan OSN-K Ekonomi 2024 | PART 1",
      "channel": "Rian Boltok",
      "youtubeId": "cLSzpSsi__s",
      "url": "https://www.youtube.com/watch?v=cLSzpSsi__s",
      "embedUrl": "https://www.youtube.com/embed/cLSzpSsi__s?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/cLSzpSsi__s/hqdefault.jpg",
      "duration": "18:10",
      "level": "OSN-K",
      "topic": "Akuntansi & Analisis Keuangan",
      "category": "praktik",
      "categoryLabel": "Simulasi & Hitungan",
      "focus": "Pemahaman konsep dasar akuntansi, persamaan akuntansi, dan penjurnalan pada soal OSN-K.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-08",
      "title": "Bedah Soal OSN-K Ekonomi: Materi Akuntansi Bagian 3",
      "oembedTitle": "Pembahasan soal OSN-K Ekonomi. Materi Akuntansi | Persiapan OSN-K Ekonomi 2024 | PART 3",
      "channel": "Rian Boltok",
      "youtubeId": "M8JccmEiqdo",
      "url": "https://www.youtube.com/watch?v=M8JccmEiqdo",
      "embedUrl": "https://www.youtube.com/embed/M8JccmEiqdo?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/M8JccmEiqdo/hqdefault.jpg",
      "duration": "14:09",
      "level": "OSN-K",
      "topic": "Akuntansi & Analisis Keuangan",
      "category": "praktik",
      "categoryLabel": "Simulasi & Hitungan",
      "focus": "Latihan lanjutan jurnal penyesuaian, persediaan, dan penyusunan laporan keuangan untuk persiapan OSN.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-09",
      "title": "Pembahasan OSN-P Ekonomi 2025 Episode 1",
      "oembedTitle": "PEMBAHASAN OSNP EKONOMI 2025 (Episode 1)",
      "channel": "GEODIKA",
      "youtubeId": "AO7T4KccSMY",
      "url": "https://www.youtube.com/watch?v=AO7T4KccSMY",
      "embedUrl": "https://www.youtube.com/embed/AO7T4KccSMY?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/AO7T4KccSMY/hqdefault.jpg",
      "duration": "10:59",
      "level": "OSN-P",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Bedah naskah asli OSN-P 2025 meliputi indikator makroekonomi, tingkat partisipasi angkatan kerja, dan IHK.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-10",
      "title": "Pembahasan OSN-P Ekonomi 2024 Nomor 41-45 dan 2 Esai",
      "oembedTitle": "BAHAS SOAL OSN-P EKONOMI 2024 💰 📈 Nomor 41 - 45 + 2 Essay",
      "channel": "Karen Rianika",
      "youtubeId": "cQRMJ5KQb9U",
      "url": "https://www.youtube.com/watch?v=cQRMJ5KQb9U",
      "embedUrl": "https://www.youtube.com/embed/cQRMJ5KQb9U?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/cQRMJ5KQb9U/hqdefault.jpg",
      "duration": "11:30",
      "level": "OSN-P",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Pembahasan soal literasi keuangan, bunga majemuk, dan soal esai makroekonomi serta eksternalitas OSN-P 2024.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-11",
      "title": "Pembahasan Soal OSN-P Ekonomi SMA 2022",
      "oembedTitle": "Pembahasan Soal OSN-P Ekonomi SMA 2022",
      "channel": "ekopedia",
      "youtubeId": "TOG0Q8G5rYY",
      "url": "https://www.youtube.com/watch?v=TOG0Q8G5rYY",
      "embedUrl": "https://www.youtube.com/embed/TOG0Q8G5rYY?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/TOG0Q8G5rYY/hqdefault.jpg",
      "duration": "22:59",
      "level": "OSN-P",
      "topic": "Ekonomi Internasional & Kurs",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Analisis soal tingkat provinsi mencakup perdagangan internasional, struktur pasar, dan kebijakan makroekonomi.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-12",
      "title": "Pembahasan OSN-P Ekonomi: Neraca Saldo Penutup",
      "oembedTitle": "OSN Ekonomi SMA, Pembahasan OSP Ekonomi 2019 Neraca Saldo Penutup",
      "channel": "ekopedia",
      "youtubeId": "xlzYun7DPsU",
      "url": "https://www.youtube.com/watch?v=xlzYun7DPsU",
      "embedUrl": "https://www.youtube.com/embed/xlzYun7DPsU?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/xlzYun7DPsU/hqdefault.jpg",
      "duration": "07:38",
      "level": "OSN-P",
      "topic": "Akuntansi & Analisis Keuangan",
      "category": "praktik",
      "categoryLabel": "Simulasi & Hitungan",
      "focus": "Langkah sistematis menyusun jurnal penutup dan neraca saldo setelah penutupan pada soal tingkat provinsi.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-13",
      "title": "Pembahasan Soal OSN Ekonomi: Kebijakan Moneter dan Fiskal",
      "oembedTitle": "Pembahasan Soal OSN Ekonomi Tahun 2018, 2019, 2020 | Kebijakan Moneter dan Fiskal",
      "channel": "Rian Boltok",
      "youtubeId": "uKJF8xo0Grk",
      "url": "https://www.youtube.com/watch?v=uKJF8xo0Grk",
      "embedUrl": "https://www.youtube.com/embed/uKJF8xo0Grk?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/uKJF8xo0Grk/hqdefault.jpg",
      "duration": "23:46",
      "level": "OSN-P",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "category": "konsep",
      "categoryLabel": "Konsep Inti",
      "focus": "Kompilasi soal OSN lintas tahun khusus instrumen kebijakan moneter, fiskal, dan dampak transmisi suku bunga.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-14",
      "title": "Pendalaman Soal Khusus OSN Ekonomi Tingkat Lanjut",
      "oembedTitle": "Soal Khusus OSN | Ekonomi · Bab 1 Video 13",
      "channel": "Next Level Study Indonesia",
      "youtubeId": "coZ0Whj4ZRE",
      "url": "https://www.youtube.com/watch?v=coZ0Whj4ZRE",
      "embedUrl": "https://www.youtube.com/embed/coZ0Whj4ZRE?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/coZ0Whj4ZRE/hqdefault.jpg",
      "duration": "40:32",
      "level": "OSN-N",
      "topic": "Mikroekonomi Menengah",
      "category": "konsep",
      "categoryLabel": "Konsep Inti",
      "focus": "Pembahasan mendalam berdurasi penuh untuk penalaran analitis tingkat olimpiade provinsi dan nasional.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    },
    {
      "id": "osn-vid-15",
      "title": "Latihan Soal OSN Ekonomi yang Paling Sering Muncul",
      "oembedTitle": "LATIHAN SOAL OSN EKONOMI YANG PALING SERING MUNCUL !!!",
      "channel": "POSI",
      "youtubeId": "YKJdOWBqY2s",
      "url": "https://www.youtube.com/watch?v=YKJdOWBqY2s",
      "embedUrl": "https://www.youtube.com/embed/YKJdOWBqY2s?rel=0&modestbranding=1",
      "thumbnailUrl": "https://i.ytimg.com/vi/YKJdOWBqY2s/hqdefault.jpg",
      "duration": "18:34",
      "level": "OSN-N",
      "topic": "Strategi & Peta Jalan OSN",
      "category": "hots",
      "categoryLabel": "Soal HOTS & Pembahasan",
      "focus": "Pemetaan tipe soal langganan OSN Ekonomi SMA beserta trik identifikasi rumus inti secara cepat.",
      "oembedVerified": true,
      "oembedWidth": 200,
      "oembedHeight": 113,
      "xpReward": 25
    }
  ],
  "questions": [
    {
      "id": "osn-k-2025-01",
      "conceptKey": "osn:k:2025:mikro-pergeseran-simultan-alpukat",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 1)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "A market experiences a simultaneous increase in demand and a decrease in supply for avocados due to a viral TikTok recipe and bad weather. What happens?",
      "translationId": "Pasar alpukat mengalami kenaikan permintaan sekaligus penurunan penawaran akibat resep viral dan cuaca buruk. Apa dampaknya terhadap harga dan kuantitas keseimbangan?",
      "options": [
        "Price falls, quantity rises",
        "Price rises, quantity falls",
        "Price rises, quantity ambiguous",
        "Price ambiguous, quantity rises",
        "Price and quantity both fall"
      ],
      "answerIndex": 2,
      "formulaHint": "Permintaan naik (D ke kanan: P naik, Q naik) + Penawaran turun (S ke kiri: P naik, Q turun) -> P pasti naik, Q tidak dapat dipastikan (ambiguous).",
      "solution": [
        "Resep viral menggeser kurva permintaan alpukat ke kanan (D naik), yang mendorong harga naik dan kuantitas keseimbangan naik.",
        "Cuaca buruk menggeser kurva penawaran alpukat ke kiri (S turun), yang mendorong harga naik namun menekan kuantitas keseimbangan turun.",
        "Kedua guncangan mendorong harga ke arah yang sama (pasti naik), sedangkan efek pada kuantitas saling berlawanan sehingga kuantitas keseimbangan bersifat ambigu (bergantung pada besaran pergeseran relatif)."
      ],
      "explanation": "Resep viral menggeser kurva permintaan alpukat ke kanan (D naik), yang mendorong harga naik dan kuantitas keseimbangan naik. Cuaca buruk menggeser kurva penawaran alpukat ke kiri (S turun), yang mendorong harga naik namun menekan kuantitas keseimbangan turun. Kedua guncangan mendorong harga ke arah yang sama (pasti naik), sedangkan efek pada kuantitas saling berlawanan sehingga kuantitas keseimbangan bersifat ambigu (bergantung pada besaran pergeseran relatif).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 1,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-02",
      "conceptKey": "osn:k:2025:mikro-utilitas-marginal-kopi",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 2)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Daniel faces the following total utility from cups of coffee: 1st cup: 10 utils; 2nd: 18 utils; 3rd: 24 utils; 4th: 28 utils; 5th: 29 utils. If the price of a cup is $2, how many cups will he consume to maximize utility per dollar?",
      "translationId": "Daniel memperoleh utilitas total dari konsumsi kopi: gelas ke-1 = 10 util, ke-2 = 18 util, ke-3 = 24 util, ke-4 = 28 util, ke-5 = 29 util. Jika harga segelas kopi $2, berapa gelas yang dikonsumsi agar manfaat bersih optimal?",
      "options": [
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "answerIndex": 3,
      "formulaHint": "Hitung Utilitas Marginal (MU = delta TU). Konsumen rasional menambah konsumsi selama MU >= Harga ($2).",
      "solution": [
        "Hitung utilitas marginal (MU) tiap gelas: gelas ke-1 = 10, ke-2 = 18 - 10 = 8, ke-3 = 24 - 18 = 6, ke-4 = 28 - 24 = 4, ke-5 = 29 - 28 = 1.",
        "Bandingkan MU dengan harga $2 per gelas: hingga gelas ke-4, MU (4 util) masih lebih besar dari harga ($2).",
        "Pada gelas ke-5, MU turun menjadi 1 util (< $2), sehingga konsumen berhenti pada 4 gelas kopi."
      ],
      "explanation": "Hitung utilitas marginal (MU) tiap gelas: gelas ke-1 = 10, ke-2 = 18 - 10 = 8, ke-3 = 24 - 18 = 6, ke-4 = 28 - 24 = 4, ke-5 = 29 - 28 = 1. Bandingkan MU dengan harga $2 per gelas: hingga gelas ke-4, MU (4 util) masih lebih besar dari harga ($2). Pada gelas ke-5, MU turun menjadi 1 util (< $2), sehingga konsumen berhenti pada 4 gelas kopi.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 2,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-03",
      "conceptKey": "osn:k:2025:mikro-insiden-pajak-elastisitas",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 3)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "The government of Arkanesia imposes a $2 tax on each unit of sugary drinks sold. As a result, the price paid by buyers rises by $1.20, and sellers receive $0.80 less. This indicates:",
      "translationId": "Pemerintah Arkanesia mengenakan pajak $2 per unit minuman manis. Harga yang dibayar pembeli naik $1,20 dan harga bersih penjual turun $0,80. Hal ini menunjukkan apa?",
      "options": [
        "Buyers are more elastic than sellers",
        "Sellers are more elastic than buyers",
        "Buyers are more sensitive to the price changes than sellers",
        "Demand is perfectly inelastic",
        "Supply is perfectly elastic"
      ],
      "answerIndex": 1,
      "formulaHint": "Beban pajak (tax incidence) lebih besar ditanggung oleh pihak yang kurvanya lebih inelastis; pihak yang lebih elastis menanggung beban pajak lebih kecil.",
      "solution": [
        "Dari total pajak $2,00 per unit, pembeli menanggung $1,20 (60%) sedangkan penjual menanggung $0,80 (40%).",
        "Karena beban pajak lebih berat jatuh pada pembeli, permintaan lebih inelastis daripada penawaran.",
        "Dengan kata lain, penjual lebih elastis terhadap perubahan harga dibanding pembeli (sellers are more elastic than buyers)."
      ],
      "explanation": "Dari total pajak $2,00 per unit, pembeli menanggung $1,20 (60%) sedangkan penjual menanggung $0,80 (40%). Karena beban pajak lebih berat jatuh pada pembeli, permintaan lebih inelastis daripada penawaran. Dengan kata lain, penjual lebih elastis terhadap perubahan harga dibanding pembeli (sellers are more elastic than buyers).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 3,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-04",
      "conceptKey": "osn:k:2025:mikro-maksimisasi-laba-pps-mr-mc",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 4)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A village craftsman produces handmade baskets. His marginal cost of the 10th basket is $15, and he sells each basket for $20 in a perfectly competitive market. Which of the following is true?",
      "translationId": "Seorang perajin memproduksi keranjang di pasar persaingan sempurna dengan harga jual $20 per unit. Biaya marginal keranjang ke-10 adalah $15. Kesimpulan mana yang benar?",
      "options": [
        "He should stop producing",
        "He should reduce output",
        "He is maximizing profit",
        "He should increase production",
        "He is making a loss"
      ],
      "answerIndex": 3,
      "formulaHint": "Di pasar persaingan sempurna, MR = P. Jika MR > MC, tambahan output meningkatkan laba sehingga produsen harus menambah produksi hingga MR = MC.",
      "solution": [
        "Di pasar persaingan sempurna, penerimaan marginal (MR) sama dengan harga pasar, yaitu $20 per keranjang.",
        "Pada unit ke-10, biaya marginal (MC = $15) masih lebih kecil daripada penerimaan marginal (MR = $20), sehingga tiap unit tambahan memberi tambahan laba bersih.",
        "Agar mencapai laba maksimum (MR = MC), perajin tersebut harus meningkatkan jumlah produksinya."
      ],
      "explanation": "Di pasar persaingan sempurna, penerimaan marginal (MR) sama dengan harga pasar, yaitu $20 per keranjang. Pada unit ke-10, biaya marginal (MC = $15) masih lebih kecil daripada penerimaan marginal (MR = $20), sehingga tiap unit tambahan memberi tambahan laba bersih. Agar mencapai laba maksimum (MR = MC), perajin tersebut harus meningkatkan jumlah produksinya.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 4,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-05",
      "conceptKey": "osn:k:2025:mikro-klasifikasi-barang-inferior",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 5)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A recent study in the country of Sylvania found that residents consume more bottled water as their income rises. However, for a specific brand, AquaDrop, consumption falls when income increases, as consumers switch to imported luxury water. Which classification fits AquaDrop?",
      "translationId": "Saat pendapatan warga Sylvania meningkat, konsumsi merek air kemasan AquaDrop justru turun karena konsumen beralih ke air impor mewah. Termasuk jenis barang apakah AquaDrop?",
      "options": [
        "Normal good",
        "Giffen good",
        "Inferior good",
        "Public good",
        "Complement"
      ],
      "answerIndex": 2,
      "formulaHint": "Barang inferior memiliki elastisitas pendapatan negatif (Ei < 0): saat pendapatan naik, jumlah yang diminta justru turun.",
      "solution": [
        "Konsumsi AquaDrop menurun ketika pendapatan konsumen meningkat karena konsumen beralih ke produk substitusi yang kualitasnya dianggap lebih tinggi.",
        "Hubungan negatif antara pendapatan dan permintaan (Ei < 0) merupakan definisi barang inferior (inferior good).",
        "Bukan barang Giffen, karena barang Giffen didefinisikan oleh naiknya kuantitas diminta saat harga barang itu sendiri naik."
      ],
      "explanation": "Konsumsi AquaDrop menurun ketika pendapatan konsumen meningkat karena konsumen beralih ke produk substitusi yang kualitasnya dianggap lebih tinggi. Hubungan negatif antara pendapatan dan permintaan (Ei < 0) merupakan definisi barang inferior (inferior good). Bukan barang Giffen, karena barang Giffen didefinisikan oleh naiknya kuantitas diminta saat harga barang itu sendiri naik.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 5,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-06",
      "conceptKey": "osn:k:2025:mikro-hubungan-mc-dan-atc",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 6)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A firm's average total cost is $10 and marginal cost is $12. As output increases, the average total cost will:",
      "translationId": "Biaya total rata-rata (ATC) sebuah perusahaan adalah $10 dan biaya marginal (MC) adalah $12. Jika output ditingkatkan, bagaimana perilaku ATC?",
      "options": [
        "Stay constant",
        "Increase",
        "Decrease",
        "Fluctuate randomly",
        "Become zero"
      ],
      "answerIndex": 1,
      "formulaHint": "Jika MC > ATC maka ATC sedang naik; jika MC < ATC maka ATC sedang turun; MC memotong ATC tepat di titik minimum ATC.",
      "solution": [
        "Biaya marginal ($12) menunjukkan biaya memproduksi satu unit tambahan, yang lebih tinggi dari rata-rata biaya unit sebelumnya ($10).",
        "Secara matematis, menambah nilai baru yang lebih tinggi daripada rata-rata akan menarik nilai rata-rata ke atas.",
        "Oleh karena itu, seiring kenaikan output, average total cost (ATC) akan meningkat (increase)."
      ],
      "explanation": "Biaya marginal ($12) menunjukkan biaya memproduksi satu unit tambahan, yang lebih tinggi dari rata-rata biaya unit sebelumnya ($10). Secara matematis, menambah nilai baru yang lebih tinggi daripada rata-rata akan menarik nilai rata-rata ke atas. Oleh karena itu, seiring kenaikan output, average total cost (ATC) akan meningkat (increase).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 6,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-07",
      "conceptKey": "osn:k:2025:mikro-hitungan-biaya-marginal",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 7)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A firm's total cost of producing 19 units is $400. Producing 20 units increases the total cost to $440. What is the marginal cost of the 20th unit?",
      "translationId": "Biaya total untuk memproduksi 19 unit adalah $400, sedangkan untuk 20 unit adalah $440. Berapakah biaya marginal (MC) unit ke-20?",
      "options": [
        "$2",
        "$20",
        "$22",
        "$40",
        "$60"
      ],
      "answerIndex": 3,
      "formulaHint": "MC = (TC2 - TC1) / (Q2 - Q1).",
      "solution": [
        "Hitung perubahan biaya total: delta TC = $440 - $400 = $40.",
        "Hitung perubahan jumlah output: delta Q = 20 - 19 = 1 unit.",
        "Biaya marginal unit ke-20 adalah MC = $40 / 1 = $40."
      ],
      "explanation": "Hitung perubahan biaya total: delta TC = $440 - $400 = $40. Hitung perubahan jumlah output: delta Q = 20 - 19 = 1 unit. Biaya marginal unit ke-20 adalah MC = $40 / 1 = $40.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 7,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-08",
      "conceptKey": "osn:k:2025:mikro-elastisitas-harga-mangga",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 8)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "When the price of mangoes rises from $2 to $3 per kg, the quantity demanded drops from 100 kg to 80 kg. The price elasticity of demand is approximately:",
      "translationId": "Saat harga mangga naik dari $2 menjadi $3 per kg, kuantitas diminta turun dari 100 kg menjadi 80 kg. Berapakah nilai elastisitas harga permintaannya?",
      "options": [
        "0.2",
        "0.4",
        "0.5",
        "0.76",
        "2.5"
      ],
      "answerIndex": 1,
      "formulaHint": "|Ed| = |(% delta Q) / (% delta P)| = |(Q2 - Q1) / Q1| / |(P2 - P1) / P1|.",
      "solution": [
        "Hitung persentase perubahan kuantitas: % delta Q = (80 - 100) / 100 = -20%.",
        "Hitung persentase perubahan harga: % delta P = (3 - 2) / 2 = +50%.",
        "Nilai mutlak elastisitas harga permintaan: |Ed| = 20% / 50% = 0,4 (inelastis)."
      ],
      "explanation": "Hitung persentase perubahan kuantitas: % delta Q = (80 - 100) / 100 = -20%. Hitung persentase perubahan harga: % delta P = (3 - 2) / 2 = +50%. Nilai mutlak elastisitas harga permintaan: |Ed| = 20% / 50% = 0,4 (inelastis).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 8,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-10",
      "conceptKey": "osn:k:2025:mikro-pasar-tenaga-kerja-migrasi",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 10)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "An influx of migrant workers enters the restaurant industry. Holding all else constant, the likely impact on the labor market is:",
      "translationId": "Arus masuk pekerja migran ke industri restoran (ceteris paribus) kemungkinan besar berdampak apa pada pasar tenaga kerja?",
      "options": [
        "Wages rise, and labor quantity falls",
        "Wages fall, and labor quantity rises",
        "Both wages and quantity rise",
        "Both wages and quantity fall",
        "Quantity falls, but wages stay constant"
      ],
      "answerIndex": 1,
      "formulaHint": "Tambahan pekerja menggeser kurva penawaran tenaga kerja (SL) ke kanan -> upah keseimbangan turun, jumlah tenaga kerja terserap naik.",
      "solution": [
        "Masuknya pekerja migran menambah jumlah pencari kerja pada setiap tingkat upah, sehingga kurva penawaran tenaga kerja (SL) bergeser ke kanan.",
        "Dengan kurva permintaan tenaga kerja tetap (ceteris paribus), titik keseimbangan baru memiliki tingkat upah lebih rendah dan jumlah tenaga kerja terserap lebih tinggi.",
        "Maka upah turun dan kuantitas tenaga kerja naik (wages fall, and labor quantity rises)."
      ],
      "explanation": "Masuknya pekerja migran menambah jumlah pencari kerja pada setiap tingkat upah, sehingga kurva penawaran tenaga kerja (SL) bergeser ke kanan. Dengan kurva permintaan tenaga kerja tetap (ceteris paribus), titik keseimbangan baru memiliki tingkat upah lebih rendah dan jumlah tenaga kerja terserap lebih tinggi. Maka upah turun dan kuantitas tenaga kerja naik (wages fall, and labor quantity rises).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 10,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-11",
      "conceptKey": "osn:k:2025:mikro-price-floor-pasar-kerja",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 11)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "The government imposes a price floor of $12 per hour on a service whose equilibrium wage is $10. What happens?",
      "translationId": "Pemerintah menetapkan upah minimum (price floor) sebesar $12 per jam pada jasa yang upah keseimbangannya $10. Apa yang terjadi?",
      "options": [
        "Labor demand rises",
        "Labor supply decreases",
        "Labor surplus occurs",
        "There is a shortage of workers",
        "Equilibrium remains unchanged"
      ],
      "answerIndex": 2,
      "formulaHint": "Price floor yang mengikat (di atas harga keseimbangan) membuat Qs > Qd sehingga timbul surplus (pada pasar kerja berupa surplus tenaga kerja / pengangguran).",
      "solution": [
        "Upah minimum $12 per jam berada di atas upah keseimbangan $10 sehingga bersifat mengikat (binding price floor).",
        "Pada upah $12, lebih banyak orang bersedia bekerja (penawaran tenaga kerja naik), sementara perusahaan mengurangi perekrutan (permintaan tenaga kerja turun).",
        "Akibatnya Qs > Qd sehingga muncul kelebihan penawaran tenaga kerja (labor surplus)."
      ],
      "explanation": "Upah minimum $12 per jam berada di atas upah keseimbangan $10 sehingga bersifat mengikat (binding price floor). Pada upah $12, lebih banyak orang bersedia bekerja (penawaran tenaga kerja naik), sementara perusahaan mengurangi perekrutan (permintaan tenaga kerja turun). Akibatnya Qs > Qd sehingga muncul kelebihan penawaran tenaga kerja (labor surplus).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 11,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-12",
      "conceptKey": "osn:k:2025:makro-kenaikan-bi-rate-stabilitas-kurs",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 12)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Bank Indonesia memiliki tiga pilar utama dalam menjalankan fungsinya sebagai bank sentral: menjaga stabilitas nilai rupiah, menjaga kelancaran sistem pembayaran, dan menjaga stabilitas sistem keuangan. Dalam kondisi tekanan eksternal seperti gejolak nilai tukar yang tajam akibat kenaikan suku bunga The Fed, BI harus mengambil langkah strategis. Salah satu langkah yang ditempuh adalah menaikkan suku bunga acuan (BI Rate). Tujuan utama dari kenaikan BI Rate oleh Bank Indonesia dalam konteks gejolak nilai tukar adalah...",
      "options": [
        "Meningkatkan inflasi agar konsumsi meningkat",
        "Menurunkan permintaan terhadap ekspor",
        "Menarik aliran modal asing dan menahan depresiasi rupiah",
        "Meningkatkan kredit konsumsi masyarakat",
        "Mengurangi cadangan devisa negara"
      ],
      "answerIndex": 2,
      "formulaHint": "BI Rate naik -> selisih imbal hasil (interest rate differential) aset Rupiah lebih menarik -> capital inflow naik -> menahan depresiasi Rupiah.",
      "solution": [
        "Kenaikan suku bunga The Fed memicu aliran modal keluar (capital outflow) menuju aset berdenominasi dolar AS sehingga menekan kurs Rupiah.",
        "Dengan menaikkan BI Rate, imbal hasil instrumen keuangan domestik meningkat sehingga daya tarik aset Rupiah kembali kompetitif.",
        "Hal ini mendorong aliran modal asing masuk (atau menahan modal keluar) sehingga tekanan depresiasi Rupiah dapat diredam."
      ],
      "explanation": "Kenaikan suku bunga The Fed memicu aliran modal keluar (capital outflow) menuju aset berdenominasi dolar AS sehingga menekan kurs Rupiah. Dengan menaikkan BI Rate, imbal hasil instrumen keuangan domestik meningkat sehingga daya tarik aset Rupiah kembali kompetitif. Hal ini mendorong aliran modal asing masuk (atau menahan modal keluar) sehingga tekanan depresiasi Rupiah dapat diredam.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 12,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-14",
      "conceptKey": "osn:k:2025:internasional-defisit-impor-energi-kurs",
      "grade": 11,
      "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
      "subchapter_code": "11.04.02",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 14)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Negara A adalah produsen utama komoditas energi, sedangkan Negara B adalah pengimpor energi terbesar di kawasan. Ketika harga minyak dunia naik tajam, neraca perdagangan Negara B mengalami defisit yang cukup besar. Manakah dari berikut ini yang kemungkinan menjadi dampak langsung dari situasi tersebut terhadap nilai tukar mata uang Negara B?",
      "options": [
        "Menguat karena permintaan impor meningkat",
        "Melemah karena permintaan valas untuk impor naik",
        "Stabil karena bank sentral tidak melakukan intervensi",
        "Melemah karena ekspor Negara B meningkat",
        "Menguat karena peningkatan inflasi"
      ],
      "answerIndex": 1,
      "formulaHint": "Nilai impor naik -> permintaan valuta asing (D valas) meningkat dan penawaran mata uang lokal di pasar valas naik -> mata uang domestik terdepresiasi (melemah).",
      "solution": [
        "Kenaikan tajam harga minyak dunia membuat tagihan impor energi Negara B melonjak signifikan.",
        "Untuk membayar impor tersebut, pelaku usaha Negara B harus menukarkan mata uang domestik ke valuta asing dalam jumlah lebih besar, sehingga permintaan valas meningkat.",
        "Kenaikan permintaan valas secara langsung menekan nilai tukar mata uang Negara B sehingga mengalami pelemahan (depresiasi)."
      ],
      "explanation": "Kenaikan tajam harga minyak dunia membuat tagihan impor energi Negara B melonjak signifikan. Untuk membayar impor tersebut, pelaku usaha Negara B harus menukarkan mata uang domestik ke valuta asing dalam jumlah lebih besar, sehingga permintaan valas meningkat. Kenaikan permintaan valas secara langsung menekan nilai tukar mata uang Negara B sehingga mengalami pelemahan (depresiasi).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 14,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-15",
      "conceptKey": "osn:k:2025:makro-opt-penjualan-sbn",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 15)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Bank sentral memiliki instrumen operasi pasar terbuka (OPT) untuk mengendalikan jumlah uang beredar di masyarakat. Salah satu bentuk OPT adalah jual beli surat berharga negara (SBN). Jika Bank Indonesia melakukan penjualan SBN secara besar-besaran, maka dampak langsungnya terhadap perekonomian adalah...",
      "options": [
        "Inflasi meningkat karena uang beredar bertambah",
        "Uang beredar menurun dan suku bunga naik",
        "Konsumsi masyarakat meningkat",
        "Nilai tukar rupiah melemah",
        "Cadangan devisa bertambah"
      ],
      "answerIndex": 1,
      "formulaHint": "OPT Kontraktif: Bank sentral MENJUAL SBN -> masyarakat/bank membayar uang ke BI -> likuiditas (JUB) berkurang -> suku bunga naik.",
      "solution": [
        "Saat Bank Indonesia menjual SBN, perbankan dan masyarakat menyerahkan uang tunai/cadangan ke BI untuk membeli surat berharga tersebut.",
        "Penyerapan likuiditas ini menurunkan jumlah uang beredar (JUB / money supply) di pasar uang.",
        "Dalam keseimbangan pasar uang, bergesernya kurva penawaran uang ke kiri mendorong tingkat suku bunga keseimbangan naik."
      ],
      "explanation": "Saat Bank Indonesia menjual SBN, perbankan dan masyarakat menyerahkan uang tunai/cadangan ke BI untuk membeli surat berharga tersebut. Penyerapan likuiditas ini menurunkan jumlah uang beredar (JUB / money supply) di pasar uang. Dalam keseimbangan pasar uang, bergesernya kurva penawaran uang ke kiri mendorong tingkat suku bunga keseimbangan naik.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 15,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-16",
      "conceptKey": "osn:k:2025:internasional-floating-rate-capital-inflow",
      "grade": 11,
      "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
      "subchapter_code": "11.04.02",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 16)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Negara X menerapkan sistem nilai tukar mengambang (floating exchange rate). Dalam sistem ini, nilai tukar ditentukan oleh mekanisme pasar. Suatu ketika, terjadi arus masuk modal asing (capital inflow) secara besar-besaran. Dampak paling mungkin dari situasi tersebut terhadap nilai tukar mata uang Negara X adalah...",
      "options": [
        "Mata uang menguat karena permintaan terhadap mata uang lokal meningkat",
        "Mata uang melemah karena ekspor meningkat",
        "Tidak ada perubahan karena intervensi bank sentral",
        "Mata uang menguat karena cadangan devisa menurun",
        "Mata uang melemah karena inflasi meningkat"
      ],
      "answerIndex": 0,
      "formulaHint": "Capital inflow besar -> investor asing menukar valas ke mata uang lokal -> permintaan mata uang lokal naik -> apresiasi (menguat).",
      "solution": [
        "Untuk berinvestasi pada aset domestik di Negara X, investor asing harus menukarkan valas menjadi mata uang lokal Negara X.",
        "Permintaan terhadap mata uang Negara X meningkat tajam di pasar valuta asing (penawaran valas juga meningkat).",
        "Dalam rezim kurs mengambang, kelebihan permintaan mata uang lokal langsung menyebabkan nilai tukarnya menguat (apresiasi)."
      ],
      "explanation": "Untuk berinvestasi pada aset domestik di Negara X, investor asing harus menukarkan valas menjadi mata uang lokal Negara X. Permintaan terhadap mata uang Negara X meningkat tajam di pasar valuta asing (penawaran valas juga meningkat). Dalam rezim kurs mengambang, kelebihan permintaan mata uang lokal langsung menyebabkan nilai tukarnya menguat (apresiasi).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 16,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-26",
      "conceptKey": "osn:k:2025:makro-pdb-riil-deflator",
      "grade": 11,
      "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
      "subchapter_code": "11.01.01",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 26)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Country Y reported a nominal GDP of $1.2 trillion in 2023 and a GDP deflator index of 120 (base year = 100). Meanwhile, the real GDP for the same year was also published. Based on this information, what is the real GDP for 2023?",
      "translationId": "Negara Y mencatat PDB nominal $1,2 triliun pada 2023 dengan indeks deflator PDB sebesar 120 (tahun dasar = 100). Berapakah PDB riil tahun 2023?",
      "options": [
        "$1.0 trillion",
        "$1.05 trillion",
        "$1.1 trillion",
        "$1.15 trillion",
        "$1.25 trillion"
      ],
      "answerIndex": 0,
      "formulaHint": "PDB Riil = (PDB Nominal / Deflator PDB) x 100.",
      "solution": [
        "Gunakan hubungan antara PDB Nominal, PDB Riil, dan Deflator PDB: Deflator PDB = (PDB Nominal / PDB Riil) x 100.",
        "Susun ulang rumus menjadi: PDB Riil = (PDB Nominal / Deflator PDB) x 100.",
        "Substitusikan nilai: PDB Riil = ($1,2 triliun / 120) x 100 = $1,0 triliun."
      ],
      "explanation": "Gunakan hubungan antara PDB Nominal, PDB Riil, dan Deflator PDB: Deflator PDB = (PDB Nominal / PDB Riil) x 100. Susun ulang rumus menjadi: PDB Riil = (PDB Nominal / Deflator PDB) x 100. Substitusikan nilai: PDB Riil = ($1,2 triliun / 120) x 100 = $1,0 triliun.",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 26,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2025-42",
      "conceptKey": "osn:k:2025:akuntansi-elemen-laporan-posisi-keuangan",
      "grade": 10,
      "chapter": "Bab 9: Badan Usaha dalam Perekonomian (BUMN, BUMD, BUMS)",
      "subchapter_code": "10.06.01",
      "topic": "Akuntansi & Analisis Keuangan",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas (No. 42)",
      "source_url": "https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C2",
      "language": "id",
      "prompt": "Perusahaan menyajikan laporan posisi keuangan (neraca) pada setiap akhir periode keuangan misal tanggal 31 Desember 2025. Berikut adalah elemen pos yang ada dalam laporan posisi keuangan, KECUALI...",
      "options": [
        "piutang (receivable)",
        "utang (liabilities)",
        "persediaan (inventory)",
        "biaya (expense)",
        "paten (patent)"
      ],
      "answerIndex": 3,
      "formulaHint": "Laporan Posisi Keuangan (Neraca) hanya memuat akun riil (Aset, Liabilitas, Ekuitas); Pendapatan dan Beban/Biaya dicatat pada Laporan Laba Rugi.",
      "solution": [
        "Laporan posisi keuangan (neraca) menyajikan tiga elemen utama akun riil: Aset (termasuk piutang, persediaan, dan aset tak berwujud seperti paten), Liabilitas (utang), dan Ekuitas.",
        "Biaya atau beban (expense) adalah akun nominal yang dilaporkan pada Laporan Laba Rugi (Income Statement), bukan di neraca.",
        "Maka pos yang dikecualikan dari laporan posisi keuangan adalah biaya (expense)."
      ],
      "explanation": "Laporan posisi keuangan (neraca) menyajikan tiga elemen utama akun riil: Aset (termasuk piutang, persediaan, dan aset tak berwujud seperti paten), Liabilitas (utang), dan Ekuitas. Biaya atau beban (expense) adalah akun nominal yang dilaporkan pada Laporan Laba Rugi (Income Statement), bukan di neraca. Maka pos yang dikecualikan dari laporan posisi keuangan adalah biaya (expense).",
      "level": "OSN-K",
      "year": 2025,
      "questionNumber": 42,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1dtEX_EMdDhS1S82ekNhk8iy0YRlPcgHF/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-01",
      "conceptKey": "osn:k:2024:mikro-movement-along-demand-curve",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 1)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A decrease in quantity demanded caused by an increase in price represented by a...",
      "translationId": "Penurunan kuantitas yang diminta akibat kenaikan harga barang itu sendiri digambarkan sebagai...",
      "options": [
        "movement up and to the left along the demand curve",
        "leftward shift of the demand curve",
        "rightward shift of the demand curve",
        "movement down and to the right along the demand curve",
        "there is no movement on the demand curve"
      ],
      "answerIndex": 0,
      "formulaHint": "Perubahan harga barang itu sendiri menyebabkan pergerakan di sepanjang kurva (movement along curve), bukan pergeseran kurva (shift).",
      "solution": [
        "Perubahan harga barang itu sendiri hanya mengubah jumlah yang diminta (quantity demanded), bukan permintaan secara keseluruhan, sehingga tidak menggeser kurva permintaan.",
        "Pada diagram (Q horizontal, P vertikal) dengan kurva permintaan miring ke bawah, naiknya P dan turunnya Q berarti bergerak naik ke kiri sepanjang kurva permintaan.",
        "Maka jawaban yang tepat adalah movement up and to the left along the demand curve."
      ],
      "explanation": "Perubahan harga barang itu sendiri hanya mengubah jumlah yang diminta (quantity demanded), bukan permintaan secara keseluruhan, sehingga tidak menggeser kurva permintaan. Pada diagram (Q horizontal, P vertikal) dengan kurva permintaan miring ke bawah, naiknya P dan turunnya Q berarti bergerak naik ke kiri sepanjang kurva permintaan. Maka jawaban yang tepat adalah movement up and to the left along the demand curve.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 1,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-03",
      "conceptKey": "osn:k:2024:mikro-keseimbangan-setelah-pajak-spesifik",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 3)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Diketahui suatu fungsi permintaan dinyatakan dengan Qd = 50.000 - 3P dan fungsi penawaran Qs = -20.000 + 5P. Pemerintah menetapkan pajak sebesar Rp500,00 per unit. Berdasarkan data tersebut, harga keseimbangan setelah pajak adalah...",
      "options": [
        "8.750",
        "9.062,5",
        "22.812,5",
        "23.750",
        "30.000"
      ],
      "answerIndex": 1,
      "formulaHint": "Pajak spesifik t mengubah fungsi penawaran menjadi Qs' = a + b(P - t), lalu samakan Qd = Qs'.",
      "solution": [
        "Dengan pajak spesifik t = 500 per unit, harga bersih yang diterima penjual menjadi (P - 500), sehingga fungsi penawaran baru: Qs' = -20.000 + 5(P - 500) = -22.500 + 5P.",
        "Syarat keseimbangan pasar setelah pajak: Qd = Qs' -> 50.000 - 3P = -22.500 + 5P.",
        "Selesaikan persamaan: 8P = 72.500, sehingga P = 72.500 / 8 = 9.062,5 (dengan Q = 22.812,5)."
      ],
      "explanation": "Dengan pajak spesifik t = 500 per unit, harga bersih yang diterima penjual menjadi (P - 500), sehingga fungsi penawaran baru: Qs' = -20.000 + 5(P - 500) = -22.500 + 5P. Syarat keseimbangan pasar setelah pajak: Qd = Qs' -> 50.000 - 3P = -22.500 + 5P. Selesaikan persamaan: 8P = 72.500, sehingga P = 72.500 / 8 = 9.062,5 (dengan Q = 22.812,5).",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 3,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-05",
      "conceptKey": "osn:k:2024:keuangan-wewenang-ojk-vs-bi",
      "grade": 10,
      "chapter": "Bab 7: Lembaga Jasa Keuangan (OJK, Perbankan, IKNB & Pasar Modal)",
      "subchapter_code": "10.04.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 5)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C2",
      "language": "id",
      "prompt": "Tugas Bank Indonesia yang kini dilakukan oleh Otoritas Jasa Keuangan (OJK) adalah...",
      "options": [
        "Menetapkan dan melaksanakan kebijakan moneter",
        "Mengatur dan menjaga kelancaran sistem pembayaran",
        "Mengatur dan mengawasi bank",
        "Penyedia dana terakhir (lender of the last resort)",
        "Menerima tabungan dan deposito"
      ],
      "answerIndex": 2,
      "formulaHint": "Sejak UU No. 21 Tahun 2011 tentang OJK berlaku, tugas pengaturan dan pengawasan mikroprudensial bank dialihkan dari BI ke OJK.",
      "solution": [
        "Sesuai UU No. 21 Tahun 2011, fungsi pengaturan dan pengawasan kelembagaan serta kesehatan individual perbankan (mikroprudensial) beralih dari Bank Indonesia ke OJK sejak akhir 2013.",
        "Bank Indonesia tetap memegang kebijakan moneter, sistem pembayaran, makroprudensial, serta fungsi lender of the last resort.",
        "Adapun menerima tabungan dan deposito adalah fungsi bank umum, bukan bank sentral maupun OJK."
      ],
      "explanation": "Sesuai UU No. 21 Tahun 2011, fungsi pengaturan dan pengawasan kelembagaan serta kesehatan individual perbankan (mikroprudensial) beralih dari Bank Indonesia ke OJK sejak akhir 2013. Bank Indonesia tetap memegang kebijakan moneter, sistem pembayaran, makroprudensial, serta fungsi lender of the last resort. Adapun menerima tabungan dan deposito adalah fungsi bank umum, bukan bank sentral maupun OJK.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 5,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-08",
      "conceptKey": "osn:k:2024:mikro-biaya-peluang-katara",
      "grade": 10,
      "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
      "subchapter_code": "10.01.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 8)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "id",
      "prompt": "Katara ingin membeli pensil dan buku tulis. Harga 1 pensil yaitu Rp1.000 dan harga 1 buku tulis yaitu Rp3.000. Uang yang dibawa Katara hanya Rp10.000. Dengan uang tersebut awalnya Katara ingin membeli 4 pensil dan 2 buku tulis. Akan tetapi kemudian berubah yaitu membeli 7 pensil dan 1 buku tulis. Besarnya biaya peluang untuk mendapatkan tambahan 3 pensil yaitu...",
      "options": [
        "2 pensil dengan harga Rp2.000",
        "1 buku tulis dengan harga Rp1.000",
        "1 buku tulis dengan harga Rp3.000",
        "2 buku tulis dengan harga Rp3.000",
        "3 pensil dengan harga Rp3.000"
      ],
      "answerIndex": 2,
      "formulaHint": "Biaya peluang pada garis anggaran = jumlah barang lain yang harus dikorbankan untuk memperoleh tambahan barang yang dipilih.",
      "solution": [
        "Cek anggaran awal: (4 x Rp1.000) + (2 x Rp3.000) = Rp4.000 + Rp6.000 = Rp10.000.",
        "Cek anggaran baru: (7 x Rp1.000) + (1 x Rp3.000) = Rp7.000 + Rp3.000 = Rp10.000.",
        "Untuk menambah 3 pensil (dari 4 menjadi 7), Katara harus mengorbankan 1 buku tulis (dari 2 menjadi 1) yang bernilai Rp3.000."
      ],
      "explanation": "Cek anggaran awal: (4 x Rp1.000) + (2 x Rp3.000) = Rp4.000 + Rp6.000 = Rp10.000. Cek anggaran baru: (7 x Rp1.000) + (1 x Rp3.000) = Rp7.000 + Rp3.000 = Rp10.000. Untuk menambah 3 pensil (dari 4 menjadi 7), Katara harus mengorbankan 1 buku tulis (dari 2 menjadi 1) yang bernilai Rp3.000.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 8,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-10",
      "conceptKey": "osn:k:2024:mikro-koefisien-elastisitas-titik",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 10)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Diketahui fungsi permintaan Pd = 100 - 0,5Q. Jika jumlah yang diminta berubah dari 20 menjadi 30, maka besarnya koefisien elastisitasnya adalah...",
      "options": [
        "0,2",
        "10",
        "0,5",
        "15",
        "9"
      ],
      "answerIndex": 4,
      "formulaHint": "Cari P1 saat Q1 = 20 dan P2 saat Q2 = 30, lalu hitung |Ed| = |(Q2 - Q1) / (P2 - P1)| x (P1 / Q1).",
      "solution": [
        "Saat Q1 = 20, hitung P1 = 100 - 0,5(20) = 90. Saat Q2 = 30, hitung P2 = 100 - 0,5(30) = 85.",
        "Hitung rasio perubahan: |delta Q / delta P| = |(30 - 20) / (85 - 90)| = |10 / (-5)| = 2.",
        "Substitusikan ke rumus elastisitas titik: |Ed| = 2 x (P1 / Q1) = 2 x (90 / 20) = 9."
      ],
      "explanation": "Saat Q1 = 20, hitung P1 = 100 - 0,5(20) = 90. Saat Q2 = 30, hitung P2 = 100 - 0,5(30) = 85. Hitung rasio perubahan: |delta Q / delta P| = |(30 - 20) / (85 - 90)| = |10 / (-5)| = 2. Substitusikan ke rumus elastisitas titik: |Ed| = 2 x (P1 / Q1) = 2 x (90 / 20) = 9.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 10,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-13",
      "conceptKey": "osn:k:2024:internasional-sumber-devisa-indonesia",
      "grade": 11,
      "chapter": "Bab 9: Neraca Pembayaran, Kurs Valuta Asing & Devisa",
      "subchapter_code": "11.04.03",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 13)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "id",
      "prompt": "Pernyataan berikut ini merupakan sumber devisa: (1) Sumbangan dari negara-negara lain ketika tertimpa musibah; (2) Membayar tenaga ahli dari luar negeri yang bekerja di perusahaan-perusahaan; (3) Pengiriman tenaga kerja Indonesia ke luar negeri dengan berbagai profesi; (4) Memberikan pinjaman kepada luar negeri dalam bentuk mata uang asing; (5) Perjalanan wisata atau kunjungan kerja dari berbagai negara. Dari pernyataan di atas, yang termasuk sumber devisa bagi Indonesia adalah...",
      "options": [
        "(1), (2), dan (3)",
        "(2), (3), dan (5)",
        "(1), (3), dan (5)",
        "(3), (4), dan (5)",
        "(2), (3), dan (4)"
      ],
      "answerIndex": 2,
      "formulaHint": "Sumber devisa adalah transaksi yang menghasilkan arus masuk valuta asing (kredit pada neraca pembayaran), bukan pengeluaran valas keluar negeri.",
      "solution": [
        "Hibah/sumbangan dari luar negeri (1), remitansi pekerja migran Indonesia di luar negeri (3), dan belanja wisatawan/tamu asing di Indonesia (5) mendatangkan arus masuk valuta asing (sumber devisa).",
        "Sebaliknya, membayar tenaga ahli asing (2) dan memberi pinjaman ke luar negeri (4) justru mengeluarkan valas dari Indonesia (penggunaan devisa).",
        "Maka kombinasi yang benar adalah (1), (3), dan (5)."
      ],
      "explanation": "Hibah/sumbangan dari luar negeri (1), remitansi pekerja migran Indonesia di luar negeri (3), dan belanja wisatawan/tamu asing di Indonesia (5) mendatangkan arus masuk valuta asing (sumber devisa). Sebaliknya, membayar tenaga ahli asing (2) dan memberi pinjaman ke luar negeri (4) justru mengeluarkan valas dari Indonesia (penggunaan devisa). Maka kombinasi yang benar adalah (1), (3), dan (5).",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 13,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-14",
      "conceptKey": "osn:k:2024:internasional-hambatan-perdagangan-fta",
      "grade": 11,
      "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
      "subchapter_code": "11.04.01",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 14)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "id",
      "prompt": "Berikut adalah contoh penerapan hambatan perdagangan internasional, KECUALI...",
      "options": [
        "Pemerintah memberikan subsidi pada perusahaan mobil dalam negeri supaya harganya bisa bersaing dengan mobil asing",
        "Adanya standar makanan yang layak diimpor hanya yang sudah lolos uji pangan organik",
        "Setiap handphone yang masuk ke negara tersebut dikenakan pajak 25%",
        "Pemerintah membuka Free Trade Area bersama negara-negara lain",
        "Sepeda motor yang masuk ke Indonesia hanya dibatasi 100.000 unit per tahun"
      ],
      "answerIndex": 3,
      "formulaHint": "Hambatan perdagangan mencakup tarif (bea masuk) dan non-tarif (kuota, subsidi domestik, standar teknis ketat); Free Trade Area justru menghapus hambatan tarif antaranggota.",
      "solution": [
        "Pajak impor 25% adalah hambatan tarif; pembatasan 100.000 unit adalah kuota impor; subsidi domestik dan standar uji pangan organik ketat merupakan hambatan non-tarif.",
        "Sebaliknya, membuka Free Trade Area (kawasan perdagangan bebas) bertujuan menurunkan atau menghapus tarif serta memperlancar perdagangan antarnegara anggota.",
        "Jadi pengecualiannya adalah membuka Free Trade Area bersama negara-negara lain."
      ],
      "explanation": "Pajak impor 25% adalah hambatan tarif; pembatasan 100.000 unit adalah kuota impor; subsidi domestik dan standar uji pangan organik ketat merupakan hambatan non-tarif. Sebaliknya, membuka Free Trade Area (kawasan perdagangan bebas) bertujuan menurunkan atau menghapus tarif serta memperlancar perdagangan antarnegara anggota. Jadi pengecualiannya adalah membuka Free Trade Area bersama negara-negara lain.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 14,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-15",
      "conceptKey": "osn:k:2024:internasional-keunggulan-komparatif-ricardo",
      "grade": 11,
      "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
      "subchapter_code": "11.04.01",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 15)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C2",
      "language": "id",
      "prompt": "Walaupun suatu negara tidak memiliki kelebihan apapun dalam memproduksi suatu barang, negara tersebut tetap lebih untung ketika berdagang dengan negara lain, dikarenakan faktor... pada teori... yang dikemukakan oleh...",
      "options": [
        "Opportunity cost, Comparative advantage, David Ricardo",
        "Endowment, Comparative advantage, David Ricardo",
        "Endowment, Comparative advantage, Adam Smith",
        "Opportunity cost, Absolute advantage, Adam Smith",
        "Endowment, Absolute advantage, Adam Smith"
      ],
      "answerIndex": 0,
      "formulaHint": "David Ricardo merumuskan Teori Keunggulan Komparatif berdasarkan perbedaan biaya peluang (opportunity cost) antarnegara.",
      "solution": [
        "Teori Keunggulan Absolut (Adam Smith) mensyaratkan tiap negara unggul mutlak di minimal satu barang.",
        "David Ricardo menyempurnakannya lewat Teori Keunggulan Komparatif (Comparative Advantage): selama biaya peluang (opportunity cost) produksi antarnegara berbeda, kedua negara tetap memperoleh keuntungan perdagangan lewat spesialisasi.",
        "Maka pasangan istilah yang tepat adalah Opportunity cost, Comparative advantage, David Ricardo."
      ],
      "explanation": "Teori Keunggulan Absolut (Adam Smith) mensyaratkan tiap negara unggul mutlak di minimal satu barang. David Ricardo menyempurnakannya lewat Teori Keunggulan Komparatif (Comparative Advantage): selama biaya peluang (opportunity cost) produksi antarnegara berbeda, kedua negara tetap memperoleh keuntungan perdagangan lewat spesialisasi. Maka pasangan istilah yang tepat adalah Opportunity cost, Comparative advantage, David Ricardo.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 15,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-17",
      "conceptKey": "osn:k:2024:makro-inflasi-majemuk-belanja",
      "grade": 11,
      "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
      "subchapter_code": "11.02.01",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 17)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Today, a consumer spends an average of $150 per week on groceries for his family. If the inflation rate is 3% (per year), how much will it cost this consumer to purchase the same amount of groceries in 5 years?",
      "translationId": "Saat ini seorang konsumen membelanjakan rata-rata $150 per minggu untuk bahan pangan. Jika laju inflasi 3% per tahun, berapa biaya yang dibutuhkan 5 tahun mendatang untuk membeli jumlah bahan pangan yang sama?",
      "options": [
        "172,99",
        "150",
        "173,89",
        "172,5",
        "154,5"
      ],
      "answerIndex": 2,
      "formulaHint": "Nilai Masa Depan dengan inflasi majemuk: FV = PV x (1 + i)^n.",
      "solution": [
        "Gunakan rumus kenaikan harga majemuk: Biaya_5 = $150 x (1 + 0,03)^5.",
        "Hitung faktor majemuk: (1,03)^5 = 1,1592740743.",
        "Kalikan dengan $150: $150 x 1,159274 = $173,8911, dibulatkan menjadi $173,89."
      ],
      "explanation": "Gunakan rumus kenaikan harga majemuk: Biaya_5 = $150 x (1 + 0,03)^5. Hitung faktor majemuk: (1,03)^5 = 1,1592740743. Kalikan dengan $150: $150 x 1,159274 = $173,8911, dibulatkan menjadi $173,89.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 17,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-24",
      "conceptKey": "osn:k:2024:mikro-kendala-anggaran-perjalanan",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 24)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A family on a trip budgets $1,338 for meals and gasoline. If the price of a meal for the family is $90 and if gasoline costs $2.80 per gallon, then how many gallons of gasoline can the family buy if they buy 13 meals?",
      "translationId": "Sebuah keluarga menganggarkan $1.338 untuk makan dan bensin. Jika harga makan $90 per kali dan bensin $2,80 per galon, berapa galon bensin yang dapat dibeli jika mereka membeli 13 kali makan?",
      "options": [
        "60",
        "58",
        "63",
        "56",
        "54"
      ],
      "answerIndex": 0,
      "formulaHint": "Persamaan garis anggaran: I = Pm x Qm + Pg x Qg.",
      "solution": [
        "Hitung total pengeluaran untuk 13 kali makan: 13 x $90 = $1.170.",
        "Hitung sisa anggaran untuk bensin: $1.338 - $1.170 = $168.",
        "Bagi sisa anggaran dengan harga bensin per galon: $168 / $2,80 = 60 galon."
      ],
      "explanation": "Hitung total pengeluaran untuk 13 kali makan: 13 x $90 = $1.170. Hitung sisa anggaran untuk bensin: $1.338 - $1.170 = $168. Bagi sisa anggaran dengan harga bensin per galon: $168 / $2,80 = 60 galon.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 24,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-25",
      "conceptKey": "osn:k:2024:mikro-biaya-variabel-rata-rata-avc",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 25)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A firm produces 100 units of output at a total cost of $1,200. If fixed costs are $100, then...",
      "translationId": "Suatu perusahaan memproduksi 100 unit output dengan biaya total $1.200. Jika biaya tetapnya $100, pernyataan mana yang benar?",
      "options": [
        "average fixed cost is $12.",
        "average variable cost is $11.",
        "average variable cost is $12.",
        "average total cost is $13.",
        "average total cost is $14."
      ],
      "answerIndex": 1,
      "formulaHint": "TC = FC + VC; AFC = FC / Q; AVC = VC / Q; ATC = TC / Q.",
      "solution": [
        "Hitung biaya variabel total (VC): VC = TC - FC = $1.200 - $100 = $1.100.",
        "Hitung biaya rata-rata untuk Q = 100 unit: AFC = $100 / 100 = $1; AVC = $1.100 / 100 = $11; ATC = $1.200 / 100 = $12.",
        "Pernyataan yang benar adalah average variable cost (AVC) sebesar $11."
      ],
      "explanation": "Hitung biaya variabel total (VC): VC = TC - FC = $1.200 - $100 = $1.100. Hitung biaya rata-rata untuk Q = 100 unit: AFC = $100 / 100 = $1; AVC = $1.100 / 100 = $11; ATC = $1.200 / 100 = $12. Pernyataan yang benar adalah average variable cost (AVC) sebesar $11.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 25,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-26",
      "conceptKey": "osn:k:2024:mikro-produk-marginal-tenaga-kerja",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 26)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Kate is a florist. Kate can arrange 15 bouquets per day. She is considering hiring her husband Amir to work for her. Together Kate and Amir can arrange 23 bouquets per day. What is Amir's marginal product?",
      "translationId": "Kate mampu merangkai 15 buket bunga per hari. Jika ia mempekerjakan Amir, keduanya bersama-sama menghasilkan 23 buket per hari. Berapakah produk marginal (MP) Amir?",
      "options": [
        "38 bouquets",
        "23 bouquets",
        "17 bouquets",
        "8 bouquets",
        "19 bouquets"
      ],
      "answerIndex": 3,
      "formulaHint": "Produk Marginal Tenaga Kerja (MPL) = delta TP / delta L.",
      "solution": [
        "Total produk awal dengan 1 pekerja (Kate) = 15 buket per hari.",
        "Total produk baru dengan 2 pekerja (Kate + Amir) = 23 buket per hari.",
        "Produk marginal Amir = 23 - 15 = 8 buket per hari."
      ],
      "explanation": "Total produk awal dengan 1 pekerja (Kate) = 15 buket per hari. Total produk baru dengan 2 pekerja (Kate + Amir) = 23 buket per hari. Produk marginal Amir = 23 - 15 = 8 buket per hari.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 26,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-27",
      "conceptKey": "osn:k:2024:mikro-monopoli-mr-kurang-dari-p",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 27)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "If a profit-maximizing monopolist faces a downward-sloping market demand curve, its...",
      "translationId": "Jika seorang monopolis pemaksimal laba menghadapi kurva permintaan pasar yang miring ke bawah, maka...",
      "options": [
        "average revenue is less than the price of the product.",
        "average revenue is less than marginal revenue.",
        "marginal revenue is less than the price of the product.",
        "marginal revenue is greater than the price of the product.",
        "average revenue is less than marginal revenue but greater than the price of the product."
      ],
      "answerIndex": 2,
      "formulaHint": "Pada kurva permintaan menurun (P = a - bQ), AR = P sedangkan MR = a - 2bQ, sehingga MR < P untuk Q > 0.",
      "solution": [
        "Untuk menjual satu unit output tambahan pada kurva permintaan miring ke bawah, monopolis (harga seragam) harus menurunkan harga seluruh unit yang dijual.",
        "Efek penurunan harga atas unit sebelumnya membuat penerimaan marginal (MR) lebih kecil daripada harga jual unit tersebut (MR < P), sedangkan penerimaan rata-rata tetap sama dengan harga (AR = P).",
        "Maka jawaban yang benar adalah marginal revenue is less than the price of the product."
      ],
      "explanation": "Untuk menjual satu unit output tambahan pada kurva permintaan miring ke bawah, monopolis (harga seragam) harus menurunkan harga seluruh unit yang dijual. Efek penurunan harga atas unit sebelumnya membuat penerimaan marginal (MR) lebih kecil daripada harga jual unit tersebut (MR < P), sedangkan penerimaan rata-rata tetap sama dengan harga (AR = P). Maka jawaban yang benar adalah marginal revenue is less than the price of the product.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 27,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-k-2024-50",
      "conceptKey": "osn:k:2024:makro-moneter-ekspansif-resesi",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas (No. 50)",
      "source_url": "https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "questionType": "pg",
      "difficulty": 4,
      "bloom_level": "C3",
      "language": "id",
      "prompt": "Dalam kondisi resesi, Bank Sentral akan melakukan kebijakan moneter..., dengan instrumen...",
      "options": [
        "Kontraksioner, menaikkan suku bunga, menaikkan cadangan bank, menjual surat berharga",
        "Ekspansioner, menurunkan suku bunga, menaikkan cadangan bank, menjual surat berharga",
        "Kontraksioner, menaikkan suku bunga, menurunkan cadangan bank, menjual surat berharga",
        "Ekspansioner, menurunkan suku bunga, menurunkan cadangan bank, membeli surat berharga",
        "Kontraksioner, menaikkan suku bunga, menaikkan cadangan bank, membeli surat berharga"
      ],
      "answerIndex": 3,
      "formulaHint": "Saat resesi -> kebijakan moneter ekspansif (menambah JUB): turunkan suku bunga acuan, turunkan GWM (cadangan bank), dan beli surat berharga (OPT).",
      "solution": [
        "Resesi ditandai oleh lesunya permintaan agregat dan produksi, sehingga bank sentral perlu mendorong likuiditas lewat kebijakan moneter ekspansioner (easy money policy).",
        "Ketiga instrumen kuantitatif ekspansioner adalah: menurunkan suku bunga acuan, menurunkan rasio giro wajib minimum (cadangan bank), dan membeli surat berharga negara di pasar terbuka.",
        "Seluruh instrumen tersebut sejalan untuk menambah jumlah uang beredar serta merangsang investasi dan konsumsi."
      ],
      "explanation": "Resesi ditandai oleh lesunya permintaan agregat dan produksi, sehingga bank sentral perlu mendorong likuiditas lewat kebijakan moneter ekspansioner (easy money policy). Ketiga instrumen kuantitatif ekspansioner adalah: menurunkan suku bunga acuan, menurunkan rasio giro wajib minimum (cadangan bank), dan membeli surat berharga negara di pasar terbuka. Seluruh instrumen tersebut sejalan untuk menambah jumlah uang beredar serta merangsang investasi dan konsumsi.",
      "level": "OSN-K",
      "year": 2024,
      "questionNumber": 50,
      "sourceName": "Naskah Resmi OSN-K Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-K_2024_FolderOSN.pdf | https://drive.google.com/file/d/1RoX7XC7FuCpO0u5h-gSqqJ3bUn88keN_/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-02",
      "conceptKey": "osn:p:2025:makro-tingkat-partisipasi-angkatan-kerja",
      "grade": 11,
      "chapter": "Bab 3: Ketenagakerjaan, Sistem Upah & Pengangguran",
      "subchapter_code": "11.01.05",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 2)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Participation rate measures labor market performance. Country X had the number of employed and unemployed people at 96.48 and 49.29 million, respectively, in 2025. Meanwhile the population of working age is 250 million. The participation rate in Country X is about...",
      "translationId": "Tingkat partisipasi angkatan kerja mengukur kinerja pasar tenaga kerja. Negara X memiliki 96,48 juta penduduk bekerja dan 49,29 juta pengangguran pada 2025, dengan penduduk usia kerja 250 juta jiwa. Berapakah tingkat partisipasi angkatan kerjanya?",
      "options": [
        "58,3%",
        "51%",
        "55%",
        "38,6%",
        "19,7%"
      ],
      "answerIndex": 0,
      "formulaHint": "TPAK (Participation Rate) = [(Bekerja + Menganggur) / Penduduk Usia Kerja] x 100%.",
      "solution": [
        "Hitung total angkatan kerja (labor force): 96,48 juta + 49,29 juta = 145,77 juta jiwa.",
        "Bagi angkatan kerja dengan penduduk usia kerja (250 juta): 145,77 / 250 = 0,58308.",
        "Nyatakan dalam persen: 58,31%, atau sekitar 58,3%."
      ],
      "explanation": "Hitung total angkatan kerja (labor force): 96,48 juta + 49,29 juta = 145,77 juta jiwa. Bagi angkatan kerja dengan penduduk usia kerja (250 juta): 145,77 / 250 = 0,58308. Nyatakan dalam persen: 58,31%, atau sekitar 58,3%.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 2,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-06",
      "conceptKey": "osn:p:2025:makro-koefisien-gini-tabel-distribusi",
      "grade": 11,
      "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
      "subchapter_code": "11.01.04",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 6)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "In country ABC, a researcher claims stark income inequality amid slums next to several skyscrapers. He uses the detailed data in the table below showing that the lowest 20% of earners make 2% of all income, while 68% of all income is earned by the richest 10%. Calculate the Gini coefficient to help decision makers reduce inequality.",
      "translationId": "Di negara ABC, peneliti menggunakan tabel distribusi pendapatan dan populasi di bawah (20% termiskin menerima 2% pendapatan dan 10% terkaya menerima 68% pendapatan). Hitung koefisien Gini negara tersebut.",
      "media": {
        "type": "table",
        "title": "The Data of (Group) Income and Population Distribution",
        "caption": "Score = Fraction of Income x (Fraction of Population + 2 x Fraction of Population That Is Richer); Gini = 1 - Sum of Scores.",
        "headers": [
          "Fraction of Income",
          "Fraction of Population",
          "Share of Population Richer",
          "Score"
        ],
        "rows": [
          [
            "0.02",
            "0.2",
            "0.8",
            "0.036"
          ],
          [
            "0.10",
            "0.4",
            "0.4",
            "0.120"
          ],
          [
            "0.20",
            "0.3",
            "0.1",
            "0.100"
          ],
          [
            "0.68",
            "0.1",
            "0.0",
            "0.068"
          ]
        ]
      },
      "options": [
        "0.676",
        "0.036",
        "0.12",
        "0.1",
        "0.068"
      ],
      "answerIndex": 0,
      "formulaHint": "Rumus trapesium Gini: G = 1 - Sum[f_income x (f_pop + 2 x f_richer)] = 1 - Sum(Score).",
      "solution": [
        "Verifikasi skor tiap kelompok dengan rumus f_income x (f_pop + 2 x f_richer): 0,02(0,2 + 1,6) = 0,036; 0,10(0,4 + 0,8) = 0,120; 0,20(0,3 + 0,2) = 0,100; 0,68(0,1 + 0) = 0,068.",
        "Jumlahkan seluruh kolom Score (mewakili 2 kali luas di bawah Kurva Lorenz): 0,036 + 0,120 + 0,100 + 0,068 = 0,324.",
        "Hitung Koefisien Gini: G = 1 - 0,324 = 0,676 (ketimpangan sangat tinggi)."
      ],
      "explanation": "Verifikasi skor tiap kelompok dengan rumus f_income x (f_pop + 2 x f_richer): 0,02(0,2 + 1,6) = 0,036; 0,10(0,4 + 0,8) = 0,120; 0,20(0,3 + 0,2) = 0,100; 0,68(0,1 + 0) = 0,068. Jumlahkan seluruh kolom Score (mewakili 2 kali luas di bawah Kurva Lorenz): 0,036 + 0,120 + 0,100 + 0,068 = 0,324. Hitung Koefisien Gini: G = 1 - 0,324 = 0,676 (ketimpangan sangat tinggi).",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 6,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-08",
      "conceptKey": "osn:p:2025:makro-pdb-riil-penurunan-nilai-uang",
      "grade": 11,
      "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
      "subchapter_code": "11.01.01",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 8)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "The total value of all consumer and government spending, investments, and exports, minus the value of imports is known as Gross Domestic Product (GDP). Nominal GDP does not adjust for inflation while Real GDP adjusts for inflation. As an illustration, country X's nominal GDP was $200 billion in 2015 and increased to approximately $300 billion by 2025. During the same timeframe, inflation diminished the relative value of the local currency by 50%. Evaluating nominal GDP alone indicates a 50% growth in the economy over the past decade. Nonetheless, the real GDP denominated in 2015 dollars would be...",
      "translationId": "PDB nominal Negara X naik dari $200 miliar (2015) menjadi $300 miliar (2025). Dalam periode yang sama, inflasi menurunkan daya beli mata uang lokal sebesar 50%. Berapakah PDB riil tahun 2025 dalam nilai dolar tahun 2015?",
      "options": [
        "$150 billion",
        "$100 billion",
        "$75 billion",
        "$50 billion",
        "$25 billion"
      ],
      "answerIndex": 0,
      "formulaHint": "Jika daya beli uang turun 50%, nilai 1 dolar tahun 2025 hanya setara 0,50 dolar tahun 2015 (deflator naik 2 kali lipat).",
      "solution": [
        "Penurunan nilai riil mata uang sebesar 50% berarti setiap $1 pada tahun 2025 hanya memiliki daya beli setara $0,50 pada harga konstan tahun 2015 (indeks harga naik dari 100 menjadi 200).",
        "Hitung PDB riil 2025 berdasarkan harga konstan 2015: $300 miliar x 0,50 = $150 miliar.",
        "Dengan demikian, secara riil output perekonomian justru mengalami kontraksi dari $200 miliar menjadi $150 miliar."
      ],
      "explanation": "Penurunan nilai riil mata uang sebesar 50% berarti setiap $1 pada tahun 2025 hanya memiliki daya beli setara $0,50 pada harga konstan tahun 2015 (indeks harga naik dari 100 menjadi 200). Hitung PDB riil 2025 berdasarkan harga konstan 2015: $300 miliar x 0,50 = $150 miliar. Dengan demikian, secara riil output perekonomian justru mengalami kontraksi dari $200 miliar menjadi $150 miliar.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 8,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-15",
      "conceptKey": "osn:p:2025:literasi-rule-of-72-pensiun",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 15)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "You receive an inheritance of $50,000 and want to invest it for your retirement in 20 years. You decide to invest it in a mutual fund that has historically returned an average of 7% per year. Using the Rule of 72, approximately how many times will your investment double, and what will its final value be? Find the closest number.",
      "translationId": "Anda menginvestasikan warisan $50.000 selama 20 tahun pada reksa dana dengan imbal hasil rata-rata 7% per tahun. Dengan Aturan 72 (Rule of 72), kira-kira berapa kali dana berlipat ganda dan berapa nilai akhirnya?",
      "options": [
        "2.5 times; $150,000",
        "3 times; $400,000",
        "2 times; $200,000",
        "3 times; $300,000",
        "2.5 times; $200,000"
      ],
      "answerIndex": 2,
      "formulaHint": "Rule of 72: Waktu penggandaan (tahun) = 72 / r(%). Nilai akhir = Modal Awal x 2^(jumlah penggandaan).",
      "solution": [
        "Hitung waktu yang dibutuhkan agar investasi berlipat dua pada return 7% per tahun: 72 / 7 = 10,29 tahun (sekitar 10 tahun).",
        "Selama horizon investasi 20 tahun, dana akan berlipat ganda sekitar 20 / 10,29 = 1,94 kali, paling dekat dengan 2 kali.",
        "Dengan 2 kali penggandaan: $50.000 x 2^2 = $50.000 x 4 = $200.000."
      ],
      "explanation": "Hitung waktu yang dibutuhkan agar investasi berlipat dua pada return 7% per tahun: 72 / 7 = 10,29 tahun (sekitar 10 tahun). Selama horizon investasi 20 tahun, dana akan berlipat ganda sekitar 20 / 10,29 = 1,94 kali, paling dekat dengan 2 kali. Dengan 2 kali penggandaan: $50.000 x 2^2 = $50.000 x 4 = $200.000.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 15,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-22",
      "conceptKey": "osn:p:2025:mikro-keseimbangan-konsumen-gossen-2",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 22)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Sarah is allocating her weekly snack budget between cookies ($2 per pack) and chips ($3 per bag). She is currently buying a quantity of each where the marginal utility of her last pack of cookies is 16 utils, and the marginal utility of her last bag of chips is 24 utils. To maximize her total utility, Sarah should:",
      "translationId": "Sarah membagi anggaran camilan untuk kukis ($2/bungkus) dan keripik ($3/kantong). Saat ini utilitas marginal kukis terakhir 16 util dan keripik terakhir 24 util. Untuk memaksimalkan utilitas total, apa yang harus dilakukan Sarah?",
      "options": [
        "Buy more cookies and fewer chips.",
        "Buy more chips and fewer cookies.",
        "Buy more of both goods.",
        "Buy fewer of both goods.",
        "Continue buying the current amounts."
      ],
      "answerIndex": 4,
      "formulaHint": "Syarat keseimbangan konsumen (Hukum Gossen II): MUx / Px = MUy / Py.",
      "solution": [
        "Hitung utilitas marginal per dolar untuk kukis: MU_cookies / P_cookies = 16 / $2 = 8 util per dolar.",
        "Hitung utilitas marginal per dolar untuk keripik: MU_chips / P_chips = 24 / $3 = 8 util per dolar.",
        "Karena MUx/Px = MUy/Py = 8, Sarah sudah mencapai kombinasi optimal sehingga sebaiknya mempertahankan jumlah pembelian saat ini."
      ],
      "explanation": "Hitung utilitas marginal per dolar untuk kukis: MU_cookies / P_cookies = 16 / $2 = 8 util per dolar. Hitung utilitas marginal per dolar untuk keripik: MU_chips / P_chips = 24 / $3 = 8 util per dolar. Karena MUx/Px = MUy/Py = 8, Sarah sudah mencapai kombinasi optimal sehingga sebaiknya mempertahankan jumlah pembelian saat ini.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 22,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-24",
      "conceptKey": "osn:p:2025:mikro-output-optimal-pps-mc",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 24)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "\"CornCo\" is a small farm operating in a perfectly competitive market for corn. The market price for corn is $5 per bushel. The farm's marginal cost of production is given by MC = 0.2Q, where Q is the number of bushels. To maximize profit, how many bushels should CornCo produce?",
      "translationId": "CornCo beroperasi di pasar persaingan sempurna dengan harga jagung $5 per gantang dan biaya marginal MC = 0,2Q. Berapa gantang jagung yang harus diproduksi untuk memaksimalkan laba?",
      "options": [
        "5",
        "10",
        "20",
        "25",
        "50"
      ],
      "answerIndex": 3,
      "formulaHint": "Di pasar persaingan sempurna, syarat laba maksimum adalah P = MC.",
      "solution": [
        "Karena CornCo adalah price taker di pasar persaingan sempurna, penerimaan marginal sama dengan harga pasar: MR = P = $5.",
        "Samakan MR = MC: 5 = 0,2Q.",
        "Selesaikan untuk Q: Q = 5 / 0,2 = 25 bushel."
      ],
      "explanation": "Karena CornCo adalah price taker di pasar persaingan sempurna, penerimaan marginal sama dengan harga pasar: MR = P = $5. Samakan MR = MC: 5 = 0,2Q. Selesaikan untuk Q: Q = 5 / 0,2 = 25 bushel.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 24,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-26",
      "conceptKey": "osn:p:2025:mikro-harga-laba-maksimum-monopoli",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 26)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "A monopolist faces a market demand curve given by P = 100 - Q and has a constant marginal cost (MC) of $20. Its marginal revenue is MR = 100 - 2Q. What is the monopolist's profit-maximizing price?",
      "translationId": "Seorang monopolis menghadapi kurva permintaan P = 100 - Q, MR = 100 - 2Q, dan biaya marginal konstan MC = $20. Berapakah harga jual yang memaksimalkan laba?",
      "options": [
        "$20",
        "$40",
        "$60",
        "$70",
        "$80"
      ],
      "answerIndex": 2,
      "formulaHint": "Cari Q* dari MR = MC, lalu substitusikan Q* ke kurva permintaan P = 100 - Q untuk mendapatkan harga monopoli P*.",
      "solution": [
        "Gunakan syarat laba maksimum monopoli MR = MC: 100 - 2Q = 20.",
        "Hitung kuantitas optimal: 2Q = 80, sehingga Q* = 40 unit.",
        "Substitusikan Q* = 40 ke fungsi permintaan: P* = 100 - 40 = $60."
      ],
      "explanation": "Gunakan syarat laba maksimum monopoli MR = MC: 100 - 2Q = 20. Hitung kuantitas optimal: 2Q = 80, sehingga Q* = 40 unit. Substitusikan Q* = 40 ke fungsi permintaan: P* = 100 - 40 = $60.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 26,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-32",
      "conceptKey": "osn:p:2025:mikro-surplus-konsumen-kopi-premium",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 32)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Consider the market for premium coffee, where the demand is described by the equation P = 80 - 2Q and the supply is described by P = 20 + Q. The market reaches equilibrium. What is the value of the consumer surplus?",
      "translationId": "Pasar kopi premium memiliki fungsi permintaan P = 80 - 2Q dan penawaran P = 20 + Q. Pada titik keseimbangan pasar, berapakah besar surplus konsumen?",
      "options": [
        "$200",
        "$400",
        "$600",
        "$800",
        "$1,200"
      ],
      "answerIndex": 1,
      "formulaHint": "Surplus Konsumen = 1/2 x (P_max_demand - Pe) x Qe.",
      "solution": [
        "Cari titik keseimbangan (Pd = Ps): 80 - 2Q = 20 + Q -> 3Q = 60 -> Qe = 20 unit.",
        "Hitung harga keseimbangan: Pe = 20 + 20 = $40. Titik potong harga tertinggi kurva permintaan saat Q = 0 adalah P_max = $80.",
        "Hitung luas segitiga surplus konsumen: CS = 1/2 x ($80 - $40) x 20 = 1/2 x 40 x 20 = $400."
      ],
      "explanation": "Cari titik keseimbangan (Pd = Ps): 80 - 2Q = 20 + Q -> 3Q = 60 -> Qe = 20 unit. Hitung harga keseimbangan: Pe = 20 + 20 = $40. Titik potong harga tertinggi kurva permintaan saat Q = 0 adalah P_max = $80. Hitung luas segitiga surplus konsumen: CS = 1/2 x ($80 - $40) x 20 = 1/2 x 40 x 20 = $400.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 32,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-33",
      "conceptKey": "osn:p:2025:mikro-deadweight-loss-pajak-ban",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 33)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "In the market for bicycle tires, the equilibrium price is $20 and the equilibrium quantity is 1,000 tires per month. The government imposes a $3 per-unit tax on sellers. After the tax, the quantity sold drops to 800 tires. What is the deadweight loss (DWL) created by this tax?",
      "translationId": "Di pasar ban sepeda, keseimbangan awal adalah P = $20 dan Q = 1.000 unit/bulan. Pemerintah mengenakan pajak $3 per unit kepada penjual sehingga volume terjual turun menjadi 800 unit. Berapakah deadweight loss (DWL) akibat pajak tersebut?",
      "options": [
        "$150",
        "$300",
        "$600",
        "$2,400",
        "$3,000"
      ],
      "answerIndex": 1,
      "formulaHint": "Deadweight Loss (DWL) pajak spesifik = 1/2 x Tarif Pajak (t) x Penurunan Kuantitas (Q_awal - Q_akhir).",
      "solution": [
        "Identifikasi tarif pajak per unit t = $3 dan penurunan kuantitas transaksi delta Q = 1.000 - 800 = 200 unit.",
        "Hitung luas segitiga beban baku (deadweight loss): DWL = 1/2 x $3 x 200.",
        "Hasil: DWL = $300 per bulan."
      ],
      "explanation": "Identifikasi tarif pajak per unit t = $3 dan penurunan kuantitas transaksi delta Q = 1.000 - 800 = 200 unit. Hitung luas segitiga beban baku (deadweight loss): DWL = 1/2 x $3 x 200. Hasil: DWL = $300 per bulan.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 33,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2025-37",
      "conceptKey": "osn:p:2025:literasi-total-return-saham-dividen",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas (No. 37)",
      "source_url": "https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Mr. Miftah purchased 100 shares of a company, PT. XYZ, for Rp6,500 per share. Over the course of the year, PT. XYZ paid a total dividend of Rp250 per share. At the end of the year, Mr. Miftah sold all his shares for Rp7,200 per share. What is the total profit Mr. Miftah earned from this investment?",
      "translationId": "Pak Miftah membeli 100 lembar saham PT XYZ seharga Rp6.500/lembar, menerima dividen Rp250/lembar sepanjang tahun, lalu menjual seluruh sahamnya seharga Rp7.200/lembar. Berapakah total keuntungan investasinya?",
      "options": [
        "Rp70,000",
        "Rp25,000",
        "Rp95,000",
        "Rp105,000",
        "Rp120,000"
      ],
      "answerIndex": 2,
      "formulaHint": "Total Keuntungan Saham = Capital Gain + Total Dividen = Jumlah Saham x [(Harga Jual - Harga Beli) + Dividen per lembar].",
      "solution": [
        "Hitung capital gain per lembar: Rp7.200 - Rp6.500 = Rp700, sehingga total capital gain = 100 x Rp700 = Rp70.000.",
        "Hitung total pendapatan dividen: 100 x Rp250 = Rp25.000.",
        "Jumlahkan keduanya: Total keuntungan = Rp70.000 + Rp25.000 = Rp95.000."
      ],
      "explanation": "Hitung capital gain per lembar: Rp7.200 - Rp6.500 = Rp700, sehingga total capital gain = 100 x Rp700 = Rp70.000. Hitung total pendapatan dividen: 100 x Rp250 = Rp25.000. Jumlahkan keduanya: Total keuntungan = Rp70.000 + Rp25.000 = Rp95.000.",
      "level": "OSN-P",
      "year": 2025,
      "questionNumber": 37,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2025_FolderOSN.pdf | https://drive.google.com/file/d/1M8vJhJY1NTnMeW_a2NSwdBuv6g_6Il1B/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-10",
      "conceptKey": "osn:p:2024:mikro-pajak-pigouvian-eksternalitas-negatif",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 10)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Suppose that electricity producers create a negative externality equal to $5 per unit. Further suppose that the government imposes a $5 per-unit tax on the producers. What is the relationship between the after-tax equilibrium quantity and the socially optimal quantity of electricity to be produced?",
      "translationId": "Produsen listrik menimbulkan eksternalitas negatif sebesar $5 per unit dan pemerintah mengenakan pajak korektif $5 per unit kepada produsen. Bagaimana hubungan kuantitas keseimbangan setelah pajak terhadap kuantitas optimal secara sosial?",
      "options": [
        "They are equal.",
        "The after-tax equilibrium quantity is greater than the socially optimal quantity.",
        "The after-tax equilibrium quantity is less than the socially optimal quantity.",
        "The after-tax equilibrium quantity is greater than the socially optimal quantity, but its price is higher than before.",
        "The after-tax equilibrium quantity is less than the socially optimal quantity, but its price is higher than before."
      ],
      "answerIndex": 0,
      "formulaHint": "Pajak Pigouvian tepat sebesar biaya marginal eksternal (t = MEC) menggeser kurva penawaran swasta (MPC + t) hingga berimpit dengan kurva biaya sosial (MSC).",
      "solution": [
        "Biaya sosial marginal adalah jumlah biaya swasta dan biaya eksternal: MSC = MPC + $5.",
        "Pajak korektif (Pigouvian tax) sebesar $5 per unit menginternalisasi seluruh eksternalitas negatif sehingga biaya marginal produsen setelah pajak tepat sama dengan MSC.",
        "Akibatnya, kuantitas keseimbangan pasar setelah pajak tepat sama dengan kuantitas optimal secara sosial (they are equal)."
      ],
      "explanation": "Biaya sosial marginal adalah jumlah biaya swasta dan biaya eksternal: MSC = MPC + $5. Pajak korektif (Pigouvian tax) sebesar $5 per unit menginternalisasi seluruh eksternalitas negatif sehingga biaya marginal produsen setelah pajak tepat sama dengan MSC. Akibatnya, kuantitas keseimbangan pasar setelah pajak tepat sama dengan kuantitas optimal secara sosial (they are equal).",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 10,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-11",
      "conceptKey": "osn:p:2024:mikro-teorema-coase-negosiasi",
      "grade": 10,
      "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
      "subchapter_code": "10.01.05",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 11)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Eri and Arsan are roommates. Eri assigns a Rp50,000.00 value to smoking cigarettes. Arsan values smoke-free air at Rp30,000.00. Which of the following scenarios is a successful example of the Coase theorem?",
      "translationId": "Eri dan Arsan teman sekamar. Eri menilai kepuasan merokok Rp50.000, sedangkan Arsan menilai udara bebas asap Rp30.000. Skenario mana yang merupakan penerapan berhasil dari Teorema Coase?",
      "options": [
        "Arsan offers Eri Rp40,000.00 not to smoke. Eri accepts and does not smoke.",
        "Eri pays Arsan Rp45,000.00 so that Eri can smoke.",
        "Eri pays Hannah Rp25,000.00 so that Eri can smoke.",
        "Arsan offers Eri Rp30,000.00 not to smoke. Eri accepts and does not smoke.",
        "Arsan asks Eri to pay Rp80,000.00 to smoke. Eri agrees and pays Arsan Rp80,000."
      ],
      "answerIndex": 1,
      "formulaHint": "Teorema Coase menghasilkan alokasi efisien (pihak dengan valuasi lebih tinggi menjalankan aktivitasnya) lewat kompensasi di antara dua valuasi (Rp30.000 < kompensasi < Rp50.000).",
      "solution": [
        "Manfaat Eri merokok (Rp50.000) lebih besar daripada kerugian Arsan akibat asap rokok (Rp30.000), sehingga hasil yang efisien secara sosial adalah Eri tetap merokok.",
        "Jika Arsan memiliki hak atas udara bersih, Eri dapat menawarkan kompensasi di antara Rp30.000 dan Rp50.000 agar keduanya sama-sama untung.",
        "Dengan Eri membayar Arsan Rp45.000: Eri mendapat surplus bersih Rp5.000 (Rp50.000 - Rp45.000) dan Arsan mendapat surplus bersih Rp15.000 (Rp45.000 - Rp30.000)."
      ],
      "explanation": "Manfaat Eri merokok (Rp50.000) lebih besar daripada kerugian Arsan akibat asap rokok (Rp30.000), sehingga hasil yang efisien secara sosial adalah Eri tetap merokok. Jika Arsan memiliki hak atas udara bersih, Eri dapat menawarkan kompensasi di antara Rp30.000 dan Rp50.000 agar keduanya sama-sama untung. Dengan Eri membayar Arsan Rp45.000: Eri mendapat surplus bersih Rp5.000 (Rp50.000 - Rp45.000) dan Arsan mendapat surplus bersih Rp15.000 (Rp45.000 - Rp30.000).",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 11,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-13",
      "conceptKey": "osn:p:2024:mikro-klasifikasi-barang-tol-macet",
      "grade": 10,
      "chapter": "Bab 2: Masalah Pokok Ekonomi & Sistem Ekonomi",
      "subchapter_code": "10.01.05",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 13)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Cipularang is a tolled freeway running through the province of Jawa Barat. Drivers must pay tolls at various points along the Cipularang based on the distance they traveled on the freeway. Suppose that despite the tolls, many drivers use the Cipularang causing traffic to slow during peak times. What type of good would the Cipularang be classified as in this case?",
      "translationId": "Jalan Tol Cipularang memungut tarif berdasarkan jarak tempuh dan tetap macet saat jam sibuk. Dalam kondisi tersebut, termasuk kategori barang apakah Tol Cipularang?",
      "options": [
        "Private good",
        "Club good",
        "Common resource",
        "Public good",
        "Semi public good"
      ],
      "answerIndex": 0,
      "formulaHint": "Matriks 4 jenis barang: Excludable + Rival = Private Good; Excludable + Non-rival = Club Good; Non-excludable + Rival = Common Resource; Non-excludable + Non-rival = Public Good.",
      "solution": [
        "Karena pengemudi wajib membayar tarif tol untuk mengaksesnya, jalan tol bersifat excludable (dapat dikecualikan bagi yang tidak membayar).",
        "Karena terjadi kemacetan pada jam sibuk, masuknya satu kendaraan tambahan mengurangi kecepatan dan kenyamanan pengguna lain, sehingga bersifat rival in consumption.",
        "Barang yang sekaligus excludable dan rival diklasifikasikan sebagai private good."
      ],
      "explanation": "Karena pengemudi wajib membayar tarif tol untuk mengaksesnya, jalan tol bersifat excludable (dapat dikecualikan bagi yang tidak membayar). Karena terjadi kemacetan pada jam sibuk, masuknya satu kendaraan tambahan mengurangi kecepatan dan kenyamanan pengguna lain, sehingga bersifat rival in consumption. Barang yang sekaligus excludable dan rival diklasifikasikan sebagai private good.",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 13,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-18",
      "conceptKey": "osn:p:2024:mikro-monopoli-alamiah-downward-atc",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 18)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "PT Trendihom adalah satu-satunya perusahaan yang menyediakan jasa internet di negara Plus62. Perusahaan ini bersifat monopoli alamiah ketika...",
      "options": [
        "biaya marjinal selalu melebihi biaya total rata-ratanya.",
        "kurva biaya totalnya berbentuk horizontal.",
        "kurva biaya totalnya berbentuk huruf U.",
        "kurva biaya total rata-ratanya berbentuk downward sloping.",
        "kurva biaya marjinal selalu berada di atas kurva biaya total rata-ratanya."
      ],
      "answerIndex": 3,
      "formulaHint": "Monopoli alamiah (natural monopoly) terjadi saat terdapat skala ekonomi terus-menerus pada seluruh rentang permintaan pasar sehingga kurva ATC terus menurun (downward sloping).",
      "solution": [
        "Monopoli alamiah muncul pada industri berbiaya tetap sangat besar (seperti jaringan internet, listrik, air) di mana satu perusahaan dapat melayani seluruh pasar dengan biaya rata-rata lebih rendah dibandingkan dua atau lebih perusahaan.",
        "Kondisi skala ekonomi yang dominan tersebut dicerminkan oleh kurva biaya total rata-rata (ATC) yang terus menurun (downward sloping) sepanjang rentang output pasar.",
        "Selama ATC terus menurun, biaya marginal (MC) berada di bawah ATC."
      ],
      "explanation": "Monopoli alamiah muncul pada industri berbiaya tetap sangat besar (seperti jaringan internet, listrik, air) di mana satu perusahaan dapat melayani seluruh pasar dengan biaya rata-rata lebih rendah dibandingkan dua atau lebih perusahaan. Kondisi skala ekonomi yang dominan tersebut dicerminkan oleh kurva biaya total rata-rata (ATC) yang terus menurun (downward sloping) sepanjang rentang output pasar. Selama ATC terus menurun, biaya marginal (MC) berada di bawah ATC.",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 18,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-24",
      "conceptKey": "osn:p:2024:literasi-bunga-majemuk-kartu-kredit",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 24)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "A college student buys a $1,500 laptop using a credit card that charges 15%. The student goes through four years of college and waits an additional year in his new job before paying off the debt. How much is the cost of the laptop by this time approximately?",
      "translationId": "Seorang mahasiswa membeli laptop $1.500 dengan kartu kredit berbunga 15% per tahun dan baru melunasinya setelah 4 tahun kuliah ditambah 1 tahun bekerja (total 5 tahun). Kira-kira berapa total biaya laptop tersebut?",
      "options": [
        "1750",
        "2250",
        "2500",
        "2750",
        "3000"
      ],
      "answerIndex": 4,
      "formulaHint": "Bunga majemuk tahunan: FV = PV x (1 + r)^n dengan n = 4 + 1 = 5 tahun.",
      "solution": [
        "Total jangka waktu pinjaman n = 4 tahun kuliah + 1 tahun kerja = 5 tahun dengan bunga r = 15% per tahun.",
        "Hitung nilai utang akhir: FV = $1.500 x (1 + 0,15)^5 = $1.500 x 2,011357 = $3.017,04.",
        "Nilai pendekatan terdekat dari opsi yang tersedia adalah $3.000."
      ],
      "explanation": "Total jangka waktu pinjaman n = 4 tahun kuliah + 1 tahun kerja = 5 tahun dengan bunga r = 15% per tahun. Hitung nilai utang akhir: FV = $1.500 x (1 + 0,15)^5 = $1.500 x 2,011357 = $3.017,04. Nilai pendekatan terdekat dari opsi yang tersedia adalah $3.000.",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 24,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-27",
      "conceptKey": "osn:p:2024:makro-kebijakan-makroprudensial-sistemik",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 27)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Dengan karakteristik sistem keuangan yang bersifat interconnectedness, institusi yang bersifat too-big-to-fail, dan common risk factor, dapat disimpulkan bahwa dalam rangka menjaga stabilitas sistem keuangan, diperlukan suatu pendekatan pengaturan dan pengawasan yang lebih bersifat agregat, berorientasi pada sistem, dan memandang semua elemen dalam sistem keuangan sebagai satu kesatuan yang saling terkait satu dengan yang lain, serta mengerti dan waspada akan adanya potensi risiko sistemik. Pendekatan ini dapat diakomodasi oleh kebijakan...",
      "options": [
        "Mikroprudensial",
        "Makroprudensial",
        "Moneter",
        "Fiskal",
        "Semua benar"
      ],
      "answerIndex": 1,
      "formulaHint": "Mikroprudensial (OJK) fokus pada kesehatan institusi individual; Makroprudensial (Bank Indonesia) fokus pada stabilitas sistem keuangan secara agregat dan mitigasi risiko sistemik.",
      "solution": [
        "Risiko sistemik muncul dari keterkaitan antarlembaga keuangan (interconnectedness) dan lembaga berukuran besar (too-big-to-fail).",
        "Pendekatan pengawasan yang memandang sistem keuangan secara keseluruhan dan mencegah penularan risiko sistemik adalah kebijakan makroprudensial (kewenangan Bank Indonesia).",
        "Sebaliknya, kebijakan mikroprudensial berfokus pada kesehatan masing-masing lembaga jasa keuangan secara individual."
      ],
      "explanation": "Risiko sistemik muncul dari keterkaitan antarlembaga keuangan (interconnectedness) dan lembaga berukuran besar (too-big-to-fail). Pendekatan pengawasan yang memandang sistem keuangan secara keseluruhan dan mencegah penularan risiko sistemik adalah kebijakan makroprudensial (kewenangan Bank Indonesia). Sebaliknya, kebijakan mikroprudensial berfokus pada kesehatan masing-masing lembaga jasa keuangan secara individual.",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 27,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2024-42",
      "conceptKey": "osn:p:2024:literasi-profit-bunga-majemuk-fulan",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas (No. 42)",
      "source_url": "https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Fulan menginvestasikan modal senilai Rp21 juta dengan suku bunga 15% per tahun. Berapa besaran profit yang diterima dengan sistem bunga Compound Interest saat 5 tahun kemudian?",
      "options": [
        "42,24 juta",
        "44,38 juta",
        "21,24 juta",
        "36,75 juta",
        "15,75 juta"
      ],
      "answerIndex": 2,
      "formulaHint": "Perhatikan yang ditanya adalah PROFIT (bunga bersih = FV - Modal Awal), bukan nilai akhir FV!",
      "solution": [
        "Hitung nilai akhir investasi setelah 5 tahun: FV = Rp21 juta x (1,15)^5 = Rp21 juta x 2,011357 = Rp42,2385 juta (sekitar Rp42,24 juta).",
        "Hati-hati terhadap jebakan soal: yang ditanyakan adalah besaran profit (keuntungan bunga), bukan saldo total akhir.",
        "Profit = FV - Modal Awal = Rp42,24 juta - Rp21 juta = Rp21,24 juta."
      ],
      "explanation": "Hitung nilai akhir investasi setelah 5 tahun: FV = Rp21 juta x (1,15)^5 = Rp21 juta x 2,011357 = Rp42,2385 juta (sekitar Rp42,24 juta). Hati-hati terhadap jebakan soal: yang ditanyakan adalah besaran profit (keuntungan bunga), bukan saldo total akhir. Profit = FV - Modal Awal = Rp42,24 juta - Rp21 juta = Rp21,24 juta.",
      "level": "OSN-P",
      "year": 2024,
      "questionNumber": 42,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_Ekonomi_2024_FolderOSN.pdf | https://drive.google.com/file/d/1xSiROW07476hN9IlWdY4E3mxhIDDeVD5/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2023-02",
      "conceptKey": "osn:p:2023:makro-konversi-ni-ke-gnp",
      "grade": 11,
      "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
      "subchapter_code": "11.01.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 2)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Suppose national income of a country is as much as $400,000 billion. Depreciation of fixed productive assets costs $20,000 billion. The government earns $40,000 billion direct taxes and $50,000 billion indirect taxes. The GNP of this country is...",
      "translationId": "Diketahui Pendapatan Nasional (NI) sebesar $400.000 miliar, penyusutan $20.000 miliar, pajak langsung $40.000 miliar, dan pajak tidak langsung $50.000 miliar. Berapakah PNB (GNP) negara tersebut?",
      "options": [
        "$330,000 billion",
        "$430,000 billion",
        "$460,000 billion",
        "$470,000 billion",
        "$510,000 billion"
      ],
      "answerIndex": 3,
      "formulaHint": "NNI = NNP - Pajak Tidak Langsung; NNP = GNP - Penyusutan. Maka GNP = NI + Pajak Tidak Langsung + Penyusutan (pajak langsung tidak dimasukkan).",
      "solution": [
        "Dari urutan turunan pendapatan nasional: GNP - Penyusutan = NNP, dan NNP - Pajak Tidak Langsung = NI (NNI).",
        "Balikkan rumus untuk mencari GNP: GNP = NI + Pajak Tidak Langsung + Penyusutan.",
        "Hitung: GNP = $400.000 + $50.000 + $20.000 = $470.000 miliar (pajak langsung hanya dipakai saat menurunkan PI ke DI)."
      ],
      "explanation": "Dari urutan turunan pendapatan nasional: GNP - Penyusutan = NNP, dan NNP - Pajak Tidak Langsung = NI (NNI). Balikkan rumus untuk mencari GNP: GNP = NI + Pajak Tidak Langsung + Penyusutan. Hitung: GNP = $400.000 + $50.000 + $20.000 = $470.000 miliar (pajak langsung hanya dipakai saat menurunkan PI ke DI).",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 2,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2023-06",
      "conceptKey": "osn:p:2023:mikro-surplus-konsumen-tiket-konser",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 6)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C3",
      "language": "en",
      "prompt": "Assume a consumer values 2 tickets for a Coldplay concert at Rp1.000.000,00 for the first ticket and Rp500.000,00 for the second. But he purchases both at the same price Rp250.000,00 for each. What is the consumer's surplus?",
      "translationId": "Seorang konsumen menilai tiket konser pertama sebesar Rp1.000.000 dan tiket kedua Rp500.000, lalu membeli keduanya seharga Rp250.000 per tiket. Berapakah total surplus konsumennya?",
      "options": [
        "Rp500.000,00",
        "Rp750.000,00",
        "Rp1.000.000,00",
        "Rp1.250.000,00",
        "Rp1.750.000,00"
      ],
      "answerIndex": 2,
      "formulaHint": "Surplus Konsumen = Jumlah (Willingness to Pay - Harga yang Dibayar) untuk seluruh unit yang dibeli.",
      "solution": [
        "Surplus tiket pertama: Rp1.000.000 - Rp250.000 = Rp750.000.",
        "Surplus tiket kedua: Rp500.000 - Rp250.000 = Rp250.000.",
        "Total surplus konsumen: Rp750.000 + Rp250.000 = Rp1.000.000,00."
      ],
      "explanation": "Surplus tiket pertama: Rp1.000.000 - Rp250.000 = Rp750.000. Surplus tiket kedua: Rp500.000 - Rp250.000 = Rp250.000. Total surplus konsumen: Rp750.000 + Rp250.000 = Rp1.000.000,00.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 6,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2023-07",
      "conceptKey": "osn:p:2023:makro-fungsi-konsumsi-tabungan-yd",
      "grade": 11,
      "chapter": "Bab 1: Pendapatan Nasional & Kesenjangan Ekonomi",
      "subchapter_code": "11.01.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 7)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Suppose a households' consumption expenditure (C) is shown by C = 300 + 0.80Yd, wherein Yd denotes disposable income. If the country's national income (Y) equals 4,000 and there are taxes (Tx) as much as 500, then the households' savings (S) will be...",
      "translationId": "Fungsi konsumsi rumah tangga adalah C = 300 + 0,80Yd. Jika pendapatan nasional Y = 4.000 dan pajak Tx = 500, berapakah besar tabungan rumah tangga (S)?",
      "options": [
        "400",
        "700",
        "2,500",
        "3,100",
        "3,500"
      ],
      "answerIndex": 0,
      "formulaHint": "Yd = Y - Tx; S = Yd - C = -300 + 0,20Yd.",
      "solution": [
        "Hitung pendapatan disposabel (Yd): Yd = Y - Tx = 4.000 - 500 = 3.500.",
        "Hitung konsumsi (C): C = 300 + 0,80(3.500) = 300 + 2.800 = 3.100.",
        "Hitung tabungan rumah tangga (S): S = Yd - C = 3.500 - 3.100 = 400 (atau S = -300 + 0,20 x 3.500 = 400)."
      ],
      "explanation": "Hitung pendapatan disposabel (Yd): Yd = Y - Tx = 4.000 - 500 = 3.500. Hitung konsumsi (C): C = 300 + 0,80(3.500) = 300 + 2.800 = 3.100. Hitung tabungan rumah tangga (S): S = Yd - C = 3.500 - 3.100 = 400 (atau S = -300 + 0,20 x 3.500 = 400).",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 7,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2023-13",
      "conceptKey": "osn:p:2023:mikro-keputusan-marginal-maskapai",
      "grade": 10,
      "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
      "subchapter_code": "10.01.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 13)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Maskapai Jaya Udara melayani penerbangan antara Jakarta dan Kuala Lumpur menggunakan pesawat dengan kapasitas 200 tempat duduk. Setiap penerbangan rute tersebut memiliki biaya total sebesar $15.000 dan biaya marginal sebesar $100. Pada salah satu jadwal pemberangkatan masih tersedia 30 kursi kosong. Jika seorang calon penumpang bersedia membayar (willingness to pay) sebesar $120, yang harus dilakukan maskapai Jaya Udara adalah...",
      "options": [
        "menjual tiket kepada penumpang tersebut karena manfaat marginal lebih tinggi dari biaya marginal",
        "menjual tiket kepada penumpang tersebut karena manfaat marginal lebih rendah dari biaya rata-rata",
        "tidak menjual tiket kepada penumpang tersebut karena manfaat marginal lebih rendah dari biaya total",
        "tidak menjual tiket kepada penumpang tersebut karena manfaat marginal lebih rendah dari biaya rata-rata",
        "tidak menjual tiket kepada penumpang tersebut karena biaya marginal lebih rendah dari biaya rata-rata"
      ],
      "answerIndex": 0,
      "formulaHint": "Prinsip berpikir di batas marginal (thinking at the margin): ambil tindakan jika Manfaat Marginal (MB) > Biaya Marginal (MC), abaikan sunk cost atau biaya rata-rata.",
      "solution": [
        "Biaya total $15.000 (rata-rata $75/kursi untuk kapasitas 200 kursi) sudah keluar untuk mengoperasikan penerbangan tersebut, sementara 30 kursi masih kosong.",
        "Menambah 1 penumpang hanya menimbulkan biaya marginal (MC) sebesar $100, sedangkan calon penumpang bersedia membayar (manfaat marginal / MB) sebesar $120.",
        "Karena MB ($120) > MC ($100), menjual tiket memberi tambahan kontribusi laba sebesar $20 bagi maskapai."
      ],
      "explanation": "Biaya total $15.000 (rata-rata $75/kursi untuk kapasitas 200 kursi) sudah keluar untuk mengoperasikan penerbangan tersebut, sementara 30 kursi masih kosong. Menambah 1 penumpang hanya menimbulkan biaya marginal (MC) sebesar $100, sedangkan calon penumpang bersedia membayar (manfaat marginal / MB) sebesar $120. Karena MB ($120) > MC ($100), menjual tiket memberi tambahan kontribusi laba sebesar $20 bagi maskapai.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 13,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "computed_verified"
    },
    {
      "id": "osn-p-2023-23",
      "conceptKey": "osn:p:2023:akuntansi-laba-bersih-usaha-donat",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Akuntansi & Analisis Keuangan",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 23)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Prama meminjam uang sebesar Rp40.000.000,00 dari suatu bank dengan bunga 5% per tahun untuk membuka usaha donat. Prama harus membayar biaya tetap sebesar Rp10.000.000,00 dan biaya variabel total sebesar Rp25.000.000,00 per tahun. Pada tahun 2022, dengan harga Rp2.000,00 per donat, Prama berhasil menjual 40.000 donat. Berapa keuntungan yang diperoleh Prama pada tahun 2022?",
      "options": [
        "Rp80.000.000,00",
        "Rp70.000.000,00",
        "Rp55.000.000,00",
        "Rp45.000.000,00",
        "Rp43.000.000,00"
      ],
      "answerIndex": 4,
      "formulaHint": "Laba = Total Penerimaan (P x Q) - (Biaya Tetap + Biaya Variabel + Beban Bunga Pinjaman).",
      "solution": [
        "Hitung total penerimaan (TR): 40.000 donat x Rp2.000 = Rp80.000.000.",
        "Hitung beban bunga pinjaman per tahun: 5% x Rp40.000.000 = Rp2.000.000.",
        "Hitung total biaya: Rp10.000.000 (tetap) + Rp25.000.000 (variabel) + Rp2.000.000 (bunga) = Rp37.000.000. Laba = Rp80.000.000 - Rp37.000.000 = Rp43.000.000,00."
      ],
      "explanation": "Hitung total penerimaan (TR): 40.000 donat x Rp2.000 = Rp80.000.000. Hitung beban bunga pinjaman per tahun: 5% x Rp40.000.000 = Rp2.000.000. Hitung total biaya: Rp10.000.000 (tetap) + Rp25.000.000 (variabel) + Rp2.000.000 (bunga) = Rp37.000.000. Laba = Rp80.000.000 - Rp37.000.000 = Rp43.000.000,00.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 23,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "computed_verified"
    },
    {
      "id": "osn-p-2023-24",
      "conceptKey": "osn:p:2023:mikro-laba-akuntansi-vs-ekonomi-dian",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Akuntansi & Analisis Keuangan",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 24)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Dian opens up a lemonade stand for two hours. She spends $10 for ingredients and sells $60 worth of lemonade. In the same two hours, she could have mowed her neighbor's lawn for $40. How much accounting profit and economic profit does Dian have?",
      "translationId": "Dian membuka stan limun selama 2 jam dengan biaya bahan $10 dan penjualan $60. Dalam 2 jam yang sama ia sebenarnya bisa memotong rumput tetangga dengan bayaran $40. Berapa laba akuntansi dan laba ekonomi Dian?",
      "options": [
        "$50; $0",
        "$50; $10",
        "$50; $20",
        "$70; $90",
        "$20; $50"
      ],
      "answerIndex": 1,
      "formulaHint": "Laba Akuntansi = TR - Biaya Eksplisit; Laba Ekonomi = TR - (Biaya Eksplisit + Biaya Implisit/Peluang).",
      "solution": [
        "Hitung laba akuntansi (hanya mengurangkan biaya eksplisit bahan $10): $60 - $10 = $50.",
        "Identifikasi biaya implisit (opportunity cost waktu 2 jam): upah memotong rumput yang dikorbankan sebesar $40.",
        "Hitung laba ekonomi: $60 - ($10 + $40) = $10. Pasangan yang tepat adalah $50; $10."
      ],
      "explanation": "Hitung laba akuntansi (hanya mengurangkan biaya eksplisit bahan $10): $60 - $10 = $50. Identifikasi biaya implisit (opportunity cost waktu 2 jam): upah memotong rumput yang dikorbankan sebesar $40. Hitung laba ekonomi: $60 - ($10 + $40) = $10. Pasangan yang tepat adalah $50; $10.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 24,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "computed_verified"
    },
    {
      "id": "osn-p-2023-43",
      "conceptKey": "osn:p:2023:akuntansi-persediaan-akhir-fifo-periodik",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Akuntansi & Analisis Keuangan",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 43)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "PT. TRADINGQU has 20 units of books cost @Rp4.000 each. During March 2023, on March 15th, it purchased 60 units at Rp4.400 each and on March 25th it purchased 20 units at Rp4.750 each. It sold 40 units at Rp10.000 each on March 20th. Using FIFO method with a periodic system of inventory, ending inventory at the end of March would be...",
      "translationId": "PT TRADINGQU memiliki persediaan awal 20 buku @Rp4.000, membeli 60 unit @Rp4.400 (15 Maret) dan 20 unit @Rp4.750 (25 Maret), serta menjual 40 unit @Rp10.000 (20 Maret). Dengan metode FIFO sistem periodik, berapa nilai persediaan akhir Maret?",
      "options": [
        "Rp271.000",
        "Rp256.000",
        "Rp286.000",
        "Rp278.000",
        "Rp285.000"
      ],
      "answerIndex": 0,
      "formulaHint": "Metode FIFO Periodik: barang masuk lebih dulu dianggap terjual lebih dulu, sehingga persediaan akhir dinilai dari lapisan pembelian paling akhir.",
      "solution": [
        "Total unit tersedia untuk dijual: 20 (awal) + 60 (15 Maret) + 20 (25 Maret) = 100 unit. Terjual 40 unit, sehingga persediaan akhir = 60 unit.",
        "Pada FIFO periodik, 60 unit tersisa berasal dari pembelian paling baru: 20 unit @Rp4.750 (25 Maret) = Rp95.000 dan 40 unit @Rp4.400 (15 Maret) = Rp176.000.",
        "Jumlahkan nilai persediaan akhir: Rp95.000 + Rp176.000 = Rp271.000."
      ],
      "explanation": "Total unit tersedia untuk dijual: 20 (awal) + 60 (15 Maret) + 20 (25 Maret) = 100 unit. Terjual 40 unit, sehingga persediaan akhir = 60 unit. Pada FIFO periodik, 60 unit tersisa berasal dari pembelian paling baru: 20 unit @Rp4.750 (25 Maret) = Rp95.000 dan 40 unit @Rp4.400 (15 Maret) = Rp176.000. Jumlahkan nilai persediaan akhir: Rp95.000 + Rp176.000 = Rp271.000.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 43,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "official_key"
    },
    {
      "id": "osn-p-2023-45",
      "conceptKey": "osn:p:2023:akuntansi-return-on-assets-roa",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Akuntansi & Analisis Keuangan",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas (No. 45)",
      "source_url": "https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Pendapatan CV. KOKOH bulan Februari 2023 adalah Rp130.000.000. Biaya manufakturing variabel adalah Rp30.000.000 dan biaya pemasaran variabel adalah Rp10.000.000. Biaya manufakturing tetap (fixed) adalah Rp35.000.000 dan biaya pemasaran tetap adalah Rp15.000.000. Total aset pada neraca tercatat sebesar Rp100.000.000. Return on Asset (ROA) perusahaan adalah...",
      "options": [
        "40%",
        "50%",
        "30,7%",
        "65%",
        "55%"
      ],
      "answerIndex": 0,
      "formulaHint": "ROA = (Laba Bersih / Total Aset) x 100%, dengan Laba Bersih = Pendapatan - Total Seluruh Biaya.",
      "solution": [
        "Jumlahkan seluruh biaya operasional (variabel + tetap): Rp30.000.000 + Rp10.000.000 + Rp35.000.000 + Rp15.000.000 = Rp90.000.000.",
        "Hitung laba bersih: Rp130.000.000 - Rp90.000.000 = Rp40.000.000.",
        "Hitung Return on Asset (ROA): (Rp40.000.000 / Rp100.000.000) x 100% = 40%."
      ],
      "explanation": "Jumlahkan seluruh biaya operasional (variabel + tetap): Rp30.000.000 + Rp10.000.000 + Rp35.000.000 + Rp15.000.000 = Rp90.000.000. Hitung laba bersih: Rp130.000.000 - Rp90.000.000 = Rp40.000.000. Hitung Return on Asset (ROA): (Rp40.000.000 / Rp100.000.000) x 100% = 40%.",
      "level": "OSN-P",
      "year": 2023,
      "questionNumber": 45,
      "sourceName": "Naskah Resmi OSN-P Ekonomi 2023 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-P_2023_FolderOSN.pdf | https://www.folderosn.com/2025/01/soal-dan-jawaban-osn-ekonomi-2023.html",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-01",
      "conceptKey": "osn:n:2025:mikro-monopoli-fungsi-permintaan-roti",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 1)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "A small town has only one bakery selling bread. At a price of $2, the bakery sells 200 loaves per day, while at $3, it sells 150 loaves. Assume the marginal cost of producing bread is constant at $1.50. If the bakery behaves as a monopolist, what is the profit-maximizing output?",
      "translationId": "Satu-satunya toko roti di kota menjual 200 roti/hari saat harga $2 dan 150 roti/hari saat harga $3. Jika biaya marginal konstan $1,50, berapakah output yang memaksimalkan laba monopolis tersebut?",
      "options": [
        "100 loaves",
        "113 loaves",
        "150 loaves",
        "175 loaves",
        "200 loaves"
      ],
      "answerIndex": 1,
      "formulaHint": "Susun fungsi permintaan linear P(Q) dari dua titik (Q1,P1) dan (Q2,P2), turunkan MR, lalu samakan MR = MC.",
      "solution": [
        "Cari gradien kurva permintaan dari (200, $2) dan (150, $3): delta P / delta Q = (3 - 2) / (150 - 200) = -0,02. Maka P - 2 = -0,02(Q - 200) -> P = 6 - 0,02Q.",
        "Turunkan fungsi penerimaan marginal: TR = 6Q - 0,02Q^2, sehingga MR = 6 - 0,04Q.",
        "Samakan MR = MC: 6 - 0,04Q = 1,50 -> 0,04Q = 4,50 -> Q = 112,5, dibulatkan menjadi 113 loaves."
      ],
      "explanation": "Cari gradien kurva permintaan dari (200, $2) dan (150, $3): delta P / delta Q = (3 - 2) / (150 - 200) = -0,02. Maka P - 2 = -0,02(Q - 200) -> P = 6 - 0,02Q. Turunkan fungsi penerimaan marginal: TR = 6Q - 0,02Q^2, sehingga MR = 6 - 0,04Q. Samakan MR = MC: 6 - 0,04Q = 1,50 -> 0,04Q = 4,50 -> Q = 112,5, dibulatkan menjadi 113 loaves.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 1,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-06",
      "conceptKey": "osn:n:2025:mikro-duopoli-cournot-simetris",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 6)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Suppose there are two identical firms in a Cournot duopoly producing identical products. Market demand is P = 100 - Q, where Q = q1 + q2. Each firm has constant marginal cost of 20. What will be the equilibrium output of each firm?",
      "translationId": "Dua perusahaan identik bersaing dalam duopoli Cournot dengan permintaan pasar P = 100 - (q1 + q2) dan biaya marginal masing-masing MC = 20. Berapakah output keseimbangan tiap perusahaan?",
      "options": [
        "23,3",
        "26,7",
        "40",
        "46,7",
        "53,3"
      ],
      "answerIndex": 1,
      "formulaHint": "Dalam Cournot simetris (P = a - bQ, MC = c) untuk N perusahaan: q* = (a - c) / [b(N + 1)]. Untuk duopoli (N = 2): q1 = q2 = (a - c) / (3b).",
      "solution": [
        "Tuliskan laba perusahaan 1: pi1 = (100 - q1 - q2)q1 - 20q1 = 80q1 - q1^2 - q1*q2.",
        "Turunkan terhadap q1 = 0 untuk memperoleh fungsi reaksi: 80 - 2q1 - q2 = 0 -> q1 = (80 - q2)/2.",
        "Karena simetris (q1 = q2 = q*), substitusikan: 3q* = 80 -> q* = 80 / 3 = 26,67, dibulatkan menjadi 26,7 unit."
      ],
      "explanation": "Tuliskan laba perusahaan 1: pi1 = (100 - q1 - q2)q1 - 20q1 = 80q1 - q1^2 - q1*q2. Turunkan terhadap q1 = 0 untuk memperoleh fungsi reaksi: 80 - 2q1 - q2 = 0 -> q1 = (80 - q2)/2. Karena simetris (q1 = q2 = q*), substitusikan: 3q* = 80 -> q* = 80 / 3 = 26,67, dibulatkan menjadi 26,7 unit.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 6,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-08",
      "conceptKey": "osn:n:2025:mikro-elastisitas-titik-fungsi-linear",
      "grade": 10,
      "chapter": "Bab 5: Permintaan, Penawaran, Keseimbangan Pasar & Elastisitas",
      "subchapter_code": "10.02.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 8)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "A consumer's demand function for ice cream is Q = 50 - 5P. At P = 6, what is the price elasticity of demand?",
      "translationId": "Fungsi permintaan es krim adalah Q = 50 - 5P. Pada tingkat harga P = 6, berapakah elastisitas harga permintaannya?",
      "options": [
        "-0.5",
        "-1",
        "-1.5",
        "-2",
        "-2.5"
      ],
      "answerIndex": 2,
      "formulaHint": "Elastisitas titik: Ed = (dQ / dP) x (P / Q).",
      "solution": [
        "Hitung kuantitas yang diminta pada P = 6: Q = 50 - 5(6) = 50 - 30 = 20.",
        "Ambil turunan fungsi permintaan terhadap harga: dQ / dP = -5.",
        "Substitusikan ke rumus elastisitas titik: Ed = -5 x (6 / 20) = -30 / 20 = -1,5."
      ],
      "explanation": "Hitung kuantitas yang diminta pada P = 6: Q = 50 - 5(6) = 50 - 30 = 20. Ambil turunan fungsi permintaan terhadap harga: dQ / dP = -5. Substitusikan ke rumus elastisitas titik: Ed = -5 x (6 / 20) = -30 / 20 = -1,5.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 8,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-09",
      "conceptKey": "osn:n:2025:makro-guncangan-teknologi-as-vs-ad",
      "grade": 11,
      "chapter": "Bab 4: Teori Uang, Indeks Harga & Inflasi",
      "subchapter_code": "11.02.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 9)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Imagine two economies, A and B. Initially both are at their supply-side equilibrium. Economy A is hit by a positive technology shock (AS shifts outward), while Economy B experiences a positive aggregate demand shock of equal magnitude in output terms. Assume no immediate change in monetary policy in both cases. Which of the following differences would you expect in the short run between Economy A and Economy B (holding all else equal)?",
      "translationId": "Ekonomi A mengalami guncangan teknologi positif (AS bergeser ke kanan), sedangkan Ekonomi B mengalami guncangan permintaan agregat positif (AD bergeser ke kanan) tanpa perubahan kebijakan moneter. Apa perbedaan dampak jangka pendek antara A dan B?",
      "options": [
        "In A, output rises and inflation falls; in B, output rises and inflation rises.",
        "In A, output falls and inflation rises; in B, output rises and inflation rises.",
        "In A, output rises and inflation rises; in B, output rises and inflation falls.",
        "In A, output rises and inflation is unchanged; in B, output rises and inflation rises.",
        "In A, output rises and inflation rises; in B, output rises and inflation is unchanged."
      ],
      "answerIndex": 0,
      "formulaHint": "AS bergeser ke kanan -> Output (Y) naik, tingkat harga/inflasi turun. AD bergeser ke kanan -> Output (Y) naik, tingkat harga/inflasi naik.",
      "solution": [
        "Di Ekonomi A, inovasi teknologi positif menurunkan biaya produksi dan menggeser kurva penawaran agregat (AS) ke kanan, sehingga output riil meningkat sekaligus tekanan harga (inflasi) menurun.",
        "Di Ekonomi B, kenaikan permintaan agregat menggeser kurva AD ke kanan sepanjang kurva AS yang miring ke atas, sehingga output riil naik disertai kenaikan tingkat harga (demand-pull inflation).",
        "Maka di A output naik dan inflasi turun, sedangkan di B output dan inflasi sama-sama naik."
      ],
      "explanation": "Di Ekonomi A, inovasi teknologi positif menurunkan biaya produksi dan menggeser kurva penawaran agregat (AS) ke kanan, sehingga output riil meningkat sekaligus tekanan harga (inflasi) menurun. Di Ekonomi B, kenaikan permintaan agregat menggeser kurva AD ke kanan sepanjang kurva AS yang miring ke atas, sehingga output riil naik disertai kenaikan tingkat harga (demand-pull inflation). Maka di A output naik dan inflasi turun, sedangkan di B output dan inflasi sama-sama naik.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 9,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-13",
      "conceptKey": "osn:n:2025:mikro-regulasi-monopoli-alamiah-mc-pricing",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 13)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "PT DAM Crue, a city's water utility company, is a natural monopolist. The government considers two policies for this company: marginal cost pricing or average cost pricing. Which statement is correct?",
      "translationId": "PT DAM Crue adalah monopoli alamiah penyedia air kota. Pemerintah mempertimbangkan regulasi harga P = MC atau P = AC. Pernyataan mana yang benar?",
      "options": [
        "Marginal cost pricing leads to output below the efficient level.",
        "Average cost pricing always maximizes social welfare.",
        "Both pricing policies ensure zero economic profits.",
        "Marginal cost pricing eliminates deadweight loss but may require subsidies.",
        "Average cost pricing leads to higher output than perfect competition."
      ],
      "answerIndex": 3,
      "formulaHint": "Pada monopoli alamiah, ATC terus menurun sehingga MC < ATC. Regulasi P = MC efisien secara alokatif (DWL = 0), tetapi menimbulkan rugi (P < ATC) yang memerlukan subsidi pemerintah.",
      "solution": [
        "Pada monopoli alamiah, kurva biaya rata-rata (ATC) menurun sehingga kurva MC selalu berada di bawah ATC.",
        "Jika regulator menetapkan harga P = MC (marginal cost pricing), efisiensi alokatif tercapai dan deadweight loss hilang sepenuhnya (DWL = 0).",
        "Namun karena P = MC < ATC, perusahaan merugi sehingga membutuhkan subsidi pemerintah agar tetap beroperasi."
      ],
      "explanation": "Pada monopoli alamiah, kurva biaya rata-rata (ATC) menurun sehingga kurva MC selalu berada di bawah ATC. Jika regulator menetapkan harga P = MC (marginal cost pricing), efisiensi alokatif tercapai dan deadweight loss hilang sepenuhnya (DWL = 0). Namun karena P = MC < ATC, perusahaan merugi sehingga membutuhkan subsidi pemerintah agar tetap beroperasi.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 13,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-21",
      "conceptKey": "osn:n:2025:mikro-teori-permainan-maskapai-nash",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 21)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Two airlines, Air Nusantara and SkyJet, compete on the Jakarta-Singapore route. Each can choose \"Low Fare\" or \"High Fare.\" If both choose low fare, they earn $2 million each. If both choose high fare, they earn $4 million each. If one chooses low fare and the other high fare, the low-fare airline earns $6 million and the high-fare airline earns $1 million. What is the Nash equilibrium?",
      "translationId": "Air Nusantara dan SkyJet memilih Tarif Rendah atau Tarif Tinggi. Jika sama-sama rendah: ($2 jt, $2 jt); sama-sama tinggi: ($4 jt, $4 jt); satu rendah satu tinggi: ($6 jt, $1 jt). Di manakah keseimbangan Nash?",
      "options": [
        "Both choose High Fare.",
        "Both choose Low Fare.",
        "Air Nusantara chooses Low, SkyJet chooses High.",
        "Air Nusantara chooses High, SkyJet chooses Low.",
        "Both randomize between Low and High."
      ],
      "answerIndex": 1,
      "formulaHint": "Cari strategi dominan tiap pemain: bandingkan payoff Low vs High pada kedua kemungkinan tindakan lawan.",
      "solution": [
        "Analisis untuk Air Nusantara: jika SkyJet memilih High Fare, Air Nusantara memilih Low ($6 jt > $4 jt). Jika SkyJet memilih Low Fare, Air Nusantara juga memilih Low ($2 jt > $1 jt).",
        "Artinya Low Fare adalah strategi dominan bagi Air Nusantara, dan secara simetris juga strategi dominan bagi SkyJet (struktur Prisoner's Dilemma).",
        "Maka keseimbangan Nash unik terjadi ketika keduanya memilih Low Fare (Both choose Low Fare) dengan laba masing-masing $2 juta."
      ],
      "explanation": "Analisis untuk Air Nusantara: jika SkyJet memilih High Fare, Air Nusantara memilih Low ($6 jt > $4 jt). Jika SkyJet memilih Low Fare, Air Nusantara juga memilih Low ($2 jt > $1 jt). Artinya Low Fare adalah strategi dominan bagi Air Nusantara, dan secara simetris juga strategi dominan bagi SkyJet (struktur Prisoner's Dilemma). Maka keseimbangan Nash unik terjadi ketika keduanya memilih Low Fare (Both choose Low Fare) dengan laba masing-masing $2 juta.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 21,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-28",
      "conceptKey": "osn:n:2025:mikro-sewa-ekonomi-lahan-ricardo",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 28)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "id",
      "prompt": "Seorang petani di Jawa Tengah memiliki lahan subur yang dapat menghasilkan 10 ton padi per hektar, jauh di atas rata-rata lahan di daerah tersebut yang hanya 5 ton per hektar. Harga gabah adalah Rp5.000/kg. Jika biaya produksi sama untuk semua lahan, berapa nilai sewa ekonomi per hektar yang diperoleh petani tersebut?",
      "options": [
        "Rp25 juta",
        "Rp30 juta",
        "Rp50 juta",
        "Rp75 juta",
        "Rp100 juta"
      ],
      "answerIndex": 0,
      "formulaHint": "Sewa Ekonomi Diferensial (Ricardian Rent) = Selisih Output Lahan Subur terhadap Lahan Marjinal/Rata-rata x Harga per unit (ingat: 1 ton = 1.000 kg).",
      "solution": [
        "Hitung selisih produktivitas lahan subur dibandingkan lahan rata-rata: 10 ton - 5 ton = 5 ton per hektar.",
        "Konversikan ke kilogram: 5 ton x 1.000 kg/ton = 5.000 kg.",
        "Karena biaya produksi sama, seluruh kelebihan hasil merupakan sewa ekonomi: 5.000 kg x Rp5.000/kg = Rp25.000.000 (Rp25 juta)."
      ],
      "explanation": "Hitung selisih produktivitas lahan subur dibandingkan lahan rata-rata: 10 ton - 5 ton = 5 ton per hektar. Konversikan ke kilogram: 5 ton x 1.000 kg/ton = 5.000 kg. Karena biaya produksi sama, seluruh kelebihan hasil merupakan sewa ekonomi: 5.000 kg x Rp5.000/kg = Rp25.000.000 (Rp25 juta).",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 28,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-33",
      "conceptKey": "osn:n:2025:mikro-monopsoni-pasar-tenaga-kerja",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 33)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "A mining company is the sole employer in a small town. The labor supply curve is upward-sloping: W = 5 + 0.1L. The firm's labor demand is given by VMPL = 20 - 0.05L. What will be the equilibrium employment level chosen by the firm?",
      "translationId": "Sebuah perusahaan tambang menjadi monopsonis tunggal di kota kecil dengan penawaran tenaga kerja W = 5 + 0,1L dan permintaan tenaga kerja VMPL = 20 - 0,05L. Berapakah jumlah tenaga kerja keseimbangan yang dipilih perusahaan?",
      "options": [
        "60",
        "75",
        "100",
        "125",
        "150"
      ],
      "answerIndex": 0,
      "formulaHint": "Monopsoni: Total Biaya Tenaga Kerja TC_L = W x L; Biaya Marginal Tenaga Kerja MCL = d(TC_L)/dL; keseimbangan terjadi saat MCL = VMPL.",
      "solution": [
        "Susun total biaya tenaga kerja: TC_L = W x L = (5 + 0,1L)L = 5L + 0,1L^2.",
        "Turunkan untuk memperoleh Marginal Cost of Labor (MCL): MCL = d(TC_L)/dL = 5 + 0,2L.",
        "Samakan MCL = VMPL: 5 + 0,2L = 20 - 0,05L -> 0,25L = 15 -> L* = 15 / 0,25 = 60 pekerja."
      ],
      "explanation": "Susun total biaya tenaga kerja: TC_L = W x L = (5 + 0,1L)L = 5L + 0,1L^2. Turunkan untuk memperoleh Marginal Cost of Labor (MCL): MCL = d(TC_L)/dL = 5 + 0,2L. Samakan MCL = VMPL: 5 + 0,2L = 20 - 0,05L -> 0,25L = 15 -> L* = 15 / 0,25 = 60 pekerja.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 33,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-38",
      "conceptKey": "osn:n:2025:mikro-first-welfare-theorem-pareto",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 38)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "An economy with perfectly competitive markets and no externalities satisfies the conditions of the First Welfare Theorem. Which statement is correct under this theorem?",
      "translationId": "Suatu perekonomian dengan pasar persaingan sempurna tanpa eksternalitas memenuhi syarat Teorema Kesejahteraan Pertama (First Welfare Theorem). Pernyataan mana yang benar?",
      "options": [
        "Any competitive equilibrium is Pareto efficient.",
        "Any competitive equilibrium maximizes producer surplus only.",
        "Any allocation is efficient regardless of preferences.",
        "Government intervention is always necessary to reach efficiency.",
        "The theorem does not apply when preferences are convex."
      ],
      "answerIndex": 0,
      "formulaHint": "First Fundamental Theorem of Welfare Economics: setiap keseimbangan pasar kompetitif (tanpa kegagalan pasar) menghasilkan alokasi yang Pareto efisien.",
      "solution": [
        "Teorema Kesejahteraan Pertama merupakan formalisasi matematis dari konsep 'invisible hand' Adam Smith.",
        "Dalam kondisi pasar persaingan sempurna, pasar lengkap, dan tidak ada eksternalitas, setiap keseimbangan kompetitif bersifat Pareto efisien (tidak ada pihak yang bisa dibuat lebih baik tanpa merugikan pihak lain).",
        "Efisiensi Pareto tidak otomatis menjamin pemerataan distribusi pendapatan, tetapi menjamin tidak ada pemborosan sumber daya."
      ],
      "explanation": "Teorema Kesejahteraan Pertama merupakan formalisasi matematis dari konsep 'invisible hand' Adam Smith. Dalam kondisi pasar persaingan sempurna, pasar lengkap, dan tidak ada eksternalitas, setiap keseimbangan kompetitif bersifat Pareto efisien (tidak ada pihak yang bisa dibuat lebih baik tanpa merugikan pihak lain). Efisiensi Pareto tidak otomatis menjamin pemerataan distribusi pendapatan, tetapi menjamin tidak ada pemborosan sumber daya.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 38,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-40",
      "conceptKey": "osn:n:2025:makro-liquidity-trap-kebijakan-moneter",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.02",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas (No. 40)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Which of the following policy tools is least effective during a liquidity trap (i.e. when interest rates are at or near zero)?",
      "translationId": "Instrumen kebijakan mana yang paling tidak efektif ketika perekonomian berada dalam jebakan likuiditas (liquidity trap, saat suku bunga nominal mendekati nol)?",
      "options": [
        "Conventional monetary policy (lowering interest rates further).",
        "Quantitative easing (central bank asset purchases).",
        "Forward guidance (commitment to keep rates low).",
        "Direct lending to financial institutions (credit easing).",
        "Fiscal stimulus (government spending)."
      ],
      "answerIndex": 0,
      "formulaHint": "Pada liquidity trap (Zero Lower Bound), suku bunga nominal tidak dapat lagi diturunkan jauh di bawah nol sehingga kebijakan moneter konvensional kehilangan daya dorong.",
      "solution": [
        "Dalam jebakan likuiditas, suku bunga nominal sudah berada pada atau mendekati batas bawah nol (zero lower bound), dan masyarakat memilih memegang uang tunai dibanding obligasi berbunga hampir nol.",
        "Akibatnya, kebijakan moneter konvensional berupa penurunan suku bunga acuan lebih lanjut menjadi instrumen yang paling tidak efektif.",
        "Sebaliknya, stimulus fiskal dan kebijakan moneter non-konvensional (quantitative easing, forward guidance, credit easing) lebih efektif mendorong permintaan agregat."
      ],
      "explanation": "Dalam jebakan likuiditas, suku bunga nominal sudah berada pada atau mendekati batas bawah nol (zero lower bound), dan masyarakat memilih memegang uang tunai dibanding obligasi berbunga hampir nol. Akibatnya, kebijakan moneter konvensional berupa penurunan suku bunga acuan lebih lanjut menjadi instrumen yang paling tidak efektif. Sebaliknya, stimulus fiskal dan kebijakan moneter non-konvensional (quantitative easing, forward guidance, credit easing) lebih efektif mendorong permintaan agregat.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 40,
      "sourceName": "Naskah Resmi OSN-N Final Ekonomi 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-fl03",
      "conceptKey": "osn:n:2025:literasi-valuasi-obligasi-kupon-kuartalan",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Literasi Keuangan 2025 - Puspresnas (No. 49)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Wulan is an avid corporate bond buyer and is looking to purchase some bonds in the secondary market through her broker. She is currently considering an issue from Axa that promises to pay quarterly coupons of 8% for the next ten years. Interest rates in the economy have fallen since the issue, but the demand for Axa's products has fallen recently and Wulan considers them to now be at a higher risk of defaulting. On net, Wulan requires a return of 12% on the bond issue. If the bond is selling at $850 per $1,000 par, will Wulan buy the bond?",
      "translationId": "Wulan menilai obligasi korporasi nominal $1.000 dengan kupon 8%/tahun dibayar kuartalan selama 10 tahun. Karena risiko gagal bayar naik, Wulan mensyaratkan imbal hasil 12%/tahun. Jika harga pasarnya $850, apakah Wulan akan membelinya?",
      "options": [
        "Yes because Wulan will price the bond at $768.85 per $1,000 par",
        "No because Wulan will price the bond at $768.85 per $1,000 par",
        "Yes because Wulan will price the bond at $867.85 per $1,000 par",
        "No because Wulan will price the bond at $867.85 per $1,000 par",
        "It depends on her risk profile so it can't be concluded"
      ],
      "answerIndex": 1,
      "formulaHint": "Kupon kuartalan C = (8%/4) x 1.000 = $20; diskonto per kuartal r = 12%/4 = 3%; jumlah periode N = 10 x 4 = 40. PV = C x [1 - (1+r)^(-N)]/r + Par/(1+r)^N.",
      "solution": [
        "Tentukan parameter kuartalan: kupon per kuartal C = (8% / 4) x $1.000 = $20; tingkat imbal hasil disyaratkan r = 12% / 4 = 3% (0,03); total periode N = 10 x 4 = 40 kuartal.",
        "Hitung nilai sekarang anuitas kupon: $20 x [1 - (1,03)^(-40)] / 0,03 = $20 x 23,11477 = $462,30. Nilai sekarang pokok: $1.000 / (1,03)^40 = $306,56.",
        "Harga wajar menurut Wulan = $462,30 + $306,56 = $768,85. Karena harga pasar ($850) lebih mahal (overvalued) dibanding nilai wajarnya ($768,85), Wulan TIDAK akan membeli obligasi tersebut."
      ],
      "explanation": "Tentukan parameter kuartalan: kupon per kuartal C = (8% / 4) x $1.000 = $20; tingkat imbal hasil disyaratkan r = 12% / 4 = 3% (0,03); total periode N = 10 x 4 = 40 kuartal. Hitung nilai sekarang anuitas kupon: $20 x [1 - (1,03)^(-40)] / 0,03 = $20 x 23,11477 = $462,30. Nilai sekarang pokok: $1.000 / (1,03)^40 = $306,56. Harga wajar menurut Wulan = $462,30 + $306,56 = $768,85. Karena harga pasar ($850) lebih mahal (overvalued) dibanding nilai wajarnya ($768,85), Wulan TIDAK akan membeli obligasi tersebut.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 49,
      "sourceName": "Naskah Resmi OSN-N Final Literasi Keuangan 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2025-fl32",
      "conceptKey": "osn:n:2025:literasi-expected-return-portofolio-diversifikasi",
      "grade": 11,
      "chapter": "Bab 10: Pasar Modal, Investasi & Kerja Sama Ekonomi Global",
      "subchapter_code": "11.06.01",
      "topic": "Literasi Keuangan, Pasar Modal & Risiko",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Final Literasi Keuangan 2025 - Puspresnas (No. 78)",
      "source_url": "https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "Amira has just received a Rp200 million inheritance from her late grandfather. She wants to invest the money to generate long-term wealth. She is considering three options: Option 1, put all money into a single technology stock (expected return 15%, very high volatility); Option 2, invest everything in government bonds (guaranteed 6%); Option 3, create a diversified portfolio allocating 50% into bonds (6% return), 40% into a stock index fund (expected return 10%), and 10% into cash savings (2% return). What is the expected return of Amira's diversified portfolio, and why might this be the most reasonable choice?",
      "translationId": "Amira merancang portofolio terdiversifikasi: 50% obligasi (return 6%), 40% reksa dana indeks saham (return ekspektasi 10%), dan 10% kas (return 2%). Berapa return ekspektasi portofolio tersebut dan mengapa pilihan ini rasional?",
      "options": [
        "7.5% - because it balances risk and return through diversification",
        "7.2% - because diversification reduces volatility compared to a single stock",
        "7.6% - because combining bonds and cash lowers the expected risk premium",
        "7.8% - because the weighted return of the portfolio provides stability",
        "8.0% - because adding cash savings always improves the expected return"
      ],
      "answerIndex": 1,
      "formulaHint": "Expected Return Portofolio: E(Rp) = w1*E(R1) + w2*E(R2) + w3*E(R3).",
      "solution": [
        "Hitung kontribusi masing-masing kelas aset: Obligasi = 50% x 6% = 3,0%; Indeks Saham = 40% x 10% = 4,0%; Kas = 10% x 2% = 0,2%.",
        "Jumlahkan seluruhnya: E(Rp) = 3,0% + 4,0% + 0,2% = 7,2% per tahun.",
        "Diversifikasi lintas aset ini lebih rasional karena menurunkan volatilitas (risiko tidak sistematis) dibanding menaruh seluruh dana di satu saham teknologi tunggal, sambil tetap memberi imbal hasil di atas obligasi murni."
      ],
      "explanation": "Hitung kontribusi masing-masing kelas aset: Obligasi = 50% x 6% = 3,0%; Indeks Saham = 40% x 10% = 4,0%; Kas = 10% x 2% = 0,2%. Jumlahkan seluruhnya: E(Rp) = 3,0% + 4,0% + 0,2% = 7,2% per tahun. Diversifikasi lintas aset ini lebih rasional karena menurunkan volatilitas (risiko tidak sistematis) dibanding menaruh seluruh dana di satu saham teknologi tunggal, sambil tetap memberi imbal hasil di atas obligasi murni.",
      "level": "OSN-N",
      "year": 2025,
      "questionNumber": 78,
      "sourceName": "Naskah Resmi OSN-N Final Literasi Keuangan 2025 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2025_Final_Defantri.pdf | https://drive.google.com/file/d/1e5GJJt5lV-G7h3PUhkWkNWKGOGw98pfy/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-05",
      "conceptKey": "osn:n:2024:mikro-sewa-ekonomi-tiket-tenis",
      "grade": 10,
      "chapter": "Bab 1: Konsep Dasar Ilmu Ekonomi",
      "subchapter_code": "10.01.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 5)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "You are a taxi driver in Melbourne who earns A$50 for a day's work. You have been offered a one-day ticket to the Australian Open for A$40. As a tennis fan, you value the experience at A$100. With this information, what can we say?",
      "translationId": "Anda pengemudi taksi di Melbourne berpenghasilan A$50/hari, ditawari tiket Australian Open seharga A$40, dan menilai pengalaman menontonnya sebesar A$100. Pernyataan mana yang benar?",
      "options": [
        "The opportunity cost of the day at the Open is A$40.",
        "The economic cost of the day at the Open is A$40.",
        "The economic rent of the day at the Open is A$10.",
        "You would have paid up to A$100 for the ticket.",
        "The opportunity cost of the day at the Open is A$90."
      ],
      "answerIndex": 2,
      "formulaHint": "Biaya Ekonomi = Biaya Eksplisit (tiket A$40) + Biaya Peluang (pendapatan hilang A$50) = A$90. Economic Rent = Nilai Manfaat (A$100) - Biaya Ekonomi (A$90).",
      "solution": [
        "Hitung biaya peluang (alternatif terbaik yang dikorbankan): pendapatan taksi 1 hari sebesar A$50.",
        "Hitung biaya ekonomi total menonton Australian Open: harga tiket A$40 + pendapatan hilang A$50 = A$90.",
        "Hitung sewa ekonomi (economic rent / manfaat bersih atas alternatif terbaik berikutnya): A$100 - A$90 = A$10."
      ],
      "explanation": "Hitung biaya peluang (alternatif terbaik yang dikorbankan): pendapatan taksi 1 hari sebesar A$50. Hitung biaya ekonomi total menonton Australian Open: harga tiket A$40 + pendapatan hilang A$50 = A$90. Hitung sewa ekonomi (economic rent / manfaat bersih atas alternatif terbaik berikutnya): A$100 - A$90 = A$10.",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 5,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-11",
      "conceptKey": "osn:n:2024:mikro-rasio-utilitas-marginal-harga",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 11)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "The ratio of the marginal utility of coffee to the marginal utility of donuts is four for an individual maximizing utility. This implies that...",
      "translationId": "Bagi individu yang memaksimalkan utilitas, rasio utilitas marginal kopi terhadap utilitas marginal donat adalah 4. Hal ini berarti...",
      "options": [
        "a donut is four times more valuable than a cup of coffee.",
        "the coffee to donuts price ratio is one to four.",
        "the coffee to donuts price ratio is four to one.",
        "this person always eats four donuts with a cup of coffee.",
        "this person can only eat four donuts and have one cup of coffee."
      ],
      "answerIndex": 2,
      "formulaHint": "Pada kondisi optimal konsumen: MU_kopi / P_kopi = MU_donat / P_donat, sehingga MU_kopi / MU_donat = P_kopi / P_donat.",
      "solution": [
        "Syarat keseimbangan konsumen memaksimalkan utilitas adalah MRS = rasio harga, yakni MU_kopi / MU_donat = P_kopi / P_donat.",
        "Karena diketahui MU_kopi / MU_donat = 4, maka P_kopi / P_donat = 4 / 1.",
        "Artinya rasio harga kopi terhadap donat adalah empat banding satu (four to one)."
      ],
      "explanation": "Syarat keseimbangan konsumen memaksimalkan utilitas adalah MRS = rasio harga, yakni MU_kopi / MU_donat = P_kopi / P_donat. Karena diketahui MU_kopi / MU_donat = 4, maka P_kopi / P_donat = 4 / 1. Artinya rasio harga kopi terhadap donat adalah empat banding satu (four to one).",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 11,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-14",
      "conceptKey": "osn:n:2024:mikro-minimisasi-biaya-produsen-mpl-mpk",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 14)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "A firm is operating such that the marginal product of labor is 10 and the marginal product of capital is 20. The firm is minimizing its costs only if...",
      "translationId": "Sebuah perusahaan beroperasi pada kondisi MPL = 10 dan MPK = 20. Perusahaan hanya akan mencapai minimisasi biaya apabila...",
      "options": [
        "the wage is half the rental rate.",
        "the rental rate is half the wage.",
        "since capital is more productive than labor, the firm must be minimizing cost.",
        "since labor is cheaper, the firm will substitute labor for capital.",
        "given this information the firm can't be minimizing cost under any circumstances."
      ],
      "answerIndex": 0,
      "formulaHint": "Syarat minimisasi biaya produsen (persinggungan isoquant dan isocost): MPL / w = MPK / r, atau w / r = MPL / MPK.",
      "solution": [
        "Syarat keseimbangan produsen meminimalkan biaya adalah MPL / w = MPK / r.",
        "Substitusikan MPL = 10 dan MPK = 20: 10 / w = 20 / r -> w / r = 10 / 20 = 1 / 2.",
        "Maka tingkat upah (w) harus tepat setengah dari biaya sewa modal (r): the wage is half the rental rate."
      ],
      "explanation": "Syarat keseimbangan produsen meminimalkan biaya adalah MPL / w = MPK / r. Substitusikan MPL = 10 dan MPK = 20: 10 / w = 20 / r -> w / r = 10 / 20 = 1 / 2. Maka tingkat upah (w) harus tepat setengah dari biaya sewa modal (r): the wage is half the rental rate.",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 14,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-18",
      "conceptKey": "osn:n:2024:mikro-biaya-marginal-dari-avc",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.02",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 18)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C4",
      "language": "en",
      "prompt": "If the average variable cost of producing 5 units of a good is $100 and the average variable cost of producing 6 units is $150, then the marginal cost of increasing output from 5 to 6 units is...",
      "translationId": "Jika biaya variabel rata-rata (AVC) untuk 5 unit adalah $100 dan untuk 6 unit adalah $150, berapakah biaya marginal (MC) untuk menaikkan output dari 5 ke 6 unit?",
      "options": [
        "$50",
        "$250",
        "$300",
        "$400",
        "$900"
      ],
      "answerIndex": 3,
      "formulaHint": "VC = AVC x Q; karena biaya tetap tidak berubah saat output bertambah, MC = delta TC = delta VC = VC(6) - VC(5).",
      "solution": [
        "Hitung biaya variabel total pada Q = 5: VC(5) = 5 x $100 = $500.",
        "Hitung biaya variabel total pada Q = 6: VC(6) = 6 x $150 = $900.",
        "Karena biaya tetap (FC) konstan, biaya marginal unit ke-6 adalah MC = VC(6) - VC(5) = $900 - $500 = $400."
      ],
      "explanation": "Hitung biaya variabel total pada Q = 5: VC(5) = 5 x $100 = $500. Hitung biaya variabel total pada Q = 6: VC(6) = 6 x $150 = $900. Karena biaya tetap (FC) konstan, biaya marginal unit ke-6 adalah MC = VC(6) - VC(5) = $900 - $500 = $400.",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 18,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-24",
      "conceptKey": "osn:n:2024:mikro-nash-equilibrium-perikanan-labuan-bajo",
      "grade": 10,
      "chapter": "Bab 6: Struktur & Bentuk Pasar dalam Perekonomian",
      "subchapter_code": "10.03.01",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 24)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Assume there are only two companies owning the commercial fishing fleet in Eastern Indonesia, Global Fishing (GF) and Star Fishing (SF), with no restrictions on fishing. Each company has two strategies: Small Quantities and Large Quantities. Based on the payoff table below, Nash equilibrium is reached when profits are...",
      "translationId": "Dua perusahaan armada perikanan (Global Fishing dan Star Fishing) memilih strategi menangkap ikan dalam jumlah kecil atau besar sesuai matriks payoff di bawah. Keseimbangan Nash tercapai pada tingkat laba berapa?",
      "media": {
        "type": "table",
        "title": "Payoff Matrix: Global Fishing (GF) vs Star Fishing (SF)",
        "caption": "Seluruh angka laba dalam juta dolar AS.",
        "headers": [
          "Star Fishing (SF) \\ Global Fishing (GF)",
          "GF: Small Quantities",
          "GF: Large Quantities"
        ],
        "rows": [
          [
            "SF: Small Quantities",
            "GF = $300M; SF = $300M",
            "GF = $400M; SF = $150M"
          ],
          [
            "SF: Large Quantities",
            "GF = $150M; SF = $400M",
            "GF = $250M; SF = $250M"
          ]
        ]
      },
      "options": [
        "GF $300 million; SF $300 million",
        "GF $400 million; SF $150 million",
        "GF $150 million; SF $400 million",
        "GF $250 million; SF $250 million",
        "GF $300 million; SF $300 million or GF $250 million; SF $250 million"
      ],
      "answerIndex": 3,
      "formulaHint": "Uji best response tiap pemain: jika lawan memilih Small, pilih Large ($400M > $300M); jika lawan memilih Large, tetap pilih Large ($250M > $150M).",
      "solution": [
        "Bagi GF: jika SF memilih Small, GF untung lebih besar dengan Large ($400M > $300M); jika SF memilih Large, GF juga untung lebih besar dengan Large ($250M > $150M). Jadi Large Quantities adalah strategi dominan GF.",
        "Secara simetris, Large Quantities juga merupakan strategi dominan bagi SF.",
        "Keseimbangan Nash tercapai saat keduanya memilih Large Quantities dengan laba masing-masing GF $250 million; SF $250 million (kasus klasik Tragedy of the Commons / Prisoner's Dilemma)."
      ],
      "explanation": "Bagi GF: jika SF memilih Small, GF untung lebih besar dengan Large ($400M > $300M); jika SF memilih Large, GF juga untung lebih besar dengan Large ($250M > $150M). Jadi Large Quantities adalah strategi dominan GF. Secara simetris, Large Quantities juga merupakan strategi dominan bagi SF. Keseimbangan Nash tercapai saat keduanya memilih Large Quantities dengan laba masing-masing GF $250 million; SF $250 million (kasus klasik Tragedy of the Commons / Prisoner's Dilemma).",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 24,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-32",
      "conceptKey": "osn:n:2024:internasional-keunggulan-absolut-komparatif-alex-jose",
      "grade": 11,
      "chapter": "Bab 8: Kerja Sama Ekonomi & Perdagangan Internasional",
      "subchapter_code": "11.04.01",
      "topic": "Ekonomi Internasional & Kurs",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 32)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Alex and Jose live alone on separate islands that can produce oranges and melons. The table below shows how many oranges and melons Alex and Jose can produce if 100% of time is spent on one good. Based on this information, which statement is correct?",
      "translationId": "Alex dan Jose memproduksi melon dan jeruk dengan kapasitas penuh sesuai tabel di bawah. Pernyataan mana yang benar terkait keunggulan absolut dan komparatif keduanya?",
      "media": {
        "type": "table",
        "title": "Production Capacity if 100% of Time Is Spent on One Good",
        "caption": "Kapasitas output maksimum Alex dan Jose untuk melon atau jeruk.",
        "headers": [
          "Producer",
          "Melons",
          "Oranges"
        ],
        "rows": [
          [
            "Alex",
            "10,000 melons",
            "15,000 oranges"
          ],
          [
            "Jose",
            "15,000 melons",
            "30,000 oranges"
          ]
        ]
      },
      "options": [
        "Jose has an absolute advantage in the production of both melons and oranges.",
        "Jose has a comparative advantage in the production of melons.",
        "With trade and complete specialization, Jose will specialize in the production of melons while Alex will specialize in the production of oranges.",
        "With trade and complete specialization, if the market price is expressed in terms of the number of melons that can be traded for one orange, higher market prices are better for Alex compared to lower market prices.",
        "Alex should not be trading anything because the price will be more expensive."
      ],
      "answerIndex": 0,
      "formulaHint": "Bandingkan kapasitas maksimum (Absolute Advantage) dan biaya peluang 1 melon = jeruk/melon (Comparative Advantage).",
      "solution": [
        "Keunggulan absolut: dengan waktu 100%, Jose menghasilkan lebih banyak melon (15.000 > 10.000) dan lebih banyak jeruk (30.000 > 15.000) daripada Alex, sehingga Jose memiliki absolute advantage pada kedua barang.",
        "Cek biaya peluang 1 melon: bagi Alex = 15.000/10.000 = 1,5 jeruk; bagi Jose = 30.000/15.000 = 2 jeruk. Maka Alex unggul komparatif di melon (biaya peluang lebih rendah) dan Jose unggul komparatif di jeruk.",
        "Oleh karena itu opsi B dan C keliru arah spesialisasinya; pernyataan yang benar adalah A."
      ],
      "explanation": "Keunggulan absolut: dengan waktu 100%, Jose menghasilkan lebih banyak melon (15.000 > 10.000) dan lebih banyak jeruk (30.000 > 15.000) daripada Alex, sehingga Jose memiliki absolute advantage pada kedua barang. Cek biaya peluang 1 melon: bagi Alex = 15.000/10.000 = 1,5 jeruk; bagi Jose = 30.000/15.000 = 2 jeruk. Maka Alex unggul komparatif di melon (biaya peluang lebih rendah) dan Jose unggul komparatif di jeruk. Oleh karena itu opsi B dan C keliru arah spesialisasinya; pernyataan yang benar adalah A.",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 32,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-34",
      "conceptKey": "osn:n:2024:mikro-elastisitas-jam-kerja-waktu-luang",
      "grade": 10,
      "chapter": "Bab 3: Kegiatan Ekonomi & Teori Perilaku Konsumen-Produsen",
      "subchapter_code": "10.03.03",
      "topic": "Mikroekonomi Menengah",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 34)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Currently, you work for 40 hours per week at the wage rate of £20 an hour. Your free hours are defined as the number of hours not spent working per week, which in this case is 24 hours x 7 days - 40 hours = 128 hours per week. Suppose now that your wage rate has increased by 25%. If you are happy to keep your total weekly income constant, then:",
      "translationId": "Saat ini Anda bekerja 40 jam/minggu dengan upah £20/jam (waktu luang 128 jam/minggu). Jika upah naik 25% dan Anda mempertahankan total pendapatan mingguan tetap sama, apa yang terjadi pada jam kerja dan waktu luang?",
      "options": [
        "Your total number of working hours per week will fall by 25%.",
        "Your total number of working hours per week will be 30 hours.",
        "Your total number of free hours per week will increase by 25%.",
        "Your total number of free hours per week will increase by 6.25%.",
        "Your total number of free hours per week will increase by 7.25%."
      ],
      "answerIndex": 3,
      "formulaHint": "Pendapatan awal = 40 x £20 = £800. Upah baru = £20 x 1,25 = £25. Jam kerja baru = £800 / £25 = 32 jam.",
      "solution": [
        "Pendapatan mingguan awal: 40 jam x £20 = £800. Kenaikan upah 25% menjadikan upah baru £20 x 1,25 = £25 per jam.",
        "Untuk menjaga pendapatan tetap £800/minggu, jam kerja baru menjadi £800 / £25 = 32 jam (turun 8 jam atau 20%, bukan 25%).",
        "Waktu luang baru = 168 - 32 = 136 jam (naik 8 jam dari 128 jam). Persentase kenaikan waktu luang = (8 / 128) x 100% = 6,25%."
      ],
      "explanation": "Pendapatan mingguan awal: 40 jam x £20 = £800. Kenaikan upah 25% menjadikan upah baru £20 x 1,25 = £25 per jam. Untuk menjaga pendapatan tetap £800/minggu, jam kerja baru menjadi £800 / £25 = 32 jam (turun 8 jam atau 20%, bukan 25%). Waktu luang baru = 168 - 32 = 136 jam (naik 8 jam dari 128 jam). Persentase kenaikan waktu luang = (8 / 128) x 100% = 6,25%.",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 34,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    },
    {
      "id": "osn-n-2024-39",
      "conceptKey": "osn:n:2024:makro-multiplier-credit-constrained-households",
      "grade": 11,
      "chapter": "Bab 5: Kebijakan Moneter & Kebijakan Fiskal",
      "subchapter_code": "11.03.03",
      "topic": "Makroekonomi & Kebijakan Moneter-Fiskal",
      "sourceType": "arsip_internet",
      "sourceLabel": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas (No. 39)",
      "source_url": "https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "questionType": "pg",
      "difficulty": 5,
      "bloom_level": "C5",
      "language": "en",
      "prompt": "Consider a €2.5 billion increase in investment in an economy with no taxation, exports, or imports. There are two scenarios: Scenario A: 80% of households are credit constrained and 20% are not. Scenario B: 20% of households are credit constrained and 80% are not. Based on this information and the two scenarios, select the correct option.",
      "translationId": "Kenaikan investasi €2,5 miliar terjadi di ekonomi tertutup tanpa pajak. Skenario A: 80% rumah tangga menghadapi kendala kredit (MPC = 1); Skenario B: 20% menghadapi kendala kredit (dan sisanya meratakan konsumsi, MPC = 0). Pilih pernyataan yang benar.",
      "options": [
        "The multiplier in Scenario A is 6.",
        "The MPC in Scenario A is five times larger than the MPC in Scenario B.",
        "The MPC in Scenario A is three times larger than the MPC in Scenario B.",
        "In the new goods market equilibrium, aggregate demand increases by €3.125 billion in Scenario B.",
        "In the new goods market equilibrium, aggregate demand would be €10 billion higher in Scenario A than Scenario B."
      ],
      "answerIndex": 3,
      "formulaHint": "Model CORE Econ: rumah tangga credit-constrained membelanjakan seluruh tambahan pendapatan (MPC = 1), sedangkan yang tidak terkendala meratakan konsumsi (MPC = 0), sehingga MPC agregat = proporsi rumah tangga credit-constrained; Multiplier k = 1 / (1 - MPC).",
      "solution": [
        "Pada Skenario A (80% credit-constrained): MPC_A = 0,8 -> k_A = 1 / (1 - 0,8) = 5 -> delta AD_A = 5 x €2,5 miliar = €12,5 miliar (bukan k = 6).",
        "Pada Skenario B (20% credit-constrained): MPC_B = 0,2 -> k_B = 1 / (1 - 0,2) = 1,25 -> delta AD_B = 1,25 x €2,5 miliar = €3,125 miliar.",
        "Perbandingan MPC_A / MPC_B = 0,8 / 0,2 = 4 kali (bukan 5 atau 3), dan selisih AD_A - AD_B = €9,375 miliar (bukan €10 miliar). Jadi pernyataan yang benar adalah D (€3,125 miliar)."
      ],
      "explanation": "Pada Skenario A (80% credit-constrained): MPC_A = 0,8 -> k_A = 1 / (1 - 0,8) = 5 -> delta AD_A = 5 x €2,5 miliar = €12,5 miliar (bukan k = 6). Pada Skenario B (20% credit-constrained): MPC_B = 0,2 -> k_B = 1 / (1 - 0,2) = 1,25 -> delta AD_B = 1,25 x €2,5 miliar = €3,125 miliar. Perbandingan MPC_A / MPC_B = 0,8 / 0,2 = 4 kali (bukan 5 atau 3), dan selisih AD_A - AD_B = €9,375 miliar (bukan €10 miliar). Jadi pernyataan yang benar adalah D (€3,125 miliar).",
      "level": "OSN-N",
      "year": 2024,
      "questionNumber": 39,
      "sourceName": "Naskah Resmi OSN-N Ekonomi 2024 - Puspresnas",
      "sourceRef": "docs/osn-sources/OSN-N_Ekonomi_2024_Defantri.pdf | https://drive.google.com/file/d/10BgrH6ZD9TDRTaUvqWkgLu0yyz3QGOMU/view",
      "keySource": "official_key"
    }
  ]
};

  return OSN_EKONOMI_DATA;
});
