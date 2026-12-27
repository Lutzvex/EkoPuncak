import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  BackHandler,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, toSmartTitleCase, UI } from '../theme/colors';
import { MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import { useSyncState } from '../context/SyncStateContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { T, useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateQuestionObject } from '../i18n/content-translator';
import { AppButton, AppCard, CelebrationModal, EmptyState, StatusBarShield, triggerHaptic } from '../components/ui';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';
import { shuffleMatrixStatements } from '../utils/mountain-question-engine';
import TactileButton from '../components/TactileButton';
import AvatarRenderer from '../components/AvatarRenderer';
import QuestionMediaRenderer from '../components/QuestionMediaRenderer';
import QuestionInteractionPanel, {
  DifficultyStars,
  QuestionCodeBadge,
  QuestionMediaBadges,
  QuestionSourceBar,
  SolutionToggleBlock,
} from '../components/QuestionInteractionPanel';
import {
  DIFFICULTY_LEVELS,
  HOTS_PACKAGES,
  PACKAGE_MAP,
  QUESTION_TYPES,
  SUBCHAPTER_MAP,
} from '../data/hots-question-bank';
import {
  DIFFICULTY_FILTERS,
  FORMAT_FILTERS,
  SOURCE_FILTERS,
  buildMergedTryoutPool,
  ensureMergedBatch,
  evaluateQuestionAnswer,
  getFilteredSubchapterStats,
  getGradeSourceBreakdown,
  getMergedInstantQuestion,
  getSubchapterQuestionIndices,
} from '../core/hots-bank-merger';
import { extractQuestionCodeTag, getMediaArray, stripRawLatex } from '../utils/question-text-cleaner';
import OsnQuestionBankSection from '../components/OsnQuestionBankSection';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const GRADE_PACKAGE_CODES = {
  10: ['EKO-X01'],
  11: ['EKO-XI02'],
  12: ['EKO-XII03', 'UTBK-HOTS'],
};

function formatDisplayCode(code) {
  const s = String(code || '').trim();
  if (!s) return '';
  if (s.toUpperCase() === 'UTBK-HOTS') return 'TKA & MANDIRI';
  if (/^UTBK\./i.test(s)) return `TKA.${s.slice(5)}`;
  return s;
}

function resolveBankQType(qItem) {
  if (!qItem || typeof qItem !== 'object') return 'mcq';
  const rawQt = String(qItem.questionType || qItem.question_type || qItem.type || '').trim().toLowerCase();
  if (rawQt === 'matrix_tf' || rawQt === 'true_false_table') return 'true_false_table';
  if (
    rawQt === 'multi_select' ||
    rawQt === 'pgk' ||
    rawQt === 'multiple_select' ||
    (Array.isArray(qItem.correctIndices) && qItem.correctIndices.length > 0) ||
    (Array.isArray(qItem.correctAnswers) && qItem.correctAnswers.length > 0)
  ) {
    return 'multi_select';
  }
  return qItem.question_type || 'mcq';
}

function makeSessionShuffleSeed() {
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function isAnswerReady(qItem, ans) {
  if (!qItem || ans === null || ans === undefined || ans === '') return false;
  const qType = resolveBankQType(qItem);
  if (qType === 'true_false_table') {
    const stmts = Array.isArray(qItem.statements) ? qItem.statements : [];
    return stmts.length > 0 && Array.isArray(ans) && ans.length === stmts.length && ans.every((v) => typeof v === 'boolean');
  }
  if (qType === 'multi_select') {
    return Array.isArray(ans) && ans.length > 0 && ans.every((n) => Number.isInteger(Number(n)) && Number(n) >= 0);
  }
  if (Array.isArray(ans) || typeof ans === 'object' || typeof ans === 'boolean') return false;
  const num = Number(ans);
  return Number.isInteger(num) && num >= 0;
}

function getGradeFilterOptions(g, t = (k) => k) {
  const br = getGradeSourceBreakdown(g);
  if (g === 10) {
    return [
      { id: 'all', label: t('qb.filterAll10', { count: br.all }) },
      { id: 'accounting_quant', label: t('qb.filterQuant10') },
    ];
  }
  if (g === 11) {
    return [
      { id: 'all', label: t('qb.filterAll11', { count: br.all }) },
      { id: 'accounting_quant', label: t('qb.filterQuant11') },
    ];
  }
  const xiiTotal = PACKAGE_MAP.get('EKO-XII03')?.totalQuestions || 529;
  const utbkTotal = PACKAGE_MAP.get('UTBK-HOTS')?.totalQuestions || 183;
  return [
    { id: 'all', label: t('qb.filterAll12', { count: br.all }) },
    { id: 'curriculum', label: t('qb.filterCur12', { count: xiiTotal }) },
    { id: 'utbk', label: t('qb.filterUtbk12', { count: utbkTotal }) },
    { id: 'accounting_quant', label: t('qb.filterQuant12') },
  ];
}

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function getScorePredicate(scorePct, t = (k) => k) {
  const s = Number(scorePct) || 0;
  if (s >= 80) {
    return {
      label: t('qb.predMaster'),
      ringColor: '#10B981',
      bg: '#ECFDF5',
      border: '#6EE7B7',
      badgeBg: '#D1FAE5',
      badgeTxt: '#065F46',
      sub: t('qb.predMasterSub'),
    };
  }
  if (s >= 60) {
    return {
      label: t('qb.predGood'),
      ringColor: '#F59E0B',
      bg: '#FFFBEB',
      border: '#FCD34D',
      badgeBg: '#FEF3C7',
      badgeTxt: '#92400E',
      sub: t('qb.predGoodSub'),
    };
  }
  return {
    label: t('qb.predRetry'),
    ringColor: '#EF4444',
    bg: '#FFF1F2',
    border: '#FDA4AF',
    badgeBg: '#FFE4E6',
    badgeTxt: '#BE123C',
    sub: t('qb.predRetrySub'),
  };
}

export default function QuestionBankScreen({ navigation, route, embedded = false, onFocusModeChange }) {
  const {
    state,
    userGrade,
    seasonState,
    unifiedProgress,
    recordQuestionAttempt,
    commitExamBatch,
    toggleQuestionFlag,
    completeSubchapterSession,
    resetSubchapterProgress,
  } = useSyncState();
  const { theme, isDark, languageCode, t, tr, fs, getLocalizedQuestion, localizeContent } = useTheme();
  const ob = useOnboarding();
  const { maybeShowInterstitialAfterCompletion } = useMonetization();
  const interstitialTaskRef = useRef(null);
  const lastInterstitialHotsKeyRef = useRef('');

  useEffect(
    () => () => {
      try {
        interstitialTaskRef.current?.cancel?.();
      } catch (e) {}
    },
    []
  );

  const schedulePostHotsInterstitial = useCallback(
    (sessionKey) => {
      const cleanKey = String(sessionKey || '').trim();
      if (cleanKey && lastInterstitialHotsKeyRef.current === cleanKey) return;
      if (cleanKey) lastInterstitialHotsKeyRef.current = cleanKey;
      try {
        interstitialTaskRef.current?.cancel?.();
      } catch (e) {}
      interstitialTaskRef.current = scheduleAfterInteractions(() => {
        interstitialTaskRef.current = null;
        maybeShowInterstitialAfterCompletion('hots_complete').catch(() => {});
      }, 180);
    },
    [maybeShowInterstitialAfterCompletion]
  );
  const _trTick = useContentTranslationTick();
  const [showOriginalId, setShowOriginalId] = useState(false);
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const tabletContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;
  const readingContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 30) : 0;
  const safeTopInset = Math.max(insets.top, androidTop, 22);
  const topHeaderPad = safeTopInset + 10;
  const bottomDockPad = Math.max(insets.bottom, 12);
  const bottomScrollPad = Math.max(insets.bottom, 16) + 26;

  // Strictly locked to the active student account grade (changes only via Profil -> Kelas & Kurikulum)
  const activeGrade = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
  const attemptsBag = useMemo(() => state?.questionAttempts || {}, [state?.questionAttempts]);
  const subchapterResultsBag = useMemo(() => state?.subchapterResults || {}, [state?.subchapterResults]);

  const allowedCodes = useMemo(
    () => GRADE_PACKAGE_CODES[activeGrade] || GRADE_PACKAGE_CODES[11],
    [activeGrade]
  );
  const allowedPackages = useMemo(
    () => HOTS_PACKAGES.filter((pkg) => allowedCodes.includes(pkg.code)),
    [allowedCodes]
  );
  const orderedSubchapters = useMemo(
    () => allowedPackages.flatMap((p) => p.chapters.flatMap((c) => c.subchapters)),
    [allowedPackages]
  );
  const getNextSubchapter = useCallback(
    (subCode) => {
      const idx = orderedSubchapters.findIndex((s) => s.code === subCode);
      if (idx < 0 || idx >= orderedSubchapters.length - 1) return null;
      return orderedSubchapters[idx + 1];
    },
    [orderedSubchapters]
  );
  const gradeFilterOptions = useMemo(() => getGradeFilterOptions(activeGrade, t), [activeGrade, t]);

  const [filterId, setFilterId] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all'); // 'all' | 'lots' | 'mots' | 'hots' | '1'..'5'
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'textbook' | 'internet_archive' | 'ai_generated'
  const [formatFilter, setFormatFilter] = useState('all'); // 'all' | 'pg' | 'table' | 'visual' | 'matrix_tf'
  const [allSolutionsOpen, setAllSolutionsOpen] = useState(null);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [draftFilterId, setDraftFilterId] = useState('all');
  const [draftDifficulty, setDraftDifficulty] = useState('all');
  const [draftFormat, setDraftFormat] = useState('all');
  const [draftSource, setDraftSource] = useState('all');
  const [tryoutPickerOpen, setTryoutPickerOpen] = useState(false);

  const openFilterSheet = useCallback(() => {
    triggerHaptic('selection');
    setDraftFilterId(filterId);
    setDraftDifficulty(difficultyFilter);
    setDraftFormat(formatFilter);
    setDraftSource(sourceFilter);
    setFilterModalOpen(true);
  }, [difficultyFilter, filterId, formatFilter, sourceFilter]);

  const activeFilterCount =
    (filterId !== 'all' ? 1 : 0) +
    (difficultyFilter !== 'all' ? 1 : 0) +
    (formatFilter !== 'all' ? 1 : 0) +
    (sourceFilter !== 'all' ? 1 : 0);
  const [screenMode, setScreenMode] = useState('list'); // 'list' | 'recap' | 'workspace'
  const [recapPkgCode, setRecapPkgCode] = useState(null);

  const defaultOpenPkg = allowedCodes[0];
  const initialOpenPackages = useCallback(
    () => (allowedCodes.length === 1 ? { [defaultOpenPkg]: true } : {}),
    [allowedCodes.length, defaultOpenPkg]
  );
  const [openPackages, setOpenPackages] = useState(initialOpenPackages);
  const [openChapters, setOpenChapters] = useState({});

  useEffect(() => {
    setFilterId('all');
    setSourceFilter('all');
    setFormatFilter('all');
    setDifficultyFilter('all');
    setRecapPkgCode(null);
    setScreenMode('list');
    setOpenPackages(initialOpenPackages());
    setOpenChapters({});
  }, [activeGrade, initialOpenPackages]);

  /* Active Workspace State */
  const [wsSub, setWsSub] = useState(null);
  const [wsMode, setWsMode] = useState('latihan'); // 'latihan' | 'tryout'
  const [isMixedTryout, setIsMixedTryout] = useState(false);
  const [wsIndices, setWsIndices] = useState([]);
  const [qIndex, setQIndex] = useState(1);
  const [loadedItems, setLoadedItems] = useState({});
  const [pendingOption, setPendingOption] = useState(null);
  const [pendingOptionsMap, setPendingOptionsMap] = useState({});
  const [checkedMap, setCheckedMap] = useState({});
  const [evalMap, setEvalMap] = useState({});
  const [examAnswers, setExamAnswers] = useState({});
  const [sessionFinished, setSessionFinished] = useState(false);
  const [resultSummary, setResultSummary] = useState(null);
  const [irtScore, setIrtScore] = useState(null);
  const [timedOut, setTimedOut] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'wrong' | 'correct'
  const [expandedExps, setExpandedExps] = useState({});
  const [retryWrongQueue, setRetryWrongQueue] = useState(null);
  const [confirmFinishModal, setConfirmFinishModal] = useState({ open: false, unanswered: 0, flagged: 0, extraItem: null });
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [secondsTotal, setSecondsTotal] = useState(0);
  const [gridModalOpen, setGridModalOpen] = useState(false);
  const [hotsCelebration, setHotsCelebration] = useState(null);
  const [solunaName, setSolunaName] = useState('Luna');

  const setBlockingModal = ob?.setBlockingModal;
  const hasQuestionBankModalOpen = Boolean(
    hotsCelebration ||
      gridModalOpen ||
      filterModalOpen ||
      tryoutPickerOpen ||
      confirmFinishModal?.open
  );

  useEffect(() => {
    setBlockingModal?.('question_bank_modals', hasQuestionBankModalOpen);
    return () => {
      setBlockingModal?.('question_bank_modals', false);
    };
  }, [hasQuestionBankModalOpen, setBlockingModal]);

  useEffect(() => {
    const uid = state?.user?.id;
    if (!uid) return;
    readCachedSolunaSnapshot(uid).then((snap) => {
      if (snap?.name) setSolunaName(snap.name);
    });
  }, [state?.user?.id]);

  const timerRef = useRef(null);
  const startedAtRef = useRef(Date.now());
  const sessionXpRef = useRef(0);
  const secondsLeftRef = useRef(0);
  const finalizingRef = useRef(false);
  const finalizeSessionRef = useRef(null);
  const tfShuffleSeedRef = useRef(null);
  const subDraftsRef = useRef({});
  const ringScale = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    const uid = state?.user?.id || 'anon';
    AsyncStorage.getItem(`@ekopuncak_hots_progress_v1_${uid}`)
      .then((raw) => {
        if (!raw) return;
        let parsed = null;
        try {
          parsed = JSON.parse(raw);
        } catch (e) {
          return;
        }
        if (parsed && typeof parsed === 'object') {
          subDraftsRef.current = parsed;
        }
      })
      .catch(() => {});
  }, [state?.user?.id]);

  const persistSubDraft = useCallback(
    (subCode, patch = {}) => {
      if (!subCode) return;
      const uid = state?.user?.id || 'anon';
      const prevAll = subDraftsRef.current || {};
      const nextEntry = { ...(prevAll[subCode] || {}), ...patch, updatedAt: Date.now() };
      const nextAll = { ...prevAll, [subCode]: nextEntry };
      subDraftsRef.current = nextAll;
      AsyncStorage.setItem(`@ekopuncak_hots_progress_v1_${uid}`, JSON.stringify(nextAll)).catch(() => {});
    },
    [state?.user?.id]
  );

  const prepareSessionItem = useCallback((rawItem, slotKey, seedOverride = undefined) => {
    if (!rawItem) return null;
    const seed = seedOverride !== undefined ? seedOverride : tfShuffleSeedRef.current;
    if (!seed) return rawItem;
    return shuffleMatrixStatements(rawItem, `${seed}|${slotKey}`);
  }, []);

  secondsLeftRef.current = secondsLeft;

  const isWorkspaceFocus = screenMode === 'workspace' && Boolean(wsSub);

  // Inform StudyHubScreen to enter full focus mode (hide Belajar header + bottom tab bar)
  useEffect(() => {
    if (typeof onFocusModeChange === 'function') {
      onFocusModeChange(isWorkspaceFocus);
    }
  }, [isWorkspaceFocus, onFocusModeChange]);

  useEffect(() => {
    return () => {
      if (typeof onFocusModeChange === 'function') {
        onFocusModeChange(false);
      }
    };
  }, [onFocusModeChange]);

  // Android hardware back exits quiz workspace cleanly back to subchapter list
  useEffect(() => {
    if (!isWorkspaceFocus) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (gridModalOpen) {
        setGridModalOpen(false);
        return true;
      }
      if (confirmFinishModal.open) {
        setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null });
        return true;
      }
      if (hotsCelebration) {
        setHotsCelebration(null);
        return true;
      }
      if (timerRef.current) clearInterval(timerRef.current);
      setScreenMode('list');
      setWsSub(null);
      return true;
    });
    return () => sub.remove();
  }, [confirmFinishModal.open, gridModalOpen, hotsCelebration, isWorkspaceFocus]);

  useEffect(() => {
    if (sessionFinished) {
      ringScale.setValue(0.65);
      Animated.spring(ringScale, {
        toValue: 1,
        friction: 6,
        tension: 78,
        useNativeDriver: true,
      }).start();
    }
  }, [sessionFinished, ringScale]);

  const subStats = useCallback(
    (subCode, srcFilter = sourceFilter) => {
      const extraF = { formatFilter, difficultyFilter };
      if ((srcFilter && srcFilter !== 'all') || formatFilter !== 'all' || difficultyFilter !== 'all') {
        const st = getFilteredSubchapterStats(subCode, attemptsBag, srcFilter, extraF);
        return {
          attempted: st.attempted,
          correct: st.correct,
          wrong: Math.max(0, st.attempted - st.correct),
          flagged: st.flagged,
          total: st.total,
        };
      }
      const m = attemptsBag[subCode] || {};
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      let flagged = 0;
      Object.values(m).forEach((e) => {
        if (!e || typeof e !== 'object') return;
        if (e.flagged) flagged += 1;
        if (e.selected !== null && e.selected !== undefined && Number(e.selected) >= 0) {
          attempted += 1;
          if (e.isCorrect) correct += 1;
          else wrong += 1;
        }
      });
      return { attempted, correct, wrong, flagged, total: SUBCHAPTER_MAP.get(subCode)?.questionCount || 0 };
    },
    [attemptsBag, sourceFilter, formatFilter, difficultyFilter]
  );

  const filteredPackages = useMemo(() => {
    return allowedPackages
      .filter((pkg) => {
        if (filterId === 'curriculum') return pkg.category === 'curriculum';
        if (filterId === 'utbk') return pkg.category === 'utbk';
        return true;
      })
      .map((pkg) => {
        const needSubFilter =
          filterId === 'accounting_quant' ||
          difficultyFilter !== 'all' ||
          sourceFilter !== 'all' ||
          formatFilter !== 'all';
        if (!needSubFilter) return pkg;
        const chapters = pkg.chapters
          .map((ch) => {
            const subchapters = ch.subchapters.filter((sc) => {
              if (filterId === 'accounting_quant' && !(sc.accounting || sc.quant)) return false;
              const matchedIdx = getSubchapterQuestionIndices(sc.code, sourceFilter, {
                formatFilter,
                difficultyFilter,
              });
              return matchedIdx.length > 0;
            });
            return subchapters.length ? { ...ch, subchapters } : null;
          })
          .filter(Boolean);
        return { ...pkg, chapters };
      })
      .filter((pkg) => pkg.chapters.length > 0);
  }, [allowedPackages, filterId, difficultyFilter, sourceFilter, formatFilter]);

  const gradeSourceCounts = useMemo(() => getGradeSourceBreakdown(activeGrade), [activeGrade]);

  // Computed strictly from actual visible subchapters in `filteredPackages`
  // so top progress total is ALWAYS 100% identical to the sum of package cards below.
  const globalStats = useMemo(() => {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let total = 0;
    const wrongList = [];
    const subBreakdown = [];

    filteredPackages.forEach((p) => {
      p.chapters.forEach((c) =>
        c.subchapters.forEach((sc) => {
          const st = subStats(sc.code, sourceFilter);
          total += st.total;
          attempted += st.attempted;
          correct += st.correct;
          wrong += st.wrong;
          if (st.attempted > 0) {
            subBreakdown.push({
              sc,
              ...st,
              acc: Math.round((st.correct / st.attempted) * 100),
            });
          }
          const qMap = attemptsBag[sc.code] || {};
          Object.entries(qMap).forEach(([qk, entry]) => {
            if (entry && entry.selected !== null && entry.selected !== undefined && Number(entry.selected) >= 0 && !entry.isCorrect) {
              wrongList.push({
                subchapterCode: sc.code,
                title: sc.title,
                packageCode: p.code,
                questionIndex: Number(qk),
                selected: Number(entry.selected),
                answerPayload: entry.answerPayload !== undefined ? entry.answerPayload : null,
                ts: Number(entry.ts) || 0,
              });
            }
          });
        })
      );
    });
    wrongList.sort((a, b) => b.ts - a.ts);
    subBreakdown.sort((a, b) => a.acc - b.acc || b.wrong - a.wrong);
    const acc = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const masteryPct = total > 0 && correct > 0
      ? Math.max(1, Math.min(100, Math.round((correct / total) * 100)))
      : 0;
    return {
      attempted,
      correct,
      wrong,
      total,
      acc,
      masteryPct,
      xpEarned: correct * 15,
      wrongList,
      subBreakdown,
    };
  }, [filteredPackages, attemptsBag, subStats, sourceFilter]);

  // Instant 0ms HOTS question loader (deterministic seeded T/F shuffle stable per session)
  const loadQuestionAt = useCallback(
    (subCode, idx, forcedItem = null, seedOverride = undefined) => {
      const origItem = forcedItem || getMergedInstantQuestion(subCode, idx);
      if (!origItem) return;
      setLoadedItems((prev) => {
        if (prev[idx]) return prev;
        const prepared = prepareSessionItem(origItem, `${subCode}#${idx}`, seedOverride);
        return { ...prev, [idx]: prepared };
      });
    },
    [prepareSessionItem]
  );

  const rawActiveQ = useMemo(() => {
    if (screenMode !== 'workspace' || !wsSub) return null;
    const cached = loadedItems[qIndex];
    if (cached) return cached;
    if (isMixedTryout) return null;
    const raw = getMergedInstantQuestion(wsSub.code, qIndex);
    return prepareSessionItem(raw, `${wsSub.code}#${qIndex}`);
  }, [screenMode, wsSub, loadedItems, qIndex, isMixedTryout, prepareSessionItem]);

  const liveActiveQ = rawActiveQ;
  const translatedSubTitle = wsSub
    ? getDynamicText(`qb:sub:${wsSub.code}:t`, wsSub.title, { lang: languageCode, autoQueue: true })
    : '';

  const openMixedTryout = useCallback(
    (count = 15, customTitle = null) => {
      const pool = buildMergedTryoutPool(activeGrade, {
        count,
        sourceFilter,
        formatFilter,
        difficultyFilter,
      });
      if (!pool.length) return;
      if (timerRef.current) clearInterval(timerRef.current);
      const sessionSeed = makeSessionShuffleSeed();
      tfShuffleSeedRef.current = sessionSeed;
      const map = {};
      const indices = [];
      pool.forEach((item, idx) => {
        const slot = idx + 1;
        map[slot] = shuffleMatrixStatements(
          {
            ...item,
            _origSubCode: item.subchapterCode || item.subchapter_code,
            _origQIdx: item.questionIndex,
          },
          `${sessionSeed}|slot:${slot}|${item.id || slot}`
        );
        indices.push(slot);
      });
      const pseudoSub = {
        code: `TRYOUT-K${activeGrade}`,
        packageCode: allowedCodes[0],
        grade: activeGrade,
        title: customTitle || `Simulasi Ujian Terkurasi · Kelas ${activeGrade}`,
        questionCount: pool.length,
        difficulty: difficultyFilter === 'all' ? 'menengah' : difficultyFilter,
      };
      startedAtRef.current = Date.now();
      sessionXpRef.current = 0;
      finalizingRef.current = false;
      secondsLeftRef.current = pool.length * 90;
      setIsMixedTryout(true);
      setWsSub(pseudoSub);
      setWsMode('tryout');
      setWsIndices(indices);
      setQIndex(1);
      setLoadedItems(map);
      setCheckedMap({});
      setEvalMap({});
      setExamAnswers({});
      setPendingOption(null);
      setPendingOptionsMap({});
      setSessionFinished(false);
      setResultSummary(null);
      setIrtScore(null);
      setTimedOut(false);
      setReviewFilter('all');
      setExpandedExps({});
      setRetryWrongQueue(null);
      setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null });
      setSecondsLeft(pool.length * 90);
      setSecondsTotal(pool.length * 90);
      setScreenMode('workspace');
      triggerHaptic('selection');
    },
    [allowedCodes, difficultyFilter, formatFilter, sourceFilter, activeGrade]
  );

  const activeResumeSub = useMemo(() => {
    for (const sc of orderedSubchapters) {
      const st = subStats(sc.code);
      if (st.attempted > 0 && st.attempted < st.total) return sc;
    }
    return orderedSubchapters[0] || null;
  }, [orderedSubchapters, subStats]);

  const openWorkspace = useCallback(
    (subCode, mode = 'latihan', startIdx = null, opts = {}) => {
      const sc = SUBCHAPTER_MAP.get(subCode);
      if (!sc) return;
      if (timerRef.current) clearInterval(timerRef.current);
      const total = sc.questionCount;
      const freshReset = Boolean(opts.freshReset);
      const filteredIdx = getSubchapterQuestionIndices(
        sc.code,
        opts.sourceFilter !== undefined ? opts.sourceFilter : sourceFilter,
        { formatFilter, difficultyFilter }
      );
      const retryQueue = Array.isArray(opts.retryWrongQueue) && opts.retryWrongQueue.length
        ? opts.retryWrongQueue
        : null;
      const activeIndices = retryQueue || (filteredIdx.length ? filteredIdx : Array.from({ length: total }, (_, i) => i + 1));

      const subAttMap = freshReset ? {} : (attemptsBag[sc.code] || {});
      const cachedDraft = freshReset ? null : (subDraftsRef.current?.[sc.code] || null);
      const hasLegacyAttemptsWithoutSeed =
        !freshReset &&
        !cachedDraft?.tfShuffleSeed &&
        Object.values(subAttMap).some(
          (att) => att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0
        );
      const sessionSeed = freshReset
        ? makeSessionShuffleSeed()
        : cachedDraft?.tfShuffleSeed
          ? cachedDraft.tfShuffleSeed
          : hasLegacyAttemptsWithoutSeed
            ? null
            : makeSessionShuffleSeed();
      tfShuffleSeedRef.current = sessionSeed;
      if (sessionSeed) {
        persistSubDraft(sc.code, { tfShuffleSeed: sessionSeed });
      }

      const restoredChecked = {};
      const restoredEvals = {};
      if (!freshReset && !retryQueue && mode === 'latihan') {
        activeIndices.forEach((idx) => {
          const att = subAttMap[String(idx)];
          if (att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) {
            restoredChecked[idx] = true;
            const payload = att.answerPayload !== undefined && att.answerPayload !== null ? att.answerPayload : Number(att.selected);
            const rawQObj = getMergedInstantQuestion(sc.code, idx);
            const qObj = prepareSessionItem(rawQObj, `${sc.code}#${idx}`, sessionSeed);
            if (qObj) {
              const ev = evaluateQuestionAnswer(qObj, payload);
              if (ev?.isValid) restoredEvals[idx] = ev;
            }
          }
        });
      }

      let clampedIdx = activeIndices[0];
      if (retryQueue) {
        clampedIdx = retryQueue[0];
      } else if (startIdx !== null && startIdx !== undefined && activeIndices.includes(Number(startIdx))) {
        clampedIdx = Number(startIdx);
      } else if (!opts.openResult && !freshReset) {
        const firstUnanswered = activeIndices.find((idx) => {
          const att = subAttMap[String(idx)];
          return !(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0);
        });
        clampedIdx = firstUnanswered !== undefined ? firstUnanswered : activeIndices[0];
      }

      const totalSec = activeIndices.length * 90;

      const firstRawItem = getMergedInstantQuestion(sc.code, clampedIdx);
      const firstItem = prepareSessionItem(firstRawItem, `${sc.code}#${clampedIdx}`, sessionSeed);
      const restoredPendingMap =
        !freshReset && !retryQueue && cachedDraft?.pendingOptions && typeof cachedDraft.pendingOptions === 'object'
          ? { ...cachedDraft.pendingOptions }
          : {};
      const restoredExamMap =
        !freshReset && mode === 'tryout' && cachedDraft?.examAnswers && typeof cachedDraft.examAnswers === 'object'
          ? { ...cachedDraft.examAnswers }
          : {};
      startedAtRef.current = Date.now();
      sessionXpRef.current = 0;
      finalizingRef.current = false;
      secondsLeftRef.current = totalSec;

      let savedResult = opts.savedResult || null;
      if (opts.openResult && !savedResult) {
        const stored = subchapterResultsBag[sc.code] || null;
        const st = subStats(sc.code, 'all');
        const scorePct = Math.round((st.correct / Math.max(1, total)) * 100);
        savedResult = stored
          ? { ...stored, totalQuestions: total }
          : {
              subchapterCode: sc.code,
              packageCode: sc.packageCode,
              grade: sc.grade,
              mode,
              totalQuestions: total,
              answeredCount: st.attempted,
              correctCount: st.correct,
              wrongCount: st.wrong,
              unansweredCount: Math.max(0, total - st.attempted),
              flaggedCount: st.flagged,
              scorePercent: scorePct,
              bestScorePercent: scorePct,
              xpEarned: st.correct * 15,
              newXpAwardedNow: 0,
              totalUniqueXpFromSub: st.correct * 15,
              durationSec: 0,
              completedAt: new Date().toISOString(),
            };
      }

      setIsMixedTryout(false);
      setWsSub(sc);
      setWsMode(opts.openResult && savedResult?.mode ? savedResult.mode : mode);
      setWsIndices(activeIndices);
      setQIndex(clampedIdx);
      setLoadedItems({ [clampedIdx]: firstItem });
      setCheckedMap(restoredChecked);
      setEvalMap(restoredEvals);
      setExamAnswers(restoredExamMap);
      setPendingOptionsMap(restoredPendingMap);
      setSessionFinished(Boolean(opts.openResult));
      setResultSummary(savedResult);
      setIrtScore(savedResult?.irtScore ?? null);
      setTimedOut(false);
      setReviewFilter('all');
      setExpandedExps({});
      setRetryWrongQueue(retryQueue);
      setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null });
      setSecondsLeft(totalSec);
      setSecondsTotal(totalSec);

      const att = subAttMap[String(clampedIdx)];
      if (
        !opts.openResult &&
        !retryQueue &&
        mode === 'latihan' &&
        att &&
        att.selected !== null &&
        att.selected !== undefined &&
        Number(att.selected) >= 0
      ) {
        const restored = att.answerPayload !== undefined && att.answerPayload !== null ? att.answerPayload : Number(att.selected);
        setPendingOption(restored);
      } else if (!opts.openResult && mode === 'tryout' && restoredExamMap[clampedIdx] !== undefined) {
        setPendingOption(restoredExamMap[clampedIdx]);
      } else if (!opts.openResult && mode === 'latihan' && restoredPendingMap[clampedIdx] !== undefined) {
        setPendingOption(restoredPendingMap[clampedIdx]);
      } else {
        setPendingOption(null);
      }

      setScreenMode('workspace');
      triggerHaptic('selection');
      if (!opts.openResult) {
        loadQuestionAt(sc.code, clampedIdx, firstItem, sessionSeed);
        ensureMergedBatch(sc.code, 1, 10).catch(() => {});
      }
    },
    [attemptsBag, difficultyFilter, formatFilter, loadQuestionAt, persistSubDraft, prepareSessionItem, sourceFilter, subStats, subchapterResultsBag]
  );

  const handleResetPackageProgress = useCallback(() => {
    if (!wsSub || isMixedTryout) return;
    const subCode = wsSub.code;
    Alert.alert(
      'Ulangi Paket dari Awal?',
      `Semua jawaban pada paket (${formatDisplayCode(subCode)}) akan dihapus agar kamu dapat mengerjakan ulang dari Soal No. 1. XP yang sudah diperoleh tidak akan berkurang.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, Ulangi dari Awal',
          style: 'destructive',
          onPress: async () => {
            setGridModalOpen(false);
            const uid = state?.user?.id || 'anon';
            try {
              if (subDraftsRef.current && subDraftsRef.current[subCode]) {
                const nextAll = { ...subDraftsRef.current };
                delete nextAll[subCode];
                subDraftsRef.current = nextAll;
              }
              const raw = await AsyncStorage.getItem(`@ekopuncak_hots_progress_v1_${uid}`);
              if (raw) {
                const all = JSON.parse(raw);
                if (all && all[subCode]) {
                  delete all[subCode];
                  await AsyncStorage.setItem(`@ekopuncak_hots_progress_v1_${uid}`, JSON.stringify(all));
                }
              }
            } catch (e) {}
            if (typeof resetSubchapterProgress === 'function') {
              await resetSubchapterProgress(subCode);
            }
            openWorkspace(subCode, 'latihan', 1, { freshReset: true });
          },
        },
      ]
    );
  }, [isMixedTryout, openWorkspace, resetSubchapterProgress, state?.user?.id, wsSub]);

  const autoGradePendingLatihan = useCallback(
    (includeAllPending = false) => {
      if (!wsSub || wsMode !== 'latihan') return includeAllPending ? [] : null;

      const candidateIndices = [];
      if (includeAllPending && pendingOptionsMap && typeof pendingOptionsMap === 'object') {
        Object.keys(pendingOptionsMap).forEach((k) => {
          const num = Number(k);
          if (Number.isInteger(num) && num > 0 && !candidateIndices.includes(num)) {
            candidateIndices.push(num);
          }
        });
      }
      if (!candidateIndices.includes(qIndex)) candidateIndices.push(qIndex);

      const gradedBatch = [];
      const nextCheckedPatch = {};
      const nextEvalPatch = {};
      const nextExamPatch = {};
      const clearedIndices = [];

      candidateIndices.forEach((idxNum) => {
        if (checkedMap[idxNum]) return;
        const ansVal = idxNum === qIndex ? pendingOption : pendingOptionsMap[idxNum];
        const rawQ =
          (idxNum === qIndex ? rawActiveQ : null) ||
          loadedItems[idxNum] ||
          (!isMixedTryout ? prepareSessionItem(getMergedInstantQuestion(wsSub.code, idxNum), `${wsSub.code}#${idxNum}`) : null);
        if (!rawQ || !isAnswerReady(rawQ, ansVal)) return;
        const ev = evaluateQuestionAnswer(rawQ, ansVal);
        if (!ev.isValid) return;

        nextCheckedPatch[idxNum] = true;
        nextEvalPatch[idxNum] = ev;
        clearedIndices.push(idxNum);

        if (isMixedTryout) {
          nextExamPatch[idxNum] = ev.answerPayload;
          const origSub = rawQ._origSubCode || rawQ.subchapterCode || rawQ.subchapter_code;
          const origIdx = Number(rawQ._origQIdx || rawQ.questionIndex);
          if (origSub && origIdx > 0) {
            const prevEntry = attemptsBag[origSub]?.[String(origIdx)];
            if (ev.isCorrect && !prevEntry?.xpAwarded) {
              sessionXpRef.current += 15;
            }
            recordQuestionAttempt({
              subchapterCode: origSub,
              questionIndex: origIdx,
              selectedOption: ev.selectedOption,
              answerPayload: ev.answerPayload,
              isCorrect: ev.isCorrect,
              mode: 'latihan',
            });
          }
          gradedBatch.push({
            questionIndex: idxNum,
            selectedOption: ev.selectedOption,
            answerPayload: ev.answerPayload,
            isCorrect: ev.isCorrect,
            flagged: false,
          });
          return;
        }

        const prevEntry = attemptsBag[wsSub.code]?.[String(idxNum)];
        const firstCorrect = ev.isCorrect && !prevEntry?.xpAwarded;
        recordQuestionAttempt({
          subchapterCode: wsSub.code,
          questionIndex: idxNum,
          selectedOption: ev.selectedOption,
          answerPayload: ev.answerPayload,
          isCorrect: ev.isCorrect,
          mode: 'latihan',
        });
        if (firstCorrect) {
          sessionXpRef.current += 15;
        }
        gradedBatch.push({
          questionIndex: idxNum,
          selectedOption: ev.selectedOption,
          answerPayload: ev.answerPayload,
          isCorrect: ev.isCorrect,
          flagged: Boolean(prevEntry?.flagged),
        });
      });

      if (gradedBatch.length > 0) {
        setCheckedMap((prev) => ({ ...prev, ...nextCheckedPatch }));
        setEvalMap((prev) => ({ ...prev, ...nextEvalPatch }));
        if (isMixedTryout && Object.keys(nextExamPatch).length > 0) {
          setExamAnswers((prev) => ({ ...prev, ...nextExamPatch }));
        }
        setPendingOptionsMap((prev) => {
          const next = { ...prev };
          clearedIndices.forEach((n) => { delete next[n]; });
          if (!isMixedTryout && wsSub?.code) {
            persistSubDraft(wsSub.code, { pendingOptions: next, tfShuffleSeed: tfShuffleSeedRef.current });
          }
          return next;
        });
      }

      if (includeAllPending) return gradedBatch;
      return gradedBatch.find((g) => g.questionIndex === qIndex) || gradedBatch[0] || null;
    },
    [
      attemptsBag,
      checkedMap,
      isMixedTryout,
      loadedItems,
      pendingOption,
      pendingOptionsMap,
      persistSubDraft,
      prepareSessionItem,
      qIndex,
      rawActiveQ,
      recordQuestionAttempt,
      wsMode,
      wsSub,
    ]
  );

  const finalizeSubchapterSession = useCallback(
    async (isTimedOut = false, extraItems = null) => {
      if (!wsSub || sessionFinished || finalizingRef.current) return;
      finalizingRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null });
      setGridModalOpen(false);

      try {
        const extraList = Array.isArray(extraItems)
          ? extraItems
          : extraItems
            ? [extraItems]
            : autoGradePendingLatihan(true);
        const extraByIdx = {};
        (extraList || []).forEach((item) => {
          if (item && item.questionIndex !== undefined) extraByIdx[item.questionIndex] = item;
        });

        const activeList = wsIndices.length ? wsIndices : Array.from({ length: wsSub.questionCount }, (_, i) => i + 1);
        const total = isMixedTryout ? activeList.length : wsSub.questionCount;
        const itemsMap = { ...loadedItems };
        const commitList = [];
        const mixedBatch = [];
        let mixedCorrect = 0;
        let mixedAnswered = 0;

        if (wsMode === 'tryout' || isMixedTryout) {
          activeList.forEach((i) => {
            const extraEntry = extraByIdx[i];
            const chosen =
              extraEntry && extraEntry.answerPayload !== undefined && extraEntry.answerPayload !== null
                ? extraEntry.answerPayload
                : examAnswers[i] !== undefined
                  ? examAnswers[i]
                  : pendingOptionsMap[i];
            let qItem = itemsMap[i];
            if (!qItem && !isMixedTryout) {
              qItem = prepareSessionItem(getMergedInstantQuestion(wsSub.code, i), `${wsSub.code}#${i}`);
              if (qItem) itemsMap[i] = qItem;
            }
            if (!qItem || !isAnswerReady(qItem, chosen)) return;
            const ev = evaluateQuestionAnswer(qItem, chosen);
            if (!ev.isValid) return;
            mixedAnswered += 1;
            if (ev.isCorrect) mixedCorrect += 1;
            if (isMixedTryout) {
              if (qItem._origSubCode && qItem._origQIdx) {
                mixedBatch.push({
                  subchapterCode: qItem._origSubCode,
                  questionIndex: qItem._origQIdx,
                  selectedOption: ev.selectedOption,
                  answerPayload: ev.answerPayload,
                  isCorrect: ev.isCorrect,
                  flagged: false,
                });
              }
            } else {
              commitList.push({
                questionIndex: i,
                selectedOption: ev.selectedOption,
                answerPayload: ev.answerPayload,
                isCorrect: ev.isCorrect,
                flagged: Boolean(attemptsBag[wsSub.code]?.[String(i)]?.flagged),
              });
            }
          });
        } else if (extraList && extraList.length > 0) {
          extraList.forEach((item) => commitList.push(item));
        }

        setLoadedItems(itemsMap);

        const curSecLeft = secondsLeftRef.current;
        const elapsedSec =
          wsMode === 'tryout'
            ? Math.max(1, secondsTotal - curSecLeft)
            : Math.max(1, Math.round((Date.now() - (startedAtRef.current || Date.now())) / 1000));

        let finalSummary = null;
        if (isMixedTryout) {
          const batchRes = mixedBatch.length && typeof commitExamBatch === 'function'
            ? await commitExamBatch(mixedBatch)
            : { xpGain: 0 };
          const scorePct = Math.round((mixedCorrect / Math.max(1, activeList.length)) * 100);
          finalSummary = {
            subchapterCode: wsSub.code,
            packageCode: wsSub.packageCode,
            mode: 'tryout',
            totalQuestions: activeList.length,
            answeredCount: mixedAnswered,
            correctCount: mixedCorrect,
            wrongCount: Math.max(0, mixedAnswered - mixedCorrect),
            unansweredCount: Math.max(0, activeList.length - mixedAnswered),
            scorePercent: scorePct,
            bestScorePercent: scorePct,
            xpEarned: batchRes?.xpGain || 0,
            newXpAwardedNow: batchRes?.xpGain || 0,
            totalUniqueXpFromSub: mixedCorrect * 15,
            durationSec: elapsedSec,
            completedAt: new Date().toISOString(),
          };
        } else {
          const summary = await completeSubchapterSession({
            subchapterCode: wsSub.code,
            packageCode: wsSub.packageCode,
            grade: wsSub.grade || userGrade,
            mode: wsMode,
            totalQuestions: total,
            items: commitList,
            durationSec: elapsedSec,
            sessionXpAlreadyAwarded: sessionXpRef.current || 0,
          });
          finalSummary = summary || {
            subchapterCode: wsSub.code,
            packageCode: wsSub.packageCode,
            mode: wsMode,
            totalQuestions: total,
            answeredCount: 0,
            correctCount: 0,
            wrongCount: 0,
            unansweredCount: total,
            scorePercent: 0,
            bestScorePercent: 0,
            xpEarned: sessionXpRef.current || 0,
            newXpAwardedNow: 0,
            totalUniqueXpFromSub: 0,
            durationSec: elapsedSec,
            completedAt: new Date().toISOString(),
          };
        }

        let computedIrt = null;
        if (wsMode === 'tryout') {
          const denom = Math.max(1, finalSummary.totalQuestions || total);
          const speedBonus =
            finalSummary.answeredCount > 0
              ? Math.round((curSecLeft / Math.max(1, secondsTotal)) * 120)
              : 0;
          computedIrt =
            finalSummary.answeredCount === 0
              ? 0
              : Math.min(
                  1000,
                  Math.round(
                    250 + (finalSummary.correctCount / denom) * 630 + (finalSummary.correctCount > 0 ? speedBonus : 0)
                  )
                );
        }

        setTimedOut(Boolean(isTimedOut));
        setResultSummary(finalSummary);
        setIrtScore(computedIrt);
        setReviewFilter('all');
        setExpandedExps({});
        setSessionFinished(true);

        // Show Peak-End CelebrationModal (owns the SINGLE success haptic — zero double-haptic)
        if ((finalSummary.answeredCount || 0) > 0) {
          setHotsCelebration({
            title:
              finalSummary.scorePercent >= 80
                ? 'Hasil Luar Biasa!'
                : finalSummary.answeredCount >= 3
                  ? 'Sesi HOTS Tuntas!'
                  : 'Latihan Tersimpan!',
            subtitle: wsSub?.title || `Paket ${wsSub?.code || 'HOTS'}`,
            xpEarned: Math.max(0, Number(finalSummary.xpEarned) || 0),
            correctCount: Number(finalSummary.correctCount) || 0,
            totalCount: Number(finalSummary.totalQuestions) || total,
            accuracyPct: Number(finalSummary.scorePercent) || 0,
            durationSec: Number(finalSummary.durationSec) || elapsedSec,
            wrongCount: Number(finalSummary.wrongCount) || 0,
            streakProtectedNow: Number(finalSummary.answeredCount) >= 3,
          });
        } else {
          triggerHaptic('selection');
        }
      } finally {
        finalizingRef.current = false;
      }
    },
    [
      attemptsBag,
      autoGradePendingLatihan,
      commitExamBatch,
      completeSubchapterSession,
      examAnswers,
      isMixedTryout,
      loadedItems,
      pendingOptionsMap,
      prepareSessionItem,
      secondsTotal,
      sessionFinished,
      userGrade,
      wsIndices,
      wsMode,
      wsSub,
    ]
  );

  finalizeSessionRef.current = finalizeSubchapterSession;

  const requestFinishSession = useCallback(() => {
    if (!wsSub || sessionFinished || finalizingRef.current) return;
    setGridModalOpen(false);
    const autoGradedList = autoGradePendingLatihan(true);
    const autoGradedByIdx = {};
    (autoGradedList || []).forEach((g) => {
      if (g && g.questionIndex !== undefined) autoGradedByIdx[g.questionIndex] = g;
    });
    const activeList = wsIndices.length ? wsIndices : Array.from({ length: wsSub.questionCount }, (_, i) => i + 1);
    const subMap = isMixedTryout ? {} : (attemptsBag[wsSub.code] || {});
    let unanswered = 0;
    let flagged = 0;

    activeList.forEach((i) => {
      const att = subMap[String(i)];
      if (att?.flagged) flagged += 1;
      const qIt =
        loadedItems[i] ||
        (!isMixedTryout ? prepareSessionItem(getMergedInstantQuestion(wsSub.code, i), `${wsSub.code}#${i}`) : null);
      if (wsMode === 'tryout' || isMixedTryout) {
        const justAns =
          autoGradedByIdx[i]?.answerPayload !== undefined
            ? autoGradedByIdx[i].answerPayload
            : examAnswers[i] !== undefined
              ? examAnswers[i]
              : pendingOptionsMap[i];
        if (!isAnswerReady(qIt, justAns)) unanswered += 1;
      } else {
        const justAnswered = Boolean(autoGradedByIdx[i]);
        const hasAns =
          justAnswered ||
          (att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) ||
          isAnswerReady(qIt, pendingOptionsMap[i]);
        if (!hasAns) unanswered += 1;
      }
    });

    if (unanswered > 0 || flagged > 0) {
      setConfirmFinishModal({ open: true, unanswered, flagged, extraItem: autoGradedList });
      return;
    }
    finalizeSubchapterSession(false, autoGradedList);
  }, [
    attemptsBag,
    autoGradePendingLatihan,
    examAnswers,
    finalizeSubchapterSession,
    isMixedTryout,
    loadedItems,
    pendingOptionsMap,
    prepareSessionItem,
    sessionFinished,
    wsIndices,
    wsMode,
    wsSub,
  ]);

  /* Countdown effect in Tryout mode (stable interval — does NOT tear down every second) */
  useEffect(() => {
    if (screenMode !== 'workspace' || wsMode !== 'tryout' || sessionFinished) {
      if (timerRef.current) clearInterval(timerRef.current);
      return undefined;
    }
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          secondsLeftRef.current = 0;
          finalizeSessionRef.current?.(true);
          return 0;
        }
        const next = prev - 1;
        secondsLeftRef.current = next;
        return next;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screenMode, sessionFinished, wsMode]);

  const jumpToQuestion = (nextIdx) => {
    if (!wsSub) return;
    const clamped = Math.max(1, Math.min(wsSub.questionCount, nextIdx));
    setQIndex(clamped);
    setGridModalOpen(false);
    if (wsMode === 'latihan' && !isMixedTryout) {
      if (retryWrongQueue && !checkedMap[clamped]) {
        setPendingOption(pendingOptionsMap[clamped] !== undefined ? pendingOptionsMap[clamped] : null);
      } else {
        const att = attemptsBag[wsSub.code]?.[String(clamped)];
        if (att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) {
          const restored = att.answerPayload !== undefined && att.answerPayload !== null ? att.answerPayload : Number(att.selected);
          setPendingOption(restored);
          setCheckedMap((prev) => ({ ...prev, [clamped]: true }));
          const qIt =
            loadedItems[clamped] ||
            prepareSessionItem(getMergedInstantQuestion(wsSub.code, clamped), `${wsSub.code}#${clamped}`);
          if (qIt) {
            const ev = evaluateQuestionAnswer(qIt, restored);
            if (ev?.isValid) setEvalMap((prev) => ({ ...prev, [clamped]: ev }));
          }
        } else if (pendingOptionsMap[clamped] !== undefined) {
          setPendingOption(pendingOptionsMap[clamped]);
        } else {
          setPendingOption(null);
        }
      }
    } else {
      const restored =
        examAnswers[clamped] !== undefined
          ? examAnswers[clamped]
          : pendingOptionsMap[clamped] !== undefined
            ? pendingOptionsMap[clamped]
            : null;
      setPendingOption(restored);
    }
    if (!isMixedTryout) loadQuestionAt(wsSub.code, clamped);
  };

  const askTutorAboutQuestion = (item, chosenOpt) => {
    if (!item) return;
    const sc = SUBCHAPTER_MAP.get(item.subchapterCode) || wsSub;
    const qType = resolveBankQType(item);
    let detailLines = '';
    if (qType === 'true_false_table') {
      detailLines = (item.statements || []).map((st, i) => `${i + 1}. ${st.text} (Kunci: ${st.isTrue ? 'Benar' : 'Salah'})`).join('\n');
    } else if (qType === 'multi_select') {
      const rawKeys = Array.isArray(item.correctIndices) ? item.correctIndices : (Array.isArray(item.correctAnswers) ? item.correctAnswers : []);
      const keys = rawKeys.map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ');
      detailLines = (item.opts || []).map((o, i) => `${LETTERS[i] || i + 1}. ${o}`).join('\n') + `\nKunci Jawaban: ${keys}.`;
    } else {
      const optsLines = (item.opts || []).map((o, i) => `${LETTERS[i]}. ${o}`).join('\n');
      const chosenNote =
        chosenOpt !== null && chosenOpt !== undefined && !Array.isArray(chosenOpt)
          ? `\nJawaban yang kupilih: ${LETTERS[chosenOpt]}. Kunci jawaban: ${LETTERS[item.correctIndex]}.`
          : '';
      detailLines = `${optsLines}${chosenNote}`;
    }
    const prompt = `Tolong bantu bedah soal HOTS Ekonomi (${sc ? `${formatDisplayCode(sc.code)} - ${sc.title}` : formatDisplayCode(item.subchapterCode)}) nomor #${item.questionIndex} langkah demi langkah:\n\n${item.stem}\n\n${detailLines}\n\nJelaskan cara berpikir/hitungannya dan kenapa opsi/pernyataan lain keliru.`;
    navigation.navigate('EkoTutor', { prefillPrompt: prompt, nonce: Date.now() });
  };

  const lastResumeNonceRef = useRef(null);
  useEffect(() => {
    const code = route?.params?.resumeSubchapterCode;
    const presetCount = Number(route?.params?.quickPresetCount) || 0;
    const nonce = route?.params?.nonce ?? code ?? presetCount;
    if ((!code && !presetCount) || lastResumeNonceRef.current === nonce) return;
    lastResumeNonceRef.current = nonce;
    if (presetCount > 0) {
      openMixedTryout(presetCount, `Latihan Kilat ${presetCount} Soal HOTS`);
      return;
    }
    if (code && SUBCHAPTER_MAP.get(code)) {
      openWorkspace(code, 'latihan');
    }
  }, [route?.params?.resumeSubchapterCode, route?.params?.quickPresetCount, route?.params?.nonce, openWorkspace, openMixedTryout]);

  const askTutorAboutWrongBatch = (wrongRows = []) => {
    if (!wrongRows.length) return;
    const subset = wrongRows.slice(0, 4);
    const lines = subset
      .map((row, idx) => {
        const stem = stripRawLatex(row?.it?.stem || '').slice(0, 180);
        const rawMulti = Array.isArray(row?.it?.correctIndices) ? row.it.correctIndices : (Array.isArray(row?.it?.correctAnswers) ? row.it.correctAnswers : null);
        const keyIdx = Number(row?.it?.correctIndex);
        const keyLetter = rawMulti && rawMulti.length
          ? ` (Kunci: ${rawMulti.map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ')})`
          : Number.isInteger(keyIdx) && LETTERS[keyIdx]
            ? ` (Kunci: ${LETTERS[keyIdx]})`
            : '';
        return `${idx + 1}. [Soal #${row.num}] ${stem}${keyLetter}`;
      })
      .join('\n');
    const prompt = `Tolong bantu bedah ${wrongRows.length} soal HOTS yang masih keliru di ${wsSub?.title || 'Bank Soal HOTS'} (Ekonomi Kelas ${activeGrade}) langkah demi langkah agar aku paham jebakannya:\n\n${lines}`;
    navigation.navigate('EkoTutor', { prefillPrompt: prompt, nonce: Date.now() });
  };

  // WORKSPACE VIEW (Latihan / Tryout / Halaman Hasil & Review Lengkap)
  if (screenMode === 'workspace' && wsSub) {
    const rawQItem = liveActiveQ || loadedItems[qIndex] || getMergedInstantQuestion(wsSub.code, qIndex);
    const qItem = rawQItem
      ? translateQuestionObject(rawQItem, { lang: languageCode, showOriginal: showOriginalId, autoQueue: true })
      : null;
    const subAttempts = isMixedTryout ? {} : (attemptsBag[wsSub.code] || {});
    const curAtt = subAttempts[String(qIndex)];
    const isFlagged = Boolean(curAtt?.flagged);
    const revealed = wsMode === 'latihan' && Boolean(checkedMap[qIndex]) && Boolean(qItem);
    const typeMeta = QUESTION_TYPES[qItem?.type || 'kasus'] || QUESTION_TYPES.kasus;

    const activeIndices = wsIndices.length ? wsIndices : Array.from({ length: wsSub.questionCount }, (_, i) => i + 1);
    const activePos = Math.max(0, activeIndices.indexOf(qIndex));
    const displayPos = activePos + 1;
    const totalVisible = activeIndices.length;

    const retryPos = Array.isArray(retryWrongQueue) ? retryWrongQueue.indexOf(qIndex) : -1;
    const isLastInRetry = Boolean(retryWrongQueue && retryPos >= 0 && retryPos >= retryWrongQueue.length - 1);
    const isLastQuestion = activePos >= totalVisible - 1 || isLastInRetry;
    const nextSub = isMixedTryout ? null : getNextSubchapter(wsSub.code);
    const canSubmitNow = isAnswerReady(qItem, pendingOption);
    const curEval = evalMap[qIndex] || (revealed && qItem ? evaluateQuestionAnswer(qItem, pendingOption) : null);
    const isCorrectNow = Boolean(curEval ? curEval.isCorrect : Number(pendingOption) === Number(qItem?.correctIndex));

    const handleNextStep = () => {
      if (retryWrongQueue && retryPos >= 0 && retryPos < retryWrongQueue.length - 1) {
        jumpToQuestion(retryWrongQueue[retryPos + 1]);
        return;
      }
      if (activePos < totalVisible - 1) jumpToQuestion(activeIndices[activePos + 1]);
    };

    const handlePrevStep = () => {
      if (retryWrongQueue && retryPos > 0) {
        jumpToQuestion(retryWrongQueue[retryPos - 1]);
        return;
      }
      if (activePos > 0) jumpToQuestion(activeIndices[activePos - 1]);
    };

    /* Siapkan data untuk Result & Review Screen ketika sesi selesai */
    let resultView = null;
    if (sessionFinished && resultSummary) {
      const total = Number(resultSummary.totalQuestions) || totalVisible;
      const scorePct = Math.max(0, Math.min(100, Number(resultSummary.scorePercent) || 0));
      const bestPct = Math.max(scorePct, Number(resultSummary.bestScorePercent) || 0);
      const pred = getScorePredicate(scorePct, t);
      const radius = 48;
      const circumference = 2 * Math.PI * radius;
      const strokeDashoffset = circumference * (1 - scorePct / 100);

      const allItems = [];
      const wrongNums = [];
      const reviewList = isMixedTryout ? activeIndices : Array.from({ length: total }, (_, i) => i + 1);
      for (const num of reviewList) {
        const it =
          loadedItems[num] ||
          (!isMixedTryout ? prepareSessionItem(getMergedInstantQuestion(wsSub.code, num), `${wsSub.code}#${num}`) : null);
        const att = isMixedTryout ? null : subAttempts[String(num)];
        const mixedAns = isMixedTryout
          ? (examAnswers[num] !== undefined ? examAnswers[num] : pendingOptionsMap[num])
          : null;
        const hasChosen = isMixedTryout
          ? isAnswerReady(it, mixedAns)
          : Boolean(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0);
        const payload = isMixedTryout
          ? mixedAns
          : (att?.answerPayload !== undefined && att?.answerPayload !== null ? att.answerPayload : (hasChosen ? Number(att.selected) : null));
        const isBlank = !hasChosen;
        const ev = !isBlank && it ? evaluateQuestionAnswer(it, payload) : null;
        const isOk = !isBlank && Boolean(ev?.isValid ? ev.isCorrect : att?.isCorrect);
        if (!isBlank && !isOk) wrongNums.push(num);
        allItems.push({ num, it, chosen: payload, ev, isBlank, isOk, flagged: Boolean(att?.flagged) });
      }

      const correctCount = Number(resultSummary.correctCount ?? 0);
      const wrongCount = Number(resultSummary.wrongCount ?? 0);
      const blankCount = Number(resultSummary.unansweredCount ?? 0);
      const xpShown = Number(resultSummary.xpEarned ?? 0);
      const totalSubXp = Number(resultSummary.totalUniqueXpFromSub ?? correctCount * 15);

      const visibleRows = allItems.filter((row) => {
        if (reviewFilter === 'wrong') return !row.isBlank && !row.isOk;
        if (reviewFilter === 'correct') return !row.isBlank && row.isOk;
        return true;
      });

      resultView = (
        <View style={{ gap: 12 }}>
          {/* Header Skor & Predikat dengan Spring Ring */}
          <View style={[styles.resultHeroCard, { backgroundColor: pred.bg, borderColor: pred.border }]}>
            <Animated.View style={[styles.scoreRingWrap, { transform: [{ scale: ringScale }] }]}>
              <Svg width={118} height={118} viewBox="0 0 118 118" style={{ transform: [{ rotate: '-90deg' }] }}>
                <Circle cx="59" cy="59" r={radius} stroke="#E2E8F0" strokeWidth={10} fill="none" />
                <Circle
                  cx="59"
                  cy="59"
                  r={radius}
                  stroke={pred.ringColor}
                  strokeWidth={10}
                  strokeLinecap="round"
                  strokeDasharray={`${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  fill="none"
                />
              </Svg>
              <View style={styles.ringCenterOverlay}>
                <Text style={styles.ringPctTxt}>{scorePct}%</Text>
                <T style={styles.ringLblTxt}>SKOR AKHIR</T>
              </View>
            </Animated.View>

            {scorePct >= 80 && (
              <View style={{ marginBottom: 10 }}>
                <AvatarRenderer user={state?.user} size={68} animated celebrate />
              </View>
            )}

            <View style={[styles.predPill, { backgroundColor: pred.badgeBg }]}>
              <Text style={[styles.predPillTxt, { color: pred.badgeTxt }]}>{pred.label}</Text>
            </View>

            <Text style={styles.resultTitleTxt}>
              {timedOut ? tr('Waktu Ujian Habis, Hasil Tersimpan!') : `${tr('Hasil Pengerjaan')} (${formatDisplayCode(wsSub.code)})`}
            </Text>
            <Text style={styles.resultSubTitleTxt}>{translatedSubTitle || wsSub.title}</Text>
            <T style={styles.resultPredSub}>{pred.sub}</T>

            <View style={styles.resultMetaRow}>
              <View style={styles.metaChip}>
                <T style={styles.metaChipTxt}>{wsMode === 'tryout' ? 'Mode Tryout' : 'Mode Latihan'}</T>
              </View>
              {Boolean(resultSummary.durationSec) && (
                <View style={styles.metaChip}>
                  <Text style={styles.metaChipTxt}>{formatTimer(resultSummary.durationSec)}</Text>
                </View>
              )}
              {bestPct > scorePct && (
                <View style={styles.metaChip}>
                  <Text style={styles.metaChipTxt}>{tr('Rekor')}: {bestPct}%</Text>
                </View>
              )}
            </View>

            {irtScore !== null && irtScore !== undefined && (
              <View style={[styles.irtCard, { marginTop: 10, width: '100%' }]}>
                <T style={{ color: '#E0E7FF', fontWeight: '800', fontSize: 10.5 }}>SKOR IRT ESTIMASI</T>
                <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 28 }}>{irtScore}</Text>
              </View>
            )}
          </View>

          {/* 4 Kartu Statistik Hasil (2x2) */}
          <View style={styles.statGrid4}>
            <View style={[styles.statBox, styles.statBoxGreen]}>
              <T style={styles.statBoxK}>Jawaban Benar</T>
              <Text style={[styles.statBoxV, { color: '#047857' }]}>{correctCount} {tr('Soal')}</Text>
              <Text style={styles.statBoxSub}>{tr('dari')} {total} {tr('soal HOTS')}</Text>
            </View>
            <View style={[styles.statBox, styles.statBoxRed]}>
              <T style={styles.statBoxK}>Jawaban Salah</T>
              <Text style={[styles.statBoxV, { color: '#BE123C' }]}>{wrongCount} {tr('Soal')}</Text>
              <T style={styles.statBoxSub}>{wrongCount > 0 ? 'Siap dilatih ulang' : 'Nihil kesalahan'}</T>
            </View>
            <View style={[styles.statBox, styles.statBoxGray]}>
              <T style={styles.statBoxK}>Belum Dijawab</T>
              <Text style={styles.statBoxV}>{blankCount} {tr('Soal')}</Text>
              <T style={styles.statBoxSub}>{blankCount > 0 ? 'Bisa dilanjutkan lagi' : 'Semua terjawab'}</T>
            </View>
            <View style={[styles.statBox, styles.statBoxAmber]}>
              <T style={styles.statBoxK}>XP Diperoleh</T>
              <Text style={[styles.statBoxV, { color: '#B45309' }]}>+{xpShown} XP</Text>
              <Text style={styles.statBoxSub}>{tr('Total unik')}: +{totalSubXp} XP</Text>
            </View>
          </View>

          {/* Tinjauan Soal Lengkap ala GO Expert (1-N) + Filter Tabs + Buka/Tutup Semua Solusi */}
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionH, { color: theme.text }]}>{tr('Tinjauan Soal & Pembahasan')} (1–{total})</Text>
                <T style={{ fontSize: 11.5, color: theme.muted, fontWeight: '600', marginTop: 2 }}>
                  Cek koreksi ✓ / × di tiap opsi & matriks Benar/Salah, lalu buka Solusi langkah demi langkah.
                </T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {languageCode !== 'id' && (
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic('selection');
                      setShowOriginalId((prev) => !prev);
                    }}
                    style={[
                      styles.solAllBtn,
                      {
                        backgroundColor: showOriginalId ? theme.indigoSoft : theme.elevated,
                        borderColor: showOriginalId ? theme.indigo : theme.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={showOriginalId ? 'language' : 'globe-outline'}
                      size={13}
                      color={showOriginalId ? theme.indigo : theme.text}
                    />
                    <Text style={{ fontSize: 11, fontWeight: '800', color: showOriginalId ? theme.indigo : theme.text }}>
                      {showOriginalId ? t('common.translatedView') : t('common.originalId')}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('selection');
                    setAllSolutionsOpen((prev) => !(prev === true));
                  }}
                  style={[
                    styles.solAllBtn,
                    {
                      backgroundColor: allSolutionsOpen ? theme.accentSoft : theme.elevated,
                      borderColor: allSolutionsOpen ? '#10B981' : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={allSolutionsOpen ? 'eye-off-outline' : 'bulb-outline'}
                    size={13}
                    color={allSolutionsOpen ? '#047857' : theme.text}
                  />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: allSolutionsOpen ? '#047857' : theme.text }}>
                    {allSolutionsOpen ? tr('Tutup Semua') : tr('Buka Semua')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.revTabBar, { backgroundColor: theme.elevated }]}>
              {[
                { id: 'all', label: `${tr('Semua')} (${total})` },
                { id: 'wrong', label: `${tr('Salah Saja')} (${wrongCount})` },
                { id: 'correct', label: `${tr('Benar Saja')} (${correctCount})` },
              ].map((tabItem) => {
                const active = reviewFilter === tabItem.id;
                return (
                  <TouchableOpacity
                    key={tabItem.id}
                    onPress={() => {
                      triggerHaptic('selection');
                      setReviewFilter(tabItem.id);
                    }}
                    style={[styles.revTabBtn, active && [styles.revTabBtnActive, { backgroundColor: theme.card }]]}
                  >
                    <Text style={[styles.revTabTxt, { color: theme.muted }, active && { color: theme.indigo }]}>
                      {tabItem.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {visibleRows.length === 0 ? (
              <EmptyState
                compact
                icon={reviewFilter === 'wrong' ? 'checkmark-circle-outline' : 'filter-outline'}
                title={
                  reviewFilter === 'wrong'
                    ? 'Tidak ada jawaban salah!'
                    : 'Belum ada soal di filter ini'
                }
                description={
                  reviewFilter === 'wrong'
                    ? 'Semua jawabanmu pada sesi ini tepat sasaran.'
                    : 'Pilih tab Semua untuk melihat seluruh soal dan pembahasan sesi ini.'
                }
                actionLabel="Tampilkan Semua Soal"
                onAction={() => setReviewFilter('all')}
              />
            ) : (
              visibleRows.map((row) => {
                const { num, it, chosen, ev, isBlank, isOk } = row;
                const dispIt = it
                  ? translateQuestionObject(it, { lang: languageCode, showOriginal: showOriginalId, autoQueue: true })
                  : null;
                const qMedia = getMediaArray(dispIt);
                return (
                  <View
                    key={num}
                    style={[
                      styles.reportRow,
                      { backgroundColor: theme.elevated, borderColor: theme.border },
                      isOk && { backgroundColor: isDark ? theme.accentSoft : '#F0FDF4', borderColor: '#A7F3D0' },
                      !isBlank && !isOk && { backgroundColor: isDark ? theme.dangerSoft : '#FFF1F2', borderColor: '#FECDD3' },
                    ]}
                  >
                    <View style={[styles.rowBetween, { marginBottom: 6 }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Text style={{ fontWeight: '900', color: theme.text, fontSize: 13.5 }}>{tr('No')} {num}/{total}</Text>
                        {it ? <DifficultyStars item={it} size={11.5} showTier={true} /> : null}
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <Ionicons
                          name={isBlank ? 'ellipse-outline' : isOk ? 'checkmark-circle' : 'close-circle'}
                          size={15}
                          color={isBlank ? theme.muted : isOk ? '#047857' : '#BE123C'}
                        />
                        <Text
                          style={{
                            fontWeight: '900',
                            fontSize: 11.5,
                            color: isBlank ? theme.muted : isOk ? '#047857' : '#BE123C',
                          }}
                        >
                          {isBlank ? tr('Belum Dijawab') : isOk ? tr('Benar') : tr('Salah')}
                        </Text>
                      </View>
                    </View>

                    {dispIt && (
                      <>
                        <Text style={[styles.revSnippet, { color: theme.text, fontSize: fs(13.5), lineHeight: fs(20), marginBottom: 8 }]}>
                          {stripRawLatex(dispIt.stem)}
                        </Text>

                        {qMedia.length > 0 ? <QuestionMediaRenderer media={qMedia} /> : null}
                        <QuestionSourceBar item={dispIt} />

                        {/* Review Interaktif ala GO Expert: anti-bocor untuk Belum Dijawab */}
                        <QuestionInteractionPanel
                          item={dispIt}
                          answer={isBlank ? null : chosen}
                          checked={!isBlank}
                          evaluation={isBlank ? null : ev}
                          mode={isBlank ? 'locked_unanswered' : 'review'}
                        />

                        {isBlank ? (
                          <View
                            style={{
                              marginTop: 10,
                              padding: 12,
                              borderRadius: 12,
                              borderWidth: 1,
                              borderStyle: 'dashed',
                              borderColor: theme.border,
                              backgroundColor: isDark ? 'rgba(30,41,59,0.65)' : '#F8FAFC',
                              gap: 10,
                            }}
                          >
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <Ionicons name="lock-closed-outline" size={16} color={theme.muted} />
                              <Text style={{ flex: 1, fontSize: 12.5, fontWeight: '700', color: theme.muted, lineHeight: 18 }}>
                                Soal ini belum dikerjakan. Jawab terlebih dahulu untuk membuka kunci jawaban &amp; pembahasan.
                              </Text>
                            </View>
                            <TouchableOpacity
                              onPress={() => {
                                if (isMixedTryout) {
                                  setSessionFinished(false);
                                  setWsMode('latihan');
                                  setQIndex(num);
                                  return;
                                }
                                openWorkspace(wsSub.code, 'latihan', num);
                              }}
                              style={{
                                alignSelf: 'flex-start',
                                flexDirection: 'row',
                                alignItems: 'center',
                                gap: 6,
                                paddingHorizontal: 12,
                                paddingVertical: 8,
                                borderRadius: 10,
                                backgroundColor: COLORS.green,
                              }}
                            >
                              <Ionicons name="create-outline" size={14} color="#FFFFFF" />
                              <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>Kerjakan Soal Ini</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <>
                            {/* Collapsible "Tampilkan Solusi" -> "Solusi :" bersih tanpa LaTeX */}
                            <SolutionToggleBlock item={dispIt} forcedOpen={allSolutionsOpen} />

                            <View style={styles.revActionRow}>
                              <TouchableOpacity
                                onPress={() => askTutorAboutQuestion(dispIt, chosen)}
                                style={[styles.askTutorMini, { flexDirection: 'row', alignItems: 'center', gap: 5 }]}
                              >
                                <Ionicons name="chatbubble-ellipses-outline" size={13} color={COLORS.indigoDark} />
                                <T style={styles.askTutorMiniTxt}>Tanya Soal Ini ke EkoTutor AI</T>
                              </TouchableOpacity>
                            </View>
                          </>
                        )}
                      </>
                    )}
                  </View>
                );
              })
            )}
          </View>

          {/* Zero Dead-End Action Card (Bawah Hasil Pengerjaan HOTS — ramah jempol) */}
          <AppCard padding="comfortable" style={{ gap: spacing.md }}>
            {wrongNums.length > 0 ? (
              <>
                <AppButton
                  title={`Bahas ${wrongNums.length} Soal Salah bareng EkoTutor`}
                  variant="primary"
                  fullWidth
                  leftIcon="sparkles-outline"
                  noTranslate
                  onPress={() => {
                    const wrongRows = allItems.filter((r) => !r.isBlank && !r.isOk && r.it);
                    askTutorAboutWrongBatch(wrongRows);
                  }}
                />
                {nextSub ? (
                  <AppButton
                    title={`Lanjut Paket Berikutnya (${formatDisplayCode(nextSub.code)})`}
                    variant="secondary"
                    fullWidth
                    rightIcon="arrow-forward"
                    noTranslate
                    onPress={() => openWorkspace(nextSub.code, 'latihan', 1)}
                  />
                ) : (
                  <AppButton
                    title={`Latih Ulang ${wrongNums.length} Soal Salah`}
                    variant="secondary"
                    fullWidth
                    leftIcon="refresh-outline"
                    noTranslate
                    onPress={() =>
                      openWorkspace(wsSub.code, 'latihan', wrongNums[0], { retryWrongQueue: wrongNums })
                    }
                  />
                )}
                <AppButton
                  title="Uji Bab Lain"
                  variant="ghost"
                  fullWidth
                  noTranslate
                  onPress={() => {
                    const finishedCode = wsSub?.code || 'hots';
                    const shouldTriggerAd = Boolean(sessionFinished);
                    if (timerRef.current) clearInterval(timerRef.current);
                    setScreenMode('list');
                    setWsSub(null);
                    if (shouldTriggerAd) {
                      schedulePostHotsInterstitial(`${finishedCode}:${resultSummary?.completedAt || secondsTotal}`);
                    }
                  }}
                />
              </>
            ) : (
              <>
                {nextSub ? (
                  <AppButton
                    title={`Lanjut Paket Berikutnya (${formatDisplayCode(nextSub.code)})`}
                    variant="primary"
                    fullWidth
                    rightIcon="arrow-forward"
                    noTranslate
                    onPress={() => openWorkspace(nextSub.code, 'latihan', 1)}
                  />
                ) : (
                  <AppButton
                    title="Latihan 5 Soal Kilat Berikutnya"
                    variant="primary"
                    fullWidth
                    leftIcon="flash-outline"
                    noTranslate
                    onPress={() => openMixedTryout(5, 'Latihan Kilat 5 Soal HOTS')}
                  />
                )}
                <AppButton
                  title="Uji Bab Lain"
                  variant="secondary"
                  fullWidth
                  leftIcon="library-outline"
                  noTranslate
                  onPress={() => {
                    const finishedCode = wsSub?.code || 'hots';
                    const shouldTriggerAd = Boolean(sessionFinished);
                    if (timerRef.current) clearInterval(timerRef.current);
                    setScreenMode('list');
                    setWsSub(null);
                    if (shouldTriggerAd) {
                      schedulePostHotsInterstitial(`${finishedCode}:${resultSummary?.completedAt || secondsTotal}`);
                    }
                  }}
                />
              </>
            )}
          </AppCard>
        </View>
      );
    }

    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.card} />
        {/* Compact Focus-Mode Workspace Header */}
        <View
          style={[
            styles.wsHeader,
            {
              backgroundColor: theme.card,
              borderBottomColor: theme.border,
              paddingTop: 8,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => {
              const finishedCode = wsSub?.code || 'hots';
              const shouldTriggerAd = Boolean(sessionFinished);
              if (timerRef.current) clearInterval(timerRef.current);
              setScreenMode('list');
              setWsSub(null);
              if (shouldTriggerAd) {
                schedulePostHotsInterstitial(`${finishedCode}:${resultSummary?.completedAt || secondsTotal}`);
              }
            }}
            style={[styles.iconCircle, { backgroundColor: theme.elevated }]}
          >
            <Ionicons name="arrow-back" size={20} color={theme.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.wsCode, { color: theme.indigo }]}>({formatDisplayCode(wsSub.code)}) · {formatDisplayCode(wsSub.packageCode)}</Text>
            <Text style={[styles.wsTitle, { color: theme.text }]} numberOfLines={1}>
              {translatedSubTitle || wsSub.title}
            </Text>
          </View>
          {wsMode === 'tryout' && !sessionFinished && (
            <View style={[styles.timerBadge, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
              <Ionicons name="timer-outline" size={14} color="#B45309" />
              <Text style={styles.timerBadgeTxt}>{formatTimer(secondsLeft)}</Text>
            </View>
          )}
        </View>

        {/* Mode Bar + Number Grid Trigger + Quick Finish */}
        <View style={[styles.wsSubBar, { backgroundColor: theme.elevated, borderBottomColor: theme.border }]}>
          <View style={[styles.modeSwitchRow, { backgroundColor: theme.border }]}>
            <TouchableOpacity
              onPress={() => {
                if (isMixedTryout) {
                  if (wsMode !== 'latihan' || sessionFinished) {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setSessionFinished(false);
                    setWsMode('latihan');
                    const curAns = examAnswers[qIndex] !== undefined ? examAnswers[qIndex] : pendingOptionsMap[qIndex];
                    setPendingOption(curAns !== undefined ? curAns : null);
                  }
                  return;
                }
                if (wsMode !== 'latihan' || sessionFinished) openWorkspace(wsSub.code, 'latihan', sessionFinished ? 1 : qIndex);
              }}
              style={[
                styles.modePill,
                { flexDirection: 'row', alignItems: 'center', gap: 4 },
                wsMode === 'latihan' && [styles.modePillActive, { backgroundColor: theme.card }],
              ]}
            >
              <Ionicons name="book-outline" size={12} color={wsMode === 'latihan' ? theme.indigo : theme.muted} />
              <T style={[styles.modePillTxt, { color: theme.muted }, wsMode === 'latihan' && { color: theme.indigo }]}>
                Latihan
              </T>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                if (isMixedTryout) {
                  if (wsMode !== 'tryout' || sessionFinished) {
                    setSessionFinished(false);
                    setWsMode('tryout');
                    const curAns = examAnswers[qIndex] !== undefined ? examAnswers[qIndex] : pendingOptionsMap[qIndex];
                    setPendingOption(curAns !== undefined ? curAns : null);
                  }
                  return;
                }
                if (wsMode !== 'tryout' || sessionFinished) openWorkspace(wsSub.code, 'tryout', 1);
              }}
              style={[
                styles.modePill,
                { flexDirection: 'row', alignItems: 'center', gap: 4 },
                wsMode === 'tryout' && [styles.modePillActive, { backgroundColor: theme.card }],
              ]}
            >
              <Ionicons name="timer-outline" size={12} color={wsMode === 'tryout' ? theme.indigo : theme.muted} />
              <T style={[styles.modePillTxt, { color: theme.muted }, wsMode === 'tryout' && { color: theme.indigo }]}>
                Tryout
              </T>
            </TouchableOpacity>
          </View>

          {!sessionFinished && (() => {
            const pillIsGraded = revealed || (isMixedTryout && Boolean(checkedMap[qIndex] && evalMap[qIndex]));
            const pillBg = pillIsGraded
              ? (isCorrectNow ? '#10B981' : '#EF4444')
              : isFlagged
                ? (isDark ? 'rgba(245,158,11,0.28)' : '#FEF3C7')
                : canSubmitNow
                  ? '#10B981'
                  : theme.indigoSoft;
            const pillFg = pillIsGraded || canSubmitNow
              ? '#FFFFFF'
              : isFlagged
                ? (isDark ? '#FDE68A' : '#92400E')
                : theme.indigo;
            return (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity onPress={() => setGridModalOpen(true)} style={[styles.gridOpenBtn, { backgroundColor: pillBg }]}>
                  <Ionicons name="grid-outline" size={15} color={pillFg} />
                  <Text style={[styles.gridOpenTxt, { color: pillFg }]}>
                    No. {qIndex}/{wsSub.questionCount}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={requestFinishSession} style={styles.quickFinishPill}>
                  <T style={styles.quickFinishTxt}>Selesai</T>
                </TouchableOpacity>
              </View>
            );
          })()}
        </View>

        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.wsScroll, readingContainerStyle]}
        >
          {sessionFinished && resultView ? (
            resultView
          ) : (
            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {Array.isArray(retryWrongQueue) && retryWrongQueue.length > 0 && (
                <View style={[styles.retryBanner, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
                  <Ionicons name="repeat-outline" size={14} color="#92400E" />
                  <Text style={[styles.retryBannerTxt, { flex: 1 }]}>
                    {tr('Mode Latih Ulang Soal Salah')} · {Math.max(1, retryPos + 1)}/{retryWrongQueue.length}
                  </Text>
                </View>
              )}

              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
                  <DifficultyStars item={qItem} size={13} showTier={true} />
                  <View style={[styles.cogBadge, { backgroundColor: theme.elevated }]}>
                    <Text style={[styles.cogBadgeTxt, { color: theme.textSecondary }]}>
                      No {displayPos}/{totalVisible}
                    </Text>
                  </View>
                  <View style={[styles.typeBadge, { backgroundColor: typeMeta.bg }]}>
                    <T style={[styles.typeBadgeTxt, { color: typeMeta.color }]}>
                      {resolveBankQType(qItem) === 'true_false_table'
                        ? 'Matriks B/S'
                        : resolveBankQType(qItem) === 'multi_select'
                          ? 'PG Kompleks'
                          : typeMeta.label}
                    </T>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {languageCode !== 'id' && (
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic('selection');
                        setShowOriginalId((prev) => !prev);
                      }}
                      style={[
                        styles.flagBtn,
                        {
                          backgroundColor: showOriginalId ? theme.indigoSoft : theme.elevated,
                          borderColor: showOriginalId ? theme.indigo : theme.border,
                          borderWidth: 1,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                        },
                      ]}
                    >
                      <Ionicons
                        name={showOriginalId ? 'language' : 'globe-outline'}
                        size={13}
                        color={showOriginalId ? theme.indigo : theme.text}
                      />
                      <Text style={[styles.flagBtnTxt, { color: showOriginalId ? theme.indigo : theme.text }]}>
                        {showOriginalId ? t('common.translatedView') : t('common.originalId')}
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic('selection');
                      toggleQuestionFlag(wsSub.code, qIndex);
                    }}
                    style={[
                      styles.flagBtn,
                      { backgroundColor: theme.elevated, flexDirection: 'row', alignItems: 'center', gap: 4 },
                      isFlagged && styles.flagBtnActive,
                    ]}
                  >
                    <Ionicons
                      name={isFlagged ? 'flag' : 'flag-outline'}
                      size={13}
                      color={isFlagged ? '#B45309' : theme.text}
                    />
                    <T style={[styles.flagBtnTxt, { color: isFlagged ? '#92400E' : theme.text }]}>
                      {isFlagged ? 'Ragu-ragu' : 'Ragu'}
                    </T>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ marginTop: 6, marginBottom: 4, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                {(() => {
                  const parsedStem = extractQuestionCodeTag(stripRawLatex(qItem.stem));
                  return <QuestionCodeBadge codeTag={parsedStem.codeTag} />;
                })()}
                <QuestionMediaBadges item={qItem} maxCount={4} />
              </View>

              <Text style={[styles.stemTxt, { color: theme.text, fontSize: fs(14.5), lineHeight: fs(22) }]}>
                {extractQuestionCodeTag(stripRawLatex(qItem.stem)).cleanText}
              </Text>

              {/* Stimulus Visual tepat di bawah stem: Gambar (+Zoom), Tabel, Grafik/Kurva SVG, Diagram */}
              <QuestionMediaRenderer media={getMediaArray(qItem)} />

              {/* Baris Atribusi Sumber WAJIB tepat di bawah soal */}
              <QuestionSourceBar item={qItem} />

              {/* Panel Interaksi 4 Tipe Soal (PG, Sebab-Akibat, Matriks Benar/Salah, Kompleks) */}
              <QuestionInteractionPanel
                item={qItem}
                answer={pendingOption}
                onChangeAnswer={(nextVal) => {
                  if (sessionFinished || (wsMode === 'latihan' && revealed)) return;
                  triggerHaptic('selection');
                  const qTypeNow = resolveBankQType(qItem);
                  const isCleared =
                    qTypeNow === 'multi_select'
                      ? !Array.isArray(nextVal) || nextVal.length === 0
                      : qTypeNow === 'true_false_table'
                        ? !Array.isArray(nextVal) || !nextVal.some((v) => typeof v === 'boolean')
                        : nextVal === null || nextVal === undefined || nextVal === '';
                  setPendingOption(isCleared ? null : nextVal);
                  setPendingOptionsMap((prev) => {
                    const next = { ...prev };
                    if (isCleared) delete next[qIndex];
                    else next[qIndex] = nextVal;
                    if (!isMixedTryout && wsSub?.code) {
                      persistSubDraft(wsSub.code, { pendingOptions: next, tfShuffleSeed: tfShuffleSeedRef.current });
                    }
                    return next;
                  });
                  if (wsMode === 'tryout' || isMixedTryout) {
                    setExamAnswers((prev) => {
                      const next = { ...prev };
                      if (isCleared) delete next[qIndex];
                      else next[qIndex] = nextVal;
                      if (!isMixedTryout && wsSub?.code) {
                        persistSubDraft(wsSub.code, { examAnswers: next, tfShuffleSeed: tfShuffleSeedRef.current });
                      }
                      return next;
                    });
                  }
                }}
                checked={revealed}
                evaluation={curEval}
                mode={wsMode}
              />

              {revealed && (
                <View style={{ marginTop: 8 }}>
                  <View
                    style={[
                      styles.solBox,
                      { backgroundColor: isDark ? theme.accentSoft : '#F0FDF4', marginBottom: 4 },
                      !isCorrectNow && [
                        styles.solBoxErr,
                        { backgroundColor: isDark ? theme.amberSoft : '#FFF7ED' },
                      ],
                    ]}
                  >
                    <Text style={[styles.solTitle, { color: theme.text }]}>
                      {isCorrectNow
                        ? tr('Jawabanmu Tepat! (+15 XP)')
                        : resolveBankQType(qItem) === 'true_false_table'
                          ? (curEval?.summary || tr('Cek koreksi tiap baris tabel di atas'))
                          : resolveBankQType(qItem) === 'multi_select'
                            ? `${tr('Kunci Jawaban')}: ${(qItem.correctIndices || qItem.correctAnswers || []).map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ')}`
                            : `${tr('Kunci Jawaban')}: ${LETTERS[qItem.correctIndex]}`}
                    </Text>
                  </View>

                  <SolutionToggleBlock item={qItem} defaultOpen={true} />

                  <TactileButton
                    title={tr('Diskusikan Soal Ini dengan EkoTutor AI')}
                    color={COLORS.indigo}
                    borderBottomColor={COLORS.indigoDark}
                    size="sm"
                    style={{ marginTop: 10 }}
                    onPress={() => askTutorAboutQuestion(qItem, pendingOption)}
                  />
                </View>
              )}
            </View>
          )}
        </ScrollView>

        {/* Bottom Dock Navigation */}
        {!sessionFinished && (
          <View
            style={[
              styles.wsDock,
              {
                backgroundColor: theme.card,
                borderTopColor: theme.border,
                paddingBottom: bottomDockPad,
              },
            ]}
          >
            <TouchableOpacity
              disabled={activePos <= 0 && (!retryWrongQueue || retryPos <= 0)}
              onPress={handlePrevStep}
              style={[
                styles.dockSideBtn,
                { backgroundColor: theme.elevated },
                activePos <= 0 && (!retryWrongQueue || retryPos <= 0) && { opacity: 0.4 },
              ]}
            >
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>

            <View style={{ flex: 1, flexDirection: 'row', gap: 8 }}>
              {wsMode === 'latihan' ? (
                isLastQuestion ? (
                  <>
                    {!revealed && canSubmitNow && (
                      <TactileButton
                        title={tr('Periksa')}
                        color={COLORS.indigo}
                        borderBottomColor={COLORS.indigoDark}
                        style={{ minWidth: 96 }}
                        haptic={false}
                        onPress={() => {
                          const graded = autoGradePendingLatihan();
                          if (graded) {
                            triggerHaptic(graded.isCorrect ? 'success' : 'error');
                          }
                        }}
                      />
                    )}
                    <TactileButton
                      title={tr('Selesai & Lihat Hasil')}
                      color={COLORS.green}
                      borderBottomColor={COLORS.greenDark}
                      style={{ flex: 1 }}
                      haptic={false}
                      onPress={requestFinishSession}
                    />
                  </>
                ) : (
                  <TactileButton
                    title={revealed ? tr('Soal Berikutnya') : tr('Periksa Jawaban')}
                    color={revealed ? COLORS.indigo : COLORS.green}
                    borderBottomColor={revealed ? COLORS.indigoDark : COLORS.greenDark}
                    disabled={!revealed && !canSubmitNow}
                    style={{ flex: 1 }}
                    haptic={revealed}
                    onPress={() => {
                      if (revealed) {
                        handleNextStep();
                        return;
                      }
                      const graded = autoGradePendingLatihan();
                      if (graded) {
                        triggerHaptic(graded.isCorrect ? 'success' : 'error');
                      }
                    }}
                  />
                )
              ) : (
                <TactileButton
                  title={isLastQuestion ? tr('Selesai & Lihat Hasil') : tr('Kumpulkan & Analisis Skor')}
                  color={isLastQuestion ? COLORS.green : COLORS.indigo}
                  borderBottomColor={isLastQuestion ? COLORS.greenDark : COLORS.indigoDark}
                  style={{ flex: 1 }}
                  onPress={requestFinishSession}
                />
              )}
            </View>

            {!isLastQuestion && (
              <TouchableOpacity onPress={handleNextStep} style={[styles.dockSideBtn, { backgroundColor: theme.elevated }]}>
                <Ionicons name="chevron-forward" size={20} color={theme.text} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Number Grid Modal */}
        <Modal visible={gridModalOpen} transparent animationType="slide" onRequestClose={() => setGridModalOpen(false)}>
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { maxHeight: '84%', backgroundColor: theme.card }]}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '900', fontSize: 16, color: theme.text }}>
                  {tr('Navigasi Nomor')} (1–{totalVisible})
                </Text>
                <TouchableOpacity onPress={() => setGridModalOpen(false)}>
                  <Ionicons name="close" size={24} color={theme.muted} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ marginTop: 4 }}>
                <View style={styles.numGridWrap}>
                  {activeIndices.map((n, slotIdx) => {
                    const att = subAttempts[String(n)];
                    const itemAtN =
                      loadedItems[n] ||
                      (!isMixedTryout ? prepareSessionItem(getMergedInstantQuestion(wsSub.code, n), `${wsSub.code}#${n}`) : null);
                    const isGradedSub =
                      wsMode === 'latihan' &&
                      !isMixedTryout &&
                      Boolean(att && att.selected !== null && att.selected !== undefined && Number(att.selected) >= 0) &&
                      !(retryWrongQueue && !checkedMap[n]);
                    const isGradedMixed = isMixedTryout && Boolean(checkedMap[n] && evalMap[n]);
                    const draftAns =
                      wsMode === 'tryout'
                        ? (examAnswers[n] !== undefined ? examAnswers[n] : pendingOptionsMap[n])
                        : pendingOptionsMap[n] !== undefined
                          ? pendingOptionsMap[n]
                          : isMixedTryout && examAnswers[n] !== undefined
                            ? examAnswers[n]
                            : n === qIndex
                              ? pendingOption
                              : undefined;
                    const hasDraftAnswered = isAnswerReady(itemAtN, draftAns);
                    const isCellFlagged = Boolean(att?.flagged);
                    const isCurrentCell = n === qIndex;

                    // Prioritas warna GO Expert: 1. Sudah dikoreksi (Hijau/Merah) -> 2. Ragu (Amber) -> 3. Sudah dijawab (Hijau Solid) -> 4. Belum (Abu-abu)
                    let bg = theme.elevated;
                    let bd = theme.border;
                    let txtColor = theme.text;
                    let flagIconColor = '#B45309';

                    if (isGradedMixed) {
                      const ok = Boolean(evalMap[n]?.isCorrect);
                      bg = ok ? '#10B981' : '#EF4444';
                      bd = ok ? '#059669' : '#DC2626';
                      txtColor = '#FFFFFF';
                      flagIconColor = '#FFFFFF';
                    } else if (isGradedSub) {
                      bg = att.isCorrect ? '#10B981' : '#EF4444';
                      bd = att.isCorrect ? '#059669' : '#DC2626';
                      txtColor = '#FFFFFF';
                      flagIconColor = '#FFFFFF';
                    } else if (isCellFlagged) {
                      bg = isDark ? 'rgba(245, 158, 11, 0.28)' : '#FEF3C7';
                      bd = isDark ? '#FBBF24' : COLORS.amber;
                      txtColor = isDark ? '#FDE68A' : '#92400E';
                      flagIconColor = isDark ? '#FDE68A' : '#B45309';
                    } else if (hasDraftAnswered) {
                      bg = '#10B981';
                      bd = '#059669';
                      txtColor = '#FFFFFF';
                    }

                    const activeRingColor = isDark ? '#A5B4FC' : '#312E81';
                    return (
                      <TouchableOpacity
                        key={n}
                        onPress={() => jumpToQuestion(n)}
                        style={[
                          styles.numGridCell,
                          {
                            backgroundColor: bg,
                            borderColor: isCurrentCell ? activeRingColor : bd,
                            flexDirection: 'row',
                            gap: 2,
                          },
                          isCurrentCell && { borderWidth: 3 },
                        ]}
                      >
                        {isCellFlagged && <Ionicons name="flag" size={10} color={flagIconColor} />}
                        <Text style={{ fontWeight: '900', fontSize: 13, color: txtColor }}>{slotIdx + 1}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Legend */}
                <View style={[styles.gridLegendRow, { borderTopColor: theme.border }]}>
                  <View style={styles.gridLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                    <T style={[styles.gridLegendTxt, { color: theme.muted }]}>Sudah Dijawab / Benar</T>
                  </View>
                  <View style={styles.gridLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
                    <T style={[styles.gridLegendTxt, { color: theme.muted }]}>Salah</T>
                  </View>
                  <View style={styles.gridLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: COLORS.amber }]} />
                    <T style={[styles.gridLegendTxt, { color: theme.muted }]}>Ragu</T>
                  </View>
                  <View style={styles.gridLegendItem}>
                    <View style={[styles.legendDot, { backgroundColor: '#CBD5E1' }]} />
                    <T style={[styles.gridLegendTxt, { color: theme.muted }]}>Belum</T>
                  </View>
                </View>

                <TactileButton
                  title={tr('Akhiri & Lihat Hasil')}
                  color={COLORS.green}
                  borderBottomColor={COLORS.greenDark}
                  style={{ marginTop: 14 }}
                  onPress={requestFinishSession}
                />
                {!isMixedTryout ? (
                  <TouchableOpacity
                    onPress={handleResetPackageProgress}
                    style={{
                      marginTop: 10,
                      paddingVertical: 10,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: theme.border,
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexDirection: 'row',
                      gap: 6,
                    }}
                  >
                    <Ionicons name="refresh-outline" size={15} color="#DC2626" />
                    <Text style={{ fontWeight: '800', fontSize: 12.5, color: '#DC2626' }}>
                      Ulangi Paket dari Awal
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Confirmation Modal jika masih ada soal kosong atau ragu-ragu */}
        <Modal
          visible={confirmFinishModal.open}
          transparent
          animationType="fade"
          onRequestClose={() => setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null })}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
              <Text style={{ fontWeight: '900', fontSize: 16.5, color: theme.text }}>
                {tr('Selesaikan')} ({formatDisplayCode(wsSub.code)})?
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '600', color: theme.textSecondary, marginTop: 8, lineHeight: 20 }}>
                {tr('Masih ada')}{' '}
                {confirmFinishModal.unanswered > 0 ? `${confirmFinishModal.unanswered} ${tr('soal yang belum dijawab')}` : ''}
                {confirmFinishModal.unanswered > 0 && confirmFinishModal.flagged > 0 ? ` ${tr('dan')} ` : ''}
                {confirmFinishModal.flagged > 0 ? `${confirmFinishModal.flagged} ${tr('soal yang ditandai ragu-ragu')}` : ''}.{' '}
                {tr('Yakin ingin mengakhiri sesi dan melihat hasil akhirmu?')}
              </Text>
              <View style={{ backgroundColor: theme.elevated, borderRadius: 12, padding: 10, marginTop: 10, flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
                <Ionicons name="information-circle-outline" size={16} color={theme.indigo} style={{ marginTop: 1 }} />
                <T style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted, lineHeight: 17, flex: 1 }}>
                  Seluruh jawaban yang sudah dipilih tetap tersimpan permanen ke akunmu dan dapat dibuka kembali kapan saja.
                </T>
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                <TouchableOpacity
                  onPress={() => setConfirmFinishModal({ open: false, unanswered: 0, flagged: 0, extraItem: null })}
                  style={[styles.cancelModalBtn, { backgroundColor: theme.elevated }]}
                >
                  <Text style={{ fontWeight: '900', fontSize: 12.5, color: theme.text }}>{t('qb.backToWork')}</Text>
                </TouchableOpacity>
                <TactileButton
                  title={t('mobile.qbFinishConfirm')}
                  color={COLORS.green}
                  borderBottomColor={COLORS.greenDark}
                  size="sm"
                  haptic={false}
                  style={{ flex: 1 }}
                  onPress={() => finalizeSubchapterSession(false, confirmFinishModal.extraItem)}
                />
              </View>
            </View>
          </View>
        </Modal>

        {/* Peak-End Celebration Modal setelah menyelesaikan paket / preset Bank Soal HOTS */}
        <CelebrationModal
          visible={Boolean(hotsCelebration)}
          kind={hotsCelebration?.streakProtectedNow ? 'streak' : 'hots'}
          title={hotsCelebration?.title || 'Sesi HOTS Selesai!'}
          subtitle={hotsCelebration?.subtitle || ''}
          xpEarned={hotsCelebration?.xpEarned || 0}
          correctCount={hotsCelebration?.correctCount || 0}
          totalCount={hotsCelebration?.totalCount || 0}
          accuracyPct={hotsCelebration?.accuracyPct}
          durationSec={hotsCelebration?.durationSec || 0}
          streak={Math.max(1, Number(unifiedProgress?.streak ?? state?.user?.streak) || 0)}
          streakProtectedNow={Boolean(hotsCelebration?.streakProtectedNow)}
          seasonXp={Number(seasonState?.seasonXp ?? state?.user?.seasonXp) || 0}
          characterName={solunaName}
          primaryActionLabel={
            (hotsCelebration?.wrongCount || 0) > 0
              ? `Bahas ${hotsCelebration.wrongCount} Soal Salah bareng EkoTutor`
              : nextSub
                ? `Lanjut Paket (${formatDisplayCode(nextSub.code)})`
                : 'Latihan 5 Soal Kilat'
          }
          primaryActionIcon={(hotsCelebration?.wrongCount || 0) > 0 ? 'sparkles-outline' : 'arrow-forward'}
          onPrimaryAction={() => {
            const snap = hotsCelebration;
            setHotsCelebration(null);
            if (!snap) return;
            if ((snap.wrongCount || 0) > 0) {
              const wrongRows = (wsIndices.length ? wsIndices : Array.from({ length: wsSub?.questionCount || 0 }, (_, i) => i + 1))
                .map((num) => ({
                  num,
                  it:
                    loadedItems[num] ||
                    (wsSub && !isMixedTryout
                      ? prepareSessionItem(getMergedInstantQuestion(wsSub.code, num), `${wsSub.code}#${num}`)
                      : null),
                }))
                .filter((r) => {
                  if (!r.it) return false;
                  const att = isMixedTryout ? null : attemptsBag[wsSub?.code]?.[String(r.num)];
                  const ans = isMixedTryout ? examAnswers[r.num] : (att?.answerPayload ?? att?.selected);
                  if (ans === null || ans === undefined || ans === -1) return false;
                  const ev = evaluateQuestionAnswer(r.it, ans);
                  return ev?.isValid ? !ev.isCorrect : !att?.isCorrect;
                });
              if (wrongRows.length > 0) {
                askTutorAboutWrongBatch(wrongRows);
                return;
              }
            }
            if (nextSub) {
              openWorkspace(nextSub.code, 'latihan', 1);
            } else {
              openMixedTryout(5, 'Latihan Kilat 5 Soal HOTS');
            }
          }}
          secondaryActionLabel="Lihat Review Jawaban"
          onSecondaryAction={() => setHotsCelebration(null)}
          onClose={() => setHotsCelebration(null)}
        />
      </View>
    );
  }

  // MAIN LIST / RECAP VIEW (840 Soal Terkurasi · Filter Kelas, Sumber, Format & Bintang)
  const activeFilterObj = gradeFilterOptions.find((f) => f.id === filterId) || gradeFilterOptions[0];
  const gradePillTxt = activeGrade === 12
    ? t('qb.gradeDesc12')
    : activeGrade === 11
      ? t('qb.gradeDesc11')
      : t('qb.gradeDesc10');
  const shortPkgLabel = filterId === 'all' ? t('qb.allPackages') : String(activeFilterObj.label || '').split('(')[0].trim();

  const formatLabelById = {
    all: t('qb.formatAll'),
    pg: t('qb.formatPg'),
    table: t('qb.formatTable'),
    visual: t('qb.formatChart'),
    matrix_tf: t('qb.formatMatrix'),
  };
  const sourceLabelById = {
    all: t('qb.all'),
    textbook: t('qb.sourceTextbook'),
    internet_archive: t('qb.sourceArchive'),
    ai_generated: t('qb.sourceAi'),
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!embedded ? <StatusBarShield backgroundColor={theme.bg} /> : null}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          tabletContainerStyle,
          { paddingTop: 12, paddingBottom: bottomScrollPad + 12 },
        ]}
      >
        {/* Strip Ringkas Mulai Cepat: Kilat 5 Soal & Lanjut Paket (daftar paket langsung terlihat!) */}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <AppButton
            title="Kilat 5 Soal"
            variant="secondary"
            size="sm"
            leftIcon="flash-outline"
            noTranslate
            onPress={() => openMixedTryout(5, 'Latihan Kilat 5 Soal HOTS')}
            style={{ flex: 1 }}
          />
          <AppButton
            title="Lanjut Paket"
            variant="primary"
            size="sm"
            leftIcon="play"
            noTranslate
            onPress={() => {
              if (activeResumeSub) {
                openWorkspace(activeResumeSub.code, 'latihan');
              } else {
                openMixedTryout(5, 'Latihan Kilat 5 Soal HOTS');
              }
            }}
            style={{ flex: 1 }}
          />
        </View>

        {/* 1 Baris Kontrol Ringkas (Terkunci ke Kelas Akun): Info Progres kiri + Filter, Tryout, Rekap kanan */}
        <View
          style={[
            styles.topCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              paddingHorizontal: 12,
              paddingVertical: 10,
              gap: 0,
            },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            {/* Info Progres Kelas Aktif (Terkunci otomatis mengikuti kelas akun siswa) */}
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text
                style={[typography.label, typography.tabularNums, { color: theme.text, fontWeight: '800', fontSize: 12.5 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}
              >
                {Number(activeGrade) === 12
                  ? 'Bank Soal HOTS & TKA Ekonomi'
                  : 'Bank Soal HOTS & OSN Ekonomi'}
              </Text>
              <Text
                style={[typography.caption, typography.tabularNums, { color: theme.muted, fontWeight: '600', fontSize: 11 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.84}
              >
                {`Kelas ${activeGrade} · ${globalStats.attempted}/${globalStats.total} selesai · ${globalStats.acc}%`}
              </Text>
            </View>

            {/* 3 Tombol Aksi Ringkas: Filter, Tryout, Rekap */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 0 }}>
              <TouchableOpacity
                onPress={openFilterSheet}
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
                accessibilityRole="button"
                accessibilityLabel="Buka Filter Bank Soal HOTS"
                style={{
                  minHeight: 36,
                  paddingHorizontal: 9,
                  borderRadius: 10,
                  borderWidth: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: activeFilterCount > 0 ? theme.accentSoft : theme.elevated,
                  borderColor: activeFilterCount > 0 ? theme.accent : theme.border,
                }}
              >
                <Ionicons
                  name="options-outline"
                  size={13.5}
                  color={activeFilterCount > 0 ? theme.accent : theme.text}
                />
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: '800',
                    color: activeFilterCount > 0 ? theme.accent : theme.text,
                  }}
                  numberOfLines={1}
                >
                  {activeFilterCount > 0 ? `Filter (${activeFilterCount})` : 'Filter'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('selection');
                  setTryoutPickerOpen(true);
                }}
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
                accessibilityRole="button"
                accessibilityLabel="Buka Simulasi Tryout"
                style={{
                  minHeight: 36,
                  paddingHorizontal: 9,
                  borderRadius: 10,
                  borderWidth: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: theme.goldSoft || theme.amberSoft,
                  borderColor: theme.goldBorder || '#FDE68A',
                }}
              >
                <Ionicons name="timer-outline" size={13.5} color={theme.isDark ? theme.gold : '#B45309'} />
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: '800',
                    color: theme.isDark ? theme.gold : '#B45309',
                  }}
                  numberOfLines={1}
                >
                  Tryout
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  triggerHaptic('selection');
                  setRecapPkgCode(null);
                  setScreenMode(screenMode === 'recap' ? 'list' : 'recap');
                }}
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
                accessibilityRole="button"
                accessibilityLabel="Buka Rekap Progres Bank Soal"
                style={{
                  minHeight: 36,
                  paddingHorizontal: 9,
                  borderRadius: 10,
                  borderWidth: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 4,
                  backgroundColor: screenMode === 'recap' ? theme.accent : theme.elevated,
                  borderColor: screenMode === 'recap' ? theme.accent : theme.border,
                }}
              >
                <Ionicons
                  name="bar-chart-outline"
                  size={13.5}
                  color={screenMode === 'recap' ? theme.onAccent : theme.textSecondary}
                />
                <Text
                  style={{
                    fontSize: 11.5,
                    fontWeight: '800',
                    color: screenMode === 'recap' ? theme.onAccent : theme.textSecondary,
                  }}
                  numberOfLines={1}
                >
                  {globalStats.wrong > 0 ? `Salah (${globalStats.wrong})` : 'Rekap'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {screenMode === 'recap' ? (
          <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionH, { color: theme.text }]}>
                {recapPkgCode ? `${t('qb.hubRecapTitle')} · ${formatDisplayCode(recapPkgCode)}` : t('qb.hubRecapTitle')}
              </Text>
              <TouchableOpacity onPress={() => setScreenMode('list')} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Ionicons name="arrow-back-outline" size={14} color={theme.indigo} />
                <Text style={{ fontWeight: '900', color: theme.indigo, fontSize: 13 }}>{t('common.back')}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.statsRow2}>
              <View style={[styles.miniMetric, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                <Text style={[styles.miniK, { color: theme.muted }]}>{t('qb.attemptedLabel')}</Text>
                <Text style={[styles.miniV, { color: theme.text }]}>{globalStats.attempted}/{globalStats.total}</Text>
              </View>
              <View style={[styles.miniMetric, { backgroundColor: theme.elevated, borderColor: theme.border }]}>
                <Text style={[styles.miniK, { color: theme.muted }]}>{t('qb.accuracyXpLabel')}</Text>
                <Text style={[styles.miniV, { color: theme.text }]}>{globalStats.acc}% (+{globalStats.xpEarned} XP)</Text>
              </View>
            </View>

            <Text style={[styles.sectionH, { color: theme.text, marginTop: 14, marginBottom: 8 }]}>
              {t('mobile.qbWrongList')} ({globalStats.wrongList.length})
            </Text>
            {(() => {
              const filteredWrong = globalStats.wrongList
                .filter((w) => !recapPkgCode || w.packageCode === recapPkgCode)
                .slice(0, 15);
              if (filteredWrong.length === 0) {
                return (
                  <EmptyState
                    compact
                    mascotMood="cheering"
                    icon="checkmark-circle-outline"
                    title="Belum ada catatan soal salah"
                    description={t('qb.recapWeaknessSub', { grade: activeGrade })}
                    actionLabel="Pilih Paket Soal"
                    onAction={() => setScreenMode('list')}
                  />
                );
              }
              return filteredWrong.map((w) => {
                const qRef = getMergedInstantQuestion(w.subchapterCode, w.questionIndex);
                const qRefType = resolveBankQType(qRef);
                const payload = w.answerPayload !== undefined && w.answerPayload !== null ? w.answerPayload : w.selected;
                let pickedDisp = '-';
                if (qRefType === 'multi_select') {
                  pickedDisp = Array.isArray(payload) && payload.length
                    ? payload.map((k) => LETTERS[Number(k)] || String(Number(k) + 1)).join(', ')
                    : 'PGK';
                } else if (qRefType === 'true_false_table') {
                  pickedDisp = Array.isArray(payload) && payload.length
                    ? payload.map((b) => (b ? 'B' : 'S')).join('-')
                    : 'Tabel B/S';
                } else {
                  pickedDisp = LETTERS[Number(payload)] || '-';
                }
                return (
                  <View key={`${w.subchapterCode}-${w.questionIndex}`} style={[styles.wrongRow, { borderBottomColor: theme.border }]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontWeight: '900', fontSize: 13, color: theme.text }}>
                        ({w.subchapterCode}) #{w.questionIndex}
                      </Text>
                      <Text style={{ fontSize: 11.5, color: theme.muted }} numberOfLines={1}>
                        {getDynamicText(`qb:sub:${w.subchapterCode}:t`, w.title, { lang: languageCode, autoQueue: true })} · {t('common.yourAnswer')}: {pickedDisp}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => openWorkspace(w.subchapterCode, 'latihan', w.questionIndex)}
                      style={styles.retryPill}
                    >
                      <Text style={{ color: '#fff', fontWeight: '900', fontSize: 11.5 }}>{t('qb.practiceAgainBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                );
              });
            })()}
          </View>
        ) : filteredPackages.length === 0 ? (
          <AppCard padding="comfortable">
            <EmptyState
              compact
              icon="funnel-outline"
              title="Tidak ada soal pada filter ini"
              description="Reset kombinasi filter untuk melihat seluruh paket Bank Soal HOTS kelasmu."
              actionLabel="Reset Semua Filter"
              onAction={() => {
                setFilterId('all');
                setSourceFilter('all');
                setFormatFilter('all');
                setDifficultyFilter('all');
              }}
              secondaryActionLabel="Mulai 5 Soal Kilat"
              onSecondaryAction={() => {
                setFilterId('all');
                setSourceFilter('all');
                setFormatFilter('all');
                setDifficultyFilter('all');
                openMixedTryout(5, 'Latihan Kilat 5 Soal HOTS');
              }}
            />
          </AppCard>
        ) : (
          /* 3-Level Accordion: Paket -> Bab -> Sub-Bab (2-col on Tablet when collapsed, full-width when expanded) */
          <View style={isTablet ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 12 }}>
            {filteredPackages.map((pkg) => {
              let pkgAtt = 0;
              let pkgTot = 0;
              pkg.chapters.forEach((c) =>
                c.subchapters.forEach((sc) => {
                  const s = subStats(sc.code, sourceFilter);
                  pkgAtt += s.attempted;
                  pkgTot += s.total;
                })
              );
              const totalDisplay = pkgTot;
              const pct = totalDisplay > 0 ? Math.min(100, Math.round((pkgAtt / totalDisplay) * 100)) : 0;
              const isOpen = Boolean(openPackages[pkg.code]);

              return (
                <View
                  key={pkg.code}
                  style={[
                    styles.pkgCard,
                    isTablet && !isOpen ? { width: '48.8%' } : { width: '100%' },
                    { backgroundColor: theme.card, borderColor: theme.border },
                    isOpen && { borderColor: pkg.tone },
                  ]}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      triggerHaptic('selection');
                      setOpenPackages((prev) => ({ ...prev, [pkg.code]: !prev[pkg.code] }));
                    }}
                    style={styles.pkgHead}
                  >
                    <View style={styles.pkgBadgeRow}>
                      <View style={[styles.codePill, { backgroundColor: pkg.softBg }]}>
                        <Text style={[styles.codePillTxt, { color: pkg.tone }]}>{pkg.displayCode || formatDisplayCode(pkg.code)}</Text>
                      </View>
                      <View style={[styles.totalPill, { backgroundColor: theme.elevated }]}>
                        <Text style={[styles.totalPillTxt, { color: theme.textSecondary }]}>
                          {t('qb.hotsQuestionsUnit', { count: totalDisplay })}
                        </Text>
                      </View>
                      <View style={styles.progPill}>
                        <Text style={styles.progPillTxt}>
                          {t('qb.progressWork')}: {pkgAtt}/{totalDisplay}
                        </Text>
                      </View>
                    </View>

                    <Text style={[styles.pkgTitle, { color: theme.text }]}>
                      {getDynamicText(`qb:pkg:${pkg.code}:t`, toSmartTitleCase(pkg.title), { lang: languageCode, autoQueue: true })}
                    </Text>
                    <Text style={[styles.pkgSub, { color: theme.muted }]}>
                      {getDynamicText(`qb:pkg:${pkg.code}:s`, pkg.subtitle, { lang: languageCode, autoQueue: true })}
                    </Text>

                    {Array.isArray(pkg.mediaBadges) && pkg.mediaBadges.length > 0 ? (
                      <View style={{ marginTop: 8 }}>
                        <QuestionMediaBadges badges={pkg.mediaBadges} maxCount={5} />
                      </View>
                    ) : null}

                    <View style={styles.pkgBarRow}>
                      <View style={[styles.progTrack, { backgroundColor: theme.elevated }]}>
                        <View style={[styles.progFill, { width: `${pct}%`, backgroundColor: pkg.tone }]} />
                      </View>
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation?.();
                          setRecapPkgCode(pkg.code);
                          setScreenMode('recap');
                        }}
                        style={[styles.recapMiniBtn, { backgroundColor: theme.elevated }]}
                      >
                        <Text style={[styles.recapMiniBtnTxt, { color: theme.text }]}>{t('qb.viewRecap')}</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>

                  {isOpen && (
                    <View style={[styles.pkgBody, { backgroundColor: theme.elevated, borderTopColor: theme.border }]}>
                      {pkg.chapters.map((ch) => {
                        let chAtt = 0;
                        let chTot = 0;
                        ch.subchapters.forEach((sc) => {
                          const st = subStats(sc.code, sourceFilter);
                          chAtt += st.attempted;
                          chTot += st.total;
                        });
                        const chOpen = Boolean(openChapters[ch.code]);
                        return (
                          <View
                            key={ch.code}
                            style={[styles.chapCard, { backgroundColor: theme.card, borderColor: theme.border }]}
                          >
                            <TouchableOpacity
                              onPress={() => {
                                triggerHaptic('selection');
                                setOpenChapters((prev) => ({ ...prev, [ch.code]: !prev[ch.code] }));
                              }}
                              style={styles.chapHead}
                            >
                              <View style={{ flex: 1, minWidth: 0 }}>
                                <Text style={[styles.chapCode, { color: theme.indigo }]}>{t('common.chapterWord')} {ch.displayCode || formatDisplayCode(ch.code)}</Text>
                                <Text style={[styles.chapTitle, { color: theme.text }]}>
                                  {getDynamicText(`qb:ch:${ch.code}:t`, ch.title, { lang: languageCode, autoQueue: true })}
                                </Text>
                                <Text style={[styles.chapMeta, { color: theme.muted }]}>
                                  {t('qb.subchaptersCount')} {ch.subchapters.length} | {t('qb.progressWork')}: {chAtt}/{chTot}
                                </Text>
                              </View>
                              <Ionicons
                                name={chOpen ? 'chevron-up' : 'chevron-down'}
                                size={18}
                                color={theme.muted}
                              />
                            </TouchableOpacity>

                            {chOpen && (
                              <View style={[styles.subList, { borderTopColor: theme.border }]}>
                                {ch.subchapters.map((sc) => {
                                  const st = subStats(sc.code, sourceFilter);
                                  const visibleTot = st.total;
                                  const done = st.attempted >= visibleTot && visibleTot > 0;
                                  const subRes = subchapterResultsBag[sc.code] || null;
                                  const hasSaved = Boolean(subRes) || st.attempted > 0;
                                  const scoreVal = subRes
                                    ? Number(subRes.scorePercent) || 0
                                    : st.attempted > 0
                                      ? Math.round((st.correct / Math.max(1, visibleTot)) * 100)
                                      : 0;
                                  return (
                                    <TouchableOpacity
                                      key={sc.code}
                                      onPress={() => openWorkspace(sc.code, 'latihan', null)}
                                      style={[styles.subRow, { borderBottomColor: theme.border }]}
                                    >
                                      <View style={styles.subLeftCol}>
                                        <Text style={[styles.subTitle, { color: theme.text }]}>
                                          <Text style={{ color: theme.indigo }}>({formatDisplayCode(sc.code)})</Text> -{' '}
                                          {getDynamicText(`qb:sub:${sc.code}:t`, sc.title, { lang: languageCode, autoQueue: true })}
                                        </Text>

                                        <View style={styles.subMetaRow}>
                                          {(() => {
                                            const dm = DIFFICULTY_LEVELS[sc.difficulty] || DIFFICULTY_LEVELS.menengah;
                                            const diffKey = sc.difficulty === 'standar' ? 'qb.diffStandard' : sc.difficulty === 'ekstrem' ? 'qb.diffExtreme' : 'qb.diffMedium';
                                            return (
                                              <View style={[styles.subDiffPill, { backgroundColor: dm.bg }]}>
                                                <Text style={[styles.subDiffTxt, { color: dm.color }]} numberOfLines={1}>
                                                  {t(diffKey)}
                                                </Text>
                                              </View>
                                            );
                                          })()}
                                          <Text style={[styles.subProgTxt, { color: theme.muted }]} numberOfLines={1}>
                                            {t('qb.progressWork')}:{' '}
                                            <Text style={{ fontWeight: '900', color: done ? theme.accentDark : '#EA580C' }}>
                                              {st.attempted}
                                            </Text>
                                            /{visibleTot}
                                            {done ? ` · ${t('qb.completedWord')}` : ''}
                                          </Text>
                                          {hasSaved && (
                                            <View
                                              style={[
                                                styles.scoreMiniPill,
                                                scoreVal >= 80
                                                  ? { backgroundColor: '#D1FAE5' }
                                                  : scoreVal >= 60
                                                    ? { backgroundColor: '#FEF3C7' }
                                                    : { backgroundColor: '#FFE4E6' },
                                              ]}
                                            >
                                              <Text
                                                style={{
                                                  fontSize: 10,
                                                  fontWeight: '900',
                                                  color: scoreVal >= 80 ? '#065F46' : scoreVal >= 60 ? '#92400E' : '#BE123C',
                                                }}
                                                numberOfLines={1}
                                              >
                                                {t('qb.scoreLabel')} {scoreVal}%
                                              </Text>
                                            </View>
                                          )}
                                        </View>

                                        {Array.isArray(sc.mediaBadges) && sc.mediaBadges.length > 0 ? (
                                          <View style={styles.subMediaBadgeWrap}>
                                            <QuestionMediaBadges badges={sc.mediaBadges} maxCount={3} />
                                          </View>
                                        ) : null}
                                      </View>

                                      <View style={styles.subRightCol}>
                                        {hasSaved && (
                                          <TouchableOpacity
                                            onPress={(e) => {
                                              e.stopPropagation?.();
                                              openWorkspace(sc.code, 'latihan', 1, { openResult: true });
                                            }}
                                            style={[styles.subResultBtn, { backgroundColor: theme.elevated, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 4 }]}
                                          >
                                            <Ionicons name="bar-chart-outline" size={11} color={theme.text} />
                                            <Text style={[styles.subResultBtnTxt, { color: theme.text }]} numberOfLines={1}>
                                              {t('qb.viewResultBtn')}
                                            </Text>
                                          </TouchableOpacity>
                                        )}
                                        <View style={[styles.countBox, { backgroundColor: theme.elevated }]}>
                                          <Text style={[styles.countBig, { color: theme.text }]}>{visibleTot}</Text>
                                          <Text style={[styles.countLbl, { color: theme.muted }]} numberOfLines={1}>
                                            {t('qb.questionsUnit')}
                                          </Text>
                                        </View>
                                      </View>
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {screenMode === 'list' ? (
          <OsnQuestionBankSection
            grade={activeGrade}
            uid={state?.user?.id || ''}
            theme={theme}
            isDark={isDark}
          />
        ) : null}
      </ScrollView>

      {/* Bottom Sheet Filter Lengkap (flexWrap: 'wrap'; centered 540dp dialog on Tablet) */}
      <Modal visible={filterModalOpen} transparent animationType={isTablet ? 'fade' : 'slide'} onRequestClose={() => setFilterModalOpen(false)}>
        <View style={[styles.modalBackdrop, { justifyContent: isTablet ? 'center' : 'flex-end', padding: isTablet ? 24 : 0 }]}>
          {!isTablet ? <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setFilterModalOpen(false)} /> : null}
          <View
            style={{
              backgroundColor: theme.surfaceElevated || theme.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderBottomLeftRadius: isTablet ? 24 : 0,
              borderBottomRightRadius: isTablet ? 24 : 0,
              borderWidth: isTablet ? 1 : 0,
              borderTopWidth: 1,
              borderColor: theme.border,
              maxHeight: '84%',
              maxWidth: isTablet ? 540 : undefined,
              width: '100%',
              alignSelf: 'center',
              paddingTop: 12,
              paddingBottom: isTablet ? 16 : Math.max(insets.bottom, 16),
            }}
          >
            {/* Sheet Handle + Header */}
            <View style={{ alignItems: 'center', marginBottom: 8 }}>
              <View style={{ width: 40, height: 4, borderRadius: 99, backgroundColor: theme.borderStrong || theme.border }} />
            </View>
            <View style={[styles.rowBetween, { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.borderSubtle || theme.border }]}>
              <Text style={[typography.h3, { color: theme.text }]}>
                {`Filter Bank Soal · Kelas ${activeGrade}`}
              </Text>
              <TouchableOpacity
                onPress={() => setFilterModalOpen(false)}
                style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: theme.bgSoft || theme.elevated, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="close" size={19} color={theme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 16, gap: 18 }}
              showsVerticalScrollIndicator={false}
            >
              {/* 1. Paket */}
              <View style={{ gap: 8 }}>
                <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>Paket Soal</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {gradeFilterOptions.map((opt) => {
                    const active = draftFilterId === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        onPress={() => {
                          triggerHaptic('selection');
                          setDraftFilterId(opt.id);
                        }}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 9,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                          borderColor: active ? theme.accent : theme.border,
                        }}
                      >
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: active ? theme.accent : theme.text }}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* 2. Level Kesulitan (LOTS / MOTS / HOTS) */}
              <View style={{ gap: 8 }}>
                <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>Level Kesulitan</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {DIFFICULTY_FILTERS.map((d) => {
                    const active = draftDifficulty === d.id;
                    return (
                      <TouchableOpacity
                        key={d.id}
                        onPress={() => {
                          triggerHaptic('selection');
                          setDraftDifficulty(d.id);
                        }}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 9,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                          borderColor: active ? theme.accent : theme.border,
                        }}
                      >
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: active ? theme.accent : theme.text }}>
                          {d.id === 'all' ? 'Semua Level' : d.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* 3. Format Soal (Pilihan Ganda / Tabel / Grafik & Kurva / Matriks B/S) */}
              <View style={{ gap: 8 }}>
                <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>Format Soal</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {FORMAT_FILTERS.map((ff) => {
                    const active = draftFormat === ff.id;
                    const cleanLabel =
                      ff.id === 'pg'
                        ? 'Pilihan Ganda'
                        : ff.id === 'visual'
                          ? 'Grafik & Kurva'
                          : ff.id === 'table'
                            ? 'Tabel'
                            : ff.id === 'matrix_tf'
                              ? 'Matriks B/S'
                              : 'Semua Format';
                    return (
                      <TouchableOpacity
                        key={ff.id}
                        onPress={() => {
                          triggerHaptic('selection');
                          setDraftFormat(ff.id);
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          paddingHorizontal: 12,
                          paddingVertical: 9,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                          borderColor: active ? theme.accent : theme.border,
                        }}
                      >
                        <Ionicons name={ff.icon} size={14} color={active ? theme.accent : theme.muted} />
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: active ? theme.accent : theme.text }}>
                          {cleanLabel}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* 4. Sumber Soal (Buku Paket / Arsip Internet / Adaptif AI) */}
              <View style={{ gap: 8 }}>
                <Text style={[typography.label, { color: theme.text, fontWeight: '800' }]}>Sumber Soal</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {SOURCE_FILTERS.map((sf) => {
                    const active = draftSource === sf.id;
                    const cnt = gradeSourceCounts[sf.id] ?? 0;
                    const cleanSource =
                      sf.id === 'textbook'
                        ? 'Buku Paket'
                        : sf.id === 'internet_archive'
                          ? 'Arsip Internet'
                          : sf.id === 'ai_generated'
                            ? 'Adaptif AI'
                            : 'Semua Sumber';
                    return (
                      <TouchableOpacity
                        key={sf.id}
                        onPress={() => {
                          triggerHaptic('selection');
                          setDraftSource(sf.id);
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                          paddingHorizontal: 12,
                          paddingVertical: 9,
                          borderRadius: 12,
                          borderWidth: 1.5,
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                          borderColor: active ? theme.accent : theme.border,
                        }}
                      >
                        <Ionicons name={sf.icon} size={14} color={active ? theme.accent : theme.muted} />
                        <Text style={{ fontSize: 12.5, fontWeight: '700', color: active ? theme.accent : theme.text }}>
                          {`${cleanSource} (${cnt})`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </ScrollView>

            {/* Footer Actions: Reset & Terapkan Filter */}
            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                paddingHorizontal: 20,
                paddingTop: 12,
                borderTopWidth: 1,
                borderTopColor: theme.borderSubtle || theme.border,
              }}
            >
              <AppButton
                title="Reset"
                variant="secondary"
                noTranslate
                onPress={() => {
                  setDraftFilterId('all');
                  setDraftDifficulty('all');
                  setDraftFormat('all');
                  setDraftSource('all');
                  setFilterId('all');
                  setDifficultyFilter('all');
                  setFormatFilter('all');
                  setSourceFilter('all');
                  if (screenMode === 'recap') setScreenMode('list');
                  setFilterModalOpen(false);
                }}
                style={{ flex: 0.42 }}
              />
              <AppButton
                title="Terapkan Filter"
                variant="primary"
                noTranslate
                onPress={() => {
                  setFilterId(draftFilterId);
                  setDifficultyFilter(draftDifficulty);
                  setFormatFilter(draftFormat);
                  setSourceFilter(draftSource);
                  if (screenMode === 'recap') setScreenMode('list');
                  setFilterModalOpen(false);
                }}
                style={{ flex: 0.58 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={tryoutPickerOpen} transparent animationType={isTablet ? 'fade' : 'slide'} onRequestClose={() => setTryoutPickerOpen(false)}>
        <View style={[styles.modalBackdrop, isTablet && { justifyContent: 'center', padding: 24 }]}>
          <View style={[styles.modalCard, isTablet && { maxWidth: 540, width: '100%', alignSelf: 'center', borderRadius: 24 }, { maxHeight: '78%', backgroundColor: theme.card }]}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '900', fontSize: 16, color: theme.text }}>
                {t('qb.mixedTryoutTitle', { grade: activeGrade })}
              </Text>
              <TouchableOpacity onPress={() => setTryoutPickerOpen(false)}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>
            <TactileButton
              title={t('qb.mixedTryoutBtn')}
              color={COLORS.green}
              borderBottomColor={COLORS.greenDark}
              size="sm"
              style={{ marginTop: 10 }}
              onPress={() => {
                setTryoutPickerOpen(false);
                openMixedTryout(15);
              }}
            />
            <ScrollView style={{ marginTop: 10 }}>
              {allowedPackages.flatMap((p) => p.chapters.flatMap((c) => c.subchapters)).slice(0, 14).map((sc) => (
                <TouchableOpacity
                  key={sc.code}
                  onPress={() => {
                    setTryoutPickerOpen(false);
                    openWorkspace(sc.code, 'tryout', 1);
                  }}
                  style={[styles.tryItem, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                >
                  <Text style={{ fontWeight: '900', fontSize: 12.5, color: theme.indigo }}>
                    ({formatDisplayCode(sc.code)}) · {sc.questionCount} {t('qb.questionsUnit')} · {formatTimer(sc.questionCount * 90)}
                  </Text>
                  <Text style={{ fontWeight: '700', fontSize: 12.5, color: theme.text, marginTop: 2 }}>
                    {getDynamicText(`qb:sub:${sc.code}:t`, sc.title, { lang: languageCode, autoQueue: true })}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: 16, paddingBottom: 34, gap: 14 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  topCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    gap: 10,
    ...UI.cardShadow,
  },
  titleIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topPill: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    backgroundColor: '#ECFDF5',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  topPillTxt: { fontSize: 10.5, fontWeight: '800', color: COLORS.greenDark },
  globalProgressPill: {
    flexShrink: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
    borderWidth: 1,
  },
  globalProgressTxt: { fontSize: 11.5, fontWeight: '800', color: COLORS.greenDark },
  pageTitle: { fontSize: 18.5, fontWeight: '800', color: COLORS.ink },
  pageSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, lineHeight: 17 },
  compactFilterRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pkgTriggerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 148,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 11,
    borderWidth: 1,
  },
  pkgTriggerTxt: { fontSize: 11.5, fontWeight: '700', flexShrink: 1 },
  diffChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  sourceBarWrap: {
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 6,
  },
  sourceLabelTxt: { fontSize: 11.5, fontWeight: '700' },
  sourceTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  sourceTabPillActive: {
    borderBottomWidth: 2,
  },
  filterDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  filterDropdownTxt: { flex: 1, fontSize: 12.5, fontWeight: '700', color: COLORS.ink },

  hubScroll: { gap: 10, paddingVertical: 2 },
  hubCard: {
    width: 176,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 6,
    ...UI.cardShadow,
  },
  hubIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.ink },
  hubSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, lineHeight: 16 },

  pkgCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...UI.cardShadow,
  },
  pkgHead: { padding: 15 },
  pkgBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 7 },
  codePill: { borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  codePillTxt: { fontSize: 11, fontWeight: '900' },
  totalPill: { backgroundColor: '#F1F5F9', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3 },
  totalPillTxt: { fontSize: 10.5, fontWeight: '900', color: COLORS.ink2 },
  progPill: { backgroundColor: '#FFF7ED', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3, borderWidth: 1, borderColor: '#FED7AA' },
  progPillTxt: { fontSize: 10.5, fontWeight: '800', color: '#C2410C' },
  pkgTitle: { fontSize: 14.5, fontWeight: '900', color: COLORS.ink, lineHeight: 20 },
  pkgSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 3 },
  pkgBarRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  progTrack: { flex: 1, height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 99 },
  recapMiniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  recapMiniBtnTxt: { fontSize: 11, fontWeight: '800', color: COLORS.ink },

  pkgBody: { backgroundColor: '#F8FAFC', padding: 11, gap: 9, borderTopWidth: 1.5, borderTopColor: COLORS.border },
  chapCard: { backgroundColor: '#FFFFFF', borderRadius: 15, borderWidth: 1.5, borderColor: COLORS.border, overflow: 'hidden' },
  chapHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  chapCode: { fontSize: 10.5, fontWeight: '900', color: COLORS.indigo },
  chapTitle: { fontSize: 13.5, fontWeight: '900', color: COLORS.ink, marginTop: 2 },
  chapMeta: { fontSize: 11, fontWeight: '700', color: COLORS.muted, marginTop: 3 },

  subList: { borderTopWidth: 1, borderTopColor: COLORS.border },
  subRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  subLeftCol: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  subRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    gap: 6,
    flexShrink: 0,
  },
  subTitle: { fontSize: 12.5, fontWeight: '800', color: COLORS.ink, lineHeight: 19, flexShrink: 1 },
  subMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  subDiffPill: {
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    flexShrink: 0,
  },
  subDiffTxt: { fontSize: 10, fontWeight: '800' },
  subMediaBadgeWrap: {
    width: '100%',
  },
  subProgTxt: { fontSize: 11, fontWeight: '700', color: COLORS.muted, lineHeight: 15 },
  countBox: {
    minWidth: 52,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    flexShrink: 0,
  },
  countBig: { fontSize: 15, fontWeight: '900', color: COLORS.ink },
  countLbl: { fontSize: 9, fontWeight: '900', color: COLORS.muted },

  /* Workspace */
  wsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  wsCode: { fontSize: 10.5, fontWeight: '900', color: COLORS.indigoDark },
  wsTitle: { fontSize: 13.5, fontWeight: '900', color: COLORS.ink },
  timerBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, borderWidth: 1, borderColor: '#FCD34D' },
  timerBadgeTxt: { fontSize: 12.5, fontWeight: '900', color: '#B45309' },

  wsSubBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modeSwitchRow: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 10, padding: 3, gap: 3 },
  modePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  modePillActive: { backgroundColor: '#FFFFFF' },
  modePillTxt: { fontSize: 11.5, fontWeight: '800', color: COLORS.muted },
  modePillTxtActive: { color: COLORS.indigoDark },
  gridOpenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  gridOpenTxt: { fontSize: 12, fontWeight: '900', color: COLORS.indigoDark },

  wsScroll: { padding: 14, paddingBottom: 30 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 15,
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#C7D2FE',
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  loadingTitle: { fontSize: 14, fontWeight: '900', color: COLORS.ink, textAlign: 'center' },
  loadingSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, textAlign: 'center', lineHeight: 17 },

  typeBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  typeBadgeTxt: { fontSize: 10.5, fontWeight: '900' },
  cogBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  cogBadgeTxt: { fontSize: 10.5, fontWeight: '900', color: COLORS.ink2 },
  flagBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  flagBtnActive: { backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: COLORS.amber },
  flagBtnTxt: { fontSize: 11, fontWeight: '900', color: COLORS.ink },

  stemTxt: { fontSize: 14, fontWeight: '600', color: COLORS.ink, lineHeight: 22, marginVertical: 14 },
  optCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: COLORS.border,
    padding: 11,
  },
  optCardSelected: { borderColor: COLORS.indigo, backgroundColor: '#EEF2FF' },
  optCardRight: { borderColor: COLORS.green, backgroundColor: '#ECFDF5' },
  optCardWrong: { borderColor: COLORS.amberDark, backgroundColor: '#FFF7ED' },
  optLetterBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLetterTxt: { fontSize: 12.5, fontWeight: '900', color: COLORS.ink },
  optTxt: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.ink, lineHeight: 19 },

  solBox: {
    marginTop: 14,
    backgroundColor: '#F0FDF4',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.green,
    padding: 13,
  },
  solBoxErr: { backgroundColor: '#FFF7ED', borderColor: COLORS.amberDark },
  solTitle: { fontSize: 13.5, fontWeight: '900', color: COLORS.ink },
  formulaBox: {
    marginTop: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    padding: 8,
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.indigoDark,
  },
  solBody: { marginTop: 8, fontSize: 12.5, fontWeight: '600', color: COLORS.ink2, lineHeight: 19 },

  wsDock: {
    position: 'relative',
    zIndex: 20,
    elevation: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dockSideBtn: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionH: { fontSize: 15.5, fontWeight: '900', color: COLORS.ink },
  statsRow2: { flexDirection: 'row', gap: 10, marginTop: 10 },
  miniMetric: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 10,
  },
  miniK: { fontSize: 10.5, fontWeight: '800', color: COLORS.muted },
  miniV: { fontSize: 14.5, fontWeight: '900', color: COLORS.ink, marginTop: 2 },
  wrongRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  retryPill: { backgroundColor: COLORS.indigo, paddingHorizontal: 11, paddingVertical: 6, borderRadius: 9 },

  irtCard: {
    backgroundColor: COLORS.indigo,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  reportRow: {
    marginTop: 10,
    backgroundColor: '#F8FAFC',
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 11,
  },
  askTutorMini: {
    marginTop: 8,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    alignSelf: 'flex-start',
  },
  askTutorMiniTxt: { fontSize: 11.5, fontWeight: '900', color: COLORS.indigoDark },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
  },
  filterOptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  filterOptActive: { backgroundColor: '#ECFDF5', borderColor: COLORS.green },
  tryItem: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 8,
    backgroundColor: '#F8FAFC',
  },
  numGridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  numGridCell: {
    width: '17%',
    minWidth: 46,
    height: 40,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLegendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  gridLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  gridLegendTxt: { fontSize: 11.5, fontWeight: '800', color: COLORS.muted },

  quickFinishPill: {
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  quickFinishTxt: { fontSize: 11.5, fontWeight: '900', color: '#FFFFFF' },

  retryBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#FCD34D',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginBottom: 10,
  },
  retryBannerTxt: { fontSize: 11.5, fontWeight: '800', color: '#92400E' },

  scoreMiniPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  subResultBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 9,
  },
  subResultBtnTxt: { fontSize: 10.5, fontWeight: '900', color: COLORS.ink },

  /* Result & Review Screen */
  resultHeroCard: {
    borderRadius: 22,
    borderWidth: 2,
    padding: 18,
    alignItems: 'center',
  },
  scoreRingWrap: {
    width: 118,
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPctTxt: { fontSize: 27, fontWeight: '900', color: COLORS.ink, lineHeight: 30 },
  ringLblTxt: { fontSize: 9, fontWeight: '900', color: COLORS.muted, letterSpacing: 0.5, marginTop: 2 },
  predPill: {
    marginTop: 10,
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 99,
  },
  predPillTxt: { fontSize: 12.5, fontWeight: '900' },
  resultTitleTxt: { fontSize: 17, fontWeight: '900', color: COLORS.ink, marginTop: 8, textAlign: 'center' },
  resultSubTitleTxt: { fontSize: 13, fontWeight: '800', color: COLORS.ink2, marginTop: 2, textAlign: 'center' },
  resultPredSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 5, textAlign: 'center', lineHeight: 17 },
  resultMetaRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 10 },
  metaChip: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  metaChipTxt: { fontSize: 11, fontWeight: '800', color: COLORS.ink2 },

  statGrid4: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statBox: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 2,
    padding: 12,
  },
  statBoxGreen: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  statBoxRed: { backgroundColor: '#FFF1F2', borderColor: '#FECDD3' },
  statBoxGray: { backgroundColor: '#F8FAFC', borderColor: '#CBD5E1' },
  statBoxAmber: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  statBoxK: { fontSize: 11, fontWeight: '800', color: COLORS.ink2 },
  statBoxV: { fontSize: 19, fontWeight: '900', color: COLORS.ink, marginTop: 3 },
  statBoxSub: { fontSize: 10.5, fontWeight: '700', color: COLORS.muted, marginTop: 2 },

  revTabBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginTop: 12,
    marginBottom: 4,
  },
  revTabBtn: {
    flexGrow: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
  },
  revTabBtnActive: { backgroundColor: '#FFFFFF' },
  revTabTxt: { fontSize: 11.5, fontWeight: '800', color: COLORS.muted },
  revTabTxtActive: { color: COLORS.indigoDark },
  emptyRevBox: {
    padding: 18,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginTop: 10,
  },
  revAnsPair: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 7,
  },
  ansChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  ansChipTxt: { fontSize: 11, fontWeight: '800' },
  revSnippet: { fontSize: 12, fontWeight: '600', color: COLORS.ink2, marginTop: 7, lineHeight: 18 },
  revActionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 9 },
  expToggleBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  expToggleTxt: { fontSize: 11, fontWeight: '900', color: COLORS.ink },
  revExpPanel: {
    marginTop: 9,
    backgroundColor: '#FFFFFF',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
  },
  revKeyFullBox: {
    marginTop: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 8,
  },
  cancelModalBtn: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeSwitcherRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  gradeSwitchPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
});
