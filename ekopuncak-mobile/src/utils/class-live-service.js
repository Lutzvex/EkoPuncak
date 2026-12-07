// Real-Time Integrated Class Live & Auto-Attendance Service (React Native)
// Aligned 1:1 with supabase/migration_v151_class_live.sql & Web class-live-service.js.
import { Linking } from 'react-native';
import { supabase, TABLES } from '../config/supabase-mobile';

const TABLE_SESSIONS = TABLES.classLiveSessions || 'class_live_sessions';
const TABLE_ATTENDANCE = TABLES.classLiveAttendance || 'class_live_attendance';

export const MAX_TITLE_CHARS = 150;
export const MAX_URL_CHARS = 500;
export const HISTORY_LIMIT = 10;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SUBDOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export const LIVE_PROVIDERS = Object.freeze({
  gmeet: Object.freeze({
    id: 'gmeet',
    name: 'Google Meet',
    short: 'Meet',
    color: '#059669',
    softBg: '#ECFDF5',
    darkBg: 'rgba(16, 185, 129, 0.2)',
    darkColor: '#34D399',
    icon: 'videocam',
    placeholder: 'https://meet.google.com/abc-defg-hij',
  }),
  zoom: Object.freeze({
    id: 'zoom',
    name: 'Zoom',
    short: 'Zoom',
    color: '#2563EB',
    softBg: '#EFF6FF',
    darkBg: 'rgba(37, 99, 235, 0.22)',
    darkColor: '#60A5FA',
    icon: 'videocam',
    placeholder: 'https://us04web.zoom.us/j/1234567890',
  }),
  teams: Object.freeze({
    id: 'teams',
    name: 'Microsoft Teams',
    short: 'Teams',
    color: '#4F46E5',
    softBg: '#EEF2FF',
    darkBg: 'rgba(99, 102, 241, 0.22)',
    darkColor: '#A5B4FC',
    icon: 'people',
    placeholder: 'https://teams.microsoft.com/l/meetup-join/...',
  }),
  livekit: Object.freeze({
    id: 'livekit',
    name: 'LiveKit',
    short: 'LiveKit',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    darkBg: 'rgba(124, 58, 237, 0.22)',
    darkColor: '#C4B5FD',
    icon: 'radio',
    placeholder: 'https://meet.livekit.io/rooms/...',
  }),
});

const activeCleanups = new Set();
let channelSeq = 0;

export function isUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

export function matchAllowedMeetingHost(hostname) {
  const host = String(hostname || '').trim().toLowerCase().replace(/\.$/, '');
  if (!host) return null;
  if (host === 'meet.google.com') return 'gmeet';
  if (host === 'teams.microsoft.com' || host === 'teams.live.com') return 'teams';
  if (host === 'meet.livekit.io') return 'livekit';

  if (host === 'zoom.us') return 'zoom';
  if (host.endsWith('.zoom.us')) {
    const sub = host.slice(0, -'.zoom.us'.length);
    const parts = sub.split('.');
    if (parts.length > 0 && parts.every((p) => SUBDOMAIN_LABEL_RE.test(p))) {
      return 'zoom';
    }
    return null;
  }

  if (host.endsWith('.livekit.cloud')) {
    const sub = host.slice(0, -'.livekit.cloud'.length);
    const parts = sub.split('.');
    if (parts.length > 0 && parts.every((p) => SUBDOMAIN_LABEL_RE.test(p))) {
      return 'livekit';
    }
    return null;
  }

  return null;
}

/**
 * Validasi ketat URL rapat eksternal: wajib https://, tanpa kredensial/spasi/karakter kontrol,
 * maksimal 500 karakter, dan host harus termasuk allowlist platform rapat yang sah.
 */
