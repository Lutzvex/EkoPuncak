// Native EA FC Mobile Style Interactive Spotlight Tour Overlay for EkoPuncak Mobile
// Adapted to Adventure-Tactile Alpine DashboardScreen + AdaptiveStudentTabBar (Grades 10, 11, and 12).
// - True dimmed 4-pane cutout around measured Dashboard & Tab Bar components
// - Pixel-calibrated Android coordinates via Modal statusBarTranslucent + relative root measureInWindow
// - Smooth auto-scroll on DashboardScreen when target sits outside viewport + safe centered fallback
// - Morning Ridge (Light) & Alpine Night (Dark) WCAG AA tokens, 48dp+ buttons, reduceMotion safe.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  InteractionManager,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../context/ThemeContext';
import { useSyncState } from '../context/SyncStateContext';
import { useOnboarding } from '../context/OnboardingContext';
import useResponsive from '../hooks/useResponsive';
import { MIN_TOUCH_TARGET, radius, spacing } from '../theme/tokens';
import { getPreferredFirstName } from './AvatarRenderer';
import { getMountainEntry, isMountainUnlocked, MOUNTAINS } from '../data/mountains-expedition';
import { getMountainTopicConfig } from '../data/mountain-chapter-config';
import {
  buildSpotlightSteps,
  computeSpotlightPlacement,
  parseValidGrade,
} from '../utils/spotlight-onboarding';

const RAKA_MASCOT_SOURCES = {
  wave: require('../../assets/mascot/raka-wave-1.webp'),
  checklist: require('../../assets/mascot/raka-guide-checklist.webp'),
  map: require('../../assets/mascot/raka-guide-map.webp'),
  celebrate: require('../../assets/mascot/raka-guide-celebrate.webp'),
};

function findActiveMountainSummary(expProgress) {
  const safeProg =
    expProgress && typeof expProgress === 'object'
      ? expProgress
      : { mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } };

  for (let i = 0; i < MOUNTAINS.length; i += 1) {
    const mtn = MOUNTAINS[i];
    if (!isMountainUnlocked(mtn.id, safeProg)) continue;
    const entry = getMountainEntry(safeProg, mtn.id);
    const done = Math.min(mtn.postCount, Number(entry?.completedPos) || 0);
    const isConquered = (Number(entry?.stars) || 0) >= 1 || done >= mtn.postCount;
    if (!isConquered) {
      return {
        mountain: mtn,
        nextPos: Math.min(mtn.postCount, done + 1),
        totalPosts: mtn.postCount,
      };
    }
  }
  const fallback = MOUNTAINS[0] || { id: 'wycheproof', name: 'Mount Wycheproof', postCount: 3 };
  return {
    mountain: fallback,
    nextPos: 1,
    totalPosts: fallback.postCount || 3,
  };
}

function measureNodeInWindow(refOrNode) {
  return new Promise((resolve) => {
    const node = refOrNode && refOrNode.current ? refOrNode.current : refOrNode;
    if (!node || typeof node.measureInWindow !== 'function') {
      resolve(null);
      return;
    }
    try {
      node.measureInWindow((x, y, width, height) => {
        if (
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          Number.isFinite(width) &&
          Number.isFinite(height) &&
          width > 2 &&
          height > 2
        ) {
          resolve({ x, y, width, height });
        } else {
          resolve(null);
        }
      });
    } catch (e) {
      resolve(null);
    }
  });
}

