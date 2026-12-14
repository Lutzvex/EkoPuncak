// EkoPuncak Mobile — Centralized Design System Tokens (Phase 1)
// Single source of truth for Light & Dark color palettes, spacing, concentric radii,
// typography, shadows, motion, and minimum mobile touch targets.
// Contract reference: ekopuncak-mobile/DESIGN_SYSTEM.md

import { Platform } from 'react-native';

/**
 * Primitive color palette.
 * Prefer semantic theme tokens from `getThemeColors(isDark)` in components/screens.
 */
export const palette = Object.freeze({
  pine: Object.freeze({
    50: '#E8F6F0',
    100: '#CBEBDC',
    200: '#B5DFCD',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981',
    600: '#059669',
    700: '#047857', // Light primary CTA & accent text (WCAG AA 5.48:1 on #FFFFFF)
    800: '#065F46', // Light pressed / deep pine (WCAG AAA 7.68:1 on #FFFFFF)
    900: '#064E3B', // Light hero card background (WCAG AAA 9.4:1 with white text)
    950: '#04261B', // Dark onAccent ink (WCAG AAA 9.6:1 on #34D399)
  }),

  neutral: Object.freeze({
    white: '#FFFFFF',
    black: '#000000',
    // Light Mode ("Morning Ridge" — calm Alpine mist canvas)
    lightBg: '#F3F7F4',
    lightBgSoft: '#E8F0EC',
    lightSurface: '#FFFFFF',
    lightSurfaceTinted: '#E3F7ED',
    lightBorderSubtle: '#E9EFEC',
    lightBorder: '#DDE5E1',
    lightBorderStrong: '#C3D0CA',
    lightText: '#0F1B17',          // 17.2:1 on white
    lightTextSecondary: '#3F524B', // 8.3:1 on white
    lightTextMuted: '#576B63',     // 5.69:1 on white (WCAG AA)
    lightTextFaint: '#7D8F88',     // placeholders / disabled only

    // Dark Mode ("Alpine Night" — AMOLED-friendly deep pine-obsidian)
    darkBg: '#0B1210',
    darkBgSoft: '#111B18',
    darkTabBg: '#0F1815',
    darkSurface: '#14201C',
    darkSurfaceElevated: '#1C2B26',
    darkSurfaceTinted: '#132E24',
    darkHeroBg: '#065F46',
    darkBorderSubtle: '#1C2B26',
    darkBorder: '#23342E',
    darkBorderStrong: '#31473F',
    darkText: '#EEF4F1',           // 14.8:1 on darkSurface, no OLED glare
    darkTextSecondary: '#B8C7C0',  // 9.4:1 on darkSurface
    darkTextMuted: '#8BA097',      // 5.94:1 on darkSurface (WCAG AA)
    darkTextFaint: '#63776F',      // placeholders / disabled only
  }),

  semantic: Object.freeze({
    // Strictly for status/meaning (correct, warning, danger, info) — never decorative
    successLight: '#047857',
    successLightSoft: '#E8F7F1',
    successLightBorder: '#B7E4D1',
    successDark: '#34D399',
    successDarkSoft: 'rgba(52, 211, 153, 0.14)',
    successDarkBorder: 'rgba(52, 211, 153, 0.30)',

    warningLight: '#B45309',       // 5.02:1 on white (WCAG AA)
    warningLightAccent: '#D97706',
    warningLightSoft: '#FEF7E6',
    warningLightBorder: '#F5D999',
    warningDark: '#FBBF24',        // 9.5:1 on darkSurface
    warningDarkAccent: '#F59E0B',
    warningDarkSoft: 'rgba(251, 191, 36, 0.14)',
    warningDarkBorder: 'rgba(251, 191, 36, 0.30)',

    dangerLight: '#B91C1C',        // 6.47:1 on white (WCAG AA)
    dangerLightPressed: '#991B1B',
    dangerLightSoft: '#FEF2F2',
    dangerLightBorder: '#FACACA',
    dangerDark: '#F87171',         // 5.96:1 on darkSurface (WCAG AA)
    dangerDarkSolid: '#DC2626',    // 4.83:1 with white text (WCAG AA)
    dangerDarkPressed: '#B91C1C',
    dangerDarkSoft: 'rgba(248, 113, 113, 0.14)',
    dangerDarkBorder: 'rgba(248, 113, 113, 0.30)',

    infoLight: '#0284C7',          // Sky Info for skill mastery (WCAG AA)
    infoLightDark: '#0369A1',
    infoLightSoft: '#EEF7FC',
    infoLightBorder: '#BAE0F5',
    infoDark: '#38BDF8',           // 7.68:1 on darkSurface
    infoDarkSoft: 'rgba(56, 189, 248, 0.14)',
    infoDarkBorder: 'rgba(56, 189, 248, 0.30)',

    // Adventure-Tactile Gamified Accents (Bright Summit Gold, Coral Correction, Sky Mastery, Soluna Violet)
    goldLight: '#FBBF24',          // Bright Summit Gold CTA fill
    goldLightPressed: '#F59E0B',
    goldLightDeep: '#B45309',      // 5.02:1 on white, 4.57:1 on #FEF3C7 (WCAG AA)
    goldLightEdge: '#D97706',      // Vibrant golden 3D bottom lip
    goldLightInk: '#1C1917',       // 11.1:1 on #FBBF24 (WCAG AAA)
    goldLightSoft: '#FEF3C7',
    goldLightBorder: '#FCD34D',
    goldDark: '#FBBF24',
    goldDarkEdge: '#D97706',
    goldDarkInk: '#1C1917',        // 11.1:1 on #FBBF24 (WCAG AAA)
    goldDarkSoft: 'rgba(251, 191, 36, 0.20)',
    goldDarkBorder: 'rgba(251, 191, 36, 0.42)',

    solunaVioletLight: '#7C3AED',  // 5.7:1 with #FFFFFF icon
    solunaVioletDark: '#8B5CF6',
    solunaVioletInkLight: '#6D28D9', // 6.9:1 on white, 6.1:1 on #EDE9FE
    solunaVioletInkDark: '#C4B5FD',  // 9.4:1 on dark surface
    solunaVioletSoftLight: '#F3EEFF',
    solunaVioletBorderLight: '#C4B5FD',
    solunaVioletSoftDark: 'rgba(139, 92, 246, 0.22)',
    solunaVioletBorderDark: 'rgba(167, 139, 250, 0.45)',

    coralLight: '#DC2626',
    coralLightEdge: '#991B1B',
    coralDark: '#F87171',
    coralDarkEdge: '#991B1B',
  }),

  // Playful Alpine Gamification v1.6 tokens (ekopuncak-mobile/DESIGN-expo.md)
  alpine: Object.freeze({
    lightCanvas: '#F8FAF7',
    lightSurface: '#FFFFFF',
    lightBgSoft: '#EEF5EC',
    lightBorder: '#DCE6DF',
    lightCardLip: '#DCE6DF',
    lightInk: '#102318',          // 16.46:1 on #FFFFFF
    lightInkSecondary: '#3B5246', // 8.46:1 on #FFFFFF
    lightInkMuted: '#526A5E',     // 5.86:1 on #FFFFFF (WCAG AA)
    headerWashLight: Object.freeze(['#D9F2A6', '#EDF8D8', '#F8FAF7']),
    headerWashTopLight: '#D9F2A6',

    darkCanvas: '#0B1310',
    darkSurface: '#131F1A',
    darkSurfaceElevated: '#1A2B24',
    darkBorder: '#22362D',
    darkCardLip: '#0D1612',
    darkInk: '#F1F7F3',           // 15.61:1 on #131F1A
    darkInkSecondary: '#B8CEC1',  // 10.20:1 on #131F1A
    darkInkMuted: '#8AA596',      // 6.38:1 on #131F1A (WCAG AA)
    headerWashDark: Object.freeze(['#0B1310', '#0B1310']),
    headerWashTopDark: '#0B1310',

    heroBg: '#14281D',            // 15.54:1 with #FFFFFF
    heroBorderLight: '#244732',
    heroBorderDark: '#2E5C41',
    heroLip: '#0C1A12',
    heroTrack: '#1E3A2A',
    heroText: '#FFFFFF',
    heroSubtext: '#C6DFD0',       // 11.00:1 on #14281D

    ctaPrimary: '#58CC02',        // 8.24:1 with #0B1F13 (WCAG AAA)
    ctaPrimaryPressed: '#4EB800',
    ctaPrimaryLip: '#3E9200',
    ctaPrimaryInk: '#0B1F13',
    accentLime: '#84CC16',        // 7.87:1 on #14281D, 8.58:1 on #131F1A
    forestText: '#2D7A00',        // 5.14:1 on #F8FAF7 (WCAG AA)
    forestSoft: '#EEF8E4',
    forestInkSoft: '#266B00',     // 6.02:1 on #EEF8E4
    pineFill: '#15803D',          // 5.02:1 with #FFFFFF (WCAG AA)
    pinePressed: '#166534',
    pineLip: '#14532D',

    o2Sky: '#0EA5E9',
    o2SkyTextLight: '#0369A1',    // 5.93:1 on #FFFFFF
    o2SkyTextDark: '#38BDF8',     // 7.91:1 on #131F1A
    o2SkySoftLight: '#E0F2FE',
    o2SkySoftDark: 'rgba(56, 189, 248, 0.16)',
    o2SkyBorderLight: '#BAE6FD',
    o2SkyBorderDark: 'rgba(56, 189, 248, 0.34)',

    streakAmberTextLight: '#B45309', // 5.02:1 on #FFFFFF
    streakAmberTextDark: '#FBBF24',  // 10.16:1 on #131F1A
    streakAmberFill: '#F59E0B',
    streakAmberSoftLight: '#FEF3C7',
    streakAmberSoftDark: 'rgba(251, 191, 36, 0.16)',
    streakAmberBorderLight: '#FCD34D',
    streakAmberBorderDark: 'rgba(251, 191, 36, 0.36)',
  }),

  // Legacy accents kept ONLY for backward compatibility with untouched existing screens.
  // Do NOT use indigo/violet/pink in new Phase 1+ components or screens.
  legacy: Object.freeze({
    sky: '#0EA5E9',
    skyDark: '#0284C7',
    skySoft: '#E0F2FE',
    blue: '#2563EB',
    blueDark: '#1D4ED8',
    blueSoft: '#EFF6FF',
    indigo: '#6366F1',
    indigoDark: '#4F46E5',
    indigoSoft: '#EEF2FF',
    indigoDarkMode: '#818CF8',
    indigoDarkModeSoft: 'rgba(99, 102, 241, 0.18)',
    amber: '#F59E0B',
    amberDark: '#D97706',
    amberSoft: '#FEF3C7',
    violet: '#7C3AED',
    violetDark: '#6D28D9',
    violetSoft: '#F5F3FF',
    pink: '#EC4899',
    pinkDark: '#BE185D',
    pinkSoft: '#FCE7F3',
    red: '#EF4444',
    redDark: '#DC2626',
    redSoft: '#FEE2E2',
    darkStudioBg: '#0F172A',
    darkStudioCard: '#1E293B',
  }),
});

