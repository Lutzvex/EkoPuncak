// MountainWindingTrailView — Focus Trail Mode ala Duolingo (Expo Go 100%, Light & Dark WCAG AA)
// Features:
// - Single StatusBarShield + 1-row slim Duolingo HUD (50dp): Back, Quick Mountain Switcher pill, Streak, O2, More (...)
// - Compact "..." popover: SFX toggle, BGM toggle, Info Gunung & Speedrun sheet, EkoTutor shortcut
// - Colored Pos Header Banner immediately below HUD (6 rotating palettes preserved intact)
// - Clean Duolingo S-curve 7-node path: zero permanent text pills on done/locked nodes, 0px overlap MULAI balloon on active node
// - 1 clean primary RakaTrackCompanion per Pos on open pocket, zero node collision, respects reduceMotion

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { StatusBarShield, triggerHaptic } from './ui';
import RakaTrackCompanion from './RakaTrackCompanion';
import { MOUNTAIN_ICONS } from '../data/mountain-manifest';
import { AVATAR_ASSETS } from './avatar-manifest';
import { getRakaPathAsset } from '../data/raka-path-assets';
import {
  TOTAL_MOUNTAINS,
  formatElevation,
  getMountainEntry,
  isMountainUnlocked,
} from '../data/mountains-expedition';
import {
  S_CURVE_SHIFTS,
  SPECIAL_NODE_PALETTES,
  STEP_IONICONS,
  STEP_SHORT_LABELS,
  formatStopwatchFull,
} from '../utils/mountain-path-helpers';

const NODE_SIZE = 66;
const BOSS_NODE_SIZE = 74;
const NODE_LIP = 5;
const NODE_HALO_PAD = 8;
const NODE_ROW_HEIGHT = 114;
const TRACK_TOP_PAD = 46;
const TRACK_BOTTOM_PAD = 36;

function FloatingStartBalloon({ label = 'MULAI', textColor, borderColor, isDark, reduceMotion }) {
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      bob.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: -4,
          duration: 760,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 760,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bob, reduceMotion]);

  const bg = isDark ? '#131F1A' : '#FFFFFF';
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.mulaiWrap, { transform: [{ translateY: bob }] }]}
    >
      <View style={[styles.mulaiPill, { backgroundColor: bg, borderColor }]}>
        <Text style={[styles.mulaiTxt, { color: textColor }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <View style={[styles.mulaiCaret, { borderTopColor: borderColor }]} />
    </Animated.View>
  );
}

function ActivePulseRing({ size, ringColor, reduceMotion }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0.35);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1050,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1050,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduceMotion]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.82, 0.24] });
  const ringSize = size + NODE_HALO_PAD * 2;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pulseRing,
        {
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize / 2,
          borderColor: ringColor,
          backgroundColor: ringColor,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
}

