import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { useTheme } from '../context/ThemeContext';
import { getDynamicText } from '../i18n/content-translator';
import { useContentTranslationTick } from '../i18n/LiveTranslatorContext';
import { MOUNTAIN_CARDS, MOUNTAIN_ICONS } from '../data/mountain-manifest';
import {
  MOUNTAINS,
  formatElevation,
  getMountainEntry,
  isMountainUnlocked,
  summarizeExpedition,
} from '../data/mountains-expedition';
import { getMountainStory } from '../data/expedition-stories';
import { AVATAR_ASSETS } from './avatar-manifest';
import AvatarRenderer, { getPreferredFirstName } from './AvatarRenderer';
import RakaMascot from './RakaMascot';
import TactileButton from './TactileButton';

function formatConquestDate(isoStr, langCode = 'id', fallbackLabel = 'Baru Ditaklukkan') {
  if (!isoStr) return fallbackLabel;
  try {
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return fallbackLabel;
    return dt.toLocaleDateString(langCode || 'id', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return fallbackLabel;
  }
}

function MiniStars({ stars = 0 }) {
  const n = Math.max(0, Math.min(3, Number(stars) || 0));
  if (n === 3) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Image source={MOUNTAIN_ICONS.icon_stars3} style={{ width: 46, height: 22 }} resizeMode="contain" />
        <Text style={{ fontSize: 11, fontWeight: '900', color: '#FDE68A' }}>3★</Text>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      {[1, 2, 3].map((i) => (
        <Ionicons key={i} name={i <= n ? 'star' : 'star-outline'} size={15} color={i <= n ? '#FBBF24' : 'rgba(255,255,255,0.34)'} />
      ))}
    </View>
  );
}

// 1. DIALOG CERITA PROGRESIF MASKOT RAKA + AVATAR PNG PENGGUNA (dengan Skip)
export function ExpeditionStoryModal({
  visible,
  story,
  user,
  ctaLabel = 'Lanjut Mendaki!',
  onClose,
}) {
  const { theme, isDark, languageCode, t } = useTheme();
  useContentTranslationTick();
  const trDyn = (key, txt) => getDynamicText(key, txt, { lang: languageCode, autoQueue: true });
  const insets = useSafeAreaInsets();
  if (!visible || !story) return null;

  const firstName = getPreferredFirstName(user?.name, 'Kamu');

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.dialogSheet,
            {
              backgroundColor: theme.card,
              borderColor: theme.border,
              marginBottom: Math.max(insets.bottom, 12),
            },
          ]}
        >
          <View style={[styles.dialogHead, { borderBottomColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <View style={styles.storyBadge}>
                <Text style={styles.storyBadgeTxt}>{story.badge || trDyn('exp:storyBadge', 'Cerita Ekspedisi')}</Text>
              </View>
              <Text style={[styles.dialogTitle, { color: theme.text }]}>{story.title}</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.skipBtn, { backgroundColor: theme.elevated, borderColor: theme.border }]}
            >
              <Text style={[styles.skipBtnTxt, { color: theme.text }]}>{trDyn('exp:skip', 'Lewati (Skip)')}</Text>
              <Ionicons name="play-skip-forward" size={13} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 12, paddingVertical: 10 }}>
            {(story.lines || []).map((ln, idx) => {
              const isUser = ln.speaker === 'user';
              const rakaMood = ln.pose === 'pose_celebrate'
                ? 'happy'
                : ln.pose === 'pose_think'
                ? 'think'
                : ln.pose === 'pose_ready' || story.tone === 'epic'
                ? 'epic'
                : 'wave';
              return (
                <View
                  key={idx}
                  style={[styles.bubbleRow, isUser && { flexDirection: 'row-reverse' }]}
                >
                  {isUser ? (
                    <AvatarRenderer
                      user={user}
                      size={50}
                      celebrate={ln.pose === 'pose_celebrate'}
                    />
                  ) : (
                    <RakaMascot size={54} mood={rakaMood} />
                  )}
                  <View
                    style={[
                      styles.bubbleCard,
                      {
                        backgroundColor: isUser
                          ? isDark ? 'rgba(99,102,241,0.18)' : '#EEF2FF'
                          : isDark ? 'rgba(16,185,129,0.18)' : '#ECFDF5',
                        borderColor: isUser
                          ? 'rgba(99,102,241,0.45)'
                          : 'rgba(16,185,129,0.48)',
                      },
                    ]}
                  >
                    <Text style={[styles.speakerName, { color: isUser ? '#4F46E5' : '#059669' }]}>
                      {isUser ? firstName : trDyn('exp:rakaGuide', 'Raka • Pemandu')}
                    </Text>
                    <Text style={[styles.bubbleTxt, { color: theme.text }]}>{typeof ln === 'string' ? ln : ln.text}</Text>
                  </View>
                </View>
              );
            })}

            {Boolean(story.fact) && (
              <View
                style={[
                  styles.factBox,
                  {
                    backgroundColor: isDark ? 'rgba(16,185,129,0.12)' : '#F0FDF4',
                    borderColor: 'rgba(16,185,129,0.45)',
                  },
                ]}
              >
                <Text style={styles.factEyebrow}>{trDyn('exp:factEyebrow', 'FAKTA UNIK & KAITAN EKONOMI').toUpperCase()}</Text>
                <Text style={[styles.factTxt, { color: theme.text }]}>{story.fact}</Text>
                {Boolean(story.econLink) && (
                  <Text style={[styles.factSub, { color: theme.muted }]}>{story.econLink}</Text>
                )}
              </View>
            )}
          </ScrollView>

          <TactileButton title={ctaLabel} onPress={onClose} size="lg" style={{ marginTop: 10 }} />
        </View>
      </View>
    </Modal>
  );
}

