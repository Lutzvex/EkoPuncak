// Teacher Portal & Student Class Sync Service
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  fetchExamGuardSessionsMobile,
  normalizeSchoolName,
  recordExamViolationMobile,
  saveExamGuardDraftMobile,
  startOrResumeExamSessionMobile,
  supabase,
  SUPABASE_CONFIG,
  TABLES,
  unlockExamSessionMobile,
} from '../config/supabase-mobile';
import { buildExamGuardAssignmentFields } from './exam-guard-mobile';
import { getLeagueForXP } from '../theme/colors';
import { CHAPTERS } from '../data/curriculum-data';
import {
  MOUNTAINS,
  MOUNTAIN_BY_ID,
  getMountainEntry,
  hasMountainConquered,
  sanitizeExpeditionProgress,
  summarizeExpedition,
  formatElevation,
} from '../data/mountains-expedition';
import {
  classifyTeacherEmail,
  cleanNip,
  cleanNuptk,
  formatAsnLabel,
  formatNip,
  formatNuptk,
  resolveTeacherVerification,
  validateNipOrNiPppk,
  validateNuptk,
  validateTeacherIdentities,
} from './teacher-identity-validator';

const CACHE_KEY = '@ekopuncak_teacher_portal_cache_v1';
const NUPTK_CACHE_KEY = '@ekopuncak_teacher_nuptk_reg_v1';

export {
  classifyTeacherEmail,
  cleanNip,
  cleanNuptk,
  fetchExamGuardSessionsMobile,
  formatAsnLabel,
  formatNip,
  formatNuptk,
  recordExamViolationMobile,
  resolveTeacherVerification,
  saveExamGuardDraftMobile,
  startOrResumeExamSessionMobile,
  unlockExamSessionMobile,
  validateNipOrNiPppk,
  validateNuptk,
  validateTeacherIdentities,
};

export function validateNip(raw) {
  return validateNipOrNiPppk(raw);
}

export function recommendPasFotoBg(birthYear) {
  const y = parseInt(String(birthYear || '').replace(/\D/g, ''), 10);
  if (!y || y < 1940 || y > 2010) return 'blue';
  return y % 2 === 1 ? 'red' : 'blue';
}

export function generateJoinCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'EKO';
  for (let i = 0; i < 3; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

async function readCache() {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        classes: Array.isArray(parsed.classes) ? parsed.classes : [],
        members: Array.isArray(parsed.members) ? parsed.members : [],
        assignments: Array.isArray(parsed.assignments) ? parsed.assignments : [],
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
        announcements: Array.isArray(parsed.announcements) ? parsed.announcements : [],
      };
    }
  } catch (e) {}
  return { classes: [], members: [], assignments: [], submissions: [], announcements: [] };
}

async function writeCache(data) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (e) {}
}

export async function registerLocalIdentity({ nuptk = '', nip = '', email = '' } = {}) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return;
  const cNuptk = String(nuptk || '').replace(/\D/g, '');
  const cNip = String(nip || '').replace(/\D/g, '');
  try {
    const raw = await AsyncStorage.getItem(NUPTK_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (cNuptk.length === 16) map[cNuptk] = cleanEmail;
    if (cNip.length === 18) map[cNip] = cleanEmail;
    await AsyncStorage.setItem(NUPTK_CACHE_KEY, JSON.stringify(map));
  } catch (e) {}
}

export async function registerLocalNuptk(nuptk, email) {
  return registerLocalIdentity({ nuptk, email });
}

export async function checkTeacherIdentityAvailable({ nuptk = null, nip = null, excludeUserId = null } = {}) {
  const check = validateTeacherIdentities({ nuptk: nuptk || '', nip: nip || '' });
  if (!check.ok) return { ok: false, available: false, field: check.field, error: check.error };
  try {
    const { data, error } = await supabase.rpc('check_teacher_identity_available', {
      p_nuptk: check.nuptk,
      p_nip: check.nip,
      p_exclude_user_id: excludeUserId ? String(excludeUserId) : null,
    });
    if (!error && data && typeof data === 'object' && 'available' in data) {
      return data;
    }
  } catch (e) {
    if (check.nuptk && !excludeUserId) {
      try {
        const { data: avail, error: err2 } = await supabase.rpc('check_nuptk_available', { p_nuptk: check.nuptk });
        if (!err2 && avail === false) {
          return { ok: true, available: false, field: 'nuptk', error: 'NUPTK ini sudah terdaftar di Portal Guru EkoPuncak.' };
        }
      } catch (e2) {}
    }
  }
  return { ok: true, available: true };
}

export async function checkNuptkAvailable(rawNuptk) {
  const check = validateNuptk(rawNuptk);
  if (!check.ok) return { ok: false, available: false, error: check.error };
  return checkTeacherIdentityAvailable({ nuptk: check.clean });
}

