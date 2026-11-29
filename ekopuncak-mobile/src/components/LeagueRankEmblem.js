import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  TouchableOpacity,
  Animated,
  Easing,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RANK_ASSETS, RANK_TIER_META, normalizeRankTier } from '../data/rank-assets';
import { useTheme } from '../context/ThemeContext';

/**
 * <LeagueRankEmblem /> — Komponen Global Emblem 5 Liga Ekonomi (React Native Expo SDK 58)
 * Props:
 *  - tier: 'bronze' | 'silver' | 'gold' | 'sapphire' | 'emerald' (atau nama Indonesia)
 *  - size: number (default 48)
 *  - showGlow: boolean (default true untuk size >= 40)
 *  - animate: boolean (default true untuk size >= 64, otomatis mati jika reduceMotion aktif)
 *  - locked: boolean (efek redup/terkunci untuk tier di atas user)
 */
export default function LeagueRankEmblem({
  tier = 'bronze',
  size = 48,
  showGlow,
  animate,
  locked = false,
  style,
}) {
  const themeCtx = useTheme();
  const reduceMotion = Boolean(themeCtx && themeCtx.reduceMotion);
  const tierKey = normalizeRankTier(tier);
  const meta = RANK_TIER_META[tierKey] || RANK_TIER_META.bronze;
  const source = RANK_ASSETS[tierKey] || RANK_ASSETS.bronze;

  const glowOn = showGlow !== undefined ? Boolean(showGlow) : size >= 40;
  const shouldAnimate = (animate !== undefined ? Boolean(animate) : size >= 64) && !reduceMotion && !locked;

  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0.32)).current;

  useEffect(() => {
    if (!shouldAnimate) {
      floatAnim.setValue(0);
      pulseAnim.setValue(0.3);
      return;
    }
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -3.5,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 3.5,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.52,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.26,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    floatLoop.start();
    pulseLoop.start();
    return () => {
      floatLoop.stop();
      pulseLoop.stop();
    };
  }, [shouldAnimate, floatAnim, pulseAnim]);

  const auraSize = Math.round(size * 0.88);
  const imgShadowStyle = glowOn && !locked
    ? Platform.select({
        ios: {
          shadowColor: meta.glowColor,
          shadowOpacity: size >= 64 ? 0.55 : 0.4,
          shadowRadius: Math.max(4, Math.round(size * 0.14)),
          shadowOffset: { width: 0, height: 2 },
        },
        android: {},
        default: {},
      })
    : null;

  return (
    <Animated.View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          opacity: locked ? 0.42 : 1,
          transform: shouldAnimate ? [{ translateY: floatAnim }] : undefined,
        },
        style,
      ]}
    >
      {glowOn && !locked && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.aura,
            {
              width: auraSize,
              height: auraSize,
              borderRadius: auraSize / 2,
              backgroundColor: meta.glowColor,
              opacity: shouldAnimate ? pulseAnim : (size >= 40 ? 0.24 : 0.18),
            },
          ]}
        />
      )}
      {glowOn && !locked && tierKey === 'emerald' && size >= 56 && (
        <View
          pointerEvents="none"
          style={[
            styles.emeraldAccentAura,
            {
              width: Math.round(size * 0.58),
              height: Math.round(size * 0.58),
              borderRadius: Math.round(size * 0.29),
              backgroundColor: meta.secondaryGlow,
            },
          ]}
        />
      )}
      <View style={[styles.imgHolder, { width: size, height: size }, imgShadowStyle]}>
        <Image
          source={source}
          style={{ width: size, height: size }}
          resizeMode="contain"
          accessibilityLabel={meta.name}
        />
      </View>
    </Animated.View>
  );
}

/**
 * Modal Selebrasi Naik Liga (Rank Up) — menampilkan emblem tier baru ukuran 120px
 */
export function RankUpCelebrationModal({ visible, newTier, prevTierName, onClose }) {
  const { theme, isDark } = useTheme();
  if (!visible || !newTier) return null;

  const tierKey = normalizeRankTier(newTier.id || newTier.name || newTier);
  const meta = RANK_TIER_META[tierKey] || RANK_TIER_META.gold;
  const titleName = (typeof newTier === 'object' && newTier.name) ? newTier.name : meta.name;

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.modalCard,
            {
              backgroundColor: theme.surface,
              borderColor: meta.borderColor,
            },
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: theme.surfaceAlt }]}
            accessibilityLabel="Tutup"
          >
            <Ionicons name="close" size={18} color={theme.text} />
          </TouchableOpacity>

          <Text style={[styles.kicker, { color: meta.accentColor }]}>
            PROMOSI LIGA EKONOMI
          </Text>

          <View style={styles.stage}>
            <LeagueRankEmblem tier={tierKey} size={120} showGlow={true} animate={true} />
          </View>

          <Text style={[styles.modalTitle, { color: theme.text }]}>
            Naik ke {titleName}!
          </Text>
          <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
            {prevTierName
              ? `Selamat! Kamu berhasil melampaui ${prevTierName} dan resmi memasuki divisi ${titleName}.`
              : `Selamat! Kamu resmi menembus divisi ${titleName}.`}
          </Text>

          <TouchableOpacity
            onPress={onClose}
            activeOpacity={0.85}
            style={[styles.ctaBtn, { backgroundColor: meta.accentColor }]}
          >
            <Ionicons name="sparkles" size={16} color="#FFFFFF" />
            <Text style={styles.ctaTxt}>Lanjutkan Pendakian!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  aura: {
    position: 'absolute',
  },
  emeraldAccentAura: {
    position: 'absolute',
    top: 2,
    opacity: 0.22,
  },
  imgHolder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.1,
    marginTop: 4,
  },
  stage: {
    marginVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalSub: {
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  ctaBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  ctaTxt: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '900',
  },
});
