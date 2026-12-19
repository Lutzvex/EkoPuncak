// Naskah Cerita Progresif Maskot Raka (10 Level · 26 Gunung + Mars)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const RAKA_MASCOT = Object.freeze({
    id: 'mascot-raka',
    name: 'Raka',
    role: 'Pemandu Ekspedisi EkoPuncak',
    avatarInitials: 'RK',
    avatarType: 'character',
    avatarColor: 'linear-gradient(135deg, #10B981, #047857)',
    avatarConfig: Object.freeze({
      type: 'character',
      base: 'base_02',
      eyes: 'eyes_03',
      mouth: 'mouth_02',
      hair: 'hair_09',
      headwear: 'headwear_05',
      outfit: 'outfit_01',
      costume: '',
      accessory: 'acc_19',
      prop: 'prop_01',
      bg: 'bg_01',
      frame: 'frame_emerald',
      pose: 'pose_wave',
    }),
  });

  function toneForLevel(level) {
    const lv = Number(level) || 1;
    if (lv <= 4) return 'casual';
    if (lv <= 7) return 'global';
    return 'epic';
  }

  function maxOxygenForLevel(level) {
    const lv = Number(level) || 1;
    if (lv <= 4) return 4;
    if (lv <= 7) return 3;
    return 2;
  }

  function bgmZoneForLevel(level) {
    const lv = Number(level) || 1;
    if (lv <= 4) return 'bgm_zone_1';
    if (lv <= 7) return 'bgm_zone_2';
    return 'bgm_zone_3';
  }

  /* 11 Naskah Pembuka Level (HANYA muncul sekali saat pertama kali membuka Level baru) */
  const LEVEL_INTRO_STORIES = Object.freeze({
    1: {
      badge: 'Lv. 1 • Langkah Pertama',
      title: 'Selamat Datang di Basecamp Ekspedisi!',
      tone: 'casual',
      lines: [
        { speaker: 'raka', pose: 'pose_wave', text: 'Halo sobat pendaki! Kenalin, aku Raka. Tenang, pendakian pertama kita bukan langsung tebing es kok—cuma Mount Wycheproof, gunung resmi terkecil di dunia (148 mdpl)!' },
        { speaker: 'user', pose: 'pose_ready', text: 'Asyik! Jadi pemanasan dulu sebelum naik gunung tinggi ya, Ka?' },
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Betul! Di Ekonomi, langkah kecil dengan biaya peluang rendah justru bikin efek majemuk paling mantap. Yuk kita sikat 3 Pos pertama!' },
      ],
    },
    2: {
      badge: 'Lv. 2 • Perbukitan Nusantara',
      title: 'Menjelajahi Sabana & Kaldera Nusantara',
      tone: 'casual',
      lines: [
        { speaker: 'raka', pose: 'pose_wave', text: 'Mantap! Level 2 terbuka: Nglanggeran, Bromo, sampai Golden Sunrise Prau siap kita sambangi bareng.' },
        { speaker: 'user', pose: 'pose_ready', text: 'Wih, pemandangan Bromo keren banget! Soalnya makin seru nih?' },
        { speaker: 'raka', pose: 'pose_think', text: 'Santai, masih level konsep dasar & hitungan ringan. Anggap aja kayak nawar jeep di Bromo—asal paham hukum permintaan & penawaran, pasti lolos!' },
      ],
    },
    3: {
      badge: 'Lv. 3 • Jalur Hutan Jawa',
      title: 'Masuk Hutan Mati & Sabana Jawa',
      tone: 'casual',
      lines: [
        { speaker: 'raka', pose: 'pose_ready', text: 'Udara makin sejuk! Kita masuk Jalur Hutan Jawa: Papandayan, Gede, dan Merbabu.' },
        { speaker: 'user', pose: 'pose_think', text: 'Kelihatannya mulai ada soal kasus & rumus nih, Ka?' },
        { speaker: 'raka', pose: 'pose_wave', text: 'Betul banget, tapi tenang—kamu dibekali 4 tabung Oksigen di tiap Pos. Jaga fokus & incar Combo beruntun biar XP melesat!' },
      ],
    },
    4: {
      badge: 'Lv. 4 • Atap Nusantara',
      title: 'Tantangan 4 Pos Raksasa Vulkanik',
      tone: 'casual',
      lines: [
        { speaker: 'raka', pose: 'pose_ready', text: 'Selamat datang di Atap Nusantara! Slamet, Semeru, dan Rinjani menanti dengan 4 Pos per gunung.' },
        { speaker: 'user', pose: 'pose_ready', text: 'Siap! Semeru dan Rinjani kan impian semua pendaki Indonesia.' },
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Fakta seru: makin tinggi gunung, makin langka oksigen—persis konsep kelangkaan! Tunjukkan kalau nalarmu makin tajam di Level 4!' },
      ],
    },
    5: {
      badge: 'Lv. 5 • Ikon Asia',
      title: 'Melintasi Lautan Menuju Ikon Asia',
      tone: 'global',
      lines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Luar biasa! Kamu resmi lulus pendakian Nusantara dan kini menjejak jalur internasional: Fuji, Kerinci, dan Kinabalu!' },
        { speaker: 'user', pose: 'pose_ready', text: 'Terima kasih, Ka! Mulai Level 5 tabungnya jadi 3 Oksigen ya?' },
        { speaker: 'raka', pose: 'pose_think', text: 'Tepat sekali. Logika ekonomimu sudah jauh lebih matang—saatnya menguji analisis kebijakan dan soal seleksi perguruan tinggi di puncak-puncak Asia!' },
      ],
    },
    6: {
      badge: 'Lv. 6 • Tebing Salju & Eropa',
      title: 'Gletser Alpen & Salju Tropis Papua',
      tone: 'global',
      lines: [
        { speaker: 'raka', pose: 'pose_ready', text: 'Siapkan crampon dan goggles! Kita menapaki Matterhorn, Mont Blanc, hingga Puncak Jaya (Carstensz) yang menantang.' },
        { speaker: 'user', pose: 'pose_think', text: 'Medannya curam, berarti soal analisis C4 mulai mendominasi ya?' },
        { speaker: 'raka', pose: 'pose_wave', text: 'Ya! Tapi setiap grafik dan jurnal yang pernah kamu pahami akan jadi pijakan kuat. Mari taklukkan tebing es dengan kepala dingin!' },
      ],
    },
    7: {
      badge: 'Lv. 7 • Seven Summits Dunia',
      title: 'Ekspedisi Lintas Benua',
      tone: 'global',
      lines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Kamu kini berada di liga elit Seven Summits: Elbrus di Rusia, Kilimanjaro di Afrika, hingga Denali di bawah Aurora Alaska!' },
        { speaker: 'user', pose: 'pose_ready', text: 'Rasanya makin percaya diri menganalisis data & kurva kompleks!' },
        { speaker: 'raka', pose: 'pose_ready', text: 'Terus pertahankan konsistensimu. Sedikit lagi kita memasuki gerbang HOTS ekstrem di atas 6.500 meter!' },
      ],
    },
    8: {
      badge: 'Lv. 8 • Raksasa Andes & Himalaya',
      title: 'Peringatan Ketinggian Ekstrem — Fase Boss Dimulai',
      tone: 'epic',
      lines: [
        { speaker: 'raka', pose: 'pose_think', text: 'Angin menderu di atas 6.800 meter. Ojos del Salado, Aconcagua, dan Annapurna I bukan lagi latihan biasa, ini arena HOTS TKA, SIMAK, dan OSN!' },
        { speaker: 'user', pose: 'pose_ready', text: 'Cuma 2 tabung Oksigen di setiap Pos... artinya tidak boleh gegabah!' },
        { speaker: 'raka', pose: 'pose_ready', text: 'Setiap keputusan di zona tipis ini bernilai tinggi. Baca data dengan presisi bedah, jaga Combo, dan tumbangkan para Raksasa Andes & Himalaya!' },
      ],
    },
    9: {
      badge: 'Lv. 9 • Zona Kematian 8.000+ m',
      title: 'Memasuki Death Zone: Makalu, Lhotse & K2',
      tone: 'epic',
      lines: [
        { speaker: 'raka', pose: 'pose_think', text: 'Selamat datang di Zona Kematian di atas 8.000 meter. Tekanan udara menipis, 5 Pos berantai, dan soal C5 ekstrem menanti tanpa ampun.' },
        { speaker: 'user', pose: 'pose_ready', text: 'K2 dijuluki Savage Mountain—tapi kita sudah sampai sejauh ini, pantang mundur!' },
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Mental juara sejati! Jika kamu melewati tiga raksasa 8.000-an ini, hanya tinggal satu puncak tertinggi di Bumi yang tersisa!' },
      ],
    },
    10: {
      badge: 'Lv. 10 • Atap Dunia',
      title: 'FINAL BOSS BUMI: MOUNT EVEREST (8.848 mdpl)',
      tone: 'epic',
      lines: [
        { speaker: 'raka', pose: 'pose_ready', text: 'Ini dia momen yang kita tunggu sejak 148 mdpl. Di hadapanmu berdiri Mount Everest—6 Pos puncak pembuktian Master Ekonomi!' },
        { speaker: 'user', pose: 'pose_ready', text: 'Dari Wycheproof sampai 8.848 mdpl... mari kita tancapkan bendera di Atap Dunia!' },
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Kerahkan seluruh penguasaan teori, rumus, dan ketajaman analisismu. Taklukkan Everest, dan koordinat rahasia di luar angkasa akan terbuka!' },
      ],
    },
    11: {
      badge: 'Lv. ★ • Puncak Rahasia Mars',
      title: 'MISI ANTARIKSA: OLYMPUS MONS (21.900 m)',
      tone: 'epic',
      lines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'KODE RAHASIA TERBUKA! Everest sudah di bawah kakimu—kini roket EkoPuncak mendaratkan kita di Olympus Mons, gunung tertinggi di Tata Surya!' },
        { speaker: 'user', pose: 'pose_celebrate', text: '21.900 meter di Planet Mars?! Mode Endless HOTS TKA/OSN, ayo mulai!' },
        { speaker: 'raka', pose: 'pose_ready', text: 'Di sinilah para legenda ditempa. Taklukkan gelombang HOTS tanpa henti dan klaim kostum Astronot Puncak eksklusifmu!' },
      ],
    },
  });

  /* 27 Naskah Penaklukan Puncak + Fakta Unik & Tips Non-Blokir Per Gunung */
  const MOUNTAIN_STORIES = Object.freeze({
    wycheproof: {
      fact: 'Mount Wycheproof (148 mdpl) di Australia tercatat sebagai gunung paling kecil di dunia—namun tetap bangga disebut gunung karena menjulang tegas di dataran datar!',
      econLink: 'Sama seperti konsep Biaya Peluang: memulai kebiasaan belajar 10 menit hari ini punya biaya kecil, tetapi imbal hasil jangka panjangnya besar.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'YES! Puncak pertamamu resmi ditaklukkan! Fakta kocak: Wycheproof cuma setinggi gedung 45 lantai, tapi justru jadi bukti kalau langkah pertama itu yang paling penting!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Haha seru banget! Stempel Paspor Puncak pertama langsung masuk koleksi!' },
      ],
      posTips: [
        'Tips Raka: Baca kata kunci soal dulu—bedakan kebutuhan, keinginan, dan biaya peluang!',
        'Jaga fokus! Menjawab benar 2× beruntun langsung memicu Combo XP!',
        'Satu Pos lagi menuju puncak pertama! Tarik napas dan cek kembali pilihan A–E.',
      ],
    },
    nglanggeran: {
      fact: 'Gunung Api Purba Nglanggeran (700 mdpl) di Gunungkidul berusia lebih dari 60 juta tahun dan kini dikelola desa wisata berbasis ekonomi kreatif.',
      econLink: 'Pengelolaan pariwisata oleh warga lokal adalah contoh nyata pemberdayaan UMKM & peningkatan nilai tambah (value added)!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Keren! Dari puncak batuan purba Nglanggeran, warga sekitar membuktikan aset alam bisa diolah jadi nilai tambah ekonomi yang lestari.' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Mantap! Kalung Kompas juga ikut terbuka nih!' },
      ],
      posTips: [
        'Fakta Nglanggeran: Batu raksasa purba ini dulu gunung api di dasar laut lho!',
        'Tips Raka: Untuk hitungan, selalu cek satuan (ribuan, jutaan, atau persen) sebelum memilih.',
        'Puncak Nglanggeran sudah di depan mata—gas sampai 3★!',
      ],
    },
    bromo: {
      fact: 'Gunung Bromo (2.329 mdpl) memiliki Lautan Pasir seluas 10 km² dan ratusan penyedia jasa jeep serta kuda wisata setiap fajar.',
      econLink: 'Saat musim liburan, permintaan sewa jeep melonjak sehingga harga naik—contoh klasik mekanisme Permintaan & Penawaran!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Golden sunrise Bromo menyapa! Lihat tuh antrean jeep di bawah—persis ilustrasi kurva permintaan yang bergeser ke kanan saat peak season!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Belajar Ekonomi sambil menikmati fajar Bromo memang beda rasanya!' },
      ],
      posTips: [
        'Tips Bromo: Perubahan harga barang itu sendiri = gerak sepanjang kurva; faktor lain = geser kurva!',
        'Hati-hati debu pasir! Jangan sampai salah pilih tanda (+) atau (-) pada rumus.',
        'Pos Puncak Bromo! Raih akurasi ≥95% buat borong 3★ sekaligus!',
      ],
    },
    prau: {
      fact: 'Gunung Prau (2.590 mdpl) di Dieng dijuluki negeri di atas awan dengan panorama deretan gunung Sindoro, Sumbing, hingga Merapi sekaligus.',
      econLink: 'Dataran Tinggi Dieng adalah sentra kentang nasional—contoh spesialisasi produksi berdasarkan keunggulan komparatif wilayah!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Woohoo! Puncak Prau tuntas! Tahu nggak, petani kentang Dieng di lereng bawah itu contoh nyata keunggulan komparatif iklim sejuk!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Level 2 tuntas! Siap naik ke Jalur Hutan Jawa!' },
      ],
      posTips: [
        'Tips Prau: Semakin jarang salah, makin besar bonus Combo XP yang kamu kantongi!',
        'Ingat prinsip efisiensi: jangan buru-buru, pahami inti kasus tiap soal.',
        'Puncak Prau tinggal selangkah lagi—bawa pulang Termos Pendaki!',
      ],
    },
    papandayan: {
      fact: 'Gunung Papandayan (2.665 mdpl) terkenal dengan Kawah Belerang, Hutan Mati, dan padang bunga edelweiss Tegal Alun.',
      econLink: 'Belerang dari kawah vulkanik merupakan sumber daya alam mentah yang membutuhkan proses produksi agar bernilai guna tinggi.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Mantap! Kamu berhasil melewati Hutan Mati Papandayan! Sama kayak belerang yang diolah jadi bahan industri, konsep dasarmu makin bernilai guna tinggi!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Jaket Fleece Krem terbuka! Lanjut ke Gunung Gede!' },
      ],
      posTips: [
        'Tips Papandayan: Cek kembali konsep utilitas & nilai guna saat ketemu soal konsumsi.',
        'Jaga 4 tabung Oksigenmu—eliminasi 2 opsi pengecoh paling tidak masuk akal dulu!',
        'Puncak Papandayan menanti—ayo raih stempel ke-5!',
      ],
    },
    gede: {
      fact: 'Gunung Gede (2.958 mdpl) memiliki Alun-alun Suryakencana seluas 50 hektare yang menjadi ekosistem konservasi edelweiss Jawa.',
      econLink: 'Menjaga kelestarian taman nasional mencerminkan prinsip Pembangunan Berkelanjutan (sustainable development) dalam Ekonomi.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Keren habis! Alun-alun Suryakencana Gunung Gede terbentang luas—inget ya, pertumbuhan ekonomi yang sehat selalu menjaga keberlanjutan alam!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Trekking Poles sudah masuk koleksi Avatar!' },
      ],
      posTips: [
        'Tips Gede: Pada soal hitungan dinamis, tulis angka-angka kunci di kertas coretan biar makin akurat!',
        'Fokus pada kata "KECUALI" atau "BUKAN" agar tidak terjebak pengecoh.',
        'Pos Puncak Gunung Gede—tunjukkan ketajaman hitungmu!',
      ],
    },
    merbabu: {
      fact: 'Gunung Merbabu (3.145 mdpl) tersohor dengan 7 puncak sabana yang saling bersambung menuju Kenteng Songo.',
      econLink: 'Seperti tujuh bukit sabana Merbabu yang naik-turun, siklus ekonomi (business cycle) juga mengenal fase ekspansi, puncak, dan koreksi!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'BOOM! Sabana Merbabu dan Kenteng Songo tuntas! Naik-turunnya bukit sabana itu mirip siklus ekonomi—yang penting tren jangka panjangmu terus menanjak!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Level 3 selesai! Waktunya masuk Atap Nusantara!' },
      ],
      posTips: [
        'Tips Merbabu: Jalur sabana panjang—jaga ritme & konsistensi Combo!',
        'Kalau ada soal yang keliru, nanti kita bisa bedah bareng EkoTutor AI di akhir Pos!',
        'Puncak Kenteng Songo sudah kelihatan—gas tuntas!',
      ],
    },
    slamet: {
      fact: 'Gunung Slamet (3.428 mdpl) adalah gunung tunggal tertinggi di Jawa Tengah dengan puncak kawah terbuka yang dramatis.',
      econLink: 'Posisi strategis Jawa Tengah sebagai jalur logistik utama mencerminkan pentingnya biaya distribusi terhadap harga keseimbangan pasar.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Atap Jawa Tengah resmi di bawah kakimu! Jalur 4 Pos Slamet berhasil kamu libas dengan mantap—Jaket Gunung Emerald kini milikmu!' },
        { speaker: 'user', pose: 'pose_celebrate', text: '4 Pos terasa makin menantang sekaligus makin seru!' },
      ],
      posTips: [
        'Mulai Level 4, tiap gunung punya 4 Pos & 6 soal—kelola Oksigen dengan bijak!',
        'Tips Slamet: Bandingkan dua variabel soal sebelum menentukan arah pergeseran kurva.',
        'Setengah jalan! Pertahankan Combo biar bonus XP-mu maksimal.',
        'Puncak Slamet 3.428 mdpl! Satu dorongan lagi!',
      ],
    },
    semeru: {
      fact: 'Gunung Semeru (3.676 mdpl) adalah puncak tertinggi Pulau Jawa (Mahameru) yang terkenal dengan Danau Ranu Kumbolo dan Tanjakan Cinta.',
      econLink: 'Tanjakan pasir Mahameru yang bikin langkah merosot kalau berhenti mirip inflasi yang menggerus daya beli jika pendapatan stagnan!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'MAHAMERU TERTAKLUKKAN! Sama seperti mendaki pasir Semeru, belajar konsisten bikin kamu terus melaju melampaui laju "inflasi lupa"!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Tas Carrier Gunung terbuka! Tinggal Rinjani di Atap Nusantara!' },
      ],
      posTips: [
        'Selamat datang di Ranu Kumbolo! Awali Pos 1 dengan penuh ketenangan.',
        'Tips Semeru: Di soal makro/mikro/akuntansi, selalu cek apakah angka sudah neto atau masih bruto.',
        'Melewati Kalimati—fokus penuh menghadapi soal C3 menengah!',
        'Puncak Mahameru 3.676 mdpl! Tancapkan bendera di Atap Jawa!',
      ],
    },
    rinjani: {
      fact: 'Gunung Rinjani (3.726 mdpl) di Lombok memiliki kaldera raksasa dengan Danau Segara Anak yang menjadi pusat geowisata UNESCO.',
      econLink: 'Status UNESCO Global Geopark meningkatkan nilai ekspor jasa pariwisata (devisa) sekaligus mendorong ekonomi daerah Lombok.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Luar biasa! Puncak Rinjani & panorama Segara Anak tuntas! Kamu resmi menaklukkan seluruh Atap Nusantara—pintu ekspedisi Asia & dunia kini terbuka!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Batik Hoodie Zamrud resmi didapat! Siap terbang ke Gunung Fuji!' },
      ],
      posTips: [
        'Tips Rinjani: Punggungan Letter E butuh kesabaran—baca setiap kalimat kasus secara utuh!',
        'Cek kembali tanda kredit/debit atau arah kebijakan kontraktif vs ekspansif.',
        'Pemandangan Segara Anak di bawah—satu langkah sebelum puncak!',
        'Puncak Rinjani 3.726 mdpl! Tuntaskan Atap Nusantara dengan gemilang!',
      ],
    },
    fuji: {
      fact: 'Gunung Fuji (3.776 mdpl) adalah gunung berapi simetris paling ikonik di Jepang yang menginspirasi seni, budaya, dan pariwisata bernilai miliaran dolar.',
      econLink: 'Jepang memadukan keterbatasan sumber daya alam dengan inovasi teknologi dan SDM unggul untuk menjadi raksasa ekonomi dunia.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Selamat datang di puncak Gunung Fuji! Ketajaman logikamu berkembang pesat—sama seperti ekonomi Jepang yang unggul lewat ketelitian dan disiplin!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Keren banget! Stempel internasional pertama di Paspor Puncak!' },
      ],
      posTips: [
        'Memasuki Level 5: Oksigen kini 3 tabung per Pos. Analisis tiap opsi dengan cermat!',
        'Tips Fuji: Mulai muncul soal arsip TKA & Seleksi Mandiri PTN, perhatikan baris sumber soalnya!',
        'Ketelitian ala Jepang: periksa ulang operasi pembagian & persentase sebelum klik.',
        'Puncak Fuji 3.776 mdpl! Tunjukkan standar analisis Asia!',
      ],
    },
    kerinci: {
      fact: 'Gunung Kerinci (3.805 mdpl) adalah gunung berapi tertinggi di Indonesia sekaligus habitat penting Harimau Sumatra di Taman Nasional Kerinci Seblat.',
      econLink: 'Kopi Arabika Kerinci yang diekspor hingga Eropa adalah contoh komoditas unggulan Indonesia di neraca perdagangan internasional.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Hebat! Atap Sumatra dan gunung berapi tertinggi Nusantara berhasil kamu kuasai. Penalaranmu makin solid menghadapi soal-soal perbandingan kebijakan!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Hoodie Elang Jawa terbuka! Lanjut ke Kinabalu!' },
      ],
      posTips: [
        'Tips Kerinci: Bedakan sebab dan akibat dalam studi kasus kebijakan ekonomi.',
        'Ingat: 3 tabung Oksigen cukup kalau kita tidak terburu-buru.',
        'Menembus batas vegetasi Kerinci—tinggal satu Pos menuju puncak!',
        'Puncak Indrapura 3.805 mdpl! Bawa pulang Hoodie Elang Jawa!',
      ],
    },
    kinabalu: {
      fact: 'Gunung Kinabalu (4.095 mdpl) di Sabah, Kalimantan, memiliki puncak granit Low’s Peak yang menjulang di atas lautan awan Asia Tenggara.',
      econLink: 'Kolaborasi pariwisata lintas batas negara ASEAN menjadi bagian nyata integrasi ekonomi kawasan regional.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Menembus batas 4.000 mdpl di puncak granit Kinabalu! Kemampuan analisismu sudah siap menghadapi dinginnya tebing es Eropa di Level 6!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Bayi Elang Jawa ikut menemani ekspedisi berikutnya!' },
      ],
      posTips: [
        'Menembus 4.000 mdpl! Pastikan setiap langkah perhitungan akuntansi/kurva sudah tepat.',
        'Tips Kinabalu: Perhatikan hubungan terbalik (negatif) vs searah (positif) antarvariabel.',
        'Granit Low’s Peak makin dekat—jaga Combo XP!',
        'Puncak Kinabalu 4.095 mdpl! Selesaikan Ikon Asia dengan bangga!',
      ],
    },
    matterhorn: {
      fact: 'Matterhorn (4.478 mdpl) di perbatasan Swiss–Italia terkenal dengan empat sisi piramida batu tajam yang menjadi ikon Pegunungan Alpen.',
      econLink: 'Swiss dikenal sebagai pusat stabilitas sistem keuangan global dan industri presisi tinggi berkat tata kelola moneter yang kredibel.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Spektakuler! Piramida batu Matterhorn tuntas kamu taklukkan! Ketelitian analisis C4-mu setajam puncak Alpen!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Goggles Pendaki terbuka—siap menembus badai salju Mont Blanc!' },
      ],
      posTips: [
        'Level 6 penuh soal analisis C4 (SIMAK UI / UTUL UGM)—baca premis dengan tenang!',
        'Tips Matterhorn: Cek apakah kebijakan menekan atau mendorong kurva AD / AS.',
        'Tebing curam Alpen: gunakan metode eliminasi opsi bila ragu.',
        'Puncak Matterhorn 4.478 mdpl! Tunjukkan presisimu!',
      ],
    },
    mont_blanc: {
      fact: 'Mont Blanc (4.808 mdpl) adalah puncak tertinggi di Pegunungan Alpen Barat yang diapit Prancis dan Italia, lengkap dengan terowongan logistik strategis Eropa.',
      econLink: 'Integrasi infrastruktur lintas negara Uni Eropa menekan biaya transaksi & mempercepat perdagangan pasar tunggal.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Brilian! Gletser putih Mont Blanc berhasil kamu lewati. Kemampuanmu membedah soal berlapis makin terlihat matang!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Earmuff Salju didapat! Berikutnya pulang ke Papua: Puncak Jaya!' },
      ],
      posTips: [
        'Tips Mont Blanc: Pada soal kurs atau inflasi, perhatikan sudut pandang bank vs nasabah.',
        'Jaga ritme pernapasan—3 tabung Oksigen siap mengawalmu ke puncak.',
        'Mendekati punggungan salju 4.800 m—pertahankan ketenangan!',
        'Puncak Mont Blanc 4.808 mdpl! Raih bintang tertinggimu!',
      ],
    },
    carstensz: {
      fact: 'Puncak Jaya / Carstensz Pyramid (4.884 mdpl) di Papua adalah salah satu Seven Summits dunia dengan gletser salju abadi langka di garis khatulistiwa.',
      econLink: 'Tantangan logistik pegunungan ekstrem Papua menegaskan peran strategis infrastruktur konektivitas dalam pemerataan ekonomi nasional.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'BANGGA! Puncak tertinggi Indonesia & Oseania—Carstensz Pyramid—resmi kamu taklukkan! Level 7 Seven Summits Dunia kini terbuka lebar!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Helm Pendaki terbuka! Mari keliling benua di Seven Summits!' },
      ],
      posTips: [
        'Tebing vertikal Carstensz butuh fokus ekstra—cek ulang setiap angka di soal!',
        'Tips Carstensz: Bedakan dampak jangka pendek dan jangka panjang dalam analisis ekonomi.',
        'Satu Pos lagi sebelum menyentuh atap Oseania!',
        'Puncak Jaya 4.884 mdpl! Buktikan ketangguhan analisismu!',
      ],
    },
    elbrus: {
      fact: 'Mount Elbrus (5.642 mdpl) di Pegunungan Kaukasus, Rusia, memiliki kubah kembar vulkanik berlapis es dan merupakan puncak tertinggi Benua Eropa.',
      econLink: 'Wilayah Kaukasus adalah koridor energi strategis—perubahan pasokan energi dunia langsung menggeser kurva penawaran agregat global.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Atap Benua Eropa resmi ditaklukkan! Logikamu melewati badai soal analisis mendalam dengan sangat rapi. Parka Salju Teal siap dipakai!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Menembus 5.600 mdpl! Lanjut ke Afrika: Kilimanjaro!' },
      ],
      posTips: [
        'Level 7: soal analisis berlapis TKA & SIMAK mulai hadir, jangan tergesa-gesa!',
        'Tips Elbrus: Ingat hubungan multiplier, pajak, dan dampaknya pada pendapatan keseimbangan.',
        'Kubah es barat semakin dekat—pertahankan Combo!',
        'Puncak Elbrus 5.642 mdpl! Tancapkan bendera Eropa!',
      ],
    },
    kilimanjaro: {
      fact: 'Mount Kilimanjaro (5.895 mdpl) di Tanzania adalah gunung berdiri bebas (free-standing mountain) tertinggi di dunia yang menjulang langsung dari sabana Afrika.',
      econLink: 'Pendakian Kilimanjaro menyumbang lapangan kerja ribuan pemandu & porter lokal—bukti nyata efek pengganda (multiplier effect) sektor pariwisata.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Uhuru Peak, Atap Afrika! Kamu melesat melewati lima zona iklim Kilimanjaro dan tetap tajam menyelesaikan seluruh studi kasus ekonomi!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Latar Kemah Senja terbuka! Tinggal Denali sebelum masuk Fase Boss!' },
      ],
      posTips: [
        'Tips Kilimanjaro: "Pole-pole" (pelan tapi pasti)—baca grafik & tabel data dengan sabar!',
        'Cek kembali perbedaan akun riil vs nominal atau transaksi berjalan vs modal.',
        'Mendekati Stella Point—satu Pos sebelum puncak!',
        'Uhuru Peak 5.895 mdpl! Taklukkan Atap Afrika!',
      ],
    },
    denali: {
      fact: 'Denali (6.190 mdpl) di Alaska memiliki kenaikan vertikal dari kaki ke puncak paling ekstrem di daratan Bumi dan sering bermandikan cahaya Aurora Borealis.',
      econLink: 'Alaska mengelola dana abadi sumber daya alam (Alaska Permanent Fund) sebagai model tabungan publik jangka panjang.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'Menembus 6.190 mdpl di bawah cahaya Aurora! Kamu telah menuntaskan seluruh zona Seven Summits—bersiaplah menghadapi Fase Boss Level 8!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Latar Aurora Borealis indah banget! Siap menghadapi Raksasa Andes & Himalaya!' },
      ],
      posTips: [
        'Suhu ekstrem Alaska: tetap fokus agar 3 tabung Oksigen utuh sampai puncak!',
        'Tips Denali: Periksa dampak setiap transaksi pada aset, liabilitas, dan ekuitas.',
        'Cahaya Aurora mulai tampak—satu langkah menuju puncak!',
        'Puncak Denali 6.190 mdpl! Buka gerbang Level 8!',
      ],
    },
    ojos_del_salado: {
      fact: 'Ojos del Salado (6.893 mdpl) di Gurun Atacama (Cile–Argentina) adalah gunung berapi aktif tertinggi di planet Bumi dengan udara amat tipis.',
      econLink: 'Gurun Atacama menyimpan cadangan litium raksasa dunia—memengaruhi rantai pasok baterai global dan harga komoditas internasional.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'BOSS PERTAMA FASE EKSTREM TUMBANG! Kamu bertahan dengan 2 tabung Oksigen di 6.893 mdpl dan menghancurkan soal HOTS tingkat tinggi!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Tegang banget tapi nagih! Helm Ekspedisi resmi terbuka!' },
      ],
      posTips: [
        'PERINGATAN BOSS ZONE: Hanya 2 tabung Oksigen & 7 soal HOTS per Pos!',
        'Tips Ojos: Baca setiap premis soal TKA/OSN dua kali sebelum mengunci jawaban.',
        'Jangan biarkan Oksigen habis—akurasi lebih berharga dari kecepatan!',
        'Puncak 6.893 mdpl! Tumbangkan gunung berapi tertinggi di Bumi!',
      ],
    },
    aconcagua: {
      fact: 'Aconcagua (6.961 mdpl) di Argentina dijuluki "Stone Sentinel" (Penjaga Batu) dan merupakan puncak tertinggi di luar Benua Asia.',
      econLink: 'Sejarah fluktuasi inflasi dan nilai tukar Amerika Latin menjadi studi kasus klasik makroekonomi modern di universitas dunia.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'PENJAGA BATU ANDES TUMBANG! Hampir 7.000 meter dan mental analitismu tak tergoyahkan. Parka Salju Merah layak kamu kenakan!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Berikutnya menembus gerbang 8.000 meter: Annapurna I!' },
      ],
      posTips: [
        'Tips Aconcagua: Pisahkan fakta kuantitatif dan asumsi ceteris paribus pada soal HOTS!',
        'Jaga 2 tabung Oksigen—satu jawaban teliti menyelamatkan seluruh pendakian!',
        'Hampir 7.000 meter—konsentrasi penuh!',
        'Puncak Aconcagua 6.961 mdpl! Taklukkan Atap Amerika!',
      ],
    },
    annapurna: {
      fact: 'Annapurna I (8.091 mdpl) di Nepal adalah puncak 8.000 meter pertama dalam sejarah yang berhasil didaki manusia pada tahun 1950.',
      econLink: 'Sejarah ekspedisi Himalaya menunjukkan manajemen risiko & alokasi sumber daya terbatas sangat menentukan keberhasilan misi besar.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'MENEMBUS 8.000 METER! Annapurna I resmi tunduk pada ketajaman HOTS-mu! Bersiaplah—Zona Kematian 5 Pos di Level 9 menanti di depan!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Bendera Puncak terbuka! Aku siap memasuki Zona Kematian!' },
      ],
      posTips: [
        'Gerbang 8.000 meter! Soal OSN & UTUL UGM menuntut penalaran mendalam.',
        'Tips Annapurna: Periksa dampak pada surplus konsumen, produsen, & deadweight loss.',
        'Udara makin tipis—fokus 100% di setiap pilihan A–E!',
        'Puncak Annapurna I 8.091 mdpl! Ukir sejarah 8.000 m pertamamu!',
      ],
    },
    makalu: {
      fact: 'Makalu (8.485 mdpl) adalah gunung tertinggi kelima di dunia berbentuk piramida empat sisi raksasa yang terpisah di timur Everest.',
      econLink: 'Di puncak-puncak teori ekonomi lanjutan, analisis keseimbangan umum menuntut kita melihat seluruh sisi secara simultan.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'LUAR BIASA! 5 Pos Zona Kematian Makalu luluh lantak oleh strategimu! Hanya segelintir pendaki yang sanggup menembus 8.485 mdpl!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Latar Puncak Salju Fajar terbuka! Lanjut ke Lhotse!' },
      ],
      posTips: [
        'Zona Kematian Level 9: 5 Pos berantai, 2 tabung Oksigen, 7 soal HOTS!',
        'Tips Makalu: Cek ulang rumus rasio likuiditas, elastisitas, atau biaya marjinal.',
        'Pos 3 dari 5—separuh jalan menaklukkan piramida Himalaya!',
        'Satu langkah lagi sebelum puncak—tetap dingin dan presisi!',
        'Puncak Makalu 8.485 mdpl! Selesaikan Boss Pertama Death Zone!',
      ],
    },
    lhotse: {
      fact: 'Lhotse (8.516 mdpl) adalah gunung tertinggi keempat di dunia yang berbagi dinding es curam South Col langsung dengan Mount Everest.',
      econLink: 'Sama seperti Lhotse dan Everest yang berbagi jalur South Col, kebijakan moneter dan fiskal saling berinteraksi menentukan keseimbangan makro.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'DINDING ES LHOTSE TERTAKLUKKAN! Bingkai Liga Zamrud kini melingkari avatarmu. Di sebelahmu, puncak Everest sudah tampak di balik awan!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Tinggal K2 sebelum duel terakhir di Mount Everest!' },
      ],
      posTips: [
        'Jalur South Col: setiap jawaban benar beruntun mempercepat langkahmu!',
        'Tips Lhotse: Hati-hati jebakan pada soal dampak kelalaian jurnal penyesuaian & inflasi.',
        'Pos 3—pertahankan ketenangan di atas 8.000 meter!',
        'Tinggal 1 Pos sebelum Puncak Lhotse—jangan kehilangan fokus!',
        'Puncak Lhotse 8.516 mdpl! Rebut Bingkai Liga Zamrud!',
      ],
    },
    k2: {
      fact: 'K2 (8.611 mdpl) di Karakoram adalah gunung tertinggi kedua di dunia dan dijuluki "Savage Mountain" karena tingkat kesulitannya yang legendaris.',
      econLink: 'Menghadapi ketidakpastian ekstrem (risk & uncertainty) dengan analisis rasional adalah keterampilan inti seorang ekonom ulung.',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'MUSTAHIL TAPI NYATA! SAVAGE MOUNTAIN K2 RESMI TAKLUK! Ksatria Mahkota Zamrud adalah milikmu—gerbang FINAL BOSS MOUNT EVEREST KINI TERBUKA!' },
        { speaker: 'user', pose: 'pose_celebrate', text: '8.611 mdpl tuntas! Saatnya menuju Atap Dunia: MOUNT EVEREST!' },
      ],
      posTips: [
        'SAVAGE MOUNTAIN K2: Ujian analisis HOTS paling tajam sebelum Everest!',
        'Tips K2: Uji setiap opsi dengan logika ekonomi terbalik (counter-example).',
        'Pos 3/5—kamu lebih tangguh dari badai Karakoram!',
        'Melewati Bottleneck—tinggal satu Pos menuju puncak K2!',
        'PUNCAK K2 (8.611 mdpl)! Buktikan kamu layak menghadapi Everest!',
      ],
    },
    everest: {
      fact: 'Mount Everest / Sagarmatha / Chomolungma (8.848 mdpl) adalah puncak tertinggi di permukaan planet Bumi—puncak pencapaian tertinggi pendakian dunia.',
      econLink: 'Menguasai seluruh fondasi Mikro, Makro, dan Akuntansi dari 148 mdpl hingga 8.848 mdpl adalah investasi modal manusia (human capital) terbaikmu!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'SEJARAH TERUKIR!! KAMU BERDIRI DI ATAP DUNIA — MOUNT EVEREST 8.848 MDPL!! Bingkai Liga Emas resmi jadi milikmu!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Akhirnya sampai 8.848 mdpl! Tunggu... sinyal apa itu di radar?!' },
        { speaker: 'raka', pose: 'pose_wave', text: 'KOORDINAT RAHASIA TERBUKA! Roket EkoPuncak siap meluncur menuju OLYMPUS MONS DI PLANET MARS (21.900 m)!' },
      ],
      posTips: [
        'Khumbu Icefall (Pos 1/6) — Awali duel Final Boss Bumi dengan kepala dingin!',
        'Camp II Western Cwm — Fokus penuh membedah soal C5–C6 Master!',
        'Lhotse Face (Pos 3/6) — Setengah perjalanan menuju Atap Dunia!',
        'South Col Death Zone — Jaga 2 tabung Oksigenmu dengan presisi!',
        'Hillary Step (Pos 5/6) — Satu rintangan terakhir sebelum puncak Bumi!',
        'PUNCAK MOUNT EVEREST (8.848 mdpl)!! Tuntaskan dan buka rahasia Mars!',
      ],
    },
    olympus_mons: {
      fact: 'Olympus Mons (21.900 m) di Planet Mars adalah gunung berapi perisai tertinggi di seluruh Tata Surya—hampir 2,5 kali lebih tinggi dari Mount Everest!',
      econLink: 'Ekonomi antariksa & inovasi batas kemungkinan produksi (PPF) membuktikan pengetahuan manusia mampu mendorong batas hingga luar angkasa!',
      summitLines: [
        { speaker: 'raka', pose: 'pose_celebrate', text: 'LEGENDA TATA SURYA!! Bendera EkoPuncak berkibar di Olympus Mons, 21.900 meter di atas permukaan Mars!' },
        { speaker: 'user', pose: 'pose_celebrate', text: 'Kostum Astronot Puncak resmi terbuka! Ayo lanjut ke gelombang Endless HOTS berikutnya!' },
      ],
      posTips: [
        'Misi Mars Gelombang Endless: HOTS TKA & OSN tanpa batas menanti!',
        'Gravitasi Mars rendah, tapi soal C5–C6 tetap tajam—tetap teliti!',
        'Periksa setiap detail angka, asumsi makro, dan logika akuntansi!',
        'Setengah kawah raksasa Mars sudah terlewati—pertahankan Combo!',
        'Mendekati bibir kaldera 21.900 m—jaga Oksigenmu!',
        'Hampir menyentuh langit berbintang Mars!',
        'PUNCAK OLYMPUS MONS (21.900 m)!! Rebut gelar Legenda Ekonomi Antariksa!',
      ],
    },
  });

  function getLevelIntroStory(level) {
    return LEVEL_INTRO_STORIES[Number(level)] || LEVEL_INTRO_STORIES[1];
  }

  function getMountainStory(mountainId) {
    return MOUNTAIN_STORIES[mountainId] || MOUNTAIN_STORIES.wycheproof;
  }

  function getPosBubbleTip(mountainId, posIndex = 1) {
    const st = getMountainStory(mountainId);
    const tips = Array.isArray(st.posTips) && st.posTips.length ? st.posTips : ['Tetap fokus, baca soal dengan teliti, dan raih Combo XP!'];
    const i = Math.max(0, (Number(posIndex) || 1) - 1) % tips.length;
    return tips[i];
  }

  function buildWrongQuestionsTutorPrompt({ mountainName = 'Naik Gunung', posLabel = 'Pos 1', grade = 11, wrongItems = [] }) {
    const LETTERS = ['A', 'B', 'C', 'D', 'E'];
    const list = Array.isArray(wrongItems) ? wrongItems.slice(0, 5) : [];
    const lines = [
      `Halo EkoTutor AI! Aku baru saja menyelesaikan ${posLabel} di ${mountainName} (Ekonomi Kelas ${grade}) dan ingin membedah ${list.length} soal yang masih salah.`,
      'Tolong jelaskan langkah penyelesaian, konsep/rumus kunci, dan kenapa opsi pilihanku kurang tepat secara sabar dan bertahap ya:',
      '',
    ];
    list.forEach((item, idx) => {
      const q = item && item.question ? item.question : item;
      if (!q) return;
      const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []);
      const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
      const isMulti =
        !isMatrix &&
        (q.questionType === 'multi_select' ||
          q.question_type === 'multi_select' ||
          Array.isArray(q.correctIndices) ||
          Array.isArray(q.correctAnswers));
      const srcLine =
        q.source_type === 'official_archive' && q.source_label
          ? ` (Sumber: ${q.source_label})`
          : q.source_type === 'parametric_dynamic'
          ? ` (Latihan Hitungan Dinamis Lv.${q.difficulty_level || 1})`
          : '';
      lines.push(`**Soal ${idx + 1}${srcLine}:**`);
      lines.push(String(q.prompt || q.question_text || q.stem || q.q || '').trim());
      if (isMatrix) {
        const stmts = Array.isArray(q.statements) ? q.statements : [];
        const keyStr = stmts.map((s, si) => `(${si + 1}) ${(typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue)) ? 'Benar' : 'Salah'}`).join(', ');
        lines.push(`- Format: Tabel Benar/Salah${item.matrixEval ? ` (Tepat ${item.matrixEval.correctCount}/${item.matrixEval.totalCount})` : ''}`);
        if (keyStr) lines.push(`- Kunci Jawaban: ${keyStr}`);
      } else if (isMulti) {
        const pickedList = Array.isArray(item.pickedIndices) ? item.pickedIndices : [];
        const expectedList = Array.isArray(q.correctIndices)
          ? q.correctIndices
          : Array.isArray(q.correctAnswers)
            ? q.correctAnswers
            : [];
        const pickedText = pickedList.length ? pickedList.map((i) => `${LETTERS[i] || '?'}. ${opts[i] || '-'}`).join(' | ') : '-';
        const keyText = expectedList.length ? expectedList.map((i) => `${LETTERS[i] || '?'}. ${opts[i] || '-'}`).join(' | ') : '-';
        lines.push(`- Pilihanku (PGK): ${pickedText}`);
        lines.push(`- Jawaban Benar (PGK): ${keyText}`);
      } else {
        const ci = q.answerIndex !== undefined ? Number(q.answerIndex) : (q.correct_index !== undefined ? Number(q.correct_index) : Number(q.a));
        const pi = Number(item.pickedIndex);
        lines.push(`- Pilihanku: ${LETTERS[pi] || '?'}. ${opts[pi] || '-'}`);
        lines.push(`- Jawaban Benar: ${LETTERS[ci] || '?'}. ${opts[ci] || '-'}`);
      }
      lines.push('');
    });
    return lines.join('\n').trim();
  }

  window.EK.expeditionStories = Object.freeze({
    RAKA_MASCOT,
    LEVEL_INTRO_STORIES,
    MOUNTAIN_STORIES,
    toneForLevel,
    maxOxygenForLevel,
    bgmZoneForLevel,
    getLevelIntroStory,
    getMountainStory,
    getPosBubbleTip,
    buildWrongQuestionsTutorPrompt,
  });
})();
