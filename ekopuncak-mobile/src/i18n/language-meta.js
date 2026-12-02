// Standalone language metadata, canonical storage keys, and AI language directives.
// Kept dependency-free so ai-config.js and i18n modules never form a require cycle.

export const CANONICAL_LANG_KEY = 'ekopuncak_lang';
export const LEGACY_LANG_KEY = 'ekopuncak_language_code';

export const REGIONS = [
  { id: 'asia', labelKey: 'lang.region.asia', fallback: 'Asia' },
  { id: 'europe', labelKey: 'lang.region.europe', fallback: 'Eropa' },
  { id: 'americas', labelKey: 'lang.region.americas', fallback: 'Amerika Utara & Selatan' },
  { id: 'oceania', labelKey: 'lang.region.oceania', fallback: 'Oseania' },
];

export const LANGUAGES = [
  // Asia (10)
  { code: 'id', flag: '🇮🇩', name: 'Bahasa Indonesia', nativeName: 'Bahasa Indonesia', region: 'asia', aiName: 'Bahasa Indonesia', rtl: false, base: 'id' },
  { code: 'ms', flag: '🇲🇾', name: 'Bahasa Melayu', nativeName: 'Bahasa Melayu', region: 'asia', aiName: 'Malay (Bahasa Melayu)', rtl: false, base: 'ms' },
  { code: 'ja', flag: '🇯🇵', name: '日本語 (Japanese)', nativeName: '日本語', region: 'asia', aiName: 'Japanese (日本語)', rtl: false, base: 'ja' },
  { code: 'ko', flag: '🇰🇷', name: '한국어 (Korean)', nativeName: '한국어', region: 'asia', aiName: 'Korean (한국어)', rtl: false, base: 'ko' },
  { code: 'zh', flag: '🇨🇳', name: '中文 (Mandarin - Simplified)', nativeName: '简体中文', region: 'asia', aiName: 'Simplified Chinese (简体中文)', rtl: false, base: 'zh' },
  { code: 'th', flag: '🇹🇭', name: 'ไทย (Thai)', nativeName: 'ภาษาไทย', region: 'asia', aiName: 'Thai (ภาษาไทย)', rtl: false, base: 'th' },
  { code: 'vi', flag: '🇻🇳', name: 'Tiếng Việt (Vietnamese)', nativeName: 'Tiếng Việt', region: 'asia', aiName: 'Vietnamese (Tiếng Việt)', rtl: false, base: 'vi' },
  { code: 'tl', flag: '🇵🇭', name: 'Filipino / Tagalog', nativeName: 'Filipino', region: 'asia', aiName: 'Filipino / Tagalog', rtl: false, base: 'tl' },
  { code: 'hi', flag: '🇮🇳', name: 'हिन्दी (Hindi)', nativeName: 'हिन्दी', region: 'asia', aiName: 'Hindi (हिन्दी)', rtl: false, base: 'hi' },
  { code: 'ar', flag: '🇸🇦', name: 'العربية (Arabic)', nativeName: 'العربية', region: 'asia', aiName: 'Arabic (العربية)', rtl: true, base: 'ar' },

  // Eropa (10)
  { code: 'en-GB', flag: '🇬🇧', name: 'English (UK)', nativeName: 'English (UK)', region: 'europe', aiName: 'British English', rtl: false, base: 'en' },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch (German)', nativeName: 'Deutsch', region: 'europe', aiName: 'German (Deutsch)', rtl: false, base: 'de' },
  { code: 'fr', flag: '🇫🇷', name: 'Français (French)', nativeName: 'Français', region: 'europe', aiName: 'French (Français)', rtl: false, base: 'fr' },
  { code: 'es-ES', flag: '🇪🇸', name: 'Español (Spain)', nativeName: 'Español (España)', region: 'europe', aiName: 'Spanish (Spain)', rtl: false, base: 'es' },
  { code: 'it', flag: '🇮🇹', name: 'Italiano (Italian)', nativeName: 'Italiano', region: 'europe', aiName: 'Italian (Italiano)', rtl: false, base: 'it' },
  { code: 'nl', flag: '🇳🇱', name: 'Nederlands (Dutch)', nativeName: 'Nederlands', region: 'europe', aiName: 'Dutch (Nederlands)', rtl: false, base: 'nl' },
  { code: 'pt-PT', flag: '🇵🇹', name: 'Português (Portugal)', nativeName: 'Português (PT)', region: 'europe', aiName: 'European Portuguese', rtl: false, base: 'pt' },
  { code: 'pl', flag: '🇵🇱', name: 'Polski (Polish)', nativeName: 'Polski', region: 'europe', aiName: 'Polish (Polski)', rtl: false, base: 'pl' },
  { code: 'tr', flag: '🇹🇷', name: 'Türkçe (Turkish)', nativeName: 'Türkçe', region: 'europe', aiName: 'Turkish (Türkçe)', rtl: false, base: 'tr' },
  { code: 'ru', flag: '🇷🇺', name: 'Русский (Russian)', nativeName: 'Русский', region: 'europe', aiName: 'Russian (Русский)', rtl: false, base: 'ru' },

  // Amerika Utara & Selatan (4)
  { code: 'en-US', flag: '🇺🇸', name: 'English (US)', nativeName: 'English (US)', region: 'americas', aiName: 'American English', rtl: false, base: 'en' },
  { code: 'es-419', flag: '🇲🇽', name: 'Español (Latin America)', nativeName: 'Español (LatAm)', region: 'americas', aiName: 'Latin American Spanish', rtl: false, base: 'es' },
  { code: 'pt-BR', flag: '🇧🇷', name: 'Português (Brasil)', nativeName: 'Português (BR)', region: 'americas', aiName: 'Brazilian Portuguese', rtl: false, base: 'pt' },
  { code: 'fr-CA', flag: '🇨🇦', name: 'Français (Canada)', nativeName: 'Français (Canada)', region: 'americas', aiName: 'Canadian French', rtl: false, base: 'fr' },

  // Oseania (3)
  { code: 'en-AU', flag: '🇦🇺', name: 'English (Australia)', nativeName: 'English (AU)', region: 'oceania', aiName: 'Australian English', rtl: false, base: 'en' },
  { code: 'en-NZ', flag: '🇳🇿', name: 'English (New Zealand)', nativeName: 'English (NZ)', region: 'oceania', aiName: 'New Zealand English', rtl: false, base: 'en' },
  { code: 'mi', flag: '🇳🇿', name: 'Te Reo Māori', nativeName: 'Te Reo Māori', region: 'oceania', aiName: 'Te Reo Māori', rtl: false, base: 'mi' },
];

