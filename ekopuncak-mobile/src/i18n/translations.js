// Pure 0ms synchronous static i18n engine for EkoPuncak Mobile (all 27 locales).
// Zero external translation APIs, zero async queues, zero circular dependencies.

import { DICTS, SOURCE_ID } from './dictionaries.js';
import { getClimberTitle, getClimberTitleTier } from '../utils/level-engine';
import {
  CANONICAL_LANG_KEY,
  LEGACY_LANG_KEY,
  LANGUAGES,
  LANG_MAP,
  REGIONS,
  normalizeLangCode,
  getLangMeta,
  isRTLCode,
  getAiLanguageInstruction,
} from './language-meta.js';

export {
  CANONICAL_LANG_KEY,
  LEGACY_LANG_KEY,
  LANGUAGES,
  LANG_MAP,
  REGIONS,
  DICTS,
  SOURCE_ID,
  normalizeLangCode,
  getLangMeta,
  isRTLCode,
  getAiLanguageInstruction,
};

// Reverse index from static Indonesian UI label to its canonical dictionary key for 0ms lookup
const ID_TEXT_TO_KEY = new Map();
Object.entries(SOURCE_ID).forEach(([key, val]) => {
  if (typeof val !== 'string') return;
  const trimmed = val.trim();
  if (!trimmed || /\{[a-zA-Z0-9_]+\}/.test(trimmed)) return;
  if (!ID_TEXT_TO_KEY.has(trimmed)) {
    ID_TEXT_TO_KEY.set(trimmed, key);
  }
});

// Common short static UI phrases used across legacy <T> blocks mapped directly to dictionary keys
const STATIC_PHRASE_ALIASES = {
  'Pengaturan': 'settings.title',
  'Bahasa Aplikasi': 'settings.item.language',
  'Kembali': 'common.back',
  'Simpan': 'common.save',
  'Tersimpan!': 'common.saved',
  'Batal': 'common.cancel',
  'Konfirmasi': 'common.confirm',
  'Tutup': 'common.close',
  'Kirim': 'common.send',
  'Atur Ulang': 'common.reset',
  'Tanya AI': 'common.askAi',
  'Pelajari': 'common.study',
  'Aktif': 'common.active',
  'Buka': 'common.open',
  'Mulai': 'common.start',
  'SELESAI': 'common.done',
  'Beranda': 'nav.home',
  'Belajar': 'nav.learnShort',
  'Belajar & Materi': 'nav.learning',
  'Naik Gunung': 'nav.mountain',
  'Gunung': 'nav.mountainShort',
  'Bank Soal': 'nav.questionBankShort',
  'Bank Soal HOTS': 'nav.questionBank',
  'EkoTutor': 'nav.tutorShort',
  'EkoTutor AI': 'nav.tutor',
  'Ruang Belajar': 'nav.room',
  'Ruang': 'nav.roomShort',
  'Liga': 'nav.leagueShort',
  'Tantangan & Peringkat': 'nav.leaderboard',
  'Riwayat': 'mobile.tutorHistory',
  'Baru': 'mobile.tutorNew',
  'Kuis AI': 'mobile.tutorAiQuiz',
  'Kalkulator': 'mobile.tutorCalc',
  'Berpikir': 'mobile.tutorThinkBtn',
  'Percakapan baru': 'tutor.newChat',
  'Percakapan Baru': 'tutor.newChat',
  'Atur Ulang Obrolan': 'tutor.resetChat',
  'Semua': 'qb.all',
  'Salah': 'qb.wrongOnly',
  'Benar': 'qb.correctOnly',
  'Periksa Jawaban': 'qb.checkAnswer',
  'Soal Berikutnya': 'qb.nextQuestion',
  'Sebelumnya': 'qb.prevQuestion',
  'Selesai & Lihat Hasil': 'qb.finishAndView',
  'Akhiri & Lihat Hasil': 'qb.endAndView',
  'Tanya Soal Ini ke EkoTutor AI': 'qb.askTutor',
  'Latih Ulang Soal yang Salah': 'qb.retryWrong',
  'Kembali ke Daftar Paket': 'qb.backPackages',
  'Lanjut ke Sub-Bab Berikutnya': 'qb.nextSub',
  'Tinjauan Soal & Pembahasan': 'mobile.qbReviewTitle',
  'Kerjakan Ulang Sub-Bab Ini': 'mobile.qbRetrySub',
  'Kumpulkan & Analisis Skor': 'mobile.qbSubmitExam',
  'Navigasi Nomor': 'mobile.qbNavNumbers',
  'Ya, Selesaikan & Simpan': 'mobile.qbFinishConfirm',
  'Daftar Soal Salah': 'mobile.qbWrongList',
  'Hasil Pengerjaan': 'mobile.qbResultHeader',
  'Pilih Mode Pengerjaan': 'mobile.qbModeSelect',
  'Kelas & Guru Saya': 'mobile.myClassTitle',
  'Kode 6 Digit': 'mobile.myClassSub',
  'Modul PDF Offline': 'mobile.offlinePdfsTitle',
  'Aktifkan Notifikasi': 'notif.promptAllow',
  'Nanti Saja': 'notif.promptLater',
  'Bisukan': 'mobile.voiceMute',
  'Aktifkan': 'mobile.voiceUnmute',
};

