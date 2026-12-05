// Server-side feedback submission endpoint (Vercel serverless function).
// Supports authenticated in-app feedback (Supabase JWT + per-user rate limit)
// and public desktop uninstall surveys (strict Origin allowlist, honeypot, IP rate limit).

const https = require('node:https');

const DEFAULT_SUPABASE_ORIGIN = 'https://tpmlnvzildurclxxdqkj.supabase.co';
const DEFAULT_FEEDBACK_FROM = 'EkoPuncak <onboarding@resend.dev>';
const DEFAULT_FEEDBACK_TO = 'papertusin56@gmail.com';
const RESEND_EMAILS_URL = 'https://api.resend.com/emails';

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
];

const ALLOWED_PUBLIC_REPORT_CATEGORIES = Object.freeze({
  typo: 'Salah Ketik',
  hots_key: 'Kunci Soal HOTS',
  technical: 'Kendala Teknis',
  teacher_portal: 'Portal Guru',
});

const ALLOWED_CATEGORIES = Object.freeze({
  feature: 'Saran Fitur',
  bug: 'Laporan Bug',
  content: 'Materi & Soal',
  other: 'Lainnya',
});

const ALLOWED_PLATFORMS = Object.freeze({
  web: 'Web',
  desktop: 'Desktop',
  mobile: 'Mobile',
});

const ALLOWED_UNINSTALL_REASONS = Object.freeze({
  finished_exam: 'Sudah lulus / selesai ujian Ekonomi',
  prefer_web_mobile: 'Lebih nyaman pakai versi Web atau aplikasi HP Android',
  performance: 'Aplikasi terasa berat / lambat di komputer saya',
  bug_error: 'Menemukan bug atau error saat digunakan',
  missing_feature: 'Fitur atau materi yang saya cari belum tersedia',
  other: 'Alasan lainnya',
});

const ALLOWED_UNINSTALL_PLATFORMS = Object.freeze({
  windows: 'Windows',
  win32: 'Windows',
  macos: 'macOS',
  darwin: 'macOS',
  linux: 'Linux',
  desktop: 'Desktop',
});

const UNINSTALL_ALLOWED_WEB_ORIGINS = [
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
];

const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_MAX_PER_WINDOW = Math.max(1, Number(process.env.FEEDBACK_RATE_LIMIT_PER_HOUR) || 5);
const UNINSTALL_RATE_MAX_PER_WINDOW = Math.max(
  1,
  Number(process.env.UNINSTALL_SURVEY_RATE_LIMIT_PER_HOUR) || 3
);
const MAX_UNINSTALL_NOTE_LENGTH = 1000;
const MAX_BODY_BYTES = 32 * 1024;
const AUTH_FETCH_TIMEOUT_MS = 2800;
const AUTH_FALLBACK_TIMEOUT_MS = 2200;
const PROFILE_FETCH_TIMEOUT_MS = 2000;
const RESEND_TIMEOUT_MS = 10000;
const ARCHIVE_TIMEOUT_MS = 3500;

const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

const rateBuckets = new Map();
const tokenUserCache = new Map();

function cleanEnv(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
}

function normalizeOriginValue(rawOrigin) {
  return cleanEnv(rawOrigin).replace(/\/+$/, '').toLowerCase();
}

function getExtraAllowedOrigins() {
  return String(process.env.ALLOWED_ORIGINS || '')
    .split(/[\r\n,;]+/)
    .map((s) => normalizeOriginValue(s))
    .filter(Boolean);
}

function normalizeSupabaseOrigin(rawInput) {
  const cleaned = cleanEnv(rawInput);
  if (!cleaned) return DEFAULT_SUPABASE_ORIGIN;
  const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.origin;
    }
  } catch (e) {}
  return DEFAULT_SUPABASE_ORIGIN;
}

function getSupabaseEnv() {
  const rawUrl =
    cleanEnv(process.env.SUPABASE_URL) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) ||
    DEFAULT_SUPABASE_ORIGIN;
  const url = normalizeSupabaseOrigin(rawUrl);
  const anonKey =
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return { url, anonKey };
}

