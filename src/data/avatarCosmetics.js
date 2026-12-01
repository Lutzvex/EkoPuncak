/* ==========================================================================
   EkoPuncak — Katalog Border Avatar & Badge Pencapaian Khusus (Web)
   File: src/data/avatarCosmetics.js
   - 8 pasangan 1-ke-1 Border + Badge dengan syarat unlock otomatis dari progres nyata
   - Opsi default: Tanpa Border (null) & Tanpa Badge (null)
   - Auto-unlock khusus Guru (role === 'teacher'):
     penakluk_puncak, cendekiawan_ekonomi, legenda_zamrud
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const BORDER_BASE_PATH = 'assets/avatar-borders/';
  const BADGE_BASE_PATH = 'assets/avatar-badges/';

  const TEACHER_AUTO_UNLOCK_IDS = Object.freeze([
    'penakluk_puncak',
    'cendekiawan_ekonomi',
    'legenda_zamrud',
  ]);

  const COSMETIC_ITEMS = Object.freeze([
    Object.freeze({
      id: 'penakluk_puncak',
      order: 1,
      name: 'Penakluk Puncak',
      shortName: 'Penakluk Puncak',
      accent: '#059669',
      borderFile: '01_Border_Penakluk_Puncak.png',
      badgeFile: '01_Badge_Penakluk_Puncak.png',
      requirement: 'Selesaikan minimal 1 gunung penuh hingga Puncak di mode Naik Gunung.',
      target: 1,
      unit: 'Gunung',
    }),
    Object.freeze({
      id: 'api_streak',
      order: 2,
      name: 'Penjaga Api Streak',
      shortName: 'Api Streak',
      accent: '#EA580C',
      borderFile: '02_Border_Api_Streak.png',
      badgeFile: '02_Badge_Api_Streak.png',
      requirement: 'Capai streak belajar minimal 7 hari beruntun.',
      target: 7,
      unit: 'Hari Streak',
    }),
    Object.freeze({
      id: 'pakar_hots',
      order: 3,
      name: 'Pakar Soal HOTS',
      shortName: 'Pakar HOTS',
      accent: '#2563EB',
      borderFile: '03_Border_Pakar_HOTS.png',
      badgeFile: '03_Badge_Pakar_HOTS.png',
      requirement: 'Selesaikan minimal 25 soal Bank Soal HOTS dengan akurasi ≥ 80%.',
      target: 25,
      unit: 'Soal HOTS',
    }),
    Object.freeze({
      id: 'kilat_speedrun',
      order: 4,
      name: 'Kilat Speedrun',
      shortName: 'Kilat Speedrun',
      accent: '#0891B2',
      borderFile: '04_Border_Kilat_Speedrun.png',
      badgeFile: '04_Badge_Kilat_Speedrun.png',
      requirement: 'Tuntaskan pos tryout/gunung ≤ 90 detik dengan skor ≥ 80%.',
      target: 1,
      unit: 'Speedrun',
    }),
    Object.freeze({
      id: 'juara_quiz_battle',
      order: 5,
      name: 'Juara Quiz Battle',
      shortName: 'Juara Battle',
      accent: '#DC2626',
      borderFile: '05_Border_Juara_Quiz_Battle.png',
      badgeFile: '05_Badge_Juara_Quiz_Battle.png',
      requirement: 'Menang minimal 1 kali di Quiz Battle Live / Ruang Belajar.',
      target: 1,
      unit: 'Menang Battle',
    }),
    Object.freeze({
      id: 'cendekiawan_ekonomi',
      order: 6,
      name: 'Cendekiawan Ekonomi',
      shortName: 'Cendekiawan',
      accent: '#047857',
      borderFile: '06_Border_Cendekiawan_Ekonomi.png',
      badgeFile: '06_Badge_Cendekiawan_Ekonomi.png',
      requirement: 'Tuntaskan bacaan/modul minimal 5 bab Buku Paket & Materi.',
      target: 5,
      unit: 'Bab Materi',
    }),
    Object.freeze({
      id: 'akurasi_sempurna',
      order: 7,
      name: 'Akurasi Sempurna',
      shortName: 'Akurasi 100%',
      accent: '#7C3AED',
      borderFile: '07_Border_Akurasi_Sempurna.png',
      badgeFile: '07_Badge_Akurasi_Sempurna.png',
      requirement: 'Raih nilai sempurna 100% pada satu sesi Pos Gunung / Tryout / Kuis.',
      target: 100,
      unit: '% Skor',
    }),
    Object.freeze({
      id: 'legenda_zamrud',
      order: 8,
      name: 'Legenda Liga Zamrud',
      shortName: 'Liga Zamrud',
      accent: '#10B981',
      borderFile: '08_Border_Legenda_Zamrud.png',
      badgeFile: '08_Badge_Legenda_Zamrud.png',
      requirement: 'Tembus kasta Liga Zamrud atau kumpulkan minimal 2.500 XP.',
      target: 2500,
      unit: 'XP',
    }),
  ]);

  const COSMETIC_BY_ID = Object.freeze(
    COSMETIC_ITEMS.reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {})
  );

  function getCosmeticById(id) {
    const key = String(id || '').trim();
    return key && COSMETIC_BY_ID[key] ? COSMETIC_BY_ID[key] : null;
  }

  function getBorderAsset(id) {
    const item = getCosmeticById(id);
    return item ? `${BORDER_BASE_PATH}${item.borderFile}` : '';
  }

  function getBadgeAsset(id) {
    const item = getCosmeticById(id);
    return item ? `${BADGE_BASE_PATH}${item.badgeFile}` : '';
  }

  function sanitizeCosmeticId(id) {
    const key = String(id || '').trim();
    return key && COSMETIC_BY_ID[key] ? key : null;
  }

  function extractEquippedCosmetics(userOrCfg) {
    const obj = userOrCfg && typeof userOrCfg === 'object' ? userOrCfg : {};
    if (obj.role === 'teacher') {
      return { equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] };
    }
    const cfg =
      (obj.avatarConfig && typeof obj.avatarConfig === 'object' ? obj.avatarConfig : null) ||
      (obj.avatar_config && typeof obj.avatar_config === 'object' ? obj.avatar_config : null) ||
      obj;
    const equipped_border = sanitizeCosmeticId(
      cfg.equipped_border !== undefined ? cfg.equipped_border : obj.equipped_border
    );
    const equipped_badge = sanitizeCosmeticId(
      cfg.equipped_badge !== undefined ? cfg.equipped_badge : obj.equipped_badge
    );
    const rawUnlocked = Array.isArray(cfg.unlocked_cosmetics)
      ? cfg.unlocked_cosmetics
      : Array.isArray(obj.unlocked_cosmetics)
        ? obj.unlocked_cosmetics
        : [];
    const unlocked_cosmetics = Array.from(
      new Set(rawUnlocked.map(sanitizeCosmeticId).filter(Boolean))
    );
    return { equipped_border, equipped_badge, unlocked_cosmetics };
  }

  function extractMetrics(stateOrUser) {
    const isFullState = Boolean(
      stateOrUser &&
      typeof stateOrUser === 'object' &&
      ('user' in stateOrUser || 'mountainExpeditionProgress' in stateOrUser || 'questionAttempts' in stateOrUser)
    );
    const S = isFullState ? stateOrUser : { user: stateOrUser || {} };
    const usr = (S && S.user) || {};
    const isTeacher = usr.role === 'teacher';

    // 1. Gunung selesai hingga puncak
    const expProg = S.mountainExpeditionProgress || usr.mountain_expedition_progress || {};
    const mtnBag = expProg && expProg.mountains && typeof expProg.mountains === 'object' ? expProg.mountains : expProg;
    let conqueredMountains = 0;
    let speedrunWin = false;
    let bestSessionPct = 0;

    if (mtnBag && typeof mtnBag === 'object') {
      Object.entries(mtnBag).forEach(([k, m]) => {
        if (k === 'unlockedRewards' || k === 'seenStories' || k === 'mountains' || !m || typeof m !== 'object') return;
        const stars = Number(m.stars) || 0;
        const pos = Array.isArray(m.completedPos) ? m.completedPos.length : Number(m.completedPos) || 0;
        if (stars >= 1 || Boolean(m.conqueredAt) || pos >= 3) {
          conqueredMountains += 1;
        }
        const bestMs = Number(m.bestTimeMs) || 0;
        if (bestMs > 0 && bestMs <= 90000 && stars >= 2) {
          speedrunWin = true;
        }
        if (m.posAccuracy && typeof m.posAccuracy === 'object') {
          Object.values(m.posAccuracy).forEach((acc) => {
            const v = Number(acc) || 0;
            if (v > bestSessionPct) bestSessionPct = v;
          });
        }
        if (stars >= 3 && bestSessionPct < 95) {
          bestSessionPct = Math.max(bestSessionPct, 95);
        }
      });
    }

    // Fallback legacy trails
    if (S.mountain && typeof S.mountain === 'object') {
      Object.values(S.mountain).forEach((t) => {
        if (!t || typeof t !== 'object') return;
        if (Number(t.summits) >= 1) conqueredMountains = Math.max(conqueredMountains, Number(t.summits));
        const bestMs = Number(t.best) || 0;
        if (bestMs > 0 && bestMs <= 90000) speedrunWin = true;
      });
    }

    // 2. Streak belajar
    const streak = Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0);

    // 3. Bank Soal HOTS (jumlah soal & akurasi)
    const qa = S.questionAttempts && typeof S.questionAttempts === 'object' ? S.questionAttempts : {};
    let hotsAnswered = 0;
    let hotsCorrect = 0;
    Object.values(qa).forEach((grp) => {
      if (!grp || typeof grp !== 'object') return;
      Object.values(grp).forEach((item) => {
        if (!item || typeof item !== 'object') return;
        hotsAnswered += 1;
        if (item.isCorrect === true || item.correct === true) hotsCorrect += 1;
      });
    });
    const hotsAccuracy = hotsAnswered > 0 ? Math.round((hotsCorrect / hotsAnswered) * 100) : 0;

    // 4. Kilat Speedrun (cek juga tantangan speedrun & flag khusus)
    const ch = S.challenges && typeof S.challenges === 'object' ? S.challenges : {};
    if (ch.speedrunFastWin) speedrunWin = true;
    const srBest = ch.speedrunBest && typeof ch.speedrunBest === 'object' ? Object.values(ch.speedrunBest) : [];
    if (srBest.some((v) => Number(v) >= 5)) {
      // Menuntaskan minimal 5 soal benar dalam mode Speedrun Hitungan
      speedrunWin = true;
    }

    // 5. Juara Quiz Battle
    const badgesList = Array.isArray(S.badges) ? S.badges : [];
    const counters = S.counters && typeof S.counters === 'object' ? S.counters : {};
    const battleWins = Math.max(
      badgesList.includes('juara-battle') ? 1 : 0,
      Number(counters.battleWins) || 0,
      Number(counters.battleWeek) || 0,
      Number(ch.quizBattleWins) || 0
    );

    // 6. Cendekiawan Ekonomi (minimal 5 bab Buku Paket / Materi tuntas)
    const pdfsRead = Array.isArray(S.pdfsRead) ? S.pdfsRead : [];
    const chaptersMap = S.chapters && typeof S.chapters === 'object' ? S.chapters : {};
    const completedChapterKeys = new Set();
    pdfsRead.forEach((id) => {
      if (id) completedChapterKeys.add(`pdf:${String(id)}`);
    });
    let masteredChapters = 0;
    Object.entries(chaptersMap).forEach(([cid, rec]) => {
      const sc = Number(rec && (rec.bestScore ?? rec.score)) || 0;
      if (sc > bestSessionPct) bestSessionPct = sc;
      if (sc >= 80) {
        masteredChapters += 1;
        completedChapterKeys.add(`ch:${cid}`);
      }
    });
    const booksCompleted = Math.max(pdfsRead.length, masteredChapters, Math.min(completedChapterKeys.size, pdfsRead.length + masteredChapters));

    // 7. Akurasi Sempurna (100% pada satu sesi Pos Gunung / Tryout / Kuis)
    const subRes = S.subchapterResults && typeof S.subchapterResults === 'object' ? S.subchapterResults : {};
    Object.values(subRes).forEach((rec) => {
      if (!rec || typeof rec !== 'object') return;
      const sc = Number(rec.bestScore ?? rec.score ?? rec.accuracy) || 0;
      if (sc > bestSessionPct) bestSessionPct = sc;
    });
    if (Number(counters.perfectScoreCount) >= 1) bestSessionPct = 100;
    bestSessionPct = Math.min(100, Math.round(bestSessionPct));

    // 8. Legenda Liga Zamrud (Liga Zamrud / XP >= 2.500)
    const xp = Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0);

    return {
      isTeacher,
      conqueredMountains,
      streak,
      hotsAnswered,
      hotsCorrect,
      hotsAccuracy,
      speedrunWin,
      battleWins,
      booksCompleted,
      bestSessionPct,
      xp,
    };
  }

  function evaluateCosmetics(stateOrUser) {
    const isFullState = Boolean(
      stateOrUser && typeof stateOrUser === 'object' && ('user' in stateOrUser || 'mountainExpeditionProgress' in stateOrUser)
    );
    const usr = isFullState ? (stateOrUser.user || {}) : (stateOrUser || {});
    const prev = extractEquippedCosmetics(usr);
    const prevSet = new Set(prev.unlocked_cosmetics);
    const m = extractMetrics(stateOrUser);

    const progressById = {};
    const unlockedSet = new Set(prevSet);

    if (m.isTeacher) {
      TEACHER_AUTO_UNLOCK_IDS.forEach((id) => unlockedSet.add(id));
    }

    const checks = {
      penakluk_puncak: () => {
        const earned = m.conqueredMountains >= 1 || m.isTeacher;
        const cur = Math.min(1, m.conqueredMountains);
        return {
          earned,
          current: cur,
          target: 1,
          pct: earned ? 100 : Math.round((cur / 1) * 100),
          progressText: m.isTeacher ? 'Terbuka otomatis (Portal Guru)' : `${m.conqueredMountains}/1 Gunung Tuntas`,
        };
      },
      api_streak: () => {
        const earned = m.streak >= 7;
        const cur = Math.min(7, m.streak);
        return {
          earned,
          current: cur,
          target: 7,
          pct: earned ? 100 : Math.round((cur / 7) * 100),
          progressText: `${m.streak}/7 Hari Streak`,
        };
      },
      pakar_hots: () => {
        const earned = m.hotsAnswered >= 25 && m.hotsAccuracy >= 80;
        const cur = Math.min(25, m.hotsAnswered);
        const pct = earned ? 100 : Math.min(95, Math.round((cur / 25) * 100));
        return {
          earned,
          current: cur,
          target: 25,
          pct,
          progressText: `${m.hotsAnswered}/25 Soal HOTS · ${m.hotsAccuracy}% akurat`,
        };
      },
      kilat_speedrun: () => {
        const earned = Boolean(m.speedrunWin);
        return {
          earned,
          current: earned ? 1 : 0,
          target: 1,
          pct: earned ? 100 : 0,
          progressText: earned ? '1/1 Tuntas ≤ 90 dtk' : '0/1 Pos ≤ 90 dtk (≥ 80%)',
        };
      },
      juara_quiz_battle: () => {
        const earned = m.battleWins >= 1;
        return {
          earned,
          current: Math.min(1, m.battleWins),
          target: 1,
          pct: earned ? 100 : 0,
          progressText: `${Math.min(1, m.battleWins)}/1 Menang Quiz Battle`,
        };
      },
      cendekiawan_ekonomi: () => {
        const earned = m.booksCompleted >= 5 || m.isTeacher;
        const cur = Math.min(5, m.booksCompleted);
        return {
          earned,
          current: cur,
          target: 5,
          pct: earned ? 100 : Math.round((cur / 5) * 100),
          progressText: m.isTeacher ? 'Terbuka otomatis (Portal Guru)' : `${m.booksCompleted}/5 Bab Materi`,
        };
      },
      akurasi_sempurna: () => {
        const earned = m.bestSessionPct >= 100;
        return {
          earned,
          current: m.bestSessionPct,
          target: 100,
          pct: earned ? 100 : Math.min(99, m.bestSessionPct),
          progressText: `Skor Terbaik ${m.bestSessionPct}%/100%`,
        };
      },
      legenda_zamrud: () => {
        const earned = m.xp >= 2500 || m.isTeacher;
        const cur = Math.min(2500, m.xp);
        return {
          earned,
          current: cur,
          target: 2500,
          pct: earned ? 100 : Math.round((cur / 2500) * 100),
          progressText: m.isTeacher
            ? 'Terbuka otomatis (Portal Guru)'
            : `${m.xp.toLocaleString('id-ID')}/2.500 XP`,
        };
      },
    };

    const newlyUnlocked = [];
    COSMETIC_ITEMS.forEach((item) => {
      const res = checks[item.id]();
      const wasUnlocked = prevSet.has(item.id);
      const isAutoTeacher = m.isTeacher && TEACHER_AUTO_UNLOCK_IDS.includes(item.id);
      const unlocked = wasUnlocked || res.earned;
      if (unlocked) unlockedSet.add(item.id);
      if (unlocked && !wasUnlocked && !isAutoTeacher) {
        newlyUnlocked.push(item);
      }
      progressById[item.id] = {
        ...res,
        unlocked,
        pct: unlocked ? 100 : res.pct,
      };
    });

    const unlockedIds = COSMETIC_ITEMS.map((i) => i.id).filter((id) => unlockedSet.has(id));
    return {
      unlockedIds,
      newlyUnlocked,
      progressById,
      metrics: m,
    };
  }

  EK.avatarCosmetics = Object.freeze({
    BORDER_BASE_PATH,
    BADGE_BASE_PATH,
    TEACHER_AUTO_UNLOCK_IDS,
    COSMETIC_ITEMS,
    COSMETIC_BY_ID,
    getCosmeticById,
    getBorderAsset,
    getBadgeAsset,
    sanitizeCosmeticId,
    extractEquippedCosmetics,
    evaluateCosmetics,
  });
})();
