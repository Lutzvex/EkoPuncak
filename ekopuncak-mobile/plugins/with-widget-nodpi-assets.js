// Expo Config Plugin:
// 1. Copies all 34 optimized EkoPuncak Android widget artworks (17 small + 17 wide) into
//    android/app/src/main/res/drawable-nodpi/ so Android/HyperOS never applies 3x-4x density
//    upscaling in RemoteViews RAM (eliminates "Problem loading widget" OOM crashes).
// 2. Relocates react-native-android-widget's *_preview.jpg files from res/drawable/ to
//    res/drawable-nodpi/ and cleans duplicate files from res/drawable/ to prevent AAPT2 conflicts.
const fs = require('node:fs');
const path = require('node:path');
const { withDangerousMod } = require('expo/config-plugins');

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

const PREVIEW_DRAWABLE_BASES = [
  'ekopuncaksmall_preview',
  'ekopuncakmedium_preview',
  'ekopuncaklarge_preview',
];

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

function withWidgetNodpiAssets(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;

      const srcDir = path.join(projectRoot, 'assets', 'widget');
      const resDir = path.join(platformRoot, 'app', 'src', 'main', 'res');
      const drawableDir = path.join(resDir, 'drawable');
      const nodpiDir = path.join(resDir, 'drawable-nodpi');

      assertWidgetAssetsComplete(srcDir);
      fs.mkdirSync(nodpiDir, { recursive: true });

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
      if (fs.existsSync(drawableDir)) {
        for (const previewBase of PREVIEW_DRAWABLE_BASES) {
          for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
            const legacyPreview = path.join(drawableDir, `${previewBase}${ext}`);
            if (fs.existsSync(legacyPreview)) {
              const targetExt = ext === '.jpeg' ? '.jpg' : ext;
              fs.copyFileSync(legacyPreview, path.join(nodpiDir, `${previewBase}${targetExt}`));
              removeIfExists(legacyPreview);
            }
          }
        }
      }

      return modConfig;
    },
  ]);
}

withWidgetNodpiAssets.WIDGET_VARIANT_KEYS = WIDGET_VARIANT_KEYS;
withWidgetNodpiAssets.EXPECTED_WIDGET_FILES = EXPECTED_WIDGET_FILES;

module.exports = withWidgetNodpiAssets;
