/* ==========================================================================
   EkoPuncak Mobile — LiveTranslatorContext (`<T>`, `useTranslatedText`, `useTranslatedObject`)
   File: ekopuncak-mobile/src/i18n/LiveTranslatorContext.js
   --------------------------------------------------------------------------
   Menyediakan mesin translasi waktu nyata + AsyncStorage cache 0ms yang
   identik dengan Web (`src/core/live-translator.js`) untuk seluruh layar
   React Native (Onboarding, Auth, Dashboard, Bank Soal HOTS, Naik Gunung,
   EkoTutor AI, Study Room, Leaderboard, Avatar Studio, & Pengaturan).
   ========================================================================== */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { StyleSheet, Text } from 'react-native';
import {
  beginLanguageSession,
  fetchTranslationBatch,
  getCachedTranslation,
  getLangMeta,
  isRTL as checkIsRTL,
  isTranslationValid,
  loadLangCache,
  lookupStaticTranslation,
  mapApiLang,
  prefetchUpcomingQuestions,
  prewarmLanguageCache,
  shouldSkipText,
} from './translations';

export const FLUSH_DEBOUNCE_MS = 16;

const LiveTranslatorContext = createContext(null);

function interpolateParams(raw, params) {
  let out = String(raw ?? '');
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
    });
  }
  return out;
}