const LIGHT_THEME_BASE = Object.freeze({
  isDark: false,
  statusBarStyle: 'dark',

  // 1 Main Background + 1 Card Surface (Playful Alpine Light Mode)
  bg: palette.alpine.lightCanvas,
  bgSoft: palette.alpine.lightBgSoft,
  bgSubtle: palette.alpine.lightBgSoft,
  card: palette.alpine.lightSurface,
  surface: palette.alpine.lightSurface,
  surfaceAlt: palette.alpine.lightBgSoft,
  elevated: palette.alpine.lightBgSoft,
  surfaceElevated: palette.alpine.lightSurface,
  surfaceTinted: palette.neutral.lightSurfaceTinted,
  inputBg: palette.alpine.lightCanvas,
  tabBg: palette.alpine.lightSurface,
  headerWash: palette.alpine.headerWashLight,
  headerWashTop: palette.alpine.headerWashTopLight,
  cardLip: palette.alpine.lightCardLip,

  // Text Hierarchy (WCAG AA verified)
  text: palette.alpine.lightInk,
  textSecondary: palette.alpine.lightInkSecondary,
  muted: palette.alpine.lightInkMuted,
  textMuted: palette.alpine.lightInkMuted,
  faint: palette.neutral.lightTextFaint,
  textFaint: palette.neutral.lightTextFaint,

  // Borders & Hairlines
  borderSubtle: palette.neutral.lightBorderSubtle,
  border: palette.alpine.lightBorder,
  borderStrong: palette.neutral.lightBorderStrong,

  // 1 Primary Brand Accent (Alpine Pine / Emerald) + 3D Tactile Bottom Edges
  accent: palette.pine[700],
  primary: palette.pine[700],
  onAccent: palette.neutral.white,
  accentPressed: palette.pine[800],
  accentDark: palette.pine[800],
  accentEdge: palette.pine[900],
  accentSoft: palette.pine[50],
  accentBorder: palette.pine[200],
  accentSubtle: 'rgba(4, 120, 87, 0.10)',

  // Playful Alpine Gamification CTA & Accent Tokens (v1.6)
  ctaPrimary: palette.alpine.ctaPrimary,
  ctaPrimaryPressed: palette.alpine.ctaPrimaryPressed,
  ctaPrimaryLip: palette.alpine.ctaPrimaryLip,
  ctaPrimaryInk: palette.alpine.ctaPrimaryInk,
  accentLime: palette.alpine.accentLime,
  forestText: palette.alpine.forestText,
  forestSoft: palette.alpine.forestSoft,
  forestInkSoft: palette.alpine.forestInkSoft,
  pineFill: palette.alpine.pineFill,
  pinePressed: palette.alpine.pinePressed,
  pineLip: palette.alpine.pineLip,
  o2Sky: palette.alpine.o2Sky,
  o2SkyText: palette.alpine.o2SkyTextLight,
  o2SkySoft: palette.alpine.o2SkySoftLight,
  o2SkyBorder: palette.alpine.o2SkyBorderLight,
  streakAccent: palette.alpine.streakAmberTextLight,
  streakFill: palette.alpine.streakAmberFill,
  streakSoft: palette.alpine.streakAmberSoftLight,
  streakBorder: palette.alpine.streakAmberBorderLight,

  // Hero Card Surface & 3D Edge (Deep Pine Focal Anchor)
  heroBg: palette.alpine.heroBg,
  heroBgEnd: palette.alpine.heroBg,
  heroEdge: palette.alpine.heroLip,
  heroLip: palette.alpine.heroLip,
  heroBorder: palette.alpine.heroBorderLight,
  heroTrack: palette.alpine.heroTrack,
  heroText: palette.alpine.heroText,
  heroSubtext: palette.alpine.heroSubtext,

  // Adventure-Tactile Gamified Tokens (Bright Summit Gold, Sky Mastery, Coral, Soluna Violet)
  gold: palette.semantic.goldLight,
  goldDark: palette.semantic.goldLightDeep,
  goldPressed: palette.semantic.goldLightPressed,
  goldEdge: palette.semantic.goldLightEdge,
  onGold: palette.semantic.goldLightInk,
  goldSoft: palette.semantic.goldLightSoft,
  goldBorder: palette.semantic.goldLightBorder,
  solunaViolet: palette.semantic.solunaVioletLight,
  solunaVioletInk: palette.semantic.solunaVioletInkLight,
  solunaVioletSoft: palette.semantic.solunaVioletSoftLight,
  solunaVioletBorder: palette.semantic.solunaVioletBorderLight,
  sky: palette.semantic.infoLight,
  skySoft: palette.semantic.infoLightSoft,
  skyBorder: palette.semantic.infoLightBorder,
  coral: palette.semantic.coralLight,
  coralEdge: palette.semantic.coralLightEdge,
  secondaryEdge: palette.neutral.lightBorderStrong,

  // Semantic Status Tokens (Status/Meaning only)
  success: palette.semantic.successLight,
  successSoft: palette.semantic.successLightSoft,
  successBorder: palette.semantic.successLightBorder,

  warning: palette.semantic.warningLight,
  warningSoft: palette.semantic.warningLightSoft,
  warningBorder: palette.semantic.warningLightBorder,

  danger: palette.semantic.dangerLight,
  dangerSolid: palette.semantic.dangerLight,
  dangerPressed: palette.semantic.dangerLightPressed,
  dangerDark: palette.semantic.dangerLightPressed,
  dangerSoft: palette.semantic.dangerLightSoft,
  dangerBorder: palette.semantic.dangerLightBorder,
  onDanger: palette.neutral.white,

  info: palette.semantic.infoLight,
  infoSoft: palette.semantic.infoLightSoft,
  infoBorder: palette.semantic.infoLightBorder,

  // Skeleton & Dynamic-Media Contrast Helpers
  skeletonBase: '#E5ECE9',
  skeletonHighlight: '#F1F5F3',
  iconBackdrop: 'rgba(15, 27, 23, 0.56)',
  iconBackdropLight: 'rgba(255, 255, 255, 0.88)',
  scrim: 'rgba(11, 20, 17, 0.44)',

  // Legacy ThemeContext keys preserved for backward compatibility
  indigo: palette.legacy.indigo,
  indigoDark: palette.legacy.indigoDark,
  indigoSoft: palette.legacy.indigoSoft,
  amber: palette.semantic.warningLightAccent,
  amberDark: palette.semantic.warningLight,
  amberSoft: palette.semantic.warningLightSoft,
});

