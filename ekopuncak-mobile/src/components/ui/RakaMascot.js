// RakaMascot — Hybrid 60 FPS State Machine Component for EkoPuncak (Duolingo + Finch grade).
// Features:
// - 6 pixel-calibrated 512x512 RGBA expression frames:
//     idle / happy -> raka-expr-idle.png
//     blink overlay -> raka-expr-blink.png (0 ms lag Reanimated opacity auto-blink)
//     cheering      -> raka-expr-cheering.png
//     thinking/focus-> raka-expr-thinking.png
//     encouraging   -> raka-expr-encouraging.png
//     oops          -> raka-expr-oops.png
// - Natural randomized auto-blink (3.2-5.4 s with occasional double-blink) on idle/encouraging
// - Tap-to-Poke (`interactive`, `onPoke`): squash-and-stretch + 1 light haptic + Lottie sparkle-burst + 850 ms cheer
// - 100% Reduce Motion & Reanimated 4.x compliant (zero native warnings, zero render-time .value access).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { POP_SPRING, TACTILE_SPRING } from '../../utils/motion-presets';
import LottieEffect from './LottieEffect';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

const RAKA_EXPR_IDLE = require('../../../assets/mascot/raka-expr-idle.png');
const RAKA_EXPR_BLINK = require('../../../assets/mascot/raka-expr-blink.png');
const RAKA_EXPR_CHEERING = require('../../../assets/mascot/raka-expr-cheering.png');
const RAKA_EXPR_THINKING = require('../../../assets/mascot/raka-expr-thinking.png');
const RAKA_EXPR_ENCOURAGING = require('../../../assets/mascot/raka-expr-encouraging.png');
const RAKA_EXPR_OOPS = require('../../../assets/mascot/raka-expr-oops.png');

const MOOD_ASSET_MAP = {
  idle: RAKA_EXPR_IDLE,
  happy: RAKA_EXPR_IDLE,
  cheering: RAKA_EXPR_CHEERING || RAKA_EXPR_IDLE,
  thinking: RAKA_EXPR_THINKING || RAKA_EXPR_IDLE,
  focus: RAKA_EXPR_THINKING || RAKA_EXPR_IDLE,
  encouraging: RAKA_EXPR_ENCOURAGING || RAKA_EXPR_IDLE,
  oops: RAKA_EXPR_OOPS || RAKA_EXPR_ENCOURAGING || RAKA_EXPR_IDLE,
};

function normalizeMood(raw) {
  const m = String(raw || 'idle').trim().toLowerCase();
  if (m === 'oops' || m === 'shock' || m === 'surprised' || m === 'wrong') return 'oops';
  if (m === 'cheering' || m === 'celebrate' || m === 'victory' || m === 'excited') return 'cheering';
  if (m === 'encouraging' || m === 'comfort' || m === 'retry') return 'encouraging';
  if (m === 'focus' || m === 'thinking' || m === 'think' || m === 'study') return 'thinking';
  if (m === 'happy' || m === 'greet') return 'happy';
  return 'idle';
}

