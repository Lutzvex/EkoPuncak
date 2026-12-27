// EkoPuncak Mobile: Layar Pengerjaan Tugas & Mode Ujian Aman (Native Stack Screen)
// Dirender langsung di dalam Activity utama (BUKAN <Modal> Android) agar FLAG_SECURE berlaku 100%.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Dimensions,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useSyncState } from '../context/SyncStateContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import useResponsive from '../hooks/useResponsive';
import {
  getCardShadow,
  hitSlop,
  MIN_TOUCH_TARGET,
  radius,
  spacing,
  typography,
} from '../theme/tokens';
import { AppButton, AppCard, StatusBarShield, triggerHaptic } from '../components/ui';
import { resolveAssignmentQuestionsMobile } from '../components/StudentClassHub';
import {
  recordExamViolationMobile,
  saveExamGuardDraftMobile,
  startOrResumeExamSessionMobile,
  submitAssignmentResultMobile,
} from '../utils/teacher-service';
import {
  buildExamQuestionPlan,
  clearExamDraftAsync,
  clearPendingViolationAsync,
  computeClockOffsetMs,
  createMobileViolationGuard,
  createScreenCaptureController,
  flushPendingViolationAsync,
  formatTimer,
  formatViolationReason,
  getRemainingSeconds,
  gradeCanonicalAnswers,
  isQuestionAnsweredCanonical,
  isSuspiciousMultiWindow,
  mapCanonicalAnswerToDisplay,
  mapDisplayAnswerToCanonical,
  normalizeExamGuardConfig,
  readExamDraftAsync,
  readPendingViolationAsync,
  writeExamDraftAsync,
  writePendingViolationAsync,
} from '../utils/exam-guard-mobile';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function WatermarkLayer({ label, isDark }) {
  const rows = [0, 1, 2, 3, 4, 5];
  const ink = isDark ? 'rgba(238, 244, 241, 0.055)' : 'rgba(15, 27, 23, 0.05)';
  return (
    <View pointerEvents="none" style={styles.watermarkLayer}>
      {rows.map((row) => (
        <View key={row} style={styles.watermarkRow}>
          <Text numberOfLines={1} style={[styles.watermarkTxt, { color: ink }]}>
            {label}
          </Text>
          <Text numberOfLines={1} style={[styles.watermarkTxt, { color: ink }]}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ClassAssignmentExamScreen({ navigation, route }) {
  const { theme, isDark, showToast } = useTheme();
  const { state } = useSyncState();
  const ob = useOnboarding();
  const monetization = useMonetization();
  const insets = useSafeAreaInsets();
  const { isTablet, contentMaxWidth } = useResponsive();

  const assignment = route?.params?.assignment || null;
  const studentId = String(route?.params?.studentId || state?.user?.id || '').trim();
  const studentName = String(route?.params?.studentName || state?.user?.name || 'Siswa EkoPuncak').trim();
  const className = String(route?.params?.className || assignment?.class_name || 'Kelas Ekonomi').trim();
  const assignmentId = String(assignment?.id || '').trim();

  const cfg = useMemo(() => normalizeExamGuardConfig(assignment), [assignment]);
  const guardEnabled = Boolean(cfg.enabled && assignmentId);
  const platformTag = Platform.OS === 'ios' ? 'ios' : 'android';
  const kktpScore = Number(assignment?.kktp_score ?? 80);
  const durationMinutes = Math.max(1, Number(assignment?.duration_minutes) || 45);

  const canonicalQuestions = useMemo(
    () => (assignment ? resolveAssignmentQuestionsMobile(assignment) : []),
    [assignment]
  );

  const questionPlan = useMemo(
    () =>
      buildExamQuestionPlan(canonicalQuestions, {
        seed: `${studentId || 'anon'}:${assignmentId || 'task'}`,
        shuffleQuestions: guardEnabled && cfg.shuffleQuestions,
        shuffleOptions: guardEnabled && cfg.shuffleOptions,
      }),
    [assignmentId, canonicalQuestions, cfg.shuffleOptions, cfg.shuffleQuestions, guardEnabled, studentId]
  );

  // Phase: 'confirm' | 'active' | 'kicked' | 'locked' | 'result' | 'already_submitted'
  const [phase, setPhase] = useState(() => (guardEnabled ? 'confirm' : 'active'));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [canonicalAnswers, setCanonicalAnswers] = useState({});
  const [startingSession, setStartingSession] = useState(false);
  const [startError, setStartError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [backNotice, setBackNotice] = useState('');

  // Exam Guard session & security UI state
  const [sessionState, setSessionState] = useState(null);
  const [remainingSec, setRemainingSec] = useState(() => durationMinutes * 60);
  const [effectiveMax, setEffectiveMax] = useState(() => cfg.maxViolations);
  const [violationCount, setViolationCount] = useState(0);
  const [remainingViolations, setRemainingViolations] = useState(() => cfg.maxViolations);
  const [kickedReason, setKickedReason] = useState('');
  const [pendingSyncing, setPendingSyncing] = useState(false);
  const [pendingUnsynced, setPendingUnsynced] = useState(false);
  const [pendingSyncError, setPendingSyncError] = useState('');
  const [checkingUnlock, setCheckingUnlock] = useState(false);
  const [unlockNotice, setUnlockNotice] = useState('');
  const [appSwitcherShield, setAppSwitcherShield] = useState(false);

  // Refs for synchronous access in AppState / Dimensions / Timer callbacks (0 stale closure, 0 TDZ)
  const mountedRef = useRef(true);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const canonicalAnswersRef = useRef(canonicalAnswers);
  canonicalAnswersRef.current = canonicalAnswers;
  const expiresAtRef = useRef('');
  const clockOffsetMsRef = useRef(0);
  const allowExitRef = useRef(!guardEnabled);
  const autoSubmittingRef = useRef(false);
  const keyboardVisibleRef = useRef(false);
  const pendingFlushInFlightRef = useRef(false);
  const draftDebounceRef = useRef(null);
  const backNoticeTimerRef = useRef(null);
  const obRef = useRef(ob);
  obRef.current = ob;
  const monetizationRef = useRef(monetization);
  monetizationRef.current = monetization;

  const screenCaptureRef = useRef(null);
  if (!screenCaptureRef.current) {
    screenCaptureRef.current = createScreenCaptureController({ platform: platformTag });
  }

  const violationGuardRef = useRef(null);
  if (!violationGuardRef.current) {
    violationGuardRef.current = createMobileViolationGuard({
      stabilizeGraceMs: 500,
      cooldownMs: 1500,
      resumeGraceMs: 650,
    });
  }

  const cardShadow = getCardShadow(isDark);
  const centerWrapStyle = isTablet
    ? { maxWidth: contentMaxWidth?.reading || 720, width: '100%', alignSelf: 'center' }
    : null;
  const watermarkLabel = useMemo(() => {
    const shortId = studentId ? studentId.slice(0, 8).toUpperCase() : 'SISWA';
    return `${studentName} · ${shortId} · EKOPUNCAK`;
  }, [studentId, studentName]);

  const showTransientBackNotice = useCallback((msg) => {
    setBackNotice(msg);
    if (backNoticeTimerRef.current) clearTimeout(backNoticeTimerRef.current);
    backNoticeTimerRef.current = setTimeout(() => {
      if (mountedRef.current) setBackNotice('');
    }, 3200);
  }, []);

  const releaseAllProtections = useCallback(async () => {
    allowExitRef.current = true;
    try {
      violationGuardRef.current?.disarm?.();
    } catch (e) {}
    if (draftDebounceRef.current) {
      clearTimeout(draftDebounceRef.current);
      draftDebounceRef.current = null;
    }
    if (backNoticeTimerRef.current) {
      clearTimeout(backNoticeTimerRef.current);
      backNoticeTimerRef.current = null;
    }
    try {
      obRef.current?.setBlockingModal?.('exam_guard_active', false);
    } catch (e) {}
    try {
      monetizationRef.current?.setExamGuardActive?.(false);
    } catch (e) {}
    try {
      await screenCaptureRef.current?.release?.();
    } catch (e) {}
  }, []);

  const applyServerSessionMeta = useCallback(
    (res) => {
      if (!res || typeof res !== 'object') return;
      if (res.server_now) {
        clockOffsetMsRef.current = computeClockOffsetMs(res.server_now, Date.now());
      }
      const sess = res.session && typeof res.session === 'object' ? res.session : null;
      if (sess) {
        setSessionState(sess);
        if (sess.expires_at) {
          expiresAtRef.current = sess.expires_at;
          setRemainingSec(getRemainingSeconds(sess.expires_at, clockOffsetMsRef.current, Date.now()));
        }
        const vCount = Math.max(0, Number(sess.violation_count ?? res.violation_count) || 0);
        const effMax = Math.max(
          1,
          Number(res.effective_max_violations) ||
            (cfg.maxViolations + Math.max(0, Number(sess.extra_violations_granted) || 0))
        );
        const remV =
          res.remaining_violations !== undefined
            ? Math.max(0, Number(res.remaining_violations) || 0)
            : Math.max(0, effMax - vCount);
        setViolationCount(vCount);
        setEffectiveMax(effMax);
        setRemainingViolations(remV);
      } else {
        if (res.violation_count !== undefined) setViolationCount(Math.max(0, Number(res.violation_count) || 0));
        if (res.effective_max_violations !== undefined) {
          setEffectiveMax(Math.max(1, Number(res.effective_max_violations) || cfg.maxViolations));
        }
        if (res.remaining_violations !== undefined) {
          setRemainingViolations(Math.max(0, Number(res.remaining_violations) || 0));
        }
      }
    },
    [cfg.maxViolations]
  );

  const finalizeSubmission = useCallback(
    async ({ autoSubmitted = false, autoReason = '' } = {}) => {
      if (!assignment || !studentId) return;
      if (autoSubmitted) {
        if (autoSubmittingRef.current) return;
        autoSubmittingRef.current = true;
      }

      setConfirmSubmitOpen(false);
      setSubmitting(true);

      // Disarm SEBELUM submit agar tidak pernah memicu pelanggaran saat proses kirim selesai
      violationGuardRef.current?.disarm?.();
      allowExitRef.current = true;

      const latestAnswers = canonicalAnswersRef.current || {};
      const graded = gradeCanonicalAnswers(canonicalQuestions, latestAnswers);

      if (guardEnabled) {
        await saveExamGuardDraftMobile(assignmentId, latestAnswers).catch(() => {});
      }

      const saveRes = await submitAssignmentResultMobile({
        assignmentId,
        studentId,
        score: graded.score,
        correctCount: graded.correctCount,
        totalQuestions: graded.totalQuestions,
        answers: latestAnswers,
      });

      if (guardEnabled) {
        await clearExamDraftAsync(studentId, assignmentId).catch(() => {});
        await clearPendingViolationAsync(studentId, assignmentId).catch(() => {});
        await releaseAllProtections();
      }

      if (!mountedRef.current) return;
      setSubmitting(false);
      setResult({
        score: graded.score,
        correct: graded.correctCount,
        total: graded.totalQuestions,
        passed: graded.score >= kktpScore,
        autoSubmitted,
        autoReason,
        saveError: saveRes?.ok ? '' : (saveRes?.error || ''),
      });
      setPhase('result');
      triggerHaptic(graded.score >= kktpScore ? 'success' : 'light');
    },
    [assignment, assignmentId, canonicalQuestions, guardEnabled, kktpScore, releaseAllProtections, studentId]
  );

  const flushPendingViolationAndSync = useCallback(async () => {
    if (!guardEnabled || !studentId || !assignmentId) return { flushed: true, pending: false };
    if (pendingFlushInFlightRef.current) return { flushed: false, pending: true };
    pendingFlushInFlightRef.current = true;
    setPendingSyncing(true);
    setPendingSyncError('');

    try {
      const flushRes = await flushPendingViolationAsync({
        uid: studentId,
        assignmentId,
        recordViolationFn: recordExamViolationMobile,
        latestDraftAnswers: canonicalAnswersRef.current,
      });

      if (!mountedRef.current) return flushRes;

      if (!flushRes.flushed) {
        setPendingUnsynced(true);
        setPendingSyncError(
          flushRes.error || 'Pelanggaran belum tersinkron ke server. Aktifkan internet lalu ketuk Sinkronkan Ulang.'
        );
        return flushRes;
      }

      setPendingUnsynced(false);
      setPendingSyncError('');

      const res = flushRes.response;
      if (res) {
        applyServerSessionMeta(res);
        const st = String(res.status || res.session?.status || '');
        if (st === 'locked') {
          setPhase('locked');
        } else if (st === 'auto_submitted' || res.expired === true) {
          await finalizeSubmission({
            autoSubmitted: true,
            autoReason: res.expired ? 'time_expired' : 'violation_limit',
          });
        } else if (st === 'submitted' || res.code === 'ALREADY_SUBMITTED') {
          await releaseAllProtections();
          setPhase('already_submitted');
        }
      }
      return flushRes;
    } finally {
      pendingFlushInFlightRef.current = false;
      if (mountedRef.current) setPendingSyncing(false);
    }
  }, [applyServerSessionMeta, assignmentId, finalizeSubmission, guardEnabled, releaseAllProtections, studentId]);

  const triggerViolationSync = useCallback(
    (reason) => {
      if (!guardEnabled || phaseRef.current !== 'active') return;
      const decision = violationGuardRef.current?.handleSignal?.(reason, Date.now());
      if (!decision || !decision.triggered) return;

      // Sembunyikan soal secara sinkron pada frame yang sama agar tidak pernah bocor di Recent Apps / frame balik
      phaseRef.current = 'kicked';
      setConfirmSubmitOpen(false);
      setKickedReason(reason);
      setPhase('kicked');
      setPendingUnsynced(true);
      setPendingSyncing(true);
      setPendingSyncError('');
      triggerHaptic('error');

      const draftSnap = { ...(canonicalAnswersRef.current || {}) };
      writeExamDraftAsync(studentId, assignmentId, draftSnap).catch(() => {});
      writePendingViolationAsync(studentId, assignmentId, {
        reason,
        platform: platformTag,
        at: new Date().toISOString(),
        draftAnswers: draftSnap,
      })
        .catch(() => {})
        .finally(() => {
          flushPendingViolationAndSync().catch(() => {});
        });
    },
    [assignmentId, flushPendingViolationAndSync, guardEnabled, platformTag, studentId]
  );

  const handleStartGuardedExam = useCallback(async () => {
    if (!guardEnabled || !assignmentId || !studentId || startingSession) return;
    setStartingSession(true);
    setStartError('');
    setUnlockNotice('');

    try {
      // Pastikan pelanggaran tertunda dari sesi sebelumnya (jika ada) di-flush terlebih dahulu
      const existingPending = await readPendingViolationAsync(studentId, assignmentId);
      if (existingPending) {
        const preFlush = await flushPendingViolationAsync({
          uid: studentId,
          assignmentId,
          recordViolationFn: recordExamViolationMobile,
          latestDraftAnswers: existingPending.draftAnswers || canonicalAnswersRef.current,
        });
        if (!mountedRef.current) return;
        if (!preFlush.flushed) {
          setStartError(
            preFlush.error || 'Masih ada catatan pelanggaran tertunda yang gagal tersinkron. Periksa internet lalu coba lagi.'
          );
          setStartingSession(false);
          return;
        }
        if (preFlush.response) {
          applyServerSessionMeta(preFlush.response);
        }
      }

      const res = await startOrResumeExamSessionMobile(assignmentId, platformTag);
      if (!mountedRef.current) return;
      applyServerSessionMeta(res);

      if (!res.ok) {
        if (res.code === 'ALREADY_SUBMITTED') {
          await releaseAllProtections();
          setPhase('already_submitted');
          return;
        }
        if (res.code === 'SESSION_LOCKED') {
          setPhase('locked');
          return;
        }
        if (res.code === 'TIME_EXPIRED' || res.code === 'AUTO_SUBMITTED') {
          const localDraft = await readExamDraftAsync(studentId, assignmentId);
          const mergedDraft = {
            ...(res.session?.draft_answers && typeof res.session.draft_answers === 'object'
              ? res.session.draft_answers
              : {}),
            ...(localDraft && typeof localDraft === 'object' ? localDraft : {}),
          };
          canonicalAnswersRef.current = mergedDraft;
          setCanonicalAnswers(mergedDraft);
          await finalizeSubmission({
            autoSubmitted: true,
            autoReason: res.code === 'TIME_EXPIRED' ? 'time_expired' : 'violation_limit',
          });
          return;
        }
        setStartError(res.error || 'Tidak dapat memulai sesi Mode Ujian Aman. Periksa koneksi internet.');
        return;
      }

      // Gabungkan draft server & draft lokal ter-scope user
      const localDraft = await readExamDraftAsync(studentId, assignmentId);
      const serverDraft =
        res.session?.draft_answers && typeof res.session.draft_answers === 'object'
          ? res.session.draft_answers
          : {};
      const mergedDraft = { ...serverDraft, ...localDraft };
      canonicalAnswersRef.current = mergedDraft;
      setCanonicalAnswers(mergedDraft);

      // Aktifkan proteksi OS (Android FLAG_SECURE / iOS screen capture + iOS screenshot listener)
      allowExitRef.current = false;
      obRef.current?.setBlockingModal?.('exam_guard_active', true);
      monetizationRef.current?.setExamGuardActive?.(true);
      await screenCaptureRef.current?.enable?.({
        onIosScreenshot: () => {
          triggerViolationSync('ios_screenshot');
        },
      });

      if (!mountedRef.current) {
        await releaseAllProtections();
        return;
      }

      phaseRef.current = 'active';
      setPhase('active');
      violationGuardRef.current?.arm?.(Date.now());
      triggerHaptic('light');
    } finally {
      if (mountedRef.current) setStartingSession(false);
    }
  }, [
    applyServerSessionMeta,
    assignmentId,
    finalizeSubmission,
    guardEnabled,
    platformTag,
    releaseAllProtections,
    startingSession,
    studentId,
    triggerViolationSync,
  ]);

  const handleResumeAfterKick = useCallback(async () => {
    if (pendingSyncing) return;
    if (pendingUnsynced) {
      const retry = await flushPendingViolationAndSync();
      if (!retry.flushed || !mountedRef.current) return;
      if (phaseRef.current !== 'kicked') return;
    }

    setPendingSyncing(true);
    setPendingSyncError('');
    try {
      const res = await startOrResumeExamSessionMobile(assignmentId, platformTag);
      if (!mountedRef.current) return;
      applyServerSessionMeta(res);

      if (!res.ok) {
        if (res.code === 'SESSION_LOCKED') {
          setPhase('locked');
          return;
        }
        if (res.code === 'TIME_EXPIRED' || res.code === 'AUTO_SUBMITTED') {
          await finalizeSubmission({
            autoSubmitted: true,
            autoReason: res.code === 'TIME_EXPIRED' ? 'time_expired' : 'violation_limit',
          });
          return;
        }
        if (res.code === 'ALREADY_SUBMITTED') {
          await releaseAllProtections();
          setPhase('already_submitted');
          return;
        }
        setPendingSyncError(res.error || 'Gagal menyambung kembali ke server ujian. Coba lagi.');
        return;
      }

      phaseRef.current = 'active';
      setPhase('active');
      violationGuardRef.current?.resumeFromWarning?.(Date.now());
      triggerHaptic('selection');
    } finally {
      if (mountedRef.current) setPendingSyncing(false);
    }
  }, [
    applyServerSessionMeta,
    assignmentId,
    finalizeSubmission,
    flushPendingViolationAndSync,
    pendingSyncing,
    pendingUnsynced,
    platformTag,
    releaseAllProtections,
  ]);

  const handleCheckUnlockStatus = useCallback(async () => {
    if (checkingUnlock || !assignmentId) return;
    setCheckingUnlock(true);
    setUnlockNotice('');
    try {
      const res = await startOrResumeExamSessionMobile(assignmentId, platformTag);
      if (!mountedRef.current) return;
      applyServerSessionMeta(res);

      if (res.ok) {
        const localDraft = await readExamDraftAsync(studentId, assignmentId);
        const serverDraft =
          res.session?.draft_answers && typeof res.session.draft_answers === 'object'
            ? res.session.draft_answers
            : {};
        const merged = { ...serverDraft, ...localDraft };
        canonicalAnswersRef.current = merged;
        setCanonicalAnswers(merged);

        allowExitRef.current = false;
        obRef.current?.setBlockingModal?.('exam_guard_active', true);
        monetizationRef.current?.setExamGuardActive?.(true);
        await screenCaptureRef.current?.enable?.({
          onIosScreenshot: () => triggerViolationSync('ios_screenshot'),
        });
        if (!mountedRef.current) return;

        phaseRef.current = 'active';
        setPhase('active');
        violationGuardRef.current?.arm?.(Date.now());
        showToast?.('Kunci dibuka oleh guru. Ujian dilanjutkan.');
        return;
      }

      if (res.code === 'SESSION_LOCKED') {
        setUnlockNotice('Sesi ujian masih terkunci. Tunggu guru menekan tombol Buka Kunci di Portal Guru.');
      } else if (res.code === 'TIME_EXPIRED' || res.code === 'AUTO_SUBMITTED') {
        await finalizeSubmission({
          autoSubmitted: true,
          autoReason: res.code === 'TIME_EXPIRED' ? 'time_expired' : 'violation_limit',
        });
      } else if (res.code === 'ALREADY_SUBMITTED') {
        await releaseAllProtections();
        setPhase('already_submitted');
      } else {
        setUnlockNotice(res.error || 'Belum dapat memeriksa status kunci. Periksa internet lalu coba lagi.');
      }
    } finally {
      if (mountedRef.current) setCheckingUnlock(false);
    }
  }, [
    applyServerSessionMeta,
    assignmentId,
    checkingUnlock,
    finalizeSubmission,
    platformTag,
    releaseAllProtections,
    showToast,
    studentId,
    triggerViolationSync,
  ]);

  const handleExitScreen = useCallback(async () => {
    await releaseAllProtections();
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation?.navigate?.('MainTabs', { screen: 'Ruang' });
    }
  }, [navigation, releaseAllProtections]);

  const scheduleDraftSync = useCallback(
    (nextCanonical) => {
      if (!guardEnabled || !studentId || !assignmentId) return;
      writeExamDraftAsync(studentId, assignmentId, nextCanonical).catch(() => {});
      if (draftDebounceRef.current) clearTimeout(draftDebounceRef.current);
      draftDebounceRef.current = setTimeout(() => {
        if (!mountedRef.current || phaseRef.current !== 'active') return;
        saveExamGuardDraftMobile(assignmentId, canonicalAnswersRef.current).catch(() => {});
      }, 1500);
    },
    [assignmentId, guardEnabled, studentId]
  );

  const handleAnswerChange = useCallback(
    (planItem, nextDisplayAnswer) => {
      if (!planItem) return;
      const canonicalVal = mapDisplayAnswerToCanonical(planItem, nextDisplayAnswer);
      setCanonicalAnswers((prev) => {
        const next = { ...prev, [planItem.id]: canonicalVal };
        canonicalAnswersRef.current = next;
        scheduleDraftSync(next);
        return next;
      });
      triggerHaptic('selection');
    },
    [scheduleDraftSync]
  );

  // Mount / Unmount fail-safe cleanup: selalu lepaskan FLAG_SECURE & blokir onboarding saat unmount
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      releaseAllProtections().catch(() => {});
    };
  }, [releaseAllProtections]);

  // Countdown server (100% mengikuti server_now + clockOffsetMs; terus berjalan walau di-kick/locked)
  useEffect(() => {
    if (!guardEnabled) return undefined;
    if (phase !== 'active' && phase !== 'kicked' && phase !== 'locked') return undefined;
    if (!expiresAtRef.current) return undefined;

    const tick = () => {
      const sec = getRemainingSeconds(expiresAtRef.current, clockOffsetMsRef.current, Date.now());
      setRemainingSec(sec);
      if (sec <= 0 && (phaseRef.current === 'active' || phaseRef.current === 'kicked')) {
        finalizeSubmission({ autoSubmitted: true, autoReason: 'time_expired' }).catch(() => {});
      }
    };
    tick();
    const timerId = setInterval(tick, 1000);
    return () => clearInterval(timerId);
  }, [finalizeSubmission, guardEnabled, phase, sessionState?.expires_at]);

  // Sinkronisasi draft berkala setiap 25 detik selama ujian aktif
  useEffect(() => {
    if (!guardEnabled || phase !== 'active' || !assignmentId) return undefined;
    const syncId = setInterval(() => {
      saveExamGuardDraftMobile(assignmentId, canonicalAnswersRef.current).catch(() => {});
    }, 25000);
    return () => clearInterval(syncId);
  }, [assignmentId, guardEnabled, phase]);

  // Deteksi AppState (background / Android blur / iOS inactive shield) & flush pending saat kembali active
  useEffect(() => {
    if (!guardEnabled) return undefined;
    if (phase !== 'active' && phase !== 'kicked') return undefined;

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        setAppSwitcherShield(true);
        triggerViolationSync('app_background');
      } else if (nextState === 'inactive') {
        if (phaseRef.current === 'active') {
          setAppSwitcherShield(true);
        }
      } else if (nextState === 'active') {
        setAppSwitcherShield(false);
        if (phaseRef.current === 'kicked') {
          flushPendingViolationAndSync().catch(() => {});
        }
      }
    });

    let blurSub = null;
    if (Platform.OS === 'android') {
      try {
        blurSub = AppState.addEventListener('blur', () => {
          triggerViolationSync('app_blur');
        });
      } catch (e) {
        blurSub = null;
      }
    }

    return () => {
      try {
        appStateSub?.remove?.();
      } catch (e) {}
      try {
        blurSub?.remove?.();
      } catch (e) {}
    };
  }, [flushPendingViolationAndSync, guardEnabled, phase, triggerViolationSync]);

  // Deteksi Split-Screen & Floating Window (Dimensions + Keyboard guard)
  useEffect(() => {
    if (!guardEnabled || phase !== 'active') return undefined;

    const kbShowSub = Keyboard.addListener('keyboardDidShow', () => {
      keyboardVisibleRef.current = true;
    });
    const kbHideSub = Keyboard.addListener('keyboardDidHide', () => {
      keyboardVisibleRef.current = false;
    });

    const checkCurrentDims = (win, scr) => {
      const check = isSuspiciousMultiWindow(win, scr, {
        keyboardVisible: keyboardVisibleRef.current,
        isTablet,
      });
      if (check.suspicious) {
        triggerViolationSync('split_screen');
      }
    };

    const dimSub = Dimensions.addEventListener('change', ({ window, screen }) => {
      checkCurrentDims(window, screen);
    });

    // Tangkap pula jika siswa sudah masuk split-screen sebelum menekan Mulai Ujian Aman
    const initialCheckTimer = setTimeout(() => {
      if (!mountedRef.current || phaseRef.current !== 'active') return;
      try {
        checkCurrentDims(Dimensions.get('window'), Dimensions.get('screen'));
      } catch (e) {}
    }, 650);

    return () => {
      clearTimeout(initialCheckTimer);
      try {
        kbShowSub?.remove?.();
      } catch (e) {}
      try {
        kbHideSub?.remove?.();
      } catch (e) {}
      try {
        dimSub?.remove?.();
      } catch (e) {}
    };
  }, [guardEnabled, isTablet, phase, triggerViolationSync]);

  // Kunci tombol Back hardware & swipe-back navigasi saat ujian aman aktif atau sedang di-kick
  useEffect(() => {
    if (!guardEnabled) return undefined;
    const lockedBack = phase === 'active' || phase === 'kicked';
    if (!lockedBack) return undefined;

    const hwSub = BackHandler.addEventListener('hardwareBackPress', () => {
      showTransientBackNotice(
        'Tombol Kembali dikunci selama Mode Ujian Aman aktif. Kumpulkan ujian untuk selesai.'
      );
      return true;
    });

    const unsubBeforeRemove = navigation?.addListener?.('beforeRemove', (e) => {
      if (allowExitRef.current) return;
      e.preventDefault();
      showTransientBackNotice(
        'Navigasi keluar dikunci selama Mode Ujian Aman aktif.'
      );
    });

    return () => {
      try {
        hwSub?.remove?.();
      } catch (e) {}
      try {
        if (typeof unsubBeforeRemove === 'function') unsubBeforeRemove();
      } catch (e) {}
    };
  }, [guardEnabled, navigation, phase, showTransientBackNotice]);

  // Hitung jumlah soal terjawab secara kanonik
  const answeredCount = useMemo(
    () =>
      canonicalQuestions.reduce((acc, q, idx) => {
        const qId = String(q.id || `q-${idx + 1}`);
        return acc + (isQuestionAnsweredCanonical(q, canonicalAnswers[qId]) ? 1 : 0);
      }, 0),
    [canonicalAnswers, canonicalQuestions]
  );

  // Fallback jika params tugas kosong (ditempatkan SETELAH seluruh hook agar 100% patuh Rules of Hooks)
  if (!assignment) {
    return (
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.bg} />
        <View style={[styles.centerBox, { paddingHorizontal: spacing.screen }]}>
          <AppCard padding="comfortable" style={styles.stateCard}>
            <Ionicons name="alert-circle-outline" size={36} color={theme.warning} />
            <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
              Data tugas tidak ditemukan
            </Text>
            <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center' }]}>
              Kembali ke Ruang Kelas lalu pilih tugas yang ingin dikerjakan.
            </Text>
            <AppButton
              title="Kembali ke Ruang Kelas"
              variant="primary"
              fullWidth
              onPress={handleExitScreen}
            />
          </AppCard>
        </View>
      </View>
    );
  }

  const currentPlanItem = questionPlan[currentIdx] || null;
  const currentQuestion = currentPlanItem?.question || null;
  const currentDisplayAnswer = currentPlanItem
    ? mapCanonicalAnswerToDisplay(currentPlanItem, canonicalAnswers[currentPlanItem.id])
    : null;
  const isTimerLow = guardEnabled && remainingSec <= 180;
  const bottomPad = Math.max(insets.bottom, 16) + spacing.base;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <StatusBarShield backgroundColor={theme.surface} />

      {/* Header Layar Ujian */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={styles.headerBadgeRow}>
            {guardEnabled ? (
              <View
                style={[
                  styles.guardChip,
                  {
                    backgroundColor: theme.successSoft,
                    borderColor: theme.successBorder,
                  },
                ]}
              >
                <Ionicons name="shield-checkmark" size={12} color={theme.success} />
                <Text style={[styles.guardChipTxt, { color: theme.success }]}>Mode Ujian Aman</Text>
              </View>
            ) : (
              <Text style={[styles.kicker, { color: theme.accent }]}>TUGAS KELAS</Text>
            )}
            <Text numberOfLines={1} style={[styles.kickerMuted, { color: theme.muted }]}>
              {className}
            </Text>
          </View>
          <Text numberOfLines={1} style={[typography.h3, { color: theme.text, marginTop: 2 }]}>
            {assignment.title}
          </Text>
        </View>

        {guardEnabled && (phase === 'active' || phase === 'kicked' || phase === 'locked') ? (
          <View
            style={[
              styles.timerPill,
              {
                backgroundColor: isTimerLow ? theme.dangerSoft : theme.bgSoft,
                borderColor: isTimerLow ? theme.dangerBorder : theme.border,
              },
            ]}
          >
            <Ionicons
              name="time-outline"
              size={15}
              color={isTimerLow ? theme.danger : theme.text}
            />
            <Text
              style={[
                typography.label,
                typography.tabularNums,
                { color: isTimerLow ? theme.danger : theme.text, fontWeight: '800' },
              ]}
            >
              {formatTimer(remainingSec)}
            </Text>
          </View>
        ) : null}

        {!guardEnabled || phase === 'confirm' || phase === 'result' || phase === 'already_submitted' ? (
          <Pressable
            onPress={handleExitScreen}
            hitSlop={hitSlop.sm}
            accessibilityRole="button"
            accessibilityLabel="Tutup layar tugas"
            style={({ pressed }) => [
              styles.closeBtn,
              {
                backgroundColor: theme.bgSoft,
                borderColor: theme.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Ionicons name="close" size={20} color={theme.text} />
          </Pressable>
        ) : null}
      </View>

      {backNotice ? (
        <View
          style={[
            styles.inlineNoticeBar,
            { backgroundColor: theme.warningSoft, borderBottomColor: theme.warningBorder },
          ]}
        >
          <Ionicons name="lock-closed-outline" size={16} color={theme.warning} />
          <Text style={[typography.caption, { color: theme.warning, flex: 1, fontWeight: '700' }]}>
            {backNotice}
          </Text>
        </View>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 1: KONFIRMASI ATURAN MODE UJIAN AMAN                         */}
      {/* ================================================================= */}
      {phase === 'confirm' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollBody, centerWrapStyle, { paddingBottom: bottomPad }]}
        >
          <AppCard padding="comfortable" style={{ gap: spacing.base }}>
            <View style={styles.confirmHeroRow}>
              <View
                style={[
                  styles.shieldCircle,
                  { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                ]}
              >
                <Ionicons name="shield-checkmark" size={26} color={theme.success} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[typography.h2, { color: theme.text }]}>
                  Konfirmasi Mode Ujian Aman
                </Text>
                <Text style={[typography.bodySmall, { color: theme.textSecondary, marginTop: 2 }]}>
                  Baca aturan pengawasan berikut sebelum menekan Mulai Ujian Aman.
                </Text>
              </View>
            </View>

            <View style={styles.metaGrid}>
              <View style={[styles.metaTile, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <Text style={[typography.caption, { color: theme.muted }]}>Durasi Server</Text>
                <Text style={[typography.h3, typography.tabularNums, { color: theme.text }]}>
                  {durationMinutes} Menit
                </Text>
              </View>
              <View style={[styles.metaTile, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <Text style={[typography.caption, { color: theme.muted }]}>Jumlah Soal</Text>
                <Text style={[typography.h3, typography.tabularNums, { color: theme.text }]}>
                  {canonicalQuestions.length} Butir
                </Text>
              </View>
              <View style={[styles.metaTile, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <Text style={[typography.caption, { color: theme.muted }]}>Batas Keluar</Text>
                <Text style={[typography.h3, typography.tabularNums, { color: theme.warning }]}>
                  Maks {cfg.maxViolations}x
                </Text>
              </View>
              <View style={[styles.metaTile, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <Text style={[typography.caption, { color: theme.muted }]}>Batas Tercapai</Text>
                <Text style={[typography.label, { color: theme.danger, fontWeight: '800' }]}>
                  {cfg.lockAction === 'auto_submit' ? 'Auto-Submit' : 'Kunci (Izin Guru)'}
                </Text>
              </View>
            </View>

            <View style={[styles.rulesBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
              <Text style={[typography.label, { color: theme.text, marginBottom: 6 }]}>
                Aturan Pengawasan Aplikasi Native
              </Text>
              {[
                'Layar dilindungi proteksi OS (anti-screenshot, anti-rekam layar, dan pratinjau Recent Apps gelap).',
                'Dilarang menekan Home, membuka Recent Apps, berpindah aplikasi, atau memakai mode split-screen.',
                'Jika keluar layar, soal langsung disembunyikan, pelanggaran dicatat ke server, dan timer server tetap berjalan.',
                cfg.shuffleQuestions || cfg.shuffleOptions
                  ? 'Urutan soal atau opsi jawaban diacak otomatis khusus untuk akunmu.'
                  : 'Jawaban sementara tersimpan otomatis agar aman jika koneksi terganggu.',
              ].map((line, i) => (
                <View key={i} style={styles.ruleItem}>
                  <Ionicons name="checkmark-circle" size={16} color={theme.success} style={{ marginTop: 2 }} />
                  <Text style={[typography.bodySmall, { color: theme.textSecondary, flex: 1 }]}>
                    {line}
                  </Text>
                </View>
              ))}
            </View>

            {cfg.requireApp ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.infoSoft, borderColor: theme.infoBorder },
                ]}
              >
                <Ionicons name="phone-portrait-outline" size={17} color={theme.o2SkyText} />
                <Text style={[typography.caption, { color: theme.o2SkyText, flex: 1, fontWeight: '700' }]}>
                  Tugas ini mewajibkan aplikasi EkoPuncak. Perangkat native kamu sudah memenuhi syarat.
                </Text>
              </View>
            ) : null}

            {startError ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                ]}
              >
                <Ionicons name="alert-circle" size={17} color={theme.danger} />
                <Text style={[typography.caption, { color: theme.danger, flex: 1, fontWeight: '700' }]}>
                  {startError}
                </Text>
              </View>
            ) : null}

            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              <AppButton
                title={startingSession ? 'Menyiapkan Sesi Aman...' : 'Mulai Ujian Aman'}
                variant="primary"
                leftIcon="shield-checkmark-outline"
                fullWidth
                loading={startingSession}
                disabled={startingSession || canonicalQuestions.length === 0}
                onPress={handleStartGuardedExam}
              />
              <AppButton
                title="Kembali"
                variant="secondary"
                fullWidth
                disabled={startingSession}
                onPress={handleExitScreen}
              />
            </View>
          </AppCard>
        </ScrollView>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 2: PENGERJAAN SOAL AKTIF (TERSEMBUNYI JIKA KICKED / SHIELD)  */}
      {/* ================================================================= */}
      {phase === 'active' ? (
        <View style={{ flex: 1 }}>
          {guardEnabled ? <WatermarkLayer label={watermarkLabel} isDark={isDark} /> : null}

          {appSwitcherShield && guardEnabled ? (
            <View style={[styles.privacyCurtain, { backgroundColor: theme.bg }]}>
              <Ionicons name="shield-checkmark" size={44} color={theme.accent} />
              <Text style={[typography.h2, { color: theme.text, marginTop: spacing.md }]}>
                Layar Ujian Dilindungi
              </Text>
              <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center', marginTop: 4 }]}>
                Soal disembunyikan sementara saat aplikasi tidak berada di fokus utama.
              </Text>
            </View>
          ) : !currentQuestion ? (
            <View style={[styles.centerBox, { paddingHorizontal: spacing.screen }]}>
              <AppCard padding="comfortable" style={styles.stateCard}>
                <Text style={[typography.body, { color: theme.textSecondary, textAlign: 'center' }]}>
                  Tugas ini belum memiliki butir soal yang dapat dikerjakan.
                </Text>
                <AppButton title="Kembali" variant="secondary" fullWidth onPress={handleExitScreen} />
              </AppCard>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.scrollBody, centerWrapStyle, { paddingBottom: bottomPad }]}
            >
              {/* Bar Status Progress & Pelanggaran */}
              <View style={styles.progressBarRow}>
                <Text style={[typography.caption, typography.tabularNums, { color: theme.textSecondary, fontWeight: '700' }]}>
                  Soal {currentIdx + 1} dari {questionPlan.length} · Terjawab {answeredCount}/{questionPlan.length}
                </Text>
                {guardEnabled ? (
                  <View
                    style={[
                      styles.smallStatusPill,
                      {
                        backgroundColor: violationCount > 0 ? theme.warningSoft : theme.successSoft,
                        borderColor: violationCount > 0 ? theme.warningBorder : theme.successBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.smallStatusTxt,
                        typography.tabularNums,
                        { color: violationCount > 0 ? theme.warning : theme.success },
                      ]}
                    >
                      Keluar {violationCount}/{effectiveMax}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Navigasi Nomor Soal Horizontal */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
              >
                {questionPlan.map((item, di) => {
                  const isCur = di === currentIdx;
                  const isAns = isQuestionAnsweredCanonical(item.question, canonicalAnswers[item.id]);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        setCurrentIdx(di);
                        triggerHaptic('selection');
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`Soal nomor ${di + 1}${isAns ? ', sudah dijawab' : ''}`}
                      style={[
                        styles.qNumPill,
                        {
                          backgroundColor: isCur
                            ? theme.accent
                            : isAns
                              ? theme.successSoft
                              : theme.surface,
                          borderColor: isCur
                            ? theme.accent
                            : isAns
                              ? theme.successBorder
                              : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.caption,
                          typography.tabularNums,
                          {
                            fontWeight: '800',
                            color: isCur
                              ? theme.onAccent
                              : isAns
                                ? theme.success
                                : theme.textSecondary,
                          },
                        ]}
                      >
                        {di + 1}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Kartu Teks Soal */}
              <View
                style={[
                  styles.questionCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                  cardShadow,
                ]}
              >
                <View style={styles.qTypeRow}>
                  <View style={[styles.qTypeBadge, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                    <Text style={[styles.qTypeTxt, { color: theme.textSecondary }]}>
                      {currentPlanItem.canonicalType === 'true_false_table'
                        ? 'Tabel Benar / Salah'
                        : currentPlanItem.canonicalType === 'multi_select'
                          ? 'Pilihan Ganda Kompleks (Pilih lebih dari satu)'
                          : 'Pilihan Ganda'}
                    </Text>
                  </View>
                </View>

                <Text
                  selectable={!guardEnabled}
                  style={[typography.body, { color: theme.text, fontWeight: '600', marginTop: 8 }]}
                >
                  {currentQuestion.question_text || currentQuestion.prompt || currentQuestion.q || ''}
                </Text>
              </View>

              {/* Area Opsi / Pernyataan Jawaban */}
              {currentPlanItem.canonicalType === 'true_false_table' ? (
                <View style={{ gap: spacing.md }}>
                  {currentPlanItem.displayStatements.map((st, di) => {
                    const pickedVal =
                      currentDisplayAnswer && typeof currentDisplayAnswer === 'object'
                        ? currentDisplayAnswer[String(di)]
                        : undefined;
                    return (
                      <View
                        key={di}
                        style={[
                          styles.tfCard,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                          cardShadow,
                        ]}
                      >
                        <Text
                          selectable={!guardEnabled}
                          style={[typography.bodySmall, { color: theme.text, fontWeight: '600' }]}
                        >
                          {di + 1}. {st.text}
                        </Text>
                        <View style={styles.tfBtnRow}>
                          {[
                            { val: true, label: 'Benar' },
                            { val: false, label: 'Salah' },
                          ].map((optBtn) => {
                            const selected = pickedVal === optBtn.val;
                            return (
                              <Pressable
                                key={optBtn.label}
                                onPress={() => {
                                  const nextMap = {
                                    ...(currentDisplayAnswer && typeof currentDisplayAnswer === 'object'
                                      ? currentDisplayAnswer
                                      : {}),
                                    [String(di)]: optBtn.val,
                                  };
                                  handleAnswerChange(currentPlanItem, nextMap);
                                }}
                                accessibilityRole="button"
                                accessibilityState={{ selected }}
                                style={[
                                  styles.tfChoiceBtn,
                                  {
                                    backgroundColor: selected ? theme.accent : theme.bgSoft,
                                    borderColor: selected ? theme.accent : theme.border,
                                  },
                                ]}
                              >
                                <Text
                                  selectable={false}
                                  style={[
                                    typography.label,
                                    {
                                      fontWeight: '800',
                                      color: selected ? theme.onAccent : theme.text,
                                    },
                                  ]}
                                >
                                  {optBtn.label}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : currentPlanItem.canonicalType === 'multi_select' ? (
                <View style={{ gap: spacing.sm }}>
                  {currentPlanItem.displayOptions.map((optText, di) => {
                    const selectedArr = Array.isArray(currentDisplayAnswer) ? currentDisplayAnswer : [];
                    const selected = selectedArr.includes(di);
                    return (
                      <Pressable
                        key={di}
                        onPress={() => {
                          const nextArr = selected
                            ? selectedArr.filter((x) => x !== di)
                            : [...selectedArr, di].sort((a, b) => a - b);
                          handleAnswerChange(currentPlanItem, nextArr);
                        }}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: selected }}
                        style={[
                          styles.optionBtn,
                          {
                            backgroundColor: selected ? theme.successSoft : theme.surface,
                            borderColor: selected ? theme.accent : theme.border,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.checkboxBox,
                            {
                              backgroundColor: selected ? theme.accent : 'transparent',
                              borderColor: selected ? theme.accent : theme.borderStrong,
                            },
                          ]}
                        >
                          {selected ? <Ionicons name="checkmark" size={15} color={theme.onAccent} /> : null}
                        </View>
                        <Text
                          selectable={false}
                          style={[styles.optionLetter, { color: theme.accent }]}
                        >
                          {OPTION_LETTERS[di] || String(di + 1)}.
                        </Text>
                        <Text
                          selectable={!guardEnabled}
                          style={[typography.bodySmall, { flex: 1, color: theme.text, fontWeight: '600' }]}
                        >
                          {String(optText || '')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : (
                <View style={{ gap: spacing.sm }}>
                  {currentPlanItem.displayOptions.map((optText, di) => {
                    const selected = currentDisplayAnswer === di;
                    return (
                      <Pressable
                        key={di}
                        onPress={() => handleAnswerChange(currentPlanItem, di)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                        style={[
                          styles.optionBtn,
                          {
                            backgroundColor: selected ? theme.successSoft : theme.surface,
                            borderColor: selected ? theme.accent : theme.border,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.optionLetterCircle,
                            {
                              backgroundColor: selected ? theme.accent : theme.bgSoft,
                              borderColor: selected ? theme.accent : theme.border,
                            },
                          ]}
                        >
                          <Text
                            selectable={false}
                            style={[
                              styles.optionLetterTxt,
                              { color: selected ? theme.onAccent : theme.text },
                            ]}
                          >
                            {OPTION_LETTERS[di] || String(di + 1)}
                          </Text>
                        </View>
                        <Text
                          selectable={!guardEnabled}
                          style={[typography.bodySmall, { flex: 1, color: theme.text, fontWeight: '600' }]}
                        >
                          {String(optText || '')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {/* Tombol Navigasi Soal & Kumpulkan */}
              <View style={styles.footerNavRow}>
                <AppButton
                  title="Sebelumnya"
                  variant="secondary"
                  leftIcon="arrow-back"
                  disabled={currentIdx === 0 || submitting}
                  onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  style={{ flex: 1 }}
                  fullWidth
                />
                {currentIdx < questionPlan.length - 1 ? (
                  <AppButton
                    title="Selanjutnya"
                    variant="primary"
                    rightIcon="arrow-forward"
                    disabled={submitting}
                    onPress={() => setCurrentIdx((i) => Math.min(questionPlan.length - 1, i + 1))}
                    style={{ flex: 1 }}
                    fullWidth
                  />
                ) : (
                  <AppButton
                    title={submitting ? 'Menyimpan...' : 'Kumpulkan'}
                    variant="primary"
                    leftIcon="checkmark-done-outline"
                    loading={submitting}
                    disabled={submitting}
                    onPress={() => {
                      if (guardEnabled) {
                        setConfirmSubmitOpen(true);
                      } else {
                        finalizeSubmission({ autoSubmitted: false });
                      }
                    }}
                    style={{ flex: 1 }}
                    fullWidth
                  />
                )}
              </View>
            </ScrollView>
          )}

          {/* Overlay Konfirmasi Kumpul In-Tree (BUKAN <Modal> agar FLAG_SECURE tetap utuh) */}
          {confirmSubmitOpen ? (
            <View style={[styles.inTreeScrim, { backgroundColor: theme.scrim }]}>
              <AppCard padding="comfortable" style={styles.overlayDialogCard}>
                <View
                  style={[
                    styles.shieldCircle,
                    { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
                  ]}
                >
                  <Ionicons name="checkmark-done-outline" size={26} color={theme.success} />
                </View>
                <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
                  Kumpulkan Ujian Sekarang?
                </Text>
                <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center' }]}>
                  Kamu sudah menjawab {answeredCount} dari {questionPlan.length} soal. Setelah dikumpulkan, jawaban tidak dapat diubah lagi.
                </Text>
                <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xs }}>
                  <AppButton
                    title={submitting ? 'Mengumpulkan...' : 'Ya, Kumpulkan Ujian'}
                    variant="primary"
                    fullWidth
                    loading={submitting}
                    disabled={submitting}
                    onPress={() => finalizeSubmission({ autoSubmitted: false })}
                  />
                  <AppButton
                    title="Kembali Cek Jawaban"
                    variant="secondary"
                    fullWidth
                    disabled={submitting}
                    onPress={() => setConfirmSubmitOpen(false)}
                  />
                </View>
              </AppCard>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 3: DIALOG PERINGATAN KICKED ALA GO EXPERT (IN-TREE, NO MODAL)*/}
      {/* ================================================================= */}
      {phase === 'kicked' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.centerScrollBody, centerWrapStyle, { paddingBottom: bottomPad }]}
        >
          <AppCard padding="comfortable" style={styles.stateCard}>
            <View
              style={[
                styles.shieldCircle,
                { backgroundColor: theme.warningSoft, borderColor: theme.warningBorder },
              ]}
            >
              <Ionicons name="warning-outline" size={28} color={theme.warning} />
            </View>

            <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
              Kamu dikeluarkan dari soal secara otomatis karena meninggalkan layar ujian.
            </Text>

            <View style={[styles.detailPillBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
              <Text style={[typography.caption, { color: theme.muted }]}>Alasan terdeteksi</Text>
              <Text style={[typography.label, { color: theme.text, marginTop: 2 }]}>
                {formatViolationReason(kickedReason)}
              </Text>
            </View>

            <View style={styles.metaGrid}>
              <View style={[styles.metaTile, { backgroundColor: theme.warningSoft, borderColor: theme.warningBorder }]}>
                <Text style={[typography.caption, { color: theme.warning }]}>Sisa Kesempatan</Text>
                <Text style={[typography.h2, typography.tabularNums, { color: theme.warning }]}>
                  {remainingViolations}x lagi
                </Text>
              </View>
              <View style={[styles.metaTile, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                <Text style={[typography.caption, { color: theme.muted }]}>Sisa Waktu Server</Text>
                <Text
                  style={[
                    typography.h2,
                    typography.tabularNums,
                    { color: isTimerLow ? theme.danger : theme.text },
                  ]}
                >
                  {formatTimer(remainingSec)}
                </Text>
              </View>
            </View>

            {pendingSyncing ? (
              <View style={styles.syncRow}>
                <ActivityIndicator size="small" color={theme.accent} />
                <Text style={[typography.caption, { color: theme.textSecondary }]}>
                  Menyinkronkan catatan pelanggaran ke server...
                </Text>
              </View>
            ) : pendingUnsynced ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                ]}
              >
                <Ionicons name="cloud-offline-outline" size={18} color={theme.danger} />
                <Text style={[typography.caption, { color: theme.danger, flex: 1, fontWeight: '700' }]}>
                  {pendingSyncError || 'Koneksi terputus saat keluar layar. Aktifkan internet lalu sinkronkan sebelum melanjutkan.'}
                </Text>
              </View>
            ) : (
              <Text style={[typography.caption, { color: theme.textSecondary, textAlign: 'center' }]}>
                Jawaban sementaramu tetap aman. Waktu server terus berjalan selama peringatan ini tampil.
              </Text>
            )}

            <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xs }}>
              {pendingUnsynced ? (
                <AppButton
                  title={pendingSyncing ? 'Menyinkronkan...' : 'Sinkronkan Ulang ke Server'}
                  variant="primary"
                  leftIcon="sync-outline"
                  fullWidth
                  loading={pendingSyncing}
                  disabled={pendingSyncing}
                  onPress={flushPendingViolationAndSync}
                />
              ) : (
                <AppButton
                  title={pendingSyncing ? 'Menyambung...' : 'Lanjutkan Ujian'}
                  variant="primary"
                  leftIcon="play-outline"
                  fullWidth
                  loading={pendingSyncing}
                  disabled={pendingSyncing || pendingUnsynced}
                  onPress={handleResumeAfterKick}
                />
              )}
            </View>
          </AppCard>
        </ScrollView>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 4: LAYAR TERKUNCI (MENUNGGU BUKA KUNCI GURU)                 */}
      {/* ================================================================= */}
      {phase === 'locked' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.centerScrollBody, centerWrapStyle, { paddingBottom: bottomPad }]}
        >
          <AppCard padding="comfortable" style={styles.stateCard}>
            <View
              style={[
                styles.shieldCircle,
                { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
              ]}
            >
              <Ionicons name="lock-closed" size={28} color={theme.danger} />
            </View>

            <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
              Sesi Ujian Terkunci
            </Text>
            <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center' }]}>
              Kamu telah mencapai batas keluar layar ({violationCount}/{effectiveMax} kali). Hubungi guru untuk meminta izin Buka Kunci dari Portal Guru.
            </Text>

            <View style={[styles.detailPillBox, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
              <Text style={[typography.caption, { color: theme.muted }]}>Sisa Waktu Server</Text>
              <Text
                style={[
                  typography.h2,
                  typography.tabularNums,
                  { color: isTimerLow ? theme.danger : theme.text, marginTop: 2 },
                ]}
              >
                {formatTimer(remainingSec)}
              </Text>
            </View>

            {unlockNotice ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.warningSoft, borderColor: theme.warningBorder },
                ]}
              >
                <Ionicons name="information-circle-outline" size={18} color={theme.warning} />
                <Text style={[typography.caption, { color: theme.warning, flex: 1, fontWeight: '700' }]}>
                  {unlockNotice}
                </Text>
              </View>
            ) : null}

            <View style={{ width: '100%', gap: spacing.sm, marginTop: spacing.xs }}>
              <AppButton
                title={checkingUnlock ? 'Memeriksa Status...' : 'Cek Status Buka Kunci'}
                variant="primary"
                leftIcon="key-outline"
                fullWidth
                loading={checkingUnlock}
                disabled={checkingUnlock}
                onPress={handleCheckUnlockStatus}
              />
              <AppButton
                title="Keluar ke Ruang Kelas"
                variant="secondary"
                fullWidth
                disabled={checkingUnlock}
                onPress={handleExitScreen}
              />
            </View>
          </AppCard>
        </ScrollView>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 5: SUDAH DIKUMPULKAN SEBELUMNYA                              */}
      {/* ================================================================= */}
      {phase === 'already_submitted' ? (
        <View style={[styles.centerBox, { paddingHorizontal: spacing.screen }]}>
          <AppCard padding="comfortable" style={styles.stateCard}>
            <View
              style={[
                styles.shieldCircle,
                { backgroundColor: theme.successSoft, borderColor: theme.successBorder },
              ]}
            >
              <Ionicons name="checkmark-circle" size={28} color={theme.success} />
            </View>
            <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
              Ujian Sudah Dikumpulkan
            </Text>
            <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center' }]}>
              Nilai ujian aman ini sudah tercatat di server guru dan tidak dapat dikerjakan ulang.
            </Text>
            <AppButton
              title="Kembali ke Ruang Kelas"
              variant="primary"
              fullWidth
              onPress={handleExitScreen}
            />
          </AppCard>
        </View>
      ) : null}

      {/* ================================================================= */}
      {/* FASE 6: HASIL SKOR AKHIR                                          */}
      {/* ================================================================= */}
      {phase === 'result' && result ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.centerScrollBody, centerWrapStyle, { paddingBottom: bottomPad }]}
        >
          <AppCard padding="comfortable" style={styles.stateCard}>
            {result.autoSubmitted ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.warningSoft, borderColor: theme.warningBorder },
                ]}
              >
                <Ionicons name="timer-outline" size={17} color={theme.warning} />
                <Text style={[typography.caption, { color: theme.warning, flex: 1, fontWeight: '700' }]}>
                  {result.autoReason === 'time_expired'
                    ? 'Waktu server telah habis. Jawaban tersimpan dikumpulkan secara otomatis.'
                    : 'Batas keluar layar tercapai. Jawaban tersimpan dikumpulkan otomatis oleh Mode Ujian Aman.'}
                </Text>
              </View>
            ) : null}

            <Text
              style={[
                styles.bigScore,
                typography.tabularNums,
                { color: result.passed ? theme.success : theme.danger },
              ]}
            >
              {result.score}
            </Text>
            <Text style={[typography.h2, { color: theme.text, textAlign: 'center' }]}>
              {result.passed ? 'Tuntas (Memenuhi KKTP)' : 'Belum Mencapai KKTP'}
            </Text>
            <Text style={[typography.bodySmall, { color: theme.textSecondary, textAlign: 'center' }]}>
              Benar {result.correct} dari {result.total} soal · KKTP {kktpScore}
            </Text>

            {result.saveError ? (
              <View
                style={[
                  styles.infoStrip,
                  { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
                ]}
              >
                <Ionicons name="alert-circle" size={17} color={theme.danger} />
                <Text style={[typography.caption, { color: theme.danger, flex: 1 }]}>
                  Catatan penyimpanan: {result.saveError}
                </Text>
              </View>
            ) : null}

            <AppButton
              title="Kembali ke Ruang Kelas"
              variant="primary"
              fullWidth
              onPress={handleExitScreen}
            />
          </AppCard>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  guardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  guardChipTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  kickerMuted: {
    fontSize: 11.5,
    fontWeight: '600',
    flexShrink: 1,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    minHeight: 36,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  closeBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.inner,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineNoticeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  scrollBody: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.base,
    gap: spacing.md,
  },
  centerScrollBody: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.lg,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stateCard: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.md,
  },
  confirmHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  shieldCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.inner,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaTile: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 2,
  },
  rulesBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 8,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  infoStrip: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: spacing.md,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  progressBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  smallStatusPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  smallStatusTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  qNumPill: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 10,
    borderRadius: radius.badge,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.base,
  },
  qTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qTypeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.chip,
    borderWidth: 1,
  },
  qTypeTxt: {
    fontSize: 11,
    fontWeight: '700',
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1.5,
  },
  optionLetterCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  optionLetter: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tfCard: {
    borderRadius: radius.inner,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  tfBtnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tfChoiceBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: radius.badge,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerNavRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  detailPillBox: {
    width: '100%',
    padding: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
    alignItems: 'center',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bigScore: {
    fontSize: 48,
    fontWeight: '900',
  },
  inTreeScrim: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.screen,
    zIndex: 40,
  },
  overlayDialogCard: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
    gap: spacing.md,
  },
  privacyCurtain: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    zIndex: 30,
  },
  watermarkLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-around',
    overflow: 'hidden',
    zIndex: 1,
  },
  watermarkRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    transform: [{ rotate: '-24deg' }],
  },
  watermarkTxt: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});
