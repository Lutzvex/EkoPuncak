// Pure Sync, Offline-Merge, Per-User Storage Isolation, Device Prefs Lock & Anti-Duplication XP Engine
import { SEASON_CONFIG, evaluateSeasonRollover, getCurrentSeasonInfo, getTierBySeasonXp, mergeSeasonHistories } from '../core/season-engine.js';
import {
  EXPEDITION_SCHEMA_VERSION,
  ISOLATED_PROGRESS_SCOPE,
  LEGACY_MOUNTAIN_IDS,
  MOUNTAINS,
  MOUNTAIN_BY_ID,
  calcStars,
  hasAuthenticMountainPlayEvidence,
  isLegacyMountainId,
  reconcileMountainEntry,
  sanitizeExpeditionProgress,
} from '../data/mountains-expedition.js';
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

// Single canonical local-device AsyncStorage key for device-locked preferences (anti-revert across cold start & cloud sync)
export const DEVICE_PREFS_STORAGE_KEY = 'ekopuncak_device_prefs_v1';
export const LEGACY_THEME_STORAGE_KEY = 'ekopuncak_theme_mode';
export const LEGACY_A11Y_STORAGE_KEY = 'ekopuncak_accessibility';

export const DEFAULT_DEVICE_PREFS = Object.freeze({
  theme_mode: 'light',
  language_code: 'id',
  notifications: Object.freeze({
    dailyStreak: true,
    reminderTime: '19:30',
    dailyQuests: true,
    studyRoomInvites: true,
    weeklyLeagueReport: true,
  }),
  accessibility: Object.freeze({
    textSize: 'normal',
    highContrast: false,
    reduceMotion: false,
  }),
  sound: true,
  haptics: true,
  expeditionSfx: true,
  expeditionBgm: true,
});

const VALID_THEME_MODES = new Set(['light', 'dark', 'system']);
const VALID_TEXT_SIZES = new Set(['normal', 'large', 'xlarge']);
const DEVICE_PREF_TOP_KEYS = new Set([
  'theme_mode',
  'language',
  'language_code',
  'notifications',
  'accessibility',
  'sound',
  'haptics',
  'expeditionSfx',
  'expeditionBgm',
]);

export function safeParseJsonObject(raw) {
  if (!raw) return null;
  if (typeof raw === 'object' && !Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed || (trimmed[0] !== '{' && trimmed[0] !== '"')) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') return safeParseJsonObject(parsed);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  return null;
}

export function safeParseJsonArray(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed || (trimmed[0] !== '[' && trimmed[0] !== '"')) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'string') return safeParseJsonArray(parsed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  return [];
}

export function normalizeDevicePrefs(raw = {}, base = DEFAULT_DEVICE_PREFS) {
  const b = base && typeof base === 'object' ? base : DEFAULT_DEVICE_PREFS;
  const r = safeParseJsonObject(raw) || {};
  const bNotif = (b.notifications && typeof b.notifications === 'object') ? b.notifications : DEFAULT_DEVICE_PREFS.notifications;
  const rNotif = safeParseJsonObject(r.notifications) || {};
  const bA11y = (b.accessibility && typeof b.accessibility === 'object') ? b.accessibility : DEFAULT_DEVICE_PREFS.accessibility;
  const rA11y = safeParseJsonObject(r.accessibility) || {};

  const rawTheme = typeof r.theme_mode === 'string' ? r.theme_mode.trim().toLowerCase() : '';
  const baseTheme = typeof b.theme_mode === 'string' ? b.theme_mode.trim().toLowerCase() : 'light';
  const theme_mode = VALID_THEME_MODES.has(rawTheme)
    ? rawTheme
    : VALID_THEME_MODES.has(baseTheme)
      ? baseTheme
      : 'light';

  const rawLang = String(r.language_code ?? r.language ?? b.language_code ?? b.language ?? 'id').trim().toLowerCase();
  const language_code = rawLang || 'id';

  const rawTextSize = typeof rA11y.textSize === 'string' ? rA11y.textSize.trim().toLowerCase() : '';
  const baseTextSize = typeof bA11y.textSize === 'string' ? bA11y.textSize.trim().toLowerCase() : 'normal';
  const textSize = VALID_TEXT_SIZES.has(rawTextSize)
    ? rawTextSize
    : VALID_TEXT_SIZES.has(baseTextSize)
      ? baseTextSize
      : 'normal';

  const rawRemTime = typeof rNotif.reminderTime === 'string' && rNotif.reminderTime.trim()
    ? rNotif.reminderTime.trim()
    : (typeof bNotif.reminderTime === 'string' && bNotif.reminderTime.trim() ? bNotif.reminderTime.trim() : '19:30');

  return {
    theme_mode,
    language_code,
    notifications: {
      dailyStreak: rNotif.dailyStreak !== undefined ? Boolean(rNotif.dailyStreak) : (bNotif.dailyStreak !== false),
      reminderTime: rawRemTime,
      dailyQuests: rNotif.dailyQuests !== undefined ? Boolean(rNotif.dailyQuests) : (bNotif.dailyQuests !== false),
      studyRoomInvites: rNotif.studyRoomInvites !== undefined ? Boolean(rNotif.studyRoomInvites) : (bNotif.studyRoomInvites !== false),
      weeklyLeagueReport: rNotif.weeklyLeagueReport !== undefined ? Boolean(rNotif.weeklyLeagueReport) : (bNotif.weeklyLeagueReport !== false),
    },
    accessibility: {
      textSize,
      highContrast: rA11y.highContrast !== undefined ? Boolean(rA11y.highContrast) : Boolean(bA11y.highContrast),
      reduceMotion: rA11y.reduceMotion !== undefined ? Boolean(rA11y.reduceMotion) : Boolean(bA11y.reduceMotion),
    },
    sound: r.sound !== undefined ? Boolean(r.sound) : (b.sound !== false),
    haptics: r.haptics !== undefined ? Boolean(r.haptics) : (b.haptics !== false),
    expeditionSfx: r.expeditionSfx !== undefined ? Boolean(r.expeditionSfx) : (b.expeditionSfx !== false),
    expeditionBgm: r.expeditionBgm !== undefined ? Boolean(r.expeditionBgm) : (b.expeditionBgm !== false),
  };
}

