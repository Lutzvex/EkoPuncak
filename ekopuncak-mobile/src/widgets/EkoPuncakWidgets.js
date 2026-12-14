// Duolingo-style Android Home Screen Widgets (Small 2x2, Medium 4x2, Large 4x4) with 8 Raka mascot assets.
// Resolves react-native-android-widget primitives lazily via widgetNativeBridge so Expo Go never crashes.

import React from 'react';
import { loadAndroidWidgetLibrary } from './widgetNativeBridge';
import {
  DEFAULT_WIDGET_SNAPSHOT,
  getWidgetCopy,
  resolveWidgetMood,
  sanitizeWidgetSnapshot,
} from './widgetStorage';

export const WIDGET_ASSETS = Object.freeze({
  wide: {
    semangat: require('../../assets/widget/widget_wide_semangat.jpg'),
    panik: require('../../assets/widget/widget_wide_panik.jpg'),
    beku: require('../../assets/widget/widget_wide_beku.jpg'),
    aman: require('../../assets/widget/widget_wide_aman.jpg'),
  },
  small: {
    semangat: require('../../assets/widget/widget_small_semangat.jpg'),
    panik: require('../../assets/widget/widget_small_panik.jpg'),
    beku: require('../../assets/widget/widget_small_beku.jpg'),
    aman: require('../../assets/widget/widget_small_aman.jpg'),
  },
});

function getMoodPrefixSymbol(mood) {
  if (mood === 'aman') return '✓';
  if (mood === 'beku') return '❄';
  if (mood === 'panik') return '!';
  return '★';
}

export function buildSmallWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedMood = mood || resolveWidgetMood(clean);
  const copy = getWidgetCopy(clean, resolvedMood);
  const bgImg = WIDGET_ASSETS.small[resolvedMood] || WIDGET_ASSETS.small.semangat;
  const sym = getMoodPrefixSymbol(resolvedMood);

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
      <ImageWidget
        image={bgImg}
        imageWidth={512}
        imageHeight={512}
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
            text={`${sym} ${copy.streakBadgeText}`}
            maxLines={1}
            truncate="END"
            style={{
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 'bold',
            }}
          />
        </FlexWidget>
        <TextWidget
          text={copy.smallLabel}
          maxLines={1}
          truncate="END"
          style={{
            color: '#FFFFFF',
            fontSize: 13.5,
            fontWeight: 'bold',
            textAlign: 'center',
            textShadowColor: '#00000099',
            textShadowRadius: 4,
            textShadowOffset: { width: 0, height: 1 },
          }}
        />
      </FlexWidget>
    </OverlapWidget>
  );
}

export function buildMediumWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedMood = mood || resolveWidgetMood(clean);
  const copy = getWidgetCopy(clean, resolvedMood);
  const bgImg = WIDGET_ASSETS.wide[resolvedMood] || WIDGET_ASSETS.wide.semangat;
  const sym = getMoodPrefixSymbol(resolvedMood);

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
      <ImageWidget
        image={bgImg}
        imageWidth={860}
        imageHeight={480}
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
          paddingHorizontal: 14,
          paddingVertical: 12,
        }}
      >
        <FlexWidget
          style={{
            width: 0,
            flex: 63,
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
              text={`${sym} ${copy.streakBadgeText}`}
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
              alignItems: 'flex-start',
              flexGap: 2,
            }}
          >
            <TextWidget
              text={copy.mediumTitle}
              maxLines={1}
              truncate="END"
              style={{
                color: '#FFFFFF',
                fontSize: 15.5,
                fontWeight: 'bold',
                textShadowColor: '#00000088',
                textShadowRadius: 4,
                textShadowOffset: { width: 0, height: 1 },
              }}
            />
            <TextWidget
              text={copy.mediumSub}
              maxLines={1}
              truncate="END"
              style={{
                color: '#F1F5F9',
                fontSize: 11.5,
                fontWeight: '600',
                textShadowColor: '#00000066',
                textShadowRadius: 3,
                textShadowOffset: { width: 0, height: 1 },
              }}
            />
          </FlexWidget>

          <FlexWidget
            style={{
              backgroundColor: copy.ctaBg,
              borderRadius: 999,
              paddingHorizontal: 12,
              paddingVertical: 6,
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
                fontSize: 11.5,
                fontWeight: 'bold',
              }}
            />
          </FlexWidget>
        </FlexWidget>

        <FlexWidget style={{ width: 0, flex: 37, height: 'match_parent' }} />
      </FlexWidget>
    </OverlapWidget>
  );
}

export function buildLargeWidget({ snapshot = DEFAULT_WIDGET_SNAPSHOT, mood, widgetLib } = {}) {
  const lib = widgetLib || loadAndroidWidgetLibrary();
  if (!lib) return null;
  const { OverlapWidget, FlexWidget, ImageWidget, TextWidget } = lib;

  const clean = sanitizeWidgetSnapshot(snapshot);
  const resolvedMood = mood || resolveWidgetMood(clean);
  const copy = getWidgetCopy(clean, resolvedMood);
  const bgImg = WIDGET_ASSETS.wide[resolvedMood] || WIDGET_ASSETS.wide.semangat;
  const sym = getMoodPrefixSymbol(resolvedMood);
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
            imageWidth={860}
            imageHeight={480}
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
              paddingHorizontal: 14,
              paddingVertical: 12,
            }}
          >
            <FlexWidget
              style={{
                width: 0,
                flex: 62,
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
                  text={`${sym} ${copy.streakBadgeText}`}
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
                style={{
                  width: 'match_parent',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  flexGap: 3,
                }}
              >
                <TextWidget
                  text={copy.mediumTitle}
                  maxLines={2}
                  truncate="END"
                  style={{
                    color: '#FFFFFF',
                    fontSize: 16.5,
                    fontWeight: 'bold',
                    textShadowColor: '#00000099',
                    textShadowRadius: 4,
                    textShadowOffset: { width: 0, height: 1 },
                  }}
                />
                <TextWidget
                  text={copy.mediumSub}
                  maxLines={1}
                  truncate="END"
                  style={{
                    color: '#F1F5F9',
                    fontSize: 11.5,
                    fontWeight: '600',
                    textShadowColor: '#00000066',
                    textShadowRadius: 3,
                    textShadowOffset: { width: 0, height: 1 },
                  }}
                />
              </FlexWidget>
            </FlexWidget>
            <FlexWidget style={{ width: 0, flex: 38, height: 'match_parent' }} />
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
              backgroundColor: '#059669',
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
              backgroundColor: '#4F46E5',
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
