import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  BackHandler,
  Image,
  ImageBackground,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { AppCard, CelebrationModal, EmptyState, StatusBarShield, triggerHaptic } from '../components/ui';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';
import { useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateQuestionObject, translateStoryObject } from '../i18n/content-translator';
import {
  buildPosNodes,
  EXPEDITION_LEVELS,
  findActiveMountainTarget as findCanonicalActiveMountainTarget,
  formatElevation,
  getMountainEntry,
  getQuestionsCountForMountain,
  hasMountainConquered,
  isMountainUnlocked,
  LEVEL_BY_NUM,
  MOUNTAIN_BY_ID,
  MOUNTAINS,
  summarizeExpedition,
} from '../data/mountains-expedition';
import {
  getJumpTestConfig,
  getMountainAllSteps,
  normalizeMountainProgress as normalizeMountainProgressFallback,
} from '../data/mountain-chapter-config';
import { getRakaPathAsset } from '../data/raka-path-assets';
import { MOUNTAIN_CARDS, MOUNTAIN_ICONS } from '../data/mountain-manifest';
import {
  buildWrongQuestionsTutorPrompt,
  getLevelIntroStory,
  getMountainStory,
  getPosBubbleTip,
  maxOxygenForLevel,
} from '../data/expedition-stories';
import {
  ensureExpeditionBgm,
  playSfx,
  setAudioPreferences,
  startExpeditionBgm,
  stopExpeditionBgm,
} from '../core/expedition-audio';
import { CHAPTERS } from '../data/curriculum-data';
import {
  drawMountainQuestionsAsync,
  recordWrongQuestionsAsync,
} from '../utils/mountain-question-engine';
import { buildMountainTrailModel } from '../utils/mountain-path-helpers';
import MountainWindingTrailView from '../components/MountainWindingTrailView';
import {
  ChestStepModal,
  ConceptStepModal,
  JumpTestConfirmModal,
  MatchGameModal,
} from '../components/MountainStepModals';
import QuizBattleModal from '../components/QuizBattleModal';
import {
  ExpeditionStoryModal,
  PassportBookModal,
  SummitPassportModal,
} from '../components/ExpeditionModals';

function localizeBloomLabel(raw, t) {
  const s = String(raw || '').toLowerCase();
  if (!s) return t('mtn.bloomHotsGeneric');
  if (s.includes('endless') || s.includes('maraton')) return t('mtn.bloomEndless');
  if (s.includes('c1') && s.includes('c2')) return t('mtn.bloomC1C2');
  if (s.includes('c2') && s.includes('c3')) return t('mtn.bloomC2C3');
  if (s.includes('c3') && s.includes('c4')) return t('mtn.bloomC3C4');
  if (s.includes('c4') && s.includes('c5')) return t('mtn.bloomC4C5');
  if (s.includes('c5') && s.includes('c6')) return t('mtn.bloomC5C6');
  if (s.includes('c4') && (s.includes('dalam') || s.includes('mendalam'))) return t('mtn.bloomC4Deep');
  if (s.includes('c2')) return t('mtn.bloomC2');
  if (s.includes('c3')) return t('mtn.bloomC3');
  if (s.includes('c4')) return t('mtn.bloomC4');
  if (s.includes('c5')) return t('mtn.bloomC5');
  return raw;
}

function StarRow({ stars = 0, compact = false, mini = false }) {
  const n = Math.max(0, Math.min(3, Number(stars) || 0));
  if (mini) {
    return (
      <View style={styles.starRow}>
        <Ionicons name="star" size={12} color="#FBBF24" />
        <Text style={styles.starCountTxt}>{n}/3</Text>
      </View>
    );
  }
  return (
    <View style={styles.starRow}>
      {[1, 2, 3].map((i) => (
        <Ionicons
          key={i}
          name={i <= n ? 'star' : 'star-outline'}
          size={compact ? 11.5 : 14}
          color={i <= n ? '#FBBF24' : 'rgba(255,255,255,0.42)'}
        />
      ))}
      <Text style={styles.starCountTxt}>{n}/3</Text>
    </View>
  );
}

export const QUICK_JUMP_SEGMENTS = Object.freeze([
  Object.freeze({ id: 'lv1_5', label: 'Lv. 1-5', minLevel: 1, maxLevel: 5, targetLevel: 1, isSecret: false }),
  Object.freeze({ id: 'lv6_10', label: 'Lv. 6-10', minLevel: 6, maxLevel: 10, targetLevel: 6, isSecret: false }),
  Object.freeze({ id: 'lv11_15', label: 'Lv. 11-15', minLevel: 11, maxLevel: 15, targetLevel: 11, isSecret: false }),
  Object.freeze({ id: 'lv16_20', label: 'Lv. 16-20', minLevel: 16, maxLevel: 20, targetLevel: 16, isSecret: false }),
  Object.freeze({ id: 'secret', label: '★ Rahasia', minLevel: 21, maxLevel: 21, targetLevel: 21, isSecret: true }),
]);

export function findActiveMountainTarget(expProgress) {
  return findCanonicalActiveMountainTarget(expProgress);
}

