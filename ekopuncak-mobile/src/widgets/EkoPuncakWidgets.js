'use no memo';
// Duolingo-style Android Home Screen Widgets (Small 2x2, Medium 4x2, Large 4x4) with 17 pairs (34 assets)
// of Raka mascot illustrations, anti-OOM res/drawable-nodpi/ loading, and WCAG AA adaptive contrast scrims.

import React from 'react';
import { loadAndroidWidgetLibrary } from './widgetNativeBridge';
import {
  DEFAULT_WIDGET_SNAPSHOT,
  getWidgetCopy,
  resolveWidgetMood,
  sanitizeWidgetSnapshot,
} from './widgetStorage';
import {
  DEFAULT_WIDGET_VARIANT,
  normalizeWidgetVariantKey,
} from '../utils/widgetAssetHelpers';

// 1:1 Metro require registry for all 34 optimized widget assets (used by in-app previews & dev builds)
export const WIDGET_ASSETS = Object.freeze({
  wide: Object.freeze({
    aman: require('../../assets/widget/widget_wide_aman.jpg'),
    beku: require('../../assets/widget/widget_wide_beku.jpg'),
    panik: require('../../assets/widget/widget_wide_panik.jpg'),
    semangat: require('../../assets/widget/widget_wide_semangat.jpg'),
    nudge_evening: require('../../assets/widget/widget_wide_nudge_evening.jpg'),
    streak_fire: require('../../assets/widget/widget_wide_streak_fire.jpg'),
    freeze_shield: require('../../assets/widget/widget_wide_freeze_shield.jpg'),
    milestone_weekly: require('../../assets/widget/widget_wide_milestone_weekly.jpg'),
    milestone_major: require('../../assets/widget/widget_wide_milestone_major.jpg'),
    done_camp: require('../../assets/widget/widget_wide_done_camp.jpg'),
    absent_peek: require('../../assets/widget/widget_wide_absent_peek.jpg'),
    absent_waiting: require('../../assets/widget/widget_wide_absent_waiting.jpg'),
    absent_search: require('../../assets/widget/widget_wide_absent_search.jpg'),
    absent_raincloud: require('../../assets/widget/widget_wide_absent_raincloud.jpg'),
    absent_sleep: require('../../assets/widget/widget_wide_absent_sleep.jpg'),
    absent_abandoned: require('../../assets/widget/widget_wide_absent_abandoned.jpg'),
    absent_sprout: require('../../assets/widget/widget_wide_absent_sprout.jpg'),
  }),
  small: Object.freeze({
    aman: require('../../assets/widget/widget_small_aman.jpg'),
    beku: require('../../assets/widget/widget_small_beku.jpg'),
    panik: require('../../assets/widget/widget_small_panik.jpg'),
    semangat: require('../../assets/widget/widget_small_semangat.jpg'),
    nudge_evening: require('../../assets/widget/widget_small_nudge_evening.jpg'),
    streak_fire: require('../../assets/widget/widget_small_streak_fire.jpg'),
    freeze_shield: require('../../assets/widget/widget_small_freeze_shield.jpg'),
    milestone_weekly: require('../../assets/widget/widget_small_milestone_weekly.jpg'),
    milestone_major: require('../../assets/widget/widget_small_milestone_major.jpg'),
    done_camp: require('../../assets/widget/widget_small_done_camp.jpg'),
    absent_peek: require('../../assets/widget/widget_small_absent_peek.jpg'),
    absent_waiting: require('../../assets/widget/widget_small_absent_waiting.jpg'),
    absent_search: require('../../assets/widget/widget_small_absent_search.jpg'),
    absent_raincloud: require('../../assets/widget/widget_small_absent_raincloud.jpg'),
    absent_sleep: require('../../assets/widget/widget_small_absent_sleep.jpg'),
    absent_abandoned: require('../../assets/widget/widget_small_absent_abandoned.jpg'),
    absent_sprout: require('../../assets/widget/widget_small_absent_sprout.jpg'),
  }),
});

