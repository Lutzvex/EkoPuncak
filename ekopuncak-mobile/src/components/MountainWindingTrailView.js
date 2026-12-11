// MountainWindingTrailView — Duolingo / aimasukptn-inspired Winding S-Curve Trail for Mountain Detail.
// Features:
// - Compact sticky full-color mountain unit banner (Name, Lv./mdpl, Pos progress, O2, Back, SFX, BGM, collapsible Stopwatch)
// - Full-width atmospheric canvas harmonized for Light Mode & Dark Mode
// - 60 FPS Reanimated 3D tactile S-curve Pos nodes with SVG dashed curved trail
// - Active node circular progress ring + gently bouncing "MULAI" balloon (honors reduceMotion)
// - Treasure Chest 3D node at trail end + optional Cheat Sheet (Ringkasan Materi) side node
// - Interactive new RakaMascot standing beside the path with tap-to-open "Tips Raka" speech bubble

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { RakaMascot, StatusBarShield, triggerHaptic } from './ui';
import AvatarRenderer from './AvatarRenderer';
import { MOUNTAIN_CARDS, MOUNTAIN_ICONS } from '../data/mountain-manifest';
import { AVATAR_ASSETS } from './avatar-manifest';
import { formatElevation } from '../data/mountains-expedition';

const NODE_SIZE = 74;
const NODE_LIP = 6;
const RING_SIZE = 92;
const STEP_SPACING = 122;
const TOP_CANVAS_PAD = 56;
const BOTTOM_CANVAS_PAD = 36;

// Subtle, balanced S-curve horizontal offsets (fraction of canvas width)
const S_CURVE_PATTERN = [0, -0.21, -0.23, 0.02, 0.22, 0.20, -0.04, -0.21, 0];

const BANNER_PALETTE_BY_ACCENT = {
  '#10B981': { bg: '#059669', lip: '#047857', gradEnd: '#10B981' },
  '#059669': { bg: '#047857', lip: '#065F46', gradEnd: '#059669' },
  '#0EA5E9': { bg: '#0284C7', lip: '#0369A1', gradEnd: '#0EA5E9' },
  '#0284C7': { bg: '#0369A1', lip: '#075985', gradEnd: '#0284C7' },
  '#6366F1': { bg: '#4F46E5', lip: '#3730A3', gradEnd: '#6366F1' },
  '#4F46E5': { bg: '#4338CA', lip: '#312E81', gradEnd: '#6366F1' },
  '#8B5CF6': { bg: '#7C3AED', lip: '#5B21B6', gradEnd: '#8B5CF6' },
  '#D97706': { bg: '#D97706', lip: '#92400E', gradEnd: '#F59E0B' },
  '#DC2626': { bg: '#DC2626', lip: '#991B1B', gradEnd: '#EF4444' },
  '#B45309': { bg: '#B45309', lip: '#78350F', gradEnd: '#D97706' },
  '#E11D48': { bg: '#BE123C', lip: '#881337', gradEnd: '#E11D48' },
};

function formatStopwatchShort(ms) {
  const safe = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatStopwatchFull(ms) {
  const safe = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const cs = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

/**
 * Floating "MULAI" balloon hovering gently above the active Pos node (60 FPS Reanimated).
 */
function FloatingStartBalloon({ label = 'MULAI', accentColor = '#059669', isDark, reduceMotion }) {
  const bobY = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      cancelAnimation(bobY);
      bobY.value = 0;
      return undefined;
    }
    bobY.value = withRepeat(
      withSequence(
        withTiming(-6, { duration: 780, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 780, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    return () => cancelAnimation(bobY);
  }, [bobY, reduceMotion]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bobY.value }],
  }));

  const pillBg = isDark ? '#142620' : '#FFFFFF';
  const pillBorder = isDark ? '#34D399' : accentColor;

  return (
    <Animated.View pointerEvents="none" style={[styles.startBalloonWrap, animStyle]}>
      <View style={[styles.startBalloonPill, { backgroundColor: pillBg, borderColor: pillBorder }]}>
        <Text style={[styles.startBalloonTxt, { color: isDark ? '#6EE7B7' : accentColor }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View
        style={[
          styles.startBalloonCaret,
          {
            borderTopColor: pillBorder,
          },
        ]}
      />
    </Animated.View>
  );
}

/**
 * Circular SVG Progress Ring around the active Pos node.
 */
function ActiveNodeProgressRing({ progress = 0.25, accentColor = '#10B981', isDark }) {
  const strokeW = 5;
  const r = (RING_SIZE - strokeW) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0.14, Math.min(1, Number(progress) || 0.14));
  const dashOffset = circumference * (1 - clamped);

  return (
    <View pointerEvents="none" style={styles.activeRingWrap}>
      <Svg width={RING_SIZE} height={RING_SIZE} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={r}
          stroke={isDark ? 'rgba(52,211,153,0.18)' : 'rgba(16,185,129,0.2)'}
          strokeWidth={strokeW}
          fill="none"
        />
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={r}
          stroke={accentColor}
          strokeWidth={strokeW}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          fill="none"
          rotation={-90}
          origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
        />
      </Svg>
    </View>
  );
}

/**
 * 3D Physical Tactile Button for Pos / Chest / Cheat Sheet nodes (60 FPS Reanimated press).
 */
