// Anti-repeat, topic-aware, step-aware & 3-source-locked question selector for Mountain Expedition mode (Mobile)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCuratedQuestionsByGrade } from '../core/hots-bank-merger.js';
import { MOUNTAIN_TOPIC_MAP, getMountainTopicConfig } from '../data/mountain-chapter-config.js';
import { OSN_QUESTIONS } from '../data/osn-ekonomi-data.js';
import {
  normalizeDifficultyNumber,
  deriveConceptKey,
  getMediaArray,
} from './question-text-cleaner.js';

export const STORAGE_PREFIX = 'ekopuncak_mountain_seen_v2_';
export const MAX_WRONG_HISTORY = 100;
export const SOURCE_KEYS = Object.freeze(['buku_paket', 'arsip_internet', 'adaptif_ai']);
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

export function makePosKey(mountainId, posIndex, stepId = null) {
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

export async function saveHistoryAsync(history, customStorage = null) {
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

export async function recordWrongQuestionsAsync({
  userId,
  questionIds = [],
  mountainId = null,
  grade = null,
  storage = null,
} = {}) {
  const history = await getHistoryAsync(userId, storage);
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
  await saveHistoryAsync(history, storage);
  return history;
}

export async function clearWrongQuestionsAsync({ userId, questionIds = [], storage = null } = {}) {
  const history = await getHistoryAsync(userId, storage);
  const removeSet = new Set(
    (Array.isArray(questionIds) ? questionIds : [])
      .map((x) => (typeof x === 'object' && x ? String(x.id || '').trim() : String(x || '').trim()))
      .filter(Boolean)
  );
  if (!removeSet.size) return history;
  history.wrongQuestionIds = (history.wrongQuestionIds || []).filter((id) => !removeSet.has(id));
  history.wrongMetaById = pruneWrongMeta(history.wrongQuestionIds, history.wrongMetaById);
  await saveHistoryAsync(history, storage);
  return history;
}

export async function getWrongQuestionIdsAsync({ userId, mountainId = null, grade = null, storage = null } = {}) {
  const history = await getHistoryAsync(userId, storage);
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

export async function recordAttemptAsync({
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
  const history = await getHistoryAsync(userId, storage);
  const posKey = makePosKey(mountainId, posIndex, stepId);
  const ids = [];
  const concepts = [];

  for (const q of questions || []) {
    if (!q || typeof q !== 'object') continue;
    if (q.id) ids.push(String(q.id));
    const ck = q.conceptKey || deriveConceptKey(q, q.grade || grade || 11);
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

  await saveHistoryAsync(history, storage);
  return history;
}

export function getTargetDifficultyProfile(mountainLevel, posIndex = 1, totalPos = 4) {
  const lv = Math.max(1, Number(mountainLevel) || 1);
  const pos = Math.max(1, Number(posIndex) || 1);
  const tot = Math.max(pos, Number(totalPos) || 4);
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

  if (lv <= 6) {
    return {
      tierName: isSummitPos ? 'Menengah Bawah (Pos Puncak)' : 'Menengah Bawah',
      primary: isSummitPos ? [3, 2] : [2, 3],
      secondary: [1, 4],
      tertiary: [5],
      preferRichVisual: true,
      preferMatrixTf: isSummitPos,
      preferApplied: false,
    };
  }

  if (lv <= 11) {
    return {
      tierName: isSummitPos ? 'Menengah (Pos Puncak)' : 'Menengah',
      primary: isSummitPos ? [3, 4] : [3],
      secondary: isSummitPos ? [2, 5] : [2, 4],
      tertiary: [1, 5],
      preferRichVisual: true,
      preferMatrixTf: isSummitPos || lv >= 9,
      preferApplied: false,
    };
  }

  if (lv <= 16) {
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

  return {
    tierName: 'Master / HOTS TKA & OSN',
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
      primary: lv <= 6 ? [1, 2] : [2, 3, 1],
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
      primary: lv <= 6 ? [2, 3] : lv <= 11 ? [3, 4] : [4, 5],
      secondary: lv <= 6 ? [1, 4] : lv <= 11 ? [5, 2] : [3],
      tertiary: lv <= 6 ? [5] : [1, 2],
      preferRichVisual: true,
      preferMatrixTf: lv >= 6,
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
      const first = shuffled.shift();
      shuffled.push(first);
    }
  }
  const rebuiltSteps = shuffled.map((st, idx) => {
    const ans = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
    const rawExp = String(st.explanation || st.text || '').trim().replace(/^(?:Benar|Salah|Tepat)[!.:-\s]+/i, '');
    return `(${idx + 1}) ${ans ? 'Benar' : 'Salah'}: ${rawExp}`;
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

function canonicalSourceOf(q) {
  if (!q || typeof q !== 'object') return 'adaptif_ai';
  if (q.sourceType === 'buku_paket' || q.sourceType === 'arsip_internet' || q.sourceType === 'adaptif_ai') {
    return q.sourceType;
  }
  const st = String(q.source_type || '').trim().toLowerCase();
  const label = String(q.sourceLabel || q.source_label || q.source_name || '').trim();
  if (st === 'textbook' || st === 'buku_paket' || st === 'curriculum') return 'buku_paket';
  if (st === 'internet_archive' || st === 'arsip_internet') return 'arsip_internet';
  if (st === 'official_archive') {
    return /buku\s+paket|modul\s+ekonomi\s+kemendikbud/i.test(label) ? 'buku_paket' : 'arsip_internet';
  }
  if (/kemendikbud|buku\s+paket|buku\s+ekonomi/i.test(label)) return 'buku_paket';
  if (/tka|seleksi\s+mandiri|utbk|sbmptn|osn|simak|utul|snbt|un\s+ekonomi|arsip/i.test(label)) return 'arsip_internet';
  return 'adaptif_ai';
}

function isOsnQuestion(q) {
  if (!q || typeof q !== 'object') return false;
  if (q.isOsnQuestion) return true;
  const idStr = String(q.id || '').toLowerCase();
  if (idStr.startsWith('osn-')) return true;
  const lvStr = String(q.osnLevel || q.level || '').toUpperCase();
  if (/^OSN-[KPN]\b/.test(lvStr)) return true;
  const labelStr = `${q.sourceLabel || ''} ${q.source_label || ''} ${q.sourceName || ''} ${q.source_name || ''}`;
  return /\bOSN(?:-[KPN])?\b/i.test(labelStr);
}

function isTkaMandiriQuestion(q) {
  if (!q || typeof q !== 'object') return false;
  if (isOsnQuestion(q)) return false;
  const sc = String(q.subchapter_code || q.subchapterCode || '').toUpperCase();
  if (sc.startsWith('UTBK.')) return true;
  const labelStr = `${q.sourceLabel || ''} ${q.source_label || ''} ${q.source_name || ''}`;
  return /\b(?:TKA|UTBK|SNBT|SBMPTN|SIMAK|UTUL|SELEKSI\s+MANDIRI|MANDIRI\s+PTN)\b/i.test(labelStr);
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
    if (isMulti) score += 3;
  }
  return score;
}

function getSubCodeOf(q) {
  if (!q || typeof q !== 'object') return '';
  return String(q.subchapter_code || q.subchapterCode || '').trim();
}

function getMountainPosOffset(mountainId) {
  const mid = String(mountainId || '').trim();
  if (!mid || !MOUNTAIN_TOPIC_MAP) return 0;
  let offset = 0;
  for (const [k, entry] of Object.entries(MOUNTAIN_TOPIC_MAP)) {
    if (k === mid) return offset;
    offset += Math.max(1, Number(entry && entry.postCount) || 4);
  }
  return 0;
}

export function getSourceQuotaForPos(targetCount, mountainId = 'wycheproof', posIndex = 1) {
  const n = Math.max(1, Math.floor(Number(targetCount) || 5));
  const ordinal = getMountainPosOffset(mountainId) + Math.max(0, Math.floor(Number(posIndex) || 1) - 1);
  const rot = ((ordinal % 3) + 3) % 3;

  if (n === 5) {
    const presets5 = [
      { buku_paket: 2, arsip_internet: 2, adaptif_ai: 1 },
      { buku_paket: 2, arsip_internet: 1, adaptif_ai: 2 },
      { buku_paket: 1, arsip_internet: 2, adaptif_ai: 2 },
    ];
    return { ...presets5[rot] };
  }
  if (n === 6) {
    return { buku_paket: 2, arsip_internet: 2, adaptif_ai: 2 };
  }
  if (n === 7) {
    const presets7 = [
      { buku_paket: 2, arsip_internet: 2, adaptif_ai: 3 },
      { buku_paket: 2, arsip_internet: 3, adaptif_ai: 2 },
      { buku_paket: 3, arsip_internet: 2, adaptif_ai: 2 },
    ];
    return { ...presets7[rot] };
  }

  const base = Math.floor(n / 3);
  const rem = n % 3;
  const quota = { buku_paket: base, arsip_internet: base, adaptif_ai: base };
  for (let i = 0; i < rem; i += 1) {
    const key = SOURCE_KEYS[(rot + i) % 3];
    quota[key] += 1;
  }
  return quota;
}

export function getLazyOsnCandidates(grade, mountainLevel) {
  const g = Number(grade);
  const lv = Number(mountainLevel) || 1;
  if ((g !== 10 && g !== 11) || lv < 17) return [];
  const rawList = Array.isArray(OSN_QUESTIONS) ? OSN_QUESTIONS : [];
  if (!rawList.length) return [];

  const preferredLevels = lv === 17
    ? ['OSN-K']
    : lv <= 19
      ? ['OSN-P']
      : ['OSN-P', 'OSN-N'];
  const secondaryLevels = lv === 17
    ? ['OSN-P']
    : lv <= 19
      ? ['OSN-K', 'OSN-N']
      : ['OSN-K'];

  const normalized = [];
  const seen = new Set();
  for (const raw of rawList) {
    if (!raw || !raw.id || seen.has(raw.id)) continue;
    const itemGrade = Number(raw.grade);
    if (itemGrade !== 10 && itemGrade !== 11) continue;
    seen.add(raw.id);
    normalized.push({
      ...raw,
      difficulty: normalizeDifficultyNumber(raw),
      conceptKey: raw.conceptKey || deriveConceptKey(raw, itemGrade),
      sourceType: 'arsip_internet',
      source_type: 'internet_archive',
      isOsnQuestion: true,
      osnLevel: raw.level ? String(raw.level) : undefined,
    });
  }

  const scoreOsn = (q) => {
    let s = 0;
    const ql = String(q.osnLevel || q.level || '').toUpperCase();
    if (preferredLevels.includes(ql)) s += 100;
    else if (secondaryLevels.includes(ql)) s += 40;
    if (Number(q.grade) === g) s += 30;
    if (q.translationId) s += 12;
    return s;
  };

  return normalized.sort((a, b) => scoreOsn(b) - scoreOsn(a));
}

function resolveStepDefaultCount(stepType, mountainLevel) {
  const lv = Math.max(1, Number(mountainLevel) || 1);
  const st = String(stepType || '').trim().toLowerCase();
  if (st === 'concept' || st === 'chest' || st === 'match') return 0;
  if (st === 'practice') return 4;
  if (st === 'applied') return 3;
  if (st === 'review') return 3;
  if (st === 'boss') return lv >= 15 ? 7 : lv >= 7 ? 6 : 5;
  if (st === 'jump_test') return 5;
  return lv >= 15 ? 7 : lv >= 7 ? 6 : 5;
}

function toBattleQuestionShape(q) {
  const diffNum = normalizeDifficultyNumber(q);
  const canonSrc = canonicalSourceOf(q);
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
    sourceType: canonSrc,
    source_type: q.source_type || (canonSrc === 'buku_paket' ? 'textbook' : canonSrc === 'arsip_internet' ? 'internet_archive' : 'ai_generated'),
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
    source_label: q.sourceLabel || q.source_label || q.source_name || 'Bank Soal Terkurasi EkoPuncak',
  };
  return isMatrix ? shuffleMatrixStatements(baseShape) : baseShape;
}

export async function drawMountainQuestionsAsync({
  mountainId = 'default',
  mountainLevel = 1,
  posIndex = 1,
  totalPos = 4,
  grade = 11,
  count = undefined,
  stepId = null,
  stepType = null,
  primaryTopics = null,
  fallbackTopics = null,
  excludeIds = [],
  isRetry = false,
  userId = 'guest',
  legacySeenIds = [],
  externalPool = null,
  storage = null,
  autoRecord = true,
} = {}) {
  const g = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
  const resolvedStepType = String(stepType || stepId || '').trim().toLowerCase() || null;

  if (resolvedStepType === 'concept' || resolvedStepType === 'chest' || resolvedStepType === 'match') {
    return [];
  }

  const topicCfg = getMountainTopicConfig(mountainId, g);
  const effLevel = Number(mountainLevel) || (topicCfg && topicCfg.level) || 1;
  const effTotalPos = Number(totalPos) || (topicCfg && topicCfg.postCount) || 4;
  const defaultCount = resolveStepDefaultCount(resolvedStepType, effLevel);
  const targetCount = Math.max(1, Number(count !== undefined && count !== null ? count : defaultCount) || 5);

  const baseProfile = getTargetDifficultyProfile(effLevel, posIndex, effTotalPos);
  const profile = adjustProfileForStep(baseProfile, effLevel, resolvedStepType);

  const effStepKey = stepId !== null && stepId !== undefined && String(stepId).trim()
    ? String(stepId).trim()
    : resolvedStepType;
  const posKey = makePosKey(mountainId, posIndex, effStepKey);

  const history = await getHistoryAsync(userId, storage);
  const prevPosAttempt = (history.attemptsByPos && history.attemptsByPos[posKey]) || {
    lastAttemptIds: [],
    lastAttemptConcepts: [],
  };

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
    if (g === 12 && isOsnQuestion(item)) continue;
    seenPoolId.add(item.id);
    pool.push({
      ...item,
      difficulty: normalizeDifficultyNumber(item),
      conceptKey: item.conceptKey || deriveConceptKey(item, g),
      sourceType: canonicalSourceOf(item),
    });
  }

  const osnHighPeakPool = !Array.isArray(externalPool) ? getLazyOsnCandidates(g, effLevel) : [];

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

  if (primaryTopicSet.size && !primaryPool.length && !fallbackPool.length) {
    primaryPool = pool.slice();
    generalPool = [];
  }

  const picked = [];
  const batchIds = new Set();
  const batchConcepts = new Set();
  const sourceCounts = { buku_paket: 0, arsip_internet: 0, adaptif_ai: 0 };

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

  const addPicked = (q) => {
    const src = canonicalSourceOf(q);
    batchIds.add(q.id);
    if (q.conceptKey) batchConcepts.add(q.conceptKey);
    picked.push(q);
    if (sourceCounts[src] !== undefined) sourceCounts[src] += 1;
  };

  const pickFromList = (
    candidates,
    maxToAdd,
    { ignoreGlobalSeen = false, ignoreHardBlock = false, ignoreConceptBlock = false, preserveOrder = false } = {}
  ) => {
    if (maxToAdd <= 0 || picked.length >= targetCount || !candidates.length) return 0;
    const ordered = preserveOrder
      ? candidates.slice()
      : shuffleCopy(candidates).sort((a, b) => visualBonusScore(b, profile) - visualBonusScore(a, profile));
    let added = 0;
    for (const q of ordered) {
      if (picked.length >= targetCount || added >= maxToAdd) break;
      if (!canPick(q, { ignoreGlobalSeen, ignoreHardBlock, ignoreConceptBlock })) continue;
      addPicked(q);
      added += 1;
    }
    return added;
  };

  const primaryDiffSet = new Set(profile.primary);
  const secondaryDiffSet = new Set(profile.secondary);
  const tertiaryDiffSet = new Set(profile.tertiary);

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
        addPicked({ ...q, _isReviewWrongItem: true });
      }
    };
    takeWrongList(wrongPrimary);
    if (picked.length < targetCount) takeWrongList(wrongFallback);
    if (picked.length < targetCount) takeWrongList(wrongGrade);
  }

  const quota = getSourceQuotaForPos(targetCount, mountainId, posIndex);
  let historyScopedReset = false;

  const pickForSource = (srcKey, wanted) => {
    let need = Math.max(0, wanted - (sourceCounts[srcKey] || 0));
    if (need <= 0 || picked.length >= targetCount) return;

    const bySrc = (arr) => arr.filter((q) => canonicalSourceOf(q) === srcKey);
    const pSrc = bySrc(primaryPool);
    const fSrc = bySrc(fallbackPool);
    const gSrc = bySrc(generalPool);

    if (srcKey === 'arsip_internet' && effLevel >= 17) {
      if ((g === 10 || g === 11) && osnHighPeakPool.length) {
        const osnUnseen = pickFromList(osnHighPeakPool, need, { preserveOrder: true });
        need -= osnUnseen;
        if (need > 0 && osnUnseen === 0) {
          const rotStart = ((getMountainPosOffset(mountainId) + Math.max(0, Number(posIndex) - 1)) * 2) % osnHighPeakPool.length;
          const rotatedOsn = [...osnHighPeakPool.slice(rotStart), ...osnHighPeakPool.slice(0, rotStart)];
          need -= pickFromList(rotatedOsn, Math.min(need, 2), { ignoreGlobalSeen: true, preserveOrder: true });
        }
      } else if (g === 12) {
        const tkaPrimary = pSrc.filter(isTkaMandiriQuestion);
        const tkaFallback = fSrc.filter(isTkaMandiriQuestion);
        const tkaGeneral = gSrc.filter(isTkaMandiriQuestion);
        need -= pickFromList(tkaPrimary, need);
        if (need > 0) need -= pickFromList(tkaFallback, need);
        if (need > 0) need -= pickFromList(tkaGeneral, need);
        if (need > 0) need -= pickFromList(tkaPrimary, need, { ignoreGlobalSeen: true });
        if (need > 0) need -= pickFromList(tkaGeneral, need, { ignoreGlobalSeen: true });
      }
    }

    const tryPoolWithDifficulty = (srcPool, opts = {}) => {
      if (need <= 0 || !srcPool.length) return;
      const dPrim = srcPool.filter((q) => primaryDiffSet.has(q.difficulty));
      const dSec = srcPool.filter((q) => secondaryDiffSet.has(q.difficulty));
      const dTert = srcPool.filter((q) => tertiaryDiffSet.has(q.difficulty));
      if (profile.preferApplied) {
        need -= pickFromList(dPrim.filter(isAppliedQuestion), need, opts);
        if (need > 0) need -= pickFromList(dSec.filter(isAppliedQuestion), need, opts);
      } else {
        if (profile.preferMatrixTf && need > 0) {
          need -= pickFromList(
            dPrim.filter((q) => q.questionType === 'matrix_tf' || q.question_type === 'true_false_table'),
            Math.min(need, 1),
            opts
          );
        }
        if (profile.preferRichVisual && need > 0) {
          need -= pickFromList(dPrim.filter(hasVisualMedia), Math.min(need, 1), opts);
        }
      }
      if (need > 0) need -= pickFromList(dPrim, need, opts);
      if (need > 0) need -= pickFromList(dSec, need, opts);
      if (need > 0) need -= pickFromList(dTert, need, opts);
      if (need > 0) need -= pickFromList(srcPool, need, opts);
    };

    tryPoolWithDifficulty(pSrc);
    tryPoolWithDifficulty(fSrc);
    tryPoolWithDifficulty(gSrc);

    if (need > 0 && pSrc.length) {
      historyScopedReset = true;
      const pIdSet = new Set(pSrc.map((q) => q.id));
      const pConceptSet = new Set(pSrc.map((q) => q.conceptKey).filter(Boolean));
      history.seenIds = (history.seenIds || []).filter((id) => !pIdSet.has(id));
      history.seenConceptKeys = (history.seenConceptKeys || []).filter((ck) => !pConceptSet.has(ck));
      tryPoolWithDifficulty(pSrc, { ignoreGlobalSeen: true });
      if (need > 0) tryPoolWithDifficulty(pSrc, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
    }
    if (need > 0 && fSrc.length) {
      tryPoolWithDifficulty(fSrc, { ignoreGlobalSeen: true });
      if (need > 0) tryPoolWithDifficulty(fSrc, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
    }
    if (need > 0 && gSrc.length) {
      tryPoolWithDifficulty(gSrc, { ignoreGlobalSeen: true });
      if (need > 0) tryPoolWithDifficulty(gSrc, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
    }
    if (need > 0) {
      const allSameSrc = [...pSrc, ...fSrc, ...gSrc];
      need -= pickFromList(allSameSrc, need, { ignoreGlobalSeen: true, ignoreHardBlock: true, ignoreConceptBlock: true });
    }
  };

  for (const srcKey of SOURCE_KEYS) {
    pickForSource(srcKey, quota[srcKey] || 0);
  }

  if (picked.length < targetCount && pool.length) {
    pickFromList(primaryPool, targetCount - picked.length, { ignoreGlobalSeen: true });
    if (picked.length < targetCount) {
      pickFromList(pool, targetCount - picked.length, { ignoreGlobalSeen: true, ignoreConceptBlock: true });
    }
    if (picked.length < targetCount) {
      pickFromList(pool, targetCount - picked.length, { ignoreGlobalSeen: true, ignoreHardBlock: true, ignoreConceptBlock: true });
    }
  }

  const finalBatch = shuffleCopy(picked).slice(0, targetCount).map(toBattleQuestionShape);

  if (autoRecord && finalBatch.length) {
    if (historyScopedReset) await saveHistoryAsync(history, storage);
    await recordAttemptAsync({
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

export default {
  STORAGE_PREFIX,
  MAX_WRONG_HISTORY,
  SOURCE_KEYS,
  storageKeyForUser,
  makePosKey,
  getHistoryAsync,
  saveHistoryAsync,
  clearHistoryAsync,
  recordAttemptAsync,
  recordWrongQuestionsAsync,
  clearWrongQuestionsAsync,
  getWrongQuestionIdsAsync,
  getTargetDifficultyProfile,
  getSourceQuotaForPos,
  getLazyOsnCandidates,
  drawMountainQuestionsAsync,
  shuffleMatrixStatements,
};
