// Pure Sync, Offline-Merge & Anti-Duplication XP Engine
import { evaluateSeasonRollover, getTierBySeasonXp } from '../core/season-engine.js';

export function applyXpGainToState(prev, gainInput = 0, nowInput) {
  const gain = Math.max(0, Math.floor(Number(gainInput) || 0));
  const prevUser = prev && prev.user && typeof prev.user === 'object' ? prev.user : {};
  const prevTotal = Math.max(0, Math.floor(Number(prevUser.xp_total ?? prevUser.xp) || 0));
  const working = {
    ...(prev || {}),
    user: {
      ...prevUser,
      xp: prevTotal,
      xp_total: prevTotal,
    },
    season: prev && prev.season && typeof prev.season === 'object' ? { ...prev.season } : null,
  };
  evaluateSeasonRollover(working, nowInput);

  const nextTotal = prevTotal + gain;
  const baseSeasonXp = Math.max(0, Math.floor(Number(working.season?.seasonXp) || 0));
  const nextSeasonXp = baseSeasonXp + gain;
  const tier = getTierBySeasonXp(nextSeasonXp);

  working.user.xp = nextTotal;
  working.user.xp_total = nextTotal;
  working.user.seasonXp = nextSeasonXp;
  working.user.season_xp = nextSeasonXp;
  working.user.currentSeasonId = working.season.currentId;
  working.user.current_season_id = working.season.currentId;
  working.user.leagueTier = tier.id;

  working.season = {
    ...working.season,
    seasonXp: nextSeasonXp,
    currentTierId: tier.id,
    updatedAt: new Date().toISOString(),
  };

  return {
    gain,
    nextTotal,
    nextSeasonXp,
    tier,
    user: working.user,
    season: working.season,
  };
}

export function extractMountainsBag(prog) {
  if (!prog || typeof prog !== 'object') return {};
  if (prog.mountains && typeof prog.mountains === 'object') return prog.mountains;
  const flat = {};
  Object.entries(prog).forEach(([k, v]) => {
    if (k === 'unlockedRewards' || k === 'seenStories' || k === 'mountains') return;
    if (v && typeof v === 'object' && ('completedPos' in v || 'stars' in v || 'posStars' in v)) {
      flat[k] = v;
    }
  });
  return flat;
}

export function mergeExpeditionProgress(localProg, cloudProg) {
  const a = localProg && typeof localProg === 'object' ? localProg : {};
  const b = cloudProg && typeof cloudProg === 'object' ? cloudProg : {};
  const aMtns = extractMountainsBag(a);
  const bMtns = extractMountainsBag(b);
  const mergedMtns = { ...aMtns };

  Object.entries(bMtns).forEach(([mid, bm]) => {
    if (!bm || typeof bm !== 'object') return;
    const am = mergedMtns[mid] && typeof mergedMtns[mid] === 'object' ? mergedMtns[mid] : {};
    const posStars = { ...(am.posStars || {}) };
    Object.entries(bm.posStars || {}).forEach(([k, v]) => {
      posStars[k] = Math.max(Number(posStars[k]) || 0, Number(v) || 0);
    });
    const posAccuracy = { ...(am.posAccuracy || {}) };
    Object.entries(bm.posAccuracy || {}).forEach(([k, v]) => {
      posAccuracy[k] = Math.max(Number(posAccuracy[k]) || 0, Number(v) || 0);
    });
    const bestTime =
      am.bestTimeMs && bm.bestTimeMs
        ? Math.min(Number(am.bestTimeMs), Number(bm.bestTimeMs))
        : Number(am.bestTimeMs || bm.bestTimeMs) || null;
    mergedMtns[mid] = {
      completedPos: Math.max(Number(am.completedPos) || 0, Number(bm.completedPos) || 0),
      posStars,
      posAccuracy,
      stars: Math.max(Number(am.stars) || 0, Number(bm.stars) || 0),
      conqueredAt: am.conqueredAt || bm.conqueredAt || null,
      bestTimeMs: bestTime,
      endlessWave: Math.max(Number(am.endlessWave) || 0, Number(bm.endlessWave) || 0),
      rewardClaimed: Boolean(am.rewardClaimed || bm.rewardClaimed),
    };
  });

  const rewards = Array.from(
    new Set([
      ...(Array.isArray(a.unlockedRewards) ? a.unlockedRewards : []),
      ...(Array.isArray(b.unlockedRewards) ? b.unlockedRewards : []),
    ])
  );
  const aSeen = a.seenStories && typeof a.seenStories === 'object' ? a.seenStories : {};
  const bSeen = b.seenStories && typeof b.seenStories === 'object' ? b.seenStories : {};
  const seenStories = {
    levels: Array.from(
      new Set([
        ...(Array.isArray(aSeen.levels) ? aSeen.levels : []),
        ...(Array.isArray(bSeen.levels) ? bSeen.levels : []),
      ])
    ),
    summits: Array.from(
      new Set([
        ...(Array.isArray(aSeen.summits) ? aSeen.summits : []),
        ...(Array.isArray(bSeen.summits) ? bSeen.summits : []),
      ])
    ),
  };
  return { mountains: mergedMtns, unlockedRewards: rewards, seenStories };
}

