// Pure OAuth & Profile Completeness Helpers (shared by supabase-mobile.js, SyncStateContext.js, and unit tests)

export const GOOGLE_OAUTH_REDIRECT_URL = 'ekopuncak://auth-callback';

const GENERIC_SCHOOL_PLACEHOLDERS = new Set([
  '',
  '-',
  'sma indonesia',
  'belum diatur',
  'n/a',
  'na',
  'none',
  'null',
  'undefined',
]);

export function isValidSchoolName(schoolVal) {
  const clean = String(schoolVal || '').trim();
  if (clean.length < 2) return false;
  return !GENERIC_SCHOOL_PLACEHOLDERS.has(clean.toLowerCase());
}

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
  const meta = authUser?.user_metadata || {};
  const profPrefs =
    profile?.preferences && typeof profile.preferences === 'object'
      ? profile.preferences
      : {};
  const profLegacyPrefs =
    profile?.prefs_json && typeof profile.prefs_json === 'object'
      ? profile.prefs_json
      : {};
  const ussPrefs =
    userSyncState?.preferences && typeof userSyncState.preferences === 'object'
      ? userSyncState.preferences
      : {};

  const role =
    profile?.role === 'teacher' || meta.role === 'teacher'
      ? 'teacher'
      : 'student';

  if (role === 'teacher') {
    return {
      isComplete: true,
      isTeacher: true,
      role: 'teacher',
      school: String(profile?.school || meta.school || meta.school_name || '').trim(),
      grade: Number(profile?.grade || meta.grade || meta.grade_level) || 11,
      dailyTarget: 200,
      missingFields: [],
    };
  }

  const schoolCandidates = [
    profile?.school,
    userSyncState?.school,
    meta.school,
    meta.school_name,
  ];
  const validSchool = schoolCandidates.find((s) => isValidSchoolName(s)) || '';
  const hasValidSchool = Boolean(validSchool);

  const gradeCandidates = [
    userSyncState?.grade,
    profile?.grade,
    meta.grade,
    meta.grade_level,
  ];
  const resolvedGrade =
    gradeCandidates.map((g) => Number(g)).find((g) => [10, 11, 12].includes(g)) || null;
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
      .find((n) => Number.isFinite(n) && n >= 50 && n <= 2000) || null;
  const hasExplicitDailyTarget = resolvedDailyTarget !== null;

  const explicitProfileCompleted = Boolean(
    profPrefs.profile_completed ||
      ussPrefs.profile_completed ||
      meta.profile_completed
  );

  const hasExistingSyncOrProgress = Boolean(
    (userSyncState && (userSyncState.user_id || userSyncState.id)) ||
      Number(profile?.xp_total || profile?.xp || 0) > 0 ||
      Number(profile?.streak_days || 0) > 0
  );

  const providers = extractUserProviders(authUser);
  const hasEmailIdentity = providers.includes('email');

  const isComplete = Boolean(
    hasValidSchool &&
      hasValidGrade &&
      (hasExplicitDailyTarget ||
        explicitProfileCompleted ||
        hasExistingSyncOrProgress ||
        hasEmailIdentity)
  );

  const missingFields = [];
  if (!hasValidSchool) missingFields.push('school');
  if (!hasValidGrade || (!hasValidSchool && !explicitProfileCompleted && !hasExistingSyncOrProgress)) {
    missingFields.push('grade');
  }
  if (!hasExplicitDailyTarget && !explicitProfileCompleted && !hasExistingSyncOrProgress && !hasEmailIdentity) {
    missingFields.push('dailyTarget');
  }

  return {
    isComplete,
    isTeacher: false,
    role: 'student',
    school: String(validSchool || '').trim(),
    grade: resolvedGrade || 11,
    dailyTarget: resolvedDailyTarget || 200,
    missingFields: Array.from(new Set(missingFields)),
  };
}
