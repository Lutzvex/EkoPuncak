// Server-side Gemini Live Ephemeral Token endpoint for Soluna (`/api/soluna/token`).
// Generates single-use ephemeral tokens via @google/genai without exposing GEMINI_API_KEY to the client.

const TOKEN_TTL_MS = 30 * 60 * 1000; // 30 menit
const NEW_SESSION_TTL_MS = 2 * 60 * 1000; // 2 menit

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

module.exports = async function handler(req, res) {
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

  const rl = checkRateLimit(`ip:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      error: `Terlalu banyak permintaan token. Coba lagi dalam ${rl.retryAfterSec} detik.`,
    });
  }

  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY belum dikonfigurasi di server (.env.local).',
    });
  }

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { apiVersion: 'v1alpha' },
    });

    const now = Date.now();
    const expireTime = new Date(now + TOKEN_TTL_MS).toISOString();
    const newSessionExpireTime = new Date(now + NEW_SESSION_TTL_MS).toISOString();

    const authToken = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime,
        newSessionExpireTime,
      },
    });

    if (!authToken || !authToken.name) {
      return res.status(502).json({
        error: 'Gemini API tidak mengembalikan token ephemeral yang valid.',
      });
    }

    return res.status(200).json({ token: authToken.name });
  } catch (err) {
    const message =
      err instanceof Error
        ? redactSecrets(err.message)
        : 'Gagal membuat ephemeral token Gemini Live.';

    return res.status(500).json({ error: message });
  }
};
