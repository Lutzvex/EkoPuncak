// In-app Android Widget visual preview (17 adaptive-contrast variants), simplified Settings panel
// ("Acak Pratinjau"), Duolingo-style Auto-Cycle WidgetPinPromptModal (reduceMotion compliant),
// One-Tap Pin, and universal Android Manual Guide.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  ImageBackground,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import useResponsive from '../hooks/useResponsive';
import { MIN_TOUCH_TARGET } from '../theme/tokens';
import { WIDGET_ASSETS } from '../widgets/EkoPuncakWidgets';
import {
  WIDGET_NAMES,
  buildWidgetSnapshotFromState,
  getWidgetCopy,
  resolveWidgetMood,
  saveWidgetPromptMeta,
} from '../widgets/widgetStorage';
import {
  isAndroidWidgetNativeAvailable,
  pinWidgetToHomeScreen,
} from '../widgets/widgetNativeBridge';
import {
  refreshAllEkoPuncakWidgets,
  schedulePostPinWidgetRefresh,
} from '../widgets/widgetTaskHandler';
import {
  WIDGET_PROMPT_CYCLE_VARIANTS,
  normalizeWidgetVariantKey,
  pickNextPreviewVariant,
} from '../utils/widgetAssetHelpers';

const AUTO_CYCLE_INTERVAL_MS = 2500;

export function WidgetLivePreview({ sizeKey = 'medium', snapshot, mood }) {
  const resolvedVariant = mood ? normalizeWidgetVariantKey(mood) : resolveWidgetMood(snapshot);
  const copy = useMemo(() => getWidgetCopy(snapshot, resolvedVariant), [snapshot, resolvedVariant]);

  if (sizeKey === 'small') {
    const smallImg = WIDGET_ASSETS.small[resolvedVariant] || WIDGET_ASSETS.small.semangat;
    return (
      <View style={styles.smallOuter}>
        <ImageBackground
          source={smallImg}
          style={styles.smallFrame}
          imageStyle={{ borderRadius: 20 }}
          resizeMode="cover"
        >
          <View style={styles.smallTopOverlay}>
            <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
              <Text style={[styles.streakPillTxt, { color: copy.badgeText }]} numberOfLines={1}>
                {`${copy.symbol} ${copy.streakBadgeText}`}
              </Text>
            </View>
            <View style={[styles.smallScrimPill, { backgroundColor: copy.scrimColor }]}>
              <Text style={[styles.smallStatusTxt, { color: copy.textColor }]} numberOfLines={1}>
                {copy.smallLabel}
              </Text>
            </View>
          </View>
        </ImageBackground>
      </View>
    );
  }

  if (sizeKey === 'large') {
    const largeImg = WIDGET_ASSETS.wide[resolvedVariant] || WIDGET_ASSETS.wide.semangat;
    const pctWidth = `${Math.max(0, Math.min(100, copy.xpPct))}%`;
    return (
      <View style={styles.largeFrame}>
        <ImageBackground source={largeImg} style={styles.largeHero} resizeMode="cover">
          <View style={styles.heroLeftCol}>
            <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
              <Text style={[styles.streakPillTxt, { color: copy.badgeText }]} numberOfLines={1}>
                {`${copy.symbol} ${copy.streakBadgeText}`}
              </Text>
            </View>
            <View style={[styles.heroScrimBox, { backgroundColor: copy.scrimColor }]}>
              <Text style={[styles.heroTitleTxt, { color: copy.textColor }]} numberOfLines={2}>
                {copy.mediumTitle}
              </Text>
              <Text style={[styles.heroSubTxt, { color: copy.subtextColor }]} numberOfLines={1}>
                {copy.mediumSub}
              </Text>
            </View>
          </View>
          <View style={{ flex: 36 }} />
        </ImageBackground>

        <View style={styles.largeBottomPanel}>
          <View style={{ gap: 5 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.xpLabelTxt}>{copy.xpTitle}</Text>
              <Text style={styles.xpValTxt}>{copy.xpProgressText}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: pctWidth, backgroundColor: copy.progressFill }]} />
            </View>
          </View>

          <View style={styles.posChip}>
            <Ionicons name="flag-outline" size={13} color="#0F172A" />
            <Text style={styles.posChipTxt} numberOfLines={1}>
              {copy.activePosText}
            </Text>
          </View>

          <View style={styles.largeBtnRow}>
            <View style={[styles.largeShortcutBtn, { backgroundColor: '#047857' }]}>
              <Text style={styles.largeShortcutTxt} numberOfLines={1}>
                {copy.btnMountain}
              </Text>
            </View>
            <View style={[styles.largeShortcutBtn, { backgroundColor: '#4338CA' }]}>
              <Text style={styles.largeShortcutTxt} numberOfLines={1}>
                {copy.btnQuestionBank}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  const mediumImg = WIDGET_ASSETS.wide[resolvedVariant] || WIDGET_ASSETS.wide.semangat;
  return (
    <ImageBackground
      source={mediumImg}
      style={styles.mediumFrame}
      imageStyle={{ borderRadius: 22 }}
      resizeMode="cover"
    >
      <View style={styles.mediumLeftCol}>
        <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
          <Text style={[styles.streakPillTxt, { color: copy.badgeText }]} numberOfLines={1}>
            {`${copy.symbol} ${copy.streakBadgeText}`}
          </Text>
        </View>
        <View style={[styles.heroScrimBox, { backgroundColor: copy.scrimColor }]}>
          <Text style={[styles.mediumTitleTxt, { color: copy.textColor }]} numberOfLines={1}>
            {copy.mediumTitle}
          </Text>
          <Text style={[styles.heroSubTxt, { color: copy.subtextColor }]} numberOfLines={1}>
            {copy.mediumSub}
          </Text>
        </View>
        <View style={[styles.ctaPill, { backgroundColor: copy.ctaBg }]}>
          <Text style={[styles.ctaPillTxt, { color: copy.ctaText }]} numberOfLines={1}>
            {copy.ctaLabel}
          </Text>
        </View>
      </View>
      <View style={{ flex: 35 }} />
    </ImageBackground>
  );
}

