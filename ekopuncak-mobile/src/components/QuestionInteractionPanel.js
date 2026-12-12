// Interactive Question Panel — Flagship Tactile 3D Options & Deduplicated Source Bar.
// Features 60 FPS Reanimated 3D Press Physics (borderBottomWidth 4 -> 1, translateY 0 -> 3),
// wrong-answer horizontal micro-shake (280 ms), correct pop, and zero duplicated source badges.

import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import {
  triggerComboPop,
  triggerWrongShake,
  useTactilePress3D,
} from '../utils/motion-presets';
import { triggerHaptic, useUiRuntime } from './ui/uiRuntime';
import LottieEffect from './ui/LottieEffect';
import { extractQuestionBadges } from '../core/hots-bank-merger';
import {
  extractQuestionCodeTag,
  getDifficultyTier,
  normalizeDifficultyNumber,
  stripRawLatex,
} from '../utils/question-text-cleaner';

export { extractQuestionCodeTag };

export function QuestionCodeBadge({ codeTag }) {
  const { isDark } = useTheme();
  if (!codeTag) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
        borderWidth: 1,
        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.14)' : '#EEF7FC',
        borderColor: isDark ? 'rgba(56, 189, 248, 0.34)' : '#BAE0F5',
      }}
    >
      <Ionicons name="pricetag-outline" size={11} color={isDark ? '#38BDF8' : '#0284C7'} />
      <Text
        style={{
          fontSize: 10.5,
          fontWeight: '800',
          color: isDark ? '#7DD3FC' : '#0284C7',
          fontVariant: ['tabular-nums'],
        }}
        numberOfLines={1}
      >
        {codeTag}
      </Text>
    </View>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/**
 * Prevents duplicate badges like "Adaptif AI: Adaptif AI" or "Buku Paket: Buku Paket".
 */
export function dedupeSourceText(prefix, label, detail = '') {
  const cleanPrefix = String(prefix || '').trim();
  const cleanLabel = String(label || '').trim();
  const cleanDetail = String(detail || '').trim();

  let body = cleanLabel;
  if (!body || body.toLowerCase() === cleanPrefix.toLowerCase()) {
    body = '';
  } else if (cleanPrefix && body.toLowerCase().startsWith(`${cleanPrefix.toLowerCase()}:`)) {
    body = body.slice(cleanPrefix.length + 1).trim();
  }

  if (cleanDetail && !body.toLowerCase().includes(cleanDetail.toLowerCase())) {
    body = body ? `${body} — ${cleanDetail}` : cleanDetail;
  }

  if (!body) return { prefix: cleanPrefix, body: '' };
  return { prefix: cleanPrefix, body };
}

export function DifficultyStars({ item, difficulty, showTier = true, size = 13 }) {
  const { isDark } = useTheme();
  const d =
    typeof difficulty === 'number'
      ? Math.max(1, Math.min(5, Math.round(difficulty)))
      : normalizeDifficultyNumber(item);
  const tier = getDifficultyTier(d);
  const tierStyle =
    tier === 'LOTS'
      ? { bg: isDark ? 'rgba(52,211,153,0.18)' : '#E8F6F0', fg: isDark ? '#6EE7B7' : '#047857' }
      : tier === 'MOTS'
        ? { bg: isDark ? 'rgba(251,191,36,0.18)' : '#FEF7E6', fg: isDark ? '#FCD34D' : '#B45309' }
        : { bg: isDark ? 'rgba(248,113,113,0.18)' : '#FEF2F2', fg: isDark ? '#FCA5A5' : '#DC2626' };

  return (
    <View style={styles.starsRow}>
      <Text style={{ fontSize: size, color: '#F59E0B', letterSpacing: 1 }}>
        {'★'.repeat(d)}
        <Text style={{ color: isDark ? '#475569' : '#CBD5E1' }}>{'☆'.repeat(5 - d)}</Text>
      </Text>
      {showTier ? (
        <View style={[styles.tierPill, { backgroundColor: tierStyle.bg }]}>
          <Text style={[styles.tierPillText, { color: tierStyle.fg }]}>{tier}</Text>
        </View>
      ) : null}
    </View>
  );
}

const CHIP_KEY_BY_ID = {
  image: 'qb.chipImage',
  chart: 'qb.chipChart',
  diagram: 'qb.chipDiagram',
  table: 'qb.chipTable',
  tf: 'qb.chipTf',
  matrix_tf: 'qb.chipTf',
  multi: 'qb.chipMulti',
  multi_select: 'qb.chipMulti',
  ce: 'qb.chipCe',
  cause_effect: 'qb.chipCe',
};

