/* ==========================================================================
   EkoPuncak Mobile — Reusable Official BrandLogo Component
   File: ekopuncak-mobile/src/components/BrandLogo.js
   - Menampilkan logo resmi EkoPuncak (`assets/icon.png`) dengan sudut membulat
     proporsional (borderRadius = 22% dari ukuran), object-fit cover, dan ring
     halus yang menyatu elegan di Light Mode maupun Dark Mode Deep Navy.
   ========================================================================== */
import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';

const LOGO_SOURCE = require('../../assets/icon.png');

const SIZE_MAP = {
  xs: 24,
  sm: 38,
  md: 48,
  lg: 68,
  xl: 96,
};

export default function BrandLogo({
  size = 'md',
  style,
  borderless = false,
  onDark = false,
}) {
  const px = typeof size === 'number' ? size : (SIZE_MAP[size] || SIZE_MAP.md);
  const radius = Math.max(5, Math.round(px * 0.22));
  const ringColor = onDark
    ? 'rgba(52, 211, 153, 0.55)'
    : 'rgba(16, 185, 129, 0.38)';

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Logo EkoPuncak"
      style={[
        styles.frame,
        {
          width: px,
          height: px,
          borderRadius: radius,
          borderWidth: borderless ? 0 : (px <= 28 ? 1 : 1.5),
          borderColor: ringColor,
        },
        style,
      ]}
    >
      <Image
        source={LOGO_SOURCE}
        resizeMode="cover"
        style={[
          styles.img,
          {
            width: '100%',
            height: '100%',
            borderRadius: Math.max(4, radius - (borderless ? 0 : 1)),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#059669',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.24,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  img: {
    width: '100%',
    height: '100%',
  },
});
