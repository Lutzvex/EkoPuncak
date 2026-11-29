/* ==========================================================================
   EkoPuncak — Fuzzy Conversational Matcher & Economics Knowledge Engine
   File: src/core/rag-engine.js
   --------------------------------------------------------------------------
   - Dilengkapi normalisasi karakter berulang (`text.toLowerCase().replace(/(.)\1+/g, '$1')`)
     sehingga variasi ketikan seperti "hallo", "hallooo", "haai", "helo", "woy",
     "apa kabar?", "kamu sedang apa?", "sibuk gak" semuanya dikenali secara akurat.
   - TIDAK PERNAH menggunakan template statis "Pertanyaan menarik... Biar kita bisa bahas..."
     atau menyuruh memilih Mikro/Makro/Akuntansi saat pengguna mengobrol santai.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;

  const KEYS = ['A', 'B', 'C', 'D', 'E'];
  const getNickName = (fullName) => {
    const parts = String(fullName || 'Teman').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'Teman';
    if (parts.length > 1 && /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i.test(parts[0])) {
      return parts[1];
    }
    return parts[0];
  };

  /* Memori percakapan multi-turn */
  const memory = {
    lastTopicKey: null,
    lastChapterId: 'k10-1',
    activePracticeQuestion: null,
    turnCount: 0,
  };

  /**
   * Normalisasi fuzzy untuk mengenali variasi ejaan chat sehari-hari
   * Contoh: "hallooo" -> "halo", "haaiii" -> "hai", "apaa kabaar?" -> "apa kabar"
   */
  function normalizeFuzzy(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[?!.,;:~"'()[\]{}_*`]+/g, ' ')
      .replace(/(.)\1+/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Ensiklopedia Konsep Ringkas & Analogi Gampang (Kelas 10, 11, 12) */
  const TOPIC_KNOWLEDGE = {
    kelangkaan: {
      key: 'kelangkaan',
      chapterId: 'k10-1',
      grade: 10,
      title: 'Kelangkaan (Scarcity) & Biaya Peluang',
      concise: `**Kelangkaan (*scarcity*)** adalah kondisi ketika kebutuhan manusia yang tidak terbatas berhadapan dengan sumber daya (alat pemuas kebutuhan) yang jumlahnya terbatas.\n\nKarena adanya kelangkaan, kita harus memilih. Nilai dari **satu pilihan terbaik yang terpaksa kita korbankan** saat mengambil keputusan itulah yang disebut **Biaya Peluang (*Opportunity Cost*)**.`,
      simpleAnalogy: `Bayangkan kamu punya uang Rp25.000 di kantin. Kamu pengen beli bakso, es boba, dan kentang goreng, tapi uangmu cuma cukup buat beli bakso. Nah, kondisi uang yang terbatas itu **kelangkaan**, sedangkan batalnya kamu minum es boba (pilihan terbaik kedua yang kamu lepas) itu adalah **biaya peluang**-mu! 😊`,
      example: `Misalnya kamu ditawari kerja di Tempat A (gaji Rp5 juta/bulan) atau Tempat B (gaji Rp4,2 juta/bulan), tapi kamu memilih lanjut kuliah. Maka **biaya peluang** kamu bukanlah Rp9,2 juta, melainkan hanya satu nilai tertinggi yang kamu lepas, yaitu **Rp5 juta/bulan**.`,
      formula: `Biaya Peluang = Nilai dari 1 alternatif terbaik yang dikorbankan (tidak dipilih)`,
      followUpTaxOrChange: `Kalau harga barang kebutuhan naik sementara uang saku tetap, kelangkaan yang dirasakan konsumen makin kuat. Solusinya adalah menyusun ulang **skala prioritas**—mendahulukan kebutuhan primer/mendesak dan menunda kebutuhan tersier.`,
      sampleQuiz: {
        q: 'Raka ditawari bekerja di Bank A (gaji Rp6.000.000/bulan), Startup B (Rp5.200.000/bulan), atau membuka usaha dengan estimasi laba Rp4.500.000/bulan. Jika Raka memilih fokus kuliah S1, berapa biaya peluang per bulannya?',
        opts: ['Rp6.000.000', 'Rp5.200.000', 'Rp11.200.000', 'Rp15.700.000', 'Rp4.500.000'],
        a: 0,
        exp: 'Biaya peluang adalah nilai dari SATU alternatif terbaik yang dikorbankan (tidak dijumlahkan), yaitu gaji tertinggi di Bank A sebesar Rp6.000.000/bulan.',
      },
    },
    mikro_makro: {
      key: 'mikro_makro',
      chapterId: 'k10-1',
      grade: 10,
      title: 'Perbedaan Ekonomi Mikro & Makro',
      concise: `Perbedaan utamanya terletak pada **skala cakupan analisisnya**:\n\n- **Ekonomi Mikro** membahas perilaku ekonomi dalam lingkup kecil/individu, seperti keputusan konsumen, biaya produksi satu perusahaan, dan pembentukan harga di satu pasar.\n- **Ekonomi Makro** membahas perekonomian secara keseluruhan (agregat/nasional), seperti Pendapatan Nasional (PDB), inflasi, pengangguran, dan kebijakan moneter/fiskal.`,
      simpleAnalogy: `Gampangnya gini: **Ekonomi Mikro** itu seperti mengamati **satu pohon** di hutan (misal: kenapa harga kopi di kafe A naik?), sedangkan **Ekonomi Makro** itu melihat **seluruh hutan dari atas helikopter** (misal: kenapa harga seluruh barang di Indonesia naik/inflasi?).`,
      example: `- Contoh **Mikro**: Menganalisis dampak kenaikan harga tepung terhadap penjualan roti di Toko Kue Sari.\n- Contoh **Makro**: Menganalisis dampak kenaikan suku bunga *BI-Rate* terhadap laju inflasi nasional tahun ini.`,
      formula: `Mikro = Unit Individu (Konsumen, Produsen, Pasar)  |  Makro = Agregat Nasional (PDB, Inflasi, Pengangguran)`,
      sampleQuiz: {
        q: 'Manakah di antara topik berikut yang merupakan fokus kajian Ekonomi Makro?',
        opts: [
          'Dampak kenaikan suku bunga Bank Indonesia terhadap laju inflasi dan pengangguran nasional',
          'Perilaku konsumen dalam memilih merek sepatu olahraga di pusat perbelanjaan',
          'Strategi pabrik roti menetapkan harga jual untuk mencapai titik impas (BEP)',
          'Pergeseran kurva permintaan cabai merah di Pasar Induk Kramat Jati',
          'Perhitungan biaya bahan baku pada UMKM kerajinan kulit',
        ],
        a: 0,
        exp: 'Inflasi nasional, pengangguran agregat, dan kebijakan suku bunga Bank Sentral adalah variabel makroekonomi.',
      },
    },
    sistem_ekonomi: {
      key: 'sistem_ekonomi',
      chapterId: 'k10-2',
      grade: 10,
      title: 'Masalah Pokok & Sistem Ekonomi',
      concise: `Masalah pokok ekonomi modern dirumuskan menjadi tiga pertanyaan: **What** (barang apa & berapa banyak yang diproduksi), **How** (bagaimana teknik produksinya), dan **For Whom** (untuk siapa barang didistribusikan).\n\nUntuk menjawabnya, setiap negara menerapkan **Sistem Ekonomi**—mulai dari **Komando** (diatur penuh oleh pemerintah), **Pasar Bebas/Liberal** (diserahkan ke mekanisme pasar), hingga **Sistem Ekonomi Pancasila** di Indonesia (Pasal 33 UUD 1945) yang memadukan peran BUMN, Koperasi, dan Swasta.`,
      simpleAnalogy: `Ibarat mau bikin usaha katering kelas: **What** itu nentuin mau masak nasi goreng atau mie ayam, **How** itu nentuin mau masak manual atau pakai mesin otomatis, dan **For Whom** itu nentuin makanannya dijual untuk siswa atau guru.`,
      example: `Ketika pabrik tekstil memilih menggunakan mesin tenun otomatis hemat listrik dibanding tenaga manual agar biaya lebih efisien, pabrik tersebut sedang menjawab masalah pokok **How (Bagaimana cara memproduksi)**.`,
      formula: `Masalah Modern: What (Apa) · How (Bagaimana) · For Whom (Untuk Siapa)`,
      sampleQuiz: {
        q: 'Keputusan seorang produsen sepatu menentukan segmen pasar apakah untuk pelajar sekolah atau atlet profesional merupakan jawaban atas masalah pokok ekonomi modern, yaitu…',
        opts: ['For Whom', 'What', 'How', 'When', 'Where'],
        a: 0,
        exp: 'For Whom berkaitan dengan penentuan sasaran konsumen dan distribusi barang yang diproduksi.',
      },
    },
    konsumen_produsen: {
      key: 'konsumen_produsen',
      chapterId: 'k10-3',
      grade: 10,
      title: 'Perilaku Konsumen (Hukum Gossen) & Produksi',
      concise: `Dalam perilaku konsumen, **Hukum Gossen I** menyatakan bahwa jika kita mengonsumsi suatu barang terus-menerus, tambahan kepuasan (*Marginal Utility* / MU) yang kita rasakan akan makin lama makin turun hingga jenuh.\n\nSementara di sisi produsen, perusahaan menggabungkan faktor produksi (Tenaga Kerja, Modal, Alam, Keahlian) dan mencapai **Laba Maksimum** ketika penerimaan marjinal sama dengan biaya marjinal (**MR = MC**).`,
      simpleAnalogy: `Bayangkan kamu lagi haus banget terus minum segelas es jeruk: gelas pertama rasanya nikmat luar biasa (MU sangat tinggi). Gelas kedua masih enak tapi mulai biasa. Pas gelas keempat? Perutmu kembung dan nggak pengen lagi! Itulah **Hukum Gossen I**.`,
      example: `Jika UMKM kaos memiliki Biaya Tetap (FC) Rp4.000.000, biaya variabel per kaos (AVC) Rp40.000, dan harga jual (P) Rp60.000, maka Titik Impas (BEP) tercapai saat menjual \`4.000.000 ÷ (60.000 − 40.000) = 200 kaos\`.`,
      formula: `Keseimbangan Konsumen: MUx/Px = MUy/Py  |  BEP Unit = FC ÷ (P − AVC)  |  Laba Maksimum: MR = MC`,
      sampleQuiz: {
        q: 'Fenomena di mana tambahan kepuasan (Marginal Utility) konsumen terus menurun ketika mengonsumsi suatu barang secara berulang-ulang dalam satu waktu disebut…',
        opts: ['Hukum Gossen I', 'Hukum Gossen II', 'Hukum Permintaan', 'Law of Diminishing Returns', 'Keseimbangan Isoquant'],
        a: 0,
        exp: 'Hukum Gossen I (Law of Diminishing Marginal Utility) menjelaskan penurunan tambahan kepuasan saat konsumsi dilakukan terus-menerus.',
      },
    },
    permintaan_penawaran: {
      key: 'permintaan_penawaran',
      chapterId: 'k10-4',
      grade: 10,
      title: 'Permintaan, Penawaran & Keseimbangan Pasar',
      concise: `- **Hukum Permintaan (*Demand*):** Saat harga naik, jumlah barang yang diminta konsumen **turun** (berbanding terbalik, kurva miring dari kiri atas ke kanan bawah).\n- **Hukum Penawaran (*Supply*):** Saat harga naik, jumlah barang yang ditawarkan produsen **naik** (berbanding lurus).\n- **Keseimbangan Pasar (*Equilibrium*):** Tercapai saat jumlah diminta sama dengan jumlah ditawarkan (**$Q_d = Q_s$**).`,
      simpleAnalogy: `Kalau kamu jadi **pembeli** (Permintaan), pasti seneng kalau ada diskon harga murah. Sebaliknya kalau kamu jadi **pedagang** (Penawaran), kamu justru makin semangat jualan kalau harga barang lagi tinggi. Titik temu kesepakatan harga antara pembeli dan pedagang itulah **Harga Keseimbangan**!`,
      example: `Jika diketahui $Q_d = 60 - 2P$ dan $Q_s = -12 + 4P$, kita samakan keduanya: \`60 - 2P = -12 + 4P\` → \`72 = 6P\` → **$P^* = 12$** dan **$Q^* = 36$ unit**.`,
      formula: `Syarat Ekuilibrium: Qd = Qs  |  Setelah Pajak (t): Qs' = a + b(P − t)  |  Setelah Subsidi (s): Qs' = a + b(P + s)`,
      followUpTaxOrChange: `Kalau pemerintah mengenakan **pajak ($t$)** per unit, biaya penjual bertambah sehingga kurva penawaran bergeser ke kiri atas: **harga pasar ($P^*$) naik** dan **jumlah barang ($Q^*$) berkurang**.\n\nSebaliknya, kalau pemerintah memberi **subsidi ($s$)**, harga pasar jadi **lebih murah** dan jumlah barang yang terjual **meningkat**!`,
      sampleQuiz: {
        q: 'Diketahui fungsi permintaan Qd = 100 - 2P dan fungsi penawaran Qs = -20 + 4P. Berapakah harga keseimbangan (P*) dan jumlah keseimbangan (Q*) di pasar?',
        opts: [
          'P* = 20 dan Q* = 60 unit',
          'P* = 60 dan Q* = 20 unit',
          'P* = 15 dan Q* = 70 unit',
          'P* = 25 dan Q* = 50 unit',
          'P* = 30 dan Q* = 40 unit',
        ],
        a: 0,
        exp: 'Samakan Qd = Qs → 100 - 2P = -20 + 4P → 120 = 6P → P* = 20. Substitusikan ke Qd = 100 - 2(20) = 60 unit.',
      },
    },
    elastisitas: {
      key: 'elastisitas',
      chapterId: 'k10-5',
      grade: 10,
      title: 'Elastisitas Permintaan & Penawaran',
      concise: `**Elastisitas harga** mengukur seberapa peka perubahan jumlah barang yang diminta/ditawarkan akibat perubahan harga sebesar 1%.\n\n\`\`\`\nEd = | %ΔQ ÷ %ΔP | = | ((Q₂ − Q₁) ÷ Q₁) ÷ ((P₂ − P₁) ÷ P₁) |\n\`\`\`\n- **$|E_d| > 1$ (Elastis):** Konsumen sangat peka harga (contoh: barang elektronik/hiburan).\n- **$|E_d| < 1$ (Inelastis):** Konsumen kurang peka harga (contoh: beras/kebutuhan pokok).`,
      simpleAnalogy: `Coba bandingkan **beras** dan **tiket konser**: kalau harga beras naik 20%, orang tetap makan nasi (jumlah turun sedikit → **Inelastis**). Tapi kalau tiket nonton naik 20%, banyak orang langsung batal beli (jumlah turun drastis → **Elastis**).`,
      example: `Harga jus naik dari Rp10.000 ke Rp12.000 ($+\\%\\Delta P = 20\\%$), dan pembeli turun dari 100 ke 70 gelas ($-\\%\\Delta Q = -30\\%$). Maka $|E_d| = |-30\\% \\div 20\\%| = 1,5$ (**Elastis**).`,
      formula: `Ed = | %ΔQ ÷ %ΔP | = | ((Q₂ − Q₁)/Q₁) ÷ ((P₂ − P₁)/P₁) |  atau  Ed = | Q' × (P ÷ Q) |`,
      followUpTaxOrChange: `Jika permintaan suatu barang bersifat **Inelastis ($E_d < 1$)** dan pemerintah menaikkan pajak, sebagian besar beban pajak tersebut akan ditanggung oleh **konsumen** karena konsumen tetap membutuhkan barang tersebut walau harganya naik.`,
      sampleQuiz: {
        q: 'Saat harga kopi naik sebesar 10%, jumlah permintaan kopi turun sebesar 25%. Nilai koefisien elastisitas permintaan (|Ed|) dan sifatnya adalah…',
        opts: ['2,5 (Elastis)', '0,4 (Inelastis)', '2,5 (Inelastis)', '1,0 (Uniter)', '0,25 (Elastis Sempurna)'],
        a: 0,
        exp: '|Ed| = |%ΔQ ÷ %ΔP| = |-25% ÷ 10%| = 2,5. Karena 2,5 > 1, maka bersifat Elastis.',
      },
    },
    pasar_bank_koperasi: {
      key: 'pasar_bank_koperasi',
      chapterId: 'k10-6',
      grade: 10,
      title: 'Struktur Pasar, Bank Sentral, OJK & Koperasi',
      concise: `- **Struktur Pasar:** Terbagi menjadi Persaingan Sempurna (banyak penjual, barang homogen), Monopolistik (barang terdiferensiasi), Oligopoli (sedikit penjual raksasa), dan Monopoli (1 penjual penguasa pasar).\n- **Lembaga Keuangan:** **Bank Indonesia (BI)** mengatur kebijakan moneter & sistem pembayaran (QRIS/BI-FAST), sedangkan **OJK** mengawasi kesehatan bank, pasar modal, dan lembaga keuangan non-bank.\n- **Koperasi:** Membagikan **Sisa Hasil Usaha (SHU)** berdasarkan proporsi Jasa Modal (simpanan) dan Jasa Anggota (transaksi).`,
      simpleAnalogy: `Di sektor keuangan, **Bank Indonesia** itu seperti pengatur lalu lintas uang satu negara (menjaga agar Rupiah stabil), sedangkan **OJK** itu seperti dokter pengawas yang memeriksa kesehatan tiap-tiap bank, asuransi, dan aplikasi fintech supaya uang masyarakat aman.`,
      example: `Jika Koperasi memiliki SHU Rp50 juta dengan alokasi Jasa Modal 20% (Rp10 juta), total simpanan koperasi Rp100 juta, dan simpanan Budi Rp5 juta (5%), maka Jasa Modal yang diterima Budi adalah \`5% × Rp10 juta = Rp500.000\`.`,
      formula: `SHU Anggota = Jasa Modal + Jasa Transaksi Anggota`,
      sampleQuiz: {
        q: 'Lembaga independen yang bertugas mengatur dan mengawasi kegiatan jasa keuangan di sektor Perbankan, Pasar Modal, dan IKNB adalah…',
        opts: ['Otoritas Jasa Keuangan (OJK)', 'Bank Indonesia (BI)', 'Lembaga Penjamin Simpanan (LPS)', 'Kementerian Keuangan', 'Badan Pemeriksa Keuangan (BPK)'],
        a: 0,
        exp: 'Sesuai UU No. 21 Tahun 2011, OJK melakukan pengawasan mikroprudensial terhadap Perbankan, Pasar Modal, dan IKNB.',
      },
    },
    pdb: {
      key: 'pdb',
      chapterId: 'k11-1',
      grade: 11,
      title: 'Pendapatan Nasional (PDB / GDP)',
      concise: `**Pendapatan Nasional** adalah total nilai barang dan jasa akhir yang dihasilkan suatu negara dalam satu tahun. Metode yang paling sering digunakan adalah **Metode Pengeluaran**:\n\n\`\`\`\nY = C + I + G + (X − M)\n\`\`\`\ndi mana **C** = Konsumsi rumah tangga, **I** = Investasi, **G** = Belanja pemerintah, **X** = Ekspor, dan **M** = Impor.`,
      simpleAnalogy: `Bayangkan kita mau menghitung total belanja di satu negara selama setahun: kita jumlahkan belanja keluarga (**C**), belanja perusahaan beli mesin (**I**), belanja pemerintah bangun jalan/sekolah (**G**), ditambah barang kita yang dibeli luar negeri (**X**) dikurangi barang impor (**M**).`,
      example: `Jika diketahui $C = 850$, $I = 320$, $G = 280$, $X = 210$, dan $M = 160$ (dalam triliun Rp), maka:\n\`Y = 850 + 320 + 280 + (210 − 160) = 1.450 + 50 = Rp1.500 triliun\`.`,
      formula: `Pengeluaran: Y = C + I + G + (X − M)  |  Pendapatan: Y = r + w + i + p`,
      followUpTaxOrChange: `Jika pemerintah menaikkan pajak langsung (PPh), maka **Disposable Income (DI)** atau pendapatan siap belanjanya masyarakat akan berkurang ($DI = PI - \\text{Pajak Langsung}$), sehingga konsumsi rumah tangga ($C$) ikut melambat.`,
      sampleQuiz: {
        q: 'Diketahui data ekonomi suatu negara (dalam triliun Rp): Konsumsi (C) = 600, Investasi (I) = 250, Pengeluaran Pemerintah (G) = 200, Ekspor (X) = 180, dan Impor (M) = 130. Besar Pendapatan Nasional (Y) adalah…',
        opts: ['Rp1.100 triliun', 'Rp1.050 triliun', 'Rp1.360 triliun', 'Rp950 triliun', 'Rp1.230 triliun'],
        a: 0,
        exp: 'Y = C + I + G + (X - M) = 600 + 250 + 200 + (180 - 130) = 1.050 + 50 = Rp1.100 triliun.',
      },
    },
    inflasi: {
      key: 'inflasi',
      chapterId: 'k11-4',
      grade: 11,
      title: 'Indeks Harga & Inflasi',
      concise: `**Inflasi** adalah kenaikan harga barang dan jasa secara umum dan terus-menerus dalam periode tertentu, yang menyebabkan daya beli uang menurun.\n\n\`\`\`\nLaju Inflasi = ((IHK_t − IHK_{t-1}) ÷ IHK_{t-1}) × 100%\n\`\`\`\nPenyebab utamanya bisa karena lonjakan permintaan masyarakat (***Demand-Pull Inflation***) atau karena naiknya biaya produksi/bahan baku (***Cost-Push Inflation***).`,
      simpleAnalogy: `Dulu uang Rp10.000 bisa dapat semangkuk bakso komplit pakai es teh. Sekarang Rp10.000 cuma dapat baksonya saja tanpa minum. Uangnya tetap Rp10.000, tapi daya belinya menyusut karena harga-harga naik—itulah **inflasi**!`,
      example: `Jika Indeks Harga Konsumen (IHK) bulan lalu ` + '`120`' + ` dan bulan ini naik menjadi ` + '`123`' + `, maka laju inflasinya adalah \`((123 − 120) ÷ 120) × 100% = 2,5%\`.`,
      formula: `Laju Inflasi = ((IHK_t − IHK_{t-1}) ÷ IHK_{t-1}) × 100%  |  Irving Fisher: M × V = P × T`,
      followUpTaxOrChange: `Untuk meredam inflasi yang terlalu tinggi, Bank Indonesia biasanya **menaikkan suku bunga (*BI-Rate*)** dan menjual surat berharga, sedangkan pemerintah dapat mengendalikan belanja serta menjaga pasokan barang pokok.`,
      sampleQuiz: {
        q: 'Jika Indeks Harga Konsumen (IHK) naik dari 110 menjadi 115,5 pada bulan berikutnya, berapakah laju inflasi pada bulan tersebut?',
        opts: ['5,0%', '5,5%', '4,76%', '10,5%', '2,5%'],
        a: 0,
        exp: 'Laju Inflasi = ((115,5 - 110) ÷ 110) × 100% = (5,5 ÷ 110) × 100% = 5,0%.',
      },
    },
    moneter_fiskal_pajak: {
      key: 'moneter_fiskal_pajak',
      chapterId: 'k11-5',
      grade: 11,
      title: 'Kebijakan Moneter, Fiskal, APBN & Pajak',
      concise: `- **Kebijakan Moneter** dijalankan oleh **Bank Indonesia** untuk mengatur jumlah uang beredar melalui Suku Bunga (*BI-Rate*), Operasi Pasar Terbuka (OPT), dan Giro Wajib Minimum (GWM).\n- **Kebijakan Fiskal** dijalankan oleh **Pemerintah** melalui pengaturan **Pajak** dan **Belanja Negara (APBN/APBD)**.`,
      simpleAnalogy: `Bayangkan perekonomian seperti mobil: saat mobil melaju terlalu kencang/panas (**Inflasi tinggi**), BI & Pemerintah menginjak **rem** (menaikkan bunga & pajak). Saat mobil melambat/lesu (**Resesi**), mereka menginjak **gas** (menurunkan bunga & memperbanyak belanja proyek).`,
      example: `Untuk menghitung **PPh Pasal 21 (UU HPP)** atas Penghasilan Kena Pajak (PKP) Rp80 juta/tahun:\n- Lapis 1 (5% × Rp60 juta) = Rp3.000.000\n- Lapis 2 (15% × sisa Rp20 juta) = Rp3.000.000\n- Total PPh 21 = **Rp6.000.000/tahun** (atau Rp500.000/bulan).`,
      formula: `Tarif PPh 21 (UU HPP): 0–60 Jt (5%) · 60–250 Jt (15%) · 250–500 Jt (25%)`,
      sampleQuiz: {
        q: 'Saat perekonomian mengalami inflasi tinggi, langkah Kebijakan Moneter Kontraktif yang tepat diambil oleh Bank Indonesia adalah…',
        opts: [
          'Menaikkan suku bunga BI-Rate, menjual surat berharga (OPT), dan menaikkan GWM',
          'Menurunkan suku bunga BI-Rate dan membeli surat berharga dari masyarakat',
          'Menaikkan tarif Pajak Pertambahan Nilai (PPN) di dalam APBN',
          'Menurunkan rasio Giro Wajib Minimum (GWM) bank umum',
          'Melonggarkan syarat pemberian kredit konsumtif',
        ],
        a: 0,
        exp: 'Untuk mengurangi jumlah uang beredar saat inflasi, BI menaikkan BI-Rate, menjual surat berharga di pasar terbuka, dan menaikkan GWM.',
      },
    },
    kurs_valas: {
      key: 'kurs_valas',
      chapterId: 'k11-8',
      grade: 11,
      title: 'Perdagangan Internasional & Kurs Valuta Asing',
      concise: `Dalam penukaran mata uang asing (Valas), kuncinya adalah **selalu gunakan sudut pandang Bank / Money Changer**:\n\n- Saat kamu **menukar Valas (USD) menjadi Rupiah**, bank membeli USD darimu → gunakan **Kurs Beli**.\n- Saat kamu **membeli Valas (USD) dengan Rupiah** (misal mau ke luar negeri/impor), bank menjual USD kepadamu → gunakan **Kurs Jual**.`,
      simpleAnalogy: `Ingat saja kata **"BANK"**: kalau kamu datang bawa Dolar mau ditukar ke Rupiah, Bank itu lagi **MEMBELI** Dolarmu, jadi pakai **Kurs Beli**. Kalau kamu butuh Dolar, Bank lagi **MENJUAL** Dolar ke kamu, jadi pakai **Kurs Jual**!`,
      example: `Jika Kurs Jual USD 1 = Rp16.400 dan Kurs Beli = Rp16.200, lalu kamu menukar sisa liburan USD 200 ke Rupiah, kamu menerima \`200 × Rp16.200 (Kurs Beli) = Rp3.240.000\`.`,
      formula: `Valas → Rupiah = Valas × Kurs Beli  |  Rupiah → Valas = Rupiah ÷ Kurs Jual`,
      sampleQuiz: {
        q: 'Rina menukarkan uang tabungannya sebesar Rp32.800.000 menjadi Dolar AS (USD) untuk persiapan studi. Jika di bank tercatat Kurs Jual USD 1 = Rp16.400 dan Kurs Beli = Rp16.200, berapa USD yang diterima Rina?',
        opts: ['USD 2.000', 'USD 2.024,69', 'USD 1.980', 'USD 2.050', 'USD 1.950'],
        a: 0,
        exp: 'Karena Rina membeli USD dari bank, berlaku Kurs Jual (Rp16.400). Maka USD diterima = Rp32.800.000 ÷ Rp16.400 = USD 2.000.',
      },
    },
    persamaan_akuntansi: {
      key: 'persamaan_akuntansi',
      chapterId: 'k12-2',
      grade: 12,
      title: 'Persamaan Dasar Akuntansi (H = U + M)',
      concise: `Prinsip utama akuntansi adalah keseimbangan antara **Harta (Aset)** yang dimiliki perusahaan dengan sumber pendanaannya, yaitu **Utang (Liabilitas)** dan **Modal (Ekuitas)**:\n\n\`\`\`\nHarta (Aset) = Utang (Liabilitas) + Modal (Ekuitas)\nModal Akhir  = Modal Awal + (Pendapatan − Beban) − Prive\n\`\`\``,
      simpleAnalogy: `Bayangkan kamu punya motor seharga **Rp20 juta (Harta)**. Waktu beli, uang tabunganmu sendiri **Rp12 juta (Modal)** dan sisanya pinjam ke koperasi **Rp8 juta (Utang)**. Jadi nilai barang yang kamu pegang pasti sama dengan jumlah utang ditambah modalmu sendiri ($20 = 8 + 12$)!`,
      example: `Jika bengkel memiliki Harta Rp120 juta dan Utang Rp40 juta, maka Modalnya adalah **Rp80 juta**. Saat menerima pendapatan jasa tunai Rp5 juta, Kas (Harta) bertambah Rp5 juta dan Modal juga bertambah Rp5 juta sehingga tetap seimbang.`,
      formula: `Harta = Utang + Modal  |  Modal Akhir = Modal Awal + Laba Bersih − Prive`,
      sampleQuiz: {
        q: 'Sebuah perusahaan jasa memiliki Total Aset Rp150.000.000 dan Liabilitas (Utang) Rp45.000.000. Jika selama bulan berjalan perusahaan memperoleh Laba Bersih Rp20.000.000 dan pemilik mengambil Prive Rp5.000.000, berapakah Modal Akhir perusahaan?',
        opts: ['Rp120.000.000', 'Rp105.000.000', 'Rp125.000.000', 'Rp130.000.000', 'Rp115.000.000'],
        a: 0,
        exp: 'Modal Awal = 150 juta - 45 juta = Rp105 juta. Modal Akhir = Modal Awal + Laba - Prive = 105 + 20 - 5 = Rp120.000.000.',
      },
    },
    jurnal_akuntansi: {
      key: 'jurnal_akuntansi',
      chapterId: 'k12-3',
      grade: 12,
      title: 'Jurnal Umum, Debit-Kredit & Ayat Jurnal Penyesuaian (AJP)',
      concise: `Untuk mencatat transaksi ke **Jurnal Umum**, gunakan jembatan keledai saldo normal **H-B-Prive** vs **U-M-P**:\n\n- **Harta, Beban, dan Prive** → Bertambah di **Debit (D)**, berkurang di **Kredit (K)**.\n- **Utang, Modal, dan Pendapatan** → Bertambah di **Kredit (K)**, berkurang di **Debit (D)**.`,
      simpleAnalogy: `Hafalkan saja **"HaBePri suka Debit"**: kalau **Ha**rta, **Be**ban, atau **Pri**ve naik, taruh di **Debit**. Sisanya (**U**tang, **M**odal, **P**endapatan) kalau naik taruh di **Kredit**!`,
      example: `Membeli peralatan secara kredit seharga Rp10.000.000:\n- **Peralatan** (Harta bertambah) → **Debit Rp10.000.000**\n- **Utang Usaha** (Utang bertambah) → **Kredit Rp10.000.000**`,
      formula: `Harta, Beban, Prive (+) → DEBIT  |  Utang, Modal, Pendapatan (+) → KREDIT`,
      sampleQuiz: {
        q: 'Pada Neraca Saldo 31 Desember tercatat akun Perlengkapan sebesar Rp4.000.000. Pada akhir periode, perlengkapan yang masih tersisa di gudang adalah Rp1.500.000. Ayat Jurnal Penyesuaian (AJP) yang tepat adalah…',
        opts: [
          '(D) Beban Perlengkapan Rp2.500.000; (K) Perlengkapan Rp2.500.000',
          '(D) Beban Perlengkapan Rp1.500.000; (K) Perlengkapan Rp1.500.000',
          '(D) Perlengkapan Rp2.500.000; (K) Beban Perlengkapan Rp2.500.000',
          '(D) Beban Perlengkapan Rp4.000.000; (K) Kas Rp4.000.000',
          '(D) Ikhtisar Laba/Rugi Rp1.500.000; (K) Perlengkapan Rp1.500.000',
        ],
        a: 0,
        exp: 'Nilai perlengkapan yang sudah terpakai menjadi beban = Rp4.000.000 - Rp1.500.000 = Rp2.500.000, dicatat (D) Beban Perlengkapan dan (K) Perlengkapan.',
      },
    },
    hpp_dagang: {
      key: 'hpp_dagang',
      chapterId: 'k12-6',
      grade: 12,
      title: 'Akuntansi Perusahaan Dagang & Harga Pokok Penjualan (HPP)',
      concise: `**Harga Pokok Penjualan (HPP)** adalah total biaya perolehan dari barang dagangan yang berhasil terjual selama satu periode:\n\n\`\`\`\nPembelian Bersih = (Pembelian + Beban Angkut Pembelian) − (Retur + Potongan Pembelian)\nHPP              = Persediaan Awal + Pembelian Bersih − Persediaan Akhir\n\`\`\`\n*(Catatan: Beban Angkut Penjualan tidak masuk HPP karena merupakan beban operasional).*`,
      simpleAnalogy: `Bayangkan di lemari tokomu awalnya ada **30 baju (Persediaan Awal)**. Bulan ini kamu kulakan bersih **85 baju (Pembelian Bersih)**, jadi total ada **115 baju siap jual (BTUD)**. Pas akhir bulan dicek sisa **25 baju (Persediaan Akhir)**. Berarti baju yang laku terjual (HPP) adalah \`115 − 25 = 90 baju\`!`,
      example: `Jika Persediaan Awal Rp30 juta, Pembelian Bersih Rp85 juta, dan Persediaan Akhir Rp25 juta, maka **HPP = 30 + 85 − 25 = Rp90 juta**.`,
      formula: `HPP = Persediaan Awal + Pembelian Bersih − Persediaan Akhir  |  Laba Kotor = Penjualan Bersih − HPP`,
      sampleQuiz: {
        q: 'PD Maju mencatat Persediaan Awal Rp25.000.000, Pembelian Bersih Rp90.000.000, Beban Angkut Penjualan Rp4.000.000, dan Persediaan Akhir Rp20.000.000. Berapakah besar Harga Pokok Penjualan (HPP)?',
        opts: ['Rp95.000.000', 'Rp99.000.000', 'Rp85.000.000', 'Rp115.000.000', 'Rp91.000.000'],
        a: 0,
        exp: 'HPP = Persediaan Awal (25 jt) + Pembelian Bersih (90 jt) - Persediaan Akhir (20 jt) = Rp95.000.000. Beban Angkut Penjualan bukan komponen HPP.',
      },
    },
  };

  function detectTopicKey(text) {
    const low = String(text || '').toLowerCase();
    if (/bedanya.*mikro.*makro|mikro.*dan.*makro|ekonomi mikro.*ekonomi makro/i.test(low)) return 'mikro_makro';
    if (/pendapatan nasional|\bpdb\b|\bgdp\b|\bgnp\b|\bnni\b|\bc\s*=\s*\d+/i.test(low)) return 'pdb';
    if (/elastisitas|\bp1\b|\bq1\b|koefisien ed|inelastis/i.test(low)) return 'elastisitas';
    if (/keseimbangan pasar|ekuilibrium|\bqd\b|\bqs\b|kurva permintaan|kurva penawaran|hukum permintaan|hukum penawaran|ceiling price|floor price/i.test(low)) return 'permintaan_penawaran';
    if (/inflasi|deflasi|indeks harga|\bihk\b|laspeyres|paasche|irving fisher|mv\s*=\s*pt/i.test(low)) return 'inflasi';
    if (/moneter|fiskal|bi-rate|bi rate|diskonto|gwm|operasi pasar terbuka|apbn|apbd|pph|pbb|ppn|perpajakan|pajak penghasilan/i.test(low)) return 'moneter_fiskal_pajak';
    if (/\bkurs\b|valas|valuta asing|\busd\b|dolar|yen|sgd|perdagangan internasional|ekspor|impor|keunggulan mutlak|keunggulan komparatif/i.test(low)) return 'kurs_valas';
    if (/persamaan dasar akuntansi|h\s*=\s*u\s*\+\s*m|harta.*utang|aset.*liabilitas|modal akhir|modal awal/i.test(low)) return 'persamaan_akuntansi';
    if (/jurnal umum|debit|kredit|saldo normal|buku besar|neraca saldo|jurnal penyesuaian|\bajp\b|kertas kerja|worksheet|perlengkapan/i.test(low)) return 'jurnal_akuntansi';
    if (/\bhpp\b|harga pokok penjualan|persediaan awal|pembelian bersih|btud|laba kotor|perusahaan dagang|jurnal khusus|2\/10|fob/i.test(low)) return 'hpp_dagang';
    if (/kelangkaan|scarcity|biaya peluang|opportunity cost|skala prioritas|prinsip ekonomi|motif ekonomi/i.test(low)) return 'kelangkaan';
    if (/what.*how.*for whom|masalah pokok ekonomi|sistem ekonomi|ekonomi pancasila|komando|pasar bebas/i.test(low)) return 'sistem_ekonomi';
    if (/gossen|marginal utility|indiferensi|indifference|budget line|isoquant|isocost|diminishing returns|\bbep\b|titik impas|biaya produksi/i.test(low)) return 'konsumen_produsen';
    if (/struktur pasar|persaingan sempurna|monopoli|oligopoli|bank sentral|bank indonesia|\bojk\b|\blps\b|pasar modal|saham|obligasi|qris|koperasi|\bshu\b|bumn|bums|manajemen|poac/i.test(low)) return 'pasar_bank_koperasi';
    return null;
  }

  /**
   * Klasifikasi Maksud Pesan menggunakan Fuzzy Normalization:
   * Mengenali "hallo", "hallooo", "haai", "apa kabar?", "kamu sedang apa?",
   * "lagi ngapain", "sibuk gak", "bantu aku", "pusing", "makasih", dll.
   */
  function classifyIntent(rawText) {
    const raw = String(rawText || '').trim();
    const clean = raw
      .toLowerCase()
      .replace(/[?!.,;:~"'()[\]{}]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const fuzzy = normalizeFuzzy(raw);

    if (!fuzzy) return { type: 'greeting', isSmallTalk: true };

    /* 1. Cek jika siswa sedang menjawab soal kuis interaktif di chat ("A", "B", "C", "D", "E") */
    if (memory.activePracticeQuestion) {
      const ansMatch = clean.match(/^(?:jawaban(?:nya)?\s+|pilih\s+|opsi\s+)?([abcde])$/i);
      if (ansMatch) {
        return { type: 'answer_attempt', isSmallTalk: false, chosenLetter: ansMatch[1].toUpperCase() };
      }
    }

    const detectedTopic = detectTopicKey(raw);
    const hasNumbersOrMath = /\d+.*(?:\d+|jt|juta|ribu|triliun|%|unit)|\bc\s*=\s*\d+|\bp1\s*=\s*\d+|\bqd\b|\bqs\b/i.test(raw);

    /* 2. Pertanyaan tindak lanjut (Multi-turn Follow-ups) */
    if (/^(contoh(?:nya)?(\s+gimana|\s+dong|\s+apa)?|kasih contoh(\s+dong|\s+nyata)?|contoh soal(?:nya)?(\s+dong)?)$/i.test(clean)) {
      return { type: 'followup_example', isSmallTalk: false, topicKey: detectedTopic || memory.lastTopicKey };
    }
    if (/\b(jelasin lebih (gampang|mudah|sederhana|simpel)|bahasa (gampangnya|simpelnya|mudahnya)|analoginya|maksudnya gimana|masih bingung maksudnya|kurang paham)\b/i.test(clean) && !detectedTopic) {
      return { type: 'followup_simple', isSmallTalk: false, topicKey: memory.lastTopicKey || 'kelangkaan' };
    }
    if (/\b(kasih 1 soal|kasih satu soal|coba tes aku|tes aku dong|minta 1 soal|soal latihan lagi|kasih soal dong)\b/i.test(clean)) {
      return { type: 'followup_quiz', isSmallTalk: false, topicKey: detectedTopic || memory.lastTopicKey || 'permintaan_penawaran' };
    }
    if (/\b(terus kalau|gimana kalau|kalau misalnya|seandainya)\b.*\b(pajak(?:nya)?|subsidi(?:nya)?|harga(?:nya)?|naik|turun)\b/i.test(clean)) {
      return { type: 'followup_tax', isSmallTalk: false, topicKey: detectedTopic || memory.lastTopicKey || 'permintaan_penawaran' };
    }
    if (/^(rumus(?:nya)?(\s+apa)?(\s+tadi)?|kalau rumusnya(\s+gimana)?|rumus cepatnya(\s+apa)?)$/i.test(clean) && !detectedTopic) {
      return { type: 'followup_formula', isSmallTalk: false, topicKey: memory.lastTopicKey || 'pdb' };
    }

    /* 3. Fuzzy Conversational Matcher (Sapaan, Kabar, Aktivitas, Identitas, Bantuan, Basa-basi) */
    if (!detectedTopic && !hasNumbersOrMath) {
      /* a. Menanyakan Kabar ("apa kabar", "gimana kabarmu", "sehat?", "apakabar") */
      if (/\b(apa kabar|apakabar|gimana kabar|bagaimana kabar|kabar gimana|kabarmu|sehat)\b/i.test(fuzzy)) {
        return { type: 'how_are_you', isSmallTalk: true };
      }

      /* b. Menanyakan Aktivitas ("kamu sedang apa", "sedang apa", "lagi apa", "lagi ngapain", "sibuk gak") */
      if (/\b(sedang apa|lagi apa|lagi ngapain|ngapain|sibuk gak|sibuk ga|lagi sibuk|aktivitasmu)\b/i.test(fuzzy)) {
        return { type: 'activity', isSmallTalk: true };
      }

      /* c. Menanyakan Identitas / Kemampuan ("siapa kamu", "kamu siapa", "nama kamu", "bisa bantu apa") */
      if (/\b(siapa kamu|kamu siapa|ini siapa|nama kamu|namamu|kamu ai|kamu bot|bisa bantu apa|bisa ngapain|fitur apa|tugasmu)\b/i.test(fuzzy)) {
        return { type: 'identity', isSmallTalk: true };
      }

      /* d. Meminta Bantuan / Curhat Belajar ("bantu aku", "tolong", "pusing", "capek", "bingung", "susah") */
      if (/\b(bantu aku|bantuin|tolongin|tolong|pusing|capek|cape|lelah|bingung|susah|ngantuk|stres|malas|mager|takut ujian|besok ulangan|besok ujian)\b/i.test(fuzzy)) {
        return { type: 'mood_help', isSmallTalk: true };
      }

      /* e. Tes Koneksi ("tes", "test", "cek", "ping") */
      if (/^(tes|test|testing|cek|cek 1 2 3|ping|halo tes|hai tes)$/i.test(fuzzy)) {
        return { type: 'check', isSmallTalk: true };
      }

      /* f. Terima kasih / Konfirmasi / Reaksi singkat ("makasih", "terima kasih", "keren", "ok", "oke", "paham", "iya") */
      if (
        /^(makasih|mksh|terima kasih|trims|thanks|thank you|thx|mantap|keren|oke|ok|okay|siap|sip|paham|ngerti|mengerti|oh gitu|wah keren|bagus|good|nice|iya|ya|yap|yoi|boleh|lanjut|gas|haha|hehe|wkwk|hihi)(\s+(kak|ya|banyak|banget|ekotutor|dong|sip))?$/i.test(fuzzy)
      ) {
        return { type: 'thanks', isSmallTalk: true };
      }

      /* g. Sapaan ("halo", "hallo" -> fuzzy "halo", "hai", "helo", "hi", "hey", "p", "woy", "pagi", "siang", "sore", "malam", "assalamualaikum") */
      const fuzzyWords = fuzzy.split(' ');
      if (
        /^(halo|hai|helo|hi|hey|hei|yo|woy|woi|p|permisi|punten|asalamualaikum|assalamualaikum|selamat\s+(pagi|siang|sore|malam)|pagi|siang|sore|malam|kak|kakak|min|bro|sis|gan)\b/i.test(fuzzy) &&
        fuzzyWords.length <= 5
      ) {
        return { type: 'greeting', isSmallTalk: true };
      }
    }

    /* 4. Pertanyaan Konsep Singkat vs Bedah Mendalam */
    const isShortQuestion =
      !hasNumbersOrMath &&
      clean.split(' ').length <= 9 &&
      !/\b(bab aktif|video aktif|ringkas materi|buat kuis|5 opsi|lengkap|langkah|rekomendasi|jurnal umum)\b/i.test(clean) &&
      (/\b(apa itu|pengertian|artinya|definisi|maksud dari|rumus|bedanya|perbedaan)\b/i.test(clean) || Boolean(detectedTopic));

    if (isShortQuestion && detectedTopic) {
      return { type: 'concise_concept', isSmallTalk: false, topicKey: detectedTopic };
    }

    return { type: 'deep_economics', isSmallTalk: false, topicKey: detectedTopic };
  }

  /**
   * Balasan natural, spesifik, dan manusiawi untuk semua sapaan & obrolan santai.
   */
  function buildSmallTalkReply(rawText, userName = 'Teman') {
    const intent = classifyIntent(rawText);
    const firstName = getNickName(userName);
    const seed = String(rawText || '').length + new Date().getSeconds();

    if (intent.type === 'how_are_you') {
      return `Kabar baik, ${firstName}! 😊 Siap nemenin kamu belajar atau ngobrol nih. Kamu sendiri gimana hari ini, lagi santai atau lagi kejar materi?`;
    }

    if (intent.type === 'activity') {
      return `Lagi standby aja nih nungguin kamu ngajak diskusi! 😄 Mau ngobrol santai dulu atau ada tugas Ekonomi yang lagi kamu kerjain?`;
    }

    if (intent.type === 'identity') {
      return `Kenalin, aku **EkoTutor AI**, teman belajar dan diskusi kamu di EkoPuncak 😊 Kalau ada konsep yang bikin bingung atau soal hitungan yang mau dicek bareng, tinggal obrolin aja sama aku!`;
    }

    if (intent.type === 'mood_help') {
      const low = normalizeFuzzy(rawText);
      if (/\b(pusing|capek|cape|lelah|ngantuk|stres|malas|mager)\b/.test(low)) {
        return `Istirahat sejenak dan tarik napas dulu ya, ${firstName} ☕ Nggak usah diporsir sekaligus. Nanti kalau udah agak enakan, kasih tahu aja bagian mana yang paling bikin pusing biar kita bahas pelan-pelan pakai cara gampang!`;
      }
      return `Siap, pasti aku bantuin kok ${firstName}! 🙌 Ceritain aja bagian mana yang lagi kamu kerjain atau soal apa yang bikin bingung.`;
    }

    if (intent.type === 'check') {
      return `Halo ${firstName}! 👋 Aku aktif dan siap ngobrol. Ada yang mau kita diskusikan hari ini?`;
    }

    if (intent.type === 'thanks') {
      const low = normalizeFuzzy(rawText);
      if (/^(ok|oke|okay|siap|sip|paham|ngerti|mengerti|oh gitu|iya|ya|boleh|lanjut|gas)\b/.test(low)) {
        return `Mantap, ${firstName}! 👍 Kalau mau lanjut ke bagian berikutnya atau mau coba latihan soal singkat, langsung kabari aja ya.`;
      }
      const replies = [
        `Sama-sama, ${firstName}! 😊 Senang bisa bantu. Kabari aja ya kalau ada yang pengen diobrolin lagi.`,
        `Siap, sama-sama ya ${firstName}! 🙌 Semangat terus hari ini!`,
      ];
      return replies[seed % replies.length];
    }

    const greetings = [
      `Halo ${firstName}! 👋 Gimana hari ini, mau ngobrol santai dulu atau ada materi yang lagi pengen dibahas?`,
      `Hai ${firstName}! 😊 Senang kamu mampir. Lagi pengen diskusi atau ada soal yang mau kita kerjain bareng?`,
      `Halo juga, ${firstName}! 👋 Ada yang bisa kubantu hari ini?`,
    ];
    return greetings[seed % greetings.length];
  }

  /**
   * Menjawab pertanyaan secara adaptif dan multi-turn.
   */
  function generateAdaptiveReply(rawText, userName = 'Teman', activeCtx = null, fallbackChapterHandler = null) {
    memory.turnCount += 1;
    const firstName = getNickName(userName);
    const intent = classifyIntent(rawText);

    if (intent.isSmallTalk) {
      return buildSmallTalkReply(rawText, userName);
    }

    /* 1. Evaluasi jawaban kuis interaktif 1 soal ("A", "B", "C", "D", "E") */
    if (intent.type === 'answer_attempt' && memory.activePracticeQuestion) {
      const pq = memory.activePracticeQuestion;
      const chosenIdx = KEYS.indexOf(intent.chosenLetter);
      const isCorrect = chosenIdx === pq.a;
      memory.activePracticeQuestion = null;

      if (isCorrect) {
        return `**Tepat sekali, ${firstName}! Jawabanmu (${KEYS[pq.a]}. ${pq.opts[pq.a]}) 100% benar!** 🎉\n\n**Kenapa tepat?** ${pq.exp}\n\nMau coba 1 soal lagi atau lanjut bahas topik lain?`;
      }
      return `Hampir tepat, ${firstName}! Jawaban kamu **${intent.chosenLetter}**, sedangkan kunci yang benar adalah **${KEYS[pq.a]}. ${pq.opts[pq.a]}** 💡\n\n**Pembahasannya:** ${pq.exp}\n\nGimana, sudah kebayang alurnya? Kalau mau coba soal lain tinggal bilang *"kasih 1 soal latihan"* ya!`;
    }

    const userGrade = (EK.store && typeof EK.store.userGrade === 'function')
      ? EK.store.userGrade()
      : (activeCtx && Number(activeCtx.grade_level)) || 11;
    const defaultTopicByGrade = userGrade === 10
      ? 'permintaan_penawaran'
      : userGrade === 12
        ? 'persamaan_akuntansi'
        : 'pdb';
    const topicKey = intent.topicKey || memory.lastTopicKey || defaultTopicByGrade;
    const tk = TOPIC_KNOWLEDGE[topicKey] || TOPIC_KNOWLEDGE[defaultTopicByGrade] || TOPIC_KNOWLEDGE.permintaan_penawaran;
    if (intent.topicKey) {
      memory.lastTopicKey = intent.topicKey;
      memory.lastChapterId = tk.chapterId;
    }

    /* 2. Tindak lanjut: "jelasin lebih gampang dong" / "analoginya gimana?" */
    if (intent.type === 'followup_simple') {
      return `Oke, kita pakai analogi sehari-hari biar langsung kebayang ya (${tk.title}):\n\n${tk.simpleAnalogy}\n\nLebih masuk akal kan kalau dilihat dari sisi itu? 😊`;
    }

    /* 3. Tindak lanjut: "contohnya gimana?" */
    if (intent.type === 'followup_example') {
      return `Ini contoh praktis untuk **${tk.title}**:\n\n${tk.example}\n\nMau sekalian coba 1 soal latihan singkat dari contoh ini?`;
    }

    /* 4. Tindak lanjut: "rumusnya apa tadi?" */
    if (intent.type === 'followup_formula') {
      return `Ini rumus inti untuk **${tk.title}**:\n\n\`\`\`\n${tk.formula}\n\`\`\`\n\nKalau kamu punya angka soalnya, ketik saja di sini nanti langsung kita hitung bareng!`;
    }

    /* 5. Tindak lanjut: "terus kalau pajaknya naik / berubah gimana?" */
    if (intent.type === 'followup_tax') {
      const replyText = tk.followUpTaxOrChange || TOPIC_KNOWLEDGE.permintaan_penawaran.followUpTaxOrChange;
      return `${replyText}\n\nKalau kamu mau coba pakai angka spesifik (misal pajak \`t = 4\`), langsung tulis saja di chat ya!`;
    }

    /* 6. Tindak lanjut: "kasih 1 soal latihan" / "coba tes aku" */
    if (intent.type === 'followup_quiz') {
      const qObj = tk.sampleQuiz || TOPIC_KNOWLEDGE.permintaan_penawaran.sampleQuiz;
      memory.activePracticeQuestion = qObj;
      return `Siap, coba kerjakan 1 soal **${tk.title}** ini ya:\n\n**${qObj.q}**\n${qObj.opts.map((o, i) => `- **${KEYS[i]}.** ${o}`).join('\n')}\n\nKetik huruf jawabanmu (**A, B, C, D,** atau **E**) di chat, nanti langsung aku koreksi! 😉`;
    }

    /* 7. Pertanyaan Konsep Singkat ("apa itu inflasi?", "rumus elastisitas apa?") → 1–2 paragraf singkat */
    if (intent.type === 'concise_concept') {
      memory.lastTopicKey = tk.key;
      const wantsFormula = /\brumus\b/i.test(rawText);
      return `${tk.concise}${wantsFormula && !tk.concise.includes('```') ? `\n\n\`\`\`\n${tk.formula}\n\`\`\`` : ''}\n\n*(Kalau mau contoh kasus nyata atau mau dijelaskan pakai analogi yang lebih santai, tinggal bilang ya!)*`;
    }

    /* 8. Untuk soal hitungan angka atau bedah bab lengkap, delegasikan ke handler mendalam */
    if (typeof fallbackChapterHandler === 'function') {
      return fallbackChapterHandler(rawText, activeCtx);
    }

    return tk.concise;
  }

  function retrieve(query) {
    const tKey = detectTopicKey(query);
    if (!tKey || !TOPIC_KNOWLEDGE[tKey]) return null;
    const tk = TOPIC_KNOWLEDGE[tKey];
    return {
      hasMatch: true,
      topicKey: tKey,
      primaryGrade: tk.grade,
      primaryTopic: tk.title,
      primaryChapterId: tk.chapterId,
      contextPrompt: `${tk.title} (Kelas ${tk.grade}): ${tk.concise}\nRumus: ${tk.formula}`,
    };
  }

  EK.rag = {
    memory,
    TOPIC_KNOWLEDGE,
    normalizeFuzzy,
    detectTopicKey,
    classifyIntent,
    buildSmallTalkReply,
    generateAdaptiveReply,
    retrieve,
    renderCitationBadge: () => '',
    getChunkCount: () => Object.keys(TOPIC_KNOWLEDGE).length,
  };
})();
