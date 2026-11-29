/* ==========================================================================
   EkoPuncak — Pusat Challenge & Misi Berlapis per Kelas (100% Grade-Locked)
   File: src/data/challenges-data.js
   - 4 Daily Quests (reset 00:00 WIB) dengan tombol Klaim Hadiah XP
   - 3 Weekly Expeditions (reset mingguan) dengan tombol Klaim Hadiah XP
   - 3 Mini-Mode Bermain Aktif:
     1) ⚡ Speedrun Hitungan/Kurva (3 Menit / 180s)
     2) 💀 Sudden Death HOTS (1 Nyawa + Streak Multiplier x1 → x3)
     3) 👹 Boss Battle Akhir Bab (20 Soal HOTS, terbuka saat progres bab >= 50%)
   - 24 Pencapaian / Lencana Bertingkat per Kelas (Perunggu → Perak → Emas)
   - 100% Mulai dari 0 untuk akun baru & 100% White-Label
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.data = EK.data || {};

(function () {
  const EK = window.EK;

  const TRAIL_BY_GRADE = { 10: 'mikro', 11: 'makro', 12: 'akuntansi' };

  const BOSS_TROPHIES = {
    /* Kelas 10 (12 Bab) */
    'k10-1':  { trophy: '👑 Perintis Pilihan Rasional', bossName: 'Guardian of Scarcity' },
    'k10-2':  { trophy: '👑 Arsitek Sistem Ekonomi', bossName: 'Sovereign of Systems' },
    'k10-3':  { trophy: '👑 Strategis Utilitas & Produksi', bossName: 'Lord of Diminishing Returns' },
    'k10-4':  { trophy: '👑 Navigator Arus Ekonomi', bossName: 'Titan of Circular Flow' },
    'k10-5':  { trophy: '👑 Master Elastisitas', bossName: 'Equilibrium Overlord' },
    'k10-6':  { trophy: '👑 Penguasa Struktur Pasar', bossName: 'Monopolist Sovereign' },
    'k10-7':  { trophy: '👑 Pengawas Finansial Muda', bossName: 'Sentinel of Finance' },
    'k10-8':  { trophy: '👑 Maestro Sistem Pembayaran', bossName: 'Central Vault Keeper' },
    'k10-9':  { trophy: '👑 Direktur Korporasi', bossName: 'Conglomerate Baron' },
    'k10-10': { trophy: '👑 Tokoh Koperasi Muda', bossName: 'SHU Grand Calculator' },
    'k10-11': { trophy: '👑 Komandan POAC', bossName: 'Executive Strategist' },
    'k10-12': { trophy: '👑 Pakar Akad Syariah', bossName: 'Muamalah Grandmaster' },

    /* Kelas 11 (10 Bab) */
    'k11-1':  { trophy: '👑 Ekonom Agregat Nasional', bossName: 'Colossus of GDP' },
    'k11-2':  { trophy: '👑 Pionir Pembangunan', bossName: 'Take-Off Architect' },
    'k11-3':  { trophy: '👑 Penjaga Angkatan Kerja', bossName: 'Labor Equilibrium Boss' },
    'k11-4':  { trophy: '👑 Penjinak Inflasi', bossName: 'Hyperinflation Dragon' },
    'k11-5':  { trophy: '👑 Gubernur Moneter', bossName: 'BI-Rate Grand Arbiter' },
    'k11-6':  { trophy: '👑 Menteri Anggaran', bossName: 'APBN Sovereign' },
    'k11-7':  { trophy: '👑 Konsultan Pajak Muda', bossName: 'Progressive Tax Sentinel' },
    'k11-8':  { trophy: '👑 Diplomat Perdagangan', bossName: 'Comparative Trade Titan' },
    'k11-9':  { trophy: '👑 Navigator Devisa & Kurs', bossName: 'Forex Balance Keeper' },
    'k11-10': { trophy: '👑 Investor Pasar Global', bossName: 'Capital Market Monarch' },

    /* Kelas 12 (9 Bab) */
    'k12-1':  { trophy: '👑 Arsitek Sistem Akuntansi', bossName: 'Ledger Gatekeeper' },
    'k12-2':  { trophy: '👑 Penjaga Neraca Seimbang', bossName: 'Balance Scale Warden' },
    'k12-3':  { trophy: '👑 Master Jurnal Jasa', bossName: 'General Journal Knight' },
    'k12-4':  { trophy: '👑 Spesialis AJP Jasa', bossName: 'Adjustment Phantom' },
    'k12-5':  { trophy: '👑 Penyusun Laporan Jasa', bossName: 'Closing Entry Sovereign' },
    'k12-6':  { trophy: '👑 Spesialis Jurnal Khusus', bossName: 'Special Ledger Commander' },
    'k12-7':  { trophy: '👑 Master HPP & Persediaan', bossName: 'Inventory FIFO Colossus' },
    'k12-8':  { trophy: '👑 Auditor Muda Dagang', bossName: 'Worksheet Grand Auditor' },
    'k12-9':  { trophy: '👑 Juara Fintech & UTBK', bossName: 'Digital Economy Apex' },
  };

  function getDailyQuests(grade) {
    const g = Number(grade) || 10;
    return [
      {
        id: 'dq-hots',
        period: 'daily',
        icon: 'flame',
        title: `Jawab 5 Soal HOTS Tanpa Salah`,
        desc: `Raih rentetan 5 jawaban benar beruntun di Bank Soal HOTS Kelas ${g} hari ini.`,
        xp: 60,
        target: 5,
        metric: 'hotsStreakDay',
        ctaHash: '#question-bank',
        ctaLabel: 'Buka Bank Soal HOTS',
      },
      {
        id: 'dq-video',
        period: 'daily',
        icon: 'play-circle',
        title: 'Tonton 1 Video Materi Baru',
        desc: `Tuntaskan minimal 1 video pembelajaran Kelas ${g} & tandai selesai ditonton.`,
        xp: 30,
        target: 1,
        metric: 'videoDay',
        ctaHash: '#learning',
        ctaLabel: 'Tonton Video',
      },
      {
        id: 'dq-pdf',
        period: 'daily',
        icon: 'file-text',
        title: 'Baca 1 Cheat Sheet / Modul PDF',
        desc: `Buka dan selesaikan bacaan 1 dokumen PDF resmi Kelas ${g} hari ini.`,
        xp: 25,
        target: 1,
        metric: 'pdfDay',
        ctaHash: '#learning',
        ctaLabel: 'Buka Modul PDF',
      },
      {
        id: 'dq-mountain',
        period: 'daily',
        icon: 'mountain',
        title: 'Raih Akurasi ≥ 80% di 1 Pos Gunung',
        desc: `Taklukkan pos pendakian di Gunung Kelas ${g} dengan akurasi minimal 80%.`,
        xp: 80,
        target: 1,
        metric: 'posAcc80Day',
        ctaHash: '#mountain',
        ctaLabel: 'Naik Gunung',
      },
    ];
  }

  function getWeeklyQuests(grade) {
    const g = Number(grade) || 10;
    return [
      {
        id: 'wq-hots50',
        period: 'weekly',
        icon: 'book-open-check',
        title: `Selesaikan 50 Soal HOTS Kelas ${g}`,
        desc: `Latih ketajaman analisis C4–C6 dengan mengerjakan 50 soal Bank Soal HOTS pekan ini.`,
        xp: 300,
        target: 50,
        metric: 'hotsWeek',
        ctaHash: '#question-bank',
        ctaLabel: 'Drilling HOTS',
      },
      {
        id: 'wq-streak7',
        period: 'weekly',
        icon: 'flame',
        title: 'Pertahankan Streak 7 Hari',
        desc: `Jaga konsistensi belajar Ekonomimu selama 7 hari berturut-turut tanpa putus.`,
        xp: 250,
        target: 7,
        metric: 'streak',
        ctaHash: '#dashboard',
        ctaLabel: 'Cek Streak',
      },
      {
        id: 'wq-battle3',
        period: 'weekly',
        icon: 'swords',
        title: 'Menangkan 3× Quiz Battle Study Room',
        desc: `Ajak teman sekelasmu di Study Room Kelas ${g} dan selesaikan 3 sesi Quiz Battle.`,
        xp: 200,
        target: 3,
        metric: 'battleWeek',
        ctaHash: '#room',
        ctaLabel: 'Masuk Study Room',
      },
    ];
  }

  function getBossBattles(grade) {
    const g = Number(grade) || 10;
    const chapters = (EK.data.chapters || []).filter((c) => Number(c.kelas || c.grade_level) === g);
    return chapters.map((ch) => {
      const meta = BOSS_TROPHIES[ch.id] || { trophy: `👑 Penguasa Bab ${ch.no}`, bossName: `Boss Bab ${ch.no}` };
      return {
        id: `boss-${ch.id}`,
        chapterId: ch.id,
        chapterNo: ch.no || ch.chapter_number || 1,
        grade: g,
        title: ch.title,
        bossName: meta.bossName,
        trophy: meta.trophy,
        questionCount: 20,
        passScore: 14,
        xpReward: 250,
        unlockPct: 50,
      };
    });
  }

  /* 24 Pencapaian Bertingkat per Kelas (8 keluarga × 3 tingkat: Perunggu, Perak, Emas) */
  function getAchievementsByGrade(grade) {
    const g = Number(grade) || 10;
    const trail = (EK.data.trails || []).find((t) => Number(t.kelas) === g);
    const maxPos = trail ? (trail.maxPos || 10) : (g === 10 ? 12 : g === 11 ? 10 : 9);
    const midPos = Math.ceil(maxPos / 2);
    const gradeLabel = g === 10 ? 'Mikro' : g === 11 ? 'Makro' : 'Akuntansi';

    const families = [
      {
        key: 'mountain',
        metric: 'trailPos',
        icon: 'mountain',
        tiers: [
          { tier: 'bronze', name: `Pendaki Pemula ${gradeLabel}`, target: 1, desc: `Taklukkan Pos 1 pada Gunung Kelas ${g}.` },
          { tier: 'silver', name: `Penjelajah Lereng ${gradeLabel}`, target: midPos, desc: `Capai Pos ${midPos} pada Gunung Kelas ${g}.` },
          { tier: 'gold', name: `Penakluk Puncak Kelas ${g}`, target: maxPos, desc: `Taklukkan seluruh ${maxPos} Pos Gunung Kelas ${g}.` },
        ],
      },
      {
        key: 'hots',
        metric: 'hotsCorrect',
        icon: 'book-open-check',
        tiers: [
          { tier: 'bronze', name: `Analis HOTS Perunggu`, target: 10, desc: `Jawab benar 10 soal Bank Soal HOTS Kelas ${g}.` },
          { tier: 'silver', name: `Analis HOTS Perak`, target: 50, desc: `Jawab benar 50 soal Bank Soal HOTS Kelas ${g}.` },
          { tier: 'gold', name: `Grandmaster HOTS Kelas ${g}`, target: 150, desc: `Jawab benar 150 soal Bank Soal HOTS Kelas ${g}.` },
        ],
      },
      {
        key: 'video',
        metric: 'videosWatchedGrade',
        icon: 'play-circle',
        tiers: [
          { tier: 'bronze', name: 'Penyimak Konsep', target: 3, desc: `Selesaikan 3 video pembelajaran Kelas ${g}.` },
          { tier: 'silver', name: 'Pembelajar Visual Aktif', target: 12, desc: `Selesaikan 12 video pembelajaran Kelas ${g}.` },
          { tier: 'gold', name: `Kolektor Video Kelas ${g}`, target: 25, desc: `Selesaikan 25 video pembelajaran Kelas ${g}.` },
        ],
      },
      {
        key: 'pdf',
        metric: 'pdfsReadGrade',
        icon: 'file-text',
        tiers: [
          { tier: 'bronze', name: 'Pembaca Modul', target: 3, desc: `Selesaikan bacaan 3 dokumen PDF Kelas ${g}.` },
          { tier: 'silver', name: 'Pustakawan Ekonomi', target: 10, desc: `Selesaikan bacaan 10 dokumen PDF Kelas ${g}.` },
          { tier: 'gold', name: `Cendekia Modul Kelas ${g}`, target: 20, desc: `Selesaikan bacaan 20 dokumen PDF Kelas ${g}.` },
        ],
      },
      {
        key: 'speedrun',
        metric: 'speedrunBest',
        icon: 'zap',
        tiers: [
          { tier: 'bronze', name: 'Pelari Kilat Ekonomi', target: 5, desc: `Raih skor ≥ 5 benar dalam Speedrun 3 Menit Kelas ${g}.` },
          { tier: 'silver', name: 'Sprinter Kurva & Hitungan', target: 12, desc: `Raih skor ≥ 12 benar dalam Speedrun 3 Menit Kelas ${g}.` },
          { tier: 'gold', name: `Kilat Rekor Kelas ${g}`, target: 20, desc: `Raih skor ≥ 20 benar dalam Speedrun 3 Menit Kelas ${g}.` },
        ],
      },
      {
        key: 'sudden',
        metric: 'suddenDeathBest',
        icon: 'shield',
        tiers: [
          { tier: 'bronze', name: 'Penyintas 1 Nyawa', target: 5, desc: `Bertahan 5 soal beruntun pada Sudden Death Kelas ${g}.` },
          { tier: 'silver', name: 'Presisi Akurat', target: 10, desc: `Bertahan 10 soal beruntun pada Sudden Death Kelas ${g}.` },
          { tier: 'gold', name: `Legenda Sudden Death Kls ${g}`, target: 18, desc: `Bertahan 18 soal beruntun pada Sudden Death Kelas ${g}.` },
        ],
      },
      {
        key: 'boss',
        metric: 'chaptersOrBossCleared',
        icon: 'crown',
        tiers: [
          { tier: 'bronze', name: 'Penuntas Bab Pertama', target: 1, desc: `Tuntaskan 1 Bab (≥80%) atau kalahkan 1 Boss Bab Kelas ${g}.` },
          { tier: 'silver', name: 'Pemburu Trofi Bab', target: 4, desc: `Tuntaskan 4 Bab atau kalahkan 4 Boss Battle Kelas ${g}.` },
          { tier: 'gold', name: `Penguasa Semua Bab Kls ${g}`, target: Math.min(8, maxPos), desc: `Tuntaskan ${Math.min(8, maxPos)} Bab atau Boss Battle Kelas ${g}.` },
        ],
      },
      {
        key: 'xp',
        metric: 'xpTotal',
        icon: 'award',
        tiers: [
          { tier: 'bronze', name: 'Pendaki Berdedikasi', target: 100, desc: 'Kumpulkan total 100 XP di EkoPuncak.' },
          { tier: 'silver', name: 'Bintang Liga Angkatan', target: 1500, desc: 'Kumpulkan total 1.500 XP di EkoPuncak.' },
          { tier: 'gold', name: `Ikon Puncak Kelas ${g}`, target: 5000, desc: 'Kumpulkan total 5.000 XP di EkoPuncak.' },
        ],
      },
    ];

    const out = [];
    families.forEach((fam) => {
      fam.tiers.forEach((t) => {
        out.push({
          id: `ach-g${g}-${fam.key}-${t.tier}`,
          grade: g,
          family: fam.key,
          tier: t.tier,
          tierLabel: t.tier === 'bronze' ? '🥉 Perunggu' : t.tier === 'silver' ? '🥈 Perak' : '🥇 Emas',
          icon: fam.icon,
          name: t.name,
          desc: t.desc,
          metric: fam.metric,
          target: t.target,
        });
      });
    });
    return out; // Tepat 24 lencana per kelas!
  }

  function getMetrics(S, grade) {
    const g = Number(grade) || Number(S && S.user && (S.user.kelas || S.user.grade)) || 10;
    if (EK.progressEngine && typeof EK.progressEngine.computeUnifiedGradeProgress === 'function') {
      const uni = EK.progressEngine.computeUnifiedGradeProgress(S, { grade: g, challengeHub: null });
      if (uni && uni.metrics) return uni.metrics;
    }
    const trailId = TRAIL_BY_GRADE[g] || 'mikro';
    const trailObj = (S && S.mountain && S.mountain[trailId]) || (S && S.trails && S.trails[trailId]);
    const trailPos = Number(trailObj && trailObj.pos) || 0;

    /* Hitung soal HOTS benar khusus kelas aktif */
    let hotsCorrect = 0;
    const qb = (S && S.questionAttempts) || {};
    const bank = EK.data && EK.data.hotsBank;
    Object.entries(qb).forEach(([subCode, map]) => {
      const sm = bank && bank.SUBCHAPTER_MAP && bank.SUBCHAPTER_MAP.get(subCode);
      if (sm && Number(sm.grade) !== g) return;
      Object.values(map || {}).forEach((a) => { if (a && a.isCorrect) hotsCorrect++; });
    });

    /* Hitung video & PDF selesai khusus kelas aktif */
    const gradePrefix = `k${g}-`;
    const vidArr = Array.isArray(S && S.videosWatched) ? S.videosWatched : [];
    const videosWatchedGrade = vidArr.filter((id) => String(id).startsWith(gradePrefix)).length;
    const pdfsReadGrade = ((S && S.pdfsRead) || []).filter((id) => String(id).startsWith(gradePrefix)).length;

    const chState = (S && S.challenges) || {};
    const speedrunBest = Number((chState.speedrunBest && chState.speedrunBest[g]) || 0);
    const suddenDeathBest = Number((chState.suddenDeathBest && chState.suddenDeathBest[g]) || 0);
    const bossClearedMap = chState.bossCleared || {};
    const bossesClearedGrade = Object.keys(bossClearedMap).filter((cid) => bossClearedMap[cid] && cid.startsWith(gradePrefix)).length;

    const c = (S && S.counters) || {};
    return {
      trailPos,
      hotsCorrect,
      videosWatchedGrade,
      pdfsReadGrade,
      masteredChaptersGrade: 0,
      chaptersOrBossCleared: bossesClearedGrade,
      speedrunBest,
      suddenDeathBest,
      bossesClearedGrade,
      xpTotal: Number((S && S.user && S.user.xp) || 0),
      streak: Number((S && S.user && S.user.streak) || 0),
      hotsStreakDay: Number(c.hotsStreakDay || 0),
      videoDay: Number(c.videoDay || 0),
      pdfDay: Number(c.pdfDay || 0),
      posAcc80Day: Number(c.posAcc80Day || 0),
      hotsWeek: Number(c.hotsWeek || 0),
      battleWeek: Number(c.battleWeek || 0),
    };
  }

  function evaluateForGrade(S, grade) {
    const metrics = getMetrics(S, grade);
    const achs = getAchievementsByGrade(grade);
    const earned = [];
    achs.forEach((a) => {
      if ((metrics[a.metric] || 0) >= a.target) earned.push(a.id);
    });
    return earned;
  }

  /**
   * Membangun pool soal grade-locked untuk Speedrun 3 Menit, Sudden Death 1 Nyawa,
   * atau Boss Battle Akhir Bab (20 soal) — murni soal asli dari kurikulum, gunung & HOTS!
   */
  function buildGradeQuestionPool(grade, targetCount = 20, preferredChapterId = null) {
    const g = Number(grade) || 10;
    const pool = [];
    const seen = new Set();

    const pushQ = (qObj, tag) => {
      if (!qObj || !qObj.q || !Array.isArray(qObj.opts) || qObj.opts.length < 4) return;
      const key = String(qObj.q).slice(0, 80).toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      pool.push({
        q: qObj.q,
        opts: qObj.opts.slice(0, 5),
        a: Number(qObj.a ?? qObj.correctIndex) || 0,
        exp: qObj.exp || qObj.explanation || 'Sesuai konsep inti ekonomi SMA.',
        tag: tag || `Kelas ${g}`,
      });
    };

    const chapters = (EK.data.chapters || []).filter((c) => Number(c.kelas || c.grade_level) === g);
    /* Jika Boss Battle Bab tertentu, prioritaskan soal bab tersebut terlebih dahulu */
    if (preferredChapterId) {
      const targetCh = chapters.find((c) => c.id === preferredChapterId);
      if (targetCh && Array.isArray(targetCh.quiz)) {
        targetCh.quiz.forEach((q) => pushQ(q, targetCh.title));
      }
      const tr = (EK.data.trails || []).find((t) => Number(t.kelas) === g);
      if (tr && EK.data.mountainBank && EK.data.mountainBank[tr.id]) {
        const nodeIdx = (tr.nodes || []).findIndex((n) => n.chapter === preferredChapterId);
        if (nodeIdx > 0 && Array.isArray(EK.data.mountainBank[tr.id][nodeIdx])) {
          EK.data.mountainBank[tr.id][nodeIdx].forEach((q) => pushQ(q, `HOTS ${targetCh ? targetCh.title : ''}`));
        }
      }
    }

    /* Tambahkan soal HOTS terkurasi kelas aktif */
    if (EK.data.hotsBank && typeof EK.data.hotsBank.getCuratedPoolByGrade === 'function') {
      EK.data.hotsBank.getCuratedPoolByGrade(g).forEach((item) => {
        pushQ({ q: item.stem, opts: item.opts, a: item.correctIndex, exp: item.explanation }, `HOTS (${item.subchapterCode})`);
      });
    }

    /* Tambahkan seluruh soal Pos Gunung kelas aktif */
    const trail = (EK.data.trails || []).find((t) => Number(t.kelas) === g);
    if (trail && EK.data.mountainBank && EK.data.mountainBank[trail.id]) {
      Object.values(EK.data.mountainBank[trail.id]).forEach((arr) => {
        (arr || []).forEach((q) => pushQ(q, `Pos Gunung Kls ${g}`));
      });
    }

    /* Tambahkan seluruh soal kuis bab kelas aktif */
    chapters.forEach((c) => {
      (c.quiz || []).forEach((q) => pushQ(q, `Bab ${c.no}`));
    });

    /* Acak lembut (tetap prioritaskan 4 soal bab Boss di awal jika preferredChapterId ada) */
    const headCount = preferredChapterId ? Math.min(4, pool.length) : 0;
    const head = pool.slice(0, headCount);
    const rest = pool.slice(headCount);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    const ordered = [...head, ...rest];
    if (!ordered.length) return [];

    const result = [];
    while (result.length < targetCount) {
      result.push(ordered[result.length % ordered.length]);
    }
    return result.slice(0, targetCount);
  }

  EK.data.challengeHub = {
    BOSS_TROPHIES,
    getDailyQuests,
    getWeeklyQuests,
    getBossBattles,
    getAchievementsByGrade,
    getMetrics,
    evaluateForGrade,
    buildGradeQuestionPool,
  };
})();
