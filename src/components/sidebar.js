// Collapsible Sidebar Component (src/components/sidebar.js)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const SIDEBAR_STORAGE_KEY = 'ekopuncak_sidebar_collapsed';

  const ROUTE_TOOLTIP_KEYS = {
    dashboard: 'nav.dashboard',
    learning: 'nav.learning',
    mountain: 'nav.mountain',
    'question-bank': 'nav.questionBank',
    tutor: 'nav.tutor',
    soluna: 'nav.soluna',
    room: 'nav.room',
    leaderboard: 'nav.leaderboard',
    settings: 'nav.settings',
    'teacher-dashboard': 'nav.teacherDash',
    'teacher-classes': 'nav.teacherClasses',
    'teacher-assignments': 'nav.teacherAssignments',
    'teacher-tutor': 'nav.teacherTutor',
    'teacher-grades': 'nav.teacherGrades',
    'teacher-announcements': 'nav.teacherAnnouncements',
    'teacher-profile': 'nav.teacherProfile',
  };

  const ROUTE_DESCRIPTION_KEYS = {
    soluna: 'nav.solunaDesc',
    room: 'nav.roomDesc',
  };

  const sidebar = {
    STORAGE_KEY: SIDEBAR_STORAGE_KEY,

    isCollapsed() {
      try {
        const raw = localStorage.getItem(SIDEBAR_STORAGE_KEY);
        return raw === '1' || raw === 'true';
      } catch (e) {
        return false;
      }
    },

    applyCollapsedState(collapsed) {
      const isCol = Boolean(collapsed);
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      try {
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.setAttribute('data-sidebar-collapsed', isCol ? 'true' : 'false');
        }
      } catch (e) {}

      const appEl = u.$('#app');
      const sbEl = u.$('#sidebar');
      if (appEl && appEl.classList) appEl.classList.toggle('sidebar-collapsed', isCol);
      if (sbEl) {
        if (sbEl.classList) sbEl.classList.toggle('collapsed', isCol);
        sbEl.setAttribute('data-collapsed', isCol ? 'true' : 'false');
      }

      const toggleBtn = u.$('#sidebarToggleBtn');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', isCol ? 'false' : 'true');
        toggleBtn.setAttribute('title', isCol ? t('sidebar.open') : t('sidebar.close'));
      }
      const openBtn = u.$('#sidebarOpen');
      if (openBtn) {
        openBtn.setAttribute('aria-expanded', isCol ? 'false' : 'true');
        openBtn.setAttribute('title', t('sidebar.open'));
      }
      if (!isCol) {
        this.hideFloatingTooltip();
      }
      this.syncTooltips(t);
    },

    setCollapsed(collapsed, { persist = true } = {}) {
      const isCol = Boolean(collapsed);
      if (persist) {
        try {
          localStorage.setItem(SIDEBAR_STORAGE_KEY, isCol ? '1' : '0');
        } catch (e) {}
      }
      this.applyCollapsedState(isCol);
      return isCol;
    },

    toggleDesktop() {
      return this.setCollapsed(!this.isCollapsed());
    },

    toggle() {
      const isMobileViewport = typeof window !== 'undefined' && Number(window.innerWidth) > 0 && window.innerWidth <= 1024;
      if (isMobileViewport) {
        const sb = u.$('#sidebar');
        if (sb && sb.classList && sb.classList.contains('open')) {
          this.closeMobile();
          return false;
        }
        this.openMobile();
        return true;
      }
      return this.toggleDesktop();
    },

    ensureToggleButton() {
      const sb = u.$('#sidebar');
      if (!sb || u.$('#sidebarToggleBtn', sb)) return;
      const head = u.$('.sidebar-head', sb) || sb;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'sidebarToggleBtn';
      btn.className = 'icon-btn sb-toggle-btn';
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      btn.setAttribute('data-sidebar-toggle', 'true');
      btn.setAttribute('aria-label', t('sidebar.close'));
      btn.setAttribute('title', t('sidebar.close'));
      btn.innerHTML = '<i data-lucide="panel-left-close" class="ic-collapse"></i><i data-lucide="panel-left-open" class="ic-expand"></i>';
      const closeBtn = u.$('#sidebarClose', head);
      if (closeBtn && head.insertBefore) {
        head.insertBefore(btn, closeBtn);
      } else if (head.appendChild) {
        head.appendChild(btn);
      }
    },

    syncTooltips(t = (k) => (EK.t ? EK.t(k) : k)) {
      u.$$('#nav .nav-link').forEach((link) => {
        const route = link.getAttribute('data-route') || (link.dataset && link.dataset.route) || '';
        const i18nKey = ROUTE_TOOLTIP_KEYS[route];
        const descKey = ROUTE_DESCRIPTION_KEYS[route];
        const textSpan = u.$('.nav-text', link) || u.$('[data-i18n]', link);
        const label = (i18nKey && t(i18nKey)) || (textSpan && textSpan.textContent && textSpan.textContent.trim()) || link.getAttribute('data-tooltip') || route;
        const rawDesc = descKey ? t(descKey) : '';
        const desc = rawDesc && rawDesc !== descKey ? rawDesc : '';
        if (label) {
          link.setAttribute('data-tooltip', desc ? `${label} — ${desc}` : label);
          link.setAttribute('aria-label', desc ? `${label}: ${desc}` : label);
          if (desc) {
            link.setAttribute('title', desc);
          }
        }
      });
    },

    showFloatingTooltip(targetEl) {
      if (!targetEl || !this.isCollapsed()) return;
      if (typeof window !== 'undefined' && Number(window.innerWidth) > 0 && window.innerWidth <= 1024) return;
      const label = targetEl.getAttribute('data-tooltip') || targetEl.getAttribute('title') || '';
      if (!label || typeof document === 'undefined' || !document.body) return;
      let tipEl = u.$('#sidebarFloatingTooltip');
      if (!tipEl) {
        tipEl = document.createElement('div');
        tipEl.id = 'sidebarFloatingTooltip';
        tipEl.className = 'sb-floating-tooltip';
        tipEl.setAttribute('role', 'tooltip');
        tipEl.setAttribute('data-no-translate', 'true');
        document.body.appendChild(tipEl);
      }
      tipEl.textContent = label;
      tipEl.classList.add('visible');
      if (typeof targetEl.getBoundingClientRect === 'function') {
        const rect = targetEl.getBoundingClientRect();
        const top = Math.max(12, Math.round(rect.top + rect.height / 2));
        const left = Math.round((rect.right || 76) + 12);
        tipEl.style.top = `${top}px`;
        tipEl.style.left = `${left}px`;
      }
    },

    hideFloatingTooltip() {
      const tipEl = u.$('#sidebarFloatingTooltip');
      if (tipEl && tipEl.classList) {
        tipEl.classList.remove('visible');
      }
    },

    render() {
      const store = EK.store;
      if (!store) return;
      const S = store.get();
      const isTeacher = Boolean(S.user && S.user.role === 'teacher');
      const myGrade = typeof store.userGrade === 'function' ? store.userGrade() : (Number(S.user.kelas || S.grade) || 11);
      const lv = store.level();

      this.ensureToggleButton();

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const sbEl = u.$('#sidebar');
      if (sbEl && sbEl.classList) sbEl.classList.toggle('is-teacher-portal', isTeacher);
      const brandLink = u.$('#sidebarBrandLink');
      if (brandLink) brandLink.setAttribute('href', isTeacher ? '#teacher-dashboard' : '#dashboard');
      const brandSub = u.$('#sidebar .brand-sub');
      if (brandSub) {
        brandSub.innerHTML = isTeacher
          ? `<span class="sb-teacher-badge">${u.esc(t('common.teacherPortal'))}</span>`
          : `${u.esc(t('common.econSma'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}`;
      }

      // Navigasi Khusus Portal Guru vs Siswa (Siswa tetap asli dari app.html)
      const navEl = u.$('#nav');
      const bottomNavEl = u.$('#bottomNav');
      if (navEl && isTeacher && navEl.dataset.portalMode !== 'teacher') {
        navEl.dataset.portalMode = 'teacher';
        navEl.innerHTML = `
          <div class="nav-label" data-i18n="nav.teacherPortal">${u.esc(t('nav.teacherPortal'))}</div>
          <a href="#teacher-dashboard" data-route="teacher-dashboard" data-tooltip="${u.esc(t('nav.teacherDash'))}" class="nav-link t-green"><span class="nav-ic"><i data-lucide="layout-dashboard"></i></span><span class="nav-text" data-i18n="nav.teacherDash">${u.esc(t('nav.teacherDash'))}</span></a>
          <a href="#teacher-classes" data-route="teacher-classes" data-tooltip="${u.esc(t('nav.teacherClasses'))}" class="nav-link t-sky"><span class="nav-ic"><i data-lucide="school"></i></span><span class="nav-text" data-i18n="nav.teacherClasses">${u.esc(t('nav.teacherClasses'))}</span></a>
          <a href="#teacher-assignments" data-route="teacher-assignments" data-tooltip="${u.esc(t('nav.teacherAssignments'))}" class="nav-link t-indigo"><span class="nav-ic"><i data-lucide="clipboard-list"></i></span><span class="nav-text" data-i18n="nav.teacherAssignments">${u.esc(t('nav.teacherAssignments'))}</span></a>
          <a href="#teacher-tutor" data-route="teacher-tutor" data-tooltip="${u.esc(t('nav.teacherTutor'))}" class="nav-link t-green"><span class="nav-ic"><i data-lucide="sparkles"></i></span><span class="nav-text" data-i18n="nav.teacherTutor">${u.esc(t('nav.teacherTutor'))}</span></a>
          <a href="#teacher-grades" data-route="teacher-grades" data-tooltip="${u.esc(t('nav.teacherGrades'))}" class="nav-link t-gold"><span class="nav-ic"><i data-lucide="file-spreadsheet"></i></span><span class="nav-text" data-i18n="nav.teacherGrades">${u.esc(t('nav.teacherGrades'))}</span></a>
          <a href="#teacher-announcements" data-route="teacher-announcements" data-tooltip="${u.esc(t('nav.teacherAnnouncements'))}" class="nav-link t-violet"><span class="nav-ic"><i data-lucide="megaphone"></i></span><span class="nav-text" data-i18n="nav.teacherAnnouncements">${u.esc(t('nav.teacherAnnouncements'))}</span></a>
          <div class="nav-label" data-i18n="nav.teacherAccount">${u.esc(t('nav.teacherAccount'))}</div>
          <a href="#teacher-profile" data-route="teacher-profile" data-tooltip="${u.esc(t('nav.teacherProfile'))}" class="nav-link t-green"><span class="nav-ic"><i data-lucide="user-cog"></i></span><span class="nav-text" data-i18n="nav.teacherProfile">${u.esc(t('nav.teacherProfile'))}</span></a>
        `;
        const curHash = (location.hash || '#teacher-dashboard').replace('#', '');
        this.setActive(curHash || 'teacher-dashboard');
      }
      if (bottomNavEl && isTeacher && bottomNavEl.dataset.portalMode !== 'teacher') {
        bottomNavEl.dataset.portalMode = 'teacher';
        bottomNavEl.innerHTML = `
          <a href="#teacher-dashboard" data-route="teacher-dashboard" class="t-green"><i data-lucide="layout-dashboard"></i><span data-i18n="nav.teacherDashShort">${u.esc(t('nav.teacherDashShort'))}</span></a>
          <a href="#teacher-classes" data-route="teacher-classes" class="t-sky"><i data-lucide="school"></i><span data-i18n="nav.teacherClassesShort">${u.esc(t('nav.teacherClassesShort'))}</span></a>
          <a href="#teacher-assignments" data-route="teacher-assignments" class="t-indigo"><i data-lucide="clipboard-list"></i><span data-i18n="nav.teacherTasksShort">${u.esc(t('nav.teacherTasksShort'))}</span></a>
          <a href="#teacher-tutor" data-route="teacher-tutor" class="t-green"><i data-lucide="sparkles"></i><span data-i18n="nav.teacherTutorShort">${u.esc(t('nav.teacherTutorShort'))}</span></a>
          <a href="#teacher-grades" data-route="teacher-grades" class="t-gold"><i data-lucide="file-spreadsheet"></i><span data-i18n="nav.teacherGradesShort">${u.esc(t('nav.teacherGradesShort'))}</span></a>
        `;
      }

      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(u.$('#sidebar'));
        EK.i18n.applyDom(u.$('#bottomNav'));
      }

      this.applyCollapsedState(this.isCollapsed());

      const sbUser = u.$('#sidebarUser');
      if (sbUser && isTeacher) {
        const ts = EK.teacherService;
        const idShort = S.user.nip
          ? `NIP ${ts && ts.formatNip ? ts.formatNip(S.user.nip) : S.user.nip}`
          : S.user.nuptk
            ? `NUPTK ${ts && ts.formatNuptk ? ts.formatNuptk(S.user.nuptk) : S.user.nuptk}`
            : (S.user.schoolName || S.user.school || 'Pendidik Ekonomi');
        sbUser.innerHTML = `
          <div class="sb-profile" id="sbProfileCard" role="button" tabindex="0" data-tooltip="${u.esc(S.user.name || t('common.teacher'))}" title="${u.esc(t('nav.teacherProfile'))}">
            <div class="sb-profile-top flex items-center gap-3">
              <button type="button" class="sb-avatar-btn" data-open-teacher-avatar title="${u.esc(t('avatar.studioTitle'))}">
                ${EK.teacherAvatar ? EK.teacherAvatar.render(S.user, 42, { showBadge: true }) : u.renderUserAvatar(S.user, 42)}
              </button>
              <div class="sb-profile-meta min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink truncate" data-no-translate="true">${u.esc(S.user.name || 'Guru Ekonomi')}</div>
                <div class="t-xs fw-7 c-muted truncate" data-no-translate="true">${u.esc(idShort)}</div>
              </div>
              <span class="icon-btn sb-profile-gear" style="width:32px;height:32px;pointer-events:none" aria-hidden="true">
                <i data-lucide="settings" class="ic-sm"></i>
              </span>
            </div>
          </div>`;

        u.$('[data-open-teacher-avatar]', sbUser)?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (EK.teacherAvatar) EK.teacherAvatar.openModal({ user: S.user });
        });
        u.$('#sbProfileCard', sbUser)?.addEventListener('click', () => {
          this.closeMobile();
          location.hash = '#teacher-profile';
        });
        u.icons();
        return;
      }

      if (sbUser) {
        const rankLabel = EK.i18n && EK.i18n.localizeRankTitle ? EK.i18n.localizeRankTitle(lv.level, lv.title) : lv.title;
        const isMaxLv = Boolean(lv.isMaxLevel) || Number(lv.level) >= 100;
        const lvPct = isMaxLv ? 100 : Math.min(100, Math.max(0, Number(lv.pct) || 0));
        const lvRightText = isMaxLv ? 'MAX · 100%' : `${u.num(lv.cur, 0)}/${u.num(lv.need, 0)} XP`;
        const profileTip = `${S.user.name} · ${t('settings.item.profile')}`;
        sbUser.innerHTML = `
          <div class="sb-profile" id="sbProfileCard" role="button" tabindex="0" data-tooltip="${u.escapeHtml(profileTip)}" title="${u.escapeHtml(t('settings.item.profile'))}">
            <div class="sb-profile-top flex items-center gap-3">
              <button type="button" class="sb-avatar-btn" data-open-avatar-studio title="${u.escapeHtml(t('avatar.studioTitle'))}">
                ${u.renderUserAvatar(S.user, 42)}
                <span class="sb-avatar-edit-dot" aria-hidden="true"><i data-lucide="pencil" style="width:10px;height:10px"></i></span>
              </button>
              <div class="sb-profile-meta min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink truncate" data-no-translate="true">${u.escapeHtml(S.user.name)}</div>
                <div class="t-xs fw-7 c-muted truncate"><span data-no-translate="true">${u.escapeHtml(S.user.school || 'SMA Indonesia')}</span> · <span>${u.escapeHtml(t('common.gradeLabel', { grade: S.user.kelas || S.grade }))}</span></div>
                <div class="ekm-sb-badge-row" data-sb-monetization-badge hidden></div>
              </div>
              <span class="icon-btn sb-profile-gear" style="width:32px;height:32px;pointer-events:none" aria-hidden="true">
                <i data-lucide="settings" class="ic-sm"></i>
              </span>
            </div>
            <div class="sb-profile-prog mt-3">
              <div class="flex justify-between items-center gap-2 flex-wrap t-xs fw-8 c-muted mb-1">
                <span class="min-w-0"><span data-no-translate="true" dir="ltr">Lv.${lv.level}${isMaxLv ? ' (MAX)' : ''}</span> · <span>${u.escapeHtml(rankLabel)}</span></span>
                <span class="c-gold tabular shrink-0" data-no-translate="true" dir="ltr">${u.escapeHtml(lvRightText)}</span>
              </div>
              <div class="prog xs gold"><span style="width:${lvPct}%"></span></div>
            </div>
          </div>`;

        const avBtn = u.$('[data-open-avatar-studio]', sbUser);
        const sbBadgeSlot = u.$('[data-sb-monetization-badge]', sbUser);
        if (sbBadgeSlot && EK.monetization && EK.monetizationUi) {
          const st = EK.monetization.getStatus();
          const badgeNode = st ? EK.monetizationUi.renderTierBadgeNode(st, { compact: true }) : null;
          if (badgeNode) {
            sbBadgeSlot.textContent = '';
            sbBadgeSlot.appendChild(badgeNode);
            sbBadgeSlot.hidden = false;
          } else {
            sbBadgeSlot.hidden = true;
          }
        }
        if (avBtn) {
          avBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function') {
              EK.avatarStudio.openModal();
            } else {
              location.hash = '#settings';
            }
          });
        }

        const card = u.$('#sbProfileCard');
        if (card) {
          card.addEventListener('click', () => {
            this.closeMobile();
            location.hash = '#settings';
          });
          card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              this.closeMobile();
              location.hash = '#settings';
            }
          });
          card.addEventListener('mouseenter', () => this.showFloatingTooltip(card));
          card.addEventListener('mouseleave', () => this.hideFloatingTooltip());
        }
      }

      u.icons();
    },

    setActive(routeKey) {
      u.$$('#nav .nav-link').forEach((a) => {
        const isNavMatch = a.dataset.route === routeKey;
        a.classList.toggle('active', isNavMatch);
        if (isNavMatch) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      u.$$('#bottomNav a').forEach((a) => {
        const isMatch = a.dataset.route === routeKey;
        a.classList.toggle('active', isMatch);
        if (isMatch) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    },

    openMobile() {
      u.$('#sidebar')?.classList.add('open');
      u.$('#sidebarBackdrop')?.classList.remove('hidden');
    },

    closeMobile() {
      u.$('#sidebar')?.classList.remove('open');
      u.$('#sidebarBackdrop')?.classList.add('hidden');
      this.hideFloatingTooltip();
    },

    bindEvents() {
      this.ensureToggleButton();
      this.applyCollapsedState(this.isCollapsed());

      const brandLink = u.$('#sidebarBrandLink') || u.$('#sidebar .brand');
      if (brandLink && !brandLink.dataset.boundDashboard) {
        brandLink.dataset.boundDashboard = '1';
        brandLink.setAttribute('href', '#dashboard');
        brandLink.addEventListener('click', (e) => {
          if (e.target && e.target.closest && (e.target.closest('#sidebarClose') || e.target.closest('#sidebarToggleBtn'))) return;
          e.preventDefault();
          this.closeMobile();
          const curIsTeacher = Boolean(EK.store && EK.store.get()?.user?.role === 'teacher');
          const homeRoute = curIsTeacher ? 'teacher-dashboard' : 'dashboard';
          if (typeof EK.navigateTo === 'function') {
            EK.navigateTo(homeRoute);
          } else {
            location.hash = `#${homeRoute}`;
          }
          try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) {}
        });
      }

      const toggleBtn = u.$('#sidebarToggleBtn');
      if (toggleBtn && !toggleBtn.dataset.boundToggle) {
        toggleBtn.dataset.boundToggle = '1';
        toggleBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const sb = u.$('#sidebar');
          if (sb && sb.classList && sb.classList.contains('open')) {
            this.closeMobile();
            return;
          }
          this.toggleDesktop();
        });
      }

      const openBtn = u.$('#sidebarOpen');
      if (openBtn && !openBtn.dataset.boundOpen) {
        openBtn.dataset.boundOpen = '1';
        openBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const isMobileViewport = typeof window !== 'undefined' && Number(window.innerWidth) > 0 && window.innerWidth <= 1024;
          if (isMobileViewport) {
            const sb = u.$('#sidebar');
            if (sb && sb.classList && sb.classList.contains('open')) {
              this.closeMobile();
            } else {
              this.openMobile();
            }
            return;
          }
          if (this.isCollapsed()) {
            this.setCollapsed(false);
          } else {
            this.openMobile();
          }
        });
      }

      const closeBtn = u.$('#sidebarClose');
      if (closeBtn && !closeBtn.dataset.boundClose) {
        closeBtn.dataset.boundClose = '1';
        closeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.closeMobile();
        });
      }

      const backdropEl = u.$('#sidebarBackdrop');
      if (backdropEl && !backdropEl.dataset.boundBackdrop) {
        backdropEl.dataset.boundBackdrop = '1';
        backdropEl.addEventListener('click', () => this.closeMobile());
      }

      if (typeof document !== 'undefined' && !document.documentElement.dataset.boundSidebarEsc) {
        document.documentElement.dataset.boundSidebarEsc = '1';
        document.addEventListener('keydown', (ev) => {
          if (ev.key === 'Escape') {
            const sb = u.$('#sidebar');
            if (sb && sb.classList && sb.classList.contains('open')) {
              this.closeMobile();
            }
          }
        });
      }

      /* Klik menu di Sidebar: otomatis tutup Slide-Over Drawer pada Tablet/Mobile & pasang Hover Tooltip */
      u.$$('#nav .nav-link').forEach((link) => {
        if (!link.dataset.boundSidebarLink) {
          link.dataset.boundSidebarLink = '1';
          link.addEventListener('click', () => {
            this.closeMobile();
          });
          link.addEventListener('mouseenter', () => this.showFloatingTooltip(link));
          link.addEventListener('mouseleave', () => this.hideFloatingTooltip());
          link.addEventListener('focus', () => this.showFloatingTooltip(link));
          link.addEventListener('blur', () => this.hideFloatingTooltip());
        }
      });
    },
  };

  EK.sidebar = sidebar;
})();