export default function RakaMascot({
  mood = 'idle', // 'idle' | 'happy' | 'cheering' | 'thinking' | 'focus' | 'encouraging' | 'oops'
  size = 88,
  animated = true,
  interactive = false,
  onPoke,
  triggerKey = 0, // increment to replay one-shot cheers / oops jolts
  style,
  accessibilityLabel = 'Maskot Raka EkoPuncak',
  testID,
}) {
  const { reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const baseMood = normalizeMood(mood);
  const shouldAnimate = Boolean(animated && !reduceMotion && !osReducedMotion);

  const [pokeCheering, setPokeCheering] = useState(false);
  const [pokeBurstKey, setPokeBurstKey] = useState(0);
  const [pokeBurstVisible, setPokeBurstVisible] = useState(false);

  const pokeResetTimerRef = useRef(null);
  const pokeBurstTimerRef = useRef(null);
  const blinkTimerRef = useRef(null);

  const activeMood = pokeCheering ? 'cheering' : baseMood;

  // Motion shared values (base mood transforms + overlaid poke squash-and-stretch + 0ms blink)
  const translateY = useSharedValue(0);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const rotateDeg = useSharedValue(0);
  const pokeScaleX = useSharedValue(1);
  const pokeScaleY = useSharedValue(1);
  const blinkOpacity = useSharedValue(0);

  // Clean up all timers on unmount
  useEffect(() => {
    return () => {
      if (pokeResetTimerRef.current) clearTimeout(pokeResetTimerRef.current);
      if (pokeBurstTimerRef.current) clearTimeout(pokeBurstTimerRef.current);
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current);
    };
  }, []);

  // State machine body animation per activeMood
  useEffect(() => {
    cancelAnimation(translateY);
    cancelAnimation(scaleX);
    cancelAnimation(scaleY);
    cancelAnimation(rotateDeg);

    translateY.value = 0;
    scaleX.value = 1;
    scaleY.value = 1;
    rotateDeg.value = 0;

    if (!shouldAnimate) return undefined;

    if (activeMood === 'idle' || activeMood === 'happy') {
      // Calm Finch/Headspace breathing & gentle bobbing (±3 dp, scale 1.00-1.03)
      translateY.value = withRepeat(
        withSequence(
          withTiming(-3, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(3, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      scaleX.value = withRepeat(
        withSequence(
          withTiming(1.022, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      scaleY.value = withRepeat(
        withSequence(
          withTiming(1.028, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 1500, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else if (activeMood === 'cheering') {
      // Cheerful squash-and-stretch hop (scaleY: 0.92 -> 1.08 -> 1.0, translateY: -10 -> 0)
      scaleY.value = withRepeat(
        withSequence(
          withTiming(0.92, { duration: 110, easing: Easing.out(Easing.quad) }),
          withSpring(1.08, { damping: 10, stiffness: 320 }),
          withSpring(1.0, TACTILE_SPRING),
          withDelay(1400, withTiming(1.0, { duration: 50 }))
        ),
        -1,
        false
      );
      scaleX.value = withRepeat(
        withSequence(
          withTiming(1.07, { duration: 110, easing: Easing.out(Easing.quad) }),
          withSpring(0.95, { damping: 10, stiffness: 320 }),
          withSpring(1.0, TACTILE_SPRING),
          withDelay(1400, withTiming(1.0, { duration: 50 }))
        ),
        -1,
        false
      );
      translateY.value = withRepeat(
        withSequence(
          withTiming(2, { duration: 110, easing: Easing.out(Easing.quad) }),
          withSpring(-10, { damping: 11, stiffness: 300 }),
          withSpring(0, TACTILE_SPRING),
          withDelay(1400, withTiming(0, { duration: 50 }))
        ),
        -1,
        false
      );
    } else if (activeMood === 'oops') {
      // Surprised micro-recoil + quick head jolt (scale 0.94 -> 1.02 -> 1.0, rotate -4 -> 4 -> 0)
      scaleX.value = withSequence(
        withTiming(0.94, { duration: 90, easing: Easing.out(Easing.quad) }),
        withSpring(1.02, POP_SPRING),
        withSpring(1.0, TACTILE_SPRING)
      );
      scaleY.value = withSequence(
        withTiming(0.94, { duration: 90, easing: Easing.out(Easing.quad) }),
        withSpring(1.02, POP_SPRING),
        withSpring(1.0, TACTILE_SPRING)
      );
      rotateDeg.value = withSequence(
        withTiming(-4, { duration: 80, easing: Easing.out(Easing.quad) }),
        withTiming(4, { duration: 110, easing: Easing.inOut(Easing.quad) }),
        withSpring(0, TACTILE_SPRING)
      );
      translateY.value = withSequence(
        withTiming(3, { duration: 90, easing: Easing.out(Easing.quad) }),
        withSpring(-2, POP_SPRING),
        withSpring(0, TACTILE_SPRING)
      );
    } else if (activeMood === 'encouraging') {
      // Warm encouraging head tilt (-6deg -> 6deg -> 0deg)
      rotateDeg.value = withRepeat(
        withSequence(
          withTiming(-5, { duration: 420, easing: Easing.inOut(Easing.sin) }),
          withTiming(5, { duration: 560, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 360, easing: Easing.out(Easing.sin) }),
          withDelay(1600, withTiming(0, { duration: 50 }))
        ),
        -1,
        false
      );
      translateY.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 900, easing: Easing.inOut(Easing.sin) }),
          withTiming(1, { duration: 900, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    } else {
      // Calm thinking / focus nod & subtle sway
      rotateDeg.value = withRepeat(
        withSequence(
          withTiming(-2.5, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
          withTiming(2.5, { duration: 1600, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
      translateY.value = withRepeat(
        withSequence(
          withTiming(-2, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
          withTiming(2, { duration: 1400, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      );
    }

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(scaleX);
      cancelAnimation(scaleY);
      cancelAnimation(rotateDeg);
    };
  }, [activeMood, shouldAnimate, triggerKey]);

  // Natural Auto-Blink Scheduler (0 ms lag stacked overlay, 3.2-5.4 s random intervals + occasional double-blink)
  const canAutoBlink =
    shouldAnimate &&
    !pokeCheering &&
    (activeMood === 'idle' || activeMood === 'happy' || activeMood === 'encouraging');

  useEffect(() => {
    if (blinkTimerRef.current) {
      clearTimeout(blinkTimerRef.current);
      blinkTimerRef.current = null;
    }
    cancelAnimation(blinkOpacity);
    blinkOpacity.value = 0;

    if (!canAutoBlink) return undefined;

    let cancelled = false;
    const scheduleNextBlink = () => {
      const waitMs = 3200 + Math.round(Math.random() * 2200); // 3.2 - 5.4 s
      blinkTimerRef.current = setTimeout(() => {
        if (cancelled) return;
        const doDoubleBlink = Math.random() < 0.22;
        if (doDoubleBlink) {
          blinkOpacity.value = withSequence(
            withTiming(1, { duration: 35 }),
            withDelay(50, withTiming(0, { duration: 45 })),
            withDelay(110, withTiming(1, { duration: 35 })),
            withDelay(50, withTiming(0, { duration: 45 }))
          );
        } else {
          // Crisp 130 ms blink (35 close + 50 hold + 45 open)
          blinkOpacity.value = withSequence(
            withTiming(1, { duration: 35 }),
            withDelay(50, withTiming(0, { duration: 45 }))
          );
        }
        scheduleNextBlink();
      }, waitMs);
    };

    scheduleNextBlink();
    return () => {
      cancelled = true;
      if (blinkTimerRef.current) {
        clearTimeout(blinkTimerRef.current);
        blinkTimerRef.current = null;
      }
      cancelAnimation(blinkOpacity);
      blinkOpacity.value = 0;
    };
  }, [canAutoBlink]);

  // Tap-to-Poke ala Finch: squash-and-stretch + 1 light haptic + Lottie sparkle burst + 850 ms cheer
  const handlePoke = useCallback(() => {
    if (!interactive) return;
    triggerHaptic('light');

    if (shouldAnimate) {
      cancelAnimation(pokeScaleX);
      cancelAnimation(pokeScaleY);
      pokeScaleX.value = withSequence(
        withTiming(1.12, { duration: 85, easing: Easing.out(Easing.quad) }),
        withSpring(0.94, POP_SPRING),
        withSpring(1.0, TACTILE_SPRING)
      );
      pokeScaleY.value = withSequence(
        withTiming(0.88, { duration: 85, easing: Easing.out(Easing.quad) }),
        withSpring(1.08, POP_SPRING),
        withSpring(1.0, TACTILE_SPRING)
      );
    }

    setPokeCheering(true);
    setPokeBurstVisible(true);
    setPokeBurstKey((prev) => prev + 1);

    if (pokeResetTimerRef.current) clearTimeout(pokeResetTimerRef.current);
    pokeResetTimerRef.current = setTimeout(() => {
      setPokeCheering(false);
    }, 850);

    if (pokeBurstTimerRef.current) clearTimeout(pokeBurstTimerRef.current);
    pokeBurstTimerRef.current = setTimeout(() => {
      setPokeBurstVisible(false);
    }, 760);

    onPoke?.();
  }, [interactive, onPoke, pokeScaleX, pokeScaleY, shouldAnimate]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scaleX: scaleX.value * pokeScaleX.value },
      { scaleY: scaleY.value * pokeScaleY.value },
      { rotate: `${rotateDeg.value}deg` },
    ],
  }));

  const blinkOverlayStyle = useAnimatedStyle(() => ({
    opacity: blinkOpacity.value,
  }));

  const source = useMemo(
    () => MOOD_ASSET_MAP[activeMood] || RAKA_EXPR_IDLE,
    [activeMood]
  );

  const px = Math.max(28, Math.round(Number(size) || 88));
  const burstSize = Math.round(px * 1.48);

  const mascotBody = (
    <View style={[styles.stage, { width: px, height: px }, style]}>
      <Animated.View testID={testID} style={[styles.wrap, { width: px, height: px }, animatedStyle]}>
        <Image
          source={source}
          style={styles.img}
          resizeMode="contain"
          fadeDuration={0}
          accessibilityLabel={accessibilityLabel}
        />
        {/* 0 ms lag pre-mounted blink overlay (strictly invisible unless blinkOpacity > 0) */}
        <Animated.View pointerEvents="none" style={[styles.blinkOverlay, blinkOverlayStyle]}>
          <Image
            source={RAKA_EXPR_BLINK}
            style={styles.img}
            resizeMode="contain"
            fadeDuration={0}
          />
        </Animated.View>
      </Animated.View>

      {/* Non-blocking Lottie Sparkle Burst on Tap-to-Poke */}
      {interactive && pokeBurstVisible ? (
        <View pointerEvents="none" style={styles.pokeBurstCenter}>
          <LottieEffect
            name="sparkle-burst"
            size={burstSize}
            loop={false}
            playKey={pokeBurstKey}
          />
        </View>
      ) : null}
    </View>
  );

  if (!interactive) {
    return mascotBody;
  }

  return (
    <Pressable
      onPress={handlePoke}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}, ketuk untuk menyapa Raka`}
      accessibilityHint="Mengetuk Raka memicu reaksi ceria dan pesan semangat baru"
    >
      {mascotBody}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  wrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  blinkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  pokeBurstCenter: {
    position: 'absolute',
    top: -18,
    left: -18,
    right: -18,
    bottom: -18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
});
