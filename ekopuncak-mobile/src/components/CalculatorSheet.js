import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { T, useLiveTranslator } from '../i18n/LiveTranslatorContext';
import TactileButton from './TactileButton';

const MODES_BY_GRADE = {
  10: [
    { id: 'ekuilibrium', label: 'Keseimbangan + Pajak' },
    { id: 'elastis', label: 'Elastisitas |Ed|' },
    { id: 'bep_laba', label: 'BEP & Laba Usaha' },
  ],
  11: [
    { id: 'pdb', label: 'PDB (Y = C+I+G+X-M)' },
    { id: 'inflasi', label: 'Inflasi & IHK' },
    { id: 'kurs', label: 'Kurs Valas' },
    { id: 'pajak', label: 'Pajak PPh 21' },
  ],
  12: [
    { id: 'pda', label: 'Akuntansi H=U+M' },
    { id: 'hpp', label: 'HPP Dagang' },
    { id: 'labarugi', label: 'Laba Rugi Dagang' },
  ],
};

function calcPPh21Juta(pkp) {
  let sisa = Math.max(0, Number(pkp) || 0);
  const brackets = [
    { cap: 60, rate: 0.05 },
    { cap: 190, rate: 0.15 },
    { cap: 250, rate: 0.25 },
    { cap: 4500, rate: 0.30 },
    { cap: Infinity, rate: 0.35 },
  ];
  let total = 0;
  for (const b of brackets) {
    if (sisa <= 0) break;
    const part = Math.min(sisa, b.cap);
    total += part * b.rate;
    sisa -= part;
  }
  return total;
}

