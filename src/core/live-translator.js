/* ==========================================================================
   EkoPuncak — Ultra-Fast Live Translation Engine (0ms Hybrid + LRU + Pre-Warm)
   File: src/core/live-translator.js
   --------------------------------------------------------------------------
   4 Optimasi Kecepatan Utama:
   1. Terintegrasi dengan Kamus Statis 0ms (`EK.i18n.CORE_UI_DICTS`) untuk
      seluruh UI inti (Sidebar, Topbar, Tombol, Tab, Legenda, Settings, dll.)
      sehingga teks UI inti tampil 0ms TANPA memanggil API.
   2. Parallel Batching (concurrency 4 × maks 15 string) + Background Pre-Warm
      (`prewarmLanguageCache(targetLang)`) saat memilih bahasa di Pengaturan
      + Prefetch 5 soal berikutnya (`prefetchUpcomingQuestions`) di Bank Soal HOTS.
   3. Anti-Kedip Total: TANPA meredupkan halaman (tanpa `.eko-translating`),
      MutationObserver mengabaikan timer/countdown/angka & `data-no-translate`,
      serta menandai `node.__ekoTranslatedLang = targetLang` untuk skip 0ms.
   4. Cache LRU Persisten lintas sesi (`eko_tr_cache_<lang>`, maks 2.500 entri
      per bahasa) di `localStorage` — sekali terjemah, selamanya 0ms!
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const CACHE_PREFIX = 'eko_tr_cache_';
  const MAX_CACHE_ENTRIES = 2500;
  const BATCH_DELIMITER = '\n';
  const MAX_BATCH_ITEMS = 5;
  const MAX_BATCH_CHARS = 420;
  const MAX_CONCURRENT_REQUESTS = 3;
  const GTX_TIMEOUT_MS = 6500;
  const RATE_LIMIT_COOLDOWN_MS = 25000;
  const OBSERVER_DEBOUNCE_MS = 16; /* 1 frame (60fps) untuk tangkapan instan */

  let activeLangRequestId = 0;
  let activeAbortController = null;
  let gtxCooldownUntil = 0;
  let clients5CooldownUntil = 0;
  let myMemoryCooldownUntil = 0;

  const API_LANG_MAP = Object.freeze({
    id: 'id',
    ms: 'ms',
    ja: 'ja',
    ko: 'ko',
    zh: 'zh-CN',
    th: 'th',
    vi: 'vi',
    tl: 'tl',
    hi: 'hi',
    ar: 'ar',
    'en-GB': 'en',
    'en-US': 'en',
    'en-AU': 'en',
    'en-NZ': 'en',
    de: 'de',
    fr: 'fr',
    'fr-CA': 'fr',
    'es-ES': 'es',
    'es-419': 'es',
    it: 'it',
    nl: 'nl',
    'pt-PT': 'pt',
    'pt-BR': 'pt',
    pl: 'pl',
    tr: 'tr',
    ru: 'ru',
    mi: 'mi',
  });

  function mapApiLang(code) {
    const clean = String(code || 'id').trim();
    if (API_LANG_MAP[clean]) return API_LANG_MAP[clean];
    const base = clean.split('-')[0].toLowerCase();
    return API_LANG_MAP[base] || base || 'id';
  }

  /* ---------------- 1. Persistent TRUE LRU Cache (0ms In-Memory Map) ---------------- */
  const memCaches = new Map();
  const dirtyLangs = new Set();
  let flushTimer = null;

  function isTranslationValid(origText, translatedText, apiLang) {
    const orig = String(origText || '').trim();
    const tr = String(translatedText || '').trim();
    if (!orig || !tr) return false;
    if (/MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|\[\[\[SEP\]\]\]|\[\[\[7791\]\]\]/i.test(tr)) {
      return false;
    }
    if (apiLang === 'id' || apiLang === 'ms') return true;
    if (tr.toLowerCase() === orig.toLowerCase()) {
      const latinLetters = (orig.match(/[A-Za-z]/g) || []).length;
      const wordCount = orig.split(/\s+/).filter(Boolean).length;
      if (latinLetters >= 6 || wordCount >= 2) {
        return false;
      }
    }
    return true;
  }

  function getLangCache(targetLang) {
    const key = String(targetLang || 'id');
    if (memCaches.has(key)) return memCaches.get(key);
    const map = new Map();
    const apiLang = mapApiLang(key);
    let sanitized = false;
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          Object.entries(parsed).forEach(([k, v]) => {
            if (typeof v === 'string' && isTranslationValid(k, v, apiLang)) {
              map.set(k, v);
            } else {
              sanitized = true;
            }
          });
        }
      }
    } catch (e) {}
    memCaches.set(key, map);
    if (sanitized && key !== 'id') {
      dirtyLangs.add(key);
    }
    return map;
  }

  function evictLruIfNeeded(map) {
    while (map.size > MAX_CACHE_ENTRIES) {
      const lruKey = map.keys().next().value;
      map.delete(lruKey);
    }
  }

  function touchLru(map, key, val) {
    /* Promosikan ke ekor Map (Most Recently Used) dalam O(1) */
    map.delete(key);
    map.set(key, val);
  }

  function flushCacheNow(targetLang = null) {
    const targets = targetLang ? [targetLang] : Array.from(dirtyLangs);
    targets.forEach((lang) => {
      const map = memCaches.get(lang);
      if (!map) return;
      evictLruIfNeeded(map);
      const obj = {};
      map.forEach((v, k) => { obj[k] = v; });
      try {
        localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(obj));
      } catch (e) {
        /* Jika kuota storage penuh, pangkas separuh entri paling jarang dipakai (LRU head) */
        try {
          const keep = Array.from(map.entries()).slice(-Math.floor(MAX_CACHE_ENTRIES / 2));
          map.clear();
          const slim = {};
          keep.forEach(([k, v]) => { map.set(k, v); slim[k] = v; });
          localStorage.setItem(CACHE_PREFIX + lang, JSON.stringify(slim));
        } catch (e2) {}
      }
      dirtyLangs.delete(lang);
    });
  }

  function setCached(origText, translatedText, targetLang, { immediate = false } = {}) {
    if (!targetLang || targetLang === 'id') return;
    const orig = String(origText || '').trim();
    const tr = String(translatedText || '').trim();
    if (!isTranslationValid(orig, tr, mapApiLang(targetLang))) return;
    const map = getLangCache(targetLang);
    touchLru(map, orig, tr);
    evictLruIfNeeded(map);
    dirtyLangs.add(targetLang);
    if (immediate) {
      flushCacheNow(targetLang);
    } else if (!flushTimer) {
      flushTimer = setTimeout(() => {
        flushTimer = null;
        flushCacheNow();
      }, 150);
    }
  }

  function lookupStatic(trimmed, targetLang) {
    if (EK.i18n && typeof EK.i18n.lookupStaticTranslation === 'function') {
      return EK.i18n.lookupStaticTranslation(trimmed, targetLang);
    }
    return null;
  }

  function getCached(origText, targetLang) {
    if (!targetLang || targetLang === 'id') return String(origText ?? '');
    const trimmed = String(origText ?? '').trim();
    if (!trimmed) return String(origText ?? '');
    if (shouldSkipText(trimmed)) return String(origText ?? '');

    /* Prioritas 1: Kamus Statis 0ms (tanpa perlu hit cache maupun API) */
    const staticHit = lookupStatic(trimmed, targetLang);
    if (staticHit !== null) {
      return preserveEdgeWhitespace(origText, staticHit);
    }

    /* Prioritas 2: Cache LRU persisten 0ms */
    const map = getLangCache(targetLang);
    const hit = map.get(trimmed);
    if (hit === undefined) return null;
    touchLru(map, trimmed, hit);
    return preserveEdgeWhitespace(origText, hit);
  }

  function clearCache(targetLang = null) {
    if (targetLang) {
      memCaches.delete(targetLang);
      try { localStorage.removeItem(CACHE_PREFIX + targetLang); } catch (e) {}
      return;
    }
    memCaches.clear();
    try {
      Object.keys(API_LANG_MAP).forEach((k) => {
        localStorage.removeItem(CACHE_PREFIX + k);
      });
    } catch (e) {}
  }

  function getCacheStats(targetLang = getActiveLang()) {
    const map = getLangCache(targetLang);
    return { lang: targetLang, entries: map.size, maxEntries: MAX_CACHE_ENTRIES };
  }

  /* ---------------- 2. Do-Not-Translate Guard & Inline Token Masking ---------------- */
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'CIRCLE', 'RECT', 'LINE', 'POLYGON', 'TEXTAREA']);

  function getUserProtectedStrings() {
    const out = [];
    try {
      const S = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
      const u = S && S.user;
      if (u) {
        if (u.name && String(u.name).trim().length >= 2) out.push(String(u.name).trim());
        if (u.school && String(u.school).trim().length >= 3) out.push(String(u.school).trim());
        if (u.email && String(u.email).trim().length >= 5) out.push(String(u.email).trim());
      }
    } catch (e) {}
    return out;
  }

  function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function preserveEdgeWhitespace(raw, translatedCore) {
    const s = String(raw ?? '');
    const mLead = s.match(/^\s*/);
    const mTrail = s.match(/\s*$/);
    const lead = mLead ? mLead[0] : '';
    const trail = mTrail ? mTrail[0] : '';
    return lead + String(translatedCore ?? '').trim() + trail;
  }

  const NUMERIC_OR_TIMER_RE = /^[\d\s:.,/%+\-−–—×÷=<>≤≥≈()[\]{}#@!?•·|…'"+*°✓✕✗→←↑↓↔⇄]+$/;
  const COUNTDOWN_TEXT_RE = /^(?:\d+\s*[hdmjs]\s+)?\d{1,2}:\d{2}(?::\d{2}|\.\d{2})?$/i;

  function shouldSkipText(rawText) {
    const s = String(rawText ?? '').trim();
    if (!s) return true;
    if (NUMERIC_OR_TIMER_RE.test(s)) return true;
    if (COUNTDOWN_TEXT_RE.test(s)) return true;
    if (/^[A-E]$/i.test(s)) return true;
    if (/^(?:XP|PDF|IRT|HOTS|UTBK|SNBT|TKA|OTP|FAQ|OK|VIP|LIVE|PRO)$/i.test(s)) return true;
    if (/^[+\-]?\d+(?:[.,]\d+)?\s*(?:XP|%|pts?|mdpl|px|ms|s|mnt)$/i.test(s)) return true;
    if (/^(?:EkoPuncak(?:\s+v\d+(?:\.\d+)*)?|EkoTutor(?:\s+AI)?)$/i.test(s)) return true;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || /^https?:\/\//i.test(s)) return true;
    if (/^\(?\d{2}\.\d{2}(?:\.\d{2})?\)?$/.test(s)) return true;
    if (/^(?:EKO-[A-Z0-9]{2,8}|UTBK-HOTS)$/i.test(s)) return true;
    if (/^-?Rp\s?[\d.,]+(?:\s*(?:Jt|Juta|M|Miliar|T|Triliun))?$/i.test(s)) return true;
    if (/^[A-Za-z0-9_^*|()+\-−×÷/=\s.,]+$/.test(s) && /=/.test(s) && !/[a-z]{4,}/i.test(s)) return true;
    const userProtected = getUserProtectedStrings();
    for (let i = 0; i < userProtected.length; i++) {
      if (s === userProtected[i]) return true;
    }
    return false;
  }

  const INLINE_PROTECT_PATTERNS = [
    /\bEkoPuncak(?:\s+v\d+(?:\.\d+)*)?\b/g,
    /\bEkoTutor\s+AI\b/g,
    /\bEkoTutor\b/g,
    /\b(?:EKO-(?:X01|XI02|XII03|[A-Z0-9]{4,6})|UTBK-HOTS)\b/g,
    /\(\d{2}\.\d{2}\.\d{2}\)/g,
    /Rp\s?\d{1,3}(?:\.\d{3})+(?:,\d+)?/g,
    /Rp\s?\d+(?:[.,]\d+)?/g,
    /\b\d{2}:\d{2}\.\d{2}\b/g,
    /\bH\s*=\s*U\s*\+\s*M\b/g,
    /\bY\s*=\s*C\s*\+\s*I\s*\+\s*G\s*\+\s*(?:\(X\s*[-−]\s*M\)|X\s*[-−]\s*M)\b/g,
    /\bQd\s*=\s*Qs\b/g,
    /\b(?:XP|PDF)\b/g,
  ];

  function maskProtectedTokens(text) {
    let masked = String(text ?? '');
    const tokens = [];
    const addMask = (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `{{${idx}}}`;
    };

    const userProtected = getUserProtectedStrings().sort((a, b) => b.length - a.length);
    userProtected.forEach((up) => {
      if (!up || up.length < 2) return;
      const re = new RegExp(escapeRegex(up), 'g');
      masked = masked.replace(re, addMask);
    });

    INLINE_PROTECT_PATTERNS.forEach((re) => {
      masked = masked.replace(re, addMask);
    });

    return { masked, tokens };
  }

  function normalizeBracketDigits(str) {
    return String(str ?? '').replace(/(?:\{|｛){2}\s*([0-9٠-٩۰-۹०-९０-９]+)\s*(?:\}|｝){2}/g, (_, d) => {
      const ascii = d.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
        .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06F0))
        .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x0966))
        .replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 0xFF10));
      return `{{${ascii}}}`;
    });
  }

  function restoreProtectedTokens(translatedText, tokens) {
    let out = normalizeBracketDigits(translatedText);
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      out = out.replace(new RegExp(`\\{\\{${i}\\}\\}`, 'g'), () => tok);
    }
    return out;
  }

  /* ---------------- 3. Multi-Tier Reliable Translation (GTX -> Clients5 -> MyMemory -> AI) ---------------- */
  const inFlightTexts = new Map();

  const withTimeout = (promise, ms) =>
    Promise.race([
      promise,
      new Promise((_, rej) => setTimeout(() => rej(new Error('TRANSLATE_TIMEOUT')), ms)),
    ]);

  function isLongOrComplexText(str) {
    const s = String(str || '');
    return s.length > 110 || s.includes('\n') || /\(\s*[1-5]\s*\)/.test(s);
  }

  function fetchWithSignal(url, opts = {}, signal = null) {
    const finalOpts = signal ? { ...opts, signal } : opts;
    return withTimeout(fetch(url, finalOpts), GTX_TIMEOUT_MS);
  }

  async function callGtxEndpoint(text, apiLang, signal = null) {
    if (Date.now() < gtxCooldownUntil) throw new Error('GTX_COOLDOWN');
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=${encodeURIComponent(apiLang)}&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetchWithSignal(url, { headers: { Accept: 'application/json, text/plain, */*' } }, signal);
    if (!res) throw new Error('GTX_NO_RES');
    if (res.status === 429 || res.status === 403) {
      gtxCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
      throw new Error(`GTX_HTTP_${res.status}`);
    }
    if (!res.ok) throw new Error(`GTX_HTTP_${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('GTX_BAD_PAYLOAD');
    const full = data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] || '') : '')).join('');
    if (!full.trim()) throw new Error('GTX_EMPTY');
    return full;
  }

  async function callClients5Endpoint(text, apiLang, signal = null) {
    if (Date.now() < clients5CooldownUntil) throw new Error('CLIENTS5_COOLDOWN');
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=id&tl=${encodeURIComponent(apiLang)}&q=${encodeURIComponent(text)}`;
    const res = await fetchWithSignal(url, { headers: { Accept: 'application/json, text/plain, */*' } }, signal);
    if (!res) throw new Error('CLIENTS5_NO_RES');
    if (res.status === 429 || res.status === 403) {
      clients5CooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
      throw new Error(`CLIENTS5_HTTP_${res.status}`);
    }
    if (!res.ok) throw new Error(`CLIENTS5_HTTP_${res.status}`);
    const data = await res.json();
    let full = '';
    if (typeof data === 'string') full = data;
    else if (Array.isArray(data)) {
      if (typeof data[0] === 'string') full = data[0];
      else if (Array.isArray(data[0])) full = String(data[0][0] || '');
    }
    if (!full.trim()) throw new Error('CLIENTS5_EMPTY');
    return full;
  }

  async function callMyMemorySingle(segment, apiLang, signal = null) {
    const mmLang = apiLang === 'zh-CN' ? 'zh-CN' : apiLang;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(segment)}&langpair=id|${encodeURIComponent(mmLang)}&de=ekopuncak.edu@gmail.com`;
    const res = await fetchWithSignal(url, { headers: { Accept: 'application/json' } }, signal);
    if (!res) throw new Error('MYMEMORY_NO_RES');
    if (res.status === 429) {
      myMemoryCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS;
      throw new Error('MYMEMORY_HTTP_429');
    }
    if (!res.ok) throw new Error(`MYMEMORY_HTTP_${res.status}`);
    const data = await res.json();
    const out = String(data && data.responseData && data.responseData.translatedText || '').trim();
    if (!out || data.quotaFinished || /MYMEMORY WARNING/i.test(out)) {
      if (data && data.quotaFinished) myMemoryCooldownUntil = Date.now() + RATE_LIMIT_COOLDOWN_MS * 2;
      throw new Error('MYMEMORY_INVALID');
    }
    return out;
  }

  function splitForMyMemory(text, maxLen = 450) {
    const lines = String(text || '').split('\n');
    const blocks = [];
    let cur = '';
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      if (ln.length > maxLen) {
        if (cur) { blocks.push(cur); cur = ''; }
        const sents = ln.split(/(?<=[.!?])\s+/);
        let sBuf = '';
        for (let j = 0; j < sents.length; j++) {
          const part = sents[j];
          if (sBuf && sBuf.length + part.length + 1 > maxLen) {
            blocks.push(sBuf);
            sBuf = part;
          } else {
            sBuf = sBuf ? `${sBuf} ${part}` : part;
          }
        }
        if (sBuf) blocks.push(sBuf);
      } else if (cur && cur.length + ln.length + 1 > maxLen) {
        blocks.push(cur);
        cur = ln;
      } else {
        cur = cur ? `${cur}\n${ln}` : ln;
      }
    }
    if (cur) blocks.push(cur);
    return blocks;
  }

  async function callMyMemoryEndpoint(text, apiLang, signal = null) {
    if (Date.now() < myMemoryCooldownUntil) throw new Error('MYMEMORY_COOLDOWN');
    const clean = String(text || '').trim();
    if (!clean) throw new Error('MYMEMORY_EMPTY');
    if (clean.length <= 460) {
      return callMyMemorySingle(clean, apiLang, signal);
    }
    const parts = splitForMyMemory(clean, 440);
    const outParts = [];
    for (let i = 0; i < parts.length; i++) {
      if (signal && signal.aborted) throw new Error('ABORTED');
      outParts.push(await callMyMemorySingle(parts[i], apiLang, signal));
    }
    return outParts.join('\n');
  }

  async function callAiFallbackBatch(maskedBatch, targetLang) {
    if (!EK.ai || typeof EK.ai.generateStructuredJson !== 'function') return null;
    const meta = EK.i18n && typeof EK.i18n.getLangMeta === 'function' ? EK.i18n.getLangMeta(targetLang) : { code: targetLang, aiName: targetLang };
    const targetName = meta.aiName || meta.name || targetLang;
    const sysPrompt = `You are a professional UI & high-school Economics translator. Translate EVERY string in the JSON input array from Indonesian 100% into ${targetName} (${targetLang}). Preserve all placeholder tokens like {{0}}, {{1}} and numbered points like (1), (2), (3) verbatim. Return ONLY a valid JSON array of strings with EXACT length ${maskedBatch.length} in the exact same order. Never leave Indonesian words untranslated and never fall back to English unless the target language is English.`;
    try {
      const parsed = await EK.ai.generateStructuredJson(JSON.stringify(maskedBatch), sysPrompt, {
        timeoutMs: 11000,
        maxTokens: 2000,
        temperature: 0.15,
      });
      if (Array.isArray(parsed) && parsed.length === maskedBatch.length) {
        return parsed.map((x, idx) => String(x || maskedBatch[idx]).trim());
      }
    } catch (e) {}
    return null;
  }

  async function translateSingleReliable(origStr, targetLang, apiLang, signal = null) {
    const { masked, tokens } = maskProtectedTokens(origStr);
    const tryValidate = (rawTr) => {
      const restored = restoreProtectedTokens(String(rawTr || '').trim(), tokens);
      return isTranslationValid(origStr, restored, apiLang) ? restored : null;
    };

    try {
      const g1 = await callGtxEndpoint(masked, apiLang, signal);
      const v1 = tryValidate(g1);
      if (v1) return v1;
    } catch (e) {
      if (signal && signal.aborted) return null;
    }

    try {
      const g2 = await callClients5Endpoint(masked, apiLang, signal);
      const v2 = tryValidate(g2);
      if (v2) return v2;
    } catch (e) {
      if (signal && signal.aborted) return null;
    }

    try {
      const g3 = await callMyMemoryEndpoint(masked, apiLang, signal);
      const v3 = tryValidate(g3);
      if (v3) return v3;
    } catch (e) {
      if (signal && signal.aborted) return null;
    }

    if (signal && signal.aborted) return null;
    const aiArr = await callAiFallbackBatch([masked], targetLang);
    if (aiArr && aiArr[0]) {
      const v4 = tryValidate(aiArr[0]);
      if (v4) return v4;
    }
    return null;
  }

  async function translateChunkReliable(origChunk, targetLang, apiLang, signal = null) {
    if (!origChunk.length) return [];
    if (origChunk.length === 1) {
      const one = await translateSingleReliable(origChunk[0], targetLang, apiLang, signal);
      return [one];
    }

    const maskedEntries = origChunk.map((t) => maskProtectedTokens(t));
    const maskedStrings = maskedEntries.map((m) => m.masked);
    const joinedByNewline = maskedStrings.join('\n');

    const trySplitNewlines = (rawJoined) => {
      const lines = String(rawJoined || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      if (lines.length !== origChunk.length) return null;
      const out = [];
      let validCount = 0;
      for (let i = 0; i < origChunk.length; i++) {
        const restored = restoreProtectedTokens(lines[i], maskedEntries[i].tokens);
        if (isTranslationValid(origChunk[i], restored, apiLang)) {
          out.push(restored);
          validCount++;
        } else {
          out.push(null);
        }
      }
      return validCount > 0 ? out : null;
    };

    /* 1. Coba batch pendek (<=5 baris) lewat GTX lalu Clients5 */
    let batchOut = null;
    try {
      const r1 = await callGtxEndpoint(joinedByNewline, apiLang, signal);
      batchOut = trySplitNewlines(r1);
    } catch (e) {
      if (signal && signal.aborted) return origChunk.map(() => null);
    }

    if (!batchOut) {
      try {
        const r2 = await callClients5Endpoint(joinedByNewline, apiLang, signal);
        batchOut = trySplitNewlines(r2);
      } catch (e) {
        if (signal && signal.aborted) return origChunk.map(() => null);
      }
    }

    /* 2. Jika semua berhasil di batch newline, selesai! */
    if (batchOut && batchOut.every((x) => x !== null)) {
      return batchOut;
    }

    /* 3. Jika Google sedang 429 atau line-count terpecah: coba 1x AI batch untuk seluruh chunk sekaligus */
    const missingIdx = [];
    const baseOut = batchOut || origChunk.map(() => null);
    for (let i = 0; i < origChunk.length; i++) {
      if (!baseOut[i]) missingIdx.push(i);
    }
    if (missingIdx.length >= 2 && !(signal && signal.aborted)) {
      const aiSub = await callAiFallbackBatch(missingIdx.map((i) => maskedStrings[i]), targetLang);
      if (aiSub && aiSub.length === missingIdx.length) {
        missingIdx.forEach((origI, k) => {
          const restored = restoreProtectedTokens(aiSub[k], maskedEntries[origI].tokens);
          if (isTranslationValid(origChunk[origI], restored, apiLang)) {
            baseOut[origI] = restored;
          }
        });
      }
    }

    /* 4. Item sisa yang masih kosong: kirim satu per satu ke MyMemory / fallback paralel terbatas */
    const stillMissing = [];
    for (let i = 0; i < origChunk.length; i++) {
      if (!baseOut[i]) stillMissing.push(i);
    }
    if (stillMissing.length > 0 && !(signal && signal.aborted)) {
      await runWithConcurrency(stillMissing, MAX_CONCURRENT_REQUESTS, async (origI) => {
        if (signal && signal.aborted) return;
        const single = await translateSingleReliable(origChunk[origI], targetLang, apiLang, signal);
        if (single) baseOut[origI] = single;
      });
    }
    return baseOut;
  }

  function chunkTexts(uniqueTexts) {
    const chunks = [];
    let cur = [];
    let curLen = 0;
    for (let i = 0; i < uniqueTexts.length; i++) {
      const s = uniqueTexts[i];
      /* Narasi panjang / soal HOTS dengan poin (1)(2)(3) / multi-baris WAJIB jadi 1 chunk tunggal utuh! */
      if (isLongOrComplexText(s)) {
        if (cur.length) {
          chunks.push(cur);
          cur = [];
          curLen = 0;
        }
        chunks.push([s]);
        continue;
      }
      const addedLen = s.length + 1;
      if (cur.length > 0 && (cur.length >= MAX_BATCH_ITEMS || curLen + addedLen > MAX_BATCH_CHARS)) {
        chunks.push(cur);
        cur = [];
        curLen = 0;
      }
      cur.push(s);
      curLen += addedLen;
    }
    if (cur.length) chunks.push(cur);
    return chunks;
  }

  async function runWithConcurrency(items, limit, workerFn) {
    const results = new Array(items.length);
    let nextIdx = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (nextIdx < items.length) {
        const idx = nextIdx++;
        results[idx] = await workerFn(items[idx], idx);
      }
    });
    await Promise.all(workers);
    return results;
  }

  async function fetchTranslationBatch(textsArray, targetLang, { requestId = activeLangRequestId, signal = null } = {}) {
    const list = Array.isArray(textsArray) ? textsArray : [];
    const lang = String(targetLang || 'id');
    if (!list.length || lang === 'id') {
      return list.map((x) => String(x ?? ''));
    }

    const reqSignal = signal || (activeAbortController ? activeAbortController.signal : null);
    const apiLang = mapApiLang(lang);
    const cache = getLangCache(lang);
    const out = new Array(list.length);
    const pendingWait = [];
    const missingOrder = [];
    const missingSet = new Set();

    for (let i = 0; i < list.length; i++) {
      const raw = String(list[i] ?? '');
      const trimmed = raw.trim();
      if (!trimmed || shouldSkipText(trimmed)) {
        out[i] = raw;
        continue;
      }
      /* Cek Kamus Statis 0ms dulu */
      const staticHit = lookupStatic(trimmed, lang);
      if (staticHit !== null) {
        out[i] = preserveEdgeWhitespace(raw, staticHit);
        continue;
      }
      /* Cek Cache LRU 0ms */
      const hit = cache.get(trimmed);
      if (hit !== undefined && isTranslationValid(trimmed, hit, apiLang)) {
        touchLru(cache, trimmed, hit);
        out[i] = preserveEdgeWhitespace(raw, hit);
        continue;
      }
      const flightKey = `${lang}::${trimmed}`;
      if (inFlightTexts.has(flightKey)) {
        pendingWait.push({ idx: i, raw, promise: inFlightTexts.get(flightKey) });
        continue;
      }
      if (!missingSet.has(trimmed)) {
        missingSet.add(trimmed);
        missingOrder.push(trimmed);
      }
    }

    if (missingOrder.length > 0) {
      const chunks = chunkTexts(missingOrder);
      const resolvers = new Map();

      missingOrder.forEach((txt) => {
        const flightKey = `${lang}::${txt}`;
        let resolveFn;
        const p = new Promise((r) => { resolveFn = r; });
        inFlightTexts.set(flightKey, p);
        resolvers.set(txt, resolveFn);
      });

      try {
        await runWithConcurrency(chunks, MAX_CONCURRENT_REQUESTS, async (chunk) => {
          if ((reqSignal && reqSignal.aborted) || requestId !== activeLangRequestId) {
            chunk.forEach((orig) => {
              const resFn = resolvers.get(orig);
              if (resFn) resFn(orig);
              inFlightTexts.delete(`${lang}::${orig}`);
            });
            return;
          }
          const translatedArr = await translateChunkReliable(chunk, lang, apiLang, reqSignal);
          for (let j = 0; j < chunk.length; j++) {
            const orig = chunk[j];
            const maybeTr = translatedArr[j];
            const valid = maybeTr && isTranslationValid(orig, maybeTr, apiLang);
            if (valid) {
              /* HANYA simpan hasil terjemahan valid ke cache permanen — JANGAN pernah cache teks Indonesia gagal! */
              setCached(orig, maybeTr, lang);
            }
            const resFn = resolvers.get(orig);
            if (resFn) resFn(valid ? maybeTr : orig);
            inFlightTexts.delete(`${lang}::${orig}`);
          }
        });
        flushCacheNow(lang);
      } catch (e) {
        missingOrder.forEach((orig) => {
          const resFn = resolvers.get(orig);
          if (resFn) resFn(orig);
          inFlightTexts.delete(`${lang}::${orig}`);
        });
      }
    }

    if (pendingWait.length > 0) {
      await Promise.all(
        pendingWait.map(async (item) => {
          try {
            const tr = await item.promise;
            out[item.idx] = preserveEdgeWhitespace(item.raw, tr || item.raw);
          } catch (e) {
            out[item.idx] = item.raw;
          }
        })
      );
    }

    for (let i = 0; i < list.length; i++) {
      if (out[i] !== undefined) continue;
      const raw = String(list[i] ?? '');
      const trimmed = raw.trim();
      const tr = cache.get(trimmed);
      out[i] = tr !== undefined ? preserveEdgeWhitespace(raw, tr) : raw;
    }

    return out;
  }

  async function translateText(text, targetLang) {
    const lang = targetLang || getActiveLang();
    if (!text || lang === 'id') return String(text ?? '');
    const arr = await fetchTranslationBatch([text], lang);
    return arr[0];
  }

  /* ---------------- 4. Background Pre-Warm Cache & 5-Question Prefetch ---------------- */
  let prewarmTimer = null;

  function collectPrewarmStrings() {
    const texts = new Set();
    const add = (s) => {
      const clean = String(s || '').trim();
      if (clean && clean.length >= 2 && clean.length <= 220 && !shouldSkipText(clean)) {
        texts.add(clean);
      }
    };

    /* 1. Gelar Level, 5 Liga, Salam, & String Umum Dashboard/Study Room/Settings */
    if (EK.i18n && EK.i18n.SOURCE_ID) {
      [
        'greeting.morning', 'greeting.afternoon', 'greeting.evening', 'greeting.night',
        'rank.1', 'rank.2', 'rank.3', 'rank.4', 'rank.5', 'rank.6', 'rank.7', 'rank.8',
        'league.bronze', 'league.silver', 'league.gold', 'league.sapphire', 'league.emerald',
        'dash.dailyGoalReached', 'dash.daysInRow', 'dash.readySummit', 'dash.statusPassed',
        'dash.statusProgress', 'dash.statusNeedPractice', 'dash.weeklyStats', 'dash.weeklyXpTitle',
        'dash.mountainProgressTitle', 'dash.openMap', 'dash.dailyQuestsEyebrow', 'dash.dailyQuestsTitle',
        'dash.playFlashChallenge', 'dash.smartRecEyebrow', 'dash.focusReviewTitle', 'dash.openMaterial',
        'dash.top5Eyebrow', 'mtn.stopwatchTitle', 'mtn.correctWrong', 'mtn.summitsLabel',
        'mtn.answerBtn', 'mtn.practiceBtn', 'mtn.legendDone', 'mtn.legendActive', 'mtn.legendLocked',
        'learn.catConcept', 'learn.catPractice', 'learn.catHots', 'learn.readInApp', 'learn.downloadPdf',
        'qb.hubDrillTitle', 'qb.hubDrillDesc', 'qb.hubTryoutTitle', 'qb.hubTryoutDesc', 'qb.hubRecapTitle',
        'qb.diffAll', 'qb.diffStandard', 'qb.diffMedium', 'qb.diffExtreme',
        'qb.typeKasus', 'qb.typeHitungan', 'qb.typeAkuntansi', 'qb.typeSebabAkibat', 'qb.typeKompleks',
        'qb.predMaster', 'qb.predGood', 'qb.predRetry', 'qb.viewExplanation', 'qb.hideExplanation',
        'qb.retryWrong', 'tutor.allChats', 'tutor.calcTitle', 'tutor.sendToChat', 'tutor.tryAsking',
        'lb.challengeHubTitle', 'lb.dailyQuestsTitle', 'lb.weeklyExpTitle', 'lb.leaguesTitle',
        'lb.climberRankTitle', 'lb.speedrunTitle', 'lb.suddenDeathTitle', 'lb.bossBattleTitle',
        'notif.inboxTitle', 'notif.sendTestBtn',
      ].forEach((k) => {
        const val = EK.i18n.SOURCE_ID[k];
        if (val && !val.includes('{')) add(val);
      });
    }

    const myGrade = EK.store && typeof EK.store.userGrade === 'function' ? EK.store.userGrade() : 11;

    /* 2. Daftar Bab Kurikulum Kelas Aktif */
    if (EK.data && Array.isArray(EK.data.chapters)) {
      EK.data.chapters
        .filter((c) => Number(c.grade_level || c.kelas) === myGrade)
        .forEach((c) => {
          add(c.title);
          add(c.subtitle);
        });
    }

    /* 3. Jalur Gunung & Topik Pos Kelas Aktif */
    if (EK.data && Array.isArray(EK.data.trails)) {
      EK.data.trails
        .filter((tr) => Number(tr.grade) === myGrade)
        .forEach((tr) => {
          add(tr.name);
          add(tr.desc);
          (tr.nodes || []).forEach((n) => add(n.topic));
        });
    }

    /* 4. Daftar Paket, Bab, & Sub-Bab Bank Soal HOTS Kelas Aktif */
    const allowedPkgCodes = myGrade === 10 ? ['EKO-X01'] : myGrade === 12 ? ['EKO-XII03', 'UTBK-HOTS'] : ['EKO-XI02'];
    if (EK.data && EK.data.hotsBank && Array.isArray(EK.data.hotsBank.HOTS_PACKAGES)) {
      EK.data.hotsBank.HOTS_PACKAGES
        .filter((p) => allowedPkgCodes.includes(p.code))
        .forEach((p) => {
          add(p.title);
          add(p.subtitle);
          (p.chapters || []).forEach((ch) => {
            add(ch.title);
            (ch.subchapters || []).forEach((sc) => add(sc.title));
          });
        });
    }

    /* 5. Misi Harian & Mingguan */
    if (EK.data && EK.data.challengeHub) {
      if (typeof EK.data.challengeHub.getDailyQuests === 'function') {
        EK.data.challengeHub.getDailyQuests(myGrade).forEach((q) => { add(q.title); add(q.desc); });
      }
      if (typeof EK.data.challengeHub.getWeeklyQuests === 'function') {
        EK.data.challengeHub.getWeeklyQuests(myGrade).forEach((q) => { add(q.title); add(q.desc); });
      }
    }

    return Array.from(texts);
  }

  /**
   * Background Pre-Warm Cache paralel (4 batch serentak × maks 15 string) saat
   * pengguna memilih bahasa baru di Pengaturan agar 90%+ layar lain tampil 0ms!
   */
  async function prewarmLanguageCache(targetLang = getActiveLang()) {
    const lang = String(targetLang || 'id');
    if (lang === 'id') return { warmed: 0 };
    const gen = activeGeneration;
    const reqId = activeLangRequestId;
    const allStrings = collectPrewarmStrings();
    const cache = getLangCache(lang);
    const uncached = allStrings.filter((s) => !lookupStatic(s, lang) && !cache.has(s));
    if (!uncached.length) return { warmed: 0, alreadyCached: allStrings.length };

    /* Pecah jadi gelombang paralel hemat rate-limit (2 batch serentak) agar tidak memicu HTTP 429 */
    const chunks = chunkTexts(uncached);
    let warmed = 0;
    for (let i = 0; i < chunks.length; i += 2) {
      if (gen !== activeGeneration || reqId !== activeLangRequestId) break;
      const slice = chunks.slice(i, i + 2);
      await Promise.all(slice.map((ch) => fetchTranslationBatch(ch, lang, { requestId: reqId }).catch(() => [])));
      warmed += slice.reduce((a, b) => a + b.length, 0);
    }
    return { warmed, totalCandidates: allStrings.length };
  }

  /**
   * Prefetch 5 soal HOTS berikutnya di latar belakang (`#(currentIndex+1)` s.d. `#(currentIndex+5)`):
   * menerjemahkan & meng-cache stem, 5 opsi A–E, formulaHint, & pembahasan agar klik
   * "Soal Berikutnya" langsung tampil 0ms tanpa jeda!
   */
  async function prefetchUpcomingQuestions(subchapterCode, currentIndex, targetLang = getActiveLang(), count = 5) {
    const lang = String(targetLang || 'id');
    if (lang === 'id' || !subchapterCode) return { prefetched: 0 };
    const bank = EK.data && EK.data.hotsBank;
    if (!bank || !bank.SUBCHAPTER_MAP || typeof bank.getInstantQuestion !== 'function') return { prefetched: 0 };
    const sc = bank.SUBCHAPTER_MAP.get(subchapterCode);
    if (!sc) return { prefetched: 0 };

    const total = Number(sc.questionCount) || 24;
    const start = Math.max(1, Number(currentIndex) + 1);
    const end = Math.min(total, start + Math.max(1, Number(count) || 5) - 1);
    if (start > end) return { prefetched: 0 };

    const texts = [];
    const pushWithLines = (str) => {
      const s = String(str || '').trim();
      if (!s) return;
      texts.push(s);
      if (s.includes('\n')) {
        s.split('\n').forEach((ln) => {
          const cleanLn = ln.trim();
          if (cleanLn && !shouldSkipText(cleanLn)) texts.push(cleanLn);
        });
      }
    };
    for (let idx = start; idx <= end; idx++) {
      const q = bank.getInstantQuestion(subchapterCode, idx);
      if (!q) continue;
      if (q.stem) pushWithLines(q.stem);
      if (Array.isArray(q.opts)) q.opts.forEach((o) => o && pushWithLines(o));
      if (q.formulaHint) pushWithLines(q.formulaHint);
      if (q.explanation) pushWithLines(q.explanation);
    }
    if (!texts.length) return { prefetched: 0 };

    await fetchTranslationBatch(texts, lang);
    return { prefetched: end - start + 1, textsCount: texts.length };
  }

  /* ---------------- 5. DOM Subtree Translator + Anti-Flicker + WeakMap Source Memory ---------------- */
  const origTextMap = new WeakMap();
  const lastAppliedTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const lastAppliedAttrMap = new WeakMap();

  let isApplying = false;
  let activeGeneration = 0;
  let currentLang = 'id';
  let observer = null;
  let debounceTimer = null;
  let docOrigTitle = null;

  function getActiveLang() {
    if (EK.i18n && typeof EK.i18n.getLanguage === 'function') {
      return EK.i18n.getLanguage() || 'id';
    }
    return currentLang || 'id';
  }

  const PROTECTED_TIMER_IDS = new Set(['qbTimerValue', 'qbTimerPill', 'otpCountdownClock', 'qmTimer']);

  function isProtectedElement(el) {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      if (SKIP_TAGS.has(String(cur.tagName || '').toUpperCase())) return true;
      if (cur.id && PROTECTED_TIMER_IDS.has(String(cur.id))) return true;
      if (typeof cur.hasAttribute === 'function') {
        if (
          cur.getAttribute('data-no-translate') === 'true' ||
          cur.hasAttribute('data-no-translate') ||
          cur.hasAttribute('data-countdown') ||
          cur.hasAttribute('data-stopwatch') ||
          cur.hasAttribute('data-sr-timer') ||
          cur.hasAttribute('data-q-timer')
        ) {
          return true;
        }
      }
      if (cur.classList && typeof cur.classList.contains === 'function') {
        if (cur.classList.contains('pomo-clock') || cur.classList.contains('qb-timer-pill')) {
          return true;
        }
      }
      cur = cur.parentElement || cur.parentNode;
    }
    return false;
  }

  function isRtlProtectedText(text) {
    const s = String(text || '').trim();
    if (!s) return false;
    return (
      /^Rp\s?[\d.,]+/i.test(s) ||
      /^\(\d{2}\.\d{2}\.\d{2}\)$/.test(s) ||
      /^(?:EKO-[A-Z0-9]{2,8}|UTBK-HOTS)$/i.test(s) ||
      /^\d{1,2}:\d{2}(?::\d{2}|\.\d{2})?$/.test(s) ||
      /\bH\s*=\s*U\s*\+\s*M\b/.test(s) ||
      /\bQd\s*=\s*Qs\b/.test(s) ||
      /\bY\s*=\s*C\s*\+\s*I\s*\+\s*G/.test(s)
    );
  }

  function applyRtlGuards(rootEl, isRtl) {
    if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return;
    try {
      const sel = '[data-stopwatch], .qb-code-pill, .qb-timer-pill, .pomo-clock, .calc-result-val, .qb-formula-hint, .ltr-isolate';
      rootEl.querySelectorAll(sel).forEach((el) => {
        if (isRtl) el.setAttribute('dir', 'ltr');
        else if (el.getAttribute('dir') === 'ltr' && !el.hasAttribute('data-force-ltr')) {
          el.removeAttribute('dir');
        }
      });
    } catch (e) {}
  }

  function resolveInitialOrig(curVal, lang) {
    /* Jika teks ini merupakan hasil kamus statis dari bahasa aktif ATAU bahasa sebelumnya
       (mis. "Chapter 4" dari English sebelum pindah ke Japanese), petakan balik ke sumber
       Bahasa Indonesia asli ("Bab 4") agar tidak pernah bocor antar-bahasa! */
    if (EK.i18n && typeof EK.i18n.lookupOriginalFromStatic === 'function') {
      const origFromStatic = EK.i18n.lookupOriginalFromStatic(curVal, lang);
      if (origFromStatic) {
        const expectedInActive = lang !== 'id' ? lookupStatic(origFromStatic, lang) : origFromStatic;
        const alreadyStatic = Boolean(expectedInActive && String(expectedInActive).trim() === String(curVal || '').trim());
        return { orig: preserveEdgeWhitespace(curVal, origFromStatic), alreadyStatic };
      }
    }
    return { orig: curVal, alreadyStatic: false };
  }

  function collectTargets(rootEl, activeLang = getActiveLang()) {
    const textNodes = [];
    const attrEntries = [];
    if (!rootEl) return { textNodes, attrEntries };

    const inspectElement = (el) => {
      if (!el || el.nodeType !== 1) return false;
      if (isProtectedElement(el)) return false;

      if (typeof el.getAttribute === 'function') {
        ['placeholder', 'title'].forEach((attr) => {
          const val = el.getAttribute(attr);
          if (val && String(val).trim()) {
            let oMap = origAttrMap.get(el);
            let lMap = lastAppliedAttrMap.get(el);
            if (!oMap) { oMap = {}; origAttrMap.set(el, oMap); }
            if (!lMap) { lMap = {}; lastAppliedAttrMap.set(el, lMap); }
            const attrLangKey = `__ekoAttrLang_${attr}`;
            if (el[attrLangKey] === activeLang && lMap[attr] === val) {
              return;
            }
            if (oMap[attr] === undefined || (lMap[attr] !== undefined && val !== lMap[attr])) {
              const res = resolveInitialOrig(val, activeLang);
              oMap[attr] = res.orig;
              el[`__ekoOrig${attr === 'placeholder' ? 'Placeholder' : 'Title'}`] = res.orig;
              if (res.alreadyStatic) {
                lMap[attr] = val;
                el[attrLangKey] = activeLang;
                return;
              }
            }
            const origVal = oMap[attr];
            if (origVal && !shouldSkipText(origVal)) {
              attrEntries.push({ el, attr, orig: origVal });
            }
          }
        });
      }
      return true;
    };

    const registerTextNode = (node, curVal, isMockEl) => {
      const lastApplied = lastAppliedTextMap.get(node);
      if (node.__ekoTranslatedLang === activeLang && lastApplied === curVal) {
        return;
      }
      if (!origTextMap.has(node) || (lastApplied !== undefined && curVal !== lastApplied)) {
        const res = resolveInitialOrig(curVal, activeLang);
        origTextMap.set(node, res.orig);
        node.__ekoOrigText = res.orig;
        if (res.alreadyStatic) {
          lastAppliedTextMap.set(node, curVal);
          node.__ekoTranslatedLang = activeLang;
          return;
        }
      }
      const origVal = origTextMap.get(node);
      if (origVal && !shouldSkipText(origVal)) {
        textNodes.push(isMockEl ? { node, isMockEl: true, orig: origVal } : { node, orig: origVal });
      }
    };

    if (typeof document !== 'undefined' && typeof document.createTreeWalker === 'function' && rootEl.nodeType === 1 && typeof rootEl.childNodes !== 'undefined') {
      if (inspectElement(rootEl)) {
        const walker = document.createTreeWalker(rootEl, 1 | 4, null);
        let node = walker.nextNode();
        while (node) {
          if (node.nodeType === 1) {
            inspectElement(node);
          } else if (node.nodeType === 3) {
            const parent = node.parentElement || node.parentNode;
            if (parent && !isProtectedElement(parent)) {
              const curVal = String(node.nodeValue ?? '');
              if (curVal.trim()) {
                registerTextNode(node, curVal, false);
                if (activeLang === 'ar' && isRtlProtectedText(curVal) && parent.setAttribute) {
                  parent.setAttribute('dir', 'ltr');
                }
              }
            }
          }
          node = walker.nextNode();
        }
      }
      return { textNodes, attrEntries };
    }

    const walkMock = (el) => {
      if (!inspectElement(el)) return;
      const kids = el.childNodes || el.children || [];
      if (el._text && String(el._text).trim() && (!kids.length || !el.childNodes)) {
        registerTextNode(el, String(el._text), true);
      }
      for (let i = 0; i < kids.length; i++) {
        const ch = kids[i];
        if (!ch) continue;
        if (ch.nodeType === 3) {
          const curVal = String(ch.nodeValue ?? '');
          if (curVal.trim()) registerTextNode(ch, curVal, false);
        } else if (ch.nodeType === 1) {
          walkMock(ch);
        }
      }
    };
    walkMock(rootEl);
    return { textNodes, attrEntries };
  }

  function applyNodeValue(item, value, appliedLang = null) {
    if (appliedLang !== null) {
      item.node.__ekoTranslatedLang = appliedLang;
    } else {
      item.node.__ekoTranslatedLang = null;
    }
    if (item.isMockEl) {
      lastAppliedTextMap.set(item.node, value);
      item.node._text = value;
      if (!item.node.children || !item.node.children.length) {
        item.node._innerHTML = value;
      }
      return;
    }
    lastAppliedTextMap.set(item.node, value);
    item.node.nodeValue = value;
  }

  function applyAttrValue(item, value, appliedLang = null) {
    let lMap = lastAppliedAttrMap.get(item.el);
    if (!lMap) { lMap = {}; lastAppliedAttrMap.set(item.el, lMap); }
    lMap[item.attr] = value;
    item.el[`__ekoAttrLang_${item.attr}`] = appliedLang;
    item.el.setAttribute(item.attr, value);
  }

  async function translateDocumentTitle(targetLang) {
    try {
      if (typeof document === 'undefined' || typeof document.title !== 'string') return;
      if (docOrigTitle === null) docOrigTitle = document.title;
      if (!docOrigTitle || shouldSkipText(docOrigTitle)) return;
      if (targetLang === 'id') {
        document.title = docOrigTitle;
        return;
      }
      const staticHit = lookupStatic(docOrigTitle.trim(), targetLang);
      if (staticHit) {
        document.title = staticHit;
        return;
      }
      const cached = getCached(docOrigTitle, targetLang);
      if (cached) {
        document.title = cached;
        return;
      }
      const tr = await translateText(docOrigTitle, targetLang);
      if (getActiveLang() === targetLang && tr) {
        document.title = tr;
      }
    } catch (e) {}
  }

  /**
   * Anti-Flicker Subtree Translator (Tanpa `.eko-translating` / Tanpa Meredupkan Halaman!):
   * - Tahap 1 (0ms sinkron): Terapkan seluruh hit dari Kamus Statis 0ms & Cache LRU 0ms.
   * - Tandai setiap node selesai dengan `node.__ekoTranslatedLang = lang` agar skip 0ms di pass berikutnya.
   * - Konten dinamis yang belum ter-cache diambil secara paralel di latar belakang dan diganti mulus tanpa kedipan!
   */
  async function translateSubtree(rootElement, targetLang = getActiveLang()) {
    const root = rootElement || (typeof document !== 'undefined' ? document.body : null);
    if (!root) return { translated: 0, fromCache: 0, fetched: 0 };

    const lang = String(targetLang || 'id');
    const gen = activeGeneration;
    const reqId = activeLangRequestId;
    const isRtl = lang === 'ar';

    applyRtlGuards(root, isRtl);

    const { textNodes, attrEntries } = collectTargets(root, lang);

    if (lang === 'id') {
      isApplying = true;
      try {
        textNodes.forEach((item) => applyNodeValue(item, item.orig, 'id'));
        attrEntries.forEach((item) => applyAttrValue(item, item.orig, 'id'));
      } finally {
        isApplying = false;
      }
      if (!rootElement || (typeof document !== 'undefined' && root === document.body)) {
        translateDocumentTitle('id');
      }
      return { translated: textNodes.length + attrEntries.length, fromCache: textNodes.length + attrEntries.length, fetched: 0 };
    }

    const cache = getLangCache(lang);
    const missingUnique = [];
    const missingSet = new Set();
    let cacheHits = 0;

    /* Tahap 1: Terapkan semua kamus statis + cache LRU secara sinkron (0ms!) */
    isApplying = true;
    try {
      textNodes.forEach((item) => {
        const trimmed = item.orig.trim();
        const staticHit = lookupStatic(trimmed, lang);
        if (staticHit !== null) {
          applyNodeValue(item, preserveEdgeWhitespace(item.orig, staticHit), lang);
          cacheHits++;
          return;
        }
        const hit = cache.get(trimmed);
        if (hit !== undefined) {
          touchLru(cache, trimmed, hit);
          applyNodeValue(item, preserveEdgeWhitespace(item.orig, hit), lang);
          cacheHits++;
        } else {
          applyNodeValue(item, item.orig, null);
          if (!missingSet.has(trimmed)) {
            missingSet.add(trimmed);
            missingUnique.push(trimmed);
          }
        }
      });

      attrEntries.forEach((item) => {
        const trimmed = item.orig.trim();
        const staticHit = lookupStatic(trimmed, lang);
        if (staticHit !== null) {
          applyAttrValue(item, preserveEdgeWhitespace(item.orig, staticHit), lang);
          cacheHits++;
          return;
        }
        const hit = cache.get(trimmed);
        if (hit !== undefined) {
          touchLru(cache, trimmed, hit);
          applyAttrValue(item, preserveEdgeWhitespace(item.orig, hit), lang);
          cacheHits++;
        } else {
          applyAttrValue(item, item.orig, null);
          if (!missingSet.has(trimmed)) {
            missingSet.add(trimmed);
            missingUnique.push(trimmed);
          }
        }
      });
    } finally {
      isApplying = false;
    }

    if (!missingUnique.length) {
      if (!rootElement || (typeof document !== 'undefined' && root === document.body)) {
        translateDocumentTitle(lang);
      }
      return { translated: cacheHits, fromCache: cacheHits, fetched: 0 };
    }

    await fetchTranslationBatch(missingUnique, lang, { requestId: reqId });

    if (gen !== activeGeneration || reqId !== activeLangRequestId) {
      return { translated: cacheHits, fromCache: cacheHits, fetched: missingUnique.length, stale: true };
    }

    const updatedCache = getLangCache(lang);
    let newlyApplied = 0;
    const liveTargets = collectTargets(root, lang);
    isApplying = true;
    try {
      liveTargets.textNodes.forEach((item) => {
        const trimmed = item.orig.trim();
        const tr = lookupStatic(trimmed, lang) ?? updatedCache.get(trimmed);
        if (tr !== undefined) {
          applyNodeValue(item, preserveEdgeWhitespace(item.orig, tr), lang);
          newlyApplied++;
        }
      });
      liveTargets.attrEntries.forEach((item) => {
        const trimmed = item.orig.trim();
        const tr = lookupStatic(trimmed, lang) ?? updatedCache.get(trimmed);
        if (tr !== undefined) {
          applyAttrValue(item, preserveEdgeWhitespace(item.orig, tr), lang);
          newlyApplied++;
        }
      });
    } finally {
      isApplying = false;
    }

    if (!rootElement || (typeof document !== 'undefined' && root === document.body)) {
      translateDocumentTitle(lang);
    }
    return { translated: cacheHits + newlyApplied, fromCache: cacheHits, fetched: missingUnique.length };
  }

  /* ---------------- 6. Smart MutationObserver (Abaikan Timer/Angka & Node Terterjemah) ---------------- */
  function isIgnorableMutationNode(node, lang) {
    if (!node) return true;
    if (node.nodeType === 3) {
      const parent = node.parentElement || node.parentNode;
      if (parent && isProtectedElement(parent)) return true;
      const raw = String(node.nodeValue ?? '');
      const trimmed = raw.trim();
      if (!trimmed || NUMERIC_OR_TIMER_RE.test(trimmed) || COUNTDOWN_TEXT_RE.test(trimmed) || shouldSkipText(trimmed)) {
        return true;
      }
      if (node.__ekoTranslatedLang === lang && lastAppliedTextMap.get(node) === raw) {
        return true;
      }
      return false;
    }
    if (node.nodeType === 1) {
      if (isProtectedElement(node)) return true;
      const trimmed = String(node.textContent || '').trim();
      if (!trimmed || NUMERIC_OR_TIMER_RE.test(trimmed) || COUNTDOWN_TEXT_RE.test(trimmed) || shouldSkipText(trimmed)) {
        return true;
      }
      return false;
    }
    return true;
  }

  function shouldIgnoreMutation(m, lang = getActiveLang()) {
    if (!m || lang === 'id') return true;
    if (m.type === 'childList') {
      if (m.target && isProtectedElement(m.target)) return true;
      if (!m.addedNodes || !m.addedNodes.length) return true;
      for (let j = 0; j < m.addedNodes.length; j++) {
        if (!isIgnorableMutationNode(m.addedNodes[j], lang)) return false;
      }
      return true;
    }
    if (m.type === 'characterData') {
      return isIgnorableMutationNode(m.target, lang);
    }
    if (m.type === 'attributes' && m.target && (m.attributeName === 'placeholder' || m.attributeName === 'title')) {
      if (isProtectedElement(m.target)) return true;
      const curAttr = String(m.target.getAttribute(m.attributeName) || '').trim();
      if (!curAttr || NUMERIC_OR_TIMER_RE.test(curAttr) || COUNTDOWN_TEXT_RE.test(curAttr) || shouldSkipText(curAttr)) {
        return true;
      }
      const lMap = lastAppliedAttrMap.get(m.target);
      if (lMap && curAttr === String(lMap[m.attributeName] || '').trim()) return true;
      return false;
    }
    return true;
  }

  function scheduleTranslate(root = null) {
    const lang = getActiveLang();
    if (lang === 'id') return;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      const active = getActiveLang();
      if (active !== 'id' && typeof document !== 'undefined' && document.body) {
        translateSubtree(root || document.body, active);
      }
    }, OBSERVER_DEBOUNCE_MS);
  }

  function startObserver() {
    if (observer || typeof MutationObserver === 'undefined' || typeof document === 'undefined' || !document.body) {
      return;
    }
    observer = new MutationObserver((mutations) => {
      if (isApplying) return;
      const lang = getActiveLang();
      if (lang === 'id') return;

      let hasRelevantChange = false;
      for (let i = 0; i < mutations.length; i++) {
        if (!shouldIgnoreMutation(mutations[i], lang)) {
          hasRelevantChange = true;
          break;
        }
      }

      if (hasRelevantChange) {
        scheduleTranslate(document.body);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title'],
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (prewarmTimer) {
      clearTimeout(prewarmTimer);
      prewarmTimer = null;
    }
  }

  async function setLanguage(nextLang) {
    currentLang = String(nextLang || 'id');
    activeGeneration += 1;
    activeLangRequestId += 1;
    const genSnap = activeGeneration;
    const reqSnap = activeLangRequestId;

    /* Batalkan seluruh request translasi bahasa sebelumnya (anti-race saat pindah bahasa cepat) */
    if (activeAbortController) {
      try { activeAbortController.abort(); } catch (e) {}
    }
    activeAbortController = typeof AbortController !== 'undefined' ? new AbortController() : null;

    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (prewarmTimer) {
      clearTimeout(prewarmTimer);
      prewarmTimer = null;
    }
    startObserver();

    let res = { translated: 0, fromCache: 0, fetched: 0 };
    if (typeof document !== 'undefined' && document.body) {
      res = await translateSubtree(document.body, currentLang);
    }

    /* Jalankan Background Pre-Warm Cache setelah layar utama tuntas agar tidak berebut rate-limit */
    if (currentLang !== 'id') {
      const langSnap = currentLang;
      prewarmTimer = setTimeout(() => {
        prewarmTimer = null;
        if (genSnap === activeGeneration && reqSnap === activeLangRequestId && getActiveLang() === langSnap) {
          prewarmLanguageCache(langSnap).catch(() => {});
        }
      }, 1400);
    }

    return res;
  }

  function bootIfReady() {
    currentLang = getActiveLang();
    startObserver();
    if (currentLang !== 'id' && typeof document !== 'undefined' && document.body) {
      translateSubtree(document.body, currentLang);
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootIfReady);
    } else {
      setTimeout(bootIfReady, 0);
    }
  }

  EK.liveTranslator = {
    CACHE_PREFIX,
    MAX_CACHE_ENTRIES,
    OBSERVER_DEBOUNCE_MS,
    API_LANG_MAP,
    BATCH_DELIMITER,
    NUMERIC_OR_TIMER_RE,
    mapApiLang,
    isTranslationValid,
    isLongOrComplexText,
    shouldSkipText,
    shouldIgnoreMutation,
    isProtectedElement,
    maskProtectedTokens,
    restoreProtectedTokens,
    getCached,
    setCached,
    clearCache,
    getCacheStats,
    fetchTranslationBatch,
    translateText,
    translateSubtree,
    prewarmLanguageCache,
    prefetchUpcomingQuestions,
    setLanguage,
    startObserver,
    stopObserver,
    scheduleTranslate,
    flushCacheNow,
  };
})();
