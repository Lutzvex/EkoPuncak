// Modular Step Modals for EkoPuncak Mobile v1.5.6 (Web v1.5.6d parity)
// Includes: ConceptStepModal, ChestStepModal, MatchGameModal, JumpTestConfirmModal

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getRakaPathAsset } from '../data/raka-path-assets';
import { getMatchPairsForTopic } from '../data/mountain-chapter-config';
import {
  cleanTipText,
  resolveCurriculumChapters,
  stripTagsPlain,
} from '../utils/mountain-path-helpers';
import { triggerHaptic } from './ui';
import { playSfx } from '../core/expedition-audio';

function shuffleArrayCopy(list) {
  const arr = Array.isArray(list) ? list.slice() : [];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function ModalFrame({ visible, onClose, theme, isDark, maxHeightRatio = 0.88, children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Tutup modal" />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.card,
              borderColor: isDark ? '#334155' : '#E2E8F0',
              maxHeight: `${Math.round(maxHeightRatio * 100)}%`,
              marginTop: Math.max(insets.top, 16) + 8,
              marginBottom: Math.max(insets.bottom, 14) + 8,
            },
          ]}
        >
          {children}
        </View>
      </View>
    </Modal>
  );
}

/* ==================== 1. CONCEPT STEP MODAL (STEP 1) ==================== */
export function ConceptStepModal({
  visible,
  mountain,
  posIndex = 1,
  step,
  grade = 11,
  chapterTitle = '',
  stageHeading = '',
  allChapters = [],
  posUnlocked = true,
  alreadyDone = false,
  theme,
  isDark,
  hapticsOn = true,
  onComplete,
  onRequestJumpTest,
  onClose,
}) {
  const conceptData = useMemo(() => {
    const chapterIds = (step && step.conceptRef && step.conceptRef.chapterIds) || [];
    const matched = resolveCurriculumChapters(chapterIds, grade, allChapters);
    const keyPoints = [];
    const formulas = [];
    let example = null;

    matched.forEach((ch) => {
      if (Array.isArray(ch.keyPoints)) {
        ch.keyPoints.forEach((kp) => {
          const clean = stripTagsPlain(kp);
          if (clean && !keyPoints.includes(clean)) keyPoints.push(clean);
        });
      }
      if (!keyPoints.length && Array.isArray(ch.sections)) {
        ch.sections.forEach((sec) => {
          const clean = stripTagsPlain(`${sec?.h ? `${sec.h}: ` : ''}${sec?.p || ''}`);
          if (clean) keyPoints.push(clean);
        });
      }
      if (Array.isArray(ch.formulas)) {
        ch.formulas.forEach((f) => {
          if (f && (f.f || f.name)) formulas.push(f);
        });
      }
      if (!example && ch.example && ch.example.q) {
        example = ch.example;
      }
    });

    if (!keyPoints.length) {
      const fallbackPairs = getMatchPairsForTopic(
        (step && step.conceptRef && step.conceptRef.primaryTopics) || [],
        grade,
        4
      );
      if (fallbackPairs.length) {
        fallbackPairs.forEach((pair) => {
          keyPoints.push(`${pair.term}: ${pair.match}`);
        });
      } else {
        keyPoints.push(
          `Pahami konsep inti bab ${chapterTitle || mountain?.name || 'Ekonomi'} sebelum mengerjakan soal latihan.`,
          'Perhatikan hubungan sebab akibat antara variabel ekonomi, grafik, dan rumus hitungan.',
          'Catat istilah kunci agar lebih cepat saat masuk sesi Kasus & Hitungan serta Uji Puncak Pos.'
        );
      }
    }

    return {
      keyPoints: keyPoints.slice(0, 6),
      formulas: formulas.slice(0, 4),
      example,
      subtitle: matched[0]?.subtitle ? stripTagsPlain(matched[0].subtitle) : '',
    };
  }, [allChapters, chapterTitle, grade, mountain?.name, step]);

  const xpReward = Number(step?.xpReward) || 15;

  return (
    <ModalFrame visible={visible} onClose={onClose} theme={theme} isDark={isDark}>
      <View style={styles.headerRow}>
        <View style={[styles.badgePill, { backgroundColor: isDark ? '#064E3B' : '#DCFCE7' }]}>
          <Ionicons name="book-outline" size={13} color={isDark ? '#6EE7B7' : '#15803D'} />
          <Text style={[styles.badgeTxt, { color: isDark ? '#6EE7B7' : '#15803D' }]}>
            POS {posIndex} · PAHAMI KONSEP
          </Text>
        </View>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          style={[styles.closeIconBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
        >
          <Ionicons name="close" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
      >
        <View
          style={[
            styles.heroBox,
            {
              backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              borderColor: theme.border,
            },
          ]}
        >
          <Image source={getRakaPathAsset('study')} style={styles.heroRaka} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, { color: theme.accent }]}>
              KELAS {grade} · {chapterTitle || mountain?.name}
            </Text>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              {stageHeading || chapterTitle || 'Pahami Konsep Inti'}
            </Text>
            {conceptData.subtitle ? (
              <Text style={[styles.heroSub, { color: theme.muted }]} numberOfLines={3}>
                {conceptData.subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: theme.text }]}>Poin Kunci Bab Ini</Text>
        <View style={{ gap: 8 }}>
          {conceptData.keyPoints.map((pt, i) => (
            <View
              key={i}
              style={[
                styles.pointRow,
                {
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={[styles.pointNum, { backgroundColor: theme.accent }]}>
                <Text style={styles.pointNumTxt}>{i + 1}</Text>
              </View>
              <Text style={[styles.pointTxt, { color: theme.text }]}>{pt}</Text>
            </View>
          ))}
        </View>

        {conceptData.formulas.length > 0 ? (
          <>
            <Text style={[styles.sectionLabel, { color: theme.text, marginTop: 6 }]}>
              Rumus & Persamaan Penting
            </Text>
            <View style={{ gap: 8 }}>
              {conceptData.formulas.map((fm, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.formulaCard,
                    {
                      backgroundColor: isDark ? '#172554' : '#EFF6FF',
                      borderColor: isDark ? '#1D4ED8' : '#BFDBFE',
                    },
                  ]}
                >
                  {fm.name ? (
                    <Text style={[styles.formulaName, { color: isDark ? '#93C5FD' : '#1D4ED8' }]}>
                      {stripTagsPlain(fm.name)}
                    </Text>
                  ) : null}
                  <Text style={[styles.formulaEq, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                    {stripTagsPlain(fm.f)}
                  </Text>
                  {fm.note ? (
                    <Text style={[styles.formulaNote, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                      {stripTagsPlain(fm.note)}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>
          </>
        ) : null}

        {conceptData.example ? (
          <View
            style={[
              styles.exampleCard,
              {
                backgroundColor: isDark ? '#052E16' : '#F0FDF4',
                borderColor: isDark ? '#15803D' : '#BBF7D0',
              },
            ]}
          >
            <Text style={[styles.formulaName, { color: isDark ? '#86EFAC' : '#15803D' }]}>
              Contoh Singkat
            </Text>
            <Text style={[styles.pointTxt, { color: theme.text, fontWeight: '700' }]}>
              {stripTagsPlain(conceptData.example.q)}
            </Text>
            {conceptData.example.a ? (
              <Text style={[styles.formulaNote, { color: isDark ? '#A7F3D0' : '#065F46', marginTop: 4 }]}>
                Jawaban: {stripTagsPlain(conceptData.example.a)}
              </Text>
            ) : null}
          </View>
        ) : null}

        {!posUnlocked ? (
          <View
            style={[
              styles.infoBanner,
              {
                backgroundColor: isDark ? '#422006' : '#FEF3C7',
                borderColor: isDark ? '#B45309' : '#FCD34D',
              },
            ]}
          >
            <Ionicons name="lock-closed-outline" size={16} color={isDark ? '#FDE68A' : '#B45309'} />
            <Text style={[styles.infoBannerTxt, { color: isDark ? '#FEF3C7' : '#92400E' }]}>
              Pos {posIndex} masih terkunci. Kamu bebas membaca materinya sekarang, atau ikuti Tes Loncat Pos untuk langsung membuka Pos ini.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
        {!posUnlocked ? (
          <>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.btnSecondary, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
            >
              <Text style={[styles.btnSecondaryTxt, { color: theme.text }]}>Tutup</Text>
            </TouchableOpacity>
            {typeof onRequestJumpTest === 'function' ? (
              <TouchableOpacity
                onPress={() => {
                  if (hapticsOn) triggerHaptic('selection');
                  onRequestJumpTest();
                }}
                style={[styles.btnPrimary, { backgroundColor: '#F59E0B', flex: 1 }]}
              >
                <Ionicons name="play-forward" size={16} color="#FFFFFF" />
                <Text style={styles.btnPrimaryTxt}>Tes Loncat Pos {posIndex}</Text>
              </TouchableOpacity>
            ) : null}
          </>
        ) : (
          <TouchableOpacity
            onPress={() => {
              if (hapticsOn) triggerHaptic('success');
              onComplete?.();
            }}
            style={[styles.btnPrimary, { backgroundColor: '#15803D', flex: 1 }]}
          >
            <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
            <Text style={styles.btnPrimaryTxt}>
              {alreadyDone ? 'Tutup & Lanjut Mendaki' : `Saya Paham (+${xpReward} XP)`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ModalFrame>
  );
}

/* ==================== 2. CHEST STEP MODAL (STEP 4) ==================== */
export function ChestStepModal({
  visible,
  posIndex = 1,
  step,
  alreadyClaimed = false,
  theme,
  isDark,
  hapticsOn = true,
  onClaim,
  onClose,
}) {
  const bonusXp = Number(step?.reward?.bonusXp ?? step?.xpReward) || 30;
  const bonusO2 = Number(step?.reward?.bonusOxygen) || 1;
  const rakaTip = cleanTipText(
    step?.reward?.rakaTip ||
      'Perhatikan kata kunci dalam soal seperti "kecuali", "ceteris paribus", dan satuan data tabel.'
  );

  return (
    <ModalFrame visible={visible} onClose={onClose} theme={theme} isDark={isDark}>
      <View style={styles.headerRow}>
        <View style={[styles.badgePill, { backgroundColor: isDark ? '#451A03' : '#FEF3C7' }]}>
          <Ionicons name="gift" size={13} color={isDark ? '#FDE68A' : '#B45309'} />
          <Text style={[styles.badgeTxt, { color: isDark ? '#FDE68A' : '#B45309' }]}>
            POS {posIndex} · PETI BEKAL
          </Text>
        </View>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          style={[styles.closeIconBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
        >
          <Ionicons name="close" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.chestBody}>
        <View
          style={[
            styles.chestHalo,
            {
              backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FEF9C3',
              borderColor: isDark ? '#B45309' : '#FDE047',
            },
          ]}
        >
          <Image source={getRakaPathAsset('chest')} style={styles.chestRaka} resizeMode="contain" />
        </View>

        <Text style={[styles.centerTitle, { color: theme.text }]}>
          {alreadyClaimed ? `Peti Bekal Pos ${posIndex} Sudah Diklaim` : `Peti Bekal Pos ${posIndex} Siap Dibuka!`}
        </Text>

        <View style={styles.rewardChipsRow}>
          <View
            style={[
              styles.rewardChip,
              {
                backgroundColor: isDark ? '#064E3B' : '#DCFCE7',
                borderColor: isDark ? '#059669' : '#86EFAC',
              },
            ]}
          >
            <Ionicons name="flash" size={15} color={isDark ? '#6EE7B7' : '#15803D'} />
            <Text style={[styles.rewardChipTxt, { color: isDark ? '#6EE7B7' : '#15803D' }]}>
              {alreadyClaimed ? 'XP Sudah Masuk' : `+${bonusXp} XP`}
            </Text>
          </View>
          <View
            style={[
              styles.rewardChip,
              {
                backgroundColor: isDark ? '#0C4A6E' : '#E0F2FE',
                borderColor: isDark ? '#0284C7' : '#7DD3FC',
              },
            ]}
          >
            <Ionicons name="fitness" size={15} color={isDark ? '#7DD3FC' : '#0369A1'} />
            <Text style={[styles.rewardChipTxt, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>
              +{bonusO2} O2 Cadangan
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.tipBox,
            {
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.tipBoxTitle, { color: isDark ? '#FDE68A' : '#B45309' }]}>
            TIPS EKONOMI RAKA
          </Text>
          <Text style={[styles.tipBoxTxt, { color: theme.text }]}>{rakaTip}</Text>
        </View>
      </ScrollView>

      <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
        {alreadyClaimed ? (
          <TouchableOpacity
            onPress={onClose}
            style={[styles.btnPrimary, { backgroundColor: '#15803D', flex: 1 }]}
          >
            <Text style={styles.btnPrimaryTxt}>Lanjut ke Langkah Berikutnya</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => {
              if (hapticsOn) triggerHaptic('success');
              onClaim?.({ bonusXp, bonusO2 });
            }}
            style={[styles.btnPrimary, { backgroundColor: '#D97706', flex: 1 }]}
          >
            <Ionicons name="gift" size={18} color="#FFFFFF" />
            <Text style={styles.btnPrimaryTxt}>
              Klaim Peti (+{bonusXp} XP & +{bonusO2} O2)
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ModalFrame>
  );
}

/* ==================== 3. MATCH GAME MODAL (STEP 6) ==================== */
const FALLBACK_MATCH_PAIRS = [
  { id: 'fb-1', term: 'Kelangkaan', match: 'Kebutuhan tak terbatas vs alat pemuas terbatas' },
  { id: 'fb-2', term: 'Biaya Peluang', match: 'Nilai satu alternatif terbaik yang dikorbankan' },
  { id: 'fb-3', term: 'Ekuilibrium', match: 'Titik keseimbangan Qd sama dengan Qs' },
  { id: 'fb-4', term: 'Inflasi', match: 'Kenaikan harga umum secara terus-menerus' },
];

export function MatchGameModal({
  visible,
  posIndex = 1,
  step,
  grade = 11,
  theme,
  isDark,
  reduceMotion = false,
  hapticsOn = true,
  sfxOn = true,
  onComplete,
  onClose,
}) {
  const rawPairs = useMemo(() => {
    let list = Array.isArray(step?.matchPairs) && step.matchPairs.length ? step.matchPairs : [];
    if (!list.length) {
      list = getMatchPairsForTopic(step?.topics || [], grade, 4);
    }
    if (!list.length) list = FALLBACK_MATCH_PAIRS;
    return list.slice(0, 5).map((p, idx) => ({
      id: p.id || `pair-${idx}`,
      term: stripTagsPlain(p.term),
      match: stripTagsPlain(p.match),
    }));
  }, [grade, step]);

  const [leftCards, setLeftCards] = useState([]);
  const [rightCards, setRightCards] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [wrongPair, setWrongPair] = useState(null);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState('Pilih satu kartu kiri, lalu pasangkan dengan kartu kanan.');
  const [statusKind, setStatusKind] = useState('info');
  const [victoryInfo, setVictoryInfo] = useState(null);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const wrongTimerRef = useRef(null);

  useEffect(() => {
    clearTimeout(wrongTimerRef.current);
    if (!visible) return undefined;
    const lCards = shuffleArrayCopy(rawPairs.map((p) => ({ id: p.id, label: p.term })));
    let rCards = shuffleArrayCopy(rawPairs.map((p) => ({ id: p.id, label: p.match })));
    if (rCards.length > 1 && rCards.every((r, i) => r.id === lCards[i].id)) {
      rCards = [...rCards.slice(1), rCards[0]];
    }
    setLeftCards(lCards);
    setRightCards(rCards);
    setMatchedIds([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setWrongPair(null);
    setMistakeCount(0);
    setStatusMsg('Pilih satu kartu di kiri, lalu pasangkan dengan kartu yang sesuai di kanan.');
    setStatusKind('info');
    setVictoryInfo(null);
    return () => clearTimeout(wrongTimerRef.current);
  }, [rawPairs, visible]);

  const triggerShake = () => {
    if (reduceMotion) return;
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: -7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 7, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  };

  const evaluatePair = (leftId, rightId) => {
    if (!leftId || !rightId) return;
    if (leftId === rightId) {
      const nextMatched = matchedIds.includes(leftId) ? matchedIds : [...matchedIds, leftId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setSelectedRight(null);
      setWrongPair(null);
      setStatusMsg(`Tepat! ${nextMatched.length}/${rawPairs.length} pasangan terkunci.`);
      setStatusKind('success');
      if (sfxOn) playSfx('correct');
      if (hapticsOn) triggerHaptic('success');

      if (nextMatched.length >= rawPairs.length) {
        const accPct = Math.max(
          60,
          Math.round((rawPairs.length / Math.max(rawPairs.length, rawPairs.length + mistakeCount)) * 100)
        );
        const res = onComplete?.({
          score: rawPairs.length,
          total: rawPairs.length,
          accuracyPct: accPct,
        });
        if (sfxOn) playSfx('step_pos');
        setVictoryInfo({
          accuracyPct: res?.accuracyPct ?? accPct,
          xpGain: res?.xpGain ?? (Number(step?.xpReward) || 25),
        });
      }
    } else {
      setMistakeCount((c) => c + 1);
      setWrongPair({ left: leftId, right: rightId });
      setSelectedLeft(null);
      setSelectedRight(null);
      setStatusMsg('Pasangan belum cocok. Coba kombinasi lain, O2 tidak berkurang.');
      setStatusKind('error');
      if (sfxOn) playSfx('wrong');
      if (hapticsOn) triggerHaptic('error');
      triggerShake();
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = setTimeout(() => setWrongPair(null), 460);
    }
  };

  const handleTapLeft = (id) => {
    if (matchedIds.includes(id) || victoryInfo) return;
    if (hapticsOn) triggerHaptic('selection');
    setWrongPair(null);
    const nextLeft = selectedLeft === id ? null : id;
    setSelectedLeft(nextLeft);
    if (nextLeft && selectedRight) {
      evaluatePair(nextLeft, selectedRight);
    }
  };

  const handleTapRight = (id) => {
    if (matchedIds.includes(id) || victoryInfo) return;
    if (hapticsOn) triggerHaptic('selection');
    setWrongPair(null);
    const nextRight = selectedRight === id ? null : id;
    setSelectedRight(nextRight);
    if (selectedLeft && nextRight) {
      evaluatePair(selectedLeft, nextRight);
    }
  };

  return (
    <ModalFrame visible={visible} onClose={onClose} theme={theme} isDark={isDark}>
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
          <View style={[styles.badgePill, { backgroundColor: isDark ? '#312E81' : '#E0E7FF' }]}>
            <Ionicons name="layers" size={13} color={isDark ? '#C7D2FE' : '#4338CA'} />
            <Text style={[styles.badgeTxt, { color: isDark ? '#C7D2FE' : '#4338CA' }]}>
              POS {posIndex} · PASANGKAN
            </Text>
          </View>
          <View style={[styles.badgePill, { backgroundColor: isDark ? '#064E3B' : '#DCFCE7' }]}>
            <Text style={[styles.badgeTxt, { color: isDark ? '#6EE7B7' : '#15803D' }]}>
              {matchedIds.length}/{rawPairs.length} Cocok
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          style={[styles.closeIconBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
        >
          <Ionicons name="close" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      {victoryInfo ? (
        <View style={styles.chestBody}>
          <Image source={getRakaPathAsset('thumbsUp')} style={styles.victoryRaka} resizeMode="contain" />
          <View style={[styles.badgePill, { backgroundColor: isDark ? '#064E3B' : '#DCFCE7' }]}>
            <Text style={[styles.badgeTxt, { color: isDark ? '#6EE7B7' : '#15803D' }]}>
              PASANGAN KONSEP SELESAI
            </Text>
          </View>
          <Text style={[styles.centerTitle, { color: theme.text }]}>
            Semua {rawPairs.length} Pasangan Cocok!
          </Text>
          <Text style={[styles.heroSub, { color: theme.muted, textAlign: 'center' }]}>
            Akurasi {victoryInfo.accuracyPct}% · Bonus +{victoryInfo.xpGain} XP
          </Text>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.btnPrimary, { backgroundColor: '#15803D', width: '100%', marginTop: 12 }]}
          >
            <Ionicons name="trophy" size={17} color="#FFFFFF" />
            <Text style={styles.btnPrimaryTxt}>Siap ke Uji Puncak Pos</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
          <View
            style={[
              styles.matchStatusBanner,
              {
                backgroundColor:
                  statusKind === 'error'
                    ? isDark
                      ? '#450A0A'
                      : '#FEE2E2'
                    : statusKind === 'success'
                      ? isDark
                        ? '#064E3B'
                        : '#DCFCE7'
                      : isDark
                        ? '#1E293B'
                        : '#F1F5F9',
                borderColor:
                  statusKind === 'error'
                    ? '#EF4444'
                    : statusKind === 'success'
                      ? '#22C55E'
                      : theme.border,
              },
            ]}
          >
            <Text
              style={[
                styles.matchStatusTxt,
                {
                  color:
                    statusKind === 'error'
                      ? isDark
                        ? '#FCA5A5'
                        : '#B91C1C'
                      : statusKind === 'success'
                        ? isDark
                          ? '#86EFAC'
                          : '#15803D'
                        : theme.text,
                },
              ]}
            >
              {statusMsg}
            </Text>
          </View>

          <Animated.View style={[styles.matchGrid, { transform: [{ translateX: shakeAnim }] }]}>
            <View style={styles.matchCol}>
              <Text style={[styles.matchColTitle, { color: theme.muted }]}>ISTILAH / RUMUS</Text>
              {leftCards.map((card) => {
                const isMatched = matchedIds.includes(card.id);
                const isSel = selectedLeft === card.id;
                const isWrong = wrongPair?.left === card.id;
                return (
                  <Pressable
                    key={card.id}
                    disabled={isMatched}
                    onPress={() => handleTapLeft(card.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSel, disabled: isMatched }}
                    style={[
                      styles.matchCard,
                      {
                        backgroundColor: isMatched
                          ? isDark
                            ? '#064E3B'
                            : '#DCFCE7'
                          : isWrong
                            ? isDark
                              ? '#7F1D1D'
                              : '#FEE2E2'
                            : isSel
                              ? isDark
                                ? '#1E3A8A'
                                : '#DBEAFE'
                              : isDark
                                ? '#0F172A'
                                : '#FFFFFF',
                        borderColor: isMatched
                          ? '#22C55E'
                          : isWrong
                            ? '#EF4444'
                            : isSel
                              ? '#3B82F6'
                              : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.matchCardTxt,
                        {
                          color: isMatched
                            ? isDark
                              ? '#86EFAC'
                              : '#15803D'
                            : isWrong
                              ? isDark
                                ? '#FCA5A5'
                                : '#B91C1C'
                              : theme.text,
                        },
                      ]}
                    >
                      {card.label}
                    </Text>
                    {isMatched ? (
                      <Ionicons name="checkmark-circle" size={16} color={isDark ? '#86EFAC' : '#15803D'} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.matchCol}>
              <Text style={[styles.matchColTitle, { color: theme.muted }]}>PASANGAN / DEFINISI</Text>
              {rightCards.map((card) => {
                const isMatched = matchedIds.includes(card.id);
                const isSel = selectedRight === card.id;
                const isWrong = wrongPair?.right === card.id;
                return (
                  <Pressable
                    key={card.id}
                    disabled={isMatched}
                    onPress={() => handleTapRight(card.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSel, disabled: isMatched }}
                    style={[
                      styles.matchCard,
                      {
                        backgroundColor: isMatched
                          ? isDark
                            ? '#064E3B'
                            : '#DCFCE7'
                          : isWrong
                            ? isDark
                              ? '#7F1D1D'
                              : '#FEE2E2'
                            : isSel
                              ? isDark
                                ? '#1E3A8A'
                                : '#DBEAFE'
                              : isDark
                                ? '#0F172A'
                                : '#FFFFFF',
                        borderColor: isMatched
                          ? '#22C55E'
                          : isWrong
                            ? '#EF4444'
                            : isSel
                              ? '#3B82F6'
                              : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.matchCardTxt,
                        {
                          color: isMatched
                            ? isDark
                              ? '#86EFAC'
                              : '#15803D'
                            : isWrong
                              ? isDark
                                ? '#FCA5A5'
                                : '#B91C1C'
                              : theme.text,
                        },
                      ]}
                    >
                      {card.label}
                    </Text>
                    {isMatched ? (
                      <Ionicons name="checkmark-circle" size={16} color={isDark ? '#86EFAC' : '#15803D'} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        </ScrollView>
      )}
    </ModalFrame>
  );
}

/* ==================== 4. JUMP TEST CONFIRM MODAL ==================== */
export function JumpTestConfirmModal({
  visible,
  posIndex = 2,
  chapterTitle = '',
  stageHeading = '',
  grade = 11,
  jumpCfg,
  theme,
  isDark,
  hapticsOn = true,
  onStartJump,
  onClose,
}) {
  const qCount = Number(jumpCfg?.questionCount) || 5;
  const threshold = Number(jumpCfg?.passThresholdPct) || 80;

  return (
    <ModalFrame visible={visible} onClose={onClose} theme={theme} isDark={isDark}>
      <View style={styles.headerRow}>
        <View style={[styles.badgePill, { backgroundColor: isDark ? '#451A03' : '#FEF3C7' }]}>
          <Ionicons name="play-forward" size={13} color={isDark ? '#FDE68A' : '#B45309'} />
          <Text style={[styles.badgeTxt, { color: isDark ? '#FDE68A' : '#B45309' }]}>
            TES LONCAT POS {posIndex}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup"
          style={[styles.closeIconBtn, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
        >
          <Ionicons name="close" size={18} color={theme.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
        <View
          style={[
            styles.heroBox,
            {
              backgroundColor: isDark ? '#1E293B' : '#FFFBEB',
              borderColor: isDark ? '#B45309' : '#FDE68A',
            },
          ]}
        >
          <Image source={getRakaPathAsset('speedrun')} style={styles.heroRaka} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.heroEyebrow, { color: isDark ? '#FDE68A' : '#B45309' }]}>
              KELAS {grade} · TANTANGAN CEPAT
            </Text>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              Loncat Langsung ke Pos {posIndex}?
            </Text>
            <Text style={[styles.heroSub, { color: theme.muted }]}>
              {stageHeading || chapterTitle}
            </Text>
          </View>
        </View>

        <View style={{ gap: 8 }}>
          {[
            `Jawab ${qCount} soal pilihan sesuai materi Pos ${posIndex}.`,
            `Capai akurasi minimal ${threshold}% (minimal 4 dari 5 benar) untuk menuntaskan Pos ${posIndex} seketika.`,
            'Jika belum lulus, progres lama tetap aman dan kamu bisa mencoba lagi kapan saja.',
          ].map((rule, idx) => (
            <View
              key={idx}
              style={[
                styles.pointRow,
                {
                  backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={[styles.pointNum, { backgroundColor: '#D97706' }]}>
                <Text style={styles.pointNumTxt}>{idx + 1}</Text>
              </View>
              <Text style={[styles.pointTxt, { color: theme.text }]}>{rule}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
        <TouchableOpacity
          onPress={onClose}
          style={[styles.btnSecondary, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}
        >
          <Text style={[styles.btnSecondaryTxt, { color: theme.text }]}>Batal</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            if (hapticsOn) triggerHaptic('selection');
            onStartJump?.();
          }}
          style={[styles.btnPrimary, { backgroundColor: '#15803D', flex: 1 }]}
        >
          <Ionicons name="play-forward" size={16} color="#FFFFFF" />
          <Text style={styles.btnPrimaryTxt}>Mulai Tes Loncat ({qCount} Soal)</Text>
        </TouchableOpacity>
      </View>
    </ModalFrame>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.62)',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  sheet: {
    borderRadius: 22,
    borderWidth: 1.5,
    overflow: 'hidden',
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  badgeTxt: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  closeIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },
  heroBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.2,
  },
  heroRaka: {
    width: 82,
    height: 82,
  },
  heroEyebrow: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  heroTitle: {
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 21,
  },
  heroSub: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 3,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 11,
    borderRadius: 13,
    borderWidth: 1,
  },
  pointNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  pointNumTxt: {
    fontSize: 11,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  pointTxt: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  formulaCard: {
    padding: 11,
    borderRadius: 13,
    borderWidth: 1.2,
    gap: 3,
  },
  formulaName: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  formulaEq: {
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },
  formulaNote: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  exampleCard: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.2,
    gap: 4,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  infoBannerTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  btnPrimary: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  btnPrimaryTxt: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  btnSecondary: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 16,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryTxt: {
    fontSize: 13,
    fontWeight: '800',
  },
  chestBody: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 18,
    gap: 12,
  },
  chestHalo: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  chestRaka: {
    width: 114,
    height: 114,
  },
  victoryRaka: {
    width: 126,
    height: 126,
  },
  centerTitle: {
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 24,
  },
  rewardChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  rewardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1.2,
  },
  rewardChipTxt: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  tipBox: {
    width: '100%',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.2,
    gap: 4,
  },
  tipBoxTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tipBoxTxt: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  matchStatusBanner: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  matchStatusTxt: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 17,
    textAlign: 'center',
  },
  matchGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  matchCol: {
    flex: 1,
    gap: 8,
  },
  matchColTitle: {
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
    marginBottom: 2,
  },
  matchCard: {
    minHeight: 58,
    borderRadius: 13,
    borderWidth: 1.6,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  matchCardTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16.5,
  },
});