export async function lookupTeacherEmailByIdentity(rawIdentifier) {
  const clean = String(rawIdentifier || '').replace(/\D/g, '');
  if (clean.length !== 16 && clean.length !== 18) {
    return { ok: false, error: 'Format NUPTK harus 16 digit dan NIP/NI PPPK harus 18 digit.' };
  }
  const label = clean.length === 18 ? 'NIP / NI PPPK' : 'NUPTK';
  try {
    const { data, error } = await supabase.rpc('lookup_teacher_email_by_identity', { p_identifier: clean });
    if (!error && data?.ok && data?.email) {
      return { ok: true, email: String(data.email).trim().toLowerCase(), matchedBy: data.matched_by || (clean.length === 18 ? 'nip' : 'nuptk') };
    }
    if (!error && data?.error) {
      const raw = await AsyncStorage.getItem(NUPTK_CACHE_KEY);
      const localMap = raw ? JSON.parse(raw) : {};
      if (localMap[clean]) return { ok: true, email: localMap[clean] };
      return { ok: false, error: data.error };
    }
  } catch (e) {
    if (clean.length === 16) {
      try {
        const { data: legacyData, error: legacyErr } = await supabase.rpc('lookup_teacher_email_by_nuptk', { p_nuptk: clean });
        if (!legacyErr && legacyData?.ok && legacyData?.email) {
          return { ok: true, email: String(legacyData.email).trim().toLowerCase(), matchedBy: 'nuptk' };
        }
      } catch (e2) {}
    }
    try {
      const raw = await AsyncStorage.getItem(NUPTK_CACHE_KEY);
      const localMap = raw ? JSON.parse(raw) : {};
      if (localMap[clean]) return { ok: true, email: localMap[clean] };
    } catch (e2) {}
  }
  return { ok: false, error: `${label} tidak ditemukan pada akun Portal Guru EkoPuncak.` };
}

export async function lookupTeacherEmailByNuptk(rawNuptk) {
  return lookupTeacherEmailByIdentity(rawNuptk);
}

