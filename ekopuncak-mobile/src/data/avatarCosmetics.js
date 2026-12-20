// Katalog Border Avatar & Badge Pencapaian Khusus
import { MOUNTAIN_BY_ID, sanitizeExpeditionProgress } from './mountains-expedition';

export const DEFAULT_INNER_RATIO = 0.78;

export const TEACHER_AUTO_UNLOCK_IDS = Object.freeze([
  'penakluk_puncak',
  'cendekiawan_ekonomi',
  'legenda_zamrud',
]);

export const BORDER_ASSETS = Object.freeze({
  penakluk_puncak: require('../../assets/avatar-borders/01_Border_Penakluk_Puncak.png'),
  api_streak: require('../../assets/avatar-borders/02_Border_Api_Streak.png'),
  pakar_hots: require('../../assets/avatar-borders/03_Border_Pakar_HOTS.png'),
  kilat_speedrun: require('../../assets/avatar-borders/04_Border_Kilat_Speedrun.png'),
  juara_quiz_battle: require('../../assets/avatar-borders/05_Border_Juara_Quiz_Battle.png'),
  cendekiawan_ekonomi: require('../../assets/avatar-borders/06_Border_Cendekiawan_Ekonomi.png'),
  akurasi_sempurna: require('../../assets/avatar-borders/07_Border_Akurasi_Sempurna.png'),
  legenda_zamrud: require('../../assets/avatar-borders/08_Border_Legenda_Zamrud.png'),
  penguasa_berlian: require('../../assets/avatar-borders/09_Border_Penguasa_Berlian.png'),
  mahkota_zenit: require('../../assets/avatar-borders/10_Border_Mahkota_Zenit.png'),
  puncak_everest: require('../../assets/avatar-borders/11_Border_Puncak_Everest.png'),
  olympus_mons: require('../../assets/avatar-borders/12_Border_Olympus_Mons.png'),
  juara_season: require('../../assets/avatar-borders/13_Border_Juara_Season.png'),
  maestro_840_hots: require('../../assets/avatar-borders/14_Border_Maestro_840_HOTS.png'),
  raja_ekspedisi: require('../../assets/avatar-borders/15_Border_Raja_Ekspedisi.png'),
  jawara_utbk: require('../../assets/avatar-borders/16_Border_Jawara_UTBK.png'),
  veteran_musim: require('../../assets/avatar-borders/17_Border_Veteran_Musim.png'),
  bintang_ruang_belajar: require('../../assets/avatar-borders/18_Border_Bintang_Ruang_Belajar.png'),
});

export const BADGE_ASSETS = Object.freeze({
  penakluk_puncak: require('../../assets/avatar-badges/01_Badge_Penakluk_Puncak.png'),
  api_streak: require('../../assets/avatar-badges/02_Badge_Api_Streak.png'),
  pakar_hots: require('../../assets/avatar-badges/03_Badge_Pakar_HOTS.png'),
  kilat_speedrun: require('../../assets/avatar-badges/04_Badge_Kilat_Speedrun.png'),
  juara_quiz_battle: require('../../assets/avatar-badges/05_Badge_Juara_Quiz_Battle.png'),
  cendekiawan_ekonomi: require('../../assets/avatar-badges/06_Badge_Cendekiawan_Ekonomi.png'),
  akurasi_sempurna: require('../../assets/avatar-badges/07_Badge_Akurasi_Sempurna.png'),
  legenda_zamrud: require('../../assets/avatar-badges/08_Badge_Legenda_Zamrud.png'),
  penguasa_berlian: require('../../assets/avatar-badges/09_Badge_Penguasa_Berlian.png'),
  mahkota_zenit: require('../../assets/avatar-badges/10_Badge_Mahkota_Zenit.png'),
  puncak_everest: require('../../assets/avatar-badges/11_Badge_Puncak_Everest.png'),
  olympus_mons: require('../../assets/avatar-badges/12_Badge_Olympus_Mons.png'),
  juara_season: require('../../assets/avatar-badges/13_Badge_Juara_Season.png'),
  maestro_840_hots: require('../../assets/avatar-badges/14_Badge_Maestro_840_HOTS.png'),
  raja_ekspedisi: require('../../assets/avatar-badges/15_Badge_Raja_Ekspedisi.png'),
  jawara_utbk: require('../../assets/avatar-badges/16_Badge_Jawara_UTBK.png'),
  veteran_musim: require('../../assets/avatar-badges/17_Badge_Veteran_Musim.png'),
  bintang_ruang_belajar: require('../../assets/avatar-badges/18_Badge_Bintang_Ruang_Belajar.png'),
});

