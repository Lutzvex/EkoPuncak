// AdaptiveStudentTabBar - Minimalist Floating Pill bottom navigation & matching tablet left rail.
// - Phone (< 600dp) & Portrait Tablet (600-839dp, centered maxWidth 480):
//     Full capsule floating pill (borderRadius 999, height 66dp) in normal layout flow above insets.bottom.
// - Landscape Tablet (>= 840dp):
//     Matching Left Floating Navigation Rail with identical 5 equal-weight routes.
// - 5 symmetric student routes (Beranda, Belajar, SolunaTab, Ruang, Profil), zero protruding orb,
//   zero noisy active background pill, WCAG AA >= 4.5:1 Light & Dark tokens, 48dp+ touch targets,
//   soft Reanimated press feedback, haptic selection, keyboard auto-hide, and full reduceMotion support.

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import useResponsive from '../../hooks/useResponsive';
import { useOnboarding } from '../../context/OnboardingContext';
import { MIN_TOUCH_TARGET } from '../../theme/tokens';
import { triggerHaptic, useUiRuntime } from './uiRuntime';

const TAB_META = {
  Beranda: { label: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  Belajar: { label: 'Belajar', icon: 'book-outline', activeIcon: 'book' },
  SolunaTab: { label: 'Soluna', icon: 'sparkles-outline', activeIcon: 'sparkles', isSoluna: true },
  Ruang: { label: 'Ruang', icon: 'people-outline', activeIcon: 'people' },
  Profil: { label: 'Profil', icon: 'person-outline', activeIcon: 'person' },
};

const PRESS_SPRING = Object.freeze({
  damping: 18,
  stiffness: 380,
  mass: 0.85,
});

function FloatingPillTabItem({
  meta,
  isFocused,
  vertical,
  isDark,
  reduceMotion,
  onPress,
  onLongPress,
  accessibilityLabel,
}) {
  const pressScale = useSharedValue(1);

  useEffect(() => {
    return () => {
      cancelAnimation(pressScale);
    };
  }, [pressScale]);

  const handlePressIn = useCallback(() => {
    if (reduceMotion) return;
    pressScale.value = withTiming(0.93, { duration: 75, easing: Easing.out(Easing.quad) });
  }, [pressScale, reduceMotion]);

  const handlePressOut = useCallback(() => {
    if (reduceMotion) return;
    pressScale.value = withSpring(1, PRESS_SPRING);
  }, [pressScale, reduceMotion]);

  const pressAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  // WCAG AA verified pairings:
  // Light: #102318 on #FFFFFF (16.46:1) | #526A5E on #FFFFFF (5.86:1)
  // Dark:  #58CC02 on #131F1A (8.12:1)  | #8AA596 on #131F1A (6.38:1)
  const activeColor = isDark ? '#58CC02' : '#102318';
  const inactiveColor = isDark ? '#8AA596' : '#526A5E';
  const tintColor = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={accessibilityLabel || meta.label}
      style={({ pressed }) => [
        vertical ? styles.railItem : styles.barItem,
        reduceMotion && pressed ? styles.reducedPressFeedback : null,
      ]}
    >
      <Animated.View style={[styles.navItemInner, pressAnimStyle]}>
        <Ionicons
          name={isFocused ? meta.activeIcon : meta.icon}
          size={23}
          color={tintColor}
        />
        <Text
          style={[
            styles.tabLabel,
            {
              color: tintColor,
              fontWeight: isFocused ? '700' : '500',
            },
          ]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
        >
          {meta.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

export default function AdaptiveStudentTabBar({ state, descriptors, navigation }) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const { navMode, insets } = useResponsive();
  const ob = useOnboarding();
  const tabBarSpotlightRef = useRef(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    if (!ob) return undefined;
    ob.registerSpotlightTarget?.('student_tab_bar', tabBarSpotlightRef);
    return () => {
      ob.unregisterSpotlightTarget?.('student_tab_bar', tabBarSpotlightRef);
    };
  }, [ob]);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvt, () => setKeyboardOpen(true));
    const subHide = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  const isRail = navMode === 'rail';

  // Hide horizontal floating pill when soft keyboard is open (keeps landscape left rail steady)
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
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (route.name === 'SolunaTab') {
      triggerHaptic('selection');
      const parentNav = navigation.getParent?.();
      if (parentNav && typeof parentNav.navigate === 'function') {
        parentNav.navigate('Soluna');
      } else {
        navigation.navigate('Soluna');
      }
      return;
    }

    if (event.defaultPrevented) {
      return;
    }

    triggerHaptic('selection');

    if (!isFocused) {
      navigation.navigate(route.name, route.params);
    }
  };

  const pillSurfaceStyle = isDark
    ? {
        backgroundColor: '#131F1A',
        borderColor: '#22362D',
        borderWidth: 1,
      }
    : {
        backgroundColor: '#FFFFFF',
        borderColor: 'rgba(16, 35, 24, 0.06)',
        borderWidth: 1,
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

    return (
      <FloatingPillTabItem
        key={route.key}
        meta={meta}
        isFocused={isFocused}
        vertical={vertical}
        isDark={isDark}
        reduceMotion={effectiveReduceMotion}
        onPress={() => handleTabPress(route, isFocused)}
        onLongPress={handleLong}
        accessibilityLabel={accessibilityLabel}
      />
    );
  };

  // 1. EXPANDED (>= 840dp, Landscape Tablet): Floating Left Navigation Rail
  if (isRail) {
    const railTop = Math.max(insets.top, Platform.OS === 'android' ? 20 : 14) + 8;
    const railBottom = Math.max(insets.bottom, 12);
    const railLeft = Math.max(insets.left, 12);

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
          ref={tabBarSpotlightRef}
          collapsable={false}
          style={[
            styles.railPill,
            !isDark && styles.pillShadowLight,
            pillSurfaceStyle,
          ]}
          accessibilityRole="tablist"
        >
          {state.routes.map((route, idx) => renderRouteItem(route, idx, true))}
        </View>
      </View>
    );
  }

  // 2. COMPACT (< 600dp, Phone) & MEDIUM (600-839dp, Portrait Tablet centered maxWidth 480):
  // Clean Floating Pill Dock sitting in normal layout flow above insets.bottom so zero screen content is obscured.
  const isMediumDock = navMode === 'dock';
  return (
    <View
      style={[
        styles.dockOuter,
        {
          backgroundColor: theme.bg,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      <View
        ref={tabBarSpotlightRef}
        collapsable={false}
        style={[
          styles.dockPill,
          !isDark && styles.pillShadowLight,
          pillSurfaceStyle,
          isMediumDock && styles.dockTabletLimit,
        ]}
        accessibilityRole="tablist"
      >
        {state.routes.map((route, idx) => renderRouteItem(route, idx, false))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dockOuter: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 8,
  },
  dockPill: {
    width: '100%',
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  dockTabletLimit: {
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
  pillShadowLight: {
    elevation: 6,
    shadowColor: '#0F1B17',
    shadowOpacity: 0.09,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  railOuter: {
    paddingRight: 10,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  railPill: {
    width: 76,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 32,
    alignItems: 'center',
    gap: 6,
  },
  barItem: {
    flex: 1,
    minHeight: 52,
    minWidth: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  railItem: {
    width: '100%',
    minHeight: 56,
    minWidth: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  reducedPressFeedback: {
    opacity: 0.72,
  },
  navItemInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabLabel: {
    fontSize: 11.5,
    lineHeight: 14,
    letterSpacing: 0.05,
    textAlign: 'center',
  },
});
