// Mountain expedition map and checkpoint quiz view (#mountain)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const store = EK.store;
  const KEYS = ['A', 'B', 'C', 'D', 'E'];

  function renderStarIndicator(stars, iconStarsUrl) {
    const n = Math.max(0, Math.min(3, Number(stars) || 0));
    if (n === 3 && iconStarsUrl) {
      return `<span class="mtn-stars-row" title="3/3 Bintang Sempurna"><img src="${u.esc(iconStarsUrl)}" alt="3 Bintang" class="mtn-stars-img" /><span style="color:#FDE68A;font-size:11px;font-weight:900">3★</span></span>`;
    }
    return `<span class="mtn-stars-row" title="${n}/3 Bintang">${[1, 2, 3]
      .map((i) => `<span class="mtn-star-dot ${i <= n ? 'earned' : 'empty'}">★</span>`)
      .join('')}</span>`;
  }

  function formatConquestDate(isoStr) {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    if (!isoStr) return t('mtn.conqueredLabel');
    if (EK.i18n && typeof EK.i18n.formatDate === 'function') {
      const formatted = EK.i18n.formatDate(isoStr);
      if (formatted) return formatted;
    }
    try {
      const dt = new Date(isoStr);
      if (Number.isNaN(dt.getTime())) return t('mtn.conqueredLabel');
      const lang = (EK.i18n && EK.i18n.getLanguage && EK.i18n.getLanguage()) || 'id';
      return dt.toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return t('mtn.conqueredLabel');
    }
  }

  function renderSourceLineHtml(q) {
    if (!q) return '';
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const stCanonical = q.sourceType || '';
    const stLegacy = q.source_type || 'ai_generated';
    const diffStars = Number(q.difficulty) || Math.min(5, Math.max(1, Math.ceil((Number(q.difficulty_level) || 2) / 2)));
    const label = q.sourceLabel || q.source_label || q.source_name || t('nav.questionBank');
    const safeLink = q.source_url && u && typeof u.safeUrl === 'function' ? u.safeUrl(q.source_url) : '';
    const linkHtml = safeLink
      ? `<a href="${u.esc(safeLink)}" target="_blank" rel="noopener noreferrer" class="mtn-source-link"><i data-lucide="external-link" class="ic-xs"></i><span>${u.esc(t('common.openSource'))}</span></a>`
      : '';

    if (stCanonical === 'buku_paket' || stLegacy === 'textbook') {
      return `
        <div class="mtn-source-line official" data-question-source="buku_paket">
          <span class="flex items-center gap-2"><i data-lucide="book-open" class="ic-sm"></i><span>${u.esc(t('qb.sourceTextbook'))}: ${u.esc(label)}</span></span>
          ${linkHtml}
        </div>`;
    }
    if (stCanonical === 'arsip_internet' || stLegacy === 'official_archive' || stLegacy === 'internet_archive') {
      return `
        <div class="mtn-source-line official" data-question-source="arsip_internet">
          <span class="flex items-center gap-2"><i data-lucide="file-text" class="ic-sm"></i><span>${u.esc(t('common.source'))}: ${u.esc(label)}</span></span>
          ${linkHtml}
        </div>`;
    }
    if (stLegacy === 'parametric_dynamic') {
      return `
        <div class="mtn-source-line parametric" data-question-source="adaptif_ai">
          <span class="flex items-center gap-2"><i data-lucide="calculator" class="ic-sm"></i><span>${u.esc(label)} • ${diffStars}/5</span></span>
        </div>`;
    }
    return `
      <div class="mtn-source-line ai" data-question-source="adaptif_ai">
        <span class="flex items-center gap-2"><i data-lucide="sparkles" class="ic-sm"></i><span>${u.esc(label)} • ${diffStars}/5</span></span>
      </div>`;
  }

  function buildVerticalCurvePath(pts) {
    if (!pts || pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i += 1) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const cy = (p0.y + p1.y) / 2;
      d += ` C ${p0.x} ${cy}, ${p1.x} ${cy}, ${p1.x} ${p1.y}`;
    }
    return d;
  }

  function renderAvatarHtml(userObj, size = 56, opts = {}) {
    if (EK.avatarStudio && typeof EK.avatarStudio.renderUserAvatar === 'function') {
      return EK.avatarStudio.renderUserAvatar(userObj, size, opts);
    }
    return u.renderUserAvatar(userObj, size);
  }

  EK.views.mountain = function (root) {
    const exp = EK.mountainsExpedition;
    const manifest = EK.mountainManifest;
    const hybrid = EK.hybridQuestions;
    const stories = EK.expeditionStories;
    const audio = EK.expeditionAudio;

    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const getCurLang = () => (store.get().prefs && store.get().prefs.language_code) || (EK.i18n && EK.i18n.getLanguage ? EK.i18n.getLanguage() : 'id');
    const locMtnName = (mtnOrName) =>
      EK.i18n && typeof EK.i18n.localizeMountainName === 'function'
        ? EK.i18n.localizeMountainName(mtnOrName)
        : (typeof mtnOrName === 'object' && mtnOrName ? mtnOrName.name : String(mtnOrName || ''));
    const locMtnCountry = (country) =>
      EK.i18n && typeof EK.i18n.localizeMountainCountry === 'function'
        ? EK.i18n.localizeMountainCountry(country)
        : String(country || '');
    const locElev = (meters, unit = 'mdpl') =>
      EK.i18n && typeof EK.i18n.localizeElevation === 'function'
        ? EK.i18n.localizeElevation(meters, unit)
        : `${Number(meters || 0).toLocaleString('id-ID')} ${unit || 'mdpl'}`;
    const locLvTitle = (lv) => {
      if (!lv) return '';
      const k = `mtn.lv.${lv.level}.title`;
      const v = t(k);
      return v && v !== k ? v : lv.title;
    };
    const locLvSub = (lv) => {
      if (!lv) return '';
      const k = `mtn.lv.${lv.level}.sub`;
      const v = t(k);
      return v && v !== k ? v : lv.subtitle;
    };
    const locReward = (mtnOrId, fallbackName = '') => {
      const id = typeof mtnOrId === 'object' && mtnOrId ? mtnOrId.id : String(mtnOrId || '');
      const fb = (typeof mtnOrId === 'object' && mtnOrId ? mtnOrId.unlockAvatarRewardName : '') || fallbackName;
      if (!id) return fb;
      const k = `mtn.rew.${id}`;
      const v = t(k);
      return v && v !== k ? v : fb;
    };
    const trAttr = (sourceText, opts = {}) => {
      const lang = getCurLang();
      if (lang === 'id' || opts.showOriginal || !sourceText || !EK.contentTranslator || typeof EK.contentTranslator.trAttrs !== 'function') return '';
      const raw = EK.contentTranslator.trAttrs(sourceText, { ...opts, lang });
      return raw ? ` ${raw}` : '';
    };
    const lc = (txt, id) => {
      const lang = getCurLang();
      if (!txt || lang === 'id') return txt || '';
      if (EK.contentTranslator && typeof EK.contentTranslator.getText === 'function') {
        return EK.contentTranslator.getText(id || null, txt, { lang, autoQueue: false });
      }
      return EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, id || null, { lang }) : txt;
    };
    const trQ = (qObj, showOrig = false) => {
      const lang = getCurLang();
      if (!qObj || lang === 'id' || showOrig) return qObj;
      if (EK.contentTranslator && typeof EK.contentTranslator.translateQuestion === 'function') {
        return EK.contentTranslator.translateQuestion(qObj, { lang, showOriginal: false, autoQueue: false });
      }
      return qObj;
    };

    if (!exp || !manifest || !hybrid) {
      root.innerHTML = `<div class="card card-pad"><p class="fw-7 c-muted">${u.esc(t('common.translating'))}</p></div>`;
      return;
    }

    const getMyGrade = () =>
      typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11);

    let activeMountainId = null;
    let pendingAutoFocusPos = null;
    if (EK.onboardingMountainTarget && typeof EK.onboardingMountainTarget === 'object') {
      const targetId = EK.onboardingMountainTarget.mountainId || 'wycheproof';
      if (exp.MOUNTAIN_BY_ID && exp.MOUNTAIN_BY_ID[targetId]) {
        activeMountainId = targetId;
        pendingAutoFocusPos = Number(EK.onboardingMountainTarget.autoFocusPos) || 1;
      }
      EK.onboardingMountainTarget = null;
    }
    let activeFilter = 'all';
    let celebrateVictory = false;
    let destroyed = false;

    // Speedrun stopwatch singleton (starts stopped at 00:00.00)
    let swRunning = false;
    let swElapsedMs = 0;
    let swLastTick = 0;

    const stopStopwatch = () => {
      if (typeof window !== 'undefined' && window.__ekoMountainTimerId) {
        clearInterval(window.__ekoMountainTimerId);
        window.__ekoMountainTimerId = null;
      }
      swRunning = false;
    };

    const updateStopwatchDom = () => {
      const el = u.$('[data-stopwatch]', root);
      if (el) el.textContent = u.fmtStopwatch(swElapsedMs);
      const btn = u.$('[data-toggle-timer]', root);
      if (btn) {
        btn.setAttribute('data-timer-running', swRunning ? '1' : '0');
        btn.innerHTML = `<i data-lucide="${swRunning ? 'pause' : 'play'}"></i>`;
        u.icons(btn);
      }
    };

    const startStopwatch = () => {
      stopStopwatch();
      if (destroyed) return;
      swRunning = true;
      swLastTick = Date.now();
      window.__ekoMountainTimerId = setInterval(() => {
        if (destroyed || !swRunning) {
          stopStopwatch();
          return;
        }
        const now = Date.now();
        swElapsedMs += Math.max(0, now - swLastTick);
        swLastTick = now;
        const el = u.$('[data-stopwatch]', root);
        if (el) el.textContent = u.fmtStopwatch(swElapsedMs);
      }, 60);
      updateStopwatchDom();
    };

    const resetStopwatch = () => {
      stopStopwatch();
      swElapsedMs = 0;
      updateStopwatchDom();
    };

    stopStopwatch();

    const getPrefs = () => (store.get && store.get().prefs) || {};
    const isStoriesEnabled = () => getPrefs().showExpeditionStories !== false;
    const isSfxOn = () => getPrefs().expeditionSfx !== false;
    const isBgmOn = () => getPrefs().expeditionBgm !== false;

    const renderAudioButtonsHtml = (isLightSurface = false) => {
      const sfxOn = isSfxOn();
      const bgmOn = isBgmOn();
      const clsExtra = isLightSurface ? 'light-surface' : '';
      return `
        <div class="mtn-audio-bar">
          <button type="button" class="mtn-audio-pill ${clsExtra} ${sfxOn ? 'on' : ''}" data-toggle-exp-sfx aria-pressed="${sfxOn}" title="${u.esc(t(sfxOn ? 'mtn.sfxOn' : 'mtn.sfxOff'))}">
            <i data-lucide="${sfxOn ? 'volume-2' : 'volume-x'}" class="ic-xs"></i>
            <span>${u.esc(t(sfxOn ? 'mtn.sfxOn' : 'mtn.sfxOff'))}</span>
          </button>
          <button type="button" class="mtn-audio-pill ${clsExtra} ${bgmOn ? 'on' : ''}" data-toggle-exp-bgm aria-pressed="${bgmOn}" title="${u.esc(bgmOn ? 'BGM 22%' : t('mtn.bgmOff'))}">
            <i data-lucide="${bgmOn ? 'music' : 'music-2'}" class="ic-xs"></i>
            <span>${u.esc(bgmOn ? 'BGM 22%' : t('mtn.bgmOff'))}</span>
          </button>
        </div>`;
    };

    const bindAudioToggleButtons = (zoneLevel = 1) => {
      const sfxBtn = u.$('[data-toggle-exp-sfx]', root);
      if (sfxBtn) {
        sfxBtn.addEventListener('click', () => {
          const next = !isSfxOn();
          store.updatePrefs({ expeditionSfx: next });
          if (next && audio) audio.playSfx('step_pos');
          render();
        });
      }
      const bgmBtn = u.$('[data-toggle-exp-bgm]', root);
      if (bgmBtn) {
        bgmBtn.addEventListener('click', () => {
          const next = !isBgmOn();
          store.updatePrefs({ expeditionBgm: next });
          if (audio) {
            if (next) audio.startBgm(zoneLevel);
            else audio.stopBgm();
          }
          render();
        });
      }
    };

    const renderOfficialRakaHtml = (size = 54, mood = 'wave') => {
      if (EK.rakaMascot && typeof EK.rakaMascot.render === 'function') {
        return EK.rakaMascot.render(size, mood);
      }
      if (typeof window.renderRakaMascot === 'function') {
        return window.renderRakaMascot(size, mood);
      }
      return '';
    };

    // Progressive story intro modal (Raka + user avatar)
    const openStoryDialogModal = ({ badge, title, lines = [], fact = '', econLink = '', tone = 'casual', ctaLabel = 'Lanjut Mendaki!', onComplete }) => {
      if (!stories || !lines.length) {
        if (typeof onComplete === 'function') onComplete();
        return;
      }
      const userObj = store.get().user;
      let finishedCalled = false;
      const doneOnce = () => {
        if (finishedCalled) return;
        finishedCalled = true;
        if (typeof onComplete === 'function') onComplete();
      };

      const m = u.modal({
        id: 'mountain-story-modal',
        size: 'md',
        dismissible: true,
        onClose: doneOnce,
        html: `
          <div class="mtn-story-box" data-story-modal-body>
            <div class="mtn-story-head">
              <div>
                <span class="badge t-green"${trAttr(badge || 'Cerita Ekspedisi')}>${u.esc(lc(badge || 'Cerita Ekspedisi', `mtn:sb:${badge}`))}</span>
                <h3 class="h-card c-ink mt-1" style="margin-bottom:0"${trAttr(title || 'Catatan Raka')}>${u.esc(lc(title || 'Catatan Raka', `mtn:st:${title}`))}</h3>
              </div>
              <button type="button" class="btn btn-white btn-sm" data-story-skip data-close-modal>
                <span>${u.esc(t('common.skip'))}</span>
                <i data-lucide="skip-forward" class="ic-xs"></i>
              </button>
            </div>

            <div class="mtn-story-stage">
              ${lines.map((ln, li) => {
                const isUser = ln.speaker === 'user';
                const rakaMood = ln.pose === 'pose_celebrate'
                  ? 'happy'
                  : ln.pose === 'pose_think'
                  ? 'think'
                  : ln.pose === 'pose_ready' || tone === 'epic'
                  ? 'epic'
                  : 'wave';
                const av = isUser
                  ? renderAvatarHtml(userObj, 56, { pose: ln.pose || 'pose_ready' })
                  : renderOfficialRakaHtml(56, rakaMood);
                const speakerName = isUser ? (u.nickName ? u.nickName(userObj.name, t('common.you')) : (userObj.name || t('common.you')).split(' ')[0]) : 'Raka';
                return `
                  <div class="mtn-story-line ${isUser ? 'is-user' : 'is-raka'}">
                    <div style="flex-shrink:0">${av}</div>
                    <div class="mtn-story-bubble">
                      <div class="t-xs fw-9 mb-1" style="color:${isUser ? '#4F46E5' : '#059669'}">${u.esc(speakerName)}</div>
                      <div${trAttr(ln.text)}>${u.esc(lc(ln.text, `mtn:sl:${title}:${li}`))}</div>
                    </div>
                  </div>`;
              }).join('')}
            </div>

            ${fact ? `
              <div class="card card-pad-sm" style="border-color:rgba(16,185,129,0.4);background:rgba(16,185,129,0.06)">
                <div class="t-xs fw-9" style="color:#059669"${trAttr('FAKTA UNIK & KAITAN EKONOMI')}>${u.esc(lc('FAKTA UNIK & KAITAN EKONOMI', 'mtn:factLbl'))}</div>
                <p class="t-xs fw-7 c-ink mt-1" style="margin-bottom:4px;line-height:1.5"${trAttr(fact)}>${u.esc(lc(fact, `mtn:fact:${title}`))}</p>
                ${econLink ? `<p class="t-xs fw-6 c-muted" style="margin:0;line-height:1.45"${trAttr(econLink)}>${u.esc(lc(econLink, `mtn:econ:${title}`))}</p>` : ''}
              </div>` : ''}

            <div class="flex justify-end">
              <button type="button" class="btn btn-primary" data-story-continue>
                <span>${u.esc(ctaLabel || t('mtn.continueBtn'))}</span>
                <i data-lucide="arrow-right"></i>
              </button>
            </div>
          </div>`,
      });
      u.icons(m.el);
      const storyLang = getCurLang();
      if (storyLang !== 'id' && EK.contentTranslator && typeof EK.contentTranslator.ensureTranslated === 'function') {
        EK.contentTranslator.bindExplicitElements(m.el, storyLang);
        const storyTexts = [badge, title, fact, econLink, ...lines.map((l) => l && l.text)].filter(Boolean);
        EK.contentTranslator.ensureTranslated(storyTexts, { lang: storyLang, scopeId: 'mtn-story', priority: 'high' }).catch(() => {});
      }
      const contBtn = u.$('[data-story-continue]', m.el);
      if (contBtn) {
        contBtn.addEventListener('click', () => {
          if (audio) audio.playSfx('step_pos');
          m.close();
          doneOnce();
        });
      }
      const skipBtn = u.$('[data-story-skip]', m.el);
      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          m.close();
          doneOnce();
        });
      }
    };

    // Summit passport celebration modal
    const openSummitPassportCelebrationModal = (mountain, resultInfo) => {
      if (!mountain) return;
      const userObj = store.get().user;
      const mStory = stories ? stories.getMountainStory(mountain.id) : null;
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconChest = manifest.iconUrl('icon_chest');
      const rewardImg =
        mountain.unlockAvatarRewardId && EK.avatarManifest && typeof EK.avatarManifest.assetUrl === 'function'
          ? EK.avatarManifest.assetUrl(mountain.unlockAvatarRewardId)
          : '';
      const starsEarned = Number(resultInfo && resultInfo.mountainStars) || Number(resultInfo && resultInfo.posStars) || 1;
      const dateStr = formatConquestDate(resultInfo && resultInfo.conqueredAt);

      if (audio) {
        audio.playSfx('summit_fanfare');
        if (resultInfo && resultInfo.conqueredNow) {
          setTimeout(() => audio.playSfx('chest_unlock'), 420);
        }
      }

      const m = u.modal({
        id: 'mountain-passport-celebration-modal',
        size: 'lg',
        dismissible: true,
        html: `
          <div class="stack-4" data-passport-celebration>
            <div class="flex items-center justify-between gap-2">
              <span class="badge t-gold"><i data-lucide="award" class="ic-xs"></i><span>${u.esc(t('mtn.passportBtn').toUpperCase())}</span></span>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-passport-hero">
              <img src="${u.esc(manifest.cardUrl(mountain.cardImageKey))}" alt="${u.esc(locMtnName(mountain))}" class="mtn-passport-bg" />
              <div class="mtn-passport-hero-grid">
                <img src="${u.esc(manifest.cardUrl(mountain.cardImageKey))}" alt="${u.esc(locMtnName(mountain))}" style="width:100%;aspect-ratio:420/660;object-fit:cover;border-radius:16px;border:2px solid rgba(251,191,36,0.7);box-shadow:0 12px 26px rgba(0,0,0,0.45)" />

                <div class="stack-3">
                  <div class="flex items-center gap-3 flex-wrap">
                    <div style="flex-shrink:0">${renderAvatarHtml(userObj, 82, { pose: 'pose_celebrate' })}</div>
                    <div class="mtn-passport-stamp">
                      <div class="t-xs fw-9" style="letter-spacing:0.08em;color:#FDE68A">${u.esc(t('mtn.conqueredLabel').toUpperCase())}</div>
                      <div class="h-card" style="color:#FFFFFF;margin:2px 0">${u.esc(locMtnName(mountain))}</div>
                      <div class="t-xs fw-8" style="color:#A7F3D0">${u.esc(locMtnCountry(mountain.country))} • ${u.esc(exp.formatElevation(mountain))}</div>
                      <div class="mt-1">${renderStarIndicator(starsEarned, iconStars)}</div>
                      <div class="t-xs fw-7 mt-1" style="color:#CBD5E1">${u.esc(dateStr)}</div>
                    </div>
                  </div>

                  ${mStory && mStory.fact ? `
                    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(255,255,255,0.18);font-size:12.5px;line-height:1.5;color:#E2E8F0">
                      ${renderOfficialRakaHtml(44, 'happy')}
                      <div><b style="color:#6EE7B7">Raka:</b> <span${trAttr(mStory.fact)}>${u.esc(lc(mStory.fact, `mtn:mfact:${mountain.id}`))}</span></div>
                    </div>` : ''}

                  <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:rgba(245,158,11,0.18);border:1.5px solid rgba(251,191,36,0.65)">
                    <img src="${u.esc(iconChest)}" alt="Reward" style="width:46px;height:46px;object-fit:contain;flex-shrink:0" />
                    ${rewardImg ? `<img src="${u.esc(rewardImg)}" alt="${u.esc(locReward(mountain))}" class="mtn-reward-icon-tile" style="width:52px;height:52px;padding:4px" />` : ''}
                    <div>
                      <div class="t-xs fw-9" style="color:#FDE68A">${u.esc(t('mtn.statRewards').toUpperCase())}</div>
                      <div class="fw-9" style="color:#FFFFFF;font-size:15px">${u.esc(locReward(mountain))}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between flex-wrap gap-2">
              <button type="button" class="btn btn-white" data-open-passport-book>
                <i data-lucide="book-open"></i><span>${u.esc(t('mtn.passportBtn'))}</span>
              </button>
              <button type="button" class="btn btn-primary" data-close-modal>
                <i data-lucide="compass"></i><span>${u.esc(t('mtn.backToMap'))}</span>
              </button>
            </div>
          </div>`,
      });
      u.icons(m.el);
      if (mStory && mStory.fact && getCurLang() !== 'id' && EK.contentTranslator && typeof EK.contentTranslator.ensureTranslated === 'function') {
        EK.contentTranslator.bindExplicitElements(m.el, getCurLang());
        EK.contentTranslator.ensureTranslated([mStory.fact], { lang: getCurLang(), scopeId: 'mtn-passport', priority: 'low' }).catch(() => {});
      }
      const bookBtn = u.$('[data-open-passport-book]', m.el);
      if (bookBtn) {
        bookBtn.addEventListener('click', () => {
          m.close();
          openPassportBookModal();
        });
      }
    };

    // Summit passport stamp collection modal
    const openPassportBookModal = () => {
      const prog = store.getExpeditionProgress();
      const summary = exp.summarizeExpedition(prog);
      const userObj = store.get().user;
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconChest = manifest.iconUrl('icon_chest');

      const m = u.modal({
        id: 'mountain-passport-book-modal',
        size: 'lg',
        dismissible: true,
        html: `
          <div class="stack-4" data-passport-book>
            <div class="flex items-center justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-3">
                ${renderAvatarHtml(userObj, 52, { pose: 'pose_celebrate' })}
                <div>
                  <div class="t-xs fw-9 c-green">${u.esc(t('mtn.passportBtn').toUpperCase())}</div>
                  <h3 class="h-card c-ink" style="margin:0">${u.esc(t('mtn.passportBtn'))} (${summary.conqueredCount}/${summary.totalMountains}) • ${summary.totalStars}/${summary.maxStars} ★</h3>
                </div>
              </div>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-passport-grid" data-i18n-static="true">
              ${exp.MOUNTAINS.map((mtn) => {
                const entry = exp.getMountainEntry(prog, mtn.id);
                const stamped = entry.stars >= 1;
                const dispName = locMtnName(mtn);
                const dispRew = locReward(mtn);
                return `
                  <div class="mtn-stamp-slot ${stamped ? 'stamped' : ''}" data-passport-slot="${u.esc(mtn.id)}">
                    <img src="${u.esc(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.esc(dispName)}" class="mtn-stamp-thumb ${stamped ? '' : 'locked-img'}" loading="lazy" />
                    <div class="flex items-center justify-between gap-1">
                      <span class="t-xs fw-9" style="color:${stamped ? '#6EE7B7' : 'var(--muted)'}">${mtn.isSecret ? 'Lv.★' : `Lv.${mtn.level}`} • #${mtn.order}</span>
                      <span class="t-xs fw-8" style="color:${stamped ? '#FDE68A' : 'var(--muted)'}">${u.esc(exp.formatElevation(mtn))}</span>
                    </div>
                    <div class="fw-9" style="font-size:13px;line-height:1.25;color:${stamped ? '#FFFFFF' : 'var(--ink)'}">${u.esc(dispName)}</div>
                    <div class="t-xs fw-6" style="color:${stamped ? '#CBD5E1' : 'var(--muted)'}">${u.esc(locMtnCountry(mtn.country))}</div>
                    ${stamped
                      ? `<div class="flex items-center justify-between gap-1 mt-1">
                           ${renderStarIndicator(entry.stars, iconStars)}
                           <span class="t-xs fw-7" style="color:#A7F3D0">${u.esc(formatConquestDate(entry.conqueredAt))}</span>
                         </div>
                         <div class="flex items-center gap-1 mt-1" style="font-size:11px;font-weight:800;color:#FDE68A">
                           <img src="${u.esc(iconChest)}" alt="Reward" style="width:15px;height:15px;object-fit:contain" />
                           <span>${u.esc(dispRew)}</span>
                         </div>`
                      : `<div class="t-xs fw-8 mt-1" style="color:var(--muted)">${u.esc(t('mtn.notConqueredYet'))}</div>`}
                  </div>`;
              }).join('')}
            </div>
          </div>`,
      });
      u.icons(m.el);
    };

    // Checkpoint hybrid quiz modal (oxygen, combo, media, matrix_tf)
    const openPosQuizModal = async (mountain, posNode, { isRetry = false } = {}) => {
      if (!mountain || !posNode || posNode.type === 'basecamp') return;
      if (!swRunning) startStopwatch();
      if (audio) {
        audio.playSfx('step_pos');
        if (isBgmOn()) {
          if (typeof audio.unlockBgm === 'function') audio.unlockBgm(mountain.level);
          else audio.startBgm(mountain.level);
        }
      }

      const qEngine = EK.mountainQuestionEngine || (EK.utils && EK.utils.mountainQuestionEngine) || null;
      const qRenderer = EK.questionRenderer || (EK.utils && EK.utils.questionRenderer) || null;
      const qSchema = EK.questionSchema || (EK.utils && EK.utils.questionSchema) || null;

      const grade = getMyGrade();
      const qCount = exp.getQuestionsCountForMountain(mountain);
      const seenIds = typeof store.getSeenQuestionIds === 'function' ? store.getSeenQuestionIds() : [];
      const maxOxygen = stories ? stories.maxOxygenForLevel(mountain.level) : (mountain.level <= 4 ? 4 : mountain.level <= 7 ? 3 : 2);
      const iconStarsUrl = manifest.iconUrl('icon_stars3');
      const iconChestUrl = manifest.iconUrl('icon_chest');
      const iconFlagUrl = manifest.iconUrl('icon_flag');

      let questions = [];
      let qIdx = 0;
      let score = 0;
      let oxygen = maxOxygen;
      let combo = 0;
      let maxCombo = 0;
      let comboBonusXp = 0;
      let wrongItems = [];
      let selectedOpt = null;
      let matrixSelections = [];
      let multiSelections = [];
      let currentEval = null;
      let oxygenDepleted = false;
      let finished = false;
      let finalResult = null;
      let answeredIds = [];
      let loading = true;
      let showOriginalQ = false;
      let quizModalClosed = false;

      const m = u.modal({
        id: 'mountain-expedition-quiz-modal',
        size: 'lg',
        dismissible: true,
        onClose: () => {
          quizModalClosed = true;
          if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
            EK.contentTranslator.cancelScope('mtn-quiz-active');
            EK.contentTranslator.cancelScope('mtn-quiz-next');
          }
          stopStopwatch();
          updateStopwatchDom();
        },
        html: `<div data-exp-quiz-root></div>`,
      });
      const mRoot = u.$('[data-exp-quiz-root]', m.el);

      const renderWrongReviewBlock = () => {
        if (!wrongItems.length) return '';
        return `
          <div class="mtn-wrong-review" data-wrong-review-box>
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="fw-9" style="color:#6D28D9;font-size:13.5px">${u.esc(t('qb.wrong'))} (${wrongItems.length})</div>
              <span class="badge t-indigo">${u.esc(t('common.solutionHeading'))}</span>
            </div>
            ${wrongItems.slice(0, 4).map((wi, idx) => {
              const qObj = trQ(wi.question, showOriginalQ);
              const qTxt = String(qObj.prompt || qObj.question_text || '');
              if (qObj.questionType === 'matrix_tf' && wi.matrixEval) {
                return `
                  <div class="mtn-wrong-item">
                    <div class="fw-8 c-ink">${idx + 1}. ${u.esc(qTxt.slice(0, 140))}${qTxt.length > 140 ? '…' : ''}</div>
                    <div class="t-xs fw-7 mt-1" style="color:#BE123C">${u.esc(t('common.trueLabel'))}/${u.esc(t('common.falseLabel'))}: ${wi.matrixEval.correctCount}/${wi.matrixEval.totalCount}</div>
                  </div>`;
              }
              const isMultiWrong =
                qObj.questionType === 'multi_select' ||
                qObj.question_type === 'multi_select' ||
                Array.isArray(qObj.correctIndices) ||
                Array.isArray(qObj.correctAnswers);
              if (isMultiWrong) {
                const pickedList = Array.isArray(wi.pickedIndices) ? wi.pickedIndices : [];
                const expectedList = Array.isArray(qObj.correctIndices)
                  ? qObj.correctIndices
                  : Array.isArray(qObj.correctAnswers)
                    ? qObj.correctAnswers
                    : (wi.multiEval && Array.isArray(wi.multiEval.expectedIndices) ? wi.multiEval.expectedIndices : []);
                const pickedText = pickedList.length ? pickedList.map((i) => KEYS[i] || '?').join(', ') : '-';
                const keyText = expectedList.length ? expectedList.map((i) => KEYS[i] || '?').join(', ') : '-';
                return `
                  <div class="mtn-wrong-item">
                    <div class="fw-8 c-ink">${idx + 1}. ${u.esc(qTxt.slice(0, 140))}${qTxt.length > 140 ? '…' : ''}</div>
                    <div class="t-xs fw-7 mt-1" style="color:#BE123C">${u.esc(t('common.yourAnswer'))}: ${u.esc(pickedText)}</div>
                    <div class="t-xs fw-8" style="color:#047857">${u.esc(t('common.answerKeyLabel'))}: ${u.esc(keyText)}</div>
                  </div>`;
              }
              const opts = qObj.options || qObj.opts || [];
              const expIdx = qObj.answerIndex !== undefined ? qObj.answerIndex : qObj.correct_index;
              return `
                <div class="mtn-wrong-item">
                  <div class="fw-8 c-ink">${idx + 1}. ${u.esc(qTxt.slice(0, 140))}${qTxt.length > 140 ? '…' : ''}</div>
                  <div class="t-xs fw-7 mt-1" style="color:#BE123C">${u.esc(t('common.yourAnswer'))}: ${KEYS[wi.pickedIndex] || '?'}. ${u.esc(opts[wi.pickedIndex] || '-')}</div>
                  <div class="t-xs fw-8" style="color:#047857">${u.esc(t('common.answerKeyLabel'))}: ${KEYS[expIdx] || '?'}. ${u.esc(opts[expIdx] || '-')}</div>
                </div>`;
            }).join('')}
            <button type="button" class="btn btn-indigo" data-bedah-ekotutor style="width:100%;justify-content:center">
              <i data-lucide="bot"></i>
              <span>${u.esc(t('mtn.reviewWrongWithTutor'))}</span>
            </button>
          </div>`;
      };

      const bindBedahTutorBtn = () => {
        const bedahBtn = u.$('[data-bedah-ekotutor]', mRoot);
        if (!bedahBtn || !wrongItems.length) return;
        bedahBtn.addEventListener('click', () => {
          const prompt = stories
            ? stories.buildWrongQuestionsTutorPrompt({
                mountainName: mountain.name,
                posLabel: posNode.label,
                grade,
                wrongItems,
              })
            : `Tolong bedah ${wrongItems.length} soal salah dari ${mountain.name} (${posNode.label}).`;
          EK.pendingPrompt = prompt;
          m.close();
          if (audio) audio.stopBgm();
          if (typeof EK.navigateTo === 'function') {
            EK.navigateTo('tutor');
          } else if (typeof window !== 'undefined' && window.location) {
            window.location.hash = '#tutor';
          }
        });
      };

      const renderQuiz = () => {
        if (!mRoot) return;
        if (loading) {
          mRoot.innerHTML = `
            <div class="stack-4 p-4 text-center" style="min-height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative" data-i18n-static="true">
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}" style="position:absolute;top:0;right:0"><i data-lucide="x"></i></button>
              <img src="${u.esc(manifest.iconUrl('icon_compass'))}" alt="Compass" style="width:62px;height:62px;object-fit:contain" />
              <h3 class="h-card c-ink">${u.esc(t('mtn.preparingQuiz', { count: qCount, label: posNode.label }))}</h3>
              <p class="t-sm c-muted">${u.esc(t('mtn.preparingQuizSub', { grade: t('common.gradeLabel', { grade }), tier: mountain.difficultyTier, bloom: mountain.bloomRange }))}</p>
            </div>`;
          u.icons(mRoot);
          return;
        }

        // Out-of-oxygen screen (no penalty timer)
        if (oxygenDepleted) {
          const userObj = store.get().user;
          mRoot.innerHTML = `
            <div class="stack-4 text-center" style="padding:10px 6px" data-oxygen-depleted-screen>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
              </div>
              <div style="display:flex;justify-content:center">${renderAvatarHtml(userObj, 88, { pose: 'pose_think' })}</div>
              <div>
                <span class="badge t-rose mb-2">O₂ 0/${maxOxygen}</span>
                <h3 class="h-section c-ink">${u.esc(t('mtn.oxygenEmptyTitle'))}</h3>
                <p class="t-sm c-muted mt-1">${u.esc(t('mtn.oxygenEmptySub'))}</p>
              </div>
              ${renderWrongReviewBlock()}
              <div class="flex items-center justify-center gap-2 flex-wrap mt-2">
                <button type="button" class="btn btn-primary" data-retry-pos>
                  <i data-lucide="rotate-ccw"></i><span>${u.esc(t('common.retry'))}</span>
                </button>
                <button type="button" class="btn btn-white" data-close-modal>
                  <span>${u.esc(t('mtn.backToMap'))}</span>
                </button>
              </div>
            </div>`;
          u.icons(mRoot);
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom(mRoot);
        }
          bindBedahTutorBtn();
          const retryBtn = u.$('[data-retry-pos]', mRoot);
          if (retryBtn) {
            retryBtn.addEventListener('click', () => {
              m.close();
              openPosQuizModal(mountain, posNode, { isRetry: true });
            });
          }
          return;
        }

        /* Layar Ringkasan Hasil Pos */
        if (finished && finalResult) {
          const passed = finalResult.passed;
          const userObj = store.get().user;
          const rewardImgUrl =
            finalResult.rewardId && EK.avatarManifest && typeof EK.avatarManifest.assetUrl === 'function'
              ? EK.avatarManifest.assetUrl(finalResult.rewardId)
              : '';

          mRoot.innerHTML = `
            <div class="stack-4 text-center" style="padding:10px 6px" data-pos-summary-screen>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
              </div>
              <div style="display:flex;justify-content:center">${renderAvatarHtml(userObj, 92, { pose: passed ? 'pose_celebrate' : 'pose_think' })}</div>
              <div>
                <div class="badge ${passed ? 't-green' : 't-rose'} mb-2">${u.esc(passed ? t('mtn.conqueredLabel').toUpperCase() : t('qb.predRetry').toUpperCase())}</div>
                <h3 class="h-section c-ink">${u.esc(posNode.title)}</h3>
                <p class="t-sm c-muted mt-1">${u.esc(t('qb.scoreLabel'))}: <b>${score}/${questions.length}</b> (${finalResult.accuracyPct}%) • O₂: <b>${oxygen}/${maxOxygen}</b>${maxCombo >= 2 ? ` • Combo <b>×${maxCombo}</b> (+${comboBonusXp} XP)` : ''}</p>
              </div>

              <div class="flex items-center justify-center gap-3 flex-wrap">
                <div class="card card-pad-sm" style="min-width:124px">
                  <div class="t-xs fw-7 c-muted">${u.esc(t('mtn.statStars'))}</div>
                  <div class="mt-1">${renderStarIndicator(finalResult.posStars, iconStarsUrl)}</div>
                </div>
                <div class="card card-pad-sm" style="min-width:124px">
                  <div class="t-xs fw-7 c-muted">${u.esc(t('qb.xpEarned'))}</div>
                  <div class="h-card c-green mt-1">+${finalResult.xpGain} XP</div>
                </div>
                <div class="card card-pad-sm" style="min-width:124px">
                  <div class="t-xs fw-7 c-muted">${u.esc(t('mtn.bestRecord'))}</div>
                  <div class="h-card c-ink mt-1">${u.esc(u.fmtStopwatch(swElapsedMs))}</div>
                </div>
              </div>

              ${finalResult.conqueredNow && finalResult.rewardName ? `
                <div class="card card-pad-sm mtn-victory-reward-card">
                  <div class="flex items-center justify-center gap-3 flex-wrap">
                    <img src="${u.esc(iconChestUrl)}" alt="Reward" style="width:46px;height:46px;object-fit:contain" />
                    ${rewardImgUrl ? `<img src="${u.esc(rewardImgUrl)}" alt="${u.esc(finalResult.rewardName)}" class="mtn-reward-icon-tile" style="width:54px;height:54px;padding:4px" />` : ''}
                    <div style="text-align:left">
                      <div class="t-xs fw-8 mtn-victory-reward-eyebrow">${u.esc(t('mtn.statRewards').toUpperCase())}</div>
                      <div class="h-card mtn-victory-reward-name">${u.esc(locReward(mountain, finalResult.rewardName))}</div>
                    </div>
                  </div>
                </div>` : ''}

              ${renderWrongReviewBlock()}

              <div class="flex items-center justify-center gap-2 flex-wrap mt-2">
                <button type="button" class="btn btn-white" data-retry-pos>
                  <i data-lucide="rotate-ccw"></i><span>${u.esc(t('common.retry'))}</span>
                </button>
                <button type="button" class="btn btn-primary" data-done-pos>
                  <i data-lucide="flag"></i><span>${u.esc(finalResult.isSummitPass ? t('mtn.passportBtn') : t('common.finish'))}</span>
                </button>
              </div>
            </div>`;
          u.icons(mRoot);
        if (EK.contentTranslator && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
          EK.contentTranslator.translateActiveViewDom(mRoot);
        }
          bindBedahTutorBtn();

          const retryBtn = u.$('[data-retry-pos]', mRoot);
          if (retryBtn) {
            retryBtn.addEventListener('click', () => {
              m.close();
              openPosQuizModal(mountain, posNode, { isRetry: true });
            });
          }
          const doneBtn = u.$('[data-done-pos]', mRoot);
          if (doneBtn) {
            doneBtn.addEventListener('click', () => {
              m.close();
              render();
              if (finalResult.isSummitPass && finalResult.passed) {
                const prog = store.getExpeditionProgress();
                const seenSummits = (prog.seenStories && prog.seenStories.summits) || [];
                const mStory = stories ? stories.getMountainStory(mountain.id) : null;
                if (isStoriesEnabled() && mStory && !seenSummits.includes(mountain.id)) {
                  store.markExpeditionStorySeen('summits', mountain.id);
                  openStoryDialogModal({
                    badge: `${locMtnName(mountain)}`,
                    title: `Raka · ${exp.formatElevation(mountain)}`,
                    lines: mStory.summitLines,
                    fact: mStory.fact,
                    econLink: mStory.econLink,
                    ctaLabel: t('mtn.passportBtn'),
                    onComplete: () => openSummitPassportCelebrationModal(mountain, finalResult),
                  });
                } else {
                  openSummitPassportCelebrationModal(mountain, finalResult);
                }
              }
            });
          }
          return;
        }

        const rawQ = questions[qIdx];
        if (!rawQ) return;
        const curLang = getCurLang();
        const q = trQ(rawQ, showOriginalQ);
        const pctProg = Math.round(((qIdx + 1) / Math.max(1, questions.length)) * 100);
        const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
        const isMulti =
          !isMatrix &&
          ((qRenderer && typeof qRenderer.isMultiSelectQuestion === 'function' && qRenderer.isMultiSelectQuestion(q)) ||
            q.questionType === 'multi_select' ||
            q.question_type === 'multi_select' ||
            (Array.isArray(q.correctIndices) && q.correctIndices.length > 0) ||
            (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0));
        const multiExpectedKeys = isMulti
          ? (qRenderer && typeof qRenderer.getMultiSelectKeys === 'function'
              ? qRenderer.getMultiSelectKeys(q)
              : Array.from(new Set((q.correctIndices || q.correctAnswers || []).map(Number).filter((n) => Number.isInteger(n) && n >= 0))).sort((a, b) => a - b))
          : [];
        const multiKeyText = multiExpectedKeys.map((i) => KEYS[i] || String(i + 1)).join(', ');
        const answered = (isMatrix || isMulti) ? Boolean(currentEval && currentEval.isValid) : selectedOpt !== null;
        const expectedIdx = q.answerIndex !== undefined ? q.answerIndex : q.correct_index;
        const isCorrect = answered
          ? ((isMatrix || isMulti) ? Boolean(currentEval && currentEval.isCorrect) : selectedOpt === expectedIdx)
          : false;
        const rawPromptText = rawQ.prompt || rawQ.question_text || rawQ.stem || '';
        const promptText = q.prompt || q.question_text || q.stem || '';
        const mediaHtml = qRenderer && typeof qRenderer.renderQuestionMedia === 'function'
          ? qRenderer.renderQuestionMedia(q.media || q.stimulus_media)
          : '';
        const diffStarsHtml = qRenderer && typeof qRenderer.renderDifficultyStars === 'function'
          ? qRenderer.renderDifficultyStars(q.difficulty || Math.min(5, Math.max(1, Math.ceil((Number(q.difficulty_level) || 2) / 2))))
          : '';
        const rawSolArr = Array.isArray(rawQ.solution) ? rawQ.solution : null;
        const rawSolStr = rawSolArr ? '' : String(rawQ.solution || rawQ.explanation || '');
        const solutionHtml = Array.isArray(q.solution)
          ? q.solution.map((step, si) => `<div${trAttr(rawSolArr && rawSolArr[si] ? rawSolArr[si] : step, { showOriginal: showOriginalQ })}>${u.esc(step)}</div>`).join('')
          : `<span${trAttr(rawSolStr, { showOriginal: showOriginalQ, mode: 'lines' })}>${u.esc(q.solution || q.explanation || '')}</span>`;
        const rawOptsList = rawQ.options || rawQ.opts || [];
        const optsList = q.options || q.opts || [];
        const origToggleHtml = curLang !== 'id'
          ? `<span class="learn-tr-pill" data-mtn-tr-pill style="${q._translating && !showOriginalQ ? '' : 'display:none'}"><i data-lucide="loader-2" class="ic-xs learn-tr-spin"></i><span>${u.esc(t('common.translating'))}</span></span><button type="button" class="btn btn-xs ${showOriginalQ ? 'btn-amber' : 'btn-white'}" data-mtn-toggle-orig><i data-lucide="languages" class="ic-xs"></i><span>${u.esc(showOriginalQ ? t('common.translatedView') : t('common.originalId'))}</span></button>`
          : '';

        mRoot.innerHTML = `
          <div class="stack-4">
            <div class="flex items-center justify-between flex-wrap gap-2" data-i18n-static="true">
              <div class="flex items-center gap-2">
                <img src="${u.esc(posNode.type === 'summit' ? iconFlagUrl : manifest.iconUrl('icon_checkpoint'))}" alt="Pos" style="width:30px;height:30px;object-fit:contain" />
                <div>
                  <div class="t-xs fw-8 c-muted">${u.esc(locMtnName(mountain))} • ${u.esc(t('common.gradeLabel', { grade }))} • Lv.${mountain.difficultyTier}</div>
                  <h3 class="h-card c-ink" style="margin:0">${u.esc(posNode.label)} — ${qIdx + 1}/${questions.length}</h3>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                ${origToggleHtml}
                <button type="button" class="mtn-audio-btn ${isSfxOn() ? 'is-on' : ''}" data-quiz-toggle-sfx aria-label="SFX">
                  <i data-lucide="${isSfxOn() ? 'volume-2' : 'volume-x'}" class="ic-xs"></i>
                  <span>SFX</span>
                </button>
                <button type="button" class="mtn-audio-btn ${isBgmOn() ? 'is-on' : ''}" data-quiz-toggle-bgm aria-label="BGM">
                  <i data-lucide="music" class="ic-xs"></i>
                  <span>BGM</span>
                </button>
                ${diffStarsHtml}
                <span class="badge t-indigo">${u.esc(q.bloom_level || 'C3')}</span>
                <span class="badge t-green">${u.esc(t('qb.scoreLabel'))}: ${score}/${qIdx + (answered ? 1 : 0)}</span>
                <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
              </div>
            </div>

            <!-- HUD Oksigen & Combo XP -->
            <div class="mtn-quiz-hud" data-oxygen-hud data-i18n-static="true">
              <div class="mtn-oxygen-bar" aria-label="O₂ ${oxygen}/${maxOxygen}">
                <span class="t-xs fw-9 c-muted" style="margin-right:4px">${u.esc(t('mtn.oxygenLabel'))}</span>
                ${Array.from({ length: maxOxygen }).map((_, i) => {
                  const filled = i < oxygen;
                  const crit = filled && oxygen === 1;
                  return `<span class="mtn-o2-tank ${filled ? (crit ? 'critical' : '') : 'empty'}" title="O₂ ${i + 1}">O₂</span>`;
                }).join('')}
                <span class="t-xs fw-9 c-ink" style="margin-left:4px">${oxygen}/${maxOxygen}</span>
              </div>
              <div class="flex items-center gap-2">
                ${combo >= 2
                  ? `<span class="mtn-combo-badge" data-combo-badge>🔥 Combo ×${combo} (+${comboBonusXp} XP)</span>`
                  : `<span class="t-xs fw-8 c-muted">${u.esc(t('mtn.comboHint'))}</span>`}
              </div>
            </div>

            <div style="width:100%;height:8px;border-radius:99px;background:var(--line);overflow:hidden">
              <div style="width:${pctProg}%;height:100%;background:linear-gradient(90deg,#10B981,#34D399);transition:width .25s ease"></div>
            </div>

            <!-- Kotak Stimulus Media + Teks Soal + Baris Sumber Soal -->
            <div class="card card-pad stack-3" style="border-width:2px"${showOriginalQ ? ' data-no-translate="true"' : ''}>
              ${mediaHtml}
              <p class="fw-7 c-ink" style="font-size:15.5px;line-height:1.65;margin:0;white-space:pre-line"${trAttr(rawPromptText, { mode: 'lines', showOriginal: showOriginalQ })}>${u.esc(promptText)}</p>
              ${renderSourceLineHtml(q)}
            </div>

            <!-- Area Jawaban: Matriks Benar/Salah, Pilihan Ganda Kompleks (PGK), ATAU Pilihan Ganda A–E -->
            ${
              isMatrix && qRenderer && typeof qRenderer.renderMatrixTrueFalse === 'function'
                ? `<div data-mtn-matrix-box${showOriginalQ ? ' data-no-translate="true"' : ''}>${qRenderer.renderMatrixTrueFalse(q, {
                    selections: matrixSelections,
                    evaluation: currentEval,
                    disabled: answered,
                  })}</div>`
                : isMulti && qRenderer && typeof qRenderer.renderMultiSelectOptions === 'function'
                  ? `<div data-mtn-multi-box${showOriginalQ ? ' data-no-translate="true"' : ''}>${qRenderer.renderMultiSelectOptions(q, {
                      mode: answered ? 'review' : 'attempt',
                      selectedIndices: multiSelections,
                      pickAttr: 'data-mtn-multi',
                      confirmAttr: 'data-mtn-multi-confirm',
                      disabled: answered,
                      showConfirm: !answered,
                    })}</div>`
                  : `<div class="stack-2"${showOriginalQ ? ' data-no-translate="true"' : ''}>
                      ${optsList.map((optText, idx) => {
                        let cls = 'btn btn-white';
                        let extraStyle = 'justify-content:flex-start;text-align:left;padding:12px 14px;height:auto;white-space:normal;line-height:1.45';
                        if (answered) {
                          if (idx === expectedIdx) {
                            cls = 'btn mtn-opt-correct';
                          } else if (idx === selectedOpt && idx !== expectedIdx) {
                            cls = 'btn mtn-opt-wrong';
                          }
                        }
                        const rawOpt = rawOptsList[idx] !== undefined ? rawOptsList[idx] : optText;
                        return `
                          <button type="button" class="${cls}" style="${extraStyle}" data-pick-opt="${idx}" ${answered ? 'disabled' : ''}>
                            <span class="badge ${answered && idx === expectedIdx ? 't-green' : 't-indigo'}" style="min-width:28px;justify-content:center;flex-shrink:0">${KEYS[idx]}</span>
                            <span style="flex:1;font-weight:700"${trAttr(rawOpt, { showOriginal: showOriginalQ })}>${u.esc(optText)}</span>
                          </button>`;
                      }).join('')}
                    </div>`
            }

            ${answered ? `
              <div class="card card-pad-sm" style="border-width:2px;border-color:${isCorrect ? '#10B981' : '#F43F5E'};background:${isCorrect ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)'}">
                <div class="fw-9" style="color:${isCorrect ? '#047857' : '#BE123C'}" data-i18n-static="true">
                  ${isCorrect
                    ? (combo >= 2 ? `✓ ${u.esc(t('qb.correct'))} 🔥 Combo ×${combo} (+${(combo - 1) * 10} XP)` : `✓ ${u.esc(t('qb.correct'))}`)
                    : (isMatrix && currentEval
                        ? `✕ ${u.esc(t('qb.wrong'))} (-1 O₂) — ${currentEval.correctCount}/${currentEval.totalCount}`
                        : isMulti
                          ? `✕ ${u.esc(t('qb.wrong'))} (-1 O₂) — ${u.esc(t('common.answerKeyLabel'))}: ${u.esc(multiKeyText || '-')}`
                          : `✕ ${u.esc(t('qb.wrong'))} (-1 O₂) — ${u.esc(t('common.answerKeyLabel'))}: ${KEYS[expectedIdx]}`)}
                </div>
                <div class="t-sm fw-6 c-ink mt-1" style="line-height:1.55;margin-bottom:0;white-space:pre-line">${solutionHtml}</div>
              </div>
              <div class="flex justify-end">
                <button type="button" class="btn btn-primary" data-next-q>
                  <span>${u.esc(oxygen <= 0 ? 'O₂' : (qIdx + 1 >= questions.length ? t('qb.finishAndView') : t('qb.nextQuestion')))}</span>
                  <i data-lucide="arrow-right"></i>
                </button>
              </div>` : ''}
          </div>`;
        u.icons(mRoot);

        // On-demand in-place translation for active question N + silent prefetch for N+1
        if (curLang !== 'id' && !showOriginalQ && EK.contentTranslator) {
          const pillEl = u.$('[data-mtn-tr-pill]', mRoot);
          const nextRawQ = questions[qIdx + 1] || null;
          if (typeof EK.contentTranslator.translateQuestionOnDemand === 'function') {
            EK.contentTranslator.translateQuestionOnDemand(rawQ, mRoot, {
              lang: curLang,
              scopeId: 'mtn-quiz-active',
              onStatus: ({ translating }) => {
                if (!quizModalClosed && pillEl && pillEl.isConnected) {
                  pillEl.style.display = translating ? '' : 'none';
                }
              },
            }).then(() => {
              if (!quizModalClosed && nextRawQ && typeof EK.contentTranslator.prefetchQuestion === 'function') {
                EK.contentTranslator.prefetchQuestion(nextRawQ, { lang: curLang, scopeId: 'mtn-quiz-next' }).catch(() => {});
              }
            }).catch(() => {});
          }
          if ((isMatrix || isMulti) && typeof EK.contentTranslator.translateActiveViewDom === 'function') {
            const matBox = u.$(isMatrix ? '[data-mtn-matrix-box]' : '[data-mtn-multi-box]', mRoot);
            if (matBox) EK.contentTranslator.translateActiveViewDom(matBox);
          }
        }

        const origBtn = u.$('[data-mtn-toggle-orig]', mRoot);
        if (origBtn) {
          origBtn.addEventListener('click', () => {
            showOriginalQ = !showOriginalQ;
            renderQuiz();
          });
        }

        const qSfxBtn = u.$('[data-quiz-toggle-sfx]', mRoot);
        if (qSfxBtn) {
          qSfxBtn.addEventListener('click', () => {
            const next = !isSfxOn();
            store.updatePrefs({ expeditionSfx: next });
            if (next && audio) audio.playSfx('step_pos');
            renderQuiz();
            render();
          });
        }
        const qBgmBtn = u.$('[data-quiz-toggle-bgm]', mRoot);
        if (qBgmBtn) {
          qBgmBtn.addEventListener('click', () => {
            const next = !isBgmOn();
            store.updatePrefs({ expeditionBgm: next });
            if (audio) {
              if (next) {
                if (typeof audio.unlockBgm === 'function') audio.unlockBgm(mountain.level);
                else audio.startBgm(mountain.level);
              } else {
                audio.stopBgm();
              }
            }
            renderQuiz();
            render();
          });
        }

        const applyAnswerOutcome = (evalOk, wrongPayload) => {
          if (q.id && !answeredIds.includes(q.id)) answeredIds.push(q.id);
          if (evalOk) {
            score += 1;
            combo += 1;
            if (combo > maxCombo) maxCombo = combo;
            if (combo >= 2) {
              comboBonusXp += (combo - 1) * 10;
              if (audio) audio.playSfx('combo', { combo });
            } else if (audio) {
              audio.playSfx('correct');
            }
          } else {
            combo = 0;
            oxygen = Math.max(0, oxygen - 1);
            wrongItems.push(wrongPayload);
            if (audio) audio.playSfx('wrong');
            if (getPrefs().haptics !== false && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
              try { navigator.vibrate(45); } catch (e) {}
            }
          }
          renderQuiz();
        };

        if (!answered) {
          if (isMatrix) {
            u.$$('[data-tf-pick]', mRoot).forEach((btn) => {
              btn.addEventListener('click', () => {
                const [rStr, vStr] = String(btn.dataset.tfPick || '').split(':');
                const rIdx = Number(rStr);
                if (Number.isNaN(rIdx)) return;
                matrixSelections[rIdx] = vStr === 'true';
                renderQuiz();
              });
            });
            const confirmBtn = u.$('[data-tf-confirm]', mRoot);
            if (confirmBtn) {
              confirmBtn.addEventListener('click', () => {
                const evalRes = qRenderer && typeof qRenderer.evaluateQuestionAnswer === 'function'
                  ? qRenderer.evaluateQuestionAnswer(q, matrixSelections)
                  : { isValid: false, isCorrect: false };
                if (!evalRes.isValid) return;
                currentEval = evalRes;
                selectedOpt = evalRes.isCorrect ? 1 : 0;
                applyAnswerOutcome(evalRes.isCorrect, { question: q, pickedIndex: -1, matrixEval: evalRes });
              });
            }
          } else if (isMulti) {
            u.$$('[data-mtn-multi]', mRoot).forEach((btn) => {
              btn.addEventListener('click', () => {
                const idx = Number(btn.getAttribute('data-mtn-multi'));
                if (Number.isNaN(idx)) return;
                const set = new Set(multiSelections);
                if (set.has(idx)) set.delete(idx);
                else set.add(idx);
                multiSelections = Array.from(set).sort((a, b) => a - b);
                renderQuiz();
              });
            });
            const confirmMultiBtn = u.$('[data-mtn-multi-confirm]', mRoot);
            if (confirmMultiBtn) {
              confirmMultiBtn.addEventListener('click', () => {
                const evalRes = qRenderer && typeof qRenderer.evaluateQuestionAnswer === 'function'
                  ? qRenderer.evaluateQuestionAnswer(q, multiSelections)
                  : { isValid: false, isCorrect: false };
                if (!evalRes.isValid) return;
                currentEval = evalRes;
                selectedOpt = evalRes.isCorrect ? 1 : 0;
                applyAnswerOutcome(evalRes.isCorrect, {
                  question: q,
                  pickedIndex: -1,
                  pickedIndices: multiSelections.slice(),
                  multiEval: evalRes,
                });
              });
            }
          } else {
            u.$$('[data-pick-opt]', mRoot).forEach((btn) => {
              btn.addEventListener('click', () => {
                selectedOpt = Number(btn.dataset.pickOpt);
                const evalRes = qRenderer && typeof qRenderer.evaluateQuestionAnswer === 'function'
                  ? qRenderer.evaluateQuestionAnswer(q, selectedOpt)
                  : { isValid: true, isCorrect: selectedOpt === expectedIdx };
                currentEval = evalRes;
                applyAnswerOutcome(evalRes.isCorrect, { question: q, pickedIndex: selectedOpt });
              });
            });
          }
        } else {
          const nextBtn = u.$('[data-next-q]', mRoot);
          if (nextBtn) {
            nextBtn.addEventListener('click', () => {
              if (oxygen <= 0) {
                stopStopwatch();
                if (qEngine && typeof qEngine.recordAttempt === 'function') {
                  qEngine.recordAttempt({ mountainId: mountain.id, posIndex: posNode.index, questions });
                }
                if (answeredIds.length && typeof store.markQuestionsSeen === 'function') {
                  store.markQuestionsSeen(answeredIds, { pushCloud: true });
                }
                oxygenDepleted = true;
                renderQuiz();
                return;
              }
              if (qIdx + 1 >= questions.length) {
                stopStopwatch();
                if (qEngine && typeof qEngine.recordAttempt === 'function') {
                  qEngine.recordAttempt({ mountainId: mountain.id, posIndex: posNode.index, questions });
                }
                finalResult = store.recordExpeditionPosResult({
                  mountainId: mountain.id,
                  posIndex: posNode.index,
                  score,
                  total: questions.length,
                  elapsedMs: swElapsedMs,
                  answeredIds,
                  comboBonusXp,
                  anchor: nextBtn,
                });
                finished = true;
                if (finalResult.passed) {
                  if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
                    EK.onboarding.completeMission('pos1');
                  }
                  celebrateVictory = true;
                  if (typeof u.confetti === 'function') u.confetti(finalResult.conqueredNow ? 180 : 100);
                  if (audio) {
                    audio.playSfx(finalResult.isSummitPass ? 'summit_fanfare' : 'step_pos');
                    if (finalResult.conqueredNow) setTimeout(() => audio.playSfx('chest_unlock'), 420);
                  }
                  setTimeout(() => { celebrateVictory = false; }, 3500);
                }
                renderQuiz();
                render();
              } else {
                qIdx += 1;
                selectedOpt = null;
                matrixSelections = [];
                multiSelections = [];
                currentEval = null;
                renderQuiz();
              }
            });
          }
        }
      };

      renderQuiz();

      try {
        if (qEngine && typeof qEngine.drawMountainQuestions === 'function') {
          const totalPosForMtn =
            Number(mountain.totalPos || mountain.posCount || (Array.isArray(mountain.posNodes) ? mountain.posNodes.length : 0)) || 3;
          questions = qEngine.drawMountainQuestions({
            mountainId: mountain.id,
            mountainLevel: mountain.level,
            posIndex: posNode.index,
            totalPos: totalPosForMtn,
            grade,
            count: qCount,
            isRetry,
          });
        }
        if (!Array.isArray(questions) || questions.length < qCount) {
          const extra = await hybrid.getExpeditionPosQuestions({
            grade,
            difficultyLevel: mountain.difficultyTier,
            count: qCount - (questions ? questions.length : 0),
            seenIds: [...seenIds, ...(questions || []).map((x) => x.id)],
            allowAi: true,
          });
          const shuffleStmt = (item) =>
            qEngine && typeof qEngine.shuffleMatrixStatements === 'function'
              ? qEngine.shuffleMatrixStatements(item)
              : item;
          const normExtra = (extra || [])
            .map((x) => (qSchema ? qSchema.normalizeQuestion(x, { grade }) : x))
            .filter(Boolean)
            .map(shuffleStmt);
          questions = [...(questions || []), ...normExtra].slice(0, qCount);
        }
      } catch (e) {
        questions = [];
        for (let i = 0; i < qCount; i += 1) {
          const rawP = hybrid.generateParametricQuestion(grade, mountain.difficultyTier, i);
          questions.push(qSchema ? qSchema.normalizeQuestion(rawP, { grade }) : rawP);
        }
      }
      loading = false;
      renderQuiz();
    };

    const BLOOM_KEY_BY_LEVEL = {
      1: 'mtn.bloomC1C2',
      2: 'mtn.bloomC2',
      3: 'mtn.bloomC2C3',
      4: 'mtn.bloomC3',
      5: 'mtn.bloomC3C4',
      6: 'mtn.bloomC4',
      7: 'mtn.bloomC4Deep',
      8: 'mtn.bloomC4C5',
      9: 'mtn.bloomC5',
      10: 'mtn.bloomC5C6',
      11: 'mtn.bloomEndless',
    };
    const lcMtn = (txt, itemId) => {
      if (!txt) return '';
      const lang = (store.get().prefs && store.get().prefs.language_code) || (EK.i18n && EK.i18n.getLanguage ? EK.i18n.getLanguage() : 'id');
      if (lang === 'id') return txt;
      if (EK.contentTranslator && typeof EK.contentTranslator.getText === 'function') {
        return EK.contentTranslator.getText(itemId, txt, { lang });
      }
      return EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, itemId, { lang }) : txt;
    };

    // Expedition overview (10 mountain levels)
    const renderWorldMap = () => {
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const grade = getMyGrade();
      const prog = store.getExpeditionProgress();
      const summary = exp.summarizeExpedition(prog);
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconLock = manifest.iconUrl('icon_lock');
      const iconCompass = manifest.iconUrl('icon_compass');
      const iconChest = manifest.iconUrl('icon_chest');
      const iconRocket = manifest.iconUrl('icon_rocket');
      const iconIceaxe = manifest.iconUrl('icon_iceaxe');
      const iconFlag = manifest.iconUrl('icon_flag');

      const filteredLevels = exp.EXPEDITION_LEVELS.map((lv) => {
        const list = exp.MOUNTAINS.filter((m) => m.level === lv.level).filter((m) => {
          const unlocked = exp.isMountainUnlocked(m.id, prog);
          const entry = exp.getMountainEntry(prog, m.id);
          if (activeFilter === 'unlocked') return unlocked;
          if (activeFilter === 'conquered') return entry.stars >= 1;
          if (activeFilter === 'secret') return Boolean(m.isSecret);
          return true;
        });
        return { lv, list };
      }).filter((sec) => sec.list.length > 0);

      root.innerHTML = `
        <div class="stack-4" data-mountain-world-map data-i18n-static="true">
          <!-- Hero Ekspedisi 10 Level + Tombol Paspor Puncak + Toggle Audio SFX/BGM -->
          <section class="mtn-exp-hero">
            <div class="flex items-start justify-between flex-wrap gap-3">
              <div style="flex:1;min-width:0">
                <div class="flex items-center gap-2 flex-wrap mb-2">
                  <span class="badge" style="background:rgba(16,185,129,0.22);color:#A7F3D0;border:1px solid rgba(52,211,153,0.45)">${u.esc(t('mtn.heroKicker', { total: summary.totalMountains }))}</span>
                  <span class="badge" style="background:rgba(255,255,255,0.12);color:#E0F2FE;border:1px solid rgba(255,255,255,0.2)">${u.esc(t('mtn.activeBankBadge', { grade }))}</span>
                </div>
                <h2 class="h-section" style="color:#FFFFFF;margin:0">${u.esc(t('mtn.heroTitle'))}</h2>
                <p class="t-sm mt-1" style="color:#CBD5E1;max-width:680px">
                  ${u.esc(t('mtn.heroSub'))}
                </p>
              </div>
              <div class="flex flex-col items-end gap-2">
                ${renderAudioButtonsHtml(false)}
                <button type="button" class="mtn-passport-btn" data-open-passport-gallery>
                  <i data-lucide="book-open" class="ic-sm"></i>
                  <span>${u.esc(t('mtn.passportBtn'))} (${summary.conqueredCount}/${summary.totalMountains})</span>
                </button>
              </div>
            </div>

            <div class="mtn-exp-hero-stats">
              <div class="mtn-exp-stat">
                <img src="${u.esc(iconFlag)}" alt="${u.esc(t('mtn.summitNodeLabel'))}" />
                <div>
                  <div class="mtn-exp-stat-val">${summary.conqueredCount}/${summary.totalMountains}</div>
                  <div class="mtn-exp-stat-lbl">${u.esc(t('mtn.statConquered'))}</div>
                </div>
              </div>
              <div class="mtn-exp-stat">
                <img src="${u.esc(iconStars)}" alt="${u.esc(t('mtn.statStars'))}" />
                <div>
                  <div class="mtn-exp-stat-val">${summary.totalStars}/${summary.maxStars} ★</div>
                  <div class="mtn-exp-stat-lbl">${u.esc(t('mtn.statStars'))}</div>
                </div>
              </div>
              <div class="mtn-exp-stat">
                <img src="${u.esc(iconIceaxe)}" alt="${u.esc(t('mtn.statElevation'))}" />
                <div>
                  <div class="mtn-exp-stat-val">${u.esc(locElev(summary.maxElevation || 0, 'mdpl'))}</div>
                  <div class="mtn-exp-stat-lbl">${u.esc(t('mtn.statElevation'))}</div>
                </div>
              </div>
              <div class="mtn-exp-stat">
                <img src="${u.esc(iconChest)}" alt="${u.esc(t('mtn.statRewards'))}" />
                <div>
                  <div class="mtn-exp-stat-val">${u.esc(t('mtn.itemsUnit', { count: summary.unlockedRewards.length }))}</div>
                  <div class="mtn-exp-stat-lbl">${u.esc(t('mtn.statRewards'))}</div>
                </div>
              </div>
            </div>

            <div class="mtn-exp-filters">
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'all' ? 'active' : ''}" data-exp-filter="all">${u.esc(t('mtn.filterAll'))}</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'unlocked' ? 'active' : ''}" data-exp-filter="unlocked">${u.esc(t('mtn.filterUnlocked'))}</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'conquered' ? 'active' : ''}" data-exp-filter="conquered">${u.esc(t('mtn.filterConquered'))} (${summary.conqueredCount})</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'secret' ? 'active' : ''}" data-exp-filter="secret">${u.esc(t('mtn.filterSecret'))}</button>
            </div>
          </section>

          <!-- 10 Seksi Level Berurutan + Lv.Bonus Puncak Rahasia -->
          ${filteredLevels.length ? filteredLevels.map(({ lv, list }) => {
            const bloomKey = BLOOM_KEY_BY_LEVEL[lv.level];
            const bloomDisp = bloomKey ? t(bloomKey) : lcMtn(lv.bloomLabel, `mtn:lv:${lv.level}:bl`);
            return `
            <section class="mtn-level-sec" data-expedition-level="${lv.level}">
              <div class="mtn-level-head ${lv.isSecret ? 'is-secret' : ''}">
                <div class="flex items-center gap-3 flex-wrap">
                  <span class="mtn-level-badge" style="background:${lv.accent}">
                    ${lv.isSecret ? `<img src="${u.esc(iconRocket)}" alt="Mars" style="width:18px;height:18px;object-fit:contain" />` : `<img src="${u.esc(iconIceaxe)}" alt="Lv" style="width:16px;height:16px;object-fit:contain" />`}
                    <span>${u.esc(lv.code)}</span>
                  </span>
                  <div>
                    <h3 class="h-card mtn-level-title" style="margin:0;color:${lv.isSecret ? '#FFF1F2' : 'var(--ink)'}">${u.esc(locLvTitle(lv))}</h3>
                    <div class="t-xs fw-6 mtn-level-sub" style="color:${lv.isSecret ? '#FECDD3' : 'var(--muted)'}">${u.esc(locLvSub(lv))}</div>
                  </div>
                </div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge mtn-level-bloom-badge" style="--lv-bg:${lv.badgeBg};--lv-accent:${lv.accent};background:var(--lv-bg);color:var(--lv-accent)">${u.esc(bloomDisp)}</span>
                  <span class="badge t-indigo mtn-level-meta-badge">${u.esc(t('mtn.questionsPerPos', { count: lv.questionsPerPos }))} • ${stories ? stories.maxOxygenForLevel(lv.level) : 4} O₂</span>
                </div>
              </div>

              <div class="mtn-card-grid ${list.length === 1 ? 'single-col' : ''}">
                ${list.map((mtn) => {
                  const unlocked = exp.isMountainUnlocked(mtn.id, prog);
                  const entry = exp.getMountainEntry(prog, mtn.id);
                  const donePos = Math.min(mtn.postCount, entry.completedPos);
                  const pctPos = Math.round((donePos / Math.max(1, mtn.postCount)) * 100);
                  const prevMtn = mtn.isSecret
                    ? exp.MOUNTAIN_BY_ID.everest
                    : exp.MOUNTAINS.find((x) => x.order === mtn.order - 1);
                  const dispName = locMtnName(mtn);
                  const dispCountry = locMtnCountry(mtn.country);
                  const dispReward = locReward(mtn);
                  const lockHint = mtn.isSecret
                    ? t('mtn.lockMarsHint')
                    : t('mtn.lockPrevMountain', { name: prevMtn ? locMtnName(prevMtn) : '' });

                  return `
                    <button
                      type="button"
                      class="mtn-card ${unlocked ? '' : 'locked'} ${entry.stars >= 1 ? 'conquered' : ''}"
                      data-open-mountain="${u.esc(mtn.id)}"
                      ${unlocked ? '' : 'aria-disabled="true"'}
                    >
                      <img src="${u.esc(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.esc(dispName)}" class="mtn-card-bg" loading="lazy" />
                      <div class="mtn-card-scrim"></div>

                      <div class="mtn-card-top">
                        <span class="mtn-elev-pill">
                          ${mtn.isSecret ? `<img src="${u.esc(iconRocket)}" alt="Mars" style="width:16px;height:16px;object-fit:contain" />` : '⛰'}
                          <span>${u.esc(exp.formatElevation(mtn))}</span>
                        </span>
                        <span class="mtn-diff-pill" style="background:${lv.accent}">${u.esc(mtn.bloomRange)}</span>
                      </div>

                      <div class="mtn-card-bot">
                        <div>
                          <h4 class="mtn-card-name">${u.esc(dispName)}</h4>
                          <div class="mtn-card-country">${u.esc(dispCountry)} • #${mtn.order}</div>
                        </div>

                        <div class="mtn-card-meta-row">
                          <span>${u.esc(t('mtn.posProgress', { done: donePos, total: mtn.postCount }))}</span>
                          ${renderStarIndicator(entry.stars, iconStars)}
                        </div>
                        <div class="mtn-card-prog-track">
                          <div class="mtn-card-prog-fill" style="width:${pctPos}%"></div>
                        </div>

                        <div class="flex items-center justify-between gap-2 flex-wrap mt-1">
                          <span class="mtn-card-reward-chip">
                            <img src="${u.esc(iconChest)}" alt="${u.esc(t('mtn.statRewards'))}" />
                            <span>${u.esc(dispReward)}</span>
                          </span>
                          <span class="badge ${entry.stars >= 1 ? 't-green' : 't-gold'}" style="font-size:11px">
                            ${entry.stars >= 1 ? (mtn.isEndless ? `Wave ${entry.endlessWave || 1}` : `${u.esc(t('mtn.conqueredLabel'))} ✓`) : (donePos > 0 ? `${u.esc(t('mtn.continueBtn'))} (${Math.min(mtn.postCount, donePos + 1)})` : `${u.esc(t('mtn.climbBtn'))} →`)}
                          </span>
                        </div>
                      </div>

                      ${unlocked ? '' : `
                        <div class="mtn-card-lock-overlay">
                          <img src="${u.esc(iconLock)}" alt="${u.esc(t('mtn.lockedLabel'))}" />
                          <div class="mtn-card-lock-txt">${u.esc(lockHint)}</div>
                        </div>`}
                    </button>`;
                }).join('')}
              </div>
            </section>`;
          }).join('') : `
            <div class="card card-pad text-center">
              <p class="fw-7 c-muted">${u.esc(t('mtn.emptyFilterMsg'))}</p>
            </div>`}
        </div>`;

      u.icons(root);
      bindAudioToggleButtons(1);

      const passportBtn = u.$('[data-open-passport-gallery]', root);
      if (passportBtn) {
        passportBtn.addEventListener('click', () => {
          if (audio) audio.playSfx('step_pos');
          openPassportBookModal();
        });
      }

      u.$$('[data-exp-filter]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.expFilter || 'all';
          render();
        });
      });

      u.$$('[data-open-mountain]', root).forEach((card) => {
        card.addEventListener('click', () => {
          const mid = card.dataset.openMountain;
          const mtnObj = exp.MOUNTAIN_BY_ID[mid];
          const curProg = store.getExpeditionProgress();
          if (!exp.isMountainUnlocked(mid, curProg)) {
            u.toast(t('mtn.lockedToastTitle'), { type: 'info', sub: t('mtn.lockedToastSub') });
            return;
          }
          activeMountainId = mid;
          resetStopwatch();
          if (audio) {
            audio.playSfx('step_pos');
            if (isBgmOn()) {
              if (typeof audio.unlockBgm === 'function') audio.unlockBgm(mtnObj ? mtnObj.level : 1);
              else audio.startBgm(mtnObj ? mtnObj.level : 1);
            }
          }
          render();

          // Show level intro dialog only on first entry to a new level
          if (mtnObj && stories && isStoriesEnabled()) {
            const seenLevels = (curProg.seenStories && curProg.seenStories.levels) || [];
            const lvKey = String(mtnObj.level);
            if (!seenLevels.includes(lvKey)) {
              store.markExpeditionStorySeen('levels', lvKey);
              const lvStory = stories.getLevelIntroStory(mtnObj.level);
              const mStory = stories.getMountainStory(mtnObj.id);
              openStoryDialogModal({
                badge: lvStory.badge,
                title: lvStory.title,
                lines: lvStory.lines,
                fact: mStory.fact,
                econLink: mStory.econLink,
                tone: lvStory.tone || (mtnObj.level >= 8 ? 'epic' : 'casual'),
                ctaLabel: t('mtn.climbBtn'),
              });
            }
          }
        });
      });
    };

    // Mountain trail detail view (checkpoint map + Raka bubble)
    const renderInsideMountain = () => {
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const mtn = exp.MOUNTAIN_BY_ID[activeMountainId];
      if (!mtn) {
        activeMountainId = null;
        renderWorldMap();
        return;
      }
      const grade = getMyGrade();
      const prog = store.getExpeditionProgress();
      const entry = exp.getMountainEntry(prog, mtn.id);
      const lv = exp.LEVEL_BY_NUM[mtn.level] || exp.EXPEDITION_LEVELS[0];
      const nodes = exp.buildPosNodes(mtn);
      const completedPos = Math.min(mtn.postCount, entry.completedPos);
      const nextFrontierIdx = Math.min(mtn.postCount, completedPos + 1);
      const userObj = store.get().user;
      const posTip = stories ? stories.getPosBubbleTip(mtn.id, nextFrontierIdx) : 'Tetap fokus dan raih Combo XP!';

      const iconBasecamp = manifest.iconUrl('icon_basecamp');
      const iconCheckpoint = manifest.iconUrl('icon_checkpoint');
      const iconFlag = manifest.iconUrl('icon_flag');
      const iconLock = manifest.iconUrl('icon_lock');
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconChest = manifest.iconUrl('icon_chest');
      const rewardImgUrl =
        mtn.unlockAvatarRewardId && EK.avatarManifest && typeof EK.avatarManifest.assetUrl === 'function'
          ? EK.avatarManifest.assetUrl(mtn.unlockAvatarRewardId)
          : '';

      const STEP_Y = 122;
      const TOP_PAD = 72;
      const BOT_PAD = 72;
      const canvasW = 640;
      const canvasH = TOP_PAD + (nodes.length - 1) * STEP_Y + BOT_PAD;

      const pts = nodes.map((nd, idx) => {
        const rev = nodes.length - 1 - idx;
        const y = TOP_PAD + rev * STEP_Y;
        const isEdge = idx === 0 || idx === nodes.length - 1;
        const x = isEdge ? canvasW / 2 : (idx % 2 === 1 ? canvasW * 0.25 : canvasW * 0.75);
        return { idx, nd, x, y, side: isEdge ? 'center' : (idx % 2 === 1 ? 'left' : 'right') };
      });

      const fullPathD = buildVerticalCurvePath(pts);
      const conqueredPts = pts.slice(0, Math.min(pts.length, completedPos + 1));
      const conqueredPathD = conqueredPts.length >= 2 ? buildVerticalCurvePath(conqueredPts) : '';

      root.innerHTML = `
        <div class="stack-4" data-mountain-inside="${u.esc(mtn.id)}">
          <!-- Header Navigasi + Audio Toggle SFX/BGM + Stopwatch Speedrun -->
          <div class="mtn-inside-topbar">
            <div class="flex items-center gap-3 flex-wrap">
              <button type="button" class="btn btn-white btn-sm" data-back-world>
                <i data-lucide="arrow-left"></i><span>${u.esc(t('mtn.backToMap'))}</span>
              </button>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge" style="background:${lv.accent};color:#fff">${u.esc(lv.code)}</span>
                  <span class="badge t-indigo">${u.esc(exp.formatElevation(mtn))}</span>
                  <span class="badge t-green">${u.esc(t('common.gradeLabel', { grade }))} • ${stories ? stories.maxOxygenForLevel(mtn.level) : 4} O₂</span>
                </div>
                <h2 class="h-card c-ink mt-1" style="margin-bottom:0">${u.esc(locMtnName(mtn))} <span class="t-xs fw-6 c-muted">(${u.esc(locMtnCountry(mtn.country))})</span></h2>
              </div>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              ${renderAudioButtonsHtml(true)}
              <div class="badge t-gold" style="padding:7px 12px;font-size:13px">
                <i data-lucide="timer" class="ic-xs"></i>
                <span>${u.esc(t('mtn.stopwatchLabel'))}: <b data-stopwatch data-no-translate="true">${u.esc(u.fmtStopwatch(swElapsedMs))}</b></span>
              </div>
              <button type="button" class="icon-btn" data-toggle-timer data-timer-running="${swRunning ? '1' : '0'}" title="Mulai/Jeda Stopwatch" aria-label="Mulai atau Jeda Stopwatch">
                <i data-lucide="${swRunning ? 'pause' : 'play'}"></i>
              </button>
              <button type="button" class="icon-btn" data-reset-timer title="Reset Stopwatch" aria-label="Reset Stopwatch">
                <i data-lucide="rotate-ccw"></i>
              </button>
            </div>
          </div>

          <!-- Panggung Atmosferik Gunung + Gelembung Tips Raka Non-Blokir + Jalur Pos Zig-Zag -->
          <section class="mtn-inside-stage">
            <img src="${u.esc(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.esc(locMtnName(mtn))}" class="mtn-inside-bg-img" />
            <div class="mtn-inside-scrim"></div>

            <div class="mtn-inside-content">
              <!-- Speech Bubble 1 Baris Non-Blokir Maskot Resmi Raka (antar-Pos biasa!) -->
              <div class="mtn-raka-bubble" data-raka-pos-tip>
                <div style="flex-shrink:0">${renderOfficialRakaHtml(44, mtn.level >= 8 ? 'epic' : mtn.level >= 5 ? 'think' : 'wave')}</div>
                <div class="mtn-raka-bubble-text">
                  <span style="color:#6EE7B7;font-weight:900">Raka:</span> <span${trAttr(posTip)}>${u.esc(lc(posTip, `mtn:tip:${mtn.id}:${nextFrontierIdx}`))}</span>
                </div>
              </div>

              <!-- Banner Peti Hadiah Puncak -->
              <div class="mtn-chest-banner">
                <div class="flex items-center gap-3">
                  <img src="${u.esc(iconChest)}" alt="${u.esc(t('mtn.statRewards'))}" style="width:48px;height:48px;object-fit:contain;flex-shrink:0" />
                  ${rewardImgUrl ? `<img src="${u.esc(rewardImgUrl)}" alt="${u.esc(locReward(mtn))}" class="mtn-reward-icon-tile" style="width:50px;height:50px;padding:4px" />` : ''}
                  <div>
                    <div class="t-xs fw-8" style="color:#FDE68A" data-i18n-static="true">${entry.stars >= 1 ? `${u.esc(t('mtn.rewardUnlockedBanner'))} ✓` : u.esc(t('mtn.rewardExpeditionBanner'))}</div>
                    <div class="fw-9" style="font-size:15px;color:#FFFFFF" data-i18n-static="true">${u.esc(locReward(mtn))}</div>
                    <div class="t-xs fw-6" style="color:#E2E8F0"${trAttr(mtn.tagline)}>${u.esc(lc(mtn.tagline, `mtn:tag:${mtn.id}`))}</div>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <div style="text-align:right">
                    <div class="t-xs fw-7" style="color:#CBD5E1">${u.esc(t('mtn.mountainProgress'))}</div>
                    <div class="fw-9" style="color:#FFFFFF">${u.esc(t('mtn.posProgress', { done: completedPos, total: mtn.postCount }))}</div>
                  </div>
                  ${renderStarIndicator(entry.stars, iconStars)}
                </div>
              </div>

              <!-- Kanvas Jalur Zig-Zag -->
              <div class="mtn-trail-canvas" style="height:${canvasH}px">
                <svg class="mtn-trail-svg" viewBox="0 0 ${canvasW} ${canvasH}" preserveAspectRatio="none" aria-hidden="true">
                  <path d="${fullPathD}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="6" stroke-dasharray="10 10" stroke-linecap="round" />
                  ${conqueredPathD ? `<path d="${conqueredPathD}" fill="none" stroke="#34D399" stroke-width="7" stroke-linecap="round" />` : ''}
                </svg>

                ${pts.map(({ idx, nd, y, side }) => {
                  const isBase = nd.type === 'basecamp';
                  const isSummit = nd.type === 'summit';
                  const posStars = Number(entry.posStars && entry.posStars[String(idx)]) || 0;
                  const isDone = !isBase && posStars >= 1;
                  const isCurrent = !isBase && idx === nextFrontierIdx;
                  const isLocked = !isBase && idx > nextFrontierIdx && !mtn.isEndless;

                  const iconUrl = isBase
                    ? iconBasecamp
                    : isLocked
                    ? iconLock
                    : isSummit
                    ? iconFlag
                    : iconCheckpoint;

                  const climberAvHtml = isCurrent
                    ? renderAvatarHtml(userObj, 56, { pose: celebrateVictory ? 'pose_celebrate' : 'pose_ready' })
                    : '';

                  const iconBtnHtml = `
                    <button
                      type="button"
                      class="mtn-pos-icon-btn ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''} ${isLocked ? 'locked' : ''}"
                      data-start-pos="${idx}"
                      ${isBase || isLocked ? 'disabled' : ''}
                      title="${u.esc(nd.title)}"
                    >
                      ${isCurrent && climberAvHtml
                        ? climberAvHtml
                        : `<img src="${u.esc(iconUrl)}" alt="${u.esc(nd.label)}" class="pos-ic" />`}
                    </button>`;

                  const nodeLabelDisp = isBase
                    ? t('mtn.basecampLabel')
                    : isSummit
                      ? `${t('mtn.posNodeLabel', { pos: idx })} · ${t('mtn.summitNodeLabel')}`
                      : t('mtn.posNodeLabel', { pos: idx });

                  const infoCardHtml = `
                    <div class="mtn-pos-info-card ${isCurrent ? 'current' : ''} ${isDone ? 'done' : ''}">
                      <div class="flex items-center justify-between gap-2">
                        <span class="fw-9" style="font-size:13.5px;color:#FFFFFF">${u.esc(nodeLabelDisp)}</span>
                        <span class="t-xs fw-8" style="color:#93C5FD">${u.esc(locElev(nd.elevation, mtn.elevationUnit || 'mdpl'))}</span>
                      </div>
                      <div class="flex items-center justify-between gap-2 mt-1">
                        ${isBase
                          ? `<span class="t-xs fw-7" style="color:#A7F3D0">${u.esc(t('mtn.basecampStart'))}</span>`
                          : isLocked
                          ? `<span class="t-xs fw-7" style="color:#94A3B8">${u.esc(t('mtn.unlockPrevPos', { pos: idx - 1 }))}</span>`
                          : `${renderStarIndicator(posStars, iconStars)}
                             <button type="button" class="btn ${isCurrent ? 'btn-primary' : 'btn-white'} btn-sm" style="padding:4px 10px;min-height:28px;font-size:11.5px" data-start-pos="${idx}">
                               ${u.esc(isDone ? t('mtn.repeatPosBtn') : (isSummit ? t('mtn.conquerBtn') : t('mtn.startPosBtn')))}
                             </button>`}
                      </div>
                    </div>`;

                  let rowJustify = 'center';
                  let rowContent = '';
                  if (side === 'left') {
                    rowJustify = 'flex-start';
                    rowContent = `<div style="display:flex;align-items:center;gap:16px;margin-left:14%">${iconBtnHtml}${infoCardHtml}</div>`;
                  } else if (side === 'right') {
                    rowJustify = 'flex-end';
                    rowContent = `<div style="display:flex;align-items:center;gap:16px;margin-right:14%">${infoCardHtml}${iconBtnHtml}</div>`;
                  } else {
                    rowJustify = 'center';
                    rowContent = `<div style="display:flex;align-items:center;gap:16px">${iconBtnHtml}${infoCardHtml}</div>`;
                  }

                  return `<div class="mtn-pos-row" style="top:${y}px;justify-content:${rowJustify}">${rowContent}</div>`;
                }).join('')}
              </div>
            </div>
          </section>
        </div>`;

      u.icons(root);
      bindAudioToggleButtons(mtn.level);

      const insideLang = getCurLang();
      if (insideLang !== 'id' && EK.contentTranslator && typeof EK.contentTranslator.ensureTranslated === 'function') {
        EK.contentTranslator.bindExplicitElements(root, insideLang);
        const insideDynamic = [posTip, mtn.tagline].filter(Boolean);
        EK.contentTranslator.ensureTranslated(insideDynamic, { lang: insideLang, scopeId: 'mtn-inside', priority: 'low' }).catch(() => {});
      }

      const backBtn = u.$('[data-back-world]', root);
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          stopStopwatch();
          activeMountainId = null;
          if (audio && isBgmOn()) audio.startBgm(1);
          render();
        });
      }

      const toggleSw = u.$('[data-toggle-timer]', root);
      if (toggleSw) {
        toggleSw.addEventListener('click', () => {
          if (swRunning) {
            stopStopwatch();
            updateStopwatchDom();
          } else {
            startStopwatch();
          }
        });
      }

      const resetSw = u.$('[data-reset-timer]', root);
      if (resetSw) {
        resetSw.addEventListener('click', resetStopwatch);
      }

      u.$$('[data-start-pos]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pIdx = Number(btn.dataset.startPos);
          const nd = nodes[pIdx];
          if (!nd || nd.type === 'basecamp') return;
          if (pIdx > nextFrontierIdx && !mtn.isEndless) {
            u.toast(t('mtn.unlockPrevToast', { pos: pIdx - 1 }), { type: 'info' });
            return;
          }
          openPosQuizModal(mtn, nd);
        });
      });
    };

    const render = () => {
      if (destroyed) return;
      if (activeMountainId) renderInsideMountain();
      else renderWorldMap();
    };

    render();
    if (pendingAutoFocusPos && activeMountainId) {
      const targetPos = pendingAutoFocusPos;
      pendingAutoFocusPos = null;
      setTimeout(() => {
        if (destroyed) return;
        const posBtn = u.$(`[data-start-pos="${targetPos}"]`, root);
        if (posBtn && typeof posBtn.scrollIntoView === 'function') {
          try { posBtn.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
          posBtn.classList.add('ob-focus-pulse');
          setTimeout(() => posBtn.classList.remove('ob-focus-pulse'), 1800);
        }
      }, 160);
    }
    if (audio && isBgmOn()) {
      audio.startBgm(activeMountainId && exp.MOUNTAIN_BY_ID[activeMountainId] ? exp.MOUNTAIN_BY_ID[activeMountainId].level : 1);
    }

    const unsub = store.on ? store.on('mountain', () => { if (!destroyed) render(); }) : null;
    const unsubLang = store.on ? store.on('language', () => { if (!destroyed) render(); }) : null;
    return () => {
      destroyed = true;
      stopStopwatch();
      if (audio) audio.stopBgm();
      if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
        EK.contentTranslator.cancelScope('mtn-inside');
        EK.contentTranslator.cancelScope('mtn-quiz-active');
        EK.contentTranslator.cancelScope('mtn-quiz-next');
      }
      if (typeof unsub === 'function') unsub();
      if (typeof unsubLang === 'function') unsubLang();
    };
  };
})();