export default function CalculatorSheet({ visible, grade = 11, onClose, onSendToChat }) {
  const { theme } = useTheme();
  const { tr } = useLiveTranslator();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, 16);
  const lockedGrade = [10, 11, 12].includes(Number(grade)) ? Number(grade) : 11;
  const modes = useMemo(() => MODES_BY_GRADE[lockedGrade] || MODES_BY_GRADE[11], [lockedGrade]);
  const [mode, setMode] = useState(modes[0].id);

  useEffect(() => {
    if (!modes.some((m) => m.id === mode)) {
      setMode(modes[0].id);
    }
  }, [modes, mode]);

  const [vals, setVals] = useState({
    c: '850', i: '320', g: '280', x: '210', m: '160',
    p1: '10000', p2: '12000', q1: '100', q2: '70',
    a: '60', b: '2', cEq: '-12', d: '4', t: '3',
    fc: '4000000', pUnit: '50000', vc: '30000', qUnit: '250',
    ihk1: '120', ihk2: '126', pkp: '80',
    usd: '250', kb: '16200', kj: '16400',
    pa: '30', pb: '85', pk: '25',
    penj: '220', hppLr: '135', beban: '45',
    h: '150', u: '45', laba: '25', prive: '5',
  });

  const num = (k) => parseFloat(vals[k]) || 0;
  const setField = (k, v) => setVals((p) => ({ ...p, [k]: v }));

  const computeResult = () => {
    if (mode === 'pdb') {
      const y = num('c') + num('i') + num('g') + (num('x') - num('m'));
      return {
        label: 'Pendapatan Nasional (PDB / Y)',
        value: `Rp${y.toLocaleString('id-ID')} Triliun`,
        prompt: `Cek hitungan Pendapatan Nasionalku: C=${num('c')} I=${num('i')} G=${num('g')} X=${num('x')} M=${num('m')}`,
      };
    }
    if (mode === 'elastis') {
      const p1 = num('p1') || 1;
      const q1 = num('q1') || 1;
      const pctQ = ((num('q2') - q1) / q1) * 100;
      const pctP = ((num('p2') - p1) / p1) * 100 || 1;
      const e = Math.abs(pctQ / pctP);
      const kind = e > 1 ? 'Elastis' : e < 1 ? 'Inelastis' : 'Uniter';
      return {
        label: 'Koefisien Elastisitas |Ed|',
        value: `${e.toFixed(2)} (${kind})`,
        prompt: `Hitung elastisitas harga permintaan P1=${p1} P2=${num('p2')} Q1=${q1} Q2=${num('q2')}`,
      };
    }
    if (mode === 'ekuilibrium') {
      const a = num('a'), b = num('b') || 1, c = num('cEq'), d = num('d') || 1, tax = num('t');
      const pt = (a - (c - d * tax)) / (b + d);
      const qt = a - b * pt;
      return {
        label: 'Titik Keseimbangan Setelah Pajak',
        value: `Q* = ${qt.toFixed(1)} · P* = Rp${pt.toFixed(0)}`,
        prompt: `Hitung keseimbangan pasar Qd = a - bP dan Qs = c + dP dengan a=${a} b=${b} c=${c} d=${d} dan pajak t=${tax}`,
      };
    }
    if (mode === 'bep_laba') {
      const fc = num('fc'), p = num('pUnit'), vc = num('vc'), qU = num('qUnit');
      const margin = Math.max(1, p - vc);
      const bep = fc / margin;
      const laba = p * qU - (fc + vc * qU);
      return {
        label: 'BEP Unit & Laba Usaha (π)',
        value: `${bep.toFixed(0)} unit · Rp${laba.toLocaleString('id-ID')}`,
        prompt: `Hitung BEP dan laba usaha jika FC=${fc} P=${p} VC=${vc} Q=${qU}`,
      };
    }
    if (mode === 'inflasi') {
      const i1 = num('ihk1') || 1;
      const i2 = num('ihk2');
      const rate = ((i2 - i1) / i1) * 100;
      const kat = rate < 0 ? 'Deflasi' : rate < 10 ? 'Ringan' : rate < 30 ? 'Sedang' : 'Berat';
      return {
        label: `Laju Inflasi (${kat})`,
        value: `${rate.toFixed(2)}%`,
        prompt: `Hitung laju inflasi dari IHK1=${i1} dan IHK2=${i2}`,
      };
    }
    if (mode === 'pajak') {
      const pkp = num('pkp');
      const total = calcPPh21Juta(pkp);
      return {
        label: 'PPh Pasal 21 Terutang / Tahun',
        value: `Rp${total.toLocaleString('id-ID')} Juta`,
        prompt: `Hitung PPh Pasal 21 UU HPP untuk PKP=${pkp} juta`,
      };
    }
    if (mode === 'kurs') {
      const rp = num('usd') * num('kb');
      return {
        label: 'Hasil Penukaran ke Rupiah (Kurs Beli)',
        value: `Rp${rp.toLocaleString('id-ID')}`,
        prompt: `Cek konversi kurs valas USD=${num('usd')} ke Rupiah dengan Kurs Jual=${num('kj')} dan Kurs Beli=${num('kb')}`,
      };
    }
    if (mode === 'hpp') {
      const hpp = num('pa') + num('pb') - num('pk');
      return {
        label: 'Harga Pokok Penjualan (HPP)',
        value: `Rp${hpp.toLocaleString('id-ID')} Juta`,
        prompt: `Cek hitungan HPP: Persediaan Awal=${num('pa')} juta, Pembelian Bersih=${num('pb')} juta, Persediaan Akhir=${num('pk')} juta`,
      };
    }
    if (mode === 'labarugi') {
      const lk = num('penj') - num('hppLr');
      const lb = lk - num('beban');
      return {
        label: 'Laba Kotor & Laba Bersih',
        value: `Kotor Rp${lk} Jt · Bersih Rp${lb} Jt`,
        prompt: `Hitung Laporan Laba Rugi dagang: Penjualan=${num('penj')} juta, HPP=${num('hppLr')} juta, Beban=${num('beban')} juta`,
      };
    }
    const modal = num('h') - num('u') + num('laba') - num('prive');
    return {
      label: 'Modal Akhir (H = U + M)',
      value: `Rp${modal.toLocaleString('id-ID')} Juta`,
      prompt: `Cek Persamaan Dasar Akuntansi: Harta=${num('h')} jt, Utang=${num('u')} jt, Laba=${num('laba')} jt, Prive=${num('prive')} jt`,
    };
  };

  const res = computeResult();

  const renderField = (key, label) => (
    <View key={key} style={styles.fieldBox}>
      <T style={styles.fieldLabel}>{label}</T>
      <TextInput
        value={vals[key]}
        onChangeText={(v) => setField(key, v)}
        keyboardType="numeric"
        style={styles.fieldInput}
      />
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.card, paddingBottom: bottomPad }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <T style={[styles.eyebrow, { color: theme.indigo }]}>{`KALKULATOR EKONOMI KHUSUS KELAS ${lockedGrade}`}</T>
              <T style={[styles.title, { color: theme.text }]}>Hitung Rumus & Bedah di Chat</T>
            </View>
            <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: theme.elevated }]}>
              <Ionicons name="close" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modeScroll} contentContainerStyle={{ paddingRight: 20 }}>
            {modes.map((m) => (
              <TouchableOpacity
                key={m.id}
                onPress={() => setMode(m.id)}
                style={[
                  styles.pill,
                  { backgroundColor: theme.elevated, borderColor: theme.border },
                  mode === m.id && { backgroundColor: theme.indigoSoft, borderColor: theme.indigo },
                ]}
              >
                <T style={[styles.pillTxt, { color: theme.muted }, mode === m.id && { color: theme.indigo }]}>{m.label}</T>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView contentContainerStyle={{ padding: 16 }}>
            <View style={styles.grid}>
              {mode === 'pdb' && [
                renderField('c', 'Konsumsi (C)'),
                renderField('i', 'Investasi (I)'),
                renderField('g', 'Pemerintah (G)'),
                renderField('x', 'Ekspor (X)'),
                renderField('m', 'Impor (M)'),
              ]}
              {mode === 'elastis' && [
                renderField('p1', 'Harga Awal (P1)'),
                renderField('p2', 'Harga Baru (P2)'),
                renderField('q1', 'Jumlah Awal (Q1)'),
                renderField('q2', 'Jumlah Baru (Q2)'),
              ]}
              {mode === 'ekuilibrium' && [
                renderField('a', 'Intersep Qd (a)'),
                renderField('b', 'Slope Qd (-bP)'),
                renderField('cEq', 'Intersep Qs (c)'),
                renderField('d', 'Slope Qs (+dP)'),
                renderField('t', 'Pajak/Unit (t)'),
              ]}
              {mode === 'bep_laba' && [
                renderField('fc', 'Biaya Tetap FC (Rp)'),
                renderField('pUnit', 'Harga Jual P (Rp)'),
                renderField('vc', 'Biaya Variabel VC'),
                renderField('qUnit', 'Unit Terjual (Q)'),
              ]}
              {mode === 'inflasi' && [
                renderField('ihk1', 'IHK Lalu (IHK1)'),
                renderField('ihk2', 'IHK Kini (IHK2)'),
              ]}
              {mode === 'pajak' && [
                renderField('pkp', 'PKP Setahun (Juta Rp)'),
              ]}
              {mode === 'kurs' && [
                renderField('usd', 'Jumlah USD'),
                renderField('kb', 'Kurs Beli (Rp)'),
                renderField('kj', 'Kurs Jual (Rp)'),
              ]}
              {mode === 'hpp' && [
                renderField('pa', 'Persediaan Awal'),
                renderField('pb', 'Pembelian Bersih'),
                renderField('pk', 'Persediaan Akhir'),
              ]}
              {mode === 'labarugi' && [
                renderField('penj', 'Penjualan Bersih (Jt)'),
                renderField('hppLr', 'HPP Dagang (Jt)'),
                renderField('beban', 'Beban Usaha (Jt)'),
              ]}
              {mode === 'pda' && [
                renderField('h', 'Total Harta (Jt)'),
                renderField('u', 'Total Utang (Jt)'),
                renderField('laba', 'Laba Bersih (Jt)'),
                renderField('prive', 'Prive Pemilik (Jt)'),
              ]}
            </View>

            <View style={[styles.resBox, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
              <T style={[styles.resLabel, { color: theme.accentDark }]}>{res.label}</T>
              <Text style={[styles.resVal, { color: theme.accentDark }]}>{res.value}</Text>
            </View>

            <TactileButton
              title={tr('Kirim & Bedah Langkahnya di Chat EkoTutor')}
              icon={<Ionicons name="chatbubble-ellipses" size={18} color="#fff" />}
              color={COLORS.indigo}
              borderBottomColor={COLORS.indigoDark}
              onPress={() => {
                onSendToChat?.(res.prompt);
                onClose?.();
              }}
              style={{ marginTop: 14 }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.52)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%', paddingTop: 10 },
  handle: { width: 42, height: 5, borderRadius: 99, backgroundColor: '#CBD5E1', alignSelf: 'center', marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 10 },
  eyebrow: { fontSize: 10.5, fontWeight: '800', color: COLORS.indigo },
  title: { fontSize: 17, fontWeight: '900', color: COLORS.ink },
  closeBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  modeScroll: { paddingHorizontal: 16, maxHeight: 44 },
  pill: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.bg, borderWidth: 1.5, borderColor: COLORS.border, marginRight: 8 },
  pillActive: { backgroundColor: COLORS.indigoSoft, borderColor: COLORS.indigo },
  pillTxt: { fontSize: 12, fontWeight: '800', color: COLORS.muted },
  pillTxtActive: { color: COLORS.indigoDark },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fieldBox: { width: '48%' },
  fieldLabel: { fontSize: 11.5, fontWeight: '800', color: COLORS.muted, marginBottom: 4 },
  fieldInput: { borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 12, height: 42, fontWeight: '800', color: COLORS.ink, backgroundColor: COLORS.bg },
  resBox: { marginTop: 16, padding: 14, borderRadius: 15, backgroundColor: COLORS.greenSoft, borderWidth: 1.5, borderColor: '#A7F3D0' },
  resLabel: { fontSize: 11, fontWeight: '800', color: COLORS.greenDark, textTransform: 'uppercase' },
  resVal: { fontSize: 22, fontWeight: '900', color: COLORS.greenDark, marginTop: 2 },
});