export function extractDevicePrefsPatch(patch = {}) {
  const src = safeParseJsonObject(patch) || {};
  const devicePatch = {};
  const accountPatch = {};
  let hasDeviceFields = false;
  let hasAccountFields = false;

  Object.entries(src).forEach(([k, v]) => {
    if (v === undefined) return;
    if (DEVICE_PREF_TOP_KEYS.has(k)) {
      hasDeviceFields = true;
      if (k === 'language') {
        if (devicePatch.language_code === undefined) devicePatch.language_code = v;
      } else {
        devicePatch[k] = v;
      }
    } else {
      hasAccountFields = true;
      accountPatch[k] = v;
    }
  });

  return { devicePatch, accountPatch, hasDeviceFields, hasAccountFields };
}

export function applyDevicePrefsOverStatePrefs(statePrefs = {}, devicePrefs = DEFAULT_DEVICE_PREFS) {
  const safeStatePrefs = safeParseJsonObject(statePrefs) || {};
  const dev = normalizeDevicePrefs(devicePrefs, DEFAULT_DEVICE_PREFS);
  return {
    ...safeStatePrefs,
    theme_mode: dev.theme_mode,
    language: dev.language_code,
    language_code: dev.language_code,
    notifications: {
      ...(safeParseJsonObject(safeStatePrefs.notifications) || {}),
      ...dev.notifications,
    },
    accessibility: {
      ...(safeParseJsonObject(safeStatePrefs.accessibility) || {}),
      ...dev.accessibility,
    },
    sound: dev.sound,
    haptics: dev.haptics,
    expeditionSfx: dev.expeditionSfx,
    expeditionBgm: dev.expeditionBgm,
  };
}

export async function readDevicePrefsAsync(storage, { legacyLangReader = null } = {}) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { prefs: normalizeDevicePrefs(DEFAULT_DEVICE_PREFS), exists: false };
  }
  try {
    const rawUnified = await storage.getItem(DEVICE_PREFS_STORAGE_KEY);
    const parsedUnified = safeParseJsonObject(rawUnified);
    if (parsedUnified && Object.keys(parsedUnified).length > 0) {
      return {
        prefs: normalizeDevicePrefs(parsedUnified, DEFAULT_DEVICE_PREFS),
        exists: true,
      };
    }
  } catch (e) {}

  // One-time transparent migration from legacy scattered keys into single DEVICE_PREFS_STORAGE_KEY
  try {
    const [legacyTheme, legacyA11yRaw, legacyLangRes] = await Promise.all([
      storage.getItem(LEGACY_THEME_STORAGE_KEY).catch(() => null),
      storage.getItem(LEGACY_A11Y_STORAGE_KEY).catch(() => null),
      typeof legacyLangReader === 'function'
        ? Promise.resolve(legacyLangReader()).catch(() => null)
        : Promise.resolve(null),
    ]);
    const legacyA11y = safeParseJsonObject(legacyA11yRaw);
    const migratedPatch = {};
    let hadLegacy = false;

    if (legacyTheme && VALID_THEME_MODES.has(String(legacyTheme).trim().toLowerCase())) {
      migratedPatch.theme_mode = String(legacyTheme).trim().toLowerCase();
      hadLegacy = true;
    }
    if (legacyA11y && Object.keys(legacyA11y).length > 0) {
      migratedPatch.accessibility = legacyA11y;
      hadLegacy = true;
    }
    if (legacyLangRes && legacyLangRes.explicit && legacyLangRes.code) {
      migratedPatch.language_code = String(legacyLangRes.code).trim().toLowerCase();
      hadLegacy = true;
    }

    const normalized = normalizeDevicePrefs(migratedPatch, DEFAULT_DEVICE_PREFS);
    if (hadLegacy && typeof storage.setItem === 'function') {
      await storage.setItem(DEVICE_PREFS_STORAGE_KEY, JSON.stringify(normalized)).catch(() => {});
    }
    return { prefs: normalized, exists: hadLegacy };
  } catch (e) {
    return { prefs: normalizeDevicePrefs(DEFAULT_DEVICE_PREFS), exists: false };
  }
}

