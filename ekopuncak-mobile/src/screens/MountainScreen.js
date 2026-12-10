import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  AppState,
  Image,
  ImageBackground,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import useResponsive from '../hooks/useResponsive';
import { useTheme } from '../context/ThemeContext';
import { AppCard, CelebrationModal, EmptyState, StatusBarShield, triggerHaptic } from '../components/ui';
import { readCachedSolunaSnapshot } from '../utils/soluna-companion-snapshot';
import { useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateQuestionObject, translateStoryObject } from '../i18n/content-translator';
import {
  EXPEDITION_LEVELS,
  LEVEL_BY_NUM,
  MOUNTAIN_BY_ID,
  MOUNTAINS,
  buildPosNodes,
  formatElevation,
  getMountainEntry,
  getQuestionsCountForMountain,
  isMountainUnlocked,
  summarizeExpedition,
} from '../data/mountains-expedition';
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
import { AVATAR_ASSETS } from '../components/avatar-manifest';
import { drawMountainQuestionsAsync } from '../utils/mountain-question-engine';
import AvatarRenderer from '../components/AvatarRenderer';
import RakaMascot from '../components/RakaMascot';
import QuizBattleModal from '../components/QuizBattleModal';
import {
  ExpeditionStoryModal,
  PassportBookModal,
  SummitPassportModal,
} from '../components/ExpeditionModals';

