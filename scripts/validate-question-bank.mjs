#!/usr/bin/env node
/* ==========================================================================
   EkoPuncak — Validator Kualitas & Distribusi Bank Soal Ekonomi SMA
   File: scripts/validate-question-bank.mjs
   Jalankan: node scripts/validate-question-bank.mjs
   --------------------------------------------------------------------------
   Memuat seluruh dataset soal nyata dari `src/data/` & `src/core/`,
   menormalisasi lewat `src/utils/question-schema.js`, lalu mencetak laporan:
     1. Total soal per kelas (10, 11, 12) & total keseluruhan
     2. Persentase aktual Sumber (buku_paket / arsip_internet / adaptif_ai)
        vs target 35% / 35% / 30%
     3. Persentase aktual Format/Media (PG Teks / Tabel / Grafik-Diagram-Gambar
        / Matriks Benar-Salah) vs target 45% / 20% / 20% / 15%
     4. Persentase aktual Tingkat Kesulitan (LOTS / MOTS / HOTS)
        vs target 25% / 45% / 30%
     5. Deteksi otomatis id duplikat, conceptKey duplikat, kemiripan teks
        soal (indikasi soal kembar ganti angka), & sisa sintaks LaTeX mentah
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const questionSchema = require(path.join(ROOT, 'src/utils/question-schema.js'));

const TARGETS = {
  source: {
    buku_paket: 35,
    arsip_internet: 35,
    adaptif_ai: 30,
  },
  format: {
    pg_text: 45,
    table: 20,
    visual_chart_diagram_img: 20,
    matrix_tf: 15,
  },
  difficulty: {
    LOTS: 25,
    MOTS: 45,
    HOTS: 30,
  },
};

function loadBrowserScripts(relPaths) {
  const win = {
    EkoPuncak: { data: {}, core: {}, utils: {} },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    location: { protocol: 'https:', hostname: 'ekopuncak.vercel.app', hash: '' },
  };
  win.EK = win.EkoPuncak;
  const sandbox = {
    window: win,
    globalThis: win,
    EkoPuncak: win.EkoPuncak,
    EK: win.EkoPuncak,
    document: {},
    navigator: {},
    localStorage: win.localStorage,
    console: { log() {}, warn() {}, error() {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    Math,
    Date,
    JSON,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    Number,
    String,
    Boolean,
    Promise,
    URL,
  };

  for (const rel of relPaths) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) continue;
    const code = fs.readFileSync(abs, 'utf8');
    vm.runInNewContext(code, sandbox, { filename: rel });
  }
  return win.EkoPuncak;
}

function collectRawBankItems(EK) {
  const entries = [];
  const pushWithOrigin = (origin, raw, extra = {}) => {
    if (!raw || typeof raw !== 'object') return;
    entries.push({ origin, raw: { ...raw, ...extra } });
  };

  // 1. Soal Buku Paket Resmi Kemendikbudristek
  (EK.data.hotsTextbookQuestions || []).forEach((q) => pushWithOrigin('hots-textbook-questions.js', q));

  // 2. Soal Arsip Internet (UTBK/OSN/UN/Portal Resmi)
  (EK.data.hotsInternetQuestions || []).forEach((q) => pushWithOrigin('hots-internet-questions.js', q));

  // 2b. Soal Terkurasi Universal per Kelas (curated-bank-kelas10/11/12.js)
  (EK.data.curatedBankKelas10 || []).forEach((q) => pushWithOrigin('curated-bank-kelas10.js', q));
  (EK.data.curatedBankKelas11 || []).forEach((q) => pushWithOrigin('curated-bank-kelas11.js', q));
  (EK.data.curatedBankKelas12 || []).forEach((q) => pushWithOrigin('curated-bank-kelas12.js', q));

  // 3. Soal Curated HOTS (hots-question-bank.js)
  if (EK.data.hotsBank && typeof EK.data.hotsBank.getCuratedPoolByGrade === 'function') {
    for (const g of [10, 11, 12]) {
      EK.data.hotsBank.getCuratedPoolByGrade(g).forEach((q) => {
        pushWithOrigin('hots-question-bank.js (curated)', q, { grade: g });
      });
    }
  }

  // 4. Soal Arsip Resmi Hybrid Engine (54 soal terkurasi)
  if (EK.hybridQuestions && Array.isArray(EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED)) {
    EK.hybridQuestions.OFFICIAL_ARCHIVE_SEED.forEach((q) => {
      pushWithOrigin('hybrid-question-engine.js (seed)', q);
    });
  }

  // 5. Soal Kuis Materi Kurikulum per Bab (Kelas 10, 11, 12)
  (EK.data.chapters || []).forEach((ch) => {
    const g = Number(ch.kelas) || 10;
    (ch.quiz || []).forEach((qz, idx) => {
      pushWithOrigin(`curriculum-kelas${g}.js`, {
        id: `curr-${ch.id}-q${idx + 1}`,
        grade: g,
        chapter: ch.title,
        chapter_code: ch.id,
        source_type: 'textbook',
        source_name: `Buku & Materi Kurikulum EkoPuncak Kelas ${g}`,
        source_detail: ch.title,
        difficulty: idx === 0 ? 1 : idx === 1 ? 2 : 3,
        bloom_level: idx === 0 ? 'C1' : idx === 1 ? 'C2' : 'C3',
        stem: qz.q,
        opts: qz.opts,
        correctIndex: qz.a,
        explanation: qz.exp || '',
      });
    });
  });

  return entries;
}

function classifyFormatCategory(q) {
  if (q.questionType === 'matrix_tf') return 'matrix_tf';
  const mediaList = !q.media ? [] : (Array.isArray(q.media) ? q.media : [q.media]);
  const types = new Set(mediaList.map((m) => m && m.type).filter(Boolean));
  if (
    types.has('chart_line') ||
    types.has('chart_bar') ||
    types.has('curve_supply_demand') ||
    types.has('diagram_flow') ||
    types.has('image')
  ) {
    return 'visual_chart_diagram_img';
  }
  if (types.has('table')) return 'table';
  return 'pg_text';
}

function buildTokenSet(fingerprint) {
  return new Set(
    String(fingerprint || '')
      .replace(/<num>/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3)
  );
}

function jaccardSimilarity(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter += 1;
  }
  const union = setA.size + setB.size - inter;
  return union ? inter / union : 0;
}

function pct(count, total) {
  if (!total) return '0.0';
  return ((count / total) * 100).toFixed(1);
}

function formatDelta(actualPct, targetPct) {
  const diff = Number(actualPct) - Number(targetPct);
  const sign = diff >= 0 ? '+' : '';
  return `${sign}${diff.toFixed(1)}%`;
}

function main() {
  const EK = loadBrowserScripts([
    'src/core/utils.js',
    'src/data/curriculum-kelas10.js',
    'src/data/curriculum-kelas11.js',
    'src/data/curriculum-kelas12.js',
    'src/data/curriculum-data.js',
    'src/core/hybrid-question-engine.js',
    'src/data/hots-parametric-engine.js',
    'src/data/hots-question-bank.js',
    'src/data/hots-textbook-questions.js',
    'src/data/hots-internet-questions.js',
    'src/data/curated-bank-kelas10.js',
    'src/data/curated-bank-kelas11.js',
    'src/data/curated-bank-kelas12.js',
    'src/core/hots-bank-merger.js',
  ]);

  const rawEntries = collectRawBankItems(EK);
  const normalized = [];
  const rawLatexViolations = [];

  for (const entry of rawEntries) {
    const rawPrompt = String(entry.raw.prompt || entry.raw.stem || entry.raw.question_text || entry.raw.q || '');
    const rawSol = String(entry.raw.solution || entry.raw.explanation || entry.raw.exp || '');
    if (/\\(?:\[|\]|\(|\)|text\{|frac\{|begin\{)/.test(`${rawPrompt} ${rawSol}`)) {
      rawLatexViolations.push({ id: entry.raw.id || '(no-id)', origin: entry.origin });
    }
    const q = questionSchema.normalizeQuestion(entry.raw);
    if (q) {
      normalized.push({ ...q, _origin: entry.origin });
    }
  }

  const total = normalized.length;
  const byGrade = { 10: 0, 11: 0, 12: 0 };
  const bySource = { buku_paket: 0, arsip_internet: 0, adaptif_ai: 0 };
  const byFormat = { pg_text: 0, table: 0, visual_chart_diagram_img: 0, matrix_tf: 0 };
  const byDiff = { LOTS: 0, MOTS: 0, HOTS: 0 };

  const idMap = new Map();
  const conceptMap = new Map();

  for (const q of normalized) {
    byGrade[q.grade] = (byGrade[q.grade] || 0) + 1;
    bySource[q.sourceType] = (bySource[q.sourceType] || 0) + 1;
    byFormat[classifyFormatCategory(q)] += 1;
    byDiff[q.difficultyTier] = (byDiff[q.difficultyTier] || 0) + 1;

    if (!idMap.has(q.id)) idMap.set(q.id, []);
    idMap.get(q.id).push(q._origin);

    if (!conceptMap.has(q.conceptKey)) conceptMap.set(q.conceptKey, []);
    conceptMap.get(q.conceptKey).push({ id: q.id, grade: q.grade, origin: q._origin });
  }

  const duplicateIds = Array.from(idMap.entries()).filter(([, list]) => list.length > 1);
  const duplicateConcepts = Array.from(conceptMap.entries()).filter(([, list]) => list.length > 1);

  /* Deteksi kemiripan teks soal bebas-angka (indikasi soal kembar ganti nominal) per kelas */
  const nearClones = [];
  for (const g of [10, 11, 12]) {
    const group = normalized
      .filter((q) => q.grade === g)
      .map((q) => ({
        id: q.id,
        origin: q._origin,
        fp: questionSchema.normalizeStemFingerprint(q.prompt),
        tokens: buildTokenSet(questionSchema.normalizeStemFingerprint(q.prompt)),
      }));
    for (let i = 0; i < group.length; i += 1) {
      for (let j = i + 1; j < group.length; j += 1) {
        if (group[i].id === group[j].id) continue;
        const sim = jaccardSimilarity(group[i].tokens, group[j].tokens);
        if (sim >= 0.78) {
          nearClones.push({
            grade: g,
            idA: group[i].id,
            idB: group[j].id,
            similarity: Number((sim * 100).toFixed(1)),
          });
        }
      }
    }
  }

  const catalogSlots = EK.data.hotsBank ? Number(EK.data.hotsBank.TOTAL_ALL_QUESTIONS) || 0 : 0;

  console.log('========================================================================');
  console.log(' EkoPuncak — Laporan Validator Kualitas Bank Soal Ekonomi SMA');
  console.log('========================================================================');
  console.log('');
  console.log('1. TOTAL SOAL STATIS / TERKURASI PER KELAS (Data Nyata di Repo)');
  console.log(`   - Kelas 10 (Fase E)  : ${String(byGrade[10]).padStart(4)} soal`);
  console.log(`   - Kelas 11 (Fase F1) : ${String(byGrade[11]).padStart(4)} soal`);
  console.log(`   - Kelas 12 (Fase F2) : ${String(byGrade[12]).padStart(4)} soal`);
  console.log(`   - TOTAL KESELURUHAN  : ${String(total).padStart(4)} soal terkurasi (katalog Bank Soal aktif: ${catalogSlots} soal statis, 0 kloningan parametrik)`);
  console.log('');

  console.log('2. DISTRIBUSI SUMBER SOAL (Aktual vs Target 35% / 35% / 30%)');
  for (const [key, label] of [
    ['buku_paket', 'Buku Paket      (buku_paket)    '],
    ['arsip_internet', 'Arsip Internet  (arsip_internet)'],
    ['adaptif_ai', 'Adaptif AI      (adaptif_ai)    '],
  ]) {
    const p = pct(bySource[key], total);
    const t = TARGETS.source[key];
    console.log(`   - ${label}: ${String(bySource[key]).padStart(4)} soal | ${p.padStart(5)}% (Target ${t}% | Delta ${formatDelta(p, t)})`);
  }
  console.log('');

  console.log('3. DISTRIBUSI FORMAT & MEDIA (Aktual vs Target 45% / 20% / 20% / 15%)');
  for (const [key, label] of [
    ['pg_text', 'PG Teks Murni                   '],
    ['table', 'Soal Bermedia Tabel             '],
    ['visual_chart_diagram_img', 'Grafik / Diagram / Gambar       '],
    ['matrix_tf', 'Matriks Benar / Salah           '],
  ]) {
    const p = pct(byFormat[key], total);
    const t = TARGETS.format[key];
    console.log(`   - ${label}: ${String(byFormat[key]).padStart(4)} soal | ${p.padStart(5)}% (Target ${t}% | Delta ${formatDelta(p, t)})`);
  }
  console.log('');

  console.log('4. DISTRIBUSI TINGKAT KESULITAN (Aktual vs Target 25% / 45% / 30%)');
  for (const [key, label] of [
    ['LOTS', 'LOTS (Bintang 1–2 / Dasar)      '],
    ['MOTS', 'MOTS (Bintang 3   / Menengah)   '],
    ['HOTS', 'HOTS (Bintang 4–5 / Tinggi)     '],
  ]) {
    const p = pct(byDiff[key], total);
    const t = TARGETS.difficulty[key];
    console.log(`   - ${label}: ${String(byDiff[key]).padStart(4)} soal | ${p.padStart(5)}% (Target ${t}% | Delta ${formatDelta(p, t)})`);
  }
  console.log('');

  console.log('5. AUDIT INTEGRITAS, DUPLIKASI & KEMIRIPAN TEKS');
  console.log(`   - Duplikat ID soal           : ${duplicateIds.length}`);
  if (duplicateIds.length) {
    duplicateIds.slice(0, 8).forEach(([id, origins]) => {
      console.log(`     * ID "${id}" muncul ${origins.length}x (${origins.join(', ')})`);
    });
  }
  console.log(`   - Duplikat conceptKey        : ${duplicateConcepts.length}`);
  if (duplicateConcepts.length) {
    duplicateConcepts.slice(0, 8).forEach(([ck, list]) => {
      console.log(`     * conceptKey "${ck}" -> [${list.map((x) => x.id).join(', ')}]`);
    });
  }
  console.log(`   - Indikasi kemiripan >= 78%  : ${nearClones.length} pasangan`);
  if (nearClones.length) {
    nearClones.slice(0, 8).forEach((pair) => {
      console.log(`     * Kls ${pair.grade}: "${pair.idA}" <-> "${pair.idB}" (kemiripan ${pair.similarity}%)`);
    });
  }
  console.log(`   - Sisa LaTeX mentah di sumber: ${rawLatexViolations.length}`);
  console.log('========================================================================');
}

main();