const DARK_THEME_BASE = Object.freeze({
  isDark: true,
  statusBarStyle: 'light',

  // 1 Main Background + 1 Card Surface (Playful Alpine Night Camp)
  bg: palette.alpine.darkCanvas,
  bgSoft: palette.neutral.darkBgSoft,
  bgSubtle: palette.neutral.darkBgSoft,
  card: palette.alpine.darkSurface,
  surface: palette.alpine.darkSurface,
  surfaceAlt: palette.alpine.darkSurfaceElevated,
  elevated: palette.alpine.darkSurfaceElevated,
  surfaceElevated: palette.alpine.darkSurfaceElevated,
  surfaceTinted: palette.neutral.darkSurfaceTinted,
  inputBg: palette.neutral.darkBgSoft,
  tabBg: palette.neutral.darkTabBg,
  headerWash: palette.alpine.headerWashDark,
  headerWashTop: palette.alpine.headerWashTopDark,
  cardLip: palette.alpine.darkCardLip,

  // Text Hierarchy (WCAG AA verified, zero harsh white glare)
  text: palette.alpine.darkInk,
  textSecondary: palette.alpine.darkInkSecondary,
  muted: palette.alpine.darkInkMuted,
  textMuted: palette.alpine.darkInkMuted,
  faint: palette.neutral.darkTextFaint,
  textFaint: palette.neutral.darkTextFaint,

  // Borders & Hairlines (subtle, no heavy cuts)
  borderSubtle: palette.neutral.darkBorderSubtle,
  border: palette.alpine.darkBorder,
  borderStrong: palette.neutral.darkBorderStrong,

  // 1 Primary Brand Accent (Alpine Pine / Emerald Luminous) + 3D Tactile Edges
  accent: palette.pine[400],
  primary: palette.pine[400],
  onAccent: palette.pine[950],
  accentPressed: palette.pine[500],
  accentDark: palette.pine[500],
  accentEdge: palette.pine[700],
  accentSoft: 'rgba(52, 211, 153, 0.14)',
  accentBorder: 'rgba(52, 211, 153, 0.30)',
  accentSubtle: 'rgba(52, 211, 153, 0.12)',

  // Playful Alpine Gamification CTA & Accent Tokens (v1.6)
  ctaPrimary: palette.alpine.ctaPrimary,
  ctaPrimaryPressed: palette.alpine.ctaPrimaryPressed,
  ctaPrimaryLip: palette.alpine.ctaPrimaryLip,
  ctaPrimaryInk: palette.alpine.ctaPrimaryInk,
  accentLime: palette.alpine.accentLime,
  forestText: palette.alpine.accentLime,
  forestSoft: 'rgba(88, 204, 2, 0.16)',
  forestInkSoft: palette.alpine.accentLime,
  pineFill: palette.alpine.pineFill,
  pinePressed: palette.alpine.pinePressed,
  pineLip: palette.alpine.pineLip,
  o2Sky: palette.alpine.o2Sky,
  o2SkyText: palette.alpine.o2SkyTextDark,
  o2SkySoft: palette.alpine.o2SkySoftDark,
  o2SkyBorder: palette.alpine.o2SkyBorderDark,
  streakAccent: palette.alpine.streakAmberTextDark,
  streakFill: palette.alpine.streakAmberFill,
  streakSoft: palette.alpine.streakAmberSoftDark,
  streakBorder: palette.alpine.streakAmberBorderDark,

  // Hero Card Surface & 3D Edge (Deep Pine Focal Anchor)
  heroBg: palette.alpine.heroBg,
  heroBgEnd: palette.alpine.heroBg,
  heroEdge: palette.alpine.heroLip,
  heroLip: palette.alpine.heroLip,
  heroBorder: palette.alpine.heroBorderDark,
  heroTrack: palette.alpine.heroTrack,
  heroText: palette.alpine.heroText,
  heroSubtext: palette.alpine.heroSubtext,

  // Adventure-Tactile Gamified Tokens (Bright Summit Gold, Sky Mastery, Coral, Soluna Violet)
  gold: palette.semantic.goldDark,
  goldDark: palette.semantic.warningDarkAccent,
  goldPressed: palette.semantic.warningDarkAccent,
  goldEdge: palette.semantic.goldDarkEdge,
  onGold: palette.semantic.goldDarkInk,
  goldSoft: palette.semantic.goldDarkSoft,
  goldBorder: palette.semantic.goldDarkBorder,
  solunaViolet: palette.semantic.solunaVioletDark,
  solunaVioletInk: palette.semantic.solunaVioletInkDark,
  solunaVioletSoft: palette.semantic.solunaVioletSoftDark,
  solunaVioletBorder: palette.semantic.solunaVioletBorderDark,
  sky: palette.semantic.infoDark,
  skySoft: palette.semantic.infoDarkSoft,
  skyBorder: palette.semantic.infoDarkBorder,
  coral: palette.semantic.coralDark,
  coralEdge: palette.semantic.coralDarkEdge,
  secondaryEdge: palette.neutral.darkBorderStrong,

  // Semantic Status Tokens (Status/Meaning only)
  success: palette.semantic.successDark,
  successSoft: palette.semantic.successDarkSoft,
  successBorder: palette.semantic.successDarkBorder,

  warning: palette.semantic.warningDark,
  warningSoft: palette.semantic.warningDarkSoft,
  warningBorder: palette.semantic.warningDarkBorder,

  danger: palette.semantic.dangerDark,
  dangerSolid: palette.semantic.dangerDarkSolid,
  dangerPressed: palette.semantic.dangerDarkPressed,
  dangerDark: palette.semantic.dangerDarkSolid,
  dangerSoft: palette.semantic.dangerDarkSoft,
  dangerBorder: palette.semantic.dangerDarkBorder,
  onDanger: palette.neutral.white,

  info: palette.semantic.infoDark,
  infoSoft: palette.semantic.infoDarkSoft,
  infoBorder: palette.semantic.infoDarkBorder,

  // Skeleton & Dynamic-Media Contrast Helpers
  skeletonBase: '#1A2823',
  skeletonHighlight: '#253831',
  iconBackdrop: 'rgba(11, 18, 16, 0.66)',
  iconBackdropLight: 'rgba(238, 244, 241, 0.90)',
  scrim: 'rgba(4, 10, 8, 0.68)',

  // Legacy ThemeContext keys preserved for backward compatibility
  indigo: palette.legacy.indigoDarkMode,
  indigoDark: palette.legacy.indigo,
  indigoSoft: palette.legacy.indigoDarkModeSoft,
  amber: palette.semantic.warningDark,
  amberDark: palette.semantic.warningDarkAccent,
  amberSoft: palette.semantic.warningDarkSoft,
});

