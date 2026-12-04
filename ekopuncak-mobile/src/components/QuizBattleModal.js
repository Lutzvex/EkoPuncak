import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { T, useContentTranslationTick, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import { getDynamicText, translateQuestionObject } from '../i18n/content-translator';
import { MOUNTAIN_ICONS } from '../data/mountain-manifest';
import { calcStars } from '../data/mountains-expedition';
import { playExpeditionSfx } from '../core/expedition-audio';
import { evaluateQuestionAnswer } from '../core/hots-bank-merger';
import { getMediaArray, stripRawLatex } from '../utils/question-text-cleaner';
import QuestionMediaRenderer from './QuestionMediaRenderer';
import QuestionInteractionPanel, {
  DifficultyStars,
  SolutionToggleBlock,
} from './QuestionInteractionPanel';
import TactileButton from './TactileButton';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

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
  finishPrimaryLabel = null,
  onPrimaryFinish = null,
  onClose,
  finishBanner = null,
}) {
  const { theme, isDark, languageCode, t } = useTheme();
  const { tr } = useLiveTranslator();
  useContentTranslationTick();
  const { width: screenW } = useWindowDimensions();
  const isTablet = screenW >= 768;
  const insets = useSafeAreaInsets();
  const topHeaderPad = Math.max(insets.top, 16) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 24;

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [matrixDraft, setMatrixDraft] = useState([]);
  const [matrixEval, setMatrixEval] = useState(null);
  const [answeredCorrect, setAnsweredCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [oxygen, setOxygen] = useState(maxOxygen || 0);
  const [oxygenDepleted, setOxygenDepleted] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [comboBonusXp, setComboBonusXp] = useState(0);
  const [wrongItems, setWrongItems] = useState([]);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimitSec);
  const answeredIdsRef = useRef([]);
  const finishCalledRef = useRef(false);

  const emitFinishOnce = (scoreVal, totalVal, idsVal, metaVal) => {
    if (finishCalledRef.current) return;
    finishCalledRef.current = true;
    onFinish?.(scoreVal, totalVal, idsVal, metaVal);
  };

  useEffect(() => {
    if (!visible) return;
    setIdx(0);
    setPicked(null);
    setMatrixDraft([]);
    setMatrixEval(null);
    setAnsweredCorrect(false);
    setCorrectCount(0);
    setOxygen(maxOxygen || 0);
    setOxygenDepleted(false);
    setCombo(0);
    setMaxCombo(0);
    setComboBonusXp(0);
    setWrongItems([]);
    setDone(false);
    setTimeLeft(timeLimitSec);
    answeredIdsRef.current = [];
    finishCalledRef.current = false;
  }, [visible, timeLimitSec, maxOxygen, questions]);

  useEffect(() => {
    if (!visible || loading || !timeLimitSec || done || oxygenDepleted) return;
    if (timeLeft <= 0) {
      setDone(true);
      emitFinishOnce(correctCount, questions.length, answeredIdsRef.current, {
        comboBonusXp,
        maxCombo,
        wrongItems,
        oxygenLeft: oxygen,
        oxygenDepleted: false,
      });
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [visible, loading, timeLimitSec, timeLeft, done, oxygenDepleted, correctCount, questions.length, onFinish, comboBonusXp, maxCombo, wrongItems, oxygen]);

  const rawCurQ = questions[idx] || null;
  const curQ = rawCurQ
    ? translateQuestionObject(rawCurQ, { lang: languageCode, autoQueue: true })
    : null;

  const isMatrix = curQ?.questionType === 'matrix_tf' || curQ?.question_type === 'true_false_table';
  const qText = stripRawLatex(curQ?.question_text || curQ?.q || curQ?.stem || '');
  const qOpts = Array.isArray(curQ?.options) ? curQ.options : (Array.isArray(curQ?.opts) ? curQ.opts : []);
  const qAnswerIdx = curQ?.answerIndex !== undefined
    ? Number(curQ.answerIndex)
    : curQ?.correct_index !== undefined
      ? Number(curQ.correct_index)
      : curQ?.correctIndex !== undefined
        ? Number(curQ.correctIndex)
        : Number(curQ?.a);
  const qMedia = getMediaArray(curQ);
  const sourceType = curQ?.source_type || (curQ?.sourceType === 'buku_paket' ? 'textbook' : curQ?.sourceType === 'arsip_internet' ? 'internet_archive' : 'ai_generated');
  const sourceLabel = curQ?.source_label || curQ?.sourceLabel || curQ?.source_name || '';
  const sourceUrl = curQ?.source_url || null;
  const hasOxygen = maxOxygen > 0;

  const isAnswered = isMatrix ? Boolean(matrixEval) : picked !== null;
  const matrixReady = isMatrix
    && Array.isArray(rawCurQ?.statements)
    && rawCurQ.statements.length > 0
    && matrixDraft.length === rawCurQ.statements.length
    && matrixDraft.every((v) => typeof v === 'boolean');

  const recordScoreOutcome = (isOk, pickedMeta) => {
    setAnsweredCorrect(isOk);
    if (rawCurQ?.id && !answeredIdsRef.current.includes(rawCurQ.id)) {
      answeredIdsRef.current = [...answeredIdsRef.current, rawCurQ.id];
    }
    if (isOk) {
      const nextCombo = combo + 1;
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      if (nextCombo >= 2) {
        setComboBonusXp((prev) => prev + (nextCombo - 1) * 10);
        playExpeditionSfx('combo');
      } else {
        playExpeditionSfx('correct');
      }
      if (hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      onQuestionCorrect?.(idx);
    } else {
      setCombo(0);
      if (hasOxygen) {
        setOxygen((o) => Math.max(0, o - 1));
      }
      setWrongItems((prev) => [...prev, { question: rawCurQ || curQ, pickedIndex: pickedMeta }]);
      playExpeditionSfx('wrong');
      if (hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
    }
  };

  const handleAnswerPg = (optIndex) => {
    if (!curQ || isAnswered) return;
    setPicked(optIndex);
    recordScoreOutcome(optIndex === qAnswerIdx, optIndex);
  };

  const handleSubmitMatrix = () => {
    if (!rawCurQ || isAnswered || !matrixReady) return;
    const ev = evaluateQuestionAnswer(rawCurQ, matrixDraft);
    if (!ev?.isValid) return;
    setMatrixEval(ev);
    recordScoreOutcome(Boolean(ev.isCorrect), matrixDraft);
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
      emitFinishOnce(correctCount, questions.length, answeredIdsRef.current, {
        comboBonusXp,
        maxCombo,
        wrongItems,
        oxygenLeft: oxygen,
        oxygenDepleted: false,
      });
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
      setMatrixDraft([]);
      setMatrixEval(null);
      setAnsweredCorrect(false);
    }
  };

  const renderSourceLine = () => {
    if (!sourceType) return null;

    if (sourceType === 'textbook') {
      return (
        <View
          style={[
            styles.sourceRow,
            {
              backgroundColor: isDark ? 'rgba(6,95,70,0.28)' : '#ECFDF5',
              borderColor: isDark ? 'rgba(52,211,153,0.45)' : '#A7F3D0',
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="book-outline" size={15} color={isDark ? '#A7F3D0' : '#065F46'} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
              {t('qb.sourceTextbook')}: {sourceLabel || t('qb.sourceTextbook')}
            </Text>
          </View>
        </View>
      );
    }

    if (sourceType === 'official_archive' || sourceType === 'internet_archive') {
      return (
        <View
          style={[
            styles.sourceRow,
            {
              backgroundColor: isDark ? 'rgba(30,64,175,0.24)' : '#EFF6FF',
              borderColor: isDark ? 'rgba(96,165,250,0.45)' : '#BFDBFE',
            },
          ]}
        >
          <View style={styles.sourceLeft}>
            <Ionicons name="globe-outline" size={15} color={isDark ? '#BFDBFE' : '#1E40AF'} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#BFDBFE' : '#1E40AF' }]}>
              {t('qb.sourceArchive')}: {sourceLabel || t('qb.sourceArchive')}
            </Text>
          </View>
          {Boolean(sourceUrl) && /^https:\/\//i.test(String(sourceUrl)) && (
            <TouchableOpacity
              onPress={() => Linking.openURL(sourceUrl).catch(() => {})}
              style={styles.sourceLinkBtn}
            >
              <Text style={[styles.sourceLinkTxt, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>{t('common.openSource')}</Text>
              <Ionicons name="open-outline" size={13} color={isDark ? '#93C5FD' : '#1D4ED8'} />
            </TouchableOpacity>
          )}
        </View>
      );
    }

    return (
      <View
        style={[
          styles.sourceRow,
          {
            backgroundColor: isDark ? 'rgba(91,33,182,0.28)' : '#F5F3FF',
            borderColor: isDark ? 'rgba(167,139,250,0.45)' : '#DDD6FE',
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="sparkles-outline" size={15} color={isDark ? '#DDD6FE' : '#5B21B6'} />
          <Text style={[styles.sourceTxt, { color: isDark ? '#DDD6FE' : '#5B21B6' }]}>
            {t('qb.sourceAi')}: {sourceLabel || t('qb.sourceAi')}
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
            backgroundColor: isDark ? 'rgba(109,40,217,0.16)' : '#F5F3FF',
            borderColor: isDark ? 'rgba(167,139,250,0.45)' : '#DDD6FE',
          },
        ]}
      >
        <Text style={[styles.wrongTitle, { color: isDark ? '#DDD6FE' : '#5B21B6' }]}>
          Ringkasan Soal Salah ({wrongItems.length} Soal)
        </Text>
        {wrongItems.slice(0, 4).map((wi, wIdx) => {
          const qObj = wi.question || {};
          const isM = qObj.questionType === 'matrix_tf' || qObj.question_type === 'true_false_table';
          const opts = Array.isArray(qObj.options) ? qObj.options : (Array.isArray(qObj.opts) ? qObj.opts : []);
          const ci = qObj.answerIndex !== undefined ? Number(qObj.answerIndex) : (qObj.correct_index !== undefined ? Number(qObj.correct_index) : Number(qObj.a));
          const stem = stripRawLatex(String(qObj.question_text || qObj.q || qObj.stem || ''));
          return (
            <View key={wIdx} style={[styles.wrongItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.wrongStem, { color: theme.text }]} numberOfLines={2}>
                {wIdx + 1}. {stem}
              </Text>
              {isM ? (
                <Text style={styles.wrongCorrect} numberOfLines={1}>
                  Kunci Matriks: {(qObj.statements || []).map((s) => ((typeof s.answer === 'boolean' ? s.answer : s.isTrue) ? 'B' : 'S')).join('-')}
                </Text>
              ) : (
                <>
                  <Text style={styles.wrongPicked} numberOfLines={1}>
                    Pilihanmu: {LETTERS[wi.pickedIndex] || '?'}. {stripRawLatex(opts[wi.pickedIndex] || '-')}
                  </Text>
                  <Text style={styles.wrongCorrect} numberOfLines={1}>
                    Kunci Benar: {LETTERS[ci] || '?'}. {stripRawLatex(opts[ci] || '-')}
                  </Text>
                </>
              )}
            </View>
          );
        })}

        {typeof onReviewWithTutor === 'function' && (
          <TactileButton
            title="Bedah Soal Salah bareng EkoTutor AI"
            onPress={() => onReviewWithTutor(wrongItems)}
            color="#7C3AED"
            borderBottomColor="#5B21B6"
            size="md"
            style={{ width: '100%', marginTop: 4 }}
          />
        )}
      </View>
    );
  };

  const finalAccuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const finalStars = calcStars(finalAccuracy);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: theme.bg }]}>
        <View
          style={[
            styles.header,
            {
              backgroundColor: theme.card,
              borderBottomColor: theme.border,
              paddingTop: topHeaderPad,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <T style={[styles.eyebrow, { color: theme.text }]}>{title}</T>
            <T style={[styles.sub, { color: theme.muted }]}>{subtitle}</T>
          </View>
          {timeLimitSec > 0 && !done && !loading && !oxygenDepleted && (
            <View style={[styles.timerPill, { backgroundColor: theme.elevated }, timeLeft <= 15 && { backgroundColor: COLORS.redSoft }]}>
              <Ionicons name="timer-outline" size={16} color={timeLeft <= 15 ? COLORS.redDark : theme.text} />
              <Text style={[styles.timerTxt, { color: theme.text }, timeLeft <= 15 && { color: COLORS.redDark }]}>
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:
                {String(timeLeft % 60).padStart(2, '0')}
              </Text>
            </View>
          )}
          {showAudioControls && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <TouchableOpacity
                onPress={onToggleSfx}
                accessibilityLabel="Toggle SFX"
                style={[
                  styles.quizAudioBtn,
                  {
                    backgroundColor: sfxEnabled ? (isDark ? 'rgba(16,185,129,0.22)' : '#ECFDF5') : theme.elevated,
                    borderColor: sfxEnabled ? '#10B981' : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={sfxEnabled ? 'volume-high' : 'volume-mute'}
                  size={14}
                  color={sfxEnabled ? '#059669' : theme.muted}
                />
                <Text style={[styles.quizAudioTxt, { color: sfxEnabled ? '#059669' : theme.muted }]}>SFX</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={onToggleBgm}
                accessibilityLabel="Toggle BGM"
                style={[
                  styles.quizAudioBtn,
                  {
                    backgroundColor: bgmEnabled ? (isDark ? 'rgba(16,185,129,0.22)' : '#ECFDF5') : theme.elevated,
                    borderColor: bgmEnabled ? '#10B981' : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name={bgmEnabled ? 'musical-notes' : 'musical-note-outline'}
                  size={14}
                  color={bgmEnabled ? '#059669' : theme.muted}
                />
                <Text style={[styles.quizAudioTxt, { color: bgmEnabled ? '#059669' : theme.muted }]}>BGM</Text>
              </TouchableOpacity>
            </View>
          )}
          <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.elevated }]}>
            <Ionicons name="close" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[
            { padding: 18, paddingBottom: bottomScrollPad },
            isTablet && { maxWidth: 820, width: '100%', alignSelf: 'center' },
          ]}
        >
          {loading ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Image source={MOUNTAIN_ICONS.icon_compass} style={{ width: 64, height: 64 }} resizeMode="contain" />
              <ActivityIndicator size="small" color={COLORS.green} style={{ marginTop: 12 }} />
              <Text style={[styles.finishTitle, { color: theme.text }]}>Menyiapkan Soal Anti-Berulang…</Text>
              <Text style={[styles.finishSub, { color: theme.muted, textAlign: 'center' }]}>
                Memilih paket soal terkurasi sesuai kelas dan level gunungmu.
              </Text>
            </View>
          ) : oxygenDepleted ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: '#F43F5E' }]}>
              <View style={styles.o2EmptyBadge}>
                <Ionicons name="warning" size={16} color="#BE123C" />
                <Text style={styles.o2EmptyBadgeTxt}>OKSIGEN HABIS (0/{maxOxygen} TABUNG)</Text>
              </View>
              <Text style={[styles.finishTitle, { color: theme.text }]}>
                Oksigen Habis — Turun ke Pos Sebelumnya untuk Isi Ulang
              </Text>
              <Text style={[styles.finishSub, { color: theme.muted, textAlign: 'center' }]}>
                Tanpa hukuman waktu tunggu! Evaluasi kekeliruanmu lalu langsung coba lagi dengan 100% soal baru.
              </Text>

              {renderWrongReviewCard()}

              {typeof onRetry === 'function' && (
                <TactileButton
                  title="Coba Lagi Pos Ini (Soal Baru)"
                  onPress={onRetry}
                  size="lg"
                  style={{ width: '100%', marginTop: 16 }}
                />
              )}
              <TouchableOpacity onPress={onClose} style={{ marginTop: 12, padding: 8 }}>
                <Text style={{ fontSize: 13.5, fontWeight: '800', color: theme.muted }}>Kembali ke Peta Pos</Text>
              </TouchableOpacity>
            </View>
          ) : done || !curQ ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {finalStars === 3 ? (
                <Image source={MOUNTAIN_ICONS.icon_stars3} style={{ width: 92, height: 54 }} resizeMode="contain" />
              ) : (
                <Ionicons
                  name={finalStars >= 1 ? 'trophy' : 'fitness-outline'}
                  size={48}
                  color={finalStars >= 1 ? COLORS.amberDark : COLORS.indigo}
                />
              )}
              <T style={[styles.finishTitle, { color: theme.text }]}>
                {finalStars >= 1 ? 'Kerja Bagus! Pos Ditaklukkan' : 'Belum Lulus (Min. 60%)'}
              </T>
              <Text style={[styles.finishSub, { color: theme.muted, textAlign: 'center' }]}>
                {tr('Skor Benar')}: {correctCount} {tr('dari')} {questions.length} {tr('soal')} ({finalAccuracy}% • {finalStars}★)
                {hasOxygen ? ` • Sisa O₂: ${oxygen}/${maxOxygen}` : ''}
              </Text>

              {maxCombo >= 2 && (
                <View style={styles.comboPillSummary}>
                  <Text style={styles.comboPillTxt}>🔥 Combo Terbaik ×{maxCombo} (+{comboBonusXp} Bonus XP)</Text>
                </View>
              )}

              <View style={styles.starSummaryRow}>
                {[1, 2, 3].map((s) => (
                  <Ionicons
                    key={s}
                    name={s <= finalStars ? 'star' : 'star-outline'}
                    size={26}
                    color={s <= finalStars ? '#F59E0B' : theme.muted}
                  />
                ))}
              </View>

              {finishBanner ? (
                <View style={[styles.rewardBanner, { backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB', borderColor: '#F59E0B' }]}>
                  <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 38, height: 38 }} resizeMode="contain" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, fontWeight: '900', color: '#B45309' }}>HADIAH PUNCAK TERBUKA!</Text>
                    <Text style={{ fontSize: 14, fontWeight: '900', color: isDark ? '#FDE68A' : '#78350F' }}>{finishBanner}</Text>
                  </View>
                </View>
              ) : null}

              {renderWrongReviewCard()}

              {typeof onRetry === 'function' && (
                <TactileButton
                  title="Ulangi Pos (Soal Baru Anti-Berulang)"
                  onPress={onRetry}
                  color={COLORS.indigo}
                  borderBottomColor={COLORS.indigoDark}
                  size="md"
                  style={{ width: '100%', marginTop: 14 }}
                />
              )}
              <TactileButton
                title={finishPrimaryLabel || tr('Selesai & Tutup')}
                onPress={onPrimaryFinish || onClose}
                size="lg"
                style={{ width: '100%', marginTop: 10 }}
              />
            </View>
          ) : (
            <>
              {/* Bar Oksigen Pendakian + Combo Badge */}
              {hasOxygen && (
                <View style={[styles.hudBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={styles.o2Row}>
                    <Text style={[styles.o2Label, { color: theme.muted }]}>O₂:</Text>
                    {Array.from({ length: maxOxygen }).map((_, i) => {
                      const filled = i < oxygen;
                      const crit = filled && oxygen === 1;
                      return (
                        <View
                          key={i}
                          style={[
                            styles.o2Tank,
                            filled ? (crit ? styles.o2TankCrit : styles.o2TankOn) : styles.o2TankOff,
                          ]}
                        >
                          <Text style={[styles.o2TankTxt, filled ? (crit ? { color: '#E11D48' } : { color: '#0891B2' }) : { color: '#94A3B8' }]}>
                            O₂
                          </Text>
                        </View>
                      );
                    })}
                    <Text style={[styles.o2Count, { color: theme.text }]}>{oxygen}/{maxOxygen}</Text>
                  </View>

                  {combo >= 2 ? (
                    <View style={styles.comboPill}>
                      <Text style={styles.comboPillTxt}>🔥 Combo ×{combo}</Text>
                    </View>
                  ) : (
                    <Text style={{ fontSize: 11, fontWeight: '700', color: theme.muted }}>Kejar Combo!</Text>
                  )}
                </View>
              )}

              <View style={styles.progressRow}>
                <Text style={[styles.stepTxt, { color: theme.muted }]}>
                  {tr('Soal')} {idx + 1} / {questions.length}
                </Text>
                <View style={[styles.progTrack, { backgroundColor: theme.border }]}>
                  <View
                    style={[
                      styles.progFill,
                      { width: `${((idx + (isAnswered ? 1 : 0)) / Math.max(1, questions.length)) * 100}%` },
                    ]}
                  />
                </View>
                <DifficultyStars item={rawCurQ} size={12} showTier={true} />
              </View>

              {/* Kotak Teks Soal + Media Visual (Tabel/Kurva/Grafik SVG) + Sumber */}
              <View style={[styles.qCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.qText, { color: theme.text }]}>{qText}</Text>
                {qMedia.length > 0 ? (
                  <View style={{ marginTop: 10 }}>
                    <QuestionMediaRenderer media={qMedia} />
                  </View>
                ) : null}
                {renderSourceLine()}
              </View>

              {/* Panel Jawaban: Matriks B/S atau Pilihan Ganda ala GO Expert */}
              <View style={{ marginTop: 14 }}>
                {isMatrix ? (
                  <View style={{ gap: 10 }}>
                    <QuestionInteractionPanel
                      item={rawCurQ}
                      answer={matrixDraft}
                      onChangeAnswer={(nextArr) => setMatrixDraft(nextArr)}
                      checked={Boolean(matrixEval)}
                      evaluation={matrixEval}
                      mode="latihan"
                    />
                    {!matrixEval && (
                      <TactileButton
                        title={matrixReady ? 'Periksa Jawaban Matriks' : 'Lengkapi Semua Baris Benar/Salah'}
                        disabled={!matrixReady}
                        onPress={handleSubmitMatrix}
                        color={COLORS.green}
                        borderBottomColor={COLORS.greenDark}
                      />
                    )}
                  </View>
                ) : (
                  <QuestionInteractionPanel
                    item={{ ...rawCurQ, opts: qOpts, options: qOpts, correctIndex: qAnswerIdx, answerIndex: qAnswerIdx }}
                    answer={picked}
                    onChangeAnswer={handleAnswerPg}
                    checked={isAnswered}
                    mode="latihan"
                  />
                )}
              </View>

              {isAnswered && (
                <View
                  style={[
                    styles.fbCard,
                    { backgroundColor: answeredCorrect ? theme.accentSoft : theme.dangerSoft },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons
                      name={answeredCorrect ? 'checkmark-circle' : 'close-circle'}
                      size={18}
                      color={answeredCorrect ? theme.accentDark : theme.danger}
                    />
                    <Text
                      style={{
                        fontWeight: '900',
                        fontSize: 13.5,
                        flex: 1,
                        color: answeredCorrect ? theme.accentDark : theme.danger,
                      }}
                    >
                      {answeredCorrect
                        ? (combo >= 2 ? `Jawaban Benar! 🔥 Combo ×${combo} (+${(combo - 1) * 10} XP)` : tr('Jawaban Benar!'))
                        : isMatrix
                          ? `${hasOxygen ? 'Belum Tepat (-1 O₂) • ' : ''}${matrixEval?.summary || 'Cek koreksi matriks di atas'}`
                          : `${hasOxygen ? 'Salah (-1 O₂) • ' : ''}${tr('Jawaban Tepat')}: ${LETTERS[qAnswerIdx]}`}
                    </Text>
                  </View>

                  <SolutionToggleBlock item={curQ || rawCurQ} defaultOpen={true} />

                  <TactileButton
                    title={
                      hasOxygen && oxygen <= 0
                        ? 'Lihat Status Oksigen'
                        : idx + 1 >= questions.length
                          ? tr('Lihat Hasil Akhir')
                          : tr('Soal Berikutnya')
                    }
                    onPress={handleNext}
                    color={answeredCorrect ? COLORS.green : COLORS.indigo}
                    borderBottomColor={answeredCorrect ? COLORS.greenDark : COLORS.indigoDark}
                    style={{ marginTop: 12 }}
                  />
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
  },
  eyebrow: { fontSize: 15, fontWeight: '900', color: COLORS.ink },
  sub: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
  },
  timerTxt: { fontSize: 13, fontWeight: '900', color: COLORS.ink },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  o2Row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  o2Label: { fontSize: 11.5, fontWeight: '900' },
  o2Tank: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  o2TankOn: { backgroundColor: 'rgba(6,182,212,0.16)', borderColor: '#06B6D4' },
  o2TankCrit: { backgroundColor: 'rgba(244,63,94,0.18)', borderColor: '#F43F5E' },
  o2TankOff: { backgroundColor: 'rgba(148,163,184,0.12)', borderColor: 'rgba(148,163,184,0.4)', opacity: 0.48 },
  o2TankTxt: { fontSize: 10.5, fontWeight: '900' },
  o2Count: { fontSize: 12, fontWeight: '900', marginLeft: 3 },
  comboPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    backgroundColor: '#EA580C',
  },
  comboPillSummary: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: '#EA580C',
  },
  comboPillTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '900' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  stepTxt: { fontSize: 12, fontWeight: '800', color: COLORS.muted },
  progTrack: { flex: 1, height: 8, borderRadius: 99, backgroundColor: COLORS.border, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.green, borderRadius: 99 },
  qCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  qText: { fontSize: 15, fontWeight: '700', lineHeight: 23 },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  sourceLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  sourceTxt: { fontSize: 11.5, fontWeight: '800', flex: 1 },
  sourceLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2 },
  sourceLinkTxt: { fontSize: 11, fontWeight: '800' },
  fbCard: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
  },
  finishCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  finishTitle: { fontSize: 18, fontWeight: '900', textAlign: 'center', marginTop: 10 },
  finishSub: { fontSize: 13, fontWeight: '600', marginTop: 6, lineHeight: 19 },
  starSummaryRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  o2EmptyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFE4E6',
    borderColor: '#FDA4AF',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
  },
  o2EmptyBadgeTxt: { fontSize: 11, fontWeight: '900', color: '#BE123C' },
  rewardBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  wrongCard: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1.2,
    padding: 12,
    marginTop: 14,
    gap: 8,
  },
  wrongTitle: { fontSize: 12.5, fontWeight: '900' },
  wrongItem: { borderRadius: 10, borderWidth: 1, padding: 10, gap: 3 },
  wrongStem: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  wrongPicked: { fontSize: 11.5, fontWeight: '700', color: '#DC2626' },
  wrongCorrect: { fontSize: 11.5, fontWeight: '800', color: '#059669' },
  quizAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
  },
  quizAudioTxt: { fontSize: 11, fontWeight: '800' },
});
