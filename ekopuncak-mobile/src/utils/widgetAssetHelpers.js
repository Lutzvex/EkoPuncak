// Pure JS selector, dynamic WIB state resolver, adaptive contrast, microcopy, and post-lesson
// prompt gate for EkoPuncak's 17-variant Android Home Screen Widgets (Zero React Native imports).

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const AAPT2_ASSET_NAME_RE = /^[a-z][a-z0-9_]*\.jpg$/;

export const DEFAULT_WIDGET_VARIANT = 'semangat';

export const WIDGET_VARIANT_KEYS = Object.freeze([
  'aman',
  'beku',
  'panik',
  'semangat',
  'nudge_evening',
  'streak_fire',
  'freeze_shield',
  'milestone_weekly',
  'milestone_major',
  'done_camp',
  'absent_peek',
  'absent_waiting',
  'absent_search',
  'absent_raincloud',
  'absent_sleep',
  'absent_abandoned',
  'absent_sprout',
]);

export const WIDGET_VARIANT_KEY_SET = Object.freeze(new Set(WIDGET_VARIANT_KEYS));

export const WIDGET_PROMPT_CYCLE_VARIANTS = Object.freeze([
  'semangat',
  'streak_fire',
  'nudge_evening',
  'panik',
  'absent_peek',
]);

const MAJOR_MILESTONE_DAYS = new Set([30, 50, 100, 200, 365]);
const WEEKLY_MILESTONE_DAYS = new Set([7, 14, 21, 28]);

function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

export function isValidWibDateKey(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!DATE_KEY_RE.test(trimmed)) return false;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidAapt2WidgetFilename(filename) {
  return typeof filename === 'string' && AAPT2_ASSET_NAME_RE.test(filename);
}

export function normalizeWidgetVariantKey(variantKey) {
  if (typeof variantKey !== 'string') return DEFAULT_WIDGET_VARIANT;
  const clean = variantKey.trim().toLowerCase();
  return WIDGET_VARIANT_KEY_SET.has(clean) ? clean : DEFAULT_WIDGET_VARIANT;
}

/**
 * Computes current WIB (Asia/Jakarta, UTC+7) calendar date, hour (0..23), and dayOfYear (1..366).
 */
