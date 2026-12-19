// Pure Spotlight Tour, Account Isolation, & Cross-Platform Onboarding Logic
// Zero React Native runtime dependencies so it is 100% testable in Node and Hermes.
import { parseValidGrade, resolveGradeWithFallback } from './profile-onboarding.js';

export { parseValidGrade, resolveGradeWithFallback };

export const MISSION_KEYS = Object.freeze(['pos1', 'materi', 'hots', 'ekotutor']);
export const TEACHER_STEP_KEYS = Object.freeze(['create_class', 'assign_task', 'view_analytics']);
export const ONBOARDING_HANDOFF_TTL_MS = 10 * 60 * 1000;

export const studentOnboardingCacheKey = (uid) =>
  uid ? `${String(uid).trim()}:ekopuncak_onboarding` : '';

export const spotlightDoneCacheKey = (uid) =>
  uid ? `${String(uid).trim()}:ekopuncak_spotlight_done_v2` : '';

export const legacyMobileTourCacheKey = (uid) =>
  uid ? `${String(uid).trim()}:ekopuncak_mobile_tour_v1` : '';

export const onboardingHandoffCacheKey = (uid) =>
  uid ? `${String(uid).trim()}:ekopuncak_ob_just_completed_v1` : '';

export const teacherOnboardingCacheKey = (uid) =>
  uid ? `${String(uid).trim()}:ekopuncak_teacher_onboarding` : '';

export const GRADE_SPOTLIGHT_META = Object.freeze({
  10: Object.freeze({
    grade: 10,
    phase: 'Fase E',
    curriculumLabel: 'Kelas 10 (Fase E)',
    focus: 'Mikroekonomi, Pasar & Lembaga Keuangan',
    mountainLabel: 'Gunung Mikro',
    hotsPackage: 'Paket EKO-X01 & latihan HOTS Kelas 10',
  }),
  11: Object.freeze({
    grade: 11,
    phase: 'Fase F1',
    curriculumLabel: 'Kelas 11 (Fase F1)',
    focus: 'Makroekonomi, PDB, Inflasi & APBN',
    mountainLabel: 'Gunung Makro',
    hotsPackage: 'Paket EKO-XI02 & latihan HOTS Kelas 11',
  }),
  12: Object.freeze({
    grade: 12,
    phase: 'Fase F2',
    curriculumLabel: 'Kelas 12 (Fase F2 & TKA)',
    focus: 'Siklus Akuntansi, Ekonomi Digital & TKA Ekonomi',
    mountainLabel: 'Gunung Akuntansi',
    hotsPackage: 'Paket EKO-XII03 & simulasi TKA Ekonomi Kelas 12',
  }),
});

export function getGradeSpotlightMeta(gradeInput) {
  const g = parseValidGrade(gradeInput) ?? 11;
  return GRADE_SPOTLIGHT_META[g] || GRADE_SPOTLIGHT_META[11];
}

export function defaultStudentOnboardingState() {
  return {
    onboarding_done: false,
    grade_level: null,
    missions: {
      pos1: false,
      materi: false,
      hots: false,
      ekotutor: false,
    },
    mission_card_dismissed: false,
    celebration_seen: false,
    spotlight_done: false,
    mobile_tour_done: false,
  };
}

export function normalizeStudentOnboardingState(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const m = src.missions && typeof src.missions === 'object' ? src.missions : {};
  const unifiedTourDone = Boolean(src.spotlight_done || src.mobile_tour_done);
  return {
    onboarding_done: Boolean(src.onboarding_done),
    grade_level: parseValidGrade(src.grade_level),
    missions: {
      pos1: Boolean(m.pos1),
      materi: Boolean(m.materi),
      hots: Boolean(m.hots),
      ekotutor: Boolean(m.ekotutor),
    },
    mission_card_dismissed: Boolean(src.mission_card_dismissed),
    celebration_seen: Boolean(src.celebration_seen),
    spotlight_done: unifiedTourDone,
    mobile_tour_done: unifiedTourDone,
  };
}

export function canonicalStudentOnboardingJson(st) {
  const n = normalizeStudentOnboardingState(st);
  return JSON.stringify({
    onboarding_done: n.onboarding_done,
    grade_level: n.grade_level,
    missions: {
      pos1: n.missions.pos1,
      materi: n.missions.materi,
      hots: n.missions.hots,
      ekotutor: n.missions.ekotutor,
    },
    mission_card_dismissed: n.mission_card_dismissed,
    celebration_seen: n.celebration_seen,
    spotlight_done: n.spotlight_done,
    mobile_tour_done: n.mobile_tour_done,
  });
}

