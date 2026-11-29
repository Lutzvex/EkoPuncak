/* ==========================================================================
   EkoPuncak Mobile — Global Theme, Accessibility & i18n Context
   File: ekopuncak-mobile/src/context/ThemeContext.js
   --------------------------------------------------------------------------
   Menyediakan:
   - Mode Terang (light), Mode Gelap (dark), dan Ikuti Sistem (system)
   - Palet kontras tinggi anti-silau untuk seluruh layar React Native
   - Aksesibilitas: textScale (normal / large / xlarge), highContrast, reduceMotion
   - Multi-Language 26 Bahasa (t(key, params), languageCode, langMeta, isRTL)
   - Toast halus lintas layar saat pengguna mengubah pengaturan
   ========================================================================== */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CORE_UI_DICTS,
  getLangMeta,
  getLocalizedQuestion,
  getSourceText,
  SOURCE_ID,
  translate,
} from '../i18n/translations';
import {
  LiveTranslatorProvider,
  T,
  useLiveTranslator,
} from '../i18n/LiveTranslatorContext';
import { BADGES, CHAPTERS } from '../data/curriculum-data';
import { HOTS_PACKAGES } from '../data/hots-question-bank';

const PREWARM_TEXTS = (() => {
  const bag = new Set();
  const add = (s) => {
    const clean = String(s || '').trim();
    if (clean && clean.length >= 2 && clean.length <= 220) bag.add(clean);
  };
  (Array.isArray(CHAPTERS) ? CHAPTERS : []).forEach((ch) => {
    add(ch.title);
    add(ch.subtitle);
  });
  (Array.isArray(BADGES) ? BADGES : []).forEach((b) => {
    add(b.name);
    add(b.desc);
  });
  (Array.isArray(HOTS_PACKAGES) ? HOTS_PACKAGES : []).forEach((pkg) => {
    add(pkg.title);
    add(pkg.subtitle);
    (pkg.chapters || []).forEach((c) => {
      add(c.title);
      (c.subchapters || []).forEach((sc) => add(sc.title));
    });
  });
  return Array.from(bag);
})();

const THEME_STORAGE_KEY = 'ekopuncak_theme_mode';
const LANG_STORAGE_KEY = 'ekopuncak_language_code';
const A11Y_STORAGE_KEY = 'ekopuncak_accessibility';

export const LIGHT_PALETTE = {
  isDark: false,
  statusBarStyle: 'dark',
  bg: '#F8FAFC',
  bgSoft: '#F1F5F9',
  card: '#FFFFFF',
  elevated: '#F8FAFC',
  text: '#0F172A',
  textSecondary: '#475569',
  muted: '#64748B',
  faint: '#94A3B8',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  inputBg: '#F8FAFC',
  accent: '#10B981',
  accentDark: '#059669',
  accentSoft: '#ECFDF5',
  indigo: '#6366F1',
  indigoDark: '#4F46E5',
  indigoSoft: '#EEF2FF',
  amber: '#F59E0B',
  amberDark: '#D97706',
  amberSoft: '#FEF3C7',
  danger: '#EF4444',
  dangerDark: '#DC2626',
  dangerSoft: '#FEF2F2',
  tabBg: '#FFFFFF',
};

export const DARK_PALETTE = {
  isDark: true,
  statusBarStyle: 'light',
  bg: '#0B1120',
  bgSoft: '#0F172A',
  card: '#162032',
  elevated: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  muted: '#94A3B8',
  faint: '#64748B',
  border: '#2A374F',
  borderStrong: '#3B4C6B',
  inputBg: '#0F172A',
  accent: '#34D399',
  accentDark: '#10B981',
  accentSoft: 'rgba(16, 185, 129, 0.16)',
  indigo: '#818CF8',
  indigoDark: '#6366F1',
  indigoSoft: 'rgba(99, 102, 241, 0.18)',
  amber: '#FBBF24',
  amberDark: '#F59E0B',
  amberSoft: 'rgba(245, 158, 11, 0.18)',
  danger: '#F87171',
  dangerDark: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.16)',
  tabBg: '#111A2E',
};

const TEXT_SCALE_MAP = {
  normal: 1,
  large: 1.12,
  xlarge: 1.24,
};

