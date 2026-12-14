import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { useSyncState } from '../context/SyncStateContext';
import { uploadAvatarPhotoMobile } from '../config/supabase-mobile';
import AvatarRenderer, {
  autoInitials,
  INITIAL_FONTS,
  INITIAL_THEMES,
  normalizeAvatarConfig,
} from './AvatarRenderer';
import AvatarWithFrame from './AvatarWithFrame';
import {
  COSMETIC_ITEMS,
  evaluateCosmetics,
  reconcileCosmetics,
  getBadgeAsset,
  getBorderAsset,
  getCosmeticById,
  localizeCosmetic,
} from '../data/avatarCosmetics';
import { MOUNTAINS, summarizeExpedition } from '../data/mountains-expedition';
import EkoAvatarCanvas, {
  isValidHex,
  normalizeCharacterConfig,
  VectorItemPreviewSvg,
} from './EkoAvatarCanvas';
import { getAvatarAssetSource } from './avatar-manifest';
import {
  ACCENT_COLORS,
  ACCESSORY_STYLES,
  BG_SOLID_GRADIENTS,
  BROW_STYLES,
  COSTUME_HIDE_HAIR,
  COSTUME_STYLES,
  EYE_COLORS,
  EYES_STYLES,
  HAIR_COLORS,
  HAIR_STYLES,
  HEADWEAR_STYLES,
  HIJAB_SET,
  MOUTH_STYLES,
  OUTFIT_STYLES,
  PNG_BACKGROUNDS,
  PNG_FRAMES,
  PNG_PETS,
  randomizeVectorConfig,
  SKIN_TONES,
} from './avatar-vector-engine';
import TactileButton from './TactileButton';
import { T, useLiveTranslator } from '../i18n/LiveTranslatorContext';

const AVATAR_CATEGORIES = [
  { id: 'body', key: 'avatar.catBody', label: 'Tubuh' },
  { id: 'face', key: 'avatar.catFace', label: 'Wajah' },
  { id: 'hair', key: 'avatar.catHair', label: 'Rambut' },
  { id: 'headwear', key: 'avatar.catHeadwear', label: 'Hijab & Topi' },
  { id: 'outfit', key: 'avatar.catOutfit', label: 'Baju Atasan' },
  { id: 'accessory', key: 'avatar.catAccessory', label: 'Aksesori' },
  { id: 'bg', key: 'avatar.catBgPet', label: 'Latar & Pet' },
];

const INITIAL_FONT_KEY = {
  modern: 'avatar.fontModern',
  rounded: 'avatar.fontRounded',
  serif: 'avatar.fontSerif',
  mono: 'avatar.fontMono',
};

const EDUCATOR_PRESETS = [
  {
    id: 'edu_pak_blazer',
    label: 'Pak Guru Blazer',
    patch: {
      gender: 'male',
      hair: 'comma',
      hairColor: '#1F242D',
      headwear: '',
      outfit: 'blazer',
      outfitColor: '#1E40AF',
      accessory: 'glasses_square',
      costume: '',
      bg: 'grad_sky',
    },
  },
  {
    id: 'edu_bu_hijab',
    label: 'Bu Guru Hijab',
    patch: {
      gender: 'female',
      headwear: 'hijab_modern',
      headwearColor: '#059669',
      outfit: 'blazer',
      outfitColor: '#059669',
      accessory: 'glasses_round',
      costume: '',
      bg: 'grad_mint',
    },
  },
  {
    id: 'edu_batik',
    label: 'Guru Batik',
    patch: {
      gender: 'male',
      hair: 'pompadour',
      hairColor: '#1F242D',
      headwear: '',
      outfit: 'batik',
      outfitColor: '#0D9488',
      accessory: '',
      costume: '',
      bg: 'grad_mint',
    },
  },
  {
    id: 'edu_akademis',
    label: 'Pendidik Akademis',
    patch: {
      gender: 'female',
      hair: 'high_bun',
      hairColor: '#3B241A',
      headwear: '',
      outfit: 'acad_vest',
      outfitColor: '#334155',
      accessory: 'glasses_cateye',
      costume: '',
      bg: 'grad_sky',
    },
  },
];

