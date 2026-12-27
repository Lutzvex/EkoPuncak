import './expo-runtime-shim';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { getLeagueForXP, getLevelInfo } from '../theme/colors';
import { sanitizeExpeditionProgress } from '../data/mountains-expedition';
import {
  SEASON_CONFIG,
  getCurrentSeasonInfo,
  getTierBySeasonXp,
  mergeSeasonHistories,
} from '../core/season-engine';
import {
  GOOGLE_OAUTH_REDIRECT_URL,
  VALID_GRADES,
  evaluateProfileCompleteness,
  evaluateProfileGateResult,
  extractGoogleUserDefaults,
  extractUserProviders,
  fetchSchoolSuggestions,
  isOAuthCallbackUrl,
  isValidSchoolName,
  isValidStudentGrade,
  needsProfileOnboarding,
  normalizeSchoolName,
  parseAuthCallbackUrl,
  parseValidGrade,
  resolveGradeWithFallback,
} from '../utils/oauth-helpers';

export {
  GOOGLE_OAUTH_REDIRECT_URL,
  VALID_GRADES,
  evaluateProfileCompleteness,
  evaluateProfileGateResult,
  extractGoogleUserDefaults,
  extractUserProviders,
  fetchSchoolSuggestions,
  isOAuthCallbackUrl,
  isValidSchoolName,
  isValidStudentGrade,
  needsProfileOnboarding,
  normalizeSchoolName,
  parseAuthCallbackUrl,
  parseValidGrade,
  resolveGradeWithFallback,
};

if (
  typeof globalThis.URL === 'undefined' ||
  typeof globalThis.URLSearchParams === 'undefined'
) {
  try {
    require('react-native-url-polyfill/auto');
  } catch (e) {}
}

export const SUPABASE_CONFIG = Object.freeze({
  SUPABASE_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co',
  SUPABASE_REST_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co/rest/v1/',
  SUPABASE_ANON_KEY:
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwbWxudnppbGR1cmNseHhkcWtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzMzc1MDksImV4cCI6MjEwOTkxMzUwOX0.QLuGtYDpnz0SIRZyfn0rXPKB9m5xfbZaxejVH4CHvKg',
  PROJECT_REF: 'tpmlnvzildurclxxdqkj',
  PDF_STORAGE_BUCKET: 'course_pdfs',
  AVATAR_STORAGE_BUCKET: 'avatars',
  CLASS_MATERIALS_BUCKET: 'class-materials',
  TEACHER_VERIFY_REQUIRED: false,
  TABLES: Object.freeze({
    profiles: 'profiles',
    userSyncState: 'user_sync_state',
    mountain: 'mountain_progress',
    rooms: 'study_rooms',
    roomMessages: 'room_messages',
    aiChatSessions: 'ai_chat_sessions',
    chatSessions: 'chat_sessions',
    schoolsRegistry: 'schools_registry',
    knowledgeChunks: 'knowledge_chunks',
    questionBankItems: 'question_bank_items',
    hybridQuestions: 'hybrid_questions',
    userQuestionAttempts: 'user_question_attempts',
    subchapterResults: 'subchapter_results',
    userLearningLibrary: 'user_learning_library',
    userProgress: 'user_progress',
    challengeScores: 'challenge_scores',
    feedback: 'feedback',
    classes: 'classes',
    classMembers: 'class_members',
    teacherAssignments: 'teacher_assignments',
    assignmentSubmissions: 'assignment_submissions',
    classAnnouncements: 'class_announcements',
    classMessages: 'class_messages',
    classLiveSessions: 'class_live_sessions',
    classLiveAttendance: 'class_live_attendance',
    examGuardSessions: 'exam_guard_sessions',
  }),
});