export function validateMeetingUrl(rawUrl) {
  const raw = String(rawUrl ?? '');
  if (/[\u0000-\u001F\u007F]/.test(raw)) {
    return { ok: false, error: 'Tautan rapat mengandung karakter tidak valid.' };
  }
  const cleaned = raw.trim();
  if (!cleaned) {
    return { ok: false, error: 'Tautan rapat wajib diisi.' };
  }
  if (/\s/.test(cleaned)) {
    return { ok: false, error: 'Tautan rapat tidak boleh mengandung spasi.' };
  }
  if (cleaned.length > MAX_URL_CHARS) {
    return { ok: false, error: `Tautan rapat maksimal ${MAX_URL_CHARS} karakter.` };
  }
  if (!/^https:\/\//i.test(cleaned)) {
    return {
      ok: false,
      error: 'Tautan rapat harus diawali https:// (skema http://, javascript:, atau tautan tidak aman ditolak).',
    };
  }

  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch (e) {
    return { ok: false, error: 'Format tautan rapat tidak valid.' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Hanya tautan aman https:// yang diizinkan.' };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: 'Tautan rapat tidak boleh menyertakan kredensial pengguna.' };
  }
  if (parsed.port && parsed.port !== '443') {
    return { ok: false, error: 'Port non-standar pada tautan rapat tidak diizinkan.' };
  }

  const detectedProvider = matchAllowedMeetingHost(parsed.hostname);
  if (!detectedProvider) {
    return {
      ok: false,
      error:
        'Domain rapat tidak didukung. Gunakan tautan resmi Google Meet (meet.google.com), Zoom (*.zoom.us), Microsoft Teams (teams.microsoft.com / teams.live.com), atau LiveKit.',
    };
  }

  return {
    ok: true,
    url: parsed.href,
    host: parsed.hostname.toLowerCase(),
    provider: detectedProvider,
  };
}

export function detectProviderFromUrl(rawUrl) {
  const check = validateMeetingUrl(rawUrl);
  return check.ok ? check.provider : null;
}

export function getProviderMeta(providerId) {
  return LIVE_PROVIDERS[providerId] || LIVE_PROVIDERS.gmeet;
}

/**
 * Membuka tautan Zoom / Google Meet / Teams via Linking.openURL setelah validasi https:// ketat.
 * Mengembalikan hasil terstruktur agar pemanggil dapat menampilkan alert fallback ramah bila gagal.
 */
export async function openMeetingUrlMobile(rawUrl) {
  const check = validateMeetingUrl(rawUrl);
  if (!check.ok) {
    return { ok: false, error: check.error, invalidUrl: true };
  }
  try {
    await Linking.openURL(check.url);
    return { ok: true, url: check.url, provider: check.provider };
  } catch (err) {
    const prov = getProviderMeta(check.provider);
    return {
      ok: false,
      url: check.url,
      provider: check.provider,
      error: `Tidak dapat membuka aplikasi ${prov.name} atau browser secara otomatis di perangkat ini. Pastikan aplikasi ${prov.name} terpasang atau salin tautan rapat secara manual.`,
    };
  }
}

export function classifyLiveError(err) {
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
      message: 'Tabel Kelas Live belum tersedia di Supabase. Jalankan migrasi supabase/migration_v151_class_live.sql terlebih dahulu.',
    };
  }
  if (code === '23505' || /duplicate key|unique constraint/i.test(msg)) {
    return {
      code: 'ALREADY_LIVE',
      message: 'Sudah ada sesi Kelas Live aktif di kelas ini. Akhiri sesi sebelumnya terlebih dahulu.',
    };
  }
  if (
    code === '42501' ||
    code === 'PGRST301' ||
    /row-level security|permission denied|violates row-level/i.test(msg)
  ) {
    return {
      code: 'RLS_DENIED',
      message: 'Akses ditolak. Pastikan kamu memiliki izin yang sesuai pada kelas ini.',
    };
  }
  if (code === '23514' || /check constraint/i.test(msg)) {
    return {
      code: 'VALIDATION',
      message: 'Judul pertemuan atau tautan rapat tidak memenuhi ketentuan keamanan.',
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
    message: msg || 'Terjadi kendala saat memproses permintaan Kelas Live.',
  };
}

