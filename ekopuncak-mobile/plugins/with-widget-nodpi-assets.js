// Expo Config Plugin:
// 1. Ensures all 3 EkoPuncak AppWidgetProvider receivers declare android:exported="true" so
//    Android & Xiaomi HyperOS/MIUI launchers reliably deliver APPWIDGET_UPDATE/OPTIONS broadcasts.
// 2. Copies all 34 optimized EkoPuncak Android widget artworks (17 small + 17 wide) into
//    android/app/src/main/res/drawable-nodpi/ so Android/HyperOS never applies 3x-4x density
//    upscaling in RemoteViews RAM.
// 3. Relocates react-native-android-widget's *_preview.jpg files from res/drawable/ to
//    res/drawable-nodpi/ (removing res/drawable/ duplicates so AAPT2 never keeps mdpi copies).
// 4. Generates RemoteViews-safe native XML preview/initial layouts (widget_preview_*.xml) and
//    wires android:previewLayout + android:initialLayout into widgetprovider_*.xml so Android 12+
//    / HyperOS widget pickers always display crisp Raka card previews and placed widgets never
//    flash an empty transparent box before HeadlessJS paints live data.
// 5. Writes res/raw/keep.xml so dynamically resolved widget drawables are never shrunk.
const fs = require('node:fs');
const path = require('node:path');
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

const AAPT2_NAME_RE = /^[a-z][a-z0-9_]*\.jpg$/;

const WIDGET_VARIANT_KEYS = [
  'aman',
  'beku',
  'panik',
  'semangat',
  'nudge_evening',
  'streak_fire',
  'freeze_shield',
  'milestone_weekly',
  'milestone_major',
  'done_camp',
  'absent_peek',
  'absent_waiting',
  'absent_search',
  'absent_raincloud',
  'absent_sleep',
  'absent_abandoned',
  'absent_sprout',
];

const EXPECTED_WIDGET_FILES = WIDGET_VARIANT_KEYS.flatMap((key) => [
  `widget_small_${key}.jpg`,
  `widget_wide_${key}.jpg`,
]);

const WIDGET_SPECS = [
  {
    name: 'EkoPuncakSmall',
    lower: 'ekopuncaksmall',
    previewBase: 'ekopuncaksmall_preview',
    sourceAsset: 'widget_small_semangat.jpg',
    badgeText: 'EkoPuncak',
    titleText: 'Ayo Belajar',
    subtitleText: 'Streak harian Raka',
    compact: true,
  },
  {
    name: 'EkoPuncakMedium',
    lower: 'ekopuncakmedium',
    previewBase: 'ekopuncakmedium_preview',
    sourceAsset: 'widget_wide_semangat.jpg',
    badgeText: 'EkoPuncak Streak',
    titleText: 'Siap naik 1 pos hari ini?',
    subtitleText: 'Mulai sesi singkat bersama Raka',
    compact: false,
  },
  {
    name: 'EkoPuncakLarge',
    lower: 'ekopuncaklarge',
    previewBase: 'ekopuncaklarge_preview',
    sourceAsset: 'widget_wide_aman.jpg',
    badgeText: 'EkoPuncak Raka',
    titleText: 'Pantau Streak & Target XP',
    subtitleText: 'Pos Gunung aktif & Bank Soal HOTS',
    compact: false,
  },
];

const PREVIEW_DRAWABLE_BASES = WIDGET_SPECS.map((w) => w.previewBase);
const RECEIVER_SHORT_NAMES = new Set(WIDGET_SPECS.map((w) => `.widget.${w.name}`));

const KEEP_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources xmlns:tools="http://schemas.android.com/tools"
    tools:keep="@drawable/widget_*,@drawable/ekopuncak*_preview,@layout/widget_preview_*,@layout/rn_widget*" />
