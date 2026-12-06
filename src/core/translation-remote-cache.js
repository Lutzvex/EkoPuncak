// Supabase L2 Shared Translation Cache Provider (src/core/translation-remote-cache.js)
// Registers into `EK.translationCache.registerRemoteProvider({ getBatch, setBatch })`
// to complete the 3-tier lookup flow: L1 (Memory+IndexedDB) -> L2 (Supabase RPC) -> L3 (/api/translate).
//
// Security & Resilience:
//   - Reads use `public.get_translation_cache_batch` (anon + authenticated, max 100 hashes/call, ~2.5s timeout).
//   - Fallback writes use `public.put_translation_cache_batch` (authenticated ONLY, never guests/anon,
//     max 40 entries/call, ON CONFLICT DO NOTHING, skipped when `/api/translate` already wrote server-side).
//   - Lightweight circuit breaker disables L2 temporarily on PGRST202/404 or consecutive network/timeout errors,
//     ensuring 0 console errors and 0 added latency on graceful fallback.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const READ_TIMEOUT_MS = 2400;
  const WRITE_TIMEOUT_MS = 3000;
  const MAX_READ_BATCH = 100;
  const MAX_WRITE_BATCH = 40;
  const MAX_TEXT_CHARS = 5000;

  const MISSING_SCHEMA_COOLDOWN_MS = 10 * 60 * 1000; // 10 min if RPC not migrated yet (PGRST202/404)
  const TRANSIENT_COOLDOWN_MS = 2 * 60 * 1000;       // 2 min after consecutive timeouts/5xx/offline
  const WRITE_AUTH_COOLDOWN_MS = 3 * 60 * 1000;      // 3 min if write RPC rejects auth/role
  const CONSECUTIVE_FAIL_THRESHOLD = 2;
  const MAX_SENT_DEDUP_KEYS = 4000;

  // Exact 26 non-Indonesian target languages matching EkoPuncak's 27 fixed locales
  const ALLOWED_TARGET_LANGS = new Set([
    'ms', 'ja', 'ko', 'zh', 'th', 'vi', 'tl', 'hi', 'ar',
    'en-GB', 'de', 'fr', 'es-ES', 'it', 'nl', 'pt-PT', 'pl', 'tr', 'ru',
    'en-US', 'es-419', 'pt-BR', 'fr-CA',
    'en-AU', 'en-NZ', 'mi',
  ]);

  let readOpenUntil = 0;
  let writeOpenUntil = 0;
  let missingSchemaTripped = false;
  let consecutiveReadFails = 0;
  let consecutiveWriteFails = 0;
  let lastTripReason = '';

  const sentWriteKeys = new Set();
  const inFlightWriteKeys = new Set();

  const stats = {
    readCalls: 0,
    readHits: 0,
    writeCalls: 0,
    writeEntries: 0,
    circuitSkips: 0,
  };

  function getConfig() {
    const cfg = EK.SUPABASE_CONFIG;
    if (!cfg || !cfg.SUPABASE_REST_URL || !cfg.SUPABASE_ANON_KEY) return null;
    const restBase = String(cfg.SUPABASE_REST_URL).replace(/\/+$/, '');
    const anonKey = String(cfg.SUPABASE_ANON_KEY).trim();
    if (!restBase || !anonKey) return null;
    return { restBase, anonKey };
  }

  function isOffline() {
    try {
      return typeof navigator !== 'undefined' && navigator.onLine === false;
    } catch (e) {
      return false;
    }
  }

  function decodeJwtExp(token) {
    try {
      const parts = String(token || '').split('.');
      if (parts.length !== 3) return 0;
      const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const raw = typeof atob === 'function' ? atob(b64 + pad) : '';
      if (!raw) return 0;
      const payload = JSON.parse(raw);
      return Number(payload && payload.exp) || 0;
    } catch (e) {
      return 0;
    }
  }

  function isValidUserJwt(token, anonKey) {
    const tok = String(token || '').trim();
    if (!tok || tok === anonKey) return false;
    const parts = tok.split('.');
    if (parts.length !== 3) return false;
    const exp = decodeJwtExp(tok);
    if (exp && exp - Math.floor(Date.now() / 1000) <= 15) return false;
    return true;
  }

  async function getAuthenticatedUserJwt(anonKey) {
    // 1. Check live supabase-js session if already initialized (never triggers network refresh)
    try {
      const sbClient = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
        const { data } = await sbClient.auth.getSession();
        const tok = data && data.session && data.session.access_token ? String(data.session.access_token).trim() : '';
        if (isValidUserJwt(tok, anonKey)) return tok;
      }
    } catch (e) {}

    // 2. Check stored Supabase auth record
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('ekopuncak-sb-auth');
        if (raw) {
          const parsed = JSON.parse(raw);
          const sess = parsed && parsed.currentSession && typeof parsed.currentSession === 'object'
            ? parsed.currentSession
            : parsed;
          const tok = sess && sess.access_token ? String(sess.access_token).trim() : '';
          if (isValidUserJwt(tok, anonKey)) return tok;
        }
      }
    } catch (e) {}

    // 3. Check EK.db session (only cloud sessions, never pure local/guest)
    try {
      const dbSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : EK.session;
      if (dbSess && dbSess.mode !== 'local' && dbSess.accessToken) {
        const tok = String(dbSess.accessToken).trim();
        if (isValidUserJwt(tok, anonKey)) return tok;
      }
    } catch (e) {}

    return '';
  }

  function normalizeTargetLang(lang) {
    const resolved = EK.i18n && typeof EK.i18n.normalizeCode === 'function'
      ? EK.i18n.normalizeCode(lang)
      : String(lang || '').trim();
    return ALLOWED_TARGET_LANGS.has(resolved) ? resolved : '';
  }

  function isMissingRpcError(status, errBody) {
    const code = String((errBody && (errBody.code || errBody.error_code)) || '');
    const msg = String((errBody && (errBody.message || errBody.msg || errBody.hint)) || '');
    return (
      status === 404 ||
      code === 'PGRST202' ||
      code === 'PGRST205' ||
      code === '42883' ||
      code === '42P01' ||
      /Could not find the function|function .* does not exist|relation .* does not exist/i.test(msg)
    );
  }

  function tripMissingSchema(reason) {
    const until = Date.now() + MISSING_SCHEMA_COOLDOWN_MS;
    readOpenUntil = Math.max(readOpenUntil, until);
    writeOpenUntil = Math.max(writeOpenUntil, until);
    missingSchemaTripped = true;
    lastTripReason = reason || 'rpc_missing';
  }

  function recordReadFailure(reason) {
    consecutiveReadFails += 1;
    if (consecutiveReadFails >= CONSECUTIVE_FAIL_THRESHOLD) {
      readOpenUntil = Math.max(readOpenUntil, Date.now() + TRANSIENT_COOLDOWN_MS);
      lastTripReason = reason || 'read_transient';
    }
  }

  function recordWriteFailure(reason, cooldownMs) {
    consecutiveWriteFails += 1;
    if (cooldownMs) {
      writeOpenUntil = Math.max(writeOpenUntil, Date.now() + cooldownMs);
      lastTripReason = reason || 'write_rejected';
      return;
    }
    if (consecutiveWriteFails >= CONSECUTIVE_FAIL_THRESHOLD) {
      writeOpenUntil = Math.max(writeOpenUntil, Date.now() + TRANSIENT_COOLDOWN_MS);
      lastTripReason = reason || 'write_transient';
    }
  }

  function rememberSentKey(dedupKey) {
    if (sentWriteKeys.size >= MAX_SENT_DEDUP_KEYS) {
      const first = sentWriteKeys.values().next().value;
      if (first !== undefined) sentWriteKeys.delete(first);
    }
    sentWriteKeys.add(dedupKey);
  }

  async function postRpcJson(url, token, anonKey, payload, timeoutMs, externalSignal) {
    if (typeof fetch !== 'function') return { ok: false, status: 0, body: null, aborted: false };
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timedOut = false;
    const timer = ctrl ? setTimeout(() => { timedOut = true; ctrl.abort(); }, timeoutMs) : null;
    const onExtAbort = () => { if (ctrl) ctrl.abort(); };

    if (externalSignal && typeof externalSignal.addEventListener === 'function') {
      if (externalSignal.aborted) {
        if (timer) clearTimeout(timer);
        return { ok: false, status: 0, body: null, aborted: true, timedOut: false };
      }
      externalSignal.addEventListener('abort', onExtAbort, { once: true });
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        ...(ctrl ? { signal: ctrl.signal } : {}),
      });
      let body = null;
      try {
        const txt = await res.text();
        body = txt ? JSON.parse(txt) : null;
      } catch (e) {
        body = null;
      }
      return { ok: Boolean(res.ok), status: Number(res.status) || 0, body, aborted: false, timedOut: false };
    } catch (e) {
      const isAbort = Boolean(e && e.name === 'AbortError');
      return {
        ok: false,
        status: 0,
        body: null,
        aborted: isAbort && !timedOut,
        timedOut: isAbort && timedOut,
      };
    } finally {
      if (timer) clearTimeout(timer);
      if (externalSignal && typeof externalSignal.removeEventListener === 'function') {
        externalSignal.removeEventListener('abort', onExtAbort);
      }
    }
  }

  async function getBatch(targetLang, misses, { version = 'v4', signal = null } = {}) {
    const out = {};
    if (isOffline() || (signal && signal.aborted)) return out;

    const now = Date.now();
    if (now < readOpenUntil) {
      stats.circuitSkips += 1;
      return out;
    }

    const cfg = getConfig();
    const normLang = normalizeTargetLang(targetLang);
    const ver = String(version || 'v4').trim();
    if (!cfg || !normLang || ver.length < 1 || ver.length > 32 || !Array.isArray(misses) || !misses.length) {
      return out;
    }

    const hashSet = new Set();
    for (let i = 0; i < misses.length; i += 1) {
      const it = misses[i];
      const h = typeof it === 'string' ? it.trim() : String((it && it.hash) || '').trim();
      if (h.length >= 4 && h.length <= 128) hashSet.add(h);
    }
    const allHashes = Array.from(hashSet);
    if (!allHashes.length) return out;

    const userJwt = await getAuthenticatedUserJwt(cfg.anonKey);
    const bearer = userJwt || cfg.anonKey;
    const rpcUrl = `${cfg.restBase}/rpc/get_translation_cache_batch`;

    for (let offset = 0; offset < allHashes.length; offset += MAX_READ_BATCH) {
      if (Date.now() < readOpenUntil || (signal && signal.aborted)) break;
      const chunk = allHashes.slice(offset, offset + MAX_READ_BATCH);
      stats.readCalls += 1;

      const res = await postRpcJson(
        rpcUrl,
        bearer,
        cfg.anonKey,
        {
          p_version: ver,
          p_target_lang: normLang,
          p_hashes: chunk,
        },
        READ_TIMEOUT_MS,
        signal
      );

      if (res.aborted) break;

      if (!res.ok) {
        if (isMissingRpcError(res.status, res.body)) {
          tripMissingSchema(`read_rpc_missing_${res.status || 'pgrst202'}`);
          break;
        }
        recordReadFailure(res.timedOut ? 'read_timeout' : `read_http_${res.status || 'network'}`);
        break;
      }

      consecutiveReadFails = 0;
      missingSchemaTripped = false;
      if (Array.isArray(res.body)) {
        for (let i = 0; i < res.body.length; i += 1) {
          const row = res.body[i];
          if (row && typeof row.source_hash === 'string' && typeof row.translated_text === 'string') {
            const val = row.translated_text.trim();
            if (val) {
              out[row.source_hash] = val;
              stats.readHits += 1;
            }
          }
        }
      }
    }

    return out;
  }

  async function setBatch(targetLang, entries, { version = 'v4' } = {}) {
    if (isOffline()) return { ok: false, skipped: 'offline' };

    const now = Date.now();
    if (now < writeOpenUntil) {
      stats.circuitSkips += 1;
      return { ok: false, skipped: 'circuit_open' };
    }

    const cfg = getConfig();
    const normLang = normalizeTargetLang(targetLang);
    const ver = String(version || 'v4').trim();
    if (!cfg || !normLang || ver.length < 1 || ver.length > 32 || !Array.isArray(entries) || !entries.length) {
      return { ok: false, skipped: 'invalid_args' };
    }

    // Strict guest guard: NEVER call put_translation_cache_batch for unauthenticated / guest users
    const userJwt = await getAuthenticatedUserJwt(cfg.anonKey);
    if (!userJwt) {
      return { ok: false, skipped: 'unauthenticated' };
    }

    const toSend = [];
    const batchSeen = new Set();
    for (let i = 0; i < entries.length; i += 1) {
      const e = entries[i];
      if (!e || typeof e !== 'object') continue;
      const hash = String(e.hash || e.source_hash || '').trim();
      const translated = String(e.translated || e.translated_text || '').trim();
      if (hash.length < 4 || hash.length > 128 || translated.length < 1 || translated.length > MAX_TEXT_CHARS) continue;
      if (translated.indexOf('\u0000') !== -1) continue;
      const dedupKey = `${ver}:${normLang}:${hash}`;
      if (batchSeen.has(dedupKey) || sentWriteKeys.has(dedupKey) || inFlightWriteKeys.has(dedupKey)) continue;
      batchSeen.add(dedupKey);
      inFlightWriteKeys.add(dedupKey);
      toSend.push({
        dedupKey,
        payload: { source_hash: hash, translated_text: translated },
      });
    }

    if (!toSend.length) return { ok: true, skipped: 'already_sent' };

    const rpcUrl = `${cfg.restBase}/rpc/put_translation_cache_batch`;
    let totalSent = 0;

    try {
      for (let offset = 0; offset < toSend.length; offset += MAX_WRITE_BATCH) {
        if (Date.now() < writeOpenUntil) break;
        const chunk = toSend.slice(offset, offset + MAX_WRITE_BATCH);
        stats.writeCalls += 1;

        const res = await postRpcJson(
          rpcUrl,
          userJwt,
          cfg.anonKey,
          {
            p_version: ver,
            p_target_lang: normLang,
            p_entries: chunk.map((c) => c.payload),
          },
          WRITE_TIMEOUT_MS,
          null
        );

        if (!res.ok) {
          if (isMissingRpcError(res.status, res.body)) {
            tripMissingSchema(`write_rpc_missing_${res.status || 'pgrst202'}`);
            break;
          }
          const errCode = String((res.body && (res.body.code || res.body.error_code)) || '');
          if (res.status === 401 || res.status === 403 || errCode === '28000' || errCode === '42501') {
            recordWriteFailure(`write_auth_${res.status || errCode}`, WRITE_AUTH_COOLDOWN_MS);
            break;
          }
          recordWriteFailure(res.timedOut ? 'write_timeout' : `write_http_${res.status || 'network'}`);
          break;
        }

        consecutiveWriteFails = 0;
        chunk.forEach((c) => rememberSentKey(c.dedupKey));
        totalSent += chunk.length;
        stats.writeEntries += chunk.length;
      }
    } finally {
      toSend.forEach((c) => inFlightWriteKeys.delete(c.dedupKey));
    }

    return { ok: totalSent > 0, sent: totalSent };
  }

  function resetCircuitBreaker({ resetDedup = false } = {}) {
    readOpenUntil = 0;
    writeOpenUntil = 0;
    missingSchemaTripped = false;
    consecutiveReadFails = 0;
    consecutiveWriteFails = 0;
    lastTripReason = '';
    if (resetDedup) {
      sentWriteKeys.clear();
      inFlightWriteKeys.clear();
    }
  }

  function getStatus() {
    const now = Date.now();
    return {
      registered: Boolean(
        EK.translationCache &&
        typeof EK.translationCache.getRemoteProvider === 'function' &&
        EK.translationCache.getRemoteProvider() &&
        EK.translationCache.getRemoteProvider().name === 'supabase_l2'
      ),
      readCircuitOpen: now < readOpenUntil,
      writeCircuitOpen: now < writeOpenUntil,
      missingSchemaTripped,
      readOpenUntil,
      writeOpenUntil,
      consecutiveReadFails,
      consecutiveWriteFails,
      lastTripReason,
      stats: { ...stats },
    };
  }

  // Re-open transient circuit breaker automatically when network recovers
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        if (!missingSchemaTripped) {
          readOpenUntil = 0;
          writeOpenUntil = 0;
          consecutiveReadFails = 0;
          consecutiveWriteFails = 0;
        }
      });
    }
  } catch (e) {}

  function attachProvider() {
    if (!EK.translationCache || typeof EK.translationCache.registerRemoteProvider !== 'function') {
      return false;
    }
    return EK.translationCache.registerRemoteProvider({
      name: 'supabase_l2',
      getBatch,
      setBatch,
    });
  }

  attachProvider();

  EK.translationRemoteCache = {
    getBatch,
    setBatch,
    attachProvider,
    resetCircuitBreaker,
    getStatus,
  };
})();
