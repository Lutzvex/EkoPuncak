// In-app Android Widget visual preview, Settings panel, and One-Tap Pin smart prompt modal.
import React, { useMemo, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSyncState } from '../context/SyncStateContext';
import { useTheme } from '../context/ThemeContext';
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

async function runOneTapPinFlow({ sizeKey, snapshot, t, showToast, onPinned }) {
  const widgetName = WIDGET_NAMES[sizeKey] || WIDGET_NAMES.medium;
  await refreshAllEkoPuncakWidgets(snapshot).catch(() => {});
  const res = await pinWidgetToHomeScreen(widgetName);

  if (res.ok) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    await saveWidgetPromptMeta({ pinned: true, dismissed: true, shownAt: new Date().toISOString() });
    if (typeof showToast === 'function') showToast(t('widget.pinSuccessToast'));
    if (typeof onPinned === 'function') onPinned();
    return res;
  }

  if (res.reason === 'not_android') {
    Alert.alert(t('settings.item.widget'), t('widget.pinIosMsg'));
  } else if (res.reason === 'expo_go_or_unavailable') {
    Alert.alert(t('widget.pinExpoGoTitle'), t('widget.pinExpoGoMsg'));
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
    await runOneTapPinFlow({
      sizeKey: selectedSize,
      snapshot: liveSnapshot,
      t,
      showToast,
    });
    setPinning(false);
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

        {!isNativeReady && Platform.OS === 'android' ? (
          <Text style={{ fontSize: 11, fontWeight: '600', color: theme.muted, textAlign: 'center', lineHeight: 16 }}>
            {t('widget.pinExpoGoMsg')}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function WidgetPinPromptModal({ visible, onClose }) {
  const { state } = useSyncState();
  const { theme, languageCode, t, showToast } = useTheme();
  const [selectedSize, setSelectedSize] = useState('medium');
  const [pinning, setPinning] = useState(false);

  const liveSnapshot = useMemo(
    () => buildWidgetSnapshotFromState(state, languageCode),
    [state, languageCode]
  );
  const liveMood = useMemo(() => resolveWidgetMood(liveSnapshot), [liveSnapshot]);

  const handleDismiss = async () => {
    await saveWidgetPromptMeta({ dismissed: true, shownAt: new Date().toISOString() });
    if (typeof onClose === 'function') onClose();
  };

  const handleInstall = async () => {
    if (pinning) return;
    setPinning(true);
    await runOneTapPinFlow({
      sizeKey: selectedSize,
      snapshot: liveSnapshot,
      t,
      showToast,
    });
    setPinning(false);
    await saveWidgetPromptMeta({ dismissed: true, shownAt: new Date().toISOString() });
    if (typeof onClose === 'function') onClose();
  };

  return (
    <Modal visible={Boolean(visible)} transparent animationType="fade" onRequestClose={handleDismiss}>
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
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
});
