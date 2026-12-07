// Real-Time Integrated Class Live & Auto-Attendance Service (v1.5.1)
// Provider-agnostic LMS architecture: Google Meet, Zoom, MS Teams, LiveKit-ready.
// Features strict HTTPS + host allowlist validation, formula-safe CSV export,
// and leak-free Supabase Realtime subscription registry.
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CFG = EK.SUPABASE_CONFIG || {};
  const T = CFG.TABLES || {};

  const TABLE_SESSIONS = T.classLiveSessions || 'class_live_sessions';
  const TABLE_ATTENDANCE = T.classLiveAttendance || 'class_live_attendance';

  const MAX_TITLE_CHARS = 150;
  const MAX_URL_CHARS = 500;
  const HISTORY_LIMIT = 10;
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const SUBDOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

  const PROVIDERS = Object.freeze({
    gmeet: Object.freeze({
      id: 'gmeet',
      name: 'Google Meet',
      short: 'Meet',
      badgeClass: 'is-gmeet',
      placeholder: 'https://meet.google.com/abc-defg-hij',
    }),
    zoom: Object.freeze({
      id: 'zoom',
      name: 'Zoom',
      short: 'Zoom',
      badgeClass: 'is-zoom',
      placeholder: 'https://us04web.zoom.us/j/1234567890',
    }),
    teams: Object.freeze({
      id: 'teams',
      name: 'Microsoft Teams',
      short: 'Teams',
      badgeClass: 'is-teams',
      placeholder: 'https://teams.microsoft.com/l/meetup-join/...',
    }),
    livekit: Object.freeze({
      id: 'livekit',
      name: 'LiveKit',
      short: 'LiveKit',
      badgeClass: 'is-livekit',
      placeholder: 'https://meet.livekit.io/rooms/...',
    }),
  });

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

  function matchAllowedMeetingHost(hostname) {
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
   * Validasi ketat URL rapat: wajib https://, tanpa kredensial/spasi/kontrol,
   * maksimal 500 karakter, dan host harus termasuk allowlist platform rapat yang sah.
   */
  function validateMeetingUrl(rawUrl) {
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
        error: 'Tautan rapat harus diawali https:// (skema http://, javascript:, atau data: ditolak).',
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

  function detectProviderFromUrl(rawUrl) {
    const check = validateMeetingUrl(rawUrl);
    return check.ok ? check.provider : null;
  }

  function getProviderMeta(providerId) {
    return PROVIDERS[providerId] || PROVIDERS.gmeet;
  }

  /**
   * Membuka tautan rapat secara aman (browser tab baru dengan noopener,noreferrer
   * di Web, atau shell.openExternal lewat IPC di Electron Desktop).
   */
  function openMeetingUrl(rawUrl) {
    const check = validateMeetingUrl(rawUrl);
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    try {
      if (
        typeof window !== 'undefined' &&
        window.EKOPUNCAK_DESKTOP &&
        typeof window.EKOPUNCAK_DESKTOP.openMeetingUrl === 'function'
      ) {
        window.EKOPUNCAK_DESKTOP.openMeetingUrl(check.url).catch(() => {
          try {
            window.open(check.url, '_blank', 'noopener,noreferrer');
          } catch (e) {}
        });
        return { ok: true, url: check.url, via: 'desktop-ipc' };
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        window.open(check.url, '_blank', 'noopener,noreferrer');
        return { ok: true, url: check.url, via: 'window-open' };
      }
    } catch (e) {
      return { ok: false, error: 'Gagal membuka jendela rapat.' };
    }
    return { ok: true, url: check.url, via: 'noop' };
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
        message: 'Tabel Kelas Live belum tersedia di Supabase. Jalankan migrasi supabase/migration_v151_class_live.sql terlebih dahulu.',
      };
    }
    if (code === '23505' || /duplicate key|unique constraint/i.test(msg)) {
      return {
        code: 'ALREADY_LIVE',
        message: 'Sudah ada sesi Kelas Live aktif di kelas ini. Akhiri sesi sebelumnya terlebih dahulu.',
      };
    }
    if (code === '42501' || code === 'PGRST301' || /row-level security|permission denied|violates row-level/i.test(msg)) {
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

  // CSV formula-injection safe escaping (neutralizes leading =, +, -, @, tab, CR)
  function csvCellSafe(val) {
    let s = String(val ?? '').replace(/\u0000/g, '');
    if (/^[=+\-@\t\r]/.test(s)) {
      s = `'${s}`;
    }
    if (/[",\r\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function formatDateTimeForCsv(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    try {
      return d.toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
    } catch (e) {
      return d.toISOString();
    }
  }

  function buildAttendanceCsv({ classObj = {}, session = {}, attendance = [], roster = [] } = {}) {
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
          formatDateTimeForCsv(row.joined_at),
          formatDateTimeForCsv(row.last_clicked_at || row.joined_at),
          'Hadir',
        ]
          .map(csvCellSafe)
          .join(',')
      );
    });

    // Tambahkan siswa terdaftar yang belum hadir agar rekap absen kelas utuh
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

  function exportAttendanceCsv({ classObj = {}, session = {}, attendance = [], roster = [] } = {}) {
    const csv = buildAttendanceCsv({ classObj, session, attendance, roster });
    const safeClass = String(classObj.name || 'Kelas').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const safeTitle = String(session.title || 'Sesi_Live').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const dateTag = String(session.started_at || new Date().toISOString()).slice(0, 10);
    const filename = `Absensi_Live_${safeClass}_${safeTitle}_${dateTag}.csv`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { ok: true, filename, csv };
  }

  // Database operations
  async function fetchActiveSessionsForClasses(classIds = []) {
    const validIds = Array.from(new Set((Array.isArray(classIds) ? classIds : []).filter(isUuid)));
    if (!validIds.length) return { ok: true, map: new Map(), sessions: [] };
    const cli = await waitForClient(2500);
    if (!cli) return { ok: false, map: new Map(), sessions: [], errorCode: 'OFFLINE' };
    try {
      const { data, error } = await cli
        .from(TABLE_SESSIONS)
        .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
        .in('class_id', validIds)
        .eq('status', 'live');
      if (error) {
        const cls = classifyError(error);
        return { ok: false, map: new Map(), sessions: [], error: cls.message, errorCode: cls.code };
      }
      const list = Array.isArray(data) ? data : [];
      const map = new Map();
      list.forEach((s) => {
        if (s && s.class_id) map.set(String(s.class_id), s);
      });
      return { ok: true, map, sessions: list };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, map: new Map(), sessions: [], error: cls.message, errorCode: cls.code };
    }
  }

  async function fetchActiveSession(classId) {
    if (!isUuid(classId)) return { ok: true, session: null };
    const cli = await waitForClient(3000);
    if (!cli) return { ok: false, session: null, error: 'Tidak tersambung ke Supabase.', errorCode: 'OFFLINE' };
    try {
      const { data, error } = await cli
        .from(TABLE_SESSIONS)
        .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
        .eq('class_id', classId)
        .eq('status', 'live')
        .order('started_at', { ascending: false })
        .limit(1);
      if (error) {
        const cls = classifyError(error);
        return { ok: false, session: null, error: cls.message, errorCode: cls.code };
      }
      const row = Array.isArray(data) && data.length ? data[0] : null;
      return { ok: true, session: row };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, session: null, error: cls.message, errorCode: cls.code };
    }
  }

  async function fetchSessionHistory(classId, { limit = HISTORY_LIMIT, includeCounts = false } = {}) {
    if (!isUuid(classId)) return { ok: true, sessions: [] };
    const cli = await waitForClient(3000);
    if (!cli) return { ok: false, sessions: [], error: 'Tidak tersambung ke Supabase.', errorCode: 'OFFLINE' };
    const safeLimit = Math.max(1, Math.min(20, Number(limit) || HISTORY_LIMIT));
    try {
      const { data, error } = await cli
        .from(TABLE_SESSIONS)
        .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
        .eq('class_id', classId)
        .eq('status', 'ended')
        .order('started_at', { ascending: false })
        .limit(safeLimit);

      if (error) {
        const cls = classifyError(error);
        return { ok: false, sessions: [], error: cls.message, errorCode: cls.code };
      }

      const list = Array.isArray(data) ? data : [];
      if (!includeCounts || !list.length) {
        return { ok: true, sessions: list.map((s) => ({ ...s, attendance_count: 0 })) };
      }

      const countMap = new Map();
      try {
        const { data: attRows } = await cli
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
      const cls = classifyError(err);
      return { ok: false, sessions: [], error: cls.message, errorCode: cls.code };
    }
  }

  async function startLiveSession({ classId, teacherId, title, provider = '', meetingUrl = '' } = {}) {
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

    const resolvedProvider = PROVIDERS[provider] ? provider : urlCheck.provider;
    if (!isUuid(classId) || !isUuid(teacherId)) {
      return {
        ok: false,
        error: 'Sesi cloud Guru diperlukan untuk memulai Kelas Live.',
        errorCode: 'VALIDATION',
      };
    }

    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };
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
      const { data, error } = await cli
        .from(TABLE_SESSIONS)
        .insert(payload)
        .select('id, class_id, teacher_id, title, provider, meeting_url, status, started_at, ended_at, created_at')
        .single();

      if (error) {
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, session: data };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function endLiveSession(sessionId, teacherId) {
    if (!isUuid(sessionId)) {
      return { ok: false, error: 'ID sesi tidak valid.', errorCode: 'VALIDATION' };
    }
    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };
    }
    try {
      let qb = cli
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
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, session: data };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function recordAttendance({ sessionId, classId = '', studentId = '' } = {}) {
    if (!isUuid(sessionId)) {
      return { ok: false, error: 'ID sesi live tidak valid.', errorCode: 'VALIDATION' };
    }
    const cli = await waitForClient(3000);
    if (!cli) {
      return { ok: false, error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };
    }

    // Prioritaskan RPC SECURITY DEFINER `record_live_attendance` agar idempotent & menjaga `joined_at` asli
    if (typeof cli.rpc === 'function') {
      try {
        const { data, error } = await cli.rpc('record_live_attendance', {
          p_session_id: sessionId,
        });
        if (!error && data && typeof data === 'object') {
          if (data.ok && data.attendance) {
            return { ok: true, attendance: data.attendance };
          }
          if (data.ok === false) {
            return { ok: false, error: data.error || 'Gagal mencatat kehadiran.', errorCode: 'RLS_DENIED' };
          }
        }
        if (error && !/function .* does not exist|PGRST202/i.test(String(error.message || error.code || ''))) {
          const cls = classifyError(error);
          return { ok: false, error: cls.message, errorCode: cls.code };
        }
      } catch (e) {}
    }

    // Fallback upsert langsung (dilindungi RLS INSERT/UPDATE)
    if (!isUuid(classId) || !isUuid(studentId)) {
      return { ok: false, error: 'Data siswa atau kelas tidak valid.', errorCode: 'VALIDATION' };
    }
    try {
      const nowIso = new Date().toISOString();
      const { data: existing } = await cli
        .from(TABLE_ATTENDANCE)
        .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
        .eq('session_id', sessionId)
        .eq('student_id', studentId)
        .maybeSingle();

      if (existing && existing.id) {
        const { data, error } = await cli
          .from(TABLE_ATTENDANCE)
          .update({ last_clicked_at: nowIso })
          .eq('id', existing.id)
          .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
          .single();
        if (error) {
          const cls = classifyError(error);
          return { ok: false, error: cls.message, errorCode: cls.code };
        }
        return { ok: true, attendance: data || { ...existing, last_clicked_at: nowIso } };
      }

      const { data, error } = await cli
        .from(TABLE_ATTENDANCE)
        .insert({
          session_id: sessionId,
          class_id: classId,
          student_id: studentId,
          joined_at: nowIso,
          last_clicked_at: nowIso,
        })
        .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
        .single();
      if (error) {
        const cls = classifyError(error);
        return { ok: false, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, attendance: data };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, error: cls.message, errorCode: cls.code };
    }
  }

  async function fetchMyAttendance(sessionId, studentId) {
    if (!isUuid(sessionId) || !isUuid(studentId)) return { ok: true, attendance: null };
    const cli = await waitForClient(2500);
    if (!cli) return { ok: false, attendance: null, errorCode: 'OFFLINE' };
    try {
      const { data, error } = await cli
        .from(TABLE_ATTENDANCE)
        .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
        .eq('session_id', sessionId)
        .eq('student_id', studentId)
        .maybeSingle();
      if (error) {
        const cls = classifyError(error);
        return { ok: false, attendance: null, error: cls.message, errorCode: cls.code };
      }
      return { ok: true, attendance: data || null };
    } catch (err) {
      const cls = classifyError(err);
      return { ok: false, attendance: null, error: cls.message, errorCode: cls.code };
    }
  }

  async function fetchSessionAttendance(sessionId, fallbackRoster = []) {
    if (!isUuid(sessionId)) return { ok: true, attendance: [] };
    const cli = await waitForClient(3000);
    if (!cli) return { ok: false, attendance: [], error: 'Koneksi Supabase tidak tersedia.', errorCode: 'OFFLINE' };

    // Prioritaskan RPC non-PII `get_class_live_attendance`
    if (typeof cli.rpc === 'function') {
      try {
        const { data, error } = await cli.rpc('get_class_live_attendance', {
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
          const cls = classifyError(error);
          return { ok: false, attendance: [], error: cls.message, errorCode: cls.code };
        }
      } catch (e) {}
    }

    // Fallback query langsung + enrichment dari roster kelas
    try {
      const { data, error } = await cli
        .from(TABLE_ATTENDANCE)
        .select('id, session_id, class_id, student_id, joined_at, last_clicked_at')
        .eq('session_id', sessionId)
        .order('joined_at', { ascending: true });
      if (error) {
        const cls = classifyError(error);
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
      const cls = classifyError(err);
      return { ok: false, attendance: [], error: cls.message, errorCode: cls.code };
    }
  }

  // Supabase Realtime Channel Registry (100% leak-free)
  function registerManagedChannel(topicPrefix, configureFn, onStatus) {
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
      const topic = `${topicPrefix}-${channelSeq}`;
      try {
        const builder = cli.channel(topic);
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

  /**
   * Berlangganan Realtime untuk 1 kelas (perubahan sesi live & kehadiran siswa real-time).
   */
  function subscribeClassLive(classId, { onSessionChange, onAttendanceChange, onStatus } = {}) {
    if (!isUuid(classId)) return () => {};
    return registerManagedChannel(
      `ekopuncak-class-live-${classId}`,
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
                } catch (e) {
                  console.error('[classLive] onSessionChange error:', e);
                }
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
                } catch (e) {
                  console.error('[classLive] onAttendanceChange error:', e);
                }
              }
            }
          );
      },
      onStatus
    );
  }

  /**
   * Berlangganan Realtime ringan untuk status LIVE pada sekumpulan kartu kelas
   * (misal banner & badge LIVE merah di Ruang Belajar Siswa atau Kelola Kelas Guru).
   */
  function subscribeClassesLiveOverview(classIds = [], { onSessionChange, onStatus } = {}) {
    const validIds = Array.from(new Set((Array.isArray(classIds) ? classIds : []).filter(isUuid)));
    if (!validIds.length) return () => {};
    const idSet = new Set(validIds);

    return registerManagedChannel(
      'ekopuncak-classes-live-overview',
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
              } catch (e) {
                console.error('[classLive] overview onSessionChange error:', e);
              }
            }
          }
        );
      },
      onStatus
    );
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

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', cleanupAllChannels);
    window.addEventListener('beforeunload', cleanupAllChannels);
  }

  EK.classLiveService = {
    PROVIDERS,
    MAX_TITLE_CHARS,
    MAX_URL_CHARS,
    HISTORY_LIMIT,
    isUuid,
    validateMeetingUrl,
    detectProviderFromUrl,
    getProviderMeta,
    openMeetingUrl,
    csvCellSafe,
    buildAttendanceCsv,
    exportAttendanceCsv,
    fetchActiveSessionsForClasses,
    fetchActiveSession,
    fetchSessionHistory,
    startLiveSession,
    endLiveSession,
    recordAttendance,
    fetchMyAttendance,
    fetchSessionAttendance,
    subscribeClassLive,
    subscribeClassesLiveOverview,
    cleanupAllChannels,
    getActiveChannelCount,
  };
})();
