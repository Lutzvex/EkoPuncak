// Global Theme, Accessibility & 0ms Static i18n Context
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DARK_THEME_COLORS, getThemeColors, LIGHT_THEME_COLORS } from '../theme/tokens';
import { setHapticPreferences } from '../utils/haptics';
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
import {
  DEFAULT_DEVICE_PREFS,
  DEVICE_PREFS_STORAGE_KEY,
  normalizeDevicePrefs,
  readDevicePrefsAsync,
  writeDevicePrefsPatchAsync,
} from '../utils/syncLogic';

export const LIGHT_PALETTE = LIGHT_THEME_COLORS;

export const DARK_PALETTE = DARK_THEME_COLORS;

const TEXT_SCALE_MAP = {
  normal: 1,
  large: 1.12,
  xlarge: 1.24,
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const toastBottomOffset = Math.max(0, Number(insets?.bottom) || 0) + 88;
  const [devicePrefs, setDevicePrefsState] = useState(() => normalizeDevicePrefs(DEFAULT_DEVICE_PREFS));
  const [themeMode, setThemeModeState] = useState(DEFAULT_DEVICE_PREFS.theme_mode);
  const [languageCode, setLanguageCodeState] = useState(DEFAULT_DEVICE_PREFS.language_code);
  const [accessibility, setAccessibilityState] = useState(() => ({ ...DEFAULT_DEVICE_PREFS.accessibility }));
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  const devicePrefsRef = useRef(normalizeDevicePrefs(DEFAULT_DEVICE_PREFS));
  const devicePrefsLoadedRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setSystemReduceMotion(Boolean(enabled));
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (enabled) => {
      if (mounted) setSystemReduceMotion(Boolean(enabled));
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  const hasExplicitLocalLangRef = useRef(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimerRef = useRef(null);

  // Cold start: baca 1 key preferensi perangkat lokal (DEVICE_PREFS_STORAGE_KEY) lebih dulu
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await readDevicePrefsAsync(AsyncStorage, {
          legacyLangReader: () => readCanonicalLangAsync(AsyncStorage),
        });
        if (!mounted) return;
        const loaded = normalizeDevicePrefs(res?.prefs || DEFAULT_DEVICE_PREFS, DEFAULT_DEVICE_PREFS);
        const normLang = normalizeLangCode(loaded.language_code);
        const hydratedPrefs = { ...loaded, language_code: normLang };
        devicePrefsRef.current = hydratedPrefs;
        devicePrefsLoadedRef.current = true;
        hasExplicitLocalLangRef.current = true;
        setDevicePrefsState(hydratedPrefs);
        setThemeModeState(hydratedPrefs.theme_mode);
        setLanguageCodeState(normLang);
        setAccessibilityState(hydratedPrefs.accessibility);
        cleanupLegacyTranslatorCaches(AsyncStorage).catch(() => {});
      } catch (e) {
        devicePrefsLoadedRef.current = true;
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const resolvedReduceMotion = Boolean(accessibility.reduceMotion || systemReduceMotion);

  useEffect(() => {
    setHapticPreferences({ reduceMotion: resolvedReduceMotion });
  }, [resolvedReduceMotion]);

  const showToast = useCallback(
    (msg) => {
      if (!msg) return;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      setToastMsg(String(msg));
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: resolvedReduceMotion ? 10 : 180,
        useNativeDriver: true,
      }).start();
      toastTimerRef.current = setTimeout(() => {
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: resolvedReduceMotion ? 10 : 200,
          useNativeDriver: true,
        }).start(() => setToastMsg(''));
      }, 2200);
    },
    [resolvedReduceMotion, toastAnim]
  );

  const updateDevicePrefs = useCallback(async (patch = {}) => {
    const cleanPatch = { ...(patch || {}) };
    if (cleanPatch.language_code !== undefined || cleanPatch.language !== undefined) {
      cleanPatch.language_code = normalizeLangCode(cleanPatch.language_code ?? cleanPatch.language);
      delete cleanPatch.language;
      hasExplicitLocalLangRef.current = true;
    }
    const optimistic = normalizeDevicePrefs(cleanPatch, devicePrefsRef.current);
    devicePrefsRef.current = optimistic;
    setDevicePrefsState(optimistic);
    if (cleanPatch.theme_mode !== undefined) {
      setThemeModeState(optimistic.theme_mode);
    }
    if (cleanPatch.language_code !== undefined) {
      setLanguageCodeState(optimistic.language_code);
    }
    if (cleanPatch.accessibility !== undefined) {
      setAccessibilityState(optimistic.accessibility);
    }
    const persisted = await writeDevicePrefsPatchAsync(AsyncStorage, cleanPatch, optimistic);
    devicePrefsRef.current = persisted;
    setDevicePrefsState(persisted);
    if (cleanPatch.language_code !== undefined) {
      await writeCanonicalLangAsync(AsyncStorage, persisted.language_code);
    }
    return persisted;
  }, []);

  const setThemeMode = useCallback(async (mode) => {
    const clean = ['light', 'dark', 'system'].includes(mode) ? mode : 'light';
    setThemeModeState(clean);
    const optimistic = normalizeDevicePrefs({ theme_mode: clean }, devicePrefsRef.current);
    devicePrefsRef.current = optimistic;
    setDevicePrefsState(optimistic);
    try {
      const persisted = await writeDevicePrefsPatchAsync(AsyncStorage, { theme_mode: clean }, optimistic);
      devicePrefsRef.current = persisted;
      setDevicePrefsState(persisted);
    } catch (e) {}
  }, []);

  const setLanguageCode = useCallback(async (code) => {
    const norm = normalizeLangCode(code);
    hasExplicitLocalLangRef.current = true;
    setLanguageCodeState(norm);
    const optimistic = normalizeDevicePrefs({ language_code: norm }, devicePrefsRef.current);
    devicePrefsRef.current = optimistic;
    setDevicePrefsState(optimistic);
    await writeDevicePrefsPatchAsync(AsyncStorage, { language_code: norm }, optimistic);
    await writeCanonicalLangAsync(AsyncStorage, norm);
  }, []);

  // Preferensi perangkat lokal dikunci terhadap cloud/Desktop: dilarang menimpa bahasa lokal
  const syncLanguageFromCloud = useCallback(async (cloudLang) => {
    if (!cloudLang || hasExplicitLocalLangRef.current || devicePrefsLoadedRef.current) return;
    const norm = normalizeLangCode(cloudLang);
    hasExplicitLocalLangRef.current = true;
    setLanguageCodeState(norm);
    const optimistic = normalizeDevicePrefs({ language_code: norm }, devicePrefsRef.current);
    devicePrefsRef.current = optimistic;
    setDevicePrefsState(optimistic);
    await writeDevicePrefsPatchAsync(AsyncStorage, { language_code: norm }, optimistic);
    await writeCanonicalLangAsync(AsyncStorage, norm);
  }, []);

  const updateAccessibility = useCallback(async (patch = {}) => {
    const nextA11y = normalizeDevicePrefs({ accessibility: patch }, devicePrefsRef.current).accessibility;
    setAccessibilityState(nextA11y);
    const optimistic = { ...devicePrefsRef.current, accessibility: nextA11y };
    devicePrefsRef.current = optimistic;
    setDevicePrefsState(optimistic);
    try {
      const persisted = await writeDevicePrefsPatchAsync(AsyncStorage, { accessibility: nextA11y }, optimistic);
      devicePrefsRef.current = persisted;
      setDevicePrefsState(persisted);
    } catch (e) {}
  }, []);

  const resolvedDark = themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');

  const theme = useMemo(
    () => getThemeColors(resolvedDark, { highContrast: Boolean(accessibility.highContrast) }),
    [resolvedDark, accessibility.highContrast]
  );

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
      devicePrefs,
      updateDevicePrefs,
      devicePrefsStorageKey: DEVICE_PREFS_STORAGE_KEY,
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
      reduceMotion: resolvedReduceMotion,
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
      devicePrefs,
      updateDevicePrefs,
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
      resolvedReduceMotion,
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
                  bottom: toastBottomOffset,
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
      devicePrefs: normalizeDevicePrefs(DEFAULT_DEVICE_PREFS),
      updateDevicePrefs: async () => normalizeDevicePrefs(DEFAULT_DEVICE_PREFS),
      devicePrefsStorageKey: DEVICE_PREFS_STORAGE_KEY,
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
    bottom: 88,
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