export function QuestionMediaBadges({ item, badges: propBadges, maxCount = 4 }) {
  const { isDark, t } = useTheme();
  const list = Array.isArray(propBadges) ? propBadges : extractQuestionBadges(item);
  if (!list.length) return null;

  return (
    <View style={styles.badgeRow}>
      {list.slice(0, maxCount).map((b) => {
        const chipKey = CHIP_KEY_BY_ID[b.id];
        const chipLabel = chipKey && typeof t === 'function' ? t(chipKey) : b.label;
        return (
          <View
            key={b.id}
            style={[
              styles.mediaBadge,
              {
                backgroundColor: isDark ? 'rgba(148,163,184,0.16)' : '#EEF3F1',
                borderWidth: 1,
                borderColor: isDark ? 'rgba(148,163,184,0.24)' : '#DDE5E1',
              },
            ]}
          >
            <Text
              style={[
                styles.mediaBadgeText,
                { color: isDark ? '#CBD5E1' : '#3F524B', fontSize: 11 },
              ]}
            >
              {chipLabel}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function QuestionSourceBar({ item }) {
  const { isDark, t } = useTheme();
  if (!item || typeof item !== 'object') return null;
  const srcType =
    item.source_type ||
    (item.sourceType === 'buku_paket'
      ? 'textbook'
      : item.sourceType === 'arsip_internet'
        ? 'internet_archive'
        : 'ai_generated');

  if (srcType === 'internet_archive') {
    const url = String(item.source_url || '').trim();
    const validUrl = /^https:\/\/[^\s]+$/i.test(url) ? url : '';
    const { prefix, body } = dedupeSourceText(
      t('qb.sourceArchive'),
      item.source_name || item.sourceLabel,
      item.source_detail
    );
    return (
      <View
        style={[
          styles.sourceBar,
          {
            backgroundColor: isDark ? 'rgba(56,189,248,0.14)' : '#EEF7FC',
            borderColor: isDark ? 'rgba(56,189,248,0.34)' : '#BAE0F5',
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="globe-outline" size={15} color={isDark ? '#38BDF8' : '#0284C7'} />
          <Text style={[styles.sourceText, { color: isDark ? '#E0F2FE' : '#0C4A6E' }]}>
            <Text style={{ fontWeight: '800' }}>{prefix}{body ? ': ' : ''}</Text>
            {body}
          </Text>
        </View>
        {validUrl ? (
          <Pressable
            onPress={() => Linking.openURL(validUrl).catch(() => {})}
            style={[
              styles.extBtn,
              {
                backgroundColor: isDark ? 'rgba(2,132,199,0.28)' : '#FFFFFF',
                borderColor: isDark ? '#38BDF8' : '#7DD3FC',
              },
            ]}
            accessibilityLabel={t('common.openSource')}
          >
            <Text style={[styles.extBtnText, { color: isDark ? '#7DD3FC' : '#0284C7' }]}>
              {t('common.openSource')}
            </Text>
            <Ionicons name="open-outline" size={13} color={isDark ? '#7DD3FC' : '#0284C7'} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (srcType === 'textbook') {
    const { prefix, body } = dedupeSourceText(
      t('qb.sourceTextbook'),
      item.source_name || item.sourceLabel,
      item.source_detail
    );
    return (
      <View
        style={[
          styles.sourceBar,
          {
            backgroundColor: isDark ? 'rgba(52,211,153,0.14)' : '#E8F6F0',
            borderColor: isDark ? 'rgba(52,211,153,0.32)' : '#B5DFCD',
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="book-outline" size={15} color={isDark ? '#34D399' : '#047857'} />
          <Text style={[styles.sourceText, { color: isDark ? '#D1FAE5' : '#064E3B' }]}>
            <Text style={{ fontWeight: '800' }}>{prefix}{body ? ': ' : ''}</Text>
            {body}
          </Text>
        </View>
      </View>
    );
  }

  const { prefix, body } = dedupeSourceText(
    t('qb.sourceAi'),
    item.source_name || item.sourceLabel
  );
  return (
    <View
      style={[
        styles.sourceBar,
        {
          backgroundColor: isDark ? 'rgba(52,211,153,0.12)' : '#EAF6F0',
          borderColor: isDark ? 'rgba(52,211,153,0.28)' : '#B5DFCD',
        },
      ]}
    >
      <View style={styles.sourceLeft}>
        <Ionicons name="sparkles-outline" size={14} color={isDark ? '#34D399' : '#047857'} />
        <Text style={[styles.sourceText, { color: isDark ? '#D1FAE5' : '#064E3B' }]}>
          <Text style={{ fontWeight: '800' }}>{prefix}{body ? ': ' : ''}</Text>
          {body}
        </Text>
      </View>
    </View>
  );
}

export function SolutionToggleBlock({ item, defaultOpen = false, forcedOpen = null }) {
  const { theme, isDark, fs, t, tr } = useTheme();
  const [open, setOpen] = useState(Boolean(defaultOpen));

  useEffect(() => {
    if (forcedOpen !== null && forcedOpen !== undefined) {
      setOpen(Boolean(forcedOpen));
    }
  }, [forcedOpen]);

  if (!item) return null;
  const rawSol =
    item.solution !== undefined && item.solution !== ''
      ? item.solution
      : item.explanation || item.exp || '';
  const cleanSteps = Array.isArray(rawSol)
    ? rawSol.map((s) => stripRawLatex(s)).filter(Boolean)
    : stripRawLatex(rawSol)
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
  const formulaHint = item.formulaHint ? stripRawLatex(item.formulaHint) : '';
  const isMatrix = item.questionType === 'matrix_tf' || item.question_type === 'true_false_table';
  const stmts = isMatrix && Array.isArray(item.statements) ? item.statements : [];

  return (
    <View style={styles.solWrap}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={[
          styles.solToggleBtn,
          {
            backgroundColor: open
              ? isDark
                ? 'rgba(52,211,153,0.18)'
                : '#E8F6F0'
              : isDark
                ? 'rgba(148,163,184,0.12)'
                : '#EEF3F1',
            borderColor: open ? (isDark ? '#34D399' : '#047857') : theme?.border || '#DDE5E1',
          },
        ]}
      >
        <Ionicons
          name={open ? 'eye-off-outline' : 'bulb-outline'}
          size={16}
          color={open ? (isDark ? '#34D399' : '#047857') : isDark ? '#EEF4F1' : '#0F1B17'}
        />
        <Text
          style={[
            styles.solToggleText,
            { color: open ? (isDark ? '#6EE7B7' : '#047857') : theme?.text || '#0F1B17' },
          ]}
        >
          {open ? t('common.hideSolution') : t('common.showSolution')}
        </Text>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={open ? (isDark ? '#34D399' : '#047857') : theme?.muted || '#576B63'}
        />
      </Pressable>

      {open ? (
        <View
          style={[
            styles.solBox,
            {
              backgroundColor: isDark ? '#111B18' : '#F8FBFA',
              borderColor: isDark ? 'rgba(52,211,153,0.34)' : '#B5DFCD',
            },
          ]}
        >
          <Text style={[styles.solHeading, { color: isDark ? '#34D399' : '#047857', fontSize: fs(13.5) }]}>
            {t('common.solutionHeading')}
          </Text>
          {formulaHint ? (
            <View
              style={[
                styles.formulaBadge,
                {
                  backgroundColor: isDark ? 'rgba(56,189,248,0.14)' : '#EEF7FC',
                  borderColor: isDark ? 'rgba(56,189,248,0.3)' : '#BAE0F5',
                },
              ]}
            >
              <Text style={[styles.formulaText, { color: isDark ? '#7DD3FC' : '#0284C7', fontSize: fs(12.5) }]}>
                {t('common.formulaHintLabel')}: {formulaHint}
              </Text>
            </View>
          ) : null}

          {Array.isArray(item?.correctIndices) && item.correctIndices.length > 0 ? (
            <View
              style={[
                styles.formulaBadge,
                {
                  backgroundColor: isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5',
                  borderColor: isDark ? 'rgba(52,211,153,0.34)' : '#A7F3D0',
                  marginBottom: 8,
                },
              ]}
            >
              <Text style={[styles.formulaText, { color: isDark ? '#6EE7B7' : '#047857', fontSize: fs(12.5) }]}>
                {`${t('common.answerKeyLabel')}: ${item.correctIndices.map((k) => LETTERS[Number(k)] || Number(k) + 1).join(', ')}`}
              </Text>
            </View>
          ) : null}

          {stmts.length ? (
            <View style={{ gap: 5, marginBottom: cleanSteps.length ? 8 : 0 }}>
              {stmts.map((st, idx) => {
                const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
                return (
                  <Text key={idx} style={[styles.solBody, { color: theme?.text || '#0F1B17', fontSize: fs(13) }]}>
                    <Text style={{ fontWeight: '800', color: expected ? '#047857' : '#DC2626' }}>
                      ({idx + 1}) {expected ? t('common.trueLabel') : t('common.falseLabel')}:{' '}
                    </Text>
                    {st.explanation ? stripRawLatex(st.explanation) : stripRawLatex(st.text)}
                  </Text>
                );
              })}
            </View>
          ) : null}

          {cleanSteps.length && !(stmts.length && item?._tfShuffled) ? (
            <View style={{ gap: 6 }}>
              {cleanSteps.map((step, i) => (
                <Text key={i} style={[styles.solBody, { color: theme?.text || '#0F1B17', fontSize: fs(13) }]}>
                  {step}
                </Text>
              ))}
            </View>
          ) : !stmts.length ? (
            <Text style={[styles.solBody, { color: theme?.muted || '#576B63', fontSize: fs(13) }]}>
              {tr('Tinjau kembali konsep dan hubungan variabel ekonomi pada soal di atas.')}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Tactile 3D Option Card (Reanimated 60 FPS).
 * - Press physics: borderBottomWidth 4 -> 1, translateY 0 -> 3 (~85 ms).
 * - Wrong feedback: horizontal micro-shake (-8 -> 8 -> -5 -> 5 -> 0 in 280 ms).
 * - Correct feedback: cheerful pop scale (0.82 -> 1.18 -> 1.0 softened).
 */
function TactileOptionCard({
  disabled,
  onPress,
  optionHaptic = 'light',
  borderColor,
  bottomEdgeColor,
  backgroundColor,
  feedbackState = 'idle', // 'idle' | 'correct' | 'wrong'
  children,
}) {
  const { reduceMotion } = useUiRuntime();
  const shakeX = useSharedValue(0);
  const popScale = useSharedValue(1);
  const prevFeedbackRef = useRef('idle');

  const { onPressIn, onPressOut, animatedStyle: press3DStyle } = useTactilePress3D({
    disabled,
    enabled3D: true,
    reduceMotion,
    restDepth: 4,
    pressedDepth: 1,
  });

  useEffect(() => {
    if (feedbackState !== prevFeedbackRef.current) {
      if (feedbackState === 'wrong') {
        triggerWrongShake(shakeX, reduceMotion);
      } else if (feedbackState === 'correct') {
        triggerComboPop(popScale, reduceMotion);
      } else {
        shakeX.value = 0;
        popScale.value = 1;
      }
      prevFeedbackRef.current = feedbackState;
    }
  }, [feedbackState, popScale, reduceMotion, shakeX]);

  const feedbackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: popScale.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    onPressIn();
    if (optionHaptic && optionHaptic !== 'none') {
      triggerHaptic(optionHaptic);
    }
  };

  return (
    <Animated.View style={feedbackStyle}>
      <Animated.View
        style={[
          styles.optCard3DShell,
          {
            borderColor,
            borderBottomColor: bottomEdgeColor || borderColor,
            backgroundColor,
          },
          press3DStyle,
        ]}
      >
        <Pressable
          disabled={disabled}
          onPressIn={handlePressIn}
          onPressOut={onPressOut}
          onPress={() => !disabled && onPress?.()}
          style={({ pressed }) => [
            styles.optCardInner,
            reduceMotion && pressed && !disabled ? { opacity: 0.9 } : null,
          ]}
        >
          {children}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

export default function QuestionInteractionPanel({
  item,
  answer,
  onChangeAnswer,
  checked = false,
  evaluation = null,
  mode = 'latihan',
  optionHaptic = 'light',
}) {
  const { theme, isDark, fs, t } = useTheme();
  const colors = {
    card: isDark ? '#172520' : '#FFFFFF',
    surface: isDark ? '#172520' : '#FFFFFF',
    border: theme?.border || (isDark ? '#23342E' : '#DDE5E1'),
    edge: theme?.secondaryEdge || (isDark ? '#23342E' : '#C3D0CA'),
    text: theme?.text || (isDark ? '#EEF4F1' : '#0F1B17'),
    textMuted: theme?.muted || (isDark ? '#8BA097' : '#576B63'),
  };
  if (!item) return null;

  const isMultiItem =
    item.questionType === 'multi_select' ||
    item.question_type === 'multi_select' ||
    item.question_type === 'pgk' ||
    item.question_type === 'multiple_select' ||
    (Array.isArray(item.correctIndices) && item.correctIndices.length > 0) ||
    (Array.isArray(item.correctAnswers) && item.correctAnswers.length > 0);
  const qType =
    item.questionType === 'matrix_tf' || item.question_type === 'true_false_table'
      ? 'true_false_table'
      : isMultiItem
        ? 'multi_select'
        : item.question_type || 'mcq';
  const isLockedBlank = mode === 'locked_unanswered';
  const isEvalVisible = !isLockedBlank && Boolean(checked && (mode === 'latihan' || mode === 'review'));

  // 1. MATRIKS BENAR / SALAH
  if (qType === 'true_false_table') {
    const stmts = Array.isArray(item.statements) ? item.statements : [];
    const arr = Array.isArray(answer) ? answer : [];
    const filled = arr.filter((v) => typeof v === 'boolean').length;
    const rowResults = evaluation?.rowResults || [];

    const setRow = (idx, boolVal) => {
      if (isEvalVisible || isLockedBlank || !onChangeAnswer) return;
      if (optionHaptic && optionHaptic !== 'none') triggerHaptic('selection');
      const next = stmts.map((_, i) =>
        i === idx
          ? arr[i] === boolVal
            ? null
            : boolVal
          : typeof arr[i] === 'boolean'
            ? arr[i]
            : null
      );
      onChangeAnswer(next);
    };

    return (
      <View style={[styles.tfWrap, isLockedBlank && { opacity: 0.56 }]}>
        <View
          style={[
            styles.guideBar,
            {
              backgroundColor: isDark ? 'rgba(56,189,248,0.14)' : '#EEF7FC',
              borderColor: isDark ? 'rgba(56,189,248,0.3)' : '#BAE0F5',
            },
          ]}
        >
          <Text style={[styles.guideText, { color: isDark ? '#7DD3FC' : '#0284C7' }]}>
            {t('qb.tfTableHeading')} · {t('qb.tfTableGuide', { filled, total: stmts.length })}
          </Text>
        </View>

        <View style={[styles.tfTableBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <View
            style={[
              styles.tfHeader,
              { backgroundColor: isDark ? '#1C2B26' : '#EEF3F1', borderBottomColor: colors.border },
            ]}
          >
            <Text style={[styles.tfHeadCell, { flex: 1, color: colors.text }]}>{t('common.statement')}</Text>
            <Text style={[styles.tfHeadCell, { width: 64, textAlign: 'center', color: colors.text }]}>
              {t('common.trueLabel')}
            </Text>
            <Text style={[styles.tfHeadCell, { width: 64, textAlign: 'center', color: colors.text }]}>
              {t('common.falseLabel')}
            </Text>
          </View>

          {stmts.map((st, idx) => {
            const val = typeof arr[idx] === 'boolean' ? arr[idx] : null;
            const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
            const rr = rowResults[idx];
            const rowOk = rr ? rr.isCorrect : val === expected;

            const cellState = (colBool) => {
              if (isLockedBlank) {
                return { bg: 'transparent', dotBorder: colors.border, dotFill: null, mark: null };
              }
              const isPicked = val === colBool;
              const isKey = expected === colBool;
              if (!isEvalVisible) {
                return {
                  bg: isPicked ? (isDark ? 'rgba(99,102,241,0.20)' : '#EEF2FF') : 'transparent',
                  dotBorder: isPicked ? (isDark ? '#818CF8' : '#4F46E5') : colors.textMuted,
                  dotFill: isPicked ? (isDark ? '#818CF8' : '#4F46E5') : null,
                  mark: null,
                };
              }
              if (isKey) {
                return {
                  bg: isDark ? 'rgba(52,211,153,0.24)' : '#DCFCE7',
                  dotBorder: '#047857',
                  dotFill: isPicked ? '#047857' : null,
                  mark: '✓',
                  markColor: isDark ? '#6EE7B7' : '#047857',
                };
              }
              if (isPicked && !isKey) {
                return {
                  bg: isDark ? 'rgba(248,113,113,0.24)' : '#FEE2E2',
                  dotBorder: '#DC2626',
                  dotFill: '#DC2626',
                  mark: '×',
                  markColor: isDark ? '#FCA5A5' : '#DC2626',
                };
              }
              return { bg: 'transparent', dotBorder: colors.border, dotFill: null, mark: null };
            };

            const benState = cellState(true);
            const salState = cellState(false);

            return (
              <View key={idx} style={[styles.tfMatrixRow, { borderBottomColor: colors.border }]}>
                <View style={styles.tfMatrixTop}>
                  <View style={styles.tfStmtCol}>
                    <Text style={[styles.tfStmtText, { color: colors.text, fontSize: fs(13.5) }]}>
                      <Text style={{ fontWeight: '800', color: colors.textMuted }}>{idx + 1}. </Text>
                      {stripRawLatex(st.text)}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => setRow(idx, true)}
                    disabled={isEvalVisible || isLockedBlank}
                    style={[
                      styles.tfRadioCell,
                      { borderLeftColor: colors.border, backgroundColor: benState.bg },
                    ]}
                    accessibilityLabel={`Pernyataan ${idx + 1} Benar`}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: benState.dotBorder }]}>
                      {benState.dotFill ? (
                        <View style={[styles.tfRadioFill, { backgroundColor: benState.dotFill }]} />
                      ) : null}
                    </View>
                    {benState.mark ? (
                      <Text style={[styles.tfCellMark, { color: benState.markColor }]}>{benState.mark}</Text>
                    ) : null}
                  </Pressable>

                  <Pressable
                    onPress={() => setRow(idx, false)}
                    disabled={isEvalVisible || isLockedBlank}
                    style={[
                      styles.tfRadioCell,
                      { borderLeftColor: colors.border, backgroundColor: salState.bg },
                    ]}
                    accessibilityLabel={`Pernyataan ${idx + 1} Salah`}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: salState.dotBorder }]}>
                      {salState.dotFill ? (
                        <View style={[styles.tfRadioFill, { backgroundColor: salState.dotFill }]} />
                      ) : null}
                    </View>
                    {salState.mark ? (
                      <Text style={[styles.tfCellMark, { color: salState.markColor }]}>{salState.mark}</Text>
                    ) : null}
                  </Pressable>
                </View>

                {isEvalVisible ? (
                  <View
                    style={[
                      styles.tfMatrixFoot,
                      {
                        backgroundColor: rowOk
                          ? isDark
                            ? 'rgba(52,211,153,0.1)'
                            : '#F0FDF4'
                          : isDark
                            ? 'rgba(248,113,113,0.1)'
                            : '#FEF2F2',
                      },
                    ]}
                  >
                    <Text style={[styles.tfEvalBadge, { color: rowOk ? '#047857' : '#DC2626' }]}>
                      {rowOk
                        ? `✓ ${t('qb.correctRowMark')}`
                        : `× ${t('qb.wrongRowMark')} · ${t('common.answerKeyLabel')}: ${expected ? t('common.trueLabel') : t('common.falseLabel')}`}
                    </Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {isEvalVisible && evaluation?.summary ? (
          <View
            style={[
              styles.summaryBanner,
              {
                backgroundColor: evaluation.isCorrect
                  ? isDark
                    ? 'rgba(52,211,153,0.16)'
                    : '#E8F6F0'
                  : isDark
                    ? 'rgba(251,191,36,0.16)'
                    : '#FEF7E6',
                borderColor: evaluation.isCorrect ? '#047857' : '#F59E0B',
              },
            ]}
          >
            <Text
              style={[
                styles.summaryText,
                {
                  color: evaluation.isCorrect
                    ? isDark
                      ? '#6EE7B7'
                      : '#065F46'
                    : isDark
                      ? '#FDE68A'
                      : '#92400E',
                },
              ]}
            >
              {evaluation.summary}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  // 2. PILIHAN GANDA KOMPLEKS (MULTI-SELECT)
  if (qType === 'multi_select') {
    const opts = Array.isArray(item.opts) ? item.opts : Array.isArray(item.options) ? item.options : [];
    const pickedArr = Array.isArray(answer) ? answer.map(Number) : [];
    const pickedSet = new Set(pickedArr);
    const rawExpectedKeys = Array.isArray(item.correctIndices)
      ? item.correctIndices
      : Array.isArray(item.correctAnswers)
        ? item.correctAnswers
        : [];
    const expectedKeys = Array.from(new Set(rawExpectedKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
    const expectedSet = new Set(expectedKeys);
    const targetCount = expectedKeys.length;
    const guideCounter = targetCount > 0
      ? `Pilih ${targetCount} jawaban (${pickedSet.size}/${targetCount} dipilih)`
      : t('qb.multiSelectGuide', { count: pickedSet.size });

    const toggleOpt = (oi) => {
      if (isEvalVisible || !onChangeAnswer) return;
      const next = new Set(pickedSet);
      if (next.has(oi)) next.delete(oi);
      else next.add(oi);
      onChangeAnswer(Array.from(next).sort((a, b) => a - b));
    };

    return (
      <View style={[styles.optStack, isLockedBlank && { opacity: 0.56 }]}>
        <View
          style={[
            styles.guideBar,
            {
              backgroundColor: isDark ? 'rgba(56,189,248,0.14)' : '#EEF7FC',
              borderColor: isDark ? 'rgba(56,189,248,0.32)' : '#BAE0F5',
            },
          ]}
        >
          <Text style={[styles.guideText, { color: isDark ? '#7DD3FC' : '#0284C7' }]}>
            {t('qb.multiSelectHeading')} — {guideCounter}
          </Text>
        </View>

        {opts.map((optText, oi) => {
          const isPicked = pickedSet.has(oi);
          const isKey = expectedSet.has(oi);
          let borderCol = colors.border;
          let edgeCol = colors.edge;
          let bgCol = colors.surface;
          let statusLabel = '';
          let statusCol = '#047857';
          let fbState = 'idle';

          if (!isLockedBlank && isEvalVisible) {
            if (isPicked && isKey) {
              borderCol = isDark ? '#34D399' : '#047857';
              edgeCol = '#065F46';
              bgCol = isDark ? 'rgba(52,211,153,0.18)' : '#E8F6F0';
              statusLabel = `✓ ${t('qb.correctRowMark')}`;
              statusCol = isDark ? '#6EE7B7' : '#047857';
              fbState = 'correct';
            } else if (isPicked && !isKey) {
              borderCol = isDark ? '#F87171' : '#DC2626';
              edgeCol = '#991B1B';
              bgCol = isDark ? 'rgba(248,113,113,0.18)' : '#FEF2F2';
              statusLabel = `× ${t('qb.wrongRowMark')}`;
              statusCol = isDark ? '#FCA5A5' : '#DC2626';
              fbState = 'wrong';
            } else if (!isPicked && isKey) {
              borderCol = isDark ? '#34D399' : '#10B981';
              edgeCol = '#047857';
              bgCol = isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5';
              statusLabel = `✓ ${t('common.answerKeyLabel')}`;
              statusCol = isDark ? '#6EE7B7' : '#047857';
            }
          } else if (!isLockedBlank && isPicked) {
            borderCol = isDark ? '#818CF8' : '#4F46E5';
            edgeCol = isDark ? '#4338CA' : '#3730A3';
            bgCol = isDark ? 'rgba(99,102,241,0.18)' : '#EEF2FF';
          }

          const letterBg =
            !isLockedBlank && isEvalVisible && isKey
              ? '#10B981'
              : !isLockedBlank && isEvalVisible && isPicked && !isKey
                ? '#DC2626'
                : !isLockedBlank && isPicked
                  ? isDark
                    ? '#6366F1'
                    : '#4F46E5'
                  : isDark
                    ? 'rgba(148,163,184,0.14)'
                    : '#F1F5F3';
          const letterColor =
            !isLockedBlank && ((isEvalVisible && (isKey || isPicked)) || (!isEvalVisible && isPicked))
              ? '#FFFFFF'
              : colors.text;
          const checkActiveBg =
            isEvalVisible && isKey
              ? isDark
                ? '#34D399'
                : '#047857'
              : isEvalVisible && isPicked && !isKey
                ? '#DC2626'
                : isDark
                  ? '#6366F1'
                  : '#4F46E5';

          return (
            <TactileOptionCard
              key={oi}
              onPress={() => toggleOpt(oi)}
              disabled={isEvalVisible || isLockedBlank}
              optionHaptic={optionHaptic}
              borderColor={borderCol}
              bottomEdgeColor={edgeCol}
              backgroundColor={bgCol}
              feedbackState={fbState}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: !isLockedBlank && isPicked ? checkActiveBg : colors.textMuted,
                    backgroundColor: !isLockedBlank && isPicked ? checkActiveBg : 'transparent',
                  },
                ]}
              >
                {!isLockedBlank && isPicked ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : null}
              </View>
              <View style={[styles.letterBadge, { backgroundColor: letterBg }]}>
                <Text style={[styles.letterText, { color: letterColor }]}>{LETTERS[oi] || oi + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optText, { color: colors.text, fontSize: fs(14) }]}>
                  {stripRawLatex(optText)}
                </Text>
                {statusLabel ? (
                  <Text style={[styles.multiTag, { color: statusCol }]}>{statusLabel}</Text>
                ) : null}
              </View>
            </TactileOptionCard>
          );
        })}

        {isEvalVisible && evaluation?.summary ? (
          <View
            style={[
              styles.summaryBanner,
              {
                backgroundColor: evaluation.isCorrect
                  ? isDark
                    ? 'rgba(52,211,153,0.16)'
                    : '#E8F6F0'
                  : isDark
                    ? 'rgba(251,191,36,0.16)'
                    : '#FEF7E6',
                borderColor: evaluation.isCorrect ? '#047857' : '#F59E0B',
              },
            ]}
          >
            <Text
              style={[
                styles.summaryText,
                {
                  color: evaluation.isCorrect
                    ? isDark
                      ? '#6EE7B7'
                      : '#065F46'
                    : isDark
                      ? '#FDE68A'
                      : '#92400E',
                },
              ]}
            >
              {evaluation.summary}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  // 3. PILIHAN GANDA A–E (TACTILE 3D CARDS)
  const opts = Array.isArray(item.opts) ? item.opts : Array.isArray(item.options) ? item.options : [];
  const correctIdx = Number(item.answerIndex !== undefined ? item.answerIndex : item.correctIndex);
  const sel =
    answer !== null &&
    answer !== undefined &&
    answer !== '' &&
    !Array.isArray(answer) &&
    typeof answer !== 'object' &&
    typeof answer !== 'boolean' &&
    !Number.isNaN(Number(answer)) &&
    Number(answer) >= 0
      ? Number(answer)
      : null;
  const isCE = qType === 'cause_effect' || item.type === 'sebab_akibat';

  return (
    <View style={[styles.optStack, isLockedBlank && { opacity: 0.56 }]}>
      {isCE ? (
        <View
          style={[
            styles.guideBar,
            {
              backgroundColor: isDark ? 'rgba(251,191,36,0.14)' : '#FEF7E6',
              borderColor: isDark ? 'rgba(251,191,36,0.32)' : '#F5D999',
            },
          ]}
        >
          <Text style={[styles.guideText, { color: isDark ? '#FCD34D' : '#B45309' }]}>
            {t('qb.causeEffectHeading')}
          </Text>
        </View>
      ) : null}

      {opts.map((optText, oi) => {
        const isCorrectKey = oi === correctIdx;
        const isPicked = sel === oi;
        let borderCol = colors.border;
        let edgeCol = colors.edge;
        let bgCol = colors.surface;
        let badgeBg = isDark ? '#23342E' : '#EEF3F1';
        let badgeFg = colors.text;
        let markSymbol = '';
        let markColor = colors.textMuted;
        let fbState = 'idle';

        if (isLockedBlank) {
          badgeBg = isDark ? '#1C2B26' : '#E8F0EC';
          badgeFg = colors.textMuted;
        } else if (isEvalVisible) {
          if (isCorrectKey) {
            borderCol = isDark ? '#34D399' : '#047857';
            edgeCol = '#065F46';
            bgCol = isDark ? 'rgba(52,211,153,0.18)' : '#E8F6F0';
            badgeBg = isDark ? '#34D399' : '#047857';
            badgeFg = isDark ? '#04261B' : '#FFFFFF';
            markSymbol = '✓';
            markColor = isDark ? '#34D399' : '#047857';
            if (isPicked) fbState = 'correct';
          } else if (isPicked) {
            borderCol = isDark ? '#F87171' : '#DC2626';
            edgeCol = '#991B1B';
            bgCol = isDark ? 'rgba(248,113,113,0.18)' : '#FEF2F2';
            badgeBg = isDark ? '#F87171' : '#DC2626';
            badgeFg = '#FFFFFF';
            markSymbol = '×';
            markColor = isDark ? '#FCA5A5' : '#DC2626';
            fbState = 'wrong';
          }
        } else if (isPicked) {
          borderCol = isDark ? '#818CF8' : '#4F46E5';
          edgeCol = isDark ? '#4338CA' : '#3730A3';
          bgCol = isDark ? 'rgba(99,102,241,0.18)' : '#EEF2FF';
          badgeBg = isDark ? '#6366F1' : '#4F46E5';
          badgeFg = '#FFFFFF';
        }

        return (
          <TactileOptionCard
            key={oi}
            onPress={() => !isEvalVisible && !isLockedBlank && onChangeAnswer && onChangeAnswer(isPicked ? null : oi)}
            disabled={isEvalVisible || isLockedBlank}
            optionHaptic={optionHaptic}
            borderColor={borderCol}
            bottomEdgeColor={edgeCol}
            backgroundColor={bgCol}
            feedbackState={fbState}
          >
            <View style={[styles.letterBadge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.letterText, { color: badgeFg }]}>
                {LETTERS[oi] || String.fromCharCode(65 + oi)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optText, { color: colors.text, fontSize: fs(14) }]}>
                {stripRawLatex(optText)}
              </Text>
              {isEvalVisible && (isPicked || isCorrectKey) ? (
                <Text
                  style={[
                    styles.pickTag,
                    { color: isCorrectKey ? (isDark ? '#6EE7B7' : '#047857') : isDark ? '#FCA5A5' : '#DC2626' },
                  ]}
                >
                  {isPicked && isCorrectKey
                    ? t('qb.yourChoiceCorrect')
                    : isCorrectKey
                      ? t('common.answerKeyLabel')
                      : t('qb.yourChoiceWrong')}
                </Text>
              ) : null}
            </View>
            {isEvalVisible && markSymbol ? (
              isPicked && isCorrectKey && mode === 'latihan' ? (
                <LottieEffect
                  name="check-pop"
                  size={28}
                  loop={false}
                  fallback={
                    <View
                      style={[
                        styles.goMarkCircle,
                        {
                          backgroundColor: isDark ? 'rgba(52,211,153,0.22)' : '#DCFCE7',
                        },
                      ]}
                    >
                      <Text style={[styles.goMarkText, { color: markColor }]}>{markSymbol}</Text>
                    </View>
                  }
                />
              ) : (
                <View
                  style={[
                    styles.goMarkCircle,
                    {
                      backgroundColor: isCorrectKey
                        ? isDark
                          ? 'rgba(52,211,153,0.22)'
                          : '#DCFCE7'
                        : isPicked
                          ? isDark
                            ? 'rgba(248,113,113,0.22)'
                            : '#FEE2E2'
                          : 'transparent',
                    },
                  ]}
                >
                  <Text style={[styles.goMarkText, { color: markColor }]}>{markSymbol}</Text>
                </View>
              )
            ) : null}
          </TactileOptionCard>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tierPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  tierPillText: { fontSize: 10, fontWeight: '800' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  mediaBadge: { paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: 6 },
  mediaBadgeText: { fontSize: 10.5, fontWeight: '800' },
  sourceBar: {
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginBottom: 12,
    gap: 8,
  },
  sourceLeft: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  sourceText: { flex: 1, fontSize: 12, lineHeight: 17 },
  extBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginLeft: 22,
  },
  extBtnText: { fontSize: 11.5, fontWeight: '800' },
  guideBar: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  guideText: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  tfWrap: { gap: 8 },
  tfTableBox: { borderRadius: 16, borderWidth: 1.5, overflow: 'hidden' },
  tfHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1 },
  tfHeadCell: { fontSize: 11.5, fontWeight: '800' },
  tfMatrixRow: { borderBottomWidth: 1 },
  tfMatrixTop: { flexDirection: 'row', alignItems: 'stretch' },
  tfStmtCol: { flex: 1, paddingHorizontal: 11, paddingVertical: 11, justifyContent: 'center' },
  tfStmtText: { lineHeight: 20, fontWeight: '500' },
  tfRadioCell: {
    width: 64,
    borderLeftWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
  },
  tfRadioDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tfRadioFill: { width: 10, height: 10, borderRadius: 5 },
  tfCellMark: { fontSize: 13, fontWeight: '900' },
  tfMatrixFoot: { paddingHorizontal: 10, paddingVertical: 5 },
  tfEvalBadge: { fontSize: 11, fontWeight: '800' },
  optStack: { gap: 10 },
  optCard3DShell: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    overflow: 'hidden',
  },
  optCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 54,
  },
  letterBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letterText: { fontSize: 14, fontWeight: '800' },
  goMarkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goMarkText: { fontSize: 15, fontWeight: '900' },
  pickTag: { fontSize: 11.5, fontWeight: '800', marginTop: 4 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optText: { lineHeight: 21, fontWeight: '600' },
  multiTag: { fontSize: 11.5, fontWeight: '800', marginTop: 4 },
  summaryBanner: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 4,
  },
  summaryText: { fontSize: 12.5, fontWeight: '700', lineHeight: 18 },
  solWrap: { marginTop: 10, gap: 8 },
  solToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  solToggleText: { fontSize: 13, fontWeight: '800' },
  solBox: {
    borderRadius: 14,
    borderWidth: 1.2,
    padding: 13,
    gap: 7,
  },
  solHeading: { fontWeight: '900', letterSpacing: 0.2 },
  formulaBadge: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  formulaText: { fontWeight: '700', lineHeight: 18 },
  solBody: { lineHeight: 21 },
});
