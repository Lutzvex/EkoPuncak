/* ==========================================================================
   EkoPuncak Mobile — Cross-Media Visual Stimulus Renderer (React Native + SVG)
   File: ekopuncak-mobile/src/components/QuestionMediaRenderer.js
   Merender stimulus_media JSONB secara tajam & adaptif Light/Dark mode:
     1. image   — Bingkai membulat, caption, + Tap-to-Zoom Lightbox Modal
     2. table   — Header lembut, tabular-nums rata kanan, horizontal ScrollView
     3. chart   — react-native-svg: supply_demand, bar, line, pie, lorenz
     4. diagram — react-native-svg: circular_flow, accounting_cycle, policy_flow
   ========================================================================== */
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line, Path, Rect, Circle, Polygon, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { resolveQuestionMediaAsset } from '../../assets/question-media/manifest';

const SCREEN_W = Dimensions.get('window').width;

function SupplyDemandChart({ cfg = {}, isDark }) {
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#E2E8F0' : '#334155';
  const shift = cfg.shift || '';
  const policyLine = cfg.policyLine || '';
  const xLabel = cfg.xLabel || 'Kuantitas (Q)';
  const yLabel = cfg.yLabel || 'Harga (P)';
  const eq1Label = cfg.eq1Label || 'E1';
  const eq2Label = cfg.eq2Label || 'E2';

  return (
    <View>
      <Svg width="100%" height={205} viewBox="0 0 520 250">
        {[60, 100, 140, 180].map((gy) => (
          <Line key={gy} x1={70} y1={gy} x2={470} y2={gy} stroke={gridCol} strokeDasharray="3,4" strokeWidth={1} />
        ))}
        <Line x1={70} y1={24} x2={70} y2={218} stroke={axisCol} strokeWidth={2} />
        <Line x1={70} y1={218} x2={480} y2={218} stroke={axisCol} strokeWidth={2} />
        <Polygon points="70,18 65,28 75,28" fill={axisCol} />
        <Polygon points="486,218 476,213 476,223" fill={axisCol} />
        <SvgText x={64} y={20} textAnchor="end" fill={textCol} fontSize={12} fontWeight="700">{yLabel}</SvgText>
        <SvgText x={480} y={238} textAnchor="end" fill={textCol} fontSize={12} fontWeight="700">{xLabel}</SvgText>
        <SvgText x={60} y={232} textAnchor="end" fill={axisCol} fontSize={11}>0</SvgText>

        {cfg.taxBox && shift === 'supply_left' ? (
          <>
            <Rect x={70} y={104} width={155} height={38} fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth={1} strokeDasharray="3,2" />
            <SvgText x={148} y={126} textAnchor="middle" fill="#D97706" fontSize={11} fontWeight="700">Pajak</SvgText>
          </>
        ) : null}

        {/* D1 & S1 */}
        <Line x1={115} y1={48} x2={415} y2={198} stroke="#0EA5E9" strokeWidth={3} strokeLinecap="round" />
        <SvgText x={422} y={202} fill="#0284C7" fontSize={13} fontWeight="800">D1</SvgText>
        <Line x1={115} y1={198} x2={415} y2={48} stroke="#10B981" strokeWidth={3} strokeLinecap="round" />
        <SvgText x={422} y={52} fill="#059669" fontSize={13} fontWeight="800">S1</SvgText>

        {/* Equilibrium E1 */}
        <Line x1={70} y1={123} x2={265} y2={123} stroke={axisCol} strokeDasharray="4,3" strokeWidth={1.2} />
        <Line x1={265} y1={123} x2={265} y2={218} stroke={axisCol} strokeDasharray="4,3" strokeWidth={1.2} />
        <Circle cx={265} cy={123} r={5} fill={isDark ? '#F8FAFC' : '#0F172A'} stroke="#FFFFFF" strokeWidth={2} />
        <SvgText x={275} y={116} fill={textCol} fontSize={12} fontWeight="800">{eq1Label}</SvgText>
        <SvgText x={64} y={127} textAnchor="end" fill={axisCol} fontSize={11}>P1</SvgText>
        <SvgText x={265} y={233} textAnchor="middle" fill={axisCol} fontSize={11}>Q1</SvgText>

        {shift === 'demand_right' ? (
          <>
            <Line x1={195} y1={48} x2={465} y2={183} stroke="#2563EB" strokeWidth={3} strokeDasharray="6,4" />
            <SvgText x={468} y={187} fill="#2563EB" fontSize={13} fontWeight="800">D2</SvgText>
            <Line x1={70} y1={103} x2={305} y2={103} stroke="#2563EB" strokeDasharray="4,3" strokeWidth={1.2} />
            <Line x1={305} y1={103} x2={305} y2={218} stroke="#2563EB" strokeDasharray="4,3" strokeWidth={1.2} />
            <Circle cx={305} cy={103} r={5.5} fill="#2563EB" stroke="#FFFFFF" strokeWidth={2} />
            <SvgText x={315} y={96} fill="#2563EB" fontSize={12} fontWeight="800">{eq2Label}</SvgText>
            <Line x1={168} y1={74} x2={225} y2={74} stroke="#2563EB" strokeWidth={2} />
            <Polygon points="231,74 221,69 221,79" fill="#2563EB" />
          </>
        ) : null}

        {shift === 'supply_left' ? (
          <>
            <Line x1={115} y1={158} x2={335} y2={48} stroke="#F59E0B" strokeWidth={3} strokeDasharray="6,4" />
            <SvgText x={342} y={50} fill="#D97706" fontSize={13} fontWeight="800">S2</SvgText>
            <Line x1={70} y1={103} x2={225} y2={103} stroke="#D97706" strokeDasharray="4,3" strokeWidth={1.2} />
            <Line x1={225} y1={103} x2={225} y2={218} stroke="#D97706" strokeDasharray="4,3" strokeWidth={1.2} />
            <Circle cx={225} cy={103} r={5.5} fill="#D97706" stroke="#FFFFFF" strokeWidth={2} />
            <SvgText x={200} y={92} fill="#D97706" fontSize={12} fontWeight="800">{eq2Label}</SvgText>
            <Line x1={358} y1={76} x2={306} y2={76} stroke="#D97706" strokeWidth={2} />
            <Polygon points="299,76 309,71 309,81" fill="#D97706" />
          </>
        ) : null}

        {policyLine === 'ceiling' ? (
          <>
            <Line x1={70} y1={158} x2={455} y2={158} stroke="#EF4444" strokeWidth={2.4} strokeDasharray="6,4" />
            <SvgText x={458} y={162} fill="#DC2626" fontSize={12} fontWeight="800">{cfg.policyLabel || 'HET'}</SvgText>
            <Rect x={195} y={151} width={140} height={14} rx={4} fill="rgba(239,68,68,0.18)" stroke="#EF4444" strokeWidth={1} />
            <SvgText x={265} y={179} textAnchor="middle" fill="#DC2626" fontSize={11} fontWeight="700">Shortage (Qd &gt; Qs)</SvgText>
            <Circle cx={195} cy={158} r={4} fill="#DC2626" />
            <Circle cx={335} cy={158} r={4} fill="#DC2626" />
          </>
        ) : null}
      </Svg>
      {cfg.note ? <Text style={[styles.chartNote, { color: axisCol }]}>{cfg.note}</Text> : null}
    </View>
  );
}