export async function writeDevicePrefsPatchAsync(storage, patch = {}, currentFallback = null) {
  let base = normalizeDevicePrefs(currentFallback || DEFAULT_DEVICE_PREFS, DEFAULT_DEVICE_PREFS);
  if (storage && typeof storage.getItem === 'function') {
    try {
      const existingRaw = await storage.getItem(DEVICE_PREFS_STORAGE_KEY);
      const existingObj = safeParseJsonObject(existingRaw);
      if (existingObj) {
        base = normalizeDevicePrefs(existingObj, base);
      }
    } catch (e) {}
  }

  const next = normalizeDevicePrefs(patch, base);
  if (storage && typeof storage.setItem === 'function') {
    try {
      await storage.setItem(DEVICE_PREFS_STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
  }
  return next;
}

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

function normalizeRawMountainEntry(raw) {
  const obj = safeParseJsonObject(raw);
  if (!obj) return null;
  const posStars = safeParseJsonObject(obj.posStars ?? obj.pos_stars) || {};
  const posAccuracy = safeParseJsonObject(obj.posAccuracy ?? obj.pos_accuracy) || {};
  const chapters = safeParseJsonObject(obj.chapters) || {};
  const rawCompletedPos = Math.max(
    Number(obj.completedPos) || 0,
    Number(obj.completed_pos) || 0,
    Number(obj.best_pos) || 0,
    Number(obj.current_pos) || 0,
    Number(obj.pos) || 0
  );
  const rawStars = Math.max(Number(obj.stars) || 0, Number(obj.star) || 0);
  const bestTimeMs =
    Number(obj.bestTimeMs ?? obj.best_time_ms) > 0
      ? Number(obj.bestTimeMs ?? obj.best_time_ms)
      : Number(obj.best_time_sec) > 0
        ? Math.round(Number(obj.best_time_sec) * 1000)
        : null;
  const conqueredFlag = Boolean(
    obj.conqueredAt ||
    obj.conquered_at ||
    obj.conquered === true ||
    obj.completed === true ||
    obj.summit_reached === true ||
    Number(obj.summits) > 0 ||
    obj.rewardClaimed === true ||
    obj.reward_claimed === true
  );
  return {
    completedPos: rawCompletedPos,
    posStars,
    posAccuracy,
    stars: rawStars,
    conqueredAt: obj.conqueredAt || obj.conquered_at || null,
    bestTimeMs,
    endlessWave: Math.max(Number(obj.endlessWave ?? obj.endless_wave) || 0, 0),
    rewardClaimed: Boolean(obj.rewardClaimed ?? obj.reward_claimed),
    conqueredFlag,
    chapters,
  };
}

function reconcileMountainEntryWithMeta(mid, mergedEntry) {
  return reconcileMountainEntry(mid, mergedEntry);
}

export function extractMountainsBag(prog) {
  const obj = safeParseJsonObject(prog);
  if (!obj) return {};
  const nestedMtns =
    safeParseJsonObject(obj.mountains) ||
    safeParseJsonObject(obj.mountainExpeditionProgress?.mountains) ||
    safeParseJsonObject(obj.mountain_expedition_progress?.mountains);
  if (nestedMtns && Object.keys(nestedMtns).length > 0) return nestedMtns;
  if (obj.mountains && typeof obj.mountains === 'object' && !Array.isArray(obj.mountains)) return obj.mountains;

  const flat = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (
      k === 'unlockedRewards' ||
      k === 'seenStories' ||
      k === 'mountains' ||
      k === 'schemaVersion' ||
      k === 'mikro' ||
      k === 'makro' ||
      k === 'akuntansi'
    ) {
      return;
    }
    const entryObj = safeParseJsonObject(v);
    if (!entryObj) return;
    if (
      (MOUNTAIN_BY_ID && MOUNTAIN_BY_ID[k]) ||
      'completedPos' in entryObj ||
      'completed_pos' in entryObj ||
      'stars' in entryObj ||
      'posStars' in entryObj ||
      'pos_stars' in entryObj ||
      'chapters' in entryObj ||
      'conqueredAt' in entryObj ||
      'conquered_at' in entryObj ||
      'conquered' in entryObj ||
      'completed' in entryObj ||
      'summit_reached' in entryObj
    ) {
      flat[k] = entryObj;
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
  const a = safeParseJsonObject(localProg) || {};
  const b = safeParseJsonObject(cloudProg) || {};
  const aMtns = extractMountainsBag(a);
  const bMtns = extractMountainsBag(b);
  const allMtnIds = new Set([...Object.keys(aMtns), ...Object.keys(bMtns)]);
  const mergedMtns = {};

  const cleanSide = (mid, raw) => {
    const obj = safeParseJsonObject(raw);
    if (!obj) return null;
    const rec = reconcileMountainEntry(mid, obj);
    const hasAny =
      rec.completedPos > 0 ||
      rec.stars >= 1 ||
      rec.conquered ||
      Object.keys(rec.chapters || {}).length > 0;
    return hasAny ? rec : null;
  };

  allMtnIds.forEach((mid) => {
    const am = cleanSide(mid, aMtns[mid]);
    const bm = cleanSide(mid, bMtns[mid]);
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
    mergedMtns[mid] = reconcileMountainEntryWithMeta(mid, {
      completedPos: Math.max(Number(left.completedPos) || 0, Number(right.completedPos) || 0),
      posStars,
      posAccuracy,
      stars: Math.max(Number(left.stars) || 0, Number(right.stars) || 0),
      conquered: Boolean(left.conquered || right.conquered || Number(left.stars) >= 1 || Number(right.stars) >= 1),
      conqueredAt: left.conqueredAt || right.conqueredAt || null,
      bestTimeMs: bestTime,
      endlessWave: Math.max(Number(left.endlessWave) || 0, Number(right.endlessWave) || 0),
      rewardClaimed: Boolean(left.rewardClaimed || right.rewardClaimed),
      chapters,
      progressScope: ISOLATED_PROGRESS_SCOPE,
      isolated: true,
    });
  });

  const rawRewards = Array.from(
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
  const schemaVersion = Math.max(
    EXPEDITION_SCHEMA_VERSION,
    SCHEMA_VERSION,
    Number(a.schemaVersion) || 0,
    Number(b.schemaVersion) || 0
  );
  return sanitizeExpeditionProgress({
    schemaVersion,
    mountains: mergedMtns,
    unlockedRewards: rawRewards,
    seenStories,
  });
}

export function applyCompletedPostsToExpedition(expProg, completedPosts = []) {
  const base = mergeExpeditionProgress(expProg, null);
  const tokens = safeParseJsonArray(completedPosts);
  if (!tokens.length) return base;
  const mtns = { ...(base.mountains || {}) };
  tokens.forEach((rawTok) => {
    const cleanTok = String(rawTok || '').trim();
    if (!cleanTok) return;
    let mid = '';
    let posNum = 0;
    let markFullConquered = false;
    if (cleanTok.includes(':')) {
      const parts = cleanTok.split(':');
      if (parts.length !== 2) return;
      mid = parts[0].trim();
      posNum = Number(parts[1]) || 0;
    } else if (MOUNTAIN_BY_ID && MOUNTAIN_BY_ID[cleanTok]) {
      mid = cleanTok;
      posNum = Number(MOUNTAIN_BY_ID[cleanTok].postCount) || 4;
      markFullConquered = true;
    }
    if (!mid || posNum < 1) return;
    // Guard: bare completed_posts tokens only backfill legacy 27 mountains or mountains already having authentic progress.
    const hasExistingAuthentic = Boolean(mtns[mid] && typeof mtns[mid] === 'object');
    if (!isLegacyMountainId(mid) && !hasExistingAuthentic) return;

    const cur = hasExistingAuthentic
      ? { ...mtns[mid], posStars: { ...(mtns[mid].posStars || {}) }, chapters: { ...(mtns[mid].chapters || {}) } }
      : {
          completedPos: 0,
          posStars: {},
          posAccuracy: {},
          stars: 0,
          conquered: false,
          conqueredAt: null,
          bestTimeMs: null,
          endlessWave: 0,
          rewardClaimed: false,
          chapters: {},
          progressScope: ISOLATED_PROGRESS_SCOPE,
          isolated: true,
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
    if (markFullConquered) {
      cur.stars = Math.max(Number(cur.stars) || 0, 1);
      cur.conquered = true;
      cur.rewardClaimed = true;
    }
    mtns[mid] = cur;
  });
  return mergeExpeditionProgress({ ...base, mountains: mtns }, null);
}

/**
 * Fallback recovery for legacy mountain data (mountain_progress table rows,
 * user_sync_state.completed_pos, user_sync_state.mountain_state) into 27-mountain progress.
 */
export function applyLegacyMountainsToExpedition(expProg, { mountainRows = [], legacyPosMaps = [], legacyTrailState = null } = {}) {
  let merged = mergeExpeditionProgress(expProg, null);
  const extraTokens = [];
  const directExpMtns = {};

  // 1. Direct mountain rows inside legacy mountain_progress table (only legacy 27 IDs)
  (Array.isArray(mountainRows) ? mountainRows : []).forEach((mr) => {
    if (!mr || typeof mr !== 'object') return;
    const tid = String(mr.trail_id || mr.mountain_id || '').trim();
    if (!tid || !MOUNTAIN_BY_ID || !MOUNTAIN_BY_ID[tid]) return;
    if (!isLegacyMountainId(tid)) return;
    const meta = MOUNTAIN_BY_ID[tid];
    const posVal = Math.max(Number(mr.best_pos) || 0, Number(mr.current_pos) || 0, mr.summit_reached ? meta.postCount : 0);
    if (posVal <= 0 && !mr.summit_reached) return;
    directExpMtns[tid] = {
      completedPos: posVal,
      stars: mr.summit_reached ? Math.max(Number(mr.stars) || 0, 1) : (Number(mr.stars) || 0),
      bestTimeMs: Number(mr.best_time_sec) > 0 ? Math.round(Number(mr.best_time_sec) * 1000) : null,
      summit_reached: Boolean(mr.summit_reached),
      rewardClaimed: Boolean(mr.summit_reached),
    };
  });

  // 2. completed_pos / mountain_state maps or token arrays
  (Array.isArray(legacyPosMaps) ? legacyPosMaps : []).forEach((src) => {
    if (!src) return;
    if (Array.isArray(src)) {
      src.forEach((tok) => extraTokens.push(tok));
      return;
    }
    const obj = safeParseJsonObject(src);
    if (!obj) return;
    if (obj.mountains && typeof obj.mountains === 'object') {
      merged = mergeExpeditionProgress(merged, obj);
    }
    Object.entries(obj).forEach(([k, v]) => {
      if (MOUNTAIN_BY_ID && MOUNTAIN_BY_ID[k]) {
        if (typeof v === 'number' && v > 0) {
          if (isLegacyMountainId(k)) directExpMtns[k] = { completedPos: v };
        } else if (v === true) {
          if (isLegacyMountainId(k)) {
            directExpMtns[k] = { completedPos: MOUNTAIN_BY_ID[k].postCount, stars: 1, rewardClaimed: true };
          }
        } else {
          const entryObj = safeParseJsonObject(v);
          if (entryObj && (isLegacyMountainId(k) || hasAuthenticMountainPlayEvidence(k, entryObj))) {
            directExpMtns[k] = entryObj;
          }
        }
      }
    });
  });

  if (Object.keys(directExpMtns).length > 0) {
    merged = mergeExpeditionProgress(merged, { mountains: directExpMtns });
  }
  if (extraTokens.length > 0) {
    merged = applyCompletedPostsToExpedition(merged, extraTokens);
  }

  // 3. True legacy 3-trail fallback (mikro/makro/akuntansi) only when 27-mountain map has 0 conquered peaks
  const existingMtns = merged.mountains && typeof merged.mountains === 'object' ? merged.mountains : {};
  const existingConqueredCount = Object.values(existingMtns).filter((m) => Number(m?.stars) >= 1).length;
  const existingPosCount = Object.values(existingMtns).reduce((acc, m) => acc + (Number(m?.completedPos) || 0), 0);

  if (existingConqueredCount === 0 && existingPosCount === 0) {
    const trailTotals = { mikro: { pos: 0, summits: 0 }, makro: { pos: 0, summits: 0 }, akuntansi: { pos: 0, summits: 0 } };
    const ingestTrailMap = (mObj) => {
      const parsed = safeParseJsonObject(mObj);
      if (!parsed) return;
      ['mikro', 'makro', 'akuntansi'].forEach((tid) => {
        const t = safeParseJsonObject(parsed[tid]);
        if (!t) return;
        trailTotals[tid].pos = Math.max(trailTotals[tid].pos, Number(t.pos ?? t.current_pos ?? t.best_pos) || 0);
        trailTotals[tid].summits = Math.max(trailTotals[tid].summits, Number(t.summits) || (t.summit_reached ? 1 : 0));
      });
    };
    ingestTrailMap(legacyTrailState);
    (Array.isArray(legacyPosMaps) ? legacyPosMaps : []).forEach(ingestTrailMap);
    (Array.isArray(mountainRows) ? mountainRows : []).forEach((mr) => {
      const tid = String(mr?.trail_id || '').trim();
      if (!trailTotals[tid]) return;
      trailTotals[tid].pos = Math.max(trailTotals[tid].pos, Number(mr.best_pos ?? mr.current_pos) || 0);
      trailTotals[tid].summits = Math.max(trailTotals[tid].summits, mr.summit_reached ? 1 : 0);
    });

    const totalLegacySummits = trailTotals.mikro.summits + trailTotals.makro.summits + trailTotals.akuntansi.summits;
    const totalLegacyPos = trailTotals.mikro.pos + trailTotals.makro.pos + trailTotals.akuntansi.pos;
    if (totalLegacySummits > 0 || totalLegacyPos > 0) {
      // Strictly map legacy 3-trail summits onto the 26 legacy regular mountain IDs only (never newly inserted v1.5.9 mountains).
      const legacyEarthMountains = LEGACY_MOUNTAIN_IDS
        .map((id) => MOUNTAIN_BY_ID && MOUNTAIN_BY_ID[id])
        .filter((m) => m && !m.isSecret);
      const fallbackMtns = {};
      if (totalLegacySummits > 0) {
        const count = Math.min(legacyEarthMountains.length, totalLegacySummits);
        for (let i = 0; i < count; i += 1) {
          const m = legacyEarthMountains[i];
          fallbackMtns[m.id] = {
            completedPos: m.postCount,
            stars: 1,
            conquered: true,
            rewardClaimed: true,
          };
        }
      } else if (totalLegacyPos > 0 && legacyEarthMountains.length > 0) {
        const firstM = legacyEarthMountains[0];
        fallbackMtns[firstM.id] = {
          completedPos: Math.min(Math.max(1, firstM.postCount - 1), totalLegacyPos),
          stars: 0,
        };
      }
      merged = mergeExpeditionProgress(merged, { mountains: fallbackMtns });
    }
  }

  return merged;
}

export function resolveEntrySeasonXp(entry) {
  if (!entry || typeof entry !== 'object') return 0;
  if (entry.seasonXp !== undefined && entry.seasonXp !== null) {
    return Math.max(0, Math.floor(Number(entry.seasonXp) || 0));
  }
  if (entry.season_xp !== undefined && entry.season_xp !== null) {
    return Math.max(0, Math.floor(Number(entry.season_xp) || 0));
  }
  const fallbackTotal = Math.max(0, Math.floor(Number(entry.xp_total ?? entry.xp) || 0));
  return Math.min(fallbackTotal, SEASON_CONFIG.legacyMigrationCapXp);
}

/**
 * Canonical deterministic leaderboard tie-break shared across SyncStateContext,
 * LeaderboardScreen, ProfileScreen, and LeagueBadgesSection:
 * 1. seasonXp DESC
 * 2. xp_total DESC
 * 3. streak DESC
 * 4. full_name / name ASC (matches Supabase get_leaderboard_public)
 * 5. id ASC (total order)
 */
export function compareLeaderboardEntries(a, b) {
  const aSeason = resolveEntrySeasonXp(a);
  const bSeason = resolveEntrySeasonXp(b);
  if (bSeason !== aSeason) return bSeason - aSeason;

  const aTotal = Math.max(0, Math.floor(Number(a?.xp_total ?? a?.xp) || 0));
  const bTotal = Math.max(0, Math.floor(Number(b?.xp_total ?? b?.xp) || 0));
  if (bTotal !== aTotal) return bTotal - aTotal;

  const aStreak = Math.max(0, Math.floor(Number(a?.streak ?? a?.streak_days) || 0));
  const bStreak = Math.max(0, Math.floor(Number(b?.streak ?? b?.streak_days) || 0));
  if (bStreak !== aStreak) return bStreak - aStreak;

  const aName = String(a?.name || a?.full_name || '').trim().toLowerCase();
  const bName = String(b?.name || b?.full_name || '').trim().toLowerCase();
  if (aName !== bName) return aName.localeCompare(bName, 'id');

  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

/**
 * Safe Live-Override merge for own leaderboard row:
 * NEVER overwrites higher cloud XP (e.g. 9.335) with lower/0 local XP.
 */
export function mergeOwnLeaderboardEntry(cloudEntry, localEntry) {
  const c = cloudEntry && typeof cloudEntry === 'object' ? cloudEntry : null;
  const l = localEntry && typeof localEntry === 'object' ? localEntry : {};

  const cloudTotalXp = c ? Math.max(0, Math.floor(Number(c.xp_total ?? c.xp) || 0)) : 0;
  const localTotalXp = Math.max(0, Math.floor(Number(l.xp_total ?? l.xp) || 0));
  const mergedTotalXp = Math.max(cloudTotalXp, localTotalXp);

  const cloudSeasonXp = c ? resolveEntrySeasonXp(c) : 0;
  const localSeasonXp = resolveEntrySeasonXp(l);
  const mergedSeasonXp = Math.max(cloudSeasonXp, localSeasonXp);

  const cloudStreak = c ? Math.max(0, Math.floor(Number(c.streak ?? c.streak_days) || 0)) : 0;
  const localStreak = Math.max(0, Math.floor(Number(l.streak ?? l.streak_days) || 0));
  const mergedStreak = Math.max(cloudStreak, localStreak);

  return {
    ...(c || {}),
    ...l,
    id: l.id || c?.id || 'me-local',
    name: l.name || c?.name || c?.full_name || 'Pendaki',
    school: l.school || c?.school || 'SMA Indonesia',
    xp: mergedTotalXp,
    xp_total: mergedTotalXp,
    seasonXp: mergedSeasonXp,
    season_xp: mergedSeasonXp,
    streak: mergedStreak,
    streak_days: mergedStreak,
    leagueTier: getTierBySeasonXp(mergedSeasonXp).id,
    cloudXp: cloudTotalXp,
    cloudSeasonXp,
    isMe: true,
  };
}

export function buildRankedLeaderboard(cloudBoard = [], localUser = {}, { grade = 11, myTotalXp = null, mySeasonXp = null } = {}) {
  const safeLocalUser = localUser && typeof localUser === 'object' ? localUser : {};
  const myId = String(safeLocalUser?.id || '').trim();
  const myEmail = String(safeLocalUser?.email || '').trim().toLowerCase();
  const safeLocalTotal = Math.max(
    0,
    Math.floor(Number(myTotalXp !== null && myTotalXp !== undefined ? myTotalXp : (safeLocalUser?.xp_total ?? safeLocalUser?.xp)) || 0)
  );
  const safeLocalSeason = Math.max(
    0,
    Math.floor(Number(mySeasonXp !== null && mySeasonXp !== undefined ? mySeasonXp : (safeLocalUser?.seasonXp ?? safeLocalUser?.season_xp)) || 0)
  );
  const safeLocalStreak = Math.max(0, Math.floor(Number(safeLocalUser?.streak ?? safeLocalUser?.streak_days) || 0));

  const isOwnEntry = (entry) => {
    if (!entry || typeof entry !== 'object') return false;
    if (myId && entry.id && String(entry.id) === myId) return true;
    if (myEmail && entry.email && String(entry.email).trim().toLowerCase() === myEmail) return true;
    return false;
  };

  const localOwnEntry = {
    ...safeLocalUser,
    id: myId || 'me-local',
    name: safeLocalUser?.name || safeLocalUser?.full_name || 'Pendaki',
    school: safeLocalUser?.school || 'SMA Indonesia',
    xp: safeLocalTotal,
    xp_total: safeLocalTotal,
    seasonXp: safeLocalSeason,
    season_xp: safeLocalSeason,
    streak: safeLocalStreak,
    grade: Number(grade) || Number(safeLocalUser?.kelas || safeLocalUser?.grade) || 11,
    isMe: true,
    userObj: safeLocalUser,
  };

  const gradePeers = (Array.isArray(cloudBoard) ? cloudBoard : [])
    .filter((entry) => entry && typeof entry === 'object' && (isOwnEntry(entry) || !entry.grade || Number(entry.grade || entry.kelas) === Number(grade)))
    .map((entry, idx) => ({
      ...entry,
      id: entry.id || `peer-${idx}`,
      name: entry.name || entry.full_name || 'Pendaki',
      school: entry.school || 'SMA Indonesia',
      seasonXp: resolveEntrySeasonXp(entry),
      season_xp: resolveEntrySeasonXp(entry),
      xp: Math.max(0, Math.floor(Number(entry.xp_total ?? entry.xp) || 0)),
      xp_total: Math.max(0, Math.floor(Number(entry.xp_total ?? entry.xp) || 0)),
      streak: Math.max(0, Math.floor(Number(entry.streak ?? entry.streak_days) || 0)),
      isMe: false,
      userObj: entry,
    }));

  const hasMe = gradePeers.some(isOwnEntry);
  const merged = hasMe
    ? gradePeers.map((entry) => (isOwnEntry(entry) ? mergeOwnLeaderboardEntry(entry, localOwnEntry) : entry))
    : [localOwnEntry, ...gradePeers];

  const sorted = merged
    .slice()
    .sort(compareLeaderboardEntries)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const myRow = sorted.find((item) => item.isMe) || { ...localOwnEntry, rank: 1 };
  return {
    list: sorted,
    myEntry: myRow,
    myRank: myRow.rank || 1,
    effectiveMyTotalXp: Math.max(safeLocalTotal, Number(myRow.xp_total ?? myRow.xp) || 0),
    effectiveMySeasonXp: Math.max(safeLocalSeason, resolveEntrySeasonXp(myRow)),
  };
}

/**
 * Pure cloud progress extractor across public.profiles, public.user_sync_state,
 * mountain_progress, and local fallback. Always picks highest valid XP/SeasonXP/Streak/Mountains
 * and NEVER touches local device preferences.
 */
export function resolveHighestCloudSnapshot({
  profList = [],
  ussList = [],
  mountainRows = [],
  userProgressRow = null,
  localBase = null,
  nowInput = undefined,
} = {}) {
  const safeProfs = Array.isArray(profList) ? profList.filter((r) => r && typeof r === 'object') : [];
  const safeUss = Array.isArray(ussList) ? ussList.filter((r) => r && typeof r === 'object') : [];
  const curSeasonNow = getCurrentSeasonInfo(nowInput);

  const xpCandidates = [0];
  const streakCandidates = [0];
  const seasonCandidates = [];
  const completedPostTokens = [];
  const legacyPosMaps = [];

  const pushSeasonCand = (id, xp, history) => {
    const cleanId = String(id || '').trim();
    const numXp = Math.max(0, Math.floor(Number(xp) || 0));
    if (cleanId) {
      seasonCandidates.push({
        id: cleanId,
        xp: numXp,
        history: Array.isArray(history) ? history : [],
      });
    }
    if (numXp > 0) xpCandidates.push(numXp);
  };

  let remoteExpMerged = {
    schemaVersion: SCHEMA_VERSION,
    mountains: {},
    unlockedRewards: [],
    seenStories: { levels: [], summits: [] },
  };
  let cloudExpNeedsV3Heal = false;
  const inspectRawCloudExp = (cand) => {
    const parsed = safeParseJsonObject(cand);
    if (!parsed || typeof parsed !== 'object') return;
    const rawVer = Number(parsed.schemaVersion) || 0;
    const hasMtns = parsed.mountains && typeof parsed.mountains === 'object' && Object.keys(parsed.mountains).length > 0;
    if (hasMtns && rawVer < EXPEDITION_SCHEMA_VERSION) {
      cloudExpNeedsV3Heal = true;
    }
    remoteExpMerged = mergeExpeditionProgress(remoteExpMerged, parsed);
  };

  safeProfs.forEach((p) => {
    const pJson = safeParseJsonObject(p.prefs_json) || {};
    const pPrefs = safeParseJsonObject(p.preferences) || {};
    const cs1 = safeParseJsonObject(pJson.canonicalSync) || {};
    const cs2 = safeParseJsonObject(pPrefs.canonicalSync) || {};
    const lib1 = safeParseJsonObject(pJson.learningLib) || {};
    const lib2 = safeParseJsonObject(pPrefs.learningLib) || {};

    xpCandidates.push(
      Number(p.xp_total) || 0,
      Number(p.xp) || 0,
      Number(p.season_xp) || 0,
      Number(cs1.xp) || 0,
      Number(cs1.xp_total) || 0,
      Number(cs2.xp) || 0,
      Number(cs2.xp_total) || 0,
      Number(pPrefs.xp) || 0,
      Number(pPrefs.xp_total) || 0
    );
    streakCandidates.push(
      Number(p.streak_days) || 0,
      Number(p.streak) || 0,
      Number(cs1.streak) || 0,
      Number(cs2.streak) || 0
    );

    pushSeasonCand(p.current_season_id, p.season_xp, p.season_history);
    if (pPrefs.season && typeof pPrefs.season === 'object') {
      pushSeasonCand(pPrefs.season.currentId, pPrefs.season.seasonXp, pPrefs.season.history);
    }
    pushSeasonCand(cs1.current_season_id, cs1.season_xp, cs1.season_history);
    pushSeasonCand(cs2.current_season_id, cs2.season_xp, cs2.season_history);

    [
      p.mountain_expedition_progress,
      lib1.mountainExpeditionProgress,
      lib2.mountainExpeditionProgress,
      cs1.mountain_expedition_progress,
      cs1.mountainExpeditionProgress,
      cs2.mountain_expedition_progress,
      cs2.mountainExpeditionProgress,
      pPrefs.mountainExpeditionProgress,
      pPrefs.mountain_expedition_progress,
    ].forEach((cand) => {
      if (cand) inspectRawCloudExp(cand);
    });

    [
      p.completed_posts,
      cs1.completed_posts,
      cs2.completed_posts,
      pPrefs.completed_posts,
    ].forEach((arr) => {
      safeParseJsonArray(arr).forEach((t) => completedPostTokens.push(t));
    });
  });

  safeUss.forEach((u) => {
    const study = safeParseJsonObject(u.study_state) || {};
    const cs = safeParseJsonObject(study.canonicalSync) || {};
    const uPrefs = safeParseJsonObject(u.preferences) || {};
    const studyUser = safeParseJsonObject(study.user) || {};

    xpCandidates.push(
      Number(u.xp_total) || 0,
      Number(u.xp) || 0,
      Number(u.season_xp) || 0,
      Number(cs.xp) || 0,
      Number(cs.xp_total) || 0,
      Number(study.xp) || 0,
      Number(study.xp_total) || 0,
      Number(studyUser.xp) || 0,
      Number(studyUser.xp_total) || 0
    );
    streakCandidates.push(
      Number(u.streak_days) || 0,
      Number(u.streak) || 0,
      Number(cs.streak) || 0
    );

    pushSeasonCand(u.current_season_id, u.season_xp, u.season_history);
    if (study.season && typeof study.season === 'object') {
      pushSeasonCand(study.season.currentId, study.season.seasonXp, study.season.history);
    }
    pushSeasonCand(cs.current_season_id, cs.season_xp, cs.season_history);
    if (uPrefs.season && typeof uPrefs.season === 'object') {
      pushSeasonCand(uPrefs.season.currentId, uPrefs.season.seasonXp, uPrefs.season.history);
    }

    [
      u.mountain_expedition_progress,
      study.mountainExpeditionProgress,
      study.mountain_expedition_progress,
      cs.mountain_expedition_progress,
      cs.mountainExpeditionProgress,
      uPrefs.mountainExpeditionProgress,
      uPrefs.mountain_expedition_progress,
    ].forEach((cand) => {
      if (cand) inspectRawCloudExp(cand);
    });

    if (u.completed_pos) legacyPosMaps.push(u.completed_pos);
    if (u.mountain_state) legacyPosMaps.push(u.mountain_state);

    [
      u.completed_posts,
      study.completed_posts,
      cs.completed_posts,
      uPrefs.completed_posts,
    ].forEach((arr) => {
      safeParseJsonArray(arr).forEach((t) => completedPostTokens.push(t));
    });
  });

  if (userProgressRow && typeof userProgressRow === 'object') {
    xpCandidates.push(Number(userProgressRow.xp_total) || 0, Number(userProgressRow.xp) || 0);
  }

  remoteExpMerged = applyCompletedPostsToExpedition(remoteExpMerged, completedPostTokens);
  remoteExpMerged = applyLegacyMountainsToExpedition(remoteExpMerged, {
    mountainRows,
    legacyPosMaps,
    legacyTrailState: localBase?.mountain || null,
  });

  const cloudXP = Math.max(0, ...xpCandidates.map((n) => (Number.isFinite(n) ? Math.floor(n) : 0)));
  const cloudStreak = Math.max(0, ...streakCandidates.map((n) => (Number.isFinite(n) ? Math.floor(n) : 0)));

  const localTotalXp = Math.max(
    0,
    Math.floor(Number(localBase?.user?.xp_total) || 0),
    Math.floor(Number(localBase?.user?.xp) || 0)
  );
  const finalXP = Math.max(cloudXP, localTotalXp);

  const mergedSeasonHistory = seasonCandidates.reduce(
    (acc, c) => mergeSeasonHistories(acc, c.history),
    mergeSeasonHistories(localBase?.season?.history, [])
  );
  const sameSeasonCloud = seasonCandidates.filter((c) => c.id === curSeasonNow.id);
  const olderSeasonCloud = seasonCandidates.filter((c) => c.id && c.id !== curSeasonNow.id);
  const localCurSeasonId = localBase?.season && typeof localBase.season.currentId === 'string'
    ? localBase.season.currentId.trim()
    : '';
  const localSeasonXp = Math.max(0, Math.floor(Number(localBase?.season?.seasonXp ?? localBase?.user?.seasonXp) || 0));
  const maxCloudSameSeasonXp = sameSeasonCloud.length ? Math.max(...sameSeasonCloud.map((c) => c.xp)) : -1;

  let nextSeasonDraft = localBase?.season && typeof localBase.season === 'object' ? { ...localBase.season } : null;
  if (sameSeasonCloud.length) {
    let resolvedSeasonXp = localCurSeasonId === curSeasonNow.id
      ? Math.max(localSeasonXp, maxCloudSameSeasonXp)
      : maxCloudSameSeasonXp;
    // Recover Season 1 XP when legacy/stale zero season_xp column exists alongside non-zero total XP and no prior season history
    if (resolvedSeasonXp === 0 && finalXP > 0 && mergedSeasonHistory.length === 0) {
      resolvedSeasonXp = Math.min(finalXP, SEASON_CONFIG.legacyMigrationCapXp);
    }
    nextSeasonDraft = {
      ...(nextSeasonDraft || {}),
      currentId: curSeasonNow.id,
      seasonNumber: curSeasonNow.number,
      seasonXp: resolvedSeasonXp,
      history: mergedSeasonHistory,
      pendingResetNotice: nextSeasonDraft?.pendingResetNotice || null,
    };
  } else if (olderSeasonCloud.length && !mergedSeasonHistory.some((h) => h.seasonId === olderSeasonCloud[0].id)) {
    const topOld = [...olderSeasonCloud].sort((a, b) => b.xp - a.xp)[0];
    nextSeasonDraft = {
      ...(nextSeasonDraft || {}),
      currentId: topOld.id,
      seasonXp: topOld.xp,
      history: mergedSeasonHistory,
      pendingResetNotice: nextSeasonDraft?.pendingResetNotice || null,
    };
  } else if (!seasonCandidates.length && localSeasonXp === 0 && finalXP > 0) {
    nextSeasonDraft = null;
  } else if (nextSeasonDraft) {
    nextSeasonDraft.history = mergedSeasonHistory;
  }

  return {
    cloudXP,
    finalXP,
    cloudStreak,
    remoteExpMerged,
    cloudExpNeedsV3Heal,
    completedPostTokens: Array.from(new Set(completedPostTokens.map((t) => String(t || '').trim()).filter(Boolean))),
    seasonCandidates,
    maxCloudSameSeasonXp,
    nextSeasonDraft,
  };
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

// Canonical EkoTutor AI greeting & legacy UTBK-SNBT in-place session migration
export function getTutorFocusLabel({ grade = 11, isTeacher = false } = {}) {
  if (isTeacher) return 'penyusunan materi ajar & evaluasi Ekonomi SMA';
  if (Number(grade) === 12) return 'persiapan TKA Ekonomi & Seleksi Mandiri PTN';
  return 'persiapan OSN Ekonomi';
}

export function buildTutorWelcomeMessage({ firstName = 'Pendaki', grade = 11, isTeacher = false } = {}) {
  const cleanName = String(firstName || 'Pendaki').trim() || 'Pendaki';
  const focus = getTutorFocusLabel({ grade, isTeacher });
  if (isTeacher) {
    return `Halo Bapak/Ibu **${cleanName}**, saya EkoTutor AI. Siap membantu ${focus} (modul ajar Kurikulum Merdeka, soal HOTS C4-C6, kisi-kisi, maupun rubrik penilaian) hari ini?`;
  }
  return `Halo **${cleanName}**! Saya EkoTutor AI, siap mendampingi ${focus}, bedah konsep, atau pembahasan soal hitungan Ekonomi hari ini.`;
}

export function isLegacyTutorWelcomeMessage(msg, idx = 0) {
  if (!msg || typeof msg !== 'object') return false;
  if (msg.role !== 'bot' && msg.role !== 'assistant') return false;
  if (msg.isWelcome) return true;
  if (idx !== 0) return false;
  const txt = String(msg.text || '');
  return /Ada materi Ekonomi|EkoTutor|ingin kita bahas|pendidik Ekonomi|UTBK|SNBT|siap mendampingi|siap membantu/i.test(txt);
}

export function migrateLegacyTutorSessions(sessions, { firstName = 'Pendaki', grade = 11, isTeacher = false } = {}) {
  const list = Array.isArray(sessions) ? sessions : [];
  let changed = false;
  const freshWelcome = buildTutorWelcomeMessage({ firstName, grade, isTeacher });
  const nextList = list.map((sess) => {
    if (!sess || !Array.isArray(sess.messages) || sess.messages.length === 0) return sess;
    const first = sess.messages[0];
    if (!isLegacyTutorWelcomeMessage(first, 0)) return sess;
    const textStr = String(first.text || '');
    const hasStaleUtbk = /UTBK|SNBT/i.test(textStr);
    const hasUserMsg = sess.messages.some((m) => m && m.role === 'user');
    const shouldReplace = hasStaleUtbk || (!hasUserMsg && textStr !== freshWelcome);
    if (!shouldReplace) return sess;
    changed = true;
    const nextMsgs = [
      { ...first, isWelcome: !hasUserMsg || Boolean(first.isWelcome), text: freshWelcome },
      ...sess.messages.slice(1),
    ];
    return { ...sess, messages: nextMsgs };
  });
  return { sessions: nextList, changed };
}
