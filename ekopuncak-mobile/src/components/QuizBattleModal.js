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
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { T, useLiveTranslator, useTranslatedObject } from '../i18n/LiveTranslatorContext';
import { MOUNTAIN_ICONS } from '../data/mountain-manifest';
import { calcStars } from '../data/mountains-expedition';
import { playExpeditionSfx } from '../core/expedition-audio';
import TactileButton from './TactileButton';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function QuizBattleModal({
  visible,
  loading = false,
  title = 'Kuis Ekonomi',
  subtitle = 'Pilih 1 jawaban paling tepat (5 Opsi A–E)',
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
  const { theme, isDark } = useTheme();
  const { tr } = useLiveTranslator();
  const insets = useSafeAreaInsets();
  const topHeaderPad = Math.max(insets.top, 16) + 8;
  const bottomScrollPad = Math.max(insets.bottom, 16) + 24;

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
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
  const curQ = useTranslatedObject(rawCurQ, ['q', 'question_text', 'stem', 'opts', 'options', 'exp', 'explanation']);

  const qText = curQ?.question_text || curQ?.q || curQ?.stem || '';
  const qOpts = Array.isArray(curQ?.options) ? curQ.options : (Array.isArray(curQ?.opts) ? curQ.opts : []);
  const qAnswerIdx = curQ?.correct_index !== undefined ? Number(curQ.correct_index) : Number(curQ?.a);
  const qExp = curQ?.explanation || curQ?.exp || '';
  const sourceType = rawCurQ?.source_type || null;
  const sourceLabel = rawCurQ?.source_label || '';
  const sourceUrl = rawCurQ?.source_url || null;
  const diffLv = Number(rawCurQ?.difficulty_level) || 1;
  const hasOxygen = maxOxygen > 0;

  const handleAnswer = (optIndex) => {
    if (!curQ || picked !== null) return;
    setPicked(optIndex);
    if (rawCurQ?.id && !answeredIdsRef.current.includes(rawCurQ.id)) {
      answeredIdsRef.current = [...answeredIdsRef.current, rawCurQ.id];
    }
    const isOk = optIndex === qAnswerIdx;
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
      setWrongItems((prev) => [...prev, { question: rawCurQ || curQ, pickedIndex: optIndex }]);
      playExpeditionSfx('wrong');
      if (hapticsEnabled) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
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
    }
  };

  const renderSourceLine = () => {
    if (!sourceType) return null;

    if (sourceType === 'official_archive') {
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
            <Ionicons name="document-text-outline" size={15} color={isDark ? '#BFDBFE' : '#1E40AF'} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#BFDBFE' : '#1E40AF' }]}>
              Sumber: {sourceLabel || 'Arsip Resmi Ekonomi SMA'}
            </Text>
          </View>
          {Boolean(sourceUrl) && (
            <TouchableOpacity
              onPress={() => Linking.openURL(sourceUrl).catch(() => {})}
              style={styles.sourceLinkBtn}
            >
              <Text style={[styles.sourceLinkTxt, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>Referensi</Text>
              <Ionicons name="open-outline" size={13} color={isDark ? '#93C5FD' : '#1D4ED8'} />
            </TouchableOpacity>
          )}
        </View>
      );
    }

    if (sourceType === 'parametric_dynamic') {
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
            <Ionicons name="calculator-outline" size={15} color={isDark ? '#A7F3D0' : '#065F46'} />
            <Text style={[styles.sourceTxt, { color: isDark ? '#A7F3D0' : '#065F46' }]}>
              Latihan Hitungan Dinamis • Lv.{diffLv}
            </Text>
          </View>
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
            Soal Adaptif EkoTutor AI • Lv.{diffLv}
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
          const opts = Array.isArray(qObj.options) ? qObj.options : (Array.isArray(qObj.opts) ? qObj.opts : []);
          const ci = qObj.correct_index !== undefined ? Number(qObj.correct_index) : Number(qObj.a);
          const stem = String(qObj.question_text || qObj.q || '');
          return (
            <View key={wIdx} style={[styles.wrongItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.wrongStem, { color: theme.text }]} numberOfLines={2}>
                {wIdx + 1}. {stem}
              </Text>
              <Text style={styles.wrongPicked} numberOfLines={1}>
                Pilihanmu: {LETTERS[wi.pickedIndex] || '?'}. {opts[wi.pickedIndex] || '-'}
              </Text>
              <Text style={styles.wrongCorrect} numberOfLines={1}>
                Kunci Benar: {LETTERS[ci] || '?'}. {opts[ci] || '-'}
              </Text>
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

        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: bottomScrollPad }}>
          {loading ? (
            <View style={[styles.finishCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Image source={MOUNTAIN_ICONS.icon_compass} style={{ width: 64, height: 64 }} resizeMode="contain" />
              <ActivityIndicator size="small" color={COLORS.green} style={{ marginTop: 12 }} />
              <Text style={[styles.finishTitle, { color: theme.text }]}>Menyiapkan Soal Hibrida…</Text>
              <Text style={[styles.finishSub, { color: theme.muted, textAlign: 'center' }]}>
                Memilih paket soal anti-berulang sesuai kelas dan level gunungmu.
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
                Tanpa hukuman waktu tunggu! Evaluasi kekeliruanmu lalu langsung coba lagi dengan soal baru.
              </Text>

              {renderWrongReviewCard()}

              {typeof onRetry === 'function' && (
                <TactileButton
                  title="Coba Lagi Pos Ini"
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
                      { width: `${((idx + (picked !== null ? 1 : 0)) / Math.max(1, questions.length)) * 100}%` },
                    ]}
                  />
                </View>
                {Boolean(rawCurQ?.bloom_level) && (
                  <View style={[styles.bloomPill, { backgroundColor: isDark ? 'rgba(99,102,241,0.22)' : '#EEF2FF' }]}>
                    <Text style={[styles.bloomTxt, { color: isDark ? '#C7D2FE' : '#4338CA' }]}>{rawCurQ.bloom_level}</Text>
                  </View>
                )}
              </View>

              {/* Kotak Teks Soal + WAJIB Baris Sumber Soal tepat di bawah teks soal */}
              <View style={[styles.qCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.qText, { color: theme.text }]}>{qText}</Text>
                {renderSourceLine()}
              </View>

              <View style={{ gap: 10, marginTop: 14 }}>
                {qOpts.map((opt, oi) => {
                  const answered = picked !== null;
                  const isCorrectOpt = oi === qAnswerIdx;
                  const isPickedOpt = oi === picked;
                  let bg = theme.card;
                  let border = theme.border;
                  let txtColor = theme.text;
                  if (answered) {
                    if (isCorrectOpt) {
                      bg = theme.accentSoft;
                      border = COLORS.green;
                      txtColor = theme.accentDark;
                    } else if (isPickedOpt) {
                      bg = theme.dangerSoft;
                      border = COLORS.red;
                      txtColor = theme.danger;
                    }
                  }
                  return (
                    <TouchableOpacity
                      key={oi}
                      disabled={answered}
                      onPress={() => handleAnswer(oi)}
                      style={[styles.optBtn, { backgroundColor: bg, borderColor: border }]}
                    >
                      <View style={[styles.optKey, { backgroundColor: theme.elevated }, answered && isCorrectOpt && { backgroundColor: COLORS.green }]}>
                        <Text style={[styles.optKeyTxt, { color: theme.text }, answered && isCorrectOpt && { color: '#fff' }]}>
                          {LETTERS[oi]}
                        </Text>
                      </View>
                      <Text style={[styles.optLabel, { color: txtColor }]}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {picked !== null && (
                <View
                  style={[
                    styles.fbCard,
                    { backgroundColor: picked === qAnswerIdx ? theme.accentSoft : theme.dangerSoft },
                  ]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons
                      name={picked === qAnswerIdx ? 'checkmark-circle' : 'close-circle'}
                      size={16}
                      color={picked === qAnswerIdx ? theme.accentDark : theme.danger}
                    />
                    <Text
                      style={{
                        fontWeight: '900',
                        fontSize: 13.5,
                        flex: 1,
                        color: picked === qAnswerIdx ? theme.accentDark : theme.danger,
                      }}
                    >
                      {picked === qAnswerIdx
                        ? (combo >= 2 ? `Jawaban Benar! 🔥 Combo ×${combo} (+${(combo - 1) * 10} XP)` : tr('Jawaban Benar!'))
                        : `${hasOxygen ? 'Salah (-1 O₂) • ' : ''}${tr('Jawaban Tepat')}: ${LETTERS[qAnswerIdx]}`}
                    </Text>
                  </View>
                  <Text style={[styles.fbExp, { color: theme.textSecondary }]}>{qExp}</Text>
                  <TactileButton
                    title={
                      hasOxygen && oxygen <= 0
                        ? 'Lihat Status Oksigen'
                        : idx + 1 >= questions.length
                        ? tr('Lihat Hasil Akhir')
                        : tr('Soal Berikutnya')
                    }
                    onPress={handleNext}
                    color={picked === qAnswerIdx ? COLORS.green : COLORS.indigo}
                    borderBottomColor={picked === qAnswerIdx ? COLORS.greenDark : COLORS.indigoDark}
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
  comboPillTxt: { fontSize: 11.5, fontWeight: '900', color: '#FFFFFF' },
  o2EmptyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
    backgroundColor: '#FFE4E6',
  },
  o2EmptyBadgeTxt: { fontSize: 11.5, fontWeight: '900', color: '#BE123C' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  stepTxt: { fontSize: 12.5, fontWeight: '800', color: COLORS.muted },
  progTrack: { flex: 1, height: 8, backgroundColor: '#E2E8F0', borderRadius: 99, overflow: 'hidden' },
  progFill: { height: '100%', backgroundColor: COLORS.green, borderRadius: 99 },
  bloomPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  bloomTxt: { fontSize: 11, fontWeight: '900' },
  qCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  qText: { fontSize: 15.5, fontWeight: '800', color: COLORS.ink, lineHeight: 23.5 },
  sourceRow: {
    marginTop: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  sourceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 180,
  },
  sourceTxt: {
    fontSize: 12,
    fontWeight: '800',
    flexShrink: 1,
  },
  sourceLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  sourceLinkTxt: {
    fontSize: 11.5,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
  optBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 15,
    borderWidth: 2,
  },
  optKey: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optKeyTxt: { fontSize: 13, fontWeight: '900', color: COLORS.ink },
  optLabel: { flex: 1, fontSize: 14, fontWeight: '700', lineHeight: 20 },
  fbCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
  },
  fbExp: { marginTop: 6, fontSize: 13, fontWeight: '600', color: COLORS.ink2, lineHeight: 19 },
  finishCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    marginTop: 14,
  },
  finishTitle: { fontSize: 19, fontWeight: '900', color: COLORS.ink, marginTop: 10, textAlign: 'center' },
  finishSub: { fontSize: 13, fontWeight: '700', color: COLORS.muted, marginTop: 4 },
  starSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginTop: 14,
  },
  wrongCard: {
    width: '100%',
    marginTop: 16,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 8,
  },
  wrongTitle: { fontSize: 13, fontWeight: '900' },
  wrongItem: {
    padding: 9,
    borderRadius: 11,
    borderWidth: 1,
    gap: 3,
  },
  wrongStem: { fontSize: 12, fontWeight: '800', lineHeight: 17 },
  wrongPicked: { fontSize: 11.5, fontWeight: '700', color: '#BE123C' },
  wrongCorrect: { fontSize: 11.5, fontWeight: '800', color: '#047857' },
  quizAudioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  quizAudioTxt: {
    fontSize: 10.5,
    fontWeight: '900',
  },
});
