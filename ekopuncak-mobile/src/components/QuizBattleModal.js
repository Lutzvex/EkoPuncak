// QuizBattleModal — Flagship 60 FPS Game Loop (Duolingo + Brilliant + Yousician).
// Features:
// - Solid StatusBarShield outside ScrollView
// - Gamified Top HUD: Close, Thick Progress Bar (Pine -> Gold), Counter (3/5), Live Combo Pop, Floating +XP
// - Deduplicated source badge (zero "Adaptif AI: Adaptif AI")
// - Tactile 3D A-E cards with two-step "Pilih Jawaban" -> "Periksa Jawaban" -> Brilliant Feedback Tray
// - Feedback Tray slides up via Reanimated spring with mini RakaMascot (cheering / encouraging),
//   1-2 concise explanation sentences, "Tanya EkoTutor" secondary CTA when wrong, and 3D "Lanjut" CTA
// - Peak-End 1-3 Slam-In Stars & Best Combo Summary + Micro-SFX via expedition-audio (respects mute)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import useResponsive from '../hooks/useResponsive';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { hitSlop, MIN_TOUCH_TARGET, radius, spacing, typography } from '../theme/tokens';
import {
  AnimatedProgressBar,
  AppButton,
  LottieEffect,
  QuizCardSkeleton,
  RakaMascot,
  RollingNumber,
  StatusBarShield,
  triggerHaptic,
  useUiRuntime,
} from './ui';
import { T, useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { translateQuestionObject } from '../i18n/content-translator';
import { MOUNTAIN_ICONS } from '../data/mountain-manifest';
import { calcStars } from '../data/mountains-expedition';
import { playExpeditionSfx } from '../core/expedition-audio';
import { evaluateQuestionAnswer } from '../core/hots-bank-merger';
import { extractQuestionCodeTag, getMediaArray, stripRawLatex } from '../utils/question-text-cleaner';
import {
  TACTILE_SPRING,
  triggerComboPop,
  triggerFloatXp,
  useStarSlamIn,
} from '../utils/motion-presets';
import QuestionMediaRenderer from './QuestionMediaRenderer';
import QuestionInteractionPanel, {
  dedupeSourceText,
  DifficultyStars,
  QuestionCodeBadge,
  SolutionToggleBlock,
} from './QuestionInteractionPanel';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function extractConciseExplanation(item) {
  if (!item) return '';
  const raw =
    item.solution !== undefined && item.solution !== ''
      ? item.solution
      : item.explanation || item.exp || item.pembahasan || item.discussion || item.formulaHint || '';
  const joined = Array.isArray(raw)
    ? raw.map((s) => stripRawLatex(s)).filter(Boolean).join(' ')
    : stripRawLatex(raw).replace(/\s+/g, ' ').trim();
  if (!joined) return '';
  // Extract first 1-2 sentences cleanly without chopping mid-word
  const sentences = joined.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    const picked = sentences.slice(0, 2).join(' ').trim();
    return picked.length > 210 ? `${picked.slice(0, 207).trim()}...` : picked;
  }
  return joined.length > 190 ? `${joined.slice(0, 187).trim()}...` : joined;
}

function FinishSlamStar({ index, earned, visible, reduceMotion, theme }) {
  const starStyle = useStarSlamIn(index, earned, visible, reduceMotion);
  return (
    <Animated.View style={[index === 1 ? { marginBottom: 8 } : null, starStyle]}>
      <Ionicons
        name={earned ? 'star' : 'star-outline'}
        size={index === 1 ? 38 : 30}
        color={earned ? theme.gold || '#F59E0B' : theme.borderStrong}
      />
    </Animated.View>
  );
}