export const COSMETIC_ITEMS = Object.freeze([
  Object.freeze({
    id: 'penakluk_puncak',
    order: 1,
    name: 'Penakluk Puncak',
    shortName: 'Penakluk Puncak',
    accent: '#059669',
    innerRatio: 0.78,
    borderFile: '01_Border_Penakluk_Puncak.png',
    badgeFile: '01_Badge_Penakluk_Puncak.png',
    requirement: 'Selesaikan minimal 1 gunung penuh hingga Puncak di mode Naik Gunung.',
    target: 1,
    unit: 'Gunung',
  }),
  Object.freeze({
    id: 'api_streak',
    order: 2,
    name: 'Penjaga Api Streak',
    shortName: 'Api Streak',
    accent: '#EA580C',
    innerRatio: 0.78,
    borderFile: '02_Border_Api_Streak.png',
    badgeFile: '02_Badge_Api_Streak.png',
    requirement: 'Capai streak belajar minimal 7 hari beruntun.',
    target: 7,
    unit: 'Hari Streak',
  }),
  Object.freeze({
    id: 'pakar_hots',
    order: 3,
    name: 'Pakar Soal HOTS',
    shortName: 'Pakar HOTS',
    accent: '#2563EB',
    innerRatio: 0.78,
    borderFile: '03_Border_Pakar_HOTS.png',
    badgeFile: '03_Badge_Pakar_HOTS.png',
    requirement: 'Selesaikan minimal 25 soal Bank Soal HOTS dengan akurasi ≥ 80%.',
    target: 25,
    unit: 'Soal HOTS',
  }),
  Object.freeze({
    id: 'kilat_speedrun',
    order: 4,
    name: 'Kilat Speedrun',
    shortName: 'Kilat Speedrun',
    accent: '#0891B2',
    innerRatio: 0.78,
    borderFile: '04_Border_Kilat_Speedrun.png',
    badgeFile: '04_Badge_Kilat_Speedrun.png',
    requirement: 'Tuntaskan pos tryout/gunung ≤ 90 detik dengan skor ≥ 80%.',
    target: 1,
    unit: 'Speedrun',
  }),
  Object.freeze({
    id: 'juara_quiz_battle',
    order: 5,
    name: 'Juara Quiz Battle',
    shortName: 'Juara Battle',
    accent: '#DC2626',
    innerRatio: 0.78,
    borderFile: '05_Border_Juara_Quiz_Battle.png',
    badgeFile: '05_Badge_Juara_Quiz_Battle.png',
    requirement: 'Menang minimal 1 kali di Quiz Battle Live / Ruang Belajar.',
    target: 1,
    unit: 'Menang Battle',
  }),
  Object.freeze({
    id: 'cendekiawan_ekonomi',
    order: 6,
    name: 'Cendekiawan Ekonomi',
    shortName: 'Cendekiawan',
    accent: '#047857',
    innerRatio: 0.78,
    borderFile: '06_Border_Cendekiawan_Ekonomi.png',
    badgeFile: '06_Badge_Cendekiawan_Ekonomi.png',
    requirement: 'Tuntaskan bacaan/modul minimal 5 bab Buku Paket & Materi.',
    target: 5,
    unit: 'Bab Materi',
  }),
  Object.freeze({
    id: 'akurasi_sempurna',
    order: 7,
    name: 'Akurasi Sempurna',
    shortName: 'Akurasi 100%',
    accent: '#7C3AED',
    innerRatio: 0.78,
    borderFile: '07_Border_Akurasi_Sempurna.png',
    badgeFile: '07_Badge_Akurasi_Sempurna.png',
    requirement: 'Raih nilai sempurna 100% pada satu sesi Pos Gunung / Tryout / Kuis.',
    target: 100,
    unit: '% Skor',
  }),
  Object.freeze({
    id: 'legenda_zamrud',
    order: 8,
    name: 'Legenda Liga Zamrud',
    shortName: 'Liga Zamrud',
    accent: '#10B981',
    innerRatio: 0.78,
    borderFile: '08_Border_Legenda_Zamrud.png',
    badgeFile: '08_Badge_Legenda_Zamrud.png',
    requirement: 'Tembus kasta Liga Zamrud (minimal 35.000 Season XP).',
    target: 35000,
    unit: 'Season XP',
  }),
  Object.freeze({
    id: 'penguasa_berlian',
    order: 9,
    name: 'Penguasa Berlian',
    shortName: 'Liga Berlian',
    accent: '#0284C7',
    innerRatio: 0.78,
    borderFile: '09_Border_Penguasa_Berlian.png',
    badgeFile: '09_Badge_Penguasa_Berlian.png',
    requirement: 'Tembus kasta Liga Berlian (minimal 60.000 Season XP).',
    target: 60000,
    unit: 'Season XP',
  }),
  Object.freeze({
    id: 'mahkota_zenit',
    order: 10,
    name: 'Mahkota Zenit',
    shortName: 'Liga Zenit',
    accent: '#9333EA',
    innerRatio: 0.68,
    borderFile: '10_Border_Mahkota_Zenit.png',
    badgeFile: '10_Badge_Mahkota_Zenit.png',
    requirement: 'Tembus kasta tertinggi Liga Zenit (minimal 100.000 Season XP).',
    target: 100000,
    unit: 'Season XP',
  }),
  Object.freeze({
    id: 'puncak_everest',
    order: 11,
    name: 'Puncak Everest',
    shortName: 'Everest',
    accent: '#0EA5E9',
    innerRatio: 0.78,
    borderFile: '11_Border_Puncak_Everest.png',
    badgeFile: '11_Badge_Puncak_Everest.png',
    requirement: 'Taklukkan puncak Gunung Everest di mode Naik Gunung.',
    target: 1,
    unit: 'Puncak',
  }),
  Object.freeze({
    id: 'olympus_mons',
    order: 12,
    name: 'Olympus Mons',
    shortName: 'Olympus Mons',
    accent: '#DC2626',
    innerRatio: 0.78,
    borderFile: '12_Border_Olympus_Mons.png',
    badgeFile: '12_Badge_Olympus_Mons.png',
    requirement: 'Taklukkan puncak Olympus Mons di mode Naik Gunung.',
    target: 1,
    unit: 'Puncak',
  }),
  Object.freeze({
    id: 'juara_season',
    order: 13,
    name: 'Juara Season',
    shortName: 'Juara Season',
    accent: '#D97706',
    innerRatio: 0.78,
    borderFile: '13_Border_Juara_Season.png',
    badgeFile: '13_Badge_Juara_Season.png',
    requirement: 'Tuntaskan minimal 1 Season penuh dengan Lencana Riwayat Season.',
    target: 1,
    unit: 'Season',
  }),
  Object.freeze({
    id: 'maestro_840_hots',
    order: 14,
    name: 'Maestro 840 HOTS',
    shortName: 'Maestro HOTS',
    accent: '#1D4ED8',
    innerRatio: 0.78,
    borderFile: '14_Border_Maestro_840_HOTS.png',
    badgeFile: '14_Badge_Maestro_840_HOTS.png',
    requirement: 'Selesaikan minimal 250 soal Bank Soal HOTS dengan akurasi ≥ 80%.',
    target: 250,
    unit: 'Soal HOTS',
  }),
  Object.freeze({
    id: 'raja_ekspedisi',
    order: 15,
    name: 'Raja Ekspedisi',
    shortName: 'Raja Ekspedisi',
    accent: '#059669',
    innerRatio: 0.66,
    borderFile: '15_Border_Raja_Ekspedisi.png',
    badgeFile: '15_Badge_Raja_Ekspedisi.png',
    requirement: 'Raih 3 bintang penuh pada minimal 10 gunung di mode Naik Gunung.',
    target: 10,
    unit: 'Gunung 3★',
  }),
  Object.freeze({
    id: 'jawara_utbk',
    order: 16,
    name: 'Jawara TKA Ekonomi',
    shortName: 'Jawara TKA',
    accent: '#0D9488',
    innerRatio: 0.76,
    borderFile: '16_Border_Jawara_UTBK.png',
    badgeFile: '16_Badge_Jawara_UTBK.png',
    requirement: 'Tuntaskan Simulasi Tryout / Paket TKA Ekonomi & Seleksi Mandiri PTN dengan skor ≥ 80%.',
    target: 80,
    unit: '% Skor',
  }),
  Object.freeze({
    id: 'veteran_musim',
    order: 17,
    name: 'Veteran Musim',
    shortName: 'Veteran Musim',
    accent: '#CA8A04',
    innerRatio: 0.74,
    borderFile: '17_Border_Veteran_Musim.png',
    badgeFile: '17_Badge_Veteran_Musim.png',
    requirement: 'Tuntaskan minimal 3 Season kompetisi di Riwayat Season.',
    target: 3,
    unit: 'Season',
  }),
  Object.freeze({
    id: 'bintang_ruang_belajar',
    order: 18,
    name: 'Bintang Ruang Belajar',
    shortName: 'Bintang Ruang',
    accent: '#0891B2',
    innerRatio: 0.74,
    borderFile: '18_Border_Bintang_Ruang_Belajar.png',
    badgeFile: '18_Badge_Bintang_Ruang_Belajar.png',
    requirement: 'Capai streak belajar 30 hari beruntun atau menangkan 3 sesi Ruang Belajar.',
    target: 30,
    unit: 'Hari / Sesi',
  }),
]);

