// Teacher Portal & Student Class Integration Service (Web)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CFG = EK.SUPABASE_CONFIG || {};
  const T = CFG.TABLES || {};

  const LS_KEY = 'ekopuncak_teacher_portal_local_v1';
  const NUPTK_LOCAL_KEY = 'ekopuncak_teacher_nuptk_registry_v1';

  function getActiveUidForCache() {
    try {
      const storeUid = EK.store && typeof EK.store.get === 'function' ? EK.store.get()?.user?.id : '';
      if (storeUid) return String(storeUid).trim();
      const sess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
      return String((sess && sess.user && sess.user.id) || (sess && sess.userId) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function getScopedLocalDbKey() {
    const uid = getActiveUidForCache();
    return uid ? `${LS_KEY}_${uid}` : LS_KEY;
  }

  const readJson = (k, fb) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  };
  const writeJson = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  };

  function getLocalDb() {
    const db = readJson(getScopedLocalDbKey(), null);
    if (db && typeof db === 'object') {
      return {
        classes: Array.isArray(db.classes) ? db.classes : [],
        members: Array.isArray(db.members) ? db.members : [],
        assignments: Array.isArray(db.assignments) ? db.assignments : [],
        submissions: Array.isArray(db.submissions) ? db.submissions : [],
        examSessions: Array.isArray(db.examSessions) ? db.examSessions : [],
        announcements: Array.isArray(db.announcements) ? db.announcements : [],
        profiles: db.profiles && typeof db.profiles === 'object' ? db.profiles : {},
      };
    }
    return { classes: [], members: [], assignments: [], submissions: [], examSessions: [], announcements: [], profiles: {} };
  }

  function saveLocalDb(db) {
    if (EK._sessionFrozen) return;
    writeJson(getScopedLocalDbKey(), db);
  }

  // Validasi & Utilitas NUPTK (16 digit) & NIP / NI PPPK (18 digit)
  const getValidator = () => EK.teacherIdentityValidator || null;

  function cleanNuptk(raw) {
    const v = getValidator();
    return v ? v.cleanNuptk(raw) : String(raw || '').replace(/\D/g, '').slice(0, 16);
  }

  function formatNuptk(raw) {
    const v = getValidator();
    if (v) return v.formatNuptk(raw);
    const digits = cleanNuptk(raw);
    return digits.replace(/(\d{4})(?=\d)/g, '$1-');
  }

  function validateNuptk(raw) {
    const v = getValidator();
    if (v) return v.validateNuptk(raw);
    const digits = cleanNuptk(raw);
    if (!digits) return { ok: false, clean: '', error: 'NUPTK wajib diisi (tepat 16 digit angka).' };
    if (digits.length !== 16) {
      return { ok: false, clean: digits, error: `NUPTK harus tepat 16 digit angka (saat ini ${digits.length} digit).` };
    }
    return { ok: true, clean: digits, formatted: formatNuptk(digits), badge: '✓ Format NUPTK Valid' };
  }

  function cleanNip(raw) {
    const v = getValidator();
    return v ? v.cleanNip(raw) : String(raw || '').replace(/\D/g, '').slice(0, 18);
  }

  function formatNip(raw) {
    const v = getValidator();
    if (v) return v.formatNip(raw);
    const d = cleanNip(raw);
    if (d.length <= 8) return d;
    if (d.length <= 14) return `${d.slice(0, 8)} ${d.slice(8)}`;
    if (d.length <= 15) return `${d.slice(0, 8)} ${d.slice(8, 14)} ${d.slice(14)}`;
    return `${d.slice(0, 8)} ${d.slice(8, 14)} ${d.slice(14, 15)} ${d.slice(15, 18)}`;
  }

  function validateNip(raw) {
    const v = getValidator();
    if (v) return v.validateNipOrNiPppk(raw);
    const digits = cleanNip(raw);
    if (!digits) return { ok: false, clean: '', error: 'NIP / NI PPPK wajib diisi (tepat 18 digit angka).' };
    if (digits.length !== 18) {
      return { ok: false, clean: digits, error: `NIP / NI PPPK harus tepat 18 digit angka (saat ini ${digits.length} digit).` };
    }
    return { ok: true, clean: digits, formatted: formatNip(digits), asnType: 'PNS' };
  }

  function validateTeacherIdentities({ nuptk = '', nip = '' } = {}) {
    const v = getValidator();
    if (v) return v.validateTeacherIdentities({ nuptk, nip });
    const cNuptk = String(nuptk || '').replace(/\D/g, '');
    const cNip = String(nip || '').replace(/\D/g, '');
    if (!cNuptk && !cNip) {
      return { ok: false, field: 'both', nuptk: null, nip: null, error: 'Masukkan minimal NUPTK (16 digit) atau NIP/NI PPPK (18 digit).' };
    }
    if (cNuptk && cNuptk.length !== 16) return { ok: false, field: 'nuptk', nuptk: cNuptk, nip: cNip || null, error: `NUPTK harus tepat 16 digit angka (saat ini ${cNuptk.length} digit).` };
    if (cNip && cNip.length !== 18) return { ok: false, field: 'nip', nuptk: cNuptk || null, nip: cNip, error: `NIP / NI PPPK harus tepat 18 digit angka (saat ini ${cNip.length} digit).` };
    return { ok: true, nuptk: cNuptk || null, nip: cNip || null, asnType: cNip ? 'PNS' : 'Non-ASN' };
  }

  function classifyTeacherEmail(email) {
    const v = getValidator();
    if (v) return v.classifyTeacherEmail(email);
    const clean = String(email || '').trim().toLowerCase();
    return { ok: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean), isOfficialTeacherEmail: false, isStudentBelajarId: false };
  }

  function resolveTeacherVerification({ email = '' } = {}) {
    const v = getValidator();
    if (v) return v.resolveTeacherVerification({ email });
    return { verificationStatus: 'pending', verificationMethod: null };
  }

  function recommendPasFotoBg(birthYear) {
    const y = parseInt(String(birthYear || '').replace(/\D/g, ''), 10);
    if (!y || y < 1940 || y > 2010) return 'blue';
    return y % 2 === 1 ? 'red' : 'blue';
  }

  function generateJoinCode() {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'EKO';
    for (let i = 0; i < 3; i += 1) {
      out += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return out;
  }

  function uuidLike() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getClient() {
    return EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
  }

  async function callRpc(fnName, params = {}) {
    const cli = getClient();
    if (cli && typeof cli.rpc === 'function') {
      const { data, error } = await cli.rpc(fnName, params);
      if (error) throw error;
      return data;
    }
    // Fallback REST RPC
    const sess = EK.db && EK.db.getSession ? EK.db.getSession() : null;
    const token = (sess && sess.accessToken) || CFG.SUPABASE_ANON_KEY;
    const res = await fetch(`${CFG.SUPABASE_REST_URL}rpc/${fnName}`, {
      method: 'POST',
      headers: {
        apikey: CFG.SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    const text = await res.text();
    let json = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch (e) {
        json = null;
      }
    }
    if (!res.ok) throw new Error((json && json.message) || res.statusText || 'RPC error');
    return json;
  }

  // Identity Registry (NUPTK 16 / NIP 18 — Cloud RPC + Local Fallback)
  function registerLocalIdentity({ nuptk = '', nip = '', email = '', profile = {} } = {}) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail) return;
    const cNuptk = String(nuptk || '').replace(/\D/g, '');
    const cNip = String(nip || '').replace(/\D/g, '');
    const reg = readJson(NUPTK_LOCAL_KEY, {});
    const entry = {
      email: cleanEmail,
      name: profile.name || profile.fullName || '',
      school: profile.school || profile.schoolName || '',
      savedAt: Date.now(),
    };
    if (cNuptk.length === 16) reg[cNuptk] = entry;
    if (cNip.length === 18) reg[cNip] = entry;
    writeJson(NUPTK_LOCAL_KEY, reg);
  }

  function registerLocalNuptk(nuptk, email, profile = {}) {
    registerLocalIdentity({ nuptk, email, profile });
  }

  async function checkTeacherIdentityAvailable({ nuptk = null, nip = null, excludeUserId = null } = {}) {
    const check = validateTeacherIdentities({ nuptk: nuptk || '', nip: nip || '' });
    if (!check.ok) return { ok: false, available: false, field: check.field, error: check.error };
    try {
      const res = await callRpc('check_teacher_identity_available', {
        p_nuptk: check.nuptk,
        p_nip: check.nip,
        p_exclude_user_id: excludeUserId ? String(excludeUserId) : null,
      });
      if (res && typeof res === 'object' && 'available' in res) {
        return res;
      }
    } catch (e) {
      // Fallback ke RPC lama jika hanya NUPTK yang diisi
      if (check.nuptk && !excludeUserId) {
        try {
          const avail = await callRpc('check_nuptk_available', { p_nuptk: check.nuptk });
          if (avail === false) {
            return { ok: true, available: false, field: 'nuptk', error: 'NUPTK ini sudah terdaftar di Portal Guru EkoPuncak.' };
          }
        } catch (e2) {}
      }
    }
    return { ok: true, available: true };
  }

  async function checkNuptkAvailable(rawNuptk) {
    const check = validateNuptk(rawNuptk);
    if (!check.ok) return { ok: false, available: false, error: check.error };
    return checkTeacherIdentityAvailable({ nuptk: check.clean });
  }

  async function lookupTeacherEmailByIdentity(rawIdentifier) {
    const clean = String(rawIdentifier || '').replace(/\D/g, '');
    if (clean.length !== 16 && clean.length !== 18) {
      return { ok: false, error: 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.' };
    }
    const label = clean.length === 18 ? 'NIP / NI PPPK' : 'NUPTK';
    try {
      const res = await callRpc('lookup_teacher_email_by_identity', { p_identifier: clean });
      if (res && res.ok && res.email) {
        return { ok: true, email: String(res.email).trim().toLowerCase(), matchedBy: res.matched_by || (clean.length === 18 ? 'nip' : 'nuptk') };
      }
      if (res && res.error) {
        const localEntry = readJson(NUPTK_LOCAL_KEY, {})[clean];
        if (localEntry && localEntry.email) return { ok: true, email: localEntry.email, local: true };
        return { ok: false, error: res.error };
      }
    } catch (e) {
      // Fallback ke RPC lama khusus NUPTK 16 digit bila fungsi baru belum dijalankan di DB
      if (clean.length === 16) {
        try {
          const legacyRes = await callRpc('lookup_teacher_email_by_nuptk', { p_nuptk: clean });
          if (legacyRes && legacyRes.ok && legacyRes.email) {
            return { ok: true, email: String(legacyRes.email).trim().toLowerCase(), matchedBy: 'nuptk' };
          }
        } catch (e2) {}
      }
      const localEntry = readJson(NUPTK_LOCAL_KEY, {})[clean];
      if (localEntry && localEntry.email) return { ok: true, email: localEntry.email, local: true };
    }
    return { ok: false, error: `${label} tidak ditemukan pada akun Portal Guru EkoPuncak.` };
  }

  async function lookupTeacherEmailByNuptk(rawNuptk) {
    return lookupTeacherEmailByIdentity(rawNuptk);
  }

  // Upsert / Update Profil Guru (Selaras Skema Asli public.profiles)
  async function updateTeacherProfile(userId, patch = {}) {
    if (!userId) return { ok: false, error: 'User ID kosong.' };
    const cleanPatch = { role: 'teacher' };
    if (patch.email !== undefined) {
      cleanPatch.email = String(patch.email || '').trim().toLowerCase();
    }
    if (patch.full_name !== undefined || patch.name !== undefined) {
      cleanPatch.full_name = String(patch.full_name ?? patch.name ?? '').trim();
    }
    if (patch.school !== undefined || patch.school_name !== undefined) {
      const rawSch = String(patch.school ?? patch.school_name ?? '').trim();
      const po = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);
      cleanPatch.school = po && typeof po.normalizeSchoolName === 'function' ? po.normalizeSchoolName(rawSch) : rawSch;
    }
    if (patch.profile_completed === true || patch.profileCompleted === true) {
      cleanPatch.profile_completed = true;
    }
    if (patch.grade !== undefined) {
      const g = Number(patch.grade);
      if ([10, 11, 12].includes(g)) cleanPatch.grade = g;
    }
    if (patch.xp_total !== undefined) {
      cleanPatch.xp_total = Math.max(0, Number(patch.xp_total) || 0);
    }
    if (patch.nip !== undefined) {
      const cNip = String(patch.nip || '').replace(/\D/g, '');
      cleanPatch.nip = cNip.length === 18 ? cNip : null;
    }
    if (patch.subject_focus !== undefined) cleanPatch.subject_focus = String(patch.subject_focus || 'Ekonomi SMA').trim();
    if (patch.teacher_avatar_bg !== undefined) {
      cleanPatch.teacher_avatar_bg = patch.teacher_avatar_bg === 'red' ? 'red' : 'blue';
    }
    if (patch.avatar_url !== undefined) {
      cleanPatch.avatar_url = String(patch.avatar_url || '');
    }
    if (patch.avatar_config !== undefined && patch.avatar_config && typeof patch.avatar_config === 'object') {
      const { history, ...compactCfg } = patch.avatar_config;
      cleanPatch.avatar_config = compactCfg;
    } else if (patch.avatar_meta && typeof patch.avatar_meta === 'object') {
      const baseCfg = patch.avatar_meta.avatarConfig && typeof patch.avatar_meta.avatarConfig === 'object'
        ? patch.avatar_meta.avatarConfig
        : {};
      const { history, ...compactCfg } = baseCfg;
      cleanPatch.avatar_config = {
        ...compactCfg,
        type: patch.avatar_meta.avatarType || compactCfg.type || 'initial',
        initials: patch.avatar_meta.avatarInitials || compactCfg.initials || '',
        initialColor: patch.avatar_meta.avatarColor || compactCfg.initialColor || '#059669',
      };
    }
    if (patch.nuptk !== undefined) {
      const cNuptk = String(patch.nuptk || '').replace(/\D/g, '');
      cleanPatch.nuptk = cNuptk.length === 16 ? cNuptk : null;
    }
    if (patch.verification_status !== undefined) {
      cleanPatch.verification_status = patch.verification_status === 'verified' ? 'verified' : 'pending';
    }
    if (patch.verification_method !== undefined) {
      const m = patch.verification_method;
      cleanPatch.verification_method = ['belajar_id', 'school_code', 'manual_admin'].includes(m) ? m : null;
    }
    if (patch.teacher_asn_type !== undefined) {
      const a = patch.teacher_asn_type;
      cleanPatch.teacher_asn_type = ['PNS', 'PPPK', 'Non-ASN'].includes(a) ? a : null;
    }

    const ldb = getLocalDb();
    ldb.profiles[userId] = { ...(ldb.profiles[userId] || {}), ...cleanPatch, id: userId, role: 'teacher' };
    saveLocalDb(ldb);

    let lastErr = null;
    try {
      if (EK._sessionFrozen) {
        return { ok: false, blocked: true, cloud: false, error: 'SESSION_FROZEN' };
      }
      const cli = getClient();
      if (cli) {
        if (cli.auth && typeof cli.auth.getSession === 'function') {
          const { data: sessData } = await cli.auth.getSession();
          const authUid = String(sessData?.session?.user?.id || '').trim();
          if (!authUid || authUid !== String(userId).trim()) {
            console.warn('[EkoPuncak TeacherService] Menolak updateTeacherProfile: userId tidak cocok dengan session.user.id aktif.', {
              userId,
              authUid,
            });
            return { ok: false, blocked: true, cloud: false, error: 'AUTH_USER_MISMATCH' };
          }
        }
        const safePatch = { ...cleanPatch };
        delete safePatch.role;
        delete safePatch.verification_status;
        delete safePatch.verification_method;
        const upsertRow = { id: userId, ...cleanPatch, updated_at: new Date().toISOString() };
        const { data: updRows, error: updErrFirst } = await cli
          .from(T.profiles || 'profiles')
          .update({ ...safePatch, updated_at: new Date().toISOString() })
          .eq('id', userId)
          .select('id');
        if (!updErrFirst && Array.isArray(updRows) && updRows.length > 0) return { ok: true, cloud: true };
        lastErr = updErrFirst;

        if (!updErrFirst && (!Array.isArray(updRows) || updRows.length === 0)) {
          const { error } = await cli.from(T.profiles || 'profiles').upsert(upsertRow, { onConflict: 'id' });
          if (!error) return { ok: true, cloud: true };
          lastErr = error;
          console.error('[EkoPuncak TeacherService] upsert public.profiles gagal:', error.code || '', error.message || error, upsertRow);
        } else if (updErrFirst) {
          console.error('[EkoPuncak TeacherService] update public.profiles gagal:', updErrFirst.code || '', updErrFirst.message || updErrFirst);
        }

        // Fallback minimal bila kolom tambahan guru belum dimigrasi di DB
        if (lastErr && (lastErr.code === 'PGRST204' || lastErr.code === '42703' || /column|schema cache/i.test(String(lastErr.message || '')))) {
          const minimalRow = {
            ...(safePatch.email !== undefined ? { email: safePatch.email } : {}),
            ...(safePatch.full_name !== undefined ? { full_name: safePatch.full_name } : {}),
            ...(safePatch.school !== undefined ? { school: safePatch.school } : {}),
            updated_at: new Date().toISOString(),
          };
          const { error: minErr } = await cli.from(T.profiles || 'profiles').update(minimalRow).eq('id', userId);
          if (!minErr) return { ok: true, cloud: true, partial: true };
          lastErr = minErr;
          console.error('[EkoPuncak TeacherService] fallback minimal update public.profiles gagal:', minErr.code || '', minErr.message || minErr);
        }
      } else {
        console.error('[EkoPuncak TeacherService] Supabase client belum siap saat updateTeacherProfile.');
      }
    } catch (e) {
      lastErr = e;
      console.error('[EkoPuncak TeacherService] Exception saat updateTeacherProfile:', e && (e.message || e));
    }
    return { ok: true, cloud: false, error: lastErr ? (lastErr.message || String(lastErr)) : 'Supabase client offline' };
  }

  // Classes & student rosters
  async function listTeacherClasses(teacherId) {
    if (!teacherId) return [];
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        const { data, error } = await cli
          .from(T.classes || 'classes')
          .select('*')
          .eq('teacher_id', teacherId)
          .eq('is_archived', false)
          .order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          // Gabungkan ke cache lokal
          const cloudIds = new Set(data.map((c) => c.id));
          const otherLocal = ldb.classes.filter((c) => c.teacher_id !== teacherId && !cloudIds.has(c.id));
          ldb.classes = [...data, ...otherLocal];
          saveLocalDb(ldb);
          return data;
        }
      }
    } catch (e) {}
    return ldb.classes.filter((c) => c.teacher_id === teacherId && !c.is_archived);
  }

  async function createClass({ teacherId, name, grade, academicYear = '2026/2027' }) {
    const cleanName = String(name || '').trim();
    const cleanGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
    if (!teacherId || !cleanName) return { ok: false, error: 'Nama kelas/rombel wajib diisi.' };

    const newRow = {
      id: uuidLike(),
      teacher_id: teacherId,
      name: cleanName,
      grade: cleanGrade,
      join_code: generateJoinCode(),
      academic_year: String(academicYear || '2026/2027').trim(),
      is_archived: false,
      created_at: new Date().toISOString(),
    };

    try {
      const cli = getClient();
      if (cli) {
        const { data, error } = await cli
          .from(T.classes || 'classes')
          .insert({
            teacher_id: teacherId,
            name: cleanName,
            grade: cleanGrade,
            join_code: newRow.join_code,
            academic_year: newRow.academic_year,
          })
          .select()
          .single();
        if (!error && data) {
          const ldb = getLocalDb();
          ldb.classes = [data, ...ldb.classes.filter((c) => c.id !== data.id)];
          saveLocalDb(ldb);
          return { ok: true, data, cloud: true };
        }
      }
    } catch (e) {}

    const ldb = getLocalDb();
    ldb.classes.unshift(newRow);
    saveLocalDb(ldb);
    return { ok: true, data: newRow, cloud: false };
  }

  async function archiveClass(classId, teacherId) {
    if (!classId) return { ok: false };
    try {
      const cli = getClient();
      if (cli) {
        const { error } = await cli
          .from(T.classes || 'classes')
          .update({ is_archived: true })
          .eq('id', classId)
          .eq('teacher_id', teacherId);
        if (!error) {
          const ldb = getLocalDb();
          ldb.classes = ldb.classes.map((c) => (c.id === classId ? { ...c, is_archived: true } : c));
          saveLocalDb(ldb);
          return { ok: true, cloud: true };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.classes = ldb.classes.map((c) => (c.id === classId ? { ...c, is_archived: true } : c));
    saveLocalDb(ldb);
    return { ok: true, cloud: false };
  }

  function countMountainsConquered(expProg) {
    if (!expProg || typeof expProg !== 'object') return 0;
    const exp = EK.mountainsExpedition || null;
    if (exp && typeof exp.summarizeExpedition === 'function') {
      return Number(exp.summarizeExpedition(expProg).conqueredCount) || 0;
    }
    const bag = expProg.mountains && typeof expProg.mountains === 'object' ? expProg.mountains : expProg;
    let count = 0;
    Object.entries(bag).forEach(([k, m]) => {
      if (k === 'unlockedRewards' || k === 'seenStories' || !m || typeof m !== 'object') return;
      if (Number(m.stars) >= 1) count += 1;
    });
    return count;
  }

  function normalizeStudentRosterRow(r) {
    const expProg = r.mountain_expedition_progress || {};
    const xp = Number(r.xp || r.xp_total || 0);
    const league = getLeagueMetaForXp(xp);
    const chapters = r.chapter_quiz_scores && typeof r.chapter_quiz_scores === 'object' ? r.chapter_quiz_scores : {};
    const masteredChapters = Object.values(chapters).filter((c) => Number(c?.score || c?.bestScore || 0) >= 80).length;
    const totalCh = Number(r.grade) === 10 ? 12 : Number(r.grade) === 12 ? 9 : 10;
    const masteryPct = Math.min(100, Math.round((masteredChapters / Math.max(1, totalCh)) * 100));
    return {
      student_id: r.student_id || r.id,
      joined_at: r.joined_at || new Date().toISOString(),
      full_name: r.full_name || r.name || 'Siswa EkoPuncak',
      email: r.email || '',
      school: r.school || '',
      grade: Number(r.grade) || 11,
      xp,
      xp_today: Number(r.xp_today) || 0,
      streak: Number(r.streak || r.streak_days || 0),
      league,
      mountainsConquered: countMountainsConquered(expProg),
      avatar_initials: r.avatar_initials || 'EP',
      avatar_url: r.avatar_url || '',
      avatar_config: r.avatar_config || {},
      completed_videos: Array.isArray(r.completed_videos) ? r.completed_videos : [],
      completed_pdfs: Array.isArray(r.completed_pdfs) ? r.completed_pdfs : [],
      chapter_quiz_scores: chapters,
      question_attempts: r.question_attempts && typeof r.question_attempts === 'object' ? r.question_attempts : {},
      subchapter_results: r.subchapter_results && typeof r.subchapter_results === 'object' ? r.subchapter_results : {},
      mountain_expedition_progress: expProg,
      masteredChapters,
      masteryPct,
      updated_at: r.updated_at || r.joined_at || new Date().toISOString(),
    };
  }

  async function getClassStudentsWithProgress(classId) {
    if (!classId) return [];
    try {
      const res = await callRpc('get_teacher_class_roster_progress', { p_class_id: classId });
      if (res && res.ok && Array.isArray(res.students)) {
        return res.students.map(normalizeStudentRosterRow);
      }
    } catch (e) {}

    // Fallback langsung dari tabel Supabase jika RPC belum terpasang
    try {
      const cli = getClient();
      if (cli) {
        const { data: members } = await cli
          .from(T.classMembers || 'class_members')
          .select('student_id, joined_at')
          .eq('class_id', classId);
        if (Array.isArray(members) && members.length) {
          const ids = members.map((m) => m.student_id);
          const [{ data: profs }, { data: syncs }] = await Promise.all([
            cli.from(T.profiles || 'profiles').select('*').in('id', ids),
            cli.from(T.userSyncState || 'user_sync_state').select('*').in('user_id', ids),
          ]);
          const pMap = new Map((profs || []).map((p) => [String(p.id), p]));
          const uMap = new Map((syncs || []).map((u) => [String(u.user_id), u]));
          return members.map((m) => {
            const p = pMap.get(String(m.student_id)) || {};
            const u = uMap.get(String(m.student_id)) || {};
            return normalizeStudentRosterRow({
              student_id: m.student_id,
              joined_at: m.joined_at,
              full_name: p.full_name || u.full_name || 'Siswa EkoPuncak',
              email: p.email || u.email || '',
              school: p.school || u.school || '',
              grade: u.grade || p.grade || 11,
              xp: Math.max(Number(u.xp_total) || 0, Number(p.xp_total) || 0),
              xp_today: Number(u.xp_today || p.xp_today) || 0,
              streak: Math.max(Number(u.streak_days) || 0, Number(p.streak_days) || 0),
              avatar_initials: (u.avatar_config && u.avatar_config.initials) || (p.avatar_config && p.avatar_config.initials) || 'EP',
              avatar_url: u.avatar_url || p.avatar_url || '',
              avatar_config: u.avatar_config || p.avatar_config || {},
              completed_videos: u.completed_videos || [],
              completed_pdfs: u.completed_pdfs || [],
              chapter_quiz_scores: u.chapter_quiz_scores || {},
              question_attempts: u.question_attempts || {},
              subchapter_results: u.subchapter_results || {},
              mountain_expedition_progress: u.mountain_expedition_progress || (u.study_state && u.study_state.mountainExpeditionProgress) || {},
              updated_at: u.updated_at || p.updated_at || m.joined_at,
            });
          });
        }
      }
    } catch (e) {}

    // Local fallback
    const ldb = getLocalDb();
    return ldb.members
      .filter((m) => m.class_id === classId)
      .map((m) => normalizeStudentRosterRow(m.snapshot || { student_id: m.student_id, joined_at: m.joined_at }));
  }

  async function removeClassMember(classId, studentId) {
    if (!classId || !studentId) return { ok: false };
    try {
      const cli = getClient();
      if (cli) {
        const { error } = await cli
          .from(T.classMembers || 'class_members')
          .delete()
          .eq('class_id', classId)
          .eq('student_id', studentId);
        if (!error) {
          const ldb = getLocalDb();
          ldb.members = ldb.members.filter((m) => !(m.class_id === classId && m.student_id === studentId));
          saveLocalDb(ldb);
          if (EK.monetization && typeof EK.monetization.refresh === 'function') {
            EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
          }
          return { ok: true, cloud: true };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.members = ldb.members.filter((m) => !(m.class_id === classId && m.student_id === studentId));
    saveLocalDb(ldb);
    return { ok: true, cloud: false };
  }

  // Assignments & quiz exams
  async function listClassAssignments({ teacherId, classId } = {}) {
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        let qb = cli.from(T.teacherAssignments || 'teacher_assignments').select('*').order('created_at', { ascending: false });
        if (classId) qb = qb.eq('class_id', classId);
        else if (teacherId) qb = qb.eq('teacher_id', teacherId);
        const { data, error } = await qb;
        if (!error && Array.isArray(data)) {
          const ids = new Set(data.map((a) => a.id));
          ldb.assignments = [...data, ...ldb.assignments.filter((a) => !ids.has(a.id) && (classId ? a.class_id !== classId : a.teacher_id !== teacherId))];
          saveLocalDb(ldb);
          return data;
        }
      }
    } catch (e) {}
    return ldb.assignments.filter((a) => (classId ? a.class_id === classId : !teacherId || a.teacher_id === teacherId));
  }

  function normalizeExamGuardFields(payload = {}) {
    const enabled = Boolean(payload.exam_guard_enabled);
    const rawMax = Number(payload.exam_guard_max_violations);
    const maxViolations = Number.isInteger(rawMax) ? Math.max(1, Math.min(10, rawMax)) : 3;
    const lockAction = payload.exam_guard_lock_action === 'auto_submit' ? 'auto_submit' : 'lock';
    return {
      exam_guard_enabled: enabled,
      exam_guard_max_violations: maxViolations,
      exam_guard_lock_action: lockAction,
      exam_guard_require_app: enabled ? Boolean(payload.exam_guard_require_app) : false,
      exam_guard_shuffle_questions: enabled ? Boolean(payload.exam_guard_shuffle_questions) : false,
      exam_guard_shuffle_options: enabled ? Boolean(payload.exam_guard_shuffle_options) : false,
    };
  }

  async function createAssignment(payload) {
    const eg = normalizeExamGuardFields(payload);
    const rawDuration = Number(payload.duration_minutes);
    if (eg.exam_guard_enabled && (!Number.isFinite(rawDuration) || rawDuration <= 0)) {
      return { ok: false, error: 'Batas durasi (menit) wajib lebih dari 0 saat Mode Ujian Aman aktif.' };
    }
    const row = {
      id: uuidLike(),
      class_id: payload.class_id,
      teacher_id: payload.teacher_id,
      title: String(payload.title || '').trim(),
      description: String(payload.description || '').trim(),
      assignment_type: ['quiz_hots', 'custom_quiz', 'pdf_reading'].includes(payload.assignment_type)
        ? payload.assignment_type
        : 'quiz_hots',
      question_ids: Array.isArray(payload.question_ids) ? payload.question_ids : [],
      custom_questions: Array.isArray(payload.custom_questions) ? payload.custom_questions : [],
      due_at: payload.due_at || null,
      duration_minutes: Math.max(1, Math.min(360, Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : 45)),
      kktp_score: Math.min(100, Math.max(0, Number(payload.kktp_score ?? 80))),
      is_published: payload.is_published !== false,
      ...eg,
      created_at: new Date().toISOString(),
    };
    if (!row.class_id || !row.teacher_id || !row.title) {
      return { ok: false, error: 'Judul tugas dan kelas target wajib diisi.' };
    }
    try {
      const cli = getClient();
      if (cli) {
        const { id, created_at, ...insertPayload } = row;
        const { data, error } = await cli
          .from(T.teacherAssignments || 'teacher_assignments')
          .insert(insertPayload)
          .select()
          .single();
        if (!error && data) {
          const ldb = getLocalDb();
          ldb.assignments = [data, ...ldb.assignments.filter((a) => a.id !== data.id)];
          saveLocalDb(ldb);
          return { ok: true, data, cloud: true };
        }
        if (error && (error.code === 'PGRST204' || error.code === '42703' || /exam_guard|schema cache/i.test(String(error.message || '')))) {
          if (eg.exam_guard_enabled) {
            return {
              ok: false,
              error: 'Kolom Mode Ujian Aman belum terpasang di Supabase. Jalankan migrasi supabase/migrations/20261219_exam_guard_v158.sql terlebih dahulu.',
            };
          }
          const legacyPayload = { ...insertPayload };
          delete legacyPayload.exam_guard_enabled;
          delete legacyPayload.exam_guard_max_violations;
          delete legacyPayload.exam_guard_lock_action;
          delete legacyPayload.exam_guard_require_app;
          delete legacyPayload.exam_guard_shuffle_questions;
          delete legacyPayload.exam_guard_shuffle_options;
          const { data: legData, error: legErr } = await cli
            .from(T.teacherAssignments || 'teacher_assignments')
            .insert(legacyPayload)
            .select()
            .single();
          if (!legErr && legData) {
            const merged = { ...eg, ...legData };
            const ldb = getLocalDb();
            ldb.assignments = [merged, ...ldb.assignments.filter((a) => a.id !== merged.id)];
            saveLocalDb(ldb);
            return { ok: true, data: merged, cloud: true };
          }
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.assignments.unshift(row);
    saveLocalDb(ldb);
    return { ok: true, data: row, cloud: false };
  }

  async function updateAssignment(assignmentId, teacherId, payload) {
    if (!assignmentId || !teacherId) return { ok: false, error: 'ID tugas tidak valid.' };
    const eg = normalizeExamGuardFields(payload);
    const rawDuration = Number(payload.duration_minutes);
    if (eg.exam_guard_enabled && (!Number.isFinite(rawDuration) || rawDuration <= 0)) {
      return { ok: false, error: 'Batas durasi (menit) wajib lebih dari 0 saat Mode Ujian Aman aktif.' };
    }
    const patch = {
      class_id: payload.class_id,
      title: String(payload.title || '').trim(),
      description: String(payload.description || '').trim(),
      assignment_type: ['quiz_hots', 'custom_quiz', 'pdf_reading'].includes(payload.assignment_type)
        ? payload.assignment_type
        : 'quiz_hots',
      question_ids: Array.isArray(payload.question_ids) ? payload.question_ids : [],
      custom_questions: Array.isArray(payload.custom_questions) ? payload.custom_questions : [],
      due_at: payload.due_at || null,
      duration_minutes: Math.max(1, Math.min(360, Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : 45)),
      kktp_score: Math.min(100, Math.max(0, Number(payload.kktp_score ?? 80))),
      is_published: payload.is_published !== false,
      ...eg,
    };
    if (!patch.class_id || !patch.title) {
      return { ok: false, error: 'Judul tugas dan kelas target wajib diisi.' };
    }
    try {
      const cli = getClient();
      if (cli) {
        const { data, error } = await cli
          .from(T.teacherAssignments || 'teacher_assignments')
          .update(patch)
          .eq('id', assignmentId)
          .eq('teacher_id', teacherId)
          .select()
          .single();
        if (!error && data) {
          const ldb = getLocalDb();
          ldb.assignments = ldb.assignments.map((a) => (a.id === assignmentId ? data : a));
          saveLocalDb(ldb);
          return { ok: true, data, cloud: true };
        }
        if (error && (error.code === 'PGRST204' || error.code === '42703' || /exam_guard|schema cache/i.test(String(error.message || '')))) {
          if (eg.exam_guard_enabled) {
            return {
              ok: false,
              error: 'Kolom Mode Ujian Aman belum terpasang di Supabase. Jalankan migrasi supabase/migrations/20261219_exam_guard_v158.sql terlebih dahulu.',
            };
          }
          const legacyPatch = { ...patch };
          delete legacyPatch.exam_guard_enabled;
          delete legacyPatch.exam_guard_max_violations;
          delete legacyPatch.exam_guard_lock_action;
          delete legacyPatch.exam_guard_require_app;
          delete legacyPatch.exam_guard_shuffle_questions;
          delete legacyPatch.exam_guard_shuffle_options;
          const { data: legData, error: legErr } = await cli
            .from(T.teacherAssignments || 'teacher_assignments')
            .update(legacyPatch)
            .eq('id', assignmentId)
            .eq('teacher_id', teacherId)
            .select()
            .single();
          if (!legErr && legData) {
            const merged = { ...eg, ...legData };
            const ldb = getLocalDb();
            ldb.assignments = ldb.assignments.map((a) => (a.id === assignmentId ? merged : a));
            saveLocalDb(ldb);
            return { ok: true, data: merged, cloud: true };
          }
        }
        if (error) return { ok: false, error: error.message || 'Gagal memperbarui tugas.' };
      }
    } catch (e) {}
    const ldb = getLocalDb();
    let updated = null;
    ldb.assignments = ldb.assignments.map((a) => {
      if (a.id !== assignmentId) return a;
      updated = { ...a, ...patch };
      return updated;
    });
    saveLocalDb(ldb);
    return updated ? { ok: true, data: updated, cloud: false } : { ok: false, error: 'Tugas tidak ditemukan.' };
  }

  async function deleteAssignment(assignmentId, teacherId) {
    if (!assignmentId) return { ok: false };
    try {
      const cli = getClient();
      if (cli) {
        const { error } = await cli
          .from(T.teacherAssignments || 'teacher_assignments')
          .delete()
          .eq('id', assignmentId)
          .eq('teacher_id', teacherId);
        if (!error) {
          const ldb = getLocalDb();
          ldb.assignments = ldb.assignments.filter((a) => a.id !== assignmentId);
          saveLocalDb(ldb);
          return { ok: true, cloud: true };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.assignments = ldb.assignments.filter((a) => a.id !== assignmentId);
    saveLocalDb(ldb);
    return { ok: true, cloud: false };
  }

  async function listAssignmentSubmissions(assignmentIds = []) {
    const cleanIds = Array.isArray(assignmentIds) ? assignmentIds.filter(Boolean) : [];
    if (!cleanIds.length) return [];
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        const { data, error } = await cli
          .from(T.assignmentSubmissions || 'assignment_submissions')
          .select('*')
          .in('assignment_id', cleanIds)
          .order('submitted_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          const idSet = new Set(cleanIds);
          ldb.submissions = [...data, ...ldb.submissions.filter((s) => !idSet.has(s.assignment_id))];
          saveLocalDb(ldb);
          return data;
        }
      }
    } catch (e) {}
    const idSet = new Set(cleanIds);
    return ldb.submissions.filter((s) => idSet.has(s.assignment_id));
  }

  // Exam Guard Sessions & Secure RPC Wrappers
  async function listExamGuardSessions(assignmentIds = []) {
    const cleanIds = Array.isArray(assignmentIds) ? assignmentIds.filter(Boolean) : [];
    if (!cleanIds.length) return [];
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        const { data, error } = await cli
          .from(T.examGuardSessions || 'exam_guard_sessions')
          .select('*')
          .in('assignment_id', cleanIds)
          .order('updated_at', { ascending: false });
        if (!error && Array.isArray(data)) {
          const idSet = new Set(cleanIds);
          ldb.examSessions = [...data, ...ldb.examSessions.filter((s) => !idSet.has(s.assignment_id))];
          saveLocalDb(ldb);
          return data;
        }
      }
    } catch (e) {}
    const idSet = new Set(cleanIds);
    return ldb.examSessions.filter((s) => idSet.has(s.assignment_id));
  }

  async function startOrResumeExamSession(assignmentId, platform = 'web') {
    if (!assignmentId) return { ok: false, error: 'ID tugas tidak valid.' };
    try {
      const res = await callRpc('start_or_resume_exam_session', {
        p_assignment_id: assignmentId,
        p_platform: String(platform || 'web'),
      });
      if (res && typeof res === 'object') {
        if (res.session) {
          const ldb = getLocalDb();
          ldb.examSessions = [
            res.session,
            ...ldb.examSessions.filter(
              (s) => !(s.assignment_id === res.session.assignment_id && String(s.student_id) === String(res.session.student_id))
            ),
          ];
          saveLocalDb(ldb);
        }
        return res;
      }
    } catch (e) {
      return {
        ok: false,
        code: 'RPC_ERROR',
        error: (e && e.message) || 'Gagal memulai sesi Mode Ujian Aman di server.',
      };
    }
    return { ok: false, code: 'RPC_ERROR', error: 'Server Mode Ujian Aman tidak merespons.' };
  }

  async function saveExamGuardDraft(assignmentId, draftAnswers = {}) {
    if (!assignmentId) return { ok: false, error: 'ID tugas tidak valid.' };
    try {
      const res = await callRpc('save_exam_guard_draft', {
        p_assignment_id: assignmentId,
        p_draft_answers: draftAnswers && typeof draftAnswers === 'object' ? draftAnswers : {},
      });
      if (res && typeof res === 'object') return res;
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Gagal menyimpan draft jawaban ke server.' };
    }
    return { ok: false, error: 'Tidak dapat menyimpan draft jawaban.' };
  }

  async function recordExamViolation(assignmentId, reason, platform = 'web', draftAnswers = null) {
    if (!assignmentId) return { ok: false, error: 'ID tugas tidak valid.' };
    try {
      const res = await callRpc('record_exam_violation', {
        p_assignment_id: assignmentId,
        p_reason: String(reason || 'left_exam_screen'),
        p_platform: String(platform || 'web'),
        p_draft_answers: draftAnswers && typeof draftAnswers === 'object' ? draftAnswers : null,
      });
      if (res && typeof res === 'object') {
        if (res.session) {
          const ldb = getLocalDb();
          ldb.examSessions = [
            res.session,
            ...ldb.examSessions.filter(
              (s) => !(s.assignment_id === res.session.assignment_id && String(s.student_id) === String(res.session.student_id))
            ),
          ];
          saveLocalDb(ldb);
        }
        return res;
      }
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Gagal mencatat pelanggaran ujian.' };
    }
    return { ok: false, error: 'Tidak dapat mencatat pelanggaran ujian.' };
  }

  async function unlockExamSession({ assignmentId, studentId, extraViolations = 2, extraMinutes = 0 }) {
    if (!assignmentId || !studentId) return { ok: false, error: 'ID tugas dan siswa wajib diisi.' };
    try {
      const res = await callRpc('unlock_exam_session', {
        p_assignment_id: assignmentId,
        p_student_id: studentId,
        p_extra_violations: Math.max(0, Math.min(20, Number(extraViolations) || 0)),
        p_extra_minutes: Math.max(0, Math.min(180, Number(extraMinutes) || 0)),
      });
      if (res && typeof res === 'object') {
        if (res.session) {
          const ldb = getLocalDb();
          ldb.examSessions = [
            res.session,
            ...ldb.examSessions.filter(
              (s) => !(s.assignment_id === res.session.assignment_id && String(s.student_id) === String(res.session.student_id))
            ),
          ];
          saveLocalDb(ldb);
        }
        return res;
      }
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Gagal membuka kunci ujian siswa.' };
    }
    return { ok: false, error: 'Gagal membuka kunci ujian siswa.' };
  }

  // Announcements & material attachments
  async function listClassAnnouncements({ teacherId, classId } = {}) {
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        let qb = cli.from(T.classAnnouncements || 'class_announcements').select('*').order('created_at', { ascending: false });
        if (classId) qb = qb.eq('class_id', classId);
        else if (teacherId) qb = qb.eq('teacher_id', teacherId);
        const { data, error } = await qb;
        if (!error && Array.isArray(data)) {
          const ids = new Set(data.map((a) => a.id));
          ldb.announcements = [...data, ...ldb.announcements.filter((a) => !ids.has(a.id) && (classId ? a.class_id !== classId : a.teacher_id !== teacherId))];
          saveLocalDb(ldb);
          return data;
        }
      }
    } catch (e) {}
    return ldb.announcements.filter((a) => (classId ? a.class_id === classId : !teacherId || a.teacher_id === teacherId));
  }

  const ALLOWED_MATERIAL_MIMES = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ]);
  const ALLOWED_MATERIAL_EXT_RE = /\.(pdf|jpe?g|png|webp)$/i;
  const BLOCKED_MATERIAL_EXT_RE = /\.(svg|svgz|html?|xhtml|xml|js|mjs|cjs|php|exe|sh|bat)$/i;

  function sanitizeAnnouncementAttachmentUrl(rawUrl) {
    const cleaned = String(rawUrl || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
    if (!cleaned) return '';
    if (/^data:application\/pdf;base64,[A-Za-z0-9+/=\s]+$/i.test(cleaned)) return cleaned;
    if (/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(cleaned)) return cleaned;
    if (/^https?:\/\//i.test(cleaned)) {
      try {
        const parsed = new URL(cleaned);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
      } catch (e) {
        return '';
      }
    }
    return '';
  }

  async function uploadClassMaterial(classId, file) {
    if (!file) return { ok: false, error: 'File tidak dipilih.' };
    const origName = String(file.name || '').trim();
    const mime = String(file.type || '').trim().toLowerCase();
    if (BLOCKED_MATERIAL_EXT_RE.test(origName) || /svg|html|javascript|xml/i.test(mime)) {
      return { ok: false, error: 'File SVG/HTML/skrip dilarang demi keamanan. Gunakan PDF, JPG, PNG, atau WEBP.' };
    }
    if ((mime && !ALLOWED_MATERIAL_MIMES.has(mime)) || (origName && !ALLOWED_MATERIAL_EXT_RE.test(origName))) {
      return { ok: false, error: 'Format lampiran hanya mendukung PDF, JPG, PNG, atau WEBP.' };
    }
    if (file.size > 10 * 1024 * 1024) return { ok: false, error: 'Ukuran lampiran maksimal 10 MB.' };
    const safeName = (origName || 'materi.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const safeClassId = String(classId || 'general').replace(/[^a-zA-Z0-9_-]/g, '_');
    const resolvedMime = ALLOWED_MATERIAL_MIMES.has(mime)
      ? mime
      : /\.png$/i.test(safeName) ? 'image/png' : /\.webp$/i.test(safeName) ? 'image/webp' : /\.jpe?g$/i.test(safeName) ? 'image/jpeg' : 'application/pdf';
    const bucket = CFG.CLASS_MATERIALS_BUCKET || 'class-materials';
    const path = `${safeClassId}/${Date.now()}_${safeName}`;
    try {
      const cli = getClient();
      if (cli && cli.storage) {
        const { error } = await cli.storage.from(bucket).upload(path, file, {
          upsert: true,
          contentType: resolvedMime,
          cacheControl: '3600',
        });
        if (!error) {
          const pub = cli.storage.from(bucket).getPublicUrl(path);
          if (pub?.data?.publicUrl) {
            return { ok: true, url: pub.data.publicUrl, name: origName || safeName, cloud: true };
          }
        }
      }
    } catch (e) {}
    // Fallback Data URL untuk file ringan (< 1.5MB) saat offline
    if (file.size <= 1.5 * 1024 * 1024) {
      const dataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => reject(new Error('Gagal membaca lampiran.'));
        r.readAsDataURL(file);
      });
      const safeDataUrl = sanitizeAnnouncementAttachmentUrl(dataUrl);
      if (!safeDataUrl) {
        return { ok: false, error: 'Format konten lampiran tidak valid.' };
      }
      return { ok: true, url: safeDataUrl, name: origName || safeName, cloud: false };
    }
    return { ok: false, error: 'Bucket penyimpanan `class-materials` belum siap di Supabase. Jalankan `supabase_teacher_portal.sql`.' };
  }

  async function createAnnouncement({ class_id, teacher_id, title, body, attachment_url = '', attachment_name = '' }) {
    const rawAttachUrl = String(attachment_url || '').trim();
    const safeAttachUrl = rawAttachUrl ? sanitizeAnnouncementAttachmentUrl(rawAttachUrl) : '';
    if (rawAttachUrl && !safeAttachUrl) {
      return { ok: false, error: 'URL lampiran tidak valid. Gunakan tautan https:// atau unggah file PDF/gambar.' };
    }
    const row = {
      id: uuidLike(),
      class_id,
      teacher_id,
      title: String(title || '').trim(),
      body: String(body || '').trim(),
      attachment_url: safeAttachUrl,
      attachment_name: String(attachment_name || '').trim(),
      created_at: new Date().toISOString(),
    };
    if (!row.class_id || !row.teacher_id || !row.title) {
      return { ok: false, error: 'Kelas dan judul pengumuman wajib diisi.' };
    }
    try {
      const cli = getClient();
      if (cli) {
        const { id, created_at, ...insertPayload } = row;
        const { data, error } = await cli
          .from(T.classAnnouncements || 'class_announcements')
          .insert(insertPayload)
          .select()
          .single();
        if (!error && data) {
          const ldb = getLocalDb();
          ldb.announcements = [data, ...ldb.announcements.filter((a) => a.id !== data.id)];
          saveLocalDb(ldb);
          return { ok: true, data, cloud: true };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.announcements.unshift(row);
    saveLocalDb(ldb);
    return { ok: true, data: row, cloud: false };
  }

  async function deleteAnnouncement(id, teacherId) {
    if (!id) return { ok: false };
    try {
      const cli = getClient();
      if (cli) {
        const { error } = await cli
          .from(T.classAnnouncements || 'class_announcements')
          .delete()
          .eq('id', id)
          .eq('teacher_id', teacherId);
        if (!error) {
          const ldb = getLocalDb();
          ldb.announcements = ldb.announcements.filter((a) => a.id !== id);
          saveLocalDb(ldb);
          return { ok: true, cloud: true };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.announcements = ldb.announcements.filter((a) => a.id !== id);
    saveLocalDb(ldb);
    return { ok: true, cloud: false };
  }

  // Chapter weakness analytics & CSV export
  function resolveChapterTitle(codeOrId) {
    const key = String(codeOrId || '').trim();
    const chapters = (EK.data && Array.isArray(EK.data.CHAPTERS) ? EK.data.CHAPTERS : []);
    const direct = chapters.find((c) => c.id === key || c.code === key || String(c.id).toLowerCase() === key.toLowerCase());
    if (direct) return direct.title;
    // Cocokkan awalan kode HOTS (mis. EKO-XII03 -> Kelas 12) atau subbab
    const clean = key.replace(/^sub[_-]?/i, '').replace(/[_-]+/g, ' ').trim();
    return clean || 'Topik Ekonomi SMA';
  }

  function computeWeakChaptersHeatmap(students = [], grade = 11) {
    const buckets = new Map();
    const bump = (topicKey, title, wrongInc, totalInc) => {
      const cur = buckets.get(topicKey) || { id: topicKey, title, wrong: 0, total: 0 };
      cur.wrong += wrongInc;
      cur.total += totalInc;
      buckets.set(topicKey, cur);
    };

    (students || []).forEach((st) => {
      // Aggregate errors from question_attempts per subchapter/chapter
      const qa = st.question_attempts || {};
      Object.entries(qa).forEach(([groupId, map]) => {
        if (!map || typeof map !== 'object') return;
        let w = 0;
        let t = 0;
        Object.values(map).forEach((entry) => {
          if (!entry || typeof entry !== 'object') return;
          t += 1;
          if (entry.isCorrect === false || entry.correct === false) w += 1;
        });
        if (t > 0) bump(groupId, resolveChapterTitle(groupId), w, t);
      });

      // Include chapter quiz scores below 80 as weaknesses
      const chs = st.chapter_quiz_scores || {};
      Object.entries(chs).forEach(([chId, rec]) => {
        if (!rec || typeof rec !== 'object') return;
        const sc = Number(rec.score ?? rec.bestScore);
        if (!Number.isFinite(sc)) return;
        const approxWrong = Math.round(((100 - Math.min(100, Math.max(0, sc))) / 100) * 5);
        bump(chId, resolveChapterTitle(chId), approxWrong, 5);
      });
    });

    const rows = Array.from(buckets.values())
      .map((b) => ({
        ...b,
        errorRate: b.total > 0 ? Math.round((b.wrong / b.total) * 100) : 0,
      }))
      .filter((b) => b.total > 0)
      .sort((a, b) => b.errorRate - a.errorRate || b.wrong - a.wrong)
      .slice(0, 6);

    if (rows.length > 0) return { hasData: true, items: rows };

    // For new classes with no error history yet, show target chapters at 0%
    const gradeChapters = (EK.data && Array.isArray(EK.data.CHAPTERS) ? EK.data.CHAPTERS : [])
      .filter((c) => Number(c.kelas || c.grade_level) === Number(grade))
      .slice(0, 5);
    return {
      hasData: false,
      items: gradeChapters.map((c) => ({
        id: c.id,
        title: c.title,
        wrong: 0,
        total: 0,
        errorRate: 0,
      })),
    };
  }

  function csvCell(val) {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function buildGradesCsv({ classObj, students = [], assignments = [], submissions = [], examSessions = [] }) {
    const subMap = new Map();
    submissions.forEach((s) => subMap.set(`${s.assignment_id}::${s.student_id}`, s));
    const sessMap = new Map();
    (examSessions || []).forEach((s) => sessMap.set(`${s.assignment_id}::${String(s.student_id)}`, s));

    const guardedAssignments = assignments.filter((a) => Boolean(a.exam_guard_enabled));
    const header = [
      'No',
      'Nama Siswa',
      'Kelas',
      ...assignments.map((a) => `${a.title} (KKTP ${a.kktp_score ?? 80})`),
      'Rata-Rata',
      'Status KKTP',
      'Status Integritas',
      'Jumlah Keluar',
    ];
    const lines = [header.map(csvCell).join(',')];

    const avgKktp = assignments.length
      ? Math.round(assignments.reduce((acc, a) => acc + (Number(a.kktp_score) || 80), 0) / assignments.length)
      : 80;

    students.forEach((st, idx) => {
      let sum = 0;
      let count = 0;
      const scores = assignments.map((a) => {
        const sub = subMap.get(`${a.id}::${st.student_id}`);
        if (!sub) return 'Belum';
        const val = Math.round(Number(sub.score) || 0);
        sum += val;
        count += 1;
        return String(val);
      });
      const avg = count > 0 ? Math.round(sum / count) : '';
      const status = count === 0 ? 'Belum Mengumpulkan' : avg >= avgKktp ? 'Tuntas' : 'Remedial';

      let totalViolations = 0;
      let hasLocked = false;
      let hasAutoSubmit = false;
      let hasAnySession = false;
      let hasAnyGuardedSub = false;
      guardedAssignments.forEach((a) => {
        const sess = sessMap.get(`${a.id}::${String(st.student_id)}`);
        if (sess) {
          hasAnySession = true;
          totalViolations += Math.max(0, Number(sess.violation_count) || 0);
          if (sess.status === 'locked') hasLocked = true;
          if (sess.status === 'auto_submitted') hasAutoSubmit = true;
        }
        if (subMap.has(`${a.id}::${st.student_id}`)) {
          hasAnyGuardedSub = true;
        }
      });

      let integrityStatus = 'Reguler';
      if (guardedAssignments.length > 0) {
        if (hasLocked) integrityStatus = 'Terkunci';
        else if (hasAutoSubmit) integrityStatus = 'Auto-Submit';
        else if (totalViolations > 0) integrityStatus = `Keluar ${totalViolations}x`;
        else if (hasAnySession || hasAnyGuardedSub) integrityStatus = 'Aman';
        else integrityStatus = 'Belum Mulai';
      }

      lines.push(
        [
          idx + 1,
          st.full_name,
          classObj?.name || '',
          ...scores,
          avg === '' ? '-' : avg,
          status,
          integrityStatus,
          totalViolations,
        ]
          .map(csvCell)
          .join(',')
      );
    });

    // UTF-8 BOM agar karakter Indonesia & pemisah kolom rapi saat dibuka di Microsoft Excel / Google Sheets
    return `\uFEFF${lines.join('\r\n')}`;
  }

  function exportGradesCsv({ classObj, students, assignments, submissions, examSessions = [] }) {
    const csv = buildGradesCsv({ classObj, students, assignments, submissions, examSessions });
    const safeName = String(classObj?.name || 'Kelas').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `Rekap_Nilai_${safeName}_${new Date().toISOString().slice(0, 10)}.csv`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { ok: true, filename };
  }

  // Student-side class join, assignments, and announcements
  async function joinClassByCode(rawCode, studentUser = null) {
    const clean = String(rawCode || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (clean.length !== 6) {
      return { ok: false, error: 'Kode kelas harus terdiri dari tepat 6 karakter huruf/angka.' };
    }
    try {
      const res = await callRpc('join_class_by_code', { p_code: clean });
      if (res && res.ok) {
        const ldb = getLocalDb();
        if (!ldb.classes.some((c) => c.id === res.class_id)) {
          ldb.classes.push({
            id: res.class_id,
            teacher_id: res.teacher_id,
            name: res.class_name,
            grade: res.grade,
            join_code: res.join_code,
            academic_year: res.academic_year,
            is_archived: false,
            teacher_name: res.teacher_name,
            teacher_school: res.teacher_school,
            teacher_avatar_bg: res.teacher_avatar_bg,
            teacher_avatar_url: res.teacher_avatar_url,
          });
        }
        const sid = studentUser?.id || (EK.store && EK.store.get().user.id);
        if (sid && !ldb.members.some((m) => m.class_id === res.class_id && m.student_id === sid)) {
          ldb.members.push({ class_id: res.class_id, student_id: sid, joined_at: new Date().toISOString() });
        }
        saveLocalDb(ldb);
        if (EK.monetization && typeof EK.monetization.refresh === 'function') {
          EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
        }
        return { ok: true, data: res, cloud: true };
      }
      if (res && res.error) return { ok: false, error: res.error };
    } catch (e) {}

    // Fallback lokal (jika uji lokal pada browser yang sama tanpa migrasi SQL)
    const ldb = getLocalDb();
    const cls = ldb.classes.find((c) => String(c.join_code || '').toUpperCase() === clean && !c.is_archived);
    if (!cls) {
      return { ok: false, error: 'Kode kelas tidak ditemukan. Pastikan kode 6 karakter dari gurumu benar.' };
    }
    const sid = studentUser?.id || (EK.store && EK.store.get().user.id);
    if (sid && !ldb.members.some((m) => m.class_id === cls.id && m.student_id === sid)) {
      const stState = EK.store ? EK.store.get() : null;
      ldb.members.push({
        class_id: cls.id,
        student_id: sid,
        joined_at: new Date().toISOString(),
        snapshot: stState ? {
          student_id: sid,
          full_name: stState.user?.name || 'Siswa',
          email: stState.user?.email || '',
          school: stState.user?.school || '',
          grade: stState.user?.kelas || stState.grade || 11,
          xp: stState.user?.xp || 0,
          streak: stState.user?.streak || 0,
          avatar_initials: stState.user?.avatarInitials || 'EP',
          avatar_url: stState.user?.avatarUrl || stState.user?.avatarImage || '',
          completed_videos: stState.videosWatched || [],
          completed_pdfs: stState.pdfsRead || [],
          chapter_quiz_scores: stState.chapters || {},
          question_attempts: stState.questionAttempts || {},
          mountain_expedition_progress: stState.mountainExpeditionProgress || {},
        } : undefined,
      });
      saveLocalDb(ldb);
    }
    const tProf = ldb.profiles[cls.teacher_id] || {};
    return {
      ok: true,
      cloud: false,
      data: {
        class_id: cls.id,
        class_name: cls.name,
        grade: cls.grade,
        join_code: cls.join_code,
        academic_year: cls.academic_year,
        teacher_id: cls.teacher_id,
        teacher_name: cls.teacher_name || tProf.full_name || 'Guru Ekonomi',
        teacher_school: cls.teacher_school || tProf.school || tProf.school_name || '',
        teacher_avatar_bg: cls.teacher_avatar_bg || tProf.teacher_avatar_bg || 'blue',
        teacher_avatar_url: cls.teacher_avatar_url || tProf.avatar_url || '',
      },
    };
  }

  async function listStudentJoinedClasses(studentId) {
    if (!studentId) return [];
    const ldb = getLocalDb();
    try {
      const cli = getClient();
      if (cli) {
        const { data: memberships, error } = await cli
          .from(T.classMembers || 'class_members')
          .select('class_id, joined_at')
          .eq('student_id', studentId);
        if (!error && Array.isArray(memberships)) {
          if (!memberships.length) return [];
          const classIds = memberships.map((m) => m.class_id);
          const { data: clsRows } = await cli
            .from(T.classes || 'classes')
            .select('*')
            .in('id', classIds)
            .eq('is_archived', false);
          const teacherIds = Array.from(new Set((clsRows || []).map((c) => c.teacher_id).filter(Boolean)));
          let teacherMap = new Map();
          if (teacherIds.length) {
            const { data: tProfs } = await cli
              .from(T.profiles || 'profiles')
              .select('id, full_name, school, teacher_avatar_bg, avatar_url, avatar_config, nuptk, nip, verification_status, teacher_asn_type')
              .in('id', teacherIds);
            teacherMap = new Map((tProfs || []).map((p) => [String(p.id), p]));
          }
          return (clsRows || []).map((c) => {
            const tp = teacherMap.get(String(c.teacher_id)) || {};
            return {
              ...c,
              teacher_name: tp.full_name || c.teacher_name || 'Guru Ekonomi',
              teacher_school: tp.school || '',
              teacher_avatar_bg: tp.teacher_avatar_bg || '',
              teacher_avatar_url: tp.avatar_url || '',
              teacher_avatar_config: tp.avatar_config || null,
              teacher_verification_status: tp.verification_status || 'pending',
              teacher_asn_type: tp.teacher_asn_type || null,
            };
          });
        }
      }
    } catch (e) {}

    const myIds = new Set(ldb.members.filter((m) => m.student_id === studentId).map((m) => m.class_id));
    return ldb.classes
      .filter((c) => myIds.has(c.id) && !c.is_archived)
      .map((c) => {
        const tp = ldb.profiles[c.teacher_id] || {};
        return {
          ...c,
          teacher_name: c.teacher_name || tp.full_name || 'Guru Ekonomi',
          teacher_school: c.teacher_school || tp.school || tp.school_name || '',
          teacher_avatar_bg: c.teacher_avatar_bg || tp.teacher_avatar_bg || 'blue',
          teacher_avatar_url: c.teacher_avatar_url || tp.avatar_url || '',
        };
      });
  }

  async function loadStudentClassFeed(studentId) {
    const classes = await listStudentJoinedClasses(studentId);
    if (!classes.length) return { classes: [], assignments: [], submissions: [], announcements: [] };
    const classIds = classes.map((c) => c.id);
    const classMap = new Map(classes.map((c) => [c.id, c]));

    let assignments = [];
    let submissions = [];
    let examSessions = [];
    let announcements = [];
    const ldb = getLocalDb();

    try {
      const cli = getClient();
      if (cli) {
        const [aRes, anRes] = await Promise.all([
          cli.from(T.teacherAssignments || 'teacher_assignments').select('*').in('class_id', classIds).eq('is_published', true).order('created_at', { ascending: false }),
          cli.from(T.classAnnouncements || 'class_announcements').select('*').in('class_id', classIds).order('created_at', { ascending: false }),
        ]);
        if (!aRes.error && Array.isArray(aRes.data)) assignments = aRes.data;
        if (!anRes.error && Array.isArray(anRes.data)) announcements = anRes.data;
        if (assignments.length) {
          const asgIds = assignments.map((a) => a.id);
          const guardedIds = assignments.filter((a) => a.exam_guard_enabled).map((a) => a.id);
          const [sRes, egRes] = await Promise.all([
            cli
              .from(T.assignmentSubmissions || 'assignment_submissions')
              .select('*')
              .eq('student_id', studentId)
              .in('assignment_id', asgIds),
            guardedIds.length
              ? cli
                  .from(T.examGuardSessions || 'exam_guard_sessions')
                  .select('*')
                  .eq('student_id', studentId)
                  .in('assignment_id', guardedIds)
              : Promise.resolve({ data: [], error: null }),
          ]);
          if (!sRes.error && Array.isArray(sRes.data)) submissions = sRes.data;
          if (!egRes.error && Array.isArray(egRes.data)) examSessions = egRes.data;
        }
        return {
          classes,
          assignments: assignments.map((a) => ({ ...a, class_name: classMap.get(a.class_id)?.name || '' })),
          submissions,
          examSessions,
          announcements: announcements.map((an) => ({ ...an, class_name: classMap.get(an.class_id)?.name || '' })),
        };
      }
    } catch (e) {}

    const idSet = new Set(classIds);
    assignments = ldb.assignments
      .filter((a) => idSet.has(a.class_id) && a.is_published !== false)
      .map((a) => ({ ...a, class_name: classMap.get(a.class_id)?.name || '' }));
    submissions = ldb.submissions.filter((s) => s.student_id === studentId);
    examSessions = (ldb.examSessions || []).filter((s) => String(s.student_id) === String(studentId));
    announcements = ldb.announcements
      .filter((an) => idSet.has(an.class_id))
      .map((an) => ({ ...an, class_name: classMap.get(an.class_id)?.name || '' }));
    return { classes, assignments, submissions, examSessions, announcements };
  }

  async function submitAssignmentResult({ assignmentId, studentId, score, correctCount, totalQuestions, answers = {} }) {
    const row = {
      id: uuidLike(),
      assignment_id: assignmentId,
      student_id: studentId,
      score: Math.round(Number(score) || 0),
      correct_count: Number(correctCount) || 0,
      total_questions: Number(totalQuestions) || 0,
      answers,
      submitted_at: new Date().toISOString(),
    };
    try {
      const cli = getClient();
      if (cli) {
        const { id, ...upsertRow } = row;
        const { data, error } = await cli
          .from(T.assignmentSubmissions || 'assignment_submissions')
          .upsert(upsertRow, { onConflict: 'assignment_id,student_id' })
          .select()
          .single();
        if (!error && data) {
          const ldb = getLocalDb();
          ldb.submissions = [data, ...ldb.submissions.filter((s) => !(s.assignment_id === assignmentId && s.student_id === studentId))];
          saveLocalDb(ldb);
          return { ok: true, data, cloud: true };
        }
        if (error && (error.code === '42501' || /terkunci|sudah dikumpulkan|akses ditolak/i.test(String(error.message || '')))) {
          return { ok: false, blocked: true, code: error.code || '42501', error: error.message || 'Pengumpulan ditolak oleh server.' };
        }
      }
    } catch (e) {}
    const ldb = getLocalDb();
    ldb.submissions = [row, ...ldb.submissions.filter((s) => !(s.assignment_id === assignmentId && s.student_id === studentId))];
    saveLocalDb(ldb);
    return { ok: true, data: row, cloud: false };
  }

  // Helper Resolve Soal HOTS untuk Tugas
  function resolveQuestionsForAssignment(assignment) {
    const custom = Array.isArray(assignment?.custom_questions) ? assignment.custom_questions : [];
    const hotsIds = Array.isArray(assignment?.question_ids) ? assignment.question_ids : [];
    const resolved = [];

    if (hotsIds.length) {
      const merger = EK.core && EK.core.hotsMerger;
      const richPool = [
        ...(Array.isArray(EK.data && EK.data.hotsTextbookQuestions) ? EK.data.hotsTextbookQuestions : []),
        ...(Array.isArray(EK.data && EK.data.hotsInternetQuestions) ? EK.data.hotsInternetQuestions : []),
      ];
      const byId = new Map(richPool.map((q) => [String(q.id), q]));

      const normalizeResolvedHots = (found, key) => {
        const rawSts = Array.isArray(found.statements) ? found.statements : [];
        const normSts = rawSts.map((st) => {
          const expected = typeof st?.is_true === 'boolean'
            ? st.is_true
            : (typeof st?.answer === 'boolean' ? st.answer : Boolean(st?.isTrue));
          return { ...st, text: String(st?.text || ''), is_true: expected, isTrue: expected, answer: expected };
        });
        const opts = Array.isArray(found.options) && found.options.length
          ? found.options.slice()
          : (Array.isArray(found.opts) ? found.opts.slice() : []);
        const rawMulti = Array.isArray(found.correctIndices)
          ? found.correctIndices
          : (Array.isArray(found.correctAnswers)
            ? found.correctAnswers
            : (Array.isArray(found.answerIndices) ? found.answerIndices : null));
        return {
          ...found,
          id: key,
          question_text: found.question_text || found.prompt || found.q || '',
          options: opts,
          opts,
          answer_index: Number(found.answer_index ?? found.answerIndex ?? found.correctIndex ?? found.a ?? 0),
          ...(rawMulti ? { correctIndices: rawMulti.slice(), correctAnswers: rawMulti.slice() } : {}),
          ...(normSts.length ? { statements: normSts } : {}),
        };
      };

      hotsIds.forEach((rawId) => {
        const key = String(rawId || '');
        if (key.includes('::') && merger && typeof merger.getMergedInstantQuestion === 'function') {
          const [sc, qi] = key.split('::');
          const found = merger.getMergedInstantQuestion(sc, Number(qi) || 1);
          if (found) {
            resolved.push(normalizeResolvedHots(found, key));
            return;
          }
        }
        const direct = byId.get(key);
        if (direct) {
          resolved.push(normalizeResolvedHots(direct, key));
        }
      });
    }
    custom.forEach((cq, idx) => {
      const rawSts = Array.isArray(cq.statements) ? cq.statements : [];
      const normSts = rawSts.map((st) => {
        const expected = typeof st?.is_true === 'boolean'
          ? st.is_true
          : (typeof st?.answer === 'boolean' ? st.answer : Boolean(st?.isTrue));
        return { ...st, text: String(st?.text || ''), is_true: expected, isTrue: expected, answer: expected };
      });
      const opts = Array.isArray(cq.options) ? cq.options.slice() : [];
      resolved.push({
        id: cq.id || `custom-${idx + 1}`,
        question_type: cq.question_type || 'mcq',
        question_text: cq.question_text || cq.prompt || '',
        options: opts,
        opts,
        answer_index: Number(cq.answer_index ?? 0),
        ...(Array.isArray(cq.correctIndices) ? { correctIndices: cq.correctIndices.slice(), correctAnswers: cq.correctIndices.slice() } : {}),
        statements: normSts,
        image_url: cq.image_url || '',
        explanation: cq.explanation || '',
        source_type: 'teacher_custom',
        source_label: 'Soal Mandiri Guru',
      });
    });
    return resolved;
  }

  // Lencana & Penanda Status Verifikasi Guru
  function renderVerificationBadgeHtml(user = {}, { onDark = false, compact = false } = {}) {
    const status = user.verificationStatus || user.verification_status || 'pending';
    const asnRaw = user.teacherAsnType || user.teacher_asn_type || '';
    const v = getValidator();
    const asnLabel = v ? v.formatAsnLabel(asnRaw) : (asnRaw === 'PNS' || asnRaw === 'PPPK' ? asnRaw : 'Pendidik');
    if (status !== 'verified') return '';
    const bg = onDark ? 'rgba(255,255,255,0.18)' : '#ECFDF5';
    const fg = onDark ? '#ECFDF5' : '#047857';
    const bd = onDark ? 'rgba(255,255,255,0.34)' : '#A7F3D0';
    const pad = compact ? '2px 8px' : '4px 10px';
    const fs = compact ? '11px' : '11.5px';
    return `<span style="display:inline-flex;align-items:center;gap:4px;padding:${pad};border-radius:999px;background:${bg};color:${fg};border:1px solid ${bd};font-size:${fs};font-weight:800;white-space:nowrap;vertical-align:middle" data-no-translate="true">✓ Guru Terverifikasi · ${asnLabel}</span>`;
  }

  function renderPendingVerificationBannerHtml(user = {}) {
    const status = user.verificationStatus || user.verification_status || 'pending';
    if (status === 'verified') return '';
    // Jangan pernah tampilkan banner kuning dari cache localStorage sebelum status asli Supabase terhidrasi
    if (EK.authGuard && EK.authGuard.cloudProfileHydrated === false) return '';
    return `
      <div class="tp-pending-verify-banner" style="display:flex;align-items:center;gap:12px;padding:11px 15px;border-radius:14px;background:rgba(254,243,199,0.72);border:1px solid rgba(245,158,11,0.45);color:#92400E">
        <span style="width:28px;height:28px;border-radius:9px;background:#FDE68A;color:#B45309;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;font-size:13px">⏳</span>
        <div class="min-w-0">
          <div style="font-size:12.5px;font-weight:800;color:#78350F">Menunggu Verifikasi Admin</div>
          <div style="font-size:11.5px;font-weight:600;color:#92400E">Semua fitur Portal Guru sudah dapat digunakan. Lencana <strong>Guru Terverifikasi</strong> akan aktif otomatis setelah ditinjau admin atau menggunakan email <code>@guru.*.belajar.id</code>.</div>
        </div>
      </div>`;
  }

  // Progres Siswa Satu Sekolah (Otomatis Lintas Kelas 10, 11, 12)
  // Menggunakan satu sumber kebenaran terpusat dari EK.seasonEngine / EK.getLeagueForXP (7 tier resmi)
  const SCHOOL_LEAGUE_TIERS = {
    bronze: { id: 'bronze', name: 'Liga Perunggu', color: '#B45309', bg: '#FEF3C7', border: '#FDE68A' },
    silver: { id: 'silver', name: 'Liga Perak', color: '#475569', bg: '#F1F5F9', border: '#CBD5E1' },
    gold: { id: 'gold', name: 'Liga Emas', color: '#A16207', bg: '#FEF9C3', border: '#FDE047' },
    sapphire: { id: 'sapphire', name: 'Liga Safir', color: '#0369A1', bg: '#E0F2FE', border: '#7DD3FC' },
    emerald: { id: 'emerald', name: 'Liga Zamrud', color: '#047857', bg: '#ECFDF5', border: '#6EE7B7' },
    diamond: { id: 'diamond', name: 'Liga Berlian', color: '#0284C7', bg: '#E0F2FE', border: '#38BDF8' },
    zenith: { id: 'zenith', name: 'Liga Zenit', color: '#7E22CE', bg: '#F3E8FF', border: '#C084FC' },
  };

  function getLeagueMetaForXp(xp) {
    const val = Math.max(0, Number(xp) || 0);
    const centralized =
      (EK.seasonEngine && typeof EK.seasonEngine.getTierBySeasonXp === 'function'
        ? EK.seasonEngine.getTierBySeasonXp(val)
        : null) ||
      (typeof EK.getLeagueForXP === 'function' ? EK.getLeagueForXP(val) : null) ||
      (EK.u && typeof EK.u.getLeagueForXP === 'function' ? EK.u.getLeagueForXP(val) : null);

    if (centralized && centralized.id && SCHOOL_LEAGUE_TIERS[centralized.id]) {
      const base = SCHOOL_LEAGUE_TIERS[centralized.id];
      return {
        ...base,
        name: centralized.name || base.name,
        color: centralized.color || base.color,
        bg: centralized.bg || base.bg,
        border: centralized.border || base.border,
      };
    }
    if (val >= 50000) return SCHOOL_LEAGUE_TIERS.zenith;
    if (val >= 35000) return SCHOOL_LEAGUE_TIERS.diamond;
    if (val >= 22000) return SCHOOL_LEAGUE_TIERS.emerald;
    if (val >= 12000) return SCHOOL_LEAGUE_TIERS.sapphire;
    if (val >= 6000) return SCHOOL_LEAGUE_TIERS.gold;
    if (val >= 2000) return SCHOOL_LEAGUE_TIERS.silver;
    return SCHOOL_LEAGUE_TIERS.bronze;
  }

  function subscribeClassMembers(classIds = [], onChange) {
    const ids = Array.isArray(classIds) ? classIds.map((id) => String(id || '').trim()).filter(Boolean) : [];
    const cli = getClient();
    if (!ids.length || !cli || typeof cli.channel !== 'function') {
      return () => {};
    }
    const idSet = new Set(ids);
    let closed = false;
    const chName = `ek-teacher-members-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    let ch = null;
    try {
      ch = cli
        .channel(chName)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: T.classMembers || 'class_members',
          },
          (payload) => {
            if (closed) return;
            const rowNew = payload && payload.new;
            const rowOld = payload && payload.old;
            const cid = String((rowNew && rowNew.class_id) || (rowOld && rowOld.class_id) || '').trim();
            if (cid && !idSet.has(cid)) return;
            if (typeof onChange === 'function') {
              try {
                onChange({ classId: cid, eventType: payload && payload.eventType, payload });
              } catch (e) {}
            }
          }
        )
        .subscribe();
    } catch (e) {
      return () => {};
    }
    return () => {
      if (closed) return;
      closed = true;
      if (ch) {
        try { if (typeof ch.unsubscribe === 'function') Promise.resolve(ch.unsubscribe()).catch(() => {}); } catch (e) {}
        try { if (typeof cli.removeChannel === 'function') Promise.resolve(cli.removeChannel(ch)).catch(() => {}); } catch (e) {}
        ch = null;
      }
    };
  }

  function formatRelativeTimeId(iso) {
    if (!iso) return 'Belum aktif';
    const ts = Date.parse(iso);
    if (!Number.isFinite(ts) || ts <= 0) return 'Belum aktif';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Baru saja';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} menit lalu`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} jam lalu`;
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return `${diffDay} hari lalu`;
    try {
      return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return String(iso).slice(0, 10);
    }
  }

  function summarizeStudentMountains(expProg, fallbackCount = 0, fallbackPosts = 0, fallbackHighestId = '') {
    const exp = EK.mountainsExpedition || null;
    const mountainsList = exp && Array.isArray(exp.MOUNTAINS) ? exp.MOUNTAINS : [];
    const byId = exp && exp.MOUNTAIN_BY_ID ? exp.MOUNTAIN_BY_ID : {};
    const safe = expProg && typeof expProg === 'object' ? expProg : {};
    const bag = safe.mountains && typeof safe.mountains === 'object' ? safe.mountains : safe;

    let completedCount = 0;
    let totalPosts = 0;
    let totalStars = 0;
    let highestConquered = null;
    let highestActive = null;
    const activeMountains = [];

    if (mountainsList.length) {
      const safeSanitized = exp.sanitizeExpeditionProgress ? exp.sanitizeExpeditionProgress(safe) : safe;
      mountainsList.forEach((m) => {
        const entry = exp.getMountainEntry ? exp.getMountainEntry(safeSanitized, m.id) : bag[m.id];
        if (!entry || typeof entry !== 'object') return;
        const pos = Array.isArray(entry.completedPos)
          ? entry.completedPos.length
          : Math.max(0, Number(entry.completedPos) || 0);
        const stars = Math.max(0, Math.min(3, Number(entry.stars) || 0));
        const postCount = Math.max(3, Number(m.postCount) || 3);
        const isConquered = typeof exp.hasMountainConquered === 'function'
          ? exp.hasMountainConquered(entry)
          : (stars >= 1);
        const effectivePos = Math.min(postCount, pos);

        if (isConquered) completedCount += 1;
        totalPosts += effectivePos;
        totalStars += stars;

        if (isConquered || effectivePos > 0) {
          const item = {
            id: m.id,
            name: m.name,
            level: m.level,
            elevationMeters: Number(m.elevationMeters) || 0,
            elevationLabel: exp.formatElevation ? exp.formatElevation(m) : `${m.elevationMeters || 0} mdpl`,
            completedPos: effectivePos,
            postCount,
            stars,
            conquered: isConquered,
            conqueredAt: entry.conqueredAt || null,
          };
          activeMountains.push(item);
          if (isConquered && (!highestConquered || item.elevationMeters >= highestConquered.elevationMeters)) {
            highestConquered = item;
          }
          if (!highestActive || item.elevationMeters >= highestActive.elevationMeters) {
            highestActive = item;
          }
        }
      });
    } else {
      Object.entries(bag).forEach(([k, v]) => {
        if (k === 'unlockedRewards' || k === 'seenStories' || !v || typeof v !== 'object') return;
        const pos = Array.isArray(v.completedPos) ? v.completedPos.length : Math.max(0, Number(v.completedPos) || 0);
        const stars = Math.max(0, Number(v.stars) || 0);
        const isConquered = stars >= 1 || Boolean(v.conqueredAt) || pos >= 3;
        if (isConquered) completedCount += 1;
        totalPosts += pos;
        totalStars += stars;
      });
    }

    const best = highestConquered || highestActive;
    let highestName = best ? best.name : '';
    let highestElevation = best ? best.elevationLabel : '';
    if (!highestName && fallbackHighestId) {
      const fb = byId[fallbackHighestId];
      highestName = fb ? fb.name : String(fallbackHighestId).replace(/_/g, ' ');
      highestElevation = fb && exp && exp.formatElevation ? exp.formatElevation(fb) : '';
    }

    return {
      mountainsCompleted: Math.max(completedCount, Number(fallbackCount) || 0),
      totalMountains: mountainsList.length || 57,
      totalPostsCleared: Math.max(totalPosts, Number(fallbackPosts) || 0),
      totalStars,
      highestMountainName: highestName,
      highestMountainElevation: highestElevation,
      activeMountains,
    };
  }

  function enrichSchoolStudent(raw = {}) {
    const totalXp = Math.max(0, Number(raw.total_xp ?? raw.xp ?? 0));
    const league = getLeagueMetaForXp(totalXp);
    const mtnSummary = summarizeStudentMountains(
      raw.mountain_expedition_progress,
      raw.mountains_completed,
      raw.total_posts_cleared,
      raw.highest_mountain_name
    );
    const hotsAnswered = Math.max(0, Number(raw.hots_answered) || 0);
    const hotsCorrect = Math.max(0, Number(raw.hots_correct) || 0);
    const hotsAccuracy =
      hotsAnswered > 0
        ? Math.min(100, Math.max(0, Number(raw.hots_accuracy ?? Math.round((hotsCorrect / hotsAnswered) * 100))))
        : 0;
    const fullName = String(raw.full_name || raw.name || 'Siswa EkoPuncak').trim();
    const avatarInitials =
      raw.avatar_initials && raw.avatar_initials !== 'EP'
        ? raw.avatar_initials
        : EK.avatarStudio && typeof EK.avatarStudio.autoInitials === 'function'
          ? EK.avatarStudio.autoInitials(fullName)
          : fullName
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0] || '')
              .join('')
              .toUpperCase() || 'EP';

    return {
      id: String(raw.id || raw.student_id || ''),
      student_id: String(raw.id || raw.student_id || ''),
      full_name: fullName,
      email: String(raw.email || ''),
      grade: [10, 11, 12].includes(Number(raw.grade)) ? Number(raw.grade) : 11,
      school_name: String(raw.school_name || raw.school || ''),
      avatar_url: String(raw.avatar_url || ''),
      avatar_type: String(raw.avatar_type || ''),
      avatar_initials: avatarInitials,
      avatar_config: raw.avatar_config && typeof raw.avatar_config === 'object' ? raw.avatar_config : {},
      total_xp: totalXp,
      rank_tier: league.id,
      league_rank: league.name,
      league,
      school_rank: Number(raw.school_rank) || 0,
      streak_days: Math.max(0, Number(raw.streak_days ?? raw.streak ?? 0)),
      mountains_completed: mtnSummary.mountainsCompleted,
      total_mountains: mtnSummary.totalMountains,
      total_posts_cleared: mtnSummary.totalPostsCleared,
      total_stars: mtnSummary.totalStars,
      highest_mountain_name: mtnSummary.highestMountainName,
      highest_mountain_elevation: mtnSummary.highestMountainElevation,
      active_mountains: mtnSummary.activeMountains,
      hots_answered: hotsAnswered,
      hots_correct: hotsCorrect,
      hots_accuracy: hotsAccuracy,
      badges_count: Math.max(0, Number(raw.badges_count) || 0),
      last_active_at: raw.last_active_at || raw.updated_at || null,
      mountain_expedition_progress: raw.mountain_expedition_progress || {},
      chapter_quiz_scores: raw.chapter_quiz_scores && typeof raw.chapter_quiz_scores === 'object' ? raw.chapter_quiz_scores : {},
    };
  }

  async function getSchoolStudentsOverview(grade = null) {
    const parsedGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : null;
    try {
      const res = await callRpc('get_school_students_overview', { p_grade: parsedGrade });
      if (res && res.ok) {
        const list = Array.isArray(res.students) ? res.students.map(enrichSchoolStudent) : [];
        const counts = res.counts && typeof res.counts === 'object'
          ? {
              total: Number(res.counts.total) || list.length,
              grade10: Number(res.counts.grade10) || 0,
              grade11: Number(res.counts.grade11) || 0,
              grade12: Number(res.counts.grade12) || 0,
            }
          : {
              total: list.length,
              grade10: list.filter((s) => s.grade === 10).length,
              grade11: list.filter((s) => s.grade === 11).length,
              grade12: list.filter((s) => s.grade === 12).length,
            };
        return {
          ok: true,
          school_name: String(res.school_name || ''),
          counts,
          students: list,
          cloud: true,
        };
      }
      if (res && res.error) {
        return {
          ok: false,
          school_name: '',
          counts: { total: 0, grade10: 0, grade11: 0, grade12: 0 },
          students: [],
          error: String(res.error),
        };
      }
    } catch (e) {
      return {
        ok: false,
        school_name: '',
        counts: { total: 0, grade10: 0, grade11: 0, grade12: 0 },
        students: [],
        error: e && e.message ? String(e.message) : 'Gagal memuat data siswa satu sekolah.',
      };
    }
    return {
      ok: false,
      school_name: '',
      counts: { total: 0, grade10: 0, grade11: 0, grade12: 0 },
      students: [],
      error: 'Tidak dapat memuat data siswa satu sekolah.',
    };
  }

  async function getSchoolStudentDetail(studentId) {
    if (!studentId) return { ok: false, error: 'ID siswa tidak valid.' };
    try {
      const res = await callRpc('get_school_student_detail', { p_student_id: String(studentId) });
      if (res && res.ok && res.student) {
        return { ok: true, student: res.student };
      }
      return { ok: false, error: (res && res.error) || 'Detail siswa tidak ditemukan.' };
    } catch (e) {
      return { ok: false, error: (e && e.message) || 'Gagal mengambil detail siswa.' };
    }
  }

  function renderLeagueBadgeHtml(xp, { rank = 0, showEmblem = true } = {}) {
    const u = EK.u;
    const tier = getLeagueMetaForXp(xp);
    const emb =
      showEmblem && EK.leagueEmblem && typeof EK.leagueEmblem.render === 'function'
        ? EK.leagueEmblem.render(tier.id, { size: 18, showGlow: false })
        : '';
    return `
      <div class="tp-school-league-wrap">
        <span class="tp-school-league-pill ${u.esc(tier.id)}">
          ${emb}
          <span>${u.esc(tier.name)}</span>
        </span>
        ${rank > 0 ? `<span class="tp-school-rank-sub">#${rank} Sekolah</span>` : ''}
      </div>`;
  }

  function openSchoolStudentDetailModal(studentSummary) {
    const u = EK.u;
    if (!u || !studentSummary) return;

    const buildBodyHtml = (detail, loadingDetail, errMsg) => {
      const st = detail
        ? enrichSchoolStudent({
            ...studentSummary,
            ...detail,
            school_rank: studentSummary.school_rank,
          })
        : studentSummary;

      const qAttempts = detail && detail.question_attempts && typeof detail.question_attempts === 'object' ? detail.question_attempts : {};
      const chScores = (detail && detail.chapter_quiz_scores) || st.chapter_quiz_scores || {};
      const videos = Array.isArray(detail?.completed_videos) ? detail.completed_videos : [];
      const pdfs = Array.isArray(detail?.completed_pdfs) ? detail.completed_pdfs : [];
      const badges = Array.isArray(detail?.unlocked_badges) ? detail.unlocked_badges : [];
      const activeDates = Array.isArray(detail?.active_dates) ? detail.active_dates : [];

      // Agregasi akurasi HOTS per sub-bab / grup jika ada
      let hotsTotal = st.hots_answered;
      let hotsCorrect = st.hots_correct;
      const attemptGroups = [];
      if (detail && qAttempts && typeof qAttempts === 'object') {
        let calcTotal = 0;
        let calcCorrect = 0;
        Object.entries(qAttempts).forEach(([grpKey, grpVal]) => {
          if (!grpVal || typeof grpVal !== 'object') return;
          const items = Object.values(grpVal).filter((v) => v && typeof v === 'object');
          if (!items.length) return;
          const ok = items.filter((v) => v.isCorrect === true || v.correct === true).length;
          calcTotal += items.length;
          calcCorrect += ok;
          attemptGroups.push({ key: grpKey, total: items.length, correct: ok, acc: Math.round((ok / items.length) * 100) });
        });
        if (calcTotal > 0) {
          hotsTotal = calcTotal;
          hotsCorrect = calcCorrect;
        }
      }
      const hotsAcc = hotsTotal > 0 ? Math.round((hotsCorrect / hotsTotal) * 100) : st.hots_accuracy;

      const chapters = (EK.data && Array.isArray(EK.data.CHAPTERS) ? EK.data.CHAPTERS : []).filter(
        (c) => Number(c.kelas || c.grade_level) === Number(st.grade)
      );
      const chRows = chapters.map((c) => {
        const rec = chScores[c.id];
        const score = rec ? Math.round(Number(rec.score ?? rec.bestScore ?? 0)) : null;
        return { id: c.id, title: c.title, score };
      });

      const activeMtns = Array.isArray(st.active_mountains) ? st.active_mountains : [];

      return `
        <div class="modal-head">
          <div class="flex items-center gap-3 min-w-0">
            ${u.renderUserAvatar(
              {
                name: st.full_name,
                avatarInitials: st.avatar_initials,
                avatarUrl: st.avatar_url,
                avatarConfig: st.avatar_config,
              },
              48
            )}
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="h-card c-ink truncate" data-no-translate="true">${u.esc(st.full_name)}</h3>
                <span class="tp-school-grade-badge g${st.grade}">Kelas ${st.grade}</span>
              </div>
              <div class="t-xs fw-7 c-muted truncate mt-1">
                ${(st.school_name || st.school) ? `<span data-no-translate="true">${u.esc(st.school_name || st.school)}</span> · ` : ''}Aktif ${u.esc(formatRelativeTimeId(st.last_active_at))}
              </div>
            </div>
          </div>
          <button type="button" data-close class="icon-btn" aria-label="Tutup"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-4">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            ${renderLeagueBadgeHtml(st.total_xp, { rank: st.school_rank })}
            <div class="tp-school-streak-chip">
              <i data-lucide="flame" class="ic-xs"></i>
              <span>Streak ${st.streak_days} hari</span>
              ${activeDates.length ? ` · <span>${activeDates.length} hari belajar</span>` : ''}
            </div>
          </div>

          <div class="tp-detail-kpi-grid">
            <div class="tp-mini-stat">
              <div class="t-xs fw-7 c-muted">Total XP</div>
              <div class="fw-9 t-md c-emerald tabular">${u.num(st.total_xp, 0)} XP</div>
              ${detail && Number(detail.xp_today) > 0 ? `<div class="t-xs fw-7 c-muted">+${u.num(detail.xp_today, 0)} hari ini</div>` : ''}
            </div>
            <div class="tp-mini-stat">
              <div class="t-xs fw-7 c-muted">Naik Gunung</div>
              <div class="fw-9 t-md c-ink tabular">${st.mountains_completed}/${st.total_mountains} Gunung</div>
              <div class="t-xs fw-7 c-muted">${st.total_posts_cleared} Pos · ${st.total_stars}★</div>
            </div>
            <div class="tp-mini-stat">
              <div class="t-xs fw-7 c-muted">Bank Soal HOTS</div>
              <div class="fw-9 t-md c-ink tabular">${hotsTotal} Soal</div>
              <div class="t-xs fw-7 c-muted">${hotsTotal > 0 ? `${hotsAcc}% akurat (${hotsCorrect} benar)` : 'Belum ada jawaban'}</div>
            </div>
            <div class="tp-mini-stat">
              <div class="t-xs fw-7 c-muted">Materi &amp; Lencana</div>
              <div class="fw-9 t-md c-ink tabular">${badges.length || st.badges_count} Lencana</div>
              <div class="t-xs fw-7 c-muted">${pdfs.length} PDF · ${videos.length} Video</div>
            </div>
          </div>

          ${
            loadingDetail
              ? `<div class="t-xs fw-7 c-muted text-center p-3">Memuat rincian pos gunung &amp; penguasaan bab dari Supabase…</div>`
              : errMsg
                ? `<div class="t-xs fw-7 c-muted p-3 rounded-lg" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">${u.esc(errMsg)}</div>`
                : ''
          }

          <!-- Rincian Gunung Ditaklukkan & Pos -->
          <div class="stack-2">
            <div class="flex items-center justify-between gap-2">
              <div class="fw-8 t-sm c-ink flex items-center gap-2">
                <i data-lucide="mountain" class="ic-xs c-emerald"></i>
                Riwayat Ekspedisi Naik Gunung (${activeMtns.length})
              </div>
              ${st.highest_mountain_name ? `<span class="t-xs fw-7 c-emerald">Tertinggi: ${u.esc(st.highest_mountain_name)}${st.highest_mountain_elevation ? ` (${u.esc(st.highest_mountain_elevation)})` : ''}</span>` : ''}
            </div>
            ${
              activeMtns.length
                ? `<div class="stack-2" style="max-height:200px;overflow:auto">
                    ${activeMtns
                      .slice()
                      .sort((a, b) => b.elevationMeters - a.elevationMeters)
                      .map(
                        (m) => `
                          <div class="tp-detail-mtn-row">
                            <div class="min-w-0">
                              <div class="t-xs fw-8 c-ink truncate">${u.esc(m.name)} <span class="c-muted fw-6">· ${u.esc(m.elevationLabel)}</span></div>
                              <div class="t-xs fw-6 c-muted">Lv. ${m.level} · ${m.completedPos}/${m.postCount} Pos tuntas</div>
                            </div>
                            <span class="tp-status-pill ${m.conquered ? 'pass' : 'muted'}">
                              ${m.conquered ? `${'★'.repeat(Math.max(1, m.stars))} Tuntas` : `${m.completedPos}/${m.postCount} Pos`}
                            </span>
                          </div>`
                      )
                      .join('')}
                  </div>`
                : `<div class="tp-detail-empty">Siswa ini belum menyelesaikan pos pada mode Naik Gunung.</div>`
            }
          </div>

          <!-- Akurasi & Penguasaan Bab Kurikulum -->
          <div class="stack-2">
            <div class="fw-8 t-sm c-ink flex items-center gap-2">
              <i data-lucide="book-open-check" class="ic-xs c-emerald"></i>
              Penguasaan &amp; Skor Bab (Kelas ${st.grade})
            </div>
            <div class="stack-2" style="max-height:220px;overflow:auto">
              ${
                chRows.length
                  ? chRows
                      .map((r) => {
                        const pill =
                          r.score == null
                            ? '<span class="tp-status-pill muted">Belum Kuis</span>'
                            : r.score >= 80
                              ? `<span class="tp-status-pill pass">Tuntas · ${r.score}%</span>`
                              : `<span class="tp-status-pill remedial">Remedial · ${r.score}%</span>`;
                        return `
                          <div class="tp-detail-ch-row">
                            <span class="t-xs fw-7 c-ink truncate">${u.esc(r.title)}</span>
                            ${pill}
                          </div>`;
                      })
                      .join('')
                  : `<div class="tp-detail-empty">Belum ada data bab untuk kelas ini.</div>`
              }
            </div>
          </div>

          ${
            attemptGroups.length
              ? `<div class="stack-2">
                   <div class="fw-8 t-sm c-ink">Ringkasan Latihan Bank Soal per Sub-Bab (${attemptGroups.length})</div>
                   <div class="stack-2" style="max-height:150px;overflow:auto">
                     ${attemptGroups
                       .sort((a, b) => b.total - a.total)
                       .slice(0, 8)
                       .map(
                         (g) => `
                           <div class="tp-detail-ch-row">
                             <span class="t-xs fw-7 c-ink truncate">${u.esc(g.key)}</span>
                             <span class="tp-status-pill ${g.acc >= 75 ? 'pass' : g.acc >= 50 ? 'muted' : 'remedial'}">${g.acc}% (${g.correct}/${g.total})</span>
                           </div>`
                       )
                       .join('')}
                   </div>
                 </div>`
              : ''
          }
        </div>
        <div class="modal-foot flex justify-end">
          <button type="button" data-close class="btn btn-secondary">Tutup</button>
        </div>`;
    };

    const modal = u.modal({
      size: 'lg',
      html: buildBodyHtml(null, true, ''),
    });

    getSchoolStudentDetail(studentSummary.id).then((res) => {
      if (!document.body.contains(modal.wrap)) return;
      if (res.ok && res.student) {
        modal.setHTML(buildBodyHtml(res.student, false, ''));
      } else {
        modal.setHTML(buildBodyHtml(null, false, res.error || 'Menampilkan ringkasan yang tersedia.'));
      }
    });
  }

  function mountSchoolStudentsPanel(containerEl, opts = {}) {
    if (!containerEl) return null;
    const u = EK.u;
    const user = EK.store && EK.store.get ? EK.store.get().user || {} : {};

    let overview = opts.preloaded && typeof opts.preloaded === 'object' ? opts.preloaded : null;
    let loading = !overview;
    let gradeFilter = opts.initialGrade ? Number(opts.initialGrade) : 'all';
    let searchQuery = '';
    let sortBy = 'xp';

    const getSchoolDisplayName = () =>
      String(overview?.school_name || opts.schoolName || user.schoolName || user.school || 'Sekolah Anda').trim();

    const getFilteredStudents = () => {
      const base = Array.isArray(overview?.students) ? overview.students : [];
      const q = searchQuery.trim().toLowerCase();
      const filtered = base.filter((st) => {
        if (gradeFilter !== 'all' && Number(st.grade) !== Number(gradeFilter)) return false;
        if (q && !String(st.full_name || '').toLowerCase().includes(q)) return false;
        return true;
      });
      const sorted = filtered.slice();
      if (sortBy === 'mountains') {
        sorted.sort(
          (a, b) =>
            b.mountains_completed - a.mountains_completed ||
            b.total_posts_cleared - a.total_posts_cleared ||
            b.total_xp - a.total_xp
        );
      } else if (sortBy === 'accuracy') {
        sorted.sort(
          (a, b) =>
            b.hots_accuracy - a.hots_accuracy ||
            b.hots_answered - a.hots_answered ||
            b.total_xp - a.total_xp
        );
      } else if (sortBy === 'recent') {
        sorted.sort((a, b) => (Date.parse(b.last_active_at || '') || 0) - (Date.parse(a.last_active_at || '') || 0));
      } else {
        sorted.sort((a, b) => b.total_xp - a.total_xp || a.full_name.localeCompare(b.full_name, 'id'));
      }
      return sorted;
    };

    const paintTableOnly = () => {
      const bodySlot = u.$('[data-tp-school-body]', containerEl);
      if (!bodySlot) return;

      if (loading) {
        bodySlot.innerHTML = `<div class="tp-empty-mini"><div class="t-sm fw-7 c-muted">Memuat progres seluruh siswa ${u.esc(getSchoolDisplayName())}…</div></div>`;
        return;
      }

      if (overview && overview.ok === false) {
        bodySlot.innerHTML = `
          <div class="tp-empty-mini">
            <i data-lucide="database" class="ic-md c-amber"></i>
            <div class="fw-8 t-sm c-ink mt-2">Data Siswa Satu Sekolah Belum Tersedia</div>
            <p class="t-xs fw-6 c-muted mt-1" style="max-width:480px;margin:6px auto 0">${u.esc(overview.error || 'Pastikan profil sekolah Anda terisi dan file migrasi supabase_teacher_portal.sql terbaru telah dijalankan di Supabase.')}</p>
          </div>`;
        u.icons(bodySlot);
        return;
      }

      const rows = getFilteredStudents();
      if (!rows.length) {
        const hasSearch = Boolean(searchQuery.trim());
        const gradeTxt = gradeFilter === 'all' ? 'Kelas 10–12' : `Kelas ${gradeFilter}`;
        bodySlot.innerHTML = `
          <div class="tp-empty-mini">
            <i data-lucide="users" class="ic-md c-emerald"></i>
            <div class="fw-8 t-sm c-ink mt-2">${hasSearch ? 'Siswa Tidak Ditemukan' : `Belum Ada Siswa Terdaftar (${gradeTxt})`}</div>
            <p class="t-xs fw-6 c-muted mt-1">
              ${
                hasSearch
                  ? `Tidak ada siswa bernama "${u.esc(searchQuery.trim())}" di filter saat ini.`
                  : `Siswa yang mendaftar dengan nama sekolah <strong data-no-translate="true">${u.esc(getSchoolDisplayName())}</strong> akan otomatis muncul di sini.`
              }
            </p>
          </div>`;
        u.icons(bodySlot);
        return;
      }

      bodySlot.innerHTML = `
        <div class="tp-table-wrap">
          <table class="tp-table tp-school-table">
            <thead>
              <tr>
                <th>Siswa</th>
                <th>Naik Gunung</th>
                <th>Bank Soal &amp; Kuis</th>
                <th>XP &amp; Streak</th>
                <th>Rank / Liga</th>
                <th style="text-align:right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map((st) => {
                  const pct = Math.min(100, Math.round((st.mountains_completed / Math.max(1, st.total_mountains)) * 100));
                  const accClass =
                    st.hots_answered === 0
                      ? 'none'
                      : st.hots_accuracy >= 75
                        ? 'high'
                        : st.hots_accuracy >= 50
                          ? 'mid'
                          : 'low';
                  return `
                    <tr>
                      <td>
                        <div class="flex items-center gap-2">
                          ${u.renderUserAvatar(
                            {
                              name: st.full_name,
                              avatarInitials: st.avatar_initials,
                              avatarUrl: st.avatar_url,
                              avatarConfig: st.avatar_config,
                            },
                            38
                          )}
                          <div class="min-w-0">
                            <div class="flex items-center gap-2 flex-wrap">
                              <span class="fw-8 t-sm c-ink" data-no-translate="true">${u.esc(st.full_name)}</span>
                              <span class="tp-school-grade-badge g${st.grade}">Kelas ${st.grade}</span>
                            </div>
                            <div class="t-xs fw-6 c-muted">Aktif ${u.esc(formatRelativeTimeId(st.last_active_at))}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="tp-school-mtn-cell">
                          <div class="fw-8 t-xs c-ink tabular">${st.mountains_completed}/${st.total_mountains} Gunung · ${st.total_posts_cleared} Pos</div>
                          <div class="t-xs fw-6 c-muted truncate" style="max-width:190px">
                            ${
                              st.highest_mountain_name
                                ? `${u.esc(st.highest_mountain_name)}${st.highest_mountain_elevation ? ` · ${u.esc(st.highest_mountain_elevation)}` : ''}`
                                : 'Belum mendaki'
                            }
                          </div>
                          <div class="tp-school-progress-track">
                            <div class="tp-school-progress-fill" style="width:${Math.max(st.mountains_completed > 0 ? 6 : 0, pct)}%"></div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="fw-8 t-xs c-ink tabular">${st.hots_answered} soal dijawab</div>
                        <span class="tp-school-acc-pill ${accClass}">
                          ${st.hots_answered > 0 ? `${st.hots_accuracy}% akurat` : 'Belum ada data'}
                        </span>
                      </td>
                      <td>
                        <div class="fw-9 t-sm c-emerald tabular">${u.num(st.total_xp, 0)} XP</div>
                        <div class="tp-school-streak-inline">
                          <i data-lucide="flame" class="ic-xs"></i>
                          <span>${st.streak_days} hari</span>
                        </div>
                      </td>
                      <td>
                        ${renderLeagueBadgeHtml(st.total_xp, { rank: st.school_rank })}
                      </td>
                      <td style="text-align:right;white-space:nowrap">
                        <button type="button" class="btn btn-secondary btn-xs" data-tp-school-detail="${u.esc(st.id)}">
                          <i data-lucide="eye" class="ic-xs"></i> Detail
                        </button>
                      </td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>`;

      u.$$('[data-tp-school-detail]', bodySlot).forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-tp-school-detail');
          const found = rows.find((s) => s.id === sid);
          if (found) openSchoolStudentDetailModal(found);
        });
      });

      u.icons(bodySlot);
    };

    const paintShell = () => {
      const counts = overview?.counts || { total: 0, grade10: 0, grade11: 0, grade12: 0 };
      const schoolLabel = getSchoolDisplayName();

      containerEl.innerHTML = `
        <div class="card p-5 stack-4 tp-school-panel">
          <div class="flex items-start justify-between gap-3 flex-wrap">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="h-card c-ink" data-no-translate="true">Progres Siswa ${u.esc(schoolLabel)}</h3>
                <span class="badge badge-emerald">${counts.total} Siswa</span>
              </div>
              <p class="t-xs fw-6 c-muted mt-1">
                Otomatis terhubung dengan seluruh siswa Kelas 10, 11, dan 12 di sekolah yang sama tanpa perlu kode gabung.
              </p>
            </div>
            <button type="button" class="btn btn-secondary btn-xs" data-tp-school-refresh>
              <i data-lucide="refresh-cw" class="ic-xs"></i> Segarkan
            </button>
          </div>

          <div class="tp-school-controls">
            <div class="tp-school-pills" role="tablist" aria-label="Filter Tingkat Kelas">
              <button type="button" class="tp-school-pill ${gradeFilter === 'all' ? 'active' : ''}" data-tp-grade="all">
                Semua (10–12) <span class="tp-school-pill-cnt">${counts.total}</span>
              </button>
              <button type="button" class="tp-school-pill ${gradeFilter === 10 ? 'active' : ''}" data-tp-grade="10">
                Kelas 10 <span class="tp-school-pill-cnt">${counts.grade10}</span>
              </button>
              <button type="button" class="tp-school-pill ${gradeFilter === 11 ? 'active' : ''}" data-tp-grade="11">
                Kelas 11 <span class="tp-school-pill-cnt">${counts.grade11}</span>
              </button>
              <button type="button" class="tp-school-pill ${gradeFilter === 12 ? 'active' : ''}" data-tp-grade="12">
                Kelas 12 <span class="tp-school-pill-cnt">${counts.grade12}</span>
              </button>
            </div>

            <div class="tp-school-tools">
              <div class="tp-school-search-wrap">
                <i data-lucide="search" class="ic-xs tp-school-search-ico"></i>
                <input
                  type="search"
                  class="input tp-school-search-input"
                  data-tp-school-search
                  value="${u.esc(searchQuery)}"
                  placeholder="Cari nama siswa…"
                  aria-label="Cari nama siswa"
                />
              </div>
              <select class="input tp-school-sort-select" data-tp-school-sort aria-label="Urutkan siswa">
                <option value="xp" ${sortBy === 'xp' ? 'selected' : ''}>XP Tertinggi</option>
                <option value="mountains" ${sortBy === 'mountains' ? 'selected' : ''}>Gunung Terbanyak</option>
                <option value="accuracy" ${sortBy === 'accuracy' ? 'selected' : ''}>Akurasi Soal Tertinggi</option>
                <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>Aktivitas Terbaru</option>
              </select>
            </div>
          </div>

          <div data-tp-school-body></div>
        </div>`;

      u.$$('[data-tp-grade]', containerEl).forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-tp-grade');
          gradeFilter = val === 'all' ? 'all' : Number(val);
          u.$$('[data-tp-grade]', containerEl).forEach((b) =>
            b.classList.toggle('active', b.getAttribute('data-tp-grade') === String(gradeFilter))
          );
          paintTableOnly();
        });
      });

      u.$('[data-tp-school-search]', containerEl)?.addEventListener('input', (e) => {
        searchQuery = e.target.value || '';
        paintTableOnly();
      });

      u.$('[data-tp-school-sort]', containerEl)?.addEventListener('change', (e) => {
        sortBy = e.target.value || 'xp';
        paintTableOnly();
      });

      u.$('[data-tp-school-refresh]', containerEl)?.addEventListener('click', async () => {
        if (typeof opts.onRefresh === 'function') {
          opts.onRefresh();
          return;
        }
        await refresh();
      });

      u.icons(containerEl);
      paintTableOnly();
    };

    const refresh = async () => {
      loading = true;
      paintTableOnly();
      overview = await getSchoolStudentsOverview(null);
      loading = false;
      paintShell();
    };

    paintShell();
    if (!overview) {
      refresh();
    }

    return { refresh };
  }

  EK.teacherService = {
    cleanNuptk,
    formatNuptk,
    validateNuptk,
    cleanNip,
    formatNip,
    validateNip,
    validateTeacherIdentities,
    classifyTeacherEmail,
    resolveTeacherVerification,
    renderVerificationBadgeHtml,
    renderPendingVerificationBannerHtml,
    recommendPasFotoBg,
    generateJoinCode,
    registerLocalIdentity,
    registerLocalNuptk,
    checkTeacherIdentityAvailable,
    checkNuptkAvailable,
    lookupTeacherEmailByIdentity,
    lookupTeacherEmailByNuptk,
    updateTeacherProfile,
    listTeacherClasses,
    createClass,
    archiveClass,
    getClassStudentsWithProgress,
    subscribeClassMembers,
    getLeagueMetaForXp,
    removeClassMember,
    listClassAssignments,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    listAssignmentSubmissions,
    listExamGuardSessions,
    startOrResumeExamSession,
    saveExamGuardDraft,
    recordExamViolation,
    unlockExamSession,
    listClassAnnouncements,
    uploadClassMaterial,
    createAnnouncement,
    deleteAnnouncement,
    computeWeakChaptersHeatmap,
    buildGradesCsv,
    exportGradesCsv,
    joinClassByCode,
    listStudentJoinedClasses,
    loadStudentClassFeed,
    submitAssignmentResult,
    resolveQuestionsForAssignment,
    formatRelativeTimeId,
    getSchoolStudentsOverview,
    getSchoolStudentDetail,
    openSchoolStudentDetailModal,
    mountSchoolStudentsPanel,
  };
})();