export default function QuizBattleModal({
  visible,
  loading = false,
  title = 'Kuis Ekonomi',
  subtitle = 'Pilih jawaban paling tepat',
  questions = [],
  timeLimitSec = 0,
  maxOxygen = 0,
  hapticsEnabled = true,
  showAudioControls = false,
  sfxEnabled = true,
  bgmEnabled = true,
  onToggleSfx,
  onToggleBgm,
  onQuestionCorrect,
  onFinish,
  onRetry,
  onReviewWithTutor,
  finishStepLabel = null,
  finishPrimaryLabel = null,
  onPrimaryFinish = null,
  onClose,
  finishBanner = null,
}) {
  const { languageCode, t } = useTheme();
  const { theme, isDark, reduceMotion } = useUiRuntime();
  const { tr } = useLiveTranslator();
  useContentTranslationTick();
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const readingCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const bottomFooterPad = Math.max(insets.bottom, 14);

  const [idx, setIdx] = useState(0);
  const [draftPick, setDraftPick] = useState(null); // Selected MCQ index before checking
  const [checkedPg, setCheckedPg] = useState(false); // Whether MCQ has been checked
  const [matrixDraft, setMatrixDraft] = useState([]);
  const [matrixEval, setMatrixEval] = useState(null);
  const [multiDraft, setMultiDraft] = useState([]);
  const [multiEval, setMultiEval] = useState(null);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [lastXpGain, setLastXpGain] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [oxygen, setOxygen] = useState(maxOxygen || 0);
  const [oxygenDepleted, setOxygenDepleted] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [comboBonusXp, setComboBonusXp] = useState(0);
  const [wrongItems, setWrongItems] = useState([]);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimitSec);
  const [showFullSolution, setShowFullSolution] = useState(false);
  const [correctFxKey, setCorrectFxKey] = useState(0);
  const [correctFxVisible, setCorrectFxVisible] = useState(false);
  const [wrongOopsActive, setWrongOopsActive] = useState(false);
  const [rakaReactKey, setRakaReactKey] = useState(0);

  const answeredIdsRef = useRef([]);
  const finishCalledRef = useRef(false);
  const quizStartedAtRef = useRef(Date.now());
  const scrollRef = useRef(null);
  const oopsTimerRef = useRef(null);
  const correctFxTimerRef = useRef(null);
  const wasVisibleRef = useRef(false);
  const activeSessionSigRef = useRef('');

  // Stable session signature by question IDs/count so parent re-renders (e.g. stopwatch or translation ticks)
  // NEVER reset active draftPick / checkedPg / oxygen / idx mid-question.
  const questionsSignature = useMemo(() => {
    if (!Array.isArray(questions) || questions.length === 0) return 'empty';
    return `${questions.length}:${questions
      .map((q, i) => String(q?.id || q?.questionIndex || q?.q_id || i))
      .join('|')}`;
  }, [questions]);

  useEffect(() => {
    return () => {
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
      if (correctFxTimerRef.current) clearTimeout(correctFxTimerRef.current);
    };
  }, []);

  // Reanimated HUD & Feedback Tray values
  const comboScale = useSharedValue(1);
  const floatXpY = useSharedValue(0);
  const floatXpOpacity = useSharedValue(0);
  const trayTranslateY = useSharedValue(36);
  const trayOpacity = useSharedValue(0);

  const comboAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: comboScale.value }],
  }));

  const floatXpAnimStyle = useAnimatedStyle(() => ({
    opacity: floatXpOpacity.value,
    transform: [{ translateY: floatXpY.value }],
  }));

  const trayAnimStyle = useAnimatedStyle(() => ({
    opacity: trayOpacity.value,
    transform: [{ translateY: trayTranslateY.value }],
  }));

  const emitFinishOnce = (scoreVal, totalVal, idsVal, metaVal) => {
    if (finishCalledRef.current) return;
    finishCalledRef.current = true;
    const durationSec = Math.max(1, Math.round((Date.now() - quizStartedAtRef.current) / 1000));
    onFinish?.(scoreVal, totalVal, idsVal, { durationSec, ...(metaVal || {}) });
  };

  useEffect(() => {
    if (!visible) {
      wasVisibleRef.current = false;
      activeSessionSigRef.current = '';
      return;
    }

    if (loading) {
      // Loading a fresh question set (initial open or Retry) — arm clean reset for when questions arrive
      activeSessionSigRef.current = 'loading';
      wasVisibleRef.current = true;
      return;
    }

    const sessionSig = `${timeLimitSec}|${maxOxygen}|${questionsSignature}`;
    const shouldReset =
      !wasVisibleRef.current ||
      (questionsSignature !== 'empty' && activeSessionSigRef.current !== sessionSig);

    wasVisibleRef.current = true;
    if (!shouldReset) return;

    activeSessionSigRef.current = sessionSig;
    quizStartedAtRef.current = Date.now();
    setIdx(0);
    setDraftPick(null);
    setCheckedPg(false);
    setMatrixDraft([]);
    setMatrixEval(null);
    setMultiDraft([]);
    setMultiEval(null);
    setAnsweredCorrect(false);
    setLastXpGain(0);
    setCorrectCount(0);
    setOxygen(maxOxygen || 0);
    setOxygenDepleted(false);
    setCombo(0);
    setMaxCombo(0);
    setComboBonusXp(0);
    setWrongItems([]);
    setDone(false);
    setTimeLeft(timeLimitSec);
    setShowFullSolution(false);
    setCorrectFxVisible(false);
    setWrongOopsActive(false);
    answeredIdsRef.current = [];
    finishCalledRef.current = false;
  }, [visible, loading, timeLimitSec, maxOxygen, questionsSignature]);

  useEffect(() => {
    if (!visible || loading || !timeLimitSec || done || oxygenDepleted) return undefined;
    if (timeLeft <= 0) {
      setDone(true);
      emitFinishOnce(correctCount, questions.length, answeredIdsRef.current, {
        comboBonusXp,
        maxCombo,
        wrongItems,
        oxygenLeft: oxygen,
        oxygenDepleted: false,
      });
      return undefined;
    }
    const id = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(id);
  }, [
    visible,
    loading,
    timeLimitSec,
    timeLeft,
    done,
    oxygenDepleted,
    correctCount,
    questions.length,
    comboBonusXp,
    maxCombo,
    wrongItems,
    oxygen,
  ]);

  const rawCurQ = questions[idx] || null;
  const curQ = rawCurQ
    ? translateQuestionObject(rawCurQ, { lang: languageCode, autoQueue: true })
    : null;

  const isMatrix = curQ?.questionType === 'matrix_tf' || curQ?.question_type === 'true_false_table';
  const rawMultiKeys = Array.isArray(rawCurQ?.correctIndices)
    ? rawCurQ.correctIndices
    : Array.isArray(rawCurQ?.correctAnswers)
      ? rawCurQ.correctAnswers
      : Array.isArray(curQ?.correctIndices)
        ? curQ.correctIndices
        : Array.isArray(curQ?.correctAnswers)
          ? curQ.correctAnswers
          : [];
  const isMulti =
    !isMatrix &&
    (curQ?.questionType === 'multi_select' ||
      curQ?.question_type === 'multi_select' ||
      curQ?.question_type === 'pgk' ||
      rawCurQ?.questionType === 'multi_select' ||
      rawCurQ?.question_type === 'multi_select' ||
      rawMultiKeys.length > 0);
  const expectedMultiKeys = useMemo(() => {
    if (!isMulti) return [];
    return Array.from(new Set(rawMultiKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b);
  }, [isMulti, rawCurQ, curQ]);
  const multiKeyText = expectedMultiKeys.map((i) => LETTERS[i] || String(i + 1)).join(', ');
  const rawStemClean = stripRawLatex(curQ?.question_text || curQ?.q || curQ?.stem || '');
  const { codeTag: qCodeTag, cleanText: qText } = extractQuestionCodeTag(rawStemClean);
  const qOpts = Array.isArray(curQ?.options) ? curQ.options : Array.isArray(curQ?.opts) ? curQ.opts : [];
  const qAnswerIdx = !isMatrix && !isMulti
    ? (curQ?.answerIndex !== undefined
        ? Number(curQ.answerIndex)
        : curQ?.correct_index !== undefined
          ? Number(curQ.correct_index)
          : curQ?.correctIndex !== undefined
            ? Number(curQ.correctIndex)
            : Number(curQ?.a))
    : NaN;
  const qMedia = getMediaArray(curQ);
  const sourceType =
    curQ?.source_type ||
    (curQ?.sourceType === 'buku_paket'
      ? 'textbook'
      : curQ?.sourceType === 'arsip_internet'
        ? 'internet_archive'
        : 'ai_generated');
  const sourceLabel = curQ?.source_label || curQ?.sourceLabel || curQ?.source_name || '';
  const sourceUrl = curQ?.source_url || null;
  const hasOxygen = maxOxygen > 0;

  const isAnswered = isMatrix ? Boolean(matrixEval) : isMulti ? Boolean(multiEval) : checkedPg;
  const matrixReady =
    isMatrix &&
    Array.isArray(rawCurQ?.statements) &&
    rawCurQ.statements.length > 0 &&
    matrixDraft.length === rawCurQ.statements.length &&
    matrixDraft.every((v) => typeof v === 'boolean');
  const multiReady = isMulti && Array.isArray(multiDraft) && multiDraft.length > 0;
  const canCheckAnswer = isMatrix ? matrixReady : isMulti ? multiReady : draftPick !== null;

  // Animate Brilliant Feedback Tray spring slide-in whenever answer is checked
  useEffect(() => {
    if (!isAnswered) {
      trayTranslateY.value = reduceMotion ? 0 : 36;
      trayOpacity.value = 0;
      return;
    }
    if (reduceMotion) {
      trayTranslateY.value = 0;
      trayOpacity.value = 1;
      return;
    }
    trayTranslateY.value = 36;
    trayOpacity.value = 0;
    trayOpacity.value = withTiming(1, { duration: 160 });
    trayTranslateY.value = withSpring(0, TACTILE_SPRING);
  }, [isAnswered, reduceMotion, trayOpacity, trayTranslateY]);

  const conciseExplanation = useMemo(() => extractConciseExplanation(curQ || rawCurQ), [curQ, rawCurQ]);

  const recordScoreOutcome = (isOk, pickedMeta) => {
    setAnsweredCorrect(isOk);
    if (rawCurQ?.id && !answeredIdsRef.current.includes(rawCurQ.id)) {
      answeredIdsRef.current = [...answeredIdsRef.current, rawCurQ.id];
    }
    if (isOk) {
      const nextCombo = combo + 1;
      const gainXp = 20 + (nextCombo >= 2 ? (nextCombo - 1) * 5 : 0);
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setLastXpGain(gainXp);
      setWrongOopsActive(false);
      setCorrectFxKey((prev) => prev + 1);
      setCorrectFxVisible(true);
      setRakaReactKey((prev) => prev + 1);
      if (correctFxTimerRef.current) clearTimeout(correctFxTimerRef.current);
      correctFxTimerRef.current = setTimeout(() => setCorrectFxVisible(false), 760);
      if (nextCombo >= 2) {
        setComboBonusXp((prev) => prev + (nextCombo - 1) * 10);
        triggerComboPop(comboScale, reduceMotion);
        if (sfxEnabled) playExpeditionSfx('combo');
      } else {
        if (sfxEnabled) playExpeditionSfx('correct');
      }
      triggerFloatXp(floatXpY, floatXpOpacity, reduceMotion);
      if (hapticsEnabled) {
        triggerHaptic('success');
      }
      onQuestionCorrect?.(idx);
    } else {
      setCombo(0);
      setLastXpGain(0);
      setCorrectFxVisible(false);
      setWrongOopsActive(true);
      setRakaReactKey((prev) => prev + 1);
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
      oopsTimerRef.current = setTimeout(() => {
        setWrongOopsActive(false);
      }, 450);
      if (hasOxygen) {
        setOxygen((o) => Math.max(0, o - 1));
      }
      setWrongItems((prev) => [...prev, { question: rawCurQ || curQ, pickedIndex: pickedMeta }]);
      if (sfxEnabled) playExpeditionSfx('wrong');
      if (hapticsEnabled) {
        triggerHaptic('error');
      }
    }
  };

  const handleSelectPgDraft = (optIndex) => {
    if (!curQ || isAnswered) return;
    setDraftPick(optIndex);
  };

  const handleCheckAnswer = () => {
    if (!curQ || isAnswered || !canCheckAnswer) return;
    if (isMatrix) {
      const ev = evaluateQuestionAnswer(rawCurQ, matrixDraft);
      if (!ev?.isValid) return;
      setMatrixEval(ev);
      recordScoreOutcome(Boolean(ev.isCorrect), matrixDraft);
    } else if (isMulti) {
      const ev = evaluateQuestionAnswer(
        {
          ...(rawCurQ || curQ),
          questionType: 'multi_select',
          question_type: 'multi_select',
          correctIndices: expectedMultiKeys,
          correctAnswers: expectedMultiKeys,
        },
        multiDraft
      );
      if (!ev?.isValid) return;
      setMultiEval(ev);
      recordScoreOutcome(Boolean(ev.isCorrect), multiDraft.slice());
    } else {
      setCheckedPg(true);
      recordScoreOutcome(draftPick === qAnswerIdx, draftPick);
    }
  };

  const handleNext = () => {
    if (finishCalledRef.current) return;
    if (hasOxygen && oxygen <= 0) {
      setOxygenDepleted(true);
      emitFinishOnce(correctCount, questions.length, answeredIdsRef.current, {
        comboBonusXp,
        maxCombo,
        wrongItems,
        oxygenLeft: 0,
        oxygenDepleted: true,
      });
      return;
    }
    if (idx + 1 >= questions.length) {
      setDone(true);
      if (sfxEnabled) playExpeditionSfx('summit_fanfare');
      emitFinishOnce(correctCount, questions.length, answeredIdsRef.current, {
        comboBonusXp,
        maxCombo,
        wrongItems,
        oxygenLeft: oxygen,
        oxygenDepleted: false,
      });
    } else {
      setIdx((i) => i + 1);
      setDraftPick(null);
      setCheckedPg(false);
      setMatrixDraft([]);
      setMatrixEval(null);
      setMultiDraft([]);
      setMultiEval(null);
      setAnsweredCorrect(false);
      setLastXpGain(0);
      setShowFullSolution(false);
      setCorrectFxVisible(false);
      setWrongOopsActive(false);
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
      scrollRef.current?.scrollTo?.({ y: 0, animated: !reduceMotion });
    }
  };

  const renderSourceLine = () => {
    if (!sourceType) return null;

    if (sourceType === 'textbook') {
      const { prefix, body } = dedupeSourceText(t('qb.sourceTextbook'), sourceLabel);
      return (
        <View
          style={[
            styles.sourceRow,
            {
              backgroundColor: theme.accentSoft,
              borderColor: theme.accentBorder,
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="book-outline" size={14} color={theme.accent} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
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
              backgroundColor: theme.skySoft || theme.infoSoft,
              borderColor: theme.skyBorder || theme.infoBorder,
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="globe-outline" size={14} color={theme.sky || theme.info} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#BAE6FD' : '#0369A1' }]}>
              {body ? `${prefix}: ${body}` : prefix}
            </Text>
          </View>
          {Boolean(sourceUrl) && /^https:\/\//i.test(String(sourceUrl)) ? (
            <TouchableOpacity
              onPress={() => Linking.openURL(sourceUrl).catch(() => {})}
              style={styles.sourceLinkBtn}
            >
              <Text style={[styles.sourceLinkTxt, { color: theme.sky || theme.info }]}>
                {t('common.openSource')}
              </Text>
              <Ionicons name="open-outline" size={13} color={theme.sky || theme.info} />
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
            backgroundColor: theme.surfaceTinted || theme.accentSoft,
            borderColor: theme.accentBorder,
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="sparkles-outline" size={14} color={theme.accent} />
          <Text style={[styles.sourceTxt, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
            {body ? `${prefix}: ${body}` : prefix}
          </Text>
        </View>
      </View>
    );
  };

  const renderWrongReviewCard = () => {
    if (!wrongItems.length) return null;
    return (
      <View
        style={[
          styles.wrongCard,
          {
            backgroundColor: theme.dangerSoft,
            borderColor: theme.dangerBorder,
          },
        ]}
      >
        <Text style={[styles.wrongTitle, { color: theme.danger }]}>
          Ringkasan Soal Perlu Diulang ({wrongItems.length} Soal)
        </Text>
        {wrongItems.slice(0, 4).map((wi, wIdx) => {
          const qObj = wi.question || {};
          const isM = qObj.questionType === 'matrix_tf' || qObj.question_type === 'true_false_table';
          const rawQKeys = Array.isArray(qObj.correctIndices)
            ? qObj.correctIndices
            : Array.isArray(qObj.correctAnswers)
              ? qObj.correctAnswers
              : [];
          const isMultiWrong =
            !isM &&
            (qObj.questionType === 'multi_select' ||
              qObj.question_type === 'multi_select' ||
              rawQKeys.length > 0);
          const opts = Array.isArray(qObj.options) ? qObj.options : Array.isArray(qObj.opts) ? qObj.opts : [];
          const ci =
            qObj.answerIndex !== undefined
              ? Number(qObj.answerIndex)
              : qObj.correct_index !== undefined
                ? Number(qObj.correct_index)
                : Number(qObj.a);
          const stem = extractQuestionCodeTag(
            stripRawLatex(String(qObj.question_text || qObj.q || qObj.stem || ''))
          ).cleanText;
          return (
            <View key={wIdx} style={[styles.wrongItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.wrongStem, { color: theme.text }]} numberOfLines={2}>
                {wIdx + 1}. {stem}
              </Text>
              {isM ? (
                <Text style={[styles.wrongCorrect, { color: theme.accent }]} numberOfLines={1}>
                  Kunci Matriks:{' '}
                  {(qObj.statements || [])
                    .map((s) => ((typeof s.answer === 'boolean' ? s.answer : s.isTrue) ? 'B' : 'S'))
                    .join('-')}
                </Text>
              ) : isMultiWrong ? (
                <>
                  <Text style={[styles.wrongPicked, { color: theme.danger }]} numberOfLines={1}>
                    Pilihanmu:{' '}
                    {Array.isArray(wi.pickedIndex) && wi.pickedIndex.length
                      ? wi.pickedIndex.map((i) => LETTERS[i] || '?').join(', ')
                      : '-'}
                  </Text>
                  <Text style={[styles.wrongCorrect, { color: theme.accent }]} numberOfLines={1}>
                    Kunci Benar: {rawQKeys.map((i) => LETTERS[i] || '?').join(', ') || '-'}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={[styles.wrongPicked, { color: theme.danger }]} numberOfLines={1}>
                    Pilihanmu: {LETTERS[wi.pickedIndex] || '?'}. {stripRawLatex(opts[wi.pickedIndex] || '-')}
                  </Text>
                  <Text style={[styles.wrongCorrect, { color: theme.accent }]} numberOfLines={1}>
                    Kunci Benar: {LETTERS[ci] || '?'}. {stripRawLatex(opts[ci] || '-')}
                  </Text>
                </>
              )}
            </View>
          );
        })}

        {typeof onReviewWithTutor === 'function' ? (
          <AppButton
            title="Bedah Soal Salah bareng EkoTutor AI"
            variant="secondary"
            fullWidth
            leftIcon="sparkles-outline"
            onPress={() => onReviewWithTutor(wrongItems)}
            style={{ marginTop: 4 }}
          />
        ) : null}
      </View>
    );
  };

  const finalAccuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const finalStars = calcStars(finalAccuracy);
  const progressPct = ((idx + (isAnswered ? 1 : 0)) / Math.max(1, questions.length)) * 100;
  const isPlayingActive = !loading && !oxygenDepleted && !done && Boolean(curQ);

  return (
    <Modal visible={visible} animationType={reduceMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        {/* Solid StatusBarShield OUTSIDE ScrollView */}
        <StatusBarShield backgroundColor={theme.surface} />

        {/* GAMIFIED TOP HUD */}
        <View
          style={[
            styles.hudHeader,
            {
              backgroundColor: theme.surface,
              borderBottomColor: theme.borderSubtle,
            },
          ]}
        >
          {/* Row 1: Close × | Thick Animated Progress Bar (Pine -> Gold) | Counter + Live Combo + Floating +XP */}
          <View style={styles.hudTopRow}>
            <Pressable
              onPress={onClose}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Tutup Kuis"
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: theme.bgSoft,
                  borderColor: theme.border,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Ionicons name="close" size={20} color={theme.text} />
            </Pressable>

            <View style={styles.hudProgressCol}>
              <AnimatedProgressBar
                progress={isPlayingActive ? Math.max(6, progressPct) : 100}
                height={11}
                trackColor={theme.bgSoft}
                fillColor={combo >= 2 ? theme.gold || '#F59E0B' : theme.accent}
              />
            </View>

            {/* Counter + Live Combo + Floating +XP */}
            <View style={styles.hudRightCluster}>
              {isPlayingActive ? (
                <Text style={[typography.label, typography.tabularNums, { color: theme.text, fontWeight: '800' }]}>
                  {`${idx + 1}/${questions.length}`}
                </Text>
              ) : null}

              {combo >= 2 && isPlayingActive ? (
                <Animated.View
                  style={[
                    styles.comboHudPill,
                    {
                      backgroundColor: theme.goldSoft || theme.warningSoft,
                      borderColor: theme.gold || '#F59E0B',
                    },
                    comboAnimStyle,
                  ]}
                >
                  <View style={styles.comboInnerRow}>
                    <LottieEffect
                      name="streak-flame"
                      size={16}
                      loop
                      style={{ marginVertical: -2, marginLeft: -2 }}
                      fallback={<Text style={styles.comboHudTxt}>🔥</Text>}
                    />
                    <Text
                      style={[
                        styles.comboHudTxt,
                        typography.tabularNums,
                        { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                      ]}
                    >
                      {`${combo}x`}
                    </Text>
                  </View>
                </Animated.View>
              ) : null}

              {/* Non-blocking Lottie Sparkle Burst around HUD score/combo on correct answer */}
              {correctFxVisible && isPlayingActive ? (
                <View pointerEvents="none" style={styles.hudSparkleOverlay}>
                  <LottieEffect
                    name="sparkle-burst"
                    size={86}
                    loop={false}
                    playKey={correctFxKey}
                  />
                </View>
              ) : null}

              {/* Floating +XP rise & fade */}
              <Animated.View pointerEvents="none" style={[styles.floatXpWrap, floatXpAnimStyle]}>
                <Text style={[styles.floatXpTxt, typography.tabularNums, { color: theme.gold || '#F59E0B' }]}>
                  {lastXpGain > 0 ? `+${lastXpGain} XP` : ''}
                </Text>
              </Animated.View>
            </View>
          </View>

          {/* Row 2: Compact Title + Timer + Oxygen + Audio controls */}
          <View style={styles.hudMetaRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T style={[typography.caption, { color: theme.muted, fontWeight: '700' }]} numberOfLines={1}>
                {title}
              </T>
            </View>

            {hasOxygen && isPlayingActive ? (
              <View style={styles.o2CompactRow}>
                {Array.from({ length: maxOxygen }).map((_, i) => {
                  const filled = i < oxygen;
                  const crit = filled && oxygen === 1;
                  return (
                    <View
                      key={i}
                      style={[
                        styles.o2Dot,
                        {
                          backgroundColor: filled
                            ? crit
                              ? theme.dangerSoft
                              : theme.skySoft
                            : theme.bgSoft,
                          borderColor: filled ? (crit ? theme.danger : theme.sky) : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 9.5,
                          fontWeight: '900',
                          color: filled ? (crit ? theme.danger : theme.sky) : theme.muted,
                        }}
                      >
                        O₂
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {timeLimitSec > 0 && isPlayingActive ? (
              <View
                style={[
                  styles.timerPill,
                  {
                    backgroundColor: timeLeft <= 15 ? theme.dangerSoft : theme.bgSoft,
                    borderColor: timeLeft <= 15 ? theme.dangerBorder : theme.border,
                  },
                ]}
              >
                <Ionicons name="timer-outline" size={14} color={timeLeft <= 15 ? theme.danger : theme.text} />
                <Text
                  style={[
                    styles.timerTxt,
                    typography.tabularNums,
                    { color: timeLeft <= 15 ? theme.danger : theme.text },
                  ]}
                >
                  {`${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`}
                </Text>
              </View>
            ) : null}

            {showAudioControls ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <TouchableOpacity
                  onPress={onToggleSfx}
                  accessibilityLabel="Toggle SFX"
                  style={[
                    styles.quizAudioBtn,
                    {
                      backgroundColor: sfxEnabled ? theme.accentSoft : theme.bgSoft,
                      borderColor: sfxEnabled ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={sfxEnabled ? 'volume-high' : 'volume-mute'}
                    size={13}
                    color={sfxEnabled ? theme.accent : theme.muted}
                  />
                  <Text style={[styles.quizAudioTxt, { color: sfxEnabled ? theme.accent : theme.muted }]}>
                    SFX
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onToggleBgm}
                  accessibilityLabel="Toggle BGM"
                  style={[
                    styles.quizAudioBtn,
                    {
                      backgroundColor: bgmEnabled ? theme.accentSoft : theme.bgSoft,
                      borderColor: bgmEnabled ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={bgmEnabled ? 'musical-notes' : 'musical-note-outline'}
                    size={13}
                    color={bgmEnabled ? theme.accent : theme.muted}
                  />
                  <Text style={[styles.quizAudioTxt, { color: bgmEnabled ? theme.accent : theme.muted }]}>
                    BGM
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </View>

        {/* MAIN SCROLL CONTENT (centered at 720dp maxWidth on Tablet for comfortable reading) */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={[
            { padding: spacing.screen, paddingBottom: spacing.xl },
            readingCenterStyle,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <QuizCardSkeleton />
          ) : oxygenDepleted ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: theme.dangerBorder }]}>
              <RakaMascot mood="encouraging" size={96} />
              <View style={[styles.o2EmptyBadge, { backgroundColor: theme.dangerSoft, borderColor: theme.dangerBorder }]}>
                <Ionicons name="warning" size={15} color={theme.danger} />
                <Text style={[styles.o2EmptyBadgeTxt, { color: theme.danger }]}>
                  {`OKSIGEN HABIS (0/${maxOxygen} TABUNG)`}
                </Text>
              </View>
              <Text style={[typography.h2, styles.finishTitle, { color: theme.text }]}>
                Oksigen Habis — Isi Ulang & Coba Lagi
              </Text>
              <Text style={[typography.bodySmall, styles.finishSub, { color: theme.textSecondary }]}>
                Tanpa waktu tunggu! Pelajari sebentar soal yang keliru lalu langsung coba lagi dengan soal baru.
              </Text>

              {renderWrongReviewCard()}

              {typeof onRetry === 'function' ? (
                <AppButton
                  title="Coba Lagi Pos Ini (Soal Baru)"
                  variant="primary"
                  size="lg"
                  fullWidth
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
          ) : done || !curQ ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {/* 1-3 Slam-In Stars */}
              <View style={styles.starSummaryRow}>
                {[0, 1, 2].map((sIdx) => (
                  <FinishSlamStar
                    key={sIdx}
                    index={sIdx}
                    earned={sIdx < finalStars}
                    visible={done}
                    reduceMotion={reduceMotion}
                    theme={theme}
                  />
                ))}
              </View>

              <RakaMascot mood={finalStars >= 1 ? 'cheering' : 'encouraging'} size={98} />

              <T style={[typography.h1, styles.finishTitle, { color: theme.text }]}>
                {finalStars >= 1 ? 'Kerja Bagus! Sesi Ditaklukkan' : 'Sedikit Lagi! (Target 60%)'}
              </T>

              <View style={styles.finishStatsRow}>
                <View style={[styles.finishStatPill, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                  <RollingNumber
                    value={finalAccuracy}
                    startFrom={0}
                    suffix="%"
                    style={[typography.h3, { color: theme.accent }]}
                  />
                  <Text style={[typography.caption, { color: theme.muted }]}>
                    {`${correctCount}/${questions.length} benar`}
                  </Text>
                </View>

                {maxCombo >= 2 ? (
                  <View
                    style={[
                      styles.finishStatPill,
                      {
                        backgroundColor: theme.goldSoft || theme.warningSoft,
                        borderColor: theme.goldBorder || theme.warningBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.h3,
                        typography.tabularNums,
                        { color: isDark ? theme.gold : theme.goldDark || '#B45309' },
                      ]}
                    >
                      {`🔥 ×${maxCombo}`}
                    </Text>
                    <Text style={[typography.caption, { color: theme.muted }]}>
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
                      backgroundColor: theme.goldSoft || theme.warningSoft,
                      borderColor: theme.gold || '#F59E0B',
                    },
                  ]}
                >
                  <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 38, height: 38 }} resizeMode="contain" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: isDark ? theme.gold : '#B45309' }}>
                      HADIAH PUNCAK TERBUKA!
                    </Text>
                    <Text style={{ fontSize: 14, fontWeight: '800', color: theme.text }}>{finishBanner}</Text>
                  </View>
                </View>
              ) : null}

              {renderWrongReviewCard()}

              {typeof onRetry === 'function' ? (
                <AppButton
                  title="Ulangi Pos (Soal Baru)"
                  variant="secondary"
                  fullWidth
                  onPress={onRetry}
                  style={{ marginTop: spacing.base }}
                />
              ) : null}
              <AppButton
                title={finishPrimaryLabel || tr('Selesai & Tutup')}
                variant="primary"
                size="lg"
                fullWidth
                onPress={onPrimaryFinish || onClose}
                style={{ marginTop: spacing.sm }}
              />
            </View>
          ) : (
            <>
              {/* Question Card + Code Pill + Difficulty + Media + Deduplicated Source */}
              <View style={[styles.qCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <View style={styles.qMetaTop}>
                  <DifficultyStars item={rawCurQ} size={12.5} showTier />
                  <QuestionCodeBadge codeTag={qCodeTag} />
                </View>
                <Text style={[typography.body, styles.qText, { color: theme.text }]}>{qText}</Text>
                {qMedia.length > 0 ? (
                  <View style={{ marginTop: 12 }}>
                    <QuestionMediaRenderer media={qMedia} />
                  </View>
                ) : null}
                {renderSourceLine()}
              </View>

              {/* Tactile 3D Answer Options */}
              <View style={{ marginTop: spacing.base }}>
                {isMatrix ? (
                  <QuestionInteractionPanel
                    item={rawCurQ}
                    answer={matrixDraft}
                    onChangeAnswer={(nextArr) => setMatrixDraft(nextArr)}
                    checked={Boolean(matrixEval)}
                    evaluation={matrixEval}
                    mode="latihan"
                  />
                ) : isMulti ? (
                  <QuestionInteractionPanel
                    item={{
                      ...(rawCurQ || curQ),
                      questionType: 'multi_select',
                      question_type: 'multi_select',
                      opts: qOpts,
                      options: qOpts,
                      correctIndices: expectedMultiKeys,
                      correctAnswers: expectedMultiKeys,
                    }}
                    answer={multiDraft}
                    onChangeAnswer={(nextArr) => setMultiDraft(nextArr)}
                    checked={Boolean(multiEval)}
                    evaluation={multiEval}
                    mode="latihan"
                    optionHaptic="light"
                  />
                ) : (
                  <QuestionInteractionPanel
                    item={{
                      ...rawCurQ,
                      opts: qOpts,
                      options: qOpts,
                      correctIndex: qAnswerIdx,
                      answerIndex: qAnswerIdx,
                    }}
                    answer={draftPick}
                    onChangeAnswer={handleSelectPgDraft}
                    checked={checkedPg}
                    mode="latihan"
                    optionHaptic="light"
                  />
                )}
              </View>

              {/* Expandable Full Solution when user asks for deeper breakdown */}
              {isAnswered && showFullSolution ? (
                <View style={{ marginTop: spacing.sm }}>
                  <SolutionToggleBlock item={curQ || rawCurQ} defaultOpen />
                </View>
              ) : null}
            </>
          )}
        </ScrollView>

        {/* STICKY BOTTOM ACTION & BRILLIANT-STYLE FEEDBACK TRAY (Protected by insets.bottom) */}
        {isPlayingActive ? (
          isAnswered ? (
            <Animated.View
              style={[
                styles.feedbackTray,
                {
                  paddingBottom: bottomFooterPad,
                  backgroundColor: answeredCorrect
                    ? isDark
                      ? '#102920'
                      : '#E8F7F1'
                    : isDark
                      ? '#2B1517'
                      : '#FEF2F2',
                  borderTopColor: answeredCorrect
                    ? isDark
                      ? '#34D399'
                      : '#047857'
                    : isDark
                      ? '#F87171'
                      : '#DC2626',
                },
                trayAnimStyle,
              ]}
            >
              <View style={[styles.trayInner, readingCenterStyle]}>
                <View style={styles.trayTopRow}>
                  <RakaMascot
                    mood={answeredCorrect ? 'cheering' : wrongOopsActive ? 'oops' : 'encouraging'}
                    size={62}
                    triggerKey={rakaReactKey}
                  />
                  <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                    <View style={styles.trayHeadlineRow}>
                      {answeredCorrect ? (
                        <LottieEffect
                          name="check-pop"
                          size={24}
                          loop={false}
                          playKey={correctFxKey}
                          fallback={
                            <Ionicons
                              name="checkmark-circle"
                              size={19}
                              color={isDark ? '#34D399' : '#059669'}
                            />
                          }
                        />
                      ) : null}
                      <Text
                        style={[
                          typography.h3,
                          {
                            flex: 1,
                            color: answeredCorrect
                              ? isDark
                                ? '#6EE7B7'
                                : '#065F46'
                              : isDark
                                ? '#FCA5A5'
                                : '#B91C1C',
                          },
                        ]}
                      >
                        {answeredCorrect
                          ? combo >= 2
                            ? `Tepat sekali! ${combo}x (+${lastXpGain} XP)`
                            : `Tepat sekali! +${lastXpGain} XP`
                          : 'Hampir tepat — cek konsepnya'}
                      </Text>
                    </View>

                    {!answeredCorrect && isMulti && multiKeyText ? (
                      <Text
                        style={[
                          typography.caption,
                          { color: isDark ? '#FECACA' : '#991B1B', fontWeight: '800' },
                        ]}
                      >
                        {`${hasOxygen ? '-1 O₂ · ' : ''}Kunci Jawaban: ${multiKeyText}`}
                      </Text>
                    ) : !answeredCorrect && !isMatrix && !isMulti && Number.isFinite(qAnswerIdx) ? (
                      <Text
                        style={[
                          typography.caption,
                          { color: isDark ? '#FECACA' : '#991B1B', fontWeight: '800' },
                        ]}
                      >
                        {`${hasOxygen ? '-1 O₂ · ' : ''}Kunci tepat: ${LETTERS[qAnswerIdx] || ''}`}
                      </Text>
                    ) : null}

                    {conciseExplanation ? (
                      <Text
                        style={[
                          typography.bodySmall,
                          {
                            color: isDark ? '#E2EFE9' : '#1F302A',
                            lineHeight: 19,
                          },
                        ]}
                        numberOfLines={3}
                      >
                        {conciseExplanation}
                      </Text>
                    ) : null}

                    {!showFullSolution && conciseExplanation.length > 140 ? (
                      <Pressable
                        onPress={() => {
                          setShowFullSolution(true);
                          setTimeout(() => scrollRef.current?.scrollToEnd?.({ animated: true }), 80);
                        }}
                        hitSlop={hitSlop.sm}
                        style={{ alignSelf: 'flex-start', marginTop: 2 }}
                      >
                        <Text
                          style={[
                            typography.caption,
                            {
                              color: answeredCorrect ? theme.accent : theme.danger,
                              fontWeight: '800',
                              textDecorationLine: 'underline',
                            },
                          ]}
                        >
                          Lihat pembahasan lengkap
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>

                {/* Tray Action Buttons */}
                <View style={styles.trayActionsRow}>
                  {!answeredCorrect && typeof onReviewWithTutor === 'function' ? (
                    <AppButton
                      title="Tanya EkoTutor"
                      variant="secondary"
                      size="md"
                      leftIcon="sparkles-outline"
                      noTranslate
                      onPress={() =>
                        onReviewWithTutor([
                          {
                            question: rawCurQ || curQ,
                            pickedIndex: isMatrix ? matrixDraft : isMulti ? multiDraft : draftPick,
                          },
                        ])
                      }
                      style={{ flex: 1 }}
                    />
                  ) : null}

                  <AppButton
                    title={
                      hasOxygen && oxygen <= 0
                        ? 'Lihat Status O₂'
                        : idx + 1 >= questions.length
                          ? finishStepLabel || (hasOxygen ? 'Selesaikan Pos' : 'Lihat Hasil')
                          : 'Soal Berikutnya'
                    }
                    variant={answeredCorrect ? 'primary' : 'danger'}
                    size="md"
                    rightIcon="arrow-forward"
                    noTranslate
                    onPress={handleNext}
                    style={{ flex: !answeredCorrect && typeof onReviewWithTutor === 'function' ? 1 : undefined }}
                    fullWidth={answeredCorrect || typeof onReviewWithTutor !== 'function'}
                  />
                </View>
              </View>
            </Animated.View>
          ) : (
            <View
              style={[
                styles.stickyFooter,
                {
                  paddingBottom: bottomFooterPad,
                  backgroundColor: theme.surface,
                  borderTopColor: theme.borderSubtle,
                },
              ]}
            >
              <View style={readingCenterStyle}>
                <AppButton
                  title={
                    canCheckAnswer
                      ? isMulti && expectedMultiKeys.length > 0
                        ? `Periksa Jawaban (${multiDraft.length}/${expectedMultiKeys.length} dipilih)`
                        : 'Periksa Jawaban'
                      : isMatrix
                        ? 'Lengkapi Semua Baris'
                        : isMulti && expectedMultiKeys.length > 0
                          ? `Pilih ${expectedMultiKeys.length} Jawaban`
                          : 'Pilih Jawaban'
                  }
                  variant="primary"
                  size="lg"
                  fullWidth
                  disabled={!canCheckAnswer}
                  noTranslate
                  onPress={handleCheckAnswer}
                />
              </View>
            </View>
          )
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  hudHeader: {
    paddingHorizontal: spacing.base,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  hudTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudProgressCol: {
    flex: 1,
    minWidth: 0,
  },
  hudRightCluster: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comboHudPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  comboInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  hudSparkleOverlay: {
    position: 'absolute',
    right: -18,
    top: -26,
    width: 86,
    height: 86,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 8,
  },
  trayHeadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  comboHudTxt: {
    fontSize: 12,
    fontWeight: '900',
  },
  floatXpWrap: {
    position: 'absolute',
    right: 0,
    top: -16,
  },
  floatXpTxt: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  hudMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  o2CompactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  o2Dot: {
    width: 24,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  timerTxt: { fontSize: 12.5, fontWeight: '800' },
  quizAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
    borderWidth: 1,
  },
  quizAudioTxt: { fontSize: 11, fontWeight: '800' },
  qCard: {
    padding: spacing.base + 2,
    borderRadius: radius.card - 4,
    borderWidth: 1.5,
    gap: 8,
  },
  qMetaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qText: {
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 24,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  sourceLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  sourceTxt: { fontSize: 11.5, fontWeight: '800', flex: 1 },
  sourceLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2 },
  sourceLinkTxt: { fontSize: 11, fontWeight: '800' },
  stickyFooter: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  feedbackTray: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.base,
    borderTopWidth: 2,
  },
  trayInner: {
    gap: spacing.md,
  },
  trayTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  trayActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  finishCard: {
    padding: spacing.screen,
    borderRadius: radius.card,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: spacing.sm,
  },
  finishTitle: { textAlign: 'center', marginTop: 4 },
  finishSub: { textAlign: 'center', lineHeight: 20 },
  starSummaryRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: -4 },
  finishStatsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
    marginTop: spacing.xs,
    width: '100%',
  },
  finishStatPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.inner,
    borderWidth: 1,
    gap: 2,
  },
  o2EmptyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
  },
  o2EmptyBadgeTxt: { fontSize: 11, fontWeight: '900' },
  rewardBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    marginTop: 6,
  },
  wrongCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 12,
    marginTop: 8,
    gap: 8,
  },
  wrongTitle: { fontSize: 12.5, fontWeight: '900' },
  wrongItem: { borderRadius: 12, borderWidth: 1, padding: 10, gap: 3 },
  wrongStem: { fontSize: 12.5, fontWeight: '700', lineHeight: 18 },
  wrongPicked: { fontSize: 11.5, fontWeight: '700' },
  wrongCorrect: { fontSize: 11.5, fontWeight: '800' },
});