export function csvCellSafe(val) {
  let s = String(val ?? '').replace(/\u0000/g, '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatDurationClock(startedAtIso, nowMs = Date.now()) {
  if (!startedAtIso) return '00:00:00';
  const startMs = Date.parse(startedAtIso);
  if (!Number.isFinite(startMs)) return '00:00:00';
  const totalSec = Math.max(0, Math.floor((nowMs - startMs) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClockHm(iso) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatSessionDateRange(startedIso, endedIso) {
  if (!startedIso) return '-';
  const s = new Date(startedIso);
  if (Number.isNaN(s.getTime())) return '-';
  let dateStr;
  try {
    dateStr = s.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    dateStr = s.toISOString().slice(0, 10);
  }
  const startHm = formatClockHm(startedIso);
  const endHm = endedIso ? formatClockHm(endedIso) : '';
  return endHm ? `${dateStr} · ${startHm}–${endHm}` : `${dateStr} · ${startHm}`;
}

export function buildAttendanceCsv({ classObj = {}, session = {}, attendance = [], roster = [] } = {}) {
  const prov = getProviderMeta(session.provider);
  const header = [
    'No',
    'Nama Siswa',
    'Kelas',
    'Judul Pertemuan',
    'Platform',
    'Waktu Masuk',
    'Klik Terakhir',
    'Status Kehadiran',
  ];
  const lines = [header.map(csvCellSafe).join(',')];

  const attendedList = Array.isArray(attendance) ? attendance : [];
  const attendedIds = new Set(attendedList.map((a) => String(a.student_id || '')));

  let rowNo = 0;
  attendedList.forEach((row) => {
    rowNo += 1;
    lines.push(
      [
        rowNo,
        row.full_name || 'Siswa EkoPuncak',
        classObj.name || '',
        session.title || '',
        prov.name,
        formatSessionDateRange(row.joined_at),
        formatSessionDateRange(row.last_clicked_at || row.joined_at),
        'Hadir',
      ]
        .map(csvCellSafe)
        .join(',')
    );
  });

  if (Array.isArray(roster) && roster.length) {
    roster
      .filter((st) => st && st.student_id && !attendedIds.has(String(st.student_id)))
      .sort((a, b) => String(a.full_name || '').localeCompare(String(b.full_name || ''), 'id'))
      .forEach((st) => {
        rowNo += 1;
        lines.push(
          [
            rowNo,
            st.full_name || 'Siswa EkoPuncak',
            classObj.name || '',
            session.title || '',
            prov.name,
            '-',
            '-',
            'Belum Hadir',
          ]
            .map(csvCellSafe)
            .join(',')
        );
      });
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

function sortActiveSessions(list = []) {
  return [...list].sort((a, b) => {
    const aLive = a.status === 'live' ? 0 : 1;
    const bLive = b.status === 'live' ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;
    return Date.parse(b.started_at || b.created_at || 0) - Date.parse(a.started_at || a.created_at || 0);
  });
}

/**
 * Mengambil seluruh sesi Kelas Live aktif (`live` dan `scheduled`) lintas kelas.
 */
export async function fetchActiveSessionsForClasses(classIds = []) {
  const validIds = Array.from(new Set((Array.isArray(classIds) ? classIds : []).filter(isUuid)));
  if (!validIds.length) return { ok: true, map: new Map(), sessions: [] };
  try {
    const { data, error } = await supabase
      .from(TABLE_SESSIONS)
      .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
      .in('class_id', validIds)
      .in('status', ['live', 'scheduled'])
      .order('started_at', { ascending: false });
    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, map: new Map(), sessions: [], error: cls.message, errorCode: cls.code };
    }
    const sorted = sortActiveSessions(Array.isArray(data) ? data : []);
    const map = new Map();
    sorted.forEach((s) => {
      if (s && s.class_id && s.status === 'live' && !map.has(String(s.class_id))) {
        map.set(String(s.class_id), s);
      }
    });
    return { ok: true, map, sessions: sorted };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, map: new Map(), sessions: [], error: cls.message, errorCode: cls.code };
  }
}

export async function fetchActiveSession(classId) {
  if (!isUuid(classId)) return { ok: true, session: null, scheduled: [] };
  try {
    const { data, error } = await supabase
      .from(TABLE_SESSIONS)
      .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
      .eq('class_id', classId)
      .in('status', ['live', 'scheduled'])
      .order('started_at', { ascending: false })
      .limit(10);
    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, session: null, scheduled: [], error: cls.message, errorCode: cls.code };
    }
    const rows = Array.isArray(data) ? data : [];
    const liveRow = rows.find((r) => r.status === 'live') || null;
    const scheduled = rows.filter((r) => r.status === 'scheduled');
    return { ok: true, session: liveRow, scheduled };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, session: null, scheduled: [], error: cls.message, errorCode: cls.code };
  }
}

