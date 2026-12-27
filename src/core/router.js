// SPA Hash Router, Shell Header & Sidebar Controller
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;
  const store = EK.store;

  const ROUTES = {
    dashboard: {
      title: 'Dashboard Akademik & Misi Pendaki',
      crumb: 'Beranda · Analitik Kemajuan & Target Harian',
      render: (el) => EK.views.dashboard(el),
    },
    learning: {
      title: 'Belajar & Materi',
      crumb: 'Kurikulum Ekonomi SMA & Buku Paket Resmi Kemendikbudristek',
      render: (el) => EK.views.learning(el),
    },
    mountain: {
      title: 'Naik Gunung — Peta Checkpoint Ekonomi',
      crumb: 'Jalur Level Pendakian · Kuis Tryout 5 Opsi (A–E)',
      render: (el) => EK.views.mountain(el),
    },
    'question-bank': {
      title: 'Bank Soal HOTS & TKA Ekonomi',
      crumb: 'Drilling Sub-Bab Ber-Kode · Simulasi Tryout Timer · Rekap Kelemahan',
      render: (el) => EK.views.questionBank(el),
    },
    tutor: {
      title: 'EkoTutor AI — Pembimbing Pribadi',
      crumb: 'Tanya Konsep, Rumus & Pengecek Hitungan Otomatis',
      render: (el) => EK.views.tutor(el),
    },
    room: {
      title: 'Study Room Kolaboratif',
      crumb: 'Belajar Bareng, Quiz Battle & Fokus Pomodoro',
      render: (el) => EK.views.studyroom(el),
    },
    leaderboard: {
      title: 'Tantangan & Papan Peringkat Nasional',
      crumb: 'Liga Ekonomi · Misi Harian · Rekor Waktu Puncak',
      render: (el) => EK.views.leaderboard(el),
    },
    settings: {
      title: 'Pengaturan, Kalibrasi Belajar & Manajemen Akun',
      crumb: 'Profil Pendaki · Target Harian · Preferensi Belajar · Keamanan Data',
      render: (el) => EK.views.settings(el),
    },
    'teacher-dashboard': {
      title: 'Dasbor & Analitik Kelas — Portal Guru',
      crumb: 'Portal Guru · KPI Kelas, Peta Kelemahan Bab & Aktivitas Siswa',
      teacherOnly: true,
      render: (el) => EK.views.teacherDashboard(el),
    },
    'teacher-classes': {
      title: 'Kelola Kelas & Rombel — Portal Guru',
      crumb: 'Portal Guru · Kode Gabung 6 Digit & Progres Siswa per Kelas',
      teacherOnly: true,
      render: (el) => EK.views.teacherClasses(el),
    },
    'teacher-assignments': {
      title: 'Buat Tugas & Ujian Kuis — Portal Guru',
      crumb: 'Portal Guru · Bank Soal HOTS & Soal Mandiri Guru (KKTP)',
      teacherOnly: true,
      render: (el) => EK.views.teacherAssignments(el),
    },
    'teacher-tutor': {
      title: 'EkoTutor AI — Asisten Pendidik',
      crumb: 'Portal Guru · Kisi-Kisi HOTS, Modul Ajar, Rubrik & Analisis Kelas',
      teacherOnly: true,
      render: (el) => EK.views.tutor(el, { portalRole: 'teacher' }),
    },
    'teacher-grades': {
      title: 'Rekap & Ekspor Nilai — Portal Guru',
      crumb: 'Portal Guru · Matriks Ketuntasan KKTP & Ekspor CSV Excel',
      teacherOnly: true,
      render: (el) => EK.views.teacherGrades(el),
    },
    'teacher-announcements': {
      title: 'Materi & Pengumuman Kelas — Portal Guru',
      crumb: 'Portal Guru · Informasi Kelas & Lampiran PDF / LKS',
      teacherOnly: true,
      render: (el) => EK.views.teacherAnnouncements(el),
    },
    'teacher-profile': {
      title: 'Profil & Pengaturan Guru — Portal Guru',
      crumb: 'Portal Guru · Pas Foto Resmi, NUPTK/NIP & Tema Aplikasi',
      teacherOnly: true,
      render: (el) => EK.views.teacherProfile(el),
    },
  };

  function isTeacherAccount() {
    const s = store && typeof store.get === 'function' ? store.get() : null;
    return Boolean(s && s.user && s.user.role === 'teacher');
  }

  let cleanupView = null;
  let lastRenderedRoute = '';
  let routeEnterTimer = null;

  function triggerRouteEnterAnimation(viewEl, isRealTransition) {
    if (!viewEl) return;
    clearTimeout(routeEnterTimer);
    viewEl.classList.remove('is-route-enter');
    if (!isRealTransition) return;
    const reduced = Boolean(
      document.documentElement.getAttribute('data-reduce-motion') === 'true' ||
      document.documentElement.getAttribute('data-reduce-motion') === '1' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
    if (reduced) return;
    void viewEl.offsetWidth;
    viewEl.classList.add('is-route-enter');
    routeEnterTimer = setTimeout(() => {
      viewEl.classList.remove('is-route-enter');
    }, 620);
  }

  function renderChrome() {
    if (EK.topbar && typeof EK.topbar.render === 'function') {
      EK.topbar.render();
    }
    if (EK.sidebar && typeof EK.sidebar.render === 'function') {
      EK.sidebar.render();
    }
  }

  function closeMobileSidebar() {
    if (EK.sidebar && typeof EK.sidebar.closeMobile === 'function') {
      EK.sidebar.closeMobile();
    } else {
      u.$('#sidebar')?.classList.remove('open');
      u.$('#sidebarBackdrop')?.classList.add('hidden');
    }
  }

  const ROUTE_I18N_MAP = {
    dashboard: ['route.dashboard.title', 'route.dashboard.crumb'],
    learning: ['route.learning.title', 'route.learning.crumb'],
    mountain: ['route.mountain.title', 'route.mountain.crumb'],
    'question-bank': ['route.questionBank.title', 'route.questionBank.crumb'],
    tutor: ['route.tutor.title', 'route.tutor.crumb'],
    room: ['route.room.title', 'route.room.crumb'],
    leaderboard: ['route.leaderboard.title', 'route.leaderboard.crumb'],
    settings: ['route.settings.title', 'route.settings.crumb'],
    'teacher-dashboard': ['route.teacherDash.title', 'route.teacherDash.crumb'],
    'teacher-classes': ['route.teacherClasses.title', 'route.teacherClasses.crumb'],
    'teacher-assignments': ['route.teacherAssignments.title', 'route.teacherAssignments.crumb'],
    'teacher-tutor': ['route.teacherTutor.title', 'route.teacherTutor.crumb'],
    'teacher-grades': ['route.teacherGrades.title', 'route.teacherGrades.crumb'],
    'teacher-announcements': ['route.teacherAnnouncements.title', 'route.teacherAnnouncements.crumb'],
    'teacher-profile': ['route.teacherProfile.title', 'route.teacherProfile.crumb'],
  };

  function getActiveStudentGrade() {
    if (store && typeof store.userGrade === 'function') return Number(store.userGrade()) || 11;
    const s = store && typeof store.get === 'function' ? store.get() : null;
    return Number(s && ((s.user && s.user.kelas) || s.grade)) || 11;
  }

  function getDynamicRouteTitle(key, gradeOverride = null) {
    const g = Number(gradeOverride != null ? gradeOverride : getActiveStudentGrade()) || 11;
    const cfg = ROUTES[key] || ROUTES.dashboard;
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    if (key === 'question-bank') {
      if (g === 12) {
        const tr12 = EK.t ? t('route.questionBank.title', { grade: 12 }) : '';
        return tr12 && tr12 !== 'route.questionBank.title' ? tr12 : 'Bank Soal HOTS & TKA Ekonomi';
      }
      const trOsn = EK.t ? t('route.questionBank.titleOsn', { grade: g }) : '';
      return trOsn && trOsn !== 'route.questionBank.titleOsn' ? trOsn : 'Bank Soal HOTS & OSN Ekonomi';
    }
    const pair = ROUTE_I18N_MAP[key];
    return pair && EK.t ? t(pair[0], { grade: g }) : cfg.title;
  }

  function syncRouteHeader(keyOverride = null) {
    const isTeacher = isTeacherAccount();
    const raw = (location.hash || (isTeacher ? '#teacher-dashboard' : '#dashboard')).replace('#', '');
    const key = keyOverride || resolveRouteKey(raw, isTeacher);
    const cfg = ROUTES[key] || ROUTES.dashboard;
    const myGrade = getActiveStudentGrade();
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const i18nPair = ROUTE_I18N_MAP[key];
    const titleEl = u.$('#pageTitle');
    const crumbEl = u.$('#pageCrumb');
    if (titleEl) titleEl.textContent = getDynamicRouteTitle(key, myGrade);
    if (crumbEl) {
      crumbEl.textContent = i18nPair && EK.t
        ? t(i18nPair[1], { grade: myGrade })
        : cfg.crumb;
    }
  }

  function resolveRouteKey(rawKey, teacherMode) {
    const clean = String(rawKey || '').replace(/^#/, '').split('?')[0].trim();
    if (teacherMode) {
      if (clean === 'soluna' || clean.startsWith('soluna/')) return 'teacher-dashboard';
      return ROUTES[clean] && ROUTES[clean].teacherOnly ? clean : 'teacher-dashboard';
    }
    return ROUTES[clean] && !ROUTES[clean].teacherOnly ? clean : 'dashboard';
  }

  function route(routeOpts = {}) {
    const isTeacher = isTeacherAccount();
    const raw = (location.hash || (isTeacher ? '#teacher-dashboard' : '#dashboard')).replace('#', '');
    const key = resolveRouteKey(raw, isTeacher);
    if (isTeacher && (raw === 'soluna' || raw.startsWith('soluna?') || raw.startsWith('soluna/'))) {
      try {
        if (window.history && typeof window.history.replaceState === 'function') {
          window.history.replaceState(null, '', '#teacher-dashboard');
        } else {
          location.hash = '#teacher-dashboard';
        }
      } catch (e) {}
    }
    const cfg = ROUTES[key];
    const isRealTransition = routeOpts && routeOpts.animate === false
      ? false
      : (key !== lastRenderedRoute);
    lastRenderedRoute = key;

    if (typeof EK._activeExamGuardCleanup === 'function') {
      try { EK._activeExamGuardCleanup(); } catch (e) { console.error(e); }
    }
    if (cleanupView) {
      try { cleanupView(); } catch (e) { console.error(e); }
      cleanupView = null;
    }
    if (EK.contentTranslator && typeof EK.contentTranslator.cancelLowPriorityQueues === 'function') {
      EK.contentTranslator.cancelLowPriorityQueues();
    }
    u.stopSpeak();

    if (EK.sidebar && typeof EK.sidebar.setActive === 'function') {
      EK.sidebar.setActive(key);
    } else {
      u.$$('#nav .nav-link, #bottomNav a').forEach((a) => {
        a.classList.toggle('active', a.dataset.route === key);
      });
    }

    syncRouteHeader(key);

    closeMobileSidebar();
    const viewEl = u.$('#view');
    if (!viewEl) return;

    // Reset DOM & tandai routeKey aktif agar callback async halaman sebelumnya tidak pernah menimpa halaman baru
    viewEl.dataset.routeKey = key;
    triggerRouteEnterAnimation(viewEl, isRealTransition);
    viewEl.innerHTML = '';

    try {
      cleanupView = cfg.render(viewEl) || null;
    } catch (err) {
      console.error('Render error:', err);
      const errHeading = EK.t ? t('error.viewLoadFailed') : 'Terjadi Kendala Memuat Tampilan';
      const reloadLabel = EK.t ? t('error.reloadHome') : 'Muat Ulang Beranda';
      viewEl.innerHTML = `
        <div class="card error-card">
          <h3 class="h-section c-ink">${u.esc(errHeading)}</h3>
          <p class="c-muted fw-6 mt-2">${u.esc(err.message || String(err))}</p>
          <button class="btn btn-primary mt-4" onclick="location.hash='#dashboard';location.reload()">${u.esc(reloadLabel)}</button>
        </div>`;
    }
    if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
      EK.i18n.applyDom(viewEl);
    }
    if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
      EK.contentTranslator.translateActiveViewDom(viewEl);
    }
    const spotlightOn = Boolean(EK.onboarding && typeof EK.onboarding.isSpotlightActive === 'function' && EK.onboarding.isSpotlightActive());
    window.scrollTo({ top: 0, behavior: spotlightOn ? 'auto' : 'smooth' });
    if (EK.onboarding && typeof EK.onboarding.onRouteRendered === 'function') {
      EK.onboarding.onRouteRendered(key);
    }
  }

  async function initApp() {
    if (initApp._done) return;
    initApp._done = true;

    /* Hanya jalankan router jika berada di halaman aplikasi utama (#view tersedia) */
    if (!u.$('#view')) return;

    if (EK.authGuard) {
      const sess = typeof EK.authGuard.ensureSessionAsync === 'function'
        ? await EK.authGuard.ensureSessionAsync()
        : (typeof EK.authGuard.ensureSession === 'function' ? EK.authGuard.ensureSession() : null);
      if (!sess) return;
      if (typeof EK.authGuard.enforceProfileOnboardingGate === 'function') {
        const gateRes = await EK.authGuard.enforceProfileOnboardingGate();
        if (!gateRes || !gateRes.ok) return;
      }
    }

    if (EK.topbar && typeof EK.topbar.init === 'function') {
      EK.topbar.init();
    }
    if (EK.sidebar && typeof EK.sidebar.bindEvents === 'function') {
      EK.sidebar.bindEvents();
    }

    renderChrome();
    store.on('change', renderChrome);
    store.on('profile', renderChrome);
    if (EK.monetization && typeof EK.monetization.subscribe === 'function') {
      EK.monetization.subscribe(() => renderChrome());
    }
    if (EK.monetization && typeof EK.monetization.refresh === 'function') {
      EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
    }
    store.on('grade', () => {
      renderChrome();
      syncRouteHeader();
    });
    window.addEventListener('eko:progress-updated', renderChrome);
    store.on('language', () => {
      renderChrome();
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') EK.i18n.applyDom();
      const raw = (location.hash || '#dashboard').replace('#', '');
      const key = ROUTES[raw] ? raw : 'dashboard';
      syncRouteHeader(key);
      /* Render ulang view aktif saat bahasa berubah (settings me-render ulang panelnya sendiri secara presisi) */
      if (key !== 'settings') {
        route({ animate: false });
      } else if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
        EK.contentTranslator.translateActiveViewDom(u.$('#view'));
      }
    });

    window.addEventListener('hashchange', route);
    if (!document.documentElement.dataset.boundTeacherSolunaGuard) {
      document.documentElement.dataset.boundTeacherSolunaGuard = '1';
      document.addEventListener(
        'click',
        (ev) => {
          if (!isTeacherAccount()) return;
          const anchor = ev.target && ev.target.closest ? ev.target.closest('a[href], [data-route="soluna"]') : null;
          if (!anchor) return;
          const href = String(anchor.getAttribute('href') || '').trim().toLowerCase();
          const dataRoute = String(anchor.getAttribute('data-route') || '').trim().toLowerCase();
          if (dataRoute === 'soluna' || href === '#soluna' || href === '/soluna' || href.startsWith('/soluna?') || href.startsWith('soluna.html')) {
            ev.preventDefault();
            ev.stopPropagation();
            navigateTo('teacher-dashboard');
          }
        },
        true
      );
    }
    route();

    /* Ping & sinkronisasi awal ke Supabase Cloud + WebSocket real-time lintas platform */
    if (EK.crossSync && typeof EK.crossSync.start === 'function') {
      EK.crossSync.start();
    }
    if (EK.authGuard && typeof EK.authGuard.syncWithCloud === 'function') {
      const beforeRole = store.get()?.user?.role || '';
      const beforeVer = store.get()?.user?.verificationStatus || store.get()?.user?.verification_status || '';
      const beforeGrade = typeof store.userGrade === 'function' ? store.userGrade() : null;
      EK.authGuard.syncWithCloud().then(() => {
        renderChrome();
        if (EK.monetization && typeof EK.monetization.refresh === 'function') {
          EK.monetization.refresh({ force: true, silent: true }).catch(() => {});
        }
        if (EK.contentTranslator && typeof EK.contentTranslator.flushPending === 'function') {
          EK.contentTranslator.flushPending();
        }
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom();
        }
        const afterRole = store.get()?.user?.role || '';
        const afterVer = store.get()?.user?.verificationStatus || store.get()?.user?.verification_status || '';
        const afterGrade = typeof store.userGrade === 'function' ? store.userGrade() : null;
        // Re-render view aktif saat role/status verifikasi/kelas berubah atau saat guru selesai hidrasi cloud
        if (
          afterRole === 'teacher' ||
          afterRole !== beforeRole ||
          afterVer !== beforeVer ||
          (beforeGrade !== null && afterGrade !== null && afterGrade !== beforeGrade)
        ) {
          route({ animate: false });
        }
        if (EK.crossSync && typeof EK.crossSync.start === 'function') {
          EK.crossSync.start();
        }
        if (EK.onboarding && typeof EK.onboarding.initAfterHydration === 'function') {
          EK.onboarding.initAfterHydration();
        }
      });
    } else if (EK.onboarding && typeof EK.onboarding.initAfterHydration === 'function') {
      EK.onboarding.initAfterHydration();
    }
  }

  function navigateTo(routeKey) {
    const isTeacher = isTeacherAccount();
    const key = resolveRouteKey(routeKey || (isTeacher ? 'teacher-dashboard' : 'dashboard'), isTeacher);
    const nextHash = `#${key}`;
    if (location.hash === nextHash) {
      route();
    } else {
      location.hash = nextHash;
    }
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {}
  }

  EK.navigateTo = navigateTo;
  window.navigateTo = navigateTo;
  EK.router = { route, navigateTo, renderChrome, resolveRouteKey, getDynamicRouteTitle, syncRouteHeader, ROUTES };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
