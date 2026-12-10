// LottieEffect — Safe, Reduce-Motion-Compliant Wrapper around lottie-react-native.
// Supports preset names ('streak-flame' | 'sparkle-burst' | 'confetti-celebration' | 'check-pop')
// or raw JSON source, always pointerEvents="none", with an Error Boundary & silent fallback so
// no Android/iOS device or Expo Go runtime can ever crash if Lottie rendering fails.

import React, { Component, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useUiRuntime } from './uiRuntime';

export const LOTTIE_SOURCES = Object.freeze({
  'streak-flame': require('../../../assets/lottie/streak-flame.json'),
  'sparkle-burst': require('../../../assets/lottie/sparkle-burst.json'),
  'confetti-celebration': require('../../../assets/lottie/confetti-celebration.json'),
  'check-pop': require('../../../assets/lottie/check-pop.json'),
});

class LottieErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully degrade to fallback / null without crashing the host screen
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export default function LottieEffect({
  name,
  source,
  size,
  width,
  height,
  loop = false,
  autoPlay = true,
  speed = 1,
  playKey = 0, // increment to replay a non-loop burst cleanly from frame 0
  active = true,
  resizeMode = 'contain',
  fallback = null,
  onAnimationFinish,
  style,
  testID,
}) {
  const { reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const lottieRef = useRef(null);

  const shouldReduce = Boolean(reduceMotion || osReducedMotion);
  const resolvedSource = source || (name ? LOTTIE_SOURCES[name] : null);

  useEffect(() => {
    if (!active || shouldReduce || !resolvedSource) return;
    if (playKey > 0 && lottieRef.current) {
      try {
        lottieRef.current.reset?.();
        lottieRef.current.play?.();
      } catch (e) {}
    }
  }, [active, playKey, resolvedSource, shouldReduce]);

  if (!active || !resolvedSource) {
    return fallback;
  }

  // Strictly honor Reduce Motion: skip looping/burst motion and show static fallback (if any)
  if (shouldReduce) {
    return fallback;
  }

  const dimStyle =
    width !== undefined || height !== undefined
      ? { width: width ?? size, height: height ?? size }
      : size !== undefined
        ? { width: size, height: size }
        : styles.fill;

  return (
    <LottieErrorBoundary fallback={fallback}>
      <View pointerEvents="none" style={[styles.wrap, dimStyle, style]} testID={testID}>
        <LottieView
          ref={lottieRef}
          source={resolvedSource}
          autoPlay={autoPlay}
          loop={loop}
          speed={speed}
          resizeMode={resizeMode}
          renderMode="AUTOMATIC"
          onAnimationFinish={onAnimationFinish}
          style={styles.lottie}
        />
      </View>
    </LottieErrorBoundary>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  lottie: {
    width: '100%',
    height: '100%',
  },
});