function Tactile3DStepNode({
  step,
  unitPalette,
  isDark,
  reduceMotion,
  hapticsOn,
  onPress,
}) {
  const pressY = useRef(new Animated.Value(0)).current;

  const isBoss = step.stepId === 'boss';
  const isChest = step.stepId === 'chest';
  const isLocked = step.state === 'locked';
  const isGuideOnly = step.state === 'guide-open';
  const isDone = step.state === 'done';
  const isActive = step.state === 'active';

  const size = isBoss ? BOSS_NODE_SIZE : NODE_SIZE;
  const radius = Math.round(size / 2);
  const stageSize = size + NODE_HALO_PAD * 2;

  let faceColor = unitPalette.node;
  let lipColor = unitPalette.lip;
  let borderColor = 'rgba(255,255,255,0.34)';
  let iconColor = '#FFFFFF';
  let ringColor = unitPalette.ring;

  if (isLocked) {
    const lp = isDark ? SPECIAL_NODE_PALETTES.lockedDark : SPECIAL_NODE_PALETTES.lockedLight;
    faceColor = lp.node;
    lipColor = lp.lip;
    borderColor = lp.border;
    iconColor = lp.icon;
  } else if (isGuideOnly) {
    faceColor = isDark ? '#1A2B24' : '#FFFFFF';
    lipColor = unitPalette.lip;
    borderColor = unitPalette.node;
    iconColor = isDark ? unitPalette.tooltipTextDark : unitPalette.banner;
  } else if (isChest) {
    faceColor = SPECIAL_NODE_PALETTES.chest.node;
    lipColor = SPECIAL_NODE_PALETTES.chest.lip;
    borderColor = SPECIAL_NODE_PALETTES.chest.border;
    iconColor = SPECIAL_NODE_PALETTES.chest.icon;
    ringColor = SPECIAL_NODE_PALETTES.chest.ring;
  } else if (isBoss) {
    faceColor = SPECIAL_NODE_PALETTES.boss.node;
    lipColor = SPECIAL_NODE_PALETTES.boss.lip;
    borderColor = SPECIAL_NODE_PALETTES.boss.border;
    iconColor = SPECIAL_NODE_PALETTES.boss.icon;
    ringColor = SPECIAL_NODE_PALETTES.boss.ring;
  }

  const iconName = STEP_IONICONS[step.stepId] || 'star';
  const shortLabel = STEP_SHORT_LABELS[step.stepId] || step.title;

  const handlePressIn = () => {
    if (reduceMotion) {
      pressY.setValue(NODE_LIP - 1);
      return;
    }
    Animated.timing(pressY, {
      toValue: NODE_LIP - 1,
      duration: 70,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (reduceMotion) {
      pressY.setValue(0);
      return;
    }
    Animated.spring(pressY, {
      toValue: 0,
      friction: 6,
      tension: 240,
      useNativeDriver: true,
    }).start();
  };

  const handleTap = () => {
    if (hapticsOn) triggerHaptic(isLocked ? 'warning' : 'selection');
    onPress?.();
  };

  const balloonBorder = isChest
    ? SPECIAL_NODE_PALETTES.chest.node
    : isBoss
      ? SPECIAL_NODE_PALETTES.boss.node
      : unitPalette.node;
  const balloonText = isChest
    ? isDark
      ? '#FDE68A'
      : '#B45309'
    : isBoss
      ? isDark
        ? '#FEF08A'
        : '#A16207'
      : isDark
        ? unitPalette.tooltipTextDark
        : unitPalette.tooltipText;

  return (
    <View style={styles.nodeColumnWrap}>
      {isActive ? (
        <FloatingStartBalloon
          label="MULAI"
          textColor={balloonText}
          borderColor={balloonBorder}
          isDark={isDark}
          reduceMotion={reduceMotion}
        />
      ) : null}

      <View
        style={{
          width: stageSize,
          height: stageSize + NODE_LIP,
          alignItems: 'center',
          justifyContent: 'flex-start',
        }}
      >
        {isActive ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: stageSize,
              height: stageSize,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ActivePulseRing size={size} ringColor={ringColor} reduceMotion={reduceMotion} />
          </View>
        ) : null}

        <Pressable
          onPress={handleTap}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Pos ${step.posIndex} langkah ${step.stepIndex}: ${shortLabel}${isDone ? ', selesai' : isLocked ? ', terkunci' : isActive ? ', langkah aktif' : ''}`}
          style={{
            position: 'absolute',
            top: NODE_HALO_PAD,
            width: size,
            height: size + NODE_LIP,
            alignItems: 'center',
            justifyContent: 'flex-start',
          }}
        >
          <View
            pointerEvents="none"
            style={[
              styles.nodeLip,
              {
                width: size,
                height: size,
                top: NODE_LIP,
                borderRadius: radius,
                backgroundColor: lipColor,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.nodeCap,
              {
                width: size,
                height: size,
                borderRadius: radius,
                backgroundColor: faceColor,
                borderColor,
                transform: [{ translateY: pressY }],
              },
            ]}
          >
            <View
              pointerEvents="none"
              style={[
                styles.nodeGloss,
                {
                  width: Math.round(size * 0.52),
                  backgroundColor: isLocked ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.32)',
                },
              ]}
            />
            <Ionicons name={iconName} size={isBoss ? 29 : 25} color={iconColor} />
          </Animated.View>

          {isDone ? (
            <View
              pointerEvents="none"
              style={[
                styles.doneBadge,
                {
                  backgroundColor: isBoss ? '#CA8A04' : '#16A34A',
                  borderColor: isDark ? '#0B1310' : '#FFFFFF',
                },
              ]}
            >
              <Ionicons name={isBoss ? 'star' : 'checkmark'} size={12} color="#FFFFFF" />
            </View>
          ) : isLocked ? (
            <View
              pointerEvents="none"
              style={[
                styles.lockBadge,
                {
                  backgroundColor: isDark ? '#1A2B24' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                },
              ]}
            >
              <Ionicons name="lock-closed" size={10} color={isDark ? '#94A3B8' : '#64748B'} />
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

export default function MountainWindingTrailView({
  mountain,
  levelMeta,
  normEntry,
  trailModel,
  expProgress,
  mountainsList = [],
  streakCount = 0,
  maxO2,
  extraO2Bonus = 0,
  userGrade,
  languageCode,
  theme,
  isDark,
  reduceMotion,
  insets,
  screenWidth,
  isTablet,
  hapticsOn,
  sfxOn,
  bgmOn,
  swRunning,
  swElapsedMs,
  refreshing,
  syncToast,
  getDynamicText,
  onBack,
  onSelectMountain,
  onOpenTutor,
  onRefresh,
  onToggleSfx,
  onToggleBgm,
  onToggleStopwatch,
  onResetStopwatch,
  onPressStep,
  onPressJumpTest,
  onOpenPassportBook,
}) {
  const scrollRef = useRef(null);
  const unitYMapRef = useRef({});
  const autoScrolledMountainRef = useRef('');
  const [openCompanionPos, setOpenCompanionPos] = useState(null);
  const [inlineHint, setInlineHint] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const hintTimerRef = useRef(null);

  useEffect(() => () => clearTimeout(hintTimerRef.current), []);

  // Reset per-mountain local UI state and apply scroll rule (top=0 when conquered or Pos 1 Step 1)
  useEffect(() => {
    setOpenCompanionPos(null);
    setInlineHint(null);
    setMenuOpen(false);
    setInfoModalOpen(false);
    setSwitcherOpen(false);
    unitYMapRef.current = {};
    autoScrolledMountainRef.current = '';
    if (!trailModel?.shouldAutoScroll) {
      const id = setTimeout(() => {
        scrollRef.current?.scrollTo?.({ y: 0, animated: false });
      }, 40);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [mountain?.id, trailModel?.shouldAutoScroll]);

  const tryAutoScrollMidProgress = useCallback(() => {
    if (!mountain?.id || !trailModel?.shouldAutoScroll || !trailModel?.activeStepLoc) return;
    const posIdx = Math.max(1, Number(trailModel.activeStepLoc.posIndex) || 1);
    const stepIdx = Math.max(1, Number(trailModel.activeStepLoc.stepIndex) || 1);
    const scrollKey = `${mountain.id}:${posIdx}:${stepIdx}`;
    if (autoScrolledMountainRef.current === scrollKey) return;
    const unitY = unitYMapRef.current[posIdx];
    if (typeof unitY !== 'number') return;

    autoScrolledMountainRef.current = scrollKey;
    const stepRowIdx = Math.max(0, stepIdx - 1);
    // Jaga agar Banner POS 1 (maupun banner awal tiap Pos) selalu tampil 100% utuh di bawah HUD 1-baris
    let targetY = 0;
    if (posIdx === 1 && stepRowIdx <= 2) {
      targetY = 0;
    } else if (stepRowIdx <= 2) {
      targetY = Math.max(0, unitY - 12);
    } else {
      const approxBannerH = 140;
      targetY = Math.max(0, unitY + approxBannerH + TRACK_TOP_PAD + stepRowIdx * NODE_ROW_HEIGHT - 210);
    }
    setTimeout(() => {
      scrollRef.current?.scrollTo?.({ y: targetY, animated: !reduceMotion });
    }, 90);
  }, [mountain?.id, reduceMotion, trailModel?.activeStepLoc, trailModel?.shouldAutoScroll]);

  const showInlineHint = useCallback((msg) => {
    clearTimeout(hintTimerRef.current);
    setInlineHint(String(msg || ''));
    hintTimerRef.current = setTimeout(() => setInlineHint(null), 3000);
  }, []);

  const containerMaxW = isTablet ? 640 : screenWidth;
  const trackWidth = Math.max(300, Math.min(containerMaxW - 24, 580));
  const centerX = trackWidth / 2;
  const maxAmplitude = Math.max(48, Math.min(82, Math.round((trackWidth - NODE_SIZE - 44) * 0.34)));
  const rakaSize = screenWidth <= 380 ? 96 : 106;

  const totalSteps = Math.max(1, trailModel?.totalAllSteps || 21);
  const doneSteps = Math.min(totalSteps, trailModel?.totalDoneSteps || 0);
  const progressPct = Math.round((doneSteps / totalSteps) * 100);
  const mountainStars = Math.max(0, Math.min(3, Number(normEntry?.stars) || 0));
  const rewardAsset = mountain?.unlockAvatarRewardId
    ? AVATAR_ASSETS[mountain.unlockAvatarRewardId]
    : null;
  const rewardDisplayName = getDynamicText(
    `mtn:${mountain.id}:reward`,
    mountain.unlockAvatarRewardName,
    { lang: languageCode, autoQueue: true }
  );
  const safeMaxO2 = Math.max(1, Number(maxO2) || 4);
  const totalO2 = safeMaxO2 + Math.max(0, Number(extraO2Bonus) || 0);
  const safeStreak = Math.max(0, Math.floor(Number(streakCount) || 0));
  const bottomPad = Math.max(insets?.bottom || 0, 16) + 104;
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const popoverTopOffset = Math.max(insets?.top || 0, androidTop, 0) + 54;

  const canvasBg = theme.bg || (isDark ? '#0B1310' : '#F8FAF7');
  const hudSurface = theme.surface || (isDark ? '#131F1A' : '#FFFFFF');
  const cardSurface = theme.card || hudSurface;
  const modalAnim = reduceMotion ? 'none' : 'fade';

  const switcherItems = useMemo(() => {
    const safeProg = expProgress || { mountains: {} };
    return (Array.isArray(mountainsList) ? mountainsList : []).map((m) => {
      const unlocked = isMountainUnlocked(m.id, safeProg);
      const entry = getMountainEntry(safeProg, m.id);
      const donePos = Math.min(m.postCount, Number(entry?.completedPos) || 0);
      const stars = Math.max(0, Math.min(3, Number(entry?.stars) || 0));
      return {
        mountain: m,
        unlocked,
        donePos,
        stars,
        isCurrent: m.id === mountain?.id,
      };
    });
  }, [expProgress, mountain?.id, mountainsList]);

  const handleStepTap = (unit, step) => {
    if (step.state === 'locked') {
      const prevHint = step.prevStepTitle
        ? `Selesaikan "${step.prevStepTitle}" dulu untuk membuka ${STEP_SHORT_LABELS[step.stepId] || step.title}.`
        : `Tuntaskan Pos ${Math.max(1, unit.posIndex - 1)} atau ikuti Tes Loncat Pos ${unit.posIndex} dulu.`;
      showInlineHint(prevHint);
      return;
    }
    setOpenCompanionPos(null);
    onPressStep?.(unit, step);
  };

  const buildUnitSvgPaths = useCallback(
    (unit) => {
      const steps = unit.steps || [];
      const dir = unit.curveDir || 1;
      const pts = steps.map((st, idx) => {
        const shift = S_CURVE_SHIFTS[idx] ?? 0;
        const x = Math.round(centerX + shift * maxAmplitude * dir);
        const y = TRACK_TOP_PAD + idx * NODE_ROW_HEIGHT + Math.round(NODE_SIZE / 2);
        return { x, y, done: st.isStepDone };
      });
      const segments = [];
      for (let i = 0; i < pts.length - 1; i += 1) {
        const a = pts[i];
        const b = pts[i + 1];
        const midY = Math.round((a.y + b.y) / 2);
        const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
        segments.push({ key: `${i}-${i + 1}`, d, done: a.done && b.done });
      }
      return { pts, segments };
    },
    [centerX, maxAmplitude]
  );

  const trackHeight =
    TRACK_TOP_PAD + 6 * NODE_ROW_HEIGHT + BOSS_NODE_SIZE + NODE_LIP + TRACK_BOTTOM_PAD;

  return (
    <View style={[styles.root, { backgroundColor: canvasBg }]}>
      {/* Single SafeArea StatusBar Shield owner in Focus Trail Mode */}
      <StatusBarShield backgroundColor={hudSurface} />

      {/* 1-Row Slim Duolingo HUD (height: 50dp) */}
      <View
        style={[
          styles.hudBar,
          {
            backgroundColor: hudSurface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        {/* Left: Back (44x44) + Quick Mountain Switcher Pill */}
        <View style={styles.hudLeft}>
          <Pressable
            onPress={() => {
              if (hapticsOn) triggerHaptic('selection');
              onBack?.();
            }}
            accessibilityRole="button"
            accessibilityLabel="Kembali ke Peta Gunung"
            style={({ pressed }) => [
              styles.hudIconBtn,
              {
                backgroundColor: pressed ? theme.bgSoft : 'transparent',
              },
            ]}
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>

          <Pressable
            onPress={() => {
              if (hapticsOn) triggerHaptic('selection');
              setSwitcherOpen(true);
            }}
            hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
            accessibilityRole="button"
            accessibilityLabel={`Ganti gunung cepat, saat ini ${mountain.name}`}
            style={({ pressed }) => [
              styles.mtnSwitcherPill,
              {
                backgroundColor: theme.bgSoft,
                borderColor: theme.border,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text style={[styles.mtnSwitcherTxt, { color: theme.text }]} numberOfLines={1}>
              {mountain.name}
            </Text>
            <Ionicons name="chevron-down" size={14} color={theme.muted} />
          </Pressable>
        </View>

        {/* Right: Streak + O2 + More (...) */}
        <View style={styles.hudRight}>
          <View
            accessible
            accessibilityLabel={`Streak belajar ${safeStreak} hari`}
            style={styles.hudStatItem}
          >
            <Ionicons name="flame" size={17} color={isDark ? '#FB923C' : '#EA580C'} />
            <Text
              style={[
                styles.hudStatTxt,
                { color: isDark ? '#FDBA74' : '#C2410C' },
              ]}
              numberOfLines={1}
            >
              {safeStreak}
            </Text>
          </View>

          <Pressable
            onPress={() => {
              if (hapticsOn) triggerHaptic('selection');
              setInfoModalOpen(true);
            }}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel={`Stamina O2 ${totalO2} dari ${safeMaxO2}, ketuk info gunung`}
            style={({ pressed }) => [
              styles.hudStatItem,
              { opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Ionicons name="water" size={16} color={isDark ? '#38BDF8' : '#0EA5E9'} />
            <Text
              style={[
                styles.hudStatTxt,
                { color: isDark ? '#7DD3FC' : '#0369A1' },
              ]}
              numberOfLines={1}
            >
              {totalO2}/{safeMaxO2}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (hapticsOn) triggerHaptic('selection');
              setMenuOpen(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Buka menu SFX, BGM, Info Gunung, dan EkoTutor"
            style={({ pressed }) => [
              styles.hudIconBtn,
              {
                backgroundColor: pressed ? theme.bgSoft : 'transparent',
              },
            ]}
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>

      {/* Trail ScrollView — Colored Pos Banner immediately below HUD */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          isTablet && { maxWidth: 640, width: '100%', alignSelf: 'center' },
          { paddingBottom: bottomPad },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#15803D"
            colors={['#15803D']}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {(trailModel?.units || []).map((unit, unitIdx) => {
          const pal = unit.unitPalette;
          const { pts, segments } = buildUnitSvgPaths(unit);
          const isCompanionOpen = openCompanionPos === unit.posIndex;
          const companionTop = TRACK_TOP_PAD + Math.round(NODE_ROW_HEIGHT * 1.35);
          const companionSideOffset = 10;

          return (
            <View
              key={`pos-unit-${unit.posIndex}`}
              onLayout={(ev) => {
                unitYMapRef.current[unit.posIndex] = ev.nativeEvent.layout.y;
                if (trailModel?.activeStepLoc?.posIndex === unit.posIndex) {
                  tryAutoScrollMidProgress();
                }
              }}
              style={[
                styles.unitSection,
                unitIdx === 0 && { marginTop: 0 },
                { zIndex: isCompanionOpen ? 60 : 1, elevation: isCompanionOpen ? 10 : 0 },
              ]}
            >
              {/* Vibrant Rotating Pos Header Banner (6 Duolingo Palettes Preserved) */}
              <View
                style={[
                  styles.unitBannerWrap,
                  {
                    backgroundColor: pal.bannerLip,
                  },
                ]}
              >
                <View style={[styles.unitBannerFace, { backgroundColor: pal.banner }]}>
                  <View style={styles.unitBannerTop}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={styles.eyebrowRow}>
                        <Text style={styles.unitEyebrow} numberOfLines={1}>
                          POS {unit.posIndex} · {unit.elevation.toLocaleString('id-ID')} {mountain.elevationUnit || 'mdpl'} · {unit.chapterTitle}
                        </Text>
                      </View>
                      <Text style={styles.unitHeading} numberOfLines={2}>
                        {unit.stageInfo.posHeadingTitle}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.unitBannerFooter}>
                    <View style={styles.unitProgressRow}>
                      <View style={styles.unitProgressChip}>
                        <Text style={styles.unitProgressTxt}>
                          {unit.doneCount}/{unit.totalSteps} langkah
                        </Text>
                      </View>
                      <View style={styles.unitStarsRow}>
                        {[1, 2, 3].map((s) => (
                          <Ionicons
                            key={s}
                            name={s <= unit.posStars ? 'star' : 'star-outline'}
                            size={14}
                            color={s <= unit.posStars ? '#FDE047' : 'rgba(255,255,255,0.52)'}
                          />
                        ))}
                      </View>
                      {unit.jumped ? (
                        <View style={styles.jumpedTag}>
                          <Text style={styles.jumpedTagTxt}>LONCAT</Text>
                        </View>
                      ) : null}
                    </View>

                    <View style={styles.unitActionRow}>
                      <TouchableOpacity
                        onPress={() => {
                          if (hapticsOn) triggerHaptic('selection');
                          const conceptStep =
                            (unit.steps || []).find((st) => st.stepId === 'concept') || unit.steps?.[0];
                          if (conceptStep) onPressStep?.(unit, conceptStep);
                        }}
                        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                        accessibilityRole="button"
                        accessibilityLabel={`Panduan materi Pos ${unit.posIndex}`}
                        style={styles.guideBtn}
                      >
                        <Ionicons name="book-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.guideBtnTxt}>Panduan</Text>
                      </TouchableOpacity>

                      {!unit.posUnlocked ? (
                        <TouchableOpacity
                          onPress={() => {
                            if (hapticsOn) triggerHaptic('selection');
                            onPressJumpTest?.(unit);
                          }}
                          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                          accessibilityRole="button"
                          accessibilityLabel={`Tes loncat ke Pos ${unit.posIndex}`}
                          style={styles.jumpBtn}
                        >
                          <Ionicons name="play-forward" size={14} color="#78350F" />
                          <Text style={styles.jumpBtnTxt}>Loncat</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                </View>
              </View>

              {/* Seamless Open S-Curve Track Canvas */}
              <View style={[styles.openTrackCanvas, { width: trackWidth, height: trackHeight }]}>
                <Svg
                  width={trackWidth}
                  height={trackHeight}
                  pointerEvents="none"
                  style={StyleSheet.absoluteFill}
                >
                  {segments.map((seg) => (
                    <Path
                      key={seg.key}
                      d={seg.d}
                      fill="none"
                      stroke={
                        seg.done
                          ? pal.trailDone
                          : isDark
                            ? 'rgba(148, 163, 184, 0.34)'
                            : 'rgba(148, 163, 184, 0.62)'
                      }
                      strokeOpacity={seg.done ? 0.66 : 1}
                      strokeWidth={4}
                      strokeDasharray="7,7"
                      strokeLinecap="round"
                    />
                  ))}
                </Svg>

                {/* 1 Clean Primary RakaTrackCompanion per Pos on open pocket */}
                <View
                  style={[
                    styles.companionAnchor,
                    {
                      top: companionTop,
                      ...(unit.companionSide === 'left'
                        ? { left: companionSideOffset }
                        : { right: companionSideOffset }),
                      zIndex: isCompanionOpen ? 85 : 15,
                    },
                  ]}
                >
                  <RakaTrackCompanion
                    poseKey={unit.companionPose}
                    side={unit.companionSide}
                    size={rakaSize}
                    posIndex={unit.posIndex}
                    chapterTitle={unit.stageInfo.posHeadingTitle}
                    tipText={unit.tipText}
                    open={isCompanionOpen}
                    onToggleOpen={(nextOpen) => setOpenCompanionPos(nextOpen ? unit.posIndex : null)}
                    isDark={isDark}
                    reduceMotion={reduceMotion}
                    hapticsOn={hapticsOn}
                    screenWidth={screenWidth}
                  />
                </View>

                {/* 7 Clean Tactile 3D Step Nodes (Zero Permanent Pills, Exact SVG Center Alignment) */}
                {(unit.steps || []).map((step, sIdx) => {
                  const pt = pts[sIdx] || { x: centerX, y: TRACK_TOP_PAD + sIdx * NODE_ROW_HEIGHT + 33 };
                  const nodeSize = step.stepId === 'boss' ? BOSS_NODE_SIZE : NODE_SIZE;
                  const wrapperW = nodeSize + NODE_HALO_PAD * 2 + 24;
                  return (
                    <View
                      key={step.id || `${unit.posIndex}-${step.stepId}`}
                      style={[
                        styles.nodeAbsolute,
                        {
                          left: Math.round(pt.x - wrapperW / 2),
                          top: Math.round(pt.y - (nodeSize / 2 + NODE_HALO_PAD)),
                          width: wrapperW,
                          zIndex: step.state === 'active' ? 30 : 20,
                        },
                      ]}
                    >
                      <Tactile3DStepNode
                        step={step}
                        unitPalette={pal}
                        isDark={isDark}
                        reduceMotion={reduceMotion}
                        hapticsOn={hapticsOn}
                        onPress={() => handleStepTap(unit, step)}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Popover Menu (...) — SFX, BGM, Info Gunung, EkoTutor */}
      <Modal
        visible={menuOpen}
        transparent
        animationType={modalAnim}
        onRequestClose={() => setMenuOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[
              styles.popoverCard,
              {
                top: popoverTopOffset,
                backgroundColor: hudSurface,
                borderColor: theme.border,
              },
            ]}
          >
            <Pressable
              onPress={() => {
                onToggleSfx?.();
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: Boolean(sfxOn) }}
              accessibilityLabel={`Efek suara SFX ${sfxOn ? 'aktif' : 'mati'}`}
              style={({ pressed }) => [
                styles.popoverRow,
                { borderBottomColor: theme.borderSubtle || theme.border, opacity: pressed ? 0.78 : 1 },
              ]}
            >
              <Ionicons
                name={sfxOn ? 'volume-high' : 'volume-mute'}
                size={19}
                color={sfxOn ? (isDark ? '#84CC16' : '#2D7A00') : theme.muted}
              />
              <Text style={[styles.popoverRowTxt, { color: theme.text }]}>Efek Suara (SFX)</Text>
              <View
                style={[
                  styles.popoverStateChip,
                  {
                    backgroundColor: sfxOn
                      ? isDark
                        ? 'rgba(132, 204, 22, 0.2)'
                        : '#ECFCCB'
                      : theme.bgSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.popoverStateTxt,
                    { color: sfxOn ? (isDark ? '#BEF264' : '#2D7A00') : theme.muted },
                  ]}
                >
                  {sfxOn ? 'Aktif' : 'Mati'}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                onToggleBgm?.();
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: Boolean(bgmOn) }}
              accessibilityLabel={`Musik latar BGM ${bgmOn ? 'aktif' : 'mati'}`}
              style={({ pressed }) => [
                styles.popoverRow,
                { borderBottomColor: theme.borderSubtle || theme.border, opacity: pressed ? 0.78 : 1 },
              ]}
            >
              <Ionicons
                name={bgmOn ? 'musical-notes' : 'musical-note-outline'}
                size={19}
                color={bgmOn ? (isDark ? '#84CC16' : '#2D7A00') : theme.muted}
              />
              <Text style={[styles.popoverRowTxt, { color: theme.text }]}>Musik Latar (BGM)</Text>
              <View
                style={[
                  styles.popoverStateChip,
                  {
                    backgroundColor: bgmOn
                      ? isDark
                        ? 'rgba(132, 204, 22, 0.2)'
                        : '#ECFCCB'
                      : theme.bgSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.popoverStateTxt,
                    { color: bgmOn ? (isDark ? '#BEF264' : '#2D7A00') : theme.muted },
                  ]}
                >
                  {bgmOn ? 'Aktif' : 'Mati'}
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={() => {
                if (hapticsOn) triggerHaptic('selection');
                setMenuOpen(false);
                setInfoModalOpen(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Buka Info Gunung dan Speedrun"
              style={({ pressed }) => [
                styles.popoverRow,
                { borderBottomColor: theme.borderSubtle || theme.border, opacity: pressed ? 0.78 : 1 },
              ]}
            >
              <Ionicons name="information-circle-outline" size={20} color={isDark ? '#38BDF8' : '#0369A1'} />
              <Text style={[styles.popoverRowTxt, { color: theme.text }]}>Info Gunung</Text>
              <Text style={[styles.popoverMetaTxt, { color: theme.muted }]}>{progressPct}%</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                onOpenTutor?.();
              }}
              accessibilityRole="button"
              accessibilityLabel="Buka EkoTutor AI untuk materi gunung ini"
              style={({ pressed }) => [
                styles.popoverRow,
                { borderBottomWidth: 0, opacity: pressed ? 0.78 : 1 },
              ]}
            >
              <Ionicons name="sparkles-outline" size={19} color={isDark ? '#C4B5FD' : '#6D28D9'} />
              <Text style={[styles.popoverRowTxt, { color: theme.text }]}>Tanya EkoTutor</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.muted} />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Info Gunung & Speedrun Sheet */}
      <Modal
        visible={infoModalOpen}
        transparent
        animationType={modalAnim}
        onRequestClose={() => setInfoModalOpen(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setInfoModalOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[
              styles.sheetCard,
              {
                backgroundColor: cardSurface,
                borderColor: theme.border,
                paddingBottom: Math.max(insets?.bottom || 0, 16) + 8,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.sheetTitle, { color: theme.text }]} numberOfLines={1}>
                  {mountain.name}
                </Text>
                <Text style={[styles.sheetSub, { color: theme.muted }]} numberOfLines={1}>
                  {levelMeta?.code || `Lv.${mountain.level}`} · {formatElevation(mountain)} · Kelas {userGrade}
                </Text>
              </View>
              <Pressable
                onPress={() => setInfoModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Tutup Info Gunung"
                style={[styles.sheetCloseBtn, { backgroundColor: theme.bgSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
              <View style={styles.summaryTopRow}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={styles.summaryBadgesRow}>
                    <View style={[styles.levelChip, { backgroundColor: levelMeta?.accent || '#15803D' }]}>
                      <Text style={styles.levelChipTxt}>{levelMeta?.code || `Lv.${mountain.level}`}</Text>
                    </View>
                    <View
                      style={[
                        styles.metaChip,
                        {
                          backgroundColor: isDark ? '#0C4A6E' : '#E0F2FE',
                          borderColor: isDark ? '#0284C7' : '#7DD3FC',
                        },
                      ]}
                    >
                      <Text style={[styles.metaChipTxt, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>
                        {totalO2}/{safeMaxO2} O2{extraO2Bonus > 0 ? ` (+${extraO2Bonus})` : ''}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.summaryTitle, { color: theme.text }]} numberOfLines={2}>
                    {trailModel?.chapterTitle || mountain.name}
                  </Text>
                  <Text style={[styles.summarySub, { color: theme.muted }]} numberOfLines={1}>
                    {mountain.postCount} Pos ({totalSteps} Langkah)
                    {mountain.isEndless && normEntry?.endlessWave > 0 ? ` · Wave ${normEntry.endlessWave}` : ''}
                  </Text>
                </View>

                <View style={styles.summaryStarsBox}>
                  <View style={{ flexDirection: 'row', gap: 2 }}>
                    {[1, 2, 3].map((i) => (
                      <Ionicons
                        key={i}
                        name={i <= mountainStars ? 'star' : 'star-outline'}
                        size={16}
                        color={i <= mountainStars ? '#F59E0B' : theme.borderStrong || '#94A3B8'}
                      />
                    ))}
                  </View>
                  <Text style={[styles.summaryPctTxt, { color: isDark ? '#84CC16' : '#2D7A00' }]}>
                    {progressPct}%
                  </Text>
                </View>
              </View>

              <View style={styles.progRow}>
                <View style={[styles.progTrack, { backgroundColor: theme.bgSoft }]}>
                  <View
                    style={[
                      styles.progFill,
                      {
                        width: `${Math.max(progressPct > 0 ? 4 : 0, progressPct)}%`,
                        backgroundColor: trailModel?.mountainConquered ? '#EAB308' : '#22C55E',
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.progCountTxt, { color: theme.muted }]}>
                  {doneSteps}/{totalSteps}
                </Text>
              </View>

              {rewardDisplayName ? (
                <View
                  style={[
                    styles.rewardRow,
                    {
                      backgroundColor: isDark ? '#1A2B24' : '#FFFBEB',
                      borderColor: isDark ? '#2E473B' : '#FDE68A',
                    },
                  ]}
                >
                  <Image
                    source={rewardAsset || MOUNTAIN_ICONS.icon_chest}
                    style={styles.rewardThumb}
                    resizeMode="contain"
                  />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.rewardLabel, { color: isDark ? '#FDE68A' : '#B45309' }]}>
                      {trailModel?.mountainConquered ? 'HADIAH PUNCAK TERBUKA' : 'HADIAH TAKLUKKAN GUNUNG'}
                    </Text>
                    <Text style={[styles.rewardName, { color: theme.text }]} numberOfLines={1}>
                      {rewardDisplayName}
                    </Text>
                  </View>
                </View>
              ) : null}

              {/* Mode Speedrun Stopwatch */}
              <View
                style={[
                  styles.speedrunBar,
                  {
                    backgroundColor: isDark ? '#0B1310' : '#F8FAF7',
                    borderColor: theme.border,
                  },
                ]}
              >
                <Image
                  source={getRakaPathAsset('speedrun')}
                  style={styles.speedrunRaka}
                  resizeMode="contain"
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[styles.speedrunEyebrow, { color: isDark ? '#38BDF8' : '#0369A1' }]}>
                    MODE SPEEDRUN
                  </Text>
                  <Text
                    style={[
                      styles.speedrunClock,
                      { color: theme.text, fontVariant: ['tabular-nums'] },
                    ]}
                  >
                    {formatStopwatchFull(swElapsedMs)}
                  </Text>
                  {normEntry?.bestTimeMs ? (
                    <Text style={[styles.speedrunBest, { color: theme.muted }]}>
                      Rekor: {formatStopwatchFull(normEntry.bestTimeMs)}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.speedrunBtns}>
                  <TouchableOpacity
                    onPress={onToggleStopwatch}
                    accessibilityLabel={swRunning ? 'Jeda Stopwatch Speedrun' : 'Mulai Stopwatch Speedrun'}
                    style={[
                      styles.swBtn,
                      { backgroundColor: swRunning ? '#DC2626' : '#15803D' },
                    ]}
                  >
                    <Ionicons name={swRunning ? 'pause' : 'play'} size={17} color="#FFFFFF" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={onResetStopwatch}
                    accessibilityLabel="Reset Stopwatch Speedrun"
                    style={[
                      styles.swBtn,
                      { backgroundColor: theme.bgSoft, borderWidth: 1, borderColor: theme.border },
                    ]}
                  >
                    <Ionicons name="refresh" size={17} color={theme.text} />
                  </TouchableOpacity>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  if (hapticsOn) triggerHaptic('selection');
                  setInfoModalOpen(false);
                  onOpenPassportBook?.();
                }}
                accessibilityRole="button"
                accessibilityLabel="Buka Buku Paspor Puncak"
                style={({ pressed }) => [
                  styles.sheetActionBtn,
                  {
                    backgroundColor: isDark ? '#451A03' : '#FEF3C7',
                    borderColor: isDark ? '#B45309' : '#FCD34D',
                    opacity: pressed ? 0.84 : 1,
                  },
                ]}
              >
                <Ionicons name="book-outline" size={18} color={isDark ? '#FDE68A' : '#92400E'} />
                <Text style={[styles.sheetActionTxt, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                  Buku Paspor Puncak
                </Text>
                <Ionicons name="chevron-forward" size={16} color={isDark ? '#FDE68A' : '#92400E'} />
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Quick Mountain Switcher Sheet ([Nama Gunung] ▾) */}
      <Modal
        visible={switcherOpen}
        transparent
        animationType={modalAnim}
        onRequestClose={() => setSwitcherOpen(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setSwitcherOpen(false)}>
          <Pressable
            onPress={() => {}}
            style={[
              styles.sheetCard,
              {
                maxHeight: '76%',
                backgroundColor: cardSurface,
                borderColor: theme.border,
                paddingBottom: Math.max(insets?.bottom || 0, 16) + 8,
              },
            ]}
          >
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.sheetTitle, { color: theme.text }]} numberOfLines={1}>
                  Ganti Gunung Cepat
                </Text>
                <Text style={[styles.sheetSub, { color: theme.muted }]} numberOfLines={1}>
                  {TOTAL_MOUNTAINS} Puncak Ekspedisi · Kelas {userGrade}
                </Text>
              </View>
              <Pressable
                onPress={() => setSwitcherOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Tutup pemilih gunung"
                style={[styles.sheetCloseBtn, { backgroundColor: theme.bgSoft }]}
              >
                <Ionicons name="close" size={20} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {switcherItems.map(({ mountain: item, unlocked, donePos, stars, isCurrent }) => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (!unlocked) {
                      if (hapticsOn) triggerHaptic('warning');
                      showInlineHint(`Taklukkan gunung sebelumnya dulu untuk membuka ${item.name}.`);
                      return;
                    }
                    if (hapticsOn) triggerHaptic('selection');
                    setSwitcherOpen(false);
                    if (!isCurrent) onSelectMountain?.(item);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name}, ${unlocked ? `${donePos} dari ${item.postCount} pos` : 'terkunci'}`}
                  style={({ pressed }) => [
                    styles.switcherRow,
                    {
                      backgroundColor: isCurrent
                        ? isDark
                          ? 'rgba(88, 204, 2, 0.16)'
                          : '#ECFCCB'
                        : theme.bgSoft,
                      borderColor: isCurrent
                        ? isDark
                          ? '#84CC16'
                          : '#58CC02'
                        : theme.border,
                      opacity: !unlocked ? 0.56 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.switcherLvPill}>
                    <Text style={[styles.switcherLvTxt, { color: isDark ? '#84CC16' : '#2D7A00' }]}>
                      {item.isSecret ? '★' : `L${item.level}`}
                    </Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.switcherName, { color: theme.text }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.switcherMeta, { color: theme.muted }]} numberOfLines={1}>
                      {formatElevation(item)} · {donePos}/{item.postCount} Pos
                      {stars > 0 ? ` · ${stars}/3 ★` : ''}
                    </Text>
                  </View>
                  {isCurrent ? (
                    <Ionicons name="checkmark-circle" size={20} color={isDark ? '#84CC16' : '#2D7A00'} />
                  ) : !unlocked ? (
                    <Ionicons name="lock-closed" size={16} color={theme.muted} />
                  ) : (
                    <Ionicons name="chevron-forward" size={16} color={theme.muted} />
                  )}
                </Pressable>
              ))}
            </ScrollView>

            <Pressable
              onPress={() => {
                if (hapticsOn) triggerHaptic('selection');
                setSwitcherOpen(false);
                onBack?.();
              }}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke Peta 20 Level"
              style={({ pressed }) => [
                styles.sheetActionBtn,
                {
                  marginTop: 10,
                  backgroundColor: theme.bgSoft,
                  borderColor: theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons name="map-outline" size={18} color={theme.text} />
              <Text style={[styles.sheetActionTxt, { color: theme.text }]}>Lihat Peta 20 Level</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.muted} />
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Non-blocking Locked-Step Inline Hint */}
      {inlineHint ? (
        <View
          pointerEvents="none"
          style={[
            styles.inlineHintToast,
            {
              bottom: Math.max(insets?.bottom || 0, 14) + 14,
              backgroundColor: isDark ? '#1A2B24' : '#14281D',
              borderColor: '#38BDF8',
            },
          ]}
        >
          <Ionicons name="information-circle" size={17} color="#38BDF8" />
          <Text style={styles.inlineHintTxt} numberOfLines={3}>
            {inlineHint}
          </Text>
        </View>
      ) : null}

      {/* Cloud Sync Toast */}
      {syncToast && !inlineHint ? (
        <View
          pointerEvents="none"
          style={[
            styles.inlineHintToast,
            {
              bottom: Math.max(insets?.bottom || 0, 14) + 14,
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
          <Text style={styles.inlineHintTxt} numberOfLines={2}>
            {syncToast.text}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  hudBar: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    gap: 6,
    borderBottomWidth: 1,
    zIndex: 10,
    elevation: 3,
  },
  hudLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  hudRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  hudIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mtnSwitcherPill: {
    flexShrink: 1,
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 99,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mtnSwitcherTxt: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '800',
  },
  hudStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 2,
    minHeight: 32,
  },
  hudStatTxt: {
    fontSize: 13,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 12,
    gap: 10,
  },
  unitSection: {
    alignItems: 'center',
    marginTop: 4,
    width: '100%',
  },
  unitBannerWrap: {
    width: '100%',
    borderRadius: 18,
    paddingBottom: 5,
    overflow: 'visible',
  },
  unitBannerFace: {
    borderRadius: 17,
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 10,
  },
  unitBannerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  unitEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.9)',
    letterSpacing: 0.25,
  },
  unitHeading: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 23,
  },
  unitBannerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  unitProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unitProgressChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  unitProgressTxt: {
    fontSize: 11.5,
    fontWeight: '900',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  unitStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  jumpedTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 99,
  },
  jumpedTagTxt: {
    fontSize: 9.5,
    fontWeight: '900',
    color: '#92400E',
  },
  unitActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  guideBtn: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1.4,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  guideBtnTxt: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  jumpBtn: {
    minHeight: 38,
    paddingHorizontal: 11,
    borderRadius: 11,
    backgroundColor: '#FEF08A',
    borderWidth: 1.4,
    borderColor: '#FDE047',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  jumpBtnTxt: {
    fontSize: 12,
    fontWeight: '900',
    color: '#78350F',
  },
  openTrackCanvas: {
    position: 'relative',
    alignSelf: 'center',
    overflow: 'visible',
  },
  companionAnchor: {
    position: 'absolute',
  },
  nodeAbsolute: {
    position: 'absolute',
    alignItems: 'center',
  },
  nodeColumnWrap: {
    alignItems: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    borderWidth: 3,
  },
  nodeLip: {
    position: 'absolute',
  },
  nodeCap: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },
  nodeGloss: {
    position: 'absolute',
    top: 6,
    height: 6,
    borderRadius: 99,
  },
  doneBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mulaiWrap: {
    position: 'absolute',
    top: -24,
    alignItems: 'center',
    zIndex: 40,
  },
  mulaiPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  mulaiTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  mulaiCaret: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  /* Popover & Bottom Sheets */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(11, 19, 16, 0.36)',
  },
  popoverCard: {
    position: 'absolute',
    right: 10,
    width: 256,
    borderRadius: 18,
    borderWidth: 1.2,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  popoverRow: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
  },
  popoverRowTxt: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
  },
  popoverStateChip: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  popoverStateTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  popoverMetaTxt: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(11, 19, 16, 0.52)',
  },
  sheetCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '900',
  },
  sheetSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sheetCloseBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  summaryBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  levelChip: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 99,
  },
  levelChipTxt: {
    fontSize: 10.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  metaChip: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 99,
    borderWidth: 1,
  },
  metaChipTxt: {
    fontSize: 10.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 21,
  },
  summarySub: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  summaryStarsBox: {
    alignItems: 'flex-end',
    gap: 4,
  },
  summaryPctTxt: {
    fontSize: 15,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  progRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progTrack: {
    flex: 1,
    height: 10,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progFill: {
    height: '100%',
    borderRadius: 99,
  },
  progCountTxt: {
    fontSize: 11.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 13,
    borderWidth: 1,
  },
  rewardThumb: {
    width: 34,
    height: 34,
  },
  rewardLabel: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  rewardName: {
    fontSize: 12.5,
    fontWeight: '800',
    marginTop: 1,
  },
  speedrunBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
  },
  speedrunRaka: {
    width: 46,
    height: 46,
  },
  speedrunEyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  speedrunClock: {
    fontSize: 16.5,
    fontWeight: '900',
    marginTop: 1,
  },
  speedrunBest: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  speedrunBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetActionBtn: {
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sheetActionTxt: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '800',
  },
  switcherRow: {
    minHeight: 52,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  switcherLvPill: {
    width: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switcherLvTxt: {
    fontSize: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  switcherName: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  switcherMeta: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  inlineHintToast: {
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
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  inlineHintTxt: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 17,
  },
});