export function LiveTranslatorProvider({
  languageCode = 'id',
  protectedStrings = [],
  prewarmTexts = [],
  textScale = 1,
  children,
}) {
  const langMeta = useMemo(() => getLangMeta(languageCode), [languageCode]);
  const activeLang = langMeta.code;
  const rtl = checkIsRTL(activeLang);

  const [cacheVersion, setCacheVersion] = useState(0);
  const queueRef = useRef(new Set());
  const inflightRef = useRef(new Set());
  const failedRetryMapRef = useRef(new Map()); // text -> { retries, nextTryAt }
  const flushTimerRef = useRef(null);
  const prewarmTimerRef = useRef(null);
  const langRef = useRef(activeLang);
  const langSessionRef = useRef({ requestId: 0, signal: null });
  const protectedRef = useRef(protectedStrings);
  const prewarmTextsRef = useRef(prewarmTexts);

  useEffect(() => {
    langRef.current = activeLang;
  }, [activeLang]);

  useEffect(() => {
    protectedRef.current = Array.isArray(protectedStrings) ? protectedStrings : [];
  }, [protectedStrings]);

  useEffect(() => {
    prewarmTextsRef.current = Array.isArray(prewarmTexts) ? prewarmTexts : [];
  }, [prewarmTexts]);

  /* Muat cache AsyncStorage (`eko_tr_cache_<lang>`) segera saat bahasa berubah + Batalkan request bahasa lama */
  useEffect(() => {
    let alive = true;
    const session = beginLanguageSession();
    langSessionRef.current = session;
    queueRef.current.clear();
    inflightRef.current.clear();
    failedRetryMapRef.current.clear();
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    if (prewarmTimerRef.current) {
      clearTimeout(prewarmTimerRef.current);
      prewarmTimerRef.current = null;
    }
    if (activeLang === 'id') {
      setCacheVersion((v) => v + 1);
      return () => { alive = false; };
    }
    loadLangCache(activeLang).then(() => {
      if (!alive || langRef.current !== activeLang || langSessionRef.current.requestId !== session.requestId) return;
      setCacheVersion((v) => v + 1);
      prewarmTimerRef.current = setTimeout(() => {
        if (!alive || langRef.current !== activeLang || langSessionRef.current.requestId !== session.requestId) return;
        prewarmLanguageCache(activeLang, prewarmTextsRef.current, {
          protectedList: protectedRef.current,
          requestId: session.requestId,
          signal: session.signal,
        })
          .then((res) => {
            if (
              alive &&
              langRef.current === activeLang &&
              langSessionRef.current.requestId === session.requestId &&
              res &&
              res.warmed > 0
            ) {
              setCacheVersion((v) => v + 1);
            }
          })
          .catch(() => {});
      }, 1400);
    });
    return () => {
      alive = false;
      if (prewarmTimerRef.current) {
        clearTimeout(prewarmTimerRef.current);
        prewarmTimerRef.current = null;
      }
    };
  }, [activeLang]);

  const flushQueue = useCallback(() => {
    flushTimerRef.current = null;
    const langNow = langRef.current;
    const { requestId: reqIdSnap, signal: sigSnap } = langSessionRef.current;
    if (langNow === 'id' || queueRef.current.size === 0) {
      queueRef.current.clear();
      return;
    }
    const batch = Array.from(queueRef.current);
    queueRef.current.clear();
    batch.forEach((s) => inflightRef.current.add(s));
    const apiLang = mapApiLang(langNow);

    fetchTranslationBatch(batch, langNow, {
      protectedList: protectedRef.current,
      requestId: reqIdSnap,
      signal: sigSnap,
    })
      .then((translated) => {
        if (langRef.current !== langNow || langSessionRef.current.requestId !== reqIdSnap) return;
        const now = Date.now();
        batch.forEach((src, i) => {
          const out = Array.isArray(translated) ? translated[i] : null;
          if (!out || !isTranslationValid(src, out, apiLang)) {
            if (getCachedTranslation(src, langNow, protectedRef.current) === null) {
              const prev = failedRetryMapRef.current.get(src) || { retries: 0, nextTryAt: 0 };
              failedRetryMapRef.current.set(src, {
                retries: prev.retries + 1,
                nextTryAt: now + 8000,
              });
            }
          } else {
            failedRetryMapRef.current.delete(src);
          }
        });
      })
      .catch(() => {
        if (langRef.current === langNow && langSessionRef.current.requestId === reqIdSnap) {
          const now = Date.now();
          batch.forEach((src) => {
            const prev = failedRetryMapRef.current.get(src) || { retries: 0, nextTryAt: 0 };
            failedRetryMapRef.current.set(src, {
              retries: prev.retries + 1,
              nextTryAt: now + 8000,
            });
          });
        }
      })
      .finally(() => {
        batch.forEach((s) => inflightRef.current.delete(s));
        if (langRef.current === langNow && langSessionRef.current.requestId === reqIdSnap) {
          setCacheVersion((v) => v + 1);
        }
      });
  }, []);

  const enqueueText = useCallback(
    (rawText) => {
      const langNow = langRef.current;
      if (langNow === 'id') return false;
      const trimmed = String(rawText ?? '').trim();
      if (!trimmed || shouldSkipText(trimmed, protectedRef.current)) return false;
      if (lookupStaticTranslation(trimmed, langNow) !== null) return false;
      if (getCachedTranslation(trimmed, langNow, protectedRef.current) !== null) return false;
      const failInfo = failedRetryMapRef.current.get(trimmed);
      if (failInfo && (failInfo.retries >= 2 || Date.now() < failInfo.nextTryAt)) return false;
      if (inflightRef.current.has(trimmed)) return true;
      queueRef.current.add(trimmed);
      if (!flushTimerRef.current) {
        flushTimerRef.current = setTimeout(flushQueue, FLUSH_DEBOUNCE_MS);
      }
      return true;
    },
    [flushQueue]
  );

  /**
   * Sinkron 0ms dari Kamus Statis Inti (`CORE_UI_DICTS`) atau Cache LRU;
   * jika belum ada di cache, antrekan ke micro-batch 16ms lalu re-render otomatis.
   */
  const tr = useCallback(
    (rawText, params = null) => {
      const source = params ? interpolateParams(rawText, params) : String(rawText ?? '');
      if (!source || activeLang === 'id') return source;
      const staticHit = lookupStaticTranslation(source, activeLang);
      if (staticHit !== null) return staticHit;
      const cached = getCachedTranslation(source, activeLang, protectedRef.current);
      if (cached !== null) return cached;
      enqueueText(source);
      return source;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLang, cacheVersion, enqueueText]
  );

  const isTextPending = useCallback(
    (rawText, params = null) => {
      if (activeLang === 'id') return false;
      const source = params ? interpolateParams(rawText, params) : String(rawText ?? '');
      const trimmed = source.trim();
      if (!trimmed) return false;
      return queueRef.current.has(trimmed) || inflightRef.current.has(trimmed);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLang, cacheVersion]
  );

  const prewarmLanguage = useCallback(
    (targetLang, extraTexts) => {
      const lang = targetLang || langRef.current;
      return prewarmLanguageCache(lang, extraTexts || prewarmTextsRef.current, {
        protectedList: protectedRef.current,
      });
    },
    []
  );

  const prefetchQuestions = useCallback(
    (subCode, currentIndex, opts = {}) => {
      const lang = opts.targetLang || langRef.current;
      return prefetchUpcomingQuestions(subCode, currentIndex, lang, {
        ...opts,
        protectedList: protectedRef.current,
      });
    },
    []
  );

  const translateAsync = useCallback(
    async (text) => {
      const raw = String(text ?? '');
      if (!raw || activeLang === 'id') return raw;
      const staticHit = lookupStaticTranslation(raw, activeLang);
      if (staticHit !== null) return staticHit;
      const { requestId, signal } = langSessionRef.current;
      const arr = await fetchTranslationBatch([raw], activeLang, {
        protectedList: protectedRef.current,
        requestId,
        signal,
      });
      return arr[0] || raw;
    },
    [activeLang]
  );

  const translateBatch = useCallback(
    async (texts) => {
      if (!Array.isArray(texts) || !texts.length || activeLang === 'id') {
        return Array.isArray(texts) ? texts : [];
      }
      const { requestId, signal } = langSessionRef.current;
      return fetchTranslationBatch(texts, activeLang, {
        protectedList: protectedRef.current,
        requestId,
        signal,
      });
    },
    [activeLang]
  );

  const value = useMemo(
    () => ({
      languageCode: activeLang,
      langMeta,
      isRTL: rtl,
      textScale: Number(textScale) || 1,
      cacheVersion,
      tr,
      isTextPending,
      enqueueText,
      translateAsync,
      translateBatch,
      prewarmLanguage,
      prefetchQuestions,
    }),
    [
      activeLang,
      langMeta,
      rtl,
      textScale,
      cacheVersion,
      tr,
      isTextPending,
      enqueueText,
      translateAsync,
      translateBatch,
      prewarmLanguage,
      prefetchQuestions,
    ]
  );

  return (
    <LiveTranslatorContext.Provider value={value}>
      {children}
    </LiveTranslatorContext.Provider>
  );
}