export const EMERALD_MIN_SEASON_XP = 35000;
export const DIAMOND_MIN_SEASON_XP = 60000;
export const ZENITH_MIN_SEASON_XP = 100000;
export const STRICT_RECONCILED_IDS = Object.freeze([
  'legenda_zamrud',
  'penguasa_berlian',
  'mahkota_zenit',
]);
const STRICT_RECONCILED_SET = new Set(STRICT_RECONCILED_IDS);

export const COSMETIC_BY_ID = Object.freeze(
  COSMETIC_ITEMS.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {})
);

export function getCosmeticById(id) {
  const key = String(id || '').trim();
  return key && COSMETIC_BY_ID[key] ? COSMETIC_BY_ID[key] : null;
}

export function sanitizeCosmeticId(id) {
  const key = String(id || '').trim();
  return key && COSMETIC_BY_ID[key] ? key : null;
}

export function getBorderAsset(id) {
  const key = sanitizeCosmeticId(id);
  return key ? BORDER_ASSETS[key] : null;
}

export function getBadgeAsset(id) {
  const key = sanitizeCosmeticId(id);
  return key ? BADGE_ASSETS[key] : null;
}

export function getBorderInnerRatio(id) {
  const item = getCosmeticById(id);
  const ratio = item ? Number(item.innerRatio) : DEFAULT_INNER_RATIO;
  return Number.isFinite(ratio) && ratio >= 0.5 && ratio <= 0.9 ? ratio : DEFAULT_INNER_RATIO;
}

