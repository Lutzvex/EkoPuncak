// Naskah Cerita Progresif Maskot Raka (20 Level + 1 Rahasia, 57 Gunung, 365 Pos)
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
    if (lv <= 8) return 'casual';
    if (lv <= 15) return 'global';
    return 'epic';
  }

  function maxOxygenForLevel(level) {
    const lv = Number(level) || 1;
    if (lv <= 8) return 4;
    if (lv <= 15) return 3;
    return 2;
  }

  function bgmZoneForLevel(level) {
    const lv = Number(level) || 1;
    if (lv <= 8) return 'bgm_zone_1';
    if (lv <= 15) return 'bgm_zone_2';
    return 'bgm_zone_3';
  }

  const LEVEL_INTRO_STORIES = Object.freeze({
    "1": {
      "badge": "Lv. 1 • Langkah Pertama",
      "title": "Selamat Datang di Basecamp Ekspedisi!",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Halo pendaki! Kenalin, aku Raka. Pemanasan pertama kita mulai dari Mount Wycheproof (148 mdpl), gunung resmi terkecil di dunia."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Pas banget buat mulai pelan sebelum naik ke gunung tinggi, Ka."
        },
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Benar! Kamu punya 4 Pos dan 4 tabung Oksigen. Mari bangun fondasi konsep dasar ekonomi dari langkah pertama."
        }
      ]
    },
    "2": {
      "badge": "Lv. 2 • Bukit & Danau Nusantara",
      "title": "Dari Gunung Purba hingga Danau Tiga Warna",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Level 2 terbuka! Kita menyambangi Nglanggeran di Yogyakarta, Kelimutu di Flores, dan Andong di Magelang."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Rutenya lintas pulau ya, Ka. Soalnya masih di level dasar?"
        },
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Betul, masih fokus pada C2 dasar dengan 5 soal per Pos. Baca kata kunci tiap kasus dengan tenang."
        }
      ]
    },
    "3": {
      "badge": "Lv. 3 • Kaldera & Hutan Pasundan",
      "title": "Menyusuri Kawah Pasundan sampai Tengger",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Selamat datang di Level 3: Tangkuban Perahu, Salak, dan lautan pasir Gunung Bromo."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Di sini kita mulai banyak membahas pelaku ekonomi dan mekanisme pasar ya?"
        },
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Tepat sekali. Jaga akurasi agar kamu bisa mengoleksi 3 bintang sekaligus di setiap gunung."
        }
      ]
    },
    "4": {
      "badge": "Lv. 4 • Kawah & Sabana Jawa",
      "title": "Pendakian 5 Pos dari Ijen ke Papandayan",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Mulai Level 4, rute naik menjadi 5 Pos per gunung: Ijen, Prau, dan Papandayan."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Wah, Kawah Ijen dan sunrise Prau termasuk rute favorit pendaki!"
        },
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Oksigen masih 4 tabung, tetapi soal penerapan rumus C2-C3 mulai hadir. Siapkan catatan hitungmu."
        }
      ]
    },
    "5": {
      "badge": "Lv. 5 • Jalur Vulkanik Jawa",
      "title": "Menapaki Kerucut Vulkanik Pulau Jawa",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Udara makin dingin di Cikuray, Merapi, dan Gunung Gede."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Materinya sudah masuk perbankan, perpajakan, dan ekonomi digital ya, Ka?"
        },
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Ya! Cermati setiap satuan angka dan istilah lembaga keuangan supaya tidak tertukar."
        }
      ]
    },
    "6": {
      "badge": "Lv. 6 • Atap Barat & Bali",
      "title": "Menembus Ketinggian 3.000 Meter Pertama",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Selamat menembus 3.000 mdpl! Kita mendaki Gunung Agung di Bali, Ciremai di Jawa Barat, dan sabana Merbabu."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Ketinggiannya mulai terasa, soal C3 juga makin menantang."
        },
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Fokus pada pola hubungan antarvariabel. Kalau bingung, cek kembali rumus inti sebelum memilih jawaban."
        }
      ]
    },
    "7": {
      "badge": "Lv. 7 • Tiga Puncak Jawa Tengah",
      "title": "Enam Soal per Pos di Sindoro, Lawu & Sumbing",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Tiga puncak legendaris Jawa Tengah menanti: Sindoro, Lawu, dan Sumbing."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Mulai Level 7, tiap Pos berisi 6 soal ya, Ka?"
        },
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Betul, pas 2 Buku Paket, 2 Arsip Internet, dan 2 Adaptif AI di setiap Pos. Ritme latihanmu bakal makin seimbang."
        }
      ]
    },
    "8": {
      "badge": "Lv. 8 • Atap Nusantara",
      "title": "Rute 6 Pos Menuju Puncak Jawa & Sulawesi",
      "tone": "casual",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kamu tiba di Atap Nusantara: Slamet, Latimojong di Sulawesi, dan Puncak Mahameru Semeru!"
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Enam Pos di tiap gunung! Ini ujian ketahanan terakhir sebelum naik ke 3 tabung Oksigen."
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Tunjukkan penguasaan kurva, pendapatan nasional, dan laporan keuanganmu di level penutup zona pemula-menengah ini."
        }
      ]
    },
    "9": {
      "badge": "Lv. 9 • Ikon Nusantara & Jepang",
      "title": "Melintasi Lautan dengan 3 Tabung Oksigen",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Luar biasa! Kamu masuk zona global: Rinjani, Gunung Fuji di Jepang, dan Kerinci di Sumatra."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Tabung Oksigen turun jadi 3 di tiap Pos, artinya harus makin teliti."
        },
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Benar. Soal C3-C4 mulai menguji perbandingan kebijakan dan perhitungan bertahap."
        }
      ]
    },
    "10": {
      "badge": "Lv. 10 • Puncak Asia & Pasifik",
      "title": "Menembus 4.000 Meter di Asia & Pasifik",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Level 10 membawa kita ke Yu Shan di Taiwan, Kinabalu di Malaysia, dan Mauna Kea di Hawaii."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Separuh jalan dari 20 Level! Materi pasar modal dan persediaan makin seru di sini."
        },
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Jaga konsistensimu. Setelah 4.200 meter, jalur bersalju Amerika dan Eropa menanti."
        }
      ]
    },
    "11": {
      "badge": "Lv. 11 • Tebing Salju & Alpen",
      "title": "Uji Nalar Analisis C4 di Medan Salju",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Pasang crampon! Kita menapaki Mount Rainier, Mount Whitney, dan piramida batu Matterhorn."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Di sini soal analisis C4 mulai mendominasi ya, Ka?"
        },
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Ya. Baca tabel, grafik, dan pernyataan Benar/Salah satu per satu secara mandiri."
        }
      ]
    },
    "12": {
      "badge": "Lv. 12 • Puncak Gletser Dunia",
      "title": "Tujuh Pos Lintas Alpen, Papua & Antarktika",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Ekspedisi melebar ke 7 Pos per gunung: Mont Blanc, Puncak Jaya (Carstensz), dan Mount Vinson di Antarktika."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Tiga wilayah gletser paling ekstrem di dunia dalam satu level!"
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Pertahankan ketenanganmu saat menghitung kurs valas, biaya produksi, dan rasio keuangan."
        }
      ]
    },
    "13": {
      "badge": "Lv. 13 • Kaukasus & Sabana Afrika",
      "title": "Melampaui 5.000 Meter Lintas Benua",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Selamat menembus ketinggian 5.000 meter! Kazbek, Mount Kenya, dan Damavand menanti."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Semakin tinggi, kaitan antarkonsep makro dan mikro makin rapat ya."
        },
        {
          "speaker": "raka",
          "pose": "pose_wave",
          "text": "Betul. Jangan terburu-buru; satu langkah analisis yang tepat lebih berharga daripada menebak cepat."
        }
      ]
    },
    "14": {
      "badge": "Lv. 14 • Seven Summits Dunia",
      "title": "Tiga Raksasa Benua: Elbrus, Kilimanjaro & Logan",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kamu resmi berada di liga Seven Summits: Mount Elbrus, Kilimanjaro, dan Mount Logan di Kanada."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Sebentar lagi kita masuk ketinggian di atas 6.000 meter!"
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Mantapkan semua konsep C4 di sini sebelum jumlah soal naik menjadi 7 per Pos di Level 15."
        }
      ]
    },
    "15": {
      "badge": "Lv. 15 • Kutub Utara & Ekuator",
      "title": "Tujuh Soal HOTS di Alaska & Andes",
      "tone": "global",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Mulai Level 15, setiap Pos berisi 7 soal HOTS sulit: Denali di Alaska, Chimborazo di Ekuador, dan Huascaran di Peru."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Oksigen masih 3 tabung, jadi ini kesempatan terakhir mengasah akurasi sebelum masuk zona 2 oksigen."
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Manfaatkan dengan baik. Tunjukkan ketajaman analisismu di ketinggian 6.000 meter!"
        }
      ]
    },
    "16": {
      "badge": "Lv. 16 • Raksasa Andes & Pamir",
      "title": "Zona Oksigen Tipis: 8 Pos & 2 Tabung O2",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Angin tipis menyapa di atas 6.800 meter. Ojos del Salado, Aconcagua, dan Lenin Peak membuka fase 8 Pos dengan hanya 2 tabung Oksigen."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Hanya boleh salah satu kali per Pos. Artinya setiap soal harus dibedah tuntas."
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Tepat sekali. Baca data, rumus, dan asumsi kasus dengan presisi bedah."
        }
      ]
    },
    "17": {
      "badge": "Lv. 17 • Gerbang Himalaya 8.000 m",
      "title": "Menembus 8.000 Meter dengan Standar OSN & TKA",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Inilah Gerbang 8.000 meter: Jengish Chokusu, Shishapangma, dan Annapurna I."
        },
        {
          "speaker": "user",
          "pose": "pose_think",
          "text": "Mulai di sini arsip soal OSN-K dan TKA Ekonomi tingkat lanjut mulai masuk ya, Ka?"
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Ya! Khusus Kelas 10-11 ada soal asli OSN-K, sedangkan Kelas 12 menghadapi simulasi TKA dan Seleksi Mandiri PTN."
        }
      ]
    },
    "18": {
      "badge": "Lv. 18 • Delapan Ribu Meter",
      "title": "Tiga Puncak Delapan Ribu Meter: Nanga Parbat, Manaslu & Cho Oyu",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Udara makin tipis di atas 8.100 meter. Nanga Parbat, Manaslu, dan Cho Oyu menguji ketahanan logika C5 tingkat tinggi."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Soal OSN-P dan TKA ekstrem sudah menanti di setiap Pos!"
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Tetap tenang, periksa setiap angka dan kurva, lalu tumbangkan ketiga raksasa ini satu per satu."
        }
      ]
    },
    "19": {
      "badge": "Lv. 19 • Zona Kematian 8.400+ m",
      "title": "Sembilan Pos Death Zone: Makalu, Lhotse & K2",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_think",
          "text": "Selamat datang di Zona Kematian 8.400+ meter: Makalu, Lhotse, dan K2 dengan 9 Pos berantai di setiap gunung."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "K2 terkenal sebagai ujian paling teknis di Bumi, tetapi kita sudah sejauh ini."
        },
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tuntaskan tiga raksasa ini, maka hanya satu puncak tertinggi di Bumi yang tersisa di hadapanmu."
        }
      ]
    },
    "20": {
      "badge": "Lv. 20 • Atap Dunia",
      "title": "FINAL BOSS BUMI: MOUNT EVEREST (8.849 mdpl)",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Inilah momen yang kita tuju sejak 148 mdpl. Di depanmu berdiri Mount Everest dengan 10 Pos pembuktian Master Ekonomi."
        },
        {
          "speaker": "user",
          "pose": "pose_ready",
          "text": "Dari Wycheproof sampai 8.849 mdpl. Mari tancapkan bendera di Atap Dunia!"
        },
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kerahkan seluruh penguasaan mikro, makro, dan akuntansimu. Taklukkan Everest untuk membuka koordinat rahasia di Mars!"
        }
      ]
    },
    "21": {
      "badge": "Lv. ★ • Puncak Rahasia Mars",
      "title": "MISI ANTARIKSA: OLYMPUS MONS (21.900 m)",
      "tone": "epic",
      "lines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Koordinat rahasia terbuka! Everest sudah di bawah kakimu, kini kita mendarat di Olympus Mons (21.900 m), gunung tertinggi di Tata Surya."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Dua belas Pos di Planet Mars dengan soal C6 OSN dan TKA!"
        },
        {
          "speaker": "raka",
          "pose": "pose_ready",
          "text": "Di sinilah para Legenda Olympus ditempa. Taklukkan seluruh pos dan klaim kostum Astronot Puncak eksklusifmu."
        }
      ]
    }
  });

  const MOUNTAIN_STORIES = Object.freeze({
    "wycheproof": {
      "fact": "Mount Wycheproof (148 mdpl) di Victoria, Australia tercatat sebagai gunung resmi terkecil di dunia dan hanya menjulang sekitar 43 meter di atas kota di kakinya.",
      "econLink": "Langkah pertama yang kecil dengan biaya peluang rendah justru menghasilkan efek majemuk paling kuat saat membangun kebiasaan belajar ekonomi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak pertamamu resmi tuntas! Wycheproof memang cuma setinggi bukit kecil, tetapi fondasi konsep dasar yang rapi akan menopang seluruh perjalananmu."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Stempel pertama di Paspor Puncak langsung masuk koleksi!"
        }
      ],
      "posTips": [
        "Gerbang Kota Wycheproof (Pos 1/4): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Lereng Granit Selatan (93 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Batu Pandang Victoria: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Puncak Mount Wycheproof (148 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "nglanggeran": {
      "fact": "Gunung Api Purba Nglanggeran (700 mdpl) di Gunungkidul berusia lebih dari 60 juta tahun dan dikelola warga desa menjadi destinasi wisata edukasi.",
      "econLink": "Pengelolaan desa wisata oleh warga lokal menunjukkan bagaimana pemberdayaan UMKM meningkatkan nilai tambah ekonomi daerah.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Dari puncak batu purba Nglanggeran, warga sekitar membuktikan aset alam dapat diolah menjadi sumber pendapatan yang lestari."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kalung Kompas ikut terbuka. Lanjut ke Flores!"
        }
      ],
      "posTips": [
        "Pendopo Kalisong (306 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Song Gudel: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Lorong Sumpitan (Pos 3/4): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Puncak Gedhe Nglanggeran (700 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kelimutu": {
      "fact": "Gunung Kelimutu (1.639 mdpl) di Ende, NTT memiliki tiga danau kawah (Tiwu Ata Mbupu, Tiwu Nuwa Muri Koo Fai, dan Tiwu Ata Polo) yang warnanya dapat berubah akibat mineral vulkanik.",
      "econLink": "Keunikan alam Kelimutu menjadi daya tarik pariwisata Flores yang menggerakkan rantai pasok penginapan, transportasi, dan tenun ikat lokal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tiga danau Kelimutu terlihat jelas dari titik pandang puncak. Sama seperti warna danau yang dipengaruhi faktor mineral, harga pasar juga bergerak karena banyak determinan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Pemandangannya luar biasa, dan konsep dasarku makin mantap."
        }
      ],
      "posTips": [
        "Melintasi Gerbang Moni: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Jalur Hutan Cemara (Pos 2/4): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Balkon Tiwu Ata Mbupu: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Puncak Kelimutu (1.639 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "andong": {
      "fact": "Gunung Andong (1.726 mdpl) di Magelang berbentuk perisai dengan empat puncak berjajar dan terkenal ramah bagi pendaki pemula.",
      "econLink": "Tarif basecamp, warung puncak, dan jasa ojek lokal di kaki Andong memperlihatkan interaksi langsung antara produsen jasa dan konsumen.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Punggungan hijau Andong berhasil kamu lintasi dengan mulus. Level 2 selesai, saatnya menuju kaldera Pasundan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kemeja Flanel terbuka. Siap masuk Level 3!"
        }
      ],
      "posTips": [
        "Basecamp Sawit (Pos 1/4): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Pos 1 Hutan Pinus: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Mata Air Watu Pocong: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Alap-Alap Andong (1.726 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "tangkuban_perahu": {
      "fact": "Gunung Tangkuban Perahu (2.084 mdpl) memiliki beberapa kawah aktif yang mudah diakses, termasuk Kawah Ratu, Kawah Upas, dan Kawah Domas.",
      "econLink": "Fluktuasi tiket dan okupansi wisata akhir pekan di Lembang memberi gambaran nyata tentang elastisitas permintaan musiman.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Asap belerang Kawah Ratu menyambut di puncak. Kamu sudah membaca pola interaksi pasar dengan sangat rapi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Lanyard Pelajar masuk koleksi, lanjut ke Gunung Salak!"
        }
      ],
      "posTips": [
        "Mendaki Gerbang Cikole: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Jalur Kawah Domas: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Tepi Kawah Upas, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Bibir Kawah Ratu (2.084 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "salak": {
      "fact": "Gunung Salak (2.211 mdpl) memiliki curah hujan sangat tinggi dan menjadi bagian dari Taman Nasional Gunung Halimun Salak serta sumber energi panas bumi.",
      "econLink": "Pembangkit listrik tenaga panas bumi (PLTP) di lereng Salak adalah contoh pemanfaatan sumber daya alam terbarukan dalam produksi energi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kabut rimba Salak tidak membuat fokusmu goyah. Di Puncak Manik ini pemahamanmu tentang pelaku ekonomi makin solid."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Headphone Emerald berhasil diklaim. Sekarang waktunya ke Bromo!"
        }
      ],
      "posTips": [
        "Pos Cidahu: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Kawah Ratu Salak, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Bajuri Camp (1.797 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Puncak Manik Salak (2.211 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "bromo": {
      "fact": "Gunung Bromo (2.329 mdpl) dikelilingi Lautan Pasir Tengger seluas sekitar 10 km persegi dengan ratusan armada jeep wisata setiap fajar.",
      "econLink": "Saat musim liburan, lonjakan permintaan sewa jeep mendorong tarif naik, memberi ilustrasi langsung mekanisme permintaan dan penawaran.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Fajar Bromo menyapa dari bibir kawah. Antrean jeep di bawah sana persis seperti kurva permintaan yang bergeser ke kanan saat libur panjang."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Topi Rimba terbuka dan Level 3 selesai!"
        }
      ],
      "posTips": [
        "Di Cemoro Lawang, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Lautan Pasir Tengger (1.456 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Pura Luhur Poten: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Bibir Kawah Bromo (2.329 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "ijen": {
      "fact": "Kawah Ijen (2.386 mdpl) di perbatasan Banyuwangi dan Bondowoso adalah danau kawah asam terbesar di dunia dengan gas belerang yang menyala biru di malam hari.",
      "econLink": "Penambangan belerang tradisional di Ijen menggambarkan konsep faktor produksi tenaga kerja, risiko kerja, dan produktivitas marjinal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Cahaya fajar memantul di danau toska Kawah Ijen. Rute 5 Pos pertamamu tuntas dengan perhitungan yang jernih."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Sunglasses Emerald resmi didapat. Berikutnya Gunung Prau!"
        }
      ],
      "posTips": [
        "Paltuding Basecamp (955 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Pos Bundar: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Pos Penimbangan Belerang: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Bibir Kawah Ijen: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Puncak Kawah Ijen (2.386 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "prau": {
      "fact": "Gunung Prau (2.565 mdpl) di Dataran Tinggi Dieng menyuguhkan panorama sejajar Sindoro, Sumbing, Merbabu, dan Merapi dari satu padang sabana.",
      "econLink": "Dataran Tinggi Dieng adalah sentra kentang nasional yang menunjukkan spesialisasi produksi berdasarkan keunggulan komparatif iklim sejuk.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Golden sunrise Prau terbuka lebar. Petani kentang Dieng di lereng bawah memberi contoh nyata spesialisasi wilayah dalam ekonomi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Termos Pendaki terbuka. Lanjut ke Gunung Papandayan!"
        }
      ],
      "posTips": [
        "Mendekati puncak di Basecamp Patak Banteng: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Pos 1 Sikut Dewo: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Pos 2 Canggal Walangan: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Pos 3 Bukit Teletubbies (Pos 4/5): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Gunung Prau (2.565 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "papandayan": {
      "fact": "Gunung Papandayan (2.665 mdpl) di Garut terkenal dengan Kawah Baru, kawasan Hutan Mati, dan padang edelweiss Tegal Alun.",
      "econLink": "Sumber daya alam mentah seperti belerang membutuhkan proses pengolahan agar memiliki nilai guna bentuk dan nilai jual lebih tinggi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Hutan Mati dan Tegal Alun berhasil kamu lewati. Seperti bahan mentah yang diolah, penguasaan materimu makin bernilai guna tinggi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Jaket Fleece Krem sudah terbuka dan Level 4 tuntas!"
        }
      ],
      "posTips": [
        "Camp David Garut: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Kawah Baru: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Pondok Saladah (Pos 3/5): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Hutan Mati (2.265 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Puncak Tegal Alun (2.665 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "cikuray": {
      "fact": "Gunung Cikuray (2.821 mdpl) adalah gunung tertinggi keempat di Jawa Barat dan terkenal dengan tanjakan lurus tanpa sumber air di jalur utamanya.",
      "econLink": "Perbekalan air yang harus dibawa sejak basecamp Cikuray adalah contoh nyata perencanaan alokasi sumber daya terbatas di bawah kendala.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tanjakan curam Cikuray terbayar oleh lautan awan 360 derajat. Disiplin mengelola logistik sangat mirip disiplin menyusun anggaran."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Jaket Denim Kasual terbuka. Berikutnya Gunung Merapi!"
        }
      ],
      "posTips": [
        "Bibir puncak di Pemancar Cilawu: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Pos 2 Kebun Teh (Pos 2/5): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Pos 4 Hutan Lumut (1.975 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Pos 6 Punggungan Curam: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Puncak Gunung Cikuray (2.821 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "merapi": {
      "fact": "Gunung Merapi (2.930 mdpl) memiliki siklus erupsi yang menyuburkan tanah vulkanik di sekitar Sleman, Magelang, Boyolali, dan Klaten.",
      "econLink": "Abu vulkanik membawa risiko jangka pendek bagi ekonomi lokal sekaligus menciptakan kesuburan tanah jangka panjang, contoh trade-off risiko dan imbal hasil.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Melewati Pasar Bubrah hingga Puncak Merapi butuh kewaspadaan tinggi, persis seperti mengawasi stabilitas lembaga keuangan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Syal Rajut Maroon berhasil diraih. Lanjut ke Gunung Gede!"
        }
      ],
      "posTips": [
        "New Selo Basecamp (Pos 1/5): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Pos 1 Watu Belah (1.612 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Pos 2 Batu Tulis: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Pasar Bubrah (Pos 4/5): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Puncak Garuda Merapi (2.930 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "gede": {
      "fact": "Gunung Gede (2.958 mdpl) memiliki padang savana Alun-alun Suryakencana seluas 50 hektare yang menjadi kawasan konservasi edelweiss Jawa.",
      "econLink": "Konservasi taman nasional mencerminkan prinsip pembangunan berkelanjutan agar pertumbuhan ekonomi tidak merusak modal alam generasi mendatang.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Alun-alun Suryakencana terbentang luas di bawah kakimu. Pertumbuhan ekonomi yang sehat selalu menjaga daya dukung lingkungannya."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Trekking Poles masuk koleksi dan Level 5 tuntas!"
        }
      ],
      "posTips": [
        "Pos Cibodas (1.184 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Air Terjun Cibeureum: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Kandang Batu (Pos 3/5): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Kandang Badak: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Puncak Gunung Gede (2.958 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "agung": {
      "fact": "Gunung Agung (3.031 mdpl) adalah titik tertinggi di Pulau Bali dan menjadi pusat orientasi budaya serta irigasi subak masyarakat Karangasem.",
      "econLink": "Sistem irigasi subak di lereng Bali adalah contoh klasik pengelolaan sumber daya bersama (common-pool resources) berbasis kelembagaan lokal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kamu baru saja menembus angka 3.000 meter pertama di Puncak Gunung Agung. Penguasaan konsep badan usaha dan manajemenmu mulai teruji."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Batik Nusantara Hijau terbuka! Siap terbang ke Ciremai."
        }
      ],
      "posTips": [
        "Melintasi Pura Pasar Agung: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Pos 1 Hutan Cemara (Pos 2/5): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Pos 2 Batas Vegetasi: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Punggungan Batu Lava: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Gunung Agung (3.031 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "ciremai": {
      "fact": "Gunung Ciremai (3.078 mdpl) adalah gunung berapi kerucut tunggal tertinggi di Jawa Barat dengan kaldera ganda di puncaknya.",
      "econLink": "Wilayah kaki Ciremai memasok air bersih bagi jutaan warga Cirebon dan Kuningan, menggambarkan eksternalitas positif dari hutan lindung.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Atap Jawa Barat berhasil kamu capai. Analisis manajemen dan kebijakan proteksi perdaganganmu makin terarah."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Baret Maroon terbuka. Tinggal Merbabu untuk menutup Level 6."
        }
      ],
      "posTips": [
        "Basecamp Palutungan (Pos 1/5): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Pos Cigowong: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Pos Pangguyangan Badak: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Pos Sanghyang Ropoh, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Puncak Gunung Ciremai (3.078 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "merbabu": {
      "fact": "Gunung Merbabu (3.145 mdpl) tersohor dengan sabana luas bertingkat dan puncak tertinggi Kenteng Songo serta Triangulasi.",
      "econLink": "Seperti jalur sabana Merbabu yang naik turun, siklus bisnis dalam ekonomi juga melewati fase ekspansi, puncak, kontraksi, dan pemulihan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Sabana Merbabu dan Kenteng Songo resmi di bawah kakimu. Mulai Level 7, jumlah soal tiap Pos naik menjadi 6."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Latar Hutan Pinus Kabut terbuka. Siap masuk Tiga Puncak Jawa Tengah!"
        }
      ],
      "posTips": [
        "Mendaki Basecamp Selo: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Pos 2 Pandean: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Pos 3 Batu Tulis, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Sabana 1 & Sabana 2 (2.673 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Puncak Kenteng Songo (3.145 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "sindoro": {
      "fact": "Gunung Sindoro (3.153 mdpl) berdiri berhadapan dengan Gunung Sumbing di koridor Temanggung dan Wonosobo, daerah sentra kopi dan tembakau dataran tinggi.",
      "econLink": "Kopi arabika lereng Sindoro yang menembus pasar ekspor menunjukkan bagaimana diferensiasi mutu menaikkan harga jual petani.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Sunrise Camp sampai bibir kawah Sindoro tuntas dengan 6 soal per Pos. Ketajaman hitungmu mulai terlihat konsisten."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Varsity Mint terbuka! Selanjutnya menuju Gunung Lawu."
        }
      ],
      "posTips": [
        "Basecamp Kledung: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Pos 1 Watu Gede, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Pos 3 Sunrise Camp (2.207 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Batu Tatah: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Puncak Kawah Sindoro (3.153 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "lawu": {
      "fact": "Gunung Lawu (3.265 mdpl) dikenal dengan jalur batu tertata dari Cemoro Sewu serta warung Mbok Yem dekat Puncak Hargo Dumilah.",
      "econLink": "Harga seporsi nasi pecel di ketinggian 3.150 meter lebih tinggi daripada di kota karena biaya angkut logistik masuk ke dalam biaya produksi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Hargo Dumilah tertaklukkan. Harga makanan di atas gunung menjadi pengingat konkret mengapa biaya distribusi memengaruhi harga keseimbangan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Buku Ekonomi & Kalkulator terbuka. Tinggal Sumbing di Level 7!"
        }
      ],
      "posTips": [
        "Di Cemoro Sewu, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Pos 2 Watu Jago (1.796 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Pos 4 Watu Kapur: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Sendang Drajat: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Puncak Hargo Dumilah (3.265 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "sumbing": {
      "fact": "Gunung Sumbing (3.371 mdpl) memiliki dua puncak utama, Puncak Sejati dan Puncak Rajawali, serta jalur berbatu terjal menjelang kaldera.",
      "econLink": "Dua puncak yang terpisah di Sumbing mengingatkan pentingnya membedakan dua variabel yang sering tertukar, seperti perubahan harga vs pergeseran kurva.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tiga Puncak Jawa Tengah resmi tuntas. Puncak Sejati Sumbing mengantarmu naik ke Atap Nusantara dengan 6 Pos per gunung."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Bomber Charcoal terbuka. Siap masuk Level 8!"
        }
      ],
      "posTips": [
        "Basecamp Garung (1.349 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Pos 1 Malim: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Pos 3 Pestan: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Pasar Watu: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Puncak Sejati Sumbing (3.371 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "slamet": {
      "fact": "Gunung Slamet (3.428 mdpl) adalah gunung tunggal tertinggi di Jawa Tengah yang melintasi lima kabupaten sekaligus.",
      "econLink": "Lima kabupaten di sekitar Slamet membentuk koridor logistik tengah Jawa, di mana kelancaran distribusi menentukan stabilitas harga pangan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Atap Jawa Tengah selesai dengan 6 Pos tuntas. Jaket Gunung Emerald kini resmi masuk koleksimu."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Enam Pos bikin ritme belajarku makin teruji. Lanjut ke Sulawesi!"
        }
      ],
      "posTips": [
        "Mendekati puncak di Basecamp Bambangan: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Pos 2 Walang: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Pos 4 Samarantu: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Pos 7 Samyang Kendit (Pos 4/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Pos 9 Plawangan (3.000 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Puncak Surono Slamet (3.428 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "latimojong": {
      "fact": "Pegunungan Latimojong di Enrekang, Sulawesi Selatan berpuncak di Rantemario (3.478 mdpl) dan termasuk dalam Seven Summits Indonesia.",
      "econLink": "Komoditas kopi Kalosi dan sayuran pegunungan Enrekang di kaki Latimojong menopang perdagangan antarpulau Sulawesi dan Kalimantan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak Rantemario di Sulawesi resmi tertaklukkan. Kamu sudah membuktikan konsistensi di jalur panjang 6 Pos."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kacamata Bulat Emas terbuka. Tinggal Semeru di Level 8!"
        }
      ],
      "posTips": [
        "Desa Karangan: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Pos 2 Buntu Kaciling: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Pos 4 Soloh Tama (Pos 3/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Pos 6 Hutan Lumut (2.609 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Pos 7 Kolong Buntu: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Puncak Rantemario (3.478 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "semeru": {
      "fact": "Gunung Semeru (3.676 mdpl) adalah puncak tertinggi Pulau Jawa dengan danau glasial purba Ranu Kumbolo di ketinggian 2.389 mdpl.",
      "econLink": "Tanjakan pasir Mahameru yang membuat langkah merosot bila berhenti mirip inflasi yang menggerus daya beli bila pendapatan tidak tumbuh.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Mahameru resmi ditaklukkan! Mulai Level 9, kita masuk zona menengah atas dengan 3 tabung oksigen per Pos."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Tas Carrier Gunung didapat dan seluruh Atap Nusantara tuntas!"
        }
      ],
      "posTips": [
        "Bibir puncak di Ranu Pani: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Ranu Kumbolo (Pos 2/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Oro-Oro Ombo (2.298 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Kalimati: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Arcopodo (Pos 5/6): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Puncak Mahameru (3.676 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "rinjani": {
      "fact": "Gunung Rinjani (3.726 mdpl) di Lombok merupakan bagian dari UNESCO Global Geopark dengan Danau Segara Anak di tengah kaldera.",
      "econLink": "Status geopark internasional mendorong ekspor jasa pariwisata Lombok yang menyumbang devisa sekaligus lapangan kerja lokal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Punggungan Letter E berhasil kamu tuntaskan dengan 3 tabung oksigen. Selamat datang di level analisis kebijakan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Batik Hoodie Zamrud terbuka! Selanjutnya kita terbang ke Jepang."
        }
      ],
      "posTips": [
        "Desa Sembalun (Pos 1/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Pos 2 Tengengean (1.863 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Pos 3 Pada Balong: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Pelawangan Sembalun (Pos 4/6): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Punggungan Letter E: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Puncak Dewi Anjani (3.726 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "fuji": {
      "fact": "Gunung Fuji (3.776 mdpl) di Pulau Honshu hanya membuka musim pendakian resmi pada Juli hingga awal September setiap tahun.",
      "econLink": "Keterbatasan musim buka pendakian Fuji membuat kapasitas pondok gunung ketat, mencontohkan penetapan kuota untuk menjaga mutu layanan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Stempel internasional pertama di Asia Timur resmi masuk Paspor Puncak. Hitungan SHU dan indeks hargamu makin presisi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Beanie Pom-Pom terbuka. Balik ke Sumatra untuk Gunung Kerinci!"
        }
      ],
      "posTips": [
        "Stasiun 5 Yoshida (1.416 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Stasiun 6 Pusat Keamanan: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Stasiun 7 Pondok Batu (Pos 3/6): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Stasiun 8 Hon-Hachigome: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Torii Stasiun 9: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Kengamine Fuji (3.776 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kerinci": {
      "fact": "Gunung Kerinci (3.805 mdpl) adalah stratovolcano tertinggi di Indonesia sekaligus habitat penting Harimau Sumatra di TNKS.",
      "econLink": "Perkebunan teh Kayu Aro di lereng Kerinci merupakan komoditas ekspor bersejarah yang menghubungkan agribisnis Sumatra ke pasar global.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak Indrapura tuntas! Kebijakan moneter dan perhitungan HPP dagang berhasil kamu kuasai dengan tenang."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Hoodie Elang Jawa terbuka dan Level 9 selesai."
        }
      ],
      "posTips": [
        "Melintasi Kersik Tuo: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Pintu Rimba (Pos 2/6): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Pos 3 Pondok Panorama: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Shelter 1 Bangku Panjang: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Shelter 3 Batas Vegetasi, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Puncak Indrapura Kerinci (3.805 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "yushan": {
      "fact": "Yu Shan atau Jade Mountain (3.952 mdpl) di Taiwan adalah puncak tertinggi di kawasan Asia Timur Laut dengan sistem kuota izin harian yang ketat.",
      "econLink": "Taiwan dikenal sebagai pusat industri semikonduktor dunia, contoh nyata keunggulan teknologi dalam rantai pasok perdagangan global.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Dari Pondok Paiyun sampai Puncak Utama Yu Shan kamu melaju stabil. Analisis kelembagaan dan keuanganmu makin rapi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Rompi Akademik Navy terbuka! Selanjutnya Gunung Kinabalu."
        }
      ],
      "posTips": [
        "Tataka Trailhead (Pos 1/6): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Paviliun Menglu: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Tebing Putih: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Pondok Paiyun, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Persimpangan Puncak Utara (3.458 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Puncak Utama Yu Shan (3.952 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kinabalu": {
      "fact": "Gunung Kinabalu (4.095 mdpl) di Sabah, Malaysia merupakan puncak tertinggi di Pulau Kalimantan dan kawasan Kepulauan Melayu selain Papua.",
      "econLink": "Ekosistem wisata pendakian Kinabalu memadukan konservasi UNESCO dengan pelatihan pemandu gunung bersertifikat bagi masyarakat setempat.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tebing granit 4.000 meter pertamamu di Low Peak tuntas! Ekonomi syariah, pasar modal, dan persediaan sudah kamu taklukkan."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Bayi Elang Jawa menemani perjalanan ke Pasifik!"
        }
      ],
      "posTips": [
        "Mendaki Timpohon Gate: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Pondok Kandis: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Pondok Layang-Layang, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Panalaban Basecamp (3.071 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Sayat-Sayat Checkpoint: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Low Peak Kinabalu (4.095 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "mauna_kea": {
      "fact": "Jika diukur dari dasar Samudra Pasifik, Mauna Kea memiliki tinggi total lebih dari 10.200 meter, dengan 4.207 meter menjulang di atas permukaan laut.",
      "econLink": "Investasi riset astronomi di Mauna Kea menunjukkan peran modal teknologi dan infrastruktur publik dalam mendorong inovasi jangka panjang.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Langit berbintang di atas 4.200 meter Mauna Kea menutup Level 10 dengan apik. Bersiap masuk wilayah salju dan Alpen!"
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Separuh jalan menuju Level 20 tercapai!"
        }
      ],
      "posTips": [
        "Onizuka Visitor Station: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Jalur Humuula, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Danau Waiau (2.630 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Punggungan Observatorium: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Kubah Teleskop Puncak: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Puncak Pu Wekiu (4.207 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "rainier": {
      "fact": "Mount Rainier (4.392 mdpl) menampung sistem gletser paling luas pada satu puncak tunggal di Amerika Serikat bagian daratan.",
      "econLink": "Pengelolaan cadangan air gletser untuk pembangkit listrik dan pertanian di Washington adalah contoh penting manajemen sumber daya lintas musim.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Camp Muir hingga Columbia Crest tuntas. Soal analisis C4 mulai mendominasi, dan logika ekonomimu tetap kokoh."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Tracksuit Puncak terbuka. Lanjut ke Mount Whitney!"
        }
      ],
      "posTips": [
        "Di Paradise Basecamp, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Pebble Creek (2.196 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Muir Snowfield: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Camp Muir: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Disappointment Cleaver: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Columbia Crest Rainier (4.392 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "whitney": {
      "fact": "Mount Whitney (4.421 mdpl) di California adalah titik tertinggi di daratan utama Amerika Serikat dan berjarak kurang dari 140 km dari titik terendah Death Valley.",
      "econLink": "Jalur 99 tikungan menuju puncak Whitney mengajarkan bahwa pencapaian target besar selalu dipecah menjadi optimasi bertahap di setiap segmen.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Sembilan puluh sembilan kelokan terlewati sampai puncak granit Whitney. Sekarang menuju piramida batu paling terkenal di Alpen!"
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kacamata Kotak Navy terbuka. Matterhorn di depan mata!"
        }
      ],
      "posTips": [
        "Whitney Portal (1.658 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Lone Pine Lake: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Outpost Camp: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Trail Camp: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "99 Switchbacks Trail Crest (Pos 5/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Mount Whitney (4.421 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "matterhorn": {
      "fact": "Matterhorn (4.478 mdpl) berdiri di perbatasan Swiss dan Italia dengan empat sisi tebing curam yang menghadap empat arah mata angin.",
      "econLink": "Kota bebas mobil Zermatt di kaki Matterhorn memaksimalkan nilai ekonomi wisata premium sambil menekan eksternalitas polusi udara.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Piramida Matterhorn resmi tertaklukkan. Goggles Pendaki kini milikmu untuk menghadapi 7 Pos gletser di Level 12."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Level 11 selesai dengan bersih!"
        }
      ],
      "posTips": [
        "Mendekati puncak di Zermatt Village: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Schwarzsee: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Hornli Hut: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Solvay Refuge (Pos 4/6): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Shoulder Ridge (3.918 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Puncak Matterhorn (4.478 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "mont_blanc": {
      "fact": "Mont Blanc (4.808 mdpl) adalah puncak tertinggi di Pegunungan Alpen dan Eropa Barat yang menghubungkan Prancis dan Italia lewat Terowongan Mont Blanc.",
      "econLink": "Terowongan Mont Blanc memangkas waktu logistik lintas negara Eropa, membuktikan bagaimana infrastruktur menurunkan biaya transaksi perdagangan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tujuh Pos gletser Mont Blanc berhasil kamu lewati. Analisis biaya produksi dan kurs valasmu semakin tajam."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Earmuff Salju terbuka. Selanjutnya pulang ke Papua untuk Carstensz!"
        }
      ],
      "posTips": [
        "Chamonix Valley: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Nid d Aigle: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Tete Rousse Hut (Pos 3/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Grand Couloir (3.263 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Gouter Hut: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Vallot Shelter (Pos 6/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Puncak Mont Blanc (4.808 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "carstensz": {
      "fact": "Carstensz Pyramid (4.884 mdpl) di Papua Tengah adalah puncak tertinggi Indonesia dan benua Oseania, termasuk salah satu Seven Summits dunia.",
      "econLink": "Menjaga kelestarian gletser tropis Papua menjadi pengingat bahwa dampak perubahan iklim membawa biaya ekonomi nyata bagi ekosistem global.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Jembatan Tyrolean sampai Carstensz Pyramid resmi tuntas! Helm Pendaki masuk koleksimu sebelum berangkat ke Antarktika."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Bangga bisa menaklukkan puncak tertinggi Indonesia di sini!"
        }
      ],
      "posTips": [
        "Bibir puncak di Sugapa Base: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Lembah Kuning (Pos 2/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Teras Pertama (2.791 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Teras Kedua: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Summit Ridge (Pos 5/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Jembatan Tyrolean: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Puncak Carstensz Pyramid (4.884 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "vinson": {
      "fact": "Mount Vinson (4.892 mdpl) di Pegunungan Ellsworth merupakan titik tertinggi Antarktika dengan suhu puncak yang sering turun di bawah minus 30 derajat Celsius.",
      "econLink": "Ekspedisi Antarktika tunduk pada Traktat Antarktika yang melarang eksploitasi tambang, mencontohkan kesepakatan internasional untuk barang publik global.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Antarktika ditaklukkan tanpa gentar! Panda Ekspedisi kini terbuka dan Level 12 selesai penuh."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Dari Papua langsung ke Antarktika, mantap sekali!"
        }
      ],
      "posTips": [
        "Union Glacier Camp (Pos 1/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Vinson Base Camp (2.271 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Branscomb Glacier: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Low Camp (Pos 4/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Headwall Fixed Lines: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "High Camp: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Mount Vinson (4.892 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kazbek": {
      "fact": "Mount Kazbek (5.054 mdpl) adalah gunung berapi tidak aktif di perbatasan Georgia dan Rusia yang menjadi gerbang ketinggian 5.000 meter di Kaukasus.",
      "econLink": "Posisi Georgia di koridor Laut Hitam dan Kaukasus menjadikannya jalur transit perdagangan energi antara Eropa dan Asia Tengah.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Selamat menembus ketinggian 5.000 meter pertama di Mount Kazbek! Analisis pajak dan kurva pasarmu semakin matang."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Monokel Emas terbuka. Lanjut ke Benua Afrika!"
        }
      ],
      "posTips": [
        "Stepantsminda (1.805 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Gereja Gergeti Trinity: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Sabertse Pass (Pos 3/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Gletser Gergeti: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Bethlemi Hut: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Plateau Maili, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Puncak Mount Kazbek (5.054 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kenya": {
      "fact": "Mount Kenya (5.199 mdpl) memiliki tiga puncak utama, Batian, Nelion, dan Point Lenana, dengan vegetasi alpine unik di sekitar khatulistiwa.",
      "econLink": "Kenya adalah salah satu pelopor sistem pembayaran seluler (M-Pesa) di dunia yang memperluas inklusi keuangan masyarakat pedesaan.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak Batian di garis ekuator berhasil ditaklukkan. Sama seperti inklusi keuangan Kenya, pemahamanmu kini menjangkau banyak bab sekaligus."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Jas Eksekutif Muda masuk koleksi. Berikutnya ke Iran!"
        }
      ],
      "posTips": [
        "Melintasi Sirimon Gate: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Old Moses Camp (Pos 2/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Lembah Mackinder: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Shipton Camp: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Hausberg Col, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Point Lenana (4.642 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Puncak Batian Mount Kenya (5.199 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "damavand": {
      "fact": "Mount Damavand (5.610 mdpl) di utara Teheran adalah gunung berapi tertinggi di Asia dan puncak tertinggi di kawasan Timur Tengah.",
      "econLink": "Fluktuasi harga minyak bumi di Timur Tengah sering menjadi sumber guncangan penawaran (supply shock) yang memicu cost-push inflation global.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Air Terjun Es sampai puncak Damavand 5.610 meter berhasil kamu selesaikan. Pintu menuju Seven Summits Dunia terbuka!"
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Topi Toga terbuka dan Level 13 selesai!"
        }
      ],
      "posTips": [
        "Polour Camp (Pos 1/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Goosfand Sara: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Bargah Sevom Shelter: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Abshar Yakhi Air Terjun Es, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Tebing Belerang Selatan (4.408 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Bibir Kawah Damavand: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Puncak Mount Damavand (5.610 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "elbrus": {
      "fact": "Mount Elbrus (5.642 mdpl) di Pegunungan Kaukasus memiliki dua kubah gunung api purba dan merupakan puncak tertinggi di Eropa.",
      "econLink": "Pengelolaan guncangan pasokan energi di kawasan Eropa menunjukkan eratnya hubungan antara geopolitik, biaya energi, dan inflasi konsumen.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak Barat Elbrus resmi ditaklukkan. Parka Salju Teal kini siap menemanimu melintasi Seven Summits lainnya."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Mantap! Sekarang menuju atap Afrika, Kilimanjaro!"
        }
      ],
      "posTips": [
        "Mendaki Azau Station: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Garabashi Barrels: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Diesel Hut, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Pastukhov Rocks (3.829 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Traverse Punggungan: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Saddle Elbrus: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Puncak Barat Elbrus (5.642 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "kilimanjaro": {
      "fact": "Mount Kilimanjaro (5.895 mdpl) di Tanzania melintasi lima zona iklim sekaligus dari hutan hujan tropis sampai gurun es kutub di Uhuru Peak.",
      "econLink": "Lima zona iklim Kilimanjaro memperlihatkan konsep diversifikasi ekonomi: tiap wilayah memiliki keunggulan produksi berbeda yang saling melengkapi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Uhuru Peak 5.895 mdpl tercapai! Kebijakan fiskal, multiplier, dan siklus penutupan sudah di tanganmu."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Latar Kemah Senja terbuka. Lanjut ke Kanada untuk Mount Logan!"
        }
      ],
      "posTips": [
        "Machame Gate: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Machame Camp, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Shira Plateau (3.369 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Lava Tower: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Barranco Wall: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Barafu Camp: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Uhuru Peak Kilimanjaro (5.895 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "logan": {
      "fact": "Mount Logan (5.959 mdpl) di Yukon, Kanada memiliki keliling dasar gunung non-vulkanik terbesar di Bumi dan masih terus terangkat secara tektonik.",
      "econLink": "Ekonomi sumber daya di wilayah utara Kanada menuntut perhitungan biaya investasi infrastruktur jangka panjang yang sangat teliti.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Tujuh Pos es Mount Logan selesai! Mulai Level 15, setiap Pos meningkat menjadi 7 soal HOTS sulit."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Detektif Ekonomi terbuka. Siap masuk 6.000 meter ke atas!"
        }
      ],
      "posTips": [
        "Di Quintino Sella Base, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "King Trench Camp 1 (2.767 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Camp 2 Icefall: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "King Col: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Prospector Col: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Plateau Tinggi 5.300 m (Pos 6/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Utama Mount Logan (5.959 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "denali": {
      "fact": "Denali (6.190 mdpl) di Alaska memiliki kenaikan vertikal dari dasar ke puncak sekitar 5.500 meter, salah satu yang terbesar di daratan Bumi.",
      "econLink": "Alaska mengelola Dana Permanen dari hasil migas untuk dibagikan sebagai dividen warga, contoh nyata dana kekayaan negara (sovereign wealth fund).",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Cahaya Aurora menyala di atas 6.190 mdpl Denali. Rute 7 soal per Pos pertamamu tuntas tanpa kehilangan ritme."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Latar Aurora Borealis masuk koleksi! Lanjut ke ekuator Ekuador."
        }
      ],
      "posTips": [
        "Kahiltna Base Camp (2.211 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Ski Hill Camp 1: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Kahiltna Pass: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Camp 11 Ribu Kaki: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Windy Corner (Pos 5/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "High Camp 17 Ribu Kaki (5.527 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Puncak Denali (6.190 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "chimborazo": {
      "fact": "Karena Bumi sedikit menggembung di khatulistiwa, puncak Chimborazo (6.263 mdpl) adalah titik daratan yang paling dekat ke luar angkasa dari pusat Bumi.",
      "econLink": "Ekuador mengadopsi dolar AS (dolarisasi penuh) sejak tahun 2000 untuk meredam hiperinflasi, dengan konsekuensi hilangnya kemandirian kebijakan moneter.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kamu berdiri di titik terjauh dari pusat Bumi! Kasus dolarisasi Ekuador adalah bahan analisis kebijakan moneter yang sering muncul di ujian."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Grafik Bullish Ekonomi terbuka. Selanjutnya Huascaran di Peru!"
        }
      ],
      "posTips": [
        "Mendekati puncak di Carrel Refuge: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Whymper Refuge: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di El Castillo: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Punggungan Thielmann (Pos 4/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Veintimilla (4.921 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Saddle Es Chimborazo: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Puncak Whymper Chimborazo (6.263 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "huascaran": {
      "fact": "Huascaran Sur (6.768 mdpl) adalah puncak tertinggi di Peru sekaligus gunung tertinggi di zona tropis Bumi.",
      "econLink": "Pertambangan tembaga dan wisata Cordillera Blanca di Peru menunjukkan peran ekspor komoditas primer terhadap neraca perdagangan negara berkembang.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "La Garganta sampai Puncak Selatan Huascaran tuntas! Bersiaplah: mulai Level 16, oksigen turun menjadi 2 tabung dan rute menjadi 8 Pos."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Beruang Rimba terbuka dan Level 15 selesai penuh!"
        }
      ],
      "posTips": [
        "Musho Village: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Base Camp Huascaran: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Moraine Camp (Pos 3/7): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Camp 1 Gletser (4.593 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Kanal La Canaleta: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "La Garganta Col (Pos 6/7): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Puncak Selatan Huascaran (6.768 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "ojos_del_salado": {
      "fact": "Ojos del Salado (6.893 mdpl) di perbatasan Cile dan Argentina adalah gunung berapi tertinggi di dunia dan berada di kawasan cadangan litium Segitiga Andes.",
      "econLink": "Cadangan litium di sekitar Atacama menjadi bahan baku strategis baterai kendaraan listrik global, mengangkat nilai ekspor bernilai tambah tinggi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Delapan Pos dengan hanya 2 tabung oksigen di Ojos del Salado berhasil kamu taklukkan dengan disiplin ketat."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Helm Ekspedisi terbuka! Lanjut ke Aconcagua."
        }
      ],
      "posTips": [
        "Bibir puncak di Laguna Verde: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Refugio Atacama (Pos 2/8): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Refugio Tejos (3.662 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Lereng Pasir Vulkanik: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Bibir Kawah Barat (Pos 5/8): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Punggungan Batu Andes: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Menara Puncak Timur: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Ojos del Salado (6.893 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "aconcagua": {
      "fact": "Aconcagua (6.961 mdpl) di Mendoza, Argentina merupakan puncak tertinggi di luar Benua Asia dan menjadi ujian aklimatisasi sebelum Himalaya.",
      "econLink": "Pengalaman historis inflasi tinggi Argentina memberi pelajaran nyata tentang pentingnya kredibilitas bank sentral dan disiplin fiskal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "La Canaleta sampai puncak 6.961 mdpl Aconcagua selesai! Parka Salju Merah siap melindungimu menembus 7.000 meter."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Sebentar lagi kita masuk jajaran puncak 7.000 meter di Asia Tengah!"
        }
      ],
      "posTips": [
        "Horcones Gate (Pos 1/8): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Confluencia Camp (3.045 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Plaza de Mulas: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp Canada (Pos 4/8): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Nido de Condores: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Camp Colera: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di La Canaleta, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Puncak Aconcagua (6.961 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "lenin_peak": {
      "fact": "Lenin Peak atau Ibn Sina Peak (7.134 mdpl) berdiri di Pegunungan Pamir, koridor bersejarah Jalur Sutra antara Asia Tengah dan Tiongkok.",
      "econLink": "Jalur Sutra di kaki Pamir adalah bukti klasik bagaimana perdagangan lintas benua mendorong spesialisasi dan pertukaran inovasi antarbangsa.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Batas 7.000 meter resmi tembus di Lenin Peak! Mulai Level 17, kita memasuki Gerbang Himalaya 8.000 m dengan tantangan OSN dan TKA."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Penyihir Kurva terbuka dan Level 16 tuntas!"
        }
      ],
      "posTips": [
        "Achik-Tash Base Camp (2.453 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Travelers Pass: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp 1 Gletser Lenin (Pos 3/8): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Dinding Utara Camp 2: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Razdelnaya Peak Camp 3: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Punggungan Pisau, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Plateau 6.900 m (6.465 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Puncak Lenin Peak (7.134 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "jengish_chokusu": {
      "fact": "Jengish Chokusu atau Pik Pobedy (7.439 mdpl) adalah puncak tertinggi di Pegunungan Tian Shan dan gunung 7.000 meter paling utara di dunia.",
      "econLink": "Soal tingkat OSN-K dan TKA di puncak ini menuntut kemampuan menggabungkan dua konsep ekonomi sekaligus dalam satu analisis.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Badai es Tian Shan berhasil kamu lewati. Penanganan soal arsip olimpiade dan seleksi PTN di sini sangat rapi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Perpustakaan Klasik terbuka! Sekarang waktunya menembus 8.000 meter."
        }
      ],
      "posTips": [
        "Melintasi South Inylchek Base: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp 1 Gletser Zvezdochka (Pos 2/8): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Camp 2 Salju Dalam: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Diky Pass Camp 3: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Vazha Pshavela, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Obelisk Camp 4 (6.044 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Punggungan Barat 7.100 m: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Puncak Jengish Chokusu (7.439 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "shishapangma": {
      "fact": "Shishapangma (8.027 mdpl) adalah gunung ke-14 tertinggi di dunia dan satu-satunya puncak 8.000 meter yang sepenuhnya terletak di wilayah Tibet.",
      "econLink": "Menembus 8.000 meter seperti menembus batas kurva kemungkinan produksi (PPF) melalui akumulasi keterampilan dan latihan terstruktur.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Delapan ribu meter pertama resmi di bawah kakimu di Shishapangma! Konsentrasimu pada soal HOTS mulai di level atas."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Cyber Netrunner terbuka. Tinggal Annapurna I untuk menutup Level 17!"
        }
      ],
      "posTips": [
        "Chinese Base Camp (Pos 1/8): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Interim Camp: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Advanced Base Camp: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Camp 1 Moraine Es, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Camp 2 Serac Utara (5.770 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Camp 3 Dinding Salju: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Central Summit Ridge: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Puncak Utama Shishapangma (8.027 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "annapurna": {
      "fact": "Annapurna I (8.091 mdpl) di Nepal adalah gunung di atas 8.000 meter pertama dalam sejarah yang berhasil didaki manusia pada tahun 1950.",
      "econLink": "Ekspedisi pionir seperti Annapurna 1950 mencerminkan konsep first-mover dalam inovasi: risiko awal tinggi, namun membuka peta jalan bagi generasi berikutnya.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Annapurna I resmi tuntas! Bendera Puncak menjadi simbol bahwa kamu siap melangkah ke jajaran Delapan Ribu Meter di Level 18."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Level 17 selesai. Lanjut ke Nanga Parbat, Manaslu, dan Cho Oyu!"
        }
      ],
      "posTips": [
        "Mendaki Annapurna North Base Camp: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Camp 1 Salju Bawah: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Camp 2 Koridor Es, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Dutch Rib (5.057 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Camp 3 Dinding Curam: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Camp 4 Punggungan Atas: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Couloir Puncak: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Puncak Annapurna I (8.091 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "nanga_parbat": {
      "fact": "Nanga Parbat (8.126 mdpl) di Pakistan memiliki dinding Rupal Face setinggi 4.600 meter, salah satu dinding gunung tertinggi di Bumi.",
      "econLink": "Memecah dinding tinggi menjadi beberapa camp aklimatisasi mencerminkan prinsip dekomposisi masalah kompleks dalam analisis ekonomi tingkat provinsi.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Kinshofer Wall hingga puncak Nanga Parbat berhasil kamu lewati. Di level OSN-P dan TKA ini, ketelitianmu benar-benar teruji."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Ninja Bayangan terbuka! Lanjut ke Manaslu di Nepal."
        }
      ],
      "posTips": [
        "Diamir Base Camp: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Camp 1 Gletser Diamir, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Kinshofer Wall (4.317 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Camp 2 Punggungan Es: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Camp 3 Plateau Tinggi: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Camp 4 Bazhin Basin: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Trapezoid Salju (Pos 7/8): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Nanga Parbat (8.126 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "manaslu": {
      "fact": "Manaslu (8.163 mdpl) di distrik Gorkha, Nepal berasal dari kata Sanskerta Manasa yang bermakna kecerdasan dan keteguhan jiwa.",
      "econLink": "Jalur sirkuit Manaslu menumbuhkan ekonomi desa pegunungan Samagaon melalui logistik pendakian, penginapan, dan pengelolaan ekowisata.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Puncak Sejati Manaslu tuntas! Analisis struktur pasar, kebijakan fiskal, dan laporan keuanganmu semakin matang."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Piala Juara Emas terbuka. Tinggal Cho Oyu di Level 18!"
        }
      ],
      "posTips": [
        "Di Samagaon Village, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Manaslu Base Camp (3.572 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Camp 1 Crampon Point: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Icefall Wall: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Camp 2 Serac: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Camp 3 Punggungan Timur (Pos 6/8): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Camp 4 High Camp (7.398 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Puncak Sejati Manaslu (8.163 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "cho_oyu": {
      "fact": "Cho Oyu (8.188 mdpl) adalah gunung tertinggi keenam di dunia dan berada hanya sekitar 20 kilometer di sebelah barat Mount Everest.",
      "econLink": "Jalur Nangpa La di samping Cho Oyu selama berabad-abad menjadi lintasan perdagangan garam dan wol antara masyarakat Tibet dan Sherpa Nepal.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Plateau Puncak Cho Oyu tuntas! Dari sini siluet Lhotse dan Everest sudah tampak di kejauhan. Bersiap menuju Zona Kematian 8.400+ m!"
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kucing Belajar siap menemani masuk Level 19!"
        }
      ],
      "posTips": [
        "Tingri Acclimatization (2.815 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Chinese Base Camp: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Interim Camp: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Advanced Base Camp 5.700 m: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Camp 1 Punggungan Barat (Pos 5/8): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Ice Cliff 6.600 m (6.653 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Camp 2 & Camp 3: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Plateau Puncak Cho Oyu (8.188 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "makalu": {
      "fact": "Makalu (8.485 mdpl) berbentuk piramida terisolasi dengan empat punggungan tajam dan menjadi gunung tertinggi kelima di Bumi.",
      "econLink": "Setiap keputusan di atas 8.000 meter memiliki biaya peluang nyawa dan energi yang tinggi, menuntut alokasi rasional yang nyaris tanpa celah.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Sembilan Pos Makalu berhasil kamu libas dengan 2 tabung oksigen. Tinggal dua raksasa lagi sebelum Mount Everest."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Latar Puncak Salju Fajar terbuka. Lanjut ke Lhotse!"
        }
      ],
      "posTips": [
        "Mendekati puncak di Makalu Base Camp: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Advanced Base Camp 5.600 m: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Camp 1 Gletser Barun: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Camp 2 Icefall (Pos 4/9): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Makalu La 7.400 m (5.657 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Camp 3 Punggungan Utara: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp 4 French Couloir (Pos 7/9): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Summit Pyramid: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Puncak Makalu (8.485 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "lhotse": {
      "fact": "Lhotse (8.516 mdpl) terhubung langsung dengan Mount Everest melalui celah South Col dan terkenal dengan lorong sempit Lhotse Couloir menjelang puncak.",
      "econLink": "Jalur berbagi antara pendaki Lhotse dan Everest sampai Camp 3 mencontohkan konsep economies of scope dan efisiensi berbagi infrastruktur.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Lorong es Lhotse Couloir terlewati! Bingkai Liga Zamrud terbuka dan tinggal K2 sebelum menghadapi Final Boss Bumi."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Fokus penuh menuju K2!"
        }
      ],
      "posTips": [
        "Khumbu Base Camp: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Khumbu Icefall: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Camp 1 Western Cwm (Pos 3/9): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Camp 2 Advance Base (4.968 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Lhotse Face Bawah: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp 3 Lhotse Face (Pos 6/9): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Yellow Band: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Camp 4 Lhotse Couloir: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Puncak Lhotse (8.516 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "k2": {
      "fact": "K2 (8.611 mdpl) di Pegunungan Karakoram dikenal dengan jalur Abruzzi Spur, Black Pyramid, dan Bottleneck yang menuntut presisi teknis tinggi.",
      "econLink": "Bottleneck K2 mirip kemacetan rantai pasok (supply chain bottleneck): satu titik sempit dapat memengaruhi seluruh kinerja sistem.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "K2 berhasil kamu tundukkan! Kostum Ksatria Mahkota Zamrud resmi menjadi milikmu, dan hanya satu puncak Bumi lagi tersisa: Mount Everest."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Sembilan Pos K2 tuntas! Saatnya menuju Atap Dunia di Level 20!"
        }
      ],
      "posTips": [
        "Bibir puncak di Baltoro Base Camp: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Advanced Base Camp (Pos 2/9): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Camp 1 Abruzzi Spur (4.306 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi House Chimney: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp 2 Black Pyramid (Pos 5/9): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Camp 3 Shoulder: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Camp 4 Zona Kematian: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Bottleneck Traverse, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Puncak K2 (8.611 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "everest": {
      "fact": "Mount Everest (8.849 mdpl berdasarkan survei resmi Nepal dan Tiongkok 2020) adalah titik daratan tertinggi di atas permukaan laut di planet Bumi.",
      "econLink": "Ekspedisi puncak dunia memadukan riset, manajemen risiko, logistik, dan disiplin tinggi, persis fondasi seorang analis ekonomi yang tangguh.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "ATAP DUNIA 8.849 MDPL RESMI TERTAKLUKKAN! Sepuluh Pos Mount Everest kamu selesaikan dengan kepala dingin. Koordinat rahasia menuju Planet Mars kini terbuka!"
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Dari 148 mdpl Wycheproof sampai 8.849 mdpl Everest! Saatnya meluncur ke Olympus Mons!"
        }
      ],
      "posTips": [
        "Everest Base Camp (Pos 1/10): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Khumbu Icefall (3.539 mdpl): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Camp I Western Cwm: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Camp II Advance Base (Pos 4/10): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Lhotse Face: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Camp III Yellow Band: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Geneva Spur, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Camp IV South Col (7.522 mdpl): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Balcony & South Summit: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Puncak Mount Everest (8.849 mdpl): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    },
    "olympus_mons": {
      "fact": "Olympus Mons (21.900 m) di Planet Mars adalah gunung berapi perisai tertinggi di Tata Surya, hampir 2,5 kali tinggi Mount Everest dengan lebar dasar sekitar 600 km.",
      "econLink": "Ekonomi antariksa dan pergeseran keluar kurva kemungkinan produksi (PPF) membuktikan inovasi pengetahuan terus mendorong batas kemampuan manusia.",
      "summitLines": [
        {
          "speaker": "raka",
          "pose": "pose_celebrate",
          "text": "Bendera EkoPuncak kini berkibar di puncak Olympus Mons, 21.900 meter di atas permukaan Mars! Gelar Legenda Olympus terbuka untukmu."
        },
        {
          "speaker": "user",
          "pose": "pose_celebrate",
          "text": "Kostum Astronot Puncak resmi terbuka! Siap lanjut mengasah gelombang HOTS berikutnya."
        }
      ],
      "posTips": [
        "Zona Mendarat Tharsis (6.844 m): cek satuan angka dan tanda tambah-kurang pada setiap hitungan.",
        "Melintasi Dataran Aureole Barat: eliminasi dua opsi pengecoh yang bertentangan dengan hukum ekonomi terlebih dulu.",
        "Tebing Basal 8 km (Pos 3/12): jaga ritme jawaban beruntun untuk bonus Combo XP.",
        "Mendaki Koridor Aliran Lava: bedakan faktor penyebab pergeseran kurva dan pergerakan sepanjang kurva.",
        "Lereng Perisai Bawah: uji setiap baris pernyataan Benar/Salah secara mandiri satu per satu.",
        "Di Stasiun Oksigen Mars, cermati kembali akun debit/kredit atau arah kebijakan ekspansif vs kontraktif.",
        "Punggungan Tengah 13 km (15.056 m): jaga tabung Oksigen, teliti sebelum mengunci jawaban.",
        "Mendekati puncak di Lembah Debu Merah: gabungkan data tabel dan konsep inti dengan kepala dingin.",
        "Terusan Lava Purba: satu dorongan lagi sebelum tanjakan puncak terakhir.",
        "Bibir puncak di Teras Kaldera Luar: periksa ulang hasil akhir hitungan agar akurasimu tembus 95%.",
        "Bibir Kaldera 21 km (Pos 11/12): baca kata kunci soal terlebih dulu sebelum melirik opsi jawaban.",
        "Puncak Kaldera Olympus Mons (21.900 m): pos puncak terakhir, raih akurasi >=95% untuk 3 bintang!"
      ]
    }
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
        const pickedList = Array.isArray(item.pickedIndices)
          ? item.pickedIndices
          : Array.isArray(item.pickedIndex)
            ? item.pickedIndex
            : [];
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