export function buildOnboardingHandoffPayload({
  userId,
  grade,
  role = 'student',
  source = 'complete_profile',
  nowMs = Date.now(),
} = {}) {
  const uid = String(userId || '').trim();
  const parsedGrade = parseValidGrade(grade);
  if (!uid || role === 'teacher' || !parsedGrade) return null;
  return {
    userId: uid,
    grade: parsedGrade,
    role: 'student',
    source: String(source || 'complete_profile'),
    completedAt: Number(nowMs) || Date.now(),
  };
}

export function parseValidOnboardingHandoff(raw, expectedUserId, nowMs = Date.now()) {
  const uid = String(expectedUserId || '').trim();
  if (!raw || !uid) return null;
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  if (!parsed || typeof parsed !== 'object') return null;
  if (String(parsed.userId || '').trim() !== uid) return null;
  if (String(parsed.role || 'student').trim().toLowerCase() === 'teacher') return null;
  const completedAt = Number(parsed.completedAt);
  if (!Number.isFinite(completedAt) || completedAt <= 0) return null;
  const age = Number(nowMs) - completedAt;
  if (age < -60000 || age > ONBOARDING_HANDOFF_TTL_MS) return null;
  return {
    userId: uid,
    grade: parseValidGrade(parsed.grade),
    role: 'student',
    source: String(parsed.source || 'complete_profile'),
    completedAt,
  };
}

export function hasPassivePos1Progress(S) {
  if (!S || typeof S !== 'object') return false;
  if (Array.isArray(S.completed_posts) && S.completed_posts.length > 0) return true;
  const exp = S.mountain_expedition_progress || S.mountainExpeditionProgress;
  if (exp && typeof exp === 'object') {
    const bag = exp.mountains && typeof exp.mountains === 'object' ? exp.mountains : exp;
    for (const [k, m] of Object.entries(bag)) {
      if (k === 'unlockedRewards' || k === 'seenStories' || !m || typeof m !== 'object') continue;
      if ((Number(m.completedPos) || 0) >= 1) return true;
      if (m.posStars && Object.values(m.posStars).some((v) => Number(v) >= 1)) return true;
      if (m.chapters && typeof m.chapters === 'object') {
        const hasStep = Object.values(m.chapters).some(
          (ch) => Array.isArray(ch?.completedSteps) && ch.completedSteps.length > 0
        );
        if (hasStep) return true;
      }
    }
  }
  const legacyMtn = S.trails || S.mountain;
  if (legacyMtn && typeof legacyMtn === 'object') {
    for (const tr of Object.values(legacyMtn)) {
      if (tr && (Number(tr.pos) || 0) >= 1) return true;
    }
  }
  return false;
}

export function hasPassiveMateriProgress(S) {
  if (!S || typeof S !== 'object') return false;
  if (Array.isArray(S.videosWatched) && S.videosWatched.length > 0) return true;
  if (Array.isArray(S.completed_videos) && S.completed_videos.length > 0) return true;
  if (Array.isArray(S.pdfsRead) && S.pdfsRead.length > 0) return true;
  if (Array.isArray(S.read_pdf_ids) && S.read_pdf_ids.length > 0) return true;
  if (S.chapters && typeof S.chapters === 'object') {
    if (Object.values(S.chapters).some((c) => c && (c.read || c.quiz != null))) return true;
  }
  return false;
}

export function hasPassiveHotsProgress(S) {
  if (!S || typeof S !== 'object') return false;
  const qa = S.questionAttempts || S.question_attempts;
  if (qa && typeof qa === 'object') {
    for (const subMap of Object.values(qa)) {
      if (subMap && typeof subMap === 'object' && Object.keys(subMap).length > 0) return true;
    }
  }
  if (Array.isArray(S.seen_question_ids) && S.seen_question_ids.length > 0) return true;
  if (Array.isArray(S.seenQuestionIds) && S.seenQuestionIds.length > 0) return true;
  return false;
}

export function hasStudentExistingProgress(S) {
  if (!S || typeof S !== 'object') return false;
  const usr = S.user && typeof S.user === 'object' ? S.user : {};
  const totalXp = Math.max(
    0,
    Number(usr.xp_total) || 0,
    Number(usr.xp) || 0,
    Number(S.xp_total) || 0,
    Number(S.xp) || 0
  );
  if (totalXp > 0) return true;
  const streak = Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0);
  if (streak > 0) return true;
  if (hasPassivePos1Progress(S)) return true;
  if (hasPassiveMateriProgress(S)) return true;
  if (hasPassiveHotsProgress(S)) return true;
  return false;
}

