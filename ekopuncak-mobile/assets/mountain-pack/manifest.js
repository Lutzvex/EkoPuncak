/* Static Metro require() map for all 57 mountain cards and 9 UI icons */
export const MOUNTAIN_CARDS = {
  wycheproof: require('./wycheproof.png'),
  nglanggeran: require('./nglanggeran.png'),
  kelimutu: require('./kelimutu.png'),
  andong: require('./andong.png'),
  tangkuban_perahu: require('./tangkuban_perahu.png'),
  salak: require('./salak.png'),
  bromo: require('./bromo.png'),
  ijen: require('./ijen.png'),
  prau: require('./prau.png'),
  papandayan: require('./papandayan.png'),
  cikuray: require('./cikuray.png'),
  merapi: require('./merapi.png'),
  gede: require('./gede.png'),
  agung: require('./agung.png'),
  ciremai: require('./ciremai.png'),
  merbabu: require('./merbabu.png'),
  sindoro: require('./sindoro.png'),
  lawu: require('./lawu.png'),
  sumbing: require('./sumbing.png'),
  slamet: require('./slamet.png'),
  latimojong: require('./latimojong.png'),
  semeru: require('./semeru.png'),
  rinjani: require('./rinjani.png'),
  fuji: require('./fuji.png'),
  kerinci: require('./kerinci.png'),
  yushan: require('./yushan.png'),
  kinabalu: require('./kinabalu.png'),
  mauna_kea: require('./mauna_kea.png'),
  rainier: require('./rainier.png'),
  whitney: require('./whitney.png'),
  matterhorn: require('./matterhorn.png'),
  mont_blanc: require('./mont_blanc.png'),
  carstensz: require('./carstensz.png'),
  vinson: require('./vinson.png'),
  kazbek: require('./kazbek.png'),
  kenya: require('./kenya.png'),
  damavand: require('./damavand.png'),
  elbrus: require('./elbrus.png'),
  kilimanjaro: require('./kilimanjaro.png'),
  logan: require('./logan.png'),
  denali: require('./denali.png'),
  chimborazo: require('./chimborazo.png'),
  huascaran: require('./huascaran.png'),
  ojos_del_salado: require('./ojos_del_salado.png'),
  aconcagua: require('./aconcagua.png'),
  lenin_peak: require('./lenin_peak.png'),
  jengish_chokusu: require('./jengish_chokusu.png'),
  shishapangma: require('./shishapangma.png'),
  annapurna: require('./annapurna.png'),
  nanga_parbat: require('./nanga_parbat.png'),
  manaslu: require('./manaslu.png'),
  cho_oyu: require('./cho_oyu.png'),
  makalu: require('./makalu.png'),
  lhotse: require('./lhotse.png'),
  k2: require('./k2.png'),
  everest: require('./everest.png'),
  olympus_mons: require('./olympus_mons.png'),
};

export const MOUNTAIN_ICONS = {
  icon_basecamp: require('./icon_basecamp.png'),
  icon_checkpoint: require('./icon_checkpoint.png'),
  icon_flag: require('./icon_flag.png'),
  icon_lock: require('./icon_lock.png'),
  icon_stars3: require('./icon_stars3.png'),
  icon_compass: require('./icon_compass.png'),
  icon_iceaxe: require('./icon_iceaxe.png'),
  icon_rocket: require('./icon_rocket.png'),
  icon_chest: require('./icon_chest.png'),
};

export const MOUNTAIN_ASSETS = {
  ...MOUNTAIN_CARDS,
  ...MOUNTAIN_ICONS,
};

export function getMountainCardAsset(key) {
  return MOUNTAIN_CARDS[key] || MOUNTAIN_CARDS.wycheproof;
}

export function getMountainIconAsset(key) {
  return MOUNTAIN_ICONS[key] || null;
}

export default MOUNTAIN_ASSETS;
