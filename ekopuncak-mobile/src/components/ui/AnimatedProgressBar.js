// AnimatedProgressBar — Smooth 240ms animated progress track (instant under Reduce Motion).
// Uses transform/width with layout-measured track so transitions stay calm and crisp.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { motion, radius } from '../../theme/tokens';
import { useUiRuntime } from './uiRuntime';

export default function AnimatedProgressBar({
  progress = 0, // 0..100
  height = 8,
  trackColor,
  fillColor,
  style,
  forceDark,
}) {
  const { theme, reduceMotion } = useUiRuntime(forceDark);
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const [trackWidth, setTrackWidth] = useState(0);
  const animVal = useRef(new Animated.Value(clamped / 100)).current;

  useEffect(() => {
    const target = clamped / 100;
    if (reduceMotion) {
      animVal.setValue(target);
      return;
    }
    Animated.timing(animVal, {
      toValue: target,
      duration: motion.duration.normal,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [animVal, clamped, reduceMotion]);

  const animatedWidth =
    trackWidth > 0
      ? animVal.interpolate({
          inputRange: [0, 1],
          outputRange: [0, trackWidth],
        })
      : `${clamped}%`;

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={[
        styles.track,
        {
          height,
          backgroundColor: trackColor || theme.bgSoft,
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            width: animatedWidth,
            backgroundColor: fillColor || theme.accent,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
