// Permanent-cache on-demand content translator for Web & Desktop (src/core/content-translator.js).
// Returns 0ms passthrough for Indonesian, 0ms localStorage hit for cached non-ID items,
// and lightweight non-blocking batched calls to /api/translate on cache misses.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CACHE_VERSION = 'v2';
  const STORAGE_PREFIX = 'ekopuncak_ct_v2_';
  const LEGACY_STORAGE_PREFIX = 'ekopuncak_ct_v1_';
  const MAX_ENTRIES_PER_LANG = 2200;
  const MAX_BATCH_ITEMS = 15;
  const MAX_BATCH_CHARS = 9500;
  const MAX_CONCURRENT_BATCHES = 2;
  const DRAIN_DEBOUNCE_MS = 25;
  const BATCH_GAP_MS = 120;
  const CLIENT_TIMEOUT_MS = 8500;
  const FAIL_COOLDOWN_MS = 12_000;
  const AUTH_RETRY_COOLDOWN_MS = 2500;

  const DESKTOP_API_ORIGIN = 'https://ekopuncak.vercel.app';
  const IS_DESKTOP_APP = Boolean(
    (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
    (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
  );
  const TRANSLATE_ENDPOINT = IS_DESKTOP_APP
    ? `${DESKTOP_API_ORIGIN}/api/translate`
    : '/api/translate';

  // Clean up legacy v1 cache once so previously cached untranslated fallbacks are purged
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LEGACY_STORAGE_PREFIX) === 0) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch (e) {}

  // Per-language in-memory caches: lang -> Map(cacheKey -> translatedText)
  const langCaches = new Map();
  const inFlightKeys = new Set();
  const failedAt = new Map();
  const pendingQueue = new Map(); // lang -> Map(cacheKey -> { cacheKey, text })
  const drainTimers = new Map();
  const activeWorkersByLang = new Map();
  const listeners = new Set();
  let activePendingCount = 0;
  let authRetryTimer = null;
  let inflightRefreshPromise = null;

  function hashText(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `h${(h >>> 0).toString(36)}_${s.length}`;
  }

  function normalizeLang(lang) {
    if (EK.i18n && typeof EK.i18n.normalizeCode === 'function') {
      return EK.i18n.normalizeCode(lang) || 'id';
    }
    const raw = String(lang || '').trim();
    return raw || 'id';
  }

  function getActiveLang() {
    if (EK.i18n && typeof EK.i18n.getLanguage === 'function') {
      return normalizeLang(EK.i18n.getLanguage());
    }
    return 'id';
  }

  function buildCacheKey(lang, itemId, text) {
    const safeId = itemId ? String(itemId).trim().slice(0, 96) : hashText(text);
    return `${CACHE_VERSION}:${lang}:${safeId}`;
  }

  function isTranslatableText(raw) {
    const s = String(raw ?? '').trim();
    if (s.length < 2) return false;
    // Skip pure numbers, XP counters, currency figures, percentages, years, and short codes
    if (/^[\s\d.,%+\-−×÷=<>≤≥≠()/Rp$€£¥:–—•·★☆✓✕?!#°]+(?:\s*(?:XP|KB|MB|ms|mdpl))?$/i.test(s)) return false;
    if (/^(?:EKO-[A-Z0-9-]+|UTBK-[A-Z0-9-]+|Q\d+|P\d+|D\d+|S\d+|E\d+|Pos\s*\d+|Lv\.?\s*\d+)$/i.test(s)) return false;
    return /[A-Za-zÀ-ÿ]/.test(s);
  }

  function getLangCache(lang) {
    let map = langCaches.get(lang);
    if (map) return map;
    map = new Map();
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${lang}`);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') {
          Object.entries(obj).forEach(([k, v]) => {
            if (typeof v === 'string' && v) map.set(k, v);
          });
        }
      }
    } catch (e) {}
    langCaches.set(lang, map);
    return map;
  }

  function persistLangCache(lang) {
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
      localStorage.setItem(`${STORAGE_PREFIX}${lang}`, JSON.stringify(obj));
    } catch (e) {
      // Trim aggressively if localStorage quota is tight
      try {
        const keys = Array.from(map.keys());
        const dropCount = Math.ceil(keys.length * 0.35);
        for (let i = 0; i < dropCount; i += 1) map.delete(keys[i]);
        const obj2 = {};
        map.forEach((v, k) => { obj2[k] = v; });
        localStorage.setItem(`${STORAGE_PREFIX}${lang}`, JSON.stringify(obj2));
      } catch (e2) {}
    }
  }

  function getCached(itemId, originalText, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    if (norm === 'id' || !orig || !isTranslatableText(orig)) return orig;
    const cache = getLangCache(norm);
    const ck = buildCacheKey(norm, itemId, orig);
    return cache.has(ck) ? cache.get(ck) : orig;
  }

  function hasCached(itemId, originalText, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    if (norm === 'id' || !orig || !isTranslatableText(orig)) return true;
    const cache = getLangCache(norm);
    return cache.has(buildCacheKey(norm, itemId, orig));
  }

  function readStoredSupabaseToken() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('ekopuncak-sb-auth');
        if (raw) {
          const parsed = JSON.parse(raw);
          const tok =
            (parsed && parsed.access_token) ||
            (parsed && parsed.currentSession && parsed.currentSession.access_token) ||
            '';
          const exp = Number(
            (parsed && parsed.expires_at) ||
              (parsed && parsed.currentSession && parsed.currentSession.expires_at) ||
              0
          );
          const nowSec = Math.floor(Date.now() / 1000);
          if (tok && (!exp || exp - nowSec > 10)) {
            return String(tok);
          }
        }
      }
    } catch (e) {}
    try {
      const dbSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : EK.session;
      if (dbSess && dbSess.accessToken) return String(dbSess.accessToken);
    } catch (e) {}
    return '';
  }

  async function getAuthBearer(forceRefresh = false) {
    try {
      const sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (sbClient && sbClient.auth) {
        let session = null;
        if (!forceRefresh && typeof sbClient.auth.getSession === 'function') {
          const { data } = await sbClient.auth.getSession();
          session = data && data.session ? data.session : null;
        }
        const nowSec = Math.floor(Date.now() / 1000);
        const expSec = Number((session && session.expires_at) || 0);
        const needsRefresh =
          forceRefresh || !session || !session.access_token || (expSec > 0 && expSec - nowSec <= 60);
        if (needsRefresh && typeof sbClient.auth.refreshSession === 'function') {
          try {
            if (!inflightRefreshPromise) {
              inflightRefreshPromise = sbClient.auth.refreshSession().finally(() => {
                inflightRefreshPromise = null;
              });
            }
            const { data: refData } = await inflightRefreshPromise;
            if (refData && refData.session && refData.session.access_token) {
              return refData.session.access_token;
            }
          } catch (e) {}
        }
        if (session && session.access_token) {
          return session.access_token;
        }
      }
    } catch (e) {}

    if (!forceRefresh) {
      return readStoredSupabaseToken();
    }
    return '';
  }

  function canCallTranslateApi() {
    if (typeof fetch !== 'function') return false;
    if (typeof window === 'undefined' || !window.location) return false;
    if (/^https?:/i.test(window.location.protocol)) return true;
    return IS_DESKTOP_APP && /^https:\/\//i.test(TRANSLATE_ENDPOINT);
  }

  function notifyListeners(detail) {
    listeners.forEach((fn) => {
      try {
        fn(detail);
      } catch (e) {}
    });
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('eko:content-translated', { detail }));
      }
    } catch (e) {}
  }

  function onUpdate(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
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

  async function sendBatch(lang, batchItems) {
    if (!batchItems.length || !canCallTranslateApi()) return { ok: false, reason: 'disabled' };
    let token = await getAuthBearer(false);
    if (!token) return { ok: false, reason: 'no_auth' };

    try {
      let res = await postTranslateRequest(lang, batchItems, token);

      if (res.status === 401) {
        const refreshed = await getAuthBearer(true);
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
        return { ok: false, status: res.status, retryAfter, reason: `http_${res.status}` };
      }

      const data = await res.json().catch(() => null);
      if (!data || !data.ok || !data.translations || typeof data.translations !== 'object') {
        return { ok: false, reason: 'bad_json' };
      }

      const untranslatedSet = new Set(Array.isArray(data.untranslatedKeys) ? data.untranslatedKeys : []);
      const cache = getLangCache(lang);
      const updatedKeys = [];
      batchItems.forEach((it) => {
        if (untranslatedSet.has(it.cacheKey)) return;
        const trVal = data.translations[it.cacheKey];
        if (typeof trVal === 'string' && trVal.trim()) {
          cache.set(it.cacheKey, trVal.trim());
          updatedKeys.push(it.cacheKey);
        }
      });

      if (updatedKeys.length > 0) {
        persistLangCache(lang);
        notifyListeners({ lang, count: updatedKeys.length, keys: updatedKeys });
      }
      return { ok: updatedKeys.length > 0, updatedCount: updatedKeys.length, untranslatedSet };
    } catch (e) {
      return { ok: false, reason: 'network' };
    }
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function popNextBatch(lang) {
    const qMap = pendingQueue.get(lang);
    if (!qMap || qMap.size === 0) return [];
    const cache = getLangCache(lang);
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
      if (getActiveLang() !== lang) return;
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
      let firstBatch = true;
      while (true) {
        if (getActiveLang() !== lang) {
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
        notifyListeners({ lang, translating: activePendingCount > 0, pending: activePendingCount, doneBatch: true });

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

  function queueItems(items, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !Array.isArray(items) || !items.length) return 0;

    const cache = getLangCache(norm);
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

  function flushPending() {
    failedAt.clear();
    const lang = getActiveLang();
    if (lang === 'id') return;
    const qMap = pendingQueue.get(lang);
    if (qMap && qMap.size > 0) {
      startLangWorkers(lang);
    } else {
      notifyListeners({ lang, retryReady: true });
    }
  }

  function isTranslating() {
    return activePendingCount > 0;
  }

  function getText(itemId, originalText, { lang = getActiveLang(), showOriginal = false, autoQueue = true } = {}) {
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id' || !isTranslatableText(orig)) return orig;
    if (hasCached(itemId, orig, norm)) {
      return getCached(itemId, orig, norm);
    }
    if (autoQueue) {
      queueItems([{ key: itemId, text: orig }], norm);
    }
    return orig;
  }

  // Media translation helper (translates titles, captions, headers, and text labels while keeping numbers intact)
  function collectAndTransformMedia(mediaInput, prefix, lang, queueOut, applyOnly) {
    if (!mediaInput) return mediaInput;
    const isArr = Array.isArray(mediaInput);
    const list = isArr ? mediaInput : [mediaInput];

    const trField = (id, val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      if (queueOut) queueOut.push({ key: id, text: val });
      return applyOnly ? getCached(id, val, lang) : val;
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
        next.rows = next.rows.map((row, ri) => {
          if (!Array.isArray(row)) return row;
          return row.map((cell, ci) => trField(`${mp}:r${ri}c${ci}`, cell));
        });
      }
      if (next.data && typeof next.data === 'object') {
        const d = { ...next.data };
        ['xLabel', 'yLabel', 'policyLabel', 'instrument', 'channel', 'impact', 'note'].forEach((f) => {
          if (d[f]) d[f] = trField(`${mp}:d:${f}`, d[f]);
        });
        if (Array.isArray(d.labels)) {
          d.labels = d.labels.map((l, li) => trField(`${mp}:dl${li}`, l));
        }
        if (Array.isArray(d.steps)) {
          d.steps = d.steps.map((st, si) => trField(`${mp}:ds${si}`, st));
        }
        next.data = d;
      }
      if (next.config && typeof next.config === 'object') {
        const cfg = { ...next.config };
        ['xLabel', 'yLabel', 'policyLabel', 'note'].forEach((f) => {
          if (cfg[f]) cfg[f] = trField(`${mp}:c:${f}`, cfg[f]);
        });
        if (Array.isArray(cfg.labels)) {
          cfg.labels = cfg.labels.map((l, li) => trField(`${mp}:cl${li}`, l));
        }
        if (Array.isArray(cfg.bars)) {
          cfg.bars = cfg.bars.map((b, bi) => (b && b.label ? { ...b, label: trField(`${mp}:cb${bi}`, b.label) } : b));
        }
        if (Array.isArray(cfg.series)) {
          cfg.series = cfg.series.map((s, si) => (s && s.name ? { ...s, name: trField(`${mp}:cs${si}`, s.name) } : s));
        }
        if (Array.isArray(cfg.slices)) {
          cfg.slices = cfg.slices.map((s, si) => (s && s.label ? { ...s, label: trField(`${mp}:cp${si}`, s.label) } : s));
        }
        if (Array.isArray(cfg.curves)) {
          cfg.curves = cfg.curves.map((cv, ci) => (cv && cv.name ? { ...cv, name: trField(`${mp}:cc${ci}`, cv.name) } : cv));
        }
        next.config = cfg;
      }
      if (Array.isArray(next.nodes)) {
        next.nodes = next.nodes.map((nd, ni) => {
          if (!nd || typeof nd !== 'object') return nd;
          return {
            ...nd,
            label: nd.label ? trField(`${mp}:nl${ni}`, nd.label) : nd.label,
            sub: nd.sub ? trField(`${mp}:ns${ni}`, nd.sub) : nd.sub,
          };
        });
      }
      if (Array.isArray(next.edges)) {
        next.edges = next.edges.map((ed, ei) => {
          if (!ed || typeof ed !== 'object') return ed;
          return ed.label ? { ...ed, label: trField(`${mp}:el${ei}`, ed.label) } : ed;
        });
      }
      return next;
    });

    return isArr ? mapped : mapped[0];
  }

  function translateQuestion(qObj, { lang = getActiveLang(), showOriginal = false, autoQueue = true } = {}) {
    if (!qObj || typeof qObj !== 'object') return qObj;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return qObj;

    const qId = String(qObj.id || `${qObj.subchapterCode || qObj.subchapter_code || 'q'}_${qObj.questionIndex || hashText(qObj.prompt || qObj.stem || qObj.q || '')}`);
    const prefix = `q:${qId}`;
    const toQueue = [];

    const tr = (subKey, val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      const fullKey = `${prefix}:${subKey}`;
      if (autoQueue) toQueue.push({ key: fullKey, text: val });
      return getCached(fullKey, val, norm);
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

    if (qObj.formulaHint) {
      next.formulaHint = tr('fh', qObj.formulaHint);
    }

    if (Array.isArray(qObj.solution)) {
      next.solution = qObj.solution.map((step, si) => tr(`s${si}`, step));
    } else if (typeof qObj.solution === 'string' && qObj.solution) {
      next.solution = tr('sol', qObj.solution);
    }
    if (typeof qObj.explanation === 'string' && qObj.explanation) {
      next.explanation = tr('exp', qObj.explanation);
    }
    if (typeof qObj.exp === 'string' && qObj.exp) {
      next.exp = tr('exp', qObj.exp);
    }
    if (Array.isArray(qObj.steps)) {
      next.steps = qObj.steps.map((st, si) => tr(`st${si}`, st));
    }

    if (Array.isArray(qObj.statements)) {
      next.statements = qObj.statements.map((st, si) => {
        if (!st || typeof st !== 'object') return st;
        return {
          ...st,
          text: st.text ? tr(`tf${si}`, st.text) : st.text,
          explanation: st.explanation ? tr(`tfe${si}`, st.explanation) : st.explanation,
        };
      });
    }

    if (qObj.media) {
      next.media = collectAndTransformMedia(qObj.media, `${prefix}:med`, norm, autoQueue ? toQueue : null, true);
    }
    if (qObj.stimulus_media) {
      next.stimulus_media = collectAndTransformMedia(qObj.stimulus_media, `${prefix}:smed`, norm, autoQueue ? toQueue : null, true);
    }

    let missing = 0;
    if (autoQueue && toQueue.length) {
      missing = queueItems(toQueue, norm);
    }
    const cache = getLangCache(norm);
    const hasPending = toQueue.some((it) => {
      if (!isTranslatableText(it.text)) return false;
      const ck = buildCacheKey(norm, it.key, it.text.trim());
      return !cache.has(ck) && inFlightKeys.has(ck);
    });
    next._translating = hasPending || missing > 0;
    return next;
  }

  function translateChapterMeta(ch, { lang = getActiveLang(), autoQueue = true } = {}) {
    if (!ch || typeof ch !== 'object') return ch;
    const norm = normalizeLang(lang);
    if (norm === 'id') return ch;
    const cid = String(ch.id || `ch_${ch.kelas || 10}_${ch.no || 1}`);
    const toQueue = [];
    const tr = (sub, val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      const k = `ch:${cid}:${sub}`;
      if (autoQueue) toQueue.push({ key: k, text: val });
      return getCached(k, val, norm);
    };
    const next = {
      ...ch,
      title: ch.title ? tr('title', ch.title) : ch.title,
      subtitle: ch.subtitle ? tr('sub', ch.subtitle) : ch.subtitle,
      summary: ch.summary ? tr('sum', ch.summary) : ch.summary,
    };
    if (Array.isArray(ch.subtopics)) {
      next.subtopics = ch.subtopics.map((s, i) => tr(`st${i}`, s));
    }
    if (Array.isArray(ch.tags)) {
      next.tags = ch.tags.map((s, i) => tr(`tg${i}`, s));
    }
    if (Array.isArray(ch.videos)) {
      next.videos = ch.videos.map((v, i) => {
        if (!v || typeof v !== 'object') return v;
        const vidKey = String(v.id || `v${i}`).slice(0, 32);
        return {
          ...v,
          title: v.title ? tr(`vid_${vidKey}_t`, v.title) : v.title,
          focus: v.focus ? tr(`vid_${vidKey}_f`, v.focus) : v.focus,
        };
      });
    }
    if (autoQueue && toQueue.length) queueItems(toQueue, norm);
    return next;
  }

  function stripSimpleHtml(html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .trim();
  }

  function translateChapterFull(ch, { lang = getActiveLang(), showOriginal = false, autoQueue = true } = {}) {
    if (!ch || typeof ch !== 'object') return ch;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return ch;
    const cid = String(ch.id || `ch_${ch.kelas || 10}_${ch.no || 1}`);
    const toQueue = [];
    const tr = (sub, val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      const k = `ch:${cid}:${sub}`;
      if (autoQueue) toQueue.push({ key: k, text: val });
      return getCached(k, val, norm);
    };

    const next = translateChapterMeta(ch, { lang: norm, autoQueue });
    if (Array.isArray(ch.sections)) {
      next.sections = ch.sections.map((s, i) => {
        const plainP = stripSimpleHtml(s.p || '');
        const trP = tr(`sec${i}p`, plainP);
        const isTranslated = trP !== plainP;
        return {
          ...s,
          h: s.h ? tr(`sec${i}h`, s.h) : s.h,
          p: isTranslated ? trP : s.p,
          _plainTranslated: isTranslated,
        };
      });
    }
    if (Array.isArray(ch.keyPoints)) {
      next.keyPoints = ch.keyPoints.map((kp, i) => tr(`kp${i}`, kp));
    }
    if (Array.isArray(ch.formulas)) {
      next.formulas = ch.formulas.map((f, i) => ({
        ...f,
        name: f.name ? tr(`fn${i}`, f.name) : f.name,
        note: f.note ? tr(`fnt${i}`, f.note) : f.note,
      }));
    }
    if (ch.example && typeof ch.example === 'object') {
      next.example = {
        ...ch.example,
        q: ch.example.q ? tr('exq', ch.example.q) : ch.example.q,
        steps: Array.isArray(ch.example.steps) ? ch.example.steps.map((st, i) => tr(`exs${i}`, st)) : ch.example.steps,
        a: ch.example.a ? tr('exa', ch.example.a) : ch.example.a,
      };
    }
    if (autoQueue && toQueue.length) queueItems(toQueue, norm);
    return next;
  }

  function translatePdfDocument(doc, { lang = getActiveLang(), showOriginal = false, autoQueue = true } = {}) {
    if (!doc || typeof doc !== 'object') return doc;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return doc;

    const did = String(doc.id || `${doc.chapterId || 'doc'}_${doc.type || 'cs'}`);
    const toQueue = [];
    const tr = (sub, val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      const k = `pdf:${did}:${sub}`;
      if (autoQueue) toQueue.push({ key: k, text: val });
      return getCached(k, val, norm);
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
          if (b.html && b.text && b.text !== blk.text) delete b.html;
          if (b.name) b.name = tr(`${bp}n`, b.name);
          if (b.note) b.note = tr(`${bp}nt`, b.note);
          if (Array.isArray(b.items)) b.items = b.items.map((it, ii) => tr(`${bp}i${ii}`, it));
          if (Array.isArray(b.opts)) b.opts = b.opts.map((o, oi) => tr(`${bp}o${oi}`, o));
          return b;
        }),
      })),
    };

    if (autoQueue && toQueue.length) queueItems(toQueue, norm);
    const cache = getLangCache(norm);
    next._translating = toQueue.some((it) => {
      if (!isTranslatableText(it.text)) return false;
      const ck = buildCacheKey(norm, it.key, it.text.trim());
      return !cache.has(ck) && inFlightKeys.has(ck);
    });
    return next;
  }

  function clearCache(lang = null) {
    if (lang) {
      const norm = normalizeLang(lang);
      langCaches.delete(norm);
      try { localStorage.removeItem(`${STORAGE_PREFIX}${norm}`); } catch (e) {}
      return;
    }
    langCaches.clear();
    try {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(STORAGE_PREFIX) === 0) localStorage.removeItem(k);
      }
    } catch (e) {}
  }

  if (EK.i18n && typeof EK.i18n.onChange === 'function') {
    EK.i18n.onChange((meta) => {
      const nextLang = normalizeLang(meta && meta.code ? meta.code : getActiveLang());
      failedAt.clear();
      pendingQueue.forEach((_, qLang) => {
        if (qLang !== nextLang) releaseQueuedLang(qLang);
      });
    });
  }

  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        flushPending();
      });
    }
  } catch (e) {}

  EK.contentTranslator = {
    CACHE_VERSION,
    TRANSLATE_ENDPOINT,
    isTranslatableText,
    getCached,
    hasCached,
    getText,
    queueItems,
    flushPending,
    isTranslating,
    onUpdate,
    translateQuestion,
    translateChapterMeta,
    translateChapterFull,
    translatePdfDocument,
    clearCache,
  };
})();