function redactSensitive(text) {
  return String(text || '')
    .replace(/\bBearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(
      /\b(?:re_[A-Za-z0-9_]{8,}|eyJ[A-Za-z0-9._-]{10,}|sb_[A-Za-z0-9._-]{10,}|sbp_[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|gsk_[0-9A-Za-z_-]{10,})\b/g,
      '[REDACTED]'
    )
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 180);
}

function formatSafeNetworkError(err) {
  const cause = err && err.cause && typeof err.cause === 'object' ? err.cause : null;
  const code = String((cause && cause.code) || (err && err.code) || 'UNKNOWN').slice(0, 48);
  const causeMsg = redactSensitive((cause && cause.message) || (err && err.message) || 'unknown');
  return { code, causeMsg };
}

function getHeaderCaseInsensitive(headers, name) {
  if (!headers || typeof headers !== 'object') return '';
  const lower = String(name || '').toLowerCase();
  const direct = headers[lower] ?? headers[name];
  if (direct !== undefined && direct !== null) {
    return Array.isArray(direct) ? String(direct[0] || '') : String(direct);
  }
  for (const [k, v] of Object.entries(headers)) {
    if (String(k).toLowerCase() === lower) {
      return Array.isArray(v) ? String(v[0] || '') : String(v ?? '');
    }
  }
  return '';
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  const clean = normalizeOriginValue(origin);
  if (!clean) return false;
  if (DEFAULT_ALLOWED_ORIGINS.includes(clean) || getExtraAllowedOrigins().includes(clean)) {
    return true;
  }
  if (/^https:\/\/ekopuncak(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (/^https:\/\/[a-z0-9-]+-ekopuncak[a-z0-9-]*\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (process.env.VERCEL_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) {
    return true;
  }
  return false;
}

function applySecurityAndCorsHeaders(req, res) {
  const origin = getHeaderCaseInsensitive(req && req.headers, 'origin').trim();
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'Origin');

  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Max-Age', '600');
    return { originAllowed: true, hasOrigin: true };
  }
  return { originAllowed: !origin, hasOrigin: Boolean(origin) };
}

function isAllowedUninstallOrigin(origin) {
  if (!origin) return false;
  const clean = normalizeOriginValue(origin);
  if (!clean) return false;
  if (UNINSTALL_ALLOWED_WEB_ORIGINS.includes(clean)) {
    return true;
  }
  const extraHttps = getExtraAllowedOrigins().filter((o) => /^https:\/\//i.test(o));
  if (extraHttps.includes(clean)) {
    return true;
  }
  if (/^https:\/\/ekopuncak(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (/^https:\/\/[a-z0-9-]+-ekopuncak[a-z0-9-]*\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (process.env.VERCEL_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) {
    return true;
  }
  return false;
}

function resolveRequestWebOrigin(req) {
  const originHeader = getHeaderCaseInsensitive(req && req.headers, 'origin').trim();
  if (originHeader) return originHeader;
  const refererHeader = getHeaderCaseInsensitive(req && req.headers, 'referer').trim();
  if (refererHeader) {
    try {
      return new URL(refererHeader).origin;
    } catch (e) {
      return '';
    }
  }
  return '';
}

function extractClientIp(req) {
  const headers = (req && req.headers) || {};
  const vercelFwd = getHeaderCaseInsensitive(headers, 'x-vercel-forwarded-for');
  const xff = getHeaderCaseInsensitive(headers, 'x-forwarded-for');
  const realIp = getHeaderCaseInsensitive(headers, 'x-real-ip');
  const raw =
    (vercelFwd && vercelFwd.split(',')[0]) ||
    (xff && xff.split(',')[0]) ||
    realIp ||
    (req && req.socket && req.socket.remoteAddress) ||
    (req && req.connection && req.connection.remoteAddress) ||
    '';
  const cleaned = sanitizeSingleLine(raw, 64).toLowerCase();
  return cleaned || 'unknown';
}

function peekRateLimit(identityKey, maxRequests = RATE_MAX_PER_WINDOW) {
  const now = Date.now();
  const bucket = rateBuckets.get(identityKey);
  if (!bucket) {
    return { allowed: true, retryAfterSec: 0, remaining: maxRequests };
  }
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec, remaining: 0 };
  }
  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, maxRequests - bucket.timestamps.length),
  };
}

function checkRateLimit(identityKey, maxRequests = RATE_MAX_PER_WINDOW) {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, entry] of rateBuckets.entries()) {
      if (now - entry.lastAt > RATE_WINDOW_MS * 2) rateBuckets.delete(k);
    }
  }

  let bucket = rateBuckets.get(identityKey);
  if (!bucket) {
    bucket = { timestamps: [], lastAt: 0 };
    rateBuckets.set(identityKey, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  bucket.timestamps.push(now);
  bucket.lastAt = now;
  return { allowed: true, retryAfterSec: 0, remaining: Math.max(0, maxRequests - bucket.timestamps.length) };
}

function httpsGetJsonFallback(targetUrl, headers, timeoutMs = AUTH_FALLBACK_TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (e) {
      reject(e);
      return;
    }
    const req = https.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: `${parsed.pathname}${parsed.search}`,
        method: 'GET',
        headers,
        family: 4,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          const status = Number(res.statusCode) || 502;
          resolve({ ok: status >= 200 && status < 300, status, text });
        });
      }
    );
    req.on('timeout', () => {
      const err = new Error('https request timeout');
      err.code = 'ETIMEDOUT';
      req.destroy(err);
    });
    req.on('error', (err) => reject(err));
    req.end();
  });
}

