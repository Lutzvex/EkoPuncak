// Exam Guard Engine: Deterministic Shuffle, Canonical Grading, Server Clock, Violation Guard & Scoped Styles
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.examGuard = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const DEFAULT_CONFIG = Object.freeze({
    enabled: false,
    maxViolations: 3,
    lockAction: 'lock',
    requireApp: false,
    shuffleQuestions: false,
    shuffleOptions: false,
  });

  const VIOLATION_REASON_LABELS = Object.freeze({
    tab_hidden: 'Berpindah tab atau meminimalkan browser',
    window_blur: 'Jendela ujian kehilangan fokus',
    window_minimize: 'Meminimalkan jendela ujian',
    fullscreen_exit: 'Keluar dari mode layar penuh',
    leave_fullscreen: 'Keluar dari mode layar penuh',
    close_attempt: 'Mencoba menutup jendela ujian',
    app_background: 'Aplikasi berpindah ke latar belakang',
    left_exam_screen: 'Meninggalkan layar ujian',
  });

  const TOLERANCE_PRESETS = Object.freeze([
    { value: 1, label: 'Ketat (1x keluar)', hint: 'Langsung ditindak pada pelanggaran pertama.' },
    { value: 3, label: 'Standar GO (3x keluar)', hint: 'Memberi 2 peringatan sebelum tindakan akhir.' },
    { value: 5, label: 'Longgar (5x keluar)', hint: 'Toleransi ekstra untuk perangkat yang sensitif.' },
  ]);

  function normalizeConfig(assignment) {
    const a = assignment && typeof assignment === 'object' ? assignment : {};
    const rawMax = Number(a.exam_guard_max_violations);
    const maxViolations = Number.isInteger(rawMax)
      ? Math.max(1, Math.min(10, rawMax))
      : DEFAULT_CONFIG.maxViolations;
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

  function getDesktopBridge(win) {
    const w = win || (typeof window !== 'undefined' ? window : null);
    if (!w) return null;
    if (w.ekopuncakDesktop && typeof w.ekopuncakDesktop === 'object') {
      return w.ekopuncakDesktop;
    }
    if (w.EKOPUNCAK_DESKTOP && w.EKOPUNCAK_DESKTOP.isDesktop === true) {
      return w.EKOPUNCAK_DESKTOP;
    }
    return null;
  }

  function isDesktopApp(win) {
    return Boolean(getDesktopBridge(win));
  }

  function getPlatformTag(win) {
    return isDesktopApp(win) ? 'desktop' : 'web';
  }

  async function setDesktopExamGuard(active, options = {}, win = null) {
    const isWindowArg =
      options &&
      typeof options === 'object' &&
      ('ekopuncakDesktop' in options || 'EKOPUNCAK_DESKTOP' in options);
    const resolvedWin = win || (isWindowArg ? options : null);
    const resolvedOpts = isWindowArg ? {} : (options && typeof options === 'object' ? options : {});
    const bridge = getDesktopBridge(resolvedWin);
    const flag = Boolean(active);

    if (!bridge || typeof bridge.setExamGuard !== 'function') {
      return { ok: false, active: false, contentProtectionActive: false, platform: 'web' };
    }
    try {
      const res = await bridge.setExamGuard(flag, resolvedOpts);
      if (res && typeof res === 'object') return res;
      return {
        ok: true,
        active: flag,
        contentProtectionActive: false,
        platform: String(bridge.platform || 'desktop'),
      };
    } catch (e) {
      return {
        ok: false,
        active: false,
        contentProtectionActive: false,
        platform: String(bridge.platform || 'desktop'),
        error: e && e.message ? String(e.message) : 'Gagal mengubah status Exam Guard Desktop.',
      };
    }
  }

  async function getDesktopExamGuardStatus(win = null) {
    const bridge = getDesktopBridge(win);
    if (!bridge || typeof bridge.getExamGuardStatus !== 'function') {
      return { ok: false, active: false, contentProtectionActive: false, platform: 'web' };
    }
    try {
      const res = await bridge.getExamGuardStatus();
      if (res && typeof res === 'object') return res;
    } catch (e) {}
    return { ok: false, active: false, contentProtectionActive: false, platform: String(bridge.platform || 'desktop') };
  }

  function subscribeDesktopExamGuardEvents(callback, win = null) {
    if (typeof callback !== 'function') return () => {};
    const bridge = getDesktopBridge(win);
    if (!bridge || typeof bridge.onExamGuardEvent !== 'function') return () => {};
    try {
      const unsub = bridge.onExamGuardEvent((payload) => {
        try {
          callback(payload && typeof payload === 'object' ? payload : { type: String(payload || 'window_blur') });
        } catch (e) {}
      });
      return typeof unsub === 'function' ? unsub : () => {};
    } catch (e) {
      return () => {};
    }
  }

  function createDesktopExamGuardHandshake(opts = {}) {
    const violationGuard = opts.violationGuard;
    const win = opts.win || null;
    const stabilizeMs = Math.max(0, Number(opts.stabilizeMs ?? 400));
    const onRawEvent = typeof opts.onRawEvent === 'function' ? opts.onRawEvent : null;
    const sleepFn = typeof opts.sleepFn === 'function'
      ? opts.sleepFn
      : (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const nowFn = typeof opts.nowFn === 'function' ? opts.nowFn : () => Date.now();

    let unsubscribe = null;
    let disposed = false;

    function ensureSubscribed() {
      if (unsubscribe || disposed) return;
      unsubscribe = subscribeDesktopExamGuardEvents((payload) => {
        if (disposed) return;
        const type = String((payload && payload.type) || 'window_blur').trim();
        if (onRawEvent) {
          try { onRawEvent(payload || { type }); } catch (e) {}
        }
        if (
          violationGuard &&
          typeof violationGuard.handleSignal === 'function' &&
          (type === 'window_blur' || type === 'window_minimize' || type === 'leave_fullscreen' || type === 'close_attempt')
        ) {
          violationGuard.handleSignal(type, nowFn());
        }
      }, win);
    }

    async function activate(enableOptions = {}) {
      disposed = false;
      // Pause guard selama transisi masuk fullscreen Electron agar tidak ada pelanggaran palsu di detik ke-0
      if (violationGuard && typeof violationGuard.pauseForWarning === 'function') {
        violationGuard.pauseForWarning();
      }
      ensureSubscribed();
      const res = await setDesktopExamGuard(true, enableOptions, win);
      if (disposed) {
        await setDesktopExamGuard(false, {}, win);
        return { ok: false, aborted: true, active: false, contentProtectionActive: false, platform: res.platform || 'desktop' };
      }
      if (stabilizeMs > 0) {
        await sleepFn(stabilizeMs);
      }
      if (disposed) {
        await setDesktopExamGuard(false, {}, win);
        return { ok: false, aborted: true, active: false, contentProtectionActive: false, platform: res.platform || 'desktop' };
      }
      if (violationGuard && typeof violationGuard.arm === 'function') {
        violationGuard.arm(nowFn());
      }
      return res;
    }

    function deactivate() {
      disposed = true;
      if (violationGuard && typeof violationGuard.disarm === 'function') {
        violationGuard.disarm();
      }
      if (typeof unsubscribe === 'function') {
        try { unsubscribe(); } catch (e) {}
      }
      unsubscribe = null;
      return setDesktopExamGuard(false, {}, win);
    }

    return {
      activate,
      deactivate,
      isSubscribed: () => Boolean(unsubscribe),
    };
  }

  // ==========================================================================
  // 1. Deterministic PRNG (FNV-1a 32-bit + Mulberry32) & Permutation Helpers
  // ==========================================================================
  function hashSeed32(str) {
    const s = String(str || 'ekopuncak-exam-guard');
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function createSeededRng(seedStr) {
    let a = hashSeed32(seedStr) || 1;
    return function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildDeterministicPermutation(length, seedStr) {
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

  function invertPermutation(perm) {
    const inv = new Array(perm.length);
    for (let i = 0; i < perm.length; i += 1) {
      inv[perm[i]] = i;
    }
    return inv;
  }

  // ==========================================================================
  // 2. Canonical Question Classification, Shuffling & Answer Mapping
  // ==========================================================================
  function resolveCanonicalQuestionType(q) {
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
    if (Array.isArray(q.statements) && q.statements.length >= 2 && !Array.isArray(q.options) && !Array.isArray(q.opts)) {
      return 'true_false_table';
    }
    return 'pg';
  }

  function getCanonicalOptions(q) {
    if (Array.isArray(q?.options) && q.options.length) return q.options.slice();
    if (Array.isArray(q?.opts) && q.opts.length) return q.opts.slice();
    return [];
  }

  function getCanonicalStatements(q) {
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

  function getCanonicalPgExpectedIndex(q) {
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

  function getCanonicalMultiExpectedIndices(q) {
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

  function buildExamQuestionPlan(canonicalQuestions, opts = {}) {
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

  function mapDisplayAnswerToCanonical(planItem, displayAnswer) {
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

  function mapCanonicalAnswerToDisplay(planItem, canonicalAnswer) {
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

  function isQuestionAnsweredCanonical(q, canonicalAns) {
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

  function gradeCanonicalAnswers(canonicalQuestions, canonicalAnswers) {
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
      } else {
        if (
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
      }

      if (isCorrect) correctCount += 1;
      breakdown.push({ id: qId, type, isCorrect });
    });

    const totalQuestions = list.length;
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    return { score, correctCount, totalQuestions, breakdown };
  }

  // ==========================================================================
  // 3. Server-Synced Countdown Math (Skew-Proof)
  // ==========================================================================
  function computeClockOffsetMs(serverNowIso, localNowMs = Date.now()) {
    const serverMs = typeof serverNowIso === 'number' ? serverNowIso : Date.parse(String(serverNowIso || ''));
    if (!Number.isFinite(serverMs)) return 0;
    return serverMs - localNowMs;
  }

  function getRemainingSeconds(expiresAtIso, clockOffsetMs = 0, localNowMs = Date.now()) {
    const expMs = typeof expiresAtIso === 'number' ? expiresAtIso : Date.parse(String(expiresAtIso || ''));
    if (!Number.isFinite(expMs)) return 0;
    const serverNowEstimate = localNowMs + (Number(clockOffsetMs) || 0);
    return Math.max(0, Math.ceil((expMs - serverNowEstimate) / 1000));
  }

  function formatTimer(seconds) {
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  }

  // ==========================================================================
  // 4. Anti-Double-Count & Anti-False-Positive Violation Guard State Machine
  // ==========================================================================
  function createViolationGuard(options = {}) {
    const cooldownMs = Math.max(300, Number(options.cooldownMs) || 1500);
    const resumeGraceMs = Math.max(0, Number(options.resumeGraceMs ?? 700));
    const onViolation = typeof options.onViolation === 'function' ? options.onViolation : null;

    let armed = false;
    let disarmed = false;
    let pausedForWarning = false;
    let lastViolationAt = 0;
    let resumeGraceUntil = 0;

    return {
      arm(nowMs = Date.now()) {
        disarmed = false;
        pausedForWarning = false;
        armed = true;
        resumeGraceUntil = nowMs + resumeGraceMs;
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
        resumeGraceUntil = nowMs + resumeGraceMs;
      },
      handleSignal(reason, nowMs = Date.now()) {
        if (!armed || disarmed || pausedForWarning) {
          return { triggered: false, ignored: true, reason };
        }
        if (nowMs < resumeGraceUntil) {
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
        return { armed, disarmed, pausedForWarning, lastViolationAt, resumeGraceUntil };
      },
    };
  }

  // ==========================================================================
  // 5. Scoped Draft LocalStorage Helpers (`${uid}:exam_draft:${assignmentId}`)
  // ==========================================================================
  function getDraftStorageKey(uid, assignmentId) {
    const uId = String(uid || 'anon').trim();
    const aId = String(assignmentId || '').trim();
    return `${uId}:exam_draft:${aId}`;
  }

  function readLocalDraft(uid, assignmentId) {
    if (!assignmentId || typeof localStorage === 'undefined') return {};
    try {
      const raw = localStorage.getItem(getDraftStorageKey(uid, assignmentId));
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeLocalDraft(uid, assignmentId, answers) {
    if (!assignmentId || typeof localStorage === 'undefined') return;
    try {
      const payload = answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {};
      localStorage.setItem(getDraftStorageKey(uid, assignmentId), JSON.stringify(payload));
    } catch (e) {}
  }

  function clearLocalDraft(uid, assignmentId) {
    if (!assignmentId || typeof localStorage === 'undefined') return;
    try {
      localStorage.removeItem(getDraftStorageKey(uid, assignmentId));
    } catch (e) {}
  }

  // ==========================================================================
  // 6. Integrity Status & Audit Log Formatting (Portal Guru & CSV)
  // ==========================================================================
  function formatViolationReason(reason) {
    const key = String(reason || '').trim().toLowerCase();
    return VIOLATION_REASON_LABELS[key] || (reason ? String(reason) : 'Meninggalkan layar ujian');
  }

  function summarizeSessionIntegrity(session, assignment, submission) {
    const cfg = normalizeConfig(assignment);
    if (!cfg.enabled && !session) {
      return {
        key: 'regular',
        label: 'Reguler',
        shortLabel: '-',
        csvStatus: 'Reguler',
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
        csvStatus: hasSub ? 'Aman' : 'Belum Mulai',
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
        csvStatus: 'Terkunci',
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
        csvStatus: 'Auto-Submit',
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
        csvStatus: `Keluar ${vCount}x`,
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
      csvStatus: 'Aman',
      violationCount: 0,
      effectiveMax,
      isLocked: false,
      canUnlock: false,
      events,
    };
  }

  // ==========================================================================
  // 7. Scoped Styles Injection (Light + Dark Mode, Mobile-First, WCAG AA)
  // ==========================================================================
  let stylesInjected = false;
  function ensureStyles() {
    if (stylesInjected || typeof document === 'undefined') return;
    stylesInjected = true;
    if (document.getElementById('eko-exam-guard-styles')) return;
    const style = document.createElement('style');
    style.id = 'eko-exam-guard-styles';
    style.textContent = `
      /* === Portal Guru: Panel Konfigurasi Mode Ujian Aman === */
      .eg-config-card {
        border: 1.5px solid var(--border, #CBD5E1);
        border-radius: 16px;
        background: var(--surface-soft, #F8FAFC);
        padding: 16px;
        transition: border-color 0.16s ease, background-color 0.16s ease;
      }
      .eg-config-card.is-enabled {
        border-color: #059669;
        background: #F0FDF9;
      }
      .eg-config-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
      }
      .eg-switch-label {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        cursor: pointer;
        min-height: 44px;
        user-select: none;
      }
      .eg-switch-input {
        appearance: none;
        -webkit-appearance: none;
        width: 46px;
        height: 26px;
        border-radius: 999px;
        background: #CBD5E1;
        position: relative;
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 0.16s ease;
      }
      .eg-switch-input::after {
        content: '';
        position: absolute;
        top: 3px;
        left: 3px;
        width: 20px;
        height: 20px;
        border-radius: 999px;
        background: #FFFFFF;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.22);
        transition: transform 0.16s ease;
      }
      .eg-switch-input:checked {
        background: #059669;
      }
      .eg-switch-input:checked::after {
        transform: translateX(20px);
      }
      .eg-switch-input:focus-visible {
        outline: 3px solid #0284C7;
        outline-offset: 2px;
      }
      .eg-config-body {
        margin-top: 14px;
        padding-top: 14px;
        border-top: 1px solid var(--border, #E2E8F0);
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .eg-choice-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }
      .eg-choice-grid.cols-2 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .eg-choice-btn {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 3px;
        padding: 10px 12px;
        min-height: 48px;
        border-radius: 12px;
        border: 1.5px solid var(--border, #CBD5E1);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #0F172A);
        text-align: left;
        cursor: pointer;
        transition: border-color 0.15s ease, background-color 0.15s ease;
      }
      .eg-choice-btn:hover {
        border-color: #059669;
      }
      .eg-choice-btn.is-selected {
        border-color: #059669;
        background: #ECFDF5;
        color: #065F46;
      }
      .eg-choice-title {
        font-size: 13px;
        font-weight: 800;
        line-height: 1.3;
      }
      .eg-choice-sub {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--muted, #475569);
        line-height: 1.35;
      }
      .eg-choice-btn.is-selected .eg-choice-sub {
        color: #047857;
      }
      .eg-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border-radius: 12px;
        background: var(--surface, #FFFFFF);
        border: 1px solid var(--border, #E2E8F0);
      }
      .eg-note-box {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: #FEF3C7;
        border: 1px solid #F59E0B;
        color: #78350F;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.45;
      }

      /* === Lencana Mode Ujian Aman & Status Integritas === */
      .eg-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        white-space: nowrap;
        line-height: 1.3;
      }
      .eg-badge.is-guard {
        background: #ECFDF5;
        color: #065F46;
        border: 1px solid #6EE7B7;
      }
      .eg-badge.is-app {
        background: #E0E7FF;
        color: #3730A3;
        border: 1px solid #A5B4FC;
      }
      .eg-badge.is-clean {
        background: #DCFCE7;
        color: #166534;
        border: 1px solid #86EFAC;
      }
      .eg-badge.is-warn {
        background: #FEF3C7;
        color: #92400E;
        border: 1px solid #FCD34D;
      }
      .eg-badge.is-locked {
        background: #FEE2E2;
        color: #991B1B;
        border: 1px solid #FCA5A5;
      }
      .eg-badge.is-auto {
        background: #E0E7FF;
        color: #3730A3;
        border: 1px solid #A5B4FC;
      }
      .eg-badge.is-muted {
        background: #F1F5F9;
        color: #475569;
        border: 1px solid #CBD5E1;
      }
      .eg-integrity-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        min-height: 32px;
        border-radius: 8px;
        font-size: 11.5px;
        font-weight: 800;
        cursor: pointer;
        border: 1px solid transparent;
        transition: opacity 0.15s ease, transform 0.12s ease;
      }
      .eg-integrity-btn:hover { opacity: 0.9; }
      .eg-integrity-btn:focus-visible { outline: 3px solid #0284C7; outline-offset: 2px; }
      .eg-integrity-btn.is-clean { background: #DCFCE7; color: #166534; border-color: #86EFAC; }
      .eg-integrity-btn.is-warn { background: #FEF3C7; color: #92400E; border-color: #FCD34D; }
      .eg-integrity-btn.is-locked { background: #FEE2E2; color: #991B1B; border-color: #FCA5A5; }
      .eg-integrity-btn.is-auto { background: #E0E7FF; color: #3730A3; border-color: #A5B4FC; }
      .eg-integrity-btn.is-muted { background: #F1F5F9; color: #475569; border-color: #CBD5E1; }

      /* === Student CBT Exam Guard Workspace & Protections === */
      .eko-exam-guard-active,
      .eko-exam-guard-active * {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      .eko-exam-modal-wrap {
        padding: 12px !important;
        background: rgba(15, 23, 42, 0.78) !important;
      }
      .eko-exam-modal {
        max-width: 860px !important;
        width: 100%;
        position: relative;
        overflow: hidden;
      }
      .eko-exam-watermark {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 10050;
        overflow: hidden;
        opacity: 0.065;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        align-content: space-around;
        gap: 36px;
        padding: 24px;
      }
      .eko-exam-watermark span {
        font-size: 14px;
        font-weight: 800;
        color: #0F172A;
        transform: rotate(-24deg);
        white-space: nowrap;
        text-align: center;
        letter-spacing: 0.04em;
      }
      .eg-cbt-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 18px;
        background: var(--surface-soft, #F8FAFC);
        border-bottom: 1.5px solid var(--border, #E2E8F0);
        flex-wrap: wrap;
      }
      .eg-cbt-timer {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 900;
        font-variant-numeric: tabular-nums;
        background: #ECFDF5;
        color: #065F46;
        border: 1px solid #6EE7B7;
      }
      .eg-cbt-timer.is-urgent {
        background: #FEE2E2;
        color: #991B1B;
        border-color: #FCA5A5;
      }
      .eg-q-pills {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .eg-q-pill {
        min-width: 34px;
        height: 34px;
        padding: 0 8px;
        border-radius: 9px;
        border: 1.5px solid var(--border, #CBD5E1);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #1E293B);
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .eg-q-pill.is-answered {
        background: #ECFDF5;
        border-color: #10B981;
        color: #065F46;
      }
      .eg-q-pill.is-current {
        background: #059669;
        border-color: #047857;
        color: #FFFFFF;
      }
      .eg-opt-btn {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        width: 100%;
        min-height: 46px;
        padding: 12px 14px;
        border-radius: 12px;
        border: 1.5px solid var(--border, #CBD5E1);
        background: var(--surface, #FFFFFF);
        color: var(--ink, #0F172A);
        text-align: left;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.45;
        transition: border-color 0.14s ease, background-color 0.14s ease;
      }
      .eg-opt-btn:hover {
        border-color: #059669;
        background: #F8FAFC;
      }
      .eg-opt-btn.is-selected {
        border-color: #059669;
        background: #ECFDF5;
        color: #064E3B;
      }
      .eg-opt-key {
        width: 26px;
        height: 26px;
        border-radius: 8px;
        background: var(--surface-soft, #F1F5F9);
        color: var(--ink, #334155);
        font-size: 12px;
        font-weight: 900;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .eg-opt-btn.is-selected .eg-opt-key {
        background: #059669;
        color: #FFFFFF;
      }
      .eg-alert-stage {
        padding: 28px 24px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 14px;
      }
      .eg-alert-icon {
        width: 60px;
        height: 60px;
        border-radius: 16px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
      }
      .eg-alert-icon.is-warn {
        background: #FEF3C7;
        color: #B45309;
        border: 1.5px solid #F59E0B;
      }
      .eg-alert-icon.is-locked {
        background: #FEE2E2;
        color: #B91C1C;
        border: 1.5px solid #EF4444;
      }
      .eg-alert-icon.is-info {
        background: #E0E7FF;
        color: #3730A3;
        border: 1.5px solid #818CF8;
      }
      .eg-rule-list {
        width: 100%;
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 14px 16px;
        border-radius: 14px;
        background: var(--surface-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
      }
      .eg-rule-item {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        font-size: 13px;
        font-weight: 600;
        color: var(--ink, #1E293B);
        line-height: 1.45;
      }
      .eg-event-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 10px;
        background: var(--surface-soft, #F8FAFC);
        border: 1px solid var(--border, #E2E8F0);
        flex-wrap: wrap;
      }
      .eg-locked-banner {
        border: 1.5px solid #EF4444 !important;
        background: #FEF2F2 !important;
        color: #7F1D1D !important;
      }
      .eg-locked-banner-title { color: #991B1B; }
      .eg-locked-banner-sub { color: #7F1D1D; }
      .eg-locked-banner-ico {
        background: #FEE2E2;
        color: #991B1B;
      }
      .eg-unlocked-note {
        padding: 10px 12px;
        border-radius: 12px;
        background: #ECFDF5;
        border: 1px solid #6EE7B7;
        color: #065F46;
        font-size: 12px;
        font-weight: 700;
        line-height: 1.45;
      }

      /* === Dark Mode Overrides === */
      [data-theme="dark"] .eg-config-card,
      .dark .eg-config-card {
        background: #0F172A;
        border-color: rgba(148, 163, 184, 0.25);
      }
      [data-theme="dark"] .eg-config-card.is-enabled,
      .dark .eg-config-card.is-enabled {
        background: rgba(16, 185, 129, 0.1);
        border-color: #10B981;
      }
      [data-theme="dark"] .eg-choice-btn,
      [data-theme="dark"] .eg-toggle-row,
      [data-theme="dark"] .eg-q-pill,
      [data-theme="dark"] .eg-opt-btn,
      [data-theme="dark"] .eg-rule-list,
      [data-theme="dark"] .eg-event-row,
      .dark .eg-choice-btn,
      .dark .eg-toggle-row,
      .dark .eg-q-pill,
      .dark .eg-opt-btn,
      .dark .eg-rule-list,
      .dark .eg-event-row {
        background: #131C2E;
        border-color: rgba(148, 163, 184, 0.24);
        color: #F8FAFC;
      }
      [data-theme="dark"] .eg-choice-btn.is-selected,
      [data-theme="dark"] .eg-opt-btn.is-selected,
      [data-theme="dark"] .eg-q-pill.is-answered,
      .dark .eg-choice-btn.is-selected,
      .dark .eg-opt-btn.is-selected,
      .dark .eg-q-pill.is-answered {
        background: rgba(16, 185, 129, 0.2);
        border-color: #34D399;
        color: #ECFDF5;
      }
      [data-theme="dark"] .eg-choice-sub,
      .dark .eg-choice-sub {
        color: #CBD5E1;
      }
      [data-theme="dark"] .eg-choice-btn.is-selected .eg-choice-sub,
      .dark .eg-choice-btn.is-selected .eg-choice-sub {
        color: #A7F3D0;
      }
      [data-theme="dark"] .eg-note-box,
      .dark .eg-note-box {
        background: rgba(245, 158, 11, 0.16);
        border-color: rgba(251, 191, 36, 0.45);
        color: #FDE68A;
      }
      [data-theme="dark"] .eg-badge.is-guard,
      [data-theme="dark"] .eg-badge.is-clean,
      [data-theme="dark"] .eg-integrity-btn.is-clean,
      [data-theme="dark"] .eg-cbt-timer,
      .dark .eg-badge.is-guard,
      .dark .eg-badge.is-clean,
      .dark .eg-integrity-btn.is-clean,
      .dark .eg-cbt-timer {
        background: rgba(16, 185, 129, 0.2);
        color: #6EE7B7;
        border-color: rgba(52, 211, 153, 0.45);
      }
      [data-theme="dark"] .eg-badge.is-warn,
      [data-theme="dark"] .eg-integrity-btn.is-warn,
      .dark .eg-badge.is-warn,
      .dark .eg-integrity-btn.is-warn {
        background: rgba(245, 158, 11, 0.2);
        color: #FDE68A;
        border-color: rgba(251, 191, 36, 0.45);
      }
      [data-theme="dark"] .eg-badge.is-locked,
      [data-theme="dark"] .eg-integrity-btn.is-locked,
      [data-theme="dark"] .eg-cbt-timer.is-urgent,
      .dark .eg-badge.is-locked,
      .dark .eg-integrity-btn.is-locked,
      .dark .eg-cbt-timer.is-urgent {
        background: rgba(239, 68, 68, 0.22);
        color: #FECACA;
        border-color: rgba(248, 113, 113, 0.45);
      }
      [data-theme="dark"] .eg-badge.is-app,
      [data-theme="dark"] .eg-badge.is-auto,
      [data-theme="dark"] .eg-integrity-btn.is-auto,
      .dark .eg-badge.is-app,
      .dark .eg-badge.is-auto,
      .dark .eg-integrity-btn.is-auto {
        background: rgba(99, 102, 241, 0.22);
        color: #C7D2FE;
        border-color: rgba(129, 140, 248, 0.45);
      }
      [data-theme="dark"] .eg-badge.is-muted,
      [data-theme="dark"] .eg-integrity-btn.is-muted,
      .dark .eg-badge.is-muted,
      .dark .eg-integrity-btn.is-muted {
        background: #1E293B;
        color: #CBD5E1;
        border-color: rgba(148, 163, 184, 0.3);
      }
      [data-theme="dark"] .eg-cbt-bar,
      .dark .eg-cbt-bar {
        background: #0F172A;
        border-color: rgba(148, 163, 184, 0.22);
      }
      [data-theme="dark"] .eg-opt-key,
      .dark .eg-opt-key {
        background: #1E293B;
        color: #E2E8F0;
      }
      [data-theme="dark"] .eko-exam-watermark span,
      .dark .eko-exam-watermark span {
        color: #F8FAFC;
      }
      [data-theme="dark"] .eg-locked-banner,
      .dark .eg-locked-banner {
        background: rgba(239, 68, 68, 0.16) !important;
        border-color: rgba(248, 113, 113, 0.55) !important;
        color: #FEE2E2 !important;
      }
      [data-theme="dark"] .eg-locked-banner-title,
      .dark .eg-locked-banner-title { color: #FECACA !important; }
      [data-theme="dark"] .eg-locked-banner-sub,
      .dark .eg-locked-banner-sub { color: #FEE2E2 !important; }
      [data-theme="dark"] .eg-locked-banner-ico,
      .dark .eg-locked-banner-ico {
        background: rgba(239, 68, 68, 0.25);
        color: #FECACA;
      }
      [data-theme="dark"] .eg-unlocked-note,
      .dark .eg-unlocked-note {
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(52, 211, 153, 0.45);
        color: #A7F3D0;
      }

      /* === Responsive Breakpoints (Tablet & Mobile) === */
      @media (max-width: 820px) {
        .eg-choice-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 600px) {
        .eg-choice-grid,
        .eg-choice-grid.cols-2 {
          grid-template-columns: 1fr;
        }
        .eg-cbt-bar {
          padding: 10px 14px;
        }
        .eg-alert-stage {
          padding: 20px 14px;
        }
        .eko-exam-watermark {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .eg-switch-input,
        .eg-switch-input::after,
        .eg-config-card,
        .eg-choice-btn,
        .eg-opt-btn {
          transition: none !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  return Object.freeze({
    DEFAULT_CONFIG,
    TOLERANCE_PRESETS,
    VIOLATION_REASON_LABELS,
    normalizeConfig,
    getDesktopBridge,
    isDesktopApp,
    getPlatformTag,
    setDesktopExamGuard,
    getDesktopExamGuardStatus,
    subscribeDesktopExamGuardEvents,
    createDesktopExamGuardHandshake,
    hashSeed32,
    createSeededRng,
    buildDeterministicPermutation,
    invertPermutation,
    resolveCanonicalQuestionType,
    getCanonicalOptions,
    getCanonicalStatements,
    getCanonicalPgExpectedIndex,
    getCanonicalMultiExpectedIndices,
    buildExamQuestionPlan,
    mapDisplayAnswerToCanonical,
    mapCanonicalAnswerToDisplay,
    isQuestionAnsweredCanonical,
    gradeCanonicalAnswers,
    computeClockOffsetMs,
    getRemainingSeconds,
    formatTimer,
    createViolationGuard,
    getDraftStorageKey,
    readLocalDraft,
    writeLocalDraft,
    clearLocalDraft,
    formatViolationReason,
    summarizeSessionIntegrity,
    ensureStyles,
  });
});
