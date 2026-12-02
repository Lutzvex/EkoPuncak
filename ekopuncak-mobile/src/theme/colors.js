import { LEAGUE_TIERS as SEASON_LEAGUE_TIERS, getTierBySeasonXp } from '../core/season-engine';

export const COLORS = {
  green: '#10B981',
  greenDark: '#059669',
  greenSoft: '#ECFDF5',
  emerald: '#10B981',
  emeraldDark: '#059669',
  emeraldSoft: '#ECFDF5',
  sky: '#0EA5E9',
  skyDark: '#0284C7',
  skySoft: '#E0F2FE',
  blue: '#2563EB',
  blueDark: '#1D4ED8',
  blueSoft: '#EFF6FF',
  indigo: '#6366F1',
  indigoDark: '#4F46E5',
  indigoSoft: '#EEF2FF',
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
  ink: '#0F172A',
  ink2: '#1E293B',
  slate: '#475569',
  slateLight: '#94A3B8',
  muted: '#64748B',
  faint: '#94A3B8',
  bg: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  darkStudioBg: '#0F172A',
  darkStudioCard: '#1E293B',
};

export const UI = {
  screenPad: 16,
  sectionGap: 16,
  cardRadius: 18,
  cardPad: 15,
  cardBorderWidth: 1,
  cardShadow: {
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  subtleShadow: {
    elevation: 1,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
};

const KEEP_UPPER_WORDS = new Set([
  'SMA', 'HOTS', 'UTBK', 'SNBT', 'TKA', 'PDF', 'XP', 'OJK', 'APBN', 'APBD',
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
