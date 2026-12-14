// Pure trail layout, 6-palette unit rotation, Pos stage focus, and progress helpers (Mobile v1.5.6d parity)
// Zero React Native imports so both Expo/Metro and Node parity tests can import this directly.

export const UNIT_THEME_ROTATION = Object.freeze([
  'emerald',
  'violet',
  'sky',
  'tangerine',
  'teal',
  'rose',
]);

export const BIOME_THEME_OFFSET = Object.freeze({
  pine: 0,
  night: 1,
  snow: 2,
  savanna: 3,
  volcanic: 5,
});

export const UNIT_THEME_PALETTES = Object.freeze({
  emerald: Object.freeze({
    id: 'emerald',
    banner: '#15803D',
    bannerLip: '#14532D',
    node: '#22C55E',
    lip: '#15803D',
    ring: 'rgba(34, 197, 94, 0.34)',
    trailDone: '#22C55E',
    tooltipText: '#15803D',
    tooltipTextDark: '#86EFAC',
  }),
  violet: Object.freeze({
    id: 'violet',
    banner: '#6D28D9',
    bannerLip: '#4C1D95',
    node: '#8B5CF6',
    lip: '#6D28D9',
    ring: 'rgba(139, 92, 246, 0.34)',
    trailDone: '#8B5CF6',
    tooltipText: '#6D28D9',
    tooltipTextDark: '#DDD6FE',
  }),
  sky: Object.freeze({
    id: 'sky',
    banner: '#0369A1',
    bannerLip: '#0C4A6E',
    node: '#0EA5E9',
    lip: '#0369A1',
    ring: 'rgba(14, 165, 233, 0.34)',
    trailDone: '#0EA5E9',
    tooltipText: '#0369A1',
    tooltipTextDark: '#7DD3FC',
  }),
  tangerine: Object.freeze({
    id: 'tangerine',
    banner: '#C2410C',
    bannerLip: '#9A3412',
    node: '#F97316',
    lip: '#C2410C',
    ring: 'rgba(249, 115, 22, 0.34)',
    trailDone: '#F97316',
    tooltipText: '#C2410C',
    tooltipTextDark: '#FDBA74',
  }),
  teal: Object.freeze({
    id: 'teal',
    banner: '#0F766E',
    bannerLip: '#115E59',
    node: '#14B8A6',
    lip: '#0F766E',
    ring: 'rgba(20, 184, 166, 0.34)',
    trailDone: '#14B8A6',
    tooltipText: '#0F766E',
    tooltipTextDark: '#5EEAD4',
  }),
  rose: Object.freeze({
    id: 'rose',
    banner: '#BE185D',
    bannerLip: '#831843',
    node: '#EC4899',
    lip: '#BE185D',
    ring: 'rgba(236, 72, 153, 0.34)',
    trailDone: '#EC4899',
    tooltipText: '#BE185D',
    tooltipTextDark: '#F9A8D4',
  }),
});

export const SPECIAL_NODE_PALETTES = Object.freeze({
  chest: Object.freeze({
    node: '#F59E0B',
    lip: '#B45309',
    border: '#FEF3C7',
    ring: 'rgba(245, 158, 11, 0.36)',
    icon: '#FFFFFF',
  }),
  boss: Object.freeze({
    node: '#EAB308',
    lip: '#A16207',
    border: '#FEF08A',
    ring: 'rgba(234, 179, 8, 0.38)',
    icon: '#FFFFFF',
  }),
  lockedLight: Object.freeze({
    node: '#E2E8F0',
    lip: '#CBD5E1',
    border: '#F8FAFC',
    icon: '#64748B',
  }),
  lockedDark: Object.freeze({
    node: '#334155',
    lip: '#1E293B',
    border: '#475569',
    icon: '#94A3B8',
  }),
});