function BarChartSvg({ cfg = {}, isDark }) {
  const bars = Array.isArray(cfg.bars) ? cfg.bars : [];
  if (!bars.length) return null;
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const unit = cfg.unit || '';
  const vals = bars.map((b) => Number(b.value) || 0);
  const maxV = Math.max(0, ...vals) * 1.18 || 1;
  const minV = Math.min(0, ...vals) * 1.25;
  const span = maxV - minV || 1;

  const left = 56, right = 492, top = 26, bottom = 200;
  const h = bottom - top;
  const yOf = (v) => top + ((maxV - v) / span) * h;
  const yZero = yOf(0);
  const slotW = (right - left) / bars.length;
  const barW = Math.min(54, slotW * 0.56);

  return (
    <Svg width="100%" height={200} viewBox="0 0 520 240">
      {[0, 1, 2, 3, 4].map((i) => {
        const tv = minV + (span * i) / 4;
        const ty = yOf(tv);
        return (
          <React.Fragment key={i}>
            <Line x1={left} y1={ty} x2={right} y2={ty} stroke={gridCol} strokeDasharray="3,4" strokeWidth={1} />
            <SvgText x={left - 8} y={ty + 4} textAnchor="end" fill={axisCol} fontSize={11}>{Math.round(tv * 10) / 10}</SvgText>
          </React.Fragment>
        );
      })}
      <Line x1={left} y1={yZero} x2={right} y2={yZero} stroke={axisCol} strokeWidth={1.8} />
      <Line x1={left} y1={top} x2={left} y2={bottom} stroke={axisCol} strokeWidth={1.6} />

      {bars.map((b, idx) => {
        const val = Number(b.value) || 0;
        const cx = left + slotW * idx + slotW / 2;
        const x = cx - barW / 2;
        const yVal = yOf(val);
        const rectY = Math.min(yVal, yZero);
        const rectH = Math.max(3, Math.abs(yVal - yZero));
        const lblY = val >= 0 ? rectY - 7 : rectY + rectH + 14;
        return (
          <React.Fragment key={idx}>
            <Rect x={x} y={rectY} width={barW} height={rectH} rx={6} fill={b.color || '#10B981'} />
            <SvgText x={cx} y={lblY} textAnchor="middle" fill={textCol} fontSize={11.5} fontWeight="700">
              {String(val).replace('.', ',') + unit}
            </SvgText>
            <SvgText x={cx} y={bottom + 20} textAnchor="middle" fill={axisCol} fontSize={11.5} fontWeight="600">
              {b.label}
            </SvgText>
          </React.Fragment>
        );
      })}
      {cfg.yLabel ? <SvgText x={left} y={14} fill={axisCol} fontSize={11.5} fontWeight="700">{cfg.yLabel}</SvgText> : null}
    </Svg>
  );
}

