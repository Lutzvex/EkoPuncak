import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS } from '../theme/colors';

let _AnimatedPath = null;
function AnimatedPath(props) {
  if (!_AnimatedPath) {
    try {
      _AnimatedPath = Animated.createAnimatedComponent(Path);
    } catch (e) {
      _AnimatedPath = Path;
    }
  }
  const Comp = _AnimatedPath;
  return <Comp {...props} />;
}

import RakaMascotComponent from './RakaMascot';

/**
 * Re-export Maskot resmi pemandu gunung EkoPuncak bernama "Raka" dari komponen global
 * agar 100% identik di Welcome/Onboarding DAN seluruh menu Naik Gunung.
 */
export const RakaMascot = RakaMascotComponent;

/**
 * Ikon 4 bar sinyal bertingkat di sisi kiri kartu pemahaman (Tahap 3).
 */
export function SignalBarsIcon({ level = 1, active = false }) {
  const activeColor = active ? COLORS.emeraldDark : COLORS.emerald;
  const inactiveColor = '#CBD5E1';
  const heights = [7, 11, 15, 20];

  return (
    <View
      style={[
        styles.signalBox,
        active && {
          backgroundColor: '#ECFDF5',
          borderColor: COLORS.emerald,
        },
      ]}
    >
      <View style={styles.signalBarsRow}>
        {heights.map((h, idx) => {
          const lit = idx < level;
          return (
            <View
              key={idx}
              style={[
                styles.signalBar,
                {
                  height: h,
                  backgroundColor: lit ? activeColor : inactiveColor,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const POS_RANGE_BY_GRADE = {
  10: { startPos: 1, endPos: 12 },
  11: { startPos: 13, endPos: 22 },
  12: { startPos: 23, endPos: 31 },
};

/**
 * Animated Semi-Circle Arc Gauge untuk Tahap 6.
 * Menampilkan awal perjalanan murni sesuai kelas pilihan:
 * - Kelas 10: Pos 1 – Puncak 12
 * - Kelas 11: Pos 13 – Puncak 22
 * - Kelas 12: Pos 23 – Puncak 31
 */
export function SemiCircleArcGauge({ grade = 11, gradeLabel, targetXP, dailyMinutes }) {
  const range = POS_RANGE_BY_GRADE[Number(grade)] || POS_RANGE_BY_GRADE[11];
  const progressAnim = useRef(new Animated.Value(0)).current;
  const radius = 92;
  const arcLen = Math.PI * radius; // ~289.03
  // Target lulus >= 80% digambarkan sepanjang kurva ekspedisi (0 -> 82% busur visual target)
  const targetRatio = 0.82;

  useEffect(() => {
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: targetRatio,
      duration: 1150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progressAnim]);

  const dashOffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [arcLen, 0],
  });

  return (
    <View style={styles.gaugeCard}>
      <View style={styles.gaugeTopLabels}>
        <View style={styles.gaugeBadgeStart}>
          <Text style={styles.gaugeBadgeStartText}>POS {range.startPos} · 0 XP</Text>
        </View>
        <View style={styles.gaugeBadgeEnd}>
          <Text style={styles.gaugeBadgeEndText}>TARGET ≥ 80% · PUNCAK {range.endPos}</Text>
        </View>
      </View>

      <View style={styles.gaugeSvgWrap}>
        <Svg width={240} height={134} viewBox="0 0 240 134">
          <Defs>
            <LinearGradient id="routeGaugeGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#10B981" />
              <Stop offset="0.55" stopColor="#0EA5E9" />
              <Stop offset="1" stopColor="#4F46E5" />
            </LinearGradient>
          </Defs>

          {/* Track Background Arc */}
          <Path
            d="M 28 114 A 92 92 0 0 1 212 114"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={18}
            strokeLinecap="round"
          />

          {/* Animated Expedition Target Trajectory Arc */}
          <AnimatedPath
            d="M 28 114 A 92 92 0 0 1 212 114"
            fill="none"
            stroke="url(#routeGaugeGrad)"
            strokeWidth={18}
            strokeLinecap="round"
            strokeDasharray={`${arcLen} ${arcLen}`}
            strokeDashoffset={dashOffset}
          />

          {/* Pure Start Anchor Beacon */}
          <Circle cx="28" cy="114" r="10" fill="#FFFFFF" stroke="#B45309" strokeWidth="4" />
          {/* Summit Goal Beacon at >= 80% */}
          <Circle cx="197" cy="61" r="8" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="3.5" />
        </Svg>

        <View style={styles.gaugeCenterReadout}>
          <Text style={styles.gaugeXpValue}>0 XP</Text>
          <Text style={styles.gaugeLeagueLabel}>Pos {range.startPos} · Liga Perunggu</Text>
          <Text style={styles.gaugeTargetNote}>Target Lulus ≥ 80% (Puncak {range.endPos})</Text>
        </View>
      </View>

      <View style={styles.gaugeSummaryPills}>
        <View style={styles.summaryPill}>
          <Text style={styles.summaryPillK}>JALUR DIPILIH</Text>
          <Text style={styles.summaryPillV} numberOfLines={1}>
            {gradeLabel}
          </Text>
        </View>
        <View style={styles.summaryPill}>
          <Text style={styles.summaryPillK}>RITME HARIAN</Text>
          <Text style={styles.summaryPillV} numberOfLines={1}>
            {dailyMinutes} mnt · {targetXP} XP
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  waveHandWrap: {
    position: 'absolute',
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveArmPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFBEB',
    borderWidth: 2,
    borderColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  waveHandEmoji: {
    fontSize: 16,
  },
  sparkleTag: {
    position: 'absolute',
  },

  signalBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signalBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 22,
  },
  signalBar: {
    width: 5,
    borderRadius: 3,
  },

  gaugeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 16,
    width: '100%',
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  gaugeTopLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  gaugeBadgeStart: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  gaugeBadgeStartText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#B45309',
  },
  gaugeBadgeEnd: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
  },
  gaugeBadgeEndText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.indigo,
  },
  gaugeSvgWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginTop: 2,
  },
  gaugeCenterReadout: {
    position: 'absolute',
    bottom: 6,
    alignItems: 'center',
  },
  gaugeXpValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.ink,
    lineHeight: 28,
  },
  gaugeLeagueLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.emeraldDark,
    marginTop: 2,
  },
  gaugeTargetNote: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.slate,
    marginTop: 1,
  },
  gaugeSummaryPills: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  summaryPill: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  summaryPillK: {
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.slateLight,
    letterSpacing: 0.4,
  },
  summaryPillV: {
    fontSize: 12.5,
    fontWeight: '900',
    color: COLORS.ink,
    marginTop: 2,
  },
});