export async function fetchSessionHistory(classId, { limit = HISTORY_LIMIT, includeCounts = false } = {}) {
  if (!isUuid(classId)) return { ok: true, sessions: [] };
  const safeLimit = Math.max(1, Math.min(20, Number(limit) || HISTORY_LIMIT));
  try {
    const { data, error } = await supabase
      .from(TABLE_SESSIONS)
      .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
      .eq('class_id', classId)
      .eq('status', 'ended')
      .order('started_at', { ascending: false })
      .limit(safeLimit);

    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, sessions: [], error: cls.message, errorCode: cls.code };
    }

    const list = Array.isArray(data) ? data : [];
    if (!includeCounts || !list.length) {
      return { ok: true, sessions: list.map((s) => ({ ...s, attendance_count: 0 })) };
    }

    const countMap = new Map();
    try {
      const { data: attRows } = await supabase
        .from(TABLE_ATTENDANCE)
        .select('session_id')
        .in(
          'session_id',
          list.map((s) => s.id)
        );
      if (Array.isArray(attRows)) {
        attRows.forEach((r) => {
          if (!r || !r.session_id) return;
          const k = String(r.session_id);
          countMap.set(k, (countMap.get(k) || 0) + 1);
        });
      }
    } catch (e) {}

    return {
      ok: true,
      sessions: list.map((s) => ({
        ...s,
        attendance_count: countMap.get(String(s.id)) || 0,
      })),
    };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, sessions: [], error: cls.message, errorCode: cls.code };
  }
}

