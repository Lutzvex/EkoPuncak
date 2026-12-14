// Pure Sync, Offline-Merge, Per-User Storage Isolation & Anti-Duplication XP Engine
import { evaluateSeasonRollover, getTierBySeasonXp } from '../core/season-engine.js';
import {
  SCHEMA_VERSION,
  STEP_TYPES,
  normalizeMountainProgress,
  applyMountainStepCompletion,
  recordMountainStepCompletion,
} from '../data/mountain-chapter-config.js';

export {
  SCHEMA_VERSION,
  normalizeMountainProgress,
  applyMountainStepCompletion,
  recordMountainStepCompletion,
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const PROGRESS_STORAGE_PREFIX = 'ekopuncak_progress_';
export const LEGACY_STATE_KEY = 'ekopuncak_mobile_state_v1';
export const LEGACY_USER_STATE_PREFIX = 'ekopuncak_mobile_state_';
export const CHAT_STORAGE_PREFIX = 'ekopuncak_chats_';
export const LEGACY_CHAT_KEY = 'ekopuncak_mobile_chats_v1';
export const LEGACY_USER_CHAT_PREFIX = 'ekopuncak_mobile_chats_';

export function getUserProgressStorageKey(userId) {
  const clean = String(userId || '').trim();
  return clean ? `${PROGRESS_STORAGE_PREFIX}${clean}` : '';
}

export function getLegacyUserStateKey(userId) {
  const clean = String(userId || '').trim();
  return clean ? `${LEGACY_USER_STATE_PREFIX}${clean}` : '';
}

export function getUserChatStorageKey(userId) {
  const clean = String(userId || '').trim();
  return clean ? `${CHAT_STORAGE_PREFIX}${clean}` : '';
}

export function getLegacyUserChatKey(userId) {
  const clean = String(userId || '').trim();
  return clean ? `${LEGACY_USER_CHAT_PREFIX}${clean}` : '';
}

export function isStateOwnedByUser(stateObj, expectedUserId) {
  const exp = String(expectedUserId || '').trim();
  if (!exp || !stateObj || typeof stateObj !== 'object') return false;
  const owner = String(stateObj?.user?.id || '').trim();
  return Boolean(owner && owner === exp);
}

export function mergeXpHistory(localHist, remoteHist, maxDays = 120) {
  const out = {};
  const put = (bag) => {
    if (!bag || typeof bag !== 'object') return;
    Object.entries(bag).forEach(([iso, raw]) => {
      const cleanIso = String(iso || '').trim().slice(0, 10);
      if (!ISO_DATE_RE.test(cleanIso)) return;
      const val = Math.max(0, Math.round(Number(raw) || 0));
      if (val <= 0) return;
      out[cleanIso] = Math.max(Number(out[cleanIso]) || 0, val);
    });
  };
  put(localHist);
  put(remoteHist);
  const keys = Object.keys(out).sort();
  if (keys.length <= maxDays) return out;
  const pruned = {};
  keys.slice(-maxDays).forEach((k) => {
    pruned[k] = out[k];
  });
  return pruned;
}

export function recordXpInCounters(prevCounters = {}, gainInput = 0, todayWib = '') {
  const prev = prevCounters && typeof prevCounters === 'object' ? prevCounters : {};
  const gain = Math.max(0, Math.round(Number(gainInput) || 0));
  const cleanToday = ISO_DATE_RE.test(String(todayWib || '')) ? String(todayWib) : (prev.day || '');
  const isSameDay = Boolean(cleanToday && prev.day === cleanToday);
  const nextXpToday = (isSameDay ? Math.max(0, Math.round(Number(prev.xpToday) || 0)) : 0) + gain;
  const nextHistory = mergeXpHistory(prev.xpHistory, null);
  if (cleanToday && nextXpToday > 0) {
    nextHistory[cleanToday] = Math.max(Number(nextHistory[cleanToday]) || 0, nextXpToday);
  }
  return {
    ...prev,
    day: cleanToday || prev.day || '',
    xpToday: nextXpToday,
    xpHistory: nextHistory,
  };
}

export function mergeDailyCounters(localCounters, remoteCounters, todayWib = '', extraCloudXpToday = 0) {
  const l = localCounters && typeof localCounters === 'object' ? localCounters : {};
  const r = remoteCounters && typeof remoteCounters === 'object' ? remoteCounters : {};
  const cleanToday = ISO_DATE_RE.test(String(todayWib || '')) ? String(todayWib) : '';
  const lDay = String(l.day || '').trim().slice(0, 10);
  const rDay = String(r.day || '').trim().slice(0, 10);
  const lIsToday = Boolean(cleanToday && lDay === cleanToday);
  const rIsToday = Boolean(cleanToday && rDay === cleanToday);

  const histSeedL = { ...(l.xpHistory && typeof l.xpHistory === 'object' ? l.xpHistory : {}) };
  if (ISO_DATE_RE.test(lDay) && Number(l.xpToday) > 0) {
    histSeedL[lDay] = Math.max(Number(histSeedL[lDay]) || 0, Math.round(Number(l.xpToday) || 0));
  }
  const histSeedR = { ...(r.xpHistory && typeof r.xpHistory === 'object' ? r.xpHistory : {}) };
  if (ISO_DATE_RE.test(rDay) && Number(r.xpToday) > 0) {
    histSeedR[rDay] = Math.max(Number(histSeedR[rDay]) || 0, Math.round(Number(r.xpToday) || 0));
  }
  const xpHistory = mergeXpHistory(histSeedL, histSeedR);

  const dailyKeys = [
    'xpToday',
    'posDay',
    'posAcc80Day',
    'quizDay',
    'videoDay',
    'pdfDay',
    'hotsCorrectDay',
    'hotsStreakDay',
  ];
  const merged = {
    day: cleanToday || (lDay >= rDay ? lDay : rDay),
    week: String(l.week || '') >= String(r.week || '') ? (l.week || r.week || '') : (r.week || l.week || ''),
    perfectScoreCount: Math.max(Number(l.perfectScoreCount) || 0, Number(r.perfectScoreCount) || 0),
    xpHistory,
  };

  dailyKeys.forEach((k) => {
    const lv = lIsToday ? Math.max(0, Number(l[k]) || 0) : 0;
    const rv = rIsToday ? Math.max(0, Number(r[k]) || 0) : 0;
    merged[k] = Math.max(lv, rv);
  });

  if (cleanToday) {
    const cloudTodayBonus = Math.max(0, Math.round(Number(extraCloudXpToday) || 0));
    const histToday = Math.max(0, Math.round(Number(xpHistory[cleanToday]) || 0));
    merged.xpToday = Math.max(merged.xpToday, cloudTodayBonus, histToday);
    if (merged.xpToday > 0) {
      merged.xpHistory[cleanToday] = Math.max(Number(merged.xpHistory[cleanToday]) || 0, merged.xpToday);
    }
  }

  const lWeek = String(l.week || '');
  const rWeek = String(r.week || '');
  const activeWeek = merged.week;
  const weeklyKeys = ['hotsWeek', 'summitWeek', 'videoWeek', 'battleWeek', 'tutorWeek'];
  weeklyKeys.forEach((k) => {
    const lv = !activeWeek || !lWeek || lWeek === activeWeek ? Math.max(0, Number(l[k]) || 0) : 0;
    const rv = !activeWeek || !rWeek || rWeek === activeWeek ? Math.max(0, Number(r[k]) || 0) : 0;
    merged[k] = Math.max(lv, rv);
  });

  return merged;
}

export function mergeQuestionAttempts(localBag, remoteBag) {
  const out = {};
  const putOne = (subCode, qKey, inc) => {
    const sc = String(subCode || '').trim();
    const k = String(qKey || '').trim();
    if (!sc || !k || !inc || typeof inc !== 'object') return;
    if (!out[sc]) out[sc] = {};
    const prev = out[sc][k];
    const incTs = Number(inc.ts) || 0;
    const prevTs = Number(prev?.ts) || 0;
    const hasIncSel = inc.selected !== null && inc.selected !== undefined;
    const hasPrevSel = prev && prev.selected !== null && prev.selected !== undefined;
    const useInc = !prev || (hasIncSel && !hasPrevSel) || incTs >= prevTs;
    const chosen = useInc ? inc : prev;
    const fallback = useInc ? prev : inc;
    const resolvedSelected =
      chosen.selected !== null && chosen.selected !== undefined
        ? Number(chosen.selected)
        : fallback && fallback.selected !== null && fallback.selected !== undefined
          ? Number(fallback.selected)
          : null;
    const resolvedPayload =
      chosen.answerPayload !== undefined && chosen.answerPayload !== null
        ? chosen.answerPayload
        : fallback && fallback.answerPayload !== undefined && fallback.answerPayload !== null
          ? fallback.answerPayload
          : resolvedSelected;
    out[sc][k] = {
      selected: resolvedSelected,
      answerPayload: resolvedPayload,
      isCorrect: Boolean(chosen.isCorrect),
      flagged: Boolean(chosen.flagged),
      xpAwarded: Boolean(prev?.xpAwarded || inc.xpAwarded || prev?.isCorrect || inc.isCorrect),
      mode: chosen.mode || fallback?.mode || 'latihan',
      ts: Math.max(prevTs, incTs) || Date.now(),
    };
  };

  const ingest = (bag) => {
    if (!bag || typeof bag !== 'object') return;
    Object.entries(bag).forEach(([sc, qMap]) => {
      if (!qMap || typeof qMap !== 'object') return;
      Object.entries(qMap).forEach(([qk, entry]) => putOne(sc, qk, entry));
    });
  };
  ingest(localBag);
  ingest(remoteBag);
  return out;
}

export function mergeClaimedQuests(localMap, remoteMap) {
  const out = {};
  const ingest = (m) => {
    if (!m || typeof m !== 'object') return;
    Object.entries(m).forEach(([k, v]) => {
      if (k && v) out[k] = true;
    });
  };
  ingest(localMap);
  ingest(remoteMap);
  return out;
}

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
    if (k === 'unlockedRewards' || k === 'seenStories' || k === 'mountains' || k === 'schemaVersion') return;
    if (v && typeof v === 'object' && ('completedPos' in v || 'stars' in v || 'posStars' in v || 'chapters' in v)) {
      flat[k] = v;
    }
  });
  return flat;
}