export const STEP_SHORT_LABELS = Object.freeze({
  concept: 'Pahami Konsep',
  practice: 'Latihan Inti',
  applied: 'Kasus & Hitungan',
  chest: 'Peti Bekal',
  review: 'Review Salah',
  match: 'Pasangkan',
  boss: 'Uji Puncak Pos',
});

export const STEP_IONICONS = Object.freeze({
  concept: 'book-outline',
  practice: 'star',
  applied: 'bar-chart',
  chest: 'gift',
  review: 'refresh',
  match: 'layers',
  boss: 'trophy',
});

export const S_CURVE_SHIFTS = Object.freeze([0, 0.76, 1.05, 0.70, -0.45, -0.78, 0]);

export const POS_STAGE_PROGRESSION = Object.freeze([
  { short: 'FONDASI', focus: 'Fondasi Konsep & Istilah Inti' },
  { short: 'PENERAPAN', focus: 'Penerapan & Latihan Terarah' },
  { short: 'ANALISIS', focus: 'Analisis Kasus & Perhitungan' },
  { short: 'STRATEGI', focus: 'Pendalaman Strategi & Kurva' },
  { short: 'SINTESIS', focus: 'Sintesis Lintas Konsep' },
  { short: 'SIMULASI', focus: 'Simulasi Ujian Terpadu' },
]);

export const DEFAULT_RAKA_TIPS = Object.freeze({
  campfire: 'Mulai dari Pahami Konsep di Basecamp agar logika bab ini langsung lengket sebelum latihan!',
  map: 'Baca judul bab dan cek rumus kunci dulu seperti membaca peta kompas sebelum mendaki.',
  climb: 'Jaga ritme O2 tetap penuh. Baca stimulus kasus atau tabel dengan teliti sebelum memilih opsi.',
  snack: 'Setengah perjalanan lewat! Rehat sejenak, cek Review Kesalahan agar tidak terjebak pola soal yang sama.',
  summit: 'Luar biasa! Puncak sudah di depan mata. Fokus penuh di Uji Puncak Pos untuk meraih 3 bintang.',
  chest: 'Jangan lewatkan Peti Bekal untuk klaim bonus XP, cadangan O2, dan tips penting bab ini.',
  study: 'Pahami hubungan sebab akibat konsep ekonomi, bukan sekadar menghafal definisi.',
  chart: 'Pada soal kasus dan hitungan, tuliskan komponen yang diketahui sebelum menghitung.',
  speedrun: 'Mode cepat butuh akurasi minimal 80%. Utamakan ketepatan analisis di setiap soal!',
  thumbsUp: 'Pasangkan istilah dan rumus dengan tenang. Tidak ada pengurangan O2 di sesi ini.',
  restO2: 'Mengulas soal yang pernah keliru adalah cara tercepat menaikkan akurasi ujian.',
});

export const RAKA_POSE_LABELS = Object.freeze({
  campfire: 'Raka di api unggun Basecamp',
  map: 'Raka membaca peta dan kompas jalur',
  climb: 'Raka meneropong jalur pendakian',
  snack: 'Raka beristirahat dengan camilan hangat',
  summit: 'Raka mengibarkan bendera puncak',
  chest: 'Raka membuka peti bekal ekspedisi',
  study: 'Raka mencatat materi konsep ekonomi',
  chart: 'Raka menganalisis papan grafik ekonomi',
  speedrun: 'Raka berlari cepat menuju pos berikutnya',
  thumbsUp: 'Raka mengacungkan jempol penyemangat',
  restO2: 'Raka mengisi ulang energi dan tabung O2',
});

export function getUnitThemeForPos(biomeKey, posIdx) {
  const start = Object.prototype.hasOwnProperty.call(BIOME_THEME_OFFSET, biomeKey)
    ? BIOME_THEME_OFFSET[biomeKey]
    : 0;
  const offset = Math.max(0, Math.floor(Number(posIdx) || 1) - 1);
  return UNIT_THEME_ROTATION[(start + offset) % UNIT_THEME_ROTATION.length];
}