export function applyCompletedPostsToExpedition(expProg, completedPosts = []) {
  const base = mergeExpeditionProgress(expProg, null);
  if (!Array.isArray(completedPosts) || !completedPosts.length) return base;
  const mtns = { ...(base.mountains || {}) };
  completedPosts.forEach((tok) => {
    const parts = String(tok || '').split(':');
    if (parts.length !== 2) return;
    const mid = parts[0].trim();
    const posNum = Number(parts[1]) || 0;
    if (!mid || posNum < 1) return;
    const cur =
      mtns[mid] && typeof mtns[mid] === 'object'
        ? { ...mtns[mid] }
        : {
            completedPos: 0,
            posStars: {},
            posAccuracy: {},
            stars: 0,
            conqueredAt: null,
            bestTimeMs: null,
            endlessWave: 0,
            rewardClaimed: false,
          };
    cur.completedPos = Math.max(Number(cur.completedPos) || 0, posNum);
    cur.posStars = {
      ...(cur.posStars || {}),
      [String(posNum)]: Math.max(Number(cur.posStars?.[String(posNum)]) || 0, 1),
    };
    mtns[mid] = cur;
  });
  return { ...base, mountains: mtns };
}

/**
 * In-flight / cooldown deduplication lock untuk mencegah XP ganda akibat
 * double-click cepat pada Selesai Pos, Klaim Hadiah, dan Kirim Jawaban.
 */
export function createActionLock(defaultCooldownMs = 2000) {
  const locks = new Map();
  return {
    tryAcquire(key, cooldownMs = defaultCooldownMs, nowMs = Date.now()) {
      const k = String(key || '');
      if (!k) return true;
      const until = locks.get(k) || 0;
      if (nowMs < until) return false;
      locks.set(k, nowMs + Math.max(250, Number(cooldownMs) || defaultCooldownMs));
      if (locks.size > 200) {
        for (const [lk, exp] of locks.entries()) {
          if (exp <= nowMs) locks.delete(lk);
        }
      }
      return true;
    },
    isLocked(key, nowMs = Date.now()) {
      return nowMs < (locks.get(String(key || '')) || 0);
    },
    release(key) {
      locks.delete(String(key || ''));
    },
    reset() {
      locks.clear();
    },
  };
}

// Reducer idempoten untuk Klaim Hadiah Misi:
export function applyClaimQuestIdempotent(prev, { keys = [], xpReward = 50, today }) {
  if (!prev || !prev.user || !Array.isArray(keys) || !keys.length) {
    return { changed: false, xpGain: 0, nextState: prev };
  }
  const curMap = prev.claimedQuests && typeof prev.claimedQuests === 'object' ? prev.claimedQuests : {};
  if (keys.some((k) => Boolean(curMap[k]))) {
    return { changed: false, xpGain: 0, nextState: prev };
  }
  const gain = Math.max(0, Number(xpReward) || 0);
  const xpApplied = applyXpGainToState(prev, gain);
  const isSameDay = prev.counters?.day === today;
  const nextClaimed = { ...curMap };
  keys.forEach((k) => {
    nextClaimed[k] = true;
  });
  return {
    changed: true,
    xpGain: gain,
    nextState: {
      ...prev,
      claimedQuests: nextClaimed,
      season: xpApplied.season,
      user: xpApplied.user,
      counters: {
        ...(prev.counters || {}),
        day: today,
        xpToday: (isSameDay ? Number(prev.counters?.xpToday) || 0 : 0) + gain,
      },
    },
  };
}

// Reducer idempoten untuk Kirim Jawaban Bank Soal HOTS:
export function applyQuestionAttemptIdempotent(
  prev,
  { subchapterCode, questionIndex, selectedOption, answerPayload = null, isCorrect, mode = 'latihan', nowMs = Date.now(), today }
) {
  if (!prev || !prev.user || !subchapterCode || !questionIndex || selectedOption === null || selectedOption === undefined) {
    return { xpGain: 0, entry: null, nextState: prev };
  }
  const key = String(questionIndex);
  const prevBag = prev.questionAttempts && typeof prev.questionAttempts === 'object' ? prev.questionAttempts : {};
  const prevSub = prevBag[subchapterCode] && typeof prevBag[subchapterCode] === 'object' ? prevBag[subchapterCode] : {};
  const prevEntry = prevSub[key];

  const xpGain = Boolean(isCorrect) && !prevEntry?.xpAwarded ? 15 : 0;
  const nextEntry = {
    selected: Number(selectedOption),
    answerPayload: answerPayload !== undefined && answerPayload !== null ? answerPayload : Number(selectedOption),
    isCorrect: Boolean(isCorrect),
    flagged: Boolean(prevEntry?.flagged),
    xpAwarded: Boolean(prevEntry?.xpAwarded || isCorrect),
    mode,
    ts: nowMs,
  };

  const xpApplied = applyXpGainToState(prev, xpGain, nowMs);
  const isSameDay = prev.counters?.day === today;
  const prevStreak = isSameDay ? Number(prev.counters?.hotsStreakDay) || 0 : 0;

  return {
    xpGain,
    entry: nextEntry,
    nextState: {
      ...prev,
      questionAttempts: {
        ...prevBag,
        [subchapterCode]: { ...prevSub, [key]: nextEntry },
      },
      season: xpApplied.season,
      user: xpApplied.user,
      counters: {
        ...(prev.counters || {}),
        day: today,
        xpToday: (isSameDay ? Number(prev.counters?.xpToday) || 0 : 0) + xpGain,
        hotsWeek: (Number(prev.counters?.hotsWeek) || 0) + 1,
        hotsCorrectDay: (isSameDay ? Number(prev.counters?.hotsCorrectDay) || 0 : 0) + (nextEntry.isCorrect ? 1 : 0),
        hotsStreakDay: nextEntry.isCorrect ? prevStreak + 1 : 0,
      },
    },
  };
}
