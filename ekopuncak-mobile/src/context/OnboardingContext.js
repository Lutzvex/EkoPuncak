// Sistem Onboarding Lintas Perangkat (Mobile Native - Expo/React Native)
// Zero-Schema: berbagi user_metadata.ekopuncak_onboarding & user_metadata.ekopuncak_teacher_onboarding dengan Web & Desktop
// Anti-Flicker, Isolasi per user.id, Auto-Skip (Siswa Lama berprogres & Guru), Anti-Loop USER_UPDATED,
// & Native Spotlight Target Registry untuk DashboardScreen Adventure-Tactile Alpine.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Alert,
  Clipboard,
  NativeModules,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { supabase } from '../config/supabase-mobile';
import { useSyncState } from './SyncStateContext';
import { useTheme } from './ThemeContext';
import {
  listAssignmentSubmissions,
  listClassAnnouncements,
  listTeacherAssignments,
  listTeacherClasses,
} from '../utils/teacher-service';
import {
  MISSION_KEYS,
  TEACHER_STEP_KEYS,
  canonicalStudentOnboardingJson,
  defaultStudentOnboardingState,
  evaluateSpotlightAutoLaunch,
  hasPassiveHotsProgress,
  hasPassiveMateriProgress,
  hasPassivePos1Progress,
  hasStudentExistingProgress,
  legacyMobileTourCacheKey,
  normalizeStudentOnboardingState,
  onboardingHandoffCacheKey,
  parseValidGrade,
  parseValidOnboardingHandoff,
  spotlightDoneCacheKey,
  studentOnboardingCacheKey,
  teacherOnboardingCacheKey,
} from '../utils/spotlight-onboarding';
import { scheduleAfterInteractions } from '../utils/safeInteractions';

function defaultTeacherState() {
  return {
    steps: {
      create_class: false,
      assign_task: false,
      view_analytics: false,
    },
    dismissed: false,
    collapsed: false,
  };
}

function normalizeTeacherState(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const st = src.steps && typeof src.steps === 'object' ? src.steps : {};
  return {
    steps: {
      create_class: Boolean(st.create_class),
      assign_task: Boolean(st.assign_task),
      view_analytics: Boolean(st.view_analytics),
    },
    dismissed: Boolean(src.dismissed),
    collapsed: Boolean(src.collapsed),
  };
}

function canonicalTeacherJson(st) {
  const n = normalizeTeacherState(st);
  return JSON.stringify({
    steps: {
      create_class: n.steps.create_class,
      assign_task: n.steps.assign_task,
      view_analytics: n.steps.view_analytics,
    },
    dismissed: n.dismissed,
    collapsed: n.collapsed,
  });
}

export function buildTeacherInviteText(cls, teacherName = 'Guru Ekonomi') {
  const className = String((cls && cls.name) || 'Kelas Ekonomi').trim();
  const joinCode = String((cls && cls.join_code) || '').trim().toUpperCase();
  return [
    `Halo siswa kelas ${className},`,
    '',
    'Silakan bergabung ke ruang kelas Ekonomi kita di EkoPuncak:',
    'https://ekopuncak.my.id',
    '',
    'Langkah bergabung:',
    '1. Buka https://ekopuncak.my.id atau aplikasi EkoPuncak lalu masuk / daftar akun siswa.',
    '2. Pilih "Punya kode kelas 6 digit?" pada layar awal atau kolom Gabung Kelas di Beranda.',
    `3. Masukkan Kode Kelas: ${joinCode}`,
    '',
    'Terima kasih,',
    String(teacherName || 'Guru Ekonomi').trim(),
  ].join('\n');
}

const OnboardingContext = createContext(null);