export function getWibClock(nowMs = Date.now()) {
  let ts;
  if (nowMs instanceof Date) {
    ts = nowMs.getTime();
  } else if (typeof nowMs === 'number' && Number.isFinite(nowMs)) {
    ts = nowMs;
  } else {
    ts = Date.now();
  }
  if (!Number.isFinite(ts)) {
    ts = Date.now();
  }

  const shifted = new Date(ts + WIB_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hourWib = shifted.getUTCHours();

  const startOfYearUtc = Date.UTC(year, 0, 1);
  const currentDayUtc = Date.UTC(year, month - 1, day);
  const dayOfYear = Math.floor((currentDayUtc - startOfYearUtc) / DAY_MS) + 1;

  return {
    todayWib: `${year}-${pad2(month)}-${pad2(day)}`,
    hourWib,
    dayOfYear,
  };
}

/**
 * Computes calendar day difference in WIB between lastActiveDateWib and todayWib.
 * Returns null if user has no valid prior activity date; clamps negative clock skew to 0.
 */
export function computeDaysSinceLastActiveWib(lastActiveDateWib, todayWib) {
  if (!isValidWibDateKey(lastActiveDateWib)) return null;
  const resolvedToday = isValidWibDateKey(todayWib)
    ? todayWib.trim()
    : getWibClock().todayWib;

  const [ly, lm, ld] = lastActiveDateWib.trim().split('-').map(Number);
  const [ty, tm, td] = resolvedToday.split('-').map(Number);
  const lastUtc = Date.UTC(ly, lm - 1, ld);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const diffDays = Math.round((todayUtc - lastUtc) / DAY_MS);
  return diffDays < 0 ? 0 : diffDays;
}

/**
 * Deterministic 17-variant selector following strict priority hierarchy.
 * All 17 variants are reachable and null/corrupt inputs safely default to 'semangat'.
 */
export function selectWidgetVariant({
  streakCount = 0,
  practicedToday = false,
  isFreezeActive = false,
  freezeValidUntilWib = null,
  daysSinceLastActive = null,
  todayWib = null,
  hourWib = null,
  dayOfYear = null,
} = {}) {
  const clock = getWibClock();
  const safeToday = isValidWibDateKey(todayWib) ? todayWib.trim() : clock.todayWib;
  const safeHour =
    typeof hourWib === 'number' && Number.isFinite(hourWib)
      ? ((Math.floor(hourWib) % 24) + 24) % 24
      : clock.hourWib;
  const safeDayOfYear =
    typeof dayOfYear === 'number' && Number.isFinite(dayOfYear)
      ? Math.floor(dayOfYear)
      : clock.dayOfYear;

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const doneToday = Boolean(practicedToday);
  const safeDaysSince =
    typeof daysSinceLastActive === 'number' && Number.isFinite(daysSinceLastActive)
      ? Math.max(0, Math.floor(daysSinceLastActive))
      : null;

  const isFreezeStillValid = Boolean(
    isFreezeActive === true &&
      !doneToday &&
      safeStreak > 0 &&
      (isValidWibDateKey(freezeValidUntilWib)
        ? safeToday <= freezeValidUntilWib.trim()
        : safeDaysSince == null || safeDaysSince <= 2)
  );

  // Priority 1: Streak Freeze active and still valid
  if (isFreezeStillValid) {
    return safeDayOfYear % 2 === 0 ? 'beku' : 'freeze_shield';
  }

  // Priority 2: Practiced today
  if (doneToday) {
    if (
      MAJOR_MILESTONE_DAYS.has(safeStreak) ||
      (safeStreak >= 100 && safeStreak % 100 === 0)
    ) {
      return 'milestone_major';
    }
    if (WEEKLY_MILESTONE_DAYS.has(safeStreak)) {
      return 'milestone_weekly';
    }
    if (safeHour >= 18 || safeHour < 5) {
      return 'done_camp';
    }
    if (safeStreak >= 7) {
      return 'streak_fire';
    }
    return 'aman';
  }

  // Priority 3: Not practiced today yet, streak still alive (daysSinceLastActive <= 1)
  if (safeStreak > 0 && (safeDaysSince == null || safeDaysSince <= 1)) {
    if (safeHour >= 21) return 'panik';
    if (safeHour >= 17) return 'nudge_evening';
    return 'semangat';
  }

  // Priority 4: Absent / rarely opened
  if (
    safeDaysSince != null &&
    (safeDaysSince >= 2 || (safeStreak <= 0 && safeDaysSince >= 1))
  ) {
    if (safeDaysSince <= 2) return 'absent_peek';
    if (safeDaysSince === 3) return 'absent_waiting';
    if (safeDaysSince === 4) return 'absent_search';
    if (safeDaysSince <= 6) return 'absent_raincloud';
    if (safeDaysSince <= 8) return 'absent_sleep';
    if (safeDaysSince <= 11) return 'absent_abandoned';
    return 'absent_sprout';
  }

  // Priority 5: New user / default
  return DEFAULT_WIDGET_VARIANT;
}

/**
 * Resolves live anti-stale widget state purely from stored snapshot fields + current WIB clock.
 * Derives practicedToday, isFreezeStillValid, effectiveStreakCount, and variantKey dynamically.
 */
export function resolveDynamicWidgetState({
  storedStreakCount = 0,
  lastActiveDateWib = null,
  isFreezeActive = false,
  freezeValidUntilWib = null,
  todayWib = null,
  hourWib = null,
  dayOfYear = null,
} = {}) {
  const clock = getWibClock();
  const safeTodayWib = isValidWibDateKey(todayWib) ? todayWib.trim() : clock.todayWib;
  const safeHourWib =
    typeof hourWib === 'number' && Number.isFinite(hourWib)
      ? ((Math.floor(hourWib) % 24) + 24) % 24
      : clock.hourWib;
  const safeDayOfYear =
    typeof dayOfYear === 'number' && Number.isFinite(dayOfYear)
      ? Math.floor(dayOfYear)
      : clock.dayOfYear;

  const cleanLastActive = isValidWibDateKey(lastActiveDateWib)
    ? lastActiveDateWib.trim()
    : null;
  const cleanFreezeUntil = isValidWibDateKey(freezeValidUntilWib)
    ? freezeValidUntilWib.trim()
    : null;
  const safeStoredStreak = Math.max(0, Math.floor(Number(storedStreakCount) || 0));

  const daysSinceLastActive = computeDaysSinceLastActiveWib(cleanLastActive, safeTodayWib);
  const practicedToday = Boolean(cleanLastActive && cleanLastActive === safeTodayWib);

  const isFreezeStillValid = Boolean(
    isFreezeActive === true &&
      !practicedToday &&
      safeStoredStreak > 0 &&
      (cleanFreezeUntil
        ? safeTodayWib <= cleanFreezeUntil
        : daysSinceLastActive != null && daysSinceLastActive <= 2)
  );

  const effectiveStreakCount =
    practicedToday || daysSinceLastActive === 1 || isFreezeStillValid
      ? safeStoredStreak
      : 0;

  const variantKey = selectWidgetVariant({
    streakCount: effectiveStreakCount,
    practicedToday,
    isFreezeActive: isFreezeStillValid,
    freezeValidUntilWib: cleanFreezeUntil,
    daysSinceLastActive,
    todayWib: safeTodayWib,
    hourWib: safeHourWib,
    dayOfYear: safeDayOfYear,
  });

  return {
    practicedToday,
    daysSinceLastActive,
    isFreezeStillValid,
    effectiveStreakCount,
    variantKey,
    todayWib: safeTodayWib,
    hourWib: safeHourWib,
    dayOfYear: safeDayOfYear,
  };
}

// Adaptive contrast tokens calibrated from measured text-region luminance of all 17 artworks.
// Light tone uses #FFFFFFEB frosted scrim (92% opacity) + deep pine ink (#0F1B17 / #263A32);
// Dark tone uses #0B1418D4 deep obsidian scrim (83% opacity) + crisp #FFFFFF / #E5F0EC text.
// Every foreground/scrim pair exceeds WCAG AA >= 4.5:1 even under worst-case backdrop pixels.
const LIGHT_TONE_BASE = Object.freeze({
  tone: 'light',
  scrimColor: '#FFFFFFEB',
  textColor: '#0F1B17',
  subtextColor: '#263A32',
});

const DARK_TONE_BASE = Object.freeze({
  tone: 'dark',
  scrimColor: '#0B1418D4',
  textColor: '#FFFFFF',
  subtextColor: '#E5F0EC',
});

const VARIANT_PRESENTATION_MAP = Object.freeze({
  aman: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#5B21B6EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#5B21B6',
    progressFill: '#7C3AED',
    symbol: '✓',
  }),
  beku: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#0369A1EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#0369A1',
    progressFill: '#0284C7',
    symbol: '❄',
  }),
  panik: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#991B1BEE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#B91C1C',
    progressFill: '#DC2626',
    symbol: '!',
  }),
  semangat: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#065F46F2',
    badgeText: '#FFFFFF',
    ctaBg: '#047857',
    ctaText: '#FFFFFF',
    progressFill: '#059669',
    symbol: '★',
  }),
  nudge_evening: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#9A3412EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#9A3412',
    progressFill: '#EA580C',
    symbol: '◷',
  }),
  streak_fire: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#9A3412F2',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#9A3412',
    progressFill: '#D97706',
    symbol: '▲',
  }),
  freeze_shield: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#075985F2',
    badgeText: '#FFFFFF',
    ctaBg: '#0369A1',
    ctaText: '#FFFFFF',
    progressFill: '#0284C7',
    symbol: '❄',
  }),
  milestone_weekly: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#92400EF2',
    badgeText: '#FFFFFF',
    ctaBg: '#B45309',
    ctaText: '#FFFFFF',
    progressFill: '#D97706',
    symbol: '★',
  }),
  milestone_major: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#78350FEE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#78350F',
    progressFill: '#D97706',
    symbol: '♛',
  }),
  done_camp: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#065F46EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#065F46',
    progressFill: '#10B981',
    symbol: '✓',
  }),
  absent_peek: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#1E3A5FF2',
    badgeText: '#FFFFFF',
    ctaBg: '#047857',
    ctaText: '#FFFFFF',
    progressFill: '#059669',
    symbol: '•',
  }),
  absent_waiting: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#334155F2',
    badgeText: '#FFFFFF',
    ctaBg: '#047857',
    ctaText: '#FFFFFF',
    progressFill: '#059669',
    symbol: '•',
  }),
  absent_search: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#1E40AFF2',
    badgeText: '#FFFFFF',
    ctaBg: '#1D4ED8',
    ctaText: '#FFFFFF',
    progressFill: '#2563EB',
    symbol: '•',
  }),
  absent_raincloud: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#334155EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#1E293B',
    progressFill: '#475569',
    symbol: '•',
  }),
  absent_sleep: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#4C1D95F2',
    badgeText: '#FFFFFF',
    ctaBg: '#5B21B6',
    ctaText: '#FFFFFF',
    progressFill: '#6D28D9',
    symbol: '•',
  }),
  absent_abandoned: Object.freeze({
    ...DARK_TONE_BASE,
    badgeBg: '#3F3F46EE',
    badgeText: '#FFFFFF',
    ctaBg: '#FFFFFF',
    ctaText: '#27272A',
    progressFill: '#52525B',
    symbol: '•',
  }),
  absent_sprout: Object.freeze({
    ...LIGHT_TONE_BASE,
    badgeBg: '#065F46F2',
    badgeText: '#FFFFFF',
    ctaBg: '#047857',
    ctaText: '#FFFFFF',
    progressFill: '#059669',
    symbol: '✦',
  }),
});

