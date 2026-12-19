// StudyHubScreen — Unified "Belajar" Tab (Phase 2).
// Houses 3 segments: Gunung (Expedition) | Materi (Curriculum & Books) | Bank HOTS (Question Bank).
// Preserves state across segment switches via lazy-mount keep-alive and provides quick EkoTutor AI access.

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../i18n/LiveTranslatorContext';
import useResponsive from '../hooks/useResponsive';
import { useSyncState } from '../context/SyncStateContext';
import { hitSlop, MIN_TOUCH_TARGET, motion, radius, shadows, spacing, typography } from '../theme/tokens';
import { StatusBarShield, triggerHaptic, useUiRuntime } from '../components/ui';
import MountainScreen from './MountainScreen';
import LearningScreen from './LearningScreen';
import QuestionBankScreen from './QuestionBankScreen';

const SEGMENTS = [
  { id: 'gunung', label: 'Gunung', icon: 'trail-sign-outline', activeIcon: 'trail-sign' },
  { id: 'materi', label: 'Materi', icon: 'book-outline', activeIcon: 'book' },
  { id: 'hots', label: 'Bank HOTS', icon: 'library-outline', activeIcon: 'library' },
];

function normalizeSegment(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'materi' || s === 'materials' || s === 'learning' || s === 'pdfs' || s === 'curriculum') return 'materi';
  if (s === 'hots' || s === 'banksoal' || s === 'questionbank' || s === 'bank_hots' || s === 'soal') return 'hots';
  return 'gunung';
}

function hasDirectMountainTrailIntent(params) {
  if (!params || typeof params !== 'object') return false;
  const rawSeg = params.initialSegment || params.segment || params.tab;
  const seg = rawSeg ? normalizeSegment(rawSeg) : 'gunung';
  if (seg !== 'gunung') return false;
  return Boolean(params.openActiveMountain || params.mountainId || params.nonce);
}

const GRADE_PHASE_LABEL = {
  10: 'Fase E · Mikroekonomi & OSN',
  11: 'Fase F1 · Makroekonomi & OSN',
  12: 'Fase F2 · Akuntansi & TKA',
};

