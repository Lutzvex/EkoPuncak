import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet } from 'react-native';

const RAKA_MASCOT_ASSETS = {
  wave: require('../../assets/mascot/01_Raka_Hero_Menyapa.png'),
  happy: require('../../assets/mascot/02_Raka_Selebrasi_Benar.png'),
  think: require('../../assets/mascot/03_Raka_Belajar_Buku.png'),
  epic: require('../../assets/mascot/04_Raka_Menaklukkan_Puncak.png'),
};

function normalizeMood(raw) {
  const m = String(raw || 'wave').toLowerCase();
  if (m === 'waving' || m === 'pose_wave') return 'wave';
  if (m === 'celebrate' || m === 'excited' || m === 'pose_celebrate') return 'happy';
  if (m === 'coach' || m === 'pose_think' || m === 'study') return 'think';
  if (m === 'pose_ready' || m === 'summit') return 'epic';
  if (m === 'happy' || m === 'wave' || m === 'think' || m === 'epic') return m;
  return 'wave';
}

export default function RakaMascot({ mood = 'wave', size = 124, animated = true, style }) {
  const normMood = normalizeMood(mood);
  const bobAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    bobAnim.setValue(0);
    if (!animated) return undefined;

    const isEnergetic = normMood === 'happy' || normMood === 'epic';
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: isEnergetic ? 700 : 1150,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: isEnergetic ? 700 : 1150,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    bobLoop.start();
    return () => {
      bobLoop.stop();
    };
  }, [animated, bobAnim, normMood]);

  const px = Math.max(24, Number(size) || 64);
  const scaleRatio = Math.min(1, px / 124);
  const translateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (normMood === 'happy' || normMood === 'epic' ? -5.5 : -3.5) * scaleRatio],
  });

  const source = RAKA_MASCOT_ASSETS[normMood] || RAKA_MASCOT_ASSETS.wave;

  return (
    <Animated.View
      style={[
        styles.mascotWrap,
        {
          width: px,
          height: px,
          transform: animated ? [{ translateY }] : undefined,
        },
        style,
      ]}
    >
      <Image
        source={source}
        style={styles.mascotImg}
        resizeMode="contain"
        accessibilityLabel="Maskot Raka EkoPuncak"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotImg: {
    width: '100%',
    height: '100%',
  },
});
