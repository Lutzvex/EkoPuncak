import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Clipboard,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Modal,
  NativeModules,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppButton, AppCard, ErrorState, OfflineBanner, QuotaBadge, StatusBarShield, triggerHaptic } from '../components/ui';
import useResponsive from '../hooks/useResponsive';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as DocumentPicker from 'expo-document-picker';
import {
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { File as ExpoFile } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, UI } from '../theme/colors';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { T, useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { translateChapterMetaObject } from '../i18n/content-translator';
import { generateTutorReply, transcribeAudio } from '../config/ai-config';
import { CHAPTERS, getChapterById } from '../data/curriculum-data';
import {
  getSchoolStudentsOverviewMobile,
  listTeacherAssignments,
  listTeacherClasses,
} from '../utils/teacher-service';
import {
  readLocalFileAsBase64,
  useEkoTutorVoice,
  VOICE_M4A_RECORDING,
} from '../hooks/useEkoTutorVoice';
import AvatarRenderer, { getPreferredFirstName } from '../components/AvatarRenderer';
import {
  buildTutorWelcomeMessage,
  getTutorFocusLabel,
  isLegacyTutorWelcomeMessage,
} from '../utils/syncLogic';
import CalculatorSheet from '../components/CalculatorSheet';
import MarkdownText from '../components/MarkdownText';
import SunMoonIcon from '../components/SunMoonIcon';

const RAKA_MASCOT_IMG = require('../../assets/raka-ekotutor-avatar.jpg');
const MAX_DOC_CHARS = 12000;
const MAX_RECORD_SEC = 45;
const CLIENT_CHAT_TIMEOUT_MS = 28000;
const VOICE_WAVE_WEIGHTS = [0.45, 0.82, 1.0, 0.78, 0.48];

async function copyTextToClipboardSafe(text) {
  const str = String(text || '');
  if (!str) return false;
  try {
    if (NativeModules && NativeModules.ExpoClipboard && typeof NativeModules.ExpoClipboard.setStringAsync === 'function') {
      await NativeModules.ExpoClipboard.setStringAsync(str);
      return true;
    }
  } catch (e) {}
  try {
    if (Clipboard && typeof Clipboard.setString === 'function') {
      Clipboard.setString(str);
      return true;
    }
  } catch (e) {}
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(str);
      return true;
    }
  } catch (e) {}
  return false;
}

const QUICK_CHIPS_BY_GRADE = {
  10: [
    'Apa itu kelangkaan & biaya peluang?',
    'Rumus elastisitas harga apa?',
    'Hitung keseimbangan pasar Qd=60-2P dan Qs=-12+4P setelah pajak t=3',
    'Cara menghitung BEP dan laba maksimum',
    'Bedanya Bank Indonesia dan OJK',
  ],
  11: [
    'Apa itu inflasi & rumusnya?',
    'Cek hitungan Pendapatan Nasionalku: C=850 I=320 G=280 X=210 M=160',
    'Bedanya Kebijakan Moneter dan Fiskal',
    'Cara hitung PPh Pasal 21 UU HPP',
    'Kapan pakai Kurs Beli & Kurs Jual?',
  ],
  12: [
    'Cara cepat hafal Debit dan Kredit',
    'Cek Persamaan Dasar Akuntansi (H=U+M)',
    'Cara menghitung HPP perusahaan dagang',
    'Langkah menyusun Laporan Laba Rugi dagang',
    'Kasih 1 soal latihan HOTS Akuntansi',
  ],
};

function cleanChapterTitle(rawTitle) {
  return String(rawTitle || '')
    .replace(/^\s*(?:Bab|Chapter|Kapitel|Chapitre|Capítulo)\s*\d+\s*[:.\-–—]\s*/i, '')
    .trim();
}

async function readLocalFileAsText(uri) {
  if (!uri) return '';
  try {
    const f = new ExpoFile(uri);
    if (typeof f.text === 'function') {
      return await f.text();
    }
  } catch (e) {}
  const resp = await fetch(uri);
  return resp.text();
}