// 1:1 Android res/drawable-nodpi/ resource names (copied by plugins/with-widget-nodpi-assets.js)
export const WIDGET_DRAWABLE_NAMES = Object.freeze({
  wide: Object.freeze({
    aman: 'widget_wide_aman',
    beku: 'widget_wide_beku',
    panik: 'widget_wide_panik',
    semangat: 'widget_wide_semangat',
    nudge_evening: 'widget_wide_nudge_evening',
    streak_fire: 'widget_wide_streak_fire',
    freeze_shield: 'widget_wide_freeze_shield',
    milestone_weekly: 'widget_wide_milestone_weekly',
    milestone_major: 'widget_wide_milestone_major',
    done_camp: 'widget_wide_done_camp',
    absent_peek: 'widget_wide_absent_peek',
    absent_waiting: 'widget_wide_absent_waiting',
    absent_search: 'widget_wide_absent_search',
    absent_raincloud: 'widget_wide_absent_raincloud',
    absent_sleep: 'widget_wide_absent_sleep',
    absent_abandoned: 'widget_wide_absent_abandoned',
    absent_sprout: 'widget_wide_absent_sprout',
  }),
  small: Object.freeze({
    aman: 'widget_small_aman',
    beku: 'widget_small_beku',
    panik: 'widget_small_panik',
    semangat: 'widget_small_semangat',
    nudge_evening: 'widget_small_nudge_evening',
    streak_fire: 'widget_small_streak_fire',
    freeze_shield: 'widget_small_freeze_shield',
    milestone_weekly: 'widget_small_milestone_weekly',
    milestone_major: 'widget_small_milestone_major',
    done_camp: 'widget_small_done_camp',
    absent_peek: 'widget_small_absent_peek',
    absent_waiting: 'widget_small_absent_waiting',
    absent_search: 'widget_small_absent_search',
    absent_raincloud: 'widget_small_absent_raincloud',
    absent_sleep: 'widget_small_absent_sleep',
    absent_abandoned: 'widget_small_absent_abandoned',
    absent_sprout: 'widget_small_absent_sprout',
  }),
});

// In native release builds, load directly from res/drawable-nodpi/ by resource name so
// Android BitmapFactory.decodeResource never density-upscales 3x-4x in RemoteViews RAM.
function resolveAndroidImageSource(sizeBucket, variantKey) {
  const safeKey = normalizeWidgetVariantKey(variantKey);
  const bucket = sizeBucket === 'small' ? 'small' : 'wide';
  const isDevMode = typeof __DEV__ !== 'undefined' && __DEV__;
  if (!isDevMode) {
    return (
      WIDGET_DRAWABLE_NAMES[bucket][safeKey] ||
      WIDGET_DRAWABLE_NAMES[bucket][DEFAULT_WIDGET_VARIANT]
    );
  }
  return WIDGET_ASSETS[bucket][safeKey] || WIDGET_ASSETS[bucket][DEFAULT_WIDGET_VARIANT];
}