function toTimestampMs(val) {
  if (!val) return 0;
  const ts = Date.parse(String(val));
  return Number.isFinite(ts) ? ts : 0;
}

/**
 * Resolves the authoritative active grade (10, 11, or 12) across profiles, user_sync_state,
 * user_progress, auth metadata, and local fallback without reverting newly chosen grades.
 */
export function resolveAuthoritativeGrade({
  profile = null,
  userSyncState = null,
  userProgress = null,
  authUser = null,
  fallbackState = null,
  defaultGrade = 11,
} = {}) {
  const profGrade = parseValidGrade(profile?.grade ?? profile?.kelas);
  const ussGrade = parseValidGrade(userSyncState?.grade);
  const upGrade = parseValidGrade(userProgress?.grade_level ?? userProgress?.grade);
  const meta = authUser?.user_metadata && typeof authUser.user_metadata === 'object'
    ? authUser.user_metadata
    : {};
  const metaGrade = parseValidGrade(
    meta.grade ?? meta.grade_level ?? meta.ekopuncak_onboarding?.grade_level
  );
  const baseGrade = parseValidGrade(
    fallbackState?.user?.kelas ?? fallbackState?.grade ?? fallbackState?.user?.grade
  );

  if (profGrade !== null && ussGrade !== null && profGrade !== ussGrade) {
    const profTs = toTimestampMs(profile?.updated_at);
    const ussTs = toTimestampMs(userSyncState?.updated_at);
    // Prefer profiles.grade on tie or missing timestamp because RPC complete_profile_onboarding
    // and profile edits always commit to public.profiles first.
    return ussTs > profTs ? ussGrade : profGrade;
  }

  return resolveGradeWithFallback(
    [profGrade, ussGrade, upGrade, metaGrade, baseGrade],
    defaultGrade
  );
}

/**
 * Pure decision function for auto-launching the student interactive spotlight tour.
 * Enforces:
 * - Never launches for teachers.
 * - Waits until profile gate closed, cloud hydration complete, Beranda focused, and no blocking modals.
 * - Never forces returning students with existing progress or prior Web/Desktop/Mobile completion.
 * - Launches once for fresh students (Grades 10, 11, and 12) from both Google OAuth and Email signup.
 */
export function evaluateSpotlightAutoLaunch({
  uid = '',
  role = 'student',
  isMainSessionReady = false,
  cloudHydrated = false,
  isDashboardFocused = false,
  hasBlockingModal = false,
  onboardingState = null,
  localTourDone = false,
  hasFreshHandoff = false,
  hasExistingProgress = false,
} = {}) {
  const cleanUid = String(uid || '').trim();
  const cleanRole = String(role || 'student').trim().toLowerCase();

  if (!cleanUid || cleanRole === 'teacher') {
    return { shouldLaunch: false, terminal: true, reason: 'teacher_or_no_user' };
  }

  const normalized = normalizeStudentOnboardingState(onboardingState);
  const alreadyDone = Boolean(
    normalized.spotlight_done || normalized.mobile_tour_done || localTourDone
  );

  if (alreadyDone) {
    return { shouldLaunch: false, terminal: true, reason: 'already_done' };
  }

  if (!isMainSessionReady || !cloudHydrated || !isDashboardFocused || hasBlockingModal) {
    return { shouldLaunch: false, terminal: false, reason: 'waiting_for_dashboard_ready' };
  }

  if (hasExistingProgress) {
    return { shouldLaunch: false, terminal: true, reason: 'returning_student_with_progress' };
  }

  if (hasFreshHandoff || normalized.onboarding_done) {
    return {
      shouldLaunch: true,
      terminal: false,
      reason: hasFreshHandoff ? 'fresh_onboarding_handoff' : 'new_student_zero_progress',
    };
  }

  return { shouldLaunch: false, terminal: false, reason: 'onboarding_not_ready' };
}

/**
 * Dynamic 5-step EA FC Mobile style spotlight steps adapted natively for
 * EkoPuncak Mobile Adventure-Tactile Alpine DashboardScreen + AdaptiveStudentTabBar.
 * Works dynamically across Grades 10 (Fase E), 11 (Fase F1), and 12 (Fase F2 & TKA).
 */
