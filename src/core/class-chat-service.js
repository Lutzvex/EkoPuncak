// Real-Time Teacher–Student Class Chat Service (v1.5.0)
// Handles Diskusi Kelas (group), Chat Privat Guru (1-on-1), moderation lock,
// pagination (50 messages), and leak-free Supabase Realtime subscriptions.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CFG = EK.SUPABASE_CONFIG || {};
  const T = CFG.TABLES || {};

  const TABLE_MESSAGES = T.classMessages || 'class_messages';
  const TABLE_CLASSES = T.classes || 'classes';
  const TABLE_PROFILES = T.profiles || 'profiles';

  const PAGE_SIZE = 50;
  const MAX_CHARS = 1000;
  const SEND_COOLDOWN_MS = 2000;
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const activeCleanups = new Set();
  let channelSeq = 0;

  function isUuid(val) {
    return typeof val === 'string' && UUID_RE.test(val.trim());
  }

  function getClient() {
    if (EK.db && typeof EK.db.getClient === 'function') {
      return EK.db.getClient();
    }
    return (EK.db && EK.db.client) || null;
  }

  async function waitForClient(timeoutMs = 3500) {
    const existing = getClient();
    if (existing) return existing;
    const deadline = Date.now() + Math.max(400, Number(timeoutMs) || 3500);
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 60));
      const next = getClient();
      if (next) return next;
    }
    return getClient();
  }

  function classifyError(err) {
    const code = String((err && (err.code || err.error_code)) || '');
    const msg = String((err && (err.message || err.details || err.hint)) || err || '');

    if (
      code === 'PGRST205' ||
      code === '42P01' ||
      code === '42703' ||
      code === 'PGRST204' ||
      /schema cache|does not exist|relation .* not exist|column .* does not exist/i.test(msg)
    ) {
      return {
        code: 'MIGRATION_REQUIRED',
        message: 'Tabel chat kelas belum tersedia di Supabase. Jalankan migrasi SQL v1.5.0 terlebih dahulu.',
      };
    }
    if (code === '42501' || code === 'PGRST301' || /row-level security|permission denied|violates row-level/i.test(msg)) {
      return {
        code: 'RLS_DENIED',
        message: 'Akses ditolak. Pastikan kamu terdaftar di kelas ini atau diskusi tidak sedang dikunci.',
      };
    }
    if (code === '23514' || /check constraint/i.test(msg)) {
      return {
        code: 'VALIDATION',
        message: 'Pesan tidak boleh kosong dan maksimal 1.000 karakter.',
      };
    }
    if (/Failed to fetch|NetworkError|Load failed|network|TIMEOUT/i.test(msg) || err instanceof TypeError) {
      return {
        code: 'OFFLINE',
        message: 'Koneksi internet terputus. Periksa jaringanmu lalu coba lagi.',
      };
    }
    return {
      code: 'UNKNOWN',
      message: msg || 'Terjadi kendala saat memproses permintaan chat.',
    };
  }

  function withChatTimeout(promise, ms = 10000) {
    return Promise.race([
      Promise.resolve(promise),
      new Promise((_, reject) =>
        setTimeout(() => reject(Object.assign(new Error('Waktu muat percakapan habis. Coba lagi.'), { code: 'TIMEOUT' })), ms)
      ),
    ]);
  }

  function normalizeParticipant(raw, classTeacherId = '') {
    if (!raw || !raw.id) return null;
    const id = String(raw.id);
    const hasTeacherId = Boolean(classTeacherId);
    const isTeacher = hasTeacherId
      ? id === String(classTeacherId)
      : (raw.is_class_teacher === true || raw.role === 'teacher');
    return {
      id,
      full_name: String(raw.full_name || raw.name || (isTeacher ? 'Guru Ekonomi' : 'Siswa EkoPuncak')).trim(),
      role: isTeacher ? 'teacher' : 'student',
      is_class_teacher: Boolean(isTeacher),
      avatar_url: String(raw.avatar_url || ''),
      avatar_config: raw.avatar_config && typeof raw.avatar_config === 'object' ? raw.avatar_config : {},
      teacher_avatar_bg: String(raw.teacher_avatar_bg || 'blue'),
      verification_status: String(raw.verification_status || 'pending'),
      teacher_asn_type: raw.teacher_asn_type || null,
    };
  }

  /**
   * Mengambil daftar peserta kelas (guru + seluruh siswa terdaftar) secara aman non-PII
   * via RPC `get_class_chat_participants`, dengan fallback aman bila RPC belum dimigrasi.
   */
  async function fetchParticipants(classObj, fallbackRoster = []) {
    const classId = classObj && classObj.id ? String(classObj.id) : '';
    const teacherId = classObj && classObj.teacher_id ? String(classObj.teacher_id) : '';
    const map = new Map();

    // Seed dari objek kelas & user saat ini agar UI langsung responsif
    const curUser = (EK.store && typeof EK.store.get === 'function' && EK.store.get().user) || null;
    if (curUser && curUser.id) {
      const me = normalizeParticipant(
        {
          id: curUser.id,
          full_name: curUser.name || curUser.fullName,
          role: curUser.role === 'teacher' ? 'teacher' : 'student',
          avatar_url: curUser.avatarUrl || curUser.avatarImage || '',
          avatar_config: curUser.avatarConfig || {},
          teacher_avatar_bg: curUser.teacherAvatarBg || 'blue',
          verification_status: curUser.verificationStatus || 'pending',
          teacher_asn_type: curUser.teacherAsnType || null,
        },
        teacherId
      );
      if (me) map.set(me.id, me);
    }

    if (teacherId && !map.has(teacherId)) {
      const tSeed = normalizeParticipant(
        {
          id: teacherId,
          full_name: classObj.teacher_name || 'Guru Ekonomi',
          role: 'teacher',
          is_class_teacher: true,
          avatar_url: classObj.teacher_avatar_url || '',
          avatar_config: classObj.teacher_avatar_config || {},
          teacher_avatar_bg: classObj.teacher_avatar_bg || 'blue',
          verification_status: classObj.teacher_verification_status || 'pending',
          teacher_asn_type: classObj.teacher_asn_type || null,
        },
        teacherId
      );
      if (tSeed) map.set(tSeed.id, tSeed);
    }

    if (Array.isArray(fallbackRoster)) {
      fallbackRoster.forEach((st) => {
        const sid = st && (st.student_id || st.id);
        if (!sid) return;
        const p = normalizeParticipant(
          {
            id: sid,
            full_name: st.full_name || st.name,
            role: 'student',
            avatar_url: st.avatar_url || '',
            avatar_config: st.avatar_config || {},
          },
          teacherId
        );
        if (p) map.set(p.id, p);
      });
    }

    if (isUuid(classId)) {
      const cli = await waitForClient(2500);
      let rpcGotStudents = false;
      if (cli && typeof cli.rpc === 'function') {
        try {
          const { data, error } = await withChatTimeout(
            cli.rpc('get_class_chat_participants', { p_class_id: classId }),
            8000
          );
          if (!error && Array.isArray(data)) {
            data.forEach((row) => {
              const p = normalizeParticipant(row, teacherId);
              if (p) {
                map.set(p.id, p);
                if (!p.is_class_teacher) rpcGotStudents = true;
              }
            });
          }
        } catch (e) {
          // Fallback diam-diam jika RPC belum terpasang atau timeout
        }
      }

      // Fallback langsung dari class_members + profiles bila RPC belum mengembalikan siswa terdaftar
      if (cli && !rpcGotStudents) {
        try {
          const { data: memRows } = await withChatTimeout(
            cli.from(T.classMembers || 'class_members').select('student_id').eq('class_id', classId),
            7000
          );
          const sIds = Array.isArray(memRows)
            ? Array.from(new Set(memRows.map((m) => String(m.student_id || '').trim()).filter((id) => id && id !== teacherId)))
            : [];
          if (sIds.length) {
            const { data: profRows } = await withChatTimeout(
              cli
                .from(TABLE_PROFILES)
                .select('id, full_name, role, avatar_url, avatar_config, teacher_avatar_bg, verification_status, teacher_asn_type')
                .in('id', sIds),
              7000
            );
            (Array.isArray(profRows) ? profRows : []).forEach((pr) => {
              const p = normalizeParticipant(pr, teacherId);
              if (p) map.set(p.id, p);
            });
          }
        } catch (e) {}
      }

      // Fallback tambahan untuk profil guru jika belum lengkap
      if (cli && isUuid(teacherId) && (!map.has(teacherId) || map.get(teacherId).full_name === 'Guru Ekonomi')) {
        try {
          const { data: tp } = await withChatTimeout(
            cli
              .from(TABLE_PROFILES)
              .select('id, full_name, role, avatar_url, avatar_config, teacher_avatar_bg, verification_status, teacher_asn_type')
              .eq('id', teacherId)
              .maybeSingle(),
            7000
          );
          if (tp) {
            const p = normalizeParticipant({ ...tp, is_class_teacher: true }, teacherId);
            if (p) map.set(p.id, p);
          }
        } catch (e) {}
      }
    }

    const list = Array.from(map.values());
    const teacher =
      list.find((p) => p.is_class_teacher || (teacherId && p.id === teacherId)) || null;
    const students = list
      .filter((p) => !p.is_class_teacher && (!teacherId || p.id !== teacherId))
      .sort((a, b) => a.full_name.localeCompare(b.full_name, 'id'));

    return { ok: true, participants: list, map, teacher, students };
  }

  async function fetchClassLockState(classId) {
    if (!isUuid(classId)) return { ok: false, isChatLocked: false };
    const cli = await waitForClient(2500);
    if (!cli) return { ok: false, isChatLocked: false, errorCode: 'OFFLINE' };
    try {
      const { data, error } = await withChatTimeout(
        cli
          .from(TABLE_CLASSES)
          .select('id, is_chat_locked')
          .eq('id', classId)
          .maybeSingle(),
        8000
      );
      if (error) {
        const cls = classifyError(error);
        return { ok: false, isChatLocked: false, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, isChatLocked: Boolean(data && data.is_chat_locked) };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, isChatLocked: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function setClassChatLocked(classId, locked) {
    if (!isUuid(classId)) {
      return { ok: false, error: 'ID kelas tidak valid.', errorCode: 'VALIDATION' };
    }
    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Supabase tidak tersedia saat offline.', errorCode: 'OFFLINE' };
    }
    const nextVal = Boolean(locked);
    try {
      const { data, error } = await cli
        .from(TABLE_CLASSES)
        .update({ is_chat_locked: nextVal })
        .eq('id', classId)
        .select('id, is_chat_locked')
        .single();
      if (error) {
        if (String(error.code || '') === 'PGRST116') {
          return {
            ok: false,
            error: 'Akses ditolak. Hanya guru pengampu kelas yang dapat mengubah status diskusi.',
            errorCode: 'RLS_DENIED',
          };
        }
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      if (!data) {
        return {
          ok: false,
          error: 'Akses ditolak. Hanya guru pengampu kelas yang dapat mengubah status diskusi.',
          errorCode: 'RLS_DENIED',
        };
      }
      return { ok: true, isChatLocked: Boolean(data.is_chat_locked) };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  /**
   * Mengambil maksimal `limit` (default 50) pesan untuk Diskusi Kelas atau Chat Privat.
   * Menggunakan query `limit + 1` DESC untuk mendeteksi `hasMore` tanpa query COUNT tambahan.
   */
  async function fetchMessages({
    classId,
    mode = 'group',
    myUserId = '',
    peerId = '',
    beforeCreatedAt = null,
    limit = PAGE_SIZE,
  } = {}) {
    if (!isUuid(classId)) {
      return { ok: true, messages: [], hasMore: false };
    }
    if (mode === 'private' && (!isUuid(myUserId) || !isUuid(peerId))) {
      return { ok: true, messages: [], hasMore: false };
    }
    const cli = await waitForClient(3000);
    if (!cli) {
      return {
        ok: false,
        messages: [],
        hasMore: false,
        error: 'Tidak tersambung ke server Supabase.',
        errorCode: 'OFFLINE',
      };
    }

    const safeLimit = Math.max(1, Math.min(PAGE_SIZE, Number(limit) || PAGE_SIZE));
    try {
      let qb = cli
        .from(TABLE_MESSAGES)
        .select('id, class_id, sender_id, recipient_id, content, created_at')
        .eq('class_id', classId);

      if (mode === 'group') {
        qb = qb.is('recipient_id', null);
      } else {
        const me = String(myUserId).trim();
        const peer = String(peerId).trim();
        qb = qb.or(
          `and(sender_id.eq.${me},recipient_id.eq.${peer}),and(sender_id.eq.${peer},recipient_id.eq.${me})`
        );
      }

      if (beforeCreatedAt) {
        qb = qb.lt('created_at', beforeCreatedAt);
      }

      const { data, error } = await withChatTimeout(
        qb.order('created_at', { ascending: false }).limit(safeLimit + 1),
        10000
      );

      if (error) {
        const cls = classifyError(error);
        return { ok: false, messages: [], hasMore: false, error: cls.message, errorCode: cls.code };
      }

      const raw = Array.isArray(data) ? data : [];
      const hasMore = raw.length > safeLimit;
      const pageDesc = hasMore ? raw.slice(0, safeLimit) : raw;
      const chronological = pageDesc.slice().reverse();

      return { ok: true, messages: chronological, hasMore };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, messages: [], hasMore: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function sendMessage({ classId, senderId, recipientId = null, content = '' } = {}) {
    const cleaned = String(content || '').trim();
    if (!cleaned) {
      return { ok: false, error: 'Pesan tidak boleh kosong.', errorCode: 'VALIDATION' };
    }
    if (cleaned.length > MAX_CHARS) {
      return { ok: false, error: `Pesan maksimal ${MAX_CHARS} karakter.`, errorCode: 'VALIDATION' };
    }
    if (!isUuid(classId) || !isUuid(senderId)) {
      return {
        ok: false,
        error: 'Sesi cloud diperlukan untuk mengirim pesan kelas.',
        errorCode: 'VALIDATION',
      };
    }
    if (recipientId !== null && recipientId !== '' && !isUuid(recipientId)) {
      return { ok: false, error: 'Penerima pesan privat tidak valid.', errorCode: 'VALIDATION' };
    }

    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };
    }

    try {
      const payload = {
        class_id: classId,
        sender_id: senderId,
        recipient_id: recipientId ? String(recipientId).trim() : null,
        content: cleaned,
      };
      const { data, error } = await cli
        .from(TABLE_MESSAGES)
        .insert(payload)
        .select('id, class_id, sender_id, recipient_id, content, created_at')
        .single();

      if (error) {
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, message: data };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function deleteMessage(messageId) {
    if (!isUuid(messageId)) {
      return { ok: false, error: 'ID pesan tidak valid.', errorCode: 'VALIDATION' };
    }
    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };
    }
    try {
      const { data, error } = await cli
        .from(TABLE_MESSAGES)
        .delete()
        .eq('id', messageId)
        .select('id');

      if (error) {
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      if (!Array.isArray(data) || data.length === 0) {
        return {
          ok: false,
          error: 'Akses ditolak atau pesan tidak ditemukan.',
          errorCode: 'RLS_DENIED',
        };
      }
      return { ok: true };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  /**
   * Berlangganan Supabase Realtime (`postgres_changes` INSERT & DELETE pada `class_messages`,
   * serta UPDATE status `is_chat_locked` pada `classes`) untuk 1 kelas.
   * Wajib memanggil fungsi cleanup yang dikembalikan saat pindah kelas / pindah tab.
   */
  function subscribeClassChat(classId, { onInsert, onDelete, onClassUpdate, onStatus } = {}) {
    if (!isUuid(classId)) return () => {};

    let closed = false;
    let activeClient = null;
    let ch = null;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      activeCleanups.delete(cleanup);
      const target = ch;
      const cliRef = activeClient;
      ch = null;
      activeClient = null;
      if (target) {
        try {
          if (typeof target.unsubscribe === 'function') {
            Promise.resolve(target.unsubscribe()).catch(() => {});
          }
        } catch (e) {}
        try {
          if (cliRef && typeof cliRef.removeChannel === 'function') {
            Promise.resolve(cliRef.removeChannel(target)).catch(() => {});
          }
        } catch (e) {}
      }
    };

    const attach = (cli) => {
      if (closed || !cli || typeof cli.channel !== 'function') return;
      activeClient = cli;
      channelSeq += 1;
      const topic = `ekopuncak-class-chat-${classId}-${channelSeq}`;
      try {
        ch = cli
          .channel(topic)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: TABLE_MESSAGES,
              filter: `class_id=eq.${classId}`,
            },
            (payload) => {
              if (closed) return;
              const row = payload && payload.new;
              if (row && row.id && typeof onInsert === 'function') {
                try {
                  onInsert(row);
                } catch (e) {
                  console.error('[classChat] onInsert handler error:', e);
                }
              }
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'DELETE',
              schema: 'public',
              table: TABLE_MESSAGES,
            },
            (payload) => {
              if (closed) return;
              const oldRow = payload && payload.old;
              if (!oldRow || !oldRow.id) return;
              if (oldRow.class_id && String(oldRow.class_id) !== String(classId)) return;
              if (typeof onDelete === 'function') {
                try {
                  onDelete(oldRow);
                } catch (e) {
                  console.error('[classChat] onDelete handler error:', e);
                }
              }
            }
          )
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: TABLE_CLASSES,
              filter: `id=eq.${classId}`,
            },
            (payload) => {
              if (closed) return;
              const row = payload && payload.new;
              if (row && typeof onClassUpdate === 'function') {
                try {
                  onClassUpdate(row);
                } catch (e) {
                  console.error('[classChat] onClassUpdate handler error:', e);
                }
              }
            }
          )
          .subscribe((status) => {
            if (closed) return;
            if (typeof onStatus === 'function') {
              try {
                onStatus(status);
              } catch (e) {}
            }
          });
      } catch (e) {
        cleanup();
      }
    };

    activeCleanups.add(cleanup);
    const immediateCli = getClient();
    if (immediateCli && typeof immediateCli.channel === 'function') {
      attach(immediateCli);
    } else {
      waitForClient(5000).then((readyCli) => {
        if (!closed && readyCli && typeof readyCli.channel === 'function') {
          attach(readyCli);
        }
      });
    }

    return cleanup;
  }

  function cleanupAllChannels() {
    const snapshot = Array.from(activeCleanups);
    snapshot.forEach((fn) => {
      try {
        fn();
      } catch (e) {}
    });
    activeCleanups.clear();
  }

  function getActiveChannelCount() {
    return activeCleanups.size;
  }

  // Bersihkan seluruh channel Realtime saat jendela Web/Desktop ditutup atau navigasi penuh
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', cleanupAllChannels);
    window.addEventListener('beforeunload', cleanupAllChannels);
  }

  EK.classChatService = {
    PAGE_SIZE,
    MAX_CHARS,
    SEND_COOLDOWN_MS,
    isUuid,
    fetchParticipants,
    fetchClassLockState,
    setClassChatLocked,
    fetchMessages,
    sendMessage,
    deleteMessage,
    subscribeClassChat,
    cleanupAllChannels,
    getActiveChannelCount,
  };
})();