function Tactile3DNodeButton({
  size = NODE_SIZE,
  lipHeight = NODE_LIP,
  faceColor,
  lipColor,
  borderColor,
  disabledVisual = false,
  glowColor = null,
  reduceMotion = false,
  onPress,
  accessibilityLabel,
  children,
}) {
  const pressY = useSharedValue(0);

  const capStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressY.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (reduceMotion) {
      pressY.value = lipHeight - 1;
      return;
    }
    pressY.value = withSpring(lipHeight - 1, { damping: 18, stiffness: 420, mass: 0.6 });
  }, [lipHeight, pressY, reduceMotion]);

  const handlePressOut = useCallback(() => {
    if (reduceMotion) {
      pressY.value = 0;
      return;
    }
    pressY.value = withSpring(0, { damping: 14, stiffness: 360, mass: 0.7 });
  }, [pressY, reduceMotion]);

  const radius = Math.round(size * 0.44);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{ width: size, height: size + lipHeight, alignItems: 'center', justifyContent: 'flex-start' }}
    >
      {/* 3D Bottom Shadow Lip */}
      <View
        pointerEvents="none"
        style={[
          styles.node3dLip,
          {
            width: size,
            height: size,
            top: lipHeight,
            borderRadius: radius,
            backgroundColor: lipColor,
            shadowColor: glowColor || '#000000',
            shadowOpacity: glowColor ? 0.34 : 0.16,
            shadowRadius: glowColor ? 12 : 6,
            shadowOffset: { width: 0, height: 4 },
            elevation: glowColor ? 6 : 3,
          },
        ]}
      />
      {/* Top Tactile Cap */}
      <Animated.View
        style={[
          styles.node3dCap,
          {
            width: size,
            height: size,
            borderRadius: radius,
            backgroundColor: faceColor,
            borderColor: borderColor || 'rgba(255,255,255,0.28)',
            opacity: disabledVisual ? 0.92 : 1,
          },
          capStyle,
        ]}
      >
        {/* Subtle Glossy Top Rim */}
        <View
          pointerEvents="none"
          style={[
            styles.nodeGlossRim,
            {
              width: size * 0.56,
              borderRadius: 99,
              backgroundColor: disabledVisual ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.28)',
            },
          ]}
        />
        {children}
      </Animated.View>
    </Pressable>
  );
}