export function buildSpotlightSteps({
  grade = 11,
  firstName = 'Pendaki',
  mountainName = 'Mount Wycheproof',
  activePos = 1,
  totalPosts = 3,
  chapterTitle = '',
  dailyTarget = 200,
} = {}) {
  const meta = getGradeSpotlightMeta(grade);
  const safeName = String(firstName || '').trim() || 'Pendaki';
  const safeMountain = String(mountainName || '').trim() || 'Mount Wycheproof';
  const safePos = Math.max(1, Number(activePos) || 1);
  const safeTotalPosts = Math.max(safePos, Number(totalPosts) || 3);
  const safeTarget = Math.max(50, Number(dailyTarget) || 200);
  const topicHint = chapterTitle ? `Topik aktif: ${chapterTitle}.` : `Fokus ${meta.focus}.`;

  return [
    {
      id: 'hero',
      targetId: 'dashboard_hero',
      scrollable: true,
      cutoutRadius: 24,
      kicker: `EKSPEDISI ${meta.curriculumLabel.toUpperCase()}`,
      title: `Halo ${safeName}, mulai pendakian di sini`,
      body: `Kartu utama ini memandu ekspedisi ${meta.mountainLabel} (${safeMountain}, Pos ${safePos}/${safeTotalPosts}). ${topicHint} Ketuk Mulai untuk belajar bertahap dan kumpulkan bintang.`,
      badge: `${meta.curriculumLabel} · ${meta.focus}`,
      icon: 'trail-sign-outline',
      mascotKey: 'wave',
    },
    {
      id: 'checkin',
      targetId: 'dashboard_checkin',
      scrollable: true,
      cutoutRadius: 22,
      kicker: 'STREAK & TARGET HARIAN',
      title: 'Jaga nyala streak dan target XP harian',
      body: `Pantau kalender belajar Senin sampai Minggu serta progres target ${safeTarget} XP per hari. Tuntaskan 7 hari beruntun untuk klaim bonus peti XP mingguan.`,
      badge: `Target aktif: ${safeTarget} XP / hari`,
      icon: 'flame-outline',
      mascotKey: 'checklist',
    },
    {
      id: 'quick_actions',
      targetId: 'dashboard_quick_actions',
      scrollable: true,
      cutoutRadius: 20,
      kicker: 'AKSI CEPAT & TANTANGAN',
      title: 'Latihan HOTS, Speedrun & EkoTutor',
      body: `Akses cepat ke ${meta.hotsPackage}, Mode Speedrun, 3 Soal Kilat, Fokus Soluna, dan tanya EkoTutor AI. Ketuk Tantangan di kanan atas bagian ini untuk melihat misi dan liga.`,
      badge: meta.hotsPackage,
      icon: 'flash-outline',
      mascotKey: 'map',
    },
    {
      id: 'tab_bar',
      targetId: 'student_tab_bar',
      scrollable: false,
      cutoutRadius: 32,
      kicker: 'NAVIGASI UTAMA',
      title: 'Jelajahi Belajar, Soluna, Ruang & Profil',
      body: `Buka tab Belajar untuk Gunung, Materi buku paket, dan Bank HOTS Kelas ${meta.grade}. Gunakan Soluna untuk sesi fokus 3D, Ruang untuk belajar bareng, dan Profil untuk pantau progres atau ganti kelas.`,
      badge: `Kurikulum aktif terkunci ke Kelas ${meta.grade}`,
      icon: 'compass-outline',
      mascotKey: 'map',
    },
    {
      id: 'guide_btn',
      targetId: 'dashboard_guide_btn',
      scrollable: true,
      cutoutRadius: 22,
      kicker: 'SIAP MENDAKI',
      title: 'Butuh panduan lagi? Ketuk ikon Panduan',
      body: `Kapan saja kamu ingin memutar ulang tur interaktif ini atau membuka Peta Panduan Kelas ${meta.grade}, cukup ketuk ikon tanda tanya di pojok kanan atas Beranda atau lewat Pengaturan.`,
      badge: `Siap mulai Ekspedisi Kelas ${meta.grade}!`,
      icon: 'help-circle-outline',
      mascotKey: 'celebrate',
    },
  ];
}

/**
 * Pure tooltip card placement calculator.
 * Ensures floating tooltip card stays inside safe viewport bounds, never clips on narrow
 * phones, and never overlaps the bottom tab bar or spotlight cutout.
 */
