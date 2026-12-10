// Real-Time Teacher-Student Class Chat Service (React Native)
// Aligned 1:1 with supabase/migration_v150_class_chat.sql & Web class-chat-service.js.
import { supabase, TABLES } from '../config/supabase-mobile';

const TABLE_MESSAGES = TABLES.classMessages || 'class_messages';
const TABLE_CLASSES = TABLES.classes || 'classes';
const TABLE_PROFILES = TABLES.profiles || 'profiles';

export const PAGE_SIZE = 50;
export const MAX_CHARS = 1000;
export const SEND_COOLDOWN_MS = 2000;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const activeCleanups = new Set();
let channelSeq = 0;

export function isUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

export function classifyChatError(err) {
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
  if (
    code === '42501' ||
    code === 'PGRST301' ||
    /row-level security|permission denied|violates row-level/i.test(msg)
  ) {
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
 * melalui RPC `get_class_chat_participants`, dengan fallback aman.
 */
export async function fetchParticipants(classObj, { currentUser = null, fallbackRoster = [] } = {}) {
  const classId = classObj && classObj.id ? String(classObj.id) : '';
  const teacherId = classObj && classObj.teacher_id ? String(classObj.teacher_id) : '';
  const map = new Map();

  if (currentUser && currentUser.id) {
    const me = normalizeParticipant(
      {
        id: currentUser.id,
        full_name: currentUser.name || currentUser.fullName || currentUser.full_name,
        role: currentUser.role === 'teacher' ? 'teacher' : 'student',
        avatar_url: currentUser.avatarUrl || currentUser.avatarImage || currentUser.avatar_url || '',
        avatar_config: currentUser.avatarConfig || currentUser.avatar_config || {},
        teacher_avatar_bg: currentUser.teacherAvatarBg || currentUser.teacher_avatar_bg || 'blue',
        verification_status: currentUser.verificationStatus || currentUser.verification_status || 'pending',
        teacher_asn_type: currentUser.teacherAsnType || currentUser.teacher_asn_type || null,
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
    let rpcGotStudents = false;
    try {
      const { data, error } = await withChatTimeout(
        supabase.rpc('get_class_chat_participants', { p_class_id: classId }),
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
      // Fallback diam-diam jika RPC belum tersedia
    }

    if (!rpcGotStudents) {
      try {
        const { data: memRows } = await withChatTimeout(
          supabase.from(TABLES.classMembers || 'class_members').select('student_id').eq('class_id', classId),
          7000
        );
        const sIds = Array.isArray(memRows)
          ? Array.from(new Set(memRows.map((m) => String(m.student_id || '').trim()).filter((id) => id && id !== teacherId)))
          : [];
        if (sIds.length) {
          const { data: profRows } = await withChatTimeout(
            supabase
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

    if (isUuid(teacherId) && (!map.has(teacherId) || map.get(teacherId).full_name === 'Guru Ekonomi')) {
      try {
        const { data: tp } = await withChatTimeout(
          supabase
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
  const teacher = list.find((p) => p.is_class_teacher || (teacherId && p.id === teacherId)) || null;
  const students = list
    .filter((p) => !p.is_class_teacher && (!teacherId || p.id !== teacherId))
    .sort((a, b) => a.full_name.localeCompare(b.full_name, 'id'));

  return { ok: true, participants: list, map, teacher, students };
}

export async function fetchClassLockState(classId) {
  if (!isUuid(classId)) return { ok: false, isChatLocked: false };
  try {
    const { data, error } = await supabase
      .from(TABLE_CLASSES)
      .select('id, is_chat_locked')
      .eq('id', classId)
      .maybeSingle();
    if (error) {
      const cls = classifyChatError(error);
      return { ok: false, isChatLocked: false, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, isChatLocked: Boolean(data && data.is_chat_locked) };
  } catch (err) {
    const cls = classifyChatError(err);
    return { ok: false, isChatLocked: false, error: cls.message, errorCode: cls.code };
  }
}

export async function setClassChatLocked(classId, locked) {
  if (!isUuid(classId)) {
    return { ok: false, error: 'ID kelas tidak valid.', errorCode: 'VALIDATION' };
  }
  const nextVal = Boolean(locked);
  try {
    const { data, error } = await supabase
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
      const cls = classifyChatError(error);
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
    const cls = classifyChatError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

/**
 * Mengambil maksimal `limit` (default 50) pesan untuk Diskusi Kelas atau Pesan Privat Guru–Siswa.
 */
export async function fetchMessages({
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
  if (mode === 'private' && String(myUserId).trim() === String(peerId).trim()) {
    return { ok: true, messages: [], hasMore: false };
  }

  const safeLimit = Math.max(1, Math.min(PAGE_SIZE, Number(limit) || PAGE_SIZE));
  try {
    let qb = supabase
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
      const cls = classifyChatError(error);
      return { ok: false, messages: [], hasMore: false, error: cls.message, errorCode: cls.code };
    }

    const raw = Array.isArray(data) ? data : [];
    const hasMore = raw.length > safeLimit;
    const pageDesc = hasMore ? raw.slice(0, safeLimit) : raw;
    const meStr = String(myUserId || '').trim();
    const peerStr = String(peerId || '').trim();
    const classStr = String(classId).trim();
    // Isolasi defensif sisi klien (melengkapi RLS Supabase)
    const chronological = pageDesc
      .slice()
      .reverse()
      .filter((row) => {
        if (!row || String(row.class_id || '') !== classStr) return false;
        const rid = row.recipient_id === null || row.recipient_id === undefined ? '' : String(row.recipient_id);
        if (mode === 'group') {
          return rid === '';
        }
        const sid = String(row.sender_id || '');
        return Boolean(rid) && ((sid === meStr && rid === peerStr) || (sid === peerStr && rid === meStr));
      });

    return { ok: true, messages: chronological, hasMore };
  } catch (err) {
    const cls = classifyChatError(err);
    return { ok: false, messages: [], hasMore: false, error: cls.message, errorCode: cls.code };
  }
}

export async function sendMessage({ classId, senderId, recipientId = null, content = '' } = {}) {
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
  const cleanRecipient = recipientId ? String(recipientId).trim() : null;
  if (cleanRecipient !== null && !isUuid(cleanRecipient)) {
    return { ok: false, error: 'Penerima pesan privat tidak valid.', errorCode: 'VALIDATION' };
  }
  if (cleanRecipient !== null && cleanRecipient === String(senderId).trim()) {
    return { ok: false, error: 'Tidak dapat mengirim pesan privat ke diri sendiri.', errorCode: 'VALIDATION' };
  }

  try {
    const payload = {
      class_id: classId,
      sender_id: senderId,
      recipient_id: cleanRecipient,
      content: cleaned,
    };
    const { data, error } = await supabase
      .from(TABLE_MESSAGES)
      .insert(payload)
      .select('id, class_id, sender_id, recipient_id, content, created_at')
      .single();

    if (error) {
      const cls = classifyChatError(error);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, message: data };
  } catch (err) {
    const cls = classifyChatError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

export async function deleteMessage(messageId) {
  if (!isUuid(messageId)) {
    return { ok: false, error: 'ID pesan tidak valid.', errorCode: 'VALIDATION' };
  }
  try {
    const { data, error } = await supabase
      .from(TABLE_MESSAGES)
      .delete()
      .eq('id', messageId)
      .select('id');

    if (error) {
      const cls = classifyChatError(error);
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
    const cls = classifyChatError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

/**
 * Berlangganan Supabase Realtime (`INSERT` & `DELETE` pada `class_messages`,
 * serta `UPDATE` status `is_chat_locked` pada `classes`) untuk 1 kelas.
 * Wajib memanggil fungsi cleanup yang dikembalikan saat unmount agar bebas kebocoran memori.
 */
export function subscribeClassChat(classId, { onInsert, onDelete, onClassUpdate, onStatus } = {}) {
  if (!isUuid(classId) || !supabase || typeof supabase.channel !== 'function') {
    return () => {};
  }

  let closed = false;
  let ch = null;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    activeCleanups.delete(cleanup);
    const target = ch;
    ch = null;
    if (target) {
      try {
        if (typeof target.unsubscribe === 'function') {
          Promise.resolve(target.unsubscribe()).catch(() => {});
        }
      } catch (e) {}
      try {
        if (typeof supabase.removeChannel === 'function') {
          Promise.resolve(supabase.removeChannel(target)).catch(() => {});
        }
      } catch (e) {}
    }
  };

  channelSeq += 1;
  const topic = `ekopuncak-mobile-class-chat-${classId}-${channelSeq}`;
  activeCleanups.add(cleanup);

  try {
    ch = supabase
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
            } catch (e) {}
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
            } catch (e) {}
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
            } catch (e) {}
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

  return cleanup;
}

export function cleanupAllChatChannels() {
  const snapshot = Array.from(activeCleanups);
  snapshot.forEach((fn) => {
    try {
      fn();
    } catch (e) {}
  });
  activeCleanups.clear();
}

export function getActiveChatChannelCount() {
  return activeCleanups.size;
}

export function formatChatTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  const isYesterday =
    d.getFullYear() === yest.getFullYear() &&
    d.getMonth() === yest.getMonth() &&
    d.getDate() === yest.getDate();

  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const timeStr = `${hh}:${mm}`;

  if (sameDay) return timeStr;
  if (isYesterday) return `Kemarin · ${timeStr}`;
  try {
    const datePart = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return `${datePart} · ${timeStr}`;
  } catch (e) {
    return `${d.toISOString().slice(5, 10)} · ${timeStr}`;
  }
}
