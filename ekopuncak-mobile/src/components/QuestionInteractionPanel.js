/* ==========================================================================
   EkoPuncak Mobile — Interactive Question Panel & Source Attribution
   File: ekopuncak-mobile/src/components/QuestionInteractionPanel.js
   100% Parity dengan Web:
     1. QuestionSourceBar — WAJIB di bawah teks soal (internet_archive + link
        buka browser, textbook badge, ai_generated chip)
     2. QuestionMediaBadges — Lencana mini (Gambar, Grafik, Tabel, Benar/Salah)
     3. QuestionInteractionPanel — 4 Tipe Soal:
        - 'mcq' & 'cause_effect' (A–E)
        - 'true_false_table' (Tabel No | Pernyataan | Benar | Salah + koreksi per baris)
        - 'multi_select' (Checkbox Pilihan Ganda Kompleks + skor parsial/penuh)
   ========================================================================== */
import React from 'react';
import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { extractQuestionBadges } from '../core/hots-bank-merger';

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

const BADGE_STYLE_MAP = {
  image: { bg: '#FEF3C7', darkBg: 'rgba(245,158,11,0.2)', fg: '#B45309', darkFg: '#FBBF24' },
  chart: { bg: '#D1FAE5', darkBg: 'rgba(16,185,129,0.2)', fg: '#047857', darkFg: '#34D399' },
  diagram: { bg: '#E0E7FF', darkBg: 'rgba(99,102,241,0.2)', fg: '#4338CA', darkFg: '#A5B4FC' },
  table: { bg: '#E0F2FE', darkBg: 'rgba(14,165,233,0.2)', fg: '#0369A1', darkFg: '#38BDF8' },
  tf: { bg: '#FCE7F3', darkBg: 'rgba(236,72,153,0.2)', fg: '#BE185D', darkFg: '#F472B6' },
  multi: { bg: '#EDE9FE', darkBg: 'rgba(139,92,246,0.2)', fg: '#6D28D9', darkFg: '#C4B5FD' },
  ce: { bg: '#FFEDD5', darkBg: 'rgba(249,115,22,0.2)', fg: '#C2410C', darkFg: '#FB923C' },
};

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

/**
 * Baris Atribusi Sumber WAJIB tepat di bawah teks soal (sebelum opsi / tabel Benar-Salah):
 *  - internet_archive: Sumber: {source_name} — {source_detail} + tombol buka URL eksternal
 *  - textbook        : Sumber: {source_name} ({source_detail})
 *  - ai_generated    : Sumber: Soal Adaptif EkoTutor AI
 */
