// Sistem Tutorial & Onboarding "Pendaki Pemula" — Zero-Schema (user_metadata + localStorage)
// Anti-Flicker, Auto-Skip (Guru & Siswa Lama XP > 0), Anti-Loop USER_UPDATED
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const LP_DEMO_KEY = 'ekopuncak_lp_hots_demo';
  const LP_DEMO_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam
  const CHAT_SESSIONS_KEY = 'ekopuncak_chat_sessions';

  const ASSETS = Object.freeze({
    wave1: 'assets/img/raka-wave-1.webp',
    wave2: 'assets/img/raka-wave-2.webp',
    checklist: 'assets/img/raka-guide-checklist.webp',
    celebrate: 'assets/img/raka-guide-celebrate.webp',
    map: 'assets/img/raka-guide-map.webp',
  });

  const MISSION_KEYS = Object.freeze(['pos1', 'materi', 'hots', 'ekotutor']);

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
  let cloudWriteChain = Promise.resolve();
  const subscribers = new Set();

  function notify() {
    subscribers.forEach((fn) => {
      try { fn(getSnapshot()); } catch (e) {}
    });
    // Perbarui slot Misi di Beranda bila sedang tampil
    const slot = document.getElementById('onboardingMissionSlot');
    if (slot) {
      renderMissionCard(slot);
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
    };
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
            sub: 'Cek Kartu Misi Pendaki Pemula di Beranda untuk mulai!',
          });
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

  // 6. MODAL PANDUAN ULANG (?) DENGAN RAKA PEMANDU PETA
  function openGuideModal() {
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
            ${
              canRestoreMissionCard
                ? `
              <button type="button" class="btn btn-white btn-sm" data-ob-restore-missions>
                <i data-lucide="list-checks" class="ic-xs"></i>
                <span>Tampilkan Kembali Kartu Misi</span>
              </button>`
                : '<span></span>'
            }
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

        // 1. Cek Portal Guru -> auto-skip penuh
        const roleNow = (S && S.user && S.user.role) || (sess && sess.user && sess.user.role) || 'student';
        if (roleNow === 'teacher') {
          isTeacher = true;
          autoSkipped = true;
          ready = true;
          notify();
          return;
        }

        // 2. Muat user_metadata dari Supabase Auth (tahan render sampai selesai -> anti-flicker)
        const authUser = await resolveAuthUserSafe();
        const meta = (authUser && authUser.user_metadata && typeof authUser.user_metadata === 'object')
          ? authUser.user_metadata
          : {};

        if (meta.role === 'teacher') {
          isTeacher = true;
          autoSkipped = true;
          ready = true;
          notify();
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

        // Tampilkan Setup Card 1 layar tepat saat pertama kali siswa baru masuk app.html (bila belum onboarding_done)
        if (!state.onboarding_done && !autoSkipped && !isTeacher) {
          openSetupCard();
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
    getSnapshot,
    initAfterHydration,
    renderMissionCard,
    openSetupCard,
    openGuideModal,
    completeMission,
    focusClassCodeInput,
    subscribe(fn) {
      if (typeof fn !== 'function') return () => {};
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
})();