export function useLiveTranslator() {
  const ctx = useContext(LiveTranslatorContext);
  if (!ctx) {
    return {
      languageCode: 'id',
      langMeta: getLangMeta('id'),
      isRTL: false,
      textScale: 1,
      cacheVersion: 0,
      tr: (s, p) => (p ? interpolateParams(s, p) : String(s ?? '')),
      isTextPending: () => false,
      enqueueText: () => false,
      translateAsync: async (s) => String(s ?? ''),
      translateBatch: async (arr) => (Array.isArray(arr) ? arr : []),
      prewarmLanguage: async () => ({ warmed: 0 }),
      prefetchQuestions: async () => ({ prefetched: 0 }),
    };
  }
  return ctx;
}

export const useT = useLiveTranslator;

/**
 * Hook untuk menerjemahkan 1 string Bahasa Indonesia ke bahasa aktif dengan cache 0ms.
 */
export function useTranslatedText(text, params = null) {
  const { tr } = useLiveTranslator();
  return tr(text, params);
}

/**
 * Hook untuk menerjemahkan objek (misal Soal HOTS { stem, opts, formulaHint, explanation }
 * atau Bab { title, subtitle }) sekaligus melalui batch + AsyncStorage cache.
 * Menggunakan signature stabil agar tidak membatalkan request translasi di tengah jalan
 * saat teks lain di layar menyelesaikan batch translasi!
 */
