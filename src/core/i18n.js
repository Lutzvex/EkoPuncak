// Static 0ms i18n engine for all 27 EkoPuncak locales (src/core/i18n.js)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const CANONICAL_LANG_KEY = 'ekopuncak_lang';
  const LEGACY_LANG_KEYS = ['ekopuncak_language_code'];
  const LEGACY_LANG_PREFIX = 'ekopuncak_lang_';

  const REGIONS = [
    { id: 'asia', labelKey: 'region.asia', fallback: 'Asia' },
    { id: 'europe', labelKey: 'region.europe', fallback: 'Eropa' },
    { id: 'americas', labelKey: 'region.americas', fallback: 'Amerika Utara & Selatan' },
    { id: 'oceania', labelKey: 'region.oceania', fallback: 'Oseania' },
  ];

  const LANGUAGES = [
    // Asia (10 languages)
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

    // Europe (10 languages)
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

    // North & South America (4 languages)
    { code: 'en-US', flag: '🇺🇸', name: 'English (US)', nativeName: 'English (US)', region: 'americas', aiName: 'American English', rtl: false, base: 'en' },
    { code: 'es-419', flag: '🇲🇽', name: 'Español (Latin America)', nativeName: 'Español (LatAm)', region: 'americas', aiName: 'Latin American Spanish', rtl: false, base: 'es' },
    { code: 'pt-BR', flag: '🇧🇷', name: 'Português (Brasil)', nativeName: 'Português (BR)', region: 'americas', aiName: 'Brazilian Portuguese', rtl: false, base: 'pt' },
    { code: 'fr-CA', flag: '🇨🇦', name: 'Français (Canada)', nativeName: 'Français (Canada)', region: 'americas', aiName: 'Canadian French', rtl: false, base: 'fr' },

    // Oceania (3 languages)
    { code: 'en-AU', flag: '🇦🇺', name: 'English (Australia)', nativeName: 'English (AU)', region: 'oceania', aiName: 'Australian English', rtl: false, base: 'en' },
    { code: 'en-NZ', flag: '🇳🇿', name: 'English (New Zealand)', nativeName: 'English (NZ)', region: 'oceania', aiName: 'New Zealand English', rtl: false, base: 'en' },
    { code: 'mi', flag: '🇳🇿', name: 'Te Reo Māori', nativeName: 'Te Reo Māori', region: 'oceania', aiName: 'Te Reo Māori', rtl: false, base: 'mi' },
  ];

  const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));

  const SHORT_CODE_ALIAS = {
    en: 'en-US',
    es: 'es-ES',
    pt: 'pt-BR',
    'zh-cn': 'zh',
    'zh-sg': 'zh',
    'zh-hans': 'zh',
    'zh-tw': 'zh',
    fil: 'tl',
    'id-id': 'id',
    'ms-my': 'ms',
    'ja-jp': 'ja',
    'ko-kr': 'ko',
    'th-th': 'th',
    'vi-vn': 'vi',
    'hi-in': 'hi',
    'ar-sa': 'ar',
    'de-de': 'de',
    'fr-fr': 'fr',
    'it-it': 'it',
    'nl-nl': 'nl',
    'pl-pl': 'pl',
    'tr-tr': 'tr',
    'ru-ru': 'ru',
    'mi-nz': 'mi',
  };

  const listeners = new Set();
  const knownUiOutputsByLang = new Map();
  const staticValueSetByLang = new Map();

  function getStaticTargetSet(langCode = currentLang) {
    const resolved = normalizeCode(langCode) || 'id';
    if (resolved === 'id') return new Set();
    let cached = staticValueSetByLang.get(resolved);
    if (cached) return cached;
    cached = new Set();
    const dicts = getDicts();
    const d = dicts[resolved];
    if (d && typeof d === 'object') {
      Object.values(d).forEach((v) => {
        if (typeof v === 'string') {
          const s = v.trim();
          if (s) cached.add(s);
        }
      });
    }
    staticValueSetByLang.set(resolved, cached);
    return cached;
  }

  function recordUiOutput(val, langCode = currentLang) {
    if (!val || langCode === 'id') return;
    const trimmed = String(val).trim();
    if (!trimmed) return;
    let set = knownUiOutputsByLang.get(langCode);
    if (!set) {
      set = new Set();
      knownUiOutputsByLang.set(langCode, set);
    }
    if (set.size > 2500) {
      const first = set.values().next().value;
      if (first !== undefined) set.delete(first);
    }
    set.add(trimmed);
  }

  function isKnownUiOutput(raw, langCode = currentLang) {
    const resolved = normalizeCode(langCode) || 'id';
    if (resolved === 'id') return false;
    const s = String(raw || '').trim();
    if (!s) return false;
    const stripped = s.replace(/[:;.,!?•·\-–—]+$/, '').trim();
    const staticSet = getStaticTargetSet(resolved);
    if (staticSet.has(s) || (stripped && staticSet.has(stripped))) return true;
    const dynSet = knownUiOutputsByLang.get(resolved);
    if (dynSet && (dynSet.has(s) || (stripped && dynSet.has(stripped)))) return true;
    return false;
  }

  function getDicts() {
    return (EK && EK.i18nDicts) || {};
  }

  function getBaseDicts() {
    return (EK && EK.i18nBaseDicts) || {};
  }

  function getSourceId() {
    const dicts = getDicts();
    return dicts.id || {};
  }

  function normalizeCode(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (LANG_MAP.has(trimmed)) return trimmed;
    const lower = trimmed.toLowerCase();
    for (const item of LANGUAGES) {
      if (item.code.toLowerCase() === lower) return item.code;
    }
    if (SHORT_CODE_ALIAS[lower]) return SHORT_CODE_ALIAS[lower];
    const base = lower.split(/[-_]/)[0];
    if (LANG_MAP.has(base)) return base;
    if (SHORT_CODE_ALIAS[base]) return SHORT_CODE_ALIAS[base];
    return '';
  }

  function isValidCode(code) {
    return Boolean(normalizeCode(code));
  }

  function isPublicPage() {
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        const sc = document.documentElement.getAttribute('data-page-scope');
        if (sc === 'public') return true;
        if (sc === 'app') return false;
      }
      const p = String((typeof window !== 'undefined' && window.location && window.location.pathname) || '').toLowerCase();
      if (!p || p.includes('app.html')) return false;
      return (
        p.endsWith('/index.html') ||
        p === 'index.html' ||
        p.endsWith('/login.html') ||
        p === 'login.html' ||
        p.endsWith('/privacy.html') ||
        p === 'privacy.html' ||
        p === '/' ||
        p.endsWith('/')
      );
    } catch (e) {
      return false;
    }
  }

  function cleanupLegacyLangKeys() {
    try {
      LEGACY_LANG_KEYS.forEach((k) => localStorage.removeItem(k));
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LEGACY_LANG_PREFIX) === 0) {
          localStorage.removeItem(k);
        }
      }
    } catch (e) {}
  }

  function readCanonicalLangState(userId = '') {
    try {
      const canonical = normalizeCode(localStorage.getItem(CANONICAL_LANG_KEY));
      if (canonical) {
        cleanupLegacyLangKeys();
        return { code: canonical, explicit: true };
      }

      let legacy = '';
      if (userId) {
        legacy = normalizeCode(localStorage.getItem(`${LEGACY_LANG_PREFIX}${String(userId)}`));
      }
      if (!legacy) {
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && k.indexOf(LEGACY_LANG_PREFIX) === 0) {
            const candidate = normalizeCode(localStorage.getItem(k));
            if (candidate) {
              legacy = candidate;
              break;
            }
          }
        }
      }
      if (!legacy) {
        for (let i = 0; i < LEGACY_LANG_KEYS.length; i += 1) {
          const candidate = normalizeCode(localStorage.getItem(LEGACY_LANG_KEYS[i]));
          if (candidate) {
            legacy = candidate;
            break;
          }
        }
      }
      if (legacy) {
        localStorage.setItem(CANONICAL_LANG_KEY, legacy);
        cleanupLegacyLangKeys();
        return { code: legacy, explicit: true };
      }
      cleanupLegacyLangKeys();
    } catch (e) {}
    return { code: 'id', explicit: false };
  }

  function writeCanonicalLang(code) {
    const resolved = normalizeCode(code) || 'id';
    try {
      localStorage.setItem(CANONICAL_LANG_KEY, resolved);
      cleanupLegacyLangKeys();
    } catch (e) {}
    return resolved;
  }

  let currentLang = readCanonicalLangState().code;

  function getMeta(code = currentLang) {
    const resolved = normalizeCode(code) || 'id';
    const baseMeta = LANG_MAP.get(resolved) || LANGUAGES[0];
    return {
      ...baseMeta,
      label: baseMeta.label || baseMeta.name,
      dir: baseMeta.rtl ? 'rtl' : 'ltr',
    };
  }

  function getLangMeta(code = currentLang) {
    return getMeta(code);
  }

  function interpolate(text, params) {
    if (!params || typeof params !== 'object') return text;
    return String(text).replace(/\{(\w+)\}/g, (_, name) => (params[name] !== undefined && params[name] !== null ? String(params[name]) : `{${name}}`));
  }

  function lookupRaw(rawKey, langCode = currentLang) {
    if (!rawKey) return '';
    const key = /^lang\.region\./i.test(String(rawKey))
      ? `region.${String(rawKey).slice('lang.region.'.length).toLowerCase()}`
      : String(rawKey);
    const resolved = normalizeCode(langCode) || 'id';
    const meta = getMeta(resolved);
    const dicts = getDicts();
    const baseDicts = getBaseDicts();

    const exact = dicts[resolved];
    if (exact && Object.prototype.hasOwnProperty.call(exact, key) && exact[key] !== '') {
      return exact[key];
    }
    const base = baseDicts[meta.base];
    if (base && Object.prototype.hasOwnProperty.call(base, key) && base[key] !== '') {
      return base[key];
    }
    const idDict = getSourceId();
    if (idDict && Object.prototype.hasOwnProperty.call(idDict, key)) {
      return idDict[key];
    }
    return key;
  }

  function t(key, params) {
    const out = interpolate(lookupRaw(key, currentLang), params);
    if (currentLang !== 'id' && out && out !== key) {
      recordUiOutput(out, currentLang);
    }
    return out;
  }

  function applyDocumentAttributes(code) {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const meta = getMeta(code);
    const root = document.documentElement;
    const dir = meta.rtl ? 'rtl' : 'ltr';
    root.lang = meta.code;
    root.dir = dir;
    root.setAttribute('data-lang', meta.code);
    root.setAttribute('data-dir', dir);
  }

  function applyDom(rootEl) {
    if (typeof document === 'undefined') return;
    const scope = rootEl && typeof rootEl.querySelectorAll === 'function' ? rootEl : document;

    const textNodes = scope.querySelectorAll('[data-i18n]');
    for (let i = 0; i < textNodes.length; i += 1) {
      const el = textNodes[i];
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    }

    const placeholders = scope.querySelectorAll('[data-i18n-placeholder]');
    for (let i = 0; i < placeholders.length; i += 1) {
      const el = placeholders[i];
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    }

    const titles = scope.querySelectorAll('[data-i18n-title]');
    for (let i = 0; i < titles.length; i += 1) {
      const el = titles[i];
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    }

    const arias = scope.querySelectorAll('[data-i18n-aria]');
    for (let i = 0; i < arias.length; i += 1) {
      const el = arias[i];
      const key = el.getAttribute('data-i18n-aria');
      if (key) el.setAttribute('aria-label', t(key));
    }
  }

  function applyLanguage(code, opts = {}) {
    const resolved = normalizeCode(code) || 'id';
    const meta = getMeta(resolved);
    const persist = opts.persist !== false;
    const silent = Boolean(opts.silent);

    currentLang = meta.code;
    if (persist) {
      writeCanonicalLang(meta.code);
    }

    applyDocumentAttributes(meta.code);
    applyDom(document);

    if (!silent) {
      listeners.forEach((fn) => {
        try {
          fn(meta);
        } catch (err) {
          console.error('[i18n] listener error:', err);
        }
      });
    }
    return meta;
  }

  const RANK_TITLE_ID_TO_IDX = {
    'pendaki pemula': 1,
    'penjelajah lereng': 2,
    'pemburu pos': 3,
    'penakluk punggungan': 3,
    'pendaki tangguh': 4,
    'penakluk tebing': 5,
    'ranger ekonomi': 6,
    'master puncak': 7,
    'sang navigator': 7,
    'legenda puncak': 8,
    'legenda olympus': 8,
  };

  const LEVEL_100_TIER_TO_RANK_KEY = [1, 2, 5, 4, 7, 8];

  function localizeRankTitle(levelOrTitle, fallback) {
    const levelEngine = window.EK && window.EK.levelEngine;
    const isNumInput = typeof levelOrTitle === 'number' || (typeof levelOrTitle === 'string' && !Number.isNaN(Number(levelOrTitle)) && levelOrTitle.trim() !== '');
    if (currentLang === 'id') {
      if (isNumInput && levelEngine && typeof levelEngine.getClimberTitle === 'function') {
        return levelEngine.getClimberTitle(Number(levelOrTitle));
      }
      if (fallback) return fallback;
    }
    let tierIdx = 0;
    if (typeof levelOrTitle === 'string' && Number.isNaN(Number(levelOrTitle))) {
      tierIdx = RANK_TITLE_ID_TO_IDX[levelOrTitle.trim().toLowerCase()] || 0;
    }
    if (!tierIdx) {
      const lv = Math.max(1, Math.min(100, Math.floor(Number(levelOrTitle) || 1)));
      const climberTier = levelEngine && typeof levelEngine.getClimberTitleTier === 'function'
        ? levelEngine.getClimberTitleTier(lv).tier
        : (lv >= 90 ? 6 : lv >= 66 ? 5 : lv >= 46 ? 4 : lv >= 26 ? 3 : lv >= 11 ? 2 : 1);
      tierIdx = LEVEL_100_TIER_TO_RANK_KEY[Math.max(0, Math.min(5, climberTier - 1))] || 1;
    }
    const key = `rank.${tierIdx}`;
    const val = lookupRaw(key, currentLang);
    const out = val !== key ? val : (fallback || lookupRaw('rank.1', currentLang));
    if (currentLang !== 'id' && out) recordUiOutput(out, currentLang);
    return out;
  }

  function localizePhase(gradeOrPhase) {
    const raw = String(gradeOrPhase ?? '').trim().toUpperCase();
    if (raw === '10' || raw === 'E' || raw === 'FASE E' || raw === 'PHASE E') return t('common.phaseE');
    if (raw === '11' || raw === 'F1' || raw === 'FASE F1' || raw === 'PHASE F1') return t('common.phaseF1');
    if (raw === '12' || raw === 'F2' || raw === 'FASE F2' || raw === 'PHASE F2') return t('common.phaseF2');
    return `${t('common.phaseWord')} ${raw}`.trim();
  }

  function localizeLeague(leagueId, fallback) {
    const raw = String(leagueId || '').toLowerCase().trim();
    let norm = raw;
    if (raw.includes('zenit') || raw.includes('zenith')) norm = 'zenith';
    else if (raw.includes('berlian') || raw.includes('diamond')) norm = 'diamond';
    else if (raw.includes('zamrud') || raw.includes('emerald')) norm = 'emerald';
    else if (raw.includes('safir') || raw.includes('sapphire')) norm = 'sapphire';
    else if (raw.includes('emas') || raw.includes('gold')) norm = 'gold';
    else if (raw.includes('perak') || raw.includes('silver')) norm = 'silver';
    else if (raw.includes('perunggu') || raw.includes('bronze')) norm = 'bronze';
    const key = `league.${norm}`;
    const val = lookupRaw(key, currentLang);
    const out = val !== key ? val : (fallback || '');
    if (currentLang !== 'id' && out) recordUiOutput(out, currentLang);
    return out;
  }

  const MTN_COUNTRY_KEY_MAP = {
    australia: 'australia',
    indonesia: 'indonesia',
    jepang: 'japan',
    malaysia: 'malaysia',
    'swiss/italia': 'swiss_italy',
    'prancis/italia': 'france_italy',
    rusia: 'russia',
    tanzania: 'tanzania',
    'alaska as': 'alaska_us',
    'cile/argentina': 'chile_argentina',
    argentina: 'argentina',
    nepal: 'nepal',
    'nepal/tiongkok': 'nepal_china',
    'pakistan/tiongkok': 'pakistan_china',
    mars: 'mars',
  };

  function localizeMountainName(mtnOrName) {
    const isObj = Boolean(mtnOrName && typeof mtnOrName === 'object');
    const rawName = String(isObj ? (mtnOrName.name || '') : (mtnOrName || '')).trim();
    const mtnId = isObj ? String(mtnOrName.id || '').trim().toLowerCase() : '';
    if (!rawName) return '';
    if (currentLang === 'id') return rawName;

    // Special iconic peak localization (e.g., Puncak Jaya / Carstensz, Mount Fuji)
    if (mtnId === 'carstensz' || /^Puncak\s+Jaya/i.test(rawName)) {
      const peakVal = lookupRaw('mtn.peakJayaName', currentLang);
      if (peakVal && peakVal !== 'mtn.peakJayaName') {
        recordUiOutput(peakVal, currentLang);
        return peakVal;
      }
    }
    if (mtnId === 'fuji' || /^(?:Gunung|Mount)\s+Fuji$/i.test(rawName)) {
      const fujiVal = lookupRaw('mtn.fujiName', currentLang);
      if (fujiVal && fujiVal !== 'mtn.fujiName') {
        recordUiOutput(fujiVal, currentLang);
        return fujiVal;
      }
    }

    // Consistently localize "Gunung ..." and "Mount ..." across all 27 mountains
    const m = rawName.match(/^(?:Gunung|Mount)\s+(.+)$/i);
    if (m && m[1]) {
      const properName = m[1].trim();
      const pat = lookupRaw('mtn.mountNamePattern', currentLang);
      const out = pat && pat !== 'mtn.mountNamePattern'
        ? interpolate(pat, { name: properName })
        : `Mount ${properName}`;
      recordUiOutput(out, currentLang);
      return out;
    }

    recordUiOutput(rawName, currentLang);
    return rawName;
  }

  function localizeMountainCountry(country) {
    const raw = String(country || '').trim();
    if (!raw || currentLang === 'id') return raw;
    const slug = MTN_COUNTRY_KEY_MAP[raw.toLowerCase()];
    if (slug) {
      const key = `mtn.country.${slug}`;
      const val = lookupRaw(key, currentLang);
      if (val && val !== key) {
        recordUiOutput(val, currentLang);
        return val;
      }
    }
    return raw;
  }

  function localizeElevation(meters, unit = 'mdpl') {
    const numStr = formatNumber(Number(meters) || 0, 0);
    const isAsl = !unit || String(unit).toLowerCase() === 'mdpl';
    const unitKey = isAsl ? 'mtn.elevUnitAsl' : 'mtn.elevUnitM';
    const unitVal = lookupRaw(unitKey, currentLang);
    const resolvedUnit = unitVal && unitVal !== unitKey ? unitVal : (isAsl ? 'mdpl' : 'm');
    const out = `${numStr} ${resolvedUnit}`;
    if (currentLang !== 'id') recordUiOutput(out, currentLang);
    return out;
  }

  function localizeChapterTitle(chOrId, fallbackTitle = '') {
    const isObj = Boolean(chOrId && typeof chOrId === 'object');
    const id = isObj ? String(chOrId.id || '') : String(chOrId || '');
    const fb = isObj ? String(chOrId.title || fallbackTitle || '') : String(fallbackTitle || '');
    if (!id || currentLang === 'id') return fb;
    const key = `ch.${id}.title`;
    const val = lookupRaw(key, currentLang);
    if (val && val !== key) {
      recordUiOutput(val, currentLang);
      return val;
    }
    return fb;
  }

  function localizeChapterSubtitle(chOrId, fallbackSub = '') {
    const isObj = Boolean(chOrId && typeof chOrId === 'object');
    const id = isObj ? String(chOrId.id || '') : String(chOrId || '');
    const fb = isObj ? String(chOrId.subtitle || fallbackSub || '') : String(fallbackSub || '');
    if (!id || currentLang === 'id') return fb;
    const key = `ch.${id}.sub`;
    const val = lookupRaw(key, currentLang);
    if (val && val !== key) {
      recordUiOutput(val, currentLang);
      return val;
    }
    return fb;
  }

  function localizeChapterPosBadge(ch) {
    if (!ch || typeof ch !== 'object') return '';
    const rawPos = String(ch.pos_label || '').trim();
    if (currentLang === 'id' && rawPos) return rawPos;
    const orderNum = Number(ch.chapter_order || ch.no || 1);
    if (ch.id === 'k12-10' || /^Bab\s+10/i.test(rawPos)) {
      const book12 = t('learn.bookShort12');
      const out = `${t('common.chapterWord')} 10 · ${book12}`;
      recordUiOutput(out, currentLang);
      return out;
    }
    if (/Puncak\s+Fase/i.test(rawPos) || ch.id === 'k10-12' || ch.id === 'k11-10' || ch.id === 'k12-9') {
      const phaseTxt = localizePhase(ch.kelas || ch.phase);
      const posTxt = t('mtn.posNodeLabel', { pos: orderNum });
      const summitTxt = t('mtn.summitNodeLabel');
      const out = `${posTxt} (${summitTxt} ${phaseTxt})`;
      recordUiOutput(out, currentLang);
      return out;
    }
    const out = t('mtn.posNodeLabel', { pos: orderNum });
    recordUiOutput(out, currentLang);
    return out;
  }

  function localizePageRange(bookStart, bookEnd, fallbackRange = '') {
    const s = Number(bookStart);
    const e = Number(bookEnd);
    if (Number.isFinite(s) && Number.isFinite(e) && s > 0 && e >= s) {
      const val = t('tb.pagesRange', { start: s, end: e });
      if (val && val !== 'tb.pagesRange') return val;
    }
    if (fallbackRange && currentLang !== 'id') {
      const m = String(fallbackRange).match(/(\d+)\s*[–-]\s*(\d+)/);
      if (m) {
        const val = t('tb.pagesRange', { start: m[1], end: m[2] });
        if (val && val !== 'tb.pagesRange') return val;
      }
    }
    return String(fallbackRange || '');
  }

  function localizeTextbookField(tb, field) {
    if (!tb || typeof tb !== 'object') return '';
    const raw = String(tb[field] || '');
    if (!raw || currentLang === 'id') return raw;
    if (field === 'bookPageRange') {
      return localizePageRange(tb.bookStart, tb.bookEnd, raw);
    }
    if (field === 'publisher') {
      const pubVal = lookupRaw('tb.publisherName', currentLang);
      if (pubVal && pubVal !== 'tb.publisherName') {
        recordUiOutput(pubVal, currentLang);
        return pubVal;
      }
      return raw;
    }
    const id = String(tb.id || '');
    const isFull = tb.section === 'full' || id === 'k10_full_ekonomi' || id === 'k11_full' || id === 'k12_full';
    const fieldShortMap = {
      badge: 'badge',
      bookTitle: 'bookTitle',
      title: 'title',
      subtitle: 'sub',
      edition: 'edition',
      specialNote: 'note',
    };
    const fKey = fieldShortMap[field] || field;
    const key = isFull
      ? `tb.book.k${tb.grade}.${fKey}`
      : `tb.slice.${id}.${fKey}`;
    const val = lookupRaw(key, currentLang);
    if (val && val !== key) {
      recordUiOutput(val, currentLang);
      return val;
    }
    return raw;
  }

  function localizeContent(txt, itemId = null, opts = {}) {
    const str = txt === null || txt === undefined ? '' : String(txt);
    if (!str || currentLang === 'id') return str;
    if (EK.contentTranslator && typeof EK.contentTranslator.getText === 'function') {
      return EK.contentTranslator.getText(itemId, str, { lang: currentLang, ...opts });
    }
    return str;
  }

  function getLocalizedQuestion(qObj, opts = {}) {
    if (!qObj || currentLang === 'id' || opts.showOriginal) return qObj;
    if (EK.contentTranslator && typeof EK.contentTranslator.translateQuestion === 'function') {
      return EK.contentTranslator.translateQuestion(qObj, { lang: currentLang, ...opts });
    }
    return qObj;
  }

  function localizeQuestionAsync(qObj, opts = {}) {
    return Promise.resolve(getLocalizedQuestion(qObj, opts));
  }

  function getAiLanguageInstruction(code = currentLang) {
    const meta = getMeta(code);
    if (meta.code === 'id') {
      return 'Jawab sepenuhnya dalam Bahasa Indonesia yang baku, jelas, ramah, dan terstruktur untuk siswa SMA.';
    }
    return `Answer strictly in ${meta.aiName} (${meta.nativeName}). Keep Indonesian high school economics accuracy, standard economic formulas, and Rupiah (Rp) calculations clear and structured.`;
  }

  function formatNumber(val, digits = 0) {
    const num = Number(val) || 0;
    try {
      return new Intl.NumberFormat(currentLang, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(num);
    } catch (e) {
      return num.toLocaleString('id-ID', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      });
    }
  }

  function formatDate(dateVal, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
    try {
      const dt = dateVal instanceof Date ? dateVal : new Date(dateVal);
      if (Number.isNaN(dt.getTime())) return '';
      return dt.toLocaleDateString(currentLang, opts);
    } catch (e) {
      return '';
    }
  }

  function onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function init() {
    const state = readCanonicalLangState();
    currentLang = state.code;
    applyDocumentAttributes(currentLang);
    if (typeof document !== 'undefined') {
      // Terapkan i18n langsung ke shell DOM agar tidak ada flash teks sebelum DOMContentLoaded
      applyDom(document);
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => applyDom(document), { once: true });
      }
    }
    return getMeta(currentLang);
  }

  // Sync language across tabs or windows instantaneously when ekopuncak_lang changes
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('storage', (ev) => {
        if (!ev || ev.key !== CANONICAL_LANG_KEY) return;
        const next = normalizeCode(ev.newValue) || 'id';
        if (next === currentLang) return;
        applyLanguage(next, { persist: false });
      });
    }
  } catch (e) {}

  const i18n = {
    STORAGE_KEY: CANONICAL_LANG_KEY,
    REGIONS,
    LANGUAGES,
    LANG_MAP,
    get SOURCE_ID() {
      return getSourceId();
    },
    isPublicPage,
    isValid: isValidCode,
    normalizeCode,
    readCanonicalLangState,
    writeCanonicalLang,
    cleanupLegacyLangKeys,
    getLanguage: () => currentLang,
    getMeta,
    getLangMeta,
    t,
    getStaticTargetSet,
    isKnownUiOutput,
    applyDom,
    applyLanguage,
    setLanguage: applyLanguage,
    localizeRankTitle,
    localizePhase,
    localizeLeague,
    localizeMountainName,
    localizeMountainCountry,
    localizeElevation,
    localizeChapterTitle,
    localizeChapterSubtitle,
    localizeChapterPosBadge,
    localizePageRange,
    localizeTextbookField,
    localizeContent,
    getLocalizedQuestion,
    localizeQuestionAsync,
    getAiLanguageInstruction,
    formatNumber,
    formatDate,
    onChange,
    init,
  };

  init();

  EK.i18n = i18n;
  EK.t = t;
  EK.applyLanguage = applyLanguage;
})();
