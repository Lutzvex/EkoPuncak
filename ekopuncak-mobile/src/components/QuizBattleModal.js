// QuizBattleModal: Playful Alpine 60 FPS Quiz & Challenge Engine (v1.6).
// Preserves 100% existing prop contract (including Phase 2C Raka props & passThresholdPct),
// all 4 question types (PG, Matriks B/S, Multi-Select, Sebab-Akibat), single-emission onFinish guard,
// Speedrun timer, O2 stamina, CalculatorSheet, QuestionMediaRenderer, audio/haptics, and reduceMotion.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../context/ThemeContext';
import { playExpeditionSfx } from '../core/expedition-audio';
import { evaluateQuestionAnswer } from '../core/hots-bank-merger';
import { calcStars } from '../data/mountains-expedition';
import useResponsive from '../hooks/useResponsive';
import { useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { translateQuestionObject } from '../i18n/content-translator';
import { radius, spacing } from '../theme/tokens';
import { triggerComboPop, triggerFloatXp } from '../utils/motion-presets';
import { extractQuestionCodeTag, getMediaArray, stripRawLatex } from '../utils/question-text-cleaner';
import CalculatorSheet from './CalculatorSheet';
import { Tactile3DButton } from './home';
import { SolutionToggleBlock } from './QuestionInteractionPanel';
import {
  QuizFeedbackDock,
  QuizFocusTopBar,
  QuizOptionsSection,
  QuizResultView,
  QuizStimulusCard,
} from './quiz';
import { QuizCardSkeleton, StatusBarShield, triggerHaptic, useUiRuntime } from './ui';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function getOptionText(opt) {
  if (opt && typeof opt === 'object') {
    return stripRawLatex(opt.text || opt.label || '');
  }
  return stripRawLatex(opt || '');
}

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
  const sentences = joined.match(/[^.!?]+[.!?]+/g);
  if (sentences && sentences.length > 0) {
    const picked = sentences.slice(0, 2).join(' ').trim();
    return picked.length > 210 ? `${picked.slice(0, 207).trim()}...` : picked;
  }
  return joined.length > 190 ? `${joined.slice(0, 187).trim()}...` : joined;
}

export function resolveQuizSourceAttribution(q, mountainLevel = 0, grade = 11) {
  if (!q || typeof q !== 'object') return null;
  const rawLabel = String(q.sourceLabel || q.source_label || q.sourceName || q.source_name || '').trim();
  const lvCode = String(q.osnLevel || (typeof q.level === 'string' ? q.level : '') || '').trim().toUpperCase();
  const isOsn =
    Boolean(q.isOsnQuestion) ||
    /^OSN-[KPN]/.test(lvCode) ||
    /\bosn\b/i.test(rawLabel) ||
    String(q.id || '').startsWith('osn_');

  if (isOsn) {
    const tag = /^OSN-[KPN]/.test(lvCode) ? lvCode : 'OSN Ekonomi';
    const yr = q.year ? String(q.year).trim() : '';
    const qNum = q.questionNumber ? `Soal #${q.questionNumber}` : '';
    const org = String(q.sourceName || '').trim() || 'Puspresnas';
    const parts = [[tag, yr].filter(Boolean).join(' '), qNum, org].filter(Boolean);
    return {
      kind: 'osn',
      text: parts.join(' · '),
      osnLevel: tag,
    };
  }

  const isTka =
    Number(grade) === 12 &&
    (/\btka\b|mandiri|simak|utul|utbk/i.test(rawLabel) || Number(mountainLevel) >= 17);
  if (
    isTka &&
    (q.sourceType === 'arsip_internet' ||
      q.source_type === 'official_archive' ||
      q.source_type === 'internet_archive')
  ) {
    return {
      kind: 'tka',
      text: rawLabel && /tka|mandiri|simak|utul|utbk/i.test(rawLabel) ? rawLabel : 'TKA & Mandiri PTN',
      osnLevel: '',
    };
  }
  return null;
}

