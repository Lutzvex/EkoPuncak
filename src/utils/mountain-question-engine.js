// Anti-repeat question selector for Mountain Expedition mode
(function (root, factory) {
  const schema =
    typeof module !== 'undefined' && module.exports
      ? require('./question-schema.js')
      : (root && root.EK && root.EK.questionSchema) || null;
  const api = factory(root, schema);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.utils = root.EK.utils || {};
    root.EK.mountainQuestionEngine = api;
    root.EK.utils.mountainQuestionEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (root, schema) {
  'use strict';

  const STORAGE_PREFIX = 'ekopuncak_mountain_seen_v2_';
  const MAX_HISTORY_ENTRIES = 1800;

  /* Memori fallback jika localStorage tidak tersedia (SSR / private sandbox) */
  const memoryFallbackStore = new Map();

  function getStorageBackend(customStorage) {
    if (customStorage && typeof customStorage.getItem === 'function' && typeof customStorage.setItem === 'function') {
      return customStorage;
    }
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        return localStorage;
      }
    } catch (e) {}
    return {
      getItem: (k) => (memoryFallbackStore.has(k) ? memoryFallbackStore.get(k) : null),
      setItem: (k, v) => { memoryFallbackStore.set(k, String(v)); },
      removeItem: (k) => { memoryFallbackStore.delete(k); },
    };
  }

  function resolveUserId(explicitUserId) {
    if (explicitUserId !== undefined && explicitUserId !== null && String(explicitUserId).trim()) {
      return String(explicitUserId).trim().replace(/[^a-zA-Z0-9_@.-]/g, '_');
    }
    try {
      const st = root && root.EK && root.EK.store && typeof root.EK.store.get === 'function'
        ? root.EK.store.get()
        : null;
      const u = st && st.user;
      const candidate = (u && (u.id || u.uid || u.email || u.username || u.name)) || 'guest';
      return String(candidate).trim().toLowerCase().replace(/[^a-z0-9_@.-]/g, '_') || 'guest';
    } catch (e) {
      return 'guest';
    }
  }

  function storageKeyForUser(userId) {
    return `${STORAGE_PREFIX}${resolveUserId(userId)}`;
  }

  function makePosKey(mountainId, posIndex) {
    return `${String(mountainId || 'default').trim()}::${Number(posIndex) || 0}`;
  }

  function createEmptyHistory(userId) {
    return {
      version: 2,
      userId: resolveUserId(userId),
      seenIds: [],
      seenConceptKeys: [],
      attemptsByPos: {},
    };
  }

  function dedupeKeepOrder(list) {
    const out = [];
    const seen = new Set();
    for (const item of list || []) {
      const s = String(item || '').trim();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  }

  function getHistory(userId, customStorage) {
    const uid = resolveUserId(userId);
    const key = storageKeyForUser(uid);
    const store = getStorageBackend(customStorage);
    try {
      const raw = store.getItem(key);
      if (!raw) return createEmptyHistory(uid);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return createEmptyHistory(uid);
      return {
        version: 2,
        userId: uid,
        seenIds: dedupeKeepOrder(Array.isArray(parsed.seenIds) ? parsed.seenIds : []),
        seenConceptKeys: dedupeKeepOrder(Array.isArray(parsed.seenConceptKeys) ? parsed.seenConceptKeys : []),
        attemptsByPos: parsed.attemptsByPos && typeof parsed.attemptsByPos === 'object' ? { ...parsed.attemptsByPos } : {},
      };
    } catch (e) {
      return createEmptyHistory(uid);
    }
  }

  function saveHistory(history, customStorage) {
    if (!history || typeof history !== 'object') return;
    const uid = resolveUserId(history.userId);
    const key = storageKeyForUser(uid);
    const store = getStorageBackend(customStorage);
    const payload = {
      version: 2,
      userId: uid,
      seenIds: dedupeKeepOrder(history.seenIds).slice(-MAX_HISTORY_ENTRIES),
      seenConceptKeys: dedupeKeepOrder(history.seenConceptKeys).slice(-MAX_HISTORY_ENTRIES),
      attemptsByPos: history.attemptsByPos || {},
    };
    try {
      store.setItem(key, JSON.stringify(payload));
    } catch (e) {}
  }

  function clearHistory(userId, customStorage) {
    const key = storageKeyForUser(userId);
    const store = getStorageBackend(customStorage);
    try {
      if (typeof store.removeItem === 'function') store.removeItem(key);
      else store.setItem(key, JSON.stringify(createEmptyHistory(userId)));
    } catch (e) {}
  }

  function recordAttempt({ userId, mountainId, posIndex, questions = [], storage } = {}) {
    const history = getHistory(userId, storage);
    const posKey = makePosKey(mountainId, posIndex);
    const ids = [];
    const concepts = [];

    for (const rawQ of questions || []) {
      const q = schema && typeof schema.normalizeQuestion === 'function' ? schema.normalizeQuestion(rawQ) : rawQ;
      if (!q) continue;
      if (q.id) ids.push(String(q.id));
      if (q.conceptKey) concepts.push(String(q.conceptKey));
    }

    if (ids.length) {
      history.seenIds = dedupeKeepOrder([...history.seenIds, ...ids]).slice(-MAX_HISTORY_ENTRIES);
    }
    if (concepts.length) {
      history.seenConceptKeys = dedupeKeepOrder([...history.seenConceptKeys, ...concepts]).slice(-MAX_HISTORY_ENTRIES);
    }
    if (mountainId !== undefined && mountainId !== null) {
      history.attemptsByPos[posKey] = {
        lastAttemptIds: dedupeKeepOrder(ids),
        lastAttemptConcepts: dedupeKeepOrder(concepts),
        updatedAt: Date.now(),
      };
    }

    saveHistory(history, storage);
    return history;
  }

  /**
   * Menentukan profil tingkat kesulitan (skala 1..5) berdasarkan level gunung & posisi pos.
   */
  function getTargetDifficultyProfile(mountainLevel, posIndex = 1, totalPos = 3) {
    const lv = Math.max(1, Number(mountainLevel) || 1);
    const pos = Math.max(1, Number(posIndex) || 1);
    const tot = Math.max(pos, Number(totalPos) || 3);
    const isSummitPos = pos >= tot;

    // Beginner mountains (Lv. 1–3)
    if (lv <= 3) {
      if (isSummitPos) {
        return {
          tierName: 'Pemula (Pos Puncak)',
          primary: [2, 3],
          secondary: [1, 4],
          tertiary: [5],
          preferRichVisual: false,
          preferMatrixTf: false,
        };
      }
      return {
        tierName: 'Pemula',
        primary: [1, 2],
        secondary: [3],
        tertiary: [4, 5],
        preferRichVisual: false,
        preferMatrixTf: false,
      };
    }

    // Intermediate mountains (Lv. 4–7)
    if (lv <= 7) {
      return {
        tierName: isSummitPos ? 'Menengah (Pos Puncak)' : 'Menengah',
        primary: isSummitPos ? [3, 4] : [3],
        secondary: isSummitPos ? [2, 5] : [2, 4],
        tertiary: [1, 5],
        preferRichVisual: true,
        preferMatrixTf: isSummitPos,
      };
    }

    // Summit / high-level mountains (Lv. 8–11)
    return {
      tierName: 'Tinggi / HOTS Puncak',
      primary: [4, 5],
      secondary: [3],
      tertiary: [2, 1],
      preferRichVisual: true,
      preferMatrixTf: true,
    };
  }

  function createSeededRng(seedStr) {
    let h = 2166136261 >>> 0;
    const s = String(seedStr || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    let a = (h || 0x9e3779b9) >>> 0;
    return function nextRand() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleCopy(list, rngFn = Math.random) {
    const arr = (list || []).slice();
    const rand = typeof rngFn === 'function' ? rngFn : Math.random;
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /**
   * Acak urutan baris pernyataan Tabel Benar/Salah (Fisher-Yates) sekali saat soal dimuat.
   * Jika `seed` diberikan, pengacakan bersifat deterministik stabil sepanjang sesi paket soal.
   * Setiap objek pernyataan membawa { text, isTrue, answer, explanation } secara utuh.
   */
  function shuffleMatrixStatements(q, seed = null) {
    if (!q || typeof q !== 'object') return q;
    const seedKey = seed !== null && seed !== undefined && String(seed).trim() ? String(seed).trim() : null;
    if (q._tfShuffled && (!seedKey || q._tfSeed === seedKey)) return q;
    const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
    if (!isMatrix || !Array.isArray(q.statements) || q.statements.length < 2) return q;
    const rng = seedKey ? createSeededRng(seedKey) : Math.random;
    const cloned = q.statements.map((st) => ({ ...st }));
    const origTexts = cloned.map((s) => s.text);
    let shuffled = shuffleCopy(cloned, rng);
    if (cloned.length >= 3 && shuffled.every((s, i) => s.text === origTexts[i])) {
      shuffled = shuffleCopy(cloned, rng);
      if (shuffled.every((s, i) => s.text === origTexts[i])) {
        const first = shuffled.shift();
        shuffled.push(first);
      }
    }
    const rebuiltSteps = shuffled.map((st, idx) => {
      const ans = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
      const rawExp = String(st.explanation || st.text || '').trim().replace(/^(?:Benar|Salah|Tepat)[!.:—\-\s]+/i, '');
      return `(${idx + 1}) ${ans ? 'Benar' : 'Salah'} — ${rawExp}`;
    });
    const rebuiltText = rebuiltSteps.join('\n');
    return {
      ...q,
      statements: shuffled,
      solution: rebuiltSteps,
      explanation: rebuiltText,
      exp: rebuiltText,
      _tfShuffled: true,
      ...(seedKey ? { _tfSeed: seedKey } : {}),
    };
  }

  function hasVisualMedia(q) {
    if (!q) return false;
    if (q.media) return true;
    return Array.isArray(q.stimulus_media) && q.stimulus_media.length > 0;
  }

  function visualBonusScore(q, profile) {
    let score = 0;
    if (profile.preferRichVisual && hasVisualMedia(q)) score += 3;
    if (profile.preferMatrixTf && q.questionType === 'matrix_tf') score += 4;
    if (q.sourceType === 'buku_paket' || q.sourceType === 'arsip_internet') score += 1;
    return score;
  }

  /**
   * Mengumpulkan & menormalisasi seluruh pool soal untuk kelas `grade` (10|11|12)
   * dari seluruh sumber terverifikasi proyek EkoPuncak.
   */
  function buildUnifiedGradePool(grade) {
    const g = schema ? schema.normalizeGrade(grade, 11) : (Number(grade) || 11);
    const rawItems = [];
    const EK = root && root.EK;

    if (EK && EK.data) {
      // Official Kemendikbudristek textbook questions (tables/charts/matrix_tf)
      if (Array.isArray(EK.data.hotsTextbookQuestions)) {
        EK.data.hotsTextbookQuestions
          .filter((q) => Number(q && q.grade) === g)
          .forEach((q) => rawItems.push(q));
      }
      // Internet archive questions (UTBK/OSN/BI/BPS)
      if (Array.isArray(EK.data.hotsInternetQuestions)) {
        EK.data.hotsInternetQuestions
          .filter((q) => Number(q && q.grade) === g)
          .forEach((q) => rawItems.push(q));
      }
      // Grade-curated question banks (curated-bank-kelas10/11/12.js)
      if (g === 10 && Array.isArray(EK.data.curatedBankKelas10)) {
        EK.data.curatedBankKelas10.forEach((q) => rawItems.push(q));
      }
      if (g === 11 && Array.isArray(EK.data.curatedBankKelas11)) {
        EK.data.curatedBankKelas11.forEach((q) => rawItems.push(q));
      }
      if (g === 12 && Array.isArray(EK.data.curatedBankKelas12)) {
        EK.data.curatedBankKelas12.forEach((q) => rawItems.push(q));
      }
      // Curated HOTS pool per grade
      if (EK.data.hotsBank && typeof EK.data.hotsBank.getCuratedPoolByGrade === 'function') {
        EK.data.hotsBank.getCuratedPoolByGrade(g).forEach((q) => rawItems.push({ ...q, grade: g }));
      }
      // Chapter quiz questions (good fit for Lv. 1–2 basics)
      if (Array.isArray(EK.data.chapters)) {
        EK.data.chapters
          .filter((ch) => Number(ch && ch.kelas) === g)
          .forEach((ch) => {
            (ch.quiz || []).forEach((qz, qIdx) => {
              rawItems.push({
                id: `curr-${ch.id}-q${qIdx + 1}`,
                grade: g,
                chapter: ch.title,
                chapter_code: ch.id,
                source_type: 'textbook',
                source_name: `Materi Kurikulum EkoPuncak Kelas ${g}`,
                source_detail: ch.title,
                difficulty: qIdx === 0 ? 1 : qIdx === 1 ? 2 : 3,
                bloom_level: qIdx === 0 ? 'C1' : qIdx === 1 ? 'C2' : 'C3',
                stem: qz.q || qz.stem,
                opts: qz.opts,
                correctIndex: qz.a,
                explanation: qz.exp || qz.explanation || '',
              });
            });
          });
      }
    }

    // Curated official archive seed from hybrid-question-engine.js
    if (EK && EK.hybridQuestions && Array.isArray(EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED)) {
      EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED
        .filter((q) => Number(q && q.grade) === g)
        .forEach((q) => rawItems.push(q));
    }

    const dedup = [];
    const seenId = new Set();
    for (const raw of rawItems) {
      const norm = schema && typeof schema.normalizeQuestion === 'function'
        ? schema.normalizeQuestion(raw, { grade: g })
        : raw;
      if (!norm || !norm.id || seenId.has(norm.id)) continue;
      if (Number(norm.grade) !== g) continue;
      seenId.add(norm.id);
      dedup.push(norm);
    }
    return dedup;
  }

  /**
   * Menarik tepat `count` soal unik anti-berulang untuk sebuah Pos Naik Gunung.
   */
  function drawMountainQuestions({
    mountainId = 'default',
    mountainLevel = 1,
    posIndex = 1,
    totalPos = 3,
    grade = 11,
    count = 5,
    isRetry = false,
    userId,
    externalPool = null,
    storage = null,
    autoRecord = true,
  } = {}) {
    const g = schema ? schema.normalizeGrade(grade, 11) : (Number(grade) || 11);
    const targetCount = Math.max(1, Number(count) || 5);
    const profile = getTargetDifficultyProfile(mountainLevel, posIndex, totalPos);
    const posKey = makePosKey(mountainId, posIndex);

    const history = getHistory(userId, storage);
    const prevPosAttempt = (history.attemptsByPos && history.attemptsByPos[posKey]) || {
      lastAttemptIds: [],
      lastAttemptConcepts: [],
    };

    // Always block the immediately preceding attempt (especially on retries)
    const hardBlockedIds = new Set(prevPosAttempt.lastAttemptIds || []);
    const hardBlockedConcepts = new Set(prevPosAttempt.lastAttemptConcepts || []);

    /* Blokir global lintas pos & lintas gunung */
    const seenIds = new Set(history.seenIds || []);
    const seenConcepts = new Set(history.seenConceptKeys || []);

    // Sinkronkan juga legacy seen ids dari store bila ada
    if (!externalPool && root && root.EK && root.EK.store && typeof root.EK.store.getSeenQuestionIds === 'function') {
      try {
        (root.EK.store.getSeenQuestionIds() || []).forEach((sid) => {
          if (sid) seenIds.add(String(sid));
        });
      } catch (e) {}
    }

    /* Siapkan pool ternormalisasi */
    let pool = [];
    if (Array.isArray(externalPool)) {
      const seenPoolId = new Set();
      for (const raw of externalPool) {
        const norm = schema && typeof schema.normalizeQuestion === 'function'
          ? schema.normalizeQuestion(raw, { grade: g })
          : raw;
        if (!norm || !norm.id || seenPoolId.has(norm.id)) continue;
        if (Number(norm.grade) !== g) continue;
        seenPoolId.add(norm.id);
        pool.push(norm);
      }
    } else {
      pool = buildUnifiedGradePool(g);
    }

    const picked = [];
    const batchIds = new Set();
    const batchConcepts = new Set();

    const canPick = (q, { ignoreGlobalSeen = false } = {}) => {
      if (!q || !q.id) return false;
      if (batchIds.has(q.id)) return false;
      if (q.conceptKey && batchConcepts.has(q.conceptKey)) return false;
      if (hardBlockedIds.has(q.id)) return false;
      if (q.conceptKey && hardBlockedConcepts.has(q.conceptKey)) return false;
      if (!ignoreGlobalSeen) {
        if (seenIds.has(q.id)) return false;
        if (q.conceptKey && seenConcepts.has(q.conceptKey)) return false;
      }
      return true;
    };

    const pickFromCandidates = (candidates, { ignoreGlobalSeen = false, maxToAdd = targetCount } = {}) => {
      // Acak dulu agar variasi selalu segar, lalu dorong sedikit bobot visual/matrix di gunung tinggi
      const randomized = shuffleCopy(candidates).sort(
        (a, b) => visualBonusScore(b, profile) - visualBonusScore(a, profile)
      );
      let added = 0;
      for (const q of randomized) {
        if (picked.length >= targetCount || added >= maxToAdd) break;
        if (!canPick(q, { ignoreGlobalSeen })) continue;
        batchIds.add(q.id);
        if (q.conceptKey) batchConcepts.add(q.conceptKey);
        picked.push(q);
        added += 1;
      }
      return added;
    };

    const inSet = (arr) => new Set(arr);
    const primarySet = inSet(profile.primary);
    const secondarySet = inSet(profile.secondary);
    const tertiarySet = inSet(profile.tertiary);

    /* Untuk level tinggi (Lv. 8+), pastikan minimal 1 soal matrix_tf & 1 media visual bila tersedia & unseen */
    if (profile.preferMatrixTf && picked.length < targetCount) {
      const unseenMatrixHigh = pool.filter(
        (q) => q.questionType === 'matrix_tf' && (primarySet.has(q.difficulty) || secondarySet.has(q.difficulty))
      );
      pickFromCandidates(unseenMatrixHigh, { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 3))) });
    }
    if (profile.preferRichVisual && picked.length < targetCount) {
      const unseenVisualHigh = pool.filter(
        (q) => hasVisualMedia(q) && (primarySet.has(q.difficulty) || secondarySet.has(q.difficulty))
      );
      pickFromCandidates(unseenVisualHigh, { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 2))) });
    }

    /* Tier 1: Unseen sesuai pita kesulitan utama level gunung & pos */
    if (picked.length < targetCount) {
      pickFromCandidates(pool.filter((q) => primarySet.has(q.difficulty)));
    }
    /* Tier 2: Unseen pita kesulitan tetangga */
    if (picked.length < targetCount) {
      pickFromCandidates(pool.filter((q) => secondarySet.has(q.difficulty)));
    }
    /* Tier 3: Unseen seluruh tingkat kesulitan di kelas yang sama */
    if (picked.length < targetCount) {
      pickFromCandidates(pool.filter((q) => tertiarySet.has(q.difficulty)));
    }

    // Tier 4 fallback: when the unseen pool is exhausted, trim only the oldest history
    // while keeping lastAttemptIds and lastAttemptConcepts blocked.
    let historyResetOldest = false;
    if (picked.length < targetCount && pool.length > 0) {
      historyResetOldest = true;
      const keepNewestIds = Math.max(targetCount, Math.floor(history.seenIds.length * 0.35));
      const keepNewestConcepts = Math.max(targetCount, Math.floor(history.seenConceptKeys.length * 0.35));

      const retainedIds = new Set(history.seenIds.slice(-keepNewestIds));
      const retainedConcepts = new Set(history.seenConceptKeys.slice(-keepNewestConcepts));

      // Hapus yang terlama saja dulu (pertahankan yang terbaru + hard-block lastAttempt)
      const tryAfterOldestTrim = (list) => {
        const shuffled = shuffleCopy(list);
        for (const q of shuffled) {
          if (picked.length >= targetCount) break;
          if (!canPick(q, { ignoreGlobalSeen: true })) continue;
          if (retainedIds.has(q.id) || (q.conceptKey && retainedConcepts.has(q.conceptKey))) continue;
          batchIds.add(q.id);
          if (q.conceptKey) batchConcepts.add(q.conceptKey);
          picked.push(q);
        }
      };

      tryAfterOldestTrim(pool.filter((q) => primarySet.has(q.difficulty)));
      if (picked.length < targetCount) tryAfterOldestTrim(pool.filter((q) => secondarySet.has(q.difficulty)));
      if (picked.length < targetCount) tryAfterOldestTrim(pool);

      // If a small pool still runs out, allow anything outside lastAttempt
      if (picked.length < targetCount) {
        pickFromCandidates(pool.filter((q) => primarySet.has(q.difficulty)), { ignoreGlobalSeen: true });
      }
      if (picked.length < targetCount) {
        pickFromCandidates(pool, { ignoreGlobalSeen: true });
      }

      // Perbarui riwayat yang dipangkas bagian terlamanya
      history.seenIds = history.seenIds.slice(-keepNewestIds);
      history.seenConceptKeys = history.seenConceptKeys.slice(-keepNewestConcepts);
    }

    // Parametric fallback is intentionally disabled; draw strictly from the 840-question curated pool.

    const finalBatch = shuffleCopy(picked).slice(0, targetCount).map(shuffleMatrixStatements);

    if (autoRecord && finalBatch.length) {
      // Catat ke riwayat persisten (seenIds, seenConceptKeys, dan lastAttempt untuk pos ini)
      if (historyResetOldest) saveHistory(history, storage);
      recordAttempt({
        userId,
        mountainId,
        posIndex,
        questions: finalBatch,
        storage,
      });
    }

    return finalBatch;
  }

  return Object.freeze({
    STORAGE_PREFIX,
    storageKeyForUser,
    getHistory,
    saveHistory,
    clearHistory,
    recordAttempt,
    getTargetDifficultyProfile,
    buildUnifiedGradePool,
    drawMountainQuestions,
    shuffleMatrixStatements,
  });
});