export function QuestionSourceBar({ item }) {
  const { isDark } = useTheme();
  if (!item || typeof item !== 'object') return null;
  const srcType = item.source_type || 'ai_generated';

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
            <Text style={{ fontWeight: '800' }}>Sumber: </Text>
            {item.source_name || 'Arsip Ujian Ekonomi'}
            {item.source_detail ? ` — ${item.source_detail}` : ''}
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
            <Text style={{ fontWeight: '800' }}>Sumber: </Text>
            {item.source_name || 'Buku Paket Ekonomi Kemendikbudristek'}
            {item.source_detail ? ` (${item.source_detail})` : ''}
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
          backgroundColor: isDark ? 'rgba(148,163,184,0.12)' : '#F8FAFC',
          borderColor: isDark ? 'rgba(148,163,184,0.24)' : '#E2E8F0',
        },
      ]}
    >
      <View style={styles.sourceLeft}>
        <Ionicons name="sparkles-outline" size={14} color={isDark ? '#94A3B8' : '#64748B'} />
        <Text style={[styles.sourceText, { color: isDark ? '#CBD5E1' : '#475569' }]}>
          Sumber: Soal Adaptif EkoTutor AI
        </Text>
      </View>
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

  const qType = item.question_type || 'mcq';
  const isEvalVisible = Boolean(checked && mode === 'latihan');

  /* ---------------- 1. TABEL BENAR / SALAH ---------------- */
  if (qType === 'true_false_table') {
    const stmts = Array.isArray(item.statements) ? item.statements : [];
    const arr = Array.isArray(answer) ? answer : [];
    const filled = arr.filter((v) => typeof v === 'boolean').length;
    const rowResults = evaluation?.rowResults || [];

    const setRow = (idx, boolVal) => {
      if (isEvalVisible) return;
      const next = stmts.map((_, i) => (i === idx ? boolVal : (typeof arr[i] === 'boolean' ? arr[i] : null)));
      onChangeAnswer(next);
    };

    return (
      <View style={styles.tfWrap}>
        <View style={[styles.guideBar, { backgroundColor: isDark ? 'rgba(236,72,153,0.14)' : '#FDF2F8', borderColor: isDark ? 'rgba(244,114,182,0.3)' : '#FBCFE8' }]}>
          <Text style={[styles.guideText, { color: isDark ? '#F9A8D4' : '#9D174D' }]}>
            Tabel Benar / Salah · Pilih Benar atau Salah di tiap baris ({filled}/{stmts.length} dipilih)
          </Text>
        </View>

        <View style={[styles.tfTableBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <View style={[styles.tfHeader, { backgroundColor: isDark ? 'rgba(148,163,184,0.12)' : '#F1F5F9', borderBottomColor: colors.border }]}>
            <Text style={[styles.tfHeadCell, { width: 28, textAlign: 'center', color: colors.textMuted }]}>No</Text>
            <Text style={[styles.tfHeadCell, { flex: 1, color: colors.textMuted }]}>Pernyataan</Text>
            <Text style={[styles.tfHeadCell, { width: 124, textAlign: 'center', color: colors.textMuted }]}>Benar / Salah</Text>
          </View>

          {stmts.map((st, idx) => {
            const val = typeof arr[idx] === 'boolean' ? arr[idx] : null;
            const expected = Boolean(st.isTrue);
            const rr = rowResults[idx];
            const rowOk = rr ? rr.isCorrect : val === expected;

            let rowBg = 'transparent';
            if (isEvalVisible) {
              rowBg = rowOk
                ? (isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5')
                : (isDark ? 'rgba(239,68,68,0.14)' : '#FEF2F2');
            }

            return (
              <View
                key={idx}
                style={[styles.tfRow, { borderBottomColor: colors.border, backgroundColor: rowBg }]}
              >
                <View style={styles.tfRowMain}>
                  <Text style={[styles.tfNo, { color: colors.textMuted }]}>{idx + 1}.</Text>
                  <Text style={[styles.tfStmtText, { color: colors.text, fontSize: fs(13.5) }]}>{st.text}</Text>
                </View>

                <View style={styles.tfBtnGroup}>
                  <Pressable
                    onPress={() => setRow(idx, true)}
                    disabled={isEvalVisible}
                    style={[
                      styles.tfPill,
                      {
                        borderColor: val === true ? '#10B981' : colors.border,
                        backgroundColor: val === true ? (isDark ? 'rgba(16,185,129,0.28)' : '#D1FAE5') : colors.surface,
                      },
                      isEvalVisible && expected === true ? { borderColor: '#10B981', borderWidth: 2 } : null,
                    ]}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: val === true ? '#10B981' : colors.textMuted }]}>
                      {val === true ? <View style={[styles.tfRadioFill, { backgroundColor: '#10B981' }]} /> : null}
                    </View>
                    <Text style={[styles.tfPillText, { color: val === true ? (isDark ? '#6EE7B7' : '#047857') : colors.text }]}>
                      Benar
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => setRow(idx, false)}
                    disabled={isEvalVisible}
                    style={[
                      styles.tfPill,
                      {
                        borderColor: val === false ? '#EF4444' : colors.border,
                        backgroundColor: val === false ? (isDark ? 'rgba(239,68,68,0.25)' : '#FEE2E2') : colors.surface,
                      },
                      isEvalVisible && expected === false ? { borderColor: '#10B981', borderWidth: 2 } : null,
                    ]}
                  >
                    <View style={[styles.tfRadioDot, { borderColor: val === false ? '#EF4444' : colors.textMuted }]}>
                      {val === false ? <View style={[styles.tfRadioFill, { backgroundColor: '#EF4444' }]} /> : null}
                    </View>
                    <Text style={[styles.tfPillText, { color: val === false ? (isDark ? '#FCA5A5' : '#B91C1C') : colors.text }]}>
                      Salah
                    </Text>
                  </Pressable>
                </View>

                {isEvalVisible ? (
                  <View style={styles.tfEvalBlock}>
                    <Text style={[styles.tfEvalBadge, { color: rowOk ? '#059669' : '#DC2626' }]}>
                      {rowOk ? '✓ Tepat' : `✕ Keliru · Kunci: ${expected ? 'Benar' : 'Salah'}`}
                    </Text>
                    {st.explanation ? (
                      <Text style={[styles.tfEvalExp, { color: colors.textMuted }]}>{st.explanation}</Text>
                    ) : null}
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
    const opts = Array.isArray(item.opts) ? item.opts : [];
    const pickedArr = Array.isArray(answer) ? answer.map(Number) : [];
    const pickedSet = new Set(pickedArr);
    const expectedSet = new Set((Array.isArray(item.correctIndices) ? item.correctIndices : []).map(Number));

    const toggleOpt = (oi) => {
      if (isEvalVisible) return;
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
              statusLabel = '✕ Keliru';
              statusCol = '#DC2626';
            } else if (!isPicked && isKey) {
              borderCol = '#F59E0B';
              bgCol = isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB';
              statusLabel = 'Kunci Benar';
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
                <Text style={[styles.optText, { color: colors.text, fontSize: fs(13.5) }]}>{optText}</Text>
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

  /* ---------------- 3. MCQ & SEBAB-AKIBAT (A–E) ---------------- */
  const opts = Array.isArray(item.opts) ? item.opts : [];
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
        let borderCol = colors.border;
        let bgCol = colors.surface;
        let badgeBg = isDark ? '#334155' : '#F1F5F9';
        let badgeFg = colors.text;

        if (isEvalVisible) {
          if (oi === Number(item.correctIndex)) {
            borderCol = '#10B981';
            bgCol = isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5';
            badgeBg = '#10B981';
            badgeFg = '#FFFFFF';
          } else if (sel === oi) {
            borderCol = '#EF4444';
            bgCol = isDark ? 'rgba(239,68,68,0.18)' : '#FEF2F2';
            badgeBg = '#EF4444';
            badgeFg = '#FFFFFF';
          }
        } else if (sel === oi) {
          borderCol = '#10B981';
          bgCol = isDark ? 'rgba(16,185,129,0.16)' : '#ECFDF5';
          badgeBg = '#10B981';
          badgeFg = '#FFFFFF';
        }

        return (
          <Pressable
            key={oi}
            onPress={() => !isEvalVisible && onChangeAnswer(oi)}
            disabled={isEvalVisible}
            style={[styles.optCard, { borderColor: borderCol, backgroundColor: bgCol }]}
          >
            <View style={[styles.letterBadge, { backgroundColor: badgeBg }]}>
              <Text style={[styles.letterText, { color: badgeFg }]}>{LETTERS[oi] || String.fromCharCode(65 + oi)}</Text>
            </View>
            <Text style={[styles.optText, { color: colors.text, flex: 1, fontSize: fs(13.5) }]}>{optText}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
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
  tfHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 1 },
  tfHeadCell: { fontSize: 11, fontWeight: '800' },
  tfRow: { paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1, gap: 8 },
  tfRowMain: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  tfNo: { width: 22, fontSize: 13, fontWeight: '800' },
  tfStmtText: { flex: 1, lineHeight: 19, fontWeight: '500' },
  tfBtnGroup: { flexDirection: 'row', gap: 8, paddingLeft: 26 },
  tfPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.4,
  },
  tfRadioDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tfRadioFill: { width: 8, height: 8, borderRadius: 4 },
  tfPillText: { fontSize: 12.5, fontWeight: '800' },
  tfEvalBlock: { paddingLeft: 26, gap: 2 },
  tfEvalBadge: { fontSize: 11.5, fontWeight: '800' },
  tfEvalExp: { fontSize: 11.5, lineHeight: 16 },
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
});