export const LIGHT_THEME_COLORS = LIGHT_THEME_BASE;
export const DARK_THEME_COLORS = DARK_THEME_BASE;

/**
 * Resolve semantic theme colors for Light or Dark mode.
 * Optionally applies high-contrast accessibility adjustments.
 */
export function getThemeColors(isDark = false, options = {}) {
  const base = isDark ? DARK_THEME_BASE : LIGHT_THEME_BASE;
  if (!options?.highContrast) return base;
  return {
    ...base,
    borderSubtle: isDark ? '#4B6359' : '#576B63',
    border: isDark ? '#728C82' : '#2C3F38',
    borderStrong: isDark ? '#A5BCB3' : '#0F1B17',
    text: isDark ? '#FFFFFF' : '#000000',
  };
}

/**
 * 4 dp Spacing Scale.
 * Horizontal screen margin is standardized at `spacing.screen` (20 dp).
 */
export const spacing = Object.freeze({
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  screen: 20,
  lg: 24,
  xl: 32,
  xxl: 40,
});

/**
 * Concentric Border Radius Scale.
 * Outer card (24) -> Inner buttons/controls (16) -> Badge (12) -> Chip (10) -> Pill (999).
 */
export const radius = Object.freeze({
  chip: 10,
  badge: 12,
  inner: 16,
  heroCta: 20,
  metricCard: 20,
  checkInCard: 22,
  card: 24,
  pill: 999,
});

