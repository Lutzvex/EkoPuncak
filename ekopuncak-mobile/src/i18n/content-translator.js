// Permanent-cache on-demand content translator for EkoPuncak Mobile (Expo Go safe, zero require cycles).
// Returns 0ms passthrough for Indonesian, 0ms memory hit once hydrated from AsyncStorage,
// and lightweight non-blocking batched calls to /api/translate on cache misses.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getValidAccessToken } from '../config/ai-config';
import { normalizeLangCode } from './language-meta';

export const TRANSLATE_ENDPOINT = 'https://ekopuncak.vercel.app/api/translate';
const CACHE_VERSION = 'v3';
const STORAGE_PREFIX = 'ekopuncak_ct_v3_';
const LEGACY_PREFIXES = ['ekopuncak_ct_v1_', 'ekopuncak_ct_v2_'];
const MAX_ENTRIES_PER_LANG = 3000;
const MAX_BATCH_ITEMS = 28;
const MAX_BATCH_CHARS = 7200;
const MAX_CONCURRENT_BATCHES = 2;
const DRAIN_DEBOUNCE_MS = 120;
const BATCH_GAP_MS = 150;
const CLIENT_TIMEOUT_MS = 12000;
const FAIL_COOLDOWN_MS = 10_000;
const AUTH_RETRY_COOLDOWN_MS = 2000;

let legacyPurged = false;
const warnThrottle = new Map();

function warnThrottled(tag, msg) {
  const now = Date.now();
  const prev = warnThrottle.get(tag) || 0;
  if (now - prev < 4000) return;
  warnThrottle.set(tag, now);
  if (typeof console !== 'undefined' && typeof console.warn === 'function') {
    console.warn(`[ContentTranslator] ${msg}`);
  }
}

const langCaches = new Map();
const hydratedLangs = new Set();
const hydratingPromises = new Map();
const persistTimers = new Map();
const inFlightKeys = new Set();
const failedAt = new Map();
const pendingQueue = new Map();
const drainTimers = new Map();
const activeWorkersByLang = new Map();
const listeners = new Set();
let activeLangRef = 'id';
let activePendingCount = 0;
let authRetryTimer = null;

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

const BRAND_OR_CODE_SKIP_RE = /^(?:EkoPuncak|EkoTutor(?:\s+AI)?|Kemendikbudristek|YouTube|PDF|HOTS|LOTS|MOTS|SNBT|UTBK(?:-SNBT)?|TKA|IRT|XP|SFX|BGM(?:\s+\d+%)?|RTK|RTP|OJK|APBN|APBD|PDB|PNB|HPP|SHU|PPh|PBB|IHK|BEP|POAC|FIFO|LIFO|BUMN|BUMD|BUMS|QRIS|BI-RTGS|IPO|BEI|AI|A|B|C|D|E|O₂|O2|v\d+(?:\.\d+)*)$/i;

