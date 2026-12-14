// QuizResultView: Polished Playful Alpine Result Screens for QuizBattleModal:
// 1) Victory (Deep-Pine #14281D hero card + slam-in stars + rakaVictorySource + RollingNumber)
// 2) Failed Pass Threshold (encouraging card + exact passThresholdPct guidance)
// 3) O2 Depleted (clear warning badge + rakaDepletedSource + instant retry without wait)
// Preserves 100% existing Phase 2C props, wrong-question summary, EkoTutor review, and callbacks.

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { MOUNTAIN_ICONS } from '../../data/mountain-manifest';
import { getCardShadow, radius, spacing, typography } from '../../theme/tokens';
import { useStarSlamIn } from '../../utils/motion-presets';
import { Tactile3DButton } from '../home';
import AppButton from '../ui/AppButton';
import RakaMascot from '../ui/RakaMascot';
import RollingNumber from '../ui/RollingNumber';
import { useUiRuntime } from '../ui/uiRuntime';

function SlamStar({ index, earned, visible, reduceMotion, theme, onDark }) {
  const starStyle = useStarSlamIn(index, earned, visible, reduceMotion);
  return (
    <Animated.View style={[index === 1 ? { marginBottom: 8 } : null, starStyle]}>
      <Ionicons
        name={earned ? 'star' : 'star-outline'}
        size={index === 1 ? 38 : 30}
        color={earned ? theme.streakFill : onDark ? 'rgba(198,223,208,0.34)' : theme.borderStrong}
      />
    </Animated.View>
  );
}

function VictorySilhouette() {
  return (
    <View style={styles.silhouetteWrap} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 360 110" preserveAspectRatio="none" pointerEvents="none">
        <Path
          d="M0 110 L0 74 L58 34 L120 68 L192 14 L264 60 L316 30 L360 56 L360 110 Z"
          fill="rgba(217, 242, 166, 0.08)"
        />
        <Path
          d="M0 110 L0 88 L90 56 L160 84 L236 42 L304 78 L360 66 L360 110 Z"
          fill="rgba(255, 255, 255, 0.05)"
        />
      </Svg>
    </View>
  );
}

