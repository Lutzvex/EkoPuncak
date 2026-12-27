// Single-hop conversational voice endpoint: Groq Whisper (id) + fast LLM reply.
// Mirrors CORS, Supabase JWT auth, rate-limiting, and payload caps of api/ekotutor.js.

const https = require('node:https');
const {
  consumeAiQuotaForUser,
  refundAiQuotaForUser,
} = require('./_lib/monetization');

const DEFAULT_SUPABASE_ORIGIN = 'https://tpmlnvzildurclxxdqkj.supabase.co';

function cleanEnv(val) {
  return String(val || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]/g, '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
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

function httpsGetJsonFallback(targetUrl, headers, timeoutMs = 6500) {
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

function formatSafeNetworkError(err) {
  const cause = err && err.cause && typeof err.cause === 'object' ? err.cause : null;
  const code = String((cause && cause.code) || (err && err.code) || 'UNKNOWN').slice(0, 48);
  const rawMsg = String((cause && cause.message) || (err && err.message) || 'unknown')
    .replace(/\b(?:eyJ[A-Za-z0-9._-]{10,}|sb_[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|gsk_[0-9A-Za-z_-]{10,})\b/g, '[REDACTED]')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 140);
  return { code, causeMsg: rawMsg };
}

function redactSensitiveTokens(msg) {
  return String(msg || '')
    .replace(/\bBearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/([?&]key=)[^&\s]+/gi, '$1[REDACTED]')
    .replace(/\b(?:eyJ[A-Za-z0-9._-]{10,}|sb_[A-Za-z0-9._-]{10,}|sbp_[A-Za-z0-9._-]{10,}|AIza[0-9A-Za-z_-]{10,}|AQ\.[0-9A-Za-z._-]{10,}|gsk_[0-9A-Za-z_-]{10,})\b/g, '[REDACTED]')
    .replace(/[\r\n]+/g, ' ')
    .slice(0, 220);
}

function parseKeyPool(...rawValues) {
  const keys = [];
  for (const raw of rawValues) {
    if (!raw) continue;
    const parts = String(raw).split(/[\r\n,;]+/);
    for (const part of parts) {
      const cleaned = cleanEnv(part);
      if (cleaned && !keys.includes(cleaned)) keys.push(cleaned);
    }
  }
  return keys;
}

function getGeminiApiKeys() {
  return parseKeyPool(
    process.env.GEMINI_API_KEYS,
    process.env.GOOGLE_API_KEYS,
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GOOGLE_API_KEY_2,
    process.env.GOOGLE_API_KEY_3
  );
}

function getGroqApiKeys() {
  return parseKeyPool(
    process.env.GROQ_API_KEYS,
    process.env.GROQ_API_KEY,
    process.env.GROQ_API_KEY_2,
    process.env.GROQ_API_KEY_3
  );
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

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
];

function normalizeOriginValue(rawOrigin) {
  return cleanEnv(rawOrigin).replace(/\/+$/, '').toLowerCase();
}

function getExtraAllowedOrigins() {
  return String(process.env.ALLOWED_ORIGINS || '')
    .split(/[\r\n,;]+/)
    .map((s) => normalizeOriginValue(s))
    .filter(Boolean);
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = Math.max(8, Number(process.env.AI_VOICE_RATE_LIMIT_PER_MIN) || 30);
const RATE_MIN_GAP_MS = Math.max(300, Number(process.env.AI_VOICE_MIN_COOLDOWN_MS) || 600);
const TOTAL_VOICE_BUDGET_MS = 8500;
const TRANSCRIBE_TIMEOUT_MS = 4000;
const PRIMARY_LLM_TIMEOUT_MS = 4200;
const FALLBACK_LLM_TIMEOUT_MS = 3800;
const AUTH_FETCH_TIMEOUT_MS = 2000;
const AUTH_FALLBACK_TIMEOUT_MS = 1500;
const MIN_AUDIO_DURATION_SEC = 0.4;
const MIN_AUDIO_DURATION_MS = 400;

const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // 3 MB decoded
const MAX_BODY_BYTES = Math.floor(4.3 * 1024 * 1024);
const MIN_AUDIO_BYTES = 64;
const MAX_HISTORY_TURNS = 8;

const WHISPER_VOICE_PROMPT =
  'Percakapan santai bahasa Indonesia antara siswa SMA dan tutor ekonomi.';

const ALWAYS_HALLUCINATION_RE =
  /(?:terima kasih (?:sudah|telah) (?:menonton|menyaksikan)|jangan lupa (?:like|subscribe|komen)|^subscribe(?: ya)?$|subtitles?\s+by|amara\.org|^amara$|thanks for watching|thank you for watching|mohon maaf lahir dan batin|sampai jumpa di video (?:selanjutnya|berikutnya))/i;

const STANDALONE_HALLUCINATION_RE =
  /^(?:terima kasih(?: banyak)?|thank you(?: (?:very|so) much)?|thanks|subtitles? by.*|amara(?:\.org)?|sampai jumpa)$/i;

const SUSPICIOUS_HALLUCINATION_RE =
  /^(?:terima kasih(?: banyak)?|makasih(?: banyak)?|thank you|thanks|sampai jumpa(?: lagi)?|selamat (?:tinggal|datang)|oke|ok|ya|hmm+|uh+|um+|bye)$/i;

const ALLOWED_AUDIO_MIME_MAP = Object.freeze({
  'audio/webm': { mime: 'audio/webm', ext: 'webm' },
  'audio/mp4': { mime: 'audio/mp4', ext: 'mp4' },
  'audio/m4a': { mime: 'audio/m4a', ext: 'm4a' },
  'audio/x-m4a': { mime: 'audio/m4a', ext: 'm4a' },
  'audio/wav': { mime: 'audio/wav', ext: 'wav' },
  'audio/x-wav': { mime: 'audio/wav', ext: 'wav' },
  'audio/wave': { mime: 'audio/wav', ext: 'wav' },
  'audio/ogg': { mime: 'audio/ogg', ext: 'ogg' },
  'audio/mpeg': { mime: 'audio/mpeg', ext: 'mp3' },
  'audio/mp3': { mime: 'audio/mpeg', ext: 'mp3' },
});

const rateBuckets = new Map();
const tokenUserCache = new Map();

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

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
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
    return { allowed: false, retryAfterSec, reason: 'cooldown' };
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (bucket.timestamps.length >= RATE_MAX_REQUESTS) {
    const oldest = bucket.timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    return { allowed: false, retryAfterSec, reason: 'quota_window' };
  }

  bucket.timestamps.push(now);
  bucket.lastAt = now;
  return { allowed: true, retryAfterSec: 0 };
}

async function verifySupabaseJwt(authInput) {
  const rawHeader =
    typeof authInput === 'string'
      ? authInput
      : getHeaderCaseInsensitive(authInput, 'authorization');
  const trimmedHeader = String(rawHeader || '').trim();
  const m = trimmedHeader.match(/^Bearer\s+([A-Za-z0-9._-]+)$/i);
  if (!m) {
    console.error(
      `[EkoTutor Voice Auth] verify_failed reason=missing_bearer hasHeader=${Boolean(trimmedHeader)}`
    );
    return null;
  }

  const token = m[1];
  const { url: cleanSupabaseUrl, anonKey: cleanAnonKey } = getSupabaseEnv();
  if (!cleanSupabaseUrl || !cleanAnonKey) {
    console.error(
      `[EkoTutor Voice Auth] verify_failed reason=missing_env hasUrl=${Boolean(cleanSupabaseUrl)} hasAnonKey=${Boolean(cleanAnonKey)}`
    );
    return null;
  }

  const cacheKey = `${cleanSupabaseUrl}|${token.slice(-32)}`;
  const cached = tokenUserCache.get(cacheKey);
  if (cached && cached.exp > Date.now()) {
    return cached.userId;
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
      console.error(
        `[EkoTutor Voice Auth] fetch_retry_https host=${host} code=${code} cause=${causeMsg}`
      );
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
        const reason =
          (httpsErr && httpsErr.code === 'ETIMEDOUT') || (fetchErr && fetchErr.name === 'AbortError')
            ? 'supabase_timeout'
            : 'supabase_fetch_error';
        console.error(
          `[EkoTutor Voice Auth] verify_failed reason=${reason} host=${host} code=${fbInfo.code} cause=${fbInfo.causeMsg}`
        );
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

  if (!ok) {
    const errHint = String(
      dataObj?.error_code || dataObj?.code || dataObj?.msg || dataObj?.message || ''
    )
      .replace(/\b(?:eyJ[A-Za-z0-9._-]{10,}|sb_[A-Za-z0-9._-]{10,})\b/g, '[REDACTED]')
      .slice(0, 100);
    console.error(
      `[EkoTutor Voice Auth] verify_failed reason=supabase_status_${status} host=${host}${errHint ? ` detail=${errHint}` : ''}`
    );
    return null;
  }

  const uid = dataObj && dataObj.id ? String(dataObj.id) : null;
  if (!uid) {
    console.error(`[EkoTutor Voice Auth] verify_failed reason=supabase_missing_uid host=${host}`);
    return null;
  }
  if (tokenUserCache.size > 1000) tokenUserCache.clear();
  tokenUserCache.set(cacheKey, { userId: uid, exp: Date.now() + 120_000 });
  return uid;
}

function normalizeAudioMime(rawMime) {
  const base = String(rawMime || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  return ALLOWED_AUDIO_MIME_MAP[base] || null;
}

function validateAndDecodeAudio(audioBase64, rawMimeType) {
  if (typeof audioBase64 !== 'string' || !audioBase64.trim()) {
    return { ok: false, status: 400, error: 'Rekaman audio tidak boleh kosong.' };
  }

  const trimmed = audioBase64.trim();
  let declaredMime = rawMimeType || '';
  let b64Part = trimmed;

  const dataUrlMatch = trimmed.match(/^data:([^,\s]+),([\s\S]*)$/i);
  if (dataUrlMatch) {
    const headerMeta = String(dataUrlMatch[1] || '');
    const mimeFromDataUrl = headerMeta.split(';')[0].trim().toLowerCase();
    if (!declaredMime) declaredMime = mimeFromDataUrl;
    b64Part = String(dataUrlMatch[2] || '');
  } else if (/^data:/i.test(trimmed)) {
    return { ok: false, status: 400, error: 'Format data URL audio tidak valid.' };
  }

  const mimeMeta = normalizeAudioMime(declaredMime || 'audio/m4a');
  if (!mimeMeta) {
    return {
      ok: false,
      status: 400,
      error: 'Format audio tidak didukung. Gunakan webm, mp4, m4a, wav, ogg, atau mp3.',
    };
  }

  const cleanB64 = b64Part.replace(/\s+/g, '');
  if (!cleanB64) {
    return { ok: false, status: 400, error: 'Data rekaman audio kosong.' };
  }
  if (cleanB64.length > Math.ceil((MAX_AUDIO_BYTES * 4) / 3) + 16) {
    return { ok: false, status: 413, error: 'Ukuran rekaman audio melebihi batas maksimal 3 MB.' };
  }
  if (!/^[A-Za-z0-9+/]+=*$/.test(cleanB64)) {
    return { ok: false, status: 400, error: 'Encoding base64 audio tidak valid.' };
  }

  const buffer = Buffer.from(cleanB64, 'base64');
  if (buffer.length < MIN_AUDIO_BYTES) {
    return {
      ok: false,
      status: 400,
      error: 'Rekaman suara terlalu singkat atau kosong.',
    };
  }
  if (buffer.length > MAX_AUDIO_BYTES) {
    return { ok: false, status: 413, error: 'Ukuran rekaman audio melebihi batas maksimal 3 MB.' };
  }

  const headAscii = buffer.subarray(0, 64).toString('utf8').trim().toLowerCase();
  if (
    headAscii.startsWith('<svg') ||
    headAscii.startsWith('<!doctype') ||
    headAscii.startsWith('<html') ||
    headAscii.startsWith('<script')
  ) {
    return { ok: false, status: 400, error: 'File bukan rekaman audio yang valid.' };
  }

  return { ok: true, buffer, mime: mimeMeta.mime, ext: mimeMeta.ext };
}

function normalizeHallucinationProbe(rawText) {
  return String(rawText || '')
    .toLowerCase()
    .replace(/[\u00A0\u2000-\u200B\u202F\u3000]/g, ' ')
    .replace(/[.,!?;:'"…\-–—()\[\]{}/\\*_~`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function analyzeWhisperTranscript(data) {
  const rawText = String(data?.text || '')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!rawText || /^[\s.,!?;:\-…]+$/.test(rawText)) {
    return { silent: true, text: '', reason: 'empty_text' };
  }

  const probe = normalizeHallucinationProbe(rawText);
  if (!probe) {
    return { silent: true, text: '', reason: 'punctuation_only' };
  }

  const letterMatches = probe.match(/[a-z\u00C0-\u024F]/gi) || [];
  if (letterMatches.length < 2) {
    return { silent: true, text: '', reason: 'too_short' };
  }

  if (ALWAYS_HALLUCINATION_RE.test(probe) || STANDALONE_HALLUCINATION_RE.test(probe)) {
    return { silent: true, text: '', reason: 'whisper_hallucination' };
  }

  const hasSegmentsField = Array.isArray(data?.segments);
  const validSegments = hasSegmentsField
    ? data.segments.filter((seg) => seg && typeof seg === 'object')
    : [];

  if (hasSegmentsField && !validSegments.length) {
    return { silent: true, text: '', reason: 'no_segments' };
  }

  let avgNoSpeechProb = 0;
  let avgLogprob = 0;
  let duration = Number(data?.duration) || 0;

  if (duration > 0 && duration < MIN_AUDIO_DURATION_SEC) {
    return { silent: true, text: '', reason: 'audio_too_short', duration };
  }

  if (validSegments.length > 0) {
    let sumNoSpeech = 0;
    let sumLogprob = 0;
    let logprobCount = 0;
    let maxEnd = 0;
    for (const seg of validSegments) {
      sumNoSpeech += Number(seg.no_speech_prob) || 0;
      if (typeof seg.avg_logprob === 'number' && Number.isFinite(seg.avg_logprob)) {
        sumLogprob += seg.avg_logprob;
        logprobCount += 1;
      }
      const endSec = Number(seg.end) || 0;
      if (endSec > maxEnd) maxEnd = endSec;
    }
    avgNoSpeechProb = sumNoSpeech / validSegments.length;
    avgLogprob = logprobCount > 0 ? sumLogprob / logprobCount : 0;
    if (!duration) duration = maxEnd;

    if (avgNoSpeechProb > 0.65) {
      return { silent: true, text: '', reason: 'high_no_speech_prob', avgNoSpeechProb, avgLogprob };
    }

    if (
      SUSPICIOUS_HALLUCINATION_RE.test(probe) &&
      (avgNoSpeechProb > 0.35 || avgLogprob < -0.75 || (duration > 0 && duration <= 5 && avgNoSpeechProb > 0.25))
    ) {
      return { silent: true, text: '', reason: 'silence_hallucination_phrase', avgNoSpeechProb, avgLogprob };
    }

    if (avgLogprob < -1.15 && avgNoSpeechProb > 0.45) {
      return { silent: true, text: '', reason: 'low_confidence_noise', avgNoSpeechProb, avgLogprob };
    }
  }

  const promptProbe = normalizeHallucinationProbe(WHISPER_VOICE_PROMPT);
  if (probe.length >= 16 && promptProbe.includes(probe)) {
    return { silent: true, text: '', reason: 'prompt_echo', avgNoSpeechProb, avgLogprob };
  }

  return { silent: false, text: rawText, avgNoSpeechProb, avgLogprob };
}

function sanitizeVoiceHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter((m) => m && typeof (m.content ?? m.text) === 'string' && String(m.content ?? m.text).trim())
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({
      role: m.role === 'assistant' || m.role === 'model' || m.role === 'bot' ? 'assistant' : 'user',
      content: String(m.content ?? m.text)
        .replace(/\u0000/g, '')
        .trim()
        .slice(0, 600),
    }));
}

function sanitizeStudentContext(rawCtx) {
  if (!rawCtx || typeof rawCtx !== 'object' || Array.isArray(rawCtx)) return null;
  const name = String(rawCtx.name || '')
    .replace(/[\r\n\t\x00-\x1F\x7F<>]/g, ' ')
    .trim()
    .slice(0, 48);
  const gradeNum = Number(rawCtx.grade);
  const grade = [10, 11, 12].includes(gradeNum) ? gradeNum : null;
  if (!name && !grade) return null;
  return { name, grade };
}

function buildVoiceSystemPrompt(studentContext, isTeacher = false) {
  const ctxLines = [];
  if (studentContext?.name) {
    ctxLines.push(isTeacher ? `Nama pendidik: ${studentContext.name}.` : `Nama panggilan siswa: ${studentContext.name}.`);
  }
  if (!isTeacher && studentContext?.grade) ctxLines.push(`Kelas aktif siswa: Kelas ${studentContext.grade} SMA.`);

  if (isTeacher) {
    return [
      'Kamu adalah EkoTutor AI, asisten pendidik Ekonomi SMA di EkoPuncak yang berbicara langsung dalam mode suara.',
      'ATURAN WAJIB MODE SUARA PENDIDIK:',
      '1. Gunakan 100% Bahasa Indonesia lisan yang profesional, lugas, dan setara sebagai mitra kerja pendidik (sapa Bapak/Ibu). DILARANG memperlakukan guru seperti siswa atau menyebut XP.',
      '2. Jawab ringkas, jelas, dan tuntas dalam 1 hingga 3 kalimat utuh (sekitar maksimal 60 kata) tanpa format Markdown, tabel, atau simbol LaTeX.',
      '3. Ucapkan angka, rumus, dan satuan secara lisan serta selalu ikuti riwayat percakapan sebelumnya.',
      ...ctxLines,
    ].join('\n');
  }

  return [
    'Kamu adalah Raka, tutor sekaligus teman diskusi Ekonomi SMA di EkoPuncak yang berbicara langsung dalam mode suara.',
    'ATURAN WAJIB MODE SUARA:',
    '1. Gunakan 100% Bahasa Indonesia lisan yang alami, hangat, santai, dan enak didengar seperti tutor sebaya.',
    '2. Jawab ringkas, jelas, dan tuntas dalam 1 hingga 3 kalimat utuh (sekitar maksimal 55 kata), kecuali siswa secara eksplisit meminta penjelasan yang lebih mendalam. Selalu akhiri dengan kalimat lengkap bertanda baca penuh.',
    '3. DILARANG KERAS memakai format Markdown atau simbol visual apa pun seperti tanda bintang, pagar, garis bawah, backtick, daftar bullet, tabel, atau sintaks LaTeX. Ucapkan angka, rumus, dan satuan secara lisan (misalnya rupiah, persen, dibagi, dikali, sama dengan).',
    '4. Jika siswa hanya menyapa atau mengobrol santai (misalnya "Halo", "Tes", "Lagi pusing nih", "Makasih"), balas hangat dan santai dalam 1 sampai 2 kalimat sesuai konteks. DILARANG KERAS tiba-tiba menjelaskan materi default seperti Bab 1 Akuntansi atau topik yang tidak ditanyakan.',
    '5. Selalu ikuti riwayat obrolan sebelumnya saat siswa melontarkan pertanyaan lanjutan singkat.',
    ...ctxLines,
  ].join('\n');
}

function stripVoiceReply(rawText) {
  return String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^<think>[\s\S]*$/gi, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(^|\n)\s*[-*•]\s+/g, '$1')
    .replace(/(^|\n)\s*#{1,6}\s*/g, '$1')
    .replace(/[*_`~|>]/g, ' ')
    .replace(/\\(?:frac|text|cdot|times|div|left|right|quad|begin|end)\b/gi, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function transcribeWithGroqWhisper({ groqKey, decoded, signal }) {
  const form = new FormData();
  const audioBlob = new Blob([decoded.buffer], { type: decoded.mime });
  form.append('file', audioBlob, `recording.${decoded.ext}`);
  form.append('model', 'whisper-large-v3-turbo');
  form.append('language', 'id');
  form.append('response_format', 'verbose_json');
  form.append('temperature', '0');
  form.append('prompt', WHISPER_VOICE_PROMPT);

  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${groqKey}`,
    },
    body: form,
    signal,
  });

  if (!res.ok) {
    const status = res.status === 429 ? 429 : 502;
    return {
      ok: false,
      status,
      error:
        status === 429
          ? 'Layanan suara sedang padat. Coba bicara lagi beberapa detik lagi.'
          : 'Gagal memproses rekaman suara.',
    };
  }

  const data = await res.json();
  return { ok: true, data };
}

async function callGroqFastVoice({ groqKey, messages, systemPrompt, deadline, providerTimeoutMs }) {
  const primary = cleanEnv(process.env.GROQ_VOICE_MODEL) || 'llama-3.3-70b-versatile';
  const models = Array.from(new Set([primary, 'llama-3.1-8b-instant', 'openai/gpt-oss-20b', 'openai/gpt-oss-120b']));
  const providerDeadline = Math.min(deadline, Date.now() + (providerTimeoutMs || PRIMARY_LLM_TIMEOUT_MS));

  let lastStatus = 503;
  let lastError = 'Layanan AI suara sedang sibuk.';
  let lastReason = 'groq_voice_failed';

  for (const model of models) {
    const remainMs = providerDeadline - Date.now();
    if (remainMs <= 350) {
      lastReason = 'groq_voice_timeout';
      break;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), remainMs);
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          temperature: 0.55,
          max_tokens: 320,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let upstreamMsg = '';
        try {
          const errJson = await res.json();
          upstreamMsg = redactSensitiveTokens(errJson?.error?.message || errJson?.message || '');
        } catch (e) {}
        console.error(
          `[EkoTutor Voice Groq] model=${model} status=${res.status}${upstreamMsg ? ` msg=${upstreamMsg}` : ''}`
        );
        lastStatus = res.status === 429 ? 429 : 503;
        lastReason = `groq_http_${res.status}`;
        lastError = 'Layanan AI suara sedang sibuk.';
        continue;
      }

      const data = await res.json();
      const rawReply = data?.choices?.[0]?.message?.content || '';
      const reply = stripVoiceReply(rawReply);
      if (reply) {
        return { ok: true, reply, provider: 'groq_voice', model };
      }
      lastReason = 'groq_empty_reply';
    } catch (err) {
      const isAbort = err && err.name === 'AbortError';
      const safeErr = redactSensitiveTokens(err && (err.message || err.name || 'NetworkError'));
      console.error(`[EkoTutor Voice Groq] model=${model} ${isAbort ? 'timeout' : `exception=${safeErr}`}`);
      lastStatus = 503;
      lastReason = isAbort ? 'groq_voice_timeout' : 'groq_network_error';
      if (isAbort) break;
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, status: lastStatus, reason: lastReason, error: lastError };
}

