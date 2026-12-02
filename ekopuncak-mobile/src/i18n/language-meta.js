// Standalone language metadata and AI language directive helpers.
// Kept separate from translations.js to avoid circular dependency with ai-config.js.

export const LANGUAGES = [
  /* ASIA (10 Bahasa) */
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

  /* EROPA (10 Bahasa) */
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

  /* AMERIKA UTARA & SELATAN (4 Bahasa) */
  { code: 'en-US', flag: '🇺🇸', name: 'English (US)', nativeName: 'English (US)', region: 'americas', aiName: 'American English', rtl: false, base: 'en' },
  { code: 'es-419', flag: '🇲🇽', name: 'Español (Latin America)', nativeName: 'Español (LatAm)', region: 'americas', aiName: 'Latin American Spanish', rtl: false, base: 'es' },
  { code: 'pt-BR', flag: '🇧🇷', name: 'Português (Brasil)', nativeName: 'Português (BR)', region: 'americas', aiName: 'Brazilian Portuguese', rtl: false, base: 'pt' },
  { code: 'fr-CA', flag: '🇨🇦', name: 'Français (Canada)', nativeName: 'Français (Canada)', region: 'americas', aiName: 'Canadian French', rtl: false, base: 'fr' },

  /* OSEANIA (3 Bahasa) */
  { code: 'en-AU', flag: '🇦🇺', name: 'English (Australia)', nativeName: 'English (AU)', region: 'oceania', aiName: 'Australian English', rtl: false, base: 'en' },
  { code: 'en-NZ', flag: '🇳🇿', name: 'English (New Zealand)', nativeName: 'English (NZ)', region: 'oceania', aiName: 'New Zealand English', rtl: false, base: 'en' },
  { code: 'mi', flag: '🇳🇿', name: 'Te Reo Māori', nativeName: 'Te Reo Māori', region: 'oceania', aiName: 'Te Reo Māori', rtl: false, base: 'mi' },
];

export const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

export function getLangMeta(code = 'id') {
  return LANG_MAP.get(code) || LANG_MAP.get('id');
}

export function getAiLanguageInstruction(code = 'id') {
  const meta = getLangMeta(code);
  if (!meta || meta.code === 'id') {
    return 'Jawab 100% menggunakan Bahasa Indonesia yang jelas, ramah, dan mudah dipahami siswa SMA.';
  }
  return `CRITICAL LANGUAGE DIRECTIVE: You MUST respond 100% in ${meta.aiName} (language code: ${meta.code}). NEVER answer in Indonesian or mix Indonesian or English words unless the target language is English. Translate all economic concepts, accounting terms, and step-by-step explanations naturally into ${meta.aiName}.`;
}