function VectorTile({
  category,
  itemId,
  label,
  active,
  onPress,
  isNone = false,
  draftBuilder,
  mountainName = '',
  unlocked = true,
}) {
  const isCostume = category === 'costume';
  const isReward = Boolean(mountainName);
  const isLocked = isReward && !unlocked;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={isReward ? `${label} — ${isLocked ? `Taklukkan ${mountainName}` : `Hadiah ${mountainName}`}` : label}
      style={[
        styles.itemTile,
        isCostume && styles.itemTileCostume,
        isReward && !isLocked && styles.itemTileRewardOpen,
        isLocked && styles.itemTileRewardLocked,
        active && styles.itemTileActive,
      ]}
    >
      {isLocked ? (
        <View style={styles.mtnLockBadge}>
          <Ionicons name="lock-closed" size={11} color="#FDE68A" />
        </View>
      ) : null}
      <View style={[styles.thumbBox, isCostume && styles.thumbBoxCostume, isLocked && { opacity: 0.52 }]}>
        {isNone ? (
          <View style={styles.noneCircle}>
            <Text style={styles.noneSymbol}>∅</Text>
          </View>
        ) : (
          <VectorItemPreviewSvg
            category={category}
            itemId={itemId}
            draftBuilder={draftBuilder}
            size={isCostume ? 64 : 54}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

function PngTile({ assetId, label, active, onPress, isNone = false, mountainName = '', unlocked = true }) {
  const src = isNone ? null : getAvatarAssetSource(assetId);
  const isReward = Boolean(mountainName);
  const isLocked = isReward && !unlocked;
  const isBg = String(assetId || '').startsWith('bg_');
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={isReward ? `${label} — ${isLocked ? `Taklukkan ${mountainName}` : `Hadiah ${mountainName}`}` : label}
      style={[
        styles.itemTile,
        isReward && !isLocked && styles.itemTileRewardOpen,
        isLocked && styles.itemTileRewardLocked,
        active && styles.itemTileActive,
      ]}
    >
      {isLocked ? (
        <View style={styles.mtnLockBadge}>
          <Ionicons name="lock-closed" size={11} color="#FDE68A" />
        </View>
      ) : null}
      <View style={[styles.thumbBox, isLocked && { opacity: 0.52 }]}>
        {isNone ? (
          <View style={styles.noneCircle}>
            <Text style={styles.noneSymbol}>∅</Text>
          </View>
        ) : src ? (
          <Image
            source={src}
            style={isBg ? styles.pngThumbBgImg : styles.pngThumbImg}
            resizeMode={isBg ? 'cover' : 'contain'}
            fadeDuration={0}
          />
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

function ColorSwatchRow({ colors, selected, onSelect }) {
  return (
    <View style={styles.colorSwatchRow}>
      {colors.map((c) => {
        const active = String(selected || '').toLowerCase() === String(c.id).toLowerCase();
        return (
          <TouchableOpacity
            key={c.id}
            onPress={() => onSelect(c.id)}
            activeOpacity={0.8}
            style={[
              styles.colorDot,
              { backgroundColor: c.id },
              active && styles.colorDotActive,
            ]}
          />
        );
      })}
    </View>
  );
}

export default function AvatarStudioModal({
  visible,
  user,
  isTeacher = false,
  title,
  subtitle,
  onSave,
  onClose,
}) {
  const { theme, t } = useTheme();
  const tCos = (key, fb, params) => {
    if (typeof t === 'function') {
      const val = t(key, params);
      if (val && val !== key) return val;
    }
    return fb;
  };
  const syncCtx = useSyncState();
  const appState = syncCtx?.state || null;
  const { tr } = useLiveTranslator();
  const insets = useSafeAreaInsets();
  const androidTop = Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 0;
  const topHeaderPad = Math.max(insets.top, androidTop, 20) + 8;
  const bottomFooterPad = Math.max(insets.bottom, 16);
  const isTeacherUser = Boolean(isTeacher || user?.role === 'teacher');
  const userName = user?.name || user?.fullName || (isTeacherUser ? 'Guru' : 'Siswa');

  const unlockedMountainRewards = React.useMemo(() => {
    const unlocked = new Set();
    if (isTeacherUser) return unlocked;
    const prog = appState?.mountainExpeditionProgress || user?.mountainExpeditionProgress || {};
    if (Array.isArray(prog.unlockedRewards)) {
      prog.unlockedRewards.forEach((id) => { if (id) unlocked.add(String(id)); });
    }
    try {
      const sum = summarizeExpedition(prog);
      (sum.unlockedRewards || []).forEach((id) => { if (id) unlocked.add(String(id)); });
    } catch (e) {}
    if (prog.mountains && typeof prog.mountains === 'object') {
      MOUNTAINS.forEach((m) => {
        const entry = prog.mountains[m.id];
        if (entry && (Number(entry.stars) >= 1 || entry.conqueredAt || Number(entry.completedPos) >= (Number(m.postCount) || 3))) {
          if (m.unlockAvatarRewardId) unlocked.add(String(m.unlockAvatarRewardId));
        }
      });
    }
    return unlocked;
  }, [isTeacherUser, appState?.mountainExpeditionProgress, user?.mountainExpeditionProgress]);

  const [draft, setDraft] = useState(() => {
    const norm = normalizeAvatarConfig(user || {});
    return isTeacherUser ? { ...norm, equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] } : norm;
  });
  const [mainMode, setMainMode] = useState('initial'); // 'initial' | 'studio' | 'upload' | 'borders' | 'badges'
  const [charTab, setCharTab] = useState('avatar'); // 'avatar' | 'costumes'
  const [builderCat, setBuilderCat] = useState('body');
  const [processingImg, setProcessingImg] = useState(false);
  const [popTick, setPopTick] = useState(0);
  const [shuffleTick, setShuffleTick] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const norm = normalizeAvatarConfig(user || {});
    if (isTeacherUser) {
      setDraft({ ...norm, equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] });
    } else {
      const evalSrc = appState
        ? { ...appState, user: { ...(appState.user || {}), ...(user || {}), avatarConfig: norm } }
        : { user: { ...(user || {}), avatarConfig: norm } };
      const rec = reconcileCosmetics(evalSrc);
      setDraft({
        ...norm,
        equipped_border: rec.equipped_border,
        equipped_badge: rec.equipped_badge,
        unlocked_cosmetics: rec.unlockedIds,
      });
    }
    setMainMode(
      norm.type === 'upload'
        ? 'upload'
        : norm.type === 'builder'
          ? 'studio'
          : 'initial'
    );
    setCharTab('avatar');
  }, [visible, user, isTeacherUser]);

  const previewUser = {
    role: isTeacherUser ? 'teacher' : (user?.role || 'student'),
    name: userName,
    avatarType: draft.type,
    avatarInitials: draft.initials,
    avatarColor: draft.initialColor,
    avatarImage: draft.type === 'upload' ? draft.uploadDataUrl : '',
    avatarConfig: isTeacherUser
      ? { ...draft, equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] }
      : draft,
  };

  const applyBuilderPatch = (patch, isShuffle = false) => {
    Haptics.selectionAsync().catch(() => {});
    setDraft((prev) => ({
      ...prev,
      version: 3,
      type: 'builder',
      builder: normalizeCharacterConfig({ ...(prev.builder || {}), ...patch }),
    }));
    if (isShuffle) setShuffleTick((n) => n + 1);
    else setPopTick((n) => n + 1);
  };

  const handleRewardSelect = (item, patch) => {
    if (item && item.mountainId && !unlockedMountainRewards.has(item.id)) {
      const legacyBgAllowed = item.id === 'bg_01' && draft.builder?.bg === 'bg_01';
      if (!legacyBgAllowed) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        Alert.alert(
          `${item.label} Terkunci 🔒`,
          `Taklukkan ${item.mountainName} di Ekspedisi Naik Gunung untuk membuka hadiah avatar ini!`
        );
        return;
      }
    }
    applyBuilderPatch(patch);
  };

  const randomizeCharacter = () => {
    applyBuilderPatch(randomizeVectorConfig(draft.builder, unlockedMountainRewards), true);
  };

  const pushToHistory = (cfg) => {
    const label =
      cfg.type === 'upload'
        ? 'Foto Sendiri'
        : cfg.type === 'builder'
          ? 'Karakter Ekspedisi'
          : `Inisial ${cfg.initials}`;
    const snap = {
      version: 3,
      type: cfg.type,
      initials: cfg.initials,
      initialColor: cfg.initialColor,
      initialFont: cfg.initialFont,
      builder: normalizeCharacterConfig(cfg.builder),
      uploadDataUrl: cfg.uploadDataUrl,
    };
    const id =
      snap.type === 'upload'
        ? `up:${snap.uploadDataUrl.slice(-18)}`
        : snap.type === 'builder'
          ? `v3:${snap.builder.gender}-${snap.builder.skinTone}-${snap.builder.hair}-${snap.builder.outfit}-${snap.builder.costume}`
          : `ini:${snap.initials}-${snap.initialColor}`;
    const prev = (cfg.history || []).filter((h) => h && h.id !== id);
    return [{ id, kind: cfg.type, label, snapshot: snap }, ...prev].slice(0, 12);
  };

  const handleSave = async () => {
    if (draft.type === 'upload' && !draft.uploadDataUrl) {
      Alert.alert('Pilih Foto', 'Silakan pilih foto dari Galeri atau Kamera terlebih dahulu.');
      return;
    }

    let finalPhotoUrl = draft.type === 'upload' ? (draft.uploadDataUrl || '') : '';
    if (draft.type === 'upload' && finalPhotoUrl && finalPhotoUrl.startsWith('data:image/') && user?.id) {
      setProcessingImg(true);
      try {
        finalPhotoUrl = await uploadAvatarPhotoMobile(user.id, finalPhotoUrl);
      } catch (e) {
        /* Fallback mulus ke compressed Data URI */
      } finally {
        setProcessingImg(false);
      }
    }

    const evalSource = appState
      ? { ...appState, user: { ...(appState.user || {}), ...(user || {}), avatarConfig: draft } }
      : { user: { ...(user || {}), avatarConfig: draft } };
    const cosEval = isTeacherUser ? { unlockedIds: [] } : evaluateCosmetics(evalSource);
    const mergedUnlocked = isTeacherUser ? [] : (cosEval.unlockedIds || []);
    const safeBorder = !isTeacherUser && draft.equipped_border && mergedUnlocked.includes(draft.equipped_border) ? draft.equipped_border : null;
    const safeBadge = !isTeacherUser && draft.equipped_badge && mergedUnlocked.includes(draft.equipped_badge) ? draft.equipped_badge : null;

    const preparedDraft = {
      ...draft,
      version: 3,
      builder: normalizeCharacterConfig(draft.builder),
      uploadDataUrl: draft.type === 'upload' ? finalPhotoUrl : '',
      equipped_border: safeBorder,
      equipped_badge: safeBadge,
      unlocked_cosmetics: mergedUnlocked,
    };
    const nextCfg = { ...preparedDraft, history: pushToHistory(preparedDraft) };

    const resolvedColor =
      nextCfg.type === 'builder'
        ? (isValidHex(nextCfg.builder.bg) ? nextCfg.builder.bg : '#10B981')
        : nextCfg.initialColor;

    const payload = {
      avatarType: nextCfg.type,
      avatarInitials: nextCfg.initials,
      avatarColor: resolvedColor,
      avatarUrl: nextCfg.type === 'upload' ? finalPhotoUrl : '',
      avatar_url: nextCfg.type === 'upload' ? finalPhotoUrl : '',
      avatarImage: nextCfg.type === 'upload' ? finalPhotoUrl : '',
      avatar_image: nextCfg.type === 'upload' ? finalPhotoUrl : '',
      avatarConfig: nextCfg,
    };

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSave?.(payload);
    onClose?.();
  };

  const pickPhotoFromDevice = async (useCamera = false) => {
    try {
      setProcessingImg(true);
      if (useCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (perm?.status !== 'granted' && !perm?.granted) {
          Alert.alert(
            'Izin Kamera Diperlukan',
            'Aktifkan izin kamera di Pengaturan HP untuk memotret foto avatar.',
            [
              { text: 'Nanti', style: 'cancel' },
              { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
            ]
          );
          setProcessingImg(false);
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (perm?.status !== 'granted' && !perm?.granted) {
          Alert.alert(
            'Izin Galeri Diperlukan',
            'Aktifkan izin galeri foto di Pengaturan HP untuk memilih foto avatar.',
            [
              { text: 'Nanti', style: 'cancel' },
              { text: 'Buka Pengaturan', onPress: () => Linking.openSettings().catch(() => {}) },
            ]
          );
          setProcessingImg(false);
          return;
        }
      }

      const pickerRes = useCamera
        ? await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
          });

      if (pickerRes.canceled || !pickerRes.assets?.[0]?.uri) {
        setProcessingImg(false);
        return;
      }

      const pickedAsset = pickerRes.assets[0];
      const pickedMime = String(pickedAsset.mimeType || '').trim().toLowerCase();
      const pickedName = String(pickedAsset.fileName || pickedAsset.uri || '').trim().toLowerCase();
      if (/\.(svg|svgz|html?|xml|js)(?:\?.*)?$/i.test(pickedName) || /svg|html|xml/i.test(pickedMime)) {
        Alert.alert('Format Tidak Diizinkan', 'File SVG/HTML tidak diizinkan demi keamanan. Pilih foto JPG, PNG, atau WEBP.');
        setProcessingImg(false);
        return;
      }
      if (pickedMime && !/^image\/(jpeg|jpg|png|webp|heic|heif)$/i.test(pickedMime)) {
        Alert.alert('Format Tidak Didukung', 'Pilih foto berformat JPG, PNG, atau WEBP.');
        setProcessingImg(false);
        return;
      }
      if (typeof pickedAsset.fileSize === 'number' && pickedAsset.fileSize > 5 * 1024 * 1024) {
        Alert.alert('Ukuran Foto Terlalu Besar', 'Maksimal ukuran file foto yang dipilih adalah 5 MB.');
        setProcessingImg(false);
        return;
      }

      let compress = 0.75;
      let manip = await ImageManipulator.manipulateAsync(
        pickedAsset.uri,
        [{ resize: { width: 256, height: 256 } }],
        { compress, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );

      while (manip.base64 && manip.base64.length > 56000 && compress > 0.3) {
        compress -= 0.12;
        manip = await ImageManipulator.manipulateAsync(
          pickerRes.assets[0].uri,
          [{ resize: { width: 256, height: 256 } }],
          { compress, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
      }

      const dataUrl = `data:image/jpeg;base64,${manip.base64}`;
      setDraft((prev) => {
        const next = { ...prev, type: 'upload', uploadDataUrl: dataUrl };
        return { ...next, history: pushToHistory(next) };
      });
      setMainMode('upload');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } catch (e) {
      Alert.alert('Gagal Memproses Foto', e.message || 'Coba pilih gambar lain.');
    } finally {
      setProcessingImg(false);
    }
  };

  const cosEvalLive = evaluateCosmetics(
    appState
      ? { ...appState, user: { ...(appState.user || {}), ...(user || {}), avatarConfig: draft } }
      : { user: { ...(user || {}), avatarConfig: draft } }
  );
  const unlockedCosCount = (cosEvalLive.unlockedIds || []).length;
  const totalCosCount = COSMETIC_ITEMS.length;
  const activeBorderMeta = draft.equipped_border ? getCosmeticById(draft.equipped_border) : null;
  const activeBadgeMeta = draft.equipped_badge ? getCosmeticById(draft.equipped_badge) : null;
  const activeBorderName = activeBorderMeta
    ? localizeCosmetic(activeBorderMeta, t).name
    : tCos('cosmetic.noneBorder', 'Tanpa Border');
  const activeBadgeName = activeBadgeMeta
    ? localizeCosmetic(activeBadgeMeta, t).name
    : tCos('cosmetic.noneBadge', 'Tanpa Badge');

  const renderCosmeticsTab = (kind) => {
    const isBorder = kind === 'borders';
    const equippedId = isBorder ? draft.equipped_border : draft.equipped_badge;
    const noneLabel = isBorder
      ? tCos('cosmetic.noneBorder', 'Tanpa Border')
      : tCos('cosmetic.noneBadge', 'Tanpa Badge');
    const equippedLabel = tCos('cosmetic.equipped', 'Terpasang');
    const defaultLabel = tCos('cosmetic.default', 'Default');
    const unlockedEquipLabel = tCos('cosmetic.unlockedEquip', 'Terbuka · Pasang');

    return (
      <View style={{ padding: 16, gap: 14 }}>
        {/* Live Preview menimpa avatar aktif */}
        <View style={[styles.lightCard, styles.cosPreviewCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <AvatarWithFrame
            user={previewUser}
            size={112}
            borderId={draft.equipped_border}
            badgeId={draft.equipped_badge}
            animated
          />
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <Text style={styles.cosEyebrow}>
              {tCos('cosmetic.livePreviewCount', `LIVE PREVIEW · ${unlockedCosCount}/${totalCosCount} TERBUKA`, {
                unlocked: unlockedCosCount,
                total: totalCosCount,
              })}
            </Text>
            <Text style={[styles.cosHeading, { color: theme.text }]}>
              {isBorder
                ? tCos('cosmetic.tabBorders', 'Border Avatar')
                : tCos('cosmetic.tabBadges', 'Badge Pencapaian')}
            </Text>
            <Text style={[styles.cosMeta, { color: theme.muted }]} numberOfLines={2}>
              {tCos('cosmetic.activeSummary', `Border aktif: ${activeBorderName} · Badge aktif: ${activeBadgeName}`, {
                border: activeBorderName,
                badge: activeBadgeName,
              })}
            </Text>
          </View>
        </View>

        {/* Grid Kartu Kosmetik (Default + 18 Item) */}
        <View style={styles.cosGrid}>
          {/* Opsi Default */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setDraft((d) => ({
                ...d,
                ...(isBorder ? { equipped_border: null } : { equipped_badge: null }),
              }));
            }}
            style={[
              styles.cosCard,
              {
                backgroundColor: !equippedId ? (theme.isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5') : theme.card,
                borderColor: !equippedId ? '#059669' : theme.border,
              },
            ]}
          >
            <View style={[styles.cosNoneThumb, { borderColor: theme.border, backgroundColor: theme.bgSoft }]}>
              <Text style={[styles.cosNoneTxt, { color: theme.muted }]}>∅</Text>
            </View>
            <Text style={[styles.cosCardTitle, { color: theme.text }]} numberOfLines={2}>
              {noneLabel}
            </Text>
            <Text style={[styles.cosOpenLbl, { color: '#059669' }]}>
              {!equippedId ? `✓ ${equippedLabel}` : defaultLabel}
            </Text>
          </TouchableOpacity>

          {COSMETIC_ITEMS.map((item) => {
            const prog = cosEvalLive.progressById[item.id] || { unlocked: false, pct: 0, progressText: '' };
            const unlocked = Boolean(prog.unlocked);
            const active = equippedId === item.id;
            const imgSrc = isBorder ? getBorderAsset(item.id) : getBadgeAsset(item.id);
            const loc = localizeCosmetic(item, t);
            const dispName = loc.name || item.name;
            const dispReq = loc.requirement || item.requirement;

            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  if (!unlocked) {
                    Alert.alert(
                      tCos('cosmetic.lockedTitle', `${dispName} Terkunci`, { name: dispName }),
                      dispReq
                    );
                    return;
                  }
                  setDraft((d) => ({
                    ...d,
                    ...(isBorder ? { equipped_border: item.id } : { equipped_badge: item.id }),
                  }));
                }}
                style={[
                  styles.cosCard,
                  {
                    backgroundColor: active
                      ? theme.isDark
                        ? 'rgba(16,185,129,0.2)'
                        : '#ECFDF5'
                      : theme.card,
                    borderColor: active ? '#059669' : theme.border,
                    opacity: unlocked ? 1 : 0.68,
                  },
                ]}
              >
                <View style={styles.cosThumbWrap}>
                  <Image
                    source={imgSrc}
                    style={[styles.cosThumbImg, !unlocked && { opacity: 0.45 }]}
                    resizeMode="contain"
                    fadeDuration={0}
                  />
                  {!unlocked ? (
                    <View style={styles.cosLockBadge}>
                      <Ionicons name="lock-closed" size={12} color="#FFFFFF" />
                    </View>
                  ) : null}
                  {active ? (
                    <View style={styles.cosCheckBadge}>
                      <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.cosCardTitle, { color: theme.text }]} numberOfLines={2}>
                  {dispName}
                </Text>
                {unlocked ? (
                  <Text style={[styles.cosOpenLbl, { color: theme.isDark ? '#6EE7B7' : '#059669' }]}>
                    {active ? `✓ ${equippedLabel}` : unlockedEquipLabel}
                  </Text>
                ) : (
                  <View style={{ width: '100%', gap: 4 }}>
                    <Text style={[styles.cosReqTxt, { color: theme.muted }]} numberOfLines={2}>
                      {prog.progressText || dispReq}
                    </Text>
                    <View style={[styles.cosProgTrack, { backgroundColor: theme.elevated }]}>
                      <View
                        style={[
                          styles.cosProgFill,
                          { width: `${Math.max(5, Math.min(100, Number(prog.pct) || 0))}%` },
                        ]}
                      />
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const b = draft.builder;

  const renderCategoryContent = () => {
    if (builderCat === 'body') {
      return (
        <View>
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblGender', 'GENDER')}</Text>
          <View style={styles.genderRow}>
            {[
              { id: 'male', label: tCos('avatar.genderMale', 'Laki-laki'), icon: 'male' },
              { id: 'female', label: tCos('avatar.genderFemale', 'Perempuan'), icon: 'female' },
            ].map((gOpt) => {
              const active = b.gender === gOpt.id;
              return (
                <TouchableOpacity
                  key={gOpt.id}
                  onPress={() => applyBuilderPatch({ gender: gOpt.id })}
                  activeOpacity={0.85}
                  style={[styles.genderBtn, active && styles.genderBtnActive]}
                >
                  <Ionicons name={gOpt.icon} size={18} color={active ? '#FFFFFF' : '#94A3B8'} />
                  <Text style={[styles.genderBtnTxt, active && { color: '#FFFFFF' }]}>{gOpt.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblSkinTone', 'WARNA KULIT')}</Text>
          <View style={styles.skinGrid}>
            {SKIN_TONES.map((s) => {
              const active = b.skinTone === s.id;
              return (
                <TouchableOpacity
                  key={s.id}
                  onPress={() => applyBuilderPatch({ skinTone: s.id })}
                  activeOpacity={0.85}
                  accessibilityLabel={s.name}
                  style={[styles.skinCard, active && styles.skinCardActive]}
                >
                  <View style={[styles.skinCircle, { backgroundColor: s.base, borderColor: active ? '#FFFFFF' : s.shadow }]} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      );
    }

    if (builderCat === 'face') {
      return (
        <View>
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblEyeColor', 'WARNA MATA')}</Text>
          <ColorSwatchRow
            colors={EYE_COLORS}
            selected={b.eyeColor}
            onSelect={(eyeColor) => applyBuilderPatch({ eyeColor })}
          />

          <Text style={[styles.ctrlHeading, { marginTop: 8 }]}>{tCos('avatar.lblEyes', 'MATA')}</Text>
          <View style={styles.itemGrid}>
            {EYES_STYLES.map((item) => (
              <VectorTile
                key={item.id}
                category="eyes"
                itemId={item.id}
                label={item.label}
                draftBuilder={b}
                active={b.eyes === item.id}
                onPress={() => applyBuilderPatch({ eyes: item.id })}
              />
            ))}
          </View>

          <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblBrows', 'ALIS')}</Text>
          <View style={styles.itemGrid}>
            {BROW_STYLES.map((item) => (
              <VectorTile
                key={item.id}
                category="brows"
                itemId={item.id}
                label={item.label}
                draftBuilder={b}
                active={b.brows === item.id}
                onPress={() => applyBuilderPatch({ brows: item.id })}
              />
            ))}
          </View>

          <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblMouth', 'MULUT')}</Text>
          <View style={styles.itemGrid}>
            {MOUTH_STYLES.map((item) => (
              <VectorTile
                key={item.id}
                category="mouth"
                itemId={item.id}
                label={item.label}
                draftBuilder={b}
                active={b.mouth === item.id}
                onPress={() => applyBuilderPatch({ mouth: item.id })}
              />
            ))}
          </View>
        </View>
      );
    }

    if (builderCat === 'hair') {
      const hidden = (b.headwear && HIJAB_SET.has(b.headwear)) || (b.costume && COSTUME_HIDE_HAIR.has(b.costume));
      return (
        <View>
          {hidden && (
            <View style={styles.infoNote}>
              <Ionicons name="information-circle" size={16} color="#93C5FD" />
              <Text style={styles.infoNoteTxt}>
                {tCos('avatar.hairHiddenNote', 'Rambut disembunyikan otomatis saat Hijab atau Kostum bertudung aktif.')}
              </Text>
            </View>
          )}
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblHairColor', 'WARNA RAMBUT')}</Text>
          <ColorSwatchRow
            colors={HAIR_COLORS}
            selected={b.hairColor}
            onSelect={(hairColor) => applyBuilderPatch({ hairColor })}
          />
          <Text style={[styles.ctrlHeading, { marginTop: 8 }]}>{tCos('avatar.lblHairStyle', 'MODEL RAMBUT')}</Text>
          <View style={styles.itemGrid}>
            <VectorTile
              category="hair"
              itemId=""
              label="Tanpa Rambut"
              isNone
              draftBuilder={b}
              active={!b.hair}
              onPress={() => applyBuilderPatch({ hair: '' })}
            />
            {HAIR_STYLES.map((item) => (
              <VectorTile
                key={item.id}
                category="hair"
                itemId={item.id}
                label={item.label}
                draftBuilder={b}
                active={b.hair === item.id}
                onPress={() => applyBuilderPatch({ hair: item.id })}
              />
            ))}
          </View>
        </View>
      );
    }

    if (builderCat === 'headwear') {
      const items = isTeacherUser ? HEADWEAR_STYLES.filter((x) => !x.mountainId) : HEADWEAR_STYLES;
      return (
        <View>
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblHeadwearColor', 'WARNA HIJAB & TOPI')}</Text>
          <ColorSwatchRow
            colors={ACCENT_COLORS}
            selected={b.headwearColor}
            onSelect={(headwearColor) => applyBuilderPatch({ headwearColor })}
          />
          <Text style={[styles.ctrlHeading, { marginTop: 8 }]}>{tCos('avatar.lblHeadwear', 'HIJAB & TOPI')}</Text>
          <View style={styles.itemGrid}>
            <VectorTile
              category="headwear"
              itemId=""
              label="Tanpa Topi"
              isNone
              draftBuilder={b}
              active={!b.headwear}
              onPress={() => applyBuilderPatch({ headwear: '' })}
            />
            {items.map((item) => (
              <VectorTile
                key={item.id}
                category="headwear"
                itemId={item.id}
                label={item.label}
                mountainName={item.mountainName || ''}
                unlocked={!item.mountainId || unlockedMountainRewards.has(item.id)}
                draftBuilder={b}
                active={b.headwear === item.id}
                onPress={() => handleRewardSelect(item, { headwear: item.id })}
              />
            ))}
          </View>
        </View>
      );
    }

    if (builderCat === 'outfit') {
      const items = isTeacherUser ? OUTFIT_STYLES.filter((x) => !x.mountainId) : OUTFIT_STYLES;
      return (
        <View>
          {Boolean(b.costume) && (
            <View style={styles.infoNote}>
              <Ionicons name="sparkles" size={15} color="#FDE047" />
              <Text style={styles.infoNoteTxt}>
                {tCos('avatar.outfitCostumeNote', 'Memilih pakaian harian akan melepas Kostum Spesial yang aktif.')}
              </Text>
            </View>
          )}
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblOutfitColor', 'WARNA BAJU')}</Text>
          <ColorSwatchRow
            colors={ACCENT_COLORS}
            selected={b.outfitColor}
            onSelect={(outfitColor) => applyBuilderPatch({ outfitColor, costume: '' })}
          />
          <Text style={[styles.ctrlHeading, { marginTop: 8 }]}>{tCos('avatar.lblOutfit', 'MODEL BAJU')}</Text>
          <View style={styles.itemGrid}>
            {items.map((item) => (
              <VectorTile
                key={item.id}
                category="outfit"
                itemId={item.id}
                label={item.label}
                mountainName={item.mountainName || ''}
                unlocked={!item.mountainId || unlockedMountainRewards.has(item.id)}
                draftBuilder={b}
                active={!b.costume && b.outfit === item.id}
                onPress={() => handleRewardSelect(item, { outfit: item.id, costume: '' })}
              />
            ))}
          </View>
        </View>
      );
    }

    if (builderCat === 'accessory') {
      const items = isTeacherUser ? ACCESSORY_STYLES.filter((x) => !x.mountainId) : ACCESSORY_STYLES;
      return (
        <View>
          <Text style={styles.ctrlHeading}>{tCos('avatar.lblAccessory', 'AKSESORI')}</Text>
          <View style={styles.itemGrid}>
            <VectorTile
              category="accessory"
              itemId=""
              label="Tanpa Aksesori"
              isNone
              draftBuilder={b}
              active={!b.accessory}
              onPress={() => applyBuilderPatch({ accessory: '' })}
            />
            {items.map((item) => (
              <VectorTile
                key={item.id}
                category="accessory"
                itemId={item.id}
                label={item.label}
                mountainName={item.mountainName || ''}
                unlocked={!item.mountainId || unlockedMountainRewards.has(item.id)}
                draftBuilder={b}
                active={b.accessory === item.id}
                onPress={() => handleRewardSelect(item, { accessory: item.id })}
              />
            ))}
          </View>
        </View>
      );
    }

    const pngBgs = isTeacherUser ? PNG_BACKGROUNDS.filter((x) => !x.mountainId) : PNG_BACKGROUNDS;
    const pngPets = isTeacherUser ? PNG_PETS.filter((x) => !x.mountainId) : PNG_PETS;
    const pngFrames = isTeacherUser ? [] : PNG_FRAMES;
    return (
      <View>
        <Text style={styles.ctrlHeading}>{tCos('avatar.lblMountainBg', 'LATAR GUNUNG')}</Text>
        <View style={styles.itemGrid}>
          {pngBgs.map((item) => (
            <PngTile
              key={item.id}
              assetId={item.id}
              label={item.label}
              mountainName={item.mountainName || ''}
              unlocked={!item.mountainId || unlockedMountainRewards.has(item.id) || (item.id === 'bg_01' && b.bg === 'bg_01')}
              active={b.bg === item.id}
              onPress={() => handleRewardSelect(item, { bg: item.id })}
            />
          ))}
        </View>

        <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblBgColor', 'WARNA LATAR')}</Text>
        <View style={styles.colorSwatchRow}>
          {BG_SOLID_GRADIENTS.map((g) => {
            const active = b.bg === g.id;
            return (
              <TouchableOpacity
                key={g.id}
                onPress={() => applyBuilderPatch({ bg: g.id })}
                activeOpacity={0.85}
                accessibilityLabel={g.label}
                style={[styles.gradSwatchBtn, active && styles.colorDotActive]}
              >
                <LinearGradient
                  colors={g.colors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{ width: '100%', height: '100%', borderRadius: 15 }}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblPet', 'PENDAMPING MINI')}</Text>
        <View style={styles.itemGrid}>
          <PngTile
            assetId=""
            label="Tanpa Pet"
            isNone
            active={!b.pet}
            onPress={() => applyBuilderPatch({ pet: '' })}
          />
          {pngPets.map((item) => (
            <PngTile
              key={item.id}
              assetId={item.id}
              label={item.label}
              mountainName={item.mountainName || ''}
              unlocked={!item.mountainId || unlockedMountainRewards.has(item.id)}
              active={b.pet === item.id}
              onPress={() => handleRewardSelect(item, { pet: item.id })}
            />
          ))}
        </View>

        {pngFrames.length > 0 ? (
          <>
            <Text style={[styles.ctrlHeading, { marginTop: 14 }]}>{tCos('avatar.lblLeagueFrame', 'BINGKAI LIGA (HADIAH EKSPEDISI)')}</Text>
            <View style={styles.itemGrid}>
              <PngTile
                assetId=""
                label="Tanpa Bingkai"
                isNone
                active={!b.frame}
                onPress={() => applyBuilderPatch({ frame: '' })}
              />
              {pngFrames.map((item) => (
                <PngTile
                  key={item.id}
                  assetId={item.id}
                  label={item.label}
                  mountainName={item.mountainName || ''}
                  unlocked={!item.mountainId || unlockedMountainRewards.has(item.id)}
                  active={b.frame === item.id}
                  onPress={() => handleRewardSelect(item, { frame: item.id })}
                />
              ))}
            </View>
          </>
        ) : null}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: mainMode === 'studio' ? '#0B1220' : theme.bg }]}>
        {/* Header Aman dengan SafeArea */}
        <View
          style={[
            styles.header,
            {
              paddingTop: topHeaderPad,
              backgroundColor: mainMode === 'studio' ? '#0F172A' : theme.card,
              borderBottomColor: mainMode === 'studio' ? '#1E293B' : theme.border,
            },
          ]}
        >
          <TouchableOpacity onPress={onClose} style={styles.iconCloseBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="close" size={22} color={mainMode === 'studio' ? '#F8FAFC' : theme.text} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: mainMode === 'studio' ? '#F8FAFC' : theme.text }]}>
              {title || tCos('avatar.studioTitle', isTeacherUser ? 'Studio Avatar Guru' : 'Studio Avatar Pendaki')}
            </Text>
            <Text style={[styles.subtitle, { color: mainMode === 'studio' ? '#94A3B8' : theme.muted }]}>
              {subtitle || tCos('avatar.studioSub', 'Inisial, Karakter, atau Upload Foto')}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleSave}
            disabled={processingImg}
            style={styles.headerSaveBtn}
          >
            <Text style={styles.headerSaveTxt}>{processingImg ? '...' : tCos('avatar.saveBtn', 'SIMPAN')}</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.modeRowWrap,
            {
              backgroundColor: mainMode === 'studio' ? '#0F172A' : theme.card,
              borderBottomColor: mainMode === 'studio' ? '#1E293B' : theme.border,
            },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.modeScrollContent}
          >
            {[
              { id: 'initial', label: tCos('avatar.modeInitial', 'Inisial'), prefix: 'Aa', icon: null },
              { id: 'studio', label: tCos('avatar.modeStudio', 'Karakter'), prefix: '', icon: 'sparkles' },
              { id: 'upload', label: tCos('avatar.modeUpload', 'Upload Foto'), prefix: '', icon: 'image-outline' },
              ...(!isTeacherUser
                ? [
                    { id: 'borders', label: `${tCos('cosmetic.tabBorders', 'Border Avatar')} (${unlockedCosCount}/${totalCosCount})`, prefix: '', icon: 'scan-outline' },
                    { id: 'badges', label: `${tCos('cosmetic.tabBadges', 'Badge Pencapaian')} (${unlockedCosCount}/${totalCosCount})`, prefix: '', icon: 'ribbon-outline' },
                  ]
                : []),
            ].map((tab) => {
              const active = mainMode === tab.id;
              const inactiveColor = mainMode === 'studio' ? '#E2E8F0' : (theme.isDark ? '#CBD5E1' : '#334155');
              return (
                <TouchableOpacity
                  key={tab.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setMainMode(tab.id);
                    if (tab.id === 'initial') setDraft((d) => ({ ...d, type: 'initial' }));
                    else if (tab.id === 'studio') setDraft((d) => ({ ...d, type: 'builder' }));
                    else if (tab.id === 'upload' && draft.uploadDataUrl) setDraft((d) => ({ ...d, type: 'upload' }));
                  }}
                  style={[
                    styles.modeBtnCompact,
                    !active && {
                      backgroundColor: mainMode === 'studio' ? '#1E293B' : theme.bgSoft,
                      borderColor: mainMode === 'studio' ? '#334155' : theme.border,
                    },
                    active && styles.modeBtnActive,
                  ]}
                >
                  {tab.prefix ? (
                    <Text style={[styles.modePrefixTxt, { color: active ? '#FFFFFF' : inactiveColor }]}>
                      {tab.prefix}
                    </Text>
                  ) : null}
                  {tab.icon ? (
                    <Ionicons
                      name={tab.icon}
                      size={15}
                      color={active ? '#FFFFFF' : inactiveColor}
                    />
                  ) : null}
                  <Text
                    style={[
                      styles.modeTxt,
                      { color: active ? '#FFFFFF' : inactiveColor, fontWeight: active ? '800' : '700' },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: bottomFooterPad + 24 }}>
          {!isTeacherUser && mainMode === 'borders' && renderCosmeticsTab('borders')}
          {!isTeacherUser && mainMode === 'badges' && renderCosmeticsTab('badges')}

          {mainMode === 'initial' && (
            <View style={{ padding: 16 }}>
              <View style={[styles.lightCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={{ alignItems: 'center', marginBottom: 16 }}>
                  <AvatarRenderer user={{ ...previewUser, avatarType: 'initial' }} size={112} />
                </View>

                <Text style={[styles.sectionLbl, { color: theme.muted }]}>{tCos('avatar.customInitial', 'INISIAL KUSTOM (1–2 HURUF)')}</Text>
                <View style={styles.iniInputRow}>
                  <TextInput
                    value={draft.initials}
                    onChangeText={(txt) =>
                      setDraft((d) => ({
                        ...d,
                        type: 'initial',
                        initials: txt.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2),
                      }))
                    }
                    maxLength={2}
                    placeholder="EP"
                    placeholderTextColor={theme.muted}
                    style={[
                      styles.iniInput,
                      { color: theme.text, backgroundColor: theme.elevated, borderColor: theme.border },
                    ]}
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setDraft((d) => ({
                        ...d,
                        type: 'initial',
                        initials: autoInitials(userName),
                      }))
                    }
                    style={[styles.autoBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
                  >
                    <Text style={[styles.autoBtnTxt, { color: theme.text }]}>{tCos('avatar.autoFromName', 'Otomatis dari Nama')}</Text>
                  </TouchableOpacity>
                </View>

                <Text style={[styles.sectionLbl, { color: theme.muted, marginTop: 18 }]}>{tCos('avatar.colorThemes', '12 TEMA WARNA')}</Text>
                <View style={styles.themeGrid}>
                  {INITIAL_THEMES.map((thm) => {
                    const active = draft.initialColor === thm.bg;
                    return (
                      <TouchableOpacity
                        key={thm.id}
                        onPress={() => setDraft((d) => ({ ...d, type: 'initial', initialColor: thm.bg }))}
                        style={[styles.swatchWrap, active && styles.swatchActive]}
                      >
                        <LinearGradient colors={thm.colors} style={styles.swatchCircle} />
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={[styles.sectionLbl, { color: theme.muted, marginTop: 18 }]}>{tCos('avatar.fontStyles', '4 GAYA FONT')}</Text>
                <View style={styles.fontGrid}>
                  {INITIAL_FONTS.map((f) => {
                    const active = draft.initialFont === f.id;
                    const fontLabel = INITIAL_FONT_KEY[f.id] ? tCos(INITIAL_FONT_KEY[f.id], f.label) : f.label;
                    return (
                      <TouchableOpacity
                        key={f.id}
                        onPress={() => setDraft((d) => ({ ...d, type: 'initial', initialFont: f.id }))}
                        style={[
                          styles.fontBtn,
                          {
                            backgroundColor: active ? '#10B981' : theme.elevated,
                            borderColor: active ? '#059669' : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            color: active ? '#FFFFFF' : theme.text,
                            fontWeight: f.weight,
                            fontStyle: f.style,
                            fontFamily: f.family,
                            fontSize: 13,
                          }}
                        >
                          {draft.initials || 'EP'} · {fontLabel}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>
          )}

          {mainMode === 'studio' && (
            <View style={{ padding: 14 }}>
              <View style={styles.studioTopRow}>
                <TouchableOpacity onPress={randomizeCharacter} style={styles.randBtn} activeOpacity={0.85}>
                  <Ionicons name="shuffle" size={15} color="#FFFFFF" />
                  <Text style={styles.randBtnTxt}>{tCos('avatar.random', 'Acak')}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.stageBox}>
                {!isTeacherUser && (draft.equipped_border || draft.equipped_badge) ? (
                  <AvatarWithFrame
                    user={{ ...previewUser, avatarType: 'builder', avatarConfig: { ...draft, type: 'builder' } }}
                    size={158}
                    borderId={draft.equipped_border}
                    badgeId={draft.equipped_badge}
                    animated
                  />
                ) : (
                  <EkoAvatarCanvas
                    config={draft.builder}
                    size={158}
                    animated
                    popTrigger={popTick}
                    shuffleTrigger={shuffleTick}
                  />
                )}
              </View>

              {isTeacherUser && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingVertical: 6, paddingHorizontal: 2 }}
                  style={{ marginBottom: 6 }}
                >
                  {EDUCATOR_PRESETS.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      onPress={() => applyBuilderPatch(p.patch)}
                      activeOpacity={0.85}
                      style={styles.randBtn}
                    >
                      <Ionicons name="sparkles" size={13} color="#A7F3D0" />
                      <Text style={styles.randBtnTxt}>{p.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              <View style={styles.duoWrap}>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setCharTab('avatar');
                  }}
                  style={[styles.duoBtn, charTab === 'avatar' && styles.duoBtnActive]}
                >
                  <Text style={[styles.duoTxt, charTab === 'avatar' && styles.duoTxtActive]}>{tCos('avatar.tabAvatar', 'AVATAR')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setCharTab('costumes');
                  }}
                  style={[styles.duoBtn, charTab === 'costumes' && styles.duoBtnActive]}
                >
                  <Text style={[styles.duoTxt, charTab === 'costumes' && styles.duoTxtActive]}>
                    {tCos('avatar.tabCostumes', 'KOSTUM')}
                  </Text>
                </TouchableOpacity>
              </View>

              {charTab === 'avatar' ? (
                <>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.catScroll}
                  >
                    {AVATAR_CATEGORIES.map((c) => {
                      const active = builderCat === c.id;
                      return (
                        <TouchableOpacity
                          key={c.id}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setBuilderCat(c.id);
                          }}
                          style={[styles.catChip, active && styles.catChipActive]}
                        >
                          <Text style={[styles.catChipTxt, active && styles.catChipTxtActive]}>
                            {tCos(c.key, c.label)}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <View style={styles.controlsCard}>{renderCategoryContent()}</View>
                </>
              ) : (
                <View style={styles.controlsCard}>
                  <Text style={styles.ctrlHeading}>{tCos('avatar.lblSpecialCostumes', 'KOSTUM SPESIAL')}</Text>
                  <View style={styles.itemGrid}>
                    <VectorTile
                      category="costume"
                      itemId=""
                      label="Tanpa Kostum"
                      isNone
                      draftBuilder={b}
                      active={!b.costume}
                      onPress={() => applyBuilderPatch({ costume: '' })}
                    />
                    {(isTeacherUser ? COSTUME_STYLES.filter((x) => !x.mountainId) : COSTUME_STYLES).map((c) => (
                      <VectorTile
                        key={c.id}
                        category="costume"
                        itemId={c.id}
                        label={c.label}
                        mountainName={c.mountainName || ''}
                        unlocked={!c.mountainId || unlockedMountainRewards.has(c.id)}
                        draftBuilder={b}
                        active={b.costume === c.id}
                        onPress={() => handleRewardSelect(c, { costume: c.id })}
                      />
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}

          {mainMode === 'upload' && (
            <View style={{ padding: 16 }}>
              <View style={[styles.lightCard, { backgroundColor: theme.card, borderColor: theme.border, alignItems: 'center' }]}>
                <AvatarRenderer
                  user={{ ...previewUser, avatarType: draft.uploadDataUrl ? 'upload' : 'initial' }}
                  size={126}
                />
                <Text style={[styles.uploadTitle, { color: theme.text }]}>{tCos('avatar.uploadTitle', 'Unggah Foto dari Perangkat')}</Text>
                <Text style={[styles.uploadDesc, { color: theme.muted }]}>
                  {tCos('avatar.uploadDesc', 'Foto otomatis di-crop persegi 256x256px, dikompres ringan, dan disinkronkan ke Web & HP.')}
                </Text>
                <View style={{ width: '100%', gap: 10, marginTop: 18 }}>
                  <TactileButton
                    title={processingImg ? '...' : tCos('avatar.pickGallery', 'Pilih dari Galeri Foto')}
                    onPress={() => pickPhotoFromDevice(false)}
                    disabled={processingImg}
                    size="md"
                  />
                  <TactileButton
                    title={tCos('avatar.takeCamera', 'Ambil Foto dengan Kamera')}
                    onPress={() => pickPhotoFromDevice(true)}
                    disabled={processingImg}
                    color="#4F46E5"
                    borderBottomColor="#3730A3"
                    size="md"
                  />
                  {Boolean(draft.uploadDataUrl) && (
                    <TouchableOpacity
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setDraft((prev) => ({ ...prev, type: 'initial', uploadDataUrl: '' }));
                        setMainMode('initial');
                      }}
                      activeOpacity={0.85}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        paddingVertical: 11,
                        borderRadius: 14,
                        borderWidth: 1.5,
                        borderColor: '#FECACA',
                        backgroundColor: '#FEF2F2',
                      }}
                    >
                      <Ionicons name="trash-outline" size={16} color="#DC2626" />
                      <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '800' }}>
                        {tCos('avatar.removePhoto', 'Hapus Foto')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  iconCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16.5, fontWeight: '900' },
  subtitle: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  headerSaveBtn: {
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  headerSaveTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 12.5 },

  modeRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    backgroundColor: '#F1F5F9',
  },
  modeBtnActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  modePrefixTxt: { fontSize: 12.5, fontWeight: '900' },
  modeTxt: { fontSize: 12.5, fontWeight: '700' },

  lightCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
  },
  sectionLbl: { fontSize: 11.5, fontWeight: '900', letterSpacing: 0.5, marginBottom: 8 },
  iniInputRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  iniInput: {
    width: 78,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '900',
  },
  autoBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoBtnTxt: { fontSize: 13, fontWeight: '800' },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatchWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    padding: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchActive: { borderColor: '#10B981' },
  swatchCircle: { flex: 1, borderRadius: 16 },
  fontGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fontBtn: {
    width: '48%',
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },

  /* Mode 2 Dark Studio */
  studioTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 10,
  },
  randBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#334155',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
  },
  randBtnTxt: { color: '#E2E8F0', fontSize: 12, fontWeight: '800' },

  stageBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginBottom: 12,
    borderRadius: 22,
    backgroundColor: '#111C33',
    borderWidth: 1,
    borderColor: '#1E293B',
  },

  duoWrap: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  duoBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  duoBtnActive: {
    backgroundColor: '#10B981',
    borderColor: '#059669',
  },
  duoTxt: { color: '#E2E8F0', fontSize: 12.5, fontWeight: '800', letterSpacing: 0.4 },
  duoTxtActive: { color: '#FFFFFF', fontWeight: '900' },

  catScroll: { gap: 7, paddingVertical: 4, marginBottom: 10 },
  catChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  catChipActive: { backgroundColor: '#059669', borderColor: '#34D399' },
  catChipTxt: { color: '#E2E8F0', fontSize: 12, fontWeight: '800' },
  catChipTxtActive: { color: '#FFFFFF' },

  controlsCard: {
    backgroundColor: '#111C33',
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  ctrlHeading: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginBottom: 9,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(59,130,246,0.14)',
    borderColor: 'rgba(96,165,250,0.35)',
    borderWidth: 1,
    padding: 9,
    borderRadius: 12,
    marginBottom: 12,
  },
  infoNoteTxt: { flex: 1, color: '#BFDBFE', fontSize: 11.5, fontWeight: '700' },

  genderRow: { flexDirection: 'row', gap: 10 },
  genderBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#334155',
  },
  genderBtnActive: {
    backgroundColor: 'rgba(16,185,129,0.22)',
    borderColor: '#10B981',
  },
  genderBtnTxt: { color: '#E2E8F0', fontSize: 13.5, fontWeight: '900' },

  skinGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'stretch' },
  skinCard: {
    width: '18.2%',
    minWidth: 58,
    minHeight: 62,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#334155',
  },
  skinCardActive: { borderColor: '#10B981', backgroundColor: 'rgba(16,185,129,0.18)' },
  skinCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2.5 },

  colorSwatchRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 8 },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  gradSwatchBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    padding: 2,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  colorDotActive: {
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
  },

  itemGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'stretch' },
  itemTile: {
    width: '31.4%',
    minHeight: 84,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#334155',
    position: 'relative',
  },
  itemTileCostume: {
    minHeight: 98,
  },
  itemTileActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16,185,129,0.22)',
  },
  itemTileRewardOpen: {
    borderColor: 'rgba(52,211,153,0.52)',
    backgroundColor: 'rgba(16,185,129,0.12)',
  },
  itemTileRewardLocked: {
    opacity: 0.78,
    borderStyle: 'dashed',
    borderColor: 'rgba(148,163,184,0.45)',
  },
  mtnLockBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(15,23,42,0.88)',
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  thumbBox: {
    width: 62,
    height: 62,
    borderRadius: 12,
    backgroundColor: 'rgba(248,250,252,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbBoxCostume: {
    width: 76,
    height: 76,
  },
  pngThumbImg: { width: 56, height: 56 },
  pngThumbBgImg: { width: '100%', height: '100%' },
  noneCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#64748B',
    backgroundColor: 'rgba(148,163,184,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noneSymbol: { color: '#E2E8F0', fontSize: 18, fontWeight: '700', lineHeight: 20 },

  uploadTitle: { fontSize: 17, fontWeight: '900', marginTop: 14 },
  uploadDesc: { fontSize: 12.5, fontWeight: '600', textAlign: 'center', marginTop: 5, lineHeight: 18 },

  modeRowWrap: { borderBottomWidth: 1 },
  modeScrollContent: { paddingHorizontal: 12, paddingVertical: 10, gap: 8, alignItems: 'center' },
  modeBtnCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  cosPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cosEyebrow: { fontSize: 10.5, fontWeight: '900', color: '#059669', letterSpacing: 0.4 },
  cosHeading: { fontSize: 16, fontWeight: '900' },
  cosMeta: { fontSize: 11.5, fontWeight: '600', lineHeight: 16 },
  cosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cosCard: {
    width: '48.2%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  cosThumbWrap: {
    width: 78,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cosThumbImg: { width: 74, height: 74 },
  cosNoneThumb: {
    width: 74,
    height: 74,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cosNoneTxt: { fontSize: 28, fontWeight: '800' },
  cosLockBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cosCheckBadge: {
    position: 'absolute',
    right: -2,
    top: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cosCardTitle: { fontSize: 12.5, fontWeight: '800', textAlign: 'center', lineHeight: 16 },
  cosOpenLbl: { fontSize: 11, fontWeight: '800', textAlign: 'center' },
  cosReqTxt: { fontSize: 10.5, fontWeight: '600', textAlign: 'center', lineHeight: 14 },
  cosProgTrack: { width: '100%', height: 5, borderRadius: 99, overflow: 'hidden' },
  cosProgFill: { height: '100%', borderRadius: 99, backgroundColor: '#10B981' },
});