export default function TutorScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomBarPad = Math.max(insets.bottom, 16);

  const {
    state,
    userGrade,
    syncOnline,
    chatSessions,
    activeChatId,
    setActiveChatId,
    createNewChatSession,
    appendChatMessages,
    replaceChatMessages,
    resetChatSession,
    togglePinChatSession,
    deleteChatSession,
    pullChatSessionsFromCloud,
    addXP,
  } = useSyncState();

  const { theme, isDark, languageCode, t, tr, fs } = useTheme();
  const ob = useOnboarding();
  const trTick = useContentTranslationTick();
  const isTeacher = state?.user?.role === 'teacher';
  const [teacherContext, setTeacherContext] = useState(null);
  const [input, setInput] = useState('');
  const [thinkingThreadId, setThinkingThreadId] = useState(null);
  const [thinkingIsDeep, setThinkingIsDeep] = useState(false);
  const [quotaInfoOpen, setQuotaInfoOpen] = useState(false);

  // Uniform AI Text Quota tracking (Gratis: 30 pesan/hari · Pro: 200 pesan/hari)
  const planTier = String(state?.user?.plan_tier || state?.prefs?.plan_tier || 'free').toLowerCase();
  const isProPlan = planTier === 'pro' || planTier === 'plus' || planTier === 'premium';
  const tutorDailyLimit = isProPlan ? 200 : 30;
  const tutorUsedToday = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    let count = 0;
    const allSessions = Array.isArray(chatSessions) ? chatSessions : [];
    for (const s of allSessions) {
      const updated = String(s?.updatedAt || s?.createdAt || '');
      if (updated && !updated.startsWith(todayPrefix)) continue;
      const msgs = Array.isArray(s?.messages) ? s.messages : [];
      for (const msg of msgs) {
        if (msg?.role === 'user') count += 1;
      }
    }
    return Math.min(tutorDailyLimit, count);
  }, [chatSessions, tutorDailyLimit]);
  const tutorQuotaLow = !isTeacher && tutorUsedToday >= Math.floor(tutorDailyLimit * 0.8);
  const tutorQuotaExhausted = !isTeacher && tutorUsedToday >= tutorDailyLimit;
  const [editingMsgIdx, setEditingMsgIdx] = useState(null);
  const [editingDraft, setEditingDraft] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [syncingHistory, setSyncingHistory] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [quizGenOpen, setQuizGenOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  /* State Composer Modern: Lampiran, Menu +, Mode Berpikir, Dikte & Mode Suara */
  const [attachedImage, setAttachedImage] = useState(null); // { name, dataUrl, thumbUrl, sizeKb }
  const [attachedDoc, setAttachedDoc] = useState(null); // { filename, text, charCount }
  const [attachedChapter, setAttachedChapter] = useState(null); // { id, grade, chapterTitle, summary }
  const [thinkingMode, setThinkingMode] = useState(false);
  const [plusSheetOpen, setPlusSheetOpen] = useState(false);
  const [currPickerOpen, setCurrPickerOpen] = useState(false);
  const [currPickerGrade, setCurrPickerGrade] = useState(Number(userGrade) || 11);

  /* State Dikte & Audio Recorder bersama */
  const audioRecorder = useAudioRecorder(VOICE_M4A_RECORDING);
  const [dictatePhase, setDictatePhase] = useState('idle'); // 'idle' | 'recording' | 'transcribing'
  const [dictateSec, setDictateSec] = useState(0);

  const drawerAnim = useRef(new Animated.Value(-310)).current;
  const scrollRef = useRef(null);
  const lastPrefillNonceRef = useRef(null);
  const lastSentAtRef = useRef(0);
  const recTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const activeRecTargetRef = useRef(null); // 'dictate' | 'voice' | null
  const activeReqIdRef = useRef(0);
  const activeReqThreadRef = useRef(null);
  const activeAbortCtrlRef = useRef(null);
  const activeTimeoutRef = useRef(null);
  const isMountedRef = useRef(true);
  const msgAttachmentCacheRef = useRef(new Map());

  const showFloatingToast = useCallback((msg) => {
    clearTimeout(toastTimerRef.current);
    setToastMsg(String(msg || ''));
    toastTimerRef.current = setTimeout(() => {
      if (isMountedRef.current) setToastMsg('');
    }, 2000);
  }, []);

  const cancelInFlightChat = useCallback(
    ({ showStoppedNotice = false, targetThreadId = null } = {}) => {
      const hadInFlight = Boolean(activeAbortCtrlRef.current || activeReqThreadRef.current);
      const prevThreadId = activeReqThreadRef.current;
      activeReqIdRef.current += 1;
      clearTimeout(activeTimeoutRef.current);
      activeTimeoutRef.current = null;
      if (activeAbortCtrlRef.current) {
        const ctrl = activeAbortCtrlRef.current;
        activeAbortCtrlRef.current = null;
        try { ctrl.abort(); } catch (e) {}
      }
      activeReqThreadRef.current = null;
      if (isMountedRef.current) {
        setThinkingThreadId(null);
        setThinkingIsDeep(false);
      }
      if (showStoppedNotice && hadInFlight) {
        const resolvedId = targetThreadId || prevThreadId;
        const stillExists =
          resolvedId &&
          Array.isArray(chatSessions) &&
          chatSessions.some((s) => s && s.id === resolvedId);
        if (stillExists) {
          appendChatMessages(resolvedId, [{ role: 'bot', isStopped: true, text: t('tutor.responseStopped') }]);
        }
      }
    },
    [appendChatMessages, chatSessions, t]
  );

  /* Bersihkan timer rekaman dikte & request chat saat layar unmount */
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearInterval(recTimerRef.current);
      clearTimeout(toastTimerRef.current);
      clearTimeout(activeTimeoutRef.current);
      activeReqIdRef.current += 1;
      if (activeAbortCtrlRef.current) {
        try { activeAbortCtrlRef.current.abort(); } catch (e) {}
        activeAbortCtrlRef.current = null;
      }
      try {
        if (audioRecorder?.isRecording) audioRecorder.stop();
      } catch (e) {}
    };
  }, [audioRecorder]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 90);
    });
    const subHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardVisible(false);
    });
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const handleSyncHistory = useCallback(
    async (autoSelectLatest = false) => {
      if (!pullChatSessionsFromCloud) return;
      setSyncingHistory(true);
      try {
        await pullChatSessionsFromCloud({ autoSelectLatest });
      } catch (err) {
        console.warn('[TutorScreen] Gagal menyegarkan riwayat EkoTutor AI:', err?.message || err);
      } finally {
        setSyncingHistory(false);
      }
    },
    [pullChatSessionsFromCloud]
  );

  useEffect(() => {
    handleSyncHistory(true);
  }, [handleSyncHistory, state?.user?.id]);

  // Muat ringkasan konteks kelas guru secara ringan & aman (guard sesi login)
  useEffect(() => {
    let active = true;
    if (!isTeacher || !state?.user?.id) {
      setTeacherContext(null);
      return () => {
        active = false;
      };
    }
    const baseCtx = {
      role: 'teacher',
      name: String(state.user.name || '').trim(),
      school: String(state.user.schoolName || state.user.school || '').trim(),
      classCount: 0,
      activeClasses: [],
      totalStudents: null,
      averageScore: null,
      weakestChapters: [],
      recentTopics: [],
    };
    setTeacherContext(baseCtx);

    (async () => {
      try {
        const [classes, assignments, schoolRes] = await Promise.all([
          listTeacherClasses(state.user.id).catch(() => []),
          listTeacherAssignments(state.user.id).catch(() => []),
          getSchoolStudentsOverviewMobile(null).catch(() => null),
        ]);
        if (!active) return;
        const activeList = (Array.isArray(classes) ? classes : []).filter((c) => c && !c.archived);
        const recentTopics = Array.from(
          new Set(
            (Array.isArray(assignments) ? assignments : [])
              .map((a) => String(a?.title || a?.chapter_title || '').trim())
              .filter(Boolean)
          )
        ).slice(0, 5);
        const studentRows = Array.isArray(schoolRes?.students)
          ? schoolRes.students
          : Array.isArray(schoolRes)
            ? schoolRes
            : [];
        const scores = studentRows
          .map((r) => Number(r?.avg_score ?? r?.mastery_pct ?? r?.masteryPct))
          .filter((n) => Number.isFinite(n) && n > 0);
        const averageScore = scores.length
          ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
          : null;

        setTeacherContext({
          ...baseCtx,
          classCount: activeList.length,
          activeClasses: activeList
            .slice(0, 8)
            .map((c) => `${c.name || 'Kelas'}${c.grade ? ` (Kelas ${c.grade})` : ''}`),
          totalStudents: studentRows.length || null,
          averageScore,
          recentTopics,
        });
      } catch (e) {}
    })();

    return () => {
      active = false;
    };
  }, [isTeacher, state?.user?.id, state?.user?.name, state?.user?.school, state?.user?.schoolName]);

  const sortedSessions = useMemo(
    () =>
      [...(Array.isArray(chatSessions) ? chatSessions : [])].sort(
        (a, b) => Boolean(b.pinned) - Boolean(a.pinned) || (b.updatedAt || 0) - (a.updatedAt || 0)
      ),
    [chatSessions]
  );

  const activeSession = sortedSessions.find((s) => s.id === activeChatId) || sortedSessions[0];
  const isThinkingInActiveThread = Boolean(
    thinkingThreadId && activeSession?.id && thinkingThreadId === activeSession.id
  );
  const rawChapter = getChapterById(state?.activeChapterId);
  const gradeChapters = useMemo(
    () =>
      CHAPTERS
        .filter((c) => Number(c.grade_level) === Number(userGrade))
        .map((c) => translateChapterMetaObject(c, { lang: languageCode, autoQueue: true })),
    [userGrade, languageCode, trTick]
  );
  const pickerChapters = useMemo(
    () =>
      CHAPTERS
        .filter((c) => Number(c.grade_level) === Number(currPickerGrade))
        .map((c) => translateChapterMetaObject(c, { lang: languageCode, autoQueue: true })),
    [currPickerGrade, languageCode, trTick]
  );
  const activeChapter =
    rawChapter && Number(rawChapter.grade_level) === Number(userGrade)
      ? translateChapterMetaObject(rawChapter, { lang: languageCode, autoQueue: true })
      : gradeChapters[0] || CHAPTERS[0];
  const quickChips = useMemo(() => {
    if (isTeacher) {
      return [
        t('tutor.teacherChip.1'),
        t('tutor.teacherChip.2'),
        t('tutor.teacherChip.3'),
        t('tutor.teacherChip.4'),
        t('tutor.teacherChip.5'),
        t('tutor.teacherChip.6'),
      ];
    }
    const g = [10, 11, 12].includes(Number(userGrade)) ? Number(userGrade) : 11;
    return [1, 2, 3, 4].map((idx) => t(`tutor.chip.g${g}.${idx}`));
  }, [isTeacher, t, userGrade]);

  const toggleDrawer = (open) => {
    const target = typeof open === 'boolean' ? open : !drawerOpen;
    setDrawerOpen(target);
    if (target) handleSyncHistory(false);
    Animated.spring(drawerAnim, {
      toValue: target ? 0 : -310,
      useNativeDriver: true,
      speed: 24,
      bounciness: 5,
    }).start();
  };

  const handleNewChat = () => {
    triggerHaptic('selection');
    cancelInFlightChat({ showStoppedNotice: false });
    setEditingMsgIdx(null);
    setEditingDraft('');
    createNewChatSession();
    toggleDrawer(false);
  };

  const handleOpenSolunaDrill = useCallback(() => {
    if (isTeacher) return;
    triggerHaptic('selection');
    const msgs = Array.isArray(activeSession?.messages) ? activeSession.messages : [];
    let latestUserText = '';
    for (let i = msgs.length - 1; i >= 0; i -= 1) {
      if (msgs[i]?.role === 'user' && typeof msgs[i]?.text === 'string' && msgs[i].text.trim()) {
        latestUserText = msgs[i].text.trim();
        break;
      }
    }
    const rawSessionTitle = String(activeSession?.title || '').trim();
    const isGenericTitle = /^(obrolan baru|new chat|sesi baru|chat baru)$/i.test(rawSessionTitle);
    const chapterFallback = cleanChapterTitle(activeChapter?.title);
    const topicSource =
      latestUserText ||
      (!isGenericTitle && rawSessionTitle) ||
      chapterFallback ||
      `Ekonomi Kelas ${userGrade}`;
    const topic = topicSource.replace(/\s+/g, ' ').slice(0, 100);
    const parentNav = navigation?.getParent?.();
    if (parentNav && typeof parentNav.navigate === 'function') {
      parentNav.navigate('Soluna', { topic, mode: 'drill' });
    } else {
      navigation?.navigate?.('Soluna', { topic, mode: 'drill' });
    }
  }, [isTeacher, activeSession, activeChapter, userGrade, navigation]);

  const handleResetActiveChat = () => {
    if (!activeSession) return;
    triggerHaptic('selection');
    Alert.alert(
      tr('Atur Ulang Obrolan'),
      tr('Bersihkan pesan pada obrolan ini dan mulai ulang dari sapaan awal?'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: tr('Atur Ulang'),
          style: 'destructive',
          onPress: () => {
            cancelInFlightChat({ showStoppedNotice: false });
            setEditingMsgIdx(null);
            setEditingDraft('');
            resetChatSession?.(activeSession.id);
            toggleDrawer(false);
          },
        },
      ]
    );
  };

  const handleCopyUserPrompt = async (text) => {
    const ok = await copyTextToClipboardSafe(text);
    if (ok) {
      triggerHaptic('success');
      showFloatingToast(t('tutor.copiedToast'));
    }
  };

  const handleStartEditUserMsg = (idx, origText) => {
    triggerHaptic('selection');
    setEditingMsgIdx(idx);
    setEditingDraft(String(origText || ''));
  };

  const handleCancelEditUserMsg = () => {
    setEditingMsgIdx(null);
    setEditingDraft('');
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) =>
        Math.abs(gs.dx) > 18 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.4,
      onPanResponderRelease: (_, gs) => {
        if (gs.dx > 45) toggleDrawer(true);
        else if (gs.dx < -45) toggleDrawer(false);
      },
    })
  ).current;

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [activeSession?.messages?.length, isThinkingInActiveThread]);

  // HELPER IZIN JUST-IN-TIME
  const showPermissionDeniedAlert = (titleTxt, bodyTxt) => {
    Alert.alert(titleTxt, bodyTxt, [
      { text: 'Tutup', style: 'cancel' },
      { text: 'Buka Pengaturan HP', onPress: () => Linking.openSettings().catch(() => {}) },
    ]);
  };

  const confirmMicRationaleOnce = (modeLabel) =>
    new Promise((resolve) => {
      Alert.alert(
        'Izinkan Akses Mikrofon?',
        `EkoTutor AI memerlukan mikrofon untuk mendengarkan pertanyaan suaramu pada fitur ${modeLabel}. Audio hanya digunakan untuk menjawab pertanyaan belajarmu.`,
        [
          { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
          { text: 'Lanjutkan', onPress: () => resolve(true) },
        ],
        { cancelable: true, onDismiss: () => resolve(false) }
      );
    });

  const ensureMicPermissionJustInTime = async (modeLabel = 'Dikte & Mode Suara') => {
    try {
      let current = null;
      if (typeof getRecordingPermissionsAsync === 'function') {
        current = await getRecordingPermissionsAsync().catch(() => null);
      }
      if (current?.granted || current?.status === 'granted') {
        return true;
      }
      if (current && current.status === 'denied' && current.canAskAgain === false) {
        showPermissionDeniedAlert(
          'Izin Mikrofon Diperlukan',
          'Akses mikrofon sebelumnya ditolak. Aktifkan izin mikrofon di Pengaturan HP agar kamu bisa memakai Dikte dan Mode Suara EkoTutor AI.'
        );
        return false;
      }
      if (!current || current.status === 'undetermined') {
        const proceed = await confirmMicRationaleOnce(modeLabel);
        if (!proceed) return false;
      }
      const res = await requestRecordingPermissionsAsync();
      if (res && (res.granted || res.status === 'granted')) return true;
      showPermissionDeniedAlert(
        'Izin Mikrofon Diperlukan',
        'Aktifkan izin mikrofon di Pengaturan HP agar kamu bisa memakai fitur Dikte dan Mode Suara EkoTutor AI.'
      );
      return false;
    } catch (e) {
      Alert.alert('Mikrofon Tidak Tersedia', 'Perangkat tidak dapat mengakses mikrofon saat ini.');
      return false;
    }
  };

  // MENU + : FOTO SOAL, DOKUMEN MATERI, BAB KURIKULUM
  const pickQuestionPhoto = async (useCamera = false) => {
    setPlusSheetOpen(false);
    try {
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          showPermissionDeniedAlert(
            'Izin Kamera Diperlukan',
            'Aktifkan izin kamera di Pengaturan perangkat untuk memotret soal Ekonomi.'
          );
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          showPermissionDeniedAlert(
            'Izin Galeri Diperlukan',
            'Aktifkan izin galeri foto di Pengaturan perangkat untuk memilih foto soal.'
          );
          return;
        }
      }

      const picked = useCamera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });

      if (picked.canceled || !picked.assets?.[0]?.uri) return;
      const asset = picked.assets[0];
      const targetWidth = asset.width && asset.width > 1280 ? 1280 : asset.width || 1280;

      // Kompres otomatis ke JPEG <= 1280px kualitas 0.8 (aman <= 1.5 MB)
      let manip = await ImageManipulator.manipulateAsync(
        asset.uri,
        asset.width && asset.width > 1280 ? [{ resize: { width: targetWidth } }] : [],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      if (manip.base64 && manip.base64.length * 0.75 > 1.5 * 1024 * 1024) {
        manip = await ImageManipulator.manipulateAsync(
          asset.uri,
          [{ resize: { width: 960 } }],
          { compress: 0.58, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
      }
      if (!manip.base64 || manip.base64.length * 0.75 > 1.5 * 1024 * 1024) {
        Alert.alert('Foto Terlalu Besar', 'Ukuran foto tetap di atas 1.5 MB. Coba potong bagian soalnya saja ya.');
        return;
      }

      // Thumbnail ringan 160px untuk preview gelembung chat
      const thumb = await ImageManipulator.manipulateAsync(
        manip.uri,
        [{ resize: { width: 160 } }],
        { compress: 0.65, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      setAttachedImage({
        name: String(asset.fileName || 'foto-soal.jpg').slice(0, 60),
        dataUrl: `data:image/jpeg;base64,${manip.base64}`,
        thumbUrl: `data:image/jpeg;base64,${thumb.base64 || manip.base64}`,
        sizeKb: Math.max(1, Math.round((manip.base64.length * 0.75) / 1024)),
      });
      triggerHaptic('selection');
    } catch (err) {
      Alert.alert('Gagal Memuat Foto', 'Terjadi kendala saat membuka foto soal. Coba ulangi.');
    }
  };

  const openPhotoChoiceAlert = () => {
    setPlusSheetOpen(false);
    Alert.alert('Foto Soal / Gambar', 'Pilih sumber foto soal LKS, tabel akuntansi, atau kurva:', [
      { text: 'Ambil Foto (Kamera)', onPress: () => pickQuestionPhoto(true) },
      { text: 'Pilih dari Galeri', onPress: () => pickQuestionPhoto(false) },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const pickMaterialDocument = async () => {
    setPlusSheetOpen(false);
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'text/markdown', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const doc = res.assets[0];
      const fname = String(doc.name || 'materi.txt').slice(0, 120);
      const isPdf = /\.pdf$/i.test(fname) || doc.mimeType === 'application/pdf';

      if (isPdf) {
        Alert.alert(
          'Tips Unggah PDF di HP',
          'File PDF (terutama hasil scan atau ukuran besar) lebih akurat dibaca jika kamu screenshot/foto halamannya lalu kirim lewat menu "Foto Soal / Gambar", atau unggah rangkuman teks (.txt / .md).'
        );
        return;
      }

      if (doc.size && doc.size > 2 * 1024 * 1024) {
        Alert.alert('File Terlalu Besar', 'Pilih file teks (.txt / .md) di bawah 2 MB ya.');
        return;
      }

      const rawText = await readLocalFileAsText(doc.uri);
      const trimmed = String(rawText || '').replace(/\u0000/g, '').trim().slice(0, MAX_DOC_CHARS);
      if (!trimmed) {
        Alert.alert('File Kosong', 'Isi dokumen teks kosong atau tidak bisa dibaca.');
        return;
      }
      setAttachedDoc({ filename: fname, text: trimmed, charCount: trimmed.length });
      triggerHaptic('selection');
    } catch (err) {
      Alert.alert('Gagal Membaca Dokumen', 'Pastikan file berformat .txt atau .md yang valid.');
    }
  };

  // KIRIM PESAN (TEXT, VISION, DOKUMEN, KURIKULUM, BERPIKIR, SUARA) + ABORT & THREAD GUARD
  const executeAiReplyForThread = async ({
    reqThreadId,
    cleanPrompt,
    baseHistory,
    imageBase64 = null,
    documentContext = null,
    curriculumContext = null,
    useThinking = false,
    isVoiceCall = false,
    skipCooldown = false,
    awardXp = true,
  }) => {
    const reqId = ++activeReqIdRef.current;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let clientGuardTimedOut = false;

    activeAbortCtrlRef.current = ctrl;
    activeReqThreadRef.current = reqThreadId;
    setThinkingThreadId(reqThreadId);
    setThinkingIsDeep(Boolean(useThinking));

    clearTimeout(activeTimeoutRef.current);
    activeTimeoutRef.current = setTimeout(() => {
      if (reqId !== activeReqIdRef.current) return;
      clientGuardTimedOut = true;
      try { ctrl?.abort(); } catch (e) {}
    }, CLIENT_CHAT_TIMEOUT_MS + 300);

    let answerText = '';
    try {
      const res = await generateTutorReply({
        prompt: cleanPrompt,
        history: baseHistory,
        userName: state?.user?.name || (isTeacher ? 'Pendidik' : 'Pendaki'),
        userGrade,
        userRole: isTeacher ? 'teacher' : 'student',
        teacherContext: isTeacher ? teacherContext : null,
        activeChapter: isTeacher || isVoiceCall ? null : activeChapter,
        languageCode,
        onboardingPrefs: isTeacher ? null : state?.prefs?.onboarding || null,
        imageBase64,
        documentContext,
        curriculumContext,
        thinkingMode: Boolean(useThinking),
        voiceMode: Boolean(isVoiceCall),
        skipCooldown: Boolean(skipCooldown || isVoiceCall),
        timeoutMs: CLIENT_CHAT_TIMEOUT_MS,
        signal: ctrl ? ctrl.signal : null,
      });

      if (!isMountedRef.current || reqId !== activeReqIdRef.current) {
        return null;
      }

      if (res?.aborted && !clientGuardTimedOut) {
        return null;
      }

      if (res?.timeout || clientGuardTimedOut || (!res?.ok && !res?.answer)) {
        const errTxt =
          res?.timeout || clientGuardTimedOut
            ? t('tutor.timeoutError')
            : res?.error || 'Maaf, koneksi EkoTutor AI sedang terganggu. Coba kirim ulang pertanyaanmu sebentar lagi ya!';
        appendChatMessages(reqThreadId, [{ role: 'bot', isError: true, text: errTxt }]);
        return null;
      }

      answerText =
        res?.answer || (isTeacher ? t('tutor.teacherWelcomeTitle') : tr('Halo! Ada soal Ekonomi yang mau kita bahas?'));
      appendChatMessages(reqThreadId, [
        { role: 'bot', text: answerText, ...(useThinking ? { meta: { thinkingMode: true } } : {}) },
      ]);
      if (awardXp && !isTeacher) addXP(10);
      return answerText;
    } catch (err) {
      if (!isMountedRef.current || reqId !== activeReqIdRef.current) {
        return null;
      }
      if (ctrl && ctrl.signal.aborted && !clientGuardTimedOut) {
        return null;
      }
      const errTxt = clientGuardTimedOut
        ? t('tutor.timeoutError')
        : 'Maaf, koneksi EkoTutor AI sedang terganggu. Coba kirim ulang pertanyaanmu sebentar lagi ya!';
      appendChatMessages(reqThreadId, [{ role: 'bot', isError: true, text: errTxt }]);
      return null;
    } finally {
      if (reqId === activeReqIdRef.current) {
        clearTimeout(activeTimeoutRef.current);
        activeTimeoutRef.current = null;
        if (activeAbortCtrlRef.current === ctrl) activeAbortCtrlRef.current = null;
        activeReqThreadRef.current = null;
        if (isMountedRef.current) {
          setThinkingThreadId(null);
          setThinkingIsDeep(false);
        }
      }
    }
  };

  const sendMessage = async (rawText, sendOpts = {}) => {
    const isVoiceCall = Boolean(sendOpts.voiceMode);
    const snapImage = isVoiceCall ? null : attachedImage;
    const snapDoc = isVoiceCall ? null : attachedDoc;
    const snapChapter = isVoiceCall ? null : attachedChapter;
    const snapThinking = isVoiceCall ? false : thinkingMode;

    const cleanRaw = String(rawText !== undefined ? rawText : input).trim().slice(0, 2500);
    if ((!cleanRaw && !snapImage && !snapDoc) || !activeSession || (isThinkingInActiveThread && !isVoiceCall)) {
      return null;
    }

    const nowTs = Date.now();
    if (!sendOpts.skipCooldown && lastSentAtRef.current && nowTs - lastSentAtRef.current < 2000) {
      Alert.alert('Tunggu Sebentar', 'Beri jeda 2 detik sebelum mengirim pertanyaan berikutnya ya.');
      return null;
    }

    const clean =
      cleanRaw ||
      (snapImage
        ? 'Tolong baca dan jelaskan foto soal Ekonomi ini langkah demi langkah.'
        : `Tolong ringkas poin utama dari file ${snapDoc.filename}.`);

    lastSentAtRef.current = nowTs;
    setEditingMsgIdx(null);
    setEditingDraft('');
    if (!isVoiceCall) {
      setInput('');
      setAttachedImage(null);
      setAttachedDoc(null);
      setAttachedChapter(null);
    }
    triggerHaptic('light');

    if (!isTeacher && ob && typeof ob.completeMission === 'function') {
      ob.completeMission('ekotutor');
    }

    const reqThreadId = activeSession.id;
    const userMsgCount = (activeSession.messages || []).filter((m) => m.role === 'user').length;
    const autoTitle =
      userMsgCount === 0 || activeSession.title === 'Percakapan Baru'
        ? clean.length > 30
          ? `${clean.slice(0, 30)}…`
          : clean
        : null;

    const msgClientId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const msgMeta =
      snapImage || snapDoc || snapChapter || snapThinking || isVoiceCall
        ? {
            ...(snapImage ? { imageThumb: snapImage.thumbUrl } : {}),
            ...(snapDoc ? { docName: snapDoc.filename } : {}),
            ...(snapChapter ? { chapterLabel: `Kls ${snapChapter.grade} · ${snapChapter.chapterTitle}` } : {}),
            ...(snapThinking ? { thinkingMode: true } : {}),
            ...(isVoiceCall ? { voiceMode: true } : {}),
          }
        : undefined;

    if (snapImage || snapDoc || snapChapter) {
      msgAttachmentCacheRef.current.set(msgClientId, {
        imageDataUrl: snapImage ? snapImage.dataUrl : null,
        docContext: snapDoc ? { filename: snapDoc.filename, text: snapDoc.text } : null,
        curriculumContext: snapChapter
          ? { grade: snapChapter.grade, chapterTitle: snapChapter.chapterTitle, summary: snapChapter.summary }
          : null,
      });
    }

    const baseHistory = Array.isArray(sendOpts.historyOverride)
      ? sendOpts.historyOverride
      : Array.isArray(activeSession.messages)
        ? activeSession.messages
        : [];

    appendChatMessages(
      reqThreadId,
      [{ clientId: msgClientId, role: 'user', text: clean, ...(msgMeta ? { meta: msgMeta } : {}) }],
      autoTitle
    );

    return executeAiReplyForThread({
      reqThreadId,
      cleanPrompt: clean,
      baseHistory,
      imageBase64: snapImage ? snapImage.dataUrl : null,
      documentContext: snapDoc ? { filename: snapDoc.filename, text: snapDoc.text } : null,
      curriculumContext: snapChapter
        ? { grade: snapChapter.grade, chapterTitle: snapChapter.chapterTitle, summary: snapChapter.summary }
        : null,
      useThinking: snapThinking,
      isVoiceCall,
      skipCooldown: Boolean(sendOpts.skipCooldown || isVoiceCall),
      awardXp: true,
    });
  };

  const handleSaveEditUserMsg = async (targetIdx) => {
    if (!activeSession || !Array.isArray(activeSession.messages)) return;
    const origMsg = activeSession.messages[targetIdx];
    if (!origMsg || origMsg.role !== 'user') return;

    const cleanEdited = String(editingDraft || '').trim().slice(0, 2500);
    const cached = origMsg.clientId ? msgAttachmentCacheRef.current.get(origMsg.clientId) : null;
    const preservedImg = cached?.imageDataUrl || origMsg.meta?.imageThumb || null;
    const preservedDoc = cached?.docContext || null;
    const preservedCurr = cached?.curriculumContext || null;

    if (!cleanEdited && !preservedImg && !preservedDoc) {
      showFloatingToast(t('tutor.editPlaceholder'));
      return;
    }

    const finalText =
      cleanEdited ||
      (preservedImg
        ? 'Tolong baca dan jelaskan foto soal Ekonomi ini langkah demi langkah.'
        : `Tolong ringkas poin utama dari file ${preservedDoc.filename}.`);

    triggerHaptic('light');
    cancelInFlightChat({ showStoppedNotice: false });

    const reqThreadId = activeSession.id;
    const priorMsgs = activeSession.messages.slice(0, targetIdx);
    const updatedUserMsg = {
      ...origMsg,
      text: finalText,
      ...(origMsg.meta ? { meta: { ...origMsg.meta } } : {}),
    };
    const truncatedMsgs = [...priorMsgs, updatedUserMsg];
    const firstUserIdx = truncatedMsgs.findIndex((m) => m && m.role === 'user');
    const nextTitle =
      firstUserIdx === targetIdx
        ? finalText.length > 30
          ? `${finalText.slice(0, 30)}…`
          : finalText
        : null;

    setEditingMsgIdx(null);
    setEditingDraft('');
    replaceChatMessages?.(reqThreadId, truncatedMsgs, nextTitle);

    const useThinking = Boolean((origMsg.meta && origMsg.meta.thinkingMode) || thinkingMode);
    await executeAiReplyForThread({
      reqThreadId,
      cleanPrompt: finalText,
      baseHistory: priorMsgs,
      imageBase64: preservedImg,
      documentContext: preservedDoc,
      curriculumContext: preservedCurr,
      useThinking,
      isVoiceCall: false,
      skipCooldown: true,
      awardXp: false,
    });
  };

  // MODE DIKTE (AAC/M4A -> GROQ WHISPER -> INPUT)
  const cancelActiveRecording = async () => {
    clearInterval(recTimerRef.current);
    recTimerRef.current = null;
    activeRecTargetRef.current = null;
    try {
      if (audioRecorder?.isRecording) await audioRecorder.stop();
    } catch (e) {}
    setDictatePhase('idle');
    setDictateSec(0);
  };

  const stopAndTranscribeDictation = async () => {
    clearInterval(recTimerRef.current);
    recTimerRef.current = null;
    activeRecTargetRef.current = null;
    setDictatePhase('transcribing');
    try {
      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (!uri) {
        setDictatePhase('idle');
        return;
      }
      const audioBase64 = await readLocalFileAsBase64(uri);
      const stt = await transcribeAudio({ audioBase64, mimeType: 'audio/m4a' });
      if (stt?.ok && stt.text) {
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${stt.text}` : stt.text));
        triggerHaptic('success');
      } else {
        Alert.alert('Suara Belum Terbaca', stt?.error || 'Suara tidak terdengar jelas. Coba rekam lebih dekat ke mikrofon.');
      }
    } catch (err) {
      Alert.alert('Gagal Transkripsi', 'Periksa koneksi internetmu lalu coba dikte ulang.');
    } finally {
      setDictatePhase('idle');
      setDictateSec(0);
    }
  };

  const toggleDictation = async () => {
    if (dictatePhase === 'transcribing') return;
    if (dictatePhase === 'recording') {
      await stopAndTranscribeDictation();
      return;
    }

    const granted = await ensureMicPermissionJustInTime('Dikte Suara');
    if (!granted) return;

    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      activeRecTargetRef.current = 'dictate';
      setDictatePhase('recording');
      setDictateSec(0);
      triggerHaptic('medium');

      let sec = 0;
      clearInterval(recTimerRef.current);
      recTimerRef.current = setInterval(() => {
        sec += 1;
        setDictateSec(sec);
        if (sec >= MAX_RECORD_SEC && activeRecTargetRef.current === 'dictate') {
          stopAndTranscribeDictation();
        }
      }, 1000);
    } catch (err) {
      await cancelActiveRecording();
      Alert.alert('Gagal Merekam', 'Tidak dapat memulai rekaman mikrofon saat ini.');
    }
  };

  const {
    voiceOpen,
    voicePhase,
    voiceIsInterim,
    voiceSpeechDetected,
    voiceTapToSendMode,
    voiceTranscript,
    voiceReply,
    voiceStatusNote,
    voiceStatusLabel,
    voiceMicDenied,
    pulseAnim,
    voiceMeterAnim,
    openVoiceOverlay,
    closeVoiceOverlay,
    handleTapRakaOrb,
    handleToggleVoiceMute,
  } = useEkoTutorVoice({
    audioRecorder,
    activeRecTargetRef,
    activeSession,
    userName: state?.user?.name || 'Pendaki',
    userGrade,
    userRole: isTeacher ? 'teacher' : 'student',
    teacherContext,
    languageCode,
    ensureMicPermission: ensureMicPermissionJustInTime,
    onMicPermissionDenied: () =>
      showPermissionDeniedAlert(
        'Izin Mikrofon Diperlukan',
        'Aktifkan izin mikrofon dan pengenalan suara di Pengaturan HP agar Mode Suara Live EkoTutor AI dapat bekerja.'
      ),
    cancelDictationIfActive: async () => {
      if (dictatePhase === 'recording') await cancelActiveRecording();
    },
    appendChatMessages,
    addXP: isTeacher ? undefined : addXP,
  });

  const handleGenerateHotsQuiz = (chapterObj = activeChapter) => {
    const ch = chapterObj || activeChapter;
    setQuizGenOpen(false);
    triggerHaptic('light');
    const cleanTitle = cleanChapterTitle(ch?.title || `Kelas ${userGrade}`);
    sendMessage(
      isTeacher
        ? `Susun 3 soal HOTS (C4–C5) 5 opsi pilihan ganda (A–E) lengkap dengan kisi-kisi, kunci jawaban, pembahasan, dan rubrik penskoran untuk ${ch?.pos_label || `Kelas ${userGrade}`} — ${cleanTitle}`
        : `Buat 1 soal latihan HOTS Ekonomi (5 opsi pilihan ganda A–E) lengkap dengan kunci jawaban & pembahasan langkah demi langkah untuk ${ch?.pos_label || `Kelas ${userGrade}`} — ${cleanTitle}`
    );
  };

  useEffect(() => {
    const prefill = route?.params?.prefillPrompt;
    const nonce = route?.params?.nonce || prefill;
    if (prefill && nonce && lastPrefillNonceRef.current !== nonce && activeSession && !isThinkingInActiveThread) {
      lastPrefillNonceRef.current = nonce;
      sendMessage(prefill);
    }
  }, [route?.params?.prefillPrompt, route?.params?.nonce, activeSession?.id]);

  const firstName = getPreferredFirstName(state?.user?.name, 'Pendaki');
  const { isTablet, contentMaxWidth } = useResponsive();
  const tabletWrapStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const hasInputOrAttach = Boolean(input.trim() || attachedImage || attachedDoc || attachedChapter);
  const fmtTimer = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const isLiveMeteringListening = voicePhase === 'listening' && !voiceTapToSendMode;
  const voiceOuterScale = isLiveMeteringListening
    ? voiceMeterAnim.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.34] })
    : pulseAnim;
  const voiceInnerScale = isLiveMeteringListening
    ? voiceMeterAnim.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.16] })
    : pulseAnim.interpolate({ inputRange: [0.96, 1.15], outputRange: [0.98, 1.08] });
  const voiceAvatarScale = isLiveMeteringListening
    ? voiceMeterAnim.interpolate({ inputRange: [0, 1], outputRange: [1.0, 1.06] })
    : voicePhase === 'speaking' || (voicePhase === 'listening' && voiceTapToSendMode)
      ? pulseAnim.interpolate({ inputRange: [0.96, 1.15], outputRange: [0.99, 1.04] })
      : 1;
  const voiceHaloOpacity = isLiveMeteringListening
    ? voiceMeterAnim.interpolate({ inputRange: [0, 1], outputRange: [0.28, 0.9] })
    : voicePhase === 'muted'
      ? 0.2
      : 0.68;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]} {...panResponder.panHandlers}>
      <StatusBarShield backgroundColor={theme.card} />
      {/* Top Chat Header + Riwayat, Baru, Atur Ulang, Kuis AI & Kalkulator */}
      <View style={[styles.headerWrap, { paddingTop: 10, backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={[styles.headerTopRow, tabletWrapStyle]}>
          {!isTeacher && navigation?.canGoBack?.() ? (
            <TouchableOpacity
              onPress={() => {
                triggerHaptic('selection');
                navigation.goBack();
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.elevated,
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              <Ionicons name="chevron-back" size={20} color={theme.text} />
            </TouchableOpacity>
          ) : null}
          <View style={styles.rakaHeaderRing}>
            <Image source={RAKA_MASCOT_IMG} style={styles.rakaHeaderAvatar} resizeMode="cover" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={[styles.headerTitle, { color: theme.text, fontSize: fs(15.5) }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.86}
            >
              {isTeacher
                ? t('tutor.teacherHeaderTitle')
                : 'Raka • EkoTutor AI'}
            </Text>
            {isTeacher ? (
              <Text style={[styles.headerSub, { color: theme.muted }]} numberOfLines={1}>
                {teacherContext && teacherContext.classCount > 0
                  ? `${t('tutor.teacherBadge')} · ${t('tutor.teacherContextChip', { count: teacherContext.classCount })}`
                  : (languageCode === 'id' ? `Asisten Pendidik · ${getTutorFocusLabel({ isTeacher: true })}` : t('tutor.teacherBadge'))}
              </Text>
            ) : (
              <Text style={[styles.headerSub, { color: theme.muted }]} numberOfLines={1}>
                {languageCode === 'id'
                  ? `Kelas ${userGrade} · ${getTutorFocusLabel({ grade: userGrade, isTeacher: false })}`
                  : `Kelas ${userGrade} · ${t('tutor.subtitle', { grade: userGrade })}`}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={handleResetActiveChat}
            style={{
              minWidth: 44,
              minHeight: 44,
              borderRadius: 12,
              borderWidth: 1,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.elevated,
              borderColor: theme.border,
              flexShrink: 0,
            }}
            accessibilityRole="button"
            accessibilityLabel="Atur ulang percakapan"
          >
            <Ionicons name="refresh-outline" size={19} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={tabletWrapStyle}
          contentContainerStyle={styles.headerActionRow}
        >
          <TouchableOpacity
            onPress={() => toggleDrawer(true)}
            style={[styles.actionPill, { backgroundColor: theme.elevated, borderColor: theme.border }]}
          >
            <Ionicons name="menu-outline" size={15} color={theme.text} />
            <Text style={[styles.actionPillTxt, { color: theme.text }]}>{t('mobile.tutorHistory')}</Text>
            <View style={[styles.countChip, { backgroundColor: theme.indigoSoft }]}>
              <Text style={[styles.countChipTxt, { color: theme.indigo }]}>{sortedSessions.length}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNewChat}
            style={[styles.actionPill, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}
          >
            <Ionicons name="add-circle-outline" size={15} color={theme.accentDark} />
            <Text style={[styles.actionPillTxt, { color: theme.accentDark }]}>{t('mobile.tutorNew')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setQuizGenOpen(true)}
            style={[
              styles.actionPill,
              {
                backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FEF3C7',
                borderColor: isDark ? 'rgba(245,158,11,0.35)' : '#FDE68A',
              },
            ]}
          >
            <Ionicons name="sparkles-outline" size={14} color={isDark ? COLORS.amber : COLORS.amberDark} />
            <Text style={[styles.actionPillTxt, { color: isDark ? COLORS.amber : COLORS.amberDark }]}>
              {t('mobile.tutorAiQuiz')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setCalcOpen(true)}
            style={[
              styles.actionPill,
              {
                backgroundColor: isDark ? 'rgba(37,99,235,0.18)' : '#EFF6FF',
                borderColor: isDark ? 'rgba(96,165,250,0.35)' : '#BFDBFE',
              },
            ]}
          >
            <Ionicons name="calculator-outline" size={14} color={isDark ? '#93C5FD' : '#2563EB'} />
            <Text style={[styles.actionPillTxt, { color: isDark ? '#93C5FD' : '#2563EB' }]}>{t('mobile.tutorCalc')}</Text>
          </TouchableOpacity>

          {!isTeacher ? (
            <TouchableOpacity
              onPress={handleOpenSolunaDrill}
              style={[
                styles.actionPill,
                {
                  backgroundColor: theme.surfaceTinted || theme.accentSoft,
                  borderColor: theme.accentBorder || theme.border,
                },
              ]}
              accessibilityLabel="Buka Soluna 3D Kuis Lisan"
            >
              <SunMoonIcon size={14} color={theme.accent} strokeWidth={2.2} />
              <Text style={[styles.actionPillTxt, { color: theme.accent }]}>Soluna</Text>
            </TouchableOpacity>
          ) : null}

          {!isTeacher ? (
            <QuotaBadge
              used={tutorUsedToday}
              limit={tutorDailyLimit}
              unit="pesan AI"
              resetDate="besok 00:00"
              icon="sparkles-outline"
              onPress={() => setQuotaInfoOpen(true)}
            />
          ) : null}
        </ScrollView>
      </View>

      {/* Banner Offline Tenang + Kartu Kuota Menipis/Habis (tidak tumpang tindih header) */}
      {!syncOnline ? (
        <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
          <OfflineBanner
            visible={!syncOnline}
            subtitle={
              isTeacher
                ? 'EkoTutor AI butuh internet. Manajemen Kelas dan Rekap Nilai akan sinkron kembali saat terhubung.'
                : 'EkoTutor AI butuh internet · Bank Soal HOTS, Materi tersimpan & Soluna Pomodoro tetap aktif lokal.'
            }
          />
        </View>
      ) : null}

      {tutorQuotaExhausted || tutorQuotaLow ? (
        <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
          <QuotaBadge
            variant="card"
            label={tutorQuotaExhausted ? 'Kuota EkoTutor Harian Penuh' : 'Kuota EkoTutor Harian Hampir Penuh'}
            used={tutorUsedToday}
            limit={tutorDailyLimit}
            unit="pesan AI"
            resetDate="besok 00:00"
            onPress={() => setQuotaInfoOpen(true)}
          />
        </View>
      ) : null}

      {/* Quick Chips Khusus Kelas Aktif */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.chipsRow, { backgroundColor: theme.card, borderBottomColor: theme.border }]}
        contentContainerStyle={styles.chipsContent}
      >
        {quickChips.map((c, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => sendMessage(c)}
            style={[styles.chip, { backgroundColor: theme.elevated, borderColor: theme.border }]}
          >
            <T style={[styles.chipTxt, { color: theme.textSecondary }]}>{c}</T>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Messages Stream + Modern Capsule Composer */}
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.stream, tabletWrapStyle]}
        >
          {(activeSession?.messages || []).map((m, idx) => {
            const isUser = m.role === 'user';
            const isInitialWelcome = !isUser && isLegacyTutorWelcomeMessage(m, idx);
            const welcomeBase = buildTutorWelcomeMessage({
              firstName,
              grade: userGrade,
              isTeacher,
            });
            const rawBody = isInitialWelcome
              ? (isTeacher || languageCode === 'id' ? welcomeBase : t('tutor.welcomeTitle'))
              : String(m.text || '');
            const displayMsg = rawBody;
            const meta = isUser && m.meta && typeof m.meta === 'object' ? m.meta : null;

            if (!isUser && m.isStopped) {
              return (
                <View key={idx} style={[styles.msgRow, isTablet && { maxWidth: '80%' }]}>
                  <View
                    style={[
                      styles.stoppedIconBadge,
                      {
                        backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                      },
                    ]}
                  >
                    <Ionicons name="stop" size={14} color={isDark ? '#CBD5E1' : '#475569'} />
                  </View>
                  <View
                    style={[
                      styles.stoppedBubble,
                      {
                        backgroundColor: isDark ? 'rgba(30,41,59,0.85)' : '#F1F5F9',
                        borderColor: isDark ? 'rgba(148,163,184,0.28)' : '#CBD5E1',
                      },
                    ]}
                  >
                    <Text style={[styles.stoppedBubbleTxt, { color: isDark ? '#CBD5E1' : '#475569' }]}>
                      {t('tutor.responseStopped')}
                    </Text>
                  </View>
                </View>
              );
            }

            if (!isUser && m.isError) {
              return (
                <View key={idx} style={[styles.msgRow, isTablet && { maxWidth: '80%' }]}>
                  <View style={styles.errorIconBadge}>
                    <Ionicons name="alert-circle" size={18} color="#FFFFFF" />
                  </View>
                  <View
                    style={[
                      styles.errorBubble,
                      {
                        backgroundColor: isDark ? 'rgba(239,68,68,0.16)' : '#FEF2F2',
                        borderColor: isDark ? 'rgba(248,113,113,0.35)' : '#FECACA',
                      },
                    ]}
                  >
                    <Text style={[styles.errorBubbleTxt, { color: isDark ? '#FECACA' : '#991B1B' }]}>
                      {displayMsg}
                    </Text>
                  </View>
                </View>
              );
            }

            if (isUser && editingMsgIdx === idx) {
              return (
                <View key={idx} style={[styles.editRowWrap, isTablet && { maxWidth: '85%' }]}>
                  <View
                    style={[
                      styles.editCard,
                      {
                        backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                        borderColor: '#10B981',
                      },
                    ]}
                  >
                    {meta ? (
                      <View style={styles.msgMetaWrap}>
                        {meta.imageThumb ? (
                          <Image source={{ uri: meta.imageThumb }} style={styles.msgThumbImg} resizeMode="cover" />
                        ) : null}
                        <View style={styles.msgMetaChips}>
                          {meta.docName ? (
                            <View style={[styles.msgMetaChip, { backgroundColor: isDark ? 'rgba(148,163,184,0.2)' : '#E2E8F0' }]}>
                              <Text style={[styles.msgMetaChipTxt, { color: theme.text }]} numberOfLines={1}>📄 {meta.docName}</Text>
                            </View>
                          ) : null}
                          {meta.chapterLabel ? (
                            <View style={[styles.msgMetaChip, { backgroundColor: isDark ? 'rgba(148,163,184,0.2)' : '#E2E8F0' }]}>
                              <Text style={[styles.msgMetaChipTxt, { color: theme.text }]} numberOfLines={1}>📚 {meta.chapterLabel}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    ) : null}
                    <TextInput
                      value={editingDraft}
                      onChangeText={setEditingDraft}
                      multiline
                      autoFocus
                      maxLength={2500}
                      placeholder={t('tutor.editPlaceholder')}
                      placeholderTextColor={theme.muted}
                      style={[styles.editInput, { color: theme.text }]}
                    />
                    <View style={styles.editBtnRow}>
                      <TouchableOpacity
                        onPress={handleCancelEditUserMsg}
                        style={[styles.editCancelBtn, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }]}
                      >
                        <Text style={[styles.editCancelTxt, { color: isDark ? '#E2E8F0' : '#334155' }]}>
                          {t('common.cancel')}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleSaveEditUserMsg(idx)}
                        style={styles.editSaveBtn}
                      >
                        <Text style={styles.editSaveTxt}>{t('tutor.saveAndSend')}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }

            if (isUser) {
              return (
                <View key={idx} style={[styles.userMsgBlock, isTablet && { maxWidth: '80%' }]}>
                  <View style={[styles.msgRow, styles.msgRowUser, { maxWidth: '100%' }]}>
                    <AvatarRenderer user={state?.user} size={34} />
                    <View style={[styles.bubble, styles.bubbleUser]}>
                      {meta ? (
                        <View style={styles.msgMetaWrap}>
                          {meta.imageThumb ? (
                            <Image source={{ uri: meta.imageThumb }} style={styles.msgThumbImg} resizeMode="cover" />
                          ) : null}
                          <View style={styles.msgMetaChips}>
                            {meta.docName ? (
                              <View style={styles.msgMetaChip}>
                                <Text style={styles.msgMetaChipTxt} numberOfLines={1}>📄 {meta.docName}</Text>
                              </View>
                            ) : null}
                            {meta.chapterLabel ? (
                              <View style={styles.msgMetaChip}>
                                <Text style={styles.msgMetaChipTxt} numberOfLines={1}>📚 {meta.chapterLabel}</Text>
                              </View>
                            ) : null}
                            {meta.thinkingMode ? (
                              <View style={styles.msgMetaChip}>
                                <Text style={styles.msgMetaChipTxt}>🧠 {t('tutor.chipHotsThink')}</Text>
                              </View>
                            ) : null}
                            {meta.voiceMode ? (
                              <View style={styles.msgMetaChip}>
                                <Text style={styles.msgMetaChipTxt}>🎙️ {t('tutor.voiceMode')}</Text>
                              </View>
                            ) : null}
                          </View>
                        </View>
                      ) : null}
                      <MarkdownText
                        style={[styles.bubbleTxt, { color: '#FFFFFF' }]}
                        boldStyle={{ fontWeight: '700', color: '#FFFFFF' }}
                      >
                        {displayMsg}
                      </MarkdownText>
                    </View>
                  </View>
                  <View style={styles.userActionRow}>
                    <TouchableOpacity
                      onPress={() => handleCopyUserPrompt(displayMsg)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      style={styles.userActionBtn}
                      accessibilityLabel={t('tutor.copyBtn')}
                    >
                      <Ionicons name="copy-outline" size={13.5} color={theme.muted} />
                      <Text style={[styles.userActionTxt, { color: theme.muted }]}>{t('tutor.copyBtn')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleStartEditUserMsg(idx, displayMsg)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      style={styles.userActionBtn}
                      accessibilityLabel={t('tutor.editPrompt')}
                    >
                      <Ionicons name="pencil-outline" size={13.5} color={theme.muted} />
                      <Text style={[styles.userActionTxt, { color: theme.muted }]}>{t('tutor.editBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }

            return (
              <View key={idx} style={[styles.msgRow, isTablet && { maxWidth: '80%' }]}>
                <View style={styles.rakaAvatarRing}>
                  <Image source={RAKA_MASCOT_IMG} style={styles.rakaMsgAvatar} resizeMode="cover" />
                </View>
                <View style={[styles.bubble, styles.bubbleBot, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.rakaSenderLbl, { color: isDark ? '#34D399' : '#047857' }]}>
                    {isTeacher ? 'EkoTutor AI' : 'Raka · EkoTutor AI'}
                  </Text>
                  <MarkdownText
                    style={[styles.bubbleTxt, { color: theme.text }]}
                    boldStyle={{ fontWeight: '700', color: theme.text }}
                  >
                    {displayMsg}
                  </MarkdownText>
                </View>
              </View>
            );
          })}
          {isThinkingInActiveThread && (
            <View style={[styles.msgRow, isTablet && { maxWidth: '80%' }]}>
              <View style={styles.rakaAvatarRing}>
                <Image source={RAKA_MASCOT_IMG} style={styles.rakaMsgAvatar} resizeMode="cover" />
              </View>
              <View style={[styles.bubble, styles.bubbleBot, styles.thinkingBubble, { backgroundColor: theme.card, borderColor: '#10B981' }]}>
                <ActivityIndicator size="small" color="#10B981" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rakaSenderLbl, { color: isDark ? '#34D399' : '#047857', marginBottom: 1 }]}>
                    {isTeacher ? 'EkoTutor AI' : 'Raka · EkoTutor AI'}
                  </Text>
                  {isTeacher ? (
                    <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12.5 }}>
                      {t('tutor.teacherThinking')}
                    </Text>
                  ) : (
                    <Text style={{ color: theme.muted, fontWeight: '700', fontSize: 12.5 }}>
                      {thinkingIsDeep ? t('tutor.thinkingDeep') : t('tutor.thinkingNormal')}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {Boolean(toastMsg) && (
          <View pointerEvents="none" style={styles.floatingToastWrap}>
            <View style={[styles.floatingToastPill, { backgroundColor: isDark ? '#1E293B' : '#0F172A' }]}>
              <Ionicons name="checkmark-circle" size={15} color="#34D399" />
              <Text style={styles.floatingToastTxt}>{toastMsg}</Text>
            </View>
          </View>
        )}

        {/* COMPOSER KAPSUL MODERN (Lampiran, Menu +, Berpikir, Dikte & Mode Suara / Kirim) */}
        <View
          style={[
            styles.composerOuter,
            {
              paddingBottom: keyboardVisible ? 8 : bottomBarPad,
              backgroundColor: isDark ? '#0B1120' : theme.card,
              borderTopColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.composerCard,
              tabletWrapStyle,
              {
                backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                borderColor: isDark ? 'rgba(148,163,184,0.28)' : '#CBD5E1',
              },
            ]}
          >
            {/* Baris Lampiran Aktif (hanya muncul bila ada gambar/file/bab) */}
            {(attachedImage || attachedDoc || attachedChapter) && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.attachBarRow}
              >
                {attachedImage && (
                  <View style={[styles.attachChip, { backgroundColor: isDark ? '#0F172A' : '#FFFFFF', borderColor: theme.border }]}>
                    <Image source={{ uri: attachedImage.thumbUrl }} style={styles.attachThumb} />
                    <Text style={[styles.attachTxt, { color: theme.text }]} numberOfLines={1}>
                      {attachedImage.name} ({attachedImage.sizeKb} KB)
                    </Text>
                    <TouchableOpacity onPress={() => setAttachedImage(null)} style={styles.attachXBtn}>
                      <Ionicons name="close" size={13} color={theme.muted} />
                    </TouchableOpacity>
                  </View>
                )}
                {attachedDoc && (
                  <View style={[styles.attachChip, { backgroundColor: isDark ? 'rgba(99,102,241,0.22)' : '#EEF2FF', borderColor: isDark ? '#818CF8' : '#C7D2FE' }]}>
                    <Text style={[styles.attachTxt, { color: isDark ? '#C7D2FE' : '#3730A3' }]} numberOfLines={1}>
                      📄 {attachedDoc.filename}
                    </Text>
                    <TouchableOpacity onPress={() => setAttachedDoc(null)} style={styles.attachXBtn}>
                      <Ionicons name="close" size={13} color={isDark ? '#C7D2FE' : '#3730A3'} />
                    </TouchableOpacity>
                  </View>
                )}
                {attachedChapter && (
                  <View style={[styles.attachChip, { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5', borderColor: isDark ? '#34D399' : '#6EE7B7' }]}>
                    <Text style={[styles.attachTxt, { color: isDark ? '#6EE7B7' : '#065F46' }]} numberOfLines={1}>
                      📚 Kls {attachedChapter.grade} · {attachedChapter.chapterTitle}
                    </Text>
                    <TouchableOpacity onPress={() => setAttachedChapter(null)} style={styles.attachXBtn}>
                      <Ionicons name="close" size={13} color={isDark ? '#6EE7B7' : '#065F46'} />
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}

            {/* Status Rekaman Dikte */}
            {dictatePhase !== 'idle' && (
              <View style={styles.dictateBanner}>
                <View style={styles.recDot} />
                <Text style={styles.dictateBannerTxt} numberOfLines={1}>
                  {dictatePhase === 'recording'
                    ? t('tutor.dictateListening', { time: fmtTimer(dictateSec) })
                    : t('tutor.dictateTranscribing')}
                </Text>
                {dictatePhase === 'recording' && (
                  <TouchableOpacity onPress={cancelActiveRecording} style={{ paddingHorizontal: 6 }}>
                    <Text style={styles.dictateCancelTxt}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* 2 Starter Prompt Chips Siap Ketuk (Onboarding Siswa saat chat masih kosong) */}
            {!isTeacher &&
              !isThinkingInActiveThread &&
              !(activeSession?.messages || []).some((m) => m && m.role === 'user') && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  {[
                    'Jelaskan rumus elastisitas secara singkat',
                    'Contoh jurnal penyesuaian perlengkapan',
                  ].map((promptText) => (
                    <TouchableOpacity
                      key={promptText}
                      activeOpacity={0.85}
                      onPress={() => sendMessage(promptText)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        minHeight: 44,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 12,
                        borderWidth: 1,
                        backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                        borderColor: isDark ? 'rgba(52,211,153,0.4)' : '#A7F3D0',
                        flexShrink: 1,
                      }}
                    >
                      <Ionicons name="sparkles-outline" size={14} color={isDark ? '#6EE7B7' : '#047857'} />
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color: isDark ? '#D1FAE5' : '#065F46',
                          flexShrink: 1,
                        }}
                      >
                        {promptText}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

            {/* Input Teks Multi-Baris */}
            <TextInput
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={2500}
              onFocus={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120)}
              placeholder={isTeacher ? t('tutor.teacherPlaceholder') : t('tutor.inputPlaceholder')}
              placeholderTextColor={theme.muted}
              style={[styles.composerInput, { color: theme.text }]}
            />

            {/* Bar Aksi Bawah Composer */}
            <View style={styles.composerBar}>
              <View style={styles.composerLeft}>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('selection');
                    setPlusSheetOpen(true);
                  }}
                  style={[
                    styles.iconCircleBtn,
                    {
                      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                      borderColor: isDark ? 'rgba(148,163,184,0.3)' : '#CBD5E1',
                    },
                  ]}
                  accessibilityLabel="Tambah lampiran"
                >
                  <Ionicons name="add" size={20} color={theme.text} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('selection');
                    setThinkingMode((v) => !v);
                  }}
                  style={[
                    styles.thinkChip,
                    {
                      backgroundColor: thinkingMode
                        ? isDark
                          ? 'rgba(16,185,129,0.24)'
                          : '#ECFDF5'
                        : isDark
                          ? '#0F172A'
                          : '#FFFFFF',
                      borderColor: thinkingMode
                        ? '#10B981'
                        : isDark
                          ? 'rgba(148,163,184,0.3)'
                          : '#CBD5E1',
                    },
                  ]}
                >
                  <Text style={{ fontSize: 13 }}>🧠</Text>
                  <Text
                    style={[
                      styles.thinkChipTxt,
                      { color: thinkingMode ? (isDark ? '#6EE7B7' : '#047857') : theme.textSecondary },
                    ]}
                  >
                    {t('mobile.tutorThinkBtn')}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.composerRight}>
                {/* 1. Tombol Dikte (Mikrofon) */}
                <TouchableOpacity
                  onPress={toggleDictation}
                  disabled={dictatePhase === 'transcribing'}
                  style={[
                    styles.iconCircleBtn,
                    dictatePhase === 'recording'
                      ? { backgroundColor: '#EF4444', borderColor: '#DC2626' }
                      : {
                          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                          borderColor: isDark ? 'rgba(148,163,184,0.3)' : '#CBD5E1',
                        },
                  ]}
                  accessibilityLabel="Dikte suara"
                >
                  {dictatePhase === 'transcribing' ? (
                    <ActivityIndicator size="small" color="#10B981" />
                  ) : (
                    <Ionicons
                      name={dictatePhase === 'recording' ? 'stop' : 'mic-outline'}
                      size={18}
                      color={dictatePhase === 'recording' ? '#FFFFFF' : theme.text}
                    />
                  )}
                </TouchableOpacity>

                {/* 2. Tombol Hentikan Respons (saat AI berpikir) vs Kirim vs Mode Suara */}
                {isThinkingInActiveThread ? (
                  <TouchableOpacity
                    onPress={() => {
                      triggerHaptic('medium');
                      cancelInFlightChat({ showStoppedNotice: true, targetThreadId: activeSession?.id });
                    }}
                    style={[
                      styles.stopCircleBtn,
                      { backgroundColor: isDark ? '#F8FAFC' : '#0F172A' },
                    ]}
                    accessibilityLabel={t('tutor.stopResponse')}
                    accessibilityRole="button"
                  >
                    <View
                      style={[
                        styles.stopSquareGlyph,
                        { backgroundColor: isDark ? '#0F172A' : '#FFFFFF' },
                      ]}
                    />
                  </TouchableOpacity>
                ) : hasInputOrAttach ? (
                  <TouchableOpacity
                    onPress={() => sendMessage(input)}
                    style={styles.primaryCircleBtn}
                    accessibilityLabel={t('tutor.sendBtn')}
                  >
                    <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                ) : isTeacher ? (
                  <TouchableOpacity
                    disabled
                    style={[styles.primaryCircleBtn, { opacity: 0.42 }]}
                    accessibilityLabel={t('tutor.sendBtn')}
                    accessibilityState={{ disabled: true }}
                  >
                    <Ionicons name="arrow-up" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={openVoiceOverlay}
                    style={styles.primaryCircleBtn}
                    accessibilityLabel={t('tutor.voiceMode')}
                  >
                    <Ionicons name="pulse" size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Bottom Sheet Menu + (3 Opsi Khusus Belajar Ekonomi) */}
      <Modal visible={plusSheetOpen} transparent animationType="slide" onRequestClose={() => setPlusSheetOpen(false)}>
        <Pressable style={styles.quizBackdrop} onPress={() => setPlusSheetOpen(false)}>
          <Pressable
            style={[styles.plusSheet, { backgroundColor: isDark ? '#0F172A' : theme.card, paddingBottom: bottomBarPad + 12 }]}
            onPress={() => {}}
          >
            <View style={[styles.quizHead, { borderBottomColor: theme.border }]}>
              <Text style={{ fontSize: 15.5, fontWeight: '900', color: theme.text, flex: 1 }}>
                {t('tutor.attachSheetTitle')}
              </Text>
              <TouchableOpacity onPress={() => setPlusSheetOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={openPhotoChoiceAlert}
              style={[styles.plusOptionRow, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC', borderColor: theme.border }]}
            >
              <View style={[styles.plusOptionIco, { backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5' }]}>
                <Ionicons name="image-outline" size={20} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.plusOptionTitle, { color: theme.text }]}>{t('tutor.attachPhotoTitle')}</Text>
                <Text style={[styles.plusOptionSub, { color: theme.muted }]}>
                  {t('tutor.attachPhotoSub')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.muted} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={pickMaterialDocument}
              style={[styles.plusOptionRow, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC', borderColor: theme.border }]}
            >
              <View style={[styles.plusOptionIco, { backgroundColor: isDark ? 'rgba(99,102,241,0.2)' : '#EEF2FF' }]}>
                <Ionicons name="document-text-outline" size={20} color="#6366F1" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.plusOptionTitle, { color: theme.text }]}>{t('tutor.attachDocTitle')}</Text>
                <Text style={[styles.plusOptionSub, { color: theme.muted }]}>
                  {t('tutor.attachDocSub')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.muted} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setPlusSheetOpen(false);
                setCurrPickerGrade(Number(userGrade) || 11);
                setCurrPickerOpen(true);
              }}
              style={[styles.plusOptionRow, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC', borderColor: theme.border }]}
            >
              <View style={[styles.plusOptionIco, { backgroundColor: isDark ? 'rgba(245,158,11,0.2)' : '#FEF3C7' }]}>
                <Ionicons name="book-outline" size={20} color="#F59E0B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.plusOptionTitle, { color: theme.text }]}>{t('tutor.attachChapterTitle')}</Text>
                <Text style={[styles.plusOptionSub, { color: theme.muted }]}>
                  {t('tutor.attachChapterSub')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.muted} />
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Bottom Sheet Pemilih Bab Kurikulum (Kelas 10, 11, 12) */}
      <Modal visible={currPickerOpen} transparent animationType="slide" onRequestClose={() => setCurrPickerOpen(false)}>
        <View style={styles.quizBackdrop}>
          <View style={[styles.quizSheet, { backgroundColor: isDark ? '#0F172A' : theme.card, paddingBottom: bottomBarPad + 8 }]}>
            <View style={[styles.quizHead, { borderBottomColor: theme.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }}>{t('tutor.attachChapterTitle')}</Text>
                <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 2 }}>
                  {t('tutor.chapterFocusSub')}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setCurrPickerOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>

            <View style={styles.currGradeRow}>
              {[10, 11, 12].map((g) => {
                const active = Number(currPickerGrade) === g;
                return (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setCurrPickerGrade(g)}
                    style={[
                      styles.currGradeBtn,
                      {
                        backgroundColor: active ? '#059669' : isDark ? '#1E293B' : '#F1F5F9',
                        borderColor: active ? '#10B981' : theme.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: active ? '#FFFFFF' : theme.textSecondary }}>
                      {t('common.gradeLabel', { grade: g })}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ScrollView style={{ maxHeight: 310 }} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {pickerChapters.map((ch) => {
                const titleClean = cleanChapterTitle(ch.title);
                return (
                  <TouchableOpacity
                    key={ch.id}
                    onPress={() => {
                      setAttachedChapter({
                        id: ch.id,
                        grade: ch.grade_level,
                        chapterTitle: titleClean,
                        summary: String(ch.summary || ch.subtopics_text || '').slice(0, 1600),
                      });
                      setCurrPickerOpen(false);
                      triggerHaptic('selection');
                    }}
                    style={[styles.quizChapRow, { backgroundColor: isDark ? '#1E293B' : theme.elevated, borderColor: theme.border }]}
                  >
                    <View style={[styles.quizChapNum, { backgroundColor: 'rgba(16,185,129,0.16)' }]}>
                      <Text style={{ fontSize: 11, fontWeight: '900', color: '#10B981' }}>{ch.no}</Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={2}>
                        {titleClean}
                      </Text>
                      <Text style={{ fontSize: 10.5, fontWeight: '600', color: theme.muted, marginTop: 1 }} numberOfLines={1}>
                        {(ch.subtopics || []).slice(0, 3).join(' · ') || ch.pos_label}
                      </Text>
                    </View>
                    <Ionicons name="add-circle" size={20} color="#10B981" />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Fullscreen Overlay Mode Suara Ultra-Minimalis (khusus Siswa) */}
      <Modal visible={voiceOpen && !isTeacher} animationType="fade" statusBarTranslucent onRequestClose={closeVoiceOverlay}>
        <View style={[styles.voiceRoot, { paddingTop: topHeaderPad + 12, paddingBottom: bottomBarPad + 24 }]}>
          <View style={styles.voiceTopBarCenter}>
            <View style={styles.voiceBrandPill}>
              <Ionicons name="sparkles" size={14} color="#6EE7B7" />
              <Text style={styles.voiceBrandTxt}>{t('mobile.voiceBrand')}</Text>
            </View>
          </View>

          <View style={styles.voiceCenter}>
            <TouchableOpacity
              activeOpacity={0.86}
              onPress={handleTapRakaOrb}
              disabled={voicePhase !== 'speaking' && voicePhase !== 'muted' && voicePhase !== 'listening'}
              accessibilityLabel={
                voicePhase === 'speaking'
                  ? 'Ketuk lingkaran Raka untuk memotong pembicaraan'
                  : 'Lingkaran status suara Raka'
              }
              style={styles.voiceStage}
            >
              <Animated.View
                style={[
                  styles.voiceRingOuter,
                  {
                    opacity: voiceHaloOpacity,
                    transform: [{ scale: voiceOuterScale }],
                    borderColor:
                      voicePhase === 'listening'
                        ? voiceSpeechDetected
                          ? 'rgba(52,211,153,0.92)'
                          : voiceTapToSendMode
                            ? 'rgba(52,211,153,0.78)'
                            : 'rgba(16,185,129,0.52)'
                        : voicePhase === 'thinking'
                          ? 'rgba(129,140,248,0.78)'
                          : voicePhase === 'speaking'
                            ? 'rgba(251,191,36,0.85)'
                            : 'rgba(148,163,184,0.3)',
                    backgroundColor:
                      voicePhase === 'listening' && (voiceSpeechDetected || voiceTapToSendMode)
                        ? 'rgba(16,185,129,0.12)'
                        : voicePhase === 'speaking'
                          ? 'rgba(245,158,11,0.1)'
                          : 'transparent',
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.voiceRingInner,
                  {
                    transform: [{ scale: voiceInnerScale }],
                    borderColor:
                      voicePhase === 'speaking'
                        ? 'rgba(251,191,36,0.55)'
                        : voicePhase === 'thinking' || voicePhase === 'transcribing'
                          ? 'rgba(129,140,248,0.55)'
                          : voicePhase === 'muted'
                            ? 'rgba(148,163,184,0.25)'
                            : 'rgba(52,211,153,0.5)',
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.voiceMascotWrap,
                  {
                    transform: [{ scale: voiceAvatarScale }],
                    borderColor:
                      voicePhase === 'speaking'
                        ? '#FBBF24'
                        : voicePhase === 'thinking' || voicePhase === 'transcribing'
                          ? '#818CF8'
                          : voicePhase === 'muted'
                            ? '#64748B'
                            : '#34D399',
                  },
                ]}
              >
                <Image source={RAKA_MASCOT_IMG} style={styles.voiceMascotImg} resizeMode="cover" />
              </Animated.View>
            </TouchableOpacity>

            <View style={{ alignItems: 'center', gap: 8 }}>
              <Text style={styles.voiceStatusTxt}>
                {voicePhase === 'listening'
                  ? voiceTapToSendMode
                    ? t('mobile.voiceTapToSend')
                    : t('mobile.voiceListening')
                  : voicePhase === 'muted'
                    ? t('mobile.voiceMuted')
                    : voicePhase === 'thinking'
                      ? t('mobile.voiceThinking')
                      : voicePhase === 'speaking'
                        ? t('mobile.voiceSpeaking')
                        : voiceStatusLabel}
              </Text>

              {/* 5 bar gelombang suara minimalis yang reaktif langsung terhadap metering mikrofon */}
              <View style={styles.voiceWaveRow} pointerEvents="none">
                {VOICE_WAVE_WEIGHTS.map((weight, idx) => {
                  const barScaleY = isLiveMeteringListening
                    ? voiceMeterAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.22, 0.25 + weight * 0.95],
                      })
                    : voicePhase === 'speaking' || (voicePhase === 'listening' && voiceTapToSendMode)
                      ? pulseAnim.interpolate({
                          inputRange: [0.96, 1.15],
                          outputRange: [0.28, 0.35 + weight * 0.68],
                        })
                      : 0.22;
                  const barColor =
                    voicePhase === 'speaking'
                      ? '#FBBF24'
                      : voicePhase === 'thinking'
                        ? '#818CF8'
                        : voicePhase === 'muted'
                          ? '#475569'
                          : '#34D399';
                  return (
                    <Animated.View
                      key={idx}
                      style={[
                        styles.voiceWaveBar,
                        {
                          backgroundColor: barColor,
                          transform: [{ scaleY: barScaleY }],
                        },
                      ]}
                    />
                  );
                })}
              </View>

              {voicePhase === 'speaking' ? (
                <Text style={styles.voiceSubHint}>{t('mobile.voiceInterruptHint')}</Text>
              ) : voiceStatusNote ? (
                <View style={{ alignItems: 'center', gap: 8 }}>
                  <Text style={styles.voiceSubHint}>{voiceStatusNote}</Text>
                  {voiceMicDenied ? (
                    <TouchableOpacity
                      onPress={() => Linking.openSettings().catch(() => {})}
                      activeOpacity={0.85}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 999,
                        backgroundColor: 'rgba(16,185,129,0.22)',
                        borderWidth: 1,
                        borderColor: '#34D399',
                      }}
                    >
                      <Ionicons name="settings-outline" size={14} color="#6EE7B7" />
                      <Text style={{ color: '#ECFDF5', fontSize: 12, fontWeight: '800' }}>
                        Buka Pengaturan HP
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}
            </View>

            <View style={styles.voiceCaptionBox}>
              {voiceTranscript ? (
                <Text
                  style={[styles.voiceQText, voiceIsInterim && { opacity: 0.78, fontStyle: 'italic' }]}
                  numberOfLines={3}
                >
                  “{voiceTranscript}{voiceIsInterim ? '…' : ''}”
                </Text>
              ) : null}
              {voiceReply ? (
                <ScrollView style={{ maxHeight: 140 }}>
                  <Text style={styles.voiceAText}>{voiceReply}</Text>
                </ScrollView>
              ) : !voiceTranscript ? (
                <Text style={styles.voiceHintTxt}>
                  {t('mobile.voiceIdleHint')}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.voiceControlsDual}>
            <View style={styles.voiceActionSlot}>
              <TouchableOpacity
                onPress={handleToggleVoiceMute}
                disabled={voicePhase === 'transcribing' || voicePhase === 'thinking'}
                activeOpacity={0.84}
                style={[
                  styles.voiceRoundBtn,
                  voicePhase === 'muted' && styles.voiceRoundBtnMuted,
                  (voicePhase === 'transcribing' || voicePhase === 'thinking') && { opacity: 0.45 },
                ]}
                accessibilityLabel={voicePhase === 'muted' ? t('mobile.voiceUnmute') : t('mobile.voiceMute')}
              >
                <Ionicons
                  name={voicePhase === 'muted' ? 'mic-off' : 'mic'}
                  size={27}
                  color={voicePhase === 'muted' ? '#FCA5A5' : '#F8FAFC'}
                />
              </TouchableOpacity>
              <Text style={styles.voiceRoundLbl}>
                {voicePhase === 'muted' ? t('mobile.voiceUnmute') : t('mobile.voiceMute')}
              </Text>
            </View>

            <View style={styles.voiceActionSlot}>
              <TouchableOpacity
                onPress={closeVoiceOverlay}
                activeOpacity={0.84}
                style={styles.voiceRoundBtnClose}
                accessibilityLabel={t('mobile.voiceClose')}
              >
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.voiceRoundLbl}>{t('mobile.voiceClose')}</Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Slide-Over Left History Drawer (100% Synced with Web public.ai_chat_sessions) */}
      {drawerOpen && <Pressable onPress={() => toggleDrawer(false)} style={styles.drawerBackdrop} />}
      <Animated.View
        style={[
          styles.drawerPanel,
          { backgroundColor: theme.card, transform: [{ translateX: drawerAnim }] },
        ]}
      >
        <View style={{ flex: 1 }}>
          <View style={[styles.drawerTop, { paddingTop: topHeaderPad, borderBottomColor: theme.border }]}>
            <TouchableOpacity
              onPress={handleNewChat}
              style={[styles.newChatBtn, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }]}
            >
              <Ionicons name="create-outline" size={16} color="#fff" />
              <Text style={styles.newChatTxt}>{t('tutor.newChat')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleSyncHistory(false)}
              style={[styles.drawerIconBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              accessibilityLabel={t('room.refreshBtn')}
            >
              {syncingHistory ? (
                <ActivityIndicator size="small" color={theme.indigo} />
              ) : (
                <Ionicons name="refresh" size={17} color={theme.indigo} />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => toggleDrawer(false)} style={{ padding: 6 }}>
              <Ionicons name="close" size={22} color={theme.muted} />
            </TouchableOpacity>
          </View>

          <View style={styles.drawerSubHead}>
            <Text style={[styles.drawerSection, { color: theme.muted, paddingVertical: 0, paddingHorizontal: 0 }]}>
              {t('tutor.allConversationsCount', { count: sortedSessions.length })}
            </Text>
          </View>

          <ScrollView style={{ flex: 1, paddingHorizontal: 10 }} contentContainerStyle={{ paddingBottom: bottomBarPad }}>
            {sortedSessions.map((sess) => {
              const active = sess.id === activeSession?.id;
              const msgCount = Array.isArray(sess.messages) ? sess.messages.filter((m) => m?.role === 'user').length : 0;
              return (
                <TouchableOpacity
                  key={sess.id}
                  onPress={() => {
                    if (sess.id !== activeSession?.id) {
                      cancelInFlightChat({ showStoppedNotice: false });
                      setEditingMsgIdx(null);
                      setEditingDraft('');
                      setActiveChatId(sess.id);
                    }
                    toggleDrawer(false);
                  }}
                  style={[styles.sessRow, active && { backgroundColor: theme.accentSoft, borderColor: theme.accent, borderWidth: 1 }]}
                >
                  <Ionicons
                    name={sess.pinned ? 'pin' : 'chatbubble-ellipses-outline'}
                    size={16}
                    color={sess.pinned ? COLORS.amberDark : theme.muted}
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.sessTitle, { color: theme.text, fontSize: fs(13) }]} numberOfLines={1}>
                      {sess.title === 'Percakapan Baru' ? tr('Percakapan Baru') : sess.title}
                    </Text>
                    <Text style={{ fontSize: fs(10.5), fontWeight: '700', color: theme.muted, marginTop: 1 }}>
                      {msgCount > 0 ? `${msgCount} ${tr('pertanyaan')}` : tr('Baru dimulai')}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => togglePinChatSession(sess.id)} style={{ padding: 4 }}>
                    <Ionicons
                      name={sess.pinned ? 'pin' : 'pin-outline'}
                      size={15}
                      color={sess.pinned ? COLORS.amberDark : theme.muted}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      if (sess.id === activeSession?.id || sess.id === activeReqThreadRef.current) {
                        cancelInFlightChat({ showStoppedNotice: false });
                      }
                      if (sess.id === activeSession?.id) {
                        setEditingMsgIdx(null);
                        setEditingDraft('');
                      }
                      deleteChatSession(sess.id);
                    }}
                    style={{ padding: 4 }}
                  >
                    <Ionicons name="trash-outline" size={16} color={COLORS.red} />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={[styles.drawerFooter, { borderTopColor: theme.border, paddingBottom: bottomBarPad }]}>
            <TouchableOpacity
              onPress={handleResetActiveChat}
              style={[styles.drawerResetBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
            >
              <Ionicons name="refresh-outline" size={16} color={theme.textSecondary} />
              <T style={{ fontSize: 12.5, fontWeight: '800', color: theme.textSecondary }}>
                Atur Ulang Obrolan
              </T>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>

      {/* Modal Pembuat Kuis AI (Latihan HOTS) */}
      <Modal
        visible={quizGenOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setQuizGenOpen(false)}
      >
        <View style={styles.quizBackdrop}>
          <View style={[styles.quizSheet, { backgroundColor: theme.card, paddingBottom: bottomBarPad + 8 }]}>
            <View style={[styles.quizHead, { borderBottomColor: theme.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: theme.accentDark }}>
                  {tr('Pembuat Kuis AI')} · {t('common.gradeLabel', { grade: userGrade })}
                </Text>
                <T style={{ fontSize: 16.5, fontWeight: '900', color: theme.text, marginTop: 2 }}>
                  Latihan Soal HOTS (5 Opsi A–E)
                </T>
              </View>
              <View style={[styles.hotsPill, { backgroundColor: theme.accentSoft }]}>
                <Text style={{ fontSize: 10.5, fontWeight: '900', color: theme.accentDark }}>HOTS</Text>
              </View>
              <TouchableOpacity onPress={() => setQuizGenOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={theme.muted} />
              </TouchableOpacity>
            </View>

            <T style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, marginTop: 10, lineHeight: 18 }}>
              Hasilkan latihan soal pilihan ganda 5 opsi (A–E) lengkap dengan kunci jawaban dan pembahasan langkah demi langkah langsung di ruang obrolan EkoTutor AI.
            </T>

            <TouchableOpacity
              onPress={() => handleGenerateHotsQuiz(activeChapter)}
              style={styles.quizPrimaryBtn}
            >
              <Ionicons name="sparkles" size={17} color="#FFFFFF" />
              <Text style={styles.quizPrimaryTxt} numberOfLines={1}>
                {tr('Buat Kuis Otomatis')} · {activeChapter?.pos_label || `Kelas ${userGrade}`}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.quizChapHeading, { color: theme.muted }]}>
              {tr('Pilih Bab Kurikulum')} ({gradeChapters.length} {t('common.chapterWord')} · {t('common.gradeLabel', { grade: userGrade })})
            </Text>

            <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {gradeChapters.map((ch) => {
                const cleanT = cleanChapterTitle(ch.title);
                return (
                  <TouchableOpacity
                    key={ch.id}
                    onPress={() => handleGenerateHotsQuiz(ch)}
                    style={[styles.quizChapRow, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  >
                    <View style={[styles.quizChapNum, { backgroundColor: theme.indigoSoft }]}>
                      <Text style={{ fontSize: 11, fontWeight: '900', color: theme.indigo }}>
                        {ch.no}
                      </Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }} numberOfLines={2}>
                        {t('common.chapterWord')} {ch.no}: {tr(cleanT)}
                      </Text>
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: theme.muted, marginTop: 1 }}>
                        {ch.pos_label} · {tr('5 Opsi A–E + Pembahasan')}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward-circle" size={20} color={COLORS.green} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <CalculatorSheet
        visible={calcOpen}
        grade={userGrade}
        onClose={() => setCalcOpen(false)}
        onSendToChat={(promptText) => sendMessage(promptText)}
      />

      {/* Modal Info Kuota EkoTutor (Transparansi Angka + Reset + Aksi Lanjut) */}
      <Modal
        visible={quotaInfoOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setQuotaInfoOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: theme.scrim || 'rgba(11,20,17,0.52)', justifyContent: 'center', padding: 20 }}>
          <AppCard variant="elevated" padding="comfortable" style={{ gap: 14 }}>
            <QuotaBadge
              variant="card"
              label={isProPlan ? 'EkoTutor AI · Paket Pro' : 'EkoTutor AI · Paket Gratis'}
              used={tutorUsedToday}
              limit={tutorDailyLimit}
              unit="pesan AI"
              resetDate="besok 00:00"
            />
            <Text style={{ fontSize: 13.5, lineHeight: 21, color: theme.textSecondary }}>
              {tutorQuotaExhausted
                ? 'Batas pesan harian EkoTutor telah tercapai. Kuota otomatis direset besok pukul 00:00, atau kamu tetap bisa lanjut berlatih di Bank Soal HOTS dan Materi gratis.'
                : `Kamu masih punya ${Math.max(0, tutorDailyLimit - tutorUsedToday)} pesan AI hari ini. Kuota otomatis direset setiap hari pukul 00:00.`}
            </Text>
            <View style={{ gap: 10 }}>
              <AppButton
                title={isProPlan ? 'Lanjut Belajar' : 'Lihat Paket EkoPuncak Pro'}
                variant="primary"
                fullWidth
                noTranslate
                onPress={() => {
                  setQuotaInfoOpen(false);
                  if (!isProPlan) {
                    navigation?.navigate?.('MainTabs', { screen: 'Profil' });
                  }
                }}
              />
              <AppButton
                title="Lanjut Latihan Bank HOTS"
                variant="secondary"
                fullWidth
                noTranslate
                onPress={() => {
                  setQuotaInfoOpen(false);
                  navigation?.navigate?.('MainTabs', {
                    screen: 'Belajar',
                    params: { initialSegment: 'hots', nonce: Date.now() },
                  });
                }}
              />
            </View>
          </AppCard>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  headerWrap: {
    paddingHorizontal: 16,
    paddingBottom: 11,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  botBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.greenDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabletCenter: {
    maxWidth: 860,
    width: '100%',
    alignSelf: 'center',
  },
  rakaHeaderRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#10B981',
    overflow: 'hidden',
    backgroundColor: '#ECFDF5',
  },
  rakaHeaderAvatar: {
    width: '100%',
    height: '100%',
  },
  rakaAvatarRing: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.8,
    borderColor: '#10B981',
    overflow: 'hidden',
    backgroundColor: '#ECFDF5',
  },
  rakaMsgAvatar: {
    width: '100%',
    height: '100%',
  },
  rakaSenderLbl: {
    fontSize: 10.5,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  thinkingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  headerSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 1 },
  resetIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6.5,
    borderRadius: 10,
    borderWidth: 1,
  },
  resetBtnTxt: { fontSize: 11.5, fontWeight: '700' },
  headerActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 2,
    paddingRight: 28,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionPillTxt: { fontSize: 12, fontWeight: '700' },
  countChip: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 99,
    minWidth: 20,
    alignItems: 'center',
  },
  countChipTxt: { fontSize: 10.5, fontWeight: '800' },
  solunaBadge3D: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  solunaBadge3DTxt: {
    color: '#FFFFFF',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  chipsRow: { maxHeight: 50, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  chipsContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingRight: 28, paddingVertical: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6.5, borderRadius: 99, backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border, marginRight: 8 },
  chipTxt: { fontSize: 11.5, fontWeight: '600', color: COLORS.ink2 },
  stream: { padding: 16, gap: 14, paddingBottom: 24 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, maxWidth: '88%' },
  msgRowUser: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  botAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.greenDark, alignItems: 'center', justifyContent: 'center' },
  bubble: { paddingHorizontal: 14, paddingVertical: 11, borderRadius: 18, flexShrink: 1 },
  bubbleBot: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border, borderBottomLeftRadius: 4, ...UI.subtleShadow },
  bubbleUser: { backgroundColor: COLORS.greenDark, borderBottomRightRadius: 4 },
  bubbleTxt: { fontSize: 13.5, fontWeight: '500', color: COLORS.ink2, lineHeight: 21 },
  msgMetaWrap: { marginBottom: 7, gap: 6 },
  msgThumbImg: { width: 140, height: 120, borderRadius: 12, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  msgMetaChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  msgMetaChip: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 8, paddingVertical: 2.5, borderRadius: 99 },
  msgMetaChipTxt: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800' },
  userMsgBlock: { alignSelf: 'flex-end', alignItems: 'flex-end', maxWidth: '88%', gap: 4 },
  userActionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 10, paddingRight: 42 },
  userActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 8 },
  userActionTxt: { fontSize: 11.5, fontWeight: '700' },
  editRowWrap: { alignSelf: 'flex-end', width: '92%' },
  editCard: { borderRadius: 16, borderWidth: 1.5, padding: 12, gap: 10 },
  editInput: { minHeight: 52, maxHeight: 160, fontSize: 14, fontWeight: '600', lineHeight: 20, padding: 0 },
  editBtnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  editCancelBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
  editCancelTxt: { fontSize: 12.5, fontWeight: '800' },
  editSaveBtn: { backgroundColor: '#059669', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99 },
  editSaveTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  stoppedIconBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stoppedBubble: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 14, borderWidth: 1, flexShrink: 1 },
  stoppedBubbleTxt: { fontSize: 12.5, fontWeight: '700', fontStyle: 'italic' },
  errorIconBadge: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center' },
  errorBubble: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 14, borderWidth: 1, flexShrink: 1 },
  errorBubbleTxt: { fontSize: 12.5, fontWeight: '700', lineHeight: 18 },
  floatingToastWrap: { position: 'absolute', bottom: 96, left: 0, right: 0, alignItems: 'center', zIndex: 25 },
  floatingToastPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, ...UI.subtleShadow },
  floatingToastTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  stopCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    ...UI.subtleShadow,
  },
  stopSquareGlyph: {
    width: 12,
    height: 12,
    borderRadius: 2.5,
  },

  /* Modern Capsule Composer */
  composerOuter: {
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  composerCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    paddingHorizontal: 11,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 6,
  },
  attachBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingBottom: 4,
  },
  attachChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 220,
  },
  attachThumb: { width: 28, height: 28, borderRadius: 6 },
  attachTxt: { fontSize: 11.5, fontWeight: '700', flexShrink: 1 },
  attachXBtn: { padding: 2 },
  dictateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 11,
    backgroundColor: 'rgba(239,68,68,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
  },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  dictateBannerTxt: { flex: 1, color: '#EF4444', fontSize: 12, fontWeight: '800' },
  dictateCancelTxt: { color: '#EF4444', fontSize: 12, fontWeight: '900' },
  composerInput: {
    minHeight: 34,
    maxHeight: 110,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  composerLeft: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  composerRight: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    ...UI.subtleShadow,
  },
  thinkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: 99,
    borderWidth: 1,
  },
  thinkChipTxt: { fontSize: 12, fontWeight: '800' },

  /* Bottom Sheet + Menu & Curriculum Picker */
  plusSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },
  plusOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  plusOptionIco: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusOptionTitle: { fontSize: 13.5, fontWeight: '800' },
  plusOptionSub: { fontSize: 11.5, fontWeight: '600', marginTop: 2 },
  currGradeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    marginBottom: 12,
  },
  currGradeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
  },

  /* Voice Mode Overlay (Deep Navy + Maskot Raka Ultra-Minimalis) */
  voiceRoot: {
    flex: 1,
    backgroundColor: '#0B1120',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  voiceTopBarCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBrandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(16,185,129,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.36)',
  },
  voiceBrandTxt: { color: '#6EE7B7', fontSize: 12.5, fontWeight: '800' },
  voiceCenter: {
    alignItems: 'center',
    gap: 20,
  },
  voiceStage: {
    width: 216,
    height: 216,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceRingOuter: {
    position: 'absolute',
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 2.5,
  },
  voiceRingInner: {
    position: 'absolute',
    width: 176,
    height: 176,
    borderRadius: 88,
    borderWidth: 2,
  },
  voiceMascotWrap: {
    width: 152,
    height: 152,
    borderRadius: 76,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#34D399',
    backgroundColor: '#0F172A',
  },
  voiceMascotImg: { width: '100%', height: '100%' },
  voiceStatusTxt: {
    color: '#F8FAFC',
    fontSize: 16.5,
    fontWeight: '800',
    lineHeight: 23,
    letterSpacing: 0.2,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
  voiceWaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 28,
  },
  voiceWaveBar: {
    width: 4.5,
    height: 26,
    borderRadius: 99,
  },
  voiceSubHint: { color: '#94A3B8', fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  voiceCaptionBox: {
    width: '100%',
    minHeight: 76,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: 'rgba(15,23,42,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.18)',
    gap: 8,
  },
  voiceQText: { color: '#94A3B8', fontSize: 13, fontWeight: '700', fontStyle: 'italic', textAlign: 'center' },
  voiceAText: { color: '#F1F5F9', fontSize: 14.5, fontWeight: '600', lineHeight: 22, textAlign: 'center' },
  voiceHintTxt: { color: '#94A3B8', fontSize: 13, fontWeight: '600', lineHeight: 20, textAlign: 'center' },
  voiceControlsDual: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 48,
    paddingBottom: 6,
  },
  voiceActionSlot: {
    alignItems: 'center',
    gap: 8,
  },
  voiceRoundBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(30,41,59,0.95)',
    borderWidth: 1.5,
    borderColor: 'rgba(148,163,184,0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceRoundBtnMuted: {
    backgroundColor: 'rgba(239,68,68,0.2)',
    borderColor: 'rgba(248,113,113,0.55)',
  },
  voiceRoundBtnClose: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceRoundLbl: { color: '#CBD5E1', fontSize: 12, fontWeight: '700' },

  /* Existing Drawer & Quiz Sheet Styles */
  drawerBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.45)', zIndex: 20 },
  drawerPanel: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 296, backgroundColor: '#FFFFFF', zIndex: 30, elevation: 12, borderTopRightRadius: 20, borderBottomRightRadius: 20 },
  drawerTop: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 14, borderBottomWidth: 1.5, borderBottomColor: COLORS.border },
  drawerIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newChatBtn: { flex: 1, backgroundColor: COLORS.green, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  newChatTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
  drawerSubHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  drawerSection: { fontSize: 11, fontWeight: '800', color: COLORS.muted, textTransform: 'uppercase' },
  sessRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, marginBottom: 4 },
  sessTitle: { flex: 1, fontSize: 13, fontWeight: '700', color: COLORS.ink },
  drawerFooter: {
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  drawerResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  quizBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.52)',
    justifyContent: 'flex-end',
  },
  quizSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    maxHeight: '85%',
  },
  quizHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  hotsPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  quizPrimaryBtn: {
    marginTop: 12,
    backgroundColor: COLORS.green,
    borderBottomWidth: 4,
    borderBottomColor: COLORS.greenDark,
    borderRadius: 13,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quizPrimaryTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
  },
  quizChapHeading: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    marginTop: 14,
    marginBottom: 8,
  },
  quizChapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 13,
    borderWidth: 1,
  },
  quizChapNum: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
