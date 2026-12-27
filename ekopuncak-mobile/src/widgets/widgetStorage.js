// Lightweight AsyncStorage snapshot store and anti-stale 17-variant resolver for EkoPuncak Android Widgets.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHAPTERS } from '../data/curriculum-data';
import { normalizeLangCode, translate } from '../i18n/translations';
import { addCalendarDays, getWibToday } from '../utils/progressEngine';
import {
  DEFAULT_WIDGET_VARIANT,
  computeDaysSinceLastActiveWib,
  getWidgetMicrocopy,
  getWidgetVariantPresentation,
  getWibClock,
  isValidWibDateKey,
  normalizeWidgetVariantKey,
  resolveDynamicWidgetState,
} from '../utils/widgetAssetHelpers';

const NAME_PREFIX_SKIP_RE = /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i;

function extractPreferredFirstName(fullName, fallback = 'Pendaki') {
  const clean = String(fullName || '').split(',')[0].trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length > 1 && NAME_PREFIX_SKIP_RE.test(parts[0])) {
    return parts[1];
  }
  return parts[0];
}

export const WIDGET_STORAGE_KEY = 'ekopuncak_widget_snapshot_v1';
export const WIDGET_PROMPT_KEY = 'ekopuncak_widget_prompt_meta_v1';

export const WIDGET_NAMES = Object.freeze({
  small: 'EkoPuncakSmall',
  medium: 'EkoPuncakMedium',
  large: 'EkoPuncakLarge',
});

export const ALL_WIDGET_NAMES = Object.freeze([
  WIDGET_NAMES.small,
  WIDGET_NAMES.medium,
  WIDGET_NAMES.large,
]);

export const DEFAULT_WIDGET_SNAPSHOT = Object.freeze({
  firstName: 'Pendaki',
  storedStreakCount: 0,
  streakDays: 0,
  lastActiveDateWib: null,
  isFreezeActive: false,
  freezeValidUntilWib: null,
  doneToday: false,
  isFrozen: false,
  todayXp: 0,
  todayXpDateWib: null,
  dailyXpGoal: 200,
  activePosName: 'Konsep Dasar Ilmu Ekonomi',
  activePosNumber: 1,
  gradeLevel: 11,
  lang: 'id',
  updatedAt: '',
});

const TRAIL_BY_GRADE = Object.freeze({
  10: 'mikro',
  11: 'makro',
  12: 'akuntansi',
});

function resolveLatestValidDateWib(user) {
  if (!user || typeof user !== 'object') return null;
  const candidates = [];
  if (Array.isArray(user.active_dates)) {
    for (let i = 0; i < user.active_dates.length; i += 1) {
      const d = String(user.active_dates[i] || '').trim().slice(0, 10);
      if (isValidWibDateKey(d)) candidates.push(d);
    }
  }
  if (Array.isArray(user.activeDates)) {
    for (let i = 0; i < user.activeDates.length; i += 1) {
      const d = String(user.activeDates[i] || '').trim().slice(0, 10);
      if (isValidWibDateKey(d)) candidates.push(d);
    }
  }
  const direct = [user.last_active_date, user.lastActive, user.lastActiveDate];
  for (let i = 0; i < direct.length; i += 1) {
    const d = String(direct[i] || '').trim().slice(0, 10);
    if (isValidWibDateKey(d)) candidates.push(d);
  }
  if (!candidates.length) return null;
  candidates.sort();
  return candidates[candidates.length - 1];
}

