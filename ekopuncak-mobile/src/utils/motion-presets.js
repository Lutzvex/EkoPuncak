// Centralized 60 FPS Motion Presets (react-native-reanimated 4.x).
// 100% Reduce Motion compliant — honors both app preference and OS useReducedMotion().
// Clean native worklets: zero `.value` reads/writes during render and zero web-only deps arrays on useAnimatedStyle.

import { useCallback, useEffect, useRef } from 'react';
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

export const TACTILE_SPRING = Object.freeze({
  damping: 16,
  stiffness: 360,
  mass: 0.9,
});

export const GENTLE_SPRING = Object.freeze({
  damping: 20,
  stiffness: 260,
  mass: 1,
});

export const POP_SPRING = Object.freeze({
  damping: 12,
  stiffness: 420,
  mass: 0.85,
});

export const TACTILE_PRESS_MS = 85;
export const WRONG_SHAKE_STEP_MS = 56; // 5 steps * 56ms = 280ms total

/**
 * Wrong-answer horizontal micro-shake (-8 -> 8 -> -5 -> 5 -> 0 in 280 ms).
 */
export function triggerWrongShake(sharedX, reduceMotion = false) {
  if (!sharedX) return;
  if (reduceMotion) {
    sharedX.value = 0;
    return;
  }
  sharedX.value = withSequence(
    withTiming(-8, { duration: WRONG_SHAKE_STEP_MS, easing: Easing.out(Easing.quad) }),
    withTiming(8, { duration: WRONG_SHAKE_STEP_MS, easing: Easing.inOut(Easing.quad) }),
    withTiming(-5, { duration: WRONG_SHAKE_STEP_MS, easing: Easing.inOut(Easing.quad) }),
    withTiming(5, { duration: WRONG_SHAKE_STEP_MS, easing: Easing.inOut(Easing.quad) }),
    withTiming(0, { duration: WRONG_SHAKE_STEP_MS, easing: Easing.out(Easing.quad) })
  );
}

/**
 * Live combo badge pop (scale 0.82 -> 1.18 -> 1.0).
 */
export function triggerComboPop(sharedScale, reduceMotion = false) {
  if (!sharedScale) return;
  if (reduceMotion) {
    sharedScale.value = 1;
    return;
  }
  sharedScale.value = 0.82;
  sharedScale.value = withSequence(
    withSpring(1.18, POP_SPRING),
    withSpring(1, TACTILE_SPRING)
  );
}

/**
 * Floating +XP rise and fade animation.
 */
export function triggerFloatXp(sharedY, sharedOpacity, reduceMotion = false) {
  if (!sharedY || !sharedOpacity) return;
  if (reduceMotion) {
    sharedY.value = 0;
    sharedOpacity.value = withSequence(
      withTiming(1, { duration: 120 }),
      withDelay(650, withTiming(0, { duration: 180 }))
    );
    return;
  }
  sharedY.value = 6;
  sharedOpacity.value = 0;
  sharedOpacity.value = withSequence(
    withTiming(1, { duration: 140, easing: Easing.out(Easing.quad) }),
    withDelay(480, withTiming(0, { duration: 360, easing: Easing.in(Easing.quad) }))
  );
  sharedY.value = withTiming(-34, {
    duration: 980,
    easing: Easing.out(Easing.cubic),
  });
}

/**
 * Gentle looping pulse ring for active mountain/journey node.
 */
export function startPulsingBeacon(sharedScale, sharedOpacity, reduceMotion = false) {
  if (!sharedScale || !sharedOpacity) return;
  cancelAnimation(sharedScale);
  cancelAnimation(sharedOpacity);
  if (reduceMotion) {
    sharedScale.value = 1.12;
    sharedOpacity.value = 0.28;
    return;
  }
  sharedScale.value = 1;
  sharedOpacity.value = 0.55;
  sharedScale.value = withRepeat(
    withSequence(
      withTiming(1.42, { duration: 1350, easing: Easing.out(Easing.quad) }),
      withTiming(1, { duration: 0 })
    ),
    -1,
    false
  );
  sharedOpacity.value = withRepeat(
    withSequence(
      withTiming(0, { duration: 1350, easing: Easing.out(Easing.quad) }),
      withTiming(0.55, { duration: 0 })
    ),
    -1,
    false
  );
}

/**
 * One-shot staggered entrance for Dashboard / hub cards (50 ms per item, 10 dp lift).
 * Guaranteed NEVER to stall at opacity: 0:
 * - Syncs with OS useReducedMotion() immediately on first render.
 * - Runs strictly once per mount (one-shot ref guard).
 * - Uses explicit ReduceMotion.Never only when motion is enabled + failsafe settle timeout.
 */
