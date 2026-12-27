// Single-modal dialog for AI quota limits, Android Pro paywall, and voluntary rewarded ads.
// Switches between 'quota' and 'pro_info' inside one <Modal> so two Android modals never stack.
// Uses useSafeAreaInsets() from react-native-safe-area-context instead of RN SafeAreaView.

import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useMonetization } from '../context/MonetizationContext';
import { DEFAULT_PRICING } from '../utils/monetizationHelpers';
import { buildDisplayPlans } from '../utils/revenuecatHelpers';
import { MIN_TOUCH_TARGET, radius } from '../theme/tokens';

function getModalPalette(isDark) {
  if (isDark) {
    return {
      scrim: 'rgba(4, 10, 8, 0.72)',
      surface: '#14201C',
      soft: '#1C2B26',
      border: '#23342E',
      borderStrong: '#31473F',
      text: '#EEF4F1',
      secondary: '#B8C7C0',
      muted: '#8BA097',
      primaryBg: '#34D399',
      primaryText: '#04261B',
      secondaryBg: '#1C2B26',
      secondaryText: '#EEF4F1',
      partnerBg: '#064E3B',
      partnerBorder: '#059669',
      partnerText: '#A7F3D0',
      selectedBg: '#102C22',
      selectedBorder: '#34D399',
      disabledBg: '#1C2B26',
      disabledBorder: '#31473F',
      disabledText: '#8BA097',
      infoBg: '#0C2A3B',
      infoBorder: '#38BDF8',
      infoText: '#BAE6FD',
      errorBg: '#450A0A',
      errorBorder: '#F87171',
      errorText: '#FECACA',
    };
  }
  return {
    scrim: 'rgba(15, 27, 23, 0.56)',
    surface: '#FFFFFF',
    soft: '#F3F7F4',
    border: '#DDE5E1',
    borderStrong: '#C3D0CA',
    text: '#0F1B17',
    secondary: '#3F524B',
    muted: '#576B63',
    primaryBg: '#047857',
    primaryText: '#FFFFFF',
    secondaryBg: '#FFFFFF',
    secondaryText: '#0F1B17',
    partnerBg: '#E8F7F1',
    partnerBorder: '#6EE7B7',
    partnerText: '#065F46',
    selectedBg: '#E8F7F1',
    selectedBorder: '#047857',
    disabledBg: '#E8F0EC',
    disabledBorder: '#C3D0CA',
    disabledText: '#3F524B',
    infoBg: '#EEF7FC',
    infoBorder: '#0284C7',
    infoText: '#075985',
    errorBg: '#FEF2F2',
    errorBorder: '#DC2626',
    errorText: '#991B1B',
  };
}

const PRO_BENEFITS = [
  'EkoTutor AI teks dan suara tanpa batas harian.',
  'Soluna Tutor AI 3D tanpa batas sesi harian.',
  'Bebas iklan sepenuhnya saat belajar di aplikasi Android.',
  'Status Pro sinkron otomatis di Web, Desktop, dan Android pada akun yang sama.',
];