export function getWidgetVariantPresentation(variantKey) {
  const key = normalizeWidgetVariantKey(variantKey);
  return {
    variantKey: key,
    ...(VARIANT_PRESENTATION_MAP[key] || VARIANT_PRESENTATION_MAP[DEFAULT_WIDGET_VARIANT]),
  };
}

/**
 * Returns compact Indonesian microcopy tailored to fit 2x2, 4x2, and 4x4 widgets cleanly.
 */
export function getWidgetMicrocopy(variantKey, { streakCount = 0, daysSinceLastActive = null } = {}) {
  const key = normalizeWidgetVariantKey(variantKey);
  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const safeDays =
    typeof daysSinceLastActive === 'number' && Number.isFinite(daysSinceLastActive)
      ? Math.max(0, Math.floor(daysSinceLastActive))
      : null;

  switch (key) {
    case 'aman':
      return {
        title: 'Target hari ini aman',
        subtitle: safeStreak > 0 ? `Streak ${safeStreak} hari tetap menyala` : 'Sesi hari ini sudah tercatat',
        smallLabel: 'Aman hari ini',
        ctaLabel: 'Lanjut Eksplor',
      };
    case 'beku':
      return {
        title: 'Streak terlindungi es',
        subtitle: 'Selesaikan 1 sesi untuk cairkan lagi',
        smallLabel: 'Streak Beku',
        ctaLabel: 'Cairkan Streak',
      };
    case 'freeze_shield':
      return {
        title: 'Perisai streak aktif',
        subtitle: 'Belajar 1 sesi agar ritme kembali hangat',
        smallLabel: 'Perisai Aktif',
        ctaLabel: 'Lanjut Belajar',
      };
    case 'panik':
      return {
        title: 'Waktunya hampir habis!',
        subtitle: 'Kejar 1 sesi sebelum 00:00 WIB',
        smallLabel: 'Selamatkan!',
        ctaLabel: 'Gas 1 Sesi',
      };
    case 'nudge_evening':
      return {
        title: 'Sore santai, 1 pos yuk',
        subtitle: safeStreak > 0 ? `Jaga streak ${safeStreak} harimu sore ini` : 'Luangkan 3 menit bersama Raka',
        smallLabel: 'Sore ini yuk',
        ctaLabel: 'Mulai Singkat',
      };
    case 'streak_fire':
      return {
        title: `Menyala ${safeStreak} hari!`,
        subtitle: 'Ritme belajar sedang di puncak',
        smallLabel: `${safeStreak} Hari Api`,
        ctaLabel: 'Tambah XP',
      };
    case 'milestone_weekly':
      return {
        title: `Tembus ${safeStreak} hari!`,
        subtitle: 'Konsistensi mingguan luar biasa',
        smallLabel: `Rekor ${safeStreak} Hr`,
        ctaLabel: 'Lihat Progres',
      };
    case 'milestone_major':
      return {
        title: `Puncak ${safeStreak} hari!`,
        subtitle: 'Pencapaian besar pendaki Ekonomi',
        smallLabel: `Legenda ${safeStreak} Hr`,
        ctaLabel: 'Rayakan',
      };
    case 'done_camp':
      return {
        title: 'Tenda aman malam ini',
        subtitle: 'Istirahat tenang, lanjut besok lagi',
        smallLabel: 'Aman Malam',
        ctaLabel: 'Buka Catatan',
      };
    case 'absent_peek':
      return {
        title: 'Raka mengintip nih',
        subtitle: 'Yuk kembali 1 sesi ringan hari ini',
        smallLabel: 'Kangen nih',
        ctaLabel: 'Sapa Raka',
      };
    case 'absent_waiting':
      return {
        title: 'Raka menunggu di pos',
        subtitle: safeDays ? `${safeDays} hari belum naik gunung` : 'Ayo buka 1 latihan singkat',
        smallLabel: 'Menunggumu',
        ctaLabel: 'Lanjut Pos',
      };
    case 'absent_search':
      return {
        title: 'Raka mencarimu di jalur',
        subtitle: 'Satu soal HOTS cukup untuk mulai lagi',
        smallLabel: 'Di mana kamu?',
        ctaLabel: 'Kembali Belajar',
      };
    case 'absent_raincloud':
      return {
        title: 'Jalur sedang mendung',
        subtitle: 'Cerah lagi begitu kamu mulai 1 sesi',
        smallLabel: 'Jalur Mendung',
        ctaLabel: 'Mulai Lagi',
      };
    case 'absent_sleep':
      return {
        title: 'Raka ketiduran di pos',
        subtitle: 'Bangunkan lagi dengan 1 kuis ringan',
        smallLabel: 'Raka Tidur',
        ctaLabel: 'Bangunkan',
      };
    case 'absent_abandoned':
      return {
        title: 'Pos mulai berdebu',
        subtitle: 'Tidak apa pelan, mulai ulang hari ini',
        smallLabel: 'Ayo Kembali',
        ctaLabel: 'Mulai Baru',
      };
    case 'absent_sprout':
      return {
        title: 'Tunas baru siap tumbuh',
        subtitle: 'Langkah ke-1 selalu bisa dimulai lagi',
        smallLabel: 'Awal Baru',
        ctaLabel: 'Mulai Hari 1',
      };
    case 'semangat':
    default:
      return {
        title: 'Siap naik 1 pos hari ini?',
        subtitle: safeStreak > 0 ? `Lanjutkan streak ${safeStreak} harimu` : 'Mulai sesi singkat bersama Raka',
        smallLabel: 'Ayo Belajar',
        ctaLabel: 'Mulai Pos',
      };
  }
}