export function useTranslatedObject(
  obj,
  fields = ['stem', 'q', 'opts', 'formulaHint', 'explanation', 'exp', 'title', 'subtitle', 'desc']
) {
  const { languageCode, translateBatch } = useLiveTranslator();
  const [translatedObj, setTranslatedObj] = useState(obj);

  const fieldsKey = Array.isArray(fields) ? fields.join('|') : '';
  const objSignature = useMemo(() => {
    if (!obj || typeof obj !== 'object') return '';
    const activeFields = fieldsKey ? fieldsKey.split('|') : [];
    const parts = [String(obj.id || obj.code || ''), String(obj._translatedLang || '')];
    activeFields.forEach((f) => {
      const v = obj[f];
      if (typeof v === 'string') parts.push(v);
      else if (Array.isArray(v)) parts.push(v.join('\u0001'));
    });
    return parts.join('\u0002');
  }, [obj, fieldsKey]);

  useEffect(() => {
    if (!obj || typeof obj !== 'object' || languageCode === 'id' || obj._translatedLang === languageCode) {
      setTranslatedObj(obj);
      return undefined;
    }

    let alive = true;
    const flatStrings = [];
    const positions = [];

    const activeFields = fieldsKey ? fieldsKey.split('|') : [];
    activeFields.forEach((f) => {
      const val = obj[f];
      if (typeof val === 'string' && val.trim()) {
        positions.push({ field: f, isArray: false, start: flatStrings.length, len: 1 });
        flatStrings.push(val);
      } else if (Array.isArray(val) && val.every((x) => typeof x === 'string')) {
        positions.push({ field: f, isArray: true, start: flatStrings.length, len: val.length });
        val.forEach((s) => flatStrings.push(s));
      }
    });

    if (!flatStrings.length) {
      setTranslatedObj(obj);
      return undefined;
    }

    /* Cek kamus statis 0ms & cache LRU secara sinkron terlebih dahulu */
    const syncPatch = {};
    let allHit = true;
    let anyHit = false;
    positions.forEach((pos) => {
      if (pos.isArray) {
        const arrHit = [];
        for (let i = 0; i < pos.len; i++) {
          const orig = flatStrings[pos.start + i];
          const hit = lookupStaticTranslation(orig, languageCode) ?? getCachedTranslation(orig, languageCode);
          if (hit === null) allHit = false;
          else anyHit = true;
          arrHit.push(hit ?? orig);
        }
        syncPatch[pos.field] = arrHit;
      } else {
        const orig = flatStrings[pos.start];
        const hit = lookupStaticTranslation(orig, languageCode) ?? getCachedTranslation(orig, languageCode);
        if (hit === null) allHit = false;
        else anyHit = true;
        syncPatch[pos.field] = hit ?? orig;
      }
    });

    if (allHit) {
      setTranslatedObj({ ...obj, ...syncPatch, _translatedLang: languageCode });
      return undefined;
    }

    setTranslatedObj(anyHit ? { ...obj, ...syncPatch } : obj);

    translateBatch(flatStrings)
      .then((resArr) => {
        if (!alive || !Array.isArray(resArr)) return;
        const patch = {};
        positions.forEach((pos) => {
          if (pos.isArray) {
            patch[pos.field] = resArr.slice(pos.start, pos.start + pos.len);
          } else {
            patch[pos.field] = resArr[pos.start] || obj[pos.field];
          }
        });
        setTranslatedObj({ ...obj, ...patch, _translatedLang: languageCode });
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objSignature, languageCode, fieldsKey, translateBatch]);

  return languageCode === 'id' ? obj : (translatedObj || obj);
}

export const useTranslatedData = useTranslatedObject;

function flattenTextChildren(children) {
  if (typeof children === 'string' || typeof children === 'number') {
    return String(children);
  }
  if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number' || c === null || c === undefined || typeof c === 'boolean')) {
    return children.filter((c) => c !== null && c !== undefined && typeof c !== 'boolean').join('');
  }
  return null;
}

/**
 * Komponen Drop-In `<T>Teks Indonesia</T>` untuk React Native:
 * - Menerjemahkan anak teks secara otomatis dengan Kamus Statis 0ms + LRU cache + batching 16ms.
 * - Otomatis menyesuaikan skala font global Aksesibilitas (`textScale`: 1 / 1.12 / 1.24).
 * - Tanpa peredupan opacity (anti pudar/abu-abu) agar seluruh menu & teks selalu tampak tajam aktif.
 * - Mendukung `noTranslate` untuk melindungi nama user, sekolah, kode, & nama bahasa asli.
 * - Otomatis menyesuaikan arah baca RTL (`writingDirection: 'rtl'`) saat bahasa Arab (`ar`).
 */
export function T({ children, style, noTranslate = false, forceLtr = false, params = null, ...rest }) {
  const { tr, isRTL, textScale = 1 } = useLiveTranslator();
  const flat = flattenTextChildren(children);
  const content = flat !== null
    ? (noTranslate ? flat : tr(flat, params))
    : children;

  const rtlStyle = forceLtr
    ? { writingDirection: 'ltr' }
    : isRTL
      ? { writingDirection: 'rtl' }
      : null;

  let scaleStyle = null;
  if (textScale !== 1 && style) {
    const flattened = StyleSheet.flatten(style);
    if (flattened && typeof flattened.fontSize === 'number') {
      scaleStyle = {
        fontSize: Math.round(flattened.fontSize * textScale * 10) / 10,
        ...(typeof flattened.lineHeight === 'number'
          ? { lineHeight: Math.round(flattened.lineHeight * textScale * 10) / 10 }
          : {}),
      };
    }
  }

  const mergedStyle = rtlStyle || scaleStyle ? [style, scaleStyle, rtlStyle] : style;

  return (
    <Text style={mergedStyle} {...rest}>
      {content}
    </Text>
  );
}

export default LiveTranslatorContext;
