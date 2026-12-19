// Unified 3-Source Curated Question Bank Merger (840 Soal)
import {
  HOTS_PACKAGES,
  SUBCHAPTER_MAP,
  getPackagesByGrade,
  getCuratedPoolByGrade,
} from '../data/hots-question-bank';
import { HOTS_TEXTBOOK_QUESTIONS } from '../data/hots-textbook-questions';
import { HOTS_INTERNET_QUESTIONS } from '../data/hots-internet-questions';
import { CURATED_BANK_KELAS10 } from '../data/curated-bank-kelas10';
import { CURATED_BANK_KELAS11 } from '../data/curated-bank-kelas11';
import { CURATED_BANK_KELAS12 } from '../data/curated-bank-kelas12';
import { CHAPTERS } from '../data/curriculum-data';
import { OFFICIAL_ARCHIVE_SEED } from '../utils/hybrid-question-engine';
import {
  stripRawLatex,
  normalizeDifficultyNumber,
  getDifficultyTier,
  deriveConceptKey,
  getMediaArray,
  getQuestionFormatFlags,
} from '../utils/question-text-cleaner';

export const PARAMETRIC_DISABLED = true;

export const SOURCE_FILTERS = Object.freeze([
  { id: 'all', label: 'Semua', short: 'Semua', icon: 'layers-outline' },
  { id: 'textbook', label: 'Buku Paket', short: 'Buku Paket', icon: 'book-outline' },
  { id: 'internet_archive', label: 'Arsip Internet', short: 'Arsip Internet', icon: 'globe-outline' },
  { id: 'ai_generated', label: 'Adaptif AI', short: 'Adaptif AI', icon: 'sparkles-outline' },
]);

export const FORMAT_FILTERS = Object.freeze([
  { id: 'all', label: 'Semua Format', icon: 'grid-outline' },
  { id: 'pg', label: 'PG', icon: 'list-outline' },
  { id: 'table', label: 'Tabel', icon: 'tablet-landscape-outline' },
  { id: 'visual', label: 'Grafik & Diagram', icon: 'stats-chart-outline' },
  { id: 'matrix_tf', label: 'Matriks B/S', icon: 'checkbox-outline' },
]);

export const DIFFICULTY_FILTERS = Object.freeze([
  { id: 'all', label: 'Semua Level' },
  { id: 'lots', label: 'LOTS (1–2★)' },
  { id: 'mots', label: 'MOTS (3★)' },
  { id: 'hots', label: 'HOTS (4–5★)' },
  { id: '1', label: '1★' },
  { id: '2', label: '2★' },
  { id: '3', label: '3★' },
  { id: '4', label: '4★' },
  { id: '5', label: '5★' },
]);

const VALID_HTTPS_RE = /^https:\/\/[^\s]+$/i;

const SEED_CHAPTER_TO_SUB = Object.freeze({
  'k10-kelangkaan': '10.01.01',
  'k10-pasar': '10.02.03',
  'k10-elastisitas': '10.02.02',
  'k10-struktur-pasar': '10.03.01',
  'k10-lembaga-keuangan': '10.04.01',
  'k10-produksi': '10.03.02',
  'k10-koperasi': '10.04.05',
  'k11-pdb': '11.01.01',
  'k11-ketenagakerjaan': '11.01.05',
  'k11-pertumbuhan': '11.01.03',
  'k11-apbn': '11.05.01',
  'k11-inflasi': '11.02.01',
  'k11-moneter': '11.03.02',
  'k11-perdagangan': '11.04.01',
  'k11-kurs': '11.04.02',
  'k12-pda': '12.01.01',
  'k12-jasa': '12.01.02',
  'k12-dagang': '12.02.02',
  'k12-penyesuaian': '12.01.05',
  'k12-hpp': '12.02.03',
});

const CURRICULUM_CH_TO_SUB = Object.freeze({
  'k10-1': '10.01.02', 'k10-2': '10.01.05', 'k10-3': '10.03.03', 'k10-4': '10.02.06',
  'k10-5': '10.02.05', 'k10-6': '10.03.04', 'k10-7': '10.04.02', 'k10-8': '10.05.01',
  'k10-9': '10.06.01', 'k10-10': '10.04.05', 'k10-11': '10.06.03', 'k10-12': '10.07.01',
  'k11-1': '11.01.01', 'k11-2': '11.01.03', 'k11-3': '11.01.05', 'k11-4': '11.02.02',
  'k11-5': '11.03.03', 'k11-6': '11.05.01', 'k11-7': '11.05.04', 'k11-8': '11.04.05',
  'k11-9': '11.04.03', 'k11-10': '11.06.01',
  'k12-1': '12.01.03', 'k12-2': '12.01.01', 'k12-3': '12.01.02', 'k12-4': '12.01.05',
  'k12-5': '12.01.07', 'k12-6': '12.02.02', 'k12-7': '12.02.03', 'k12-8': '12.02.07',
  'k12-9': '12.03.01', 'k12-10': '12.05.01',
});