export default function MountainWindingTrailView({
  mountain,
  levelMeta,
  entry,
  playableNodes,
  completedPos,
  nextFrontierIdx,
  allPosCleared,
  maxO2,
  qPerPos,
  user,
  userGrade,
  languageCode,
  theme,
  isDark,
  reduceMotion,
  embedded,
  insets,
  screenWidth,
  isTablet,
  hapticsOn,
  sfxOn,
  bgmOn,
  swRunning,
  swElapsedMs,
  celebrateVictory,
  refreshing,
  syncToast,
  posTip,
  cheatSheetChapter,
  t,
  getDynamicText,
  onBack,
  onRefresh,
  onToggleSfx,
  onToggleBgm,
  onToggleStopwatch,
  onResetStopwatch,
  onStartPos,
  onOpenPassportBook,
  onOpenMaterialsTab,
  onPlayChestSfx,
}) {
  const [swExpanded, setSwExpanded] = useState(false);
  const [rakaTipOpen, setRakaTipOpen] = useState(false);
  const [rakaPokeTick, setRakaPokeTick] = useState(0);
  const [inlineHint, setInlineHint] = useState(null);
  const [chestModalOpen, setChestModalOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const hintTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(hintTimerRef.current);
  }, []);

  // Reset contextual popups when switching mountains
  useEffect(() => {
    setRakaTipOpen(false);
    setInlineHint(null);
    setChestModalOpen(false);
    setCheatSheetOpen(false);
  }, [mountain?.id]);

  const showInlineHint = useCallback((text) => {
    clearTimeout(hintTimerRef.current);
    setInlineHint(String(text || ''));
    hintTimerRef.current = setTimeout(() => setInlineHint(null), 2800);
  }, []);

  const palette = BANNER_PALETTE_BY_ACCENT[levelMeta?.accent] || BANNER_PALETTE_BY_ACCENT['#10B981'];
  const rewardAsset = mountain?.unlockAvatarRewardId
    ? AVATAR_ASSETS[mountain.unlockAvatarRewardId]
    : null;
  const rewardDisplayName = getDynamicText(
    `mtn:${mountain.id}:reward`,
    mountain.unlockAvatarRewardName,
    { lang: languageCode, autoQueue: true }
  );

  // Ordered progression along the winding trail: Pos 1 -> Pos 2 -> ... -> Summit Pos -> Treasure Chest
  const trailItems = useMemo(() => {
    const posItems = playableNodes.map((nd) => {
      const idx = nd.index;
      const isSummit = nd.type === 'summit' || idx >= mountain.postCount;
      const posStars = Number(entry?.posStars?.[String(idx)]) || 0;
      const posAcc = Number(entry?.posAccuracy?.[String(idx)]) || 0;
      const isDone = posStars >= 1 || idx <= completedPos;
      const isCurrent = idx === nextFrontierIdx && !allPosCleared;
      const isLocked = idx > nextFrontierIdx && !mountain.isEndless;

      return {
        kind: 'pos',
        key: `pos-${idx}`,
        node: nd,
        index: idx,
        isSummit,
        posStars,
        posAcc,
        isDone,
        isCurrent,
        isLocked,
      };
    });

    posItems.push({
      kind: 'chest',
      key: `chest-${mountain.id}`,
      isDone: Boolean(allPosCleared),
      isLocked: !allPosCleared,
    });

    return posItems;
  }, [allPosCleared, completedPos, entry?.posAccuracy, entry?.posStars, mountain.id, mountain.isEndless, mountain.postCount, nextFrontierIdx, playableNodes]);

  // Compute responsive S-Curve canvas coordinates
  const canvasWidth = Math.min(screenWidth, isTablet ? 520 : screenWidth);
  const centerX = canvasWidth / 2;
  const maxSwingX = Math.max(46, Math.min(92, (canvasWidth - NODE_SIZE - 56) * 0.42));

  const positionedItems = useMemo(() => {
    return trailItems.map((item, i) => {
      const patternVal = S_CURVE_PATTERN[i % S_CURVE_PATTERN.length];
      // Keep the Treasure Chest gracefully centered at the trail finish
      const offsetX = item.kind === 'chest' ? 0 : Math.round(patternVal * (maxSwingX / 0.23));
      const cx = centerX + offsetX;
      const cy = TOP_CANVAS_PAD + i * STEP_SPACING + NODE_SIZE / 2;
      return { ...item, cx, cy, offsetX };
    });
  }, [centerX, maxSwingX, trailItems]);

  const canvasHeight =
    TOP_CANVAS_PAD +
    Math.max(1, positionedItems.length - 1) * STEP_SPACING +
    NODE_SIZE +
    82 +
    BOTTOM_CANVAS_PAD;

  // Determine Raka standing spot beside the active frontier node (opposite open side of S-curve)
  const rakaAnchor = useMemo(() => {
    const activeIdx = positionedItems.findIndex((it) => it.kind === 'pos' && it.isCurrent);
    const targetIdx = activeIdx >= 0 ? activeIdx : Math.min(1, positionedItems.length - 1);
    const anchorItem = positionedItems[targetIdx] || positionedItems[0];
    if (!anchorItem) return null;
    // Place Raka on the side with more horizontal breathing room
    const placeOnRight = anchorItem.offsetX <= 8;
    const rakaSize = 86;
    const x = placeOnRight
      ? Math.min(canvasWidth - rakaSize - 10, anchorItem.cx + NODE_SIZE / 2 + 24)
      : Math.max(10, anchorItem.cx - NODE_SIZE / 2 - rakaSize - 24);
    const y = Math.max(18, anchorItem.cy - rakaSize / 2 + 2);
    return { x, y, placeOnRight, rakaSize };
  }, [canvasWidth, positionedItems]);

  // Determine optional Cheat Sheet book node position (tucked cleanly opposite a non-Raka trail node)
  const cheatSheetAnchor = useMemo(() => {
    if (!cheatSheetChapter || positionedItems.length < 3) return null;
    // Pick a middle node that doesn't collide with Raka
    const activeIdx = positionedItems.findIndex((it) => it.kind === 'pos' && it.isCurrent);
    let candidateIdx = positionedItems.length >= 4 ? 2 : 1;
    if (candidateIdx === activeIdx) {
      candidateIdx = activeIdx === 0 ? 1 : 0;
    }
    const anchor = positionedItems[candidateIdx];
    if (!anchor) return null;
    const miniSize = 54;
    const placeOnRight = anchor.offsetX <= 0;
    const x = placeOnRight
      ? Math.min(canvasWidth - miniSize - 16, anchor.cx + NODE_SIZE / 2 + 34)
      : Math.max(16, anchor.cx - NODE_SIZE / 2 - miniSize - 34);
    const y = anchor.cy - miniSize / 2;
    return { x, y, miniSize, anchorCx: anchor.cx, anchorCy: anchor.cy };
  }, [canvasWidth, cheatSheetChapter, positionedItems]);

  const progressRatio = Math.max(0, Math.min(1, completedPos / Math.max(1, mountain.postCount)));
  const bottomScrollPad = Math.max(insets.bottom, 20) + 114;
  const activeMood = celebrateVictory
    ? 'cheering'
    : allPosCleared
      ? 'cheering'
      : mountain.level >= 7
        ? 'thinking'
        : 'idle';

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!embedded ? <StatusBarShield backgroundColor={palette.bg} /> : null}

      {/* 1. STICKY FULL-COLOR MOUNTAIN UNIT BANNER (Compact, Tactile, High-Craft) */}
      <View
        style={[
          styles.stickyBannerOuter,
          {
            backgroundColor: theme.bg,
            paddingTop: embedded ? 8 : 6,
          },
        ]}
      >
        <View
          style={[
            styles.bannerFrame,
            isTablet && { maxWidth: 640, alignSelf: 'center', width: '100%' },
            { backgroundColor: palette.lip },
          ]}
        >
          <LinearGradient
            colors={[palette.bg, palette.gradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bannerSurface}
          >
            {/* Row 1: Back + Full Mountain Name (zero truncation) + O2 Pill */}
            <View style={styles.bannerTopRow}>
              <TouchableOpacity
                onPress={onBack}
                activeOpacity={0.82}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={t('mtn.backToMap')}
                style={styles.bannerBackBtn}
              >
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.bannerTitle} numberOfLines={1}>
                  {mountain.name}
                </Text>
              </View>

              <View style={styles.o2Badge} accessibilityLabel={`${maxO2} Oksigen`}>
                <Ionicons name="water" size={11} color="#BAE6FD" />
                <Text style={styles.o2BadgeTxt}>{maxO2} O₂</Text>
              </View>
            </View>

            {/* Row 2: Lv. · Elevation · Pos Progress + Compact SFX / BGM / Stopwatch Pills */}
            <View style={styles.bannerSubRow}>
              <Text style={styles.bannerMetaTxt} numberOfLines={1}>
                {`${levelMeta.code} · ${formatElevation(mountain)} · ${completedPos}/${mountain.postCount} Pos`}
              </Text>

              <View style={styles.bannerToolsRow}>
                <TouchableOpacity
                  onPress={onToggleSfx}
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel={sfxOn ? 'Matikan SFX' : 'Nyalakan SFX'}
                  style={[styles.bannerIconPill, sfxOn && styles.bannerIconPillOn]}
                >
                  <Ionicons
                    name={sfxOn ? 'volume-high' : 'volume-mute'}
                    size={13.5}
                    color={sfxOn ? '#FFFFFF' : 'rgba(255,255,255,0.58)'}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={onToggleBgm}
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel={bgmOn ? 'Matikan BGM' : 'Nyalakan BGM'}
                  style={[styles.bannerIconPill, bgmOn && styles.bannerIconPillOn]}
                >
                  <Ionicons
                    name={bgmOn ? 'musical-notes' : 'musical-note-outline'}
                    size={13.5}
                    color={bgmOn ? '#FFFFFF' : 'rgba(255,255,255,0.58)'}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    if (hapticsOn) triggerHaptic('selection');
                    setSwExpanded((prev) => !prev);
                  }}
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel="Stopwatch Speedrun"
                  style={[
                    styles.bannerIconPill,
                    (swRunning || swExpanded) && styles.bannerTimerPillActive,
                    swRunning && { width: 'auto', paddingHorizontal: 8, gap: 4 },
                  ]}
                >
                  <Ionicons
                    name="timer-outline"
                    size={13.5}
                    color={swRunning ? '#FEF3C7' : '#FFFFFF'}
                  />
                  {swRunning ? (
                    <Text style={styles.bannerTimerMiniTxt}>{formatStopwatchShort(swElapsedMs)}</Text>
                  ) : null}
                </TouchableOpacity>
              </View>
            </View>

            {/* Collapsible Mini Stopwatch Bar (only shown when expanded) */}
            {swExpanded ? (
              <View style={styles.swDrawerRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                  <Ionicons name="stopwatch-outline" size={15} color="#FEF3C7" />
                  <Text style={styles.swDrawerTxt}>
                    Speedrun: <Text style={{ fontWeight: '900' }}>{formatStopwatchFull(swElapsedMs)}</Text>
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={onToggleStopwatch}
                  style={[styles.swDrawerBtn, { backgroundColor: swRunning ? '#F59E0B' : '#FFFFFF' }]}
                >
                  <Ionicons
                    name={swRunning ? 'pause' : 'play'}
                    size={13}
                    color={swRunning ? '#FFFFFF' : palette.bg}
                  />
                  <Text style={[styles.swDrawerBtnTxt, { color: swRunning ? '#FFFFFF' : palette.bg }]}>
                    {swRunning ? 'Jeda' : 'Mulai'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onResetStopwatch}
                  style={[styles.swDrawerBtn, { backgroundColor: 'rgba(15,23,42,0.32)' }]}
                >
                  <Ionicons name="refresh" size={13} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Slim Progress Track inside Banner */}
            <View style={styles.bannerProgTrack}>
              <View
                style={[
                  styles.bannerProgFill,
                  { width: `${Math.max(4, Math.round(progressRatio * 100))}%` },
                ]}
              />
            </View>
          </LinearGradient>
        </View>
      </View>

      {/* 2. FULL-WIDTH WINDING S-CURVE TRAIL */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: bottomScrollPad, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#10B981"
            colors={['#10B981']}
          />
        }
      >
        {/* Subtle Atmospheric Mountain Backdrop (Full-Width, Harmonized Light & Dark) */}
        <View style={[styles.trailAtmosphere, { width: '100%' }]}>
          <View pointerEvents="none" style={styles.backdropArtWrap}>
            <ImageBackground
              source={MOUNTAIN_CARDS[mountain.cardImageKey]}
              style={StyleSheet.absoluteFill}
              imageStyle={{ opacity: isDark ? 0.16 : 0.12, resizeMode: 'cover' }}
            >
              <LinearGradient
                colors={
                  isDark
                    ? ['rgba(11,18,16,0.15)', 'rgba(11,18,16,0.78)', theme.bg]
                    : ['rgba(244,250,247,0.2)', 'rgba(244,250,247,0.82)', theme.bg]
                }
                locations={[0, 0.55, 1]}
                style={StyleSheet.absoluteFill}
              />
            </ImageBackground>
          </View>

          {/* Compact Trail Context Chip (Grade Lock + Questions/Pos) */}
          <View style={styles.trailIntroRow}>
            <View
              style={[
                styles.trailMetaPill,
                {
                  backgroundColor: isDark ? 'rgba(20,32,28,0.88)' : 'rgba(255,255,255,0.9)',
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name="school-outline" size={13} color={theme.accent} />
              <Text style={[styles.trailMetaPillTxt, { color: theme.textSecondary }]}>
                {`Kelas ${userGrade} · ${qPerPos} Soal/Pos · ${getDynamicText(`mtn:${mountain.id}:country`, mountain.country, { lang: languageCode, autoQueue: true })}`}
              </Text>
            </View>
          </View>

          {/* Winding S-Curve Stage */}
          <View style={[styles.windingCanvas, { width: canvasWidth, height: canvasHeight }]}>
            {/* SVG Curved Dashed Footpath connecting all S-Curve nodes */}
            <Svg
              pointerEvents="none"
              width={canvasWidth}
              height={canvasHeight}
              style={StyleSheet.absoluteFill}
            >
              {/* Soft decorative mountain contour wave behind path */}
              <Path
                d={`M 0 ${canvasHeight - 64} Q ${canvasWidth * 0.28} ${canvasHeight - 122} ${canvasWidth * 0.55} ${canvasHeight - 76} T ${canvasWidth} ${canvasHeight - 96} L ${canvasWidth} ${canvasHeight} L 0 ${canvasHeight} Z`}
                fill={isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.07)'}
              />

              {/* Curved Bézier dashed trail segments between consecutive nodes */}
              {positionedItems.map((item, idx) => {
                if (idx >= positionedItems.length - 1) return null;
                const next = positionedItems[idx + 1];
                const midY = (item.cy + next.cy) / 2;
                const d = `M ${item.cx} ${item.cy} C ${item.cx} ${midY}, ${next.cx} ${midY}, ${next.cx} ${next.cy}`;
                const segmentDone = Boolean(item.isDone);
                const underStroke = segmentDone
                  ? isDark
                    ? 'rgba(16,185,129,0.22)'
                    : 'rgba(16,185,129,0.18)'
                  : isDark
                    ? 'rgba(148,163,184,0.1)'
                    : 'rgba(148,163,184,0.2)';
                const dashStroke = segmentDone
                  ? '#10B981'
                  : isDark
                    ? '#475569'
                    : '#CBD5E1';

                return (
                  <React.Fragment key={`seg-${item.key}`}>
                    <Path
                      d={d}
                      fill="none"
                      stroke={underStroke}
                      strokeWidth={12}
                      strokeLinecap="round"
                    />
                    <Path
                      d={d}
                      fill="none"
                      stroke={dashStroke}
                      strokeWidth={4.5}
                      strokeDasharray="9,8"
                      strokeLinecap="round"
                    />
                  </React.Fragment>
                );
              })}

              {/* Subtle dashed spur to the optional Cheat Sheet side node */}
              {cheatSheetAnchor ? (
                <Path
                  d={`M ${cheatSheetAnchor.anchorCx} ${cheatSheetAnchor.anchorCy} Q ${(cheatSheetAnchor.anchorCx + cheatSheetAnchor.x + cheatSheetAnchor.miniSize / 2) / 2} ${cheatSheetAnchor.anchorCy - 12} ${cheatSheetAnchor.x + cheatSheetAnchor.miniSize / 2} ${cheatSheetAnchor.y + cheatSheetAnchor.miniSize / 2}`}
                  fill="none"
                  stroke={isDark ? 'rgba(129,140,248,0.45)' : 'rgba(99,102,241,0.38)'}
                  strokeWidth={2.5}
                  strokeDasharray="5,5"
                  strokeLinecap="round"
                />
              ) : null}
            </Svg>

            {/* Optional Cheat Sheet / Ringkasan Materi Mini 3D Node on Trail Bend */}
            {cheatSheetAnchor && cheatSheetChapter ? (
              <View
                style={[
                  styles.sideNodeAbs,
                  {
                    left: cheatSheetAnchor.x,
                    top: cheatSheetAnchor.y,
                    width: cheatSheetAnchor.miniSize + 24,
                    marginLeft: -12,
                  },
                ]}
              >
                <Tactile3DNodeButton
                  size={cheatSheetAnchor.miniSize}
                  lipHeight={5}
                  faceColor={isDark ? '#4F46E5' : '#6366F1'}
                  lipColor={isDark ? '#312E81' : '#4338CA'}
                  borderColor="rgba(255,255,255,0.3)"
                  reduceMotion={reduceMotion}
                  accessibilityLabel="Buka Ringkasan Materi Cheat Sheet"
                  onPress={() => {
                    if (hapticsOn) triggerHaptic('selection');
                    setCheatSheetOpen(true);
                  }}
                >
                  <Ionicons name="book" size={22} color="#FFFFFF" />
                </Tactile3DNodeButton>
                <View
                  style={[
                    styles.miniNodeTag,
                    {
                      backgroundColor: isDark ? '#1E1B4B' : '#EEF2FF',
                      borderColor: isDark ? '#6366F1' : '#C7D2FE',
                    },
                  ]}
                >
                  <Text
                    style={[styles.miniNodeTagTxt, { color: isDark ? '#C7D2FE' : '#4338CA' }]}
                    numberOfLines={1}
                  >
                    Ringkasan
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Interactive Raka Mascot Standing Beside the Winding Path */}
            {rakaAnchor ? (
              <View
                style={[
                  styles.rakaSideWrap,
                  {
                    left: rakaAnchor.x,
                    top: rakaAnchor.y,
                    width: rakaAnchor.rakaSize,
                  },
                ]}
              >
                <RakaMascot
                  mood={activeMood}
                  size={rakaAnchor.rakaSize}
                  animated={!reduceMotion}
                  interactive
                  triggerKey={rakaPokeTick}
                  accessibilityLabel="Ketuk Raka untuk melihat tips pendakian"
                  onPoke={() => {
                    setRakaPokeTick((k) => k + 1);
                    setRakaTipOpen((prev) => !prev);
                  }}
                />
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    if (hapticsOn) triggerHaptic('selection');
                    setRakaPokeTick((k) => k + 1);
                    setRakaTipOpen((prev) => !prev);
                  }}
                  style={[
                    styles.rakaHintChip,
                    {
                      backgroundColor: isDark ? '#142620' : '#FFFFFF',
                      borderColor: isDark ? '#34D399' : '#A7F3D0',
                    },
                  ]}
                >
                  <Ionicons name="chatbubble-ellipses" size={11} color="#059669" />
                  <Text style={[styles.rakaHintChipTxt, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                    {rakaTipOpen ? 'Tutup Tips' : 'Tips Raka'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {/* Tap-Triggered "Tips Raka" Speech Bubble (opens below Raka when near top to avoid MULAI overlap) */}
            {rakaTipOpen && rakaAnchor ? (
              <Pressable
                onPress={() => setRakaTipOpen(false)}
                style={[
                  styles.rakaBubbleOverlay,
                  {
                    top:
                      rakaAnchor.y < 110
                        ? rakaAnchor.y + rakaAnchor.rakaSize + 24
                        : Math.max(8, rakaAnchor.y - 86),
                    backgroundColor: isDark ? '#0F221C' : '#FFFFFF',
                    borderColor: isDark ? '#34D399' : '#10B981',
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Ionicons name="sparkles" size={13} color="#10B981" />
                    <Text style={[styles.rakaBubbleLabel, { color: isDark ? '#6EE7B7' : '#047857' }]}>
                      {t('mtn.rakaTips')}
                    </Text>
                  </View>
                  <Ionicons name="close" size={15} color={theme.muted} />
                </View>
                <Text style={[styles.rakaBubbleTxt, { color: theme.text }]}>
                  {posTip}
                </Text>
              </Pressable>
            ) : null}

            {/* Render All Positioned S-Curve Nodes (Pos 1..N + Treasure Chest) */}
            {positionedItems.map((item) => {
              if (item.kind === 'chest') {
                const chestUnlocked = item.isDone;
                const faceCol = chestUnlocked
                  ? '#F59E0B'
                  : isDark
                    ? '#334155'
                    : '#CBD5E1';
                const lipCol = chestUnlocked
                  ? '#B45309'
                  : isDark
                    ? '#1E293B'
                    : '#94A3B8';

                return (
                  <View
                    key={item.key}
                    style={[
                      styles.nodeAnchor,
                      {
                        left: item.cx - 88,
                        top: item.cy - NODE_SIZE / 2,
                        width: 176,
                      },
                    ]}
                  >
                    {chestUnlocked ? (
                      <FloatingStartBalloon
                        label="KLAIM HADIAH"
                        accentColor="#D97706"
                        isDark={isDark}
                        reduceMotion={reduceMotion}
                      />
                    ) : null}

                    <Tactile3DNodeButton
                      size={NODE_SIZE + 4}
                      lipHeight={NODE_LIP + 1}
                      faceColor={faceCol}
                      lipColor={lipCol}
                      borderColor={chestUnlocked ? '#FDE68A' : 'rgba(255,255,255,0.2)'}
                      glowColor={chestUnlocked ? '#F59E0B' : null}
                      disabledVisual={!chestUnlocked}
                      reduceMotion={reduceMotion}
                      accessibilityLabel={`Peti Hadiah ${rewardDisplayName}`}
                      onPress={() => {
                        if (!chestUnlocked) {
                          if (hapticsOn) triggerHaptic('warning');
                          showInlineHint(
                            `Selesaikan seluruh ${mountain.postCount} Pos hingga Puncak untuk membuka peti "${rewardDisplayName}"!`
                          );
                          return;
                        }
                        if (hapticsOn) triggerHaptic('success');
                        onPlayChestSfx?.();
                        setChestModalOpen(true);
                      }}
                    >
                      <Image
                        source={MOUNTAIN_ICONS.icon_chest}
                        style={{
                          width: 38,
                          height: 38,
                          opacity: chestUnlocked ? 1 : 0.62,
                        }}
                        resizeMode="contain"
                      />
                    </Tactile3DNodeButton>

                    <View
                      style={[
                        styles.nodeLabelPill,
                        {
                          backgroundColor: chestUnlocked
                            ? isDark
                              ? 'rgba(245,158,11,0.2)'
                              : '#FFFBEB'
                            : isDark
                              ? 'rgba(30,41,59,0.88)'
                              : 'rgba(255,255,255,0.92)',
                          borderColor: chestUnlocked ? '#F59E0B' : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.nodeLabelTitle,
                          { color: chestUnlocked ? (isDark ? '#FDE68A' : '#92400E') : theme.text },
                        ]}
                        numberOfLines={1}
                      >
                        {rewardDisplayName}
                      </Text>
                      <Text
                        style={[
                          styles.nodeLabelSub,
                          { color: chestUnlocked ? (isDark ? '#FBBF24' : '#B45309') : theme.muted },
                        ]}
                        numberOfLines={1}
                      >
                        {chestUnlocked ? 'Hadiah Puncak Terbuka ✓' : 'Peti Hadiah Puncak'}
                      </Text>
                    </View>
                  </View>
                );
              }

              // Standard / Active / Done / Locked Pos Node
              const { node: nd, index, isSummit, posStars, posAcc, isDone, isCurrent, isLocked } = item;

              let faceColor = '#10B981';
              let lipColor = '#047857';
              let borderColor = '#6EE7B7';
              let glowColor = null;

              if (isLocked) {
                faceColor = isDark ? '#334155' : '#CBD5E1';
                lipColor = isDark ? '#1E293B' : '#94A3B8';
                borderColor = isDark ? '#475569' : '#E2E8F0';
              } else if (isDone) {
                if (posStars >= 3) {
                  faceColor = '#F59E0B';
                  lipColor = '#B45309';
                  borderColor = '#FDE68A';
                  glowColor = '#F59E0B';
                } else {
                  faceColor = '#10B981';
                  lipColor = '#047857';
                  borderColor = '#6EE7B7';
                }
              } else if (isCurrent) {
                faceColor = palette.bg;
                lipColor = palette.lip;
                borderColor = '#A7F3D0';
                glowColor = palette.bg;
              }

              const shortLabel = isSummit
                ? `Pos ${index} · Puncak`
                : index === 1
                  ? 'Pos 1 · Basecamp'
                  : `Pos ${index}`;

              return (
                <View
                  key={item.key}
                  style={[
                    styles.nodeAnchor,
                    {
                      left: item.cx - 82,
                      top: item.cy - NODE_SIZE / 2,
                      width: 164,
                    },
                  ]}
                >
                  {/* Floating Bouncing "MULAI" Balloon above Active Pos */}
                  {isCurrent ? (
                    <FloatingStartBalloon
                      label={isSummit ? 'TAKLUKKAN' : 'MULAI'}
                      accentColor={palette.bg}
                      isDark={isDark}
                      reduceMotion={reduceMotion}
                    />
                  ) : null}

                  <View style={styles.nodeRingHost}>
                    {isCurrent ? (
                      <ActiveNodeProgressRing
                        progress={Math.max(0.22, progressRatio)}
                        accentColor={palette.bg}
                        isDark={isDark}
                      />
                    ) : null}

                    <Tactile3DNodeButton
                      size={NODE_SIZE}
                      lipHeight={NODE_LIP}
                      faceColor={faceColor}
                      lipColor={lipColor}
                      borderColor={borderColor}
                      glowColor={glowColor}
                      disabledVisual={isLocked}
                      reduceMotion={reduceMotion}
                      accessibilityLabel={`${shortLabel} ${isLocked ? 'terkunci' : isDone ? 'selesai' : 'siap dimulai'}`}
                      onPress={() => {
                        if (isLocked) {
                          if (hapticsOn) triggerHaptic('warning');
                          showInlineHint(t('mtn.unlockPrevPos', { pos: index - 1 }));
                          return;
                        }
                        onStartPos(mountain, nd);
                      }}
                    >
                      {isLocked ? (
                        <Ionicons
                          name="lock-closed"
                          size={28}
                          color={isDark ? '#94A3B8' : '#64748B'}
                        />
                      ) : isCurrent ? (
                        <View style={styles.activeAvatarRing}>
                          <AvatarRenderer
                            user={user}
                            size={44}
                            celebrate={celebrateVictory}
                          />
                        </View>
                      ) : isDone ? (
                        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                          <Ionicons
                            name={isSummit ? 'trophy' : 'checkmark-sharp'}
                            size={30}
                            color="#FFFFFF"
                          />
                        </View>
                      ) : (
                        <Ionicons
                          name={isSummit ? 'flag' : 'compass'}
                          size={28}
                          color="#FFFFFF"
                        />
                      )}
                    </Tactile3DNodeButton>
                  </View>

                  {/* Compact Node Caption + Stars/Elevation */}
                  <View
                    style={[
                      styles.nodeLabelPill,
                      {
                        backgroundColor: isCurrent
                          ? isDark
                            ? 'rgba(6,78,59,0.92)'
                            : '#ECFDF5'
                          : isDark
                            ? 'rgba(20,32,28,0.9)'
                            : 'rgba(255,255,255,0.94)',
                        borderColor: isCurrent
                          ? '#10B981'
                          : isDone
                            ? isDark
                              ? 'rgba(251,191,36,0.45)'
                              : '#FDE68A'
                            : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.nodeLabelTitle,
                        { color: isLocked ? theme.muted : theme.text },
                      ]}
                      numberOfLines={1}
                    >
                      {shortLabel}
                    </Text>

                    {isDone ? (
                      <View style={styles.nodeDoneStarsRow}>
                        {[1, 2, 3].map((st) => (
                          <Ionicons
                            key={st}
                            name={st <= Math.max(1, posStars) ? 'star' : 'star-outline'}
                            size={11}
                            color={st <= Math.max(1, posStars) ? '#F59E0B' : theme.muted}
                          />
                        ))}
                        {posAcc > 0 ? (
                          <Text style={[styles.nodeLabelSub, { color: isDark ? '#FDE68A' : '#B45309', marginLeft: 3 }]}>
                            {Math.round(posAcc)}%
                          </Text>
                        ) : null}
                      </View>
                    ) : (
                      <Text style={[styles.nodeLabelSub, { color: theme.muted }]} numberOfLines={1}>
                        {`${nd.elevation.toLocaleString('id-ID')} ${mountain.elevationUnit || 'mdpl'}`}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Inline Tooltip for Locked Pos / Locked Chest */}
      {inlineHint ? (
        <View
          pointerEvents="none"
          style={[
            styles.inlineTooltip,
            {
              bottom: Math.max(insets.bottom, 14) + 92,
              backgroundColor: isDark ? '#1E293B' : '#0F172A',
              borderColor: '#F59E0B',
            },
          ]}
        >
          <Ionicons name="lock-closed-outline" size={16} color="#FBBF24" />
          <Text style={styles.inlineTooltipTxt}>{inlineHint}</Text>
        </View>
      ) : null}

      {/* Cloud Sync Toast */}
      {syncToast ? (
        <View
          pointerEvents="none"
          style={[
            styles.syncToast,
            {
              bottom: Math.max(insets.bottom, 14) + 92,
              backgroundColor: syncToast.ok ? '#065F46' : '#991B1B',
              borderColor: syncToast.ok ? '#34D399' : '#FCA5A5',
            },
          ]}
        >
          <Ionicons
            name={syncToast.ok ? 'cloud-done-outline' : 'cloud-offline-outline'}
            size={16}
            color="#FFFFFF"
          />
          <Text style={styles.syncToastTxt} numberOfLines={2}>
            {syncToast.text}
          </Text>
        </View>
      ) : null}

      {/* Modal Peti Hadiah Puncak */}
      <Modal
        visible={chestModalOpen}
        transparent
        animationType={reduceMotion ? 'none' : 'fade'}
        onRequestClose={() => setChestModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: '#F59E0B' }]}>
            <View style={{ alignItems: 'center', gap: 10 }}>
              <View style={styles.chestModalRewardCircle}>
                {rewardAsset ? (
                  <Image source={rewardAsset} style={{ width: 64, height: 64 }} resizeMode="contain" />
                ) : (
                  <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 58, height: 58 }} resizeMode="contain" />
                )}
              </View>
              <Text style={[styles.modalKicker, { color: '#D97706' }]}>HADIAH PUNCAK TERBUKA</Text>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{rewardDisplayName}</Text>
              <Text style={[styles.modalBody, { color: theme.muted }]}>
                Selamat menaklukkan {mountain.name} ({formatElevation(mountain)}) dengan {Math.max(1, entry?.stars || 1)}★! Hadiah avatar ini sudah tersimpan otomatis di Studio Avatar &amp; Paspor Puncakmu.
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <TouchableOpacity
                onPress={() => setChestModalOpen(false)}
                style={[styles.modalSecondaryBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>Tutup</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setChestModalOpen(false);
                  onOpenPassportBook?.();
                }}
                style={[styles.modalPrimaryBtn, { backgroundColor: '#059669' }]}
              >
                <Ionicons name="book-outline" size={16} color="#FFFFFF" />
                <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>Paspor Puncak</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Ringkasan Materi / Cheat Sheet */}
      <Modal
        visible={cheatSheetOpen && Boolean(cheatSheetChapter)}
        transparent
        animationType={reduceMotion ? 'none' : 'fade'}
        onRequestClose={() => setCheatSheetOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border, maxHeight: '82%' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.cheatIconBox, { backgroundColor: isDark ? 'rgba(99,102,241,0.22)' : '#EEF2FF' }]}>
                <Ionicons name="book-outline" size={20} color={isDark ? '#A5B4FC' : '#4F46E5'} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.modalKicker, { color: isDark ? '#A5B4FC' : '#4F46E5' }]}>
                  {`CHEAT SHEET · KELAS ${userGrade}`}
                </Text>
                <Text style={[styles.modalTitleLeft, { color: theme.text }]} numberOfLines={2}>
                  {cheatSheetChapter?.title}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setCheatSheetOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={20} color={theme.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 10 }}>
              {cheatSheetChapter?.summary ? (
                <Text style={[styles.cheatSummaryTxt, { color: theme.textSecondary }]}>
                  {cheatSheetChapter.summary}
                </Text>
              ) : null}

              {Array.isArray(cheatSheetChapter?.subtopics) && cheatSheetChapter.subtopics.length > 0 ? (
                <View style={{ gap: 6 }}>
                  <Text style={{ fontSize: 11, fontWeight: '900', color: theme.muted, letterSpacing: 0.5 }}>
                    POIN KUNCI BAB INI
                  </Text>
                  {cheatSheetChapter.subtopics.slice(0, 5).map((sub, i) => (
                    <View
                      key={i}
                      style={[
                        styles.cheatBulletRow,
                        { backgroundColor: theme.elevated, borderColor: theme.border },
                      ]}
                    >
                      <Ionicons name="checkmark-circle" size={15} color="#10B981" style={{ marginTop: 1 }} />
                      <Text style={{ flex: 1, fontSize: 12.5, fontWeight: '700', color: theme.text, lineHeight: 18 }}>
                        {sub}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <TouchableOpacity
                onPress={() => setCheatSheetOpen(false)}
                style={[styles.modalSecondaryBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
              >
                <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>Tutup</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setCheatSheetOpen(false);
                  onOpenMaterialsTab?.();
                }}
                style={[styles.modalPrimaryBtn, { backgroundColor: '#4F46E5' }]}
              >
                <Ionicons name="library-outline" size={16} color="#FFFFFF" />
                <Text style={{ fontSize: 13, fontWeight: '900', color: '#FFFFFF' }}>Buka Materi</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  /* Sticky Full-Color Unit Banner */
  stickyBannerOuter: {
    paddingHorizontal: 14,
    paddingBottom: 8,
    zIndex: 10,
  },
  bannerFrame: {
    borderRadius: 18,
    paddingBottom: 4,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  bannerSurface: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 9,
    gap: 8,
  },
  bannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  bannerBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  bannerSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bannerMetaTxt: {
    flex: 1,
    minWidth: 0,
    fontSize: 11.5,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
  },
  bannerToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 0,
  },
  o2Badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    height: 28,
    borderRadius: 99,
    backgroundColor: 'rgba(15,23,42,0.26)',
    borderWidth: 1,
    borderColor: 'rgba(186,230,253,0.42)',
  },
  o2BadgeTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#E0F2FE',
  },
  bannerIconPill: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: 'rgba(15,23,42,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerIconPillOn: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.42)',
  },
  bannerTimerPillActive: {
    backgroundColor: 'rgba(245,158,11,0.34)',
    borderColor: '#FDE68A',
  },
  bannerTimerMiniTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FEF3C7',
    fontVariant: ['tabular-nums'],
  },
  swDrawerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 11,
    backgroundColor: 'rgba(15,23,42,0.24)',
    borderWidth: 1,
    borderColor: 'rgba(253,230,138,0.38)',
  },
  swDrawerTxt: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FEF3C7',
    fontVariant: ['tabular-nums'],
  },
  swDrawerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  swDrawerBtnTxt: {
    fontSize: 11,
    fontWeight: '900',
  },
  bannerProgTrack: {
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  bannerProgFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
  },

  /* Trail Canvas */
  trailAtmosphere: {
    position: 'relative',
    alignItems: 'center',
    minHeight: 460,
  },
  backdropArtWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 360,
  },
  trailIntroRow: {
    marginTop: 8,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  trailMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  trailMetaPillTxt: {
    fontSize: 11,
    fontWeight: '700',
  },
  windingCanvas: {
    position: 'relative',
  },

  /* 3D Nodes */
  nodeAnchor: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 4,
  },
  nodeRingHost: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeRingWrap: {
    position: 'absolute',
    top: -(RING_SIZE - NODE_SIZE) / 2,
    left: -(RING_SIZE - NODE_SIZE) / 2,
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  node3dLip: {
    position: 'absolute',
    left: 0,
  },
  node3dCap: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  nodeGlossRim: {
    position: 'absolute',
    top: 6,
    height: 5,
  },
  activeAvatarRing: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Floating "MULAI" Balloon */
  startBalloonWrap: {
    position: 'absolute',
    top: -42,
    alignItems: 'center',
    zIndex: 8,
  },
  startBalloonPill: {
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 11,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  startBalloonTxt: {
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  startBalloonCaret: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },

  /* Labels under Nodes */
  nodeLabelPill: {
    marginTop: 7,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    maxWidth: 162,
  },
  nodeLabelTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    textAlign: 'center',
  },
  nodeLabelSub: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  nodeDoneStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    marginTop: 1,
  },

  /* Side Cheat Sheet Node */
  sideNodeAbs: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 5,
  },
  miniNodeTag: {
    marginTop: 5,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 8,
    borderWidth: 1,
  },
  miniNodeTagTxt: {
    fontSize: 10,
    fontWeight: '800',
  },

  /* Raka Mascot & Tap Speech Bubble */
  rakaSideWrap: {
    position: 'absolute',
    alignItems: 'center',
    zIndex: 6,
  },
  rakaHintChip: {
    marginTop: -4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1,
  },
  rakaHintChipTxt: {
    fontSize: 10,
    fontWeight: '800',
  },
  rakaBubbleOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 4,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  rakaBubbleLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  rakaBubbleTxt: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },

  /* Inline Locked Tooltip & Sync Toast */
  inlineTooltip: {
    position: 'absolute',
    left: 18,
    right: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1.5,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  inlineTooltipTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  syncToast: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  syncToastTxt: { flex: 1, fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },

  /* Modals */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.62)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 18,
  },
  chestModalRewardCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(245,158,11,0.16)',
    borderWidth: 2,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalKicker: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
  },
  modalTitleLeft: {
    fontSize: 15.5,
    fontWeight: '900',
    marginTop: 2,
  },
  modalBody: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  modalSecondaryBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtn: {
    flex: 1.3,
    minHeight: 44,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  cheatIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cheatSummaryTxt: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 20,
  },
  cheatBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
});
