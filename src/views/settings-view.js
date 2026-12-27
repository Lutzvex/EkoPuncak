// Settings view (#settings) — grouped master-detail panels
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;
  const u = EK.u;

  EK.views = EK.views || {};

  const GRADE_OPTIONS = [
    { grade: 10, icon: 'book-open', descKey: 'settings.gradeDesc10' },
    { grade: 11, icon: 'landmark', descKey: 'settings.gradeDesc11' },
    { grade: 12, icon: 'scale', descKey: 'settings.gradeDesc12' },
  ];

  const FAQ_ITEMS = [
    { id: 'faq-mountain', qKey: 'help.faq.1.q', aKey: 'help.faq.1.a' },
    { id: 'faq-league', qKey: 'help.faq.2.q', aKey: 'help.faq.2.a' },
    { id: 'faq-hots', qKey: 'help.faq.3.q', aKey: 'help.faq.3.a' },
    { id: 'faq-tutor', qKey: 'help.faq.4.q', aKey: 'help.faq.4.a' },
    { id: 'faq-translate', qKey: 'help.faq.5.q', aKey: 'help.faq.5.a' },
    { id: 'faq-sync', qKey: 'help.faq.6.q', aKey: 'help.faq.6.a' },
  ];

  function mapSecurityErr(code, t) {
    switch (code) {
      case 'CURRENT_PASSWORD_REQUIRED': return t('accountSec.errCurrentPasswordRequired');
      case 'WRONG_CURRENT_PASSWORD': return t('accountSec.errWrongCurrentPassword');
      case 'PASSWORD_MIN_LENGTH': return t('accountSec.errPasswordMinLength');
      case 'PASSWORD_MISMATCH': return t('accountSec.errPasswordMismatch');
      case 'PASSWORD_SAME': return t('accountSec.errPasswordSame');
      case 'INVALID_EMAIL': return t('accountSec.errInvalidEmail');
      case 'SAME_EMAIL': return t('accountSec.errSameEmail');
      case 'EMAIL_TAKEN': return t('accountSec.errEmailTaken');
      case 'RATE_LIMITED': return t('accountSec.errRateLimit');
      case 'SESSION_EXPIRED': return t('accountSec.errSessionExpired');
      default: return t('accountSec.errGeneric');
    }
  }

  function mapFeedbackErr(res, t) {
    const code = res && res.code;
    if (code === 'MIN_LENGTH') return t('feedback.errMinLength');
    if (code === 'MAX_LENGTH') return t('feedback.errMaxLength');
    if (code === 'RATE_LIMITED' || (res && res.status === 429)) return t('feedback.errRateLimit');
    if (code === 'UNAUTHORIZED' || (res && res.status === 401)) return t('feedback.errAuth');
    return t('feedback.errFailed');
  }

  EK.views.settings = function renderSettings(root) {
    const store = EK.store;
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    let destroyed = false;

    const ui = {
      activePanel: 'profile',
      mobileView: 'list', // 'list' | 'detail'
      langSearch: '',
      openFaq: new Set(['faq-mountain']),
      feedbackCategory: 'feature',
      feedbackRating: 5,
      feedbackMessage: '',
      feedbackBusy: false,
      feedbackStatus: null,
      secLoaded: false,
      secInfo: {
        isCloudSession: true,
        isGoogleOnly: false,
        isOAuthOnly: false,
        email: '',
        pendingNewEmail: '',
      },
      pwdBusy: false,
      pwdStatus: null,
      emailBusy: false,
      emailStatus: null,
    };

    function refreshSecurityInfo() {
      if (!EK.db || !EK.db.auth || typeof EK.db.auth.getSecurityInfo !== 'function') return;
      EK.db.auth.getSecurityInfo().then((info) => {
        if (destroyed || !info) return;
        ui.secInfo = info;
        ui.secLoaded = true;
        if (ui.activePanel === 'profile') render();
      }).catch(() => {});
    }

    function getThemeShortLabel(mode) {
      if (mode === 'dark') return t('theme.darkShort');
      if (mode === 'system') return t('theme.systemShort');
      return t('theme.lightShort');
    }

    function getMenuGroups(S, myGrade) {
      const prefs = S.prefs || {};
      const langMeta = EK.i18n ? EK.i18n.getLangMeta(prefs.language_code || 'id') : { flag: '🇮🇩', nativeName: 'Bahasa Indonesia' };
      const themeShort = getThemeShortLabel(
        typeof store.getThemeMode === 'function' ? store.getThemeMode().resolved : (prefs.theme_mode || 'light')
      );
      const pdfCount = Array.isArray(S.pdfsRead) ? S.pdfsRead.length : 0;

      return [
        {
          id: 'account',
          title: t('settings.group.account'),
          items: [
            { id: 'profile', icon: 'user', label: t('settings.item.profile'), value: (S.user.name || '').split(' ')[0] || '' },
            { id: 'myclass', icon: 'school', label: t('settings.item.myclass'), value: t('settings.myclassValue') },
            { id: 'grade', icon: 'graduation-cap', label: t('settings.item.grade'), value: t('common.gradeLabel', { grade: myGrade }) },
            { id: 'learning', icon: 'target', label: t('settings.item.learning'), value: `${S.user.dailyTarget || 200} XP` },
            { id: 'notifications', icon: 'bell', label: t('settings.item.notifications'), value: '' },
            { id: 'privacy', icon: 'lock', label: t('settings.item.privacy'), value: '' },
          ],
        },
        {
          id: 'display',
          title: t('settings.group.display'),
          items: [
            { id: 'appearance', icon: 'contrast', label: t('settings.item.appearance'), value: themeShort },
            { id: 'language', icon: 'globe', label: t('settings.item.language'), value: `${langMeta.flag} ${langMeta.nativeName}` },
            { id: 'accessibility', icon: 'accessibility', label: t('settings.item.accessibility'), value: t(`a11y.${(prefs.accessibility && prefs.accessibility.textSize) || 'normal'}`) },
            { id: 'offline', icon: 'download', label: t('settings.item.offline'), value: `${pdfCount} PDF` },
          ],
        },
        {
          id: 'support',
          title: t('settings.group.support'),
          items: [
            { id: 'help', icon: 'circle-help', label: t('settings.item.help'), value: '' },
            { id: 'feedback', icon: 'message-square-text', label: t('settings.item.feedback'), value: '' },
            { id: 'terms', icon: 'file-text', label: t('settings.item.terms'), value: '' },
            { id: 'privacyPolicy', icon: 'shield-check', label: t('settings.item.privacyPolicy'), value: '' },
            { id: 'about', icon: 'info', label: t('settings.item.about'), value: 'v1.6.0' },
          ],
        },
      ];
    }

    function getActiveItemMeta(groups) {
      for (const g of groups) {
        const hit = g.items.find((it) => it.id === ui.activePanel);
        if (hit) return hit;
      }
      return groups[0].items[0];
    }

    // Renderers untuk 14 Panel Detail
    function renderDetailPanel(S, myGrade) {
      const prefs = S.prefs || {};
      const notifs = prefs.notifications || {};
      const a11y = prefs.accessibility || { textSize: 'normal', highContrast: false, reduceMotion: false };
      const privacy = prefs.privacy || { showOnLeaderboard: true };
      const appCfg = EK.appConfig || EK.config || {};
      const dailyTargets = appCfg.DAILY_TARGETS || [
        { xp: 100, label: '100 XP · Santai', desc: '±10 menit/hari · 1 kuis & 1 materi' },
        { xp: 200, label: '200 XP · Reguler', desc: '±20 menit/hari · 2 pos gunung & latihan' },
        { xp: 300, label: '300 XP · Intensif', desc: '±35 menit/hari · Persiapan TKA & Mandiri PTN' },
        { xp: 500, label: '500 XP · Olimpiade OSN', desc: '±60 menit/hari · Target Juara Nasional' },
      ];

      switch (ui.activePanel) {
        case 'profile': {
          const lv = store.level();
          const curLg = store.league();
          const locRank = EK.i18n && EK.i18n.localizeRankTitle ? EK.i18n.localizeRankTitle(lv.level, lv.title) : lv.title;
          const locLeague = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(curLg.id, curLg.name) : curLg.name;
          return `
            <div class="set-detail-card" data-panel-id="profile">
              <div class="set-detail-head">
                <div id="setHeroAvatarWrap">${u.renderUserAvatar(S.user, 52)}</div>
                <div class="min-w-0 flex-1">
                  <div class="set-detail-title flex items-center gap-2 flex-wrap">
                    <span>${u.esc(t('settings.item.profile'))}</span>
                    <span class="badge badge-outline set-rank-pill" style="background:${curLg.bg};color:${curLg.color};border-color:${curLg.border}">
                      ${EK.rankEmblem ? EK.rankEmblem.render({ tier: curLg, size: 22, showGlow: false, animate: false }) : ''}
                      <span>${u.esc(locLeague)}</span>
                    </span>
                  </div>
                  <div class="set-detail-sub">${u.escapeHtml(S.user.name)} · Lv.${lv.level}${lv.isMaxLevel || lv.level >= 100 ? ' (MAX)' : ''} (${u.escapeHtml(locRank)}) · ${u.num(S.user.xp, 0)} XP</div>
                </div>
                ${EK.rankEmblem ? EK.rankEmblem.render({ tier: curLg, size: 42, showGlow: true, animate: false, className: 'set-hero-rank-emblem' }) : ''}
                <button type="button" id="btnExpandAvatarStudio" class="btn btn-white btn-xs shrink-0"><i data-lucide="maximize-2" class="ic-xs"></i><span>${u.esc(t('avatar.fullScreenStudio'))}</span></button>
              </div>

              <div id="settingsMonetizationSlot"></div>

              <div class="well p-4">
                <div class="t-xs fw-9 c-muted uppercase mb-2">${u.esc(t('settings.avatarStudioLabel'))}</div>
                <div id="settingsAvatarStudioHost"></div>
              </div>

              <form id="profileForm" class="stack-4">
                <div class="cols-2" style="gap:12px">
                  <div>
                    <label class="t-xs fw-8 c-muted block mb-1" for="inpFullName">${u.esc(t('settings.fullName'))}</label>
                    <input id="inpFullName" class="input" type="text" value="${u.esc(S.user.name)}" required />
                  </div>
                  <div>
                    <label class="t-xs fw-8 c-muted block mb-1" for="inpSchool">${u.esc(t('settings.schoolOrigin'))}</label>
                    <input id="inpSchool" class="input" type="text" value="${u.esc(S.user.school)}" required />
                  </div>
                </div>
                <div class="cols-2" style="gap:12px">
                  <div>
                    <label class="t-xs fw-8 c-muted block mb-1" for="inpEmail">${u.esc(t('accountSec.currentEmailLabel'))}</label>
                    <input id="inpEmail" class="input" type="email" value="${u.esc(ui.secInfo.email || S.user.email || '')}" readonly style="opacity:0.82;cursor:not-allowed" data-no-translate="true" />
                    <div class="t-xs fw-6 c-muted mt-1">${u.esc(t('accountSec.emailEditHint'))}</div>
                  </div>
                  <div>
                    <label class="t-xs fw-8 c-muted block mb-1" for="inpMotto">${u.esc(t('settings.studyMotto'))}</label>
                    <input id="inpMotto" class="input" type="text" value="${u.esc(S.user.motto || '')}" />
                  </div>
                </div>
                <div class="flex justify-end">
                  <button type="submit" class="btn btn-primary btn-sm">
                    <i data-lucide="save" class="ic-sm"></i> ${u.esc(t('common.save'))}
                  </button>
                </div>
              </form>

              <div class="well p-4 stack-4" id="accountSecuritySection">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-2">
                    <i data-lucide="shield-check" class="ic-md c-emerald"></i>
                    <div>
                      <div class="t-sm fw-9 c-ink">${u.esc(t('accountSec.title'))}</div>
                      <div class="t-xs fw-6 c-muted">${u.esc(t('accountSec.subtitle'))}</div>
                    </div>
                  </div>
                  ${ui.secInfo.isGoogleOnly ? `<span class="badge badge-indigo"><i data-lucide="shield" class="ic-xs"></i><span>${u.esc(t('accountSec.oauthGoogleBadge'))}</span></span>` : ''}
                </div>

                ${ui.secInfo.isOAuthOnly ? `
                  <div class="well p-3 t-xs fw-7 c-ink" style="border-left:3px solid var(--indigo,#6366F1)">
                    ${u.esc(t('accountSec.oauthGoogleNotice'))}
                  </div>
                ` : ''}

                ${ui.secInfo.pendingNewEmail ? `
                  <div class="well p-3 t-xs fw-7 c-ink" style="border-left:3px solid var(--amber,#D97706)">
                    ${u.esc(t('accountSec.pendingEmailNotice', { email: ui.secInfo.pendingNewEmail }))}
                  </div>
                ` : ''}

                <form id="changePasswordForm" class="stack-3" autocomplete="off">
                  <div class="t-xs fw-9 c-muted uppercase">${u.esc(ui.secInfo.isOAuthOnly ? t('accountSec.setPasswordTitle') : t('accountSec.changePasswordTitle'))}</div>
                  ${!ui.secInfo.isOAuthOnly ? `
                    <div>
                      <label class="t-xs fw-8 c-muted block mb-1" for="inpCurPwd">${u.esc(t('accountSec.currentPasswordLabel'))}</label>
                      <div class="flex gap-2">
                        <input id="inpCurPwd" class="input flex-1" type="password" autocomplete="current-password" placeholder="${u.esc(t('accountSec.currentPasswordPlaceholder'))}" required />
                        <button type="button" class="btn btn-white btn-xs shrink-0" data-toggle-pwd="inpCurPwd">${u.esc(t('accountSec.showPassword'))}</button>
                      </div>
                    </div>
                  ` : ''}
                  <div class="cols-2" style="gap:10px">
                    <div>
                      <label class="t-xs fw-8 c-muted block mb-1" for="inpNewPwd">${u.esc(t('accountSec.newPasswordLabel'))}</label>
                      <div class="flex gap-2">
                        <input id="inpNewPwd" class="input flex-1" type="password" autocomplete="new-password" minlength="8" placeholder="${u.esc(t('accountSec.newPasswordPlaceholder'))}" required />
                        <button type="button" class="btn btn-white btn-xs shrink-0" data-toggle-pwd="inpNewPwd">${u.esc(t('accountSec.showPassword'))}</button>
                      </div>
                    </div>
                    <div>
                      <label class="t-xs fw-8 c-muted block mb-1" for="inpConfirmPwd">${u.esc(t('accountSec.confirmPasswordLabel'))}</label>
                      <div class="flex gap-2">
                        <input id="inpConfirmPwd" class="input flex-1" type="password" autocomplete="new-password" minlength="8" placeholder="${u.esc(t('accountSec.confirmPasswordPlaceholder'))}" required />
                        <button type="button" class="btn btn-white btn-xs shrink-0" data-toggle-pwd="inpConfirmPwd">${u.esc(t('accountSec.showPassword'))}</button>
                      </div>
                    </div>
                  </div>
                  ${ui.pwdStatus ? `
                    <div class="t-xs fw-7 p-2" style="border-radius:10px;background:${ui.pwdStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'};color:${ui.pwdStatus.type === 'success' ? '#047857' : '#DC2626'}">
                      ${u.esc(ui.pwdStatus.text)}
                    </div>
                  ` : ''}
                  <div class="flex justify-end">
                    <button type="submit" id="btnSavePassword" class="btn btn-primary btn-sm" ${ui.pwdBusy ? 'disabled' : ''}>
                      <i data-lucide="key-round" class="ic-sm"></i>
                      <span>${u.esc(ui.pwdBusy ? t('accountSec.updatingBtn') : (ui.secInfo.isOAuthOnly ? t('accountSec.setPasswordBtn') : t('accountSec.savePasswordBtn')))}</span>
                    </button>
                  </div>
                </form>

                <hr style="border:0;border-top:1px solid var(--line,#E2E8F0);margin:2px 0" />

                <form id="changeEmailForm" class="stack-3" autocomplete="off">
                  <div class="t-xs fw-9 c-muted uppercase">${u.esc(t('accountSec.changeEmailTitle'))}</div>
                  <div class="${ui.secInfo.isOAuthOnly ? '' : 'cols-2'}" style="gap:10px">
                    <div>
                      <label class="t-xs fw-8 c-muted block mb-1" for="inpNewEmail">${u.esc(t('accountSec.newEmailLabel'))}</label>
                      <input id="inpNewEmail" class="input" type="email" autocomplete="email" placeholder="${u.esc(t('accountSec.newEmailPlaceholder'))}" required />
                    </div>
                    ${!ui.secInfo.isOAuthOnly ? `
                      <div>
                        <label class="t-xs fw-8 c-muted block mb-1" for="inpEmailVerifyPwd">${u.esc(t('accountSec.confirmPasswordForEmail'))}</label>
                        <div class="flex gap-2">
                          <input id="inpEmailVerifyPwd" class="input flex-1" type="password" autocomplete="current-password" placeholder="${u.esc(t('accountSec.currentPasswordPlaceholder'))}" required />
                          <button type="button" class="btn btn-white btn-xs shrink-0" data-toggle-pwd="inpEmailVerifyPwd">${u.esc(t('accountSec.showPassword'))}</button>
                        </div>
                      </div>
                    ` : ''}
                  </div>
                  ${ui.emailStatus ? `
                    <div class="t-xs fw-7 p-2" style="border-radius:10px;background:${ui.emailStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'};color:${ui.emailStatus.type === 'success' ? '#047857' : '#DC2626'}">
                      ${u.esc(ui.emailStatus.text)}
                    </div>
                  ` : ''}
                  <div class="flex justify-end">
                    <button type="submit" id="btnSaveEmail" class="btn btn-indigo btn-sm" ${ui.emailBusy ? 'disabled' : ''}>
                      <i data-lucide="mail" class="ic-sm"></i>
                      <span>${u.esc(ui.emailBusy ? t('accountSec.updatingBtn') : t('accountSec.saveEmailBtn'))}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          `;
        }

        case 'myclass': {
          return `
            <div class="set-detail-card" data-panel-id="myclass">
              <div id="studentClassSettingsSlot"></div>
            </div>
          `;
        }

        case 'grade': {
          const lc = (txt, key) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, key) : txt);
          const locPhase = (g) => (EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(g) : (g === 10 ? t('common.phaseE') : g === 11 ? t('common.phaseF1') : t('common.phaseF2')));
          return `
            <div class="set-detail-card" data-panel-id="grade" id="gradeUpgradeCard">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="graduation-cap" class="ic-md"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="set-detail-title">${u.esc(t('settings.item.grade'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.gradeSub'))}</div>
                </div>
                <span class="badge ${u.gradeBadge(myGrade)}">${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span>
              </div>

              <div class="stack-3" id="gradeUpgradeOptions">
                ${GRADE_OPTIONS.map((gOpt) => {
                  const isCurrent = gOpt.grade === myGrade;
                  const gBadge = `${t('common.gradeLabel', { grade: gOpt.grade })} · ${locPhase(gOpt.grade)}`;
                  return `
                    <button type="button" class="choice ${isCurrent ? 'active' : ''}" data-change-grade="${gOpt.grade}" style="text-align:left;width:100%">
                      <div class="flex items-center justify-between gap-2 w-full">
                        <span class="choice-title inline-flex items-center gap-2"><i data-lucide="${gOpt.icon}" class="ic-sm"></i><span>${u.esc(gBadge)}</span></span>
                        <span class="badge ${isCurrent ? 'badge-emerald' : 'badge-outline'}">${isCurrent ? t('settings.activeGrade') : t('settings.switchGrade', { grade: gOpt.grade })}</span>
                      </div>
                      <div class="choice-sub">${u.esc(t(gOpt.descKey))}</div>
                    </button>`;
                }).join('')}
              </div>
            </div>
          `;
        }

        case 'learning': {
          const lc = (txt, key) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, key) : txt);
          return `
            <div class="set-detail-card" data-panel-id="learning">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="target" class="ic-md"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="set-detail-title">${u.esc(t('settings.item.learning'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.learningSub'))}</div>
                </div>
                <button id="testAudioBtn" type="button" class="btn btn-amber btn-xs shrink-0"><i data-lucide="volume-2" class="ic-xs"></i><span>${u.esc(t('settings.testAudio'))}</span></button>
              </div>

              <div>
                <div class="t-xs fw-9 c-muted uppercase mb-2">${u.esc(t('settings.dailyXpHeader'))}</div>
                <div class="cols-2" style="gap:10px">
                  ${dailyTargets.map((dt) => `
                    <button type="button" class="choice ${(S.user.dailyTarget || 200) === dt.xp ? 'active' : ''}" data-daily-xp="${dt.xp}" style="text-align:left">
                      <div class="choice-title">${u.esc(lc(dt.label, `set:dtl:${dt.xp}`))}</div>
                      <div class="choice-sub">${u.esc(lc(dt.desc, `set:dtd:${dt.xp}`))}</div>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div>
                <div class="t-xs fw-9 c-muted uppercase mb-2">${u.esc(t('settings.qbDefaultHeader'))}</div>
                <div class="cols-2" style="gap:10px">
                  <button type="button" class="choice ${(prefs.defaultQbMode || 'latihan') === 'latihan' ? 'active' : ''}" data-qb-default="latihan" style="text-align:left">
                    <div class="choice-title inline-flex items-center gap-2"><i data-lucide="book-open" class="ic-sm"></i><span>${u.esc(t('qb.practiceMode'))}</span></div>
                    <div class="choice-sub">${u.esc(t('settings.qbPracticeSub'))}</div>
                  </button>
                  <button type="button" class="choice ${prefs.defaultQbMode === 'tryout' ? 'active' : ''}" data-qb-default="tryout" style="text-align:left">
                    <div class="choice-title inline-flex items-center gap-2"><i data-lucide="timer" class="ic-sm"></i><span>${u.esc(t('qb.tryoutMode'))}</span></div>
                    <div class="choice-sub">${u.esc(t('settings.qbTryoutSub'))}</div>
                  </button>
                </div>
              </div>

              <div class="well p-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="t-sm fw-8 c-ink">${u.esc(t('settings.passingTargetLabel'))}</span>
                  <span class="badge badge-emerald tabular" id="passingValBadge">${S.user.passingTarget || 80}%</span>
                </div>
                <input id="passingSlider" class="range" type="range" min="60" max="95" step="5" value="${S.user.passingTarget || 80}" />
              </div>

              <div class="set-toggle-list">
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.soundFx'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.soundFxSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.sound !== false ? 'on' : ''}" data-pref-toggle="sound" role="switch" aria-checked="${prefs.sound !== false}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.haptics'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.hapticsSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.haptics !== false ? 'on' : ''}" data-pref-toggle="haptics" role="switch" aria-checked="${prefs.haptics !== false}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.expStories'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.expStoriesSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.showExpeditionStories !== false ? 'on' : ''}" data-pref-toggle="showExpeditionStories" role="switch" aria-checked="${prefs.showExpeditionStories !== false}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.expSfx'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.expSfxSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.expeditionSfx !== false ? 'on' : ''}" data-pref-toggle="expeditionSfx" role="switch" aria-checked="${prefs.expeditionSfx !== false}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.expBgm'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.expBgmSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.expeditionBgm !== false ? 'on' : ''}" data-pref-toggle="expeditionBgm" role="switch" aria-checked="${prefs.expeditionBgm !== false}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('settings.streakFreeze'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('settings.streakFreezeSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${prefs.streakFreeze !== false ? 'on' : ''}" data-pref-toggle="streakFreeze" role="switch" aria-checked="${prefs.streakFreeze !== false}"></button>
                </div>
              </div>
            </div>
          `;
        }

        case 'notifications': {
          const rows = [
            { key: 'dailyStreak', title: t('notif.dailyStreak'), sub: t('notif.dailyStreakSub') },
            { key: 'dailyQuests', title: t('notif.dailyQuests'), sub: t('notif.dailyQuestsSub') },
            { key: 'studyRoomInvites', title: t('notif.studyRoom'), sub: t('notif.studyRoomSub') },
            { key: 'weeklyLeagueReport', title: t('notif.weeklyLeague'), sub: t('notif.weeklyLeagueSub') },
          ];
          const perm = EK.notifications && EK.notifications.getPermission ? EK.notifications.getPermission() : 'default';
          const permBadgeCls = perm === 'granted' ? 'badge-emerald' : perm === 'denied' ? 'badge-rose' : 'badge-outline';
          return `
            <div class="set-detail-card" data-panel-id="notifications">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="bell" class="ic-md"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="set-detail-title">${u.esc(t('settings.item.notifications'))}</div>
                  <div class="set-detail-sub">${u.esc(t('notif.panelSub'))}</div>
                </div>
                <span class="badge ${permBadgeCls}" id="notifPermBadge">${u.esc(t(`notif.perm.${perm}`))}</span>
              </div>
              <div class="set-toggle-list">
                ${rows.map((r) => {
                  const on = notifs[r.key] !== false;
                  return `
                    <div class="set-toggle-row">
                      <div>
                        <div class="set-toggle-title">${u.esc(r.title)}</div>
                        <div class="set-toggle-sub">${u.esc(r.sub)}</div>
                      </div>
                      <button type="button" class="set-switch ${on ? 'on' : ''}" data-notif-toggle="${r.key}" role="switch" aria-checked="${on}"></button>
                    </div>`;
                }).join('')}
              </div>
              <div class="well p-4 flex items-center justify-between flex-wrap gap-3">
                <div class="min-w-0 flex-1">
                  <div class="t-sm fw-8 c-ink">${u.esc(t('notif.testCardTitle'))}</div>
                  <div class="t-xs fw-6 c-muted">${u.esc(t('notif.testCardSub'))}</div>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <button type="button" id="btnTestNotif" class="btn btn-primary btn-sm">
                    <i data-lucide="bell-ring" class="ic-sm"></i><span>${u.esc(t('notif.sendTestBtn'))}</span>
                  </button>
                  <button type="button" id="btnOpenNotifInbox" class="btn btn-white btn-sm">
                    <i data-lucide="inbox" class="ic-sm"></i><span>${u.esc(t('notif.inboxTitle'))}</span>
                  </button>
                </div>
              </div>
            </div>
          `;
        }

        case 'privacy': {
          const showLb = privacy.showOnLeaderboard !== false;
          return `
            <div class="set-detail-card" data-panel-id="privacy">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="lock" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.privacy'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.privacySub'))}</div>
                </div>
              </div>

              <div class="set-toggle-list">
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('privacy.showLeaderboard'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('privacy.showLeaderboardSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${showLb ? 'on' : ''}" data-privacy-toggle="showOnLeaderboard" role="switch" aria-checked="${showLb}"></button>
                </div>
              </div>

              <div class="well p-4 stack-3">
                <div class="t-xs fw-9 c-muted uppercase">${u.esc(t('settings.exportReportTitle'))}</div>
                <p class="t-xs fw-6 c-muted">${u.esc(t('settings.exportReportSub'))}</p>
                <div class="flex flex-wrap gap-2">
                  <button id="btnExportReport" type="button" class="btn btn-indigo btn-sm"><i data-lucide="download" class="ic-sm"></i><span>${u.esc(t('privacy.downloadJson'))}</span></button>
                  <button id="btnExportPdfReport" type="button" class="btn btn-primary btn-sm"><i data-lucide="file-text" class="ic-sm"></i><span>${u.esc(t('privacy.downloadPdf'))}</span></button>
                </div>
              </div>

              <div class="danger-zone stack-3">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="fw-9 t-sm c-red inline-flex items-center gap-1"><i data-lucide="triangle-alert" class="ic-sm"></i><span>${u.esc(t('privacy.dangerZone'))}</span></span>
                  <span class="badge t-red">${u.esc(t('settings.sensitiveAction'))}</span>
                </div>
                <p class="t-xs fw-6 c-muted">${u.esc(t('settings.dangerZoneSub'))}</p>
                <div class="flex flex-wrap gap-2">
                  <button id="btnResetMountain" type="button" class="btn btn-amber btn-sm"><i data-lucide="mountain" class="ic-sm"></i><span>${u.esc(t('settings.resetMountainBtn'))}</span></button>
                  <button id="btnResetProgressZero" type="button" class="btn btn-secondary btn-sm"><i data-lucide="rotate-ccw" class="ic-sm"></i><span>${u.esc(t('settings.resetZeroBtn'))}</span></button>
                  <button id="btnDeleteAccount" type="button" class="btn btn-danger btn-sm"><i data-lucide="trash-2" class="ic-sm"></i><span>${u.esc(t('settings.deleteAccountBtn'))}</span></button>
                </div>
              </div>
            </div>
          `;
        }

        case 'appearance': {
          const curTheme = typeof store.getThemeMode === 'function'
            ? store.getThemeMode().resolved
            : (prefs.theme_mode || 'light');
          const cards = [
            { id: 'light', ico: 'sun', cls: 'is-light', title: t('theme.light'), desc: t('theme.lightDesc') },
            { id: 'dark', ico: 'moon', cls: 'is-dark', title: t('theme.dark'), desc: t('theme.darkDesc') },
            { id: 'system', ico: 'monitor', cls: 'is-system', title: t('theme.system'), desc: t('theme.systemDesc') },
          ];
          return `
            <div class="set-detail-card" data-panel-id="appearance">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="contrast" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.appearance'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.appearanceSub'))}</div>
                </div>
              </div>

              <div class="theme-cards-grid">
                ${cards.map((c) => {
                  const active = curTheme === c.id;
                  return `
                    <button type="button" class="theme-preview-card ${active ? 'is-active' : ''}" data-set-theme="${c.id}">
                      <div class="theme-mockup ${c.cls}">
                        <div class="theme-mock-bar"></div>
                        <div class="theme-mock-lines">
                          <div class="theme-mock-box"></div>
                          <div class="theme-mock-box"></div>
                        </div>
                      </div>
                      <div class="flex items-center justify-between gap-2">
                        <span class="fw-9 t-sm c-ink inline-flex items-center gap-2"><i data-lucide="${c.ico}" class="ic-sm"></i><span>${u.esc(c.title)}</span></span>
                        ${active ? '<span class="badge badge-emerald">✓</span>' : ''}
                      </div>
                      <div class="t-xs fw-6 c-muted">${u.esc(c.desc)}</div>
                    </button>`;
                }).join('')}
              </div>
            </div>
          `;
        }

        case 'language': {
          const curLang = prefs.language_code || (EK.i18n ? EK.i18n.getLanguage() : 'id');
          const regions = (EK.i18n && EK.i18n.REGIONS) || [];
          const allLangs = (EK.i18n && EK.i18n.LANGUAGES) || [];
          const q = ui.langSearch.trim().toLowerCase();

          const regionsHtml = regions.map((reg) => {
            const list = allLangs.filter((l) => {
              if (l.region !== reg.id) return false;
              if (!q) return true;
              return (
                l.name.toLowerCase().includes(q) ||
                l.nativeName.toLowerCase().includes(q) ||
                l.code.toLowerCase().includes(q) ||
                reg.fallback.toLowerCase().includes(q)
              );
            });
            if (!list.length) return '';
            return `
              <div class="lang-region-section" data-lang-region="${reg.id}">
                <div class="lang-region-head"><i data-lucide="globe" class="ic-xs"></i><span>${u.esc(t(reg.labelKey))} (${list.length})</span></div>
                <div class="lang-grid">
                  ${list.map((l) => {
                    const active = l.code === curLang;
                    return `
                      <button type="button" class="lang-item ${active ? 'is-active' : ''}" data-set-lang="${l.code}" data-no-translate="true">
                        <span class="lang-flag" data-no-translate="true">${l.flag}</span>
                        <span class="lang-name" data-no-translate="true">${u.esc(l.name)}</span>
                        ${active ? '<span class="lang-check" data-no-translate="true">✓</span>' : ''}
                      </button>`;
                  }).join('')}
                </div>
              </div>`;
          }).filter(Boolean).join('');

          return `
            <div class="set-detail-card" data-panel-id="language">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="globe" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.language'))}</div>
                  <div class="set-detail-sub">${u.esc(t('lang.aiNote'))}</div>
                </div>
              </div>

              <div class="lang-search-wrap">
                <span class="lang-search-ico"><i data-lucide="search" class="ic-sm"></i></span>
                <input id="langSearchInput" type="search" class="lang-search-input" value="${u.esc(ui.langSearch)}" placeholder="${u.esc(t('lang.searchPlaceholder'))}" />
              </div>

              <div class="stack-4" id="langRegionsHost">
                ${regionsHtml || `<div class="well p-4 text-center t-sm fw-7 c-muted">${u.esc(t('settings.langNotFound'))}</div>`}
              </div>
            </div>
          `;
        }

        case 'accessibility': {
          const sizes = [
            { id: 'normal', label: t('a11y.normal'), sample: 'Aa', sz: '16px', pct: '100%' },
            { id: 'large', label: t('a11y.large'), sample: 'Aa', sz: '20px', pct: '112%' },
            { id: 'xlarge', label: t('a11y.xlarge'), sample: 'Aa', sz: '24px', pct: '125%' },
          ];
          return `
            <div class="set-detail-card" data-panel-id="accessibility">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="accessibility" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.accessibility'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.a11ySub'))}</div>
                </div>
              </div>

              <div>
                <div class="t-xs fw-9 c-muted uppercase mb-2">${u.esc(t('a11y.textSize'))}</div>
                <div class="a11y-size-grid">
                  ${sizes.map((sz) => `
                    <button type="button" class="a11y-size-btn ${(a11y.textSize || 'normal') === sz.id ? 'is-active' : ''}" data-a11y-size="${sz.id}">
                      <strong style="font-size:${sz.sz};line-height:1.1">${sz.sample}</strong>
                      <span class="t-xs fw-8">${u.esc(sz.label)} (${sz.pct})</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="set-toggle-list">
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('a11y.highContrast'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('a11y.highContrastSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${a11y.highContrast ? 'on' : ''}" data-a11y-toggle="highContrast" role="switch" aria-checked="${Boolean(a11y.highContrast)}"></button>
                </div>
                <div class="set-toggle-row">
                  <div>
                    <div class="set-toggle-title">${u.esc(t('a11y.reduceMotion'))}</div>
                    <div class="set-toggle-sub">${u.esc(t('a11y.reduceMotionSub'))}</div>
                  </div>
                  <button type="button" class="set-switch ${a11y.reduceMotion ? 'on' : ''}" data-a11y-toggle="reduceMotion" role="switch" aria-checked="${Boolean(a11y.reduceMotion)}"></button>
                </div>
              </div>
            </div>
          `;
        }

        case 'offline': {
          const pdfIds = Array.isArray(S.pdfsRead) ? S.pdfsRead : [];
          const gradePdfs = (EK.data && EK.data.curriculum && typeof EK.data.curriculum.getPdfsByGrade === 'function')
            ? EK.data.curriculum.getPdfsByGrade(myGrade)
            : [];
          const savedPdfs = gradePdfs.filter((p) => pdfIds.includes(p.id));
          return `
            <div class="set-detail-card" data-panel-id="offline">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="download" class="ic-md"></i></span>
                <div class="min-w-0 flex-1">
                  <div class="set-detail-title">${u.esc(t('settings.item.offline'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.offlineSub', { grade: myGrade }))}</div>
                </div>
                <button id="btnClearOfflineCache" type="button" class="btn btn-secondary btn-xs shrink-0"><i data-lucide="eraser" class="ic-xs"></i><span>${u.esc(t('offline.clearCache'))}</span></button>
              </div>

              ${savedPdfs.length ? `
                <div class="stack-2">
                  ${savedPdfs.map((pdf) => `
                    <div class="well p-3 flex items-center justify-between gap-3">
                      <div class="min-w-0 flex-1">
                        <div class="t-sm fw-8 c-ink truncate inline-flex items-center gap-2"><i data-lucide="file-text" class="ic-xs shrink-0"></i><span class="truncate">${u.esc(pdf.title)}</span></div>
                        <div class="t-xs fw-7 c-muted">${u.esc(pdf.chapterTitle || t('common.gradeLabel', { grade: myGrade }))} · ${u.esc(t('settings.offlineAvailable'))}</div>
                      </div>
                      <button type="button" class="btn btn-xs btn-indigo shrink-0" data-open-offline-pdf="${u.esc(pdf.chapterId)}" data-pdf-type="${u.esc(pdf.docType || 'modul')}">${u.esc(t('settings.offlineOpenPdf'))}</button>
                    </div>
                  `).join('')}
                </div>
              ` : `
                <div class="well p-5 text-center stack-2">
                  <div class="t-md fw-9 c-ink">${u.esc(t('settings.offlineEmptyTitle'))}</div>
                  <p class="t-xs fw-6 c-muted">${u.esc(t('settings.offlineEmptySub', { grade: myGrade }))}</p>
                </div>
              `}
            </div>
          `;
        }

        case 'help': {
          return `
            <div class="set-detail-card" data-panel-id="help">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="circle-help" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.help'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.helpSub'))}</div>
                </div>
              </div>
              <div class="ob-settings-guide-banner mb-4">
                <img src="assets/img/raka-guide-map.webp" alt="Raka" class="ob-settings-guide-img" width="54" height="72" decoding="async" />
                <div class="min-w-0 flex-1">
                  <div class="fw-8 t-sm c-ink">${u.esc(t('guide.settingsBannerTitle'))}</div>
                  <div class="t-xs fw-6 c-muted mt-1">${u.esc(t('guide.settingsBannerDesc'))}</div>
                </div>
                <button type="button" class="btn btn-primary btn-sm shrink-0" data-open-raka-guide>
                  <i data-lucide="help-circle" class="ic-xs"></i>
                  <span>${u.esc(t('guide.openBtn'))}</span>
                </button>
              </div>
              <div class="stack-2">
                ${FAQ_ITEMS.map((item) => {
                  const open = ui.openFaq.has(item.id);
                  return `
                    <div class="faq-item">
                      <button type="button" class="faq-q" data-faq-toggle="${item.id}" aria-expanded="${open}">
                        <span>${u.esc(t(item.qKey))}</span>
                        <span>${open ? '−' : '+'}</span>
                      </button>
                      ${open ? `<div class="faq-a">${u.esc(t(item.aKey))}</div>` : ''}
                    </div>`;
                }).join('')}
              </div>
            </div>
          `;
        }

        case 'feedback': {
          const msgLen = ui.feedbackMessage.trim().length;
          return `
            <div class="set-detail-card" data-panel-id="feedback">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="message-square-text" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.feedback'))}</div>
                  <div class="set-detail-sub">${u.esc(t('settings.feedbackSub'))}</div>
                </div>
              </div>
              <form id="feedbackForm" class="stack-4">
                <div>
                  <label class="t-xs fw-9 c-muted uppercase block mb-2">${u.esc(t('settings.feedbackCatLabel'))}</label>
                  <div class="flex flex-wrap gap-2">
                    ${[
                      { id: 'feature', icon: 'lightbulb', label: t('settings.feedbackCatIdea') },
                      { id: 'bug', icon: 'bug', label: t('settings.feedbackCatBug') },
                      { id: 'content', icon: 'book-open', label: t('settings.feedbackCatContent') },
                      { id: 'other', icon: 'sparkles', label: t('settings.feedbackCatOther') },
                    ].map((cat) => `
                      <button type="button" class="btn btn-xs ${ui.feedbackCategory === cat.id ? 'btn-primary' : 'btn-white'}" data-fb-cat="${cat.id}">
                        <i data-lucide="${cat.icon}" class="ic-xs"></i><span>${u.esc(cat.label)}</span>
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div>
                  <label class="t-xs fw-9 c-muted uppercase block mb-2">${u.esc(t('settings.feedbackRatingLabel'))}</label>
                  <div class="flex gap-2 flex-wrap">
                    ${[1, 2, 3, 4, 5].map((star) => `
                      <button type="button" class="btn btn-xs ${ui.feedbackRating >= star ? 'btn-amber' : 'btn-white'}" data-fb-star="${star}">
                        ★ ${star}
                      </button>
                    `).join('')}
                  </div>
                </div>

                <div>
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <label class="t-xs fw-9 c-muted uppercase" for="fbMessageInput">${u.esc(t('settings.feedbackMsgLabel'))}</label>
                    <span id="fbCharCounter" class="t-xs fw-7 ${msgLen > 2000 ? 'c-red' : 'c-muted'}">${u.esc(t('feedback.charCount', { count: msgLen }))}</span>
                  </div>
                  <textarea id="fbMessageInput" class="input" rows="4" maxlength="2000" placeholder="${u.esc(t('settings.feedbackMsgPlaceholder'))}" required>${u.esc(ui.feedbackMessage)}</textarea>
                </div>

                ${ui.feedbackStatus ? `
                  <div class="t-xs fw-7 p-2" style="border-radius:10px;background:${ui.feedbackStatus.type === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'};color:${ui.feedbackStatus.type === 'success' ? '#047857' : '#DC2626'}">
                    ${u.esc(ui.feedbackStatus.text)}
                  </div>
                ` : ''}

                <div class="flex justify-end">
                  <button type="submit" id="btnSubmitFeedback" class="btn btn-primary btn-sm" ${ui.feedbackBusy ? 'disabled' : ''}>
                    <i data-lucide="send" class="ic-sm"></i>
                    <span>${u.esc(ui.feedbackBusy ? t('settings.sending') : t('feedback.submit'))}</span>
                  </button>
                </div>
              </form>
            </div>
          `;
        }

        case 'terms': {
          return `
            <div class="set-detail-card" data-panel-id="terms">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="file-text" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.terms'))}</div>
                  <div class="set-detail-sub">Ketentuan Penggunaan Platform Pendidikan EkoPuncak · Berlaku 2026</div>
                </div>
              </div>
              <div class="legal-doc-box">
                <div>
                  <h4>1. Ruang Lingkup Layanan</h4>
                  <p>EkoPuncak menyediakan modul pembelajaran Ekonomi SMA Kelas 10, 11, dan 12, Bank Soal HOTS, Peta Pendakian interaktif, Study Room kolaboratif, serta EkoTutor AI untuk tujuan pendidikan non-komersial pribadi siswa.</p>
                </div>
                <div>
                  <h4>2. Akun &amp; Kejujuran Akademik</h4>
                  <p>Pengguna wajib menggunakan informasi identitas yang sopan, menjaga kerahasiaan akun, dan tidak melakukan manipulasi skor XP maupun mengganggu kenyamanan sesi Study Room siswa lain.</p>
                </div>
                <div>
                  <h4>3. Hak Kekayaan Intelektual</h4>
                  <p>Seluruh materi ringkasan, soal HOTS, ilustrasi, dan modul PDF EkoPuncak dilindungi untuk penggunaan belajar pribadi dan tidak diperkenankan diperjualbelikan ulang tanpa izin tertulis.</p>
                </div>
              </div>
            </div>
          `;
        }

        case 'privacyPolicy': {
          return `
            <div class="set-detail-card" data-panel-id="privacyPolicy">
              <div class="set-detail-head">
                <span class="set-detail-ico"><i data-lucide="shield-check" class="ic-md"></i></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.privacyPolicy'))}</div>
                  <div class="set-detail-sub">Komitmen Perlindungan Data Pelajar EkoPuncak</div>
                </div>
              </div>
              <div class="legal-doc-box">
                <div>
                  <h4>1. Data yang Kami Simpan</h4>
                  <p>Kami hanya menyimpan informasi yang diperlukan untuk pengalaman belajar: nama tampilan, asal sekolah, tingkat kelas, avatar pilihan, progres materi/soal, serta preferensi tema dan bahasa.</p>
                </div>
                <div>
                  <h4>2. Penggunaan Data</h4>
                  <p>Data digunakan semata-mata untuk menyinkronkan progres antar perangkat, menyusun analitik penguasaan bab, dan menampilkan Liga Angkatan (yang dapat kamu sembunyikan kapan saja melalui menu Privasi &amp; Data Saya).</p>
                </div>
                <div>
                  <h4>3. Hak Penghapusan &amp; Ekspor Data</h4>
                  <p>Kamu memiliki kendali penuh untuk mengekspor laporan belajar (.json / .pdf), mereset progres ke nol, atau menghapus akun secara permanen langsung dari Pengaturan.</p>
                </div>
              </div>
            </div>
          `;
        }

        case 'about':
        default: {
          return `
            <div class="set-detail-card" data-panel-id="about">
              <div class="set-detail-head">
                <span class="set-detail-ico"><img src="assets/brand/logo-192.png?v=2" alt="Logo EkoPuncak" class="eko-brand-logo-img" width="44" height="44" loading="lazy" decoding="async" /></span>
                <div>
                  <div class="set-detail-title">${u.esc(t('settings.item.about'))}</div>
                  <div class="set-detail-sub">EkoPuncak v1.6.0 · Platform Gamifikasi &amp; Ekspedisi Ekonomi SMA Indonesia</div>
                </div>
              </div>
              <div class="legal-doc-box">
                <div>
                  <h4>Tentang EkoPuncak v1.6.0</h4>
                  <p>EkoPuncak dirancang untuk membuat pembelajaran Ekonomi SMA (Mikroekonomi Kelas 10, Makroekonomi &amp; Moneter Kelas 11, serta Akuntansi &amp; TKA Ekonomi Kelas 12) menjadi visual, analitis, dan menyenangkan seperti ekspedisi pendakian gunung.</p>
                </div>
                <div>
                  <h4>Ucapan Terima Kasih</h4>
                  <p>Terima kasih kepada seluruh pendidik Ekonomi SMA Indonesia, komunitas pelajar, serta kontributor konten kurikulum yang telah membantu menyusun 32 Bab, 152 Video Pembelajaran, 21 Buku Paket Resmi &amp; 32 Cheat Sheet, 854 Soal HOTS + 75 Soal OSN Ekonomi, serta 57 Gunung (365 Pos).</p>
                </div>
                <div class="flex flex-wrap gap-2 pt-1">
                  <span class="badge badge-emerald">EkoPuncak v1.6.0</span>
                  <span class="badge badge-indigo">${u.esc(t('settings.aboutPhaseBadge'))}</span>
                  <span class="badge badge-slate">${u.esc(t('settings.aboutLangBadge'))}</span>
                </div>
              </div>
            </div>
          `;
        }
      }
    }

    function render() {
      if (destroyed) return;
      const S = store.get();
      const myGrade = typeof store.userGrade === 'function' ? store.userGrade() : (Number(S.user.kelas || S.grade) || 11);
      const groups = getMenuGroups(S, myGrade);
      const activeMeta = getActiveItemMeta(groups);
      const userEmail = S.user.email || `${S.user.username || 'pendaki'}@ekopuncak.id`;

      const groupsHtml = groups.map((g) => `
        <div class="set-group-wrap">
          <div class="set-group-label">${u.esc(g.title)}</div>
          <div class="set-group-card">
            ${g.items.map((it) => `
              <button type="button" class="set-menu-item ${ui.activePanel === it.id ? 'is-active' : ''}" data-set-menu="${it.id}">
                <span class="set-menu-ico" aria-hidden="true"><i data-lucide="${it.icon}" class="ic-sm"></i></span>
                <span class="set-menu-label">${u.esc(it.label)}</span>
                ${it.value ? `<span class="set-menu-val" ${it.id === 'language' ? 'data-no-translate="true"' : ''}>${u.esc(it.value)}</span>` : ''}
                <span class="set-menu-chev" aria-hidden="true">›</span>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('');

      root.innerHTML = `
        <div class="set-shell" data-mobile-view="${ui.mobileView}">
          <!-- Header Bersih: < | Pengaturan | SELESAI -->
          <div class="set-app-header">
            <button type="button" class="set-head-back" data-set-back aria-label="${u.esc(t('common.back'))}">
              <span>‹</span><span>${u.esc(t('common.back'))}</span>
            </button>
            <div class="set-head-title">${u.esc(ui.mobileView === 'detail' ? activeMeta.label : t('settings.title'))}</div>
            <button type="button" class="set-head-done" data-set-done>${u.esc(t('common.done'))}</button>
          </div>

          <div class="set-master-detail">
            <!-- Kolom Kiri (Master Grouped Menu + Footer) -->
            <div class="set-master-col">
              ${groupsHtml}

              <div class="set-footer-block">
                <button id="btnLogoutAccount" type="button" class="set-logout-btn">
                  <i data-lucide="log-out" class="ic-sm"></i><span>${u.esc(t('settings.logout'))}</span>
                </button>
                <div class="set-signed-email"><span>${u.esc(t('common.signedInAs'))}</span> <span data-no-translate="true" dir="ltr">${u.esc(userEmail)}</span></div>
                <div class="set-legal-links">
                  <button type="button" data-open-panel="terms">${u.esc(t('settings.footerTerms'))}</button>
                  <span>·</span>
                  <button type="button" data-open-panel="privacyPolicy">${u.esc(t('settings.footerPrivacy'))}</button>
                  <span>·</span>
                  <button type="button" data-open-panel="about">${u.esc(t('settings.footerThanks'))}</button>
                </div>
              </div>
            </div>

            <!-- Kolom Kanan (Detail Panel Aktif) -->
            <div class="set-detail-col" id="setDetailHost">
              ${renderDetailPanel(S, myGrade)}
            </div>
          </div>
        </div>
      `;

      u.icons(root);
      bindEvents(S, myGrade);
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
      }
      if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
        EK.contentTranslator.translateActiveViewDom(root);
      }
    }

    function bindEvents(S, myGrade) {
      /* Header Back & Done */
      u.$('[data-set-back]', root)?.addEventListener('click', () => {
        if (ui.mobileView === 'detail') {
          ui.mobileView = 'list';
          render();
        } else {
          location.hash = '#dashboard';
        }
      });
      u.$('[data-set-done]', root)?.addEventListener('click', () => {
        if (ui.mobileView === 'detail') {
          ui.mobileView = 'list';
          render();
        } else {
          location.hash = '#dashboard';
        }
      });

      /* Menu Item Selection */
      u.$$('[data-set-menu]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          ui.activePanel = btn.getAttribute('data-set-menu') || 'profile';
          ui.mobileView = 'detail';
          render();
        });
      });

      /* Footer quick legal links */
      u.$$('[data-open-panel]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          ui.activePanel = btn.getAttribute('data-open-panel') || 'terms';
          ui.mobileView = 'detail';
          render();
        });
      });

      // Student class join (6-digit code)
      if (ui.activePanel === 'myclass') {
        const slot = u.$('#studentClassSettingsSlot', root);
        if (slot && EK.studentClassHub && typeof EK.studentClassHub.renderSettingsCard === 'function') {
          EK.studentClassHub.renderSettingsCard(slot);
        }
      }

      // Profile & Avatar Studio
      if (ui.activePanel === 'profile') {
        const planSlot = u.$('#settingsMonetizationSlot', root);
        if (planSlot && EK.monetization && EK.monetizationUi) {
          EK.monetizationUi.renderProfilePlanCard(planSlot, EK.monetization.getState());
          EK.monetization.refresh({ silent: true }).catch(() => {});
        }
        const schoolInput = u.$('#inpSchool', root);
        if (schoolInput && EK.schools && typeof EK.schools.attachCombobox === 'function') {
          EK.schools.attachCombobox(schoolInput, { popularLimit: 50, limit: 60, debounceMs: 100 });
        }
        const studioHost = u.$('#settingsAvatarStudioHost', root);
        if (studioHost && EK.avatarStudio && typeof EK.avatarStudio.mount === 'function') {
          EK.avatarStudio.mount(studioHost, {
            user: store.get().user,
            getName: () => u.$('#inpFullName', root)?.value || store.get().user.name,
            onSave: (payload) => {
              store.updateProfile(payload);
              if (EK.audio) EK.audio.correct();
              u.toast(t('common.saved'), { type: 'success' });
              render();
            },
          });
        }
        u.$('#btnExpandAvatarStudio', root)?.addEventListener('click', () => {
          if (EK.avatarStudio && typeof EK.avatarStudio.openModal === 'function') {
            EK.avatarStudio.openModal({
              user: store.get().user,
              onSave: (payload) => {
                store.updateProfile(payload);
                u.toast(t('common.saved'), { type: 'success' });
                render();
              },
            });
          }
        });
        u.$('#profileForm', root)?.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = u.$('#inpFullName', root)?.value.trim() || S.user.name;
          const school = u.$('#inpSchool', root)?.value.trim() || S.user.school;
          const motto = u.$('#inpMotto', root)?.value.trim() || '';
          const avatarInitials = (S.user.avatarInitials || u.initials(name)).slice(0, 2).toUpperCase();
          if (school && EK.schools && !EK.schools.isKnown(school)) {
            EK.schools.addCustom(school, { createdBy: S.user.email });
          }
          store.updateProfile({ name, school, kelas: myGrade, avatarInitials, motto });
          if (EK.audio) EK.audio.correct();
          u.toast(t('common.saved'), { type: 'success', sub: `${name} · ${school}` });
          render();
        });

        u.$$('[data-toggle-pwd]', root).forEach((btn) => {
          btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-toggle-pwd');
            const inp = targetId ? u.$(`#${targetId}`, root) : null;
            if (!inp) return;
            const revealing = inp.type === 'password';
            inp.type = revealing ? 'text' : 'password';
            btn.textContent = revealing ? t('accountSec.hidePassword') : t('accountSec.showPassword');
          });
        });

        u.$('#changePasswordForm', root)?.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (ui.pwdBusy) return;
          const curPwd = u.$('#inpCurPwd', root)?.value || '';
          const newPwd = u.$('#inpNewPwd', root)?.value || '';
          const confirmPwd = u.$('#inpConfirmPwd', root)?.value || '';

          if (!ui.secInfo.isOAuthOnly && !curPwd) {
            ui.pwdStatus = { type: 'error', text: t('accountSec.errCurrentPasswordRequired') };
            render();
            return;
          }
          if (newPwd.length < 8) {
            ui.pwdStatus = { type: 'error', text: t('accountSec.errPasswordMinLength') };
            render();
            return;
          }
          if (newPwd !== confirmPwd) {
            ui.pwdStatus = { type: 'error', text: t('accountSec.errPasswordMismatch') };
            render();
            return;
          }

          ui.pwdBusy = true;
          ui.pwdStatus = null;
          render();

          const res = EK.db && EK.db.auth && typeof EK.db.auth.changePassword === 'function'
            ? await EK.db.auth.changePassword({ currentPassword: curPwd, newPassword: newPwd, confirmPassword: confirmPwd })
            : { ok: false, code: 'GENERIC' };

          ui.pwdBusy = false;
          if (res && res.ok) {
            const msg = res.wasOAuthSet ? t('accountSec.passwordSetSuccess') : t('accountSec.passwordUpdatedSuccess');
            ui.pwdStatus = { type: 'success', text: msg };
            if (EK.audio) EK.audio.correct();
            u.toast(msg, { type: 'success' });
            refreshSecurityInfo();
          } else {
            const errTxt = mapSecurityErr(res && res.code, t);
            ui.pwdStatus = { type: 'error', text: errTxt };
            u.toast(errTxt, { type: 'error' });
          }
          render();
        });

        u.$('#changeEmailForm', root)?.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (ui.emailBusy) return;
          const newEmail = (u.$('#inpNewEmail', root)?.value || '').trim().toLowerCase();
          const curPwd = u.$('#inpEmailVerifyPwd', root)?.value || '';
          const currentEmail = String(ui.secInfo.email || S.user.email || '').trim().toLowerCase();

          if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(newEmail)) {
            ui.emailStatus = { type: 'error', text: t('accountSec.errInvalidEmail') };
            render();
            return;
          }
          if (newEmail === currentEmail) {
            ui.emailStatus = { type: 'error', text: t('accountSec.errSameEmail') };
            render();
            return;
          }
          if (!ui.secInfo.isOAuthOnly && !curPwd) {
            ui.emailStatus = { type: 'error', text: t('accountSec.errCurrentPasswordRequired') };
            render();
            return;
          }

          ui.emailBusy = true;
          ui.emailStatus = null;
          render();

          const res = EK.db && EK.db.auth && typeof EK.db.auth.changeEmail === 'function'
            ? await EK.db.auth.changeEmail({ newEmail, currentPassword: curPwd })
            : { ok: false, code: 'GENERIC' };

          ui.emailBusy = false;
          if (res && res.ok) {
            const msg = res.immediate
              ? t('accountSec.emailUpdatedImmediate', { email: res.email || newEmail })
              : t('accountSec.emailChangeSent', { email: res.pendingEmail || newEmail });
            ui.emailStatus = { type: 'success', text: msg };
            if (!res.immediate) {
              ui.secInfo = { ...ui.secInfo, pendingNewEmail: res.pendingEmail || newEmail };
            }
            if (EK.audio) EK.audio.correct();
            u.toast(msg, { type: 'success' });
            refreshSecurityInfo();
          } else {
            const errTxt = mapSecurityErr(res && res.code, t);
            ui.emailStatus = { type: 'error', text: errTxt };
            u.toast(errTxt, { type: 'error' });
          }
          render();
        });
      }

      // Grade & curriculum
      u.$$('[data-change-grade]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetGrade = Number(btn.getAttribute('data-change-grade'));
          if (![10, 11, 12].includes(targetGrade)) return;
          if (targetGrade === myGrade) {
            u.toast(`Kamu sudah aktif di Kelas ${myGrade} SMA`, { type: 'info' });
            return;
          }
          const meta = GRADE_OPTIONS.find((g) => g.grade === targetGrade) || GRADE_OPTIONS[1];
          const lc = (txt, key) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, key) : txt);
          const locPhase = (g) => (EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(g) : (g === 10 ? t('common.phaseE') : g === 11 ? t('common.phaseF1') : t('common.phaseF2')));
          const targetBadge = `${t('common.gradeLabel', { grade: targetGrade })} · ${locPhase(targetGrade)}`;
          const m = u.modal({
            size: 'sm',
            html: `
              <div class="modal-head">
                <div class="ic-box sm solid t-indigo"><i data-lucide="graduation-cap"></i></div>
                <h3 class="h-card c-ink">Konfirmasi Ubah Tingkat Kelas</h3>
                <button type="button" data-close class="icon-btn ml-auto"><i data-lucide="x"></i></button>
              </div>
              <div class="modal-body stack-3">
                <div class="well p-3">
                  <div class="fw-9 t-sm c-ink">${u.esc(t('common.gradeLabel', { grade: myGrade }))} → ${u.esc(targetBadge)}</div>
                  <div class="t-xs fw-7 c-muted mt-1">${u.esc(lc(meta.desc, `set:gopt:${targetGrade}`))}</div>
                </div>
                <p class="t-sm fw-6 c-muted">Seluruh kurikulum, gunung, Bank Soal HOTS, Study Room, dan Liga akan disesuaikan ke <b>Kelas ${targetGrade} SMA</b>. Total XP dan lencanamu tetap aman.</p>
              </div>
              <div class="modal-foot justify-end">
                <button type="button" data-close class="btn btn-white">${u.esc(t('common.cancel'))}</button>
                <button type="button" data-confirm-grade="${targetGrade}" class="btn btn-primary">Ya, Pindah ke Kelas ${targetGrade}</button>
              </div>`,
          });
          u.$('[data-confirm-grade]', m.el)?.addEventListener('click', async (ev) => {
            ev.currentTarget.disabled = true;
            if (typeof store.changeUserGrade === 'function') await store.changeUserGrade(targetGrade);
            else store.setGrade(targetGrade, { fromSettings: true });
            m.close();
            if (EK.audio) EK.audio.summit();
            u.toast(`Berhasil beralih ke Kelas ${targetGrade} SMA!`, { type: 'success' });
            render();
          });
        });
      });

      // Learning preferences
      u.$$('[data-daily-xp]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const xp = Number(btn.getAttribute('data-daily-xp')) || 200;
          store.updateProfile({ dailyTarget: xp });
          u.toast(t('pref.savedToast'), { type: 'success', sub: `${xp} XP / hari` });
          render();
        })
      );
      u.$$('[data-qb-default]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const mode = btn.getAttribute('data-qb-default') || 'latihan';
          store.updatePrefs({ defaultQbMode: mode });
          u.toast(t('pref.savedToast'), { type: 'success' });
          render();
        })
      );
      const slider = u.$('#passingSlider', root);
      const badge = u.$('#passingValBadge', root);
      slider?.addEventListener('input', () => { if (badge) badge.textContent = `${slider.value}%`; });
      slider?.addEventListener('change', () => {
        store.updateProfile({ passingTarget: Number(slider.value) || 80 });
        u.toast(t('pref.savedToast'), { type: 'success' });
      });
      u.$$('[data-pref-toggle]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-pref-toggle');
          const nextVal = !(store.get().prefs[key] !== false);
          store.updatePrefs({ [key]: nextVal });
          if (key === 'sound' && nextVal && EK.audio) EK.audio.xp();
          if (key === 'expeditionSfx' && nextVal && EK.expeditionAudio) EK.expeditionAudio.playSfx('correct');
          if (key === 'expeditionBgm' && EK.expeditionAudio && !nextVal) EK.expeditionAudio.stopBgm();
          u.toast(t('pref.savedToast'), { type: 'info' });
          render();
        })
      );
      u.$('#testAudioBtn', root)?.addEventListener('click', () => {
        if (EK.audio) {
          const prev = S.prefs.sound;
          S.prefs.sound = true;
          EK.audio.summit();
          S.prefs.sound = prev;
        }
        u.toast('Fanfare Puncak Diputar!', { type: 'xp' });
      });

      // Browser notifications
      u.$$('[data-notif-toggle]', root).forEach((btn) =>
        btn.addEventListener('click', async () => {
          const key = btn.getAttribute('data-notif-toggle');
          const cur = (store.get().prefs.notifications || {})[key] !== false;
          const nextVal = !cur;
          store.updateNotifications({ [key]: nextVal });
          if (nextVal && EK.notifications && typeof EK.notifications.requestPermission === 'function') {
            await EK.notifications.requestPermission();
          }
          u.toast(t('pref.savedToast'), { type: 'info' });
          render();
        })
      );
      u.$('#btnTestNotif', root)?.addEventListener('click', async () => {
        if (EK.notifications && typeof EK.notifications.sendTest === 'function') {
          await EK.notifications.sendTest();
          render();
        }
      });
      u.$('#btnOpenNotifInbox', root)?.addEventListener('click', () => {
        if (EK.notifications && typeof EK.notifications.openInboxModal === 'function') {
          EK.notifications.openInboxModal();
        }
      });

      // Privacy, reports, and account deletion
      u.$$('[data-privacy-toggle]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-privacy-toggle');
          const cur = (store.get().prefs.privacy || {})[key] !== false;
          store.updatePrivacy({ [key]: !cur });
          u.toast(t('pref.savedToast'), { type: 'info' });
          render();
        })
      );
      u.$('#btnExportReport', root)?.addEventListener('click', () => {
        const curS = store.get();
        const report = {
          exportedAt: new Date().toISOString(),
          platform: 'EkoPuncak v1.6.0',
          profile: curS.user,
          level: store.level(),
          overallMasteryPct: store.overallMastery(),
          mountainProgress: curS.mountain,
          subchapterResults: curS.subchapterResults,
          badges: curS.badges,
          preferences: curS.prefs,
        };
        try {
          const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `Laporan-EkoPuncak-${(curS.user.name || 'Pendaki').replace(/\s+/g, '-')}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1200);
        } catch (e) {}
        u.toast('Laporan Belajar (.json) Diunduh!', { type: 'success' });
      });
      u.$('#btnExportPdfReport', root)?.addEventListener('click', () => {
        const curS = store.get();
        const chList = (EK.data && EK.data.curriculum && typeof EK.data.curriculum.getChaptersByGrade === 'function')
          ? EK.data.curriculum.getChaptersByGrade(myGrade)
          : [];
        if (EK.pdf && typeof EK.pdf.downloadPdf === 'function' && chList[0]) {
          EK.pdf.downloadPdf(chList[0].id, 'modul');
        }
        u.toast('Laporan Belajar (.pdf) Disiapkan!', { type: 'success', sub: `${curS.user.name} · Kelas ${myGrade}` });
      });
      u.$('#btnResetMountain', root)?.addEventListener('click', async () => {
        const ok = EK.toast && EK.toast.confirm
          ? await EK.toast.confirm({
              title: 'Reset Pos Gunung ke Basecamp?',
              message: 'Posisi pendakian akan dikembalikan ke Basecamp (Pos 0). Total XP dan lencanamu tetap aman.',
              confirmText: 'Ya, Reset Jalur',
            })
          : true;
        if (!ok) return;
        store.resetMountain();
        u.toast(t('settings.resetMountainToast'), { type: 'info' });
        render();
      });
      u.$('#btnResetProgressZero', root)?.addEventListener('click', async () => {
        const ok = EK.toast && EK.toast.confirm
          ? await EK.toast.confirm({
              title: t('settings.resetZeroTitle'),
              message: t('settings.resetZeroMsg'),
              confirmText: t('settings.resetZeroConfirm'),
              cancelText: t('common.cancel'),
              danger: true,
            })
          : true;
        if (!ok) return;
        await store.resetProgressToZero();
        u.toast(t('settings.resetZeroToast'), { type: 'info' });
        render();
      });
      u.$('#btnDeleteAccount', root)?.addEventListener('click', async () => {
        const triggerBtn = u.$('#btnDeleteAccount', root);
        if (triggerBtn && triggerBtn.dataset.loading === '1') return;
        if (triggerBtn) {
          triggerBtn.dataset.loading = '1';
          triggerBtn.disabled = true;
        }

        let secInfo = ui.secInfo;
        try {
          if (EK.db && EK.db.auth && typeof EK.db.auth.getSecurityInfo === 'function') {
            const freshInfo = await EK.db.auth.getSecurityInfo();
            if (freshInfo) {
              secInfo = freshInfo;
              ui.secInfo = freshInfo;
              ui.secLoaded = true;
            }
          }
        } catch (e) {} finally {
          if (triggerBtn) {
            triggerBtn.dataset.loading = '0';
            triggerBtn.disabled = false;
          }
        }

        const accountEmail = String((secInfo && secInfo.email) || S.user.email || '').trim().toLowerCase();
        const isOAuthOnly = Boolean(secInfo && secInfo.isOAuthOnly);
        const confirmTarget = accountEmail || t('delAcc.fallbackPhrase');
        const providerBadgeText = isOAuthOnly
          ? (secInfo && secInfo.isGoogleOnly ? t('delAcc.providerGoogle') : t('delAcc.providerOAuth'))
          : t('delAcc.providerEmailPwd');

        let busy = false;
        const onModalKeyCapture = (e) => {
          if (e.key === 'Escape' && busy) {
            e.preventDefault();
            e.stopImmediatePropagation();
          }
        };
        document.addEventListener('keydown', onModalKeyCapture, true);

        const modal = u.modal({
          id: 'deleteAccountModal',
          size: 'sm',
          dismissible: true,
          modalClass: 'del-acc-modal',
          onClose: () => {
            document.removeEventListener('keydown', onModalKeyCapture, true);
          },
          html: `
            <div class="del-acc-wrap" data-i18n-static="true">
              <div class="del-acc-head">
                <div class="del-acc-head-left">
                  <span class="ico-box rose del-acc-ico" aria-hidden="true">
                    <i data-lucide="triangle-alert" class="ic-md"></i>
                  </span>
                  <div class="min-w-0">
                    <h3 class="del-acc-title">${u.esc(t('delAcc.title'))}</h3>
                    <p class="del-acc-sub">${u.esc(t('delAcc.sub'))}</p>
                  </div>
                </div>
                <button type="button" class="del-acc-close" data-del-close aria-label="${u.esc(t('common.close'))}">
                  <i data-lucide="x" class="ic-sm" aria-hidden="true"></i>
                </button>
              </div>

              <div class="del-acc-account-pill">
                <div class="min-w-0 flex-1">
                  <div class="del-acc-acc-name truncate">${u.esc(S.user.name || t('common.climber'))}</div>
                  <div class="del-acc-acc-email truncate">${u.esc(accountEmail || t('delAcc.activeAccount'))}</div>
                </div>
                <span class="del-acc-provider-tag">${u.esc(providerBadgeText)}</span>
              </div>

              <div class="del-acc-warning" role="note">
                <p class="del-acc-warning-lead">${u.esc(t('delAcc.warningLead'))}</p>
                <ul class="del-acc-warning-list">
                  <li>${u.esc(t('delAcc.warnItem1'))}</li>
                  <li>${u.esc(t('delAcc.warnItem2'))}</li>
                  <li>${u.esc(t('delAcc.warnItem3'))}</li>
                </ul>
              </div>

              <form id="delAccForm" class="del-acc-form" autocomplete="off" novalidate>
                ${
                  !isOAuthOnly
                    ? `
                  <div class="del-acc-field">
                    <label class="del-acc-label" for="delAccPassword">${u.esc(t('delAcc.pwdLabel'))}</label>
                    <p class="del-acc-help">${u.esc(t('delAcc.pwdHelp'))}</p>
                    <div class="del-acc-pwd-row">
                      <input
                        id="delAccPassword"
                        class="input del-acc-input flex-1"
                        type="password"
                        autocomplete="current-password"
                        placeholder="${u.esc(t('delAcc.pwdPlaceholder'))}"
                        required
                      />
                      <button
                        type="button"
                        id="delAccTogglePwd"
                        class="btn btn-white btn-xs del-acc-toggle-pwd"
                        aria-label="${u.esc(t('delAcc.showPwdAria'))}"
                        aria-pressed="false"
                      >${u.esc(t('delAcc.showPwd'))}</button>
                    </div>
                  </div>
                    `
                    : `
                  <div class="del-acc-field">
                    <label class="del-acc-label" for="delAccConfirmText">
                      ${u.esc(accountEmail ? t('delAcc.retypeEmailLabel') : t('delAcc.retypePhraseLabel'))}
                    </label>
                    <p class="del-acc-help">
                      ${u.esc(t('delAcc.oauthHelp', { provider: providerBadgeText }))}
                    </p>
                    <div class="del-acc-target-box">
                      <code id="delAccTargetCode" data-no-translate="true">${u.esc(confirmTarget)}</code>
                    </div>
                    <input
                      id="delAccConfirmText"
                      class="input del-acc-input"
                      type="text"
                      autocomplete="off"
                      autocapitalize="none"
                      spellcheck="false"
                      placeholder="${u.esc(confirmTarget)}"
                      required
                    />
                  </div>
                    `
                }

                <div id="delAccError" class="del-acc-error" role="alert" hidden></div>

                <div class="del-acc-actions">
                  <button type="button" id="delAccCancelBtn" class="btn btn-secondary btn-sm del-acc-btn-cancel">
                    ${u.esc(t('common.cancel'))}
                  </button>
                  <button type="submit" id="delAccSubmitBtn" class="btn btn-danger btn-sm del-acc-btn-submit" disabled>
                    <i data-lucide="trash-2" class="ic-xs" aria-hidden="true"></i>
                    <span id="delAccSubmitLabel">${u.esc(t('delAcc.confirmBtn'))}</span>
                  </button>
                </div>
              </form>
            </div>
          `,
        });

        const modalEl = modal.el;
        const formEl = modalEl.querySelector('#delAccForm');
        const pwdEl = modalEl.querySelector('#delAccPassword');
        const togglePwdBtn = modalEl.querySelector('#delAccTogglePwd');
        const confirmEl = modalEl.querySelector('#delAccConfirmText');
        const errEl = modalEl.querySelector('#delAccError');
        const cancelBtn = modalEl.querySelector('#delAccCancelBtn');
        const closeBtn = modalEl.querySelector('[data-del-close]');
        const submitBtn = modalEl.querySelector('#delAccSubmitBtn');
        const submitLbl = modalEl.querySelector('#delAccSubmitLabel');

        const showError = (msg) => {
          if (!errEl) return;
          if (!msg) {
            errEl.textContent = '';
            errEl.hidden = true;
            return;
          }
          errEl.textContent = String(msg);
          errEl.hidden = false;
        };

        const syncSubmitEnabled = () => {
          if (!submitBtn) return;
          if (busy) {
            submitBtn.disabled = true;
            return;
          }
          if (!isOAuthOnly) {
            const val = pwdEl ? pwdEl.value : '';
            submitBtn.disabled = val.length === 0;
          } else {
            const val = confirmEl ? confirmEl.value.trim().toLowerCase() : '';
            submitBtn.disabled = !val || val !== confirmTarget.toLowerCase();
          }
        };

        const setBusy = (nextBusy) => {
          busy = Boolean(nextBusy);
          if (pwdEl) pwdEl.disabled = busy;
          if (confirmEl) confirmEl.disabled = busy;
          if (togglePwdBtn) togglePwdBtn.disabled = busy;
          if (cancelBtn) cancelBtn.disabled = busy;
          if (closeBtn) closeBtn.disabled = busy;
          if (submitLbl) submitLbl.textContent = busy ? t('delAcc.busyLabel') : t('delAcc.confirmBtn');
          syncSubmitEnabled();
        };

        const safeClose = () => {
          if (busy) return;
          modal.close();
        };

        // Prevent backdrop click from closing the modal while deletion is in flight
        ['click', 'mousedown'].forEach((evtName) => {
          modal.wrap.addEventListener(evtName, (e) => {
            if (e.target === modal.wrap && busy) {
              e.stopPropagation();
              e.preventDefault();
            }
          }, true);
        });

        closeBtn?.addEventListener('click', safeClose);
        cancelBtn?.addEventListener('click', safeClose);

        togglePwdBtn?.addEventListener('click', () => {
          if (!pwdEl) return;
          const revealing = pwdEl.type === 'password';
          pwdEl.type = revealing ? 'text' : 'password';
          togglePwdBtn.textContent = revealing ? t('delAcc.hidePwd') : t('delAcc.showPwd');
          togglePwdBtn.setAttribute('aria-pressed', revealing ? 'true' : 'false');
          togglePwdBtn.setAttribute('aria-label', revealing ? t('delAcc.hidePwdAria') : t('delAcc.showPwdAria'));
        });

        pwdEl?.addEventListener('input', () => {
          showError('');
          syncSubmitEnabled();
        });
        confirmEl?.addEventListener('input', () => {
          showError('');
          syncSubmitEnabled();
        });

        formEl?.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (busy) return;
          showError('');

          if (!isOAuthOnly) {
            if (!pwdEl || !pwdEl.value) {
              showError(t('delAcc.errPwdEmpty'));
              pwdEl?.focus();
              return;
            }
          } else {
            const typed = confirmEl ? confirmEl.value.trim().toLowerCase() : '';
            if (!typed || typed !== confirmTarget.toLowerCase()) {
              showError(t('delAcc.errPhraseMismatch', { target: confirmTarget }));
              confirmEl?.focus();
              return;
            }
          }

          if (!EK.db || !EK.db.auth || typeof EK.db.auth.deleteAccount !== 'function') {
            showError(t('delAcc.errUnavailable'));
            return;
          }

          setBusy(true);
          let res = null;
          try {
            res = await EK.db.auth.deleteAccount({
              userId: S.user.id,
              email: accountEmail,
              password: isOAuthOnly ? '' : (pwdEl ? pwdEl.value : ''),
              confirmText: isOAuthOnly ? (confirmEl ? confirmEl.value.trim() : '') : '',
            });
          } catch (err) {
            res = {
              ok: false,
              code: 'UNEXPECTED',
              error: t('delAcc.errUnexpected'),
            };
          }

          if (!res || res.ok !== true) {
            setBusy(false);
            showError((res && res.error) || t('delAcc.errFailed'));
            if (!isOAuthOnly && pwdEl) {
              pwdEl.focus();
              pwdEl.select();
            } else if (confirmEl) {
              confirmEl.focus();
            }
            return;
          }

          // Only show success toast and redirect once re-auth and server-side deletion succeed
          busy = false;
          modal.close();
          u.toast(t('delAcc.successToast'), { type: 'info', duration: 1500 });
          setTimeout(() => { window.location.replace('login.html'); }, 500);
        });

        setTimeout(() => {
          if (!isOAuthOnly) pwdEl?.focus();
          else confirmEl?.focus();
        }, 60);
      });

      // Theme mode (light / dark)
      u.$$('[data-set-theme]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const mode = btn.getAttribute('data-set-theme') || 'light';
          const out = store.setThemeMode(mode);
          const resolved = (out && out.resolved) || (mode === 'dark' ? 'dark' : 'light');
          const lbl = resolved === 'dark' ? t('theme.dark') : t('theme.light');
          u.toast(t('theme.toastChanged', { theme: lbl }), { type: 'success' });
          render();
        })
      );

      // Language selector (27 locales)
      const searchEl = u.$('#langSearchInput', root);
      searchEl?.addEventListener('input', (e) => {
        ui.langSearch = e.target.value || '';
        const host = u.$('#langRegionsHost', root);
        if (!host) return;
        const curLang = store.get().prefs.language_code || 'id';
        const q = ui.langSearch.trim().toLowerCase();
        const regions = (EK.i18n && EK.i18n.REGIONS) || [];
        const allLangs = (EK.i18n && EK.i18n.LANGUAGES) || [];
        const nextHtml = regions.map((reg) => {
          const list = allLangs.filter((l) => l.region === reg.id && (!q || l.name.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q) || l.code.toLowerCase().includes(q) || reg.fallback.toLowerCase().includes(q)));
          if (!list.length) return '';
          return `
            <div class="lang-region-section" data-lang-region="${reg.id}">
              <div class="lang-region-head"><i data-lucide="globe" class="ic-xs"></i><span>${u.esc(t(reg.labelKey))} (${list.length})</span></div>
              <div class="lang-grid">
                ${list.map((l) => `
                  <button type="button" class="lang-item ${l.code === curLang ? 'is-active' : ''}" data-set-lang="${l.code}" data-no-translate="true">
                    <span class="lang-flag" data-no-translate="true">${l.flag}</span>
                    <span class="lang-name" data-no-translate="true">${u.esc(l.name)}</span>
                    ${l.code === curLang ? '<span class="lang-check" data-no-translate="true">✓</span>' : ''}
                  </button>`).join('')}
              </div>
            </div>`;
        }).filter(Boolean).join('');
        host.innerHTML = nextHtml || `<div class="well p-4 text-center t-sm fw-7 c-muted">${u.esc(t('settings.langNotFound'))}</div>`;
        bindLanguageClicks(host);
      });

      function bindLanguageClicks(scope) {
        u.$$('[data-set-lang]', scope).forEach((btn) =>
          btn.addEventListener('click', () => {
            const code = btn.getAttribute('data-set-lang') || 'id';
            ui.langSearch = '';
            const meta = store.setLanguage(code);
            u.toast(t('lang.toastChanged', { lang: `${meta.flag || ''} ${meta.name || code}`.trim() }), {
              type: 'success',
            });
            render();
          })
        );
      }
      bindLanguageClicks(root);

      // Accessibility options
      u.$$('[data-a11y-size]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const sz = btn.getAttribute('data-a11y-size') || 'normal';
          store.updateAccessibility({ textSize: sz });
          u.toast(t('pref.savedToast'), { type: 'info', sub: `${t('a11y.textSize')}: ${t(`a11y.${sz}`)}` });
          render();
        })
      );
      u.$$('[data-a11y-toggle]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-a11y-toggle');
          const cur = Boolean((store.get().prefs.accessibility || {})[key]);
          store.updateAccessibility({ [key]: !cur });
          u.toast(t('pref.savedToast'), { type: 'info' });
          render();
        })
      );

      // Offline downloads & cache
      u.$$('[data-open-offline-pdf]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const chId = btn.getAttribute('data-open-offline-pdf');
          const docType = btn.getAttribute('data-pdf-type') || 'modul';
          if (EK.pdf && typeof EK.pdf.openReader === 'function' && chId) {
            EK.pdf.openReader(chId, docType);
          }
        })
      );
      u.$('#btnClearOfflineCache', root)?.addEventListener('click', () => {
        store.clearOfflineCache();
        u.toast(t('offline.cacheCleared'), { type: 'success' });
        render();
      });

      // Help center & guide modal
      u.$('[data-open-raka-guide]', root)?.addEventListener('click', () => {
        if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
          EK.onboarding.openGuideModal();
        }
      });
      u.$$('[data-faq-toggle]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-faq-toggle');
          if (ui.openFaq.has(id)) ui.openFaq.delete(id);
          else ui.openFaq.add(id);
          render();
        })
      );

      // Feedback form -> POST /api/feedback
      u.$$('[data-fb-cat]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const msgEl = u.$('#fbMessageInput', root);
          if (msgEl) ui.feedbackMessage = msgEl.value;
          ui.feedbackCategory = btn.getAttribute('data-fb-cat') || 'feature';
          render();
        })
      );
      u.$$('[data-fb-star]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const msgEl = u.$('#fbMessageInput', root);
          if (msgEl) ui.feedbackMessage = msgEl.value;
          ui.feedbackRating = Number(btn.getAttribute('data-fb-star')) || 5;
          render();
        })
      );
      u.$('#fbMessageInput', root)?.addEventListener('input', (e) => {
        ui.feedbackMessage = e.target.value || '';
        const counter = u.$('#fbCharCounter', root);
        if (counter) {
          const len = ui.feedbackMessage.trim().length;
          counter.textContent = t('feedback.charCount', { count: len });
        }
      });
      u.$('#feedbackForm', root)?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (ui.feedbackBusy) return;
        const msgEl = u.$('#fbMessageInput', root);
        const message = (msgEl ? msgEl.value : ui.feedbackMessage).trim();
        ui.feedbackMessage = msgEl ? msgEl.value : ui.feedbackMessage;

        if (message.length < 10) {
          const errTxt = t('feedback.errMinLength');
          ui.feedbackStatus = { type: 'error', text: errTxt };
          u.toast(errTxt, { type: 'error' });
          render();
          return;
        }
        if (message.length > 2000) {
          const errTxt = t('feedback.errMaxLength');
          ui.feedbackStatus = { type: 'error', text: errTxt };
          u.toast(errTxt, { type: 'error' });
          render();
          return;
        }

        ui.feedbackBusy = true;
        ui.feedbackStatus = null;
        render();

        const res = await store.submitFeedback({
          category: ui.feedbackCategory,
          rating: ui.feedbackRating,
          message,
          currentView: 'settings:feedback',
        });

        ui.feedbackBusy = false;
        if (res && res.ok) {
          ui.feedbackMessage = '';
          ui.feedbackCategory = 'feature';
          ui.feedbackRating = 5;
          ui.feedbackStatus = { type: 'success', text: t('feedback.sent') };
          if (EK.audio) EK.audio.correct();
          u.toast(t('feedback.sent'), { type: 'success' });
        } else {
          const errTxt = mapFeedbackErr(res, t);
          ui.feedbackStatus = { type: 'error', text: errTxt };
          u.toast(errTxt, { type: 'error' });
        }
        render();
      });

      /* Footer Logout */
      u.$('#btnLogoutAccount', root)?.addEventListener('click', async () => {
        const ok = EK.toast && EK.toast.confirm
          ? await EK.toast.confirm({
              title: t('settings.logoutConfirmTitle'),
              message: t('settings.logoutConfirmMsg'),
              confirmText: t('settings.logoutConfirmBtn'),
              cancelText: t('common.cancel'),
              danger: true,
            })
          : true;
        if (!ok) return;
        if (EK.authGuard) await EK.authGuard.logout();
        else window.location.href = 'login.html';
      });
    }

    const offTheme = typeof store.on === 'function'
      ? store.on('theme', () => { if (!destroyed) render(); })
      : null;
    const offLang = typeof store.on === 'function'
      ? store.on('language', () => { if (!destroyed) render(); })
      : null;
    const offProfile = typeof store.on === 'function'
      ? store.on('profile', () => { if (!destroyed && ui.activePanel === 'profile') render(); })
      : null;
    const offMonetization =
      EK.monetization && typeof EK.monetization.subscribe === 'function'
        ? EK.monetization.subscribe((snap) => {
            if (destroyed || ui.activePanel !== 'profile') return;
            const planSlot = u.$('#settingsMonetizationSlot', root);
            if (planSlot && EK.monetizationUi) {
              EK.monetizationUi.renderProfilePlanCard(planSlot, snap);
            }
          })
        : null;
    const onProgressUpdated = () => {
      if (destroyed) return;
      const ae = typeof document !== 'undefined' ? document.activeElement : null;
      if (ae && root && root.contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      render();
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('eko:progress-updated', onProgressUpdated);
    }

    render();
    refreshSecurityInfo();

    return function cleanup() {
      destroyed = true;
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('eko:progress-updated', onProgressUpdated);
      }
      if (typeof offTheme === 'function') offTheme();
      if (typeof offLang === 'function') offLang();
      if (typeof offProfile === 'function') offProfile();
      if (typeof offMonetization === 'function') offMonetization();
    };
  };
})();