function formatStopwatch(ms) {
  const safe = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const cs = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

function getPosRoleLabel(nd, totalPosts, t) {
  if (!nd) return t('mtn.basecampLabel');
  if (nd.type === 'basecamp' || nd.index === 0) return `${t('mtn.basecampLabel')} · ${t('mtn.basecampStart')}`;
  if (nd.type === 'summit' || nd.index >= totalPosts) return `${t('mtn.posNodeLabel', { pos: nd.index })} · ${t('mtn.summitNodeLabel')}`;
  if (nd.index === 1) return `${t('mtn.posNodeLabel', { pos: 1 })} · ${t('mtn.basecampLabel')}`;
  return `${t('mtn.posNodeLabel', { pos: nd.index })} · ${t('mtn.midTrailLabel')}`;
}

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

export default function MountainScreen({ navigation, embedded = false }) {
  const {
    state,
    userGrade,
    seasonState,
    unifiedProgress,
    updatePreferences,
    recordExpeditionPosResult,
    markExpeditionStorySeen,
    markHybridQuestionsSeen,
    refreshAllFromCloud,
    refreshOnTabFocus,
  } = useSyncState();
  const { theme, isDark, languageCode, reduceMotion, t } = useTheme();
  const trTick = useContentTranslationTick();
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 0;
  const topHeaderPad = embedded ? 12 : Math.max(insets.top, androidTop, 20) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 32;

  const [activeMountainId, setActiveMountainId] = useState(null);
  const [filterMode, setFilterMode] = useState('all');
  const [celebrateVictory, setCelebrateVictory] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [syncToast, setSyncToast] = useState(null);
  const syncToastTimerRef = useRef(null);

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

  /* Quiz Modal State */
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizPosNode, setQuizPosNode] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [finishRewardBanner, setFinishRewardBanner] = useState(null);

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
    if (!swRunning) return undefined;
    swStartRef.current = Date.now();
    const id = setInterval(() => {
      setSwElapsedMs(swAccumRef.current + (Date.now() - swStartRef.current));
    }, 60);
    return () => clearInterval(id);
  }, [swRunning]);

  const handleToggleStopwatch = () => {
    if (hapticsOn) triggerHaptic('selection');
    if (swRunning) {
      swAccumRef.current += Date.now() - swStartRef.current;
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
    swAccumRef.current = 0;
    setSwElapsedMs(0);
  };

  /* Pulse Halo Animation untuk Pos Aktif */
  const pulseAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      pulseAnim.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulseAnim, reduceMotion]);

  const pulseScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.24] });
  const pulseOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });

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
    handleResetStopwatch();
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

  const loadPosQuestionsAndOpen = useCallback(
    async (mtn, posNode, { isRetry = false } = {}) => {
      if (!mtn || !posNode || posNode.type === 'basecamp') return;
      if (hapticsOn) triggerHaptic('selection');
      playSfx('step_pos');
      if (bgmOn) ensureExpeditionBgm(mtn.level);
      if (!swRunning) {
        swStartRef.current = Date.now();
        setSwRunning(true);
      }
      setQuizPosNode(posNode);
      setFinishRewardBanner(null);
      setLastPosResult(null);
      setQuizQuestions([]);
      setQuizLoading(true);
      setQuizOpen(true);

      const qCount = getQuestionsCountForMountain(mtn);
      const seenIds = Array.isArray(state?.seenQuestionIds) ? state.seenQuestionIds : [];
      const activeUid = state?.user?.id || state?.user?.email || state?.user?.name || 'guest';
      try {
        const list = await drawMountainQuestionsAsync({
          mountainId: mtn.id,
          mountainLevel: mtn.level,
          posIndex: posNode.index,
          totalPos: mtn.postCount,
          grade: userGrade,
          count: qCount,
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
          isRetry: true,
          userId: activeUid,
          autoRecord: false,
        }).catch(() => []);
        setQuizQuestions(fallback);
      } finally {
        setQuizLoading(false);
      }
    },
    [swRunning, hapticsOn, bgmOn, state?.seenQuestionIds, state?.user?.id, state?.user?.email, state?.user?.name, userGrade]
  );

  const handleFinishPosQuiz = useCallback(
    (score, total, answeredIds = [], meta = {}) => {
      if (swRunning) {
        swAccumRef.current += Date.now() - swStartRef.current;
        setSwElapsedMs(swAccumRef.current);
        setSwRunning(false);
      }
      if (!activeMountain || !quizPosNode) return;

      if (meta?.oxygenDepleted) {
        if (answeredIds.length) markHybridQuestionsSeen?.(answeredIds, { pushCloud: true });
        setLastPosResult(null);
        return;
      }

      const res = recordExpeditionPosResult({
        mountainId: activeMountain.id,
        posIndex: quizPosNode.index,
        score,
        total,
        elapsedMs: swAccumRef.current || swElapsedMs,
        answeredIds,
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
        // Single `success` haptic is triggered by CelebrationModal below — do NOT stack a second haptic here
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
          resultInfo: res,
          xpEarned: xpGain,
          correctCount: safeScore,
          totalCount: safeTotal,
          durationSec: Number(meta?.durationSec) || Math.round((swAccumRef.current || swElapsedMs) / 1000),
        });
        setTimeout(() => setCelebrateVictory(false), 3200);
      }
    },
    [
      swRunning,
      swElapsedMs,
      activeMountain,
      quizPosNode,
      recordExpeditionPosResult,
      markHybridQuestionsSeen,
      hapticsOn,
    ]
  );

  const handlePrimaryCloseQuiz = () => {
    setQuizOpen(false);
    setSwRunning(false);
    if (activeMountain && lastPosResult?.isSummitPass && lastPosResult?.passed) {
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

  // VIEW 2: HALAMAN DALAM GUNUNG — PETA POS PENDAKIAN FLEKSIBEL & BISA DIMAINKAN
  if (activeMountain && activeEntry) {
    const lv = LEVEL_BY_NUM[activeMountain.level] || EXPEDITION_LEVELS[0];
    const allNodes = buildPosNodes(activeMountain);
    /* Tampilkan hanya Pos yang bisa didaki (Pos 1..Puncak), urut dari Puncak di atas menuju Pos 1 di bawah */
    const playableNodes = allNodes.filter((n) => n.type !== 'basecamp');
    const orderedTopDown = [...playableNodes].reverse();
    const completedPos = Math.min(activeMountain.postCount, activeEntry.completedPos);
    const nextFrontierIdx = Math.min(activeMountain.postCount, completedPos + 1);
    const nextFrontierNode =
      playableNodes.find((n) => n.index === nextFrontierIdx) || playableNodes[0];
    const rewardAsset = activeMountain.unlockAvatarRewardId
      ? AVATAR_ASSETS[activeMountain.unlockAvatarRewardId]
      : null;
    const rawPosTip = getPosBubbleTip(activeMountain.id, nextFrontierIdx);
    const posTipClean = String(rawPosTip || '')
      .replace(/^(?:Raka\s*:\s*|Tips\s+Raka\s*:\s*)+/gi, '')
      .trim();
    const posTip = getDynamicText(
      `mtn:${activeMountain.id}:p${nextFrontierIdx}:tip`,
      posTipClean,
      { lang: languageCode, autoQueue: true }
    );
    const maxO2 = maxOxygenForLevel(activeMountain.level);
    const qPerPos = getQuestionsCountForMountain(activeMountain);
    const allPosCleared = completedPos >= activeMountain.postCount && activeEntry.stars >= 1;

    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        {!embedded ? <StatusBarShield backgroundColor={theme.bg} /> : null}
        <ScrollView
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
          {/* Header Kembali + Audio SFX/BGM + Info Gunung + Stopwatch */}
          <View style={[styles.insideTopCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.insideTopRow}>
              <TouchableOpacity
                onPress={() => {
                  if (hapticsOn) triggerHaptic('selection');
                  setSwRunning(false);
                  setActiveMountainId(null);
                  if (bgmOn) startExpeditionBgm(1);
                }}
                style={[styles.backBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              >
                <Ionicons name="arrow-back" size={18} color={theme.text} />
                <Text style={[styles.backBtnTxt, { color: theme.text }]}>{t('mtn.backToMap')}</Text>
              </TouchableOpacity>
              {renderAudioPills(activeMountain.level, true)}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text style={[styles.insideMtnTitle, { color: theme.text, flex: 1 }]} numberOfLines={1}>
                {activeMountain.name}
              </Text>
              <View style={[styles.lvChip, { backgroundColor: lv.accent }]}>
                <Text style={styles.lvChipTxt}>
                  {lv.code} • {maxO2} O₂
                </Text>
              </View>
            </View>
            <Text style={[styles.insideMtnSub, { color: theme.muted }]}>
              {getDynamicText(`mtn:${activeMountain.id}:country`, activeMountain.country, { lang: languageCode, autoQueue: true })} · {formatElevation(activeMountain)} · {t('mtn.activeBankBadge', { grade: userGrade })}
            </Text>

            <View
              style={[
                styles.swRow,
                {
                  backgroundColor: isDark ? 'rgba(245,158,11,0.14)' : '#FFFBEB',
                  borderColor: '#F59E0B',
                },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                <Ionicons name="timer-outline" size={18} color="#D97706" />
                <Text style={[styles.swLabel, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                  {t('mtn.stopwatchLabel')}: <Text style={{ fontWeight: '900' }}>{formatStopwatch(swElapsedMs)}</Text>
                </Text>
              </View>
              <TouchableOpacity onPress={handleToggleStopwatch} style={styles.swIconBtn}>
                <Ionicons name={swRunning ? 'pause' : 'play'} size={15} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleResetStopwatch}
                style={[styles.swIconBtn, { backgroundColor: '#64748B' }]}
              >
                <Ionicons name="refresh" size={15} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Banner Tips Raka — Tanpa Pengulangan "Raka: Tips Raka:", Utuh hingga 2 Baris */}
          <View
            style={[
              styles.rakaTipStrip,
              {
                backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5',
                borderColor: isDark ? 'rgba(52,211,153,0.38)' : '#A7F3D0',
              },
            ]}
          >
            <RakaMascot
              size={34}
              mood={activeMountain.level >= 8 ? 'epic' : activeMountain.level >= 5 ? 'think' : 'wave'}
              animated={!reduceMotion}
            />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text style={[styles.rakaTipLabel, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                {t('mtn.rakaTips')}
              </Text>
              <Text
                style={[styles.rakaTipTxt, { color: isDark ? '#ECFDF5' : '#064E3B' }]}
                numberOfLines={2}
              >
                {posTip}
              </Text>
            </View>
          </View>

          <ImageBackground
            source={MOUNTAIN_CARDS[activeMountain.cardImageKey]}
            style={styles.posMapImageBg}
            imageStyle={{ borderRadius: 18, resizeMode: 'cover' }}
          >
            <View style={styles.posMapOverlay}>
              <View style={styles.chestBanner}>
                <Image
                  source={MOUNTAIN_ICONS.icon_chest}
                  style={{ width: 32, height: 32 }}
                  resizeMode="contain"
                />
                {rewardAsset ? (
                  <View style={styles.rewardPreviewBox}>
                    <Image source={rewardAsset} style={{ width: 26, height: 26 }} resizeMode="contain" />
                  </View>
                ) : null}
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <View style={styles.chestTopRow}>
                    <Text style={styles.chestEyebrow} numberOfLines={1}>
                      {activeEntry.stars >= 1 ? `${t('mtn.rewardUnlockedBanner')} ✓` : t('mtn.rewardExpeditionBanner')}
                    </Text>
                    <View style={styles.chestStarPill}>
                      <StarRow stars={activeEntry.stars} mini />
                    </View>
                  </View>
                  <Text style={styles.chestTitle} numberOfLines={2}>
                    {getDynamicText(`mtn:${activeMountain.id}:reward`, activeMountain.unlockAvatarRewardName, { lang: languageCode, autoQueue: true })}
                  </Text>
                  <Text style={styles.chestSub} numberOfLines={1}>
                    {`${t('mtn.posProgress', { done: completedPos, total: activeMountain.postCount })} · ${t('mtn.questionsPerPos', { count: qPerPos })}`}
                  </Text>
                </View>
              </View>

              <View style={styles.posListStack}>
                {orderedTopDown.map((nd, listIdx) => {
                  const idx = nd.index;
                  const isSummit = nd.type === 'summit' || idx >= activeMountain.postCount;
                  const isFirstPos = idx === 1;
                  const posStars = Number(activeEntry.posStars?.[String(idx)]) || 0;
                  const isDone = posStars >= 1 || idx <= completedPos;
                  const isCurrent = idx === nextFrontierIdx && !allPosCleared;
                  const isLocked = idx > nextFrontierIdx && !activeMountain.isEndless;

                  const iconSource = isLocked
                    ? MOUNTAIN_ICONS.icon_lock
                    : isSummit
                    ? MOUNTAIN_ICONS.icon_flag
                    : isFirstPos
                    ? MOUNTAIN_ICONS.icon_basecamp
                    : MOUNTAIN_ICONS.icon_checkpoint;

                  const roleTitle = getPosRoleLabel(nd, activeMountain.postCount, t);
                  const statusLabel = isDone
                    ? t('mtn.doneStars', { stars: Math.max(1, posStars) })
                    : isLocked
                    ? t('mtn.lockedLabel')
                    : t('mtn.readyToClimb');
                  const statusBg = isDone
                    ? 'rgba(16,185,129,0.28)'
                    : isLocked
                    ? 'rgba(148,163,184,0.22)'
                    : 'rgba(245,158,11,0.32)';
                  const statusColor = isDone ? '#6EE7B7' : isLocked ? '#CBD5E1' : '#FDE68A';

                  const showConnectorBelow = listIdx < orderedTopDown.length - 1;
                  const nextBelowDone =
                    showConnectorBelow && orderedTopDown[listIdx + 1].index <= completedPos;

                  return (
                    <View key={nd.index} style={styles.posNodeBlock}>
                      <TouchableOpacity
                        activeOpacity={isLocked ? 0.95 : 0.84}
                        onPress={() => {
                          if (isLocked) {
                            if (hapticsOn) triggerHaptic('warning');
                            Alert.alert(
                              t('mtn.lockedAlertTitle'),
                              t('mtn.unlockPrevPos', { pos: idx - 1 })
                            );
                            return;
                          }
                          loadPosQuestionsAndOpen(activeMountain, nd);
                        }}
                        style={[
                          styles.posRowCard,
                          isCurrent && styles.posRowCardCurrent,
                          isDone && styles.posRowCardDone,
                          isLocked && styles.posRowCardLocked,
                        ]}
                      >
                        {/* Lingkaran Ikon Pos / Avatar Pendaki */}
                        <View style={styles.posAvatarBox}>
                          {isCurrent && (
                            <Animated.View
                              pointerEvents="none"
                              style={[
                                styles.pulseRing,
                                {
                                  borderColor: '#FBBF24',
                                  backgroundColor: '#FBBF24',
                                  opacity: pulseOpacity,
                                  transform: [{ scale: pulseScale }],
                                },
                              ]}
                            />
                          )}
                          <View
                            style={[
                              styles.posCircle,
                              isDone && styles.posCircleDone,
                              isCurrent && styles.posCircleCurrent,
                              isLocked && styles.posCircleLocked,
                            ]}
                          >
                            {isCurrent ? (
                              <AvatarRenderer
                                user={state?.user}
                                size={34}
                                celebrate={celebrateVictory}
                              />
                            ) : (
                              <Image
                                source={iconSource}
                                style={{ width: 26, height: 26 }}
                                resizeMode="contain"
                              />
                            )}
                          </View>
                        </View>

                        {/* Detail Pos Ringkas */}
                        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                          <View style={styles.posRowTop}>
                            <Text style={styles.posRowTitle} numberOfLines={1}>
                              {roleTitle}
                            </Text>
                            <View style={[styles.posStatusPill, { backgroundColor: statusBg }]}>
                              <Text style={[styles.posStatusTxt, { color: statusColor }]}>
                                {statusLabel}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.posRowBottom}>
                            <Text style={styles.posRowMeta} numberOfLines={1}>
                              {nd.elevation.toLocaleString('id-ID')} {activeMountain.elevationUnit || 'mdpl'} · {qPerPos} {t('qb.questionsUnit')} · {maxO2} O₂
                            </Text>

                            {!isLocked && (
                              <View
                                style={[
                                  styles.posActionPill,
                                  { backgroundColor: isCurrent ? '#10B981' : 'rgba(255,255,255,0.18)' },
                                ]}
                              >
                                <Text style={styles.posActionTxt}>
                                  {isDone ? t('mtn.repeatPosBtn') : isSummit ? t('mtn.conquerBtn') : `${t('mtn.startPosBtn')} →`}
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </TouchableOpacity>

                      {/* Garis Penghubung Tipis Vertikal antar Pos */}
                      {showConnectorBelow && (
                        <View style={styles.connectorWrap} pointerEvents="none">
                          <View
                            style={[
                              styles.connectorDash,
                              nextBelowDone && styles.connectorDashDone,
                            ]}
                          />
                          <View
                            style={[
                              styles.connectorDash,
                              nextBelowDone && styles.connectorDashDone,
                            ]}
                          />
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          </ImageBackground>

          {/* Tombol Aksi Utama Besar Langsung di Bawah Peta Pos */}
          {nextFrontierNode && (
            <TouchableOpacity
              activeOpacity={0.88}
              onPress={() => loadPosQuestionsAndOpen(activeMountain, nextFrontierNode)}
              style={styles.primaryClimbBtn}
            >
              <View style={styles.primaryClimbIconBox}>
                <Ionicons name={allPosCleared ? 'trophy' : 'flash'} size={20} color="#022C22" />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.primaryClimbTitle} numberOfLines={1}>
                  {allPosCleared
                    ? t('mtn.repeatSummitPos', { pos: activeMountain.postCount })
                    : t('mtn.startClimbPos', { pos: nextFrontierNode.index })}
                </Text>
                <Text style={styles.primaryClimbSub} numberOfLines={1}>
                  {`${getPosRoleLabel(nextFrontierNode, activeMountain.postCount, t)} · ${t('qb.hotsQuestionsUnit', { count: qPerPos })} · ${maxO2} O₂`}
                </Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={24} color="#022C22" />
            </TouchableOpacity>
          )}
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

        {/* Modal Kuis Pos Hibrida + Oksigen + Combo + Sumber Soal + Bedah EkoTutor AI */}
        <QuizBattleModal
          visible={quizOpen}
          loading={quizLoading}
          title={`${activeMountain.name} • ${t('mtn.posNodeLabel', { pos: quizPosNode?.index || 1 })}`}
          subtitle={`${t('common.gradeLabel', { grade: userGrade })} • Lv.${activeMountain.difficultyTier} (${localizeBloomLabel(activeMountain.bloomRange, t)})`}
          questions={quizQuestions.map((q) => translateQuestionObject(q, { lang: languageCode, autoQueue: true }))}
          maxOxygen={maxO2}
          hapticsEnabled={hapticsOn}
          showAudioControls
          sfxEnabled={sfxOn}
          bgmEnabled={bgmOn}
          onToggleSfx={handleToggleSfx}
          onToggleBgm={() => handleToggleBgm(activeMountain.level)}
          finishBanner={finishRewardBanner}
          finishPrimaryLabel={
            lastPosResult?.isSummitPass && lastPosResult?.passed
              ? getDynamicText('mtn:openPassport', 'Buka Paspor Puncak!', { lang: languageCode, autoQueue: true })
              : null
          }
          onPrimaryFinish={handlePrimaryCloseQuiz}
          onFinish={handleFinishPosQuiz}
          onRetry={() => loadPosQuestionsAndOpen(activeMountain, quizPosNode, { isRetry: true })}
          onReviewWithTutor={handleReviewWrongWithTutor}
          onClose={() => {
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
              const allNodes = buildPosNodes(snap.mountain);
              const targetNode = allNodes.find((n) => n.index === snap.nextPosIndex);
              if (targetNode) {
                loadPosQuestionsAndOpen(snap.mountain, targetNode);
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
          onClose={() => setPosCelebration(null)}
        />
      </View>
    );
  }

  // VIEW 1: HALAMAN UTAMA "NAIK GUNUNG" — PETA 10 LEVEL + PASPOR PUNCAK + AUDIO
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

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!embedded ? <StatusBarShield backgroundColor={theme.bg} /> : null}
      <ScrollView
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
        {/* Hero Peta Ekspedisi 10 Level + Tombol Paspor Puncak + Audio SFX/BGM */}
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

          {/* Tombol Buka Buku Paspor Puncak (X/27) */}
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

        {/* 10 Seksi Level Berurutan + Kartu Gunung Ber-layer Solid (height: 210) */}
        {filteredLevels.length === 0 ? (
          <AppCard padding="comfortable">
            <EmptyState
              compact
              icon="trail-sign-outline"
              title="Belum ada gunung di filter ini"
              description="Tampilkan semua 10 level ekspedisi untuk mulai menaklukkan puncak berikutnya."
              actionLabel="Tampilkan Semua Gunung"
              onAction={() => setFilterMode('all')}
            />
          </AppCard>
        ) : filteredLevels.map(({ lv, list }) => (
          <View key={lv.level} style={styles.levelSection}>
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
                  {getDynamicText(`mtn:lv:${lv.level}:title`, lv.title, { lang: languageCode, autoQueue: true })}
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
                const isConquered = entry.stars >= 1;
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

      {/* Buku Koleksi Paspor Puncak (X/27) */}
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

  /* 10-Level Section & ImageBackground Mountain Cards (height: 205) */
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

  /* Inside Mountain (View 2) — Ringkas agar Pos 1–3 + Tombol Mulai langsung terlihat */
  insideTopCard: {
    borderRadius: 16,
    padding: 11,
    borderWidth: 1.5,
    gap: 5,
  },
  insideTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  backBtnTxt: { fontSize: 12, fontWeight: '800' },
  lvChip: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 },
  lvChipTxt: { fontSize: 10.5, fontWeight: '900', color: '#FFFFFF' },
  insideMtnTitle: { fontSize: 17, fontWeight: '900' },
  insideMtnSub: { fontSize: 11.5, fontWeight: '700' },
  swRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1.5,
    marginTop: 1,
  },
  swLabel: { fontSize: 11.5, fontWeight: '800' },
  swIconBtn: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rakaTipStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  rakaTipLabel: { fontSize: 11, fontWeight: '800' },
  rakaTipTxt: { fontSize: 12, fontWeight: '600', lineHeight: 17 },

  /* Peta Pos Pendakian berbasis <ImageBackground> (Anti-Dorong) */
  posMapImageBg: {
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(16,185,129,0.5)',
    backgroundColor: '#0F172A',
  },
  posMapOverlay: {
    backgroundColor: 'rgba(15, 23, 42, 0.58)',
    padding: 14,
    gap: 10,
  },
  chestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.84)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.48)',
  },
  chestTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  chestStarPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
    backgroundColor: 'rgba(251,191,36,0.18)',
  },
  rewardPreviewBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestEyebrow: { flex: 1, fontSize: 10.5, fontWeight: '800', color: '#FDE68A' },
  chestTitle: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF', lineHeight: 18 },
  chestSub: { fontSize: 11, fontWeight: '600', color: '#CBD5E1' },

  posListStack: { gap: 0 },
  posNodeBlock: { alignItems: 'stretch' },
  posRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 11,
    borderRadius: 15,
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  posRowCardCurrent: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(6, 78, 59, 0.9)',
    shadowColor: '#10B981',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  posRowCardDone: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(6, 78, 59, 0.82)',
  },
  posRowCardLocked: {
    opacity: 0.72,
    borderColor: 'rgba(148,163,184,0.3)',
  },
  posAvatarBox: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
  },
  posCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(30,41,59,0.94)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posCircleDone: { borderColor: '#34D399', backgroundColor: 'rgba(6,78,59,0.96)' },
  posCircleCurrent: { borderColor: '#34D399', backgroundColor: 'rgba(5,150,105,0.85)' },
  posCircleLocked: { borderColor: 'rgba(148,163,184,0.45)', backgroundColor: 'rgba(30,41,59,0.9)' },
  posRowTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  posRowTitle: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF', flex: 1, minWidth: 0 },
  posStatusPill: { flexShrink: 0, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  posStatusTxt: { fontSize: 10.5, fontWeight: '800' },
  posRowMeta: { flex: 1, minWidth: 0, fontSize: 11, fontWeight: '600', color: '#BFDBFE' },
  posRowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 3,
  },
  posActionPill: { flexShrink: 0, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  posActionTxt: { fontSize: 11, fontWeight: '900', color: '#FFFFFF' },
  connectorWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 3,
  },
  connectorDash: {
    width: 2.5,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.52)',
  },
  connectorDashDone: { backgroundColor: '#34D399' },

  /* Primary CTA Button below Pos Map */
  primaryClimbBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#34D399',
  },
  primaryClimbIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryClimbTitle: { fontSize: 14.5, fontWeight: '900', color: '#022C22' },
  primaryClimbSub: { fontSize: 11, fontWeight: '700', color: '#064E3B', marginTop: 1 },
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
