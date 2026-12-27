// Root coordinator for EkoPuncak Daily Streak Celebration (1x per WIB day).
// Guarantees storage hydration before evaluation, prevents stale yesterday triggers,
// and queues cleanly behind Exam Guard, MonetizationModals, AdMob flows, and screen overlays.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useMonetization } from '../context/MonetizationContext';
import { scheduleAfterInteractions } from '../utils/safeInteractions';
import {
  getStreakCelebratedStorageKey,
  getWibDateKey,
  resolveLastActiveDateWib,
  shouldTriggerStreakCelebration,
} from '../utils/streakCelebrationHelpers';
import StreakCelebrationModal from './StreakCelebrationModal';

export default function StreakCelebrationHost({
  isMainSessionReady = false,
  hasRootModalOpen = false,
  onCelebrationOpened,
}) {
  const { state, booting, cloudHydrated } = useSyncState();
  const { reduceMotion } = useTheme();
  const ob = useOnboarding();
  const monetization = useMonetization();

  const uid = String(state?.user?.id || '').trim();
  const role = String(state?.user?.role || 'student').trim().toLowerCase();
  const isTeacher = role === 'teacher';
  const isLoggedIn = Boolean(isMainSessionReady && uid && !booting && cloudHydrated && !isTeacher);

  const [todayWib, setTodayWib] = useState(() => getWibDateKey());
  const [hydratedUid, setHydratedUid] = useState('');
  const [lastCelebratedDateWib, setLastCelebratedDateWib] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalSnapshot, setModalSnapshot] = useState(null);
  const [pendingTimerActive, setPendingTimerActive] = useState(false);

  const triggeredDateByUidRef = useRef(new Map());
  const pendingShowHandleRef = useRef(null);
  const onCelebrationOpenedRef = useRef(onCelebrationOpened);
  onCelebrationOpenedRef.current = onCelebrationOpened;

  // Keep todayWib fresh when returning to foreground across midnight WIB
  useEffect(() => {
    const syncDate = () => {
      const nextKey = getWibDateKey();
      setTodayWib((prev) => (prev === nextKey ? prev : nextKey));
    };
    syncDate();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        syncDate();
      }
    });
    return () => {
      try {
        sub?.remove?.();
      } catch (e) {}
    };
  }, []);

  // Refresh WIB date whenever user study activity mutates
  const rawLastActive = state?.user?.last_active_date || state?.user?.lastActive || null;
  const rawStreak = state?.user?.streak || 0;
  useEffect(() => {
    const nextKey = getWibDateKey();
    setTodayWib((prev) => (prev === nextKey ? prev : nextKey));
  }, [rawLastActive, rawStreak]);

  // Hydrate last celebrated date strictly per userId (resets cleanly on logout / account switch)
  useEffect(() => {
    try {
      pendingShowHandleRef.current?.cancel?.();
    } catch (e) {}
    pendingShowHandleRef.current = null;
    setModalVisible(false);
    setModalSnapshot(null);
    setHydratedUid('');
    setLastCelebratedDateWib(null);

    if (!uid || isTeacher) {
      return undefined;
    }

    let cancelled = false;
    const storageKey = getStreakCelebratedStorageKey(uid);
    (async () => {
      let storedDate = null;
      try {
        if (storageKey) {
          const val = await AsyncStorage.getItem(storageKey);
          storedDate = val ? String(val).trim() : null;
        }
      } catch (e) {
        storedDate = null;
      }
      if (cancelled) return;
      setLastCelebratedDateWib(storedDate);
      setHydratedUid(uid);
    })();

    return () => {
      cancelled = true;
    };
  }, [uid, isTeacher]);

  const hasHydratedStorage = Boolean(uid && hydratedUid === uid);
  const streakCount = Math.max(0, Math.floor(Number(state?.user?.streak) || 0));
  const lastActiveDateWib = useMemo(() => resolveLastActiveDateWib(state), [state]);

  const examGuardActive = Boolean(ob?.examGuardActive || monetization?.examGuardActive);
  const hasActiveMonetizationModal = Boolean(monetization?.activeModal);
  const isAdFlowActive = Boolean(
    monetization?.isAdFlowActive ||
      monetization?.isRewardedLoading ||
      monetization?.isPurchasing ||
      monetization?.isRestoring
  );

  const hasOtherRegisteredBlockingModal = useMemo(() => {
    const map = ob?.blockingModalsMap;
    if (!map || typeof map !== 'object') return false;
    return Object.entries(map).some(
      ([key, active]) => key !== 'streak_celebration' && Boolean(active)
    );
  }, [ob?.blockingModalsMap]);

  const isBlockingOverlayOpen = Boolean(
    hasRootModalOpen ||
      hasOtherRegisteredBlockingModal ||
      ob?.setupModalOpen ||
      ob?.tourModalOpen ||
      ob?.guideModalOpen ||
      ob?.spotlightPending ||
      modalVisible
  );

  // Immediately dismiss celebration modal if Exam Guard activates
  useEffect(() => {
    if (examGuardActive && modalVisible) {
      setModalVisible(false);
    }
  }, [examGuardActive, modalVisible]);

  // Reserve the streak celebration slot while hydrating an active streak today so
  // lower-priority dialogs (e.g. study reminder prompt) wait until celebration resolves.
  const isHydratingTodayStreak = Boolean(
    isLoggedIn &&
      !hasHydratedStorage &&
      streakCount > 0 &&
      lastActiveDateWib === todayWib &&
      !examGuardActive
  );

  // Register streak modal (and its hydration/open window) in global blocking map so no other modal races it
  const setBlockingModal = ob?.setBlockingModal;
  useEffect(() => {
    setBlockingModal?.(
      'streak_celebration',
      Boolean(modalVisible || pendingTimerActive || isHydratingTodayStreak)
    );
    return () => {
      setBlockingModal?.('streak_celebration', false);
    };
  }, [modalVisible, pendingTimerActive, isHydratingTodayStreak, setBlockingModal]);

  const gateSnapshot = {
    uid,
    isLoggedIn,
    hasHydratedStorage,
    streakCount,
    lastActiveDateWib,
    todayWib,
    lastCelebratedDateWib,
    examGuardActive,
    hasActiveMonetizationModal,
    isAdFlowActive,
    isBlockingOverlayOpen,
  };
  const latestGateRef = useRef(gateSnapshot);
  latestGateRef.current = gateSnapshot;

  useEffect(() => {
    const alreadyTriggeredInSession = Boolean(
      uid && triggeredDateByUidRef.current.get(uid) === todayWib
    );

    const eligible =
      !alreadyTriggeredInSession &&
      shouldTriggerStreakCelebration({
        isLoggedIn,
        hasHydratedStorage,
        streakCount,
        lastActiveDateWib,
        todayWib,
        lastCelebratedDateWib,
        examGuardActive,
        hasActiveMonetizationModal,
        isAdFlowActive,
        isBlockingOverlayOpen,
      });

    if (!eligible) {
      try {
        pendingShowHandleRef.current?.cancel?.();
      } catch (e) {}
      pendingShowHandleRef.current = null;
      setPendingTimerActive(false);
      return undefined;
    }

    let cancelled = false;
    setPendingTimerActive(true);
    pendingShowHandleRef.current = scheduleAfterInteractions(() => {
      pendingShowHandleRef.current = null;
      setPendingTimerActive(false);
      if (cancelled) return;
      const latest = latestGateRef.current;
      if (!latest.uid || latest.uid !== uid) return;
      if (triggeredDateByUidRef.current.get(latest.uid) === latest.todayWib) return;

      const stillEligible = shouldTriggerStreakCelebration({
        isLoggedIn: latest.isLoggedIn,
        hasHydratedStorage: latest.hasHydratedStorage,
        streakCount: latest.streakCount,
        lastActiveDateWib: latest.lastActiveDateWib,
        todayWib: latest.todayWib,
        lastCelebratedDateWib: latest.lastCelebratedDateWib,
        examGuardActive: latest.examGuardActive,
        hasActiveMonetizationModal: latest.hasActiveMonetizationModal,
        isAdFlowActive: latest.isAdFlowActive,
        isBlockingOverlayOpen: latest.isBlockingOverlayOpen,
      });
      if (!stillEligible) return;

      // Mark immediately in both memory ref and AsyncStorage to guarantee max 1x/day WIB
      triggeredDateByUidRef.current.set(latest.uid, latest.todayWib);
      setLastCelebratedDateWib(latest.todayWib);
      const storageKey = getStreakCelebratedStorageKey(latest.uid);
      if (storageKey) {
        AsyncStorage.setItem(storageKey, latest.todayWib).catch(() => {});
      }

      setModalSnapshot({
        streakCount: latest.streakCount,
        todayWib: latest.todayWib,
      });
      setModalVisible(true);
      try {
        onCelebrationOpenedRef.current?.(latest.todayWib);
      } catch (e) {}
    }, 350);

    return () => {
      cancelled = true;
      setPendingTimerActive(false);
      try {
        pendingShowHandleRef.current?.cancel?.();
      } catch (e) {}
      pendingShowHandleRef.current = null;
    };
  }, [
    uid,
    isLoggedIn,
    hasHydratedStorage,
    streakCount,
    lastActiveDateWib,
    todayWib,
    lastCelebratedDateWib,
    examGuardActive,
    hasActiveMonetizationModal,
    isAdFlowActive,
    isBlockingOverlayOpen,
  ]);

  const handleClose = useCallback(() => {
    setModalVisible(false);
  }, []);

  if (!modalVisible || !modalSnapshot || examGuardActive) {
    return null;
  }

  return (
    <StreakCelebrationModal
      visible={modalVisible}
      streakCount={modalSnapshot.streakCount}
      todayWib={modalSnapshot.todayWib}
      reduceMotion={reduceMotion}
      onClose={handleClose}
    />
  );
}