// Adapter Penyimpanan Token Sesi Supabase Aman (SecureStore-first + Chunking 1800 byte):
function createSecureSupabaseStorage() {
  let SecureStore = null;
  try {
    // eslint-disable-next-line global-require
    const mod = require('expo-secure-store');
    if (mod && typeof mod.getItemAsync === 'function' && typeof mod.setItemAsync === 'function') {
      SecureStore = mod;
    }
  } catch (e) {
    SecureStore = null;
  }

  if (!SecureStore) {
    return AsyncStorage;
  }

  const CHUNK_SIZE = 1800;
  const sanitizeKey = (k) => String(k || '').replace(/[^A-Za-z0-9._-]/g, '_');

  return {
    async getItem(key) {
      const sk = sanitizeKey(key);
      try {
        const meta = await SecureStore.getItemAsync(`${sk}__chunks`);
        if (meta) {
          const count = Math.max(0, Number(meta) || 0);
          const parts = [];
          for (let i = 0; i < count; i += 1) {
            const p = await SecureStore.getItemAsync(`${sk}__c${i}`);
            if (p === null || p === undefined) return null;
            parts.push(p);
          }
          return parts.join('');
        }
        const direct = await SecureStore.getItemAsync(sk);
        if (direct !== null && direct !== undefined) return direct;
      } catch (e) {}

      /* Migrasi otomatis dari AsyncStorage legacy ke SecureStore terenkripsi */
      try {
        const legacyVal = await AsyncStorage.getItem(key);
        if (legacyVal !== null && legacyVal !== undefined) {
          await this.setItem(key, legacyVal);
          await AsyncStorage.removeItem(key).catch(() => {});
          return legacyVal;
        }
      } catch (e) {}
      return null;
    },

    async setItem(key, value) {
      const sk = sanitizeKey(key);
      const str = String(value ?? '');
      try {
        await this.removeItem(key);
        if (str.length <= CHUNK_SIZE) {
          await SecureStore.setItemAsync(sk, str);
        } else {
          const count = Math.ceil(str.length / CHUNK_SIZE);
          for (let i = 0; i < count; i += 1) {
            await SecureStore.setItemAsync(`${sk}__c${i}`, str.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
          }
          await SecureStore.setItemAsync(`${sk}__chunks`, String(count));
        }
        return;
      } catch (e) {
        /* Fallback jika perangkat tidak mendukung Keystore/Keychain */
        await AsyncStorage.setItem(key, str);
      }
    },

    async removeItem(key) {
      const sk = sanitizeKey(key);
      try {
        const meta = await SecureStore.getItemAsync(`${sk}__chunks`);
        if (meta) {
          const count = Math.max(0, Number(meta) || 0);
          for (let i = 0; i < count; i += 1) {
            await SecureStore.deleteItemAsync(`${sk}__c${i}`).catch(() => {});
          }
          await SecureStore.deleteItemAsync(`${sk}__chunks`).catch(() => {});
        }
        await SecureStore.deleteItemAsync(sk).catch(() => {});
      } catch (e) {}
      await AsyncStorage.removeItem(key).catch(() => {});
    },
  };
}

export const supabaseAuthStorage = createSecureSupabaseStorage();

export const supabase = createClient(
  SUPABASE_CONFIG.SUPABASE_URL,
  SUPABASE_CONFIG.SUPABASE_ANON_KEY,
  {
    auth: {
      storage: supabaseAuthStorage,
      flowType: 'pkce',
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (...args) => globalThis.fetch(...args),
    },
    realtime: {
      params: { eventsPerSecond: 10 },
    },
  }
);

export const TABLES = SUPABASE_CONFIG.TABLES;

export function isEmailUnconfirmedError(msg) {
  return /Email not confirmed|email_not_confirmed|not confirmed/i.test(String(msg || ''));
}

export function translateAuthError(msg) {
  const m = String(msg || '');
  if (/provider is not enabled|unsupported provider/i.test(m)) {
    return 'Login Google belum diaktifkan di server autentikasi. Hubungi pengelola EkoPuncak.';
  }
  if (/access_denied|user.*cancel|cancelled|canceled/i.test(m)) {
    return 'Login dengan Google dibatalkan.';
  }
  if (/code verifier|pkce|flow_state_not_found|bad_oauth_state/i.test(m)) {
    return 'Sesi autentikasi Google sudah kedaluwarsa. Silakan ketuk Lanjutkan dengan Google sekali lagi.';
  }
  if (/expired|otp_expired|invalid.*otp|token.*invalid|invalid.*token|otp_disabled|verify/i.test(m)) {
    return 'Kode OTP tidak cocok atau sudah kedaluwarsa. Periksa kembali atau klik Kirim Ulang Kode.';
  }
  if (/already registered|already been registered|User already|user_already_exists/i.test(m)) {
    return "Email ini sudah terdaftar. Silakan kembali dan masuk melalui halaman Masuk Akun.";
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
}

export async function exchangeOAuthCallbackUrl(rawUrl) {
  const parsed = parseAuthCallbackUrl(rawUrl);
  if (parsed.error || parsed.errorDescription) {
    const rawErr = parsed.errorDescription || parsed.error;
    const isCancel = /access_denied|cancel/i.test(rawErr);
    return {
      ok: false,
      cancelled: isCancel,
      error: isCancel ? '' : translateAuthError(rawErr),
    };
  }

  if (parsed.code) {
    const exchangeRes = parsed.flowId
      ? await supabase.auth.exchangeCodeForSession(parsed.code, { flowId: parsed.flowId })
      : await supabase.auth.exchangeCodeForSession(parsed.code);
    if (exchangeRes?.error || !exchangeRes?.data?.session?.user) {
      return {
        ok: false,
        cancelled: false,
        error: translateAuthError(exchangeRes?.error?.message || 'Gagal menukar kode sesi Google.'),
      };
    }
    return {
      ok: true,
      session: exchangeRes.data.session,
      user: exchangeRes.data.session.user,
    };
  }

  if (parsed.accessToken && parsed.refreshToken) {
    const sessRes = await supabase.auth.setSession({
      access_token: parsed.accessToken,
      refresh_token: parsed.refreshToken,
    });
    if (sessRes?.error || !sessRes?.data?.session?.user) {
      return {
        ok: false,
        cancelled: false,
        error: translateAuthError(sessRes?.error?.message || 'Gagal mengaktifkan sesi Google.'),
      };
    }
    return {
      ok: true,
      session: sessRes.data.session,
      user: sessRes.data.session.user,
    };
  }

  try {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.user) {
      return { ok: true, session: data.session, user: data.session.user };
    }
  } catch (e) {}

  return {
    ok: false,
    cancelled: false,
    error: 'Tautan balik autentikasi Google tidak lengkap. Silakan coba lagi.',
  };
}

export async function signInWithGoogleMobile() {
  let WebBrowser = null;
  let Linking = null;
  try {
    // eslint-disable-next-line global-require
    WebBrowser = require('expo-web-browser');
  } catch (e) {
    WebBrowser = null;
  }
  try {
    // eslint-disable-next-line global-require
    Linking = require('react-native').Linking;
  } catch (e) {
    Linking = null;
  }

  if (!WebBrowser || typeof WebBrowser.openAuthSessionAsync !== 'function') {
    return {
      ok: false,
      cancelled: false,
      error: 'Komponen browser autentikasi (expo-web-browser) belum tersedia di perangkat ini.',
    };
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: GOOGLE_OAUTH_REDIRECT_URL,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error || !data?.url) {
    return {
      ok: false,
      cancelled: false,
      error: translateAuthError(error?.message || 'Gagal memulai login Google.'),
    };
  }

  let capturedDeepLinkUrl = '';
  let linkSub = null;
  if (Linking && typeof Linking.addEventListener === 'function') {
    try {
      linkSub = Linking.addEventListener('url', ({ url }) => {
        if (url && isOAuthCallbackUrl(url)) {
          capturedDeepLinkUrl = url;
        }
      });
    } catch (e) {}
  }

  let authResult = null;
  try {
    authResult = await WebBrowser.openAuthSessionAsync(
      data.url,
      GOOGLE_OAUTH_REDIRECT_URL,
      { showInRecents: true }
    );
  } catch (err) {
    return {
      ok: false,
      cancelled: false,
      error: translateAuthError(err?.message || 'Gagal membuka Chrome Custom Tabs untuk login Google.'),
    };
  } finally {
    try {
      linkSub?.remove?.();
    } catch (e) {}
  }

  const callbackUrl =
    authResult?.type === 'success' && authResult?.url
      ? authResult.url
      : capturedDeepLinkUrl;

  if (!callbackUrl) {
    if (authResult?.type === 'cancel' || authResult?.type === 'dismiss') {
      return { ok: false, cancelled: true, error: '' };
    }
    return {
      ok: false,
      cancelled: false,
      error: 'Login Google tidak selesai atau dibatalkan.',
    };
  }

  return exchangeOAuthCallbackUrl(callbackUrl);
}

function withQueryTimeout(promise, ms = 12000) {
  let timerId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), ms);
  });
  return Promise.race([Promise.resolve(promise), timeoutPromise]).finally(() => {
    if (timerId) clearTimeout(timerId);
  });
}