Object.entries(STATIC_PHRASE_ALIASES).forEach(([phrase, key]) => {
  if (!ID_TEXT_TO_KEY.has(phrase) && SOURCE_ID[key]) {
    ID_TEXT_TO_KEY.set(phrase, key);
  }
});

function interpolate(raw, params) {
  let out = String(raw ?? '');
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
    });
  }
  return out;
}

export function getSourceText(key, params = {}) {
  return interpolate(SOURCE_ID[key] ?? String(key ?? ''), params);
}

const TARGET_VALUE_SET_CACHE = new Map();
const KNOWN_UI_OUTPUTS = new Map();

function getTargetValueSet(norm) {
  let set = TARGET_VALUE_SET_CACHE.get(norm);
  if (set) return set;
  set = new Set();
  const dict = DICTS[norm];
  if (dict && typeof dict === 'object') {
    Object.values(dict).forEach((v) => {
      if (typeof v !== 'string') return;
      const trimmed = v.trim();
      if (trimmed && !/\{[a-zA-Z0-9_]+\}/.test(trimmed)) set.add(trimmed);
    });
  }
  TARGET_VALUE_SET_CACHE.set(norm, set);
  return set;
}

function recordUiOutput(norm, text) {
  if (norm === 'id' || !text) return;
  const trimmed = String(text).trim();
  if (!trimmed || trimmed.length > 260) return;
  let set = KNOWN_UI_OUTPUTS.get(norm);
  if (!set) {
    set = new Set();
    KNOWN_UI_OUTPUTS.set(norm, set);
  }
  if (set.size > 3000) set.clear();
  set.add(trimmed);
}

export function isKnownTargetUiText(text, code = 'id') {
  const norm = normalizeLangCode(code);
  if (norm === 'id') return true;
  const trimmed = String(text ?? '').trim();
  if (!trimmed) return true;
  if (getTargetValueSet(norm).has(trimmed)) return true;
  const dyn = KNOWN_UI_OUTPUTS.get(norm);
  return Boolean(dyn && dyn.has(trimmed));
}

export function translate(key, code = 'id', params = {}) {
  const norm = normalizeLangCode(code);
  const dict = DICTS[norm] || SOURCE_ID;
  const rawKey = String(key ?? '');
  const resolvedKey = rawKey.startsWith('lang.region.')
    ? `region.${rawKey.slice('lang.region.'.length)}`
    : rawKey;
  const template = dict[resolvedKey] ?? SOURCE_ID[resolvedKey] ?? rawKey;
  const out = interpolate(template, params);
  if (norm !== 'id' && dict[resolvedKey] !== undefined) {
    recordUiOutput(norm, out);
  }
  return out;
}

export const t = translate;