function resolveValidSubCode(preferredCode, grade) {
  const code = String(preferredCode || '').trim();
  if (code && SUBCHAPTER_MAP.has(code)) return code;
  const g = Number(grade) || 10;
  return g === 11 ? '11.01.01' : g === 12 ? '12.01.01' : '10.01.01';
}

export function mediaRichnessScore(q) {
  let score = 0;
  const media = getMediaArray(q);
  for (const m of media) {
    if (!m || !m.type) continue;
    if (m.type === 'image') score = Math.max(score, 50);
    else if (['chart', 'chart_line', 'chart_bar', 'curve_supply_demand'].includes(m.type)) score = Math.max(score, 40);
    else if (m.type === 'diagram' || m.type === 'diagram_flow') score = Math.max(score, 35);
    else if (m.type === 'table') score = Math.max(score, 28);
  }
  if (q?.question_type === 'true_false_table' || q?.questionType === 'matrix_tf') score += 18;
  else if (q?.question_type === 'multi_select') score += 10;
  else if (q?.question_type === 'cause_effect') score += 6;
  return score;
}

export function extractQuestionBadges(q) {
  const badges = [];
  const seen = new Set();
  const push = (id, label) => {
    if (seen.has(id)) return;
    seen.add(id);
    badges.push({ id, label });
  };
  const media = getMediaArray(q);
  for (const m of media) {
    if (!m) continue;
    if (m.type === 'image') push('image', 'Gambar');
    else if (['chart', 'chart_line', 'chart_bar', 'curve_supply_demand'].includes(m.type)) push('chart', 'Grafik');
    else if (m.type === 'diagram' || m.type === 'diagram_flow') push('diagram', 'Diagram');
    else if (m.type === 'table') push('table', 'Tabel');
  }
  if (q?.question_type === 'true_false_table' || q?.questionType === 'matrix_tf') push('tf', 'Matriks B/S');
  else if (q?.question_type === 'multi_select') push('multi', 'Kompleks');
  else if (q?.question_type === 'cause_effect') push('ce', 'Sebab-Akibat');
  return badges;
}

function sanitizeRichItem(raw, expectedSource) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.source_type !== expectedSource) return null;
  const sourceName = String(raw.source_name || '').trim();
  const sourceDetail = String(raw.source_detail || '').trim();
  if (expectedSource === 'textbook') {
    if (sourceName.length < 5 || sourceDetail.length < 3) return null;
  } else if (expectedSource === 'internet_archive') {
    if (sourceName.length < 3 || !VALID_HTTPS_RE.test(String(raw.source_url || '').trim())) {
      return null;
    }
  }
  const rawTypeStr = String(raw.question_type || raw.questionType || '').trim().toLowerCase();
  const qType =
    rawTypeStr === 'true_false_table' || rawTypeStr === 'matrix_tf'
      ? 'true_false_table'
      : rawTypeStr === 'multi_select' || rawTypeStr === 'pgk' || rawTypeStr === 'multiple_select' || Array.isArray(raw.correctIndices) || Array.isArray(raw.correctAnswers)
        ? 'multi_select'
        : rawTypeStr === 'cause_effect'
          ? 'cause_effect'
          : 'mcq';

  let normalizedCorrectIndices = null;
  if (qType === 'true_false_table') {
    if (!Array.isArray(raw.statements) || raw.statements.length < 2) return null;
  } else if (qType === 'multi_select') {
    const rawOpts = Array.isArray(raw.opts) ? raw.opts : (Array.isArray(raw.options) ? raw.options : []);
    const rawKeys = Array.isArray(raw.correctIndices)
      ? raw.correctIndices
      : Array.isArray(raw.correctAnswers)
        ? raw.correctAnswers
        : [];
    normalizedCorrectIndices = Array.from(
      new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < rawOpts.length))
    ).sort((a, b) => a - b);
    if (rawOpts.length < 4 || !normalizedCorrectIndices.length) return null;
  } else {
    if (!Array.isArray(raw.opts) || raw.opts.length < 4 || typeof raw.correctIndex !== 'number') return null;
  }

  const diffNum = normalizeDifficultyNumber(raw);
  const diffLabel = diffNum <= 2 ? 'standar' : diffNum === 3 ? 'menengah' : 'ekstrem';
  const grade = Number(raw.grade) || 10;
  const stemClean = stripRawLatex(raw.stem || raw.prompt || raw.question_text || '');
  const expClean = stripRawLatex(raw.explanation || raw.solution || '');
  const cleanOpts = Array.isArray(raw.opts)
    ? raw.opts.map((o) => stripRawLatex(o))
    : Array.isArray(raw.options)
      ? raw.options.map((o) => stripRawLatex(o))
      : raw.opts;

  return {
    ...raw,
    grade,
    conceptKey: deriveConceptKey(raw, grade),
    stem: stemClean,
    prompt: stemClean,
    question_text: stemClean,
    question_type: qType,
    questionType: qType === 'true_false_table' ? 'matrix_tf' : qType === 'multi_select' ? 'multi_select' : 'pg',
    type: raw.type || (qType === 'cause_effect' ? 'sebab_akibat' : qType === 'multi_select' ? 'kompleks' : 'kasus'),
    cognitive: raw.bloom_level || raw.cognitive || 'C4',
    bloom_level: raw.bloom_level || raw.cognitive || 'C4',
    difficulty: diffNum,
    difficulty_label: diffLabel,
    difficultyTier: getDifficultyTier(diffNum),
    explanation: expClean,
    solution: expClean,
    opts: cleanOpts,
    options: cleanOpts,
    ...(qType === 'multi_select'
      ? {
          correctIndices: normalizedCorrectIndices,
          correctAnswers: normalizedCorrectIndices.slice(),
        }
      : {
          answerIndex: typeof raw.correctIndex === 'number' ? raw.correctIndex : raw.answerIndex,
        }),
    statements: Array.isArray(raw.statements)
      ? raw.statements.map((s) => ({
          ...s,
          text: stripRawLatex(s.text),
          isTrue: typeof s.isTrue === 'boolean' ? s.isTrue : Boolean(s.answer),
          answer: typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue),
          explanation: s.explanation ? stripRawLatex(s.explanation) : '',
        }))
      : raw.statements,
    stimulus_media: Array.isArray(raw.stimulus_media) ? raw.stimulus_media : [],
    source_type: expectedSource,
    sourceType: expectedSource === 'textbook' ? 'buku_paket' : 'arsip_internet',
    source_name: sourceName,
    sourceLabel: sourceName,
    source_detail: sourceDetail,
    source_url: expectedSource === 'internet_archive' ? String(raw.source_url).trim() : null,
  };
}

