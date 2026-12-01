/* ==========================================================================
   EkoPuncak Mobile — Interactive Question Panel (GO Expert Style)
   File: ekopuncak-mobile/src/components/QuestionInteractionPanel.js
   Fitur:
     1. DifficultyStars      — Indikator 1–5 bintang kesulitan (★/☆ + LOTS/MOTS/HOTS)
     2. QuestionSourceBar    — Atribusi sumber akurat di bawah stem
     3. QuestionMediaBadges  — Lencana mini (Tabel, Grafik, Diagram, Matriks B/S)
     4. QuestionInteractionPanel — 4 Tipe Soal dengan review ala GO Expert:
        - PG ('mcq'/'cause_effect'): tanda centang hijau ✓ & silang × di mode review
        - Matriks B/S ('true_false_table'/'matrix_tf'): header Pernyataan | Benar | Salah,
          radio bundar saat pengerjaan, blok highlight hijau/merah per sel saat review
        - PG Kompleks ('multi_select')
     5. SolutionToggleBlock  — Tombol "Tampilkan Solusi" / "Sembunyikan Solusi" ->
        panel "Solusi :" bersih tanpa LaTeX mentah
   ========================================================================== */
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { extractQuestionBadges } from '../core/hots-bank-merger';
import {
  stripRawLatex,
  normalizeDifficultyNumber,
  getDifficultyTier,
} from '../utils/question-text-cleaner';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function DifficultyStars({ item, difficulty, showTier = true, size = 13 }) {
  const { isDark } = useTheme();
  const d = typeof difficulty === 'number' ? Math.max(1, Math.min(5, Math.round(difficulty))) : normalizeDifficultyNumber(item);
  const tier = getDifficultyTier(d);
  const tierStyle =
    tier === 'LOTS'
      ? { bg: isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5', fg: isDark ? '#6EE7B7' : '#047857' }
      : tier === 'MOTS'
        ? { bg: isDark ? 'rgba(245,158,11,0.18)' : '#FFFBEB', fg: isDark ? '#FCD34D' : '#B45309' }
        : { bg: isDark ? 'rgba(239,68,68,0.18)' : '#FEF2F2', fg: isDark ? '#FCA5A5' : '#B91C1C' };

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

export function QuestionMediaBadges({ item, badges: propBadges, maxCount = 4 }) {
  const { isDark } = useTheme();
  const list = Array.isArray(propBadges) ? propBadges : extractQuestionBadges(item);
  if (!list.length) return null;

  return (
    <View style={styles.badgeRow}>
      {list.slice(0, maxCount).map((b) => (
        <View
          key={b.id}
          style={[
            styles.mediaBadge,
            {
              backgroundColor: isDark ? 'rgba(148,163,184,0.16)' : '#F1F5F9',
              borderWidth: 1,
              borderColor: isDark ? 'rgba(148,163,184,0.24)' : '#E2E8F0',
            },
          ]}
        >
          <Text
            style={[
              styles.mediaBadgeText,
              { color: isDark ? '#CBD5E1' : '#475569', fontSize: 11 },
            ]}
          >
            {b.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function QuestionSourceBar({ item }) {
  const { isDark } = useTheme();
  if (!item || typeof item !== 'object') return null;
  const srcType = item.source_type || (item.sourceType === 'buku_paket' ? 'textbook' : item.sourceType === 'arsip_internet' ? 'internet_archive' : 'ai_generated');

  if (srcType === 'internet_archive') {
    const url = String(item.source_url || '').trim();
    const validUrl = /^https:\/\/[^\s]+$/i.test(url) ? url : '';
    return (
      <View
        style={[
          styles.sourceBar,
          {
            backgroundColor: isDark ? 'rgba(14,165,233,0.14)' : '#F0F9FF',
            borderColor: isDark ? 'rgba(56,189,248,0.35)' : '#BAE6FD',
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="globe-outline" size={15} color={isDark ? '#38BDF8' : '#0284C7'} />
          <Text style={[styles.sourceText, { color: isDark ? '#E0F2FE' : '#0C4A6E' }]}>
            <Text style={{ fontWeight: '800' }}>Arsip Internet: </Text>
            {item.source_name || item.sourceLabel || 'Arsip Ujian Ekonomi'}
            {item.source_detail && !String(item.source_name || '').includes(item.source_detail) ? ` — ${item.source_detail}` : ''}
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
            accessibilityLabel="Buka halaman sumber soal di browser"
          >
            <Text style={[styles.extBtnText, { color: isDark ? '#7DD3FC' : '#0284C7' }]}>Buka Sumber</Text>
            <Ionicons name="open-outline" size={13} color={isDark ? '#7DD3FC' : '#0284C7'} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (srcType === 'textbook') {
    return (
      <View
        style={[
          styles.sourceBar,
          {
            backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5',
            borderColor: isDark ? 'rgba(52,211,153,0.35)' : '#A7F3D0',
          },
        ]}
      >
        <View style={styles.sourceLeft}>
          <Ionicons name="book-outline" size={15} color={isDark ? '#34D399' : '#059669'} />
          <Text style={[styles.sourceText, { color: isDark ? '#D1FAE5' : '#064E3B' }]}>
            <Text style={{ fontWeight: '800' }}>Buku Paket: </Text>
            {item.source_name || item.sourceLabel || 'Buku Paket Ekonomi Kemendikbudristek'}
            {item.source_detail && !String(item.source_name || '').includes(item.source_detail) ? ` (${item.source_detail})` : ''}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.sourceBar,
        {
          backgroundColor: isDark ? 'rgba(139,92,246,0.14)' : '#F5F3FF',
          borderColor: isDark ? 'rgba(167,139,250,0.32)' : '#DDD6FE',
        },
      ]}
    >
      <View style={styles.sourceLeft}>
        <Ionicons name="sparkles-outline" size={14} color={isDark ? '#C4B5FD' : '#6D28D9'} />
        <Text style={[styles.sourceText, { color: isDark ? '#EDE9FE' : '#4C1D95' }]}>
          <Text style={{ fontWeight: '800' }}>Adaptif AI: </Text>
          {item.source_name || item.sourceLabel || 'Studi Kasus Ekonomi Modern'}
        </Text>
      </View>
    </View>
  );
}

/**
 * Panel Solusi Collapsible ala GO Expert:
 * Tombol "Tampilkan Solusi" / "Sembunyikan Solusi" -> box "Solusi :" bersih tanpa LaTeX mentah.
 */
export function SolutionToggleBlock({ item, defaultOpen = false, forcedOpen = null }) {
  const { theme, isDark, fs } = useTheme();
  const [open, setOpen] = useState(Boolean(defaultOpen));

  useEffect(() => {
    if (forcedOpen !== null && forcedOpen !== undefined) {
      setOpen(Boolean(forcedOpen));
    }
  }, [forcedOpen]);

  if (!item) return null;
  const rawSol = item.solution !== undefined && item.solution !== '' ? item.solution : (item.explanation || item.exp || '');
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
              ? (isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5')
              : (isDark ? 'rgba(148,163,184,0.14)' : '#F1F5F9'),
            borderColor: open ? '#10B981' : (theme?.border || '#CBD5E1'),
          },
        ]}
      >
        <Ionicons
          name={open ? 'eye-off-outline' : 'bulb-outline'}
          size={16}
          color={open ? '#059669' : (isDark ? '#E2E8F0' : '#0F172A')}
        />
        <Text
          style={[
            styles.solToggleText,
            { color: open ? (isDark ? '#6EE7B7' : '#047857') : (theme?.text || '#0F172A') },
          ]}
        >
          {open ? 'Sembunyikan Solusi' : 'Tampilkan Solusi'}
        </Text>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={open ? '#059669' : (theme?.muted || '#64748B')}
        />
      </Pressable>

      {open ? (
        <View
          style={[
            styles.solBox,
            {
              backgroundColor: isDark ? 'rgba(15,23,42,0.88)' : '#F8FAFC',
              borderColor: isDark ? 'rgba(52,211,153,0.38)' : '#A7F3D0',
            },
          ]}
        >
          <Text style={[styles.solHeading, { color: isDark ? '#34D399' : '#047857', fontSize: fs(13.5) }]}>
            Solusi :
          </Text>
          {formulaHint ? (
            <View
              style={[
                styles.formulaBadge,
                {
                  backgroundColor: isDark ? 'rgba(14,165,233,0.16)' : '#E0F2FE',
                  borderColor: isDark ? 'rgba(56,189,248,0.3)' : '#BAE6FD',
                },
              ]}
            >
              <Text style={[styles.formulaText, { color: isDark ? '#7DD3FC' : '#0369A1', fontSize: fs(12.5) }]}>
                Rumus Kunci: {formulaHint}
              </Text>
            </View>
          ) : null}

          {stmts.length ? (
            <View style={{ gap: 5, marginBottom: cleanSteps.length ? 8 : 0 }}>
              {stmts.map((st, idx) => {
                const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
                return (
                  <Text key={idx} style={[styles.solBody, { color: theme?.text || '#1E293B', fontSize: fs(13) }]}>
                    <Text style={{ fontWeight: '800', color: expected ? '#059669' : '#DC2626' }}>
                      ({idx + 1}) {expected ? 'Benar' : 'Salah'}:{' '}
                    </Text>
                    {st.explanation ? stripRawLatex(st.explanation) : stripRawLatex(st.text)}
                  </Text>
                );
              })}
            </View>
          ) : null}

          {cleanSteps.length ? (
            <View style={{ gap: 6 }}>
              {cleanSteps.map((step, i) => (
                <Text key={i} style={[styles.solBody, { color: theme?.text || '#1E293B', fontSize: fs(13) }]}>
                  {step}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={[styles.solBody, { color: theme?.muted || '#64748B', fontSize: fs(13) }]}>
              Tinjau kembali konsep dan hubungan variabel ekonomi pada soal di atas.
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

export default function QuestionInteractionPanel({
  item,
  answer,
  onChangeAnswer,
  checked = false,
  evaluation = null,
  mode = 'latihan',
}) {
  const { theme, isDark, fs } = useTheme();
  const colors = {
    card: theme?.card || '#FFFFFF',
    surface: theme?.elevated || '#F8FAFC',
    border: theme?.border || '#E2E8F0',
    text: theme?.text || '#0F172A',
    textMuted: theme?.muted || '#64748B',
  };
  if (!item) return null;

  const qType = item.questionType === 'matrix_tf' ? 'true_false_table' : (item.question_type || 'mcq');
  const isEvalVisible = Boolean(checked && (mode === 'latihan' || mode === 'review'));

  /* ---------------- 1. MATRIKS BENAR / SALAH (GO EXPERT) ---------------- */
  if (qType === 'true_false_table') {
    const stmts = Array.isArray(item.statements) ? item.statements : [];
    const arr = Array.isArray(answer) ? answer : [];
    const filled = arr.filter((v) => typeof v === 'boolean').length;
    const rowResults = evaluation?.rowResults || [];

    const setRow = (idx, boolVal) => {
      if (isEvalVisible || !onChangeAnswer) return;
      const next = stmts.map((_, i) => (i === idx ? boolVal : (typeof arr[i] === 'boolean' ? arr[i] : null)));
      onChangeAnswer(next);
    };

    return (
      <View style={styles.tfWrap}>
        <View style={[styles.guideBar, { backgroundColor: isDark ? 'rgba(14,165,233,0.14)' : '#F0F9FF', borderColor: isDark ? 'rgba(56,189,248,0.3)' : '#BAE6FD' }]}>
          <Text style={[styles.guideText, { color: isDark ? '#7DD3FC' : '#0369A1' }]}>
            Matriks Benar / Salah · Tentukan kebenaran tiap pernyataan ({filled}/{stmts.length} dipilih)
          </Text>
        </View>

        <View style={[styles.tfTableBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <View style={[styles.tfHeader, { backgroundColor: isDark ? 'rgba(148,163,184,0.14)' : '#F1F5F9', borderBottomColor: colors.border }]}>
            <Text style={[styles.tfHeadCell, { flex: 1, color: colors.text }]}>Pernyataan</Text>
            <Text style={[styles.tfHeadCell, { width: 64, textAlign: 'center', color: colors.text }]}>Benar</Text>
            <Text style={[styles.tfHeadCell, { width: 64, textAlign: 'center', color: colors.text }]}>Salah</Text>
          </View>

          {stmts.map((st, idx) => {
            const val = typeof arr[idx] === 'boolean' ? arr[idx] : null;
            const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
            const rr = rowResults[idx];
            const rowOk = rr ? rr.isCorrect : val === expected;

            const cellState = (colBool) => {
              const isPicked = val === colBool;
              const isKey = expected === colBool;
              if (!isEvalVisible) {
                return {
                  bg: isPicked ? (isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5') : 'transparent',
                  dotBorder: isPicked ? '#10B981' : colors.textMuted,
                  dotFill: isPicked ? '#10B981' : null,
                  mark: null,
                };
              }
              // Mode Review ala GO Expert: highlight blok hijau penuh untuk jawaban benar, merah untuk salah!
              if (isKey) {
                return {
                  bg: isDark ? 'rgba(16,185,129,0.28)' : '#DCFCE7',
                  dotBorder: '#059669',
                  dotFill: isPicked ? '#059669' : null,
                  mark: '✓',
                  markColor: isDark ? '#6EE7B7' : '#047857',
                };
              }
              if (isPicked && !isKey) {
                return {
                  bg: isDark ? 'rgba(239,68,68,0.28)' : '#FEE2E2',
                  dotBorder: '#DC2626',
                  dotFill: '#DC2626',
                  mark: '×',
                  markColor: isDark ? '#FCA5A5' : '#B91C1C',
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
                    <Text style={[styles.tfStmtText, { color: colors.text, fontSize: fs(13) }]}>
                      <Text style={{ fontWeight: '800', color: colors.textMuted }}>{idx + 1}. </Text>
                      {stripRawLatex(st.text)}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => setRow(idx, true)}
                    disabled={isEvalVisible}
                    style={[
                      styles.tfRadioCell,
                      { borderLeftColor: colors.border, backgroundColor: benState.bg },
                    ]}
                    accessibilityLabel={`Pernyataan ${idx + 1} Benar`}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: benState.dotBorder }]}>
                      {benState.dotFill ? <View style={[styles.tfRadioFill, { backgroundColor: benState.dotFill }]} /> : null}
                    </View>
                    {benState.mark ? (
                      <Text style={[styles.tfCellMark, { color: benState.markColor }]}>{benState.mark}</Text>
                    ) : null}
                  </Pressable>

                  <Pressable
                    onPress={() => setRow(idx, false)}
                    disabled={isEvalVisible}
                    style={[
                      styles.tfRadioCell,
                      { borderLeftColor: colors.border, backgroundColor: salState.bg },
                    ]}
                    accessibilityLabel={`Pernyataan ${idx + 1} Salah`}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: salState.dotBorder }]}>
                      {salState.dotFill ? <View style={[styles.tfRadioFill, { backgroundColor: salState.dotFill }]} /> : null}
                    </View>
                    {salState.mark ? (
                      <Text style={[styles.tfCellMark, { color: salState.markColor }]}>{salState.mark}</Text>
                    ) : null}
                  </Pressable>
                </View>

                {isEvalVisible ? (
                  <View style={[styles.tfMatrixFoot, { backgroundColor: rowOk ? (isDark ? 'rgba(16,185,129,0.1)' : '#F0FDF4') : (isDark ? 'rgba(239,68,68,0.1)' : '#FEF2F2') }]}>
                    <Text style={[styles.tfEvalBadge, { color: rowOk ? '#059669' : '#DC2626' }]}>
                      {rowOk ? '✓ Tepat' : `× Keliru · Kunci: ${expected ? 'Benar' : 'Salah'}`}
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
                backgroundColor: evaluation.isCorrect ? (isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5') : (isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB'),
                borderColor: evaluation.isCorrect ? '#10B981' : '#F59E0B',
              },
            ]}
          >
            <Text style={[styles.summaryText, { color: evaluation.isCorrect ? (isDark ? '#6EE7B7' : '#065F46') : (isDark ? '#FDE68A' : '#92400E') }]}>
              {evaluation.summary}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  /* ---------------- 2. PILIHAN GANDA KOMPLEKS (MULTI-SELECT) ---------------- */
  if (qType === 'multi_select') {
    const opts = Array.isArray(item.opts) ? item.opts : (Array.isArray(item.options) ? item.options : []);
    const pickedArr = Array.isArray(answer) ? answer.map(Number) : [];
    const pickedSet = new Set(pickedArr);
    const expectedSet = new Set((Array.isArray(item.correctIndices) ? item.correctIndices : []).map(Number));

    const toggleOpt = (oi) => {
      if (isEvalVisible || !onChangeAnswer) return;
      const next = new Set(pickedSet);
      if (next.has(oi)) next.delete(oi);
      else next.add(oi);
      onChangeAnswer(Array.from(next).sort((a, b) => a - b));
    };

    return (
      <View style={styles.optStack}>
        <View style={[styles.guideBar, { backgroundColor: isDark ? 'rgba(139,92,246,0.16)' : '#F5F3FF', borderColor: isDark ? 'rgba(167,139,250,0.3)' : '#DDD6FE' }]}>
          <Text style={[styles.guideText, { color: isDark ? '#C4B5FD' : '#5B21B6' }]}>
            Pilihan Ganda Kompleks · Pilih {expectedSet.size} pernyataan benar ({pickedSet.size} dipilih)
          </Text>
        </View>

        {opts.map((optText, oi) => {
          const isPicked = pickedSet.has(oi);
          const isKey = expectedSet.has(oi);
          let borderCol = colors.border;
          let bgCol = colors.surface;
          let statusLabel = '';
          let statusCol = '#059669';

          if (isEvalVisible) {
            if (isPicked && isKey) {
              borderCol = '#10B981';
              bgCol = isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5';
              statusLabel = '✓ Tepat';
              statusCol = '#059669';
            } else if (isPicked && !isKey) {
              borderCol = '#EF4444';
              bgCol = isDark ? 'rgba(239,68,68,0.18)' : '#FEF2F2';
              statusLabel = '× Keliru';
              statusCol = '#DC2626';
            } else if (!isPicked && isKey) {
              borderCol = '#F59E0B';
              bgCol = isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB';
              statusLabel = '✓ Kunci Benar';
              statusCol = '#D97706';
            }
          } else if (isPicked) {
            borderCol = '#6366F1';
            bgCol = isDark ? 'rgba(99,102,241,0.2)' : '#EEF2FF';
          }

          return (
            <Pressable
              key={oi}
              onPress={() => toggleOpt(oi)}
              disabled={isEvalVisible}
              style={[styles.optCard, { borderColor: borderCol, backgroundColor: bgCol }]}
            >
              <View
                style={[
                  styles.checkbox,
                  {
                    borderColor: isPicked ? '#6366F1' : colors.textMuted,
                    backgroundColor: isPicked ? '#6366F1' : 'transparent',
                  },
                ]}
              >
                {isPicked ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.optText, { color: colors.text, fontSize: fs(13.5) }]}>{stripRawLatex(optText)}</Text>
                {statusLabel ? (
                  <Text style={[styles.multiTag, { color: statusCol }]}>{statusLabel}</Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}

        {isEvalVisible && evaluation?.summary ? (
          <View
            style={[
              styles.summaryBanner,
              {
                backgroundColor: evaluation.isCorrect ? (isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5') : (isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB'),
                borderColor: evaluation.isCorrect ? '#10B981' : '#F59E0B',
              },
            ]}
          >
            <Text style={[styles.summaryText, { color: evaluation.isCorrect ? (isDark ? '#6EE7B7' : '#065F46') : (isDark ? '#FDE68A' : '#92400E') }]}>
              {evaluation.summary}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  /* ---------------- 3. PILIHAN GANDA A–E (GO EXPERT REVIEW) ---------------- */
  const opts = Array.isArray(item.opts) ? item.opts : (Array.isArray(item.options) ? item.options : []);
  const correctIdx = Number(item.answerIndex !== undefined ? item.answerIndex : item.correctIndex);
  const sel = answer !== null && answer !== undefined && !Number.isNaN(Number(answer)) ? Number(answer) : null;
  const isCE = qType === 'cause_effect' || item.type === 'sebab_akibat';

  return (
    <View style={styles.optStack}>
      {isCE ? (
        <View style={[styles.guideBar, { backgroundColor: isDark ? 'rgba(249,115,22,0.15)' : '#FFF7ED', borderColor: isDark ? 'rgba(251,146,60,0.3)' : '#FED7AA' }]}>
          <Text style={[styles.guideText, { color: isDark ? '#FDBA74' : '#9A3412' }]}>
            Analisis Sebab–Akibat · Evaluasi kebenaran Pernyataan 1, Pernyataan 2 & hubungan sebab-akibatnya
          </Text>
        </View>
      ) : null}

      {opts.map((optText, oi) => {
        const isCorrectKey = oi === correctIdx;
        const isPicked = sel === oi;
        let borderCol = colors.border;
        let bgCol = colors.surface;
        let badgeBg = isDark ? '#334155' : '#F1F5F9';
        let badgeFg = colors.text;
        let markSymbol = '';
        let markColor = colors.textMuted;

        if (isEvalVisible) {
          if (isCorrectKey) {
            borderCol = '#10B981';
            bgCol = isDark ? 'rgba(16,185,129,0.22)' : '#ECFDF5';
            badgeBg = '#10B981';
            badgeFg = '#FFFFFF';
            markSymbol = '✓';
            markColor = '#059669';
          } else if (isPicked) {
            borderCol = '#EF4444';
            bgCol = isDark ? 'rgba(239,68,68,0.2)' : '#FEF2F2';
            badgeBg = '#EF4444';
            badgeFg = '#FFFFFF';
            markSymbol = '×';
            markColor = '#DC2626';
          } else {
            markSymbol = '×';
            markColor = isDark ? '#64748B' : '#94A3B8';
          }
        } else if (isPicked) {
          borderCol = '#10B981';
          bgCol = isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5';
          badgeBg = '#10B981';
          badgeFg = '#FFFFFF';
        }

        return (
          <Pressable
            key={oi}
            onPress={() => !isEvalVisible && onChangeAnswer && onChangeAnswer(oi)}
            disabled={isEvalVisible}
            style={[styles.optCard, { borderColor: borderCol, backgroundColor: bgCol }]}
          >
            <View style={[styles.letterBadge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.letterText, { color: badgeFg }]}>{LETTERS[oi] || String.fromCharCode(65 + oi)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optText, { color: colors.text, fontSize: fs(13.5) }]}>{stripRawLatex(optText)}</Text>
              {isEvalVisible && (isPicked || isCorrectKey) ? (
                <Text
                  style={[
                    styles.pickTag,
                    { color: isCorrectKey ? (isDark ? '#6EE7B7' : '#047857') : (isDark ? '#FCA5A5' : '#DC2626') },
                  ]}
                >
                  {isPicked && isCorrectKey
                    ? 'Pilihanmu · Tepat'
                    : isCorrectKey
                      ? 'Kunci Benar'
                      : 'Pilihanmu · Keliru'}
                </Text>
              ) : null}
            </View>
            {isEvalVisible && markSymbol ? (
              <View
                style={[
                  styles.goMarkCircle,
                  {
                    backgroundColor: isCorrectKey
                      ? (isDark ? 'rgba(16,185,129,0.25)' : '#DCFCE7')
                      : isPicked
                        ? (isDark ? 'rgba(239,68,68,0.25)' : '#FEE2E2')
                        : 'transparent',
                  },
                ]}
              >
                <Text style={[styles.goMarkText, { color: markColor }]}>{markSymbol}</Text>
              </View>
            ) : null}
          </Pressable>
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
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 4,
  },
  guideText: { fontSize: 11.5, fontWeight: '700', lineHeight: 16 },
  tfWrap: { gap: 8 },
  tfTableBox: { borderRadius: 12, borderWidth: 1, overflow: 'hidden' },
  tfHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 9, borderBottomWidth: 1 },
  tfHeadCell: { fontSize: 11.5, fontWeight: '800' },
  tfMatrixRow: { borderBottomWidth: 1 },
  tfMatrixTop: { flexDirection: 'row', alignItems: 'stretch' },
  tfStmtCol: { flex: 1, paddingHorizontal: 10, paddingVertical: 10, justifyContent: 'center' },
  tfStmtText: { lineHeight: 19, fontWeight: '500' },
  tfRadioCell: {
    width: 64,
    borderLeftWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 4,
  },
  tfRadioDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tfRadioFill: { width: 9, height: 9, borderRadius: 5 },
  tfCellMark: { fontSize: 13, fontWeight: '900' },
  tfMatrixFoot: { paddingHorizontal: 10, paddingVertical: 5 },
  tfEvalBadge: { fontSize: 11, fontWeight: '800' },
  optStack: { gap: 8 },
  optCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.4,
  },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  letterText: { fontSize: 13, fontWeight: '800' },
  goMarkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  goMarkText: { fontSize: 15, fontWeight: '900' },
  pickTag: { fontSize: 11, fontWeight: '800', marginTop: 4 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  optText: { lineHeight: 20, fontWeight: '500' },
  multiTag: { fontSize: 11, fontWeight: '800', marginTop: 4 },
  summaryBanner: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 4,
  },
  summaryText: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  solWrap: { marginTop: 12, gap: 8 },
  solToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1.2,
  },
  solToggleText: { fontSize: 13, fontWeight: '800' },
  solBox: {
    borderRadius: 12,
    borderWidth: 1.2,
    padding: 13,
    gap: 7,
  },
  solHeading: { fontWeight: '900', letterSpacing: 0.2 },
  formulaBadge: {
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  formulaText: { fontWeight: '700', lineHeight: 18 },
  solBody: { lineHeight: 20 },
});
