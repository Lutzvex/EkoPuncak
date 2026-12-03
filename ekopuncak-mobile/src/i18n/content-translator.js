// Permanent-cache on-demand content translator for EkoPuncak Mobile (Expo Go safe, zero require cycles).
// Returns 0ms passthrough for Indonesian, 0ms memory hit once hydrated from AsyncStorage,
// and lightweight non-blocking batched calls to /api/translate on cache misses.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getValidAccessToken } from '../config/ai-config';
import { normalizeLangCode } from './language-meta';

export const TRANSLATE_ENDPOINT = 'https://ekopuncak.vercel.app/api/translate';
const CACHE_VERSION = 'v1';
const STORAGE_PREFIX = 'ekopuncak_ct_v1_';
const MAX_ENTRIES_PER_LANG = 1800;
const MAX_BATCH_ITEMS = 15;
const MAX_BATCH_CHARS = 9500;
const BATCH_GAP_MS = 380;
const CLIENT_TIMEOUT_MS = 9000;
const FAIL_COOLDOWN_MS = 30_000;

const langCaches = new Map();
const hydratedLangs = new Set();
const hydratingPromises = new Map();
const persistTimers = new Map();
const inFlightKeys = new Set();
const failedAt = new Map();
const pendingQueue = new Map();
const processingLangs = new Set();
const listeners = new Set();
let activeLangRef = 'id';
let activePendingCount = 0;

