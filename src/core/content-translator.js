// Permanent-cache on-demand content translator and targeted DOM sweep for Web & Desktop.
// Returns 0ms passthrough/restore for Indonesian, 0ms localStorage hit for cached non-ID items,
// and lightweight non-blocking batched calls to /api/translate on cache misses.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CACHE_VERSION = 'v3';
  const STORAGE_PREFIX = 'ekopuncak_ct_v3_';
  const LEGACY_STORAGE_PREFIXES = ['ekopuncak_ct_v1_', 'ekopuncak_ct_v2_'];
  const MAX_ENTRIES_PER_LANG = 3000;
  const MAX_BATCH_ITEMS = 28;
  const MAX_BATCH_CHARS = 7200;
  const MAX_CONCURRENT_BATCHES = 2;
  const DRAIN_DEBOUNCE_MS = 120;
  const DOM_DEBOUNCE_MS = 120;
  const BATCH_GAP_MS = 150;
  const CLIENT_TIMEOUT_MS = 12000;
  const FAIL_COOLDOWN_MS = 10_000;
  const AUTH_RETRY_COOLDOWN_MS = 2000;
  const MAX_AUTH_RETRIES = 4;

  const DESKTOP_API_ORIGIN = 'https://ekopuncak.vercel.app';
  const IS_DESKTOP_APP = Boolean(
    (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
    (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
  );
  const TRANSLATE_ENDPOINT = IS_DESKTOP_APP
    ? `${DESKTOP_API_ORIGIN}/api/translate`
    : '/api/translate';

  // Purge legacy v1/v2 caches so stale or partial entries never pollute v3
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && LEGACY_STORAGE_PREFIXES.some((p) => k.indexOf(p) === 0)) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch (e) {}

  const langCaches = new Map();
  const translatedOutputsByLang = new Map();
  const inFlightKeys = new Set();
  const failedAt = new Map();
  const pendingQueue = new Map();
  const drainTimers = new Map();
  const activeWorkersByLang = new Map();
  const listeners = new Set();
  const warnThrottle = new Map();

  // Targeted DOM sweep state
  const domNodeMeta = new WeakMap(); // TextNode -> { origText, origTrim, leadWs, trailWs, appliedLang, cacheKey }
  const domNodesByKey = new Map(); // cacheKey -> Set<TextNode>
  const trackedDomNodes = new Set(); // live TextNodes modified by DOM sweep (pruned when disconnected)
  let domSweepTimer = null;
  let pendingDomRoots = new Set();
  let isApplyingDom = false;
  let activePendingCount = 0;
  let authRetryTimer = null;
  let authRetryCount = 0;
  let inflightRefreshPromise = null;
  let observersAttached = false;

  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'KBD', 'SAMP',
    'INPUT', 'TEXTAREA', 'SELECT', 'OPTION', 'IFRAME', 'CANVAS',
    'AUDIO', 'VIDEO', 'TEMPLATE', 'HEAD', 'TITLE', 'META', 'LINK',
  ]);

  const BRAND_OR_CODE_SKIP_RE = /^(?:EkoPuncak|EkoTutor(?:\s+AI)?|Kemendikbudristek|YouTube|PDF|HOTS|LOTS|MOTS|SNBT|UTBK(?:-SNBT)?|TKA|IRT|XP|SFX|BGM(?:\s+\d+%)?|RTK|RTP|OJK|APBN|APBD|PDB|PNB|HPP|SHU|PPh|PBB|IHK|BEP|POAC|FIFO|LIFO|BUMN|BUMD|BUMS|QRIS|BI-RTGS|IPO|BEI|AI|A|B|C|D|E|O₂|O2|v\d+(?:\.\d+)*)$/i;

  const NON_LATIN_SCRIPT_RE = {
    ja: /[\u3040-\u30FF\u4E00-\u9FFF]/,
    ko: /[\uAC00-\uD7AF\u1100-\u11FF]/,
    zh: /[\u4E00-\u9FFF]/,
    th: /[\u0E00-\u0E7F]/,
    hi: /[\u0900-\u097F]/,
    ar: /[\u0600-\u06FF]/,
    ru: /[\u0400-\u04FF]/,
  };

  function warnThrottled(tag, msg) {
    const now = Date.now();
    const prev = warnThrottle.get(tag) || 0;
    if (now - prev < 4000) return;
    warnThrottle.set(tag, now);
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(`[ContentTranslator] ${msg}`);
    }
  }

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
    if (BRAND_OR_CODE_SKIP_RE.test(s)) return false;
    // Skip URLs and emails
    if (/^(?:https?:\/\/|mailto:|www\.)\S+$/i.test(s)) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
    // Skip pure numbers, XP counters, currency figures, percentages, timers, fractions, and symbols
    if (/^[\s\d.,%+\-−×÷=<>≤≥≠()/Rp$€£¥:–—•·★☆✓✕×?!#°…|]+(?:\s*(?:XP|KB|MB|GB|ms|mdpl|pts|jt|rb|M|T|PDF))?$/i.test(s)) return false;
    // Skip syllabus/question/level codes
    if (/^(?:\(?\d{2}\.\d{2}\.\d{2}\)?|EKO-[A-Z0-9-]+|UTBK-[A-Z0-9-]+|ISBN[\s\d-]+|No\.?\s*\d+(?:\/\d+)?|Q\d+|P\d+|D\d+|S\d+|E\d+|Pos\s*\d+|Lv\.?\s*\d+|Level\s*\d+(?:\s*→\s*\d+)?)$/i.test(s)) return false;
    return /[A-Za-zÀ-ÿ]/.test(s);
  }

  function recordTranslatedOutput(lang, text) {
    if (!text || lang === 'id') return;
    let set = translatedOutputsByLang.get(lang);
    if (!set) {
      set = new Set();
      translatedOutputsByLang.set(lang, set);
    }
    if (set.size > MAX_ENTRIES_PER_LANG * 2) {
      const first = set.values().next().value;
      if (first !== undefined) set.delete(first);
    }
    set.add(String(text).trim());
  }

  function getLangCache(lang) {
    let map = langCaches.get(lang);
    if (map) return map;
    map = new Map();
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(`${STORAGE_PREFIX}${lang}`) : null;
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') {
          Object.entries(obj).forEach(([k, v]) => {
            if (typeof v === 'string' && v) {
              map.set(k, v);
              recordTranslatedOutput(lang, v);
            }
          });
        }
      }
    } catch (e) {}
    langCaches.set(lang, map);
    return map;
  }

  function persistLangCache(lang) {
    const map = langCaches.get(lang);
    if (!map || typeof localStorage === 'undefined') return;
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
    if (cache.has(ck)) return cache.get(ck);
    const domCk = buildCacheKey(norm, `dom:${hashText(orig.trim())}`, orig.trim());
    if (cache.has(domCk)) return cache.get(domCk);
    return orig;
  }

  function hasCached(itemId, originalText, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    if (norm === 'id' || !orig || !isTranslatableText(orig)) return true;
    const cache = getLangCache(norm);
    if (cache.has(buildCacheKey(norm, itemId, orig))) return true;
    return cache.has(buildCacheKey(norm, `dom:${hashText(orig.trim())}`, orig.trim()));
  }

  function decodeJwtExp(token) {
    try {
      const parts = String(token || '').split('.');
      if (parts.length !== 3) return 0;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const raw = typeof atob === 'function'
        ? atob(b64 + pad)
        : (typeof Buffer !== 'undefined' ? Buffer.from(b64 + pad, 'base64').toString('utf8') : '');
      if (!raw) return 0;
      const payload = JSON.parse(raw);
      return Number(payload && payload.exp) || 0;
    } catch (e) {
      return 0;
    }
  }

  function isJwtExpired(token, skewSec = 30) {
    const exp = decodeJwtExp(token);
    if (!exp) return false;
    return exp - Math.floor(Date.now() / 1000) <= skewSec;
  }

  function readStoredSbAuthRecord() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem('ekopuncak-sb-auth');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const sess = parsed.currentSession && typeof parsed.currentSession === 'object' ? parsed.currentSession : parsed;
      return {
        raw: parsed,
        accessToken: String(sess.access_token || '').trim(),
        refreshToken: String(sess.refresh_token || '').trim(),
        expiresAt: Number(sess.expires_at || 0),
      };
    } catch (e) {
      return null;
    }
  }

  async function refreshSupabaseTokenViaRest(refreshToken) {
    if (!refreshToken || typeof fetch !== 'function') return '';
    const cfg = EK.SUPABASE_CONFIG;
    const baseUrl = cfg && cfg.SUPABASE_URL ? String(cfg.SUPABASE_URL).replace(/\/+$/, '') : '';
    const anonKey = cfg && cfg.SUPABASE_ANON_KEY ? String(cfg.SUPABASE_ANON_KEY) : '';
    if (!baseUrl || !anonKey) return '';
    try {
      const res = await fetch(`${baseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) return '';
      const data = await res.json().catch(() => null);
      const nextTok = data && data.access_token ? String(data.access_token).trim() : '';
      if (!nextTok) return '';
      try {
        if (typeof localStorage !== 'undefined') {
          const prev = readStoredSbAuthRecord();
          const merged = {
            ...(prev && prev.raw ? prev.raw : {}),
            access_token: nextTok,
            refresh_token: data.refresh_token || refreshToken,
            expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + (Number(data.expires_in) || 3600)),
          };
          localStorage.setItem('ekopuncak-sb-auth', JSON.stringify(merged));
        }
      } catch (e) {}
      return nextTok;
    } catch (e) {
      return '';
    }
  }

  function readStoredSupabaseToken() {
    const nowSec = Math.floor(Date.now() / 1000);
    const rec = readStoredSbAuthRecord();
    if (rec && rec.accessToken) {
      const expOk = (!rec.expiresAt || rec.expiresAt - nowSec > 20) && !isJwtExpired(rec.accessToken, 20);
      if (expOk) return rec.accessToken;
    }
    try {
      const dbSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : EK.session;
      const sessTok = dbSess && dbSess.accessToken ? String(dbSess.accessToken).trim() : '';
      if (sessTok && !isJwtExpired(sessTok, 20)) return sessTok;
    } catch (e) {}
    return '';
  }

  async function waitForSupabaseClientBrief(maxMs = 900) {
    let sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
    if (sbClient && sbClient.auth) return sbClient;
    const deadline = Date.now() + maxMs;
    while (Date.now() < deadline) {
      await delay(120);
      sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (sbClient && sbClient.auth) return sbClient;
    }
    return null;
  }

  // Matches src/config/ai-config.js getValidAccessToken() with resilient boot & REST refresh fallback.
  async function getAuthBearer(forceRefresh = false) {
    try {
      let sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (!sbClient && !forceRefresh) {
        const fastStored = readStoredSupabaseToken();
        if (fastStored) return fastStored;
        sbClient = await waitForSupabaseClientBrief(900);
      } else if (!sbClient && forceRefresh) {
        sbClient = await waitForSupabaseClientBrief(600);
      }

      if (sbClient && sbClient.auth) {
        let session = null;
        if (!forceRefresh && typeof sbClient.auth.getSession === 'function') {
          const { data } = await sbClient.auth.getSession();
          session = data && data.session ? data.session : null;
        }
        const nowSec = Math.floor(Date.now() / 1000);
        const expSec = Number((session && session.expires_at) || 0);
        const needsRefresh =
          forceRefresh ||
          !session ||
          !session.access_token ||
          (expSec > 0 && expSec - nowSec <= 60) ||
          isJwtExpired(session && session.access_token, 45);

        if (needsRefresh && typeof sbClient.auth.refreshSession === 'function') {
          try {
            if (!inflightRefreshPromise) {
              inflightRefreshPromise = sbClient.auth.refreshSession().finally(() => {
                inflightRefreshPromise = null;
              });
            }
            const { data: refData } = await inflightRefreshPromise;
            if (refData && refData.session && refData.session.access_token) {
              return String(refData.session.access_token).trim();
            }
          } catch (e) {}
        }
        if (session && session.access_token && !isJwtExpired(session.access_token, 10)) {
          return String(session.access_token).trim();
        }
      }
    } catch (e) {}

    if (!forceRefresh) {
      const stored = readStoredSupabaseToken();
      if (stored) return stored;
    }

    const rec = readStoredSbAuthRecord();
    if (rec && rec.refreshToken) {
      const refreshed = await refreshSupabaseTokenViaRest(rec.refreshToken);
      if (refreshed) return refreshed;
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

  function applyDomUpdatesForKeys(lang, updatedKeys) {
    if (!updatedKeys || !updatedKeys.length || getActiveLang() !== lang) return;
    const cache = getLangCache(lang);
    isApplyingDom = true;
    try {
      for (let i = 0; i < updatedKeys.length; i += 1) {
        const ck = updatedKeys[i];
        const trVal = cache.get(ck);
        if (!trVal) continue;
        const nodes = domNodesByKey.get(ck);
        if (!nodes || !nodes.size) continue;
        nodes.forEach((node) => {
          if (!node || node.isConnected === false) {
            nodes.delete(node);
            trackedDomNodes.delete(node);
            return;
          }
          const meta = domNodeMeta.get(node);
          if (!meta) return;
          node.nodeValue = `${meta.leadWs}${trVal}${meta.trailWs}`;
          meta.appliedLang = lang;
          trackedDomNodes.add(node);
        });
        if (!nodes.size) domNodesByKey.delete(ck);
      }
    } finally {
      isApplyingDom = false;
    }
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
    if (!batchItems.length) return { ok: false, reason: 'empty' };
    if (!canCallTranslateApi()) {
      warnThrottled('disabled', `API disabled for protocol=${(window.location && window.location.protocol) || 'unknown'}`);
      return { ok: false, reason: 'disabled' };
    }
    let token = await getAuthBearer(false);
    if (!token) {
      warnThrottled('no_auth', `No valid Supabase JWT available yet for targetLang=${lang} (items=${batchItems.length}). Will retry when auth is ready.`);
      return { ok: false, reason: 'no_auth' };
    }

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
        let errDetail = '';
        try {
          const errJson = await res.json();
          errDetail = errJson && errJson.error ? ` (${String(errJson.error).slice(0, 120)})` : '';
        } catch (e) {}
        warnThrottled(
          `http_${res.status}`,
          `POST ${TRANSLATE_ENDPOINT} failed status=${res.status} lang=${lang} items=${batchItems.length}${errDetail}`
        );
        return { ok: false, status: res.status, retryAfter, reason: `http_${res.status}` };
      }

      const data = await res.json().catch(() => null);
      if (!data || !data.ok || !data.translations || typeof data.translations !== 'object') {
        warnThrottled('bad_json', `Invalid JSON payload returned by ${TRANSLATE_ENDPOINT} for lang=${lang}`);
        return { ok: false, reason: 'bad_json' };
      }

      authRetryCount = 0;
      const untranslatedSet = new Set(Array.isArray(data.untranslatedKeys) ? data.untranslatedKeys : []);
      const cache = getLangCache(lang);
      const updatedKeys = [];
      batchItems.forEach((it) => {
        if (untranslatedSet.has(it.cacheKey)) return;
        const trVal = data.translations[it.cacheKey];
        if (typeof trVal === 'string' && trVal.trim()) {
          const clean = trVal.trim();
          cache.set(it.cacheKey, clean);
          recordTranslatedOutput(lang, clean);
          updatedKeys.push(it.cacheKey);
        }
      });

      if (updatedKeys.length > 0) {
        persistLangCache(lang);
        applyDomUpdatesForKeys(lang, updatedKeys);
        notifyListeners({ lang, count: updatedKeys.length, keys: updatedKeys });
      } else if (untranslatedSet.size > 0) {
        warnThrottled('all_untranslated', `Server returned 0 validated translations for lang=${lang} (items=${batchItems.length})`);
      }
      return { ok: updatedKeys.length > 0, updatedCount: updatedKeys.length, untranslatedSet };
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
    const cache = getLangCache(lang);
    const batch = [];
    let batchChars = 0;

    for (const [ck, entry] of qMap.entries()) {
      if (cache.has(ck)) {
        qMap.delete(ck);
        inFlightKeys.delete(ck);
        applyDomUpdatesForKeys(lang, [ck]);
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
    if (authRetryTimer || authRetryCount >= MAX_AUTH_RETRIES) return;
    authRetryCount += 1;
    const waitMs = AUTH_RETRY_COOLDOWN_MS * authRetryCount;
    authRetryTimer = setTimeout(() => {
      authRetryTimer = null;
      if (getActiveLang() !== lang) return;
      failedAt.clear();
      notifyListeners({ lang, retryReady: true });
      translateActiveViewDom();
    }, waitMs);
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
          if (res.reason === 'no_auth' || res.status === 401) {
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
    authRetryCount = 0;
    const lang = getActiveLang();
    if (lang === 'id') return;
    const qMap = pendingQueue.get(lang);
    if (qMap && qMap.size > 0) {
      startLangWorkers(lang);
    } else {
      notifyListeners({ lang, retryReady: true });
    }
    scheduleDomTranslate();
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

  // Targeted DOM translation sweep for #view / #view-container and active modals in #modalRoot.
  function getDefaultSweepRoots() {
    if (typeof document === 'undefined' || typeof document.getElementById !== 'function') return [];
    const roots = [];
    const viewContainer = document.getElementById('view-container');
    const viewMain = document.getElementById('view');
    const modalRoot = document.getElementById('modalRoot');
    if (viewContainer) roots.push(viewContainer);
    if (viewMain && viewMain !== viewContainer) roots.push(viewMain);
    if (modalRoot) roots.push(modalRoot);
    return roots;
  }

  function hasNoTranslateAncestor(el, stopRoot) {
    let cur = el;
    while (cur && cur !== stopRoot) {
      if (cur.nodeType === 1) {
        const tag = String(cur.tagName || '').toUpperCase();
        if (SKIP_TAGS.has(tag)) return true;
        if (typeof cur.getAttribute === 'function') {
          if (cur.getAttribute('data-no-translate') === 'true') return true;
          if (cur.getAttribute('data-i18n')) return true;
          if (cur.getAttribute('aria-hidden') === 'true') return true;
          if (tag === 'I' && cur.getAttribute('data-lucide')) return true;
        }
        const cls = typeof cur.className === 'string' ? cur.className : (cur.className && cur.className.baseVal) || '';
        if (/\blucide\b/.test(cls)) return true;
        if (tag === 'SVG') {
          // Allow SVG <text>/<tspan> inside data charts/diagrams; skip pure UI icon SVGs
          const parentTag = String((el && el.tagName) || '').toUpperCase();
          if (parentTag !== 'TEXT' && parentTag !== 'TSPAN') return true;
        }
      }
      cur = cur.parentNode;
    }
    if (stopRoot && stopRoot.nodeType === 1 && typeof stopRoot.getAttribute === 'function') {
      if (stopRoot.getAttribute('data-no-translate') === 'true') return true;
    }
    return false;
  }

  function isAlreadyKnownTargetOutput(trimmed, lang) {
    if (!trimmed || lang === 'id') return false;
    if (EK.i18n && typeof EK.i18n.isKnownUiOutput === 'function' && EK.i18n.isKnownUiOutput(trimmed, lang)) {
      return true;
    }
    const trSet = translatedOutputsByLang.get(lang);
    if (trSet && trSet.has(trimmed)) return true;

    // Check compound UI labels joined by middot/bullet/pipe where every text segment is already known UI output
    if (/[·•|]/.test(trimmed)) {
      const segs = trimmed.split(/\s*[·•|]\s*/).filter(Boolean);
      if (segs.length > 1 && segs.every((seg) => !isTranslatableText(seg) || (EK.i18n && EK.i18n.isKnownUiOutput && EK.i18n.isKnownUiOutput(seg, lang)) || (trSet && trSet.has(seg)))) {
        return true;
      }
    }

    // For non-Latin scripts, skip text that is already in the target script with no Indonesian phrases
    const scriptRe = NON_LATIN_SCRIPT_RE[lang];
    if (scriptRe && scriptRe.test(trimmed)) {
      const latinWords = trimmed.match(/[A-Za-zÀ-ÿ]{3,}/g) || [];
      if (latinWords.length === 0) return true;
      const nonAcronymLatin = latinWords.filter((w) => !/^(?:XP|PDF|HOTS|LOTS|MOTS|UTBK|SNBT|TKA|OJK|APBN|APBD|PDB|PNB|HPP|SHU|PPh|PBB|IHK|BEP|RTK|RTP|Rp|AI|IRT|BGM|SFX|ISBN|YouTube|EkoPuncak|EkoTutor|Kemendikbudristek)$/i.test(w));
      if (nonAcronymLatin.length === 0) return true;
    }
    return false;
  }

  function collectTextNodes(rootEl, out = []) {
    if (!rootEl) return out;
    const stack = [rootEl];
    while (stack.length) {
      const cur = stack.pop();
      if (!cur) continue;
      if (cur.nodeType === 3) {
        out.push(cur);
        continue;
      }
      if (cur.nodeType === 1) {
        const tag = String(cur.tagName || '').toUpperCase();
        if (SKIP_TAGS.has(tag)) continue;
        if (typeof cur.getAttribute === 'function') {
          if (cur.getAttribute('data-no-translate') === 'true') continue;
          if (cur.getAttribute('data-i18n')) continue;
          if (cur.getAttribute('aria-hidden') === 'true') continue;
          if (tag === 'I' && cur.getAttribute('data-lucide')) continue;
        }
        const cls = typeof cur.className === 'string' ? cur.className : (cur.className && cur.className.baseVal) || '';
        if (/\blucide\b/.test(cls)) continue;
      }
      const children = cur.childNodes;
      if (children && children.length) {
        for (let i = children.length - 1; i >= 0; i -= 1) {
          stack.push(children[i]);
        }
      }
    }
    return out;
  }

  function restoreActiveViewDom(targetRoot = null) {
    const roots = targetRoot ? [targetRoot] : getDefaultSweepRoots();
    let restored = 0;
    isApplyingDom = true;
    try {
      trackedDomNodes.forEach((node) => {
        if (!node || node.isConnected === false) {
          trackedDomNodes.delete(node);
          return;
        }
        const meta = domNodeMeta.get(node);
        if (meta && node.nodeValue !== meta.origText) {
          node.nodeValue = meta.origText;
          meta.appliedLang = 'id';
          restored += 1;
        }
      });
      roots.forEach((r) => {
        const nodes = collectTextNodes(r);
        for (let i = 0; i < nodes.length; i += 1) {
          const node = nodes[i];
          const meta = domNodeMeta.get(node);
          if (meta && node.nodeValue !== meta.origText) {
            node.nodeValue = meta.origText;
            meta.appliedLang = 'id';
            restored += 1;
          }
        }
      });
    } finally {
      isApplyingDom = false;
    }
    return { restored, lang: 'id' };
  }

  function translateActiveViewDom(targetRoot = null, { lang = getActiveLang() } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id') {
      return restoreActiveViewDom(targetRoot);
    }
    const roots = targetRoot ? (Array.isArray(targetRoot) ? targetRoot : [targetRoot]) : getDefaultSweepRoots();
    if (!roots.length) return { scanned: 0, cachedHits: 0, queued: 0, lang: norm };

    const cache = getLangCache(norm);
    const toQueue = [];
    let scanned = 0;
    let cachedHits = 0;

    isApplyingDom = true;
    try {
      for (let ri = 0; ri < roots.length; ri += 1) {
        const rootEl = roots[ri];
        if (!rootEl) continue;
        const nodes = collectTextNodes(rootEl);
        for (let i = 0; i < nodes.length; i += 1) {
          const node = nodes[i];
          if (!node || typeof node.nodeValue !== 'string') continue;
          if (node.parentNode && hasNoTranslateAncestor(node.parentNode, rootEl)) continue;

          const curVal = node.nodeValue;
          const curTrim = curVal.trim();
          if (!curTrim) continue;

          let meta = domNodeMeta.get(node);
          if (meta) {
            if (meta.appliedLang === norm) continue;
            // If caller re-wrote the node with new text, treat it as fresh source text
            const expectedPrev = meta.appliedLang === 'id'
              ? meta.origText
              : `${meta.leadWs}${getCached(null, meta.origTrim, meta.appliedLang)}${meta.trailWs}`;
            if (curVal !== meta.origText && curVal !== expectedPrev) {
              meta = null;
            }
          }

          if (!meta) {
            if (!isTranslatableText(curTrim)) continue;
            if (isAlreadyKnownTargetOutput(curTrim, norm)) continue;
            const leadMatch = curVal.match(/^\s*/);
            const trailMatch = curVal.match(/\s*$/);
            meta = {
              origText: curVal,
              origTrim: curTrim,
              leadWs: leadMatch ? leadMatch[0] : '',
              trailWs: trailMatch ? trailMatch[0] : '',
              appliedLang: 'id',
              cacheKey: '',
            };
            domNodeMeta.set(node, meta);
          }

          scanned += 1;
          const itemKey = `dom:${hashText(meta.origTrim)}`;
          const ck = buildCacheKey(norm, itemKey, meta.origTrim);
          meta.cacheKey = ck;

          if (cache.has(ck)) {
            const trVal = cache.get(ck);
            node.nodeValue = `${meta.leadWs}${trVal}${meta.trailWs}`;
            meta.appliedLang = norm;
            trackedDomNodes.add(node);
            cachedHits += 1;
          } else {
            let bucket = domNodesByKey.get(ck);
            if (!bucket) {
              bucket = new Set();
              domNodesByKey.set(ck, bucket);
            }
            bucket.add(node);
            trackedDomNodes.add(node);
            toQueue.push({ key: itemKey, text: meta.origTrim });
          }
        }
      }
    } finally {
      isApplyingDom = false;
    }

    const queued = toQueue.length ? queueItems(toQueue, norm) : 0;
    return { scanned, cachedHits, queued, lang: norm };
  }

  function scheduleDomTranslate(targetRoot = null) {
    if (targetRoot) pendingDomRoots.add(targetRoot);
    clearTimeout(domSweepTimer);
    domSweepTimer = setTimeout(() => {
      const roots = pendingDomRoots.size ? Array.from(pendingDomRoots) : null;
      pendingDomRoots = new Set();
      translateActiveViewDom(roots);
    }, DOM_DEBOUNCE_MS);
  }

  function attachDomObservers() {
    if (observersAttached) return;
    if (typeof document === 'undefined' || typeof MutationObserver !== 'function') return;
    const roots = getDefaultSweepRoots();
    if (!roots.length) return;
    observersAttached = true;

    const obs = new MutationObserver((mutations) => {
      if (isApplyingDom) return;
      if (getActiveLang() === 'id') return;
      let hasRelevant = false;
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i];
        if (m.type === 'childList' && m.addedNodes && m.addedNodes.length > 0) {
          hasRelevant = true;
          break;
        }
        if (m.type === 'characterData') {
          hasRelevant = true;
          break;
        }
      }
      if (hasRelevant) {
        scheduleDomTranslate();
      }
    });

    roots.forEach((r) => {
      try {
        obs.observe(r, { childList: true, subtree: true, characterData: true });
      } catch (e) {}
    });
  }

  // Media translation helper (translates titles, captions, headers, chart labels, and diagram labels while keeping numbers intact)
  function transformChartObj(srcObj, keyPrefix, trField) {
    if (!srcObj || typeof srcObj !== 'object') return srcObj;
    const obj = { ...srcObj };
    ['xLabel', 'yLabel', 'policyLabel', 'instrument', 'channel', 'impact', 'note', 'title'].forEach((f) => {
      if (obj[f]) obj[f] = trField(`${keyPrefix}:${f}`, obj[f]);
    });
    if (Array.isArray(obj.labels)) {
      obj.labels = obj.labels.map((l, li) => trField(`${keyPrefix}:l${li}`, l));
    }
    if (Array.isArray(obj.steps)) {
      obj.steps = obj.steps.map((st, si) => trField(`${keyPrefix}:st${si}`, st));
    }
    if (Array.isArray(obj.bars)) {
      obj.bars = obj.bars.map((b, bi) => (b && b.label ? { ...b, label: trField(`${keyPrefix}:b${bi}`, b.label) } : b));
    }
    if (Array.isArray(obj.series)) {
      obj.series = obj.series.map((s, si) => (s && s.name ? { ...s, name: trField(`${keyPrefix}:s${si}`, s.name) } : s));
    }
    if (Array.isArray(obj.slices)) {
      obj.slices = obj.slices.map((s, si) => (s && s.label ? { ...s, label: trField(`${keyPrefix}:p${si}`, s.label) } : s));
    }
    if (Array.isArray(obj.curves)) {
      obj.curves = obj.curves.map((cv, ci) => (cv && cv.name ? { ...cv, name: trField(`${keyPrefix}:cv${ci}`, cv.name) } : cv));
    }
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
        next.data = transformChartObj(next.data, `${mp}:d`, trField);
      }
      if (next.config && typeof next.config === 'object') {
        next.config = transformChartObj(next.config, `${mp}:c`, trField);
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
          categoryLabel: v.categoryLabel ? tr(`vid_${vidKey}_cl`, v.categoryLabel) : v.categoryLabel,
          categoryPill: v.categoryPill ? tr(`vid_${vidKey}_cp`, v.categoryPill) : v.categoryPill,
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
      translatedOutputsByLang.delete(norm);
      try { localStorage.removeItem(`${STORAGE_PREFIX}${norm}`); } catch (e) {}
      return;
    }
    langCaches.clear();
    translatedOutputsByLang.clear();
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
      authRetryCount = 0;
      pendingQueue.forEach((_, qLang) => {
        if (qLang !== nextLang) releaseQueuedLang(qLang);
      });
      if (nextLang === 'id') {
        restoreActiveViewDom();
      } else {
        scheduleDomTranslate();
      }
    });
  }

  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        flushPending();
      });
    }
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachDomObservers, { once: true });
      } else {
        attachDomObservers();
      }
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
    translateActiveViewDom,
    restoreActiveViewDom,
    scheduleDomTranslate,
    translateQuestion,
    translateChapterMeta,
    translateChapterFull,
    translatePdfDocument,
    clearCache,
  };
})();
