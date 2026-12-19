import {
  LEAGUE_TIERS as SEASON_LEAGUE_TIERS,
  MAX_TIER_LABEL,
  getSeasonTierProgress,
  getTierBySeasonXp,
} from '../core/season-engine';
import {
  DARK_THEME_COLORS,
  getCardShadow,
  getThemeColors,
  hitSlop,
  LIGHT_THEME_COLORS,
  MIN_TOUCH_TARGET,
  motion,
  palette,
  radius,
  shadows,
  spacing,
  typography,
} from './tokens';

// Backward-compatible static color dictionary used across existing screens.
// New UI code should prefer `getThemeColors(isDark)` or `useTheme().theme`.
export const COLORS = {
  // Primary Pine / Emerald tokens
  pine: palette.pine[700],
  pineDark: palette.pine[800],
  pineSoft: palette.pine[50],
  green: palette.pine[500],
  greenDark: palette.pine[600],
  greenSoft: palette.pine[50],
  emerald: palette.pine[500],
  emeraldDark: palette.pine[600],
  emeraldSoft: palette.pine[50],

  // Semantic & legacy accent aliases (all legacy keys retained)
  sky: palette.legacy.sky,
  skyDark: palette.legacy.skyDark,
  skySoft: palette.legacy.skySoft,
  blue: palette.legacy.blue,
  blueDark: palette.legacy.blueDark,
  blueSoft: palette.legacy.blueSoft,
  indigo: palette.legacy.indigo,
  indigoDark: palette.legacy.indigoDark,
  indigoSoft: palette.legacy.indigoSoft,
  amber: palette.legacy.amber,
  amberDark: palette.legacy.amberDark,
  amberSoft: palette.legacy.amberSoft,
  violet: palette.legacy.violet,
  violetDark: palette.legacy.violetDark,
  violetSoft: palette.legacy.violetSoft,
  pink: palette.legacy.pink,
  pinkDark: palette.legacy.pinkDark,
  pinkSoft: palette.legacy.pinkSoft,
  red: palette.legacy.red,
  redDark: palette.legacy.redDark,
  redSoft: palette.legacy.redSoft,

  // Neutral & surface tokens (synced with Morning Ridge palette)
  ink: palette.neutral.lightText,
  ink2: '#1E2D28',
  text: palette.neutral.lightText,
  slate: palette.neutral.lightTextSecondary,
  slateLight: palette.neutral.lightTextFaint,
  muted: palette.neutral.lightTextMuted,
  textMuted: palette.neutral.lightTextMuted,
  faint: palette.neutral.lightTextFaint,
  bg: palette.neutral.lightBg,
  white: palette.neutral.white,
  card: palette.neutral.lightSurface,
  surface: palette.neutral.lightSurface,
  border: palette.neutral.lightBorder,
  borderStrong: palette.neutral.lightBorderStrong,
  darkStudioBg: palette.legacy.darkStudioBg,
  darkStudioCard: palette.legacy.darkStudioCard,
};

