// In-app Android Widget visual preview, Settings panel, One-Tap Pin, and Xiaomi/HyperOS Manual Guide.
import React, { useMemo, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
import useResponsive from '../hooks/useResponsive';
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
  isXiaomiMiuiOrHyperOs,
  pinWidgetToHomeScreen,
} from '../widgets/widgetNativeBridge';
import { refreshAllEkoPuncakWidgets } from '../widgets/widgetTaskHandler';

function getMoodSymbol(mood) {
  if (mood === 'aman') return '✓';
  if (mood === 'beku') return '❄';
  if (mood === 'panik') return '!';
  return '★';
}

export function WidgetLivePreview({ sizeKey = 'medium', snapshot, mood }) {
  const resolvedMood = mood || resolveWidgetMood(snapshot);
  const copy = useMemo(() => getWidgetCopy(snapshot, resolvedMood), [snapshot, resolvedMood]);
  const sym = getMoodSymbol(resolvedMood);

  if (sizeKey === 'small') {
    const img = WIDGET_ASSETS.small[resolvedMood] || WIDGET_ASSETS.small.semangat;
    return (
      <View style={styles.smallOuter}>
        <ImageBackground source={img} style={styles.smallFrame} imageStyle={{ borderRadius: 20 }} resizeMode="cover">
          <View style={styles.smallTopOverlay}>
            <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
              <Text style={styles.streakPillTxt} numberOfLines={1}>
                {`${sym} ${copy.streakBadgeText}`}
              </Text>
            </View>
            <Text style={styles.smallStatusTxt} numberOfLines={1}>
              {copy.smallLabel}
            </Text>
          </View>
        </ImageBackground>
      </View>
    );
  }

  if (sizeKey === 'large') {
    const img = WIDGET_ASSETS.wide[resolvedMood] || WIDGET_ASSETS.wide.semangat;
    const pctWidth = `${Math.max(0, Math.min(100, copy.xpPct))}%`;
    return (
      <View style={styles.largeFrame}>
        <ImageBackground source={img} style={styles.largeHero} resizeMode="cover">
          <View style={styles.heroLeftCol}>
            <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
              <Text style={styles.streakPillTxt} numberOfLines={1}>
                {`${sym} ${copy.streakBadgeText}`}
              </Text>
            </View>
            <View style={{ gap: 2 }}>
              <Text style={styles.heroTitleTxt} numberOfLines={2}>
                {copy.mediumTitle}
              </Text>
              <Text style={styles.heroSubTxt} numberOfLines={1}>
                {copy.mediumSub}
              </Text>
            </View>
          </View>
          <View style={{ flex: 38 }} />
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
            <View style={[styles.largeShortcutBtn, { backgroundColor: '#059669' }]}>
              <Text style={styles.largeShortcutTxt} numberOfLines={1}>
                {copy.btnMountain}
              </Text>
            </View>
            <View style={[styles.largeShortcutBtn, { backgroundColor: '#4F46E5' }]}>
              <Text style={styles.largeShortcutTxt} numberOfLines={1}>
                {copy.btnQuestionBank}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  const img = WIDGET_ASSETS.wide[resolvedMood] || WIDGET_ASSETS.wide.semangat;
  return (
    <ImageBackground source={img} style={styles.mediumFrame} imageStyle={{ borderRadius: 22 }} resizeMode="cover">
      <View style={styles.mediumLeftCol}>
        <View style={[styles.streakPill, { backgroundColor: copy.badgeBg }]}>
          <Text style={styles.streakPillTxt} numberOfLines={1}>
            {`${sym} ${copy.streakBadgeText}`}
          </Text>
        </View>
        <View style={{ gap: 2 }}>
          <Text style={styles.mediumTitleTxt} numberOfLines={1}>
            {copy.mediumTitle}
          </Text>
          <Text style={styles.heroSubTxt} numberOfLines={1}>
            {copy.mediumSub}
          </Text>
        </View>
        <View style={[styles.ctaPill, { backgroundColor: copy.ctaBg }]}>
          <Text style={[styles.ctaPillTxt, { color: copy.ctaText }]} numberOfLines={1}>
            {copy.ctaLabel}
          </Text>
        </View>
      </View>
      <View style={{ flex: 37 }} />
    </ImageBackground>
  );
}

const SIZE_LABEL_MAP = {
  small: '2×2 (Ringkas)',
  medium: '4×2 (Sedang)',
  large: '4×4 (Lengkap)',
};

const MANUAL_GUIDE_STEPS = [
  {
    num: 1,
    title: 'Kembali ke Layar Utama HP',
    desc: 'Tekan lama area kosong di layar utama (atau cubit layar dengan dua jari).',
  },
  {
    num: 2,
    title: 'Buka Menu Widget → Cari EkoPuncak',
    desc: 'Ketuk tombol Widget di bagian bawah, lalu gulir atau ketik "EkoPuncak".',
  },
  {
    num: 3,
    title: 'Pilih Ukuran & Seret ke Layar Utama',
    desc: 'Pilih widget Raka ukuran 2×2, 4×2, atau 4×4 lalu seret ke posisi favoritmu.',
  },
];

function WidgetManualGuideBody({ theme, isDark, sizeKey = 'medium', reason = null, onOpenSettings, onClose }) {
  const chosenSizeLabel = SIZE_LABEL_MAP[sizeKey] || SIZE_LABEL_MAP.medium;
  const showBlockedNote =
    reason === 'xiaomi_blocked' ||
    reason === 'timeout' ||
    reason === 'launcher_unsupported' ||
    reason === 'pin_error' ||
    isXiaomiMiuiOrHyperOs();

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.rowBetween}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={[styles.icoBadge, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="grid-outline" size={20} color={theme.accentDark} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Panduan Pasang Manual</Text>
            <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 1 }}>
              Ukuran dipilih: EkoPuncak Raka {chosenSizeLabel}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={onClose} style={{ padding: 4 }} accessibilityLabel="Tutup panduan manual">
          <Ionicons name="close" size={22} color={theme.muted} />
        </TouchableOpacity>
      </View>

      {showBlockedNote ? (
        <View
          style={[
            styles.manualNoticeBox,
            {
              backgroundColor: isDark ? 'rgba(245,158,11,0.14)' : '#FFFBEB',
              borderColor: isDark ? 'rgba(251,191,36,0.4)' : '#FCD34D',
            },
          ]}
        >
          <Ionicons
            name="information-circle"
            size={18}
            color={isDark ? '#FBBF24' : '#D97706'}
            style={{ marginTop: 1 }}
          />
          <Text style={[styles.manualNoticeTxt, { color: isDark ? '#FDE68A' : '#92400E' }]}>
            {reason === 'expo_go_or_unavailable'
              ? 'Pemasangan 1-klik hanya tersedia di aplikasi APK/Play Store. Kamu tetap bisa memasang widget lewat menu Widget HP.'
              : 'Launcher HP (terutama Xiaomi HyperOS / MIUI) sering memblokir pasang widget 1-klik otomatis. Ikuti 3 langkah cepat di bawah ini:'}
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

      {/* Catatan khusus pengguna Xiaomi / MIUI / HyperOS */}
      <View
        style={[
          styles.xiaomiTipBox,
          {
            backgroundColor: isDark ? 'rgba(14,165,233,0.13)' : '#F0F9FF',
            borderColor: isDark ? 'rgba(56,189,248,0.36)' : '#BAE6FD',
          },
        ]}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="shield-checkmark-outline" size={16} color={isDark ? '#38BDF8' : '#0284C7'} />
          <Text style={{ fontSize: 12, fontWeight: '900', color: isDark ? '#7DD3FC' : '#0369A1' }}>
            Tips Pengguna Xiaomi / HyperOS / MIUI
          </Text>
        </View>
        <Text style={{ fontSize: 11.5, fontWeight: '600', color: isDark ? '#BAE6FD' : '#0C4A6E', lineHeight: 17 }}>
          Ingin pasang 1-klik langsung dari aplikasi? Ketuk <Text style={{ fontWeight: '900' }}>Buka Izin Aplikasi</Text> → pilih <Text style={{ fontWeight: '900' }}>Izin lainnya</Text> → aktifkan <Text style={{ fontWeight: '900' }}>Pintasan Layar Utama</Text>.
        </Text>
      </View>

      <View style={{ gap: 8, marginTop: 2 }}>
        <TouchableOpacity
          onPress={onOpenSettings}
          activeOpacity={0.85}
          style={[styles.pinBtn, { backgroundColor: '#0284C7', marginTop: 0 }]}
        >
          <Ionicons name="settings-outline" size={17} color="#FFFFFF" />
          <Text style={styles.pinBtnTxt}>Buka Izin Aplikasi</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onClose}
          activeOpacity={0.85}
          style={[styles.secondaryOutlineBtn, { borderColor: theme.border, backgroundColor: theme.elevated }]}
        >
          <Text style={{ fontSize: 13, fontWeight: '800', color: theme.text }}>Mengerti, Tutup</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function WidgetManualGuideModal({ visible, sizeKey, reason, onClose }) {
  const { theme, isDark } = useTheme();
  const { isTablet, insets } = useResponsive();

  const handleOpenSettings = () => {
    Haptics.selectionAsync().catch(() => {});
    Linking.openSettings().catch(() => {});
  };

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType={isTablet ? 'fade' : 'slide'}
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

async function runOneTapPinFlow({ sizeKey, snapshot, t, showToast, onPinned, onNeedManualGuide }) {
  const widgetName = WIDGET_NAMES[sizeKey] || WIDGET_NAMES.medium;
  // Refresh snapshot safely with strict timeout so pinning never stalls on "Membuka Dialog..."
  await refreshAllEkoPuncakWidgets(snapshot, { timeoutMs: 800 }).catch(() => {});
  const res = await pinWidgetToHomeScreen(widgetName, { timeoutMs: 1500 });

  if (res.ok) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await saveWidgetPromptMeta({ pinned: true, dismissed: true, shownAt: new Date().toISOString() });
    if (typeof showToast === 'function') showToast(t('widget.pinSuccessToast'));
    if (typeof onPinned === 'function') onPinned();
    return res;
  }

  if (res.reason === 'not_android') {
    Alert.alert(t('settings.item.widget'), t('widget.pinIosMsg'));
    return res;
  }

  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  if (typeof onNeedManualGuide === 'function') {
    onNeedManualGuide(res.reason || 'manual');
  } else {
    Alert.alert(t('widget.pinManualTitle'), t('widget.pinManualMsg'));
  }
  return res;
}

export function WidgetSettingsPanel() {
  const { state } = useSyncState();
  const { theme, languageCode, t, showToast } = useTheme();

  const liveSnapshot = useMemo(
    () => buildWidgetSnapshotFromState(state, languageCode),
    [state, languageCode]
  );
  const liveMood = useMemo(() => resolveWidgetMood(liveSnapshot), [liveSnapshot]);

  const [selectedSize, setSelectedSize] = useState('medium');
  const [previewMood, setPreviewMood] = useState(liveMood);
  const [pinning, setPinning] = useState(false);
  const [manualGuide, setManualGuide] = useState({ open: false, reason: null });

  const isNativeReady = isAndroidWidgetNativeAvailable();

  const sizeOptions = [
    { key: 'small', icon: 'square-outline', title: t('widget.sizeSmallTitle'), desc: t('widget.sizeSmallDesc') },
    { key: 'medium', icon: 'tablet-landscape-outline', title: t('widget.sizeMediumTitle'), desc: t('widget.sizeMediumDesc') },
    { key: 'large', icon: 'grid-outline', title: t('widget.sizeLargeTitle'), desc: t('widget.sizeLargeDesc') },
  ];

  const moodOptions = [
    { id: 'semangat', label: t('widget.moodTabSemangat') },
    { id: 'panik', label: t('widget.moodTabPanik') },
    { id: 'beku', label: t('widget.moodTabBeku') },
    { id: 'aman', label: t('widget.moodTabAman') },
  ];

  const handlePin = async () => {
    if (pinning) return;
    Haptics.selectionAsync().catch(() => {});
    setPinning(true);
    try {
      await runOneTapPinFlow({
        sizeKey: selectedSize,
        snapshot: liveSnapshot,
        t,
        showToast,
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
            <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 2, lineHeight: 17 }}>
              {t('widget.panelSub')}
            </Text>
          </View>
        </View>

        <View style={styles.previewStage}>
          <WidgetLivePreview sizeKey={selectedSize} snapshot={liveSnapshot} mood={previewMood} />
        </View>

        <Text style={[styles.miniHeading, { color: theme.muted }]}>{t('widget.moodPreviewLabel').toUpperCase()}</Text>
        <View style={styles.moodRow}>
          {moodOptions.map((m) => {
            const active = previewMood === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setPreviewMood(m.id);
                }}
                style={[
                  styles.moodChip,
                  {
                    backgroundColor: active ? theme.accentSoft : theme.elevated,
                    borderColor: active ? theme.accent : theme.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 11.5, fontWeight: '800', color: active ? theme.accentDark : theme.text }}>
                  {m.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, gap: 9 }]}>
        {sizeOptions.map((opt) => {
          const active = selectedSize === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedSize(opt.key);
              }}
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
                <Text style={{ fontSize: 11.5, fontWeight: '600', color: theme.muted, marginTop: 1 }}>{opt.desc}</Text>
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
          style={[styles.pinBtn, { opacity: pinning ? 0.65 : 1 }]}
        >
          <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.pinBtnTxt}>{pinning ? t('widget.pinningBtn') : t('widget.pinNowBtn')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setManualGuide({ open: true, reason: isXiaomiMiuiOrHyperOs() ? 'xiaomi_blocked' : 'manual' });
          }}
          activeOpacity={0.85}
          style={[styles.secondaryOutlineBtn, { borderColor: theme.border, backgroundColor: theme.elevated }]}
        >
          <Ionicons name="help-circle-outline" size={16} color={theme.accentDark} />
          <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.text }}>
            Cara Pasang Manual (Xiaomi / HyperOS)
          </Text>
        </TouchableOpacity>

        {!isNativeReady && Platform.OS === 'android' ? (
          <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted, textAlign: 'center', lineHeight: 16 }}>
            {t('widget.pinExpoGoMsg')}
          </Text>
        ) : null}
      </View>

      <WidgetManualGuideModal
        visible={manualGuide.open}
        sizeKey={selectedSize}
        reason={manualGuide.reason}
        onClose={() => setManualGuide({ open: false, reason: null })}
      />
    </View>
  );
}