`;

function escapeXmlAttr(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildPreviewLayoutXml(spec) {
  const badgeText = escapeXmlAttr(spec.badgeText);
  const titleText = escapeXmlAttr(spec.titleText);
  const subtitleText = escapeXmlAttr(spec.subtitleText);

  if (spec.compact) {
    return `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#0F172A">

    <ImageView
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/${spec.previewBase}"
        android:contentDescription="${badgeText}" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_gravity="top|center_horizontal"
        android:gravity="center_horizontal"
        android:orientation="vertical"
        android:paddingLeft="8dp"
        android:paddingTop="10dp"
        android:paddingRight="8dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="#E6065F46"
            android:ellipsize="end"
            android:maxLines="1"
            android:paddingLeft="8dp"
            android:paddingTop="3dp"
            android:paddingRight="8dp"
            android:paddingBottom="3dp"
            android:text="${badgeText}"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:background="#EBFFFFFF"
            android:ellipsize="end"
            android:maxLines="1"
            android:paddingLeft="7dp"
            android:paddingTop="2dp"
            android:paddingRight="7dp"
            android:paddingBottom="2dp"
            android:text="${titleText}"
            android:textColor="#0F1B17"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>
</FrameLayout>
`;
  }

  return `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#0F172A">

    <ImageView
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:scaleType="centerCrop"
        android:src="@drawable/${spec.previewBase}"
        android:contentDescription="${badgeText}" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:gravity="center_vertical"
        android:orientation="vertical"
        android:paddingLeft="12dp"
        android:paddingTop="10dp"
        android:paddingRight="84dp"
        android:paddingBottom="10dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="#E6065F46"
            android:ellipsize="end"
            android:maxLines="1"
            android:paddingLeft="9dp"
            android:paddingTop="3dp"
            android:paddingRight="9dp"
            android:paddingBottom="3dp"
            android:text="${badgeText}"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="6dp"
            android:background="#D40B1418"
            android:orientation="vertical"
            android:paddingLeft="9dp"
            android:paddingTop="6dp"
            android:paddingRight="9dp"
            android:paddingBottom="6dp">

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="${titleText}"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="2dp"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="${subtitleText}"
                android:textColor="#E5F0EC"
                android:textSize="11sp" />
        </LinearLayout>
    </LinearLayout>
