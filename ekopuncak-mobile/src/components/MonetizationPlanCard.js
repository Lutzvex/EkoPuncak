// Plan status badge, AI quota pill, and Profile/Settings subscription card.
// Includes Pro management actions and optional Android rewarded quota controls when server-enabled.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useMonetization } from '../context/MonetizationContext';
import { getTierBadgeMeta } from '../utils/monetizationHelpers';
import { hitSlop, MIN_TOUCH_TARGET, radius } from '../theme/tokens';

function resolveBadgeColors(tone, isDark, onDarkHero = false) {
  const darkMode = Boolean(isDark || onDarkHero);
  if (tone === 'pro') {
    return darkMode
      ? { bg: '#065F46', border: '#10B981', text: '#EEF4F1' }
      : { bg: '#064E3B', border: '#064E3B', text: '#FFFFFF' };
  }
  if (tone === 'partner') {
    return darkMode
      ? { bg: '#064E3B', border: '#059669', text: '#A7F3D0' }
      : { bg: '#E8F7F1', border: '#6EE7B7', text: '#065F46' };
  }
  if (tone === 'teacher') {
    return darkMode
      ? { bg: '#451A03', border: '#B45309', text: '#FDE68A' }
      : { bg: '#FEF3C7', border: '#FCD34D', text: '#78350F' };
  }
  if (tone === 'exhausted') {
    return darkMode
      ? { bg: '#450A0A', border: '#DC2626', text: '#FECACA' }
      : { bg: '#FEF2F2', border: '#FACACA', text: '#991B1B' };
  }
  if (tone === 'info') {
    return darkMode
      ? { bg: '#0C2A3B', border: '#38BDF8', text: '#BAE6FD' }
      : { bg: '#EEF7FC', border: '#0284C7', text: '#075985' };
  }
  return darkMode
    ? { bg: '#1C2B26', border: '#31473F', text: '#B8C7C0' }
    : { bg: '#E8F0EC', border: '#C3D0CA', text: '#3F524B' };
}

