import React, { useEffect, useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Polygon,
  Rect,
} from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getAvatarAssetSource } from './avatar-manifest';
import {
  buildAvatarVectorLayers,
  defaultVectorConfig,
  isValidHex,
  NECK_ACC_SET,
  normalizeVectorConfig,
  PNG_BG_SET,
  PNG_FRAME_SET,
  PNG_PET_SET,
  PNG_PETS,
  resolveBgColors,
  WIDE_THUMB_ACC_SET,
} from './avatar-vector-engine';

export const DEFAULT_CHARACTER = () => defaultVectorConfig();
export const normalizeCharacterConfig = (rawBuilder) => normalizeVectorConfig(rawBuilder);
export { isValidHex };

const SVG_TAG_MAP = {
  path: Path,
  circle: Circle,
  ellipse: Ellipse,
  rect: Rect,
  line: Line,
  polygon: Polygon,
  g: G,
};

function renderSvgNodeList(nodes, prefix = 'n') {
  if (!Array.isArray(nodes) || !nodes.length) return null;
  return nodes.map((node, idx) => {
    if (!node || !node.tag) return null;
    const Comp = SVG_TAG_MAP[node.tag];
    if (!Comp) return null;
    const props = { ...(node.attrs || {}) };
    if (node.children && node.children.length) {
      return (
        <Comp key={`${prefix}_${idx}`} {...props}>
          {renderSvgNodeList(node.children, `${prefix}_${idx}`)}
        </Comp>
      );
    }
    return <Comp key={`${prefix}_${idx}`} {...props} />;
  });
}

/**
 * Live Vector Mini-Preview untuk thumbnail tombol kategori di AvatarStudioModal
 * (Otomatis mengikuti warna kulit, warna rambut, warna mata, gender & aksen aktif!)
 */