export function isTranslatableText(raw) {
  const s = String(raw ?? '').trim();
  if (s.length < 2) return false;
  if (BRAND_OR_CODE_SKIP_RE.test(s)) return false;
  if (/^(?:https?:\/\/|mailto:|www\.)\S+$/i.test(s)) return false;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
  if (/^[\s\d.,%+\-−×÷=<>≤≥≠()/Rp$€£¥:–—•·★☆✓✕×?!#°…|]+(?:\s*(?:XP|KB|MB|GB|ms|mdpl|pts|jt|rb|M|T|PDF))?$/i.test(s)) return false;
  if (/^(?:\(?\d{2}\.\d{2}\.\d{2}\)?|EKO-[A-Z0-9-]+|UTBK-[A-Z0-9-]+|ISBN[\s\d-]+|No\.?\s*\d+(?:\/\d+)?|Q\d+|P\d+|D\d+|S\d+|E\d+|Pos\s*\d+|Lv\.?\s*\d+|Level\s*\d+(?:\s*→\s*\d+)?)$/i.test(s)) return false;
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
  const changed = activeLangRef !== norm;
  activeLangRef = norm;
  if (changed) {
    failedAt.clear();
    pendingQueue.forEach((_, qLang) => {
      if (qLang !== norm) releaseQueuedLang(qLang);
    });
  }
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
      if (!legacyPurged && typeof AsyncStorage.getAllKeys === 'function') {
        legacyPurged = true;
        const allKeys = await AsyncStorage.getAllKeys().catch(() => []);
        const oldKeys = (allKeys || []).filter((k) => LEGACY_PREFIXES.some((pre) => k.indexOf(pre) === 0));
        if (oldKeys.length && typeof AsyncStorage.multiRemove === 'function') {
          await AsyncStorage.multiRemove(oldKeys).catch(() => {});
        }
      }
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

async function postTranslateRequest(lang, batchItems, token) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS) : null;
  try {
    return await fetch(TRANSLATE_ENDPOINT, {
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
  } finally {
    if (timer) clearTimeout(timer);
  }
}

let inflightTokenRefresh = null;

async function getRefreshedMobileToken() {
  if (!inflightTokenRefresh) {
    inflightTokenRefresh = Promise.resolve(getValidAccessToken(true)).finally(() => {
      inflightTokenRefresh = null;
    });
  }
  return inflightTokenRefresh;
}

async function sendBatch(lang, batchItems) {
  if (!batchItems.length || typeof fetch !== 'function') return { ok: false, reason: 'disabled' };
  let token = await getValidAccessToken(false);
  if (!token) {
    warnThrottled('no_auth', `No Supabase JWT available yet for targetLang=${lang} (items=${batchItems.length})`);
    return { ok: false, reason: 'no_auth' };
  }

  try {
    let res = await postTranslateRequest(lang, batchItems, token);

    if (res.status === 401) {
      const refreshed = await getRefreshedMobileToken();
      if (refreshed && refreshed !== token) {
        token = refreshed;
        res = await postTranslateRequest(lang, batchItems, token);
      }
    }

    if (res.status === 429) {
      const waitSec = Number(res.headers && typeof res.headers.get === 'function' ? res.headers.get('retry-after') : 1) || 1;
      await delay(Math.min(1800, Math.max(400, waitSec * 1000)));
      res = await postTranslateRequest(lang, batchItems, token);
    }

    if (!res.ok) {
      const retryAfter = Number(res.headers && typeof res.headers.get === 'function' ? res.headers.get('retry-after') : 0) || 0;
      warnThrottled(`http_${res.status}`, `POST ${TRANSLATE_ENDPOINT} failed status=${res.status} lang=${lang} items=${batchItems.length}`);
      return { ok: false, status: res.status, retryAfter, reason: `http_${res.status}` };
    }

    const data = await res.json().catch(() => null);
    if (!data || !data.ok || !data.translations || typeof data.translations !== 'object') {
      warnThrottled('bad_json', `Invalid JSON payload from ${TRANSLATE_ENDPOINT} for lang=${lang}`);
      return { ok: false, reason: 'bad_json' };
    }

    const untranslatedSet = new Set(Array.isArray(data.untranslatedKeys) ? data.untranslatedKeys : []);
    const map = getLangMap(lang);
    let updatedCount = 0;
    batchItems.forEach((it) => {
      if (untranslatedSet.has(it.cacheKey)) return;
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
    return { ok: updatedCount > 0, updatedCount, untranslatedSet };
  } catch (e) {
    const msg = e && e.name === 'AbortError' ? 'timeout' : (e && e.message) || 'network_error';
    warnThrottled('network', `Request to ${TRANSLATE_ENDPOINT} failed (${msg}) for lang=${lang}`);
    return { ok: false, reason: 'network' };
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function popNextBatch(lang) {
  const qMap = pendingQueue.get(lang);
  if (!qMap || qMap.size === 0) return [];
  const cache = getLangMap(lang);
  const batch = [];
  let batchChars = 0;

  for (const [ck, entry] of qMap.entries()) {
    if (cache.has(ck)) {
      qMap.delete(ck);
      inFlightKeys.delete(ck);
      continue;
    }
    const len = entry.text.length;
    if (batch.length > 0 && (batch.length >= MAX_BATCH_ITEMS || batchChars + len > MAX_BATCH_CHARS)) {
      break;
    }
    batch.push(entry);
    batchChars += len;
    qMap.delete(ck);
  }
  return batch;
}

function releaseQueuedLang(lang, markFailUntil = 0) {
  const qMap = pendingQueue.get(lang);
  if (!qMap) return;
  qMap.forEach((_, ck) => {
    inFlightKeys.delete(ck);
    if (markFailUntil > 0) failedAt.set(ck, markFailUntil);
  });
  qMap.clear();
}

function scheduleAuthRetry(lang) {
  if (authRetryTimer) return;
  authRetryTimer = setTimeout(() => {
    authRetryTimer = null;
    if (activeLangRef !== lang) return;
    failedAt.clear();
    notifyListeners({ lang, retryReady: true });
  }, AUTH_RETRY_COOLDOWN_MS);
}

function startLangWorkers(lang) {
  const qMap = pendingQueue.get(lang);
  if (!qMap || qMap.size === 0) return;
  const currentWorkers = activeWorkersByLang.get(lang) || 0;
  const needed = Math.min(MAX_CONCURRENT_BATCHES - currentWorkers, Math.ceil(qMap.size / MAX_BATCH_ITEMS));
  if (needed <= 0) return;
  for (let w = 0; w < needed; w += 1) {
    runLangWorker(lang);
  }
}

async function runLangWorker(lang) {
  activeWorkersByLang.set(lang, (activeWorkersByLang.get(lang) || 0) + 1);
  let consecutiveFails = 0;
  try {
    await preloadLangCache(lang);
    let firstBatch = true;
    while (true) {
      if (activeLangRef !== lang) {
        releaseQueuedLang(lang);
        break;
      }

      const batch = popNextBatch(lang);
      if (!batch.length) break;

      if (!firstBatch) await delay(BATCH_GAP_MS);
      firstBatch = false;

      activePendingCount += 1;
      notifyListeners({ lang, translating: true, pending: activePendingCount });

      const res = await sendBatch(lang, batch);
      const now = Date.now();
      const untranslatedSet = res.untranslatedSet || new Set();

      batch.forEach((entry) => {
        inFlightKeys.delete(entry.cacheKey);
        if (!res.ok || untranslatedSet.has(entry.cacheKey)) {
          const stamp = res.reason === 'no_auth' ? now - (FAIL_COOLDOWN_MS - AUTH_RETRY_COOLDOWN_MS) : now;
          failedAt.set(entry.cacheKey, stamp);
        } else {
          failedAt.delete(entry.cacheKey);
        }
      });

      activePendingCount = Math.max(0, activePendingCount - 1);
      notifyListeners({ lang, translating: activePendingCount > 0, pending: activePendingCount });

      if (!res.ok) {
        consecutiveFails += 1;
        if (res.reason === 'no_auth') {
          releaseQueuedLang(lang, now - (FAIL_COOLDOWN_MS - AUTH_RETRY_COOLDOWN_MS));
          scheduleAuthRetry(lang);
          break;
        }
        if (res.status === 429) {
          await delay(Math.min(2500, Math.max(400, (res.retryAfter || 1) * 1000)));
        }
        if (consecutiveFails >= 2) {
          releaseQueuedLang(lang);
          break;
        }
      } else {
        consecutiveFails = 0;
      }
    }
  } finally {
    const rem = Math.max(0, (activeWorkersByLang.get(lang) || 1) - 1);
    if (rem === 0) activeWorkersByLang.delete(lang);
    else activeWorkersByLang.set(lang, rem);
  }
}

function scheduleDrain(lang) {
  if (drainTimers.has(lang)) return;
  const tid = setTimeout(() => {
    drainTimers.delete(lang);
    startLangWorkers(lang);
  }, DRAIN_DEBOUNCE_MS);
  drainTimers.set(lang, tid);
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
    scheduleDrain(norm);
  }
  return queued;
}

export function flushPendingTranslations() {
  failedAt.clear();
  if (activeLangRef === 'id') return;
  const qMap = pendingQueue.get(activeLangRef);
  if (qMap && qMap.size > 0) {
    startLangWorkers(activeLangRef);
  } else {
    notifyListeners({ lang: activeLangRef, retryReady: true });
  }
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

function transformChartObj(srcObj, keyPrefix, trField) {
  if (!srcObj || typeof srcObj !== 'object') return srcObj;
  const obj = { ...srcObj };
  ['xLabel', 'yLabel', 'policyLabel', 'instrument', 'channel', 'impact', 'note', 'title'].forEach((f) => {
    if (obj[f]) obj[f] = trField(`${keyPrefix}:${f}`, obj[f]);
  });
  if (Array.isArray(obj.labels)) obj.labels = obj.labels.map((l, li) => trField(`${keyPrefix}:l${li}`, l));
  if (Array.isArray(obj.steps)) obj.steps = obj.steps.map((st, si) => trField(`${keyPrefix}:st${si}`, st));
  if (Array.isArray(obj.bars)) obj.bars = obj.bars.map((b, bi) => (b && b.label ? { ...b, label: trField(`${keyPrefix}:b${bi}`, b.label) } : b));
  if (Array.isArray(obj.series)) obj.series = obj.series.map((s, si) => (s && s.name ? { ...s, name: trField(`${keyPrefix}:s${si}`, s.name) } : s));
  if (Array.isArray(obj.slices)) obj.slices = obj.slices.map((s, si) => (s && s.label ? { ...s, label: trField(`${keyPrefix}:p${si}`, s.label) } : s));
  if (Array.isArray(obj.curves)) obj.curves = obj.curves.map((cv, ci) => (cv && cv.name ? { ...cv, name: trField(`${keyPrefix}:cv${ci}`, cv.name) } : cv));
  if (Array.isArray(obj.nodes)) {
    obj.nodes = obj.nodes.map((nd, ni) => (
      nd && typeof nd === 'object'
        ? {
            ...nd,
            label: nd.label ? trField(`${keyPrefix}:nl${ni}`, nd.label) : nd.label,
            sub: nd.sub ? trField(`${keyPrefix}:ns${ni}`, nd.sub) : nd.sub,
          }
        : nd
    ));
  }
  if (Array.isArray(obj.edges)) {
    obj.edges = obj.edges.map((ed, ei) => (
      ed && typeof ed === 'object' && ed.label ? { ...ed, label: trField(`${keyPrefix}:el${ei}`, ed.label) } : ed
    ));
  }
  return obj;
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
    if (next.alt) next.alt = trField(`${mp}:alt`, next.alt);
    if (Array.isArray(next.headers)) {
      next.headers = next.headers.map((h, hi) => trField(`${mp}:h${hi}`, h));
    }
    if (Array.isArray(next.rows)) {
      next.rows = next.rows.map((row, ri) => (
        Array.isArray(row) ? row.map((cell, ci) => trField(`${mp}:r${ri}c${ci}`, cell)) : row
      ));
    }
    if (next.data && typeof next.data === 'object') {
      next.data = transformChartObj(next.data, `${mp}:d`, trField);
    }
    if (next.config && typeof next.config === 'object') {
      next.config = transformChartObj(next.config, `${mp}:c`, trField);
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
  if (qObj.sourceLabel) next.sourceLabel = tr('srcl', qObj.sourceLabel);
  if (qObj.source_label) next.source_label = tr('srcl', qObj.source_label);
  if (qObj.source_name) next.source_name = tr('srcn', qObj.source_name);
  if (qObj.source_detail) next.source_detail = tr('srcd', qObj.source_detail);
  if (qObj.chapter) next.chapter = tr('chap', qObj.chapter);
  if (qObj.topic) next.topic = tr('top', qObj.topic);
  if (qObj.tag) next.tag = tr('tag', qObj.tag);
  if (Array.isArray(qObj.solution)) {
    next.solution = qObj.solution.map((step, si) => tr(`s${si}`, step));
  } else if (typeof qObj.solution === 'string' && qObj.solution) {
    next.solution = tr('sol', qObj.solution);
  }
  if (typeof qObj.explanation === 'string' && qObj.explanation) next.explanation = tr('exp', qObj.explanation);
  if (typeof qObj.exp === 'string' && qObj.exp) next.exp = tr('exp', qObj.exp);
  if (Array.isArray(qObj.steps)) next.steps = qObj.steps.map((st, si) => tr(`st${si}`, st));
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
  if (Array.isArray(ch.tags)) next.tags = ch.tags.map((s, i) => tr(`tg${i}`, s));
  if (Array.isArray(ch.videos)) {
    next.videos = ch.videos.map((v, i) => {
      if (!v || typeof v !== 'object') return v;
      const vidKey = String(v.id || `v${i}`).slice(0, 32);
      return {
        ...v,
        title: v.title ? tr(`vid_${vidKey}_t`, v.title) : v.title,
        focus: v.focus ? tr(`vid_${vidKey}_f`, v.focus) : v.focus,
        categoryLabel: v.categoryLabel ? tr(`vid_${vidKey}_cl`, v.categoryLabel) : v.categoryLabel,
        categoryPill: v.categoryPill ? tr(`vid_${vidKey}_cp`, v.categoryPill) : v.categoryPill,
      };
    });
  }
  if (autoQueue && toQueue.length) queueTranslationItems(toQueue, norm);
  return next;
}

export function translateChapterFullObject(ch, { lang = activeLangRef, showOriginal = false, autoQueue = true } = {}) {
  if (!ch || typeof ch !== 'object') return ch;
  const norm = normalizeLangCode(lang);
  if (showOriginal || norm === 'id') return ch;
  const cid = String(ch.id || `ch_${ch.kelas || ch.grade_level || 10}_${ch.no || 1}`);
  const toQueue = [];
  const tr = (sub, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    const k = `ch:${cid}:${sub}`;
    if (autoQueue) toQueue.push({ key: k, text: val });
    return getCachedTranslation(k, val, norm);
  };

  const next = translateChapterMetaObject(ch, { lang: norm, autoQueue });
  if (Array.isArray(ch.sections)) {
    next.sections = ch.sections.map((s, i) => (
      s && typeof s === 'object'
        ? {
            ...s,
            h: s.h ? tr(`sec${i}h`, s.h) : s.h,
            p: s.p ? tr(`sec${i}p`, s.p) : s.p,
          }
        : s
    ));
  }
  if (Array.isArray(ch.keyPoints)) {
    next.keyPoints = ch.keyPoints.map((kp, i) => tr(`kp${i}`, kp));
  }
  if (Array.isArray(ch.formulas)) {
    next.formulas = ch.formulas.map((f, i) => (
      f && typeof f === 'object'
        ? {
            ...f,
            name: f.name ? tr(`fn${i}`, f.name) : f.name,
            note: f.note ? tr(`fnt${i}`, f.note) : f.note,
          }
        : f
    ));
  }
  if (ch.example && typeof ch.example === 'object') {
    next.example = {
      ...ch.example,
      q: ch.example.q ? tr('exq', ch.example.q) : ch.example.q,
      steps: Array.isArray(ch.example.steps) ? ch.example.steps.map((st, i) => tr(`exs${i}`, st)) : ch.example.steps,
      a: ch.example.a ? tr('exa', ch.example.a) : ch.example.a,
      answer: ch.example.answer ? tr('exans', ch.example.answer) : ch.example.answer,
    };
  }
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
    palette: doc.palette && typeof doc.palette === 'object'
      ? { ...doc.palette, label: doc.palette.label ? tr('pal_lbl', doc.palette.label) : doc.palette.label }
      : doc.palette,
    pages: (doc.pages || []).map((pg, pi) => ({
      ...pg,
      tag: pg.tag ? tr(`p${pi}tag`, pg.tag) : pg.tag,
      sectionTag: pg.sectionTag ? tr(`p${pi}stag`, pg.sectionTag) : pg.sectionTag,
      heading: pg.heading ? tr(`p${pi}h`, pg.heading) : pg.heading,
      subtitle: pg.subtitle ? tr(`p${pi}sub`, pg.subtitle) : pg.subtitle,
      blocks: Array.isArray(pg.blocks)
        ? pg.blocks.map((blk, bi) => {
            if (!blk || typeof blk !== 'object') return blk;
            const b = { ...blk };
            const bp = `p${pi}b${bi}`;
            if (b.text) b.text = tr(`${bp}t`, b.text);
            if (b.name) b.name = tr(`${bp}n`, b.name);
            if (b.note) b.note = tr(`${bp}nt`, b.note);
            if (Array.isArray(b.items)) b.items = b.items.map((it, ii) => tr(`${bp}i${ii}`, it));
            if (Array.isArray(b.opts)) b.opts = b.opts.map((o, oi) => tr(`${bp}o${oi}`, o));
            return b;
          })
        : pg.blocks,
      sections: Array.isArray(pg.sections)
        ? pg.sections.map((sec, si) => {
            if (!sec || typeof sec !== 'object') return sec;
            const sp = `p${pi}s${si}`;
            return {
              ...sec,
              title: sec.title ? tr(`${sp}t`, sec.title) : sec.title,
              text: sec.text ? tr(`${sp}x`, sec.text) : sec.text,
              answer: sec.answer ? tr(`${sp}a`, sec.answer) : sec.answer,
              bullets: Array.isArray(sec.bullets) ? sec.bullets.map((b, bi) => tr(`${sp}b${bi}`, b)) : sec.bullets,
              steps: Array.isArray(sec.steps) ? sec.steps.map((st, sti) => tr(`${sp}st${sti}`, st)) : sec.steps,
              formulas: Array.isArray(sec.formulas)
                ? sec.formulas.map((f, fi) => (
                    f && typeof f === 'object'
                      ? { ...f, name: f.name ? tr(`${sp}fn${fi}`, f.name) : f.name }
                      : f
                  ))
                : sec.formulas,
            };
          })
        : pg.sections,
    })),
  };
  if (autoQueue && toQueue.length) queueTranslationItems(toQueue, norm);
  return next;
}

export function translateStoryObject(story, { prefix = 'story', lang = activeLangRef, autoQueue = true } = {}) {
  if (!story || typeof story !== 'object') return story;
  const norm = normalizeLangCode(lang);
  if (norm === 'id') return story;
  const toQueue = [];
  const tr = (sub, val) => {
    if (typeof val !== 'string' || !isTranslatableText(val)) return val;
    const k = `${prefix}:${sub}`;
    if (autoQueue) toQueue.push({ key: k, text: val });
    return getCachedTranslation(k, val, norm);
  };
  const next = {
    ...story,
    badge: story.badge ? tr('badge', story.badge) : story.badge,
    title: story.title ? tr('title', story.title) : story.title,
    fact: story.fact ? tr('fact', story.fact) : story.fact,
    econLink: story.econLink ? tr('econ', story.econLink) : story.econLink,
    lines: Array.isArray(story.lines)
      ? story.lines.map((ln, li) => {
          if (typeof ln === 'string') return tr(`l${li}`, ln);
          if (ln && typeof ln === 'object') {
            return { ...ln, text: ln.text ? tr(`l${li}`, ln.text) : ln.text };
          }
          return ln;
        })
      : story.lines,
  };
  if (autoQueue && toQueue.length) queueTranslationItems(toQueue, norm);
  return next;
}