export function mergeMountainChapters(aChapters, bChapters) {
  const ac = aChapters && typeof aChapters === 'object' ? aChapters : {};
  const bc = bChapters && typeof bChapters === 'object' ? bChapters : {};
  const posKeys = new Set([...Object.keys(ac), ...Object.keys(bc)]);
  const merged = {};
  posKeys.forEach((posKey) => {
    const ca = ac[posKey] && typeof ac[posKey] === 'object' ? ac[posKey] : {};
    const cb = bc[posKey] && typeof bc[posKey] === 'object' ? bc[posKey] : {};
    const completedSteps = Array.from(
      new Set(
        [
          ...(Array.isArray(ca.completedSteps) ? ca.completedSteps : []),
          ...(Array.isArray(cb.completedSteps) ? cb.completedSteps : []),
        ]
          .map((s) => String(s || '').trim())
          .filter(Boolean)
      )
    );
    const stepStars = {};
    Object.entries(ca.stepStars || {}).forEach(([sk, sv]) => {
      stepStars[sk] = Math.max(Number(stepStars[sk]) || 0, Number(sv) || 0);
    });
    Object.entries(cb.stepStars || {}).forEach(([sk, sv]) => {
      stepStars[sk] = Math.max(Number(stepStars[sk]) || 0, Number(sv) || 0);
    });
    const stepAccuracy = {};
    Object.entries(ca.stepAccuracy || {}).forEach(([sk, sv]) => {
      stepAccuracy[sk] = Math.max(Number(stepAccuracy[sk]) || 0, Number(sv) || 0);
    });
    Object.entries(cb.stepAccuracy || {}).forEach(([sk, sv]) => {
      stepAccuracy[sk] = Math.max(Number(stepAccuracy[sk]) || 0, Number(sv) || 0);
    });
    merged[posKey] = {
      completedSteps,
      stepStars,
      stepAccuracy,
      chestClaimed: Boolean(ca.chestClaimed || cb.chestClaimed),
      jumped: Boolean(ca.jumped || cb.jumped),
      updatedAt: Math.max(Number(ca.updatedAt) || 0, Number(cb.updatedAt) || 0),
    };
  });
  return merged;
}

