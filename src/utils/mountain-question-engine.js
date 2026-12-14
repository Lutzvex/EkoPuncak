// Anti-repeat, topic-aware & step-aware question selector for Mountain Expedition mode (Web)
(function (root, factory) {
  const schema =
    typeof module !== 'undefined' && module.exports
      ? require('./question-schema.js')
      : (root && root.EK && root.EK.questionSchema) || null;
  const chapterConfig =
    typeof module !== 'undefined' && module.exports
      ? require('../data/mountain-chapter-config.js')
      : (root && root.EK && root.EK.mountainChapterConfig) || null;
  const api = factory(root, schema, chapterConfig);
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
})(typeof window !== 'undefined' ? window : globalThis, function (root, schema, initialChapterConfig) {
  'use strict';

  const STORAGE_PREFIX = 'ekopuncak_mountain_seen_v2_';
  const MAX_HISTORY_ENTRIES = 1800;
  const MAX_WRONG_HISTORY = 100;

  /* Memori fallback jika localStorage tidak tersedia (SSR / private sandbox) */
  const memoryFallbackStore = new Map();

  function getChapterConfig() {
    if (initialChapterConfig) return initialChapterConfig;
    return (root && root.EK && root.EK.mountainChapterConfig) || null;
  }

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

  function makePosKey(mountainId, posIndex, stepId = null) {
    const base = `${String(mountainId || 'default').trim()}::${Number(posIndex) || 0}`;
    const cleanStep = stepId !== undefined && stepId !== null ? String(stepId).trim() : '';
    return cleanStep ? `${base}::${cleanStep}` : base;
  }

  function createEmptyHistory(userId) {
    return {
      version: 2,
      userId: resolveUserId(userId),
      seenIds: [],
      seenConceptKeys: [],
      attemptsByPos: {},
      wrongQuestionIds: [],
      wrongMetaById: {},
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

  function dedupeKeepLatest(list) {
    const seen = new Set();
    const rev = [];
    const arr = Array.isArray(list) ? list : [];
    for (let i = arr.length - 1; i >= 0; i -= 1) {
      const s = String(arr[i] || '').trim();
      if (!s || seen.has(s)) continue;
      seen.add(s);
      rev.push(s);
    }
    return rev.reverse();
  }

  function pruneWrongMeta(wrongIds, rawMeta) {
    const keep = new Set(wrongIds || []);
    const out = {};
    if (rawMeta && typeof rawMeta === 'object') {
      Object.entries(rawMeta).forEach(([k, v]) => {
        if (keep.has(k) && v && typeof v === 'object') {
          out[k] = v;
        }
      });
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
      const wrongQuestionIds = dedupeKeepLatest(
        Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : []
      ).slice(-MAX_WRONG_HISTORY);
      return {
        version: 2,
        userId: uid,
        seenIds: dedupeKeepOrder(Array.isArray(parsed.seenIds) ? parsed.seenIds : []),
        seenConceptKeys: dedupeKeepOrder(Array.isArray(parsed.seenConceptKeys) ? parsed.seenConceptKeys : []),
        attemptsByPos: parsed.attemptsByPos && typeof parsed.attemptsByPos === 'object' ? { ...parsed.attemptsByPos } : {},
        wrongQuestionIds,
        wrongMetaById: pruneWrongMeta(wrongQuestionIds, parsed.wrongMetaById),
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
    const wrongQuestionIds = dedupeKeepLatest(history.wrongQuestionIds).slice(-MAX_WRONG_HISTORY);
    const payload = {
      version: 2,
      userId: uid,
      seenIds: dedupeKeepOrder(history.seenIds).slice(-MAX_HISTORY_ENTRIES),
      seenConceptKeys: dedupeKeepOrder(history.seenConceptKeys).slice(-MAX_HISTORY_ENTRIES),
      attemptsByPos: history.attemptsByPos || {},
      wrongQuestionIds,
      wrongMetaById: pruneWrongMeta(wrongQuestionIds, history.wrongMetaById),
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

  function normalizeWrongIdEntry(item) {
    if (!item) return null;
    if (typeof item === 'string' || typeof item === 'number') {
      const id = String(item).trim();
      return id ? { id, subchapterCode: '', grade: null } : null;
    }
    if (typeof item === 'object' && item.id) {
      return {
        id: String(item.id).trim(),
        subchapterCode: String(item.subchapter_code || item.subchapterCode || '').trim(),
        grade: Number(item.grade) || null,
      };
    }
    return null;
  }

  function recordWrongQuestions({ userId, questionIds = [], mountainId = null, grade = null, storage = null } = {}) {
    const history = getHistory(userId, storage);
    const entries = (Array.isArray(questionIds) ? questionIds : []).map(normalizeWrongIdEntry).filter(Boolean);
    if (!entries.length) return history;
    const now = Date.now();
    const newIds = [];
    const meta = { ...(history.wrongMetaById || {}) };
    entries.forEach((e) => {
      newIds.push(e.id);
      meta[e.id] = {
        mountainId: mountainId ? String(mountainId) : (meta[e.id] && meta[e.id].mountainId) || null,
        grade: Number(grade) || e.grade || (meta[e.id] && meta[e.id].grade) || null,
        subchapterCode: e.subchapterCode || (meta[e.id] && meta[e.id].subchapterCode) || '',
        updatedAt: now,
      };
    });
    history.wrongQuestionIds = dedupeKeepLatest([...(history.wrongQuestionIds || []), ...newIds]).slice(-MAX_WRONG_HISTORY);
    history.wrongMetaById = pruneWrongMeta(history.wrongQuestionIds, meta);
    saveHistory(history, storage);
    return history;
  }

  function clearWrongQuestions({ userId, questionIds = [], storage = null } = {}) {
    const history = getHistory(userId, storage);
    const removeSet = new Set(
      (Array.isArray(questionIds) ? questionIds : [])
        .map((x) => (typeof x === 'object' && x ? String(x.id || '').trim() : String(x || '').trim()))
        .filter(Boolean)
    );
    if (!removeSet.size) return history;
    history.wrongQuestionIds = (history.wrongQuestionIds || []).filter((id) => !removeSet.has(id));
    history.wrongMetaById = pruneWrongMeta(history.wrongQuestionIds, history.wrongMetaById);
    saveHistory(history, storage);
    return history;
  }

  function getWrongQuestionIds({ userId, mountainId = null, grade = null, storage = null } = {}) {
    const history = getHistory(userId, storage);
    const ids = Array.isArray(history.wrongQuestionIds) ? history.wrongQuestionIds.slice() : [];
    if (!mountainId && !grade) return ids;
    const meta = history.wrongMetaById || {};
    return ids.filter((id) => {
      const m = meta[id];
      if (!m) return true;
      if (grade && m.grade && Number(m.grade) !== Number(grade)) return false;
      if (mountainId && m.mountainId && String(m.mountainId) !== String(mountainId)) return false;
      return true;
    });
  }

  function recordAttempt({
    userId,
    mountainId,
    posIndex,
    stepId = null,
    questions = [],
    wrongIds = [],
    correctIds = [],
    grade = null,
    storage = null,
  } = {}) {
    const history = getHistory(userId, storage);
    const posKey = makePosKey(mountainId, posIndex, stepId);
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

    const cleanCorrect = new Set(
      (Array.isArray(correctIds) ? correctIds : [])
        .map((x) => (typeof x === 'object' && x ? String(x.id || '').trim() : String(x || '').trim()))
        .filter(Boolean)
    );
    if (cleanCorrect.size) {
      history.wrongQuestionIds = (history.wrongQuestionIds || []).filter((id) => !cleanCorrect.has(id));
    }

    const wrongEntries = (Array.isArray(wrongIds) ? wrongIds : []).map(normalizeWrongIdEntry).filter(Boolean);
    if (wrongEntries.length) {
      const now = Date.now();
      const meta = { ...(history.wrongMetaById || {}) };
      const addedWrong = [];
      wrongEntries.forEach((e) => {
        addedWrong.push(e.id);
        meta[e.id] = {
          mountainId: mountainId ? String(mountainId) : null,
          grade: Number(grade) || e.grade || null,
          subchapterCode: e.subchapterCode || '',
          updatedAt: now,
        };
      });
      history.wrongQuestionIds = dedupeKeepLatest([...(history.wrongQuestionIds || []), ...addedWrong]).slice(-MAX_WRONG_HISTORY);
      history.wrongMetaById = pruneWrongMeta(history.wrongQuestionIds, meta);
    } else {
      history.wrongMetaById = pruneWrongMeta(history.wrongQuestionIds, history.wrongMetaById);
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
          preferApplied: false,
        };
      }
      return {
        tierName: 'Pemula',
        primary: [1, 2],
        secondary: [3],
        tertiary: [4, 5],
        preferRichVisual: false,
        preferMatrixTf: false,
        preferApplied: false,
      };
    }

    // Intermediate mountains (Lv. 4–6)
    if (lv <= 6) {
      return {
        tierName: isSummitPos ? 'Menengah (Pos Puncak)' : 'Menengah',
        primary: isSummitPos ? [3, 4] : [3],
        secondary: isSummitPos ? [2, 5] : [2, 4],
        tertiary: [1, 5],
        preferRichVisual: true,
        preferMatrixTf: isSummitPos,
        preferApplied: false,
      };
    }

    // Advanced / high-level mountains (Lv. 7–9)
    if (lv <= 9) {
      return {
        tierName: isSummitPos ? 'Lanjutan (Pos Puncak)' : 'Lanjutan',
        primary: [4, 5],
        secondary: [3],
        tertiary: [2, 1],
        preferRichVisual: true,
        preferMatrixTf: true,
        preferApplied: false,
      };
    }

    // Master / Summit / Endless (Lv. 10 & Lv. ★)
    return {
      tierName: 'Master / HOTS UTBK',
      primary: [5, 4],
      secondary: [3],
      tertiary: [2, 1],
      preferRichVisual: true,
      preferMatrixTf: true,
      preferApplied: false,
    };
  }

  function adjustProfileForStep(baseProfile, mountainLevel, stepType) {
    const lv = Math.max(1, Number(mountainLevel) || 1);
    const st = String(stepType || '').trim().toLowerCase();
    if (!st || st === 'practice') {
      return baseProfile;
    }
    if (st === 'applied') {
      return {
        ...baseProfile,
        tierName: `${baseProfile.tierName} (Terapan)`,
        preferRichVisual: true,
        preferMatrixTf: true,
        preferApplied: true,
      };
    }
    if (st === 'review') {
      return {
        tierName: 'Review & Pemantapan',
        primary: lv <= 3 ? [1, 2] : [2, 3, 1],
        secondary: [3, 4],
        tertiary: [5],
        preferRichVisual: false,
        preferMatrixTf: false,
        preferApplied: false,
      };
    }
    if (st === 'boss' || st === 'jump_test') {
      return {
        tierName: st === 'jump_test' ? 'Tes Loncat Pos' : 'Uji Puncak Pos (HOTS)',
        primary: lv <= 3 ? [2, 3] : lv <= 6 ? [3, 4] : [4, 5],
        secondary: lv <= 3 ? [1, 4] : lv <= 6 ? [5, 2] : [3],
        tertiary: lv <= 3 ? [5] : [1, 2],
        preferRichVisual: true,
        preferMatrixTf: lv >= 4,
        preferApplied: true,
      };
    }
    return baseProfile;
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

  function isAppliedQuestion(q) {
    if (!q) return false;
    if (q.questionType === 'matrix_tf' || q.question_type === 'true_false_table') return true;
    if (q.questionType === 'multi_select' || q.question_type === 'multi_select') return true;
    if (hasVisualMedia(q)) return true;
    const t = String(q.type || '').toLowerCase();
    if (t === 'hitungan' || t === 'akuntansi' || t === 'kasus') return true;
    if (q.formulaHint && String(q.formulaHint).trim().length > 0) return true;
    return /\b(?:hitunglah|berapakah|rp\.?\s*\d|qd\s*=|qs\s*=|hpp|pph|ihk|pdb)\b/i.test(String(q.prompt || q.stem || ''));
  }

  function visualBonusScore(q, profile) {
    let score = 0;
    const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
    const isMulti = q.questionType === 'multi_select' || q.question_type === 'multi_select';
    if (profile.preferApplied) {
      if (isMatrix) score += 5;
      if (isMulti) score += 4;
      if (q.type === 'hitungan' || q.type === 'akuntansi') score += 4;
      if (hasVisualMedia(q)) score += 3;
      if (q.formulaHint) score += 2;
    } else {
      if (profile.preferRichVisual && hasVisualMedia(q)) score += 3;
      if (profile.preferMatrixTf && isMatrix) score += 4;
    }
    if (q.sourceType === 'buku_paket' || q.sourceType === 'arsip_internet') score += 1;
    return score;
  }

  function getSubCodeOf(q) {
    if (!q || typeof q !== 'object') return '';
    return String(q.subchapter_code || q.subchapterCode || '').trim();
  }

  /**
   * Mengumpulkan & menormalisasi seluruh pool soal untuk kelas `grade` (10|11|12)
   * dari seluruh sumber terverifikasi proyek EkoPuncak dengan kode subbab kanonik.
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
      if (!norm.subchapter_code && schema && typeof schema.resolveSubchapterCode === 'function') {
        const sc = schema.resolveSubchapterCode(raw, g);
        norm.subchapter_code = sc;
        norm.subchapterCode = sc;
      }
      seenId.add(norm.id);
      dedup.push(norm);
    }
    return dedup;
  }

  function resolveStepDefaultCount(stepType, mountainLevel) {
    const st = String(stepType || '').trim().toLowerCase();
    if (st === 'concept' || st === 'chest' || st === 'match') return 0;
    if (st === 'practice') return 4;
    if (st === 'applied') return 3;
    if (st === 'review') return 3;
    if (st === 'boss') return Number(mountainLevel) >= 7 ? 5 : 4;
    if (st === 'jump_test') return 5;
    return 5;
  }

  /**
   * Menarik soal unik anti-berulang yang topic-aware & step-aware untuk Mode Naik Gunung.
   * 100% kompatibel mundur untuk pemanggil lama tanpa `stepId`/`stepType`.
   */
  function drawMountainQuestions({
    mountainId = 'default',
    mountainLevel = 1,
    posIndex = 1,
    totalPos = 3,
    grade = 11,
    count = undefined,
    stepId = null,
    stepType = null,
    primaryTopics = null,
    fallbackTopics = null,
    excludeIds = [],
    isRetry = false,
    userId,
    externalPool = null,
    storage = null,
    autoRecord = true,
  } = {}) {
    const g = schema ? schema.normalizeGrade(grade, 11) : (Number(grade) || 11);
    const resolvedStepType = String(stepType || stepId || '').trim().toLowerCase() || null;

    /* Step non-bank soal utama (`concept`, `chest`, `match`) tidak membebani pool soal */
    if (resolvedStepType === 'concept' || resolvedStepType === 'chest' || resolvedStepType === 'match') {
      return [];
    }

    const cfgMod = getChapterConfig();
    const topicCfg = cfgMod && typeof cfgMod.getMountainTopicConfig === 'function'
      ? cfgMod.getMountainTopicConfig(mountainId, g)
      : null;

    const effLevel = Number(mountainLevel) || (topicCfg && topicCfg.level) || 1;
    const effTotalPos = Number(totalPos) || (topicCfg && topicCfg.postCount) || 3;
    const defaultCount = resolveStepDefaultCount(resolvedStepType, effLevel);
    const targetCount = Math.max(1, Number(count !== undefined && count !== null ? count : defaultCount) || 5);

    const baseProfile = getTargetDifficultyProfile(effLevel, posIndex, effTotalPos);
    const profile = adjustProfileForStep(baseProfile, effLevel, resolvedStepType);

    const effStepKey = stepId !== null && stepId !== undefined && String(stepId).trim()
      ? String(stepId).trim()
      : resolvedStepType;
    const posKey = makePosKey(mountainId, posIndex, effStepKey);

    const history = getHistory(userId, storage);
    const prevPosAttempt = (history.attemptsByPos && history.attemptsByPos[posKey]) || {
      lastAttemptIds: [],
      lastAttemptConcepts: [],
    };

    /* Blokir KERAS percobaan terakhir + soal dari step lain di dalam Pos yang sama */
    const hardBlockedIds = new Set(prevPosAttempt.lastAttemptIds || []);
    const hardBlockedConcepts = new Set(prevPosAttempt.lastAttemptConcepts || []);

    if (Array.isArray(excludeIds)) {
      excludeIds.forEach((eid) => {
        if (eid) hardBlockedIds.add(String(eid));
      });
    }

    if (effStepKey && history.attemptsByPos && typeof history.attemptsByPos === 'object') {
      const siblingPrefix = `${String(mountainId || 'default').trim()}::${Number(posIndex) || 0}::`;
      Object.entries(history.attemptsByPos).forEach(([k, val]) => {
        if (k === posKey || !k.startsWith(siblingPrefix) || !val) return;
        (val.lastAttemptIds || []).forEach((id) => {
          if (id) hardBlockedIds.add(String(id));
        });
      });
    }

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

    /* Tentukan primaryTopics & fallbackTopics dari parameter atau MOUNTAIN_TOPIC_MAP */
    const resolvedPrimary = Array.isArray(primaryTopics) && primaryTopics.length
      ? primaryTopics.map(String)
      : (topicCfg && Array.isArray(topicCfg.primaryTopics) ? topicCfg.primaryTopics : []);
    const resolvedFallback = Array.isArray(fallbackTopics) && fallbackTopics.length
      ? fallbackTopics.map(String)
      : (topicCfg && Array.isArray(topicCfg.fallbackTopics) ? topicCfg.fallbackTopics : []);

    const primaryTopicSet = new Set(resolvedPrimary);
    const fallbackTopicSet = new Set(resolvedFallback.filter((c) => !primaryTopicSet.has(c)));

    let primaryPool = primaryTopicSet.size
      ? pool.filter((q) => primaryTopicSet.has(getSubCodeOf(q)))
      : pool.slice();
    let fallbackPool = fallbackTopicSet.size
      ? pool.filter((q) => fallbackTopicSet.has(getSubCodeOf(q)))
      : [];
    let generalPool = primaryTopicSet.size
      ? pool.filter((q) => !primaryTopicSet.has(getSubCodeOf(q)) && !fallbackTopicSet.has(getSubCodeOf(q)))
      : [];

    // Jika externalPool kustom tidak punya kode subbab, gunakan seluruh pool agar tes lama tetap lulus
    if (primaryTopicSet.size && !primaryPool.length && !fallbackPool.length) {
      primaryPool = pool.slice();
      generalPool = [];
    }

    const picked = [];
    const batchIds = new Set();
    const batchConcepts = new Set();

    const canPick = (q, { ignoreGlobalSeen = false, ignoreHardBlock = false, ignoreConceptBlock = false } = {}) => {
      if (!q || !q.id) return false;
      if (batchIds.has(q.id)) return false;
      if (!ignoreConceptBlock && q.conceptKey && batchConcepts.has(q.conceptKey)) return false;
      if (!ignoreHardBlock) {
        if (hardBlockedIds.has(q.id)) return false;
        if (!ignoreConceptBlock && q.conceptKey && hardBlockedConcepts.has(q.conceptKey)) return false;
      }
      if (!ignoreGlobalSeen) {
        if (seenIds.has(q.id)) return false;
        if (!ignoreConceptBlock && q.conceptKey && seenConcepts.has(q.conceptKey)) return false;
      }
      return true;
    };

    const pickFromCandidates = (
      candidates,
      { ignoreGlobalSeen = false, ignoreHardBlock = false, ignoreConceptBlock = false, maxToAdd = targetCount } = {}
    ) => {
      const randomized = shuffleCopy(candidates).sort(
        (a, b) => visualBonusScore(b, profile) - visualBonusScore(a, profile)
      );
      let added = 0;
      for (const q of randomized) {
        if (picked.length >= targetCount || added >= maxToAdd) break;
        if (!canPick(q, { ignoreGlobalSeen, ignoreHardBlock, ignoreConceptBlock })) continue;
        batchIds.add(q.id);
        if (q.conceptKey) batchConcepts.add(q.conceptKey);
        picked.push(q);
        added += 1;
      }
      return added;
    };

    const primaryDiffSet = new Set(profile.primary);
    const secondaryDiffSet = new Set(profile.secondary);
    const tertiaryDiffSet = new Set(profile.tertiary);

    /* Khusus step `review`: tarik dulu soal yang pernah salah dijawab (prioritas gunung/topik aktif) */
    if (resolvedStepType === 'review' && Array.isArray(history.wrongQuestionIds) && history.wrongQuestionIds.length) {
      const poolById = new Map(pool.map((q) => [q.id, q]));
      const newestWrongFirst = history.wrongQuestionIds.slice().reverse();
      const wrongPrimary = [];
      const wrongFallback = [];
      const wrongGrade = [];
      newestWrongFirst.forEach((wid) => {
        const q = poolById.get(wid);
        if (!q) return;
        const sc = getSubCodeOf(q);
        if (primaryTopicSet.size && primaryTopicSet.has(sc)) wrongPrimary.push(q);
        else if (fallbackTopicSet.size && fallbackTopicSet.has(sc)) wrongFallback.push(q);
        else wrongGrade.push(q);
      });
      const takeWrongList = (list) => {
        for (const q of list) {
          if (picked.length >= targetCount) break;
          if (!canPick(q, { ignoreGlobalSeen: true, ignoreHardBlock: true })) continue;
          batchIds.add(q.id);
          if (q.conceptKey) batchConcepts.add(q.conceptKey);
          picked.push({ ...q, _isReviewWrongItem: true });
        }
      };
      takeWrongList(wrongPrimary);
      if (picked.length < targetCount) takeWrongList(wrongFallback);
      if (picked.length < targetCount) takeWrongList(wrongGrade);
    }

    /* TIER 1: grade cocok + primaryTopics cocok + difficulty utama cocok + unseen + bukan lastAttempt */
    if (picked.length < targetCount) {
      const tier1Base = primaryPool.filter((q) => primaryDiffSet.has(q.difficulty));
      if (profile.preferApplied) {
        pickFromCandidates(tier1Base.filter(isAppliedQuestion));
      } else {
        if (profile.preferMatrixTf && picked.length < targetCount) {
          pickFromCandidates(
            tier1Base.filter((q) => q.questionType === 'matrix_tf' || q.question_type === 'true_false_table'),
            { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 3))) }
          );
        }
        if (profile.preferRichVisual && picked.length < targetCount) {
          pickFromCandidates(
            tier1Base.filter(hasVisualMedia),
            { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 2))) }
          );
        }
      }
      if (picked.length < targetCount) {
        pickFromCandidates(tier1Base);
      }
    }

    /* TIER 2: grade cocok + primaryTopics cocok (longgarkan difficulty) + unseen */
    if (picked.length < targetCount) {
      const tier2Sec = primaryPool.filter((q) => secondaryDiffSet.has(q.difficulty));
      const tier2Tert = primaryPool.filter((q) => tertiaryDiffSet.has(q.difficulty));
      if (profile.preferApplied) {
        pickFromCandidates(tier2Sec.filter(isAppliedQuestion));
        if (picked.length < targetCount) pickFromCandidates(tier2Tert.filter(isAppliedQuestion));
      }
      if (picked.length < targetCount) pickFromCandidates(tier2Sec);
      if (picked.length < targetCount) pickFromCandidates(tier2Tert);
      if (picked.length < targetCount) pickFromCandidates(primaryPool);
    }

    /* TIER 3: grade cocok + fallbackTopics zona yang sama + unseen */
    if (picked.length < targetCount && fallbackPool.length) {
      const fbPrim = fallbackPool.filter((q) => primaryDiffSet.has(q.difficulty));
      const fbSec = fallbackPool.filter((q) => secondaryDiffSet.has(q.difficulty));
      const fbTert = fallbackPool.filter((q) => tertiaryDiffSet.has(q.difficulty));
      if (profile.preferApplied) {
        pickFromCandidates(fbPrim.filter(isAppliedQuestion));
        if (picked.length < targetCount) pickFromCandidates(fbSec.filter(isAppliedQuestion));
      }
      if (picked.length < targetCount) pickFromCandidates(fbPrim);
      if (picked.length < targetCount) pickFromCandidates(fbSec);
      if (picked.length < targetCount) pickFromCandidates(fbTert);
      if (picked.length < targetCount) pickFromCandidates(fallbackPool);
    }

    /* TIER 4: Reset riwayat TERBATAS pada primaryTopics gunung ini dulu sebelum fallback ke pool kelas umum */
    let historyScopedReset = false;
    if (picked.length < targetCount && primaryPool.length) {
      historyScopedReset = true;
      const primaryIdSet = new Set(primaryPool.map((q) => q.id));
      const primaryConceptSet = new Set(primaryPool.map((q) => q.conceptKey).filter(Boolean));
      history.seenIds = (history.seenIds || []).filter((id) => !primaryIdSet.has(id));
      history.seenConceptKeys = (history.seenConceptKeys || []).filter((ck) => !primaryConceptSet.has(ck));

      pickFromCandidates(primaryPool.filter((q) => primaryDiffSet.has(q.difficulty)), { ignoreGlobalSeen: true });
      if (picked.length < targetCount) {
        pickFromCandidates(primaryPool.filter((q) => secondaryDiffSet.has(q.difficulty)), { ignoreGlobalSeen: true });
      }
      if (picked.length < targetCount) {
        pickFromCandidates(primaryPool, { ignoreGlobalSeen: true });
      }
      if (picked.length < targetCount) {
        pickFromCandidates(primaryPool, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
      }
    }

    /* Tier 4b: Reset terbatas pada fallbackTopics zona yang sama */
    if (picked.length < targetCount && fallbackPool.length) {
      pickFromCandidates(fallbackPool.filter((q) => primaryDiffSet.has(q.difficulty)), { ignoreGlobalSeen: true });
      if (picked.length < targetCount) {
        pickFromCandidates(fallbackPool, { ignoreGlobalSeen: true });
      }
      if (picked.length < targetCount) {
        pickFromCandidates(fallbackPool, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
      }
    }

    /* Tier 4c: Hanya jika primaryTopics + fallbackTopics masih kurang, fallback ke pool kelas umum */
    if (picked.length < targetCount && generalPool.length) {
      pickFromCandidates(generalPool.filter((q) => primaryDiffSet.has(q.difficulty)));
      if (picked.length < targetCount) pickFromCandidates(generalPool.filter((q) => secondaryDiffSet.has(q.difficulty)));
      if (picked.length < targetCount) pickFromCandidates(generalPool);
      if (picked.length < targetCount) pickFromCandidates(generalPool, { ignoreGlobalSeen: true });
    }

    /* Tier 4d: Safety net terakhir (jika externalPool sangat kecil), tetap unik di dalam batch */
    if (picked.length < targetCount && pool.length) {
      pickFromCandidates(primaryPool, { ignoreGlobalSeen: true, ignoreHardBlock: true, ignoreConceptBlock: true });
      if (picked.length < targetCount) {
        pickFromCandidates(pool, { ignoreGlobalSeen: true, ignoreHardBlock: true, ignoreConceptBlock: true });
      }
    }

    const finalBatch = shuffleCopy(picked).slice(0, targetCount).map(shuffleMatrixStatements);

    if (autoRecord && finalBatch.length) {
      if (historyScopedReset) saveHistory(history, storage);
      recordAttempt({
        userId,
        mountainId,
        posIndex,
        stepId: effStepKey,
        questions: finalBatch,
        grade: g,
        storage,
      });
    }

    return finalBatch;
  }

  return Object.freeze({
    STORAGE_PREFIX,
    MAX_WRONG_HISTORY,
    storageKeyForUser,
    makePosKey,
    getHistory,
    saveHistory,
    clearHistory,
    recordAttempt,
    recordWrongQuestions,
    clearWrongQuestions,
    getWrongQuestionIds,
    getTargetDifficultyProfile,
    buildUnifiedGradePool,
    drawMountainQuestions,
    shuffleMatrixStatements,
  });
});
