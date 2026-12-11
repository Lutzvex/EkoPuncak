// AdaptiveStudentTabBar — Premium Animated Floating Tactile Dock + Raised Soluna 3D Orb.
// 60 FPS Reanimated 4.x + LottieEffect micro-animations (Duolingo + Finch grade):
// - Compact (< 600dp, Phone) & Medium (600-839dp, Portrait Tablet maxWidth 500):
//     Sleek Floating Tactile Capsule Dock (minHeight 56, borderRadius 24, 3D bottom lip 3dp, normal layout flow).
// - Expanded (>= 840dp, Landscape Tablet):
//     Matching Left Floating Tactile Navigation Rail with vertical magnetic pill glide.
// - Magnetic Sliding Active Pill (spring glide + subtle liquid stretch + bottom emerald indicator bar).
// - Unique per-tab icon micro-animations (Beranda hop, Belajar book-sway, Ruang double-bounce, Profil pop-nod).
// - Center Soluna 3D Hero Orb (48x48 raised gradient sphere, idle levitation + violet breathing aura,
//   3D tactile press physics, spin-pop icon, wobbling golden 3D pill badge, and Lottie sparkle-burst).
// - 100% Reduce Motion & Reanimated 4.x compliant (zero BlurView, zero render-time .value access, zero deps warnings).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import useResponsive from '../../hooks/useResponsive';
import { MIN_TOUCH_TARGET, radius } from '../../theme/tokens';
import SunMoonIcon from '../SunMoonIcon';
import LottieEffect from './LottieEffect';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

