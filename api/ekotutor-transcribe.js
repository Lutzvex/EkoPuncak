/* ==========================================================================
   EkoPuncak — Secure Server-Side Speech-to-Text Proxy (Groq Whisper Turbo)
   File: api/ekotutor-transcribe.js
   --------------------------------------------------------------------------
   Keamanan & Fitur (Identik dengan `api/ekotutor.js`):
   1. API Key HANYA dibaca dari `process.env.GROQ_API_KEY` (nol hardcoded key).
   2. Strict CORS Origin Allowlist (403 origin asing / 204 preflight, tanpa '*').
   3. Verifikasi Supabase Bearer JWT (401), Method check POST (405).
   4. Sliding-window rate limiting + anti-spam cooldown (429 + Retry-After).
   5. Validasi MIME audio & ukuran biner maks 3 MB setelah decode.
   6. Native Node 18+/20+ `FormData` + `Blob` -> Groq Whisper `whisper-large-v3-turbo`
      dengan `AbortController` timeout 15 detik.
   ========================================================================== */

const https = require('node:https');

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
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
];

const EXTRA_ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = Math.max(5, Number(process.env.AI_TRANSCRIBE_RATE_LIMIT_PER_MIN) || 20);
const RATE_MIN_GAP_MS = Math.max(400, Number(process.env.AI_TRANSCRIBE_MIN_COOLDOWN_MS) || 1200);
const TRANSCRIBE_TIMEOUT_MS = 15_000;

const MAX_AUDIO_BYTES = 3 * 1024 * 1024; // 3 MB setelah decode
const MAX_BODY_BYTES = Math.floor(4.3 * 1024 * 1024); // Cukup menampung 3 MB base64 (~4.0 MB) + envelope JSON
const MIN_AUDIO_BYTES = 64;

const WHISPER_ECON_PROMPT =
  'Ekonomi SMA, EkoPuncak, elastisitas, permintaan, penawaran, PDB, PNB, inflasi, APBN, APBD, jurnal umum, jurnal penyesuaian, neraca saldo, laporan laba rugi, akuntansi.';

const SILENT_AUDIO_ERROR =
  'Suara tidak terdeteksi. Pastikan mikrofon aktif dan tidak sedang mute.';

const ALWAYS_HALLUCINATION_RE =
  /^(?:terima kasih (?:sudah|telah) (?:menonton|menyaksikan)|jangan lupa (?:like|subscribe|komen)|subscribe(?: ya)?|subtitles? by|amara(?:\.org)?|thanks for watching|thank you for watching|mohon maaf lahir dan batin|sampai jumpa di video (?:selanjutnya|berikutnya))$/i;

const SUSPICIOUS_HALLUCINATION_RE =
  /^(?:terima kasih(?: banyak)?|makasih(?: banyak)?|thank you|thanks|sampai jumpa(?: lagi)?|selamat (?:tinggal|datang)|oke|ok|ya|hmm+|uh+|um+|bye)$/i;