export default function MountainScreen({
  navigation,
  route,
  embedded = false,
  isActiveSegment = true,
  onTrailModeChange,
}) {
  const {
    state,
    userGrade,
    seasonState,
    unifiedProgress,
    updatePreferences,
    recordMountainStepCompletion,
    normalizeMountainProgress,
    markExpeditionStorySeen,
    markHybridQuestionsSeen,
    refreshAllFromCloud,
    refreshOnTabFocus,
  } = useSyncState();
  const { theme, isDark, languageCode, reduceMotion, t } = useTheme();
  const ob = useOnboarding();
  const { maybeShowInterstitialAfterCompletion } = useMonetization();
  const interstitialTaskRef = useRef(null);
  const lastInterstitialPosKeyRef = useRef('');

  useEffect(
    () => () => {
      try {
        interstitialTaskRef.current?.cancel?.();
      } catch (e) {}
    },
    []
  );

  const schedulePostPosInterstitial = useCallback(
    (posKey) => {
      const cleanKey = String(posKey || '').trim();
      if (cleanKey && lastInterstitialPosKeyRef.current === cleanKey) return;
      if (cleanKey) lastInterstitialPosKeyRef.current = cleanKey;
      try {
        interstitialTaskRef.current?.cancel?.();
      } catch (e) {}
      interstitialTaskRef.current = scheduleAfterInteractions(() => {
        interstitialTaskRef.current = null;
        maybeShowInterstitialAfterCompletion('mountain_pos').catch(() => {});
      }, 180);
    },
    [maybeShowInterstitialAfterCompletion]
  );
  const trTick = useContentTranslationTick();
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = embedded ? 12 : Math.max(insets.top, androidTop, 20) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 124;

  const isScreenFocused = useIsFocused();
  const initialMountainFromRoute = useMemo(() => {
    const p = route?.params;
    if (!p) return null;
    const rawSeg = String(p.initialSegment || p.segment || p.tab || '').trim().toLowerCase();
    const isGunungIntent = !rawSeg || rawSeg === 'gunung';
    if (!isGunungIntent) return null;
    const explicitId = p.mountainId ? String(p.mountainId).trim() : '';
    const hasIntent = Boolean(p.openActiveMountain || explicitId || p.nonce);
    if (!hasIntent) return null;
    const initProg = state?.mountainExpeditionProgress || {
      mountains: {},
      unlockedRewards: [],
      seenStories: { levels: [], summits: [] },
    };
    const mtn =
      (explicitId && MOUNTAIN_BY_ID[explicitId] && isMountainUnlocked(explicitId, initProg)
        ? MOUNTAIN_BY_ID[explicitId]
        : null) || findActiveMountainTarget(initProg);
    return mtn?.id || null;
  }, []);
  const [activeMountainId, setActiveMountainId] = useState(initialMountainFromRoute);
  const [filterMode, setFilterMode] = useState('all');
  const [activeQuickSegment, setActiveQuickSegment] = useState('lv1_5');
  const [celebrateVictory, setCelebrateVictory] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncToast, setSyncToast] = useState(null);
  const syncToastTimerRef = useRef(null);
  const worldScrollRef = useRef(null);
  const levelOffsetsRef = useRef({});
  const pendingScrollLevelRef = useRef(null);

  const scrollToLevelSafely = useCallback((targetLevel) => {
    const lvNum = Math.max(1, Math.min(21, Number(targetLevel) || 1));
    const scrollView = worldScrollRef.current;
    if (!scrollView) return;
    const offsets = levelOffsetsRef.current || {};
    let y = offsets[lvNum];
    if (typeof y !== 'number' || !Number.isFinite(y)) {
      const nearestKey = Object.keys(offsets)
        .map(Number)
        .filter((k) => Number.isFinite(k) && k >= lvNum)
        .sort((a, b) => a - b)[0];
      if (nearestKey !== undefined) y = offsets[nearestKey];
    }
    if (typeof y === 'number' && Number.isFinite(y)) {
      scrollView.scrollTo({ y: Math.max(0, y - 10), animated: true });
    } else if (lvNum >= 20 && typeof scrollView.scrollToEnd === 'function') {
      scrollView.scrollToEnd({ animated: true });
    }
  }, []);

  useEffect(() => {
    const pendingLv = pendingScrollLevelRef.current;
    if (!pendingLv || filterMode !== 'all') return undefined;
    const timer = setTimeout(() => {
      scrollToLevelSafely(pendingLv);
      pendingScrollLevelRef.current = null;
    }, 80);
    return () => clearTimeout(timer);
  }, [filterMode, scrollToLevelSafely]);

  const showSyncToast = useCallback((ok, text) => {
    clearTimeout(syncToastTimerRef.current);
    setSyncToast({ ok: Boolean(ok), text: String(text || '') });
    syncToastTimerRef.current = setTimeout(() => setSyncToast(null), 3200);
  }, []);

  useEffect(() => () => clearTimeout(syncToastTimerRef.current), []);

  /* Phase 2-3 Modals State */
  const [storyModal, setStoryModal] = useState(null);
  const [passportBookOpen, setPassportBookOpen] = useState(false);
  const [passportCelebration, setPassportCelebration] = useState(null);
  const [lastPosResult, setLastPosResult] = useState(null);
  const [posCelebration, setPosCelebration] = useState(null);
  const [solunaName, setSolunaName] = useState('Luna');

  useEffect(() => {
    const uid = state?.user?.id;
    if (!uid) return;
    readCachedSolunaSnapshot(uid).then((snap) => {
      if (snap?.name) setSolunaName(snap.name);
    });
  }, [state?.user?.id]);

  /* Quiz & 7-Step Modals State */
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizPosNode, setQuizPosNode] = useState(null);
  const [quizStepCtx, setQuizStepCtx] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [finishRewardBanner, setFinishRewardBanner] = useState(null);
  const [extraO2Bonus, setExtraO2Bonus] = useState(0);
  const [conceptModal, setConceptModal] = useState(null);
  const [chestModal, setChestModal] = useState(null);
  const [matchModal, setMatchModal] = useState(null);
  const [jumpConfirmModal, setJumpConfirmModal] = useState(null);

  /* Preferensi Audio & Cerita tersinkron ke Supabase profiles.preferences */
  const sfxOn = state?.prefs?.expeditionSfx !== false;
  const bgmOn = state?.prefs?.expeditionBgm !== false;
  const storiesOn = state?.prefs?.showExpeditionStories !== false;
  const hapticsOn = state?.prefs?.haptics !== false;

  const bgmOnRef = useRef(bgmOn);
  const activeLevelRef = useRef(1);
  const isFocusedRef = useRef(false);
  bgmOnRef.current = bgmOn;
  activeLevelRef.current =
    activeMountainId && MOUNTAIN_BY_ID[activeMountainId] ? MOUNTAIN_BY_ID[activeMountainId].level : 1;

  /* Sinkronkan preferensi SFX/BGM dan pindah trek zona halus tanpa memutus musik */
  useEffect(() => {
    setAudioPreferences({ sfx: sfxOn, bgm: bgmOn });
    if (bgmOn && isFocusedRef.current) {
      startExpeditionBgm(activeLevelRef.current);
    }
  }, [sfxOn, bgmOn, activeMountainId]);

  /* Fokus tab Gunung: tarik progres terbaru dari Supabase & putar BGM; stop hanya saat benar-benar meninggalkan tab */
  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      refreshOnTabFocus?.();
      if (bgmOnRef.current) {
        startExpeditionBgm(activeLevelRef.current);
      }
      return () => {
        isFocusedRef.current = false;
        stopExpeditionBgm();
      };
    }, [refreshOnTabFocus])
  );

  /* Pause/Resume BGM mengikuti AppState foreground/background */
  useEffect(() => {
    const appSub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') {
        stopExpeditionBgm();
      } else if (isFocusedRef.current && bgmOnRef.current) {
        startExpeditionBgm(activeLevelRef.current);
      }
    });
    return () => {
      appSub?.remove?.();
    };
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await refreshAllFromCloud?.();
      if (res && res.ok) {
        const xpFmt = Number(res.xp || 0).toLocaleString('id-ID');
        showSyncToast(true, `Sinkronisasi berhasil · ${xpFmt} XP`);
      } else {
        showSyncToast(false, `Sinkronisasi gagal: ${res?.error || 'Periksa koneksi internet'}`);
      }
    } catch (e) {
      showSyncToast(false, `Sinkronisasi gagal: ${e?.message || 'Koneksi terganggu'}`);
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllFromCloud, showSyncToast]);

  /* Stopwatch Speedrun — mulai STOPPED di 00:00.00 */
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const swStartRef = useRef(0);
  const swAccumRef = useRef(0);

  useEffect(() => {
    if (!swRunning || quizOpen) return undefined;
    if (!swStartRef.current) {
      swStartRef.current = Date.now();
    }
    const id = setInterval(() => {
      if (swStartRef.current) {
        setSwElapsedMs(swAccumRef.current + (Date.now() - swStartRef.current));
      }
    }, 100);
    return () => clearInterval(id);
  }, [swRunning, quizOpen]);

  const handleToggleStopwatch = () => {
    if (hapticsOn) triggerHaptic('selection');
    if (swRunning) {
      if (swStartRef.current) {
        swAccumRef.current += Date.now() - swStartRef.current;
        swStartRef.current = 0;
      }
      setSwElapsedMs(swAccumRef.current);
      setSwRunning(false);
    } else {
      swStartRef.current = Date.now();
      setSwRunning(true);
    }
  };

  const handleResetStopwatch = () => {
    if (hapticsOn) triggerHaptic('selection');
    setSwRunning(false);
    swStartRef.current = 0;
    swAccumRef.current = 0;
    setSwElapsedMs(0);
  };

  // Sync Focus Trail Mode visibility with parent StudyHubScreen before paint (zero header flash)
  useLayoutEffect(() => {
    onTrailModeChange?.(Boolean(activeMountainId));
  }, [activeMountainId, onTrailModeChange]);

  useEffect(() => () => {
    onTrailModeChange?.(false);
  }, [onTrailModeChange]);

  const setBlockingModal = ob?.setBlockingModal;
  const hasMountainModalOpen = Boolean(
    quizOpen ||
      storyModal ||
      passportCelebration ||
      passportBookOpen ||
      posCelebration ||
      conceptModal ||
      chestModal ||
      matchModal ||
      jumpConfirmModal
  );

  useEffect(() => {
    setBlockingModal?.('mountain_modals', hasMountainModalOpen);
    return () => {
      setBlockingModal?.('mountain_modals', false);
    };
  }, [hasMountainModalOpen, setBlockingModal]);

  // Android hardware Back cleanly exits Mountain Detail back to the 20-Level Mountain Map
  useEffect(() => {
    if (!activeMountainId || !isScreenFocused || !isActiveSegment) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (
        quizOpen ||
        storyModal ||
        passportCelebration ||
        passportBookOpen ||
        posCelebration ||
        conceptModal ||
        chestModal ||
        matchModal ||
        jumpConfirmModal
      ) {
        return false;
      }
      onTrailModeChange?.(false);
      setSwRunning(false);
      setActiveMountainId(null);
      if (bgmOnRef.current) startExpeditionBgm(1);
      return true;
    });
    return () => sub.remove();
  }, [
    activeMountainId,
    isScreenFocused,
    isActiveSegment,
    chestModal,
    conceptModal,
    jumpConfirmModal,
    matchModal,
    passportBookOpen,
    passportCelebration,
    posCelebration,
    quizOpen,
    storyModal,
  ]);

  const expProgress = state?.mountainExpeditionProgress || {
    mountains: {},
    unlockedRewards: [],
    seenStories: { levels: [], summits: [] },
  };
  const summary = useMemo(() => summarizeExpedition(expProgress), [expProgress]);
  const activeMountain = activeMountainId ? MOUNTAIN_BY_ID[activeMountainId] : null;
  const activeEntry = useMemo(
    () => (activeMountain ? getMountainEntry(expProgress, activeMountain.id) : null),
    [expProgress, activeMountain]
  );

  const handleToggleSfx = () => {
    const next = !sfxOn;
    if (hapticsOn) triggerHaptic('selection');
    setAudioPreferences({ sfx: next });
    updatePreferences?.({ expeditionSfx: next });
    if (next) playSfx('step_pos');
  };

  const handleToggleBgm = (zoneLevel = 1) => {
    const next = !bgmOn;
    if (hapticsOn) triggerHaptic('selection');
    setAudioPreferences({ bgm: next });
    updatePreferences?.({ expeditionBgm: next });
    if (next) startExpeditionBgm(zoneLevel);
    else stopExpeditionBgm();
  };

  const renderAudioPills = (zoneLevel = 1, lightMode = false) => (
    <View style={styles.audioPillRow}>
      <TouchableOpacity
        onPress={handleToggleSfx}
        style={[
          styles.audioPill,
          lightMode && { backgroundColor: theme.elevated, borderColor: theme.border },
          sfxOn && styles.audioPillOn,
        ]}
      >
        <Ionicons
          name={sfxOn ? 'volume-high' : 'volume-mute'}
          size={13}
          color={sfxOn ? (lightMode ? '#047857' : '#A7F3D0') : (lightMode ? theme.muted : '#CBD5E1')}
        />
        <Text
          style={[
            styles.audioPillTxt,
            { color: sfxOn ? (lightMode ? '#047857' : '#A7F3D0') : (lightMode ? theme.muted : '#CBD5E1') },
          ]}
        >
          {t(sfxOn ? 'mtn.sfxOn' : 'mtn.sfxOff')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => handleToggleBgm(zoneLevel)}
        style={[
          styles.audioPill,
          lightMode && { backgroundColor: theme.elevated, borderColor: theme.border },
          bgmOn && styles.audioPillOn,
        ]}
      >
        <Ionicons
          name={bgmOn ? 'musical-notes' : 'musical-note-outline'}
          size={13}
          color={bgmOn ? (lightMode ? '#047857' : '#A7F3D0') : (lightMode ? theme.muted : '#CBD5E1')}
        />
        <Text
          style={[
            styles.audioPillTxt,
            { color: bgmOn ? (lightMode ? '#047857' : '#A7F3D0') : (lightMode ? theme.muted : '#CBD5E1') },
          ]}
        >
          {bgmOn ? 'BGM' : t('mtn.bgmOff')}
        </Text>
      </TouchableOpacity>
    </View>
  );

  const openMountainById = (mtn) => {
    if (!mtn) return;
    // Sinkronkan mode Focus Trail pada render batch yang sama agar header Belajar tidak pernah flash
    onTrailModeChange?.(true);
    handleResetStopwatch();
    setExtraO2Bonus(0);
    setConceptModal(null);
    setChestModal(null);
    setMatchModal(null);
    setJumpConfirmModal(null);
    setActiveMountainId(mtn.id);
    playSfx('step_pos');
    if (bgmOn) startExpeditionBgm(mtn.level);

    /* Dialog Cerita Progresif Raka: HANYA saat pertama kali membuka Level baru */
    const seenLevels = expProgress?.seenStories?.levels || [];
    const lvKey = String(mtn.level);
    if (storiesOn && !seenLevels.includes(lvKey)) {
      markExpeditionStorySeen?.('levels', lvKey);
      const lvStory = getLevelIntroStory(mtn.level);
      const mStory = getMountainStory(mtn.id);
      setStoryModal({
        story: { ...lvStory, fact: mStory.fact, econLink: mStory.econLink },
        ctaLabel: 'Siap Mendaki!',
        onAfter: null,
      });
    }
  };

  const expProgressRef = useRef(expProgress);
  expProgressRef.current = expProgress;
  const openMountainRef = useRef(openMountainById);
  openMountainRef.current = openMountainById;
  const lastHandledRouteNonceRef = useRef(
    initialMountainFromRoute
      ? (route?.params?.nonce ?? (route?.params?.mountainId ? `mtn:${route.params.mountainId}` : 'init-direct'))
      : null
  );

  // Direct entry into Focus Trail Mode from Beranda -> "Lanjut", Android Widget, or deep mountainId params
  useLayoutEffect(() => {
    const p = route?.params;
    if (!p) return;
    const rawSeg = String(p.initialSegment || p.segment || p.tab || '').trim().toLowerCase();
    const isGunungIntent = !rawSeg || rawSeg === 'gunung';
    if (!isGunungIntent) return;

    const explicitId = p.mountainId ? String(p.mountainId).trim() : '';
    const routeNonce =
      p.nonce ??
      (explicitId ? `mtn:${explicitId}` : p.openActiveMountain ? 'open-active' : null);
    if (!routeNonce || lastHandledRouteNonceRef.current === routeNonce) return;
    lastHandledRouteNonceRef.current = routeNonce;

    const curProg = expProgressRef.current;
    const targetMtn =
      (explicitId && MOUNTAIN_BY_ID[explicitId] && isMountainUnlocked(explicitId, curProg)
        ? MOUNTAIN_BY_ID[explicitId]
        : null) || findActiveMountainTarget(curProg);
    if (targetMtn) {
      openMountainRef.current?.(targetMtn);
    }
  }, [
    route?.params?.initialSegment,
    route?.params?.segment,
    route?.params?.tab,
    route?.params?.openActiveMountain,
    route?.params?.mountainId,
    route?.params?.nonce,
  ]);

  const loadStepQuestionsAndOpen = useCallback(
    async (mtn, posNode, { step = null, isJumpTest = false, isRetry = false } = {}) => {
      if (!mtn || !posNode || posNode.type === 'basecamp') return;
      if (hapticsOn) triggerHaptic('selection');
      playSfx('step_pos');
      if (bgmOn) ensureExpeditionBgm(mtn.level);
      if (!swRunning) {
        swStartRef.current = Date.now();
        setSwRunning(true);
      }

      const effStepType = isJumpTest
        ? 'jump_test'
        : String(step?.stepType || step?.stepId || 'boss').trim().toLowerCase();
      const effStepId = isJumpTest ? 'jump_test' : String(step?.stepId || effStepType).trim().toLowerCase();
      const qCount = isJumpTest
        ? Math.max(3, Number(step?.questionCount) || 5)
        : Math.max(2, Number(step?.questionCount) || getQuestionsCountForMountain(mtn));

      setQuizPosNode(posNode);
      setQuizStepCtx({
        posIndex: posNode.index,
        stepId: effStepId,
        stepType: effStepType,
        stepTitle: isJumpTest ? `Tes Loncat Pos ${posNode.index}` : (step?.title || `Pos ${posNode.index}`),
        isJumpTest: Boolean(isJumpTest),
        passThresholdPct: isJumpTest
          ? Number(step?.passThresholdPct) || 80
          : effStepId === 'boss'
            ? Number(step?.passThresholdPct) || 60
            : 0,
        step,
      });
      setFinishRewardBanner(null);
      setLastPosResult(null);
      setQuizQuestions([]);
      setQuizLoading(true);
      setQuizOpen(true);

      const seenIds = Array.isArray(state?.seenQuestionIds) ? state.seenQuestionIds : [];
      const activeUid = state?.user?.id || state?.user?.email || 'guest';
      try {
        const list = await drawMountainQuestionsAsync({
          mountainId: mtn.id,
          mountainLevel: mtn.level,
          posIndex: posNode.index,
          totalPos: mtn.postCount,
          grade: userGrade,
          count: qCount,
          stepId: effStepId,
          stepType: effStepType,
          isRetry,
          userId: activeUid,
          legacySeenIds: seenIds,
        });
        setQuizQuestions(list);
      } catch (e) {
        const fallback = await drawMountainQuestionsAsync({
          mountainId: mtn.id,
          mountainLevel: mtn.level,
          posIndex: posNode.index,
          totalPos: mtn.postCount,
          grade: userGrade,
          count: qCount,
          stepId: effStepId,
          stepType: effStepType,
          isRetry: true,
          userId: activeUid,
          autoRecord: false,
        }).catch(() => []);
        setQuizQuestions(fallback);
      } finally {
        setQuizLoading(false);
      }
    },
    [swRunning, hapticsOn, bgmOn, state?.seenQuestionIds, state?.user?.id, state?.user?.email, userGrade]
  );

  const translatedQuizQuestions = useMemo(
    () => quizQuestions.map((q) => translateQuestionObject(q, { lang: languageCode, autoQueue: true })),
    [quizQuestions, languageCode, trTick]
  );

  const handleFinishPosQuiz = useCallback(
    (score, total, answeredIds = [], meta = {}) => {
      if (swRunning) {
        if (swStartRef.current) {
          swAccumRef.current += Date.now() - swStartRef.current;
          swStartRef.current = 0;
        }
        setSwElapsedMs(swAccumRef.current);
        setSwRunning(false);
      }
      if (!activeMountain || !quizPosNode) return;

      const activeUid = state?.user?.id || state?.user?.email || 'guest';
      const wrongIds = Array.isArray(meta?.wrongIds) && meta.wrongIds.length
        ? meta.wrongIds
        : (Array.isArray(meta?.wrongItems) ? meta.wrongItems : [])
            .map((wi) => wi?.question?.id)
            .filter(Boolean)
            .map(String);
      const correctIds = Array.isArray(meta?.correctIds) ? meta.correctIds : [];

      if (meta?.oxygenDepleted) {
        if (wrongIds.length) {
          recordWrongQuestionsAsync({
            userId: activeUid,
            questionIds: wrongIds,
            mountainId: activeMountain.id,
            grade: userGrade,
          }).catch(() => {});
        }
        if (answeredIds.length) markHybridQuestionsSeen?.(answeredIds, { pushCloud: true });
        setLastPosResult(null);
        return;
      }

      const stepId = quizStepCtx?.stepId || 'boss';
      const stepType = quizStepCtx?.stepType || stepId;
      const isJumpTest = Boolean(quizStepCtx?.isJumpTest);
      const isGateStep = isJumpTest || stepId === 'boss';

      const res = recordMountainStepCompletion({
        mountainId: activeMountain.id,
        posIndex: quizPosNode.index,
        stepId,
        stepType,
        score,
        total,
        elapsedMs: swAccumRef.current || swElapsedMs,
        answeredIds,
        wrongIds,
        correctIds,
        isJumpTest,
        passed: isGateStep ? null : true,
        comboBonusXp: Number(meta?.comboBonusXp) || 0,
      });

      setLastPosResult(res);
      if (res?.conqueredNow && res?.rewardName) {
        setFinishRewardBanner(res.rewardName);
      }
      if (res?.passed) {
        setCelebrateVictory(true);
        playSfx(res.isSummitPass ? 'summit_fanfare' : 'step_pos');
        if (res.conqueredNow) {
          setTimeout(() => playSfx('chest_unlock'), 420);
        }
        if (isGateStep) {
          // Gate steps (Boss / JumpTest) advance Pos and show Peak-End CelebrationModal
          setQuizOpen(false);
          const safeTotal = Math.max(1, Number(total) || 1);
          const safeScore = Math.max(0, Number(score) || 0);
          const xpGain = Math.max(
            20,
            Number(res?.xpAwarded ?? res?.xpGain) || safeScore * 20 + (Number(meta?.comboBonusXp) || 0)
          );
          const nextPosIdx = quizPosNode.index < activeMountain.postCount ? quizPosNode.index + 1 : null;
          setPosCelebration({
            mountain: activeMountain,
            posIndex: quizPosNode.index,
            nextPosIndex: nextPosIdx,
            isSummitPass: Boolean(res.isSummitPass),
            isJumpTest,
            resultInfo: res,
            xpEarned: xpGain,
            correctCount: safeScore,
            totalCount: safeTotal,
            durationSec: Number(meta?.durationSec) || Math.round((swAccumRef.current || swElapsedMs) / 1000),
          });
        }
        setTimeout(() => setCelebrateVictory(false), 3200);
      }
    },
    [
      swRunning,
      swElapsedMs,
      activeMountain,
      quizPosNode,
      quizStepCtx,
      state?.user?.id,
      state?.user?.email,
      userGrade,
      recordMountainStepCompletion,
      markHybridQuestionsSeen,
    ]
  );

  const handlePrimaryCloseQuiz = () => {
    setQuizOpen(false);
    setSwRunning(false);
    const isSummitVictory = Boolean(activeMountain && lastPosResult?.isSummitPass && lastPosResult?.passed);
    if (isSummitVictory) {
      const targetMtn = activeMountain;
      const targetRes = lastPosResult;
      const seenSummits = expProgress?.seenStories?.summits || [];
      const mStory = getMountainStory(targetMtn.id);
      if (storiesOn && mStory && !seenSummits.includes(targetMtn.id)) {
        markExpeditionStorySeen?.('summits', targetMtn.id);
        setStoryModal({
          story: {
            badge: `Puncak ${targetMtn.name} Ditaklukkan!`,
            title: `Selebrasi Raka di ${formatElevation(targetMtn)}`,
            lines: mStory.summitLines,
            fact: mStory.fact,
            econLink: mStory.econLink,
          },
          ctaLabel: 'Buka Stempel Paspor Puncak!',
          onAfter: () => setPassportCelebration({ mountain: targetMtn, resultInfo: targetRes }),
        });
      } else {
        setPassportCelebration({ mountain: targetMtn, resultInfo: targetRes });
      }
      return;
    }

    if (lastPosResult) {
      const posKey = `${activeMountain?.id || 'm'}:${quizPosNode?.posIndex || 0}:${quizStepCtx?.step?.id || 'step'}:${lastPosResult?.xpEarned || 0}`;
      schedulePostPosInterstitial(posKey);
    }
  };

  const handleReviewWrongWithTutor = (wrongItems = []) => {
    if (!wrongItems.length) return;
    const prompt = buildWrongQuestionsTutorPrompt({
      mountainName: activeMountain?.name || 'Naik Gunung',
      posLabel: quizPosNode?.label || 'Pos 1',
      grade: userGrade,
      wrongItems,
    });
    setQuizOpen(false);
    setSwRunning(false);
    stopExpeditionBgm();
    navigation?.navigate?.('EkoTutor', {
      prefillPrompt: prompt,
      nonce: Date.now(),
    });
  };

  const { width: screenWidth, isTablet, contentMaxWidth } = useResponsive();
  const tabletContainerStyle = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;
  const cardWidth = isTablet
    ? '48.6%'
    : Math.min(276, Math.max(232, Math.round(screenWidth * 0.72)));

  // VIEW 2: HALAMAN DALAM GUNUNG - JALUR 7-NODE PADAT GAYA DUOLINGO (v1.5.6d PARITY)
  if (activeMountain && activeEntry) {
    const lv = LEVEL_BY_NUM[activeMountain.level] || EXPEDITION_LEVELS[0];
    const allNodes = buildPosNodes(activeMountain);
    const maxO2 = maxOxygenForLevel(activeMountain.level);
    const normEntry =
      typeof normalizeMountainProgress === 'function'
        ? normalizeMountainProgress(expProgress, activeMountain)
        : normalizeMountainProgressFallback(expProgress, activeMountain);
    const allStepsData = getMountainAllSteps(activeMountain.id, userGrade);
    const trailModel = buildMountainTrailModel({
      mountain: activeMountain,
      normEntry,
      allStepsData,
      grade: userGrade,
      allChapters: CHAPTERS,
      legacyNodes: allNodes,
      getPosTip: (mid, pIdx) => {
        const raw = getPosBubbleTip(mid, pIdx);
        return getDynamicText(`mtn:${mid}:p${pIdx}:tip`, raw, { lang: languageCode, autoQueue: true });
      },
    });

    const handleOpenStep = (unit, step) => {
      if (!unit || !step) return;
      if (step.stepId === 'concept') {
        playSfx('step_pos');
        setConceptModal({ unit, step });
        return;
      }
      if (step.stepId === 'chest') {
        playSfx('step_pos');
        setChestModal({ unit, step });
        return;
      }
      if (step.stepId === 'match') {
        playSfx('step_pos');
        setMatchModal({ unit, step });
        return;
      }
      const posNode = allNodes.find((n) => n.index === unit.posIndex) || {
        index: unit.posIndex,
        type: unit.isSummit ? 'summit' : 'pos',
        label: `Pos ${unit.posIndex}`,
      };
      loadStepQuestionsAndOpen(activeMountain, posNode, { step, isJumpTest: false });
    };

    const handleOpenJumpTest = (unit) => {
      if (!unit) return;
      playSfx('step_pos');
      setJumpConfirmModal({ unit });
    };

    const activeQuizStepId = quizStepCtx?.stepId || 'boss';
    const hasWrongReviewItems =
      activeQuizStepId === 'review' &&
      quizQuestions.some((q) => Boolean(q && q._isReviewWrongItem));
    const quizRakaHeaderSource = quizStepCtx?.isJumpTest
      ? getRakaPathAsset('speedrun')
      : activeQuizStepId === 'applied'
        ? getRakaPathAsset('chart')
        : activeQuizStepId === 'review'
          ? getRakaPathAsset('restO2')
          : activeQuizStepId === 'boss'
            ? getRakaPathAsset('climb')
            : getRakaPathAsset('climb');
    const quizRakaVictorySource = quizStepCtx?.isJumpTest
      ? getRakaPathAsset('speedrun')
      : activeQuizStepId === 'boss'
        ? getRakaPathAsset('summit')
        : activeQuizStepId === 'review'
          ? getRakaPathAsset('thumbsUp')
          : null;
    const quizStepNote = quizStepCtx?.isJumpTest
      ? 'Tes Loncat Pos: raih akurasi minimal 80% (4/5 benar) untuk menuntaskan Pos ini seketika.'
      : activeQuizStepId === 'applied'
        ? 'Kasus & Hitungan: perhatikan tabel matriks B/S dan data angka sebelum memilih jawaban.'
        : activeQuizStepId === 'review'
          ? hasWrongReviewItems
            ? 'Review Kesalahan: tuntaskan soal yang sempat keliru sebelumnya untuk menaikkan akurasi.'
            : 'Belum ada riwayat salah. Ini 3 soal pemantapan ringan sesuai topik Pos ini.'
          : activeQuizStepId === 'boss'
            ? 'Uji Puncak Pos: raih minimal 60% untuk membuka Pos berikutnya dan mengumpulkan 1-3 bintang.'
            : `Latihan Inti Kelas ${userGrade}: perkuat pemahaman materi bab ini tanpa terburu-buru.`;

    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <MountainWindingTrailView
          mountain={activeMountain}
          levelMeta={lv}
          normEntry={normEntry}
          trailModel={trailModel}
          expProgress={expProgress}
          mountainsList={MOUNTAINS}
          streakCount={Math.max(0, Number(unifiedProgress?.streak ?? state?.user?.streak) || 0)}
          maxO2={maxO2}
          extraO2Bonus={extraO2Bonus}
          userGrade={userGrade}
          languageCode={languageCode}
          theme={theme}
          isDark={isDark}
          reduceMotion={reduceMotion}
          embedded={embedded}
          insets={insets}
          screenWidth={screenWidth}
          isTablet={isTablet}
          hapticsOn={hapticsOn}
          sfxOn={sfxOn}
          bgmOn={bgmOn}
          swRunning={swRunning}
          swElapsedMs={swElapsedMs}
          refreshing={refreshing}
          syncToast={syncToast}
          t={t}
          getDynamicText={getDynamicText}
          onBack={() => {
            if (hapticsOn) triggerHaptic('selection');
            onTrailModeChange?.(false);
            setSwRunning(false);
            setActiveMountainId(null);
            if (bgmOn) startExpeditionBgm(1);
          }}
          onSelectMountain={(nextMtn) => {
            if (!nextMtn) return;
            openMountainById(nextMtn);
          }}
          onOpenTutor={() => {
            if (hapticsOn) triggerHaptic('light');
            stopExpeditionBgm();
            navigation?.navigate?.('EkoTutor', {
              suggestedContext: `Bantu aku memahami materi "${trailModel.chapterTitle}" untuk pendakian ${activeMountain.name} (Kelas ${userGrade}).`,
              source: 'mountain_trail',
              nonce: Date.now(),
            });
          }}
          onRefresh={onRefresh}
          onToggleSfx={handleToggleSfx}
          onToggleBgm={() => handleToggleBgm(activeMountain.level)}
          onToggleStopwatch={handleToggleStopwatch}
          onResetStopwatch={handleResetStopwatch}
          onPressStep={handleOpenStep}
          onPressJumpTest={handleOpenJumpTest}
          onOpenPassportBook={() => setPassportBookOpen(true)}
        />

        {/* Step 1: Modal Pahami Konsep */}
        <ConceptStepModal
          visible={Boolean(conceptModal)}
          mountain={activeMountain}
          posIndex={conceptModal?.unit?.posIndex || 1}
          step={conceptModal?.step}
          grade={userGrade}
          chapterTitle={conceptModal?.unit?.chapterTitle || trailModel.chapterTitle}
          stageHeading={conceptModal?.unit?.stageInfo?.posHeadingTitle || ''}
          allChapters={CHAPTERS}
          posUnlocked={Boolean(conceptModal?.unit?.posUnlocked)}
          alreadyDone={Boolean(conceptModal?.step?.isStepDone)}
          theme={theme}
          isDark={isDark}
          hapticsOn={hapticsOn}
          onComplete={() => {
            if (conceptModal?.unit && conceptModal?.unit?.posUnlocked) {
              const res = recordMountainStepCompletion({
                mountainId: activeMountain.id,
                posIndex: conceptModal.unit.posIndex,
                stepId: 'concept',
                stepType: 'concept',
                accuracyPct: 100,
                passed: true,
              });
              playSfx('step_pos');
              if (res?.xpGain > 0 && !conceptModal?.step?.isStepDone) {
                showSyncToast(true, `Konsep Pos ${conceptModal.unit.posIndex} tuntas · +${res.xpGain} XP`);
              }
            }
            setConceptModal(null);
          }}
          onRequestJumpTest={() => {
            const targetUnit = conceptModal?.unit;
            setConceptModal(null);
            if (targetUnit) setJumpConfirmModal({ unit: targetUnit });
          }}
          onClose={() => setConceptModal(null)}
        />

        {/* Step 4: Modal Peti Bekal */}
        <ChestStepModal
          visible={Boolean(chestModal)}
          posIndex={chestModal?.unit?.posIndex || 1}
          step={chestModal?.step}
          alreadyClaimed={Boolean(chestModal?.unit?.chestClaimed)}
          theme={theme}
          isDark={isDark}
          hapticsOn={hapticsOn}
          onClaim={({ bonusO2 }) => {
            if (chestModal?.unit && !chestModal?.unit?.chestClaimed) {
              const res = recordMountainStepCompletion({
                mountainId: activeMountain.id,
                posIndex: chestModal.unit.posIndex,
                stepId: 'chest',
                stepType: 'chest',
                accuracyPct: 100,
                passed: true,
              });
              playSfx('chest_unlock');
              setExtraO2Bonus((prev) => Math.min(3, prev + (Number(bonusO2) || 1)));
              showSyncToast(
                true,
                `Peti Bekal Pos ${chestModal.unit.posIndex} diklaim! +${res?.xpGain || 30} XP & +${bonusO2 || 1} O2`
              );
            }
            setChestModal(null);
          }}
          onClose={() => setChestModal(null)}
        />

        {/* Step 6: Mini-Game Pasangkan Konsep/Rumus/Akun */}
        <MatchGameModal
          visible={Boolean(matchModal)}
          posIndex={matchModal?.unit?.posIndex || 1}
          step={matchModal?.step}
          grade={userGrade}
          theme={theme}
          isDark={isDark}
          reduceMotion={reduceMotion}
          hapticsOn={hapticsOn}
          sfxOn={sfxOn}
          onComplete={({ score, total, accuracyPct }) => {
            if (!matchModal?.unit) return null;
            return recordMountainStepCompletion({
              mountainId: activeMountain.id,
              posIndex: matchModal.unit.posIndex,
              stepId: 'match',
              stepType: 'match',
              score,
              total,
              accuracyPct,
              passed: true,
            });
          }}
          onClose={() => setMatchModal(null)}
        />

        {/* Modal Konfirmasi Tes Loncat Pos */}
        <JumpTestConfirmModal
          visible={Boolean(jumpConfirmModal)}
          posIndex={jumpConfirmModal?.unit?.posIndex || 2}
          chapterTitle={jumpConfirmModal?.unit?.chapterTitle || trailModel.chapterTitle}
          stageHeading={jumpConfirmModal?.unit?.stageInfo?.posHeadingTitle || ''}
          grade={userGrade}
          jumpCfg={
            jumpConfirmModal?.unit?.jumpTest ||
            getJumpTestConfig(activeMountain.id, jumpConfirmModal?.unit?.posIndex || 2, userGrade)
          }
          theme={theme}
          isDark={isDark}
          hapticsOn={hapticsOn}
          onStartJump={() => {
            const targetUnit = jumpConfirmModal?.unit;
            setJumpConfirmModal(null);
            if (!targetUnit) return;
            const jumpCfg =
              targetUnit.jumpTest ||
              getJumpTestConfig(activeMountain.id, targetUnit.posIndex, userGrade);
            const posNode = allNodes.find((n) => n.index === targetUnit.posIndex) || {
              index: targetUnit.posIndex,
              type: targetUnit.isSummit ? 'summit' : 'pos',
              label: `Pos ${targetUnit.posIndex}`,
            };
            loadStepQuestionsAndOpen(activeMountain, posNode, { step: jumpCfg, isJumpTest: true });
          }}
          onClose={() => setJumpConfirmModal(null)}
        />

        {/* Modal Kuis Step (Practice, Applied, Review, Boss, JumpTest) + O2 + Combo + Raka Visual */}
        <QuizBattleModal
          visible={quizOpen}
          loading={quizLoading}
          title={`${activeMountain.name} · Pos ${quizPosNode?.index || 1} · ${quizStepCtx?.stepTitle || 'Latihan'}`}
          subtitle={`${t('common.gradeLabel', { grade: userGrade })} · ${trailModel.chapterTitle}`}
          questions={translatedQuizQuestions}
          maxOxygen={maxO2 + extraO2Bonus}
          mountainLevel={activeMountain.level}
          userGrade={userGrade}
          hapticsEnabled={hapticsOn}
          showAudioControls
          sfxEnabled={sfxOn}
          bgmEnabled={bgmOn}
          onToggleSfx={handleToggleSfx}
          onToggleBgm={() => handleToggleBgm(activeMountain.level)}
          rakaHeaderSource={quizRakaHeaderSource}
          rakaVictorySource={quizRakaVictorySource}
          rakaDepletedSource={getRakaPathAsset('restO2')}
          stepContextNote={quizStepNote}
          passThresholdPct={quizStepCtx?.passThresholdPct ?? 60}
          finishBanner={finishRewardBanner}
          finishStepLabel={quizStepCtx?.isJumpTest ? 'Selesaikan Tes Loncat' : 'Selesaikan Langkah'}
          finishPrimaryLabel={
            lastPosResult?.isSummitPass && lastPosResult?.passed
              ? getDynamicText('mtn:openPassport', 'Buka Paspor Puncak!', { lang: languageCode, autoQueue: true })
              : 'Selesai & Lanjut Jalur'
          }
          onPrimaryFinish={handlePrimaryCloseQuiz}
          onFinish={handleFinishPosQuiz}
          onRetry={() =>
            loadStepQuestionsAndOpen(activeMountain, quizPosNode, {
              step: quizStepCtx?.step,
              isJumpTest: Boolean(quizStepCtx?.isJumpTest),
              isRetry: true,
            })
          }
          onReviewWithTutor={handleReviewWrongWithTutor}
          onClose={() => {
            if (swRunning && swStartRef.current) {
              swAccumRef.current += Date.now() - swStartRef.current;
              swStartRef.current = 0;
              setSwElapsedMs(swAccumRef.current);
            }
            setQuizOpen(false);
            setSwRunning(false);
          }}
        />

        {/* Modal Cerita Progresif Raka */}
        <ExpeditionStoryModal
          visible={Boolean(storyModal)}
          story={
            storyModal?.story
              ? translateStoryObject(storyModal.story, {
                  prefix: `mtn:${activeMountain.id}:st`,
                  lang: languageCode,
                  autoQueue: true,
                })
              : storyModal?.story
          }
          user={state?.user}
          ctaLabel={getDynamicText('mtn:storyCta', storyModal?.ctaLabel || 'Lanjut Mendaki!', { lang: languageCode, autoQueue: true })}
          onClose={() => {
            const after = storyModal?.onAfter;
            setStoryModal(null);
            if (typeof after === 'function') after();
          }}
        />

        {/* Modal Selebrasi Paspor Puncak */}
        <SummitPassportModal
          visible={Boolean(passportCelebration)}
          mountain={passportCelebration?.mountain}
          resultInfo={passportCelebration?.resultInfo}
          user={state?.user}
          onOpenBook={() => setPassportBookOpen(true)}
          onClose={() => setPassportCelebration(null)}
        />

        {/* Buku Koleksi Paspor Puncak */}
        <PassportBookModal
          visible={passportBookOpen}
          progressMap={expProgress}
          user={state?.user}
          onClose={() => setPassportBookOpen(false)}
        />

        {/* Peak-End Celebration setelah menuntaskan Pos Gunung (Zero Dead Ends) */}
        <CelebrationModal
          visible={Boolean(posCelebration)}
          kind="mountain"
          title={
            posCelebration?.isSummitPass
              ? `Puncak ${posCelebration?.mountain?.name || 'Gunung'} Ditaklukkan!`
              : `Pos ${posCelebration?.posIndex || 1} Selesai!`
          }
          subtitle={`${posCelebration?.mountain?.name || ''} · ${formatElevation(posCelebration?.mountain || activeMountain)}`}
          xpEarned={posCelebration?.xpEarned || 0}
          correctCount={posCelebration?.correctCount || 0}
          totalCount={posCelebration?.totalCount || 0}
          durationSec={posCelebration?.durationSec || 0}
          streak={Math.max(1, Number(unifiedProgress?.streak ?? state?.user?.streak) || 0)}
          streakProtectedNow
          seasonXp={Number(seasonState?.seasonXp ?? state?.user?.seasonXp) || 0}
          characterName={solunaName}
          primaryActionLabel={
            posCelebration?.isSummitPass
              ? 'Buka Paspor Puncak'
              : posCelebration?.nextPosIndex
                ? `Lanjut Pos ${posCelebration.nextPosIndex}`
                : 'Latihan Kilat 5 Soal HOTS'
          }
          primaryActionIcon={posCelebration?.isSummitPass ? 'ribbon-outline' : 'arrow-forward'}
          onPrimaryAction={() => {
            const snap = posCelebration;
            setPosCelebration(null);
            if (!snap) return;
            if (snap.isSummitPass) {
              handlePrimaryCloseQuiz();
              return;
            }
            if (snap.nextPosIndex && snap.mountain) {
              const nextUnit = trailModel.units.find((u) => u.posIndex === snap.nextPosIndex);
              const firstStep = nextUnit?.steps?.[0];
              if (nextUnit && firstStep) {
                handleOpenStep(nextUnit, firstStep);
                return;
              }
            }
            navigation?.navigate?.('Belajar', {
              initialSegment: 'hots',
              quickPresetCount: 5,
              nonce: Date.now(),
            });
          }}
          secondaryActionLabel="Latihan Kilat 5 Soal HOTS"
          onSecondaryAction={() => {
            setPosCelebration(null);
            navigation?.navigate?.('Belajar', {
              initialSegment: 'hots',
              quickPresetCount: 5,
              nonce: Date.now(),
            });
          }}
          onClose={() => {
            const snap = posCelebration;
            setPosCelebration(null);
            if (snap) {
              const posKey = `${snap.mountain?.id || activeMountain?.id || 'm'}:${snap.posIndex || 0}:${snap.xpEarned || 0}`;
              schedulePostPosInterstitial(posKey);
            }
          }}
        />
      </View>
    );
  }

  // VIEW 1: HALAMAN UTAMA "NAIK GUNUNG" - PETA 20 LEVEL + PASPOR PUNCAK + AUDIO
  const activePeakTarget = findActiveMountainTarget(expProgress);
  const filteredLevels = EXPEDITION_LEVELS.map((lv) => {
    const list = MOUNTAINS.filter((m) => m.level === lv.level).filter((m) => {
      const unlocked = isMountainUnlocked(m.id, expProgress);
      const entry = getMountainEntry(expProgress, m.id);
      if (filterMode === 'unlocked') return unlocked;
      if (filterMode === 'conquered') return entry.stars >= 1;
      if (filterMode === 'secret') return Boolean(m.isSecret);
      return true;
    });
    return { lv, list };
  }).filter((sec) => sec.list.length > 0);

  const handleJumpActivePeak = () => {
    if (hapticsOn) triggerHaptic('selection');
    playSfx('step_pos');
    if (!activePeakTarget) return;
    const matchingSeg = QUICK_JUMP_SEGMENTS.find(
      (s) => activePeakTarget.level >= s.minLevel && activePeakTarget.level <= s.maxLevel
    );
    if (matchingSeg) setActiveQuickSegment(matchingSeg.id);
    const alreadyVisible = filteredLevels.some((sec) => sec.lv.level === activePeakTarget.level);
    if (!alreadyVisible && filterMode !== 'all') {
      pendingScrollLevelRef.current = activePeakTarget.level;
      setFilterMode('all');
      return;
    }
    scrollToLevelSafely(activePeakTarget.level);
  };

  const handleJumpLevelSegment = (seg) => {
    if (hapticsOn) triggerHaptic('selection');
    playSfx('step_pos');
    setActiveQuickSegment(seg.id);
    const visibleInRange = filteredLevels.find(
      (sec) => sec.lv.level >= seg.minLevel && sec.lv.level <= seg.maxLevel
    );
    if (!visibleInRange && filterMode !== 'all') {
      pendingScrollLevelRef.current = seg.targetLevel;
      setFilterMode('all');
      return;
    }
    scrollToLevelSafely(visibleInRange ? visibleInRange.lv.level : seg.targetLevel);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!embedded ? <StatusBarShield backgroundColor={theme.bg} /> : null}
      <ScrollView
        ref={worldScrollRef}
        contentContainerStyle={[
          styles.scroll,
          tabletContainerStyle,
          { paddingTop: 12, paddingBottom: bottomScrollPad },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
            colors={['#10B981']}
          />
        }
      >
        {/* Hero Peta Ekspedisi 20 Level + Tombol Paspor Puncak + Audio SFX/BGM */}
        <View style={styles.heroCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <View style={styles.heroBadgeEmerald}>
              <Text style={styles.heroBadgeEmeraldTxt}>{t('mtn.heroBadge', { count: summary.totalMountains })}</Text>
            </View>
            {renderAudioPills(1, false)}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>{t('mtn.heroTitle')}</Text>
              <Text style={styles.heroSub}>
                {t('mtn.heroSub', { grade: userGrade })}
              </Text>
            </View>
            <Image
              source={MOUNTAIN_ICONS.icon_compass}
              style={{ width: 50, height: 50 }}
              resizeMode="contain"
            />
          </View>

          {/* Tombol Buka Buku Paspor Puncak (X/57) */}
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={() => {
              if (hapticsOn) triggerHaptic('selection');
              playSfx('step_pos');
              setPassportBookOpen(true);
            }}
            style={styles.passportHeaderBtn}
          >
            <Ionicons name="book-outline" size={16} color="#FEF3C7" />
            <Text style={styles.passportHeaderBtnTxt}>
              {t('mtn.viewPassport', { done: summary.conqueredCount, total: summary.totalMountains })}
            </Text>
            <Ionicons name="chevron-forward" size={15} color="#FDE68A" />
          </TouchableOpacity>

          <View style={styles.statsGrid}>
            <View style={styles.statTile}>
              <Image source={MOUNTAIN_ICONS.icon_flag} style={styles.statIcon} resizeMode="contain" />
              <View>
                <Text style={styles.statVal}>
                  {summary.conqueredCount}/{summary.totalMountains}
                </Text>
                <Text style={styles.statLbl}>{t('mtn.statConquered')}</Text>
              </View>
            </View>
            <View style={styles.statTile}>
              <Image source={MOUNTAIN_ICONS.icon_stars3} style={styles.statIcon} resizeMode="contain" />
              <View>
                <Text style={styles.statVal}>
                  {summary.totalStars}/{summary.maxStars} ★
                </Text>
                <Text style={styles.statLbl}>{t('mtn.statStars')}</Text>
              </View>
            </View>
            <View style={styles.statTile}>
              <Image source={MOUNTAIN_ICONS.icon_iceaxe} style={styles.statIcon} resizeMode="contain" />
              <View>
                <Text style={styles.statVal}>
                  {summary.maxElevation > 0
                    ? `${summary.maxElevation.toLocaleString('id-ID')} m`
                    : '0 m'}
                </Text>
                <Text style={styles.statLbl}>{t('mtn.statHighest')}</Text>
              </View>
            </View>
            <View style={styles.statTile}>
              <Image source={MOUNTAIN_ICONS.icon_chest} style={styles.statIcon} resizeMode="contain" />
              <View>
                <Text style={styles.statVal}>{t('mtn.itemsUnit', { count: summary.unlockedRewards.length })}</Text>
                <Text style={styles.statLbl}>{t('mtn.statRewards')}</Text>
              </View>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {[
              { id: 'all', label: t('mtn.filterAll10') },
              { id: 'unlocked', label: t('mtn.filterUnlocked') },
              { id: 'conquered', label: t('mtn.filterConqueredCount', { count: summary.conqueredCount }) },
              { id: 'secret', label: t('mtn.filterMars') },
            ].map((f) => {
              const act = filterMode === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => {
                    if (hapticsOn) triggerHaptic('selection');
                    setFilterMode(f.id);
                  }}
                  style={[styles.filterPill, act && styles.filterPillActive]}
                >
                  <Text style={[styles.filterPillTxt, act && styles.filterPillTxtActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Bilah Navigasi Lompat Cepat 20 Level + Lanjut Puncak Aktif */}
        <View
          style={[
            styles.quickNavCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.86}
            onPress={handleJumpActivePeak}
            accessibilityRole="button"
            accessibilityLabel={`Lanjut Puncak Aktif ${activePeakTarget ? activePeakTarget.name : ''}`}
            style={[
              styles.quickActiveBtn,
              {
                backgroundColor: isDark ? '#10B981' : '#047857',
                borderColor: isDark ? '#34D399' : '#065F46',
              },
            ]}
          >
            <Ionicons name="compass-outline" size={18} color={isDark ? '#022C22' : '#FFFFFF'} />
            <Text
              style={[styles.quickActiveBtnTxt, { color: isDark ? '#022C22' : '#FFFFFF' }]}
              numberOfLines={1}
            >
              {activePeakTarget ? `Lanjut Puncak Aktif: ${activePeakTarget.name}` : 'Lanjut Puncak Aktif'}
            </Text>
          </TouchableOpacity>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickPillRow}
          >
            {QUICK_JUMP_SEGMENTS.map((seg) => {
              const isAct = activeQuickSegment === seg.id;
              const pillBg = seg.isSecret
                ? isAct
                  ? isDark
                    ? '#BE123C'
                    : '#9F1239'
                  : isDark
                    ? '#4C0519'
                    : '#FFF1F2'
                : isAct
                  ? isDark
                    ? '#10B981'
                    : '#065F46'
                  : isDark
                    ? '#1E293B'
                    : '#F1F5F9';
              const pillBorder = seg.isSecret
                ? isDark
                  ? '#FB7185'
                  : '#FDA4AF'
                : isAct
                  ? isDark
                    ? '#34D399'
                    : '#047857'
                  : isDark
                    ? '#475569'
                    : '#CBD5E1';
              const pillTxt = seg.isSecret
                ? isAct
                  ? '#FFFFFF'
                  : isDark
                    ? '#FECDD3'
                    : '#9F1239'
                : isAct
                  ? isDark
                    ? '#022C22'
                    : '#FFFFFF'
                  : isDark
                    ? '#E2E8F0'
                    : '#1E293B';
              return (
                <TouchableOpacity
                  key={seg.id}
                  activeOpacity={0.84}
                  onPress={() => handleJumpLevelSegment(seg)}
                  accessibilityRole="button"
                  accessibilityLabel={`Lompat ke ${seg.label}`}
                  style={[
                    styles.quickSegPill,
                    { backgroundColor: pillBg, borderColor: pillBorder },
                  ]}
                >
                  <Text style={[styles.quickSegPillTxt, { color: pillTxt }]}>{seg.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 20 Seksi Level Berurutan + Kartu Gunung Ber-layer Solid (height: 210) */}
        {filteredLevels.length === 0 ? (
          <AppCard padding="comfortable">
            <EmptyState
              compact
              icon="trail-sign-outline"
              title="Belum ada gunung di filter ini"
              description="Tampilkan semua 20 level ekspedisi untuk mulai menaklukkan puncak berikutnya."
              actionLabel="Tampilkan Semua Gunung"
              onAction={() => setFilterMode('all')}
            />
          </AppCard>
        ) : filteredLevels.map(({ lv, list }) => (
          <View
            key={lv.level}
            style={styles.levelSection}
            onLayout={(e) => {
              const nextY = e?.nativeEvent?.layout?.y;
              if (typeof nextY === 'number' && Number.isFinite(nextY)) {
                levelOffsetsRef.current[lv.level] = nextY;
              }
            }}
          >
            <View
              style={[
                styles.levelHeader,
                {
                  backgroundColor: lv.isSecret ? '#2E1065' : theme.card,
                  borderColor: lv.isSecret ? '#F43F5E' : theme.border,
                },
              ]}
            >
              <View style={[styles.lvBadge, { backgroundColor: lv.accent }]}>
                <Image
                  source={lv.isSecret ? MOUNTAIN_ICONS.icon_rocket : MOUNTAIN_ICONS.icon_iceaxe}
                  style={{ width: 16, height: 16 }}
                  resizeMode="contain"
                />
                <Text style={styles.lvBadgeTxt}>{lv.code}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.lvTitle, { color: lv.isSecret ? '#FFF1F2' : theme.text }]}>
                  {getDynamicText(`mtn:lv20:${lv.level}:title`, lv.title, { lang: languageCode, autoQueue: true })}
                </Text>
                <Text
                  style={[styles.lvSub, { color: lv.isSecret ? '#FECDD3' : theme.muted }]}
                  numberOfLines={2}
                >
                  {localizeBloomLabel(lv.bloomLabel, t)} • {t('mtn.questionsPerPos', { count: lv.questionsPerPos })} • {maxOxygenForLevel(lv.level)} O₂
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal={!isTablet && list.length > 1}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={
                isTablet
                  ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }
                  : list.length > 1
                    ? styles.cardsHScroll
                    : styles.singleCardWrap
              }
            >
              {list.map((mtn) => {
                const unlocked = isMountainUnlocked(mtn.id, expProgress);
                const isLocked = !unlocked;
                const entry = getMountainEntry(expProgress, mtn.id);
                const donePos = Math.min(mtn.postCount, entry.completedPos);
                const isConquered = hasMountainConquered(entry);
                const prevMtn = mtn.isSecret
                  ? MOUNTAIN_BY_ID.everest
                  : MOUNTAINS.find((x) => x.order === mtn.order - 1);
                const lockHint = mtn.isSecret
                  ? t('mtn.lockMarsHint')
                  : t('mtn.lockPrevMountain', { name: prevMtn ? prevMtn.name : 'Level 1' });
                const statusBadgeLabel = isLocked
                  ? t('mtn.lockedLabel')
                  : isConquered
                  ? t('mtn.badgeConquered')
                  : t('mtn.filterUnlocked');
                const statusBadgeColor = isLocked
                  ? '#475569'
                  : isConquered
                  ? '#F59E0B'
                  : '#10B981';
                const cardW = list.length === 1 ? '100%' : cardWidth;

                return (
                  <TouchableOpacity
                    key={mtn.id}
                    activeOpacity={isLocked ? 0.92 : 0.86}
                    onPress={() => {
                      if (isLocked) {
                        if (hapticsOn) triggerHaptic('warning');
                        Alert.alert(t('mtn.lockedAlertTitle'), lockHint);
                        return;
                      }
                      if (hapticsOn) triggerHaptic('selection');
                      openMountainById(mtn);
                    }}
                    style={[
                      styles.mtnCardTouch,
                      { width: cardW },
                      isConquered && { borderColor: '#F59E0B' },
                      mtn.isSecret && { borderColor: '#F43F5E' },
                    ]}
                  >
                    <ImageBackground
                      source={MOUNTAIN_CARDS[mtn.cardImageKey]}
                      style={{ width: '100%', height: 205, borderRadius: 18, overflow: 'hidden' }}
                      imageStyle={{ borderRadius: 18, resizeMode: 'cover' }}
                    >
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: isLocked ? 'rgba(15,23,42,0.68)' : 'rgba(15,23,42,0.38)',
                          padding: 12,
                          justifyContent: 'space-between',
                        }}
                      >
                        {/* Baris Atas: Pill Status kiri + Pill Bintang ringkas kanan (anti overflow tepi) */}
                        <View style={styles.mtnCardTopRow}>
                          <View style={[styles.statusChip, { backgroundColor: statusBadgeColor }]}>
                            <Text style={styles.statusChipTxt} numberOfLines={1}>{statusBadgeLabel}</Text>
                          </View>
                          <View style={styles.starChip}>
                            <StarRow stars={entry.stars} mini />
                          </View>
                        </View>

                        {/* Tengah: Gembok 34x34 terlihat langsung di tengah kartu bila terkunci */}
                        {isLocked ? (
                          <View style={styles.cardCenterLockWrap}>
                            <Image
                              source={MOUNTAIN_ICONS.icon_lock}
                              style={{ width: 34, height: 34 }}
                              resizeMode="contain"
                            />
                          </View>
                        ) : null}

                        {/* Kotak Bawah: Nama Gunung, Negara & mdpl, Progres Pos + CTA */}
                        <View style={styles.mtnCardBottomBox}>
                          <Text style={styles.mtnCardName} numberOfLines={1}>
                            {mtn.name}
                          </Text>
                          <Text style={styles.mtnCardSub} numberOfLines={1}>
                            {getDynamicText(`mtn:${mtn.id}:country`, mtn.country, { lang: languageCode, autoQueue: true })} · {formatElevation(mtn)}
                          </Text>
                          <View style={styles.mtnCardFootRow}>
                            <Text style={styles.posCountTxt}>
                              {t('mtn.posProgress', { done: donePos, total: mtn.postCount })}
                            </Text>
                            <View
                              style={[
                                styles.ctaBadge,
                                {
                                  backgroundColor: isLocked
                                    ? 'rgba(148,163,184,0.32)'
                                    : isConquered
                                    ? '#10B981'
                                    : '#F59E0B',
                                },
                              ]}
                            >
                              <Text style={[styles.ctaBadgeTxt, isLocked && { color: '#E2E8F0' }]}>
                                {isLocked ? t('mtn.lockedLabel') : isConquered ? t('mtn.btnDoneShort') : t('mtn.btnClimbShort')}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    </ImageBackground>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ))}
      </ScrollView>

      {syncToast ? (
        <View
          pointerEvents="none"
          style={[
            styles.syncToast,
            {
              bottom: Math.max(insets.bottom, 14) + 12,
              backgroundColor: syncToast.ok ? '#065F46' : '#991B1B',
              borderColor: syncToast.ok ? '#34D399' : '#FCA5A5',
            },
          ]}
        >
          <Ionicons
            name={syncToast.ok ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={16}
            color="#FFFFFF"
          />
          <Text style={styles.syncToastTxt} numberOfLines={2}>
            {syncToast.text}
          </Text>
        </View>
      ) : null}

      {/* Buku Koleksi Paspor Puncak (X/57) */}
      <PassportBookModal
        visible={passportBookOpen}
        progressMap={expProgress}
        user={state?.user}
        onClose={() => setPassportBookOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, gap: 14 },

  /* Hero Card (View 1) */
  heroCard: {
    borderRadius: 22,
    padding: 16,
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: 'rgba(16,185,129,0.45)',
    gap: 10,
  },
  heroBadgeEmerald: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(16,185,129,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.45)',
  },
  heroBadgeEmeraldTxt: { fontSize: 10, fontWeight: '900', color: '#A7F3D0' },
  heroTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF' },
  heroSub: { fontSize: 12, fontWeight: '600', color: '#CBD5E1', marginTop: 3, lineHeight: 17 },
  audioPillRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  audioPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  audioPillOn: {
    backgroundColor: 'rgba(16,185,129,0.22)',
    borderColor: 'rgba(52,211,153,0.6)',
  },
  audioPillTxt: { fontSize: 10.5, fontWeight: '900' },
  passportHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 13,
    backgroundColor: 'rgba(245,158,11,0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(251,191,36,0.68)',
  },
  passportHeaderBtnTxt: { fontSize: 12.5, fontWeight: '900', color: '#FEF3C7', flex: 1 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statTile: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 9,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },
  statIcon: { width: 26, height: 26 },
  statVal: { fontSize: 14.5, fontWeight: '900', color: '#FFFFFF' },
  statLbl: { fontSize: 10, fontWeight: '700', color: '#A7F3D0' },
  filterRow: { gap: 8, paddingTop: 2 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  filterPillActive: { backgroundColor: '#10B981', borderColor: '#34D399' },
  filterPillTxt: { fontSize: 12, fontWeight: '800', color: '#E2E8F0' },
  filterPillTxtActive: { color: '#022C22' },

  /* 20-Level Quick-Jump Bar (>= 48dp touch targets) */
  quickNavCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 10,
    gap: 8,
  },
  quickActiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  quickActiveBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  quickPillRow: {
    gap: 8,
    paddingRight: 4,
  },
  quickSegPill: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickSegPillTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },

  /* 20-Level Section & ImageBackground Mountain Cards (height: 205) */
  levelSection: { gap: 10 },
  levelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  lvBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  lvBadgeTxt: { fontSize: 11.5, fontWeight: '900', color: '#FFFFFF' },
  lvTitle: { fontSize: 15, fontWeight: '900' },
  lvSub: { fontSize: 11.5, fontWeight: '700', marginTop: 1 },
  cardsHScroll: { gap: 12, paddingRight: 6 },
  singleCardWrap: { width: '100%' },
  mtnCardTouch: {
    height: 205,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    borderWidth: 2,
    borderColor: 'rgba(148,163,184,0.42)',
  },
  mtnCardTopRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  statusChip: {
    flexShrink: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  statusChipTxt: { fontSize: 10.5, fontWeight: '800', color: '#FFFFFF' },
  starChip: {
    flexShrink: 0,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 99,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  starCountTxt: { fontSize: 11, fontWeight: '800', color: '#FDE68A' },
  cardCenterLockWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mtnCardBottomBox: {
    backgroundColor: 'rgba(15,23,42,0.72)',
    borderRadius: 12,
    padding: 10,
    gap: 3,
  },
  mtnCardName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  mtnCardSub: { fontSize: 12, fontWeight: '600', color: '#E2E8F0' },
  mtnCardFootRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 5,
  },
  posCountTxt: { fontSize: 11.5, fontWeight: '800', color: '#F8FAFC' },
  ctaBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  ctaBadgeTxt: { fontSize: 11, fontWeight: '900', color: '#022C22' },

  syncToast: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  syncToastTxt: { flex: 1, fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },
});
