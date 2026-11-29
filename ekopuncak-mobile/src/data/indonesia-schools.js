/* Auto-ported from src/data/indonesia-schools.js: 38 Provinces, Curated Schools, Dynamic Pattern Engine & Cloud Sync */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, TABLES } from '../config/supabase-mobile';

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

  /* ------------------------------------------------------------------------
     2. Normalisasi & kanonisasi teks
     ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
     3. Bangun indeks wilayah
     ------------------------------------------------------------------------ */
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

  /* ------------------------------------------------------------------------
     4. SMA / MA kurasi populer se-Indonesia
     ------------------------------------------------------------------------ */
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


const LS_KEY = 'ekopuncak-custom-schools-v1';
let custom = [];

export async function loadCustomSchools() {
  try {
    const rawStr = await AsyncStorage.getItem(LS_KEY);
    const raw = rawStr ? JSON.parse(rawStr) : [];
    custom = (Array.isArray(raw) ? raw : [])
      .filter((x) => x && x.name)
      .map((x) => {
        const city = guessCity(x.name) || resolveCity(x.cityRef);
        return makeEntry(x.name, city, 'custom', { cityName: x.city || '', province: x.province || '' });
      });
  } catch (e) {
    custom = [];
  }
  return custom;
}

async function saveCustom() {
  try {
    await AsyncStorage.setItem(
      LS_KEY,
      JSON.stringify(custom.map((c) => ({ name: c.name, city: c.city, province: c.province })))
    );
  } catch (e) {}
}

function guessCity(name) {
  const toks = normalize(name).split(' ');
  for (let len = Math.min(4, toks.length); len >= 1; len -= 1) {
    const tail = toks.slice(-len).join(' ');
    const hit = citiesByPopularity.find((c) => c.key === tail);
    if (hit) return hit;
  }
  return null;
}

  /* ------------------------------------------------------------------------
     6. Dynamic Pattern Engine + pencarian berperingkat
     ------------------------------------------------------------------------ */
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


export async function syncSchoolsFromCloud() {
  try {
    const { data, error } = await supabase
      .from(TABLES.schoolsRegistry)
      .select('name,city,province')
      .order('created_at', { ascending: false })
      .limit(2000);
    if (error || !Array.isArray(data)) return 0;
    let added = 0;
    data.forEach((r) => {
      if (!r || !r.name) return;
      const key = canonical(r.name);
      if (custom.some((c) => c.key === key) || curated.some((c) => c.key === key)) return;
      custom.push(makeEntry(r.name, guessCity(r.name), 'custom', { cityName: r.city || '', province: r.province || '' }));
      added += 1;
    });
    if (added) await saveCustom();
    return added;
  } catch (e) {
    return 0;
  }
}

export async function addCustomSchool(rawName, createdBy = null) {
  const name = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  if (name.length < 3) return { ok: false, error: 'Nama sekolah terlalu pendek.' };
  const key = canonical(name);
  let entry = custom.find((c) => c.key === key);
  if (!entry) {
    const city = guessCity(name);
    entry = makeEntry(name, city, 'custom');
    custom.unshift(entry);
    await saveCustom();
  }
  try {
    await supabase.from(TABLES.schoolsRegistry).upsert(
      {
        name: entry.name,
        name_key: entry.key,
        city: entry.city || null,
        province: entry.province || null,
        created_by: createdBy || null,
      },
      { onConflict: 'name_key' }
    );
  } catch (e) {}
  return { ok: true, entry };
}

export function formatSchoolLocation(item) {
  const cityLabel = item?.cityLabel || item?.city || '';
  const prov = item?.province || '';
  if (cityLabel && prov && cityLabel.toLowerCase() !== prov.toLowerCase()) {
    return `${cityLabel}, ${prov}`;
  }
  return cityLabel || prov || 'Indonesia';
}

export function searchSchools(query, opts = {}) {
  return search(query, opts);
}

export function popularSchools(limit = 50) {
  return popular(limit);
}

export { shortProvince, canonical };