export default function QuizResultView({
  mode = 'victory', // 'victory' | 'threshold_failed' | 'oxygen_depleted'
  visible = false,
  finalStars = 0,
  finalAccuracy = 0,
  correctCount = 0,
  totalQuestions = 0,
  maxCombo = 0,
  comboBonusXp = 0,
  maxOxygen = 0,
  passThresholdPct = 60,
  finishBanner = null,
  finishPrimaryLabel = 'Selesai & Tutup',
  rakaVictorySource = null,
  rakaDepletedSource = null,
  hapticsEnabled = true,
  wrongReviewElement = null,
  onRetry,
  onPrimaryFinish,
  onClose,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const cardShadow = getCardShadow(isDark);

  // 1. O2 DEPLETED VIEW
  if (mode === 'oxygen_depleted') {
    return (
      <View
        style={[
          styles.surfaceCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.dangerBorder,
            borderBottomColor: theme.dangerBorder,
          },
          cardShadow,
        ]}
      >
        {rakaDepletedSource ? (
          <Image source={rakaDepletedSource} style={styles.mascotImg} resizeMode="contain" />
        ) : (
          <RakaMascot mood="encouraging" size={96} />
        )}

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder },
          ]}
        >
          <Ionicons name="warning" size={14} color={theme.danger} />
          <Text style={[typography.tabularNums, styles.statusBadgeTxt, { color: theme.danger }]}>
            {`OKSIGEN HABIS (0/${maxOxygen} TABUNG)`}
          </Text>
        </View>

        <Text style={[typography.h2, styles.centerTitle, { color: theme.text }]}>
          Oksigen Habis, Isi Ulang & Coba Lagi
        </Text>
        <Text style={[typography.bodySmall, styles.centerSub, { color: theme.textSecondary }]}>
          Tanpa waktu tunggu. Pelajari sebentar soal yang keliru lalu langsung coba lagi dengan paket soal baru.
        </Text>

        {wrongReviewElement}

        {typeof onRetry === 'function' ? (
          <Tactile3DButton
            title="Coba Lagi Pos Ini (Soal Baru)"
            variant="primary"
            size="lg"
            fullWidth
            haptic={hapticsEnabled ? 'light' : 'none'}
            onPress={onRetry}
            style={{ marginTop: spacing.base }}
          />
        ) : null}

        <AppButton
          title="Kembali ke Peta Pos"
          variant="ghost"
          fullWidth
          onPress={onClose}
          style={{ marginTop: spacing.xs }}
        />
      </View>
    );
  }

  // 2. VICTORY HERO VIEW (Deep-Pine Focal Anchor)
  if (mode === 'victory') {
    return (
      <View style={styles.victoryWrap}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.heroBg,
              borderColor: theme.heroBorder,
              borderBottomColor: theme.heroLip,
            },
            !isDark && styles.heroShadow,
          ]}
        >
          <VictorySilhouette />
          <View style={styles.heroInner}>
            <View style={styles.starRow}>
              {[0, 1, 2].map((sIdx) => (
                <SlamStar
                  key={sIdx}
                  index={sIdx}
                  earned={sIdx < finalStars}
                  visible={visible}
                  reduceMotion={reduceMotion}
                  theme={theme}
                  onDark
                />
              ))}
            </View>

            {rakaVictorySource ? (
              <Image source={rakaVictorySource} style={styles.mascotImg} resizeMode="contain" />
            ) : (
              <RakaMascot mood="cheering" size={98} />
            )}

            <T style={[typography.h1, styles.centerTitle, { color: theme.heroText }]}>
              Kerja Bagus! Sesi Ditaklukkan
            </T>

            <View style={styles.statsRow}>
              <View style={[styles.darkStatPill, { backgroundColor: theme.heroTrack }]}>
                <RollingNumber
                  value={finalAccuracy}
                  startFrom={0}
                  suffix="%"
                  style={[typography.h2, { color: theme.accentLime }]}
                />
                <Text style={[typography.caption, typography.tabularNums, { color: theme.heroSubtext }]}>
                  {`${correctCount}/${totalQuestions} benar`}
                </Text>
              </View>

              {maxCombo >= 2 ? (
                <View style={[styles.darkStatPill, { backgroundColor: theme.heroTrack }]}>
                  <View style={styles.comboValRow}>
                    <Ionicons name="flame" size={16} color={theme.streakFill} />
                    <Text style={[typography.h2, typography.tabularNums, { color: theme.streakFill }]}>
                      {`${maxCombo}x`}
                    </Text>
                  </View>
                  <Text style={[typography.caption, typography.tabularNums, { color: theme.heroSubtext }]}>
                    {`+${comboBonusXp} Bonus XP`}
                  </Text>
                </View>
              ) : null}
            </View>

            {finishBanner ? (
              <View
                style={[
                  styles.rewardBanner,
                  {
                    backgroundColor: theme.heroTrack,
                    borderColor: theme.streakFill,
                  },
                ]}
              >
                <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 38, height: 38 }} resizeMode="contain" />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rewardEyebrow, { color: theme.streakFill }]}>
                    HADIAH PUNCAK TERBUKA
                  </Text>
                  <Text style={[styles.rewardBody, { color: theme.heroText }]}>{finishBanner}</Text>
                </View>
              </View>
            ) : null}
          </View>
        </View>

        {wrongReviewElement}

        <View style={styles.actionsCol}>
          <Tactile3DButton
            title={finishPrimaryLabel}
            variant="primary"
            size="lg"
            fullWidth
            rightIcon="arrow-forward"
            haptic={hapticsEnabled ? 'light' : 'none'}
            onPress={onPrimaryFinish || onClose}
          />
          {typeof onRetry === 'function' ? (
            <Tactile3DButton
              title="Ulangi Pos (Soal Baru)"
              variant="secondary"
              size="md"
              fullWidth
              haptic={hapticsEnabled ? 'light' : 'none'}
              onPress={onRetry}
            />
          ) : null}
        </View>
      </View>
    );
  }

  // 3. FAILED PASS THRESHOLD VIEW
  return (
    <View
      style={[
        styles.surfaceCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderBottomColor: theme.cardLip,
        },
        cardShadow,
      ]}
    >
      <View style={styles.starRow}>
        {[0, 1, 2].map((sIdx) => (
          <SlamStar
            key={sIdx}
            index={sIdx}
            earned={sIdx < finalStars}
            visible={visible}
            reduceMotion={reduceMotion}
            theme={theme}
            onDark={false}
          />
        ))}
      </View>

      <RakaMascot mood="encouraging" size={96} />

      <T style={[typography.h1, styles.centerTitle, { color: theme.text }]}>
        {`Sedikit Lagi! (Target ${passThresholdPct}%)`}
      </T>

      <View style={styles.statsRow}>
        <View style={[styles.lightStatPill, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
          <RollingNumber
            value={finalAccuracy}
            startFrom={0}
            suffix="%"
            style={[typography.h2, { color: theme.streakAccent }]}
          />
          <Text style={[typography.caption, typography.tabularNums, { color: theme.muted }]}>
            {`${correctCount}/${totalQuestions} benar`}
          </Text>
        </View>
      </View>

      {wrongReviewElement}

      <View style={styles.actionsCol}>
        {typeof onRetry === 'function' ? (
          <Tactile3DButton
            title="Ulangi Pos (Soal Baru)"
            variant="primary"
            size="lg"
            fullWidth
            haptic={hapticsEnabled ? 'light' : 'none'}
            onPress={onRetry}
          />
        ) : null}
        <Tactile3DButton
          title={finishPrimaryLabel}
          variant={typeof onRetry === 'function' ? 'secondary' : 'primary'}
          size="md"
          fullWidth
          haptic={hapticsEnabled ? 'light' : 'none'}
          onPress={onPrimaryFinish || onClose}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  victoryWrap: {
    gap: spacing.md,
  },
  heroCard: {
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    paddingHorizontal: 18,
    paddingVertical: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  heroShadow: {
    elevation: 4,
    shadowColor: '#0C1A12',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  silhouetteWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 110,
    zIndex: 0,
  },
  heroInner: {
    position: 'relative',
    zIndex: 2,
    alignItems: 'center',
    gap: 10,
  },
  surfaceCard: {
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 10,
  },
  mascotImg: {
    width: 108,
    height: 108,
    backgroundColor: 'transparent',
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: -4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  statusBadgeTxt: {
    fontSize: 11,
    fontWeight: '900',
  },
  centerTitle: {
    textAlign: 'center',
    marginTop: 2,
  },
  centerSub: {
    textAlign: 'center',
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  darkStatPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: radius.inner,
    gap: 2,
  },
  lightStatPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 2,
  },
  comboValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    marginTop: 4,
  },
  rewardEyebrow: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  rewardBody: {
    fontSize: 13.5,
    fontWeight: '800',
    marginTop: 2,
  },
  actionsCol: {
    width: '100%',
    gap: 10,
    marginTop: 6,
  },
});