const ThemeContext = createContext(null);

function ThemeContextBridge({
  themeMode,
  setThemeMode,
  resolvedDark,
  theme,
  languageCode,
  setLanguageCode,
  langMeta,
  accessibility,
  updateAccessibility,
  textScale,
  fs,
  borderWidth,
  setProtectedStrings,
  showToast,
  toastMsg,
  toastAnim,
  children,
}) {
  const {
    tr,
    translateAsync,
    translateBatch,
    prewarmLanguage,
    prefetchQuestions,
    cacheVersion,
    isRTL,
  } = useLiveTranslator();

  const t = useCallback(
    (key, params = {}) => {
      if (languageCode === 'id') return getSourceText(key, params);
      const coreDict = CORE_UI_DICTS[langMeta?.base];
      if (coreDict && coreDict[key]) return translate(key, languageCode, params);
      return tr(getSourceText(key, params));
    },
    [languageCode, langMeta?.base, tr]
  );
  const lc = useCallback(
    (txt) => tr(String(txt ?? '')),
    [tr]
  );
  const locLeague = useCallback(
    (idOrName, fb = '') => {
      const raw = String(idOrName || '').trim().toLowerCase();
      let normId = raw;
      if (raw.includes('zamrud') || raw.includes('emerald')) normId = 'emerald';
      else if (raw.includes('safir') || raw.includes('sapphire')) normId = 'sapphire';
      else if (raw.includes('emas') || raw.includes('gold')) normId = 'gold';
      else if (raw.includes('perak') || raw.includes('silver')) normId = 'silver';
      else if (raw.includes('perunggu') || raw.includes('bronze')) normId = 'bronze';
      const k = `league.${normId}`;
      if (SOURCE_ID[k]) return t(k);
      if (fb) return tr(fb);
      return t('league.bronze');
    },
    [t, tr]
  );
  const locRank = useCallback(
    (lv, fb = '') => {
      const idx = Math.max(1, Math.min(8, Math.floor((Math.max(1, Number(lv) || 1) - 1) / 2) + 1));
      return t(`rank.${idx}`) || fb;
    },
    [t]
  );
  const locQuestion = useCallback(
    (qObj) => getLocalizedQuestion(qObj, languageCode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [languageCode, cacheVersion]
  );

  const value = useMemo(
    () => ({
      themeMode,
      setThemeMode,
      isDark: resolvedDark,
      theme,
      languageCode,
      setLanguageCode,
      langMeta,
      isRTL,
      accessibility,
      updateAccessibility,
      textScale,
      fs,
      borderWidth,
      reduceMotion: Boolean(accessibility.reduceMotion),
      setProtectedStrings,
      t,
      tr,
      translateAsync,
      translateBatch,
      prewarmLanguage,
      prefetchQuestions,
      localizeContent: lc,
      localizeLeague: locLeague,
      localizeRankTitle: locRank,
      getLocalizedQuestion: locQuestion,
      showToast,
    }),
    [
      themeMode,
      setThemeMode,
      resolvedDark,
      theme,
      languageCode,
      setLanguageCode,
      langMeta,
      isRTL,
      accessibility,
      updateAccessibility,
      textScale,
      fs,
      borderWidth,
      setProtectedStrings,
      t,
      tr,
      translateAsync,
      translateBatch,
      prewarmLanguage,
      prefetchQuestions,
      lc,
      locLeague,
      locRank,
      locQuestion,
      showToast,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        {children}
        {Boolean(toastMsg) && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.toastWrap,
              {
                opacity: toastAnim,
                transform: [
                  {
                    translateY: toastAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [18, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View
              style={[
                styles.toastPill,
                {
                  backgroundColor: resolvedDark ? '#1E293B' : '#0F172A',
                  borderColor: theme.accent,
                },
              ]}
            >
              <T style={styles.toastTxt}>{toastMsg}</T>
            </View>
          </Animated.View>
        )}
      </View>
    </ThemeContext.Provider>
  );
}

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState('light'); // 'light' | 'dark' | 'system'
  const [languageCode, setLanguageCodeState] = useState('id');
  const [protectedStrings, setProtectedStrings] = useState([]);
  const [accessibility, setAccessibilityState] = useState({
    textSize: 'normal',
    highContrast: false,
    reduceMotion: false,
  });

  const [toastMsg, setToastMsg] = useState('');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimerRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const [savedTheme, savedLang, savedA11y] = await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          AsyncStorage.getItem(LANG_STORAGE_KEY),
          AsyncStorage.getItem(A11Y_STORAGE_KEY),
        ]);
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setThemeModeState(savedTheme);
        }
        if (savedLang) setLanguageCodeState(savedLang);
        if (savedA11y) {
          const parsed = JSON.parse(savedA11y);
          if (parsed && typeof parsed === 'object') {
            setAccessibilityState((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch (e) {}
    })();
  }, []);

  const showToast = useCallback(
    (msg) => {
      if (!msg) return;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToastMsg(String(msg));
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: accessibility.reduceMotion ? 10 : 180,
        useNativeDriver: true,
      }).start();
      toastTimerRef.current = setTimeout(() => {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: accessibility.reduceMotion ? 10 : 200,
          useNativeDriver: true,
        }).start(() => setToastMsg(''));
      }, 2200);
    },
    [accessibility.reduceMotion, toastAnim]
  );

  const setThemeMode = useCallback(async (mode) => {
    const clean = ['light', 'dark', 'system'].includes(mode) ? mode : 'light';
    setThemeModeState(clean);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, clean);
    } catch (e) {}
  }, []);

  const setLanguageCode = useCallback(async (code) => {
    const meta = getLangMeta(code);
    setLanguageCodeState(meta.code);
    try {
      await AsyncStorage.setItem(LANG_STORAGE_KEY, meta.code);
    } catch (e) {}
  }, []);

  const updateAccessibility = useCallback(async (patch = {}) => {
    setAccessibilityState((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const resolvedDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  const theme = useMemo(() => {
    const base = resolvedDark ? DARK_PALETTE : LIGHT_PALETTE;
    if (!accessibility.highContrast) return base;
    return {
      ...base,
      border: resolvedDark ? '#64748B' : '#334155',
      borderStrong: resolvedDark ? '#94A3B8' : '#0F172A',
      text: resolvedDark ? '#FFFFFF' : '#000000',
    };
  }, [resolvedDark, accessibility.highContrast]);

  const langMeta = useMemo(() => getLangMeta(languageCode), [languageCode]);
  const textScale = TEXT_SCALE_MAP[accessibility.textSize] || 1;
  const fs = useCallback((baseSize) => Math.round((Number(baseSize) || 14) * textScale), [textScale]);
  const borderWidth = accessibility.highContrast ? 2.5 : 1.5;

  return (
    <LiveTranslatorProvider
      languageCode={languageCode}
      protectedStrings={protectedStrings}
      prewarmTexts={PREWARM_TEXTS}
      textScale={textScale}
    >
      <ThemeContextBridge
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        resolvedDark={resolvedDark}
        theme={theme}
        languageCode={languageCode}
        setLanguageCode={setLanguageCode}
        langMeta={langMeta}
        accessibility={accessibility}
        updateAccessibility={updateAccessibility}
        textScale={textScale}
        fs={fs}
        borderWidth={borderWidth}
        setProtectedStrings={setProtectedStrings}
        showToast={showToast}
        toastMsg={toastMsg}
        toastAnim={toastAnim}
      >
        {children}
      </ThemeContextBridge>
    </LiveTranslatorProvider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      themeMode: 'light',
      setThemeMode: () => {},
      isDark: false,
      theme: LIGHT_PALETTE,
      languageCode: 'id',
      setLanguageCode: () => {},
      langMeta: getLangMeta('id'),
      isRTL: false,
      accessibility: { textSize: 'normal', highContrast: false, reduceMotion: false },
      updateAccessibility: () => {},
      textScale: 1,
      t: (k, p) => translate(k, 'id', p),
      showToast: () => {},
    };
  }
  return ctx;
}

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 84,
    alignItems: 'center',
    zIndex: 999,
  },
  toastPill: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  toastTxt: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    textAlign: 'center',
  },
});