export function useStaggeredEntrance(index = 0, reduceMotion = false) {
  const osReducedMotion = useReducedMotion();
  const skipMotion = Boolean(reduceMotion || osReducedMotion);
  const hasEnteredRef = useRef(skipMotion);

  const opacity = useSharedValue(skipMotion ? 1 : 0.01);
  const translateY = useSharedValue(skipMotion ? 0 : 10);

  useEffect(() => {
    if (skipMotion || hasEnteredRef.current) {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
      opacity.value = 1;
      translateY.value = 0;
      hasEnteredRef.current = true;
      return undefined;
    }

    hasEnteredRef.current = true;
    const delayMs = Math.min(250, Math.max(0, Number(index) || 0) * 45);
    opacity.value = withDelay(
      delayMs,
      withTiming(1, {
        duration: 220,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.Never,
      })
    );
    translateY.value = withDelay(
      delayMs,
      withSpring(0, {
        ...TACTILE_SPRING,
        reduceMotion: ReduceMotion.Never,
      })
    );

    // Failsafe guarantee: settle cleanly even if a native animation frame is interrupted
    const settleTimer = setTimeout(() => {
      opacity.value = 1;
      translateY.value = 0;
    }, delayMs + 420);

    return () => {
      clearTimeout(settleTimer);
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, [index, skipMotion]);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));
}

/**
 * Sequential star slam-in for CelebrationModal (scale 0.2 -> 1.18 -> 1.0, 180 ms stagger).
 */
export function useStarSlamIn(starIndex = 0, earned = false, visible = false, reduceMotion = false) {
  const osReducedMotion = useReducedMotion();
  const skipMotion = Boolean(reduceMotion || osReducedMotion);

  const scale = useSharedValue(skipMotion ? 1 : 0.2);
  const opacity = useSharedValue(skipMotion ? (earned ? 1 : 0.35) : 0);

  useEffect(() => {
    cancelAnimation(scale);
    cancelAnimation(opacity);
    if (!visible) {
      scale.value = skipMotion ? 1 : 0.2;
      opacity.value = skipMotion ? (earned ? 1 : 0.35) : 0;
      return undefined;
    }
    if (skipMotion) {
      scale.value = 1;
      opacity.value = earned ? 1 : 0.35;
      return undefined;
    }
    const delayMs = 140 + Math.max(0, Number(starIndex) || 0) * 180;
    if (!earned) {
      scale.value = withDelay(delayMs, withTiming(1, { duration: 200 }));
      opacity.value = withDelay(delayMs, withTiming(0.32, { duration: 200 }));
      return () => {
        cancelAnimation(scale);
        cancelAnimation(opacity);
      };
    }
    scale.value = 0.2;
    opacity.value = 0;
    opacity.value = withDelay(delayMs, withTiming(1, { duration: 120 }));
    scale.value = withDelay(
      delayMs,
      withSequence(
        withSpring(1.18, POP_SPRING),
        withSpring(1, TACTILE_SPRING)
      )
    );
    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [earned, skipMotion, starIndex, visible]);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));
}

/**
 * UI-thread 3D Tactile Press Physics (borderBottomWidth 4 -> 1, translateY 0 -> 3 in ~85 ms).
 * NOTE: Intentionally omits the web-only 2nd argument `dependencies` array on `useAnimatedStyle`
 * so Reanimated 4.x emits zero native warnings.
 */
export function useTactilePress3D({
  disabled = false,
  enabled3D = true,
  reduceMotion = false,
  restDepth = 4,
  pressedDepth = 1,
} = {}) {
  const osReducedMotion = useReducedMotion();
  const skipMotion = Boolean(reduceMotion || osReducedMotion);
  const pressed = useSharedValue(0);

  const onPressIn = useCallback(() => {
    if (disabled) return;
    if (skipMotion) {
      pressed.value = 1;
      return;
    }
    pressed.value = withTiming(1, {
      duration: TACTILE_PRESS_MS,
      easing: Easing.out(Easing.quad),
    });
  }, [disabled, pressed, skipMotion]);

  const onPressOut = useCallback(() => {
    if (skipMotion) {
      pressed.value = 0;
      return;
    }
    pressed.value = withSpring(0, TACTILE_SPRING);
  }, [pressed, skipMotion]);

  const animatedStyle = useAnimatedStyle(() => {
    if (!enabled3D) {
      if (skipMotion) return {};
      return {
        transform: [{ scale: 1 - pressed.value * 0.02 }],
      };
    }
    const travel = restDepth - pressedDepth;
    const ty = skipMotion ? 0 : pressed.value * travel;
    const bbw = restDepth - pressed.value * travel;
    return {
      borderBottomWidth: bbw,
      transform: [{ translateY: ty }],
    };
  });

  return { onPressIn, onPressOut, animatedStyle };
}