function sanitizeSingleLine(val, maxLen) {
  return String(val ?? '')
    .replace(/[\r\n\t\x00-\x1F\x7F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultilineMessage(val) {
  return String(val ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatWibTimestamp(dateObj = new Date()) {
  try {
    const formatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dateObj);
    return `${formatted} WIB`;
  } catch (e) {
    const wibMs = dateObj.getTime() + 7 * 60 * 60 * 1000;
    return `${new Date(wibMs).toISOString().replace('T', ' ').slice(0, 19)} WIB`;
  }
}

async function fetchUserProfileHint(supabaseUrl, anonKey, token, userId) {
  if (!supabaseUrl || !anonKey || !token || !userId) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROFILE_FETCH_TIMEOUT_MS);
  try {
    const profUrl = `${supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=full_name,role,email&limit=1`;
    const res = await fetch(profUrl, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal: controller.signal,
    });
    if (!res || !res.ok) return null;
    const rows = await res.json().catch(() => null);
    if (Array.isArray(rows) && rows[0] && typeof rows[0] === 'object') {
      return rows[0];
    }
    return null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function verifySupabaseJwt(authInput) {
  const rawHeader =
    typeof authInput === 'string'
      ? authInput
      : getHeaderCaseInsensitive(authInput, 'authorization');
  const trimmedHeader = String(rawHeader || '').trim();
  const match = trimmedHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/i);
  if (!match) {
    console.error(`[Feedback Auth] verify_failed reason=missing_bearer hasHeader=${Boolean(trimmedHeader)}`);
    return null;
  }

  const token = match[1];
  const { url: cleanSupabaseUrl, anonKey: cleanAnonKey } = getSupabaseEnv();
  if (!cleanSupabaseUrl || !cleanAnonKey) {
    console.error(
      `[Feedback Auth] verify_failed reason=missing_env hasUrl=${Boolean(cleanSupabaseUrl)} hasAnonKey=${Boolean(cleanAnonKey)}`
    );
    return null;
  }

  const cacheKey = `${cleanSupabaseUrl}|${token.slice(-32)}`;
  const cached = tokenUserCache.get(cacheKey);
  if (cached && cached.exp > Date.now()) {
    return { ...cached.user, token };
  }

  const authUrl = new URL('/auth/v1/user', cleanSupabaseUrl).toString();
  const host = new URL(authUrl).hostname;
  const authHeaders = {
    Authorization: `Bearer ${token}`,
    apikey: cleanAnonKey,
    Accept: 'application/json',
  };

  let status = 0;
  let ok = false;
  let dataObj = null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_FETCH_TIMEOUT_MS);
  try {
    let res;
    try {
      res = await fetch(authUrl, {
        method: 'GET',
        headers: authHeaders,
        signal: controller.signal,
      });
    } catch (fetchErr) {
      const { code, causeMsg } = formatSafeNetworkError(fetchErr);
      console.error(`[Feedback Auth] fetch_retry_https host=${host} code=${code} cause=${causeMsg}`);
      try {
        const fbRes = await httpsGetJsonFallback(authUrl, authHeaders, AUTH_FALLBACK_TIMEOUT_MS);
        status = fbRes.status;
        ok = fbRes.ok;
        try {
          dataObj = JSON.parse(fbRes.text || '{}');
        } catch (e) {
          dataObj = null;
        }
      } catch (httpsErr) {
        const fbInfo = formatSafeNetworkError(httpsErr);
        console.error(`[Feedback Auth] verify_failed reason=supabase_fetch_error host=${host} code=${fbInfo.code} cause=${fbInfo.causeMsg}`);
        return null;
      }
    }

    if (res) {
      status = res.status;
      ok = Boolean(res.ok);
      try {
        if (typeof res.json === 'function') {
          dataObj = await res.json();
        } else if (typeof res.text === 'function') {
          dataObj = JSON.parse((await res.text()) || '{}');
        }
      } catch (e) {
        dataObj = null;
      }
    }
  } finally {
    clearTimeout(timer);
  }

  if (!ok || !dataObj || !dataObj.id) {
    const errHint = redactSensitive(
      dataObj?.error_code || dataObj?.code || dataObj?.msg || dataObj?.message || ''
    );
    console.error(
      `[Feedback Auth] verify_failed reason=supabase_status_${status} host=${host}${errHint ? ` detail=${errHint}` : ''}`
    );
    return null;
  }

  const meta = dataObj.user_metadata && typeof dataObj.user_metadata === 'object' ? dataObj.user_metadata : {};
  let resolvedName = sanitizeSingleLine(meta.full_name || meta.name || '', 100);
  let resolvedRole = String(meta.role || '').toLowerCase() === 'teacher' ? 'teacher' : 'student';
  let resolvedEmail = sanitizeSingleLine(dataObj.email || '', 160).toLowerCase();

  if (!resolvedName) {
    const prof = await fetchUserProfileHint(cleanSupabaseUrl, cleanAnonKey, token, String(dataObj.id));
    if (prof) {
      if (prof.full_name) resolvedName = sanitizeSingleLine(prof.full_name, 100);
      if (String(prof.role || '').toLowerCase() === 'teacher') resolvedRole = 'teacher';
      if (!resolvedEmail && prof.email) resolvedEmail = sanitizeSingleLine(prof.email, 160).toLowerCase();
    }
  }

  if (!resolvedName) {
    resolvedName = resolvedEmail ? sanitizeSingleLine(resolvedEmail.split('@')[0], 80) : 'Pengguna EkoPuncak';
  }

  const userInfo = {
    id: String(dataObj.id),
    email: resolvedEmail,
    name: resolvedName,
    role: resolvedRole,
  };

  if (tokenUserCache.size > 1000) tokenUserCache.clear();
  tokenUserCache.set(cacheKey, { user: userInfo, exp: Date.now() + 120_000 });
  return { ...userInfo, token };
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    const approxBytes = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (approxBytes > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Ukuran payload melebihi batas maksimal 32 KB.' };
    }
    return { ok: true, body: req.body };
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Ukuran payload melebihi batas maksimal 32 KB.' };
    }
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? { ok: true, body: parsed }
        : { ok: false, status: 400, error: 'Format body JSON tidak valid.' };
    } catch (e) {
      return { ok: false, status: 400, error: 'Body JSON tidak dapat dibaca.' };
    }
  }

  if (req && typeof req.on === 'function') {
    return new Promise((resolve) => {
      const chunks = [];
      let total = 0;
      let settled = false;
      req.on('data', (chunk) => {
        if (settled) return;
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
        total += buf.length;
        if (total > MAX_BODY_BYTES) {
          settled = true;
          resolve({ ok: false, status: 413, error: 'Ukuran payload melebihi batas maksimal 32 KB.' });
          return;
        }
        chunks.push(buf);
      });
      req.on('end', () => {
        if (settled) return;
        settled = true;
        try {
          const raw = Buffer.concat(chunks).toString('utf8');
          const parsed = raw ? JSON.parse(raw) : {};
          if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            resolve({ ok: false, status: 400, error: 'Format body JSON tidak valid.' });
            return;
          }
          resolve({ ok: true, body: parsed });
        } catch (e) {
          resolve({ ok: false, status: 400, error: 'Body JSON tidak dapat dibaca.' });
        }
      });
      req.on('error', () => {
        if (settled) return;
        settled = true;
        resolve({ ok: false, status: 400, error: 'Gagal membaca body permintaan.' });
      });
    });
  }

  return { ok: false, status: 400, error: 'Body permintaan kosong.' };
}

function validateFeedbackPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload masukan tidak valid.' };
  }

  const category = typeof raw.category === 'string' ? raw.category.trim().toLowerCase() : '';
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_CATEGORIES, category)) {
    return { ok: false, error: 'Kategori masukan tidak valid. Gunakan feature, bug, content, atau other.' };
  }

  const rating = raw.rating;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating harus berupa bilangan bulat antara 1 sampai 5.' };
  }

  if (typeof raw.message !== 'string') {
    return { ok: false, error: 'Pesan masukan harus berupa teks.' };
  }
  const message = sanitizeMultilineMessage(raw.message);
  if (message.length < 10 || message.length > 2000) {
    return { ok: false, error: 'Panjang pesan harus antara 10 hingga 2000 karakter.' };
  }

  const platform = typeof raw.platform === 'string' ? raw.platform.trim().toLowerCase() : '';
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_PLATFORMS, platform)) {
    return { ok: false, error: 'Platform tidak valid. Gunakan web, desktop, atau mobile.' };
  }

  const appVersion = sanitizeSingleLine(raw.appVersion || '2.0', 32) || '2.0';
  const currentView = sanitizeSingleLine(raw.currentView || 'settings', 80) || 'settings';

  return {
    ok: true,
    data: {
      category,
      categoryLabel: ALLOWED_CATEGORIES[category],
      rating,
      message,
      platform,
      platformLabel: ALLOWED_PLATFORMS[platform],
      appVersion,
      currentView,
    },
  };
}

function hasHoneypotValue(raw) {
  if (!raw || typeof raw !== 'object') return false;
  const candidates = [raw.website, raw.honeypot, raw.hp];
  for (const val of candidates) {
    if (val !== undefined && val !== null && String(val).trim().length > 0) {
      return true;
    }
  }
  return false;
}

function validateUninstallSurveyPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload survei uninstall tidak valid.' };
  }

  if (!Array.isArray(raw.reasons) || raw.reasons.length < 1 || raw.reasons.length > 6) {
    return { ok: false, error: 'Pilih minimal 1 dan maksimal 6 alasan uninstall yang valid.' };
  }

  const reasons = [];
  const seen = new Set();
  for (const entry of raw.reasons) {
    if (typeof entry !== 'string') {
      return { ok: false, error: 'Daftar alasan uninstall harus berupa kode teks yang valid.' };
    }
    const code = entry.trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(ALLOWED_UNINSTALL_REASONS, code)) {
      return { ok: false, error: 'Terdapat alasan uninstall yang tidak dikenali.' };
    }
    if (!seen.has(code)) {
      seen.add(code);
      reasons.push(code);
    }
  }

  if (reasons.length === 0) {
    return { ok: false, error: 'Pilih minimal 1 alasan uninstall yang valid.' };
  }

  let note = '';
  if (raw.note !== undefined && raw.note !== null) {
    if (typeof raw.note !== 'string') {
      return { ok: false, error: 'Catatan tambahan harus berupa teks.' };
    }
    note = sanitizeMultilineMessage(raw.note);
    if (note.length > MAX_UNINSTALL_NOTE_LENGTH) {
      return {
        ok: false,
        error: `Catatan tambahan maksimal ${MAX_UNINSTALL_NOTE_LENGTH} karakter.`,
      };
    }
  }

  const rawPrimary = typeof raw.primaryReason === 'string' ? raw.primaryReason.trim().toLowerCase() : '';
  const primaryReason = rawPrimary && seen.has(rawPrimary) ? rawPrimary : reasons[0];
  const primaryReasonLabel = ALLOWED_UNINSTALL_REASONS[primaryReason];

  const cleanVersion = String(raw.appVersion ?? '')
    .trim()
    .replace(/[^A-Za-z0-9._+-]/g, '')
    .slice(0, 32);
  const appVersion = cleanVersion || 'unknown';

  const rawPlatform = String(raw.platform ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
  const platformKey = Object.prototype.hasOwnProperty.call(ALLOWED_UNINSTALL_PLATFORMS, rawPlatform)
    ? rawPlatform
    : 'desktop';
  const platformLabel = ALLOWED_UNINSTALL_PLATFORMS[platformKey];

  return {
    ok: true,
    data: {
      reasons,
      reasonLabels: reasons.map((code) => ALLOWED_UNINSTALL_REASONS[code]),
      primaryReason,
      primaryReasonLabel,
      note,
      appVersion,
      platform: platformKey,
      platformLabel,
    },
  };
}

