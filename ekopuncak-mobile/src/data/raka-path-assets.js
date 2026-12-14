const ASSET_CAMPFIRE = require('../../assets/mascot/path/raka-campfire.webp');
const ASSET_MAP = require('../../assets/mascot/path/raka-map.webp');
const ASSET_CLIMB = require('../../assets/mascot/path/raka-climb.webp');
const ASSET_SUMMIT = require('../../assets/mascot/path/raka-summit.webp');
const ASSET_CHEST = require('../../assets/mascot/path/raka-chest.webp');
const ASSET_STUDY = require('../../assets/mascot/path/raka-study.webp');
const ASSET_CHART = require('../../assets/mascot/path/raka-chart.webp');
const ASSET_SPEEDRUN = require('../../assets/mascot/path/raka-speedrun.webp');
const ASSET_THUMBS_UP = require('../../assets/mascot/path/raka-thumbs-up.webp');
const ASSET_REST_O2 = require('../../assets/mascot/path/raka-rest-o2.webp');
const ASSET_SNACK = require('../../assets/mascot/path/raka-snack.webp');

export const RAKA_PATH_KEYS = Object.freeze([
  'campfire',
  'map',
  'climb',
  'summit',
  'chest',
  'study',
  'chart',
  'speedrun',
  'thumbsUp',
  'restO2',
  'snack',
]);

export const RAKA_PATH_ASSETS = Object.freeze({
  campfire: ASSET_CAMPFIRE,
  map: ASSET_MAP,
  climb: ASSET_CLIMB,
  summit: ASSET_SUMMIT,
  chest: ASSET_CHEST,
  study: ASSET_STUDY,
  chart: ASSET_CHART,
  speedrun: ASSET_SPEEDRUN,
  thumbsUp: ASSET_THUMBS_UP,
  restO2: ASSET_REST_O2,
  snack: ASSET_SNACK,
  'raka-campfire': ASSET_CAMPFIRE,
  'raka-map': ASSET_MAP,
  'raka-climb': ASSET_CLIMB,
  'raka-summit': ASSET_SUMMIT,
});

const KEY_ALIASES = Object.freeze({
  campfire: 'campfire',
  'raka-campfire': 'campfire',
  map: 'map',
  'raka-map': 'map',
  climb: 'climb',
  'raka-climb': 'climb',
  summit: 'summit',
  'raka-summit': 'summit',
  chest: 'chest',
  'raka-chest': 'chest',
  study: 'study',
  'raka-study': 'study',
  chart: 'chart',
  'raka-chart': 'chart',
  speedrun: 'speedrun',
  'raka-speedrun': 'speedrun',
  thumbsup: 'thumbsUp',
  'thumbs-up': 'thumbsUp',
  thumbs_up: 'thumbsUp',
  'raka-thumbs-up': 'thumbsUp',
  resto2: 'restO2',
  'rest-o2': 'restO2',
  rest_o2: 'restO2',
  'raka-rest-o2': 'restO2',
  snack: 'snack',
  'raka-snack': 'snack',
});

export const STEP_TO_RAKA_ASSET = Object.freeze({
  concept: 'study',
  practice: 'climb',
  applied: 'chart',
  chest: 'chest',
  review: 'restO2',
  match: 'thumbsUp',
  boss: 'summit',
  jumptest: 'speedrun',
  jump_test: 'speedrun',
  'jump-test': 'speedrun',
  jump: 'speedrun',
  speedrun: 'speedrun',
  basecamp: 'campfire',
  campfire: 'campfire',
  snack: 'snack',
  rest: 'snack',
  break: 'snack',
  map: 'map',
});

export function normalizeRakaAssetKey(key) {
  if (typeof key !== 'string') return 'campfire';
  const trimmed = key.trim();
  if (!trimmed) return 'campfire';
  if (Object.prototype.hasOwnProperty.call(RAKA_PATH_ASSETS, trimmed)) {
    return KEY_ALIASES[trimmed.toLowerCase()] || trimmed;
  }
  return KEY_ALIASES[trimmed.toLowerCase()] || 'campfire';
}

export function getRakaPathAsset(key) {
  if (typeof key === 'string') {
    const trimmed = key.trim();
    if (trimmed && Object.prototype.hasOwnProperty.call(RAKA_PATH_ASSETS, trimmed)) {
      return RAKA_PATH_ASSETS[trimmed];
    }
    const canonical = KEY_ALIASES[trimmed.toLowerCase()];
    if (canonical && Object.prototype.hasOwnProperty.call(RAKA_PATH_ASSETS, canonical)) {
      return RAKA_PATH_ASSETS[canonical];
    }
  }
  return RAKA_PATH_ASSETS.campfire;
}

export function getRakaAssetForPos(posIndex, totalPos) {
  const pos = Math.floor(Number(posIndex));
  if (!Number.isFinite(pos) || pos <= 0) return 'campfire';
  const total = Math.max(1, Math.floor(Number(totalPos) || 3));
  if (pos >= total) return 'summit';
  if (pos === 1) return 'map';
  if (total >= 6 && pos === Math.ceil(total / 2)) return 'campfire';
  if (total >= 4 && pos === total - 1) return 'snack';
  return 'climb';
}

export function getRakaAssetForStep(stepType) {
  if (typeof stepType !== 'string') return 'campfire';
  const norm = stepType.trim().toLowerCase();
  if (!norm) return 'campfire';
  return STEP_TO_RAKA_ASSET[norm] || 'campfire';
}

export default Object.freeze({
  RAKA_PATH_KEYS,
  RAKA_PATH_ASSETS,
  STEP_TO_RAKA_ASSET,
  normalizeRakaAssetKey,
  getRakaPathAsset,
  getRakaAssetForPos,
  getRakaAssetForStep,
});
