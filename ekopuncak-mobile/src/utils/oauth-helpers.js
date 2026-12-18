// Pure OAuth & Profile Completeness Helpers (shared by supabase-mobile.js, SyncStateContext.js, and unit tests)
import {
  VALID_GRADES,
  evaluateProfileGateResult,
  fetchSchoolSuggestions,
  isValidSchoolName,
  isValidStudentGrade,
  needsProfileOnboarding,
  normalizeSchoolName,
  parseValidGrade,
  resolveGradeWithFallback,
} from './profile-onboarding';

export {
  VALID_GRADES,
  evaluateProfileGateResult,
  fetchSchoolSuggestions,
  isValidSchoolName,
  isValidStudentGrade,
  needsProfileOnboarding,
  normalizeSchoolName,
  parseValidGrade,
  resolveGradeWithFallback,
};

export const GOOGLE_OAUTH_REDIRECT_URL = 'ekopuncak://auth-callback';

export function extractUserProviders(authUser) {
  const providers = new Set();
  const appMeta = authUser?.app_metadata || {};
  if (typeof appMeta.provider === 'string' && appMeta.provider.trim()) {
    providers.add(appMeta.provider.trim().toLowerCase());
  }
  if (Array.isArray(appMeta.providers)) {
    appMeta.providers.forEach((p) => {
      const clean = String(p || '').trim().toLowerCase();
      if (clean) providers.add(clean);
    });
  }
  if (Array.isArray(authUser?.identities)) {
    authUser.identities.forEach((ident) => {
      const clean = String(ident?.provider || '').trim().toLowerCase();
      if (clean) providers.add(clean);
    });
  }
  return Array.from(providers);
}

export function extractGoogleUserDefaults(authUser = {}) {
  const meta = authUser?.user_metadata || {};
  const email = String(authUser?.email || meta.email || '').trim().toLowerCase();
  const rawName = String(
    meta.full_name ||
      meta.name ||
      meta.given_name ||
      (email ? email.split('@')[0].replace(/[._-]+/g, ' ') : '')
  ).trim();
  const rawAvatar = String(meta.avatar_url || meta.picture || '').trim();
  const avatarUrl = /^https?:\/\//i.test(rawAvatar) ? rawAvatar : '';
  return {
    email,
    name: rawName || 'Pendaki Baru',
    avatarUrl,
  };
}

