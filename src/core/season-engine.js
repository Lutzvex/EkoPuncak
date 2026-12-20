// 7-tier league and monthly season rollover engine (Web & Desktop)
(function (rootScope) {
  const EK = rootScope && rootScope.EkoPuncak ? rootScope.EkoPuncak : (rootScope ? (rootScope.EkoPuncak = {}) : {});
  if (rootScope) rootScope.EK = EK;

  const SEASON_CONFIG = Object.freeze({
    mode: 'monthly', // 'monthly' | 'fixed_days'
    durationDays: 30, // used when mode === 'fixed_days' (e.g. 30, 60, 90)
    timezoneOffsetHours: 7, // WIB (UTC+7)
    anchorStartIso: '2026-12-01T00:00:00+07:00',
    anchorYear: 2026,
    anchorMonth: 12, // December 2026 = Season 1
    maxHistory: 24,
    legacyMigrationCapXp: 34999,
  });

  const LEAGUE_TIERS = Object.freeze([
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
      icon: 'public/assets/ranks/rank_bronze.png',
      lucideIcon: 'shield',
      color: '#B45309',
      accent: '#D97706',
      bg: '#FEF3C7',
      border: '#FCD34D',
      shieldFill: '#D97706',
      shieldStroke: '#92400E',
      shieldInner: '#F59E0B',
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
      icon: 'public/assets/ranks/rank_silver.png',
      lucideIcon: 'shield-half',
      color: '#475569',
      accent: '#64748B',
      bg: '#F1F5F9',
      border: '#CBD5E1',
      shieldFill: '#94A3B8',
      shieldStroke: '#475569',
      shieldInner: '#CBD5E1',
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
      icon: 'public/assets/ranks/rank_gold.png',
      lucideIcon: 'award',
      color: '#B45309',
      accent: '#F59E0B',
      bg: '#FEF3C7',
      border: '#FDE68A',
      shieldFill: '#F59E0B',
      shieldStroke: '#B45309',
      shieldInner: '#FBBF24',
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
      icon: 'public/assets/ranks/rank_sapphire.png',
      lucideIcon: 'gem',
      color: '#0369A1',
      accent: '#0EA5E9',
      bg: '#E0F2FE',
      border: '#7DD3FC',
      shieldFill: '#0EA5E9',
      shieldStroke: '#0369A1',
      shieldInner: '#38BDF8',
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
      icon: 'public/assets/ranks/rank_emerald.png',
      lucideIcon: 'crown',
      color: '#047857',
      accent: '#10B981',
      bg: '#ECFDF5',
      border: '#6EE7B7',
      shieldFill: '#10B981',
      shieldStroke: '#047857',
      shieldInner: '#34D399',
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
      icon: 'public/assets/ranks/rank_diamond.png',
      lucideIcon: 'sparkles',
      color: '#0284C7',
      accent: '#38BDF8',
      bg: '#E0F2FE',
      border: '#38BDF8',
      shieldFill: '#38BDF8',
      shieldStroke: '#0284C7',
      shieldInner: '#7DD3FC',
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
      icon: 'public/assets/ranks/rank_zenith.png',
      lucideIcon: 'flame',
      color: '#7E22CE',
      accent: '#A855F7',
      bg: '#F3E8FF',
      border: '#C084FC',
      shieldFill: '#9333EA',
      shieldStroke: '#6B21A8',
      shieldInner: '#C084FC',
    }),
  ]);

  const TIER_BY_ID = new Map();
  LEAGUE_TIERS.forEach((tier) => {
    TIER_BY_ID.set(tier.id, tier);
    TIER_BY_ID.set(tier.slug, tier);
  });

  function normalizeTierId(raw) {
    if (raw && typeof raw === 'object') {
      raw = raw.id || raw.slug || raw.leagueTier || raw.name || raw.label || 'bronze';
    }
    const s = String(raw || 'bronze').toLowerCase().trim();
    if (s.includes('zenit') || s.includes('zenith')) return 'zenith';
    if (s.includes('berlian') || s.includes('diamond')) return 'diamond';
    if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
    if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
    if (s.includes('emas') || s.includes('gold')) return 'gold';
    if (s.includes('perak') || s.includes('silver')) return 'silver';
    return 'bronze';
  }

  function getTierById(idOrSlug) {
    const norm = normalizeTierId(idOrSlug);
    return TIER_BY_ID.get(norm) || LEAGUE_TIERS[0];
  }

  function localizeTierName(tier) {
    if (!tier) return 'Liga Perunggu';
    if (EK.i18n && typeof EK.i18n.localizeLeague === 'function') {
      return EK.i18n.localizeLeague(tier.id, tier.name);
    }
    return tier.name;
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

  function getCurrentSeasonInfo(nowInput, configOverride) {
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

  function parseSeasonMetaFromId(seasonId) {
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

  const MAX_TIER_LABEL = 'Kasta Tertinggi Tercapai';

  function getTierBySeasonXp(seasonXp) {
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

    const locName = localizeTierName(cur);
    const locNext = next
      ? { ...next, name: localizeTierName(next), label: localizeTierName(next) }
      : null;
    const locReset = { ...resetTarget, name: localizeTierName(resetTarget), label: localizeTierName(resetTarget) };

    return {
      ...cur,
      minXp: cur.minXP,
      maxXp: cur.maxXP,
      nextMinXp: cur.nextMinXP,
      name: locName,
      label: locName,
      xp: safeXp,
      seasonXp: safeXp,
      nextTier: locNext,
      resetToTier: locReset,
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

  function getSeasonTierProgress(currentXp) {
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
      // Aliases for ergonomic consumption in UI cards
      pct: info.progressPct,
      remaining: info.remainingXp,
      maxTier: info.isMaxTier,
    };
  }

  function getSoftResetTarget(tierOrXp) {
    const fromTier = typeof tierOrXp === 'number'
      ? getTierBySeasonXp(tierOrXp)
      : getTierById(tierOrXp);
    const toTier = getTierById(fromTier.resetToId);
    return {
      fromTier,
      toTier: { ...toTier, name: localizeTierName(toTier), label: localizeTierName(toTier) },
      resetStartXp: Number(fromTier.resetStartXp) || 0,
    };
  }

  function normalizeHistoryEntry(entry) {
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

  function mergeSeasonHistories(localList, remoteList, maxItems = SEASON_CONFIG.maxHistory) {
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

  function evaluateSeasonRollover(state, nowInput, configOverride) {
    const cfg = configOverride ? { ...SEASON_CONFIG, ...configOverride } : SEASON_CONFIG;
    const nowMs = toNowMs(nowInput);
    const currentSeason = getCurrentSeasonInfo(nowMs, cfg);
    const userObj = (state && state.user && typeof state.user === 'object') ? state.user : {};
    const existingTotalXp = Math.max(0, Math.floor(Number(userObj.xp_total ?? userObj.xp) || 0));
    const rawSeason = (state && state.season && typeof state.season === 'object') ? state.season : null;
    const prevId = rawSeason && typeof rawSeason.currentId === 'string' ? rawSeason.currentId.trim() : '';

    // Safe migration for legacy accounts that do not yet have season metadata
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

    // Total XP and permanent level are intentionally preserved during season rollover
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

  function formatSeasonCountdown(seasonInfo, labels = {}) {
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
    mergeSeasonHistories,
    evaluateSeasonRollover,
    formatSeasonCountdown,
  };

  EK.seasonEngine = seasonEngine;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = seasonEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
