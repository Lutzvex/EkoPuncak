// LeagueBadgesSection — Compact Season League Standings (3 nearest peers) + Local PNG Badges & Passport Preview.
// Reuses existing AvatarRenderer, LeagueRankEmblem, BADGE_ASSETS, COSMETIC_ITEMS, and SectionHeader.

import React, { useMemo } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T } from '../../i18n/LiveTranslatorContext';
import { BADGE_ASSETS, COSMETIC_ITEMS } from '../../data/avatarCosmetics';
import { getCardShadow, hitSlop, radius, spacing, typography } from '../../theme/tokens';
import { compareLeaderboardEntries, resolveEntrySeasonXp } from '../../utils/syncLogic';
import AvatarRenderer, { getPreferredFirstName } from '../AvatarRenderer';
import LeagueRankEmblem from '../LeagueRankEmblem';
import AnimatedProgressBar from '../ui/AnimatedProgressBar';
import RollingNumber from '../ui/RollingNumber';
import SectionHeader from '../ui/SectionHeader';
import { triggerHaptic, useUiRuntime } from '../ui/uiRuntime';

function formatNumberId(n) {
  return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export default function LeagueBadgesSection({
  activeLeague,
  localizedLeagueName,
  nextLeagueName,
  leagueProgress,
  mySeasonXp = 0,
  seasonNum = 1,
  seasonDays = 0,
  nearbyStandings = [], // max 3 entries: { id, name, rank, seasonXp, isMe, userObj }
  completedQuestsToday = 0,
  totalDailyQuests = 4,
  unlockedCosmeticIds = [],
  cosmeticProgressById = {},
  conqueredMountains = 0,
  totalMountains = 27,
  onOpenLeague,
  onOpenChallenges,
  onOpenPassport,
  onOpenAvatarStudio,
}) {
  const { theme, isDark } = useUiRuntime();
  const cardShadow = getCardShadow(isDark);

  // Guard anti-downgrade & tie-break identik dengan LeaderboardScreen:
  // Jangan pernah biarkan 0 XP lokal menimpa XP cloud milik akun aktif.
  const { safeStandings, effectiveSeasonXp } = useMemo(() => {
    const rawList = Array.isArray(nearbyStandings) ? nearbyStandings.filter(Boolean) : [];
    const propSeasonXp = Math.max(0, Math.floor(Number(mySeasonXp) || 0));
    let bestMeSeasonXp = propSeasonXp;

    const normalized = rawList.map((row) => {
      const rowSeasonXp = Math.max(
        resolveEntrySeasonXp(row),
        Math.max(0, Math.floor(Number(row.cloudSeasonXp) || 0))
      );
      const rowTotalXp = Math.max(
        Math.max(0, Math.floor(Number(row.xp_total ?? row.xp) || 0)),
        Math.max(0, Math.floor(Number(row.cloudXp) || 0))
      );
      if (row.isMe) {
        const safeMeSeason = Math.max(rowSeasonXp, propSeasonXp);
        if (safeMeSeason > bestMeSeasonXp) bestMeSeasonXp = safeMeSeason;
        return {
          ...row,
          seasonXp: safeMeSeason,
          season_xp: safeMeSeason,
          xp: Math.max(rowTotalXp, safeMeSeason),
          xp_total: Math.max(rowTotalXp, safeMeSeason),
        };
      }
      return {
        ...row,
        seasonXp: rowSeasonXp,
        season_xp: rowSeasonXp,
        xp: rowTotalXp,
        xp_total: rowTotalXp,
      };
    });

    const sorted = normalized.slice().sort(compareLeaderboardEntries);
    const hasValidPrecomputedRanks =
      sorted.length > 0 &&
      sorted.every((r) => Number.isFinite(Number(r.rank)) && Number(r.rank) >= 1) &&
      sorted.every((r, idx) => idx === 0 || Number(r.rank) > Number(sorted[idx - 1].rank));

    const finalRows = hasValidPrecomputedRanks
      ? sorted
      : sorted.map((r, idx) => ({ ...r, rank: idx + 1 }));

    return {
      safeStandings: finalRows.slice(0, 3),
      effectiveSeasonXp: bestMeSeasonXp,
    };
  }, [nearbyStandings, mySeasonXp]);

  const unlockedSet = new Set(Array.isArray(unlockedCosmeticIds) ? unlockedCosmeticIds : []);
  const sortedBadges = COSMETIC_ITEMS.slice().sort((a, b) => {
    const aOn = unlockedSet.has(a.id) ? 1 : 0;
    const bOn = unlockedSet.has(b.id) ? 1 : 0;
    if (aOn !== bOn) return bOn - aOn;
    return (a.order || 0) - (b.order || 0);
  });

  const cardSurface = {
    backgroundColor: theme.surface,
    borderColor: theme.border,
    borderBottomColor: theme.cardLip,
  };

  return (
    <View style={styles.root}>
      {/* A. Season League & Nearest 3 Peers */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Klasemen Liga Musim"
          actionLabel="Buka Liga"
          onAction={onOpenLeague}
        />

        <View style={[styles.card, cardSurface, cardShadow]}>
          <Pressable
            onPress={() => {
              triggerHaptic('selection');
              onOpenLeague?.();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Liga ${localizedLeagueName}, buka klasemen lengkap`}
            style={({ pressed }) => [styles.leagueHeader, pressed && { opacity: 0.85 }]}
          >
            <LeagueRankEmblem tier={activeLeague.id} size={44} showGlow={false} animate={false} />
            <View style={styles.leagueInfoCol}>
              <View style={styles.leagueTitleRow}>
                <T noTranslate numberOfLines={1} style={[typography.h3, { color: theme.text, flexShrink: 1 }]}>
                  {localizedLeagueName}
                </T>
                <View style={[styles.seasonTag, { backgroundColor: theme.bgSoft, borderColor: theme.border }]}>
                  <T noTranslate style={[typography.tabularNums, styles.seasonTagTxt, { color: theme.textSecondary }]}>
                    {`S${seasonNum} · ${seasonDays}h`}
                  </T>
                </View>
              </View>
              <RollingNumber
                value={effectiveSeasonXp}
                suffix=" XP musim ini"
                delayMs={160}
                style={[typography.caption, styles.seasonXpTxt, { color: theme.forestText }]}
              />
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.muted} />
          </Pressable>

          <View style={styles.progressWrap}>
            <AnimatedProgressBar
              progress={leagueProgress?.progressPct ?? leagueProgress?.pct ?? 0}
              height={8}
              trackColor={theme.bgSoft}
              fillColor={theme.ctaPrimary}
            />
            <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.muted }]}>
              {leagueProgress?.isMaxTier || leagueProgress?.maxTier
                ? (leagueProgress?.maxTierLabel || 'Kasta Tertinggi Tercapai')
                : `${formatNumberId(leagueProgress?.remainingXp ?? leagueProgress?.remaining ?? 0)} XP lagi menuju ${nextLeagueName} (${leagueProgress?.progressPct ?? leagueProgress?.pct ?? 0}%)`}
            </T>
          </View>

          {/* Compact 3-Row Nearby Standings */}
          {safeStandings.length > 0 ? (
            <View style={[styles.standingsList, { borderTopColor: theme.borderSubtle }]}>
              {safeStandings.map((row) => (
                <View
                  key={`${row.id || row.rank}`}
                  style={[
                    styles.standingRow,
                    row.isMe && {
                      backgroundColor: theme.forestSoft,
                      borderColor: theme.ctaPrimary,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <T
                    noTranslate
                    style={[
                      typography.caption,
                      typography.tabularNums,
                      styles.rankNum,
                      { color: row.rank <= 3 ? theme.streakAccent : theme.muted },
                    ]}
                  >
                    {`#${row.rank}`}
                  </T>
                  <AvatarRenderer user={row.userObj || row} size={28} />
                  <T
                    noTranslate
                    numberOfLines={1}
                    style={[
                      typography.bodySmall,
                      styles.peerName,
                      { color: theme.text, fontWeight: row.isMe ? '800' : '600' },
                    ]}
                  >
                    {row.isMe
                      ? `${getPreferredFirstName(row.name, 'Kamu')} (Kamu)`
                      : getPreferredFirstName(row.name, 'Pendaki')}
                  </T>
                  <T
                    noTranslate
                    style={[
                      typography.caption,
                      typography.tabularNums,
                      styles.peerXp,
                      { color: row.isMe ? theme.forestInkSoft : theme.textSecondary },
                    ]}
                  >
                    {`${formatNumberId(row.seasonXp)} XP`}
                  </T>
                </View>
              ))}
            </View>
          ) : null}

          <View style={[styles.cardFooter, { borderTopColor: theme.borderSubtle }]}>
            <View style={styles.questSummaryRow}>
              <Ionicons name="checkmark-done-outline" size={15} color={theme.forestText} />
              <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.textSecondary }]}>
                {`${completedQuestsToday}/${totalDailyQuests} misi harian`}
              </T>
            </View>
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                onOpenChallenges?.();
              }}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Lihat Tantangan Harian dan Mingguan"
            >
              <T noTranslate style={[typography.caption, styles.linkTxt, { color: theme.forestText }]}>
                Lihat Tantangan
              </T>
            </Pressable>
          </View>
        </View>
      </View>

      {/* B. Koleksi Lencana & Paspor Pendakian */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Lencana & Paspor"
          actionLabel={`Paspor ${conqueredMountains}/${totalMountains}`}
          onAction={onOpenPassport}
        />

        <View style={[styles.badgeCard, cardSurface, cardShadow]}>
          <View style={styles.badgeTopMeta}>
            <T noTranslate style={[typography.caption, typography.tabularNums, { color: theme.textSecondary, fontWeight: '700' }]}>
              {`${unlockedSet.size}/${COSMETIC_ITEMS.length} Lencana Avatar Terbuka`}
            </T>
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                onOpenAvatarStudio?.();
              }}
              hitSlop={hitSlop.sm}
              accessibilityRole="button"
              accessibilityLabel="Buka Avatar Studio untuk pasang lencana"
            >
              <T noTranslate style={[typography.caption, styles.linkTxt, { color: theme.forestText }]}>
                Avatar Studio
              </T>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.badgeStrip}
          >
            {sortedBadges.slice(0, 12).map((item) => {
              const unlocked = unlockedSet.has(item.id);
              const prog = cosmeticProgressById?.[item.id];
              const badgeSource = BADGE_ASSETS[item.id];
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    triggerHaptic('selection');
                    onOpenAvatarStudio?.();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Lencana ${item.shortName}, ${unlocked ? 'terbuka' : 'terkunci'}`}
                  style={({ pressed }) => [
                    styles.badgeItem,
                    {
                      backgroundColor: unlocked
                        ? theme.forestSoft
                        : isDark
                          ? theme.surfaceElevated
                          : theme.bgSoft,
                      borderColor: unlocked ? theme.ctaPrimary : theme.border,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <View style={styles.badgeImgStage}>
                    {badgeSource ? (
                      <Image
                        source={badgeSource}
                        style={[styles.badgeImg, !unlocked && styles.badgeImgLocked]}
                        resizeMode="contain"
                      />
                    ) : (
                      <Ionicons
                        name={unlocked ? 'medal' : 'lock-closed-outline'}
                        size={26}
                        color={unlocked ? theme.streakFill : theme.muted}
                      />
                    )}
                    {!unlocked ? (
                      <View
                        style={[
                          styles.lockCorner,
                          { backgroundColor: theme.surface, borderColor: theme.border },
                        ]}
                      >
                        <Ionicons name="lock-closed" size={9} color={theme.muted} />
                      </View>
                    ) : null}
                  </View>

                  <T
                    noTranslate
                    numberOfLines={2}
                    style={[
                      styles.badgeName,
                      { color: unlocked ? theme.text : theme.muted },
                    ]}
                  >
                    {item.shortName}
                  </T>

                  <T
                    noTranslate
                    numberOfLines={1}
                    style={[
                      typography.tabularNums,
                      styles.badgePct,
                      { color: unlocked ? theme.forestInkSoft : theme.muted },
                    ]}
                  >
                    {unlocked ? 'Terbuka' : `${Number(prog?.pct) || 0}%`}
                  </T>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: spacing.base,
  },
  sectionBlock: {
    gap: spacing.sm,
  },
  card: {
    borderRadius: radius.checkInCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: spacing.base,
  },
  leagueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  leagueInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  leagueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  seasonTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.chip,
    borderWidth: 1,
    flexShrink: 0,
  },
  seasonTagTxt: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  seasonXpTxt: {
    fontWeight: '700',
    fontSize: 12.5,
  },
  progressWrap: {
    marginTop: spacing.md,
    gap: 6,
  },
  standingsList: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    gap: 7,
  },
  standingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.badge,
  },
  rankNum: {
    width: 28,
    fontWeight: '800',
    fontSize: 12,
  },
  peerName: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
  },
  peerXp: {
    fontWeight: '800',
    fontSize: 12,
    flexShrink: 0,
  },
  cardFooter: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  questSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkTxt: {
    fontWeight: '800',
  },
  badgeCard: {
    borderRadius: radius.checkInCard,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingVertical: 14,
    gap: 12,
  },
  badgeTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  badgeStrip: {
    paddingHorizontal: spacing.base,
    gap: 10,
  },
  badgeItem: {
    width: 94,
    borderRadius: radius.inner,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 4,
  },
  badgeImgStage: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeImg: {
    width: 46,
    height: 46,
  },
  badgeImgLocked: {
    opacity: 0.36,
  },
  lockCorner: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeName: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 28,
  },
  badgePct: {
    fontSize: 10,
    fontWeight: '800',
  },
});
