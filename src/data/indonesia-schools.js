// Database & Mesin Pencarian SMA / MA Seluruh Indonesia
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;

  // 1. 38 PROVINSI · KOTA (K) & KABUPATEN (B)
  const REGIONS = [
    ['Aceh',
      'Banda Aceh,Langsa,Lhokseumawe,Sabang,Subulussalam',
      'Aceh Barat,Aceh Barat Daya,Aceh Besar,Aceh Jaya,Aceh Selatan,Aceh Singkil,Aceh Tamiang,Aceh Tengah,Aceh Tenggara,Aceh Timur,Aceh Utara,Bener Meriah,Bireuen,Gayo Lues,Nagan Raya,Pidie,Pidie Jaya,Simeulue'],
    ['Sumatera Utara',
      'Medan,Binjai,Gunungsitoli,Padangsidimpuan,Pematangsiantar,Sibolga,Tanjungbalai,Tebing Tinggi',
      'Asahan,Batu Bara,Dairi,Deli Serdang,Humbang Hasundutan,Karo,Labuhanbatu,Labuhanbatu Selatan,Labuhanbatu Utara,Langkat,Mandailing Natal,Nias,Nias Barat,Nias Selatan,Nias Utara,Padang Lawas,Padang Lawas Utara,Pakpak Bharat,Samosir,Serdang Bedagai,Simalungun,Tapanuli Selatan,Tapanuli Tengah,Tapanuli Utara,Toba'],
    ['Sumatera Barat',
      'Padang,Bukittinggi,Padang Panjang,Pariaman,Payakumbuh,Sawahlunto,Solok',
      'Agam,Dharmasraya,Kepulauan Mentawai,Lima Puluh Kota,Padang Pariaman,Pasaman,Pasaman Barat,Pesisir Selatan,Sijunjung,Solok,Solok Selatan,Tanah Datar'],
    ['Riau',
      'Pekanbaru,Dumai',
      'Bengkalis,Indragiri Hilir,Indragiri Hulu,Kampar,Kepulauan Meranti,Kuantan Singingi,Pelalawan,Rokan Hilir,Rokan Hulu,Siak'],
    ['Kepulauan Riau',
      'Batam,Tanjungpinang',
      'Bintan,Karimun,Kepulauan Anambas,Lingga,Natuna'],
    ['Jambi',
      'Jambi,Sungai Penuh',
      'Batanghari,Bungo,Kerinci,Merangin,Muaro Jambi,Sarolangun,Tanjung Jabung Barat,Tanjung Jabung Timur,Tebo'],
    ['Sumatera Selatan',
      'Palembang,Lubuklinggau,Pagar Alam,Prabumulih',
      'Banyuasin,Empat Lawang,Lahat,Muara Enim,Musi Banyuasin,Musi Rawas,Musi Rawas Utara,Ogan Ilir,Ogan Komering Ilir,Ogan Komering Ulu,OKU Selatan,OKU Timur,Penukal Abab Lematang Ilir'],
    ['Kepulauan Bangka Belitung',
      'Pangkalpinang',
      'Bangka,Bangka Barat,Bangka Selatan,Bangka Tengah,Belitung,Belitung Timur'],
    ['Bengkulu',
      'Bengkulu',
      'Bengkulu Selatan,Bengkulu Tengah,Bengkulu Utara,Kaur,Kepahiang,Lebong,Mukomuko,Rejang Lebong,Seluma'],
    ['Lampung',
      'Bandar Lampung,Metro',
      'Lampung Barat,Lampung Selatan,Lampung Tengah,Lampung Timur,Lampung Utara,Mesuji,Pesawaran,Pesisir Barat,Pringsewu,Tanggamus,Tulang Bawang,Tulang Bawang Barat,Way Kanan'],
    ['DKI Jakarta',
      'Jakarta',
      'Kepulauan Seribu'],
    ['Jawa Barat',
      'Bandung,Banjar,Bekasi,Bogor,Cimahi,Cirebon,Depok,Sukabumi,Tasikmalaya',
      'Bandung,Bandung Barat,Bekasi,Bogor,Ciamis,Cianjur,Cirebon,Garut,Indramayu,Karawang,Kuningan,Majalengka,Pangandaran,Purwakarta,Subang,Sukabumi,Sumedang,Tasikmalaya'],
    ['Banten',
      'Cilegon,Serang,Tangerang,Tangerang Selatan',
      'Lebak,Pandeglang,Serang,Tangerang'],
    ['Jawa Tengah',
      'Semarang,Magelang,Pekalongan,Salatiga,Surakarta,Tegal',
      'Banjarnegara,Banyumas,Batang,Blora,Boyolali,Brebes,Cilacap,Demak,Grobogan,Jepara,Karanganyar,Kebumen,Kendal,Klaten,Kudus,Magelang,Pati,Pekalongan,Pemalang,Purbalingga,Purworejo,Rembang,Semarang,Sragen,Sukoharjo,Tegal,Temanggung,Wonogiri,Wonosobo'],
    ['DI Yogyakarta',
      'Yogyakarta',
      'Bantul,Gunungkidul,Kulon Progo,Sleman'],
    ['Jawa Timur',
      'Surabaya,Batu,Blitar,Kediri,Madiun,Malang,Mojokerto,Pasuruan,Probolinggo',
      'Bangkalan,Banyuwangi,Blitar,Bojonegoro,Bondowoso,Gresik,Jember,Jombang,Kediri,Lamongan,Lumajang,Madiun,Magetan,Malang,Mojokerto,Nganjuk,Ngawi,Pacitan,Pamekasan,Pasuruan,Ponorogo,Probolinggo,Sampang,Sidoarjo,Situbondo,Sumenep,Trenggalek,Tuban,Tulungagung'],
    ['Bali',
      'Denpasar',
      'Badung,Bangli,Buleleng,Gianyar,Jembrana,Karangasem,Klungkung,Tabanan'],
    ['Nusa Tenggara Barat',
      'Mataram,Bima',
      'Bima,Dompu,Lombok Barat,Lombok Tengah,Lombok Timur,Lombok Utara,Sumbawa,Sumbawa Barat'],
    ['Nusa Tenggara Timur',
      'Kupang',
      'Alor,Belu,Ende,Flores Timur,Kupang,Lembata,Malaka,Manggarai,Manggarai Barat,Manggarai Timur,Nagekeo,Ngada,Rote Ndao,Sabu Raijua,Sikka,Sumba Barat,Sumba Barat Daya,Sumba Tengah,Sumba Timur,Timor Tengah Selatan,Timor Tengah Utara'],
    ['Kalimantan Barat',
      'Pontianak,Singkawang',
      'Bengkayang,Kapuas Hulu,Kayong Utara,Ketapang,Kubu Raya,Landak,Melawi,Mempawah,Sambas,Sanggau,Sekadau,Sintang'],
    ['Kalimantan Tengah',
      'Palangka Raya',
      'Barito Selatan,Barito Timur,Barito Utara,Gunung Mas,Kapuas,Katingan,Kotawaringin Barat,Kotawaringin Timur,Lamandau,Murung Raya,Pulang Pisau,Seruyan,Sukamara'],
    ['Kalimantan Selatan',
      'Banjarmasin,Banjarbaru',
      'Balangan,Banjar,Barito Kuala,Hulu Sungai Selatan,Hulu Sungai Tengah,Hulu Sungai Utara,Kotabaru,Tabalong,Tanah Bumbu,Tanah Laut,Tapin'],
    ['Kalimantan Timur',
      'Samarinda,Balikpapan,Bontang',
      'Berau,Kutai Barat,Kutai Kartanegara,Kutai Timur,Mahakam Ulu,Paser,Penajam Paser Utara'],
    ['Kalimantan Utara',
      'Tarakan',
      'Bulungan,Malinau,Nunukan,Tana Tidung'],
    ['Sulawesi Utara',
      'Manado,Bitung,Kotamobagu,Tomohon',
      'Bolaang Mongondow,Bolaang Mongondow Selatan,Bolaang Mongondow Timur,Bolaang Mongondow Utara,Kepulauan Sangihe,Kepulauan Siau Tagulandang Biaro,Kepulauan Talaud,Minahasa,Minahasa Selatan,Minahasa Tenggara,Minahasa Utara'],
    ['Gorontalo',
      'Gorontalo',
      'Boalemo,Bone Bolango,Gorontalo,Gorontalo Utara,Pohuwato'],
    ['Sulawesi Tengah',
      'Palu',
      'Banggai,Banggai Kepulauan,Banggai Laut,Buol,Donggala,Morowali,Morowali Utara,Parigi Moutong,Poso,Sigi,Tojo Una-Una,Tolitoli'],
    ['Sulawesi Barat',
      '',
      'Majene,Mamasa,Mamuju,Mamuju Tengah,Pasangkayu,Polewali Mandar'],
    ['Sulawesi Selatan',
      'Makassar,Palopo,Parepare',
      'Bantaeng,Barru,Bone,Bulukumba,Enrekang,Gowa,Jeneponto,Kepulauan Selayar,Luwu,Luwu Timur,Luwu Utara,Maros,Pangkajene dan Kepulauan,Pinrang,Sidenreng Rappang,Sinjai,Soppeng,Takalar,Tana Toraja,Toraja Utara,Wajo'],
    ['Sulawesi Tenggara',
      'Kendari,Baubau',
      'Bombana,Buton,Buton Selatan,Buton Tengah,Buton Utara,Kolaka,Kolaka Timur,Kolaka Utara,Konawe,Konawe Kepulauan,Konawe Selatan,Konawe Utara,Muna,Muna Barat,Wakatobi'],
    ['Maluku',
      'Ambon,Tual',
      'Buru,Buru Selatan,Kepulauan Aru,Kepulauan Tanimbar,Maluku Barat Daya,Maluku Tengah,Maluku Tenggara,Seram Bagian Barat,Seram Bagian Timur'],
    ['Maluku Utara',
      'Ternate,Tidore Kepulauan',
      'Halmahera Barat,Halmahera Selatan,Halmahera Tengah,Halmahera Timur,Halmahera Utara,Kepulauan Sula,Pulau Morotai,Pulau Taliabu'],
    ['Papua',
      'Jayapura',
      'Biak Numfor,Jayapura,Keerom,Kepulauan Yapen,Mamberamo Raya,Sarmi,Supiori,Waropen'],
    ['Papua Barat',
      '',
      'Fakfak,Kaimana,Manokwari,Manokwari Selatan,Pegunungan Arfak,Teluk Bintuni,Teluk Wondama'],
    ['Papua Barat Daya',
      'Sorong',
      'Maybrat,Raja Ampat,Sorong,Sorong Selatan,Tambrauw'],
    ['Papua Tengah',
      '',
      'Deiyai,Dogiyai,Intan Jaya,Mimika,Nabire,Paniai,Puncak,Puncak Jaya'],
    ['Papua Pegunungan',
      '',
      'Jayawijaya,Lanny Jaya,Mamberamo Tengah,Nduga,Pegunungan Bintang,Tolikara,Yahukimo,Yalimo'],
    ['Papua Selatan',
      '',
      'Asmat,Boven Digoel,Mappi,Merauke'],
  ];

  /* Alias populer agar ketikan sehari-hari tetap ketemu */
  const CITY_ALIASES = {
    'kota:Jakarta': 'dki jakarta pusat utara barat selatan timur jkt',
    'kota:Yogyakarta': 'jogja jogjakarta yogya diy',
    'kota:Surakarta': 'solo',
    'kota:Tangerang Selatan': 'tangsel bsd serpong bintaro ciputat pamulang',
    'kota:Bandar Lampung': 'lampung',
    'kota:Pematangsiantar': 'siantar',
    'kota:Padangsidimpuan': 'sidempuan',
    'kota:Pangkalpinang': 'pangkal pinang',
    'kota:Tanjungpinang': 'tanjung pinang',
    'kota:Palangka Raya': 'palangkaraya',
    'kota:Baubau': 'bau bau',
    'kab:Banyumas': 'purwokerto',
    'kab:Sleman': 'jogja yogya',
    'kab:Bantul': 'jogja yogya',
    'kab:Toba': 'balige laguboti toba samosir',
    'kab:Tangerang': 'karawaci tigaraksa gading serpong',
    'kab:Bogor': 'cibinong parung',
    'kab:Mimika': 'timika',
    'kab:Jayawijaya': 'wamena',
  };

  /* Batas generator per kota (default SMAN 1–30 & MAN 1–5) */
  const GEN_MAX = { 'kota:Jakarta': { sman: 117, man: 22 } };
  const DEFAULT_MAX = { sman: 30, man: 5 };

  /* Urutan kota populer (dipakai saat pengguna mengetik nomor tanpa nama kota) */
  const POPULAR_CITIES = [
    'Jakarta', 'Bandung', 'Surabaya', 'Yogyakarta', 'Medan', 'Semarang', 'Makassar', 'Malang', 'Bogor', 'Bekasi',
    'Depok', 'Tangerang', 'Tangerang Selatan', 'Denpasar', 'Palembang', 'Padang', 'Pekanbaru', 'Balikpapan', 'Samarinda',
    'Banjarmasin', 'Manado', 'Jayapura', 'Surakarta', 'Bandar Lampung', 'Pontianak', 'Batam', 'Mataram', 'Kupang',
    'Banda Aceh', 'Jambi', 'Bengkulu', 'Cimahi', 'Cirebon', 'Tasikmalaya', 'Sukabumi', 'Kediri', 'Madiun', 'Magelang',
    'Tegal', 'Pekalongan', 'Salatiga', 'Serang', 'Cilegon', 'Palu', 'Kendari', 'Ambon', 'Ternate', 'Gorontalo',
    'Palangka Raya', 'Tarakan', 'Pangkalpinang', 'Tanjungpinang', 'Sorong', 'Bukittinggi', 'Pematangsiantar', 'Binjai',
    'Bontang', 'Banjarbaru', 'Parepare', 'Palopo', 'Bitung', 'Tomohon', 'Blitar', 'Mojokerto', 'Pasuruan', 'Probolinggo',
  ];

  // 2. Normalisasi & kanonisasi teks
  const normalize = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

  /** Menyamakan variasi penulisan: "SMA Negeri 3" → "sman 3", "SMAN24" → "sman 24" */
  const canonical = (s) => {
    let q = ` ${normalize(s)} `;
    q = q
      .replace(/ (madrasah aliyah negeri) /g, ' man ')
      .replace(/ (madrasah aliyah swasta) /g, ' mas ')
      .replace(/ madrasah aliyah /g, ' ma ')
      .replace(/ (sma|smu) ?negeri /g, ' sman ')
      .replace(/ (sma|smu) n /g, ' sman ')
      .replace(/ smun /g, ' sman ')
      .replace(/ smu /g, ' sma ')
      .replace(/ ma ?negeri /g, ' man ')
      .replace(/ (sma) ?swasta /g, ' smas ')
      .replace(/ ma ?swasta /g, ' mas ')
      .replace(/ (sman|man|smas|mas|smak|sma|ma)(\d+) /g, ' $1 $2 ')
      .replace(/ (kabupaten|kab|kota|kodya) /g, ' ');
    return q.replace(/\s+/g, ' ').trim();
  };

  const tokensOf = (s) => canonical(s).split(' ').filter(Boolean);
  const TYPE_TOKENS = new Set(['sman', 'man', 'sma', 'ma', 'smas', 'mas']);

  // 3. Bangun indeks wilayah
  const cities = [];
  const cityByKey = new Map();          // 'kota:Bandung' → city
  const kotaNames = new Set();

  REGIONS.forEach(([prov, kota]) => {
    kota.split(',').map((x) => x.trim()).filter(Boolean).forEach((n) => kotaNames.add(`${prov}|${n}`));
  });

  REGIONS.forEach(([prov, kota, kab]) => {
    const add = (n, t) => {
      const ref = `${t}:${n}`;
      const clash = t === 'kab' && kotaNames.has(`${prov}|${n}`);
      const display = clash ? `Kab. ${n}` : n;
      const max = GEN_MAX[ref] || DEFAULT_MAX;
      const aliases = CITY_ALIASES[ref] || '';
      const city = {
        ref,
        name: n,
        type: t,
        display,
        province: prov,
        label: n === 'Jakarta' ? 'DKI Jakarta' : `${t === 'kota' ? 'Kota' : 'Kabupaten'} ${n}`,
        key: normalize(n),
        words: normalize(`${n} ${aliases}`).split(' '),
        provWords: normalize(prov).split(' '),
        maxSman: max.sman,
        maxMan: max.man,
        pop: (() => { const i = POPULAR_CITIES.indexOf(n); return t === 'kota' && i >= 0 ? i : 999; })(),
      };
      cities.push(city);
      cityByKey.set(ref, city);
    };
    kota.split(',').map((x) => x.trim()).filter(Boolean).forEach((n) => add(n, 'kota'));
    kab.split(',').map((x) => x.trim()).filter(Boolean).forEach((n) => add(n, 'kab'));
  });

  const citiesByPopularity = cities.slice().sort((a, b) => a.pop - b.pop || (a.type === b.type ? 0 : a.type === 'kota' ? -1 : 1));

  /** Resolusi nama kota ('Bandung' | 'kab:Magelang' | 'kota:Magelang') */
  const resolveCity = (ref) => {
    if (!ref) return null;
    if (cityByKey.has(ref)) return cityByKey.get(ref);
    return cityByKey.get(`kota:${ref}`) || cityByKey.get(`kab:${ref}`) || null;
  };

  // 4. SMA / MA kurasi populer se-Indonesia
  const CURATED_SMAN_RANGES = { Bandung: 27, Surabaya: 22, Yogyakarta: 11, Semarang: 16, Malang: 10, Medan: 21, Denpasar: 8, Surakarta: 8 };

  const CURATED = {
    Jakarta: [
      'SMAN 8 Jakarta', 'SMAN 28 Jakarta', 'SMAN 68 Jakarta', 'SMAN 81 Jakarta', 'SMAN 3 Jakarta', 'SMAN 70 Jakarta',
      'SMAN 78 Jakarta', 'SMAN 61 Jakarta', 'SMAN 1 Jakarta', 'SMAN 4 Jakarta', 'SMAN 6 Jakarta', 'SMAN 12 Jakarta',
      'SMAN 13 Jakarta', 'SMAN 14 Jakarta', 'SMAN 21 Jakarta', 'SMAN 34 Jakarta', 'SMAN 39 Jakarta', 'SMAN 47 Jakarta',
      'SMAN 26 Jakarta', 'SMAN 29 Jakarta', 'SMAN 31 Jakarta', 'SMAN 54 Jakarta', 'SMAN 77 Jakarta', 'SMAN 99 Jakarta',
      'SMAN Unggulan MH Thamrin Jakarta',
      'SMA Kolese Kanisius', 'SMA Kolese Gonzaga', 'SMA Santa Ursula Jakarta', 'SMA Tarakanita 1 Jakarta',
      'SMA Labschool Kebayoran', 'SMA Labschool Rawamangun', 'SMA Labschool Cibubur',
      'SMA Islam Al-Azhar 1 Jakarta', 'SMA Islam Al-Azhar 2 Pejaten', 'SMA Islam Al-Azhar 3 Bintaro',
      'SMAK 1 BPK Penabur Jakarta', 'SMAK 5 BPK Penabur Jakarta', 'SMAK 7 BPK Penabur Jakarta',
      'SMA Kanaan Jakarta', 'SMA Santa Theresia Jakarta', 'SMA Pangudi Luhur Jakarta', 'SMA Regina Pacis Jakarta',
      'SMA Al-Izhar Pondok Labu', 'SMA Muhammadiyah 3 Jakarta', 'SMA Cikal Jakarta', 'SMA Bina Nusantara Simprug',
      'MAN 4 Jakarta', 'MAN 13 Jakarta',
    ],
    Bandung: [
      'SMA Taruna Bakti', 'SMAK 1 BPK Penabur Bandung', 'SMA Santa Angela Bandung', 'SMA Santo Aloysius 1 Bandung',
      'SMA Santo Aloysius 2 Bandung', 'SMA Trinitas Bandung', 'SMA Pasundan 1 Bandung', 'SMA Pasundan 2 Bandung',
      'SMA Muhammadiyah 1 Bandung', 'SMA Alfa Centauri Bandung', 'SMA Krida Nusantara', 'SMA Istiqamah Bandung',
      'SMA Darul Hikam Bandung', 'SMA Pribadi Bandung', 'SMA Laboratorium Percontohan UPI', 'SMA Al-Azhar Bandung',
      'MAN 1 Kota Bandung', 'MAN 2 Kota Bandung',
    ],
    Surabaya: [
      'SMAK Petra 1 Surabaya', 'SMAK Petra 2 Surabaya', 'SMAK Santa Maria Surabaya', 'SMAK St. Louis 1 Surabaya',
      'SMAK Frateran Surabaya', 'SMA Al Hikmah Surabaya', 'SMA Muhammadiyah 2 Surabaya', 'SMA Trimurti Surabaya',
      'SMA Ciputra Surabaya', 'SMA Hang Tuah 1 Surabaya', 'SMA Khadijah Surabaya', 'MAN Surabaya',
    ],
    Yogyakarta: [
      'SMA Kolese De Britto', 'SMA Stella Duce 1 Yogyakarta', 'SMA BOPKRI 1 Yogyakarta', 'SMA Muhammadiyah 1 Yogyakarta',
      'SMA Muhammadiyah 2 Yogyakarta', 'SMA Muhammadiyah 3 Yogyakarta', 'SMA Bopkri 2 Yogyakarta',
      'MAN 1 Yogyakarta', 'MAN 2 Yogyakarta',
      'MA Muallimin Muhammadiyah Yogyakarta', 'MA Muallimaat Muhammadiyah Yogyakarta',
    ],
    Sleman: ['SMAN 1 Depok Sleman', 'SMAN 1 Sleman', 'SMAN 1 Kalasan', 'SMAN 2 Ngaglik', 'SMAN 1 Godean'],
    Bantul: ['SMAN 1 Bantul', 'SMA Kesatuan Bangsa Yogyakarta', 'SMAN 2 Bantul'],
    Medan: [
      'SMA Sutomo 1 Medan', 'SMA Methodist 1 Medan', 'SMA Methodist 2 Medan', 'SMA Santo Thomas 1 Medan',
      'SMA Al-Azhar Medan', 'SMA Harapan 1 Medan', 'MAN 1 Medan', 'MAN 2 Model Medan',
    ],
    Toba: ['SMA Unggul Del', 'SMAN 2 Balige'],
    Semarang: [
      'SMA Kolese Loyola', 'SMA Karangturi Semarang', 'SMA Kristen Terang Bangsa', 'SMA Sedes Sapientiae Semarang',
      'SMA Theresiana Semarang', 'SMA Semesta Semarang', 'SMA Islam Sultan Agung 1 Semarang', 'SMA Kesatrian 1 Semarang',
      'SMA Kebon Dalem Semarang', 'MAN 1 Semarang', 'MAN 2 Semarang',
    ],
    Makassar: [
      'SMAN 17 Makassar', 'SMAN 5 Makassar', 'SMAN 2 Makassar', 'SMAN 1 Makassar', 'SMAN 3 Makassar', 'SMAN 21 Makassar',
      'SMA Katolik Cenderawasih Makassar', 'SMA Islam Athirah Makassar', 'SMA Frater Makassar', 'SMA Kristen Barana', 'MAN 2 Makassar',
    ],
    Gowa: ['MAN Insan Cendekia Gowa'],
    Malang: [
      'SMAK Santo Albertus Malang (Dempo)', 'SMA Kolese Santo Yusup Malang', 'SMA Brawijaya Smart School',
      'SMAN Taruna Nala Jawa Timur', 'SMA Panjura Malang', 'MAN 2 Kota Malang',
    ],
    Batu: ['SMA Selamat Pagi Indonesia', 'SMAN 1 Batu'],
    'kab:Magelang': ['SMA Taruna Nusantara', 'SMAN 1 Mertoyudan'],
    'kota:Magelang': ['SMAN 1 Magelang', 'SMAN 2 Magelang'],
    Boyolali: ['SMA Pradita Dirgantara', 'SMAN 1 Boyolali'],
    Bogor: [
      'SMAN 1 Bogor', 'SMAN 2 Bogor', 'SMAN 3 Bogor', 'SMAN 5 Bogor', 'SMA Regina Pacis Bogor', 'SMA Mardi Yuana Bogor',
      'SMA Bina Insani Bogor', 'SMAK BPK Penabur Bogor', 'SMA Kesatuan Bogor',
    ],
    'kab:Bogor': ['SMA Plus Dwiwarna Parung', 'SMAN 1 Cibinong', 'SMA Insan Kamil Bogor'],
    Bekasi: [
      'SMAN 1 Bekasi', 'SMAN 2 Bekasi', 'SMAN 5 Bekasi', 'SMA Islam Al-Azhar 4 Kemang Pratama', 'SMA Marsudirini Bekasi',
      'SMA Islam Al-Azhar 8 Summarecon Bekasi', 'SMAK Penabur Harapan Indah',
    ],
    Depok: ['SMAN 1 Depok', 'SMAN 2 Depok', 'SMAN 3 Depok', 'SMA Lazuardi GIS Depok', 'SMA Pribadi Depok', 'MAN 1 Depok'],
    'kota:Tangerang': ['SMAN 1 Tangerang', 'SMAN 2 Tangerang', 'SMAN 7 Tangerang', 'SMA Strada Santo Thomas Aquino'],
    'Tangerang Selatan': [
      'SMAN 2 Tangerang Selatan', 'SMA Santa Laurensia', 'SMA Global Jaya', 'SMA Islam Al-Azhar BSD', 'SMA Kharisma Bangsa',
      'SMA Insan Cendekia Madani', 'SMA Santa Ursula BSD', 'MAN Insan Cendekia Serpong', 'MA Pembangunan UIN Jakarta',
      'SMA Sinarmas World Academy',
    ],
    'kab:Tangerang': ['SMA Pelita Harapan Lippo Village', 'SMAK Penabur Gading Serpong', 'SMAN 1 Kabupaten Tangerang'],
    Denpasar: ['SMA Katolik Santo Yoseph Denpasar', 'SMA PGRI 2 Denpasar', 'SMA Dwijendra Denpasar'],
    Buleleng: ['SMAN Bali Mandara', 'SMAN 1 Singaraja'],
    Badung: ['SMAN 1 Kuta Utara', 'SMAN 1 Mengwi', 'SMAN 2 Kuta'],
    Palembang: [
      'SMAN 17 Palembang', 'SMAN 3 Palembang', 'SMAN 1 Palembang', 'SMAN 6 Palembang', 'SMA Xaverius 1 Palembang',
      'SMA Methodist 1 Palembang', 'SMA Negeri Sumatera Selatan', 'MAN 1 Palembang', 'MAN 3 Palembang',
    ],
    'Ogan Komering Ilir': ['MAN Insan Cendekia Ogan Komering Ilir'],
    Padang: ['SMAN 1 Padang', 'SMAN 10 Padang', 'SMAN 2 Padang', 'SMA Don Bosco Padang', 'SMA Adabiah Padang', 'MAN 2 Padang'],
    'Padang Panjang': ['SMAN 1 Padang Panjang'],
    'Padang Pariaman': ['SMAN 1 Sumatera Barat', 'MAN Insan Cendekia Padang Pariaman'],
    Bukittinggi: ['SMAN 1 Bukittinggi', 'SMAN 2 Bukittinggi', 'MAN 2 Bukittinggi'],
    Pekanbaru: [
      'SMAN 8 Pekanbaru', 'SMAN 1 Pekanbaru', 'SMAN 4 Pekanbaru', 'SMA Plus Provinsi Riau', 'SMA Cendana Pekanbaru',
      'SMA Santa Maria Pekanbaru', 'MAN 2 Model Pekanbaru',
    ],
    Siak: ['MAN Insan Cendekia Siak'],
    Batam: ['SMAN 1 Batam', 'SMAN 3 Batam', 'SMA Yos Sudarso Batam', 'MAN Insan Cendekia Batam'],
    Balikpapan: ['SMAN 1 Balikpapan', 'SMAN 5 Balikpapan', 'SMA Patra Dharma Balikpapan', 'SMA Katolik Santo Mikael Balikpapan'],
    Samarinda: ['SMAN 1 Samarinda', 'SMAN 10 Samarinda (Melati)', 'SMA Katolik WR Soepratman Samarinda', 'MAN 2 Samarinda'],
    Paser: ['MAN Insan Cendekia Paser'],
    Banjarmasin: ['SMAN 1 Banjarmasin', 'SMAN 7 Banjarmasin', 'SMA Frater Banjarmasin', 'MAN 2 Model Banjarmasin'],
    Banjarbaru: ['SMAN 1 Banjarbaru', 'SMAN 2 Banjarbaru'],
    'Tanah Laut': ['MAN Insan Cendekia Tanah Laut'],
    Manado: ['SMAN 1 Manado', 'SMAN 9 Manado', 'SMA Katolik Rex Mundi Manado', 'SMA Kristen Eben Haezar Manado', 'MAN 1 Manado'],
    Tomohon: ['SMA Lokon Santo Nikolaus Tomohon', 'SMAN 1 Tomohon'],
    'kab:Gorontalo': ['MAN Insan Cendekia Gorontalo'],
    'kota:Gorontalo': ['SMAN 1 Gorontalo', 'SMAN 3 Gorontalo'],
    'kota:Jayapura': ['SMAN 1 Jayapura', 'SMAN 4 Jayapura', 'SMA YPPK Teruna Bakti Jayapura', 'SMA Gabungan Jayapura'],
    Nabire: ['SMA Kolese Le Cocq d\'Armandville Nabire', 'SMAN 1 Nabire'],
    Mimika: ['SMAN 1 Mimika', 'SMA Taruna Papua Timika'],
    'kota:Sorong': ['SMAN 1 Sorong', 'SMA YPPK Agustinus Sorong'],
    Pontianak: ['SMAN 1 Pontianak', 'SMAN 3 Pontianak', 'SMA Santu Petrus Pontianak', 'SMA Gembala Baik Pontianak', 'MAN 2 Pontianak'],
    Sambas: ['MAN Insan Cendekia Sambas'],
    'Palangka Raya': ['SMAN 2 Palangka Raya', 'SMAN 1 Palangka Raya'],
    Mataram: ['SMAN 1 Mataram', 'SMAN 5 Mataram', 'MAN 2 Mataram'],
    'Lombok Timur': ['MAN Insan Cendekia Lombok Timur', 'SMAN 1 Selong'],
    'kota:Kupang': ['SMAN 1 Kupang', 'SMAN 3 Kupang', 'SMA Kristen Mercusuar Kupang'],
    'Bandar Lampung': ['SMAN 2 Bandar Lampung', 'SMAN 9 Bandar Lampung', 'SMA Fransiskus Bandar Lampung', 'SMA Al-Kautsar Bandar Lampung', 'SMAK BPK Penabur Bandar Lampung'],
    'kota:Jambi': ['SMAN 1 Kota Jambi', 'SMA Xaverius 1 Jambi'],
    'Muaro Jambi': ['SMAN Titian Teras Jambi', 'MAN Insan Cendekia Jambi'],
    'kota:Bengkulu': ['SMAN 5 Bengkulu', 'SMAN 2 Bengkulu'],
    'Bengkulu Tengah': ['MAN Insan Cendekia Bengkulu Tengah'],
    'Banda Aceh': ['SMAN 3 Banda Aceh', 'SMAN 10 Fajar Harapan Banda Aceh', 'SMAN 1 Banda Aceh', 'MAN 1 Banda Aceh'],
    'Aceh Besar': ['SMAN Modal Bangsa Aceh'],
    'Aceh Timur': ['MAN Insan Cendekia Aceh Timur'],
    'Bangka Tengah': ['MAN Insan Cendekia Bangka Tengah'],
    'kota:Cirebon': ['SMAN 1 Cirebon', 'SMAN 2 Cirebon', 'SMAK BPK Penabur Cirebon', 'SMA Santa Maria Cirebon'],
    Sidoarjo: ['SMAN 1 Sidoarjo', 'SMAN 4 Sidoarjo', 'SMA Muhammadiyah 2 Sidoarjo'],
    'kota:Kediri': ['SMAN 1 Kediri', 'SMAN 2 Kediri', 'SMA Santo Augustinus Kediri'],
    Jember: ['SMAN 1 Jember', 'SMAK Santo Paulus Jember'],
    Jombang: ['SMA A. Wahid Hasyim Tebuireng', 'MA Unggulan Darul Ulum Jombang', 'SMAN 2 Jombang'],
    'kab:Mojokerto': ['MA Unggulan Amanatul Ummah Pacet'],
    Sumenep: ['MA Al-Amien Prenduan'],
    Gresik: ['SMAN 1 Gresik', 'SMA Semen Gresik'],
    Banyumas: ['SMAN 1 Purwokerto', 'SMAN 2 Purwokerto', 'SMA Bruderan Purwokerto'],
    Sukoharjo: ['SMA Assalaam Sukoharjo', 'SMA Unggulan CT Arsa Foundation'],
    Surakarta: ['SMA Regina Pacis Surakarta', 'SMA Batik 1 Surakarta', 'SMA Al-Islam 1 Surakarta', 'SMA Warga Surakarta', 'MAN 1 Surakarta'],
    'kab:Pekalongan': ['MAN Insan Cendekia Pekalongan'],
    Kudus: ['SMAN 1 Kudus', 'SMAN 2 Kudus', 'MAN 2 Kudus'],
    Garut: ['MA Darul Arqam Muhammadiyah Garut', 'SMAN 1 Garut'],
    Brebes: ['MA Al-Hikmah 2 Brebes'],
    Pematangsiantar: ['SMAN 4 Pematangsiantar', 'SMA Budi Mulia Pematangsiantar'],
    Kendari: ['SMAN 1 Kendari', 'MAN Insan Cendekia Kendari'],
    Palu: ['SMAN 1 Palu', 'SMAN Model Terpadu Madani Palu'],
    Ambon: ['SMAN 1 Ambon', 'SMAN Siwalima Ambon'],
    Ternate: ['SMAN 1 Ternate', 'SMAN 2 Ternate'],
    Tarakan: ['SMAN 1 Tarakan'],
    Cimahi: ['SMAN 2 Cimahi', 'SMAN 1 Cimahi'],
    'kota:Tasikmalaya': ['SMAN 1 Tasikmalaya', 'SMAN 2 Tasikmalaya'],
    'kota:Sukabumi': ['SMAN 1 Sukabumi', 'SMAN 3 Sukabumi'],
    Salatiga: ['SMAN 1 Salatiga', 'SMA Kristen Satya Wacana Salatiga'],
    'kota:Serang': ['SMAN 1 Kota Serang', 'SMAN Cahaya Madani Banten'],
  };

  const ALIASES = [
    [/bpk penabur/i, 'sma kristen bpk penabur smak'],
    [/al-?azhar/i, 'al azhar alazhar sma islam'],
    [/insan cendekia/i, 'man ic insan cendekia madrasah unggulan'],
    [/kolese/i, 'kolese katolik jesuit'],
    [/labschool|laboratorium/i, 'labschool lab school'],
    [/taruna nusantara/i, 'tn magelang smatn'],
    [/de britto/i, 'debritto jb'],
    [/teladan/i, 'teladan'],
    [/^SMAN 1 Yogyakarta$/i, 'teladan'],
    [/^SMAN 3 Yogyakarta$/i, 'padmanaba'],
    [/^SMAN 8 Jakarta$/i, 'smandel delapan'],
  ];

  /** Jenis sekolah dari nama */
  const schoolType = (name) => {
    const c = canonical(name);
    if (/^man\b/.test(c)) return 'man';
    if (/^(ma|mas)\b/.test(c)) return 'mas';
    if (/^sman\b/.test(c)) return 'negeri';
    return 'swasta';
  };
  const TYPE_LABEL = { negeri: 'SMA Negeri', swasta: 'SMA Swasta', man: 'Madrasah Aliyah Negeri', mas: 'Madrasah Aliyah Swasta' };

  const makeEntry = (name, city, kind, extra = {}) => {
    const type = schoolType(name);
    const aliasWords = ALIASES.filter(([re]) => re.test(name)).map(([, a]) => a).join(' ');
    const nameTokens = tokensOf(name);
    const cityWords = city ? city.words.concat(city.provWords) : [];
    return {
      id: `${kind}:${canonical(name)}|${city ? city.province : ''}`,
      name,
      kind,                                   // 'curated' | 'generated' | 'custom'
      type,
      typeLabel: TYPE_LABEL[type],
      city: city ? city.display : (extra.cityName || ''),
      cityLabel: city ? city.label : (extra.cityName || ''),
      province: city ? city.province : (extra.province || ''),
      key: canonical(name),
      nameTokens,
      searchTokens: Array.from(new Set(nameTokens.concat(cityWords, normalize(aliasWords).split(' ').filter(Boolean)))),
      ...extra,
    };
  };

  const curated = [];
  (function buildCurated() {
    let order = 0;
    Object.entries(CURATED_SMAN_RANGES).forEach(([cityName, max]) => {
      const city = resolveCity(`kota:${cityName}`);
      for (let n = 1; n <= max; n += 1) curated.push(makeEntry(`SMAN ${n} ${city.display}`, city, 'curated', { order: order++ }));
    });
    Object.entries(CURATED).forEach(([ref, names]) => {
      const city = resolveCity(ref);
      names.forEach((name) => curated.push(makeEntry(name, city, 'curated', { order: order++ })));
    });
    /* Hilangkan duplikat (mis. SMAN 1 Bogor yang ditulis dua kali) */
    const seen = new Set();
    for (let i = curated.length - 1; i >= 0; i -= 1) {
      const k = `${curated[i].key}|${curated[i].province}`;
      if (seen.has(k)) curated.splice(i, 1); else seen.add(k);
    }
  })();

  // 5. Sekolah custom (LocalStorage + Supabase `schools_registry`)
  const LS_KEY = 'ekopuncak-custom-schools-v1';
  const CLOUD_TABLE = 'schools_registry';
  let custom = [];

  const loadCustom = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
      custom = (Array.isArray(raw) ? raw : []).filter((x) => x && x.name).map((x) => {
        const city = guessCity(x.name) || resolveCity(x.cityRef);
        return makeEntry(x.name, city, 'custom', { cityName: x.city || '', province: x.province || '' });
      });
    } catch (e) { custom = []; }
  };
  const saveCustom = () => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(custom.map((c) => ({ name: c.name, city: c.city, province: c.province }))));
    } catch (e) { /* storage penuh */ }
  };

  /** Tebak kota dari akhir nama sekolah (mis. "SMA Harapan Bangsa Garut" → Garut) */
  function guessCity(name) {
    const toks = normalize(name).split(' ');
    for (let len = Math.min(4, toks.length); len >= 1; len -= 1) {
      const tail = toks.slice(-len).join(' ');
      const hit = citiesByPopularity.find((c) => c.key === tail);
      if (hit) return hit;
    }
    return null;
  }

  const isKnown = (name) => {
    const k = canonical(name);
    if (!k) return false;
    if (curated.some((c) => c.key === k) || custom.some((c) => c.key === k)) return true;
    return !!generatedExact(k);
  };

  function addCustom(rawName, opts = {}) {
    const name = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (name.length < 3) return { ok: false, error: 'Nama sekolah terlalu pendek.' };
    const key = canonical(name);
    let entry = custom.find((c) => c.key === key);
    if (!entry) {
      const city = guessCity(name);
      entry = makeEntry(name, city, 'custom');
      custom.unshift(entry);
      saveCustom();
    }
    /* Sinkron ke Supabase (tidak memblokir UI; gagal → tetap tersimpan lokal) */
    const cloud = pushCloud(entry, opts.createdBy).catch(() => false);
    return { ok: true, entry, cloud };
  }

  async function pushCloud(entry, createdBy) {
    const raw = EK.db && EK.db.raw;
    if (!raw) return false;
    try {
      await raw.upsert(CLOUD_TABLE, [{
        name: entry.name,
        name_key: entry.key,
        city: entry.city || null,
        province: entry.province || null,
        created_by: createdBy || (EK.session && EK.session.email) || null,
      }], 'name_key');
      return true;
    } catch (err) {
      console.info('[EkoPuncak Schools] Simpan sekolah ke cloud ditunda (tersimpan lokal):', err && (err.message || err));
      return false;
    }
  }

  let cloudSyncPromise = null;
  function syncFromCloud() {
    if (cloudSyncPromise) return cloudSyncPromise;
    cloudSyncPromise = (async () => {
      const raw = EK.db && EK.db.raw;
      if (!raw) return 0;
      try {
        const rows = await raw.select(CLOUD_TABLE, { columns: 'name,city,province', order: 'created_at', ascending: false, limit: 2000 });
        let added = 0;
        (rows || []).forEach((r) => {
          if (!r || !r.name) return;
          const key = canonical(r.name);
          if (custom.some((c) => c.key === key) || curated.some((c) => c.key === key)) return;
          custom.push(makeEntry(r.name, guessCity(r.name), 'custom', { cityName: r.city || '', province: r.province || '' }));
          added += 1;
        });
        if (added) saveCustom();
        return added;
      } catch (err) {
        console.info('[EkoPuncak Schools] Daftar sekolah cloud belum tersedia, memakai data lokal.', err && (err.message || err));
        return 0;
      }
    })();
    return cloudSyncPromise;
  }

  // 6. Dynamic Pattern Engine + pencarian berperingkat
  const prefixHit = (words, t) => words.some((w) => w === t || (!/^\d+$/.test(t) && w.startsWith(t)));

  /** Skor kecocokan kota terhadap token sisa (selain jenis & nomor) */
  const cityScore = (city, toks) => {
    if (!toks.length) return 0;
    const q = toks.join(' ');
    const bias = city.type === 'kota' ? 0 : -8;
    if (city.key === q) return 100 + bias;
    if (city.key.startsWith(q) && q.length >= 3) return 80 + bias;
    if (toks.every((t) => t.length >= 2 && prefixHit(city.words, t))) return 62 + bias;
    if (toks.every((t) => t.length >= 3 && (prefixHit(city.provWords, t) || prefixHit(city.words, t)))) return 30 + bias;
    return 0;
  };

  function generatedExact(key) {
    const m = key.match(/^(sman|man) (\d+) (.+)$/);
    if (!m) return null;
    const n = +m[2];
    const city = cities.find((c) => normalize(c.display) === m[3] || c.key === m[3]);
    if (!city) return null;
    return n >= 1 && n <= (m[1] === 'sman' ? city.maxSman : city.maxMan) ? city : null;
  }

  const genEntry = (prefix, n, city, score) => {
    const e = makeEntry(`${prefix} ${n} ${city.display}`, city, 'generated');
    e.score = score;
    return e;
  };

  function search(query, opts = {}) {
    const limit = opts.limit || 60;
    const raw = String(query || '').trim();
    const qKey = canonical(raw);
    const toks = qKey.split(' ').filter(Boolean);
    if (!toks.length) return { query: raw, results: popular(opts.popularLimit || 14), exact: false, mode: 'popular' };

    const typeTok = toks.find((t) => TYPE_TOKENS.has(t)) || '';
    const numTok = toks.find((t) => /^\d{1,3}$/.test(t)) || '';
    const rest = toks.filter((t) => t !== typeTok && t !== numTok);
    const num = numTok ? +numTok : 0;
    const out = new Map();
    const put = (e) => {
      const k = `${e.key}|${e.province}`;
      const prev = out.get(k);
      if (!prev) { out.set(k, e); return; }
      /* Data kurasi/custom selalu diprioritaskan, skor diambil yang tertinggi */
      const keep = prev.kind !== 'generated' ? prev : e.kind !== 'generated' ? e : prev;
      out.set(k, { ...keep, score: Math.max(prev.score, e.score) });
    };

    /* --- A. Kurasi & custom: semua token harus cocok (prefix) --- */
    const pool = curated.concat(custom);
    const curatedToks = toks.filter((t) => !(t === 'smas' || t === 'mas'));
    pool.forEach((s) => {
      if (typeTok === 'smas' && s.type !== 'swasta') return;
      if (typeTok === 'mas' && s.type !== 'mas') return;
      if (typeTok === 'sman' && s.type !== 'negeri') return;
      if (typeTok === 'man' && s.type !== 'man') return;
      if (!curatedToks.every((t) => prefixHit(s.searchTokens, t))) return;
      let score = s.kind === 'custom' ? 290 : 300;
      if (s.key === qKey) score += 700;
      else if (s.key.startsWith(qKey)) score += 60;
      if (curatedToks.length && curatedToks.every((t) => prefixHit(s.nameTokens, t))) score += 25;
      score -= (s.order || 0) * 0.001;
      put({ ...s, score });
    });

    /* --- B. Dynamic Pattern Engine: SMAN n [Kota] & MAN n [Kota] --- */
    const wantsSman = typeTok === 'sman' || typeTok === 'sma' || (!typeTok && !!num);
    const wantsMan = typeTok === 'man' || typeTok === 'ma';
    const genPrefixes = [];
    if (wantsSman) genPrefixes.push('SMAN');
    if (wantsMan) genPrefixes.push('MAN');

    let candCities = [];
    if (rest.length) {
      candCities = cities.map((c) => ({ c, s: cityScore(c, rest) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.c.pop - b.c.pop);
    }

    if (genPrefixes.length && (num || candCities.length)) {
      if (rest.length && candCities.length) {
        const top = candCities[0].s;
        const chosen = candCities.filter((x) => x.s >= top - 10).slice(0, num ? 40 : 3);
        chosen.forEach(({ c, s }, ci) => {
          genPrefixes.forEach((pfx) => {
            const max = pfx === 'SMAN' ? c.maxSman : c.maxMan;
            if (num) {
              /* nomor persis lebih dulu, lalu nomor berawalan sama (2 → 20–29) */
              for (let n = 1; n <= max; n += 1) {
                if (n === num) put(genEntry(pfx, n, c, 440 + s - ci * 0.5));
                else if (String(n).startsWith(numTok) && ci < 2) put(genEntry(pfx, n, c, 280 + s - n * 0.1 - ci));
              }
            } else {
              for (let n = 1; n <= max; n += 1) put(genEntry(pfx, n, c, 340 + s * 0.5 - n * 0.08 - ci * 2 - (pfx === 'MAN' ? 4 : 0)));
            }
          });
        });
      } else if (!rest.length && num) {
        citiesByPopularity.filter((c) => c.type === 'kota').slice(0, 45).forEach((c, i) => {
          genPrefixes.forEach((pfx) => {
            const max = pfx === 'SMAN' ? c.maxSman : c.maxMan;
            if (num <= max) put(genEntry(pfx, num, c, 350 - i * 0.5 - (pfx === 'MAN' ? 0.25 : 0)));
          });
        });
      }
    } else if (!typeTok && !num && rest.length && candCities.length && candCities[0].s >= 62) {
      /* Hanya mengetik nama kota → tampilkan SMAN 1–30 & MAN 1–5 kota tsb. */
      const top = candCities[0].s;
      candCities.filter((x) => x.s >= top - 10).slice(0, 2).forEach(({ c, s }, ci) => {
        for (let n = 1; n <= c.maxSman; n += 1) put(genEntry('SMAN', n, c, 340 + s * 0.5 - n * 0.08 - ci * 3));
        for (let n = 1; n <= c.maxMan; n += 1) put(genEntry('MAN', n, c, 336 + s * 0.5 - n * 0.08 - ci * 3));
      });
    }

    const all = Array.from(out.values()).sort((a, b) => b.score - a.score);
    const exact = all.some((e) => e.key === qKey);
    return { query: raw, results: all.slice(0, limit), total: all.length, exact, mode: genPrefixes.length && !rest.length && num ? 'pattern-nocity' : 'search' };
  }

  /** Sekolah populer dari berbagai kota & provinsi untuk tampilan awal (input kosong) */
  function popular(limit = 50) {
    const picks = [
      'SMAN 8 Jakarta', 'SMAN 3 Bandung', 'SMAN 24 Bandung', 'SMAN 5 Surabaya', 'SMAN 3 Yogyakarta',
      'SMAN 1 Semarang', 'SMAN 1 Medan', 'SMAN 17 Makassar', 'SMAN 1 Palembang', 'SMAN 1 Padang',
      'SMAN 8 Pekanbaru', 'SMAN 4 Denpasar', 'SMAN 1 Balikpapan', 'SMAN 1 Samarinda', 'SMAN 1 Banjarmasin',
      'SMAN 1 Manado', 'SMAN 1 Batam', 'SMAN 2 Bandar Lampung', 'SMAN 1 Pontianak', 'SMAN 1 Mataram',
      'SMAN 1 Kupang', 'SMAN 3 Banda Aceh', 'SMAN 1 Jayapura', 'SMAN 1 Surakarta', 'SMAN 1 Bogor',
      'SMAN 1 Bekasi', 'SMAN 1 Depok', 'SMAN 2 Tangerang Selatan', 'SMAN 1 Malang', 'SMAN 1 Sidoarjo',
      'SMA Taruna Nusantara', 'SMA Pradita Dirgantara', 'MAN Insan Cendekia Serpong',
      'MAN Insan Cendekia Pekalongan', 'MAN Insan Cendekia Gorontalo', 'SMA Unggul Del',
      'SMA Kolese Kanisius', 'SMA Kolese Loyola', 'SMA Kolese De Britto', 'SMA Taruna Bakti',
      'SMAK 1 BPK Penabur Jakarta', 'SMAK St. Louis 1 Surabaya', 'SMA Islam Al-Azhar 1 Jakarta',
      'SMA Labschool Kebayoran', 'SMAN 28 Jakarta', 'SMAN 68 Jakarta', 'SMAN 5 Bandung',
      'SMAN 1 Yogyakarta', 'SMAN 3 Malang', 'SMAN 1 Purwokerto', 'SMAN 1 Cirebon',
      'SMAN 1 Kota Jambi', 'SMAN 5 Bengkulu', 'SMAN 1 Palangka Raya', 'SMAN 1 Ambon',
      'SMAN 1 Palu', 'SMAN 1 Kendari', 'SMAN 1 Ternate', 'SMAN 1 Gorontalo', 'SMAN 1 Sorong',
    ];
    const res = [];
    const seen = new Set();
    const pushItem = (item) => {
      if (!item) return;
      const k = `${item.key}|${item.province}`;
      if (seen.has(k)) return;
      seen.add(k);
      res.push({ ...item, score: 0 });
    };
    custom.slice(0, 5).forEach(pushItem);
    picks.forEach((p) => {
      const k = canonical(p);
      pushItem(curated.find((c) => c.key === k));
    });
    if (res.length < limit) {
      for (let i = 0; i < curated.length && res.length < limit; i += 1) {
        pushItem(curated[i]);
      }
    }
    return res.slice(0, limit);
  }

  // 7. Highlight huruf yang cocok (mengembalikan HTML aman)
  const escHTML = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function highlight(name, query) {
    const text = String(name || '');
    const toks = Array.from(new Set(
      normalize(query).split(' ').concat(canonical(query).split(' ')).filter((t) => t && t.length >= 1),
    )).sort((a, b) => b.length - a.length);
    if (!toks.length) return escHTML(text);
    const lower = text.toLowerCase();
    const marks = new Array(text.length).fill(false);
    toks.forEach((t) => {
      let from = 0;
      while (from < lower.length) {
        const i = lower.indexOf(t, from);
        if (i < 0) break;
        const atWordStart = i === 0 || /[^a-z0-9]/i.test(lower[i - 1]);
        if (atWordStart) for (let j = i; j < i + t.length; j += 1) marks[j] = true;
        from = i + 1;
      }
    });
    let html = '';
    let open = false;
    for (let i = 0; i < text.length; i += 1) {
      if (marks[i] && !open) { html += '<mark>'; open = true; }
      if (!marks[i] && open) { html += '</mark>'; open = false; }
      html += escHTML(text[i]);
    }
    if (open) html += '</mark>';
    return html;
  }

  // 8. Interactive Searchable Combobox / Autocomplete Dropdown UI
  const PROVINCE_SHORT = {
    'Aceh': 'Aceh',
    'Sumatera Utara': 'Sumut',
    'Sumatera Barat': 'Sumbar',
    'Riau': 'Riau',
    'Kepulauan Riau': 'Kepri',
    'Jambi': 'Jambi',
    'Sumatera Selatan': 'Sumsel',
    'Kepulauan Bangka Belitung': 'Babel',
    'Bengkulu': 'Bengkulu',
    'Lampung': 'Lampung',
    'DKI Jakarta': 'DKI',
    'Jawa Barat': 'Jabar',
    'Banten': 'Banten',
    'Jawa Tengah': 'Jateng',
    'DI Yogyakarta': 'DIY',
    'Jawa Timur': 'Jatim',
    'Bali': 'Bali',
    'Nusa Tenggara Barat': 'NTB',
    'Nusa Tenggara Timur': 'NTT',
    'Kalimantan Barat': 'Kalbar',
    'Kalimantan Tengah': 'Kalteng',
    'Kalimantan Selatan': 'Kalsel',
    'Kalimantan Timur': 'Kaltim',
    'Kalimantan Utara': 'Kaltara',
    'Sulawesi Utara': 'Sulut',
    'Gorontalo': 'Gorontalo',
    'Sulawesi Tengah': 'Sulteng',
    'Sulawesi Barat': 'Sulbar',
    'Sulawesi Selatan': 'Sulsel',
    'Sulawesi Tenggara': 'Sultra',
    'Maluku': 'Maluku',
    'Maluku Utara': 'Malut',
    'Papua': 'Papua',
    'Papua Barat': 'Pabar',
    'Papua Barat Daya': 'PBD',
    'Papua Tengah': 'Pateng',
    'Papua Pegunungan': 'Papeg',
    'Papua Selatan': 'Pasel',
  };
  const shortProvince = (prov) => PROVINCE_SHORT[prov] || prov || 'ID';

  const ICON_SEARCH_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
  const ICON_SCHOOL_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/></svg>';
  const ICON_SCHOOL_SM_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22v-4a2 2 0 1 0-4 0v4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/></svg>';

  let styleInjected = false;
  function ensureComboboxStyles() {
    if (styleInjected || typeof document === 'undefined') return;
    styleInjected = true;
    if (document.getElementById('ek-school-combo-styles')) return;
    const st = document.createElement('style');
    st.id = 'ek-school-combo-styles';
    st.textContent = `
      .school-autocomplete-wrap { position: relative; width: 100%; }
      .school-autocomplete-input-box { position: relative; display: flex; align-items: center; width: 100%; }
      .school-input-ico {
        position: absolute; left: 13px; top: 50%; transform: translateY(-50%);
        color: #64748B; display: inline-flex; align-items: center; justify-content: center;
        pointer-events: none; z-index: 2;
        transition: color .2s ease, transform .28s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .school-autocomplete-wrap.is-open .school-input-ico,
      .school-autocomplete-wrap.has-value .school-input-ico,
      .school-autocomplete-wrap:focus-within .school-input-ico {
        color: #059669;
        transform: translateY(-50%) scale(1.08);
      }
      .school-autocomplete-input-box > input.input {
        width: 100%;
        padding-left: 42px !important;
        padding-right: 40px !important;
        text-overflow: ellipsis;
        overflow: hidden;
        white-space: nowrap;
      }
      .school-clear-btn {
        position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
        width: 24px; height: 24px; border-radius: 9999px; border: none;
        background: #E2E8F0; color: #475569; font-weight: 900; font-size: 14px; line-height: 1;
        display: none; align-items: center; justify-content: center; cursor: pointer; z-index: 3;
        transition: background-color .15s ease, color .15s ease, transform .18s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .school-clear-btn:hover { background: #CBD5E1; color: #0F172A; transform: translateY(-50%) scale(1.08); }
      .school-autocomplete-wrap.has-value .school-clear-btn { display: inline-flex; }

      .school-autocomplete-dropdown {
        position: absolute; top: calc(100% + 8px); left: 0; right: 0; z-index: 100;
        background: #FFFFFF;
        border: 2px solid #E2E8F0;
        border-radius: 16px;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
        overflow: hidden;
        display: none;
        flex-direction: column;
        pointer-events: auto;
        transform-origin: top center;
      }
      .school-autocomplete-dropdown.is-visible {
        display: flex;
        pointer-events: auto;
        animation: fadeScaleIn .22s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      }
      .school-autocomplete-dropdown.is-closing {
        display: flex;
        pointer-events: none;
        animation: fadeScaleOut .16s cubic-bezier(0.4, 0, 0.2, 1) forwards;
      }
      @keyframes fadeScaleIn {
        from { opacity: 0; transform: translateY(-6px) scale(0.96); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes fadeScaleOut {
        from { opacity: 1; transform: translateY(0) scale(1); }
        to { opacity: 0; transform: translateY(-5px) scale(0.96); }
      }

      .school-autocomplete-hint {
        flex-shrink: 0;
        padding: 10px 16px 8px;
        font-size: 12px;
        font-weight: 700;
        color: #64748B;
        letter-spacing: 0.01em;
        border-bottom: 1px solid #F1F5F9;
        background: #FAFCFF;
      }

      .school-dropdown-list {
        flex: 1 1 auto;
        min-height: 0;
        max-height: 240px !important;
        overflow-y: auto !important;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
        padding: 6px;
        pointer-events: auto;
        scrollbar-width: thin;
        scrollbar-color: #CBD5E1 transparent;
      }
      .school-dropdown-list::-webkit-scrollbar { width: 6px; }
      .school-dropdown-list::-webkit-scrollbar-track { background: transparent; }
      .school-dropdown-list::-webkit-scrollbar-thumb {
        background: #CBD5E1; border-radius: 99px; border: none;
      }
      .school-dropdown-list::-webkit-scrollbar-thumb:hover { background: #94A3B8; }

      .school-option-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        margin: 0;
        border: none;
        border-radius: 12px;
        background: transparent;
        text-align: left;
        cursor: pointer;
        transition: background-color .18s cubic-bezier(0.34, 1.56, 0.64, 1),
                    transform .18s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .school-option-item + .school-option-item {
        margin-top: 2px;
      }
      .school-option-item:hover,
      .school-option-item.is-active {
        background: rgba(16, 185, 129, 0.08);
      }
      .school-option-item:active {
        transform: scale(0.99);
      }

      .school-option-icon {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #10B981;
        transition: transform .2s cubic-bezier(0.34, 1.56, 0.64, 1), color .18s ease;
      }
      .school-option-item:hover .school-option-icon,
      .school-option-item.is-active .school-option-icon {
        color: #059669;
        transform: scale(1.08);
      }

      .school-option-text {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .school-option-name {
        display: block;
        font-size: 14px;
        font-weight: 800;
        color: #1E293B;
        line-height: 1.35;
        white-space: normal;
        word-break: break-word;
      }
      .school-option-name mark {
        background: #FEF08A;
        color: #0F172A;
        padding: 0 2px;
        border-radius: 4px;
        font-weight: 900;
      }
      .school-option-location {
        display: block;
        font-size: 12px;
        font-weight: 600;
        color: #64748B;
        line-height: 1.35;
        white-space: normal;
        word-break: break-word;
      }

      .school-option-badge {
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 3px 10px;
        border-radius: 9999px;
        background: #F1F5F9;
        color: #475569;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.3;
        white-space: nowrap;
        transition: background-color .18s ease, color .18s ease;
      }
      .school-option-item:hover .school-option-badge,
      .school-option-item.is-active .school-option-badge {
        background: #D1FAE5;
        color: #047857;
      }

      .school-autocomplete-empty {
        padding: 14px 16px;
        font-size: 13px;
        font-weight: 600;
        color: #64748B;
        text-align: center;
      }

      .school-add-option {
        flex-shrink: 0;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px;
        border: none;
        border-top: 1.5px dashed #E2E8F0;
        background: #F8FAFC;
        color: #0F172A;
        font-size: 13px;
        font-weight: 700;
        text-align: left;
        cursor: pointer;
        transition: background-color .18s cubic-bezier(0.34, 1.56, 0.64, 1), color .18s ease;
      }
      .school-add-option:hover,
      .school-add-option.is-active {
        background: rgba(14, 165, 233, 0.1);
        color: #0369A1;
      }

      /* Dark Mode: kontras tinggi & konsisten pada dropdown pemilih sekolah */
      [data-theme="dark"] .school-autocomplete-input-box > input.input,
      .dark .school-autocomplete-input-box > input.input {
        background: #0F172A;
        border-color: #334155;
        color: #F1F5F9;
      }
      [data-theme="dark"] .school-autocomplete-input-box > input.input::placeholder,
      .dark .school-autocomplete-input-box > input.input::placeholder {
        color: #94A3B8;
      }
      [data-theme="dark"] .school-input-ico,
      .dark .school-input-ico {
        color: #94A3B8;
      }
      [data-theme="dark"] .school-autocomplete-wrap.is-open .school-input-ico,
      [data-theme="dark"] .school-autocomplete-wrap.has-value .school-input-ico,
      [data-theme="dark"] .school-autocomplete-wrap:focus-within .school-input-ico,
      .dark .school-autocomplete-wrap.is-open .school-input-ico,
      .dark .school-autocomplete-wrap.has-value .school-input-ico,
      .dark .school-autocomplete-wrap:focus-within .school-input-ico {
        color: #34D399;
      }
      [data-theme="dark"] .school-clear-btn,
      .dark .school-clear-btn {
        background: #334155;
        color: #CBD5E1;
      }
      [data-theme="dark"] .school-clear-btn:hover,
      .dark .school-clear-btn:hover {
        background: #475569;
        color: #F8FAFC;
      }
      [data-theme="dark"] .school-autocomplete-dropdown,
      .dark .school-autocomplete-dropdown {
        background: #0F172A;
        border-color: #334155;
        box-shadow: 0 18px 38px -8px rgba(0, 0, 0, 0.65), 0 8px 16px -6px rgba(0, 0, 0, 0.45);
      }
      [data-theme="dark"] .school-autocomplete-hint,
      .dark .school-autocomplete-hint {
        background: #1E293B;
        color: #CBD5E1;
        border-bottom-color: #334155;
      }
      [data-theme="dark"] .school-dropdown-list,
      .dark .school-dropdown-list {
        background: #0F172A;
        scrollbar-color: #475569 transparent;
      }
      [data-theme="dark"] .school-dropdown-list::-webkit-scrollbar-thumb,
      .dark .school-dropdown-list::-webkit-scrollbar-thumb {
        background: #475569;
      }
      [data-theme="dark"] .school-option-item,
      .dark .school-option-item {
        background: transparent;
      }
      [data-theme="dark"] .school-option-item:hover,
      .dark .school-option-item:hover {
        background: #1E293B;
      }
      [data-theme="dark"] .school-option-item.is-active,
      .dark .school-option-item.is-active {
        background: #334155;
      }
      [data-theme="dark"] .school-option-icon,
      .dark .school-option-icon {
        color: #34D399;
      }
      [data-theme="dark"] .school-option-item:hover .school-option-icon,
      [data-theme="dark"] .school-option-item.is-active .school-option-icon,
      .dark .school-option-item:hover .school-option-icon,
      .dark .school-option-item.is-active .school-option-icon {
        color: #6EE7B7;
      }
      [data-theme="dark"] .school-option-name,
      .dark .school-option-name {
        color: #F1F5F9;
      }
      [data-theme="dark"] .school-option-name mark,
      .dark .school-option-name mark {
        background: rgba(250, 204, 21, 0.28);
        color: #FEF08A;
      }
      [data-theme="dark"] .school-option-location,
      .dark .school-option-location {
        color: #94A3B8;
      }
      [data-theme="dark"] .school-option-badge,
      .dark .school-option-badge {
        background: #1E293B;
        color: #CBD5E1;
        border: 1px solid #334155;
      }
      [data-theme="dark"] .school-option-item:hover .school-option-badge,
      [data-theme="dark"] .school-option-item.is-active .school-option-badge,
      .dark .school-option-item:hover .school-option-badge,
      .dark .school-option-item.is-active .school-option-badge {
        background: rgba(16, 185, 129, 0.22);
        color: #6EE7B7;
        border-color: rgba(52, 211, 153, 0.4);
      }
      [data-theme="dark"] .school-autocomplete-empty,
      .dark .school-autocomplete-empty {
        color: #94A3B8;
      }
      [data-theme="dark"] .school-add-option,
      .dark .school-add-option {
        background: #1E293B;
        border-top-color: #334155;
        color: #F1F5F9;
      }
      [data-theme="dark"] .school-add-option:hover,
      [data-theme="dark"] .school-add-option.is-active,
      .dark .school-add-option:hover,
      .dark .school-add-option.is-active {
        background: #334155;
        color: #7DD3FC;
      }
      @media (max-width: 768px) {
        .school-autocomplete-wrap,
        .school-autocomplete-dropdown {
          width: 100%;
          max-width: 100%;
          left: 0;
          right: 0;
        }
        .school-dropdown-list {
          max-height: 220px !important;
          -webkit-overflow-scrolling: touch;
        }
      }
    `;
    document.head.appendChild(st);
  }

  function formatLocationLine(item) {
    const cityLabel = item.cityLabel || item.city || '';
    const prov = item.province || '';
    if (cityLabel && prov) {
      return cityLabel === prov ? `📍 ${prov}` : `📍 ${cityLabel}, ${prov}`;
    }
    if (prov) return `📍 ${prov}`;
    if (cityLabel) return `📍 ${cityLabel}`;
    return '📍 Sekolah Terdaftar Indonesia';
  }

  function attachCombobox(inputOrSelector, opts = {}) {
    if (typeof document === 'undefined') return null;
    const input = typeof inputOrSelector === 'string'
      ? document.querySelector(inputOrSelector)
      : inputOrSelector;
    if (!input) return null;

    ensureComboboxStyles();
    syncFromCloud();

    const debounceMs = Number.isFinite(opts.debounceMs) ? opts.debounceMs : 100;
    const rpcDebounceMs = Number.isFinite(opts.rpcDebounceMs) ? opts.rpcDebounceMs : 250;
    const useRpcSuggestions = opts.useRpcSuggestions !== false;
    const popularLimit = opts.popularLimit || 50;
    const searchLimit = opts.limit || 60;
    const getHelper = () => EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding) || null;
    const normSchool = (raw) => {
      const h = getHelper();
      return h && typeof h.normalizeSchoolName === 'function' ? h.normalizeSchoolName(raw) : String(raw || '').replace(/\s+/g, ' ').trim();
    };
    const isValidSchool = (raw) => {
      const h = getHelper();
      if (h && typeof h.isValidSchoolName === 'function') return h.isValidSchoolName(raw);
      return String(raw || '').replace(/\s+/g, ' ').trim().length >= 4;
    };

    /* Hindari duplikasi wrapper bila fungsi dipanggil ulang */
    let wrap = input.closest('.school-autocomplete-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'school-autocomplete-wrap';
      input.parentNode.insertBefore(wrap, input);

      const inputBox = document.createElement('div');
      inputBox.className = 'school-autocomplete-input-box';
      wrap.appendChild(inputBox);

      const icoLeft = document.createElement('span');
      icoLeft.className = 'school-input-ico';
      icoLeft.setAttribute('aria-hidden', 'true');
      icoLeft.innerHTML = ICON_SEARCH_SVG;
      inputBox.appendChild(icoLeft);

      inputBox.appendChild(input);

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'school-clear-btn';
      clearBtn.title = 'Hapus pilihan sekolah';
      clearBtn.setAttribute('aria-label', 'Hapus pilihan sekolah');
      clearBtn.textContent = '×';
      inputBox.appendChild(clearBtn);

      const menu = document.createElement('div');
      menu.className = 'school-autocomplete-dropdown';
      menu.setAttribute('role', 'listbox');
      wrap.appendChild(menu);
    }

    const menu = wrap.querySelector('.school-autocomplete-dropdown');
    const clearBtn = wrap.querySelector('.school-clear-btn');
    const icoLeft = wrap.querySelector('.school-input-ico');

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');

    let isOpen = false;
    let activeIdx = 0;
    let currentItems = [];
    let hasCustomOption = false;
    let currentRawQuery = '';
    let debounceTimer = null;
    let rpcTimer = null;
    let rpcSeq = 0;
    let lastRpcQuery = null;
    let lastRpcSchools = [];
    let closeTimer = null;

    const refreshIcon = () => {
      const hasVal = !!input.value.trim();
      wrap.classList.toggle('has-value', hasVal);
      if (icoLeft) {
        const want = hasVal ? 'school' : 'search';
        if (icoLeft.dataset.icon !== want) {
          icoLeft.dataset.icon = want;
          icoLeft.innerHTML = hasVal ? ICON_SCHOOL_SM_SVG : ICON_SEARCH_SVG;
        }
      }
    };

    const positionDropdown = () => {
      const rect = wrap.getBoundingClientRect();
      menu.style.left = '0px';
      menu.style.right = '0px';
      menu.style.width = '100%';
      menu.style.maxWidth = '100%';
      menu.style.transformOrigin = 'top center';
    };

    const openDropdown = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      positionDropdown();
      if (!isOpen) {
        menu.classList.remove('is-closing');
        menu.classList.add('is-visible');
        isOpen = true;
        wrap.classList.add('is-open');
        input.setAttribute('aria-expanded', 'true');
      }
    };

    const closeDropdown = () => {
      if (!isOpen && !menu.classList.contains('is-visible')) return;
      isOpen = false;
      wrap.classList.remove('is-open');
      input.setAttribute('aria-expanded', 'false');
      menu.classList.remove('is-visible');
      menu.classList.add('is-closing');
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(() => {
        menu.classList.remove('is-closing');
        closeTimer = null;
      }, 170);
    };

    const syncActiveHighlight = () => {
      const optionNodes = menu.querySelectorAll('[data-school-idx], [data-school-custom]');
      optionNodes.forEach((el, idx) => {
        el.classList.toggle('is-active', idx === activeIdx);
      });
      const activeItem = optionNodes[activeIdx];
      if (activeItem && typeof activeItem.scrollIntoView === 'function') {
        activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    };

    const renderMenu = (rpcSchoolsArg) => {
      const q = input.value.trim();
      currentRawQuery = q;
      const rpcList = Array.isArray(rpcSchoolsArg) ? rpcSchoolsArg : (lastRpcQuery === q ? lastRpcSchools : []);
      const res = search(q, { limit: searchLimit, popularLimit });
      const localItems = res.results || [];
      const seenKeys = new Set();
      const mergedItems = [];

      rpcList.forEach((rawName) => {
        const cleanName = normSchool(rawName);
        if (!isValidSchool(cleanName)) return;
        const k = cleanName.toLowerCase();
        if (seenKeys.has(k)) return;
        seenKeys.add(k);
        mergedItems.push({
          id: `rpc:${k}`,
          name: cleanName,
          city: '',
          cityLabel: 'Terdaftar di EkoPuncak',
          province: '',
          badgeOverride: 'EkoPuncak',
          fromRpc: true,
        });
      });

      localItems.forEach((item) => {
        const k = String(item.name || '').trim().toLowerCase();
        if (!k || seenKeys.has(k)) return;
        seenKeys.add(k);
        mergedItems.push(item);
      });

      currentItems = mergedItems;
      const normTyped = normSchool(q);
      const exactInMerged = mergedItems.some((it) => String(it.name || '').trim().toLowerCase() === normTyped.toLowerCase());
      hasCustomOption = isValidSchool(normTyped) && !res.exact && !exactInMerged;

      const totalOptions = currentItems.length + (hasCustomOption ? 1 : 0);
      if (activeIdx >= totalOptions) activeIdx = Math.max(0, totalOptions - 1);

      const hintHtml = !q
        ? '<div class="school-autocomplete-hint">Ketik untuk mencari nama sekolah...</div>'
        : '';

      const listHtml = currentItems.length
        ? currentItems.map((item, idx) => {
          const activeCls = idx === activeIdx ? 'is-active' : '';
          const locLine = item.fromRpc ? 'Terdaftar di EkoPuncak' : escHTML(formatLocationLine(item));
          const badgeText = escHTML(item.badgeOverride || shortProvince(item.province));
          return `
            <button type="button" class="school-option-item ${activeCls}" role="option" data-school-idx="${idx}">
              <span class="school-option-icon" aria-hidden="true">${ICON_SCHOOL_SVG}</span>
              <span class="school-option-text">
                <span class="school-option-name">${highlight(item.name, q)}</span>
                <span class="school-option-location">${locLine}</span>
              </span>
              <span class="school-option-badge">${badgeText}</span>
            </button>
          `;
        }).join('')
        : '<div class="school-autocomplete-empty">Sekolah belum ditemukan di daftar standar.</div>';

      const customIdx = currentItems.length;
      const customHtml = hasCustomOption
        ? `
          <button type="button" class="school-add-option ${activeIdx === customIdx ? 'is-active' : ''}" data-school-custom="1" style="white-space:normal;word-break:break-word;text-align:left">
            <span>Gunakan nama sekolah: "<b>${escHTML(normTyped)}</b>"</span>
          </button>
        `
        : '';

      menu.innerHTML = `
        ${hintHtml}
        <div class="school-dropdown-list">${listHtml}</div>
        ${customHtml}
      `;
    };

    const triggerRpcLookup = (query) => {
      if (!useRpcSuggestions) return;
      const h = getHelper();
      if (!h || typeof h.fetchSchoolSuggestions !== 'function') return;
      const mySeq = ++rpcSeq;
      const qClean = String(query || '').trim();
      h.fetchSchoolSuggestions(qClean, { limit: 10 }).then((res) => {
        if (mySeq !== rpcSeq) return;
        if (res && res.ok && Array.isArray(res.schools)) {
          lastRpcQuery = qClean;
          lastRpcSchools = res.schools;
          if (isOpen && input.value.trim() === qClean) {
            renderMenu(res.schools);
          }
        }
      }).catch(() => {});
    };

    const chooseEntry = (entry, isNewCustom = false) => {
      if (!entry) return;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      if (rpcTimer) {
        clearTimeout(rpcTimer);
        rpcTimer = null;
      }
      input.value = normSchool(entry.name);
      input.dataset.schoolProvince = entry.province || '';
      input.dataset.schoolCity = entry.city || '';
      refreshIcon();
      closeDropdown();
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (typeof opts.onSelect === 'function') opts.onSelect(entry, isNewCustom);
      if (isNewCustom && EK.u && typeof EK.u.toast === 'function') {
        EK.u.toast(`Sekolah "${input.value}" Terdaftar!`, {
          type: 'success',
          sub: 'Tersimpan di database sekolah EkoPuncak.',
          duration: 2000,
        });
      }
    };

    const chooseCustomText = (rawText) => {
      const clean = normSchool(rawText);
      if (!isValidSchool(clean)) return;
      // Simpan hanya pada input profil akun user tanpa menulis ke tabel master sekolah publik
      chooseEntry({ name: clean, province: '', city: '', custom: true }, false);
    };

    input.addEventListener('focus', () => {
      activeIdx = 0;
      renderMenu();
      openDropdown();
      triggerRpcLookup(input.value.trim());
    });

    input.addEventListener('input', () => {
      activeIdx = 0;
      refreshIcon();
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        debounceTimer = null;
        renderMenu();
        openDropdown();
      }, debounceMs);
      if (rpcTimer) clearTimeout(rpcTimer);
      rpcTimer = setTimeout(() => {
        rpcTimer = null;
        triggerRpcLookup(input.value.trim());
      }, rpcDebounceMs);
    });

    input.addEventListener('blur', () => {
      if (opts.normalizeOnBlur === false) return;
      const val = input.value.trim();
      if (val && isValidSchool(val)) {
        input.value = normSchool(val);
        refreshIcon();
      }
    });

    input.addEventListener('keydown', (e) => {
      const total = currentItems.length + (hasCustomOption ? 1 : 0);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen) {
          activeIdx = 0;
          renderMenu();
          openDropdown();
          return;
        }
        if (total > 0) {
          activeIdx = (activeIdx + 1) % total;
          syncActiveHighlight();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen) {
          activeIdx = 0;
          renderMenu();
          openDropdown();
          return;
        }
        if (total > 0) {
          activeIdx = (activeIdx - 1 + total) % total;
          syncActiveHighlight();
        }
      } else if (e.key === 'Enter' && isOpen) {
        if (total > 0) {
          e.preventDefault();
          if (activeIdx < currentItems.length) {
            chooseEntry(currentItems[activeIdx], false);
          } else if (hasCustomOption) {
            chooseCustomText(currentRawQuery);
          }
        }
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeDropdown();
      }
    });

    menu.addEventListener('mousedown', (e) => {
      /* Cegah blur input & dropdown tertutup saat klik / drag scrollbar */
      e.preventDefault();
      const itemBtn = e.target.closest('[data-school-idx]');
      if (itemBtn) {
        const idx = Number(itemBtn.dataset.schoolIdx);
        if (currentItems[idx]) chooseEntry(currentItems[idx], false);
        return;
      }
      const customBtn = e.target.closest('[data-school-custom]');
      if (customBtn) {
        chooseCustomText(currentRawQuery);
      }
    });

    clearBtn?.addEventListener('mousedown', (e) => {
      e.preventDefault();
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      input.value = '';
      refreshIcon();
      activeIdx = 0;
      renderMenu();
      openDropdown();
      input.focus();
    });

    document.addEventListener('mousedown', (e) => {
      if (isOpen && !wrap.contains(e.target)) {
        closeDropdown();
      }
    });

    window.addEventListener('resize', () => {
      if (isOpen) positionDropdown();
    }, { passive: true });

    refreshIcon();
    return { wrap, input, menu, refresh: renderMenu, close: closeDropdown };
  }

  // 9. Ekspor
  loadCustom();

  EK.schools = {
    REGIONS,
    provinces: REGIONS.map((r) => r[0]),
    cities,
    curated,
    get custom() { return custom.slice(); },
    normalize,
    canonical,
    search,
    popular,
    highlight,
    guessCity,
    isKnown,
    addCustom,
    syncFromCloud,
    schoolType,
    TYPE_LABEL,
    PROVINCE_SHORT,
    shortProvince,
    attachCombobox,
    stats() {
      return {
        provinces: REGIONS.length,
        kota: cities.filter((c) => c.type === 'kota').length,
        kabupaten: cities.filter((c) => c.type === 'kab').length,
        curated: curated.length,
        custom: custom.length,
        generatable: cities.reduce((n, c) => n + c.maxSman + c.maxMan, 0),
      };
    },
  };
})();
