// Modular Local Translation Cache (L1 Memory + IndexedDB primary + LRU localStorage fallback + L2 Remote Provider hook)
// Ready for Step 2 Supabase Shared Cache via EK.translationCache.registerRemoteProvider({ getBatch, setBatch }).
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CACHE_VERSION = 'v4';
  const DB_NAME = 'ekopuncak_translation_cache_v4';
  const DB_VERSION = 1;
  const STORE_NAME = 'entries';

  const LS_PREFIX = 'ekopuncak_tcache_v4_';
  const LEGACY_LS_PREFIXES = ['ekopuncak_ct_v1_', 'ekopuncak_ct_v2_', 'ekopuncak_ct_v3_'];

  const MAX_MEMORY_PER_LANG = 12000;
  const MAX_IDB_PER_LANG = 15000;
  const MAX_LS_ENTRIES_PER_LANG = 350;
  const MAX_LS_CHARS_PER_LANG = 260000;
  const REMOTE_GET_TIMEOUT_MS = 3500;
  const IDB_HYDRATE_WAIT_MS = 300;
  const PERSIST_DEBOUNCE_MS = 180;

  const memoryByLang = new Map(); // lang -> Map<key, translatedText>
  const outputSetByLang = new Map(); // lang -> Set<translatedText>
  const hydratedLangs = new Set();
  const hydratePromises = new Map();
  const pendingWritesByLang = new Map(); // lang -> Map<key, entryRecord>
  const persistTimers = new Map();
  const hydrateListeners = new Set();

  let idbPromise = null;
  let idbDisabled = false;
  let activeBackend = 'memory';
  let remoteProvider = null;

  // Purge legacy localStorage translation caches (v1/v2/v3) so 5MB quota is not polluted
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && LEGACY_LS_PREFIXES.some((p) => k.indexOf(p) === 0)) {
          localStorage.removeItem(k);
        }
      }
    }
  } catch (e) {}

  function normalizeLang(lang) {
    if (EK.i18n && typeof EK.i18n.normalizeCode === 'function') {
      return EK.i18n.normalizeCode(lang) || 'id';
    }
    const raw = String(lang || '').trim();
    return raw || 'id';
  }

  function normalizeSourceText(text) {
    return String(text ?? '')
      .replace(/\r\n/g, '\n')
      .trim();
  }

  // Dual 32-bit FNV-1a hash + exact length -> deterministic, collision-resistant, <= 36 chars total key
  function hashSource(sourceText) {
    const s = normalizeSourceText(sourceText);
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193 ^ 0x9e3779b9;
    for (let i = 0; i < s.length; i += 1) {
      const ch = s.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + (i & 0xff);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `h${(h1 >>> 0).toString(36)}_${(h2 >>> 0).toString(36)}_${s.length}`;
  }

  function makeKey(targetLang, sourceText, version = CACHE_VERSION) {
    const lang = normalizeLang(targetLang);
    const ver = String(version || CACHE_VERSION).trim() || CACHE_VERSION;
    const hash = hashSource(sourceText);
    return `${ver}:${lang}:${hash}`;
  }

  function getMemoryMap(lang) {
    const norm = normalizeLang(lang);
    let map = memoryByLang.get(norm);
    if (!map) {
      map = new Map();
      memoryByLang.set(norm, map);
    }
    return map;
  }

  function recordOutput(lang, translatedText) {
    const norm = normalizeLang(lang);
    if (!translatedText || norm === 'id') return;
    const clean = String(translatedText).trim();
    if (!clean) return;
    let set = outputSetByLang.get(norm);
    if (!set) {
      set = new Set();
      outputSetByLang.set(norm, set);
    }
    if (set.size > MAX_MEMORY_PER_LANG * 2) {
      const first = set.values().next().value;
      if (first !== undefined) set.delete(first);
    }
    set.add(clean);
  }

  function isKnownTranslatedOutput(lang, text) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !text) return false;
    const set = outputSetByLang.get(norm);
    return Boolean(set && set.has(String(text).trim()));
  }

  function putMemory(lang, key, translatedText) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !key || typeof translatedText !== 'string') return;
    const clean = translatedText.trim();
    if (!clean) return;
    const map = getMemoryMap(norm);
    if (map.has(key)) map.delete(key);
    map.set(key, clean);
    recordOutput(norm, clean);
    while (map.size > MAX_MEMORY_PER_LANG) {
      const oldest = map.keys().next().value;
      if (oldest === undefined) break;
      map.delete(oldest);
    }
  }

  function openIdb() {
    if (idbDisabled) return Promise.resolve(null);
    if (idbPromise) return idbPromise;
    if (typeof indexedDB === 'undefined' || !indexedDB || typeof indexedDB.open !== 'function') {
      idbDisabled = true;
      activeBackend = typeof localStorage !== 'undefined' ? 'localstorage' : 'memory';
      return Promise.resolve(null);
    }

    idbPromise = new Promise((resolve) => {
      let settled = false;
      const done = (db) => {
        if (settled) return;
        settled = true;
        if (!db) {
          idbDisabled = true;
          activeBackend = typeof localStorage !== 'undefined' ? 'localstorage' : 'memory';
        } else {
          activeBackend = 'indexeddb';
        }
        resolve(db);
      };
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          try {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
              store.createIndex('by_lang', 'lang', { unique: false });
              store.createIndex('by_last_access', 'lastAccess', { unique: false });
            }
          } catch (e) {}
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => {
            try { db.close(); } catch (e) {}
            idbPromise = null;
          };
          done(db);
        };
        req.onerror = () => done(null);
        req.onblocked = () => done(null);
      } catch (e) {
        done(null);
      }
    });
    return idbPromise;
  }

  // Bounded LRU localStorage fallback (used only if IndexedDB is unavailable)
  function readLsFallback(lang) {
    const norm = normalizeLang(lang);
    const out = [];
    try {
      if (typeof localStorage === 'undefined') return out;
      const raw = localStorage.getItem(`${LS_PREFIX}${norm}`);
      if (!raw) return out;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return out;
      const entries = Array.isArray(parsed.entries) ? parsed.entries : [];
      for (let i = 0; i < entries.length; i += 1) {
        const rec = entries[i];
        if (rec && typeof rec.k === 'string' && typeof rec.v === 'string' && rec.v) {
          out.push({ key: rec.k, value: rec.v, lastAccess: Number(rec.t) || 0 });
        }
      }
    } catch (e) {}
    return out;
  }

  function writeLsFallback(lang) {
    const norm = normalizeLang(lang);
    try {
      if (typeof localStorage === 'undefined') return;
      const map = getMemoryMap(norm);
      const keys = Array.from(map.keys());
      // Keep most recently added/accessed entries within strict count and byte limits
      const selected = [];
      let totalChars = 0;
      for (let i = keys.length - 1; i >= 0 && selected.length < MAX_LS_ENTRIES_PER_LANG; i -= 1) {
        const k = keys[i];
        const v = map.get(k);
        if (!v) continue;
        const sizeEst = k.length + v.length + 24;
        if (totalChars + sizeEst > MAX_LS_CHARS_PER_LANG && selected.length > 0) break;
        selected.push({ k, v, t: Date.now() });
        totalChars += sizeEst;
      }
      selected.reverse();
      const payload = JSON.stringify({ v: CACHE_VERSION, entries: selected });
      try {
        localStorage.setItem(`${LS_PREFIX}${norm}`, payload);
      } catch (quotaErr) {
        // Evict half on QuotaExceededError
        const trimmed = selected.slice(Math.floor(selected.length / 2));
        localStorage.setItem(`${LS_PREFIX}${norm}`, JSON.stringify({ v: CACHE_VERSION, entries: trimmed }));
      }
    } catch (e) {}
  }

  async function pruneIdbLangIfNeeded(db, lang) {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const idx = store.index('by_lang');
      const countReq = idx.count(IDBKeyRange.only(lang));
      await new Promise((resolve) => {
        countReq.onsuccess = () => {
          const cnt = Number(countReq.result) || 0;
          if (cnt <= MAX_IDB_PER_LANG) {
            resolve();
            return;
          }
          const toDrop = cnt - Math.floor(MAX_IDB_PER_LANG * 0.85);
          const records = [];
          const cursorReq = idx.openCursor(IDBKeyRange.only(lang));
          cursorReq.onsuccess = (ev) => {
            const cursor = ev.target.result;
            if (cursor) {
              records.push({ key: cursor.primaryKey, t: Number(cursor.value && cursor.value.lastAccess) || 0 });
              cursor.continue();
            } else {
              records.sort((a, b) => a.t - b.t);
              for (let i = 0; i < Math.min(toDrop, records.length); i += 1) {
                store.delete(records[i].key);
              }
              resolve();
            }
          };
          cursorReq.onerror = () => resolve();
        };
        countReq.onerror = () => resolve();
      });
    } catch (e) {}
  }

  async function flushPendingWrites(lang) {
    const norm = normalizeLang(lang);
    const batchMap = pendingWritesByLang.get(norm);
    if (!batchMap || batchMap.size === 0) return;
    const records = Array.from(batchMap.values());
    batchMap.clear();

    const db = await openIdb();
    if (!db) {
      writeLsFallback(norm);
      return;
    }

    try {
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        for (let i = 0; i < records.length; i += 1) {
          store.put(records[i]);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      });
      if (records.length >= 20) {
        pruneIdbLangIfNeeded(db, norm).catch(() => {});
      }
    } catch (e) {
      writeLsFallback(norm);
    }
  }

  function schedulePersist(lang, rec) {
    const norm = normalizeLang(lang);
    if (norm === 'id' || !rec || !rec.key) return;
    let map = pendingWritesByLang.get(norm);
    if (!map) {
      map = new Map();
      pendingWritesByLang.set(norm, map);
    }
    map.set(rec.key, rec);

    if (persistTimers.has(norm)) return;
    const tid = setTimeout(() => {
      persistTimers.delete(norm);
      flushPendingWrites(norm);
    }, PERSIST_DEBOUNCE_MS);
    persistTimers.set(norm, tid);
  }

  function hydrateLang(lang) {
    const norm = normalizeLang(lang);
    if (norm === 'id') return Promise.resolve({ lang: norm, loadedCount: 0, keys: [] });
    if (hydratedLangs.has(norm)) return Promise.resolve({ lang: norm, loadedCount: 0, keys: [] });
    if (hydratePromises.has(norm)) return hydratePromises.get(norm);

    const p = (async () => {
      const newlyLoadedKeys = [];
      const mem = getMemoryMap(norm);
      const db = await openIdb();

      if (db) {
        try {
          const rows = await new Promise((resolve) => {
            const out = [];
            const tx = db.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const idx = store.index('by_lang');
            const req = idx.openCursor(IDBKeyRange.only(norm));
            req.onsuccess = (ev) => {
              const cursor = ev.target.result;
              if (cursor) {
                out.push(cursor.value);
                cursor.continue();
              } else {
                resolve(out);
              }
            };
            req.onerror = () => resolve(out);
          });
          for (let i = 0; i < rows.length; i += 1) {
            const row = rows[i];
            if (!row || !row.key || typeof row.value !== 'string' || !row.value) continue;
            if (row.version && row.version !== CACHE_VERSION) continue;
            if (!mem.has(row.key)) {
              putMemory(norm, row.key, row.value);
              newlyLoadedKeys.push(row.key);
            }
          }
          // Migrate any LS fallback entries into IDB if present
          const lsRows = readLsFallback(norm);
          for (let i = 0; i < lsRows.length; i += 1) {
            const r = lsRows[i];
            if (!mem.has(r.key)) {
              putMemory(norm, r.key, r.value);
              newlyLoadedKeys.push(r.key);
              schedulePersist(norm, {
                key: r.key,
                lang: norm,
                version: CACHE_VERSION,
                value: r.value,
                lastAccess: r.lastAccess || Date.now(),
              });
            }
          }
        } catch (e) {
          const lsRows = readLsFallback(norm);
          for (let i = 0; i < lsRows.length; i += 1) {
            const r = lsRows[i];
            if (!mem.has(r.key)) {
              putMemory(norm, r.key, r.value);
              newlyLoadedKeys.push(r.key);
            }
          }
        }
      } else {
        const lsRows = readLsFallback(norm);
        for (let i = 0; i < lsRows.length; i += 1) {
          const r = lsRows[i];
          if (!mem.has(r.key)) {
            putMemory(norm, r.key, r.value);
            newlyLoadedKeys.push(r.key);
          }
        }
      }

      hydratedLangs.add(norm);
      hydratePromises.delete(norm);

      const res = { lang: norm, loadedCount: newlyLoadedKeys.length, keys: newlyLoadedKeys };
      if (newlyLoadedKeys.length > 0) {
        hydrateListeners.forEach((fn) => {
          try { fn(res); } catch (e) {}
        });
      }
      return res;
    })();

    hydratePromises.set(norm, p);
    return p;
  }

  function onHydrate(fn) {
    if (typeof fn !== 'function') return () => {};
    hydrateListeners.add(fn);
    return () => hydrateListeners.delete(fn);
  }

  function getSync(targetLang, sourceText, version = CACHE_VERSION) {
    const norm = normalizeLang(targetLang);
    if (norm === 'id') return null;
    const key = makeKey(norm, sourceText, version);
    const map = memoryByLang.get(norm);
    if (!map || !map.has(key)) return null;
    const val = map.get(key);
    // Refresh LRU order in memory
    map.delete(key);
    map.set(key, val);
    return val;
  }

  function getSyncByKey(targetLang, key) {
    const norm = normalizeLang(targetLang);
    if (norm === 'id' || !key) return null;
    const map = memoryByLang.get(norm);
    if (!map || !map.has(key)) return null;
    return map.get(key);
  }

  function hasSync(targetLang, sourceText, version = CACHE_VERSION) {
    return getSync(targetLang, sourceText, version) !== null;
  }

  function setSync(targetLang, sourceText, translatedText, version = CACHE_VERSION) {
    const norm = normalizeLang(targetLang);
    if (norm === 'id') return '';
    const clean = String(translatedText ?? '').trim();
    if (!clean) return '';
    const ver = String(version || CACHE_VERSION);
    const hash = hashSource(sourceText);
    const key = `${ver}:${norm}:${hash}`;
    putMemory(norm, key, clean);
    schedulePersist(norm, {
      key,
      lang: norm,
      hash,
      version: ver,
      value: clean,
      lastAccess: Date.now(),
    });
    return key;
  }

  function registerRemoteProvider(provider) {
    if (!provider || typeof provider !== 'object') {
      remoteProvider = null;
      return false;
    }
    if (typeof provider.getBatch !== 'function' && typeof provider.setBatch !== 'function') {
      return false;
    }
    remoteProvider = {
      name: String(provider.name || 'remote_l2'),
      getBatch: typeof provider.getBatch === 'function' ? provider.getBatch : null,
      setBatch: typeof provider.setBatch === 'function' ? provider.setBatch : null,
    };
    return true;
  }

  function unregisterRemoteProvider() {
    remoteProvider = null;
  }

  function getRemoteProvider() {
    return remoteProvider;
  }

  // L1 (Memory) -> L1b (IndexedDB) -> L2 (Optional Remote Provider e.g. Supabase Shared Cache)
  async function resolveBatch(targetLang, items, { version = CACHE_VERSION, signal = null } = {}) {
    const norm = normalizeLang(targetLang);
    const ver = String(version || CACHE_VERSION);
    const hits = new Map();
    const misses = [];

    if (norm === 'id' || !Array.isArray(items) || !items.length) {
      return { hits, misses, l2Hits: 0 };
    }

    if (!hydratedLangs.has(norm)) {
      await Promise.race([
        hydrateLang(norm),
        new Promise((r) => setTimeout(r, IDB_HYDRATE_WAIT_MS)),
      ]);
    }

    const mem = getMemoryMap(norm);
    const seen = new Set();
    for (let i = 0; i < items.length; i += 1) {
      const raw = items[i];
      const text = normalizeSourceText(typeof raw === 'string' ? raw : (raw && raw.text));
      if (!text) continue;
      const hash = hashSource(text);
      const key = `${ver}:${norm}:${hash}`;
      if (seen.has(key)) continue;
      seen.add(key);

      if (mem.has(key)) {
        hits.set(key, mem.get(key));
      } else {
        misses.push({ key, hash, text, version: ver });
      }
    }

    let l2Hits = 0;
    if (misses.length > 0 && remoteProvider && typeof remoteProvider.getBatch === 'function') {
      if (signal && signal.aborted) {
        return { hits, misses, l2Hits: 0 };
      }
      try {
        const l2Res = await Promise.race([
          Promise.resolve(remoteProvider.getBatch(norm, misses, { version: ver, signal })),
          new Promise((resolve) => setTimeout(() => resolve(null), REMOTE_GET_TIMEOUT_MS)),
        ]);
        if (l2Res && typeof l2Res === 'object') {
          const remaining = [];
          const now = Date.now();
          for (let i = 0; i < misses.length; i += 1) {
            const it = misses[i];
            const val = l2Res[it.key] || l2Res[it.hash];
            if (typeof val === 'string' && val.trim()) {
              const clean = val.trim();
              putMemory(norm, it.key, clean);
              schedulePersist(norm, {
                key: it.key,
                lang: norm,
                hash: it.hash,
                version: ver,
                value: clean,
                lastAccess: now,
              });
              hits.set(it.key, clean);
              l2Hits += 1;
            } else {
              remaining.push(it);
            }
          }
          misses.length = 0;
          remaining.forEach((r) => misses.push(r));
        }
      } catch (e) {
        // L2 errors must never break local translation
      }
    }

    return { hits, misses, l2Hits };
  }

  async function persistBatch(targetLang, entries, { version = CACHE_VERSION, writeRemote = true } = {}) {
    const norm = normalizeLang(targetLang);
    const ver = String(version || CACHE_VERSION);
    if (norm === 'id' || !Array.isArray(entries) || !entries.length) return [];

    const now = Date.now();
    const persisted = [];
    for (let i = 0; i < entries.length; i += 1) {
      const e = entries[i];
      if (!e || typeof e.translated !== 'string' || !e.translated.trim()) continue;
      const text = normalizeSourceText(e.text || '');
      const hash = e.hash || (text ? hashSource(text) : '');
      const key = e.key || (hash ? `${ver}:${norm}:${hash}` : '');
      if (!key) continue;
      const clean = e.translated.trim();
      putMemory(norm, key, clean);
      schedulePersist(norm, {
        key,
        lang: norm,
        hash,
        version: ver,
        value: clean,
        lastAccess: now,
      });
      persisted.push({ key, hash, text, translated: clean, version: ver });
    }

    if (writeRemote && persisted.length > 0 && remoteProvider && typeof remoteProvider.setBatch === 'function') {
      try {
        Promise.resolve(remoteProvider.setBatch(norm, persisted, { version: ver })).catch(() => {});
      } catch (e) {}
    }
    return persisted;
  }

  async function clear(targetLang = null) {
    if (targetLang) {
      const norm = normalizeLang(targetLang);
      memoryByLang.delete(norm);
      outputSetByLang.delete(norm);
      hydratedLangs.delete(norm);
      pendingWritesByLang.delete(norm);
      if (persistTimers.has(norm)) {
        clearTimeout(persistTimers.get(norm));
        persistTimers.delete(norm);
      }
      try {
        if (typeof localStorage !== 'undefined') localStorage.removeItem(`${LS_PREFIX}${norm}`);
      } catch (e) {}
      const db = await openIdb();
      if (db) {
        try {
          await new Promise((resolve) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            const idx = store.index('by_lang');
            const req = idx.openCursor(IDBKeyRange.only(norm));
            req.onsuccess = (ev) => {
              const cursor = ev.target.result;
              if (cursor) {
                cursor.delete();
                cursor.continue();
              }
            };
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          });
        } catch (e) {}
      }
      return;
    }

    memoryByLang.clear();
    outputSetByLang.clear();
    hydratedLangs.clear();
    pendingWritesByLang.clear();
    persistTimers.forEach((tid) => clearTimeout(tid));
    persistTimers.clear();
    try {
      if (typeof localStorage !== 'undefined') {
        for (let i = localStorage.length - 1; i >= 0; i -= 1) {
          const k = localStorage.key(i);
          if (k && k.indexOf(LS_PREFIX) === 0) localStorage.removeItem(k);
        }
      }
    } catch (e) {}
    const db = await openIdb();
    if (db) {
      try {
        await new Promise((resolve) => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).clear();
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch (e) {}
    }
  }

  function getStats(targetLang = null) {
    if (targetLang) {
      const norm = normalizeLang(targetLang);
      const mem = memoryByLang.get(norm);
      return {
        version: CACHE_VERSION,
        backend: activeBackend,
        lang: norm,
        memoryCount: mem ? mem.size : 0,
        hydrated: hydratedLangs.has(norm),
        hasRemoteProvider: Boolean(remoteProvider),
        remoteProviderName: remoteProvider ? remoteProvider.name : null,
      };
    }
    let totalMem = 0;
    memoryByLang.forEach((m) => { totalMem += m.size; });
    return {
      version: CACHE_VERSION,
      backend: activeBackend,
      totalMemoryCount: totalMem,
      hydratedLangs: Array.from(hydratedLangs),
      hasRemoteProvider: Boolean(remoteProvider),
      remoteProviderName: remoteProvider ? remoteProvider.name : null,
    };
  }

  // Kick off non-blocking hydration for active language right away
  try {
    const initLang = EK.i18n && typeof EK.i18n.getLanguage === 'function' ? normalizeLang(EK.i18n.getLanguage()) : 'id';
    if (initLang && initLang !== 'id') {
      hydrateLang(initLang).catch(() => {});
    }
    if (EK.i18n && typeof EK.i18n.onChange === 'function') {
      EK.i18n.onChange((meta) => {
        const next = normalizeLang(meta && meta.code ? meta.code : '');
        if (next && next !== 'id') {
          hydrateLang(next).catch(() => {});
        }
      });
    }
  } catch (e) {}

  EK.translationCache = {
    CACHE_VERSION,
    DB_NAME,
    normalizeSourceText,
    hashSource,
    makeKey,
    hydrateLang,
    onHydrate,
    getSync,
    getSyncByKey,
    hasSync,
    setSync,
    isKnownTranslatedOutput,
    resolveBatch,
    persistBatch,
    flushPendingWrites,
    registerRemoteProvider,
    unregisterRemoteProvider,
    getRemoteProvider,
    clear,
    getStats,
  };
})();