function adaptCuratedUniversalItem(raw, forcedSource = null) {
  if (!raw || typeof raw !== 'object') return null;
  const grade = Number(raw.grade) || 10;
  const sc = resolveValidSubCode(raw.subchapter_code || raw.subchapterCode, grade);
  const st = String(forcedSource || raw.sourceType || raw.source_type || 'adaptif_ai').trim().toLowerCase();
  const mappedSource =
    st === 'buku_paket' || st === 'textbook'
      ? 'textbook'
      : st === 'arsip_internet' || st === 'internet_archive' || st === 'official_archive'
        ? 'internet_archive'
        : 'ai_generated';
  const isMatrix = raw.questionType === 'matrix_tf' || raw.question_type === 'true_false_table';
  const isMulti =
    !isMatrix &&
    (raw.questionType === 'multi_select' ||
      raw.question_type === 'multi_select' ||
      raw.question_type === 'pgk' ||
      raw.question_type === 'multiple_select' ||
      (Array.isArray(raw.correctIndices) && raw.correctIndices.length > 0) ||
      (Array.isArray(raw.correctAnswers) && raw.correctAnswers.length > 0));
  const mediaList = getMediaArray(raw);
  const diffNum = normalizeDifficultyNumber(raw);
  const diffLabel = diffNum <= 2 ? 'standar' : diffNum === 3 ? 'menengah' : 'ekstrem';
  const rawSol = raw.solution !== undefined ? raw.solution : (raw.explanation ?? raw.exp ?? '');
  const solText = Array.isArray(rawSol) ? stripRawLatex(rawSol).join('\n') : stripRawLatex(rawSol);
  const stemText = stripRawLatex(raw.prompt || raw.stem || raw.question_text || raw.q || '');
  if (!stemText) return null;

  const sourceName =
    raw.sourceLabel ||
    raw.source_label ||
    raw.source_name ||
    (mappedSource === 'textbook'
      ? `Buku Ekonomi SMA Kelas ${grade} Kemendikbudristek`
      : mappedSource === 'internet_archive'
        ? 'Arsip TKA & Seleksi Mandiri PTN / OSN Ekonomi'
        : 'Adaptif AI — Studi Kasus Modern');

  const adapted = {
    ...raw,
    grade,
    conceptKey: deriveConceptKey(raw, grade),
    subchapter_code: sc,
    subchapterCode: sc,
    chapter: raw.chapter || raw.source_detail || `Kurikulum Ekonomi SMA Kelas ${grade}`,
    stem: stemText,
    prompt: stemText,
    question_text: stemText,
    question_type: isMatrix ? 'true_false_table' : isMulti ? 'multi_select' : (raw.question_type || 'mcq'),
    questionType: isMatrix ? 'matrix_tf' : isMulti ? 'multi_select' : 'pg',
    difficulty: diffNum,
    difficulty_label: diffLabel,
    difficultyTier: getDifficultyTier(diffNum),
    cognitive: raw.bloom_level || raw.cognitive || (diffNum <= 2 ? 'C2' : diffNum === 3 ? 'C3' : 'C4'),
    bloom_level: raw.bloom_level || raw.cognitive || (diffNum <= 2 ? 'C2' : diffNum === 3 ? 'C3' : 'C4'),
    explanation: solText,
    solution: Array.isArray(rawSol) ? stripRawLatex(rawSol) : solText,
    formulaHint: raw.formulaHint ? stripRawLatex(raw.formulaHint) : '',
    stimulus_media: mediaList,
    media: mediaList.length === 1 ? mediaList[0] : (mediaList.length > 1 ? mediaList : undefined),
    source_type: mappedSource,
    sourceType: mappedSource === 'textbook' ? 'buku_paket' : mappedSource === 'internet_archive' ? 'arsip_internet' : 'adaptif_ai',
    source_name: sourceName,
    sourceLabel: sourceName,
    source_detail: raw.chapter || raw.source_detail || `Kurikulum Ekonomi SMA Kelas ${grade}`,
    source_url: mappedSource === 'internet_archive' ? String(raw.source_url || 'https://snpmb.bppp.kemdikbud.go.id') : null,
  };

  if (isMatrix) {
    adapted.statements = (Array.isArray(raw.statements) ? raw.statements : []).map((s) => {
      const ans = typeof s.answer === 'boolean' ? s.answer : Boolean(s.isTrue);
      return {
        ...s,
        text: stripRawLatex(s.text),
        isTrue: ans,
        answer: ans,
        explanation: s.explanation ? stripRawLatex(s.explanation) : '',
      };
    });
    if (adapted.statements.length < 2) return null;
  } else if (isMulti) {
    const rawOpts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []);
    adapted.opts = rawOpts.map((o) => stripRawLatex(o));
    adapted.options = adapted.opts;
    const rawKeys = Array.isArray(raw.correctIndices)
      ? raw.correctIndices
      : Array.isArray(raw.correctAnswers)
        ? raw.correctAnswers
        : [];
    const keys = Array.from(
      new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < adapted.opts.length))
    ).sort((a, b) => a - b);
    adapted.correctIndices = keys;
    adapted.correctAnswers = keys.slice();
    if (adapted.opts.length < 4 || !keys.length) return null;
  } else {
    const rawOpts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []);
    adapted.opts = rawOpts.map((o) => stripRawLatex(o));
    adapted.options = adapted.opts;
    const rawAns =
      raw.answerIndex !== undefined
        ? raw.answerIndex
        : raw.correctIndex !== undefined
          ? raw.correctIndex
          : raw.correct_index !== undefined
            ? raw.correct_index
            : raw.a;
    adapted.correctIndex = Number(rawAns);
    adapted.answerIndex = adapted.correctIndex;
    adapted.correct_index = adapted.correctIndex;
    if (adapted.opts.length < 4 || Number.isNaN(adapted.correctIndex)) return null;
  }
  return adapted;
}