export default function StudyHubScreen({ navigation, route }) {
  const { isTablet, horizontalPadding, contentMaxWidth, insets } = useResponsive();
  const { userGrade } = useSyncState();
  const { theme, isDark, reduceMotion } = useUiRuntime();

  const initialSeg = normalizeSegment(
    route?.params?.initialSegment || route?.params?.segment || route?.params?.tab || 'gunung'
  );

  const [activeSegment, setActiveSegment] = useState(initialSeg);
  const [mountedSegments, setMountedSegments] = useState(() => ({
    gunung: initialSeg === 'gunung',
    materi: initialSeg === 'materi',
    hots: initialSeg === 'hots',
  }));
  const [trackWidth, setTrackWidth] = useState(0);
  const [hotsFocusMode, setHotsFocusMode] = useState(false);
  const [isInMountainTrail, setIsInMountainTrail] = useState(() =>
    hasDirectMountainTrailIntent(route?.params)
  );

  const isHotsFocusMode = activeSegment === 'hots' && hotsFocusMode;
  const isTrailFocusMode = activeSegment === 'gunung' && isInMountainTrail;
  const hideHubHeader = isHotsFocusMode || isTrailFocusMode;

  useEffect(() => {
    if (!navigation || typeof navigation.setOptions !== 'function') return undefined;
    navigation.setOptions({
      tabBarStyle: isHotsFocusMode ? { display: 'none' } : { overflow: 'visible' },
    });
    return () => {
      navigation.setOptions({ tabBarStyle: { overflow: 'visible' } });
    };
  }, [isHotsFocusMode, navigation]);

  const indicatorAnim = useRef(
    new Animated.Value(Math.max(0, SEGMENTS.findIndex((s) => s.id === initialSeg)))
  ).current;

  const activateSegment = useCallback(
    (nextSeg, withHaptic = false) => {
      const clean = normalizeSegment(nextSeg);
      if (withHaptic && clean !== activeSegment) {
        triggerHaptic('selection');
      }
      setActiveSegment(clean);
      setMountedSegments((prev) => (prev[clean] ? prev : { ...prev, [clean]: true }));
    },
    [activeSegment]
  );

  // Respond to incoming route params synchronously before paint (zero Belajar header flash on direct mountain entry)
  useLayoutEffect(() => {
    const p = route?.params;
    if (!p) return;
    const requested = p.initialSegment || p.segment || p.tab;
    if (requested) {
      activateSegment(requested, false);
    }
    if (hasDirectMountainTrailIntent(p)) {
      setIsInMountainTrail(true);
    }
  }, [
    route?.params?.initialSegment,
    route?.params?.segment,
    route?.params?.tab,
    route?.params?.openActiveMountain,
    route?.params?.mountainId,
    route?.params?.nonce,
    activateSegment,
  ]);

  // Smooth sliding active pill indicator (respects Reduce Motion)
  useEffect(() => {
    const idx = Math.max(0, SEGMENTS.findIndex((s) => s.id === activeSegment));
    if (reduceMotion) {
      indicatorAnim.setValue(idx);
      return;
    }
    Animated.spring(indicatorAnim, {
      toValue: idx,
      speed: motion.spring.tactile.speed,
      bounciness: 2,
      useNativeDriver: true,
    }).start();
  }, [activeSegment, indicatorAnim, reduceMotion]);

  const handleOpenTutor = useCallback(() => {
    triggerHaptic('light');
    const contextHint =
      activeSegment === 'gunung'
        ? `Bantu aku memahami konsep ekonomi untuk pendakian pos Kelas ${userGrade}.`
        : activeSegment === 'materi'
          ? `Bantu rangkum materi inti Ekonomi Kelas ${userGrade} dengan contoh soal HOTS.`
          : `Bantu aku strategi cepat mengerjakan soal HOTS Ekonomi Kelas ${userGrade}.`;
    navigation.navigate('EkoTutor', {
      suggestedContext: contextHint,
      source: `belajar_${activeSegment}`,
      nonce: Date.now(),
    });
  }, [activeSegment, navigation, userGrade]);

  const headerTopPad = insets.top > 0 ? spacing.xs + 2 : spacing.sm;

  const innerTrackWidth = Math.max(0, trackWidth - 8);
  const segWidth = innerTrackWidth > 0 ? innerTrackWidth / SEGMENTS.length : 0;
  const translateX = indicatorAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, segWidth, segWidth * 2],
  });

  // Synthesized child route props so sub-screens receive targeted params cleanly
  const materiRoute = useMemo(
    () => ({
      ...(route || {}),
      params: {
        ...(route?.params || {}),
        initialTab: route?.params?.initialTab || 'curriculum',
      },
    }),
    [route]
  );

  const hotsRoute = useMemo(
    () => ({
      ...(route || {}),
      params: {
        ...(route?.params || {}),
      },
    }),
    [route]
  );

  const phaseText = GRADE_PHASE_LABEL[userGrade] || GRADE_PHASE_LABEL[11];

  const headerCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.hub, width: '100%', alignSelf: 'center' }
    : null;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      {!hideHubHeader ? (
        <>
          <StatusBarShield backgroundColor={theme.surface} />
          {/* Clean Header + 3-Segment Control */}
          <View
            style={[
              styles.header,
              {
                paddingHorizontal: horizontalPadding,
                paddingTop: headerTopPad,
                backgroundColor: theme.surface,
                borderBottomColor: theme.borderSubtle,
              },
            ]}
          >
            <View style={[styles.headerInner, headerCenterStyle]}>
              <View style={styles.headerTopRow}>
                <View style={styles.titleCol}>
                  <T
                    noTranslate={activeSegment === 'hots'}
                    style={[typography.h1, { color: theme.text }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.78}
                  >
                    {activeSegment === 'hots'
                      ? (Number(userGrade) === 12
                        ? 'Bank Soal HOTS & TKA Ekonomi'
                        : 'Bank Soal HOTS & OSN Ekonomi')
                      : 'Belajar'}
                  </T>
                  <T
                    noTranslate
                    style={[typography.caption, { color: theme.muted }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.86}
                  >
                    {`Kelas ${userGrade} • ${phaseText}`}
                  </T>
                </View>

                {/* Right Quick Actions (flexShrink: 0 so title + subtitle never collide) */}
                <View style={styles.headerRightRow}>
                  <Pressable
                    onPress={() => {
                      triggerHaptic('selection');
                      navigation.navigate('Leaderboard', { initialTab: 'challenge', nonce: Date.now() });
                    }}
                    hitSlop={hitSlop.sm}
                    accessibilityRole="button"
                    accessibilityLabel="Buka Tantangan dan Liga"
                    style={({ pressed }) => [
                      styles.trophyIconBtn,
                      {
                        backgroundColor: theme.goldSoft || theme.warningSoft,
                        borderColor: theme.goldBorder || theme.warningBorder,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="trophy-outline" size={17} color={isDark ? theme.gold : '#B45309'} />
                  </Pressable>

                  <Pressable
                    onPress={handleOpenTutor}
                    hitSlop={hitSlop.sm}
                    accessibilityRole="button"
                    accessibilityLabel="Buka EkoTutor AI"
                    style={({ pressed }) => [
                      styles.tutorPill,
                      {
                        backgroundColor: theme.accentSoft,
                        borderColor: theme.accentBorder,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="sparkles-outline" size={15} color={theme.accent} />
                    <T
                      noTranslate
                      numberOfLines={1}
                      style={[typography.label, styles.tutorPillLabel, { color: theme.accent }]}
                    >
                      EkoTutor
                    </T>
                  </Pressable>
                </View>
              </View>

              {/* Segmented Control (Radius 16, minHeight 48, animated indicator) */}
              <View
                onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
                style={[
                  styles.segmentTrack,
                  {
                    backgroundColor: theme.bgSoft,
                    borderColor: theme.borderSubtle,
                  },
                ]}
                accessibilityRole="tablist"
              >
                {segWidth > 0 ? (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.segmentIndicator,
                      {
                        width: segWidth,
                        backgroundColor: isDark ? theme.surfaceElevated : theme.surface,
                        borderColor: isDark ? theme.borderStrong : theme.borderSubtle,
                        transform: [{ translateX }],
                      },
                      isDark ? shadows.none : shadows.card,
                    ]}
                  />
                ) : null}

                {SEGMENTS.map((seg) => {
                  const active = activeSegment === seg.id;
                  return (
                    <Pressable
                      key={seg.id}
                      onPress={() => activateSegment(seg.id, true)}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={seg.label}
                      style={styles.segmentBtn}
                    >
                      <Ionicons
                        name={active ? seg.activeIcon : seg.icon}
                        size={16}
                        color={active ? theme.accent : theme.muted}
                      />
                      <T
                        noTranslate
                        numberOfLines={1}
                        style={[
                          typography.label,
                          styles.segmentLabel,
                          {
                            color: active ? theme.text : theme.muted,
                            fontWeight: active ? '700' : '600',
                          },
                        ]}
                      >
                        {seg.label}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        </>
      ) : null}

      {/* Keep-Alive Content Panes (lazy mounted, state preserved when switching segments, zero white flash) */}
      <View style={[styles.paneHost, { backgroundColor: theme.bg }]}>
        {mountedSegments.gunung ? (
          <View
            style={[styles.pane, { backgroundColor: theme.bg }, activeSegment !== 'gunung' && styles.paneHidden]}
            pointerEvents={activeSegment === 'gunung' ? 'auto' : 'none'}
          >
            <MountainScreen
              navigation={navigation}
              route={route}
              embedded
              isActiveSegment={activeSegment === 'gunung'}
              onTrailModeChange={setIsInMountainTrail}
            />
          </View>
        ) : null}

        {mountedSegments.materi ? (
          <View
            style={[styles.pane, { backgroundColor: theme.bg }, activeSegment !== 'materi' && styles.paneHidden]}
            pointerEvents={activeSegment === 'materi' ? 'auto' : 'none'}
          >
            <LearningScreen
              navigation={navigation}
              route={materiRoute}
              embedded
              onOpenHotsTab={() => activateSegment('hots', true)}
            />
          </View>
        ) : null}

        {mountedSegments.hots ? (
          <View
            style={[styles.pane, { backgroundColor: theme.bg }, activeSegment !== 'hots' && styles.paneHidden]}
            pointerEvents={activeSegment === 'hots' ? 'auto' : 'none'}
          >
            <QuestionBankScreen
              navigation={navigation}
              route={hotsRoute}
              embedded
              onFocusModeChange={setHotsFocusMode}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  headerInner: {
    gap: spacing.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm + 2,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  trophyIconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tutorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 40,
    paddingHorizontal: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  tutorPillLabel: {
    fontWeight: '700',
  },
  segmentTrack: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: radius.inner,
    borderWidth: 1,
    minHeight: MIN_TOUCH_TARGET + 8,
  },
  segmentIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.badge,
    borderWidth: 1,
  },
  segmentBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.xs,
    zIndex: 1,
  },
  segmentLabel: {
    fontSize: 13,
  },
  paneHost: {
    flex: 1,
    position: 'relative',
  },
  pane: {
    flex: 1,
  },
  paneHidden: {
    display: 'none',
  },
});