const SIZE_LABEL_MAP = {
  small: '2x2 (Ringkas)',
  medium: '4x2 (Sedang)',
  large: '4x4 (Lengkap)',
};

const MANUAL_GUIDE_STEPS = [
  {
    num: 1,
    title: 'Tekan & Tahan Area Kosong Layar Utama',
    desc: 'Kembali ke Layar Utama HP Android, lalu tekan dan tahan area kosong (atau cubit layar dengan dua jari).',
  },
  {
    num: 2,
    title: 'Ketuk Widget lalu Cari EkoPuncak',
    desc: 'Ketuk menu Widget, lalu gulir atau ketik "EkoPuncak" di kolom pencarian.',
  },
  {
    num: 3,
    title: 'Pilih Ukuran & Geser ke Layar Utama',
    desc: 'Pilih ukuran 2x2, 4x2, atau 4x4 lalu geser ke posisi yang kamu inginkan di Layar Utama.',
  },
];

function WidgetManualGuideBody({
  theme,
  isDark,
  t,
  sizeKey = 'medium',
  reason = null,
  onOpenSettings,
  onClose,
}) {
  const chosenSizeLabel = SIZE_LABEL_MAP[sizeKey] || SIZE_LABEL_MAP.medium;
  const guideTitle = typeof t === 'function' ? t('widget.pinManualTitle') : 'Cara Pasang Manual';
  const showBlockedNote =
    reason === 'xiaomi_blocked' ||
    reason === 'timeout' ||
    reason === 'launcher_unsupported' ||
    reason === 'pin_error' ||
    reason === 'expo_go_or_unavailable';

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.rowBetween}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={[styles.icoBadge, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="grid-outline" size={20} color={theme.accentDark} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{guideTitle}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, marginTop: 1 }}>
              Ukuran dipilih: EkoPuncak Raka {chosenSizeLabel}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={onClose}
          style={styles.closeHitTarget}
          accessibilityRole="button"
          accessibilityLabel="Tutup panduan manual"
        >
          <Ionicons name="close" size={22} color={theme.muted} />
        </TouchableOpacity>
      </View>

      {showBlockedNote ? (
        <View
          style={[
            styles.manualNoticeBox,
            {
              backgroundColor: isDark ? 'rgba(245,158,11,0.16)' : '#FFFBEB',
              borderColor: isDark ? 'rgba(251,191,36,0.42)' : '#F59E0B',
            },
          ]}
        >
          <Ionicons
            name="information-circle"
            size={18}
            color={isDark ? '#FBBF24' : '#B45309'}
            style={{ marginTop: 1 }}
          />
          <Text style={[styles.manualNoticeTxt, { color: isDark ? '#FDE68A' : '#78350F' }]}>
            {reason === 'expo_go_or_unavailable'
              ? 'Pemasangan 1-klik hanya tersedia di aplikasi APK/Play Store. Kamu tetap bisa memasang widget lewat menu Widget HP Android.'
              : 'Beberapa launcher Android membatasi pemasangan widget 1-klik otomatis. Ikuti 3 langkah cepat di bawah ini:'}
          </Text>
        </View>
      ) : null}

      <View style={{ gap: 9 }}>
        {MANUAL_GUIDE_STEPS.map((st) => (
          <View
            key={st.num}
            style={[
              styles.manualStepRow,
              {
                backgroundColor: theme.elevated,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.manualStepBadge}>
              <Text style={styles.manualStepBadgeTxt}>{st.num}</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text style={[styles.manualStepTitle, { color: theme.text }]}>{st.title}</Text>
              <Text style={[styles.manualStepDesc, { color: theme.muted }]}>{st.desc}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Catatan tips netral untuk semua launcher Android */}
      <View
        style={[
          styles.manualTipBox,
          {
            backgroundColor: isDark ? 'rgba(14,165,233,0.15)' : '#F0F9FF',
            borderColor: isDark ? 'rgba(56,189,248,0.38)' : '#7DD3FC',
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="bulb-outline" size={16} color={isDark ? '#38BDF8' : '#0369A1'} />
          <Text style={{ fontSize: 12, fontWeight: '900', color: isDark ? '#BAE6FD' : '#0369A1' }}>
            Tips Jika Widget Belum Terlihat
          </Text>
        </View>
        <Text style={{ fontSize: 12, fontWeight: '600', color: isDark ? '#E0F2FE' : '#0C4A6E', lineHeight: 17 }}>
          Jika belum langsung terlihat di daftar utama, cek bagian <Text style={{ fontWeight: '900' }}>&quot;Widget Android&quot;</Text> atau <Text style={{ fontWeight: '900' }}>&quot;Semua Widget&quot;</Text> pada launcher HP Anda. Untuk mengizinkan pasang 1-klik, ketuk <Text style={{ fontWeight: '900' }}>Buka Izin Aplikasi</Text> lalu aktifkan izin <Text style={{ fontWeight: '900' }}>Pintasan Layar Utama</Text>.
        </Text>
      </View>

      <View style={{ gap: 8, marginTop: 2 }}>
        <TouchableOpacity
          onPress={onOpenSettings}
          activeOpacity={0.85}
          accessibilityRole="button"
          style={[styles.pinBtn, { backgroundColor: '#0369A1', marginTop: 0 }]}
        >
          <Ionicons name="settings-outline" size={17} color="#FFFFFF" />
          <Text style={styles.pinBtnTxt}>Buka Izin Aplikasi</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onClose}
          activeOpacity={0.85}
          accessibilityRole="button"
          style={[styles.secondaryOutlineBtn, { borderColor: theme.border, backgroundColor: theme.elevated }]}
        >
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>Mengerti, Tutup</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function WidgetManualGuideModal({ visible, sizeKey, reason, onClose }) {
  const { theme, isDark, reduceMotion, t } = useTheme();
  const { isTablet, insets } = useResponsive();

  const handleOpenSettings = () => {
    if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
    Linking.openSettings().catch(() => {});
  };

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType={reduceMotion ? 'none' : isTablet ? 'fade' : 'slide'}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.sheetBackdrop,
          {
            justifyContent: isTablet ? 'center' : 'flex-end',
            padding: isTablet ? 24 : 0,
          },
        ]}
      >
        {!isTablet ? (
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        ) : null}
        <View
          style={[
            styles.manualSheetCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              borderBottomLeftRadius: isTablet ? 24 : 0,
              borderBottomRightRadius: isTablet ? 24 : 0,
              maxWidth: isTablet ? 500 : undefined,
              paddingBottom: isTablet ? 18 : Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          {!isTablet ? (
            <View style={{ alignItems: 'center', marginBottom: 10 }}>
              <View style={{ width: 40, height: 4, borderRadius: 99, backgroundColor: theme.borderStrong || theme.border }} />
            </View>
          ) : null}
          <ScrollView showsVerticalScrollIndicator={false}>
            <WidgetManualGuideBody
              theme={theme}
              isDark={isDark}
              t={t}
              sizeKey={sizeKey}
              reason={reason}
              onOpenSettings={handleOpenSettings}
              onClose={onClose}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

async function runOneTapPinFlow({
  sizeKey,
  snapshot,
  userId,
  t,
  showToast,
  reduceMotion,
  onPinned,
  onNeedManualGuide,
}) {
  const widgetName = WIDGET_NAMES[sizeKey] || WIDGET_NAMES.medium;
  await refreshAllEkoPuncakWidgets(snapshot, { timeoutMs: 800 }).catch(() => {});
  const res = await pinWidgetToHomeScreen(widgetName, { timeoutMs: 1500 });

  if (res.ok) {
    if (!reduceMotion) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    await saveWidgetPromptMeta(
      {
        pinned: true,
        dismissed: true,
        shownAt: new Date().toISOString(),
      },
      userId
    );
    schedulePostPinWidgetRefresh(snapshot, [0, 650, 1800]);
    if (typeof showToast === 'function') showToast(t('widget.pinSuccessToast'));
    if (typeof onPinned === 'function') onPinned();
    return res;
  }

  if (res.reason === 'xiaomi_blocked' || res.reason === 'timeout') {
    schedulePostPinWidgetRefresh(snapshot, [500, 1800]);
  }

  if (res.reason === 'not_android') {
    Alert.alert(t('settings.item.widget'), t('widget.pinIosMsg'));
    return res;
  }

  if (!reduceMotion) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  }
  if (typeof onNeedManualGuide === 'function') {
    onNeedManualGuide(res.reason || 'manual');
  } else {
    Alert.alert(t('widget.pinManualTitle'), t('widget.pinManualMsg'));
  }
  return res;
}

export function WidgetSettingsPanel() {
  const { state } = useSyncState();
  const { theme, languageCode, reduceMotion, t, showToast } = useTheme();
  const uid = String(state?.user?.id || '').trim();

  const liveSnapshot = useMemo(
    () => buildWidgetSnapshotFromState(state, languageCode),
    [state, languageCode]
  );
  const liveVariant = useMemo(() => resolveWidgetMood(liveSnapshot), [liveSnapshot]);

  const [selectedSize, setSelectedSize] = useState('medium');
  const [previewOverride, setPreviewOverride] = useState(null);
  const [pinning, setPinning] = useState(false);
  const [manualGuide, setManualGuide] = useState({ open: false, reason: null });

  const activeVariant = previewOverride || liveVariant;
  const isShowingLive = previewOverride === null;
  const isNativeReady = isAndroidWidgetNativeAvailable();

  const sizeOptions = [
    { key: 'small', icon: 'square-outline', title: t('widget.sizeSmallTitle'), desc: t('widget.sizeSmallDesc') },
    { key: 'medium', icon: 'tablet-landscape-outline', title: t('widget.sizeMediumTitle'), desc: t('widget.sizeMediumDesc') },
    { key: 'large', icon: 'grid-outline', title: t('widget.sizeLargeTitle'), desc: t('widget.sizeLargeDesc') },
  ];

  const handleRandomizePreview = () => {
    if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
    setPreviewOverride((prev) => pickNextPreviewVariant(prev || liveVariant));
  };

  const handleResetToLive = () => {
    if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
    setPreviewOverride(null);
    refreshAllEkoPuncakWidgets(liveSnapshot).catch(() => {});
  };

  const handlePin = async () => {
    if (pinning) return;
    if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
    setPinning(true);
    try {
      await runOneTapPinFlow({
        sizeKey: selectedSize,
        snapshot: liveSnapshot,
        userId: uid,
        t,
        showToast,
        reduceMotion,
        onNeedManualGuide: (reason) => {
          setManualGuide({ open: true, reason });
        },
      });
    } finally {
      setPinning(false);
    }
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={[styles.icoBadge, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="apps-outline" size={20} color={theme.accentDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{t('widget.panelTitle')}</Text>
            <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, marginTop: 2, lineHeight: 17 }}>
              {t('widget.panelSub')}
            </Text>
          </View>
        </View>

        <View style={styles.previewStage}>
          <WidgetLivePreview sizeKey={selectedSize} snapshot={liveSnapshot} mood={activeVariant} />
        </View>

        <View style={styles.previewActionRow}>
          <TouchableOpacity
            onPress={handleRandomizePreview}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Acak pratinjau ekspresi Raka"
            style={[
              styles.randomizeBtn,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.accent,
              },
            ]}
          >
            <Ionicons name="shuffle-outline" size={16} color={theme.accentDark} />
            <Text style={[styles.randomizeBtnTxt, { color: theme.accentDark }]}>
              Acak Pratinjau
            </Text>
          </TouchableOpacity>

          {!isShowingLive ? (
            <TouchableOpacity
              onPress={handleResetToLive}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Kembalikan ke kondisi streak saat ini"
              style={[
                styles.resetLiveBtn,
                {
                  backgroundColor: theme.elevated,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.resetLiveTxt, { color: theme.text }]}>Kondisi Asli</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={[styles.dynamicCaptionTxt, { color: theme.muted }]}>
          17 ekspresi Raka berubah otomatis mengikuti waktu, streak, dan kehadiranmu.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 9 }]}>
        {sizeOptions.map((opt) => {
          const active = selectedSize === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => {
                if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
                setSelectedSize(opt.key);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.sizeOptionRow,
                {
                  backgroundColor: active ? theme.accentSoft : theme.elevated,
                  borderColor: active ? theme.accent : theme.border,
                },
              ]}
            >
              <Ionicons name={opt.icon} size={20} color={active ? theme.accentDark : theme.muted} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13.5, fontWeight: '900', color: theme.text }}>{opt.title}</Text>
                <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, marginTop: 1 }}>{opt.desc}</Text>
              </View>
              <Ionicons
                name={active ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={active ? theme.accentDark : theme.muted}
              />
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          disabled={pinning}
          onPress={handlePin}
          activeOpacity={0.85}
          accessibilityRole="button"
          style={[styles.pinBtn, { opacity: pinning ? 0.65 : 1 }]}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.pinBtnTxt}>{pinning ? t('widget.pinningBtn') : t('widget.pinNowBtn')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
            setManualGuide({ open: true, reason: 'manual' });
          }}
          activeOpacity={0.85}
          accessibilityRole="button"
          style={[styles.secondaryOutlineBtn, { borderColor: theme.border, backgroundColor: theme.elevated }]}
        >
          <Ionicons name="help-circle-outline" size={16} color={theme.accentDark} />
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>
            {t('widget.pinManualTitle')}
          </Text>
        </TouchableOpacity>

        {!isNativeReady && Platform.OS === 'android' ? (
          <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, textAlign: 'center', lineHeight: 16 }}>
            {t('widget.pinExpoGoMsg')}
          </Text>
        ) : null}
      </View>

      <WidgetManualGuideModal
        visible={manualGuide.open}
        sizeKey={selectedSize}
        reason={manualGuide.reason}
        onClose={() => {
          setManualGuide({ open: false, reason: null });
          refreshAllEkoPuncakWidgets(liveSnapshot).catch(() => {});
        }}
      />
    </View>
  );
}

export function WidgetPinPromptModal({
  visible,
  onClose,
  onPinned,
  onDismissLater,
}) {
  const { state } = useSyncState();
  const { theme, isDark, languageCode, reduceMotion, t, showToast } = useTheme();
  const insets = useSafeAreaInsets();
  const uid = String(state?.user?.id || '').trim();

  const [selectedSize, setSelectedSize] = useState('medium');
  const [pinning, setPinning] = useState(false);
  const [manualReason, setManualReason] = useState(null);
  const [cycleIndex, setCycleIndex] = useState(0);

  const previewOpacity = useRef(new Animated.Value(1)).current;

  const liveSnapshot = useMemo(
    () => buildWidgetSnapshotFromState(state, languageCode),
    [state, languageCode]
  );
  const liveVariant = useMemo(() => resolveWidgetMood(liveSnapshot), [liveSnapshot]);

  // Auto-cycle 5 iconic Raka expressions every 2.5s; strictly disabled when reduceMotion is active
  useEffect(() => {
    if (!visible || manualReason || reduceMotion) {
      previewOpacity.setValue(1);
      return undefined;
    }

    setCycleIndex(0);
    previewOpacity.setValue(1);

    let fadeAnim = null;
    const intervalId = setInterval(() => {
      fadeAnim = Animated.timing(previewOpacity, {
        toValue: 0.25,
        duration: 180,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      });
      fadeAnim.start(({ finished }) => {
        if (!finished) return;
        setCycleIndex((prev) => (prev + 1) % WIDGET_PROMPT_CYCLE_VARIANTS.length);
        fadeAnim = Animated.timing(previewOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        });
        fadeAnim.start();
      });
    }, AUTO_CYCLE_INTERVAL_MS);

    return () => {
      clearInterval(intervalId);
      try {
        fadeAnim?.stop?.();
      } catch (e) {}
      previewOpacity.setValue(1);
    };
  }, [visible, manualReason, reduceMotion, previewOpacity]);

  // Reset transient manual view whenever modal closes
  useEffect(() => {
    if (!visible) {
      setManualReason(null);
    }
  }, [visible]);

  const activeVariant = reduceMotion
    ? liveVariant
    : WIDGET_PROMPT_CYCLE_VARIANTS[cycleIndex % WIDGET_PROMPT_CYCLE_VARIANTS.length] || liveVariant;

  const handleDismiss = async () => {
    setManualReason(null);
    const nowMs = Date.now();
    await saveWidgetPromptMeta(
      {
        dismissed: true,
        lastDismissedAtMs: nowMs,
        shownAt: new Date(nowMs).toISOString(),
      },
      uid
    );
    if (typeof onDismissLater === 'function') {
      onDismissLater(nowMs);
    }
    if (typeof onClose === 'function') onClose();
  };

  const handleInstall = async () => {
    if (pinning) return;
    setPinning(true);
    try {
      const res = await runOneTapPinFlow({
        sizeKey: selectedSize,
        snapshot: liveSnapshot,
        userId: uid,
        t,
        showToast,
        reduceMotion,
        onPinned: () => {
          if (typeof onPinned === 'function') onPinned();
        },
        onNeedManualGuide: (reason) => {
          setManualReason(reason || 'manual');
        },
      });
      if (res.ok || res.reason === 'not_android') {
        setManualReason(null);
        if (typeof onClose === 'function') onClose();
      }
    } finally {
      setPinning(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={handleDismiss}
    >
      <View
        style={[
          styles.modalBackdrop,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 8,
          },
        ]}
      >
        <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            {manualReason ? (
              <WidgetManualGuideBody
                theme={theme}
                isDark={isDark}
                t={t}
                sizeKey={selectedSize}
                reason={manualReason}
                onOpenSettings={() => {
                  if (!reduceMotion) Haptics.selectionAsync().catch(() => {});
                  Linking.openSettings().catch(() => {});
                }}
                onClose={handleDismiss}
              />
            ) : (
              <View style={{ gap: 11 }}>
                <View style={styles.rowBetween}>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>{t('widget.promptTitle')}</Text>
                  <TouchableOpacity
                    onPress={handleDismiss}
                    style={styles.closeHitTarget}
                    accessibilityRole="button"
                    accessibilityLabel="Tutup tawaran widget"
                  >
                    <Ionicons name="close" size={20} color={theme.muted} />
                  </TouchableOpacity>
                </View>

                <Text style={{ fontSize: 13, fontWeight: '600', color: theme.muted, lineHeight: 19 }}>
                  {t('widget.promptSub')}
                </Text>

                <View style={styles.previewStage}>
                  <Animated.View style={{ width: '100%', alignItems: 'center', opacity: previewOpacity }}>
                    <WidgetLivePreview sizeKey={selectedSize} snapshot={liveSnapshot} mood={activeVariant} />
                  </Animated.View>

                  {!reduceMotion ? (
                    <View
                      style={styles.cycleDotsRow}
                      accessibilityLabel={`Pratinjau ekspresi ${cycleIndex + 1} dari ${WIDGET_PROMPT_CYCLE_VARIANTS.length}`}
                    >
                      {WIDGET_PROMPT_CYCLE_VARIANTS.map((key, idx) => {
                        const isActive = idx === cycleIndex;
                        return (
                          <View
                            key={key}
                            style={[
                              styles.cycleDot,
                              {
                                width: isActive ? 16 : 6,
                                backgroundColor: isActive ? theme.accent : theme.borderStrong || theme.border,
                              },
                            ]}
                          />
                        );
                      })}
                    </View>
                  ) : null}
                </View>

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[
                    { key: 'small', label: t('widget.sizeSmallTitle') },
                    { key: 'medium', label: t('widget.sizeMediumTitle') },
                    { key: 'large', label: t('widget.sizeLargeTitle') },
                  ].map((sz) => {
                    const active = selectedSize === sz.key;
                    return (
                      <Pressable
                        key={sz.key}
                        onPress={() => setSelectedSize(sz.key)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        style={[
                          styles.modalSizePill,
                          {
                            backgroundColor: active ? theme.accentSoft : theme.elevated,
                            borderColor: active ? theme.accent : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: '800',
                            color: active ? theme.accentDark : theme.text,
                          }}
                          numberOfLines={1}
                        >
                          {sz.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <TouchableOpacity
                  disabled={pinning}
                  onPress={handleInstall}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel="Pasang Widget"
                  style={[styles.pinBtn, { opacity: pinning ? 0.65 : 1 }]}
                >
                  <Ionicons name="apps-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.pinBtnTxt}>{pinning ? t('widget.pinningBtn') : 'Pasang Widget'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleDismiss}
                  accessibilityRole="button"
                  accessibilityLabel="Nanti Saja"
                  style={styles.laterBtn}
                >
                  <Text style={{ fontSize: 13, fontWeight: '800', color: theme.muted }}>
                    Nanti Saja
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1.5, padding: 15, gap: 12 },
  icoBadge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 15.5, fontWeight: '900' },
  previewStage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: 8 },
  previewActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  randomizeBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  randomizeBtnTxt: { fontSize: 13, fontWeight: '800' },
  resetLiveBtn: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetLiveTxt: { fontSize: 12.5, fontWeight: '700' },
  dynamicCaptionTxt: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18,
  },
  sizeOptionRow: {
    minHeight: MIN_TOUCH_TARGET,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  pinBtn: {
    marginTop: 4,
    minHeight: 48,
    backgroundColor: '#047857',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pinBtnTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '900' },

  smallOuter: { alignItems: 'center' },
  smallFrame: { width: 156, height: 156, borderRadius: 20, overflow: 'hidden', backgroundColor: '#0F172A' },
  smallTopOverlay: { paddingTop: 10, paddingHorizontal: 8, alignItems: 'center', gap: 5 },
  smallScrimPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  smallStatusTxt: { fontSize: 12.5, fontWeight: '900', textAlign: 'center' },

  mediumFrame: {
    width: '100%',
    maxWidth: 320,
    height: 150,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#0F172A',
  },
  mediumLeftCol: { flex: 65, justifyContent: 'space-between', alignItems: 'flex-start' },
  heroScrimBox: {
    width: '100%',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 6,
    gap: 2,
  },
  mediumTitleTxt: { fontSize: 14, fontWeight: '900' },

  largeFrame: {
    width: '100%',
    maxWidth: 320,
    height: 294,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  largeHero: { flex: 55, flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 11, backgroundColor: '#0F172A' },
  heroLeftCol: { flex: 64, justifyContent: 'space-between', alignItems: 'flex-start' },
  heroTitleTxt: { fontSize: 15, fontWeight: '900' },
  heroSubTxt: { fontSize: 11, fontWeight: '700' },
  largeBottomPanel: { flex: 45, backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'space-between' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  xpLabelTxt: { fontSize: 11, fontWeight: '800', color: '#475569' },
  xpValTxt: { fontSize: 11.5, fontWeight: '900', color: '#0F172A' },
  progressTrack: { height: 8, borderRadius: 99, backgroundColor: '#E2E8F0', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  posChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  posChipTxt: { flex: 1, fontSize: 11.5, fontWeight: '800', color: '#0F172A' },
  largeBtnRow: { flexDirection: 'row', gap: 8 },
  largeShortcutBtn: { flex: 1, borderRadius: 11, paddingVertical: 7, paddingHorizontal: 8, alignItems: 'center' },
  largeShortcutTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '900' },

  streakPill: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  streakPillTxt: { fontSize: 11, fontWeight: '900' },
  ctaPill: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  ctaPillTxt: { fontSize: 11.5, fontWeight: '900' },

  cycleDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 2,
  },
  cycleDot: {
    height: 6,
    borderRadius: 3,
  },
  closeHitTarget: {
    minWidth: MIN_TOUCH_TARGET,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.62)',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '88%',
    alignSelf: 'center',
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
  },
  modalTitle: { flex: 1, fontSize: 16.5, fontWeight: '900' },
  modalSizePill: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterBtn: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  secondaryOutlineBtn: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1.2,
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.62)',
  },
  manualSheetCard: {
    width: '100%',
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1.2,
    paddingHorizontal: 18,
    paddingTop: 14,
    maxHeight: '86%',
  },
  manualNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 13,
    borderWidth: 1.2,
    padding: 11,
  },
  manualNoticeTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 17,
  },
  manualStepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 11,
  },
  manualStepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#047857',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  manualStepBadgeTxt: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  manualStepTitle: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  manualStepDesc: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  manualTipBox: {
    borderRadius: 13,
    borderWidth: 1.2,
    padding: 11,
    gap: 4,
  },
});
