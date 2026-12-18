// EkoPuncak Mobile Exam Guard Engine (Pure Helpers, Deterministic Shuffle, Canonical Grading,
// Server-Synced Timer, Multi-Window Detector, Anti-Double-Count Guard, Scoped AsyncStorage & ScreenCapture Controller)

export const EXAM_GUARD_SCREEN_CAPTURE_KEY = 'ekopuncak-exam-guard';

export const DEFAULT_EXAM_GUARD_CONFIG = Object.freeze({
  enabled: false,
  maxViolations: 3,
  lockAction: 'lock',
  requireApp: false,
  shuffleQuestions: false,
  shuffleOptions: false,
});

export const TOLERANCE_PRESETS = Object.freeze([
  { value: 1, label: 'Ketat (1x)', fullLabel: 'Ketat (1x keluar)', hint: 'Langsung ditindak pada pelanggaran pertama.' },
  { value: 3, label: 'Standar GO (3x)', fullLabel: 'Standar GO (3x keluar)', hint: 'Memberi 2 peringatan sebelum tindakan akhir.' },
  { value: 5, label: 'Longgar (5x)', fullLabel: 'Longgar (5x keluar)', hint: 'Toleransi ekstra untuk perangkat sensitif.' },
]);

export const VIOLATION_REASON_LABELS = Object.freeze({
  app_background: 'Berpindah aplikasi atau menekan tombol Home / Recent Apps',
  app_blur: 'Layar ujian kehilangan fokus ke jendela lain',
  split_screen: 'Membuka mode layar terbagi (split-screen) atau jendela mengambang',
  ios_screenshot: 'Mencoba mengambil tangkapan layar (screenshot)',
  tab_hidden: 'Berpindah tab atau meminimalkan browser',
  window_blur: 'Jendela ujian kehilangan fokus',
  window_minimize: 'Meminimalkan jendela ujian',
  fullscreen_exit: 'Keluar dari mode layar penuh',
  leave_fullscreen: 'Keluar dari mode layar penuh',
  close_attempt: 'Mencoba menutup layar ujian',
  left_exam_screen: 'Meninggalkan layar ujian',
});

export function normalizeExamGuardConfig(assignment) {
  const a = assignment && typeof assignment === 'object' ? assignment : {};
  const rawMax = Number(a.exam_guard_max_violations);
  const maxViolations = Number.isInteger(rawMax)
    ? Math.max(1, Math.min(10, rawMax))
    : DEFAULT_EXAM_GUARD_CONFIG.maxViolations;
  const lockAction = a.exam_guard_lock_action === 'auto_submit' ? 'auto_submit' : 'lock';
  return {
    enabled: Boolean(a.exam_guard_enabled),
    maxViolations,
    lockAction,
    requireApp: Boolean(a.exam_guard_require_app),
    shuffleQuestions: Boolean(a.exam_guard_shuffle_questions),
    shuffleOptions: Boolean(a.exam_guard_shuffle_options),
  };
}

export function buildExamGuardAssignmentFields(payload = {}) {
  const enabled = Boolean(payload.exam_guard_enabled);
  const rawMax = Number(payload.exam_guard_max_violations);
  const maxViolations = Number.isInteger(rawMax) ? Math.max(1, Math.min(10, rawMax)) : 3;
  const lockAction = payload.exam_guard_lock_action === 'auto_submit' ? 'auto_submit' : 'lock';
  return {
    exam_guard_enabled: enabled,
    exam_guard_max_violations: maxViolations,
    exam_guard_lock_action: lockAction,
    exam_guard_require_app: enabled ? Boolean(payload.exam_guard_require_app) : false,
    exam_guard_shuffle_questions: enabled ? Boolean(payload.exam_guard_shuffle_questions) : false,
    exam_guard_shuffle_options: enabled ? Boolean(payload.exam_guard_shuffle_options) : false,
  };
}

export function formatViolationReason(reason) {
  const key = String(reason || '').trim().toLowerCase();
  return VIOLATION_REASON_LABELS[key] || (reason ? String(reason) : 'Meninggalkan layar ujian');
}