export function sanitizeWidgetSnapshot(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const gradeNum = [10, 11, 12].includes(Number(src.gradeLevel)) ? Number(src.gradeLevel) : 11;
  const dailyXpGoal = Math.max(50, Math.min(5000, Math.round(Number(src.dailyXpGoal) || 200)));
  const todayXp = Math.max(0, Math.round(Number(src.todayXp) || 0));
  const storedStreakCount = Math.max(
    0,
    Math.round(Number(src.storedStreakCount ?? src.streakDays) || 0)
  );
  const activePosNumber = Math.max(1, Math.min(20, Math.round(Number(src.activePosNumber) || 1)));
  const firstName = String(src.firstName || 'Pendaki').trim().slice(0, 24) || 'Pendaki';
  const activePosName = String(src.activePosName || DEFAULT_WIDGET_SNAPSHOT.activePosName)
    .trim()
    .slice(0, 64);
  const lang = normalizeLangCode(src.lang || 'id') || 'id';

  const lastActiveRaw =
    typeof src.lastActiveDateWib === 'string' ? src.lastActiveDateWib.trim().slice(0, 10) : '';
  const lastActiveDateWib = isValidWibDateKey(lastActiveRaw) ? lastActiveRaw : null;

  const freezeUntilRaw =
    typeof src.freezeValidUntilWib === 'string' ? src.freezeValidUntilWib.trim().slice(0, 10) : '';
  const freezeValidUntilWib = isValidWibDateKey(freezeUntilRaw) ? freezeUntilRaw : null;

  const xpDateRaw =
    typeof src.todayXpDateWib === 'string' ? src.todayXpDateWib.trim().slice(0, 10) : '';
  const todayXpDateWib = isValidWibDateKey(xpDateRaw) ? xpDateRaw : null;

  const isFreezeActive = Boolean(src.isFreezeActive ?? src.isFrozen);

  return {
    firstName,
    storedStreakCount,
    streakDays: storedStreakCount,
    lastActiveDateWib,
    isFreezeActive,
    freezeValidUntilWib,
    doneToday: Boolean(src.doneToday),
    isFrozen: isFreezeActive,
    todayXp,
    todayXpDateWib,
    dailyXpGoal,
    activePosName,
    activePosNumber,
    gradeLevel: gradeNum,
    lang,
    updatedAt: String(src.updatedAt || new Date().toISOString()),
  };
}

/**
 * Resolves live WIB dynamic state from a persisted snapshot.
 * Guarantees practicedToday, effectiveStreakCount, effectiveTodayXp, and variantKey never go stale
 * after midnight WIB or multi-day absence even when the app stays closed.
 */
export function resolveWidgetDynamic(snapshot = {}, options = {}) {
  const clean = sanitizeWidgetSnapshot(snapshot);
  const clock = getWibClock(options.nowMs ?? options.now ?? Date.now());
  const todayWib = isValidWibDateKey(options.todayWib) ? options.todayWib.trim() : clock.todayWib;
  const hourWib =
    typeof options.hourWib === 'number' && Number.isFinite(options.hourWib)
      ? options.hourWib
      : typeof options.hour === 'number' && Number.isFinite(options.hour)
        ? options.hour
        : clock.hourWib;
  const dayOfYear =
    typeof options.dayOfYear === 'number' && Number.isFinite(options.dayOfYear)
      ? options.dayOfYear
      : clock.dayOfYear;

  const dynamic = resolveDynamicWidgetState({
    storedStreakCount: clean.storedStreakCount,
    lastActiveDateWib: clean.lastActiveDateWib,
    isFreezeActive: clean.isFreezeActive,
    freezeValidUntilWib: clean.freezeValidUntilWib,
    todayWib,
    hourWib,
    dayOfYear,
  });

  const effectiveTodayXp =
    clean.todayXpDateWib && clean.todayXpDateWib === dynamic.todayWib ? clean.todayXp : 0;

  return {
    ...dynamic,
    effectiveTodayXp,
  };
}

export function resolveWidgetMood(snapshot = {}, options = {}) {
  return resolveWidgetDynamic(snapshot, options).variantKey || DEFAULT_WIDGET_VARIANT;
}