function waitMs(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function waitFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

export default function NewUserOnboardingModal() {
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const { insets } = useResponsive();
  const { theme } = useTheme();
  const { state, userGrade } = useSyncState();
  const ob = useOnboarding();

  const [stepIdx, setStepIdx] = useState(0);
  const [measuredRect, setMeasuredRect] = useState(null);
  const [overlaySize, setOverlaySize] = useState({ width: winWidth, height: winHeight });
  const [cardMeasuredH, setCardMeasuredH] = useState(258);

  const overlayRootRef = useRef(null);
  const measureSeqRef = useRef(0);
  const cardAnim = useRef(new Animated.Value(1)).current;
  const ringPulse = useRef(new Animated.Value(0)).current;

  const visible = Boolean(ob && !ob.isTeacher && ob.tourModalOpen);
  const reduceMotion = Boolean(ob?.reduceMotion);
  const isDark = Boolean(theme?.isDark);

  const activeGrade = useMemo(
    () => parseValidGrade(userGrade ?? state?.user?.kelas ?? state?.grade) || 11,
    [state?.grade, state?.user?.kelas, userGrade]
  );

  const firstName = useMemo(
    () => getPreferredFirstName(state?.user?.name, 'Pendaki'),
    [state?.user?.name]
  );

  const dailyTarget = Math.max(50, Number(state?.user?.dailyTarget) || 200);

  const activeMountainCtx = useMemo(() => {
    const summary = findActiveMountainSummary(state?.mountainExpeditionProgress);
    const topicCfg = summary?.mountain?.id
      ? getMountainTopicConfig(summary.mountain.id, activeGrade)
      : null;
    return {
      mountainName: summary?.mountain?.name || 'Mount Wycheproof',
      activePos: summary?.nextPos || 1,
      totalPosts: summary?.totalPosts || 3,
      chapterTitle: topicCfg?.chapterTitle || '',
    };
  }, [activeGrade, state?.mountainExpeditionProgress]);

  const steps = useMemo(
    () =>
      buildSpotlightSteps({
        grade: activeGrade,
        firstName,
        mountainName: activeMountainCtx.mountainName,
        activePos: activeMountainCtx.activePos,
        totalPosts: activeMountainCtx.totalPosts,
        chapterTitle: activeMountainCtx.chapterTitle,
        dailyTarget,
      }),
    [
      activeGrade,
      activeMountainCtx.activePos,
      activeMountainCtx.chapterTitle,
      activeMountainCtx.mountainName,
      activeMountainCtx.totalPosts,
      dailyTarget,
      firstName,
    ]
  );

  const safeStepIdx = Math.max(0, Math.min(steps.length - 1, stepIdx));
  const currentStep = steps[safeStepIdx] || steps[0];
  const isFirst = safeStepIdx === 0;
  const isLast = safeStepIdx === steps.length - 1;

  // Reset step to 0 whenever tour opens
  useEffect(() => {
    if (visible) {
      setStepIdx(0);
      setMeasuredRect(null);
    }
  }, [visible]);

  // Subtle entrance animation for tooltip card
  useEffect(() => {
    if (!visible) return;
    if (reduceMotion) {
      cardAnim.setValue(1);
      return;
    }
    cardAnim.setValue(0);
    Animated.timing(cardAnim, {
      toValue: 1,
      duration: 210,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [cardAnim, reduceMotion, safeStepIdx, visible]);

  // Subtle pulse on spotlight highlight ring (disabled in reduceMotion)
  useEffect(() => {
    if (!visible || reduceMotion) {
      ringPulse.setValue(0);
      return undefined;
    }
    ringPulse.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(ringPulse, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, ringPulse, visible]);

  // Calibrated Android & iOS measurement + smooth auto-scroll when target is outside viewport
  const measureActiveTarget = useCallback(async () => {
    if (!visible || !currentStep || !ob?.getSpotlightTarget) {
      setMeasuredRect(null);
      return;
    }

    const seq = ++measureSeqRef.current;
    const targetRef = ob.getSpotlightTarget(currentStep.targetId);
    if (!targetRef?.current) {
      if (seq === measureSeqRef.current) setMeasuredRect(null);
      return;
    }

    await waitFrame();
    if (seq !== measureSeqRef.current) return;

    const getRelativeMeasurement = async () => {
      const [rootRect, rawTarget] = await Promise.all([
        measureNodeInWindow(overlayRootRef),
        measureNodeInWindow(targetRef),
      ]);
      const effW = rootRect?.width || overlaySize.width || winWidth;
      const effH = rootRect?.height || overlaySize.height || winHeight;
      if (!rawTarget) {
        return { rel: null, effW, effH };
      }

      // Subtracting overlayRootRef's own window origin cancels Android StatusBar / translucent offset exactly.
      let originX = rootRect ? rootRect.x : 0;
      let originY = rootRect ? rootRect.y : 0;
      if (!rootRect && Platform.OS === 'android') {
        originY = -(StatusBar.currentHeight || 0);
      }

      const rel = {
        x: rawTarget.x - originX,
        y: rawTarget.y - originY,
        width: rawTarget.width,
        height: rawTarget.height,
      };
      return { rel, effW, effH };
    };

    let firstPass = await getRelativeMeasurement();
    if (seq !== measureSeqRef.current) return;

    if (!firstPass.rel) {
      // Retry once after short frame in case tab/screen just finished mounting
      await waitMs(120);
      if (seq !== measureSeqRef.current) return;
      firstPass = await getRelativeMeasurement();
      if (seq !== measureSeqRef.current) return;
    }

    let finalRect = firstPass.rel;
    const effH = firstPass.effH;
    const safeTop = Math.max(insets.top, 20) + 14;
    const safeBottom = effH - Math.max(insets.bottom, 14) - 102;

    // Auto-scroll DashboardScreen ScrollView if target is clipped or outside viewport
    if (finalRect && currentStep.scrollable && ob?.getDashboardScroll) {
      const scrollInfo = ob.getDashboardScroll();
      const scrollNode = scrollInfo?.scrollRef?.current;
      const curScrollY = Math.max(0, Number(scrollInfo?.scrollYRef?.current) || 0);

      if (scrollNode && typeof scrollNode.scrollTo === 'function') {
        const isHeaderTarget = currentStep.id === 'guide_btn';
        const outAbove = finalRect.y < safeTop;
        const outBelow = finalRect.y + finalRect.height > safeBottom;

        if ((isHeaderTarget && curScrollY > 4) || outAbove || outBelow) {
          let nextScrollY = curScrollY;
          if (isHeaderTarget) {
            nextScrollY = 0;
          } else if (outAbove) {
            nextScrollY = Math.max(0, curScrollY - (safeTop - finalRect.y) - 16);
          } else if (outBelow) {
            const overflowBottom = finalRect.y + finalRect.height - safeBottom + 24;
            const maxShiftWithoutClippingTop = Math.max(0, finalRect.y - safeTop - 16);
            const delta = Math.min(overflowBottom, maxShiftWithoutClippingTop || overflowBottom);
            nextScrollY = Math.max(0, curScrollY + delta);
          }

          if (Math.abs(nextScrollY - curScrollY) > 6) {
            try {
              scrollNode.scrollTo({ y: nextScrollY, animated: !reduceMotion });
            } catch (e) {}
            await waitMs(reduceMotion ? 90 : 360);
            if (seq !== measureSeqRef.current) return;
            const secondPass = await getRelativeMeasurement();
            if (seq !== measureSeqRef.current) return;
            finalRect = secondPass.rel;
          }
        }
      }
    }

    if (seq !== measureSeqRef.current) return;

    if (
      finalRect &&
      finalRect.width > 4 &&
      finalRect.height > 4 &&
      finalRect.y + finalRect.height > 0 &&
      finalRect.y < effH
    ) {
      setMeasuredRect(finalRect);
    } else {
      setMeasuredRect(null);
    }
  }, [
    currentStep,
    insets.bottom,
    insets.top,
    ob,
    overlaySize.height,
    overlaySize.width,
    reduceMotion,
    visible,
    winHeight,
    winWidth,
  ]);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    let timerId = null;

    const handle = InteractionManager.runAfterInteractions(() => {
      if (cancelled) return;
      timerId = setTimeout(() => {
        if (!cancelled) {
          measureActiveTarget();
        }
      }, 45);
    });

    return () => {
      cancelled = true;
      try {
        handle?.cancel?.();
      } catch (e) {}
      if (timerId) clearTimeout(timerId);
    };
  }, [measureActiveTarget, ob?.isDashboardFocused, safeStepIdx, visible, winHeight, winWidth]);

  const handleSkip = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    ob?.completeNewUserTutorial?.();
  }, [ob]);

  const handlePrev = useCallback(() => {
    if (isFirst) return;
    Haptics.selectionAsync().catch(() => {});
    setStepIdx((prev) => Math.max(0, prev - 1));
  }, [isFirst]);

  const handleNext = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    if (isLast) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      ob?.completeNewUserTutorial?.();
      return;
    }
    setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
  }, [isLast, ob, steps.length]);

  const effectiveViewportW = overlaySize.width || winWidth;
  const effectiveViewportH = overlaySize.height || winHeight;

  const placement = useMemo(
    () =>
      computeSpotlightPlacement({
        targetRect: measuredRect,
        viewportWidth: effectiveViewportW,
        viewportHeight: effectiveViewportH,
        insets,
        cardHeightEstimate: cardMeasuredH,
      }),
    [cardMeasuredH, effectiveViewportH, effectiveViewportW, insets, measuredRect]
  );

  // Morning Ridge (Light) & Alpine Night (Dark) WCAG AA verified palette
  const palette = useMemo(
    () =>
      isDark
        ? {
            scrim: 'rgba(6, 12, 9, 0.80)',
            ring: '#34D399',
            ringGlow: 'rgba(52, 211, 153, 0.28)',
            cardBg: '#131F1A',
            cardBorder: '#24382F',
            cardLip: '#09110E',
            title: '#F1F7F3',
            body: '#B8CEC1',
            kickerBg: '#173326',
            kickerText: '#6EE7B7',
            badgeBg: '#1A3127',
            badgeBorder: '#284B3C',
            badgeText: '#A7F3D0',
            skipText: '#B8CEC1',
            secondaryBg: '#1D3028',
            secondaryBorder: '#2C473B',
            secondaryText: '#F1F7F3',
            primaryBg: '#34D399',
            primaryLip: '#059669',
            primaryText: '#062016',
            dotActive: '#34D399',
            dotInactive: '#2C473B',
          }
        : {
            scrim: 'rgba(10, 22, 16, 0.72)',
            ring: '#10B981',
            ringGlow: 'rgba(16, 185, 129, 0.28)',
            cardBg: '#FFFFFF',
            cardBorder: '#CFE0D5',
            cardLip: '#CFE0D5',
            title: '#102318',
            body: '#364D40',
            kickerBg: '#E2F3E7',
            kickerText: '#047857',
            badgeBg: '#F0F7F2',
            badgeBorder: '#CFE0D5',
            badgeText: '#065F46',
            skipText: '#364D40',
            secondaryBg: '#EEF4F0',
            secondaryBorder: '#CFE0D5',
            secondaryText: '#102318',
            primaryBg: '#047857',
            primaryLip: '#065F46',
            primaryText: '#FFFFFF',
            dotActive: '#047857',
            dotInactive: '#CFE0D5',
          },
    [isDark]
  );

  if (!visible || !currentStep) return null;

  const cutout = placement.cutout;
  const cutoutRadius = Number(currentStep.cutoutRadius) || 20;
  const mascotSrc = RAKA_MASCOT_SOURCES[currentStep.mascotKey] || RAKA_MASCOT_SOURCES.map;

  const cardAnimatedStyle = reduceMotion
    ? null
    : {
        opacity: cardAnim,
        transform: [
          {
            translateY: cardAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [placement.placement === 'above' ? -8 : 8, 0],
            }),
          },
        ],
      };

  const ringGlowOpacity = reduceMotion
    ? 0.45
    : ringPulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.28, 0.65],
      });

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={handleSkip}
    >
      <View
        ref={overlayRootRef}
        collapsable={false}
        style={styles.overlayRoot}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) {
            setOverlaySize((prev) =>
              Math.abs(prev.width - width) > 2 || Math.abs(prev.height - height) > 2
                ? { width, height }
                : prev
            );
          }
        }}
      >
        {/* 4-pane spotlight scrim forming an unobstructed window over the live component */}
        {cutout ? (
          <>
            <View
              pointerEvents="auto"
              style={[
                styles.scrimPane,
                {
                  top: 0,
                  left: 0,
                  right: 0,
                  height: Math.max(0, cutout.y),
                  backgroundColor: palette.scrim,
                },
              ]}
            />
            <View
              pointerEvents="auto"
              style={[
                styles.scrimPane,
                {
                  top: cutout.y + cutout.height,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: palette.scrim,
                },
              ]}
            />
            <View
              pointerEvents="auto"
              style={[
                styles.scrimPane,
                {
                  top: cutout.y,
                  left: 0,
                  width: Math.max(0, cutout.x),
                  height: cutout.height,
                  backgroundColor: palette.scrim,
                },
              ]}
            />
            <View
              pointerEvents="auto"
              style={[
                styles.scrimPane,
                {
                  top: cutout.y,
                  left: cutout.x + cutout.width,
                  right: 0,
                  height: cutout.height,
                  backgroundColor: palette.scrim,
                },
              ]}
            />

            {/* Outer soft halo + crisp pine highlight border */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.cutoutGlow,
                {
                  left: cutout.x - 4,
                  top: cutout.y - 4,
                  width: cutout.width + 8,
                  height: cutout.height + 8,
                  borderRadius: cutoutRadius + 4,
                  borderColor: palette.ringGlow,
                  opacity: ringGlowOpacity,
                },
              ]}
            />
            <View
              pointerEvents="none"
              style={[
                styles.cutoutFrame,
                {
                  left: cutout.x,
                  top: cutout.y,
                  width: cutout.width,
                  height: cutout.height,
                  borderRadius: cutoutRadius,
                  borderColor: palette.ring,
                },
              ]}
            />
          </>
        ) : (
          <View
            pointerEvents="auto"
            style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }]}
          />
        )}

        {/* Floating Adventure-Tactile Tooltip Card */}
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={`Panduan langkah ${safeStepIdx + 1} dari ${steps.length}: ${currentStep.title}`}
          onLayout={(e) => {
            const h = Math.round(e.nativeEvent.layout.height);
            if (h > 120 && Math.abs(h - cardMeasuredH) > 8) {
              setCardMeasuredH(h);
            }
          }}
          style={[
            styles.tooltipCard,
            {
              left: placement.cardLeft,
              ...(typeof placement.cardBottom === 'number'
                ? { bottom: placement.cardBottom }
                : { top: placement.cardTop }),
              width: placement.cardWidth,
              maxHeight: placement.maxCardHeight,
              backgroundColor: palette.cardBg,
              borderColor: palette.cardBorder,
              borderBottomColor: palette.cardLip,
            },
            cardAnimatedStyle,
          ]}
        >
          {/* Directional Pointer Arrow */}
          {placement.arrowDirection === 'up' ? (
            <View
              pointerEvents="none"
              style={[
                styles.arrowUp,
                {
                  left: Math.max(18, Math.min(placement.cardWidth - 32, placement.arrowX - placement.cardLeft - 7)),
                  backgroundColor: palette.cardBg,
                  borderTopColor: palette.cardBorder,
                  borderLeftColor: palette.cardBorder,
                },
              ]}
            />
          ) : null}

          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.cardInner}
          >
            {/* Header Row: Raka + Step Kicker + Skip */}
            <View style={styles.headerRow}>
              <View style={styles.mascotWrap}>
                <Image source={mascotSrc} style={styles.mascotImg} resizeMode="contain" />
              </View>

              <View style={styles.kickerCol}>
                <View style={[styles.kickerPill, { backgroundColor: palette.kickerBg }]}>
                  <Ionicons name={currentStep.icon || 'compass-outline'} size={13} color={palette.kickerText} />
                  <Text style={[styles.kickerTxt, { color: palette.kickerText }]} numberOfLines={1}>
                    {`LANGKAH ${safeStepIdx + 1}/${steps.length} · ${currentStep.kicker}`}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={handleSkip}
                accessibilityRole="button"
                accessibilityLabel="Lewati panduan interaktif"
                style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.72 }]}
              >
                <Text style={[styles.skipTxt, { color: palette.skipText }]}>Lewati</Text>
              </Pressable>
            </View>

            {/* Title & Dynamic Grade Body Copy */}
            <Text style={[styles.titleTxt, { color: palette.title }]}>{currentStep.title}</Text>
            <Text style={[styles.bodyTxt, { color: palette.body }]}>{currentStep.body}</Text>

            {/* Active Grade & Focus Pill */}
            <View
              style={[
                styles.gradeBadge,
                {
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.badgeBorder,
                },
              ]}
            >
              <Ionicons name="school-outline" size={14} color={palette.badgeText} />
              <Text style={[styles.gradeBadgeTxt, { color: palette.badgeText }]} numberOfLines={1}>
                {currentStep.badge}
              </Text>
            </View>

            {/* Step Progress Dots */}
            <View style={styles.dotsRow} accessible={false}>
              {steps.map((st, i) => {
                const active = i === safeStepIdx;
                return (
                  <View
                    key={st.id}
                    style={[
                      styles.dot,
                      {
                        width: active ? 22 : 7,
                        backgroundColor: active ? palette.dotActive : palette.dotInactive,
                      },
                    ]}
                  />
                );
              })}
            </View>

            {/* Action Buttons Row (all >= 48dp touch target) */}
            <View style={styles.actionsRow}>
              {!isFirst ? (
                <Pressable
                  onPress={handlePrev}
                  accessibilityRole="button"
                  accessibilityLabel="Langkah sebelumnya"
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      backgroundColor: palette.secondaryBg,
                      borderColor: palette.secondaryBorder,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <Ionicons name="arrow-back" size={16} color={palette.secondaryText} />
                  <Text style={[styles.secondaryBtnTxt, { color: palette.secondaryText }]}>
                    Kembali
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={handleNext}
                accessibilityRole="button"
                accessibilityLabel={isLast ? 'Mulai Ekspedisi' : 'Lanjut ke langkah berikutnya'}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  {
                    backgroundColor: palette.primaryBg,
                    borderBottomColor: palette.primaryLip,
                    opacity: pressed ? 0.88 : 1,
                    transform: [{ translateY: pressed ? 1 : 0 }],
                  },
                ]}
              >
                <Text style={[styles.primaryBtnTxt, { color: palette.primaryText }]}>
                  {isLast ? 'Mulai Ekspedisi' : 'Lanjut'}
                </Text>
                <Ionicons
                  name={isLast ? 'rocket-outline' : 'arrow-forward'}
                  size={17}
                  color={palette.primaryText}
                />
              </Pressable>
            </View>
          </ScrollView>

          {placement.arrowDirection === 'down' ? (
            <View
              pointerEvents="none"
              style={[
                styles.arrowDown,
                {
                  left: Math.max(18, Math.min(placement.cardWidth - 32, placement.arrowX - placement.cardLeft - 7)),
                  backgroundColor: palette.cardBg,
                  borderBottomColor: palette.cardBorder,
                  borderRightColor: palette.cardBorder,
                },
              ]}
            />
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayRoot: {
    flex: 1,
    position: 'relative',
  },
  scrimPane: {
    position: 'absolute',
  },
  cutoutGlow: {
    position: 'absolute',
    borderWidth: 5,
  },
  cutoutFrame: {
    position: 'absolute',
    borderWidth: 2.5,
  },
  tooltipCard: {
    position: 'absolute',
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    shadowColor: '#0A1912',
    shadowOpacity: 0.24,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 16,
  },
  cardInner: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    gap: 10,
  },
  arrowUp: {
    position: 'absolute',
    top: -8,
    width: 14,
    height: 14,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    zIndex: 2,
  },
  arrowDown: {
    position: 'absolute',
    bottom: -9,
    width: 14,
    height: 14,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    transform: [{ rotate: '45deg' }],
    zIndex: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mascotWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mascotImg: {
    width: 44,
    height: 44,
  },
  kickerCol: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  kickerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  kickerTxt: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.25,
    flexShrink: 1,
  },
  skipBtn: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 8,
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexShrink: 0,
  },
  skipTxt: {
    fontSize: 13,
    fontWeight: '700',
  },
  titleTxt: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: '800',
    letterSpacing: -0.25,
  },
  bodyTxt: {
    fontSize: 13.5,
    lineHeight: 20,
    fontWeight: '500',
  },
  gradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.inner,
    borderWidth: 1,
  },
  gradeBadgeTxt: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    flex: 1,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 2,
  },
  dot: {
    height: 7,
    borderRadius: 999,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  secondaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 14,
    borderRadius: radius.inner,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnTxt: {
    fontSize: 14,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 16,
    borderRadius: radius.inner,
    borderBottomWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnTxt: {
    fontSize: 14.5,
    fontWeight: '800',
  },
});