export async function startLiveSession({ classId, teacherId, title, provider = '', meetingUrl = '' } = {}) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle || cleanTitle.length > MAX_TITLE_CHARS) {
    return {
      ok: false,
      error: `Judul pertemuan wajib diisi (maksimal ${MAX_TITLE_CHARS} karakter).`,
      errorCode: 'VALIDATION',
    };
  }

  const urlCheck = validateMeetingUrl(meetingUrl);
  if (!urlCheck.ok) {
    return { ok: false, error: urlCheck.error, errorCode: 'VALIDATION' };
  }

  const resolvedProvider = LIVE_PROVIDERS[provider] ? provider : urlCheck.provider;
  if (!isUuid(classId) || !isUuid(teacherId)) {
    return {
      ok: false,
      error: 'Sesi cloud Guru diperlukan untuk memulai Kelas Live.',
      errorCode: 'VALIDATION',
    };
  }

  try {
    const payload = {
      class_id: classId,
      teacher_id: teacherId,
      title: cleanTitle,
      provider: resolvedProvider,
      meeting_url: urlCheck.url,
      status: 'live',
      started_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from(TABLE_SESSIONS)
      .insert(payload)
      .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
      .single();

    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, session: data };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

export async function endLiveSession(sessionId, teacherId) {
  if (!isUuid(sessionId)) {
    return { ok: false, error: 'ID sesi tidak valid.', errorCode: 'VALIDATION' };
  }
  try {
    let qb = supabase
      .from(TABLE_SESSIONS)
      .update({
        status: 'ended',
        ended_at: new Date().toISOString(),
      })
      .eq('id', sessionId);
    if (isUuid(teacherId)) {
      qb = qb.eq('teacher_id', teacherId);
    }
    const { data, error } = await qb
      .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
      .single();

    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, session: data };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

/**
 * Mencatat absensi otomatis siswa secara idempoten (ON CONFLICT / upsert) agar klik berulang
 * tidak membuat duplikat dan waktu masuk pertama (`joined_at`) tetap terjaga.
 */
export async function recordAttendance({ sessionId, classId = '', studentId = '' } = {}) {
  if (!isUuid(sessionId)) {
    return { ok: false, error: 'ID sesi live tidak valid.', errorCode: 'VALIDATION' };
  }

  // 1. Prioritaskan RPC SECURITY DEFINER `record_live_attendance` (atomic INSERT ... ON CONFLICT DO UPDATE)
  if (supabase && typeof supabase.rpc === 'function') {
    try {
      const { data, error } = await supabase.rpc('record_live_attendance', {
        p_session_id: sessionId,
      });
      if (!error && data && typeof data === 'object') {
        if (data.ok && data.attendance) {
          return { ok: true, attendance: data.attendance };
        }
        if (data.ok === false) {
          return {
            ok: false,
            error: data.error || 'Gagal mencatat kehadiran.',
            errorCode: 'RLS_DENIED',
          };
        }
      }
      if (error && !/function .* does not exist|PGRST202/i.test(String(error.message || error.code || ''))) {
        const cls = classifyLiveError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
    } catch (e) {}
  }

  // 2. Fallback idempotent upsert langsung (dilindungi constraint unique (session_id, student_id) & RLS)
  if (!isUuid(classId) || !isUuid(studentId)) {
    return { ok: false, error: 'Data siswa atau kelas tidak valid.', errorCode: 'VALIDATION' };
  }
  try {
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from(TABLE_ATTENDANCE)
      .upsert(
        {
          session_id: sessionId,
          class_id: classId,
          student_id: studentId,
          last_clicked_at: nowIso,
        },
        { onConflict: 'session_id,student_id' }
      )
      .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
      .single();

    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, attendance: data };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, error: cls.message, errorCode: cls.code };
  }
}

export async function fetchMyAttendance(sessionId, studentId) {
  if (!isUuid(sessionId) || !isUuid(studentId)) return { ok: true, attendance: null };
  try {
    const { data, error } = await supabase
      .from(TABLE_ATTENDANCE)
      .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
      .eq('session_id', sessionId)
      .eq('student_id', studentId)
      .maybeSingle();
    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, attendance: null, error: cls.message, errorCode: cls.code };
    }
    return { ok: true, attendance: data || null };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, attendance: null, error: cls.message, errorCode: cls.code };
  }
}

export async function fetchMyAttendanceForSessions(sessionIds = [], studentId = '') {
  const validIds = Array.from(new Set((Array.isArray(sessionIds) ? sessionIds : []).filter(isUuid)));
  if (!validIds.length || !isUuid(studentId)) return { ok: true, map: new Map() };
  try {
    const { data, error } = await supabase
      .from(TABLE_ATTENDANCE)
      .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
      .eq('student_id', studentId)
      .in('session_id', validIds);
    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, map: new Map(), error: cls.message, errorCode: cls.code };
    }
    const map = new Map();
    (Array.isArray(data) ? data : []).forEach((row) => {
      if (row && row.session_id) map.set(String(row.session_id), row);
    });
    return { ok: true, map };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, map: new Map(), error: cls.message, errorCode: cls.code };
  }
}

