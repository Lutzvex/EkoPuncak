// QuizFeedbackDock: Safe Bottom Action & Slide-Up Economic Feedback Sheet (Playful Alpine v1.6).
// Before locked: Full-width Tactile3DButton "Periksa Jawaban" (clear disabled cue before selection).
// After locked: Reanimated slide-up panel (instant when reduceMotion), high-contrast status,
// RakaMascot (cheering / oops / encouraging), +XP badge, scrollable concise explanation,
// optional "Tanya EkoTutor" button when wrong, and Tactile3DButton "Lanjut" / "Lihat Hasil".

import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { hitSlop, radius, spacing, typography } from '../../theme/tokens';
import { TACTILE_SPRING } from '../../utils/motion-presets';
import { Tactile3DButton } from '../home';
import LottieEffect from '../ui/LottieEffect';
import RakaMascot from '../ui/RakaMascot';
import { useUiRuntime } from '../ui/uiRuntime';

export default function QuizFeedbackDock({
  isAnswered = false,
  canCheckAnswer = false,
  checkButtonLabel = 'Periksa Jawaban',
  answeredCorrect = false,
  combo = 0,
  lastXpGain = 0,
  wrongOopsActive = false,
  rakaReactKey = 0,
  correctFxKey = 0,
  wrongKeyCaption = '',
  conciseExplanation = '',
  showFullSolution = false,
  nextButtonLabel = 'Lanjut',
  hapticsEnabled = true,
  bottomPad = 14,
  containerStyle,
  onCheckAnswer,
  onNext,
  onExpandFullSolution,
  onAskTutor,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const trayY = useSharedValue(34);
  const trayOpacity = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(trayY);
    cancelAnimation(trayOpacity);
    if (!isAnswered) {
      trayY.value = effectiveReduceMotion ? 0 : 34;
      trayOpacity.value = 0;
      return undefined;
    }
    if (effectiveReduceMotion) {
      trayY.value = 0;
      trayOpacity.value = 1;
      return undefined;
    }
    trayY.value = 34;
    trayOpacity.value = 0;
    trayOpacity.value = withTiming(1, { duration: 150 });
    trayY.value = withSpring(0, TACTILE_SPRING);
    return () => {
      cancelAnimation(trayY);
      cancelAnimation(trayOpacity);
    };
  }, [effectiveReduceMotion, isAnswered, trayOpacity, trayY]);

  const trayAnimStyle = useAnimatedStyle(() => ({
    opacity: trayOpacity.value,
    transform: [{ translateY: trayY.value }],
  }));

  if (!isAnswered) {
    return (
      <View
        style={[
          styles.stickyFooter,
          {
            paddingBottom: bottomPad,
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={containerStyle}>
          <Tactile3DButton
            title={checkButtonLabel}
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canCheckAnswer}
            haptic={hapticsEnabled ? 'light' : 'none'}
            noTranslate
            onPress={onCheckAnswer}
            accessibilityLabel={checkButtonLabel}
          />
        </View>
      </View>
    );
  }

  const sheetBg = answeredCorrect
    ? isDark
      ? '#102920'
      : '#E8F7F1'
    : isDark
      ? '#2B1517'
      : '#FEF2F2';
  const sheetBorder = answeredCorrect
    ? isDark
      ? theme.ctaPrimary
      : theme.pineFill
    : isDark
      ? theme.danger
      : theme.dangerSolid;
  const headlineColor = answeredCorrect
    ? isDark
      ? '#6EE7B7'
      : '#065F46'
    : isDark
      ? '#FCA5A5'
      : '#B91C1C';
  const bodyColor = isDark ? '#F1F7F3' : '#102318';
  const keyColor = isDark ? '#FECACA' : '#991B1B';
  const hasTutorAction = !answeredCorrect && typeof onAskTutor === 'function';

  return (
    <Animated.View
      style={[
        styles.feedbackSheet,
        {
          paddingBottom: bottomPad,
          backgroundColor: sheetBg,
          borderTopColor: sheetBorder,
        },
        trayAnimStyle,
      ]}
    >
      <View style={[styles.sheetInner, containerStyle]}>
        <View style={styles.topRow}>
          <RakaMascot
            mood={answeredCorrect ? 'cheering' : wrongOopsActive ? 'oops' : 'encouraging'}
            size={60}
            triggerKey={rakaReactKey}
          />

          <View style={styles.copyCol}>
            <View style={styles.headlineRow}>
              {answeredCorrect ? (
                <LottieEffect
                  name="check-pop"
                  size={22}
                  loop={false}
                  playKey={correctFxKey}
                  fallback={
                    <Ionicons
                      name="checkmark-circle"
                      size={19}
                      color={isDark ? theme.ctaPrimary : theme.pineFill}
                    />
                  }
                />
              ) : (
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={isDark ? theme.danger : theme.dangerSolid}
                />
              )}

              <Text style={[typography.h3, styles.headlineTxt, { color: headlineColor }]} numberOfLines={1}>
                {answeredCorrect
                  ? combo >= 2
                    ? `Tepat sekali! Combo ${combo}x`
                    : 'Tepat sekali!'
                  : 'Kurang tepat, cek konsepnya'}
              </Text>

              {answeredCorrect && lastXpGain > 0 ? (
                <View
                  style={[
                    styles.xpBadge,
                    {
                      backgroundColor: theme.ctaPrimary,
                    },
                  ]}
                >
                  <Text style={[typography.tabularNums, styles.xpBadgeTxt, { color: theme.ctaPrimaryInk }]}>
                    {`+${lastXpGain} XP`}
                  </Text>
                </View>
              ) : null}
            </View>

            {!answeredCorrect && wrongKeyCaption ? (
              <Text style={[typography.caption, styles.keyTxt, { color: keyColor }]}>
                {wrongKeyCaption}
              </Text>
            ) : null}

            {conciseExplanation ? (
              <ScrollView
                style={styles.explanationScroll}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}
              >
                <Text style={[typography.bodySmall, styles.explanationTxt, { color: bodyColor }]}>
                  {conciseExplanation}
                </Text>
              </ScrollView>
            ) : null}

            {!showFullSolution && conciseExplanation.length > 130 && typeof onExpandFullSolution === 'function' ? (
              <Pressable
                onPress={onExpandFullSolution}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel="Lihat pembahasan lengkap"
                style={styles.expandLinkWrap}
              >
                <Text
                  style={[
                    typography.caption,
                    styles.expandLinkTxt,
                    { color: answeredCorrect ? theme.forestText : theme.danger },
                  ]}
                >
                  Lihat pembahasan lengkap
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.actionsRow}>
          {hasTutorAction ? (
            <Tactile3DButton
              title="Tanya EkoTutor"
              variant="secondary"
              size="sm"
              leftIcon="chatbubble-ellipses-outline"
              haptic={hapticsEnabled ? 'light' : 'none'}
              noTranslate
              onPress={onAskTutor}
              style={{ flex: 1, alignSelf: 'stretch' }}
            />
          ) : null}

          <Tactile3DButton
            title={nextButtonLabel}
            variant={answeredCorrect ? 'primary' : 'danger'}
            size={hasTutorAction ? 'sm' : 'md'}
            rightIcon="arrow-forward"
            haptic={hapticsEnabled ? 'light' : 'none'}
            noTranslate
            onPress={onNext}
            fullWidth={!hasTutorAction}
            style={hasTutorAction ? { flex: 1, alignSelf: 'stretch' } : undefined}
          />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stickyFooter: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  feedbackSheet: {
    paddingHorizontal: spacing.screen,
    paddingTop: 14,
    borderTopWidth: 2,
  },
  sheetInner: {
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  copyCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  headlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headlineTxt: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '800',
  },
  xpBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  xpBadgeTxt: {
    fontSize: 11,
    fontWeight: '900',
  },
  keyTxt: {
    fontWeight: '800',
    fontSize: 12,
  },
  explanationScroll: {
    maxHeight: 96,
  },
  explanationTxt: {
    lineHeight: 19.5,
    fontSize: 13.5,
  },
  expandLinkWrap: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  expandLinkTxt: {
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