/**
 * Fetch server profile strictly by auth user id.
 * Distinguishes network/timeout/server errors (ok: false) from missing row (ok: true, profile: null)
 * so offline or timeout failures never route legacy users into CompleteProfileScreen.
 */
export async function fetchServerProfileMobile(userId) {
  const uid = String(userId || '').trim();
  if (!uid) {
    return {
      ok: false,
      profile: null,
      missingRow: false,
      code: 'NO_USER_ID',
      error: 'ID pengguna tidak ditemukan.',
    };
  }

  try {
    const res = await withQueryTimeout(
      supabase.from(TABLES.profiles).select('*').eq('id', uid).maybeSingle(),
      12000
    );
    if (res && res.error) {
      return {
        ok: false,
        profile: null,
        missingRow: false,
        code: res.error.code || 'SERVER_ERROR',
        error: 'Gagal memuat profil dari server. Periksa koneksi internet Anda lalu coba lagi.',
        detail: res.error.message || String(res.error),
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
    const isTimeout = String(err?.message || '') === 'REQUEST_TIMEOUT';
    return {
      ok: false,
      profile: null,
      missingRow: false,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Koneksi ke server melewati batas waktu. Periksa jaringan Anda lalu coba lagi.'
        : 'Koneksi ke server terganggu saat memuat profil. Periksa internet Anda lalu coba lagi.',
      detail: err?.message || String(err),
    };
  }
}

export async function fetchSchoolSuggestionsMobile(queryText, limit = 10) {
  return fetchSchoolSuggestions(queryText, { client: supabase, limit });
}

/**
 * Verified server-side onboarding saver (exact parity with Web completeProfileOnboarding).
 * Uses RPC complete_profile_onboarding for both students and teachers (never raw .update({ role: 'teacher' })).
 */
export async function completeProfileOnboardingMobile({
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
  const normalizedSchool = normalizeSchoolName(school);
  const targetRole = role === 'teacher' ? 'teacher' : 'student';
  const targetGrade = targetRole === 'student' ? parseValidGrade(grade) : 11;
  const targetDaily = [100, 200, 300, 500].includes(Number(dailyTarget)) ? Number(dailyTarget) : 200;
  const cleanNuptk = nuptk ? String(nuptk).replace(/\D/g, '') : null;
  const cleanNip = nip ? String(nip).replace(/\D/g, '') : null;

  if (cleanName.length < 2 || cleanName.length > 100) {
    return { ok: false, field: 'full_name', error: 'Nama tampilan wajib diisi (2 sampai 100 karakter).' };
  }
  if (!isValidSchoolName(normalizedSchool) || normalizedSchool.length > 120) {
    return { ok: false, field: 'school', error: 'Masukkan nama sekolah yang valid (minimal 4 karakter).' };
  }
  if (targetRole === 'student' && !targetGrade) {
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

  let rpcMissing = false;
  try {
    const { data, error } = await withQueryTimeout(
      supabase.rpc('complete_profile_onboarding', rpcParams),
      15000
    );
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
        code: error.code || 'SERVER_ERROR',
        error: error.message || 'Gagal menyimpan profil ke server.',
      };
    }
  } catch (err) {
    if (isMissingRpcErr(err)) {
      rpcMissing = true;
    } else {
      return {
        ok: false,
        code: String(err?.message || '') === 'REQUEST_TIMEOUT' ? 'TIMEOUT' : 'NETWORK_ERROR',
        error: 'Koneksi terganggu saat menyimpan profil. Periksa internet Anda lalu coba lagi.',
      };
    }
  }

  if (rpcMissing) {
    if (targetRole === 'teacher') {
      return {
        ok: false,
        code: 'RPC_REQUIRED',
        error: 'Verifikasi peran Guru belum tersedia di server EkoPuncak saat ini. Silakan coba lagi nanti.',
      };
    }

    let uid = String(userId || '').trim();
    if (!uid) {
      try {
        const { data } = await supabase.auth.getSession();
        uid = String(data?.session?.user?.id || '').trim();
      } catch (e) {}
    }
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
    const isSchemaCol = (e) =>
      Boolean(e && (e.code === 'PGRST204' || e.code === '42703' || /profile_completed|column/i.test(String(e.message || ''))));

    try {
      let upd = await supabase.from(TABLES.profiles).update(safeStudentPatch).eq('id', uid).select('*');
      if (isSchemaCol(upd.error)) {
        const { profile_completed: _omit, ...noColPatch } = safeStudentPatch;
        upd = await supabase.from(TABLES.profiles).update(noColPatch).eq('id', uid).select('*');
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
        let ups = await supabase.from(TABLES.profiles).upsert(insertRow, { onConflict: 'id' }).select('*');
        if (isSchemaCol(ups.error)) {
          const { profile_completed: _omit2, ...noColInsert } = insertRow;
          ups = await supabase.from(TABLES.profiles).upsert(noColInsert, { onConflict: 'id' }).select('*');
        }
        if (!ups.error) {
          const saved = Array.isArray(ups.data) && ups.data[0] ? ups.data[0] : insertRow;
          return { ok: true, profile: { ...saved, profile_completed: true } };
        }
        return { ok: false, error: ups.error?.message || 'Gagal menyimpan profil siswa.' };
      }
      return { ok: false, error: upd.error?.message || 'Gagal memperbarui profil siswa.' };
    } catch (err) {
      return { ok: false, error: 'Koneksi terganggu saat menyimpan profil siswa. Coba lagi.' };
    }
  }

  return { ok: false, error: 'Gagal menyimpan profil ke server. Silakan coba lagi.' };
}

export const compactAvatarCfg = (cfg) => {
  if (!cfg || typeof cfg !== 'object') return null;
  const { history, ...rest } = cfg;
  return rest;
};

function deriveInitialsFromName(name, email) {
  const clean = String(name || '').trim();
  if (clean && !/^pendaki(\s+baru)?$/i.test(clean)) {
    const parts = clean.split(/\s+/).filter(Boolean);
    return parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  const em = String(email || '').split('@')[0].replace(/[._-]+/g, ' ').trim();
  return em ? em.slice(0, 2).toUpperCase() : 'EP';
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64ToBytes(b64Str) {
  const clean = String(b64Str || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const len = clean.length;
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const bytesLen = Math.max(0, Math.floor((len * 3) / 4) - pad);
  const out = new Uint8Array(bytesLen);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const c1 = B64_CHARS.indexOf(clean[i]);
    const c2 = B64_CHARS.indexOf(clean[i + 1]);
    const c3 = clean[i + 2] === '=' ? 0 : B64_CHARS.indexOf(clean[i + 2]);
    const c4 = clean[i + 3] === '=' ? 0 : B64_CHARS.indexOf(clean[i + 3]);
    const n = (c1 << 18) | (c2 << 12) | (c3 << 6) | c4;
    if (p < bytesLen) out[p++] = (n >> 16) & 255;
    if (p < bytesLen) out[p++] = (n >> 8) & 255;
    if (p < bytesLen) out[p++] = n & 255;
  }
  return out;
}

const MAX_AVATAR_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MOBILE_AVATAR_DATA_URI_RE = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/i;

function hasValidRasterMagicBytesMobile(bytes) {
  if (!bytes || bytes.length < 4) return false;
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
  return isJpeg || isPng || isWebp;
}

// Unggah foto avatar terkompresi (JPG/PNG/WEBP, maks 2 MB) dari React Native ke
export async function uploadAvatarPhotoMobile(userId, base64OrDataUrl) {
  const cleanUid = String(userId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  const raw = String(base64OrDataUrl || '').trim();
  if (!cleanUid || !raw) return '';
  if (/^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
    } catch (e) {
      return '';
    }
  }
  if (/^(javascript|vbscript|file):/i.test(raw)) {
    throw new Error('Skema URL avatar tidak diizinkan.');
  }

  let contentType = 'image/jpeg';
  let b64Payload = '';
  let dataUri = '';

  if (raw.startsWith('data:')) {
    const match = raw.match(ALLOWED_MOBILE_AVATAR_DATA_URI_RE);
    if (!match) {
      throw new Error('Format avatar ditolak. Hanya JPG, PNG, atau WEBP yang diizinkan (SVG/HTML dilarang).');
    }
    contentType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
    b64Payload = match[2].replace(/\s+/g, '');
    dataUri = `data:${contentType};base64,${b64Payload}`;
  } else {
    b64Payload = raw.replace(/\s+/g, '');
    dataUri = `data:image/jpeg;base64,${b64Payload}`;
  }
  if (!b64Payload) {
    throw new Error('Data foto avatar kosong.');
  }

  const bytes = decodeBase64ToBytes(b64Payload);
  if (!bytes || bytes.length === 0 || bytes.length > MAX_AVATAR_UPLOAD_BYTES) {
    throw new Error('Ukuran foto avatar maksimal 2 MB.');
  }
  if (!hasValidRasterMagicBytesMobile(bytes)) {
    throw new Error('Isi file avatar bukan gambar JPG, PNG, atau WEBP yang valid.');
  }

  try {
    const bucket = SUPABASE_CONFIG.AVATAR_STORAGE_BUCKET || 'avatars';
    const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
    const filePath = `${cleanUid}/avatar.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(filePath, bytes, {
      upsert: true,
      contentType,
      cacheControl: '3600',
    });
    if (!error) {
      const pub = supabase.storage.from(bucket).getPublicUrl(filePath);
      const pubUrl = pub?.data?.publicUrl;
      if (pubUrl) return `${pubUrl}?t=${Date.now()}`;
    }
  } catch (e) {
    /* Fallback mulus ke Data URI raster terkompresi yang sudah lolos validasi */
  }
  return dataUri;
}

function extractCompletedPostsList(expProg) {
  const posts = [];
  const mtns = expProg && expProg.mountains && typeof expProg.mountains === 'object' ? expProg.mountains : {};
  Object.entries(mtns).forEach(([mid, entry]) => {
    if (!entry || typeof entry !== 'object') return;
    const maxPos = Math.max(Number(entry.completedPos) || 0, 0);
    for (let p = 1; p <= maxPos; p += 1) {
      posts.push(`${mid}:${p}`);
    }
    if (entry.posStars && typeof entry.posStars === 'object') {
      Object.entries(entry.posStars).forEach(([pk, st]) => {
        if (Number(st) >= 1) {
          const tok = `${mid}:${pk}`;
          if (!posts.includes(tok)) posts.push(tok);
        }
      });
    }
  });
  return Array.from(new Set(posts));
}

export function extractSeasonSnapshot(stateObj, totalXpFallback = 0) {
  const usr = stateObj?.user || {};
  const rawSeason = stateObj?.season && typeof stateObj.season === 'object' ? stateObj.season : null;
  const curInfo = getCurrentSeasonInfo();
  const currentId = String(
    rawSeason?.currentId ||
    usr.currentSeasonId ||
    usr.current_season_id ||
    curInfo.id
  ).trim() || curInfo.id;
  const hasExplicitSeason = Boolean(
    (rawSeason && typeof rawSeason.currentId === 'string' && rawSeason.currentId.trim()) ||
    usr.seasonXp !== undefined ||
    usr.season_xp !== undefined
  );
  const seasonXp = hasExplicitSeason
    ? Math.max(0, Math.floor(Number(rawSeason?.seasonXp ?? usr.seasonXp ?? usr.season_xp) || 0))
    : Math.min(Math.max(0, Math.floor(Number(totalXpFallback) || 0)), SEASON_CONFIG.legacyMigrationCapXp);
  const history = mergeSeasonHistories(rawSeason?.history, []);
  const tier = getTierBySeasonXp(seasonXp);
  return {
    currentId,
    seasonNumber: Number(rawSeason?.seasonNumber) || curInfo.number,
    seasonXp,
    history,
    tierId: tier.id,
    tier,
  };
}

export function buildCanonicalSyncPayload(stateObj, unifiedSnapshot = null) {
  const usr = stateObj?.user || {};
  const xpVal = Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0);
  const seasonSnap = extractSeasonSnapshot(stateObj, xpVal);
  const dailyXpVal = Math.max(0, Number(stateObj?.counters?.xpToday) || 0);
  const activeDates = Array.isArray(unifiedSnapshot?.activeDates)
    ? unifiedSnapshot.activeDates
    : (Array.isArray(usr.active_dates) ? usr.active_dates : []);
  const streakVal = Math.max(0, Number(unifiedSnapshot?.streak) || 0, Number(usr.streak) || 0, Number(usr.streak_days) || 0);
  const lastActiveDate = activeDates.length
    ? activeDates[activeDates.length - 1]
    : (usr.last_active_date || usr.lastActive || null);
  const expProg = sanitizeExpeditionProgress(
    stateObj?.mountainExpeditionProgress && typeof stateObj.mountainExpeditionProgress === 'object'
      ? stateObj.mountainExpeditionProgress
      : { schemaVersion: 3, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } }
  );
  const seenIds = Array.isArray(stateObj?.seenQuestionIds) ? stateObj.seenQuestionIds.slice(-800) : [];
  const readPdfs = Array.isArray(stateObj?.pdfsRead) ? Array.from(new Set(stateObj.pdfsRead)) : [];
  const doneVideos = Array.isArray(stateObj?.videosWatched) ? Array.from(new Set(stateObj.videosWatched)) : [];
  const unlockedBadges = unifiedSnapshot?.unlockedBadges
    ? Array.from(new Set([...(stateObj?.badges || []), ...unifiedSnapshot.unlockedBadges]))
    : (Array.isArray(stateObj?.badges) ? Array.from(new Set(stateObj.badges)) : []);
  const xpHistory =
    stateObj?.counters?.xpHistory && typeof stateObj.counters.xpHistory === 'object'
      ? stateObj.counters.xpHistory
      : {};
  const dailyXpDate = String(stateObj?.counters?.day || '').trim().slice(0, 10);
  const claimedQuests =
    stateObj?.claimedQuests && typeof stateObj.claimedQuests === 'object' ? stateObj.claimedQuests : {};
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
}

export function buildProfileRow(
  stateObj,
  includeExtended = true,
  unifiedSnapshot = null,
  includeSyncExtCols = true,
  includeSeasonCols = true,
  includeProfileCompletedCol = true
) {
  const usr = stateObj?.user || {};
  const xpVal = Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0);
  const xpTodayVal = Math.max(0, Number(stateObj?.counters?.xpToday) || 0);
  const seasonSnap = extractSeasonSnapshot(stateObj, xpVal);
  const league = getLeagueForXP(seasonSnap.seasonXp);
  const lv = getLevelInfo(xpVal);
  const avCfg = usr.avatarConfig || null;
  const avImg =
    (usr.avatarType === 'upload' || avCfg?.type === 'upload')
      ? (usr.avatarUrl || usr.avatar_url || usr.avatarImage || usr.avatar_image || avCfg?.uploadDataUrl || '')
      : '';
  const rawIni = String(usr.avatarInitials || '').trim().toUpperCase().slice(0, 2);
  const safeInitials = rawIni && !['PB', 'NP', '??'].includes(rawIni)
    ? rawIni
    : deriveInitialsFromName(usr.name, usr.email);
  const compactCfg = compactAvatarCfg(avCfg) || {};
  const avatarMeta = {
    avatarType: (avCfg && avCfg.type) || usr.avatarType || (avImg ? 'upload' : 'initial'),
    avatarUrl: avImg,
    avatarImage: avImg,
    avatarEmoji: usr.avatarEmoji || '',
    avatarColor: usr.avatarColor || 'linear-gradient(135deg, #10B981, #047857)',
    avatarInitials: safeInitials,
    avatarConfig: compactCfg,
  };
  const syncedStreak = Math.max(0, Number(unifiedSnapshot?.streak) || 0, Number(usr.streak) || 0);
  const canonicalSync = buildCanonicalSyncPayload(stateObj, unifiedSnapshot);
  const activeDates = Array.isArray(unifiedSnapshot?.activeDates)
    ? unifiedSnapshot.activeDates
    : (Array.isArray(usr.active_dates) ? usr.active_dates : []);
  const resolvedLang = stateObj.prefs?.language || stateObj.prefs?.language_code || 'id';
  const dailyXpTargetVal =
    Number(usr.dailyTarget) ||
    Number(stateObj.prefs?.daily_xp_target) ||
    Number(stateObj.prefs?.onboarding?.dailyXpTarget) ||
    200;
  const rawSchool = String(usr.school || usr.schoolName || '').trim();
  const resolvedSchool = isValidSchoolName(rawSchool) ? normalizeSchoolName(rawSchool) : '';
  const isCompletedFlag = Boolean(usr.profileCompleted === true || stateObj?.prefs?.profile_completed === true);
  const mergedPrefs = {
    theme_mode: stateObj.prefs?.theme_mode || 'light',
    language: resolvedLang,
    language_code: resolvedLang,
    defaultQbMode: stateObj.prefs?.defaultQbMode || 'latihan',
    sound: stateObj.prefs?.sound !== false,
    haptics: stateObj.prefs?.haptics !== false,
    streakFreeze: stateObj.prefs?.streakFreeze !== false,
    ...(stateObj.prefs?.freezeValidUntilWib ? { freezeValidUntilWib: String(stateObj.prefs.freezeValidUntilWib).trim().slice(0, 10) } : {}),
    expeditionSfx: stateObj.prefs?.expeditionSfx !== false,
    expeditionBgm: stateObj.prefs?.expeditionBgm !== false,
    showExpeditionStories: stateObj.prefs?.showExpeditionStories !== false,
    notifications: stateObj.prefs?.notifications || {},
    accessibility: stateObj.prefs?.accessibility || {},
    privacy: stateObj.prefs?.privacy || {},
    tutorStyle: stateObj.prefs?.tutorStyle || 'santai',
    videoQuality: stateObj.prefs?.videoQuality || 'hd',
    evalFocus: stateObj.prefs?.evalFocus || 'utbk',
    daily_xp_target: dailyXpTargetVal,
    daily_target: dailyXpTargetVal,
    profile_completed: isCompletedFlag,
    onboarding: stateObj.prefs?.onboarding || null,
  };

  const isTeacher = usr.role === 'teacher';
  const row = {
    id: usr.id,
    email: String(usr.email || '').trim().toLowerCase(),
    full_name: String(usr.name || 'Pendaki Baru').trim(),
    school: resolvedSchool,
    grade: resolveGradeWithFallback([usr.kelas, stateObj?.grade], 11),
    xp_total: xpVal,
    updated_at: new Date().toISOString(),
  };
  if (includeProfileCompletedCol && isCompletedFlag) {
    row.profile_completed = true;
  }

  if (includeExtended) {
    row.avatar_url = avImg || '';
    row.avatar_config = {
      ...compactCfg,
      type: compactCfg.type || usr.avatarType || (avImg ? 'upload' : 'initial'),
      initials: compactCfg.initials || safeInitials,
      initialColor: compactCfg.initialColor || usr.avatarColor || 'linear-gradient(135deg, #10B981, #047857)',
      equipped_border: isTeacher ? null : (compactCfg.equipped_border || null),
      equipped_badge: isTeacher ? null : (compactCfg.equipped_badge || null),
      unlocked_cosmetics: isTeacher
        ? []
        : (Array.isArray(compactCfg.unlocked_cosmetics) ? compactCfg.unlocked_cosmetics : []),
    };
    row.xp_today = xpTodayVal;
    row.streak_days = syncedStreak;
    row.active_dates = activeDates;
    row.preferences = {
      ...mergedPrefs,
      leagueTier: league.id,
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
        const cNuptk = String(usr.nuptk || '').replace(/\D/g, '');
        const cNip = String(usr.nip || '').replace(/\D/g, '');
        row.nuptk = cNuptk.length === 16 ? cNuptk : null;
        row.nip = cNip.length === 18 ? cNip : null;
        row.subject_focus = String(usr.subjectFocus || 'Ekonomi SMA').trim();
        row.teacher_avatar_bg = (usr.teacherAvatarBg || usr.teacher_avatar_bg) === 'red' ? 'red' : 'blue';
        row.teacher_asn_type = usr.teacherAsnType || usr.teacher_asn_type || null;
      }
    }
  }
  return row;
}

// Payload UPDATE rutin yang aman terhadap RLS public.profiles:
export function buildSafeProfileUpdatePayload(
  stateObj,
  includeExtended = true,
  unifiedProgress = null,
  includeSeasonCols = true,
  includeProfileCompletedCol = true
) {
  const full = buildProfileRow(
    stateObj,
    includeExtended,
    unifiedProgress,
    false,
    includeSeasonCols,
    includeProfileCompletedCol
  );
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
}

export function buildUserSyncStateRow(
  stateObj,
  unifiedProgress = null,
  includeExpeditionCols = true,
  includeSeasonCols = true
) {
  const usr = stateObj?.user || {};
  const uid = usr.id || '';
  if (!uid) return null;
  const avCfg = compactAvatarCfg(usr.avatarConfig) || {};
  const avImg =
    (usr.avatarType === 'upload' || avCfg?.type === 'upload')
      ? (usr.avatarUrl || usr.avatar_url || usr.avatarImage || usr.avatar_image || avCfg?.uploadDataUrl || '')
      : '';
  const completedPos = {};
  Object.entries(stateObj?.mountain || {}).forEach(([tid, m]) => {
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
  const unlockedBadges = unifiedProgress?.unlockedBadges
    ? Array.from(new Set([...(stateObj?.badges || []), ...unifiedProgress.unlockedBadges]))
    : (Array.isArray(stateObj?.badges) ? stateObj.badges : []);
  const expProg = sanitizeExpeditionProgress(
    stateObj?.mountainExpeditionProgress && typeof stateObj.mountainExpeditionProgress === 'object'
      ? stateObj.mountainExpeditionProgress
      : { schemaVersion: 3, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } }
  );
  const seenIds = Array.isArray(stateObj?.seenQuestionIds) ? stateObj.seenQuestionIds.slice(-800) : [];
  const canonicalSync = buildCanonicalSyncPayload(stateObj, unifiedProgress);
  const rawUssSchool = String(usr.school || usr.schoolName || '').trim();
  const cleanUssSchool = isValidSchoolName(rawUssSchool) ? normalizeSchoolName(rawUssSchool) : '';
  const row = {
    user_id: uid,
    email: String(usr.email || '').trim().toLowerCase(),
    full_name: usr.name || 'Pendaki Baru',
    school: cleanUssSchool,
    grade: resolveGradeWithFallback([unifiedProgress?.grade, usr.kelas, stateObj?.grade], 11),
    xp_total: canonicalSync.xp,
    xp_today: canonicalSync.daily_xp,
    streak_days: canonicalSync.streak,
    active_dates: Array.isArray(unifiedProgress?.activeDates)
      ? unifiedProgress.activeDates
      : (Array.isArray(usr.active_dates) ? usr.active_dates : []),
    completed_videos: canonicalSync.completed_videos,
    completed_pdfs: canonicalSync.read_pdf_ids,
    completed_pos: completedPos,
    chapter_quiz_scores: stateObj?.chapters && typeof stateObj.chapters === 'object' ? stateObj.chapters : {},
    question_attempts: stateObj?.questionAttempts && typeof stateObj.questionAttempts === 'object' ? stateObj.questionAttempts : {},
    subchapter_results: stateObj?.subchapterResults && typeof stateObj.subchapterResults === 'object' ? stateObj.subchapterResults : {},
    unlocked_badges: unlockedBadges,
    daily_missions: {
      claimedQuests: stateObj?.claimedQuests && typeof stateObj.claimedQuests === 'object' ? stateObj.claimedQuests : {},
      counters: stateObj?.counters && typeof stateObj.counters === 'object' ? stateObj.counters : {},
      challenges: stateObj?.challenges && typeof stateObj.challenges === 'object' ? stateObj.challenges : {},
    },
    preferences: {
      theme_mode: stateObj?.prefs?.theme_mode || 'light',
      language: stateObj?.prefs?.language || stateObj?.prefs?.language_code || 'id',
      language_code: stateObj?.prefs?.language || stateObj?.prefs?.language_code || 'id',
      defaultQbMode: stateObj?.prefs?.defaultQbMode || 'latihan',
      sound: stateObj?.prefs?.sound !== false,
      haptics: stateObj?.prefs?.haptics !== false,
      streakFreeze: stateObj?.prefs?.streakFreeze !== false,
      ...(stateObj?.prefs?.freezeValidUntilWib ? { freezeValidUntilWib: String(stateObj.prefs.freezeValidUntilWib).trim().slice(0, 10) } : {}),
      expeditionSfx: stateObj?.prefs?.expeditionSfx !== false,
      expeditionBgm: stateObj?.prefs?.expeditionBgm !== false,
      showExpeditionStories: stateObj?.prefs?.showExpeditionStories !== false,
      notifications: stateObj?.prefs?.notifications || {},
      accessibility: stateObj?.prefs?.accessibility || {},
      privacy: stateObj?.prefs?.privacy || {},
      tutorStyle: stateObj?.prefs?.tutorStyle || 'santai',
      daily_xp_target:
        Number(usr.dailyTarget) ||
        Number(stateObj?.prefs?.daily_xp_target) ||
        Number(stateObj?.prefs?.onboarding?.dailyXpTarget) ||
        200,
      daily_target:
        Number(usr.dailyTarget) ||
        Number(stateObj?.prefs?.daily_xp_target) ||
        Number(stateObj?.prefs?.onboarding?.dailyXpTarget) ||
        200,
      profile_completed: Boolean(usr.profileCompleted === true || stateObj?.prefs?.profile_completed === true),
      onboarding: stateObj?.prefs?.onboarding || null,
    },
    avatar_url: avImg || '',
    avatar_config: {
      ...avCfg,
      avatarType: usr.avatarType || avCfg.type || (avImg ? 'upload' : 'initial'),
      avatarInitials: usr.avatarInitials || avCfg.initials || deriveInitialsFromName(usr.name, usr.email),
      avatarColor: usr.avatarColor || avCfg.initialColor || 'linear-gradient(135deg, #10B981, #047857)',
      uploadDataUrl: avImg || avCfg.uploadDataUrl || '',
      equipped_border: avCfg.equipped_border || null,
      equipped_badge: avCfg.equipped_badge || null,
      unlocked_cosmetics: Array.isArray(avCfg.unlocked_cosmetics) ? avCfg.unlocked_cosmetics : [],
    },
    mountain_state: completedPos,
    study_state: {
      videoBookmarks: Array.isArray(stateObj?.videoBookmarks) ? stateObj.videoBookmarks : [],
      videoNotes: stateObj?.videoNotes && typeof stateObj.videoNotes === 'object' ? stateObj.videoNotes : {},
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
}

export function buildUserProgressRow(stateObj, unifiedProgress = null) {
  const usr = stateObj?.user || {};
  const gradeLevel = resolveGradeWithFallback([unifiedProgress?.grade, usr.kelas, stateObj?.grade], 11);
  return {
    user_id: usr.id,
    grade_level: gradeLevel,
    active_dates: Array.isArray(unifiedProgress?.activeDates)
      ? unifiedProgress.activeDates
      : (Array.isArray(usr.active_dates) ? usr.active_dates : []),
    class_mastery_pct: Number(unifiedProgress?.classMasteryPct) || 0,
    mastered_chapters_count: Number(unifiedProgress?.masteredChaptersCount) || 0,
    completed_pos_count: Number(unifiedProgress?.completedPosCount) || 0,
    unlocked_badges_count: Number(unifiedProgress?.unlockedBadgeCount) || 0,
    chapters_json: stateObj?.chapters && typeof stateObj.chapters === 'object' ? stateObj.chapters : {},
    counters_json: stateObj?.counters && typeof stateObj.counters === 'object' ? stateObj.counters : {},
    videos_watched: Array.isArray(stateObj?.videosWatched) ? stateObj.videosWatched : [],
    pdfs_read: Array.isArray(stateObj?.pdfsRead) ? stateObj.pdfsRead : [],
    claimed_quests: stateObj?.claimedQuests && typeof stateObj.claimedQuests === 'object' ? stateObj.claimedQuests : {},
    updated_at: new Date().toISOString(),
  };
}

// ============================================================================
// Exam Guard RPC Wrappers & Session Queries (v1.5.8 Mobile Parity)
// ============================================================================
export async function fetchExamGuardSessionsMobile(assignmentIds = [], studentId = '') {
  const cleanIds = Array.isArray(assignmentIds) ? assignmentIds.filter(Boolean) : [];
  if (!cleanIds.length) return [];
  try {
    let qb = supabase
      .from(TABLES.examGuardSessions || 'exam_guard_sessions')
      .select('*')
      .in('assignment_id', cleanIds)
      .order('updated_at', { ascending: false });
    if (studentId) {
      qb = qb.eq('student_id', studentId);
    }
    const { data, error } = await withQueryTimeout(qb, 12000);
    if (!error && Array.isArray(data)) return data;
  } catch (e) {}
  return [];
}

export async function startOrResumeExamSessionMobile(assignmentId, platform = 'android') {
  if (!assignmentId) {
    return { ok: false, code: 'INVALID_ASSIGNMENT', error: 'ID tugas tidak valid.' };
  }
  try {
    const { data, error } = await withQueryTimeout(
      supabase.rpc('start_or_resume_exam_session', {
        p_assignment_id: assignmentId,
        p_platform: String(platform || 'android'),
      }),
      15000
    );
    if (error) {
      return {
        ok: false,
        code: error.code || 'RPC_ERROR',
        error: error.message || 'Gagal memulai sesi Mode Ujian Aman di server.',
      };
    }
    if (data && typeof data === 'object') return data;
    return { ok: false, code: 'RPC_ERROR', error: 'Server Mode Ujian Aman tidak merespons.' };
  } catch (e) {
    const isTimeout = String(e?.message || '') === 'REQUEST_TIMEOUT';
    return {
      ok: false,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Koneksi ke server ujian melewati batas waktu. Periksa jaringan lalu coba lagi.'
        : (e?.message || 'Koneksi terganggu saat memulai sesi ujian aman.'),
    };
  }
}

export async function saveExamGuardDraftMobile(assignmentId, draftAnswers = {}) {
  if (!assignmentId) return { ok: false, code: 'INVALID_ASSIGNMENT', error: 'ID tugas tidak valid.' };
  try {
    const { data, error } = await withQueryTimeout(
      supabase.rpc('save_exam_guard_draft', {
        p_assignment_id: assignmentId,
        p_draft_answers: draftAnswers && typeof draftAnswers === 'object' ? draftAnswers : {},
      }),
      12000
    );
    if (error) {
      return {
        ok: false,
        code: error.code || 'RPC_ERROR',
        error: error.message || 'Gagal menyimpan jawaban sementara ke server.',
      };
    }
    if (data && typeof data === 'object') return data;
    return { ok: false, code: 'RPC_ERROR', error: 'Tidak dapat menyimpan jawaban sementara.' };
  } catch (e) {
    return {
      ok: false,
      code: String(e?.message || '') === 'REQUEST_TIMEOUT' ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: e?.message || 'Koneksi terganggu saat menyimpan jawaban sementara.',
    };
  }
}

export async function recordExamViolationMobile(assignmentId, reason, platform = 'android', draftAnswers = null) {
  if (!assignmentId) return { ok: false, code: 'INVALID_ASSIGNMENT', error: 'ID tugas tidak valid.' };
  try {
    const { data, error } = await withQueryTimeout(
      supabase.rpc('record_exam_violation', {
        p_assignment_id: assignmentId,
        p_reason: String(reason || 'app_background'),
        p_platform: String(platform || 'android'),
        p_draft_answers: draftAnswers && typeof draftAnswers === 'object' ? draftAnswers : null,
      }),
      12000
    );
    if (error) {
      return {
        ok: false,
        code: error.code || 'RPC_ERROR',
        error: error.message || 'Gagal mencatat pelanggaran ujian ke server.',
      };
    }
    if (data && typeof data === 'object') return data;
    return { ok: false, code: 'RPC_ERROR', error: 'Tidak dapat mencatat pelanggaran ujian.' };
  } catch (e) {
    const isTimeout = String(e?.message || '') === 'REQUEST_TIMEOUT';
    return {
      ok: false,
      code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: isTimeout
        ? 'Koneksi melewati batas waktu saat mencatat pelanggaran.'
        : (e?.message || 'Koneksi terganggu saat mencatat pelanggaran ujian.'),
    };
  }
}

export async function unlockExamSessionMobile({
  assignmentId,
  studentId,
  extraViolations = 2,
  extraMinutes = 0,
} = {}) {
  if (!assignmentId || !studentId) {
    return { ok: false, code: 'INVALID_PARAMS', error: 'ID tugas dan siswa wajib diisi.' };
  }
  try {
    const { data, error } = await withQueryTimeout(
      supabase.rpc('unlock_exam_session', {
        p_assignment_id: assignmentId,
        p_student_id: studentId,
        p_extra_violations: Math.max(0, Math.min(20, Number(extraViolations) || 0)),
        p_extra_minutes: Math.max(0, Math.min(180, Number(extraMinutes) || 0)),
      }),
      15000
    );
    if (error) {
      return {
        ok: false,
        code: error.code || 'RPC_ERROR',
        error: error.message || 'Gagal membuka kunci ujian siswa.',
      };
    }
    if (data && typeof data === 'object') return data;
    return { ok: false, code: 'RPC_ERROR', error: 'Gagal membuka kunci ujian siswa.' };
  } catch (e) {
    return {
      ok: false,
      code: String(e?.message || '') === 'REQUEST_TIMEOUT' ? 'TIMEOUT' : 'NETWORK_ERROR',
      error: e?.message || 'Koneksi terganggu saat membuka kunci ujian siswa.',
    };
  }
}
