// Global Theme, Accessibility & 0ms Static i18n Context
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, useColorScheme, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cleanupLegacyTranslatorCaches,
  getLangMeta,
  getLocalizedQuestion,
  localizeLeague,
  localizeRankTitle,
  lookupStaticByText,
  normalizeLangCode,
  readCanonicalLangAsync,
  translate,
  writeCanonicalLangAsync,
} from '../i18n/translations';
import { I18nProvider, T } from '../i18n/LiveTranslatorContext';

const THEME_STORAGE_KEY = 'ekopuncak_theme_mode';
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

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState('light');
  const [languageCode, setLanguageCodeState] = useState('id');
  const [accessibility, setAccessibilityState] = useState({
    textSize: 'normal',
    highContrast: false,
    reduceMotion: false,
  });

  const hasExplicitLocalLangRef = useRef(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimerRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const [savedTheme, langState, savedA11y] = await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          readCanonicalLangAsync(AsyncStorage),
          AsyncStorage.getItem(A11Y_STORAGE_KEY),
        ]);
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setThemeModeState(savedTheme);
        }
        if (langState?.code) {
          hasExplicitLocalLangRef.current = Boolean(langState.explicit);
          setLanguageCodeState(langState.code);
        }
        if (savedA11y) {
          const parsed = JSON.parse(savedA11y);
          if (parsed && typeof parsed === 'object') {
            setAccessibilityState((prev) => ({ ...prev, ...parsed }));
          }
        }
        cleanupLegacyTranslatorCaches(AsyncStorage).catch(() => {});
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
    const norm = normalizeLangCode(code);
    hasExplicitLocalLangRef.current = true;
    setLanguageCodeState(norm);
    await writeCanonicalLangAsync(AsyncStorage, norm);
  }, []);

  // Only adopt cloud language on a fresh install where no explicit local ekopuncak_lang exists yet
  const syncLanguageFromCloud = useCallback(async (cloudLang) => {
    if (!cloudLang || hasExplicitLocalLangRef.current) return;
    const norm = normalizeLangCode(cloudLang);
    hasExplicitLocalLangRef.current = true;
    setLanguageCodeState(norm);
    await writeCanonicalLangAsync(AsyncStorage, norm);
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
  const isRTL = Boolean(langMeta?.rtl);
  const textScale = TEXT_SCALE_MAP[accessibility.textSize] || 1;
  const fs = useCallback((baseSize) => Math.round((Number(baseSize) || 14) * textScale), [textScale]);
  const borderWidth = accessibility.highContrast ? 2.5 : 1.5;

  const t = useCallback(
    (key, params = {}) => translate(key, languageCode, params),
    [languageCode]
  );

  const tr = useCallback(
    (text) => lookupStaticByText(String(text ?? ''), languageCode),
    [languageCode]
  );

  const locLeague = useCallback(
    (idOrName, fb = '') => localizeLeague(idOrName, languageCode, fb),
    [languageCode]
  );

  const locRank = useCallback(
    (lv, fb = '') => localizeRankTitle(lv, languageCode, fb),
    [languageCode]
  );

  const locQuestion = useCallback((qObj) => getLocalizedQuestion(qObj), []);

  // No-op kept for backward compatibility with callers that previously registered protected names
  const setProtectedStrings = useCallback(() => {}, []);

  const value = useMemo(
    () => ({
      themeMode,
      setThemeMode,
      isDark: resolvedDark,
      theme,
      languageCode,
      setLanguageCode,
      syncLanguageFromCloud,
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
      localizeContent: tr,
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
      syncLanguageFromCloud,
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
      locLeague,
      locRank,
      locQuestion,
      showToast,
    ]
  );

  return (
    <I18nProvider languageCode={languageCode} textScale={textScale}>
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
    </I18nProvider>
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
      syncLanguageFromCloud: () => {},
      langMeta: getLangMeta('id'),
      isRTL: false,
      accessibility: { textSize: 'normal', highContrast: false, reduceMotion: false },
      updateAccessibility: () => {},
      textScale: 1,
      fs: (s) => Math.round(Number(s) || 14),
      borderWidth: 1.5,
      reduceMotion: false,
      setProtectedStrings: () => {},
      t: (k, p) => translate(k, 'id', p),
      tr: (txt) => String(txt ?? ''),
      localizeContent: (txt) => String(txt ?? ''),
      localizeLeague: (id, fb) => localizeLeague(id, 'id', fb),
      localizeRankTitle: (lv, fb) => localizeRankTitle(lv, 'id', fb),
      getLocalizedQuestion: (q) => q,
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