</FrameLayout>
`;
}

function patchWidgetProviderXml(xmlPath, spec) {
  if (!fs.existsSync(xmlPath)) return;
  let xml = fs.readFileSync(xmlPath, 'utf8');
  const previewLayoutRef = `@layout/widget_preview_${spec.lower}`;

  if (!xml.includes('xmlns:tools=')) {
    xml = xml.replace(
      'xmlns:android="http://schemas.android.com/apk/res/android"',
      'xmlns:android="http://schemas.android.com/apk/res/android"\n    xmlns:tools="http://schemas.android.com/tools"'
    );
  }

  if (/android:initialLayout="[^"]*"/.test(xml)) {
    xml = xml.replace(
      /android:initialLayout="[^"]*"/,
      `android:initialLayout="${previewLayoutRef}"`
    );
  } else {
    xml = xml.replace(
      '<appwidget-provider',
      `<appwidget-provider\n    android:initialLayout="${previewLayoutRef}"`
    );
  }

  if (/android:previewLayout="[^"]*"/.test(xml)) {
    xml = xml.replace(
      /android:previewLayout="[^"]*"/,
      `android:previewLayout="${previewLayoutRef}"`
    );
  } else if (/android:previewImage="[^"]*"/.test(xml)) {
    xml = xml.replace(
      /(android:previewImage="[^"]*")/,
      `$1\n    android:previewLayout="${previewLayoutRef}"\n    tools:targetApi="s"`
    );
  } else {
    xml = xml.replace(
      '>\n</appwidget-provider>',
      `\n    android:previewLayout="${previewLayoutRef}"\n    tools:targetApi="s">\n</appwidget-provider>`
    );
  }

  fs.writeFileSync(xmlPath, xml, 'utf8');
}

function assertWidgetAssetsComplete(srcDir) {
  for (const filename of EXPECTED_WIDGET_FILES) {
    if (!AAPT2_NAME_RE.test(filename)) {
      throw new Error(`[with-widget-nodpi-assets] Invalid AAPT2 filename: ${filename}`);
    }
    const abs = path.join(srcDir, filename);
    if (!fs.existsSync(abs) || fs.statSync(abs).size === 0) {
      throw new Error(
        `[with-widget-nodpi-assets] Missing or empty widget asset: assets/widget/${filename}`
      );
    }
  }
}

function removeIfExists(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (e) {}
}

function withWidgetReceiverExported(config) {
  return withAndroidManifest(config, (modConfig) => {
    const app = modConfig.modResults?.manifest?.application?.[0];
    if (app && Array.isArray(app.receiver)) {
      app.receiver.forEach((receiver) => {
        const name = String(receiver?.$?.['android:name'] || '');
        if (
          RECEIVER_SHORT_NAMES.has(name) ||
          WIDGET_SPECS.some((w) => name.endsWith(`.${w.name}`))
        ) {
          receiver.$['android:exported'] = 'true';
        }
      });
    }
    return modConfig;
  });
}

function withWidgetNodpiAssets(config) {
  const withManifest = withWidgetReceiverExported(config);

  return withDangerousMod(withManifest, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;

      const srcDir = path.join(projectRoot, 'assets', 'widget');
      const resDir = path.join(platformRoot, 'app', 'src', 'main', 'res');
      const drawableDir = path.join(resDir, 'drawable');
      const nodpiDir = path.join(resDir, 'drawable-nodpi');
      const layoutDir = path.join(resDir, 'layout');
      const xmlDir = path.join(resDir, 'xml');
      const rawDir = path.join(resDir, 'raw');

      assertWidgetAssetsComplete(srcDir);
      fs.mkdirSync(nodpiDir, { recursive: true });
      fs.mkdirSync(layoutDir, { recursive: true });
      fs.mkdirSync(rawDir, { recursive: true });

      // 1. Copy all 34 widget artworks strictly to res/drawable-nodpi/ and clean any stale res/drawable/ copy
      for (const filename of EXPECTED_WIDGET_FILES) {
        const srcPath = path.join(srcDir, filename);
        const destPath = path.join(nodpiDir, filename);
        fs.copyFileSync(srcPath, destPath);
        removeIfExists(path.join(drawableDir, filename));
        const baseName = filename.replace(/\.jpg$/, '');
        removeIfExists(path.join(drawableDir, `${baseName}.jpeg`));
        removeIfExists(path.join(drawableDir, `${baseName}.png`));
      }

      // 2. Relocate widget picker preview drawables from res/drawable/ to res/drawable-nodpi/
      for (const spec of WIDGET_SPECS) {
        let relocated = false;
        if (fs.existsSync(drawableDir)) {
          for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
            const legacyPreview = path.join(drawableDir, `${spec.previewBase}${ext}`);
            if (fs.existsSync(legacyPreview)) {
              const targetExt = ext === '.jpeg' ? '.jpg' : ext;
              fs.copyFileSync(legacyPreview, path.join(nodpiDir, `${spec.previewBase}${targetExt}`));
              removeIfExists(legacyPreview);
              relocated = true;
            }
          }
        }
        if (!relocated) {
          const fallbackSrc = path.join(srcDir, spec.sourceAsset);
          if (fs.existsSync(fallbackSrc)) {
            fs.copyFileSync(fallbackSrc, path.join(nodpiDir, `${spec.previewBase}.jpg`));
          }
        }

        // 3. Generate RemoteViews-safe preview/initial layout XML & wire into widgetprovider_*.xml
        const previewLayoutPath = path.join(layoutDir, `widget_preview_${spec.lower}.xml`);
        fs.writeFileSync(previewLayoutPath, buildPreviewLayoutXml(spec), 'utf8');

        const providerXmlPath = path.join(xmlDir, `widgetprovider_${spec.lower}.xml`);
        patchWidgetProviderXml(providerXmlPath, spec);
      }

      // 4. Protect dynamic widget drawables & preview layouts from resource shrinking
      fs.writeFileSync(path.join(rawDir, 'keep.xml'), KEEP_XML, 'utf8');

      return modConfig;
    },
  ]);
}

withWidgetNodpiAssets.WIDGET_VARIANT_KEYS = WIDGET_VARIANT_KEYS;
withWidgetNodpiAssets.EXPECTED_WIDGET_FILES = EXPECTED_WIDGET_FILES;
withWidgetNodpiAssets.PREVIEW_DRAWABLE_BASES = PREVIEW_DRAWABLE_BASES;

module.exports = withWidgetNodpiAssets;