export function lookupStaticByText(text, code = 'id') {
  const raw = String(text ?? '');
  const norm = normalizeLangCode(code);
  if (!raw || norm === 'id') return raw;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  const mappedKey = ID_TEXT_TO_KEY.get(trimmed);
  if (!mappedKey) return raw;
  const translated = translate(mappedKey, norm);
  if (raw === trimmed) return translated;
  const lead = raw.slice(0, raw.indexOf(trimmed));
  const trail = raw.slice(raw.indexOf(trimmed) + trimmed.length);
  return `${lead}${translated}${trail}`;
}

export function localizeContent(text, code = 'id') {
  return lookupStaticByText(text, code);
}

export function localizeLeague(idOrName, code = 'id', fallback = '') {
  const raw = String(idOrName || '').trim().toLowerCase();
  let normId = raw;
  if (raw.includes('zenit') || raw.includes('zenith')) normId = 'zenith';
  else if (raw.includes('berlian') || raw.includes('diamond')) normId = 'diamond';
  else if (raw.includes('zamrud') || raw.includes('emerald')) normId = 'emerald';
  else if (raw.includes('safir') || raw.includes('sapphire')) normId = 'sapphire';
  else if (raw.includes('emas') || raw.includes('gold')) normId = 'gold';
  else if (raw.includes('perak') || raw.includes('silver')) normId = 'silver';
  else if (raw.includes('perunggu') || raw.includes('bronze')) normId = 'bronze';
  const key = `league.${normId}`;
  if (SOURCE_ID[key]) return translate(key, code);
  if (fallback) return lookupStaticByText(fallback, code);
  return translate('league.bronze', code);
}

const LEVEL_100_TIER_TO_RANK_KEY = [1, 2, 5, 4, 7, 8];

export function localizeRankTitle(level, code = 'id', fallback = '') {
  const normCode = normalizeLangCode(code);
  const lv = Math.max(1, Math.min(100, Math.floor(Number(level) || 1)));
  if (normCode === 'id') {
    return getClimberTitle(lv) || fallback;
  }
  const tier = getClimberTitleTier(lv).tier;
  const idx = LEVEL_100_TIER_TO_RANK_KEY[Math.max(0, Math.min(5, tier - 1))] || 1;
  return translate(`rank.${idx}`, code) || fallback;
}

// HOTS questions, answer options, and official Indonesian curriculum explanations always stay
// in their original Indonesian text with zero runtime translation overhead.
export function getLocalizedQuestion(qObj) {
  return qObj;
}

export async function readCanonicalLangAsync(storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { code: 'id', explicit: false };
  }
  try {
    const direct = await storage.getItem(CANONICAL_LANG_KEY);
    if (direct && String(direct).trim()) {
      return { code: normalizeLangCode(direct), explicit: true };
    }
    const legacy = await storage.getItem(LEGACY_LANG_KEY);
    if (legacy && String(legacy).trim()) {
      const migrated = normalizeLangCode(legacy);
      await storage.setItem(CANONICAL_LANG_KEY, migrated);
      if (typeof storage.removeItem === 'function') {
        await storage.removeItem(LEGACY_LANG_KEY);
      }
      return { code: migrated, explicit: true };
    }
  } catch (e) {}
  return { code: 'id', explicit: false };
}

export async function writeCanonicalLangAsync(storage, code) {
  const norm = normalizeLangCode(code);
  if (!storage || typeof storage.setItem !== 'function') return norm;
  try {
    await storage.setItem(CANONICAL_LANG_KEY, norm);
    if (typeof storage.removeItem === 'function') {
      await storage.removeItem(LEGACY_LANG_KEY);
    }
  } catch (e) {}
  return norm;
}

export async function cleanupLegacyTranslatorCaches(storage) {
  if (!storage || typeof storage.getAllKeys !== 'function' || typeof storage.multiRemove !== 'function') {
    return 0;
  }
  try {
    const keys = await storage.getAllKeys();
    const stale = (Array.isArray(keys) ? keys : []).filter(
      (k) => typeof k === 'string' && (k.startsWith('eko_tr_cache_') || k === LEGACY_LANG_KEY)
    );
    if (stale.length > 0) {
      await storage.multiRemove(stale);
    }
    return stale.length;
  } catch (e) {
    return 0;
  }
}