export function localizeCosmetic(itemOrId, translateFn) {
  const item = typeof itemOrId === 'string' ? getCosmeticById(itemOrId) : itemOrId;
  if (!item) return { name: '', shortName: '', requirement: '' };
  const lookup = (key, fb) => {
    if (typeof translateFn !== 'function') return fb;
    try {
      const val = translateFn(key);
      return val && val !== key ? val : fb;
    } catch (e) {
      return fb;
    }
  };
  const name = lookup(`cosmetic.${item.id}.name`, item.name);
  const requirement = lookup(`cosmetic.${item.id}.req`, item.requirement);
  return {
    name,
    shortName: name,
    requirement,
  };
}

function normalizeLeagueTierKey(raw) {
  if (raw && typeof raw === 'object') {
    raw = raw.id || raw.slug || raw.leagueTier || raw.finalTierId || raw.tierId || raw.name || '';
  }
  const s = String(raw || '').toLowerCase().trim();
  if (s.includes('zenit') || s.includes('zenith')) return 'zenith';
  if (s.includes('berlian') || s.includes('diamond')) return 'diamond';
  if (s.includes('zamrud') || s.includes('emerald')) return 'emerald';
  if (s.includes('safir') || s.includes('sapphire')) return 'sapphire';
  if (s.includes('emas') || s.includes('gold')) return 'gold';
  if (s.includes('perak') || s.includes('silver')) return 'silver';
  return 'bronze';
}

export function extractEquippedCosmetics(userOrCfg) {
  const obj = userOrCfg && typeof userOrCfg === 'object' ? userOrCfg : {};
  if (obj.role === 'teacher') {
    return { equipped_border: null, equipped_badge: null, unlocked_cosmetics: [] };
  }
  const cfg =
    (obj.avatarConfig && typeof obj.avatarConfig === 'object' ? obj.avatarConfig : null) ||
    (obj.avatar_config && typeof obj.avatar_config === 'object' ? obj.avatar_config : null) ||
    obj;
  const equipped_border = sanitizeCosmeticId(
    cfg.equipped_border !== undefined ? cfg.equipped_border : obj.equipped_border
  );
  const equipped_badge = sanitizeCosmeticId(
    cfg.equipped_badge !== undefined ? cfg.equipped_badge : obj.equipped_badge
  );
  const rawUnlocked = Array.isArray(cfg.unlocked_cosmetics)
    ? cfg.unlocked_cosmetics
    : Array.isArray(obj.unlocked_cosmetics)
      ? obj.unlocked_cosmetics
      : [];
  const unlocked_cosmetics = Array.from(
    new Set(rawUnlocked.map(sanitizeCosmeticId).filter(Boolean))
  );
  return { equipped_border, equipped_badge, unlocked_cosmetics };
}