/**
 * Picks a deterministic or random different variant key for the Settings "Acak Pratinjau" button.
 */
export function pickNextPreviewVariant(currentVariantKey, randomFn = Math.random) {
  const current = normalizeWidgetVariantKey(currentVariantKey);
  const candidates = WIDGET_VARIANT_KEYS.filter((k) => k !== current);
  if (!candidates.length) return DEFAULT_WIDGET_VARIANT;
  const raw = typeof randomFn === 'function' ? Number(randomFn()) : Math.random();
  const normalized = Number.isFinite(raw) ? Math.abs(raw) % 1 : 0;
  const idx = Math.min(candidates.length - 1, Math.floor(normalized * candidates.length));
  return candidates[idx];
}

/**
 * Deadlock-free gatekeeper for the post-lesson Duolingo-style WidgetPinPromptModal.
 */
export function shouldShowPostLessonWidgetPrompt({
  isLoggedIn = false,
  hasHydratedPromptState = false,
  completedLessonEventId = null,
  lastHandledLessonEventId = null,
  streakCelebrationShownForThisCompletion = false,
  streakCount = 0,
  isWidgetPinned = false,
  lastDismissedAtMs = null,
  nowMs = Date.now(),
  cooldownDays = 7,
  examGuardActive = false,
  hasActiveBlockingModal = false,
} = {}) {
  if (isLoggedIn !== true) return false;
  if (hasHydratedPromptState !== true) return false;

  const cleanEventId =
    typeof completedLessonEventId === 'string' ? completedLessonEventId.trim() : '';
  const cleanLastHandled =
    typeof lastHandledLessonEventId === 'string' ? lastHandledLessonEventId.trim() : '';
  if (!cleanEventId || cleanEventId === cleanLastHandled) return false;

  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  if (streakCelebrationShownForThisCompletion === true && safeStreak <= 1) {
    return false;
  }

  if (isWidgetPinned) return false;
  if (examGuardActive) return false;
  if (hasActiveBlockingModal) return false;

  if (lastDismissedAtMs != null && Number.isFinite(Number(lastDismissedAtMs))) {
    const safeNow = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    const safeCooldownDays = Math.max(0, Number(cooldownDays) || 0);
    const elapsedMs = safeNow - Number(lastDismissedAtMs);
    if (elapsedMs < safeCooldownDays * DAY_MS) {
      return false;
    }
  }

  return true;
}