export function buildSmallWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib, nowMs } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedVariant = mood ? normalizeWidgetVariantKey(mood) : resolveWidgetMood(clean, { nowMs });
  const copy = getWidgetCopy(clean, resolvedVariant, { nowMs });
  const bgImg = resolveAndroidImageSource('small', resolvedVariant);

  const targetMountainUri = copy.ctaUri || 'ekopuncak://mountain?autoOpen=1&source=widget_small';

  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: targetMountainUri }}
      accessibilityLabel="Buka Pos Aktif EkoPuncak"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#0F172A',
      }}
    >
      {/* imageWidth/imageHeight are in dp in react-native-android-widget (180dp -> <=540px @3x) */}
      <ImageWidget
        image={bgImg}
        imageWidth={180}
        imageHeight={180}
        resizeMode="cover"
        radius={20}
        style={{
          width: 'match_parent',
          height: 'match_parent',
        }}
      />
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 'match_parent',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: 10,
          paddingHorizontal: 8,
          flexGap: 5,
        }}
      >
        <FlexWidget
          style={{
            backgroundColor: copy.badgeBg,
            borderRadius: 999,
            paddingHorizontal: 10,
            paddingVertical: 4,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget
            text={`${copy.symbol} ${copy.streakBadgeText}`}
            maxLines={1}
            truncate="END"
            style={{
              color: copy.badgeText,
              fontSize: 11.5,
              fontWeight: 'bold',
            }}
          />
        </FlexWidget>
        <FlexWidget
          style={{
            backgroundColor: copy.scrimColor,
            borderRadius: 10,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <TextWidget
            text={copy.smallLabel}
            maxLines={1}
            truncate="END"
            style={{
              color: copy.textColor,
              fontSize: 12.5,
              fontWeight: 'bold',
              textAlign: 'center',
            }}
          />
        </FlexWidget>
      </FlexWidget>
    </OverlapWidget>
  );
}

export function buildMediumWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib, nowMs } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedVariant = mood ? normalizeWidgetVariantKey(mood) : resolveWidgetMood(clean, { nowMs });
  const copy = getWidgetCopy(clean, resolvedVariant, { nowMs });
  const bgImg = resolveAndroidImageSource('wide', resolvedVariant);

  const targetMountainUri = copy.ctaUri || 'ekopuncak://mountain?autoOpen=1&source=widget_medium';

  return (
    <OverlapWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: targetMountainUri }}
      accessibilityLabel="Buka Pos Aktif EkoPuncak"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: '#0F172A',
      }}
    >
      {/* 320x180dp keeps RemoteViews bitmap memory compact even on xxhdpi/xxxhdpi devices */}
      <ImageWidget
        image={bgImg}
        imageWidth={320}
        imageHeight={180}
        resizeMode="cover"
        radius={22}
        style={{
          width: 'match_parent',
          height: 'match_parent',
        }}
      />
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 'match_parent',
          flexDirection: 'row',
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      >
        <FlexWidget
          style={{
            width: 0,
            flex: 65,
            height: 'match_parent',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
          }}
        >
          <FlexWidget
            style={{
              backgroundColor: copy.badgeBg,
              borderRadius: 999,
              paddingHorizontal: 9,
              paddingVertical: 3,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <TextWidget
              text={`${copy.symbol} ${copy.streakBadgeText}`}
              maxLines={1}
              truncate="END"
              style={{
                color: copy.badgeText,
                fontSize: 11,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>

          <FlexWidget
            style={{
              width: 'match_parent',
              backgroundColor: copy.scrimColor,
              borderRadius: 12,
              paddingHorizontal: 9,
              paddingVertical: 6,
              flexDirection: 'column',
              alignItems: 'flex-start',
              flexGap: 2,
            }}
          >
            <TextWidget
              text={copy.mediumTitle}
              maxLines={1}
              truncate="END"
              style={{
                color: copy.textColor,
                fontSize: 14,
                fontWeight: 'bold',
              }}
            />
            <TextWidget
              text={copy.mediumSub}
              maxLines={1}
              truncate="END"
              style={{
                color: copy.subtextColor,
                fontSize: 11,
                fontWeight: '600',
              }}
            />
          </FlexWidget>

          <FlexWidget
            style={{
              backgroundColor: copy.ctaBg,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 5,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TextWidget
              text={copy.ctaLabel}
              maxLines={1}
              truncate="END"
              style={{
                color: copy.ctaText,
                fontSize: 11,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>
        </FlexWidget>

        <FlexWidget style={{ width: 0, flex: 35, height: 'match_parent' }} />
      </FlexWidget>
    </OverlapWidget>
  );
}

export function buildLargeWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib, nowMs } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedVariant = mood ? normalizeWidgetVariantKey(mood) : resolveWidgetMood(clean, { nowMs });
  const copy = getWidgetCopy(clean, resolvedVariant, { nowMs });
  const bgImg = resolveAndroidImageSource('wide', resolvedVariant);
  const fillWeight = copy.xpPct > 0 ? Math.max(5, Math.min(100, copy.xpPct)) : 0;
  const remainWeight = Math.max(0, 100 - fillWeight);

  const targetMountainUri = copy.ctaUri || 'ekopuncak://mountain?autoOpen=1&source=widget_large';

  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
      }}
    >
      {/* Top Hero (~55%) */}
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 0,
          flex: 55,
          overflow: 'hidden',
          backgroundColor: '#0F172A',
        }}
      >
        <OverlapWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: targetMountainUri }}
          accessibilityLabel="Buka Pos Aktif EkoPuncak"
          style={{
            width: 'match_parent',
            height: 'match_parent',
            overflow: 'hidden',
            backgroundColor: '#0F172A',
          }}
        >
          <ImageWidget
            image={bgImg}
            imageWidth={320}
            imageHeight={180}
            resizeMode="cover"
            style={{
              width: 'match_parent',
              height: 'match_parent',
            }}
          />
          <FlexWidget
            style={{
              width: 'match_parent',
              height: 'match_parent',
              flexDirection: 'row',
              paddingHorizontal: 12,
              paddingVertical: 11,
            }}
          >
            <FlexWidget
              style={{
                width: 0,
                flex: 64,
                height: 'match_parent',
                flexDirection: 'column',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <FlexWidget
                style={{
                  backgroundColor: copy.badgeBg,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <TextWidget
                  text={`${copy.symbol} ${copy.streakBadgeText}`}
                  maxLines={1}
                  truncate="END"
                  style={{
                    color: copy.badgeText,
                    fontSize: 11.5,
                    fontWeight: 'bold',
                  }}
                />
              </FlexWidget>

              <FlexWidget
                style={{
                  width: 'match_parent',
                  backgroundColor: copy.scrimColor,
                  borderRadius: 12,
                  paddingHorizontal: 10,
                  paddingVertical: 7,
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  flexGap: 2,
                }}
              >
                <TextWidget
                  text={copy.mediumTitle}
                  maxLines={2}
                  truncate="END"
                  style={{
                    color: copy.textColor,
                    fontSize: 15,
                    fontWeight: 'bold',
                  }}
                />
                <TextWidget
                  text={copy.mediumSub}
                  maxLines={1}
                  truncate="END"
                  style={{
                    color: copy.subtextColor,
                    fontSize: 11,
                    fontWeight: '600',
                  }}
                />
              </FlexWidget>
            </FlexWidget>
            <FlexWidget style={{ width: 0, flex: 36, height: 'match_parent' }} />
          </FlexWidget>
        </OverlapWidget>
      </FlexWidget>

      {/* Bottom Live Progress Panel (~45%) */}
      <FlexWidget
        style={{
          width: 'match_parent',
          height: 0,
          flex: 45,
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'ekopuncak://dashboard' }}
          style={{
            width: 'match_parent',
            flexDirection: 'column',
            flexGap: 4,
          }}
        >
          <FlexWidget
            style={{
              width: 'match_parent',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <TextWidget
              text={copy.xpTitle}
              maxLines={1}
              truncate="END"
              style={{
                color: '#475569',
                fontSize: 11,
                fontWeight: 'bold',
              }}
            />
            <TextWidget
              text={copy.xpProgressText}
              maxLines={1}
              truncate="END"
              style={{
                color: '#0F172A',
                fontSize: 11.5,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>

          <FlexWidget
            style={{
              width: 'match_parent',
              height: 8,
              borderRadius: 99,
              backgroundColor: '#E2E8F0',
              flexDirection: 'row',
              overflow: 'hidden',
            }}
          >
            {fillWeight > 0 ? (
              <FlexWidget
                style={{
                  width: 0,
                  flex: fillWeight,
                  height: 'match_parent',
                  backgroundColor: copy.progressFill,
                  borderRadius: 99,
                }}
              />
            ) : null}
            {remainWeight > 0 ? (
              <FlexWidget style={{ width: 0, flex: remainWeight, height: 'match_parent' }} />
            ) : null}
          </FlexWidget>
        </FlexWidget>

        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'ekopuncak://mountain?autoOpen=1&source=widget_pos' }}
          accessibilityLabel="Lanjut Pos Gunung Aktif"
          style={{
            width: 'match_parent',
            backgroundColor: '#F1F5F9',
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        >
          <TextWidget
            text={copy.activePosText}
            maxLines={1}
            truncate="END"
            style={{
              color: '#0F172A',
              fontSize: 11.5,
              fontWeight: 'bold',
            }}
          />
        </FlexWidget>

        <FlexWidget
          style={{
            width: 'match_parent',
            flexDirection: 'row',
            flexGap: 8,
          }}
        >
          <FlexWidget
            clickAction="OPEN_URI"
            clickActionData={{ uri: 'ekopuncak://mountain?autoOpen=1&source=widget_btn' }}
            accessibilityLabel="Mulai Naik Gunung"
            style={{
              width: 0,
              flex: 1,
              backgroundColor: '#047857',
              borderRadius: 11,
              paddingVertical: 7,
              paddingHorizontal: 8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TextWidget
              text={copy.btnMountain}
              maxLines={1}
              truncate="END"
              style={{
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>

          <FlexWidget
            clickAction="OPEN_URI"
            clickActionData={{ uri: 'ekopuncak://question-bank?source=widget_btn' }}
            accessibilityLabel="Buka Bank Soal HOTS"
            style={{
              width: 0,
              flex: 1,
              backgroundColor: '#4338CA',
              borderRadius: 11,
              paddingVertical: 7,
              paddingHorizontal: 8,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TextWidget
              text={copy.btnQuestionBank}
              maxLines={1}
              truncate="END"
              style={{
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}

// Zero-image solid fallback card so EkoPuncak widgets NEVER render as an empty transparent box
// even if AsyncStorage or drawable artwork resolution fails under OEM restrictions.
export function buildFallbackWidget({
  widgetName = 'EkoPuncakMedium',
  snapshot = DEFAULT_WIDGET_SNAPSHOT,
  widgetLib,
} = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { FlexWidget, TextWidget } = lib;

  let streakCount = 0;
  try {
    const clean = sanitizeWidgetSnapshot(snapshot || DEFAULT_WIDGET_SNAPSHOT);
    streakCount = Math.max(0, Math.floor(Number(clean.storedStreakCount) || 0));
  } catch (e) {
    streakCount = 0;
  }

  const isSmall = String(widgetName || '').toLowerCase().includes('small');
  const streakLabel = streakCount > 0 ? `${streakCount} hari` : 'Mulai Streak';
  const headline = isSmall ? 'EkoPuncak' : 'Siap naik 1 pos hari ini?';
  const subline = isSmall ? 'Ayo Belajar' : 'Buka EkoPuncak bersama Raka';

  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: 'ekopuncak://mountain?autoOpen=1&source=widget_fallback' }}
      accessibilityLabel="Buka Pos Aktif EkoPuncak"
      style={{
        width: 'match_parent',
        height: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: isSmall ? 'center' : 'flex-start',
        borderRadius: 20,
        backgroundColor: '#064E3B',
        paddingHorizontal: 12,
        paddingVertical: 12,
      }}
    >
      <FlexWidget
        style={{
          backgroundColor: '#047857',
          borderRadius: 999,
          paddingHorizontal: 10,
          paddingVertical: 4,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text={`EkoPuncak · ${streakLabel}`}
          maxLines={1}
          truncate="END"
          style={{
            color: '#FFFFFF',
            fontSize: 11,
            fontWeight: 'bold',
          }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          width: 'match_parent',
          flexDirection: 'column',
          alignItems: isSmall ? 'center' : 'flex-start',
          flexGap: 3,
        }}
      >
        <TextWidget
          text={headline}
          maxLines={2}
          truncate="END"
          style={{
            color: '#FFFFFF',
            fontSize: isSmall ? 13 : 14,
            fontWeight: 'bold',
            textAlign: isSmall ? 'center' : 'left',
          }}
        />
        <TextWidget
          text={subline}
          maxLines={1}
          truncate="END"
          style={{
            color: '#D1FAE5',
            fontSize: 11,
            fontWeight: '600',
            textAlign: isSmall ? 'center' : 'left',
          }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 999,
          paddingHorizontal: 12,
          paddingVertical: 5,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text="Mulai Pos"
          maxLines={1}
          truncate="END"
          style={{
            color: '#064E3B',
            fontSize: 11,
            fontWeight: 'bold',
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
