// Public read-only live leaderboard endpoint for EkoPuncak landing page (Vercel Serverless Function).
// Uses Supabase non-PII SECURITY DEFINER RPC `get_leaderboard_public` (students only, never exposes emails/phones/tokens/teachers).

'use strict';

const DEFAULT_SUPABASE_ORIGIN = 'https://tpmlnvzildurclxxdqkj.supabase.co';
const FETCH_TIMEOUT_MS = 6500;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = Math.max(20, Number(process.env.PUBLIC_LEADERBOARD_RATE_LIMIT_PER_MIN) || 60);
const rateBuckets = new Map();

const DEFAULT_ALLOWED_ORIGINS = [
  'https://www.ekopuncak.my.id',
  'https://ekopuncak.my.id',
  'https://ekopuncak.vercel.app',
  'https://www.ekopuncak.vercel.app',
  'https://ekopuncak.id',
  'https://www.ekopuncak.id',
  'app://ekopuncak',
];

const LEAGUE_TIERS = Object.freeze([
  Object.freeze({ id: 'bronze',   slug: 'perunggu', name: 'Liga Perunggu', shortName: 'Perunggu', minXP: 0,      resetStartXp: 0,     icon: 'public/assets/ranks/rank_bronze.png' }),
  Object.freeze({ id: 'silver',   slug: 'perak',    name: 'Liga Perak',    shortName: 'Perak',    minXP: 2500,   resetStartXp: 0,     icon: 'public/assets/ranks/rank_silver.png' }),
  Object.freeze({ id: 'gold',     slug: 'emas',     name: 'Liga Emas',     shortName: 'Emas',     minXP: 7500,   resetStartXp: 2500,  icon: 'public/assets/ranks/rank_gold.png' }),
  Object.freeze({ id: 'sapphire', slug: 'safir',    name: 'Liga Safir',    shortName: 'Safir',    minXP: 18000,  resetStartXp: 2500,  icon: 'public/assets/ranks/rank_sapphire.png' }),
  Object.freeze({ id: 'emerald',  slug: 'zamrud',   name: 'Liga Zamrud',   shortName: 'Zamrud',   minXP: 35000,  resetStartXp: 7500,  icon: 'public/assets/ranks/rank_emerald.png' }),
  Object.freeze({ id: 'diamond',  slug: 'berlian',  name: 'Liga Berlian',  shortName: 'Berlian',  minXP: 60000,  resetStartXp: 18000, icon: 'public/assets/ranks/rank_diamond.png' }),
  Object.freeze({ id: 'zenith',   slug: 'zenit',    name: 'Liga Zenit',    shortName: 'Zenit',    minXP: 100000, resetStartXp: 35000, icon: 'public/assets/ranks/rank_zenith.png' }),
]);

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const SAFE_BUILDER_KEYS = new Set([
  'engine', 'gender', 'skin', 'skinTone', 'base', 'face', 'eyes', 'eyeColor', 'brows', 'eyebrows',
  'mouth', 'nose', 'blush', 'freckles', 'expression', 'exprPreset',
  'hair', 'hairStyle', 'hairColor', 'facialHair',
  'headwear', 'headwearColor', 'hat', 'hijab', 'hijabColor',
  'outfit', 'outfitColor', 'shirt', 'shirtColor', 'costume',
  'accessory', 'glasses', 'prop', 'pet', 'bg', 'bgColor', 'bgType', 'frame',
]);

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
  const url = normalizeSupabaseOrigin(
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    DEFAULT_SUPABASE_ORIGIN
  );
  const apiKey =
    cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanEnv(process.env.SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    cleanEnv(process.env.SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  return { url, apiKey };
}

function getCurrentSeasonInfo(nowMs = Date.now()) {
  const offsetMs = 7 * 3600 * 1000; // WIB (UTC+7)
  const shifted = new Date(nowMs + offsetMs);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const monthsSinceAnchor = (year - 2026) * 12 + (month - 12);
  const seasonNumber = Math.max(1, monthsSinceAnchor + 1);
  const mm = String(month).padStart(2, '0');
  const monthLabel = MONTH_NAMES_ID[month - 1] || 'Desember';
  return {
    id: `S${seasonNumber}-${year}-${mm}`,
    number: seasonNumber,
    label: `Season ${seasonNumber} · ${monthLabel} ${year}`,
  };
}

function getLeagueForSeasonXp(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  let matched = LEAGUE_TIERS[0];
  for (let i = 0; i < LEAGUE_TIERS.length; i += 1) {
    if (safeXp >= LEAGUE_TIERS[i].minXP) matched = LEAGUE_TIERS[i];
  }
  return matched;
}

function sanitizeText(raw, fallback, maxLen = 72) {
  const s = String(raw || '')
    .replace(/[\r\n\t\x00-\x1F\x7F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return fallback;
  return s.slice(0, maxLen);
}

function sanitizeAvatarUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]{16,}$/i.test(s) && s.length <= 180000) {
    return s;
  }
  if (/^https:\/\//i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'https:' && parsed.hostname) {
        return parsed.toString();
      }
    } catch (e) {}
  }
  return '';
}