const TAB_META = {
  Beranda: { label: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  Belajar: { label: 'Belajar', icon: 'book-outline', activeIcon: 'book' },
  SolunaTab: { label: 'Soluna', isSoluna: true },
  Ruang: { label: 'Ruang', icon: 'people-outline', activeIcon: 'people' },
  Profil: { label: 'Profil', icon: 'person-circle-outline', activeIcon: 'person-circle' },
};

const GLIDE_SPRING = Object.freeze({
  damping: 16,
  stiffness: 260,
  mass: 0.85,
});

const ICON_SPRING = Object.freeze({
  damping: 13,
  stiffness: 340,
  mass: 0.85,
});

const PRESS_SPRING = Object.freeze({
  damping: 14,
  stiffness: 360,
  mass: 0.85,
});

/**
 * Standard Tactile Navigation Item with press squish (70ms), spring release,
 * bottom emerald indicator bar (scaleX 0 -> 1), and unique per-tab active icon micro-animation.
 */
function TactileNavItem({
  routeName,
  meta,
  isFocused,
  vertical,
  isDark,
  reduceMotion,
  onPress,
  onLongPress,
  onSlotLayout,
  accessibilityLabel,
}) {
  const pressScale = useSharedValue(1);
  const pressY = useSharedValue(0);
  const iconY = useSharedValue(0);
  const iconScaleX = useSharedValue(1);
  const iconScaleY = useSharedValue(1);
  const iconRotate = useSharedValue(0);
  const indicatorScaleX = useSharedValue(isFocused ? 1 : 0);

  const prevFocusedRef = useRef(isFocused);

  // Trigger unique per-tab micro-animation on becoming active + emerald bar bloom
  useEffect(() => {
    const justActivated = isFocused && !prevFocusedRef.current;
    prevFocusedRef.current = isFocused;

    if (reduceMotion) {
      cancelAnimation(indicatorScaleX);
      indicatorScaleX.value = isFocused ? 1 : 0;
      iconY.value = 0;
      iconScaleX.value = 1;
      iconScaleY.value = 1;
      iconRotate.value = 0;
      return;
    }

    indicatorScaleX.value = isFocused
      ? withSpring(1, ICON_SPRING)
      : withTiming(0, { duration: 140, easing: Easing.out(Easing.quad) });

    if (!justActivated) return;

    cancelAnimation(iconY);
    cancelAnimation(iconScaleX);
    cancelAnimation(iconScaleY);
    cancelAnimation(iconRotate);

    if (routeName === 'Beranda') {
      // Cheerful squash-and-stretch hop
      iconScaleX.value = withSequence(
        withTiming(1.18, { duration: 65, easing: Easing.out(Easing.quad) }),
        withSpring(0.9, ICON_SPRING),
        withSpring(1, ICON_SPRING)
      );
      iconScaleY.value = withSequence(
        withTiming(0.84, { duration: 65, easing: Easing.out(Easing.quad) }),
        withSpring(1.14, ICON_SPRING),
        withSpring(1, ICON_SPRING)
      );
      iconY.value = withSequence(
        withTiming(1.5, { duration: 65, easing: Easing.out(Easing.quad) }),
        withSpring(-4.5, ICON_SPRING),
        withSpring(0, ICON_SPRING)
      );
    } else if (routeName === 'Belajar') {
      // Gentle book-page opening sway
      iconRotate.value = withSequence(
        withTiming(-12, { duration: 85, easing: Easing.out(Easing.quad) }),
        withTiming(9, { duration: 105, easing: Easing.inOut(Easing.quad) }),
        withSpring(0, ICON_SPRING)
      );
      iconScaleX.value = withSequence(
        withTiming(1.12, { duration: 95, easing: Easing.out(Easing.quad) }),
        withSpring(1, ICON_SPRING)
      );
      iconScaleY.value = withSequence(
        withTiming(1.12, { duration: 95, easing: Easing.out(Easing.quad) }),
        withSpring(1, ICON_SPRING)
      );
    } else if (routeName === 'Ruang') {
      // Friendly double-bounce greeting
      iconY.value = withSequence(
        withTiming(-5, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 85, easing: Easing.in(Easing.quad) }),
        withTiming(-2.5, { duration: 80, easing: Easing.out(Easing.quad) }),
        withSpring(0, ICON_SPRING)
      );
    } else {
      // Profil — confident pop nod
      iconScaleX.value = withSequence(
        withTiming(0.9, { duration: 60, easing: Easing.out(Easing.quad) }),
        withSpring(1.15, ICON_SPRING),
        withSpring(1, ICON_SPRING)
      );
      iconScaleY.value = withSequence(
        withTiming(0.9, { duration: 60, easing: Easing.out(Easing.quad) }),
        withSpring(1.15, ICON_SPRING),
        withSpring(1, ICON_SPRING)
      );
      iconRotate.value = withSequence(
        withTiming(8, { duration: 95, easing: Easing.out(Easing.quad) }),
        withSpring(0, ICON_SPRING)
      );
    }
  }, [isFocused, reduceMotion, routeName]);

  useEffect(() => {
    return () => {
      cancelAnimation(pressScale);
      cancelAnimation(pressY);
      cancelAnimation(iconY);
      cancelAnimation(iconScaleX);
      cancelAnimation(iconScaleY);
      cancelAnimation(iconRotate);
      cancelAnimation(indicatorScaleX);
    };
  }, []);

  const handlePressIn = useCallback(() => {
    if (reduceMotion) return;
    pressScale.value = withTiming(0.88, { duration: 70, easing: Easing.out(Easing.quad) });
    pressY.value = withTiming(2, { duration: 70, easing: Easing.out(Easing.quad) });
  }, [reduceMotion]);

  const handlePressOut = useCallback(() => {
    if (reduceMotion) return;
    pressScale.value = withSpring(1, PRESS_SPRING);
    pressY.value = withSpring(0, PRESS_SPRING);
  }, [reduceMotion]);

  const handleLayout = useCallback(
    (event) => {
      const { x, y, width, height } = event.nativeEvent.layout;
      onSlotLayout?.(routeName, { x, y, width, height });
    },
    [onSlotLayout, routeName]
  );

  const pressAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressY.value }, { scale: pressScale.value }],
  }));

  const iconAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: iconY.value },
      { scaleX: iconScaleX.value },
      { scaleY: iconScaleY.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  const indicatorAnimStyle = useAnimatedStyle(() => ({
    opacity: indicatorScaleX.value,
    transform: [{ scaleX: indicatorScaleX.value }],
  }));

  const activeColor = isDark ? '#34D399' : '#059669';
  const inactiveColor = isDark ? '#8FA89D' : '#64748B';
  const tintColor = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable
      onLayout={handleLayout}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={accessibilityLabel || meta.label}
      style={vertical ? styles.railItem : styles.barItem}
    >
      <Animated.View style={[styles.navItemInner, pressAnimStyle]}>
        <Animated.View style={[styles.stdIconSlot, iconAnimStyle]}>
          <Ionicons
            name={isFocused ? meta.activeIcon : meta.icon}
            size={20}
            color={tintColor}
          />
        </Animated.View>

        <Text
          style={[
            styles.tabLabel,
            {
              color: tintColor,
              fontWeight: isFocused ? '700' : '600',
            },
          ]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.08}
        >
          {meta.label}
        </Text>

        {/* Crisp Emerald Bottom Indicator Bar blooming from center */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeBarDot,
            { backgroundColor: '#10B981' },
            indicatorAnimStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

/**
 * Center Raised Soluna 3D Hero Orb:
 * - 48x48 sphere (44x44 in compact left rail) raised -14dp above dock with 3dp surface-matched cutout ring
 * - Idle levitation (±2.5dp) + breathing violet aura ring (auto-paused under Reduce Motion)
 * - 3D press sink (translateY +3, borderBottomWidth 4 -> 1) + spin-pop icon + wobbling golden 3D badge + Lottie sparkle-burst
 */
function SolunaOrbItem({
  isFocused,
  vertical,
  isDark,
  dockBg,
  reduceMotion,
  onPress,
  onLongPress,
  accessibilityLabel,
}) {
  const [burstKey, setBurstKey] = useState(0);
  const [burstVisible, setBurstVisible] = useState(false);
  const burstTimerRef = useRef(null);

  const levitateY = useSharedValue(0);
  const auraScale = useSharedValue(1);
  const auraOpacity = useSharedValue(0);
  const orbPress = useSharedValue(0);
  const iconSpin = useSharedValue(0);
  const iconPop = useSharedValue(1);
  const badgeWobble = useSharedValue(0);
  const badgePop = useSharedValue(1);

  // Idle levitation + breathing violet aura loops
  useEffect(() => {
    cancelAnimation(levitateY);
    cancelAnimation(auraScale);
    cancelAnimation(auraOpacity);

    if (reduceMotion) {
      levitateY.value = 0;
      auraScale.value = 1.06;
      auraOpacity.value = 0.2;
      return undefined;
    }

    levitateY.value = withRepeat(
      withSequence(
        withTiming(-2.5, { duration: 1100, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1100, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    auraScale.value = 1;
    auraOpacity.value = 0.55;
    auraScale.value = withRepeat(
      withSequence(
        withTiming(1.24, { duration: 2400, easing: Easing.out(Easing.quad) }),
        withDelay(200, withTiming(1, { duration: 0 }))
      ),
      -1,
      false
    );
    auraOpacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 2400, easing: Easing.out(Easing.quad) }),
        withDelay(200, withTiming(0.55, { duration: 0 }))
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(levitateY);
      cancelAnimation(auraScale);
      cancelAnimation(auraOpacity);
    };
  }, [reduceMotion]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
      cancelAnimation(orbPress);
      cancelAnimation(iconSpin);
      cancelAnimation(iconPop);
      cancelAnimation(badgeWobble);
      cancelAnimation(badgePop);
    };
  }, []);

  const handlePressIn = useCallback(() => {
    triggerHaptic('light');
    if (reduceMotion) return;
    orbPress.value = withTiming(1, { duration: 75, easing: Easing.out(Easing.quad) });
  }, [reduceMotion]);

  const handlePressOut = useCallback(() => {
    if (reduceMotion) return;
    orbPress.value = withSpring(0, PRESS_SPRING);
  }, [reduceMotion]);

  const handleOrbPress = useCallback(() => {
    if (!reduceMotion) {
      cancelAnimation(iconSpin);
      cancelAnimation(iconPop);
      cancelAnimation(badgeWobble);
      cancelAnimation(badgePop);

      iconSpin.value = 0;
      iconSpin.value = withTiming(360, { duration: 480, easing: Easing.out(Easing.cubic) });
      iconPop.value = withSequence(
        withTiming(1.22, { duration: 130, easing: Easing.out(Easing.quad) }),
        withSpring(1, ICON_SPRING)
      );
      badgeWobble.value = withSequence(
        withTiming(-8, { duration: 75, easing: Easing.out(Easing.quad) }),
        withTiming(8, { duration: 95, easing: Easing.inOut(Easing.quad) }),
        withSpring(0, ICON_SPRING)
      );
      badgePop.value = withSequence(
        withTiming(1.16, { duration: 90, easing: Easing.out(Easing.quad) }),
        withSpring(1, ICON_SPRING)
      );

      setBurstKey((prev) => prev + 1);
      setBurstVisible(true);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => setBurstVisible(false), 760);
    }

    onPress?.();
  }, [onPress, reduceMotion]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: levitateY.value }],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    opacity: auraOpacity.value,
    transform: [{ scale: auraScale.value }],
  }));

  const orb3DStyle = useAnimatedStyle(() => ({
    borderBottomWidth: 4 - orbPress.value * 3,
    transform: [{ translateY: orbPress.value * 3 }],
  }));

  const iconSpinStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconPop.value }, { rotate: `${iconSpin.value}deg` }],
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgePop.value }, { rotate: `${badgeWobble.value}deg` }],
  }));

  const orbSize = vertical ? 44 : 48;
  const ringSize = orbSize + 6;
  const labelColor = isDark ? '#C4B5FD' : '#6D28D9';

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handleOrbPress}
      onLongPress={onLongPress}
      hitSlop={vertical ? undefined : { top: 20, bottom: 4, left: 6, right: 6 }}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={accessibilityLabel || 'Soluna 3D'}
      style={vertical ? styles.railItem : styles.barItem}
    >
      <View style={styles.navItemInner}>
        <View
          style={[
            styles.orbHost,
            vertical
              ? {
                  width: ringSize,
                  height: ringSize,
                  justifyContent: 'center',
                }
              : {
                  marginTop: -14,
                  width: ringSize,
                  height: 36,
                  justifyContent: 'flex-end',
                },
          ]}
        >
          {/* Shared concentric anchor for aura, Lottie burst, levitating sphere, and 3D badge */}
          <View
            style={[
              styles.orbCenterAnchor,
              {
                width: ringSize,
                height: ringSize,
                marginBottom: vertical ? 0 : -3,
              },
            ]}
          >
            {/* Non-blocking Lottie Sparkle Burst behind orb on tap */}
            {burstVisible ? (
              <View pointerEvents="none" style={styles.orbBurstWrap}>
                <LottieEffect
                  name="sparkle-burst"
                  size={82}
                  loop={false}
                  playKey={burstKey}
                />
              </View>
            ) : null}

            {/* Breathing Violet Aura Ring */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.orbAura,
                {
                  width: orbSize,
                  height: orbSize,
                  borderRadius: orbSize / 2,
                  backgroundColor: 'rgba(139, 92, 246, 0.30)',
                },
                auraStyle,
              ]}
            />

            {/* Levitating Cutout Halo + 3D Pressed Gradient Sphere */}
            <Animated.View style={[styles.orbFloatWrap, floatStyle]}>
              <View
                style={[
                  styles.orbCutoutRing,
                  {
                    width: ringSize,
                    height: ringSize,
                    borderRadius: ringSize / 2,
                    borderColor: dockBg,
                    backgroundColor: dockBg,
                  },
                ]}
              >
                <Animated.View
                  style={[
                    styles.orbShell,
                    {
                      width: orbSize,
                      height: orbSize,
                      borderRadius: orbSize / 2,
                      borderBottomColor: '#4C1D95',
                    },
                    orb3DStyle,
                  ]}
                >
                  <LinearGradient
                    colors={['#9333EA', '#7C3AED', '#5B21B6']}
                    start={{ x: 0.15, y: 0 }}
                    end={{ x: 0.85, y: 1 }}
                    style={[styles.orbGradientFill, { borderRadius: orbSize / 2 }]}
                  >
                    <Animated.View style={iconSpinStyle}>
                      <SunMoonIcon size={vertical ? 19 : 21} color="#FFFFFF" strokeWidth={2.3} />
                    </Animated.View>
                  </LinearGradient>
                </Animated.View>
              </View>

              {/* Golden 3D Mini Pill Badge — guaranteed unclipped */}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.badge3d,
                  {
                    backgroundColor: '#FBBF24',
                    borderColor: dockBg,
                  },
                  badgeStyle,
                ]}
              >
                <Text style={styles.badge3dTxt} maxFontSizeMultiplier={1}>
                  3D
                </Text>
              </Animated.View>
            </Animated.View>
          </View>
        </View>

        <Text
          style={[
            styles.tabLabel,
            styles.solunaLabel,
            { color: labelColor },
          ]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.08}
        >
          Soluna
        </Text>

        {/* Matches activeBarDot height (3dp) so Soluna label shares exact horizontal baseline with all 4 sibling tabs */}
        <View pointerEvents="none" style={styles.activeBarDotSpacer} />
      </View>
    </Pressable>
  );
}

