// Hybrid Database Client
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;

(function () {
  const EK = window.EkoPuncak;
  const CFG = EK.SUPABASE_CONFIG;
  const T = CFG.TABLES;

  const LS = {
    session: 'ekopuncak-session-v1',
    sessionAlias: 'ekopuncak_session',
    accounts: 'ekopuncak-local-accounts-v1',
    usersAlias: 'ekopuncak_users',
    chatSessions: 'ekopuncak_chat_sessions',
    roomsLocal: 'ekopuncak_study_rooms_v1',
    cache: 'ekopuncak-cloud-cache-v1',
  };

  const LEGACY_DEMO_EMAILS = new Set(['raka.pratama@ekopuncak.id', 'raka.demo@ekopuncak.id', 'salsabila@sman8jkt.sch.id', 'nadia.putri@sman5sby.sch.id']);
  const LEGACY_DEMO_IDS = new Set(['demo-raka-001', 'demo-raka-pratama']);
  const LEGACY_ROOM_CODES = new Set(['EKO-XII7', 'AKT-2026', 'MKR-112', 'KRV-10A', 'UTBK-EK']);
  const isLegacyDemoIdentity = (id, email) => {
    const e = String(email || '').trim().toLowerCase();
    const uid = String(id || '').trim();
    return uid.startsWith('demo-') || LEGACY_DEMO_IDS.has(uid) || LEGACY_DEMO_EMAILS.has(e);
  };

  const readJSON = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fb : v; } catch (e) { return fb; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage penuh / diblokir */ } };

  // Status koneksi
  const status = {
    mode: 'checking',      // 'checking' | 'online' | 'local'
    reachable: null,       // server Supabase bisa dihubungi?
    tablesReady: null,     // tabel schema.sql sudah dibuat?
    transport: 'none',     // 'supabase-js' | 'rest' | 'none'
    reason: '',            // 'tables-missing' | 'offline' | 'timeout' | 'rls' | ''
    message: 'Menyambungkan ke server cloud...',
    latency: null,
    lastSync: null,
    lastError: null,
  };
  const statusListeners = new Set();
  const missingTables = new Set();
  let ussHasExpeditionCols = true;
  const CORE_SYNC_TABLES = new Set([T.profiles, T.userSyncState || 'user_sync_state']);
  const setStatus = (patch) => {
    Object.assign(status, patch);
    statusListeners.forEach((fn) => { try { fn({ ...status }); } catch (e) { console.error(e); } });
  };

  // Client init
  let client = null;
  let syncTimer = null;
  let authEmailSyncAttached = false;
  let lastAuthUid = '';
  let lastPushedDigest = '';
  let lastPushedDigestUid = '';
  const ACTIVE_UID_KEY = 'ekopuncak-active-uid';

  const cancelPendingSync = () => {
    if (syncTimer) {
      clearTimeout(syncTimer);
      syncTimer = null;
    }
  };

  const purgeUserScopedStorage = ({ clearSupabaseAuth = false, preserveDesktopDraft = false } = {}) => {
    cancelPendingSync();
    lastPushedDigest = '';
    lastPushedDigestUid = '';
    let activeUid = '';
    try {
      activeUid =
        getActiveStoreUid() ||
        String(localStorage.getItem(ACTIVE_UID_KEY) || '').trim() ||
        String(lastAuthUid || '').trim();
    } catch (e) {}
    try {
      if (EK.crossSync && typeof EK.crossSync.stop === 'function') {
        EK.crossSync.stop();
      }
    } catch (e) {}
    try {
      if (EK.classChatService && typeof EK.classChatService.cleanupAllChannels === 'function') {
        EK.classChatService.cleanupAllChannels();
      }
    } catch (e) {}
    try {
      const sharedKeys = [
        'ekopuncak-state-v2',
        ACTIVE_UID_KEY,
        'ekopuncak-cloud-cache-v1',
        'ekopuncak_study_rooms_v1',
        'ekopuncak_chat_sessions',
        'ekopuncak_chat_sessions_owner',
        'ekopuncak_teacher_portal_local_v1',
        'ekopuncak_teacher_nuptk_registry_v1',
        'ekopuncak_lp_hots_demo',
        'ekopuncak_hots_cache_v1',
        'ekopuncak_offline_pdfs_v1',
        'soluna_progress_v1',
        'soluna_last_active_at',
        'soluna.phase1.progress.v1',
      ];
      if (!preserveDesktopDraft) {
        sharedKeys.push('ekopuncak_onboarding_draft');
      }
      sharedKeys.forEach((k) => {
        try { localStorage.removeItem(k); } catch (e) {}
      });
      const preserveDeviceKeys = new Set([
        'ekopuncak_theme',
        'ekopuncak_theme_mode',
        'ep_theme',
        'theme',
        'ekopuncak_lang',
        'ekopuncak_language_code',
        'ekopuncak_accessibility',
        'ekopuncak_sidebar_collapsed',
        'soluna_lite_mode',
        'ekopuncak_state_version',
      ]);
      if (preserveDesktopDraft) {
        preserveDeviceKeys.add('ekopuncak_onboarding_draft');
      }
      try {
        for (let i = localStorage.length - 1; i >= 0; i -= 1) {
          const lk = localStorage.key(i);
          if (!lk || preserveDeviceKeys.has(lk)) continue;
          const isUserScopedKey =
            lk === 'ekopuncak_osn_progress_v1' ||
            lk.endsWith(':ekopuncak_osn_progress_v1') ||
            lk.includes(':exam_draft:') ||
            lk.endsWith(':ekopuncak_onboarding') ||
            lk.endsWith(':ekopuncak_teacher_onboarding') ||
            lk.startsWith('ekopuncak_progress_') ||
            lk.startsWith('ekopuncak-state-v2-') ||
            lk.startsWith('ekopuncak-user-progress-') ||
            lk.startsWith('ekopuncak_chat_sessions_') ||
            lk.startsWith('ekopuncak_hots_progress_v1_') ||
            lk.startsWith('ekopuncak_hots_tryout_v1_') ||
            lk.startsWith('ekopuncak_notif_inbox_') ||
            lk.startsWith('ekopuncak_avatar_history_') ||
            lk.startsWith('ekopuncak_onboarding_') ||
            lk.startsWith('ekopuncak_teacher_onboarding_') ||
            lk.startsWith('soluna_progress_v1_') ||
            lk.startsWith('soluna_last_active_at_') ||
            (activeUid && (lk.startsWith(`${activeUid}:`) || lk.endsWith(`_${activeUid}`) || lk.endsWith(`-${activeUid}`)));
          if (isUserScopedKey) {
            try { localStorage.removeItem(lk); } catch (e) {}
          }
        }
      } catch (e) {}
      try {
        sessionStorage.removeItem('ekopuncak_spotlight_tour_v2');
        sessionStorage.removeItem('ekopuncak_ob_just_completed_v1');
        for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
          const sk = sessionStorage.key(i);
          if (sk && (/^ekopuncak/i.test(sk) || /^sb-/i.test(sk) || (activeUid && sk.includes(activeUid)))) {
            try { sessionStorage.removeItem(sk); } catch (e) {}
          }
        }
      } catch (e) {}
      try {
        if (EK.onboarding && typeof EK.onboarding.resetForUserSwitch === 'function') {
          EK.onboarding.resetForUserSwitch();
        }
      } catch (e) {}
      if (clearSupabaseAuth) {
        try { localStorage.removeItem('ekopuncak-sb-auth'); } catch (e) {}
        for (let i = localStorage.length - 1; i >= 0; i -= 1) {
          const k = localStorage.key(i);
          if (k && (/^sb-.*-auth-token/i.test(k) || k === 'supabase.auth.token')) {
            try { localStorage.removeItem(k); } catch (e) {}
          }
        }
      }
    } catch (e) {}
  };

  const getActiveStoreUid = () => {
    try {
      return String((EK.store && typeof EK.store.get === 'function' && EK.store.get()?.user?.id) || '').trim();
    } catch (e) {
      return '';
    }
  };

  const initClient = () => {
    if (client) return client;
    try {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        client = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'ekopuncak-sb-auth' },
        });
        status.transport = 'supabase-js';
        if (!authEmailSyncAttached && client.auth && typeof client.auth.onAuthStateChange === 'function') {
          authEmailSyncAttached = true;
          try {
            client.auth.onAuthStateChange((event, session) => {
              const nextUid = String((session && session.user && session.user.id) || '').trim();
              const storeUid = getActiveStoreUid();
              const sessObj = getSession();
              const sessUid = String((sessObj && sessObj.user && sessObj.user.id) || (sessObj && sessObj.userId) || '').trim();
              const currentUid = storeUid || sessUid || lastAuthUid;

              if (event === 'SIGNED_OUT') {
                EK._sessionFrozen = true;
                cancelPendingSync();
                purgeUserScopedStorage({ clearSupabaseAuth: false });
                try {
                  if (EK.store && typeof EK.store.clearActiveUserState === 'function') {
                    EK.store.clearActiveUserState();
                  }
                } catch (e) {}
                lastAuthUid = '';
                return;
              }

              if (session && session.access_token && client && client.realtime && typeof client.realtime.setAuth === 'function') {
                try {
                  client.realtime.setAuth(session.access_token);
                } catch (e) {}
              }

              if (nextUid && currentUid && nextUid !== currentUid) {
                /* Akun berbeda terdeteksi (mis. login akun lain di tab lain): bekukan sync tab lama agar tidak pernah menimpa profil akun baru! */
                console.warn('[EkoPuncak Auth] Perubahan user.id terdeteksi pada onAuthStateChange — membekukan sync tab lama.', {
                  currentUid,
                  nextUid,
                  event,
                });
                EK._sessionFrozen = true;
                cancelPendingSync();
                try {
                  if (EK.crossSync && typeof EK.crossSync.stop === 'function') EK.crossSync.stop();
                } catch (e) {}
                try {
                  const p = String((typeof window !== 'undefined' && window.location && window.location.pathname) || '').toLowerCase();
                  if (p.includes('app.html')) {
                    window.location.reload();
                  }
                } catch (e) {}
                return;
              }

              if (nextUid) lastAuthUid = nextUid;

              if (
                (event === 'USER_UPDATED' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') &&
                session &&
                session.user &&
                session.user.id &&
                session.user.email &&
                (!storeUid || storeUid === String(session.user.id))
              ) {
                syncVerifiedEmailToProfile(session.user.id, session.user.email, session.access_token).catch(() => {});
              }
            });
          } catch (e) {}
        }
      } else {
        status.transport = 'rest';
      }
    } catch (e) {
      console.warn('[EkoPuncak DB] supabase-js gagal diinisialisasi, memakai REST v1.', e);
      client = null;
      status.transport = 'rest';
    }
    return client;
  };

  /** Menunggu SDK @supabase/supabase-js (dimuat async) siap sebelum operasi OAuth / PKCE. */
  const waitForClient = async (timeoutMs = 6000) => {
    const existing = initClient();
    if (existing) return existing;
    const deadline = Date.now() + Math.max(500, Number(timeoutMs) || 6000);
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 45));
      const next = initClient();
      if (next) return next;
    }
    return initClient();
  };

  const withTimeout = (promise, ms = CFG.REQUEST_TIMEOUT_MS) =>
    Promise.race([
      promise,
      new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('Waktu koneksi habis'), { code: 'TIMEOUT' })), ms)),
    ]);

  /** Klasifikasi error Supabase/PostgREST/jaringan */
  const classify = (err) => {
    const code = (err && (err.code || err.error_code)) || '';
    const msg = String((err && (err.message || err.msg || err.error_description)) || err || '');
    if (code === 'PGRST205' || code === '42P01' || /schema cache|does not exist|relation .* not exist/i.test(msg)) return 'tables-missing';
    if (code === 'TIMEOUT') return 'timeout';
    if (code === '42501' || code === 'PGRST301' || /row-level security|permission denied|JWT/i.test(msg)) return 'rls';
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(msg) || err instanceof TypeError) return 'offline';
    return 'unknown';
  };

  // Session (milik EkoPuncak)
  const getSession = () => {
    const s = readJSON(LS.session, null) || readJSON(LS.sessionAlias, null);
    if (!s) return null;
    const uid = (s.user && s.user.id) || s.userId;
    const email = (s.user && s.user.email) || s.email;
    if (s.mode === 'demo' || isLegacyDemoIdentity(uid, email)) {
      try {
        localStorage.removeItem(LS.session);
        localStorage.removeItem(LS.sessionAlias);
      } catch (e) {}
      return null;
    }
    return s;
  };
  const setSession = (s) => {
    const prevSess = getSession();
    const prevUid = String((prevSess && prevSess.user && prevSess.user.id) || (prevSess && prevSess.userId) || '').trim();
    const nextUid = String((s && s.user && s.user.id) || (s && s.userId) || '').trim();
    if (prevUid && nextUid && prevUid !== nextUid) {
      purgeUserScopedStorage({ clearSupabaseAuth: false });
      try {
        if (EK.store && typeof EK.store.clearActiveUserState === 'function') {
          EK.store.clearActiveUserState();
        }
      } catch (e) {}
    }
    EK._sessionFrozen = false;
    if (nextUid) lastAuthUid = nextUid;
    const payload = { ...s, savedAt: Date.now() };
    writeJSON(LS.session, payload);
    writeJSON(LS.sessionAlias, payload);
    try {
      if (nextUid) localStorage.setItem(ACTIVE_UID_KEY, nextUid);
    } catch (e) {}
    EK.session = getSession();
    return EK.session;
  };
  const clearSession = () => {
    purgeUserScopedStorage({ clearSupabaseAuth: false });
    try {
      localStorage.removeItem(LS.session);
      localStorage.removeItem(LS.sessionAlias);
      localStorage.removeItem(ACTIVE_UID_KEY);
    } catch (e) {}
    lastAuthUid = '';
    EK.session = null;
  };

  /** Token akses untuk REST (jika login cloud) */
  const accessToken = async () => {
    if (client) {
      try { const { data } = await client.auth.getSession(); if (data && data.session) return data.session.access_token; } catch (e) {}
    }
    const s = getSession();
    return (s && s.accessToken) || CFG.SUPABASE_ANON_KEY;
  };

  // REST v1 transport
  const rest = async (table, { method = 'GET', query = '', body, prefer } = {}) => {
    const token = await accessToken();
    const headers = { apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    if (prefer) headers.Prefer = prefer;
    const res = await withTimeout(fetch(`${CFG.SUPABASE_REST_URL}${table}${query ? `?${query}` : ''}`, { method, headers, body: body ? JSON.stringify(body) : undefined }));
    const text = await res.text();
    let json = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch (e) {
        json = null;
      }
    }
    if (!res.ok) throw Object.assign(new Error((json && json.message) || res.statusText), { code: json && json.code, status: res.status });
    return json;
  };

  // Operasi data generik
  const db = {
    async select(table, { columns = '*', eq = {}, order, ascending = false, limit } = {}) {
      if (client) {
        let qb = client.from(table).select(columns);
        Object.entries(eq).forEach(([k, v]) => { qb = qb.eq(k, v); });
        if (order) qb = qb.order(order, { ascending });
        if (limit) qb = qb.limit(limit);
        const { data, error } = await withTimeout(qb);
        if (error) throw error;
        return data;
      }
      const parts = [`select=${encodeURIComponent(columns)}`];
      Object.entries(eq).forEach(([k, v]) => parts.push(`${k}=eq.${encodeURIComponent(v)}`));
      if (order) parts.push(`order=${order}.${ascending ? 'asc' : 'desc'}`);
      if (limit) parts.push(`limit=${limit}`);
      return rest(table, { query: parts.join('&') });
    },
    async upsert(table, rows, onConflict) {
      if (client) {
        const { data, error } = await withTimeout(client.from(table).upsert(rows, onConflict ? { onConflict } : undefined).select());
        if (error) throw error;
        return data;
      }
      return rest(table, { method: 'POST', query: onConflict ? `on_conflict=${onConflict}` : '', body: rows, prefer: 'resolution=merge-duplicates,return=representation' });
    },
    async insert(table, row) {
      if (client) {
        const { data, error } = await withTimeout(client.from(table).insert(row).select());
        if (error) throw error;
        return data;
      }
      return rest(table, { method: 'POST', body: row, prefer: 'return=representation' });
    },
    async update(table, values, eq = {}) {
      if (client) {
        let qb = client.from(table).update(values);
        Object.entries(eq).forEach(([k, v]) => { qb = qb.eq(k, v); });
        const { data, error } = await withTimeout(qb.select());
        if (error) throw error;
        return data;
      }
      const query = Object.entries(eq).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join('&');
      return rest(table, { method: 'PATCH', query, body: values, prefer: 'return=representation' });
    },
    async delete(table, eq = {}) {
      if (client) {
        let qb = client.from(table).delete();
        Object.entries(eq).forEach(([k, v]) => { qb = qb.eq(k, v); });
        const { data, error } = await withTimeout(qb.select());
        if (error) throw error;
        return data;
      }
      const query = Object.entries(eq).map(([k, v]) => `${k}=eq.${encodeURIComponent(v)}`).join('&');
      return rest(table, { method: 'DELETE', query, prefer: 'return=representation' });
    },
    async rpc(fnName, params = {}) {
      if (client && typeof client.rpc === 'function') {
        const { data, error } = await withTimeout(client.rpc(fnName, params));
        if (error) throw error;
        return data;
      }
      return rest(`rpc/${fnName}`, { method: 'POST', body: params });
    },
  };

  /** Jalankan operasi cloud dengan penanganan error terpusat. Mengembalikan null bila gagal. */
  const safe = async (label, fn, opts = {}) => {
    const optionalTable = opts && opts.optionalTable ? String(opts.optionalTable) : '';
    const isOptional = Boolean(opts && opts.optional) || Boolean(optionalTable && !CORE_SYNC_TABLES.has(optionalTable));
    if (optionalTable && missingTables.has(optionalTable)) return null;
    try {
      const out = await fn();
      if (status.mode !== 'online' && status.tablesReady !== false) setStatus({ mode: 'online', reachable: true });
      return out;
    } catch (err) {
      const reason = classify(err);
      if (reason === 'tables-missing') {
        if (optionalTable) missingTables.add(optionalTable);
        if (isOptional || !/\b(profiles|user_sync_state)\b/i.test(String(label || ''))) {
          // Optional tables (mountain_progress / user_progress) must not disable core sync
          console.info(`[EkoPuncak DB] Tabel opsional belum tersedia (${label}) — sinkronisasi utama tetap aktif.`);
          return null;
        }
        setStatus({ mode: 'local', reachable: true, tablesReady: false, reason, message: 'Server cloud terhubung, tetapi tabel data belum siap.', lastError: err.message || String(err) });
      } else if (reason === 'offline' || reason === 'timeout') {
        console.info(`[EkoPuncak DB] ${label} → fallback LocalStorage (${reason}):`, err && (err.message || err));
        setStatus({ mode: 'local', reachable: false, reason, message: 'Offline — progres disimpan di perangkat (LocalStorage).', lastError: err.message || String(err) });
      } else {
        console.info(`[EkoPuncak DB] ${label} → fallback LocalStorage (${reason}):`, err && (err.message || err));
        setStatus({ lastError: `${label}: ${err.message || err}`, reason: reason === 'rls' ? 'rls' : status.reason });
      }
      return null;
    }
  };

  // Ping / health-check
  const ping = async () => {
    initClient();
    setStatus({ mode: 'checking', message: 'Menguji koneksi server cloud...' });
    const t0 = performance.now();
    try {
      let okPrimary = false;
      let lastErr = null;
      try {
        await db.select(T.userSyncState || 'user_sync_state', { columns: 'user_id', limit: 1 });
        okPrimary = true;
      } catch (eUss) {
        lastErr = eUss;
      }
      if (!okPrimary) {
        await db.select(T.profiles, { columns: 'id', limit: 1 });
        okPrimary = true;
      }
      if (okPrimary) {
        setStatus({
          mode: 'online', reachable: true, tablesReady: true, reason: '',
          latency: Math.round(performance.now() - t0),
          message: 'Tersambung ke server cloud EkoPuncak',
          lastSync: Date.now(),
          lastError: null,
        });
      }
    } catch (err) {
      const reason = classify(err);
      const latency = Math.round(performance.now() - t0);
      if (reason === 'tables-missing') {
        setStatus({ mode: 'local', reachable: true, tablesReady: false, reason, latency, message: 'Server cloud aktif, tabel data belum siap (mode lokal).', lastError: err.message || String(err) });
      } else if (reason === 'offline' || reason === 'timeout') {
        setStatus({ mode: 'local', reachable: false, tablesReady: null, reason, latency: null, message: 'Tidak ada koneksi ke server cloud (mode offline lokal).', lastError: err.message || String(err) });
      } else {
        setStatus({ mode: 'local', reachable: true, tablesReady: null, reason, latency, message: `Cloud bermasalah (${err.message || err}) — memakai LocalStorage.`, lastError: err.message || String(err) });
      }
    }
    return { ok: status.mode === 'online', ...status };
  };

  // Password hashing akun lokal
  const hashPassword = async (password, salt) => {
    const input = `${salt}::${password}`;
    try {
      if (window.crypto && crypto.subtle && window.TextEncoder) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* lanjut ke fallback */ }
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < input.length; i++) { h1 = Math.imul(h1 ^ input.charCodeAt(i), 16777619); h2 = Math.imul(h2 + input.charCodeAt(i), 2246822519); }
    return `fnv-${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
  };
  const randId = (p = 'local') => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const localAccounts = () => {
    const merged = { ...readJSON(LS.usersAlias, {}), ...readJSON(LS.accounts, {}) };
    LEGACY_DEMO_EMAILS.forEach((de) => { delete merged[de]; });
    return merged;
  };
  const writeLocalAccounts = (accs) => {
    writeJSON(LS.accounts, accs);
    writeJSON(LS.usersAlias, accs);
  };
  const saveLocalAccount = async ({ userId, email, password, profile }) => {
    const accs = localAccounts();
    const low = String(email || '').toLowerCase();
    const salt = Math.random().toString(36).slice(2, 12);
    accs[low] = { userId, email: low, salt, hash: await hashPassword(password, salt), profile, createdAt: Date.now() };
    writeLocalAccounts(accs);
  };
  const updateLocalProfile = (email, patch = {}) => {
    const low = String(email || '').trim().toLowerCase();
    if (!low) return;
    const accs = localAccounts();
    if (!accs[low]) return;
    accs[low].profile = { ...(accs[low].profile || {}), ...patch };
    writeLocalAccounts(accs);
  };
  const checkLocalAccount = async (email, password) => {
    const acc = localAccounts()[String(email).toLowerCase()];
    if (!acc) return null;
    return (await hashPassword(password, acc.salt)) === acc.hash ? acc : false;
  };

  const isEmailUnconfirmedError = (msg) =>
    /Email not confirmed|email_not_confirmed|not confirmed/i.test(String(msg || ''));

  const translateAuthError = (msg) => {
    const m = String(msg || '');
    if (/access_denied|user_cancelled|cancelled|canceled/i.test(m)) {
      return 'Masuk dengan Google dibatalkan. Silakan coba lagi kapan saja.';
    }
    if (/provider is not enabled|unsupported provider/i.test(m)) {
      return 'Masuk dengan Google belum diaktifkan pada server autentikasi. Hubungi pengelola EkoPuncak.';
    }
    if (/expired|otp_expired|invalid.*otp|token.*invalid|invalid.*token|otp_disabled|verify/i.test(m)) {
      return 'Kode OTP tidak cocok atau sudah kedaluwarsa. Periksa kembali atau klik Kirim Ulang Kode.';
    }
    if (/already registered|already been registered|User already|user_already_exists/i.test(m)) {
      return "Email ini sudah terdaftar. Silakan masuk melalui tab 'Masuk Akun'.";
    }
    if (/rate limit|too many|over_email_send_rate_limit|only request this after|\b429\b/i.test(m)) {
      return 'Terlalu banyak permintaan kode. Tunggu sebentar lalu coba lagi.';
    }
    if (/\b50[0-4]\b|internal server error|service unavailable|bad gateway|gateway timeout|smtp|error sending confirmation/i.test(m)) {
      return 'Layanan pengiriman kode sedang sibuk. Silakan coba lagi beberapa saat lagi.';
    }
    if (isEmailUnconfirmedError(m)) {
      return 'Email kamu belum diverifikasi. Silakan verifikasi 6 digit kode OTP terlebih dahulu.';
    }
    if (/Invalid login credentials|invalid_credentials/i.test(m)) {
      return 'Email atau kata sandi salah. Periksa kembali isianmu.';
    }
    if (/Password should be at least|weak_password/i.test(m)) {
      return 'Password minimal 6 karakter agar akunmu tetap aman.';
    }
    if (/valid email|invalid email|Unable to validate email/i.test(m)) {
      return 'Format email tidak valid. Pastikan menggunakan alamat email aktif.';
    }
    return 'Terjadi kendala saat memproses permintaan. Silakan coba lagi sebentar.';
  };

  // Auth HTTP fallback (tanpa supabase-js)
  const authFetch = async (path, body) => {
    const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/${path}`, {
      method: 'POST',
      headers: { apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }));
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(json.msg || json.error_description || json.message || res.statusText), { code: json.error_code || json.code, status: res.status });
    return json;
  };

  const cloudSignUp = async (email, password, meta) => {
    if (client) {
      const { data, error } = await withTimeout(client.auth.signUp({ email, password, options: { data: meta } }));
      if (error) throw error;
      return { user: data.user, session: data.session };
    }
    const json = await authFetch('signup', { email, password, data: meta });
    const user = json.user || (json.id ? json : null);
    return { user, session: json.access_token ? { access_token: json.access_token, user } : null };
  };
  const cloudVerifyOtp = async (email, token) => {
    if (client && client.auth && typeof client.auth.verifyOtp === 'function') {
      const { data, error } = await withTimeout(client.auth.verifyOtp({ email, token, type: 'signup' }));
      if (error) throw error;
      return { user: data.user, session: data.session };
    }
    const json = await authFetch('verify', { email, token, type: 'signup' });
    const user = json.user || (json.id ? json : null);
    return { user, session: json.access_token ? { access_token: json.access_token, user } : null };
  };
  const cloudResendOtp = async (email) => {
    if (client && client.auth && typeof client.auth.resend === 'function') {
      const { error } = await withTimeout(client.auth.resend({ type: 'signup', email }));
      if (error) throw error;
      return { ok: true };
    }
    await authFetch('resend', { type: 'signup', email });
    return { ok: true };
  };
  const cloudSignIn = async (email, password) => {
    if (client) {
      const { data, error } = await withTimeout(client.auth.signInWithPassword({ email, password }));
      if (error) throw error;
      return { user: data.user, session: data.session };
    }
    const json = await authFetch('token?grant_type=password', { email, password });
    return { user: json.user, session: { access_token: json.access_token, user: json.user } };
  };

  const compactAvatarCfg = (cfg) => {
    if (!cfg || typeof cfg !== 'object') return null;
    const { history, ...rest } = cfg;
    return rest;
  };

  const extractUserProviders = (authUser) => {
    const set = new Set();
    if (!authUser || typeof authUser !== 'object') return [];
    if (authUser.app_metadata && typeof authUser.app_metadata === 'object') {
      if (typeof authUser.app_metadata.provider === 'string' && authUser.app_metadata.provider.trim()) {
        set.add(authUser.app_metadata.provider.trim().toLowerCase());
      }
      if (Array.isArray(authUser.app_metadata.providers)) {
        authUser.app_metadata.providers.forEach((p) => {
          if (typeof p === 'string' && p.trim()) set.add(p.trim().toLowerCase());
        });
      }
    }
    if (Array.isArray(authUser.identities)) {
      authUser.identities.forEach((ident) => {
        if (ident && typeof ident.provider === 'string' && ident.provider.trim()) {
          set.add(ident.provider.trim().toLowerCase());
        }
      });
    }
    return Array.from(set);
  };

  const PLACEHOLDER_SCHOOL_NAMES = new Set([
    '',
    '-',
    '--',
    '---',
    'belum diisi',
    'belum ada',
    'umum',
    'n/a',
    'na',
    'test',
    'testing',
    'none',
    'null',
    'undefined',
    'tidak ada',
    'kosong',
    'unknown',
    'default',
    'isi sekolah',
    'nama sekolah',
    'sma indonesia',
    'sekolah indonesia',
  ]);

  const normalizeSchool = (rawSchool) => {
    const helper = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);
    if (helper && typeof helper.normalizeSchoolName === 'function') {
      return helper.normalizeSchoolName(rawSchool);
    }
    return String(rawSchool || '').replace(/\s+/g, ' ').trim();
  };

  const isValidSchoolName = (rawSchool) => {
    const helper = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);
    if (helper && typeof helper.isValidSchoolName === 'function') {
      return helper.isValidSchoolName(rawSchool);
    }
    const cleaned = String(rawSchool || '').replace(/\s+/g, ' ').trim();
    if (!cleaned || cleaned.length < 4 || /^\d+$/.test(cleaned) || !/[A-Za-z]/.test(cleaned)) {
      return false;
    }
    return !PLACEHOLDER_SCHOOL_NAMES.has(cleaned.toLowerCase());
  };

  const parseValidGrade = (val) => {
    if (val === null || val === undefined || val === '') return null;
    const direct = Number(val);
    if (direct === 10 || direct === 11 || direct === 12) return direct;
    const match = String(val).trim().match(/^(?:kelas|grade|k)?[\s_-]*(10|11|12)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n === 10 || n === 11 || n === 12) return n;
    }
    return null;
  };

  const evaluateProfileCompleteness = ({ profile = null, userSyncState = null, authUser = null } = {}) => {
    const p = profile && typeof profile === 'object' ? profile : null;
    const uss = userSyncState && typeof userSyncState === 'object' ? userSyncState : {};
    const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object') ? authUser.user_metadata : {};
    const pPrefs = (p && p.preferences && typeof p.preferences === 'object') ? p.preferences : {};
    const pPrefsLegacy = (p && p.prefs_json && typeof p.prefs_json === 'object') ? p.prefs_json : {};
    const ussPrefs = (uss.preferences && typeof uss.preferences === 'object') ? uss.preferences : {};
    const helper = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);

    const role = (p && p.role === 'teacher') || (!p && meta.role === 'teacher') ? 'teacher' : 'student';
    const rawSchool = (p && (p.school || p.school_name)) || uss.school || meta.school || meta.school_name || '';
    const resolvedSchool = isValidSchoolName(rawSchool) ? normalizeSchool(rawSchool) : '';
    const hasSchool = Boolean(resolvedSchool);

    const dbGrade = parseValidGrade((p && (p.grade ?? p.grade_level)) ?? (uss.grade ?? uss.grade_level)) || 0;
    const explicitMetaGrade = parseValidGrade(meta.grade ?? meta.grade_level) || 0;
    const resolvedGrade = [10, 11, 12].includes(dbGrade)
      ? dbGrade
      : ([10, 11, 12].includes(explicitMetaGrade) ? explicitMetaGrade : 0);

    const rawDailyTarget =
      Number(p && p.daily_target) ||
      Number(pPrefs.daily_xp_target || pPrefs.daily_target || pPrefs.dailyTarget) ||
      Number(pPrefsLegacy.daily_xp_target || pPrefsLegacy.daily_target || pPrefsLegacy.dailyTarget) ||
      Number(ussPrefs.daily_xp_target || ussPrefs.daily_target || ussPrefs.dailyTarget) ||
      Number(meta.daily_target || meta.daily_xp_target) ||
      200;

    const needsOnboarding = helper && typeof helper.needsProfileOnboarding === 'function'
      ? helper.needsProfileOnboarding(p)
      : (!p || p.profile_completed !== true || !isValidSchoolName(p.school || p.school_name) || (role !== 'teacher' && ![10, 11, 12].includes(Number(p.grade))));

    return {
      isComplete: !needsOnboarding,
      role,
      hasSchool,
      hasGrade: role === 'teacher' ? true : [10, 11, 12].includes(resolvedGrade),
      hasDailyTarget: true,
      school: resolvedSchool,
      grade: [10, 11, 12].includes(resolvedGrade) ? resolvedGrade : 0,
      dailyTarget: rawDailyTarget > 0 ? rawDailyTarget : 200,
    };
  };

  const profileFromMeta = (user, fallback = {}) => {
    const m = (user && user.user_metadata) || {};
    const resolvedRole = (m.role || fallback.role) === 'teacher' ? 'teacher' : 'student';
    const resolvedBg = m.teacher_avatar_bg || fallback.teacherAvatarBg || fallback.teacher_avatar_bg || '';
    const defaultColor = resolvedRole === 'teacher'
      ? (resolvedBg === 'red' ? '#B91C1C' : resolvedBg === 'blue' ? '#2563EB' : '#059669')
      : 'linear-gradient(135deg, #10B981, #047857)';
    const resolvedAvatarUrl = m.avatar_url || m.picture || fallback.avatarUrl || fallback.avatarImage || fallback.avatar_image || '';
    return {
      fullName: m.full_name || m.name || fallback.fullName || fallback.name || (user && user.email ? user.email.split('@')[0] : 'Pendaki'),
      school: m.school || m.school_name || fallback.school || fallback.schoolName || '',
      schoolName: m.school_name || m.school || fallback.schoolName || fallback.school || '',
      grade: parseValidGrade(m.grade ?? m.grade_level ?? fallback.grade ?? fallback.kelas) || 11,
      dailyTarget: +(m.daily_target || m.daily_xp_target || fallback.dailyTarget || 200),
      initials: m.avatar_initials || fallback.initials || fallback.avatarInitials || '',
      avatarType: (m.avatar_type === 'teacher_pasfoto' ? 'initial' : m.avatar_type) || (fallback.avatarType === 'teacher_pasfoto' ? 'initial' : fallback.avatarType) || (resolvedAvatarUrl ? 'upload' : 'initial'),
      avatarEmoji: m.avatar_emoji || fallback.avatarEmoji || '🧗',
      avatarColor: m.avatar_color || fallback.avatarColor || defaultColor,
      avatarImage: resolvedAvatarUrl,
      avatarUrl: resolvedAvatarUrl,
      avatarConfig: m.avatar_config || fallback.avatarConfig || null,
      role: resolvedRole,
      nuptk: m.nuptk || fallback.nuptk || '',
      nip: m.nip || fallback.nip || '',
      subjectFocus: m.subject_focus || fallback.subjectFocus || 'Ekonomi SMA',
      teacherAvatarBg: resolvedBg,
      verificationStatus: m.verification_status || fallback.verificationStatus || fallback.verification_status || 'pending',
      verificationMethod: m.verification_method || fallback.verificationMethod || fallback.verification_method || null,
      teacherAsnType: m.teacher_asn_type || fallback.teacherAsnType || fallback.teacher_asn_type || null,
    };
  };

  // Public Auth API
  const toSessionUser = (userId, email, profile) => {
    const resolvedRole = profile.role === 'teacher' ? 'teacher' : 'student';
    const resolvedBg = profile.teacherAvatarBg || profile.teacher_avatar_bg || '';
    const resolvedPhoto = profile.avatarUrl || profile.avatar_url || profile.avatarImage || profile.avatar_image || '';
    const defaultColor = resolvedRole === 'teacher'
      ? (resolvedBg === 'red' ? '#B91C1C' : resolvedBg === 'blue' ? '#2563EB' : '#059669')
      : 'linear-gradient(135deg, #10B981, #047857)';
    const rawType = profile.avatarType === 'teacher_pasfoto' ? '' : profile.avatarType;
    const verStatus = profile.verificationStatus || profile.verification_status || 'pending';
    const verMethod = profile.verificationMethod || profile.verification_method || null;
    const asnType = profile.teacherAsnType || profile.teacher_asn_type || null;
    const rawSchool = profile.school || profile.schoolName || '';
    const schoolVal = isValidSchoolName(rawSchool) ? normalizeSchool(rawSchool) : '';
    const schoolNameVal = schoolVal;
    const isCompletedFlag = profile.profileCompleted === true || profile.profile_completed === true;
    return {
      id: userId,
      email,
      name: profile.fullName || profile.name || (resolvedRole === 'teacher' ? 'Guru Ekonomi' : 'Pendaki'),
      school: schoolVal,
      schoolName: schoolNameVal,
      grade: Number(profile.grade || profile.kelas) || 11,
      kelas: Number(profile.grade || profile.kelas) || 11,
      dailyTarget: Number(profile.dailyTarget) || 200,
      avatarInitials: (profile.initials || profile.avatarInitials || (resolvedRole === 'teacher' ? 'GR' : 'PB')).toUpperCase().slice(0, 2),
      avatarType: rawType || (resolvedPhoto ? 'upload' : 'initial'),
      avatarUrl: resolvedPhoto,
      avatar_url: resolvedPhoto,
      avatarImage: resolvedPhoto,
      avatar_image: resolvedPhoto,
      avatarEmoji: profile.avatarEmoji || '🧗',
      avatarColor: profile.avatarColor || defaultColor,
      avatarConfig: profile.avatarConfig || null,
      role: resolvedRole,
      nuptk: profile.nuptk || '',
      nip: profile.nip || '',
      subjectFocus: profile.subjectFocus || profile.subject_focus || 'Ekonomi SMA',
      teacherAvatarBg: resolvedBg,
      teacher_avatar_bg: resolvedBg,
      verificationStatus: verStatus,
      verification_status: verStatus,
      verificationMethod: verMethod,
      verification_method: verMethod,
      teacherAsnType: asnType,
      teacher_asn_type: asnType,
      profileCompleted: isCompletedFlag,
      profile_completed: isCompletedFlag,
    };
  };

  const auth = {
    async signUp({ email, password, fullName, name, school, grade, dailyTarget, initials, avatarInitials, avatarType, avatarImage, avatar_image, avatarEmoji, avatarColor, avatarConfig, onboardingPrefs = null, role = 'student', nuptk = '', nip = '', subjectFocus = 'Ekonomi SMA', teacherAvatarBg = 'blue', verificationStatus = 'pending', verificationMethod = null, teacherAsnType = null }) {
      initClient();
      email = String(email || '').trim().toLowerCase();
      const resolvedRole = role === 'teacher' ? 'teacher' : 'student';
      const cleanNuptkVal = resolvedRole === 'teacher' ? String(nuptk || '').replace(/\D/g, '') : '';
      const cleanNipVal = resolvedRole === 'teacher' ? String(nip || '').replace(/\D/g, '') : '';
      const validNuptk = cleanNuptkVal.length === 16 ? cleanNuptkVal : null;
      const validNip = cleanNipVal.length === 18 ? cleanNipVal : null;
      const resolvedBg = teacherAvatarBg === 'red' ? 'red' : 'blue';
      const resolvedName = fullName || name || (resolvedRole === 'teacher' ? 'Guru Ekonomi' : 'Pendaki Baru');
      const resolvedIni = (initials || avatarInitials || 'PB').toUpperCase().slice(0, 2);
      const img = avatarImage || avatar_image || '';
      const resolvedType = avatarType || (img ? 'upload' : (resolvedRole === 'teacher' ? 'teacher_pasfoto' : 'initial'));
      const resolvedEmoji = avatarEmoji || '🧗';
      const resolvedColor = avatarColor || 'linear-gradient(135deg, #10B981, #047857)';
      const compactCfg = compactAvatarCfg(avatarConfig);
      if (compactCfg && img) compactCfg.uploadDataUrl = '';
      const cleanSchool = normalizeSchool(school);
      const validGrade = [10, 11, 12].includes(+grade) ? +grade : 11;
      const isProfileCompleted = Boolean(
        isValidSchoolName(cleanSchool) &&
        (resolvedRole === 'teacher' ? Boolean(validNuptk || validNip) : [10, 11, 12].includes(+grade))
      );
      const profile = {
        fullName: resolvedName,
        school: cleanSchool,
        schoolName: cleanSchool,
        grade: validGrade,
        dailyTarget: +dailyTarget || 200,
        initials: resolvedIni,
        avatarType: resolvedType,
        avatarImage: img,
        avatarUrl: img,
        avatarEmoji: resolvedEmoji,
        avatarColor: resolvedColor,
        avatarConfig: avatarConfig || null,
        role: resolvedRole,
        nuptk: validNuptk || '',
        nip: validNip || '',
        subjectFocus: String(subjectFocus || 'Ekonomi SMA').trim(),
        teacherAvatarBg: resolvedBg,
        verificationStatus: verificationStatus === 'verified' ? 'verified' : 'pending',
        verificationMethod: verificationMethod || null,
        teacherAsnType: teacherAsnType || null,
        profileCompleted: isProfileCompleted,
        profile_completed: isProfileCompleted,
      };
      const meta = {
        full_name: resolvedName,
        school: cleanSchool,
        grade: validGrade,
        grade_level: validGrade,
        daily_target: +dailyTarget || 200,
        daily_xp_target: +dailyTarget || 200,
        profile_completed: isProfileCompleted,
        avatar_initials: profile.initials,
        avatar_type: resolvedType,
        avatar_emoji: resolvedEmoji,
        avatar_color: resolvedColor,
        avatar_config: compactCfg,
        onboarding_prefs: onboardingPrefs || null,
        role: resolvedRole,
        nuptk: validNuptk,
        nip: validNip,
        subject_focus: String(subjectFocus || 'Ekonomi SMA').trim(),
        teacher_avatar_bg: resolvedBg,
        verification_status: profile.verificationStatus,
        verification_method: profile.verificationMethod,
        teacher_asn_type: profile.teacherAsnType,
      };
      if (resolvedRole === 'teacher' && (validNuptk || validNip) && EK.teacherService) {
        if (typeof EK.teacherService.registerLocalIdentity === 'function') {
          EK.teacherService.registerLocalIdentity({ nuptk: validNuptk, nip: validNip, email, profile });
        } else if (validNuptk && typeof EK.teacherService.registerLocalNuptk === 'function') {
          EK.teacherService.registerLocalNuptk(validNuptk, email, profile);
        }
      }

      try {
        const { user, session } = await cloudSignUp(email, password, meta);
        /* Deteksi email sudah terdaftar bila Supabase mengembalikan identities kosong */
        if (user && Array.isArray(user.identities) && user.identities.length === 0) {
          const dupMsg = "Email ini sudah terdaftar. Silakan masuk melalui tab 'Masuk Akun'.";
          return { ok: false, message: dupMsg, error: dupMsg };
        }
        if (user && !session) {
          const uObj = toSessionUser(user.id, email, profile);
          return {
            ok: true,
            needsOtp: true,
            needsConfirm: true,
            email,
            userId: user.id,
            user: uObj,
            pendingProfile: profile,
            message: 'Kode OTP 6 digit telah dikirim ke emailmu.',
          };
        }
        if (user && session) {
          const uObj = toSessionUser(user.id, email, profile);
          const s = setSession({ userId: user.id, email, name: resolvedName, mode: 'cloud', accessToken: session.access_token, profile, user: uObj, isNew: true });
          await saveLocalAccount({ userId: user.id, email, password, profile });
          return { ok: true, needsOtp: false, session: s, user: uObj, cloud: true, message: 'Akun pendaki berhasil dibuat dan siap digunakan!' };
        }
      } catch (err) {
        const msg = translateAuthError(err && err.message);
        const reason = classify(err);
        if (reason !== 'offline' && reason !== 'timeout') {
          return { ok: false, message: msg, error: msg };
        }
        console.info('[EkoPuncak Auth] Koneksi terganggu saat pendaftaran:', err && err.message);
      }

      if (localAccounts()[email]) {
        const msg = "Email ini sudah terdaftar. Silakan masuk melalui tab 'Masuk Akun'.";
        return { ok: false, message: msg, error: msg };
      }
      const userId = randId('local');
      const uObj = toSessionUser(userId, email, profile);
      await saveLocalAccount({ userId, email, password, profile });
      const s = setSession({ userId, email, name: resolvedName, mode: 'local', profile, user: uObj, isNew: true });
      return { ok: true, needsOtp: false, session: s, user: uObj, offline: true, message: 'Akun berhasil dibuat & disimpan.' };
    },

    async verifyOtp({ email, token, pendingProfile = null, password = '', onboardingPrefs = null }) {
      initClient();
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanToken = String(token || '').replace(/\D/g, '').slice(0, 6);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        const msg = 'Format email tidak valid. Pastikan menggunakan alamat email aktif.';
        return { ok: false, error: msg, message: msg };
      }
      if (cleanToken.length !== 6) {
        const msg = 'Kode OTP tidak valid. Periksa kembali 6 digit kode di emailmu.';
        return { ok: false, error: msg, message: msg };
      }

      try {
        const { user, session } = await cloudVerifyOtp(cleanEmail, cleanToken);
        if (!user) {
          const msg = 'Kode OTP tidak valid. Periksa kembali 6 digit kode di emailmu.';
          return { ok: false, error: msg, message: msg };
        }
        const mergedProfile = profileFromMeta(user, pendingProfile || {});
        if (mergedProfile.school) {
          mergedProfile.school = normalizeSchool(mergedProfile.school);
          mergedProfile.schoolName = mergedProfile.school;
        }
        const metaCompleted = Boolean(
          (user && user.user_metadata && user.user_metadata.profile_completed === true) ||
          (pendingProfile && (pendingProfile.profileCompleted === true || pendingProfile.profile_completed === true)) ||
          (isValidSchoolName(mergedProfile.school) && (mergedProfile.role === 'teacher' || [10, 11, 12].includes(Number(mergedProfile.grade))))
        );
        mergedProfile.profileCompleted = metaCompleted;
        mergedProfile.profile_completed = metaCompleted;
        if (pendingProfile && pendingProfile.avatarImage) mergedProfile.avatarImage = pendingProfile.avatarImage;
        if (pendingProfile && pendingProfile.avatarConfig) mergedProfile.avatarConfig = pendingProfile.avatarConfig;
        const uObj = toSessionUser(user.id, cleanEmail, mergedProfile);
        const s = setSession({
          userId: user.id,
          email: cleanEmail,
          name: uObj.name,
          mode: 'cloud',
          accessToken: (session && session.access_token) || '',
          profile: mergedProfile,
          user: uObj,
          isNew: true,
        });
        if (password) {
          await saveLocalAccount({ userId: user.id, email: cleanEmail, password, profile: mergedProfile });
        }
        return {
          ok: true,
          cloud: true,
          user: uObj,
          session: s,
          onboardingPrefs,
          message: 'Email berhasil diverifikasi!',
        };
      } catch (err) {
        const msg = translateAuthError(err && err.message);
        return { ok: false, error: msg, message: msg };
      }
    },

    async resendOtp({ email }) {
      initClient();
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        const msg = 'Format email tidak valid. Pastikan menggunakan alamat email aktif.';
        return { ok: false, error: msg, message: msg };
      }
      try {
        await cloudResendOtp(cleanEmail);
        return { ok: true, message: 'Kode OTP baru telah dikirim ke emailmu.' };
      } catch (err) {
        const msg = translateAuthError(err && err.message);
        return { ok: false, error: msg, message: msg };
      }
    },

    translateError: translateAuthError,
    isEmailUnconfirmedError,
    extractUserProviders,
    evaluateProfileCompleteness,
    isValidSchoolName,
    normalizeSchoolName: normalizeSchool,

    async fetchServerProfile(userId) {
      const uid = String(userId || '').trim();
      if (!uid) {
        return { ok: false, profile: null, missingRow: false, code: 'NO_USER_ID', error: 'ID pengguna tidak ditemukan.' };
      }

      const sb = await waitForClient(6500);
      if (sb && typeof sb.from === 'function') {
        try {
          const res = await withTimeout(
            sb.from(T.profiles).select('*').eq('id', uid).maybeSingle(),
            10000
          );
          if (res && res.error) {
            const err = res.error;
            return {
              ok: false,
              profile: null,
              missingRow: false,
              code: err.code || classify(err),
              error: 'Gagal memuat profil dari server. Periksa koneksi internet Anda lalu coba lagi.',
              detail: err.message || String(err),
            };
          }
          const row = (res && res.data) || null;
          return {
            ok: true,
            profile: row,
            missingRow: !row,
            error: null,
          };
        } catch (err) {
          return {
            ok: false,
            profile: null,
            missingRow: false,
            code: classify(err),
            error: 'Koneksi ke server terganggu saat memuat profil. Periksa internet Anda lalu coba lagi.',
            detail: (err && err.message) || String(err),
          };
        }
      }

      try {
        const rows = await db.select(T.profiles, { eq: { id: uid }, limit: 1 });
        const row = Array.isArray(rows) && rows.length ? rows[0] : null;
        return { ok: true, profile: row, missingRow: !row, error: null };
      } catch (err) {
        return {
          ok: false,
          profile: null,
          missingRow: false,
          code: classify(err),
          error: 'Koneksi ke server terganggu saat memuat profil. Periksa internet Anda lalu coba lagi.',
          detail: (err && err.message) || String(err),
        };
      }
    },

    async completeProfileOnboarding({
      userId = '',
      email = '',
      fullName = '',
      school = '',
      role = 'student',
      grade = null,
      dailyTarget = 200,
      nuptk = null,
      nip = null,
    } = {}) {
      const cleanName = String(fullName || '').replace(/\s+/g, ' ').trim();
      const normalizedSchool = normalizeSchool(school);
      const targetRole = role === 'teacher' ? 'teacher' : 'student';
      const targetGrade = targetRole === 'student' ? (parseValidGrade(grade) || 0) : 11;
      const targetDaily = [100, 200, 300, 500].includes(Number(dailyTarget)) ? Number(dailyTarget) : 200;
      const cleanNuptk = nuptk ? String(nuptk).replace(/\D/g, '') : null;
      const cleanNip = nip ? String(nip).replace(/\D/g, '') : null;

      if (cleanName.length < 2 || cleanName.length > 100) {
        return { ok: false, field: 'full_name', error: 'Nama tampilan wajib diisi (2 sampai 100 karakter).' };
      }
      if (!isValidSchoolName(normalizedSchool) || normalizedSchool.length > 120) {
        return { ok: false, field: 'school', error: 'Masukkan nama sekolah yang valid (minimal 4 karakter).' };
      }
      if (targetRole === 'student' && ![10, 11, 12].includes(targetGrade)) {
        return { ok: false, field: 'grade', error: 'Pilih kelas Ekonomi SMA yang valid (Kelas 10, 11, atau 12).' };
      }

      const rpcParams = {
        p_full_name: cleanName,
        p_school: normalizedSchool,
        p_role: targetRole,
        p_grade: targetRole === 'student' ? targetGrade : null,
        p_daily_target: targetDaily,
        p_nuptk: targetRole === 'teacher' ? cleanNuptk : null,
        p_nip: targetRole === 'teacher' ? cleanNip : null,
      };

      const isMissingRpcErr = (err) => {
        if (!err) return false;
        const msg = String(err.message || err.details || '');
        return err.code === 'PGRST202' || err.code === '42883' || /Could not find the function|does not exist/i.test(msg);
      };

      const sb = await waitForClient(6500);
      let rpcMissing = false;

      if (sb && typeof sb.rpc === 'function') {
        try {
          const { data, error } = await withTimeout(sb.rpc('complete_profile_onboarding', rpcParams), 12000);
          if (!error && data && typeof data === 'object') {
            if (data.ok === true) {
              return { ok: true, profile: data.profile || null };
            }
            return {
              ok: false,
              field: data.field || null,
              code: data.code || 'VALIDATION_ERROR',
              error: data.error || 'Gagal menyimpan profil.',
            };
          }
          if (isMissingRpcErr(error)) {
            rpcMissing = true;
          } else if (error) {
            return {
              ok: false,
              code: error.code || classify(error),
              error: error.message || 'Gagal menyimpan profil ke server.',
            };
          }
        } catch (err) {
          if (isMissingRpcErr(err)) {
            rpcMissing = true;
          } else {
            return {
              ok: false,
              code: classify(err),
              error: 'Koneksi terganggu saat menyimpan profil. Silakan coba lagi.',
            };
          }
        }
      } else {
        try {
          const data = await db.rpc('complete_profile_onboarding', rpcParams);
          if (data && typeof data === 'object') {
            if (data.ok === true) return { ok: true, profile: data.profile || null };
            return {
              ok: false,
              field: data.field || null,
              code: data.code || 'VALIDATION_ERROR',
              error: data.error || 'Gagal menyimpan profil.',
            };
          }
        } catch (err) {
          if (isMissingRpcErr(err)) {
            rpcMissing = true;
          } else {
            return {
              ok: false,
              code: classify(err),
              error: (err && err.message) || 'Koneksi terganggu saat menyimpan profil.',
            };
          }
        }
      }

      if (rpcMissing) {
        // Never allow client-side direct role escalation to teacher without server verification RPC
        if (targetRole === 'teacher') {
          return {
            ok: false,
            code: 'RPC_REQUIRED',
            error: 'Verifikasi peran Guru membutuhkan pembaruan layanan server terlebih dahulu.',
          };
        }

        const uid = String(userId || '').trim() || (sb && sb.auth ? (await sb.auth.getSession().catch(() => null))?.data?.session?.user?.id || '' : '');
        if (!uid) {
          return { ok: false, code: 'NOT_AUTHENTICATED', error: 'Sesi login tidak ditemukan. Silakan masuk ulang.' };
        }

        const safeStudentPatch = {
          full_name: cleanName,
          school: normalizedSchool,
          grade: targetGrade,
          profile_completed: true,
          updated_at: new Date().toISOString(),
        };

        const isSchemaCol = (e) => Boolean(e && (e.code === 'PGRST204' || e.code === '42703' || /profile_completed|column/i.test(String(e.message || ''))));

        if (sb && typeof sb.from === 'function') {
          let upd = await sb.from(T.profiles).update(safeStudentPatch).eq('id', uid).select('*');
          if (isSchemaCol(upd.error)) {
            const { profile_completed: _omit, ...noColPatch } = safeStudentPatch;
            upd = await sb.from(T.profiles).update(noColPatch).eq('id', uid).select('*');
          }
          if (!upd.error && Array.isArray(upd.data) && upd.data.length > 0) {
            return { ok: true, profile: { ...upd.data[0], profile_completed: true } };
          }
          if (!upd.error) {
            const insertRow = {
              id: uid,
              email: String(email || '').trim().toLowerCase(),
              ...safeStudentPatch,
            };
            let ups = await sb.from(T.profiles).upsert(insertRow, { onConflict: 'id' }).select('*');
            if (isSchemaCol(ups.error)) {
              const { profile_completed: _omit2, ...noColInsert } = insertRow;
              ups = await sb.from(T.profiles).upsert(noColInsert, { onConflict: 'id' }).select('*');
            }
            if (!ups.error) {
              const saved = Array.isArray(ups.data) && ups.data[0] ? ups.data[0] : insertRow;
              return { ok: true, profile: { ...saved, profile_completed: true } };
            }
            return { ok: false, error: (ups.error && ups.error.message) || 'Gagal menyimpan profil siswa.' };
          }
          return { ok: false, error: (upd.error && upd.error.message) || 'Gagal memperbarui profil siswa.' };
        }
      }

      return { ok: false, error: 'Gagal menyimpan profil ke server. Silakan coba lagi.' };
    },

    /**
     * Memulai autentikasi Google OAuth lewat Supabase.
     * - Web: redirectTo dinamis berbasis window.location.origin + '/login.html'.
     * - Desktop Electron: skipBrowserRedirect: true + redirectTo 'ekopuncak://auth-callback', lalu buka di browser OS via shell.openExternal.
     */
    async signInWithGoogle({ redirectTo = '' } = {}) {
      const sb = await waitForClient(6500);
      if (!sb || !sb.auth || typeof sb.auth.signInWithOAuth !== 'function') {
        const msg = 'Layanan autentikasi Google belum siap. Periksa koneksi internet lalu muat ulang halaman.';
        return { ok: false, error: msg, message: msg };
      }

      const desktopBridge = typeof window !== 'undefined' ? window.EKOPUNCAK_DESKTOP : null;
      const isDesktop = Boolean(
        (desktopBridge && desktopBridge.isDesktop === true) ||
        (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
      );

      if (isDesktop) {
        const targetRedirect = String(
          redirectTo || (desktopBridge && desktopBridge.oauthRedirectUrl) || 'ekopuncak://auth-callback'
        ).trim();
        try {
          const { data, error } = await withTimeout(
            sb.auth.signInWithOAuth({
              provider: 'google',
              options: {
                redirectTo: targetRedirect,
                skipBrowserRedirect: true,
                queryParams: {
                  prompt: 'select_account',
                },
              },
            }),
            10000
          );
          if (error) throw error;
          const oauthUrl = data && data.url ? String(data.url) : '';
          if (!oauthUrl) {
            throw new Error('Tautan autentikasi Google tidak diterima dari server.');
          }
          if (!(desktopBridge && typeof desktopBridge.openExternalOAuth === 'function')) {
            throw new Error('Bridge browser eksternal Desktop tidak tersedia.');
          }
          const opened = await desktopBridge.openExternalOAuth(oauthUrl);
          if (!opened || !opened.ok) {
            const openErr = (opened && opened.error) || 'Gagal membuka browser bawaan untuk masuk dengan Google.';
            return { ok: false, error: openErr, message: openErr };
          }
          return {
            ok: true,
            url: oauthUrl,
            provider: 'google',
            redirectTo: targetRedirect,
            externalBrowser: true,
          };
        } catch (err) {
          const rawMsg = (err && err.message) || '';
          const msg = /browser|bridge|tautan autentikasi/i.test(rawMsg) ? rawMsg : translateAuthError(rawMsg);
          return { ok: false, error: msg, message: msg, detail: rawMsg };
        }
      }

      const origin =
        typeof window !== 'undefined' &&
        window.location &&
        (window.location.protocol === 'https:' || window.location.protocol === 'http:')
          ? window.location.origin
          : 'https://www.ekopuncak.my.id';
      const targetRedirect = String(redirectTo || `${origin}/login.html`).trim();

      try {
        const { data, error } = await withTimeout(
          sb.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: targetRedirect,
              queryParams: {
                prompt: 'select_account',
              },
            },
          }),
          10000
        );
        if (error) throw error;
        return { ok: true, url: (data && data.url) || '', provider: 'google', redirectTo: targetRedirect };
      } catch (err) {
        const msg = translateAuthError(err && err.message);
        return { ok: false, error: msg, message: msg, detail: (err && err.message) || '' };
      }
    },

    /** Memperbarui user_metadata Supabase (mis. saat siswa Google menyelesaikan modal Lengkapi Profil Pendaki). */
    async updateAuthMetadata(metaPatch = {}) {
      const sb = await waitForClient(5000);
      if (!metaPatch || typeof metaPatch !== 'object') return { ok: false };
      const localSess = getSession();
      const expectedUid = String((localSess && localSess.user && localSess.user.id) || (localSess && localSess.userId) || '').trim();
      try {
        if (sb && sb.auth && typeof sb.auth.updateUser === 'function') {
          let canUseClient = true;
          if (expectedUid && typeof sb.auth.getSession === 'function') {
            try {
              const { data: sData } = await withTimeout(sb.auth.getSession(), 3500);
              const sbUid = String(sData?.session?.user?.id || '').trim();
              if (sbUid && sbUid !== expectedUid) {
                canUseClient = false;
              }
            } catch (e) {}
          }
          if (canUseClient) {
            const { data, error } = await withTimeout(sb.auth.updateUser({ data: metaPatch }), 8000);
            if (error) throw error;
            return { ok: true, user: (data && data.user) || null };
          }
        }
        const tok = (localSess && localSess.accessToken) || (await accessToken());
        if (!tok || tok === CFG.SUPABASE_ANON_KEY) return { ok: false, error: 'NO_TOKEN' };
        const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
          method: 'PUT',
          headers: {
            apikey: CFG.SUPABASE_ANON_KEY,
            Authorization: `Bearer ${tok}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ data: metaPatch }),
        }), 8000);
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.msg || json.message || res.statusText);
        return { ok: true, user: json };
      } catch (err) {
        return { ok: false, error: (err && err.message) || String(err) };
      }
    },

    /** Mengambil sesi & user Supabase cloud aktif (termasuk saat reload di tengah modal Lengkapi Profil). */
    async getActiveCloudUser() {
      const sb = await waitForClient(5000);
      if (sb && sb.auth) {
        try {
          const { data: sData } = await withTimeout(sb.auth.getSession(), 5000);
          const session = sData && sData.session;
          if (session && session.user && session.user.id) {
            return {
              ok: true,
              authUser: session.user,
              accessToken: session.access_token || '',
              providers: extractUserProviders(session.user),
            };
          }
        } catch (e) {}
        try {
          const { data: uData } = await withTimeout(sb.auth.getUser(), 5000);
          if (uData && uData.user && uData.user.id) {
            return {
              ok: true,
              authUser: uData.user,
              accessToken: '',
              providers: extractUserProviders(uData.user),
            };
          }
        } catch (e) {}
      }
      return { ok: false, authUser: null, accessToken: '', providers: [] };
    },

    hasUrlAuthCallback(loc = (typeof window !== 'undefined' ? window.location : null)) {
      if (!loc) return false;
      let target = loc;
      if (typeof loc === 'string') {
        try {
          target = new URL(loc);
        } catch (e) {
          return false;
        }
      }
      const hash = String(target.hash || '');
      const search = String(target.search || '');
      return /(?:^|[#&])(access_token|refresh_token|provider_token|error|error_description)=/i.test(hash)
        || /(?:^|[?&])(code|token_hash|error|error_description)=/i.test(search)
        || /(?:^|[#&])type=(signup|email|email_change|magiclink|recovery)/i.test(hash);
    },

    /**
     * Deteksi & selesaikan sesi terverifikasi dari URL hash (#access_token=...)
     * atau query PKCE (?code=...) baik untuk Web Google OAuth, Desktop deep-link ekopuncak://auth-callback, maupun konfirmasi email.
     */
    async consumeEmailConfirmCallback(loc = (typeof window !== 'undefined' ? window.location : null), opts = {}) {
      await waitForClient(6500);
      if (!loc) return { ok: false, none: true };

      const isStringInput = typeof loc === 'string';
      let targetLoc = loc;
      if (isStringInput) {
        try {
          targetLoc = new URL(loc);
        } catch (e) {
          return { ok: false, error: 'Tautan callback autentikasi tidak valid.', message: 'Tautan callback autentikasi tidak valid.' };
        }
      }

      const rawHash = String(targetLoc.hash || '').replace(/^#/, '');
      const hashParams = new URLSearchParams(rawHash.includes('=') ? rawHash : '');
      const queryParams = new URLSearchParams(String(targetLoc.search || ''));

      const cbErr = hashParams.get('error_description') || hashParams.get('error') || queryParams.get('error_description') || queryParams.get('error');
      const accessTokenVal = hashParams.get('access_token') || '';
      const refreshToken = hashParams.get('refresh_token') || '';
      const authCode = queryParams.get('code') || '';
      const tokenHash = queryParams.get('token_hash') || '';
      const cbType = hashParams.get('type') || queryParams.get('type') || '';

      const cleanUrl = () => {
        if (opts.skipCleanUrl || isStringInput) return;
        try {
          if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
            const basePath = (targetLoc.pathname || '') + (targetLoc.pathname && targetLoc.pathname.endsWith('app.html') ? '#dashboard' : '');
            history.replaceState(null, '', basePath || targetLoc.pathname || '/');
          }
        } catch (e) {}
      };

      if (cbErr) {
        cleanUrl();
        const friendly = translateAuthError(cbErr);
        return { ok: false, error: friendly, message: friendly, rawError: cbErr };
      }

      if (!accessTokenVal && !authCode && !tokenHash) {
        return { ok: false, none: true };
      }

      let verifiedUser = null;
      let verifiedToken = accessTokenVal;
      let clientSessionUpdated = false;

      try {
        if (accessTokenVal && refreshToken && client && client.auth && typeof client.auth.setSession === 'function') {
          const { data, error } = await withTimeout(client.auth.setSession({ access_token: accessTokenVal, refresh_token: refreshToken }), 10000);
          if (error) throw error;
          verifiedUser = data && (data.user || (data.session && data.session.user));
          verifiedToken = (data && data.session && data.session.access_token) || accessTokenVal;
          clientSessionUpdated = true;
        } else if (authCode && client && client.auth && typeof client.auth.exchangeCodeForSession === 'function') {
          const { data, error } = await withTimeout(client.auth.exchangeCodeForSession(authCode), 10000);
          if (error) throw error;
          verifiedUser = data && (data.user || (data.session && data.session.user));
          verifiedToken = (data && data.session && data.session.access_token) || '';
          clientSessionUpdated = true;
        } else if (tokenHash && client && client.auth && typeof client.auth.verifyOtp === 'function') {
          const { data, error } = await withTimeout(client.auth.verifyOtp({ token_hash: tokenHash, type: cbType || 'signup' }), 10000);
          if (error) throw error;
          verifiedUser = data && (data.user || (data.session && data.session.user));
          verifiedToken = (data && data.session && data.session.access_token) || '';
          clientSessionUpdated = true;
        } else if (accessTokenVal) {
          /* Fallback REST: ambil profil user terverifikasi memakai access_token dari hash */
          const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
            method: 'GET',
            headers: {
              apikey: CFG.SUPABASE_ANON_KEY,
              Authorization: `Bearer ${accessTokenVal}`,
            },
          }));
          const json = await res.json().catch(() => ({}));
          if (!res.ok || !json.id) {
            throw new Error(json.msg || json.error_description || 'Token has expired');
          }
          verifiedUser = json;
        } else if (client && client.auth && typeof client.auth.getSession === 'function') {
          const { data } = await withTimeout(client.auth.getSession());
          verifiedUser = data && data.session && data.session.user;
          verifiedToken = (data && data.session && data.session.access_token) || '';
        }
      } catch (err) {
        cleanUrl();
        const friendly = translateAuthError(err && err.message);
        return { ok: false, error: friendly, message: friendly };
      }

      if (!verifiedUser || !verifiedUser.id) {
        cleanUrl();
        const msg = 'Sesi autentikasi sudah tidak berlaku. Silakan masuk kembali.';
        return { ok: false, error: msg, message: msg };
      }

      const cleanEmail = String(verifiedUser.email || '').trim().toLowerCase();
      const providers = extractUserProviders(verifiedUser);
      const isGoogleOAuth = providers.includes('google') || Boolean(hashParams.get('provider_token'));
      const isOAuth = isGoogleOAuth || providers.some((p) => p !== 'email');
      const prevSess = getSession();
      const samePrevUser = Boolean(
        prevSess &&
        (prevSess.userId === verifiedUser.id || (prevSess.user && prevSess.user.id === verifiedUser.id))
      );
      if (!samePrevUser) {
        purgeUserScopedStorage({
          clearSupabaseAuth: !clientSessionUpdated,
          preserveDesktopDraft: !prevSess,
        });
        try {
          if (EK.store && typeof EK.store.clearActiveUserState === 'function') {
            EK.store.clearActiveUserState();
          }
        } catch (e) {}
      }
      const mergedProfile = profileFromMeta(verifiedUser, samePrevUser ? (prevSess.profile || {}) : {});
      if (isOAuth || opts.deferLocalSession) {
        mergedProfile.preserveEmptySchool = true;
      }
      const uObj = toSessionUser(verifiedUser.id, cleanEmail, mergedProfile);
      let s = null;
      if (!opts.deferLocalSession) {
        s = setSession({
          userId: verifiedUser.id,
          email: cleanEmail,
          name: uObj.name,
          mode: 'cloud',
          accessToken: verifiedToken,
          profile: mergedProfile,
          user: uObj,
          isNew: cbType === 'signup' || cbType === 'email',
        });
        await syncVerifiedEmailToProfile(verifiedUser.id, cleanEmail, verifiedToken).catch(() => {});
      }
      cleanUrl();

      return {
        ok: true,
        cloud: true,
        fromCallback: true,
        type: cbType || (isGoogleOAuth ? 'oauth_google' : 'signup'),
        isOAuth,
        isGoogleOAuth,
        providers,
        authUser: verifiedUser,
        accessToken: verifiedToken,
        profile: mergedProfile,
        user: uObj,
        session: s,
        message: isGoogleOAuth ? 'Akun Google berhasil diverifikasi!' : 'Email berhasil diverifikasi!',
      };
    },

    async signIn({ email, identifier, password }) {
      initClient();
      let rawId = String(email || identifier || '').trim();
      const digitsOnly = rawId.replace(/\D/g, '');
      if (!rawId.includes('@')) {
        if (digitsOnly.length === 16 || digitsOnly.length === 18) {
          const lookupFn =
            EK.teacherService &&
            (EK.teacherService.lookupTeacherEmailByIdentity || EK.teacherService.lookupTeacherEmailByNuptk);
          if (typeof lookupFn === 'function') {
            const looked = await lookupFn(digitsOnly);
            if (!looked.ok || !looked.email) {
              const errMsg =
                looked.error ||
                (digitsOnly.length === 18
                  ? 'NIP / NI PPPK tidak ditemukan pada akun Portal Guru EkoPuncak.'
                  : 'NUPTK tidak ditemukan pada akun Portal Guru EkoPuncak.');
              return { ok: false, message: errMsg, error: errMsg };
            }
            rawId = looked.email;
          } else {
            const errMsg = 'Layanan pencarian NUPTK/NIP belum siap. Gunakan alamat email Anda.';
            return { ok: false, message: errMsg, error: errMsg };
          }
        } else if (/^[\d\s-]+$/.test(rawId) && digitsOnly.length > 0) {
          const errMsg = 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.';
          return { ok: false, message: errMsg, error: errMsg };
        }
      }
      email = rawId.toLowerCase();
      let cloudError = null;
      try {
        const { user, session } = await cloudSignIn(email, password);
        const prev = localAccounts()[email];
        const profile = profileFromMeta(user, prev && prev.profile);
        const uObj = toSessionUser(user.id, email, profile);
        const s = setSession({ userId: user.id, email, name: profile.fullName, mode: 'cloud', accessToken: session.access_token, profile, user: uObj });
        await saveLocalAccount({ userId: user.id, email, password, profile });
        return { ok: true, session: s, user: uObj, cloud: true, message: 'Selamat datang kembali di EkoPuncak!' };
      } catch (err) {
        cloudError = err;
      }

      /* Jika server menyatakan email belum dikonfirmasi OTP, arahkan ke alur verifikasi OTP */
      if (cloudError && isEmailUnconfirmedError(cloudError.message)) {
        const msg = translateAuthError(cloudError.message);
        return { ok: false, emailUnconfirmed: true, email, message: msg, error: msg };
      }

      const local = await checkLocalAccount(email, password);
      if (local) {
        const uObj = toSessionUser(local.userId, email, local.profile);
        const s = setSession({ userId: local.userId, email, name: local.profile.fullName, mode: 'local', profile: local.profile, user: uObj });
        return { ok: true, session: s, user: uObj, message: 'Berhasil masuk.' };
      }
      if (local === false) return { ok: false, message: 'Email atau kata sandi salah. Periksa kembali isianmu.', error: 'Email atau kata sandi salah. Periksa kembali isianmu.' };
      const reason = classify(cloudError);
      if (reason === 'offline' || reason === 'timeout') {
        const msg = 'Koneksi internet tidak stabil dan akun belum tersimpan di perangkat ini.';
        return { ok: false, message: msg, error: msg };
      }
      const msg = translateAuthError(cloudError && cloudError.message);
      return { ok: false, message: msg, error: msg };
    },

    async signOut() {
      EK._sessionFrozen = true;
      cancelPendingSync();
      try { if (client) await withTimeout(client.auth.signOut(), 3000); } catch (e) { /* abaikan */ }
      purgeUserScopedStorage({ clearSupabaseAuth: true });
      clearSession();
      try {
        if (EK.store && typeof EK.store.clearActiveUserState === 'function') {
          EK.store.clearActiveUserState();
        }
      } catch (e) {}
    },

    async syncVerifiedEmail(userId, verifiedEmail, freshAccessToken = '') {
      return syncVerifiedEmailToProfile(userId, verifiedEmail, freshAccessToken);
    },

    async getSecurityInfo() {
      initClient();
      const sess = getSession();
      let authUser = null;
      let freshToken = '';
      let authRejected = false;
      let authRejectReason = '';

      const isExplicitAuthRejection = (err, httpStatus = 0) => {
        if (httpStatus === 401 || httpStatus === 403) return true;
        if (!err) return false;
        const st = Number(err.status || err.statusCode || 0);
        if (st === 401 || st === 403) return true;
        const code = String(err.code || err.error_code || '').toLowerCase();
        const msg = String(err.message || err.msg || err.error_description || '').toLowerCase();
        if (
          code === 'user_not_found' ||
          code === 'session_not_found' ||
          code === 'bad_jwt' ||
          code === 'invalid_jwt' ||
          code === 'invalid_grant'
        ) {
          return true;
        }
        return /user from sub claim in jwt does not exist|session_not_found|user_not_found|invalid jwt|jwt expired|invalid_grant|refresh token not found|invalid refresh token/i.test(msg);
      };

      if (client && client.auth) {
        try {
          const { data: sData, error: sErr } = await withTimeout(client.auth.getSession(), 4000);
          if (sData && sData.session) {
            freshToken = sData.session.access_token || '';
          } else if (sErr && isExplicitAuthRejection(sErr)) {
            authRejected = true;
            authRejectReason = String(sErr.code || sErr.message || 'session_rejected');
          }
        } catch (e) {}
        try {
          const { data: uData, error: uErr } = await withTimeout(client.auth.getUser(), 5000);
          if (uData && uData.user && uData.user.id) {
            authUser = uData.user;
            authRejected = false;
            authRejectReason = '';
          } else if (uErr && isExplicitAuthRejection(uErr)) {
            authRejected = true;
            authRejectReason = String(uErr.code || uErr.message || 'user_rejected');
          }
        } catch (e) {}
        if (!authUser && !authRejected && sess && sess.mode === 'cloud' && sess.accessToken) {
          freshToken = sess.accessToken;
          try {
            const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
              method: 'GET',
              headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${sess.accessToken}` },
            }), 5000);
            if (res && res.ok) {
              const json = await res.json().catch(() => null);
              if (json && json.id) authUser = json;
            } else if (res && (res.status === 401 || res.status === 403)) {
              authRejected = true;
              authRejectReason = `http_${res.status}`;
            }
          } catch (e) {}
        }
      } else if (sess && sess.accessToken) {
        freshToken = sess.accessToken;
        try {
          const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
            method: 'GET',
            headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${sess.accessToken}` },
          }), 5000);
          if (res && res.ok) {
            const json = await res.json().catch(() => null);
            if (json && json.id) authUser = json;
          } else if (res && (res.status === 401 || res.status === 403)) {
            authRejected = true;
            authRejectReason = `http_${res.status}`;
          }
        } catch (e) {}
      }

      const providerSet = new Set();
      if (authUser && authUser.app_metadata) {
        if (typeof authUser.app_metadata.provider === 'string' && authUser.app_metadata.provider.trim()) {
          providerSet.add(authUser.app_metadata.provider.trim().toLowerCase());
        }
        if (Array.isArray(authUser.app_metadata.providers)) {
          authUser.app_metadata.providers.forEach((p) => {
            if (typeof p === 'string' && p.trim()) providerSet.add(p.trim().toLowerCase());
          });
        }
      }
      if (authUser && Array.isArray(authUser.identities)) {
        authUser.identities.forEach((ident) => {
          if (ident && typeof ident.provider === 'string' && ident.provider.trim()) {
            providerSet.add(ident.provider.trim().toLowerCase());
          }
        });
      }

      const providers = Array.from(providerSet);
      const hasEmailProvider = providers.length ? providers.includes('email') : true;
      const isGoogleOnly = providers.includes('google') && !providers.includes('email');
      const isOAuthOnly = providers.length > 0 && !providers.includes('email');
      const primaryProvider = isGoogleOnly
        ? 'google'
        : (providers.includes('email') ? 'email' : (providers[0] || 'email'));
      const verifiedEmail = String(
        (authUser && authUser.email) || (sess && sess.user && sess.user.email) || (sess && sess.email) || ''
      ).trim().toLowerCase();
      const pendingNewEmail = String((authUser && authUser.new_email) || '').trim().toLowerCase();

      if (authUser && authUser.id && authUser.email) {
        const cachedEmail = String((sess && sess.user && sess.user.email) || '').trim().toLowerCase();
        const storeEmail = String((EK.store && typeof EK.store.get === 'function' && EK.store.get().user && EK.store.get().user.email) || '').trim().toLowerCase();
        if ((cachedEmail && cachedEmail !== verifiedEmail) || (storeEmail && storeEmail !== verifiedEmail)) {
          syncVerifiedEmailToProfile(authUser.id, verifiedEmail, freshToken).catch(() => {});
        }
      }

      return {
        isCloudSession: Boolean(authUser && authUser.id),
        authRejected: Boolean(authRejected && !authUser),
        authRejectReason,
        userId: (authUser && authUser.id) || (sess && sess.user && sess.user.id) || '',
        email: verifiedEmail,
        pendingNewEmail,
        providers,
        primaryProvider,
        hasEmailProvider,
        isGoogleOnly,
        isOAuthOnly,
      };
    },

    async changePassword({ currentPassword = '', newPassword = '', confirmPassword = '' } = {}) {
      initClient();
      const curPwd = String(currentPassword || '');
      const nextPwd = String(newPassword || '');
      const confPwd = String(confirmPassword || '');

      const info = await auth.getSecurityInfo();

      if (!info.isOAuthOnly && !curPwd) {
        return { ok: false, code: 'CURRENT_PASSWORD_REQUIRED' };
      }
      if (nextPwd.length < 8) {
        return { ok: false, code: 'PASSWORD_MIN_LENGTH' };
      }
      if (nextPwd !== confPwd) {
        return { ok: false, code: 'PASSWORD_MISMATCH' };
      }
      if (!info.isOAuthOnly && curPwd === nextPwd) {
        return { ok: false, code: 'PASSWORD_SAME' };
      }

      if (info.isCloudSession) {
        if (!info.email) {
          return { ok: false, code: 'SESSION_EXPIRED' };
        }
        if (!info.isOAuthOnly) {
          try {
            await cloudSignIn(info.email, curPwd);
          } catch (err) {
            const em = String((err && err.message) || '');
            if (/Invalid login credentials|invalid_credentials/i.test(em)) {
              return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
            }
            if (/rate limit|too many/i.test(em)) {
              return { ok: false, code: 'RATE_LIMITED' };
            }
            return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
          }
        }

        try {
          if (client && client.auth && typeof client.auth.updateUser === 'function') {
            const { error } = await withTimeout(client.auth.updateUser({ password: nextPwd }), 10000);
            if (error) throw error;
          } else {
            const tok = await accessToken();
            if (!tok || tok === CFG.SUPABASE_ANON_KEY) {
              return { ok: false, code: 'SESSION_EXPIRED' };
            }
            const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
              method: 'PUT',
              headers: {
                apikey: CFG.SUPABASE_ANON_KEY,
                Authorization: `Bearer ${tok}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ password: nextPwd }),
            }), 10000);
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
              throw Object.assign(new Error(json.msg || json.message || res.statusText), { code: json.error_code || json.code });
            }
          }
        } catch (err) {
          const em = String((err && err.message) || '');
          if (/same_password|different from the old password/i.test(em)) {
            return { ok: false, code: 'PASSWORD_SAME' };
          }
          if (/weak_password|Password should be at least/i.test(em)) {
            return { ok: false, code: 'PASSWORD_MIN_LENGTH' };
          }
          if (/rate limit|too many/i.test(em)) {
            return { ok: false, code: 'RATE_LIMITED' };
          }
          if (/session|jwt|unauthorized|not authenticated/i.test(em)) {
            return { ok: false, code: 'SESSION_EXPIRED' };
          }
          return { ok: false, code: 'GENERIC', detail: em };
        }

        try {
          const accs = localAccounts();
          if (info.email && accs[info.email]) {
            await saveLocalAccount({
              userId: info.userId || accs[info.email].userId,
              email: info.email,
              password: nextPwd,
              profile: accs[info.email].profile || {},
            });
          }
        } catch (e) {}

        return { ok: true, wasOAuthSet: info.isOAuthOnly };
      }

      const sess = getSession();
      const localEmail = String((sess && sess.email) || (sess && sess.user && sess.user.email) || '').trim().toLowerCase();
      if (!localEmail) {
        return { ok: false, code: 'SESSION_EXPIRED' };
      }
      const checked = await checkLocalAccount(localEmail, curPwd);
      if (!checked) {
        return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
      }
      await saveLocalAccount({
        userId: checked.userId,
        email: localEmail,
        password: nextPwd,
        profile: checked.profile || {},
      });
      return { ok: true, localOnly: true };
    },

    async changeEmail({ newEmail = '', currentPassword = '' } = {}) {
      initClient();
      const cleanNew = String(newEmail || '').trim().toLowerCase();
      const curPwd = String(currentPassword || '');
      const emailRe = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

      if (!emailRe.test(cleanNew)) {
        return { ok: false, code: 'INVALID_EMAIL' };
      }

      const info = await auth.getSecurityInfo();
      if (!info.isCloudSession || !info.email) {
        return { ok: false, code: 'SESSION_EXPIRED' };
      }
      if (cleanNew === info.email) {
        return { ok: false, code: 'SAME_EMAIL' };
      }
      if (!info.isOAuthOnly) {
        if (!curPwd) {
          return { ok: false, code: 'CURRENT_PASSWORD_REQUIRED' };
        }
        try {
          await cloudSignIn(info.email, curPwd);
        } catch (err) {
          const em = String((err && err.message) || '');
          if (/rate limit|too many/i.test(em)) {
            return { ok: false, code: 'RATE_LIMITED' };
          }
          return { ok: false, code: 'WRONG_CURRENT_PASSWORD' };
        }
      }

      const isDesktopEnv = Boolean(
        (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
        (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
      );
      const redirectOrigin =
        !isDesktopEnv &&
        typeof window !== 'undefined' &&
        window.location &&
        (window.location.protocol === 'https:' || window.location.protocol === 'http:')
          ? window.location.origin
          : 'https://www.ekopuncak.my.id';
      const emailRedirectTo = `${redirectOrigin}/app.html`;

      let updatedUser = null;
      try {
        if (client && client.auth && typeof client.auth.updateUser === 'function') {
          const { data, error } = await withTimeout(
            client.auth.updateUser({ email: cleanNew }, { emailRedirectTo }),
            10000
          );
          if (error) throw error;
          updatedUser = data && data.user ? data.user : null;
        } else {
          const tok = await accessToken();
          if (!tok || tok === CFG.SUPABASE_ANON_KEY) {
            return { ok: false, code: 'SESSION_EXPIRED' };
          }
          const res = await withTimeout(fetch(`${CFG.SUPABASE_URL}/auth/v1/user`, {
            method: 'PUT',
            headers: {
              apikey: CFG.SUPABASE_ANON_KEY,
              Authorization: `Bearer ${tok}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: cleanNew }),
          }), 10000);
          const json = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw Object.assign(new Error(json.msg || json.message || res.statusText), { code: json.error_code || json.code });
          }
          updatedUser = json;
        }
      } catch (err) {
        const em = String((err && err.message) || '');
        if (/already registered|already been registered|email_exists|duplicate|already in use/i.test(em)) {
          return { ok: false, code: 'EMAIL_TAKEN' };
        }
        if (/valid email|invalid email|Unable to validate email/i.test(em)) {
          return { ok: false, code: 'INVALID_EMAIL' };
        }
        if (/rate limit|too many|over_email_send_rate_limit|only request this after/i.test(em)) {
          return { ok: false, code: 'RATE_LIMITED' };
        }
        if (/session|jwt|unauthorized|not authenticated/i.test(em)) {
          return { ok: false, code: 'SESSION_EXPIRED' };
        }
        return { ok: false, code: 'GENERIC', detail: em };
      }

      const appliedImmediately = Boolean(
        updatedUser &&
        String(updatedUser.email || '').trim().toLowerCase() === cleanNew &&
        !updatedUser.new_email
      );
      if (appliedImmediately) {
        await syncVerifiedEmailToProfile(updatedUser.id || info.userId, cleanNew).catch(() => {});
        return { ok: true, immediate: true, email: cleanNew };
      }

      return { ok: true, immediate: false, pendingEmail: cleanNew };
    },

    async deleteAccount(userIdOrOpts, maybeEmail) {
      initClient();
      const opts =
        userIdOrOpts && typeof userIdOrOpts === 'object'
          ? userIdOrOpts
          : { userId: userIdOrOpts, email: maybeEmail };

      const password = String(opts.password || '');
      const confirmText = String(opts.confirmText || '').trim();
      const info = await auth.getSecurityInfo();

      const uid = String(info.userId || opts.userId || '').trim();
      const cleanEmail = String(info.email || opts.email || '').trim().toLowerCase();
      const isOAuthOnly = Boolean(info.isOAuthOnly);

      // Clear local cache/state — only call after server-side deletion succeeds
      const wipeAllLocalAccountCaches = () => {
        clearTimeout(syncTimer);
        const accs = localAccounts();
        Object.keys(accs).forEach((k) => {
          if (k === cleanEmail || (uid && accs[k] && accs[k].userId === uid)) {
            delete accs[k];
          }
        });
        writeLocalAccounts(accs);
        clearSession();

        try {
          const exactKeys = [
            LS.session,
            LS.sessionAlias,
            LS.chatSessions,
            LS.roomsLocal,
            LS.cache,
            'ekopuncak_chat_sessions_owner',
            'ekopuncak-state-v2',
            'ekopuncak-sb-auth',
            'ekopuncak_teacher_portal_local_v1',
            'ekopuncak_lp_hots_demo',
            'ekopuncak_hots_cache_v1',
            'ekopuncak_offline_pdfs_v1',
          ];
          if (uid) {
            exactKeys.push(
              `${uid}:ekopuncak_onboarding`,
              `${uid}:ekopuncak_teacher_onboarding`,
              `ekopuncak_onboarding_${uid}`,
              `ekopuncak_teacher_onboarding_${uid}`,
              `ekopuncak_progress_${uid}`,
              `ekopuncak-state-v2-${uid}`,
              `ekopuncak-user-progress-${uid}`,
              `ekopuncak_chat_sessions_${uid}`
            );
          }
          exactKeys.forEach((k) => {
            try { localStorage.removeItem(k); } catch (e) {}
          });

          // Sapu kunci token auth Supabase (sb-*-auth-token*) & kunci ber-prefix/suffix uid akun yang dihapus
          const preserveKeys = new Set(['ekopuncak_theme', 'ekopuncak_lang', 'ekopuncak_accessibility']);
          for (let i = localStorage.length - 1; i >= 0; i -= 1) {
            const k = localStorage.key(i);
            if (!k || preserveKeys.has(k)) continue;
            const isSbToken = /^sb-[a-z0-9_-]+-auth-token/i.test(k);
            const isUidScoped = Boolean(
              uid &&
              (k.startsWith(`${uid}:`) || k.endsWith(`_${uid}`) || k.endsWith(`-${uid}`))
            );
            if (isSbToken || isUidScoped) {
              try { localStorage.removeItem(k); } catch (e) {}
            }
          }
        } catch (e) {}

        try {
          sessionStorage.removeItem('ekopuncak_spotlight_tour_v2');
          for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
            const k = sessionStorage.key(i);
            if (k && (/^ekopuncak/i.test(k) || /^sb-/i.test(k) || (uid && k.includes(uid)))) {
              try { sessionStorage.removeItem(k); } catch (e) {}
            }
          }
        } catch (e) {}
      };

      // Jalur khusus akun offline/lokal murni (tidak memiliki sesi cloud Supabase)
      if (!info.isCloudSession) {
        const sess = getSession();
        const isPureLocalSession = Boolean(sess && sess.mode === 'local' && !sess.accessToken);
        if (isPureLocalSession && cleanEmail) {
          if (!password) {
            return {
              ok: false,
              code: 'PASSWORD_REQUIRED',
              error: 'Masukkan kata sandi Anda saat ini untuk mengonfirmasi penghapusan akun.',
            };
          }
          const checked = await checkLocalAccount(cleanEmail, password);
          if (!checked) {
            return {
              ok: false,
              code: 'WRONG_PASSWORD',
              error: 'Kata sandi salah. Penghapusan akun dibatalkan.',
            };
          }
          wipeAllLocalAccountCaches();
          return { ok: true, localOnly: true, deletedUserId: uid };
        }
        return {
          ok: false,
          code: 'SESSION_EXPIRED',
          error: 'Sesi login Anda sudah berakhir atau tidak terhubung ke server. Silakan masuk ulang terlebih dahulu sebelum menghapus akun.',
        };
      }

      // Re-authenticate before invoking server-side account deletion
      if (!isOAuthOnly) {
        if (!password) {
          return {
            ok: false,
            code: 'PASSWORD_REQUIRED',
            error: 'Masukkan kata sandi Anda saat ini untuk mengonfirmasi penghapusan akun.',
          };
        }
        if (!cleanEmail) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Alamat email sesi tidak ditemukan. Silakan masuk ulang lalu coba lagi.',
          };
        }
        try {
          const verifyRes = await cloudSignIn(cleanEmail, password);
          const verifiedUid = verifyRes && verifyRes.user && verifyRes.user.id ? String(verifyRes.user.id) : '';
          if (uid && verifiedUid && verifiedUid !== uid) {
            return {
              ok: false,
              code: 'SESSION_MISMATCH',
              error: 'Identitas akun tidak cocok dengan sesi aktif. Silakan muat ulang halaman lalu coba lagi.',
            };
          }
        } catch (err) {
          const em = String((err && (err.message || err.msg)) || '');
          if (/rate limit|too many/i.test(em)) {
            return {
              ok: false,
              code: 'RATE_LIMITED',
              error: 'Terlalu banyak percobaan kata sandi. Tunggu sebentar lalu coba lagi.',
            };
          }
          const reason = classify(err);
          if (reason === 'offline' || reason === 'timeout') {
            return {
              ok: false,
              code: 'NETWORK_ERROR',
              error: 'Koneksi internet terputus saat memverifikasi kata sandi. Penghapusan akun dibatalkan.',
            };
          }
          return {
            ok: false,
            code: 'WRONG_PASSWORD',
            error: 'Kata sandi salah. Penghapusan akun dibatalkan.',
          };
        }
      } else {
        const expectedConfirm = cleanEmail || 'HAPUS AKUN';
        if (!confirmText || confirmText.toLowerCase() !== expectedConfirm.toLowerCase()) {
          return {
            ok: false,
            code: 'CONFIRM_TEXT_MISMATCH',
            error: cleanEmail
              ? `Ketik alamat email akun Anda (${cleanEmail}) secara persis untuk mengonfirmasi penghapusan.`
              : 'Ketik HAPUS AKUN secara persis untuk mengonfirmasi penghapusan.',
          };
        }
        const tok = await accessToken();
        if (!tok || tok === CFG.SUPABASE_ANON_KEY) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Sesi Google Anda sudah berakhir. Silakan masuk ulang sebelum menghapus akun.',
          };
        }
      }

      // Best-effort cleanup of avatar files in Storage before deleting auth.users (non-blocking)
      if (uid && client && client.storage && typeof client.storage.from === 'function') {
        try {
          const listed = await withTimeout(client.storage.from('avatars').list(uid, { limit: 25 }), 3500);
          const paths = Array.isArray(listed && listed.data)
            ? listed.data.filter((f) => f && f.name).map((f) => `${uid}/${f.name}`)
            : [];
          if (paths.length) {
            await withTimeout(client.storage.from('avatars').remove(paths), 3500);
          }
        } catch (e) {}
      }

      // Permanent server-side deletion via SECURITY DEFINER RPC (public.* + auth.users)
      let rpcData = null;
      try {
        if (client && typeof client.rpc === 'function') {
          const { data, error } = await withTimeout(client.rpc('delete_own_account'), 15000);
          if (error) throw error;
          rpcData = data;
        } else {
          rpcData = await withTimeout(rest('rpc/delete_own_account', { method: 'POST', body: {} }), 15000);
        }
      } catch (err) {
        const errCode = String((err && (err.code || err.error_code)) || '');
        const errMsg = String((err && (err.message || err.msg || err.details)) || err || '');
        if (
          errCode === 'PGRST202' ||
          errCode === '42883' ||
          /Could not find the function|function .*delete_own_account.* does not exist/i.test(errMsg)
        ) {
          return {
            ok: false,
            code: 'RPC_MISSING',
            error: 'Layanan penghapusan akun server belum tersedia. Penghapusan dibatalkan demi keamanan data.',
            detail: errMsg,
          };
        }
        if (
          errCode === '28000' ||
          errCode === 'PGRST301' ||
          /NOT_AUTHENTICATED|JWT|unauthorized|expired/i.test(errMsg)
        ) {
          return {
            ok: false,
            code: 'SESSION_EXPIRED',
            error: 'Sesi autentikasi sudah berakhir atau tidak valid. Silakan masuk ulang lalu coba lagi.',
            detail: errMsg,
          };
        }
        if (errCode === '23503' || /foreign key/i.test(errMsg)) {
          return {
            ok: false,
            code: 'FK_CONSTRAINT',
            error: 'Penghapusan akun terhenti oleh relasi data di server (foreign key constraint). Akun Anda masih aktif dan tidak dilogout.',
            detail: errMsg,
          };
        }
        const reason = classify(err);
        if (reason === 'offline' || reason === 'timeout') {
          return {
            ok: false,
            code: 'NETWORK_ERROR',
            error: 'Gagal terhubung ke server untuk menghapus akun. Periksa koneksi internet Anda lalu coba lagi.',
            detail: errMsg,
          };
        }
        return {
          ok: false,
          code: 'SERVER_DELETE_FAILED',
          error: 'Gagal menghapus akun secara permanen di server. Silakan coba lagi beberapa saat lagi.',
          detail: errMsg,
        };
      }

      if (!rpcData || rpcData.ok !== true) {
        return {
          ok: false,
          code: 'SERVER_DELETE_FAILED',
          error: 'Server tidak mengonfirmasi penghapusan akun permanen. Penghapusan dibatalkan.',
        };
      }

      // Clear local cache and client session only after server confirms deletion
      wipeAllLocalAccountCaches();
      try {
        if (client && client.auth && typeof client.auth.signOut === 'function') {
          await withTimeout(client.auth.signOut({ scope: 'local' }), 3000);
        }
      } catch (e) {}

      return { ok: true, deletedUserId: uid };
    },
  };

  async function syncVerifiedEmailToProfile(userId, verifiedEmail, freshAccessToken = '') {
    const uid = String(userId || '').trim();
    const cleanEmail = String(verifiedEmail || '').trim().toLowerCase();
    if (!uid || !cleanEmail) return { ok: false };

    const sess = getSession();
    const oldEmail = String((sess && sess.user && sess.user.email) || (sess && sess.email) || '').trim().toLowerCase();
    if (sess && sess.user && (!sess.user.id || sess.user.id === uid)) {
      if (oldEmail !== cleanEmail || (freshAccessToken && sess.accessToken !== freshAccessToken)) {
        setSession({
          ...sess,
          email: cleanEmail,
          ...(freshAccessToken ? { accessToken: freshAccessToken } : {}),
          profile: sess.profile ? { ...sess.profile, email: cleanEmail } : sess.profile,
          user: { ...sess.user, email: cleanEmail },
        });
      }
    }

    if (oldEmail && oldEmail !== cleanEmail) {
      try {
        const accs = localAccounts();
        if (accs[oldEmail] && (!accs[oldEmail].userId || accs[oldEmail].userId === uid)) {
          accs[cleanEmail] = { ...accs[oldEmail], email: cleanEmail };
          delete accs[oldEmail];
          writeLocalAccounts(accs);
        }
      } catch (e) {}
    }

    if (EK.store && typeof EK.store.syncVerifiedEmail === 'function') {
      EK.store.syncVerifiedEmail(cleanEmail, uid);
    }

    if (EK.teacherService && typeof EK.teacherService.registerLocalIdentity === 'function') {
      try {
        const curUser = EK.store && typeof EK.store.get === 'function' ? EK.store.get().user : (sess && sess.user);
        if (curUser && curUser.role === 'teacher' && (curUser.nuptk || curUser.nip)) {
          EK.teacherService.registerLocalIdentity({
            nuptk: curUser.nuptk || '',
            nip: curUser.nip || '',
            email: cleanEmail,
            profile: curUser,
          });
        }
      } catch (e) {}
    }

    if (!canWriteCloud()) return { ok: true, cloud: false };

    const nowIso = new Date().toISOString();
    let cloudOk = false;
    try {
      await db.update(T.profiles, { email: cleanEmail, updated_at: nowIso }, { id: uid });
      cloudOk = true;
    } catch (e) {}
    try {
      await db.update(T.userSyncState || 'user_sync_state', { email: cleanEmail, updated_at: nowIso }, { user_id: uid });
    } catch (e) {}
    return { ok: true, cloud: cloudOk, email: cleanEmail };
  }

  // Sinkronisasi data
  const GRADE_BY_TRAIL = { mikro: 10, makro: 11, akuntansi: 12 };
  const TRAIL_BY_GRADE = { 10: 'mikro', 11: 'makro', 12: 'akuntansi' };
  const canWriteCloud = () => {
    // Do not permanently disable cloud writes just because the initial ping timed out
    return Boolean(CFG && CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) && status.tablesReady !== false;
  };

  const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
  const ALLOWED_AVATAR_MIME_RE = /^data:(image\/(?:jpeg|jpg|png|webp));base64$/i;

  function hasValidRasterMagicBytes(bytes) {
    if (!bytes || bytes.length < 4) return false;
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const isWebp =
      bytes.length >= 12 &&
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return isJpeg || isPng || isWebp;
  }

  // Unggah foto avatar terkompresi (JPG/PNG/WEBP, maks 2 MB) ke Supabase Storage bucket `avatars`.
  async function uploadAvatarPhoto(userId, dataUrl) {
    const cleanUid = String(userId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
    const raw = String(dataUrl || '').trim();
    if (!cleanUid || !raw) return '';
    if (/^https?:\/\//i.test(raw)) {
      try {
        const parsed = new URL(raw);
        return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
      } catch (e) {
        return '';
      }
    }

    const parts = raw.split(',');
    if (parts.length !== 2) {
      throw new Error('Format foto avatar tidak valid. Gunakan JPG, PNG, atau WEBP.');
    }
    const mimeMatch = parts[0].match(ALLOWED_AVATAR_MIME_RE);
    if (!mimeMatch) {
      throw new Error('Tipe file avatar ditolak. Hanya JPG, PNG, atau WEBP yang diizinkan (SVG/HTML dilarang).');
    }
    const contentType = mimeMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeMatch[1].toLowerCase();
    const binStr = atob(parts[1]);
    if (binStr.length === 0 || binStr.length > MAX_AVATAR_BYTES) {
      throw new Error('Ukuran foto avatar melebihi batas maksimal 2 MB.');
    }
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);
    if (!hasValidRasterMagicBytes(bytes)) {
      throw new Error('Header file foto bukan JPG, PNG, atau WEBP yang valid.');
    }

    const bucket = (CFG && CFG.AVATAR_STORAGE_BUCKET) || 'avatars';
    const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
    const filePath = `${cleanUid}/avatar.${ext}`;
    try {
      initClient();
      const blob = new Blob([bytes], { type: contentType });

      if (client && client.storage && typeof client.storage.from === 'function') {
        const upRes = await withTimeout(
          client.storage.from(bucket).upload(filePath, blob, {
            upsert: true,
            contentType,
            cacheControl: '3600',
          }),
          CFG.REQUEST_TIMEOUT_MS
        );
        if (upRes && !upRes.error) {
          const pub = client.storage.from(bucket).getPublicUrl(filePath);
          const pubUrl = pub && pub.data && pub.data.publicUrl;
          if (pubUrl) return `${pubUrl}?t=${Date.now()}`;
        }
      }
    } catch (e) {
      /* Fallback mulus ke Data URI raster terkompresi yang sudah lolos validasi */
    }
    return raw;
  }

  const leagueTierId = (xpVal) => {
    if (EK.seasonEngine && typeof EK.seasonEngine.getTierBySeasonXp === 'function') {
      return EK.seasonEngine.getTierBySeasonXp(xpVal).id;
    }
    const x = Math.max(0, Number(xpVal) || 0);
    if (x >= 50000) return 'zenith';
    if (x >= 35000) return 'diamond';
    if (x >= 22000) return 'emerald';
    if (x >= 12000) return 'sapphire';
    if (x >= 6000) return 'gold';
    if (x >= 2000) return 'silver';
    return 'bronze';
  };

  let profHasSeasonCols = true;
  let profHasProfileCompletedCol = true;
  let ussHasSeasonCols = true;

  const extractSeasonSnapshot = (S, xpVal) => {
    const se = EK.seasonEngine;
    const curInfo = se && typeof se.getCurrentSeasonInfo === 'function'
      ? se.getCurrentSeasonInfo()
      : { id: 'S1-2026-12', number: 1 };
    const rawS = S && S.season && typeof S.season === 'object' ? S.season : {};
    const curId = String(rawS.currentId || (S && S.user && (S.user.currentSeasonId || S.user.current_season_id)) || curInfo.id);
    const hasExplicitSeasonXp =
      rawS.seasonXp !== undefined && rawS.seasonXp !== null
      || (S && S.user && (S.user.seasonXp !== undefined || S.user.season_xp !== undefined));
    const legacyCap = (se && se.SEASON_CONFIG && Number(se.SEASON_CONFIG.legacyMigrationCapXp)) || 34999;
    const seasonXp = hasExplicitSeasonXp
      ? Math.max(0, Math.floor(Number(rawS.seasonXp ?? (S.user && (S.user.seasonXp ?? S.user.season_xp))) || 0))
      : Math.min(Math.max(0, Math.floor(Number(xpVal) || 0)), legacyCap);
    const history = se && typeof se.mergeSeasonHistories === 'function'
      ? se.mergeSeasonHistories(rawS.history, [])
      : (Array.isArray(rawS.history) ? rawS.history.slice(0, 24) : []);
    return {
      currentId: curId,
      seasonXp,
      history,
      tierId: leagueTierId(seasonXp),
    };
  };

  const resolveAvatarPhotoUrl = (S) => {
    const uObj = (S && S.user) || {};
    const cfg = uObj.avatarConfig && typeof uObj.avatarConfig === 'object' ? uObj.avatarConfig : {};
    if (uObj.avatarType === 'upload' || cfg.type === 'upload') {
      return uObj.avatarUrl || uObj.avatar_url || uObj.avatarImage || uObj.avatar_image || cfg.uploadDataUrl || '';
    }
    return '';
  };

  const extractCompletedPostsList = (expProg) => {
    const safeExp = EK.mountainsExpedition && typeof EK.mountainsExpedition.sanitizeExpeditionProgress === 'function'
      ? EK.mountainsExpedition.sanitizeExpeditionProgress(expProg)
      : expProg;
    const posts = [];
    const mtns = safeExp && safeExp.mountains && typeof safeExp.mountains === 'object' ? safeExp.mountains : {};
    Object.entries(mtns).forEach(([mid, entry]) => {
      if (!entry || typeof entry !== 'object') return;
      const maxPos = Math.max(Number(entry.completedPos) || 0, 0);
      for (let p = 1; p <= maxPos; p += 1) {
        posts.push(`${mid}:${p}`);
      }
      if (entry.posStars && typeof entry.posStars === 'object') {
        Object.entries(entry.posStars).forEach(([pk, st]) => {
          if (Number(st) >= 1) {
            const token = `${mid}:${pk}`;
            if (!posts.includes(token)) posts.push(token);
          }
        });
      }
    });
    return Array.from(new Set(posts));
  };

  const buildCanonicalSyncPayload = (S, unified) => {
    const xpVal = Math.max(0, Number(S.user && S.user.xp) || 0, Number(S.user && S.user.xp_total) || 0);
    const dailyXpVal = Math.max(0, Number(S.counters && S.counters.xpToday) || 0);
    const activeDates = unified && Array.isArray(unified.activeDates)
      ? unified.activeDates
      : (Array.isArray(S.user && S.user.active_dates) ? S.user.active_dates : []);
    const computedStreak = unified ? Number(unified.streak) || 0 : 0;
    const rawStreak = Math.max(Number(S.user && S.user.streak) || 0, Number(S.user && S.user.streak_days) || 0);
    const streakVal = Math.max(0, computedStreak, rawStreak);
    const lastActiveDate = activeDates.length
      ? activeDates[activeDates.length - 1]
      : ((S.user && (S.user.last_active_date || S.user.lastActive)) || null);
    const expProg = EK.mountainsExpedition && typeof EK.mountainsExpedition.sanitizeExpeditionProgress === 'function'
      ? EK.mountainsExpedition.sanitizeExpeditionProgress(S.mountainExpeditionProgress)
      : (S.mountainExpeditionProgress && typeof S.mountainExpeditionProgress === 'object'
        ? { schemaVersion: Math.max(3, Number(S.mountainExpeditionProgress.schemaVersion) || 0), ...S.mountainExpeditionProgress }
        : { schemaVersion: 3, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } });
    const seenIds = Array.isArray(S.seenQuestionIds) ? S.seenQuestionIds.slice(-800) : [];
    const readPdfs = Array.isArray(S.pdfsRead) ? Array.from(new Set(S.pdfsRead)) : [];
    const doneVideos = Array.isArray(S.videosWatched) ? Array.from(new Set(S.videosWatched)) : [];
    const unlockedBadges = unified && Array.isArray(unified.unlockedBadges)
      ? Array.from(new Set([...(S.badges || []), ...unified.unlockedBadges]))
      : (Array.isArray(S.badges) ? Array.from(new Set(S.badges)) : []);
    const seasonSnap = extractSeasonSnapshot(S, xpVal);
    const dailyXpDate = (S.counters && S.counters.day) || (EK.progressEngine && typeof EK.progressEngine.getWibToday === 'function' ? EK.progressEngine.getWibToday() : new Date().toISOString().slice(0, 10));
    const xpHistory = S.counters && S.counters.xpHistory && typeof S.counters.xpHistory === 'object' ? S.counters.xpHistory : {};
    const claimedQuests = S.claimedQuests && typeof S.claimedQuests === 'object' ? S.claimedQuests : {};
    return {
      xp: xpVal,
      season_xp: seasonSnap.seasonXp,
      current_season_id: seasonSnap.currentId,
      season_history: seasonSnap.history,
      daily_xp: dailyXpVal,
      daily_xp_date: dailyXpDate,
      xp_history: xpHistory,
      claimed_quests: claimedQuests,
      streak: streakVal,
      last_active_date: lastActiveDate,
      active_dates: activeDates,
      league: seasonSnap.tierId,
      mountain_expedition_progress: expProg,
      completed_posts: extractCompletedPostsList(expProg),
      seen_question_ids: seenIds,
      read_pdf_ids: readPdfs,
      completed_videos: doneVideos,
      badges: unlockedBadges,
      updated_at: new Date().toISOString(),
    };
  };

  const profileRow = (S, lv, includeExtendedCols = true, includeSyncExtCols = true, includeSeasonCols = profHasSeasonCols) => {
    const photoUrl = resolveAvatarPhotoUrl(S);
    const compactCfg = compactAvatarCfg(S.user.avatarConfig);
    const avatarMeta = {
      avatarType: S.user.avatarType || (photoUrl ? 'upload' : 'initial'),
      avatarUrl: photoUrl,
      avatarImage: photoUrl,
      avatarEmoji: S.user.avatarEmoji || '🧗',
      avatarColor: S.user.avatarColor || 'linear-gradient(135deg, #10B981, #047857)',
      avatarInitials: S.user.avatarInitials || 'PB',
      avatarConfig: compactCfg,
    };
    const xpVal = Math.max(0, Number(S.user.xp) || 0, Number(S.user.xp_total) || 0);
    const xpTodayVal = Math.max(0, Number(S.counters && S.counters.xpToday) || 0);
    const seasonSnap = extractSeasonSnapshot(S, xpVal);
    const tierId = seasonSnap.tierId;
    const activeDates = EK.progressEngine && typeof EK.progressEngine.normalizeActiveDates === 'function'
      ? EK.progressEngine.normalizeActiveDates(S)
      : (Array.isArray(S.user.active_dates) ? S.user.active_dates : []);
    const unified = EK.progressEngine && typeof EK.progressEngine.computeUnifiedGradeProgress === 'function'
      ? EK.progressEngine.computeUnifiedGradeProgress(S)
      : null;
    const syncedStreak = Math.max(0, unified ? Number(unified.streak) || 0 : 0, Number(S.user.streak) || 0, Number(S.user.streak_days) || 0);
    const canonicalSync = buildCanonicalSyncPayload(S, unified);
    const canonicalLangLs = (() => {
      try {
        const v = localStorage.getItem('ekopuncak_lang');
        if (!v) return '';
        return EK.i18n && typeof EK.i18n.normalizeCode === 'function' ? EK.i18n.normalizeCode(v) : v.trim();
      } catch (e) {
        return '';
      }
    })();
    const resolvedLang = canonicalLangLs || (S.prefs && (S.prefs.language || S.prefs.language_code)) || 'id';
    const canonicalThemeLs = (() => {
      try {
        const v = localStorage.getItem('ekopuncak_theme');
        return v === 'dark' || v === 'light' ? v : '';
      } catch (e) {
        return '';
      }
    })();
    const resolvedThemeMode = canonicalThemeLs || ((S.prefs && S.prefs.theme_mode === 'dark') ? 'dark' : 'light');
    const resolvedDailyTarget = Number(S.user && S.user.dailyTarget) || 200;
    const rawUserSchool = String(S.user.school || S.user.schoolName || '').trim();
    const resolvedSchool = isValidSchoolName(rawUserSchool) ? normalizeSchool(rawUserSchool) : '';
    const isCompleted = Boolean(S.user && S.user.profileCompleted === true);
    const mergedPrefs = {
      theme_mode: resolvedThemeMode,
      language: resolvedLang,
      language_code: resolvedLang,
      defaultQbMode: (S.prefs && S.prefs.defaultQbMode) || 'latihan',
      sound: !S.prefs || S.prefs.sound !== false,
      haptics: !S.prefs || S.prefs.haptics !== false,
      streakFreeze: !S.prefs || S.prefs.streakFreeze !== false,
      ...(S.prefs && S.prefs.freezeValidUntilWib ? { freezeValidUntilWib: String(S.prefs.freezeValidUntilWib).trim().slice(0, 10) } : {}),
      expeditionSfx: !S.prefs || S.prefs.expeditionSfx !== false,
      expeditionBgm: !S.prefs || S.prefs.expeditionBgm !== false,
      showExpeditionStories: !S.prefs || S.prefs.showExpeditionStories !== false,
      notifications: (S.prefs && S.prefs.notifications) || {},
      accessibility: (S.prefs && S.prefs.accessibility) || {},
      privacy: (S.prefs && S.prefs.privacy) || {},
      tutorStyle: (S.prefs && S.prefs.tutorStyle) || 'santai',
      videoQuality: (S.prefs && S.prefs.videoQuality) || 'hd',
      evalFocus: (S.prefs && S.prefs.evalFocus) || 'utbk',
      daily_xp_target: resolvedDailyTarget,
      daily_target: resolvedDailyTarget,
      profile_completed: isCompleted,
    };
    const row = {
      id: S.user.id || S.userId || '',
      email: String(S.user.email || '').trim().toLowerCase(),
      full_name: String(S.user.name || 'Pendaki Baru').trim(),
      school: resolvedSchool,
      grade: parseValidGrade(S.user.kelas ?? S.grade) || 11,
      xp_total: xpVal,
      updated_at: new Date().toISOString(),
    };
    if (profHasProfileCompletedCol && isCompleted) {
      row.profile_completed = true;
    }
    if (includeExtendedCols) {
      const isTeacher = S.user.role === 'teacher';
      const cosEq = isTeacher
        ? { equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] }
        : EK.avatarCosmetics && typeof EK.avatarCosmetics.extractEquippedCosmetics === 'function'
          ? EK.avatarCosmetics.extractEquippedCosmetics(S.user)
          : {
              equipped_border: (compactCfg && compactCfg.equipped_border) || null,
              equipped_badge: (compactCfg && compactCfg.equipped_badge) || null,
              unlocked_cosmetics: Array.isArray(compactCfg && compactCfg.unlocked_cosmetics) ? compactCfg.unlocked_cosmetics : [],
            };
      row.avatar_url = photoUrl || '';
      row.avatar_config = {
        ...(compactCfg && typeof compactCfg === 'object' ? compactCfg : {}),
        type: (compactCfg && compactCfg.type) || S.user.avatarType || (photoUrl ? 'upload' : 'initial'),
        initials: (compactCfg && compactCfg.initials) || S.user.avatarInitials || 'EP',
        initialColor: (compactCfg && compactCfg.initialColor) || S.user.avatarColor || 'linear-gradient(135deg, #10B981, #047857)',
        equipped_border: isTeacher ? null : (cosEq.equipped_border || null),
        equipped_badge: isTeacher ? null : (cosEq.equipped_badge || null),
        unlocked_cosmetics: isTeacher ? [] : (Array.isArray(cosEq.unlocked_cosmetics) ? cosEq.unlocked_cosmetics : []),
      };
      row.xp_today = xpTodayVal;
      row.streak_days = syncedStreak;
      row.active_dates = activeDates;
      row.preferences = {
        ...mergedPrefs,
        leagueTier: tierId,
        lastActiveDate: canonicalSync.last_active_date,
        season: {
          currentId: seasonSnap.currentId,
          seasonXp: seasonSnap.seasonXp,
          history: seasonSnap.history,
        },
      };
      if (includeSeasonCols) {
        row.season_xp = seasonSnap.seasonXp;
        row.current_season_id = seasonSnap.currentId;
        row.season_history = seasonSnap.history;
      }
      if (includeSyncExtCols) {
        row.role = isTeacher ? 'teacher' : 'student';
        if (isTeacher) {
          const cNuptk = String(S.user.nuptk || '').replace(/\D/g, '');
          const cNip = String(S.user.nip || '').replace(/\D/g, '');
          row.nuptk = cNuptk.length === 16 ? cNuptk : null;
          row.nip = cNip.length === 18 ? cNip : null;
          row.subject_focus = String(S.user.subjectFocus || 'Ekonomi SMA').trim();
          row.teacher_avatar_bg = (S.user.teacherAvatarBg || S.user.teacher_avatar_bg) === 'red' ? 'red' : 'blue';
          row.teacher_asn_type = S.user.teacherAsnType || S.user.teacher_asn_type || null;
        }
      }
    }
    return row;
  };

  const safeProfileUpdatePayload = (S, lv, includeExtendedCols = true, includeSeasonCols = profHasSeasonCols) => {
    const full = profileRow(S, lv, includeExtendedCols, false, includeSeasonCols);
    const {
      id: _omitId,
      role: _omitRole,
      verification_status: _omitVer,
      verification_method: _omitVerMethod,
      nuptk: _omitNuptk,
      nip: _omitNip,
      teacher_asn_type: _omitAsn,
      ...safeFields
    } = full;
    return safeFields;
  };

  // 1 baris utuh per user_id di tabel terpadu `public.user_sync_state`
  const userSyncStateRow = (S, includeExpeditionCols = true, includeSeasonCols = ussHasSeasonCols) => {
    const uid = S.user.id || S.userId || '';
    if (!uid) return null;
    const photoUrl = resolveAvatarPhotoUrl(S);
    const compactCfg = compactAvatarCfg(S.user.avatarConfig) || {};
    const unified = EK.progressEngine && typeof EK.progressEngine.computeUnifiedGradeProgress === 'function'
      ? EK.progressEngine.computeUnifiedGradeProgress(S)
      : null;
    const activeDates = unified
      ? unified.activeDates
      : (Array.isArray(S.user.active_dates) ? S.user.active_dates : []);
    const completedPos = {};
    Object.entries(S.mountain || {}).forEach(([tid, m]) => {
      if (m && typeof m === 'object') {
        completedPos[tid] = {
          pos: Number(m.pos) || 0,
          best: m.best || null,
          attempts: Number(m.attempts) || 0,
          summits: Number(m.summits) || 0,
          correct: Number(m.correct) || 0,
          wrong: Number(m.wrong) || 0,
        };
      }
    });
    const unlockedBadges = unified
      ? Array.from(new Set([...(S.badges || []), ...(unified.unlockedBadges || [])]))
      : (Array.isArray(S.badges) ? S.badges : []);
    const expProg = EK.mountainsExpedition && typeof EK.mountainsExpedition.sanitizeExpeditionProgress === 'function'
      ? EK.mountainsExpedition.sanitizeExpeditionProgress(S.mountainExpeditionProgress)
      : (S.mountainExpeditionProgress && typeof S.mountainExpeditionProgress === 'object'
        ? { schemaVersion: Math.max(3, Number(S.mountainExpeditionProgress.schemaVersion) || 0), ...S.mountainExpeditionProgress }
        : { schemaVersion: 3, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } });
    const seenIds = Array.isArray(S.seenQuestionIds) ? S.seenQuestionIds.slice(-800) : [];
    const canonicalSync = buildCanonicalSyncPayload(S, unified);
    const rawUssSchool = String(S.user.school || S.user.schoolName || '').trim();
    const cleanUssSchool = isValidSchoolName(rawUssSchool) ? normalizeSchool(rawUssSchool) : '';
    const row = {
      user_id: uid,
      email: String(S.user.email || '').trim().toLowerCase(),
      full_name: S.user.name || 'Pendaki Baru',
      school: cleanUssSchool,
      grade: parseValidGrade(S.user.kelas ?? S.grade) || 11,
      xp_total: canonicalSync.xp,
      xp_today: canonicalSync.daily_xp,
      streak_days: canonicalSync.streak,
      active_dates: activeDates,
      completed_videos: canonicalSync.completed_videos,
      completed_pdfs: canonicalSync.read_pdf_ids,
      completed_pos: completedPos,
      chapter_quiz_scores: S.chapters || {},
      question_attempts: S.questionAttempts || {},
      subchapter_results: S.subchapterResults || {},
      unlocked_badges: unlockedBadges,
      daily_missions: {
        claimedQuests: S.claimedQuests || {},
        counters: S.counters || {},
        challenges: S.challenges || {},
      },
      preferences: {
        theme_mode: (() => {
          try {
            const v = localStorage.getItem('ekopuncak_theme');
            if (v === 'dark' || v === 'light') return v;
          } catch (e) {}
          return (S.prefs && S.prefs.theme_mode === 'dark') ? 'dark' : 'light';
        })(),
        language: (() => {
          try {
            const v = localStorage.getItem('ekopuncak_lang');
            if (v) {
              const norm = EK.i18n && typeof EK.i18n.normalizeCode === 'function' ? EK.i18n.normalizeCode(v) : v.trim();
              if (norm) return norm;
            }
          } catch (e) {}
          return (S.prefs && (S.prefs.language || S.prefs.language_code)) || 'id';
        })(),
        language_code: (() => {
          try {
            const v = localStorage.getItem('ekopuncak_lang');
            if (v) {
              const norm = EK.i18n && typeof EK.i18n.normalizeCode === 'function' ? EK.i18n.normalizeCode(v) : v.trim();
              if (norm) return norm;
            }
          } catch (e) {}
          return (S.prefs && (S.prefs.language || S.prefs.language_code)) || 'id';
        })(),
        defaultQbMode: (S.prefs && S.prefs.defaultQbMode) || 'latihan',
        sound: !S.prefs || S.prefs.sound !== false,
        haptics: !S.prefs || S.prefs.haptics !== false,
        streakFreeze: !S.prefs || S.prefs.streakFreeze !== false,
        ...(S.prefs && S.prefs.freezeValidUntilWib ? { freezeValidUntilWib: String(S.prefs.freezeValidUntilWib).trim().slice(0, 10) } : {}),
        expeditionSfx: !S.prefs || S.prefs.expeditionSfx !== false,
        expeditionBgm: !S.prefs || S.prefs.expeditionBgm !== false,
        showExpeditionStories: !S.prefs || S.prefs.showExpeditionStories !== false,
        notifications: (S.prefs && S.prefs.notifications) || {},
        accessibility: (S.prefs && S.prefs.accessibility) || {},
        privacy: (S.prefs && S.prefs.privacy) || {},
        tutorStyle: (S.prefs && S.prefs.tutorStyle) || 'santai',
        daily_xp_target: Number(S.user && S.user.dailyTarget) || 200,
        daily_target: Number(S.user && S.user.dailyTarget) || 200,
        profile_completed: Boolean(S.user && S.user.profileCompleted === true),
      },
      avatar_url: photoUrl || '',
      avatar_config: {
        ...compactCfg,
        avatarType: S.user.avatarType || compactCfg.type || (photoUrl ? 'upload' : 'initial'),
        avatarInitials: S.user.avatarInitials || compactCfg.initials || 'PB',
        avatarColor: S.user.avatarColor || compactCfg.initialColor || 'linear-gradient(135deg, #10B981, #047857)',
        uploadDataUrl: photoUrl || compactCfg.uploadDataUrl || '',
        equipped_border: compactCfg.equipped_border || null,
        equipped_badge: compactCfg.equipped_badge || null,
        unlocked_cosmetics: Array.isArray(compactCfg.unlocked_cosmetics) ? compactCfg.unlocked_cosmetics : [],
      },
      mountain_state: completedPos,
      study_state: {
        videoBookmarks: Array.isArray(S.videoBookmarks) ? S.videoBookmarks : [],
        videoNotes: S.videoNotes && typeof S.videoNotes === 'object' ? S.videoNotes : {},
        read_pdf_ids: canonicalSync.read_pdf_ids,
        completed_posts: canonicalSync.completed_posts,
        mountainExpeditionProgress: expProg,
        seenQuestionIds: seenIds,
        season: {
          currentId: canonicalSync.current_season_id,
          seasonXp: canonicalSync.season_xp,
          history: canonicalSync.season_history,
        },
        canonicalSync,
      },
      updated_at: new Date().toISOString(),
    };
    if (includeExpeditionCols) {
      row.mountain_expedition_progress = expProg;
      row.seen_question_ids = seenIds;
    }
    if (includeSeasonCols) {
      row.season_xp = canonicalSync.season_xp;
      row.current_season_id = canonicalSync.current_season_id;
      row.season_history = canonicalSync.season_history;
    }
    return row;
  };

  const mountainRows = (S) => {
    const uid = S.user.id || S.userId || '';
    if (!uid) return [];
    const maxMap = { mikro: 12, makro: 10, akuntansi: 9 };
    return Object.keys(S.mountain || {}).map((tid) => {
      const t = S.mountain[tid];
      return {
        user_id: uid,
        trail_id: tid,
        current_pos: Number(t.pos) || 0,
        best_pos: Math.max(Number(t.pos) || 0, Number(t.summits) > 0 ? (maxMap[tid] || 9) : 0),
        summit_reached: (Number(t.summits) || 0) > 0,
        best_time_sec: t.best ? Math.round(t.best / 1000) : null,
        attempts: Number(t.attempts) || 0,
        updated_at: new Date().toISOString(),
      };
    });
  };

  const userProgressRow = (S) => {
    const uid = S.user.id || S.userId || '';
    if (!uid) return null;
    const unified = EK.progressEngine && typeof EK.progressEngine.computeUnifiedGradeProgress === 'function'
      ? EK.progressEngine.computeUnifiedGradeProgress(S)
      : null;
    return {
      user_id: uid,
      grade_level: parseValidGrade(S.user.kelas ?? S.grade) || 11,
      active_dates: unified ? unified.activeDates : (Array.isArray(S.user.active_dates) ? S.user.active_dates : []),
      class_mastery_pct: unified ? unified.classMasteryPct : 0,
      mastered_chapters_count: unified ? unified.masteredChaptersCount : 0,
      completed_pos_count: unified ? unified.completedPosCount : 0,
      unlocked_badges_count: unified ? unified.unlockedBadgeCount : (Array.isArray(S.badges) ? S.badges.length : 0),
      chapters_json: S.chapters || {},
      counters_json: S.counters || {},
      videos_watched: Array.isArray(S.videosWatched) ? S.videosWatched : [],
      pdfs_read: Array.isArray(S.pdfsRead) ? S.pdfsRead : [],
      claimed_quests: S.claimedQuests || {},
      updated_at: new Date().toISOString(),
    };
  };

  const pickRichestRow = (rows, prefId = '') => {
    if (!Array.isArray(rows) || !rows.length) return null;
    const score = (r) => {
      if (!r || typeof r !== 'object') return -1;
      const cs = (r.study_state && r.study_state.canonicalSync) || (r.prefs_json && r.prefs_json.canonicalSync) || {};
      const xp = Math.max(Number(r.xp_total) || 0, Number(r.xp) || 0, Number(cs.xp) || 0);
      const st = Math.max(Number(r.streak_days) || 0, Number(r.streak) || 0, Number(cs.streak) || 0);
      const idBonus = prefId && (r.user_id === prefId || r.id === prefId) ? 0.5 : 0;
      return xp * 1000 + st * 10 + idBonus;
    };
    return [...rows].sort((a, b) => score(b) - score(a))[0];
  };

  const sync = {
    getLastPushedDigest() {
      return lastPushedDigest;
    },
    markDigestSynced(digest, uid = '') {
      if (typeof digest === 'string' && digest) {
        lastPushedDigest = digest;
        if (uid) lastPushedDigestUid = String(uid).trim();
        else lastPushedDigestUid = getActiveStoreUid();
      }
    },
    /** Dorong profil + user_sync_state + tabel opsional ke cloud sekarang juga. */
    async pushNow(S, opts = {}) {
      if (EK._sessionFrozen) {
        return { ok: false, blocked: true, reason: 'SESSION_FROZEN' };
      }
      if (!S || !S.user || !S.user.id || isLegacyDemoIdentity(S.user.id, S.user.email) || !canWriteCloud()) {
        return { ok: false, skipped: true };
      }
      if (
        !opts.allowBeforeHydrate &&
        !opts.force &&
        EK.authGuard &&
        EK.authGuard.initialized &&
        !EK.authGuard.cloudProfileHydrated
      ) {
        EK._pendingPreHydratePush = true;
        return { ok: false, skipped: true, reason: 'AWAITING_HYDRATION' };
      }
      const stateUid = String(S.user.id).trim();
      const activeSess = getSession();
      const sessUid = String((activeSess && activeSess.user && activeSess.user.id) || (activeSess && activeSess.userId) || '').trim();
      if (sessUid && sessUid !== stateUid) {
        console.warn('[EkoPuncak Sync] Menolak sync profil: state.user.id tidak cocok dengan sesi lokal aktif.', {
          stateUid,
          sessUid,
        });
        EK._sessionFrozen = true;
        cancelPendingSync();
        return { ok: false, blocked: true, reason: 'SESSION_USER_MISMATCH' };
      }

      const sbClient = initClient();
      /* PENGAMAN KETAT: verifikasi sesi JWT Supabase aktif sebelum menulis ke public.profiles.
         DILARANG KERAS menimpa/mengganti S.user.id dengan authUid yang berbeda! */
      let authUid = '';
      if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
        try {
          const { data: sData } = await sbClient.auth.getSession();
          authUid = String(sData?.session?.user?.id || '').trim();
        } catch (e) {}
      }
      if (sbClient && !authUid) {
        return { ok: false, skipped: true, reason: 'NO_AUTH_SESSION' };
      }
      if (authUid && authUid !== stateUid) {
        console.warn('[EkoPuncak Sync] Menolak sync profil: state.user.id tidak cocok dengan session.user.id Supabase aktif.', {
          stateUid,
          authUid,
        });
        EK._sessionFrozen = true;
        cancelPendingSync();
        return { ok: false, blocked: true, reason: 'AUTH_USER_MISMATCH' };
      }

      const effectiveUid = stateUid;
      const SAuth = S;
      const pushDigest =
        EK.store && typeof EK.store.getProgressDigestFor === 'function'
          ? EK.store.getProgressDigestFor(SAuth)
          : '';
      if (!opts.force && pushDigest && lastPushedDigestUid === effectiveUid && pushDigest === lastPushedDigest) {
        return { ok: true, skipped: true, unchanged: true };
      }
      EK._suppressRealtimePullUntil = Date.now() + 2200;
      const lv = EK.state ? EK.state.level(SAuth.user.xp) : { level: Math.floor((SAuth.user.xp || 0) / 500) + 1 };
      let a = null;
      let profErrMsg = '';
      const isSchemaColErr = (e) =>
        Boolean(e && (e.code === 'PGRST204' || e.code === '42703' || /column|schema cache/i.test(String(e.message || ''))));

      if (sbClient && authUid) {
        try {
          const safeExtPatch = safeProfileUpdatePayload(SAuth, lv, true, profHasSeasonCols);
          let updRes = await sbClient.from(T.profiles).update(safeExtPatch).eq('id', authUid).select('id');
          let pErr = updRes.error;
          let updatedRows = updRes.data;
          if (isSchemaColErr(pErr) && (profHasSeasonCols || profHasProfileCompletedCol)) {
            if (/profile_completed/i.test(String(pErr.message || ''))) {
              profHasProfileCompletedCol = false;
            } else {
              profHasSeasonCols = false;
            }
            const retryNoSeason = safeProfileUpdatePayload(SAuth, lv, true, profHasSeasonCols);
            updRes = await sbClient.from(T.profiles).update(retryNoSeason).eq('id', authUid).select('id');
            pErr = updRes.error;
            updatedRows = updRes.data;
          }
          if (isSchemaColErr(pErr)) {
            profHasSeasonCols = false;
            profHasProfileCompletedCol = false;
            const safeBasePatch = safeProfileUpdatePayload(SAuth, lv, false, false);
            updRes = await sbClient.from(T.profiles).update(safeBasePatch).eq('id', authUid).select('id');
            pErr = updRes.error;
            updatedRows = updRes.data;
          }
          if (!pErr && (!Array.isArray(updatedRows) || updatedRows.length === 0)) {
            let insRes = await sbClient.from(T.profiles).insert({ id: authUid, ...safeProfileUpdatePayload(SAuth, lv, true, profHasSeasonCols) });
            pErr = insRes.error;
            if (isSchemaColErr(pErr)) {
              profHasSeasonCols = false;
              profHasProfileCompletedCol = false;
              const safeBasePatch = safeProfileUpdatePayload(SAuth, lv, false, false);
              insRes = await sbClient.from(T.profiles).insert({ id: authUid, ...safeBasePatch });
              pErr = insRes.error;
            }
          }
          if (pErr) {
            profErrMsg = (pErr && (pErr.message || pErr.code)) || String(pErr);
            console.warn('[EkoPuncak Sync] Sinkron public.profiles tertunda:', profErrMsg);
          } else {
            a = updatedRows || [{ id: authUid }];
          }
        } catch (err) {
          profErrMsg = (err && (err.message || err.code)) || String(err);
          console.warn('[EkoPuncak Sync] Sinkron public.profiles tertunda:', profErrMsg);
        }
      } else if (!sbClient) {
        try {
          a = await db.upsert(T.profiles, { id: effectiveUid, ...safeProfileUpdatePayload(SAuth, lv, true) }, 'id');
        } catch (err) {
          profErrMsg = (err && (err.message || err.code)) || String(err);
          console.warn('[EkoPuncak Sync] Sinkron public.profiles (REST) tertunda:', profErrMsg);
        }
      }

      // Upsert unified sync row in public.user_sync_state (shared Web <-> Mobile schema)
      let ussRes = null;
      let ussErrMsg = '';
      const ussRow = userSyncStateRow(SAuth, ussHasExpeditionCols, ussHasSeasonCols);
      if (ussRow) {
        try {
          ussRes = await db.upsert(T.userSyncState || 'user_sync_state', ussRow, 'user_id');
        } catch (e) {
          if (e && (e.code === 'PGRST204' || e.code === '42703' || /season_xp|current_season_id|season_history|mountain_expedition_progress|seen_question_ids|column/i.test(String(e.message || '')))) {
            if (/season_xp|current_season_id|season_history/i.test(String(e.message || ''))) {
              ussHasSeasonCols = false;
            } else {
              ussHasExpeditionCols = false;
              ussHasSeasonCols = false;
            }
            try {
              const ussCompat = userSyncStateRow(SAuth, ussHasExpeditionCols, ussHasSeasonCols);
              ussRes = await db.upsert(T.userSyncState || 'user_sync_state', ussCompat, 'user_id');
            } catch (e2) {
              ussHasExpeditionCols = false;
              ussHasSeasonCols = false;
              try {
                ussRes = await db.upsert(T.userSyncState || 'user_sync_state', userSyncStateRow(SAuth, false, false), 'user_id');
              } catch (e3) {
                ussErrMsg = (e3 && e3.message) || String(e3);
                console.warn('[EkoPuncak Sync] Fallback upsert user_sync_state gagal:', ussErrMsg);
                ussRes = null;
              }
            }
          } else {
            ussErrMsg = (e && e.message) || String(e);
            console.warn('[EkoPuncak Sync] Upsert user_sync_state gagal:', ussErrMsg);
            ussRes = null;
          }
        }
      }

      // Optional secondary table — ignore 404/PGRST205 without degrading primary sync status
      let b = null;
      const mRows = mountainRows(SAuth);
      if (a && mRows.length && !missingTables.has(T.mountain)) {
        try {
          b = await db.upsert(T.mountain, mRows, 'user_id,trail_id');
        } catch (e) {
          if (classify(e) === 'tables-missing') missingTables.add(T.mountain);
        }
      }
      let c = null;
      const upTbl = T.userProgress || 'user_progress';
      const upRow = userProgressRow(SAuth);
      if (a && upRow && !missingTables.has(upTbl)) {
        try {
          c = await db.upsert(upTbl, upRow, 'user_id');
        } catch (e) {
          if (classify(e) === 'tables-missing') missingTables.add(upTbl);
        }
      }
      if (a || ussRes) {
        if (pushDigest) {
          lastPushedDigest = pushDigest;
          lastPushedDigestUid = effectiveUid;
        }
        setStatus({ lastSync: Date.now(), mode: 'online', tablesReady: true, reachable: true, lastError: null, message: 'Progres tersinkron otomatis di cloud' });
        try {
          if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
            EK.crossSync.broadcastPulse('user_progress', {
              userId: effectiveUid,
              digest: pushDigest,
              reason: opts.reason || 'push_now',
            });
          }
        } catch (e) {}
        return { ok: true, profileSynced: !!a, mountainSynced: !!b, progressSynced: !!c, syncStateSynced: !!ussRes };
      }
      const errOut = ussErrMsg || profErrMsg || 'Gagal menyinkronkan ke server cloud';
      setStatus({ lastError: errOut });
      return { ok: false, error: errOut };
    },
    /** Debounce: dipanggil setiap state.save() — selalu membaca snapshot state terbaru agar tidak mengirim data basi */
    schedule(S) {
      if (EK._sessionFrozen || !canWriteCloud()) return;
      if (!S || !S.user || !S.user.id) return;
      const targetUid = String(S.user.id).trim();
      const sess = getSession();
      const sessUid = String((sess && sess.user && sess.user.id) || (sess && sess.userId) || '').trim();
      if (sessUid && sessUid !== targetUid) return;
      clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        const latest = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : S;
        if (!latest || !latest.user || String(latest.user.id || '').trim() !== targetUid) return;
        sync.pushNow(latest);
      }, CFG.SYNC_DEBOUNCE_MS);
    },
    cancelPendingSync,
    /** Ambil profil & progres penuh milik user cloud (ketat berdasarkan userId agar tidak pernah mencampur akun). */
    async pullUser(userId, emailFallback = '') {
      initClient();
      const targetReqUid = String(userId || '').trim();
      const cleanEmail = String(emailFallback || '').trim().toLowerCase();
      const errors = [];

      const profList = [];
      const seenProfIds = new Set();
      const pushProfRows = (rows) => {
        if (!Array.isArray(rows)) return;
        rows.forEach((r) => {
          if (!r || !r.id || seenProfIds.has(r.id)) return;
          if (targetReqUid && String(r.id) !== targetReqUid) return;
          seenProfIds.add(r.id);
          profList.push(r);
        });
      };
      try {
        if (targetReqUid) pushProfRows(await db.select(T.profiles, { eq: { id: targetReqUid }, limit: 1 }));
      } catch (e) {
        errors.push(`profiles(id): ${e.message || e}`);
      }
      if (!profList.length && cleanEmail && !targetReqUid) {
        try {
          pushProfRows(await db.select(T.profiles, { eq: { email: cleanEmail }, limit: 5 }));
        } catch (e) {
          errors.push(`profiles(email): ${e.message || e}`);
        }
      }

      const ussList = [];
      const seenUssIds = new Set();
      const pushUssRows = (rows) => {
        if (!Array.isArray(rows)) return;
        rows.forEach((r) => {
          if (!r || !r.user_id || seenUssIds.has(r.user_id)) return;
          if (targetReqUid && String(r.user_id) !== targetReqUid) return;
          seenUssIds.add(r.user_id);
          ussList.push(r);
        });
      };
      const ussTbl = T.userSyncState || 'user_sync_state';
      try {
        if (targetReqUid) pushUssRows(await db.select(ussTbl, { eq: { user_id: targetReqUid }, limit: 1 }));
      } catch (e) {
        errors.push(`user_sync_state(user_id): ${e.message || e}`);
      }
      if (!ussList.length && cleanEmail && !targetReqUid) {
        try {
          pushUssRows(await db.select(ussTbl, { eq: { email: cleanEmail }, limit: 5 }));
        } catch (e) {
          errors.push(`user_sync_state(email): ${e.message || e}`);
        }
      }

      const primaryProf = pickRichestRow(profList, userId);
      const primaryUss = pickRichestRow(ussList, userId);
      const targetUid = (primaryProf && primaryProf.id) || (primaryUss && primaryUss.user_id) || userId;
      if (!primaryProf && !primaryUss) return null;

      // Ignore missing optional table (PGRST205) so status.tablesReady stays intact
      const tryOptionalSelect = async (tbl, eqObj, limitVal) => {
        if (!tbl || missingTables.has(tbl)) return [];
        try {
          const rows = await db.select(tbl, { eq: eqObj, limit: limitVal });
          return Array.isArray(rows) ? rows : [];
        } catch (e) {
          if (classify(e) === 'tables-missing') missingTables.add(tbl);
          return [];
        }
      };

      const [mtn, qbRows, subResRows, upRows] = await Promise.all([
        tryOptionalSelect(T.mountain, { user_id: targetUid }),
        tryOptionalSelect(T.userQuestionAttempts || 'user_question_attempts', { user_id: targetUid }, 2000),
        tryOptionalSelect(T.subchapterResults || 'subchapter_results', { user_id: targetUid }, 300),
        tryOptionalSelect(T.userProgress || 'user_progress', { user_id: targetUid }, 1),
      ]);

      setStatus({ mode: 'online', reachable: true, tablesReady: true });
      return {
        profile: primaryProf,
        profiles: profList,
        userSyncState: primaryUss,
        userSyncStates: ussList,
        mountain: mtn || [],
        questionAttempts: qbRows || [],
        subchapterResults: subResRows || [],
        userProgress: Array.isArray(upRows) && upRows[0] ? upRows[0] : null,
        errors,
      };
    },
  };

  // Bank Soal HOTS (`question_bank_items` & `user_question_attempts`)
  const questionBank = {
    async getItem(subchapterCode, questionIndex) {
      if (status.tablesReady === false) return null;
      try {
        const rows = await db.select(T.questionBankItems || 'question_bank_items', {
          eq: { subchapter_code: String(subchapterCode), question_index: Number(questionIndex) },
          limit: 1,
        });
        return rows && rows.length ? rows[0] : null;
      } catch (e) {
        return null;
      }
    },
    async getSubchapterItems(subchapterCode) {
      if (status.tablesReady === false) return [];
      try {
        const rows = await db.select(T.questionBankItems || 'question_bank_items', {
          eq: { subchapter_code: String(subchapterCode) },
          order: 'question_index',
          ascending: true,
          limit: 60,
        });
        return Array.isArray(rows) ? rows : [];
      } catch (e) {
        return [];
      }
    },
    async saveGeneratedItem(itemRow) {
      if (!itemRow || !itemRow.id || !canWriteCloud()) return null;
      try {
        return await db.upsert(T.questionBankItems || 'question_bank_items', itemRow, 'id');
      } catch (e) {
        if (isMissingColError(e) && itemRow.difficulty !== undefined) {
          const { difficulty, ...compat } = itemRow;
          try {
            return await db.upsert(T.questionBankItems || 'question_bank_items', compat, 'id');
          } catch (e2) {
            return null;
          }
        }
        return null;
      }
    },
    async saveGeneratedBatch(rows) {
      if (!Array.isArray(rows) || !rows.length || !canWriteCloud()) return null;
      try {
        return await db.upsert(T.questionBankItems || 'question_bank_items', rows, 'id');
      } catch (e) {
        if (isMissingColError(e)) {
          const compatRows = rows.map(({ difficulty, ...rest }) => rest);
          try {
            return await db.upsert(T.questionBankItems || 'question_bank_items', compatRows, 'id');
          } catch (e2) {
            return null;
          }
        }
        return null;
      }
    },
    async fetchUserAttempts(userId) {
      if (!userId || status.tablesReady === false) return [];
      try {
        const rows = await db.select(T.userQuestionAttempts || 'user_question_attempts', {
          eq: { user_id: userId },
          limit: 2000,
        });
        return Array.isArray(rows) ? rows : [];
      } catch (e) {
        return [];
      }
    },
    async upsertAttempts(rows) {
      if (EK._sessionFrozen || !rows || !canWriteCloud()) return null;
      const payload = Array.isArray(rows) ? rows : [rows];
      if (!payload.length) return null;
      try {
        const sbClient = initClient();
        if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
          const { data: sData } = await sbClient.auth.getSession();
          const authUid = String(sData?.session?.user?.id || '').trim();
          if (authUid && payload.some((r) => r && r.user_id && String(r.user_id) !== authUid)) {
            return null;
          }
        }
        return await db.upsert(T.userQuestionAttempts || 'user_question_attempts', payload, 'id');
      } catch (e) {
        return null;
      }
    },
    async fetchSubchapterResults(userId) {
      if (!userId || status.tablesReady === false) return [];
      try {
        const rows = await db.select(T.subchapterResults || 'subchapter_results', {
          eq: { user_id: userId },
          limit: 300,
        });
        return Array.isArray(rows) ? rows : [];
      } catch (e) {
        return [];
      }
    },
    async upsertSubchapterResult(row) {
      if (EK._sessionFrozen || !row || !row.id || !canWriteCloud()) return null;
      try {
        const sbClient = initClient();
        if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
          const { data: sData } = await sbClient.auth.getSession();
          const authUid = String(sData?.session?.user?.id || '').trim();
          if (authUid && row.user_id && String(row.user_id) !== authUid) {
            return null;
          }
        }
        return await db.upsert(T.subchapterResults || 'subchapter_results', row, 'id');
      } catch (e) {
        return null;
      }
    },
    async clearUserAttempts(userId) {
      if (!userId || !canWriteCloud()) return null;
      try {
        await db.delete(T.subchapterResults || 'subchapter_results', { user_id: userId }).catch(() => {});
        return await db.delete(T.userQuestionAttempts || 'user_question_attempts', { user_id: userId });
      } catch (e) {
        return null;
      }
    },
    async clearSubchapterAttempts(userId, subchapterCode) {
      if (!userId || !subchapterCode || !canWriteCloud()) return null;
      try {
        const sbClient = initClient();
        if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
          const { data: sData } = await sbClient.auth.getSession();
          const authUid = sData?.session?.user?.id || '';
          if (authUid && String(authUid) !== String(userId)) {
            return null;
          }
        }
        await db.delete(T.subchapterResults || 'subchapter_results', {
          user_id: userId,
          subchapter_code: subchapterCode,
        }).catch(() => {});
        return await db.delete(T.userQuestionAttempts || 'user_question_attempts', {
          user_id: userId,
          subchapter_code: subchapterCode,
        });
      } catch (e) {
        return null;
      }
    },
  };

  // Challenge Records & Storage PDF Helper
  const challengesCloud = {
    async saveScore({ userId, fullName, school, grade, mode, score, streak = 0 }) {
      if (!userId || !canWriteCloud()) return null;
      const g = Number(grade) || activeUserGrade();
      const id = `${userId}::${g}::${mode}`;
      try {
        return await db.upsert(T.challengeScores || 'challenge_scores', {
          id,
          user_id: userId,
          full_name: fullName || 'Pendaki',
          school: school || '',
          grade_level: g,
          mode,
          best_score: Math.max(0, Number(score) || 0),
          best_streak: Math.max(0, Number(streak) || 0),
          updated_at: new Date().toISOString(),
        }, 'id');
      } catch (e) {
        return null;
      }
    },
    async fetchTopScores(gradeOverride = null, mode = 'speedrun') {
      const targetGrade = activeUserGrade(gradeOverride);
      if (status.tablesReady === false) return [];
      try {
        const rows = await db.select(T.challengeScores || 'challenge_scores', {
          eq: { grade_level: targetGrade, mode },
          order: 'best_score',
          ascending: false,
          limit: 15,
        });
        return Array.isArray(rows) ? rows : [];
      } catch (e) {
        return [];
      }
    },
    getStoragePdfUrl(chapterId, docType) {
      const base = (CFG && CFG.SUPABASE_URL) || '';
      const bucket = (CFG && CFG.PDF_STORAGE_BUCKET) || 'course_pdfs';
      if (!base || !chapterId || !docType) return '';
      return `${base}/storage/v1/object/public/${bucket}/${encodeURIComponent(`${chapterId}-${docType}.pdf`)}`;
    },
  };

  // Saran, Masukan & Laporan Bug (/api/feedback -> Resend + arsip Supabase)
  const FEEDBACK_CATEGORY_MAP = Object.freeze({
    feature: 'feature',
    saran: 'feature',
    bug: 'bug',
    content: 'content',
    konten: 'content',
    other: 'other',
    lainnya: 'other',
  });

  async function resolveFreshAuthBearerToken() {
    initClient();
    if (client && client.auth && typeof client.auth.getSession === 'function') {
      try {
        const { data } = await withTimeout(client.auth.getSession(), 4000);
        let session = data && data.session;
        if (session && session.access_token) {
          const expMs = Number(session.expires_at || 0) * 1000;
          if (expMs && expMs - Date.now() < 60_000 && typeof client.auth.refreshSession === 'function') {
            try {
              const { data: refData } = await withTimeout(client.auth.refreshSession(), 5000);
              if (refData && refData.session && refData.session.access_token) {
                session = refData.session;
              }
            } catch (e) {}
          }
          return session.access_token;
        }
      } catch (e) {}
    }
    const s = getSession();
    const tok = s && s.accessToken ? String(s.accessToken).trim() : '';
    return tok && tok !== CFG.SUPABASE_ANON_KEY ? tok : '';
  }

  const feedbackCloud = {
    async submit({ category = 'feature', rating = 5, message = '', platform = '', appVersion = '1.6.0', currentView = 'settings' } = {}) {
      const cleanMsg = String(message || '').trim();
      if (cleanMsg.length < 10) {
        return { ok: false, code: 'MIN_LENGTH', error: 'Pesan masukan minimal 10 karakter.' };
      }
      if (cleanMsg.length > 2000) {
        return { ok: false, code: 'MAX_LENGTH', error: 'Pesan masukan maksimal 2000 karakter.' };
      }

      const canonicalCat = FEEDBACK_CATEGORY_MAP[String(category || '').trim().toLowerCase()] || 'other';
      const intRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
      const isDesktop = Boolean(
        (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
        (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
      );
      const resolvedPlatform = ['web', 'desktop', 'mobile'].includes(String(platform || '').toLowerCase())
        ? String(platform).toLowerCase()
        : (isDesktop ? 'desktop' : 'web');
      const endpoint = isDesktop
        ? 'https://www.ekopuncak.my.id/api/feedback'
        : '/api/feedback';

      const token = await resolveFreshAuthBearerToken();
      if (!token) {
        return { ok: false, status: 401, code: 'UNAUTHORIZED', error: 'Sesi masuk tidak valid.' };
      }

      try {
        const res = await withTimeout(
          fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              category: canonicalCat,
              rating: intRating,
              message: cleanMsg,
              platform: resolvedPlatform,
              appVersion: String(appVersion || '1.6.0').slice(0, 32),
              currentView: String(currentView || 'settings').slice(0, 80),
            }),
          }),
          15000
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          return {
            ok: false,
            status: res.status,
            code: data.code || (res.status === 429 ? 'RATE_LIMITED' : res.status === 401 ? 'UNAUTHORIZED' : 'FAILED'),
            retryAfterSec: data.retryAfterSec || 0,
            error: data.error || 'Gagal mengirim masukan.',
          };
        }
        return {
          ok: true,
          status: 200,
          id: data.id || null,
          archived: Boolean(data.archived),
          message: data.message || '',
        };
      } catch (err) {
        return {
          ok: false,
          status: 0,
          code: 'NETWORK_ERROR',
          error: (err && err.message) || 'Koneksi terputus.',
        };
      }
    },
    async updateProfilePreferences(userId, preferencesObj) {
      if (EK._sessionFrozen || !userId || !preferencesObj || !canWriteCloud()) return { ok: false };
      const sbClient = initClient();
      if (sbClient && sbClient.auth && typeof sbClient.auth.getSession === 'function') {
        try {
          const { data: sData } = await sbClient.auth.getSession();
          const authUid = String(sData?.session?.user?.id || '').trim();
          if (authUid && authUid !== String(userId).trim()) {
            return { ok: false, blocked: true, reason: 'AUTH_USER_MISMATCH' };
          }
        } catch (e) {}
      }
      const nowIso = new Date().toISOString();
      let profileOk = false;
      let lastErr = '';
      try {
        await db.update(T.profiles, {
          preferences: preferencesObj,
          updated_at: nowIso,
        }, { id: userId });
        profileOk = true;
      } catch (e) {
        lastErr = e && (e.message || String(e));
        console.error('[EkoPuncak DB] Gagal update public.profiles.preferences:', lastErr);
      }
      try {
        await db.update(T.userSyncState || 'user_sync_state', {
          preferences: preferencesObj,
          updated_at: nowIso,
        }, { user_id: userId });
      } catch (e) {
        // user_sync_state row may not exist yet; pushNow will upsert it
      }
      return profileOk ? { ok: true } : { ok: false, error: lastErr };
    },
  };

  // Kurikulum 27 Bab & 54 Video YouTube Cloud Sync
  const curriculum = {
    async fetchChapters() {
      const rows = await safe('select curriculum_chapters', () =>
        db.select(T.curriculumChapters || 'curriculum_chapters', { order: 'chapter_order', ascending: true, limit: 30 })
      );
      return rows && rows.length ? rows : (EK.data && EK.data.curriculumVideos) || [];
    },
    async seedChaptersToCloud() {
      const list = (EK.data && EK.data.curriculumVideos) || window.ECONOMICS_CURRICULUM_VIDEOS || [];
      if (!list.length || !canWriteCloud()) return { ok: false, count: 0 };
      const chRows = list.map((item) => ({
        id: item.id,
        chapter_order: item.chapter_order,
        grade_level: item.grade_level,
        chapter_number: item.chapter_number,
        pos_label: item.pos_label,
        phase: item.phase,
        title: item.title,
        subtopics: item.subtopics,
        subtopics_text: item.subtopics_text,
        primary_video_title: item.primary_video_title,
        primary_video_channel: item.primary_video_channel,
        primary_video_duration: item.primary_video_duration,
        primary_video_url: item.primary_video_url,
        primary_youtube_id: item.primary_youtube_id,
        secondary_video_title: item.secondary_video_title,
        secondary_video_channel: item.secondary_video_channel,
        secondary_video_duration: item.secondary_video_duration,
        secondary_video_url: item.secondary_video_url,
        secondary_youtube_id: item.secondary_youtube_id,
        updated_at: new Date().toISOString(),
      }));
      const resCh = await safe('upsert curriculum_chapters', () =>
        db.upsert(T.curriculumChapters || 'curriculum_chapters', chRows, 'id')
      );
      const vidRows = list.flatMap((item) => [
        {
          id: `${item.id}-primary`,
          chapter_id: item.id,
          chapter_order: item.chapter_order,
          grade_level: item.grade_level,
          chapter_number: item.chapter_number,
          video_role: 'primary',
          video_title: item.primary_video_title,
          video_channel: item.primary_video_channel,
          video_duration: item.primary_video_duration,
          video_url: item.primary_video_url,
          youtube_id: item.primary_youtube_id,
          embed_url: `https://www.youtube.com/embed/${item.primary_youtube_id}`,
          updated_at: new Date().toISOString(),
        },
        {
          id: `${item.id}-secondary`,
          chapter_id: item.id,
          chapter_order: item.chapter_order,
          grade_level: item.grade_level,
          chapter_number: item.chapter_number,
          video_role: 'secondary',
          video_title: item.secondary_video_title,
          video_channel: item.secondary_video_channel,
          video_duration: item.secondary_video_duration,
          video_url: item.secondary_video_url,
          youtube_id: item.secondary_youtube_id,
          embed_url: `https://www.youtube.com/embed/${item.secondary_youtube_id}`,
          updated_at: new Date().toISOString(),
        },
      ]);
      const resVid = resCh ? await safe('upsert learning_videos', () =>
        db.upsert(T.learningVideos || 'learning_videos', vidRows, 'id')
      ) : null;
      return { ok: !!resCh, chapters: chRows.length, videos: resVid ? vidRows.length : 0 };
    },
  };

  // Cache data komunitas & Study Room asli
  const rawCache = readJSON(LS.cache, { leaderboard: [], rooms: [], ts: 0 });
  const cache = {
    leaderboard: (Array.isArray(rawCache.leaderboard) ? rawCache.leaderboard : []).filter(
      (r) => r && !isLegacyDemoIdentity(r.id, r.email)
    ),
    rooms: (Array.isArray(rawCache.rooms) ? rawCache.rooms : []).filter(
      (r) => r && !LEGACY_ROOM_CODES.has(String(r.code || '').toUpperCase())
    ),
    ts: Number(rawCache.ts) || 0,
  };
  const saveCache = () => writeJSON(LS.cache, cache);

  const normalizeMembers = (rawMembers, hostName) => {
    const out = [];
    const seen = new Set();
    const pushName = (item) => {
      const nm = typeof item === 'string' ? item.trim() : String((item && item.name) || '').trim();
      if (!nm || seen.has(nm.toLowerCase())) return;
      seen.add(nm.toLowerCase());
      out.push(nm);
    };
    if (hostName) pushName(hostName);
    if (Array.isArray(rawMembers)) rawMembers.forEach(pushName);
    return out;
  };

  const normalizeChat = (rawChat) => {
    const list = (Array.isArray(rawChat) ? rawChat : [])
      .filter((c) => c && typeof (c.text ?? c.message) === 'string' && String(c.text ?? c.message).trim())
      .map((c) => ({
        id: String(c.id || `msg-${c.ts || Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
        who: c.who || c.sender_name || '',
        userId: c.userId || c.user_id || '',
        avatar: c.avatar || c.sender_avatar || null,
        text: String(c.text ?? c.message).trim(),
        sys: !!(c.sys ?? c.is_system),
        ts: Number(c.ts) || (c.created_at ? new Date(c.created_at).getTime() : Date.now()),
      }));
    return list.slice(-150);
  };

  const readLocalRooms = () => {
    const raw = readJSON(LS.roomsLocal, []);
    return (Array.isArray(raw) ? raw : [])
      .filter((r) => r && r.code && r.live !== false && !LEGACY_ROOM_CODES.has(String(r.code).toUpperCase()))
      .map((r) => ({
        ...r,
        members: normalizeMembers(r.members, r.host),
        chat: normalizeChat(r.chat),
        teamPoints: Math.max(0, Number(r.teamPoints) || 0),
        teamTarget: Math.max(100, Number(r.teamTarget) || 500),
      }));
  };

  const writeLocalRooms = (list) => {
    const cleaned = (Array.isArray(list) ? list : [])
      .filter((r) => r && r.code && r.live !== false && !LEGACY_ROOM_CODES.has(String(r.code).toUpperCase()));
    writeJSON(LS.roomsLocal, cleaned);
  };

  const upsertLocalRoom = (room) => {
    if (!room || !room.code) return room;
    const code = String(room.code).trim().toUpperCase();
    const list = readLocalRooms();
    const idx = list.findIndex((r) => String(r.code).toUpperCase() === code);
    const merged = { ...room, code };
    if (idx >= 0) list[idx] = merged;
    else list.unshift(merged);
    writeLocalRooms(list);
    return merged;
  };

  const removeLocalRoom = (code) => {
    const norm = String(code || '').trim().toUpperCase();
    writeLocalRooms(readLocalRooms().filter((r) => String(r.code).toUpperCase() !== norm));
  };

  const isMissingColError = (err) => {
    const code = String((err && err.code) || '');
    const msg = String((err && err.message) || err || '');
    return code === 'PGRST204' || code === '42703' || /column .* does not exist|Could not find the .* column/i.test(msg);
  };

  // Supabase Realtime Channels (`postgres_changes` + Broadcast)
  const activeChannels = new Map();
  const realtime = {
    isReady() {
      initClient();
      return !!(client && typeof client.channel === 'function');
    },
    broadcast(channelName, eventName, payload = {}) {
      initClient();
      if (!client || typeof client.channel !== 'function') return;
      try {
        const existing = activeChannels.get(channelName);
        if (existing) {
          existing.send({ type: 'broadcast', event: eventName, payload }).catch(() => {});
          return;
        }
        const ch = client.channel(channelName);
        ch.subscribe((st) => {
          if (st === 'SUBSCRIBED') {
            ch.send({ type: 'broadcast', event: eventName, payload }).catch(() => {});
            setTimeout(() => { try { client.removeChannel(ch); } catch (e) {} }, 1200);
          }
        });
      } catch (e) {}
    },
    subscribeLobbyRooms(onEvent) {
      initClient();
      if (!client || typeof client.channel !== 'function') return () => {};
      const chName = 'ekopuncak-lobby-rooms';
      try {
        const ch = client
          .channel(chName)
          .on('postgres_changes', { event: '*', schema: 'public', table: T.rooms }, (payload) => {
            try { onEvent && onEvent({ source: 'postgres', payload }); } catch (e) {}
          })
          .on('broadcast', { event: 'lobby_refresh' }, (msg) => {
            try { onEvent && onEvent({ source: 'broadcast', payload: msg.payload }); } catch (e) {}
          })
          .subscribe();
        activeChannels.set(chName, ch);
        return () => {
          activeChannels.delete(chName);
          try { client.removeChannel(ch); } catch (e) {}
        };
      } catch (e) {
        return () => {};
      }
    },
    subscribeRoom(code, { onRoomUpdate, onMessage, onClosed } = {}) {
      initClient();
      const norm = String(code || '').trim().toUpperCase();
      if (!norm || !client || typeof client.channel !== 'function') return () => {};
      const chName = `ekopuncak-room-${norm}`;
      try {
        const ch = client
          .channel(chName)
          .on('postgres_changes', { event: '*', schema: 'public', table: T.rooms, filter: `room_code=eq.${norm}` }, (payload) => {
            try {
              const row = payload && payload.new;
              if (payload.eventType === 'DELETE' || (row && row.is_active === false)) {
                onClosed && onClosed(payload);
              } else if (row) {
                onRoomUpdate && onRoomUpdate(community.mapRoom(row));
              }
            } catch (e) {}
          })
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: T.roomMessages, filter: `room_code=eq.${norm}` }, (payload) => {
            try {
              const m = payload && payload.new;
              if (m) onMessage && onMessage(normalizeChat([m])[0]);
            } catch (e) {}
          })
          .on('broadcast', { event: 'room_event' }, (msg) => {
            try {
              const p = msg && msg.payload;
              if (!p) return;
              if (p.type === 'room_closed') onClosed && onClosed(p);
              else if (p.type === 'room_message' && p.message) onMessage && onMessage(p.message);
              else if (p.type === 'room_update' && p.room) onRoomUpdate && onRoomUpdate(p.room);
            } catch (e) {}
          })
          .subscribe();
        activeChannels.set(chName, ch);
        return () => {
          activeChannels.delete(chName);
          try { client.removeChannel(ch); } catch (e) {}
        };
      } catch (e) {
        return () => {};
      }
    },
    subscribeProfilesAndMountain(onEvent) {
      initClient();
      if (!client || typeof client.channel !== 'function') return () => {};
      const chName = `ekopuncak-world-${Date.now().toString(36)}`;
      try {
        const ch = client
          .channel(chName)
          .on('postgres_changes', { event: '*', schema: 'public', table: T.profiles }, (p) => {
            try { onEvent && onEvent({ table: 'profiles', payload: p }); } catch (e) {}
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: T.mountain }, (p) => {
            try { onEvent && onEvent({ table: 'mountain_progress', payload: p }); } catch (e) {}
          })
          .subscribe();
        return () => {
          try { client.removeChannel(ch); } catch (e) {}
        };
      } catch (e) {
        return () => {};
      }
    },
  };

  const activeUserGrade = (overrideGrade) => {
    const o = Number(overrideGrade);
    if ([10, 11, 12].includes(o)) return o;
    if (EK.store && typeof EK.store.userGrade === 'function') return EK.store.userGrade();
    const s = getSession();
    const g = Number((s && s.user && (s.user.kelas || s.user.grade)) || 11);
    return [10, 11, 12].includes(g) ? g : 11;
  };

  const community = {
    cache,
    async fetchLeaderboard(gradeOverride) {
      const targetGrade = activeUserGrade(gradeOverride);
      let rows = null;
      try {
        /* Prioritaskan RPC aman non-PII (tidak membocorkan email/NIP/NUPTK siswa) */
        const rpcRows = await db.rpc('get_leaderboard_public', { p_grade: targetGrade, p_limit: 200 });
        if (Array.isArray(rpcRows)) rows = rpcRows;
      } catch (rpcErr) {
        /* Fallback jika migrasi RPC get_leaderboard_public belum dijalankan */
      }
      if (!rows) {
        rows = await safe('select profiles leaderboard', () =>
          db.select(T.profiles, {
            columns: 'id,full_name,school,grade,xp_total,streak_days,avatar_url,avatar_config',
            eq: { grade: targetGrade },
            order: 'xp_total',
            ascending: false,
            limit: 200,
          })
        );
      }
      if (!rows) return null;

      /* Ambil catatan posisi & waktu puncak dari mountain_progress (opsional) */
      const mMap = {};
      try {
        const mRows = await db.select(T.mountain, { limit: 600 });
        if (Array.isArray(mRows)) {
          mRows.forEach((m) => {
            if (!m || !m.user_id || !m.trail_id || m.best_time_sec == null) return;
            if (!mMap[m.user_id]) mMap[m.user_id] = { mikro: null, makro: null, akuntansi: null };
            mMap[m.user_id][m.trail_id] = Number(m.best_time_sec);
          });
        }
      } catch (e) { /* abaikan jika mountain_progress belum dibuat */ }

      const activeSeasonId =
        EK.seasonEngine && typeof EK.seasonEngine.getCurrentSeasonInfo === 'function'
          ? EK.seasonEngine.getCurrentSeasonInfo().id
          : 'S1-2026-12';
      const mapped = rows
        .filter((r) => r && !isLegacyDemoIdentity(r.id, r.email))
        .map((r) => {
          const prefs = (r.prefs_json && typeof r.prefs_json === 'object') ? r.prefs_json : {};
          const avCfg = (r.avatar_config && typeof r.avatar_config === 'object') ? r.avatar_config : null;
          const avMeta = (r.avatar_meta && typeof r.avatar_meta === 'object' ? r.avatar_meta : null)
            || (prefs.avatar && typeof prefs.avatar === 'object' ? prefs.avatar : {});
          const img = r.avatar_url || r.avatar_image || avMeta.avatarImage || '';
          const xpVal = Math.max(0, Number(r.xp_total ?? r.xp) || 0);
          const rowSeasonId = String(r.current_season_id || '').trim();
          const hasSeasonCol = r.season_xp !== undefined && r.season_xp !== null;
          const seasonXpVal = hasSeasonCol && (!rowSeasonId || rowSeasonId === activeSeasonId)
            ? Math.max(0, Math.floor(Number(r.season_xp) || 0))
            : hasSeasonCol && rowSeasonId && rowSeasonId !== activeSeasonId && EK.seasonEngine
              ? EK.seasonEngine.getSoftResetTarget(Number(r.season_xp) || 0).resetStartXp
              : Math.min(xpVal, (EK.seasonEngine && EK.seasonEngine.SEASON_CONFIG && Number(EK.seasonEngine.SEASON_CONFIG.legacyMigrationCapXp)) || 34999);
          const summits = mMap[r.id] || {
            mikro: r.fastest_summit_sec || (r.best_mikro_ms ? r.best_mikro_ms / 1000 : null),
            makro: r.best_makro_ms ? r.best_makro_ms / 1000 : null,
            akuntansi: r.best_akuntansi_ms ? r.best_akuntansi_ms / 1000 : null,
          };
          const summitBadges = Object.values(summits).filter((v) => v != null).length;
          return {
            id: r.id,
            email: r.email || '',
            name: r.full_name || r.username || 'Pendaki',
            school: r.school || r.school_name || '',
            kelas: +(r.grade || r.grade_level) || 11,
            xp: xpVal,
            xp_total: xpVal,
            seasonXp: seasonXpVal,
            season_xp: seasonXpVal,
            currentSeasonId: rowSeasonId || activeSeasonId,
            leagueTier: leagueTierId(seasonXpVal),
            ach: Number(prefs.badgesCount ?? r.badge_count ?? r.total_summits ?? summitBadges) || 0,
            streak: Math.max(0, Number(r.streak_days ?? r.streak) || 0),
            avatarInitials: (avCfg && avCfg.initials) || avMeta.avatarInitials || r.avatar_initials || '',
            avatarType: (avCfg && avCfg.type) || avMeta.avatarType || (img ? 'upload' : 'initial'),
            avatarUrl: img,
            avatarImage: img,
            avatar_image: img,
            avatarEmoji: avMeta.avatarEmoji || '🧗',
            avatarColor: (avCfg && avCfg.initialColor) || avMeta.avatarColor || '',
            avatarConfig: avCfg || avMeta.avatarConfig || null,
            equipped_border: (avCfg && avCfg.equipped_border) || null,
            equipped_badge: (avCfg && avCfg.equipped_badge) || null,
            summit: summits,
            cloud: true,
          };
        })
        .sort((a, b) => (b.seasonXp - a.seasonXp) || (b.xp_total - a.xp_total) || (b.streak - a.streak));

      cache.leaderboard = mapped;
      cache.ts = Date.now();
      saveCache();
      if (EK.store && typeof EK.store.emit === 'function') {
        EK.store.emit('leaderboard', cache.leaderboard);
      }
      return cache.leaderboard;
    },

    async fetchMountainClimbers(trailId, selfUserId = '', gradeOverride) {
      const result = { byPos: {}, totalPeers: 0, connected: false };
      if (!trailId) return result;
      const targetGrade = activeUserGrade(gradeOverride);
      try {
        const [mRows, pRows] = await Promise.all([
          db.select(T.mountain, { eq: { trail_id: trailId }, limit: 400 }),
          db.select(T.profiles, { eq: { grade: targetGrade }, limit: 400 }).catch(() => []),
        ]);
        const pMap = {};
        (Array.isArray(pRows) ? pRows : []).forEach((p) => {
          if (!p || !p.id || isLegacyDemoIdentity(p.id, p.email)) return;
          if (Number(p.grade) && Number(p.grade) !== targetGrade) return;
          pMap[p.id] = p;
        });

        result.connected = true;
        (Array.isArray(mRows) ? mRows : []).forEach((m) => {
          if (!m || !m.user_id || m.user_id === selfUserId || isLegacyDemoIdentity(m.user_id, '')) return;
          const prof = pMap[m.user_id];
          if (Object.keys(pMap).length > 0 && !prof) return;
          const pos = Math.max(0, Number(m.current_pos) || 0);
          const prefs = (prof && prof.prefs_json && typeof prof.prefs_json === 'object') ? prof.prefs_json : {};
          const avMeta = (prof && prof.avatar_meta && typeof prof.avatar_meta === 'object' ? prof.avatar_meta : null)
            || (prefs.avatar && typeof prefs.avatar === 'object' ? prefs.avatar : {});
          const entry = {
            id: m.user_id,
            name: (prof && (prof.full_name || prof.username)) || 'Pendaki',
            school: (prof && prof.school) || '',
            pos,
            avatarType: avMeta.avatarType || ((prof && prof.avatar_image) ? 'upload' : 'initial'),
            avatarImage: (prof && prof.avatar_image) || avMeta.avatarImage || '',
            avatarEmoji: avMeta.avatarEmoji || '🧗',
            avatarColor: avMeta.avatarColor || '',
            avatarInitials: avMeta.avatarInitials || (prof && prof.avatar_initials) || '',
            avatarConfig: avMeta.avatarConfig || null,
          };
          if (!result.byPos[pos]) result.byPos[pos] = [];
          result.byPos[pos].push(entry);
          result.totalPeers++;
        });
      } catch (e) {
        result.connected = false;
      }
      return result;
    },

    getLocalRegisteredEntries() {
      const accs = localAccounts();
      return Object.values(accs)
        .filter((a) => a && !isLegacyDemoIdentity(a.userId, a.email))
        .map((a) => {
          const p = a.profile || {};
          return {
            id: a.userId,
            email: a.email,
            name: p.fullName || p.name || 'Pendaki',
            school: p.school || '',
            kelas: +(p.grade || p.kelas) || 11,
            xp: 0,
            xp_total: 0,
            leagueTier: 'bronze',
            ach: 0,
            streak: 0,
            avatarInitials: p.initials || p.avatarInitials || '',
            avatarType: p.avatarType || (p.avatarImage ? 'upload' : 'initial'),
            avatarImage: p.avatarImage || '',
            avatar_image: p.avatarImage || '',
            avatarEmoji: p.avatarEmoji || '🧗',
            avatarColor: p.avatarColor || '',
            avatarConfig: p.avatarConfig || null,
            summit: { mikro: null, makro: null, akuntansi: null },
            cloud: false,
          };
        });
    },

    mapRoom(r) {
      if (!r) return null;
      const icons = { 10: 'chart-line', 11: 'landmark', 12: 'notebook-pen' };
      const g = +(r.grade_level || r.grade) || 11;
      const host = r.host_name || r.host || 'Host';
      const members = normalizeMembers(r.members_json || r.members, r.is_active === false ? '' : host);
      const memberCount = r.is_active === false ? 0 : Math.max(members.length, Number(r.member_count) || 1);
      const teamTarget = Math.max(100, Number(r.team_target ?? r.teamTarget) || 500);
      const teamPoints = Math.min(teamTarget, Math.max(0, Number(r.team_points ?? r.teamPoints) || 0));
      return {
        dbId: r.id || null,
        id: `cloud-${r.room_code}`,
        code: String(r.room_code || '').toUpperCase(),
        name: r.room_name || r.name || 'Study Room',
        topic: r.topic || 'Diskusi Ekonomi SMA',
        kelas: g,
        grade_level: g,
        mode: r.mode || 'Quiz Battle',
        host,
        hostId: r.host_id || '',
        members,
        memberCount,
        cap: +(r.max_members || r.cap || 10),
        teamPoints,
        teamTarget,
        chat: normalizeChat(r.chat_json || r.chat),
        live: r.is_active !== false && r.is_live !== false,
        icon: icons[g] || 'users',
        cloud: true,
        cloudSynced: true,
      };
    },

    async fetchRooms(gradeOverride) {
      const targetGrade = activeUserGrade(gradeOverride);
      let rows = null;
      try {
        rows = await db.select(T.rooms, { eq: { is_active: true, grade_level: targetGrade }, order: 'created_at', ascending: false, limit: 40 });
      } catch (err) {
        if (isMissingColError(err)) {
          try {
            rows = await db.select(T.rooms, { eq: { is_active: true, grade: targetGrade }, order: 'created_at', ascending: false, limit: 40 });
          } catch (e2) {
            rows = await safe('select study_rooms', () =>
              db.select(T.rooms, { eq: { grade: targetGrade }, order: 'created_at', ascending: false, limit: 40 })
            );
          }
        } else {
          rows = await safe('select study_rooms', () =>
            db.select(T.rooms, { eq: { grade: targetGrade }, order: 'created_at', ascending: false, limit: 40 })
          );
        }
      }

      const localRooms = readLocalRooms().filter((r) => Number(r.grade_level || r.kelas) === targetGrade);
      if (!rows) {
        return localRooms;
      }

      const cloudRooms = rows
        .map((r) => community.mapRoom(r))
        .filter((r) => r && r.code && !LEGACY_ROOM_CODES.has(r.code) && r.live !== false && r.memberCount > 0 && Number(r.grade_level || r.kelas) === targetGrade);

      const cloudCodes = new Set(cloudRooms.map((r) => r.code));
      const unsyncedLocal = localRooms.filter((r) => r.cloudSynced === false && !cloudCodes.has(r.code));
      const merged = [...unsyncedLocal, ...cloudRooms];

      const mergedFinal = merged.map((cr) => {
        const lr = localRooms.find((l) => l.code === cr.code);
        if (lr && cr.cloudSynced && (!cr.chat || cr.chat.length === 0) && lr.chat && lr.chat.length > 0 && lr.cloudCompatFallback) {
          cr.chat = lr.chat;
        }
        if (lr && cr.teamPoints === 0 && lr.teamPoints > 0 && cr.cloudSynced && lr.cloudCompatFallback) {
          cr.teamPoints = lr.teamPoints;
        }
        return cr;
      });

      writeLocalRooms(mergedFinal);
      cache.rooms = mergedFinal;
      saveCache();
      return mergedFinal;
    },

    async fetchRoomMessages(code) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm) return null;
      try {
        const rows = await db.select(T.roomMessages, { eq: { room_code: norm }, order: 'created_at', ascending: true, limit: 150 });
        if (Array.isArray(rows)) {
          return normalizeChat(rows);
        }
      } catch (e) {
        /* Fallback ke study_rooms.chat_json jika tabel room_messages belum dibuat */
      }
      return null;
    },

    async fetchRoomByCode(code) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm || LEGACY_ROOM_CODES.has(norm)) return null;
      const rows = await safe('select room by code', () =>
        db.select(T.rooms, { eq: { room_code: norm }, limit: 1 })
      );
      if (rows && rows.length) {
        const mapped = community.mapRoom(rows[0]);
        if (mapped) {
          if (mapped.live === false) {
            removeLocalRoom(norm);
            return { closed: true, code: norm };
          }
          const tableMsgs = await community.fetchRoomMessages(norm);
          if (Array.isArray(tableMsgs) && tableMsgs.length >= (mapped.chat || []).length) {
            mapped.chat = tableMsgs;
          } else {
            const localMatch = readLocalRooms().find((r) => r.code === norm);
            if (localMatch && localMatch.cloudCompatFallback) {
              if (localMatch.chat && localMatch.chat.length > mapped.chat.length) mapped.chat = localMatch.chat;
              if (localMatch.members && localMatch.members.length > mapped.members.length) mapped.members = localMatch.members;
              if (localMatch.teamPoints > mapped.teamPoints) mapped.teamPoints = localMatch.teamPoints;
            }
          }
          upsertLocalRoom(mapped);
          return mapped;
        }
      }
      return readLocalRooms().find((r) => r.code === norm) || null;
    },

    async createRoom(room) {
      const code = String(room.code || '').trim().toUpperCase();
      const host = room.host || 'Pendaki';
      const lockedGrade = activeUserGrade(room.grade_level || room.kelas);
      const localObj = {
        dbId: null,
        id: room.id || `cloud-${code}`,
        code,
        name: room.name,
        topic: room.topic,
        kelas: lockedGrade,
        grade_level: lockedGrade,
        mode: room.mode || 'Quiz Battle',
        host,
        hostId: room.hostId || '',
        members: [host],
        memberCount: 1,
        cap: +(room.cap) || 10,
        teamPoints: 0,
        teamTarget: 500,
        chat: [],
        live: true,
        icon: room.icon || 'sparkles',
        cloud: true,
        cloudSynced: false,
      };
      upsertLocalRoom(localObj);

      if (!canWriteCloud()) return localObj;

      const fullRow = {
        room_code: code,
        room_name: localObj.name,
        topic: localObj.topic,
        grade: lockedGrade,
        grade_level: lockedGrade,
        mode: localObj.mode,
        host_id: localObj.hostId || null,
        host_name: host,
        member_count: 1,
        max_members: localObj.cap,
        team_points: 0,
        team_target: 500,
        members_json: [host],
        chat_json: [],
        is_active: true,
        updated_at: new Date().toISOString(),
      };
      const baseRow = {
        room_code: code,
        room_name: localObj.name,
        topic: localObj.topic,
        grade: lockedGrade,
        mode: localObj.mode,
        host_id: localObj.hostId || null,
        host_name: host,
        member_count: 1,
        max_members: localObj.cap,
        team_points: 0,
        team_target: 500,
        members_json: [host],
        chat_json: [],
        is_active: true,
        updated_at: new Date().toISOString(),
      };

      try {
        const res = await db.insert(T.rooms, fullRow);
        if (res) {
          localObj.dbId = (Array.isArray(res) && res[0] && res[0].id) || null;
          localObj.cloudSynced = true;
          upsertLocalRoom(localObj);
          realtime.broadcast('ekopuncak-lobby-rooms', 'lobby_refresh', { action: 'create', code });
          return localObj;
        }
      } catch (err) {
        if (isMissingColError(err)) {
          const fallbackRes = await safe('insert study_rooms (compat)', () => db.insert(T.rooms, baseRow));
          if (fallbackRes) {
            localObj.dbId = (Array.isArray(fallbackRes) && fallbackRes[0] && fallbackRes[0].id) || null;
            localObj.cloudSynced = true;
            localObj.cloudCompatFallback = true;
            upsertLocalRoom(localObj);
            realtime.broadcast('ekopuncak-lobby-rooms', 'lobby_refresh', { action: 'create', code });
            return localObj;
          }
        } else {
          await safe('insert study_rooms', () => Promise.reject(err));
        }
      }
      return localObj;
    },

    async joinRoom(code, userName, expectedGrade) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm || LEGACY_ROOM_CODES.has(norm)) return null;

      let roomObj = await community.fetchRoomByCode(norm);
      if (!roomObj || roomObj.closed) return null;

      const myGrade = activeUserGrade(expectedGrade);
      const roomGrade = Number(roomObj.grade_level || roomObj.kelas) || 11;
      if (roomGrade !== myGrade) {
        return {
          gradeMismatch: true,
          roomGrade,
          error: `Kode room ini khusus untuk server Kelas ${roomGrade}.`,
        };
      }

      const cleanUser = String(userName || '').trim();
      const nextMembers = normalizeMembers(roomObj.members, roomObj.host);
      if (cleanUser && !nextMembers.some((m) => m.toLowerCase() === cleanUser.toLowerCase())) {
        if (nextMembers.length >= (roomObj.cap || 10)) {
          return { full: true, room: roomObj };
        }
        nextMembers.push(cleanUser);
      }
      roomObj.members = nextMembers;
      roomObj.memberCount = nextMembers.length;

      if (canWriteCloud()) {
        try {
          await db.update(T.rooms, {
            members_json: roomObj.members,
            member_count: roomObj.memberCount,
            updated_at: new Date().toISOString(),
          }, { room_code: norm });
        } catch (err) {
          if (isMissingColError(err)) {
            roomObj.cloudCompatFallback = true;
            await safe('update member_count (compat)', () =>
              db.update(T.rooms, { member_count: roomObj.memberCount }, { room_code: norm })
            );
          }
        }
        realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_update', room: roomObj });
        realtime.broadcast('ekopuncak-lobby-rooms', 'lobby_refresh', { action: 'join', code: norm });
      }

      return upsertLocalRoom(roomObj);
    },

    async leaveRoom(code, userName) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm) return null;
      const roomObj = await community.fetchRoomByCode(norm);
      if (!roomObj || roomObj.closed) {
        removeLocalRoom(norm);
        return { closed: true, code: norm };
      }

      const cleanUser = String(userName || '').trim();
      const filtered = (roomObj.members || []).filter((m) => m.toLowerCase() !== cleanUser.toLowerCase());
      roomObj.members = filtered;
      roomObj.memberCount = Math.max(0, filtered.length);
      const isNowEmpty = roomObj.memberCount === 0;
      if (isNowEmpty) roomObj.live = false;

      if (canWriteCloud()) {
        try {
          await db.update(T.rooms, {
            members_json: roomObj.members,
            member_count: roomObj.memberCount,
            is_active: !isNowEmpty,
            updated_at: new Date().toISOString(),
          }, { room_code: norm });
        } catch (err) {
          if (isMissingColError(err)) {
            roomObj.cloudCompatFallback = true;
            await safe('update leave member_count (compat)', () =>
              db.update(T.rooms, { member_count: roomObj.memberCount, is_active: !isNowEmpty }, { room_code: norm })
            );
          }
        }
        if (isNowEmpty) {
          realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_closed', code: norm });
        } else {
          realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_update', room: roomObj });
        }
        realtime.broadcast('ekopuncak-lobby-rooms', 'lobby_refresh', { action: 'leave', code: norm });
      }

      if (isNowEmpty) removeLocalRoom(norm);
      else upsertLocalRoom(roomObj);
      return roomObj;
    },

    async closeRoom(code) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm) return { ok: true };
      removeLocalRoom(norm);
      cache.rooms = (cache.rooms || []).filter((r) => r.code !== norm);
      saveCache();

      if (canWriteCloud()) {
        try {
          await db.update(T.rooms, {
            is_active: false,
            member_count: 0,
            members_json: [],
            updated_at: new Date().toISOString(),
          }, { room_code: norm });
        } catch (err) {
          await safe('close study_rooms (compat)', () =>
            db.update(T.rooms, { is_active: false, member_count: 0 }, { room_code: norm })
          );
        }
        realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_closed', code: norm });
        realtime.broadcast('ekopuncak-lobby-rooms', 'lobby_refresh', { action: 'close', code: norm });
      }
      return { ok: true, closed: true, code: norm };
    },

    async sendRoomMessage(code, msgObj) {
      const norm = String(code || '').trim().toUpperCase();
      if (!norm || !msgObj || !msgObj.text) return null;

      const fresh = await community.fetchRoomByCode(norm);
      const local = (fresh && !fresh.closed) ? fresh : readLocalRooms().find((r) => r.code === norm);
      if (!local) return null;

      const entry = {
        id: msgObj.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        who: msgObj.who || 'Pendaki',
        userId: msgObj.userId || '',
        avatar: msgObj.avatar || null,
        text: String(msgObj.text).trim(),
        sys: !!msgObj.sys,
        ts: Number(msgObj.ts) || Date.now(),
      };
      const existing = normalizeChat(local.chat);
      if (!existing.some((c) => c.id === entry.id)) {
        existing.push(entry);
      }
      local.chat = existing.slice(-150);

      if (canWriteCloud()) {
        // Write to room_messages first (drives Supabase Realtime postgres_changes)
        try {
          await db.insert(T.roomMessages, {
            room_id: local.dbId || null,
            room_code: norm,
            user_id: entry.userId || null,
            sender_name: entry.who,
            sender_avatar: entry.avatar || {},
            message: entry.text,
            is_system: !!entry.sys,
          });
        } catch (err) {
          /* Abaikan jika tabel room_messages belum dijalankan di SQL Editor; fallback chat_json di bawah */
        }

        // Mirror message to study_rooms.chat_json for fallback compatibility
        try {
          await db.update(T.rooms, {
            chat_json: local.chat,
            updated_at: new Date().toISOString(),
          }, { room_code: norm });
        } catch (err) {
          if (isMissingColError(err)) local.cloudCompatFallback = true;
        }

        realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_message', message: entry });
      }

      return upsertLocalRoom(local);
    },

    async addRoomTeamPoints(code, deltaPoints, sysMessage) {
      const norm = String(code || '').trim().toUpperCase();
      const delta = Math.max(0, Number(deltaPoints) || 0);
      if (!norm) return null;

      const fresh = await community.fetchRoomByCode(norm);
      const local = (fresh && !fresh.closed) ? fresh : readLocalRooms().find((r) => r.code === norm);
      if (!local) return null;

      const target = Math.max(100, Number(local.teamTarget) || 500);
      local.teamPoints = Math.min(target, (Number(local.teamPoints) || 0) + delta);
      if (sysMessage) {
        const sysEntry = { id: `sys-${Date.now()}`, who: 'Sistem', sys: true, text: sysMessage, ts: Date.now() };
        local.chat = normalizeChat([...(local.chat || []), sysEntry]);
        if (canWriteCloud()) {
          try {
            await db.insert(T.roomMessages, {
              room_id: local.dbId || null,
              room_code: norm,
              user_id: null,
              sender_name: 'Sistem',
              sender_avatar: {},
              message: sysMessage,
              is_system: true,
            });
          } catch (e) {}
        }
      }

      if (canWriteCloud()) {
        try {
          await db.update(T.rooms, {
            team_points: local.teamPoints,
            chat_json: local.chat,
            updated_at: new Date().toISOString(),
          }, { room_code: norm });
        } catch (err) {
          if (isMissingColError(err)) local.cloudCompatFallback = true;
        }
        realtime.broadcast(`ekopuncak-room-${norm}`, 'room_event', { type: 'room_update', room: local });
      }

      return upsertLocalRoom(local);
    },
  };

  // Helper Auth UUID & EkoTutor AI Chat Cloud
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  async function resolveAuthUserId() {
    initClient();
    if (client && client.auth) {
      try {
        if (typeof client.auth.getUser === 'function') {
          const res = await withTimeout(client.auth.getUser(), 5000);
          const u = res && res.data && res.data.user;
          if (u && u.id) return String(u.id);
        }
      } catch (err) {
        console.warn('[EkoPuncak DB] supabase.auth.getUser() gagal:', err && (err.message || err));
      }
      try {
        if (typeof client.auth.getSession === 'function') {
          const res2 = await withTimeout(client.auth.getSession(), 4000);
          const u2 = res2 && res2.data && res2.data.session && res2.data.session.user;
          if (u2 && u2.id) return String(u2.id);
        }
      } catch (err2) {
        console.warn('[EkoPuncak DB] supabase.auth.getSession() gagal:', err2 && (err2.message || err2));
      }
    }
    const sess = getSession();
    const sessUid = (sess && sess.user && sess.user.id) || (sess && sess.userId) || '';
    if (UUID_RE.test(String(sessUid))) return String(sessUid);
    const storeUid = (EK.store && typeof EK.store.get === 'function' && EK.store.get()?.user?.id) || '';
    if (UUID_RE.test(String(storeUid))) return String(storeUid);
    return String(sessUid || storeUid || '');
  }

  const aiChatCloud = {
    async pullAll(explicitUid = null) {
      const uid = explicitUid || (await resolveAuthUserId());
      if (!uid) {
        console.warn('[EkoPuncak Chat Sync] pullAll dibatalkan: auth user_id kosong.');
        return [];
      }
      try {
        const rows = await db.select(T.aiChatSessions || 'ai_chat_sessions', {
          eq: { user_id: uid },
          order: 'updated_at',
          ascending: false,
          limit: 50,
        });
        return Array.isArray(rows) ? rows : [];
      } catch (err) {
        console.warn('[EkoPuncak Chat Sync] Gagal select public.ai_chat_sessions:', err && (err.message || err));
        return [];
      }
    },
    async upsertRows(sessionsList, gradeFallback = 11) {
      const uid = await resolveAuthUserId();
      if (!uid) {
        console.warn('[EkoPuncak Chat Sync] upsertRows dibatalkan: auth user_id tidak ditemukan.');
        return { ok: false, error: 'NO_AUTH_UID' };
      }
      const list = Array.isArray(sessionsList) ? sessionsList : [sessionsList];
      const rows = list
        .filter((s) => s && s.id)
        .map((s) => ({
          id: String(s.id),
          user_id: uid,
          grade: [10, 11, 12].includes(Number(s.grade)) ? Number(s.grade) : (Number(gradeFallback) || 11),
          title: String(s.title || 'Percakapan Baru').slice(0, 120),
          messages: Array.isArray(s.messages) ? s.messages.slice(-80) : [],
          is_pinned: Boolean(s.is_pinned ?? s.pinned),
          updated_at: new Date(Number(s.updatedAt) || Date.parse(s.updated_at) || Date.now()).toISOString(),
        }));
      if (!rows.length) return { ok: true, count: 0 };
      try {
        await db.upsert(T.aiChatSessions || 'ai_chat_sessions', rows, 'id');
        return { ok: true, count: rows.length, userId: uid };
      } catch (err) {
        console.warn('[EkoPuncak Chat Sync] Gagal upsert public.ai_chat_sessions:', err && (err.message || err));
        return { ok: false, error: err && (err.message || String(err)) };
      }
    },
    async deleteById(sessionId) {
      if (!sessionId) return { ok: false };
      const uid = await resolveAuthUserId();
      try {
        await db.delete(T.aiChatSessions || 'ai_chat_sessions', uid ? { id: String(sessionId), user_id: uid } : { id: String(sessionId) });
        return { ok: true };
      } catch (err) {
        console.warn('[EkoPuncak Chat Sync] Gagal delete public.ai_chat_sessions:', err && (err.message || err));
        return { ok: false, error: err && (err.message || String(err)) };
      }
    },
  };

  // Ekspor API
  EK.db = {
    status,
    get lastError() { return status.reason || status.lastError; },
    get lastSyncAt() { return status.lastSync; },
    get client() { return client; },
    getClient() { return client || initClient(); },
    init: initClient,
    ping,
    onStatus(fn) { statusListeners.add(fn); return () => statusListeners.delete(fn); },
    onStatusChange(fn) { statusListeners.add(fn); return () => statusListeners.delete(fn); },
    classify,
    getSession, setSession, saveSession: setSession, clearSession,
    resolveAuthUserId,
    aiChatCloud,
    auth,
    sync,
    curriculum,
    community,
    questionBank,
    challenges: challengesCloud,
    feedback: feedbackCloud,
    realtime,
    canWriteCloud,
    uploadAvatarPhoto,
    updateLocalProfile,
    isLegacyDemoIdentity,
    TRAIL_BY_GRADE, GRADE_BY_TRAIL,
    raw: db,
  };

  EK.session = getSession();
  initClient();
  /* Health-check awal (tidak memblokir render UI) */
  EK.db.ready = ping();
})();
