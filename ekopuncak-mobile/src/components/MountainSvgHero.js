import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, Rect, Stop } from 'react-native-svg';

let _AnimatedPath = null;
let _AnimatedCircle = null;
function AnimatedPath(props) {
  if (!_AnimatedPath) {
    try {
      _AnimatedPath = Animated.createAnimatedComponent(Path);
    } catch (e) {
      _AnimatedPath = Path;
    }
  }
  const Comp = _AnimatedPath;
  return <Comp {...props} />;
}
function AnimatedCircle(props) {
  if (!_AnimatedCircle) {
    try {
      _AnimatedCircle = Animated.createAnimatedComponent(Circle);
    } catch (e) {
      _AnimatedCircle = Circle;
    }
  }
  const Comp = _AnimatedCircle;
  return <Comp {...props} />;
}

export default function MountainSvgHero({ height = 148, style }) {
  const dashAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const dashLoop = Animated.loop(
      Animated.timing(dashAnim, {
        toValue: -24,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: false,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 900,
          easing: Easing.in(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    dashLoop.start();
    pulseLoop.start();
    return () => {
      dashLoop.stop();
      pulseLoop.stop();
    };
  }, [dashAnim, pulseAnim]);

  const pulseR = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 13],
  });
  const pulseOp = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 0.1],
  });

  return (
    <View style={[styles.wrap, { height }, style]}>
      <Svg width="100%" height={height} viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="mSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#ECFDF5" />
            <Stop offset="1" stopColor="#DBEAFE" />
          </LinearGradient>
          <LinearGradient id="mRidge" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#10B981" />
            <Stop offset="1" stopColor="#047857" />
          </LinearGradient>
        </Defs>
        <Rect width="360" height="150" rx="18" fill="url(#mSky)" />
        <Circle cx="306" cy="34" r="18" fill="#FDE68A" />
        {/* Back mountains */}
        <Polygon points="0,150 75,68 155,150" fill="#A7F3D0" />
        <Polygon points="210,150 288,60 360,150" fill="#BAE6FD" />
        {/* Main Peak */}
        <Polygon points="82,150 182,30 284,150" fill="url(#mRidge)" />
        <Polygon points="154,64 182,30 210,64 195,58 182,66 168,58" fill="#FFFFFF" />
        {/* Flowing Climb Path */}
        <AnimatedPath
          d="M 88 136 Q 135 118 148 92 T 182 36"
          fill="none"
          stroke="#FBBF24"
          strokeWidth="3.5"
          strokeDasharray="6 6"
          strokeDashoffset={dashAnim}
          strokeLinecap="round"
        />
        {/* Checkpoints */}
        <AnimatedCircle cx="148" cy="92" r={pulseR} fill="none" stroke="#F59E0B" strokeWidth="2.5" opacity={pulseOp} />
        <Circle cx="148" cy="92" r="5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2.5" />
        <Circle cx="182" cy="36" r="6" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
  },
});