export function buildWidgetSnapshotFromState(state, explicitLang = '') {
  const todayWib = getWibToday();
  if (!state || !state.user) {
    return sanitizeWidgetSnapshot({
      ...DEFAULT_WIDGET_SNAPSHOT,
      todayXpDateWib: todayWib,
      lang: explicitLang || 'id',
      updatedAt: new Date().toISOString(),
    });
  }

  const user = state.user || {};
  const prefs = state.prefs || {};
  const counters = state.counters || {};

  const gradeLevel = [10, 11, 12].includes(Number(user.kelas || state.grade))
    ? Number(user.kelas || state.grade)
    : 11;
  const trailId = TRAIL_BY_GRADE[gradeLevel] || 'makro';
  const gradeChapters = Array.isArray(CHAPTERS)
    ? CHAPTERS.filter((ch) => Number(ch.grade_level) === gradeLevel)
    : [];

  const mountainTrail = state.mountain && state.mountain[trailId] ? state.mountain[trailId] : {};
  const completedPos = Math.max(0, Number(mountainTrail.pos) || 0);
  const nextPosIndex = gradeChapters.length
    ? Math.min(gradeChapters.length - 1, completedPos)
    : 0;
  const activeChapter =
    gradeChapters[nextPosIndex] || (Array.isArray(CHAPTERS) ? CHAPTERS[0] : null);

  const lastActiveDateWib = resolveLatestValidDateWib(user);
  const daysSince = computeDaysSinceLastActiveWib(lastActiveDateWib, todayWib);

  const isSameCounterDay = !counters.day || counters.day === todayWib;
  const todayXp = isSameCounterDay ? Math.max(0, Number(counters.xpToday) || 0) : 0;
  const dailyXpGoal = Math.max(
    50,
    Number(user.dailyTarget || prefs.daily_xp_target || prefs.onboarding?.dailyXpTarget || 200) ||
      200
  );
  const storedStreakCount = Math.max(0, Number(user.streak || user.streak_days) || 0);
  const practicedToday = Boolean(lastActiveDateWib && lastActiveDateWib === todayWib);

  const explicitFreezeUntilRaw =
    user.freezeValidUntilWib ||
    user.freeze_valid_until_wib ||
    prefs.freezeValidUntilWib ||
    null;
  const explicitFreezeUntil = isValidWibDateKey(explicitFreezeUntilRaw)
    ? String(explicitFreezeUntilRaw).trim()
    : null;

  const streakFreezeEnabled = prefs.streakFreeze !== false;
  const hasAutoFreezeWindow = Boolean(
    !practicedToday &&
      streakFreezeEnabled &&
      storedStreakCount > 0 &&
      daysSince === 2
  );
  const isFreezeActive = Boolean(
    !practicedToday &&
      storedStreakCount > 0 &&
      (user.streakFrozen === true ||
        Boolean(explicitFreezeUntil && todayWib <= explicitFreezeUntil) ||
        hasAutoFreezeWindow)
  );
  const freezeValidUntilWib = isFreezeActive
    ? explicitFreezeUntil ||
      (lastActiveDateWib ? addCalendarDays(lastActiveDateWib, 2) : todayWib)
    : null;

  const lang =
    normalizeLangCode(explicitLang || prefs.language || prefs.language_code || 'id') || 'id';
  const firstName = extractPreferredFirstName(user.name, 'Pendaki');

  return sanitizeWidgetSnapshot({
    firstName,
    storedStreakCount,
    streakDays: storedStreakCount,
    lastActiveDateWib,
    isFreezeActive,
    freezeValidUntilWib,
    doneToday: practicedToday,
    isFrozen: isFreezeActive,
    todayXp,
    todayXpDateWib: todayWib,
    dailyXpGoal,
    activePosName: activeChapter?.title || DEFAULT_WIDGET_SNAPSHOT.activePosName,
    activePosNumber: Math.max(1, nextPosIndex + 1),
    gradeLevel,
    lang,
    updatedAt: new Date().toISOString(),
  });
}

export async function saveWidgetSnapshot(snapshot) {
  const clean = sanitizeWidgetSnapshot(snapshot);
  try {
    await AsyncStorage.setItem(WIDGET_STORAGE_KEY, JSON.stringify(clean));
  } catch (e) {}
  return clean;
}

export async function loadWidgetSnapshot() {
  try {
    const raw = await AsyncStorage.getItem(WIDGET_STORAGE_KEY);
    if (!raw) return sanitizeWidgetSnapshot(DEFAULT_WIDGET_SNAPSHOT);
    const parsed = JSON.parse(raw);
    return sanitizeWidgetSnapshot(parsed);
  } catch (e) {
    return sanitizeWidgetSnapshot(DEFAULT_WIDGET_SNAPSHOT);
  }
}

function getPromptMetaStorageKey(userId) {
  const cleanUid = String(userId || '').trim();
  return cleanUid ? `${WIDGET_PROMPT_KEY}_${cleanUid}` : WIDGET_PROMPT_KEY;
}

export async function getWidgetPromptMeta(userId = '') {
  const empty = {
    dismissed: false,
    pinned: false,
    shownAt: null,
    lastDismissedAtMs: null,
    lastHandledLessonEventId: null,
  };
  try {
    const key = getPromptMetaStorageKey(userId);
    let raw = await AsyncStorage.getItem(key);
    if (!raw && userId) {
      raw = await AsyncStorage.getItem(WIDGET_PROMPT_KEY);
    }
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const dismissedMs =
      parsed.lastDismissedAtMs != null && Number.isFinite(Number(parsed.lastDismissedAtMs))
        ? Number(parsed.lastDismissedAtMs)
        : parsed.dismissed && parsed.shownAt && Number.isFinite(Date.parse(parsed.shownAt))
          ? Date.parse(parsed.shownAt)
          : null;
    return {
      dismissed: Boolean(parsed.dismissed),
      pinned: Boolean(parsed.pinned),
      shownAt: parsed.shownAt || null,
      lastDismissedAtMs: dismissedMs,
      lastHandledLessonEventId:
        typeof parsed.lastHandledLessonEventId === 'string'
          ? parsed.lastHandledLessonEventId
          : null,
    };
  } catch (e) {
    return empty;
  }
}

