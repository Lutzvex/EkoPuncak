/* ==========================================================================
   EkoPuncak — Hybrid 0ms Core UI i18n (27 Languages) + LiveTranslator Bridge
   File: src/core/i18n.js
   --------------------------------------------------------------------------
   - 27 bahasa dunia dalam 4 kawasan (Asia 10, Eropa 10, Amerika 4, Oseania 3).
   - Kamus statis 0ms (`CORE_UI_DICTS`) lengkap untuk seluruh 21 bahasa dasar
     (mencakup 100% 27 varian bahasa) khusus seluruh UI inti: Sidebar, Topbar,
     Tombol Aksi, Tab, Legenda Bank Soal, Label Pengaturan (14 menu + 3 grup),
     Ruang Belajar, Studio Avatar, Dasbor, Naik Gunung, & EkoTutor AI.
   - TIDAK PERNAH fallback ke Bahasa Inggris ketika bahasa non-Inggris dipilih,
     dan TIDAK ADA regex/replace glosarium kata-per-kata!
   - Konten dinamis (judul bab, misi, narasi soal HOTS, opsi A–E, pembahasan)
     diterjemahkan oleh `EK.liveTranslator` dengan parallel batching, prewarm
     latar belakang, prefetch 5 soal berikutnya, & cache LRU persisten 0ms.
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const LANG_STORAGE_KEY = 'ekopuncak_language_code';

  const REGIONS = [
    { id: 'asia', labelKey: 'region.asia', fallback: 'Asia' },
    { id: 'europe', labelKey: 'region.europe', fallback: 'Eropa' },
    { id: 'americas', labelKey: 'region.americas', fallback: 'Amerika Utara & Selatan' },
    { id: 'oceania', labelKey: 'region.oceania', fallback: 'Oseania' },
  ];

  const LANGUAGES = [
    /* ASIA (10 Bahasa) */
    { code: 'id', flag: '🇮🇩', name: 'Bahasa Indonesia', nativeName: 'Bahasa Indonesia', region: 'asia', aiName: 'Bahasa Indonesia', rtl: false, base: 'id' },
    { code: 'ms', flag: '🇲🇾', name: 'Bahasa Melayu', nativeName: 'Bahasa Melayu', region: 'asia', aiName: 'Malay (Bahasa Melayu)', rtl: false, base: 'ms' },
    { code: 'ja', flag: '🇯🇵', name: '日本語 (Japanese)', nativeName: '日本語', region: 'asia', aiName: 'Japanese (日本語)', rtl: false, base: 'ja' },
    { code: 'ko', flag: '🇰🇷', name: '한국어 (Korean)', nativeName: '한국어', region: 'asia', aiName: 'Korean (한국어)', rtl: false, base: 'ko' },
    { code: 'zh', flag: '🇨🇳', name: '中文 (Mandarin - Simplified)', nativeName: '简体中文', region: 'asia', aiName: 'Simplified Chinese (简体中文)', rtl: false, base: 'zh' },
    { code: 'th', flag: '🇹🇭', name: 'ไทย (Thai)', nativeName: 'ภาษาไทย', region: 'asia', aiName: 'Thai (ภาษาไทย)', rtl: false, base: 'th' },
    { code: 'vi', flag: '🇻🇳', name: 'Tiếng Việt (Vietnamese)', nativeName: 'Tiếng Việt', region: 'asia', aiName: 'Vietnamese (Tiếng Việt)', rtl: false, base: 'vi' },
    { code: 'tl', flag: '🇵🇭', name: 'Filipino / Tagalog', nativeName: 'Filipino', region: 'asia', aiName: 'Filipino / Tagalog', rtl: false, base: 'tl' },
    { code: 'hi', flag: '🇮🇳', name: 'हिन्दी (Hindi)', nativeName: 'हिन्दी', region: 'asia', aiName: 'Hindi (हिन्दी)', rtl: false, base: 'hi' },
    { code: 'ar', flag: '🇸🇦', name: 'العربية (Arabic)', nativeName: 'العربية', region: 'asia', aiName: 'Arabic (العربية)', rtl: true, base: 'ar' },

    /* EROPA (10 Bahasa) */
    { code: 'en-GB', flag: '🇬🇧', name: 'English (UK)', nativeName: 'English (UK)', region: 'europe', aiName: 'British English', rtl: false, base: 'en' },
    { code: 'de', flag: '🇩🇪', name: 'Deutsch (German)', nativeName: 'Deutsch', region: 'europe', aiName: 'German (Deutsch)', rtl: false, base: 'de' },
    { code: 'fr', flag: '🇫🇷', name: 'Français (French)', nativeName: 'Français', region: 'europe', aiName: 'French (Français)', rtl: false, base: 'fr' },
    { code: 'es-ES', flag: '🇪🇸', name: 'Español (Spain)', nativeName: 'Español (España)', region: 'europe', aiName: 'Spanish (Spain)', rtl: false, base: 'es' },
    { code: 'it', flag: '🇮🇹', name: 'Italiano (Italian)', nativeName: 'Italiano', region: 'europe', aiName: 'Italian (Italiano)', rtl: false, base: 'it' },
    { code: 'nl', flag: '🇳🇱', name: 'Nederlands (Dutch)', nativeName: 'Nederlands', region: 'europe', aiName: 'Dutch (Nederlands)', rtl: false, base: 'nl' },
    { code: 'pt-PT', flag: '🇵🇹', name: 'Português (Portugal)', nativeName: 'Português (PT)', region: 'europe', aiName: 'European Portuguese', rtl: false, base: 'pt' },
    { code: 'pl', flag: '🇵🇱', name: 'Polski (Polish)', nativeName: 'Polski', region: 'europe', aiName: 'Polish (Polski)', rtl: false, base: 'pl' },
    { code: 'tr', flag: '🇹🇷', name: 'Türkçe (Turkish)', nativeName: 'Türkçe', region: 'europe', aiName: 'Turkish (Türkçe)', rtl: false, base: 'tr' },
    { code: 'ru', flag: '🇷🇺', name: 'Русский (Russian)', nativeName: 'Русский', region: 'europe', aiName: 'Russian (Русский)', rtl: false, base: 'ru' },

    /* AMERIKA UTARA & SELATAN (4 Bahasa) */
    { code: 'en-US', flag: '🇺🇸', name: 'English (US)', nativeName: 'English (US)', region: 'americas', aiName: 'American English', rtl: false, base: 'en' },
    { code: 'es-419', flag: '🇲🇽', name: 'Español (Latin America)', nativeName: 'Español (LatAm)', region: 'americas', aiName: 'Latin American Spanish', rtl: false, base: 'es' },
    { code: 'pt-BR', flag: '🇧🇷', name: 'Português (Brasil)', nativeName: 'Português (BR)', region: 'americas', aiName: 'Brazilian Portuguese', rtl: false, base: 'pt' },
    { code: 'fr-CA', flag: '🇨🇦', name: 'Français (Canada)', nativeName: 'Français (Canada)', region: 'americas', aiName: 'Canadian French', rtl: false, base: 'fr' },

    /* OSEANIA (3 Bahasa) */
    { code: 'en-AU', flag: '🇦🇺', name: 'English (Australia)', nativeName: 'English (AU)', region: 'oceania', aiName: 'Australian English', rtl: false, base: 'en' },
    { code: 'en-NZ', flag: '🇳🇿', name: 'English (New Zealand)', nativeName: 'English (NZ)', region: 'oceania', aiName: 'New Zealand English', rtl: false, base: 'en' },
    { code: 'mi', flag: '🇳🇿', name: 'Te Reo Māori', nativeName: 'Te Reo Māori', region: 'oceania', aiName: 'Te Reo Māori', rtl: false, base: 'mi' },
  ];

  const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

  /* Sumber Teks Tunggal 100% Bahasa Indonesia Baku (Source of Truth) */
  const SOURCE_ID = Object.freeze({
    'nav.section.learn': 'Belajar',
    'nav.section.community': 'Komunitas',
    'nav.section.system': 'Sistem & Akun',
    'nav.dashboard': 'Beranda',
    'nav.home': 'Beranda',
    'nav.learning': 'Belajar & Materi',
    'nav.learnShort': 'Belajar',
    'nav.mountain': 'Naik Gunung',
    'nav.mountainShort': 'Gunung',
    'nav.questionBank': 'Bank Soal HOTS',
    'nav.questionBankShort': 'Bank Soal',
    'nav.tutor': 'EkoTutor AI',
    'nav.tutorShort': 'EkoTutor',
    'nav.room': 'Ruang Belajar',
    'nav.roomShort': 'Ruang',
    'nav.leaderboard': 'Tantangan & Peringkat',
    'nav.leagueShort': 'Liga',
    'nav.settings': 'Pengaturan',
    'nav.tagFun': 'Seru',
    'route.dashboard.title': 'Dasbor Akademik & Misi Pendaki',
    'route.dashboard.crumb': 'Beranda · Analitik Kemajuan & Target Harian',
    'route.learning.title': 'Belajar & Materi',
    'route.learning.crumb': 'Kurikulum Ekonomi SMA & Buku Paket Resmi Kelas {grade}',
    'route.mountain.title': 'Naik Gunung — Peta Pos Ekonomi',
    'route.mountain.crumb': 'Jalur Pendakian Ekonomi · Kuis 5 Opsi (A–E)',
    'route.questionBank.title': 'Bank Soal HOTS Ekonomi & UTBK-SNBT',
    'route.questionBank.crumb': 'Latihan Sub-Bab · Simulasi Ujian · Pembahasan Lengkap',
    'route.tutor.title': 'EkoTutor AI — Pembimbing Pribadi',
    'route.tutor.crumb': 'Tanya Konsep, Rumus & Pengecek Hitungan Otomatis',
    'route.room.title': 'Ruang Belajar Kolaboratif',
    'route.room.crumb': 'Belajar Bersama, Adu Kuis & Fokus Pomodoro',
    'route.leaderboard.title': 'Tantangan & Papan Peringkat Nasional',
    'route.leaderboard.crumb': '5 Liga Ekonomi · Misi Harian · Rekor Puncak',
    'route.settings.title': 'Pengaturan',
    'route.settings.crumb': 'Akun · Tampilan & Bahasa · Aksesibilitas · Dukungan',
    'greeting.morning': 'Selamat pagi',
    'greeting.afternoon': 'Selamat siang',
    'greeting.evening': 'Selamat sore',
    'greeting.night': 'Selamat malam',
    'days.sun': 'Min',
    'days.mon': 'Sen',
    'days.tue': 'Sel',
    'days.wed': 'Rab',
    'days.thu': 'Kam',
    'days.fri': 'Jum',
    'days.sat': 'Sab',
    'common.done': 'SELESAI',
    'common.back': 'Kembali',
    'common.save': 'Simpan',
    'common.saved': 'Tersimpan!',
    'common.cancel': 'Batal',
    'common.confirm': 'Konfirmasi',
    'common.close': 'Tutup',
    'common.search': 'Cari…',
    'common.days': 'hari',
    'common.gradeLabel': 'Kelas {grade}',
    'common.gradeShort': 'Kls {grade}',
    'common.active': 'Aktif',
    'common.study': 'Pelajari',
    'common.send': 'Kirim',
    'common.reset': 'Atur Ulang',
    'common.askAi': 'Tanya AI',
    'common.econSma': 'Ekonomi SMA',
    'common.chapterWord': 'Bab',
    'common.video': 'Video',
    'common.videos': 'Video',
    'common.open': 'Buka',
    'common.start': 'Mulai',
    'rank.1': 'Pendaki Pemula',
    'rank.2': 'Penjelajah Mikro',
    'rank.3': 'Analis Pasar',
    'rank.4': 'Strategis Makro',
    'rank.5': 'Auditor Akuntansi',
    'rank.6': 'Ekonom Puncak',
    'rank.7': 'Master Olimpiade',
    'rank.8': 'Legenda EkoPuncak',
    'league.bronze': 'Liga Perunggu',
    'league.silver': 'Liga Perak',
    'league.gold': 'Liga Emas',
    'league.sapphire': 'Liga Safir',
    'league.emerald': 'Liga Zamrud',
    'dash.heroQuestion': 'Siap Menaklukkan Puncak Ekonomi Kelas {grade}?',
    'dash.heroSub': 'Lanjutkan materi {chapter} atau uji ketangkasanmu di jalur {trail} (Pos {pos}/{maxPos}).',
    'dash.continueClimb': 'Lanjut Mendaki',
    'dash.startClimb': 'Mulai Mendaki',
    'dash.studyChapter': 'Pelajari Bab:',
    'dash.dailyGoalTitle': 'Target Belajar Harian',
    'dash.dailyGoalReached': 'Target Harian Tercapai!',
    'dash.dailyGoalLeft': '{xp} XP lagi menuju target!',
    'dash.dailyGoalSub': 'Konsistensi harian menjaga nyala api rentetan belajar dan menaikkan peringkatmu di Liga Angkatan Kelas {grade}.',
    'dash.statStreak': 'Rentetan Belajar',
    'dash.daysInRow': 'hari beruntun',
    'dash.statXP': 'Total Skor Pengalaman',
    'dash.todayXP': '+{xp} hari ini',
    'dash.statMastery': 'Penguasaan Kelas {grade}',
    'dash.readySummit': 'Siap Ujian Puncak',
    'dash.targetPct': 'Target ≥ {pct}%',
    'dash.chaptersDone': '{done}/{total} Bab Tuntas',
    'dash.passingLimit': 'Batas Lulus {pct}%',
    'dash.statRank': 'Peringkat Angkatan Kelas {grade}',
    'dash.summitsAndPos': '{summits}× Puncak · {pos}/{maxPos} Pos',
    'dash.xpToNextLeague': '{xp} XP lagi → {league}',
    'dash.topTierReached': 'Kasta Tertinggi Tercapai',
    'dash.badgesCount': '{count}/{total} lencana',
    'dash.viewLeague': 'Lihat Liga Kelas {grade}',
    'dash.progressPos': 'Progres Pos: {pos}/{maxPos} Pos',
    'dash.masteryBadge': 'Penguasaan: {pct}%',
    'dash.openCurriculum': 'Buka Kurikulum Kelas {grade}',
    'dash.openQuestionBank': 'Bank Soal HOTS Kelas {grade}',
    'dash.masteryEyebrow': 'Analitik Kemajuan Belajar',
    'dash.masteryPerChapter': 'Penguasaan Materi per Bab Ekonomi (Kelas {grade})',
    'dash.statusPassed': 'Lulus Puncak',
    'dash.statusProgress': 'Sedang Dikuasai',
    'dash.statusNeedPractice': 'Perlu Latihan',
    'dash.quizLabel': 'Kuis:',
    'dash.notYet': 'Belum',
    'dash.weeklyStats': 'Statistik Mingguan',
    'dash.weeklyXpTitle': 'Perolehan Skor XP 7 Hari',
    'dash.checkpointMapEyebrow': 'Peta Pos Kelas {grade}',
    'dash.mountainProgressTitle': 'Progres Jalur Naik Gunung',
    'dash.openMap': 'Buka Peta',
    'dash.climbToPos': 'Daki ke Pos {pos}',
    'dash.repeatClimb': 'Ulangi Pendakian',
    'dash.dailyQuestsEyebrow': 'Misi Harian Pendaki',
    'dash.dailyQuestsTitle': 'Klaim Bonus XP Hari Ini',
    'dash.playFlashChallenge': 'Mainkan Tantangan Kilat 60 Detik',
    'dash.smartRecEyebrow': 'Rekomendasi Pintar',
    'dash.focusReviewTitle': 'Fokus Penguatan Materi',
    'dash.openMaterial': 'Buka Materi',
    'dash.top5Eyebrow': 'Papan Peringkat Angkatan',
    'dash.top5Title': '5 Pendaki Terbaik Kelas {grade}',
    'mtn.mapBadge': 'PETA PENDAKIAN KELAS {grade}',
    'mtn.trailProgress': 'Progres Jalur:',
    'mtn.peersOnTrail': 'pendaki Kelas {grade} di jalur ini',
    'mtn.openCurriculumBtn': 'Buka {count} Bab Kurikulum Kelas {grade}',
    'mtn.stopwatchTitle': 'Stopwatch Uji Cepat',
    'mtn.playTimer': 'Mulai Stopwatch',
    'mtn.pauseTimer': 'Jeda Stopwatch',
    'mtn.resetTimer': 'Atur Ulang ke Pos Awal (00:00.00)',
    'mtn.bestRecord': 'Rekor Waktu',
    'mtn.correctWrong': 'Benar / Salah',
    'mtn.summitsLabel': 'Puncak',
    'mtn.startPosQuiz': 'Mulai Kuis {pos} Sekarang',
    'mtn.watchPosVideo': 'Tonton Video Materi {pos} (+20 XP)',
    'mtn.checkpointListTitle': 'Daftar Pos',
    'mtn.answerBtn': 'Jawab',
    'mtn.practiceBtn': 'Latih',
    'mtn.challengePos': 'Hadapi {pos}',
    'mtn.summitChallenge': 'Uji Soal Puncak',
    'mtn.questionPackLabel': 'Paket Soal #{n}/{total}',
    'mtn.quizTimerTip': 'Pengatur waktu pengerjaan soal ujian',
    'mtn.tabQuizPos': 'Ujian Kuis Pos (5 Opsi A–E)',
    'mtn.tabVideoPos': 'Tonton {count} Video Materi Pos (+20 XP)',
    'mtn.posReward': 'Hadiah Pos: +{xp} XP',
    'mtn.posRule': 'Aturan Pos: Benar = Naik ke {pos} (+{xp} XP) · Salah = Mundur 1 pos & soal diacak ulang',
    'mtn.watchFirstBtn': 'Buka Video Materi Pos Ini Dulu',
    'mtn.legendDone': 'Selesai (Bintang Emas)',
    'mtn.legendActive': 'Target Berjalan (Klik untuk Video / Kuis)',
    'mtn.legendLocked': 'Terkunci',
    'mtn.clickPosHint': 'Klik lingkaran Pos untuk menonton Video Materi atau mengerjakan Kuis 5 Opsi (A–E).',
    'mtn.nextPosDesc': 'Tonton 3–4 Video Materi (Konsep, Simulasi, & Soal HOTS) untuk pos ini (+20 XP/video), atau langsung hadapi Kuis 5 Opsi (A–E)!',
    'learn.tabCurriculum': 'Kurikulum & Video',
    'learn.tabPdfs': 'Buku Paket & Rangkuman',
    'learn.readInApp': 'Baca Bab Ini',
    'learn.downloadPdf': 'Unduh PDF',
    'learn.catConcept': 'Konsep Inti',
    'learn.catPractice': 'Simulasi & Hitungan',
    'learn.catHots': 'Bedah Soal HOTS',
    'learn.openMaterialVideos': 'Buka Materi & {count} Video',
    'learn.watchedDone': 'Selesai Ditonton',
    'learn.markWatchedXp': 'Selesai Ditonton (+20 XP)',
    'learn.askTutorVideo': 'Tanya Video Ini ke EkoTutor AI',
    'learn.curriculumTitle': 'Kurikulum Ekonomi Kelas {grade}',
    'qb.hubDrillTitle': 'Latihan Sub-Bab',
    'qb.hubDrillDesc': 'Latihan per topik spesifik lengkap dengan pembahasan langkah demi langkah',
    'qb.hubTryoutTitle': 'Simulasi Ujian Waktu Nyata',
    'qb.hubTryoutDesc': 'Mode waktu ketat & analisis skor IRT serta ketepatan pengerjaan',
    'qb.hubRecapTitle': 'Rekap & Evaluasi Kelemahan',
    'qb.progressWork': 'Pengerjaan Soal',
    'qb.viewRecap': 'Lihat Hasil / Rekap',
    'qb.subchaptersCount': 'Jumlah Sub-Bab:',
    'qb.questionsUnit': 'SOAL',
    'qb.viewResultBtn': 'Lihat Hasil',
    'qb.completedPct': '{pct}% selesai',
    'qb.checkAnswer': 'Periksa Jawaban',
    'qb.nextQuestion': 'Soal Berikutnya →',
    'qb.prevQuestion': '← Sebelumnya',
    'qb.finishAndView': 'Selesai & Lihat Hasil',
    'qb.endAndView': 'Akhiri & Lihat Hasil',
    'qb.correct': 'Jawaban Benar',
    'qb.wrong': 'Jawaban Salah',
    'qb.unanswered': 'Belum Dijawab',
    'qb.xpEarned': 'XP Diperoleh',
    'qb.viewExplanation': 'Lihat Pembahasan Langkah-demi-Langkah',
    'qb.hideExplanation': 'Sembunyikan Pembahasan',
    'qb.askTutor': 'Tanya Soal Ini ke EkoTutor AI',
    'qb.retryWrong': 'Latih Ulang Soal yang Salah',
    'qb.backPackages': 'Kembali ke Daftar Paket',
    'qb.nextSub': 'Lanjut ke Sub-Bab Berikutnya',
    'qb.all': 'Semua',
    'qb.wrongOnly': 'Salah Saja',
    'qb.correctOnly': 'Benar Saja',
    'qb.practiceMode': 'Mode Latihan',
    'qb.tryoutMode': 'Mode Ujian Berwaktu',
    'qb.qOfTotal': 'Soal #{n} dari {total}',
    'qb.doneCount': '{done}/{total} selesai',
    'qb.diffAll': 'Semua Tingkat',
    'qb.diffStandard': 'HOTS Standar',
    'qb.diffMedium': 'HOTS Menengah',
    'qb.diffExtreme': 'HOTS Ekstrem',
    'qb.typeKasus': 'Analisis Kasus',
    'qb.typeHitungan': 'Hitungan & Kurva',
    'qb.typeAkuntansi': 'Hitungan Akuntansi',
    'qb.typeSebabAkibat': 'Sebab–Akibat',
    'qb.typeKompleks': 'Multi-Pernyataan (1)–(4)',
    'qb.predMaster': 'Penguasa Sub-Bab',
    'qb.predGood': 'Progres Bagus',
    'qb.predRetry': 'Perlu Latihan Lagi',
    'qb.predMasterSub': 'Luar biasa! Pemahaman analitis HOTS-mu di sub-bab ini sudah sangat matang.',
    'qb.predGoodSub': 'Sudah di jalur yang tepat! Bedah ulang beberapa soal yang keliru untuk tembus >=80%.',
    'qb.predRetrySub': 'Jangan menyerah! Pelajari pembahasan langkah demi langkah lalu coba ulangi soal yang salah.',
    'qb.filterAll10': 'Semua Paket Kelas 10 (EKO-X01 · {count} Soal)',
    'qb.filterQuant10': 'Kasus Hitungan & Kurva Mikro',
    'qb.filterAll11': 'Semua Paket Kelas 11 (EKO-XI02 · {count} Soal)',
    'qb.filterQuant11': 'Kasus Hitungan Makro & Fiskal',
    'qb.filterAll12': 'Semua Paket Kelas 12 & UTBK ({count} Soal)',
    'qb.filterCur12': 'Latihan Kurikulum Kelas 12 (EKO-XII03 · {count} Soal)',
    'qb.filterUtbk12': 'Intensif TKA & UTBK-SNBT (UTBK-HOTS · {count} Soal)',
    'qb.filterQuant12': 'Kasus Akuntansi & Hitungan',
    'tutor.newChat': 'Percakapan baru',
    'tutor.allChats': 'Semua Percakapan',
    'tutor.resetChat': 'Atur Ulang Obrolan',
    'tutor.subtitle': 'Asisten Belajar & Diskusi Ekonomi Khusus Kelas {grade} SMA',
    'tutor.inputPlaceholder': 'Tanya materi Ekonomi atau ketik soalmu...',
    'tutor.sendBtn': 'Kirim',
    'tutor.calcAndQuiz': 'Kalkulator & Kuis',
    'tutor.calcEyebrow': 'ALAT BANTU HITUNG EKONOMI',
    'tutor.calcTitle': 'Kalkulator & Pengecek Hitungan',
    'tutor.sendToChat': 'Kirim & Bedah Langkahnya di Obrolan',
    'tutor.quizGenEyebrow': 'PEMBUAT KUIS AI · KELAS {grade}',
    'tutor.quizGenTitle': 'Buat Soal Latihan Otomatis',
    'tutor.welcomeMsg': 'Halo **{name}**! Ada materi Ekonomi atau soal hitungan yang ingin kita bahas bersama hari ini?',
    'tutor.tryAsking': 'Coba tanyakan hal berikut:',
    'tutor.pinChat': 'Sematkan percakapan',
    'tutor.unpinChat': 'Lepas sematan',
    'tutor.deleteChat': 'Hapus percakapan',
    'tutor.hotsBadge': 'Latihan HOTS',
    'tutor.quizGenDesc': 'Susun soal latihan pilihan ganda 5 opsi (A–E) khusus Kelas {grade} lengkap dengan pembahasan langkah demi langkah.',
    'tutor.genAutoQuizBtn': 'Buat Soal Latihan Otomatis ({pos})',
    'tutor.quickAskChapters': 'Tanya Cepat {count} Bab Kelas {grade}:',
    'tutor.quickAskPrompt': 'Jelaskan secara ringkas materi {title}',
    'tutor.chip.g10.1': 'Apa itu kelangkaan dan biaya peluang?',
    'tutor.chip.g10.2': 'Rumus elastisitas permintaan apa?',
    'tutor.chip.g10.3': 'Hitung keseimbangan pasar Qd=60-2P dan Qs=-12+4P setelah pajak t=3',
    'tutor.chip.g10.4': 'Hitung BEP dan laba usaha jika FC=4000000 P=50000 VC=30000 Q=250',
    'tutor.chip.g10.5': 'Bedanya tugas Bank Indonesia dan OJK apa?',
    'tutor.chip.g11.1': 'Apa itu inflasi dan bagaimana cara menghitungnya?',
    'tutor.chip.g11.2': 'Cek hitungan Pendapatan Nasionalku: C=850 I=320 G=280 X=210 M=160',
    'tutor.chip.g11.3': 'Bedanya Kebijakan Moneter dan Kebijakan Fiskal',
    'tutor.chip.g11.4': 'Hitung PPh Pasal 21 untuk PKP=80 juta sesuai UU HPP',
    'tutor.chip.g11.5': 'Kapan pakai Kurs Beli dan kapan pakai Kurs Jual?',
    'tutor.chip.g12.1': 'Cara cepat hafal Debit dan Kredit Jurnal Umum',
    'tutor.chip.g12.2': 'Cek Persamaan Dasar Akuntansi (H=U+M): Harta=150 juta, Utang=45 juta, Laba=25 juta, Prive=5 juta',
    'tutor.chip.g12.3': 'Cek hitungan HPP perusahaan dagang: Persediaan Awal 30 juta, Pembelian Bersih 85 juta, Persediaan Akhir 25 juta',
    'tutor.chip.g12.4': 'Hitung Laba Rugi dagang: Penjualan=220 juta, HPP=135 juta, Beban=45 juta',
    'tutor.chip.g12.5': 'Kasih 1 soal latihan HOTS Persamaan Dasar Akuntansi',
    'tutor.calcOpt.ekuilibrium': 'Kelas 10 · Keseimbangan Pasar & Pajak (Qd = Qs)',
    'tutor.calcOpt.elastis': 'Kelas 10 · Elastisitas Harga (P1, P2, Q1, Q2)',
    'tutor.calcOpt.bep_laba': 'Kelas 10 · Titik Impas (BEP) & Laba Usaha',
    'tutor.calcOpt.pdb': 'Kelas 11 · Pendapatan Nasional / PDB (Y = C + I + G + X - M)',
    'tutor.calcOpt.inflasi': 'Kelas 11 · Indeks Harga & Laju Inflasi (IHK)',
    'tutor.calcOpt.kurs': 'Kelas 11 · Konversi Kurs Valas (Kurs Jual & Beli)',
    'tutor.calcOpt.pajak': 'Kelas 11 · Pajak Penghasilan (PPh Pasal 21 · UU HPP)',
    'tutor.calcOpt.pda': 'Kelas 12 · Persamaan Dasar Akuntansi (H = U + M)',
    'tutor.calcOpt.hpp': 'Kelas 12 · Harga Pokok Penjualan (HPP Dagang)',
    'tutor.calcOpt.labarugi': 'Kelas 12 · Laporan Laba Rugi Perusahaan Dagang',
    'calc.field.c': 'Konsumsi (C)',
    'calc.field.i': 'Investasi (I)',
    'calc.field.g': 'Pemerintah (G)',
    'calc.field.x': 'Ekspor (X)',
    'calc.field.m': 'Impor (M)',
    'calc.field.p1': 'Harga Awal (P1)',
    'calc.field.p2': 'Harga Baru (P2)',
    'calc.field.q1': 'Jumlah Awal (Q1)',
    'calc.field.q2': 'Jumlah Baru (Q2)',
    'calc.field.a': 'Intersep Qd (a)',
    'calc.field.b': 'Kemiringan Qd (-bP)',
    'calc.field.cs': 'Intersep Qs (c)',
    'calc.field.d': 'Kemiringan Qs (+dP)',
    'calc.field.tax': 'Pajak per Unit (t)',
    'calc.field.fc': 'Biaya Tetap / FC (Rp)',
    'calc.field.price': 'Harga Jual / P (Rp)',
    'calc.field.vc': 'Biaya Variabel / VC (Rp)',
    'calc.field.qty': 'Jumlah Terjual / Q (Unit)',
    'calc.field.ihk1': 'IHK Periode Sebelumnya (IHK1)',
    'calc.field.ihk2': 'IHK Periode Berjalan (IHK2)',
    'calc.field.pkp': 'Penghasilan Kena Pajak / PKP Setahun (Juta Rp)',
    'calc.field.kj': 'Kurs Jual (Rp/USD)',
    'calc.field.kb': 'Kurs Beli (Rp/USD)',
    'calc.field.usd': 'Jumlah USD Ditukar ke Rupiah',
    'calc.field.pa': 'Persediaan Awal (Juta)',
    'calc.field.pb': 'Pembelian Bersih (Juta)',
    'calc.field.pk': 'Persediaan Akhir (Juta)',
    'calc.field.penj': 'Penjualan Bersih (Juta)',
    'calc.field.hpp': 'Harga Pokok / HPP (Juta)',
    'calc.field.beban': 'Total Beban Usaha (Juta)',
    'calc.field.harta': 'Harta Awal (Juta)',
    'calc.field.utang': 'Utang Awal (Juta)',
    'calc.field.laba': 'Laba Bersih (Juta)',
    'calc.field.prive': 'Prive Pemilik (Juta)',
    'calc.res.pdb': 'Hasil Instan PDB (Y)',
    'calc.res.elastis': 'Koefisien |Ed|',
    'calc.res.ekuilibrium': 'Keseimbangan Setelah Pajak (Qt, Pt)',
    'calc.res.bep': 'Titik Impas Unit & Laba',
    'calc.res.inflasi': 'Laju Inflasi',
    'calc.res.pajak': 'PPh Pasal 21 Terutang / Tahun',
    'calc.res.kurs': 'Rupiah Diterima (Kurs Beli)',
    'calc.res.hpp': 'Harga Pokok Penjualan (HPP)',
    'calc.res.labarugi': 'Laba Kotor & Laba Bersih',
    'calc.res.pda': 'Modal Akhir (H = U + M)',
    'calc.unit.trillion': 'Triliun',
    'calc.unit.million': 'Juta',
    'calc.elastic': 'Elastis',
    'calc.inelastic': 'Inelastis',
    'calc.unitary': 'Uniter',
    'calc.deflation': 'Deflasi',
    'calc.mild': 'Ringan',
    'calc.moderate': 'Sedang',
    'calc.severe': 'Berat',
    'calc.grossShort': 'Kotor',
    'calc.netShort': 'Bersih',
    'room.createRoomBtn': '+ Buat Ruang Belajar Baru',
    'room.activeRoomsTitle': 'Daftar Ruang Belajar Aktif Kelas {grade} (Waktu Nyata)',
    'room.activeRoomsCount': '{count} ruang aktif',
    'lb.speedrunBtn': 'Uji Cepat 3 Menit',
    'lb.suddenDeathBtn': 'Tantangan 1 Nyawa',
    'lb.challengeHubTitle': 'Pusat Tantangan & Misi',
    'lb.dailyQuestsTitle': '4 Misi Harian',
    'lb.weeklyExpTitle': '3 Ekspedisi Mingguan',
    'lb.leaguesTitle': '5 Kasta Liga',
    'lb.climberRankTitle': 'Peringkat Pendaki',
    'lb.tabQuests': 'Misi Harian & Mingguan',
    'lb.tabModes': 'Uji Cepat & 1 Nyawa',
    'lb.tabBoss': 'Ujian Bos Bab',
    'lb.tabBadges': '24 Lencana',
    'lb.claimXpBtn': 'Klaim +{xp} XP',
    'lb.claimedBtn': 'Sudah Diklaim',
    'lb.speedrunTitle': 'Uji Cepat Hitungan (3 Menit)',
    'lb.suddenDeathTitle': 'Tantangan HOTS 1 Nyawa',
    'lb.bossBattleTitle': 'Ujian Bos Akhir Bab',
    'avatar.studioTitle': 'Studio Avatar Pendaki',
    'avatar.studioSub': 'Pilih Inisial Kustom, Rakit Karakter / Galeri Ikon, atau Unggah Foto Asli',
    'avatar.preview': 'Pratinjau Pendaki',
    'avatar.ownPhoto': 'Foto Sendiri',
    'avatar.studioChar': 'Karakter Studio',
    'avatar.galleryIcon': 'Ikon Galeri',
    'avatar.initialsShort': 'Inisial',
    'avatar.charAndIcon': 'Karakter & Ikon',
    'avatar.mode1Prefix': 'Mode 1:',
    'avatar.mode2Prefix': 'Mode 2:',
    'avatar.mode3Prefix': 'Mode 3:',
    'avatar.mode1Sub': 'Mode 1 · Inisial Otomatis',
    'avatar.mode2GalSub': 'Mode 2 · Galeri Ikon',
    'avatar.mode2BuildSub': 'Mode 2 · Rakit Karakter',
    'avatar.mode3Sub': 'Mode 3 · Foto Perangkat',
    'avatar.fullScreenStudio': 'Studio Layar Penuh',
    'avatar.randomize': 'Acak Gaya Karakter',
    'avatar.randomShort': 'Acak',
    'avatar.history': 'Riwayat',
    'avatar.historyEmpty': 'Belum ada riwayat avatar tersimpan. Pilih ikon atau unggah foto untuk menyimpan ke Riwayat!',
    'avatar.savedPhotos': 'Foto Tersimpan di Riwayat',
    'avatar.activeAvatar': 'Avatar Aktif:',
    'avatar.saveBtn': 'Simpan Avatar',
    'settings.title': 'Pengaturan',
    'settings.group.account': 'AKUN',
    'settings.group.display': 'TAMPILAN, BAHASA & PERANGKAT',
    'settings.group.support': 'DUKUNGAN & TENTANG',
    'settings.item.profile': 'Profil & Studio Avatar',
    'settings.item.grade': 'Kelas & Kurikulum Aktif',
    'settings.item.learning': 'Preferensi Belajar',
    'settings.item.notifications': 'Notifikasi',
    'settings.item.privacy': 'Privasi & Data Saya',
    'settings.item.appearance': 'Tampilan (Mode Gelap / Terang)',
    'settings.item.language': 'Bahasa Aplikasi',
    'settings.item.accessibility': 'Aksesibilitas',
    'settings.item.offline': 'Unduhan & Penyimpanan Luring',
    'settings.item.help': 'Pusat Bantuan',
    'settings.item.feedback': 'Kirim Saran & Masukan',
    'settings.item.terms': 'Ketentuan Layanan',
    'settings.item.privacyPolicy': 'Kebijakan Privasi',
    'settings.item.about': 'Ucapan Terima Kasih & Tentang',
    'settings.logout': 'KELUAR AKUN',
    'settings.signedInAs': 'Masuk sebagai {email}',
    'settings.footerTerms': 'KETENTUAN',
    'settings.footerPrivacy': 'KEBIJAKAN PRIVASI',
    'settings.footerThanks': 'UCAPAN TERIMA KASIH',
    'settings.activeGrade': 'Kelas Aktif',
    'settings.switchGrade': 'Pindah ke Kelas {grade}',
    'settings.testAudio': 'Tes Suara',
    'theme.light': 'Mode Terang',
    'theme.lightShort': 'Terang',
    'theme.lightDesc': 'Latar bersih cerah & nyaman untuk belajar di siang hari',
    'theme.dark': 'Mode Gelap',
    'theme.darkShort': 'Gelap',
    'theme.darkDesc': 'Kontras tajam & nyaman di mata saat belajar malam hari',
    'theme.system': 'Ikuti Sistem',
    'theme.systemShort': 'Sistem',
    'theme.systemDesc': 'Menyesuaikan tema perangkat secara otomatis waktu nyata',
    'theme.toastChanged': 'Tema diubah ke {theme}',
    'lang.searchPlaceholder': 'Cari bahasa (contoh: Indonesia, Русский, 日本語, 中文, हिन्दी, العربية)...',
    'lang.toastChanged': 'Bahasa diubah ke {lang}',
    'lang.aiNote': 'Seluruh antarmuka, soal HOTS, dan EkoTutor AI akan otomatis diterjemahkan ke bahasa pilihanmu.',
    'region.asia': 'Asia',
    'region.europe': 'Eropa',
    'region.americas': 'Amerika Utara & Selatan',
    'region.oceania': 'Oseania',
    'a11y.textSize': 'Ukuran Teks',
    'a11y.normal': 'Normal',
    'a11y.large': 'Besar',
    'a11y.xlarge': 'Ekstra Besar',
    'a11y.highContrast': 'Mode Kontras Tinggi',
    'a11y.highContrastSub': 'Pertegas garis tepi, tombol, dan kontras huruf untuk keterbacaan ekstra',
    'a11y.reduceMotion': 'Kurangi Animasi',
    'a11y.reduceMotionSub': 'Minimalkan efek gerak, transisi cepat, dan partikel layar',
    'notif.panelSub': 'Pilih jenis pengingat belajar yang ingin kamu terima',
    'notif.perm.granted': 'Izin Aktif',
    'notif.perm.denied': 'Diblokir Peramban',
    'notif.perm.default': 'Belum Diizinkan',
    'notif.perm.unsupported': 'Mode Spanduk Aplikasi',
    'notif.permStatus': 'Status Izin Peramban: {status}',
    'notif.testCardTitle': 'Uji Pengiriman Notifikasi',
    'notif.testCardSub': 'Kirim notifikasi percobaan sekarang untuk memastikan pengingat muncul di perangkatmu.',
    'notif.sendTestBtn': 'Kirim Tes Notifikasi Sekarang',
    'notif.testTitle': 'Tes Notifikasi EkoPuncak Berhasil',
    'notif.testBodyBrowser': 'Pengingat Rentetan Belajar, Misi Harian, dan Ruang Belajar siap dikirim langsung ke perangkatmu.',
    'notif.testBodyFallback': 'Notifikasi tampil melalui Spanduk Aplikasi karena izin notifikasi peramban belum aktif.',
    'notif.inboxTitle': 'Pusat Notifikasi',
    'notif.inboxEmptyTitle': 'Belum Ada Notifikasi',
    'notif.inboxEmptySub': 'Notifikasi target harian, rentetan belajar, Ruang Belajar, dan tantangan akan muncul di sini.',
    'notif.markAllRead': 'Tandai Dibaca',
    'notif.clearAll': 'Bersihkan',
    'notif.justNow': 'Baru saja',
    'notif.goalReachedTitle': 'Target Harian Tercapai',
    'notif.goalReachedBody': 'Hebat! Kamu menuntaskan target {xp} XP hari ini. Pertahankan ritme belajarmu!',
    'notif.streakUpTitle': 'Rentetan {streak} Hari Terjaga',
    'notif.streakUpBody': 'Konsistensi luar biasa! Rentetan belajarmu kini {streak} hari berturut-turut.',
    'notif.pomoDoneTitle': 'Timer Fokus Pomodoro Selesai',
    'notif.pomoDoneBody': 'Sesi fokus di Ruang Belajar "{room}" telah selesai. Saatnya istirahat sejenak!',
    'notif.dailyStreak': 'Pengingat Rentetan Belajar Harian',
    'notif.dailyStreakSub': 'Ingatkan sebelum tengah malam agar rentetan belajar tetap terjaga',
    'notif.dailyQuests': 'Misi Harian & Tantangan',
    'notif.dailyQuestsSub': 'Kabar misi XP baru, Uji Cepat, dan Ujian Bos akhir bab',
    'notif.studyRoom': 'Undangan Ruang Belajar',
    'notif.studyRoomSub': 'Notifikasi saat teman satu angkatan mengajak Adu Kuis',
    'notif.weeklyLeague': 'Laporan Mingguan Liga',
    'notif.weeklyLeagueSub': 'Ringkasan promosi/degradasi 5 Liga Ekonomi setiap akhir pekan',
    'privacy.showLeaderboard': 'Tampilkan Profil di Papan Peringkat Nasional',
    'privacy.showLeaderboardSub': 'Izinkan nama & sekolahmu tampil di Liga Angkatan',
    'privacy.downloadJson': 'Unduh Laporan Belajar (.json)',
    'privacy.downloadPdf': 'Unduh Laporan Belajar (.pdf)',
    'privacy.dangerZone': 'Zona Berbahaya',
    'offline.clearCache': 'Bersihkan Singgahan',
    'offline.cacheCleared': 'Singgahan luring berhasil dibersihkan!',
    'feedback.submit': 'Kirim Masukan',
    'feedback.sent': 'Terima kasih! Saran & masukanmu telah tersimpan.',
    'pref.savedToast': 'Preferensi berhasil disimpan',
  });

  /* ========================================================================
     KAMUS STATIS 0ms UNTUK SELURUH UI INTI (20 BAHASA DASAR -> 26 VARIAN)
     Tanpa perlu API untuk Sidebar, Topbar, Tombol Aksi, Tab, Legenda Bank Soal,
     14 Menu Pengaturan, Ruang Belajar, & Studio Avatar!
     ======================================================================== */
  const CORE_UI_KEYS = [
    'nav.section.learn', 'nav.section.community', 'nav.section.system',
    'nav.dashboard', 'nav.home', 'nav.learning', 'nav.mountain', 'nav.mountainShort',
    'nav.questionBank', 'nav.questionBankShort', 'nav.tutor', 'nav.room', 'nav.roomShort',
    'nav.leaderboard', 'nav.leagueShort', 'nav.settings', 'nav.tagFun',
    'route.dashboard.title', 'route.learning.title', 'route.mountain.title',
    'route.questionBank.title', 'route.tutor.title', 'route.room.title',
    'route.leaderboard.title', 'route.settings.title',
    'common.done', 'common.back', 'common.save', 'common.saved', 'common.cancel',
    'common.confirm', 'common.close', 'common.days', 'common.gradeLabel',
    'common.study', 'common.send', 'common.reset', 'common.askAi', 'common.open', 'common.start',
    'settings.title', 'settings.group.account', 'settings.group.display', 'settings.group.support',
    'settings.item.profile', 'settings.item.grade', 'settings.item.learning',
    'settings.item.notifications', 'settings.item.privacy', 'settings.item.appearance',
    'settings.item.language', 'settings.item.accessibility', 'settings.item.offline',
    'settings.item.help', 'settings.item.feedback', 'settings.item.terms',
    'settings.item.privacyPolicy', 'settings.item.about', 'settings.logout',
    'settings.footerTerms', 'settings.footerPrivacy', 'settings.footerThanks',
    'theme.light', 'theme.dark', 'theme.system',
    'region.asia', 'region.europe', 'region.americas', 'region.oceania',
    'qb.practiceMode', 'qb.tryoutMode', 'qb.progressWork', 'qb.viewRecap',
    'qb.checkAnswer', 'qb.nextQuestion', 'qb.prevQuestion', 'qb.finishAndView',
    'qb.endAndView', 'qb.correct', 'qb.wrong', 'qb.unanswered', 'qb.xpEarned',
    'qb.all', 'qb.wrongOnly', 'qb.correctOnly', 'qb.askTutor', 'qb.backPackages', 'qb.nextSub',
    'learn.tabCurriculum', 'learn.tabPdfs', 'learn.tabStudio3D',
    'room.createRoomBtn', 'avatar.studioTitle', 'avatar.saveBtn',
    'avatar.initialsShort', 'avatar.charAndIcon', 'avatar.ownPhoto', 'avatar.history',
    'dash.dailyGoalTitle', 'dash.statStreak', 'dash.statXP', 'dash.continueClimb', 'dash.startClimb',
    'mtn.bestRecord', 'mtn.checkpointListTitle', 'tutor.newChat', 'tutor.calcAndQuiz',
    'lb.tabQuests', 'lb.tabModes', 'lb.tabBoss', 'lb.tabBadges',
  ];

  const CORE_UI_ROWS = {
    en: [
      'Learn', 'Community', 'System & Account',
      'Home', 'Home', 'Learn & Materials', 'Mountain Climb', 'Climb',
      'HOTS Question Bank', 'Questions', 'EkoTutor AI', 'Study Room', 'Room',
      'Challenges & League', 'League', 'Settings', 'Fun',
      'Academic Dashboard & Climber Missions', 'Learn & Materials', 'Mountain Climb — Economics Checkpoints',
      'Economics HOTS Question Bank', 'EkoTutor AI — Personal Coach', 'Collaborative Study Room',
      'Challenges & National Leaderboard', 'Settings',
      'DONE', 'Back', 'Save', 'Saved!', 'Cancel',
      'Confirm', 'Close', 'days', 'Grade {grade}',
      'Study', 'Send', 'Reset', 'Ask AI', 'Open', 'Start',
      'Settings', 'ACCOUNT', 'APPEARANCE, LANGUAGE & DEVICE', 'SUPPORT & ABOUT',
      'Profile & Avatar Studio', 'Active Grade & Curriculum', 'Learning Preferences',
      'Notifications', 'Privacy & My Data', 'Appearance (Dark / Light Mode)',
      'App Language', 'Accessibility', 'Offline Downloads & Storage',
      'Help Center', 'Send Feedback', 'Terms of Service',
      'Privacy Policy', 'Acknowledgements & About', 'LOG OUT',
      'TERMS', 'PRIVACY POLICY', 'ACKNOWLEDGEMENTS',
      'Light Mode', 'Dark Mode', 'Follow System',
      'Asia', 'Europe', 'North & South America', 'Oceania',
      'Practice Mode', 'Timed Exam Mode', 'Progress', 'View Results / Recap',
      'Check Answer', 'Next Question →', '← Previous', 'Finish & View Results',
      'End & View Results', 'Correct', 'Wrong', 'Unanswered', 'XP Earned',
      'All', 'Wrong Only', 'Correct Only', 'Ask EkoTutor AI About This', 'Back to Packages', 'Next Subchapter',
      'Curriculum & Videos', 'Textbooks & Summaries', 'Textbooks & Summaries',
      '+ Create Study Room', 'Climber Avatar Studio', 'Save Avatar',
      'Initials', 'Character & Icon', 'Own Photo', 'History',
      'Daily Study Target', 'Study Streak', 'Total Experience', 'Continue Climbing', 'Start Climbing',
      'Best Time', 'Checkpoints', 'New chat', 'Calculator & Quiz',
      'Daily & Weekly Missions', 'Speedrun & 1-Life', 'Chapter Bosses', '24 Badges',
    ],
    ms: [
      'Belajar', 'Komuniti', 'Sistem & Akaun',
      'Utama', 'Utama', 'Belajar & Materi', 'Daki Gunung', 'Gunung',
      'Bank Soalan HOTS', 'Soalan', 'EkoTutor AI', 'Bilik Belajar', 'Bilik',
      'Cabaran & Liga', 'Liga', 'Tetapan', 'Seronok',
      'Papan Pemuka Akademik & Misi Pendaki', 'Belajar & Materi', 'Daki Gunung — Peta Pos Ekonomi',
      'Bank Soalan HOTS Ekonomi', 'EkoTutor AI — Pembimbing Peribadi', 'Bilik Belajar Kolaboratif',
      'Cabaran & Papan Pendahulu', 'Tetapan',
      'SELESAI', 'Kembali', 'Simpan', 'Disimpan!', 'Batal',
      'Sahkan', 'Tutup', 'hari', 'Tingkatan {grade}',
      'Pelajari', 'Hantar', 'Set Semula', 'Tanya AI', 'Buka', 'Mula',
      'Tetapan', 'AKAUN', 'PAPARAN, BAHASA & PERANTI', 'SOKONGAN & PERIHAL',
      'Profil & Studio Avatar', 'Kelas & Kurikulum Aktif', 'Keutamaan Pembelajaran',
      'Notifikasi', 'Privasi & Data Saya', 'Paparan (Mod Gelap / Cerah)',
      'Bahasa Aplikasi', 'Kebolehcapaian', 'Muat Turun & Storan Luar Talian',
      'Pusat Bantuan', 'Hantar Maklum Balas', 'Terma Perkhidmatan',
      'Dasar Privasi', 'Penghargaan & Perihal', 'LOG KELUAR',
      'TERMA', 'DASAR PRIVASI', 'PENGHARGAAN',
      'Mod Cerah', 'Mod Gelap', 'Ikut Sistem',
      'Asia', 'Eropah', 'Amerika Utara & Selatan', 'Oseania',
      'Mod Latihan', 'Mod Peperiksaan Bermasa', 'Kemajuan Soalan', 'Lihat Keputusan / Ringkasan',
      'Semak Jawapan', 'Soalan Seterusnya →', '← Sebelumnya', 'Tamat & Lihat Keputusan',
      'Akhiri & Lihat Keputusan', 'Jawapan Betul', 'Jawapan Salah', 'Belum Dijawab', 'XP Diperoleh',
      'Semua', 'Salah Sahaja', 'Betul Sahaja', 'Tanya Soalan Ini ke EkoTutor AI', 'Kembali ke Senarai Pakej', 'Sub-Bab Seterusnya',
      'Kurikulum & Video', 'Buku Paket & Ringkasan', 'Buku Paket & Ringkasan',
      '+ Cipta Bilik Belajar', 'Studio Avatar Pendaki', 'Simpan Avatar',
      'Inisial', 'Watak & Ikon', 'Foto Sendiri', 'Sejarah',
      'Sasaran Belajar Harian', 'Rentetan Belajar', 'Jumlah Pengalaman', 'Teruskan Mendaki', 'Mula Mendaki',
      'Rekod Masa', 'Senarai Pos', 'Perbualan baharu', 'Kalkulator & Kuiz',
      'Misi Harian & Mingguan', 'Ujian Pantas & 1 Nyawa', 'Bos Bab', '24 Lencana',
    ],
    ja: [
      '学習', 'コミュニティ', 'システムとアカウント',
      'ホーム', 'ホーム', '学習＆AI動画', '山登りクイズ', '登山',
      'HOTS問題集', '問題集', 'EkoTutor AI', '自習室', '自習室',
      'チャレンジ＆リーグ', 'リーグ', '設定', '人気',
      '学習ダッシュボード＆ミッション', '学習＆AI動画スタジオ', '山登り — 経済チェックポイント',
      '経済学HOTS問題集', 'EkoTutor AI — 専属チューター', '共同自習室',
      'チャレンジ＆全国ランキング', '設定',
      '完了', '戻る', '保存', '保存しました', 'キャンセル',
      '確認', '閉じる', '日', '第{grade}学年',
      '学ぶ', '送信', 'リセット', 'AIに質問', '開く', '開始',
      '設定', 'アカウント', '表示・言語・デバイス', 'サポートと情報',
      'プロフィール＆アバタースタジオ', '学年とカリキュラム', '学習設定',
      '通知', 'プライバシーとデータ', '外観（ダーク／ライト）',
      'アプリの言語', 'アクセシビリティ', 'オフライン保存とキャッシュ',
      'ヘルプセンター', 'フィードバックを送信', '利用規約',
      'プライバシーポリシー', '謝辞とアプリについて', 'ログアウト',
      '利用規約', 'プライバシー', '謝辞',
      'ライトモード', 'ダークモード', 'システムに従う',
      'アジア', 'ヨーロッパ', '南北アメリカ', 'オセアニア',
      '練習モード', '時間制限模試', '解答進捗', '結果・振り返りを見る',
      '解答を確認', '次の問題 →', '← 前の問題', '終了して結果を見る',
      '終了して結果を見る', '正解', '不正解', '未解答', '獲得XP',
      'すべて', '不正解のみ', '正解のみ', 'EkoTutor AIにこの問題を質問', 'パック一覧に戻る', '次の単元へ',
      'カリキュラム＆動画', 'PDF教材＆まとめ', '3D動画スタジオ',
      '+ 新しい自習室を作成', '登山者アバタースタジオ', 'アバターを保存',
      'イニシャル', 'キャラ＆アイコン', '自分の写真', '履歴',
      '毎日の学習目標', '連続学習', '合計経験値', '登山を続ける', '登山を始める',
      '自己ベスト', 'チェックポイント一覧', '新しいチャット', '電卓＆クイズ',
      'デイリー＆週間ミッション', 'スピードラン＆1ライフ', '章末ボス戦', '24個のバッジ',
    ],
    ko: [
      '학습', '커뮤니티', '시스템 및 계정',
      '홈', '홈', '학습 및 AI 영상', '등산 퀴즈', '등산',
      'HOTS 문제은행', '문제은행', 'EkoTutor AI', '스터디룸', '스터디룸',
      '챌린지 및 리그', '리그', '설정', '추천',
      '학습 대시보드 및 미션', '학습 및 AI 비디오 스튜디오', '등산 — 경제 체크포인트',
      '경제학 HOTS 문제은행', 'EkoTutor AI — 개인 튜터', '협업 스터디룸',
      '챌린지 및 전국 순위', '설정',
      '완료', '뒤로', '저장', '저장됨!', '취소',
      '확인', '닫기', '일', '{grade}학년',
      '학습하기', '보내기', '초기화', 'AI 질문', '열기', '시작',
      '설정', '계정', '화면, 언어 및 기기', '지원 및 정보',
      '프로필 및 아바타 스튜디오', '학년 및 커리큘럼', '학습 기본 설정',
      '알림', '개인정보 및 내 데이터', '화면 테마 (다크 / 라이트)',
      '앱 언어', '접근성', '오프라인 다운로드 및 저장소',
      '고객센터', '의견 보내기', '서비스 약관',
      '개인정보 처리방침', '감사 인사 및 정보', '로그아웃',
      '약관', '개인정보 처리방침', '감사 인사',
      '라이트 모드', '다크 모드', '시스템 설정 따르기',
      '아시아', '유럽', '북미 및 남미', '오세아니아',
      '연습 모드', '시간 제한 모의고사', '풀이 진행률', '결과 / 요약 보기',
      '정답 확인', '다음 문제 →', '← 이전 문제', '완료 및 결과 보기',
      '종료 및 결과 보기', '정답', '오답', '미응답', '획득 XP',
      '전체', '오답만', '정답만', 'EkoTutor AI에게 질문하기', '패키지 목록으로', '다음 소단원',
      '커리큘럼 및 영상', 'PDF 교재 및 요약', '3D 비디오 스튜디오',
      '+ 새 스터디룸 만들기', '아바타 스튜디오', '아바타 저장',
      '이니셜', '캐릭터 및 아이콘', '내 사진', '기록',
      '일일 학습 목표', '연속 학습', '총 경험치', '등반 계속하기', '등반 시작하기',
      '최고 기록', '체크포인트 목록', '새 대화', '계산기 및 퀴즈',
      '일일 및 주간 미션', '스피드런 및 1목숨', '단원 보스전', '배지 24개',
    ],
    zh: [
      '学习', '社区', '系统与账户',
      '首页', '首页', '课程与AI视频', '登山闯关', '登山',
      'HOTS题库', '题库', 'EkoTutor AI', '学习室', '学习室',
      '挑战与联赛', '联赛', '设置', '热门',
      '学习仪表盘与任务', '课程与AI视频工作室', '登山闯关 — 经济学关卡',
      '经济学HOTS高阶题库', 'EkoTutor AI — 专属导师', '协作学习室',
      '挑战与全国排行榜', '设置',
      '完成', '返回', '保存', '已保存！', '取消',
      '确认', '关闭', '天', '{grade}年级',
      '学习', '发送', '重置', '问AI', '打开', '开始',
      '设置', '账户', '外观、语言与设备', '支持与关于',
      '个人资料与头像工作室', '当前年级与课程', '学习偏好',
      '通知', '隐私与我的数据', '外观（深色 / 浅色模式）',
      '应用语言', '无障碍辅助', '离线下载与缓存',
      '帮助中心', '发送建议与反馈', '服务条款',
      '隐私政策', '致谢与关于', '退出登录',
      '条款', '隐私政策', '致谢',
      '浅色模式', '深色模式', '跟随系统',
      '亚洲', '欧洲', '北美洲与南美洲', '大洋洲',
      '练习模式', '限时模考模式', '做题进度', '查看结果 / 总结',
      '检查答案', '下一题 →', '← 上一题', '完成并查看结果',
      '结束并查看结果', '答对', '答错', '未作答', '获得 XP',
      '全部', '仅错题', '仅对题', '向 EkoTutor AI 提问此题', '返回题包列表', '下一小节',
      '课程与视频', 'PDF 讲义与总结', '3D 视频工作室',
      '+ 创建新学习室', '登山者头像工作室', '保存头像',
      '首字母', '角色与图标', '本地照片', '历史记录',
      '每日学习目标', '连续学习', '总经验值', '继续攀登', '开始攀登',
      '最佳纪录', '关卡列表', '新对话', '计算器与测验',
      '每日与每周任务', '速通与一命模式', '章节首领战', '24 枚徽章',
    ],
    th: [
      'การเรียน', 'ชุมชน', 'ระบบและบัญชี',
      'หน้าหลัก', 'หน้าหลัก', 'เรียนและวิดีโอ AI', 'พิชิตยอดเขา', 'ยอดเขา',
      'คลังข้อสอบ HOTS', 'ข้อสอบ', 'EkoTutor AI', 'ห้องติวออนไลน์', 'ห้องติว',
      'ชาเลนจ์และลีก', 'ลีก', 'การตั้งค่า', 'สนุก',
      'แดชบอร์ดการเรียนและภารกิจ', 'เรียนและสตูดิโอวิดีโอ AI', 'พิชิตยอดเขา — ด่านเศรษฐศาสตร์',
      'คลังข้อสอบ HOTS เศรษฐศาสตร์', 'EkoTutor AI — ติวเตอร์ส่วนตัว', 'ห้องติวร่วมกัน',
      'ชาเลนจ์และอันดับระดับประเทศ', 'การตั้งค่า',
      'เสร็จสิ้น', 'ย้อนกลับ', 'บันทึก', 'บันทึกแล้ว!', 'ยกเลิก',
      'ยืนยัน', 'ปิด', 'วัน', 'ชั้นปีที่ {grade}',
      'เรียน', 'ส่ง', 'รีเซ็ต', 'ถาม AI', 'เปิด', 'เริ่ม',
      'การตั้งค่า', 'บัญชี', 'ธีม ภาษา และอุปกรณ์', 'ช่วยเหลือและเกี่ยวกับ',
      'โปรไฟล์และสตูดิโออวตาร', 'ระดับชั้นและหลักสูตร', 'การตั้งค่าการเรียน',
      'การแจ้งเตือน', 'ความเป็นส่วนตัวและข้อมูล', 'ธีม (โหมดมืด / สว่าง)',
      'ภาษาของแอป', 'การช่วยการเข้าถึง', 'ดาวน์โหลดและพื้นที่ออฟไลน์',
      'ศูนย์ช่วยเหลือ', 'ส่งข้อเสนอแนะ', 'เงื่อนไขการให้บริการ',
      'นโยบายความเป็นส่วนตัว', 'กิตติกรรมประกาศและเกี่ยวกับ', 'ออกจากระบบ',
      'เงื่อนไข', 'ความเป็นส่วนตัว', 'กิตติกรรมประกาศ',
      'โหมดสว่าง', 'โหมดมืด', 'ตามระบบ',
      'เอเชีย', 'ยุโรป', 'อเมริกาเหนือและใต้', 'โอเชียเนีย',
      'โหมดฝึกหัด', 'โหมดสอบจับเวลา', 'ความคืบหน้า', 'ดูผลลัพธ์ / สรุป',
      'ตรวจคำตอบ', 'ข้อถัดไป →', '← ข้อก่อนหน้า', 'เสร็จสิ้นและดูผล',
      'จบและดูผลลัพธ์', 'ตอบถูก', 'ตอบผิด', 'ยังไม่ตอบ', 'XP ที่ได้รับ',
      'ทั้งหมด', 'เฉพาะข้อผิด', 'เฉพาะข้อถูก', 'ถามข้อนี้กับ EkoTutor AI', 'กลับไปหน้ารายการชุดข้อสอบ', 'หัวข้อย่อยถัดไป',
      'หลักสูตรและวิดีโอ', 'เอกสารและสรุป PDF', 'สตูดิโอวิดีโอ 3D',
      '+ สร้างห้องติวใหม่', 'สตูดิโออวตารนักปีนเขา', 'บันทึกอวตาร',
      'อักษรย่อ', 'ตัวละครและไอคอน', 'รูปถ่ายเอง', 'ประวัติ',
      'เป้าหมายการเรียนรายวัน', 'เรียนต่อเนื่อง', 'คะแนนประสบการณ์รวม', 'ปีนต่อ', 'เริ่มปีนเขา',
      'สถิติเวลาดีที่สุด', 'รายการด่าน', 'แชทใหม่', 'เครื่องคิดเลขและควิซ',
      'ภารกิจรายวันและสัปดาห์', 'สปีดรันและ 1 ชีวิต', 'บอสประจำบท', '24 เหรียญตรา',
    ],
    vi: [
      'Học tập', 'Cộng đồng', 'Hệ thống & Tài khoản',
      'Trang chủ', 'Trang chủ', 'Học & Video AI', 'Leo núi kiến thức', 'Leo núi',
      'Ngân hàng câu hỏi HOTS', 'Câu hỏi', 'EkoTutor AI', 'Phòng học nhóm', 'Phòng',
      'Thử thách & Xếp hạng', 'Xếp hạng', 'Cài đặt', 'Hay',
      'Bảng điều khiển học tập & Nhiệm vụ', 'Học tập & Studio Video AI', 'Leo núi — Bản đồ trạm Kinh tế',
      'Ngân hàng câu hỏi HOTS Kinh tế', 'EkoTutor AI — Gia sư cá nhân', 'Phòng học nhóm trực tuyến',
      'Thử thách & Bảng xếp hạng', 'Cài đặt',
      'XONG', 'Quay lại', 'Lưu', 'Đã lưu!', 'Hủy',
      'Xác nhận', 'Đóng', 'ngày', 'Lớp {grade}',
      'Học ngay', 'Gửi', 'Đặt lại', 'Hỏi AI', 'Mở', 'Bắt đầu',
      'Cài đặt', 'TÀI KHOẢN', 'GIAO DIỆN, NGÔN NGỮ & THIẾT BỊ', 'HỖ TRỢ & GIỚI THIỆU',
      'Hồ sơ & Studio Avatar', 'Lớp & Chương trình học', 'Tùy chọn học tập',
      'Thông báo', 'Quyền riêng tư & Dữ liệu', 'Giao diện (Chế độ Tối / Sáng)',
      'Ngôn ngữ ứng dụng', 'Trợ năng', 'Tải xuống & Bộ nhớ ngoại tuyến',
      'Trung tâm trợ giúp', 'Gửi góp ý', 'Điều khoản dịch vụ',
      'Chính sách bảo mật', 'Lời cảm ơn & Giới thiệu', 'ĐĂNG XUẤT',
      'ĐIỀU KHOẢN', 'BẢO MẬT', 'LỜI CẢM ƠN',
      'Chế độ sáng', 'Chế độ tối', 'Theo hệ thống',
      'Châu Á', 'Châu Âu', 'Bắc & Nam Mỹ', 'Châu Đại Dương',
      'Chế độ luyện tập', 'Chế độ thi tính giờ', 'Tiến độ làm bài', 'Xem kết quả / Tổng kết',
      'Kiểm tra đáp án', 'Câu tiếp theo →', '← Câu trước', 'Hoàn thành & Xem kết quả',
      'Kết thúc & Xem kết quả', 'Trả lời đúng', 'Trả lời sai', 'Chưa trả lời', 'XP nhận được',
      'Tất cả', 'Chỉ câu sai', 'Chỉ câu đúng', 'Hỏi EkoTutor AI về câu này', 'Quay lại danh sách gói', 'Chủ đề tiếp theo',
      'Chương trình & Video', 'Sách giáo khoa & Tóm tắt', 'Sách giáo khoa & Tóm tắt',
      '+ Tạo phòng học mới', 'Studio Avatar', 'Lưu Avatar',
      'Chữ viết tắt', 'Nhân vật & Biểu tượng', 'Ảnh của bạn', 'Lịch sử',
      'Mục tiêu học hằng ngày', 'Chuỗi ngày học', 'Tổng điểm kinh nghiệm', 'Tiếp tục leo núi', 'Bắt đầu leo núi',
      'Kỷ lục thời gian', 'Danh sách trạm', 'Cuộc trò chuyện mới', 'Máy tính & Trắc nghiệm',
      'Nhiệm vụ ngày & tuần', 'Tốc độ & 1 Mạng', 'Đấu Boss chương', '24 Huy hiệu',
    ],
    tl: [
      'Pag-aaral', 'Komunidad', 'Sistema at Account',
      'Home', 'Home', 'Aralin at AI Video', 'Akyat-Bundok', 'Bundok',
      'HOTS Question Bank', 'Mga Tanong', 'EkoTutor AI', 'Study Room', 'Room',
      'Mga Hamon at Liga', 'Liga', 'Mga Setting', 'Masaya',
      'Dashboard ng Pag-aaral at Misyon', 'Aralin at AI Video Studio', 'Akyat-Bundok — Mapa ng Ekonomiks',
      'HOTS Question Bank ng Ekonomiks', 'EkoTutor AI — Personal na Guro', 'Sama-samang Study Room',
      'Mga Hamon at Pambansang Ranggo', 'Mga Setting',
      'TAPOS NA', 'Bumalik', 'I-save', 'Nai-save na!', 'Kanselahin',
      'Kumpirmahin', 'Isara', 'araw', 'Baitang {grade}',
      'Pag-aralan', 'Ipadala', 'I-reset', 'Magtanong sa AI', 'Buksan', 'Simulan',
      'Mga Setting', 'ACCOUNT', 'ANYO, WIKA AT DEVICE', 'SUPORTA AT TUNGKOL',
      'Profile at Avatar Studio', 'Aktibong Baitang at Kurikulum', 'Mga Kagustuhan sa Pag-aaral',
      'Mga Abiso', 'Privacy at Aking Data', 'Anyo (Dark / Light Mode)',
      'Wika ng App', 'Accessibility', 'Mga Offline Download at Storage',
      'Help Center', 'Magpadala ng Feedback', 'Mga Tuntunin ng Serbisyo',
      'Patakaran sa Privacy', 'Pasasalamat at Tungkol', 'MAG-LOG OUT',
      'MGA TUNTUNIN', 'PRIVACY', 'PASASALAMAT',
      'Light Mode', 'Dark Mode', 'Sundin ang System',
      'Asya', 'Europa', 'Hilaga at Timog Amerika', 'Oceania',
      'Practice Mode', 'Timed Exam Mode', 'Progreso', 'Tingnan ang Resulta',
      'Suriin ang Sagot', 'Susunod na Tanong →', '← Nakaraan', 'Tapusin at Tingnan ang Resulta',
      'Wakasan at Tingnan ang Resulta', 'Tama', 'Mali', 'Walang Sagot', 'Nakuha na XP',
      'Lahat', 'Mali Lang', 'Tama Lang', 'Itanong Ito sa EkoTutor AI', 'Bumalik sa Mga Pakete', 'Susunod na Paksa',
      'Kurikulum at Video', 'Mga PDF Module', '3D Video Studio',
      '+ Gumawa ng Study Room', 'Avatar Studio', 'I-save ang Avatar',
      'Inisyal', 'Karakter at Icon', 'Sariling Larawan', 'Kasaysayan',
      'Araw-araw na Target', 'Sunod-sunod na Araw', 'Kabuuang XP', 'Ipagpatuloy ang Pag-akyat', 'Simulan ang Pag-akyat',
      'Pinakamabilis na Oras', 'Mga Checkpoint', 'Bagong Usapan', 'Calculator at Quiz',
      'Araw-araw at Lingguhang Misyon', 'Speedrun at 1-Buhay', 'Boss ng Kabanata', '24 na Badge',
    ],
    hi: [
      'अध्ययन', 'समुदाय', 'सिस्टम और खाता',
      'होम', 'होम', 'अध्ययन और AI वीडियो', 'पर्वतारोहण क्विज़', 'पर्वत',
      'HOTS प्रश्न बैंक', 'प्रश्न बैंक', 'EkoTutor AI', 'स्टडी रूम', 'रूम',
      'चुनौतियाँ और लीग', 'लीग', 'सेटिंग्स', 'रोचक',
      'अध्ययन डैशबोर्ड और मिशन', 'अध्ययन और AI वीडियो स्टूडियो', 'पर्वतारोहण — अर्थशास्त्र पड़ाव',
      'अर्थशास्त्र HOTS प्रश्न बैंक', 'EkoTutor AI — निजी शिक्षक', 'सहयोगी स्टडी रूम',
      'चुनौतियाँ और राष्ट्रीय रैंकिंग', 'सेटिंग्स',
      'पूर्ण', 'वापस', 'सहेजें', 'सहेजा गया!', 'रद्द करें',
      'पुष्टि करें', 'बंद करें', 'दिन', 'कक्षा {grade}',
      'पढ़ें', 'भेजें', 'रीसेट', 'AI से पूछें', 'खोलें', 'शुरू करें',
      'सेटिंग्स', 'खाता', 'दिखावट, भाषा और उपकरण', 'सहायता और परिचय',
      'प्रोफ़ाइल और अवतार स्टूडियो', 'सक्रिय कक्षा और पाठ्यक्रम', 'अध्ययन प्राथमिकताएँ',
      'सूचनाएँ', 'गोपनीयता और मेरा डेटा', 'दिखावट (डार्क / लाइट मोड)',
      'ऐप की भाषा', 'सुलभता', 'ऑफ़लाइन डाउनलोड और स्टोरेज',
      'सहायता केंद्र', 'सुझाव भेजें', 'सेवा की शर्तें',
      'गोपनीयता नीति', 'आभार और परिचय', 'लॉग आउट',
      'शर्तें', 'गोपनीयता नीति', 'आभार',
      'लाइट मोड', 'डार्क मोड', 'सिस्टम के अनुसार',
      'एशिया', 'यूरोप', 'उत्तर और दक्षिण अमेरिका', 'ओशिनिया',
      'अभ्यास मोड', 'समयबद्ध परीक्षा मोड', 'प्रगति', 'परिणाम / सारांश देखें',
      'उत्तर जाँचें', 'अगला प्रश्न →', '← पिछला', 'समाप्त करें और परिणाम देखें',
      'समाप्त करें और परिणाम देखें', 'सही उत्तर', 'गलत उत्तर', 'अनुत्तरित', 'अर्जित XP',
      'सभी', 'केवल गलत', 'केवल सही', 'EkoTutor AI से यह प्रश्न पूछें', 'पैकेज सूची पर लौटें', 'अगला उप-अध्याय',
      'पाठ्यक्रम और वीडियो', 'PDF मॉड्यूल और नोट्स', '3D वीडियो स्टूडियो',
      '+ नया स्टडी रूम बनाएँ', 'अवतार स्टूडियो', 'अवतार सहेजें',
      'आद्याक्षर', 'पात्र और आइकन', 'अपनी फ़ोटो', 'इतिहास',
      'दैनिक अध्ययन लक्ष्य', 'निरंतर अध्ययन', 'कुल अनुभव अंक', 'चढ़ाई जारी रखें', 'चढ़ाई शुरू करें',
      'सर्वश्रेष्ठ समय', 'पड़ाव सूची', 'नई बातचीत', 'कैलकुलेटर और क्विज़',
      'दैनिक और साप्ताहिक मिशन', 'स्पीडरन और 1-जीवन', 'अध्याय बॉस', '24 बैज',
    ],
    ar: [
      'التعلم', 'المجتمع', 'النظام والحساب',
      'الرئيسية', 'الرئيسية', 'الدروس وفيديو AI', 'تسلق القمة', 'القمة',
      'بنك أسئلة HOTS', 'الأسئلة', 'EkoTutor AI', 'غرفة الدراسة', 'الغرفة',
      'التحديات والدوري', 'الدوري', 'الإعدادات', 'ممتع',
      'لوحة التعلم والمهام اليومية', 'استوديو الدروس وفيديو AI', 'تسلق القمة — محطات الاقتصاد',
      'بنك أسئلة الاقتصاد HOTS', 'EkoTutor AI — المعلم الذكي', 'غرفة الدراسة التعاونية',
      'التحديات ولوحة المتصدرين', 'الإعدادات',
      'تم', 'رجوع', 'حفظ', 'تم الحفظ!', 'إلغاء',
      'تأكيد', 'إغلاق', 'أيام', 'الصف {grade}',
      'ادرس', 'إرسال', 'إعادة ضبط', 'اسأل AI', 'فتح', 'ابدأ',
      'الإعدادات', 'الحساب', 'المظهر واللغة والجهاز', 'الدعم وحول التطبيق',
      'الملف الشخصي واستوديو الصورة', 'الصف والمنهج النشط', 'تفضيلات التعلم',
      'الإشعارات', 'الخصوصية وبياناتي', 'المظهر (الوضع الداكن / الفاتح)',
      'لغة التطبيق', 'إمكانية الوصول', 'التنزيلات والتخزين دون اتصال',
      'مركز المساعدة', 'إرسال ملاحظات', 'شروط الخدمة',
      'سياسة الخصوصية', 'الشكر وحول التطبيق', 'تسجيل الخروج',
      'الشروط', 'الخصوصية', 'الشكر',
      'الوضع الفاتح', 'الوضع الداكن', 'مطابقة النظام',
      'آسيا', 'أوروبا', 'الأمريكتان', 'أوقيانوسيا',
      'وضع التدريب', 'وضع الاختبار المؤقت', 'تقدم الحل', 'عرض النتائج والملخص',
      'تحقق من الإجابة', 'السؤال التالي →', '← السابق', 'إنهاء وعرض النتيجة',
      'إنهاء وعرض النتيجة', 'إجابة صحيحة', 'إجابة خاطئة', 'غير مجاب', 'نقاط XP المكتسبة',
      'الكل', 'الخاطئة فقط', 'الصحيحة فقط', 'اسأل EkoTutor AI عن هذا السؤال', 'العودة لقائمة الحزم', 'القسم التالي',
      'المنهج والفيديوهات', 'ملخصات وملفات PDF', 'استوديو الفيديو 3D',
      '+ إنشاء غرفة دراسة جديدة', 'استوديو الصورة الرمزية', 'حفظ الصورة',
      'الأحرف الأولى', 'الشخصية والأيقونات', 'صورتك الخاصة', 'السجل',
      'هدف الدراسة اليومي', 'سلسلة التعلم', 'إجمالي نقاط الخبرة', 'متابعة التسلق', 'بدء التسلق',
      'أفضل وقت', 'قائمة المحطات', 'محادثة جديدة', 'الحاسبة والاختبار',
      'المهام اليومية والأسبوعية', 'السرعة وحياة واحدة', 'تحدي زعيم الفصل', '24 شارة',
    ],
    de: [
      'Lernen', 'Community', 'System & Konto',
      'Start', 'Start', 'Lernen & KI-Videos', 'Bergaufstieg', 'Berg',
      'HOTS-Fragendatenbank', 'Fragen', 'EkoTutor AI', 'Lernraum', 'Raum',
      'Challenges & Liga', 'Liga', 'Einstellungen', 'Spaß',
      'Akademische Übersicht & Gipfel-Missionen', 'Lernen & KI-Videostudio', 'Bergaufstieg — Wirtschafts-Etappen',
      'HOTS-Wirtschafts-Fragendatenbank', 'EkoTutor AI — Persönlicher Lerncoach', 'Gemeinsamer Lernraum',
      'Challenges & Nationale Rangliste', 'Einstellungen',
      'FERTIG', 'Zurück', 'Speichern', 'Gespeichert!', 'Abbrechen',
      'Bestätigen', 'Schließen', 'Tage', 'Klasse {grade}',
      'Lernen', 'Senden', 'Zurücksetzen', 'KI fragen', 'Öffnen', 'Starten',
      'Einstellungen', 'KONTO', 'DARSTELLUNG, SPRACHE & GERÄT', 'SUPPORT & ÜBER',
      'Profil & Avatar-Studio', 'Aktive Klasse & Lehrplan', 'Lernpräferenzen',
      'Benachrichtigungen', 'Datenschutz & Meine Daten', 'Darstellung (Dunkel / Hell)',
      'App-Sprache', 'Barrierefreiheit', 'Offline-Downloads & Speicher',
      'Hilfecenter', 'Feedback senden', 'Nutzungsbedingungen',
      'Datenschutzerklärung', 'Danksagungen & Über', 'ABMELDEN',
      'BEDINGUNGEN', 'DATENSCHUTZ', 'DANKSAGUNGEN',
      'Heller Modus', 'Dunkler Modus', 'Systemstandard',
      'Asien', 'Europa', 'Nord- & Südamerika', 'Ozeanien',
      'Übungsmodus', 'Zeit-Prüfungsmodus', 'Bearbeitet', 'Ergebnis / Übersicht',
      'Antwort prüfen', 'Nächste Frage →', '← Zurück', 'Beenden & Ergebnis ansehen',
      'Beenden & Ergebnis ansehen', 'Richtig', 'Falsch', 'Unbeantwortet', 'Erhaltene XP',
      'Alle', 'Nur Falsche', 'Nur Richtige', 'EkoTutor AI zu dieser Frage fragen', 'Zurück zur Paketliste', 'Nächstes Unterkapitel',
      'Lehrplan & Videos', 'PDF-Module & Notizen', '3D-Videostudio',
      '+ Neuen Lernraum erstellen', 'Kletterer-Avatar-Studio', 'Avatar speichern',
      'Initialen', 'Charakter & Symbol', 'Eigenes Foto', 'Verlauf',
      'Tägliches Lernziel', 'Lernserie', 'Gesamte Erfahrungspunkte', 'Aufstieg fortsetzen', 'Aufstieg starten',
      'Bestzeit', 'Etappenübersicht', 'Neuer Chat', 'Rechner & Quiz',
      'Tages- & Wochenmissionen', 'Speedrun & 1-Leben', 'Kapitel-Bosse', '24 Abzeichen',
    ],
    fr: [
      'Apprendre', 'Communauté', 'Système et Compte',
      'Accueil', 'Accueil', 'Cours et Vidéos IA', 'Ascension', 'Montagne',
      'Banque de Questions HOTS', 'Questions', 'EkoTutor AI', 'Salle d’étude', 'Salle',
      'Défis et Ligue', 'Ligue', 'Paramètres', 'Fun',
      'Tableau de bord et Missions', 'Cours et Studio Vidéo IA', 'Ascension — Étapes d’Économie',
      'Banque de Questions HOTS Économie', 'EkoTutor AI — Coach Personnel', 'Salle d’étude Collaborative',
      'Défis et Classement National', 'Paramètres',
      'TERMINÉ', 'Retour', 'Enregistrer', 'Enregistré !', 'Annuler',
      'Confirmer', 'Fermer', 'jours', 'Classe {grade}',
      'Étudier', 'Envoyer', 'Réinitialiser', 'Demander à l’IA', 'Ouvrir', 'Démarrer',
      'Paramètres', 'COMPTE', 'APPARENCE, LANGUE ET APPAREIL', 'ASSISTANCE ET À PROPOS',
      'Profil et Studio Avatar', 'Classe et Programme Actifs', 'Préférences d’apprentissage',
      'Notifications', 'Confidentialité et Données', 'Apparence (Sombre / Clair)',
      'Langue de l’application', 'Accessibilité', 'Téléchargements et Stockage Hors-ligne',
      'Centre d’aide', 'Envoyer un avis', 'Conditions d’utilisation',
      'Politique de confidentialité', 'Remerciements et À propos', 'SE DÉCONNECTER',
      'CONDITIONS', 'CONFIDENTIALITÉ', 'REMERCIEMENTS',
      'Mode Clair', 'Mode Sombre', 'Suivre le système',
      'Asie', 'Europe', 'Amérique du Nord et du Sud', 'Océanie',
      'Mode Entraînement', 'Mode Examen Chronométré', 'Progression', 'Voir les résultats / Bilan',
      'Vérifier la réponse', 'Question suivante →', '← Précédente', 'Terminer et voir les résultats',
      'Terminer et voir les résultats', 'Correctes', 'Incorrectes', 'Sans réponse', 'XP gagnés',
      'Tout', 'Erreurs uniquement', 'Bonnes uniquement', 'Demander à EkoTutor AI', 'Retour aux packs', 'Sous-chapitre suivant',
      'Programme et Vidéos', 'Modules et Fiches PDF', 'Studio Vidéo 3D',
      '+ Créer une salle d’étude', 'Studio Avatar', 'Enregistrer l’avatar',
      'Initiales', 'Personnage et Icône', 'Ma photo', 'Historique',
      'Objectif quotidien', 'Série d’étude', 'Expérience totale', 'Continuer l’ascension', 'Commencer l’ascension',
      'Meilleur temps', 'Liste des étapes', 'Nouvelle discussion', 'Calculatrice et Quiz',
      'Missions du jour et semaine', 'Speedrun et 1 Vie', 'Boss de chapitre', '24 Badges',
    ],
    es: [
      'Aprender', 'Comunidad', 'Sistema y Cuenta',
      'Inicio', 'Inicio', 'Aprender y Videos IA', 'Escalada', 'Montaña',
      'Banco de Preguntas HOTS', 'Preguntas', 'EkoTutor AI', 'Sala de Estudio', 'Sala',
      'Desafíos y Liga', 'Liga', 'Configuración', 'Genial',
      'Panel Académico y Misiones', 'Estudio y Videos IA', 'Escalada — Puntos de Economía',
      'Banco de Preguntas HOTS Economía', 'EkoTutor AI — Tutor Personal', 'Sala de Estudio Colaborativa',
      'Desafíos y Clasificación Nacional', 'Configuración',
      'LISTO', 'Volver', 'Guardar', '¡Guardado!', 'Cancelar',
      'Confirmar', 'Cerrar', 'días', 'Grado {grade}',
      'Estudiar', 'Enviar', 'Restablecer', 'Preguntar a IA', 'Abrir', 'Iniciar',
      'Configuración', 'CUENTA', 'APARIENCIA, IDIOMA Y DISPOSITIVO', 'SOPORTE Y ACERCA DE',
      'Perfil y Estudio de Avatar', 'Grado y Currículo Activo', 'Preferencias de Aprendizaje',
      'Notificaciones', 'Privacidad y Mis Datos', 'Apariencia (Modo Oscuro / Claro)',
      'Idioma de la aplicación', 'Accesibilidad', 'Descargas y Almacenamiento Sin Conexión',
      'Centro de Ayuda', 'Enviar Comentarios', 'Términos de Servicio',
      'Política de Privacidad', 'Agradecimientos y Acerca de', 'CERRAR SESIÓN',
      'TÉRMINOS', 'PRIVACIDAD', 'AGRADECIMIENTOS',
      'Modo Claro', 'Modo Oscuro', 'Seguir al Sistema',
      'Asia', 'Europa', 'América del Norte y del Sur', 'Oceanía',
      'Modo Práctica', 'Modo Examen con Tiempo', 'Progreso', 'Ver Resultados / Resumen',
      'Comprobar Respuesta', 'Siguiente Pregunta →', '← Anterior', 'Finalizar y Ver Resultados',
      'Terminar y Ver Resultados', 'Correctas', 'Incorrectas', 'Sin responder', 'XP Ganados',
      'Todas', 'Solo Incorrectas', 'Solo Correctas', 'Preguntar a EkoTutor AI', 'Volver a Paquetes', 'Siguiente Subtema',
      'Currículo y Videos', 'Módulos y Resúmenes PDF', 'Estudio de Video 3D',
      '+ Crear Nueva Sala', 'Estudio de Avatar', 'Guardar Avatar',
      'Iniciales', 'Personaje e Ícono', 'Foto Propia', 'Historial',
      'Meta Diaria de Estudio', 'Racha de Estudio', 'Experiencia Total', 'Seguir Escalando', 'Empezar a Escalar',
      'Mejor Tiempo', 'Lista de Puestos', 'Nuevo chat', 'Calculadora y Quiz',
      'Misiones Diarias y Semanales', 'Speedrun y 1 Vida', 'Jefes de Capítulo', '24 Insignias',
    ],
    it: [
      'Studia', 'Community', 'Sistema e Account',
      'Home', 'Home', 'Studia e Video IA', 'Scalata', 'Montagna',
      'Banca Domande HOTS', 'Domande', 'EkoTutor AI', 'Aula Studio', 'Aula',
      'Sfide e Lega', 'Lega', 'Impostazioni', 'Top',
      'Dashboard Accademica e Missioni', 'Studia e Studio Video IA', 'Scalata — Tappe di Economia',
      'Banca Domande HOTS Economia', 'EkoTutor AI — Tutor Personale', 'Aula Studio Collaborativa',
      'Sfide e Classifica Nazionale', 'Impostazioni',
      'FATTO', 'Indietro', 'Salva', 'Salvato!', 'Annulla',
      'Conferma', 'Chiudi', 'giorni', 'Classe {grade}',
      'Studia', 'Invia', 'Reimposta', 'Chiedi all’IA', 'Apri', 'Inizia',
      'Impostazioni', 'ACCOUNT', 'ASPETTO, LINGUA E DISPOSITIVO', 'SUPPORTO E INFO',
      'Profilo e Studio Avatar', 'Classe e Programma Attivo', 'Preferenze di Studio',
      'Notifiche', 'Privacy e I Miei Dati', 'Aspetto (Chiaro / Scuro)',
      'Lingua dell’app', 'Accessibilità', 'Download e Archiviazione Offline',
      'Centro Assistenza', 'Invia Feedback', 'Termini di Servizio',
      'Informativa sulla Privacy', 'Ringraziamenti e Info', 'ESCI',
      'TERMINI', 'PRIVACY', 'RINGRAZIAMENTI',
      'Modalità Chiara', 'Modalità Scura', 'Segui il Sistema',
      'Asia', 'Europa', 'Nord e Sud America', 'Oceania',
      'Modalità Pratica', 'Esame a Tempo', 'Avanzamento', 'Vedi Risultati / Riepilogo',
      'Verifica Risposta', 'Prossima Domanda →', '← Precedente', 'Termina e Vedi Risultati',
      'Concludi e Vedi Risultati', 'Corrette', 'Errate', 'Senza risposta', 'XP Ottenuti',
      'Tutte', 'Solo Errate', 'Solo Corrette', 'Chiedi a EkoTutor AI', 'Torna ai Pacchetti', 'Sottocapitolo Successivo',
      'Programma e Video', 'Libri di testo e Riassunti', 'Libri di testo e Riassunti',
      '+ Crea Nuova Aula Studio', 'Studio Avatar', 'Salva Avatar',
      'Iniziali', 'Personaggio e Icona', 'Foto Personale', 'Cronologia',
      'Obiettivo Giornaliero', 'Serie di Studio', 'Esperienza Totale', 'Continua la Scalata', 'Inizia la Scalata',
      'Miglior Tempo', 'Elenco Tappe', 'Nuova chat', 'Calcolatrice e Quiz',
      'Missioni Giornaliere e Settimanali', 'Speedrun e 1 Vita', 'Boss di Capitolo', '24 Distintivi',
    ],
    nl: [
      'Leren', 'Community', 'Systeem & Account',
      'Start', 'Start', 'Leren & AI-video’s', 'Bergbeklimmen', 'Berg',
      'HOTS-Vragenbank', 'Vragen', 'EkoTutor AI', 'Studieruimte', 'Ruimte',
      'Uitdagingen & Competitie', 'Competitie', 'Instellingen', 'Leuk',
      'Studiedashboard & Missies', 'Leren & AI-Videostudio', 'Bergbeklimmen — Economie-etappes',
      'Economie HOTS-Vragenbank', 'EkoTutor AI — Persoonlijke Coach', 'Samenwerkende Studieruimte',
      'Uitdagingen & Nationale Ranglijst', 'Instellingen',
      'KLAAR', 'Terug', 'Opslaan', 'Opgeslagen!', 'Annuleren',
      'Bevestigen', 'Sluiten', 'dagen', 'Klas {grade}',
      'Bestuderen', 'Versturen', 'Resetten', 'Vraag AI', 'Openen', 'Starten',
      'Instellingen', 'ACCOUNT', 'WEERGAVE, TAAL & APPARAAT', 'ONDERSTEUNING & OVER',
      'Profiel & Avatar Studio', 'Actieve Klas & Curriculum', 'Leervoorkeuren',
      'Meldingen', 'Privacy & Mijn Gegevens', 'Weergave (Donker / Licht)',
      'App-taal', 'Toegankelijkheid', 'Offline Downloads & Opslag',
      'Helpcentrum', 'Feedback versturen', 'Servicevoorwaarden',
      'Privacybeleid', 'Dankwoord & Over', 'UITLOGGEN',
      'VOORWAARDEN', 'PRIVACY', 'DANKWOORD',
      'Lichte Modus', 'Donkere Modus', 'Systeem volgen',
      'Azië', 'Europa', 'Noord- & Zuid-Amerika', 'Oceanië',
      'Oefenmodus', 'Tijdsexamenmodus', 'Voortgang', 'Resultaten / Overzicht',
      'Antwoord controleren', 'Volgende vraag →', '← Vorige', 'Voltooien & Resultaat bekijken',
      'Beëindigen & Resultaat', 'Juist', 'Onjuist', 'Onbeantwoord', 'Verdiende XP',
      'Alle', 'Alleen Onjuist', 'Alleen Juist', 'Vraag EkoTutor AI over deze vraag', 'Terug naar pakketten', 'Volgende subparagraaf',
      'Curriculum & Video’s', 'PDF-modules & Samenvattingen', '3D-Videostudio',
      '+ Nieuwe Studieruimte', 'Avatar Studio', 'Avatar opslaan',
      'Initialen', 'Karakter & Icoon', 'Eigen Foto', 'Geschiedenis',
      'Dagelijks Leerdoel', 'Leerreeks', 'Totale Ervaring', 'Verder klimmen', 'Begin met klimmen',
      'Beste tijd', 'Etappelijst', 'Nieuwe chat', 'Rekenmachine & Quiz',
      'Dag- & Weekmissies', 'Speedrun & 1 Leven', 'Hoofdstuk-bazen', '24 Badges',
    ],
    pt: [
      'Aprender', 'Comunidade', 'Sistema e Conta',
      'Início', 'Início', 'Aulas e Vídeos IA', 'Escalada', 'Montanha',
      'Banco de Questões HOTS', 'Questões', 'EkoTutor AI', 'Sala de Estudo', 'Sala',
      'Desafios e Liga', 'Liga', 'Configurações', 'Legal',
      'Painel Acadêmico e Missões', 'Aulas e Estúdio de Vídeo IA', 'Escalada — Etapas de Economia',
      'Banco de Questões HOTS Economia', 'EkoTutor AI — Tutor Pessoal', 'Sala de Estudo Colaborativa',
      'Desafios e Ranking Nacional', 'Configurações',
      'CONCLUÍDO', 'Voltar', 'Salvar', 'Salvo!', 'Cancelar',
      'Confirmar', 'Fechar', 'dias', 'Série {grade}',
      'Estudar', 'Enviar', 'Redefinir', 'Perguntar à IA', 'Abrir', 'Iniciar',
      'Configurações', 'CONTA', 'APARÊNCIA, IDIOMA E DISPOSITIVO', 'SUPORTE E SOBRE',
      'Perfil e Estúdio de Avatar', 'Série e Currículo Ativo', 'Preferências de Estudo',
      'Notificações', 'Privacidade e Meus Dados', 'Aparência (Escuro / Claro)',
      'Idioma do Aplicativo', 'Acessibilidade', 'Downloads e Armazenamento Offline',
      'Central de Ajuda', 'Enviar Sugestões', 'Termos de Serviço',
      'Política de Privacidade', 'Agradecimentos e Sobre', 'SAIR',
      'TERMOS', 'PRIVACIDADE', 'AGRADECIMENTOS',
      'Modo Claro', 'Modo Escuro', 'Seguir Sistema',
      'Ásia', 'Europa', 'América do Norte e do Sul', 'Oceania',
      'Modo Prática', 'Simulado Cronometrado', 'Progresso', 'Ver Resultados / Resumo',
      'Verificar Resposta', 'Próxima Questão →', '← Anterior', 'Finalizar e Ver Resultado',
      'Encerrar e Ver Resultado', 'Corretas', 'Erradas', 'Sem resposta', 'XP Obtidos',
      'Todas', 'Somente Erradas', 'Somente Corretas', 'Perguntar ao EkoTutor AI', 'Voltar aos Pacotes', 'Próximo Subcapítulo',
      'Currículo e Vídeos', 'Módulos e Resumos PDF', 'Estúdio de Vídeo 3D',
      '+ Criar Nova Sala', 'Estúdio de Avatar', 'Salvar Avatar',
      'Iniciais', 'Personagem e Ícone', 'Foto Própria', 'Histórico',
      'Meta Diária de Estudo', 'Sequência de Estudo', 'Experiência Total', 'Continuar Escalada', 'Iniciar Escalada',
      'Melhor Tempo', 'Lista de Etapas', 'Nova conversa', 'Calculadora e Quiz',
      'Missões Diárias e Semanais', 'Speedrun e 1 Vida', 'Chefes de Capítulo', '24 Emblemas',
    ],
    pl: [
      'Nauka', 'Społeczność', 'System i Konto',
      'Start', 'Start', 'Nauka i Wideo AI', 'Wspinaczka', 'Góry',
      'Baza Pytań HOTS', 'Pytania', 'EkoTutor AI', 'Pokój Nauki', 'Pokój',
      'Wyzwania i Liga', 'Liga', 'Ustawienia', 'Hit',
      'Panel Nauki i Misje', 'Nauka i Studio Wideo AI', 'Wspinaczka — Etapy Ekonomii',
      'Baza Pytań HOTS Ekonomia', 'EkoTutor AI — Osobisty Trener', 'Wspólny Pokój Nauki',
      'Wyzwania i Ranking Krajowy', 'Ustawienia',
      'GOTOWE', 'Wstecz', 'Zapisz', 'Zapisano!', 'Anuluj',
      'Potwierdź', 'Zamknij', 'dni', 'Klasa {grade}',
      'Ucz się', 'Wyślij', 'Resetuj', 'Zapytaj AI', 'Otwórz', 'Start',
      'Ustawienia', 'KONTO', 'WYGLĄD, JĘZYK I URZĄDZENIE', 'WSPARCIE I INFORMACJE',
      'Profil i Studio Awatara', 'Aktywna Klasa i Program', 'Preferencje Nauki',
      'Powiadomienia', 'Prywatność i Moje Dane', 'Wygląd (Tryb Ciemny / Jasny)',
      'Język aplikacji', 'Dostępność', 'Pobrane i Pamięć Offline',
      'Centrum Pomocy', 'Wyślij Opinię', 'Warunki Korzystania',
      'Polityka Prywatności', 'Podziękowania i O Aplikacji', 'WYLOGUJ SIĘ',
      'WARUNKI', 'PRYWATNOŚĆ', 'PODZIĘKOWANIA',
      'Tryb Jasny', 'Tryb Ciemny', 'Zgodnie z Systemem',
      'Azja', 'Europa', 'Ameryka Płn. i Płd.', 'Oceania',
      'Tryb Ćwiczeń', 'Egzamin na Czas', 'Postęp', 'Zobacz Wyniki / Podsumowanie',
      'Sprawdź Odpowiedź', 'Następne Pytanie →', '← Poprzednie', 'Zakończ i Zobacz Wynik',
      'Zakończ i Zobacz Wynik', 'Poprawne', 'Błędne', 'Bez odpowiedzi', 'Zdobyte XP',
      'Wszystkie', 'Tylko Błędne', 'Tylko Poprawne', 'Zapytaj EkoTutor AI o to pytanie', 'Powrót do Pakietów', 'Następny Podrozdział',
      'Program i Wideo', 'Moduły i Notatki PDF', 'Studio Wideo 3D',
      '+ Utwórz Pokój Nauki', 'Studio Awatara', 'Zapisz Awatar',
      'Inicjały', 'Postać i Ikona', 'Własne Zdjęcie', 'Historia',
      'Dzienny Cel Nauki', 'Seria Nauki', 'Łączne XP', 'Kontynuuj Wspinaczkę', 'Rozpocznij Wspinaczkę',
      'Najlepszy Czas', 'Lista Etapów', 'Nowy czat', 'Kalkulator i Quiz',
      'Misje Dzienne i Tygodniowe', 'Speedrun i 1 Życie', 'Bossowie Rozdziałów', '24 Odznaki',
    ],
    tr: [
      'Öğren', 'Topluluk', 'Sistem ve Hesap',
      'Ana Sayfa', 'Ana Sayfa', 'Dersler ve AI Video', 'Zirve Tırmanışı', 'Dağ',
      'HOTS Soru Bankası', 'Sorular', 'EkoTutor AI', 'Çalışma Odası', 'Oda',
      'Görevler ve Lig', 'Lig', 'Ayarlar', 'Popüler',
      'Akademik Panel ve Görevler', 'Dersler ve AI Video Stüdyosu', 'Zirve Tırmanışı — Ekonomi Durakları',
      'Ekonomi HOTS Soru Bankası', 'EkoTutor AI — Kişisel Koç', 'Ortak Çalışma Odası',
      'Görevler ve Ulusal Sıralama', 'Ayarlar',
      'BİTTİ', 'Geri', 'Kaydet', 'Kaydedildi!', 'İptal',
      'Onayla', 'Kapat', 'gün', 'Sınıf {grade}',
      'Çalış', 'Gönder', 'Sıfırla', 'AI’ya Sor', 'Aç', 'Başla',
      'Ayarlar', 'HESAP', 'GÖRÜNÜM, DİL VE CİHAZ', 'DESTEK VE HAKKINDA',
      'Profil ve Avatar Stüdyosu', 'Aktif Sınıf ve Müfredat', 'Öğrenme Tercihleri',
      'Bildirimler', 'Gizlilik ve Verilerim', 'Görünüm (Koyu / Açık Mod)',
      'Uygulama Dili', 'Erişilebilirlik', 'Çevrimdışı İndirmeler ve Depolama',
      'Yardım Merkezi', 'Geri Bildirim Gönder', 'Hizmet Şartları',
      'Gizlilik Politikası', 'Teşekkürler ve Hakkında', 'ÇIKIŞ YAP',
      'ŞARTLAR', 'GİZLİLİK', 'TEŞEKKÜRLER',
      'Açık Mod', 'Koyu Mod', 'Sistemi Takip Et',
      'Asya', 'Avrupa', 'Kuzey ve Güney Amerika', 'Okyanusya',
      'Alıştırma Modu', 'Süreli Sınav Modu', 'İlerleme', 'Sonuçları / Özeti Gör',
      'Cevabı Kontrol Et', 'Sonraki Soru →', '← Önceki', 'Bitir ve Sonucu Gör',
      'Bitir ve Sonucu Gör', 'Doğru', 'Yanlış', 'Boş', 'Kazanılan XP',
      'Tümü', 'Sadece Yanlışlar', 'Sadece Doğrular', 'Bu Soruyu EkoTutor AI’ya Sor', 'Paketlere Dön', 'Sonraki Alt Konu',
      'Müfredat ve Videolar', 'PDF Modülleri ve Özetler', '3D Video Stüdyosu',
      '+ Yeni Çalışma Odası', 'Avatar Stüdyosu', 'Avatarı Kaydet',
      'Baş Harfler', 'Karakter ve Simge', 'Kendi Fotoğrafın', 'Geçmiş',
      'Günlük Çalışma Hedefi', 'Çalışma Serisi', 'Toplam Deneyim', 'Tırmanışa Devam Et', 'Tırmanışa Başla',
      'En İyi Süre', 'Durak Listesi', 'Yeni sohbet', 'Hesap Makinesi ve Quiz',
      'Günlük ve Haftalık Görevler', 'Hız Turu ve 1 Can', 'Bölüm Patronları', '24 Rozet',
    ],
    ru: [
      'Обучение', 'Сообщество', 'Система и аккаунт',
      'Главная', 'Главная', 'Уроки и AI-видео', 'Восхождение', 'Гора',
      'Банк заданий HOTS', 'Задания', 'EkoTutor AI', 'Учебная комната', 'Комната',
      'Вызовы и рейтинг', 'Лига', 'Настройки', 'Хит',
      'Учебная панель и миссии', 'Уроки и AI-видеостудия', 'Восхождение — этапы экономики',
      'Банк заданий HOTS по экономике', 'EkoTutor AI — личный наставник', 'Совместная учебная комната',
      'Вызовы и национальный рейтинг', 'Настройки',
      'ГОТОВО', 'Назад', 'Сохранить', 'Сохранено!', 'Отмена',
      'Подтвердить', 'Закрыть', 'дн.', '{grade} класс',
      'Изучать', 'Отправить', 'Сбросить', 'Спросить ИИ', 'Открыть', 'Начать',
      'Настройки', 'АККАУНТ', 'ЭКРАН, ЯЗЫК И УСТРОЙСТВО', 'ПОДДЕРЖКА И О ПРИЛОЖЕНИИ',
      'Профиль и студия аватара', 'Активный класс и программа', 'Настройки обучения',
      'Уведомления', 'Конфиденциальность и данные', 'Оформление (тёмная / светлая)',
      'Язык приложения', 'Доступность', 'Офлайн-загрузки и память',
      'Справочный центр', 'Отправить отзыв', 'Условия использования',
      'Политика конфиденциальности', 'Благодарности и о нас', 'ВЫЙТИ',
      'УСЛОВИЯ', 'КОНФИДЕНЦИАЛЬНОСТЬ', 'БЛАГОДАРНОСТИ',
      'Светлая тема', 'Тёмная тема', 'Системная',
      'Азия', 'Европа', 'Северная и Южная Америка', 'Океания',
      'Режим тренировки', 'Экзамен на время', 'Прогресс решения', 'Результаты / Сводка',
      'Проверить ответ', 'Следующий вопрос →', '← Назад', 'Завершить и смотреть итоги',
      'Закончить и смотреть итоги', 'Верно', 'Неверно', 'Без ответа', 'Получено XP',
      'Все', 'Только ошибки', 'Только верные', 'Спросить EkoTutor AI об этом', 'К списку пакетов', 'Следующий подраздел',
      'Программа и видео', 'PDF-модули и конспекты', '3D-видеостудия',
      '+ Создать учебную комнату', 'Студия аватара', 'Сохранить аватар',
      'Инициалы', 'Персонаж и значок', 'Своё фото', 'История',
      'Дневная цель обучения', 'Серия дней', 'Всего очков опыта', 'Продолжить подъём', 'Начать подъём',
      'Лучшее время', 'Список этапов', 'Новый диалог', 'Калькулятор и тест',
      'Дневные и недельные миссии', 'Спидран и 1 жизнь', 'Боссы глав', '24 значка',
    ],
    mi: [
      'Ako', 'Hapori', 'Pūnaha me te Pūkete',
      'Kāinga', 'Kāinga', 'Ako me ngā Ataata AI', 'Piki Maunga', 'Maunga',
      'Pātaka Pātai HOTS', 'Ngā Pātai', 'EkoTutor AI', 'Rūma Ako', 'Rūma',
      'Wero me te Rīki', 'Rīki', 'Ngā Tautuhinga', 'Pārekareka',
      'Papa Ako me ngā Kaupapa', 'Ako me te Taiwhanga Ataata AI', 'Piki Maunga — Mahere Ōhanga',
      'Pātaka Pātai HOTS Ōhanga', 'EkoTutor AI — Kaiako Whaiaro', 'Rūma Ako Tahi',
      'Wero me te Rārangi Rīki', 'Ngā Tautuhinga',
      'KUA OTI', 'Hoki', 'Tiaki', 'Kua tiakina!', 'Whakakore',
      'Whakaū', 'Kati', 'rā', 'Tau {grade}',
      'Ako', 'Tuku', 'Tautuhi anō', 'Pātai AI', 'Tuwhera', 'Tīmata',
      'Ngā Tautuhinga', 'PŪKETE', 'ĀHUA, REO ME TE PŪRERE', 'TAUTOKO ME TE MŌHIOHIO',
      'Kōtaha me te Taiwhanga Avatar', 'Tau me te Marautanga', 'Manakohanga Ako',
      'Ngā Whakamōhiotanga', 'Tūmataiti me aku Raraunga', 'Āhua (Aratau Pōuri / Mārama)',
      'Reo o te Taupānga', 'Urunga Ngāwari', 'Tikiake Tuimotu me te Rokiroki',
      'Pokapū Āwhina', 'Tuku Urupare', 'Ngā Tikanga Ratonga',
      'Kaupapahere Tūmataiti', 'Ngā Mihi me te Mōhiohio', 'TAKIUTA',
      'NGĀ TIKANGA', 'TŪMATAITI', 'NGĀ MIHI',
      'Aratau Mārama', 'Aratau Pōuri', 'Whai Pūnaha',
      'Āhia', 'Ūropi', 'Amerika ki te Raki me te Tonga', 'Ōheania',
      'Aratau Whakaharatau', 'Whakamātautau Wā', 'Koke Whakamua', 'Tirohia ngā Hua',
      'Tirohia te Whakautu', 'Pātai Panuku →', '← Mua', 'Whakaoti me te Tiro Hua',
      'Whakamutu me te Tiro Hua', 'Tika', 'Hē', 'Kāore anō kia whakautua', 'XP kua riro',
      'Katoa', 'Hē Anake', 'Tika Anake', 'Pātai ki EkoTutor AI', 'Hoki ki ngā Pōkai', 'Upoko Iti Panuku',
      'Marautanga me ngā Ataata', 'Kōwae PDF me ngā Tuhinga', 'Taiwhanga Ataata 3D',
      '+ Hanga Rūma Ako Hou', 'Taiwhanga Avatar', 'Tiaki Avatar',
      'Pūmatua', 'Kiripuaki me te Ata', 'Whakaahua Ake', 'Hītori',
      'Whāinga Ako ia Rā', 'Rārangi Ako', 'Tapeke XP', 'Piki Tonu', 'Tīmata te Piki',
      'Wā Pai Rawa', 'Rārangi Taunga', 'Kōrero hou', 'Tātaitai me te Pātaitai',
      'Kaupapa Rā me te Wiki', 'Oma Tere me te 1 Ora', 'Rangātira Upoko', '24 Tohu',
    ],
  };

  /* Bangun Kamus Cepat O(1) dan Reverse-Lookup (agar LiveTranslator tahu mana teks statis 0ms!) */
  const CORE_UI_DICTS = { id: SOURCE_ID };
  const STATIC_BY_ID_TEXT = {}; // baseLang -> Map<indonesianText, staticTranslatedText>
  const STATIC_TO_ID_TEXT = {}; // baseLang -> Map<staticTranslatedText, indonesianText>
  const ALL_STATIC_TO_ID = new Map(); // cross-lang reverse map -> Indonesian source (anti-leak antar bahasa!)

  const CHAPTER_WORD_BY_BASE = Object.freeze({
    id: 'Bab',
    en: 'Chapter',
    ms: 'Bab',
    ja: '章',
    ko: '단원',
    zh: '章',
    th: 'บทที่',
    vi: 'Chương',
    tl: 'Kabanata',
    hi: 'अध्याय',
    ar: 'الفصل',
    de: 'Kapitel',
    fr: 'Chapitre',
    es: 'Capítulo',
    it: 'Capitolo',
    nl: 'Hoofdstuk',
    pt: 'Capítulo',
    pl: 'Rozdział',
    tr: 'Bölüm',
    ru: 'Глава',
    mi: 'Upoko',
  });

  function formatChapterNumberStatic(numStr, baseLang) {
    const n = String(numStr || '').trim();
    if (!n) return CHAPTER_WORD_BY_BASE[baseLang] || 'Bab';
    if (baseLang === 'ja' || baseLang === 'zh') return `第${n}章`;
    if (baseLang === 'ko') return `제${n}단원`;
    const word = CHAPTER_WORD_BY_BASE[baseLang] || 'Bab';
    return `${word} ${n}`;
  }

  Object.keys(CORE_UI_ROWS).forEach((baseLang) => {
    const row = CORE_UI_ROWS[baseLang];
    const dict = {};
    const fwd = new Map();
    const rev = new Map();
    for (let i = 0; i < CORE_UI_KEYS.length; i++) {
      const k = CORE_UI_KEYS[i];
      const trVal = row[i];
      if (!trVal) continue;
      dict[k] = trVal;
      const idVal = SOURCE_ID[k];
      if (idVal && !idVal.includes('{')) {
        fwd.set(idVal.trim(), trVal.trim());
        rev.set(trVal.trim(), idVal.trim());
        if (!ALL_STATIC_TO_ID.has(trVal.trim())) {
          ALL_STATIC_TO_ID.set(trVal.trim(), idVal.trim());
        }
      }
    }
    if (CHAPTER_WORD_BY_BASE[baseLang]) {
      const cw = CHAPTER_WORD_BY_BASE[baseLang];
      dict['common.chapterWord'] = cw;
      fwd.set('Bab', cw);
      rev.set(cw, 'Bab');
      if (!ALL_STATIC_TO_ID.has(cw)) ALL_STATIC_TO_ID.set(cw, 'Bab');
    }
    /* Alias frasa pendek UI umum agar juga mengenai kamus statis 0ms */
    const STATIC_ID_ALIASES = {
      'Studio Avatar': 'avatar.studioTitle',
      'KELUAR': 'settings.logout',
    };
    Object.entries(STATIC_ID_ALIASES).forEach(([aliasText, targetKey]) => {
      if (dict[targetKey] && !fwd.has(aliasText)) {
        fwd.set(aliasText, dict[targetKey].trim());
      }
    });
    CORE_UI_DICTS[baseLang] = dict;
    STATIC_BY_ID_TEXT[baseLang] = fwd;
    STATIC_TO_ID_TEXT[baseLang] = rev;
  });

  const LANG_ACCOUNT_PREFIX = 'ekopuncak_lang_';

  const ID_TIMEZONES = new Set([
    'Asia/Jakarta',
    'Asia/Makassar',
    'Asia/Jayapura',
    'Asia/Pontianak',
  ]);

  const TIMEZONE_LANG_MAP = Object.freeze({
    'Asia/Tokyo': 'ja',
    'Asia/Seoul': 'ko',
    'Asia/Shanghai': 'zh',
    'Asia/Chongqing': 'zh',
    'Asia/Harbin': 'zh',
    'Asia/Urumqi': 'zh',
    'Asia/Hong_Kong': 'zh',
    'Asia/Taipei': 'zh',
    'Asia/Macau': 'zh',
    'Asia/Bangkok': 'th',
    'Asia/Ho_Chi_Minh': 'vi',
    'Asia/Saigon': 'vi',
    'Asia/Kuala_Lumpur': 'ms',
    'Asia/Kuching': 'ms',
    'Asia/Brunei': 'ms',
    'Asia/Manila': 'tl',
    'Asia/Kolkata': 'hi',
    'Asia/Calcutta': 'hi',
    'Asia/Riyadh': 'ar',
    'Asia/Dubai': 'ar',
    'Asia/Qatar': 'ar',
    'Asia/Kuwait': 'ar',
    'Asia/Bahrain': 'ar',
    'Asia/Muscat': 'ar',
    'Asia/Baghdad': 'ar',
    'Asia/Amman': 'ar',
    'Africa/Cairo': 'ar',
    'Europe/Moscow': 'ru',
    'Europe/Kaliningrad': 'ru',
    'Europe/Samara': 'ru',
    'Europe/Volgograd': 'ru',
    'Asia/Yekaterinburg': 'ru',
    'Asia/Omsk': 'ru',
    'Asia/Novosibirsk': 'ru',
    'Asia/Krasnoyarsk': 'ru',
    'Asia/Irkutsk': 'ru',
    'Asia/Yakutsk': 'ru',
    'Asia/Vladivostok': 'ru',
    'Asia/Kamchatka': 'ru',
    'Europe/Berlin': 'de',
    'Europe/Vienna': 'de',
    'Europe/Zurich': 'de',
    'Europe/Paris': 'fr',
    'Europe/Madrid': 'es-ES',
    'Europe/Rome': 'it',
    'Europe/Amsterdam': 'nl',
    'Europe/Lisbon': 'pt-PT',
    'Europe/Warsaw': 'pl',
    'Europe/Istanbul': 'tr',
    'Europe/London': 'en-GB',
    'America/Sao_Paulo': 'pt-BR',
    'America/Fortaleza': 'pt-BR',
    'America/Recife': 'pt-BR',
    'America/Manaus': 'pt-BR',
    'America/Mexico_City': 'es-419',
    'America/Bogota': 'es-419',
    'America/Lima': 'es-419',
    'America/Santiago': 'es-419',
    'America/Argentina/Buenos_Aires': 'es-419',
    'America/New_York': 'en-US',
    'America/Chicago': 'en-US',
    'America/Denver': 'en-US',
    'America/Los_Angeles': 'en-US',
    'America/Phoenix': 'en-US',
    'Pacific/Honolulu': 'en-US',
    'Australia/Sydney': 'en-AU',
    'Australia/Melbourne': 'en-AU',
    'Australia/Brisbane': 'en-AU',
    'Australia/Perth': 'en-AU',
    'Australia/Adelaide': 'en-AU',
    'Pacific/Auckland': 'en-NZ',
  });

  const NAV_BASE_TO_CODE = Object.freeze({
    id: 'id',
    in: 'id',
    ms: 'ms',
    ja: 'ja',
    ko: 'ko',
    zh: 'zh',
    th: 'th',
    vi: 'vi',
    tl: 'tl',
    fil: 'tl',
    hi: 'hi',
    ar: 'ar',
    en: 'en-US',
    de: 'de',
    fr: 'fr',
    es: 'es-ES',
    it: 'it',
    nl: 'nl',
    pt: 'pt-BR',
    pl: 'pl',
    tr: 'tr',
    ru: 'ru',
    mi: 'mi',
  });

  function isPublicPage() {
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        const scope = document.documentElement.getAttribute('data-page-scope');
        if (scope === 'public') return true;
        if (scope === 'app') return false;
      }
      const p = String((typeof window !== 'undefined' && window.location && window.location.pathname) || '').toLowerCase();
      if (!p) return false;
      if (p.includes('app.html')) return false;
      if (p.endsWith('/index.html') || p === 'index.html' || p.endsWith('/login.html') || p === 'login.html' || p === '/' || p.endsWith('/')) {
        return true;
      }
    } catch (e) {}
    return false;
  }

  function getActiveUserId() {
    try {
      if (EK.store && typeof EK.store.get === 'function') {
        const uid = EK.store.get()?.user?.id;
        if (uid) return String(uid);
      }
      const raw = localStorage.getItem('ekopuncak-session-v1') || localStorage.getItem('ekopuncak_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        const uid = parsed && parsed.user && parsed.user.id;
        if (uid) return String(uid);
      }
    } catch (e) {}
    return '';
  }

  function getAccountLangKey(userId) {
    return userId ? `${LANG_ACCOUNT_PREFIX}${String(userId)}` : '';
  }

  function matchNavigatorLang(navStr) {
    const raw = String(navStr || '').trim();
    if (!raw) return null;
    const norm = raw.replace(/_/g, '-');
    for (const l of LANGUAGES) {
      if (l.code.toLowerCase() === norm.toLowerCase()) return l.code;
    }
    const lower = norm.toLowerCase();
    if (lower.startsWith('zh')) return 'zh';
    if (lower.startsWith('en-gb')) return 'en-GB';
    if (lower.startsWith('en-au')) return 'en-AU';
    if (lower.startsWith('en-nz')) return 'en-NZ';
    if (lower.startsWith('fr-ca')) return 'fr-CA';
    if (lower.startsWith('pt-pt')) return 'pt-PT';
    if (lower.startsWith('pt-br')) return 'pt-BR';
    if (lower.startsWith('es-es')) return 'es-ES';
    if (lower.startsWith('es-')) return 'es-419';
    const base = lower.split('-')[0];
    return NAV_BASE_TO_CODE[base] || null;
  }

  /**
   * Auto-Detect bahasa publik (`index.html` & `login.html`) berdasarkan zona waktu wilayah
   * (`Intl.DateTimeFormat().resolvedOptions().timeZone`) & bahasa browser (`navigator.language`).
   * Tidak pernah membaca pilihan bahasa akun yang tersimpan di `localStorage`!
   */
  function detectPublicLanguage(opts = {}) {
    let tz = opts.timeZone;
    let nav = opts.navigatorLang;
    if (tz === undefined) {
      try {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      } catch (e) { tz = ''; }
    }
    if (nav === undefined) {
      try {
        nav = (typeof navigator !== 'undefined' && (navigator.language || (Array.isArray(navigator.languages) && navigator.languages[0]))) || '';
      } catch (e) { nav = ''; }
    }
    const cleanTz = String(tz || '').trim();
    const cleanNav = String(nav || '').trim();
    const navLower = cleanNav.toLowerCase();

    /* 1. Zona waktu Indonesia (WIB/WITA/WIT) atau browser Indonesia -> 100% Bahasa Indonesia instan! */
    if (ID_TIMEZONES.has(cleanTz) || navLower === 'id' || navLower.startsWith('id-') || navLower === 'in' || navLower.startsWith('in-')) {
      return 'id';
    }

    /* 2. Deteksi regional spesifik (Kanada Prancis / Maori NZ) */
    if ((cleanTz === 'America/Montreal' || cleanTz === 'America/Toronto') && navLower.startsWith('fr')) {
      return 'fr-CA';
    }
    if (cleanTz === 'Pacific/Auckland' && navLower.startsWith('mi')) {
      return 'mi';
    }

    /* 3. Pemetaan zona waktu negara dunia (Asia/Tokyo -> ja, Europe/Moscow -> ru, Europe/Berlin -> de, dll.) */
    if (cleanTz && TIMEZONE_LANG_MAP[cleanTz]) {
      return TIMEZONE_LANG_MAP[cleanTz];
    }

    /* 4. Fallback ke bahasa browser pengunjung */
    const fromNav = matchNavigatorLang(cleanNav);
    if (fromNav && LANG_MAP.has(fromNav)) return fromNav;

    return 'id';
  }

  let currentLang = 'id';
  const langListeners = new Set();

  function loadInitialLang() {
    if (isPublicPage()) {
      return detectPublicLanguage();
    }
    try {
      const uid = getActiveUserId();
      if (uid) {
        const savedAcc = localStorage.getItem(getAccountLangKey(uid));
        if (savedAcc && LANG_MAP.has(savedAcc)) return savedAcc;
      }
    } catch (e) {}
    return 'id';
  }
  currentLang = loadInitialLang();

  function getLangMeta(code = currentLang) {
    return LANG_MAP.get(code) || LANG_MAP.get('id');
  }

  function interpolate(raw, params) {
    let out = String(raw ?? '');
    if (params && typeof params === 'object') {
      Object.entries(params).forEach(([k, v]) => {
        out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
      });
    }
    return out;
  }

  /**
   * 0ms Hybrid Lookup:
   * 1. Jika `currentLang === 'id'` -> langsung kembalikan `SOURCE_ID[key]`.
   * 2. Jika `currentLang !== 'id'` -> cek `CORE_UI_DICTS[meta.base][key]` (0ms, TANPA API, TANPA fallback Inggris!).
   * 3. Jika key bukan UI inti (konten dinamis/panjang) -> cek cache LRU 0ms `EK.liveTranslator.getCached(...)`,
   *    atau kembalikan Bahasa Indonesia baku untuk diterjemahkan otomatis oleh `EK.liveTranslator`.
   */
  function t(key, params = {}) {
    const meta = getLangMeta(currentLang);
    if (!meta || meta.code === 'id') {
      return interpolate(SOURCE_ID[key] ?? String(key ?? ''), params);
    }
    const coreDict = CORE_UI_DICTS[meta.base];
    if (coreDict && coreDict[key]) {
      return interpolate(coreDict[key], params);
    }
    const idText = interpolate(SOURCE_ID[key] ?? String(key ?? ''), params);
    if (EK.liveTranslator && typeof EK.liveTranslator.getCached === 'function') {
      const hit = EK.liveTranslator.getCached(idText, meta.code);
      if (hit !== null) return hit;
    }
    return idText;
  }

  function getSourceText(key, params = {}) {
    return interpolate(SOURCE_ID[key] ?? String(key ?? ''), params);
  }

  function lookupStaticTranslation(idText, langCode = currentLang) {
    const meta = getLangMeta(langCode);
    if (!meta || meta.code === 'id') return idText;
    const trimmed = String(idText ?? '').trim();
    const chapMatch = trimmed.match(/^(?:Bab|Chapter|Kapitel|Chapitre|Capítulo|Capitolo|Hoofdstuk|Rozdział|Bölüm|Глава|الفصل|Chương|Kabanata|Upoko|अध्याय|บทที่)\s*(\d+[A-Z]?)$/i);
    if (chapMatch) {
      return formatChapterNumberStatic(chapMatch[1], meta.base);
    }
    const cjkChapMatch = trimmed.match(/^第(\d+[A-Z]?)章$|^제(\d+[A-Z]?)단원$/);
    if (cjkChapMatch) {
      return formatChapterNumberStatic(cjkChapMatch[1] || cjkChapMatch[2], meta.base);
    }
    const fwd = STATIC_BY_ID_TEXT[meta.base];
    if (!fwd) return null;
    const hit = fwd.get(trimmed);
    return hit !== undefined ? hit : null;
  }

  function lookupOriginalFromStatic(text, langCode = currentLang) {
    const trimmed = String(text ?? '').trim();
    if (!trimmed) return null;
    const chapMatch = trimmed.match(/^(?:Chapter|Kapitel|Chapitre|Capítulo|Capitolo|Hoofdstuk|Rozdział|Bölüm|Глава|الفصل|Chương|Kabanata|Upoko|अध्याय|บทที่)\s*(\d+[A-Z]?)$/i);
    if (chapMatch) return `Bab ${chapMatch[1]}`;
    const cjkChapMatch = trimmed.match(/^第(\d+[A-Z]?)章$|^제(\d+[A-Z]?)단원$/);
    if (cjkChapMatch) return `Bab ${cjkChapMatch[1] || cjkChapMatch[2]}`;

    const meta = getLangMeta(langCode);
    if (meta && meta.code !== 'id') {
      const rev = STATIC_TO_ID_TEXT[meta.base];
      if (rev && rev.has(trimmed)) return rev.get(trimmed);
    }
    if (ALL_STATIC_TO_ID.has(trimmed)) {
      return ALL_STATIC_TO_ID.get(trimmed);
    }
    return null;
  }

  function localizeContent(text) {
    return String(text ?? '');
  }

  function localizeRankTitle(level, fallback = '') {
    const idx = Math.max(1, Math.min(8, Math.floor((Math.max(1, Number(level) || 1) - 1) / 2) + 1));
    return SOURCE_ID[`rank.${idx}`] || fallback || SOURCE_ID['rank.1'];
  }

  function localizeLeague(leagueId, fallback = '') {
    const key = `league.${String(leagueId || 'bronze').toLowerCase()}`;
    return SOURCE_ID[key] || fallback || SOURCE_ID['league.bronze'];
  }

  function getLocalizedQuestion(qObj, langCode = currentLang) {
    if (!qObj || typeof qObj !== 'object') return qObj;
    const meta = getLangMeta(langCode);
    if (!meta || meta.code === 'id') return qObj;
    if (!EK.liveTranslator || typeof EK.liveTranslator.getCached !== 'function') return qObj;

    const stemSrc = qObj.stem || qObj.q || '';
    const stemHit = EK.liveTranslator.getCached(stemSrc, meta.code);
    const optsSrc = Array.isArray(qObj.opts) ? qObj.opts : [];
    const optsHit = optsSrc.map((o) => EK.liveTranslator.getCached(o, meta.code));
    const allOptsCached = optsSrc.length === 5 && optsHit.every((x) => x !== null);

    if (stemHit !== null && allOptsCached) {
      const expSrc = qObj.explanation || qObj.exp || '';
      const expHit = EK.liveTranslator.getCached(expSrc, meta.code) || expSrc;
      const hintSrc = qObj.formulaHint || '';
      const hintHit = hintSrc ? (EK.liveTranslator.getCached(hintSrc, meta.code) || hintSrc) : '';
      return {
        ...qObj,
        stem: stemHit,
        q: stemHit,
        opts: optsHit,
        formulaHint: hintHit,
        explanation: expHit,
        exp: expHit,
        _translatedLang: meta.code,
      };
    }
    return qObj;
  }

  async function localizeQuestionAsync(qObj, langCode = currentLang) {
    if (!qObj || typeof qObj !== 'object') return qObj;
    const meta = getLangMeta(langCode);
    if (!meta || meta.code === 'id') return qObj;
    if (!EK.liveTranslator || typeof EK.liveTranslator.fetchTranslationBatch !== 'function') return qObj;

    const stemSrc = String(qObj.stem || qObj.q || '');
    const optsSrc = Array.isArray(qObj.opts) ? qObj.opts.map((o) => String(o || '')) : [];
    const expSrc = String(qObj.explanation || qObj.exp || '');
    const hintSrc = String(qObj.formulaHint || '');

    const payload = [stemSrc, ...optsSrc, expSrc, hintSrc];
    const translated = await EK.liveTranslator.fetchTranslationBatch(payload, meta.code);
    const trStem = translated[0] || stemSrc;
    const trOpts = optsSrc.length === 5 ? translated.slice(1, 6) : optsSrc;
    const trExp = translated[1 + optsSrc.length] || expSrc;
    const trHint = translated[2 + optsSrc.length] || hintSrc;

    return {
      ...qObj,
      stem: trStem,
      q: trStem,
      opts: trOpts,
      formulaHint: trHint,
      explanation: trExp,
      exp: trExp,
      _translatedLang: meta.code,
    };
  }

  function applyDocumentLang(code = currentLang) {
    const meta = getLangMeta(code);
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = meta.code;
        document.documentElement.dir = meta.rtl ? 'rtl' : 'ltr';
        document.documentElement.setAttribute('data-lang', meta.code);
      }
    } catch (e) {}
  }

  function applyDom(container = null, { skipTranslate = false } = {}) {
    try {
      const scope = container || (typeof document !== 'undefined' ? document : null);
      if (!scope || typeof scope.querySelectorAll !== 'function') return;
      scope.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
      });
      scope.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key) el.setAttribute('placeholder', t(key));
      });
      scope.querySelectorAll('[data-i18n-title]').forEach((el) => {
        const key = el.getAttribute('data-i18n-title');
        if (key) el.setAttribute('title', t(key));
      });
      if (!skipTranslate && EK.liveTranslator && typeof EK.liveTranslator.translateSubtree === 'function') {
        const targetEl = container || (typeof document !== 'undefined' ? document.body : null);
        if (targetEl) EK.liveTranslator.translateSubtree(targetEl, currentLang);
      }
    } catch (e) {}
  }

  function setLanguage(code, { silent = false, userId = null, persist = true } = {}) {
    const next = LANG_MAP.has(code) ? code : 'id';
    currentLang = next;
    if (!isPublicPage() && persist !== false) {
      try {
        const uid = userId || getActiveUserId();
        if (uid) {
          localStorage.setItem(getAccountLangKey(uid), next);
        }
      } catch (e) {}
    }
    applyDocumentLang(next);
    applyDom(null, { skipTranslate: true });
    if (EK.liveTranslator && typeof EK.liveTranslator.setLanguage === 'function') {
      EK.liveTranslator.setLanguage(next);
    }
    if (!silent) {
      langListeners.forEach((fn) => {
        try { fn(next, getLangMeta(next)); } catch (e) {}
      });
    }
    return getLangMeta(next);
  }

  function getAiLanguageInstruction(code = currentLang) {
    const meta = getLangMeta(code);
    if (!meta || meta.code === 'id') {
      return 'Jawab 100% menggunakan Bahasa Indonesia yang jelas, ramah, dan mudah dipahami siswa SMA.';
    }
    return `CRITICAL LANGUAGE DIRECTIVE: You MUST respond 100% in ${meta.aiName} (language code: ${meta.code}). NEVER answer in Indonesian or mix Indonesian or English words unless the target language is English. Translate all economic concepts, accounting terms, and step-by-step explanations naturally into ${meta.aiName}.`;
  }

  applyDocumentLang(currentLang);

  EK.t = t;
  EK.localizeContent = localizeContent;
  EK.getLocalizedQuestion = getLocalizedQuestion;
  EK.i18n = {
    REGIONS,
    LANGUAGES,
    LANG_MAP,
    LANG_STORAGE_KEY,
    LANG_ACCOUNT_PREFIX,
    SOURCE_ID,
    CORE_UI_KEYS,
    CORE_UI_DICTS,
    isPublicPage,
    detectPublicLanguage,
    getAccountLangKey,
    getLanguage: () => currentLang,
    getLangMeta,
    isRTL: (code = currentLang) => Boolean(getLangMeta(code).rtl),
    setLanguage,
    t,
    getSourceText,
    lookupStaticTranslation,
    lookupOriginalFromStatic,
    localizeContent,
    localizeRankTitle,
    localizeLeague,
    getLocalizedQuestion,
    localizeQuestionAsync,
    applyDom,
    applyDocumentLang,
    getAiLanguageInstruction,
    onChange(fn) {
      langListeners.add(fn);
      return () => langListeners.delete(fn);
    },
  };
})();
