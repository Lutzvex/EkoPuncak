// Ephemeral token endpoint untuk Soluna Live Voice agar GEMINI_API_KEY tetap di server.

const {
  consumeAiQuotaForUser,
  refundAiQuotaForUser,
} = require('../_lib/monetization');

const TOKEN_TTL_MS = 30 * 60 * 1000;
const NEW_SESSION_TTL_MS = 2 * 60 * 1000;
const DEFAULT_SUPABASE_ORIGIN = 'https://tpmlnvzildurclxxdqkj.supabase.co';
const AUTH_VERIFY_TIMEOUT_MS = 2500;
const MAX_BODY_BYTES = 16 * 1024;

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
];

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = Math.max(5, Number(process.env.SOLUNA_TOKEN_RATE_LIMIT_PER_MIN) || 20);
const RATE_MIN_GAP_MS = Math.max(500, Number(process.env.SOLUNA_TOKEN_COOLDOWN_MS) || 1200);
const rateBuckets = new Map();
const tokenUserCache = new Map();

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

async function verifyOptionalSupabaseJwt(headers) {
  const rawAuth = getHeaderCaseInsensitive(headers, 'authorization').trim();
  const m = rawAuth.match(/^Bearer\s+([A-Za-z0-9._-]+)$/i);
  if (!m) return null;
  const token = m[1];
  const url = normalizeSupabaseOrigin(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_ORIGIN
  );
  const anonKey =
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!url || !anonKey) return null;

  const cacheKey = `${url}|${token.slice(-32)}`;
  const cached = tokenUserCache.get(cacheKey);
  if (cached && cached.exp > Date.now()) return cached.uid;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_VERIFY_TIMEOUT_MS);
  try {
    const res = await fetch(`${url}/auth/v1/user`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, apikey: anonKey, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res || !res.ok) return null;
    const data = await res.json().catch(() => null);
    const uid = data && data.id ? String(data.id) : null;
    if (!uid) return null;
    if (tokenUserCache.size > 1000) tokenUserCache.clear();
    tokenUserCache.set(cacheKey, { uid, exp: Date.now() + 120_000 });
    return uid;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function cleanEnv(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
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

function normalizeOriginValue(rawOrigin) {
  return cleanEnv(rawOrigin).replace(/\/+$/, '').toLowerCase();
}

function getExtraAllowedOrigins() {
  return String(process.env.ALLOWED_ORIGINS || '')
    .split(/[\r\n,;]+/)
    .map((s) => normalizeOriginValue(s))
    .filter(Boolean);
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
  if (
    process.env.VERCEL_ENV !== 'production' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)
  ) {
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

function getClientIp(req) {
  const fwd = getHeaderCaseInsensitive(req && req.headers, 'x-forwarded-for');
  if (fwd) {
    return fwd.split(',')[0].trim();
  }
  return (req && req.socket && req.socket.remoteAddress) || 'unknown';
}

function checkRateLimit(identityKey) {
  const now = Date.now();
  // Pangkas bucket lama agar map in-memory tetap terbatas pada instance hangat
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

  if (bucket.lastAt && now - bucket.lastAt < RATE_MIN_GAP_MS) {
    const retryAfterSec = Math.max(1, Math.ceil((RATE_MIN_GAP_MS - (now - bucket.lastAt)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (bucket.timestamps.length >= RATE_MAX_REQUESTS) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  bucket.lastAt = now;
  return { allowed: true, retryAfterSec: 0 };
}

function resolveGeminiApiKey() {
  const direct = cleanEnv(process.env.GEMINI_API_KEY);
  if (direct) return direct;
  const fallbackPool = String(process.env.GEMINI_API_KEYS || process.env.GOOGLE_API_KEY || '')
    .split(/[\r\n,;]+/)
    .map((k) => cleanEnv(k))
    .filter(Boolean);
  return fallbackPool[0] || '';
}

function redactSecrets(message) {
  return String(message || 'Gagal membuat ephemeral token Gemini Live.')
    .replace(/\b(?:eyJ[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|AQ\.[0-9A-Za-z._-]{10,}|gsk_[0-9A-Za-z_-]{10,})\b/g, '[REDACTED]')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 220);
}

async function createGeminiLiveEphemeralToken(apiKey) {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1alpha' },
  });

  const now = Date.now();
  const expireTime = new Date(now + TOKEN_TTL_MS).toISOString();
  const newSessionExpireTime = new Date(now + NEW_SESSION_TTL_MS).toISOString();

  return ai.authTokens.create({
    config: {
      uses: 1,
      expireTime,
      newSessionExpireTime,
    },
  });
}

async function handler(req, res) {
  const cors = applySecurityAndCorsHeaders(req, res);

  if (cors.hasOrigin && !cors.originAllowed) {
    return res.status(403).json({
      error: 'Origin tidak diizinkan untuk mengakses endpoint Soluna.',
    });
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({
      error: 'Metode tidak diizinkan. Gunakan POST.',
    });
  }

  const contentLength = Number(getHeaderCaseInsensitive(req && req.headers, 'content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({
      error: 'Ukuran permintaan melebihi batas maksimal.',
    });
  }

  // Validasi body opsional bila dikirim: tolak JSON rusak atau non-objek dengan 400
  if (req.body !== undefined && req.body !== null && req.body !== '') {
    if (typeof req.body === 'string') {
      const trimmedBody = req.body.trim();
      if (trimmedBody) {
        if (Buffer.byteLength(trimmedBody, 'utf8') > MAX_BODY_BYTES) {
          return res.status(413).json({ error: 'Ukuran permintaan melebihi batas maksimal.' });
        }
        try {
          const parsedBody = JSON.parse(trimmedBody);
          if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
            return res.status(400).json({ error: 'Payload JSON tidak valid.' });
          }
        } catch (e) {
          return res.status(400).json({ error: 'Payload JSON tidak valid.' });
        }
      }
    } else if (typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Payload JSON tidak valid.' });
    }
  }

  const rawAuthHeader = getHeaderCaseInsensitive(req && req.headers, 'authorization').trim();
  const authUserId = rawAuthHeader ? await verifyOptionalSupabaseJwt(req && req.headers) : null;
  const requireAuth = cleanEnv(process.env.SOLUNA_REQUIRE_AUTH).toLowerCase() === 'true';
  if ((requireAuth && !authUserId) || (rawAuthHeader && !authUserId)) {
    return res.status(401).json({
      error: 'Sesi login tidak valid atau kedaluwarsa. Silakan masuk ulang untuk menggunakan Soluna Live Voice.',
    });
  }

  const rateKey = authUserId ? `u:${authUserId}` : `ip:${getClientIp(req)}`;
  const rl = checkRateLimit(rateKey);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `Terlalu banyak permintaan token. Coba lagi dalam ${rl.retryAfterSec} detik.`,
    });
  }

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return res.status(503).json({
      error: 'Layanan Soluna Live Voice belum tersedia di server saat ini.',
    });
  }

  let quotaCheck = null;
  if (authUserId) {
    quotaCheck = await consumeAiQuotaForUser(authUserId, 'soluna');
    if (!quotaCheck.allowed) {
      return res.status(429).json(quotaCheck.payload);
    }
  } else {
    console.warn('[Soluna Quota] skipped reason=anonymous_legacy_request');
  }

  try {
    const createTokenFn =
      typeof handler._createTokenImpl === 'function'
        ? handler._createTokenImpl
        : createGeminiLiveEphemeralToken;
    const authToken = await createTokenFn(apiKey);

    if (!authToken || !authToken.name) {
      if (quotaCheck && quotaCheck.consumed && authUserId) {
        await refundAiQuotaForUser(authUserId, 'soluna', quotaCheck.usageDate);
      }
      return res.status(502).json({
        error: 'Gemini API tidak mengembalikan token ephemeral yang valid.',
      });
    }

    return res.status(200).json({ token: authToken.name });
  } catch (err) {
    if (quotaCheck && quotaCheck.consumed && authUserId) {
      await refundAiQuotaForUser(authUserId, 'soluna', quotaCheck.usageDate);
    }
    const message =
      err instanceof Error
        ? redactSecrets(err.message)
        : 'Gagal membuat ephemeral token Gemini Live.';

    return res.status(500).json({ error: message });
  }
}

handler._createTokenImpl = null;
handler._resetRateLimitsForTest = () => rateBuckets.clear();

module.exports = handler;