export function VectorItemPreviewSvg({ category, itemId, draftBuilder, size = 54 }) {
  const { layers, viewBox } = useMemo(() => {
    const b = normalizeVectorConfig(draftBuilder);
    let previewCfg = { ...b, bg: '', frame: '', pet: '' };
    let vb = '0 0 240 240';

    if (category === 'eyes') {
      previewCfg = { ...previewCfg, eyes: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '78 78 84 48';
    } else if (category === 'brows') {
      previewCfg = { ...previewCfg, brows: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '78 74 84 42';
    } else if (category === 'mouth') {
      previewCfg = { ...previewCfg, mouth: itemId, costume: '', headwear: '', accessory: '', hair: '' };
      vb = '88 108 64 40';
    } else if (category === 'hair') {
      previewCfg = { ...previewCfg, hair: itemId, costume: '', headwear: '', accessory: '' };
      vb = '38 20 164 172';
    } else if (category === 'headwear') {
      previewCfg = { ...previewCfg, headwear: itemId, costume: '', accessory: '' };
      vb = '46 22 148 156';
    } else if (category === 'outfit') {
      previewCfg = { ...previewCfg, outfit: itemId, costume: '', headwear: '', accessory: '' };
      vb = '38 142 164 102';
    } else if (category === 'accessory') {
      previewCfg = { ...previewCfg, accessory: itemId, costume: '', headwear: '' };
      vb = WIDE_THUMB_ACC_SET.has(itemId)
        ? '24 44 196 190'
        : NECK_ACC_SET.has(itemId)
          ? '68 146 104 86'
          : '66 76 108 82';
    } else if (category === 'costume') {
      previewCfg = { ...previewCfg, costume: itemId, accessory: '' };
      vb = '36 16 168 214';
    }
    return { layers: buildAvatarVectorLayers(previewCfg), viewBox: vb };
  }, [category, itemId, draftBuilder]);

  return (
    <Svg width={size} height={size} viewBox={viewBox}>
      <G>{renderSvgNodeList(layers.headBack, 'tb')}</G>
      <G>{renderSvgNodeList(layers.body, 'tt')}</G>
      <G>
        {renderSvgNodeList(layers.headBase, 'th')}
        {renderSvgNodeList(layers.eyes, 'te')}
        {renderSvgNodeList(layers.brows, 'tbr')}
        {renderSvgNodeList(layers.mouth, 'tm')}
        {renderSvgNodeList(layers.headFront, 'tf')}
      </G>
    </Svg>
  );
}

/**
 * Universal EkoAvatarCanvas (React Native Expo SDK 58 · react-native-svg + Reanimated)
 * - Mesin Vektor Modern 2D Soft-Shaded pada viewBox="0 0 240 240" (identik 100% Web!)
 * - Mempertahankan PNG berkualitas tinggi untuk:
 *     * Latar Gunung (bg_01..bg_07)
 *     * Pendamping Mini sudut kanan bawah (prop_08, prop_09, prop_06)
 *     * Bingkai Liga (frame_gold, frame_emerald)
 * - Animasi 60 FPS: Auto Blink (3.5-5s), Idle Breathing, Head Sway (±1.2deg),
 *   Pet Float, Interactive Spring Pop, Shuffle Bounce, & Victory Celebration!
 */
export default function EkoAvatarCanvas({
  config,
  size = 80,
  animated = true,
  celebrate = false,
  popTrigger = 0,
  shuffleTrigger = 0,
  roundedSquare = false,
  style,
}) {
  let reduceMotion = false;
  try {
    const ctx = useTheme();
    reduceMotion = Boolean(ctx?.accessibility?.reduceMotion);
  } catch (e) {}

  const rawB = config && config.builder ? config.builder : config;
  const layers = useMemo(() => buildAvatarVectorLayers(rawB), [rawB]);
  const b = layers.config;

  const px = Math.max(16, Number(size) || 80);
  const scaleFactor = Math.min(1.2, Math.max(0.35, px / 140));
  const shouldAnimate = Boolean(animated) && !reduceMotion && px >= 28;
  const shouldCelebrate = Boolean(celebrate) && !reduceMotion;

  const breathe = useSharedValue(0);
  const sway = useSharedValue(0);
  const blinkOpacity = useSharedValue(0);
  const petFloat = useSharedValue(0);
  const popScale = useSharedValue(1);
  const shuffleRot = useSharedValue(0);
  const victoryJump = useSharedValue(0);
  const sparklePulse = useSharedValue(0);

  /* 1. Idle Breathing (2.8s), Head Sway (±1.2deg), Auto Blink (4.2s), Pet Float */
  useEffect(() => {
    if (!shouldAnimate) {
      cancelAnimation(breathe);
      cancelAnimation(sway);
      cancelAnimation(blinkOpacity);
      cancelAnimation(petFloat);
      breathe.value = 0;
      sway.value = 0;
      blinkOpacity.value = 0;
      petFloat.value = 0;
      return undefined;
    }

    breathe.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    sway.value = -1;
    sway.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
        withTiming(-1, { duration: 1700, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    if (layers.canBlink) {
      blinkOpacity.value = withRepeat(
        withSequence(
          withDelay(3900, withTiming(1, { duration: 55 })),
          withDelay(75, withTiming(0, { duration: 65 }))
        ),
        -1,
        false
      );
    } else {
      cancelAnimation(blinkOpacity);
      blinkOpacity.value = 0;
    }

    petFloat.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(breathe);
      cancelAnimation(sway);
      cancelAnimation(blinkOpacity);
      cancelAnimation(petFloat);
    };
  }, [shouldAnimate, layers.canBlink, breathe, sway, blinkOpacity, petFloat]);

  /* 2. Interactive Spring Pop saat ganti item */
  useEffect(() => {
    if (!popTrigger || reduceMotion) return;
    popScale.value = withSequence(
      withTiming(0.92, { duration: 75, easing: Easing.out(Easing.quad) }),
      withSpring(1.06, { damping: 9, stiffness: 280 }),
      withSpring(1, { damping: 14, stiffness: 220 })
    );
  }, [popTrigger, reduceMotion, popScale]);

  /* 3. Interactive Shuffle saat tombol Acak ditekan */
  useEffect(() => {
    if (!shuffleTrigger || reduceMotion) return;
    popScale.value = withSequence(
      withTiming(0.88, { duration: 85 }),
      withSpring(1.08, { damping: 8, stiffness: 260 }),
      withSpring(1, { damping: 14, stiffness: 220 })
    );
    shuffleRot.value = withSequence(
      withTiming(-6, { duration: 85 }),
      withTiming(5, { duration: 110 }),
      withSpring(0, { damping: 12, stiffness: 220 })
    );
  }, [shuffleTrigger, reduceMotion, popScale, shuffleRot]);

  /* 4. Victory Celebration Jump + Golden Sparkles */
  useEffect(() => {
    if (!shouldCelebrate) {
      cancelAnimation(victoryJump);
      cancelAnimation(sparklePulse);
      victoryJump.value = 0;
      sparklePulse.value = 0;
      return undefined;
    }

    victoryJump.value = withRepeat(
      withSequence(
        withTiming(-8 * scaleFactor, { duration: 240, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 240, easing: Easing.in(Easing.cubic) }),
        withTiming(-5 * scaleFactor, { duration: 200, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 240, easing: Easing.in(Easing.cubic) }),
        withTiming(0, { duration: 480 })
      ),
      -1,
      false
    );

    sparklePulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 650, easing: Easing.inOut(Easing.quad) }),
        withTiming(0.2, { duration: 650, easing: Easing.inOut(Easing.quad) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(victoryJump);
      cancelAnimation(sparklePulse);
    };
  }, [shouldCelebrate, scaleFactor, victoryJump, sparklePulse]);

  const outerAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: victoryJump.value },
      { scale: popScale.value },
      { rotate: `${shuffleRot.value}deg` },
    ],
  }));

  const bodyAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -2.4 * scaleFactor * breathe.value },
      { scaleY: 1 + 0.016 * breathe.value },
    ],
  }));

  // Pivot goyangan kepala (120, 146) pada viewBox 240x240 — 100% identik untuk headBack & headFront
  const pivotOffsetY = px * ((146 - 120) / 240);
  const headAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: pivotOffsetY },
      { rotate: `${sway.value * 1.2}deg` },
      { translateY: -pivotOffsetY },
    ],
  }));

  const blinkAnimStyle = useAnimatedStyle(() => ({
    opacity: blinkOpacity.value,
  }));

  const petAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3.5 * scaleFactor * petFloat.value }],
  }));

  const sparkleStyle = useAnimatedStyle(() => ({
    opacity: sparklePulse.value,
    transform: [{ scale: 0.78 + 0.28 * sparklePulse.value }],
  }));

  const isPngBg = PNG_BG_SET.has(b.bg);
  const bgSource = isPngBg ? getAvatarAssetSource(b.bg) : null;
  const bgGradColors = resolveBgColors(b.bg);
  const hasPet = Boolean(b.pet && PNG_PET_SET.has(b.pet));
  const petSource = hasPet ? getAvatarAssetSource(b.pet) : null;
  const petMeta = hasPet ? PNG_PETS.find((p) => p.id === b.pet) : null;
  const hasFrame = Boolean(!roundedSquare && b.frame && PNG_FRAME_SET.has(b.frame));
  const frameSource = hasFrame ? getAvatarAssetSource(b.frame) : null;

  const clipRadius = roundedSquare ? Math.max(4, Math.round(px * 0.14)) : px / 2;

  return (
    <Animated.View
      style={[
        styles.outerWrap,
        { width: px, height: px, borderRadius: clipRadius },
        outerAnimStyle,
        style,
      ]}
    >
      {/* Dynamic Clip Stage (Rounded Square 14% saat pakai Border Avatar, Lingkaran penuh jika Tanpa Border) */}
      <View
        style={[
          styles.clipCircle,
          { width: px, height: px, borderRadius: clipRadius },
        ]}
      >
        {/* 1. Latar Belakang (PNG Gunung bg_01..07 full-bleed persegi ATAU Gradien/Solid) */}
        {bgSource ? (
          <Image
            source={bgSource}
            style={[StyleSheet.absoluteFillObject, { width: px, height: px, borderRadius: clipRadius }]}
            resizeMode="cover"
            fadeDuration={0}
          />
        ) : (
          <LinearGradient
            colors={bgGradColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFillObject, { borderRadius: clipRadius }]}
          />
        )}

        {/* 2. Karakter Vektor 2D Soft-Shaded (viewBox="0 0 240 240") */}
        <Animated.View style={[styles.fillLayer, { zIndex: 3 }, bodyAnimStyle]}>
          {/* Layer Belakang Rambut / Hijab / Tudung Kostum (di BELAKANG leher & bahu!) */}
          {layers.headBack.length > 0 && (
            <Animated.View style={[styles.fillLayer, { zIndex: 3 }, headAnimStyle]}>
              <Svg width={px} height={px} viewBox="0 0 240 240">
                <G>{renderSvgNodeList(layers.headBack, 'hb')}</G>
              </Svg>
            </Animated.View>
          )}

          {/* Layer Torso Pakaian / Kostum + Leher + Aksesori Leher */}
          <View style={[styles.fillLayer, { zIndex: 4 }]}>
            <Svg width={px} height={px} viewBox="0 0 240 240">
              <G>{renderSvgNodeList(layers.body, 'bd')}</G>
            </Svg>
          </View>

          {/* Layer Kepala, Wajah, Rambut Depan, Hijab Depan, Kacamata & Topi */}
          <Animated.View style={[styles.fillLayer, { zIndex: 5 }, headAnimStyle]}>
            <Svg width={px} height={px} viewBox="0 0 240 240">
              <G>
                {renderSvgNodeList(layers.headBase, 'hd')}
                {renderSvgNodeList(layers.eyes, 'ey')}
                {renderSvgNodeList(layers.brows, 'br')}
                {renderSvgNodeList(layers.mouth, 'mo')}
                {renderSvgNodeList(layers.headFront, 'hf')}
              </G>
            </Svg>

            {/* Auto-Blink Eyelids Overlay (Sinkron persis dengan Head Sway!) */}
            {shouldAnimate && layers.canBlink && (
              <Animated.View pointerEvents="none" style={[styles.fillLayer, blinkAnimStyle]}>
                <Svg width={px} height={px} viewBox="0 0 240 240">
                  <G>{renderSvgNodeList(layers.blinkLids, 'bl')}</G>
                </Svg>
              </Animated.View>
            )}
          </Animated.View>
        </Animated.View>

        {/* 3. Pendamping Mini PNG di sudut kanan bawah (prop_08, prop_09, prop_06) */}
        {petSource && (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                right: px * 0.02,
                bottom: px * 0.01,
                width: px * 0.34,
                height: px * 0.34,
                zIndex: 10,
              },
              petMeta?.isPet ? petAnimStyle : null,
            ]}
          >
            <Image
              source={petSource}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
              fadeDuration={0}
            />
          </Animated.View>
        )}
      </View>

      {/* 4. Bingkai Liga PNG (frame_gold / frame_emerald) di atas circular clip */}
      {frameSource && (
        <Image
          source={frameSource}
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -px * 0.03,
            left: -px * 0.03,
            width: px * 1.06,
            height: px * 1.06,
            zIndex: 11,
          }}
          resizeMode="contain"
          fadeDuration={0}
        />
      )}

      {/* 5. Victory Celebration Sparkles */}
      {shouldCelebrate && (
        <Animated.View pointerEvents="none" style={[styles.sparklesWrap, sparkleStyle]}>
          <Ionicons
            name="sparkles"
            size={Math.max(12, Math.round(px * 0.22))}
            color="#F59E0B"
            style={styles.sparkleTopLeft}
          />
          <Ionicons
            name="star"
            size={Math.max(10, Math.round(px * 0.18))}
            color="#FBBF24"
            style={styles.sparkleTopRight}
          />
          <Ionicons
            name="sparkles"
            size={Math.max(10, Math.round(px * 0.17))}
            color="#FDE047"
            style={styles.sparkleBottomRight}
          />
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  clipCircle: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  fillLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sparklesWrap: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    zIndex: 12,
  },
  sparkleTopLeft: {
    position: 'absolute',
    top: 0,
    left: 2,
  },
  sparkleTopRight: {
    position: 'absolute',
    top: -2,
    right: 4,
  },
  sparkleBottomRight: {
    position: 'absolute',
    bottom: 4,
    right: -2,
  },
});
