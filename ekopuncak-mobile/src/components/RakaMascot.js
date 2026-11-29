import React, { useEffect, useId, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

/**
 * Komponen Global Resmi Maskot Pendaki EkoPuncak: "Raka"
 * Identik 100% di Welcome/Onboarding DAN seluruh menu Naik Gunung (Web & Mobile):
 * - Kupluk biru-ungu ber-pom-pom kuning-oranye + logo segitiga puncak putih
 * - Rompi hijau emerald + syal emas + lencana kompas bulat di dada
 * - Tas ransel & lengan bernuansa oranye petualang
 *
 * Mendukung mood:
 *   'happy' | 'wave' | 'think' | 'epic'
 *   (+ alias kompatibilitas lama: 'waving', 'excited', 'coach', 'celebrate')
 */
function normalizeMood(raw) {
  const m = String(raw || 'wave').toLowerCase();
  if (m === 'waving' || m === 'pose_wave') return 'wave';
  if (m === 'celebrate' || m === 'excited' || m === 'pose_celebrate') return 'happy';
  if (m === 'coach' || m === 'pose_think') return 'think';
  if (m === 'pose_ready') return 'epic';
  if (m === 'happy' || m === 'wave' || m === 'think' || m === 'epic') return m;
  return 'wave';
}

export default function RakaMascot({ mood = 'wave', size = 124, animated = true, style }) {
  const normMood = normalizeMood(mood);
  const rawUid = useId();
  const uid = String(rawUid || 'raka').replace(/[^a-zA-Z0-9]/g, '');
  const coatGradId = `rakaCoat_${uid}`;
  const beanieGradId = `rakaBeanie_${uid}`;

  const bobAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    bobAnim.setValue(0);
    waveAnim.setValue(0);
    sparkleAnim.setValue(0);

    if (!animated) return undefined;

    const isEnergetic = normMood === 'happy' || normMood === 'epic';
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: isEnergetic ? 560 : 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: isEnergetic ? 560 : 950,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    const waveLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 360,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: -1,
          duration: 360,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const sparkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sparkleAnim, {
          toValue: 0.25,
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );

    bobLoop.start();
    if (normMood === 'wave' || normMood === 'happy') waveLoop.start();
    if (normMood === 'happy' || normMood === 'epic') sparkleLoop.start();

    return () => {
      bobLoop.stop();
      waveLoop.stop();
      sparkleLoop.stop();
    };
  }, [animated, bobAnim, normMood, sparkleAnim, waveAnim]);

  const px = Math.max(24, Number(size) || 64);
  const handScale = px / 124;
  const showOverlayBadges = px >= 54;

  const translateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (normMood === 'happy' || normMood === 'epic' ? -6 : -3) * Math.min(1, handScale)],
  });

  const armRotate = waveAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-16deg', '22deg'],
  });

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
      <Svg width={px} height={px} viewBox="0 0 120 120">
        <Defs>
          <LinearGradient id={coatGradId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#10B981" />
            <Stop offset="1" stopColor="#047857" />
          </LinearGradient>
          <LinearGradient id={beanieGradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#4F46E5" />
            <Stop offset="1" stopColor="#312E81" />
          </LinearGradient>
        </Defs>

        {/* Ground soft shadow */}
        <Ellipse cx="60" cy="111" rx="34" ry="6" fill="rgba(15, 23, 42, 0.14)" />

        {/* Epic golden aura halo behind Raka for Lv.8-10 / Olympus Mons */}
        {normMood === 'epic' && (
          <Circle cx="60" cy="58" r="50" fill="rgba(245, 158, 11, 0.14)" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="5,5" />
        )}

        {/* Explorer backpack behind shoulders (orange) */}
        <Rect x="25" y="64" width="70" height="36" rx="14" fill="#EA580C" />
        <Rect x="28" y="68" width="64" height="10" rx="5" fill="#F97316" />

        {/* Emerald Vest / Jacket Torso */}
        <Path
          d="M32 76 C32 63 44 58 60 58 C76 58 88 63 88 76 L85 103 C85 107 80 109 60 109 C40 109 35 107 35 103 Z"
          fill={`url(#${coatGradId})`}
        />

        {/* Golden Scarf / Collar */}
        <Path
          d="M42 62 C48 69 72 69 78 62 L76 70 C68 75 52 75 44 70 Z"
          fill="#F59E0B"
        />

        {/* Round Compass Badge on Chest */}
        <Circle cx="60" cy="87" r="9" fill="#FFFFFF" stroke="#065F46" strokeWidth="2.5" />
        <Path d="M60 81 L64 87 L60 93 L56 87 Z" fill="#10B981" />
        <Circle cx="60" cy="87" r="2" fill="#0F172A" />

        {/* Left & Right Orange-trimmed Hands */}
        <Circle cx="28" cy="84" r="8" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.5" />
        <Circle cx="92" cy={normMood === 'wave' ? 74 : 84} r="8" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.5" />

        {/* Cute Round Climber Head / Face */}
        <Circle cx="60" cy="43" r="23" fill="#FED7AA" stroke="#F59E0B" strokeWidth="1.5" />

        {/* Blue-Purple Beanie Hat */}
        <Path
          d="M36 39 C37 21 48 15 60 15 C72 15 83 21 84 39 Z"
          fill={`url(#${beanieGradId})`}
        />
        {/* Beanie Fold Brim */}
        <Rect x="34" y="34" width="52" height="9" rx="4.5" fill="#6366F1" />
        {/* White Mountain Peak Triangle Emblem */}
        <Path d="M55 28 L60 20 L65 28 Z" fill="#FFFFFF" />
        {/* Yellow-Orange Pom-Pom */}
        <Circle cx="60" cy="13" r="5" fill="#F59E0B" />

        {/* Eyes & Eyebrows by Mood */}
        {normMood === 'happy' ? (
          <G>
            <Path d="M47 46 Q51 41 55 46" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
            <Path d="M65 46 Q69 41 73 46" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none" />
          </G>
        ) : normMood === 'epic' ? (
          <G>
            <Path d="M46 41 L55 43.5" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
            <Path d="M74 41 L65 43.5" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
            <Circle cx="51" cy="47.5" r="3.4" fill="#0F172A" />
            <Circle cx="69" cy="47.5" r="3.4" fill="#0F172A" />
            <Circle cx="52.2" cy="46.2" r="1.2" fill="#FDE047" />
            <Circle cx="70.2" cy="46.2" r="1.2" fill="#FDE047" />
          </G>
        ) : normMood === 'think' ? (
          <G>
            <Path d="M47 41.5 Q51 40 55 41.5" stroke="#334155" strokeWidth="2" strokeLinecap="round" fill="none" />
            <Path d="M65 40 Q69 38.5 73 40.5" stroke="#334155" strokeWidth="2" strokeLinecap="round" fill="none" />
            <Circle cx="52" cy="46" r="3.2" fill="#0F172A" />
            <Circle cx="70" cy="46" r="3.2" fill="#0F172A" />
            <Circle cx="53.2" cy="44.8" r="1.1" fill="#FFFFFF" />
            <Circle cx="71.2" cy="44.8" r="1.1" fill="#FFFFFF" />
          </G>
        ) : (
          <G>
            <Circle cx="51" cy="46" r="3.4" fill="#0F172A" />
            <Circle cx="69" cy="46" r="3.4" fill="#0F172A" />
            <Circle cx="52.2" cy="44.8" r="1.1" fill="#FFFFFF" />
            <Circle cx="70.2" cy="44.8" r="1.1" fill="#FFFFFF" />
          </G>
        )}

        {/* Rosy Cheeks */}
        <Ellipse cx="44" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />
        <Ellipse cx="76" cy="52" rx="4" ry="2.3" fill="#FB7185" opacity="0.45" />

        {/* Smile / Expression */}
        {normMood === 'happy' ? (
          <Path d="M52 54 Q60 63 68 54 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="1.5" />
        ) : normMood === 'think' ? (
          <Path d="M55 55.5 Q60 57.5 66 54.5" stroke="#9A3412" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        ) : normMood === 'epic' ? (
          <Path d="M52 54.5 Q61 60.5 69 53" stroke="#9A3412" strokeWidth="2.7" strokeLinecap="round" fill="none" />
        ) : (
          <Path
            d="M52 54 Q60 60 68 54"
            stroke="#9A3412"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </Svg>

      {/* Waving hand overlay (only on larger sizes so compact 36-48px bubbles stay ultra clean) */}
      {showOverlayBadges && (normMood === 'wave' || normMood === 'happy') && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.waveHandWrap,
            {
              right: 2 * handScale,
              top: 48 * handScale,
              transform: animated ? [{ rotate: armRotate }, { scale: handScale }] : [{ scale: handScale }],
            },
          ]}
        >
          <View style={styles.waveArmPill}>
            <Text style={styles.waveHandEmoji}>👋</Text>
          </View>
        </Animated.View>
      )}

      {/* Golden sparkle for happy / epic moods */}
      {showOverlayBadges && (normMood === 'happy' || normMood === 'epic') && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sparkleTag,
            {
              opacity: animated ? sparkleAnim : 1,
              right: 2 * handScale,
              top: 4 * handScale,
            },
          ]}
        >
          <Text style={{ fontSize: Math.max(11, Math.round(16 * handScale)) }}>✨</Text>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  waveHandWrap: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveArmPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFF7ED',
    borderWidth: 1.5,
    borderColor: '#FB923C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveHandEmoji: {
    fontSize: 15,
  },
  sparkleTag: {
    position: 'absolute',
  },
});