function extractMetrics(stateOrUser) {
  const isFullState = Boolean(
    stateOrUser &&
    typeof stateOrUser === 'object' &&
    ('user' in stateOrUser || 'mountainExpeditionProgress' in stateOrUser || 'questionAttempts' in stateOrUser)
  );
  const S = isFullState ? stateOrUser : { user: stateOrUser || {} };
  const usr = (S && S.user) || {};
  const isTeacher = usr.role === 'teacher';

  const expProg = sanitizeExpeditionProgress(S.mountainExpeditionProgress || usr.mountain_expedition_progress || {});
  const mtnBag = expProg && expProg.mountains && typeof expProg.mountains === 'object' ? expProg.mountains : expProg;
  let conqueredMountains = 0;
  let fullStarMountains = 0;
  let conqueredEverest = false;
  let conqueredOlympus = false;
  let speedrunWin = false;
  let bestSessionPct = 0;

  if (mtnBag && typeof mtnBag === 'object') {
    Object.entries(mtnBag).forEach(([k, m]) => {
      if (k === 'unlockedRewards' || k === 'seenStories' || k === 'mountains' || !m || typeof m !== 'object') return;
      const stars = Number(m.stars) || 0;
      const pos = Array.isArray(m.completedPos) ? m.completedPos.length : Number(m.completedPos) || 0;
      const normKey = String(k || '').toLowerCase().trim();
      const meta = MOUNTAIN_BY_ID[normKey] || null;
      const reqPos = meta && Number(meta.postCount) > 0 ? Number(meta.postCount) : 3;
      const isConquered = stars >= 1 || Boolean(m.conqueredAt) || pos >= reqPos;
      if (isConquered) {
        conqueredMountains += 1;
        if (normKey === 'everest') conqueredEverest = true;
        if (normKey === 'olympus_mons') conqueredOlympus = true;
      }
      if (stars >= 3) {
        fullStarMountains += 1;
      }
      const bestMs = Number(m.bestTimeMs) || 0;
      if (bestMs > 0 && bestMs <= 90000 && stars >= 2) {
        speedrunWin = true;
      }
      if (m.posAccuracy && typeof m.posAccuracy === 'object') {
        Object.values(m.posAccuracy).forEach((acc) => {
          const v = Number(acc) || 0;
          if (v > bestSessionPct) bestSessionPct = v;
        });
      }
      if (stars >= 3 && bestSessionPct < 95) {
        bestSessionPct = Math.max(bestSessionPct, 95);
      }
    });
  }

  if (S.mountain && typeof S.mountain === 'object') {
    Object.values(S.mountain).forEach((t) => {
      if (!t || typeof t !== 'object') return;
      if (Number(t.summits) >= 1) conqueredMountains = Math.max(conqueredMountains, Number(t.summits));
      const bestMs = Number(t.best) || 0;
      if (bestMs > 0 && bestMs <= 90000) speedrunWin = true;
    });
  }

  const streak = Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0);

  const qa = S.questionAttempts && typeof S.questionAttempts === 'object' ? S.questionAttempts : {};
  let hotsAnswered = 0;
  let hotsCorrect = 0;
  let tryoutAnswered = 0;
  let tryoutCorrect = 0;
  Object.entries(qa).forEach(([subCode, grp]) => {
    if (!grp || typeof grp !== 'object') return;
    const subUpper = String(subCode || '').toUpperCase();
    const isUtbkSub = subUpper.includes('UTBK') || subUpper.startsWith('TRYOUT');
    Object.values(grp).forEach((item) => {
      if (!item || typeof item !== 'object') return;
      hotsAnswered += 1;
      const ok = item.isCorrect === true || item.correct === true;
      if (ok) hotsCorrect += 1;
      if (item.mode === 'tryout' || isUtbkSub) {
        tryoutAnswered += 1;
        if (ok) tryoutCorrect += 1;
      }
    });
  });
  const hotsAccuracy = hotsAnswered > 0 ? Math.round((hotsCorrect / hotsAnswered) * 100) : 0;
  const tryoutAttemptAcc = tryoutAnswered > 0 ? Math.round((tryoutCorrect / tryoutAnswered) * 100) : 0;

  const ch = S.challenges && typeof S.challenges === 'object' ? S.challenges : {};
  if (ch.speedrunFastWin) speedrunWin = true;
  const srBest = ch.speedrunBest && typeof ch.speedrunBest === 'object' ? Object.values(ch.speedrunBest) : [];
  if (srBest.some((v) => Number(v) >= 5)) speedrunWin = true;

  const badgesList = Array.isArray(S.badges) ? S.badges : [];
  const counters = S.counters && typeof S.counters === 'object' ? S.counters : {};
  const battleWins = Math.max(
    badgesList.includes('juara-battle') ? 1 : 0,
    Number(counters.battleWins) || 0,
    Number(counters.battleWeek) || 0,
    Number(ch.quizBattleWins) || 0
  );
  const customRoomsCount = S.rooms && Array.isArray(S.rooms.custom) ? S.rooms.custom.length : 0;
  const roomActivityCount = Math.max(
    battleWins,
    Number(counters.roomSessions) || 0,
    Number(counters.pomodoroDone) || 0,
    customRoomsCount
  );

  const pdfsRead = Array.isArray(S.pdfsRead) ? S.pdfsRead : [];
  const chaptersMap = S.chapters && typeof S.chapters === 'object' ? S.chapters : {};
  const completedChapterKeys = new Set();
  pdfsRead.forEach((id) => {
    if (id) completedChapterKeys.add(`pdf:${String(id)}`);
  });
  let masteredChapters = 0;
  Object.entries(chaptersMap).forEach(([cid, rec]) => {
    const sc = Number(rec && (rec.bestScore ?? rec.score)) || 0;
    if (sc > bestSessionPct) bestSessionPct = sc;
    if (sc >= 80) {
      masteredChapters += 1;
      completedChapterKeys.add(`ch:${cid}`);
    }
  });
  const booksCompleted = Math.max(
    pdfsRead.length,
    masteredChapters,
    Math.min(completedChapterKeys.size, pdfsRead.length + masteredChapters)
  );

  const subRes = S.subchapterResults && typeof S.subchapterResults === 'object' ? S.subchapterResults : {};
  let utbkBestPct = Number(counters.utbkTryoutBestPct) || 0;
  Object.entries(subRes).forEach(([code, rec]) => {
    if (!rec || typeof rec !== 'object') return;
    const sc = Number(rec.bestScorePercent ?? rec.scorePercent ?? rec.bestScore ?? rec.score ?? rec.accuracy) || 0;
    if (sc > bestSessionPct) bestSessionPct = sc;
    const codeUp = String(code || '').toUpperCase();
    const pkgUp = String(rec.packageCode || rec.package_code || '').toUpperCase();
    if (rec.mode === 'tryout' || codeUp.includes('UTBK') || codeUp.startsWith('TRYOUT') || pkgUp.includes('UTBK')) {
      if (sc > utbkBestPct) utbkBestPct = sc;
    }
  });
  if (tryoutAnswered >= 15 && tryoutAttemptAcc > utbkBestPct) {
    utbkBestPct = tryoutAttemptAcc;
  }
  if (Number(counters.perfectScoreCount) >= 1) bestSessionPct = 100;
  bestSessionPct = Math.min(100, Math.round(bestSessionPct));
  utbkBestPct = Math.min(100, Math.round(utbkBestPct));

  const xp = Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0);
  const seasonObj = S.season && typeof S.season === 'object' ? S.season : {};
  const seasonHistory = Array.isArray(seasonObj.history)
    ? seasonObj.history
    : Array.isArray(usr.season_history)
      ? usr.season_history
      : Array.isArray(usr.seasonHistory)
        ? usr.seasonHistory
        : [];
  const seasonHistoryCount = seasonHistory.length;

  const currentSeasonXp = Math.max(
    0,
    Math.floor(Number(seasonObj.seasonXp) || 0),
    Math.floor(Number(seasonObj.xp) || 0),
    Math.floor(Number(usr.seasonXp) || 0),
    Math.floor(Number(usr.season_xp) || 0)
  );
  let bestSeasonXp = currentSeasonXp;

  seasonHistory.forEach((entry) => {
    if (!entry || typeof entry !== 'object') return;
    const hXp = Math.max(
      0,
      Math.floor(Number(entry.finalSeasonXp ?? entry.final_season_xp ?? entry.finalXp ?? entry.seasonXp ?? entry.xp) || 0)
    );
    if (hXp > bestSeasonXp) bestSeasonXp = hXp;
  });

  const reachedEmerald = bestSeasonXp >= EMERALD_MIN_SEASON_XP;
  const reachedDiamond = bestSeasonXp >= DIAMOND_MIN_SEASON_XP;
  const reachedZenith = bestSeasonXp >= ZENITH_MIN_SEASON_XP;

  return {
    isTeacher,
    conqueredMountains,
    fullStarMountains,
    conqueredEverest,
    conqueredOlympus,
    streak,
    hotsAnswered,
    hotsCorrect,
    hotsAccuracy,
    speedrunWin,
    battleWins,
    roomActivityCount,
    booksCompleted,
    bestSessionPct,
    utbkBestPct,
    xp,
    currentSeasonXp,
    bestSeasonXp,
    reachedEmerald,
    reachedDiamond,
    reachedZenith,
    seasonHistoryCount,
  };
}