/* 1. Kumpulkan seluruh 840 soal statis terkurasi (280 per kelas) */
const validCuratedUniversal = [
  ...(Array.isArray(CURATED_BANK_KELAS10) ? CURATED_BANK_KELAS10 : []),
  ...(Array.isArray(CURATED_BANK_KELAS11) ? CURATED_BANK_KELAS11 : []),
  ...(Array.isArray(CURATED_BANK_KELAS12) ? CURATED_BANK_KELAS12 : []),
]
  .map((q) => adaptCuratedUniversalItem(q))
  .filter(Boolean);

const validTextbook = (Array.isArray(HOTS_TEXTBOOK_QUESTIONS) ? HOTS_TEXTBOOK_QUESTIONS : [])
  .map((q) => sanitizeRichItem(q, 'textbook'))
  .filter(Boolean);

const validInternet = (Array.isArray(HOTS_INTERNET_QUESTIONS) ? HOTS_INTERNET_QUESTIONS : [])
  .map((q) => sanitizeRichItem(q, 'internet_archive'))
  .filter(Boolean);

const validHotsCuratedAi = [];
if (typeof getCuratedPoolByGrade === 'function') {
  [10, 11, 12].forEach((g) => {
    getCuratedPoolByGrade(g).forEach((q, idx) => {
      const adapted = adaptCuratedUniversalItem(
        {
          ...q,
          id: q.id || `hb-cur-g${g}-${q.subchapterCode || 'x'}-${idx + 1}`,
          grade: g,
          subchapter_code: q.subchapterCode || q.subchapter_code,
        },
        'ai_generated'
      );
      if (adapted) validHotsCuratedAi.push(adapted);
    });
  });
}

const validArchiveSeed = [];
(Array.isArray(OFFICIAL_ARCHIVE_SEED) ? OFFICIAL_ARCHIVE_SEED : []).forEach((q) => {
  const sc = SEED_CHAPTER_TO_SUB[q.chapter_code] || resolveValidSubCode('', q.grade);
  const seedSource = /(?:kemendikbud|buku|modul)/i.test(String(q.source_label || '')) ? 'textbook' : 'internet_archive';
  const adapted = adaptCuratedUniversalItem({ ...q, subchapter_code: sc }, seedSource);
  if (adapted) validArchiveSeed.push(adapted);
});