/**
 * Two-character Typography System (Display/Heading + High-legibility Study Body).
 * Body styles use generous 1.56-1.60x lineHeight for long HOTS questions & study reading.
 */
const TABULAR_NUMS = Object.freeze({
  fontVariant: ['tabular-nums'],
});

export const typography = Object.freeze({
  display: Object.freeze({
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  }),
  h1: Object.freeze({
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '800',
    letterSpacing: -0.35,
  }),
  h2: Object.freeze({
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '700',
    letterSpacing: -0.25,
  }),
  h3: Object.freeze({
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    letterSpacing: -0.15,
  }),
  body: Object.freeze({
    fontSize: 15,
    lineHeight: 24, // 1.60x for calm study reading
    fontWeight: '400',
    letterSpacing: 0,
  }),
  bodySmall: Object.freeze({
    fontSize: 13.5,
    lineHeight: 21, // 1.56x
    fontWeight: '400',
    letterSpacing: 0,
  }),
  label: Object.freeze({
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.1,
  }),
  caption: Object.freeze({
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    letterSpacing: 0.1,
  }),
  tabularNums: TABULAR_NUMS,
  mono: Object.freeze({
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  }),
});

/**
 * Elevation / Shadow System.
 * Light Mode uses 1 uniform soft card shadow (`card`) and `floating` for overlays.
 * Dark Mode uses `none` and relies on surface elevation + subtle hairline borders.
 */
