// Root coordinator for the deadlock-free post-lesson Duolingo-style WidgetPinPromptModal.
// Waits for AsyncStorage hydration + real Android AppWidgetManager pinned check + all blocking
// overlays (MountainScreen, QuestionBankScreen, StreakCelebrationModal, MonetizationModals,
// Exam Guard, AdMob flows) before opening via scheduleAfterInteractions(..., 400).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useSyncState } from '../context/SyncStateContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import {
  getWidgetPromptMeta,
  saveWidgetPromptMeta,
} from '../widgets/widgetStorage';
import { checkAnyWidgetPinned } from '../widgets/widgetNativeBridge';
import { shouldShowPostLessonWidgetPrompt } from '../utils/widgetAssetHelpers';
import { WidgetPinPromptModal } from './WidgetShowcase';

export default function WidgetPromptHost({
  isMainSessionReady = false,
  hasRootModalOpen = false,
  streakCelebratedEventId = null,
}) {
  const { state, booting, cloudHydrated, lastLessonCompletion } = useSyncState();
  const ob = useOnboarding();
  const monetization = useMonetization();

  const uid = String(state?.user?.id || '').trim();
  const role = String(state?.user?.role || 'student').trim().toLowerCase();
  const isTeacher = role === 'teacher';
  const isLoggedIn = Boolean(
    Platform.OS === 'android' &&
      isMainSessionReady &&
      uid &&
      !booting &&
      cloudHydrated &&
      !isTeacher
  );

  const [hydratedUid, setHydratedUid] = useState('');
  const [isWidgetPinned, setIsWidgetPinned] = useState(false);
  const [lastDismissedAtMs, setLastDismissedAtMs] = useState(null);
  const [lastHandledLessonEventId, setLastHandledLessonEventId] = useState(null);
  const [promptVisible, setPromptVisible] = useState(false);

  const handledEventByUidRef = useRef(new Map());
  const pendingTimerRef = useRef(null);

  // Hydrate persisted prompt metadata + real native AppWidgetManager pinned status per user
  useEffect(() => {
    try {
      pendingTimerRef.current?.cancel?.();
    } catch (e) {}
    pendingTimerRef.current = null;
    setPromptVisible(false);
    setHydratedUid('');
    setIsWidgetPinned(false);
    setLastDismissedAtMs(null);
    setLastHandledLessonEventId(null);

    if (!uid || isTeacher || Platform.OS !== 'android') {
      return undefined;
    }

    let cancelled = false;
    (async () => {
      let meta = {
        pinned: false,
        lastDismissedAtMs: null,
        lastHandledLessonEventId: null,
      };
      let nativePinned = false;
      try {
        const [storedMeta, nativeCheck] = await Promise.all([
          getWidgetPromptMeta(uid),
          checkAnyWidgetPinned(700),
        ]);
        if (storedMeta) meta = storedMeta;
        if (nativeCheck && nativeCheck.supported) {
          nativePinned = Boolean(nativeCheck.pinned);
          if (nativePinned !== Boolean(meta.pinned)) {
            saveWidgetPromptMeta({ pinned: nativePinned }, uid).catch(() => {});
          }
        } else {
          nativePinned = Boolean(meta.pinned);
        }
      } catch (e) {}

      if (cancelled) return;
      setIsWidgetPinned(nativePinned);
      setLastDismissedAtMs(meta.lastDismissedAtMs ?? null);
      setLastHandledLessonEventId(meta.lastHandledLessonEventId ?? null);
      setHydratedUid(uid);
    })();

    return () => {
      cancelled = true;
    };
  }, [uid, isTeacher]);

  // Re-check native pinned status whenever returning to foreground (e.g. after manual HyperOS pin)
  useEffect(() => {
    if (!uid || isTeacher || Platform.OS !== 'android') return undefined;
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active') return;
      checkAnyWidgetPinned(600)
        .then((res) => {
          if (res && res.supported) {
            setIsWidgetPinned(Boolean(res.pinned));
            saveWidgetPromptMeta({ pinned: Boolean(res.pinned) }, uid).catch(() => {});
          }
        })
        .catch(() => {});
    });
    return () => {
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, [uid, isTeacher]);

  const hasHydratedPromptState = Boolean(uid && hydratedUid === uid);
  const completedLessonEventId = lastLessonCompletion?.id || null;
  const streakCount = Math.max(0, Math.floor(Number(state?.user?.streak) || 0));
  const streakCelebrationShownForThisCompletion = Boolean(
    completedLessonEventId &&
      streakCelebratedEventId &&
      streakCelebratedEventId === completedLessonEventId
  );

  const examGuardActive = Boolean(ob?.examGuardActive || monetization?.examGuardActive);
  const hasOtherRegisteredBlockingModal = useMemo(() => {
    const map = ob?.blockingModalsMap;
    if (!map || typeof map !== 'object') return false;
    return Object.entries(map).some(
      ([key, active]) => key !== 'widget_pin_prompt' && Boolean(active)
    );
  }, [ob?.blockingModalsMap]);

  const hasActiveBlockingModal = Boolean(
    hasRootModalOpen ||
      hasOtherRegisteredBlockingModal ||
      ob?.setupModalOpen ||
      ob?.tourModalOpen ||
      ob?.guideModalOpen ||
      ob?.spotlightPending ||
      Boolean(monetization?.activeModal) ||
      Boolean(
        monetization?.isAdFlowActive ||
          monetization?.isRewardedLoading ||
          monetization?.isPurchasing ||
          monetization?.isRestoring
      ) ||
      promptVisible
  );

  // Immediately close if Exam Guard activates
  useEffect(() => {
    if (examGuardActive && promptVisible) {
      setPromptVisible(false);
    }
  }, [examGuardActive, promptVisible]);

  // Register widget prompt modal in global blocking map while open
  const setBlockingModal = ob?.setBlockingModal;
  useEffect(() => {
    setBlockingModal?.('widget_pin_prompt', promptVisible);
    return () => {
      setBlockingModal?.('widget_pin_prompt', false);
    };
  }, [promptVisible, setBlockingModal]);

  const gateSnapshot = {
    uid,
    isLoggedIn,
    hasHydratedPromptState,
    completedLessonEventId,
    lastHandledLessonEventId,
    streakCelebrationShownForThisCompletion,
    streakCount,
    isWidgetPinned,
    lastDismissedAtMs,
    examGuardActive,
    hasActiveBlockingModal,
  };
  const latestGateRef = useRef(gateSnapshot);
  latestGateRef.current = gateSnapshot;

  // Retire Day-1 lesson event cleanly once StreakCelebrationModal closes (so Day 1 stays calm)
  useEffect(() => {
    if (
      isLoggedIn &&
      hasHydratedPromptState &&
      completedLessonEventId &&
      completedLessonEventId !== lastHandledLessonEventId &&
      streakCelebrationShownForThisCompletion &&
      streakCount <= 1 &&
      !hasActiveBlockingModal
    ) {
      handledEventByUidRef.current.set(uid, completedLessonEventId);
      setLastHandledLessonEventId(completedLessonEventId);
      saveWidgetPromptMeta({ lastHandledLessonEventId: completedLessonEventId }, uid).catch(() => {});
    }
  }, [
    uid,
    isLoggedIn,
    hasHydratedPromptState,
    completedLessonEventId,
    lastHandledLessonEventId,
    streakCelebrationShownForThisCompletion,
    streakCount,
    hasActiveBlockingModal,
  ]);

  useEffect(() => {
    const alreadyHandledInMem = Boolean(
      uid &&
        completedLessonEventId &&
        handledEventByUidRef.current.get(uid) === completedLessonEventId
    );

    const eligible =
      !alreadyHandledInMem &&
      shouldShowPostLessonWidgetPrompt({
        isLoggedIn,
        hasHydratedPromptState,
        completedLessonEventId,
        lastHandledLessonEventId,
        streakCelebrationShownForThisCompletion,
        streakCount,
        isWidgetPinned,
        lastDismissedAtMs,
        nowMs: Date.now(),
        cooldownDays: 7,
        examGuardActive,
        hasActiveBlockingModal,
      });

    if (!eligible) {
      try {
        pendingTimerRef.current?.cancel?.();
      } catch (e) {}
      pendingTimerRef.current = null;
      return undefined;
    }

    let cancelled = false;
    pendingTimerRef.current = scheduleAfterInteractions(() => {
      pendingTimerRef.current = null;
      if (cancelled) return;
      const latest = latestGateRef.current;
      if (!latest.uid || latest.uid !== uid || !latest.completedLessonEventId) return;
      if (handledEventByUidRef.current.get(latest.uid) === latest.completedLessonEventId) return;

      const stillEligible = shouldShowPostLessonWidgetPrompt({
        isLoggedIn: latest.isLoggedIn,
        hasHydratedPromptState: latest.hasHydratedPromptState,
        completedLessonEventId: latest.completedLessonEventId,
        lastHandledLessonEventId: latest.lastHandledLessonEventId,
        streakCelebrationShownForThisCompletion: latest.streakCelebrationShownForThisCompletion,
        streakCount: latest.streakCount,
        isWidgetPinned: latest.isWidgetPinned,
        lastDismissedAtMs: latest.lastDismissedAtMs,
        nowMs: Date.now(),
        cooldownDays: 7,
        examGuardActive: latest.examGuardActive,
        hasActiveBlockingModal: latest.hasActiveBlockingModal,
      });
      if (!stillEligible) return;

      handledEventByUidRef.current.set(latest.uid, latest.completedLessonEventId);
      setLastHandledLessonEventId(latest.completedLessonEventId);
      saveWidgetPromptMeta(
        { lastHandledLessonEventId: latest.completedLessonEventId },
        latest.uid
      ).catch(() => {});
      setPromptVisible(true);
    }, 400);

    return () => {
      cancelled = true;
      try {
        pendingTimerRef.current?.cancel?.();
      } catch (e) {}
      pendingTimerRef.current = null;
    };
  }, [
    uid,
    isLoggedIn,
    hasHydratedPromptState,
    completedLessonEventId,
    lastHandledLessonEventId,
    streakCelebrationShownForThisCompletion,
    streakCount,
    isWidgetPinned,
    lastDismissedAtMs,
    examGuardActive,
    hasActiveBlockingModal,
  ]);

  const handleClose = useCallback(() => {
    setPromptVisible(false);
  }, []);

  const handlePinned = useCallback(() => {
    setIsWidgetPinned(true);
  }, []);

  const handleDismissLater = useCallback((dismissedAtMs) => {
    setLastDismissedAtMs(dismissedAtMs);
  }, []);

  if (!promptVisible || examGuardActive) {
    return null;
  }

  return (
    <WidgetPinPromptModal
      visible={promptVisible}
      onClose={handleClose}
      onPinned={handlePinned}
      onDismissLater={handleDismissLater}
    />
  );
}