/**
 * Magnetic Sliding Active Pill sitting behind the 4 standard tabs.
 * Smooth spring glide along X (dock) or Y (rail) with subtle liquid stretch,
 * fading out gently when the center Soluna orb is active.
 */
function MagneticActivePill({ activeLayout, isSolunaActive, vertical, isDark, reduceMotion }) {
  const posX = useSharedValue(0);
  const posY = useSharedValue(0);
  const pillW = useSharedValue(0);
  const pillH = useSharedValue(0);
  const stretchX = useSharedValue(1);
  const stretchY = useSharedValue(1);
  const visibility = useSharedValue(0);

  const hasInitializedRef = useRef(false);

  useEffect(() => {
    if (isSolunaActive || !activeLayout || activeLayout.width <= 0 || activeLayout.height <= 0) {
      if (reduceMotion) {
        visibility.value = 0;
      } else {
        visibility.value = withTiming(0, { duration: 160, easing: Easing.out(Easing.quad) });
      }
      return;
    }

    const insetX = vertical ? 5 : 4;
    const insetY = vertical ? 3 : 4;
    const targetX = activeLayout.x + insetX;
    const targetY = activeLayout.y + insetY;
    const targetW = Math.max(36, activeLayout.width - insetX * 2);
    const targetH = Math.max(38, activeLayout.height - insetY * 2);

    if (!hasInitializedRef.current || reduceMotion) {
      hasInitializedRef.current = true;
      posX.value = targetX;
      posY.value = targetY;
      pillW.value = targetW;
      pillH.value = targetH;
      stretchX.value = 1;
      stretchY.value = 1;
      visibility.value = 1;
      return;
    }

    posX.value = withSpring(targetX, GLIDE_SPRING);
    posY.value = withSpring(targetY, GLIDE_SPRING);
    pillW.value = withSpring(targetW, GLIDE_SPRING);
    pillH.value = withSpring(targetH, GLIDE_SPRING);
    visibility.value = withSpring(1, GLIDE_SPRING);

    // Subtle liquid stretch during glide
    if (vertical) {
      stretchY.value = withSequence(
        withTiming(1.12, { duration: 95, easing: Easing.out(Easing.quad) }),
        withSpring(1, GLIDE_SPRING)
      );
    } else {
      stretchX.value = withSequence(
        withTiming(1.14, { duration: 95, easing: Easing.out(Easing.quad) }),
        withSpring(1, GLIDE_SPRING)
      );
    }
  }, [activeLayout, isSolunaActive, reduceMotion, vertical]);

  useEffect(() => {
    return () => {
      cancelAnimation(posX);
      cancelAnimation(posY);
      cancelAnimation(pillW);
      cancelAnimation(pillH);
      cancelAnimation(stretchX);
      cancelAnimation(stretchY);
      cancelAnimation(visibility);
    };
  }, []);

  const pillAnimStyle = useAnimatedStyle(() => {
    const scaleVis = 0.85 + visibility.value * 0.15;
    return {
      opacity: visibility.value,
      width: pillW.value,
      height: pillH.value,
      transform: [
        { translateX: posX.value },
        { translateY: posY.value },
        { scaleX: stretchX.value * scaleVis },
        { scaleY: stretchY.value * scaleVis },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.magneticPill,
        {
          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.22)' : '#D1FAE5',
          borderColor: isDark ? 'rgba(52, 211, 153, 0.42)' : '#6EE7B7',
        },
        pillAnimStyle,
      ]}
    />
  );
}