export function evaluateCosmetics(stateOrUser) {
  const isFullState = Boolean(
    stateOrUser && typeof stateOrUser === 'object' && ('user' in stateOrUser || 'mountainExpeditionProgress' in stateOrUser)
  );
  const usr = isFullState ? (stateOrUser.user || {}) : (stateOrUser || {});
  const prev = extractEquippedCosmetics(usr);
  const prevSet = new Set(prev.unlocked_cosmetics);
  const m = extractMetrics(stateOrUser);

  const progressById = {};
  const unlockedSet = new Set(prevSet);

  if (m.isTeacher) {
    TEACHER_AUTO_UNLOCK_IDS.forEach((id) => unlockedSet.add(id));
  }

  const checks = {
    penakluk_puncak: () => {
      const earned = m.conqueredMountains >= 1 || m.isTeacher;
      const cur = Math.min(1, m.conqueredMountains);
      return {
        earned,
        current: cur,
        target: 1,
        pct: earned ? 100 : Math.round((cur / 1) * 100),
        progressText: m.isTeacher ? 'Terbuka otomatis (Portal Guru)' : `${m.conqueredMountains}/1 Gunung Tuntas`,
      };
    },
    api_streak: () => {
      const earned = m.streak >= 7;
      const cur = Math.min(7, m.streak);
      return {
        earned,
        current: cur,
        target: 7,
        pct: earned ? 100 : Math.round((cur / 7) * 100),
        progressText: `${m.streak}/7 Hari Streak`,
      };
    },
    pakar_hots: () => {
      const earned = m.hotsAnswered >= 25 && m.hotsAccuracy >= 80;
      const cur = Math.min(25, m.hotsAnswered);
      const pct = earned ? 100 : Math.min(95, Math.round((cur / 25) * 100));
      return {
        earned,
        current: cur,
        target: 25,
        pct,
        progressText: `${m.hotsAnswered}/25 Soal HOTS · ${m.hotsAccuracy}% akurat`,
      };
    },
    kilat_speedrun: () => {
      const earned = Boolean(m.speedrunWin);
      return {
        earned,
        current: earned ? 1 : 0,
        target: 1,
        pct: earned ? 100 : 0,
        progressText: earned ? '1/1 Tuntas ≤ 90 dtk' : '0/1 Pos ≤ 90 dtk (≥ 80%)',
      };
    },
    juara_quiz_battle: () => {
      const earned = m.battleWins >= 1;
      return {
        earned,
        current: Math.min(1, m.battleWins),
        target: 1,
        pct: earned ? 100 : 0,
        progressText: `${Math.min(1, m.battleWins)}/1 Menang Quiz Battle`,
      };
    },
    cendekiawan_ekonomi: () => {
      const earned = m.booksCompleted >= 5 || m.isTeacher;
      const cur = Math.min(5, m.booksCompleted);
      return {
        earned,
        current: cur,
        target: 5,
        pct: earned ? 100 : Math.round((cur / 5) * 100),
        progressText: m.isTeacher ? 'Terbuka otomatis (Portal Guru)' : `${m.booksCompleted}/5 Bab Materi`,
      };
    },
    akurasi_sempurna: () => {
      const earned = m.bestSessionPct >= 100;
      return {
        earned,
        current: m.bestSessionPct,
        target: 100,
        pct: earned ? 100 : Math.min(99, m.bestSessionPct),
        progressText: `Skor Terbaik ${m.bestSessionPct}%/100%`,
      };
    },
    legenda_zamrud: () => {
      const earned = !m.isTeacher && m.reachedEmerald;
      const cur = Math.min(EMERALD_MIN_SEASON_XP, m.bestSeasonXp);
      return {
        earned,
        current: earned ? EMERALD_MIN_SEASON_XP : cur,
        target: EMERALD_MIN_SEASON_XP,
        pct: earned ? 100 : Math.round((cur / EMERALD_MIN_SEASON_XP) * 100),
        progressText: `${m.bestSeasonXp.toLocaleString('id-ID')}/35.000 Season XP`,
      };
    },
    penguasa_berlian: () => {
      const earned = !m.isTeacher && m.reachedDiamond;
      const cur = Math.min(DIAMOND_MIN_SEASON_XP, m.bestSeasonXp);
      return {
        earned,
        current: earned ? DIAMOND_MIN_SEASON_XP : cur,
        target: DIAMOND_MIN_SEASON_XP,
        pct: earned ? 100 : Math.round((cur / DIAMOND_MIN_SEASON_XP) * 100),
        progressText: `${m.bestSeasonXp.toLocaleString('id-ID')}/60.000 Season XP`,
      };
    },
    mahkota_zenit: () => {
      const earned = !m.isTeacher && m.reachedZenith;
      const cur = Math.min(ZENITH_MIN_SEASON_XP, m.bestSeasonXp);
      return {
        earned,
        current: earned ? ZENITH_MIN_SEASON_XP : cur,
        target: ZENITH_MIN_SEASON_XP,
        pct: earned ? 100 : Math.round((cur / ZENITH_MIN_SEASON_XP) * 100),
        progressText: `${m.bestSeasonXp.toLocaleString('id-ID')}/100.000 Season XP`,
      };
    },
    puncak_everest: () => {
      const earned = !m.isTeacher && m.conqueredEverest;
      return {
        earned,
        current: earned ? 1 : 0,
        target: 1,
        pct: earned ? 100 : 0,
        progressText: earned ? '1/1 Everest Tuntas' : '0/1 Puncak Everest',
      };
    },
    olympus_mons: () => {
      const earned = !m.isTeacher && m.conqueredOlympus;
      return {
        earned,
        current: earned ? 1 : 0,
        target: 1,
        pct: earned ? 100 : 0,
        progressText: earned ? '1/1 Olympus Mons Tuntas' : '0/1 Puncak Olympus Mons',
      };
    },
    juara_season: () => {
      const earned = !m.isTeacher && m.seasonHistoryCount >= 1;
      const cur = Math.min(1, m.seasonHistoryCount);
      return {
        earned,
        current: cur,
        target: 1,
        pct: earned ? 100 : 0,
        progressText: `${cur}/1 Riwayat Season`,
      };
    },
    maestro_840_hots: () => {
      const earned = !m.isTeacher && m.hotsAnswered >= 250 && m.hotsAccuracy >= 80;
      const cur = Math.min(250, m.hotsAnswered);
      const pct = earned ? 100 : Math.min(95, Math.round((cur / 250) * 100));
      return {
        earned,
        current: cur,
        target: 250,
        pct,
        progressText: `${m.hotsAnswered}/250 Soal HOTS · ${m.hotsAccuracy}% akurat`,
      };
    },
    raja_ekspedisi: () => {
      const earned = !m.isTeacher && m.fullStarMountains >= 10;
      const cur = Math.min(10, m.fullStarMountains);
      return {
        earned,
        current: cur,
        target: 10,
        pct: earned ? 100 : Math.round((cur / 10) * 100),
        progressText: `${m.fullStarMountains}/10 Gunung 3★`,
      };
    },
    jawara_utbk: () => {
      const earned = !m.isTeacher && m.utbkBestPct >= 80;
      const cur = Math.min(80, m.utbkBestPct);
      return {
        earned,
        current: cur,
        target: 80,
        pct: earned ? 100 : Math.round((cur / 80) * 100),
        progressText: `Skor TKA ${m.utbkBestPct}%/80%`,
      };
    },
    veteran_musim: () => {
      const earned = !m.isTeacher && m.seasonHistoryCount >= 3;
      const cur = Math.min(3, m.seasonHistoryCount);
      return {
        earned,
        current: cur,
        target: 3,
        pct: earned ? 100 : Math.round((cur / 3) * 100),
        progressText: `${m.seasonHistoryCount}/3 Riwayat Season`,
      };
    },
    bintang_ruang_belajar: () => {
      const earned = !m.isTeacher && (m.streak >= 30 || m.roomActivityCount >= 3);
      const streakPct = Math.round((Math.min(30, m.streak) / 30) * 100);
      const roomPct = Math.round((Math.min(3, m.roomActivityCount) / 3) * 100);
      return {
        earned,
        current: Math.max(Math.min(30, m.streak), Math.min(3, m.roomActivityCount)),
        target: 30,
        pct: earned ? 100 : Math.max(streakPct, roomPct),
        progressText: `${m.streak}/30 Hari · ${m.roomActivityCount}/3 Ruang Belajar`,
      };
    },
  };

  const newlyUnlocked = [];
  const revokedIds = [];
  COSMETIC_ITEMS.forEach((item) => {
    const res = checks[item.id]();
    const wasUnlocked = prevSet.has(item.id);
    const isAutoTeacher = m.isTeacher && TEACHER_AUTO_UNLOCK_IDS.includes(item.id);
    // Pertahankan kosmetik yang sudah dimiliki/tersimpan di akun pengguna (tidak mengunci balik pasca-rebalance liga).
    const unlocked = wasUnlocked || Boolean(res.earned);
    if (unlocked) {
      unlockedSet.add(item.id);
    } else {
      unlockedSet.delete(item.id);
      if (wasUnlocked) revokedIds.push(item.id);
    }
    if (unlocked && !wasUnlocked && !isAutoTeacher && !m.isTeacher) {
      newlyUnlocked.push(item);
    }
    progressById[item.id] = {
      ...res,
      unlocked,
      pct: unlocked ? 100 : res.pct,
    };
  });

  const unlockedIds = COSMETIC_ITEMS.map((i) => i.id).filter((id) => unlockedSet.has(id));
  return {
    unlockedIds,
    newlyUnlocked,
    revokedIds,
    progressById,
    metrics: m,
  };
}