const validCurriculumQuiz = [];
(Array.isArray(CHAPTERS) ? CHAPTERS : []).forEach((ch) => {
  const g = Number(ch.kelas) || 10;
  const sc = CURRICULUM_CH_TO_SUB[ch.id] || resolveValidSubCode('', g);
  (ch.quiz || []).forEach((qz, idx) => {
    const adapted = adaptCuratedUniversalItem(
      {
        id: `curr-${ch.id}-q${idx + 1}`,
        grade: g,
        chapter: ch.title,
        subchapter_code: sc,
        source_name: `Buku & Materi Kurikulum EkoPuncak Kelas ${g}`,
        source_detail: ch.title,
        difficulty: idx === 0 ? 1 : idx === 1 ? 2 : 3,
        bloom_level: idx === 0 ? 'C1' : idx === 1 ? 'C2' : 'C3',
        prompt: qz.q,
        options: qz.opts,
        answerIndex: qz.a,
        solution: qz.exp || '',
      },
      'textbook'
    );
    if (adapted) validCurriculumQuiz.push(adapted);
  });
});

/* Map subCode -> array soal statis unik (dedup ketat berdasarkan id) */
const RICH_BY_SUB = new Map();
const tbBySub = new Map();
const iaBySub = new Map();
const aiCurBySub = new Map();
const seenStaticIds = new Set();
const ALL_CURATED_LIST = [];

const registerStaticItem = (q) => {
  if (!q) return;
  const uid = String(q.id || `${q.subchapter_code}:${(q.stem || '').slice(0, 48)}`).trim();
  if (seenStaticIds.has(uid)) return;
  seenStaticIds.add(uid);
  const sc = resolveValidSubCode(q.subchapter_code, q.grade);
  const item = { ...q, id: uid, subchapter_code: sc, subchapterCode: sc };
  ALL_CURATED_LIST.push(item);
  const bucket = item.source_type === 'textbook' ? tbBySub : item.source_type === 'internet_archive' ? iaBySub : aiCurBySub;
  if (!bucket.has(sc)) bucket.set(sc, []);
  bucket.get(sc).push(item);
};

validCuratedUniversal.forEach(registerStaticItem);
validTextbook.forEach(registerStaticItem);
validInternet.forEach(registerStaticItem);
validHotsCuratedAi.forEach(registerStaticItem);
validArchiveSeed.forEach(registerStaticItem);
validCurriculumQuiz.forEach(registerStaticItem);

export const ALL_CURATED_QUESTIONS = Object.freeze(ALL_CURATED_LIST);
export const TEXTBOOK_COUNT = ALL_CURATED_LIST.filter((q) => q.source_type === 'textbook').length;
export const INTERNET_COUNT = ALL_CURATED_LIST.filter((q) => q.source_type === 'internet_archive').length;
export const AI_CURATED_COUNT = ALL_CURATED_LIST.filter((q) => q.source_type === 'ai_generated').length;

