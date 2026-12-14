// QuizFocusTopBar: Distraction-free Quiz Top HUD (Playful Alpine Gamification v1.6).
// Includes 48x48 close trigger, smooth Reanimated progress bar (#58CC02 on #EEF5EC / #1E3A2A),
// tabular-nums question counter, sky-blue O2 pill, Speedrun timer, live Combo pop, floating +XP,
// and optional SFX/BGM controls. 100% reduceMotion & Reanimated 4.x compliant.

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import LottieEffect from '../ui/LottieEffect';
import { useUiRuntime } from '../ui/uiRuntime';

export default function QuizFocusTopBar({
  title = 'Kuis Ekonomi',
  currentIndex = 0,
  totalQuestions = 1,
  progressPct = 0,
  isPlayingActive = false,
  hasOxygen = false,
  oxygen = 0,
  maxOxygen = 0,
  timeLimitSec = 0,
  timeLeft = 0,
  combo = 0,
  lastXpGain = 0,
  correctFxVisible = false,
  correctFxKey = 0,
  comboAnimStyle,
  floatXpAnimStyle,
  showAudioControls = false,
  sfxEnabled = true,
  bgmEnabled = true,
  onToggleSfx,
  onToggleBgm,
  onRequestExit,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const clampedPct = Math.max(0, Math.min(100, Number(progressPct) || 0));
  const barProgress = useSharedValue(clampedPct);

  useEffect(() => {
    cancelAnimation(barProgress);
    const target = isPlayingActive ? Math.max(6, clampedPct) : 100;
    if (effectiveReduceMotion) {
      barProgress.value = target;
      return undefined;
    }
    barProgress.value = withTiming(target, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
    return () => cancelAnimation(barProgress);
  }, [barProgress, clampedPct, effectiveReduceMotion, isPlayingActive]);

  const barFillStyle = useAnimatedStyle(() => ({
    width: `${barProgress.value}%`,
  }));

  const trackBg = isDark ? theme.heroTrack : theme.bgSoft;
  const fillBg = combo >= 2 ? theme.streakFill : theme.ctaPrimary;
  const o2Critical = hasOxygen && oxygen <= 1;
  const timerUrgent = timeLimitSec > 0 && timeLeft <= 15;
  const timerFormatted = `${String(Math.floor(Math.max(0, timeLeft) / 60)).padStart(2, '0')}:${String(
    Math.max(0, timeLeft) % 60
  ).padStart(2, '0')}`;

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.borderSubtle,
        },
      ]}
    >
      {/* Row 1: 48x48 Exit | Smooth Reanimated Progress Bar | Question Counter + Combo + +XP */}
      <View style={styles.topRow}>
        <Pressable
          onPress={onRequestExit}
          hitSlop={hitSlop.sm}
          accessibilityRole="button"
          accessibilityLabel="Keluar dari sesi kuis"
          style={({ pressed }) => [
            styles.closeBtn,
            {
              backgroundColor: theme.bgSoft,
              borderColor: theme.border,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <Ionicons name="close" size={21} color={theme.text} />
        </Pressable>

        <View
          style={styles.progressCol}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Progres soal ${Math.min(currentIndex + 1, Math.max(1, totalQuestions))} dari ${Math.max(1, totalQuestions)}`}
          accessibilityValue={{
            min: 0,
            max: Math.max(1, totalQuestions),
            now: Math.min(currentIndex + 1, Math.max(1, totalQuestions)),
          }}
        >
          <View style={[styles.progressTrack, { backgroundColor: trackBg }]}>
            <Animated.View
              style={[
                styles.progressFill,
                { backgroundColor: fillBg },
                barFillStyle,
              ]}
            />
          </View>
        </View>

        <View style={styles.rightCluster}>
          {isPlayingActive ? (
            <Text
              style={[
                typography.label,
                typography.tabularNums,
                styles.counterTxt,
                { color: theme.text },
              ]}
            >
              {`${currentIndex + 1}/${Math.max(1, totalQuestions)}`}
            </Text>
          ) : null}

          {combo >= 2 && isPlayingActive ? (
            <Animated.View
              style={[
                styles.comboPill,
                {
                  backgroundColor: theme.streakSoft,
                  borderColor: theme.streakBorder,
                },
                comboAnimStyle,
              ]}
            >
              <Ionicons name="flame" size={13} color={theme.streakFill} />
              <Text
                style={[
                  typography.tabularNums,
                  styles.comboTxt,
                  { color: theme.streakAccent },
                ]}
              >
                {`${combo}x`}
              </Text>
            </Animated.View>
          ) : null}

          {correctFxVisible && isPlayingActive && !effectiveReduceMotion ? (
            <View pointerEvents="none" style={styles.sparkleOverlay}>
              <LottieEffect
                name="sparkle-burst"
                size={80}
                loop={false}
                playKey={correctFxKey}
              />
            </View>
          ) : null}

          <Animated.View pointerEvents="none" style={[styles.floatXpWrap, floatXpAnimStyle]}>
            <Text
              style={[
                typography.tabularNums,
                styles.floatXpTxt,
                { color: isDark ? theme.accentLime : theme.forestText },
              ]}
            >
              {lastXpGain > 0 ? `+${lastXpGain} XP` : ''}
            </Text>
          </Animated.View>
        </View>
      </View>

      {/* Row 2: Compact Title + Sky-Blue O2 Pill + Speedrun Timer + Audio Toggles */}
      <View style={styles.metaRow}>
        <View style={styles.titleCol}>
          <T style={[typography.caption, styles.titleTxt, { color: theme.muted }]} numberOfLines={1}>
            {title}
          </T>
        </View>

        <View style={styles.metaPills}>
          {hasOxygen && isPlayingActive ? (
            <View
              style={[
                styles.o2Pill,
                {
                  backgroundColor: o2Critical ? theme.dangerSoft : theme.o2SkySoft,
                  borderColor: o2Critical ? theme.dangerBorder : theme.o2SkyBorder,
                },
              ]}
              accessible
              accessibilityLabel={`Stamina O2 tersisa ${oxygen} dari ${maxOxygen}`}
            >
              <Ionicons
                name="water"
                size={13}
                color={o2Critical ? theme.danger : theme.o2Sky}
              />
              <Text
                style={[
                  typography.tabularNums,
                  styles.o2Txt,
                  { color: o2Critical ? theme.danger : theme.o2SkyText },
                ]}
              >
                {`${oxygen}/${maxOxygen}`}
              </Text>
            </View>
          ) : null}

          {timeLimitSec > 0 && isPlayingActive ? (
            <View
              style={[
                styles.timerPill,
                {
                  backgroundColor: timerUrgent ? theme.dangerSoft : theme.bgSoft,
                  borderColor: timerUrgent ? theme.dangerBorder : theme.border,
                },
              ]}
              accessible
              accessibilityLabel={`Sisa waktu ${timerFormatted}`}
            >
              <Ionicons
                name="timer-outline"
                size={13}
                color={timerUrgent ? theme.danger : theme.text}
              />
              <Text
                style={[
                  typography.tabularNums,
                  styles.timerTxt,
                  { color: timerUrgent ? theme.danger : theme.text },
                ]}
              >
                {timerFormatted}
              </Text>
            </View>
          ) : null}

          {showAudioControls ? (
            <View style={styles.audioRow}>
              <TouchableOpacity
                onPress={onToggleSfx}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel={sfxEnabled ? 'Matikan efek suara SFX' : 'Nyalakan efek suara SFX'}
                style={[
                  styles.audioBtn,
                  {
                    backgroundColor: sfxEnabled ? theme.forestSoft : theme.bgSoft,
                    borderColor: sfxEnabled ? theme.ctaPrimary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={sfxEnabled ? 'volume-high' : 'volume-mute'}
                  size={13}
                  color={sfxEnabled ? theme.forestText : theme.muted}
                />
                <Text
                  style={[
                    styles.audioTxt,
                    { color: sfxEnabled ? theme.forestInkSoft : theme.muted },
                  ]}
                >
                  SFX
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onToggleBgm}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel={bgmEnabled ? 'Matikan musik latar BGM' : 'Nyalakan musik latar BGM'}
                style={[
                  styles.audioBtn,
                  {
                    backgroundColor: bgmEnabled ? theme.forestSoft : theme.bgSoft,
                    borderColor: bgmEnabled ? theme.ctaPrimary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={bgmEnabled ? 'musical-notes' : 'musical-note-outline'}
                  size={13}
                  color={bgmEnabled ? theme.forestText : theme.muted}
                />
                <Text
                  style={[
                    styles.audioTxt,
                    { color: bgmEnabled ? theme.forestInkSoft : theme.muted },
                  ]}
                >
                  BGM
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.base,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  closeBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCol: {
    flex: 1,
    minWidth: 0,
  },
  progressTrack: {
    height: 11,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  rightCluster: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  counterTxt: {
    fontWeight: '800',
    fontSize: 13.5,
  },
  comboPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  comboTxt: {
    fontSize: 12,
    fontWeight: '900',
  },
  sparkleOverlay: {
    position: 'absolute',
    right: -16,
    top: -24,
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 8,
  },
  floatXpWrap: {
    position: 'absolute',
    right: 0,
    top: -18,
  },
  floatXpTxt: {
    fontSize: 13,
    fontWeight: '900',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
  },
  titleTxt: {
    fontWeight: '700',
    fontSize: 12,
  },
  metaPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  o2Pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  o2Txt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  timerTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  audioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  audioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 9,
    borderWidth: 1,
  },
  audioTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
});