export function getUnitPaletteForPos(biomeKey, posIdx) {
  const themeId = getUnitThemeForPos(biomeKey, posIdx);
  return UNIT_THEME_PALETTES[themeId] || UNIT_THEME_PALETTES.emerald;
}

export function stripTagsPlain(htmlStr) {
  return String(htmlStr || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\u2014|\u2013/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanTipText(raw) {
  return String(raw || '')
    .replace(/^(?:Raka\s*:\s*|Tips\s+Raka\s*:\s*)+/gi, '')
    .replace(/\u2014|\u2013/g, ', ')
    .replace(/([,;!?])([^\s0-9"'”)\]])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function resolveCurriculumChapters(chapterIds = [], grade = 11, allChapters = []) {
  const list = Array.isArray(allChapters) ? allChapters : [];
  const wanted = Array.isArray(chapterIds)
    ? chapterIds.map((x) => String(x || '').trim()).filter(Boolean)
    : [];
  const matched = [];
  wanted.forEach((cid) => {
    const found = list.find((c) => c && String(c.id) === cid);
    if (found) matched.push(found);
  });
  if (!matched.length && list.length) {
    const sameGrade = list.find((c) => c && Number(c.kelas || c.grade_level) === Number(grade));
    if (sameGrade) matched.push(sameGrade);
  }
  return matched;
}

export function getPosStageInfo(posIdx, totalPosCount, chapterIds = [], grade = 11, allChapters = []) {
  const p = Math.max(1, Math.floor(Number(posIdx) || 1));
  const tot = Math.max(1, Math.floor(Number(totalPosCount) || 3));
  const isSummitPos = p >= tot;
  const stage = isSummitPos
    ? { short: 'PUNCAK', focus: 'Simulasi HOTS & Uji Puncak' }
    : POS_STAGE_PROGRESSION[Math.min(p - 1, POS_STAGE_PROGRESSION.length - 1)] || POS_STAGE_PROGRESSION[0];

  const matched = resolveCurriculumChapters(chapterIds, grade, allChapters);
  const topicPool = [];
  const pushUniqueTopic = (raw) => {
    const clean = stripTagsPlain(raw)
      .replace(/\s*\([^)]{22,}\)\s*$/g, '')
      .trim();
    if (clean && !topicPool.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      topicPool.push(clean);
    }
  };
  matched.forEach((ch) => {
    if (Array.isArray(ch.subtopics)) ch.subtopics.forEach(pushUniqueTopic);
  });
  if (topicPool.length < tot) {
    matched.forEach((ch) => {
      if (Array.isArray(ch.sections)) {
        ch.sections.forEach((sec) => {
          if (sec && sec.h) pushUniqueTopic(sec.h);
        });
      }
    });
  }

  const posHeadingTitle =
    topicPool.length >= tot
      ? isSummitPos
        ? `Uji Puncak: ${topicPool[p - 1]}`
        : topicPool[p - 1]
      : stage.focus;

  return {
    shortTag: stage.short,
    stageFocus: stage.focus,
    posHeadingTitle,
  };
}

export function resolveCompanionPoseForPos({
  posIndex = 1,
  totalPos = 3,
  isSummitDone = false,
  isMountainConquered = false,
  poseKey = null,
} = {}) {
  if (poseKey) return String(poseKey);
  const pos = Math.max(1, Math.floor(Number(posIndex) || 1));
  const total = Math.max(1, Math.floor(Number(totalPos) || 3));
  if ((isMountainConquered || isSummitDone) && pos >= total) return 'summit';
  if (pos === 1) return 'campfire';
  if (pos === 2) return 'map';
  if (pos === 3 || pos === 4) return 'climb';
  return 'snack';
}

export function buildRakaContextualTip({ posIndex = 1, chapterTitle = '', customTip = '', poseKey = 'campfire' } = {}) {
  const cleanCustom = cleanTipText(customTip);
  if (cleanCustom) return cleanCustom;
  const baseTip = DEFAULT_RAKA_TIPS[poseKey] || DEFAULT_RAKA_TIPS.campfire;
  const cleanChapter = cleanTipText(chapterTitle);
  if (cleanChapter) {
    return cleanTipText(`Pos ${posIndex} (${cleanChapter}): ${baseTip}`);
  }
  return cleanTipText(baseTip);
}

export function shouldAutoScrollToActiveNode(mountainConquered, activeStepLoc) {
  if (mountainConquered) return false;
  if (!activeStepLoc || typeof activeStepLoc !== 'object') return false;
  const posIdx = Math.max(1, Number(activeStepLoc.posIndex) || 1);
  const stepIdx = Math.max(1, Number(activeStepLoc.stepIndex) || 1);
  if (posIdx === 1 && stepIdx === 1) return false;
  return true;
}

export function buildMountainTrailModel({
  mountain,
  normEntry,
  allStepsData,
  grade = 11,
  allChapters = [],
  legacyNodes = [],
  getPosTip = null,
} = {}) {
  if (!mountain) {
    return {
      biome: 'pine',
      chapterTitle: '',
      totalPos: 0,
      totalDoneSteps: 0,
      totalAllSteps: 0,
      mountainConquered: false,
      activeStepLoc: null,
      shouldAutoScroll: false,
      units: [],
    };
  }

  const biome = (allStepsData && allStepsData.biome) || 'pine';
  const totalPos = Math.max(1, Number(mountain.postCount) || (allStepsData ? allStepsData.postCount : 3) || 3);
  const chaptersMap = (normEntry && normEntry.chapters) || {};
  const posListRaw =
    allStepsData && Array.isArray(allStepsData.posList) && allStepsData.posList.length
      ? allStepsData.posList
      : [];

  const posCompletedMap = {};
  for (let p = 1; p <= totalPos; p += 1) {
    const pKey = String(p);
    const ch = chaptersMap[pKey];
    const starVal = Number(normEntry && normEntry.posStars && normEntry.posStars[pKey]) || 0;
    const doneByLegacy = Number(normEntry && normEntry.completedPos) >= p || starVal >= 1;
    const doneByChapter = Boolean(
      ch && ((Array.isArray(ch.completedSteps) && ch.completedSteps.includes('boss')) || ch.jumped)
    );
    posCompletedMap[p] = doneByLegacy || doneByChapter;
  }

  let allPosCompleted = totalPos > 0;
  for (let p = 1; p <= totalPos; p += 1) {
    if (!posCompletedMap[p]) {
      allPosCompleted = false;
      break;
    }
  }
  const mountainConquered = Boolean(
    allPosCompleted ||
      (Number(normEntry && normEntry.stars) >= 1 && Number(normEntry && normEntry.completedPos) >= totalPos)
  );

  let totalDoneSteps = 0;
  const totalAllSteps = posListRaw.reduce((sum, item) => sum + ((item.steps && item.steps.length) || 7), 0);
  let globalActiveAssigned = false;
  let activeStepLoc = null;

  const units = posListRaw.map((posItem) => {
    const p = posItem.posIndex;
    const pKey = String(p);
    const ch = chaptersMap[pKey] || {
      completedSteps: [],
      stepStars: {},
      stepAccuracy: {},
      chestClaimed: false,
      jumped: false,
    };
    const posUnlocked = p === 1 || Boolean(mountain.isEndless) || Boolean(posCompletedMap[p - 1]);
    const posDone = Boolean(posCompletedMap[p]);
    const posStars = Math.max(
      Number(normEntry && normEntry.posStars && normEntry.posStars[pKey]) || 0,
      Number(ch.stepStars && ch.stepStars.boss) || 0
    );
    const doneSet = new Set(Array.isArray(ch.completedSteps) ? ch.completedSteps : []);
    if (ch.chestClaimed) doneSet.add('chest');
    if (posDone) {
      ['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss'].forEach((s) => doneSet.add(s));
    }

    const steps = (posItem.steps || []).map((st, sIdx) => {
      const isStepDone = doneSet.has(st.stepId);
      if (isStepDone) totalDoneSteps += 1;
      const prevStep = sIdx > 0 ? posItem.steps[sIdx - 1] : null;
      const prevDone = sIdx === 0 ? true : doneSet.has(prevStep.stepId);
      let state = 'locked';
      if (isStepDone) {
        state = 'done';
      } else if (posUnlocked && (prevDone || mountain.isEndless)) {
        if (!globalActiveAssigned && !mountainConquered) {
          state = 'active';
          globalActiveAssigned = true;
          activeStepLoc = { posIndex: p, stepIndex: st.stepIndex || sIdx + 1, stepId: st.stepId };
        } else {
          state = 'open';
        }
      } else if (st.stepId === 'concept') {
        state = 'guide-open';
      }

      return {
        ...st,
        state,
        isStepDone,
        prevStepTitle: prevStep ? prevStep.title : '',
        stepStarVal:
          Number(ch.stepStars && ch.stepStars[st.stepId]) || (st.stepId === 'boss' ? posStars : 0),
      };
    });

    const chapterTitle =
      (allStepsData && allStepsData.chapterTitle) ||
      (steps[0] && steps[0].subtitle) ||
      mountain.name;
    const chapterIdsForPos = (steps[0] && steps[0].conceptRef && steps[0].conceptRef.chapterIds) || [];
    const stageInfo = getPosStageInfo(p, totalPos, chapterIdsForPos, grade, allChapters);
    const legNode = legacyNodes[p] || {
      elevation: Math.round((mountain.elevationMeters || 1000) * (p / totalPos)),
    };
    const rawTip = typeof getPosTip === 'function' ? getPosTip(mountain.id, p) : '';
    const unitTheme = getUnitThemeForPos(biome, p);
    const unitPalette = getUnitPaletteForPos(biome, p);
    const dir = p % 2 === 1 ? 1 : -1;
    const companionSide = dir === 1 ? 'left' : 'right';
    const companionPose = resolveCompanionPoseForPos({
      posIndex: p,
      totalPos,
      isSummitDone: posDone,
      isMountainConquered: mountainConquered,
    });

    return {
      posIndex: p,
      isSummit: p >= totalPos,
      posUnlocked,
      posDone,
      posStars,
      jumped: Boolean(ch.jumped),
      chestClaimed: Boolean(ch.chestClaimed),
      chapterTitle,
      chapterIds: chapterIdsForPos,
      stageInfo,
      elevation: legNode.elevation || Math.round((mountain.elevationMeters || 1000) * (p / totalPos)),
      steps,
      doneCount: steps.filter((s) => s.isStepDone).length,
      totalSteps: steps.length || 7,
      jumpTest: posItem.jumpTest,
      unitTheme,
      unitPalette,
      curveDir: dir,
      companionSide,
      companionPose,
      tipText: buildRakaContextualTip({
        posIndex: p,
        chapterTitle: `${chapterTitle}: ${stageInfo.posHeadingTitle}`,
        customTip: rawTip,
        poseKey: companionPose,
      }),
    };
  });

  return {
    biome,
    chapterTitle: (allStepsData && allStepsData.chapterTitle) || mountain.name,
    totalPos,
    totalDoneSteps,
    totalAllSteps,
    mountainConquered,
    activeStepLoc,
    shouldAutoScroll: shouldAutoScrollToActiveNode(mountainConquered, activeStepLoc),
    units,
  };
}

export function formatStopwatchShort(ms) {
  const safe = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatStopwatchFull(ms) {
  const safe = Math.max(0, Math.floor(Number(ms) || 0));
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const cs = Math.floor((safe % 1000) / 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
