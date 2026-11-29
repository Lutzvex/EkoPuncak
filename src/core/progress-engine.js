/* ==========================================================================
   EkoPuncak — Unified Progress Engine (Single Source of Truth)
   File: src/core/progress-engine.js
   --------------------------------------------------------------------------
   Satu mesin hitung terpadu `computeUnifiedGradeProgress(userState)` untuk
   seluruh view (Dashboard, Belajar, Naik Gunung, Bank Soal HOTS, Tantangan & Liga):
     A. Progres Per Bab (0% – 100%) dari 4 komponen nyata:
        1) Video Materi Bab (30%)      : (videoSelesai / totalVideo) * 30
        2) Modul PDF Bab (15%)         : (pdfDibaca / totalPdf) * 15
        3) Kuis Bab / Pos Gunung (25%) : (posAtauKuisLulus ? 25 : rasioSkorTerbaik * 25)
        4) Bank Soal HOTS Sub-Bab (30%): (soalHotsSelesaiDiBab / totalSoalHotsDiBab) * 30
        Status Bab Tuntas (`isMastered = true`) bila progres bab >= 80%.
     B. Penguasaan Kelas Global (0% – 100%) = Math.round(sum(babProgress) / totalBab)
     C. Rekomendasi Bab Berikutnya (`nextActiveChapter`) & Pos Gunung (`nextPosIndex`)
     D. Sinkronisasi Streak murni dari `active_dates` (WIB Asia/Jakarta) + Kalender 7 Hari
     E. Sinkronisasi 24 Lencana Bertingkat + 4 Misi Harian + 3 Ekspedisi Mingguan
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const TRAIL_BY_GRADE = Object.freeze({ 10: 'mikro', 11: 'makro', 12: 'akuntansi' });
  const DAYS_ID = Object.freeze(['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']);

  /* Pemetaan akurat 100% antara 31 Bab Kurikulum <-> 92 Sub-Bab Bank Soal HOTS */
  const CHAPTER_HOTS_MAP = Object.freeze({
    /* Kelas 10 (12 Bab -> EKO-X01: 420 soal) */
    'k10-1':  ['10.01.01', '10.01.02', '10.01.04'],
    'k10-2':  ['10.01.03', '10.01.05'],
    'k10-3':  ['10.03.03', '10.03.05'],
    'k10-4':  ['10.02.06'],
    'k10-5':  ['10.02.01', '10.02.02', '10.02.03', '10.02.04', '10.02.05'],
    'k10-6':  ['10.03.01', '10.03.02', '10.03.04', '10.03.06'],
    'k10-7':  ['10.04.01', '10.04.02', '10.04.03', '10.04.04'],
    'k10-8':  ['10.05.01', '10.05.02', '10.05.03'],
    'k10-9':  ['10.06.01', '10.06.02'],
    'k10-10': ['10.04.05'],
    'k10-11': ['10.06.03'],
    'k10-12': ['10.07.01', '10.07.02', '10.07.03'],

    /* Kelas 11 (10 Bab -> EKO-XI02: 440 soal) */
    'k11-1':  ['11.01.01', '11.01.02', '11.01.04'],
    'k11-2':  ['11.01.03'],
    'k11-3':  ['11.01.05'],
    'k11-4':  ['11.02.01', '11.02.02', '11.02.03'],
    'k11-5':  ['11.03.01', '11.03.02', '11.03.03'],
    'k11-6':  ['11.05.01', '11.05.05'],
    'k11-7':  ['11.05.02', '11.05.03', '11.05.04'],
    'k11-8':  ['11.04.01', '11.04.04'],
    'k11-9':  ['11.04.02', '11.04.03'],
    'k11-10': ['11.04.05', '11.06.01', '11.06.02', '11.06.03'],

    /* Kelas 12 (10 Bab -> EKO-XII03 + UTBK-HOTS: 660 soal) */
    'k12-1':  ['12.01.03'],
    'k12-2':  ['12.01.01', 'UTBK.03.01'],
    'k12-3':  ['12.01.02', '12.01.04'],
    'k12-4':  ['12.01.05', '12.01.06', 'UTBK.03.02'],
    'k12-5':  ['12.01.07', '12.04.03'],
    'k12-6':  ['12.02.01', '12.02.02', '12.02.04'],
    'k12-7':  ['12.02.03', '12.02.05', '12.04.01', 'UTBK.03.03'],
    'k12-8':  ['12.02.06', '12.02.07', '12.04.02'],
    'k12-9':  [
      '12.03.01', '12.03.02', '12.03.03', '12.03.04', '12.03.05',
      'UTBK.01.01', 'UTBK.01.02', 'UTBK.01.03', 'UTBK.01.04', 'UTBK.01.05',
      'UTBK.02.01', 'UTBK.02.02', 'UTBK.02.03',
      'UTBK.03.04', 'UTBK.03.05',
    ],
    'k12-10': ['12.05.01', '12.05.02', 'UTBK.02.04', 'UTBK.02.05'],
  });

  const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function isValidIsoDate(str) {
    return typeof str === 'string' && ISO_DATE_RE.test(str.trim());
  }

  /** Tanggal hari ini zona waktu lokal WIB (Asia/Jakarta, UTC+7) format YYYY-MM-DD */
  function getWibToday(dateInput = null) {
    const d = dateInput instanceof Date ? dateInput : (dateInput ? new Date(dateInput) : new Date());
    if (isNaN(d.getTime())) return '2026-01-01';
    try {
      if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Jakarta',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(d);
        const y = parts.find((p) => p.type === 'year')?.value;
        const m = parts.find((p) => p.type === 'month')?.value;
        const day = parts.find((p) => p.type === 'day')?.value;
        if (y && m && day) return `${y}-${m}-${day}`;
      }
    } catch (e) {}
    const wibMs = d.getTime() + 7 * 3600 * 1000;
    return new Date(wibMs).toISOString().slice(0, 10);
  }

  /** Tambah/kurangi hari kalender murni pada string YYYY-MM-DD */
  function addCalendarDays(isoDate, deltaDays) {
    if (!isValidIsoDate(isoDate)) return getWibToday();
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + Number(deltaDays || 0)));
    return dt.toISOString().slice(0, 10);
  }

  /** Hari dalam minggu (0 = Minggu .. 6 = Sabtu) untuk string YYYY-MM-DD */
  function getDayOfWeek(isoDate) {
    if (!isValidIsoDate(isoDate)) return 0;
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }

  /**
   * Normalisasi daftar tanggal aktivitas nyata siswa (`active_dates`, format YYYY-MM-DD WIB).
   * Sumber kebenaran tunggal untuk Streak & Kalender 7 Hari.
   */
  function normalizeActiveDates(userState) {
    const set = new Set();
    const usr = (userState && userState.user) || {};
    const rawArr = Array.isArray(usr.active_dates)
      ? usr.active_dates
      : Array.isArray(userState && userState.active_dates)
        ? userState.active_dates
        : [];
    rawArr.forEach((d) => {
      const clean = String(d || '').trim().slice(0, 10);
      if (isValidIsoDate(clean)) set.add(clean);
    });

    const legacyMap = usr.streakDaysActive && typeof usr.streakDaysActive === 'object' ? usr.streakDaysActive : null;
    if (legacyMap) {
      Object.entries(legacyMap).forEach(([k, v]) => {
        if (v && isValidIsoDate(k)) set.add(k);
      });
    }

    /* Migrasi sekali untuk akun lama yang hanya memiliki streak & lastActive tanpa active_dates */
    if (set.size === 0 && isValidIsoDate(usr.lastActive) && Number(usr.streak) > 0) {
      const n = Math.min(365, Math.max(1, Math.floor(Number(usr.streak))));
      for (let i = 0; i < n; i++) {
        set.add(addCalendarDays(usr.lastActive, -i));
      }
    }

    return Array.from(set).sort();
  }

  /**
   * Hitung streak beruntun murni dari `active_dates`:
   * Jumlah hari berturut-turut tanpa putus yang berakhir pada hari ini (WIB),
   * atau berakhir kemarin jika hari ini belum beraktivitas.
   */
  function computeStreakFromActiveDates(activeDates, todayWib = getWibToday()) {
    const arr = Array.isArray(activeDates) ? activeDates : [];
    if (!arr.length) return 0;
    const set = new Set(arr.filter(isValidIsoDate));
    const yesterdayWib = addCalendarDays(todayWib, -1);

    let cursor = null;
    if (set.has(todayWib)) cursor = todayWib;
    else if (set.has(yesterdayWib)) cursor = yesterdayWib;
    else return 0;

    let streak = 0;
    while (set.has(cursor)) {
      streak += 1;
      cursor = addCalendarDays(cursor, -1);
    }
    return streak;
  }

  /**
   * Susun kalender 7 hari minggu berjalan (`M S S R K J S` = Minggu s.d. Sabtu WIB).
   * Lingkaran menyala HANYA jika tanggal hari tsb benar-benar ada dalam `active_dates`.
   */
  function computeWeekCalendar(activeDates, todayWib = getWibToday()) {
    const set = new Set((Array.isArray(activeDates) ? activeDates : []).filter(isValidIsoDate));
    const todayDow = getDayOfWeek(todayWib); // 0 = Min .. 6 = Sab
    const sundayIso = addCalendarDays(todayWib, -todayDow);
    return DAYS_ID.map((label, idx) => {
      const date = addCalendarDays(sundayIso, idx);
      const isActive = set.has(date);
      return {
        date,
        dayIndex: idx,
        label,
        short: label[0],
        isActive,
        isToday: date === todayWib,
      };
    });
  }

  /** Periksa apakah video di bab sudah selesai ditonton */
  function countChapterVideosWatched(ch, videosWatchedList) {
    const list = Array.isArray(videosWatchedList) ? videosWatchedList : [];
    const watchedSet = new Set(list.map(String));
    const chVideos = Array.isArray(ch.videos) ? ch.videos : [];
    const totalVideos = chVideos.length;
    if (!totalVideos) return { done: 0, total: 0 };

    let done = 0;
    chVideos.forEach((v, idx) => {
      const hitDirect = watchedSet.has(String(v.id));
      const hitLegacyPrimary = idx === 0 && (watchedSet.has(`${ch.id}:primary`) || (ch.video && watchedSet.has(String(ch.video))));
      const hitLegacySecondary = idx === 1 && watchedSet.has(`${ch.id}:secondary`);
      if (hitDirect || hitLegacyPrimary || hitLegacySecondary) {
        done += 1;
      }
    });
    return { done: Math.min(totalVideos, done), total: totalVideos };
  }

  /** Periksa apakah PDF di bab (Buku Paket resmi + Cheat Sheet) sudah selesai dibaca */
  function countChapterPdfsRead(ch, pdfsReadList) {
    const list = Array.isArray(pdfsReadList) ? pdfsReadList : [];
    const readSet = new Set(list.map(String));
    const tb = (ch && ch.textbook)
      || (EK.data && EK.data.textbookLibrary && typeof EK.data.textbookLibrary.getTextbookForChapter === 'function'
        ? EK.data.textbookLibrary.getTextbookForChapter(ch && ch.id)
        : null);
    const chPdfs = Array.isArray(ch.pdfs) && ch.pdfs.length
      ? ch.pdfs
      : [
          ...(tb ? [{ id: tb.id, fileName: tb.fileName, type: 'textbook' }] : [{ id: `${ch.id}-modul`, type: 'modul' }]),
          { id: `${ch.id}-cheatsheet`, type: 'cheatsheet' },
        ];
    const totalPdfs = chPdfs.length;
    let done = 0;
    chPdfs.forEach((p) => {
      const pType = p.type || String(p.id || '').split('-').pop();
      const matched =
        readSet.has(String(p.id)) ||
        (p.fileName && readSet.has(String(p.fileName))) ||
        (pType === 'textbook' && (readSet.has(`${ch.id}-modul`) || readSet.has(`${ch.id}:modul`))) ||
        (pType !== 'textbook' && (readSet.has(`${ch.id}-${pType}`) || readSet.has(`${ch.id}:${pType}`)));
      if (matched) done += 1;
    });
    return { done: Math.min(totalPdfs, done), total: totalPdfs };
  }

  /** Hitung progres Kuis Bab / Pos Naik Gunung (bobot 25%) */
  function computeChapterQuizPos(ch, userState, trail, trailState) {
    const chSt = (userState && userState.chapters && userState.chapters[ch.id]) || {};
    const quizTotal = Math.max(1, Array.isArray(ch.quiz) ? ch.quiz.length : 3);
    let quizScoreNum = 0;
    let quizRatio = 0;

    if (typeof chSt.quiz === 'number' && Number.isFinite(chSt.quiz)) {
      quizScoreNum = Math.max(0, Math.min(quizTotal, chSt.quiz));
      quizRatio = Math.min(1, quizScoreNum / quizTotal);
    } else if (chSt.quiz && typeof chSt.quiz === 'object') {
      const qTot = Math.max(1, Number(chSt.quiz.total) || quizTotal);
      const qSc = Math.max(0, Number(chSt.quiz.score) || 0);
      quizScoreNum = Math.min(qTot, qSc);
      quizRatio = chSt.quiz.pct != null
        ? Math.min(1, Math.max(0, Number(chSt.quiz.pct) / 100))
        : Math.min(1, quizScoreNum / qTot);
    }

    let posIndex = -1;
    if (trail && Array.isArray(trail.nodes)) {
      posIndex = trail.nodes.findIndex((n) => n && n.chapter === ch.id);
    }
    const currentTrailPos = Math.max(0, Number(trailState && trailState.pos) || 0);
    const posPassed = posIndex > 0 && currentTrailPos >= posIndex;
    const quizPassed = quizRatio >= 0.8;
    const passed = posPassed || quizPassed;
    const score = passed ? 25 : quizRatio * 25;

    return {
      posIndex,
      posPassed,
      quizScore: chSt.quiz != null ? quizScoreNum : null,
      quizTotal,
      quizRatio,
      quizPassed,
      passed,
      score,
      max: 25,
    };
  }

  /** Hitung progres Bank Soal HOTS Sub-Bab terkait Bab ini (bobot 30%) */
  function computeChapterHots(ch, userState, hotsBank) {
    const subCodes = CHAPTER_HOTS_MAP[ch.id] || [];
    const attemptsBag = (userState && userState.questionAttempts) || {};
    const subMap = hotsBank && hotsBank.SUBCHAPTER_MAP;

    let total = 0;
    let solved = 0;
    let correct = 0;

    subCodes.forEach((sc) => {
      const meta = subMap && typeof subMap.get === 'function' ? subMap.get(sc) : null;
      const scTotal = Number(meta && meta.questionCount) || 15;
      total += scTotal;
      const qMap = attemptsBag[sc];
      if (qMap && typeof qMap === 'object') {
        let scSolved = 0;
        let scCorrect = 0;
        Object.values(qMap).forEach((ent) => {
          if (!ent || typeof ent !== 'object') return;
          if (ent.selected !== null && ent.selected !== undefined && Number(ent.selected) >= 0) {
            scSolved += 1;
            if (ent.isCorrect) scCorrect += 1;
          }
        });
        solved += Math.min(scTotal, scSolved);
        correct += Math.min(scTotal, scCorrect);
      }
    });

    const ratio = total > 0 ? Math.min(1, solved / total) : 0;
    return {
      subchapters: subCodes,
      solved,
      correct,
      total,
      ratio,
      score: ratio * 30,
      max: 30,
    };
  }

  /**
   * Hitung progres 1 Bab (0% – 100%) dari 4 komponen bobot nyata:
   *   Video (30%) + PDF (15%) + Kuis/Pos Gunung (25%) + Bank Soal HOTS (30%) = 100%
   */
  function computeChapterProgressDetail(ch, userState, ctx = {}) {
    if (!ch) return null;
    const S = userState || {};
    const grade = Number(ch.kelas || ch.grade_level) || 11;
    const trailId = TRAIL_BY_GRADE[grade] || 'makro';
    const trails = ctx.trails || (EK.data && EK.data.trails) || [];
    const trail = ctx.trail || trails.find((t) => t.id === trailId) || null;
    const trailState = (S.mountain && S.mountain[trailId]) || { pos: 0, summits: 0, best: null };
    const hotsBank = ctx.hotsBank || (EK.data && EK.data.hotsBank) || null;

    const vid = countChapterVideosWatched(ch, S.videosWatched);
    const pdf = countChapterPdfsRead(ch, S.pdfsRead);
    const qp = computeChapterQuizPos(ch, S, trail, trailState);
    const hots = computeChapterHots(ch, S, hotsBank);

    const videoScore = vid.total > 0 ? (vid.done / vid.total) * 30 : 0;
    const pdfScore = pdf.total > 0 ? (pdf.done / pdf.total) * 15 : 0;
    const quizPosScore = qp.score;
    const hotsScore = hots.score;

    const rawProgress = Math.max(0, Math.min(100, videoScore + pdfScore + quizPosScore + hotsScore));
    const progress = rawProgress > 0 ? Math.max(1, Math.min(100, Math.round(rawProgress))) : 0;

    const allCoreDone =
      (vid.total === 0 || vid.done >= vid.total) &&
      (pdf.total === 0 || pdf.done >= pdf.total) &&
      qp.passed &&
      (hots.total === 0 || hots.solved >= hots.total);
    const isMastered = progress >= 80 || allCoreDone;

    return {
      id: ch.id,
      no: ch.no || ch.chapter_number || 1,
      title: ch.title,
      subtitle: ch.subtitle || ch.summary || '',
      grade,
      posIndex: qp.posIndex,
      posLabel: ch.pos_label || `Pos ${ch.chapter_order || ch.no || 1}`,
      progress,
      rawProgress,
      isMastered,
      chapterRef: ch,
      components: {
        video: { done: vid.done, total: vid.total, score: videoScore, max: 30 },
        pdf: { done: pdf.done, total: pdf.total, score: pdfScore, max: 15 },
        quizPos: qp,
        hots,
      },
    };
  }

  /**
   * ========================================================================
   * SINGLE SOURCE OF TRUTH: computeUnifiedGradeProgress(userState, options)
   * ========================================================================
   */
  function computeUnifiedGradeProgress(userState, opts = {}) {
    const S = userState || (EK.store && EK.store.get ? EK.store.get() : {}) || {};
    const usr = S.user || {};
    const rawG = Number(opts.grade ?? usr.kelas ?? S.grade);
    const grade = [10, 11, 12].includes(rawG) ? rawG : 11;
    const todayWib = opts.todayWib || getWibToday();

    const allChapters = opts.chapters || (EK.data && EK.data.chapters) || [];
    const gradeChapters = allChapters.filter((c) => Number(c.kelas || c.grade_level) === grade);
    const trails = opts.trails || (EK.data && EK.data.trails) || [];
    const trailId = TRAIL_BY_GRADE[grade] || 'makro';
    const trail = trails.find((t) => t.id === trailId) || trails[0] || { id: trailId, maxPos: grade === 10 ? 12 : grade === 11 ? 10 : 9, nodes: [] };
    const trailState = (S.mountain && S.mountain[trailId]) || { pos: 0, attempts: 0, correct: 0, wrong: 0, summits: 0, best: null };
    const hotsBank = opts.hotsBank || (EK.data && EK.data.hotsBank) || null;
    const hub = opts.challengeHub || (EK.data && EK.data.challengeHub) || null;

    /* 1. Progres per Bab (0%–100%) + Penguasaan Kelas Global */
    const chapters = gradeChapters.map((ch) =>
      computeChapterProgressDetail(ch, S, { trail, trails, hotsBank })
    );
    const chaptersById = {};
    let sumProgress = 0;
    let sumRawProgress = 0;
    let videosWatchedGrade = 0;
    let totalVideosGrade = 0;
    let pdfsReadGrade = 0;
    let totalPdfsGrade = 0;
    let hotsAttemptedGrade = 0;
    let hotsCorrectGrade = 0;
    let hotsTotalGrade = 0;

    chapters.forEach((c) => {
      chaptersById[c.id] = c;
      sumProgress += c.progress;
      sumRawProgress += c.rawProgress;
      videosWatchedGrade += c.components.video.done;
      totalVideosGrade += c.components.video.total;
      pdfsReadGrade += c.components.pdf.done;
      totalPdfsGrade += c.components.pdf.total;
      hotsAttemptedGrade += c.components.hots.solved;
      hotsCorrectGrade += c.components.hots.correct;
      hotsTotalGrade += c.components.hots.total;
    });

    /* Hitung progres PDF Buku Paket resmi Kemendikbudristek secara dinamis per kelas */
    const tbLib = EK.data && EK.data.textbookLibrary;
    const tbStat = tbLib && typeof tbLib.countReadForGrade === 'function'
      ? tbLib.countReadForGrade(grade, S.pdfsRead)
      : { read: pdfsReadGrade, total: totalPdfsGrade };
    const textbookPdfsReadGrade = tbStat.read;
    const totalTextbookPdfsGrade = tbStat.total;
    const readPdfSet = new Set((Array.isArray(S.pdfsRead) ? S.pdfsRead : []).map(String));
    const cheatSheetsReadGrade = gradeChapters.filter((ch) =>
      readPdfSet.has(`${ch.id}-cheatsheet`) || readPdfSet.has(`${ch.id}:cheatsheet`)
    ).length;
    const uniqueGradeDocsRead = textbookPdfsReadGrade + cheatSheetsReadGrade;
    pdfsReadGrade = textbookPdfsReadGrade;
    totalPdfsGrade = totalTextbookPdfsGrade;

    const totalChapters = chapters.length;
    const masteredChapters = chapters.filter((c) => c.isMastered);
    const masteredChaptersCount = masteredChapters.length;
    const classMasteryPct = totalChapters > 0
      ? (sumRawProgress > 0 ? Math.max(1, Math.min(100, Math.round(sumProgress / totalChapters))) : 0)
      : 0;

    /* 2. Rekomendasi Bab Berikutnya (Bab pertama yang progress < 80%) */
    const allChaptersMastered = totalChapters > 0 && masteredChaptersCount === totalChapters;
    const nextActiveChapterDetail = chapters.find((c) => !c.isMastered) || chapters[chapters.length - 1] || null;
    const nextActiveChapter = nextActiveChapterDetail ? nextActiveChapterDetail.chapterRef : (gradeChapters[0] || null);

    /* 3. Progres Gunung Tersinkron (Hero Banner, Peta Gunung, Kartu Peringkat) */
    const totalPos = Number(trail.maxPos) || (Array.isArray(trail.nodes) && trail.nodes.length > 1 ? trail.nodes.length - 1 : (grade === 10 ? 12 : grade === 11 ? 10 : 9));
    const completedPosCount = Math.min(totalPos, Math.max(0, Number(trailState.pos) || 0));
    const nextPosIndex = completedPosCount < totalPos ? completedPosCount + 1 : totalPos;
    const nextPosNode = (Array.isArray(trail.nodes) && (trail.nodes[nextPosIndex] || trail.nodes[totalPos])) || null;
    const mountainPct = totalPos > 0 ? Math.round((completedPosCount / totalPos) * 100) : 0;

    /* 4. Streak & Kalender 7 Hari (M S S R K J S) Murni dari active_dates (WIB) */
    const activeDates = normalizeActiveDates(S);
    const streak = computeStreakFromActiveDates(activeDates, todayWib);
    const weekCalendar = computeWeekCalendar(activeDates, todayWib);
    const streakDaysMap = {};
    activeDates.forEach((d) => { streakDaysMap[d] = true; });

    /* 5. Metrik Terpadu untuk 24 Lencana + 4 Misi Harian + 3 Ekspedisi Mingguan */
    const chState = S.challenges || {};
    const speedrunBest = Number((chState.speedrunBest && chState.speedrunBest[grade]) || 0);
    const suddenDeathBest = Number((chState.suddenDeathBest && chState.suddenDeathBest[grade]) || 0);
    const bossClearedMap = chState.bossCleared || {};
    const gradePrefix = `k${grade}-`;
    const bossesClearedGrade = Object.keys(bossClearedMap).filter(
      (cid) => bossClearedMap[cid] && cid.startsWith(gradePrefix)
    ).length;

    const counters = S.counters || {};
    const isSameDay = counters.day === todayWib;
    const xpTotal = Math.max(0, Number(usr.xp_total ?? usr.xp) || 0);

    const metrics = {
      trailPos: completedPosCount,
      hotsCorrect: hotsCorrectGrade,
      hotsAttempted: hotsAttemptedGrade,
      videosWatchedGrade,
      pdfsReadGrade: Math.max(uniqueGradeDocsRead, textbookPdfsReadGrade),
      textbookPdfsReadGrade,
      masteredChaptersGrade: masteredChaptersCount,
      chaptersOrBossCleared: Math.max(masteredChaptersCount, bossesClearedGrade),
      speedrunBest,
      suddenDeathBest,
      bossesClearedGrade,
      xpTotal,
      streak,
      hotsStreakDay: isSameDay ? Number(counters.hotsStreakDay || 0) : 0,
      hotsCorrectDay: isSameDay ? Number(counters.hotsCorrectDay || 0) : 0,
      videoDay: isSameDay ? Number(counters.videoDay || 0) : 0,
      pdfDay: isSameDay ? Number(counters.pdfDay || 0) : 0,
      posDay: isSameDay ? Number(counters.posDay || 0) : 0,
      posAcc80Day: isSameDay ? Number(counters.posAcc80Day || 0) : 0,
      quizDay: isSameDay ? Number(counters.quizDay || 0) : 0,
      hotsWeek: Number(counters.hotsWeek || 0),
      battleWeek: Number(counters.battleWeek || 0),
      videoWeek: Number(counters.videoWeek || 0),
      summitWeek: Number(counters.summitWeek || 0),
      tutorWeek: Number(counters.tutorWeek || 0),
    };

    /* 6. Sinkronisasi 24 Lencana Bertingkat (Dashboard === Halaman Tantangan) */
    const rawAchievements = hub && typeof hub.getAchievementsByGrade === 'function'
      ? hub.getAchievementsByGrade(grade)
      : [];
    const ownedBadgeSet = new Set(Array.isArray(S.badges) ? S.badges : []);
    const achievements = rawAchievements.map((ach) => {
      const current = Number(metrics[ach.metric] || 0);
      const target = Math.max(1, Number(ach.target) || 1);
      const qualified = current >= target;
      const unlocked = ownedBadgeSet.has(ach.id) || qualified;
      return {
        ...ach,
        current: Math.min(target, current),
        rawCurrent: current,
        target,
        qualified,
        unlocked,
        pct: Math.min(100, Math.round((Math.min(target, current) / target) * 100)),
      };
    });
    const unlockedBadges = achievements.filter((a) => a.unlocked).map((a) => a.id);
    const totalBadges = achievements.length || 24;
    const unlockedBadgeCount = unlockedBadges.length;

    /* 7. Sinkronisasi 4 Misi Harian & 3 Ekspedisi Mingguan */
    const checkClaimed = (scope, qId) => {
      if (EK.store && typeof EK.store.isQuestClaimed === 'function') {
        return EK.store.isQuestClaimed(scope, qId);
      }
      const period = scope === 'weekly' ? (counters.week || '') : todayWib;
      const cq = S.claimedQuests || {};
      return Boolean(cq[`${scope}:${period}:${qId}`] || cq[`${qId}@${period}`]);
    };

    const mapQuests = (list, scope) =>
      (Array.isArray(list) ? list : []).map((q) => {
        const target = Math.max(1, Number(q.target) || 1);
        const val = Math.min(target, Number(metrics[q.metric] || 0));
        const pct = Math.min(100, Math.round((val / target) * 100));
        const done = val >= target;
        const claimed = checkClaimed(scope, q.id);
        return { ...q, val, target, pct, done, claimed };
      });

    const dailyQuests = hub && typeof hub.getDailyQuests === 'function'
      ? mapQuests(hub.getDailyQuests(grade), 'daily')
      : [];
    const weeklyQuests = hub && typeof hub.getWeeklyQuests === 'function'
      ? mapQuests(hub.getWeeklyQuests(grade), 'weekly')
      : [];

    return {
      grade,
      todayWib,
      chapters,
      chaptersById,
      totalChapters,
      masteredChaptersCount,
      allChaptersMastered,
      classMasteryPct,
      nextActiveChapter,
      nextActiveChapterDetail,

      /* Gunung */
      trailId,
      trail,
      trailState,
      completedPosCount,
      totalPos,
      nextPosIndex,
      nextPosNode,
      mountainPct,
      summits: Number(trailState.summits) || 0,
      bestTimeMs: trailState.best || null,

      /* Streak & Kalender 7 Hari */
      activeDates,
      streakDaysMap,
      streak,
      weekCalendar,

      /* Statistik Materi & Bank Soal */
      videosWatchedGrade,
      totalVideosGrade,
      pdfsReadGrade,
      totalPdfsGrade,
      textbookPdfsReadGrade,
      totalTextbookPdfsGrade,
      cheatSheetsReadGrade,
      hotsAttemptedGrade,
      hotsCorrectGrade,
      hotsTotalGrade,

      /* Lencana (24 per Kelas) */
      achievements,
      unlockedBadges,
      unlockedBadgeCount,
      totalBadges,

      /* Misi Harian & Mingguan */
      metrics,
      dailyQuests,
      weeklyQuests,
    };
  }

  EK.progressEngine = {
    CHAPTER_HOTS_MAP,
    TRAIL_BY_GRADE,
    DAYS_ID,
    getWibToday,
    addCalendarDays,
    getDayOfWeek,
    normalizeActiveDates,
    computeStreakFromActiveDates,
    computeWeekCalendar,
    computeChapterProgressDetail,
    computeUnifiedGradeProgress,
  };
  window.computeUnifiedGradeProgress = computeUnifiedGradeProgress;
})();