export function summarizeSessionIntegrity(session, assignment, submission) {
  const cfg = normalizeExamGuardConfig(assignment);
  if (!cfg.enabled && !session) {
    return {
      key: 'regular',
      label: 'Reguler',
      shortLabel: '-',
      violationCount: 0,
      effectiveMax: 0,
      isLocked: false,
      canUnlock: false,
      events: [],
    };
  }

  if (!session) {
    const hasSub = Boolean(submission);
    return {
      key: hasSub ? 'clean' : 'not_started',
      label: hasSub ? 'Aman' : 'Belum Mulai',
      shortLabel: hasSub ? 'Aman' : 'Belum Mulai',
      violationCount: 0,
      effectiveMax: cfg.maxViolations,
      isLocked: false,
      canUnlock: false,
      events: [],
    };
  }

  const vCount = Math.max(0, Number(session.violation_count) || 0);
  const extraGranted = Math.max(0, Number(session.extra_violations_granted) || 0);
  const effectiveMax = cfg.maxViolations + extraGranted;
  const status = String(session.status || 'in_progress');
  const events = Array.isArray(session.violation_events) ? session.violation_events : [];

  if (status === 'locked') {
    return {
      key: 'locked',
      label: `Terkunci · ${vCount}x`,
      shortLabel: `Terkunci · ${vCount}x`,
      violationCount: vCount,
      effectiveMax,
      isLocked: true,
      canUnlock: true,
      events,
    };
  }

  if (status === 'auto_submitted') {
    return {
      key: 'auto_submitted',
      label: vCount > 0 ? `Auto-Submit · ${vCount}x` : 'Auto-Submit',
      shortLabel: 'Auto-Submit',
      violationCount: vCount,
      effectiveMax,
      isLocked: false,
      canUnlock: false,
      events,
    };
  }

  if (vCount > 0) {
    return {
      key: 'warn',
      label: `Keluar ${vCount}x`,
      shortLabel: `Keluar ${vCount}x`,
      violationCount: vCount,
      effectiveMax,
      isLocked: false,
      canUnlock: status === 'kicked',
      events,
    };
  }

  return {
    key: 'clean',
    label: 'Aman',
    shortLabel: 'Aman',
    violationCount: 0,
    effectiveMax,
    isLocked: false,
    canUnlock: false,
    events,
  };
}

// ============================================================================
// 1. Multi-Window / Split-Screen / Floating Window Detector (Orientation-Safe)
// ============================================================================
export function isSuspiciousMultiWindow(windowDims, screenDims, options = {}) {
  const winW = Number(windowDims?.width);
  const winH = Number(windowDims?.height);
  const scrW = Number(screenDims?.width);
  const scrH = Number(screenDims?.height);

  if (
    !Number.isFinite(winW) ||
    !Number.isFinite(winH) ||
    !Number.isFinite(scrW) ||
    !Number.isFinite(scrH) ||
    winW <= 0 ||
    winH <= 0 ||
    scrW <= 0 ||
    scrH <= 0
  ) {
    return {
      suspicious: false,
      reason: 'invalid_dims',
      shortRatio: 1,
      longRatio: 1,
      areaRatio: 1,
    };
  }

  // Abaikan penyusutan tinggi jendela saat keyboard tampil (Android adjustResize)
  if (options && options.keyboardVisible === true) {
    return {
      suspicious: false,
      reason: 'keyboard_visible',
      shortRatio: 1,
      longRatio: 1,
      areaRatio: 1,
    };
  }

  // Normalkan dimensi agar aman terhadap rotasi portrait <-> landscape
  const winShort = Math.min(winW, winH);
  const winLong = Math.max(winW, winH);
  const scrShort = Math.min(scrW, scrH);
  const scrLong = Math.max(scrW, scrH);

  const shortRatio = Math.min(1, winShort / scrShort);
  const longRatio = Math.min(1, winLong / scrLong);
  const areaRatio = Math.min(1, (winW * winH) / (scrW * scrH));

  const inferredTablet = Boolean(options?.isTablet) || scrShort >= 600;
  // Di tablet (Android Taskbar / iPad chrome / Stage Manager penuh), toleransi bar sistem lebih lebar
  const axisThreshold = inferredTablet ? 0.62 : 0.78;
  const areaThreshold = inferredTablet ? 0.58 : 0.72;

  const isSplitOrFloating =
    shortRatio < axisThreshold || longRatio < axisThreshold || areaRatio < areaThreshold;

  return {
    suspicious: isSplitOrFloating,
    reason: isSplitOrFloating ? 'split_screen' : 'fullscreen_ok',
    shortRatio: Number(shortRatio.toFixed(3)),
    longRatio: Number(longRatio.toFixed(3)),
    areaRatio: Number(areaRatio.toFixed(3)),
    isTablet: inferredTablet,
  };
}

