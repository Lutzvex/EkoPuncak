// QuizStimulusCard: High-legibility Economic Stimulus & Question Card (Playful Alpine v1.6).
// Specs from ekopuncak-mobile/DESIGN-expo.md:
// - Surface #FFFFFF (Dark #131F1A), radius 20dp, border theme.border, subtle tactile lip in Light Mode.
// - Top context strip (optional transparent rakaHeaderSource + stepContextNote), DifficultyStars,
//   QuestionCodeBadge, question type tag, optional Calculator button, 15.5sp / 24sp reading body,
//   QuestionMediaRenderer (zero horizontal overflow on 360dp), and deduplicated source line.

import React from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { getCardShadow, hitSlop, radius, spacing, typography } from '../../theme/tokens';
import QuestionMediaRenderer from '../QuestionMediaRenderer';
import { dedupeSourceText, DifficultyStars, QuestionCodeBadge } from '../QuestionInteractionPanel';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

export default function QuizStimulusCard({
  rawQuestion,
  questionText = '',
  questionCodeTag = '',
  questionTypeLabel = '',
  media = [],
  sourceType = '',
  sourceLabel = '',
  sourceUrl = null,
  attributionBadge = null,
  translationIdText = '',
  showTranslation = false,
  onToggleTranslation = null,
  rakaHeaderSource = null,
  stepContextNote = null,
  subtitle = '',
  showCalculatorBtn = false,
  hapticsEnabled = true,
  onOpenCalculator,
}) {
  const { t } = useTheme();
  const { theme, isDark } = useUiRuntime();
  const cardShadow = getCardShadow(isDark);

  const renderSourceLine = () => {
    if (!sourceType) return null;

    if (sourceType === 'textbook') {
      const { prefix, body } = dedupeSourceText(t('qb.sourceTextbook'), sourceLabel);
      return (
        <View
          style={[
            styles.sourceRow,
            {
              backgroundColor: theme.forestSoft,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="book-outline" size={14} color={theme.forestText} />
            <Text style={[styles.sourceTxt, { color: theme.forestInkSoft }]}>
              {body ? `${prefix}: ${body}` : prefix}
            </Text>
          </View>
        </View>
      );
    }

    if (sourceType === 'official_archive' || sourceType === 'internet_archive') {
      const { prefix, body } = dedupeSourceText(t('qb.sourceArchive'), sourceLabel);
      return (
        <View
          style={[
            styles.sourceRow,
            {
              backgroundColor: theme.o2SkySoft,
              borderColor: theme.o2SkyBorder,
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="globe-outline" size={14} color={theme.o2SkyText} />
            <Text style={[styles.sourceTxt, { color: theme.o2SkyText }]}>
              {body ? `${prefix}: ${body}` : prefix}
            </Text>
          </View>
          {Boolean(sourceUrl) && /^https:\/\//i.test(String(sourceUrl)) ? (
            <TouchableOpacity
              onPress={() => Linking.openURL(sourceUrl).catch(() => {})}
              hitSlop={hitSlop.sm}
              style={styles.sourceLinkBtn}
              accessibilityRole="link"
              accessibilityLabel={t('common.openSource')}
            >
              <Text style={[styles.sourceLinkTxt, { color: theme.o2SkyText }]}>
                {t('common.openSource')}
              </Text>
              <Ionicons name="open-outline" size={13} color={theme.o2SkyText} />
            </TouchableOpacity>
          ) : null}
        </View>
      );
    }

    const { prefix, body } = dedupeSourceText(t('qb.sourceAi'), sourceLabel);
    return (
      <View
        style={[
          styles.sourceRow,
          {
            backgroundColor: theme.bgSoft,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="sparkles-outline" size={14} color={theme.forestText} />
          <Text style={[styles.sourceTxt, { color: theme.textSecondary }]}>
            {body ? `${prefix}: ${body}` : prefix}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.wrap}>
      {/* Optional Phase 2C Raka Context Strip (transparent .webp, no cluttered frame) */}
      {rakaHeaderSource || stepContextNote ? (
        <View
          style={[
            styles.contextStrip,
            {
              backgroundColor: isDark ? theme.surfaceElevated : theme.bgSoft,
              borderColor: theme.border,
            },
          ]}
        >
          {rakaHeaderSource ? (
            <Image
              source={rakaHeaderSource}
              style={styles.rakaThumb}
              resizeMode="contain"
              fadeDuration={0}
              accessibilityLabel="Maskot Raka pemandu soal"
            />
          ) : (
            <Ionicons name="compass-outline" size={18} color={theme.forestText} />
          )}
          <Text
            style={[typography.caption, styles.contextTxt, { color: theme.textSecondary }]}
            numberOfLines={2}
          >
            {stepContextNote || subtitle}
          </Text>
        </View>
      ) : null}

      {/* Main Stimulus & Question Card */}
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderBottomColor: theme.cardLip,
          },
          cardShadow,
        ]}
      >
        {/* Top Meta Row: Difficulty + Type Tag + Code Badge + Calculator */}
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <DifficultyStars item={rawQuestion} size={12.5} showTier />
            {questionTypeLabel ? (
              <View
                style={[
                  styles.typeChip,
                  {
                    backgroundColor: theme.bgSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.typeChipTxt, { color: theme.textSecondary }]} numberOfLines={1}>
                  {questionTypeLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.metaRight}>
            <QuestionCodeBadge codeTag={questionCodeTag} />
            {showCalculatorBtn && typeof onOpenCalculator === 'function' ? (
              <Pressable
                onPress={() => {
                  if (hapticsEnabled) triggerHaptic('selection');
                  onOpenCalculator();
                }}
                hitSlop={hitSlop.sm}
                accessibilityRole="button"
                accessibilityLabel="Buka kalkulator ekonomi"
                style={({ pressed }) => [
                  styles.calcBtn,
                  {
                    backgroundColor: theme.o2SkySoft,
                    borderColor: theme.o2SkyBorder,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Ionicons name="calculator-outline" size={14} color={theme.o2SkyText} />
                <Text style={[styles.calcBtnTxt, { color: theme.o2SkyText }]}>Hitung</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Atribusi OSN / TKA Ringkas */}
        {attributionBadge && attributionBadge.text ? (
          <View style={styles.attributionRow}>
            <View
              style={[
                styles.attributionPill,
                {
                  backgroundColor:
                    attributionBadge.kind === 'tka'
                      ? isDark
                        ? '#0C4A6E'
                        : '#E0F2FE'
                      : isDark
                        ? '#451A03'
                        : '#FEF3C7',
                  borderColor:
                    attributionBadge.kind === 'tka'
                      ? isDark
                        ? '#38BDF8'
                        : '#7DD3FC'
                      : '#F59E0B',
                },
              ]}
            >
              <Ionicons
                name={attributionBadge.kind === 'tka' ? 'ribbon-outline' : 'trophy-outline'}
                size={13}
                color={
                  attributionBadge.kind === 'tka'
                    ? isDark
                      ? '#E0F2FE'
                      : '#075985'
                    : isDark
                      ? '#FDE68A'
                      : '#92400E'
                }
              />
              <Text
                style={[
                  styles.attributionTxt,
                  {
                    color:
                      attributionBadge.kind === 'tka'
                        ? isDark
                          ? '#E0F2FE'
                          : '#075985'
                        : isDark
                          ? '#FDE68A'
                          : '#92400E',
                  },
                ]}
              >
                {attributionBadge.text}
              </Text>
            </View>
          </View>
        ) : null}

        {/* High-Legibility Question Stem (15.5sp / 24sp lineHeight) */}
        <Text style={[typography.body, styles.questionText, { color: theme.text }]}>
          {questionText}
        </Text>

        {/* Toggle Terjemahan Bahasa Indonesia untuk Soal Bilingual OSN */}
        {translationIdText && typeof onToggleTranslation === 'function' ? (
          <View style={styles.translationWrap}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                if (hapticsEnabled) triggerHaptic('selection');
                onToggleTranslation();
              }}
              accessibilityRole="button"
              accessibilityState={{ expanded: Boolean(showTranslation) }}
              accessibilityLabel={
                showTranslation ? 'Sembunyikan Terjemahan ID' : 'Lihat Terjemahan ID'
              }
              style={[
                styles.translationBtn,
                {
                  backgroundColor: isDark ? '#0C4A6E' : '#E0F2FE',
                  borderColor: isDark ? '#38BDF8' : '#7DD3FC',
                },
              ]}
            >
              <Ionicons
                name="language-outline"
                size={18}
                color={isDark ? '#E0F2FE' : '#075985'}
              />
              <Text
                style={[
                  styles.translationBtnTxt,
                  { color: isDark ? '#E0F2FE' : '#075985' },
                ]}
              >
                {showTranslation ? 'Sembunyikan Terjemahan ID' : 'Lihat Terjemahan ID'}
              </Text>
            </TouchableOpacity>
            {showTranslation ? (
              <View
                style={[
                  styles.translationBox,
                  {
                    backgroundColor: isDark ? '#082F49' : '#F0F9FF',
                    borderColor: isDark ? '#38BDF8' : '#7DD3FC',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.translationKicker,
                    { color: isDark ? '#7DD3FC' : '#075985' },
                  ]}
                >
                  TERJEMAHAN BAHASA INDONESIA
                </Text>
                <Text
                  style={[
                    styles.translationBody,
                    { color: isDark ? '#E0F2FE' : '#0C4A6E' },
                  ]}
                >
                  {translationIdText}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Media (Charts, Tables, Textbook Images constrained to container width) */}
        {Array.isArray(media) && media.length > 0 ? (
          <View style={styles.mediaWrap}>
            <QuestionMediaRenderer media={media} />
          </View>
        ) : null}

        {renderSourceLine()}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.inner,
    borderWidth: 1,
  },
  rakaThumb: {
    width: 42,
    height: 42,
    backgroundColor: 'transparent',
  },
  contextTxt: {
    flex: 1,
    minWidth: 0,
    fontWeight: '600',
    lineHeight: 17.5,
  },
  card: {
    borderRadius: radius.metricCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flexShrink: 1,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  typeChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  typeChipTxt: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  calcBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    minHeight: 30,
  },
  calcBtnTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  questionText: {
    fontSize: 15.5,
    lineHeight: 24,
    fontWeight: '600',
  },
  attributionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  attributionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  attributionTxt: {
    fontSize: 11.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  translationWrap: {
    gap: 8,
  },
  translationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  translationBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  translationBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 4,
  },
  translationKicker: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  translationBody: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '600',
  },
  mediaWrap: {
    width: '100%',
    overflow: 'hidden',
    marginTop: 2,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  sourceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  sourceTxt: {
    fontSize: 11.5,
    fontWeight: '700',
    flex: 1,
  },
  sourceLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexShrink: 0,
  },
  sourceLinkTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
});
