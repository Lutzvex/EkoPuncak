// Topbar Component (src/components/topbar.js)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;

  const GRADE_META = {
    10: { icon: 'book-open', badge: 'Kelas 10 · Fase E', short: 'Kelas 10', cls: 'g10', chapters: 12, videos: 40 },
    11: { icon: 'landmark', badge: 'Kelas 11 · Fase F1', short: 'Kelas 11', cls: 'g11', chapters: 10, videos: 37 },
    12: { icon: 'scale', badge: 'Kelas 12 · Fase F2', short: 'Kelas 12', cls: 'g12', chapters: 9, videos: 36 },
  };

  const topbar = {
    updateNotifBadge() {
      const badge = u.$('#topNotifBadge');
      if (!badge || !EK.notifications) return;
      const count = EK.notifications.unreadCount ? EK.notifications.unreadCount() : 0;
      badge.textContent = count > 9 ? '9+' : String(count);
      badge.classList.toggle('hidden', count <= 0);
    },

    render() {
      const store = EK.store;
      if (!store) return;
      const S = store.get();
      const isTeacher = Boolean(S.user && S.user.role === 'teacher');

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      if (isTeacher) {
        const gEl = u.$('#gradeSwitch');
        if (gEl) {
          gEl.innerHTML = `
            <span class="badge badge-emerald" style="padding:7px 14px;font-size:12.5px;font-weight:800">
              <i data-lucide="graduation-cap" class="ic-xs"></i><span>${u.esc(t('common.teacherPortal'))}</span>
            </span>`;
        }
        const mGradeWrap = u.$('#mobileGradeWrap');
        if (mGradeWrap) {
          mGradeWrap.innerHTML = `<span class="mobile-grade-pill mobile-grade-locked" style="background:#ECFDF5;color:#047857;border-color:#A7F3D0">${u.esc(t('common.teacher'))}</span>`;
        }
        const topStats = u.$('#topStats');
        if (topStats) {
          topStats.innerHTML = `
            <span class="badge badge-outline hide-mobile" data-no-translate="true" style="max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
              ${u.esc(S.user.schoolName || S.user.school || 'SMA Indonesia')}
            </span>
            <button type="button" id="topGuideBtn" class="icon-btn ob-guide-top-btn" title="${u.esc(t('guide.teacherTitle'))}" aria-label="${u.esc(t('guide.teacherTitle'))}">
              <i data-lucide="help-circle" class="ic-sm"></i>
            </button>
            <button type="button" id="topTeacherSettingsBtn" class="icon-btn hide-mobile" title="${u.esc(t('nav.teacherProfile'))}">
              <i data-lucide="settings" class="ic-sm"></i>
            </button>
            <button type="button" id="topTeacherAvatarBtn" class="sb-avatar-btn" title="${u.esc(t('nav.teacherProfile'))}">
              ${EK.teacherAvatar ? EK.teacherAvatar.render(S.user, 38, { showBadge: true }) : u.renderUserAvatar(S.user, 38)}
            </button>`;
          u.$('#topGuideBtn')?.addEventListener('click', () => {
            if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
              EK.onboarding.openGuideModal();
            }
          });
          u.$('#topTeacherSettingsBtn')?.addEventListener('click', () => {
            location.hash = '#teacher-profile';
          });
          u.$('#topTeacherAvatarBtn')?.addEventListener('click', () => {
            if (EK.teacherAvatar) EK.teacherAvatar.openModal({ user: S.user });
          });
        }
        u.icons();
        return;
      }

      const myGrade = typeof store.userGrade === 'function' ? store.userGrade() : (Number(S.user.kelas || S.grade) || 11);
      const gm = GRADE_META[myGrade] || GRADE_META[11];
      const gradePhase = EK.i18n && typeof EK.i18n.localizePhase === 'function'
        ? EK.i18n.localizePhase(myGrade)
        : (myGrade === 10 ? t('common.phaseE') : myGrade === 11 ? t('common.phaseF1') : t('common.phaseF2'));
      const gradeFullBadge = `${t('common.gradeLabel', { grade: myGrade })} · ${gradePhase}`;
      const gradeShortBadge = t('common.gradeLabel', { grade: myGrade });
      const gradeCompactBadge = t('common.gradeShort', { grade: myGrade });

      /* Badge Identitas Kelas Aktif Non-Switchable di Topbar Desktop */
      const gEl = u.$('#gradeSwitch');
      if (gEl) {
        gEl.innerHTML = `
          <span id="desktopGradeBadge" class="badge badge-solid ${gm.cls}" style="padding:7px 14px;font-size:13px" title="${u.esc(t('settings.item.grade'))}">
            <i data-lucide="${gm.icon}" class="ic-xs"></i><span>${u.esc(gradeFullBadge)}</span>
          </span>`;
      }

      /* Badge Identitas Kelas Ringkas Non-Switchable untuk Mobile Topbar (< 768px) */
      const mGradeWrap = u.$('#mobileGradeWrap');
      if (mGradeWrap) {
        mGradeWrap.innerHTML = `
          <span id="mobileGradeBadge" class="mobile-grade-pill mobile-grade-locked ${gm.cls}" title="${u.esc(gradeShortBadge)}">
            <i data-lucide="${gm.icon}" class="ic-xs"></i>
            <span class="mobile-grade-full">${u.esc(gradeShortBadge)}</span>
            <span class="mobile-grade-compact" aria-hidden="true">${u.esc(gradeCompactBadge)}</span>
          </span>`;
      }

      /* Quick Action Sheet saat Avatar diklik di HP (< 768px) */
      const openMobileProfileSheet = () => {
        if (!EK.u || !EK.u.modal) {
          location.hash = '#settings';
          return;
        }
        const m = EK.u.modal({
          size: 'sm',
          html: `
            <div class="modal-head">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                ${u.renderUserAvatar(S.user, 42)}
                <div class="min-w-0">
                  <h3 class="h-card c-ink truncate" data-no-translate="true">${u.esc(S.user.name || t('common.climber'))}</h3>
                  <div class="t-xs fw-7 c-muted truncate"><span data-no-translate="true">${u.esc(S.user.school || 'SMA Indonesia')}</span> · <span>${u.esc(gradeFullBadge)}</span></div>
                </div>
              </div>
              <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
            </div>
            <div class="modal-body stack-3">
              <div data-mobile-sheet-tier-slot></div>
              <button type="button" data-mob-act="avatar" class="btn btn-indigo w-full" style="justify-content:flex-start">
                <i data-lucide="palette"></i><span>${u.esc(t('avatar.studioTitle'))}</span>
              </button>
              <button type="button" data-mob-act="settings" class="btn btn-primary w-full" style="justify-content:flex-start">
                <i data-lucide="settings"></i><span>${u.esc(t('settings.item.profile'))}</span>
              </button>
              <button type="button" data-mob-act="learning" class="btn btn-sky w-full" style="justify-content:flex-start">
                <i data-lucide="book-open"></i><span>${u.esc(t('nav.learning'))} · ${u.esc(gradeShortBadge)}</span>
              </button>
              <button type="button" data-mob-act="room" class="btn btn-white w-full" style="justify-content:flex-start">
                <i data-lucide="users"></i><span>${u.esc(t('nav.room'))}</span>
              </button>
              <button type="button" data-mob-act="leaderboard" class="btn btn-white w-full" style="justify-content:flex-start">
                <i data-lucide="trophy"></i><span>${u.esc(t('nav.leaderboard'))}</span>
              </button>
              <button type="button" data-mob-act="guide" class="btn btn-white w-full" style="justify-content:flex-start">
                <i data-lucide="help-circle"></i><span>${u.esc(t('guide.btnTitle'))}</span>
              </button>
            </div>`,
        });

        const mobTierSlot = u.$('[data-mobile-sheet-tier-slot]', m.el);
        if (mobTierSlot && EK.monetizationUi && typeof EK.monetizationUi.renderMobileSheetTierInto === 'function') {
          EK.monetizationUi.renderMobileSheetTierInto(mobTierSlot, () => m.close());
        }

        u.$$('[data-mob-act]', m.el).forEach((btn) => {
          btn.addEventListener('click', () => {
            const act = btn.dataset.mobAct;
            m.close();
            if (act === 'avatar') {
              if (EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function') {
                EK.avatarStudio.openModal();
              } else {
                location.hash = '#settings';
              }
            } else if (act === 'guide') {
              if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
                EK.onboarding.openGuideModal();
              }
            } else {
              location.hash = '#' + act;
            }
          });
        });
      };

      /* Indikator Statistik Atas: Streak, XP, Lonceng Pusat Notifikasi & Avatar/Pengaturan */
      const topStats = u.$('#topStats');
      if (topStats) {
        const uni = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
        const streakCount = uni ? uni.streak : (Number(S.user.streak) || 0);
        const unread = EK.notifications && EK.notifications.unreadCount ? EK.notifications.unreadCount() : 0;
        topStats.innerHTML = `
          <div class="stat-pill streak" title="${u.esc(t('dash.streakLabel'))}">
            <i data-lucide="flame" class="flame-anim"></i>
            <span class="tabular" data-no-translate="true" dir="ltr">${streakCount}</span>
            <span class="unit">${u.esc(t('common.days'))}</span>
          </div>
          <div class="stat-pill xp" title="XP">
            <i data-lucide="zap"></i>
            <span class="tabular" data-no-translate="true" dir="ltr">${u.num(S.user.xp, 0)}</span>
            <span class="unit" data-no-translate="true">XP</span>
          </div>
          <button type="button" id="topNotifBtn" class="icon-btn notif-bell-btn" title="${u.esc(t('notif.inboxTitle'))}" aria-label="${u.esc(t('notif.inboxTitle'))}">
            <i data-lucide="bell" class="ic-sm"></i>
            <span id="topNotifBadge" class="notif-bell-badge ${unread > 0 ? '' : 'hidden'}" data-no-translate="true">${unread > 9 ? '9+' : unread}</span>
          </button>
          <button type="button" id="topGuideBtn" class="icon-btn hide-mobile ob-guide-top-btn" title="${u.esc(t('guide.btnTitle'))}" aria-label="${u.esc(t('guide.btnTitle'))}">
            <i data-lucide="help-circle" class="ic-sm"></i>
          </button>
          <button id="topSettingsBtn" class="icon-btn hide-mobile" title="${u.esc(t('nav.settings'))}">
            <i data-lucide="sliders-horizontal" class="ic-sm"></i>
          </button>
          <button type="button" id="topAvatarBtn" class="sb-avatar-btn" title="${u.esc(t('settings.item.profile'))}">
            ${u.renderUserAvatar(S.user, 36)}
          </button>`;

        u.$('#topNotifBtn')?.addEventListener('click', () => {
          if (EK.notifications && typeof EK.notifications.openInboxModal === 'function') {
            EK.notifications.openInboxModal();
          } else {
            location.hash = '#settings';
          }
        });
        u.$('#topGuideBtn')?.addEventListener('click', () => {
          if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
            EK.onboarding.openGuideModal();
          }
        });
        u.$('#topSettingsBtn')?.addEventListener('click', () => {
          location.hash = '#settings';
        });
        u.$('#topAvatarBtn')?.addEventListener('click', () => {
          if (typeof window !== 'undefined' && window.innerWidth <= 768) {
            openMobileProfileSheet();
          } else if (EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function') {
            EK.avatarStudio.openModal();
          } else {
            location.hash = '#settings';
          }
        });
      }

      u.icons();
    },

    init() {
      // Topbar bersih tanpa status cloud kuning
    },
  };

  EK.topbar = topbar;
})();