new Set([...tbBySub.keys(), ...iaBySub.keys(), ...aiCurBySub.keys()]).forEach((sc) => {
  const tList = (tbBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
  const iList = (iaBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
  const aList = (aiCurBySub.get(sc) || []).slice().sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
  const combined = [];
  const maxLen = Math.max(tList.length, iList.length, aList.length);
  for (let k = 0; k < maxLen; k++) {
    if (tList[k]) combined.push(tList[k]);
    if (iList[k]) combined.push(iList[k]);
    if (aList[k]) combined.push(aList[k]);
  }
  combined.sort((a, b) => mediaRichnessScore(b) - mediaRichnessScore(a));
  RICH_BY_SUB.set(sc, combined);
});

const SUB_META_EXTRA = new Map();

HOTS_PACKAGES.forEach((pkg) => {
  let pkgTotal = 0;
  let pkgTb = 0;
  let pkgIa = 0;
  let pkgAi = 0;
  const pkgBadgeMap = new Map();

  pkg.chapters.forEach((ch) => {
    let chTotal = 0;
    const chBadgeMap = new Map();
    const nonEmptySubs = [];
    ch.subchapters.forEach((sc) => {
      sc.baseQuestionCount = 0; /* MATIKAN slot kloningan parametrik — 100% statis terkurasi */
      const richList = RICH_BY_SUB.get(sc.code) || [];
      const tbCount = richList.filter((q) => q.source_type === 'textbook').length;
      const iaCount = richList.filter((q) => q.source_type === 'internet_archive').length;
      const aiCount = richList.filter((q) => q.source_type === 'ai_generated').length;
      const mergedCount = richList.length;

      sc.questionCount = mergedCount;
      sc.textbookCount = tbCount;
      sc.internetCount = iaCount;
      sc.aiCount = aiCount;

      const subBadgeMap = new Map();
      richList.forEach((q) => {
        extractQuestionBadges(q).forEach((b) => {
          subBadgeMap.set(b.id, b);
          chBadgeMap.set(b.id, b);
          pkgBadgeMap.set(b.id, b);
        });
      });
      sc.mediaBadges = Array.from(subBadgeMap.values());

      const mapped = SUBCHAPTER_MAP.get(sc.code);
      if (mapped) {
        mapped.baseQuestionCount = 0;
        mapped.questionCount = mergedCount;
        mapped.textbookCount = tbCount;
        mapped.internetCount = iaCount;
        mapped.aiCount = aiCount;
        mapped.mediaBadges = sc.mediaBadges;
      }

      SUB_META_EXTRA.set(sc.code, {
        baseCount: 0,
        richList,
        tbCount,
        iaCount,
        aiCount,
        mergedCount,
        mediaBadges: sc.mediaBadges,
      });

      if (mergedCount > 0) {
        nonEmptySubs.push(sc);
      }

      chTotal += mergedCount;
      pkgTotal += mergedCount;
      pkgTb += tbCount;
      pkgIa += iaCount;
      pkgAi += aiCount;
    });
    ch.subchapters = nonEmptySubs;
    ch.computedTotal = chTotal;
    ch.mediaBadges = Array.from(chBadgeMap.values());
  });

  pkg.chapters = pkg.chapters.filter((ch) => ch.computedTotal > 0);
  pkg.computedTotal = pkgTotal;
  pkg.totalQuestions = pkgTotal;
  pkg.sourceBreakdown = { textbook: pkgTb, internet_archive: pkgIa, ai_generated: pkgAi };
  pkg.mediaBadges = Array.from(pkgBadgeMap.values());
  if (pkg.subtitle && /\d+\+? Soal HOTS/i.test(pkg.subtitle)) {
    pkg.subtitle = pkg.subtitle.replace(/\d+\+? Soal HOTS/i, `${pkgTotal} Soal Terkurasi`);
  }
});

export const MERGED_TOTAL_ALL_QUESTIONS = HOTS_PACKAGES.reduce((s, p) => s + (Number(p.computedTotal) || 0), 0);

export function getCuratedQuestionsByGrade(grade) {
  const g = Number(grade) || 10;
  return ALL_CURATED_LIST.filter((q) => Number(q.grade) === g);
}

export function matchesQuestionFilters(q, { sourceFilter = 'all', formatFilter = 'all', difficultyFilter = 'all' } = {}) {
  if (!q) return false;
  if (sourceFilter && sourceFilter !== 'all' && q.source_type !== sourceFilter) return false;

  if (formatFilter && formatFilter !== 'all') {
    const flags = getQuestionFormatFlags(q);
    if (formatFilter === 'matrix_tf' && !flags.isMatrix) return false;
    if (formatFilter === 'table' && !flags.hasTable) return false;
    if (formatFilter === 'visual' && !flags.hasVisual) return false;
    if (formatFilter === 'pg' && !flags.isPg) return false;
  }

  if (difficultyFilter && difficultyFilter !== 'all') {
    const dNum = normalizeDifficultyNumber(q);
    const df = String(difficultyFilter).toLowerCase();
    if (df === 'lots' || df === 'standar') {
      if (dNum > 2) return false;
    } else if (df === 'mots' || df === 'menengah') {
      if (dNum !== 3) return false;
    } else if (df === 'hots' || df === 'ekstrem') {
      if (dNum < 4) return false;
    } else if (/^[1-5]$/.test(df)) {
      if (dNum !== Number(df)) return false;
    }
  }
  return true;
}

export function filterCuratedQuestions(grade, filters = {}) {
  return getCuratedQuestionsByGrade(grade).filter((q) => matchesQuestionFilters(q, filters));
}

function getRichEntryAt(subCode, questionIndex) {
  const extra = SUB_META_EXTRA.get(subCode);
  const richList = extra ? extra.richList : (RICH_BY_SUB.get(subCode) || []);
  const idx = Math.max(1, Number(questionIndex) || 1);
  if (idx <= richList.length) {
    const subMeta = SUBCHAPTER_MAP.get(subCode);
    const q = richList[idx - 1];
    return {
      ...q,
      id: q.id || `${subCode}#${idx}`,
      subchapterCode: subCode,
      subchapterTitle: q.subchapter_title || subMeta?.title || q.chapter || '',
      questionIndex: idx,
    };
  }
  return null;
}

export function getMergedInstantQuestion(subCode, questionIndex) {
  const idx = Math.max(1, Number(questionIndex) || 1);
  const rich = getRichEntryAt(subCode, idx);
  if (rich) return rich;
  // Tidak lagi memanggil generator parametrik — fallback aman ke item pertama di subbab jika indeks melampaui batas
  return getRichEntryAt(subCode, 1);
}

export async function fetchMergedQuestion(subCode, questionIndex) {
  const item = getMergedInstantQuestion(subCode, questionIndex);
  if (item) {
    return { ok: true, source: item.source_type, item };
  }
  return { ok: false, source: 'empty', item: null };
}

export async function ensureMergedBatch() {
  return { ok: true, source: 'curated_static' };
}

export function getSubchapterQuestionIndices(subCode, sourceFilter = 'all', extraFilters = {}) {
  const sf = String(sourceFilter || 'all');
  const extra = SUB_META_EXTRA.get(subCode);
  const richList = extra ? extra.richList : (RICH_BY_SUB.get(subCode) || []);
  const out = [];
  for (let i = 1; i <= richList.length; i++) {
    const q = richList[i - 1];
    if (matchesQuestionFilters(q, { sourceFilter: sf, ...extraFilters })) {
      out.push(i);
    }
  }
  return out;
}

export function getSubchapterSourceCounts(subCode) {
  const extra = SUB_META_EXTRA.get(subCode);
  if (extra) {
    return {
      all: extra.mergedCount,
      textbook: extra.tbCount,
      internet_archive: extra.iaCount,
      ai_generated: extra.aiCount,
    };
  }
  return { all: 0, textbook: 0, internet_archive: 0, ai_generated: 0 };
}

export function getFilteredSubchapterStats(subCode, attempts = {}, sourceFilter = 'all', extraFilters = {}) {
  const indices = getSubchapterQuestionIndices(subCode, sourceFilter, extraFilters);
  const subAtt = (attempts && attempts[subCode]) || {};
  let attempted = 0;
  let correct = 0;
  let flagged = 0;
  indices.forEach((idx) => {
    const e = subAtt[String(idx)];
    if (!e) return;
    if (e.flagged) flagged += 1;
    if (e.selected !== null && e.selected !== undefined && Number(e.selected) >= 0) {
      attempted += 1;
      if (e.isCorrect) correct += 1;
    }
  });
  return {
    total: indices.length,
    attempted,
    correct,
    flagged,
    indices,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
  };
}

export function getFilteredPackageStats(pkg, attempts = {}, sourceFilter = 'all', extraFilters = {}) {
  let total = 0;
  let attempted = 0;
  let correct = 0;
  let flagged = 0;
  (pkg.chapters || []).forEach((ch) => {
    (ch.subchapters || []).forEach((sc) => {
      const st = getFilteredSubchapterStats(sc.code, attempts, sourceFilter, extraFilters);
      total += st.total;
      attempted += st.attempted;
      correct += st.correct;
      flagged += st.flagged;
    });
  });
  return {
    total,
    attempted,
    correct,
    flagged,
    pct: total ? Math.round((attempted / total) * 100) : 0,
    accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
  };
}

export function getGradeSourceBreakdown(grade) {
  const list = getCuratedQuestionsByGrade(grade);
  return {
    all: list.length,
    textbook: list.filter((q) => q.source_type === 'textbook').length,
    internet_archive: list.filter((q) => q.source_type === 'internet_archive').length,
    ai_generated: list.filter((q) => q.source_type === 'ai_generated').length,
  };
}

export function buildMergedTryoutPool(
  grade,
  { count = 15, sourceFilter = 'all', formatFilter = 'all', difficultyFilter = 'all', packageCode = 'all' } = {}
) {
  const g = Number(grade) || 10;
  const pkgs = getPackagesByGrade(g).filter((p) => packageCode === 'all' || p.code === packageCode);
  const candidates = [];

  pkgs.forEach((p) => {
    p.chapters.forEach((ch) => {
      ch.subchapters.forEach((sc) => {
        const indices = getSubchapterQuestionIndices(sc.code, sourceFilter, { formatFilter, difficultyFilter });
        indices.forEach((qIdx) => {
          const q = getMergedInstantQuestion(sc.code, qIdx);
          if (!q) return;
          candidates.push({
            ...q,
            _richScore: mediaRichnessScore(q),
            packageCode: p.code,
            chapterCode: ch.code,
            chapterTitle: ch.title,
          });
        });
      });
    });
  });

  // Interleave Buku Paket, Arsip Internet, dan Adaptif AI sambil mendahulukan media kaya
  const tb = candidates.filter((q) => q.source_type === 'textbook').sort((a, b) => b._richScore - a._richScore);
  const ia = candidates.filter((q) => q.source_type === 'internet_archive').sort((a, b) => b._richScore - a._richScore);
  const ai = candidates.filter((q) => q.source_type === 'ai_generated').sort((a, b) => b._richScore - a._richScore);
  const interleaved = [];
  const maxL = Math.max(tb.length, ia.length, ai.length);
  for (let i = 0; i < maxL; i++) {
    if (tb[i]) interleaved.push(tb[i]);
    if (ia[i]) interleaved.push(ia[i]);
    if (ai[i]) interleaved.push(ai[i]);
  }

  const picked = [];
  const usedIds = new Set();
  for (const q of interleaved) {
    if (picked.length >= count) break;
    if (usedIds.has(q.id)) continue;
    usedIds.add(q.id);
    picked.push(q);
  }
  return picked;
}

export function evaluateQuestionAnswer(qItem, userAnswer) {
  if (!qItem || typeof qItem !== 'object') {
    return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
  }
  const isMultiType =
    qItem.questionType === 'multi_select' ||
    qItem.question_type === 'multi_select' ||
    qItem.question_type === 'pgk' ||
    qItem.question_type === 'multiple_select' ||
    (Array.isArray(qItem.correctIndices) && qItem.correctIndices.length > 0) ||
    (Array.isArray(qItem.correctAnswers) && qItem.correctAnswers.length > 0);
  const qType =
    qItem.questionType === 'matrix_tf' || qItem.question_type === 'true_false_table'
      ? 'true_false_table'
      : isMultiType
        ? 'multi_select'
        : (qItem.question_type || 'mcq');

  if (qType === 'true_false_table') {
    const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
    const arr = Array.isArray(userAnswer) ? userAnswer : [];
    if (!stmts.length || arr.length !== stmts.length || arr.some((v) => typeof v !== 'boolean')) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: arr };
    }
    let correctRows = 0;
    const rowResults = stmts.map((st, idx) => {
      const picked = Boolean(arr[idx]);
      const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
      const ok = picked === expected;
      if (ok) correctRows += 1;
      return {
        idx,
        text: st.text,
        picked,
        expected,
        isCorrect: ok,
        explanation: st.explanation || '',
      };
    });
    const isCorrect = correctRows === stmts.length;
    const scoreRatio = stmts.length ? correctRows / stmts.length : 0;
    return {
      isValid: true,
      isCorrect,
      scoreRatio,
      correctRows,
      totalRows: stmts.length,
      rowResults,
      selectedOption: isCorrect ? 1 : 0,
      answerPayload: arr.slice(),
      summary: isCorrect
        ? `Sempurna! Semua ${correctRows}/${stmts.length} pernyataan Benar/Salah dijawab tepat.`
        : `${correctRows} dari ${stmts.length} pernyataan tepat (${Math.round(scoreRatio * 100)}%). Periksa koreksi hijau/merah di tiap baris.`,
    };
  }

  if (qType === 'multi_select') {
    const LETTERS = ['A', 'B', 'C', 'D', 'E'];
    const rawKeys = Array.isArray(qItem.correctIndices)
      ? qItem.correctIndices
      : Array.isArray(qItem.correctAnswers)
        ? qItem.correctAnswers
        : [];
    const expectedArr = Array.from(new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
    const expectedSet = new Set(expectedArr);
    const pickedArr = Array.from(new Set((Array.isArray(userAnswer) ? userAnswer : []).map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
    const keyLabels = expectedArr.map((i) => LETTERS[i] || String.fromCharCode(65 + i));
    const keyText = keyLabels.join(', ');
    if (!pickedArr.length) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: [], expectedIndices: expectedArr, keyLabels, keyText };
    }
    let matched = 0;
    let wrongPicked = 0;
    pickedArr.forEach((idx) => {
      if (expectedSet.has(idx)) matched += 1;
      else wrongPicked += 1;
    });
    const missed = expectedSet.size - matched;
    const isCorrect = expectedSet.size > 0 && matched === expectedSet.size && wrongPicked === 0;
    const rawPartial = expectedSet.size ? Math.max(0, (matched - wrongPicked * 0.5) / expectedSet.size) : 0;
    const scoreRatio = isCorrect ? 1 : Math.round(rawPartial * 100) / 100;
    return {
      isValid: true,
      isCorrect,
      scoreRatio,
      matched,
      wrongPicked,
      missed,
      expectedCount: expectedSet.size,
      selectedIndices: pickedArr,
      expectedIndices: expectedArr,
      keyLabels,
      keyText,
      selectedOption: isCorrect ? 1 : 0,
      answerPayload: pickedArr,
      summary: isCorrect
        ? `Tepat sekali! Seluruh ${expectedSet.size} jawaban benar (${keyText}) berhasil kamu pilih.`
        : `Skor parsial ${Math.round(scoreRatio * 100)}% (${matched}/${expectedSet.size} tepat, ${wrongPicked} keliru, ${missed} terlewat). Kunci Jawaban: ${keyText}.`,
    };
  }

  if (userAnswer === null || userAnswer === undefined || Number.isNaN(Number(userAnswer))) {
    return { isValid: false, isCorrect: false, scoreRatio: 0, selectedOption: null, answerPayload: null };
  }
  const sel = Number(userAnswer);
  const expected = Number(qItem.answerIndex !== undefined ? qItem.answerIndex : qItem.correctIndex);
  const isCorrect = sel === expected;
  return {
    isValid: true,
    isCorrect,
    scoreRatio: isCorrect ? 1 : 0,
    selectedOption: sel,
    answerPayload: sel,
    summary: isCorrect ? 'Jawaban Tepat! Analisis kamu akurat.' : 'Belum tepat. Buka Solusi di bawah untuk mempelajari langkahnya.',
  };
}

export default {
  PARAMETRIC_DISABLED,
  SOURCE_FILTERS,
  FORMAT_FILTERS,
  DIFFICULTY_FILTERS,
  ALL_CURATED_QUESTIONS,
  TEXTBOOK_COUNT,
  INTERNET_COUNT,
  AI_CURATED_COUNT,
  MERGED_TOTAL_ALL_QUESTIONS,
  getCuratedQuestionsByGrade,
  matchesQuestionFilters,
  filterCuratedQuestions,
  getMergedInstantQuestion,
  fetchMergedQuestion,
  ensureMergedBatch,
  getSubchapterQuestionIndices,
  getSubchapterSourceCounts,
  getFilteredSubchapterStats,
  getFilteredPackageStats,
  getGradeSourceBreakdown,
  buildMergedTryoutPool,
  evaluateQuestionAnswer,
  extractQuestionBadges,
  mediaRichnessScore,
};