function hashText(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h${(h >>> 0).toString(36)}_${s.length}`;
}

function buildCacheKey(lang, itemId, text) {
  const safeId = itemId ? String(itemId).trim().slice(0, 96) : hashText(text);
  return `${CACHE_VERSION}:${lang}:${safeId}`;
}

export function isTranslatableText(raw) {
  const s = String(raw ?? '').trim();
  if (s.length < 2) return false;
  if (/^[\s\d.,%+\-−×÷=<>≤≥≠()/Rp$€£¥:–—•·★☆✓✕?!#°]+$/i.test(s)) return false;
  if (/^(?:EKO-[A-Z0-9-]+|UTBK-[A-Z0-9-]+|Q\d+|P\d+|D\d+|S\d+|E\d+|Pos\s*\d+|Lv\.?\s*\d+)$/i.test(s)) return false;
  return /[A-Za-zÀ-ÿ]/.test(s);
}

function getLangMap(lang) {
  let m = langCaches.get(lang);
  if (!m) {
    m = new Map();
    langCaches.set(lang, m);
  }
  return m;
}

function notifyListeners(detail) {
  listeners.forEach((fn) => {
    try {
      fn(detail);
    } catch (e) {}
  });
}

export function subscribeContentTranslations(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setActiveTranslationLang(code) {
  const norm = normalizeLangCode(code);
  activeLangRef = norm;
  if (norm !== 'id') {
    preloadLangCache(norm).catch(() => {});
  }
  return norm;
}

export async function preloadLangCache(code) {
  const norm = normalizeLangCode(code);
  if (norm === 'id') return;
  if (hydratedLangs.has(norm)) return;
  if (hydratingPromises.has(norm)) return hydratingPromises.get(norm);

  const p = (async () => {
    try {
      const raw = await AsyncStorage.getItem(`${STORAGE_PREFIX}${norm}`);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') {
          const map = getLangMap(norm);
          Object.entries(obj).forEach(([k, v]) => {
            if (typeof v === 'string' && v && !map.has(k)) {
              map.set(k, v);
            }
          });
          notifyListeners({ lang: norm, hydrated: true });
        }
      }
    } catch (e) {}
    hydratedLangs.add(norm);
    hydratingPromises.delete(norm);
  })();
  hydratingPromises.set(norm, p);
  return p;
}

function schedulePersist(lang) {
  if (persistTimers.has(lang)) return;
  const tid = setTimeout(async () => {
    persistTimers.delete(lang);
    const map = langCaches.get(lang);
    if (!map) return;
    while (map.size > MAX_ENTRIES_PER_LANG) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
    }
    try {
      const obj = {};
      map.forEach((v, k) => {
        obj[k] = v;
      });
      await AsyncStorage.setItem(`${STORAGE_PREFIX}${lang}`, JSON.stringify(obj));
    } catch (e) {}
  }, 400);
  persistTimers.set(lang, tid);
}

export function getCachedTranslation(itemId, originalText, lang = activeLangRef) {
  const norm = normalizeLangCode(lang);
  const orig = originalText === null || originalText === undefined ? '' : String(originalText);
  if (norm === 'id' || !orig || !isTranslatableText(orig)) return orig;
  const map = getLangMap(norm);
  const ck = buildCacheKey(norm, itemId, orig);
  return map.has(ck) ? map.get(ck) : orig;
}

export function hasCachedTranslation(itemId, originalText, lang = activeLangRef) {
  const norm = normalizeLangCode(lang);
  const orig = originalText === null || originalText === undefined ? '' : String(originalText);
  if (norm === 'id' || !orig || !isTranslatableText(orig)) return true;
  const map = getLangMap(norm);
  return map.has(buildCacheKey(norm, itemId, orig));
}

async function sendBatch(lang, batchItems) {
  if (!batchItems.length || typeof fetch !== 'function') return false;
  const token = await getValidAccessToken(false);
  if (!token) return false;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS) : null;
  try {
    const res = await fetch(TRANSLATE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        targetLang: lang,
        items: batchItems.map((it) => ({ key: it.cacheKey, text: it.text })),
      }),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });

    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    if (!data || !data.ok || !data.translations || typeof data.translations !== 'object') {
      return false;
    }

    const map = getLangMap(lang);
    let updatedCount = 0;
    batchItems.forEach((it) => {
      const val = data.translations[it.cacheKey];
      if (typeof val === 'string' && val.trim()) {
        map.set(it.cacheKey, val.trim());
        updatedCount += 1;
      }
    });
    if (updatedCount > 0) {
      schedulePersist(lang);
      notifyListeners({ lang, count: updatedCount });
    }
    return updatedCount > 0;
  } catch (e) {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function drainLangQueue(lang) {
  if (processingLangs.has(lang)) return;
  processingLangs.add(lang);
  try {
    await preloadLangCache(lang);
    const cache = getLangMap(lang);
    let firstBatch = true;
    while (true) {
      const qMap = pendingQueue.get(lang);
      if (!qMap || qMap.size === 0) break;
      if (activeLangRef !== lang) {
        qMap.forEach((_, ck) => inFlightKeys.delete(ck));
        qMap.clear();
        break;
      }

      const batch = [];
      let batchChars = 0;
      for (const [ck, entry] of qMap.entries()) {
        qMap.delete(ck);
        if (cache.has(ck)) {
          inFlightKeys.delete(ck);
          continue;
        }
        const len = entry.text.length;
        if (batch.length > 0 && (batch.length >= MAX_BATCH_ITEMS || batchChars + len > MAX_BATCH_CHARS)) {
          qMap.set(ck, entry);
          break;
        }
        batch.push(entry);
        batchChars += len;
      }

      if (!batch.length) continue;
      if (!firstBatch) await delay(BATCH_GAP_MS);
      firstBatch = false;

      activePendingCount += 1;
      notifyListeners({ lang, translating: true, pending: activePendingCount });

      const ok = await sendBatch(lang, batch);
      const now = Date.now();
      batch.forEach((entry) => {
        inFlightKeys.delete(entry.cacheKey);
        if (!ok) failedAt.set(entry.cacheKey, now);
        else failedAt.delete(entry.cacheKey);
      });

      activePendingCount = Math.max(0, activePendingCount - 1);
      notifyListeners({ lang, translating: activePendingCount > 0, pending: activePendingCount });

      if (!ok) break;
    }
  } finally {
    processingLangs.delete(lang);
  }
}

export function queueTranslationItems(items, lang = activeLangRef) {
  const norm = normalizeLangCode(lang);
  if (norm === 'id' || !Array.isArray(items) || !items.length) return 0;

  const cache = getLangMap(norm);
  const now = Date.now();
  let qMap = pendingQueue.get(norm);
  if (!qMap) {
    qMap = new Map();
    pendingQueue.set(norm, qMap);
  }

  let queued = 0;
  for (let i = 0; i < items.length; i += 1) {
    const it = items[i];
    if (!it || typeof it.text !== 'string') continue;
    const text = it.text.trim();
    if (!isTranslatableText(text)) continue;
    const ck = buildCacheKey(norm, it.key || it.id, text);
    if (cache.has(ck) || inFlightKeys.has(ck) || qMap.has(ck)) continue;
    const prevFail = failedAt.get(ck);
    if (prevFail && now - prevFail < FAIL_COOLDOWN_MS) continue;
    inFlightKeys.add(ck);
    qMap.set(ck, { cacheKey: ck, text });
    queued += 1;
  }

  if (queued > 0) {
    drainLangQueue(norm);
  }
  return queued;
}

export function isContentTranslating() {
  return activePendingCount > 0;
}

export function getDynamicText(itemId, originalText, { lang = activeLangRef, showOriginal = false, autoQueue = true } = {}) {
  const orig = originalText === null || originalText === undefined ? '' : String(originalText);
  const norm = normalizeLangCode(lang);
  if (showOriginal || norm === 'id' || !isTranslatableText(orig)) return orig;
  if (hasCachedTranslation(itemId, orig, norm)) {
    return getCachedTranslation(itemId, orig, norm);
  }
  if (autoQueue) {
    queueTranslationItems([{ key: itemId, text: orig }], norm);
  }
  return orig;
}

function transformMedia(mediaInput, prefix, lang, queueOut) {
  if (!mediaInput) return mediaInput;
  const isArr = Array.isArray(mediaInput);
  const list = isArr ? mediaInput : [mediaInput];

  const trField = (id, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    if (queueOut) queueOut.push({ key: id, text: val });
    return getCachedTranslation(id, val, lang);
  };

  const mapped = list.map((m, mi) => {
    if (!m || typeof m !== 'object') return m;
    const next = { ...m };
    const mp = `${prefix}:m${mi}`;
    if (next.title) next.title = trField(`${mp}:title`, next.title);
    if (next.caption) next.caption = trField(`${mp}:cap`, next.caption);
    if (Array.isArray(next.headers)) {
      next.headers = next.headers.map((h, hi) => trField(`${mp}:h${hi}`, h));
    }
    if (Array.isArray(next.rows)) {
      next.rows = next.rows.map((row, ri) => (
        Array.isArray(row) ? row.map((cell, ci) => trField(`${mp}:r${ri}c${ci}`, cell)) : row
      ));
    }
    if (next.data && typeof next.data === 'object') {
      const d = { ...next.data };
      ['xLabel', 'yLabel', 'policyLabel', 'instrument', 'channel', 'impact', 'note'].forEach((f) => {
        if (d[f]) d[f] = trField(`${mp}:d:${f}`, d[f]);
      });
      if (Array.isArray(d.labels)) d.labels = d.labels.map((l, li) => trField(`${mp}:dl${li}`, l));
      if (Array.isArray(d.steps)) d.steps = d.steps.map((st, si) => trField(`${mp}:ds${si}`, st));
      next.data = d;
    }
    if (next.config && typeof next.config === 'object') {
      const cfg = { ...next.config };
      ['xLabel', 'yLabel', 'policyLabel', 'note'].forEach((f) => {
        if (cfg[f]) cfg[f] = trField(`${mp}:c:${f}`, cfg[f]);
      });
      if (Array.isArray(cfg.labels)) cfg.labels = cfg.labels.map((l, li) => trField(`${mp}:cl${li}`, l));
      if (Array.isArray(cfg.bars)) cfg.bars = cfg.bars.map((b, bi) => (b && b.label ? { ...b, label: trField(`${mp}:cb${bi}`, b.label) } : b));
      if (Array.isArray(cfg.series)) cfg.series = cfg.series.map((s, si) => (s && s.name ? { ...s, name: trField(`${mp}:cs${si}`, s.name) } : s));
      if (Array.isArray(cfg.slices)) cfg.slices = cfg.slices.map((s, si) => (s && s.label ? { ...s, label: trField(`${mp}:cp${si}`, s.label) } : s));
      if (Array.isArray(cfg.curves)) cfg.curves = cfg.curves.map((cv, ci) => (cv && cv.name ? { ...cv, name: trField(`${mp}:cc${ci}`, cv.name) } : cv));
      next.config = cfg;
    }
    if (Array.isArray(next.nodes)) {
      next.nodes = next.nodes.map((nd, ni) => (
        nd && typeof nd === 'object'
          ? {
              ...nd,
              label: nd.label ? trField(`${mp}:nl${ni}`, nd.label) : nd.label,
              sub: nd.sub ? trField(`${mp}:ns${ni}`, nd.sub) : nd.sub,
            }
          : nd
      ));
    }
    if (Array.isArray(next.edges)) {
      next.edges = next.edges.map((ed, ei) => (
        ed && typeof ed === 'object' && ed.label ? { ...ed, label: trField(`${mp}:el${ei}`, ed.label) } : ed
      ));
    }
    return next;
  });

  return isArr ? mapped : mapped[0];
}

export function translateQuestionObject(qObj, { lang = activeLangRef, showOriginal = false, autoQueue = true } = {}) {
  if (!qObj || typeof qObj !== 'object') return qObj;
  const norm = normalizeLangCode(lang);
  if (showOriginal || norm === 'id') return qObj;

  const qId = String(qObj.id || `${qObj.subchapterCode || qObj.subchapter_code || 'q'}_${qObj.questionIndex || hashText(qObj.prompt || qObj.stem || qObj.q || qObj.question_text || '')}`);
  const prefix = `q:${qId}`;
  const toQueue = [];

  const tr = (subKey, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    const fullKey = `${prefix}:${subKey}`;
    if (autoQueue) toQueue.push({ key: fullKey, text: val });
    return getCachedTranslation(fullKey, val, norm);
  };

  const next = { ...qObj };
  const stemSource = qObj.prompt || qObj.stem || qObj.question_text || qObj.q || '';
  if (stemSource) {
    const trStem = tr('stem', stemSource);
    if (qObj.prompt !== undefined) next.prompt = trStem;
    if (qObj.stem !== undefined) next.stem = trStem;
    if (qObj.question_text !== undefined) next.question_text = trStem;
    if (qObj.q !== undefined) next.q = trStem;
  }

  const optsSrc = Array.isArray(qObj.options) ? qObj.options : (Array.isArray(qObj.opts) ? qObj.opts : null);
  if (optsSrc) {
    const trOpts = optsSrc.map((o, i) => tr(`o${i}`, o));
    if (Array.isArray(qObj.options)) next.options = trOpts;
    if (Array.isArray(qObj.opts)) next.opts = trOpts;
  }

  if (qObj.formulaHint) next.formulaHint = tr('fh', qObj.formulaHint);
  if (Array.isArray(qObj.solution)) {
    next.solution = qObj.solution.map((step, si) => tr(`s${si}`, step));
  } else if (typeof qObj.solution === 'string' && qObj.solution) {
    next.solution = tr('sol', qObj.solution);
  }
  if (typeof qObj.explanation === 'string' && qObj.explanation) next.explanation = tr('exp', qObj.explanation);
  if (typeof qObj.exp === 'string' && qObj.exp) next.exp = tr('exp', qObj.exp);
  if (Array.isArray(qObj.statements)) {
    next.statements = qObj.statements.map((st, si) => (
      st && typeof st === 'object'
        ? {
            ...st,
            text: st.text ? tr(`tf${si}`, st.text) : st.text,
            explanation: st.explanation ? tr(`tfe${si}`, st.explanation) : st.explanation,
          }
        : st
    ));
  }
  if (qObj.media) next.media = transformMedia(qObj.media, `${prefix}:med`, norm, autoQueue ? toQueue : null);
  if (qObj.stimulus_media) next.stimulus_media = transformMedia(qObj.stimulus_media, `${prefix}:smed`, norm, autoQueue ? toQueue : null);

  let queued = 0;
  if (autoQueue && toQueue.length) {
    queued = queueTranslationItems(toQueue, norm);
  }
  const cache = getLangMap(norm);
  const pending = toQueue.some((it) => {
    if (!isTranslatableText(it.text)) return false;
    const ck = buildCacheKey(norm, it.key, it.text.trim());
    return !cache.has(ck) && inFlightKeys.has(ck);
  });
  next._translating = pending || queued > 0;
  return next;
}

export function translateChapterMetaObject(ch, { lang = activeLangRef, autoQueue = true } = {}) {
  if (!ch || typeof ch !== 'object') return ch;
  const norm = normalizeLangCode(lang);
  if (norm === 'id') return ch;
  const cid = String(ch.id || `ch_${ch.kelas || ch.grade_level || 10}_${ch.no || 1}`);
  const toQueue = [];
  const tr = (sub, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    const k = `ch:${cid}:${sub}`;
    if (autoQueue) toQueue.push({ key: k, text: val });
    return getCachedTranslation(k, val, norm);
  };
  const next = {
    ...ch,
    title: ch.title ? tr('title', ch.title) : ch.title,
    subtitle: ch.subtitle ? tr('sub', ch.subtitle) : ch.subtitle,
    summary: ch.summary ? tr('sum', ch.summary) : ch.summary,
  };
  if (Array.isArray(ch.subtopics)) next.subtopics = ch.subtopics.map((s, i) => tr(`st${i}`, s));
  if (autoQueue && toQueue.length) queueTranslationItems(toQueue, norm);
  return next;
}

export function translatePdfDocObject(doc, { lang = activeLangRef, showOriginal = false, autoQueue = true } = {}) {
  if (!doc || typeof doc !== 'object') return doc;
  const norm = normalizeLangCode(lang);
  if (showOriginal || norm === 'id') return doc;

  const did = String(doc.id || `${doc.chapterId || 'doc'}_${doc.type || 'cs'}`);
  const toQueue = [];
  const tr = (sub, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    const k = `pdf:${did}:${sub}`;
    if (autoQueue) toQueue.push({ key: k, text: val });
    return getCachedTranslation(k, val, norm);
  };

  const next = {
    ...doc,
    title: doc.title ? tr('title', doc.title) : doc.title,
    badge: doc.badge ? tr('badge', doc.badge) : doc.badge,
    pages: (doc.pages || []).map((pg, pi) => ({
      ...pg,
      sectionTag: pg.sectionTag ? tr(`p${pi}tag`, pg.sectionTag) : pg.sectionTag,
      heading: pg.heading ? tr(`p${pi}h`, pg.heading) : pg.heading,
      subtitle: pg.subtitle ? tr(`p${pi}sub`, pg.subtitle) : pg.subtitle,
      blocks: (pg.blocks || []).map((blk, bi) => {
        if (!blk || typeof blk !== 'object') return blk;
        const b = { ...blk };
        const bp = `p${pi}b${bi}`;
        if (b.text) b.text = tr(`${bp}t`, b.text);
        if (b.name) b.name = tr(`${bp}n`, b.name);
        if (b.note) b.note = tr(`${bp}nt`, b.note);
        if (Array.isArray(b.items)) b.items = b.items.map((it, ii) => tr(`${bp}i${ii}`, it));
        if (Array.isArray(b.opts)) b.opts = b.opts.map((o, oi) => tr(`${bp}o${oi}`, o));
        return b;
      }),
    })),
  };
  if (autoQueue && toQueue.length) queueTranslationItems(toQueue, norm);
  return next;
}