export function computeSpotlightPlacement({
  targetRect = null,
  viewportWidth = 390,
  viewportHeight = 844,
  insets = { top: 24, bottom: 16, left: 0, right: 0 },
  cardHeightEstimate = 250,
  gap = 14,
} = {}) {
  const safeTop = Math.max(Number(insets?.top) || 0, 16) + 8;
  const safeBottom = Math.max(Number(insets?.bottom) || 0, 14) + 10;
  const vw = Math.max(300, Number(viewportWidth) || 390);
  const vh = Math.max(480, Number(viewportHeight) || 844);
  const horizontalMargin = vw < 360 ? 12 : 16;
  const cardWidth = Math.min(vw - horizontalMargin * 2, 420);
  const cardLeft = Math.round((vw - cardWidth) / 2);
  const estH = Math.min(Math.max(180, Number(cardHeightEstimate) || 250), vh - safeTop - safeBottom - 16);

  const validTarget =
    targetRect &&
    Number.isFinite(targetRect.x) &&
    Number.isFinite(targetRect.y) &&
    Number.isFinite(targetRect.width) &&
    Number.isFinite(targetRect.height) &&
    targetRect.width > 4 &&
    targetRect.height > 4;

  if (!validTarget) {
    return {
      mode: 'centered',
      placement: 'center',
      cardLeft,
      cardWidth,
      cardTop: Math.max(safeTop, Math.round((vh - estH) / 2)),
      cardBottom: null,
      maxCardHeight: Math.max(220, vh - safeTop - safeBottom),
      arrowDirection: 'none',
      arrowX: Math.round(vw / 2),
      cutout: null,
    };
  }

  const pad = 6;
  const cx = Math.max(4, Math.round(targetRect.x - pad));
  const cy = Math.max(4, Math.round(targetRect.y - pad));
  const cw = Math.min(vw - cx - 4, Math.round(targetRect.width + pad * 2));
  const ch = Math.min(vh - cy - 4, Math.round(targetRect.height + pad * 2));
  const cutout = { x: cx, y: cy, width: Math.max(8, cw), height: Math.max(8, ch) };

  const spaceBelow = vh - safeBottom - (cutout.y + cutout.height + gap);
  const spaceAbove = cutout.y - gap - safeTop;

  let placement = 'below';
  let cardTop = cutout.y + cutout.height + gap;
  let cardBottom = null;
  let maxCardHeight = Math.max(180, spaceBelow);

  if (spaceBelow >= estH) {
    placement = 'below';
    cardTop = cutout.y + cutout.height + gap;
    cardBottom = null;
    maxCardHeight = Math.max(180, spaceBelow);
  } else if (spaceAbove >= estH) {
    placement = 'above';
    cardBottom = Math.max(safeBottom, vh - (cutout.y - gap));
    maxCardHeight = Math.max(180, spaceAbove);
    cardTop = Math.max(safeTop, cutout.y - gap - Math.min(estH, maxCardHeight));
  } else if (spaceAbove > spaceBelow && spaceAbove >= 168) {
    placement = 'above';
    cardBottom = Math.max(safeBottom, vh - (cutout.y - gap));
    maxCardHeight = Math.max(168, spaceAbove);
    cardTop = Math.max(safeTop, cutout.y - gap - maxCardHeight);
  } else if (spaceBelow >= 168) {
    placement = 'below';
    cardTop = cutout.y + cutout.height + gap;
    cardBottom = null;
    maxCardHeight = Math.max(168, spaceBelow);
  } else {
    placement = 'center';
    cardBottom = null;
    maxCardHeight = Math.max(200, vh - safeTop - safeBottom);
    cardTop = Math.max(safeTop, Math.round((vh - Math.min(estH, maxCardHeight)) / 2));
  }

  const targetCenterX = cutout.x + cutout.width / 2;
  const clampedArrowX = Math.max(
    cardLeft + 26,
    Math.min(cardLeft + cardWidth - 26, Math.round(targetCenterX))
  );

  return {
    mode: 'anchored',
    placement,
    cardLeft,
    cardWidth,
    cardTop: Math.round(cardTop),
    cardBottom: cardBottom !== null ? Math.round(cardBottom) : null,
    maxCardHeight: Math.round(maxCardHeight),
    arrowDirection: placement === 'below' ? 'up' : placement === 'above' ? 'down' : 'none',
    arrowX: clampedArrowX,
    cutout,
  };
}
