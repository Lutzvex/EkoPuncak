// Engine Level Akun 1-100 dan 6 Jenjang Gelar Pendaki (Web & Desktop)
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.utils = root.EK.utils || {};
    root.EK.levelEngine = api;
    root.EK.utils.levelEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const MIN_LEVEL = 1;
  const MAX_LEVEL = 100;
  const BASE_XP_STEP = 500;
  const STEP_INCREMENT = 100;

  const CLIMBER_TITLE_TIERS = Object.freeze([
    Object.freeze({ tier: 1, minLevel: 1, maxLevel: 10, title: 'Pendaki Pemula' }),
    Object.freeze({ tier: 2, minLevel: 11, maxLevel: 25, title: 'Penjelajah Lereng' }),
    Object.freeze({ tier: 3, minLevel: 26, maxLevel: 45, title: 'Penakluk Punggungan' }),
    Object.freeze({ tier: 4, minLevel: 46, maxLevel: 65, title: 'Pendaki Tangguh' }),
    Object.freeze({ tier: 5, minLevel: 66, maxLevel: 89, title: 'Master Puncak' }),
    Object.freeze({ tier: 6, minLevel: 90, maxLevel: 100, title: 'Legenda Olympus' }),
  ]);

  const CLIMBER_TITLES = Object.freeze(CLIMBER_TITLE_TIERS.map((t) => t.title));

  function sanitizeXp(xp) {
    const n = Number(xp);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.floor(n);
  }

  /**
   * Mengembalikan tambahan XP yang dibutuhkan untuk naik dari `level` ke `level + 1`.
   * Untuk level 1..99: 500 + (level - 1) * 100. Untuk Lv. 100 (MAX): 0.
   */
  function xpNeededForNextLevel(level) {
    const raw = Number(level);
    if (!Number.isFinite(raw)) return BASE_XP_STEP;
    const lv = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(raw)));
    if (lv >= MAX_LEVEL) return 0;
    return BASE_XP_STEP + (lv - 1) * STEP_INCREMENT;
  }

  /**
   * Mengembalikan total XP kumulatif minimum untuk mencapai `level` (1..100).
   * Formula kuadratik: 500 * (level - 1) + 50 * (level - 1) * (level - 2).
   * Lv. 1 = 0 XP, Lv. 10 = 8.100 XP, Lv. 11 = 9.500 XP, Lv. 100 (MAX) = 534.600 XP.
   */
  function getXpForLevel(level) {
    const raw = Number(level);
    if (!Number.isFinite(raw) || raw <= MIN_LEVEL) return 0;
    const lv = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(raw)));
    const d = lv - 1;
    return BASE_XP_STEP * d + (STEP_INCREMENT / 2) * d * (d - 1);
  }

  const LEVEL_XP_THRESHOLDS = Object.freeze(
    Array.from({ length: MAX_LEVEL }, (_, idx) => getXpForLevel(idx + 1))
  );

  const MAX_LEVEL_XP = LEVEL_XP_THRESHOLDS[MAX_LEVEL - 1];

  function getLevelFromXp(xp = 0) {
    const safeXp = sanitizeXp(xp);
    if (safeXp <= 0) return MIN_LEVEL;
    if (safeXp >= MAX_LEVEL_XP) return MAX_LEVEL;
    let lo = MIN_LEVEL;
    let hi = MAX_LEVEL;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (LEVEL_XP_THRESHOLDS[mid - 1] <= safeXp) {
        lo = mid;
      } else {
        hi = mid - 1;
      }
    }
    return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, lo));
  }

  function getClimberTitleTier(level = 1) {
    const raw = Number(level);
    const lv = Number.isFinite(raw)
      ? Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.floor(raw)))
      : MIN_LEVEL;
    for (let i = CLIMBER_TITLE_TIERS.length - 1; i >= 0; i -= 1) {
      if (lv >= CLIMBER_TITLE_TIERS[i].minLevel) return CLIMBER_TITLE_TIERS[i];
    }
    return CLIMBER_TITLE_TIERS[0];
  }

  function getClimberTitle(level = 1) {
    return getClimberTitleTier(level).title;
  }

  function getLevelProgress(xp = 0) {
    const safeXp = sanitizeXp(xp);
    const level = getLevelFromXp(safeXp);
    const isMaxLevel = level >= MAX_LEVEL;
    const currentLevelXp = getXpForLevel(level);
    const nextLevelXp = isMaxLevel ? MAX_LEVEL_XP : getXpForLevel(level + 1);
    const lastSpan = Math.max(BASE_XP_STEP, MAX_LEVEL_XP - getXpForLevel(MAX_LEVEL - 1));
    const span = isMaxLevel ? lastSpan : Math.max(BASE_XP_STEP, nextLevelXp - currentLevelXp);
    const into = isMaxLevel ? span : Math.max(0, Math.min(span, safeXp - currentLevelXp));
    const toNext = isMaxLevel ? 0 : Math.max(0, nextLevelXp - safeXp);
    const pct = isMaxLevel ? 100 : Math.max(0, Math.min(100, Math.round((into / span) * 100)));
    const tierObj = getClimberTitleTier(level);

    return {
      level,
      minLevel: MIN_LEVEL,
      maxLevel: MAX_LEVEL,
      isMaxLevel,
      xp: safeXp,
      currentLevelXp,
      nextLevelXp,
      cur: into,
      into,
      need: span,
      needed: span,
      toNext,
      remaining: toNext,
      pct,
      progressPct: pct,
      tier: tierObj.tier,
      title: tierObj.title,
    };
  }

  return Object.freeze({
    MIN_LEVEL,
    MAX_LEVEL,
    BASE_XP_STEP,
    STEP_INCREMENT,
    MAX_LEVEL_XP,
    LEVEL_XP_THRESHOLDS,
    CLIMBER_TITLE_TIERS,
    CLIMBER_TITLES,
    xpNeededForNextLevel,
    getXpForLevel,
    getLevelFromXp,
    getClimberTitleTier,
    getClimberTitle,
    getLevelProgress,
    getLevelInfo: getLevelProgress,
  });
});
