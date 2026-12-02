// Static require() asset registry for all 7 EkoPuncak League rank emblems (Metro Bundler / Expo Go safe)
export const RANK_ASSETS = {
  bronze: require('../../assets/ranks/rank_bronze.png'),
  silver: require('../../assets/ranks/rank_silver.png'),
  gold: require('../../assets/ranks/rank_gold.png'),
  sapphire: require('../../assets/ranks/rank_sapphire.png'),
  emerald: require('../../assets/ranks/rank_emerald.png'),
  diamond: require('../../assets/ranks/rank_diamond.png'),
  zenith: require('../../assets/ranks/rank_zenith.png'),
};

export const RANK_TIER_META = {
  bronze: {
    id: 'bronze',
    name: 'Liga Perunggu',
    shortName: 'Perunggu',
    glowColor: '#CD7F32',
    accentColor: '#D97706',
    secondaryGlow: '#F59E0B',
    bannerLight: ['#FFF7ED', '#FFEDD5'],
    bannerDark: ['#2B1B12', '#1C1410'],
    borderColor: '#F59E0B',
  },
  silver: {
    id: 'silver',
    name: 'Liga Perak',
    shortName: 'Perak',
    glowColor: '#38BDF8',
    accentColor: '#64748B',
    secondaryGlow: '#94A3B8',
    bannerLight: ['#F1F5F9', '#E0F2FE'],
    bannerDark: ['#172030', '#111827'],
    borderColor: '#94A3B8',
  },
  gold: {
    id: 'gold',
    name: 'Liga Emas',
    shortName: 'Emas',
    glowColor: '#F59E0B',
    accentColor: '#D97706',
    secondaryGlow: '#FBBF24',
    bannerLight: ['#FFFBEB', '#FEF3C7'],
    bannerDark: ['#2A200D', '#1C160C'],
    borderColor: '#F59E0B',
  },
  sapphire: {
    id: 'sapphire',
    name: 'Liga Safir',
    shortName: 'Safir',
    glowColor: '#2563EB',
    accentColor: '#0284C7',
    secondaryGlow: '#38BDF8',
    bannerLight: ['#EFF6FF', '#DBEAFE'],
    bannerDark: ['#101D38', '#0C1426'],
    borderColor: '#3B82F6',
  },
  emerald: {
    id: 'emerald',
    name: 'Liga Zamrud',
    shortName: 'Zamrud',
    glowColor: '#10B981',
    accentColor: '#059669',
    secondaryGlow: '#FBBF24',
    bannerLight: ['#ECFDF5', '#D1FAE5'],
    bannerDark: ['#0D2820', '#0A1C17'],
    borderColor: '#10B981',
  },
  diamond: {
    id: 'diamond',
    name: 'Liga Berlian',
    shortName: 'Berlian',
    glowColor: '#38BDF8',
    accentColor: '#0284C7',
    secondaryGlow: '#A5F3FC',
    bannerLight: ['#E0F2FE', '#ECFEFF'],
    bannerDark: ['#0C2238', '#0B172A'],
    borderColor: '#38BDF8',
  },
  zenith: {
    id: 'zenith',
    name: 'Liga Zenit',
    shortName: 'Zenit',
    glowColor: '#A855F7',
    accentColor: '#7E22CE',
    secondaryGlow: '#F59E0B',
    bannerLight: ['#F3E8FF', '#FEF3C7'],
    bannerDark: ['#24113A', '#130D24'],
    borderColor: '#C084FC',
  },
};

export function normalizeRankTier(tier) {
  let raw = tier;
  if (raw && typeof raw === 'object') {
    raw = raw.id || raw.slug || raw.leagueTier || raw.name || raw.label || 'bronze';
  }
  const s = String(raw || 'bronze').toLowerCase().trim();
  if (s.includes('zenit') || s.includes('zenith')) return 'zenith';
  if (s.includes('berlian') || s.includes('diamond')) return 'diamond';
  if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
  if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
  if (s.includes('emas') || s.includes('gold')) return 'gold';
  if (s.includes('perak') || s.includes('silver')) return 'silver';
  return 'bronze';
}

export default RANK_ASSETS;
