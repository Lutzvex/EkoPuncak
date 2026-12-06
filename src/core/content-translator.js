// Fast on-demand content translator with batched in-place DOM patching,
// priority queues, N+1 prefetch cancellation/deduplication, and modular IndexedDB cache.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CACHE_VERSION = (EK.translationCache && EK.translationCache.CACHE_VERSION) || 'v4';
  const MAX_BATCH_ITEMS = 28;
  const MAX_BATCH_CHARS = 7600;
  const MAX_CONCURRENT_BATCHES = 2;
  const HIGH_DRAIN_DEBOUNCE_MS = 40;
  const LOW_DRAIN_DEBOUNCE_MS = 160;
  const DOM_SWEEP_DEBOUNCE_MS = 140;
  const DOM_PATCH_DEBOUNCE_MS = 100;
  const BATCH_GAP_MS = 90;
  const CLIENT_TIMEOUT_MS = 12000;
  const FAIL_COOLDOWN_MS = 10000;
  const AUTH_RETRY_COOLDOWN_MS = 2000;
  const MAX_AUTH_RETRIES = 4;

  const DESKTOP_API_ORIGIN = 'https://www.ekopuncak.my.id';
  const IS_DESKTOP_APP = Boolean(
    (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
    (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
  );
  const TRANSLATE_ENDPOINT = IS_DESKTOP_APP
    ? `${DESKTOP_API_ORIGIN}/api/translate`
    : '/api/translate';

  // Fallback in-memory map if translation-cache.js is ever absent
  const fallbackMemoryByLang = new Map();
  const fallbackOutputsByLang = new Map();

  const inFlightKeys = new Set();
  const inFlightPromises = new Map(); // cacheKey -> Promise<void>
  const failedAt = new Map();
  const highQueueByLang = new Map(); // lang -> Map<cacheKey, entry>
  const lowQueueByLang = new Map(); // lang -> Map<cacheKey, entry>
  const drainTimers = new Map();
  const activeWorkersByLang = new Map();
  const scopeControllers = new Map(); // scopeId -> { gen, abortCtrl }
  const listeners = new Set();
  const warnThrottle = new Map();

  // In-place DOM patching state
  const domNodeMeta = new WeakMap(); // TextNode -> { origText, origTrim, leadWs, trailWs, appliedLang, cacheKey }
  const domNodesByKey = new Map(); // cacheKey -> Set<TextNode>
  const domElementsByKey = new Map(); // cacheKey -> Set<Element> (explicit [data-tr-key])
  const trackedDomNodes = new Set();
  const trackedDomElements = new Set();
  const pendingDomPatchKeys = new Map(); // lang -> Set<cacheKey>
  let domPatchTimer = null;

  let domSweepTimer = null;
  let pendingDomRoots = new Set();
  let isApplyingDom = false;
  let activeForegroundBatches = 0;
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

  function getCacheAdapter() {
    return EK.translationCache || null;
  }

  function warnThrottled(tag, msg) {
    const now = Date.now();
    const prev = warnThrottle.get(tag) || 0;
    if (now - prev < 4000) return;
    warnThrottle.set(tag, now);
    if (typeof console !== 'undefined' && typeof console.warn === 'function') {
      console.warn(`[ContentTranslator] ${msg}`);
    }
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function escHtml(str) {
    if (EK.u && typeof EK.u.esc === 'function') return EK.u.esc(str);
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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

  function normalizeSourceText(str) {
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.normalizeSourceText === 'function') {
      return adapter.normalizeSourceText(str);
    }
    return String(str ?? '').replace(/\r\n/g, '\n').trim();
  }

  function hashText(str) {
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.hashSource === 'function') {
      return adapter.hashSource(str);
    }
    const s = normalizeSourceText(str);
    let h = 2166136261;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `h${(h >>> 0).toString(36)}_${s.length}`;
  }

  // Deterministic key purely from (targetLang, hash(sourceText), version)
  function buildCacheKey(lang, text) {
    const norm = normalizeLang(lang);
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.makeKey === 'function') {
      return adapter.makeKey(norm, text, CACHE_VERSION);
    }
    return `${CACHE_VERSION}:${norm}:${hashText(text)}`;
  }

  function isTranslatableText(raw) {
    const s = normalizeSourceText(raw);
    if (s.length < 2) return false;
    if (BRAND_OR_CODE_SKIP_RE.test(s)) return false;
    if (/^(?:https?:\/\/|mailto:|www\.)\S+$/i.test(s)) return false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return false;
    if (/^[\s\d.,%+\-−×÷=<>≤≥≠()/Rp$€£¥:–—•·★☆✓✕×?!#°…|]+(?:\s*(?:XP|KB|MB|GB|ms|m|mdpl|pts|jt|rb|M|T|PDF))?$/i.test(s)) return false;
    if (/^(?:\(?\d{2}\.\d{2}\.\d{2}\)?|EKO-[A-Z0-9-]+|UTBK-[A-Z0-9-]+|ISBN[\s\d-]+|No\.?\s*\d+(?:\/\d+)?|Q\d+|P\d+|D\d+|S\d+|E\d+|Lv\.?\s*\d+|Level\s*\d+(?:\s*→\s*\d+)?)$/i.test(s)) return false;
    return /[A-Za-zÀ-ÿ]/.test(s);
  }

  function cacheGetSync(lang, sourceText) {
    const norm = normalizeLang(lang);
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.getSync === 'function') {
      return adapter.getSync(norm, sourceText, CACHE_VERSION);
    }
    const map = fallbackMemoryByLang.get(norm);
    const ck = buildCacheKey(norm, sourceText);
    return map && map.has(ck) ? map.get(ck) : null;
  }

  function cacheGetSyncByKey(lang, key) {
    const norm = normalizeLang(lang);
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.getSyncByKey === 'function') {
      return adapter.getSyncByKey(norm, key);
    }
    const map = fallbackMemoryByLang.get(norm);
    return map && map.has(key) ? map.get(key) : null;
  }

  function cacheSetEntries(lang, entries, { writeRemote = true } = {}) {
    const norm = normalizeLang(lang);
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.persistBatch === 'function') {
      adapter.persistBatch(norm, entries, { version: CACHE_VERSION, writeRemote: Boolean(writeRemote) }).catch(() => {});
      return;
    }
    let map = fallbackMemoryByLang.get(norm);
    if (!map) { map = new Map(); fallbackMemoryByLang.set(norm, map); }
    let outSet = fallbackOutputsByLang.get(norm);
    if (!outSet) { outSet = new Set(); fallbackOutputsByLang.set(norm, outSet); }
    for (let i = 0; i < entries.length; i += 1) {
      const e = entries[i];
      if (!e || !e.key || !e.translated) continue;
      map.set(e.key, e.translated);
      outSet.add(e.translated);
    }
  }

  function isKnownTranslatedOutput(lang, text) {
    const norm = normalizeLang(lang);
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.isKnownTranslatedOutput === 'function') {
      if (adapter.isKnownTranslatedOutput(norm, text)) return true;
    }
    const outSet = fallbackOutputsByLang.get(norm);
    return Boolean(outSet && outSet.has(String(text || '').trim()));
  }

  function getCached(_itemId, originalText, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    if (norm === 'id' || !orig || !isTranslatableText(orig)) return orig;
    const hit = cacheGetSync(norm, orig);
    return hit !== null ? hit : orig;
  }

  function hasCached(_itemId, originalText, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    if (norm === 'id' || !orig || !isTranslatableText(orig)) return true;
    return cacheGetSync(norm, orig) !== null;
  }

  // Auth helpers (unchanged protocol with Supabase JWT & REST refresh fallback)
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
        headers: { 'Content-Type': 'application/json', apikey: anonKey },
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

  async function getAuthBearer(forceRefresh = false) {
    try {
      let sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (!sbClient && !forceRefresh) {
        const fastStored = readStoredSupabaseToken();
        if (fastStored) return fastStored;
        sbClient = await waitForSupabaseClientBrief(700);
      } else if (!sbClient && forceRefresh) {
        sbClient = await waitForSupabaseClientBrief(500);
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
      try { fn(detail); } catch (e) {}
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

  // Batched/debounced (~100ms) in-place DOM patching — NEVER clears innerHTML of parent containers
  function patchSingleElementInPlace(el, trVal, lang) {
    if (!el || el.isConnected === false) return false;
    if (el.closest && el.closest('[data-no-translate="true"]')) return false;
    if (el.getAttribute('data-tr-applied-lang') === lang && el.getAttribute('data-tr-applied-key') === el.getAttribute('data-tr-key')) {
      return false;
    }
    const mode = el.getAttribute('data-tr-mode') || 'text';
    const prefix = el.getAttribute('data-tr-prefix') || '';
    const suffix = el.getAttribute('data-tr-suffix') || '';
    if (mode === 'lines') {
      if (!el.hasAttribute('data-tr-orig-html')) {
        el.setAttribute('data-tr-orig-html', el.innerHTML);
      }
      el.innerHTML = `${escHtml(prefix)}${escHtml(trVal).replace(/\n/g, '<br>')}${escHtml(suffix)}`;
    } else if (mode === 'attr-title') {
      if (!el.hasAttribute('data-tr-orig-title')) {
        el.setAttribute('data-tr-orig-title', el.getAttribute('title') || '');
      }
      el.setAttribute('title', `${prefix}${trVal}${suffix}`);
    } else {
      if (!el.hasAttribute('data-tr-orig-text')) {
        el.setAttribute('data-tr-orig-text', el.textContent || '');
      }
      el.textContent = `${prefix}${trVal}${suffix}`;
    }
    el.setAttribute('data-tr-applied-lang', lang);
    el.setAttribute('data-tr-applied-key', el.getAttribute('data-tr-key') || '');
    trackedDomElements.add(el);
    return true;
  }

  function flushDomPatches() {
    domPatchTimer = null;
    const activeLang = getActiveLang();
    if (activeLang === 'id') {
      pendingDomPatchKeys.clear();
      return;
    }
    const keySet = pendingDomPatchKeys.get(activeLang);
    if (!keySet || keySet.size === 0) {
      pendingDomPatchKeys.delete(activeLang);
      return;
    }
    const keys = Array.from(keySet);
    keySet.clear();

    isApplyingDom = true;
    try {
      for (let i = 0; i < keys.length; i += 1) {
        const ck = keys[i];
        const trVal = cacheGetSyncByKey(activeLang, ck);
        if (!trVal) continue;

        // 1. Patch explicitly bound [data-tr-key] elements
        const els = domElementsByKey.get(ck);
        if (els && els.size) {
          els.forEach((el) => {
            if (!el || el.isConnected === false) {
              els.delete(el);
              trackedDomElements.delete(el);
              return;
            }
            patchSingleElementInPlace(el, trVal, activeLang);
          });
          if (!els.size) domElementsByKey.delete(ck);
        }

        // Also scan any live [data-tr-key="<ck>"] not yet in domElementsByKey
        if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
          try {
            const safeAttr = ck.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
            const matches = document.querySelectorAll(`[data-tr-key="${safeAttr}"]`);
            for (let j = 0; j < matches.length; j += 1) {
              patchSingleElementInPlace(matches[j], trVal, activeLang);
            }
          } catch (e) {}
        }

        // 2. Patch tracked DOM TextNodes
        const nodes = domNodesByKey.get(ck);
        if (nodes && nodes.size) {
          nodes.forEach((node) => {
            if (!node || node.isConnected === false) {
              nodes.delete(node);
              trackedDomNodes.delete(node);
              return;
            }
            const meta = domNodeMeta.get(node);
            if (!meta) return;
            const nextVal = `${meta.leadWs}${trVal}${meta.trailWs}`;
            if (node.nodeValue !== nextVal) {
              node.nodeValue = nextVal;
            }
            meta.appliedLang = activeLang;
            trackedDomNodes.add(node);
          });
          if (!nodes.size) domNodesByKey.delete(ck);
        }
      }
    } finally {
      isApplyingDom = false;
    }
  }

  function scheduleDomPatchForKeys(lang, updatedKeys) {
    if (!updatedKeys || !updatedKeys.length || getActiveLang() !== lang) return;
    let set = pendingDomPatchKeys.get(lang);
    if (!set) {
      set = new Set();
      pendingDomPatchKeys.set(lang, set);
    }
    for (let i = 0; i < updatedKeys.length; i += 1) {
      set.add(updatedKeys[i]);
    }
    if (domPatchTimer) return;
    domPatchTimer = setTimeout(flushDomPatches, DOM_PATCH_DEBOUNCE_MS);
  }

  function dropQueuedEntry(qMap, ck, entry, settledVal = false) {
    if (qMap) qMap.delete(ck);
    inFlightKeys.delete(ck);
    inFlightPromises.delete(ck);
    if (entry && typeof entry.resolve === 'function') {
      try { entry.resolve(settledVal); } catch (e) {}
    }
  }

  // Scope cancellation for on-demand / prefetch tasks
  function beginScope(scopeId) {
    if (!scopeId) return { gen: 0, signal: null };
    const prev = scopeControllers.get(scopeId);
    if (prev && prev.abortCtrl) {
      try { prev.abortCtrl.abort(); } catch (e) {}
    }
    const nextGen = prev ? prev.gen + 1 : 1;
    const abortCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    scopeControllers.set(scopeId, { gen: nextGen, abortCtrl });
    // Remove queued items belonging to old generations of this scope & settle waiters cleanly
    [highQueueByLang, lowQueueByLang].forEach((qByLang) => {
      qByLang.forEach((qMap) => {
        qMap.forEach((entry, ck) => {
          if (entry && entry.scopeId === scopeId && entry.scopeGen !== nextGen) {
            dropQueuedEntry(qMap, ck, entry, false);
          }
        });
      });
    });
    return { gen: nextGen, signal: abortCtrl ? abortCtrl.signal : null };
  }

  function cancelScope(scopeId) {
    if (!scopeId) return;
    const prev = scopeControllers.get(scopeId);
    if (prev && prev.abortCtrl) {
      try { prev.abortCtrl.abort(); } catch (e) {}
    }
    scopeControllers.delete(scopeId);
    [highQueueByLang, lowQueueByLang].forEach((qByLang) => {
      qByLang.forEach((qMap) => {
        qMap.forEach((entry, ck) => {
          if (entry && entry.scopeId === scopeId) {
            dropQueuedEntry(qMap, ck, entry, false);
          }
        });
      });
    });
  }

  function cancelLowPriorityQueues() {
    lowQueueByLang.forEach((qMap) => {
      qMap.forEach((entry, ck) => dropQueuedEntry(qMap, ck, entry, false));
      qMap.clear();
    });
  }

  function isScopeStillCurrent(scopeId, scopeGen) {
    if (!scopeId) return true;
    const cur = scopeControllers.get(scopeId);
    return Boolean(cur && cur.gen === scopeGen);
  }

  async function postTranslateRequest(lang, batchItems, token, externalSignal = null) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS) : null;
    const onExtAbort = () => {
      if (ctrl) ctrl.abort();
    };
    if (externalSignal && typeof externalSignal.addEventListener === 'function') {
      if (externalSignal.aborted) {
        if (timer) clearTimeout(timer);
        const err = new Error('aborted');
        err.name = 'AbortError';
        throw err;
      }
      externalSignal.addEventListener('abort', onExtAbort, { once: true });
    }
    try {
      return await fetch(TRANSLATE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          version: CACHE_VERSION,
          targetLang: lang,
          items: batchItems.map((it) => ({ key: it.cacheKey, text: it.text })),
        }),
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
    } finally {
      if (timer) clearTimeout(timer);
      if (externalSignal && typeof externalSignal.removeEventListener === 'function') {
        externalSignal.removeEventListener('abort', onExtAbort);
      }
    }
  }

  async function sendBatch(lang, batchItems, { signal = null } = {}) {
    if (!batchItems.length) return { ok: false, reason: 'empty' };

    // 1. Resolve L1 / IndexedDB / L2 Remote Provider BEFORE calling /api/translate
    const adapter = getCacheAdapter();
    let apiItems = batchItems;
    const preUpdatedKeys = [];

    if (adapter && typeof adapter.resolveBatch === 'function') {
      try {
        const resolved = await adapter.resolveBatch(
          lang,
          batchItems.map((it) => ({ text: it.text })),
          { version: CACHE_VERSION, signal }
        );
        if (resolved && resolved.hits && resolved.hits.size > 0) {
          const remaining = [];
          for (let i = 0; i < batchItems.length; i += 1) {
            const it = batchItems[i];
            if (resolved.hits.has(it.cacheKey)) {
              preUpdatedKeys.push(it.cacheKey);
            } else {
              remaining.push(it);
            }
          }
          apiItems = remaining;
        }
      } catch (e) {}
    }

    if (preUpdatedKeys.length > 0) {
      scheduleDomPatchForKeys(lang, preUpdatedKeys);
      notifyListeners({ lang, count: preUpdatedKeys.length, keys: preUpdatedKeys, fromCache: true });
    }

    if (!apiItems.length) {
      return { ok: true, updatedCount: preUpdatedKeys.length, untranslatedSet: new Set() };
    }

    if (signal && signal.aborted) {
      return { ok: false, reason: 'aborted' };
    }

    if (!canCallTranslateApi()) {
      warnThrottled('disabled', `API disabled for protocol=${(window.location && window.location.protocol) || 'unknown'}`);
      return { ok: false, reason: 'disabled' };
    }

    let token = await getAuthBearer(false);
    if (!token) {
      warnThrottled('no_auth', `No valid Supabase JWT available yet for targetLang=${lang} (items=${apiItems.length}).`);
      return { ok: false, reason: 'no_auth' };
    }

    try {
      let res = await postTranslateRequest(lang, apiItems, token, signal);

      if (res.status === 401) {
        const refreshed = await getAuthBearer(true);
        if (refreshed && refreshed !== token) {
          token = refreshed;
          res = await postTranslateRequest(lang, apiItems, token, signal);
        }
      }

      if (res.status === 429) {
        const waitSec = Number(res.headers && typeof res.headers.get === 'function' ? res.headers.get('retry-after') : 1) || 1;
        await delay(Math.min(1800, Math.max(400, waitSec * 1000)));
        if (signal && signal.aborted) return { ok: false, reason: 'aborted' };
        res = await postTranslateRequest(lang, apiItems, token, signal);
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
          `POST ${TRANSLATE_ENDPOINT} failed status=${res.status} lang=${lang} items=${apiItems.length}${errDetail}`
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
      const updatedKeys = [];
      const toPersist = [];

      for (let i = 0; i < apiItems.length; i += 1) {
        const it = apiItems[i];
        if (untranslatedSet.has(it.cacheKey)) continue;
        const trVal = data.translations[it.cacheKey];
        if (typeof trVal === 'string' && trVal.trim()) {
          const clean = trVal.trim();
          toPersist.push({
            key: it.cacheKey,
            hash: hashText(it.text),
            text: it.text,
            translated: clean,
          });
          updatedKeys.push(it.cacheKey);
        }
      }

      if (toPersist.length > 0) {
        // If `/api/translate` already persisted server-side via service_role (`serverCached === true`),
        // skip client L2 fallback RPC write to avoid duplicate network calls.
        cacheSetEntries(lang, toPersist, { writeRemote: data.serverCached !== true });
        scheduleDomPatchForKeys(lang, updatedKeys);
        notifyListeners({ lang, count: updatedKeys.length, keys: updatedKeys });
      }
      return {
        ok: updatedKeys.length > 0 || preUpdatedKeys.length > 0,
        updatedCount: updatedKeys.length + preUpdatedKeys.length,
        untranslatedSet,
      };
    } catch (e) {
      const isAbort = Boolean(e && e.name === 'AbortError');
      if (isAbort && signal && signal.aborted) {
        return { ok: false, reason: 'aborted' };
      }
      const msg = isAbort ? 'timeout' : (e && e.message) || 'network_error';
      warnThrottled('network', `Request to ${TRANSLATE_ENDPOINT} failed (${msg}) for lang=${lang}`);
      return { ok: false, reason: isAbort ? 'timeout' : 'network' };
    }
  }

  function popNextBatchFromMap(lang, qMap) {
    if (!qMap || qMap.size === 0) return [];
    const batch = [];
    let batchChars = 0;
    let firstScope = null;

    for (const [ck, entry] of qMap.entries()) {
      if (entry.scopeId && !isScopeStillCurrent(entry.scopeId, entry.scopeGen)) {
        dropQueuedEntry(qMap, ck, entry, false);
        continue;
      }
      if (cacheGetSyncByKey(lang, ck) !== null) {
        dropQueuedEntry(qMap, ck, entry, true);
        scheduleDomPatchForKeys(lang, [ck]);
        continue;
      }
      if (firstScope === null && entry.scopeId) firstScope = entry.scopeId;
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

  function popNextBatch(lang) {
    const highMap = highQueueByLang.get(lang);
    if (highMap && highMap.size > 0) {
      const b = popNextBatchFromMap(lang, highMap);
      if (b.length) return { batch: b, priority: 'high' };
    }
    const lowMap = lowQueueByLang.get(lang);
    if (lowMap && lowMap.size > 0) {
      const b = popNextBatchFromMap(lang, lowMap);
      if (b.length) return { batch: b, priority: 'low' };
    }
    return { batch: [], priority: 'low' };
  }

  function releaseQueuedLang(lang, markFailUntil = 0) {
    [highQueueByLang.get(lang), lowQueueByLang.get(lang)].forEach((qMap) => {
      if (!qMap) return;
      qMap.forEach((entry, ck) => {
        if (markFailUntil > 0) failedAt.set(ck, markFailUntil);
        dropQueuedEntry(qMap, ck, entry, false);
      });
      qMap.clear();
    });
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

  function totalQueuedForLang(lang) {
    const h = highQueueByLang.get(lang);
    const l = lowQueueByLang.get(lang);
    return (h ? h.size : 0) + (l ? l.size : 0);
  }

  function startLangWorkers(lang) {
    const total = totalQueuedForLang(lang);
    if (total === 0) return;

    const currentWorkers = activeWorkersByLang.get(lang) || 0;
    const needed = Math.min(MAX_CONCURRENT_BATCHES - currentWorkers, Math.max(1, Math.ceil(total / MAX_BATCH_ITEMS)));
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

        const popped = popNextBatch(lang);
        const batch = popped.batch;
        const isHigh = popped.priority === 'high';
        if (!batch.length) break;

        if (!firstBatch) await delay(isHigh ? 40 : BATCH_GAP_MS);
        firstBatch = false;

        // If every entry in the batch belongs to the same cancellable scope, link its signal
        let batchSignal = null;
        const scId = batch[0] && batch[0].scopeId;
        if (scId && batch.every((e) => e.scopeId === scId)) {
          const scObj = scopeControllers.get(scId);
          if (scObj && scObj.abortCtrl) batchSignal = scObj.abortCtrl.signal;
        }

        if (isHigh) {
          activeForegroundBatches += 1;
          notifyListeners({ lang, translating: true, pending: activeForegroundBatches, priority: 'high' });
        }

        const res = await sendBatch(lang, batch, { signal: batchSignal });
        const now = Date.now();
        const untranslatedSet = res.untranslatedSet || new Set();

        batch.forEach((entry) => {
          inFlightKeys.delete(entry.cacheKey);
          inFlightPromises.delete(entry.cacheKey);
          if (res.reason !== 'aborted') {
            if (!res.ok || untranslatedSet.has(entry.cacheKey)) {
              const stamp = res.reason === 'no_auth' ? now - (FAIL_COOLDOWN_MS - AUTH_RETRY_COOLDOWN_MS) : now;
              failedAt.set(entry.cacheKey, stamp);
            } else {
              failedAt.delete(entry.cacheKey);
            }
          }
          if (typeof entry.resolve === 'function') {
            try { entry.resolve(Boolean(res.ok && !untranslatedSet.has(entry.cacheKey))); } catch (e) {}
          }
        });

        if (isHigh) {
          activeForegroundBatches = Math.max(0, activeForegroundBatches - 1);
          notifyListeners({ lang, translating: activeForegroundBatches > 0, pending: activeForegroundBatches, doneBatch: true, priority: 'high' });
        }

        if (!res.ok) {
          if (res.reason === 'aborted') continue;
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

  function scheduleDrain(lang, priority = 'low') {
    const existing = drainTimers.get(lang);
    if (existing) {
      if (priority === 'high' && existing.priority !== 'high') {
        clearTimeout(existing.tid);
        drainTimers.delete(lang);
      } else {
        return;
      }
    }
    const waitMs = priority === 'high' ? HIGH_DRAIN_DEBOUNCE_MS : LOW_DRAIN_DEBOUNCE_MS;
    const tid = setTimeout(() => {
      drainTimers.delete(lang);
      startLangWorkers(lang);
    }, waitMs);
    drainTimers.set(lang, { tid, priority });
  }

  function queueItems(items, langOrOpts = getActiveLang(), maybeOpts = {}) {
    const lang = typeof langOrOpts === 'string' ? langOrOpts : getActiveLang();
    const opts = typeof langOrOpts === 'object' && langOrOpts !== null ? langOrOpts : maybeOpts;
    const priority = opts.priority === 'high' ? 'high' : 'low';
    const scopeId = opts.scopeId || '';
    const scopeGen = Number(opts.scopeGen) || 0;

    const norm = normalizeLang(lang);
    if (norm === 'id' || !Array.isArray(items) || !items.length) return 0;

    const now = Date.now();
    const targetStore = priority === 'high' ? highQueueByLang : lowQueueByLang;
    const otherStore = priority === 'high' ? lowQueueByLang : highQueueByLang;
    let qMap = targetStore.get(norm);
    if (!qMap) {
      qMap = new Map();
      targetStore.set(norm, qMap);
    }
    const otherMap = otherStore.get(norm);

    let queued = 0;
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const rawText = typeof it === 'string' ? it : (it && it.text);
      if (typeof rawText !== 'string') continue;
      const text = normalizeSourceText(rawText);
      if (!isTranslatableText(text)) continue;
      const ck = buildCacheKey(norm, text);
      if (cacheGetSyncByKey(norm, ck) !== null) continue;

      // Upgrade from low queue to high queue if needed
      if (priority === 'high' && otherMap && otherMap.has(ck)) {
        const existing = otherMap.get(ck);
        otherMap.delete(ck);
        existing.priority = 'high';
        if (scopeId) { existing.scopeId = scopeId; existing.scopeGen = scopeGen; }
        qMap.set(ck, existing);
        queued += 1;
        continue;
      }

      if (inFlightKeys.has(ck) || qMap.has(ck)) continue;
      const prevFail = failedAt.get(ck);
      if (prevFail && now - prevFail < FAIL_COOLDOWN_MS) continue;

      inFlightKeys.add(ck);
      let resolveFn = null;
      const p = new Promise((r) => { resolveFn = r; });
      p.finally(() => { inFlightPromises.delete(ck); });
      inFlightPromises.set(ck, p);

      qMap.set(ck, {
        cacheKey: ck,
        text,
        priority,
        scopeId,
        scopeGen,
        resolve: resolveFn,
      });
      queued += 1;
    }

    if (queued > 0) {
      scheduleDrain(norm, priority);
    }
    return queued;
  }

  // Wait for a set of source texts to finish translating (deduplicating with any in-flight promises)
  async function ensureTranslated(sourceTexts, { lang = getActiveLang(), priority = 'high', scopeId = '' } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !Array.isArray(sourceTexts) || !sourceTexts.length) {
      return { ok: true, translated: 0, fromCache: true };
    }

    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.hydrateLang === 'function') {
      await Promise.race([adapter.hydrateLang(norm), delay(220)]);
    }

    const scope = scopeId ? beginScope(scopeId) : { gen: 0, signal: null };
    const cleanItems = [];
    const waitPromises = [];
    const seen = new Set();

    for (let i = 0; i < sourceTexts.length; i += 1) {
      const text = normalizeSourceText(sourceTexts[i]);
      if (!isTranslatableText(text)) continue;
      const ck = buildCacheKey(norm, text);
      if (seen.has(ck)) continue;
      seen.add(ck);

      if (cacheGetSyncByKey(norm, ck) !== null) {
        scheduleDomPatchForKeys(norm, [ck]);
        continue;
      }
      if (inFlightPromises.has(ck)) {
        waitPromises.push(inFlightPromises.get(ck));
        continue;
      }
      cleanItems.push({ text, cacheKey: ck });
    }

    if (cleanItems.length > 0) {
      queueItems(cleanItems, norm, { priority, scopeId, scopeGen: scope.gen });
      for (let i = 0; i < cleanItems.length; i += 1) {
        const p = inFlightPromises.get(cleanItems[i].cacheKey);
        if (p) waitPromises.push(p);
      }
    }

    if (waitPromises.length > 0) {
      await Promise.all(waitPromises);
    }

    if (scopeId && !isScopeStillCurrent(scopeId, scope.gen)) {
      return { ok: false, aborted: true };
    }
    return { ok: true, translated: cleanItems.length, fromCache: cleanItems.length === 0 };
  }

  function flushPending() {
    failedAt.clear();
    authRetryCount = 0;
    const lang = getActiveLang();
    if (lang === 'id') return;
    if (totalQueuedForLang(lang) > 0) {
      startLangWorkers(lang);
    } else {
      notifyListeners({ lang, retryReady: true });
    }
    scheduleDomTranslate();
  }

  function isTranslating() {
    return activeForegroundBatches > 0;
  }

  function getText(_itemId, originalText, { lang = getActiveLang(), showOriginal = false, autoQueue = false, priority = 'low' } = {}) {
    const orig = originalText === null || originalText === undefined ? '' : String(originalText);
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id' || !isTranslatableText(orig)) return orig;
    const cached = cacheGetSync(norm, orig);
    if (cached !== null) return cached;
    if (autoQueue) {
      queueItems([{ text: orig }], norm, { priority });
    }
    return orig;
  }

  // Helper for views to attach deterministic in-place translation attributes to HTML elements
  function trAttrs(originalText, { lang = getActiveLang(), mode = 'text', prefix = '', suffix = '', showOriginal = false } = {}) {
    const norm = normalizeLang(lang);
    const orig = normalizeSourceText(originalText);
    if (showOriginal || norm === 'id' || !isTranslatableText(orig)) return '';
    const ck = buildCacheKey(norm, orig);
    const parts = [`data-tr-key="${escHtml(ck)}"`];
    if (mode && mode !== 'text') parts.push(`data-tr-mode="${escHtml(mode)}"`);
    if (prefix) parts.push(`data-tr-prefix="${escHtml(prefix)}"`);
    if (suffix) parts.push(`data-tr-suffix="${escHtml(suffix)}"`);
    return ' ' + parts.join(' ');
  }

  function bindExplicitElements(rootEl, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    if (!rootEl || norm === 'id' || typeof rootEl.querySelectorAll !== 'function') return { bound: 0, cachedHits: 0 };
    const els = rootEl.querySelectorAll('[data-tr-key]');
    let bound = 0;
    let cachedHits = 0;
    isApplyingDom = true;
    try {
      for (let i = 0; i < els.length; i += 1) {
        const el = els[i];
        if (el.closest && el.closest('[data-no-translate="true"]')) continue;
        const ck = el.getAttribute('data-tr-key');
        if (!ck) continue;
        bound += 1;
        let bucket = domElementsByKey.get(ck);
        if (!bucket) {
          bucket = new Set();
          domElementsByKey.set(ck, bucket);
        }
        bucket.add(el);
        trackedDomElements.add(el);
        const hit = cacheGetSyncByKey(norm, ck);
        if (hit !== null) {
          patchSingleElementInPlace(el, hit, norm);
          cachedHits += 1;
        }
      }
    } finally {
      isApplyingDom = false;
    }
    return { bound, cachedHits };
  }

  // Targeted DOM translation sweep (skips static i18n, explicitly keyed children, and lazy containers)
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
          if (cur.getAttribute('data-i18n-static') === 'true') return true;
          if (cur.getAttribute('data-tr-key')) return true;
          if (cur.getAttribute('data-tr-lazy') === 'true') return true;
          if (cur.getAttribute('aria-hidden') === 'true') return true;
          if (tag === 'I' && cur.getAttribute('data-lucide')) return true;
        }
        const cls = typeof cur.className === 'string' ? cur.className : (cur.className && cur.className.baseVal) || '';
        if (/\blucide\b/.test(cls)) return true;
        if (tag === 'SVG') {
          const parentTag = String((el && el.tagName) || '').toUpperCase();
          if (parentTag !== 'TEXT' && parentTag !== 'TSPAN') return true;
        }
      }
      cur = cur.parentNode;
    }
    if (stopRoot && stopRoot.nodeType === 1 && typeof stopRoot.getAttribute === 'function') {
      if (stopRoot.getAttribute('data-no-translate') === 'true') return true;
      if (stopRoot.getAttribute('data-tr-lazy') === 'true') return true;
    }
    return false;
  }

  function isAlreadyKnownTargetOutput(trimmed, lang) {
    if (!trimmed || lang === 'id') return false;
    if (EK.i18n && typeof EK.i18n.isKnownUiOutput === 'function' && EK.i18n.isKnownUiOutput(trimmed, lang)) {
      return true;
    }
    if (isKnownTranslatedOutput(lang, trimmed)) return true;

    if (/[·•|]/.test(trimmed)) {
      const segs = trimmed.split(/\s*[·•|]\s*/).filter(Boolean);
      if (segs.length > 1 && segs.every((seg) =>
        !isTranslatableText(seg) ||
        (EK.i18n && EK.i18n.isKnownUiOutput && EK.i18n.isKnownUiOutput(seg, lang)) ||
        isKnownTranslatedOutput(lang, seg)
      )) {
        return true;
      }
    }

    const scriptRe = NON_LATIN_SCRIPT_RE[lang];
    if (scriptRe && scriptRe.test(trimmed)) {
      const latinWords = trimmed.match(/[A-Za-zÀ-ÿ]{3,}/g) || [];
      if (latinWords.length === 0) return true;
      const nonAcronymLatin = latinWords.filter((w) => !/^(?:XP|PDF|HOTS|LOTS|MOTS|UTBK|SNBT|TKA|OJK|APBN|APBD|PDB|PNB|HPP|SHU|PPh|PBB|IHK|BEP|RTK|RTP|Rp|AI|IRT|BGM|SFX|ISBN|YouTube|EkoPuncak|EkoTutor|Kemendikbudristek|Mount|Mars|Everest|K2|Matterhorn|Denali|Makalu|Lhotse|Aconcagua|Annapurna|Olympus|Mons|Raka)$/i.test(w));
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
          if (cur.getAttribute('data-i18n-static') === 'true') continue;
          if (cur.getAttribute('data-tr-key')) continue;
          if (cur.getAttribute('data-tr-lazy') === 'true') continue;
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
      trackedDomElements.forEach((el) => {
        if (!el || el.isConnected === false) {
          trackedDomElements.delete(el);
          return;
        }
        const mode = el.getAttribute('data-tr-mode') || 'text';
        if (mode === 'lines' && el.hasAttribute('data-tr-orig-html')) {
          el.innerHTML = el.getAttribute('data-tr-orig-html');
          restored += 1;
        } else if (mode === 'attr-title' && el.hasAttribute('data-tr-orig-title')) {
          el.setAttribute('title', el.getAttribute('data-tr-orig-title'));
          restored += 1;
        } else if (el.hasAttribute('data-tr-orig-text')) {
          el.textContent = el.getAttribute('data-tr-orig-text');
          restored += 1;
        }
        el.removeAttribute('data-tr-applied-lang');
        el.removeAttribute('data-tr-applied-key');
      });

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

  function translateActiveViewDom(targetRoot = null, { lang = getActiveLang(), priority = 'low', queueMisses = true } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id') {
      return restoreActiveViewDom(targetRoot);
    }
    const roots = targetRoot ? (Array.isArray(targetRoot) ? targetRoot : [targetRoot]) : getDefaultSweepRoots();
    if (!roots.length) return { scanned: 0, cachedHits: 0, queued: 0, lang: norm };

    const toQueue = [];
    let scanned = 0;
    let cachedHits = 0;

    isApplyingDom = true;
    try {
      for (let ri = 0; ri < roots.length; ri += 1) {
        const rootEl = roots[ri];
        if (!rootEl) continue;

        const explicitRes = bindExplicitElements(rootEl, norm);
        cachedHits += explicitRes.cachedHits;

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
            const prevCached = meta.appliedLang === 'id' ? meta.origTrim : getCached(null, meta.origTrim, meta.appliedLang);
            const expectedPrev = `${meta.leadWs}${prevCached}${meta.trailWs}`;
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
          const ck = buildCacheKey(norm, meta.origTrim);
          meta.cacheKey = ck;

          const hit = cacheGetSyncByKey(norm, ck);
          if (hit !== null) {
            const nextVal = `${meta.leadWs}${hit}${meta.trailWs}`;
            if (node.nodeValue !== nextVal) node.nodeValue = nextVal;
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
            if (queueMisses) {
              toQueue.push({ text: meta.origTrim });
            }
          }
        }
      }
    } finally {
      isApplyingDom = false;
    }

    const queued = queueMisses && toQueue.length ? queueItems(toQueue, norm, { priority }) : 0;
    return { scanned, cachedHits, queued, lang: norm };
  }

  function scheduleDomTranslate(targetRoot = null) {
    if (targetRoot) pendingDomRoots.add(targetRoot);
    clearTimeout(domSweepTimer);
    domSweepTimer = setTimeout(() => {
      const roots = pendingDomRoots.size ? Array.from(pendingDomRoots) : null;
      pendingDomRoots = new Set();
      translateActiveViewDom(roots, { priority: 'low' });
    }, DOM_SWEEP_DEBOUNCE_MS);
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
      }
      if (hasRelevant) {
        scheduleDomTranslate();
      }
    });

    roots.forEach((r) => {
      try {
        obs.observe(r, { childList: true, subtree: true });
      } catch (e) {}
    });
  }

  // Media & Question text extractors
  function transformChartObj(srcObj, trField) {
    if (!srcObj || typeof srcObj !== 'object') return srcObj;
    const obj = { ...srcObj };
    ['xLabel', 'yLabel', 'policyLabel', 'instrument', 'channel', 'impact', 'note', 'title'].forEach((f) => {
      if (obj[f]) obj[f] = trField(obj[f]);
    });
    if (Array.isArray(obj.labels)) obj.labels = obj.labels.map((l) => trField(l));
    if (Array.isArray(obj.steps)) obj.steps = obj.steps.map((st) => trField(st));
    if (Array.isArray(obj.bars)) obj.bars = obj.bars.map((b) => (b && b.label ? { ...b, label: trField(b.label) } : b));
    if (Array.isArray(obj.series)) obj.series = obj.series.map((s) => (s && s.name ? { ...s, name: trField(s.name) } : s));
    if (Array.isArray(obj.slices)) obj.slices = obj.slices.map((s) => (s && s.label ? { ...s, label: trField(s.label) } : s));
    if (Array.isArray(obj.curves)) obj.curves = obj.curves.map((cv) => (cv && cv.name ? { ...cv, name: trField(cv.name) } : cv));
    if (Array.isArray(obj.nodes)) {
      obj.nodes = obj.nodes.map((nd) => (
        nd && typeof nd === 'object'
          ? { ...nd, label: nd.label ? trField(nd.label) : nd.label, sub: nd.sub ? trField(nd.sub) : nd.sub }
          : nd
      ));
    }
    if (Array.isArray(obj.edges)) {
      obj.edges = obj.edges.map((ed) => (ed && typeof ed === 'object' && ed.label ? { ...ed, label: trField(ed.label) } : ed));
    }
    return obj;
  }

  function collectAndTransformMedia(mediaInput, lang, queueOut, applyOnly) {
    if (!mediaInput) return mediaInput;
    const isArr = Array.isArray(mediaInput);
    const list = isArr ? mediaInput : [mediaInput];

    const trField = (val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      if (queueOut) queueOut.push(val);
      return applyOnly ? getCached(null, val, lang) : val;
    };

    const mapped = list.map((m) => {
      if (!m || typeof m !== 'object') return m;
      const next = { ...m };
      if (next.title) next.title = trField(next.title);
      if (next.caption) next.caption = trField(next.caption);
      if (next.alt) next.alt = trField(next.alt);
      if (Array.isArray(next.headers)) next.headers = next.headers.map((h) => trField(h));
      if (Array.isArray(next.rows)) {
        next.rows = next.rows.map((row) => (Array.isArray(row) ? row.map((cell) => trField(cell)) : row));
      }
      if (next.data && typeof next.data === 'object') next.data = transformChartObj(next.data, trField);
      if (next.config && typeof next.config === 'object') next.config = transformChartObj(next.config, trField);
      if (Array.isArray(next.nodes)) {
        next.nodes = next.nodes.map((nd) => (
          nd && typeof nd === 'object'
            ? { ...nd, label: nd.label ? trField(nd.label) : nd.label, sub: nd.sub ? trField(nd.sub) : nd.sub }
            : nd
        ));
      }
      if (Array.isArray(next.edges)) {
        next.edges = next.edges.map((ed) => (ed && typeof ed === 'object' && ed.label ? { ...ed, label: trField(ed.label) } : ed));
      }
      return next;
    });

    return isArr ? mapped : mapped[0];
  }

  function extractQuestionTexts(qObj) {
    const out = [];
    if (!qObj || typeof qObj !== 'object') return out;
    const add = (val) => {
      if (typeof val === 'string' && isTranslatableText(val)) out.push(val);
    };
    add(qObj.prompt || qObj.stem || qObj.question_text || qObj.q || '');
    const optsSrc = Array.isArray(qObj.options) ? qObj.options : (Array.isArray(qObj.opts) ? qObj.opts : null);
    if (optsSrc) optsSrc.forEach(add);
    add(qObj.formulaHint);
    add(qObj.sourceLabel);
    add(qObj.source_label);
    add(qObj.source_name);
    add(qObj.source_detail);
    add(qObj.chapter);
    add(qObj.topic);
    add(qObj.tag);
    if (Array.isArray(qObj.solution)) qObj.solution.forEach(add);
    else if (typeof qObj.solution === 'string') add(qObj.solution);
    add(qObj.explanation);
    add(qObj.exp);
    if (Array.isArray(qObj.steps)) qObj.steps.forEach(add);
    if (Array.isArray(qObj.statements)) {
      qObj.statements.forEach((st) => {
        if (st && typeof st === 'object') {
          add(st.text);
          add(st.explanation);
        }
      });
    }
    if (qObj.media) collectAndTransformMedia(qObj.media, 'id', out, false);
    if (qObj.stimulus_media) collectAndTransformMedia(qObj.stimulus_media, 'id', out, false);
    return out;
  }

  function translateQuestion(qObj, { lang = getActiveLang(), showOriginal = false, autoQueue = false, priority = 'high' } = {}) {
    if (!qObj || typeof qObj !== 'object') return qObj;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return qObj;

    const toQueue = [];
    const tr = (val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      toQueue.push(val);
      return getCached(null, val, norm);
    };

    const next = { ...qObj };
    const stemSource = qObj.prompt || qObj.stem || qObj.question_text || qObj.q || '';
    if (stemSource) {
      const trStem = tr(stemSource);
      if (qObj.prompt !== undefined) next.prompt = trStem;
      if (qObj.stem !== undefined) next.stem = trStem;
      if (qObj.question_text !== undefined) next.question_text = trStem;
      if (qObj.q !== undefined) next.q = trStem;
    }

    const optsSrc = Array.isArray(qObj.options) ? qObj.options : (Array.isArray(qObj.opts) ? qObj.opts : null);
    if (optsSrc) {
      const trOpts = optsSrc.map((o) => tr(o));
      if (Array.isArray(qObj.options)) next.options = trOpts;
      if (Array.isArray(qObj.opts)) next.opts = trOpts;
    }

    if (qObj.formulaHint) next.formulaHint = tr(qObj.formulaHint);
    if (qObj.sourceLabel) next.sourceLabel = tr(qObj.sourceLabel);
    if (qObj.source_label) next.source_label = tr(qObj.source_label);
    if (qObj.source_name) next.source_name = tr(qObj.source_name);
    if (qObj.source_detail) next.source_detail = tr(qObj.source_detail);
    if (qObj.chapter) next.chapter = tr(qObj.chapter);
    if (qObj.topic) next.topic = tr(qObj.topic);
    if (qObj.tag) next.tag = tr(qObj.tag);

    if (Array.isArray(qObj.solution)) next.solution = qObj.solution.map((step) => tr(step));
    else if (typeof qObj.solution === 'string' && qObj.solution) next.solution = tr(qObj.solution);
    if (typeof qObj.explanation === 'string' && qObj.explanation) next.explanation = tr(qObj.explanation);
    if (typeof qObj.exp === 'string' && qObj.exp) next.exp = tr(qObj.exp);
    if (Array.isArray(qObj.steps)) next.steps = qObj.steps.map((st) => tr(st));

    if (Array.isArray(qObj.statements)) {
      next.statements = qObj.statements.map((st) => (
        st && typeof st === 'object'
          ? { ...st, text: st.text ? tr(st.text) : st.text, explanation: st.explanation ? tr(st.explanation) : st.explanation }
          : st
      ));
    }

    if (qObj.media) next.media = collectAndTransformMedia(qObj.media, norm, toQueue, true);
    if (qObj.stimulus_media) next.stimulus_media = collectAndTransformMedia(qObj.stimulus_media, norm, toQueue, true);

    const missingTexts = toQueue.filter((txt) => cacheGetSync(norm, txt) === null);
    if (autoQueue && missingTexts.length) {
      queueItems(missingTexts.map((t) => ({ text: t })), norm, { priority });
    }
    next._translating = missingTexts.length > 0;
    next._missingCount = missingTexts.length;
    return next;
  }

  function isQuestionFullyCached(qObj, lang = getActiveLang()) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !qObj) return true;
    const texts = extractQuestionTexts(qObj);
    return texts.every((txt) => cacheGetSync(norm, txt) !== null);
  }

  // High-priority on-demand translation for the currently displayed question N
  async function translateQuestionOnDemand(rawQ, containerEl, { lang = getActiveLang(), scopeId = 'qb-active', onStatus = null } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !rawQ) {
      if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: true });
      return { ok: true, fromCache: true };
    }
    if (containerEl) {
      bindExplicitElements(containerEl, norm);
      translateActiveViewDom(containerEl, { lang: norm, priority: 'high', queueMisses: false });
    }
    const texts = extractQuestionTexts(rawQ);
    const missing = texts.filter((txt) => cacheGetSync(norm, txt) === null);
    if (!missing.length) {
      if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: true });
      return { ok: true, fromCache: true };
    }
    if (typeof onStatus === 'function') onStatus({ translating: true, missing: missing.length });
    const res = await ensureTranslated(missing, { lang: norm, priority: 'high', scopeId });
    if (containerEl && containerEl.isConnected && getActiveLang() === norm) {
      flushDomPatches();
    }
    if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: false, aborted: Boolean(res.aborted) });
    return res;
  }

  // Silent low-priority N+1 prefetch with scope cancellation & deduplication
  function prefetchQuestion(rawQ, { lang = getActiveLang(), scopeId = 'qb-next' } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !rawQ) return Promise.resolve({ ok: true, skipped: true });
    const texts = extractQuestionTexts(rawQ);
    const missing = texts.filter((txt) => cacheGetSync(norm, txt) === null);
    if (!missing.length) return Promise.resolve({ ok: true, alreadyCached: true });
    return ensureTranslated(missing, { lang: norm, priority: 'low', scopeId });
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

  function extractChapterDynamicTexts(ch) {
    const out = [];
    if (!ch || typeof ch !== 'object') return out;
    const add = (val) => {
      if (typeof val === 'string' && isTranslatableText(val)) out.push(val);
    };
    if (Array.isArray(ch.subtopics)) ch.subtopics.forEach(add);
    else if (Array.isArray(ch.tags)) ch.tags.forEach(add);
    if (Array.isArray(ch.videos)) {
      ch.videos.forEach((v) => {
        if (v && typeof v === 'object') {
          add(v.title);
          add(v.focus);
        }
      });
    }
    if (Array.isArray(ch.sections)) {
      ch.sections.forEach((s) => {
        if (!s) return;
        add(s.h);
        add(stripSimpleHtml(s.p || ''));
      });
    }
    if (Array.isArray(ch.keyPoints)) ch.keyPoints.forEach(add);
    if (Array.isArray(ch.formulas)) {
      ch.formulas.forEach((f) => {
        if (!f) return;
        add(f.name);
        add(f.note);
      });
    }
    if (ch.example && typeof ch.example === 'object') {
      add(ch.example.q);
      if (Array.isArray(ch.example.steps)) ch.example.steps.forEach(add);
      add(ch.example.a);
    }
    if (Array.isArray(ch.quiz)) {
      ch.quiz.forEach((q) => {
        extractQuestionTexts(q).forEach(add);
      });
    }
    return out;
  }

  // Non-aggressive metadata reader (uses static 27-language dictionary first, never floods background queue)
  function translateChapterMeta(ch, { lang = getActiveLang(), autoQueue = false } = {}) {
    if (!ch || typeof ch !== 'object') return ch;
    const norm = normalizeLang(lang);
    if (norm === 'id') return ch;

    const staticTitle = EK.i18n && typeof EK.i18n.localizeChapterTitle === 'function'
      ? EK.i18n.localizeChapterTitle(ch)
      : '';
    const staticSub = EK.i18n && typeof EK.i18n.localizeChapterSubtitle === 'function'
      ? EK.i18n.localizeChapterSubtitle(ch)
      : '';

    const toQueue = [];
    const tr = (val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      if (autoQueue) toQueue.push({ text: val });
      return getCached(null, val, norm);
    };

    const next = {
      ...ch,
      title: staticTitle || (ch.title ? tr(ch.title) : ch.title),
      subtitle: staticSub || (ch.subtitle ? tr(ch.subtitle) : ch.subtitle),
      summary: ch.summary ? tr(ch.summary) : ch.summary,
    };
    if (Array.isArray(ch.subtopics)) next.subtopics = ch.subtopics.map((s) => tr(s));
    if (Array.isArray(ch.tags)) next.tags = ch.tags.map((s) => tr(s));
    if (Array.isArray(ch.videos)) {
      next.videos = ch.videos.map((v) => {
        if (!v || typeof v !== 'object') return v;
        return {
          ...v,
          title: v.title ? tr(v.title) : v.title,
          focus: v.focus ? tr(v.focus) : v.focus,
        };
      });
    }
    if (autoQueue && toQueue.length) queueItems(toQueue, norm, { priority: 'low' });
    return next;
  }

  function translateChapterFull(ch, { lang = getActiveLang(), showOriginal = false, autoQueue = false } = {}) {
    if (!ch || typeof ch !== 'object') return ch;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return ch;
    const toQueue = [];
    const tr = (val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      if (autoQueue) toQueue.push({ text: val });
      return getCached(null, val, norm);
    };

    const next = translateChapterMeta(ch, { lang: norm, autoQueue: false });
    if (Array.isArray(ch.sections)) {
      next.sections = ch.sections.map((s) => {
        const plainP = stripSimpleHtml(s.p || '');
        const trP = tr(plainP);
        const isTranslated = trP !== plainP;
        return {
          ...s,
          _plainP: plainP,
          h: s.h ? tr(s.h) : s.h,
          p: isTranslated ? trP : s.p,
          _plainTranslated: isTranslated,
        };
      });
    }
    if (Array.isArray(ch.keyPoints)) next.keyPoints = ch.keyPoints.map((kp) => tr(kp));
    if (Array.isArray(ch.formulas)) {
      next.formulas = ch.formulas.map((f) => ({
        ...f,
        name: f.name ? tr(f.name) : f.name,
        note: f.note ? tr(f.note) : f.note,
      }));
    }
    if (ch.example && typeof ch.example === 'object') {
      next.example = {
        ...ch.example,
        q: ch.example.q ? tr(ch.example.q) : ch.example.q,
        steps: Array.isArray(ch.example.steps) ? ch.example.steps.map((st) => tr(st)) : ch.example.steps,
        a: ch.example.a ? tr(ch.example.a) : ch.example.a,
      };
    }
    if (autoQueue && toQueue.length) queueItems(toQueue, norm, { priority: 'high' });
    return next;
  }

  // On-demand high-priority chapter translation with in-place DOM patching & non-blocking status callback
  async function translateChapterOnDemand(rawCh, containerEl, { lang = getActiveLang(), scopeId = 'learning-chapter', onStatus = null } = {}) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !rawCh) {
      if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: true });
      return { ok: true, fromCache: true };
    }
    // Cancel stale background queues so this opened chapter jumps immediately to front of network!
    cancelLowPriorityQueues();
    if (containerEl) {
      bindExplicitElements(containerEl, norm);
    }

    const texts = extractChapterDynamicTexts(rawCh);
    const missing = texts.filter((txt) => cacheGetSync(norm, txt) === null);
    if (!missing.length) {
      if (containerEl) flushDomPatches();
      if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: true });
      return { ok: true, fromCache: true };
    }

    if (typeof onStatus === 'function') onStatus({ translating: true, missing: missing.length });
    const res = await ensureTranslated(missing, { lang: norm, priority: 'high', scopeId });
    if (containerEl && containerEl.isConnected && getActiveLang() === norm) {
      flushDomPatches();
    }
    if (typeof onStatus === 'function') onStatus({ translating: false, fromCache: false, aborted: Boolean(res.aborted) });
    return res;
  }

  function translatePdfDocument(doc, { lang = getActiveLang(), showOriginal = false, autoQueue = true } = {}) {
    if (!doc || typeof doc !== 'object') return doc;
    const norm = normalizeLang(lang);
    if (showOriginal || norm === 'id') return doc;

    const toQueue = [];
    const tr = (val) => {
      if (typeof val !== 'string' || !isTranslatableText(val)) return val;
      if (autoQueue) toQueue.push({ text: val });
      return getCached(null, val, norm);
    };

    const next = {
      ...doc,
      title: doc.title ? tr(doc.title) : doc.title,
      badge: doc.badge ? tr(doc.badge) : doc.badge,
      pages: (doc.pages || []).map((pg) => ({
        ...pg,
        sectionTag: pg.sectionTag ? tr(pg.sectionTag) : pg.sectionTag,
        heading: pg.heading ? tr(pg.heading) : pg.heading,
        subtitle: pg.subtitle ? tr(pg.subtitle) : pg.subtitle,
        blocks: (pg.blocks || []).map((blk) => {
          if (!blk || typeof blk !== 'object') return blk;
          const b = { ...blk };
          if (b.text) b.text = tr(b.text);
          if (b.html && b.text && b.text !== blk.text) delete b.html;
          if (b.name) b.name = tr(b.name);
          if (b.note) b.note = tr(b.note);
          if (Array.isArray(b.items)) b.items = b.items.map((it) => tr(it));
          if (Array.isArray(b.opts)) b.opts = b.opts.map((o) => tr(o));
          return b;
        }),
      })),
    };

    const missing = toQueue.filter((it) => cacheGetSync(norm, it.text) === null);
    if (autoQueue && missing.length) queueItems(missing, norm, { priority: 'high', scopeId: 'pdf-reader' });
    next._translating = missing.length > 0;
    return next;
  }

  function clearCache(lang = null) {
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.clear === 'function') {
      adapter.clear(lang).catch(() => {});
    }
    if (lang) {
      const norm = normalizeLang(lang);
      fallbackMemoryByLang.delete(norm);
      fallbackOutputsByLang.delete(norm);
      return;
    }
    fallbackMemoryByLang.clear();
    fallbackOutputsByLang.clear();
  }

  function registerRemoteProvider(provider) {
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.registerRemoteProvider === 'function') {
      return adapter.registerRemoteProvider(provider);
    }
    return false;
  }

  // Re-patch DOM in-place as soon as IndexedDB finishes hydrating for the active language
  try {
    const adapter = getCacheAdapter();
    if (adapter && typeof adapter.onHydrate === 'function') {
      adapter.onHydrate((info) => {
        if (info && info.lang === getActiveLang() && info.keys && info.keys.length > 0) {
          scheduleDomPatchForKeys(info.lang, info.keys);
        }
      });
    }
  } catch (e) {}

  if (EK.i18n && typeof EK.i18n.onChange === 'function') {
    EK.i18n.onChange((meta) => {
      const nextLang = normalizeLang(meta && meta.code ? meta.code : getActiveLang());
      failedAt.clear();
      authRetryCount = 0;
      scopeControllers.forEach((_, sid) => cancelScope(sid));
      highQueueByLang.forEach((_, qLang) => { if (qLang !== nextLang) releaseQueuedLang(qLang); });
      lowQueueByLang.forEach((_, qLang) => { if (qLang !== nextLang) releaseQueuedLang(qLang); });
      if (nextLang === 'id') {
        restoreActiveViewDom();
      } else {
        const adapter = getCacheAdapter();
        if (adapter && typeof adapter.hydrateLang === 'function') {
          adapter.hydrateLang(nextLang).catch(() => {});
        }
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
    hashText,
    buildCacheKey,
    stripSimpleHtml,
    trAttrs,
    bindExplicitElements,
    getCached,
    hasCached,
    getText,
    queueItems,
    ensureTranslated,
    cancelScope,
    cancelLowPriorityQueues,
    flushPending,
    flushDomPatches,
    isTranslating,
    onUpdate,
    translateActiveViewDom,
    restoreActiveViewDom,
    scheduleDomTranslate,
    translateQuestion,
    isQuestionFullyCached,
    translateQuestionOnDemand,
    prefetchQuestion,
    translateChapterMeta,
    translateChapterFull,
    translateChapterOnDemand,
    translatePdfDocument,
    registerRemoteProvider,
    clearCache,
  };
})();