export function TierBadgePill({
  status = null,
  compact = false,
  includeFree = false,
  onDarkHero = false,
}) {
  const { isDark } = useTheme();
  const meta = useMemo(() => getTierBadgeMeta(status), [status]);

  if (!status) return null;
  if (meta.tier === 'free' && !includeFree) return null;

  const palette = resolveBadgeColors(meta.tone, isDark, onDarkHero);
  const label = compact ? meta.shortLabel : meta.label;

  return (
    <View
      style={[
        styles.tierBadge,
        compact ? styles.tierBadgeCompact : null,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.tierBadgeTxt,
          compact ? styles.tierBadgeTxtCompact : null,
          { color: palette.text },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function AiQuotaPill({ feature = 'ekotutor' }) {
  const { isDark } = useTheme();
  const {
    authenticated,
    status,
    examGuardActive,
    getQuotaPill,
    openQuotaModalFromPill,
  } = useMonetization();

  const pill = getQuotaPill(feature);
  if (!authenticated || !status || !pill || !pill.visible) return null;

  const palette = resolveBadgeColors(pill.tone, isDark, false);
  const isFreeInteractive =
    status.effectiveTier === 'free' &&
    status.pricing?.proPaywallEnabled !== false &&
    !examGuardActive;
  const isPartnerExhaustedInteractive =
    status.effectiveTier === 'school_partner' &&
    pill.isExhausted &&
    !examGuardActive;
  const interactive = isFreeInteractive || isPartnerExhaustedInteractive;

  if (interactive) {
    return (
      <Pressable
        onPress={() => openQuotaModalFromPill(feature)}
        hitSlop={hitSlop.default}
        accessibilityRole="button"
        accessibilityLabel={pill.ariaLabel}
        style={({ pressed }) => [
          styles.quotaPill,
          {
            backgroundColor: palette.bg,
            borderColor: palette.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Text numberOfLines={1} style={[styles.quotaPillTxt, { color: palette.text }]}>
          {pill.text}
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={pill.ariaLabel}
      style={[
        styles.quotaPill,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <Text numberOfLines={1} style={[styles.quotaPillTxt, { color: palette.text }]}>
        {pill.text}
      </Text>
    </View>
  );
}

export default function MonetizationPlanCard({ compact = false }) {
  const { isDark } = useTheme();
  const {
    authenticated,
    loading,
    loaded,
    status,
    error,
    examGuardActive,
    tierBadgeMeta,
    showProPromo,
    isSyncingSubscription,
    isRewardedLoading,
    rewardNotice,
    pendingRewardClaim,
    getRewardOffer,
    watchRewardedAdForReward,
    retryPendingRewardClaim,
    getQuotaPill,
    refreshStatus,
    syncSubscriptionWithBackend,
    openManageSubscription,
    openProInfoModal,
  } = useMonetization();

  const [syncFeedback, setSyncFeedback] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const surface = isDark ? '#14201C' : '#FFFFFF';
  const soft = isDark ? '#1C2B26' : '#F3F7F4';
  const border = isDark ? '#23342E' : '#DDE5E1';
  const borderStrong = isDark ? '#31473F' : '#C3D0CA';
  const textInk = isDark ? '#EEF4F1' : '#0F1B17';
  const textSecondary = isDark ? '#B8C7C0' : '#3F524B';
  const textMuted = isDark ? '#8BA097' : '#576B63';
  const partnerColors = resolveBadgeColors('partner', isDark, false);
  const exhaustedColors = resolveBadgeColors('exhausted', isDark, false);
  const infoColors = resolveBadgeColors('info', isDark, false);

  const handleSyncPress = async () => {
    setSyncFeedback(null);
    const res = await syncSubscriptionWithBackend();
    if (!isMountedRef.current) return;
    if (res && res.ok) {
      setSyncFeedback('Status langganan sudah disinkronkan dengan server.');
    } else {
      setSyncFeedback('Belum dapat menyinkronkan status saat ini. Coba beberapa saat lagi.');
    }
  };

  if (!authenticated && !loading && !error) return null;

  // Loading state
  if (!loaded && loading) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: surface,
            borderColor: border,
          },
        ]}
      >
        <Text style={[styles.cardTitle, { color: textInk }]}>Status Paket &amp; Kuota AI</Text>
        <Text style={[styles.cardDesc, { color: textSecondary }]}>
          Memuat informasi paket akun dan kuota AI harian...
        </Text>
      </View>
    );
  }

  // Error / unavailable state with explicit retry control
  if (!status) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: surface,
            borderColor: border,
          },
        ]}
      >
        <Text style={[styles.cardTitle, { color: textInk }]}>Status Paket &amp; Kuota AI</Text>
        <Text style={[styles.cardDesc, { color: textSecondary }]}>
          Status paket belum dapat dimuat dari server. Kamu tetap bisa melanjutkan belajar seperti
          biasa.
        </Text>
        <Pressable
          onPress={() => refreshStatus({ force: true })}
          accessibilityRole="button"
          accessibilityLabel="Muat ulang status paket dan kuota AI"
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: soft,
              borderColor: borderStrong,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Ionicons name="refresh-outline" size={16} color={textInk} />
          <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>Muat Ulang</Text>
        </Pressable>
      </View>
    );
  }

  const ekoPill = getQuotaPill('ekotutor');
  const solPill = getQuotaPill('soluna');
  const showQuotas = Boolean(status.quotas?.enforcementEnabled);
  const showResetNote =
    status.effectiveTier === 'free' || status.effectiveTier === 'school_partner';
  const isProTier = status.effectiveTier === 'pro';
  const isTeacherTier = status.effectiveTier === 'teacher';

  // Only expose real server-backed AI quota rewards (ekotutor_quota & soluna_quota).
  // Strictly hidden when ads_enabled_android === false, pro, teacher, or Exam Guard active.
  const ekoRewardOffer = getRewardOffer('ekotutor_quota');
  const solRewardOffer = getRewardOffer('soluna_quota');
  const hasVoluntaryReward = Boolean(
    !examGuardActive &&
      !isProTier &&
      !isTeacherTier &&
      (ekoRewardOffer.allowed ||
        solRewardOffer.allowed ||
        Boolean(pendingRewardClaim) ||
        Boolean(rewardNotice))
  );

  const rewardNoticeColors =
    rewardNotice?.type === 'success'
      ? partnerColors
      : rewardNotice?.type === 'error'
        ? exhaustedColors
        : infoColors;

  const formatMetricValue = (p) => {
    if (p.isUnlimited) return 'Tanpa batas harian';
    if (p.bonus > 0) return `${p.remaining}/${p.totalLimit} tersisa (+${p.bonus} bonus)`;
    return `${p.remaining}/${p.totalLimit} tersisa`;
  };

  return (
    <View
      style={[
        styles.card,
        compact ? styles.cardCompact : null,
        {
          backgroundColor: surface,
          borderColor: border,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={[styles.cardTitle, { color: textInk }]}>Status Paket &amp; Kuota AI</Text>
          <Text style={[styles.cardDesc, { color: textSecondary }]}>
            {tierBadgeMeta.summary}
          </Text>
        </View>
        <TierBadgePill status={status} includeFree compact={false} />
      </View>

      {status.effectiveTier === 'school_partner' && status.partnerSchool ? (
        <View
          style={[
            styles.partnerBox,
            {
              backgroundColor: partnerColors.bg,
              borderColor: partnerColors.border,
            },
          ]}
        >
          <Text style={[styles.partnerTitle, { color: partnerColors.text }]}>
            {status.partnerSchool.city
              ? `Mitra Terverifikasi: ${status.partnerSchool.name}, ${status.partnerSchool.city}`
              : `Mitra Terverifikasi: ${status.partnerSchool.name}`}
          </Text>
          <Text style={[styles.partnerDesc, { color: partnerColors.text }]}>
            {status.partnerSchool.className
              ? `Aktif melalui kelas ${status.partnerSchool.className}. Akses fitur premium gratis berlaku selama kamu terdaftar di kelas mitra.`
              : 'Akses fitur premium gratis aktif otomatis untuk akun mitra sekolah.'}
          </Text>
        </View>
      ) : null}

      {showQuotas ? (
        <View style={styles.quotaGrid}>
          <View style={[styles.metricBox, { backgroundColor: soft, borderColor: border }]}>
            <Text style={[styles.metricLabel, { color: textMuted }]}>EkoTutor AI (Harian)</Text>
            <Text
              style={[
                styles.metricValue,
                { color: ekoPill.isExhausted ? exhaustedColors.text : textInk },
              ]}
            >
              {formatMetricValue(ekoPill)}
            </Text>
          </View>

          <View style={[styles.metricBox, { backgroundColor: soft, borderColor: border }]}>
            <Text style={[styles.metricLabel, { color: textMuted }]}>Soluna 3D (Harian)</Text>
            <Text
              style={[
                styles.metricValue,
                { color: solPill.isExhausted ? exhaustedColors.text : textInk },
              ]}
            >
              {formatMetricValue(solPill)}
            </Text>
          </View>
        </View>
      ) : null}

      {showResetNote ? (
        <Text style={[styles.resetNote, { color: textMuted }]}>
          Kuota harian terisi ulang otomatis pukul 00:00 WIB.
        </Text>
      ) : null}

      {/* Tahap 3B Optional Voluntary Rewarded Ads Section (100% hidden when ads_enabled_android=false) */}
      {hasVoluntaryReward ? (
        <View style={[styles.rewardSection, { borderTopColor: border }]}>
          <Text style={[styles.rewardTitle, { color: textInk }]}>Bonus Harian Sukarela</Text>
          <Text style={[styles.rewardSubtitle, { color: textSecondary }]}>
            Tonton video singkat opsional untuk menambah kuota AI harianmu.
          </Text>

          {rewardNotice ? (
            <View
              accessible
              accessibilityRole="alert"
              style={[
                styles.rewardNoticeBox,
                {
                  backgroundColor: rewardNoticeColors.bg,
                  borderColor: rewardNoticeColors.border,
                },
              ]}
            >
              <Text style={[styles.rewardNoticeTxt, { color: rewardNoticeColors.text }]}>
                {rewardNotice.message}
              </Text>
            </View>
          ) : null}

          {pendingRewardClaim ? (
            <Pressable
              disabled={isRewardedLoading}
              onPress={() => retryPendingRewardClaim()}
              accessibilityRole="button"
              accessibilityLabel="Coba klaim lagi bonus iklan harian"
              accessibilityState={{ disabled: isRewardedLoading, busy: isRewardedLoading }}
              style={({ pressed }) => [
                styles.secondaryBtn,
                {
                  backgroundColor: soft,
                  borderColor: borderStrong,
                  opacity: isRewardedLoading ? 0.65 : pressed ? 0.8 : 1,
                },
              ]}
            >
              {isRewardedLoading ? (
                <ActivityIndicator size="small" color={textInk} />
              ) : (
                <Ionicons name="refresh-outline" size={16} color={textInk} />
              )}
              <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>
                {isRewardedLoading ? 'Mencairkan bonus...' : 'Coba Klaim Lagi'}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.rewardBtnList}>
              {ekoRewardOffer.allowed ? (
                <Pressable
                  disabled={isRewardedLoading}
                  onPress={() => watchRewardedAdForReward('ekotutor_quota')}
                  accessibilityRole="button"
                  accessibilityLabel={`Tonton iklan untuk tambah ${ekoRewardOffer.amount} pesan EkoTutor. Tersisa ${ekoRewardOffer.remainingClaimsToday} dari ${ekoRewardOffer.maxPerDay} hari ini`}
                  accessibilityState={{ disabled: isRewardedLoading, busy: isRewardedLoading }}
                  style={({ pressed }) => [
                    styles.rewardRowBtn,
                    {
                      backgroundColor: soft,
                      borderColor: borderStrong,
                      opacity: isRewardedLoading ? 0.65 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.rewardRowLeft}>
                    {isRewardedLoading ? (
                      <ActivityIndicator size="small" color={textInk} />
                    ) : (
                      <Ionicons name="play-circle-outline" size={18} color={textInk} />
                    )}
                    <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>
                      {isRewardedLoading
                        ? 'Menyiapkan iklan...'
                        : `+${ekoRewardOffer.amount} Pesan EkoTutor`}
                    </Text>
                  </View>
                  <Text style={[styles.rewardCounter, { color: textMuted }]}>
                    {`${ekoRewardOffer.remainingClaimsToday}/${ekoRewardOffer.maxPerDay}`}
                  </Text>
                </Pressable>
              ) : null}

              {solRewardOffer.allowed ? (
                <Pressable
                  disabled={isRewardedLoading}
                  onPress={() => watchRewardedAdForReward('soluna_quota')}
                  accessibilityRole="button"
                  accessibilityLabel={`Tonton iklan untuk tambah ${solRewardOffer.amount} sesi Soluna 3D. Tersisa ${solRewardOffer.remainingClaimsToday} dari ${solRewardOffer.maxPerDay} hari ini`}
                  accessibilityState={{ disabled: isRewardedLoading, busy: isRewardedLoading }}
                  style={({ pressed }) => [
                    styles.rewardRowBtn,
                    {
                      backgroundColor: soft,
                      borderColor: borderStrong,
                      opacity: isRewardedLoading ? 0.65 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={styles.rewardRowLeft}>
                    {isRewardedLoading ? (
                      <ActivityIndicator size="small" color={textInk} />
                    ) : (
                      <Ionicons name="play-circle-outline" size={18} color={textInk} />
                    )}
                    <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>
                      {isRewardedLoading
                        ? 'Menyiapkan iklan...'
                        : `+${solRewardOffer.amount} Sesi Soluna 3D`}
                    </Text>
                  </View>
                  <Text style={[styles.rewardCounter, { color: textMuted }]}>
                    {`${solRewardOffer.remainingClaimsToday}/${solRewardOffer.maxPerDay}`}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
      ) : null}

      {/* Calm subscription management & manual sync actions ONLY for active Pro tier */}
      {isProTier ? (
        <View style={styles.proActionsWrap}>
          <View style={styles.proActionsRow}>
            <Pressable
              onPress={openManageSubscription}
              accessibilityRole="button"
              accessibilityLabel="Kelola langganan EkoPuncak Pro di Google Play"
              style={({ pressed }) => [
                styles.secondaryBtn,
                styles.proActionBtn,
                {
                  backgroundColor: soft,
                  borderColor: borderStrong,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Ionicons name="open-outline" size={16} color={textInk} />
              <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>Kelola Langganan</Text>
            </Pressable>

            <Pressable
              disabled={isSyncingSubscription}
              onPress={handleSyncPress}
              accessibilityRole="button"
              accessibilityLabel="Sinkronkan status langganan EkoPuncak Pro"
              accessibilityState={{ disabled: isSyncingSubscription, busy: isSyncingSubscription }}
              style={({ pressed }) => [
                styles.secondaryBtn,
                styles.proActionBtn,
                {
                  backgroundColor: soft,
                  borderColor: borderStrong,
                  opacity: isSyncingSubscription ? 0.65 : pressed ? 0.8 : 1,
                },
              ]}
            >
              {isSyncingSubscription ? (
                <ActivityIndicator size="small" color={textInk} />
              ) : (
                <Ionicons name="sync-outline" size={16} color={textInk} />
              )}
              <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>
                {isSyncingSubscription ? 'Menyinkronkan...' : 'Sinkronkan Status'}
              </Text>
            </Pressable>
          </View>

          {syncFeedback ? (
            <Text style={[styles.resetNote, { color: textSecondary }]}>{syncFeedback}</Text>
          ) : null}
        </View>
      ) : null}

      {/* Quiet secondary button ONLY for free users when paywall enabled & Exam Guard inactive.
          Zero upgrade/buy/paywall controls for school_partner (SMAN 24 Bandung) and teacher. */}
      {showProPromo ? (
        <Pressable
          onPress={openProInfoModal}
          accessibilityRole="button"
          accessibilityLabel="Lihat informasi EkoPuncak Pro"
          style={({ pressed }) => [
            styles.secondaryBtn,
            {
              backgroundColor: soft,
              borderColor: borderStrong,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[styles.secondaryBtnTxt, { color: textInk }]}>Lihat EkoPuncak Pro</Text>
          <Ionicons name="chevron-forward" size={16} color={textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tierBadge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    maxWidth: '100%',
  },
  tierBadgeCompact: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  tierBadgeTxt: {
    fontSize: 11.5,
    lineHeight: 15,
    fontWeight: '800',
  },
  tierBadgeTxtCompact: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  quotaPill: {
    minHeight: 34,
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  quotaPillTxt: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  card: {
    borderRadius: radius.card || 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardCompact: {
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  cardHeaderLeft: {
    flex: 1,
    minWidth: 160,
    gap: 4,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '800',
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  partnerBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  partnerTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  partnerDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '500',
  },
  quotaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricBox: {
    flexGrow: 1,
    flexBasis: 130,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  metricLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  metricValue: {
    fontSize: 13.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  resetNote: {
    fontSize: 12,
    fontWeight: '500',
  },
  rewardSection: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  rewardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  rewardSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  rewardNoticeBox: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  rewardNoticeTxt: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  rewardBtnList: {
    gap: 8,
  },
  rewardRowBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rewardRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  rewardCounter: {
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  proActionsWrap: {
    gap: 8,
  },
  proActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  proActionBtn: {
    flexGrow: 1,
    flexBasis: 140,
  },
  secondaryBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnTxt: {
    fontSize: 13.5,
    fontWeight: '800',
  },
});