// Backward-compatible layout constants for legacy screens.
// New Phase 1+ components use `spacing`, `radius`, and `shadows` from `./tokens`.
export const UI = {
  screenPad: spacing.base,
  sectionGap: spacing.base,
  cardRadius: 18,
  cardPad: 15,
  cardBorderWidth: 1,
  cardShadow: shadows.card,
  subtleShadow: {
    elevation: 1,
    shadowColor: '#0F1B17',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
};

const KEEP_UPPER_WORDS = new Set([
  'SMA', 'HOTS', 'UTBK', 'SNBT', 'TKA', 'PTN', 'PDF', 'XP', 'OJK', 'APBN', 'APBD',
  'PDB', 'PNB', 'BEP', 'HPP', 'AJP', 'POAC', 'BI', 'IRT', 'AI', 'PPH', 'PPN',
  'UMKM', 'BUMN', 'BUMS', 'KPR', 'SHU', 'FIFO', 'LIFO', 'WIB', 'X', 'XI', 'XII',
  'I', 'II', 'III', 'EKO-X01', 'EKO-XI02', 'EKO-XII03', 'UTBK-HOTS',
]);
const SMALL_ID_WORDS = new Set(['dan', 'di', 'ke', 'dari', 'yang', 'untuk', 'pada', 'dengan', 'atau', 'dalam', 'per']);

export function toSmartTitleCase(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const letters = s.replace(/[^A-Za-z]/g, '');
  const upperCount = (s.match(/[A-Z]/g) || []).length;
  /* Hanya ubah bila string didominasi HURUF KAPITAL (ALL CAPS) */
  if (letters.length < 4 || upperCount / letters.length < 0.72) return s;
  return s
    .split(/(\s+)/)
    .map((tok, idx) => {
      if (!tok.trim()) return tok;
      const clean = tok.replace(/^[^A-Za-z0-9-]+|[^A-Za-z0-9-]+$/g, '');
      const upper = clean.toUpperCase();
      if (KEEP_UPPER_WORDS.has(upper) || /^[A-Z]{2,4}-[A-Z0-9]+$/.test(upper)) {
        return tok.replace(clean, upper);
      }
      const lower = tok.toLowerCase();
      if (idx > 0 && SMALL_ID_WORDS.has(lower)) return lower;
      return lower.replace(/[a-zà-ÿ]/i, (ch) => ch.toUpperCase());
    })
    .join('');
}

export const GRADE_THEME = {
  10: {
    color: '#0EA5E9',
    dark: '#0284C7',
    soft: '#E0F2FE',
    phase: 'Fase E',
    posLabel: 'Pos 1–12',
    title: 'Mikroekonomi & Kelembagaan',
  },
  11: {
    color: '#6366F1',
    dark: '#4F46E5',
    soft: '#E0E7FF',
    phase: 'Fase F1',
    posLabel: 'Pos 13–22',
    title: 'Makroekonomi & Kebijakan',
  },
  12: {
    color: '#10B981',
    dark: '#059669',
    soft: '#ECFDF5',
    phase: 'Fase F2',
    posLabel: 'Pos 23–Puncak 31',
    title: 'Akuntansi & Ekonomi Digital',
  },
};

export const XP_PER_LEVEL = 500;

export const LEVEL_TITLES = [
  'Pendaki Pemula',     // Lv 1-2
  'Penjelajah Lereng',  // Lv 3-4
  'Pemburu Pos',        // Lv 5-6
  'Pendaki Tangguh',    // Lv 7-8
  'Penakluk Tebing',    // Lv 9-10
  'Ranger Ekonomi',     // Lv 11-12
  'Sang Navigator',     // Lv 13-14
  'Legenda Puncak',     // Lv 15+
];

export const LEAGUE_TIERS = SEASON_LEAGUE_TIERS;

export function getLevelInfo(xp = 0) {
  const clean = Math.max(0, Number(xp) || 0);
  const level = Math.floor(clean / XP_PER_LEVEL) + 1;
  const into = clean % XP_PER_LEVEL;
  const pct = Math.min(100, Math.round((into / XP_PER_LEVEL) * 100));
  const titleIdx = Math.min(LEVEL_TITLES.length - 1, Math.floor((level - 1) / 2));
  return {
    level,
    into,
    needed: XP_PER_LEVEL,
    toNext: XP_PER_LEVEL - into,
    pct,
    title: LEVEL_TITLES[titleIdx] || 'Pendaki Pemula',
  };
}

export function getLeagueForXP(xp = 0) {
  return getTierBySeasonXp(xp);
}

// Re-export centralized design tokens for convenience
export {
  DARK_THEME_COLORS,
  getCardShadow,
  getSeasonTierProgress,
  getThemeColors,
  hitSlop,
  LIGHT_THEME_COLORS,
  MAX_TIER_LABEL,
  MIN_TOUCH_TARGET,
  motion,
  palette,
  radius,
  shadows,
  spacing,
  typography,
};