export const shadows = Object.freeze({
  none: Object.freeze({
    elevation: 0,
    shadowColor: 'transparent',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
  }),
  card: Object.freeze({
    elevation: 2,
    shadowColor: '#0F1B17',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
  }),
  floating: Object.freeze({
    elevation: 6,
    shadowColor: '#0F1B17',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  }),
});

export function getCardShadow(isDark = false) {
  return isDark ? shadows.none : shadows.card;
}

/**
 * Fast, tactile, calm motion tokens (220-280 ms, press scale 0.98).
 */
export const motion = Object.freeze({
  duration: Object.freeze({
    fast: 160,
    normal: 240,
    gentle: 280,
  }),
  pressScale: 0.98,
  spring: Object.freeze({
    tactile: Object.freeze({
      speed: 36,
      bounciness: 3,
      useNativeDriver: true,
    }),
    gentle: Object.freeze({
      speed: 24,
      bounciness: 2,
      useNativeDriver: true,
    }),
  }),
});

/**
 * Standard hitSlop presets & minimum touch target for mobile thumb ergonomics.
 */
export const MIN_TOUCH_TARGET = 48;

export const hitSlop = Object.freeze({
  sm: Object.freeze({ top: 8, bottom: 8, left: 8, right: 8 }),
  default: Object.freeze({ top: 10, bottom: 10, left: 10, right: 10 }),
  icon: Object.freeze({ top: 12, bottom: 12, left: 12, right: 12 }),
  lg: Object.freeze({ top: 14, bottom: 14, left: 14, right: 14 }),
});