export async function fetchSessionAttendance(sessionId, fallbackRoster = []) {
  if (!isUuid(sessionId)) return { ok: true, attendance: [] };

  if (supabase && typeof supabase.rpc === 'function') {
    try {
      const { data, error } = await supabase.rpc('get_class_live_attendance', {
        p_session_id: sessionId,
      });
      if (!error && Array.isArray(data)) {
        return {
          ok: true,
          attendance: data.map((r) => ({
            student_id: String(r.student_id || ''),
            full_name: String(r.full_name || 'Siswa EkoPuncak').trim(),
            avatar_url: String(r.avatar_url || ''),
            avatar_config: r.avatar_config && typeof r.avatar_config === 'object' ? r.avatar_config : {},
            joined_at: r.joined_at || null,
            last_clicked_at: r.last_clicked_at || r.joined_at || null,
          })),
        };
      }
      if (error && !/function .* does not exist|PGRST202/i.test(String(error.message || error.code || ''))) {
        const cls = classifyLiveError(error);
        return { ok: false, attendance: [], error: cls.message, errorCode: cls.code };
      }
    } catch (e) {}
  }

  try {
    const { data, error } = await supabase
      .from(TABLE_ATTENDANCE)
      .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
      .eq('session_id', sessionId)
      .order('joined_at', { ascending: true });
    if (error) {
      const cls = classifyLiveError(error);
      return { ok: false, attendance: [], error: cls.message, errorCode: cls.code };
    }
    const rosterMap = new Map(
      (Array.isArray(fallbackRoster) ? fallbackRoster : []).map((st) => [String(st.student_id || st.id), st])
    );
    const rows = (Array.isArray(data) ? data : []).map((r) => {
      const st = rosterMap.get(String(r.student_id)) || {};
      return {
        student_id: String(r.student_id || ''),
        full_name: String(st.full_name || 'Siswa EkoPuncak').trim(),
        avatar_url: String(st.avatar_url || ''),
        avatar_config: st.avatar_config && typeof st.avatar_config === 'object' ? st.avatar_config : {},
        joined_at: r.joined_at || null,
        last_clicked_at: r.last_clicked_at || r.joined_at || null,
      };
    });
    return { ok: true, attendance: rows };
  } catch (err) {
    const cls = classifyLiveError(err);
    return { ok: false, attendance: [], error: cls.message, errorCode: cls.code };
  }
}

function registerManagedChannel(topicPrefix, configureFn, onStatus) {
  if (!supabase || typeof supabase.channel !== 'function') {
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
  const topic = `${topicPrefix}-${channelSeq}`;
  activeCleanups.add(cleanup);

  try {
    const builder = supabase.channel(topic);
    configureFn(builder, () => closed);
    ch = builder.subscribe((status) => {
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

export function subscribeClassLive(classId, { onSessionChange, onAttendanceChange, onStatus } = {}) {
  if (!isUuid(classId)) return () => {};
  return registerManagedChannel(
    `ekopuncak-mobile-class-live-${classId}`,
    (builder, isClosed) => {
      builder
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: TABLE_SESSIONS,
            filter: `class_id=eq.${classId}`,
          },
          (payload) => {
            if (isClosed()) return;
            if (typeof onSessionChange === 'function') {
              try {
                onSessionChange(payload);
              } catch (e) {}
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: TABLE_ATTENDANCE,
            filter: `class_id=eq.${classId}`,
          },
          (payload) => {
            if (isClosed()) return;
            if (typeof onAttendanceChange === 'function') {
              try {
                onAttendanceChange(payload);
              } catch (e) {}
            }
          }
        );
    },
    onStatus
  );
}

export function subscribeClassesLiveOverview(classIds = [], { onSessionChange, onStatus } = {}) {
  const validIds = Array.from(new Set((Array.isArray(classIds) ? classIds : []).filter(isUuid)));
  if (!validIds.length) return () => {};
  const idSet = new Set(validIds);

  return registerManagedChannel(
    'ekopuncak-mobile-classes-live-overview',
    (builder, isClosed) => {
      builder.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: TABLE_SESSIONS,
        },
        (payload) => {
          if (isClosed()) return;
          const row = (payload && (payload.new || payload.old)) || null;
          if (!row || !row.class_id || !idSet.has(String(row.class_id))) return;
          if (typeof onSessionChange === 'function') {
            try {
              onSessionChange(payload);
            } catch (e) {}
          }
        }
      );
    },
    onStatus
  );
}

export function cleanupAllLiveChannels() {
  const snapshot = Array.from(activeCleanups);
  snapshot.forEach((fn) => {
    try {
      fn();
    } catch (e) {}
  });
  activeCleanups.clear();
}

export function getActiveLiveChannelCount() {
  return activeCleanups.size;
}