// ============================================================================
// 2. Deterministic PRNG (FNV-1a 32-bit + Mulberry32) & Permutation Helpers
//    100% identik dengan src/core/exam-guard-engine.js (Web & Desktop)
// ============================================================================
export function hashSeed32(str) {
  const s = String(str || 'ekopuncak-exam-guard');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createSeededRng(seedStr) {
  let a = hashSeed32(seedStr) || 1;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeterministicPermutation(length, seedStr) {
  const n = Math.max(0, Number(length) || 0);
  const arr = Array.from({ length: n }, (_, i) => i);
  if (n <= 1) return arr;
  const rng = createSeededRng(seedStr);
  for (let i = n - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function invertPermutation(perm) {
  const inv = new Array(perm.length);
  for (let i = 0; i < perm.length; i += 1) {
    inv[perm[i]] = i;
  }
  return inv;
}

// ============================================================================
// 3. Canonical Question Classification, Shuffling & Answer Mapping
// ============================================================================
export function resolveCanonicalQuestionType(q) {
  if (!q || typeof q !== 'object') return 'pg';
  const rawQt = String(q.questionType || q.question_type || q.type || '').trim().toLowerCase();
  if (rawQt === 'matrix_tf' || rawQt === 'true_false_table') return 'true_false_table';
  if (
    rawQt === 'multi_select' ||
    rawQt === 'pgk' ||
    rawQt === 'multiple_select' ||
    (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) ||
    (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0) ||
    (Array.isArray(q.answerIndices) && q.answerIndices.length > 0) ||
    (Array.isArray(q.correct_indices) && q.correct_indices.length > 0)
  ) {
    return 'multi_select';
  }
  if (
    Array.isArray(q.statements) &&
    q.statements.length >= 2 &&
    !Array.isArray(q.options) &&
    !Array.isArray(q.opts)
  ) {
    return 'true_false_table';
  }
  return 'pg';
}

export function getCanonicalOptions(q) {
  if (Array.isArray(q?.options) && q.options.length) return q.options.slice();
  if (Array.isArray(q?.opts) && q.opts.length) return q.opts.slice();
  return [];
}

export function getCanonicalStatements(q) {
  const raw = Array.isArray(q?.statements) ? q.statements : [];
  return raw.map((st) => {
    const expected = typeof st?.is_true === 'boolean'
      ? st.is_true
      : (typeof st?.answer === 'boolean' ? st.answer : Boolean(st?.isTrue));
    return {
      ...st,
      text: String(st?.text || ''),
      is_true: expected,
      isTrue: expected,
      answer: expected,
    };
  });
}

export function getCanonicalPgExpectedIndex(q) {
  const raw = q?.answer_index !== undefined
    ? q.answer_index
    : (q?.answerIndex !== undefined
      ? q.answerIndex
      : (q?.correctIndex !== undefined
        ? q.correctIndex
        : (q?.correct_index !== undefined ? q.correct_index : q?.a)));
  const num = Number(raw);
  return Number.isInteger(num) && num >= 0 ? num : 0;
}

export function getCanonicalMultiExpectedIndices(q) {
  const rawKeys = Array.isArray(q?.correctIndices)
    ? q.correctIndices
    : (Array.isArray(q?.correctAnswers)
      ? q.correctAnswers
      : (Array.isArray(q?.answerIndices)
        ? q.answerIndices
        : (Array.isArray(q?.correct_indices) ? q.correct_indices : [])));
  const optsLen = getCanonicalOptions(q).length;
  return Array.from(
    new Set(
      rawKeys
        .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 0 && (optsLen === 0 || n < optsLen))
    )
  ).sort((a, b) => a - b);
}

export function buildExamQuestionPlan(canonicalQuestions, opts = {}) {
  const list = Array.isArray(canonicalQuestions) ? canonicalQuestions : [];
  const seed = String(opts.seed || 'default-seed');
  const shuffleQuestions = Boolean(opts.shuffleQuestions);
  const shuffleOptions = Boolean(opts.shuffleOptions);

  const qPerm = shuffleQuestions
    ? buildDeterministicPermutation(list.length, `${seed}:q_order`)
    : Array.from({ length: list.length }, (_, i) => i);

  return qPerm.map((canonicalQIndex, displayQIndex) => {
    const q = list[canonicalQIndex] || {};
    const qId = String(q.id || `q-${canonicalQIndex + 1}`);
    const canonicalType = resolveCanonicalQuestionType(q);

    if (canonicalType === 'true_false_table') {
      const canonicalStatements = getCanonicalStatements(q);
      // Kolom Benar / Salah TIDAK pernah diacak; hanya baris pernyataan yang dapat diacak secara deterministik
      const rowDisplayToCanonical = shuffleOptions && canonicalStatements.length > 1
        ? buildDeterministicPermutation(canonicalStatements.length, `${seed}:tf_rows:${qId}`)
        : Array.from({ length: canonicalStatements.length }, (_, i) => i);
      const rowCanonicalToDisplay = invertPermutation(rowDisplayToCanonical);
      const displayStatements = rowDisplayToCanonical.map((ci) => canonicalStatements[ci]);

      return {
        id: qId,
        canonicalQIndex,
        displayQIndex,
        canonicalType,
        question: q,
        displayOptions: [],
        optionDisplayToCanonical: [],
        optionCanonicalToDisplay: [],
        displayStatements,
        rowDisplayToCanonical,
        rowCanonicalToDisplay,
      };
    }

    const canonicalOptions = getCanonicalOptions(q);
    const optionDisplayToCanonical = shuffleOptions && canonicalOptions.length > 1
      ? buildDeterministicPermutation(canonicalOptions.length, `${seed}:opt:${qId}`)
      : Array.from({ length: canonicalOptions.length }, (_, i) => i);
    const optionCanonicalToDisplay = invertPermutation(optionDisplayToCanonical);
    const displayOptions = optionDisplayToCanonical.map((ci) => canonicalOptions[ci]);

    return {
      id: qId,
      canonicalQIndex,
      displayQIndex,
      canonicalType,
      question: q,
      displayOptions,
      optionDisplayToCanonical,
      optionCanonicalToDisplay,
      displayStatements: [],
      rowDisplayToCanonical: [],
      rowCanonicalToDisplay: [],
    };
  });
}

export function mapDisplayAnswerToCanonical(planItem, displayAnswer) {
  if (!planItem) return displayAnswer;
  const type = planItem.canonicalType;

  if (type === 'pg') {
    if (
      displayAnswer === null ||
      displayAnswer === undefined ||
      displayAnswer === '' ||
      typeof displayAnswer === 'boolean' ||
      typeof displayAnswer === 'object'
    ) {
      return null;
    }
    const di = Number(displayAnswer);
    if (!Number.isInteger(di) || di < 0 || di >= planItem.optionDisplayToCanonical.length) {
      return null;
    }
    return planItem.optionDisplayToCanonical[di];
  }

  if (type === 'multi_select') {
    const arr = Array.isArray(displayAnswer) ? displayAnswer : [];
    const canonical = [];
    const seen = new Set();
    for (const raw of arr) {
      if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean' || typeof raw === 'object') continue;
      const di = Number(raw);
      if (!Number.isInteger(di) || di < 0 || di >= planItem.optionDisplayToCanonical.length) continue;
      const ci = planItem.optionDisplayToCanonical[di];
      if (!seen.has(ci)) {
        seen.add(ci);
        canonical.push(ci);
      }
    }
    return canonical.sort((a, b) => a - b);
  }

  if (type === 'true_false_table') {
    const out = {};
    const src = displayAnswer && typeof displayAnswer === 'object' ? displayAnswer : {};
    for (let di = 0; di < planItem.rowDisplayToCanonical.length; di += 1) {
      const val = Array.isArray(src) ? src[di] : (src[di] !== undefined ? src[di] : src[String(di)]);
      if (typeof val === 'boolean') {
        const ci = planItem.rowDisplayToCanonical[di];
        out[String(ci)] = val;
      }
    }
    return out;
  }

  return displayAnswer;
}

export function mapCanonicalAnswerToDisplay(planItem, canonicalAnswer) {
  if (!planItem) return canonicalAnswer;
  const type = planItem.canonicalType;

  if (type === 'pg') {
    if (
      canonicalAnswer === null ||
      canonicalAnswer === undefined ||
      canonicalAnswer === '' ||
      typeof canonicalAnswer === 'boolean' ||
      typeof canonicalAnswer === 'object'
    ) {
      return null;
    }
    const ci = Number(canonicalAnswer);
    if (!Number.isInteger(ci) || ci < 0 || ci >= planItem.optionCanonicalToDisplay.length) {
      return null;
    }
    return planItem.optionCanonicalToDisplay[ci];
  }

  if (type === 'multi_select') {
    const arr = Array.isArray(canonicalAnswer) ? canonicalAnswer : [];
    const disp = [];
    const seen = new Set();
    for (const raw of arr) {
      if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean' || typeof raw === 'object') continue;
      const ci = Number(raw);
      if (!Number.isInteger(ci) || ci < 0 || ci >= planItem.optionCanonicalToDisplay.length) continue;
      const di = planItem.optionCanonicalToDisplay[ci];
      if (!seen.has(di)) {
        seen.add(di);
        disp.push(di);
      }
    }
    return disp.sort((a, b) => a - b);
  }

  if (type === 'true_false_table') {
    const out = {};
    const src = canonicalAnswer && typeof canonicalAnswer === 'object' ? canonicalAnswer : {};
    for (let ci = 0; ci < planItem.rowCanonicalToDisplay.length; ci += 1) {
      const val = Array.isArray(src) ? src[ci] : (src[ci] !== undefined ? src[ci] : src[String(ci)]);
      if (typeof val === 'boolean') {
        const di = planItem.rowCanonicalToDisplay[ci];
        out[String(di)] = val;
      }
    }
    return out;
  }

  return canonicalAnswer;
}

export function isQuestionAnsweredCanonical(q, canonicalAns) {
  const type = resolveCanonicalQuestionType(q);
  if (type === 'pg') {
    return (
      canonicalAns !== null &&
      canonicalAns !== undefined &&
      canonicalAns !== '' &&
      typeof canonicalAns !== 'boolean' &&
      typeof canonicalAns !== 'object' &&
      Number.isInteger(Number(canonicalAns)) &&
      Number(canonicalAns) >= 0
    );
  }
  if (type === 'multi_select') {
    return Array.isArray(canonicalAns) && canonicalAns.length > 0;
  }
  if (type === 'true_false_table') {
    const sts = getCanonicalStatements(q);
    if (!sts.length || !canonicalAns || typeof canonicalAns !== 'object') return false;
    return sts.every((_, i) => {
      const val = Array.isArray(canonicalAns)
        ? canonicalAns[i]
        : (canonicalAns[i] !== undefined ? canonicalAns[i] : canonicalAns[String(i)]);
      return typeof val === 'boolean';
    });
  }
  return false;
}

export function gradeCanonicalAnswers(canonicalQuestions, canonicalAnswers) {
  const list = Array.isArray(canonicalQuestions) ? canonicalQuestions : [];
  const ansBag = canonicalAnswers && typeof canonicalAnswers === 'object' ? canonicalAnswers : {};
  let correctCount = 0;
  const breakdown = [];

  list.forEach((q, idx) => {
    const qId = String(q.id || `q-${idx + 1}`);
    const type = resolveCanonicalQuestionType(q);
    const ans = ansBag[qId];
    let isCorrect = false;

    if (type === 'true_false_table') {
      const sts = getCanonicalStatements(q);
      isCorrect = sts.length > 0 && Boolean(ans && typeof ans === 'object') && sts.every((st, i) => {
        const picked = Array.isArray(ans)
          ? ans[i]
          : (ans[i] !== undefined ? ans[i] : ans[String(i)]);
        return typeof picked === 'boolean' && picked === Boolean(st.is_true);
      });
    } else if (type === 'multi_select') {
      const expected = getCanonicalMultiExpectedIndices(q);
      const picked = Array.isArray(ans)
        ? Array.from(
            new Set(
              ans
                .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
                .map(Number)
                .filter((n) => Number.isInteger(n) && n >= 0)
            )
          ).sort((a, b) => a - b)
        : [];
      isCorrect =
        expected.length > 0 &&
        picked.length === expected.length &&
        expected.every((val, i) => picked[i] === val);
    } else if (
      ans !== null &&
      ans !== undefined &&
      ans !== '' &&
      !Array.isArray(ans) &&
      typeof ans !== 'object' &&
      typeof ans !== 'boolean'
    ) {
      const picked = Number(ans);
      const expected = getCanonicalPgExpectedIndex(q);
      isCorrect = Number.isInteger(picked) && picked === expected;
    }

    if (isCorrect) correctCount += 1;
    breakdown.push({ id: qId, type, isCorrect });
  });

  const totalQuestions = list.length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  return { score, correctCount, totalQuestions, breakdown };
}

// ============================================================================
// 4. Server-Synced Countdown Math (Skew-Proof)
// ============================================================================
export function computeClockOffsetMs(serverNowIso, localNowMs = Date.now()) {
  const serverMs = typeof serverNowIso === 'number' ? serverNowIso : Date.parse(String(serverNowIso || ''));
  if (!Number.isFinite(serverMs)) return 0;
  return serverMs - localNowMs;
}

export function getRemainingSeconds(expiresAtIso, clockOffsetMs = 0, localNowMs = Date.now()) {
  const expMs = typeof expiresAtIso === 'number' ? expiresAtIso : Date.parse(String(expiresAtIso || ''));
  if (!Number.isFinite(expMs)) return 0;
  const serverNowEstimate = localNowMs + (Number(clockOffsetMs) || 0);
  return Math.max(0, Math.ceil((expMs - serverNowEstimate) / 1000));
}

export function formatTimer(seconds) {
  const sec = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// ============================================================================
// 5. Anti-Double-Count State Machine (Mobile AppState + Blur + Split-Screen)
// ============================================================================
export function createMobileViolationGuard(options = {}) {
  const cooldownMs = Math.max(300, Number(options.cooldownMs) || 1500);
  const stabilizeGraceMs = Math.max(0, Number(options.stabilizeGraceMs ?? 500));
  const resumeGraceMs = Math.max(0, Number(options.resumeGraceMs ?? 600));
  const onViolation = typeof options.onViolation === 'function' ? options.onViolation : null;

  let armed = false;
  let disarmed = false;
  let pausedForWarning = false;
  let lastViolationAt = 0;
  let graceUntil = 0;

  return {
    arm(nowMs = Date.now()) {
      disarmed = false;
      pausedForWarning = false;
      armed = true;
      graceUntil = nowMs + stabilizeGraceMs;
    },
    disarm() {
      armed = false;
      disarmed = true;
      pausedForWarning = false;
    },
    pauseForWarning() {
      pausedForWarning = true;
    },
    resumeFromWarning(nowMs = Date.now()) {
      if (disarmed) return;
      pausedForWarning = false;
      armed = true;
      graceUntil = nowMs + resumeGraceMs;
    },
    handleSignal(reason, nowMs = Date.now()) {
      if (!armed || disarmed || pausedForWarning) {
        return { triggered: false, ignored: true, reason };
      }
      if (nowMs < graceUntil) {
        return { triggered: false, ignored: true, reason };
      }
      if (lastViolationAt > 0 && nowMs - lastViolationAt < cooldownMs) {
        return { triggered: false, ignored: true, reason };
      }
      pausedForWarning = true;
      lastViolationAt = nowMs;
      if (onViolation) {
        try {
          onViolation(reason, nowMs);
        } catch (e) {}
      }
      return { triggered: true, ignored: false, reason };
    },
    getState() {
      return { armed, disarmed, pausedForWarning, lastViolationAt, graceUntil };
    },
  };
}

// ============================================================================
// 6. Scoped AsyncStorage Helpers (Draft & Offline/Background Pending Violation)
// ============================================================================
function resolveDefaultStorage() {
  try {
    // eslint-disable-next-line global-require
    const mod = require('@react-native-async-storage/async-storage');
    return mod?.default || mod || null;
  } catch (e) {
    return null;
  }
}

export function getExamDraftStorageKey(uid, assignmentId) {
  const uId = String(uid || 'anon').trim();
  const aId = String(assignmentId || '').trim();
  return `${uId}:exam_draft:${aId}`;
}

export function getPendingViolationStorageKey(uid, assignmentId) {
  const uId = String(uid || 'anon').trim();
  const aId = String(assignmentId || '').trim();
  return `${uId}:exam_pending_violation:${aId}`;
}

export async function readExamDraftAsync(uid, assignmentId, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.getItem !== 'function') return {};
  try {
    const raw = await store.getItem(getExamDraftStorageKey(uid, assignmentId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (e) {
    return {};
  }
}

export async function writeExamDraftAsync(uid, assignmentId, answers, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.setItem !== 'function') return false;
  try {
    const payload = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
    await store.setItem(getExamDraftStorageKey(uid, assignmentId), JSON.stringify(payload));
    return true;
  } catch (e) {
    return false;
  }
}

export async function clearExamDraftAsync(uid, assignmentId, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.removeItem !== 'function') return false;
  try {
    await store.removeItem(getExamDraftStorageKey(uid, assignmentId));
    return true;
  } catch (e) {
    return false;
  }
}

export async function readPendingViolationAsync(uid, assignmentId, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.getItem !== 'function') return null;
  try {
    const raw = await store.getItem(getPendingViolationStorageKey(uid, assignmentId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    return null;
  }
}

export async function writePendingViolationAsync(uid, assignmentId, record, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.setItem !== 'function') return false;
  try {
    const existing = await readPendingViolationAsync(uid, assignmentId, store);
    const nextRecord = {
      reason: String(record?.reason || existing?.reason || 'app_background'),
      platform: String(record?.platform || existing?.platform || 'android'),
      at: String(record?.at || existing?.at || new Date().toISOString()),
      draftAnswers:
        record?.draftAnswers && typeof record.draftAnswers === 'object'
          ? record.draftAnswers
          : (existing?.draftAnswers || {}),
      attempts: Math.max(1, Number(record?.attempts ?? existing?.attempts ?? 1)),
    };
    await store.setItem(getPendingViolationStorageKey(uid, assignmentId), JSON.stringify(nextRecord));
    return true;
  } catch (e) {
    return false;
  }
}

export async function clearPendingViolationAsync(uid, assignmentId, storage = null) {
  const store = storage || resolveDefaultStorage();
  if (!assignmentId || !store || typeof store.removeItem !== 'function') return false;
  try {
    await store.removeItem(getPendingViolationStorageKey(uid, assignmentId));
    return true;
  } catch (e) {
    return false;
  }
}

export async function flushPendingViolationAsync({
  uid,
  assignmentId,
  recordViolationFn,
  latestDraftAnswers = null,
  storage = null,
}) {
  const store = storage || resolveDefaultStorage();
  const pending = await readPendingViolationAsync(uid, assignmentId, store);
  if (!pending) {
    return { hadPending: false, flushed: true, pending: false, response: null };
  }
  if (typeof recordViolationFn !== 'function') {
    return { hadPending: true, flushed: false, pending: true, response: null, error: 'Handler RPC tidak tersedia.' };
  }

  const draftToSend =
    latestDraftAnswers && typeof latestDraftAnswers === 'object'
      ? latestDraftAnswers
      : (pending.draftAnswers && typeof pending.draftAnswers === 'object' ? pending.draftAnswers : null);

  try {
    const res = await recordViolationFn(assignmentId, pending.reason, pending.platform, draftToSend);
    const terminalNoPending =
      res &&
      typeof res === 'object' &&
      (res.ok === true || res.code === 'ALREADY_SUBMITTED' || res.code === 'SESSION_NOT_FOUND');

    if (terminalNoPending) {
      await clearPendingViolationAsync(uid, assignmentId, store);
      return { hadPending: true, flushed: true, pending: false, response: res };
    }
    return {
      hadPending: true,
      flushed: false,
      pending: true,
      response: res || null,
      error: (res && res.error) || 'Sinkronisasi pelanggaran tertunda. Periksa koneksi internet.',
    };
  } catch (e) {
    return {
      hadPending: true,
      flushed: false,
      pending: true,
      response: null,
      error: (e && e.message) || 'Koneksi terganggu saat mengirim catatan pelanggaran.',
    };
  }
}

export async function clearAllUserExamGuardStorageAsync(uid, storage = null) {
  const cleanUid = String(uid || '').trim();
  const store = storage || resolveDefaultStorage();
  if (!cleanUid || !store || typeof store.getAllKeys !== 'function') return 0;
  try {
    const allKeys = await store.getAllKeys();
    if (!Array.isArray(allKeys) || !allKeys.length) return 0;
    const draftPrefix = `${cleanUid}:exam_draft:`;
    const pendingPrefix = `${cleanUid}:exam_pending_violation:`;
    const matching = allKeys.filter(
      (k) => typeof k === 'string' && (k.startsWith(draftPrefix) || k.startsWith(pendingPrefix))
    );
    if (!matching.length) return 0;
    if (typeof store.multiRemove === 'function') {
      await store.multiRemove(matching);
    } else if (typeof store.removeItem === 'function') {
      await Promise.all(matching.map((k) => store.removeItem(k).catch(() => {})));
    }
    return matching.length;
  } catch (e) {
    return 0;
  }
}

// ============================================================================
// 7. Native Screen Capture Controller (Android FLAG_SECURE + iOS Protection)
// ============================================================================
function resolveScreenCaptureModule() {
  try {
    // eslint-disable-next-line global-require
    return require('expo-screen-capture');
  } catch (e) {
    return null;
  }
}

function resolvePlatformOs(explicitPlatform) {
  if (explicitPlatform) return String(explicitPlatform).toLowerCase();
  try {
    // eslint-disable-next-line global-require
    const rn = require('react-native');
    return String(rn?.Platform?.OS || 'android').toLowerCase();
  } catch (e) {
    return 'android';
  }
}

export function createScreenCaptureController(deps = {}) {
  const getModule = () => deps.screenCaptureModule || resolveScreenCaptureModule();
  const platformOs = resolvePlatformOs(deps.platform);
  const captureKey = String(deps.key || EXAM_GUARD_SCREEN_CAPTURE_KEY);

  let active = false;
  let iosScreenshotSub = null;

  return {
    async enable({ onIosScreenshot } = {}) {
      const mod = getModule();
      let preventOk = false;
      if (mod && typeof mod.preventScreenCaptureAsync === 'function') {
        try {
          await mod.preventScreenCaptureAsync(captureKey);
          preventOk = true;
        } catch (e) {}
      }
      if (platformOs === 'ios' && mod && typeof mod.enableAppSwitcherProtectionAsync === 'function') {
        try {
          await mod.enableAppSwitcherProtectionAsync(0.85);
        } catch (e) {}
      }

      // PENTING: Hanya pasang addScreenshotListener di iOS agar tidak memicu izin READ_MEDIA_IMAGES di Android 13+.
      // Di Android, pencegahan screenshot & screen recording ditangani 100% oleh FLAG_SECURE (preventScreenCaptureAsync).
      if (iosScreenshotSub) {
        try {
          iosScreenshotSub.remove?.();
        } catch (e) {}
        iosScreenshotSub = null;
      }
      if (
        platformOs === 'ios' &&
        typeof onIosScreenshot === 'function' &&
        mod &&
        typeof mod.addScreenshotListener === 'function'
      ) {
        try {
          iosScreenshotSub = mod.addScreenshotListener(() => {
            try {
              onIosScreenshot();
            } catch (e) {}
          });
        } catch (e) {
          iosScreenshotSub = null;
        }
      }

      active = true;
      return {
        ok: preventOk,
        active: true,
        platform: platformOs,
        iosListenerRegistered: Boolean(iosScreenshotSub),
      };
    },

    async release() {
      const mod = getModule();
      if (iosScreenshotSub) {
        try {
          iosScreenshotSub.remove?.();
        } catch (e) {}
        iosScreenshotSub = null;
      }
      if (platformOs === 'ios' && mod && typeof mod.disableAppSwitcherProtectionAsync === 'function') {
        try {
          await mod.disableAppSwitcherProtectionAsync();
        } catch (e) {}
      }
      let allowOk = false;
      if (mod && typeof mod.allowScreenCaptureAsync === 'function') {
        try {
          await mod.allowScreenCaptureAsync(captureKey);
          allowOk = true;
        } catch (e) {}
      }
      active = false;
      return { ok: allowOk, active: false, platform: platformOs };
    },

    isActive() {
      return active;
    },
  };
}

export async function releaseExamGuardScreenCaptureAsync(deps = {}) {
  const mod = deps.screenCaptureModule || resolveScreenCaptureModule();
  const platformOs = resolvePlatformOs(deps.platform);
  const captureKey = String(deps.key || EXAM_GUARD_SCREEN_CAPTURE_KEY);

  if (platformOs === 'ios' && mod && typeof mod.disableAppSwitcherProtectionAsync === 'function') {
    try {
      await mod.disableAppSwitcherProtectionAsync();
    } catch (e) {}
  }
  if (mod && typeof mod.allowScreenCaptureAsync === 'function') {
    try {
      await mod.allowScreenCaptureAsync(captureKey);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}