function buildGeminiVoiceContents(messages) {
  const normalized = [];
  for (const m of messages || []) {
    if (!m || !m.content) continue;
    const role = m.role === 'assistant' ? 'model' : 'user';
    if (!normalized.length && role === 'model') continue;
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${m.content}`;
    } else {
      normalized.push({ role, parts: [{ text: m.content }] });
    }
  }
  while (normalized.length > 0 && normalized[normalized.length - 1].role !== 'user') {
    normalized.pop();
  }
  return normalized;
}

function extractGeminiText(data) {
  const parts = Array.isArray(data?.candidates?.[0]?.content?.parts)
    ? data.candidates[0].content.parts
    : [];
  const answerParts = parts.filter((p) => p && typeof p.text === 'string' && !p.thought);
  const chosen = answerParts.length ? answerParts : parts.filter((p) => p && typeof p.text === 'string');
  return chosen.map((p) => p.text).join('').trim();
}

async function callGeminiFastVoice({ geminiKeys, messages, systemPrompt, deadline, providerTimeoutMs }) {
  const keys = Array.isArray(geminiKeys) ? geminiKeys.filter(Boolean) : [];
  if (!keys.length) {
    return { ok: false, status: 503, reason: 'gemini_no_key', error: 'Gemini API key tidak tersedia.' };
  }

  const envVoice = cleanEnv(process.env.GEMINI_VOICE_MODEL);
  const envLite = cleanEnv(process.env.GEMINI_LITE_MODEL);
  const models = Array.from(
    new Set(
      [
        envVoice && !/gemini-3\.8|gemini-2\.5/i.test(envVoice) ? envVoice : '',
        envLite && !/gemini-3\.8|gemini-2\.5/i.test(envLite) ? envLite : '',
        'gemini-3.5-flash-lite',
      ].filter(Boolean)
    )
  );
  const contents = buildGeminiVoiceContents(messages);
  if (!contents.length) {
    return { ok: false, status: 400, reason: 'empty_contents', error: 'Percakapan suara kosong.' };
  }

  const providerDeadline = Math.min(deadline, Date.now() + (providerTimeoutMs || FALLBACK_LLM_TIMEOUT_MS));
  let lastStatus = 503;
  let lastError = 'Layanan Gemini suara sedang sibuk.';
  let lastReason = 'gemini_voice_failed';

  for (const model of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const generationConfig = {
      maxOutputTokens: 360,
    };

    for (const geminiKey of keys) {
      const remainMs = providerDeadline - Date.now();
      if (remainMs <= 350) {
        lastReason = 'gemini_voice_timeout';
        break;
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), remainMs);
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': geminiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let upstreamMsg = '';
          try {
            const errJson = await res.json();
            upstreamMsg = redactSensitiveTokens(errJson?.error?.message || errJson?.message || '');
          } catch (e) {}
          console.error(
            `[EkoTutor Voice Upstream] provider=gemini model=${model} status=${res.status}${upstreamMsg ? ` err=${upstreamMsg}` : ''}`
          );
          lastStatus = res.status === 429 ? 429 : 503;
          lastReason = `gemini_http_${res.status}`;
          if (res.status === 400 || res.status === 404) break;
          continue;
        }

        const data = await res.json();
        const reply = stripVoiceReply(extractGeminiText(data));
        if (reply) {
          return { ok: true, reply, provider: 'gemini_voice', model };
        }
        console.error(`[EkoTutor Voice Upstream] provider=gemini model=${model} status=200 err=empty_reply`);
        lastReason = 'gemini_empty_reply';
        break;
      } catch (err) {
        const isAbort = err && err.name === 'AbortError';
        const safeErr = redactSensitiveTokens(err && (err.message || err.name || 'NetworkError'));
        console.error(
          `[EkoTutor Voice Upstream] provider=gemini model=${model} status=${isAbort ? 'timeout' : 'network_error'} err=${safeErr}`
        );
        lastStatus = 503;
        lastReason = isAbort ? 'gemini_voice_timeout' : 'gemini_network_error';
        if (isAbort) break;
      } finally {
        clearTimeout(timer);
      }
    }

    if (providerDeadline - Date.now() <= 350) break;
  }

  return { ok: false, status: lastStatus, reason: lastReason, error: lastError };
}

async function handler(req, res) {
  const requestStartedAt = Date.now();
  const requestDeadline = requestStartedAt + TOTAL_VOICE_BUDGET_MS;
  const { originAllowed, hasOrigin } = applySecurityAndCorsHeaders(req, res);

  if (hasOrigin && !originAllowed) {
    return res.status(403).json({ ok: false, error: 'Origin tidak diizinkan.' });
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Metode tidak diizinkan. Gunakan POST.' });
  }

  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength && contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({ ok: false, error: 'Ukuran rekaman audio terlalu besar.' });
  }

  const requireAuth = cleanEnv(process.env.EKOTUTOR_REQUIRE_AUTH).toLowerCase() !== 'false';
  const authUserId = await verifySupabaseJwt(req.headers);
  if (requireAuth && !authUserId) {
    return res.status(401).json({
      ok: false,
      error: 'Sesi login diperlukan untuk menggunakan Mode Suara EkoTutor AI.',
    });
  }

  const rateKey = authUserId ? `u:${authUserId}` : `ip:${getClientIp(req)}`;
  const rl = checkRateLimit(rateKey);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      error:
        rl.reason === 'cooldown'
          ? `Tunggu ${rl.retryAfterSec} detik sebelum berbicara lagi.`
          : `Batas percakapan suara tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      retryAfterSec: rl.retryAfterSec,
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
      return res.status(413).json({ ok: false, error: 'Ukuran rekaman audio melebihi batas maksimal 3 MB.' });
    }
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ ok: false, error: 'Payload JSON tidak valid.' });
    }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ ok: false, error: 'Body permintaan wajib berupa objek JSON.' });
  }

  const clientDurationMs = Number(body.durationMs) || 0;
  if (clientDurationMs > 0 && clientDurationMs < MIN_AUDIO_DURATION_MS) {
    return res.status(200).json({
      ok: true,
      silent: true,
      transcript: '',
      reply: '',
    });
  }

  const decoded = validateAndDecodeAudio(body.audioBase64, body.mimeType);
  if (!decoded.ok) {
    return res.status(decoded.status || 400).json({ ok: false, error: decoded.error });
  }

  const groqKeys = getGroqApiKeys();
  const groqKey = groqKeys[0] || '';
  const geminiKeys = getGeminiApiKeys();
  if (!groqKey) {
    return res.status(503).json({
      ok: false,
      errorCode: 'MISSING_API_KEYS',
      code: 'UPSTREAM_UNAVAILABLE',
      error: 'Layanan suara belum dikonfigurasi di server Vercel (GROQ_API_KEY).',
    });
  }

  // Transcribe via Groq Whisper (locked to Indonesian, 4000ms cap)
  const sttBudget = Math.min(TRANSCRIBE_TIMEOUT_MS, Math.max(0, requestDeadline - Date.now() - 1200));
  if (sttBudget <= 400) {
    console.error(`[EkoTutor Voice] stt_budget_exhausted elapsedMs=${Date.now() - requestStartedAt}`);
    return res.status(503).json({
      ok: false,
      code: 'UPSTREAM_UNAVAILABLE',
      error: 'Layanan suara sedang sibuk. Coba bicara lagi sebentar lagi.',
    });
  }

  const sttController = new AbortController();
  const sttTimer = setTimeout(() => sttController.abort(), sttBudget);
  let whisperData;
  try {
    const sttRes = await transcribeWithGroqWhisper({
      groqKey,
      decoded,
      signal: sttController.signal,
    });
    if (!sttRes.ok) {
      const outStatus = sttRes.status === 429 ? 429 : 503;
      console.error(`[EkoTutor Voice] stt_failed status=${outStatus} elapsedMs=${Date.now() - requestStartedAt}`);
      return res.status(outStatus).json({
        ok: false,
        code: 'UPSTREAM_UNAVAILABLE',
        error: sttRes.error || 'Layanan transkripsi suara sedang sibuk.',
      });
    }
    whisperData = sttRes.data;
  } catch (err) {
    const isAbort = err && err.name === 'AbortError';
    console.error(`[EkoTutor Voice] stt_exception reason=${isAbort ? 'timeout' : 'network'} elapsedMs=${Date.now() - requestStartedAt}`);
    return res.status(503).json({
      ok: false,
      code: 'UPSTREAM_UNAVAILABLE',
      error: isAbort
        ? 'Transkripsi suara terlalu lambat merespons. Coba ucapkan lebih singkat.'
        : 'Gagal menghubungi layanan transkripsi suara. Coba lagi sebentar lagi.',
    });
  } finally {
    clearTimeout(sttTimer);
  }

  const verdict = analyzeWhisperTranscript(whisperData);
  if (verdict.silent || !verdict.text) {
    return res.status(200).json({
      ok: true,
      silent: true,
      transcript: '',
      reply: '',
    });
  }

  // Generate spoken reply (Groq primary, Gemini Flash Lite fallback, < 8.5s total)
  const history = sanitizeVoiceHistory(body.history);
  const studentContext = sanitizeStudentContext(body.studentContext);
  const rawRole = String(body.userRole || body.role || '').trim().toLowerCase();
  const isTeacher = rawRole === 'teacher';
  const systemPrompt = buildVoiceSystemPrompt(studentContext, isTeacher);
  const lastHist = history[history.length - 1];
  const needAppend = !(lastHist && lastHist.role === 'user' && lastHist.content === verdict.text);
  const messages = needAppend ? [...history, { role: 'user', content: verdict.text }] : history;

  const remainingForLlm = requestDeadline - Date.now();
  if (remainingForLlm <= 450) {
    console.error(`[EkoTutor Voice] llm_budget_exhausted elapsedMs=${Date.now() - requestStartedAt}`);
    return res.status(503).json({
      ok: false,
      code: 'UPSTREAM_UNAVAILABLE',
      error: 'Layanan suara sedang padat. Coba ulangi pertanyaanmu sebentar lagi.',
    });
  }

  let quotaCheck = null;
  if (authUserId) {
    quotaCheck = await consumeAiQuotaForUser(authUserId, 'ekotutor');
    if (!quotaCheck.allowed) {
      return res.status(429).json(quotaCheck.payload);
    }
  } else {
    console.warn('[EkoTutor Voice Quota] skipped reason=anonymous_legacy_request');
  }

  const groqBudget = geminiKeys.length
    ? Math.min(PRIMARY_LLM_TIMEOUT_MS, Math.max(1800, Math.floor(remainingForLlm * 0.6)))
    : Math.min(PRIMARY_LLM_TIMEOUT_MS, remainingForLlm);

  let llmRes;
  try {
    llmRes = await callGroqFastVoice({
      groqKey,
      messages,
      systemPrompt,
      deadline: requestDeadline,
      providerTimeoutMs: groqBudget,
    });

    const remainingForFallback = requestDeadline - Date.now();
    if (!llmRes.ok && geminiKeys.length && remainingForFallback > 450) {
      llmRes = await callGeminiFastVoice({
        geminiKeys,
        messages,
        systemPrompt,
        deadline: requestDeadline,
        providerTimeoutMs: Math.min(FALLBACK_LLM_TIMEOUT_MS, remainingForFallback),
      });
    }
  } catch (llmErr) {
    if (quotaCheck && quotaCheck.consumed && authUserId) {
      await refundAiQuotaForUser(authUserId, 'ekotutor', quotaCheck.usageDate);
    }
    const safeErr = redactSensitiveTokens(llmErr && llmErr.message);
    console.error(`[EkoTutor Voice] llm_exception detail=${safeErr} elapsedMs=${Date.now() - requestStartedAt}`);
    return res.status(503).json({
      ok: false,
      errorCode: 'UPSTREAM_EXCEPTION',
      code: 'UPSTREAM_UNAVAILABLE',
      error: 'Layanan EkoTutor AI suara sedang sibuk. Coba bicara lagi sebentar lagi.',
    });
  }

  if (!llmRes || !llmRes.ok || !llmRes.reply) {
    if (quotaCheck && quotaCheck.consumed && authUserId) {
      await refundAiQuotaForUser(authUserId, 'ekotutor', quotaCheck.usageDate);
    }
    const outStatus = (llmRes && llmRes.status === 429) ? 429 : 503;
    console.error(
      `[EkoTutor Voice] llm_failed reason=${(llmRes && llmRes.reason) || 'unknown'} status=${outStatus} elapsedMs=${Date.now() - requestStartedAt}`
    );
    return res.status(outStatus).json({
      ok: false,
      errorCode: 'ALL_PROVIDERS_FAILED',
      code: 'UPSTREAM_UNAVAILABLE',
      error: (llmRes && llmRes.error) || 'Layanan EkoTutor AI suara sedang sibuk. Coba bicara lagi sebentar lagi.',
    });
  }

  return res.status(200).json({
    ok: true,
    silent: false,
    transcript: verdict.text,
    reply: llmRes.reply,
    provider: llmRes.provider,
    model: llmRes.model,
  });
}

handler.config = {
  api: {
    bodyParser: {
      sizeLimit: '4.5mb',
    },
  },
};

handler._analyzeWhisperTranscript = analyzeWhisperTranscript;
handler._stripVoiceReply = stripVoiceReply;

module.exports = handler;