export default function QuizBattleModal({
  visible,
  loading = false,
  title = 'Kuis Ekonomi',
  subtitle = 'Pilih jawaban paling tepat',
  questions = [],
  timeLimitSec = 0,
  maxOxygen = 0,
  mountainLevel = 0,
  userGrade = 11,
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
  rakaHeaderSource = null,
  rakaVictorySource = null,
  rakaDepletedSource = null,
  stepContextNote = null,
  passThresholdPct = 60,
  xpPerCorrect = 20,
  comboStepXp = 5,
}) {
  const { languageCode } = useTheme();
  const { theme, reduceMotion } = useUiRuntime();
  const osReducedMotion = useReducedMotion();
  const effectiveReduceMotion = Boolean(reduceMotion || osReducedMotion);
  const { tr } = useLiveTranslator();
  useContentTranslationTick();
  const { isTablet, contentMaxWidth, insets } = useResponsive();
  const readingCenterStyle = isTablet
    ? { maxWidth: contentMaxWidth.reading, width: '100%', alignSelf: 'center' }
    : null;
  const bottomFooterPad = Math.max(insets.bottom, 14);

  const [idx, setIdx] = useState(0);
  const [draftPick, setDraftPick] = useState(null);
  const [checkedPg, setCheckedPg] = useState(false);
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
  const [showTranslation, setShowTranslation] = useState(false);
  const [correctFxKey, setCorrectFxKey] = useState(0);
  const [correctFxVisible, setCorrectFxVisible] = useState(false);
  const [wrongOopsActive, setWrongOopsActive] = useState(false);
  const [rakaReactKey, setRakaReactKey] = useState(0);
  const [calcOpen, setCalcOpen] = useState(false);

  const answeredIdsRef = useRef([]);
  const correctIdsRef = useRef([]);
  const wrongIdsRef = useRef([]);
  const answeredItemsRef = useRef([]);
  const earnedXpRef = useRef(0);
  const comboBonusXpRef = useRef(0);
  const finishCalledRef = useRef(false);
  const quizStartedAtRef = useRef(Date.now());
  const scrollRef = useRef(null);
  const oopsTimerRef = useRef(null);
  const correctFxTimerRef = useRef(null);
  const wasVisibleRef = useRef(false);
  const activeSessionSigRef = useRef('');

  // Stable session signature by question IDs/count so parent re-renders
  // never reset active draftPick, checkedPg, oxygen, or idx mid-question.
  const questionsSignature = useMemo(() => {
    if (!Array.isArray(questions) || questions.length === 0) return 'empty';
    return `${questions.length}:${questions
      .map((q, i) => String(q?.id || q?.questionIndex || q?.q_id || i))
      .join('|')}`;
  }, [questions]);

  const comboScale = useSharedValue(1);
  const floatXpY = useSharedValue(0);
  const floatXpOpacity = useSharedValue(0);

  useEffect(() => {
    return () => {
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
      if (correctFxTimerRef.current) clearTimeout(correctFxTimerRef.current);
      cancelAnimation(comboScale);
      cancelAnimation(floatXpY);
      cancelAnimation(floatXpOpacity);
    };
  }, [comboScale, floatXpOpacity, floatXpY]);

  const comboAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: comboScale.value }],
  }));

  const floatXpAnimStyle = useAnimatedStyle(() => ({
    opacity: floatXpOpacity.value,
    transform: [{ translateY: floatXpY.value }],
  }));

  const emitFinishOnce = (scoreVal, totalVal, idsVal, metaVal) => {
    if (finishCalledRef.current) return;
    finishCalledRef.current = true;
    const durationSec = Math.max(1, Math.round((Date.now() - quizStartedAtRef.current) / 1000));
    onFinish?.(scoreVal, totalVal, idsVal, {
      durationSec,
      correctIds: correctIdsRef.current.slice(),
      wrongIds: wrongIdsRef.current.slice(),
      answeredItems: answeredItemsRef.current.slice(),
      totalEarnedXp: earnedXpRef.current,
      comboBonusXp: comboBonusXpRef.current,
      ...(metaVal || {}),
    });
  };

  useEffect(() => {
    setShowTranslation(false);
  }, [idx, visible, questionsSignature]);

  useEffect(() => {
    if (!visible) {
      wasVisibleRef.current = false;
      activeSessionSigRef.current = '';
      setCalcOpen(false);
      setShowTranslation(false);
      return;
    }

    if (loading) {
      activeSessionSigRef.current = 'loading';
      wasVisibleRef.current = true;
      setCalcOpen(false);
      setShowTranslation(false);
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
    setShowTranslation(false);
    setCorrectFxVisible(false);
    setWrongOopsActive(false);
    setCalcOpen(false);
    answeredIdsRef.current = [];
    correctIdsRef.current = [];
    wrongIdsRef.current = [];
    answeredItemsRef.current = [];
    earnedXpRef.current = 0;
    comboBonusXpRef.current = 0;
    finishCalledRef.current = false;
  }, [visible, loading, timeLimitSec, maxOxygen, questionsSignature]);

  useEffect(() => {
    if (!visible || loading || !timeLimitSec || done || oxygenDepleted) return undefined;
    if (timeLeft <= 0) {
      setDone(true);
      setCalcOpen(false);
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
  const isCauseEffect =
    !isMatrix &&
    !isMulti &&
    (curQ?.question_type === 'cause_effect' ||
      curQ?.questionType === 'cause_effect' ||
      rawCurQ?.type === 'sebab_akibat' ||
      curQ?.type === 'sebab_akibat');

  const expectedMultiKeys = useMemo(() => {
    if (!isMulti) return [];
    return Array.from(
      new Set(rawMultiKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0))
    ).sort((a, b) => a - b);
  }, [isMulti, rawCurQ, curQ]);

  const multiKeyText = expectedMultiKeys.map((i) => LETTERS[i] || String(i + 1)).join(', ');
  const rawStemClean = stripRawLatex(curQ?.question_text || curQ?.q || curQ?.stem || '');
  const { codeTag: qCodeTag, cleanText: qText } = extractQuestionCodeTag(rawStemClean);
  const qOpts = Array.isArray(curQ?.options) ? curQ.options : Array.isArray(curQ?.opts) ? curQ.opts : [];
  const qAnswerIdx =
    !isMatrix && !isMulti
      ? curQ?.answerIndex !== undefined
        ? Number(curQ.answerIndex)
        : curQ?.correct_index !== undefined
          ? Number(curQ.correct_index)
          : curQ?.correctIndex !== undefined
            ? Number(curQ.correctIndex)
            : Number(curQ?.a)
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
  const attributionBadge = useMemo(
    () => resolveQuizSourceAttribution(rawCurQ || curQ, mountainLevel, Number(rawCurQ?.grade || userGrade || 11)),
    [rawCurQ, curQ, mountainLevel, userGrade]
  );
  const translationIdText = String(rawCurQ?.translationId || curQ?.translationId || '').trim();
  const hasOxygen = maxOxygen > 0;

  const questionTypeLabel = isMatrix
    ? 'Matriks B/S'
    : isMulti
      ? 'Multi-Pilihan'
      : isCauseEffect
        ? 'Sebab-Akibat'
        : '';

  const showCalculatorBtn = Boolean(
    rawCurQ?.quant ||
      rawCurQ?.type === 'hitungan' ||
      rawCurQ?.type === 'akuntansi' ||
      rawCurQ?.formulaHint ||
      /\bRp\s?\d|\d+\s?%|Q[ds]\s*=|P\s*=/i.test(qText)
  );
  const calcGrade = Number(rawCurQ?.grade || curQ?.grade || 11);

  const isAnswered = isMatrix ? Boolean(matrixEval) : isMulti ? Boolean(multiEval) : checkedPg;
  const matrixReady =
    isMatrix &&
    Array.isArray(rawCurQ?.statements) &&
    rawCurQ.statements.length > 0 &&
    matrixDraft.length === rawCurQ.statements.length &&
    matrixDraft.every((v) => typeof v === 'boolean');
  const multiReady = isMulti && Array.isArray(multiDraft) && multiDraft.length > 0;
  const canCheckAnswer = isMatrix ? matrixReady : isMulti ? multiReady : draftPick !== null;

  const conciseExplanation = useMemo(() => extractConciseExplanation(curQ || rawCurQ), [curQ, rawCurQ]);

  const recordScoreOutcome = (isOk, pickedMeta) => {
    setAnsweredCorrect(isOk);
    const qIdStr = rawCurQ?.id ? String(rawCurQ.id) : curQ?.id ? String(curQ.id) : '';
    if (qIdStr && !answeredIdsRef.current.includes(qIdStr)) {
      answeredIdsRef.current = [...answeredIdsRef.current, qIdStr];
    }
    answeredItemsRef.current = [
      ...answeredItemsRef.current,
      {
        question: rawCurQ || curQ,
        isCorrect: Boolean(isOk),
        pickedIndex: pickedMeta,
      },
    ];
    if (isOk) {
      if (qIdStr && !correctIdsRef.current.includes(qIdStr)) {
        correctIdsRef.current = [...correctIdsRef.current, qIdStr];
      }
      const nextCombo = combo + 1;
      const baseXp = Math.max(0, Math.round(Number(xpPerCorrect) || 20));
      const stepXp = Math.max(0, Math.round(Number(comboStepXp) || 5));
      const comboBonus = nextCombo >= 2 ? (nextCombo - 1) * stepXp : 0;
      const gainXp = baseXp + comboBonus;
      earnedXpRef.current += gainXp;
      comboBonusXpRef.current += comboBonus;
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setLastXpGain(gainXp);
      setComboBonusXp(comboBonusXpRef.current);
      setWrongOopsActive(false);
      setCorrectFxKey((prev) => prev + 1);
      setCorrectFxVisible(true);
      setRakaReactKey((prev) => prev + 1);
      if (correctFxTimerRef.current) clearTimeout(correctFxTimerRef.current);
      correctFxTimerRef.current = setTimeout(() => setCorrectFxVisible(false), 760);
      if (nextCombo >= 2) {
        triggerComboPop(comboScale, effectiveReduceMotion);
        if (sfxEnabled) playExpeditionSfx('combo');
      } else {
        if (sfxEnabled) playExpeditionSfx('correct');
      }
      triggerFloatXp(floatXpY, floatXpOpacity, effectiveReduceMotion);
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
      if (qIdStr && !wrongIdsRef.current.includes(qIdStr)) {
        wrongIdsRef.current = [...wrongIdsRef.current, qIdStr];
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
    setCalcOpen(false);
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
      setShowTranslation(false);
      setCorrectFxVisible(false);
      setWrongOopsActive(false);
      if (oopsTimerRef.current) clearTimeout(oopsTimerRef.current);
      scrollRef.current?.scrollTo?.({ y: 0, animated: !effectiveReduceMotion });
    }
  };

  const finalAccuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const finalStars = calcStars(finalAccuracy);
  const effectivePassThreshold = Number.isFinite(Number(passThresholdPct))
    ? Number(passThresholdPct)
    : 60;
  const sessionPassed = effectivePassThreshold <= 0 ? true : finalAccuracy >= effectivePassThreshold;
  const progressPct = ((idx + (isAnswered ? 1 : 0)) / Math.max(1, questions.length)) * 100;
  const isPlayingActive = !loading && !oxygenDepleted && !done && Boolean(curQ);

  const handleRequestExit = () => {
    const hasUnsavedProgress =
      isPlayingActive && (idx > 0 || isAnswered || correctCount > 0 || wrongItems.length > 0);
    if (!hasUnsavedProgress) {
      onClose?.();
      return;
    }
    Alert.alert(
      'Keluar dari Sesi Kuis?',
      'Progres sesi kuis yang sedang berjalan belum disimpan. Yakin ingin keluar?',
      [
        { text: 'Lanjut Kuis', style: 'cancel' },
        { text: 'Ya, Keluar', style: 'destructive', onPress: () => onClose?.() },
      ]
    );
  };

  const wrongKeyCaption = !answeredCorrect
    ? isMulti && multiKeyText
      ? `${hasOxygen ? '-1 O₂ · ' : ''}Kunci Jawaban: ${multiKeyText}`
      : !isMatrix && !isMulti && Number.isFinite(qAnswerIdx)
        ? `${hasOxygen ? '-1 O₂ · ' : ''}Kunci tepat: ${LETTERS[qAnswerIdx] || ''}`
        : isMatrix && hasOxygen
          ? '-1 O₂ · Periksa kembali tiap pernyataan'
          : ''
    : '';

  const checkButtonLabel = canCheckAnswer
    ? isMulti && expectedMultiKeys.length > 0
      ? `Periksa Jawaban (${multiDraft.length}/${expectedMultiKeys.length} dipilih)`
      : 'Periksa Jawaban'
    : isMatrix
      ? 'Lengkapi Semua Baris'
      : isMulti && expectedMultiKeys.length > 0
        ? `Pilih ${expectedMultiKeys.length} Jawaban`
        : 'Periksa Jawaban';

  const nextButtonLabel =
    hasOxygen && oxygen <= 0
      ? 'Lihat Status O₂'
      : idx + 1 >= questions.length
        ? finishStepLabel || (hasOxygen ? 'Selesaikan Pos' : 'Lihat Hasil')
        : 'Lanjut';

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
          {`Ringkasan Soal Perlu Diulang (${wrongItems.length} Soal)`}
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
          const opts = Array.isArray(qObj.options)
            ? qObj.options
            : Array.isArray(qObj.opts)
              ? qObj.opts
              : [];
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
            <View
              key={wIdx}
              style={[
                styles.wrongItem,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.wrongStem, { color: theme.text }]} numberOfLines={2}>
                {`${wIdx + 1}. ${stem}`}
              </Text>
              {isM ? (
                <Text style={[styles.wrongCorrect, { color: theme.forestText }]} numberOfLines={1}>
                  {`Kunci Matriks: ${(qObj.statements || [])
                    .map((s) => ((typeof s.answer === 'boolean' ? s.answer : s.isTrue) ? 'B' : 'S'))
                    .join('-')}`}
                </Text>
              ) : isMultiWrong ? (
                <>
                  <Text style={[styles.wrongPicked, { color: theme.danger }]} numberOfLines={1}>
                    {`Pilihanmu: ${
                      Array.isArray(wi.pickedIndex) && wi.pickedIndex.length
                        ? wi.pickedIndex.map((i) => LETTERS[i] || '?').join(', ')
                        : '-'
                    }`}
                  </Text>
                  <Text style={[styles.wrongCorrect, { color: theme.forestText }]} numberOfLines={1}>
                    {`Kunci Benar: ${rawQKeys.map((i) => LETTERS[i] || '?').join(', ') || '-'}`}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={[styles.wrongPicked, { color: theme.danger }]} numberOfLines={1}>
                    {`Pilihanmu: ${LETTERS[wi.pickedIndex] || '?'}. ${getOptionText(opts[wi.pickedIndex]) || '-'}`}
                  </Text>
                  <Text style={[styles.wrongCorrect, { color: theme.forestText }]} numberOfLines={1}>
                    {`Kunci Benar: ${LETTERS[ci] || '?'}. ${getOptionText(opts[ci]) || '-'}`}
                  </Text>
                </>
              )}
            </View>
          );
        })}

        {typeof onReviewWithTutor === 'function' ? (
          <Tactile3DButton
            title="Bedah Soal Salah bareng EkoTutor AI"
            variant="secondary"
            size="md"
            fullWidth
            leftIcon="sparkles-outline"
            haptic={hapticsEnabled ? 'light' : 'none'}
            onPress={() => onReviewWithTutor(wrongItems)}
            style={{ marginTop: 4 }}
          />
        ) : null}
      </View>
    );
  };

  const matrixQuestion = useMemo(() => {
    if (!isMatrix) return rawCurQ;
    if (Array.isArray(curQ?.statements) && curQ.statements.length > 0) {
      return curQ;
    }
    return rawCurQ;
  }, [curQ, isMatrix, rawCurQ]);

  return (
    <Modal
      visible={visible}
      animationType={effectiveReduceMotion ? 'none' : 'slide'}
      onRequestClose={handleRequestExit}
    >
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <StatusBarShield backgroundColor={theme.surface} />

        <QuizFocusTopBar
          title={title}
          currentIndex={idx}
          totalQuestions={questions.length}
          progressPct={progressPct}
          isPlayingActive={isPlayingActive}
          hasOxygen={hasOxygen}
          oxygen={oxygen}
          maxOxygen={maxOxygen}
          timeLimitSec={timeLimitSec}
          timeLeft={timeLeft}
          combo={combo}
          lastXpGain={lastXpGain}
          correctFxVisible={correctFxVisible}
          correctFxKey={correctFxKey}
          comboAnimStyle={comboAnimStyle}
          floatXpAnimStyle={floatXpAnimStyle}
          showAudioControls={showAudioControls}
          sfxEnabled={sfxEnabled}
          bgmEnabled={bgmEnabled}
          onToggleSfx={onToggleSfx}
          onToggleBgm={onToggleBgm}
          onRequestExit={handleRequestExit}
        />

        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={[styles.scrollContent, readingCenterStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {loading ? (
            <QuizCardSkeleton />
          ) : oxygenDepleted ? (
            <QuizResultView
              mode="oxygen_depleted"
              visible={oxygenDepleted}
              maxOxygen={maxOxygen}
              rakaDepletedSource={rakaDepletedSource}
              hapticsEnabled={hapticsEnabled}
              wrongReviewElement={renderWrongReviewCard()}
              onRetry={onRetry}
              onClose={onClose}
            />
          ) : done || !curQ ? (
            <QuizResultView
              mode={sessionPassed ? 'victory' : 'threshold_failed'}
              visible={done}
              finalStars={finalStars}
              finalAccuracy={finalAccuracy}
              correctCount={correctCount}
              totalQuestions={questions.length}
              maxCombo={maxCombo}
              comboBonusXp={comboBonusXp}
              passThresholdPct={effectivePassThreshold}
              finishBanner={finishBanner}
              finishPrimaryLabel={finishPrimaryLabel || tr('Selesai & Tutup')}
              rakaVictorySource={rakaVictorySource}
              hapticsEnabled={hapticsEnabled}
              wrongReviewElement={renderWrongReviewCard()}
              onRetry={onRetry}
              onPrimaryFinish={onPrimaryFinish}
              onClose={onClose}
            />
          ) : (
            <View style={styles.playStack}>
              <QuizStimulusCard
                rawQuestion={rawCurQ}
                questionText={qText}
                questionCodeTag={qCodeTag}
                questionTypeLabel={questionTypeLabel}
                media={qMedia}
                sourceType={sourceType}
                sourceLabel={sourceLabel}
                sourceUrl={sourceUrl}
                attributionBadge={attributionBadge}
                translationIdText={translationIdText}
                showTranslation={showTranslation}
                onToggleTranslation={() => setShowTranslation((prev) => !prev)}
                rakaHeaderSource={rakaHeaderSource}
                stepContextNote={stepContextNote}
                subtitle={subtitle}
                showCalculatorBtn={showCalculatorBtn}
                hapticsEnabled={hapticsEnabled}
                onOpenCalculator={() => setCalcOpen(true)}
              />

              <QuizOptionsSection
                question={matrixQuestion}
                options={qOpts}
                isMatrix={isMatrix}
                isMulti={isMulti}
                isCauseEffect={isCauseEffect}
                correctIndex={qAnswerIdx}
                expectedMultiKeys={expectedMultiKeys}
                draftPick={draftPick}
                matrixDraft={matrixDraft}
                multiDraft={multiDraft}
                checked={isAnswered}
                evaluation={isMatrix ? matrixEval : isMulti ? multiEval : null}
                hapticsEnabled={hapticsEnabled}
                onSelectPg={handleSelectPgDraft}
                onChangeMatrix={(nextArr) => setMatrixDraft(nextArr)}
                onChangeMulti={(nextArr) => setMultiDraft(nextArr)}
              />

              {isAnswered && showFullSolution ? (
                <View style={styles.solutionWrap}>
                  <SolutionToggleBlock item={curQ || rawCurQ} defaultOpen />
                </View>
              ) : null}
            </View>
          )}
        </ScrollView>

        {isPlayingActive ? (
          <QuizFeedbackDock
            isAnswered={isAnswered}
            canCheckAnswer={canCheckAnswer}
            checkButtonLabel={checkButtonLabel}
            answeredCorrect={answeredCorrect}
            combo={combo}
            lastXpGain={lastXpGain}
            wrongOopsActive={wrongOopsActive}
            rakaReactKey={rakaReactKey}
            correctFxKey={correctFxKey}
            wrongKeyCaption={wrongKeyCaption}
            conciseExplanation={conciseExplanation}
            showFullSolution={showFullSolution}
            nextButtonLabel={nextButtonLabel}
            hapticsEnabled={hapticsEnabled}
            bottomPad={bottomFooterPad}
            containerStyle={readingCenterStyle}
            onCheckAnswer={handleCheckAnswer}
            onNext={handleNext}
            onExpandFullSolution={() => {
              setShowFullSolution(true);
              setTimeout(
                () => scrollRef.current?.scrollToEnd?.({ animated: !effectiveReduceMotion }),
                80
              );
            }}
            onAskTutor={
              typeof onReviewWithTutor === 'function'
                ? () =>
                    onReviewWithTutor([
                      {
                        question: rawCurQ || curQ,
                        pickedIndex: isMatrix ? matrixDraft : isMulti ? multiDraft : draftPick,
                      },
                    ])
                : undefined
            }
          />
        ) : null}

        <CalculatorSheet
          visible={calcOpen}
          grade={calcGrade}
          onClose={() => setCalcOpen(false)}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.screen,
    paddingBottom: spacing.xl,
  },
  playStack: {
    gap: spacing.base,
  },
  solutionWrap: {
    marginTop: spacing.xs,
  },
  wrongCard: {
    width: '100%',
    borderRadius: radius.inner,
    borderWidth: 1.2,
    padding: 12,
    marginTop: 8,
    gap: 8,
  },
  wrongTitle: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  wrongItem: {
    borderRadius: radius.badge,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  wrongStem: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  wrongPicked: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  wrongCorrect: {
    fontSize: 11.5,
    fontWeight: '800',
  },
});