export async function saveWidgetPromptMeta(patch = {}, userId = '') {
  const prev = await getWidgetPromptMeta(userId);
  const next = { ...prev, ...patch };
  try {
    const key = getPromptMetaStorageKey(userId);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    if (patch.pinned !== undefined && key !== WIDGET_PROMPT_KEY) {
      const sharedPrev = await getWidgetPromptMeta('');
      await AsyncStorage.setItem(
        WIDGET_PROMPT_KEY,
        JSON.stringify({ ...sharedPrev, pinned: Boolean(patch.pinned) })
      );
    }
  } catch (e) {}
  return next;
}

export function getWidgetCopy(snapshot = DEFAULT_WIDGET_SNAPSHOT, variantOverride = null, options = {}) {
  const clean = sanitizeWidgetSnapshot(snapshot);
  const dynamic = resolveWidgetDynamic(clean, options);
  const resolvedVariant = variantOverride
    ? normalizeWidgetVariantKey(variantOverride)
    : dynamic.variantKey;

  const isPreviewOverride = Boolean(variantOverride && variantOverride !== dynamic.variantKey);
  const previewStreakFallback =
    resolvedVariant === 'milestone_major'
      ? Math.max(30, dynamic.effectiveStreakCount)
      : resolvedVariant === 'milestone_weekly'
        ? Math.max(7, dynamic.effectiveStreakCount)
        : resolvedVariant === 'streak_fire'
          ? Math.max(10, dynamic.effectiveStreakCount)
          : resolvedVariant.startsWith('absent_')
            ? 0
            : Math.max(1, dynamic.effectiveStreakCount);

  const displayStreakCount = isPreviewOverride
    ? previewStreakFallback
    : dynamic.effectiveStreakCount;
  const displayDaysSince = isPreviewOverride
    ? resolvedVariant === 'absent_peek'
      ? 2
      : resolvedVariant === 'absent_waiting'
        ? 3
        : resolvedVariant === 'absent_search'
          ? 4
          : resolvedVariant === 'absent_raincloud'
            ? 5
            : resolvedVariant === 'absent_sleep'
              ? 7
              : resolvedVariant === 'absent_abandoned'
                ? 10
                : resolvedVariant === 'absent_sprout'
                  ? 14
                  : dynamic.daysSinceLastActive
    : dynamic.daysSinceLastActive;

  const presentation = getWidgetVariantPresentation(resolvedVariant);
  const micro = getWidgetMicrocopy(resolvedVariant, {
    streakCount: displayStreakCount,
    daysSinceLastActive: displayDaysSince,
  });

  const lang = clean.lang || 'id';
  const tr = (key, params) => translate(key, lang, params);
  const effectiveXp = dynamic.effectiveTodayXp;
  const pct = Math.max(
    0,
    Math.min(100, Math.round((effectiveXp / Math.max(1, clean.dailyXpGoal)) * 100))
  );

  const streakBadgeText =
    displayStreakCount > 0
      ? `${displayStreakCount} ${tr('common.days')}`
      : resolvedVariant.startsWith('absent_')
        ? 'Raka Kangen'
        : 'Mulai Streak';

  return {
    variantKey: resolvedVariant,
    tone: presentation.tone,
    scrimColor: presentation.scrimColor,
    textColor: presentation.textColor,
    subtextColor: presentation.subtextColor,
    badgeBg: presentation.badgeBg,
    badgeText: presentation.badgeText,
    ctaBg: presentation.ctaBg,
    ctaText: presentation.ctaText,
    progressFill: presentation.progressFill,
    symbol: presentation.symbol,
    smallLabel: micro.smallLabel,
    mediumTitle: micro.title,
    mediumSub: micro.subtitle,
    ctaLabel: micro.ctaLabel,
    ctaUri: 'ekopuncak://mountain?autoOpen=1&source=widget',
    effectiveStreakCount: displayStreakCount,
    practicedToday: dynamic.practicedToday,
    daysSinceLastActive: displayDaysSince,
    streakBadgeText,
    streakShortText: `${displayStreakCount}`,
    xpTitle: tr('widget.dailyXpLabel'),
    xpProgressText: `${effectiveXp} / ${clean.dailyXpGoal} XP`,
    xpPct: pct,
    activePosText: tr('widget.activePosFormat', {
      pos: clean.activePosNumber,
      name: clean.activePosName,
    }),
    btnMountain: tr('nav.mountain'),
    btnQuestionBank: tr('nav.questionBank'),
  };
}