export function OnboardingProvider({ children }) {
  const {
    booting,
    cloudHydrated,
    state,
    userGrade,
    authSession,
    profileGateStatus,
    profileError,
    pendingGoogleProfile,
    changeUserGrade,
  } = useSyncState();
  const { accessibility, showToast } = useTheme();

  const uid = String(state?.user?.id || '').trim();
  const role = String(state?.user?.role || 'student').trim().toLowerCase();
  const isTeacher = role === 'teacher';
  const hasExistingProgress = useMemo(() => hasStudentExistingProgress(state), [state]);

  const hasActiveSession = Boolean(authSession?.userId);
  const showProfileError =
    hasActiveSession && (profileGateStatus === 'error' || Boolean(profileError));
  const showCompleteProfile =
    hasActiveSession &&
    !showProfileError &&
    (profileGateStatus === 'needs_onboarding' || Boolean(pendingGoogleProfile));
  const showProfileLoading =
    hasActiveSession &&
    !showProfileError &&
    !showCompleteProfile &&
    profileGateStatus === 'loading' &&
    !state?.user?.id;
  const isMainSessionReady =
    Boolean(state?.user?.id) &&
    !showProfileError &&
    !showCompleteProfile &&
    !showProfileLoading;

  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [autoSkipped, setAutoSkipped] = useState(false);
  const [studentState, setStudentState] = useState(defaultStudentOnboardingState);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [localTourDoneState, setLocalTourDoneState] = useState(false);
  const [hasFreshHandoffState, setHasFreshHandoffState] = useState(false);

  const [isDashboardFocused, setIsDashboardFocused] = useState(false);
  const [blockingModalsMap, setBlockingModalsMap] = useState({});

  const [teacherReady, setTeacherReady] = useState(false);
  const [teacherAutoSkipped, setTeacherAutoSkipped] = useState(false);
  const [teacherState, setTeacherState] = useState(defaultTeacherState);
  const [teacherClasses, setTeacherClasses] = useState([]);

  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [classCodeFocusTick, setClassCodeFocusTick] = useState(0);

  const studentStateRef = useRef(studentState);
  studentStateRef.current = studentState;
  const teacherStateRef = useRef(teacherState);
  teacherStateRef.current = teacherState;
  const lastCloudSigRef = useRef(null);
  const lastTeacherCloudSigRef = useRef(null);
  const cloudWriteChainRef = useRef(Promise.resolve());
  const initUidRef = useRef('');
  const prevUidRef = useRef('');
  const autoLaunchEvaluatedUidRef = useRef('');
  const teacherReadyRef = useRef(false);
  teacherReadyRef.current = teacherReady;
  const teacherAutoSkippedRef = useRef(false);
  teacherAutoSkippedRef.current = teacherAutoSkipped;
  const readyRef = useRef(false);
  readyRef.current = ready;
  const autoSkippedRef = useRef(false);
  autoSkippedRef.current = autoSkipped;
  const authSessionRef = useRef(authSession);
  authSessionRef.current = authSession;
  const stateRef = useRef(state);
  stateRef.current = state;

  // Spotlight target & scroll registry (ref-backed so layout updates cause zero re-renders)
  const spotlightTargetsRef = useRef(new Map());
  const dashboardScrollRef = useRef({ scrollRef: null, scrollYRef: null });
  const navigationRefHolder = useRef(null);
  const replayTourTaskRef = useRef(null);

  const hasExternalBlockingModal = useMemo(
    () => Object.values(blockingModalsMap).some(Boolean),
    [blockingModalsMap]
  );

  const examGuardActive = Boolean(blockingModalsMap.exam_guard_active);

  const registerSpotlightTarget = useCallback((targetId, nodeRef) => {
    const key = String(targetId || '').trim();
    if (!key || !nodeRef) return;
    spotlightTargetsRef.current.set(key, nodeRef);
  }, []);

  const unregisterSpotlightTarget = useCallback((targetId, nodeRef) => {
    const key = String(targetId || '').trim();
    if (!key) return;
    const existing = spotlightTargetsRef.current.get(key);
    if (!nodeRef || existing === nodeRef) {
      spotlightTargetsRef.current.delete(key);
    }
  }, []);

  const getSpotlightTarget = useCallback((targetId) => {
    const key = String(targetId || '').trim();
    if (!key) return null;
    return spotlightTargetsRef.current.get(key) || null;
  }, []);

  const registerDashboardScroll = useCallback((scrollRef, scrollYRef) => {
    dashboardScrollRef.current = {
      scrollRef: scrollRef || null,
      scrollYRef: scrollYRef || null,
    };
  }, []);

  const getDashboardScroll = useCallback(() => dashboardScrollRef.current, []);

  const setNavigationRef = useCallback((navRef) => {
    navigationRefHolder.current = navRef || null;
  }, []);

  const setDashboardFocused = useCallback((focused) => {
    setIsDashboardFocused(Boolean(focused));
  }, []);

  const setBlockingModal = useCallback((key, isOpen) => {
    const cleanKey = String(key || '').trim();
    if (!cleanKey) return;
    const nextBool = Boolean(isOpen);
    setBlockingModalsMap((prev) => {
      if (Boolean(prev[cleanKey]) === nextBool) return prev;
      return { ...prev, [cleanKey]: nextBool };
    });
  }, []);

  const setExamGuardActive = useCallback(
    (active) => {
      setBlockingModal('exam_guard_active', Boolean(active));
    },
    [setBlockingModal]
  );

  useEffect(() => {
    let mounted = true;
    let sub = null;
    try {
      if (typeof AccessibilityInfo?.isReduceMotionEnabled === 'function') {
        Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
          .then((val) => {
            if (mounted) setSystemReduceMotion(Boolean(val));
          })
          .catch(() => {});
      }
      if (typeof AccessibilityInfo?.addEventListener === 'function') {
        sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (val) => {
          if (mounted) setSystemReduceMotion(Boolean(val));
        });
      }
    } catch (e) {}
    return () => {
      mounted = false;
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, []);

  const reduceMotion = Boolean(systemReduceMotion || accessibility?.reduceMotion);

  const queueStudentCloudUpdate = useCallback((payload, targetUid) => {
    const normalized = normalizeStudentOnboardingState(payload);
    const sig = canonicalStudentOnboardingJson(normalized);
    if (!targetUid || sig === lastCloudSigRef.current) return;
    lastCloudSigRef.current = sig;
    cloudWriteChainRef.current = cloudWriteChainRef.current
      .catch(() => {})
      .then(async () => {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session?.user?.id === targetUid) {
            await supabase.auth.updateUser({
              data: { ekopuncak_onboarding: normalized },
            });
          }
        } catch (e) {}
      });
  }, []);

  const queueTeacherCloudUpdate = useCallback((payload, targetUid) => {
    const normalized = normalizeTeacherState(payload);
    const sig = canonicalTeacherJson(normalized);
    if (!targetUid || sig === lastTeacherCloudSigRef.current) return;
    lastTeacherCloudSigRef.current = sig;
    cloudWriteChainRef.current = cloudWriteChainRef.current
      .catch(() => {})
      .then(async () => {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session?.user?.id === targetUid) {
            await supabase.auth.updateUser({
              data: { ekopuncak_teacher_onboarding: normalized },
            });
          }
        } catch (e) {}
      });
  }, []);

  const saveStudentChange = useCallback(
    (mutator) => {
      if (!uid || isTeacher) return false;
      const prevSig = canonicalStudentOnboardingJson(studentStateRef.current);
      const draft = normalizeStudentOnboardingState(studentStateRef.current);
      mutator(draft);
      const next = normalizeStudentOnboardingState(draft);
      const nextSig = canonicalStudentOnboardingJson(next);
      if (nextSig === prevSig) return false;

      studentStateRef.current = next;
      setStudentState(next);
      AsyncStorage.setItem(studentOnboardingCacheKey(uid), nextSig).catch(() => {});
      queueStudentCloudUpdate(next, uid);
      return true;
    },
    [isTeacher, queueStudentCloudUpdate, uid]
  );

  const saveTeacherChange = useCallback(
    (mutator) => {
      if (!uid || !isTeacher) return false;
      const prevSig = canonicalTeacherJson(teacherStateRef.current);
      const draft = normalizeTeacherState(teacherStateRef.current);
      mutator(draft);
      const next = normalizeTeacherState(draft);
      const nextSig = canonicalTeacherJson(next);
      if (nextSig === prevSig) return false;

      teacherStateRef.current = next;
      setTeacherState(next);
      AsyncStorage.setItem(teacherOnboardingCacheKey(uid), nextSig).catch(() => {});
      queueTeacherCloudUpdate(next, uid);
      return true;
    },
    [isTeacher, queueTeacherCloudUpdate, uid]
  );

  // Strict reset on logout OR direct uidA -> uidB account switch (zero cross-account leak)
  useEffect(() => {
    try {
      if (prevUidRef.current !== uid) {
        prevUidRef.current = uid;
        initUidRef.current = '';
        autoLaunchEvaluatedUidRef.current = '';
        lastCloudSigRef.current = null;
        lastTeacherCloudSigRef.current = null;
        try {
          replayTourTaskRef.current?.cancel?.();
        } catch (e) {}
        replayTourTaskRef.current = null;
        setReady(false);
        setAutoSkipped(false);
        setSetupModalOpen(false);
        setTourModalOpen(false);
        setLocalTourDoneState(false);
        setHasFreshHandoffState(false);
        const cleanStudent = defaultStudentOnboardingState();
        studentStateRef.current = cleanStudent;
        setStudentState(cleanStudent);
        setTeacherReady(false);
        setTeacherAutoSkipped(false);
        const cleanTeacher = defaultTeacherState();
        teacherStateRef.current = cleanTeacher;
        setTeacherState(cleanTeacher);
        setTeacherClasses([]);
        setGuideModalOpen(false);
      }
    } catch (e) {}
  }, [uid]);

  useEffect(() => {
    return () => {
      try {
        replayTourTaskRef.current?.cancel?.();
      } catch (e) {}
      replayTourTaskRef.current = null;
    };
  }, []);

  // Inisialisasi anti-flicker setelah SyncStateContext selesai booting, profile gate selesai, dan cloud terhidrasi
  useEffect(() => {
    if (booting || !uid || !isMainSessionReady || !cloudHydrated) return undefined;
    const initKey = `${uid}:${role}`;
    if (initUidRef.current === initKey) return undefined;
    initUidRef.current = initKey;

    let cancelled = false;
    (async () => {
      try {
      let authUser = null;
      const ctxAuthUser = authSessionRef.current?.authUser || null;
      if (ctxAuthUser && String(ctxAuthUser.id || '').trim() === uid) {
        authUser = ctxAuthUser;
      }

      try {
        const { data } = await supabase.auth.getSession();
        const sessUser = data?.session?.user || null;
        if (sessUser && String(sessUser.id || '').trim() === uid) {
          const sessHasOb = Boolean(sessUser.user_metadata?.ekopuncak_onboarding);
          const ctxHasOb = Boolean(authUser?.user_metadata?.ekopuncak_onboarding);
          if (!authUser || sessHasOb || !ctxHasOb) {
            authUser = sessUser;
          }
        }
        if (!authUser || !authUser.user_metadata?.ekopuncak_onboarding) {
          const uRes = await supabase.auth.getUser();
          const freshUser = uRes?.data?.user || null;
          if (freshUser && String(freshUser.id || '').trim() === uid) {
            authUser = freshUser;
          }
        }
      } catch (e) {}

      if (cancelled) return;
      const verifiedMatch = authUser && String(authUser.id || '').trim() === uid;
      const meta =
        verifiedMatch && authUser.user_metadata && typeof authUser.user_metadata === 'object'
          ? authUser.user_metadata
          : {};

      // === ALUR PORTAL GURU ===
      if (isTeacher || meta.role === 'teacher') {
        autoLaunchEvaluatedUidRef.current = uid;
        setTourModalOpen(false);
        setSetupModalOpen(false);
        setAutoSkipped(true);
        setReady(true);

        const cloudTob =
          meta.ekopuncak_teacher_onboarding && typeof meta.ekopuncak_teacher_onboarding === 'object'
            ? normalizeTeacherState(meta.ekopuncak_teacher_onboarding)
            : null;
        let localTob = null;
        try {
          const raw = await AsyncStorage.getItem(teacherOnboardingCacheKey(uid));
          if (raw) localTob = normalizeTeacherState(JSON.parse(raw));
        } catch (e) {}

        if (cloudTob) {
          lastTeacherCloudSigRef.current = canonicalTeacherJson(cloudTob);
        }

        let clsList = [];
        let asgList = [];
        let annList = [];
        let subList = [];
        try {
          const [clsRes, asgRes, annRes] = await Promise.all([
            listTeacherClasses(uid).catch(() => []),
            listTeacherAssignments(uid).catch(() => []),
            listClassAnnouncements(uid).catch(() => []),
          ]);
          clsList = Array.isArray(clsRes) ? clsRes : [];
          asgList = Array.isArray(asgRes) ? asgRes : [];
          annList = Array.isArray(annRes) ? annRes : [];
          if (asgList.length) {
            subList = await listAssignmentSubmissions(asgList.map((a) => a.id)).catch(() => []);
          }
        } catch (e) {}

        if (cancelled) return;
        setTeacherClasses(clsList);
        const hasClasses = clsList.length > 0;
        const hasTasksOrAnn = asgList.length > 0 || annList.length > 0;
        const hasSubs = Array.isArray(subList) && subList.length > 0;

        if (!cloudTob && !localTob && hasClasses && (hasTasksOrAnn || hasSubs)) {
          setTeacherAutoSkipped(true);
          setTeacherReady(true);
          return;
        }

        let merged = defaultTeacherState();
        if (cloudTob && localTob) {
          merged = normalizeTeacherState({
            steps: {
              create_class: cloudTob.steps.create_class || localTob.steps.create_class,
              assign_task: cloudTob.steps.assign_task || localTob.steps.assign_task,
              view_analytics: cloudTob.steps.view_analytics || localTob.steps.view_analytics,
            },
            dismissed: cloudTob.dismissed,
            collapsed: cloudTob.collapsed,
          });
        } else if (cloudTob) {
          merged = normalizeTeacherState(cloudTob);
        } else if (localTob) {
          merged = normalizeTeacherState(localTob);
        }

        const beforeSig = canonicalTeacherJson(merged);
        let autoStepChanged = false;
        if (!merged.steps.create_class && hasClasses) {
          merged.steps.create_class = true;
          autoStepChanged = true;
        }
        if (!merged.steps.assign_task && hasTasksOrAnn) {
          merged.steps.assign_task = true;
          autoStepChanged = true;
        }
        const normalized = normalizeTeacherState(merged);
        const afterSig = canonicalTeacherJson(normalized);

        teacherStateRef.current = normalized;
        setTeacherState(normalized);

        if (autoStepChanged || afterSig !== beforeSig || (localTob && !cloudTob)) {
          AsyncStorage.setItem(teacherOnboardingCacheKey(uid), afterSig).catch(() => {});
          if (afterSig !== lastTeacherCloudSigRef.current) {
            queueTeacherCloudUpdate(normalized, uid);
          }
        } else if (cloudTob) {
          AsyncStorage.setItem(teacherOnboardingCacheKey(uid), afterSig).catch(() => {});
        }

        setTeacherAutoSkipped(false);
        setTeacherReady(true);
        return;
      }

      // === ALUR SISWA ("PENDAKI PEMULA" + SPOTLIGHT INTERAKTIF) ===
      const cloudOb =
        meta.ekopuncak_onboarding && typeof meta.ekopuncak_onboarding === 'object'
          ? normalizeStudentOnboardingState(meta.ekopuncak_onboarding)
          : null;

      let localOb = null;
      let localSpotlightDone = false;
      let localLegacyTourDone = false;
      let validHandoff = null;
      try {
        const [rawOb, spotFlag, legacyFlag, rawHandoff] = await Promise.all([
          AsyncStorage.getItem(studentOnboardingCacheKey(uid)),
          AsyncStorage.getItem(spotlightDoneCacheKey(uid)),
          AsyncStorage.getItem(legacyMobileTourCacheKey(uid)),
          AsyncStorage.getItem(onboardingHandoffCacheKey(uid)),
        ]);
        if (rawOb) localOb = normalizeStudentOnboardingState(JSON.parse(rawOb));
        localSpotlightDone = spotFlag === '1';
        localLegacyTourDone = legacyFlag === '1';
        validHandoff = parseValidOnboardingHandoff(rawHandoff, uid);
      } catch (e) {}

      if (cancelled) return;
      if (cloudOb) {
        lastCloudSigRef.current = canonicalStudentOnboardingJson(cloudOb);
      }

      const localTourDone = Boolean(localSpotlightDone || localLegacyTourDone);
      setLocalTourDoneState(localTourDone);
      setHasFreshHandoffState(Boolean(validHandoff));

      const currentState = stateRef.current;
      const existingProgress = hasStudentExistingProgress(currentState);
      const authoritativeGrade =
        parseValidGrade(currentState?.user?.kelas ?? currentState?.grade) ??
        parseValidGrade(userGrade) ??
        parseValidGrade(meta.grade ?? meta.grade_level) ??
        parseValidGrade(validHandoff?.grade);

      // Auto-skip akun siswa lama (sudah punya XP atau progres pasif dan belum punya state onboarding)
      if (existingProgress && !cloudOb && !localOb && !validHandoff) {
        autoLaunchEvaluatedUidRef.current = uid;
        setAutoSkipped(true);
        setReady(true);
        return;
      }

      let merged = defaultStudentOnboardingState();
      if (cloudOb && localOb) {
        const unifiedDone = Boolean(
          cloudOb.spotlight_done ||
            cloudOb.mobile_tour_done ||
            localOb.spotlight_done ||
            localOb.mobile_tour_done ||
            localTourDone
        );
        merged = normalizeStudentOnboardingState({
          onboarding_done: cloudOb.onboarding_done || localOb.onboarding_done,
          grade_level: authoritativeGrade || cloudOb.grade_level || localOb.grade_level,
          missions: {
            pos1: cloudOb.missions.pos1 || localOb.missions.pos1,
            materi: cloudOb.missions.materi || localOb.missions.materi,
            hots: cloudOb.missions.hots || localOb.missions.hots,
            ekotutor: cloudOb.missions.ekotutor || localOb.missions.ekotutor,
          },
          mission_card_dismissed: cloudOb.mission_card_dismissed,
          celebration_seen: cloudOb.celebration_seen,
          spotlight_done: unifiedDone,
          mobile_tour_done: unifiedDone,
        });
      } else if (cloudOb) {
        const unifiedDone = Boolean(
          cloudOb.spotlight_done || cloudOb.mobile_tour_done || localTourDone
        );
        merged = normalizeStudentOnboardingState({
          ...cloudOb,
          grade_level: authoritativeGrade || cloudOb.grade_level,
          spotlight_done: unifiedDone,
          mobile_tour_done: unifiedDone,
        });
      } else if (localOb) {
        const unifiedDone = Boolean(
          localOb.spotlight_done || localOb.mobile_tour_done || localTourDone
        );
        merged = normalizeStudentOnboardingState({
          ...localOb,
          grade_level: authoritativeGrade || localOb.grade_level,
          spotlight_done: unifiedDone,
          mobile_tour_done: unifiedDone,
        });
      } else if (localTourDone) {
        merged = normalizeStudentOnboardingState({
          ...merged,
          grade_level: authoritativeGrade,
          spotlight_done: true,
          mobile_tour_done: true,
        });
      }

      const beforeSig = canonicalStudentOnboardingJson(merged);
      let shouldPersist = false;

      if (!merged.missions.pos1 && hasPassivePos1Progress(currentState)) {
        merged.missions.pos1 = true;
        shouldPersist = true;
      }
      if (!merged.missions.materi && hasPassiveMateriProgress(currentState)) {
        merged.missions.materi = true;
        shouldPersist = true;
      }
      if (!merged.missions.hots && hasPassiveHotsProgress(currentState)) {
        merged.missions.hots = true;
        shouldPersist = true;
      }

      // Tandai onboarding_done = true jika kelas eksplisit (10/11/12) sudah tersimpan di profil atau signup
      if (!merged.onboarding_done && authoritativeGrade) {
        merged.onboarding_done = true;
        merged.grade_level = authoritativeGrade;
        shouldPersist = true;
      } else if (authoritativeGrade && merged.grade_level !== authoritativeGrade) {
        merged.grade_level = authoritativeGrade;
        shouldPersist = true;
      }

      const normalized = normalizeStudentOnboardingState(merged);
      const afterSig = canonicalStudentOnboardingJson(normalized);

      studentStateRef.current = normalized;
      setStudentState(normalized);

      if (normalized.spotlight_done && !localSpotlightDone) {
        AsyncStorage.setItem(spotlightDoneCacheKey(uid), '1').catch(() => {});
        AsyncStorage.setItem(legacyMobileTourCacheKey(uid), '1').catch(() => {});
        setLocalTourDoneState(true);
      }

      if (shouldPersist || afterSig !== beforeSig || (localOb && !cloudOb)) {
        AsyncStorage.setItem(studentOnboardingCacheKey(uid), afterSig).catch(() => {});
        if (afterSig !== lastCloudSigRef.current) {
          queueStudentCloudUpdate(normalized, uid);
        }
      } else if (cloudOb) {
        AsyncStorage.setItem(studentOnboardingCacheKey(uid), afterSig).catch(() => {});
      }

      setAutoSkipped(false);
      setReady(true);

      if (!normalized.onboarding_done && !existingProgress) {
        setSetupModalOpen(true);
      }
      } catch (e) {}
    })();

    return () => {
      cancelled = true;
    };
  }, [
    booting,
    cloudHydrated,
    isMainSessionReady,
    isTeacher,
    queueStudentCloudUpdate,
    queueTeacherCloudUpdate,
    role,
    uid,
    userGrade,
  ]);

  // Sinkronisasi pasif grade manual dari Pengaturan -> OnboardingContext (anti-revert)
  useEffect(() => {
    try {
      if (!ready || isTeacher || !uid) return;
      const validGrade = parseValidGrade(userGrade);
      if (!validGrade) return;
      if (studentStateRef.current.grade_level === validGrade) return;
      saveStudentChange((draft) => {
        draft.grade_level = validGrade;
        draft.onboarding_done = true;
      });
    } catch (e) {}
  }, [isTeacher, ready, saveStudentChange, uid, userGrade]);

  // Koordinator Auto-Launch Spotlight Interaktif (tunggu Beranda aktif, hidrasi tuntas, & 0 modal penghalang)
  const autoLaunchDecision = useMemo(
    () =>
      evaluateSpotlightAutoLaunch({
        uid,
        role,
        isMainSessionReady,
        cloudHydrated,
        isDashboardFocused,
        hasBlockingModal: Boolean(
          hasExternalBlockingModal || setupModalOpen || guideModalOpen || tourModalOpen
        ),
        onboardingState: studentState,
        localTourDone: localTourDoneState,
        hasFreshHandoff: hasFreshHandoffState,
        hasExistingProgress,
      }),
    [
      cloudHydrated,
      guideModalOpen,
      hasExistingProgress,
      hasExternalBlockingModal,
      hasFreshHandoffState,
      isDashboardFocused,
      isMainSessionReady,
      localTourDoneState,
      role,
      setupModalOpen,
      studentState,
      tourModalOpen,
      uid,
    ]
  );

  const spotlightPending = useMemo(() => {
    if (!ready || !uid || isTeacher) return false;
    if (autoLaunchEvaluatedUidRef.current === uid) return false;
    const alreadyDone = Boolean(
      studentState.spotlight_done || studentState.mobile_tour_done || localTourDoneState
    );
    if (alreadyDone || hasExistingProgress) return false;
    return Boolean(hasFreshHandoffState || studentState.onboarding_done);
  }, [
    hasExistingProgress,
    hasFreshHandoffState,
    isTeacher,
    localTourDoneState,
    ready,
    studentState.mobile_tour_done,
    studentState.onboarding_done,
    studentState.spotlight_done,
    uid,
  ]);

  useEffect(() => {
    if (!ready || !uid) return undefined;
    if (autoLaunchEvaluatedUidRef.current === uid) return undefined;

    try {
      if (autoLaunchDecision.terminal) {
        autoLaunchEvaluatedUidRef.current = uid;
        if (hasFreshHandoffState) {
          setHasFreshHandoffState(false);
          AsyncStorage.removeItem(onboardingHandoffCacheKey(uid)).catch(() => {});
        }
        return undefined;
      }

      if (!autoLaunchDecision.shouldLaunch) return undefined;

      let cancelled = false;
      const scheduledTask = scheduleAfterInteractions(() => {
        if (cancelled) return;
        if (autoLaunchEvaluatedUidRef.current === uid) return;
        autoLaunchEvaluatedUidRef.current = uid;
        setHasFreshHandoffState(false);
        AsyncStorage.removeItem(onboardingHandoffCacheKey(uid)).catch(() => {});
        setTourModalOpen(true);
      }, 320);

      return () => {
        cancelled = true;
        try {
          scheduledTask?.cancel?.();
        } catch (e) {}
      };
    } catch (e) {
      return undefined;
    }
  }, [autoLaunchDecision, hasFreshHandoffState, ready, uid]);

  // Deteksi pasif progres misi siswa secara real-time saat state belajar berubah
  useEffect(() => {
    try {
      if (!ready || isTeacher || autoSkipped || !uid) return;
      const cur = studentStateRef.current;
      const nextPos1 = !cur.missions.pos1 && hasPassivePos1Progress(state);
      const nextMateri = !cur.missions.materi && hasPassiveMateriProgress(state);
      const nextHots = !cur.missions.hots && hasPassiveHotsProgress(state);
      if (!nextPos1 && !nextMateri && !nextHots) return;

      saveStudentChange((draft) => {
        if (nextPos1) draft.missions.pos1 = true;
        if (nextMateri) draft.missions.materi = true;
        if (nextHots) draft.missions.hots = true;
      });
    } catch (e) {}
  }, [autoSkipped, isTeacher, ready, saveStudentChange, state, uid]);

  const completeStudentGradeSetup = useCallback(
    async (grade) => {
      const g = parseValidGrade(grade);
      if (!g) return;
      Haptics.selectionAsync().catch(() => {});
      setAutoSkipped(false);
      saveStudentChange((draft) => {
        draft.grade_level = g;
        draft.onboarding_done = true;
      });
      setSetupModalOpen(false);
      if (typeof changeUserGrade === 'function' && parseValidGrade(state?.grade) !== g) {
        changeUserGrade(g).catch(() => {});
      }
      showToast?.(`Materi & Bank Soal Kelas ${g} siap digunakan.`);
    },
    [changeUserGrade, saveStudentChange, showToast, state?.grade]
  );

  const jumpToClassCodeFromSetup = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setAutoSkipped(false);
    saveStudentChange((draft) => {
      draft.onboarding_done = true;
    });
    setSetupModalOpen(false);
    setClassCodeFocusTick((t) => t + 1);
  }, [saveStudentChange]);

  const dismissSetupModal = useCallback(() => {
    saveStudentChange((draft) => {
      draft.onboarding_done = true;
    });
    setSetupModalOpen(false);
  }, [saveStudentChange]);

  const completeNewUserTutorial = useCallback(() => {
    setTourModalOpen(false);
    if (!uid) return;
    autoLaunchEvaluatedUidRef.current = uid;
    setLocalTourDoneState(true);
    setHasFreshHandoffState(false);
    AsyncStorage.setItem(spotlightDoneCacheKey(uid), '1').catch(() => {});
    AsyncStorage.setItem(legacyMobileTourCacheKey(uid), '1').catch(() => {});
    AsyncStorage.removeItem(onboardingHandoffCacheKey(uid)).catch(() => {});
    if (!isTeacher) {
      const validGrade = parseValidGrade(userGrade);
      saveStudentChange((draft) => {
        draft.spotlight_done = true;
        draft.mobile_tour_done = true;
        draft.onboarding_done = true;
        if (validGrade) draft.grade_level = validGrade;
      });
    }
  }, [isTeacher, saveStudentChange, uid, userGrade]);

  const replayNewUserTutorial = useCallback(() => {
    // Guard ketat Portal Guru: tur siswa TIDAK boleh pernah terbuka untuk akun guru
    if (isTeacher || !uid) return;
    Haptics.selectionAsync().catch(() => {});
    setGuideModalOpen(false);
    setSetupModalOpen(false);

    const nav = navigationRefHolder.current;
    let needsNav = false;
    if (nav && typeof nav.isReady === 'function' && nav.isReady()) {
      try {
        const curRoute = nav.getCurrentRoute?.()?.name;
        if (curRoute !== 'Beranda') {
          needsNav = true;
          nav.navigate('MainTabs', { screen: 'Beranda' });
        }
      } catch (e) {}
    }

    if (needsNav) {
      try {
        replayTourTaskRef.current?.cancel?.();
      } catch (e) {}
      replayTourTaskRef.current = scheduleAfterInteractions(() => {
        replayTourTaskRef.current = null;
        setTourModalOpen(true);
      }, 260);
    } else {
      setTourModalOpen(true);
    }
  }, [isTeacher, uid]);

  const closeNewUserTutorial = useCallback(() => {
    completeNewUserTutorial();
  }, [completeNewUserTutorial]);

  const completeMission = useCallback(
    (missionKey) => {
      if (!MISSION_KEYS.includes(missionKey)) return false;
      if (!readyRef.current || isTeacher || autoSkippedRef.current || !uid) return false;
      if (studentStateRef.current.missions[missionKey]) return false;

      const updated = saveStudentChange((draft) => {
        draft.missions[missionKey] = true;
      });
      if (updated) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        const nextCount = MISSION_KEYS.reduce(
          (acc, k) => acc + (studentStateRef.current.missions[k] ? 1 : 0),
          0
        );
        if (nextCount === 4) {
          showToast?.('Selamat! Semua 4/4 Misi Pendaki Pemula tuntas!');
        } else {
          const labels = {
            pos1: 'Taklukkan Pos 1',
            materi: 'Buka Materi & Cheat Sheet',
            hots: 'Uji 1 Soal HOTS',
            ekotutor: 'Tanya EkoTutor AI',
          };
          showToast?.(`Misi tuntas: ${labels[missionKey]} (${nextCount}/4)`);
        }
      }
      return updated;
    },
    [isTeacher, saveStudentChange, showToast, uid]
  );

  const dismissMissionCard = useCallback(
    (markCelebrationSeen = false) => {
      Haptics.selectionAsync().catch(() => {});
      saveStudentChange((draft) => {
        draft.mission_card_dismissed = true;
        if (markCelebrationSeen) draft.celebration_seen = true;
      });
      showToast?.('Kartu Misi disembunyikan. Buka kembali dari ikon Panduan (?).');
    },
    [saveStudentChange, showToast]
  );

  const restoreMissionCard = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setAutoSkipped(false);
    const changed = saveStudentChange((draft) => {
      draft.mission_card_dismissed = false;
      draft.celebration_seen = false;
    });
    if (!changed && uid) {
      const next = normalizeStudentOnboardingState({
        ...studentStateRef.current,
        mission_card_dismissed: false,
        celebration_seen: false,
      });
      studentStateRef.current = next;
      setStudentState(next);
      AsyncStorage.setItem(studentOnboardingCacheKey(uid), canonicalStudentOnboardingJson(next)).catch(() => {});
      queueStudentCloudUpdate(next, uid);
    }
    setGuideModalOpen(false);
    showToast?.('Misi Pendaki Pemula ditampilkan kembali di Beranda.');
  }, [queueStudentCloudUpdate, saveStudentChange, showToast, uid]);

  const completeTeacherStep = useCallback(
    (stepKey, extra = {}) => {
      if (!TEACHER_STEP_KEYS.includes(stepKey)) return false;
      if (!isTeacher || !uid) return false;
      if (Array.isArray(extra.classes) && extra.classes.length > 0) {
        setTeacherClasses(extra.classes.slice());
      }
      if (!teacherReadyRef.current || teacherAutoSkippedRef.current) return false;
      if (teacherStateRef.current.steps[stepKey]) return false;

      return saveTeacherChange((draft) => {
        draft.steps[stepKey] = true;
      });
    },
    [isTeacher, saveTeacherChange, uid]
  );

  const syncTeacherContext = useCallback(
    (ctx = {}) => {
      if (!isTeacher || !uid) return;
      if (Array.isArray(ctx.classes) && ctx.classes.length > 0) {
        setTeacherClasses(ctx.classes.slice());
      } else if (Array.isArray(ctx.classes) && ctx.authoritativeEmpty === true) {
        setTeacherClasses([]);
      }
      if (!teacherReadyRef.current || teacherAutoSkippedRef.current) return;

      const hasCls = Array.isArray(ctx.classes) && ctx.classes.length > 0;
      const hasTask =
        (Array.isArray(ctx.assignments) && ctx.assignments.length > 0) ||
        (Array.isArray(ctx.announcements) && ctx.announcements.length > 0);
      if (!hasCls && !hasTask) return;

      saveTeacherChange((draft) => {
        if (hasCls) draft.steps.create_class = true;
        if (hasTask) draft.steps.assign_task = true;
      });
    },
    [isTeacher, saveTeacherChange, uid]
  );

  const toggleTeacherCollapsed = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    saveTeacherChange((draft) => {
      draft.collapsed = !draft.collapsed;
    });
  }, [saveTeacherChange]);

  const dismissTeacherCard = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    const wasDone = TEACHER_STEP_KEYS.every((k) => teacherStateRef.current.steps[k]);
    saveTeacherChange((draft) => {
      draft.dismissed = true;
    });
    showToast?.(
      wasDone
        ? 'Panduan Mulai Cepat ditutup.'
        : 'Kartu Mulai Cepat disembunyikan. Buka kembali melalui Panduan (?).'
    );
  }, [saveTeacherChange, showToast]);

  const restoreTeacherCard = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setTeacherAutoSkipped(false);
    const changed = saveTeacherChange((draft) => {
      draft.dismissed = false;
      draft.collapsed = false;
    });
    if (!changed && uid) {
      const next = normalizeTeacherState({
        ...teacherStateRef.current,
        dismissed: false,
        collapsed: false,
      });
      teacherStateRef.current = next;
      setTeacherState(next);
      AsyncStorage.setItem(teacherOnboardingCacheKey(uid), canonicalTeacherJson(next)).catch(() => {});
      queueTeacherCloudUpdate(next, uid);
    }
    setGuideModalOpen(false);
    showToast?.('Kartu Mulai Cepat Pendidik ditampilkan kembali.');
  }, [queueTeacherCloudUpdate, saveTeacherChange, showToast, uid]);

  const shareTeacherInvite = useCallback(
    async (cls) => {
      if (!cls || !cls.join_code) return false;
      Haptics.selectionAsync().catch(() => {});
      const inviteMsg = buildTeacherInviteText(cls, state?.user?.name || 'Guru Ekonomi');
      let copied = false;
      try {
        if (
          NativeModules?.ExpoClipboard &&
          typeof NativeModules.ExpoClipboard.setStringAsync === 'function'
        ) {
          await NativeModules.ExpoClipboard.setStringAsync(inviteMsg);
          copied = true;
        }
      } catch (e) {}
      if (!copied) {
        try {
          if (Clipboard && typeof Clipboard.setString === 'function') {
            Clipboard.setString(inviteMsg);
            copied = true;
          }
        } catch (e) {}
      }
      if (!copied) {
        try {
          if (
            typeof navigator !== 'undefined' &&
            navigator.clipboard &&
            typeof navigator.clipboard.writeText === 'function'
          ) {
            await navigator.clipboard.writeText(inviteMsg);
            copied = true;
          }
        } catch (e) {}
      }
      if (copied) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        showToast?.(`Undangan kelas tersalin (Kode ${cls.join_code} · ekopuncak.my.id).`);
        return true;
      }
      try {
        await Share.share({
          title: `Undangan Kelas ${cls.name} - EkoPuncak`,
          message: inviteMsg,
        });
        showToast?.(`Undangan kelas ${cls.join_code} siap dibagikan ke WhatsApp.`);
        return true;
      } catch (e) {
        Alert.alert(
          `Undangan Kelas ${cls.name}`,
          `Kode Kelas: ${cls.join_code}\nTautan: https://ekopuncak.my.id`
        );
        return false;
      }
    },
    [showToast, state?.user?.name]
  );

  const openGuideModal = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setGuideModalOpen(true);
  }, []);

  const closeGuideModal = useCallback(() => {
    setGuideModalOpen(false);
  }, []);

  const isMissionCardVisible = useMemo(() => {
    if (!ready || isTeacher || autoSkipped) return false;
    if (studentState.mission_card_dismissed) return false;
    const doneCount = MISSION_KEYS.reduce((acc, k) => acc + (studentState.missions[k] ? 1 : 0), 0);
    if (doneCount === 4 && studentState.celebration_seen) return false;
    return true;
  }, [autoSkipped, isTeacher, ready, studentState]);

  const isTeacherCardVisible = useMemo(() => {
    if (!isTeacher || !teacherReady || teacherAutoSkipped) return false;
    return !teacherState.dismissed;
  }, [isTeacher, teacherAutoSkipped, teacherReady, teacherState.dismissed]);

  const value = useMemo(
    () => ({
      ready,
      autoSkipped,
      isTeacher,
      reduceMotion,
      studentState,
      isMissionCardVisible,
      setupModalOpen,
      setSetupModalOpen,
      tourModalOpen,
      spotlightPending,
      isDashboardFocused,
      replayNewUserTutorial,
      completeNewUserTutorial,
      closeNewUserTutorial,
      completeStudentGradeSetup,
      jumpToClassCodeFromSetup,
      dismissSetupModal,
      completeMission,
      dismissMissionCard,
      restoreMissionCard,
      classCodeFocusTick,
      // Spotlight Target & Coordination Registry
      registerSpotlightTarget,
      unregisterSpotlightTarget,
      getSpotlightTarget,
      registerDashboardScroll,
      getDashboardScroll,
      setNavigationRef,
      setDashboardFocused,
      setBlockingModal,
      blockingModalsMap,
      examGuardActive,
      setExamGuardActive,
      // Portal Guru
      teacherReady,
      teacherAutoSkipped,
      teacherState,
      teacherClasses,
      isTeacherCardVisible,
      completeTeacherStep,
      syncTeacherContext,
      toggleTeacherCollapsed,
      dismissTeacherCard,
      restoreTeacherCard,
      shareTeacherInvite,
      // Panduan (?) adaptif
      guideModalOpen,
      openGuideModal,
      closeGuideModal,
    }),
    [
      autoSkipped,
      blockingModalsMap,
      classCodeFocusTick,
      closeGuideModal,
      closeNewUserTutorial,
      completeMission,
      completeNewUserTutorial,
      completeStudentGradeSetup,
      completeTeacherStep,
      dismissMissionCard,
      dismissSetupModal,
      dismissTeacherCard,
      examGuardActive,
      getDashboardScroll,
      getSpotlightTarget,
      guideModalOpen,
      isDashboardFocused,
      isMissionCardVisible,
      isTeacher,
      isTeacherCardVisible,
      jumpToClassCodeFromSetup,
      openGuideModal,
      ready,
      reduceMotion,
      registerDashboardScroll,
      registerSpotlightTarget,
      replayNewUserTutorial,
      restoreMissionCard,
      restoreTeacherCard,
      setBlockingModal,
      setDashboardFocused,
      setExamGuardActive,
      setNavigationRef,
      setupModalOpen,
      shareTeacherInvite,
      spotlightPending,
      studentState,
      syncTeacherContext,
      teacherAutoSkipped,
      teacherClasses,
      teacherReady,
      teacherState,
      toggleTeacherCollapsed,
      tourModalOpen,
      unregisterSpotlightTarget,
    ]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  return useContext(OnboardingContext);
}
