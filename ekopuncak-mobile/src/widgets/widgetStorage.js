// Lightweight AsyncStorage snapshot store and 4-state resolver for EkoPuncak Android Home Screen Widgets.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CHAPTERS } from '../data/curriculum-data';
import { normalizeLangCode, translate } from '../i18n/translations';
import { addCalendarDays, getWibToday } from '../utils/progressEngine';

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
  streakDays: 0,
  doneToday: false,
  isFrozen: false,
  todayXp: 0,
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

export function resolveWidgetMood(snapshot = {}, options = {}) {
  const doneToday = Boolean(snapshot && snapshot.doneToday);
  const isFrozen = Boolean(snapshot && snapshot.isFrozen);

  if (doneToday) return 'aman';
  if (isFrozen) return 'beku';

  let currentHour;
  if (typeof options.hour === 'number' && Number.isFinite(options.hour)) {
    currentHour = options.hour;
  } else if (options.now instanceof Date) {
    currentHour = options.now.getHours();
  } else {
    currentHour = new Date().getHours();
  }

  if (currentHour >= 20) return 'panik';
  return 'semangat';
}

export function sanitizeWidgetSnapshot(raw = {}) {
  const gradeNum = [10, 11, 12].includes(Number(raw.gradeLevel)) ? Number(raw.gradeLevel) : 11;
  const dailyXpGoal = Math.max(50, Math.min(5000, Math.round(Number(raw.dailyXpGoal) || 200)));
  const todayXp = Math.max(0, Math.round(Number(raw.todayXp) || 0));
  const streakDays = Math.max(0, Math.round(Number(raw.streakDays) || 0));
  const activePosNumber = Math.max(1, Math.min(20, Math.round(Number(raw.activePosNumber) || 1)));
  const firstName = String(raw.firstName || 'Pendaki').trim().slice(0, 24) || 'Pendaki';
  const activePosName = String(raw.activePosName || DEFAULT_WIDGET_SNAPSHOT.activePosName).trim().slice(0, 64);
  const lang = normalizeLangCode(raw.lang || 'id') || 'id';

  return {
    firstName,
    streakDays,
    doneToday: Boolean(raw.doneToday),
    isFrozen: Boolean(raw.isFrozen),
    todayXp,
    dailyXpGoal,
    activePosName,
    activePosNumber,
    gradeLevel: gradeNum,
    lang,
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
  };
}