function sanitizeCosmeticId(raw) {
  const s = String(raw || '').trim();
  return /^[a-z0-9_-]{2,48}$/i.test(s) ? s : null;
}

function sanitizeAvatarConfig(rawCfg) {
  if (!rawCfg || typeof rawCfg !== 'object' || Array.isArray(rawCfg)) return null;
  const rawType = String(rawCfg.type || '').toLowerCase().trim();
  const type = ['upload', 'image', 'builder', 'character', 'initial'].includes(rawType)
    ? (rawType === 'image' ? 'upload' : rawType === 'character' ? 'builder' : rawType)
    : 'initial';

  const initials = String(rawCfg.initials || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 2);

  const rawColor = String(rawCfg.initialColor || rawCfg.avatarColor || '').trim();
  const initialColor = /^(?:#[0-9a-f]{3,8}|linear-gradient\([a-z0-9#%,.\s-]+\))$/i.test(rawColor)
    ? rawColor
    : '';

  const rawFont = String(rawCfg.initialFont || '').trim();
  const initialFont = /^[a-z0-9_-]{1,32}$/i.test(rawFont) ? rawFont : '';

  let builder = null;
  if (rawCfg.builder && typeof rawCfg.builder === 'object' && !Array.isArray(rawCfg.builder)) {
    builder = {};
    for (const [k, v] of Object.entries(rawCfg.builder)) {
      if (!SAFE_BUILDER_KEYS.has(k)) continue;
      if (typeof v === 'string' && v.length <= 64) {
        builder[k] = v;
      } else if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) {
        builder[k] = v;
      }
    }
  }

  return {
    version: 3,
    type,
    initials,
    initialColor,
    initialFont,
    builder,
    equipped_border: sanitizeCosmeticId(rawCfg.equipped_border),
    equipped_badge: sanitizeCosmeticId(rawCfg.equipped_badge),
  };
}

function isLegacyDemoRow(row) {
  const name = String((row && row.full_name) || '').trim().toLowerCase();
  return name === 'demo pendaki' || name === 'akun demo';
}

