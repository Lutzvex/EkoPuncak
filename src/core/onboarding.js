// Sistem Tutorial & Onboarding "Pendaki Pemula" — Zero-Schema (user_metadata + localStorage)
// Anti-Flicker, Auto-Skip (Guru & Siswa Lama XP > 0), Anti-Loop USER_UPDATED
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const LP_DEMO_KEY = 'ekopuncak_lp_hots_demo';
  const LP_DEMO_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
  const CHAT_SESSIONS_KEY = 'ekopuncak_chat_sessions';
  const SPOTLIGHT_SESSION_KEY = 'ekopuncak_spotlight_tour_v2';
  const SPOTLIGHT_SESSION_TTL_MS = 30 * 60 * 1000; // 30 menit per sesi tab aktif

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
    const n = Number(val);
    return n === 10 || n === 11 || n === 12 ? n : null;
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

  function extractExplicitRegistrationGrade(authUser, sess) {
    const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
      ? authUser.user_metadata
      : {};
    const metaGrade = normalizeGrade(meta.grade || meta.grade_level);
    if (metaGrade) return metaGrade;

    const su = (sess && sess.user && typeof sess.user === 'object') ? sess.user : {};
    const sp = (sess && sess.profile && typeof sess.profile === 'object') ? sess.profile : {};
    if (su.profileCompleted === true || meta.profile_completed === true) {
      const sGrade = normalizeGrade(su.grade || su.kelas || sp.grade || sp.kelas);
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
    // Anti-loop ketat: JANGAN pernah memanggil updateUser jika identik dengan snapshot cloud terakhir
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
    const teacherName = String((S && S.user && S.user.name) || 'Guru Ekonomi').trim();
    const className = String((cls && cls.name) || 'Kelas Ekonomi').trim();
    const joinCode = String((cls && cls.join_code) || '').trim().toUpperCase();
    return [
      `Halo siswa kelas ${className},`,
      '',
      'Silakan bergabung ke ruang kelas Ekonomi kita di EkoPuncak:',
      'https://ekopuncak.my.id',
      '',
      'Langkah bergabung:',
      '1. Buka https://ekopuncak.my.id lalu masuk atau daftar akun siswa.',
      '2. Pilih "Punya kode kelas 6 digit?" pada layar awal atau kolom Gabung Kelas di Beranda.',
      `3. Masukkan Kode Kelas: ${joinCode}`,
      '',
      'Terima kasih,',
      teacherName,
    ].join('\n');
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
      btnEl.innerHTML = '<i data-lucide="check" class="ic-xs" aria-hidden="true"></i><span>Tersalin</span>';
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
        ok ? 'Undangan kelas tersalin!' : `Kode Kelas: ${cls.join_code}`,
        {
          type: ok ? 'success' : 'info',
          sub: `Pesan siap tempel ke WhatsApp kelas (Kode ${cls.join_code} · ekopuncak.my.id).`,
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

  // KARTU "MULAI CEPAT PENDIDIK" (3 LANGKAH PRAKTIS DI ATAS PORTAL GURU)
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
        title: 'Buat Ruang Kelas & Bagikan Kode 6 Digit',
        desc: hasClass
          ? `Kelas aktif: ${primaryClass.name} (Kelas ${primaryClass.grade || 11}) · Kode ${primaryClass.join_code}`
          : 'Buat rombel baru agar sistem menerbitkan Kode Kelas 6 Digit untuk siswa Anda.',
        done: Boolean(teacherState.steps.create_class),
        cta: hasClass ? 'Kelola Kelas' : 'Buat Kelas',
      },
      {
        id: 'assign_task',
        num: 2,
        icon: 'clipboard-check',
        title: 'Kirim Tugas HOTS atau Pengumuman',
        desc: 'Distribusikan paket latihan HOTS berbatas KKTP atau kirim materi dan pengumuman kelas.',
        done: Boolean(teacherState.steps.assign_task),
        cta: 'Buat Tugas',
      },
      {
        id: 'view_analytics',
        num: 3,
        icon: 'bar-chart-3',
        title: 'Tinjau Analitik Progres Siswa',
        desc: 'Pantau penguasaan kelas, peta kelemahan bab, dan kesiapan belajar siswa secara real-time.',
        done: Boolean(teacherState.steps.view_analytics),
        cta: 'Tinjau Analitik',
      },
    ];

    containerEl.innerHTML = `
      <section class="tob-card${isAllDone ? ' is-complete' : ''}${isCollapsed ? ' is-collapsed' : ''}" data-tob-card aria-label="Mulai Cepat Pendidik">
        <div class="tob-accent-bar" aria-hidden="true"></div>

        <div class="tob-head">
          <div class="tob-head-left">
            <div class="tob-emblem" aria-hidden="true">
              <i data-lucide="${isAllDone ? 'shield-check' : 'graduation-cap'}" class="ic-md"></i>
            </div>
            <div class="tob-head-copy">
              <div class="tob-badge-row">
                <span class="tob-portal-badge">Portal Pendidik</span>
                <span class="tob-progress-pill tabular" aria-label="Progres ${doneCount} dari 3 langkah">${isAllDone ? '3/3 Selesai' : `${doneCount}/3 Langkah`}</span>
              </div>
              <h2 class="tob-title">${isAllDone ? 'Ruang kelas Anda siap digunakan' : 'Mulai Cepat Pendidik'}</h2>
              <p class="tob-subtitle">
                ${
                  isAllDone
                    ? 'Seluruh langkah persiapan dasar telah terpenuhi. Anda dapat memantau kelas, tugas, dan analitik siswa kapan saja.'
                    : 'Selamat datang di Portal Pendidik — siapkan ruang kelas Anda dalam hitungan menit.'
                }
              </p>
            </div>
          </div>

          <div class="tob-head-controls">
            <button
              type="button"
              class="tob-ctrl-btn"
              data-tob-toggle-collapse
              aria-expanded="${!isCollapsed}"
              aria-label="${isCollapsed ? 'Tampilkan langkah Mulai Cepat Pendidik' : 'Lipat kartu Mulai Cepat Pendidik'}"
            >
              <i data-lucide="${isCollapsed ? 'chevron-down' : 'chevron-up'}" class="ic-xs" aria-hidden="true"></i>
              <span>${isCollapsed ? 'Tampilkan' : 'Lipat'}</span>
            </button>
            ${
              isAllDone
                ? `<button type="button" class="btn btn-primary btn-sm tob-close-ready-btn" data-tob-dismiss>
                     <i data-lucide="check" class="ic-xs" aria-hidden="true"></i>
                     <span>Tutup Panduan</span>
                   </button>`
                : `<button type="button" class="tob-dismiss-btn" data-tob-dismiss aria-label="Sembunyikan kartu Mulai Cepat Pendidik">Sembunyikan</button>`
            }
          </div>
        </div>

        <div class="tob-prog-wrap" role="progressbar" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="3" aria-label="Progres persiapan Portal Pendidik">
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
                        ${step.done ? '<span class="tob-step-done-pill">Selesai</span>' : ''}
                      </div>
                      <p class="tob-step-desc">${u.esc(step.desc)}</p>
                    </div>

                    <div class="tob-step-actions">
                      ${
                        isClassStep && hasClass
                          ? `<button type="button" class="tob-invite-btn" data-tob-copy-invite>
                               <i data-lucide="copy" class="ic-xs" aria-hidden="true"></i>
                               <span>Salin Undangan Kelas</span>
                             </button>`
                          : ''
                      }
                      ${
                        isTaskStep && !step.done
                          ? `<button type="button" class="tob-step-secondary-btn" data-tob-go-announcements>Pengumuman</button>`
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
          wasDone ? 'Panduan Mulai Cepat ditutup.' : 'Kartu Mulai Cepat Pendidik disembunyikan.',
          {
            type: 'info',
            sub: 'Anda dapat menampilkannya kembali kapan saja melalui tombol Panduan (?).',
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

    // Anti-loop ketat: hanya tulis ke localStorage/Supabase jika benar-benar ada perubahan nyata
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

  // MODAL PANDUAN KHUSUS PENDIDIK (ADAPTIF UNTUK role === 'teacher')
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
        title: 'Manajemen Kelas & Kode 6 Digit',
        desc: 'Buat rombel per tingkat dan bagikan kode 6 karakter atau tampilan proyektor agar siswa terhubung otomatis ke kelas Anda.',
      },
      {
        route: 'teacher-assignments',
        icon: 'clipboard-check',
        title: 'Distribusi Tugas HOTS & Pengumuman',
        desc: 'Susun paket kuis dari Bank Soal HOTS maupun soal mandiri berbatas KKTP, serta kirim pengumuman dan lampiran materi kelas.',
      },
      {
        route: 'teacher-dashboard',
        icon: 'bar-chart-3',
        title: 'Pemantauan Analitik Siswa',
        desc: 'Pantau penguasaan kelas, peta kelemahan bab, aktivitas pengerjaan terbaru, dan ekspor matriks nilai ke CSV.',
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
        <div class="tob-guide-dialog" data-tob-guide-modal>
          <div class="tob-accent-bar" aria-hidden="true"></div>

          <div class="modal-head tob-guide-head">
            <div class="tob-guide-head-main">
              <div class="tob-emblem" aria-hidden="true">
                <i data-lucide="book-marked" class="ic-md"></i>
              </div>
              <div class="min-w-0 flex-1">
                <span class="tob-portal-badge">Panduan Pendidik</span>
                <h2 class="tob-guide-title mt-1">Panduan Ringkas Portal Guru</h2>
                <p class="tob-guide-sub">Alur praktis menghubungkan kelas dan memantau capaian belajar Ekonomi siswa.</p>
              </div>
            </div>
            <button type="button" data-close class="icon-btn shrink-0" aria-label="Tutup panduan pendidik">
              <i data-lucide="x" class="ic-sm"></i>
            </button>
          </div>

          <div class="modal-body tob-guide-body stack-4">
            <div class="tob-scenario-box">
              <div class="tob-scenario-head">
                <i data-lucide="clock" class="ic-sm" aria-hidden="true"></i>
                <span>Skenario 5 Menit Pertama di Kelas</span>
              </div>
              <ol class="tob-scenario-list">
                <li>
                  <span class="tob-sc-num" aria-hidden="true">1</span>
                  <span>Arahkan siswa membuka <strong>ekopuncak.my.id</strong> melalui browser HP atau laptop.</span>
                </li>
                <li>
                  <span class="tob-sc-num" aria-hidden="true">2</span>
                  <span>Minta siswa masuk atau mendaftar akun menggunakan email sekolah maupun akun Google.</span>
                </li>
                <li>
                  <span class="tob-sc-num" aria-hidden="true">3</span>
                  <span>Siswa memilih tautan <em>&ldquo;Punya kode kelas 6 digit?&rdquo;</em> di layar awal atau mengetikkan <strong>Kode Kelas 6 Digit</strong> pada kolom Gabung Kelas di Beranda.</span>
                </li>
              </ol>
              ${
                primaryClass
                  ? `<div class="tob-scenario-invite-row">
                       <span class="tob-scenario-code">Kelas aktif: <strong>${u.esc(primaryClass.name)}</strong> · <code>${u.esc(primaryClass.join_code)}</code></span>
                       <button type="button" class="tob-invite-btn" data-tob-modal-copy-invite>
                         <i data-lucide="copy" class="ic-xs" aria-hidden="true"></i>
                         <span>Salin Undangan Kelas</span>
                       </button>
                     </div>`
                  : ''
              }
            </div>

            <div class="stack-2">
              <div class="tob-section-label">FITUR INTI PORTAL GURU</div>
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
                     <span>Tampilkan Kembali Mulai Cepat Pendidik</span>
                   </button>`
                : '<span></span>'
            }
            <button type="button" data-close class="btn btn-primary btn-sm">Tutup</button>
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
        u.toast('Kartu Mulai Cepat Pendidik ditampilkan kembali di Dasbor Guru.', { type: 'success' });
      }
    });
  }

  function queueCloudMetadataUpdate(payload) {
    const normalized = normalizeState(payload);
    const sig = canonicalJson(normalized);
    // Anti-loop ketat: JANGAN pernah memanggil updateUser jika identik dengan snapshot cloud terakhir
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
          EK.u.toast('Kamu bisa memasukkan Kode Kelas 6 Digit di Pengaturan → Kelas & Guru Saya.', { type: 'info' });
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

  // 4. SINGLE-SCREEN RAKA SETUP CARD (< 5 detik)
  function openSetupCard(opts = {}) {
    const u = EK.u;
    if (!u || typeof u.modal !== 'function') return;
    if (isTeacher && !opts.force) return;
    if (setupModalApi) return;

    const greetingText = fromLpHotsDemo
      ? 'Keren, soal pemanasan tadi sudah beres!'
      : 'Halo, aku Raka! Siap nemenin kamu naik puncak Ekonomi?';

    const grades = [
      {
        grade: 10,
        title: 'Kelas 10',
        sub: 'Fase E · Mikroekonomi, Pasar & LJK',
        cls: 'g10',
        icon: 'compass',
      },
      {
        grade: 11,
        title: 'Kelas 11',
        sub: 'Fase F1 · Makroekonomi, Inflasi & APBN',
        cls: 'g11',
        icon: 'landmark',
      },
      {
        grade: 12,
        title: 'Kelas 12 / UTBK',
        sub: 'Fase F2 · Akuntansi, Global & UTBK-SNBT',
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
        <div class="ob-setup-card" data-ob-setup-card>
          <button type="button" class="icon-btn ob-setup-close-btn" data-ob-setup-skip aria-label="Tutup kartu persiapan">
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
              <span class="ob-speech-kicker">RAKA · PEMANDU PENDAKI</span>
              <p class="ob-speech-text">${u.esc(greetingText)}</p>
            </div>
          </div>

          <div class="ob-setup-body">
            <h2 class="ob-setup-question">Kamu sekarang kelas berapa?</h2>
            <p class="ob-setup-hint">Materi Belajar &amp; Bank Soal HOTS langsung disesuaikan untukmu.</p>

            <div class="ob-grade-list" role="group" aria-label="Pilih jenjang kelas">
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
                <span>Punya kode kelas 6 digit?</span>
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
          u.toast(`Siap! Jalur Kelas ${picked} sudah aktif.`, {
            type: 'success',
            sub: 'Yuk ikuti Tur Spotlight singkat bersama Raka!',
          });
        }
        if (!state.spotlight_done && !autoSkipped && !isTeacher) {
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

  // 5. KARTU "MISI PENDAKI PEMULA" DI BERANDA (#dashboard)
  function renderMissionCard(containerEl) {
    const u = EK.u;
    if (!containerEl || !u) return;

    if (!isMissionCardVisible()) {
      containerEl.innerHTML = '';
      return;
    }

    const activeGrade =
      state.grade_level ||
      (EK.store && typeof EK.store.userGrade === 'function' ? EK.store.userGrade() : 11);
    const doneCount = countCompletedMissions(state);
    const pct = Math.round((doneCount / 4) * 100);
    const isAllDone = doneCount === 4;

    let dynamicGreeting = 'Selesaikan 4 langkah singkat ini biar makin lancar menjelajah EkoPuncak!';
    if (doneCount === 1) {
      dynamicGreeting = 'Langkah pertama mantap! Lanjutkan 3 misi lagi bersama Raka.';
    } else if (doneCount === 2) {
      dynamicGreeting = 'Setengah jalan! Tinggal 2 misi lagi menuju pendaki siap tempur.';
    } else if (doneCount === 3) {
      dynamicGreeting = 'Keren banget! Tinggal 1 misi lagi untuk menuntaskan 4/4!';
    } else if (isAllDone) {
      dynamicGreeting = 'Luar biasa! Semua Misi Pendaki Pemula tuntas 4/4 — kamu siap menaklukkan puncak Ekonomi!';
    }

    const missionsDef = [
      {
        id: 'pos1',
        num: 1,
        title: 'Taklukkan Pos 1',
        sub: 'Mount Wycheproof · Peta Naik Gunung',
        done: Boolean(state.missions.pos1),
        cta: 'Mulai Pos 1',
      },
      {
        id: 'materi',
        num: 2,
        title: 'Buka Materi & Cheat Sheet',
        sub: `Materi Kelas ${activeGrade} · Buku & Rumus`,
        done: Boolean(state.missions.materi),
        cta: 'Buka Materi',
      },
      {
        id: 'hots',
        num: 3,
        title: 'Uji 1 Soal HOTS',
        sub: 'Bank Soal HOTS · Mode Latihan',
        done: Boolean(state.missions.hots),
        cta: 'Latihan HOTS',
      },
      {
        id: 'ekotutor',
        num: 4,
        title: 'Tanya EkoTutor AI',
        sub: 'Tanyakan rumus, konsep, atau jurnal',
        done: Boolean(state.missions.ekotutor),
        cta: 'Tanya AI',
      },
    ];

    containerEl.innerHTML = `
      <section class="ob-mission-card${isAllDone ? ' is-complete' : ''}" data-ob-mission-card aria-label="Misi Pendaki Pemula">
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
                <h2 class="ob-mc-title">Misi Pendaki Pemula</h2>
                <span class="ob-mc-pill tabular" aria-label="Progres ${doneCount} dari 4 misi">${doneCount}/4</span>
              </div>
              ${
                !isAllDone
                  ? `<button type="button" class="ob-mc-dismiss-btn" data-ob-dismiss aria-label="Sembunyikan kartu Misi Pendaki Pemula">Sembunyikan</button>`
                  : ''
              }
            </div>

            <p class="ob-mc-greeting">${u.esc(dynamicGreeting)}</p>

            <div class="ob-mc-prog-wrap" role="progressbar" aria-valuenow="${doneCount}" aria-valuemin="0" aria-valuemax="4" aria-label="Progres misi pendaki pemula">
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
              <span class="ob-mc-celebrate-badge"><i data-lucide="sparkles" class="ic-xs"></i> Semua Misi Tuntas!</span>
              <p class="ob-mc-celebrate-text">Kamu sudah mengenal seluruh fitur inti EkoPuncak. Terus jaga streak belajarmu ya!</p>
            </div>
            <button type="button" class="btn btn-primary ob-mc-celebrate-btn" data-ob-celebrate-close>
              <i data-lucide="check-circle-2" class="ic-sm"></i>
              <span>Selesai &amp; Tutup</span>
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
                    ? '<span class="ob-mission-done-tag">Tuntas</span>'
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
        u.toast('Kartu Misi disembunyikan.', {
          type: 'info',
          sub: 'Buka kembali kapan saja lewat tombol Panduan (?).',
        });
      }
    });

    u.$('[data-ob-celebrate-close]', containerEl)?.addEventListener('click', () => {
      saveStateChange((draft) => {
        draft.celebration_seen = true;
      });
      if (u.toast) {
        u.toast('Selamat mendaki puncak Ekonomi!', { type: 'success' });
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
      const targetGrade = normalizeGrade(state.grade_level);
      if (targetGrade && EK.store && typeof EK.store.userGrade === 'function' && EK.store.userGrade() !== targetGrade) {
        applyChosenGrade(targetGrade);
      }
      if (typeof EK.navigateTo === 'function') EK.navigateTo('learning');
      else window.location.hash = '#learning';
      return;
    }
    if (id === 'hots') {
      const targetGrade = normalizeGrade(state.grade_level);
      if (targetGrade && EK.store && typeof EK.store.userGrade === 'function' && EK.store.userGrade() !== targetGrade) {
        applyChosenGrade(targetGrade);
      }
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

  // 6. MODAL PANDUAN ULANG (?) ADAPTIF (SISWA vs PENDIDIK)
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
        title: 'Naik Gunung',
        desc: 'Taklukkan pos demi pos kuis Ekonomi 5 opsi untuk meraih bintang, rekor Speedrun, dan puncak baru.',
      },
      {
        route: 'learning',
        icon: 'book-open',
        tint: 't-sky',
        title: 'Belajar & Materi',
        desc: 'Baca ringkasan bab Kurikulum Merdeka, tonton video kurasi, serta buka PDF Buku Paket & Cheat Sheet rumus sesuai kelasmu.',
      },
      {
        route: 'question-bank',
        icon: 'book-open-check',
        tint: 't-green',
        title: 'Bank Soal HOTS',
        desc: 'Uji penalaran dengan pembahasan instan di Mode Latihan atau simulasi ujian bertimer di Mode Tryout.',
      },
      {
        route: 'tutor',
        icon: 'bot',
        tint: 't-violet',
        title: 'EkoTutor AI',
        desc: 'Tanyakan konsep, rumus, hitungan, atau unggah foto soal Ekonomi untuk bimbingan langkah demi langkah.',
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
        <div class="ob-guide-dialog">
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
                <span class="ob-speech-kicker">PANDUAN PETA EKOPUNCAK</span>
                <h2 class="h-section c-ink mt-1">Kenali 4 Menu Utama bersama Raka</h2>
                <p class="t-xs fw-6 c-muted mt-1">Ketuk salah satu menu untuk langsung menuju halamannya.</p>
              </div>
            </div>
            <button type="button" data-close class="icon-btn shrink-0" aria-label="Tutup panduan">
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
                <span>Cara Memasukkan Kode Kelas 6 Digit</span>
              </div>
              <p class="ob-guide-cc-desc">
                Dapat kode 6 huruf/angka dari gurumu? Ketik kode tersebut di kolom <strong>Gabung Kelas</strong> di bagian atas <strong>Beranda</strong> atau lewat <strong>Pengaturan → Kelas &amp; Guru Saya</strong>.
              </p>
              <button type="button" class="ob-guide-cc-btn" data-ob-guide-classcode>
                <i data-lucide="key-round" class="ic-xs" aria-hidden="true"></i>
                <span>Arahkan ke Kolom Kode Kelas</span>
              </button>
            </div>
          </div>

          <div class="modal-foot ob-guide-foot">
            <div class="ob-guide-foot-left">
              <button type="button" class="btn btn-white btn-sm ob-guide-replay-btn" data-ob-replay-spotlight>
                <i data-lucide="compass" class="ic-xs" aria-hidden="true"></i>
                <span>Putar Ulang Tur Interaktif</span>
              </button>
              ${
                canRestoreMissionCard
                  ? `
                <button type="button" class="btn btn-white btn-sm" data-ob-restore-missions>
                  <i data-lucide="list-checks" class="ic-xs" aria-hidden="true"></i>
                  <span>Tampilkan Kembali Kartu Misi</span>
                </button>`
                  : ''
              }
            </div>
            <button type="button" data-close class="btn btn-primary btn-sm">Mengerti</button>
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
        u.toast('Kartu Misi Pendaki Pemula ditampilkan kembali di Beranda.', { type: 'success' });
      }
    });
  }

  // 7. TUR SPOTLIGHT INTERAKTIF LINTAS HALAMAN ALA EA FC MOBILE (4-PANEL CLICK-THROUGH + 5 TAHAP)
  const SPOTLIGHT_STEPS = Object.freeze([
    {
      id: 'goto-mountain',
      stageNum: 1,
      stageTotal: 5,
      route: 'dashboard',
      nextRoute: 'mountain',
      kicker: 'TAHAP 1/5 · PETA EKSPEDISI',
      title: 'Mulai dari Naik Gunung',
      waving: true,
      mascot: ASSETS.wave1,
      dialogHtml: 'Halo pendaki! Ayo mulai ekspedisi pertamamu. Ketuk <strong>Naik Gunung</strong> untuk membuka peta!',
      tapHint: 'Ketuk menu Naik Gunung yang disorot',
      fallbackCta: 'Buka Naik Gunung',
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
      kicker: 'TAHAP 2/5 · POS 1 MOUNT WYCHEPROOF',
      title: 'Kenali Pos 1 Gunung',
      waving: false,
      mascot: ASSETS.map,
      dialogHtml: 'Ini <strong>Pos 1 Mount Wycheproof</strong> — tempat kamu menjawab soal dan mengumpulkan XP pertama! Ketuk Pos 1 untuk melihatnya, atau lanjut kenal fitur berikutnya.',
      tapHint: 'Ketuk Pos 1 atau pilih Lanjut ke Materi',
      primaryCta: 'Lanjut ke Materi',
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
      kicker: 'TAHAP 2/5 · BELAJAR & MATERI',
      title: 'Buka Belajar & Materi',
      waving: false,
      mascot: ASSETS.map,
      dialogHtml: 'Sekarang ketuk <strong>Belajar &amp; Materi</strong> untuk lihat rangkuman rumus cepat!',
      tapHint: 'Ketuk menu Belajar & Materi yang disorot',
      fallbackCta: 'Buka Belajar & Materi',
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
      kicker: 'TAHAP 3/5 · RANGKUMAN SESUAI KELAS',
      title: 'Buka Materi & Cheat Sheet',
      waving: false,
      mascot: ASSETS.checklist,
      dialogHtml: 'Lupa rumus atau konsep Ekonomi? Semua rangkuman &amp; cheat sheet sesuai kelasmu ada di sini. Coba ketuk salah satu materi atau lanjut ke Bank Soal!',
      tapHint: 'Ketuk tombol materi yang disorot atau Lanjut',
      primaryCta: 'Lanjut ke Bank Soal',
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
      kicker: 'TAHAP 3/5 · BANK SOAL HOTS',
      title: 'Menuju Bank Soal HOTS',
      waving: false,
      mascot: ASSETS.checklist,
      dialogHtml: 'Sekarang ketuk <strong>Bank Soal HOTS</strong> untuk melihat markas latihan soal dan Tryout UTBK!',
      tapHint: 'Ketuk menu Bank Soal HOTS yang disorot',
      fallbackCta: 'Buka Bank Soal HOTS',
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
      kicker: 'TAHAP 4/5 · MODE LATIHAN & TRYOUT',
      title: 'Markas Soal HOTS & UTBK',
      waving: false,
      mascot: ASSETS.checklist,
      dialogHtml: 'Di sini markas latihan soal HOTS dan simulasi Tryout UTBK. Kamu bisa bebas berlatih kapan saja!',
      tapHint: 'Ketuk Lanjut ke EkoTutor AI atau coba Mode Latihan',
      primaryCta: 'Lanjut ke EkoTutor AI',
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
      kicker: 'TAHAP 4/5 · TUTOR AI 24 JAM',
      title: 'Temui EkoTutor AI',
      waving: false,
      mascot: ASSETS.map,
      dialogHtml: 'Terakhir, ketuk <strong>EkoTutor AI</strong> — tutor pribadi 24 jam kamu!',
      tapHint: 'Ketuk menu EkoTutor AI yang disorot',
      fallbackCta: 'Buka EkoTutor AI',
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
      kicker: 'TAHAP 5/5 · PRAKTIK 1 KLIK',
      title: 'Coba Tanya EkoTutor AI',
      waving: false,
      mascot: ASSETS.map,
      dialogHtml: 'Mentok di rumus atau jurnal? <strong>Ketuk pertanyaan yang disorot</strong> di bawah untuk langsung mencoba EkoTutor AI!',
      fallbackDialogHtml: 'Mentok di rumus atau jurnal? Tanya langsung ke <strong>EkoTutor AI</strong> kapan saja — ketuk <strong>Selesaikan Tur</strong> untuk mengakhiri panduan.',
      tapHint: 'Ketuk langsung chip pertanyaan terang di bawah',
      frameTagText: 'Ketuk untuk mencoba',
      ghostCta: 'Lewati & Selesaikan',
      primaryCta: 'Selesaikan Tur',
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
  ]);

  function getCurrentRouteKey() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();
    return raw || 'dashboard';
  }

  function isOnDashboardRoute() {
    return getCurrentRouteKey() === 'dashboard';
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
      if (!Number.isInteger(idx) || idx < 0 || idx >= SPOTLIGHT_STEPS.length) return null;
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
    wrap.setAttribute('aria-label', 'Tur Interaktif Selesai');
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
        <span class="ob-spot-step-pill">TUR SELESAI · 5/5</span>
        <h2 class="ob-spot-cel-title">Siap Menaklukkan Puncak!</h2>
        <p class="ob-spot-cel-text">
          Keren! Sekarang kamu sudah siap menaklukkan puncak Ekonomi bersama Raka!
        </p>
        <div class="ob-spot-cel-actions">
          <button type="button" class="btn btn-primary btn-sm ob-spot-cel-home" data-ob-cel-home>
            <i data-lucide="house" class="ic-xs" aria-hidden="true"></i>
            <span>Ke Beranda</span>
          </button>
          <button type="button" class="btn btn-white btn-sm ob-spot-cel-close" data-ob-cel-close>
            <span>Tutup</span>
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
    if (isTeacher) return false;
    if (!force) {
      if (autoSkipped || state.spotlight_done || !state.onboarding_done) return false;
      if (setupModalApi || guideModalApi) return false;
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
    rootEl.setAttribute('aria-label', 'Tur Spotlight Interaktif Raka');
    rootEl.innerHTML = `
      <div class="ob-spot-scrim ob-spot-scrim-top" data-ob-scrim="top" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-bottom" data-ob-scrim="bottom" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-left" data-ob-scrim="left" aria-hidden="true"></div>
      <div class="ob-spot-scrim ob-spot-scrim-right" data-ob-scrim="right" aria-hidden="true"></div>
      <div class="ob-spot-frame" data-ob-spot-frame aria-hidden="true">
        <span class="ob-spot-ring" aria-hidden="true"></span>
        <span class="ob-spot-frame-tag" data-ob-spot-frame-tag hidden aria-hidden="true"></span>
      </div>
      <button type="button" class="ob-spot-global-skip" data-ob-spot-global-skip aria-label="Lewati Tur Interaktif">
        <i data-lucide="x" class="ic-xs" aria-hidden="true"></i>
        <span>Lewati Tur</span>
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
      stepIdx: Math.max(0, Math.min(SPOTLIGHT_STEPS.length - 1, startIdx)),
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
        u.toast('Tur interaktif dilewati.', {
          type: 'info',
          sub: 'Putar ulang kapan saja melalui tombol Panduan (?).',
        });
      }
    };

    const finishWithCelebration = () => {
      closeSpotlightTour({ markDone: true, showCelebration: true });
    };

    // Blokir klik nyasar pada 4 panel gelap di luar lubang sorotan (sementara lubang sorotan click-through asli!)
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
      const step = SPOTLIGHT_STEPS[rt.stepIdx];
      if (!step) return;

      const target = findVisibleSpotlightTarget(step);
      if (rt.activeTargetEl && rt.activeTargetEl !== target) {
        rt.activeTargetEl.classList.remove('ob-spot-target-active');
      }
      rt.activeTargetEl = target;

      // Sinkronkan variasi tombol & salinan Tahap 5 (chip terlihat -> ghost, chat tidak kosong -> primary) sebelum ukur kartu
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
      if (nextIdx >= SPOTLIGHT_STEPS.length) {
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

      const dialogHtml =
        isTutorChipStep && !hasStarterChip && step.fallbackDialogHtml
          ? step.fallbackDialogHtml
          : step.dialogHtml;
      const tapHint = isTutorChipStep && !hasStarterChip ? '' : step.tapHint || '';

      const isNavStep = Boolean(step.nextRoute);
      let actionBtnHtml = '';
      if (isTutorChipStep && hasStarterChip) {
        actionBtnHtml = `
          <button type="button" class="ob-spot-ghost-btn" data-ob-spot-next data-cta-variant="ghost">
            <span>${u.esc(step.ghostCta || 'Lewati & Selesaikan')}</span>
          </button>`;
      } else {
        const ctaLabel = step.primaryCta || step.fallbackCta || 'Lanjut';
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
            <span class="ob-spot-step-pill tabular" aria-label="Tahap ${stageNum} dari ${stageTotal}">Tahap ${stageNum}/${stageTotal}</span>
            <span class="ob-spot-kicker">${u.esc(step.kicker.replace(/^TAHAP\s+\d+\/\d+\s*·\s*/i, ''))}</span>
          </div>
        </div>

        <div class="ob-spot-body">
          ${mascotHtml}
          <div class="ob-spot-copy">
            <h3 class="ob-spot-title">${u.esc(step.title)}</h3>
            <p class="ob-spot-dialog">${dialogHtml}</p>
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
          // Fallback aman bila target tidak muncul setelah 2.5 detik -> jangan pernah macet!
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
      const step = SPOTLIGHT_STEPS[rt.stepIdx];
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
        const step = SPOTLIGHT_STEPS[rt.stepIdx];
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

    // Deteksi klik asli (click-through) pada elemen target (materi bab, latihan HOTS, atau starter chip EkoTutor AI!)
    rt.onDocumentClickCapture = (e) => {
      if (!spotlightRuntime || spotlightRuntime !== rt || rt.pausedByModal) return;
      const step = SPOTLIGHT_STEPS[rt.stepIdx];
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
        // Biarkan klik asli menembus ke starter chip EkoTutor AI lalu tampilkan selebrasi penutup!
        if (rt.clickAdvanceTimer) clearTimeout(rt.clickAdvanceTimer);
        rt.clickAdvanceTimer = setTimeout(() => {
          finishWithCelebration();
        }, 200);
      } else if (step.advanceOnTargetClick) {
        // Biarkan klik asli menembus ke kartu materi / Mode Latihan lalu lanjut ke langkah sorotan navigasi berikutnya!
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
      const step = SPOTLIGHT_STEPS[rt.stepIdx];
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
      const matchingIdx = SPOTLIGHT_STEPS.findIndex((s, i) => i > rt.stepIdx && s.route === cleanRoute);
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

    writeSpotlightSession(rt.stepIdx, rt.force);
    renderCurrentStep();
    return true;
  }

  function onRouteRendered(routeKey) {
    if (spotlightRuntime && typeof spotlightRuntime.handleRouteChange === 'function') {
      spotlightRuntime.handleRouteChange(routeKey);
    }
  }

  function scheduleSpotlightAutoStart(delayMs = 240, triesLeft = 10) {
    if (spotlightAutoTimer) {
      clearTimeout(spotlightAutoTimer);
      spotlightAutoTimer = null;
    }
    if (isTeacher || autoSkipped || state.spotlight_done || !state.onboarding_done) return;
    if (!isOnDashboardRoute()) return;

    spotlightAutoTimer = setTimeout(() => {
      spotlightAutoTimer = null;
      if (isTeacher || autoSkipped || state.spotlight_done || !state.onboarding_done) return;
      if (!isOnDashboardRoute() || setupModalApi || guideModalApi || spotlightRuntime) return;

      const firstTarget = findVisibleSpotlightTarget(SPOTLIGHT_STEPS[0]);
      if (firstTarget) {
        startSpotlightTour({ force: false, stepIdx: 0 });
      } else if (triesLeft > 0) {
        scheduleSpotlightAutoStart(160, triesLeft - 1);
      }
    }, delayMs);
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
        EK.u.toast('Selamat! Semua 4/4 Misi Pendaki Pemula Tuntas!', {
          type: 'success',
          sub: 'Buka Beranda untuk selebrasi bersama Raka.',
        });
      } else {
        const labels = {
          pos1: 'Taklukkan Pos 1',
          materi: 'Buka Materi & Cheat Sheet',
          hots: 'Uji 1 Soal HOTS',
          ekotutor: 'Tanya EkoTutor AI',
        };
        EK.u.toast(`Misi tuntas: ${labels[missionKey] || missionKey} (${nextCount}/4)`, {
          type: 'success',
        });
      }
    }
    return updated;
  }

  async function resolveAuthUserSafe() {
    if (!EK.db) return null;
    try {
      const sb = typeof EK.db.getClient === 'function' ? EK.db.getClient() : null;
      if (sb && sb.auth && typeof sb.auth.getSession === 'function') {
        const res = await Promise.race([
          sb.auth.getSession(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2200)),
        ]);
        const sUser = res && res.data && res.data.session && res.data.session.user;
        if (sUser && sUser.id) return sUser;
      }
      if (EK.db.auth && typeof EK.db.auth.getActiveCloudUser === 'function') {
        const active = await Promise.race([
          EK.db.auth.getActiveCloudUser(),
          new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
        ]);
        if (active && active.ok && active.authUser) return active.authUser;
      }
    } catch (e) {}
    return null;
  }

  async function initAfterHydration() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      try {
        const S = EK.store && typeof EK.store.get === 'function' ? EK.store.get() : null;
        const sess = EK.db && typeof EK.db.getSession === 'function' ? EK.db.getSession() : null;
        const uid = String((S && S.user && S.user.id) || (sess && sess.user && sess.user.id) || '').trim();

        currentUid = uid;
        if (!uid) {
          autoSkipped = true;
          ready = true;
          notify();
          return;
        }

        // 1. Muat user_metadata dari Supabase Auth (tahan render sampai selesai -> anti-flicker)
        const authUser = await resolveAuthUserSafe();
        const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
          ? authUser.user_metadata
          : {};

        // 2. Cek Portal Guru -> auto-skip penuh onboarding Siswa, lalu jalankan onboarding khusus Pendidik
        const roleNow = (S && S.user && S.user.role) || (sess && sess.user && sess.user.role) || meta.role || 'student';
        if (roleNow === 'teacher' || meta.role === 'teacher') {
          isTeacher = true;
          autoSkipped = true;
          ready = true;
          await initTeacherOnboarding(uid, authUser);
          return;
        }

        const hasCloudOb = Boolean(meta.ekopuncak_onboarding && typeof meta.ekopuncak_onboarding === 'object');
        const cloudOb = hasCloudOb ? normalizeState(meta.ekopuncak_onboarding) : null;
        const localOb = readLocalCache(uid);

        if (cloudOb) {
          lastCloudSig = canonicalJson(cloudOb);
        }

        // 3. Cek Auto-Skip akun siswa lama (XP > 0 dan belum punya state ekopuncak_onboarding aktif)
        const totalXp = getTotalUserXp(S, sess);
        if (totalXp > 0 && !cloudOb && !localOb) {
          autoSkipped = true;
          ready = true;
          notify();
          return;
        }

        // 4. Gabungkan state cloud & cache lokal secara aman (cloud authoritative untuk flag toggle, OR untuk progres misi)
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

        // 5. Kontinuitas Kuis Demo Landing Page (localStorage < 24 jam)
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

        // 6. Deteksi pasif misi yang sudah tuntas di store/local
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

        // 7. Khusus Setup Card 1 layar: bila profil siswa sudah punya pilihan kelas (10/11/12) sejak registrasi,
        // lewati pertanyaan pilih kelas dan tandai onboarding_done: true
        if (!merged.onboarding_done) {
          const regGrade = extractExplicitRegistrationGrade(authUser, sess);
          if (regGrade) {
            merged.onboarding_done = true;
            merged.grade_level = regGrade;
            shouldPersist = true;
          }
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

        // Terapkan filter kelas default jika tersimpan di state onboarding
        if (
          state.grade_level &&
          EK.store &&
          typeof EK.store.userGrade === 'function' &&
          EK.store.userGrade() !== state.grade_level &&
          typeof EK.store.setGrade === 'function'
        ) {
          EK.store.setGrade(state.grade_level, { fromSettings: true });
        }

        preloadOnboardingAssets();
        ready = true;
        notify();

        // Tampilkan Setup Card 1 layar tepat saat pertama kali siswa baru masuk app.html (bila belum onboarding_done).
        // Bila ada tur aktif di sessionStorage tab ini, lanjutkan mulus; bila siswa baru sudah punya kelas, langsung mulai Tahap 1 di Beranda!
        if (!isTeacher) {
          const resumed = readSpotlightSession(uid);
          if (resumed && (resumed.force || (!autoSkipped && !state.spotlight_done))) {
            const expectedStep = SPOTLIGHT_STEPS[resumed.stepIdx];
            if (expectedStep && expectedStep.route === getCurrentRouteKey()) {
              setTimeout(() => startSpotlightTour({ force: resumed.force, stepIdx: resumed.stepIdx }), 220);
            } else {
              clearSpotlightSession();
            }
          } else if (!autoSkipped) {
            if (!state.onboarding_done) {
              openSetupCard();
            } else if (!state.spotlight_done && isOnDashboardRoute()) {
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
    renderMissionCard,
    openSetupCard,
    openGuideModal,
    startSpotlightTour,
    closeSpotlightTour,
    onRouteRendered,
    isSpotlightActive: () => Boolean(spotlightRuntime),
    getSpotlightStepId: () => (spotlightRuntime && SPOTLIGHT_STEPS[spotlightRuntime.stepIdx] ? SPOTLIGHT_STEPS[spotlightRuntime.stepIdx].id : null),
    completeMission,
    focusClassCodeInput,
    subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
})();