export function isOAuthCallbackUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  return /^ekopuncak:\/\/auth-callback(?:[/?#]|$)/i.test(s);
}

function parseQueryString(segment) {
  const out = {};
  const raw = String(segment || '').replace(/^[?#]+/, '');
  if (!raw) return out;
  raw.split('&').forEach((pair) => {
    if (!pair) return;
    const eqIdx = pair.indexOf('=');
    const rawKey = eqIdx >= 0 ? pair.slice(0, eqIdx) : pair;
    const rawVal = eqIdx >= 0 ? pair.slice(eqIdx + 1) : '';
    const key = decodeURIComponent(rawKey.replace(/\+/g, ' ')).trim();
    if (!key) return;
    try {
      out[key] = decodeURIComponent(rawVal.replace(/\+/g, ' '));
    } catch (e) {
      out[key] = rawVal;
    }
  });
  return out;
}

export function parseAuthCallbackUrl(rawUrl) {
  const s = String(rawUrl || '').trim();
  if (!s) {
    return {
      isCallback: false,
      code: '',
      flowId: '',
      accessToken: '',
      refreshToken: '',
      error: '',
      errorDescription: '',
    };
  }

  let queryPart = '';
  let hashPart = '';
  const hashIdx = s.indexOf('#');
  const beforeHash = hashIdx >= 0 ? s.slice(0, hashIdx) : s;
  if (hashIdx >= 0) {
    hashPart = s.slice(hashIdx + 1);
  }
  const queryIdx = beforeHash.indexOf('?');
  if (queryIdx >= 0) {
    queryPart = beforeHash.slice(queryIdx + 1);
  }

  const qParams = parseQueryString(queryPart);
  const hParams = parseQueryString(hashPart);

  const code = String(qParams.code || hParams.code || '').trim();
  const flowId = String(qParams.sb_flow_id || hParams.sb_flow_id || '').trim();
  const accessToken = String(hParams.access_token || qParams.access_token || '').trim();
  const refreshToken = String(hParams.refresh_token || qParams.refresh_token || '').trim();
  const error = String(qParams.error || hParams.error || '').trim();
  const errorDescription = String(
    qParams.error_description || hParams.error_description || ''
  ).trim();

  return {
    isCallback: isOAuthCallbackUrl(s) || Boolean(code || accessToken || error),
    code,
    flowId,
    accessToken,
    refreshToken,
    error,
    errorDescription,
  };
}

/**
 * Mengevaluasi kelengkapan profil siswa pasca-login Google (paritas Web, Desktop, dan Mobile):
 * - Akun Guru -> isComplete: true, isTeacher: true (tidak dialihkan ke modal pendaki siswa).
 * - Akun Siswa baru via Google (hanya baris trigger profiles dengan school='' & tanpa user_sync_state) -> isComplete: false.
 * - Akun Siswa lama (termasuk akun Email+Password dengan Gmail sama) yang punya sekolah valid & kelas 10/11/12 -> isComplete: true.
 */
export function evaluateProfileCompleteness({ profile = null, userSyncState = null, authUser = null } = {}) {
  const p = profile && typeof profile === 'object' ? profile : null;
  const meta = authUser?.user_metadata || {};
  const profPrefs =
    p?.preferences && typeof p.preferences === 'object'
      ? p.preferences
      : {};
  const profLegacyPrefs =
    p?.prefs_json && typeof p.prefs_json === 'object'
      ? p.prefs_json
      : {};
  const ussPrefs =
    userSyncState?.preferences && typeof userSyncState.preferences === 'object'
      ? userSyncState.preferences
      : {};

  const role =
    p?.role === 'teacher' || (!p && meta.role === 'teacher')
      ? 'teacher'
      : 'student';

  const rawSchool = p?.school || p?.school_name || userSyncState?.school || meta.school || meta.school_name || '';
  const validSchool = isValidSchoolName(rawSchool) ? normalizeSchoolName(rawSchool) : '';
  const hasValidSchool = Boolean(validSchool);

  const gradeCandidates = [p?.grade, userSyncState?.grade, meta.grade, meta.grade_level];
  const resolvedGrade =
    gradeCandidates.map((g) => parseValidGrade(g)).find((g) => g !== null) ?? null;
  const hasValidGrade = resolvedGrade !== null;

  const targetCandidates = [
    profPrefs.daily_xp_target,
    profPrefs.daily_target,
    profPrefs.onboarding?.dailyXpTarget,
    profPrefs.onboarding?.dailyTarget,
    profLegacyPrefs.daily_xp_target,
    profLegacyPrefs.daily_target,
    ussPrefs.daily_xp_target,
    ussPrefs.daily_target,
    ussPrefs.onboarding?.dailyXpTarget,
    ussPrefs.onboarding?.dailyTarget,
    meta.daily_xp_target,
    meta.daily_target,
    meta.onboarding_prefs?.dailyXpTarget,
    meta.onboarding_prefs?.dailyTarget,
  ];
  const resolvedDailyTarget =
    targetCandidates
      .map((v) => Number(v))
      .find((n) => Number.isFinite(n) && n >= 50 && n <= 2000) || 200;

  const needsOnboarding = needsProfileOnboarding(p);
  const missingFields = [];
  if (!hasValidSchool) missingFields.push('school');
  if (role !== 'teacher' && !hasValidGrade) missingFields.push('grade');
  if (!p || p.profile_completed !== true) missingFields.push('profile_completed');

  return {
    isComplete: !needsOnboarding,
    isTeacher: role === 'teacher',
    role,
    school: validSchool,
    grade: role === 'teacher' ? 11 : (resolvedGrade || 0),
    dailyTarget: resolvedDailyTarget,
    missingFields: Array.from(new Set(missingFields)),
  };
}