export default function MonetizationModals() {
  const { isDark, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    activeModal,
    examGuardActive,
    status,
    quotaExceededInfo,
    selectedPlan,
    setSelectedPlan,
    offeringsLoading,
    offeringsError,
    reloadOfferings,
    packages,
    isRevenueCatAvailable,
    isPurchasing,
    isRestoring,
    purchaseNotice,
    clearPurchaseNotice,
    purchasePlan,
    restorePurchases,
    openManageSubscription,
    isRewardedLoading,
    rewardNotice,
    clearRewardNotice,
    pendingRewardClaim,
    getRewardOffer,
    watchRewardedAdForReward,
    retryPendingRewardClaim,
    openProInfoModal,
    closeModals,
  } = useMonetization();

  const colors = useMemo(() => getModalPalette(Boolean(isDark)), [isDark]);

  const isVisible = Boolean(activeModal && !examGuardActive);
  const isProMode = activeModal === 'pro_info';
  const pricing = status?.pricing || DEFAULT_PRICING;
  const displayPlans = useMemo(
    () => buildDisplayPlans({ pricing, packages }),
    [pricing, packages]
  );

  const isBusy = Boolean(isPurchasing || isRestoring || isRewardedLoading);
  const isModalLocked = Boolean(isPurchasing || isRewardedLoading);
  const isProActive = Boolean(status?.isPro);
  const activePlanKey = selectedPlan === 'monthly' ? 'monthly' : 'annual';
  const activePlanModel = displayPlans[activePlanKey];

  const isPartnerQuota = quotaExceededInfo?.effectiveTier === 'school_partner';
  const quotaFeature = quotaExceededInfo?.feature === 'soluna' ? 'soluna' : 'ekotutor';
  const featureRewardType = quotaFeature === 'soluna' ? 'soluna_quota' : 'ekotutor_quota';
  const rewardOffer = getRewardOffer(featureRewardType);
  const hasPendingForFeature = Boolean(
    pendingRewardClaim && pendingRewardClaim.rewardType === featureRewardType
  );
  const rewardGrantedNow = Boolean(rewardNotice && rewardNotice.rewardGranted === true);
  const showRewardedSlot = Boolean(
    !isProMode &&
      !examGuardActive &&
      (rewardOffer.allowed || hasPendingForFeature || Boolean(rewardNotice))
  );

  const liveFeatureQuota = status?.quotas?.[quotaFeature] || null;
  const displayUsedCount = liveFeatureQuota
    ? liveFeatureQuota.used
    : quotaExceededInfo?.used || 0;
  const displayTotalLimit = liveFeatureQuota && liveFeatureQuota.totalLimit !== null
    ? liveFeatureQuota.totalLimit
    : quotaExceededInfo?.totalLimit || 0;
  const displayBonusCount = liveFeatureQuota
    ? liveFeatureQuota.bonus
    : quotaExceededInfo?.bonus || 0;

  const rewardButtonLabel =
    quotaFeature === 'soluna'
      ? `Tonton Iklan (+${rewardOffer.amount || 1} Sesi Soluna)`
      : `Tonton Iklan (+${rewardOffer.amount || 3} Pesan EkoTutor)`;

  const handleRequestClose = () => {
    if (isModalLocked) return;
    closeModals();
  };

  const getNoticeStyle = (type) => {
    if (type === 'success') {
      return {
        bg: colors.partnerBg,
        border: colors.partnerBorder,
        text: colors.partnerText,
        icon: 'checkmark-circle',
      };
    }
    if (type === 'error') {
      return {
        bg: colors.errorBg,
        border: colors.errorBorder,
        text: colors.errorText,
        icon: 'alert-circle',
      };
    }
    return {
      bg: colors.infoBg,
      border: colors.infoBorder,
      text: colors.infoText,
      icon: 'information-circle',
    };
  };

  const visibleProNotice =
    purchaseNotice ||
    (isProMode && isRevenueCatAvailable && offeringsError && !offeringsLoading
      ? { type: 'info', message: offeringsError }
      : null);
  const proNoticeVisual = visibleProNotice ? getNoticeStyle(visibleProNotice.type) : null;
  const rewardNoticeVisual = rewardNotice ? getNoticeStyle(rewardNotice.type) : null;

  const padTop = Math.max(insets.top, 16);
  const padBottom = Math.max(insets.bottom, 16);

  const planList = [displayPlans.annual, displayPlans.monthly];

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType={reduceMotion ? 'none' : 'fade'}
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: colors.scrim,
            paddingTop: padTop,
            paddingBottom: padBottom,
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          disabled={isModalLocked}
          onPress={handleRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup jendela informasi"
        />

        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderStrong,
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerTextCol}>
              <Text style={[styles.title, { color: colors.text }]}>
                {isProMode
                  ? 'EkoPuncak Pro'
                  : rewardGrantedNow
                    ? 'Bonus Kuota Aktif'
                    : quotaExceededInfo?.title || 'Kuota Harian AI Habis'}
              </Text>
              <Text style={[styles.subtitle, { color: colors.secondary }]}>
                {isProMode
                  ? 'Akses EkoTutor AI dan Soluna 3D tanpa batas harian di seluruh perangkat.'
                  : rewardGrantedNow
                    ? 'Tambahan kuota harianmu sudah masuk dan siap dipakai belajar.'
                    : isPartnerQuota
                      ? 'Pemakaian wajar harian (FUP) mitra sekolah.'
                      : 'Kuota harian terisi ulang otomatis pukul 00:00 WIB.'}
              </Text>
            </View>

            <Pressable
              onPress={handleRequestClose}
              disabled={isModalLocked}
              accessibilityRole="button"
              accessibilityLabel="Tutup dialog"
              accessibilityState={{ disabled: isModalLocked }}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: colors.soft,
                  borderColor: colors.border,
                  opacity: isModalLocked ? 0.45 : pressed ? 0.78 : 1,
                },
              ]}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>

          {/* Scrollable Body (safe for small Android screens and large font scaling) */}
          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {isProMode ? (
              <>
                {displayPlans.promoActive ? (
                  <View
                    style={[
                      styles.promoPill,
                      {
                        backgroundColor: colors.partnerBg,
                        borderColor: colors.partnerBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.promoPillTxt, { color: colors.partnerText }]}>
                      {displayPlans.promoLabel}
                    </Text>
                  </View>
                ) : null}

                {/* Inline calm notice banner for purchase / pending / restore / offerings errors */}
                {visibleProNotice && proNoticeVisual ? (
                  <View
                    accessible
                    accessibilityRole="alert"
                    style={[
                      styles.noticeBox,
                      {
                        backgroundColor: proNoticeVisual.bg,
                        borderColor: proNoticeVisual.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={proNoticeVisual.icon}
                      size={18}
                      color={proNoticeVisual.text}
                      style={styles.noticeIcon}
                    />
                    <Text style={[styles.noticeTxt, { color: proNoticeVisual.text }]}>
                      {visibleProNotice.message}
                    </Text>
                    {purchaseNotice && !isBusy ? (
                      <Pressable
                        onPress={clearPurchaseNotice}
                        accessibilityRole="button"
                        accessibilityLabel="Tutup pemberitahuan"
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        style={styles.noticeDismiss}
                      >
                        <Ionicons name="close" size={16} color={proNoticeVisual.text} />
                      </Pressable>
                    ) : null}
                  </View>
                ) : null}

                {/* 2 Selectable Plans: Tahunan & Bulanan (Google Play priceString priority + server fallback) */}
                <View style={styles.priceGrid} accessibilityRole="radiogroup">
                  {planList.map((plan) => {
                    const isSelected = activePlanKey === plan.key;
                    return (
                      <Pressable
                        key={plan.key}
                        disabled={isBusy}
                        onPress={() => setSelectedPlan(plan.key)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected, disabled: isBusy }}
                        accessibilityLabel={`${plan.label}, ${plan.displayPrice}${plan.unitSuffix}. ${plan.billingHint}`}
                        style={({ pressed }) => [
                          styles.priceCard,
                          {
                            backgroundColor: isSelected ? colors.selectedBg : colors.soft,
                            borderColor: isSelected ? colors.selectedBorder : colors.borderStrong,
                            borderWidth: isSelected ? 2 : 1,
                            padding: isSelected ? 12 : 13,
                            opacity: pressed && !isBusy ? 0.88 : 1,
                          },
                        ]}
                      >
                        <View style={styles.priceCardTopRow}>
                          <Text
                            style={[
                              styles.pricePeriod,
                              { color: isSelected ? colors.partnerText : colors.secondary },
                            ]}
                          >
                            {plan.label}
                          </Text>
                          <Ionicons
                            name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                            size={18}
                            color={isSelected ? colors.selectedBorder : colors.muted}
                          />
                        </View>

                        {plan.discountBadge ? (
                          <View
                            style={[
                              styles.discountChip,
                              {
                                backgroundColor: colors.partnerBg,
                                borderColor: colors.partnerBorder,
                              },
                            ]}
                          >
                            <Text style={[styles.discountChipTxt, { color: colors.partnerText }]}>
                              {`Hemat ${plan.discountBadge}`}
                            </Text>
                          </View>
                        ) : null}

                        {plan.showStrikePrice && plan.strikePriceText ? (
                          <Text style={[styles.priceStrike, { color: colors.muted }]}>
                            {plan.strikePriceText}
                          </Text>
                        ) : null}

                        <Text style={[styles.priceActive, { color: colors.text }]}>
                          {plan.displayPrice}
                          <Text style={[styles.priceUnit, { color: colors.secondary }]}>
                            {plan.unitSuffix}
                          </Text>
                        </Text>

                        <Text style={[styles.priceHint, { color: colors.muted }]}>
                          {plan.billingHint}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.benefitList}>
                  {PRO_BENEFITS.map((item) => (
                    <View key={item} style={styles.benefitRow}>
                      <Ionicons
                        name="checkmark-circle"
                        size={17}
                        color={colors.partnerText}
                        style={styles.benefitIcon}
                      />
                      <Text style={[styles.benefitTxt, { color: colors.secondary }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>

                <View
                  style={[
                    styles.infoBox,
                    {
                      backgroundColor: colors.soft,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.infoBoxTxt, { color: colors.secondary }]}>
                    EkoPuncak Pro tidak menambah EXP dan tidak melompati peringkat Liga. Semua
                    progres belajar tetap ditentukan oleh latihanmu sendiri.
                  </Text>
                </View>

                <Text style={[styles.legalNote, { color: colors.muted }]}>
                  Langganan diperpanjang otomatis sesuai periode yang dipilih (bulanan atau tahunan)
                  melalui akun Google Play dan dapat dibatalkan kapan saja melalui Google Play Store.
                </Text>
              </>
            ) : (
              <>
                <Text style={[styles.bodyCopy, { color: colors.secondary }]}>
                  {rewardGrantedNow
                    ? 'Kuota harianmu sudah bertambah. Kamu bisa langsung melanjutkan sesi belajar.'
                    : quotaExceededInfo?.message ||
                      'Kuota harian AI kamu sudah tercapai. Kuota akan terisi ulang otomatis pukul 00:00 WIB.'}
                </Text>

                <View
                  style={[
                    styles.detailCard,
                    {
                      backgroundColor: colors.soft,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailKey, { color: colors.muted }]}>Fitur</Text>
                    <Text style={[styles.detailVal, { color: colors.text }]}>
                      {quotaExceededInfo?.featureLabel || 'EkoTutor AI'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailKey, { color: colors.muted }]}>
                      Pemakaian Hari Ini
                    </Text>
                    <Text style={[styles.detailVal, { color: colors.text }]}>
                      {displayTotalLimit > 0
                        ? displayBonusCount > 0
                          ? `${displayUsedCount}/${displayTotalLimit} (+${displayBonusCount} bonus)`
                          : `${displayUsedCount}/${displayTotalLimit}`
                        : 'Tercapai'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailKey, { color: colors.muted }]}>Reset Otomatis</Text>
                    <Text style={[styles.detailVal, { color: colors.text }]}>00:00 WIB</Text>
                  </View>
                </View>

                {isPartnerQuota ? (
                  <View
                    style={[
                      styles.partnerBox,
                      {
                        backgroundColor: colors.partnerBg,
                        borderColor: colors.partnerBorder,
                      },
                    ]}
                  >
                    <Text style={[styles.partnerBoxTitle, { color: colors.partnerText }]}>
                      {quotaExceededInfo?.partnerSchoolName
                        ? `Kemitraan ${quotaExceededInfo.partnerSchoolName}`
                        : 'Kemitraan Sekolah Aktif'}
                    </Text>
                    <Text style={[styles.partnerBoxDesc, { color: colors.partnerText }]}>
                      Akses fitur premium gratis tetap aktif untuk akunmu. Batas pemakaian wajar
                      harian (FUP) akan terisi ulang otomatis pukul 00:00 WIB.
                    </Text>
                  </View>
                ) : null}

                {/* Tahap 3B Voluntary Rewarded Ad Slot (strictly hidden when ads_enabled_android=false, pro, teacher, or Exam Guard) */}
                {showRewardedSlot ? (
                  <View style={styles.rewardSection}>
                    {rewardNotice && rewardNoticeVisual ? (
                      <View
                        accessible
                        accessibilityRole="alert"
                        style={[
                          styles.noticeBox,
                          {
                            backgroundColor: rewardNoticeVisual.bg,
                            borderColor: rewardNoticeVisual.border,
                          },
                        ]}
                      >
                        <Ionicons
                          name={rewardNoticeVisual.icon}
                          size={18}
                          color={rewardNoticeVisual.text}
                          style={styles.noticeIcon}
                        />
                        <Text style={[styles.noticeTxt, { color: rewardNoticeVisual.text }]}>
                          {rewardNotice.message}
                        </Text>
                        {!isBusy ? (
                          <Pressable
                            onPress={clearRewardNotice}
                            accessibilityRole="button"
                            accessibilityLabel="Tutup pemberitahuan iklan hadiah"
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            style={styles.noticeDismiss}
                          >
                            <Ionicons name="close" size={16} color={rewardNoticeVisual.text} />
                          </Pressable>
                        ) : null}
                      </View>
                    ) : null}

                    {hasPendingForFeature ? (
                      <Pressable
                        disabled={isBusy}
                        onPress={() => retryPendingRewardClaim()}
                        accessibilityRole="button"
                        accessibilityLabel="Coba klaim ulang bonus iklan tanpa menonton ulang"
                        accessibilityState={{ disabled: isBusy, busy: isRewardedLoading }}
                        style={({ pressed }) => [
                          styles.actionBtn,
                          {
                            backgroundColor: colors.secondaryBg,
                            borderColor: colors.borderStrong,
                            borderWidth: 1,
                            opacity: isBusy ? 0.65 : pressed ? 0.85 : 1,
                          },
                        ]}
                      >
                        {isRewardedLoading ? (
                          <ActivityIndicator size="small" color={colors.secondaryText} />
                        ) : (
                          <Ionicons name="refresh-outline" size={17} color={colors.secondaryText} />
                        )}
                        <Text style={[styles.actionBtnTxt, { color: colors.secondaryText }]}>
                          {isRewardedLoading ? 'Mencairkan bonus...' : 'Coba Klaim Lagi'}
                        </Text>
                      </Pressable>
                    ) : rewardOffer.allowed && !rewardGrantedNow ? (
                      <View
                        style={[
                          styles.rewardCard,
                          {
                            backgroundColor: colors.soft,
                            borderColor: colors.borderStrong,
                          },
                        ]}
                      >
                        <Text style={[styles.rewardCaption, { color: colors.secondary }]}>
                          {`Bonus sukarela: tersisa ${rewardOffer.remainingClaimsToday}/${rewardOffer.maxPerDay} hari ini`}
                        </Text>
                        <Pressable
                          disabled={isBusy}
                          onPress={() => watchRewardedAdForReward(featureRewardType)}
                          accessibilityRole="button"
                          accessibilityLabel={`${rewardButtonLabel}. Tersisa ${rewardOffer.remainingClaimsToday} dari ${rewardOffer.maxPerDay} hari ini`}
                          accessibilityState={{ disabled: isBusy, busy: isRewardedLoading }}
                          style={({ pressed }) => [
                            styles.actionBtn,
                            {
                              backgroundColor: colors.secondaryBg,
                              borderColor: colors.borderStrong,
                              borderWidth: 1,
                              opacity: isBusy ? 0.65 : pressed ? 0.85 : 1,
                            },
                          ]}
                        >
                          {isRewardedLoading ? (
                            <ActivityIndicator size="small" color={colors.secondaryText} />
                          ) : (
                            <Ionicons name="play-circle-outline" size={18} color={colors.secondaryText} />
                          )}
                          <Text style={[styles.actionBtnTxt, { color: colors.secondaryText }]}>
                            {isRewardedLoading ? 'Menyiapkan iklan...' : rewardButtonLabel}
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </>
            )}
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            {isProMode ? (
              isProActive ? (
                <>
                  <Pressable
                    onPress={openManageSubscription}
                    accessibilityRole="button"
                    accessibilityLabel="Kelola langganan di Google Play"
                    style={({ pressed }) => [
                      styles.actionBtn,
                      {
                        backgroundColor: colors.secondaryBg,
                        borderColor: colors.borderStrong,
                        borderWidth: 1,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="open-outline" size={16} color={colors.secondaryText} />
                    <Text style={[styles.actionBtnTxt, { color: colors.secondaryText }]}>
                      Kelola Langganan
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleRequestClose}
                    accessibilityRole="button"
                    accessibilityLabel="Tutup jendela EkoPuncak Pro"
                    style={({ pressed }) => [
                      styles.actionBtn,
                      {
                        backgroundColor: colors.primaryBg,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>Tutup</Text>
                  </Pressable>
                </>
              ) : !isRevenueCatAvailable ? (
                <>
                  <View
                    accessibilityState={{ disabled: true }}
                    style={[
                      styles.disabledNoteBox,
                      {
                        backgroundColor: colors.disabledBg,
                        borderColor: colors.disabledBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="phone-portrait-outline"
                      size={16}
                      color={colors.disabledText}
                      style={styles.disabledNoteIcon}
                    />
                    <Text style={[styles.disabledNoteTxt, { color: colors.disabledText }]}>
                      Pembelian via Google Play tersedia pada build aplikasi Android resmi.
                    </Text>
                  </View>

                  <Pressable
                    onPress={handleRequestClose}
                    accessibilityRole="button"
                    accessibilityLabel="Tutup info EkoPuncak Pro"
                    style={({ pressed }) => [
                      styles.actionBtn,
                      {
                        backgroundColor: colors.primaryBg,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>Tutup</Text>
                  </Pressable>
                </>
              ) : (
                <>
                  {offeringsLoading ? (
                    <View
                      accessibilityState={{ disabled: true, busy: true }}
                      style={[
                        styles.actionBtn,
                        {
                          backgroundColor: colors.disabledBg,
                          borderColor: colors.disabledBorder,
                          borderWidth: 1,
                        },
                      ]}
                    >
                      <ActivityIndicator size="small" color={colors.text} />
                      <Text style={[styles.actionBtnTxt, { color: colors.text }]}>
                        Memuat paket Google Play...
                      </Text>
                    </View>
                  ) : !activePlanModel.canPurchase ? (
                    <Pressable
                      disabled={isBusy}
                      onPress={reloadOfferings}
                      accessibilityRole="button"
                      accessibilityLabel="Muat ulang daftar paket Google Play"
                      accessibilityState={{ disabled: isBusy }}
                      style={({ pressed }) => [
                        styles.actionBtn,
                        {
                          backgroundColor: colors.primaryBg,
                          opacity: isBusy ? 0.65 : pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <Ionicons name="refresh-outline" size={17} color={colors.primaryText} />
                      <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>
                        Muat Ulang Paket
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      disabled={isBusy}
                      onPress={() => purchasePlan(activePlanKey)}
                      accessibilityRole="button"
                      accessibilityLabel={`Aktifkan EkoPuncak Pro ${activePlanModel.shortLabel}`}
                      accessibilityState={{ disabled: isBusy, busy: isPurchasing }}
                      style={({ pressed }) => [
                        styles.actionBtn,
                        {
                          backgroundColor: colors.primaryBg,
                          opacity: isBusy ? 0.72 : pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      {isPurchasing ? (
                        <ActivityIndicator size="small" color={colors.primaryText} />
                      ) : null}
                      <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>
                        {isPurchasing ? 'Memproses Google Play...' : 'Aktifkan EkoPuncak Pro'}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    disabled={isBusy}
                    onPress={restorePurchases}
                    accessibilityRole="button"
                    accessibilityLabel="Pulihkan pembelian Google Play sebelumnya"
                    accessibilityState={{ disabled: isBusy, busy: isRestoring }}
                    style={({ pressed }) => [
                      styles.actionBtn,
                      {
                        backgroundColor: colors.secondaryBg,
                        borderColor: colors.borderStrong,
                        borderWidth: 1,
                        opacity: isBusy ? 0.65 : pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    {isRestoring ? (
                      <ActivityIndicator size="small" color={colors.secondaryText} />
                    ) : (
                      <Ionicons name="refresh-circle-outline" size={17} color={colors.secondaryText} />
                    )}
                    <Text style={[styles.actionBtnTxt, { color: colors.secondaryText }]}>
                      {isRestoring ? 'Memulihkan Pembelian...' : 'Pulihkan Pembelian'}
                    </Text>
                  </Pressable>
                </>
              )
            ) : rewardGrantedNow ? (
              <Pressable
                onPress={handleRequestClose}
                accessibilityRole="button"
                accessibilityLabel="Lanjut belajar dengan kuota baru"
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: colors.primaryBg,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>
                  Lanjut Belajar
                </Text>
              </Pressable>
            ) : !isPartnerQuota && quotaExceededInfo?.showProCta ? (
              <>
                <Pressable
                  disabled={isModalLocked}
                  onPress={openProInfoModal}
                  accessibilityRole="button"
                  accessibilityLabel="Lihat informasi EkoPuncak Pro"
                  accessibilityState={{ disabled: isModalLocked }}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    {
                      backgroundColor: colors.primaryBg,
                      opacity: isModalLocked ? 0.6 : pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>
                    Lihat EkoPuncak Pro
                  </Text>
                </Pressable>

                <Pressable
                  disabled={isModalLocked}
                  onPress={handleRequestClose}
                  accessibilityRole="button"
                  accessibilityLabel="Tutup pesan kuota habis"
                  accessibilityState={{ disabled: isModalLocked }}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    {
                      backgroundColor: colors.secondaryBg,
                      borderColor: colors.borderStrong,
                      borderWidth: 1,
                      opacity: isModalLocked ? 0.6 : pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.actionBtnTxt, { color: colors.secondaryText }]}>Tutup</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                disabled={isModalLocked}
                onPress={handleRequestClose}
                accessibilityRole="button"
                accessibilityLabel="Mengerti dan tutup dialog"
                accessibilityState={{ disabled: isModalLocked }}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: colors.primaryBg,
                    opacity: isModalLocked ? 0.6 : pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[styles.actionBtnTxt, { color: colors.primaryText }]}>Mengerti</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dialog: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '88%',
    borderRadius: radius.card || 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  closeBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    gap: 12,
  },
  bodyCopy: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
  promoPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  promoPillTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  noticeIcon: {
    marginTop: 1,
  },
  noticeTxt: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18.5,
    fontWeight: '600',
  },
  noticeDismiss: {
    padding: 2,
  },
  rewardSection: {
    gap: 10,
  },
  rewardCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  rewardCaption: {
    fontSize: 12,
    fontWeight: '700',
  },
  priceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  priceCard: {
    flexGrow: 1,
    flexBasis: 150,
    minHeight: 112,
    borderRadius: 12,
    padding: 13,
    gap: 4,
  },
  priceCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pricePeriod: {
    fontSize: 12.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  discountChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 2,
  },
  discountChipTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  priceStrike: {
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'line-through',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  priceActive: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  priceUnit: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  priceHint: {
    fontSize: 11.5,
    lineHeight: 16,
    fontWeight: '500',
  },
  benefitList: {
    gap: 8,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  benefitIcon: {
    marginTop: 2,
  },
  benefitTxt: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: '500',
  },
  infoBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  infoBoxTxt: {
    fontSize: 12.5,
    lineHeight: 18.5,
    fontWeight: '500',
  },
  legalNote: {
    fontSize: 11.5,
    lineHeight: 17,
    fontWeight: '500',
  },
  detailCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  detailKey: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailVal: {
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    textAlign: 'right',
    flexShrink: 1,
  },
  partnerBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  partnerBoxTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  partnerBoxDesc: {
    fontSize: 12.5,
    lineHeight: 18.5,
    fontWeight: '500',
  },
  disabledNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  disabledNoteIcon: {
    marginTop: 1,
  },
  disabledNoteTxt: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  actionBtn: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnTxt: {
    fontSize: 14,
    fontWeight: '800',
  },
});
