// Onboarding & interactive spotlight tour state (persisted in user_metadata + localStorage).
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const t = (k, p) => (EK.t ? EK.t(k, p) : k);
  const locPhase = (g) => (EK.i18n && typeof EK.i18n.localizePhase === 'function' ? EK.i18n.localizePhase(g) : (g === 10 ? 'Fase E' : g === 11 ? 'Fase F1' : 'Fase F2'));
  const locMtn = (name) => (EK.i18n && typeof EK.i18n.localizeMountainName === 'function' ? EK.i18n.localizeMountainName(name) : name);

  const LP_DEMO_KEY = 'ekopuncak_lp_hots_demo';
  const LP_DEMO_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
  const CHAT_SESSIONS_KEY = 'ekopuncak_chat_sessions';
  const SPOTLIGHT_SESSION_KEY = 'ekopuncak_spotlight_tour_v2';
  const SPOTLIGHT_SESSION_TTL_MS = 30 * 60 * 1000; // 30 menit per sesi tab aktif
  const ONBOARDING_HANDOFF_KEY = 'ekopuncak_ob_just_completed_v1';
  const ONBOARDING_HANDOFF_TTL_MS = 10 * 60 * 1000; // 10 menit handoff pasca Lengkapi Profil

  const ASSETS = Object.freeze({
    wave1: 'assets/img/raka-wave-1.webp',
    wave2: 'assets/img/raka-wave-2.webp',
    checklist: 'assets/img/raka-guide-checklist.webp',
    celebrate: 'assets/img/raka-guide-celebrate.webp',
    map: 'assets/img/raka-guide-map.webp',
  });

  const MISSION_KEYS = Object.freeze(['pos1', 'materi', 'hots', 'ekotutor']);
  const TEACHER_STEP_KEYS = Object.freeze(['create_class', 'assign_task', 'view_analytics']);

  function defaultTeacherState() {
    return {
      steps: {
        create_class: false,
        assign_task: false,
        view_analytics: false,
      },
      dismissed: false,
      collapsed: false,
    };
  }

  function normalizeTeacherState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const st = src.steps && typeof src.steps === 'object' ? src.steps : {};
    return {
      steps: {
        create_class: Boolean(st.create_class),
        assign_task: Boolean(st.assign_task),
        view_analytics: Boolean(st.view_analytics),
      },
      dismissed: Boolean(src.dismissed),
      collapsed: Boolean(src.collapsed),
    };
  }

  function canonicalTeacherJson(st) {
    const n = normalizeTeacherState(st);
    return JSON.stringify({
      steps: {
        create_class: n.steps.create_class,
        assign_task: n.steps.assign_task,
        view_analytics: n.steps.view_analytics,
      },
      dismissed: n.dismissed,
      collapsed: n.collapsed,
    });
  }

  function teacherCacheKeyFor(uid) {
    return `${String(uid)}:ekopuncak_teacher_onboarding`;
  }

  function readTeacherLocalCache(uid) {
    if (!uid) return null;
    try {
      const raw = localStorage.getItem(teacherCacheKeyFor(uid));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? normalizeTeacherState(parsed) : null;
    } catch (e) {
      return null;
    }
  }

  function writeTeacherLocalCache(uid, st) {
    if (!uid) return;
    try {
      localStorage.setItem(teacherCacheKeyFor(uid), canonicalTeacherJson(st));
    } catch (e) {}
  }

  function defaultState() {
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
    };
  }

  function normalizeGrade(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (n === 10 || n === 11 || n === 12) return n;
    const match = String(val).trim().match(/^(?:kelas|grade|k)?[\s_-]*(10|11|12)$/i);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed === 10 || parsed === 11 || parsed === 12) return parsed;
    }
    return null;
  }

  function normalizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const m = src.missions && typeof src.missions === 'object' ? src.missions : {};
    return {
      onboarding_done: Boolean(src.onboarding_done),
      grade_level: normalizeGrade(src.grade_level),
      missions: {
        pos1: Boolean(m.pos1),
        materi: Boolean(m.materi),
        hots: Boolean(m.hots),
        ekotutor: Boolean(m.ekotutor),
      },
      mission_card_dismissed: Boolean(src.mission_card_dismissed),
      celebration_seen: Boolean(src.celebration_seen),
      spotlight_done: Boolean(src.spotlight_done),
    };
  }

  function canonicalJson(st) {
    const n = normalizeState(st);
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
    });
  }

  function cacheKeyFor(uid) {
    return `${String(uid)}:ekopuncak_onboarding`;
  }

  function readLocalCache(uid) {
    if (!uid) return null;
    try {
      const raw = localStorage.getItem(cacheKeyFor(uid));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? normalizeState(parsed) : null;
    } catch (e) {
      return null;
    }
  }

  function writeLocalCache(uid, st) {
    if (!uid) return;
    try {
      localStorage.setItem(cacheKeyFor(uid), canonicalJson(st));
    } catch (e) {}
  }

  function readValidLpHotsDemo() {
    try {
      const raw = localStorage.getItem(LP_DEMO_KEY);
      if (!raw) return { valid: false, expired: false };
      const parsed = JSON.parse(raw);
      const ts = Number(parsed && parsed.completedAt);
      if (!Number.isFinite(ts) || ts <= 0) {
        return { valid: false, expired: true };
      }
      const age = Date.now() - ts;
      if (age >= -60000 && age < LP_DEMO_TTL_MS) {
        return { valid: true, expired: false, data: parsed };
      }
      return { valid: false, expired: true };
    } catch (e) {
      return { valid: false, expired: true };
    }
  }

  function clearLpHotsDemo() {
    try {
      localStorage.removeItem(LP_DEMO_KEY);
    } catch (e) {}
  }

  function hasPassivePos1Progress(S) {
    if (!S || typeof S !== 'object') return false;
    const exp = S.mountainExpeditionProgress;
    if (exp && typeof exp === 'object') {
      const bag = exp.mountains && typeof exp.mountains === 'object' ? exp.mountains : exp;
      const wych = bag.wycheproof;
      if (wych && typeof wych === 'object') {
        if ((Number(wych.completedPos) || 0) >= 1) return true;
        if (wych.posStars && Object.values(wych.posStars).some((v) => Number(v) >= 1)) return true;
      }
      // Juga cek jika ada gunung lain yang pos pertamanya sudah tuntas
      for (const [k, m] of Object.entries(bag)) {
        if (k === 'unlockedRewards' || k === 'seenStories' || !m || typeof m !== 'object') continue;
        if ((Number(m.completedPos) || 0) >= 1) return true;
        if (m.posStars && Object.values(m.posStars).some((v) => Number(v) >= 1)) return true;
      }
    }
    if (S.trails && typeof S.trails === 'object') {
      for (const tr of Object.values(S.trails)) {
        if (tr && (Number(tr.pos) || 0) >= 1) return true;
      }
    }
    return false;
  }

  function hasPassiveMateriProgress(S) {
    if (!S || typeof S !== 'object') return false;
    if (Array.isArray(S.videosWatched) && S.videosWatched.length > 0) return true;
    if (Array.isArray(S.pdfsRead) && S.pdfsRead.length > 0) return true;
    if (S.chapters && typeof S.chapters === 'object') {
      if (Object.values(S.chapters).some((c) => c && (c.read || c.quiz != null))) return true;
    }
    return false;
  }

  function hasPassiveHotsProgress(S) {
    if (!S || typeof S !== 'object') return false;
    const qa = S.questionAttempts;
    if (qa && typeof qa === 'object') {
      for (const subMap of Object.values(qa)) {
        if (subMap && typeof subMap === 'object' && Object.keys(subMap).length > 0) return true;
      }
    }
    return false;
  }

  function hasPassiveTutorProgress(uid) {
    if (!uid) return false;
    try {
      const raw = localStorage.getItem(`${CHAT_SESSIONS_KEY}_${uid}`);
      if (!raw) return false;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return false;
      return list.some((s) => Array.isArray(s && s.messages) && s.messages.some((m) => m && m.role === 'user'));
    } catch (e) {
      return false;
    }
  }

  function readOnboardingHandoff(uid) {
    if (!uid) return null;
    try {
      const raw = sessionStorage.getItem(ONBOARDING_HANDOFF_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || String(parsed.uid || '') !== String(uid)) return null;
      const age = Date.now() - Number(parsed.ts || 0);
      if (age < -60000 || age > ONBOARDING_HANDOFF_TTL_MS) {
        clearOnboardingHandoff();
        return null;
      }
      return {
        uid: String(parsed.uid),
        grade: normalizeGrade(parsed.grade),
        role: parsed.role === 'teacher' ? 'teacher' : 'student',
        fresh: Boolean(parsed.fresh),
      };
    } catch (e) {
      return null;
    }
  }

  function clearOnboardingHandoff() {
    try {
      sessionStorage.removeItem(ONBOARDING_HANDOFF_KEY);
    } catch (e) {}
  }

  function isCurrentUserTeacher() {
    if (isTeacher) return true;
    try {
      const storeRole = EK.store && typeof EK.store.get === 'function' ? EK.store.get()?.user?.role : '';
      const sessRole = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession()?.user?.role : '';
      return storeRole === 'teacher' || sessRole === 'teacher';
    } catch (e) {
      return false;
    }
  }

  function hasBlockingModalOpen() {
    if (setupModalApi || guideModalApi) return true;
    try {
      const gateRoot = document.getElementById('profileOnboardingGateRoot');
      if (gateRoot && !gateRoot.hidden && gateRoot.childElementCount > 0) return true;
      const modalRoot = document.getElementById('modalRoot');
      if (modalRoot && modalRoot.childElementCount > 0) return true;
      const spotCel = document.getElementById('obSpotCelebration');
      if (spotCel && spotCel.isConnected) return true;
    } catch (e) {}
    return false;
  }

  function extractExplicitRegistrationGrade(authUser, sess) {
    const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
      ? authUser.user_metadata
      : {};
    const metaGrade = normalizeGrade(meta.grade ?? meta.grade_level);
    if (metaGrade) return metaGrade;

    const su = (sess && sess.user && typeof sess.user === 'object') ? sess.user : {};
    const sp = (sess && sess.profile && typeof sess.profile === 'object') ? sess.profile : {};
    if (su.profileCompleted === true || su.profile_completed === true || meta.profile_completed === true) {
      const sGrade = normalizeGrade(su.grade ?? su.kelas ?? sp.grade ?? sp.kelas);
      if (sGrade) return sGrade;
    }
    return null;
  }

  function getTotalUserXp(S, sess) {
    const su = (S && S.user) || {};
    const sessU = (sess && sess.user) || {};
    return Math.max(
      Number(su.xp) || 0,
      Number(su.xp_total) || 0,
      Number(sessU.xp) || 0,
      Number(sessU.xp_total) || 0
    );
  }

  // Internal singleton runtime state
  let currentUid = '';
  let ready = false;
  let autoSkipped = false;
  let isTeacher = false;
  let state = defaultState();
  let lastCloudSig = null; // Canonical JSON of last known user_metadata.ekopuncak_onboarding
  let fromLpHotsDemo = false;
  let initPromise = null;
  let setupModalApi = null;
  let guideModalApi = null;
  let spotlightRuntime = null;
  let spotlightAutoTimer = null;
  let eligibleForAutoSpotlight = false;
  let teacherReady = false;
  let teacherAutoSkipped = false;
  let teacherInitialHadNoState = false;
  let teacherInitialQueryTimedOut = false;
  let teacherUserInteracted = false;
  let teacherState = defaultTeacherState();
  let lastTeacherCloudSig = null;
  let teacherClasses = [];
  let lastCopiedInviteText = '';
  let cloudWriteChain = Promise.resolve();
  const subscribers = new Set();

  function notify() {
    subscribers.forEach((fn) => {
      try { fn(getSnapshot()); } catch (e) {}
    });
    // Perbarui slot Misi Siswa di Beranda bila sedang tampil
    const slot = document.getElementById('onboardingMissionSlot');
    if (slot) {
      renderMissionCard(slot);
    }
    // Perbarui slot Mulai Cepat Pendidik di Portal Guru bila sedang tampil
    const teacherSlot = document.getElementById('teacherOnboardingSlot');
    if (teacherSlot) {
      renderTeacherQuickstartCard(teacherSlot);
    }
  }

  function getSnapshot() {
    return {
      ready,
      autoSkipped,
      isTeacher,
      uid: currentUid,
      fromLpHotsDemo,
      state: normalizeState(state),
      teacherReady,
      teacherAutoSkipped,
      teacherState: normalizeTeacherState(teacherState),
      teacherClasses: teacherClasses.slice(),
    };
  }

  function queueTeacherCloudMetadataUpdate(payload) {
    const normalized = normalizeTeacherState(payload);
    const sig = canonicalTeacherJson(normalized);
    // Avoid updateUser loops when state matches the last synced cloud snapshot
    if (sig === lastTeacherCloudSig) return Promise.resolve({ ok: true, skipped: true });
    if (!isTeacher || teacherAutoSkipped || !currentUid) return Promise.resolve({ ok: false, skipped: true });

    lastTeacherCloudSig = sig;
    cloudWriteChain = cloudWriteChain
      .catch(() => {})
      .then(async () => {
        try {
          const sb = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
          if (sb && sb.auth && typeof sb.auth.updateUser === 'function') {
            const sessRes = await Promise.race([
              sb.auth.getSession(),
              new Promise((resolve) => setTimeout(() => resolve({ data: { session: null } }), 2500)),
            ]);
            const activeSession = sessRes && sessRes.data && sessRes.data.session;
            if (activeSession && activeSession.user && activeSession.user.id === currentUid) {
              const { error } = await sb.auth.updateUser({
                data: { ekopuncak_teacher_onboarding: normalized },
              });
              if (!error) return { ok: true };
            }
          }
          const localSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
          if (
            localSess &&
            localSess.mode === 'cloud' &&
            localSess.accessToken &&
            EK.db &&
            EK.db.auth &&
            typeof EK.db.auth.updateAuthMetadata === 'function'
          ) {
            return await EK.db.auth.updateAuthMetadata({ ekopuncak_teacher_onboarding: normalized });
          }
        } catch (err) {
          console.warn('[EkoPuncak TeacherOnboarding] Sinkronisasi user_metadata tertunda:', err && (err.message || err));
        }
        return { ok: false };
      });
    return cloudWriteChain;
  }

  function saveTeacherStateChange(mutatorFn) {
    if (!currentUid || !isTeacher) return false;
    teacherUserInteracted = true;
    const prevSig = canonicalTeacherJson(teacherState);
    const draft = normalizeTeacherState(teacherState);
    mutatorFn(draft);
    const next = normalizeTeacherState(draft);
    const nextSig = canonicalTeacherJson(next);
    if (nextSig === prevSig) return false;

    teacherState = next;
    writeTeacherLocalCache(currentUid, teacherState);
    queueTeacherCloudMetadataUpdate(teacherState);
    notify();
    return true;
  }

  function countCompletedTeacherSteps(st = teacherState) {
    const s = (st && st.steps) || {};
    return TEACHER_STEP_KEYS.reduce((acc, k) => acc + (s[k] ? 1 : 0), 0);
  }

  function isTeacherCardVisible() {
    if (!isTeacher || !teacherReady || teacherAutoSkipped) return false;
    if (teacherState.dismissed) return false;
    return true;
  }

  function buildTeacherInviteText(cls) {
    const S = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
    const teacherName = String((S && S.user && S.user.name) || t('tob.defaultTeacherName')).trim();
    const className = String((cls && cls.name) || t('tob.defaultClassName')).trim();
    const joinCode = String((cls && cls.join_code) || '').trim().toUpperCase();
    return t('tob.inviteTemplate', { className, joinCode, teacherName });
  }

  async function copyTextSafe(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  async function handleCopyTeacherInvite(cls, btnEl) {
    if (!cls || !cls.join_code) return false;
    const inviteText = buildTeacherInviteText(cls);
    const ok = await copyTextSafe(inviteText);
    lastCopiedInviteText = inviteText;

    if (btnEl) {
      const origHtml = btnEl.dataset.origHtml || btnEl.innerHTML;
      btnEl.dataset.origHtml = origHtml;
      btnEl.classList.add('is-copied');
      btnEl.setAttribute('data-copied', 'true');
      btnEl.innerHTML = `<i data-lucide="check" class="ic-xs" aria-hidden="true"></i><span>${EK.u ? EK.u.esc(t('common.copied')) : t('common.copied')}</span>`;
      if (EK.u && typeof EK.u.icons === 'function') EK.u.icons(btnEl);
      clearTimeout(btnEl._copyResetTimer);
      btnEl._copyResetTimer = setTimeout(() => {
        if (!btnEl.isConnected) return;
        btnEl.classList.remove('is-copied');
        btnEl.removeAttribute('data-copied');
        btnEl.innerHTML = btnEl.dataset.origHtml || origHtml;
        if (EK.u && typeof EK.u.icons === 'function') EK.u.icons(btnEl);
      }, 2400);
    }

    if (EK.u && typeof EK.u.toast === 'function') {
      EK.u.toast(
        ok ? t('tob.inviteCopiedTitle') : t('tob.classCodeLabel', { code: cls.join_code }),
        {
          type: ok ? 'success' : 'info',
          sub: t('tob.inviteCopiedSub', { code: cls.join_code }),
        }
      );
    }
    return ok;
  }

  function focusTeacherAnalyticsSection() {
    const scrollToAnchor = (triesLeft) => {
      const anchor = document.getElementById('tpDashAnalyticsAnchor');
      if (anchor) {
        try {
          anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {}
        anchor.classList.remove('tob-analytics-highlight');
        void anchor.offsetWidth;
        anchor.classList.add('tob-analytics-highlight');
        setTimeout(() => anchor.classList.remove('tob-analytics-highlight'), 1800);
        return;
      }
      if (triesLeft > 0) {
        setTimeout(() => scrollToAnchor(triesLeft - 1), 150);
      }
    };

    // Jika guru sedang di tab Bank Soal & Kunci pada Dasbor, beralih ke Ringkasan Kelas terlebih dahulu
    const overviewBtn = document.querySelector('[data-tp-switch-tab="overview"]');
    if (overviewBtn && !overviewBtn.classList.contains('active')) {
      overviewBtn.click();
      setTimeout(() => scrollToAnchor(10), 140);
      return;
    }

    const curHash = (window.location.hash || '#teacher-dashboard').replace('#', '');
    if (curHash !== 'teacher-dashboard') {
      if (typeof EK.navigateTo === 'function') EK.navigateTo('teacher-dashboard');
      else window.location.hash = '#teacher-dashboard';
      setTimeout(() => scrollToAnchor(12), 200);
    } else {
      scrollToAnchor(8);
    }
  }

  // Teacher quickstart card (portal dashboard)
  function renderTeacherQuickstartCard(containerEl) {
    const u = EK.u;
    if (!containerEl || !u) return;

    if (!isTeacherCardVisible()) {
      containerEl.innerHTML = '';
      return;
    }

    const doneCount = countCompletedTeacherSteps(teacherState);
    const pct = Math.round((doneCount / 3) * 100);
    const isAllDone = doneCount === 3;
    const isCollapsed = Boolean(teacherState.collapsed);
    const primaryClass = teacherClasses.find((c) => c && c.join_code) || teacherClasses[0] || null;
    const hasClass = Boolean(primaryClass);

    const stepsDef = [
      {
        id: 'create_class',
        num: 1,
        icon: 'school',
        title: t('tob.step1Title'),
        desc: hasClass
          ? t('tob.step1DescActive', { name: primaryClass.name, grade: t('common.gradeLabel', { grade: primaryClass.grade || 11 }), code: primaryClass.join_code })
          : t('tob.step1DescEmpty'),
        done: Boolean(teacherState.steps.create_class),
        cta: hasClass ? t('tob.step1CtaManage') : t('tob.step1CtaCreate'),
      },
      {
        id: 'assign_task',
        num: 2,
        icon: 'clipboard-check',
        title: t('tob.step2Title'),
        desc: t('tob.step2Desc'),
        done: Boolean(teacherState.steps.assign_task),
        cta: t('tob.step2Cta'),
      },
      {
        id: 'view_analytics',
        num: 3,
        icon: 'bar-chart-3',
        title: t('tob.step3Title'),
        desc: t('tob.step3Desc'),
        done: Boolean(teacherState.steps.view_analytics),
        cta: t('tob.step3Cta'),
      },
    ];

    containerEl.innerHTML = `
      <section class="tob-card${isAllDone ? ' is-complete' : ''}${isCollapsed ? ' is-collapsed' : ''}" data-tob-card data-i18n-static="true" aria-label="${u.esc(t('tob.title'))}">
        <div class="tob-accent-bar" aria-hidden="true"></div>

        <div class="tob-head">
          <div class="tob-head-left">
            <div class="tob-emblem" aria-hidden="true">
              <i data-lucide="${isAllDone ? 'shield-check' : 'graduation-cap'}" class="ic-md"></i>
            </div>
            <div class="tob-head-copy">
              <div class="tob-badge-row">
                <span class="tob-portal-badge">${u.esc(t('tob.portalBadge'))}</span>
                <span class="tob-progress-pill tabular" aria-label="${u.esc(t('tob.progAria', { done: doneCount }))}">${u.esc(isAllDone ? t('tob.allDonePill') : t('tob.stepsPill', { done: doneCount }))}</span>
              </div>
              <h2 class="tob-title">${u.esc(isAllDone ? t('tob.titleReady') : t('tob.title'))}</h2>
              <p class="tob-subtitle">
                ${u.esc(isAllDone ? t('tob.subReady') : t('tob.subStart'))}
              </p>
            </div>
          </div>

          <div class="tob-head-controls">
            <button
              type="button"
              class="tob-ctrl-btn"
              data-tob-toggle-collapse
              aria-expanded="${!isCollapsed}"
              aria-label="${u.esc(isCollapsed ? t('tob.expandAria') : t('tob.collapseAria'))}"
            >
              <i data-lucide="${isCollapsed ? 'chevron-down' : 'chevron-up'}" class="ic-xs" aria-hidden="true"></i>
              <span>${u.esc(isCollapsed ? t('tob.showBtn') : t('tob.collapseBtn'))}</span>
            </button>
            ${
              isAllDone
                ? `<button type="button" class="btn btn-primary btn-sm tob-close-ready-btn" data-tob-dismiss>
                     <i data-lucide="check" class="ic-xs" aria-hidden="true"></i>
                     <span>${u.esc(t('tob.closeGuideBtn'))}</span>
                   </button>`
                : `<button type="button" class="tob-dismiss-btn" data-tob-dismiss aria-label="${u.esc(t('tob.hideAria'))}">${u.esc(t('tob.hideBtn'))}</button>`
            }
          </div>
        </div>

        <div class="tob-prog-wrap" role="progressbar" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="3" aria-label="${u.esc(t('tob.progBarAria'))}">
          <div class="tob-prog-track">
            <div class="tob-prog-fill" style="width:${pct}%"></div>
          </div>
        </div>

        ${
          !isCollapsed
            ? `
          <div class="tob-steps-list" role="list">
            ${stepsDef
              .map((step) => {
                const isClassStep = step.id === 'create_class';
                const isTaskStep = step.id === 'assign_task';
                return `
                  <div class="tob-step-row${step.done ? ' is-done' : ''}" role="listitem" data-tob-step-row="${step.id}">
                    <span class="tob-step-marker${step.done ? ' is-done' : ''}" aria-hidden="true">
                      ${step.done ? '<i data-lucide="check" class="ic-xs"></i>' : `<span>${step.num}</span>`}
                    </span>

                    <div class="tob-step-copy">
                      <div class="tob-step-title-line">
                        <span class="tob-step-title">${u.esc(step.title)}</span>
                        ${step.done ? `<span class="tob-step-done-pill">${u.esc(t('tob.doneTag'))}</span>` : ''}
                      </div>
                      <p class="tob-step-desc">${u.esc(step.desc)}</p>
                    </div>

                    <div class="tob-step-actions">
                      ${
                        isClassStep && hasClass
                          ? `<button type="button" class="tob-invite-btn" data-tob-copy-invite>
                               <i data-lucide="copy" class="ic-xs" aria-hidden="true"></i>
                               <span>${u.esc(t('tob.copyInviteBtn'))}</span>
                             </button>`
                          : ''
                      }
                      ${
                        isTaskStep && !step.done
                          ? `<button type="button" class="tob-step-secondary-btn" data-tob-go-announcements>${u.esc(t('tob.announcementsBtn'))}</button>`
                          : ''
                      }
                      <button type="button" class="tob-step-cta${step.done ? ' is-subtle' : ''}" data-tob-step-action="${step.id}">
                        <span>${u.esc(step.cta)}</span>
                        <i data-lucide="arrow-right" class="ic-xs" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>`
            : ''
        }
      </section>`;

    u.icons(containerEl);

    u.$('[data-tob-toggle-collapse]', containerEl)?.addEventListener('click', () => {
      saveTeacherStateChange((draft) => {
        draft.collapsed = !draft.collapsed;
      });
    });

    u.$('[data-tob-dismiss]', containerEl)?.addEventListener('click', () => {
      const wasDone = countCompletedTeacherSteps(teacherState) === 3;
      saveTeacherStateChange((draft) => {
        draft.dismissed = true;
      });
      if (u.toast) {
        u.toast(
          wasDone ? t('tob.toastClosed') : t('tob.toastHidden'),
          {
            type: 'info',
            sub: t('tob.toastReopenHint'),
          }
        );
      }
    });

    u.$('[data-tob-copy-invite]', containerEl)?.addEventListener('click', (e) => {
      if (primaryClass) {
        handleCopyTeacherInvite(primaryClass, e.currentTarget);
      }
    });

    u.$('[data-tob-go-announcements]', containerEl)?.addEventListener('click', () => {
      if (typeof EK.navigateTo === 'function') EK.navigateTo('teacher-announcements');
      else window.location.hash = '#teacher-announcements';
    });

    u.$$('[data-tob-step-action]', containerEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const stepId = btn.getAttribute('data-tob-step-action');
        if (stepId === 'create_class') {
          EK.teacherOnboardingOpenCreateClass = !hasClass;
          if (typeof EK.navigateTo === 'function') EK.navigateTo('teacher-classes');
          else window.location.hash = '#teacher-classes';
        } else if (stepId === 'assign_task') {
          EK.teacherOnboardingOpenCreateAssignment = true;
          if (typeof EK.navigateTo === 'function') EK.navigateTo('teacher-assignments');
          else window.location.hash = '#teacher-assignments';
        } else if (stepId === 'view_analytics') {
          completeTeacherStep('view_analytics');
          focusTeacherAnalyticsSection();
        }
      });
    });
  }

  function completeTeacherStep(stepKey, extra = {}) {
    if (!TEACHER_STEP_KEYS.includes(stepKey)) return false;
    if (!isTeacher || !currentUid) return false;
    if (Array.isArray(extra.classes)) {
      teacherClasses = extra.classes.slice();
    }
    if (!teacherReady || teacherAutoSkipped) return false;
    if (teacherState.steps[stepKey]) {
      // Tetap segarkan tampilan bila daftar kelas bertambah (agar tombol Salin Undangan memakai kode terbaru)
      if (Array.isArray(extra.classes)) notify();
      return false;
    }

    const updated = saveTeacherStateChange((draft) => {
      draft.steps[stepKey] = true;
    });
    return updated;
  }

  function readTeacherPortalLocalSnapshot(uid) {
    const empty = { classes: [], assignments: [], announcements: [], submissions: [] };
    if (!uid) return empty;
    try {
      const raw = localStorage.getItem('ekopuncak_teacher_portal_local_v1');
      if (!raw) return empty;
      const db = JSON.parse(raw);
      if (!db || typeof db !== 'object') return empty;
      const classes = Array.isArray(db.classes)
        ? db.classes.filter((c) => c && c.teacher_id === uid && !c.is_archived)
        : [];
      const assignments = Array.isArray(db.assignments)
        ? db.assignments.filter((a) => a && a.teacher_id === uid)
        : [];
      const announcements = Array.isArray(db.announcements)
        ? db.announcements.filter((a) => a && a.teacher_id === uid)
        : [];
      const asgIds = new Set(assignments.map((a) => a && a.id).filter(Boolean));
      const submissions = Array.isArray(db.submissions) && asgIds.size
        ? db.submissions.filter((s) => s && asgIds.has(s.assignment_id))
        : [];
      return { classes, assignments, announcements, submissions };
    } catch (e) {
      return empty;
    }
  }

  function queryTeacherListWithFallback(promiseFactory, fallbackList, timeoutMs = 3500) {
    const safeFallback = Array.isArray(fallbackList) ? fallbackList : [];
    if (typeof promiseFactory !== 'function') {
      return Promise.resolve({ timedOut: false, list: safeFallback });
    }
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({ timedOut: true, list: safeFallback });
        }
      }, timeoutMs);
      try {
        Promise.resolve(promiseFactory())
          .then((val) => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve({ timedOut: false, list: Array.isArray(val) ? val : safeFallback });
            }
          })
          .catch(() => {
            if (!settled) {
              settled = true;
              clearTimeout(timer);
              resolve({ timedOut: true, list: safeFallback });
            }
          });
      } catch (e) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve({ timedOut: true, list: safeFallback });
        }
      }
    });
  }

  function syncTeacherContext(ctx = {}) {
    if (!isTeacher || !currentUid) return;
    const prevCount = teacherClasses.length;
    if (Array.isArray(ctx.classes) && ctx.classes.length > 0) {
      teacherClasses = ctx.classes.slice();
    } else if (Array.isArray(ctx.classes) && ctx.authoritativeEmpty === true) {
      teacherClasses = [];
    }
    if (!teacherReady || teacherAutoSkipped) return;

    const hasClasses = teacherClasses.length > 0;
    const hasTasks =
      (Array.isArray(ctx.assignments) && ctx.assignments.length > 0) ||
      (Array.isArray(ctx.announcements) && ctx.announcements.length > 0);
    const hasSubmissions = Array.isArray(ctx.submissions) && ctx.submissions.length > 0;

    // Jika query awal sempat timeout di jaringan lambat & guru lama belum pernah punya state onboarding,
    // lakukan auto-skip tanpa menulis state saat data asli dari dasbor selesai dimuat.
    if (
      teacherInitialHadNoState &&
      teacherInitialQueryTimedOut &&
      !teacherUserInteracted &&
      hasClasses &&
      (hasTasks || hasSubmissions)
    ) {
      teacherAutoSkipped = true;
      teacherInitialQueryTimedOut = false;
      notify();
      return;
    }

    const changed = saveTeacherStateChange((draft) => {
      if (hasClasses) draft.steps.create_class = true;
      if (hasTasks) draft.steps.assign_task = true;
    });

    if (!changed && prevCount !== teacherClasses.length) {
      notify();
    }
  }

  async function initTeacherOnboarding(uid, authUser) {
    const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
      ? authUser.user_metadata
      : {};
    const hasCloudTob = Boolean(meta.ekopuncak_teacher_onboarding && typeof meta.ekopuncak_teacher_onboarding === 'object');
    const cloudTob = hasCloudTob ? normalizeTeacherState(meta.ekopuncak_teacher_onboarding) : null;
    const localTob = readTeacherLocalCache(uid);
    teacherInitialHadNoState = !cloudTob && !localTob;
    teacherInitialQueryTimedOut = false;

    if (cloudTob) {
      lastTeacherCloudSig = canonicalTeacherJson(cloudTob);
    }

    // Muat daftar kelas, tugas, pengumuman & pengumpulan guru secara paralel dengan timeout per-query
    // dan fallback aman ke snapshot lokal saat jaringan lambat/offline (anti-flicker + auto-skip akurat).
    const localPortal = readTeacherPortalLocalSnapshot(uid);
    let clsList = [];
    let asgList = [];
    let annList = [];
    let subList = [];
    const ts = EK.teacherService;
    if (ts) {
      try {
        const [clsRes, asgRes, annRes] = await Promise.all([
          typeof ts.listTeacherClasses === 'function'
            ? queryTeacherListWithFallback(() => ts.listTeacherClasses(uid), localPortal.classes, 3500)
            : Promise.resolve({ timedOut: false, list: localPortal.classes }),
          typeof ts.listClassAssignments === 'function'
            ? queryTeacherListWithFallback(() => ts.listClassAssignments({ teacherId: uid }), localPortal.assignments, 3500)
            : Promise.resolve({ timedOut: false, list: localPortal.assignments }),
          typeof ts.listClassAnnouncements === 'function'
            ? queryTeacherListWithFallback(() => ts.listClassAnnouncements({ teacherId: uid }), localPortal.announcements, 3500)
            : Promise.resolve({ timedOut: false, list: localPortal.announcements }),
        ]);

        clsList = clsRes.list;
        asgList = asgRes.list;
        annList = annRes.list;
        if (clsRes.timedOut || asgRes.timedOut || annRes.timedOut) {
          teacherInitialQueryTimedOut = true;
        }

        if (asgList.length && typeof ts.listAssignmentSubmissions === 'function') {
          const subRes = await queryTeacherListWithFallback(
            () => ts.listAssignmentSubmissions(asgList.map((a) => a.id)),
            localPortal.submissions,
            2200
          );
          subList = subRes.list;
          if (subRes.timedOut) teacherInitialQueryTimedOut = true;
        }
      } catch (e) {
        clsList = localPortal.classes;
        asgList = localPortal.assignments;
        annList = localPortal.announcements;
        subList = localPortal.submissions;
        teacherInitialQueryTimedOut = true;
      }
    } else {
      clsList = localPortal.classes;
      asgList = localPortal.assignments;
      annList = localPortal.announcements;
      subList = localPortal.submissions;
    }

    teacherClasses = clsList.slice();
    const hasClasses = teacherClasses.length > 0;
    const hasTasksOrAnn = asgList.length > 0 || annList.length > 0;
    const hasSubmissions = subList.length > 0;

    // Auto-skip guru lama yang sudah punya kelas beserta tugas/pengumuman/progres siswa dan belum pernah membuka kartu
    if (!cloudTob && !localTob && hasClasses && (hasTasksOrAnn || hasSubmissions)) {
      teacherAutoSkipped = true;
      teacherReady = true;
      notify();
      return;
    }

    let merged = defaultTeacherState();
    if (cloudTob && localTob) {
      merged = normalizeTeacherState({
        steps: {
          create_class: cloudTob.steps.create_class || localTob.steps.create_class,
          assign_task: cloudTob.steps.assign_task || localTob.steps.assign_task,
          view_analytics: cloudTob.steps.view_analytics || localTob.steps.view_analytics,
        },
        dismissed: cloudTob.dismissed,
        collapsed: cloudTob.collapsed,
      });
    } else if (cloudTob) {
      merged = normalizeTeacherState(cloudTob);
    } else if (localTob) {
      merged = normalizeTeacherState(localTob);
    }

    const beforeSig = canonicalTeacherJson(merged);
    let stepAutoUpdated = false;
    if (!merged.steps.create_class && hasClasses) {
      merged.steps.create_class = true;
      stepAutoUpdated = true;
    }
    if (!merged.steps.assign_task && hasTasksOrAnn) {
      merged.steps.assign_task = true;
      stepAutoUpdated = true;
    }

    teacherState = normalizeTeacherState(merged);
    const afterSig = canonicalTeacherJson(teacherState);

    // Skip writes when state did not change to avoid USER_UPDATED loops
    if (stepAutoUpdated || afterSig !== beforeSig || (localTob && !cloudTob)) {
      writeTeacherLocalCache(uid, teacherState);
      if (afterSig !== lastTeacherCloudSig) {
        queueTeacherCloudMetadataUpdate(teacherState);
      }
    } else if (cloudTob) {
      writeTeacherLocalCache(uid, teacherState);
    }

    teacherReady = true;
    notify();
  }

  // Teacher guide modal
  function openTeacherGuideModal() {
    const u = EK.u;
    if (!u || typeof u.modal !== 'function') return;
    if (guideModalApi) return;

    const primaryClass = teacherClasses.find((c) => c && c.join_code) || teacherClasses[0] || null;
    const canRestoreQuickstart = Boolean(teacherAutoSkipped || teacherState.dismissed);

    const features = [
      {
        route: 'teacher-classes',
        icon: 'school',
        title: t('tob.guide.f1Title'),
        desc: t('tob.guide.f1Desc'),
      },
      {
        route: 'teacher-assignments',
        icon: 'clipboard-check',
        title: t('tob.guide.f2Title'),
        desc: t('tob.guide.f2Desc'),
      },
      {
        route: 'teacher-dashboard',
        icon: 'bar-chart-3',
        title: t('tob.guide.f3Title'),
        desc: t('tob.guide.f3Desc'),
      },
    ];

    const m = u.modal({
      id: 'obTeacherGuideModal',
      size: 'md',
      dismissible: true,
      modalClass: 'ob-modal tob-guide-modal',
      onClose: () => {
        guideModalApi = null;
      },
      html: `
        <div class="tob-guide-dialog" data-tob-guide-modal data-i18n-static="true">
          <div class="tob-accent-bar" aria-hidden="true"></div>

          <div class="modal-head tob-guide-head">
            <div class="tob-guide-head-main">
              <div class="tob-emblem" aria-hidden="true">
                <i data-lucide="book-marked" class="ic-md"></i>
              </div>
              <div class="min-w-0 flex-1">
                <span class="tob-portal-badge">${u.esc(t('guide.teacherTitle'))}</span>
                <h2 class="tob-guide-title mt-1">${u.esc(t('tob.guide.title'))}</h2>
                <p class="tob-guide-sub">${u.esc(t('tob.guide.sub'))}</p>
              </div>
            </div>
            <button type="button" data-close class="icon-btn shrink-0" aria-label="${u.esc(t('common.close'))}">
              <i data-lucide="x" class="ic-sm"></i>
            </button>
          </div>

          <div class="modal-body tob-guide-body stack-4">
            <div class="tob-scenario-box">
              <div class="tob-scenario-head">
                <i data-lucide="clock" class="ic-sm" aria-hidden="true"></i>
                <span>${u.esc(t('tob.guide.scenarioHead'))}</span>
              </div>
              <ol class="tob-scenario-list">
                <li>
                  <span class="tob-sc-num" aria-hidden="true">1</span>
                  <span>${u.esc(t('tob.guide.sc1'))}</span>
                </li>
                <li>
                  <span class="tob-sc-num" aria-hidden="true">2</span>
                  <span>${u.esc(t('tob.guide.sc2'))}</span>
                </li>
                <li>
                  <span class="tob-sc-num" aria-hidden="true">3</span>
                  <span>${u.esc(t('tob.guide.sc3'))}</span>
                </li>
              </ol>
              ${
                primaryClass
                  ? `<div class="tob-scenario-invite-row">
                       <span class="tob-scenario-code">${u.esc(t('tob.guide.activeClassLabel'))}: <strong>${u.esc(primaryClass.name)}</strong> · <code data-no-translate="true">${u.esc(primaryClass.join_code)}</code></span>
                       <button type="button" class="tob-invite-btn" data-tob-modal-copy-invite>
                         <i data-lucide="copy" class="ic-xs" aria-hidden="true"></i>
                         <span>${u.esc(t('tob.copyInviteBtn'))}</span>
                       </button>
                     </div>`
                  : ''
              }
            </div>

            <div class="stack-2">
              <div class="tob-section-label">${u.esc(t('tob.guide.featuresHead'))}</div>
              <div class="tob-feature-list">
                ${features
                  .map(
                    (f) => `
                  <button type="button" class="tob-feature-item" data-tob-guide-go="${f.route}">
                    <span class="tob-feature-ic" aria-hidden="true"><i data-lucide="${f.icon}" class="ic-sm"></i></span>
                    <span class="tob-feature-copy">
                      <span class="tob-feature-title">${u.esc(f.title)}</span>
                      <span class="tob-feature-desc">${u.esc(f.desc)}</span>
                    </span>
                    <i data-lucide="chevron-right" class="ic-xs tob-feature-arrow" aria-hidden="true"></i>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <div class="modal-foot ob-guide-foot">
            ${
              canRestoreQuickstart
                ? `<button type="button" class="btn btn-white btn-sm" data-tob-restore-card>
                     <i data-lucide="list-checks" class="ic-xs"></i>
                     <span>${u.esc(t('tob.guide.restoreBtn'))}</span>
                   </button>`
                : '<span></span>'
            }
            <button type="button" data-close class="btn btn-primary btn-sm">${u.esc(t('common.close'))}</button>
          </div>
        </div>`,
    });

    guideModalApi = m;

    u.$('[data-tob-modal-copy-invite]', m.el)?.addEventListener('click', (e) => {
      if (primaryClass) {
        handleCopyTeacherInvite(primaryClass, e.currentTarget);
      }
    });

    u.$$('[data-tob-guide-go]', m.el).forEach((btn) => {
      btn.addEventListener('click', () => {
        const routeKey = btn.getAttribute('data-tob-guide-go');
        m.close();
        if (routeKey === 'teacher-dashboard') {
          completeTeacherStep('view_analytics');
          focusTeacherAnalyticsSection();
        } else if (typeof EK.navigateTo === 'function') {
          EK.navigateTo(routeKey);
        } else {
          window.location.hash = `#${routeKey}`;
        }
      });
    });

    u.$('[data-tob-restore-card]', m.el)?.addEventListener('click', () => {
      teacherAutoSkipped = false;
      const changed = saveTeacherStateChange((draft) => {
        draft.dismissed = false;
        draft.collapsed = false;
      });
      if (!changed) {
        teacherState.dismissed = false;
        teacherState.collapsed = false;
        writeTeacherLocalCache(currentUid, teacherState);
        queueTeacherCloudMetadataUpdate(teacherState);
        notify();
      }
      m.close();
      const curHash = (window.location.hash || '#teacher-dashboard').replace('#', '');
      if (curHash !== 'teacher-dashboard') {
        if (typeof EK.navigateTo === 'function') EK.navigateTo('teacher-dashboard');
        else window.location.hash = '#teacher-dashboard';
      }
      if (u.toast) {
        u.toast(t('tob.guide.restoredToast'), { type: 'success' });
      }
    });
  }

  function queueCloudMetadataUpdate(payload) {
    const normalized = normalizeState(payload);
    const sig = canonicalJson(normalized);
    // Avoid updateUser loops when state matches the last synced cloud snapshot
    if (sig === lastCloudSig) return Promise.resolve({ ok: true, skipped: true });
    if (isTeacher || autoSkipped || !currentUid) return Promise.resolve({ ok: false, skipped: true });

    lastCloudSig = sig;
    cloudWriteChain = cloudWriteChain
      .catch(() => {})
      .then(async () => {
        try {
          const sb = EK.db && typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
          if (sb && sb.auth && typeof sb.auth.updateUser === 'function') {
            const sessRes = await Promise.race([
              sb.auth.getSession(),
              new Promise((resolve) => setTimeout(() => resolve({ data: { session: null } }), 2500)),
            ]);
            const activeSession = sessRes && sessRes.data && sessRes.data.session;
            if (activeSession && activeSession.user && activeSession.user.id === currentUid) {
              const { error } = await sb.auth.updateUser({
                data: { ekopuncak_onboarding: normalized },
              });
              if (!error) return { ok: true };
            }
          }
          // Fallback aman melalui helper db-client jika token cloud tersedia
          const localSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
          if (
            localSess &&
            localSess.mode === 'cloud' &&
            localSess.accessToken &&
            EK.db &&
            EK.db.auth &&
            typeof EK.db.auth.updateAuthMetadata === 'function'
          ) {
            return await EK.db.auth.updateAuthMetadata({ ekopuncak_onboarding: normalized });
          }
        } catch (err) {
          console.warn('[EkoPuncak Onboarding] Sinkronisasi user_metadata tertunda:', err && (err.message || err));
        }
        return { ok: false };
      });
    return cloudWriteChain;
  }

  function saveStateChange(mutatorFn) {
    if (!currentUid || isTeacher) return false;
    const prevSig = canonicalJson(state);
    const draft = normalizeState(state);
    mutatorFn(draft);
    const next = normalizeState(draft);
    const nextSig = canonicalJson(next);
    if (nextSig === prevSig) return false;

    state = next;
    writeLocalCache(currentUid, state);
    queueCloudMetadataUpdate(state);
    notify();
    return true;
  }

  function countCompletedMissions(st = state) {
    const m = (st && st.missions) || {};
    return MISSION_KEYS.reduce((acc, k) => acc + (m[k] ? 1 : 0), 0);
  }

  function isMissionCardVisible() {
    if (!ready || isTeacher || autoSkipped) return false;
    if (state.mission_card_dismissed) return false;
    if (state.celebration_seen) return false;
    return true;
  }

  function preloadOnboardingAssets() {
    try {
      Object.values(ASSETS).forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    } catch (e) {}
  }

  function focusClassCodeInput() {
    const attemptFocus = (triesLeft) => {
      const inp = document.getElementById('stuDashJoinCode');
      if (inp) {
        try {
          inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (e) {}
        setTimeout(() => {
          try {
            inp.focus({ preventScroll: true });
            inp.classList.remove('ob-focus-pulse');
            void inp.offsetWidth;
            inp.classList.add('ob-focus-pulse');
            setTimeout(() => inp.classList.remove('ob-focus-pulse'), 1800);
          } catch (e) {}
        }, 120);
        return;
      }
      if (triesLeft > 0) {
        setTimeout(() => attemptFocus(triesLeft - 1), 160);
      } else {
        const slot = document.getElementById('studentClassHubSlot');
        if (slot) {
          try { slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
        } else if (EK.u && typeof EK.u.toast === 'function') {
          EK.u.toast(t('ob.setup.classCodeFallbackToast'), { type: 'info' });
        }
      }
    };

    const currentHash = (window.location.hash || '#dashboard').replace('#', '');
    if (currentHash !== 'dashboard') {
      if (typeof EK.navigateTo === 'function') EK.navigateTo('dashboard');
      else window.location.hash = '#dashboard';
      setTimeout(() => attemptFocus(12), 180);
    } else {
      attemptFocus(10);
    }
  }

  async function applyChosenGrade(grade) {
    const g = normalizeGrade(grade);
    if (!g || !EK.store) return;
    try {
      if (typeof EK.store.changeUserGrade === 'function') {
        await EK.store.changeUserGrade(g);
      } else if (typeof EK.store.setGrade === 'function') {
        EK.store.setGrade(g, { fromSettings: true });
      }
    } catch (e) {}
  }

  // Initial student grade setup card
  function openSetupCard(opts = {}) {
    const u = EK.u;
    if (!u || typeof u.modal !== 'function') return;
    if (isTeacher && !opts.force) return;
    if (setupModalApi) return;

    const greetingText = fromLpHotsDemo
      ? t('ob.setup.greetingFromDemo')
      : t('ob.setup.greetingDefault');

    const grades = [
      {
        grade: 10,
        title: t('common.gradeLabel', { grade: 10 }),
        sub: `${locPhase(10)} · ${t('ob.setup.g10Sub')}`,
        cls: 'g10',
        icon: 'compass',
      },
      {
        grade: 11,
        title: t('common.gradeLabel', { grade: 11 }),
        sub: `${locPhase(11)} · ${t('ob.setup.g11Sub')}`,
        cls: 'g11',
        icon: 'landmark',
      },
      {
        grade: 12,
        title: `${t('common.gradeLabel', { grade: 12 })} / UTBK`,
        sub: `${locPhase(12)} · ${t('ob.setup.g12Sub')}`,
        cls: 'g12',
        icon: 'graduation-cap',
      },
    ];

    const m = u.modal({
      id: 'obSetupModal',
      size: 'sm',
      dismissible: true,
      modalClass: 'ob-modal ob-setup-modal',
      onClose: () => {
        setupModalApi = null;
      },
      html: `
        <div class="ob-setup-card" data-ob-setup-card data-i18n-static="true">
          <button type="button" class="icon-btn ob-setup-close-btn" data-ob-setup-skip aria-label="${u.esc(t('common.close'))}">
            <i data-lucide="x" class="ic-sm"></i>
          </button>

          <div class="ob-setup-hero">
            <div class="ob-raka-wave-stage" aria-hidden="true">
              <img
                src="${ASSETS.wave1}"
                alt=""
                class="ob-raka-wave-img ob-raka-wave-f1"
                width="108"
                height="172"
                decoding="async"
              />
              <img
                src="${ASSETS.wave2}"
                alt=""
                class="ob-raka-wave-img ob-raka-wave-f2"
                width="108"
                height="172"
                decoding="async"
              />
            </div>

            <div class="ob-speech-bubble" role="status">
              <span class="ob-speech-kicker">${u.esc(t('ob.setup.kicker'))}</span>
              <p class="ob-speech-text">${u.esc(greetingText)}</p>
            </div>
          </div>

          <div class="ob-setup-body">
            <h2 class="ob-setup-question">${u.esc(t('ob.setup.question'))}</h2>
            <p class="ob-setup-hint">${u.esc(t('ob.setup.hint'))}</p>

            <div class="ob-grade-list" role="group" aria-label="${u.esc(t('ob.setup.gradeGroupAria'))}">
              ${grades
                .map(
                  (item) => `
                <button type="button" class="ob-grade-btn ${item.cls}" data-ob-pick-grade="${item.grade}">
                  <span class="ob-grade-ico" aria-hidden="true"><i data-lucide="${item.icon}" class="ic-md"></i></span>
                  <span class="ob-grade-copy">
                    <span class="ob-grade-title">${u.esc(item.title)}</span>
                    <span class="ob-grade-sub">${u.esc(item.sub)}</span>
                  </span>
                  <i data-lucide="chevron-right" class="ic-sm ob-grade-arrow" aria-hidden="true"></i>
                </button>`
                )
                .join('')}
            </div>

            <div class="ob-setup-foot">
              <button type="button" class="ob-classcode-link" data-ob-jump-classcode>
                <i data-lucide="key-round" class="ic-xs" aria-hidden="true"></i>
                <span>${u.esc(t('ob.setup.classCodeLink'))}</span>
              </button>
            </div>
          </div>
        </div>`,
    });

    setupModalApi = m;

    u.$$('[data-ob-pick-grade]', m.el).forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = normalizeGrade(btn.getAttribute('data-ob-pick-grade'));
        if (!picked) return;
        autoSkipped = false;
        saveStateChange((draft) => {
          draft.grade_level = picked;
          draft.onboarding_done = true;
        });
        m.close();
        applyChosenGrade(picked);
        if (u.toast) {
          u.toast(t('ob.setup.gradeReadyToast', { grade: t('common.gradeLabel', { grade: picked }) }), {
            type: 'success',
            sub: t('ob.setup.gradeReadySub'),
          });
        }
        if (!state.spotlight_done && !autoSkipped && !isCurrentUserTeacher()) {
          eligibleForAutoSpotlight = true;
          scheduleSpotlightAutoStart(260);
        }
      });
    });

    u.$('[data-ob-jump-classcode]', m.el)?.addEventListener('click', () => {
      autoSkipped = false;
      saveStateChange((draft) => {
        draft.onboarding_done = true;
      });
      m.close();
      focusClassCodeInput();
    });

    u.$('[data-ob-setup-skip]', m.el)?.addEventListener('click', () => {
      autoSkipped = false;
      saveStateChange((draft) => {
        draft.onboarding_done = true;
      });
      m.close();
    });
  }

  // Dashboard starter mission card
  function renderMissionCard(containerEl) {
    const u = EK.u;
    if (!containerEl || !u) return;

    if (!isMissionCardVisible()) {
      containerEl.innerHTML = '';
      return;
    }

    const activeGrade =
      (EK.store && typeof EK.store.userGrade === 'function' ? normalizeGrade(EK.store.userGrade()) : null) ||
      normalizeGrade(state.grade_level) ||
      11;
    const doneCount = countCompletedMissions(state);
    const pct = Math.round((doneCount / 4) * 100);
    const isAllDone = doneCount === 4;

    let dynamicGreeting = t('ob.mission.greet0');
    if (doneCount === 1) {
      dynamicGreeting = t('ob.mission.greet1');
    } else if (doneCount === 2) {
      dynamicGreeting = t('ob.mission.greet2');
    } else if (doneCount === 3) {
      dynamicGreeting = t('ob.mission.greet3');
    } else if (isAllDone) {
      dynamicGreeting = t('ob.mission.greet4');
    }

    const pos1Label = t('mtn.posNodeLabel', { pos: 1 });
    const wycheName = locMtn({ id: 'wycheproof', name: 'Mount Wycheproof' });
    const missionsDef = [
      {
        id: 'pos1',
        num: 1,
        title: t('ob.mission.m1Title', { pos: pos1Label }),
        sub: `${wycheName} · ${t('nav.mountain')}`,
        done: Boolean(state.missions.pos1),
        cta: t('ob.mission.m1Cta', { pos: pos1Label }),
      },
      {
        id: 'materi',
        num: 2,
        title: t('ob.mission.m2Title'),
        sub: t('ob.mission.m2Sub', { grade: t('common.gradeLabel', { grade: activeGrade }) }),
        done: Boolean(state.missions.materi),
        cta: t('ob.mission.m2Cta'),
      },
      {
        id: 'hots',
        num: 3,
        title: t('ob.mission.m3Title'),
        sub: t('ob.mission.m3Sub'),
        done: Boolean(state.missions.hots),
        cta: t('ob.mission.m3Cta'),
      },
      {
        id: 'ekotutor',
        num: 4,
        title: t('ob.mission.m4Title'),
        sub: t('ob.mission.m4Sub'),
        done: Boolean(state.missions.ekotutor),
        cta: t('ob.mission.m4Cta'),
      },
    ];

    containerEl.innerHTML = `
      <section class="ob-mission-card${isAllDone ? ' is-complete' : ''}" data-ob-mission-card data-i18n-static="true" aria-label="${u.esc(t('ob.mission.title'))}">
        <div class="ob-mc-head">
          <div class="ob-mc-mascot-wrap" aria-hidden="true">
            <img
              src="${isAllDone ? ASSETS.celebrate : ASSETS.checklist}"
              alt=""
              class="ob-mc-mascot ${isAllDone ? 'ob-raka-celebrate-pop' : 'ob-raka-breathe'}"
              width="${isAllDone ? 76 : 64}"
              height="${isAllDone ? 112 : 116}"
              decoding="async"
            />
          </div>

          <div class="ob-mc-head-body">
            <div class="ob-mc-title-row">
              <div class="ob-mc-title-group">
                <h2 class="ob-mc-title">${u.esc(t('ob.mission.title'))}</h2>
                <span class="ob-mc-pill tabular" aria-label="${u.esc(t('ob.mission.progAria', { done: doneCount }))}">${doneCount}/4</span>
              </div>
              ${
                !isAllDone
                  ? `<button type="button" class="ob-mc-dismiss-btn" data-ob-dismiss aria-label="${u.esc(t('ob.mission.hideAria'))}">${u.esc(t('ob.mission.hideBtn'))}</button>`
                  : ''
              }
            </div>

            <p class="ob-mc-greeting">${u.esc(dynamicGreeting)}</p>

            <div class="ob-mc-prog-wrap" role="progressbar" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="4" aria-label="${u.esc(t('ob.mission.title'))}">
              <div class="ob-mc-prog-track">
                <div class="ob-mc-prog-fill" style="width:${pct}%"></div>
              </div>
            </div>
          </div>
        </div>

        ${
          isAllDone
            ? `
          <div class="ob-mc-celebrate-bar">
            <div class="ob-mc-celebrate-copy">
              <span class="ob-mc-celebrate-badge"><i data-lucide="sparkles" class="ic-xs"></i> ${u.esc(t('ob.mission.allDoneBadge'))}</span>
              <p class="ob-mc-celebrate-text">${u.esc(t('ob.mission.allDoneText'))}</p>
            </div>
            <button type="button" class="btn btn-primary ob-mc-celebrate-btn" data-ob-celebrate-close>
              <i data-lucide="check-circle-2" class="ic-sm"></i>
              <span>${u.esc(t('ob.mission.finishCloseBtn'))}</span>
            </button>
          </div>`
            : ''
        }

        <div class="ob-mc-list" role="list">
          ${missionsDef
            .map(
              (ms) => `
            <button
              type="button"
              role="listitem"
              class="ob-mission-row${ms.done ? ' is-done' : ''}"
              data-ob-mission-go="${ms.id}"
            >
              <span class="ob-mission-check${ms.done ? ' is-done' : ''}" aria-hidden="true">
                ${ms.done ? '<i data-lucide="check" class="ic-xs"></i>' : `<span>${ms.num}</span>`}
              </span>
              <span class="ob-mission-copy">
                <span class="ob-mission-name">${u.esc(ms.title)}</span>
                <span class="ob-mission-sub">${u.esc(ms.sub)}</span>
              </span>
              <span class="ob-mission-action">
                ${
                  ms.done
                    ? `<span class="ob-mission-done-tag">${u.esc(t('ob.mission.doneTag'))}</span>`
                    : `<span class="ob-mission-go-label">${u.esc(ms.cta)}</span><i data-lucide="chevron-right" class="ic-xs" aria-hidden="true"></i>`
                }
              </span>
            </button>`
            )
            .join('')}
        </div>
      </section>`;

    u.icons(containerEl);

    u.$('[data-ob-dismiss]', containerEl)?.addEventListener('click', () => {
      saveStateChange((draft) => {
        draft.mission_card_dismissed = true;
      });
      if (u.toast) {
        u.toast(t('ob.mission.hiddenToast'), {
          type: 'info',
          sub: t('ob.mission.hiddenSub'),
        });
      }
    });

    u.$('[data-ob-celebrate-close]', containerEl)?.addEventListener('click', () => {
      saveStateChange((draft) => {
        draft.celebration_seen = true;
      });
      if (u.toast) {
        u.toast(t('ob.mission.celebrateToast'), { type: 'success' });
      }
    });

    u.$$('[data-ob-mission-go]', containerEl).forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ob-mission-go');
        navigateForMission(id);
      });
    });
  }

  function navigateForMission(id) {
    if (id === 'pos1') {
      EK.onboardingMountainTarget = { mountainId: 'wycheproof', autoFocusPos: 1 };
      if (typeof EK.navigateTo === 'function') EK.navigateTo('mountain');
      else window.location.hash = '#mountain';
      return;
    }
    if (id === 'materi') {
      if (typeof EK.navigateTo === 'function') EK.navigateTo('learning');
      else window.location.hash = '#learning';
      return;
    }
    if (id === 'hots') {
      EK.onboardingOpenHotsPractice = true;
      if (typeof EK.navigateTo === 'function') EK.navigateTo('question-bank');
      else window.location.hash = '#question-bank';
      return;
    }
    if (id === 'ekotutor') {
      if (typeof EK.navigateTo === 'function') EK.navigateTo('tutor');
      else window.location.hash = '#tutor';
    }
  }

  // Role-adaptive guide modal (?)
  function openGuideModal() {
    const liveRole =
      (EK.store && typeof EK.store.get === 'function' && EK.store.get()?.user?.role) ||
      (EK.db && typeof EK.db.getSession === 'function' && EK.db.getSession()?.user?.role) ||
      '';
    if (isTeacher || liveRole === 'teacher') {
      openTeacherGuideModal();
      return;
    }

    const u = EK.u;
    if (!u || typeof u.modal !== 'function') return;
    if (guideModalApi) return;

    const canRestoreMissionCard =
      !isTeacher &&
      (autoSkipped || state.mission_card_dismissed || state.celebration_seen);

    const menus = [
      {
        route: 'mountain',
        icon: 'mountain',
        tint: 't-indigo',
        title: t('nav.mountain'),
        desc: t('ob.guide.m1Desc'),
      },
      {
        route: 'learning',
        icon: 'book-open',
        tint: 't-sky',
        title: t('nav.learning'),
        desc: t('ob.guide.m2Desc'),
      },
      {
        route: 'question-bank',
        icon: 'book-open-check',
        tint: 't-green',
        title: t('nav.questionBank'),
        desc: t('ob.guide.m3Desc'),
      },
      {
        route: 'tutor',
        icon: 'bot',
        tint: 't-violet',
        title: t('nav.tutor'),
        desc: t('ob.guide.m4Desc'),
      },
    ];

    const m = u.modal({
      id: 'obGuideModal',
      size: 'md',
      dismissible: true,
      modalClass: 'ob-modal ob-guide-modal',
      onClose: () => {
        guideModalApi = null;
      },
      html: `
        <div class="ob-guide-dialog" data-i18n-static="true">
          <div class="modal-head ob-guide-head">
            <div class="ob-guide-head-main">
              <div class="ob-guide-mascot-wrap" aria-hidden="true">
                <img
                  src="${ASSETS.map}"
                  alt=""
                  class="ob-guide-mascot ob-raka-breathe"
                  width="74"
                  height="98"
                  decoding="async"
                />
              </div>
              <div class="min-w-0 flex-1">
                <span class="ob-speech-kicker">${u.esc(t('ob.guide.kicker'))}</span>
                <h2 class="h-section c-ink mt-1">${u.esc(t('ob.guide.title'))}</h2>
                <p class="t-xs fw-6 c-muted mt-1">${u.esc(t('ob.guide.sub'))}</p>
              </div>
            </div>
            <button type="button" data-close class="icon-btn shrink-0" aria-label="${u.esc(t('common.close'))}">
              <i data-lucide="x" class="ic-sm"></i>
            </button>
          </div>

          <div class="modal-body ob-guide-body stack-3">
            <div class="ob-guide-menu-list">
              ${menus
                .map(
                  (item) => `
                <button type="button" class="ob-guide-item ${item.tint}" data-ob-guide-go="${item.route}">
                  <span class="ob-guide-item-ic" aria-hidden="true"><i data-lucide="${item.icon}" class="ic-sm"></i></span>
                  <span class="ob-guide-item-copy">
                    <span class="ob-guide-item-title">${u.esc(item.title)}</span>
                    <span class="ob-guide-item-desc">${u.esc(item.desc)}</span>
                  </span>
                  <i data-lucide="chevron-right" class="ic-xs ob-guide-item-arrow" aria-hidden="true"></i>
                </button>`
                )
                .join('')}
            </div>

            <div class="ob-guide-classcode-box">
              <div class="ob-guide-cc-head">
                <i data-lucide="graduation-cap" class="ic-sm" aria-hidden="true"></i>
                <span>${u.esc(t('ob.guide.ccHead'))}</span>
              </div>
              <p class="ob-guide-cc-desc">
                ${u.esc(t('ob.guide.ccDesc'))}
              </p>
              <button type="button" class="ob-guide-cc-btn" data-ob-guide-classcode>
                <i data-lucide="key-round" class="ic-xs" aria-hidden="true"></i>
                <span>${u.esc(t('ob.guide.ccBtn'))}</span>
              </button>
            </div>
          </div>

          <div class="modal-foot ob-guide-foot">
            <div class="ob-guide-foot-left">
              <button type="button" class="btn btn-white btn-sm ob-guide-replay-btn" data-ob-replay-spotlight>
                <i data-lucide="compass" class="ic-xs" aria-hidden="true"></i>
                <span>${u.esc(t('ob.guide.replayTourBtn'))}</span>
              </button>
              ${
                canRestoreMissionCard
                  ? `
                <button type="button" class="btn btn-white btn-sm" data-ob-restore-missions>
                  <i data-lucide="list-checks" class="ic-xs" aria-hidden="true"></i>
                  <span>${u.esc(t('ob.guide.restoreMissionBtn'))}</span>
                </button>`
                  : ''
              }
            </div>
            <button type="button" data-close class="btn btn-primary btn-sm">${u.esc(t('ob.guide.gotItBtn'))}</button>
          </div>
        </div>`,
    });

    guideModalApi = m;

    u.$$('[data-ob-guide-go]', m.el).forEach((btn) => {
      btn.addEventListener('click', () => {
        const routeKey = btn.getAttribute('data-ob-guide-go');
        m.close();
        if (typeof EK.navigateTo === 'function') EK.navigateTo(routeKey);
        else window.location.hash = `#${routeKey}`;
      });
    });

    u.$('[data-ob-guide-classcode]', m.el)?.addEventListener('click', () => {
      m.close();
      focusClassCodeInput();
    });

    u.$('[data-ob-replay-spotlight]', m.el)?.addEventListener('click', () => {
      m.close();
      const curHash = (window.location.hash || '#dashboard').replace('#', '');
      if (curHash && curHash !== 'dashboard') {
        if (typeof EK.navigateTo === 'function') EK.navigateTo('dashboard');
        else window.location.hash = '#dashboard';
        setTimeout(() => startSpotlightTour({ force: true }), 260);
      } else {
        setTimeout(() => startSpotlightTour({ force: true }), 90);
      }
    });

    u.$('[data-ob-restore-missions]', m.el)?.addEventListener('click', () => {
      autoSkipped = false;
      const changed = saveStateChange((draft) => {
        draft.onboarding_done = true;
        draft.mission_card_dismissed = false;
        draft.celebration_seen = false;
        if (!draft.grade_level && EK.store && typeof EK.store.userGrade === 'function') {
          draft.grade_level = normalizeGrade(EK.store.userGrade());
        }
      });
      if (!changed) {
        // Pastikan tetap menulis & merender jika sebelumnya autoSkipped
        state.onboarding_done = true;
        state.mission_card_dismissed = false;
        state.celebration_seen = false;
        writeLocalCache(currentUid, state);
        queueCloudMetadataUpdate(state);
        notify();
      }
      m.close();
      const curHash = (window.location.hash || '#dashboard').replace('#', '');
      if (curHash !== 'dashboard') {
        if (typeof EK.navigateTo === 'function') EK.navigateTo('dashboard');
        else window.location.hash = '#dashboard';
      }
      if (u.toast) {
        u.toast(t('ob.guide.restoredMissionToast'), { type: 'success' });
      }
    });
  }

  // Cross-page spotlight tour (4-panel scrim cutout)
  function buildSpotlightSteps() {
    const pos1 = t('mtn.posNodeLabel', { pos: 1 });
    const wyche = locMtn({ id: 'wycheproof', name: 'Mount Wycheproof' });
    return [
      {
        id: 'goto-mountain',
        stageNum: 1,
        stageTotal: 5,
        route: 'dashboard',
        nextRoute: 'mountain',
        kicker: t('ob.spot.s1Kicker'),
        title: t('ob.spot.s1Title'),
        waving: true,
        mascot: ASSETS.wave1,
        dialogText: t('ob.spot.s1Dialog', { nav: t('nav.mountain') }),
        tapHint: t('ob.spot.s1TapHint', { nav: t('nav.mountain') }),
        fallbackCta: t('ob.spot.s1Cta', { nav: t('nav.mountain') }),
        prepBeforeStep: () => {
          EK.onboardingMountainTarget = { mountainId: 'wycheproof', autoFocusPos: 1 };
        },
        selectors: [
          '#nav a[data-route="mountain"]',
          '#bottomNav a[data-route="mountain"]',
          '[data-ob-mission-go="pos1"]',
          '[data-go-mountain]',
        ],
      },
      {
        id: 'mountain-pos1',
        stageNum: 2,
        stageTotal: 5,
        route: 'mountain',
        nextRoute: null,
        pauseOnModal: true,
        padDesktop: 10,
        padMobile: 8,
        radiusPx: 18,
        kicker: t('ob.spot.s2Kicker', { pos: pos1, mountain: wyche }),
        title: t('ob.spot.s2Title', { pos: pos1 }),
        waving: false,
        mascot: ASSETS.map,
        dialogText: t('ob.spot.s2Dialog', { pos: pos1, mountain: wyche }),
        tapHint: t('ob.spot.s2TapHint', { pos: pos1 }),
        primaryCta: t('ob.spot.s2Cta'),
        selectors: [
          '.mtn-pos-icon-btn[data-start-pos="1"]',
          'button[data-start-pos="1"]',
          '.mtn-pos-info-card.current',
          '[data-open-mountain="wycheproof"]',
          '.mtn-world-card',
        ],
        resolveBounds: (target) => {
          if (!target) return null;
          const row = typeof target.closest === 'function' ? target.closest('.mtn-pos-row') : null;
          if (!row) return target.getBoundingClientRect();
          const pinEl =
            row.querySelector('.mtn-pos-icon-btn[data-start-pos="1"]') ||
            row.querySelector('.mtn-pos-icon-btn');
          const cardEl = row.querySelector('.mtn-pos-info-card');
          const nodes = [target, pinEl, cardEl].filter(
            (el, idx, arr) => el && arr.indexOf(el) === idx && isSpotlightTargetVisible(el)
          );
          if (!nodes.length) return target.getBoundingClientRect();
          let left = Infinity;
          let top = Infinity;
          let right = -Infinity;
          let bottom = -Infinity;
          for (const el of nodes) {
            const r = el.getBoundingClientRect();
            if (r.left < left) left = r.left;
            if (r.top < top) top = r.top;
            if (r.right > right) right = r.right;
            if (r.bottom > bottom) bottom = r.bottom;
          }
          if (!Number.isFinite(left) || right <= left || bottom <= top) {
            return target.getBoundingClientRect();
          }
          return {
            left,
            top,
            right,
            bottom,
            width: right - left,
            height: bottom - top,
          };
        },
      },
      {
        id: 'goto-learning',
        stageNum: 2,
        stageTotal: 5,
        route: 'mountain',
        nextRoute: 'learning',
        kicker: t('nav.learning').toUpperCase(),
        title: t('ob.spot.s2bTitle', { nav: t('nav.learning') }),
        waving: false,
        mascot: ASSETS.map,
        dialogText: t('ob.spot.s2bDialog', { nav: t('nav.learning') }),
        tapHint: t('ob.spot.s2bTapHint', { nav: t('nav.learning') }),
        fallbackCta: t('ob.spot.s2bCta', { nav: t('nav.learning') }),
        selectors: [
          '#nav a[data-route="learning"]',
          '#bottomNav a[data-route="learning"]',
        ],
      },
      {
        id: 'learning-card',
        stageNum: 3,
        stageTotal: 5,
        route: 'learning',
        nextRoute: null,
        advanceOnTargetClick: true,
        pauseOnModal: true,
        kicker: t('ob.spot.s3Kicker'),
        title: t('ob.spot.s3Title'),
        waving: false,
        mascot: ASSETS.checklist,
        dialogText: t('ob.spot.s3Dialog'),
        tapHint: t('ob.spot.s3TapHint'),
        primaryCta: t('ob.spot.s3Cta'),
        preferCompactTargetOnMobile: true,
        selectors: [
          '.chapter-card [data-open-ch]',
          '.chapter-card',
          '[data-open-pdf]',
          '[data-open-textbook]',
        ],
        desktopSelectors: [
          '.chapter-card',
          '.chapter-card [data-open-ch]',
          '[data-open-pdf]',
        ],
      },
      {
        id: 'goto-question-bank',
        stageNum: 3,
        stageTotal: 5,
        route: 'learning',
        nextRoute: 'question-bank',
        kicker: t('nav.questionBank').toUpperCase(),
        title: t('ob.spot.s3bTitle', { nav: t('nav.questionBank') }),
        waving: false,
        mascot: ASSETS.checklist,
        dialogText: t('ob.spot.s3bDialog', { nav: t('nav.questionBank') }),
        tapHint: t('ob.spot.s3bTapHint', { nav: t('nav.questionBank') }),
        fallbackCta: t('ob.spot.s3bCta', { nav: t('nav.questionBank') }),
        selectors: [
          '#nav a[data-route="question-bank"]',
          '#bottomNav a[data-route="question-bank"]',
        ],
      },
      {
        id: 'qb-practice',
        stageNum: 4,
        stageTotal: 5,
        route: 'question-bank',
        nextRoute: null,
        advanceOnTargetClick: true,
        kicker: t('ob.spot.s4Kicker'),
        title: t('ob.spot.s4Title'),
        waving: false,
        mascot: ASSETS.checklist,
        dialogText: t('ob.spot.s4Dialog'),
        tapHint: t('ob.spot.s4TapHint'),
        primaryCta: t('ob.spot.s4Cta'),
        selectors: [
          'button[data-qb-hub="drill"]',
          '.qb-hub-grid',
          '[data-qb-open-sub]',
        ],
      },
      {
        id: 'goto-tutor',
        stageNum: 4,
        stageTotal: 5,
        route: 'question-bank',
        nextRoute: 'tutor',
        kicker: t('ob.spot.s4bKicker'),
        title: t('ob.spot.s4bTitle', { nav: t('nav.tutor') }),
        waving: false,
        mascot: ASSETS.map,
        dialogText: t('ob.spot.s4bDialog', { nav: t('nav.tutor') }),
        tapHint: t('ob.spot.s4bTapHint', { nav: t('nav.tutor') }),
        fallbackCta: t('ob.spot.s4bCta', { nav: t('nav.tutor') }),
        selectors: [
          '#nav a[data-route="tutor"]',
          '#bottomNav a[data-route="tutor"]',
        ],
      },
      {
        id: 'tutor-chip',
        stageNum: 5,
        stageTotal: 5,
        route: 'tutor',
        nextRoute: null,
        completeOnTargetClick: true,
        isFinalStep: true,
        kicker: t('ob.spot.s5Kicker'),
        title: t('ob.spot.s5Title'),
        waving: false,
        mascot: ASSETS.map,
        dialogText: t('ob.spot.s5Dialog'),
        fallbackDialogText: t('ob.spot.s5FallbackDialog'),
        tapHint: t('ob.spot.s5TapHint'),
        frameTagText: t('ob.spot.s5FrameTag'),
        ghostCta: t('ob.spot.s5GhostCta'),
        primaryCta: t('ob.spot.s5PrimaryCta'),
        selectors: [
          '[data-tutor-starter-chips]:not([hidden]) .tutor-starter-chip',
          '.tutor-starter-chip[data-chip]',
          '[data-chip]',
          '.tutor-composer-card',
          'textarea[data-chat-input]',
          '.tutor-composer-dock',
          '#tutorInput',
          '.tutor-composer',
        ],
      },
    ];
  }
  const SPOTLIGHT_STEP_COUNT = 8;
  function getSpotlightStep(idx) {
    const steps = buildSpotlightSteps();
    return steps[idx] || null;
  }

  function getCurrentRouteKey() {
    const raw = String(window.location.hash || '')
      .replace(/^#\/?/, '')
      .split(/[?&/]/)[0]
      .trim()
      .toLowerCase();
    if (raw) return raw;
    try {
      const viewEl = document.getElementById('view');
      const renderedKey = viewEl && viewEl.dataset ? String(viewEl.dataset.routeKey || '').trim().toLowerCase() : '';
      if (renderedKey) return renderedKey;
    } catch (e) {}
    return 'dashboard';
  }

  function isOnDashboardRoute() {
    const key = getCurrentRouteKey();
    if (key === 'dashboard') return true;
    try {
      const viewEl = document.getElementById('view');
      if (viewEl && viewEl.dataset && viewEl.dataset.routeKey === 'dashboard') return true;
    } catch (e) {}
    return false;
  }

  function writeSpotlightSession(stepIdx, forceFlag) {
    if (!currentUid) return;
    try {
      sessionStorage.setItem(
        SPOTLIGHT_SESSION_KEY,
        JSON.stringify({
          uid: currentUid,
          stepIdx: Number(stepIdx) || 0,
          force: Boolean(forceFlag),
          updatedAt: Date.now(),
        })
      );
    } catch (e) {}
  }

  function readSpotlightSession(uid) {
    if (!uid) return null;
    try {
      const raw = sessionStorage.getItem(SPOTLIGHT_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.uid !== uid) return null;
      const age = Date.now() - Number(parsed.updatedAt || 0);
      if (age < 0 || age > SPOTLIGHT_SESSION_TTL_MS) {
        clearSpotlightSession();
        return null;
      }
      const idx = Number(parsed.stepIdx);
      if (!Number.isInteger(idx) || idx < 0 || idx >= SPOTLIGHT_STEP_COUNT) return null;
      return { stepIdx: idx, force: Boolean(parsed.force) };
    } catch (e) {
      return null;
    }
  }

  function clearSpotlightSession() {
    try {
      sessionStorage.removeItem(SPOTLIGHT_SESSION_KEY);
    } catch (e) {}
  }

  function prefersReducedMotionNow() {
    try {
      if (document.documentElement.getAttribute('data-reduce-motion') === '1') return true;
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  function isInsideFixedContainer(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      try {
        const pos = window.getComputedStyle(cur).position;
        if (pos === 'fixed' || pos === 'sticky') return true;
      } catch (e) {}
      cur = cur.parentElement;
    }
    return false;
  }

  function isSpotlightTargetVisible(el) {
    if (!el || !el.isConnected) return false;
    try {
      const style = window.getComputedStyle(el);
      if (!style || style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) < 0.05) {
        return false;
      }
      let cur = el.parentElement;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        const ps = window.getComputedStyle(cur);
        if (!ps || ps.display === 'none' || ps.visibility === 'hidden') return false;
        cur = cur.parentElement;
      }
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      if (rect.width < 20 || rect.height < 20) return false;
      // Tolak elemen yang berada di luar layar secara horizontal (misalnya #sidebar off-canvas di Mobile)
      if (rect.right <= 4 || rect.left >= vw - 4) return false;
      if (isInsideFixedContainer(el) && (rect.bottom <= 0 || rect.top >= vh)) return false;
      return true;
    } catch (e) {
      return false;
    }
  }

  function findVisibleSpotlightTarget(step) {
    if (!step) return null;
    const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    const list =
      vw >= 768 && Array.isArray(step.desktopSelectors) && step.desktopSelectors.length
        ? step.desktopSelectors
        : step.selectors;
    if (!Array.isArray(list)) return null;
    for (const sel of list) {
      const candidates = document.querySelectorAll(sel);
      for (const el of candidates) {
        if (isSpotlightTargetVisible(el)) return el;
      }
    }
    return null;
  }

  function isStarterChipElement(el) {
    if (!el || typeof el.matches !== 'function') return false;
    return el.matches('.tutor-starter-chip, .tutor-prompt-card[data-chip], [data-chip]');
  }

  function openSpotlightCelebration() {
    const u = EK.u;
    if (!u || !document.body) return;
    const existing = document.getElementById('obSpotCelebration');
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const wrap = document.createElement('div');
    wrap.id = 'obSpotCelebration';
    wrap.className = 'ob-spot-cel-backdrop';
    wrap.setAttribute('data-ob-spot-celebration', 'true');
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', t('ob.spot.celAria'));
    wrap.setAttribute('data-i18n-static', 'true');
    wrap.innerHTML = `
      <div class="ob-spot-cel-card">
        <div class="ob-spot-cel-mascot-wrap" aria-hidden="true">
          <img
            src="${ASSETS.celebrate}"
            alt=""
            class="ob-spot-cel-mascot ob-raka-celebrate-pop"
            width="92"
            height="136"
            decoding="async"
          />
        </div>
        <span class="ob-spot-step-pill">${u.esc(t('ob.spot.celPill'))}</span>
        <h2 class="ob-spot-cel-title">${u.esc(t('ob.spot.celTitle'))}</h2>
        <p class="ob-spot-cel-text">
          ${u.esc(t('ob.spot.celText'))}
        </p>
        <div class="ob-spot-cel-actions">
          <button type="button" class="btn btn-primary btn-sm ob-spot-cel-home" data-ob-cel-home>
            <i data-lucide="house" class="ic-xs" aria-hidden="true"></i>
            <span>${u.esc(t('ob.spot.celHomeBtn'))}</span>
          </button>
          <button type="button" class="btn btn-white btn-sm ob-spot-cel-close" data-ob-cel-close>
            <span>${u.esc(t('common.close'))}</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    u.icons(wrap);

    const dismissCel = () => {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    };

    wrap.querySelector('[data-ob-cel-home]')?.addEventListener('click', () => {
      dismissCel();
      if (typeof EK.navigateTo === 'function') EK.navigateTo('dashboard');
      else window.location.hash = '#dashboard';
    });

    wrap.querySelector('[data-ob-cel-close]')?.addEventListener('click', dismissCel);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) dismissCel();
    });
  }

  function closeSpotlightTour({ markDone = true, showCelebration = false } = {}) {
    if (spotlightAutoTimer) {
      clearTimeout(spotlightAutoTimer);
      spotlightAutoTimer = null;
    }
    clearSpotlightSession();
    EK.onboardingMountainTarget = null;

    const rt = spotlightRuntime;
    spotlightRuntime = null;

    if (rt) {
      try {
        if (rt.rafId) cancelAnimationFrame(rt.rafId);
        if (rt.settleTimer) clearTimeout(rt.settleTimer);
        if (rt.settleTimer2) clearTimeout(rt.settleTimer2);
        if (rt.waitTimer) clearTimeout(rt.waitTimer);
        if (rt.clickAdvanceTimer) clearTimeout(rt.clickAdvanceTimer);
        if (rt.viewObserver) rt.viewObserver.disconnect();
        if (rt.modalObserver) rt.modalObserver.disconnect();
        window.removeEventListener('resize', rt.onViewportChange);
        window.removeEventListener('scroll', rt.onViewportChange, true);
        window.removeEventListener('orientationchange', rt.onViewportChange);
        window.removeEventListener('keydown', rt.onKeyDown, true);
        window.removeEventListener('hashchange', rt.onHashChange);
        document.removeEventListener('click', rt.onDocumentClickCapture, true);
        if (rt.activeTargetEl) {
          rt.activeTargetEl.classList.remove('ob-spot-target-active');
        }
        if (rt.rootEl && rt.rootEl.parentNode) {
          rt.rootEl.parentNode.removeChild(rt.rootEl);
        }
      } catch (e) {}
    }

    if (markDone && currentUid && !isTeacher && !autoSkipped && !state.spotlight_done) {
      saveStateChange((draft) => {
        draft.spotlight_done = true;
      });
    }

    if (showCelebration) {
      setTimeout(() => openSpotlightCelebration(), 120);
    }
  }

  function startSpotlightTour(opts = {}) {
    const force = Boolean(opts && opts.force);
    const startIdx = Number.isInteger(opts && opts.stepIdx) ? opts.stepIdx : 0;
    const u = EK.u;
    if (!u || !document.body) return false;
    if (isCurrentUserTeacher()) return false;
    if (!force) {
      if (autoSkipped || state.spotlight_done || !state.onboarding_done || !eligibleForAutoSpotlight) return false;
      if (hasBlockingModalOpen()) return false;
      if (startIdx === 0 && !isOnDashboardRoute()) return false;
    }

    // Tutup drawer sidebar mobile agar navigasi bawah (#bottomNav) & konten utama tampil penuh
    if (
      window.innerWidth <= 1024 &&
      EK.sidebar &&
      typeof EK.sidebar.closeMobile === 'function'
    ) {
      try { EK.sidebar.closeMobile(); } catch (e) {}
    }

    if (spotlightRuntime) {
      closeSpotlightTour({ markDone: false, showCelebration: false });
    }

    const rootEl = document.createElement('div');
    rootEl.id = 'obSpotlightRoot';
    rootEl.className = 'ob-spot-root';
    rootEl.setAttribute('data-ob-spotlight', 'true');
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-modal', 'false');
    rootEl.setAttribute('aria-label', t('ob.spot.rootAria'));
    rootEl.setAttribute('data-i18n-static', 'true');
    rootEl.innerHTML = `
      <div class="ob-spot-scrim ob-spot-scrim-top" data-ob-scrim="top" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-bottom" data-ob-scrim="bottom" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-left" data-ob-scrim="left" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-right" data-ob-scrim="right" aria-hidden="true"></div>
      <div class="ob-spot-frame" data-ob-spot-frame aria-hidden="true">
        <span class="ob-spot-ring" aria-hidden="true"></span>
        <span class="ob-spot-frame-tag" data-ob-spot-frame-tag hidden aria-hidden="true"></span>
      </div>
      <button type="button" class="ob-spot-global-skip" data-ob-spot-global-skip aria-label="${u.esc(t('ob.spot.skipTourBtn'))}">
        <i data-lucide="x" class="ic-xs" aria-hidden="true"></i>
        <span>${u.esc(t('ob.spot.skipTourBtn'))}</span>
      </button>
      <div class="ob-spot-card" data-ob-spot-card>
        <span class="ob-spot-arrow" data-ob-spot-arrow aria-hidden="true"></span>
        <div class="ob-spot-card-inner" data-ob-spot-card-inner></div>
      </div>
    `;
    document.body.appendChild(rootEl);
    u.icons(rootEl);

    const scrimTop = rootEl.querySelector('[data-ob-scrim="top"]');
    const scrimBottom = rootEl.querySelector('[data-ob-scrim="bottom"]');
    const scrimLeft = rootEl.querySelector('[data-ob-scrim="left"]');
    const scrimRight = rootEl.querySelector('[data-ob-scrim="right"]');
    const frameEl = rootEl.querySelector('[data-ob-spot-frame]');
    const frameTagEl = rootEl.querySelector('[data-ob-spot-frame-tag]');
    const globalSkipBtn = rootEl.querySelector('[data-ob-spot-global-skip]');
    const cardEl = rootEl.querySelector('[data-ob-spot-card]');
    const arrowEl = rootEl.querySelector('[data-ob-spot-arrow]');
    const cardInnerEl = rootEl.querySelector('[data-ob-spot-card-inner]');

    const rt = {
      stepIdx: Math.max(0, Math.min(SPOTLIGHT_STEP_COUNT - 1, startIdx)),
      force,
      pausedByModal: false,
      rootEl,
      scrimTop,
      scrimBottom,
      scrimLeft,
      scrimRight,
      frameEl,
      frameTagEl,
      cardEl,
      arrowEl,
      cardInnerEl,
      activeTargetEl: null,
      lastTutorChipState: null,
      rafId: 0,
      settleTimer: null,
      settleTimer2: null,
      waitTimer: null,
      clickAdvanceTimer: null,
      viewObserver: null,
      modalObserver: null,
      onViewportChange: null,
      onKeyDown: null,
      onHashChange: null,
      onDocumentClickCapture: null,
      handleRouteChange: null,
    };
    spotlightRuntime = rt;

    const skipTour = () => {
      closeSpotlightTour({ markDone: true, showCelebration: false });
      if (u.toast) {
        u.toast(t('ob.spot.skippedToast'), {
          type: 'info',
          sub: t('ob.spot.skippedSub'),
        });
      }
    };

    const finishWithCelebration = () => {
      closeSpotlightTour({ markDone: true, showCelebration: true });
    };

    // Block stray clicks on the four scrim panels while keeping the spotlight cutout interactive
    [scrimTop, scrimBottom, scrimLeft, scrimRight].forEach((panel) => {
      panel.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
    });

    globalSkipBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      skipTour();
    });

    const applyScrimAndFrame = (lensLeft, lensTop, lensW, lensH, radiusPx, hasTarget) => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      if (!hasTarget) {
        rt.scrimTop.style.cssText = `left:0;top:0;width:${vw}px;height:${vh}px;`;
        rt.scrimBottom.style.cssText = 'left:0;top:0;width:0;height:0;';
        rt.scrimLeft.style.cssText = 'left:0;top:0;width:0;height:0;';
        rt.scrimRight.style.cssText = 'left:0;top:0;width:0;height:0;';
        rt.frameEl.style.display = 'none';
        if (rt.frameTagEl) {
          rt.frameTagEl.hidden = true;
          rt.frameTagEl.textContent = '';
        }
        return;
      }

      const lensRight = Math.min(vw, lensLeft + lensW);
      const lensBottom = Math.min(vh, lensTop + lensH);
      const bottomH = Math.max(0, vh - lensBottom);
      const rightW = Math.max(0, vw - lensRight);

      rt.scrimTop.style.cssText = `left:0;top:0;width:${vw}px;height:${Math.max(0, lensTop)}px;`;
      rt.scrimBottom.style.cssText = `left:0;top:${lensBottom}px;width:${vw}px;height:${bottomH}px;`;
      rt.scrimLeft.style.cssText = `left:0;top:${lensTop}px;width:${Math.max(0, lensLeft)}px;height:${lensH}px;`;
      rt.scrimRight.style.cssText = `left:${lensRight}px;top:${lensTop}px;width:${rightW}px;height:${lensH}px;`;

      rt.frameEl.style.display = 'block';
      rt.frameEl.style.left = `${lensLeft}px`;
      rt.frameEl.style.top = `${lensTop}px`;
      rt.frameEl.style.width = `${lensW}px`;
      rt.frameEl.style.height = `${lensH}px`;
      rt.frameEl.style.borderRadius = `${radiusPx}px`;
    };

    const positionCurrentStep = () => {
      if (!spotlightRuntime || spotlightRuntime !== rt || rt.pausedByModal) return;
      const step = getSpotlightStep(rt.stepIdx);
      if (!step) return;

      const target = findVisibleSpotlightTarget(step);
      if (rt.activeTargetEl && rt.activeTargetEl !== target) {
        rt.activeTargetEl.classList.remove('ob-spot-target-active');
      }
      rt.activeTargetEl = target;

      // Sync step 5 CTA variant (ghost while starter chips are visible, primary once chat starts) before measuring
      if (step.id === 'tutor-chip') {
        const hasStarterChipNow = Boolean(target && isStarterChipElement(target));
        if (rt.lastTutorChipState !== hasStarterChipNow) {
          renderCardContent(step, target);
        }
      }

      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;

      const margin = 12;
      const gap = 16;
      const topSafe = 58; // ruang untuk tombol "Lewati Tur" di pojok kanan atas
      const isCompact = vw < 640;
      const maxCardW = isCompact ? Math.min(392, vw - margin * 2) : Math.min(396, vw - margin * 2);
      rt.cardEl.style.width = `${maxCardW}px`;

      const cardRect = rt.cardEl.getBoundingClientRect();
      const cardW = Math.round(cardRect.width || maxCardW);
      const cardH = Math.round(cardRect.height || 220);

      if (!target) {
        applyScrimAndFrame(0, 0, 0, 0, 14, false);
        const cx = Math.max(margin, Math.round((vw - cardW) / 2));
        const cy = Math.max(topSafe, Math.round((vh - cardH) / 2));
        rt.cardEl.style.left = `${cx}px`;
        rt.cardEl.style.top = `${cy}px`;
        rt.cardEl.setAttribute('data-placement', 'center');
        return;
      }

      target.classList.add('ob-spot-target-active');
      const rect =
        typeof step.resolveBounds === 'function'
          ? step.resolveBounds(target) || target.getBoundingClientRect()
          : target.getBoundingClientRect();
      const pad = isCompact
        ? (Number.isFinite(step.padMobile) ? step.padMobile : 5)
        : (Number.isFinite(step.padDesktop) ? step.padDesktop : 6);

      const lensLeft = Math.max(4, Math.round(rect.left - pad));
      const lensTop = Math.max(4, Math.round(rect.top - pad));
      const lensRight = Math.min(vw - 4, Math.round(rect.right + pad));
      const lensBottom = Math.min(vh - 4, Math.round(rect.bottom + pad));
      const lensW = Math.max(36, lensRight - lensLeft);
      const lensH = Math.max(36, lensBottom - lensTop);

      let radiusPx = Number.isFinite(step.radiusPx) ? step.radiusPx : 14;
      if (!Number.isFinite(step.radiusPx)) {
        try {
          const br = parseFloat(window.getComputedStyle(target).borderRadius);
          if (Number.isFinite(br) && br > 0) radiusPx = Math.min(22, Math.max(10, Math.round(br + 4)));
        } catch (e) {}
      }

      applyScrimAndFrame(lensLeft, lensTop, lensW, lensH, radiusPx, true);
      rt.frameEl.setAttribute('data-target-step', step.id);

      const showFrameTag = Boolean(
        step.id === 'tutor-chip' && target && isStarterChipElement(target) && step.frameTagText
      );
      if (rt.frameTagEl) {
        if (showFrameTag) {
          rt.frameTagEl.textContent = step.frameTagText;
          rt.frameTagEl.hidden = false;
          if (lensLeft + 180 > vw - 10) {
            rt.frameTagEl.style.left = 'auto';
            rt.frameTagEl.style.right = '0px';
          } else {
            rt.frameTagEl.style.left = '8px';
            rt.frameTagEl.style.right = 'auto';
          }
        } else {
          rt.frameTagEl.hidden = true;
          rt.frameTagEl.textContent = '';
        }
      }

      const gapTop = showFrameTag ? 40 : gap;
      const targetCenterX = lensLeft + lensW / 2;
      const targetCenterY = lensTop + lensH / 2;
      const spaceRight = vw - lensRight;
      const spaceLeft = lensLeft;
      const spaceAbove = lensTop - topSafe;
      const spaceBelow = vh - lensBottom;
      const isTallTarget = lensH > vh * 0.34;

      let placement = 'bottom';
      let cardLeft = margin;
      let cardTop = topSafe;

      if (!isCompact && (lensLeft < 320 || isTallTarget) && spaceRight >= cardW + gap + margin) {
        placement = 'right';
        cardLeft = Math.min(vw - cardW - margin, lensRight + gap);
        cardTop = Math.max(topSafe, Math.min(vh - cardH - margin, Math.round(targetCenterY - cardH * 0.44)));
      } else if (!isCompact && isTallTarget && spaceLeft >= cardW + gap + margin) {
        placement = 'left';
        cardLeft = Math.max(margin, lensLeft - cardW - gap);
        cardTop = Math.max(topSafe, Math.min(vh - cardH - margin, Math.round(targetCenterY - cardH * 0.44)));
      } else if (spaceAbove >= cardH + gapTop && (lensBottom > vh * 0.58 || spaceBelow < cardH + gap)) {
        placement = 'top';
        cardLeft = isCompact
          ? Math.round((vw - cardW) / 2)
          : Math.max(margin, Math.min(vw - cardW - margin, Math.round(targetCenterX - cardW / 2)));
        cardTop = Math.max(topSafe, lensTop - cardH - gapTop);
      } else if (spaceBelow >= cardH + gap) {
        placement = 'bottom';
        cardLeft = isCompact
          ? Math.round((vw - cardW) / 2)
          : Math.max(margin, Math.min(vw - cardW - margin, Math.round(targetCenterX - cardW / 2)));
        cardTop = Math.min(vh - cardH - margin, lensBottom + gap);
      } else if (!isCompact && spaceRight >= cardW + gap + margin) {
        placement = 'right';
        cardLeft = Math.min(vw - cardW - margin, lensRight + gap);
        cardTop = Math.max(topSafe, Math.min(vh - cardH - margin, Math.round(targetCenterY - cardH / 2)));
      } else if (!isCompact && spaceLeft >= cardW + gap + margin) {
        placement = 'left';
        cardLeft = Math.max(margin, lensLeft - cardW - gap);
        cardTop = Math.max(topSafe, Math.min(vh - cardH - margin, Math.round(targetCenterY - cardH / 2)));
      } else {
        placement = spaceAbove >= spaceBelow ? 'top' : 'bottom';
        cardLeft = Math.max(margin, Math.min(vw - cardW - margin, Math.round((vw - cardW) / 2)));
        cardTop =
          placement === 'top'
            ? Math.max(topSafe, lensTop - cardH - (showFrameTag ? 36 : 10))
            : Math.min(vh - cardH - margin, lensBottom + 10);
      }

      cardLeft = Math.max(margin, Math.min(vw - cardW - margin, Math.round(cardLeft)));
      cardTop = Math.max(topSafe, Math.min(vh - cardH - margin, Math.round(cardTop)));

      rt.cardEl.style.left = `${cardLeft}px`;
      rt.cardEl.style.top = `${cardTop}px`;
      rt.cardEl.setAttribute('data-placement', placement);

      if (placement === 'right' || placement === 'left') {
        const arrowTop = Math.max(24, Math.min(cardH - 24, Math.round(targetCenterY - cardTop)));
        rt.arrowEl.style.top = `${arrowTop}px`;
        rt.arrowEl.style.left = '';
      } else if (placement === 'top' || placement === 'bottom') {
        const arrowLeft = Math.max(24, Math.min(cardW - 24, Math.round(targetCenterX - cardLeft)));
        rt.arrowEl.style.left = `${arrowLeft}px`;
        rt.arrowEl.style.top = '';
      }
    };

    const goToStep = (nextIdx) => {
      if (!spotlightRuntime || spotlightRuntime !== rt) return;
      if (nextIdx >= SPOTLIGHT_STEP_COUNT) {
        finishWithCelebration();
        return;
      }
      rt.stepIdx = Math.max(0, nextIdx);
      writeSpotlightSession(rt.stepIdx, rt.force);
      renderCurrentStep();
    };

    const renderCardContent = (step, resolvedTarget = null) => {
      const stageNum = step.stageNum;
      const stageTotal = step.stageTotal;

      rt.rootEl.setAttribute('data-ob-spot-step', String(rt.stepIdx + 1));
      rt.rootEl.setAttribute('data-ob-spot-stage', String(stageNum));
      rt.rootEl.setAttribute('data-ob-spot-id', step.id);

      const mascotHtml = step.waving
        ? `
          <div class="ob-spot-wave-stage" aria-hidden="true">
            <img src="${ASSETS.wave1}" alt="" class="ob-raka-wave-img ob-raka-wave-f1" width="76" height="114" decoding="async" />
            <img src="${ASSETS.wave2}" alt="" class="ob-raka-wave-img ob-raka-wave-f2" width="76" height="114" decoding="async" />
          </div>`
        : `
          <div class="ob-spot-mascot-box" aria-hidden="true">
            <img src="${step.mascot}" alt="" class="ob-spot-mascot-img ob-raka-breathe" width="76" height="108" decoding="async" />
          </div>`;

      const isTutorChipStep = step.id === 'tutor-chip';
      let hasStarterChip = false;
      if (isTutorChipStep) {
        const probeTarget = resolvedTarget || findVisibleSpotlightTarget(step);
        hasStarterChip = Boolean(probeTarget && isStarterChipElement(probeTarget));
        rt.lastTutorChipState = hasStarterChip;
      } else {
        rt.lastTutorChipState = null;
      }

      const dialogText =
        isTutorChipStep && !hasStarterChip && step.fallbackDialogText
          ? step.fallbackDialogText
          : step.dialogText;
      const tapHint = isTutorChipStep && !hasStarterChip ? '' : step.tapHint || '';

      const isNavStep = Boolean(step.nextRoute);
      let actionBtnHtml = '';
      if (isTutorChipStep && hasStarterChip) {
        actionBtnHtml = `
          <button type="button" class="ob-spot-ghost-btn" data-ob-spot-next data-cta-variant="ghost">
            <span>${u.esc(step.ghostCta || t('ob.spot.s5GhostCta'))}</span>
          </button>`;
      } else {
        const ctaLabel = step.primaryCta || step.fallbackCta || t('common.next');
        const ctaIcon = step.isFinalStep ? 'flag' : 'arrow-right';
        actionBtnHtml = `
          <button type="button" class="btn ${isNavStep ? 'btn-white' : 'btn-primary'} btn-sm ob-spot-next-btn${isNavStep ? ' is-nav-cta' : ''}" data-ob-spot-next data-cta-variant="${isNavStep ? 'nav' : 'primary'}">
            <span>${u.esc(ctaLabel)}</span>
            <i data-lucide="${ctaIcon}" class="ic-xs" aria-hidden="true"></i>
          </button>`;
      }

      rt.cardInnerEl.innerHTML = `
        <div class="ob-spot-top">
          <div class="ob-spot-badges">
            <span class="ob-spot-step-pill tabular" aria-label="${u.esc(t('ob.spot.stagePill', { n: stageNum, total: stageTotal }))}">${u.esc(t('ob.spot.stagePill', { n: stageNum, total: stageTotal }))}</span>
            <span class="ob-spot-kicker">${u.esc(step.kicker)}</span>
          </div>
        </div>

        <div class="ob-spot-body">
          ${mascotHtml}
          <div class="ob-spot-copy">
            <h3 class="ob-spot-title">${u.esc(step.title)}</h3>
            <p class="ob-spot-dialog">${u.esc(dialogText)}</p>
            ${tapHint ? `<p class="ob-spot-tap-hint"><i data-lucide="mouse-pointer-click" class="ic-xs" aria-hidden="true"></i><span>${u.esc(tapHint)}</span></p>` : ''}
          </div>
        </div>

        <div class="ob-spot-foot">
          <div class="ob-spot-dots" aria-hidden="true">
            ${Array.from({ length: stageTotal }, (_, i) => {
              const s = i + 1;
              return `<span class="ob-spot-dot${s === stageNum ? ' is-active' : s < stageNum ? ' is-done' : ''}"></span>`;
            }).join('')}
          </div>
          ${actionBtnHtml}
        </div>
      `;

      u.icons(rt.cardInnerEl);

      rt.cardInnerEl.querySelector('[data-ob-spot-next]')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (step.isFinalStep) {
          finishWithCelebration();
        } else if (step.nextRoute) {
          if (typeof step.prepBeforeStep === 'function') step.prepBeforeStep();
          if (typeof EK.navigateTo === 'function') EK.navigateTo(step.nextRoute);
          else window.location.hash = `#${step.nextRoute}`;
        } else {
          goToStep(rt.stepIdx + 1);
        }
      });

      rt.cardInnerEl.querySelector('[data-ob-spot-skip]')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        skipTour();
      });
    };

    const waitForTargetAndPosition = (step, deadlineMs = 2500) => {
      if (rt.waitTimer) {
        clearTimeout(rt.waitTimer);
        rt.waitTimer = null;
      }
      if (rt.viewObserver) {
        rt.viewObserver.disconnect();
        rt.viewObserver = null;
      }

      const startTime = Date.now();
      const attemptLock = () => {
        if (!spotlightRuntime || spotlightRuntime !== rt || rt.pausedByModal) return;
        const target = findVisibleSpotlightTarget(step);
        if (target) {
          if (rt.viewObserver) {
            rt.viewObserver.disconnect();
            rt.viewObserver = null;
          }
          if (!isInsideFixedContainer(target)) {
            const r =
              typeof step.resolveBounds === 'function'
                ? step.resolveBounds(target) || target.getBoundingClientRect()
                : target.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight || 800;
            if (r.top < 72 || r.bottom > vh - 40) {
              try {
                target.scrollIntoView({
                  behavior: 'auto',
                  block: 'center',
                  inline: 'nearest',
                });
              } catch (e) {}
            }
          }
          positionCurrentStep();
          if (rt.settleTimer) clearTimeout(rt.settleTimer);
          if (rt.settleTimer2) clearTimeout(rt.settleTimer2);
          rt.settleTimer = setTimeout(() => positionCurrentStep(), 220);
          if (step.id === 'tutor-chip') {
            rt.settleTimer2 = setTimeout(() => positionCurrentStep(), 550);
          }
          return;
        }

        if (Date.now() - startTime < deadlineMs) {
          rt.waitTimer = setTimeout(attemptLock, 120);
        } else {
          // Bail out cleanly if the target never mounts within 2.5s
          if (rt.viewObserver) {
            rt.viewObserver.disconnect();
            rt.viewObserver = null;
          }
          positionCurrentStep();
        }
      };

      const viewEl = document.getElementById('view');
      if (viewEl && typeof MutationObserver === 'function') {
        rt.viewObserver = new MutationObserver(() => {
          if (findVisibleSpotlightTarget(step)) {
            attemptLock();
          }
        });
        rt.viewObserver.observe(viewEl, { childList: true, subtree: true, attributes: true });
      }
      attemptLock();
    };

    const renderCurrentStep = () => {
      if (!spotlightRuntime || spotlightRuntime !== rt) return;
      const step = getSpotlightStep(rt.stepIdx);
      if (!step) return;

      if (typeof step.prepBeforeStep === 'function') {
        step.prepBeforeStep();
      }

      // Tutup drawer sidebar mobile sebelum sorot langkah baru
      if (
        window.innerWidth <= 1024 &&
        EK.sidebar &&
        typeof EK.sidebar.closeMobile === 'function'
      ) {
        try { EK.sidebar.closeMobile(); } catch (e) {}
      }

      rt.pausedByModal = false;
      rt.rootEl.style.display = '';
      renderCardContent(step);
      waitForTargetAndPosition(step, 2500);
    };

    // Pantau #modalRoot agar bila siswa klik Pos 1 / PDF Materi selama tur, overlay jeda rapi lalu lanjut otomatis saat modal ditutup
    const modalRootEl = document.getElementById('modalRoot');
    if (modalRootEl && typeof MutationObserver === 'function') {
      rt.modalObserver = new MutationObserver(() => {
        if (!spotlightRuntime || spotlightRuntime !== rt) return;
        const step = getSpotlightStep(rt.stepIdx);
        if (!step || !step.pauseOnModal) return;
        const hasOpenModal = modalRootEl.children.length > 0;
        if (hasOpenModal && !rt.pausedByModal) {
          rt.pausedByModal = true;
          rt.rootEl.style.display = 'none';
        } else if (!hasOpenModal && rt.pausedByModal) {
          rt.pausedByModal = false;
          rt.rootEl.style.display = '';
          goToStep(rt.stepIdx + 1);
        }
      });
      rt.modalObserver.observe(modalRootEl, { childList: true });
    }

    // Detect click-through on highlighted action targets (chapter card, HOTS practice, or tutor chip)
    rt.onDocumentClickCapture = (e) => {
      if (!spotlightRuntime || spotlightRuntime !== rt || rt.pausedByModal) return;
      const step = getSpotlightStep(rt.stepIdx);
      if (!step) return;
      if (rt.rootEl.contains(e.target)) return;

      const liveTarget =
        rt.activeTargetEl && rt.activeTargetEl.isConnected
          ? rt.activeTargetEl
          : findVisibleSpotlightTarget(step);
      if (liveTarget && liveTarget !== rt.activeTargetEl) {
        rt.activeTargetEl = liveTarget;
      }

      const closestChip =
        step.completeOnTargetClick && e.target && typeof e.target.closest === 'function'
          ? e.target.closest('.tutor-starter-chip, [data-chip]')
          : null;
      const clickedInsideTarget =
        Boolean(liveTarget && (e.target === liveTarget || liveTarget.contains(e.target))) ||
        Boolean(closestChip);

      if (!clickedInsideTarget) return;

      if (step.completeOnTargetClick) {
        if (!closestChip && !isStarterChipElement(liveTarget)) return;
        // Let the native click reach the tutor chip, then show completion modal
        if (rt.clickAdvanceTimer) clearTimeout(rt.clickAdvanceTimer);
        rt.clickAdvanceTimer = setTimeout(() => {
          finishWithCelebration();
        }, 200);
      } else if (step.advanceOnTargetClick) {
        // Let the native click through, then advance to the next navigation step
        if (rt.clickAdvanceTimer) clearTimeout(rt.clickAdvanceTimer);
        rt.clickAdvanceTimer = setTimeout(() => {
          if (!spotlightRuntime || spotlightRuntime !== rt) return;
          if (rt.pausedByModal) return;
          goToStep(rt.stepIdx + 1);
        }, 320);
      }
    };

    rt.handleRouteChange = (routeKey) => {
      if (!spotlightRuntime || spotlightRuntime !== rt) return;
      const cleanRoute = String(routeKey || getCurrentRouteKey()).replace(/^#/, '') || 'dashboard';
      const steps = buildSpotlightSteps();
      const step = steps[rt.stepIdx];
      if (!step) return;

      if (step.nextRoute && cleanRoute === step.nextRoute) {
        goToStep(rt.stepIdx + 1);
        return;
      }

      // Bila pengguna sudah berada di rute langkah aktif, posisikan ulang target setelah DOM baru selesai
      if (cleanRoute === step.route) {
        waitForTargetAndPosition(step, 2500);
        return;
      }

      // Bila pengguna meloncat langsung ke rute langkah lain dalam tur, sinkronkan langkah tur secara cerdas
      const matchingIdx = steps.findIndex((s, i) => i > rt.stepIdx && s.route === cleanRoute);
      if (matchingIdx >= 0) {
        goToStep(matchingIdx);
      }
    };

    rt.onViewportChange = () => {
      if (rt.rafId) cancelAnimationFrame(rt.rafId);
      rt.rafId = requestAnimationFrame(() => {
        rt.rafId = 0;
        positionCurrentStep();
      });
    };

    rt.onKeyDown = (e) => {
      if (!spotlightRuntime || spotlightRuntime !== rt || rt.pausedByModal) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        skipTour();
      }
    };

    rt.onHashChange = () => {
      rt.handleRouteChange(getCurrentRouteKey());
    };

    window.addEventListener('resize', rt.onViewportChange, { passive: true });
    window.addEventListener('scroll', rt.onViewportChange, true);
    window.addEventListener('orientationchange', rt.onViewportChange, { passive: true });
    window.addEventListener('keydown', rt.onKeyDown, true);
    window.addEventListener('hashchange', rt.onHashChange);
    document.addEventListener('click', rt.onDocumentClickCapture, true);

    clearOnboardingHandoff();
    if (!force) eligibleForAutoSpotlight = false;
    writeSpotlightSession(rt.stepIdx, rt.force);
    renderCurrentStep();
    return true;
  }

  function onRouteRendered(routeKey) {
    if (spotlightRuntime && typeof spotlightRuntime.handleRouteChange === 'function') {
      spotlightRuntime.handleRouteChange(routeKey);
      return;
    }
    const cleanRoute = String(routeKey || '').replace(/^#\/?/, '').split(/[?&/]/)[0].trim().toLowerCase();
    if (
      cleanRoute === 'dashboard' &&
      ready &&
      !isCurrentUserTeacher() &&
      !autoSkipped &&
      eligibleForAutoSpotlight &&
      state.onboarding_done &&
      !state.spotlight_done &&
      !spotlightAutoTimer
    ) {
      scheduleSpotlightAutoStart(220);
    }
  }

  function scheduleSpotlightAutoStart(delayMs = 240, triesLeft = 24) {
    if (spotlightAutoTimer) {
      clearTimeout(spotlightAutoTimer);
      spotlightAutoTimer = null;
    }
    if (isCurrentUserTeacher() || autoSkipped || state.spotlight_done || !state.onboarding_done || !eligibleForAutoSpotlight) return;
    if (!isOnDashboardRoute()) return;

    spotlightAutoTimer = setTimeout(() => {
      spotlightAutoTimer = null;
      if (isCurrentUserTeacher() || autoSkipped || state.spotlight_done || !state.onboarding_done || !eligibleForAutoSpotlight) return;
      if (!isOnDashboardRoute() || spotlightRuntime) return;

      if (hasBlockingModalOpen()) {
        if (triesLeft > 0) {
          scheduleSpotlightAutoStart(200, triesLeft - 1);
        }
        return;
      }

      const firstTarget = findVisibleSpotlightTarget(getSpotlightStep(0));
      if (firstTarget) {
        startSpotlightTour({ force: false, stepIdx: 0 });
      } else if (triesLeft > 0) {
        scheduleSpotlightAutoStart(180, triesLeft - 1);
      }
    }, delayMs);
  }

  function resetForUserSwitch() {
    closeSpotlightTour({ markDone: false, showCelebration: false });
    clearOnboardingHandoff();
    if (setupModalApi && typeof setupModalApi.close === 'function') {
      try { setupModalApi.close(); } catch (e) {}
    }
    if (guideModalApi && typeof guideModalApi.close === 'function') {
      try { guideModalApi.close(); } catch (e) {}
    }
    setupModalApi = null;
    guideModalApi = null;
    currentUid = '';
    ready = false;
    autoSkipped = false;
    isTeacher = false;
    state = defaultState();
    lastCloudSig = null;
    fromLpHotsDemo = false;
    initPromise = null;
    eligibleForAutoSpotlight = false;
    teacherReady = false;
    teacherAutoSkipped = false;
    teacherInitialHadNoState = false;
    teacherInitialQueryTimedOut = false;
    teacherUserInteracted = false;
    teacherState = defaultTeacherState();
    lastTeacherCloudSig = null;
    teacherClasses = [];
    lastCopiedInviteText = '';
  }

  function syncActiveGrade(nextGrade, opts = {}) {
    const g = normalizeGrade(nextGrade);
    if (!g || isCurrentUserTeacher()) return false;
    const uid =
      currentUid ||
      String(
        (EK.store && typeof EK.store.get === 'function' && EK.store.get()?.user?.id) ||
        (EK.db && typeof EK.db.getSession === 'function' && EK.db.getSession()?.user?.id) ||
        ''
      ).trim();
    if (!uid) return false;
    if (currentUid && currentUid !== uid) return false;
    if (state.grade_level === g) return false;

    state = normalizeState({ ...state, grade_level: g });
    writeLocalCache(uid, state);
    if (!opts.skipCloud && ready && !autoSkipped && currentUid === uid) {
      queueCloudMetadataUpdate(state);
    }
    notify();
    return true;
  }

  function completeMission(missionKey) {
    if (!MISSION_KEYS.includes(missionKey)) return false;
    if (!ready || isTeacher || autoSkipped || !currentUid) return false;
    if (state.missions[missionKey]) return false; // Sudah tuntas -> cegah updateUser berulang

    const prevCount = countCompletedMissions(state);
    const updated = saveStateChange((draft) => {
      draft.missions[missionKey] = true;
    });

    if (updated && EK.u && typeof EK.u.toast === 'function') {
      const nextCount = countCompletedMissions(state);
      if (nextCount === 4 && prevCount < 4) {
        EK.u.toast(t('ob.mission.allCompleteToast'), {
          type: 'success',
          sub: t('ob.mission.allCompleteSub'),
        });
      } else {
        const pos1 = t('mtn.posNodeLabel', { pos: 1 });
        const labels = {
          pos1: t('ob.mission.m1Title', { pos: pos1 }),
          materi: t('ob.mission.m2Title'),
          hots: t('ob.mission.m3Title'),
          ekotutor: t('ob.mission.m4Title'),
        };
        EK.u.toast(t('ob.mission.singleCompleteToast', { label: labels[missionKey] || missionKey, done: nextCount }), {
          type: 'success',
        });
      }
    }
    return updated;
  }

  async function resolveAuthUserSafe(expectedUid = '') {
    if (!EK.db) return null;
    const wantUid = String(expectedUid || currentUid || '').trim();
    const matchesExpected = (u) => Boolean(u && u.id && (!wantUid || String(u.id) === wantUid));
    try {
      const sb = typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      let cachedUser = null;
      if (sb && sb.auth && typeof sb.auth.getSession === 'function') {
        const res = await Promise.race([
          sb.auth.getSession(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2200)),
        ]);
        const sUser = res && res.data && res.data.session && res.data.session.user;
        if (matchesExpected(sUser)) {
          cachedUser = sUser;
          const m = (sUser.user_metadata && typeof sUser.user_metadata === 'object') ? sUser.user_metadata : {};
          if (m.ekopuncak_onboarding || (m.profile_completed === true && normalizeGrade(m.grade ?? m.grade_level))) {
            return sUser;
          }
        }
      }
      if (sb && sb.auth && typeof sb.auth.getUser === 'function') {
        const uRes = await Promise.race([
          sb.auth.getUser(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
        ]);
        const freshUser = uRes && uRes.data && uRes.data.user;
        if (matchesExpected(freshUser)) return freshUser;
      }
      if (cachedUser) return cachedUser;
      if (EK.db.auth && typeof EK.db.auth.getActiveCloudUser === 'function') {
        const active = await Promise.race([
          EK.db.auth.getActiveCloudUser(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
        ]);
        if (active && active.ok && matchesExpected(active.authUser)) return active.authUser;
      }
    } catch (e) {}
    return null;
  }

  async function initAfterHydration() {
    const liveS = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
    const liveSess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
    const liveUid = String((liveS && liveS.user && liveS.user.id) || (liveSess && liveSess.user && liveSess.user.id) || '').trim();
    if (initPromise) {
      if (currentUid && liveUid && currentUid !== liveUid) {
        resetForUserSwitch();
      } else {
        return initPromise;
      }
    }
    initPromise = (async () => {
      try {
        const S = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
        const sess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
        const uid = String((S && S.user && S.user.id) || (sess && sess.user && sess.user.id) || '').trim();

        currentUid = uid;
        if (!uid) {
          autoSkipped = true;
          eligibleForAutoSpotlight = false;
          ready = true;
          notify();
          return;
        }

        // Load user_metadata strictly scoped to uid before rendering onboarding UI
        const authUser = await resolveAuthUserSafe(uid);
        const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
          ? authUser.user_metadata
          : {};

        // Teacher accounts skip student onboarding and run teacher quickstart instead
        const roleNow = (S && S.user && S.user.role) || (sess && sess.user && sess.user.role) || meta.role || 'student';
        if (roleNow === 'teacher' || meta.role === 'teacher') {
          clearOnboardingHandoff();
          clearSpotlightSession();
          isTeacher = true;
          autoSkipped = true;
          eligibleForAutoSpotlight = false;
          ready = true;
          await initTeacherOnboarding(uid, authUser);
          return;
        }

        const handoff = readOnboardingHandoff(uid);
        const hasCloudOb = Boolean(meta.ekopuncak_onboarding && typeof meta.ekopuncak_onboarding === 'object');
        const cloudOb = hasCloudOb ? normalizeState(meta.ekopuncak_onboarding) : null;
        const localOb = readLocalCache(uid);

        if (cloudOb) {
          lastCloudSig = canonicalJson(cloudOb);
        }

        // Protect legacy/returning students who already have progress from forced tour replay
        const totalXp = getTotalUserXp(S, sess);
        const hasAnyPassiveProgress = Boolean(
          totalXp > 0 ||
          hasPassivePos1Progress(S) ||
          hasPassiveMateriProgress(S) ||
          hasPassiveHotsProgress(S)
        );
        if (!handoff && hasAnyPassiveProgress && !cloudOb && !localOb) {
          autoSkipped = true;
          eligibleForAutoSpotlight = false;
          ready = true;
          notify();
          return;
        }

        // Merge cloud and local state (cloud wins on flags, OR on completed missions)
        let merged = defaultState();
        if (cloudOb && localOb) {
          merged = normalizeState({
            onboarding_done: cloudOb.onboarding_done || localOb.onboarding_done,
            grade_level: cloudOb.grade_level || localOb.grade_level,
            missions: {
              pos1: cloudOb.missions.pos1 || localOb.missions.pos1,
              materi: cloudOb.missions.materi || localOb.missions.materi,
              hots: cloudOb.missions.hots || localOb.missions.hots,
              ekotutor: cloudOb.missions.ekotutor || localOb.missions.ekotutor,
            },
            mission_card_dismissed: cloudOb.mission_card_dismissed,
            celebration_seen: cloudOb.celebration_seen,
            spotlight_done: cloudOb.spotlight_done || localOb.spotlight_done,
          });
        } else if (cloudOb) {
          merged = normalizeState(cloudOb);
        } else if (localOb) {
          merged = normalizeState(localOb);
        }

        const beforeSig = canonicalJson(merged);
        let shouldPersist = false;
        let shouldClearLpDemo = false;

        // Carry over landing page demo quiz completion (< 24h)
        const lpDemo = readValidLpHotsDemo();
        if (lpDemo.valid) {
          fromLpHotsDemo = true;
          if (!merged.missions.hots) {
            merged.missions.hots = true;
            shouldPersist = true;
          }
          shouldClearLpDemo = true;
        } else if (lpDemo.expired) {
          clearLpHotsDemo();
        }

        // Detect missions already satisfied in local store
        if (!merged.missions.pos1 && hasPassivePos1Progress(S)) {
          merged.missions.pos1 = true;
          shouldPersist = true;
        }
        if (!merged.missions.materi && hasPassiveMateriProgress(S)) {
          merged.missions.materi = true;
          shouldPersist = true;
        }
        if (!merged.missions.hots && hasPassiveHotsProgress(S)) {
          merged.missions.hots = true;
          shouldPersist = true;
        }
        if (!merged.missions.ekotutor && hasPassiveTutorProgress(uid)) {
          merged.missions.ekotutor = true;
          shouldPersist = true;
        }

        // Resolve authoritative grade from profile onboarding / profiles / user_sync_state / Settings
        const storeGrade = (EK.store && typeof EK.store.userGrade === 'function')
          ? normalizeGrade(EK.store.userGrade())
          : null;
        const hasAuthoritativeProfileGrade = Boolean(
          (S && S.user && S.user.profileCompleted === true) ||
          (sess && sess.user && (sess.user.profileCompleted === true || sess.user.profile_completed === true)) ||
          meta.profile_completed === true ||
          Boolean(handoff && handoff.grade)
        );
        const authoritativeGrade =
          (handoff && handoff.grade) ||
          (hasAuthoritativeProfileGrade ? (storeGrade || extractExplicitRegistrationGrade(authUser, sess)) : null);

        if (handoff && handoff.role === 'student') {
          if (!merged.onboarding_done) {
            merged.onboarding_done = true;
            shouldPersist = true;
          }
          if (handoff.grade && merged.grade_level !== handoff.grade) {
            merged.grade_level = handoff.grade;
            shouldPersist = true;
          }
          if (handoff.fresh && merged.spotlight_done) {
            merged.spotlight_done = false;
            shouldPersist = true;
          }
        }

        // Skip grade picker if the student already chose a grade during registration or onboarding gate
        if (!merged.onboarding_done) {
          const regGrade = authoritativeGrade || extractExplicitRegistrationGrade(authUser, sess);
          if (regGrade) {
            merged.onboarding_done = true;
            merged.grade_level = regGrade;
            shouldPersist = true;
          }
        }

        // Keep onboarding grade aligned WITH authoritative profile/Settings grade (never revert Settings grade)
        if (authoritativeGrade && merged.grade_level !== authoritativeGrade) {
          merged.grade_level = authoritativeGrade;
          shouldPersist = true;
        }

        state = normalizeState(merged);
        const afterSig = canonicalJson(state);

        // Simpan ke cache cepat lokal & hanya kirim ke Supabase jika benar-benar ada perubahan nyata
        if (shouldPersist || afterSig !== beforeSig || (localOb && !cloudOb)) {
          writeLocalCache(uid, state);
          if (afterSig !== lastCloudSig) {
            queueCloudMetadataUpdate(state);
          }
        } else if (cloudOb) {
          writeLocalCache(uid, state);
        }

        if (shouldClearLpDemo) {
          // Hapus key sementara setelah tersimpan ke state onboarding
          writeLocalCache(uid, state);
          clearLpHotsDemo();
        }

        // Only apply grade to EK.store when fresh handoff differs or profile has no authoritative grade yet
        if (
          handoff &&
          handoff.grade &&
          EK.store &&
          typeof EK.store.userGrade === 'function' &&
          EK.store.userGrade() !== handoff.grade &&
          typeof EK.store.setGrade === 'function'
        ) {
          EK.store.setGrade(handoff.grade, { fromSettings: true, skipCloud: true });
        } else if (
          !hasAuthoritativeProfileGrade &&
          state.grade_level &&
          EK.store &&
          typeof EK.store.userGrade === 'function' &&
          EK.store.userGrade() !== state.grade_level &&
          typeof EK.store.setGrade === 'function'
        ) {
          EK.store.setGrade(state.grade_level, { fromSettings: true, skipCloud: true });
        }

        eligibleForAutoSpotlight = Boolean(
          !isCurrentUserTeacher() &&
          !autoSkipped &&
          state.onboarding_done &&
          !state.spotlight_done &&
          (Boolean(handoff && handoff.fresh) || !hasAnyPassiveProgress)
        );
        if (!eligibleForAutoSpotlight) {
          clearOnboardingHandoff();
        }

        preloadOnboardingAssets();
        ready = true;
        notify();

        // Resume active tour from sessionStorage, or start spotlight/setup card for new students
        if (!isCurrentUserTeacher()) {
          const resumed = readSpotlightSession(uid);
          if (resumed && (resumed.force || (!autoSkipped && !state.spotlight_done))) {
            const expectedStep = getSpotlightStep(resumed.stepIdx);
            if (expectedStep && expectedStep.route === getCurrentRouteKey()) {
              if (!resumed.force) eligibleForAutoSpotlight = true;
              setTimeout(() => startSpotlightTour({ force: resumed.force, stepIdx: resumed.stepIdx }), 220);
            } else {
              clearSpotlightSession();
            }
          } else if (!autoSkipped) {
            if (!state.onboarding_done) {
              openSetupCard();
            } else if (eligibleForAutoSpotlight && isOnDashboardRoute()) {
              scheduleSpotlightAutoStart(220);
            }
          }
        }
      } catch (err) {
        console.warn('[EkoPuncak Onboarding] Inisialisasi gagal aman:', err && (err.message || err));
        ready = true;
        notify();
      }
    })();

    return initPromise;
  }

  EK.onboarding = {
    ASSETS,
    LP_DEMO_KEY,
    isReady: () => ready,
    isAutoSkipped: () => autoSkipped,
    isMissionCardVisible,
    getState: () => normalizeState(state),
    // API khusus Portal Guru ("Mulai Cepat Pendidik")
    isTeacherReady: () => teacherReady,
    isTeacherAutoSkipped: () => teacherAutoSkipped,
    isTeacherCardVisible,
    getTeacherState: () => normalizeTeacherState(teacherState),
    getTeacherClasses: () => teacherClasses.slice(),
    getLastCopiedInvite: () => lastCopiedInviteText,
    buildTeacherInviteText,
    renderTeacherQuickstartCard,
    completeTeacherStep,
    syncTeacherContext,
    openTeacherGuideModal,
    // API bersama
    getSnapshot,
    initAfterHydration,
    resetForUserSwitch,
    syncActiveGrade,
    renderMissionCard,
    openSetupCard,
    openGuideModal,
    startSpotlightTour,
    closeSpotlightTour,
    onRouteRendered,
    isSpotlightActive: () => Boolean(spotlightRuntime),
    getSpotlightStepId: () => {
      const st = spotlightRuntime ? getSpotlightStep(spotlightRuntime.stepIdx) : null;
      return st ? st.id : null;
    },
    completeMission,
    focusClassCodeInput,
    subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };

  if (EK.i18n && typeof EK.i18n.onChange === 'function') {
    EK.i18n.onChange(() => {
      notify();
    });
  }
})();