export default function AdaptiveStudentTabBar({ state, descriptors, navigation }) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const { navMode, insets } = useResponsive();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [slotLayouts, setSlotLayouts] = useState({});
  const solunaNavTimerRef = useRef(null);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvt, () => setKeyboardOpen(true));
    const subHide = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => {
      subShow.remove();
      subHide.remove();
      if (solunaNavTimerRef.current) clearTimeout(solunaNavTimerRef.current);
    };
  }, []);

  // Reset cached coordinates whenever layout orientation switches between rail and horizontal dock
  const isRail = navMode === 'rail';
  useEffect(() => {
    setSlotLayouts({});
  }, [isRail]);

  const handleSlotLayout = useCallback((routeName, layout) => {
    setSlotLayouts((prev) => {
      const cur = prev[routeName];
      if (
        cur &&
        Math.abs(cur.x - layout.x) < 0.5 &&
        Math.abs(cur.y - layout.y) < 0.5 &&
        Math.abs(cur.width - layout.width) < 0.5 &&
        Math.abs(cur.height - layout.height) < 0.5
      ) {
        return prev;
      }
      return { ...prev, [routeName]: layout };
    });
  }, []);

  // Hide horizontal bottom dock when soft keyboard is open (keeps landscape left rail steady)
  if (keyboardOpen && !isRail) {
    return null;
  }

  const activeRoute = state.routes[state.index];
  const activeTabBarStyle = activeRoute
    ? StyleSheet.flatten(descriptors?.[activeRoute.key]?.options?.tabBarStyle)
    : null;
  if (activeTabBarStyle?.display === 'none') {
    return null;
  }

  const handleTabPress = (route, isFocused) => {
    if (route.name === 'SolunaTab') {
      navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      // Give the 3D press bounce + icon spin-pop + Lottie sparkle a crisp 120ms beat before opening Soluna
      if (solunaNavTimerRef.current) clearTimeout(solunaNavTimerRef.current);
      const openSoluna = () => {
        const parentNav = navigation.getParent?.();
        if (parentNav && typeof parentNav.navigate === 'function') {
          parentNav.navigate('Soluna');
        } else {
          navigation.navigate('Soluna');
        }
      };
      if (effectiveReduceMotion) {
        openSoluna();
      } else {
        solunaNavTimerRef.current = setTimeout(openSoluna, 120);
      }
      return;
    }

    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (event.defaultPrevented) {
      return;
    }

    triggerHaptic('selection');

    if (!isFocused) {
      navigation.navigate(route.name, route.params);
    }
  };

  const isSolunaActive = activeRoute?.name === 'SolunaTab';
  const activeLayout = activeRoute ? slotLayouts[activeRoute.name] : null;

  const dockBg = isDark ? '#14201C' : '#FFFFFF';
  const dockSurfaceStyle = isDark
    ? {
        backgroundColor: '#14201C',
        borderColor: '#253D34',
        borderBottomColor: '#0B1310',
      }
    : {
        backgroundColor: '#FFFFFF',
        borderColor: '#D4E7DE',
        borderBottomColor: '#BBD8CB',
      };

  const renderRouteItem = (route, idx, vertical) => {
    const isFocused = state.index === idx;
    const meta = TAB_META[route.name] || {
      label: route.name,
      icon: 'ellipse-outline',
      activeIcon: 'ellipse',
    };
    const accessibilityLabel = descriptors?.[route.key]?.options?.tabBarAccessibilityLabel;
    const handleLong = () =>
      navigation.emit({
        type: 'tabLongPress',
        target: route.key,
      });

    if (meta.isSoluna) {
      return (
        <SolunaOrbItem
          key={route.key}
          isFocused={isFocused}
          vertical={vertical}
          isDark={isDark}
          dockBg={dockBg}
          reduceMotion={effectiveReduceMotion}
          onPress={() => handleTabPress(route, isFocused)}
          onLongPress={handleLong}
          accessibilityLabel={accessibilityLabel}
        />
      );
    }

    return (
      <TactileNavItem
        key={route.key}
        routeName={route.name}
        meta={meta}
        isFocused={isFocused}
        vertical={vertical}
        isDark={isDark}
        reduceMotion={effectiveReduceMotion}
        onPress={() => handleTabPress(route, isFocused)}
        onLongPress={handleLong}
        onSlotLayout={handleSlotLayout}
        accessibilityLabel={accessibilityLabel}
      />
    );
  };

  // 1. EXPANDED (>= 840dp — Landscape Tablet): Floating Tactile Navigation Rail on the left
  if (isRail) {
    const railTop = Math.max(insets.top, Platform.OS === 'android' ? 20 : 14) + 8;
    const railBottom = Math.max(insets.bottom, 12);
    const railLeft = Math.max(insets.left, 10);

    return (
      <View
        style={[
          styles.railOuter,
          {
            backgroundColor: theme.bg,
            paddingLeft: railLeft,
            paddingTop: railTop,
            paddingBottom: railBottom,
          },
        ]}
      >
        <View
          style={[
            styles.railCapsule,
            !isDark && styles.dockShadowLight,
            dockSurfaceStyle,
          ]}
          accessibilityRole="tablist"
        >
          <MagneticActivePill
            activeLayout={activeLayout}
            isSolunaActive={isSolunaActive}
            vertical
            isDark={isDark}
            reduceMotion={effectiveReduceMotion}
          />
          {state.routes.map((route, idx) => renderRouteItem(route, idx, true))}
        </View>
      </View>
    );
  }

  // 2. COMPACT (< 600dp — Phone) & MEDIUM (600-839dp — Portrait Tablet maxWidth 500):
  // Floating Tactile Capsule Dock in normal layout flow so zero screen content is ever covered.
  const isMediumDock = navMode === 'dock';
  return (
    <View
      style={[
        styles.dockOuter,
        {
          backgroundColor: theme.bg,
          paddingBottom: Math.max(insets.bottom, 6),
        },
      ]}
    >
      <View
        style={[
          styles.dockCapsule,
          !isDark && styles.dockShadowLight,
          dockSurfaceStyle,
          isMediumDock && styles.dockTabletLimit,
        ]}
        accessibilityRole="tablist"
      >
        <MagneticActivePill
          activeLayout={activeLayout}
          isSolunaActive={isSolunaActive}
          vertical={false}
          isDark={isDark}
          reduceMotion={effectiveReduceMotion}
        />
        {state.routes.map((route, idx) => renderRouteItem(route, idx, false))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Outer wrapper in normal flow (zero bottom overlap, visible overflow for raised Soluna orb)
  dockOuter: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingTop: 8,
    overflow: 'visible',
  },
  dockCapsule: {
    position: 'relative',
    width: '100%',
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    overflow: 'visible',
  },
  dockTabletLimit: {
    maxWidth: 500,
    alignSelf: 'center',
    width: '100%',
  },
  dockShadowLight: {
    elevation: 6,
    shadowColor: '#064E3B',
    shadowOpacity: 0.11,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  // Landscape Tablet Floating Tactile Rail
  railOuter: {
    paddingRight: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'visible',
  },
  railCapsule: {
    position: 'relative',
    width: 74,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    alignItems: 'center',
    gap: 6,
    overflow: 'visible',
  },
  // Magnetic Sliding Active Pill (Layer 0 behind tabs)
  magneticPill: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: 16,
    borderWidth: 1,
    zIndex: 0,
  },
  // Tab Slots (Layer 1 above Magnetic Pill)
  barItem: {
    flex: 1,
    minHeight: 51,
    minWidth: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 6,
    paddingBottom: 2,
    zIndex: 1,
    overflow: 'visible',
  },
  railItem: {
    width: '100%',
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    zIndex: 1,
    overflow: 'visible',
  },
  navItemInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1.5,
  },
  stdIconSlot: {
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBarDot: {
    width: 16,
    height: 2.5,
    borderRadius: 1.5,
  },
  activeBarDotSpacer: {
    width: 16,
    height: 2.5,
  },
  tabLabel: {
    fontSize: 10.5,
    lineHeight: 13,
    letterSpacing: 0.1,
    textAlign: 'center',
  },
  // Raised Soluna 3D Hero Orb
  orbHost: {
    position: 'relative',
    alignItems: 'center',
    overflow: 'visible',
  },
  orbCenterAnchor: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  orbAura: {
    position: 'absolute',
    zIndex: 0,
  },
  orbBurstWrap: {
    position: 'absolute',
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  orbFloatWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
    zIndex: 2,
  },
  orbCutoutRing: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbShell: {
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#7C3AED',
    shadowOpacity: 0.38,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  orbGradientFill: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge3d: {
    position: 'absolute',
    top: -3,
    right: -5,
    paddingHorizontal: 4.5,
    paddingVertical: 1,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  badge3dTxt: {
    color: '#1C1917',
    fontSize: 8,
    lineHeight: 10,
    fontWeight: '900',
    letterSpacing: 0.25,
  },
  solunaLabel: {
    fontWeight: '800',
  },
});