export async function updateTeacherProfileCloud(userId, patch = {}) {
  if (!userId) return { ok: false, error: 'User ID kosong.' };
  const cleanPatch = { role: 'teacher' };
  if (patch.email !== undefined) {
    cleanPatch.email = String(patch.email || '').trim().toLowerCase();
  }
  if (patch.full_name !== undefined || patch.name !== undefined) {
    cleanPatch.full_name = String(patch.full_name ?? patch.name ?? '').trim();
  }
  if (patch.school !== undefined || patch.school_name !== undefined) {
    cleanPatch.school = normalizeSchoolName(patch.school ?? patch.school_name ?? '');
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

  const safeMutablePatch = { ...cleanPatch };
  delete safeMutablePatch.role;
  delete safeMutablePatch.verification_status;
  delete safeMutablePatch.verification_method;

  const devWarn = (...args) => {
    if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn(...args);
  };

  let lastErr = null;
  try {
    const { data: sessData } = await supabase.auth.getSession();
    const authUid = sessData?.session?.user?.id || '';
    if (!authUid || authUid !== userId) {
      return { ok: true, cloud: false, error: 'Sesi cloud aktif belum siap.' };
    }

    const nowIso = new Date().toISOString();
    /* Pola RLS-Aman: UPDATE baris milik authUid dulu hanya dengan kolom aman (tanpa menyentuh role/verification_status) */
    const { data: updRows, error: updErr } = await supabase
      .from(TABLES.profiles)
      .update({ ...safeMutablePatch, updated_at: nowIso })
      .eq('id', authUid)
      .select('id');
    if (!updErr && Array.isArray(updRows) && updRows.length > 0) {
      return { ok: true, cloud: true };
    }
    if (updErr) {
      lastErr = updErr;
      devWarn('[EkoPuncak Mobile TeacherService] update public.profiles tertunda:', updErr.code || '', updErr.message || updErr);
    }

    /* Jika baris profil belum ada (0 rows updated), lakukan INSERT awal */
    if (!updErr && (!Array.isArray(updRows) || updRows.length === 0)) {
      const insertRow = { id: authUid, ...cleanPatch, updated_at: nowIso };
      const { error: insErr } = await supabase.from(TABLES.profiles).insert(insertRow);
      if (!insErr) return { ok: true, cloud: true };
      lastErr = insErr;
      devWarn('[EkoPuncak Mobile TeacherService] insert awal public.profiles tertunda:', insErr.code || '', insErr.message || insErr);
    }

    if (lastErr && (lastErr.code === 'PGRST204' || lastErr.code === '42703' || /column|schema cache/i.test(String(lastErr.message || '')))) {
      const minimalRow = {
        ...(safeMutablePatch.email !== undefined ? { email: safeMutablePatch.email } : {}),
        ...(safeMutablePatch.full_name !== undefined ? { full_name: safeMutablePatch.full_name } : {}),
        ...(safeMutablePatch.school !== undefined ? { school: safeMutablePatch.school } : {}),
        updated_at: nowIso,
      };
      const { error: minErr } = await supabase.from(TABLES.profiles).update(minimalRow).eq('id', authUid);
      if (!minErr) return { ok: true, cloud: true, partial: true };
      lastErr = minErr;
      devWarn('[EkoPuncak Mobile TeacherService] fallback minimal update public.profiles tertunda:', minErr.code || '', minErr.message || minErr);
    }
  } catch (e) {
    lastErr = e;
    devWarn('[EkoPuncak Mobile TeacherService] Exception saat updateTeacherProfileCloud:', e?.message || e);
  }
  return { ok: true, cloud: false, error: lastErr ? (lastErr.message || String(lastErr)) : 'unknown' };
}

function countMountainsConquered(expProg) {
  if (!expProg || typeof expProg !== 'object') return 0;
  return Number(summarizeExpedition(expProg).conqueredCount) || 0;
}

function normalizeStudentRow(r) {
  const expProg = r.mountain_expedition_progress || {};
  const xp = Number(r.xp || r.xp_total || 0);
  const league = getLeagueMetaForXp(xp);
  const chScores = r.chapter_quiz_scores && typeof r.chapter_quiz_scores === 'object' ? r.chapter_quiz_scores : {};
  const masteredChapters = Object.values(chScores).filter((c) => Number(c?.score || c?.bestScore || 0) >= 80).length;
  const totalCh = Number(r.grade) === 10 ? 12 : Number(r.grade) === 12 ? 9 : 10;
  const masteryPct = Math.min(100, Math.round((masteredChapters / Math.max(1, totalCh)) * 100));
  return {
    student_id: r.student_id || r.id,
    joined_at: r.joined_at || new Date().toISOString(),
    full_name: r.full_name || r.name || 'Siswa EkoPuncak',
    email: r.email || '',
    school: r.school || 'SMA Indonesia',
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
    chapter_quiz_scores: chScores,
    question_attempts: r.question_attempts && typeof r.question_attempts === 'object' ? r.question_attempts : {},
    masteredChapters,
    masteryPct,
    updated_at: r.updated_at || r.joined_at || new Date().toISOString(),
  };
}

export async function listTeacherClasses(teacherId) {
  if (!teacherId) return [];
  const cache = await readCache();
  try {
    const { data, error } = await supabase
      .from(TABLES.classes)
      .select('*')
      .eq('teacher_id', teacherId)
      .eq('is_archived', false)
      .order('created_at', { ascending: false });
    if (!error && Array.isArray(data)) {
      cache.classes = data;
      await writeCache(cache);
      return data;
    }
  } catch (e) {}
  return cache.classes.filter((c) => c.teacher_id === teacherId && !c.is_archived);
}

export async function createTeacherClass({ teacherId, name, grade = 11, academicYear = '2026/2027' }) {
  const cleanName = String(name || '').trim();
  const cleanGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
  if (!teacherId || !cleanName) return { ok: false, error: 'Nama rombel wajib diisi.' };
  const joinCode = generateJoinCode();
  try {
    const { data, error } = await supabase
      .from(TABLES.classes)
      .insert({
        teacher_id: teacherId,
        name: cleanName,
        grade: cleanGrade,
        join_code: joinCode,
        academic_year: academicYear,
      })
      .select()
      .single();
    if (!error && data) {
      const cache = await readCache();
      cache.classes = [data, ...cache.classes.filter((c) => c.id !== data.id)];
      await writeCache(cache);
      return { ok: true, data };
    }
    if (error) return { ok: false, error: error.message };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal membuat kelas.' };
  }
  return { ok: false, error: 'Gagal membuat kelas baru.' };
}

export async function getClassStudentsWithProgress(classId) {
  if (!classId) return [];
  try {
    const { data, error } = await supabase.rpc('get_teacher_class_roster_progress', { p_class_id: classId });
    if (!error && data?.ok && Array.isArray(data.students)) {
      return data.students.map(normalizeStudentRow);
    }
  } catch (e) {}

  try {
    const { data: members } = await supabase
      .from(TABLES.classMembers)
      .select('student_id, joined_at')
      .eq('class_id', classId);
    if (!Array.isArray(members) || !members.length) return [];
    const ids = members.map((m) => m.student_id);
    const [{ data: profs }, { data: syncs }] = await Promise.all([
      supabase.from(TABLES.profiles).select('*').in('id', ids),
      supabase.from(TABLES.userSyncState).select('*').in('user_id', ids),
    ]);
    const pMap = new Map((profs || []).map((p) => [String(p.id), p]));
    const uMap = new Map((syncs || []).map((u) => [String(u.user_id), u]));
    return members.map((m) => {
      const p = pMap.get(String(m.student_id)) || {};
      const u = uMap.get(String(m.student_id)) || {};
      return normalizeStudentRow({
        student_id: m.student_id,
        joined_at: m.joined_at,
        full_name: p.full_name || u.full_name || 'Siswa EkoPuncak',
        email: p.email || u.email || '',
        school: p.school || u.school || 'SMA Indonesia',
        grade: u.grade || p.grade || 11,
        xp: Math.max(Number(u.xp_total) || 0, Number(p.xp_total) || 0),
        xp_today: Number(u.xp_today || p.xp_today) || 0,
        streak: Math.max(Number(u.streak_days) || 0, Number(p.streak_days) || 0),
        avatar_initials: u.avatar_config?.initials || p.avatar_config?.initials || 'EP',
        avatar_url: u.avatar_url || p.avatar_url || '',
        avatar_config: u.avatar_config || p.avatar_config || {},
        completed_videos: u.completed_videos || [],
        completed_pdfs: u.completed_pdfs || [],
        chapter_quiz_scores: u.chapter_quiz_scores || {},
        question_attempts: u.question_attempts || {},
        mountain_expedition_progress: u.mountain_expedition_progress || u.study_state?.mountainExpeditionProgress || {},
        updated_at: u.updated_at || p.updated_at || m.joined_at,
      });
    });
  } catch (e) {}
  return [];
}

export function subscribeClassMembersMobile(classIds = [], onChange) {
  const ids = Array.isArray(classIds) ? classIds.map((id) => String(id || '').trim()).filter(Boolean) : [];
  if (!ids.length || !supabase || typeof supabase.channel !== 'function') {
    return () => {};
  }
  const idSet = new Set(ids);
  let closed = false;
  const topic = `ekopuncak-mobile-members-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  let ch = null;
  try {
    ch = supabase
      .channel(topic)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: TABLES.classMembers || 'class_members' },
        (payload) => {
          if (closed) return;
          const nextRow = payload && payload.new;
          const oldRow = payload && payload.old;
          const cid = String((nextRow && nextRow.class_id) || (oldRow && oldRow.class_id) || '').trim();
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
      try { if (typeof supabase.removeChannel === 'function') Promise.resolve(supabase.removeChannel(ch)).catch(() => {}); } catch (e) {}
      ch = null;
    }
  };
}

export async function listTeacherAssignments(teacherId, classId = '') {
  try {
    let qb = supabase.from(TABLES.teacherAssignments).select('*').order('created_at', { ascending: false });
    if (classId) qb = qb.eq('class_id', classId);
    else if (teacherId) qb = qb.eq('teacher_id', teacherId);
    const { data, error } = await qb;
    if (!error && Array.isArray(data)) return data;
  } catch (e) {}
  return [];
}

export async function listAssignmentSubmissions(assignmentIds = []) {
  const clean = assignmentIds.filter(Boolean);
  if (!clean.length) return [];
  try {
    const { data, error } = await supabase
      .from(TABLES.assignmentSubmissions)
      .select('*')
      .in('assignment_id', clean)
      .order('submitted_at', { ascending: false });
    if (!error && Array.isArray(data)) return data;
  } catch (e) {}
  return [];
}

export async function listExamGuardSessionsMobile(assignmentIds = [], studentId = '') {
  return fetchExamGuardSessionsMobile(assignmentIds, studentId);
}

export async function createTeacherAssignmentMobile(payload = {}) {
  const eg = buildExamGuardAssignmentFields(payload);
  const rawDuration = Number(payload.duration_minutes);
  if (eg.exam_guard_enabled && (!Number.isFinite(rawDuration) || rawDuration <= 0)) {
    return { ok: false, error: 'Batas durasi (menit) wajib lebih dari 0 saat Mode Ujian Aman aktif.' };
  }
  const cleanTitle = String(payload.title || '').trim();
  if (!payload.class_id || !payload.teacher_id || !cleanTitle) {
    return { ok: false, error: 'Judul tugas dan kelas target wajib diisi.' };
  }
  const insertPayload = {
    class_id: payload.class_id,
    teacher_id: payload.teacher_id,
    title: cleanTitle,
    description: String(payload.description || '').trim(),
    assignment_type: ['quiz_hots', 'custom_quiz', 'pdf_reading'].includes(payload.assignment_type)
      ? payload.assignment_type
      : 'quiz_hots',
    question_ids: Array.isArray(payload.question_ids) ? payload.question_ids : [],
    custom_questions: Array.isArray(payload.custom_questions) ? payload.custom_questions : [],
    due_at: payload.due_at || null,
    duration_minutes: Math.max(
      1,
      Math.min(360, Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : 45)
    ),
    kktp_score: Math.min(100, Math.max(0, Number(payload.kktp_score ?? 80))),
    is_published: payload.is_published !== false,
    ...eg,
  };

  try {
    const { data, error } = await supabase
      .from(TABLES.teacherAssignments)
      .insert(insertPayload)
      .select()
      .single();
    if (!error && data) return { ok: true, data };
    if (error && (error.code === 'PGRST204' || error.code === '42703' || /exam_guard|schema cache/i.test(String(error.message || '')))) {
      if (eg.exam_guard_enabled) {
        return {
          ok: false,
          error: 'Layanan Mode Ujian Aman belum aktif di server EkoPuncak. Silakan coba lagi nanti.',
        };
      }
      const {
        exam_guard_enabled: _e1,
        exam_guard_max_violations: _e2,
        exam_guard_lock_action: _e3,
        exam_guard_require_app: _e4,
        exam_guard_shuffle_questions: _e5,
        exam_guard_shuffle_options: _e6,
        ...legacyPayload
      } = insertPayload;
      const { data: legData, error: legErr } = await supabase
        .from(TABLES.teacherAssignments)
        .insert(legacyPayload)
        .select()
        .single();
      if (!legErr && legData) return { ok: true, data: { ...eg, ...legData } };
      return { ok: false, error: legErr?.message || 'Gagal membuat tugas.' };
    }
    return { ok: false, error: error?.message || 'Gagal membuat tugas.' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal membuat tugas.' };
  }
}

export async function updateTeacherAssignmentMobile(assignmentId, teacherId, payload = {}) {
  if (!assignmentId || !teacherId) {
    return { ok: false, error: 'ID tugas atau akun guru tidak valid.' };
  }
  const eg = buildExamGuardAssignmentFields(payload);
  const rawDuration = Number(payload.duration_minutes);
  if (eg.exam_guard_enabled && (!Number.isFinite(rawDuration) || rawDuration <= 0)) {
    return { ok: false, error: 'Batas durasi (menit) wajib lebih dari 0 saat Mode Ujian Aman aktif.' };
  }

  const patch = {
    ...(payload.title !== undefined ? { title: String(payload.title || '').trim() } : {}),
    ...(payload.description !== undefined ? { description: String(payload.description || '').trim() } : {}),
    ...(payload.due_at !== undefined ? { due_at: payload.due_at || null } : {}),
    ...(payload.kktp_score !== undefined
      ? { kktp_score: Math.min(100, Math.max(0, Number(payload.kktp_score ?? 80))) }
      : {}),
    duration_minutes: Math.max(
      1,
      Math.min(360, Number.isFinite(rawDuration) && rawDuration > 0 ? Math.round(rawDuration) : 45)
    ),
    ...eg,
  };

  if (patch.title !== undefined && !patch.title) {
    return { ok: false, error: 'Judul tugas tidak boleh kosong.' };
  }

  try {
    const { data, error } = await supabase
      .from(TABLES.teacherAssignments)
      .update(patch)
      .eq('id', assignmentId)
      .eq('teacher_id', teacherId)
      .select()
      .single();
    if (!error && data) return { ok: true, data };
    if (error && (error.code === 'PGRST204' || error.code === '42703' || /exam_guard|schema cache/i.test(String(error.message || '')))) {
      if (eg.exam_guard_enabled) {
        return {
          ok: false,
          error: 'Layanan Mode Ujian Aman belum aktif di server EkoPuncak. Silakan coba lagi nanti.',
        };
      }
      const {
        exam_guard_enabled: _e1,
        exam_guard_max_violations: _e2,
        exam_guard_lock_action: _e3,
        exam_guard_require_app: _e4,
        exam_guard_shuffle_questions: _e5,
        exam_guard_shuffle_options: _e6,
        ...legacyPatch
      } = patch;
      const { data: legData, error: legErr } = await supabase
        .from(TABLES.teacherAssignments)
        .update(legacyPatch)
        .eq('id', assignmentId)
        .eq('teacher_id', teacherId)
        .select()
        .single();
      if (!legErr && legData) return { ok: true, data: { ...eg, ...legData } };
      return { ok: false, error: legErr?.message || 'Gagal memperbarui pengaturan tugas.' };
    }
    return { ok: false, error: error?.message || 'Gagal memperbarui pengaturan tugas.' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal memperbarui pengaturan tugas.' };
  }
}

export async function listClassAnnouncements(teacherId, classId = '') {
  try {
    let qb = supabase.from(TABLES.classAnnouncements).select('*').order('created_at', { ascending: false });
    if (classId) qb = qb.eq('class_id', classId);
    else if (teacherId) qb = qb.eq('teacher_id', teacherId);
    const { data, error } = await qb;
    if (!error && Array.isArray(data)) return data;
  } catch (e) {}
  return [];
}

export async function createQuickAnnouncement({ classId, teacherId, title, body }) {
  const cleanTitle = String(title || '').trim();
  const cleanBody = String(body || '').trim();
  if (!classId || !teacherId || !cleanTitle) {
    return { ok: false, error: 'Pilih kelas dan isi judul pengumuman.' };
  }
  try {
    const { data, error } = await supabase
      .from(TABLES.classAnnouncements)
      .insert({
        class_id: classId,
        teacher_id: teacherId,
        title: cleanTitle,
        body: cleanBody,
      })
      .select()
      .single();
    if (!error && data) return { ok: true, data };
    if (error) return { ok: false, error: error.message };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal mengirim pengumuman.' };
  }
  return { ok: false, error: 'Gagal mengirim pengumuman.' };
}

export function computeWeakChapters(students = [], grade = 11) {
  const buckets = new Map();
  const resolveTitle = (id) => {
    const found = CHAPTERS.find((c) => c.id === id);
    return found ? found.title : String(id || 'Topik Ekonomi').replace(/[_-]+/g, ' ');
  };
  const bump = (key, title, wrong, total) => {
    const cur = buckets.get(key) || { id: key, title, wrong: 0, total: 0 };
    cur.wrong += wrong;
    cur.total += total;
    buckets.set(key, cur);
  };
  students.forEach((st) => {
    Object.entries(st.question_attempts || {}).forEach(([gid, map]) => {
      if (!map || typeof map !== 'object') return;
      let w = 0;
      let t = 0;
      Object.values(map).forEach((e) => {
        if (!e || typeof e !== 'object') return;
        t += 1;
        if (e.isCorrect === false || e.correct === false) w += 1;
      });
      if (t > 0) bump(gid, resolveTitle(gid), w, t);
    });
    Object.entries(st.chapter_quiz_scores || {}).forEach(([chId, rec]) => {
      const sc = Number(rec?.score ?? rec?.bestScore);
      if (!Number.isFinite(sc)) return;
      bump(chId, resolveTitle(chId), Math.round(((100 - Math.min(100, Math.max(0, sc))) / 100) * 5), 5);
    });
  });

  const rows = Array.from(buckets.values())
    .map((b) => ({ ...b, errorRate: b.total > 0 ? Math.round((b.wrong / b.total) * 100) : 0 }))
    .filter((b) => b.total > 0)
    .sort((a, b) => b.errorRate - a.errorRate || b.wrong - a.wrong)
    .slice(0, 5);

  if (rows.length > 0) return { hasData: true, items: rows };
  return {
    hasData: false,
    items: CHAPTERS.filter((c) => Number(c.kelas || c.grade_level) === Number(grade))
      .slice(0, 4)
      .map((c) => ({ id: c.id, title: c.title, wrong: 0, total: 0, errorRate: 0 })),
  };
}

// Sisi Siswa: Gabung Kelas, Feed Tugas & Kumpul Skor
export async function joinClassByCodeMobile(rawCode) {
  const clean = String(rawCode || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (clean.length !== 6) {
    return { ok: false, error: 'Kode kelas harus tepat 6 karakter huruf/angka.' };
  }
  try {
    const { data, error } = await supabase.rpc('join_class_by_code', { p_code: clean });
    if (error) return { ok: false, error: error.message || 'Gagal bergabung ke kelas.' };
    if (data?.ok) return { ok: true, data };
    return { ok: false, error: data?.error || 'Kode kelas tidak ditemukan.' };
  } catch (e) {
    return { ok: false, error: 'Koneksi sedang terganggu. Coba lagi sebentar.' };
  }
}

export async function removeClassMemberMobile(classId, studentId) {
  if (!classId || !studentId) {
    return { ok: false, error: 'Data kelas tidak lengkap.' };
  }
  try {
    const { error } = await supabase
      .from(TABLES.classMembers)
      .delete()
      .eq('class_id', classId)
      .eq('student_id', studentId);
    if (error) {
      return { ok: false, error: error.message || 'Gagal keluar dari kelas.' };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'Koneksi sedang terganggu. Coba lagi sebentar.' };
  }
}

export async function loadStudentClassFeedMobile(studentId) {
  if (!studentId) return { classes: [], assignments: [], submissions: [], examSessions: [], announcements: [] };
  try {
    const { data: memberships, error } = await supabase
      .from(TABLES.classMembers)
      .select('class_id, joined_at')
      .eq('student_id', studentId);
    if (error || !Array.isArray(memberships) || !memberships.length) {
      return { classes: [], assignments: [], submissions: [], examSessions: [], announcements: [] };
    }
    const classIds = memberships.map((m) => m.class_id);
    const [{ data: clsRows }, { data: aRows }, { data: anRows }] = await Promise.all([
      supabase.from(TABLES.classes).select('*').in('id', classIds).eq('is_archived', false),
      supabase.from(TABLES.teacherAssignments).select('*').in('class_id', classIds).eq('is_published', true).order('created_at', { ascending: false }),
      supabase.from(TABLES.classAnnouncements).select('*').in('class_id', classIds).order('created_at', { ascending: false }),
    ]);

    const teacherIds = Array.from(new Set((clsRows || []).map((c) => c.teacher_id).filter(Boolean)));
    let teacherMap = new Map();
    if (teacherIds.length) {
      const { data: tProfs } = await supabase
        .from(TABLES.profiles)
        .select('id, full_name, school, teacher_avatar_bg, avatar_url, avatar_config, verification_status, teacher_asn_type')
        .in('id', teacherIds);
      teacherMap = new Map((tProfs || []).map((p) => [String(p.id), p]));
    }
    const classes = (clsRows || []).map((c) => {
      const tp = teacherMap.get(String(c.teacher_id)) || {};
      return {
        ...c,
        teacher_name: tp.full_name || 'Guru Ekonomi',
        teacher_school: tp.school || 'SMA Indonesia',
        teacher_avatar_bg: tp.teacher_avatar_bg || '',
        teacher_avatar_url: tp.avatar_url || '',
        teacher_avatar_config: tp.avatar_config || null,
        teacher_verification_status: tp.verification_status || 'pending',
        teacher_asn_type: tp.teacher_asn_type || null,
      };
    });
    const classMap = new Map(classes.map((c) => [c.id, c]));
    const assignments = (aRows || []).map((a) => ({ ...a, class_name: classMap.get(a.class_id)?.name || '' }));
    let submissions = [];
    let examSessions = [];
    if (assignments.length) {
      const asgIds = assignments.map((a) => a.id);
      const guardedIds = assignments.filter((a) => Boolean(a.exam_guard_enabled)).map((a) => a.id);
      const [{ data: sRows }, sessRows] = await Promise.all([
        supabase
          .from(TABLES.assignmentSubmissions)
          .select('*')
          .eq('student_id', studentId)
          .in('assignment_id', asgIds),
        guardedIds.length ? fetchExamGuardSessionsMobile(guardedIds, studentId) : Promise.resolve([]),
      ]);
      submissions = Array.isArray(sRows) ? sRows : [];
      examSessions = Array.isArray(sessRows) ? sessRows : [];
    }
    const announcements = (anRows || []).map((an) => ({ ...an, class_name: classMap.get(an.class_id)?.name || '' }));
    return { classes, assignments, submissions, examSessions, announcements };
  } catch (e) {
    return { classes: [], assignments: [], submissions: [], examSessions: [], announcements: [] };
  }
}

export async function submitAssignmentResultMobile({ assignmentId, studentId, score, correctCount, totalQuestions, answers = {} }) {
  try {
    const { data, error } = await supabase
      .from(TABLES.assignmentSubmissions)
      .upsert(
        {
          assignment_id: assignmentId,
          student_id: studentId,
          score: Math.round(Number(score) || 0),
          correct_count: Number(correctCount) || 0,
          total_questions: Number(totalQuestions) || 0,
          answers,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: 'assignment_id,student_id' }
      )
      .select()
      .single();
    if (!error && data) return { ok: true, data };
    return { ok: false, error: error?.message || 'Gagal menyimpan hasil tugas.' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal menyimpan hasil tugas.' };
  }
}

// Progres Siswa Satu Sekolah (Otomatis Lintas Kelas 10, 11, 12)
const SCHOOL_LEAGUE_TIERS = {
  bronze: { id: 'bronze', name: 'Liga Perunggu', color: '#B45309', bg: '#FEF3C7', darkBg: 'rgba(180,83,9,0.25)', darkColor: '#FCD34D' },
  silver: { id: 'silver', name: 'Liga Perak', color: '#475569', bg: '#F1F5F9', darkBg: 'rgba(148,163,184,0.22)', darkColor: '#E2E8F0' },
  gold: { id: 'gold', name: 'Liga Emas', color: '#A16207', bg: '#FEF9C3', darkBg: 'rgba(234,179,8,0.24)', darkColor: '#FDE047' },
  sapphire: { id: 'sapphire', name: 'Liga Safir', color: '#0369A1', bg: '#E0F2FE', darkBg: 'rgba(14,165,233,0.22)', darkColor: '#7DD3FC' },
  emerald: { id: 'emerald', name: 'Liga Zamrud', color: '#047857', bg: '#ECFDF5', darkBg: 'rgba(16,185,129,0.22)', darkColor: '#6EE7B7' },
  diamond: { id: 'diamond', name: 'Liga Berlian', color: '#0284C7', bg: '#E0F2FE', darkBg: 'rgba(56,189,248,0.22)', darkColor: '#BAE6FD' },
  zenith: { id: 'zenith', name: 'Liga Zenit', color: '#7E22CE', bg: '#F3E8FF', darkBg: 'rgba(168,85,247,0.24)', darkColor: '#E9D5FF' },
};

export function getLeagueMetaForXp(xp) {
  const val = Math.max(0, Number(xp) || 0);
  const base = getLeagueForXP(val);
  const key = base?.id && SCHOOL_LEAGUE_TIERS[base.id] ? base.id : 'bronze';
  return { ...SCHOOL_LEAGUE_TIERS[key], name: base?.name || SCHOOL_LEAGUE_TIERS[key].name };
}

export function formatRelativeTimeId(iso) {
  if (!iso) return 'Belum aktif';
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts) || ts <= 0) return 'Belum aktif';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} hr lalu`;
  try {
    return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch (e) {
    return String(iso).slice(0, 10);
  }
}

export function summarizeStudentMountainsMobile(expProg, fallbackCount = 0, fallbackPosts = 0, fallbackHighestId = '') {
  const safe = sanitizeExpeditionProgress(expProg && typeof expProg === 'object' ? expProg : {});
  let completedCount = 0;
  let totalPosts = 0;
  let totalStars = 0;
  let highestConquered = null;
  let highestActive = null;
  const activeMountains = [];

  MOUNTAINS.forEach((m) => {
    const entry = getMountainEntry(safe, m.id);
    if (!entry) return;
    const pos = Array.isArray(entry.completedPos)
      ? entry.completedPos.length
      : Math.max(0, Number(entry.completedPos) || 0);
    const stars = Math.max(0, Math.min(3, Number(entry.stars) || 0));
    const postCount = Math.max(3, Number(m.postCount) || 3);
    const isConquered = hasMountainConquered(entry);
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
        elevationLabel: formatElevation(m),
        completedPos: effectivePos,
        postCount,
        stars,
        conquered: isConquered,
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

  const best = highestConquered || highestActive;
  let highestName = best ? best.name : '';
  let highestElevation = best ? best.elevationLabel : '';
  if (!highestName && fallbackHighestId) {
    const fb = MOUNTAIN_BY_ID[fallbackHighestId];
    highestName = fb ? fb.name : String(fallbackHighestId).replace(/_/g, ' ');
    highestElevation = fb ? formatElevation(fb) : '';
  }

  return {
    mountainsCompleted: Math.max(completedCount, Number(fallbackCount) || 0),
    totalMountains: MOUNTAINS.length || 57,
    totalPostsCleared: Math.max(totalPosts, Number(fallbackPosts) || 0),
    totalStars,
    highestMountainName: highestName,
    highestMountainElevation: highestElevation,
    activeMountains,
  };
}

export function enrichSchoolStudentMobile(raw = {}) {
  const totalXp = Math.max(0, Number(raw.total_xp ?? raw.xp ?? 0));
  const league = getLeagueMetaForXp(totalXp);
  const mtn = summarizeStudentMountainsMobile(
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

  return {
    id: String(raw.id || raw.student_id || ''),
    student_id: String(raw.id || raw.student_id || ''),
    full_name: String(raw.full_name || raw.name || 'Siswa EkoPuncak').trim(),
    email: String(raw.email || ''),
    grade: [10, 11, 12].includes(Number(raw.grade)) ? Number(raw.grade) : 11,
    school_name: String(raw.school_name || raw.school || ''),
    avatar_url: String(raw.avatar_url || ''),
    avatar_type: String(raw.avatar_type || ''),
    avatar_initials: String(raw.avatar_initials || 'EP'),
    avatar_config: raw.avatar_config && typeof raw.avatar_config === 'object' ? raw.avatar_config : {},
    total_xp: totalXp,
    rank_tier: league.id,
    league_rank: league.name,
    league,
    school_rank: Number(raw.school_rank) || 0,
    streak_days: Math.max(0, Number(raw.streak_days ?? raw.streak ?? 0)),
    mountains_completed: mtn.mountainsCompleted,
    total_mountains: mtn.totalMountains,
    total_posts_cleared: mtn.totalPostsCleared,
    total_stars: mtn.totalStars,
    highest_mountain_name: mtn.highestMountainName,
    highest_mountain_elevation: mtn.highestMountainElevation,
    active_mountains: mtn.activeMountains,
    hots_answered: hotsAnswered,
    hots_correct: hotsCorrect,
    hots_accuracy: hotsAccuracy,
    badges_count: Math.max(0, Number(raw.badges_count) || 0),
    last_active_at: raw.last_active_at || raw.updated_at || null,
    mountain_expedition_progress: raw.mountain_expedition_progress || {},
    chapter_quiz_scores: raw.chapter_quiz_scores && typeof raw.chapter_quiz_scores === 'object' ? raw.chapter_quiz_scores : {},
  };
}

export async function getSchoolStudentsOverviewMobile(grade = null) {
  const parsedGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : null;
  try {
    const { data, error } = await supabase.rpc('get_school_students_overview', {
      p_grade: parsedGrade,
    });
    if (!error && data && data.ok) {
      const list = Array.isArray(data.students) ? data.students.map(enrichSchoolStudentMobile) : [];
      const counts =
        data.counts && typeof data.counts === 'object'
          ? {
              total: Number(data.counts.total) || list.length,
              grade10: Number(data.counts.grade10) || 0,
              grade11: Number(data.counts.grade11) || 0,
              grade12: Number(data.counts.grade12) || 0,
            }
          : {
              total: list.length,
              grade10: list.filter((s) => s.grade === 10).length,
              grade11: list.filter((s) => s.grade === 11).length,
              grade12: list.filter((s) => s.grade === 12).length,
            };
      return {
        ok: true,
        school_name: String(data.school_name || ''),
        counts,
        students: list,
      };
    }
    return {
      ok: false,
      school_name: '',
      counts: { total: 0, grade10: 0, grade11: 0, grade12: 0 },
      students: [],
      error: data?.error || error?.message || 'Gagal memuat daftar siswa satu sekolah.',
    };
  } catch (e) {
    return {
      ok: false,
      school_name: '',
      counts: { total: 0, grade10: 0, grade11: 0, grade12: 0 },
      students: [],
      error: e?.message || 'Gagal memuat daftar siswa satu sekolah.',
    };
  }
}

export async function getSchoolStudentDetailMobile(studentId) {
  if (!studentId) return { ok: false, error: 'ID siswa tidak valid.' };
  try {
    const { data, error } = await supabase.rpc('get_school_student_detail', {
      p_student_id: String(studentId),
    });
    if (!error && data && data.ok && data.student) {
      return { ok: true, student: data.student };
    }
    return { ok: false, error: data?.error || error?.message || 'Detail siswa tidak ditemukan.' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal mengambil detail siswa.' };
  }
}