export function WidgetPinPromptModal({ visible, onClose }) {
  const { state } = useSyncState();
  const { theme, isDark, languageCode, t, showToast } = useTheme();
  const [selectedSize, setSelectedSize] = useState('medium');
  const [pinning, setPinning] = useState(false);
  const [manualReason, setManualReason] = useState(null);

  const liveSnapshot = useMemo(
    () => buildWidgetSnapshotFromState(state, languageCode),
    [state, languageCode]
  );
  const liveMood = useMemo(() => resolveWidgetMood(liveSnapshot), [liveSnapshot]);

  const handleDismiss = async () => {
    setManualReason(null);
    await saveWidgetPromptMeta({ dismissed: true, shownAt: new Date().toISOString() });
    if (typeof onClose === 'function') onClose();
  };

  const handleInstall = async () => {
    if (pinning) return;
    setPinning(true);
    try {
      const res = await runOneTapPinFlow({
        sizeKey: selectedSize,
        snapshot: liveSnapshot,
        t,
        showToast,
        onNeedManualGuide: (reason) => {
          setManualReason(reason || 'manual');
        },
      });
      if (res.ok || res.reason === 'not_android') {
        setManualReason(null);
        await saveWidgetPromptMeta({ dismissed: true, shownAt: new Date().toISOString() });
        if (typeof onClose === 'function') onClose();
      }
    } finally {
      setPinning(false);
    }
  };

  return (
    <Modal visible={Boolean(visible)} transparent animationType="fade" onRequestClose={handleDismiss}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border, maxHeight: '88%' }]}>
          {manualReason ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              <WidgetManualGuideBody
                theme={theme}
                isDark={isDark}
                sizeKey={selectedSize}
                reason={manualReason}
                onOpenSettings={() => {
                  Haptics.selectionAsync().catch(() => {});
                  Linking.openSettings().catch(() => {});
                }}
                onClose={handleDismiss}
              />
            </ScrollView>
          ) : (
            <>
              <View style={styles.rowBetween}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{t('widget.promptTitle')}</Text>
                <TouchableOpacity onPress={handleDismiss} style={{ padding: 4 }}>
                  <Ionicons name="close" size={20} color={theme.muted} />
                </TouchableOpacity>
              </View>
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: theme.muted, lineHeight: 18 }}>
                {t('widget.promptSub')}
              </Text>

              <View style={styles.previewStage}>
                <WidgetLivePreview sizeKey={selectedSize} snapshot={liveSnapshot} mood={liveMood} />
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[
                  { key: 'small', label: t('widget.sizeSmallTitle') },
                  { key: 'medium', label: t('widget.sizeMediumTitle') },
                  { key: 'large', label: t('widget.sizeLargeTitle') },
                ].map((sz) => {
                  const active = selectedSize === sz.key;
                  return (
                    <TouchableOpacity
                      key={sz.key}
                      onPress={() => setSelectedSize(sz.key)}
                      style={[
                        styles.modalSizePill,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.elevated,
                          borderColor: active ? theme.accent : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{ fontSize: 11.5, fontWeight: '900', color: active ? theme.accentDark : theme.text }}
                        numberOfLines={1}
                      >
                        {sz.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                disabled={pinning}
                onPress={handleInstall}
                activeOpacity={0.85}
                style={[styles.pinBtn, { opacity: pinning ? 0.65 : 1 }]}
              >
                <Ionicons name="apps-outline" size={17} color="#FFFFFF" />
                <Text style={styles.pinBtnTxt}>{pinning ? t('widget.pinningBtn') : t('widget.pinNowBtn')}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleDismiss} style={styles.laterBtn}>
                <Text style={{ fontSize: 12.5, fontWeight: '800', color: theme.muted }}>
                  {t('widget.promptLaterBtn')}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1.5, padding: 15, gap: 12 },
  icoBadge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 15.5, fontWeight: '900' },
  miniHeading: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.6 },
  previewStage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  moodChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1.5 },
  sizeOptionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5 },
  pinBtn: {
    marginTop: 4,
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pinBtnTxt: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '900' },

  smallOuter: { alignItems: 'center' },
  smallFrame: { width: 152, height: 152, borderRadius: 20, overflow: 'hidden', backgroundColor: '#0F172A' },
  smallTopOverlay: { paddingTop: 10, paddingHorizontal: 8, alignItems: 'center', gap: 4 },
  smallStatusTxt: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },

  mediumFrame: {
    width: '100%',
    maxWidth: 320,
    height: 148,
    borderRadius: 22,
    overflow: 'hidden',
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#0F172A',
  },
  mediumLeftCol: { flex: 63, justifyContent: 'space-between', alignItems: 'flex-start' },
  mediumTitleTxt: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.55)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },

  largeFrame: {
    width: '100%',
    maxWidth: 320,
    height: 292,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  largeHero: { flex: 55, flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 12, backgroundColor: '#0F172A' },
  heroLeftCol: { flex: 62, justifyContent: 'space-between', alignItems: 'flex-start' },
  heroTitleTxt: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 4,
    textShadowOffset: { width: 0, height: 1 },
  },
  heroSubTxt: {
    color: '#F1F5F9',
    fontSize: 11.5,
    fontWeight: '700',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowRadius: 3,
    textShadowOffset: { width: 0, height: 1 },
  },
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
  streakPillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  ctaPill: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  ctaPillTxt: { fontSize: 11.5, fontWeight: '900' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'center', padding: 18 },
  modalCard: { borderRadius: 22, borderWidth: 1.5, padding: 16, gap: 11 },
  modalTitle: { flex: 1, fontSize: 16.5, fontWeight: '900' },
  modalSizePill: { flex: 1, borderRadius: 12, borderWidth: 1.5, paddingVertical: 8, paddingHorizontal: 6, alignItems: 'center' },
  laterBtn: { alignItems: 'center', paddingVertical: 6 },
  secondaryOutlineBtn: {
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
    backgroundColor: '#059669',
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
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 16,
  },
  xiaomiTipBox: {
    borderRadius: 13,
    borderWidth: 1.2,
    padding: 11,
    gap: 4,
  },
});
