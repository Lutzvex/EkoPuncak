// Question Text Cleaner & Universal Normalizer

const STOP_WORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'pada', 'untuk', 'dengan', 'dalam', 'adalah',
  'oleh', 'atau', 'jika', 'apabila', 'maka', 'akan', 'tersebut', 'suatu', 'sebuah',
  'seorang', 'berikut', 'ini', 'itu', 'atas', 'sebesar', 'sebagai', 'secara', 'dapat',
  'perhatikan', 'amati', 'diketahui', 'tentukan', 'berdasarkan', 'berapakah', 'manakah',
  'paling', 'tepat', 'benar', 'salah', 'pernyataan', 'nilai', 'jumlah', 'total', 'tahun',
  'bulan', 'hari', 'unit', 'orang', 'kota', 'negara', 'perusahaan', 'toko', 'usaha',
  'juta', 'ribu', 'triliun', 'miliar', 'rupiah', 'persen', 'data', 'tabel', 'grafik',
  'diagram', 'kurva', 'diatas', 'bawah', 'soal',
]);

function hashString(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Memisahkan tag kode soal mentah di awal paragraf seperti `[HOTS-POS-23]`
 * tanpa mengubah data/ID soal asli.
 * @param {string} rawText
 * @returns {{ codeTag: string | null, cleanText: string }}
 */
export function extractQuestionCodeTag(rawText) {
  const text = String(rawText ?? '');
  const match = text.match(/^\s*\[([A-Z0-9_-]{3,})\]\s*/);
  if (!match) {
    return { codeTag: null, cleanText: text.trim() };
  }
  return {
    codeTag: match[1].trim(),
    cleanText: text.slice(match[0].length).trim(),
  };
}

/**
 * Membersihkan sintaks LaTeX mentah & tag <br> dari teks AI/soal/pembahasan
 * sambil menjaga simbol mata uang seperti US$50 atau $1.200 tetap utuh.
 */
export function stripRawLatex(rawText) {
  if (Array.isArray(rawText)) {
    return rawText.map((step) => stripRawLatex(step)).filter(Boolean);
  }
  let out = String(rawText ?? '')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/\u2011/g, '-')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/<br\s*\/?>/gi, '\n');

  // Hapus blok $$...$$ menjadi baris biasa
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner) => `\n${inner.trim()}\n`);

  // Hapus inline math $...$ hanya jika isinya mengandung operator/perintah math (bukan US$50 / $100)
  out = out.replace(/(?<![A-Za-z0-9])\$([^$\n]+?)\$(?!\d)/g, (full, inner) => {
    const trimmed = inner.trim();
    if (!trimmed) return full;
    // Jangan sentuh jika terlihat seperti dua harga dalam satu paragraf: "$50 dan Rp... $100"
    if (/^\d[\d.,]*\b/.test(trimmed) && /\s/.test(trimmed) && !/[\\=^_{}]/.test(trimmed)) {
      return full;
    }
    if (/[\\=^_{}+\-*/<>]|\\frac|\\times|\\div|\\Delta|[A-Za-z]_[A-Za-z0-9]/.test(trimmed) || /^[A-Za-z][A-Za-z0-9_]*$/.test(trimmed)) {
      return trimmed;
    }
    return full;
  });

  if (out.includes('\\') || out.includes('&=')) {
    out = out
      .replace(/\\begin\{(?:aligned|align\*?|equation\*?|gather\*?|cases|array)\}/gi, '\n')
      .replace(/\\end\{(?:aligned|align\*?|equation\*?|gather\*?|cases|array)\}/gi, '\n')
      .replace(/\\\[/g, '\n')
      .replace(/\\\]/g, '\n')
      .replace(/\\\(/g, '')
      .replace(/\\\)/g, '')
      .replace(/\\left\b/g, '')
      .replace(/\\right\b/g, '');

    for (let i = 0; i < 4; i += 1) {
      out = out
        .replace(/\\(?:text|textbf|textit|mathrm|mathbf|operatorname|boldsymbol|mathit)\{([^{}]*)\}/g, '$1')
        .replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g, '($1) ÷ ($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }

    out = out
      .replace(/&=/g, ' = ')
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '×')
      .replace(/\\div\b/g, '÷')
      .replace(/\\pm\b/g, '±')
      .replace(/\\(?:leq|le)\b/g, '≤')
      .replace(/\\(?:geq|ge)\b/g, '≥')
      .replace(/\\(?:neq|ne)\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\(?:rightarrow|to|longrightarrow)\b/g, '→')
      .replace(/\\(?:Rightarrow|Longrightarrow)\b/g, '⇒')
      .replace(/\\(?:leftarrow|gets)\b/g, '←')
      .replace(/\\(?:leftrightarrow|iff)\b/g, '↔')
      .replace(/\\checkmark\b/g, '✓')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\%/g, '%')
      .replace(/\\\$/g, '$')
      .replace(/\\(?:q?quad|,|;|:|!)/g, ' ')
      .replace(/\\\\(?=\s*(?:\n|$))/g, '\n');
  }

  // Rapikan subskrip/superskrip matematika menjadi Unicode rapi (Q_2 - Q_1 -> Q₂ - Q₁, P_1 -> P₁, x^2 -> x²)
  const SUB_MAP = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  const SUP_MAP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  out = out
    .replace(/\b([A-Za-z])_\{(\d+)\}/g, (_, b, d) => b + d.replace(/\d/g, (c) => SUB_MAP[c] || c))
    .replace(/\b([A-Za-z])_(\d)\b/g, (_, b, d) => b + (SUB_MAP[d] || d))
    .replace(/\b([A-Za-z])_\{([A-Za-z0-9]+)\}/g, '$1$2')
    .replace(/\b([A-Za-z])_([A-Za-z])\b/g, '$1$2')
    .replace(/\^\{(\d+)\}/g, (_, d) => d.replace(/\d/g, (c) => SUP_MAP[c] || c))
    .replace(/\^(\d)\b/g, (_, d) => SUP_MAP[d] || d);

  // Jaga baris baru (untuk markdown tabel/list), hanya kompres spasi horizontal berlebih
  return out
    .split('\n')
    .map((line) => line.replace(/[ \t]{2,}/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeDifficultyNumber(raw) {
  if (!raw || typeof raw !== 'object') {
    const n = Number(raw);
    if (Number.isFinite(n) && n >= 1 && n <= 5) return Math.round(n);
    return 3;
  }
  if (typeof raw.difficulty === 'number' && Number.isFinite(raw.difficulty)) {
    const n = Math.round(raw.difficulty);
    if (n >= 1 && n <= 5) return n;
    if (n > 5) return Math.min(5, Math.max(1, Math.ceil(n / 2)));
  }
  if (typeof raw.difficulty_level === 'number' && Number.isFinite(raw.difficulty_level)) {
    const dl = Math.round(raw.difficulty_level);
    if (dl <= 2) return 1;
    if (dl <= 4) return 2;
    if (dl <= 6) return 3;
    if (dl <= 8) return 4;
    return 5;
  }
  const str = String(raw.difficulty || raw.diff || '').trim().toLowerCase();
  if (str) {
    if (/^(?:1|pemula|dasar|mudah|lots)$/.test(str)) return 1;
    if (/^(?:2|standar|c2)$/.test(str)) return 2;
    if (/^(?:3|sedang|menengah|mots|c3)$/.test(str)) return 3;
    if (/^(?:4|sulit|menantang|hots|c4)$/.test(str)) return 4;
    if (/^(?:5|ekstrem|olimpiade|master|utbk|c5|c6)$/.test(str)) return 5;
  }
  const bloom = String(raw.bloom_level || raw.cognitive || '').trim().toUpperCase();
  if (bloom === 'C1') return 1;
  if (bloom === 'C2') return 2;
  if (bloom === 'C3') return 3;
  if (bloom === 'C4') return 4;
  if (bloom === 'C5' || bloom === 'C6') return 5;
  return 3;
}

export function getDifficultyTier(difficulty) {
  const d = typeof difficulty === 'number' ? difficulty : normalizeDifficultyNumber(difficulty);
  if (d <= 2) return 'LOTS';
  if (d === 3) return 'MOTS';
  return 'HOTS';
}

export function normalizeStemFingerprint(text) {
  return stripRawLatex(text || '')
    .toLowerCase()
    .replace(/rp\.?\s*[\d.,]+(?:\s*(?:juta|ribu|miliar|triliun|rb|jt))?/gi, ' <num> ')
    .replace(/\b\d+(?:[.,]\d+)?(?=[a-z%]*\b)/gi, '<num>')
    .replace(/[^a-z0-9<>\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function deriveConceptKey(raw, grade = 11) {
  const explicit = String(raw?.conceptKey || raw?.concept_key || '').trim();
  if (explicit) {
    return explicit.toLowerCase().replace(/[^a-z0-9:_-]+/g, '-').replace(/-+/g, '-');
  }
  const stem = String(raw?.prompt || raw?.stem || raw?.question_text || raw?.q || '');
  const fp = normalizeStemFingerprint(stem);
  const tokens = fp.replace(/<num>/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const unique = [];
  const seen = new Set();
  for (const tok of tokens) {
    if (seen.has(tok)) continue;
    seen.add(tok);
    unique.push(tok);
    if (unique.length >= 4) break;
  }
  const tag = unique.length >= 2 ? unique.join('-') : hashString(fp).slice(0, 6);
  const sig = hashString(fp).slice(0, 6);
  const ch = String(raw?.subchapter_code || raw?.chapter_code || '0').replace(/[^a-z0-9]/gi, '');
  return `g${grade}:${ch}:${tag}-${sig}`;
}

export function getMediaArray(q) {
  if (!q || typeof q !== 'object') return [];
  if (Array.isArray(q.stimulus_media) && q.stimulus_media.length) return q.stimulus_media;
  if (Array.isArray(q.media) && q.media.length) return q.media;
  if (q.media && typeof q.media === 'object') return [q.media];
  return [];
}

// Mengelompokkan format soal untuk filter Bank Soal Mobile:
export function getQuestionFormatFlags(q) {
  const isMatrix = q?.questionType === 'matrix_tf' || q?.question_type === 'true_false_table';
  const media = getMediaArray(q);
  const hasTable = media.some((m) => m && m.type === 'table');
  const hasVisual = media.some((m) =>
    m &&
    ['chart', 'chart_line', 'chart_bar', 'curve_supply_demand', 'diagram', 'diagram_flow', 'image'].includes(m.type)
  );
  const isPg = !isMatrix;
  return { isMatrix, hasTable, hasVisual, isPg };
}

export default {
  stripRawLatex,
  normalizeDifficultyNumber,
  getDifficultyTier,
  normalizeStemFingerprint,
  deriveConceptKey,
  getMediaArray,
  getQuestionFormatFlags,
};
