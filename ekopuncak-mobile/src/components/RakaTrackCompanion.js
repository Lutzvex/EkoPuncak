// RakaTrackCompanion for React Native / Expo (v1.5.6d Web parity)
// 1 clean primary Raka per Pos on the open S-curve pocket, Animated (useNativeDriver: true),
// tap bounce + high-contrast tip bubble above Raka's head, ZERO "Tips"/"Info" pill below feet.

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getRakaPathAsset, normalizeRakaAssetKey } from '../data/raka-path-assets';
import {
  RAKA_POSE_LABELS,
  buildRakaContextualTip,
  cleanTipText,
} from '../utils/mountain-path-helpers';
import { triggerHaptic } from './ui';

export default function RakaTrackCompanion({
  poseKey = 'campfire',
  side = 'left',
  size = 104,
  posIndex = 1,
  chapterTitle = '',
  tipText = '',
  open = false,
  onToggleOpen,
  isDark = false,
  reduceMotion = false,
  hapticsOn = true,
  screenWidth = 375,
  style,
}) {
  const canonicalPose = normalizeRakaAssetKey(poseKey);
  const assetSource = getRakaPathAsset(canonicalPose);
  const poseLabel = RAKA_POSE_LABELS[canonicalPose] || RAKA_POSE_LABELS.campfire;
  const resolvedTip = cleanTipText(
    tipText || buildRakaContextualTip({ posIndex, chapterTitle, poseKey: canonicalPose })
  );

  // Native-driver Animated values for smooth 60 FPS idle breathing + micro-sway + tap bounce
  const idleProgress = useRef(new Animated.Value(0)).current;
  const bounceScale = useRef(new Animated.Value(1)).current;
  const bounceY = useRef(new Animated.Value(0)).current;
  const fxProgress = useRef(new Animated.Value(0)).current;
  const autoCloseTimerRef = useRef(null);

  useEffect(() => {
    if (reduceMotion) {
      idleProgress.setValue(0);
      fxProgress.setValue(0);
      return undefined;
    }

    const idleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleProgress, {
          toValue: 1,
          duration: 1550,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(idleProgress, {
          toValue: 0,
          duration: 1550,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    idleLoop.start();

    let fxLoop = null;
    if (canonicalPose === 'campfire' || canonicalPose === 'summit' || canonicalPose === 'chest') {
      fxLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(fxProgress, {
            toValue: 1,
            duration: 2100,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(fxProgress, {
            toValue: 0,
            duration: 100,
            useNativeDriver: true,
          }),
        ])
      );
      fxLoop.start();
    }

    return () => {
      idleLoop.stop();
      if (fxLoop) fxLoop.stop();
    };
  }, [canonicalPose, fxProgress, idleProgress, reduceMotion]);

  useEffect(() => {
    clearTimeout(autoCloseTimerRef.current);
    if (open) {
      autoCloseTimerRef.current = setTimeout(() => {
        onToggleOpen?.(false);
      }, 4200);
    }
    return () => clearTimeout(autoCloseTimerRef.current);
  }, [open, onToggleOpen]);

  const handlePress = () => {
    if (hapticsOn) triggerHaptic('selection');
    if (!reduceMotion) {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bounceScale, {
            toValue: 1.09,
            duration: 130,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(bounceY, {
            toValue: -7,
            duration: 130,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.spring(bounceScale, {
            toValue: 1,
            friction: 5,
            tension: 180,
            useNativeDriver: true,
          }),
          Animated.spring(bounceY, {
            toValue: 0,
            friction: 5,
            tension: 180,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
    onToggleOpen?.(!open);
  };

  const idleTranslateY = idleProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });
  const idleRotate = idleProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-1.2deg', '1.4deg', '-1.2deg'],
  });
  const totalTranslateY = Animated.add(idleTranslateY, bounceY);

  const emberY1 = fxProgress.interpolate({ inputRange: [0, 1], outputRange: [0, -24] });
  const emberOp1 = fxProgress.interpolate({ inputRange: [0, 0.3, 0.85, 1], outputRange: [0, 0.9, 0.5, 0] });
  const emberY2 = fxProgress.interpolate({ inputRange: [0, 1], outputRange: [4, -19] });
  const emberOp2 = fxProgress.interpolate({ inputRange: [0, 0.4, 0.9, 1], outputRange: [0, 0.75, 0.35, 0] });
  const sparkleScale = fxProgress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 1.15, 0.6] });
  const sparkleOp = fxProgress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.2, 0.95, 0.2] });

  const bubbleMaxW = Math.min(238, Math.max(190, Math.round(screenWidth - 44)));
  const bubbleBg = isDark ? '#0F172A' : '#FFFFFF';
  const bubbleBorder = isDark ? '#334155' : '#CBD5E1';
  const bubbleTitleColor = isDark ? '#34D399' : '#047857';
  const bubbleBodyColor = isDark ? '#F1F5F9' : '#1E293B';

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          zIndex: open ? 90 : 12,
          elevation: open ? 16 : 0,
        },
        style,
      ]}
    >
      {open ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.bubble,
            {
              bottom: size + 8,
              width: bubbleMaxW,
              backgroundColor: bubbleBg,
              borderColor: bubbleBorder,
              ...(side === 'left' ? { left: 0 } : { right: 0 }),
            },
          ]}
        >
          <View style={styles.bubbleHeader}>
            <Text style={[styles.bubbleEyebrow, { color: bubbleTitleColor }]}>
              TIPS RAKA · POS {posIndex}
            </Text>
            <Pressable
              onPress={() => onToggleOpen?.(false)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup tips Raka"
              style={styles.bubbleClose}
            >
              <Ionicons name="close" size={14} color={isDark ? '#94A3B8' : '#64748B'} />
            </Pressable>
          </View>
          <Text style={[styles.bubbleText, { color: bubbleBodyColor }]}>{resolvedTip}</Text>
          <View
            pointerEvents="none"
            style={[
              styles.bubbleCaret,
              {
                backgroundColor: bubbleBg,
                borderRightColor: bubbleBorder,
                borderBottomColor: bubbleBorder,
                ...(side === 'left' ? { left: 30 } : { right: 30 }),
              },
            ]}
          />
        </View>
      ) : null}

      <Pressable
        onPress={handlePress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${poseLabel}. Ketuk untuk melihat tips Pos ${posIndex}.`}
        style={[styles.trigger, { width: size, height: size }]}
      >
        {!reduceMotion && canonicalPose === 'campfire' ? (
          <View pointerEvents="none" style={styles.fxLayer}>
            <Animated.View
              style={[
                styles.emberDot,
                {
                  left: Math.round(size * 0.24),
                  bottom: Math.round(size * 0.34),
                  backgroundColor: '#FB923C',
                  opacity: emberOp1,
                  transform: [{ translateY: emberY1 }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.emberDotSm,
                {
                  left: Math.round(size * 0.38),
                  bottom: Math.round(size * 0.3),
                  backgroundColor: '#FDE047',
                  opacity: emberOp2,
                  transform: [{ translateY: emberY2 }],
                },
              ]}
            />
          </View>
        ) : null}

        {!reduceMotion && (canonicalPose === 'summit' || canonicalPose === 'chest') ? (
          <View pointerEvents="none" style={styles.fxLayer}>
            <Animated.View
              style={[
                styles.glintDiamond,
                {
                  top: 8,
                  right: 12,
                  opacity: sparkleOp,
                  transform: [{ scale: sparkleScale }, { rotate: '45deg' }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.glintDiamondSm,
                {
                  top: 22,
                  left: 10,
                  opacity: sparkleOp,
                  transform: [{ scale: sparkleScale }, { rotate: '45deg' }],
                },
              ]}
            />
          </View>
        ) : null}

        <Animated.View
          style={[
            styles.imgHolder,
            {
              width: size,
              height: size,
              transform: [
                { translateY: totalTranslateY },
                { rotate: idleRotate },
                { scale: bounceScale },
              ],
            },
          ]}
        >
          <Image
            source={assetSource}
            style={{ width: size, height: size }}
            resizeMode="contain"
          />
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trigger: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imgHolder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fxLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  emberDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  emberDotSm: {
    position: 'absolute',
    width: 4.5,
    height: 4.5,
    borderRadius: 2.5,
  },
  glintDiamond: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: '#FACC15',
  },
  glintDiamondSm: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 1.5,
    backgroundColor: '#FEF08A',
  },
  bubble: {
    position: 'absolute',
    zIndex: 99,
    elevation: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  bubbleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  bubbleEyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  bubbleClose: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleText: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  bubbleCaret: {
    position: 'absolute',
    bottom: -6,
    width: 11,
    height: 11,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    transform: [{ rotate: '45deg' }],
  },
});
