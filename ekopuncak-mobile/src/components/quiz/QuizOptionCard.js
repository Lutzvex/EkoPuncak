// QuizOptionCard & QuizOptionsSection: Unified Tactile 3D Option Cards for ALL 4 Question Types.
// Supports: PG (A-E), Sebab-Akibat (cause_effect), Multi-Select (multi_select), and Matriks B/S (matrix_tf).
// Specs from ekopuncak-mobile/DESIGN-expo.md:
// - minHeight 54dp, radius 16dp, solid 3dp bottom lip, explicit icon + color status (WCAG AA >= 4.5:1).
// - Reanimated 60 FPS: 280ms horizontal micro-shake (-8 -> +8 -> -5 -> +5 -> 0) on wrong pick,
//   soft pop on correct pick, instant static feedback when reduceMotion is active.

import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { MIN_TOUCH_TARGET, radius, spacing, typography } from '../../theme/tokens';
import {
  triggerComboPop,
  triggerWrongShake,
  useTactilePress3D,
} from '../../utils/motion-presets';
import { stripRawLatex } from '../../utils/question-text-cleaner';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function getOptionLabel(opt) {
  if (opt && typeof opt === 'object') {
    return stripRawLatex(opt.text || opt.label || '');
  }
  return stripRawLatex(opt || '');
}

/**
 * Single Tactile Option Card (A-E for PG, Sebab-Akibat, and Multi-Select).
 * visualState: 'idle' | 'selected' | 'correct' | 'correctKey' | 'wrong'
 */
