import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../theme/colors';
import { T } from '../i18n/LiveTranslatorContext';

export default function TactileButton({
  title,
  onPress,
  color = COLORS.green,
  borderBottomColor = COLORS.greenDark,
  textColor = '#FFFFFF',
  disabled = false,
  icon = null,
  style,
  textStyle,
  haptic = true,
  hapticType = 'light',
  size = 'md',
  noTranslate = false,
  children,
}) {
  const pressAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled) return;
    if (haptic) {
      const styleMap = {
        light: Haptics.ImpactFeedbackStyle.Light,
        medium: Haptics.ImpactFeedbackStyle.Medium,
        heavy: Haptics.ImpactFeedbackStyle.Heavy,
      };
      Haptics.impactAsync(styleMap[hapticType] || Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 48,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 0,
      useNativeDriver: true,
      speed: 40,
      bounciness: 8,
    }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 3],
  });

  const padV = size === 'sm' ? 9 : size === 'lg' ? 15 : 12;
  const padH = size === 'sm' ? 12 : size === 'lg' ? 20 : 16;

  return (
    <Pressable
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={disabled ? undefined : onPress}
      style={[styles.wrapper, { opacity: disabled ? 0.55 : 1 }, style]}
    >
      <View
        style={[
          styles.shadowLayer,
          { backgroundColor: borderBottomColor, borderRadius: 15 },
        ]}
      />
      <Animated.View
        style={[
          styles.face,
          {
            backgroundColor: color,
            paddingVertical: padV,
            paddingHorizontal: padH,
            borderRadius: 15,
            borderColor: borderBottomColor,
            transform: [{ translateY }],
          },
        ]}
      >
        {children ? (
          children
        ) : (
          <View style={styles.row}>
            {icon}
            {title ? (
              <T
                noTranslate={noTranslate}
                style={[
                  styles.title,
                  { color: textColor, fontSize: size === 'sm' ? 12.5 : size === 'lg' ? 15.5 : 14 },
                  textStyle,
                ]}
              >
                {title}
              </T>
            ) : null}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    paddingBottom: 4,
  },
  shadowLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    bottom: 0,
  },
  face: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  title: {
    fontWeight: '800',
    letterSpacing: 0.1,
  },
});
