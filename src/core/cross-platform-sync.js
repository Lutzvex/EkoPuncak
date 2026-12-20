// Cross-platform realtime sync engine (Web <-> Mobile)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CHAT_LS_KEY = 'ekopuncak_chat_sessions';
  const CHAT_LS_OWNER_KEY = 'ekopuncak_chat_sessions_owner';
  const listeners = new Set();

  let worldChannel = null;
  let roomsChannel = null;
  let startedForUserId = null;
  let refreshTimer = null;
  let suppressBroadcastUntil = 0;

  function resolveLocalChatUid(explicitUid) {
    if (explicitUid) return String(explicitUid).trim();
    const S = EK.store && EK.store.get ? EK.store.get() : null;
    return String((S && S.user && S.user.id) || '').trim();
  }

  function getScopedChatStorageKey(explicitUid) {
    const uid = resolveLocalChatUid(explicitUid);
    return uid ? `${CHAT_LS_KEY}_${uid}` : CHAT_LS_KEY;
  }

  const emit = (type, detail = {}) => {
    listeners.forEach((fn) => {
      try { fn({ type, ...detail }); } catch (e) { console.error('[crossSync]', e); }
    });
  };

  function readLocalChats(explicitUid) {
    try {
      const uid = resolveLocalChatUid(explicitUid);
      const scopedKey = getScopedChatStorageKey(uid);
      const scopedRaw = localStorage.getItem(scopedKey);
      if (scopedRaw !== null) {
        const list = JSON.parse(scopedRaw || '[]');
        return Array.isArray(list) ? list : [];
      }
      if (!uid) {
        const legacy = JSON.parse(localStorage.getItem(CHAT_LS_KEY) || '[]');
        return Array.isArray(legacy) ? legacy : [];
      }
      const owner = localStorage.getItem(CHAT_LS_OWNER_KEY);
      if (owner === uid) {
        const legacy = JSON.parse(localStorage.getItem(CHAT_LS_KEY) || '[]');
        if (Array.isArray(legacy)) {
          localStorage.setItem(scopedKey, JSON.stringify(legacy));
          return legacy;
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalChats(list, explicitUid) {
    try {
      const uid = resolveLocalChatUid(explicitUid);
      const scopedKey = getScopedChatStorageKey(uid);
      const cleanList = Array.isArray(list) ? list : [];
      localStorage.setItem(scopedKey, JSON.stringify(cleanList));
      if (uid) localStorage.setItem(CHAT_LS_OWNER_KEY, uid);
    } catch (e) {}
  }

  const toTsMs = (val) => {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (!val) return 0;
    const asNum = Number(val);
    if (Number.isFinite(asNum)) return asNum;
    const parsed = Date.parse(String(val));
    return Number.isFinite(parsed) ? parsed : 0;
  };

  function mergeChatSessionLists(localList, remoteList) {
    const map = new Map();
    const put = (item) => {
      if (!item || !item.id) return;
      const prev = map.get(item.id);
      const itemTs = toTsMs(item.updatedAt ?? item.updated_at);
      const prevTs = prev ? toTsMs(prev.updatedAt) : -1;
      const msgs = Array.isArray(item.messages)
        ? item.messages
        : Array.isArray(item.messages_json)
          ? item.messages_json
          : [];
      const prevMsgs = prev && Array.isArray(prev.messages) ? prev.messages : [];
      if (!prev || itemTs > prevTs || (itemTs === prevTs && msgs.length >= prevMsgs.length)) {
        map.set(item.id, {
          id: String(item.id),
          grade: Number(item.grade) || (prev && prev.grade) || 11,
          title: String(item.title || 'Percakapan Baru'),
          pinned: Boolean(item.is_pinned ?? item.pinned),
          updatedAt: itemTs || Date.now(),
          messages: msgs,
        });
      }
    };
    (Array.isArray(localList) ? localList : []).forEach(put);
    (Array.isArray(remoteList) ? remoteList : []).forEach(put);
    const merged = [...map.values()].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return merged.slice(0, 30);
  }

  async function resolveCloudUserId() {
    const db = EK.db;
    if (db && typeof db.resolveAuthUserId === 'function') {
      const uid = await db.resolveAuthUserId();
      if (uid) return uid;
    }
    const client = db && db.client;
    if (client && client.auth && typeof client.auth.getUser === 'function') {
      try {
        const { data } = await client.auth.getUser();
        if (data && data.user && data.user.id) return String(data.user.id);
      } catch (e) {
        console.warn('[EkoPuncak Chat Sync] supabase.auth.getUser() gagal:', e && (e.message || e));
      }
    }
    const S = EK.store && EK.store.get ? EK.store.get() : null;
    return String((S && S.user && S.user.id) || '');
  }

  async function pullChatSessionsFromCloud() {
    const db = EK.db;
    const store = EK.store;
    const S = store && store.get ? store.get() : null;
    const uid = await resolveCloudUserId();
    if (!db || !uid) return readLocalChats(uid);

    let remoteRows = [];
    // Primary: read from public.ai_chat_sessions by auth.getUser() UUID
    try {
      const rows = await db.raw.select('ai_chat_sessions', {
        eq: { user_id: uid },
        order: 'updated_at',
        ascending: false,
        limit: 50,
      });
      if (Array.isArray(rows) && rows.length) remoteRows = remoteRows.concat(rows);
    } catch (err) {
      console.warn('[EkoPuncak Chat Sync] Gagal menarik public.ai_chat_sessions:', err && (err.message || err));
    }

    // Backward compat: also check legacy chat_sessions table if present
    try {
      const legacyRows = await db.raw.select('chat_sessions', {
        eq: { user_id: uid },
        order: 'updated_at',
        ascending: false,
        limit: 30,
      });
      if (Array.isArray(legacyRows) && legacyRows.length) remoteRows = remoteRows.concat(legacyRows);
    } catch (err) {
      /* Tabel legacy opsional */
    }

    // Extra fallback: prefs_json.chatSessions on profiles
    if (!remoteRows.length) {
      try {
        const pulled = await db.sync.pullUser(uid, S?.user?.email);
        const prefs = pulled && pulled.profile && pulled.profile.prefs_json;
        if (prefs && Array.isArray(prefs.chatSessions)) {
          remoteRows = prefs.chatSessions;
        }
      } catch (err) {
        console.warn('[EkoPuncak Chat Sync] Fallback prefs_json.chatSessions gagal:', err && (err.message || err));
      }
    }

    if (!remoteRows.length) return readLocalChats(uid);
    let merged = mergeChatSessionLists(readLocalChats(uid), remoteRows);
    if (EK.tutorHelpers && typeof EK.tutorHelpers.migrateLegacyTutorSessions === 'function') {
      const isT = Boolean(S && S.user && S.user.role === 'teacher');
      const rawName = String((S && S.user && S.user.name) || '').trim();
      const firstName = rawName ? rawName.split(/\s+/)[0] : (isT ? 'Pendidik' : 'Pendaki');
      const activeGrade = Number((S && S.user && S.user.kelas) || (S && S.grade)) || 11;
      merged = EK.tutorHelpers.migrateLegacyTutorSessions(merged, {
        firstName,
        grade: activeGrade,
        isTeacher: isT,
      }).sessions;
    }
    writeLocalChats(merged, uid);
    return merged;
  }

  async function upsertSingleChatSession(sessionObj) {
    if (!sessionObj || !sessionObj.id) return { ok: false };
    const db = EK.db;
    const store = EK.store;
    const S = store && store.get ? store.get() : null;
    const activeGrade = Number(S?.user?.kelas || S?.grade) || 11;
    const uid = await resolveCloudUserId();
    if (!db || !uid) {
      console.warn('[EkoPuncak Chat Sync] Upsert 1 sesi dibatalkan: auth user_id tidak tersedia.');
      return { ok: false };
    }
    const row = {
      id: String(sessionObj.id),
      user_id: uid,
      grade: [10, 11, 12].includes(Number(sessionObj.grade)) ? Number(sessionObj.grade) : activeGrade,
      title: String(sessionObj.title || 'Percakapan Baru').slice(0, 120),
      messages: Array.isArray(sessionObj.messages) ? sessionObj.messages.slice(-80) : [],
      is_pinned: Boolean(sessionObj.pinned ?? sessionObj.is_pinned),
      updated_at: new Date(Number(sessionObj.updatedAt) || Date.now()).toISOString(),
    };
    try {
      await db.raw.upsert('ai_chat_sessions', [row], 'id');
      broadcastPulse('chat_sessions', { userId: uid, sessionId: row.id });
      return { ok: true, id: row.id };
    } catch (err) {
      console.warn('[EkoPuncak Chat Sync] Gagal upsert sesi ke public.ai_chat_sessions:', err && (err.message || err));
      return { ok: false, error: err && (err.message || String(err)) };
    }
  }

  async function syncChatSessionsToCloud(sessionsList) {
    const list = Array.isArray(sessionsList) ? sessionsList.slice(0, 30) : readLocalChats().slice(0, 30);
    writeLocalChats(list);
    const db = EK.db;
    const store = EK.store;
    const S = store && store.get ? store.get() : null;
    const uid = await resolveCloudUserId();
    const activeGrade = Number(S?.user?.kelas || S?.grade) || 11;
    if (!db || !uid) {
      console.warn('[EkoPuncak Chat Sync] syncChatSessionsToCloud dibatalkan: auth user_id kosong.');
      return { ok: false };
    }

    let syncedPrimary = false;
    // Primary write to public.ai_chat_sessions
    try {
      const aiRows = list
        .filter((s) => s && s.id)
        .map((s) => ({
          id: String(s.id),
          user_id: uid,
          grade: [10, 11, 12].includes(Number(s.grade)) ? Number(s.grade) : activeGrade,
          title: String(s.title || 'Percakapan Baru').slice(0, 120),
          messages: Array.isArray(s.messages) ? s.messages.slice(-80) : [],
          is_pinned: Boolean(s.pinned ?? s.is_pinned),
          updated_at: new Date(Number(s.updatedAt) || Date.now()).toISOString(),
        }));
      if (aiRows.length) {
        await db.raw.upsert('ai_chat_sessions', aiRows, 'id');
        syncedPrimary = true;
      }
    } catch (err) {
      console.warn('[EkoPuncak Chat Sync] Gagal upsert public.ai_chat_sessions:', err && (err.message || err));
      syncedPrimary = false;
    }

    // Mirror to legacy chat_sessions table for backward compatibility
    let syncedLegacy = false;
    try {
      const legacyRows = list
        .filter((s) => s && s.id)
        .map((s) => ({
          id: String(s.id),
          user_id: uid,
          title: String(s.title || 'Percakapan Baru').slice(0, 120),
          pinned: Boolean(s.pinned ?? s.is_pinned),
          messages: Array.isArray(s.messages) ? s.messages.slice(-60) : [],
          updated_at: new Date(Number(s.updatedAt) || Date.now()).toISOString(),
        }));
      if (legacyRows.length) {
        await db.raw.upsert('chat_sessions', legacyRows, 'id');
        syncedLegacy = true;
      }
    } catch (err) {
      syncedLegacy = false;
    }

    broadcastPulse('chat_sessions', { userId: uid });
    return { ok: syncedPrimary || syncedLegacy };
  }

  // Merge and migrate local EkoTutor chat history into Supabase ai_chat_sessions
  async function syncLocalChatsToCloud() {
    const localBefore = readLocalChats();
    const merged = await pullChatSessionsFromCloud();
    const toPush = merged.length ? merged : localBefore;
    if (toPush.length > 0) {
      const res = await syncChatSessionsToCloud(toPush);
      if (!res || !res.ok) {
        console.warn('[EkoPuncak Chat Sync] Migrasi syncLocalChatsToCloud belum berhasil sepenuhnya.');
      }
    }
    return toPush;
  }

  const migrateLocalChatsToCloud = syncLocalChatsToCloud;

  async function deleteChatSessionFromCloud(sessionId) {
    if (!sessionId || !EK.db) return;
    const uid = await resolveCloudUserId();
    try {
      await EK.db.raw.delete('ai_chat_sessions', uid ? { id: String(sessionId), user_id: uid } : { id: String(sessionId) });
    } catch (err) {
      console.warn('[EkoPuncak Chat Sync] Gagal hapus dari ai_chat_sessions:', err && (err.message || err));
    }
    try {
      await EK.db.raw.delete('chat_sessions', uid ? { id: String(sessionId), user_id: uid } : { id: String(sessionId) });
    } catch (e) {}
    broadcastPulse('chat_sessions', { deletedId: sessionId, userId: uid });
  }

  function broadcastPulse(kind, data = {}) {
    if (Date.now() < suppressBroadcastUntil) return;
    const db = EK.db;
    if (!db) return;
    const S = EK.store && EK.store.get ? EK.store.get() : null;
    const uid = String(data.userId || (S && S.user && S.user.id) || '').trim();
    if (!uid) return;
    const digest =
      data.digest ||
      (kind !== 'chat_sessions' && EK.store && typeof EK.store.computeProgressDigest === 'function'
        ? EK.store.computeProgressDigest()
        : '');
    const payload = {
      source: 'web',
      kind,
      userId: uid,
      digest,
      ts: Date.now(),
      ...data,
    };
    const channelName = `ekopuncak-user-sync-${uid}`;
    try {
      if (worldChannel && startedForUserId === uid && worldChannel.state === 'joined') {
        worldChannel.send({ type: 'broadcast', event: 'sync_pulse', payload }).catch(() => {});
        return;
      }
      if (db.realtime && typeof db.realtime.broadcast === 'function') {
        db.realtime.broadcast(channelName, 'sync_pulse', payload);
      }
    } catch (e) {}
  }

  function refreshActiveUiAfterRemoteSync() {
    if (EK.store && typeof EK.store.notifyProgressChanged === 'function') {
      EK.store.notifyProgressChanged('realtime_sync');
    } else if (EK.router && typeof EK.router.renderChrome === 'function') {
      EK.router.renderChrome();
    }
    if (EK.router && typeof EK.router.route === 'function') {
      const h = location.hash || '#dashboard';
      if (h === '#question-bank') {
        emit('question_attempts_updated');
      }
    }
  }

  function schedulePullMyState(uid, reason, inlineUserSyncRow = null) {
    const cleanUid = String(uid || '').trim();
    if (!cleanUid) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(async () => {
      try {
        const S = EK.store && EK.store.get ? EK.store.get() : null;
        const activeUid = String((S && S.user && S.user.id) || '').trim();
        if (!activeUid || activeUid !== cleanUid) return;
        suppressBroadcastUntil = Date.now() + 2000;

        let pulled = null;
        if (inlineUserSyncRow && typeof inlineUserSyncRow === 'object' && String(inlineUserSyncRow.user_id || '') === cleanUid) {
          pulled = { userSyncState: inlineUserSyncRow, userSyncStates: [inlineUserSyncRow] };
        } else {
          pulled = await EK.db.sync.pullUser(cleanUid, (S && S.user && S.user.email) || '');
        }

        if (pulled && (pulled.profile || pulled.userSyncState) && EK.store && typeof EK.store.hydrateFromCloud === 'function') {
          const beforeGrade = typeof EK.store.userGrade === 'function' ? EK.store.userGrade() : null;
          const res = EK.store.hydrateFromCloud(pulled);
          const afterGrade = typeof EK.store.userGrade === 'function' ? EK.store.userGrade() : null;
          const prefs = pulled.profile && pulled.profile.prefs_json;
          if (prefs && Array.isArray(prefs.chatSessions)) {
            const merged = mergeChatSessionLists(readLocalChats(cleanUid), prefs.chatSessions);
            writeLocalChats(merged, cleanUid);
          }
          if (!res || res.changed !== false || (beforeGrade !== null && afterGrade !== null && afterGrade !== beforeGrade)) {
            refreshActiveUiAfterRemoteSync();
            if (beforeGrade !== null && afterGrade !== null && afterGrade !== beforeGrade && EK.router && typeof EK.router.route === 'function') {
              EK.router.route({ animate: false });
            }
            emit(reason || 'profile_updated', { userId: cleanUid });
          }
        }
      } catch (e) {}
    }, inlineUserSyncRow ? 100 : 260);
  }

  function start() {
    const db = EK.db;
    const store = EK.store;
    if (!db || !store) return () => {};
    if (typeof db.init === 'function') db.init();
    const client = db.client;
    const S = store.get ? store.get() : null;
    const uid = String((S && S.user && S.user.id) || '').trim();

    if (!uid) {
      stop();
      return () => {};
    }
    if (worldChannel && startedForUserId === uid) return () => stop();
    stop();
    if (!client || typeof client.channel !== 'function') return () => {};

    startedForUserId = uid;
    try {
      if (client.auth && typeof client.auth.getSession === 'function') {
        client.auth
          .getSession()
          .then(({ data }) => {
            if (data && data.session && data.session.access_token && client.realtime && typeof client.realtime.setAuth === 'function') {
              client.realtime.setAuth(data.session.access_token);
            }
          })
          .catch(() => {});
      }
    } catch (e) {}

    /* Per-User Live Sync Channel (nama & kontrak identik 100% dengan Mobile: ekopuncak-user-sync-${uid}) */
    const ch = client
      .channel(`ekopuncak-user-sync-${uid}`, { config: { broadcast: { self: false } } })
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_sync_state', filter: `user_id=eq.${uid}` },
        (payload) => {
          const row = payload && payload.new ? payload.new : null;
          if (!row && !(payload && payload.old && String(payload.old.user_id || '') === uid)) return;
          if (Date.now() < (EK._suppressRealtimePullUntil || 0)) return;
          schedulePullMyState(uid, 'user_sync_state_updated', row && String(row.user_id || '') === uid ? row : null);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${uid}` },
        (payload) => {
          const row = (payload && (payload.new || payload.old)) || {};
          if (String(row.id || '') !== uid) return;
          if (Date.now() >= (EK._suppressRealtimePullUntil || 0)) {
            schedulePullMyState(uid, 'profile_updated', null);
          }
          if (db.community && typeof db.community.fetchLeaderboard === 'function') {
            db.community.fetchLeaderboard().then(() => emit('leaderboard_updated', payload)).catch(() => {});
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ai_chat_sessions', filter: `user_id=eq.${uid}` },
        async (payload) => {
          await pullChatSessionsFromCloud();
          emit('chat_updated', payload);
        }
      )
      .on('broadcast', { event: 'sync_pulse' }, async (msg) => {
        const p = msg && msg.payload;
        if (!p || p.source === 'web') return;
        if (String(p.userId || '') !== uid) return;
        if (p.kind === 'chat_sessions') {
          await pullChatSessionsFromCloud();
          emit('chat_updated', p);
          return;
        }
        /* Anti-echo: abaikan jika digest dari Mobile sudah identik dengan state Web saat ini */
        if (p.digest && store && typeof store.computeProgressDigest === 'function') {
          if (p.digest === store.computeProgressDigest()) return;
        }
        schedulePullMyState(uid, 'pulse_sync', null);
      })
      .subscribe();

    /* Channel terpisah untuk Study Room agar perubahan ruang belajar tidak membebani aliran progres user */
    const roomCh = client
      .channel(`ekopuncak-web-rooms-${uid}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'study_rooms' }, (payload) => {
        emit('rooms_updated', payload);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'room_messages' }, (payload) => {
        emit('room_message', payload);
      })
      .subscribe();

    worldChannel = ch;
    roomsChannel = roomCh;
    return () => stop();
  }

  function stop() {
    clearTimeout(refreshTimer);
    if (worldChannel && EK.db && EK.db.client) {
      try { EK.db.client.removeChannel(worldChannel); } catch (e) {}
    }
    if (roomsChannel && EK.db && EK.db.client) {
      try { EK.db.client.removeChannel(roomsChannel); } catch (e) {}
    }
    worldChannel = null;
    roomsChannel = null;
    startedForUserId = null;
  }

  EK.crossSync = {
    start,
    stop,
    onSyncEvent(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    pullChatSessionsFromCloud,
    syncChatSessionsToCloud,
    syncLocalChatsToCloud,
    migrateLocalChatsToCloud,
    upsertSingleChatSession,
    deleteChatSessionFromCloud,
    broadcastPulse,
    mergeChatSessionLists,
  };
})();