export const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

const LOWER_TO_CANONICAL = new Map(LANGUAGES.map((l) => [l.code.toLowerCase(), l.code]));

const LEGACY_ALIASES = {
  en: 'en-US',
  es: 'es-ES',
  pt: 'pt-BR',
  'zh-cn': 'zh',
  'zh-hans': 'zh',
  fil: 'tl',
  in: 'id',
};

export function normalizeLangCode(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return 'id';
  if (LANG_MAP.has(clean)) return clean;
  const lower = clean.toLowerCase().replace(/_/g, '-');
  if (LOWER_TO_CANONICAL.has(lower)) return LOWER_TO_CANONICAL.get(lower);
  if (LEGACY_ALIASES[lower]) return LEGACY_ALIASES[lower];
  const base = lower.split('-')[0];
  if (LOWER_TO_CANONICAL.has(base)) return LOWER_TO_CANONICAL.get(base);
  if (LEGACY_ALIASES[base]) return LEGACY_ALIASES[base];
  return 'id';
}

export function getLangMeta(code = 'id') {
  const norm = normalizeLangCode(code);
  return LANG_MAP.get(norm) || LANG_MAP.get('id');
}

export function isRTLCode(code = 'id') {
  return Boolean(getLangMeta(code)?.rtl);
}

export function getAiLanguageInstruction(code = 'id') {
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') {
    return 'Jawab 100% menggunakan Bahasa Indonesia yang jelas, ramah, dan mudah dipahami siswa SMA.';
  }
  return `CRITICAL LANGUAGE DIRECTIVE: You MUST respond 100% in ${meta.aiName} (language code: ${meta.code}). NEVER answer in Indonesian or mix Indonesian or English words unless the target language is English. Translate all economic concepts, accounting terms, and step-by-step explanations naturally into ${meta.aiName}.`;
}
