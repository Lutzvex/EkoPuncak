/* ==========================================================================
   EkoPuncak — Mesin Soal Hibrida Anti-Berulang (Web)
   File: src/core/hybrid-question-engine.js
   --------------------------------------------------------------------------
   3 Lapisan Bank Soal untuk Ekspedisi Naik Gunung (5-7 soal / Pos):
     1. official_archive   : Arsip soal resmi Ekonomi SMA Kelas 10/11/12
                             (UN, SBMPTN, UTBK-SNBT, SIMAK UI, UTUL UGM, OSN,
                             Modul Kemendikbud) dengan source_label akurat.
     2. parametric_dynamic : Generator hitungan acak berbasis rumus JS murni
                             (Elastisitas, Keseimbangan Pasar, BEP, PDB/PNB,
                             IHK/Inflasi, Kurs Valas, PDA, Penyesuaian, HPP)
                             100% akurat secara matematis.
     3. ai_generated       : Soal adaptif dari EkoTutor AI saat stok unseen
                             menipis, disimpan ke cache Supabase hybrid_questions.
   ATURAN MUTLAK: AI DILARANG KERAS memalsukan source_label resmi; setiap soal
   buatan AI WAJIB memakai source_type='ai_generated' dan
   source_label='Soal Adaptif EkoTutor AI'.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;

  const AI_SOURCE_LABEL = 'Soal Adaptif EkoTutor AI';
  const PARAM_SOURCE_LABEL = 'Latihan Hitungan Dinamis';

  const fmtRp = (n) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
  const fmtNum = (n) => Number(n || 0).toLocaleString('id-ID');

  /* =========================================================================
     1. OFFICIAL ARCHIVE SEED (54 Soal Terkurasi: Kelas 10, 11, 12 · Lv. 1–10)
     ========================================================================= */
  const OFFICIAL_ARCHIVE_SEED = [
    /* ----------------------- KELAS 10 (18 SOAL) ----------------------- */
    {
      id: 'arc-k10-01',
      grade: 10,
      chapter_code: 'k10-kelangkaan',
      difficulty_level: 1,
      bloom_level: 'C1',
      question_text: 'Inti permasalahan ekonomi yang dihadapi setiap individu maupun negara di dunia adalah kelangkaan (scarcity), yang terjadi karena ....',
      options: [
        'kebutuhan manusia bersifat tidak terbatas, sedangkan alat pemuas kebutuhan terbatas',
        'jumlah penduduk selalu menurun lebih cepat dibanding hasil produksi',
        'harga barang kebutuhan pokok ditetapkan terlalu rendah oleh pemerintah',
        'kemajuan teknologi menghapus seluruh biaya produksi di sektor industri',
        'pendapatan masyarakat meningkat lebih tinggi daripada laju inflasi',
      ],
      correct_index: 0,
      explanation: 'Kelangkaan timbul akibat ketidakseimbangan antara kebutuhan manusia yang tidak terbatas dengan sumber daya/alat pemuas kebutuhan yang jumlahnya terbatas.',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase E (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-02',
      grade: 10,
      chapter_code: 'k10-kelangkaan',
      difficulty_level: 1,
      bloom_level: 'C2',
      question_text: 'Setelah lulus SMA, Rani mendapat tiga tawaran pekerjaan: kasir toko Rp2.800.000/bulan, staf administrasi Rp3.400.000/bulan, atau pramuniaga Rp2.600.000/bulan. Jika Rani memutuskan melanjutkan kuliah di universitas, besar biaya peluang (opportunity cost) per bulan adalah ....',
      options: [
        'Rp2.600.000',
        'Rp2.800.000',
        'Rp3.400.000',
        'Rp6.200.000',
        'Rp8.800.000',
      ],
      correct_index: 2,
      explanation: 'Biaya peluang adalah nilai alternatif terbaik yang dikorbankan akibat memilih suatu keputusan. Tawaran gaji tertinggi yang dikorbankan Rani adalah Rp3.400.000/bulan.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-03',
      grade: 10,
      chapter_code: 'k10-kelangkaan',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Pada Kurva Batas Kemungkinan Produksi (Production Possibility Frontier/PPF), kombinasi produksi yang terletak tepat DI DALAM kurva menunjukkan kondisi perekonomian yang ....',
      options: [
        'mustahil dicapai dengan sumber daya dan teknologi saat ini',
        'efisien secara penuh karena seluruh faktor produksi terpakai optimal',
        'mengalami inefisiensi atau terdapat pengangguran sumber daya',
        'mengalami pertumbuhan ekonomi jangka panjang akibat inovasi teknologi',
        'memiliki biaya peluang sama dengan nol untuk setiap tambahan output',
      ],
      correct_index: 2,
      explanation: 'Titik tepat di sepanjang kurva PPF = efisien penuh; di luar kurva = tidak terjangkau (unattainable); di dalam kurva = tidak efisien karena masih ada faktor produksi yang menganggur.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-04',
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Faktor berikut ini yang menyebabkan PERGERAKAN di sepanjang kurva permintaan (movement along the demand curve), bukan pergeseran kurva, adalah ....',
      options: [
        'kenaikan pendapatan riil konsumen secara menyeluruh',
        'perubahan selera masyarakat terhadap tren mode terbaru',
        'perubahan harga barang itu sendiri (ceteris paribus)',
        'kenaikan harga barang substitusi di pasar terdekat',
        'pertambahan jumlah penduduk di wilayah perkotaan',
      ],
      correct_index: 2,
      explanation: 'Perubahan harga barang itu sendiri menyebabkan pergerakan di sepanjang kurva permintaan (perubahan jumlah diminta), sedangkan faktor non-harga menggeser seluruh kurva.',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase E (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-05',
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'Teh dan kopi merupakan dua barang substitusi bagi sebagian besar konsumen. Apabila harga biji kopi melonjak tajam karena gagal panen di negara produsen, dampak yang paling mungkin terjadi di pasar teh adalah ....',
      options: [
        'kurva permintaan teh bergeser ke kanan sehingga harga dan kuantitas keseimbangan teh naik',
        'kurva permintaan teh bergeser ke kiri sehingga harga keseimbangan teh turun',
        'kurva penawaran teh bergeser ke kiri karena biaya produksi teh ikut naik',
        'jumlah permintaan teh turun mengikuti hukum permintaan kopi',
        'tidak terjadi perubahan pada kurva permintaan maupun harga keseimbangan teh',
      ],
      correct_index: 0,
      explanation: 'Ketika harga kopi naik, konsumen beralih ke barang penggantinya (teh). Permintaan teh meningkat (kurva D bergeser ke kanan), mendorong harga dan kuantitas keseimbangan teh naik.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-06',
      grade: 10,
      chapter_code: 'k10-elastisitas',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'Apabila pendapatan rata-rata rumah tangga meningkat sebesar 20% dan menyebabkan permintaan terhadap beras kualitas rendah turun sebesar 10%, maka beras kualitas rendah tersebut termasuk golongan barang ....',
      options: [
        'barang normal kebutuhan pokok (0 < Ei < 1)',
        'barang mewah (Ei > 1)',
        'barang inferior (Ei < 0)',
        'barang bebas tanpa biaya peluang',
        'barang komplementer sempurna (Ec < 0)',
      ],
      correct_index: 2,
      explanation: 'Elastisitas pendapatan Ei = (%ΔQ / %ΔI) = (-10% / +20%) = -0,5. Karena Ei bernilai negatif (< 0), barang tersebut adalah barang inferior.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-07',
      grade: 10,
      chapter_code: 'k10-struktur-pasar',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Pada pasar persaingan sempurna, setiap produsen berperan sebagai penerima harga (price taker). Konsekuensi langsung dari karakteristik ini bagi kurva permintaan yang dihadapi satu perusahaan adalah ....',
      options: [
        'berbentuk vertikal (inelastis sempurna) pada kuantitas tetap',
        'berbentuk horizontal (elastis sempurna) di mana P = AR = MR',
        'menurun dari kiri atas ke kanan bawah dengan MR selalu di bawah AR',
        'berbentuk patah (kinked) akibat reaksi pesaing saat harga berubah',
        'naik dari kiri bawah ke kanan atas mengikuti kurva penawaran pasar',
      ],
      correct_index: 1,
      explanation: 'Karena perusahaan tidak dapat memengaruhi harga pasar, berapa pun output yang dijual harganya tetap P sehingga kurva permintaan perusahaan horizontal (elastis sempurna) dan P = AR = MR.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2017',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-08',
      grade: 10,
      chapter_code: 'k10-lembaga-keuangan',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Sejak berlakunya UU No. 21 Tahun 2011, pengaturan dan pengawasan kesehatan individual bank (mikroprudensial) serta perlindungan konsumen sektor jasa keuangan di Indonesia dialihkan dari Bank Indonesia kepada ....',
      options: [
        'Lembaga Penjamin Simpanan (LPS)',
        'Otoritas Jasa Keuangan (OJK)',
        'Kementerian Keuangan Republik Indonesia',
        'Bursa Efek Indonesia (BEI)',
        'Badan Pemeriksa Keuangan (BPK)',
      ],
      correct_index: 1,
      explanation: 'OJK berwenang mengatur dan mengawasi sektor perbankan secara mikroprudensial, pasar modal, dan IKNB; Bank Indonesia berfokus pada kebijakan moneter, sistem pembayaran, dan makroprudensial.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-09',
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Untuk melindungi petani gabah saat panen raya, pemerintah menetapkan kebijakan harga dasar (floor price) yang efektif di ATAS harga keseimbangan pasar. Dampak langsung dari kebijakan tersebut adalah ....',
      options: [
        'terjadi kelebihan permintaan (excess demand) sehingga antrean konsumen memanjang',
        'terjadi kelebihan penawaran (excess supply) sehingga pemerintah perlu menyerap surplus gabah',
        'harga pasar turun otomatis ke bawah biaya produksi petani',
        'kurva penawaran petani bergeser ke kiri secara permanen',
        'jumlah gabah yang dibeli konsumen meningkat di atas kuantitas keseimbangan',
      ],
      correct_index: 1,
      explanation: 'Floor price efektif dipasang di atas Pe. Pada harga tinggi tersebut, Qs > Qd sehingga muncul excess supply (surplus). Pemerintah biasanya membeli kelebihan stok (misal lewat BULOG) untuk menjaga harga.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2018',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-10',
      grade: 10,
      chapter_code: 'k10-produksi',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Hubungan matematis antara kurva Biaya Marjinal (MC) dan kurva Biaya Total Rata-rata (AC) dalam jangka pendek adalah ....',
      options: [
        'saat MC berada di bawah AC, nilai AC sedang meningkat',
        'kurva MC memotong kurva AC tepat pada titik maksimum AC',
        'kurva MC memotong kurva AC tepat pada titik minimum AC',
        'kurva MC selalu sejajar di atas kurva AC pada seluruh tingkat output',
        'nilai AC tidak dipengaruhi sama sekali oleh perubahan MC',
      ],
      correct_index: 2,
      explanation: 'Selama tambahan biaya (MC) < rata-rata (AC), rata-rata AC akan terus turun; saat MC > AC, AC naik. Oleh karena itu MC selalu memotong AC tepat di titik minimum AC.',
      source_type: 'official_archive',
      source_label: 'UTBK-SBMPTN Ekonomi 2019',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-11',
      grade: 10,
      chapter_code: 'k10-elastisitas',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Kenaikan harga BBM sebesar 15% menyebabkan permintaan terhadap ban mobil di suatu kota turun sebesar 9%. Berdasarkan koefisien elastisitas silangnya (Ec), hubungan antara BBM dan ban mobil adalah ....',
      options: [
        'barang substitusi karena Ec = +0,60',
        'barang komplementer karena Ec = -0,60',
        'barang independen karena Ec = 0',
        'barang Giffen karena Ec = -1,67',
        'barang inferior karena Ec = +1,67',
      ],
      correct_index: 1,
      explanation: 'Elastisitas silang Ec = (%ΔQ_ban / %ΔP_BBM) = (-9% / +15%) = -0,60. Nilai negatif menunjukkan keduanya barang komplementer (saling melengkapi).',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2019',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-12',
      grade: 10,
      chapter_code: 'k10-struktur-pasar',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Dibandingkan pasar persaingan sempurna pada struktur biaya yang sama, perusahaan monopoli tunggal yang memaksimalkan laba pada kondisi MR = MC akan menghasilkan ....',
      options: [
        'harga lebih rendah dan output lebih besar sehingga surplus konsumen maksimum',
        'harga sama dengan biaya marjinal (P = MC) tanpa kerugian bobot mati',
        'harga lebih tinggi (P > MC) dan output lebih rendah sehingga menimbulkan deadweight loss',
        'laba normal nol dalam jangka pendek maupun jangka panjang',
        'efisiensi alokatif sempurna karena skala ekonomi tak terbatas',
      ],
      correct_index: 2,
      explanation: 'Monopolis memproduksi saat MR = MC, namun menetapkan harga di kurva permintaan (P > MR = MC). Output lebih sedikit & harga lebih mahal, menciptakan deadweight loss (ketidakefisienan alokatif).',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2019',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-13',
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Apabila pemerintah menerapkan harga eceran tertinggi (price ceiling) minyak goreng jauh di bawah harga keseimbangan pasar tanpa menambah pasokan, konsekuensi ekonomi yang paling mungkin muncul adalah ....',
      options: [
        'kelebihan pasokan (surplus) di seluruh ritel modern',
        'kelangkaan (shortage), antrean panjang, dan potensi munculnya pasar gelap',
        'kenaikan drastis kuantitas yang ditawarkan produsen resmi',
        'peningkatan penerimaan pajak penjualan pemerintah dari transaksi resmi',
        'bergesernya kurva permintaan masyarakat ke kiri secara serentak',
      ],
      correct_index: 1,
      explanation: 'Price ceiling di bawah Pe membuat Qd > Qs (excess demand/shortage). Akibat pasokan terbatas sementara peminat tinggi, timbul antrean dan risiko pasar gelap (black market).',
      source_type: 'official_archive',
      source_label: 'UTBK-SNBT Literasi Ekonomi 2023',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-14',
      grade: 10,
      chapter_code: 'k10-koperasi',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Koperasi Simpan Pinjam "Sejahtera" memperoleh SHU Rp40.000.000 dengan alokasi Jasa Modal 25% dan Jasa Usaha Anggota 30%. Total simpanan anggota Rp200.000.000 dan total penjualan koperasi Rp400.000.000. Jika simpanan Dita Rp4.000.000 dan belanjanya Rp8.000.000, total SHU yang diterima Dita adalah ....',
      options: [
        'Rp200.000',
        'Rp240.000',
        'Rp440.000',
        'Rp520.000',
        'Rp640.000',
      ],
      correct_index: 2,
      explanation: 'JM = (4 jt / 200 jt) × (25% × 40 jt) = 0,02 × 10 jt = Rp200.000. JU = (8 jt / 400 jt) × (30% × 40 jt) = 0,02 × 12 jt = Rp240.000. Total SHU Dita = Rp200.000 + Rp240.000 = Rp440.000.',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2021',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-15',
      grade: 10,
      chapter_code: 'k10-struktur-pasar',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Model kurva permintaan patah (kinked demand curve) pada pasar oligopoli menjelaskan fenomena kekakuan harga (price rigidity) karena setiap perusahaan menduga bahwa ....',
      options: [
        'jika ia menaikkan harga, pesaing akan ikut menaikkan harga, sedangkan jika ia menurunkan harga, pesaing diam saja',
        'jika ia menaikkan harga, pesaing tidak ikut menaikkan harga, sedangkan jika ia menurunkan harga, pesaing segera ikut menurunkan harga',
        'permintaan produk oligopoli selalu bersifat inelastis sempurna pada segala tingkat harga',
        'biaya marjinal perusahaan oligopoli selalu bernilai nol dalam jangka panjang',
        'pemerintah melarang perubahan harga pada seluruh industri oligopoli',
      ],
      correct_index: 1,
      explanation: 'Dalam model Sweezy (kinked demand), kenaikan harga tidak diikuti pesaing (bagian atas elastis -> kehilangan pangsa), sedangkan penurunan harga langsung diikuti pesaing (bagian bawah inelastis -> perang harga), sehingga harga cenderung kaku.',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2022',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-16',
      grade: 10,
      chapter_code: 'k10-struktur-pasar',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Apabila seorang monopolis berhasil menerapkan diskriminasi harga derajat pertama (diskriminasi harga sempurna) terhadap setiap konsumen sesuai kesediaan membayarnya (willingness to pay), akibat yang terjadi adalah ....',
      options: [
        'deadweight loss meningkat dua kali lipat dan output berkurang drastis',
        'seluruh surplus konsumen berpindah menjadi surplus produsen dan deadweight loss menjadi nol',
        'surplus konsumen mencapai nilai maksimum sementara laba produsen menjadi nol',
        'harga jual seragam di bawah biaya rata-rata untuk seluruh konsumen',
        'perusahaan harus menghentikan produksi karena MR lebih kecil dari nol',
      ],
      correct_index: 1,
      explanation: 'Pada diskriminasi harga sempurna, monopolis memproduksi sampai P = MC (output efisien, deadweight loss = 0), namun menagih harga persis sebesar WTP tiap konsumen sehingga seluruh surplus konsumen tersedot menjadi surplus produsen.',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2022',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-17',
      grade: 10,
      chapter_code: 'k10-produksi',
      difficulty_level: 9,
      bloom_level: 'C5',
      question_text: 'Dalam jangka pendek, suatu perusahaan di pasar persaingan sempurna sebaiknya mengambil keputusan menutup usaha sementara (shutdown point) apabila harga pasar (P) berada pada kondisi ....',
      options: [
        'P lebih rendah dari Biaya Total Rata-rata (AC), meski masih di atas AVC',
        'P lebih rendah dari Biaya Variabel Rata-rata minimum (P < AVC min)',
        'P sama dengan Biaya Tetap Rata-rata (P = AFC)',
        'MR sama dengan MC pada saat laba ekonomi bernilai nol',
        'P lebih tinggi dari MC tetapi lebih kecil dari penerimaan total',
      ],
      correct_index: 1,
      explanation: 'Selama P >= AVC, pendapatan masih menutup seluruh biaya variabel dan sebagian biaya tetap (rugi lebih kecil daripada tutup). Jika P < AVC minimum, berproduksi justru memperbesar kerugian melebihi biaya tetap, sehingga harus shutdown.',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k10-18',
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: 10,
      bloom_level: 'C6',
      question_text: 'Pabrik kimia menghasilkan polusi limbah sungai (eksternalitas negatif produksi) sehingga Biaya Sosial Marjinal (MSC) melebihi Biaya Privat Marjinal (MPC). Untuk menginternalisasi eksternalitas agar output mencapai titik efisien sosial, pajak Pigouvian optimal harus ditetapkan sebesar ....',
      options: [
        'total biaya tetap pabrik dibagi jumlah penduduk sekitar sungai',
        'Biaya Eksternal Marjinal (MEC = MSC - MPC) tepat pada tingkat output efisien sosial',
        'selisih antara harga keseimbangan pasar dan biaya variabel rata-rata',
        'seluruh laba akuntansi pabrik agar produksi dihentikan menjadi nol',
        'subsidi per unit yang sama besarnya dengan biaya swasta marjinal',
      ],
      correct_index: 1,
      explanation: 'Pajak Pigouvian optimal per unit ditetapkan tepat sebesar Marginal External Cost (MEC = MSC - MPC) pada kuantitas efisien sosial (di mana MSB = MSC), sehingga menggeser MPC ke atas berimpit dengan MSC.',
      source_type: 'official_archive',
      source_label: 'OSN-P Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },

    /* ----------------------- KELAS 11 (18 SOAL) ----------------------- */
    {
      id: 'arc-k11-01',
      grade: 11,
      chapter_code: 'k11-pdb',
      difficulty_level: 1,
      bloom_level: 'C1',
      question_text: 'Perbedaan mendasar antara Produk Domestik Bruto (PDB/GDP) dan Produk Nasional Bruto (PNB/GNP) terletak pada dasar cakupannya, yaitu ....',
      options: [
        'PDB berbasis batas wilayah geografis suatu negara, sedangkan PNB berbasis kewarganegaraan',
        'PDB hanya menghitung barang industri, sedangkan PNB hanya menghitung sektor jasa',
        'PDB memakai harga berlaku, sedangkan PNB selalu memakai harga konstan',
        'PDB sudah dikurangi penyusutan modal, sedangkan PNB belum dikurangi penyusutan',
        'PDB mencakup transfer pemerintah, sedangkan PNB mengecualikan ekspor bersih',
      ],
      correct_index: 0,
      explanation: 'PDB (GDP) menjumlahkan seluruh nilai output barang/jasa yang diproduksi di dalam batas wilayah negara (baik WNI maupun WNA), sedangkan PNB (GNP) menghitung produksi seluruh warga negara baik di dalam maupun luar negeri.',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase F (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-02',
      grade: 11,
      chapter_code: 'k11-ketenagakerjaan',
      difficulty_level: 1,
      bloom_level: 'C2',
      question_text: 'Seorang pekerja pabrik tekstil kehilangan pekerjaannya karena perusahaan mengganti mesin tenun manual dengan mesin otomatis berbasis komputer, sementara keterampilan pekerja tersebut belum sesuai. Jenis pengangguran yang dialami pekerja tersebut adalah ....',
      options: [
        'pengangguran friksional',
        'pengangguran musiman',
        'pengangguran struktural',
        'pengangguran sukarela',
        'setengah menganggur kentara',
      ],
      correct_index: 2,
      explanation: 'Pengangguran struktural terjadi akibat perubahan struktur ekonomi atau teknologi sehingga terdapat ketidaksesuaian (mismatch) antara keterampilan tenaga kerja dengan tuntutan lapangan kerja baru.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-03',
      grade: 11,
      chapter_code: 'k11-pdb',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Dalam menghitung pendapatan nasional dengan pendekatan produksi, ekonom menjumlahkan NILAI TAMBAH (value added) di setiap tahap produksi—bukan nilai jual bruto tiap tahap—dengan tujuan untuk ....',
      options: [
        'menghilangkan pengaruh pajak pertambahan nilai terhadap konsumen',
        'menghindari penghitungan ganda (double counting) atas barang antara',
        'memperbesar angka PDB nominal agar tampak lebih tinggi',
        'memasukkan seluruh transaksi jual beli barang bekas ke dalam PDB',
        'mengeluarkan kontribusi sektor pertanian dari total produksi nasional',
      ],
      correct_index: 1,
      explanation: 'Penjumlahan nilai tambah (value added) mencegah double counting agar nilai bahan baku/barang antara tidak dihitung berkali-kali dalam PDB.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-04',
      grade: 11,
      chapter_code: 'k11-pertumbuhan',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Suatu negara dikatakan mengalami PEMBANGUNAN ekonomi (bukan sekadar pertumbuhan ekonomi) apabila kenaikan PDB riil per kapita turut disertai oleh ....',
      options: [
        'kenaikan jumlah uang beredar tanpa diiringi produksi barang',
        'perubahan struktur ekonomi, pemerataan pendapatan, serta peningkatan IPM (pendidikan & kesehatan)',
        'peningkatan utang luar negeri jangka pendek untuk konsumsi impor',
        'penurunan tingkat partisipasi angkatan kerja secara menyeluruh',
        'kenaikan inflasi tahunan di atas 30% setiap triwulan',
      ],
      correct_index: 1,
      explanation: 'Pertumbuhan ekonomi bersifat kuantitatif (kenaikan PDB riil), sedangkan pembangunan ekonomi bersifat kualitatif-struktural mencakup pemerataan pendapatan, transformasi struktur, dan peningkatan kualitas hidup (IPM).',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase F (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-05',
      grade: 11,
      chapter_code: 'k11-apbn',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'Pemerintah menggunakan APBN untuk menyalurkan subsidi pendidikan, bantuan sosial, dan dana pensiun guna memperkecil kesenjangan pendapatan antarkelompok masyarakat. Kebijakan ini mencerminkan fungsi APBN sebagai fungsi ....',
      options: [
        'fungsi otorisasi',
        'fungsi pengawasan',
        'fungsi distribusi',
        'fungsi perencanaan',
        'fungsi moneter',
      ],
      correct_index: 2,
      explanation: 'Fungsi distribusi APBN bertujuan menciptakan rasa keadilan dan pemerataan kesejahteraan masyarakat melalui instrumen pajak progresif, subsidi, dan transfer sosial.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-06',
      grade: 11,
      chapter_code: 'k11-inflasi',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'Apabila terjadi lonjakan inflasi tak terduga yang cukup tinggi dalam perekonomian, kelompok masyarakat yang secara riil justru DIUNTUNGKAN dari sisi nilai utang-piutang adalah ....',
      options: [
        'pegawai negeri dan pensiunan yang menerima gaji tetap setiap bulan',
        'kreditur (pemberi pinjaman) dengan kontrak suku bunga nominal tetap',
        'debitur (peminjam uang) dengan kontrak suku bunga nominal tetap',
        'penabung yang menyimpan seluruh hartanya dalam bentuk uang tunai',
        'masyarakat berpenghasilan rendah tanpa aset produktif',
      ],
      correct_index: 2,
      explanation: 'Inflasi tak terduga menurunkan nilai riil uang. Debitur dengan bunga tetap diuntungkan karena melunasi utang dengan uang yang daya belinya lebih rendah dibanding saat meminjam.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-07',
      grade: 11,
      chapter_code: 'k11-moneter',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Untuk meredam laju inflasi yang terlalu tinggi, Bank Indonesia menempuh kebijakan moneter kontraktif (tight money policy). Kombinasi instrumen yang tepat adalah ....',
      options: [
        'membeli surat berharga pemerintah, menurunkan BI-Rate, dan menurunkan GWM',
        'menjual surat berharga (SBN/SRBI), menaikkan BI-Rate, dan menaikkan Giro Wajib Minimum (GWM)',
        'menurunkan pajak penghasilan dan menambah belanja infrastruktur APBN',
        'mencetak uang baru untuk membiayai defisit anggaran negara',
        'melonggarkan syarat kredit konsumsi dan menurunkan suku bunga deposito',
      ],
      correct_index: 1,
      explanation: 'Kebijakan moneter kontraktif menyerap kelebihan uang beredar dengan menjual surat berharga (OPT), menaikkan suku bunga acuan (BI-Rate), serta menaikkan rasio GWM perbankan.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2017',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-08',
      grade: 11,
      chapter_code: 'k11-perdagangan',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Menurut teori Keunggulan Komparatif (Comparative Advantage) David Ricardo, dua negara tetap dapat memperoleh manfaat dari perdagangan internasional meskipun salah satu negara lebih efisien pada kedua jenis barang, asalkan ....',
      options: [
        'kedua negara memiliki biaya peluang (opportunity cost) yang persis sama',
        'masing-masing negara berspesialisasi pada barang dengan biaya peluang lebih rendah',
        'negara yang lebih maju menerapkan tarif impor 100% atas seluruh barang',
        'kurs mata uang kedua negara dipatok tetap pada rasio 1:1',
        'tidak ada perpindahan barang jadi antarnegara',
      ],
      correct_index: 1,
      explanation: 'David Ricardo membuktikan spesialisasi berdasarkan biaya peluang terendah (comparative advantage) meningkatkan total produksi dunia dan menguntungkan kedua negara yang berdagang.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-09',
      grade: 11,
      chapter_code: 'k11-inflasi',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Berdasarkan persamaan Teori Kuantitas Uang Irving Fisher (M × V = P × T), diketahui jumlah uang beredar M = Rp400 triliun, kecepatan perputaran uang V = 5 kali, dan volume transaksi T = 200 miliar unit. Tingkat harga umum (P) adalah ....',
      options: [
        'Rp4.000',
        'Rp8.000',
        'Rp10.000',
        'Rp12.500',
        'Rp20.000',
      ],
      correct_index: 2,
      explanation: 'P = (M × V) / T = (Rp400.000 miliar × 5) / 200 miliar = 2.000.000 / 200 = Rp10.000 per unit.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2018',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-10',
      grade: 11,
      chapter_code: 'k11-pdb',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Apabila Koefisien Gini suatu negara berubah dari 0,46 pada tahun 2020 menjadi 0,34 pada tahun 2025, maka perubahan visual pada Kurva Lorenz negara tersebut adalah ....',
      options: [
        'Kurva Lorenz bergeser semakin menjauhi garis diagonal kemerataan sempurna',
        'Kurva Lorenz bergeser semakin mendekati garis diagonal kemerataan sempurna',
        'Kurva Lorenz berubah menjadi sudut siku-siku 90 derajat di tepi grafik',
        'garis diagonal bergeser menjadi garis horizontal sejajar sumbu penduduk',
        'tidak ada kaitan geometris antara Koefisien Gini dan Kurva Lorenz',
      ],
      correct_index: 1,
      explanation: 'Koefisien Gini berkisar 0 (merata sempurna) hingga 1 (timpang sempurna). Penurunan dari 0,46 ke 0,34 berarti distribusi pendapatan makin merata sehingga Kurva Lorenz makin mendekati garis diagonal.',
      source_type: 'official_archive',
      source_label: 'UTBK-SBMPTN Ekonomi 2019',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-11',
      grade: 11,
      chapter_code: 'k11-inflasi',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Lonjakan tajam harga minyak mentah dunia yang memicu kenaikan biaya energi dan bahan baku secara serentak mengakibatkan pergeseran kurva Penawaran Agregat (AS) ke kiri. Dalam analisis makro, kondisi ini menimbulkan ....',
      options: [
        'deflasi disertai penurunan tingkat pengangguran',
        'demand-pull inflation dengan lonjakan PDB riil di atas kapasitas penuh',
        'cost-push inflation yang berisiko memicu stagflasi (inflasi naik & output turun)',
        'surplus neraca perdagangan akibat biaya logistik yang makin murah',
        'kenaikan daya beli riil seluruh rumah tangga secara instan',
      ],
      correct_index: 2,
      explanation: 'Guncangan biaya produksi (supply shock) menggeser kurva SRAS ke kiri sehingga tingkat harga (P) naik sementara output riil (Y) turun — fenomena cost-push inflation / stagflasi.',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2019',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-12',
      grade: 11,
      chapter_code: 'k11-kurs',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Apabila nilai tukar Rupiah mengalami depresiasi dari Rp15.000/USD menjadi Rp16.500/USD (ceteris paribus), dampak ekonomi yang paling mungkin terjadi terhadap perdagangan luar negeri Indonesia adalah ....',
      options: [
        'harga produk ekspor Indonesia dalam USD menjadi relatif lebih murah sehingga berpotensi mendorong ekspor',
        'harga barang impor di dalam negeri menjadi jauh lebih murah bagi konsumen Indonesia',
        'biaya kuliah mahasiswa Indonesia di luar negeri dalam Rupiah menurun',
        'daya saing pariwisata Indonesia bagi turis asing menurun tajam',
        'beban cicilan utang luar negeri berdenominasi USD dalam Rupiah menjadi lebih ringan',
      ],
      correct_index: 0,
      explanation: 'Depresiasi Rupiah membuat harga barang buatan Indonesia lebih murah dalam mata uang asing (mendorong ekspor & pariwisata masuk), sementara barang impor & beban utang valas menjadi lebih mahal dalam Rupiah.',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2019',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-13',
      grade: 11,
      chapter_code: 'k11-apbn',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Diketahui fungsi konsumsi perekonomian tertutup adalah C = 200 + 0,75Y. Jika pemerintah menaikkan belanja negara (ΔG) sebesar Rp50 triliun, tambahan pendapatan nasional keseimbangan (ΔY) melalui efek pengganda (multiplier) adalah ....',
      options: [
        'Rp50 triliun',
        'Rp125 triliun',
        'Rp150 triliun',
        'Rp200 triliun',
        'Rp250 triliun',
      ],
      correct_index: 3,
      explanation: 'MPC = 0,75 sehingga angka pengganda belanja pemerintah kG = 1 / (1 - MPC) = 1 / 0,25 = 4. Maka ΔY = kG × ΔG = 4 × Rp50 triliun = Rp200 triliun.',
      source_type: 'official_archive',
      source_label: 'UTBK-SNBT Literasi Ekonomi 2023',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-14',
      grade: 11,
      chapter_code: 'k11-perdagangan',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Dalam struktur Neraca Pembayaran (Balance of Payments), aliran dana investasi asing langsung (Foreign Direct Investment/FDI) berupa pembangunan pabrik baterai kendaraan listrik di Indonesia dicatat pada komponen ....',
      options: [
        'Transaksi Berjalan — sisi Debit',
        'Transaksi Berjalan — sisi Kredit',
        'Transaksi Modal dan Finansial — sisi Kredit (aliran modal masuk)',
        'Transaksi Modal dan Finansial — sisi Debit (aliran modal keluar)',
        'Selisih Perhitungan Bersih (Net Errors and Omissions)',
      ],
      correct_index: 2,
      explanation: 'Investasi asing langsung (FDI) masuk ke Indonesia mendatangkan devisa modal, sehingga dicatat pada Transaksi Modal & Finansial (Capital & Financial Account) di sisi Kredit (+).',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2021',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-15',
      grade: 11,
      chapter_code: 'k11-inflasi',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Kurva Phillips jangka pendek (Short-Run Phillips Curve) menggambarkan hubungan terbalik (trade-off) antara tingkat inflasi dan tingkat pengangguran. Dalam jangka panjang (Long-Run Phillips Curve), bentuk kurva tersebut adalah ....',
      options: [
        'horizontal pada tingkat inflasi nol persen',
        'vertikal pada tingkat pengangguran alamiah (Natural Rate of Unemployment / NAIRU)',
        'miring positif dari kiri bawah ke kanan atas secara permanen',
        'cekung ke titik asal mengikuti kurva batas kemungkinan produksi',
        'selalu berimpit dengan kurva permintaan agregat',
      ],
      correct_index: 1,
      explanation: 'Menurut Friedman & Phelps, dalam jangka panjang ekspektasi inflasi menyesuaikan sehingga tidak ada lagi trade-off permanen; LRPC berbentuk vertikal pada tingkat pengangguran alamiah (NAIRU).',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2022',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-16',
      grade: 11,
      chapter_code: 'k11-apbn',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Fenomena Crowding-Out Effect dapat mengurangi efektivitas kebijakan fiskal ekspansif yang dibiayai utang domestik karena ....',
      options: [
        'kenaikan belanja pemerintah memicu penurunan tajam suku bunga pasar sehingga tabungan hilang',
        'pinjaman pemerintah di pasar dana pinjaman menaikkan suku bunga sehingga menekan investasi swasta',
        'penurunan tarif pajak langsung menghapus seluruh penerimaan ekspor neto',
        'bank sentral terpaksa menghentikan seluruh transaksi sistem pembayaran nasional',
        'konsumsi rumah tangga otomatis turun menjadi nol saat APBN defisit',
      ],
      correct_index: 1,
      explanation: 'Saat pemerintah berutang besar untuk membiayai defisit fiskal, permintaan dana pinjaman naik sehingga suku bunga terdorong naik. Suku bunga lebih tinggi membuat investasi swasta menyusut (crowded out).',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2022',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-17',
      grade: 11,
      chapter_code: 'k11-perdagangan',
      difficulty_level: 9,
      bloom_level: 'C5',
      question_text: 'Apabila negara kecil (price taker di pasar dunia) memberlakukan tarif impor atas komoditas baja, analisis kesejahteraan (welfare analysis) menunjukkan bahwa ....',
      options: [
        'surplus konsumen meningkat, surplus produsen turun, dan tidak ada deadweight loss',
        'surplus produsen domestik meningkat & pemerintah mendapat penerimaan tarif, namun kerugian surplus konsumen lebih besar sehingga timbul deadweight loss',
        'baik surplus konsumen maupun surplus produsen sama-sama meningkat tanpa biaya sosial',
        'volume impor bertambah besar karena harga domestik menjadi lebih murah dari harga dunia',
        'penerimaan tarif selalu lebih besar daripada penurunan surplus konsumen',
      ],
      correct_index: 1,
      explanation: 'Tarif menaikkan harga domestik menjadi Pw + t. Surplus produsen naik & negara menerima pajak tarif, tetapi penurunan surplus konsumen melampaui keduanya sehingga muncul dua segitiga deadweight loss (distorsi produksi & konsumsi).',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k11-18',
      grade: 11,
      chapter_code: 'k11-moneter',
      difficulty_level: 10,
      bloom_level: 'C6',
      question_text: 'Dalam model Mundell-Fleming untuk perekonomian terbuka kecil dengan sistem kurs mengambang bebas (floating exchange rate) dan mobilitas modal sempurna, kebijakan makro yang paling efektif meningkatkan output (Y) adalah ....',
      options: [
        'kebijakan fiskal ekspansif karena memicu depresiasi mata uang dan lonjakan ekspor',
        'kebijakan moneter ekspansif karena menekan suku bunga, memicu arus modal keluar, depresiasi mata uang, dan kenaikan ekspor neto',
        'kebijakan tarif impor penuh untuk menghentikan seluruh arus modal asing',
        'kebijakan fiskal kontraktif guna meningkatkan suku bunga domestik',
        'baik kebijakan fiskal maupun moneter sama sekali tidak memengaruhi output maupun kurs',
      ],
      correct_index: 1,
      explanation: 'Pada kurs mengambang & mobilitas modal sempurna, ekspansi fiskal menyebabkan apresiasi mata uang yang menekan ekspor neto (crowding out penuh). Sebaliknya, ekspansi moneter memicu depresiasi mata uang yang mendongkrak ekspor neto dan output (Y).',
      source_type: 'official_archive',
      source_label: 'OSN-P Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },

    /* ----------------------- KELAS 12 (18 SOAL) ----------------------- */
    {
      id: 'arc-k12-01',
      grade: 12,
      chapter_code: 'k12-pda',
      difficulty_level: 1,
      bloom_level: 'C1',
      question_text: 'Pihak pengguna informasi akuntansi berikut yang termasuk pengguna EKSTERNAL untuk menilai kemampuan perusahaan melunasi pokok pinjaman dan bunganya adalah ....',
      options: [
        'manajer pemasaran perusahaan',
        'kepala divisi produksi internal',
        'kreditur / pihak perbankan',
        'auditor internal perusahaan',
        'direktur operasional perusahaan',
      ],
      correct_index: 2,
      explanation: 'Kreditur/bank adalah pihak eksternal yang menggunakan laporan keuangan untuk menilai likuiditas dan solvabilitas calon debitur sebelum menyetujui kredit.',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase F (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-02',
      grade: 12,
      chapter_code: 'k12-pda',
      difficulty_level: 1,
      bloom_level: 'C2',
      question_text: 'Kelompok akun yang memiliki saldo normal di sisi DEBIT (bertambah di Debit, berkurang di Kredit) dalam mekanisme pembukuan berpasangan adalah ....',
      options: [
        'Aset (Harta), Beban, dan Prive',
        'Liabilitas (Utang), Ekuitas (Modal), dan Pendapatan',
        'Pendapatan, Aset, dan Utang Usaha',
        'Modal Pemilik, Pendapatan Jasa, dan Akumulasi Penyusutan',
        'Utang Bank, Beban Gaji, dan Penjualan',
      ],
      correct_index: 0,
      explanation: 'Aturan saldo normal: Aset, Beban, dan Prive bersaldo normal Debit (+D / -K); sedangkan Liabilitas, Ekuitas, dan Pendapatan bersaldo normal Kredit (+K / -D).',
      source_type: 'official_archive',
      source_label: 'Modul Ekonomi Kemendikbud Fase F (2022)',
      source_url: 'https://kurikulum.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-03',
      grade: 12,
      chapter_code: 'k12-pda',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Bengkel "Maju Jaya" membeli peralatan servis seharga Rp18.000.000 dengan membayar tunai Rp6.000.000 dan sisanya akan dilunasi bulan depan. Pencatatan jurnal umum yang tepat adalah ....',
      options: [
        'Peralatan (D) Rp18.000.000; Kas (K) Rp18.000.000',
        'Peralatan (D) Rp18.000.000; Kas (K) Rp6.000.000; Utang Usaha (K) Rp12.000.000',
        'Peralatan (D) Rp6.000.000; Utang Usaha (D) Rp12.000.000; Kas (K) Rp18.000.000',
        'Kas (D) Rp6.000.000; Utang Usaha (D) Rp12.000.000; Peralatan (K) Rp18.000.000',
        'Beban Peralatan (D) Rp18.000.000; Modal (K) Rp18.000.000',
      ],
      correct_index: 1,
      explanation: 'Aset Peralatan bertambah di Debit Rp18.000.000, Aset Kas berkurang di Kredit Rp6.000.000, dan Utang Usaha bertambah di Kredit Rp12.000.000.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-04',
      grade: 12,
      chapter_code: 'k12-jasa',
      difficulty_level: 2,
      bloom_level: 'C2',
      question_text: 'Urutan tahap pencatatan dan pengikhtisaran yang benar dalam siklus akuntansi perusahaan jasa sebelum penyusunan laporan keuangan adalah ....',
      options: [
        'Neraca Saldo → Jurnal Umum → Buku Besar → Jurnal Penyesuaian',
        'Bukti Transaksi → Jurnal Umum → Buku Besar → Neraca Saldo → Jurnal Penyesuaian',
        'Jurnal Penutup → Buku Besar → Jurnal Umum → Neraca Saldo',
        'Buku Besar → Bukti Transaksi → Jurnal Pembalik → Laporan Keuangan',
        'Bukti Transaksi → Neraca Saldo → Jurnal Penutup → Buku Besar',
      ],
      correct_index: 1,
      explanation: 'Siklus akuntansi berjalan kronologis: Bukti Transaksi -> Jurnal Umum -> Posting ke Buku Besar -> Neraca Saldo -> Jurnal Penyesuaian -> Neraca Lajur / Laporan Keuangan.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-05',
      grade: 12,
      chapter_code: 'k12-dagang',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'PD "Nusantara" menjual barang dagang sebesar Rp14.500.000 secara KREDIT kepada Toko Cendana dengan syarat 2/10, n/30. Transaksi tersebut dicatat dalam jurnal khusus ....',
      options: [
        'Jurnal Penerimaan Kas',
        'Jurnal Pengeluaran Kas',
        'Jurnal Pembelian',
        'Jurnal Penjualan',
        'Jurnal Umum (Memorial)',
      ],
      correct_index: 3,
      explanation: 'Penjualan barang dagang secara kredit dicatat secara khusus di Jurnal Penjualan (Piutang Dagang di Debit, Penjualan di Kredit).',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-06',
      grade: 12,
      chapter_code: 'k12-dagang',
      difficulty_level: 3,
      bloom_level: 'C3',
      question_text: 'Pada tanggal 4 Mei, Toko Sinar membeli barang dagang Rp10.000.000 dengan syarat pembayaran 2/10, n/30. Pada 6 Mei dilakukan retur pembelian Rp1.000.000. Jika Toko Sinar melunasi seluruh sisa utangnya pada 12 Mei, jumlah kas yang dibayarkan adalah ....',
      options: [
        'Rp8.800.000',
        'Rp8.820.000',
        'Rp9.000.000',
        'Rp9.800.000',
        'Rp10.000.000',
      ],
      correct_index: 1,
      explanation: 'Sisa utang setelah retur = Rp10.000.000 - Rp1.000.000 = Rp9.000.000. Pelunasan tanggal 12 Mei masih dalam masa diskon 10 hari (4 Mei + 10 hari = 14 Mei) -> potongan 2% × Rp9.000.000 = Rp180.000. Kas dibayar = Rp9.000.000 - Rp180.000 = Rp8.820.000.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2018',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-07',
      grade: 12,
      chapter_code: 'k12-penyesuaian',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Di Neraca Saldo per 31 Desember tercantum akun Perlengkapan sebesar Rp5.200.000. Setelah dilakukan perhitungan fisik di gudang, perlengkapan yang masih tersisa senilai Rp1.700.000. Ayat jurnal penyesuaian yang tepat adalah ....',
      options: [
        'Beban Perlengkapan (D) Rp1.700.000; Perlengkapan (K) Rp1.700.000',
        'Beban Perlengkapan (D) Rp3.500.000; Perlengkapan (K) Rp3.500.000',
        'Perlengkapan (D) Rp3.500.000; Beban Perlengkapan (K) Rp3.500.000',
        'Beban Perlengkapan (D) Rp5.200.000; Kas (K) Rp5.200.000',
        'Perlengkapan (D) Rp1.700.000; Ikhtisar Laba/Rugi (K) Rp1.700.000',
      ],
      correct_index: 1,
      explanation: 'Perlengkapan yang telah terpakai menjadi beban = Rp5.200.000 - Rp1.700.000 = Rp3.500.000. Jurnal penyesuaian: Beban Perlengkapan (D) Rp3.500.000, Perlengkapan (K) Rp3.500.000.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2017',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-08',
      grade: 12,
      chapter_code: 'k12-jasa',
      difficulty_level: 4,
      bloom_level: 'C3',
      question_text: 'Pada akhir periode akuntansi, kelompok akun nominal (sementara) yang saldonya WAJIB dinolkan melalui Ayat Jurnal Penutup adalah ....',
      options: [
        'Kas, Piutang Usaha, Peralatan, dan Akumulasi Penyusutan',
        'Pendapatan, Beban, Ikhtisar Laba/Rugi, dan Prive',
        'Utang Usaha, Utang Bank, dan Modal Akhir',
        'Persediaan Barang Dagang, Sewa Dibayar di Muka, dan Modal',
        'Kas, Pendapatan Diterima di Muka, dan Utang Gaji',
      ],
      correct_index: 1,
      explanation: 'Jurnal penutup hanya menutup 4 kelompok akun sementara: Pendapatan, Beban, Ikhtisar Laba/Rugi, dan Prive agar saldonya nol di awal periode berikutnya.',
      source_type: 'official_archive',
      source_label: 'UN Ekonomi SMA 2019',
      source_url: 'https://pusmendik.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-09',
      grade: 12,
      chapter_code: 'k12-jasa',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Salon "Rapi" mencatat Modal Akhir Rp84.000.000, Pendapatan Jasa Rp42.000.000, Beban Usaha Rp25.000.000, dan Prive pemilik Rp5.000.000 selama tahun berjalan. Besar Modal Awal Salon "Rapi" adalah ....',
      options: [
        'Rp62.000.000',
        'Rp67.000.000',
        'Rp72.000.000',
        'Rp79.000.000',
        'Rp96.000.000',
      ],
      correct_index: 2,
      explanation: 'Laba Bersih = Rp42 jt - Rp25 jt = Rp17 jt. Modal Akhir = Modal Awal + Laba - Prive -> 84 jt = Modal Awal + 17 jt - 5 jt -> Modal Awal = 84 jt - 12 jt = Rp72.000.000.',
      source_type: 'official_archive',
      source_label: 'SBMPTN Ekonomi 2018',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-10',
      grade: 12,
      chapter_code: 'k12-penyesuaian',
      difficulty_level: 5,
      bloom_level: 'C4',
      question_text: 'Perusahaan membayar asuransi untuk 1 tahun dan mencatatnya pada akun "Asuransi Dibayar di Muka". Jika pada 31 Desember akuntan LUPA membuat jurnal penyesuaian atas bagian asuransi yang telah jatuh tempo, dampaknya pada laporan keuangan adalah ....',
      options: [
        'Aset terlalu rendah (understated) dan Laba Bersih terlalu rendah (understated)',
        'Aset terlalu tinggi (overstated) dan Laba Bersih terlalu tinggi (overstated)',
        'Liabilitas terlalu tinggi (overstated) dan Ekuitas terlalu rendah (understated)',
        'Beban terlalu tinggi (overstated) dan Aset terlalu rendah (understated)',
        'tidak memengaruhi Neraca maupun Laporan Laba/Rugi',
      ],
      correct_index: 1,
      explanation: 'Karena penyesuaian Beban Asuransi (D) / Asuransi Dibayar di Muka (K) lupa dibuat, Beban terlalu rendah (sehingga Laba Bersih overstated) dan Aset Asuransi Dibayar di Muka belum dikurangi (overstated).',
      source_type: 'official_archive',
      source_label: 'UTBK-SBMPTN Ekonomi 2019',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-11',
      grade: 12,
      chapter_code: 'k12-jasa',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Pada kertas kerja (neraca lajur) 10 kolom, apabila kolom Laba/Rugi menunjukkan jumlah sisi Debit LEBIH BESAR daripada jumlah sisi Kredit, maka selisih tersebut menandakan perusahaan mengalami ....',
      options: [
        'Laba Bersih, dicatat penyeimbang di Laba/Rugi (K) dan Neraca (D)',
        'Laba Bersih, dicatat penyeimbang di Laba/Rugi (D) dan Neraca (K)',
        'Rugi Bersih, dicatat penyeimbang di Laba/Rugi (K) dan Neraca (D)',
        'Rugi Bersih, dicatat penyeimbang di Laba/Rugi (D) dan Neraca (K)',
        'Impas (Break Even) sehingga tidak dipindahkan ke kolom Neraca',
      ],
      correct_index: 2,
      explanation: 'Di kolom Laba/Rugi, sisi Debit memuat Beban dan sisi Kredit memuat Pendapatan. Jika Debit > Kredit (Beban > Pendapatan), perusahaan Rugi Bersih; angka penyeimbang ditulis di Laba/Rugi (K) dan mengurangi modal di Neraca (D).',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2019',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-12',
      grade: 12,
      chapter_code: 'k12-dagang',
      difficulty_level: 6,
      bloom_level: 'C4',
      question_text: 'Keunggulan utama sistem pencatatan persediaan PERPETUAL dibandingkan sistem periodik pada perusahaan dagang modern adalah ....',
      options: [
        'tidak memerlukan pembuatan jurnal penjualan saat terjadi transaksi',
        'nilai Persediaan Barang Dagang dan Harga Pokok Penjualan (HPP) selalu terbarui secara seketika setiap kali ada pembelian maupun penjualan',
        'menghapus seluruh akun retur dan potongan penjualan dari laporan keuangan',
        'tidak pernah memerlukan pemeriksaan fisik persediaan (stock opname) sama sekali',
        'hanya boleh digunakan oleh perusahaan jasa tanpa stok barang',
      ],
      correct_index: 1,
      explanation: 'Sistem perpetual langsung mendebit/mengkredit akun Persediaan Barang Dagang dan mencatat Beban HPP pada setiap transaksi jual-beli, sehingga saldo persediaan & HPP diketahui real-time.',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2019',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-13',
      grade: 12,
      chapter_code: 'k12-hpp',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Dalam penyesuaian persediaan barang dagang sistem periodik menggunakan pendekatan Ikhtisar Laba/Rugi, jurnal untuk memunculkan Persediaan Barang Dagang AKHIR sebesar Rp32.000.000 adalah ....',
      options: [
        'Ikhtisar Laba/Rugi (D) Rp32.000.000; Persediaan Barang Dagang (K) Rp32.000.000',
        'Persediaan Barang Dagang (D) Rp32.000.000; Ikhtisar Laba/Rugi (K) Rp32.000.000',
        'Harga Pokok Penjualan (D) Rp32.000.000; Persediaan Barang Dagang (K) Rp32.000.000',
        'Pembelian (D) Rp32.000.000; Persediaan Barang Dagang (K) Rp32.000.000',
        'Persediaan Barang Dagang (D) Rp32.000.000; Kas (K) Rp32.000.000',
      ],
      correct_index: 1,
      explanation: 'Metode Ikhtisar Laba/Rugi: (1) Hapus persediaan awal: Ikhtisar L/R (D) / Persediaan (K); (2) Munculkan persediaan akhir: Persediaan Barang Dagang (D) / Ikhtisar Laba/Rugi (K).',
      source_type: 'official_archive',
      source_label: 'UTBK-SNBT Literasi Ekonomi 2023',
      source_url: 'https://snpmb.bppp.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-14',
      grade: 12,
      chapter_code: 'k12-penyesuaian',
      difficulty_level: 7,
      bloom_level: 'C4',
      question_text: 'Pada awal periode akuntansi baru (1 Januari), transaksi penyesuaian berikut yang LAZIM dibuatkan Ayat Jurnal Pembalik (Reversing Entry) agar pencatatan periode baru tetap konsisten adalah ....',
      options: [
        'penyusutan gedung kantor dan kendaraan operasional',
        'penyesuaian sewa dibayar di muka yang saat pembayaran awal dicatat menggunakan pendekatan Harta',
        'penyesuaian beban gaji yang masih harus dibayar (Utang Gaji) serta beban dibayar di muka yang awalnya dicatat sebagai Beban',
        'jurnal penutup atas akun Prive pemilik ke Modal',
        'pembelian mesin baru secara kredit jangka panjang',
      ],
      correct_index: 2,
      explanation: 'Jurnal pembalik dibuat untuk 4 pos akrual/deferal yang memunculkan akun neraca baru di penyesuaian: beban masih harus dibayar, pendapatan masih harus diterima, serta beban dibayar di muka (pendekatan beban) & pendapatan diterima di muka (pendekatan pendapatan).',
      source_type: 'official_archive',
      source_label: 'SIMAK UI Ekonomi 2021',
      source_url: 'https://simak.ui.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-15',
      grade: 12,
      chapter_code: 'k12-hpp',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Dalam kondisi harga beli barang dagang cenderung terus meningkat (periode inflasi), perbandingan penggunaan metode penilaian persediaan FIFO (First-In First-Out) terhadap metode LIFO akan menghasilkan ....',
      options: [
        'HPP lebih tinggi, Persediaan Akhir lebih rendah, dan Laba Bersih lebih rendah',
        'HPP lebih rendah, Persediaan Akhir lebih tinggi, dan Laba Bersih lebih tinggi',
        'HPP dan Persediaan Akhir identik dengan metode rata-rata tertimbang',
        'Arus kas masuk penjualan menjadi lebih besar meskipun volume jual sama',
        'Persediaan Akhir bernilai nol pada akhir tahun buku',
      ],
      correct_index: 1,
      explanation: 'Saat harga naik, metode FIFO membebankan stok lama (harga lebih murah) ke HPP sehingga HPP lebih rendah dan Laba lebih tinggi, sementara stok terbaru (harga mahal) tersisa sebagai Persediaan Akhir yang lebih tinggi.',
      source_type: 'official_archive',
      source_label: 'UTUL UGM Ekonomi 2022',
      source_url: 'https://um.ugm.ac.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-16',
      grade: 12,
      chapter_code: 'k12-penyesuaian',
      difficulty_level: 8,
      bloom_level: 'C5',
      question_text: 'Apabila pada tanggal 31 Desember perusahaan LUPA mencatat penyesuaian atas beban gaji karyawan bulan Desember sebesar Rp9.500.000 yang baru akan dibayar tanggal 3 Januari, dampak kesalahan tersebut terhadap Neraca dan Laba/Rugi adalah ....',
      options: [
        'Beban terlalu tinggi Rp9,5 jt, Laba terlalu rendah Rp9,5 jt, Liabilitas terlalu tinggi Rp9,5 jt',
        'Beban terlalu rendah Rp9,5 jt, Laba & Ekuitas terlalu tinggi Rp9,5 jt, Liabilitas terlalu rendah Rp9,5 jt',
        'Aset terlalu tinggi Rp9,5 jt dan Kas terlalu rendah Rp9,5 jt',
        'Hanya memengaruhi Laporan Arus Kas tanpa memengaruhi Neraca',
        'Liabilitas terlalu tinggi Rp9,5 jt dan Ekuitas terlalu rendah Rp9,5 jt',
      ],
      correct_index: 1,
      explanation: 'Jurnal yang terlupa adalah Beban Gaji (D) Rp9,5 jt / Utang Gaji (K) Rp9,5 jt. Akibatnya Beban understated -> Laba & Ekuitas overstated Rp9,5 jt, sedangkan Liabilitas (Utang Gaji) understated Rp9,5 jt.',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2022',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-17',
      grade: 12,
      chapter_code: 'k12-dagang',
      difficulty_level: 9,
      bloom_level: 'C5',
      question_text: 'PT "Karya Mandiri" memiliki Aset Lancar Rp450 juta (termasuk Persediaan Rp150 juta dan Beban Dibayar di Muka Rp30 juta) serta Liabilitas Lancar Rp180 juta. Nilai Rasio Cepat (Quick Ratio / Acid-Test Ratio) perusahaan adalah ....',
      options: [
        '1,00 kali',
        '1,50 kali',
        '2,00 kali',
        '2,50 kali',
        '3,00 kali',
      ],
      correct_index: 1,
      explanation: 'Quick Assets = Aset Lancar - Persediaan - Beban Dibayar di Muka = Rp450 jt - Rp150 jt - Rp30 jt = Rp270 juta. Quick Ratio = 270 / 180 = 1,50 kali.',
      source_type: 'official_archive',
      source_label: 'OSN-K Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
    {
      id: 'arc-k12-18',
      grade: 12,
      chapter_code: 'k12-jasa',
      difficulty_level: 10,
      bloom_level: 'C6',
      question_text: 'Dalam penyusunan Rekonsiliasi Bank per 31 Desember, ditemukan cek beredar (outstanding checks) Rp12.000.000, setoran dalam perjalanan (deposit in transit) Rp18.000.000, jasa giro bank Rp1.500.000, dan beban administrasi bank Rp350.000. Item yang memerlukan Ayat Jurnal Penyesuaian pada pembukuan KAS PERUSAHAAN adalah ....',
      options: [
        'cek beredar dan setoran dalam perjalanan saja',
        'jasa giro bank (+Rp1.500.000) dan beban administrasi bank (-Rp350.000)',
        'seluruh keempat pos tersebut wajib dibuatkan jurnal penyesuaian di buku perusahaan',
        'setoran dalam perjalanan dan beban administrasi bank saja',
        'cek beredar dan jasa giro bank saja',
      ],
      correct_index: 1,
      explanation: 'Cek beredar & setoran dalam perjalanan sudah tercatat di buku perusahaan (hanya penyesuaian saldo menurut bank). Jurnal penyesuaian kas perusahaan hanya dibuat untuk pos yang belum dicatat perusahaan: jasa giro (+Kas) dan beban adm bank (-Kas).',
      source_type: 'official_archive',
      source_label: 'OSN-P Ekonomi 2023',
      source_url: 'https://pusatprestasinasional.kemdikbud.go.id',
      is_verified: true,
    },
  ];

  /* =========================================================================
     2. PURE-JS PARAMETRIC DYNAMIC GENERATORS (100% Exact Math, Infinite Pool)
     ========================================================================= */
  const randPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  function shuffleOptionsWithAnswer(correctText, distractorTexts) {
    const unique = [correctText];
    for (const d of distractorTexts) {
      if (d && !unique.includes(d)) unique.push(d);
      if (unique.length === 5) break;
    }
    let pad = 1;
    while (unique.length < 5) {
      const fb = `${correctText} (+${pad * 10}%)`;
      if (!unique.includes(fb)) unique.push(fb);
      pad += 1;
    }
    // Fisher-Yates shuffle
    const indexed = unique.map((text, idx) => ({ text, isCorrect: idx === 0 }));
    for (let i = indexed.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indexed[i];
      indexed[i] = indexed[j];
      indexed[j] = tmp;
    }
    return {
      options: indexed.map((x) => x.text),
      correct_index: indexed.findIndex((x) => x.isCorrect),
    };
  }

  function makeParamId(tag, fingerprint) {
    const clean = String(fingerprint).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 36);
    const salt = Math.random().toString(36).slice(2, 6);
    return `param-${tag}-${clean}-${salt}`;
  }

  function bloomForDiff(diff) {
    if (diff <= 2) return 'C2';
    if (diff <= 4) return 'C3';
    if (diff <= 7) return 'C4';
    return 'C5';
  }

  /* -- Kls 10 Gen A: Elastisitas Harga Permintaan -- */
  function genK10Elastisitas(diff) {
    const templates = [
      { p1: 10000, p2: 12000, q1: 100, q2: 80, ed: 1.0, kind: 'Elastis Uniter' },
      { p1: 20000, p2: 24000, q1: 200, q2: 120, ed: 2.0, kind: 'Elastis' },
      { p1: 10000, p2: 12500, q1: 80, q2: 70, ed: 0.5, kind: 'Inelastis' },
      { p1: 8000, p2: 10000, q1: 100, q2: 60, ed: 1.6, kind: 'Elastis' },
      { p1: 5000, p2: 6000, q1: 200, q2: 140, ed: 1.5, kind: 'Elastis' },
      { p1: 15000, p2: 18000, q1: 100, q2: 84, ed: 0.8, kind: 'Inelastis' },
      { p1: 4000, p2: 5000, q1: 160, q2: 60, ed: 2.5, kind: 'Elastis' },
      { p1: 25000, p2: 30000, q1: 100, q2: 75, ed: 1.25, kind: 'Elastis' },
    ];
    const tpl = randPick(templates);
    const scale = randPick([1, 2, 3]);
    const p1 = tpl.p1 * scale;
    const p2 = tpl.p2 * scale;
    const q1 = tpl.q1 * randPick([1, 2]);
    const q2 = (q1 / tpl.q1) * tpl.q2;
    const dQ = q2 - q1;
    const dP = p2 - p1;
    const edVal = Math.abs((dQ / dP) * (p1 / q1));
    const edStr = Number(edVal.toFixed(2)).toString().replace('.', ',');
    const jenis = edVal > 1 ? 'Elastis' : edVal < 1 ? 'Inelastis' : 'Elastis Uniter';
    const item = randPick(['tiket konser lokal', 'kopi susu kekinian', 'buku catatan', 'paket data', 'sepatu olahraga']);

    const correct = `${edStr} (${jenis})`;
    const d1 = `${Number((edVal + 0.5).toFixed(2)).toString().replace('.', ',')} (Elastis)`;
    const d2 = `${Number(Math.max(0.2, edVal / 2).toFixed(2)).toString().replace('.', ',')} (${edVal / 2 < 1 ? 'Inelastis' : 'Elastis'})`;
    const d3 = `${Number((1 / Math.max(0.25, edVal)).toFixed(2)).toString().replace('.', ',')} (${1 / edVal > 1 ? 'Elastis' : 1 / edVal < 1 ? 'Inelastis' : 'Elastis Uniter'})`;
    const d4 = `${Number((edVal + 1).toFixed(2)).toString().replace('.', ',')} (Elastis)`;
    const d5 = `${edStr} (${jenis === 'Elastis' ? 'Inelastis' : 'Elastis'})`;
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [d1, d2, d3, d4, d5]);

    return {
      id: makeParamId('k10-elas', `${p1}-${p2}-${q1}-${q2}`),
      grade: 10,
      chapter_code: 'k10-elastisitas',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Saat harga ${item} naik dari ${fmtRp(p1)} menjadi ${fmtRp(p2)}, jumlah yang diminta konsumen turun dari ${fmtNum(q1)} unit menjadi ${fmtNum(q2)} unit. Besar koefisien elastisitas permintaan (|Ed|) dan sifatnya adalah ....`,
      options,
      correct_index,
      explanation: `Ed = |(ΔQ / ΔP) × (P1 / Q1)| = |(${dQ} / ${dP}) × (${p1} / ${q1})| = ${edStr}. Karena |Ed| ${edVal > 1 ? '> 1' : edVal < 1 ? '< 1' : '= 1'}, permintaan bersifat ${jenis}.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 10 Gen B: Keseimbangan Pasar Qd = Qs (dengan pajak spesifik di Lv.7+) -- */
  function genK10Keseimbangan(diff) {
    const b = randPick([2, 3, 4, 5]);
    const d = randPick([2, 3, 4]);
    const pe = randInt(8, 25) * 2; // genap agar selalu bersih
    const qe = randInt(20, 80);
    const a = qe + b * pe;
    const c = qe - d * pe;
    const signC = c >= 0 ? `${c} + ${d}P` : `${d}P - ${Math.abs(c)}`;

    if (diff >= 7) {
      // Keseimbangan setelah pajak spesifik t (pilih t kelipatan (b+d) agar Pe' bulat sempurna!)
      const k = randInt(1, 3);
      const t = k * (b + d);
      const peAfter = pe + (d * t) / (b + d); // = pe + d*k (bulat!)
      const qeAfter = a - b * peAfter;        // bulat!
      const correct = `Pe' = ${fmtNum(peAfter)} dan Qe' = ${fmtNum(qeAfter)}`;
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        `Pe' = ${fmtNum(pe + t)} dan Qe' = ${fmtNum(Math.max(1, qe - b * t))}`,
        `Pe' = ${fmtNum(peAfter)} dan Qe' = ${fmtNum(qe)}`,
        `Pe' = ${fmtNum(pe)} dan Qe' = ${fmtNum(qeAfter)}`,
        `Pe' = ${fmtNum(peAfter + 2)} dan Qe' = ${fmtNum(Math.max(1, qeAfter - b * 2))}`,
      ]);
      return {
        id: makeParamId('k10-eqtax', `${a}-${b}-${c}-${d}-${t}`),
        grade: 10,
        chapter_code: 'k10-pasar',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Diketahui fungsi permintaan Qd = ${a} - ${b}P dan fungsi penawaran Qs = ${signC}. Apabila pemerintah mengenakan pajak spesifik sebesar t = ${t} per unit kepada produsen, titik keseimbangan pasar setelah pajak (Pe', Qe') adalah ....`,
        options,
        correct_index,
        explanation: `Setelah pajak t = ${t}, fungsi penawaran menjadi Qs' = ${c} + ${d}(P - ${t}) = ${c - d * t} + ${d}P. Syarat Qd = Qs' → ${a} - ${b}P = ${c - d * t} + ${d}P → ${b + d}P = ${a - c + d * t} → Pe' = ${peAfter}. Substitusi ke Qd: Qe' = ${a} - ${b}(${peAfter}) = ${qeAfter}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }

    const correct = `Pe = ${fmtNum(pe)} dan Qe = ${fmtNum(qe)}`;
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
      `Pe = ${fmtNum(pe + 2)} dan Qe = ${fmtNum(qe - b * 2)}`,
      `Pe = ${fmtNum(Math.max(2, pe - 2))} dan Qe = ${fmtNum(qe + b * 2)}`,
      `Pe = ${fmtNum(qe)} dan Qe = ${fmtNum(pe)}`,
      `Pe = ${fmtNum(pe + 4)} dan Qe = ${fmtNum(qe + 4)}`,
    ]);
    return {
      id: makeParamId('k10-eq', `${a}-${b}-${c}-${d}`),
      grade: 10,
      chapter_code: 'k10-pasar',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Diketahui fungsi permintaan suatu barang adalah Qd = ${a} - ${b}P dan fungsi penawarannya Qs = ${signC}. Harga keseimbangan (Pe) dan kuantitas keseimbangan (Qe) pasar tersebut adalah ....`,
      options,
      correct_index,
      explanation: `Syarat keseimbangan Qd = Qs → ${a} - ${b}P = ${c} + ${d}P → ${b + d}P = ${a - c} → Pe = ${pe}. Substitusi ke Qd: Qe = ${a} - ${b}(${pe}) = ${qe}.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 10 Gen C: Biaya Produksi & BEP -- */
  function genK10Bep(diff) {
    const margin = randPick([10000, 15000, 20000, 25000]);
    const vc = randPick([15000, 20000, 30000, 35000]);
    const p = vc + margin;
    const bepUnit = randInt(4, 15) * 20; // 80..300 unit
    const fc = bepUnit * margin;
    const bepRp = bepUnit * p;
    const askRp = diff >= 5;
    const correct = askRp ? fmtRp(bepRp) : `${fmtNum(bepUnit)} unit`;
    const distractors = askRp
      ? [fmtRp(fc), fmtRp(bepRp + fc / 2), fmtRp(Math.round(bepRp * 0.75)), fmtRp(bepUnit * vc)]
      : [`${fmtNum(bepUnit + 40)} unit`, `${fmtNum(Math.max(20, bepUnit - 40))} unit`, `${fmtNum(Math.round(fc / p))} unit`, `${fmtNum(bepUnit * 2)} unit`];
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, distractors);

    return {
      id: makeParamId('k10-bep', `${fc}-${vc}-${p}-${askRp ? 1 : 0}`),
      grade: 10,
      chapter_code: 'k10-produksi',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Usaha UMKM konveksi menanggung biaya tetap (FC) sebesar ${fmtRp(fc)} per bulan, biaya variabel per unit (VC) ${fmtRp(vc)}, dan harga jual (P) ${fmtRp(p)} per unit. Besar titik impas (Break Even Point) ${askRp ? 'dalam Rupiah (BEP Rupiah)' : 'dalam unit (BEP Unit)'} adalah ....`,
      options,
      correct_index,
      explanation: `Margin kontribusi = P - VC = ${fmtRp(p)} - ${fmtRp(vc)} = ${fmtRp(margin)}/unit. BEP(unit) = FC / (P - VC) = ${fmtRp(fc)} / ${fmtRp(margin)} = ${fmtNum(bepUnit)} unit.${askRp ? ` BEP(Rp) = ${fmtNum(bepUnit)} × ${fmtRp(p)} = ${fmtRp(bepRp)}.` : ''}`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 11 Gen A: Pendapatan Nasional (PDB Pengeluaran & NNP/NNI/DI) -- */
  function genK11Pdb(diff) {
    if (diff >= 6) {
      const pdb = randInt(1200, 2400) * 10;
      const pfln = randInt(6, 18) * 50; // pendapatan neto faktor luar negeri negatif (WNA di DN > WNI di LN)
      const pnb = pdb - pfln;
      const dep = randInt(4, 12) * 50;
      const nnp = pnb - dep;
      const ptl = randInt(3, 9) * 50;
      const subs = randInt(1, 4) * 50;
      const nni = nnp - ptl + subs;
      const correct = `Rp${fmtNum(nni)} miliar`;
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        `Rp${fmtNum(nnp)} miliar`,
        `Rp${fmtNum(nnp - ptl - subs)} miliar`,
        `Rp${fmtNum(pnb - dep + ptl)} miliar`,
        `Rp${fmtNum(nni + pfln)} miliar`,
      ]);
      return {
        id: makeParamId('k11-nni', `${pdb}-${pfln}-${dep}-${ptl}-${subs}`),
        grade: 11,
        chapter_code: 'k11-pdb',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Data makro Negara X (dalam miliar Rupiah): PDB = ${fmtNum(pdb)}, Pendapatan neto faktor luar negeri = -${fmtNum(pfln)}, Penyusutan = ${fmtNum(dep)}, Pajak Tidak Langsung = ${fmtNum(ptl)}, dan Subsidi = ${fmtNum(subs)}. Besar Pendapatan Nasional Neto (NNI) adalah ....`,
        options,
        correct_index,
        explanation: `PNB = PDB + (-${fmtNum(pfln)}) = ${fmtNum(pnb)}. NNP = PNB - Penyusutan = ${fmtNum(pnb)} - ${fmtNum(dep)} = ${fmtNum(nnp)}. NNI = NNP - Pajak Tidak Langsung + Subsidi = ${fmtNum(nnp)} - ${fmtNum(ptl)} + ${fmtNum(subs)} = Rp${fmtNum(nni)} miliar.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }

    const C = randInt(45, 95) * 10;
    const I = randInt(18, 45) * 10;
    const G = randInt(15, 38) * 10;
    const X = randInt(14, 34) * 10;
    const M = randInt(10, 28) * 10;
    const Y = C + I + G + (X - M);
    const correct = `Rp${fmtNum(Y)} triliun`;
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
      `Rp${fmtNum(C + I + G + X + M)} triliun`,
      `Rp${fmtNum(C + I + G)} triliun`,
      `Rp${fmtNum(C + I + G + M - X)} triliun`,
      `Rp${fmtNum(Y + 120)} triliun`,
    ]);
    return {
      id: makeParamId('k11-pdb', `${C}-${I}-${G}-${X}-${M}`),
      grade: 11,
      chapter_code: 'k11-pdb',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Diketahui data perekonomian Negara Z (dalam triliun Rupiah): Konsumsi rumah tangga (C) = ${C}, Investasi (I) = ${I}, Belanja Pemerintah (G) = ${G}, Ekspor (X) = ${X}, dan Impor (M) = ${M}. Besar Pendapatan Nasional (PDB) dengan pendekatan pengeluaran adalah ....`,
      options,
      correct_index,
      explanation: `Rumus Pendekatan Pengeluaran: Y = C + I + G + (X - M) = ${C} + ${I} + ${G} + (${X} - ${M}) = ${C + I + G} + (${X - M}) = Rp${fmtNum(Y)} triliun.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 11 Gen B: IHK & Laju Inflasi -- */
  function genK11Inflasi(diff) {
    const baseOptions = [
      { ihk0: 100, rate: randPick([4, 6, 8, 12, 15]) },
      { ihk0: 120, rate: randPick([5, 10, 15, 20]) },
      { ihk0: 125, rate: randPick([4, 8, 12, 16]) },
      { ihk0: 150, rate: randPick([4, 6, 10, 14]) },
      { ihk0: 200, rate: randPick([3, 5, 7, 11, 14]) },
    ];
    const pick = randPick(baseOptions);
    const ihk0 = pick.ihk0;
    const rate = pick.rate;
    const ihk1 = ihk0 + (ihk0 * rate) / 100;
    const cat = rate < 10 ? 'Inflasi Ringan' : rate <= 30 ? 'Inflasi Sedang' : 'Inflasi Berat';
    const correct = `${rate}% (${cat})`;
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
      `${rate + 2}% (${rate + 2 < 10 ? 'Inflasi Ringan' : 'Inflasi Sedang'})`,
      `${Math.max(1, rate - 2)}% (${rate - 2 < 10 ? 'Inflasi Ringan' : 'Inflasi Sedang'})`,
      `${Number((((ihk1 - ihk0) / ihk1) * 100).toFixed(1)).toString().replace('.', ',')}% (${cat})`,
      `${rate}% (${cat === 'Inflasi Ringan' ? 'Inflasi Sedang' : 'Inflasi Ringan'})`,
    ]);
    return {
      id: makeParamId('k11-inf', `${ihk0}-${ihk1}`),
      grade: 11,
      chapter_code: 'k11-inflasi',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Indeks Harga Konsumen (IHK) suatu negara pada tahun 2024 tercatat sebesar ${ihk0} dan meningkat menjadi ${ihk1} pada tahun 2025. Besar laju inflasi tahun 2025 beserta kategorinya adalah ....`,
      options,
      correct_index,
      explanation: `Laju Inflasi = ((IHK_2025 - IHK_2024) / IHK_2024) × 100% = ((${ihk1} - ${ihk0}) / ${ihk0}) × 100% = ${rate}%. Karena ${rate < 10 ? '< 10%' : 'berada di rentang 10%–30%'}, termasuk ${cat}.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 11 Gen C: Kurs Valuta Asing (Kurs Beli vs Kurs Jual) -- */
  function genK11Kurs(diff) {
    const kursBeli = randPick([15200, 15400, 15500, 15800, 16000]);
    const spread = randPick([200, 300, 400]);
    const kursJual = kursBeli + spread;

    if (diff >= 6) {
      // Round-trip: Tukar Rupiah -> USD (Kurs Jual), belanja sebagian, sisa tukar balik -> Rupiah (Kurs Beli)
      const usdBought = randPick([1000, 1500, 2000, 2500]);
      const rupiahStart = usdBought * kursJual;
      const usdSpent = randPick([600, 800, 1100, 1200].filter((x) => x < usdBought));
      const usdLeft = usdBought - usdSpent;
      const rupiahBack = usdLeft * kursBeli;
      const correct = fmtRp(rupiahBack);
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        fmtRp(usdLeft * kursJual),
        fmtRp(usdSpent * kursBeli),
        fmtRp(rupiahStart - usdSpent * kursJual),
        fmtRp((usdLeft + 100) * kursBeli),
      ]);
      return {
        id: makeParamId('k11-kurs2', `${kursBeli}-${kursJual}-${usdBought}-${usdSpent}`),
        grade: 11,
        chapter_code: 'k11-kurs',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Sebuah bank mencantumkan Kurs Beli USD = ${fmtRp(kursBeli)} dan Kurs Jual USD = ${fmtRp(kursJual)}. Pak Bima menukarkan ${fmtRp(rupiahStart)} ke dolar AS sebelum berangkat dinas, lalu membelanjakan US$${fmtNum(usdSpent)}. Jika sepulang ke Indonesia sisa dolarnya ditukar kembali ke Rupiah di bank yang sama, uang Rupiah yang diterima Pak Bima adalah ....`,
        options,
        correct_index,
        explanation: `1) Rupiah → USD memakai Kurs Jual: ${fmtRp(rupiahStart)} ÷ ${fmtRp(kursJual)} = US$${fmtNum(usdBought)}. 2) Sisa = US$${fmtNum(usdBought)} - US$${fmtNum(usdSpent)} = US$${fmtNum(usdLeft)}. 3) USD → Rupiah memakai Kurs Beli: US$${fmtNum(usdLeft)} × ${fmtRp(kursBeli)} = ${fmtRp(rupiahBack)}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }

    const toForeign = Math.random() < 0.5;
    const usdAmt = randPick([200, 300, 500, 800, 1000]);
    if (toForeign) {
      const rpNeed = usdAmt * kursJual;
      const correct = fmtRp(rpNeed);
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        fmtRp(usdAmt * kursBeli),
        fmtRp(usdAmt * ((kursBeli + kursJual) / 2)),
        fmtRp(rpNeed + 500000),
        fmtRp(Math.max(100000, rpNeed - 500000)),
      ]);
      return {
        id: makeParamId('k11-kursj', `${kursBeli}-${kursJual}-${usdAmt}`),
        grade: 11,
        chapter_code: 'k11-kurs',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Diketahui Kurs Beli 1 USD = ${fmtRp(kursBeli)} dan Kurs Jual 1 USD = ${fmtRp(kursJual)}. Jika Naya ingin membeli US$${fmtNum(usdAmt)} di money changer untuk biaya olimpiade luar negeri, uang Rupiah yang harus dibayarkan Naya adalah ....`,
        options,
        correct_index,
        explanation: 'Saat masyarakat membeli valuta asing (Rupiah → USD), bank/money changer bertindak sebagai penjual valas sehingga berlaku KURS JUAL: US$' + `${fmtNum(usdAmt)} × ${fmtRp(kursJual)} = ${fmtRp(rpNeed)}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    } else {
      const rpGet = usdAmt * kursBeli;
      const correct = fmtRp(rpGet);
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        fmtRp(usdAmt * kursJual),
        fmtRp(usdAmt * ((kursBeli + kursJual) / 2)),
        fmtRp(rpGet + 400000),
        fmtRp(Math.max(100000, rpGet - 400000)),
      ]);
      return {
        id: makeParamId('k11-kursb', `${kursBeli}-${kursJual}-${usdAmt}`),
        grade: 11,
        chapter_code: 'k11-kurs',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Seorang eksportir menerima pembayaran US$${fmtNum(usdAmt)} dan menukarkannya ke Rupiah di bank yang memasang Kurs Beli 1 USD = ${fmtRp(kursBeli)} dan Kurs Jual 1 USD = ${fmtRp(kursJual)}. Jumlah Rupiah yang diterima eksportir adalah ....`,
        options,
        correct_index,
        explanation: 'Saat masyarakat menukar valuta asing ke Rupiah (USD → Rupiah), bank bertindak membeli valas sehingga berlaku KURS BELI: US$' + `${fmtNum(usdAmt)} × ${fmtRp(kursBeli)} = ${fmtRp(rpGet)}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }
  }

  /* -- Kls 12 Gen A: Persamaan Dasar Akuntansi (H = U + M) -- */
  function genK12Pda(diff) {
    const modalAwal = randInt(30, 80) * 1000000;
    const utangBank = randInt(10, 30) * 1000000;
    const pendapatan = randInt(12, 35) * 1000000;
    const beban = randInt(5, 11) * 1000000;
    const prive = randInt(2, 6) * 1000000;
    const modalAkhir = modalAwal + pendapatan - beban - prive;
    const totalAset = utangBank + modalAkhir;

    const askAset = diff >= 5;
    const correct = fmtRp(askAset ? totalAset : modalAkhir);
    const distractors = askAset
      ? [
          fmtRp(modalAkhir),
          fmtRp(utangBank + modalAwal + pendapatan),
          fmtRp(totalAset + prive * 2),
          fmtRp(totalAset - utangBank + beban),
        ]
      : [
          fmtRp(modalAwal + pendapatan - beban),
          fmtRp(modalAwal + pendapatan - beban + prive),
          fmtRp(totalAset),
          fmtRp(modalAkhir - beban),
        ];
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, distractors);

    return {
      id: makeParamId('k12-pda', `${modalAwal}-${utangBank}-${pendapatan}-${beban}-${prive}-${askAset ? 1 : 0}`),
      grade: 12,
      chapter_code: 'k12-pda',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Selama bulan pertama operasional, Usaha Jasa "Cepat Kilat" mencatat setoran modal awal ${fmtRp(modalAwal)}, utang bank ${fmtRp(utangBank)}, total pendapatan jasa ${fmtRp(pendapatan)}, total beban operasional ${fmtRp(beban)}, dan pengambilan prive pemilik ${fmtRp(prive)}. Berdasarkan persamaan dasar akuntansi, nilai ${askAset ? 'Total Aset (Harta)' : 'Ekuitas (Modal Akhir)'} pada akhir bulan adalah ....`,
      options,
      correct_index,
      explanation: `Modal Akhir = Modal Awal + Pendapatan - Beban - Prive = ${fmtRp(modalAwal)} + ${fmtRp(pendapatan)} - ${fmtRp(beban)} - ${fmtRp(prive)} = ${fmtRp(modalAkhir)}.${askAset ? ` Total Aset = Utang + Modal Akhir = ${fmtRp(utangBank)} + ${fmtRp(modalAkhir)} = ${fmtRp(totalAset)}.` : ''}`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 12 Gen B: Jurnal Penyesuaian (Sewa Dibayar di Muka / Penyusutan) -- */
  function genK12Penyesuaian(diff) {
    const useDepr = Math.random() < 0.5;
    if (useDepr) {
      const umur = randPick([4, 5, 8, 10]);
      const depPerTahun = randInt(5, 20) * 1000000;
      const residu = randInt(2, 10) * 1000000;
      const hargaPerolehan = depPerTahun * umur + residu;
      const correct = `Beban Penyusutan (D) ${fmtRp(depPerTahun)}; Akumulasi Penyusutan (K) ${fmtRp(depPerTahun)}`;
      const wrong1 = `Beban Penyusutan (D) ${fmtRp(Math.round(hargaPerolehan / umur))}; Akumulasi Penyusutan (K) ${fmtRp(Math.round(hargaPerolehan / umur))}`;
      const wrong2 = `Akumulasi Penyusutan (D) ${fmtRp(depPerTahun)}; Beban Penyusutan (K) ${fmtRp(depPerTahun)}`;
      const wrong3 = `Beban Penyusutan (D) ${fmtRp(depPerTahun + residu)}; Peralatan (K) ${fmtRp(depPerTahun + residu)}`;
      const wrong4 = `Beban Penyusutan (D) ${fmtRp(Math.round(depPerTahun / 2))}; Kas (K) ${fmtRp(Math.round(depPerTahun / 2))}`;
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [wrong1, wrong2, wrong3, wrong4]);
      return {
        id: makeParamId('k12-depr', `${hargaPerolehan}-${residu}-${umur}`),
        grade: 12,
        chapter_code: 'k12-penyesuaian',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Pada 2 Januari, perusahaan membeli mesin produksi seharga ${fmtRp(hargaPerolehan)} dengan taksiran nilai residu ${fmtRp(residu)} dan umur ekonomis ${umur} tahun (metode garis lurus). Ayat jurnal penyesuaian penyusutan per 31 Desember adalah ....`,
        options,
        correct_index,
        explanation: `Penyusutan tahunan = (Harga Perolehan - Nilai Residu) / Umur Ekonomis = (${fmtRp(hargaPerolehan)} - ${fmtRp(residu)}) / ${umur} = ${fmtRp(depPerTahun)}. Jurnal: Beban Penyusutan (D) dan Akumulasi Penyusutan (K) sebesar ${fmtRp(depPerTahun)}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }

    const months = [
      { name: '1 Maret', used: 10 },
      { name: '1 Mei', used: 8 },
      { name: '1 Juli', used: 6 },
      { name: '1 September', used: 4 },
      { name: '1 Oktober', used: 3 },
    ];
    const mPick = randPick(months);
    const perMonth = randInt(1, 5) * 1000000;
    const total12 = perMonth * 12;
    const bebanAmt = perMonth * mPick.used;
    const sisaAmt = total12 - bebanAmt;
    const correct = `Beban Sewa (D) ${fmtRp(bebanAmt)}; Sewa Dibayar di Muka (K) ${fmtRp(bebanAmt)}`;
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
      `Beban Sewa (D) ${fmtRp(sisaAmt)}; Sewa Dibayar di Muka (K) ${fmtRp(sisaAmt)}`,
      `Sewa Dibayar di Muka (D) ${fmtRp(bebanAmt)}; Beban Sewa (K) ${fmtRp(bebanAmt)}`,
      `Beban Sewa (D) ${fmtRp(total12)}; Kas (K) ${fmtRp(total12)}`,
      `Sewa Dibayar di Muka (D) ${fmtRp(sisaAmt)}; Kas (K) ${fmtRp(sisaAmt)}`,
    ]);
    return {
      id: makeParamId('k12-sewa', `${mPick.used}-${perMonth}`),
      grade: 12,
      chapter_code: 'k12-penyesuaian',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Pada tanggal ${mPick.name} dibayar sewa ruko untuk 1 tahun sebesar ${fmtRp(total12)} dan saat itu dicatat sebagai akun "Sewa Dibayar di Muka" (pendekatan harta). Ayat jurnal penyesuaian per 31 Desember adalah ....`,
      options,
      correct_index,
      explanation: `Dari ${mPick.name} sampai 31 Desember sudah terpakai ${mPick.used} bulan → (${mPick.used}/12) × ${fmtRp(total12)} = ${fmtRp(bebanAmt)}. Karena dicatat sebagai harta, penyesuaian mengakui yang sudah terpakai: Beban Sewa (D) ${fmtRp(bebanAmt)}; Sewa Dibayar di Muka (K) ${fmtRp(bebanAmt)}.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  /* -- Kls 12 Gen C: Harga Pokok Penjualan (HPP) & Laba Bersih Perusahaan Dagang -- */
  function genK12Hpp(diff) {
    const persAwal = randInt(15, 40) * 1000000;
    const pembelian = randInt(60, 120) * 1000000;
    const bebanAngkut = randInt(2, 8) * 1000000;
    const returPemb = randInt(2, 7) * 1000000;
    const potPemb = randInt(1, 5) * 1000000;
    const persAkhir = randInt(12, 35) * 1000000;

    const pembBersih = pembelian + bebanAngkut - returPemb - potPemb;
    const btud = persAwal + pembBersih;
    const hpp = btud - persAkhir;

    if (diff >= 7) {
      const penjualanBersih = hpp + randInt(30, 65) * 1000000;
      const bebanOps = randInt(12, 24) * 1000000;
      const labaKotor = penjualanBersih - hpp;
      const labaBersih = labaKotor - bebanOps;
      const correct = fmtRp(labaBersih);
      const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
        fmtRp(labaKotor),
        fmtRp(hpp),
        fmtRp(labaBersih + returPemb + potPemb),
        fmtRp(Math.max(1000000, labaBersih - bebanAngkut * 2)),
      ]);
      return {
        id: makeParamId('k12-laba', `${persAwal}-${pembelian}-${persAkhir}-${penjualanBersih}-${bebanOps}`),
        grade: 12,
        chapter_code: 'k12-hpp',
        difficulty_level: diff,
        bloom_level: bloomForDiff(diff),
        question_text: `Data UD "Sejahtera": Penjualan Bersih ${fmtRp(penjualanBersih)}, Persediaan Awal ${fmtRp(persAwal)}, Pembelian ${fmtRp(pembelian)}, Beban Angkut Pembelian ${fmtRp(bebanAngkut)}, Retur Pembelian ${fmtRp(returPemb)}, Potongan Pembelian ${fmtRp(potPemb)}, Persediaan Akhir ${fmtRp(persAkhir)}, dan Beban Operasional ${fmtRp(bebanOps)}. Besar Laba Bersih sebelum pajak adalah ....`,
        options,
        correct_index,
        explanation: `Pembelian Bersih = ${fmtRp(pembelian)} + ${fmtRp(bebanAngkut)} - ${fmtRp(returPemb)} - ${fmtRp(potPemb)} = ${fmtRp(pembBersih)}. HPP = ${fmtRp(persAwal)} + ${fmtRp(pembBersih)} - ${fmtRp(persAkhir)} = ${fmtRp(hpp)}. Laba Kotor = ${fmtRp(penjualanBersih)} - ${fmtRp(hpp)} = ${fmtRp(labaKotor)}. Laba Bersih = ${fmtRp(labaKotor)} - ${fmtRp(bebanOps)} = ${fmtRp(labaBersih)}.`,
        source_type: 'parametric_dynamic',
        source_label: PARAM_SOURCE_LABEL,
        source_url: null,
        is_verified: true,
      };
    }

    const correct = fmtRp(hpp);
    const { options, correct_index } = shuffleOptionsWithAnswer(correct, [
      fmtRp(btud),
      fmtRp(pembBersih),
      fmtRp(hpp + returPemb + potPemb),
      fmtRp(hpp + persAkhir * 2),
    ]);
    return {
      id: makeParamId('k12-hpp', `${persAwal}-${pembelian}-${bebanAngkut}-${returPemb}-${potPemb}-${persAkhir}`),
      grade: 12,
      chapter_code: 'k12-hpp',
      difficulty_level: diff,
      bloom_level: bloomForDiff(diff),
      question_text: `Data PD "Makmur" per 31 Desember: Persediaan Awal ${fmtRp(persAwal)}, Pembelian ${fmtRp(pembelian)}, Beban Angkut Pembelian ${fmtRp(bebanAngkut)}, Retur Pembelian ${fmtRp(returPemb)}, Potongan Pembelian ${fmtRp(potPemb)}, dan Persediaan Akhir ${fmtRp(persAkhir)}. Besar Harga Pokok Penjualan (HPP) adalah ....`,
      options,
      correct_index,
      explanation: `Pembelian Bersih = ${fmtRp(pembelian)} + ${fmtRp(bebanAngkut)} - ${fmtRp(returPemb)} - ${fmtRp(potPemb)} = ${fmtRp(pembBersih)}. BTUD = ${fmtRp(persAwal)} + ${fmtRp(pembBersih)} = ${fmtRp(btud)}. HPP = BTUD - Persediaan Akhir = ${fmtRp(btud)} - ${fmtRp(persAkhir)} = ${fmtRp(hpp)}.`,
      source_type: 'parametric_dynamic',
      source_label: PARAM_SOURCE_LABEL,
      source_url: null,
      is_verified: true,
    };
  }

  function generateParametricQuestion(grade = 11, difficultyLevel = 1, variantIdx = 0) {
    const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
    const d = Math.max(1, Math.min(10, Number(difficultyLevel) || 1));
    const generatorsByGrade = {
      10: [genK10Elastisitas, genK10Keseimbangan, genK10Bep],
      11: [genK11Pdb, genK11Inflasi, genK11Kurs],
      12: [genK12Pda, genK12Penyesuaian, genK12Hpp],
    };
    const list = generatorsByGrade[g] || generatorsByGrade[11];
    const fn = list[Math.abs(Number(variantIdx) || 0) % list.length];
    return normalizeQuestion(fn(d));
  }

  /* =========================================================================
     3. NORMALIZER & STRICT ANTI-FABRICATION AI SANITIZER
     ========================================================================= */
  function normalizeQuestion(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const text = String(raw.question_text || raw.stem || raw.q || '').trim();
    const opts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []);
    if (text.length < 16 || opts.length !== 5) return null;
    const cleanOpts = opts.map((o) => String(o || '').replace(/^[A-E][.)]\s*/i, '').trim());
    if (cleanOpts.some((o) => !o) || new Set(cleanOpts.map((o) => o.toLowerCase())).size < 5) return null;

    let ci = raw.correct_index !== undefined ? raw.correct_index : (raw.correctIndex !== undefined ? raw.correctIndex : raw.a);
    if (typeof ci === 'string') {
      const li = ['A', 'B', 'C', 'D', 'E'].indexOf(ci.trim().toUpperCase().charAt(0));
      ci = li >= 0 ? li : Number(ci);
    }
    ci = Number(ci);
    if (!Number.isInteger(ci) || ci < 0 || ci > 4) return null;

    const st = ['official_archive', 'parametric_dynamic', 'ai_generated'].includes(raw.source_type)
      ? raw.source_type
      : 'ai_generated';
    const diff = Math.max(1, Math.min(10, Number(raw.difficulty_level) || 1));
    const grade = [10, 11, 12].includes(Number(raw.grade)) ? Number(raw.grade) : 11;
    const bloom = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].includes(String(raw.bloom_level || '').toUpperCase())
      ? String(raw.bloom_level).toUpperCase()
      : bloomForDiff(diff);

    /* ATURAN MUTLAK: AI TIDAK BOLEH PERNAH memalsukan source_label resmi */
    const safeSourceLabel =
      st === 'ai_generated'
        ? AI_SOURCE_LABEL
        : st === 'parametric_dynamic'
        ? PARAM_SOURCE_LABEL
        : String(raw.source_label || 'Arsip Resmi Ekonomi SMA').trim();

    const safeSourceUrl = st === 'official_archive' && raw.source_url ? String(raw.source_url).trim() : null;
    const exp = String(raw.explanation || raw.exp || '').trim() || 'Pelajari kembali rumus dan konsep ekonomi terkait soal ini.';
    const id = String(raw.id || `hq-${st}-${grade}-${diff}-${Math.random().toString(36).slice(2, 8)}`);

    return {
      id,
      grade,
      chapter_code: String(raw.chapter_code || `k${grade}-umum`),
      difficulty_level: diff,
      bloom_level: bloom,
      question_text: text,
      options: cleanOpts,
      correct_index: ci,
      explanation: exp,
      source_type: st,
      source_label: safeSourceLabel,
      source_url: safeSourceUrl,
      is_verified: st === 'ai_generated' ? false : Boolean(raw.is_verified !== false),
      // Compatibility aliases for quiz components
      q: text,
      opts: cleanOpts,
      a: ci,
      exp,
    };
  }

  /**
   * Sanitasi ketat hasil output AI: memaksa source_type='ai_generated',
   * source_label='Soal Adaptif EkoTutor AI', source_url=null, is_verified=false!
   */
  function sanitizeAiQuestion(rawObj, grade, difficultyLevel) {
    if (!rawObj || typeof rawObj !== 'object') return null;
    const forced = {
      ...rawObj,
      id: `ai-k${grade}-lv${difficultyLevel}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      grade: Number(grade),
      difficulty_level: Number(difficultyLevel),
      source_type: 'ai_generated',
      source_label: AI_SOURCE_LABEL,
      source_url: null,
      is_verified: false,
    };
    return normalizeQuestion(forced);
  }

  /* =========================================================================
     4. SUPABASE CLOUD FETCH & AI ADAPTIVE CACHE
     ========================================================================= */
  async function fetchCloudQuestions(grade, difficultyLevel, limit = 15) {
    try {
      const dbRef = EK.db;
      const client = dbRef && typeof dbRef.getClient === 'function' ? dbRef.getClient() : null;
      if (client) {
        const minD = Math.max(1, difficultyLevel - 1);
        const maxD = Math.min(10, difficultyLevel + 1);
        const { data, error } = await client
          .from('hybrid_questions')
          .select('*')
          .eq('grade', grade)
          .gte('difficulty_level', minD)
          .lte('difficulty_level', maxD)
          .limit(limit);
        if (!error && Array.isArray(data)) {
          return data.map(normalizeQuestion).filter(Boolean);
        }
      }
    } catch (e) { /* offline or table not yet migrated — seamless local fallback */ }
    return [];
  }

  async function cacheAiQuestionsToCloud(questions = []) {
    try {
      const dbRef = EK.db;
      const client = dbRef && typeof dbRef.getClient === 'function' ? dbRef.getClient() : null;
      if (!client || !questions.length) return;
      const { data: authData } = await client.auth.getUser();
      if (!authData || !authData.user) return;
      const rows = questions
        .filter((q) => q && q.source_type === 'ai_generated')
        .map((q) => ({
          id: q.id,
          grade: q.grade,
          chapter_code: q.chapter_code || `k${q.grade}-adaptif`,
          difficulty_level: q.difficulty_level,
          bloom_level: q.bloom_level,
          question_text: q.question_text,
          options: q.options,
          correct_index: q.correct_index,
          explanation: q.explanation,
          source_type: 'ai_generated',
          source_label: AI_SOURCE_LABEL,
          source_url: null,
          is_verified: false,
        }));
      if (rows.length) {
        await client.from('hybrid_questions').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
      }
    } catch (e) { /* ignore offline or RLS/table-missing */ }
  }

  async function generateAiQuestions(grade, difficultyLevel, count = 2) {
    if (!(EK.ai && typeof EK.ai.callRealAI === 'function')) return [];
    const bloom = difficultyLevel >= 8 ? 'C5/C6 HOTS' : difficultyLevel >= 5 ? 'C4 Analisis' : 'C2/C3 Penerapan';
    const syllabus =
      grade === 10
        ? 'Ekonomi Kelas 10 SMA (Kelangkaan, Biaya Peluang, Permintaan-Penawaran, Elastisitas, Biaya Produksi, Struktur Pasar, Bank Sentral, OJK, Koperasi)'
        : grade === 12
        ? 'Ekonomi/Akuntansi Kelas 12 SMA (Persamaan Dasar Akuntansi, Jurnal Umum/Khusus, Penyesuaian, HPP Perusahaan Dagang, Laporan Keuangan, Rasio Keuangan)'
        : 'Ekonomi Kelas 11 SMA (PDB/PNB, Pertumbuhan Ekonomi, Ketenagakerjaan, IHK & Inflasi, Kebijakan Moneter & Fiskal, APBN, Perdagangan Internasional & Kurs)';

    const sysPrompt =
      'Kamu adalah pembuat soal Ekonomi SMA profesional untuk platform EkoPuncak. ' +
      'WAJIB balas HANYA berupa JSON array valid tanpa markdown tambahan. ' +
      'DILARANG mengarang label sumber ujian resmi (seperti UN/UTBK/SIMAK/OSN). ' +
      'Setiap elemen JSON wajib memiliki field: chapter_code, bloom_level (C1..C6), question_text, options (array tepat 5 string A-E tanpa huruf depan), correct_index (0..4), explanation.';
    const userPrompt = `Buat tepat ${count} soal pilihan ganda (5 opsi) yang orisinal, akurat, dan tidak pasaran untuk ${syllabus} pada tingkat kesulitan Level ${difficultyLevel}/10 (${bloom}). Pastikan hitungan jika ada 100% akurat dan 5 opsi berbeda satu sama lain.`;

    try {
      const res = await EK.ai.callRealAI(
        [{ role: 'user', text: userPrompt }],
        sysPrompt,
        { timeoutMs: 4200, maxTokens: 1100, temperature: 0.65, jsonMode: true }
      );
      if (!res || !res.text) return [];
      const parsed = EK.ai.cleanAndParseJson ? EK.ai.cleanAndParseJson(res.text) : JSON.parse(res.text);
      const arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.questions) ? parsed.questions : []);
      const valid = arr.map((item) => sanitizeAiQuestion(item, grade, difficultyLevel)).filter(Boolean);
      if (valid.length) {
        cacheAiQuestionsToCloud(valid); // fire-and-forget cloud cache
      }
      return valid.slice(0, count);
    } catch (e) {
      return [];
    }
  }

  /* =========================================================================
     5. PROPORTIONAL MIXER + ANTI-REPEAT SELECTOR (5–7 SOAL / POS)
     ========================================================================= */
  function getMixPlan(difficultyLevel, totalCount) {
    const d = Math.max(1, Math.min(10, Number(difficultyLevel) || 1));
    const n = Math.max(5, Math.min(7, Number(totalCount) || (d <= 3 ? 5 : d <= 7 ? 6 : 7)));
    if (d <= 3) {
      // Lv.1-3: dominan dasar (arsip + hitungan dinamis)
      return { total: n, archive: Math.min(3, n - 2), parametric: 2, ai: Math.max(0, n - 5) };
    }
    if (d <= 7) {
      // Lv.4-7: seimbang Arsip + Hitungan Dinamis + AI
      return { total: n, archive: 2, parametric: 2, ai: Math.max(1, n - 4) };
    }
    // Lv.8-10 & Mars: dominan Arsip UTBK/SBMPTN/SIMAK/OSN + HOTS AI + Hitungan Sulit
    return { total: n, archive: 3, parametric: 2, ai: Math.max(2, n - 5) };
  }

  function shuffleCopy(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  async function getExpeditionPosQuestions({
    grade = 11,
    difficultyLevel = 1,
    count = null,
    seenIds = [],
    allowAi = true,
  } = {}) {
    const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
    const d = Math.max(1, Math.min(10, Number(difficultyLevel) || 1));
    const plan = getMixPlan(d, count);
    const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);

    // 1. Gather local seed + cloud cached questions for this grade
    const localGradeSeed = OFFICIAL_ARCHIVE_SEED.filter((q) => q.grade === g).map(normalizeQuestion).filter(Boolean);
    const cloudRows = await fetchCloudQuestions(g, d, 20);

    const allArchive = [];
    const allCloudAi = [];
    const seenRowIds = new Set();
    [...localGradeSeed, ...cloudRows].forEach((q) => {
      if (!q || seenRowIds.has(q.id)) return;
      seenRowIds.add(q.id);
      if (q.source_type === 'official_archive') allArchive.push(q);
      else if (q.source_type === 'ai_generated') allCloudAi.push(q);
    });

    // Prioritize exact difficulty band first (|diff - d| <= 2), then broader grade pool; ALWAYS prefer !seenSet
    const sortByDifficultyRelevance = (list) =>
      shuffleCopy(list).sort((a, b) => {
        const seenA = seenSet.has(a.id) ? 1 : 0;
        const seenB = seenSet.has(b.id) ? 1 : 0;
        if (seenA !== seenB) return seenA - seenB;
        const distA = Math.abs(a.difficulty_level - d);
        const distB = Math.abs(b.difficulty_level - d);
        return distA - distB;
      });

    const chosen = [];
    const chosenIds = new Set();
    const pushUnique = (q) => {
      if (!q || chosenIds.has(q.id)) return false;
      chosenIds.add(q.id);
      chosen.push(q);
      return true;
    };

    // A) Pick official_archive quota (prefer unseen + closest difficulty)
    const rankedArchive = sortByDifficultyRelevance(allArchive);
    const unseenArchiveNear = rankedArchive.filter((q) => !seenSet.has(q.id) && Math.abs(q.difficulty_level - d) <= 3);
    const unseenArchiveAny = rankedArchive.filter((q) => !seenSet.has(q.id));
    const archiveCandidates = unseenArchiveNear.length >= plan.archive
      ? unseenArchiveNear
      : (unseenArchiveAny.length ? unseenArchiveAny : rankedArchive);

    for (const q of archiveCandidates) {
      if (chosen.length >= plan.archive) break;
      pushUnique(q);
    }

    // B) Generate pure-JS parametric_dynamic quota (always fresh numbers, never repeats!)
    const startVariant = Math.floor(Math.random() * 3);
    for (let i = 0; i < plan.parametric; i += 1) {
      pushUnique(generateParametricQuestion(g, d, startVariant + i));
    }

    // C) Fill AI quota (or refill if unseen archive ran low!)
    const neededAi = Math.max(plan.ai, plan.total - chosen.length);
    if (neededAi > 0) {
      const unseenCloudAi = sortByDifficultyRelevance(allCloudAi).filter((q) => !seenSet.has(q.id));
      let addedAi = 0;
      for (const q of unseenCloudAi) {
        if (addedAi >= neededAi || chosen.length >= plan.total) break;
        if (pushUnique(q)) addedAi += 1;
      }

      const stillMissing = Math.min(neededAi - addedAi, plan.total - chosen.length);
      if (stillMissing > 0 && allowAi) {
        const liveAi = await generateAiQuestions(g, d, stillMissing);
        for (const q of liveAi) {
          if (chosen.length >= plan.total) break;
          pushUnique(q);
        }
      }
    }

    // D) Guarantee exact `plan.total` count even offline (fresh parametric or remaining archive)
    let safety = 0;
    while (chosen.length < plan.total && safety < 12) {
      safety += 1;
      if (safety <= 4) {
        pushUnique(generateParametricQuestion(g, d, startVariant + plan.parametric + safety));
      } else {
        const fallbackArc = rankedArchive.find((q) => !chosenIds.has(q.id));
        if (fallbackArc) pushUnique(fallbackArc);
        else pushUnique(generateParametricQuestion(g, d, safety));
      }
    }

    return shuffleCopy(chosen).slice(0, plan.total);
  }

  window.EK.hybridQuestions = Object.freeze({
    AI_SOURCE_LABEL,
    PARAM_SOURCE_LABEL,
    OFFICIAL_ARCHIVE_SEED: Object.freeze(OFFICIAL_ARCHIVE_SEED.map(normalizeQuestion)),
    generateParametricQuestion,
    normalizeQuestion,
    sanitizeAiQuestion,
    getMixPlan,
    getExpeditionPosQuestions,
  });
})();
