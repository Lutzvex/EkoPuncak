// Centralized 7-Tier Rank & Season ("Turun Kasta") Engine for EkoPuncak Mobile.
// Rules, thresholds, and schedule match Web src/core/season-engine.js identically.

export const SEASON_CONFIG = Object.freeze({
  mode: 'monthly', // 'monthly' | 'fixed_days'
  durationDays: 30, // used when mode === 'fixed_days' (e.g. 30, 60, 90)
  timezoneOffsetHours: 7, // WIB (UTC+7)
  anchorStartIso: '2026-12-01T00:00:00+07:00',
  anchorYear: 2026,
  anchorMonth: 12, // December 2026 = Season 1
  maxHistory: 24,
  legacyMigrationCapXp: 34999,
});

export const MAX_TIER_LABEL = 'Kasta Tertinggi Tercapai';

export const LEAGUE_TIERS = Object.freeze([
  Object.freeze({
    id: 'bronze',
    slug: 'perunggu',
    order: 1,
    name: 'Liga Perunggu',
    shortName: 'Perunggu',
    label: 'Liga Perunggu',
    minXP: 0,
    maxXP: 2499,
    nextMinXP: 2500,
    nextId: 'silver',
    resetToId: 'bronze',
    resetToSlug: 'perunggu',
    resetStartXp: 0,
    color: '#B45309',
    accent: '#D97706',
    bg: '#FEF3C7',
    border: '#FCD34D',
    darkBg: 'rgba(180, 83, 9, 0.24)',
    darkColor: '#FCD34D',
    darkBorder: '#D97706',
  }),
  Object.freeze({
    id: 'silver',
    slug: 'perak',
    order: 2,
    name: 'Liga Perak',
    shortName: 'Perak',
    label: 'Liga Perak',
    minXP: 2500,
    maxXP: 7499,
    nextMinXP: 7500,
    nextId: 'gold',
    resetToId: 'bronze',
    resetToSlug: 'perunggu',
    resetStartXp: 0,
    color: '#475569',
    accent: '#64748B',
    bg: '#F1F5F9',
    border: '#CBD5E1',
    darkBg: 'rgba(148, 163, 184, 0.20)',
    darkColor: '#E2E8F0',
    darkBorder: '#94A3B8',
  }),
  Object.freeze({
    id: 'gold',
    slug: 'emas',
    order: 3,
    name: 'Liga Emas',
    shortName: 'Emas',
    label: 'Liga Emas',
    minXP: 7500,
    maxXP: 17999,
    nextMinXP: 18000,
    nextId: 'sapphire',
    resetToId: 'silver',
    resetToSlug: 'perak',
    resetStartXp: 2500,
    color: '#B45309',
    accent: '#F59E0B',
    bg: '#FEF3C7',
    border: '#FDE68A',
    darkBg: 'rgba(245, 158, 11, 0.22)',
    darkColor: '#FDE047',
    darkBorder: '#F59E0B',
  }),
  Object.freeze({
    id: 'sapphire',
    slug: 'safir',
    order: 4,
    name: 'Liga Safir',
    shortName: 'Safir',
    label: 'Liga Safir',
    minXP: 18000,
    maxXP: 34999,
    nextMinXP: 35000,
    nextId: 'emerald',
    resetToId: 'silver',
    resetToSlug: 'perak',
    resetStartXp: 2500,
    color: '#0369A1',
    accent: '#0EA5E9',
    bg: '#E0F2FE',
    border: '#7DD3FC',
    darkBg: 'rgba(14, 165, 233, 0.22)',
    darkColor: '#7DD3FC',
    darkBorder: '#38BDF8',
  }),
  Object.freeze({
    id: 'emerald',
    slug: 'zamrud',
    order: 5,
    name: 'Liga Zamrud',
    shortName: 'Zamrud',
    label: 'Liga Zamrud',
    minXP: 35000,
    maxXP: 59999,
    nextMinXP: 60000,
    nextId: 'diamond',
    resetToId: 'gold',
    resetToSlug: 'emas',
    resetStartXp: 7500,
    color: '#047857',
    accent: '#10B981',
    bg: '#ECFDF5',
    border: '#6EE7B7',
    darkBg: 'rgba(16, 185, 129, 0.22)',
    darkColor: '#6EE7B7',
    darkBorder: '#10B981',
  }),
  Object.freeze({
    id: 'diamond',
    slug: 'berlian',
    order: 6,
    name: 'Liga Berlian',
    shortName: 'Berlian',
    label: 'Liga Berlian',
    minXP: 60000,
    maxXP: 99999,
    nextMinXP: 100000,
    nextId: 'zenith',
    resetToId: 'sapphire',
    resetToSlug: 'safir',
    resetStartXp: 18000,
    color: '#0284C7',
    accent: '#38BDF8',
    bg: '#E0F2FE',
    border: '#38BDF8',
    darkBg: 'rgba(56, 189, 248, 0.22)',
    darkColor: '#BAE6FD',
    darkBorder: '#38BDF8',
  }),
  Object.freeze({
    id: 'zenith',
    slug: 'zenit',
    order: 7,
    name: 'Liga Zenit',
    shortName: 'Zenit',
    label: 'Liga Zenit',
    minXP: 100000,
    maxXP: Infinity,
    nextMinXP: null,
    nextId: null,
    resetToId: 'emerald',
    resetToSlug: 'zamrud',
    resetStartXp: 35000,
    color: '#7E22CE',
    accent: '#A855F7',
    bg: '#F3E8FF',
    border: '#C084FC',
    darkBg: 'rgba(168, 85, 247, 0.24)',
    darkColor: '#E9D5FF',
    darkBorder: '#C084FC',
  }),
]);

