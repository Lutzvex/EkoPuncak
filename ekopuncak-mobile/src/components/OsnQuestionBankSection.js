// Paket Olimpiade OSN Ekonomi (OSN-K, OSN-P, OSN-N) untuk Layar Bank Soal HOTS Mobile
// Khusus Kelas 10 dan 11; progres terisolasi per akun (${uid}:ekopuncak_osn_progress_v1)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { OSN_ELIGIBLE_GRADES, OSN_QUESTIONS } from '../data/osn-ekonomi-data';
import {
  clearOsnProgressAsync,
  loadOsnProgressAsync,
  recordOsnAttemptAsync,
} from '../utils/osn-progress';
import { MIN_TOUCH_TARGET, radius, spacing } from '../theme/tokens';
import { StatusBarShield, triggerHaptic } from './ui';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const LEVELS_META = [
  { code: 'OSN-K', label: 'OSN-K (Kabupaten/Kota)', yearsRange: '2024-2025' },
  { code: 'OSN-P', label: 'OSN-P (Provinsi)', yearsRange: '2023-2025' },
  { code: 'OSN-N', label: 'OSN-N (Nasional)', yearsRange: '2024-2025' },
];

function getLevelColors(level, isDark) {
  if (level === 'OSN-N') {
    return isDark
      ? { bg: 'rgba(251, 191, 36, 0.18)', border: 'rgba(251, 191, 36, 0.40)', text: '#FDE68A' }
      : { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E' };
  }
  if (level === 'OSN-P') {
    return isDark
      ? { bg: 'rgba(56, 189, 248, 0.18)', border: 'rgba(56, 189, 248, 0.38)', text: '#7DD3FC' }
      : { bg: '#E0F2FE', border: '#7DD3FC', text: '#0369A1' };
  }
  return isDark
    ? { bg: 'rgba(52, 211, 153, 0.16)', border: 'rgba(52, 211, 153, 0.36)', text: '#6EE7B7' }
    : { bg: '#E8F6F0', border: '#A7F3D0', text: '#065F46' };
}

export default function OsnQuestionBankSection({
  grade,
  uid,
  theme,
  isDark,
}) {
  const insets = useSafeAreaInsets();
  const isEligible = OSN_ELIGIBLE_GRADES.includes(Number(grade));

  const [attempts, setAttempts] = useState({});
  const [yearFilter, setYearFilter] = useState('all');
  const [session, setSession] = useState(null); // { level, year, questions, index, finished }
  const [showTranslation, setShowTranslation] = useState(false);

  // Muat progres OSN khusus akun aktif
  useEffect(() => {
    let active = true;
    loadOsnProgressAsync(uid, AsyncStorage).then((prog) => {
      if (active) setAttempts(prog.attempts || {});
    });
    return () => {
      active = false;
    };
  }, [uid]);

  // Tutup dan reset sesi OSN secara reaktif saat kelas pindah ke 12
  useEffect(() => {
    if (!isEligible) {
      setSession(null);
      setShowTranslation(false);
      setYearFilter('all');
    }
  }, [isEligible, grade]);

  // Auto-reset toggle terjemahan Bahasa Indonesia setiap kali soal berpindah
  const currentQuestionId = session?.questions?.[session.index]?.id || null;
  useEffect(() => {
    setShowTranslation(false);
  }, [currentQuestionId, session?.index, session?.finished]);

  const availableYears = useMemo(() => {
    return Array.from(new Set(OSN_QUESTIONS.map((q) => Number(q.year)).filter(Boolean))).sort((a, b) => b - a);
  }, []);

  const getFilteredQuestions = useCallback((level, yr) => {
    return OSN_QUESTIONS.filter((q) => {
      if (level !== 'all' && q.level !== level) return false;
      if (yr !== 'all' && String(q.year) !== String(yr)) return false;
      return true;
    });
  }, []);

  const overallStats = useMemo(() => {
    const total = OSN_QUESTIONS.length;
    const done = OSN_QUESTIONS.filter((q) => Boolean(attempts[q.id])).length;
    const correct = OSN_QUESTIONS.filter((q) => attempts[q.id]?.isCorrect).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, correct, pct };
  }, [attempts]);

  const startSession = useCallback((level) => {
    if (!isEligible) return;
    const list = getFilteredQuestions(level, yearFilter);
    if (!list.length) return;
    triggerHaptic('selection');
    setShowTranslation(false);
    setSession({
      level,
      year: yearFilter,
      questions: list,
      index: 0,
      finished: false,
    });
  }, [getFilteredQuestions, isEligible, yearFilter]);

  const handlePickOption = useCallback(async (q, optionIndex) => {
    if (!q || !q.id || attempts[q.id]) return;
    triggerHaptic('light');
    const res = await recordOsnAttemptAsync(uid, q, optionIndex, AsyncStorage);
    if (res && res.attempts) {
      setAttempts(res.attempts);
    }
  }, [attempts, uid]);

  const handleResetAll = useCallback(async () => {
    triggerHaptic('selection');
    const cleared = await clearOsnProgressAsync(uid, AsyncStorage);
    setAttempts(cleared.attempts || {});
  }, [uid]);

  const handleRestartSession = useCallback(async () => {
    if (!session) return;
    triggerHaptic('selection');
    const qIds = session.questions.map((item) => item.id);
    const updated = await clearOsnProgressAsync(uid, AsyncStorage, qIds);
    setAttempts(updated.attempts || {});
    setShowTranslation(false);
    setSession((prev) => (prev ? { ...prev, index: 0, finished: false } : null));
  }, [session, uid]);

  if (!isEligible) {
    return null;
  }

  const surfaceBg = isDark ? '#131F1A' : '#FFFFFF';
  const subSurfaceBg = isDark ? '#0B1310' : '#F8FAF7';
  const borderCol = isDark ? '#253831' : '#DCE6DF';
  const primaryBg = isDark ? '#34D399' : '#047857';
  const primaryInk = isDark ? '#04261B' : '#FFFFFF';
  const pinePill = getLevelColors('OSN-K', isDark);
  const goldPill = getLevelColors('OSN-N', isDark);
  const skyPill = getLevelColors('OSN-P', isDark);
  const filteredAllCount = getFilteredQuestions('all', yearFilter).length;

  const activeQ = session && !session.finished ? session.questions[session.index] : null;
  const activeAttempt = activeQ ? attempts[activeQ.id] || null : null;
  const sessionAnswered = session ? session.questions.filter((q) => Boolean(attempts[q.id])).length : 0;
  const sessionCorrect = session ? session.questions.filter((q) => attempts[q.id]?.isCorrect).length : 0;
  const sessionWrong = sessionAnswered - sessionCorrect;
  const sessionPct = session && session.questions.length > 0
    ? Math.round((sessionCorrect / session.questions.length) * 100)
    : 0;
  const topModalPad = Platform.OS === 'android' ? Math.max(insets.top + 8, 20) : Math.max(insets.top + 4, 16);
  const bottomModalPad = Math.max(insets.bottom, 16);

  return (
    <View
      testID="osn-bank-section"
      style={[
        styles.shell,
        {
          backgroundColor: surfaceBg,
          borderColor: isDark ? '#2A4339' : '#A7F3D0',
        },
      ]}
    >
      {/* Kartu Paket Olimpiade OSN Ekonomi */}
      <View style={styles.pillRow}>
        <View style={[styles.pill, { backgroundColor: goldPill.bg, borderColor: goldPill.border }]}>
          <Text style={[styles.pillTxt, { color: goldPill.text }]}>PAKET OLIMPIADE</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
          <Text style={[styles.pillTxt, { color: pinePill.text }]}>100% Naskah Resmi Puspresnas</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: skyPill.bg, borderColor: skyPill.border }]}>
          <Text style={[styles.pillTxt, { color: skyPill.text }]}>
            {`Progres ${overallStats.done}/${overallStats.total}`}
          </Text>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        Paket Olimpiade: OSN Ekonomi (75 Soal Asli Puspresnas)
      </Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary || theme.muted }]}>
        Khusus Kelas 10 &amp; 11. Tersimpan terpisah per akun sehingga tidak mengubah persentase paket kurikulum reguler.
      </Text>

      {/* Progress Bar */}
      <View style={{ gap: 6 }}>
        <View style={[styles.progTrack, { backgroundColor: isDark ? '#1F2F28' : '#E2E8F0' }]}>
          <View style={[styles.progFill, { width: `${overallStats.pct}%`, backgroundColor: primaryBg }]} />
        </View>
        <View style={styles.rowBetween}>
          <Text style={[styles.metaTxt, { color: theme.muted }]}>
            {`Terjawab: ${overallStats.done}/${overallStats.total} (${overallStats.pct}%)`}
          </Text>
          <Text style={[styles.metaTxt, { color: theme.muted }]}>
            {`Benar: ${overallStats.correct}`}
          </Text>
        </View>
      </View>

      {/* Filter Tahun */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            triggerHaptic('selection');
            setYearFilter('all');
          }}
          accessibilityRole="button"
          accessibilityState={{ selected: yearFilter === 'all' }}
          style={[
            styles.filterChip,
            {
              backgroundColor: yearFilter === 'all' ? primaryBg : subSurfaceBg,
              borderColor: yearFilter === 'all' ? primaryBg : borderCol,
            },
          ]}
        >
          <Text style={[styles.filterChipTxt, { color: yearFilter === 'all' ? primaryInk : theme.text }]}>
            {`Semua Tahun (${overallStats.total})`}
          </Text>
        </TouchableOpacity>
        {availableYears.map((yr) => {
          const active = String(yearFilter) === String(yr);
          const cnt = OSN_QUESTIONS.filter((q) => Number(q.year) === yr).length;
          return (
            <TouchableOpacity
              key={yr}
              activeOpacity={0.85}
              onPress={() => {
                triggerHaptic('selection');
                setYearFilter(String(yr));
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? primaryBg : subSurfaceBg,
                  borderColor: active ? primaryBg : borderCol,
                },
              ]}
            >
              <Text style={[styles.filterChipTxt, { color: active ? primaryInk : theme.text }]}>
                {`${yr} (${cnt})`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* 3 Jenjang OSN */}
      <View style={{ gap: 10 }}>
        {LEVELS_META.map((lv) => {
          const lvCol = getLevelColors(lv.code, isDark);
          const lvAll = OSN_QUESTIONS.filter((q) => q.level === lv.code);
          const lvFiltered = getFilteredQuestions(lv.code, yearFilter);
          const lvDone = lvAll.filter((q) => Boolean(attempts[q.id])).length;
          const lvCorrect = lvAll.filter((q) => attempts[q.id]?.isCorrect).length;
          const lvPct = lvAll.length > 0 ? Math.round((lvDone / lvAll.length) * 100) : 0;
          const disabled = lvFiltered.length === 0;
          return (
            <View
              key={lv.code}
              style={[styles.levelCard, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
            >
              <View style={styles.rowBetween}>
                <View style={[styles.pill, { backgroundColor: lvCol.bg, borderColor: lvCol.border }]}>
                  <Text style={[styles.pillTxt, { color: lvCol.text }]}>{lv.code}</Text>
                </View>
                <Text style={[styles.metaTxt, { color: theme.muted }]}>
                  {`${lvAll.length} soal (${lv.yearsRange})`}
                </Text>
              </View>
              <Text style={[styles.levelTitle, { color: theme.text }]}>{lv.label}</Text>
              <Text style={[styles.metaTxt, { color: theme.textSecondary || theme.muted }]}>
                {`Progres: ${lvDone}/${lvAll.length}${lvDone > 0 ? ` · ${lvCorrect} benar` : ''}`}
              </Text>
              <View style={[styles.progTrack, { backgroundColor: isDark ? '#1F2F28' : '#E2E8F0' }]}>
                <View style={[styles.progFill, { width: `${lvPct}%`, backgroundColor: primaryBg }]} />
              </View>
              <TouchableOpacity
                activeOpacity={0.85}
                disabled={disabled}
                onPress={() => startSession(lv.code)}
                accessibilityRole="button"
                accessibilityState={{ disabled }}
                style={[
                  styles.ctaBtn,
                  {
                    backgroundColor: primaryBg,
                    opacity: disabled ? 0.5 : 1,
                  },
                ]}
              >
                <Ionicons name="play-circle-outline" size={18} color={primaryInk} />
                <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>
                  {disabled ? `0 Soal di Tahun ${yearFilter}` : `Latihan ${lv.code} (${lvFiltered.length} Soal)`}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      <View style={styles.footerActionRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          disabled={filteredAllCount === 0}
          onPress={() => startSession('all')}
          accessibilityRole="button"
          style={[
            styles.secondaryBtn,
            {
              flex: 1,
              backgroundColor: goldPill.bg,
              borderColor: goldPill.border,
              opacity: filteredAllCount === 0 ? 0.5 : 1,
            },
          ]}
        >
          <Ionicons name="layers-outline" size={17} color={goldPill.text} />
          <Text style={[styles.secondaryBtnTxt, { color: goldPill.text }]} numberOfLines={1}>
            {`Semua Jenjang (${filteredAllCount})`}
          </Text>
        </TouchableOpacity>

        {overallStats.done > 0 ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleResetAll}
            accessibilityRole="button"
            style={[
              styles.secondaryBtn,
              {
                backgroundColor: subSurfaceBg,
                borderColor: borderCol,
              },
            ]}
          >
            <Ionicons name="refresh-outline" size={17} color={theme.text} />
            <Text style={[styles.secondaryBtnTxt, { color: theme.text }]}>Reset</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Modal Latihan Soal OSN Ekonomi */}
      <Modal
        visible={Boolean(session)}
        animationType="slide"
        onRequestClose={() => setSession(null)}
      >
        <View style={[styles.modalRoot, { backgroundColor: theme.bg || subSurfaceBg }]}>
          <StatusBarShield />
          <View
            style={[
              styles.modalHeader,
              {
                paddingTop: topModalPad,
                backgroundColor: surfaceBg,
                borderBottomColor: borderCol,
              },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setSession(null)}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke Bank Soal"
              style={[styles.headerBackBtn, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
            >
              <Ionicons name="arrow-back" size={18} color={theme.text} />
              <Text style={[styles.headerBackTxt, { color: theme.text }]}>Kembali</Text>
            </TouchableOpacity>

            <View style={{ flex: 1, minWidth: 0, alignItems: 'center' }}>
              <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
                {session?.level === 'all' ? 'OSN Ekonomi' : (session?.level || 'OSN Ekonomi')}
              </Text>
              {session && !session.finished ? (
                <Text style={[styles.metaTxt, { color: theme.muted }]}>
                  {`Soal ${session.index + 1}/${session.questions.length} · Benar ${sessionCorrect}/${sessionAnswered}`}
                </Text>
              ) : null}
            </View>

            {session && !session.finished ? (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setSession((prev) => (prev ? { ...prev, finished: true } : null))}
                accessibilityRole="button"
                style={[styles.headerActionBtn, { backgroundColor: goldPill.bg, borderColor: goldPill.border }]}
              >
                <Text style={[styles.pillTxt, { color: goldPill.text }]}>Skor</Text>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 52 }} />
            )}
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: spacing.base || 16,
              paddingBottom: bottomModalPad + 24,
              gap: 14,
            }}
            showsVerticalScrollIndicator={false}
          >
            {session && session.finished ? (
              <View style={[styles.qCard, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
                <Text style={[styles.title, { color: theme.text }]}>Ringkasan Latihan OSN Ekonomi</Text>
                <Text style={[styles.subtitle, { color: theme.textSecondary || theme.muted }]}>
                  Progres latihan tersimpan otomatis ke akunmu secara terpisah dari paket kurikulum reguler.
                </Text>
                <View style={styles.summaryRow}>
                  <View style={[styles.summaryTile, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}>
                    <Text style={[styles.summaryLbl, { color: theme.muted }]}>SKOR</Text>
                    <Text style={[styles.summaryBig, { color: primaryBg }]}>{`${sessionPct}%`}</Text>
                  </View>
                  <View style={[styles.summaryTile, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}>
                    <Text style={[styles.summaryLbl, { color: theme.muted }]}>BENAR</Text>
                    <Text style={[styles.summaryBig, { color: theme.text }]}>{`${sessionCorrect}/${sessionAnswered}`}</Text>
                  </View>
                  <View style={[styles.summaryTile, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}>
                    <Text style={[styles.summaryLbl, { color: theme.muted }]}>SALAH</Text>
                    <Text style={[styles.summaryBig, { color: theme.text }]}>{String(sessionWrong)}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setSession((prev) => (prev ? { ...prev, finished: false, index: 0 } : null))}
                  style={[styles.ctaBtn, { backgroundColor: primaryBg }]}
                >
                  <Ionicons name="eye-outline" size={18} color={primaryInk} />
                  <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>Tinjau Soal &amp; Pembahasan</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleRestartSession}
                  style={[styles.secondaryBtn, { backgroundColor: goldPill.bg, borderColor: goldPill.border }]}
                >
                  <Ionicons name="refresh-outline" size={17} color={goldPill.text} />
                  <Text style={[styles.secondaryBtnTxt, { color: goldPill.text }]}>Ulangi Sesi Ini</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setSession(null)}
                  style={[styles.secondaryBtn, { backgroundColor: subSurfaceBg, borderColor: borderCol }]}
                >
                  <Text style={[styles.secondaryBtnTxt, { color: theme.text }]}>Kembali ke Bank Soal</Text>
                </TouchableOpacity>
              </View>
            ) : activeQ ? (
              <View style={[styles.qCard, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
                {/* Lencana Atribusi Sumber Transparan */}
                <View style={styles.pillRow}>
                  {(() => {
                    const lvCol = getLevelColors(activeQ.level, isDark);
                    return (
                      <View style={[styles.pill, { backgroundColor: lvCol.bg, borderColor: lvCol.border }]}>
                        <Text style={[styles.pillTxt, { color: lvCol.text }]}>
                          {`${activeQ.level} ${activeQ.year} · #${activeQ.questionNumber}`}
                        </Text>
                      </View>
                    );
                  })()}
                  <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
                    <Text style={[styles.pillTxt, { color: pinePill.text }]}>
                      {activeQ.keySource === 'official_key' ? 'Kunci Resmi' : 'Terverifikasi Matematis'}
                    </Text>
                  </View>
                  {activeQ.topic ? (
                    <View style={[styles.pill, { backgroundColor: skyPill.bg, borderColor: skyPill.border }]}>
                      <Text style={[styles.pillTxt, { color: skyPill.text }]}>{activeQ.topic}</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.sourceSub, { color: theme.muted }]}>{activeQ.sourceName}</Text>

                {/* Teks Soal Asli */}
                <Text style={[styles.promptTxt, { color: theme.text }]}>{activeQ.prompt}</Text>

                {/* Tabel Terstruktur jika ada */}
                {activeQ.media && activeQ.media.type === 'table' ? (
                  <View style={{ gap: 6 }}>
                    {activeQ.media.title ? (
                      <Text style={[styles.tableTitle, { color: theme.text }]}>{activeQ.media.title}</Text>
                    ) : null}
                    <ScrollView horizontal showsHorizontalScrollIndicator>
                      <View style={[styles.tableBox, { borderColor: borderCol }]}>
                        {Array.isArray(activeQ.media.headers) ? (
                          <View style={[styles.tableRow, { backgroundColor: subSurfaceBg, borderBottomColor: borderCol }]}>
                            {activeQ.media.headers.map((h, hi) => (
                              <Text
                                key={`th-${hi}`}
                                style={[styles.tableHeaderCell, { color: theme.text }]}
                              >
                                {String(h)}
                              </Text>
                            ))}
                          </View>
                        ) : null}
                        {(Array.isArray(activeQ.media.rows) ? activeQ.media.rows : []).map((row, ri) => (
                          <View key={`tr-${ri}`} style={[styles.tableRow, { borderBottomColor: borderCol }]}>
                            {(Array.isArray(row) ? row : []).map((cell, ci) => (
                              <Text
                                key={`td-${ri}-${ci}`}
                                style={[styles.tableCell, { color: theme.textSecondary || theme.text }]}
                              >
                                {String(cell)}
                              </Text>
                            ))}
                          </View>
                        ))}
                      </View>
                    </ScrollView>
                    {activeQ.media.caption ? (
                      <Text style={[styles.metaTxt, { color: theme.muted }]}>{activeQ.media.caption}</Text>
                    ) : null}
                  </View>
                ) : null}

                {/* Toggle Terjemahan ID (>= 48dp, otomatis reset tertutup saat pindah soal) */}
                {activeQ.translationId ? (
                  <View style={{ gap: 8 }}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => {
                        triggerHaptic('selection');
                        setShowTranslation((prev) => !prev);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: showTranslation }}
                      style={[
                        styles.translationBtn,
                        {
                          backgroundColor: skyPill.bg,
                          borderColor: skyPill.border,
                        },
                      ]}
                    >
                      <Ionicons name="language-outline" size={18} color={skyPill.text} />
                      <Text style={[styles.translationBtnTxt, { color: skyPill.text }]}>
                        {showTranslation ? 'Sembunyikan Terjemahan ID' : 'Lihat Terjemahan ID'}
                      </Text>
                    </TouchableOpacity>
                    {showTranslation ? (
                      <View
                        style={[
                          styles.translationBox,
                          {
                            backgroundColor: isDark ? '#0F2438' : '#E0F2FE',
                            borderColor: isDark ? 'rgba(56, 189, 248, 0.40)' : '#7DD3FC',
                          },
                        ]}
                      >
                        <Text style={[styles.sectionKicker, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>
                          TERJEMAHAN BAHASA INDONESIA
                        </Text>
                        <Text style={[styles.translationCopy, { color: isDark ? '#E0F2FE' : '#0C4A6E' }]}>
                          {activeQ.translationId}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}

                {/* Pilihan Jawaban A-E */}
                <View style={{ gap: 10 }}>
                  {(Array.isArray(activeQ.options) ? activeQ.options : []).map((opt, idx) => {
                    const isAnswer = idx === Number(activeQ.answerIndex);
                    const isPicked = activeAttempt && Number(activeAttempt.selectedIndex) === idx;
                    let optBg = subSurfaceBg;
                    let optBorder = borderCol;
                    let optText = theme.text;
                    let badgeBg = isDark ? '#1F2F28' : '#E2E8F0';
                    let badgeTxt = theme.text;

                    if (activeAttempt) {
                      if (isAnswer) {
                        optBg = isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5';
                        optBorder = isDark ? '#34D399' : '#047857';
                        optText = isDark ? '#D1FAE5' : '#064E3B';
                        badgeBg = isDark ? '#34D399' : '#047857';
                        badgeTxt = isDark ? '#04261B' : '#FFFFFF';
                      } else if (isPicked) {
                        optBg = isDark ? 'rgba(239, 68, 68, 0.18)' : '#FEF2F2';
                        optBorder = isDark ? '#F87171' : '#DC2626';
                        optText = isDark ? '#FEE2E2' : '#991B1B';
                        badgeBg = isDark ? '#F87171' : '#DC2626';
                        badgeTxt = isDark ? '#2A0808' : '#FFFFFF';
                      }
                    }

                    return (
                      <TouchableOpacity
                        key={`${activeQ.id}-opt-${idx}`}
                        activeOpacity={0.85}
                        disabled={Boolean(activeAttempt)}
                        onPress={() => handlePickOption(activeQ, idx)}
                        accessibilityRole="button"
                        style={[
                          styles.optBtn,
                          {
                            backgroundColor: optBg,
                            borderColor: optBorder,
                          },
                        ]}
                      >
                        <View style={[styles.optLetter, { backgroundColor: badgeBg }]}>
                          <Text style={[styles.optLetterTxt, { color: badgeTxt }]}>
                            {LETTERS[idx] || String(idx + 1)}
                          </Text>
                        </View>
                        <Text style={[styles.optTxt, { color: optText }]}>{opt}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Pembahasan Bahasa Indonesia */}
                {activeAttempt ? (
                  <View
                    style={[
                      styles.solutionBox,
                      {
                        backgroundColor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5',
                        borderColor: isDark ? 'rgba(52, 211, 153, 0.36)' : '#A7F3D0',
                      },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text style={[styles.solutionStatus, { color: isDark ? '#6EE7B7' : '#064E3B' }]}>
                        {activeAttempt.isCorrect ? 'Jawaban Benar' : 'Jawaban Belum Tepat'}
                      </Text>
                      <View style={[styles.pill, { backgroundColor: pinePill.bg, borderColor: pinePill.border }]}>
                        <Text style={[styles.pillTxt, { color: pinePill.text }]}>
                          {`Kunci: ${LETTERS[Number(activeQ.answerIndex)] || '-'}`}
                        </Text>
                      </View>
                    </View>

                    {activeQ.formulaHint ? (
                      <View style={[styles.formulaBox, { backgroundColor: surfaceBg, borderColor: borderCol }]}>
                        <Text style={[styles.sectionKicker, { color: theme.muted }]}>RUMUS &amp; PRINSIP INTI</Text>
                        <Text style={[styles.solutionCopy, { color: theme.text }]}>{activeQ.formulaHint}</Text>
                      </View>
                    ) : null}

                    <Text style={[styles.sectionKicker, { color: isDark ? '#6EE7B7' : '#065F46' }]}>
                      PEMBAHASAN BAHASA INDONESIA
                    </Text>
                    {(Array.isArray(activeQ.solution) && activeQ.solution.length > 0
                      ? activeQ.solution
                      : [activeQ.explanation || '']
                    ).map((step, si) => (
                      <Text
                        key={`${activeQ.id}-sol-${si}`}
                        style={[styles.solutionCopy, { color: isDark ? '#D1FAE5' : '#064E3B' }]}
                      >
                        {`${si + 1}. ${step}`}
                      </Text>
                    ))}
                  </View>
                ) : null}

                {/* Navigasi Sebelumnya / Berikutnya */}
                <View style={styles.navRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={session.index <= 0}
                    onPress={() => {
                      triggerHaptic('selection');
                      setShowTranslation(false);
                      setSession((prev) => (prev && prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev));
                    }}
                    accessibilityRole="button"
                    style={[
                      styles.secondaryBtn,
                      {
                        flex: 1,
                        backgroundColor: subSurfaceBg,
                        borderColor: borderCol,
                        opacity: session.index <= 0 ? 0.45 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="chevron-back" size={18} color={theme.text} />
                    <Text style={[styles.secondaryBtnTxt, { color: theme.text }]}>Sebelumnya</Text>
                  </TouchableOpacity>

                  {session.index < session.questions.length - 1 ? (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => {
                        triggerHaptic('selection');
                        setShowTranslation(false);
                        setSession((prev) =>
                          prev && prev.index < prev.questions.length - 1
                            ? { ...prev, index: prev.index + 1 }
                            : prev
                        );
                      }}
                      accessibilityRole="button"
                      style={[styles.ctaBtn, { flex: 1, backgroundColor: primaryBg }]}
                    >
                      <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>Berikutnya</Text>
                      <Ionicons name="chevron-forward" size={18} color={primaryInk} />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => {
                        triggerHaptic('selection');
                        setShowTranslation(false);
                        setSession((prev) => (prev ? { ...prev, finished: true } : null));
                      }}
                      accessibilityRole="button"
                      style={[styles.ctaBtn, { flex: 1, backgroundColor: primaryBg }]}
                    >
                      <Text style={[styles.ctaBtnTxt, { color: primaryInk }]}>Lihat Skor</Text>
                      <Ionicons name="checkmark-circle-outline" size={18} color={primaryInk} />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Strip Nomor Soal */}
                <View style={{ gap: 8, marginTop: 4 }}>
                  <Text style={[styles.sectionKicker, { color: theme.muted }]}>
                    {`NAVIGASI SOAL (${session.questions.length})`}
                  </Text>
                  <View style={styles.dotGrid}>
                    {session.questions.map((item, idx) => {
                      const att = attempts[item.id];
                      const isCur = idx === session.index;
                      let dBg = subSurfaceBg;
                      let dBorder = borderCol;
                      let dTxt = theme.text;
                      if (isCur) {
                        dBg = skyPill.bg;
                        dBorder = skyPill.border;
                        dTxt = skyPill.text;
                      } else if (att) {
                        if (att.isCorrect) {
                          dBg = pinePill.bg;
                          dBorder = pinePill.border;
                          dTxt = pinePill.text;
                        } else {
                          dBg = isDark ? 'rgba(239, 68, 68, 0.22)' : '#FEE2E2';
                          dBorder = isDark ? '#F87171' : '#DC2626';
                          dTxt = isDark ? '#FCA5A5' : '#991B1B';
                        }
                      }
                      return (
                        <TouchableOpacity
                          key={item.id}
                          activeOpacity={0.85}
                          onPress={() => {
                            triggerHaptic('selection');
                            setShowTranslation(false);
                            setSession((prev) => (prev ? { ...prev, index: idx } : null));
                          }}
                          accessibilityRole="button"
                          accessibilityLabel={`Soal ${idx + 1}`}
                          style={[styles.navDot, { backgroundColor: dBg, borderColor: dBorder }]}
                        >
                          <Text style={[styles.navDotTxt, { color: dTxt }]}>{String(idx + 1)}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderRadius: radius.card || 20,
    padding: spacing.base || 16,
    gap: 12,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  pillTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  progTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progFill: {
    height: '100%',
    borderRadius: 999,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    gap: 8,
    paddingRight: 8,
  },
  filterChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    justifyContent: 'center',
  },
  filterChipTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  levelCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 13,
    gap: 8,
  },
  levelTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  ctaBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaBtnTxt: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  footerActionRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  secondaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnTxt: {
    fontSize: 13,
    fontWeight: '800',
    flexShrink: 1,
  },
  modalRoot: {
    flex: 1,
  },
  modalHeader: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerBackBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  headerBackTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '900',
  },
  headerActionBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qCard: {
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  sourceSub: {
    fontSize: 12,
    fontWeight: '700',
  },
  promptTxt: {
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 23,
  },
  tableTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  tableBox: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tableHeaderCell: {
    minWidth: 96,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    fontWeight: '900',
  },
  tableCell: {
    minWidth: 96,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12.5,
    fontWeight: '600',
  },
  translationBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  translationBtnTxt: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  translationBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  translationCopy: {
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 20,
  },
  optBtn: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  optLetter: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optLetterTxt: {
    fontSize: 13,
    fontWeight: '900',
  },
  optTxt: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20.5,
  },
  solutionBox: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  solutionStatus: {
    fontSize: 14.5,
    fontWeight: '900',
  },
  formulaBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  solutionCopy: {
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 20,
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  dotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  navDot: {
    minWidth: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDotTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryTile: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  summaryLbl: {
    fontSize: 11,
    fontWeight: '800',
  },
  summaryBig: {
    fontSize: 22,
    fontWeight: '900',
  },
});