// 2. MODAL SELEBRASI "PASPOR PUNCAK" (SUMMIT PASSPORT)
export function SummitPassportModal({
  visible,
  mountain,
  resultInfo,
  user,
  onOpenBook,
  onClose,
}) {
  const { theme, languageCode, t } = useTheme();
  useContentTranslationTick();
  const trDyn = (key, txt) => getDynamicText(key, txt, { lang: languageCode, autoQueue: true });
  const insets = useSafeAreaInsets();
  if (!visible || !mountain) return null;

  const mStory = getMountainStory(mountain.id);
  const rewardAsset = mountain.unlockAvatarRewardId ? AVATAR_ASSETS[mountain.unlockAvatarRewardId] : null;
  const stars = Number(resultInfo?.mountainStars || resultInfo?.posStars) || 1;
  const dateStr = formatConquestDate(resultInfo?.conqueredAt, languageCode, t('mtn.conqueredLabel'));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.fullRoot, { backgroundColor: '#0F172A', paddingTop: Math.max(insets.top, 20) + 8 }]}>
        <View style={styles.fullHead}>
          <View style={styles.goldPill}>
            <Ionicons name="ribbon" size={14} color="#FDE68A" />
            <Text style={styles.goldPillTxt}>{trDyn('exp:passportOfficial', 'PASPOR PUNCAK RESMI').toUpperCase()}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.darkCloseBtn}>
            <Ionicons name="close" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: Math.max(insets.bottom, 20) + 24, gap: 16 }}>
          <View style={styles.passportCard}>
            <Image
              source={MOUNTAIN_CARDS[mountain.cardImageKey]}
              style={styles.passportCardBg}
              resizeMode="cover"
            />
            <View style={styles.passportScrim} />

            <View style={{ zIndex: 2, alignItems: 'center', gap: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Image
                  source={MOUNTAIN_CARDS[mountain.cardImageKey]}
                  style={styles.passportPortrait}
                  resizeMode="cover"
                />
                <View style={{ alignItems: 'center', gap: 8 }}>
                  <AvatarRenderer user={user} size={78} celebrate />
                  <View style={styles.stampBox}>
                    <Text style={styles.stampEyebrow}>STEMPEL PUNCAK</Text>
                    <Text style={styles.stampName} numberOfLines={2}>{mountain.name}</Text>
                    <Text style={styles.stampMeta}>{mountain.country}</Text>
                    <Text style={styles.stampMeta}>{formatElevation(mountain)}</Text>
                    <View style={{ marginTop: 4 }}><MiniStars stars={stars} /></View>
                    <Text style={styles.stampDate}>Takluk: {dateStr}</Text>
                  </View>
                </View>
              </View>

              {Boolean(mStory?.fact) && (
                <View style={[styles.passportFactBox, { flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                  <RakaMascot size={42} mood="happy" />
                  <Text style={[styles.passportFactTxt, { flex: 1 }]}>
                    <Text style={{ color: '#6EE7B7', fontWeight: '900' }}>Raka • Fakta Puncak: </Text>
                    {mStory.fact}
                  </Text>
                </View>
              )}

              <View style={styles.passportChestBox}>
                <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 44, height: 44 }} resizeMode="contain" />
                {rewardAsset ? (
                  <View style={styles.passportRewardThumb}>
                    <Image source={rewardAsset} style={{ width: 40, height: 40 }} resizeMode="contain" />
                  </View>
                ) : null}
                <View style={{ flex: 1 }}>
                  <Text style={styles.chestLabel}>
                    {resultInfo?.conqueredNow ? 'HADIAH STUDIO AVATAR TERBUKA!' : 'KOLEKSI HADIAH GUNUNG INI'}
                  </Text>
                  <Text style={styles.chestName}>{mountain.unlockAvatarRewardName}</Text>
                </View>
              </View>
            </View>
          </View>

          <TactileButton
            title="Buka Buku Koleksi Paspor Puncak"
            onPress={() => {
              onClose?.();
              onOpenBook?.();
            }}
            color={COLORS.indigo}
            borderBottomColor={COLORS.indigoDark}
            size="md"
          />
          <TactileButton title="Lanjut ke Peta Ekspedisi" onPress={onClose} size="lg" />
        </ScrollView>
      </View>
    </Modal>
  );
}

// 3. BUKU KOLEKSI PASPOR PUNCAK (X/57 STEMPEL TERSINKRON SUPABASE)
export function PassportBookModal({
  visible,
  progressMap,
  user,
  onClose,
}) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [passportFilter, setPassportFilter] = useState('all');

  useEffect(() => {
    if (visible) setPassportFilter('all');
  }, [visible]);

  if (!visible) return null;

  const summary = summarizeExpedition(progressMap);
  const unlockedCount = MOUNTAINS.filter((mtn) => isMountainUnlocked(mtn.id, progressMap)).length;
  const visibleMountains = MOUNTAINS.filter((mtn) => {
    const entry = getMountainEntry(progressMap, mtn.id);
    const stamped = entry.stars >= 1;
    const unlocked = isMountainUnlocked(mtn.id, progressMap);
    if (passportFilter === 'unlocked') return unlocked;
    if (passportFilter === 'completed') return stamped;
    return true;
  });

  const filterTabs = [
    { id: 'all', label: `Semua (${summary.totalMountains})` },
    { id: 'unlocked', label: `Terbuka (${unlockedCount})` },
    { id: 'completed', label: `Selesai (${summary.conqueredCount})` },
  ];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.fullRoot, { backgroundColor: theme.bg, paddingTop: Math.max(insets.top, 20) + 8 }]}>
        <View style={[styles.bookHead, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <AvatarRenderer user={user} size={46} celebrate={summary.conqueredCount > 0} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: '900', color: isDark ? '#34D399' : COLORS.greenDark }}>BUKU KOLEKSI STEMPEL</Text>
            <Text style={{ fontSize: 16, fontWeight: '900', color: theme.text }}>
              Paspor Puncak ({summary.conqueredCount}/{summary.totalMountains})
            </Text>
            <Text style={{ fontSize: 11.5, fontWeight: '700', color: theme.muted }}>
              {summary.totalStars}/{summary.maxStars} ★ • {summary.unlockedRewards.length} Hadiah Avatar Terbuka
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Tutup Paspor Puncak"
            style={[styles.lightCloseBtn, { backgroundColor: theme.elevated }]}
          >
            <Ionicons name="close" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.passportFilterBar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.passportFilterScroll}>
            {filterTabs.map((tab) => {
              const isAct = passportFilter === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  activeOpacity={0.85}
                  onPress={() => setPassportFilter(tab.id)}
                  accessibilityRole="button"
                  accessibilityLabel={tab.label}
                  style={[
                    styles.passportFilterPill,
                    {
                      backgroundColor: isAct ? (isDark ? '#10B981' : '#065F46') : (isDark ? '#1E293B' : '#F1F5F9'),
                      borderColor: isAct ? (isDark ? '#34D399' : '#047857') : (isDark ? '#475569' : '#CBD5E1'),
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.passportFilterPillTxt,
                      { color: isAct ? (isDark ? '#022C22' : '#FFFFFF') : (isDark ? '#E2E8F0' : '#1E293B') },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={[styles.bookGrid, { paddingBottom: Math.max(insets.bottom, 20) + 24 }]}>
          {visibleMountains.length === 0 ? (
            <View style={[styles.passportEmptyCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: theme.text, textAlign: 'center' }}>
                Belum ada stempel pada filter ini
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '600', color: theme.muted, textAlign: 'center', marginTop: 4 }}>
                Taklukkan puncak gunung untuk mengoleksi stempel Paspor Puncak.
              </Text>
            </View>
          ) : visibleMountains.map((mtn) => {
            const entry = getMountainEntry(progressMap, mtn.id);
            const stamped = entry.stars >= 1;
            return (
              <View
                key={mtn.id}
                style={[
                  styles.stampSlot,
                  {
                    backgroundColor: stamped ? '#0F172A' : (isDark ? theme.card : '#F8FAFC'),
                    borderColor: stamped ? '#10B981' : theme.border,
                  },
                ]}
              >
                <View style={styles.slotImgWrap}>
                  <Image
                    source={MOUNTAIN_CARDS[mtn.cardImageKey]}
                    style={[styles.slotImg, !stamped && { opacity: 0.28 }]}
                    resizeMode="cover"
                  />
                  {!stamped && (
                    <Image source={MOUNTAIN_ICONS.icon_lock} style={styles.slotLock} resizeMode="contain" />
                  )}
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: stamped ? '#6EE7B7' : theme.muted }}>
                    {mtn.isSecret ? 'Lv.★' : `Lv.${mtn.level}`} • #{mtn.order}
                  </Text>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: stamped ? '#FDE68A' : theme.muted }}>
                    {formatElevation(mtn)}
                  </Text>
                </View>

                <Text style={{ fontSize: 12.5, fontWeight: '900', color: stamped ? '#FFFFFF' : theme.text }} numberOfLines={1}>
                  {mtn.name}
                </Text>
                <Text style={{ fontSize: 10.5, fontWeight: '600', color: stamped ? '#CBD5E1' : theme.muted }} numberOfLines={1}>
                  {mtn.country}
                </Text>

                {stamped ? (
                  <>
                    <View style={{ marginTop: 2 }}><MiniStars stars={entry.stars} /></View>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: '#A7F3D0' }}>
                      {formatConquestDate(entry.conqueredAt)}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                      <Image source={MOUNTAIN_ICONS.icon_chest} style={{ width: 14, height: 14 }} resizeMode="contain" />
                      <Text style={{ fontSize: 10, fontWeight: '800', color: '#FDE68A', flex: 1 }} numberOfLines={1}>
                        {mtn.unlockAvatarRewardName}
                      </Text>
                    </View>
                  </>
                ) : (
                  <Text style={{ fontSize: 10.5, fontWeight: '800', color: theme.muted, marginTop: 4 }}>
                    Belum Ditaklukkan
                  </Text>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.72)',
    justifyContent: 'center',
    padding: 16,
  },
  dialogSheet: {
    borderRadius: 22,
    borderWidth: 2,
    padding: 16,
    maxHeight: '86%',
  },
  dialogHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: 1.5,
  },
  storyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(16,185,129,0.16)',
    marginBottom: 4,
  },
  storyBadgeTxt: { fontSize: 10.5, fontWeight: '900', color: '#059669' },
  dialogTitle: { fontSize: 16, fontWeight: '900', lineHeight: 21 },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  skipBtnTxt: { fontSize: 11.5, fontWeight: '800' },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  bubbleCard: {
    flex: 1,
    padding: 11,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  speakerName: { fontSize: 11, fontWeight: '900', marginBottom: 3 },
  bubbleTxt: { fontSize: 13.5, fontWeight: '700', lineHeight: 19.5 },
  factBox: {
    padding: 11,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 4,
  },
  factEyebrow: { fontSize: 10.5, fontWeight: '900', color: '#059669' },
  factTxt: { fontSize: 12, fontWeight: '700', lineHeight: 17 },
  factSub: { fontSize: 11.5, fontWeight: '600', lineHeight: 16 },

  fullRoot: { flex: 1 },
  fullHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  goldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(245,158,11,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.55)',
  },
  goldPillTxt: { fontSize: 11.5, fontWeight: '900', color: '#FDE68A' },
  darkCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportCard: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(251,191,36,0.75)',
    backgroundColor: '#0F172A',
    padding: 18,
  },
  passportCardBg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%', opacity: 0.3 },
  passportScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.55)' },
  passportPortrait: {
    width: 116,
    height: 182,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(251,191,36,0.75)',
  },
  stampBox: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 15,
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: '#FBBF24',
    backgroundColor: 'rgba(15,23,42,0.85)',
    alignItems: 'center',
    minWidth: 148,
    maxWidth: 168,
  },
  stampEyebrow: { fontSize: 9.5, fontWeight: '900', color: '#FDE68A', letterSpacing: 1 },
  stampName: { fontSize: 14, fontWeight: '900', color: '#FFFFFF', textAlign: 'center', marginTop: 2 },
  stampMeta: { fontSize: 11, fontWeight: '800', color: '#A7F3D0', textAlign: 'center' },
  stampDate: { fontSize: 10.5, fontWeight: '700', color: '#CBD5E1', marginTop: 4 },
  passportFactBox: {
    width: '100%',
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  passportFactTxt: { fontSize: 12, fontWeight: '600', color: '#E2E8F0', lineHeight: 18 },
  passportChestBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 15,
    backgroundColor: 'rgba(245,158,11,0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(251,191,36,0.65)',
  },
  passportRewardThumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1.5,
    borderColor: 'rgba(251, 191, 36, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chestLabel: { fontSize: 10, fontWeight: '900', color: '#FDE68A' },
  chestName: { fontSize: 14, fontWeight: '900', color: '#FFFFFF' },

  bookHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1.5,
  },
  lightCloseBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportFilterBar: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  passportFilterScroll: {
    paddingHorizontal: 14,
    gap: 8,
  },
  passportFilterPill: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportFilterPillTxt: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  passportEmptyCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 14,
  },
  stampSlot: {
    width: '48.2%',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 9,
    gap: 4,
  },
  slotImgWrap: {
    width: '100%',
    height: 86,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  slotImg: { width: '100%', height: '100%' },
  slotLock: { position: 'absolute', width: 32, height: 32 },
});