export function reconcileCosmetics(stateOrUser) {
  const isFullState = Boolean(
    stateOrUser && typeof stateOrUser === 'object' && ('user' in stateOrUser || 'mountainExpeditionProgress' in stateOrUser)
  );
  const usr = isFullState ? (stateOrUser.user || {}) : (stateOrUser || {});
  const prev = extractEquippedCosmetics(usr);
  const evalRes = evaluateCosmetics(stateOrUser);
  const validSet = new Set(evalRes.unlockedIds);

  const nextBorder = usr.role === 'teacher'
    ? null
    : (prev.equipped_border && validSet.has(prev.equipped_border) ? prev.equipped_border : null);
  const nextBadge = usr.role === 'teacher'
    ? null
    : (prev.equipped_badge && validSet.has(prev.equipped_badge) ? prev.equipped_badge : null);
  const nextUnlocked = usr.role === 'teacher' ? [] : evalRes.unlockedIds;

  const unequippedBorder = prev.equipped_border !== nextBorder;
  const unequippedBadge = prev.equipped_badge !== nextBadge;
  const unlockedChanged =
    prev.unlocked_cosmetics.length !== nextUnlocked.length ||
    prev.unlocked_cosmetics.some((id, idx) => nextUnlocked[idx] !== id);
  const changed = unlockedChanged || unequippedBorder || unequippedBadge;

  return {
    changed,
    unlockedIds: nextUnlocked,
    newlyUnlocked: evalRes.newlyUnlocked,
    revokedIds: evalRes.revokedIds,
    equipped_border: nextBorder,
    equipped_badge: nextBadge,
    unequippedBorder,
    unequippedBadge,
    progressById: evalRes.progressById,
    metrics: evalRes.metrics,
  };
}
