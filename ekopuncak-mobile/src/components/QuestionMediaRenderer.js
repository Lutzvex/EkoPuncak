// Universal Visual Stimulus Renderer (React Native + SVG)
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line, Path, Rect, Circle, Polygon, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../context/ThemeContext';
import { useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { getDynamicText } from '../i18n/content-translator';
import { resolveQuestionMediaAsset } from '../../assets/question-media/manifest';
import { stripRawLatex } from '../utils/question-text-cleaner';

const BAR_PALETTE = ['#10B981', '#0EA5E9', '#6366F1', '#F59E0B', '#EC4899', '#14B8A6'];

function SupplyDemandChart({ cfg = {}, isDark, trDyn }) {
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#E2E8F0' : '#334155';
  const rawShift = String(cfg.shift || '').trim().toLowerCase();
  const policyLine = String(
    cfg.policyLine || (rawShift === 'ceiling' || rawShift === 'floor' ? rawShift : '')
  )
    .trim()
    .toLowerCase();
  const shift = rawShift === 'ceiling' || rawShift === 'floor' ? '' : rawShift;
  const xLabel = cfg.xLabel || trDyn('media:sd:x', 'Kuantitas (Q)');
  const yLabel = cfg.yLabel || trDyn('media:sd:y', 'Harga (P)');
  const eq1Label = cfg.eq1Label || 'E1';
  const eq2Label = cfg.eq2Label || 'E2';
  const taxLbl = trDyn('media:sd:tax', 'Pajak');

  return (
    <View>
      <Svg width="100%" height={208} viewBox="0 0 520 252">
        {[60, 100, 140, 180].map((gy) => (
          <Line key={gy} x1={70} y1={gy} x2={470} y2={gy} stroke={gridCol} strokeDasharray="3,4" strokeWidth={1} />
        ))}
        <Line x1={70} y1={24} x2={70} y2={218} stroke={axisCol} strokeWidth={2} />
        <Line x1={70} y1={218} x2={480} y2={218} stroke={axisCol} strokeWidth={2} />
        <Polygon points="70,18 65,28 75,28" fill={axisCol} />
        <Polygon points="486,218 476,213 476,223" fill={axisCol} />
        <SvgText x={64} y={20} textAnchor="end" fill={textCol} fontSize={12} fontWeight="700">{yLabel}</SvgText>
        <SvgText x={480} y={239} textAnchor="end" fill={textCol} fontSize={12} fontWeight="700">{xLabel}</SvgText>
        <SvgText x={60} y={232} textAnchor="end" fill={axisCol} fontSize={11}>0</SvgText>

        {cfg.taxBox && shift === 'supply_left' ? (
          <>
            <Rect x={70} y={104} width={155} height={38} fill="rgba(245,158,11,0.22)" stroke="#F59E0B" strokeWidth={1} strokeDasharray="3,2" />
            <SvgText x={148} y={126} textAnchor="middle" fill="#D97706" fontSize={11} fontWeight="700">{taxLbl}</SvgText>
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

        {shift === 'demand_left' ? (
          <>
            <Line x1={90} y1={76} x2={345} y2={203} stroke="#6366F1" strokeWidth={3} strokeDasharray="6,4" />
            <SvgText x={352} y={206} fill="#6366F1" fontSize={13} fontWeight="800">D2</SvgText>
            <Line x1={70} y1={143} x2={225} y2={143} stroke="#6366F1" strokeDasharray="4,3" strokeWidth={1.2} />
            <Line x1={225} y1={143} x2={225} y2={218} stroke="#6366F1" strokeDasharray="4,3" strokeWidth={1.2} />
            <Circle cx={225} cy={143} r={5.5} fill="#6366F1" stroke="#FFFFFF" strokeWidth={2} />
            <SvgText x={198} y={136} fill="#6366F1" fontSize={12} fontWeight="800">{eq2Label}</SvgText>
            <Line x1={206} y1={82} x2={152} y2={82} stroke="#6366F1" strokeWidth={2} />
            <Polygon points="146,82 156,77 156,87" fill="#6366F1" />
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

        {shift === 'supply_right' ? (
          <>
            <Line x1={195} y1={198} x2={465} y2={63} stroke="#0D9488" strokeWidth={3} strokeDasharray="6,4" />
            <SvgText x={468} y={66} fill="#0D9488" fontSize={13} fontWeight="800">S2</SvgText>
            <Line x1={70} y1={143} x2={305} y2={143} stroke="#0D9488" strokeDasharray="4,3" strokeWidth={1.2} />
            <Line x1={305} y1={143} x2={305} y2={218} stroke="#0D9488" strokeDasharray="4,3" strokeWidth={1.2} />
            <Circle cx={305} cy={143} r={5.5} fill="#0D9488" stroke="#FFFFFF" strokeWidth={2} />
            <SvgText x={315} y={138} fill="#0D9488" fontSize={12} fontWeight="800">{eq2Label}</SvgText>
            <Line x1={325} y1={84} x2={382} y2={84} stroke="#0D9488" strokeWidth={2} />
            <Polygon points="388,84 378,79 378,89" fill="#0D9488" />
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

        {policyLine === 'floor' ? (
          <>
            <Line x1={70} y1={88} x2={455} y2={88} stroke="#F59E0B" strokeWidth={2.4} strokeDasharray="6,4" />
            <SvgText x={458} y={92} fill="#D97706" fontSize={12} fontWeight="800">{cfg.policyLabel || 'Floor'}</SvgText>
            <Rect x={195} y={81} width={140} height={14} rx={4} fill="rgba(245,158,11,0.2)" stroke="#F59E0B" strokeWidth={1} />
            <SvgText x={265} y={74} textAnchor="middle" fill="#D97706" fontSize={11} fontWeight="700">Surplus (Qs &gt; Qd)</SvgText>
            <Circle cx={195} cy={88} r={4} fill="#D97706" />
            <Circle cx={335} cy={88} r={4} fill="#D97706" />
          </>
        ) : null}
      </Svg>
      {cfg.note ? <Text style={[styles.chartNote, { color: axisCol }]}>{stripRawLatex(cfg.note)}</Text> : null}
    </View>
  );
}

function BarChartSvg({ cfg = {}, isDark }) {
  const bars = Array.isArray(cfg.bars)
    ? cfg.bars
    : Array.isArray(cfg.labels) && Array.isArray(cfg.values)
      ? cfg.labels.map((label, idx) => ({
          label: String(label),
          value: Number(cfg.values[idx]) || 0,
          color: BAR_PALETTE[idx % BAR_PALETTE.length],
        }))
      : [];
  if (!bars.length) return null;

  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const unit = cfg.unit || '';
  const vals = bars.map((b) => Number(b.value) || 0);
  const maxV = Math.max(0, ...vals) * 1.18 || 1;
  const minV = Math.min(0, ...vals) * 1.25;
  const span = maxV - minV || 1;

  const left = 58;
  const right = 492;
  const top = 26;
  const bottom = 200;
  const h = bottom - top;
  const yOf = (v) => top + ((maxV - v) / span) * h;
  const yZero = yOf(0);
  const slotW = (right - left) / bars.length;
  const barW = Math.min(54, slotW * 0.56);

  return (
    <Svg width="100%" height={202} viewBox="0 0 520 242">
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
            <Rect x={x} y={rectY} width={barW} height={rectH} rx={6} fill={b.color || BAR_PALETTE[idx % BAR_PALETTE.length]} />
            <SvgText x={cx} y={lblY} textAnchor="middle" fill={textCol} fontSize={11} fontWeight="700">
              {String(val).replace('.', ',') + unit}
            </SvgText>
            <SvgText x={cx} y={bottom + 20} textAnchor="middle" fill={axisCol} fontSize={11} fontWeight="600">
              {String(b.label).slice(0, 14)}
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
  const series = Array.isArray(cfg.series) && cfg.series.length
    ? cfg.series
    : Array.isArray(cfg.values) && cfg.values.length
      ? [{ name: cfg.yLabel || 'Nilai', color: '#0EA5E9', values: cfg.values }]
      : [];
  if (!labels.length || !series.length) return null;

  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const unit = cfg.unit || '';

  const allVals = series.flatMap((s) => (Array.isArray(s.values) ? s.values.map(Number) : []));
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const pad = Math.max(0.5, (rawMax - rawMin) * 0.16);
  const minV = rawMin >= 0 ? Math.max(0, Math.floor((rawMin - pad) * 10) / 10) : rawMin - pad;
  const maxV = Math.ceil((rawMax + pad) * 10) / 10;
  const span = maxV - minV || 1;

  const left = 62;
  const right = 486;
  const top = 28;
  const bottom = 196;
  const w = right - left;
  const h = bottom - top;
  const xOf = (i) => left + (labels.length > 1 ? (w * i) / (labels.length - 1) : w / 2);
  const yOf = (v) => top + ((maxV - v) / span) * h;

  return (
    <View>
      <Svg width="100%" height={202} viewBox="0 0 520 244">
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
          const col = s.color || BAR_PALETTE[si % BAR_PALETTE.length];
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
                  <SvgText x={p[0]} y={p[1] - 9} textAnchor="middle" fill={textCol} fontSize={10.5} fontWeight="700">
                    {String(p[2]).replace('.', ',') + unit}
                  </SvgText>
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
        {cfg.yLabel ? <SvgText x={left} y={14} fill={axisCol} fontSize={11.5} fontWeight="700">{cfg.yLabel}</SvgText> : null}
        {cfg.xLabel ? <SvgText x={right} y={236} textAnchor="end" fill={axisCol} fontSize={11.5} fontWeight="700">{cfg.xLabel}</SvgText> : null}
      </Svg>
    </View>
  );
}

function PieChartSvg({ cfg = {}, isDark }) {
  const slices = Array.isArray(cfg.slices) ? cfg.slices : [];
  const total = slices.reduce((s, sl) => s + Math.max(0, Number(sl.value) || 0), 0) || 1;
  const cx = 130;
  const cy = 110;
  const r = 84;
  const innerR = 40;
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

function LorenzChartSvg({ cfg = {}, isDark, trDyn }) {
  const curves = Array.isArray(cfg.curves) ? cfg.curves : [];
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const gridCol = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(148,163,184,0.28)';
  const textCol = isDark ? '#F1F5F9' : '#0F172A';
  const left = 68;
  const top = 24;
  const size = 186;
  const right = left + size;
  const bottom = top + size;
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
      <SvgText x={324} y={42} fill={axisCol} fontSize={11.5}>{trDyn('media:lorenz:line45', 'Garis 45° (Gini = 0)')}</SvgText>
      <SvgText x={left + size / 2} y={bottom + 34} textAnchor="middle" fill={axisCol} fontSize={11.5} fontWeight="700">
        {cfg.xLabel || trDyn('media:lorenz:x', 'Kumulatif Penduduk (%)')}
      </SvgText>
    </Svg>
  );
}

function normalizeDiagramNodes(item, trDyn) {
  const data =
    item && item.data && typeof item.data === 'object'
      ? item.data
      : item && item.config && typeof item.config === 'object'
        ? item.config
        : item || {};
  const diagramKind = String(item?.diagramKind || data.diagramKind || data.kind || '').toLowerCase();

  let nodes = Array.isArray(item?.nodes) && item.nodes.length
    ? item.nodes
    : Array.isArray(data.nodes) && data.nodes.length
      ? data.nodes
      : [];
  const edges = Array.isArray(item?.edges)
    ? item.edges
    : Array.isArray(data.edges)
      ? data.edges
      : [];

  const rawSteps = Array.isArray(item?.steps) && item.steps.length
    ? item.steps
    : Array.isArray(data.steps) && data.steps.length
      ? data.steps
      : Array.isArray(data.stages) && data.stages.length
        ? data.stages
        : [];

  if (!nodes.length && rawSteps.length) {
    const stageWord = trDyn('media:dg:stage', 'Tahap');
    nodes = rawSteps.map((st, idx) =>
      typeof st === 'string'
        ? { id: `st-${idx}`, label: stripRawLatex(st), sub: `${stageWord} ${idx + 1}` }
        : {
            id: st.id || `st-${idx}`,
            label: stripRawLatex(st.label || st.title || st.name || ''),
            sub: stripRawLatex(st.sub || st.subtitle || st.desc || ''),
          }
    );
  } else if (!nodes.length && (data.instrument || data.channel || data.impact)) {
    nodes = [
      data.instrument ? { id: 'inst', label: stripRawLatex(data.instrument), sub: trDyn('media:dg:inst', 'Instrumen') } : null,
      data.channel ? { id: 'chan', label: stripRawLatex(data.channel), sub: trDyn('media:dg:chan', 'Transmisi') } : null,
      data.impact ? { id: 'imp', label: stripRawLatex(data.impact), sub: trDyn('media:dg:imp', 'Dampak') } : null,
    ].filter(Boolean);
  } else if (!nodes.length && diagramKind === 'accounting_cycle') {
    nodes = [
      { id: 'ac-1', label: trDyn('media:ac:1', 'Bukti Transaksi'), sub: trDyn('media:ac:1s', 'Identifikasi & Analisis') },
      { id: 'ac-2', label: trDyn('media:ac:2', 'Jurnal Umum'), sub: trDyn('media:ac:2s', 'Pencatatan Kronologis') },
      { id: 'ac-3', label: trDyn('media:ac:3', 'Buku Besar'), sub: trDyn('media:ac:3s', 'Penggolongan Akun') },
      { id: 'ac-4', label: trDyn('media:ac:4', 'Laporan Keuangan'), sub: trDyn('media:ac:4s', 'Pengikhtisaran & Pelaporan') },
    ];
  } else if (!nodes.length && diagramKind === 'policy_flow') {
    nodes = [
      { id: 'pf-1', label: trDyn('media:pf:1', 'Instrumen BI / APBN'), sub: trDyn('media:dg:inst', 'Instrumen') },
      { id: 'pf-2', label: trDyn('media:pf:2', 'Uang Beredar / AD'), sub: trDyn('media:dg:chan', 'Transmisi') },
      { id: 'pf-3', label: trDyn('media:pf:3', 'Inflasi & Output'), sub: trDyn('media:dg:imp', 'Dampak') },
    ];
  }

  nodes = nodes
    .map((nd, idx) =>
      typeof nd === 'string'
        ? { id: `nd-${idx}`, label: stripRawLatex(nd), sub: '' }
        : {
            id: nd?.id || `nd-${idx}`,
            label: stripRawLatex(nd?.label || nd?.title || nd?.name || ''),
            sub: stripRawLatex(nd?.sub || nd?.subtitle || nd?.desc || ''),
          }
    )
    .filter((nd) => nd.label.trim().length > 0);

  return { diagramKind, nodes, edges };
}

function DiagramSvg({ item, isDark, trDyn }) {
  const axisCol = isDark ? '#94A3B8' : '#64748B';
  const textCol = isDark ? '#F8FAFC' : '#0F172A';
  const subCol = isDark ? '#CBD5E1' : '#475569';
  const { diagramKind, nodes, edges } = normalizeDiagramNodes(item, trDyn);

  if (diagramKind === 'circular_flow') {
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const rtk = byId.rtk || nodes[0] || { label: 'RTK', sub: trDyn('media:cf:rtk', 'Konsumen') };
    const rtp = byId.rtp || nodes[1] || { label: 'RTP', sub: trDyn('media:cf:rtp', 'Produsen') };
    const gov = byId.gov || nodes[2] || { label: trDyn('media:cf:gov', 'Pemerintah'), sub: trDyn('media:cf:govsub', 'Fiskal') };
    const mln = byId.mln || nodes[3] || { label: trDyn('media:cf:mln', 'Luar Negeri'), sub: trDyn('media:cf:mlnsub', 'Ekspor/Impor') };
    const skyTxt = isDark ? '#38BDF8' : '#0284C7';
    const emeraldTxt = isDark ? '#34D399' : '#059669';
    const amberTxt = isDark ? '#FBBF24' : '#D97706';

    return (
      <Svg width="100%" height={214} viewBox="0 0 560 254">
        <Path d="M 150 96 Q 280 28 408 96" fill="none" stroke="#0EA5E9" strokeWidth={2.5} />
        <Polygon points="410,96 398,90 403,101" fill="#0EA5E9" />
        <SvgText x={280} y={40} textAnchor="middle" fill={skyTxt} fontSize={12} fontWeight="700">
          {edges[0]?.label || trDyn('media:cf:e1', '(1) Faktor Produksi & Belanja')}
        </SvgText>

        <Path d="M 408 154 Q 280 218 150 154" fill="none" stroke="#10B981" strokeWidth={2.5} />
        <Polygon points="148,154 160,151 155,162" fill="#10B981" />
        <SvgText x={280} y={205} textAnchor="middle" fill={emeraldTxt} fontSize={12} fontWeight="700">
          {edges[1]?.label || trDyn('media:cf:e2', '(2) Balas Jasa & Barang/Jasa')}
        </SvgText>

        <Line x1={224} y1={125} x2={152} y2={125} stroke={isDark ? '#818CF8' : '#6366F1'} strokeWidth={2} strokeDasharray="4,3" />
        <Line x1={336} y1={125} x2={406} y2={125} stroke={isDark ? '#818CF8' : '#6366F1'} strokeWidth={2} strokeDasharray="4,3" />
        <Line x1={472} y1={156} x2={472} y2={196} stroke="#F59E0B" strokeWidth={2.2} />
        <SvgText x={252} y={238} textAnchor="middle" fill={amberTxt} fontSize={11.5} fontWeight="700">
          {edges[3]?.label || trDyn('media:cf:e4', '(4) Ekspor Barang ↔ Devisa Masuk')}
        </SvgText>

        <Rect x={14} y={96} width={136} height={58} rx={12} fill={isDark ? 'rgba(14,165,233,0.2)' : 'rgba(14,165,233,0.14)'} stroke="#0EA5E9" strokeWidth={2} />
        <SvgText x={82} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{rtk.label}</SvgText>
        <SvgText x={82} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{rtk.sub || ''}</SvgText>

        <Rect x={224} y={96} width={112} height={58} rx={12} fill={isDark ? 'rgba(99,102,241,0.22)' : 'rgba(99,102,241,0.14)'} stroke={isDark ? '#818CF8' : '#6366F1'} strokeWidth={2} />
        <SvgText x={280} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{gov.label}</SvgText>
        <SvgText x={280} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{gov.sub || ''}</SvgText>

        <Rect x={410} y={96} width={136} height={58} rx={12} fill={isDark ? 'rgba(16,185,129,0.2)' : 'rgba(16,185,129,0.14)'} stroke="#10B981" strokeWidth={2} />
        <SvgText x={478} y={120} textAnchor="middle" fill={textCol} fontSize={12.5} fontWeight="800">{rtp.label}</SvgText>
        <SvgText x={478} y={138} textAnchor="middle" fill={subCol} fontSize={10.5}>{rtp.sub || ''}</SvgText>

        <Rect x={394} y={198} width={152} height={46} rx={10} fill={isDark ? 'rgba(245,158,11,0.22)' : 'rgba(245,158,11,0.16)'} stroke="#F59E0B" strokeWidth={2} />
        <SvgText x={470} y={218} textAnchor="middle" fill={textCol} fontSize={12} fontWeight="800">{mln.label}</SvgText>
        <SvgText x={470} y={234} textAnchor="middle" fill={subCol} fontSize={10}>{mln.sub || ''}</SvgText>
      </Svg>
    );
  }

  const resolvedNodes = nodes.length
    ? nodes
    : [
        {
          id: 'fallback-0',
          label: stripRawLatex(item?.title || trDyn('media:dg:fallback', 'Diagram Alur Ekonomi')),
          sub: stripRawLatex(item?.caption || ''),
        },
      ];

  // Alur kartu vertikal berjenjang — terbaca tajam di HP/Tablet baik Light Mode maupun Dark Mode
  const stepThemes = isDark
    ? [
        { border: '#38BDF8', bg: 'rgba(14,165,233,0.14)', badge: '#0284C7' },
        { border: '#818CF8', bg: 'rgba(99,102,241,0.16)', badge: '#4F46E5' },
        { border: '#FBBF24', bg: 'rgba(245,158,11,0.14)', badge: '#D97706' },
        { border: '#34D399', bg: 'rgba(16,185,129,0.14)', badge: '#059669' },
        { border: '#F472B6', bg: 'rgba(236,72,153,0.14)', badge: '#DB2777' },
      ]
    : [
        { border: '#0284C7', bg: '#F0F9FF', badge: '#0284C7' },
        { border: '#4F46E5', bg: '#EEF2FF', badge: '#4F46E5' },
        { border: '#D97706', bg: '#FFFBEB', badge: '#D97706' },
        { border: '#059669', bg: '#ECFDF5', badge: '#059669' },
        { border: '#DB2777', bg: '#FDF2F8', badge: '#DB2777' },
      ];

  return (
    <View style={styles.flowStepWrap}>
      {resolvedNodes.map((nd, idx) => {
        const pal = stepThemes[idx % stepThemes.length];
        const edgeLabel = edges[idx]?.label ? stripRawLatex(edges[idx].label) : '';
        return (
          <React.Fragment key={nd.id || idx}>
            <View
              style={[
                styles.flowStepBox,
                {
                  borderColor: pal.border,
                  backgroundColor: pal.bg,
                },
              ]}
            >
              <View style={[styles.flowStepNum, { backgroundColor: pal.badge }]}>
                <Text style={styles.flowStepNumText}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.flowStepTitle, { color: textCol }]}>{nd.label}</Text>
                {nd.sub ? <Text style={[styles.flowStepSub, { color: subCol }]}>{nd.sub}</Text> : null}
              </View>
            </View>
            {idx < resolvedNodes.length - 1 ? (
              <View style={styles.flowArrowRow}>
                <View style={[styles.flowArrowStem, { backgroundColor: axisCol }]} />
                {edgeLabel ? (
                  <Text style={[styles.flowEdgePill, { color: subCol, backgroundColor: isDark ? 'rgba(148,163,184,0.14)' : '#F1F5F9' }]}>
                    {edgeLabel}
                  </Text>
                ) : null}
                <Ionicons name="arrow-down" size={16} color={axisCol} />
              </View>
            ) : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}

export default function QuestionMediaRenderer({ media = [] }) {
  const { theme, isDark, t, languageCode } = useTheme();
  useContentTranslationTick();
  const trDyn = (key, raw) => getDynamicText(key, raw, { lang: languageCode, autoQueue: true });
  const { width: screenW } = useWindowDimensions();
  const colors = {
    card: theme?.card || '#FFFFFF',
    border: theme?.border || '#E2E8F0',
    text: theme?.text || '#0F172A',
    textMuted: theme?.muted || '#64748B',
  };
  const [zoomItem, setZoomItem] = useState(null);
  const [zoomedIn, setZoomedIn] = useState(false);

  const mediaList = Array.isArray(media) ? media : (media && typeof media === 'object' ? [media] : []);
  if (!mediaList.length) return null;

  return (
    <View style={styles.stack}>
      {mediaList.map((item, idx) => {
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
                  setZoomItem({ assetSrc, caption: item.caption || item.alt || trDyn('media:img:title', 'Gambar Soal') });
                }}
                style={styles.imgPress}
                accessibilityLabel={item.alt || trDyn('media:img:zoom', 'Ketuk untuk Perbesar')}
              >
                <Image source={assetSrc} style={styles.stimImg} resizeMode="contain" />
                <View style={styles.zoomPill}>
                  <Ionicons name="search-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.zoomPillText}>{trDyn('media:img:zoom', 'Ketuk untuk Perbesar')}</Text>
                </View>
              </Pressable>
              {item.caption ? (
                <Text style={[styles.caption, { color: colors.textMuted }]}>{stripRawLatex(item.caption)}</Text>
              ) : null}
            </View>
          );
        }

        if (item.type === 'table') {
          const headers = Array.isArray(item.headers) ? item.headers : [];
          const rows = Array.isArray(item.rows) ? item.rows : [];
          const aligns = Array.isArray(item.align) ? item.align : [];
          const colW = headers.length <= 2 ? 156 : headers.length === 3 ? 124 : 112;

          return (
            <View
              key={`tbl-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(14,165,233,0.18)' : '#E0F2FE', color: '#0284C7' }]}>{t('common.dataTable')}</Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{stripRawLatex(item.title)}</Text>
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
                              width: ci === 0 && headers.length >= 3 ? Math.max(96, colW - 8) : colW,
                              color: colors.text,
                              textAlign: aligns[ci] || 'left',
                            },
                          ]}
                        >
                          {stripRawLatex(h)}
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
                        const txt = stripRawLatex(cell);
                        const isNum = aligns[ci] === 'right' || /^(Rp|US\$|[+\-−]?\d[\d.,]*%?)$/.test(txt.trim());
                        return (
                          <Text
                            key={ci}
                            style={[
                              styles.tblCell,
                              {
                                width: ci === 0 && headers.length >= 3 ? Math.max(96, colW - 8) : colW,
                                color: colors.text,
                                textAlign: aligns[ci] || (isNum ? 'right' : 'left'),
                                fontVariant: isNum ? ['tabular-nums'] : undefined,
                              },
                            ]}
                          >
                            {txt}
                          </Text>
                        );
                      })}
                    </View>
                  ))}
                </View>
              </ScrollView>
              {item.caption ? (
                <Text style={[styles.caption, { color: colors.textMuted }]}>{stripRawLatex(item.caption)}</Text>
              ) : null}
            </View>
          );
        }

        if (item.type === 'curve_supply_demand') {
          const cfg = item.data || item.config || {};
          return (
            <View key={`sd-${idx}`} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5', color: '#059669' }]}>{t('common.marketCurve')}</Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{stripRawLatex(item.title)}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                <SupplyDemandChart cfg={cfg} isDark={isDark} trDyn={trDyn} />
              </View>
              {item.caption ? <Text style={[styles.caption, { color: colors.textMuted }]}>{stripRawLatex(item.caption)}</Text> : null}
            </View>
          );
        }

        if (item.type === 'chart_bar' || item.type === 'chart_line') {
          const cfg = item.data || item.config || {};
          const isLorenz = cfg.chartKind === 'lorenz' || Array.isArray(cfg.curves);
          return (
            <View key={`chv-${idx}`} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5', color: '#059669' }]}>
                    {item.type === 'chart_bar' ? t('common.barChart') : t('common.lineChart')}
                  </Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{stripRawLatex(item.title)}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                {item.type === 'chart_bar' ? (
                  <BarChartSvg cfg={cfg} isDark={isDark} />
                ) : isLorenz ? (
                  <LorenzChartSvg cfg={cfg} isDark={isDark} trDyn={trDyn} />
                ) : (
                  <LineChartSvg cfg={cfg} isDark={isDark} />
                )}
              </View>
              {item.caption ? <Text style={[styles.caption, { color: colors.textMuted }]}>{stripRawLatex(item.caption)}</Text> : null}
            </View>
          );
        }

        if (item.type === 'chart') {
          const kind = item.chartKind || 'bar';
          const cfg = item.config || item.data || {};
          return (
            <View
              key={`ch-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text style={[styles.kindPill, { backgroundColor: isDark ? 'rgba(16,185,129,0.18)' : '#D1FAE5', color: '#059669' }]}>
                    {kind === 'line' ? t('common.lineChart') : kind === 'supply_demand' ? t('common.marketCurve') : t('common.barChart')}
                  </Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{stripRawLatex(item.title)}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                {kind === 'supply_demand' ? <SupplyDemandChart cfg={cfg} isDark={isDark} trDyn={trDyn} /> : null}
                {kind === 'bar' ? <BarChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'line' ? <LineChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'pie' ? <PieChartSvg cfg={cfg} isDark={isDark} /> : null}
                {kind === 'lorenz' ? <LorenzChartSvg cfg={cfg} isDark={isDark} trDyn={trDyn} /> : null}
              </View>
            </View>
          );
        }

        if (item.type === 'diagram' || item.type === 'diagram_flow') {
          return (
            <View
              key={`dg-${idx}`}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {item.title ? (
                <View style={[styles.mediaHead, { borderBottomColor: colors.border }]}>
                  <Text
                    style={[
                      styles.kindPill,
                      {
                        backgroundColor: isDark ? 'rgba(99,102,241,0.22)' : '#E0E7FF',
                        color: isDark ? '#A5B4FC' : '#4F46E5',
                      },
                    ]}
                  >
                    {t('common.flowDiagram')}
                  </Text>
                  <Text style={[styles.mediaTitle, { color: colors.text }]} numberOfLines={2}>{stripRawLatex(item.title)}</Text>
                </View>
              ) : null}
              <View style={styles.svgPad}>
                <DiagramSvg item={item} isDark={isDark} trDyn={trDyn} />
              </View>
              {item.caption ? <Text style={[styles.caption, { color: colors.textMuted }]}>{stripRawLatex(item.caption)}</Text> : null}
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
            <Text style={styles.lbTitle} numberOfLines={2}>{zoomItem?.caption || trDyn('media:img:preview', 'Pratinjau Gambar')}</Text>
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
                  width: zoomedIn ? screenW * 1.65 : Math.min(screenW - 24, 680),
                  height: zoomedIn ? screenW * 2.1 : Math.min(screenW * 1.25, 680),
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
  flowStepWrap: { gap: 4, paddingHorizontal: 6, paddingVertical: 4 },
  flowStepBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.4,
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  flowStepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flowStepNumText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  flowStepTitle: { fontSize: 13, fontWeight: '800', lineHeight: 18 },
  flowStepSub: { fontSize: 11.5, fontWeight: '600', marginTop: 2, lineHeight: 16 },
  flowArrowRow: { alignItems: 'center', paddingVertical: 1, gap: 1 },
  flowArrowStem: { width: 1.5, height: 6, borderRadius: 1, opacity: 0.7 },
  flowEdgePill: { fontSize: 10.5, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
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