function normalizeHallucinationProbe(rawText) {
  return String(rawText || '')
    .toLowerCase()
    .replace(/[\u00A0\u2000-\u200B\u202F\u3000]/g, ' ')
    .replace(/[.,!?;:'"…\-–—()\[\]{}/\\*_~`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function analyzeWhisperTranscription(data) {
  const rawText = String(data?.text || '')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!rawText || /^[\s.,!?;:\-…]+$/.test(rawText)) {
    return { silent: true, text: '', reason: 'empty_text' };
  }

  const rawSegments = Array.isArray(data?.segments) ? data.segments : [];
  const validSegments = rawSegments.filter((seg) => seg && typeof seg === 'object');
  if (!validSegments.length) {
    return { silent: true, text: '', reason: 'no_segments' };
  }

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

  const avgNoSpeechProb = sumNoSpeech / validSegments.length;
  const avgLogprob = logprobCount > 0 ? sumLogprob / logprobCount : 0;
  const duration = Number(data?.duration) || maxEnd || 0;
  const probe = normalizeHallucinationProbe(rawText);

  if (!probe) {
    return { silent: true, text: '', reason: 'punctuation_only' };
  }

  // Filter 1: Probabilitas tidak ada suara tinggi (> 0.65)
  if (avgNoSpeechProb > 0.65) {
    return { silent: true, text: '', reason: 'high_no_speech_prob', avgNoSpeechProb, avgLogprob };
  }

  // Filter 2: Halusinasi khas YouTube/subtitle Whisper yang tidak mungkin pertanyaan siswa
  if (ALWAYS_HALLUCINATION_RE.test(probe)) {
    return { silent: true, text: '', reason: 'youtube_hallucination', avgNoSpeechProb, avgLogprob };
  }

  // Filter 3: Halusinasi "Terima kasih." / frasa pendek klasik saat skor suara lemah atau klip sunyi
  if (
    SUSPICIOUS_HALLUCINATION_RE.test(probe) &&
    (avgNoSpeechProb > 0.35 || avgLogprob < -0.75 || (duration > 0 && duration <= 5 && avgNoSpeechProb > 0.25))
  ) {
    return { silent: true, text: '', reason: 'silence_hallucination_phrase', avgNoSpeechProb, avgLogprob };
  }

  // Filter 4: Whisper mengulang prompt konteks saat audio hening
  const promptProbe = normalizeHallucinationProbe(WHISPER_ECON_PROMPT);
  if (probe.length >= 16 && promptProbe.includes(probe) && avgNoSpeechProb > 0.35) {
    return { silent: true, text: '', reason: 'prompt_echo', avgNoSpeechProb, avgLogprob };
  }

  // Filter 5: Audio noise dengan confidence sangat rendah
  if (avgLogprob < -1.15 && avgNoSpeechProb > 0.45) {
    return { silent: true, text: '', reason: 'low_confidence_noise', avgNoSpeechProb, avgLogprob };
  }

  return { silent: false, text: rawText, avgNoSpeechProb, avgLogprob };
}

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
  const clean = String(origin).trim().replace(/\/+$/, '');
  if (DEFAULT_ALLOWED_ORIGINS.includes(clean) || EXTRA_ALLOWED_ORIGINS.includes(clean)) {
    return true;
  }
  if (/^https:\/\/ekopuncak(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(clean)) {
    return true;
  }
  if (process.env.VERCEL_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) {
    return true;
  }
  return false;
}

function applySecurityAndCorsHeaders(req, res) {
  const origin = req.headers.origin ? String(req.headers.origin).trim() : '';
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
      `[EkoTutor Transcribe Auth] verify_failed reason=missing_bearer hasHeader=${Boolean(trimmedHeader)}`
    );
    return null;
  }

  const token = m[1];
  const { url: cleanSupabaseUrl, anonKey: cleanAnonKey } = getSupabaseEnv();
  if (!cleanSupabaseUrl || !cleanAnonKey) {
    console.error(
      `[EkoTutor Transcribe Auth] verify_failed reason=missing_env hasUrl=${Boolean(cleanSupabaseUrl)} hasAnonKey=${Boolean(cleanAnonKey)}`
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
  const timer = setTimeout(() => controller.abort(), 8000);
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
        `[EkoTutor Transcribe Auth] fetch_retry_https host=${host} code=${code} cause=${causeMsg}`
      );
      try {
        const fbRes = await httpsGetJsonFallback(authUrl, authHeaders, 6500);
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
          `[EkoTutor Transcribe Auth] verify_failed reason=${reason} host=${host} code=${fbInfo.code} cause=${fbInfo.causeMsg}`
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
      `[EkoTutor Transcribe Auth] verify_failed reason=supabase_status_${status} host=${host}${errHint ? ` detail=${errHint}` : ''}`
    );
    return null;
  }

  const uid = dataObj && dataObj.id ? String(dataObj.id) : null;
  if (!uid) {
    console.error(`[EkoTutor Transcribe Auth] verify_failed reason=supabase_missing_uid host=${host}`);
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

  const mimeMeta = normalizeAudioMime(declaredMime);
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
      error: 'Rekaman suara terlalu singkat atau kosong. Coba berbicara lebih jelas dekat mikrofon.',
    };
  }
  if (buffer.length > MAX_AUDIO_BYTES) {
    return { ok: false, status: 413, error: 'Ukuran rekaman audio melebihi batas maksimal 3 MB.' };
  }

  // Tolak payload teks/markup berbahaya yang menyamar sebagai audio
  const headAscii = buffer.subarray(0, 64).toString('utf8').trim().toLowerCase();
  if (headAscii.startsWith('<svg') || headAscii.startsWith('<!doctype') || headAscii.startsWith('<html') || headAscii.startsWith('<script')) {
    return { ok: false, status: 400, error: 'File bukan rekaman audio yang valid.' };
  }

  return { ok: true, buffer, mime: mimeMeta.mime, ext: mimeMeta.ext };
}