function LineChartSvg({ cfg = {}, isDark }) {
  const labels = Array.isArray(cfg.labels) ? cfg.labels : [];
  const series = Array.isArray(cfg.series) ? cfg.series : [];
  if (!labels.length || !series.length) return null;
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';

  const allVals = series.flatMap((s) => (Array.isArray(s.values) ? s.values.map(Number) : []));
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const pad = Math.max(1, (rawMax - rawMin) * 0.16);
  const minV = rawMin >= 0 ? Math.max(0, Math.floor((rawMin - pad) * 10) / 10) : rawMin - pad;
  const maxV = Math.ceil((rawMax + pad) * 10) / 10;
  const span = maxV - minV || 1;

  const left = 62, right = 486, top = 28, bottom = 196;
  const w = right - left, h = bottom - top;
  const xOf = (i) => left + (labels.length > 1 ? (w * i) / (labels.length - 1) : w / 2);
  const yOf = (v) => top + ((maxV - v) / span) * h;

  return (
    <View>
      <Svg width="100%" height={200} viewBox="0 0 520 242">
        {[0, 1, 2, 3, 4].map((i) => {
          const tv = minV + (span * i) / 4;
          const ty = yOf(tv);
          return (
            <React.Fragment key={i}>
              <Line x1={left} y1={ty} x2={right} y2={ty} stroke={gridCol} strokeDasharray="3,4" strokeWidth={1} />
              <SvgText x={left - 8} y={ty + 4} textAnchor="end" fill={axisCol} fontSize={11}>{Math.round(tv * 10) / 10}</SvgText>
            </React.Fragment>
          );
        })}
        <Line x1={left} y1={top} x2={left} y2={bottom} stroke={axisCol} strokeWidth={1.8} />
        <Line x1={left} y1={bottom} x2={right} y2={bottom} stroke={axisCol} strokeWidth={1.8} />
        {labels.map((lbl, i) => (
          <SvgText key={i} x={xOf(i)} y={bottom + 18} textAnchor="middle" fill={axisCol} fontSize={11}>{lbl}</SvgText>
        ))}

        {series.map((s, si) => {
          const col = s.color || '#0EA5E9';
          const pts = (s.values || []).map((v, i) => [xOf(i), yOf(Number(v) || 0), v]);
          const dPath = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
          const areaPath = pts.length ? `${dPath} L${pts[pts.length - 1][0].toFixed(1)},${bottom} L${pts[0][0].toFixed(1)},${bottom} Z` : '';
          return (
            <React.Fragment key={si}>
              {areaPath ? <Path d={areaPath} fill={col} fillOpacity={0.12} /> : null}
              <Path d={dPath} fill="none" stroke={col} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p, pi) => (
                <React.Fragment key={pi}>
                  <Circle cx={p[0]} cy={p[1]} r={4.5} fill={col} stroke="#FFFFFF" strokeWidth={2} />
                  <SvgText x={p[0]} y={p[1] - 9} textAnchor="middle" fill={textCol} fontSize={11} fontWeight="700">
                    {String(p[2]).replace('.', ',')}
                  </SvgText>
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
        {cfg.yLabel ? <SvgText x={left} y={14} fill={axisCol} fontSize={11.5} fontWeight="700">{cfg.yLabel}</SvgText> : null}
        {cfg.xLabel ? <SvgText x={right} y={235} textAnchor="end" fill={axisCol} fontSize={11.5} fontWeight="700">{cfg.xLabel}</SvgText> : null}
      </Svg>
    </View>
  );
}

function PieChartSvg({ cfg = {}, isDark }) {
  const slices = Array.isArray(cfg.slices) ? cfg.slices : [];
  const total = slices.reduce((s, sl) => s + Math.max(0, Number(sl.value) || 0), 0) || 1;
  const cx = 130, cy = 110, r = 84, innerR = 40;
  let angle = -Math.PI / 2;
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const strokeBg = isDark ? '#1E293B' : '#FFFFFF';

  const renderedSlices = slices.map((sl, idx) => {
    const val = Math.max(0, Number(sl.value) || 0);
    const frac = val / total;
    const sweep = frac * Math.PI * 2;
    const a2 = angle + sweep;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const ix2 = cx + innerR * Math.cos(a2);
    const iy2 = cy + innerR * Math.sin(a2);
    const ix1 = cx + innerR * Math.cos(angle);
    const iy1 = cy + innerR * Math.sin(angle);
    const large = sweep > Math.PI ? 1 : 0;
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix2.toFixed(1)} ${iy2.toFixed(1)} A ${innerR} ${innerR} 0 ${large} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
    const mid = angle + sweep / 2;
    const tx = cx + ((r + innerR) / 2) * Math.cos(mid);
    const ty = cy + ((r + innerR) / 2) * Math.sin(mid) + 4;
    angle = a2;
    return { d, tx, ty, pct: Math.round(frac * 100), color: sl.color || '#10B981', label: sl.label, idx };
  });

  return (
    <Svg width="100%" height={190} viewBox="0 0 500 222">
      {renderedSlices.map((sl) => (
        <React.Fragment key={sl.idx}>
          <Path d={sl.d} fill={sl.color} stroke={strokeBg} strokeWidth={2} />
          {sl.pct >= 8 ? (
            <SvgText x={sl.tx} y={sl.ty} textAnchor="middle" fill="#FFFFFF" fontSize={12} fontWeight="800">{sl.pct}%</SvgText>
          ) : null}
          <Rect x={256} y={44 + sl.idx * 38} width={14} height={14} rx={4} fill={sl.color} />
          <SvgText x={278} y={56 + sl.idx * 38} fill={textCol} fontSize={13} fontWeight="700">
            {sl.label} ({sl.pct}%)
          </SvgText>
        </React.Fragment>
      ))}
    </Svg>
  );
}

function LorenzChartSvg({ cfg = {}, isDark }) {
  const curves = Array.isArray(cfg.curves) ? cfg.curves : [];
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const left = 68, top = 24, size = 186;
  const right = left + size, bottom = top + size;
  const xOf = (p) => left + (p / 100) * size;
  const yOf = (p) => bottom - (p / 100) * size;

  return (
    <Svg width="100%" height={212} viewBox="0 0 510 256">
      <Rect x={left} y={top} width={size} height={size} fill="none" stroke={axisCol} strokeWidth={1.6} />
      {[20, 40, 60, 80].map((p) => (
        <React.Fragment key={p}>
          <Line x1={xOf(p)} y1={top} x2={xOf(p)} y2={bottom} stroke={gridCol} strokeDasharray="3,3" strokeWidth={1} />
          <Line x1={left} y1={yOf(p)} x2={right} y2={yOf(p)} stroke={gridCol} strokeDasharray="3,3" strokeWidth={1} />
          <SvgText x={xOf(p)} y={bottom + 15} textAnchor="middle" fill={axisCol} fontSize={10.5}>{p}%</SvgText>
          <SvgText x={left - 7} y={yOf(p) + 4} textAnchor="end" fill={axisCol} fontSize={10.5}>{p}%</SvgText>
        </React.Fragment>
      ))}
      <SvgText x={left} y={bottom + 15} textAnchor="middle" fill={axisCol} fontSize={10.5}>0%</SvgText>
      <SvgText x={right} y={bottom + 15} textAnchor="middle" fill={axisCol} fontSize={10.5}>100%</SvgText>
      <Line x1={left} y1={bottom} x2={right} y2={top} stroke={axisCol} strokeWidth={2} strokeDasharray="6,4" />

      {curves.map((cv, ci) => {
        const col = cv.color || (ci === 0 ? '#10B981' : '#F97316');
        const pts = (cv.points || []).map((pt) => [xOf(pt[0]), yOf(pt[1])]);
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
        const shade = pts.length ? `${d} L${left},${bottom} Z` : '';
        const ly = 72 + ci * 36;
        return (
          <React.Fragment key={ci}>
            {shade ? <Path d={shade} fill={col} fillOpacity={0.1} /> : null}
            <Path d={d} fill="none" stroke={col} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <Line x1={290} y1={ly} x2={316} y2={ly} stroke={col} strokeWidth={3.5} strokeLinecap="round" />
            <SvgText x={324} y={ly + 4} fill={textCol} fontSize={12} fontWeight="700">{cv.name}</SvgText>
          </React.Fragment>
        );
      })}
      <Line x1={290} y1={38} x2={316} y2={38} stroke={axisCol} strokeWidth={2} strokeDasharray="5,3" />
      <SvgText x={324} y={42} fill={axisCol} fontSize={11.5}>Garis 45° (Gini = 0)</SvgText>
      <SvgText x={left + size / 2} y={bottom + 34} textAnchor="middle" fill={axisCol} fontSize={11.5} fontWeight="700">
        {cfg.xLabel || 'Kumulatif Penduduk (%)'}
      </SvgText>
    </Svg>
  );
}

function DiagramSvg({ item, isDark }) {
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const subCol = isDark ? '#CBD5E1' : '#475569';
  const nodes = Array.isArray(item.nodes) ? item.nodes : [];
  const edges = Array.isArray(item.edges) ? item.edges : [];

  if (item.diagramKind === 'circular_flow') {
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const rtk = byId.rtk || nodes[0] || { label: 'RTK', sub: 'Konsumen' };
    const rtp = byId.rtp || nodes[1] || { label: 'RTP', sub: 'Produsen' };
    const gov = byId.gov || nodes[2] || { label: 'Pemerintah', sub: 'Fiskal' };
    const mln = byId.mln || nodes[3] || { label: 'Luar Negeri', sub: 'Ekspor/Impor' };

    return (
      <Svg width="100%" height={206} viewBox="0 0 560 250">
        <Path d="M 150 96 Q 280 28 408 96" fill="none" stroke="#0EA5E9" strokeWidth={2.4} />
        <Polygon points="410,96 398,90 403,101" fill="#0EA5E9" />
        <SvgText x={280} y={42} textAnchor="middle" fill="#0284C7" fontSize={11.5} fontWeight="700">
          {edges[0]?.label || '(1) Faktor Produksi & Belanja'}
        </SvgText>

        <Path d="M 408 154 Q 280 218 150 154" fill="none" stroke="#10B981" strokeWidth={2.4} />
        <Polygon points="148,154 160,151 155,162" fill="#10B981" />
        <SvgText x={280} y={204} textAnchor="middle" fill="#059669" fontSize={11.5} fontWeight="700">
          {edges[1]?.label || '(2) Balas Jasa & Barang/Jasa'}
        </SvgText>

        <Line x1={224} y1={125} x2={152} y2={125} stroke="#6366F1" strokeWidth={2} strokeDasharray="4,3" />
        <Line x1={336} y1={125} x2={406} y2={125} stroke="#6366F1" strokeWidth={2} strokeDasharray="4,3" />
        <Line x1={472} y1={156} x2={472} y2={196} stroke="#F59E0B" strokeWidth={2.2} />
        <SvgText x={260} y={236} textAnchor="middle" fill="#D97706" fontSize={11} fontWeight="700">
          {edges[3]?.label || '(4) Ekspor Barang ↔ Devisa Masuk'}
        </SvgText>

        <Rect x={14} y={96} width={136} height={58} rx={12} fill="rgba(14,165,233,0.16)" stroke="#0EA5E9" strokeWidth={2} />
        <SvgText x={82} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{rtk.label}</SvgText>
        <SvgText x={82} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{rtk.sub || ''}</SvgText>

        <Rect x={224} y={96} width={112} height={58} rx={12} fill="rgba(99,102,241,0.16)" stroke="#6366F1" strokeWidth={2} />
        <SvgText x={280} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{gov.label}</SvgText>
        <SvgText x={280} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{gov.sub || ''}</SvgText>

        <Rect x={410} y={96} width={136} height={58} rx={12} fill="rgba(16,185,129,0.16)" stroke="#10B981" strokeWidth={2} />
        <SvgText x={478} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{rtp.label}</SvgText>
        <SvgText x={478} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{rtp.sub || ''}</SvgText>

        <Rect x={398} y={198} width={148} height={44} rx={10} fill="rgba(245,158,11,0.18)" stroke="#F59E0B" strokeWidth={2} />
        <SvgText x={472} y={217} textAnchor="middle" fill={textCol} fontSize={12} fontWeight="800">{mln.label}</SvgText>
        <SvgText x={472} y={232} textAnchor="middle" fill={subCol} fontSize={10}>{mln.sub || ''}</SvgText>
      </Svg>
    );
  }

  const palette = ['#0EA5E9', '#6366F1', '#F59E0B', '#10B981'];
  const n = Math.max(1, nodes.length);
  const gap = 20;
  const boxW = Math.floor((536 - gap * (n - 1)) / n);
  return (
    <Svg width="100%" height={112} viewBox="0 0 560 124">
      {nodes.map((nd, i) => {
        const x = 12 + i * (boxW + gap);
        const col = palette[i % palette.length];
        const ax1 = x + boxW + 2;
        const ax2 = x + boxW + gap - 4;
        return (
          <React.Fragment key={nd.id || i}>
            <Rect x={x} y={32} width={boxW} height={72} rx={12} fill={col} fillOpacity={0.14} stroke={col} strokeWidth={2} />
            <SvgText x={x + boxW / 2} y={62} textAnchor="middle" fill={textCol} fontSize={11.5} fontWeight="800">{nd.label}</SvgText>
            {nd.sub ? <SvgText x={x + boxW / 2} y={82} textAnchor="middle" fill={subCol} fontSize={10}>{nd.sub}</SvgText> : null}
            {i < n - 1 ? (
              <>
                <Line x1={ax1} y1={68} x2={ax2} y2={68} stroke={axisCol} strokeWidth={2} />
                <Polygon points={`${ax2 + 4},68 ${ax2 - 3},63 ${ax2 - 3},73`} fill={axisCol} />
              </>
            ) : null}
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

export default function QuestionMediaRenderer({ media = [] }) {
  const { theme, isDark } = useTheme();
  const colors = {
    card: theme?.card || '#FFFFFF',
    border: theme?.border || '#E2E8F0',
    text: theme?.text || '#0F172A',
    textMuted: theme?.muted || '#64748B',
  };
  const [zoomItem, setZoomItem] = useState(null);
  const [zoomedIn, setZoomedIn] = useState(false);

  if (!Array.isArray(media) || !media.length) return null;

  return (
    <View style={styles.stack}>
      {media.map((item, idx) => {
        if (!item || typeof item !== 'object') return null;

        if (item.type === 'image') {
          const assetSrc = resolveQuestionMediaAsset(item);
          if (!assetSrc) return null;
          return (
            <View
              key={`img-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Pressable
                onPress={() => {
                  setZoomedIn(false);
                  setZoomItem({ assetSrc, caption: item.caption || item.alt || 'Gambar Soal' });
                }}
                style={styles.imgPress}
                accessibilityLabel={`Perbesar gambar ${item.alt || ''}`}
              >
                <Image source={assetSrc} style={styles.stimImg} resizeMode="contain" />
                <View style={styles.zoomPill}>
                  <Ionicons name="search-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.zoomPillText}>Ketuk untuk Perbesar</Text>
                </View>
              </Pressable>
              {item.caption ? (
                <Text style={[styles.caption, { color: colors.textMuted }]}>{item.caption}</Text>
              ) : null}
            </View>
          );
        }

        if (item.type === 'table') {
          const headers = Array.isArray(item.headers) ? item.headers : [];
          const rows = Array.isArray(item.rows) ? item.rows : [];
          const aligns = Array.isArray(item.align) ? item.align : [];
          const colW = headers.length <= 2 ? 156 : headers.length === 3 ? 124 : 108;

          return (
            <View
              key={`tbl-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(14,165,233,0.18)' : '#E0F2FE', color: '#0284C7' }]}>TABEL</Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{item.title}</Text>
                </View>
              ) : null}
              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <View>
                  {headers.length ? (
                    <View style={[styles.tblRow, styles.tblHeaderRow, { backgroundColor: isDark ? 'rgba(148,163,184,0.14)' : '#F1F5F9', borderBottomColor: colors.border }]}>
                      {headers.map((h, ci) => (
                        <Text
                          key={ci}
                          style={[
                            styles.tblCell,
                            styles.tblHeaderText,
                            {
                              width: ci === 0 && headers.length >= 3 ? Math.max(54, colW - 24) : colW,
                              color: colors.text,
                              textAlign: aligns[ci] || 'left',
                            },
                          ]}
                        >
                          {h}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                  {rows.map((r, ri) => (
                    <View
                      key={ri}
                      style={[
                        styles.tblRow,
                        {
                          borderBottomColor: colors.border,
                          backgroundColor: ri % 2 === 1 ? (isDark ? 'rgba(148,163,184,0.05)' : '#F8FAFC') : 'transparent',
                        },
                      ]}
                    >
                      {(Array.isArray(r) ? r : []).map((cell, ci) => {
                        const isNum = aligns[ci] === 'right' || /^(Rp|US\$|[+\-−]?\d[\d.,]*%?)$/.test(String(cell || '').trim());
                        return (
                          <Text
                            key={ci}
                            style={[
                              styles.tblCell,
                              {
                                width: ci === 0 && headers.length >= 3 ? Math.max(54, colW - 24) : colW,
                                color: colors.text,
                                textAlign: aligns[ci] || (isNum ? 'right' : 'left'),
                                fontVariant: isNum ? ['tabular-nums'] : undefined,
                              },
                            ]}
                          >
                            {cell}
                          </Text>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          );
        }

        if (item.type === 'chart') {
          const kind = item.chartKind || 'bar';
          const cfg = item.config || {};
          return (
            <View
              key={`ch-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5', color: '#059669' }]}>GRAFIK</Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{item.title}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                {kind === 'supply_demand' ? <SupplyDemandChart cfg={cfg} isDark={isDark} /> : null}
                {kind === 'bar' ? <BarChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'line' ? <LineChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'pie' ? <PieChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'lorenz' ? <LorenzChartSvg cfg={cfg} isDark={isDark} /> : null}
              </View>
            </View>
          );
        }

        if (item.type === 'diagram') {
          return (
            <View
              key={`dg-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(99,102,241,0.18)' : '#E0E7FF', color: '#4F46E5' }]}>DIAGRAM</Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{item.title}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                <DiagramSvg item={item} isDark={isDark} />
              </View>
            </View>
          );
        }

        return null;
      })}

      {/* Tap-to-Zoom Lightbox Modal */}
      <Modal
        visible={Boolean(zoomItem)}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomItem(null)}
      >
        <View style={styles.lbOverlay}>
          <View style={styles.lbTopBar}>
            <Text style={styles.lbTitle} numberOfLines={2}>{zoomItem?.caption || 'Pratinjau Gambar'}</Text>
            <View style={styles.lbBtnRow}>
              <Pressable onPress={() => setZoomedIn((z) => !z)} style={styles.lbActionBtn}>
                <Ionicons name={zoomedIn ? 'contract-outline' : 'expand-outline'} size={16} color="#FFFFFF" />
                <Text style={styles.lbActionText}>{zoomedIn ? '100%' : '160%'}</Text>
              </Pressable>
              <Pressable onPress={() => setZoomItem(null)} style={[styles.lbActionBtn, { backgroundColor: '#EF4444' }]}>
                <Ionicons name="close" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
          <ScrollView
            style={{ flex: 1, width: '100%' }}
            contentContainerStyle={styles.lbStage}
            horizontal={zoomedIn}
            maximumZoomScale={3}
            minimumZoomScale={1}
          >
            {zoomItem?.assetSrc ? (
              <Image
                source={zoomItem.assetSrc}
                style={{
                  width: zoomedIn ? SCREEN_W * 1.65 : SCREEN_W - 24,
                  height: zoomedIn ? SCREEN_W * 2.1 : SCREEN_W * 1.25,
                }}
                resizeMode="contain"
              />
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 10, marginBottom: 12 },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mediaHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  kindPill: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    overflow: 'hidden',
  },
  mediaTitle: { flex: 1, fontSize: 12.5, fontWeight: '700' },
  imgPress: { position: 'relative', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFC', padding: 6 },
  stimImg: { width: '100%', height: 240, borderRadius: 10 },
  zoomPill: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  zoomPillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  caption: { fontSize: 11.5, lineHeight: 16, paddingHorizontal: 12, paddingVertical: 8 },
  tblRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tblHeaderRow: { paddingVertical: 2 },
  tblCell: { paddingHorizontal: 10, paddingVertical: 8, fontSize: 12, lineHeight: 17 },
  tblHeaderText: { fontWeight: '800' },
  svgPad: { paddingHorizontal: 8, paddingVertical: 10 },
  chartNote: { fontSize: 11, lineHeight: 15, textAlign: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  lbOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.94)',
    paddingTop: 44,
    paddingBottom: 24,
  },
  lbTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 10,
  },
  lbTitle: { flex: 1, color: '#F8FAFC', fontSize: 13, fontWeight: '700' },
  lbBtnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lbActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#334155',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  lbActionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  lbStage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
});