function buildUninstallSurveyEmail({ payload, wibTime }) {
  const subject = sanitizeSingleLine(
    `[EkoPuncak Desktop Uninstall] ${payload.primaryReasonLabel}`,
    180
  );

  const safePrimary = escapeHtml(payload.primaryReasonLabel);
  const safeReasonItems = payload.reasonLabels
    .map((label) => `<li style="margin:0 0 6px;color:#0F172A;">${escapeHtml(label)}</li>`)
    .join('');
  const safeNoteHtml = payload.note
    ? escapeHtml(payload.note).replace(/\n/g, '<br />')
    : '<span style="color:#64748B;font-style:italic;">Tidak ada catatan tambahan dari pengguna.</span>';
  const versionDisplay =
    payload.appVersion && payload.appVersion !== 'unknown'
      ? `v${payload.appVersion}`
      : 'Tidak diketahui';
  const safeVersion = escapeHtml(versionDisplay);
  const safePlatform = escapeHtml(payload.platformLabel);
  const safeTime = escapeHtml(wibTime);

  const html = [
    '<!DOCTYPE html>',
    '<html lang="id">',
    '<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;padding:24px;background:#F1F5F9;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">',
    '<tr><td style="background:#0F172A;padding:20px 24px;color:#FFFFFF;">',
    '<div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#34D399;">EkoPuncak Desktop Uninstall Survey</div>',
    `<h1 style="margin:6px 0 0;font-size:19px;line-height:1.35;color:#FFFFFF;">${safePrimary}</h1>`,
    '</td></tr>',
    '<tr><td style="padding:24px;">',
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Alasan Dipilih</div>',
    `<ul style="margin:0 0 20px;padding:14px 18px 8px 34px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;font-size:14px;line-height:1.55;">${safeReasonItems}</ul>`,
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Catatan Tambahan</div>',
    `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:#0F172A;word-break:break-word;">${safeNoteHtml}</div>`,
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin:20px 0 8px;">Metadata Perangkat</div>',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;border-radius:10px;">',
    `<tr><td style="width:150px;color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Versi Desktop</td><td style="color:#0F172A;font-weight:700;border-bottom:1px solid #E2E8F0;">${safeVersion}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Sistem Operasi</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safePlatform}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;">Waktu (WIB)</td><td style="color:#0F172A;">${safeTime}</td></tr>`,
    '</table>',
    '</td></tr>',
    '<tr><td style="background:#F8FAFC;padding:14px 24px;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;">',
    'Survei anonim dari halaman pasca-uninstall EkoPuncak Desktop (tanpa data akun / PII).',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('');

  const text = [
    `EkoPuncak Desktop Uninstall Survey - ${payload.primaryReasonLabel}`,
    '',
    'Alasan dipilih:',
    ...payload.reasonLabels.map((label) => `- ${label}`),
    '',
    'Catatan tambahan:',
    payload.note || '(Tidak ada catatan tambahan)',
    '',
    `Versi Desktop: ${versionDisplay}`,
    `Sistem Operasi: ${payload.platformLabel}`,
    `Waktu: ${wibTime}`,
  ].join('\n');

  return { subject, html, text };
}

function buildFeedbackEmail({ payload, user, wibTime }) {
  const roleLabel = user.role === 'teacher' ? 'Guru' : 'Siswa';
  const starsFilled = '★'.repeat(payload.rating);
  const starsEmpty = '☆'.repeat(5 - payload.rating);
  const starsVisual = `${starsFilled}${starsEmpty} (${payload.rating}/5)`;
  const subjectName = sanitizeSingleLine(user.name || 'Pengguna EkoPuncak', 64);
  const subject = sanitizeSingleLine(
    `[EkoPuncak Feedback - ${payload.categoryLabel} ★${payload.rating}] dari ${subjectName}`,
    180
  );

  const safeCategory = escapeHtml(payload.categoryLabel);
  const safeStars = escapeHtml(starsVisual);
  const safeMessageHtml = escapeHtml(payload.message).replace(/\n/g, '<br />');
  const safeName = escapeHtml(user.name || 'Pengguna EkoPuncak');
  const safeEmail = escapeHtml(user.email || '-');
  const safeRole = escapeHtml(roleLabel);
  const safePlatform = escapeHtml(`${payload.platformLabel} (v${payload.appVersion})`);
  const safeView = escapeHtml(payload.currentView);
  const safeTime = escapeHtml(wibTime);
  const safeUid = escapeHtml(user.id);

  const html = [
    '<!DOCTYPE html>',
    '<html lang="id">',
    '<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;padding:24px;background:#F1F5F9;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">',
    '<tr><td style="background:#059669;padding:20px 24px;color:#FFFFFF;">',
    '<div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;opacity:0.9;">EkoPuncak Feedback Center</div>',
    `<h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">${safeCategory} &middot; ${safeStars}</h1>`,
    '</td></tr>',
    '<tr><td style="padding:24px;">',
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Pesan Pengguna</div>',
    `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:#0F172A;word-break:break-word;">${safeMessageHtml}</div>`,
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin:20px 0 8px;">Detail Pengirim &amp; Konteks</div>',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;border-radius:10px;">',
    `<tr><td style="width:140px;color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Nama</td><td style="color:#0F172A;font-weight:700;border-bottom:1px solid #E2E8F0;">${safeName}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Email</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeEmail}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Peran</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeRole}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Kategori</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeCategory}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Rating</td><td style="color:#B45309;font-weight:700;border-bottom:1px solid #E2E8F0;">${safeStars}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Platform</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safePlatform}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Halaman</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeView}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Waktu (WIB)</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeTime}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;">User ID</td><td style="color:#475569;font-family:Consolas,monospace;font-size:12px;">${safeUid}</td></tr>`,
    '</table>',
    '</td></tr>',
    '<tr><td style="background:#F8FAFC;padding:14px 24px;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;">',
    'Email ini dikirim otomatis dari form Kirim Saran &amp; Masukan EkoPuncak. Balas langsung email ini untuk menghubungi pengirim.',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('');

  const text = [
    `EkoPuncak Feedback - ${payload.categoryLabel} (${payload.rating}/5)`,
    '',
    'Pesan:',
    payload.message,
    '',
    `Nama: ${user.name || 'Pengguna EkoPuncak'}`,
    `Email: ${user.email || '-'}`,
    `Peran: ${roleLabel}`,
    `Platform: ${payload.platformLabel} (v${payload.appVersion})`,
    `Halaman: ${payload.currentView}`,
    `Waktu: ${wibTime}`,
    `User ID: ${user.id}`,
  ].join('\n');

  return { subject, html, text };
}

async function sendViaResend({ apiKey, from, to, replyTo, subject, html, text }) {
  const payload = {
    from,
    to: [to],
    subject,
    html,
    text,
  };
  if (replyTo && EMAIL_RE.test(replyTo)) {
    payload.reply_to = replyTo;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);
  try {
    const res = await fetch(RESEND_EMAILS_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errDetail = redactSensitive(data?.message || data?.name || `HTTP ${res.status}`);
      return { ok: false, status: res.status, error: errDetail };
    }
    return { ok: true, id: data?.id ? String(data.id) : null };
  } catch (err) {
    const info = formatSafeNetworkError(err);
    return { ok: false, status: 502, error: `${info.code}: ${info.causeMsg}` };
  } finally {
    clearTimeout(timer);
  }
}

async function archiveFeedbackBestEffort({ user, payload, emailSent, resendId }) {
  const { url: supabaseUrl, anonKey } = getSupabaseEnv();
  if (!supabaseUrl || !anonKey || !user?.token || !user?.id) {
    return false;
  }

  const row = {
    user_id: user.id,
    user_email: user.email || '',
    user_name: user.name || '',
    user_role: user.role === 'teacher' ? 'teacher' : 'student',
    category: payload.category,
    rating: payload.rating,
    message: payload.message,
    platform: payload.platform,
    app_version: payload.appVersion,
    current_view: payload.currentView,
    email_sent: Boolean(emailSent),
    resend_id: resendId || null,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ARCHIVE_TIMEOUT_MS);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/user_feedback`, {
      method: 'POST',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: controller.signal,
    });
    if (!res || !res.ok) {
      const txt = res && typeof res.text === 'function' ? await res.text().catch(() => '') : '';
      console.warn(
        `[Feedback Archive] skipped status=${res ? res.status : 'unknown'} detail=${redactSensitive(txt)}`
      );
      return false;
    }
    return true;
  } catch (err) {
    const info = formatSafeNetworkError(err);
    console.warn(`[Feedback Archive] skipped code=${info.code} cause=${info.causeMsg}`);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function archiveUninstallSurveyBestEffort({ payload, emailSent, resendId }) {
  const { url: supabaseUrl } = getSupabaseEnv();
  const serviceKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!supabaseUrl || !serviceKey) {
    return false;
  }

  const row = {
    reasons: payload.reasons,
    primary_reason: payload.primaryReason,
    note: payload.note,
    platform: payload.platform,
    app_version: payload.appVersion,
    email_sent: Boolean(emailSent),
    resend_id: resendId || null,
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ARCHIVE_TIMEOUT_MS);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/uninstall_surveys`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: controller.signal,
    });
    if (!res || !res.ok) {
      return false;
    }
    return true;
  } catch (err) {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function handleUninstallSurvey(req, res, rawBody) {
  const webOrigin = resolveRequestWebOrigin(req);
  if (!isAllowedUninstallOrigin(webOrigin)) {
    if (typeof res.removeHeader === 'function') {
      res.removeHeader('Access-Control-Allow-Origin');
    }
    return res.status(403).json({ ok: false, code: 'FORBIDDEN_ORIGIN', error: 'Origin tidak diizinkan.' });
  }

  if (hasHoneypotValue(rawBody)) {
    return res.status(200).json({
      ok: true,
      id: null,
      archived: false,
      message: 'Terima kasih atas masukanmu!',
    });
  }

  const clientIp = extractClientIp(req);
  const rateKey = `uninstall_survey:${clientIp}`;
  const preLimit = peekRateLimit(rateKey, UNINSTALL_RATE_MAX_PER_WINDOW);
  if (!preLimit.allowed) {
    res.setHeader('Retry-After', String(preLimit.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSec: preLimit.retryAfterSec,
      error: 'Terlalu banyak kiriman survei dari jaringan ini. Coba lagi nanti.',
    });
  }

  const validation = validateUninstallSurveyPayload(rawBody);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', error: validation.error });
  }

  const rl = checkRateLimit(rateKey, UNINSTALL_RATE_MAX_PER_WINDOW);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSec: rl.retryAfterSec,
      error: 'Terlalu banyak kiriman survei dari jaringan ini. Coba lagi nanti.',
    });
  }

  const resendApiKey = cleanEnv(process.env.RESEND_API_KEY);
  if (!resendApiKey) {
    console.error('[Uninstall Survey] RESEND_API_KEY belum dikonfigurasi di server.');
    return res.status(503).json({
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Layanan pengiriman survei sedang tidak tersedia. Coba lagi nanti.',
    });
  }

  const fromAddress = cleanEnv(process.env.RESEND_FROM_EMAIL) || DEFAULT_FEEDBACK_FROM;
  const toAddress = cleanEnv(process.env.FEEDBACK_TO_EMAIL) || DEFAULT_FEEDBACK_TO;
  const wibTime = formatWibTimestamp(new Date());
  const emailContent = buildUninstallSurveyEmail({
    payload: validation.data,
    wibTime,
  });

  const resendResult = await sendViaResend({
    apiKey: resendApiKey,
    from: fromAddress,
    to: toAddress,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
  });

  if (!resendResult.ok) {
    console.error(
      `[Uninstall Survey] resend_failed status=${resendResult.status} detail=${resendResult.error}`
    );
    return res.status(502).json({
      ok: false,
      code: 'EMAIL_DELIVERY_FAILED',
      error: 'Gagal mengirim masukan saat ini. Silakan coba lagi beberapa saat.',
    });
  }

  const archived = await archiveUninstallSurveyBestEffort({
    payload: validation.data,
    emailSent: true,
    resendId: resendResult.id,
  });

  return res.status(200).json({
    ok: true,
    id: resendResult.id,
    archived,
    message: 'Terima kasih! Masukan survei uninstall berhasil dikirim.',
  });
}

function validatePublicReportPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload laporan tidak valid.' };
  }
  const catKey = sanitizeSingleLine(raw.category || '', 32).toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_PUBLIC_REPORT_CATEGORIES, catKey)) {
    return { ok: false, error: 'Pilih kategori laporan yang valid.' };
  }
  const name = sanitizeSingleLine(raw.name || '', 80) || 'Pengunjung Web (Anonim)';
  const message = String(raw.message || '')
    .replace(/\r\n/g, '\n')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
  if (message.length < 10) {
    return { ok: false, error: 'Tuliskan detail laporan minimal 10 karakter agar mudah kami tindak lanjuti.' };
  }
  if (message.length > 1500) {
    return { ok: false, error: 'Pesan laporan maksimal 1.500 karakter.' };
  }
  const pageUrl = sanitizeSingleLine(raw.pageUrl || 'https://www.ekopuncak.my.id/', 160);
  return {
    ok: true,
    data: {
      name,
      category: catKey,
      categoryLabel: ALLOWED_PUBLIC_REPORT_CATEGORIES[catKey],
      message,
      pageUrl,
    },
  };
}

function buildPublicReportEmail({ payload, wibTime }) {
  const subject = sanitizeSingleLine(
    `[EkoPuncak Lapor Soal/Bug - ${payload.categoryLabel}] dari ${payload.name}`,
    180
  );
  const safeCat = escapeHtml(payload.categoryLabel);
  const safeName = escapeHtml(payload.name);
  const safeMsgHtml = escapeHtml(payload.message).replace(/\n/g, '<br />');
  const safePage = escapeHtml(payload.pageUrl);
  const safeTime = escapeHtml(wibTime);

  const html = [
    '<!DOCTYPE html>',
    '<html lang="id">',
    '<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>',
    '<body style="margin:0;padding:24px;background:#F1F5F9;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">',
    '<tr><td style="background:#059669;padding:20px 24px;color:#FFFFFF;">',
    '<div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;opacity:0.9;">EkoPuncak · Laporan Publik Web</div>',
    `<h1 style="margin:6px 0 0;font-size:19px;line-height:1.35;color:#FFFFFF;">${safeCat}</h1>`,
    '</td></tr>',
    '<tr><td style="padding:24px;">',
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Isi Laporan</div>',
    `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;font-size:14px;line-height:1.65;color:#0F172A;word-break:break-word;">${safeMsgHtml}</div>`,
    '<div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:0.05em;margin:20px 0 8px;">Detail Laporan</div>',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:13px;border:1px solid #E2E8F0;">',
    `<tr><td style="width:140px;color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Pelapor</td><td style="color:#0F172A;font-weight:700;border-bottom:1px solid #E2E8F0;">${safeName}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Kategori</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safeCat}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;border-bottom:1px solid #E2E8F0;">Halaman</td><td style="color:#0F172A;border-bottom:1px solid #E2E8F0;">${safePage}</td></tr>`,
    `<tr><td style="color:#64748B;font-weight:600;">Waktu (WIB)</td><td style="color:#0F172A;">${safeTime}</td></tr>`,
    '</table>',
    '</td></tr>',
    '<tr><td style="background:#F8FAFC;padding:14px 24px;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;">',
    'Dikirim dari formulir Lapor Soal / Bug pada halaman utama EkoPuncak.',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('');

  const text = [
    `EkoPuncak Lapor Soal/Bug - ${payload.categoryLabel}`,
    '',
    'Isi Laporan:',
    payload.message,
    '',
    `Pelapor: ${payload.name}`,
    `Kategori: ${payload.categoryLabel}`,
    `Halaman: ${payload.pageUrl}`,
    `Waktu: ${wibTime}`,
  ].join('\n');

  return { subject, html, text };
}

async function handlePublicReport(req, res, rawBody) {
  const webOrigin = resolveRequestWebOrigin(req);
  if (!isAllowedUninstallOrigin(webOrigin)) {
    if (typeof res.removeHeader === 'function') {
      res.removeHeader('Access-Control-Allow-Origin');
    }
    return res.status(403).json({ ok: false, code: 'FORBIDDEN_ORIGIN', error: 'Origin tidak diizinkan.' });
  }

  if (hasHoneypotValue(rawBody)) {
    return res.status(200).json({
      ok: true,
      id: null,
      message: 'Terima kasih! Laporanmu telah kami terima.',
    });
  }

  const clientIp = extractClientIp(req);
  const rateKey = `public_report:${clientIp}`;
  const preLimit = peekRateLimit(rateKey, RATE_MAX_PER_WINDOW);
  if (!preLimit.allowed) {
    res.setHeader('Retry-After', String(preLimit.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSec: preLimit.retryAfterSec,
      error: 'Terlalu banyak kiriman laporan dari jaringan ini. Silakan coba lagi nanti.',
    });
  }

  const validation = validatePublicReportPayload(rawBody);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', error: validation.error });
  }

  const rl = checkRateLimit(rateKey, RATE_MAX_PER_WINDOW);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSec: rl.retryAfterSec,
      error: 'Terlalu banyak kiriman laporan dari jaringan ini. Silakan coba lagi nanti.',
    });
  }

  const resendApiKey = cleanEnv(process.env.RESEND_API_KEY);
  if (!resendApiKey) {
    return res.status(503).json({
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Layanan pelaporan sedang tidak tersedia. Silakan kirim ke papertusin56@gmail.com.',
    });
  }

  const fromAddress = cleanEnv(process.env.RESEND_FROM_EMAIL) || DEFAULT_FEEDBACK_FROM;
  const toAddress = cleanEnv(process.env.FEEDBACK_TO_EMAIL) || DEFAULT_FEEDBACK_TO;
  const wibTime = formatWibTimestamp(new Date());
  const emailContent = buildPublicReportEmail({ payload: validation.data, wibTime });

  const resendResult = await sendViaResend({
    apiKey: resendApiKey,
    from: fromAddress,
    to: toAddress,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
  });

  if (!resendResult.ok) {
    console.error(`[Public Report] resend_failed status=${resendResult.status} detail=${resendResult.error}`);
    return res.status(502).json({
      ok: false,
      code: 'EMAIL_DELIVERY_FAILED',
      error: 'Gagal mengirim laporan saat ini. Kamu juga bisa mengirim langsung ke papertusin56@gmail.com.',
    });
  }

  return res.status(200).json({
    ok: true,
    id: resendResult.id,
    message: 'Terima kasih! Laporanmu berhasil dikirim ke tim EkoPuncak.',
  });
}