async function handler(req, res) {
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
      error: 'Sesi login diperlukan untuk menggunakan fitur suara EkoTutor AI.',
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
          ? `Tunggu ${rl.retryAfterSec} detik sebelum merekam suara berikutnya.`
          : `Batas permintaan transkripsi suara tercapai. Coba lagi dalam ${rl.retryAfterSec} detik.`,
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

  const decoded = validateAndDecodeAudio(body.audioBase64, body.mimeType);
  if (!decoded.ok) {
    return res.status(decoded.status || 400).json({ ok: false, error: decoded.error });
  }

  const groqKey = cleanEnv(process.env.GROQ_API_KEY);
  if (!groqKey) {
    return res.status(503).json({
      ok: false,
      error: 'Layanan transkripsi suara belum dikonfigurasi di server Vercel (GROQ_API_KEY).',
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS);

  try {
    const form = new FormData();
    const audioBlob = new Blob([decoded.buffer], { type: decoded.mime });
    form.append('file', audioBlob, `recording.${decoded.ext}`);
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'id');
    form.append('response_format', 'verbose_json');
    form.append('temperature', '0');
    form.append('prompt', WHISPER_ECON_PROMPT);

    const upstreamRes = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: form,
      signal: controller.signal,
    });

    if (!upstreamRes.ok) {
      const status = upstreamRes.status === 429 ? 429 : 502;
      return res.status(status).json({
        ok: false,
        error:
          status === 429
            ? 'Layanan transkripsi suara sedang padat. Coba lagi beberapa detik lagi.'
            : 'Gagal memproses rekaman suara. Pastikan mikrofon aktif dan coba ulangi.',
      });
    }

    const data = await upstreamRes.json();
    const verdict = analyzeWhisperTranscription(data);

    if (verdict.silent || !verdict.text) {
      return res.status(200).json({
        ok: false,
        silent: true,
        text: '',
        error: SILENT_AUDIO_ERROR,
      });
    }

    return res.status(200).json({
      ok: true,
      text: verdict.text,
      provider: 'groq_whisper',
      model: 'whisper-large-v3-turbo',
    });
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return res.status(504).json({
        ok: false,
        error: 'Proses transkripsi suara melebihi batas waktu 15 detik. Coba rekam kalimat lebih singkat.',
      });
    }
    return res.status(502).json({
      ok: false,
      error: 'Gagal terhubung ke layanan transkripsi suara EkoTutor AI.',
    });
  } finally {
    clearTimeout(timer);
  }
}

handler.config = {
  api: {
    bodyParser: {
      sizeLimit: '4.5mb',
    },
  },
};

handler._analyzeWhisperTranscription = analyzeWhisperTranscription;

module.exports = handler;