function mapPublicRow(rawRow, activeSeasonId) {
  const cfg = rawRow && typeof rawRow.avatar_config === 'object' ? rawRow.avatar_config : null;
  const rawPhoto = (cfg && cfg.uploadDataUrl) || rawRow.avatar_url || '';
  const avatarUrl = sanitizeAvatarUrl(rawPhoto);
  const safeCfg = sanitizeAvatarConfig(cfg);

  const xpTotal = Math.max(0, Math.floor(Number(rawRow.xp_total) || 0));
  const rowSeasonId = String(rawRow.current_season_id || '').trim();
  const hasSeasonCol = rawRow.season_xp !== undefined && rawRow.season_xp !== null;
  let seasonXp;
  if (hasSeasonCol && (!rowSeasonId || rowSeasonId === activeSeasonId)) {
    seasonXp = Math.max(0, Math.floor(Number(rawRow.season_xp) || 0));
  } else if (hasSeasonCol && rowSeasonId && rowSeasonId !== activeSeasonId) {
    seasonXp = getLeagueForSeasonXp(rawRow.season_xp).resetStartXp;
  } else {
    seasonXp = Math.min(xpTotal, 34999);
  }

  const league = getLeagueForSeasonXp(seasonXp);
  const gradeNum = Number(rawRow.grade);
  const grade = [10, 11, 12].includes(gradeNum) ? gradeNum : 11;

  return {
    name: sanitizeText(rawRow.full_name, 'Pendaki EkoPuncak', 64),
    school: sanitizeText(rawRow.school, 'SMA Indonesia', 72),
    grade,
    streak: Math.max(0, Math.floor(Number(rawRow.streak_days) || 0)),
    season_xp: seasonXp,
    xp_total: xpTotal,
    league: {
      id: league.id,
      slug: league.slug,
      name: league.name,
      shortName: league.shortName,
      icon: league.icon,
    },
    avatar_url: avatarUrl,
    avatar_config: safeCfg,
  };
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

function getClientIp(req) {
  const fwd = getHeaderCaseInsensitive(req && req.headers, 'x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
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

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
  res.setHeader('Vary', 'Origin');

  const origin = getHeaderCaseInsensitive(req && req.headers, 'origin').trim();
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const rl = checkRateLimit(`ip:${getClientIp(req)}`);
  if (!rl.allowed) {
    res.setHeader('Retry-After', String(rl.retryAfterSec));
    return res.status(429).json({
      ok: false,
      error: `Terlalu banyak permintaan klasemen. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      leaderboard: [],
    });
  }

  const { url, apiKey } = getSupabaseEnv();
  if (!apiKey) {
    return res.status(503).json({
      ok: false,
      error: 'Supabase public key belum dikonfigurasi pada server.',
      leaderboard: [],
    });
  }

  const query = req.query || {};
  const rawLimit = Number(query.limit);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(50, Math.floor(rawLimit))) : 10;
  const rawGrade = Number(query.grade);
  const grade = [10, 11, 12].includes(rawGrade) ? rawGrade : null;

  const season = getCurrentSeasonInfo();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const rpcRes = await fetch(`${url}/rest/v1/rpc/get_leaderboard_public`, {
      method: 'POST',
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        p_grade: grade,
        p_limit: Math.min(50, Math.max(limit + 5, 20)),
      }),
      signal: controller.signal,
    });

    if (!rpcRes.ok) {
      return res.status(502).json({
        ok: false,
        error: `Gagal mengambil data klasemen (HTTP ${rpcRes.status}).`,
        season,
        leaderboard: [],
      });
    }

    const rawRows = await rpcRes.json();
    const rows = Array.isArray(rawRows) ? rawRows : [];
    const sanitized = rows
      .filter((r) => r && !isLegacyDemoRow(r))
      .map((r) => mapPublicRow(r, season.id))
      .sort((a, b) => (b.season_xp - a.season_xp) || (b.xp_total - a.xp_total) || (b.streak - a.streak) || a.name.localeCompare(b.name))
      .slice(0, limit)
      .map((item, idx) => ({ rank: idx + 1, ...item }));

    if (req.method === 'HEAD') {
      return res.status(200).end();
    }

    return res.status(200).json({
      ok: true,
      season,
      updated_at: new Date().toISOString(),
      total: sanitized.length,
      leaderboard: sanitized,
    });
  } catch (err) {
    return res.status(504).json({
      ok: false,
      error: 'Koneksi ke server klasemen melebihi batas waktu.',
      season,
      leaderboard: [],
    });
  } finally {
    clearTimeout(timer);
  }
};