export function buildWidgetSnapshotFromState(state, explicitLang = '') {
  if (!state || !state.user) {
    return sanitizeWidgetSnapshot({
      ...DEFAULT_WIDGET_SNAPSHOT,
      lang: explicitLang || 'id',
      updatedAt: new Date().toISOString(),
    });
  }

  const user = state.user || {};
  const prefs = state.prefs || {};
  const counters = state.counters || {};
  const todayWib = getWibToday();
  const yesterdayWib = addCalendarDays(todayWib, -1);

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
  const activeChapter = gradeChapters[nextPosIndex] || (Array.isArray(CHAPTERS) ? CHAPTERS[0] : null);

  const activeDates = Array.isArray(user.active_dates) ? user.active_dates : [];
  const lastActiveDate =
    user.last_active_date ||
    user.lastActive ||
    (activeDates.length ? activeDates[activeDates.length - 1] : null);

  const isSameCounterDay = !counters.day || counters.day === todayWib;
  const todayXp = isSameCounterDay ? Math.max(0, Number(counters.xpToday) || 0) : 0;
  const dailyXpGoal = Math.max(
    50,
    Number(user.dailyTarget || prefs.daily_xp_target || prefs.onboarding?.dailyXpTarget || 200) || 200
  );
  const streakDays = Math.max(0, Number(user.streak || user.streak_days) || 0);
  const doneToday = Boolean(
    todayXp > 0 ||
    activeDates.includes(todayWib) ||
    lastActiveDate === todayWib
  );

  const streakFreezeEnabled = prefs.streakFreeze !== false;
  const missedYesterdayWithFreeze = Boolean(
    !doneToday &&
    streakFreezeEnabled &&
    streakDays > 0 &&
    lastActiveDate &&
    lastActiveDate < yesterdayWib
  );
  const isFrozen = Boolean(!doneToday && (user.streakFrozen === true || missedYesterdayWithFreeze));

  const lang = normalizeLangCode(explicitLang || prefs.language || prefs.language_code || 'id') || 'id';
  const firstName = extractPreferredFirstName(user.name, 'Pendaki');

  return sanitizeWidgetSnapshot({
    firstName,
    streakDays,
    doneToday,
    isFrozen,
    todayXp,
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

export async function getWidgetPromptMeta() {
  try {
    const raw = await AsyncStorage.getItem(WIDGET_PROMPT_KEY);
    if (!raw) return { dismissed: false, pinned: false, shownAt: null };
    const parsed = JSON.parse(raw);
    return {
      dismissed: Boolean(parsed.dismissed),
      pinned: Boolean(parsed.pinned),
      shownAt: parsed.shownAt || null,
    };
  } catch (e) {
    return { dismissed: false, pinned: false, shownAt: null };
  }
}

export async function saveWidgetPromptMeta(patch = {}) {
  const prev = await getWidgetPromptMeta();
  const next = { ...prev, ...patch };
  try {
    await AsyncStorage.setItem(WIDGET_PROMPT_KEY, JSON.stringify(next));
  } catch (e) {}
  return next;
}

export function getWidgetCopy(snapshot = DEFAULT_WIDGET_SNAPSHOT, mood = 'semangat') {
  const clean = sanitizeWidgetSnapshot(snapshot);
  const lang = clean.lang || 'id';
  const tr = (key, params) => translate(key, lang, params);

  const moodConfig = {
    aman: {
      smallLabel: tr('widget.mood.aman.small'),
      mediumTitle: tr('widget.mood.aman.title', { name: clean.firstName }),
      mediumSub: tr('widget.mood.aman.sub', { xp: clean.todayXp, goal: clean.dailyXpGoal }),
      ctaLabel: tr('widget.mood.aman.cta'),
      ctaUri: 'ekopuncak://mountain?autoOpen=1&source=widget',
      badgeBg: '#5B21B6CC',
      ctaBg: '#FFFFFF',
      ctaText: '#5B21B6',
      progressFill: '#7C3AED',
    },
    beku: {
      smallLabel: tr('widget.mood.beku.small'),
      mediumTitle: tr('widget.mood.beku.title', { name: clean.firstName }),
      mediumSub: tr('widget.mood.beku.sub'),
      ctaLabel: tr('widget.mood.beku.cta'),
      ctaUri: 'ekopuncak://mountain?autoOpen=1&source=widget',
      badgeBg: '#0369A1CC',
      ctaBg: '#FFFFFF',
      ctaText: '#0369A1',
      progressFill: '#0284C7',
    },
    panik: {
      smallLabel: tr('widget.mood.panik.small'),
      mediumTitle: tr('widget.mood.panik.title', { name: clean.firstName }),
      mediumSub: tr('widget.mood.panik.sub'),
      ctaLabel: tr('widget.mood.panik.cta'),
      ctaUri: 'ekopuncak://mountain?autoOpen=1&source=widget',
      badgeBg: '#991B1BCC',
      ctaBg: '#FFFFFF',
      ctaText: '#B91C1C',
      progressFill: '#EA580C',
    },
    semangat: {
      smallLabel: tr('widget.mood.semangat.small'),
      mediumTitle: tr('widget.mood.semangat.title', { name: clean.firstName }),
      mediumSub: tr('widget.mood.semangat.sub', { pos: clean.activePosNumber }),
      ctaLabel: tr('widget.mood.semangat.cta', { pos: clean.activePosNumber }),
      ctaUri: 'ekopuncak://mountain?autoOpen=1&source=widget',
      badgeBg: '#065F46CC',
      ctaBg: '#FFFFFF',
      ctaText: '#047857',
      progressFill: '#10B981',
    },
  };

  const selected = moodConfig[mood] || moodConfig.semangat;
  const pct = Math.max(0, Math.min(100, Math.round((clean.todayXp / Math.max(1, clean.dailyXpGoal)) * 100)));

  return {
    ...selected,
    streakBadgeText: `${clean.streakDays} ${tr('common.days')}`,
    streakShortText: `${clean.streakDays}`,
    xpTitle: tr('widget.dailyXpLabel'),
    xpProgressText: `${clean.todayXp} / ${clean.dailyXpGoal} XP`,
    xpPct: pct,
    activePosText: tr('widget.activePosFormat', { pos: clean.activePosNumber, name: clean.activePosName }),
    btnMountain: tr('nav.mountain'),
    btnQuestionBank: tr('nav.questionBank'),
  };
}
