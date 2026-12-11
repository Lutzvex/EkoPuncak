// Sistem Onboarding Lintas Perangkat (Mobile Native — Expo/React Native)
// Zero-Schema: berbagi user_metadata.ekopuncak_onboarding & user_metadata.ekopuncak_teacher_onboarding dengan Web App
// Anti-Flicker, Auto-Skip (Siswa Lama XP > 0 & Guru Lama), Anti-Loop USER_UPDATED
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Alert, Clipboard, NativeModules, Share } from 'react-native';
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

const MISSION_KEYS = ['pos1', 'materi', 'hots', 'ekotutor'];
const TEACHER_STEP_KEYS = ['create_class', 'assign_task', 'view_analytics'];

function defaultStudentState() {
  return {
    onboarding_done: false,
    grade_level: null,
    missions: {
      pos1: false,
      materi: false,
      hots: false,
      ekotutor: false,
    },
    mission_card_dismissed: false,
    celebration_seen: false,
    spotlight_done: false,
    mobile_tour_done: false,
  };
}

function normalizeGrade(val) {
  const n = Number(val);
  return n === 10 || n === 11 || n === 12 ? n : null;
}

function normalizeStudentState(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const m = src.missions && typeof src.missions === 'object' ? src.missions : {};
  return {
    onboarding_done: Boolean(src.onboarding_done),
    grade_level: normalizeGrade(src.grade_level),
    missions: {
      pos1: Boolean(m.pos1),
      materi: Boolean(m.materi),
      hots: Boolean(m.hots),
      ekotutor: Boolean(m.ekotutor),
    },
    mission_card_dismissed: Boolean(src.mission_card_dismissed),
    celebration_seen: Boolean(src.celebration_seen),
    spotlight_done: Boolean(src.spotlight_done),
    mobile_tour_done: Boolean(src.mobile_tour_done),
  };
}

function canonicalStudentJson(st) {
  const n = normalizeStudentState(st);
  return JSON.stringify({
    onboarding_done: n.onboarding_done,
    grade_level: n.grade_level,
    missions: {
      pos1: n.missions.pos1,
      materi: n.missions.materi,
      hots: n.missions.hots,
      ekotutor: n.missions.ekotutor,
    },
    mission_card_dismissed: n.mission_card_dismissed,
    celebration_seen: n.celebration_seen,
    spotlight_done: n.spotlight_done,
    mobile_tour_done: n.mobile_tour_done,
  });
}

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

const studentCacheKeyFor = (uid) => `${String(uid)}:ekopuncak_onboarding`;
const mobileTourCacheKeyFor = (uid) => `${String(uid)}:ekopuncak_mobile_tour_v1`;
const teacherCacheKeyFor = (uid) => `${String(uid)}:ekopuncak_teacher_onboarding`;

function hasPassivePos1(S) {
  if (!S || typeof S !== 'object') return false;
  if (Array.isArray(S.completed_posts) && S.completed_posts.length > 0) return true;
  const exp = S.mountain_expedition_progress || S.mountainExpeditionProgress;
  if (exp && typeof exp === 'object') {
    const bag = exp.mountains && typeof exp.mountains === 'object' ? exp.mountains : exp;
    for (const [k, m] of Object.entries(bag)) {
      if (k === 'unlockedRewards' || k === 'seenStories' || !m || typeof m !== 'object') continue;
      if ((Number(m.completedPos) || 0) >= 1) return true;
      if (m.posStars && Object.values(m.posStars).some((v) => Number(v) >= 1)) return true;
    }
  }
  if (S.trails && typeof S.trails === 'object') {
    for (const tr of Object.values(S.trails)) {
      if (tr && (Number(tr.pos) || 0) >= 1) return true;
    }
  }
  return false;
}

function hasPassiveMateri(S) {
  if (!S || typeof S !== 'object') return false;
  if (Array.isArray(S.videosWatched) && S.videosWatched.length > 0) return true;
  if (Array.isArray(S.completed_videos) && S.completed_videos.length > 0) return true;
  if (Array.isArray(S.pdfsRead) && S.pdfsRead.length > 0) return true;
  if (Array.isArray(S.read_pdf_ids) && S.read_pdf_ids.length > 0) return true;
  if (S.chapters && typeof S.chapters === 'object') {
    if (Object.values(S.chapters).some((c) => c && (c.read || c.quiz != null))) return true;
  }
  return false;
}