async function handler(req, res) {
  const cors = applySecurityAndCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    if (!cors.originAllowed) {
      return res.status(403).json({ ok: false, error: 'Origin tidak diizinkan.' });
    }
    return res.status(204).end();
  }

  if (!cors.originAllowed) {
    return res.status(403).json({ ok: false, error: 'Origin tidak diizinkan.' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Metode tidak diizinkan. Gunakan POST.' });
  }

  const parsed = await parseJsonBody(req);
  if (parsed.ok && parsed.body && parsed.body.type === 'uninstall_survey') {
    return handleUninstallSurvey(req, res, parsed.body);
  }
  if (parsed.ok && parsed.body && parsed.body.type === 'public_report') {
    return handlePublicReport(req, res, parsed.body);
  }

  const authUser = await verifySupabaseJwt(req.headers || {});
  if (!authUser || !authUser.id) {
    return res.status(401).json({
      ok: false,
      code: 'UNAUTHORIZED',
      error: 'Sesi masuk tidak valid atau telah berakhir. Silakan masuk ulang.',
    });
  }

  if (!parsed.ok) {
    return res.status(parsed.status || 400).json({ ok: false, error: parsed.error });
  }

  const validation = validateFeedbackPayload(parsed.body);
  if (!validation.ok) {
    return res.status(400).json({ ok: false, code: 'INVALID_PAYLOAD', error: validation.error });
  }

  const rl = checkRateLimit(`feedback:${authUser.id}`);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      code: 'RATE_LIMITED',
      retryAfterSec: rl.retryAfterSec,
      error: 'Kamu telah mencapai batas 5 kiriman masukan per jam. Coba lagi nanti.',
    });
  }

  const resendApiKey = cleanEnv(process.env.RESEND_API_KEY);
  if (!resendApiKey) {
    console.error('[Feedback Email] RESEND_API_KEY belum dikonfigurasi di server.');
    return res.status(503).json({
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Layanan pengiriman masukan sedang tidak tersedia. Coba lagi nanti.',
    });
  }

  const fromAddress = cleanEnv(process.env.RESEND_FROM_EMAIL) || DEFAULT_FEEDBACK_FROM;
  const toAddress = cleanEnv(process.env.FEEDBACK_TO_EMAIL) || DEFAULT_FEEDBACK_TO;
  const wibTime = formatWibTimestamp(new Date());
  const emailContent = buildFeedbackEmail({
    payload: validation.data,
    user: authUser,
    wibTime,
  });

  const resendResult = await sendViaResend({
    apiKey: resendApiKey,
    from: fromAddress,
    to: toAddress,
    replyTo: authUser.email,
    subject: emailContent.subject,
    html: emailContent.html,
    text: emailContent.text,
  });

  if (!resendResult.ok) {
    console.error(`[Feedback Email] resend_failed status=${resendResult.status} detail=${resendResult.error}`);
    return res.status(502).json({
      ok: false,
      code: 'EMAIL_DELIVERY_FAILED',
      error: 'Gagal mengirim masukan ke tim EkoPuncak. Silakan coba lagi beberapa saat.',
    });
  }

  const archived = await archiveFeedbackBestEffort({
    user: authUser,
    payload: validation.data,
    emailSent: true,
    resendId: resendResult.id,
  });

  return res.status(200).json({
    ok: true,
    id: resendResult.id,
    archived,
    message: 'Terima kasih! Saran dan masukanmu berhasil dikirim.',
  });
}

handler._internals = {
  escapeHtml,
  validateFeedbackPayload,
  validateUninstallSurveyPayload,
  buildFeedbackEmail,
  buildUninstallSurveyEmail,
  isAllowedUninstallOrigin,
  extractClientIp,
  hasHoneypotValue,
  ALLOWED_UNINSTALL_REASONS,
  formatWibTimestamp,
  checkRateLimit,
  peekRateLimit,
  rateBuckets,
  tokenUserCache,
};

module.exports = handler;
