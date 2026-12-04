// Pure 0ms static i18n React Context and <T> component for EkoPuncak Mobile.
// Keeps safe Expo Go RTL text direction (writingDirection) without forcing native layout reload.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import {
  getLangMeta,
  isKnownTargetUiText,
  lookupStaticByText,
  normalizeLangCode,
  translate,
} from './translations';
import {
  getDynamicText,
  setActiveTranslationLang,
  subscribeContentTranslations,
} from './content-translator';

const I18nContext = createContext({
  languageCode: 'id',
  langMeta: getLangMeta('id'),
  isRTL: false,
  textScale: 1,
  t: (key, params) => translate(key, 'id', params),
  tr: (text) => String(text ?? ''),
});

export function I18nProvider({ languageCode = 'id', textScale = 1, children }) {
  const normLang = normalizeLangCode(languageCode);
  const langMeta = useMemo(() => getLangMeta(normLang), [normLang]);
  const isRTL = Boolean(langMeta?.rtl);

  // Sync active translation language immediately before children render
  setActiveTranslationLang(normLang);

  useEffect(() => {
    setActiveTranslationLang(normLang);
  }, [normLang]);

  const t = useCallback(
    (key, params) => translate(key, normLang, params),
    [normLang]
  );

  const tr = useCallback(
    (text) => {
      const raw = String(text ?? '');
      if (!raw || normLang === 'id') return raw;
      const staticHit = lookupStaticByText(raw, normLang);
      if (staticHit !== raw) return staticHit;
      if (isKnownTargetUiText(raw, normLang)) return raw;
      return getDynamicText('ui:tr', raw, { lang: normLang, autoQueue: true });
    },
    [normLang]
  );

  const value = useMemo(
    () => ({
      languageCode: normLang,
      langMeta,
      isRTL,
      textScale: Number(textScale) || 1,
      t,
      tr,
    }),
    [normLang, langMeta, isRTL, textScale, t, tr]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// Backward-compatible export aliases so existing component imports keep working at 0ms
export const LiveTranslatorProvider = I18nProvider;

export function useI18n() {
  return useContext(I18nContext);
}

export const useLiveTranslator = useI18n;

export function useT() {
  return useContext(I18nContext).t;
}

export function useContentTranslationTick() {
  const { languageCode } = useI18n();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (languageCode === 'id') return undefined;
    return subscribeContentTranslations((detail) => {
      if (detail && detail.lang && detail.lang !== languageCode) return;
      if (detail && !detail.count && !detail.hydrated && !detail.retryReady) return;
      setTick((prev) => (prev + 1) % 1000000);
    });
  }, [languageCode]);

  return languageCode === 'id' ? 0 : tick;
}

function scaleTextStyle(style, textScale, isRTL) {
  const flat = StyleSheet.flatten(style);
  const patch = {};
  let needsPatch = false;

  if (textScale && textScale !== 1 && flat && typeof flat.fontSize === 'number') {
    patch.fontSize = Math.round(flat.fontSize * textScale);
    if (typeof flat.lineHeight === 'number') {
      patch.lineHeight = Math.round(flat.lineHeight * textScale);
    }
    needsPatch = true;
  }

  if (isRTL) {
    patch.writingDirection = 'rtl';
    needsPatch = true;
  }

  return needsPatch ? [style, patch] : style;
}

function resolveStaticChildren(children, languageCode, tr) {
  if (languageCode === 'id') return children;
  if (typeof children === 'string') return tr(children);
  if (Array.isArray(children)) {
    return children.map((child) => (typeof child === 'string' ? tr(child) : child));
  }
  return children;
}

export function T({ children, i18nKey, params, style, noTranslate = false, ...rest }) {
  const { languageCode, isRTL, textScale, t, tr } = useI18n();
  useContentTranslationTick();
  const resolvedStyle = scaleTextStyle(style, textScale, isRTL);

  if (i18nKey) {
    return (
      <Text style={resolvedStyle} {...rest}>
        {t(i18nKey, params)}
      </Text>
    );
  }

  const content = noTranslate ? children : resolveStaticChildren(children, languageCode, tr);
  return (
    <Text style={resolvedStyle} {...rest}>
      {content}
    </Text>
  );
}