export default function QuizOptionCard({
  letter = 'A',
  label = '',
  visualState = 'idle',
  statusTag = '',
  multiSelect = false,
  checked = false,
  disabled = false,
  hapticsEnabled = true,
  onPress,
}) {
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const shakeX = useSharedValue(0);
  const popScale = useSharedValue(1);
  const prevVisualRef = useRef('idle');

  const { onPressIn, onPressOut, animatedStyle: press3DStyle } = useTactilePress3D({
    disabled,
    enabled3D: !disabled,
    reduceMotion: effectiveReduceMotion,
    restDepth: 3,
    pressedDepth: 1,
  });

  useEffect(() => {
    if (visualState !== prevVisualRef.current) {
      if (visualState === 'wrong') {
        triggerWrongShake(shakeX, effectiveReduceMotion);
      } else if (visualState === 'correct') {
        triggerComboPop(popScale, effectiveReduceMotion);
      } else {
        cancelAnimation(shakeX);
        cancelAnimation(popScale);
        shakeX.value = 0;
        popScale.value = 1;
      }
      prevVisualRef.current = visualState;
    }
    return () => {
      cancelAnimation(shakeX);
      cancelAnimation(popScale);
    };
  }, [effectiveReduceMotion, popScale, shakeX, visualState]);

  const feedbackAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: popScale.value }],
  }));

  // Resolve WCAG AA verified palette per state
  let bg = theme.surface;
  let border = theme.border;
  let lip = theme.cardLip;
  let badgeBg = isDark ? theme.surfaceElevated : theme.bgSoft;
  let badgeFg = theme.text;
  let statusColor = theme.muted;
  let trailingIcon = null;
  let trailingColor = theme.muted;

  if (visualState === 'selected') {
    bg = isDark ? '#172B1C' : theme.forestSoft;
    border = theme.ctaPrimary;
    lip = theme.ctaPrimaryLip;
    badgeBg = theme.ctaPrimary;
    badgeFg = theme.ctaPrimaryInk;
  } else if (visualState === 'correct' || visualState === 'correctKey') {
    bg = isDark ? '#172B1C' : theme.forestSoft;
    border = isDark ? theme.ctaPrimary : theme.pineFill;
    lip = isDark ? theme.ctaPrimaryLip : theme.pineLip;
    badgeBg = isDark ? theme.ctaPrimary : theme.pineFill;
    badgeFg = isDark ? theme.ctaPrimaryInk : theme.heroText;
    statusColor = isDark ? theme.accentLime : theme.forestInkSoft;
    trailingIcon = 'checkmark-circle';
    trailingColor = isDark ? theme.ctaPrimary : theme.pineFill;
  } else if (visualState === 'wrong') {
    bg = isDark ? '#2B1517' : theme.dangerSoft;
    border = isDark ? theme.danger : theme.dangerSolid;
    lip = theme.coralEdge;
    badgeBg = theme.dangerSolid;
    badgeFg = theme.onDanger;
    statusColor = isDark ? '#FCA5A5' : theme.danger;
    trailingIcon = 'close-circle';
    trailingColor = isDark ? theme.danger : theme.dangerSolid;
  }

  const isSelectedOrChecked =
    visualState === 'selected' || visualState === 'correct' || visualState === 'wrong';

  const handlePress = () => {
    if (disabled) return;
    if (hapticsEnabled) {
      triggerHaptic('selection');
    }
    onPress?.();
  };

  return (
    <Animated.View style={feedbackAnimStyle}>
      <Animated.View
        style={[
          styles.optionShell,
          {
            backgroundColor: bg,
            borderColor: border,
            borderBottomColor: disabled ? border : lip,
            borderBottomWidth: disabled ? 2 : 3,
          },
          !disabled && press3DStyle,
        ]}
      >
        <Pressable
          disabled={disabled}
          onPressIn={onPressIn}
          onPressOut={onPressOut}
          onPress={handlePress}
          accessibilityRole={multiSelect ? 'checkbox' : 'radio'}
          accessibilityState={{
            disabled,
            selected: !multiSelect ? isSelectedOrChecked : undefined,
            checked: multiSelect ? isSelectedOrChecked : undefined,
          }}
          accessibilityLabel={`Opsi ${letter}: ${label}${statusTag ? `, ${statusTag}` : ''}`}
          style={({ pressed }) => [
            styles.optionInner,
            effectiveReduceMotion && pressed && !disabled && { opacity: 0.88 },
          ]}
        >
          {multiSelect ? (
            <View
              style={[
                styles.checkbox,
                {
                  borderColor: isSelectedOrChecked ? border : theme.muted,
                  backgroundColor: isSelectedOrChecked ? badgeBg : 'transparent',
                },
              ]}
            >
              {isSelectedOrChecked ? (
                <Ionicons name="checkmark" size={14} color={badgeFg} />
              ) : null}
            </View>
          ) : null}

          <View style={[styles.letterBadge, { backgroundColor: badgeBg }]}>
            <Text style={[styles.letterTxt, { color: badgeFg }]}>{letter}</Text>
          </View>

          <View style={styles.textCol}>
            <Text style={[typography.body, styles.optionTxt, { color: theme.text }]}>
              {label}
            </Text>
            {checked && statusTag ? (
              <Text style={[styles.statusTagTxt, { color: statusColor }]}>{statusTag}</Text>
            ) : null}
          </View>

          {checked && trailingIcon ? (
            <Ionicons name={trailingIcon} size={22} color={trailingColor} />
          ) : null}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Single Matrix Row with 280ms wrong micro-shake and 44dp+ B/S tactile toggle pills.
 */
function MatrixStatementRow({
  statement,
  rowIndex,
  pickedBool,
  checked,
  rowEval,
  hapticsEnabled,
  onPick,
}) {
  const { t } = useTheme();
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);

  const expected = typeof statement.answer === 'boolean' ? statement.answer : Boolean(statement.isTrue);
  const rowOk = rowEval ? Boolean(rowEval.isCorrect) : pickedBool === expected;

  const shakeX = useSharedValue(0);
  const prevCheckedRef = useRef(false);

  useEffect(() => {
    if (checked && !prevCheckedRef.current && !rowOk) {
      triggerWrongShake(shakeX, effectiveReduceMotion);
    } else if (!checked) {
      cancelAnimation(shakeX);
      shakeX.value = 0;
    }
    prevCheckedRef.current = checked;
    return () => cancelAnimation(shakeX);
  }, [checked, effectiveReduceMotion, rowOk, shakeX]);

  const rowAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const resolvePillStyle = (colBool) => {
    const isPicked = pickedBool === colBool;
    const isKey = expected === colBool;

    if (!checked) {
      if (isPicked) {
        return {
          bg: theme.ctaPrimary,
          border: theme.ctaPrimary,
          lip: theme.ctaPrimaryLip,
          fg: theme.ctaPrimaryInk,
          icon: null,
        };
      }
      return {
        bg: theme.bgSoft,
        border: theme.border,
        lip: theme.cardLip,
        fg: theme.textSecondary,
        icon: null,
      };
    }

    if (isKey) {
      return {
        bg: isDark ? '#172B1C' : theme.forestSoft,
        border: isDark ? theme.ctaPrimary : theme.pineFill,
        lip: isDark ? theme.ctaPrimaryLip : theme.pineLip,
        fg: isDark ? theme.accentLime : theme.forestInkSoft,
        icon: 'checkmark',
      };
    }
    if (isPicked && !isKey) {
      return {
        bg: isDark ? '#2B1517' : theme.dangerSoft,
        border: isDark ? theme.danger : theme.dangerSolid,
        lip: theme.coralEdge,
        fg: isDark ? '#FCA5A5' : theme.danger,
        icon: 'close',
      };
    }
    return {
      bg: theme.bgSoft,
      border: theme.borderSubtle,
      lip: theme.borderSubtle,
      fg: theme.muted,
      icon: null,
    };
  };

  const trueStyle = resolvePillStyle(true);
  const falseStyle = resolvePillStyle(false);

  const handleToggle = (val) => {
    if (checked) return;
    if (hapticsEnabled) triggerHaptic('selection');
    onPick(rowIndex, val);
  };

  return (
    <Animated.View
      style={[
        styles.matrixRowCard,
        {
          backgroundColor: theme.surface,
          borderColor: checked
            ? rowOk
              ? isDark
                ? theme.ctaPrimary
                : theme.pineFill
              : isDark
                ? theme.danger
                : theme.dangerSolid
            : theme.border,
          borderBottomColor: theme.cardLip,
        },
        rowAnimStyle,
      ]}
    >
      <Text style={[typography.bodySmall, styles.matrixStmtTxt, { color: theme.text }]}>
        <Text style={[styles.matrixIdxTxt, { color: theme.muted }]}>{`${rowIndex + 1}. `}</Text>
        {stripRawLatex(statement.text)}
      </Text>

      <View style={styles.matrixBtnRow}>
        {[
          { val: true, label: t('common.trueLabel') || 'Benar', st: trueStyle },
          { val: false, label: t('common.falseLabel') || 'Salah', st: falseStyle },
        ].map((btn) => (
          <Pressable
            key={String(btn.val)}
            disabled={checked}
            onPress={() => handleToggle(btn.val)}
            accessibilityRole="radio"
            accessibilityState={{ selected: pickedBool === btn.val, disabled: checked }}
            accessibilityLabel={`Pernyataan ${rowIndex + 1}: ${btn.label}`}
            style={({ pressed }) => [
              styles.matrixToggleBtn,
              {
                backgroundColor: btn.st.bg,
                borderColor: btn.st.border,
                borderBottomColor: checked ? btn.st.border : btn.st.lip,
                borderBottomWidth: checked ? 1.5 : 3,
                opacity: pressed && !checked ? 0.85 : 1,
              },
            ]}
          >
            {btn.st.icon ? <Ionicons name={btn.st.icon} size={15} color={btn.st.fg} /> : null}
            <Text style={[styles.matrixBtnTxt, { color: btn.st.fg }]}>{btn.label}</Text>
          </Pressable>
        ))}
      </View>

      {checked ? (
        <View
          style={[
            styles.matrixEvalFoot,
            {
              backgroundColor: rowOk
                ? isDark
                  ? '#172B1C'
                  : theme.forestSoft
                : isDark
                  ? '#2B1517'
                  : theme.dangerSoft,
            },
          ]}
        >
          <Ionicons
            name={rowOk ? 'checkmark-circle' : 'close-circle'}
            size={14}
            color={rowOk ? (isDark ? theme.accentLime : theme.forestInkSoft) : isDark ? '#FCA5A5' : theme.danger}
          />
          <Text
            style={[
              styles.matrixEvalTxt,
              {
                color: rowOk
                  ? isDark
                    ? theme.accentLime
                    : theme.forestInkSoft
                  : isDark
                    ? '#FCA5A5'
                    : theme.danger,
              },
            ]}
          >
            {rowOk
              ? t('qb.correctRowMark') || 'Tepat'
              : `${t('qb.wrongRowMark') || 'Keliru'} · Kunci: ${
                  expected ? t('common.trueLabel') || 'Benar' : t('common.falseLabel') || 'Salah'
                }`}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

/**
 * Orchestrates all 4 question types (PG, Sebab-Akibat, Multi-Select, Matriks B/S)
 * using consistent Playful Alpine tactile cards.
 */
export function QuizOptionsSection({
  question,
  options = [],
  isMatrix = false,
  isMulti = false,
  isCauseEffect = false,
  correctIndex = NaN,
  expectedMultiKeys = [],
  draftPick = null,
  matrixDraft = [],
  multiDraft = [],
  checked = false,
  evaluation = null,
  hapticsEnabled = true,
  onSelectPg,
  onChangeMatrix,
  onChangeMulti,
}) {
  const { t } = useTheme();
  const { theme, isDark } = useUiRuntime();

  // 1. MATRIKS BENAR / SALAH (matrix_tf)
  if (isMatrix) {
    const statements = Array.isArray(question?.statements) ? question.statements : [];
    const arr = Array.isArray(matrixDraft) ? matrixDraft : [];
    const filled = arr.filter((v) => typeof v === 'boolean').length;
    const rowResults = evaluation?.rowResults || [];

    const handlePickRow = (rowIdx, boolVal) => {
      if (checked || !onChangeMatrix) return;
      const next = statements.map((_, i) =>
        i === rowIdx
          ? arr[i] === boolVal
            ? null
            : boolVal
          : typeof arr[i] === 'boolean'
            ? arr[i]
            : null
      );
      onChangeMatrix(next);
    };

    return (
      <View style={styles.stack}>
        <View
          style={[
            styles.guideBanner,
            { backgroundColor: theme.o2SkySoft, borderColor: theme.o2SkyBorder },
          ]}
        >
          <Ionicons name="grid-outline" size={15} color={theme.o2SkyText} />
          <Text style={[styles.guideTxt, typography.tabularNums, { color: theme.o2SkyText }]}>
            {`${t('qb.tfTableHeading') || 'Matriks Benar / Salah'} · ${filled}/${statements.length} terisi`}
          </Text>
        </View>

        {statements.map((st, rowIdx) => (
          <MatrixStatementRow
            key={`mx-${rowIdx}`}
            statement={st}
            rowIndex={rowIdx}
            pickedBool={typeof arr[rowIdx] === 'boolean' ? arr[rowIdx] : null}
            checked={checked}
            rowEval={rowResults[rowIdx]}
            hapticsEnabled={hapticsEnabled}
            onPick={handlePickRow}
          />
        ))}

        {checked && evaluation?.summary ? (
          <View
            style={[
              styles.summaryBox,
              {
                backgroundColor: evaluation.isCorrect
                  ? isDark
                    ? '#172B1C'
                    : theme.forestSoft
                  : theme.streakSoft,
                borderColor: evaluation.isCorrect ? theme.ctaPrimary : theme.streakBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.summaryTxt,
                {
                  color: evaluation.isCorrect
                    ? isDark
                      ? theme.accentLime
                      : theme.forestInkSoft
                    : theme.streakAccent,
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

  // 2. MULTI-SELECT (PGK)
  if (isMulti) {
    const pickedSet = new Set((Array.isArray(multiDraft) ? multiDraft : []).map(Number));
    const expectedSet = new Set((Array.isArray(expectedMultiKeys) ? expectedMultiKeys : []).map(Number));
    const targetCount = expectedSet.size;
    const guideText =
      targetCount > 0
        ? `Pilih ${targetCount} jawaban tepat (${pickedSet.size}/${targetCount} dipilih)`
        : `Pilih beberapa jawaban (${pickedSet.size} dipilih)`;

    const toggleOption = (oi) => {
      if (checked || !onChangeMulti) return;
      const next = new Set(pickedSet);
      if (next.has(oi)) next.delete(oi);
      else next.add(oi);
      onChangeMulti(Array.from(next).sort((a, b) => a - b));
    };

    return (
      <View style={styles.stack}>
        <View
          style={[
            styles.guideBanner,
            { backgroundColor: theme.o2SkySoft, borderColor: theme.o2SkyBorder },
          ]}
        >
          <Ionicons name="checkbox-outline" size={15} color={theme.o2SkyText} />
          <Text style={[styles.guideTxt, typography.tabularNums, { color: theme.o2SkyText }]}>
            {guideText}
          </Text>
        </View>

        {options.map((optText, oi) => {
          const isPicked = pickedSet.has(oi);
          const isKey = expectedSet.has(oi);
          let visualState = 'idle';
          let statusTag = '';

          if (checked) {
            if (isPicked && isKey) {
              visualState = 'correct';
              statusTag = t('qb.correctRowMark') || 'Pilihanmu tepat';
            } else if (isPicked && !isKey) {
              visualState = 'wrong';
              statusTag = t('qb.wrongRowMark') || 'Kurang tepat';
            } else if (!isPicked && isKey) {
              visualState = 'correctKey';
              statusTag = t('common.answerKeyLabel') || 'Kunci jawaban';
            }
          } else if (isPicked) {
            visualState = 'selected';
          }

          return (
            <QuizOptionCard
              key={`ms-${oi}`}
              letter={LETTERS[oi] || String(oi + 1)}
              label={getOptionLabel(optText)}
              visualState={visualState}
              statusTag={statusTag}
              multiSelect
              checked={checked}
              disabled={checked}
              hapticsEnabled={hapticsEnabled}
              onPress={() => toggleOption(oi)}
            />
          );
        })}

        {checked && evaluation?.summary ? (
          <View
            style={[
              styles.summaryBox,
              {
                backgroundColor: evaluation.isCorrect
                  ? isDark
                    ? '#172B1C'
                    : theme.forestSoft
                  : theme.streakSoft,
                borderColor: evaluation.isCorrect ? theme.ctaPrimary : theme.streakBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.summaryTxt,
                {
                  color: evaluation.isCorrect
                    ? isDark
                      ? theme.accentLime
                      : theme.forestInkSoft
                    : theme.streakAccent,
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

  // 3. PILIHAN GANDA & SEBAB-AKIBAT (A-E)
  return (
    <View style={styles.stack}>
      {isCauseEffect ? (
        <View
          style={[
            styles.guideBanner,
            { backgroundColor: theme.streakSoft, borderColor: theme.streakBorder },
          ]}
        >
          <Ionicons name="git-compare-outline" size={15} color={theme.streakAccent} />
          <Text style={[styles.guideTxt, { color: theme.streakAccent }]}>
            {t('qb.causeEffectHeading') || 'Analisis Hubungan Pernyataan & Alasan'}
          </Text>
        </View>
      ) : null}

      {options.map((optText, oi) => {
        const isPicked = draftPick === oi;
        const isKey = Number.isFinite(correctIndex) && oi === correctIndex;
        let visualState = 'idle';
        let statusTag = '';

        if (checked) {
          if (isPicked && isKey) {
            visualState = 'correct';
            statusTag = t('qb.yourChoiceCorrect') || 'Jawabanmu tepat';
          } else if (isKey) {
            visualState = 'correctKey';
            statusTag = t('common.answerKeyLabel') || 'Kunci benar';
          } else if (isPicked) {
            visualState = 'wrong';
            statusTag = t('qb.yourChoiceWrong') || 'Pilihanmu kurang tepat';
          }
        } else if (isPicked) {
          visualState = 'selected';
        }

        return (
          <QuizOptionCard
            key={`pg-${oi}`}
            letter={LETTERS[oi] || String.fromCharCode(65 + oi)}
            label={stripRawLatex(optText)}
            visualState={visualState}
            statusTag={statusTag}
            checked={checked}
            disabled={checked}
            hapticsEnabled={hapticsEnabled}
            onPress={() => onSelectPg?.(isPicked ? null : oi)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 10,
  },
  guideBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  guideTxt: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  optionShell: {
    borderRadius: radius.inner,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  optionInner: {
    minHeight: 54,
    paddingHorizontal: 13,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  letterBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  letterTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  textCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  optionTxt: {
    fontSize: 14.5,
    lineHeight: 21,
    fontWeight: '600',
  },
  statusTagTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  matrixRowCard: {
    borderRadius: radius.inner,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    padding: 13,
    gap: 10,
  },
  matrixStmtTxt: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
  },
  matrixIdxTxt: {
    fontWeight: '800',
  },
  matrixBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  matrixToggleBtn: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET - 4,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 10,
  },
  matrixBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  matrixEvalFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  matrixEvalTxt: {
    fontSize: 11.5,
    fontWeight: '800',
    flex: 1,
  },
  summaryBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  summaryTxt: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
  },
});
