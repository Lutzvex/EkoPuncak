// Engine Anti-Repeat Ketat Mode Naik Gunung (AsyncStorage)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCuratedQuestionsByGrade } from '../core/hots-bank-merger';
import {
  normalizeDifficultyNumber,
  deriveConceptKey,
  getMediaArray,
} from './question-text-cleaner';

export const STORAGE_PREFIX = 'ekopuncak_mountain_seen_v2_';
const MAX_HISTORY_ENTRIES = 1800;

const memoryFallbackStore = new Map();

function resolveUserId(explicitUserId) {
  if (explicitUserId !== undefined && explicitUserId !== null && String(explicitUserId).trim()) {
    return String(explicitUserId).trim().toLowerCase().replace(/[^a-z0-9_@.-]/g, '_');
  }
  return 'guest';
}

export function storageKeyForUser(userId) {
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

function getStorageBackend(customStorage) {
  if (customStorage && typeof customStorage.getItem === 'function' && typeof customStorage.setItem === 'function') {
    return customStorage;
  }
  if (AsyncStorage && typeof AsyncStorage.getItem === 'function') {
    return AsyncStorage;
  }
  return {
    getItem: async (k) => (memoryFallbackStore.has(k) ? memoryFallbackStore.get(k) : null),
    setItem: async (k, v) => { memoryFallbackStore.set(k, String(v)); },
    removeItem: async (k) => { memoryFallbackStore.delete(k); },
  };
}

export async function getHistoryAsync(userId, customStorage = null) {
  const uid = resolveUserId(userId);
  const key = storageKeyForUser(uid);
  const store = getStorageBackend(customStorage);
  try {
    const raw = await store.getItem(key);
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

export async function saveHistoryAsync(history, customStorage = null) {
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
    await store.setItem(key, JSON.stringify(payload));
  } catch (e) {}
}

export async function clearHistoryAsync(userId, customStorage = null) {
  const key = storageKeyForUser(userId);
  const store = getStorageBackend(customStorage);
  try {
    if (typeof store.removeItem === 'function') await store.removeItem(key);
    else await store.setItem(key, JSON.stringify(createEmptyHistory(userId)));
  } catch (e) {}
}

export async function recordAttemptAsync({ userId, mountainId, posIndex, questions = [], storage = null } = {}) {
  const history = await getHistoryAsync(userId, storage);
  const posKey = makePosKey(mountainId, posIndex);
  const ids = [];
  const concepts = [];

  for (const q of questions || []) {
    if (!q) continue;
    if (q.id) ids.push(String(q.id));
    const ck = q.conceptKey || deriveConceptKey(q, q.grade || 11);
    if (ck) concepts.push(String(ck));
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

  await saveHistoryAsync(history, storage);
  return history;
}

export function getTargetDifficultyProfile(mountainLevel, posIndex = 1, totalPos = 3) {
  const lv = Math.max(1, Number(mountainLevel) || 1);
  const pos = Math.max(1, Number(posIndex) || 1);
  const tot = Math.max(pos, Number(totalPos) || 3);
  const isSummitPos = pos >= tot;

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
 * Acak urutan pernyataan Tabel Benar/Salah (Fisher-Yates) sekali saat soal dimuat.
 * Jika `seed` diberikan, pengacakan bersifat deterministik stabil sepanjang sesi paket soal.
 * Setiap objek pernyataan membawa { text, isTrue, answer, explanation } secara utuh.
 */
export function shuffleMatrixStatements(q, seed = null) {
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
      shuffled.push(shuffled.shift());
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
  return getMediaArray(q).length > 0;
}

function visualBonusScore(q, profile) {
  let score = 0;
  if (profile.preferRichVisual && hasVisualMedia(q)) score += 3;
  if (profile.preferMatrixTf && (q.questionType === 'matrix_tf' || q.question_type === 'true_false_table')) score += 4;
  if (q.source_type === 'textbook' || q.source_type === 'internet_archive') score += 1;
  return score;
}

function toBattleQuestionShape(q) {
  const diffNum = normalizeDifficultyNumber(q);
  const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
  const rawMultiKeys = Array.isArray(q.correctIndices)
    ? q.correctIndices
    : Array.isArray(q.correctAnswers)
      ? q.correctAnswers
      : [];
  const isMulti =
    !isMatrix &&
    (q.questionType === 'multi_select' ||
      q.question_type === 'multi_select' ||
      q.question_type === 'pgk' ||
      rawMultiKeys.length > 0);
  const opts = Array.isArray(q.opts) ? q.opts : (Array.isArray(q.options) ? q.options : []);
  const normalizedMultiKeys = isMulti
    ? Array.from(new Set(rawMultiKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < opts.length))).sort((a, b) => a - b)
    : null;
  const ansIdx = !isMatrix && !isMulti ? Number(q.answerIndex !== undefined ? q.answerIndex : q.correctIndex) : undefined;
  const baseShape = {
    ...q,
    difficulty: diffNum,
    difficulty_level: diffNum * 2,
    questionType: isMatrix ? 'matrix_tf' : isMulti ? 'multi_select' : 'pg',
    question_type: isMatrix ? 'true_false_table' : isMulti ? 'multi_select' : (q.question_type || 'mcq'),
    q: q.prompt || q.stem || q.question_text,
    stem: q.prompt || q.stem || q.question_text,
    question_text: q.prompt || q.stem || q.question_text,
    opts,
    options: opts,
    ...(isMulti
      ? {
          correctIndices: normalizedMultiKeys,
          correctAnswers: normalizedMultiKeys.slice(),
        }
      : !isMatrix
        ? {
            a: ansIdx,
            correctIndex: ansIdx,
            correct_index: ansIdx,
            answerIndex: ansIdx,
          }
        : {}),
    exp: q.explanation || (Array.isArray(q.solution) ? q.solution.join('\n') : String(q.solution || '')),
    explanation: q.explanation || (Array.isArray(q.solution) ? q.solution.join('\n') : String(q.solution || '')),
    source_label: q.sourceLabel || q.source_name || 'Bank Soal Terkurasi EkoPuncak',
  };
  return isMatrix ? shuffleMatrixStatements(baseShape) : baseShape;
}

/**
 * Menarik tepat `count` soal unik anti-berulang untuk sebuah Pos Naik Gunung.
 */
export async function drawMountainQuestionsAsync({
  mountainId = 'default',
  mountainLevel = 1,
  posIndex = 1,
  totalPos = 3,
  grade = 11,
  count = 5,
  isRetry = false,
  userId = 'guest',
  legacySeenIds = [],
  externalPool = null,
  storage = null,
  autoRecord = true,
} = {}) {
  const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
  const targetCount = Math.max(1, Number(count) || 5);
  const profile = getTargetDifficultyProfile(mountainLevel, posIndex, totalPos);
  const posKey = makePosKey(mountainId, posIndex);

  const history = await getHistoryAsync(userId, storage);
  const prevPosAttempt = (history.attemptsByPos && history.attemptsByPos[posKey]) || {
    lastAttemptIds: [],
    lastAttemptConcepts: [],
  };

  /* Blokir KERAS percobaan terakhir (terutama saat ulang pos / oksigen habis) */
  const hardBlockedIds = new Set(prevPosAttempt.lastAttemptIds || []);
  const hardBlockedConcepts = new Set(prevPosAttempt.lastAttemptConcepts || []);

  /* Blokir global lintas pos & lintas gunung */
  const seenIds = new Set(history.seenIds || []);
  const seenConcepts = new Set(history.seenConceptKeys || []);
  if (Array.isArray(legacySeenIds)) {
    legacySeenIds.forEach((sid) => {
      if (sid) seenIds.add(String(sid));
    });
  }

  const rawPool = Array.isArray(externalPool) ? externalPool : getCuratedQuestionsByGrade(g);
  const pool = [];
  const seenPoolId = new Set();
  for (const item of rawPool) {
    if (!item || !item.id || seenPoolId.has(item.id)) continue;
    if (Number(item.grade) !== g) continue;
    seenPoolId.add(item.id);
    pool.push({
      ...item,
      difficulty: normalizeDifficultyNumber(item),
      conceptKey: item.conceptKey || deriveConceptKey(item, g),
    });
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

  const primarySet = new Set(profile.primary);
  const secondarySet = new Set(profile.secondary);
  const tertiarySet = new Set(profile.tertiary);

  if (profile.preferMatrixTf && picked.length < targetCount) {
    const unseenMatrixHigh = pool.filter(
      (q) =>
        (q.questionType === 'matrix_tf' || q.question_type === 'true_false_table') &&
        (primarySet.has(q.difficulty) || secondarySet.has(q.difficulty))
    );
    pickFromCandidates(unseenMatrixHigh, { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 3))) });
  }

  if (profile.preferRichVisual && picked.length < targetCount) {
    const unseenVisualHigh = pool.filter(
      (q) => hasVisualMedia(q) && (primarySet.has(q.difficulty) || secondarySet.has(q.difficulty))
    );
    pickFromCandidates(unseenVisualHigh, { maxToAdd: Math.min(2, Math.max(1, Math.floor(targetCount / 2))) });
  }

  if (picked.length < targetCount) {
    pickFromCandidates(pool.filter((q) => primarySet.has(q.difficulty)));
  }
  if (picked.length < targetCount) {
    pickFromCandidates(pool.filter((q) => secondarySet.has(q.difficulty)));
  }
  if (picked.length < targetCount) {
    pickFromCandidates(pool.filter((q) => tertiarySet.has(q.difficulty)));
  }

  /* Fallback aman jika pool unik 100% terpakai: reset riwayat TERLAMA sambil TETAP blokir lastAttempt */
  let historyResetOldest = false;
  if (picked.length < targetCount && pool.length > 0) {
    historyResetOldest = true;
    const keepNewestIds = Math.max(targetCount, Math.floor(history.seenIds.length * 0.35));
    const keepNewestConcepts = Math.max(targetCount, Math.floor(history.seenConceptKeys.length * 0.35));
    const retainedIds = new Set(history.seenIds.slice(-keepNewestIds));
    const retainedConcepts = new Set(history.seenConceptKeys.slice(-keepNewestConcepts));

    const tryAfterOldestTrim = (list) => {
      for (const q of shuffleCopy(list)) {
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

    if (picked.length < targetCount) {
      pickFromCandidates(pool.filter((q) => primarySet.has(q.difficulty)), { ignoreGlobalSeen: true });
    }
    if (picked.length < targetCount) {
      pickFromCandidates(pool, { ignoreGlobalSeen: true });
    }

    history.seenIds = history.seenIds.slice(-keepNewestIds);
    history.seenConceptKeys = history.seenConceptKeys.slice(-keepNewestConcepts);
  }

  const finalBatch = shuffleCopy(picked).slice(0, targetCount).map(toBattleQuestionShape);

  if (autoRecord && finalBatch.length) {
    if (historyResetOldest) await saveHistoryAsync(history, storage);
    await recordAttemptAsync({
      userId,
      mountainId,
      posIndex,
      questions: finalBatch,
      storage,
    });
  }

  return finalBatch;
}

export default {
  STORAGE_PREFIX,
  storageKeyForUser,
  getHistoryAsync,
  saveHistoryAsync,
  clearHistoryAsync,
  recordAttemptAsync,
  getTargetDifficultyProfile,
  drawMountainQuestionsAsync,
};