const TIER_BY_ID = new Map();
LEAGUE_TIERS.forEach((tier) => {
  TIER_BY_ID.set(tier.id, tier);
  TIER_BY_ID.set(tier.slug, tier);
});

export function normalizeTierId(raw) {
  let target = raw;
  if (target && typeof target === 'object') {
    target = target.id || target.slug || target.leagueTier || target.name || target.label || 'bronze';
  }
  const s = String(target || 'bronze').toLowerCase().trim();
  if (s.includes('zenit') || s.includes('zenith')) return 'zenith';
  if (s.includes('berlian') || s.includes('diamond')) return 'diamond';
  if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
  if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
  if (s.includes('emas') || s.includes('gold')) return 'gold';
  if (s.includes('perak') || s.includes('silver')) return 'silver';
  return 'bronze';
}

export function getTierById(idOrSlug) {
  const norm = normalizeTierId(idOrSlug);
  return TIER_BY_ID.get(norm) || LEAGUE_TIERS[0];
}

function pad2(n) {
  return String(Math.max(0, Math.floor(Number(n) || 0))).padStart(2, '0');
}

function toIsoWithOffset(utcMs, offsetHours) {
  const offsetMs = offsetHours * 3600 * 1000;
  const shifted = new Date(utcMs + offsetMs);
  const y = shifted.getUTCFullYear();
  const m = pad2(shifted.getUTCMonth() + 1);
  const d = pad2(shifted.getUTCDate());
  const hh = pad2(shifted.getUTCHours());
  const mm = pad2(shifted.getUTCMinutes());
  const ss = pad2(shifted.getUTCSeconds());
  const sign = offsetHours >= 0 ? '+' : '-';
  const absH = pad2(Math.abs(offsetHours));
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}${sign}${absH}:00`;
}

function buildWibMidnightMs(year, month1Based, day, offsetHours) {
  return Date.UTC(year, month1Based - 1, day, 0, 0, 0, 0) - offsetHours * 3600 * 1000;
}

function toNowMs(nowInput) {
  if (nowInput instanceof Date) {
    const t = nowInput.getTime();
    return Number.isFinite(t) ? t : Date.now();
  }
  if (typeof nowInput === 'number' && Number.isFinite(nowInput)) return nowInput;
  if (typeof nowInput === 'string' && nowInput.trim()) {
    const parsed = Date.parse(nowInput);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

export function getCurrentSeasonInfo(nowInput, configOverride) {
  const cfg = configOverride ? { ...SEASON_CONFIG, ...configOverride } : SEASON_CONFIG;
  const offsetH = Number.isFinite(Number(cfg.timezoneOffsetHours)) ? Number(cfg.timezoneOffsetHours) : 7;
  const offsetMs = offsetH * 3600 * 1000;
  const nowMs = toNowMs(nowInput);
  const anchorMs = Date.parse(cfg.anchorStartIso) || buildWibMidnightMs(cfg.anchorYear, cfg.anchorMonth, 1, offsetH);

  let seasonNumber = 1;
  let startMs = anchorMs;
  let endMs = anchorMs;
  let id = '';

  if (cfg.mode === 'fixed_days') {
    const durDays = Math.max(1, Math.round(Number(cfg.durationDays) || 30));
    const durMs = durDays * 24 * 3600 * 1000;
    const elapsed = Math.max(0, nowMs - anchorMs);
    const index = Math.floor(elapsed / durMs);
    seasonNumber = index + 1;
    startMs = anchorMs + index * durMs;
    endMs = startMs + durMs;
    const startShifted = new Date(startMs + offsetMs);
    const y = startShifted.getUTCFullYear();
    const m = pad2(startShifted.getUTCMonth() + 1);
    const d = pad2(startShifted.getUTCDate());
    id = `S${seasonNumber}-${y}-${m}-${d}`;
  } else {
    // Monthly mode: resets automatically on the 1st of every month at 00:00 WIB (UTC+7)
    const anchorShifted = new Date(anchorMs + offsetMs);
    const anchorY = anchorShifted.getUTCFullYear();
    const anchorM = anchorShifted.getUTCMonth() + 1;

    const curShifted = new Date(Math.max(nowMs, anchorMs) + offsetMs);
    const curY = curShifted.getUTCFullYear();
    const curM = curShifted.getUTCMonth() + 1;

    const monthDiff = Math.max(0, (curY - anchorY) * 12 + (curM - anchorM));
    seasonNumber = monthDiff + 1;

    const startYear = anchorY + Math.floor((anchorM - 1 + monthDiff) / 12);
    const startMonth = ((anchorM - 1 + monthDiff) % 12) + 1;
    const nextMonthDiff = monthDiff + 1;
    const endYear = anchorY + Math.floor((anchorM - 1 + nextMonthDiff) / 12);
    const endMonth = ((anchorM - 1 + nextMonthDiff) % 12) + 1;

    startMs = buildWibMidnightMs(startYear, startMonth, 1, offsetH);
    endMs = buildWibMidnightMs(endYear, endMonth, 1, offsetH);
    id = `S${seasonNumber}-${startYear}-${pad2(startMonth)}`;
  }

  const remainingMs = Math.max(0, endMs - nowMs);
  const totalSec = Math.floor(remainingMs / 1000);
  const remainingDays = Math.floor(totalSec / 86400);
  const remainingHours = Math.floor((totalSec % 86400) / 3600);
  const remainingMinutes = Math.floor((totalSec % 3600) / 60);
  const remainingSeconds = totalSec % 60;
  const name = `Season ${seasonNumber}`;

  return {
    id,
    number: seasonNumber,
    name,
    label: name,
    mode: cfg.mode,
    startAt: toIsoWithOffset(startMs, offsetH),
    endAt: toIsoWithOffset(endMs, offsetH),
    startMs,
    endMs,
    remainingMs,
    remainingDays,
    remainingHours,
    remainingMinutes,
    remainingSeconds,
  };
}

export function parseSeasonMetaFromId(seasonId) {
  const raw = String(seasonId || '').trim();
  const m = raw.match(/^S(\d+)(?:-(\d{4})-(\d{2}))?/i);
  if (m) {
    const num = Math.max(1, Number(m[1]) || 1);
    return {
      seasonId: raw,
      seasonNumber: num,
      label: `Season ${num}`,
    };
  }
  return {
    seasonId: raw || 'S1-2026-12',
    seasonNumber: 1,
    label: 'Season 1',
  };
}

export function getTierBySeasonXp(seasonXp) {
  const safeXp = Math.max(0, Math.floor(Number(seasonXp) || 0));
  let cur = LEAGUE_TIERS[0];
  for (let i = 0; i < LEAGUE_TIERS.length; i += 1) {
    const t = LEAGUE_TIERS[i];
    if (safeXp >= t.minXP && safeXp <= t.maxXP) {
      cur = t;
      break;
    }
  }
  const next = cur.nextId ? getTierById(cur.nextId) : null;
  const resetTarget = getTierById(cur.resetToId);
  const earnedInTier = Math.max(0, safeXp - cur.minXP);
  const tierSpan = next ? Math.max(1, next.minXP - cur.minXP) : 1;
  const progressPct = next ? Math.min(100, Math.max(0, Math.round((earnedInTier / tierSpan) * 100))) : 100;
  const remainingXp = next ? Math.max(0, next.minXP - safeXp) : 0;
  const isMaxTier = !next;

  return {
    ...cur,
    minXp: cur.minXP,
    maxXp: cur.maxXP,
    nextMinXp: cur.nextMinXP,
    xp: safeXp,
    seasonXp: safeXp,
    nextTier: next ? { ...next } : null,
    resetToTier: { ...resetTarget },
    earnedInTier,
    tierSpan,
    progressPct,
    remainingXp,
    isMaxTier,
    maxTierLabel: MAX_TIER_LABEL,
    pct: progressPct,
    xpToNext: remainingXp,
  };
}

export function getSeasonTierProgress(currentXp) {
  const info = getTierBySeasonXp(currentXp);
  return {
    currentTier: info,
    nextTier: info.nextTier,
    currentXp: info.seasonXp,
    earnedInTier: info.earnedInTier,
    tierSpan: info.tierSpan,
    progressPct: info.progressPct,
    remainingXp: info.remainingXp,
    isMaxTier: info.isMaxTier,
    maxTierLabel: MAX_TIER_LABEL,
    pct: info.progressPct,
    remaining: info.remainingXp,
    maxTier: info.isMaxTier,
  };
}

export function getSoftResetTarget(tierOrXp) {
  const fromTier = typeof tierOrXp === 'number'
    ? getTierBySeasonXp(tierOrXp)
    : getTierById(tierOrXp);
  const toTier = getTierById(fromTier.resetToId);
  return {
    fromTier,
    toTier: { ...toTier },
    resetStartXp: Number(fromTier.resetStartXp) || 0,
  };
}

export function normalizeHistoryEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const sid = String(entry.seasonId || entry.season_id || '').trim();
  if (!sid) return null;
  const meta = parseSeasonMetaFromId(sid);
  const finalTierId = normalizeTierId(entry.finalTierId || entry.final_tier_id || entry.tierId || entry.tier || 'bronze');
  const tierObj = getTierById(finalTierId);
  return {
    seasonId: sid,
    seasonNumber: Math.max(1, Number(entry.seasonNumber ?? entry.season_number) || meta.seasonNumber),
    label: String(entry.label || meta.label),
    finalTierId: tierObj.id,
    finalTierSlug: tierObj.slug,
    finalSeasonXp: Math.max(0, Math.floor(Number(entry.finalSeasonXp ?? entry.final_season_xp ?? entry.seasonXp) || 0)),
    archivedAt: String(entry.archivedAt || entry.archived_at || new Date().toISOString()),
  };
}

export function mergeSeasonHistories(localList, remoteList, maxItems = SEASON_CONFIG.maxHistory) {
  const map = new Map();
  const put = (raw) => {
    const item = normalizeHistoryEntry(raw);
    if (!item) return;
    const prev = map.get(item.seasonId);
    if (!prev || item.finalSeasonXp > prev.finalSeasonXp) {
      map.set(item.seasonId, item);
    }
  };
  (Array.isArray(localList) ? localList : []).forEach(put);
  (Array.isArray(remoteList) ? remoteList : []).forEach(put);
  return Array.from(map.values())
    .sort((a, b) => (b.seasonNumber - a.seasonNumber) || String(b.archivedAt).localeCompare(String(a.archivedAt)))
    .slice(0, Math.max(1, Number(maxItems) || SEASON_CONFIG.maxHistory));
}

export function evaluateSeasonRollover(state, nowInput, configOverride) {
  const cfg = configOverride ? { ...SEASON_CONFIG, ...configOverride } : SEASON_CONFIG;
  const nowMs = toNowMs(nowInput);
  const currentSeason = getCurrentSeasonInfo(nowMs, cfg);
  const userObj = (state && state.user && typeof state.user === 'object') ? state.user : {};
  const existingTotalXp = Math.max(0, Math.floor(Number(userObj.xp_total ?? userObj.xp) || 0));
  const rawSeason = (state && state.season && typeof state.season === 'object') ? state.season : null;
  const prevId = rawSeason && typeof rawSeason.currentId === 'string' ? rawSeason.currentId.trim() : '';

  // Safe migration for legacy accounts without season metadata yet
  if (!rawSeason || !prevId) {
    const migratedSeasonXp = Math.min(existingTotalXp, Math.max(0, Number(cfg.legacyMigrationCapXp) || 21999));
    const tier = getTierBySeasonXp(migratedSeasonXp);
    const nextSeason = {
      currentId: currentSeason.id,
      seasonNumber: currentSeason.number,
      seasonXp: migratedSeasonXp,
      currentTierId: tier.id,
      history: mergeSeasonHistories(rawSeason && rawSeason.history, [], cfg.maxHistory),
      pendingResetNotice: null,
      updatedAt: new Date(nowMs).toISOString(),
    };
    if (state && typeof state === 'object') {
      state.season = nextSeason;
      if (state.user && typeof state.user === 'object') {
        state.user.seasonXp = migratedSeasonXp;
        state.user.season_xp = migratedSeasonXp;
        state.user.currentSeasonId = currentSeason.id;
        state.user.current_season_id = currentSeason.id;
        state.user.leagueTier = tier.id;
      }
    }
    return {
      changed: true,
      migrated: true,
      rolledOver: false,
      season: nextSeason,
      currentSeason,
      tier,
    };
  }

  // Already in active season: normalize fields without altering XP
  if (prevId === currentSeason.id) {
    const cleanSeasonXp = Math.max(
      0,
      Math.floor(Number(rawSeason.seasonXp ?? userObj.seasonXp ?? userObj.season_xp) || 0)
    );
    const tier = getTierBySeasonXp(cleanSeasonXp);
    const cleanHistory = mergeSeasonHistories(rawSeason.history, [], cfg.maxHistory);
    const normalized = {
      ...rawSeason,
      currentId: currentSeason.id,
      seasonNumber: currentSeason.number,
      seasonXp: cleanSeasonXp,
      currentTierId: tier.id,
      history: cleanHistory,
      pendingResetNotice: rawSeason.pendingResetNotice || null,
    };
    if (state && typeof state === 'object') {
      state.season = normalized;
      if (state.user && typeof state.user === 'object') {
        state.user.seasonXp = cleanSeasonXp;
        state.user.season_xp = cleanSeasonXp;
        state.user.currentSeasonId = currentSeason.id;
        state.user.current_season_id = currentSeason.id;
        state.user.leagueTier = tier.id;
      }
    }
    return {
      changed: false,
      migrated: false,
      rolledOver: false,
      season: normalized,
      currentSeason,
      tier,
    };
  }

  // Season transition detected: archive previous season and apply soft reset ("Turun Kasta")
  const prevMeta = parseSeasonMetaFromId(prevId);
  const prevSeasonXp = Math.max(
    0,
    Math.floor(Number(rawSeason.seasonXp ?? userObj.seasonXp ?? userObj.season_xp) || 0)
  );
  const prevTier = getTierBySeasonXp(prevSeasonXp);
  const resetInfo = getSoftResetTarget(prevTier);
  const newSeasonXp = resetInfo.resetStartXp;
  const newTier = getTierBySeasonXp(newSeasonXp);

  const archivedEntry = {
    seasonId: prevMeta.seasonId,
    seasonNumber: prevMeta.seasonNumber,
    label: prevMeta.label,
    finalTierId: prevTier.id,
    finalTierSlug: prevTier.slug,
    finalSeasonXp: prevSeasonXp,
    archivedAt: new Date(nowMs).toISOString(),
  };

  const nextHistory = mergeSeasonHistories(rawSeason.history, [archivedEntry], cfg.maxHistory);
  const notice = {
    fromSeasonId: prevMeta.seasonId,
    fromSeasonNumber: prevMeta.seasonNumber,
    fromSeasonLabel: prevMeta.label,
    toSeasonId: currentSeason.id,
    toSeasonNumber: currentSeason.number,
    toSeasonLabel: currentSeason.name,
    prevTierId: prevTier.id,
    prevTierSlug: prevTier.slug,
    prevSeasonXp,
    newTierId: newTier.id,
    newTierSlug: newTier.slug,
    newSeasonXp,
    createdAt: new Date(nowMs).toISOString(),
  };

  const nextSeason = {
    currentId: currentSeason.id,
    seasonNumber: currentSeason.number,
    seasonXp: newSeasonXp,
    currentTierId: newTier.id,
    history: nextHistory,
    pendingResetNotice: notice,
    updatedAt: new Date(nowMs).toISOString(),
  };

  // Permanent total XP & Level are intentionally never modified during soft reset
  if (state && typeof state === 'object') {
    state.season = nextSeason;
    if (state.user && typeof state.user === 'object') {
      state.user.seasonXp = newSeasonXp;
      state.user.season_xp = newSeasonXp;
      state.user.currentSeasonId = currentSeason.id;
      state.user.current_season_id = currentSeason.id;
      state.user.leagueTier = newTier.id;
    }
  }

  return {
    changed: true,
    migrated: false,
    rolledOver: true,
    season: nextSeason,
    currentSeason,
    tier: newTier,
    archivedEntry,
    notice,
  };
}

export function formatSeasonCountdown(seasonInfo, labels = {}) {
  const info = seasonInfo || getCurrentSeasonInfo();
  const dUnit = labels.dayShort || 'h';
  const hUnit = labels.hourShort || 'j';
  if (info.remainingDays > 0) {
    return `${info.remainingDays}${dUnit} ${pad2(info.remainingHours)}${hUnit}`;
  }
  return `${pad2(info.remainingHours)}:${pad2(info.remainingMinutes)}:${pad2(info.remainingSeconds)}`;
}

const seasonEngine = {
  SEASON_CONFIG,
  LEAGUE_TIERS,
  normalizeTierId,
  getTierById,
  getCurrentSeasonInfo,
  parseSeasonMetaFromId,
  getTierBySeasonXp,
  getSeasonTierProgress,
  MAX_TIER_LABEL,
  getSoftResetTarget,
  normalizeHistoryEntry,
  mergeSeasonHistories,
  evaluateSeasonRollover,
  formatSeasonCountdown,
};

export default seasonEngine;
