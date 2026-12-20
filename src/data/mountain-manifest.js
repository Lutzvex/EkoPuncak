/* Manifest aset kartu 57 gunung + 9 ikon UI (Web & Desktop) */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const BASE_PATH = 'assets/mountain-pack/out/';
  const CARDS = Object.freeze({
    wycheproof: 'assets/mountain-pack/out/wycheproof.png',
    nglanggeran: 'assets/mountain-pack/out/nglanggeran.png',
    kelimutu: 'assets/mountain-pack/out/kelimutu.png',
    andong: 'assets/mountain-pack/out/andong.png',
    tangkuban_perahu: 'assets/mountain-pack/out/tangkuban_perahu.png',
    salak: 'assets/mountain-pack/out/salak.png',
    bromo: 'assets/mountain-pack/out/bromo.png',
    ijen: 'assets/mountain-pack/out/ijen.png',
    prau: 'assets/mountain-pack/out/prau.png',
    papandayan: 'assets/mountain-pack/out/papandayan.png',
    cikuray: 'assets/mountain-pack/out/cikuray.png',
    merapi: 'assets/mountain-pack/out/merapi.png',
    gede: 'assets/mountain-pack/out/gede.png',
    agung: 'assets/mountain-pack/out/agung.png',
    ciremai: 'assets/mountain-pack/out/ciremai.png',
    merbabu: 'assets/mountain-pack/out/merbabu.png',
    sindoro: 'assets/mountain-pack/out/sindoro.png',
    lawu: 'assets/mountain-pack/out/lawu.png',
    sumbing: 'assets/mountain-pack/out/sumbing.png',
    slamet: 'assets/mountain-pack/out/slamet.png',
    latimojong: 'assets/mountain-pack/out/latimojong.png',
    semeru: 'assets/mountain-pack/out/semeru.png',
    rinjani: 'assets/mountain-pack/out/rinjani.png',
    fuji: 'assets/mountain-pack/out/fuji.png',
    kerinci: 'assets/mountain-pack/out/kerinci.png',
    yushan: 'assets/mountain-pack/out/yushan.png',
    kinabalu: 'assets/mountain-pack/out/kinabalu.png',
    mauna_kea: 'assets/mountain-pack/out/mauna_kea.png',
    rainier: 'assets/mountain-pack/out/rainier.png',
    whitney: 'assets/mountain-pack/out/whitney.png',
    matterhorn: 'assets/mountain-pack/out/matterhorn.png',
    mont_blanc: 'assets/mountain-pack/out/mont_blanc.png',
    carstensz: 'assets/mountain-pack/out/carstensz.png',
    vinson: 'assets/mountain-pack/out/vinson.png',
    kazbek: 'assets/mountain-pack/out/kazbek.png',
    kenya: 'assets/mountain-pack/out/kenya.png',
    damavand: 'assets/mountain-pack/out/damavand.png',
    elbrus: 'assets/mountain-pack/out/elbrus.png',
    kilimanjaro: 'assets/mountain-pack/out/kilimanjaro.png',
    logan: 'assets/mountain-pack/out/logan.png',
    denali: 'assets/mountain-pack/out/denali.png',
    chimborazo: 'assets/mountain-pack/out/chimborazo.png',
    huascaran: 'assets/mountain-pack/out/huascaran.png',
    ojos_del_salado: 'assets/mountain-pack/out/ojos_del_salado.png',
    aconcagua: 'assets/mountain-pack/out/aconcagua.png',
    lenin_peak: 'assets/mountain-pack/out/lenin_peak.png',
    jengish_chokusu: 'assets/mountain-pack/out/jengish_chokusu.png',
    shishapangma: 'assets/mountain-pack/out/shishapangma.png',
    annapurna: 'assets/mountain-pack/out/annapurna.png',
    nanga_parbat: 'assets/mountain-pack/out/nanga_parbat.png',
    manaslu: 'assets/mountain-pack/out/manaslu.png',
    cho_oyu: 'assets/mountain-pack/out/cho_oyu.png',
    makalu: 'assets/mountain-pack/out/makalu.png',
    lhotse: 'assets/mountain-pack/out/lhotse.png',
    k2: 'assets/mountain-pack/out/k2.png',
    everest: 'assets/mountain-pack/out/everest.png',
    olympus_mons: 'assets/mountain-pack/out/olympus_mons.png',
  });
  const ICONS = Object.freeze({
    icon_basecamp: 'assets/mountain-pack/out/icon_basecamp.png',
    icon_checkpoint: 'assets/mountain-pack/out/icon_checkpoint.png',
    icon_flag: 'assets/mountain-pack/out/icon_flag.png',
    icon_lock: 'assets/mountain-pack/out/icon_lock.png',
    icon_stars3: 'assets/mountain-pack/out/icon_stars3.png',
    icon_compass: 'assets/mountain-pack/out/icon_compass.png',
    icon_iceaxe: 'assets/mountain-pack/out/icon_iceaxe.png',
    icon_rocket: 'assets/mountain-pack/out/icon_rocket.png',
    icon_chest: 'assets/mountain-pack/out/icon_chest.png',
  });
  const ALL = Object.freeze({ ...CARDS, ...ICONS });
  const CARD_KEYS = Object.freeze(Object.keys(CARDS));
  const ICON_KEYS = Object.freeze(Object.keys(ICONS));

  function cardUrl(key) {
    return CARDS[key] || CARDS.wycheproof;
  }

  function iconUrl(key) {
    return ICONS[key] || '';
  }

  window.EK.mountainManifest = Object.freeze({
    BASE_PATH,
    CARDS,
    ICONS,
    ALL,
    CARD_KEYS,
    ICON_KEYS,
    cardUrl,
    iconUrl,
  });
})();