function hasPassiveHots(S) {
  if (!S || typeof S !== 'object') return false;
  const qa = S.questionAttempts || S.question_attempts;
  if (qa && typeof qa === 'object') {
    for (const subMap of Object.values(qa)) {
      if (subMap && typeof subMap === 'object' && Object.keys(subMap).length > 0) return true;
    }
  }
  if (Array.isArray(S.seen_question_ids) && S.seen_question_ids.length > 0) return true;
  return false;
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
  const { booting, state, changeUserGrade } = useSyncState();
  const { accessibility, showToast } = useTheme();

  const uid = String(state?.user?.id || '').trim();
  const role = String(state?.user?.role || 'student').trim();
  const isTeacher = role === 'teacher';
  const totalXp = Math.max(Number(state?.user?.xp) || 0, Number(state?.xp) || 0);

  const [systemReduceMotion, setSystemReduceMotion] = useState(false);
  const [ready, setReady] = useState(false);
  const [autoSkipped, setAutoSkipped] = useState(false);
  const [studentState, setStudentState] = useState(defaultStudentState);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [tourModalOpen, setTourModalOpen] = useState(false);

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
  const teacherReadyRef = useRef(false);
  teacherReadyRef.current = teacherReady;
  const teacherAutoSkippedRef = useRef(false);
  teacherAutoSkippedRef.current = teacherAutoSkipped;
  const readyRef = useRef(false);
  readyRef.current = ready;
  const autoSkippedRef = useRef(false);
  autoSkippedRef.current = autoSkipped;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((val) => {
        if (mounted) setSystemReduceMotion(Boolean(val));
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (val) => {
      setSystemReduceMotion(Boolean(val));
    });
    return () => {
      mounted = false;
      try { sub?.remove?.(); } catch (e) {}
    };
  }, []);

  const reduceMotion = Boolean(systemReduceMotion || accessibility?.reduceMotion);

  const queueStudentCloudUpdate = useCallback(
    (payload, targetUid) => {
      const normalized = normalizeStudentState(payload);
      const sig = canonicalStudentJson(normalized);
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
    },
    []
  );

  const queueTeacherCloudUpdate = useCallback(
    (payload, targetUid) => {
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
    },
    []
  );

  const saveStudentChange = useCallback(
    (mutator) => {
      if (!uid || isTeacher) return false;
      const prevSig = canonicalStudentJson(studentStateRef.current);
      const draft = normalizeStudentState(studentStateRef.current);
      mutator(draft);
      const next = normalizeStudentState(draft);
      const nextSig = canonicalStudentJson(next);
      if (nextSig === prevSig) return false;

      studentStateRef.current = next;
      setStudentState(next);
      AsyncStorage.setItem(studentCacheKeyFor(uid), nextSig).catch(() => {});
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
      AsyncStorage.setItem(teacherCacheKeyFor(uid), nextSig).catch(() => {});
      queueTeacherCloudUpdate(next, uid);
      return true;
    },
    [isTeacher, queueTeacherCloudUpdate, uid]
  );

  // Reset saat logout / ganti akun
  useEffect(() => {
    if (!uid) {
      initUidRef.current = '';
      lastCloudSigRef.current = null;
      lastTeacherCloudSigRef.current = null;
      setReady(false);
      setAutoSkipped(false);
      setSetupModalOpen(false);
      setTourModalOpen(false);
      setStudentState(defaultStudentState());
      setTeacherReady(false);
      setTeacherAutoSkipped(false);
      setTeacherState(defaultTeacherState());
      setTeacherClasses([]);
      setGuideModalOpen(false);
    }
  }, [uid]);

  // Inisialisasi anti-flicker setelah SyncStateContext selesai booting
  useEffect(() => {
    if (booting || !uid) return;
    const initKey = `${uid}:${role}`;
    if (initUidRef.current === initKey) return;
    initUidRef.current = initKey;

    let cancelled = false;
    (async () => {
      let authUser = null;
      try {
        const { data } = await supabase.auth.getSession();
        authUser = data?.session?.user || null;
        if (!authUser) {
          const uRes = await supabase.auth.getUser();
          authUser = uRes?.data?.user || null;
        }
      } catch (e) {}

      if (cancelled) return;
      const meta = authUser?.user_metadata && typeof authUser.user_metadata === 'object'
        ? authUser.user_metadata
        : {};

      // === ALUR PORTAL GURU ===
      if (isTeacher || meta.role === 'teacher') {
        setAutoSkipped(true);
        setReady(true);

        const cloudTob = meta.ekopuncak_teacher_onboarding && typeof meta.ekopuncak_teacher_onboarding === 'object'
          ? normalizeTeacherState(meta.ekopuncak_teacher_onboarding)
          : null;
        let localTob = null;
        try {
          const raw = await AsyncStorage.getItem(teacherCacheKeyFor(uid));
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

        // Auto-skip guru lama yang sudah memiliki kelas beserta tugas/pengumuman/progres siswa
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
          AsyncStorage.setItem(teacherCacheKeyFor(uid), afterSig).catch(() => {});
          if (afterSig !== lastTeacherCloudSigRef.current) {
            queueTeacherCloudUpdate(normalized, uid);
          }
        } else if (cloudTob) {
          AsyncStorage.setItem(teacherCacheKeyFor(uid), afterSig).catch(() => {});
        }

        setTeacherAutoSkipped(false);
        setTeacherReady(true);
        return;
      }

      // === ALUR SISWA ("PENDAKI PEMULA") ===
      const cloudOb = meta.ekopuncak_onboarding && typeof meta.ekopuncak_onboarding === 'object'
        ? normalizeStudentState(meta.ekopuncak_onboarding)
        : null;
      let localOb = null;
      let localTourDone = false;
      try {
        const [raw, tourFlag] = await Promise.all([
          AsyncStorage.getItem(studentCacheKeyFor(uid)),
          AsyncStorage.getItem(mobileTourCacheKeyFor(uid)),
        ]);
        if (raw) localOb = normalizeStudentState(JSON.parse(raw));
        localTourDone = tourFlag === '1';
      } catch (e) {}

      if (cancelled) return;
      if (cloudOb) {
        lastCloudSigRef.current = canonicalStudentJson(cloudOb);
      }

      // Auto-skip akun siswa lama (XP > 0 dan belum punya state onboarding)
      if (totalXp > 0 && !cloudOb && !localOb) {
        setAutoSkipped(true);
        setReady(true);
        return;
      }

      let merged = defaultStudentState();
      if (cloudOb && localOb) {
        merged = normalizeStudentState({
          onboarding_done: cloudOb.onboarding_done || localOb.onboarding_done,
          grade_level: cloudOb.grade_level || localOb.grade_level,
          missions: {
            pos1: cloudOb.missions.pos1 || localOb.missions.pos1,
            materi: cloudOb.missions.materi || localOb.missions.materi,
            hots: cloudOb.missions.hots || localOb.missions.hots,
            ekotutor: cloudOb.missions.ekotutor || localOb.missions.ekotutor,
          },
          mission_card_dismissed: cloudOb.mission_card_dismissed,
          celebration_seen: cloudOb.celebration_seen,
          spotlight_done: cloudOb.spotlight_done || localOb.spotlight_done,
          mobile_tour_done: cloudOb.mobile_tour_done || localOb.mobile_tour_done || localTourDone,
        });
      } else if (cloudOb) {
        merged = normalizeStudentState({
          ...cloudOb,
          mobile_tour_done: cloudOb.mobile_tour_done || localTourDone,
        });
      } else if (localOb) {
        merged = normalizeStudentState({
          ...localOb,
          mobile_tour_done: localOb.mobile_tour_done || localTourDone,
        });
      } else if (localTourDone) {
        merged = normalizeStudentState({ ...merged, mobile_tour_done: true });
      }

      const beforeSig = canonicalStudentJson(merged);
      let shouldPersist = false;

      if (!merged.missions.pos1 && hasPassivePos1(state)) {
        merged.missions.pos1 = true;
        shouldPersist = true;
      }
      if (!merged.missions.materi && hasPassiveMateri(state)) {
        merged.missions.materi = true;
        shouldPersist = true;
      }
      if (!merged.missions.hots && hasPassiveHots(state)) {
        merged.missions.hots = true;
        shouldPersist = true;
      }

      // Lewati Setup Card 1 layar jika registrasi/profil sudah menyertakan pilihan kelas eksplisit (10/11/12)
      if (!merged.onboarding_done) {
        const explicitGrade = normalizeGrade(
          meta.grade || meta.grade_level || (state?.user?.profileCompleted ? (state?.user?.kelas || state?.grade) : null)
        );
        if (explicitGrade) {
          merged.onboarding_done = true;
          merged.grade_level = explicitGrade;
          shouldPersist = true;
        }
      }

      const normalized = normalizeStudentState(merged);
      const afterSig = canonicalStudentJson(normalized);

      studentStateRef.current = normalized;
      setStudentState(normalized);

      if (shouldPersist || afterSig !== beforeSig || (localOb && !cloudOb)) {
        AsyncStorage.setItem(studentCacheKeyFor(uid), afterSig).catch(() => {});
        if (afterSig !== lastCloudSigRef.current) {
          queueStudentCloudUpdate(normalized, uid);
        }
      } else if (cloudOb) {
        AsyncStorage.setItem(studentCacheKeyFor(uid), afterSig).catch(() => {});
      }

      setAutoSkipped(false);
      setReady(true);

      if (!normalized.onboarding_done) {
        setSetupModalOpen(true);
      } else if (!normalized.mobile_tour_done && !localTourDone) {
        setTourModalOpen(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [booting, isTeacher, queueStudentCloudUpdate, queueTeacherCloudUpdate, role, state, totalXp, uid]);

  // Deteksi pasif progres misi siswa secara real-time saat state belajar berubah
  useEffect(() => {
    if (!ready || isTeacher || autoSkipped || !uid) return;
    const cur = studentStateRef.current;
    const nextPos1 = !cur.missions.pos1 && hasPassivePos1(state);
    const nextMateri = !cur.missions.materi && hasPassiveMateri(state);
    const nextHots = !cur.missions.hots && hasPassiveHots(state);
    if (!nextPos1 && !nextMateri && !nextHots) return;

    saveStudentChange((draft) => {
      if (nextPos1) draft.missions.pos1 = true;
      if (nextMateri) draft.missions.materi = true;
      if (nextHots) draft.missions.hots = true;
    });
  }, [
    autoSkipped,
    isTeacher,
    ready,
    saveStudentChange,
    state,
    uid,
  ]);

  const completeStudentGradeSetup = useCallback(
    async (grade) => {
      const g = normalizeGrade(grade);
      if (!g) return;
      Haptics.selectionAsync().catch(() => {});
      setAutoSkipped(false);
      saveStudentChange((draft) => {
        draft.grade_level = g;
        draft.onboarding_done = true;
      });
      setSetupModalOpen(false);
      if (typeof changeUserGrade === 'function' && Number(state?.grade) !== g) {
        changeUserGrade(g).catch(() => {});
      }
      showToast?.(`Materi & Bank Soal Kelas ${g} siap digunakan.`);
      if (!studentStateRef.current?.mobile_tour_done) {
        setTimeout(() => setTourModalOpen(true), 240);
      }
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
    if (!studentStateRef.current?.mobile_tour_done) {
      setTimeout(() => setTourModalOpen(true), 240);
    }
  }, [saveStudentChange]);

  const completeNewUserTutorial = useCallback(() => {
    setTourModalOpen(false);
    if (!uid) return;
    AsyncStorage.setItem(mobileTourCacheKeyFor(uid), '1').catch(() => {});
    if (!isTeacher) {
      saveStudentChange((draft) => {
        draft.mobile_tour_done = true;
        draft.onboarding_done = true;
      });
    }
  }, [isTeacher, saveStudentChange, uid]);

  const replayNewUserTutorial = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    setGuideModalOpen(false);
    setSetupModalOpen(false);
    setTourModalOpen(true);
  }, []);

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
      const next = normalizeStudentState({
        ...studentStateRef.current,
        mission_card_dismissed: false,
        celebration_seen: false,
      });
      studentStateRef.current = next;
      setStudentState(next);
      AsyncStorage.setItem(studentCacheKeyFor(uid), canonicalStudentJson(next)).catch(() => {});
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
      AsyncStorage.setItem(teacherCacheKeyFor(uid), canonicalTeacherJson(next)).catch(() => {});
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
        if (NativeModules?.ExpoClipboard && typeof NativeModules.ExpoClipboard.setStringAsync === 'function') {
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
          if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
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
          title: `Undangan Kelas ${cls.name} — EkoPuncak`,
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
      openGuideModal: () => {
        Haptics.selectionAsync().catch(() => {});
        setGuideModalOpen(true);
      },
      closeGuideModal: () => setGuideModalOpen(false),
    }),
    [
      autoSkipped,
      classCodeFocusTick,
      closeNewUserTutorial,
      completeMission,
      completeNewUserTutorial,
      completeStudentGradeSetup,
      completeTeacherStep,
      dismissMissionCard,
      dismissSetupModal,
      dismissTeacherCard,
      guideModalOpen,
      isMissionCardVisible,
      isTeacher,
      isTeacherCardVisible,
      jumpToClassCodeFromSetup,
      ready,
      reduceMotion,
      replayNewUserTutorial,
      restoreMissionCard,
      restoreTeacherCard,
      setupModalOpen,
      shareTeacherInvite,
      studentState,
      syncTeacherContext,
      teacherAutoSkipped,
      teacherClasses,
      teacherReady,
      teacherState,
      toggleTeacherCollapsed,
      tourModalOpen,
    ]
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  return useContext(OnboardingContext);
}