export function countExpeditionChapterSteps(prog) {
  const mtns = extractMountainsBag(prog);
  let total = 0;
  Object.values(mtns).forEach((m) => {
    if (!m || typeof m !== 'object' || !m.chapters || typeof m.chapters !== 'object') return;
    Object.values(m.chapters).forEach((ch) => {
      if (ch && Array.isArray(ch.completedSteps)) total += ch.completedSteps.length;
    });
  });
  return total;
}

export function mergeExpeditionProgress(localProg, cloudProg) {
  const a = localProg && typeof localProg === 'object' ? localProg : {};
  const b = cloudProg && typeof cloudProg === 'object' ? cloudProg : {};
  const aMtns = extractMountainsBag(a);
  const bMtns = extractMountainsBag(b);
  const allMtnIds = new Set([...Object.keys(aMtns), ...Object.keys(bMtns)]);
  const mergedMtns = {};

  allMtnIds.forEach((mid) => {
    const am = aMtns[mid] && typeof aMtns[mid] === 'object' ? aMtns[mid] : null;
    const bm = bMtns[mid] && typeof bMtns[mid] === 'object' ? bMtns[mid] : null;
    if (!am && !bm) return;
    const left = am || {};
    const right = bm || {};
    const posStars = { ...(left.posStars || {}) };
    Object.entries(right.posStars || {}).forEach(([k, v]) => {
      posStars[k] = Math.max(Number(posStars[k]) || 0, Number(v) || 0);
    });
    const posAccuracy = { ...(left.posAccuracy || {}) };
    Object.entries(right.posAccuracy || {}).forEach(([k, v]) => {
      posAccuracy[k] = Math.max(Number(posAccuracy[k]) || 0, Number(v) || 0);
    });
    const bestTime =
      left.bestTimeMs && right.bestTimeMs
        ? Math.min(Number(left.bestTimeMs), Number(right.bestTimeMs))
        : Number(left.bestTimeMs || right.bestTimeMs) || null;
    const chapters = mergeMountainChapters(left.chapters, right.chapters);
    mergedMtns[mid] = {
      completedPos: Math.max(Number(left.completedPos) || 0, Number(right.completedPos) || 0),
      posStars,
      posAccuracy,
      stars: Math.max(Number(left.stars) || 0, Number(right.stars) || 0),
      conqueredAt: left.conqueredAt || right.conqueredAt || null,
      bestTimeMs: bestTime,
      endlessWave: Math.max(Number(left.endlessWave) || 0, Number(right.endlessWave) || 0),
      rewardClaimed: Boolean(left.rewardClaimed || right.rewardClaimed),
      chapters,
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
  const schemaVersion = Math.max(SCHEMA_VERSION, Number(a.schemaVersion) || 0, Number(b.schemaVersion) || 0);
  return { schemaVersion, mountains: mergedMtns, unlockedRewards: rewards, seenStories };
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
        ? { ...mtns[mid], chapters: { ...(mtns[mid].chapters || {}) } }
        : {
            completedPos: 0,
            posStars: {},
            posAccuracy: {},
            stars: 0,
            conqueredAt: null,
            bestTimeMs: null,
            endlessWave: 0,
            rewardClaimed: false,
            chapters: {},
          };
    cur.completedPos = Math.max(Number(cur.completedPos) || 0, posNum);
    cur.posStars = {
      ...(cur.posStars || {}),
      [String(posNum)]: Math.max(Number(cur.posStars?.[String(posNum)]) || 0, 1),
    };
    const posKey = String(posNum);
    const prevCh = cur.chapters[posKey] && typeof cur.chapters[posKey] === 'object' ? cur.chapters[posKey] : null;
    if (prevCh) {
      cur.chapters[posKey] = {
        ...prevCh,
        completedSteps: Array.from(new Set([...STEP_TYPES, ...(Array.isArray(prevCh.completedSteps) ? prevCh.completedSteps : [])])),
      };
    }
    mtns[mid] = cur;
  });
  return { ...base, schemaVersion: Math.max(SCHEMA_VERSION, Number(base.schemaVersion) || 0), mountains: mtns };
}

function stableSortedEntries(obj) {
  if (!obj || typeof obj !== 'object') return [];
  return Object.keys(obj)
    .sort()
    .map((k) => [k, obj[k]]);
}

/**
 * Deterministic timestamp-independent fingerprint of user progress.
 * Used for anti-echo Realtime guards and avoiding redundant cloud writes / React re-renders.
 */
export function computeProgressDigest(stateObj) {
  if (!stateObj || typeof stateObj !== 'object') return '';
  const usr = stateObj.user && typeof stateObj.user === 'object' ? stateObj.user : {};
  const expMtns = extractMountainsBag(stateObj.mountainExpeditionProgress);
  const normMtns = Object.keys(expMtns)
    .sort()
    .map((mid) => {
      const m = expMtns[mid] || {};
      const chNorm = Object.keys(m.chapters || {})
        .sort()
        .map((pk) => {
          const ch = m.chapters[pk] || {};
          return [
            pk,
            Array.isArray(ch.completedSteps) ? [...new Set(ch.completedSteps)].sort() : [],
            stableSortedEntries(ch.stepStars),
            stableSortedEntries(ch.stepAccuracy),
            Boolean(ch.chestClaimed),
            Boolean(ch.jumped),
          ];
        });
      return [
        mid,
        Number(m.completedPos) || 0,
        Number(m.stars) || 0,
        Number(m.bestTimeMs) || 0,
        Number(m.endlessWave) || 0,
        Boolean(m.rewardClaimed),
        stableSortedEntries(m.posStars),
        stableSortedEntries(m.posAccuracy),
        chNorm,
      ];
    });

  const qaNorm = Object.keys(stateObj.questionAttempts || {})
    .sort()
    .map((sc) => {
      const qMap = stateObj.questionAttempts[sc] || {};
      return [
        sc,
        Object.keys(qMap)
          .sort()
          .map((qk) => {
            const e = qMap[qk] || {};
            return [
              qk,
              e.selected !== undefined && e.selected !== null ? Number(e.selected) : null,
              Boolean(e.isCorrect),
              Boolean(e.flagged),
              Boolean(e.xpAwarded),
            ];
          }),
      ];
    });

  const subResNorm = Object.keys(stateObj.subchapterResults || {})
    .sort()
    .map((sc) => {
      const r = stateObj.subchapterResults[sc] || {};
      return [sc, Number(r.bestScorePercent) || 0, Number(r.scorePercent) || 0, Number(r.correctCount) || 0];
    });

  const legacyMtn = ['mikro', 'makro', 'akuntansi'].map((tid) => {
    const t = stateObj.mountain?.[tid] || {};
    return [tid, Number(t.pos) || 0, Number(t.summits) || 0, Number(t.best) || 0];
  });

  const counters = stateObj.counters && typeof stateObj.counters === 'object' ? stateObj.counters : {};
  const payload = {
    uid: String(usr.id || '').trim(),
    name: String(usr.name || '').trim(),
    school: String(usr.school || '').trim(),
    grade: Number(usr.kelas || stateObj.grade) || 11,
    xp: Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0),
    seasonId: String(stateObj.season?.currentId || usr.currentSeasonId || usr.current_season_id || ''),
    seasonXp: Math.max(0, Number(stateObj.season?.seasonXp ?? usr.seasonXp ?? usr.season_xp) || 0),
    streak: Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0),
    activeDates: Array.isArray(usr.active_dates) ? [...new Set(usr.active_dates)].sort() : [],
    dailyDay: String(counters.day || ''),
    xpToday: Number(counters.xpToday) || 0,
    xpHistory: stableSortedEntries(counters.xpHistory),
    posDay: Number(counters.posDay) || 0,
    quizDay: Number(counters.quizDay) || 0,
    mtns: normMtns,
    expRewards: Array.isArray(stateObj.mountainExpeditionProgress?.unlockedRewards)
      ? [...new Set(stateObj.mountainExpeditionProgress.unlockedRewards)].sort()
      : [],
    legacyMtn,
    qa: qaNorm,
    subRes: subResNorm,
    quests: Object.keys(stateObj.claimedQuests || {}).filter((k) => stateObj.claimedQuests[k]).sort(),
    videos: Array.isArray(stateObj.videosWatched) ? [...new Set(stateObj.videosWatched)].sort() : [],
    pdfs: Array.isArray(stateObj.pdfsRead) ? [...new Set(stateObj.pdfsRead)].sort() : [],
    badges: Array.isArray(stateObj.badges) ? [...new Set(stateObj.badges)].sort() : [],
    chapters: stableSortedEntries(stateObj.chapters),
    challenges: {
      sr: stableSortedEntries(stateObj.challenges?.speedrunBest),
      sd: stableSortedEntries(stateObj.challenges?.suddenDeathBest),
      bc: Object.keys(stateObj.challenges?.bossCleared || {}).sort(),
    },
    avatarUrl: String(usr.avatarUrl || usr.avatarImage || ''),
    border: String(usr.avatarConfig?.equipped_border || ''),
    badge: String(usr.avatarConfig?.equipped_badge || ''),
  };
  return JSON.stringify(payload);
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
      counters: recordXpInCounters(prev.counters, gain, today),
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
  const baseCounters = recordXpInCounters(prev.counters, xpGain, today);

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
        ...baseCounters,
        hotsWeek: (Number(prev.counters?.hotsWeek) || 0) + 1,
        hotsCorrectDay: (isSameDay ? Number(prev.counters?.hotsCorrectDay) || 0 : 0) + (nextEntry.isCorrect ? 1 : 0),
        hotsStreakDay: nextEntry.isCorrect ? prevStreak + 1 : 0,
      },
    },
  };
}
