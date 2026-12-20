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

  const QUICK_JUMP_SEGMENTS = Object.freeze([
    Object.freeze({ id: 'lv1_5', label: 'Lv. 1-5', minLevel: 1, maxLevel: 5, targetLevel: 1, isSecret: false }),
    Object.freeze({ id: 'lv6_10', label: 'Lv. 6-10', minLevel: 6, maxLevel: 10, targetLevel: 6, isSecret: false }),
    Object.freeze({ id: 'lv11_15', label: 'Lv. 11-15', minLevel: 11, maxLevel: 15, targetLevel: 11, isSecret: false }),
    Object.freeze({ id: 'lv16_20', label: 'Lv. 16-20', minLevel: 16, maxLevel: 20, targetLevel: 16, isSecret: false }),
    Object.freeze({ id: 'secret', label: '★ Rahasia', minLevel: 21, maxLevel: 21, targetLevel: 21, isSecret: true }),
  ]);

  function findActiveMountainTarget(prog, expApi) {
    const expMod = expApi || EK.mountainsExpedition;
    const list = (expMod && Array.isArray(expMod.MOUNTAINS)) ? expMod.MOUNTAINS : [];
    if (!list.length) return null;
    const safeProg = prog && typeof prog === 'object' ? prog : { mountains: {} };
    const isUnlocked = (id) => (expMod && typeof expMod.isMountainUnlocked === 'function' ? expMod.isMountainUnlocked(id, safeProg) : false);
    const getEntry = (id) => (expMod && typeof expMod.getMountainEntry === 'function' ? expMod.getMountainEntry(safeProg, id) : { completedPos: 0, stars: 0 });

    // Highest unlocked mountain currently in progress (not yet conquered)
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const mtn = list[i];
      if (!isUnlocked(mtn.id)) continue;
      const entry = getEntry(mtn.id);
      const done = Math.min(mtn.postCount, Number(entry && entry.completedPos) || 0);
      const conquered = (Number(entry && entry.stars) || 0) >= 1 || done >= mtn.postCount;
      if (!conquered && done > 0) return mtn;
    }
    // Highest unlocked mountain ready to climb (not yet conquered)
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const mtn = list[i];
      if (!isUnlocked(mtn.id)) continue;
      const entry = getEntry(mtn.id);
      const done = Math.min(mtn.postCount, Number(entry && entry.completedPos) || 0);
      const conquered = (Number(entry && entry.stars) || 0) >= 1 || done >= mtn.postCount;
      if (!conquered) return mtn;
    }
    // All unlocked peaks conquered: return highest unlocked mountain
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (isUnlocked(list[i].id)) return list[i];
    }
    return list[0];
  }

  function resolveQuizSourceAttribution(q, mountainLevel = 1, grade = 11) {
    if (!q || typeof q !== 'object') return null;
    const rawLabel = String(q.sourceLabel || q.source_label || q.sourceName || q.source_name || '').trim();
    const lvCode = String(q.osnLevel || (typeof q.level === 'string' ? q.level : '') || '').trim().toUpperCase();
    const isOsn = Boolean(q.isOsnQuestion) || /^OSN-[KPN]/.test(lvCode) || /\bosn\b/i.test(rawLabel) || String(q.id || '').startsWith('osn_');

    if (isOsn) {
      const tag = /^OSN-[KPN]/.test(lvCode) ? lvCode : 'OSN Ekonomi';
      const yr = q.year ? String(q.year).trim() : '';
      const qNum = q.questionNumber ? `Soal #${q.questionNumber}` : '';
      const org = String(q.sourceName || '').trim() || 'Puspresnas';
      const parts = [[tag, yr].filter(Boolean).join(' '), qNum, org].filter(Boolean);
      return {
        kind: 'osn',
        text: parts.join(' · '),
        osnLevel: tag,
      };
    }

    const isTka = Number(grade) === 12 && (/\btka\b|mandiri|simak|utul|utbk/i.test(rawLabel) || Number(mountainLevel) >= 17);
    if (isTka && (q.sourceType === 'arsip_internet' || q.source_type === 'official_archive' || q.source_type === 'internet_archive')) {
      return {
        kind: 'tka',
        text: rawLabel && /tka|mandiri|simak|utul|utbk/i.test(rawLabel) ? rawLabel : 'TKA & Mandiri PTN',
        osnLevel: '',
      };
    }
    return null;
  }

  EK.mountainNavHelpers = Object.freeze({
    QUICK_JUMP_SEGMENTS,
    findActiveMountainTarget,
    resolveQuizSourceAttribution,
  });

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
    const chapterCfg = EK.mountainChapterConfig || (EK.data && EK.data.mountainChapterConfig) || null;
    const rakaAssets = EK.rakaPathAssets || (EK.data && EK.data.rakaPathAssets) || null;
    const rakaCompanion = EK.rakaTrackCompanion || (EK.components && EK.components.rakaTrackCompanion) || null;

    const getRakaImg = (key) => {
      if (rakaAssets && typeof rakaAssets.getRakaPathAsset === 'function') {
        return rakaAssets.getRakaPathAsset(key);
      }
      return 'assets/mascot/path/raka-campfire.webp';
    };

    const STEP_ICON_MAP = {
      concept: 'book-open',
      practice: 'star',
      applied: 'bar-chart-2',
      chest: 'gift',
      review: 'rotate-ccw',
      match: 'layers',
      boss: 'trophy',
    };

    const STEP_SHORT_LABELS = {
      concept: 'Pahami Konsep',
      practice: 'Latihan Inti',
      applied: 'Kasus & Hitungan',
      chest: 'Peti Bekal',
      review: 'Review Salah',
      match: 'Pasangkan',
      boss: 'Uji Puncak Pos',
    };

    const S_CURVE_SHIFTS = [0, 0.76, 1.05, 0.70, -0.45, -0.78, 0];

    const POS_STAGE_PROGRESSION = [
      { short: 'FONDASI', focus: 'Fondasi Konsep & Istilah Inti' },
      { short: 'PENERAPAN', focus: 'Penerapan & Latihan Terarah' },
      { short: 'ANALISIS', focus: 'Analisis Kasus & Perhitungan' },
      { short: 'STRATEGI', focus: 'Pendalaman Strategi & Kurva' },
      { short: 'SINTESIS', focus: 'Sintesis Lintas Konsep' },
      { short: 'SIMULASI', focus: 'Simulasi Ujian Terpadu' },
    ];

    const getPosStageInfo = (posIdx, totalPosCount, chapterIds = [], grade = 11) => {
      const p = Math.max(1, Number(posIdx) || 1);
      const tot = Math.max(1, Number(totalPosCount) || 3);
      const isSummitPos = p >= tot;
      const stage = isSummitPos
        ? { short: 'PUNCAK', focus: 'Simulasi HOTS & Uji Puncak' }
        : (POS_STAGE_PROGRESSION[Math.min(p - 1, POS_STAGE_PROGRESSION.length - 1)] || POS_STAGE_PROGRESSION[0]);

      const matched = resolveCurriculumChapters(chapterIds, grade);
      const topicPool = [];
      const pushUniqueTopic = (raw) => {
        const clean = stripTagsPlain(raw).replace(/\s*\([^)]{22,}\)\s*$/g, '').trim();
        if (clean && !topicPool.some((x) => x.toLowerCase() === clean.toLowerCase())) {
          topicPool.push(clean);
        }
      };
      matched.forEach((ch) => {
        if (Array.isArray(ch.subtopics)) ch.subtopics.forEach(pushUniqueTopic);
      });
      if (topicPool.length < tot) {
        matched.forEach((ch) => {
          if (Array.isArray(ch.sections)) {
            ch.sections.forEach((sec) => { if (sec && sec.h) pushUniqueTopic(sec.h); });
          }
        });
      }

      const posHeadingTitle =
        topicPool.length >= tot
          ? (isSummitPos ? `Uji Puncak: ${topicPool[p - 1]}` : topicPool[p - 1])
          : stage.focus;

      return {
        shortTag: stage.short,
        stageFocus: stage.focus,
        posHeadingTitle,
      };
    };

    const scrollMountainViewToTop = () => {
      try {
        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.scrollTop = 0;
        }
        if (root && typeof root.closest === 'function') {
          const scroller = root.closest('.view') || root.closest('.main');
          if (scroller) scroller.scrollTop = 0;
        }
      } catch (e) {}
    };

    const UNIT_THEME_ROTATION = ['emerald', 'violet', 'sky', 'tangerine', 'teal', 'rose'];
    const BIOME_THEME_OFFSET = {
      pine: 0,
      night: 1,
      snow: 2,
      savanna: 3,
      volcanic: 5,
    };
    const getUnitThemeForPos = (biomeKey, posIdx) => {
      const start = Object.prototype.hasOwnProperty.call(BIOME_THEME_OFFSET, biomeKey) ? BIOME_THEME_OFFSET[biomeKey] : 0;
      const offset = Math.max(0, (Number(posIdx) || 1) - 1);
      return UNIT_THEME_ROTATION[(start + offset) % UNIT_THEME_ROTATION.length];
    };

    const stripTagsPlain = (htmlStr) => String(htmlStr || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    const resolveCurriculumChapters = (chapterIds = [], grade = 11) => {
      const allChapters = (EK.data && Array.isArray(EK.data.chapters)) ? EK.data.chapters : [];
      const wanted = Array.isArray(chapterIds) ? chapterIds.map((x) => String(x || '').trim()).filter(Boolean) : [];
      const matched = [];
      wanted.forEach((cid) => {
        const found = allChapters.find((c) => c && String(c.id) === cid);
        if (found) matched.push(found);
      });
      if (!matched.length && allChapters.length) {
        const sameGrade = allChapters.find((c) => c && Number(c.kelas || c.grade_level) === Number(grade));
        if (sameGrade) matched.push(sameGrade);
      }
      return matched;
    };

    const shuffleArrayCopy = (list) => {
      const arr = Array.isArray(list) ? list.slice() : [];
      for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    };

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
      const lang = getCurLang();
      if (lang === 'id') return lv.title;
      const k = `mtn.lv20.${lv.level}.title`;
      const v = t(k);
      if (v && v !== k) return v;
      return lc(lv.title, `mtn:lv20:${lv.level}:title`);
    };
    const locLvSub = (lv) => {
      if (!lv) return '';
      const lang = getCurLang();
      if (lang === 'id') return lv.subtitle;
      const k = `mtn.lv20.${lv.level}.sub`;
      const v = t(k);
      if (v && v !== k) return v;
      return lc(lv.subtitle, `mtn:lv20:${lv.level}:sub`);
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
    let activeJumpSegment = 'lv1_5';
    let celebrateVictory = false;
    let destroyed = false;
    let extraOxygenBonus = 0;
    let cleanupCompanions = null;
    let autoScrolledKey = '';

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

    // Summit passport stamp collection modal (57 peaks with lightweight filter)
    const openPassportBookModal = () => {
      const prog = store.getExpeditionProgress();
      const summary = exp.summarizeExpedition(prog);
      const userObj = store.get().user;
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconChest = manifest.iconUrl('icon_chest');
      let passportFilter = 'all';

      const unlockedCount = exp.MOUNTAINS.filter((mtn) => exp.isMountainUnlocked(mtn.id, prog)).length;

      const m = u.modal({
        id: 'mountain-passport-book-modal',
        size: 'lg',
        dismissible: true,
        html: `<div class="stack-4" data-passport-book></div>`,
      });

      const paintPassport = () => {
        const container = u.$('[data-passport-book]', m.el);
        if (!container) return;
        const visibleMountains = exp.MOUNTAINS.filter((mtn) => {
          const entry = exp.getMountainEntry(prog, mtn.id);
          const stamped = entry.stars >= 1;
          const unlocked = exp.isMountainUnlocked(mtn.id, prog);
          if (passportFilter === 'unlocked') return unlocked;
          if (passportFilter === 'completed') return stamped;
          return true;
        });

        container.innerHTML = `
            <div class="flex items-center justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-3">
                ${renderAvatarHtml(userObj, 52, { pose: 'pose_celebrate' })}
                <div>
                  <div class="t-xs fw-9 c-green">${u.escapeHtml(t('mtn.passportBtn').toUpperCase())}</div>
                  <h3 class="h-card c-ink" style="margin:0">${u.escapeHtml(t('mtn.passportBtn'))} (${summary.conqueredCount}/${summary.totalMountains}) • ${summary.totalStars}/${summary.maxStars} ★</h3>
                </div>
              </div>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.escapeHtml(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-passport-filters" role="tablist" aria-label="Filter Paspor Puncak">
              <button type="button" class="mtn-passport-filter-btn ${passportFilter === 'all' ? 'is-active' : ''}" data-passport-filter="all" aria-pressed="${passportFilter === 'all' ? 'true' : 'false'}">Semua (${summary.totalMountains})</button>
              <button type="button" class="mtn-passport-filter-btn ${passportFilter === 'unlocked' ? 'is-active' : ''}" data-passport-filter="unlocked" aria-pressed="${passportFilter === 'unlocked' ? 'true' : 'false'}">Terbuka (${unlockedCount})</button>
              <button type="button" class="mtn-passport-filter-btn ${passportFilter === 'completed' ? 'is-active' : ''}" data-passport-filter="completed" aria-pressed="${passportFilter === 'completed' ? 'true' : 'false'}">Selesai (${summary.conqueredCount})</button>
            </div>

            ${visibleMountains.length ? `
              <div class="mtn-passport-grid" data-i18n-static="true">
                ${visibleMountains.map((mtn) => {
                  const entry = exp.getMountainEntry(prog, mtn.id);
                  const stamped = entry.stars >= 1;
                  const dispName = locMtnName(mtn);
                  const dispRew = locReward(mtn);
                  return `
                    <div class="mtn-stamp-slot ${stamped ? 'stamped' : ''}" data-passport-slot="${u.escapeHtml(mtn.id)}">
                      <img src="${u.escapeHtml(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.escapeHtml(dispName)}" class="mtn-stamp-thumb ${stamped ? '' : 'locked-img'}" loading="lazy" decoding="async" />
                      <div class="flex items-center justify-between gap-1">
                        <span class="t-xs fw-9" style="color:${stamped ? '#6EE7B7' : 'var(--muted)'}">${mtn.isSecret ? 'Lv.★' : `Lv.${mtn.level}`} • #${mtn.order}</span>
                        <span class="t-xs fw-8" style="color:${stamped ? '#FDE68A' : 'var(--muted)'}">${u.escapeHtml(exp.formatElevation(mtn))}</span>
                      </div>
                      <div class="fw-9" style="font-size:13px;line-height:1.25;color:${stamped ? '#FFFFFF' : 'var(--ink)'}">${u.escapeHtml(dispName)}</div>
                      <div class="t-xs fw-6" style="color:${stamped ? '#CBD5E1' : 'var(--muted)'}">${u.escapeHtml(locMtnCountry(mtn.country))}</div>
                      ${stamped
                        ? `<div class="flex items-center justify-between gap-1 mt-1">
                             ${renderStarIndicator(entry.stars, iconStars)}
                             <span class="t-xs fw-7" style="color:#A7F3D0">${u.escapeHtml(formatConquestDate(entry.conqueredAt))}</span>
                           </div>
                           <div class="flex items-center gap-1 mt-1" style="font-size:11px;font-weight:800;color:#FDE68A">
                             <img src="${u.escapeHtml(iconChest)}" alt="Reward" style="width:15px;height:15px;object-fit:contain" />
                             <span>${u.escapeHtml(dispRew)}</span>
                           </div>`
                        : `<div class="t-xs fw-8 mt-1" style="color:var(--muted)">${u.escapeHtml(t('mtn.notConqueredYet'))}</div>`}
                    </div>`;
                }).join('')}
              </div>`
            : `<div class="card card-pad text-center">
                 <div class="fw-8 t-sm c-ink">Belum ada stempel pada filter ini</div>
                 <p class="t-xs fw-6 c-muted mt-1">Taklukkan puncak gunung pertamamu untuk mengoleksi stempel Paspor Puncak.</p>
               </div>`}`;
        u.icons(container);
        u.$$('[data-passport-filter]', container).forEach((btn) => {
          btn.addEventListener('click', () => {
            passportFilter = btn.dataset.passportFilter || 'all';
            paintPassport();
          });
        });
      };

      paintPassport();
    };

    // Checkpoint & Step hybrid quiz modal (oxygen, combo, media, matrix_tf, step-aware & jumpTest)
    const openPosQuizModal = async (mountain, posNode, { isRetry = false, step = null, isJumpTest = false } = {}) => {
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
      const posIndex = Math.max(1, Number(posNode.index || posNode.posIndex) || 1);
      const effectiveStepType = isJumpTest ? 'jump_test' : (step && (step.stepType || step.stepId)) || 'boss';
      const effectiveStepId = isJumpTest ? 'jump_test' : (step && (step.stepId || step.stepType)) || 'boss';
      const qCount = isJumpTest
        ? Math.max(5, Number(step && step.questionCount) || 5)
        : (step && Number(step.questionCount) > 0 ? Number(step.questionCount) : exp.getQuestionsCountForMountain(mountain));
      const seenIds = typeof store.getSeenQuestionIds === 'function' ? store.getSeenQuestionIds() : [];
      const baseMaxOxygen = stories ? stories.maxOxygenForLevel(mountain.level) : (mountain.level <= 8 ? 4 : mountain.level <= 15 ? 3 : 2);
      const usedChestBonusO2 = extraOxygenBonus > 0 ? 1 : 0;
      if (usedChestBonusO2 > 0) extraOxygenBonus = Math.max(0, extraOxygenBonus - 1);
      const maxOxygen = baseMaxOxygen + usedChestBonusO2;
      const iconStarsUrl = manifest.iconUrl('icon_stars3');
      const iconChestUrl = manifest.iconUrl('icon_chest');
      const stepContextLabel = isJumpTest
        ? `Tes Loncat Pos ${posIndex}`
        : (step && step.title ? step.title : (posNode.label || `Pos ${posIndex}`));
      const headerRakaKey = isJumpTest
        ? 'speedrun'
        : effectiveStepType === 'applied'
          ? 'chart'
          : effectiveStepType === 'review'
            ? 'restO2'
            : 'climb';
      const headerRakaUrl = getRakaImg(headerRakaKey);
      const priorWrongCount =
        effectiveStepType === 'review' && qEngine && typeof qEngine.getWrongQuestionIds === 'function'
          ? qEngine.getWrongQuestionIds({ mountainId: mountain.id, grade }).length
          : 0;

      let questions = [];
      let qIdx = 0;
      let score = 0;
      let oxygen = maxOxygen;
      let combo = 0;
      let maxCombo = 0;
      let comboBonusXp = 0;
      let wrongItems = [];
      let wrongQuestionIdsRun = [];
      let correctQuestionIdsRun = [];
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
      let showTranslation = false;
      let quizModalClosed = false;

      const m = u.modal({
        id: 'mountain-expedition-quiz-modal',
        size: 'lg',
        dismissible: true,
        onClose: () => {
          quizModalClosed = true;
          showTranslation = false;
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
              <div style="display:flex;justify-content:center">
                <img src="${u.esc(getRakaImg('restO2'))}" alt="Raka mengisi ulang O2" width="112" height="112" decoding="async" style="width:112px;height:112px;object-fit:contain" />
              </div>
              <div>
                <span class="badge t-rose mb-2">O2 0/${maxOxygen}</span>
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
              openPosQuizModal(mountain, posNode, { isRetry: true, step, isJumpTest });
            });
          }
          return;
        }

        /* Layar Ringkasan Hasil Pos / Step */
        if (finished && finalResult) {
          const passed = finalResult.passed;
          const rewardImgUrl =
            finalResult.rewardId && EK.avatarManifest && typeof EK.avatarManifest.assetUrl === 'function'
              ? EK.avatarManifest.assetUrl(finalResult.rewardId)
              : '';
          const resultRakaKey = passed
            ? (isJumpTest || effectiveStepType === 'boss' || finalResult.isPosCompleted ? 'summit' : 'thumbsUp')
            : 'restO2';
          const resultStarsVal = Number(finalResult.posStars || finalResult.stepStars) || 0;
          const resultStatusText = passed
            ? (isJumpTest ? `LONCAT POS ${posIndex} LULUS` : (effectiveStepType === 'boss' ? t('mtn.conqueredLabel').toUpperCase() : 'LANGKAH SELESAI'))
            : (isJumpTest ? 'BELUM MENCAPAI 80%' : t('qb.predRetry').toUpperCase());

          mRoot.innerHTML = `
            <div class="stack-4 text-center" style="padding:10px 6px" data-pos-summary-screen>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
              </div>
              <div style="display:flex;justify-content:center">
                <img src="${u.esc(getRakaImg(resultRakaKey))}" alt="Raka hasil latihan" width="124" height="124" decoding="async" style="width:124px;height:124px;object-fit:contain" />
              </div>
              <div>
                <div class="badge ${passed ? 't-green' : 't-rose'} mb-2">${u.esc(resultStatusText)}</div>
                <h3 class="h-section c-ink">${u.esc(`Pos ${posIndex}: ${stepContextLabel}`)}</h3>
                <p class="t-sm c-muted mt-1">${u.esc(t('qb.scoreLabel'))}: <b>${score}/${questions.length}</b> (${finalResult.accuracyPct}%) · O2: <b>${oxygen}/${maxOxygen}</b>${maxCombo >= 2 ? ` · Combo <b>x${maxCombo}</b> (+${comboBonusXp} XP)` : ''}</p>
              </div>

              <div class="flex items-center justify-center gap-3 flex-wrap">
                <div class="card card-pad-sm" style="min-width:124px">
                  <div class="t-xs fw-7 c-muted">${u.esc(t('mtn.statStars'))}</div>
                  <div class="mt-1">${renderStarIndicator(resultStarsVal, iconStarsUrl)}</div>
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
                    <img src="${u.esc(iconChestUrl)}" alt="Reward" width="46" height="46" style="width:46px;height:46px;object-fit:contain" />
                    ${rewardImgUrl ? `<img src="${u.esc(rewardImgUrl)}" alt="${u.esc(finalResult.rewardName)}" class="mtn-reward-icon-tile" width="54" height="54" style="width:54px;height:54px;padding:4px" />` : ''}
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
                  <i data-lucide="flag"></i><span>${u.esc(finalResult.isSummitPass && passed ? t('mtn.passportBtn') : t('common.finish'))}</span>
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
              openPosQuizModal(mountain, posNode, { isRetry: true, step, isJumpTest });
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
        const attribution = resolveQuizSourceAttribution(rawQ, mountain.level, grade);
        const rawTranslationId = String((rawQ && rawQ.translationId) || (q && q.translationId) || '').trim();
        const attributionHtml = attribution
          ? `<div class="mtn-osn-bar" data-mtn-osn-attribution="true">
               <span class="mtn-osn-badge ${attribution.kind === 'tka' ? 'is-tka' : ''}">
                 <i data-lucide="${attribution.kind === 'tka' ? 'award' : 'trophy'}" class="ic-xs"></i>
                 <span>${u.escapeHtml(attribution.text)}</span>
               </span>
             </div>`
          : '';
        const osnTranslationHtml = rawTranslationId
          ? `<div class="stack-2" data-mtn-osn-tr-wrap="true">
               <div>
                 <button type="button" class="mtn-osn-tr-btn" data-mtn-toggle-tr aria-expanded="${showTranslation ? 'true' : 'false'}">
                   <i data-lucide="languages" class="ic-sm"></i>
                   <span>${u.escapeHtml(showTranslation ? 'Sembunyikan Terjemahan ID' : 'Lihat Terjemahan ID')}</span>
                 </button>
               </div>
               ${showTranslation
                 ? `<div class="mtn-osn-tr-panel" data-mtn-osn-tr-panel="true">
                      <div class="mtn-osn-tr-kicker">${u.escapeHtml('Terjemahan Bahasa Indonesia')}</div>
                      <div>${u.escapeHtml(rawTranslationId).replace(/\n/g, '<br/>')}</div>
                    </div>`
                 : ''}
             </div>`
          : '';
        const origToggleHtml = curLang !== 'id'
          ? `<span class="learn-tr-pill" data-mtn-tr-pill style="${q._translating && !showOriginalQ ? '' : 'display:none'}"><i data-lucide="loader-2" class="ic-xs learn-tr-spin"></i><span>${u.esc(t('common.translating'))}</span></span><button type="button" class="btn btn-xs ${showOriginalQ ? 'btn-amber' : 'btn-white'}" data-mtn-toggle-orig><i data-lucide="languages" class="ic-xs"></i><span>${u.esc(showOriginalQ ? t('common.translatedView') : t('common.originalId'))}</span></button>`
          : '';

        mRoot.innerHTML = `
          <div class="stack-4">
            <div class="flex items-center justify-between flex-wrap gap-2" data-i18n-static="true">
              <div class="flex items-center gap-2">
                <img src="${u.esc(headerRakaUrl)}" alt="Raka pendamping kuis" width="48" height="48" decoding="async" class="mtn-quiz-raka-ctx" />
                <div>
                  <div class="t-xs fw-8 c-muted">${u.esc(locMtnName(mountain))} · ${u.esc(t('common.gradeLabel', { grade }))} · Pos ${posIndex}${usedChestBonusO2 ? ' · +1 O2 Bekal' : ''}</div>
                  <h3 class="h-card c-ink" style="margin:0">${u.esc(stepContextLabel)} (${qIdx + 1}/${questions.length})</h3>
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
                  ? `<span class="mtn-combo-badge" data-combo-badge>Combo x${combo} (+${comboBonusXp} XP)</span>`
                  : isJumpTest
                    ? `<span class="t-xs fw-8 c-ink">Target Loncat: minimal 80% benar</span>`
                    : effectiveStepType === 'review'
                      ? `<span class="t-xs fw-8 c-ink">${priorWrongCount > 0 ? `Mengulang ${priorWrongCount} soal keliru` : 'Pemantapan ringan bab Pos'}</span>`
                      : `<span class="t-xs fw-8 c-muted">${u.esc(t('mtn.comboHint'))}</span>`}
              </div>
            </div>

            <div style="width:100%;height:8px;border-radius:99px;background:var(--line);overflow:hidden">
              <div style="width:${pctProg}%;height:100%;background:linear-gradient(90deg,#10B981,#34D399);transition:width .25s ease"></div>
            </div>

            <!-- Kotak Stimulus Media + Atribusi OSN/TKA + Teks Soal + Toggle Terjemahan ID + Baris Sumber Soal -->
            <div class="card card-pad stack-3" style="border-width:2px"${showOriginalQ ? ' data-no-translate="true"' : ''}>
              ${attributionHtml}
              ${mediaHtml}
              <p class="fw-7 c-ink" style="font-size:15.5px;line-height:1.65;margin:0;white-space:pre-line"${trAttr(rawPromptText, { mode: 'lines', showOriginal: showOriginalQ })}>${u.escapeHtml(promptText)}</p>
              ${osnTranslationHtml}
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

        const trToggleBtn = u.$('[data-mtn-toggle-tr]', mRoot);
        if (trToggleBtn) {
          trToggleBtn.addEventListener('click', () => {
            showTranslation = !showTranslation;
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
            if (q.id && !correctQuestionIdsRun.includes(q.id)) correctQuestionIdsRun.push(q.id);
            if (effectiveStepType === 'review' && q.id && qEngine && typeof qEngine.clearWrongQuestions === 'function') {
              qEngine.clearWrongQuestions({ questionIds: [q.id] });
            }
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
            if (rawQ && rawQ.id) {
              wrongQuestionIdsRun.push(rawQ);
              if (qEngine && typeof qEngine.recordWrongQuestions === 'function') {
                qEngine.recordWrongQuestions({ questionIds: [rawQ], mountainId: mountain.id, grade });
              }
            }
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
                if (!Number.isInteger(rIdx) || rIdx < 0) return;
                const val = vStr === 'true';
                matrixSelections[rIdx] = matrixSelections[rIdx] === val ? null : val;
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
                  qEngine.recordAttempt({
                    mountainId: mountain.id,
                    posIndex,
                    stepId: effectiveStepId,
                    questions,
                    wrongIds: wrongQuestionIdsRun,
                    correctIds: effectiveStepType === 'review' ? correctQuestionIdsRun : [],
                    grade,
                  });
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
                  qEngine.recordAttempt({
                    mountainId: mountain.id,
                    posIndex,
                    stepId: effectiveStepId,
                    questions,
                    wrongIds: wrongQuestionIdsRun,
                    correctIds: effectiveStepType === 'review' ? correctQuestionIdsRun : [],
                    grade,
                  });
                }
                if (typeof store.recordMountainStepCompletion === 'function') {
                  finalResult = store.recordMountainStepCompletion({
                    mountainId: mountain.id,
                    posIndex,
                    stepId: effectiveStepId,
                    stepType: effectiveStepType,
                    score,
                    total: questions.length,
                    elapsedMs: swElapsedMs,
                    answeredIds,
                    wrongIds: wrongQuestionIdsRun,
                    correctIds: effectiveStepType === 'review' ? correctQuestionIdsRun : [],
                    isJumpTest,
                    jumped: isJumpTest,
                    comboBonusXp,
                    anchor: nextBtn,
                  });
                } else {
                  finalResult = store.recordExpeditionPosResult({
                    mountainId: mountain.id,
                    posIndex,
                    score,
                    total: questions.length,
                    elapsedMs: swElapsedMs,
                    answeredIds,
                    comboBonusXp,
                    anchor: nextBtn,
                  });
                }
                finished = true;
                if (finalResult.passed) {
                  if ((finalResult.isPosCompleted || posIndex === 1) && EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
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
                showTranslation = false;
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
            Number(mountain.postCount || mountain.totalPos || mountain.posCount || (Array.isArray(mountain.posNodes) ? mountain.posNodes.length : 0)) || 4;
          questions = qEngine.drawMountainQuestions({
            mountainId: mountain.id,
            mountainLevel: mountain.level,
            posIndex,
            totalPos: totalPosForMtn,
            grade,
            count: qCount,
            stepId: effectiveStepId,
            stepType: effectiveStepType,
            isRetry,
          });
        }
        if (!Array.isArray(questions) || questions.length < qCount) {
          const extra = await hybrid.getExpeditionPosQuestions({
            grade,
            difficultyLevel: mountain.difficultyTier,
            mountainId: mountain.id,
            mountainLevel: mountain.level,
            posIndex,
            totalPos: Number(mountain.postCount || mountain.totalPos || 4),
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

    // Step 1: Modal Pahami Konsep (header raka-study.webp + poin inti & rumus kurikulum)
    const openConceptModal = (mountain, posData, step, { isPosLocked = false, isDone = false } = {}) => {
      if (!mountain || !posData || !step) return;
      const grade = getMyGrade();
      const posIndex = posData.posIndex;
      const ref = step.conceptRef || {};
      const matchedChapters = resolveCurriculumChapters(ref.chapterIds || [], grade);
      const chapterTitle = ref.chapterTitle || posData.chapterTitle || step.subtitle || `Materi Pos ${posIndex}`;

      const keyPoints = [];
      const formulas = [];
      let workedExample = null;
      const sectionBriefs = [];

      matchedChapters.forEach((ch) => {
        if (Array.isArray(ch.keyPoints)) {
          ch.keyPoints.forEach((pt) => {
            const clean = stripTagsPlain(pt);
            if (clean && !keyPoints.includes(clean)) keyPoints.push(clean);
          });
        }
        if (Array.isArray(ch.formulas)) {
          ch.formulas.forEach((fm) => {
            if (fm && (fm.name || fm.f)) formulas.push(fm);
          });
        }
        if (!workedExample && ch.example && ch.example.q) {
          workedExample = ch.example;
        }
        if (Array.isArray(ch.sections)) {
          ch.sections.forEach((sec) => {
            if (sec && sec.h && sec.p) {
              sectionBriefs.push({ h: stripTagsPlain(sec.h), p: stripTagsPlain(sec.p) });
            }
          });
        }
      });

      const fallbackPairs =
        chapterCfg && typeof chapterCfg.getMatchPairsForTopic === 'function'
          ? chapterCfg.getMatchPairsForTopic(mountain.id, posIndex, grade, 4)
          : [];

      if (!keyPoints.length && sectionBriefs.length) {
        sectionBriefs.slice(0, 4).forEach((sb) => {
          keyPoints.push(`${sb.h}: ${sb.p.slice(0, 170)}${sb.p.length > 170 ? '...' : ''}`);
        });
      }
      if (!keyPoints.length && fallbackPairs.length) {
        fallbackPairs.forEach((fp) => {
          keyPoints.push(`${fp.term}: ${fp.match}`);
        });
      }
      if (!keyPoints.length) {
        keyPoints.push(`Fokus utama Pos ${posIndex} adalah menguasai konsep inti bab ${chapterTitle} untuk Kelas ${grade}.`);
        keyPoints.push('Perhatikan hubungan sebab-akibat antar variabel ekonomi dan cek kembali satuan saat mengerjakan soal hitungan.');
      }

      const xpVal = Number(step.xpReward) || 15;
      const m = u.modal({
        id: 'mountain-step-concept-modal',
        size: 'lg',
        dismissible: true,
        html: `
          <div class="stack-4" data-concept-modal>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="badge t-green">POS ${posIndex} · PAHAMI KONSEP</span>
                <span class="badge t-indigo">Kelas ${grade}</span>
              </div>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-step-modal-hero">
              <img src="${u.esc(getRakaImg('study'))}" alt="Raka belajar materi konsep" width="82" height="82" decoding="async" class="mtn-step-modal-raka" />
              <div style="min-width:0;flex:1">
                <h3 class="h-card c-ink" style="margin:0">${u.esc(chapterTitle)}</h3>
                <p class="t-sm c-muted mt-1" style="margin-bottom:0">
                  ${u.esc(matchedChapters.length ? matchedChapters.map((c) => c.title).join(' · ') : `Ringkasan inti bab untuk persiapan latihan Pos ${posIndex}.`)}
                </p>
              </div>
            </div>

            <div>
              <div class="t-xs fw-9 c-muted mb-2" style="letter-spacing:0.04em;text-transform:uppercase">Poin Inti Materi</div>
              <ul class="mtn-concept-list">
                ${keyPoints.slice(0, 6).map((pt, idx) => `
                  <li class="mtn-concept-point">
                    <span class="mtn-concept-bullet" aria-hidden="true">${idx + 1}</span>
                    <span>${u.esc(pt)}</span>
                  </li>`).join('')}
              </ul>
            </div>

            ${formulas.length ? `
              <div class="stack-2">
                <div class="t-xs fw-9 c-muted" style="letter-spacing:0.04em;text-transform:uppercase">Rumus &amp; Konsep Kunci</div>
                ${formulas.slice(0, 4).map((fm) => `
                  <div class="mtn-formula-card">
                    <div class="fw-9" style="font-size:13.5px">${u.esc(stripTagsPlain(fm.name || 'Rumus Kunci'))}</div>
                    ${fm.f ? `<div class="mtn-formula-expr">${u.esc(stripTagsPlain(fm.f))}</div>` : ''}
                    ${fm.note ? `<div class="t-xs fw-6 mt-1" style="opacity:0.9">${u.esc(stripTagsPlain(fm.note))}</div>` : ''}
                  </div>`).join('')}
              </div>` : ''}

            ${workedExample ? `
              <div class="card card-pad-sm" style="border-width:1.5px">
                <div class="t-xs fw-9 c-green">Contoh Singkat</div>
                <p class="t-sm fw-7 c-ink mt-1" style="margin-bottom:6px">${u.esc(stripTagsPlain(workedExample.q))}</p>
                ${workedExample.a ? `<div class="t-xs fw-8 c-green">Hasil: ${u.esc(stripTagsPlain(workedExample.a))}</div>` : ''}
              </div>` : ''}

            ${isPosLocked ? `
              <div class="mtn-match-status is-info">
                Pos ${posIndex} masih terkunci. Kamu bebas membaca panduan ini kapan saja; selesaikan Pos ${posIndex - 1} atau ikuti Tes Loncat Pos untuk mencatat progres.
              </div>` : ''}

            <div class="flex items-center justify-end gap-2 flex-wrap">
              ${isPosLocked
                ? `<button type="button" class="btn btn-white" data-close-modal><span>Tutup Panduan</span></button>
                   <button type="button" class="btn btn-primary" data-concept-jump>
                     <i data-lucide="fast-forward"></i><span>Tes Loncat Pos ${posIndex}</span>
                   </button>`
                : isDone
                  ? `<button type="button" class="btn btn-primary" data-close-modal>
                       <i data-lucide="check"></i><span>Sudah Dipahami · Tutup</span>
                     </button>`
                  : `<button type="button" class="btn btn-white" data-close-modal><span>Nanti Saja</span></button>
                     <button type="button" class="btn btn-primary" data-concept-complete>
                       <i data-lucide="check-circle"></i><span>Saya Paham (+${xpVal} XP)</span>
                     </button>`}
            </div>
          </div>`,
      });
      u.icons(m.el);

      const doneBtn = u.$('[data-concept-complete]', m.el);
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          if (typeof store.recordMountainStepCompletion === 'function') {
            store.recordMountainStepCompletion({
              mountainId: mountain.id,
              posIndex,
              stepId: 'concept',
              stepType: 'concept',
              passed: true,
              accuracyPct: 100,
              anchor: doneBtn,
            });
          }
          if (audio) audio.playSfx('step_pos');
          m.close();
          render();
        });
      }

      const jumpBtn = u.$('[data-concept-jump]', m.el);
      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => {
          m.close();
          openJumpTestConfirmModal(mountain, posData);
        });
      }
    };

    // Step 4: Modal Peti Bekal (raka-chest.webp + bonus XP/O2 + anti-klaim ganda)
    const openChestModal = (mountain, posData, step, { alreadyClaimed = false } = {}) => {
      if (!mountain || !posData || !step) return;
      const posIndex = posData.posIndex;
      const reward = step.reward || {};
      const bonusXp = Number(reward.bonusXp || step.xpReward) || 30;
      const bonusO2 = Number(reward.bonusOxygen) || 1;
      const rakaTip = reward.rakaTip || 'Fokus pahami hubungan sebab-akibat konsep ekonomi agar lebih cepat menguasai soal HOTS.';
      let claimed = Boolean(alreadyClaimed);

      const m = u.modal({
        id: 'mountain-step-chest-modal',
        size: 'md',
        dismissible: true,
        html: `<div data-chest-modal-root></div>`,
      });
      const cRoot = u.$('[data-chest-modal-root]', m.el);

      const renderChest = () => {
        if (!cRoot) return;
        cRoot.innerHTML = `
          <div class="stack-4">
            <div class="flex items-center justify-between gap-2">
              <span class="badge t-gold">POS ${posIndex} · PETI BEKAL</span>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-chest-stage">
              <div style="position:relative;display:inline-flex;align-items:center;justify-content:center">
                <span class="mtn-raka-fx mtn-raka-fx-glint" aria-hidden="true">
                  <span class="mtn-raka-glint g1"></span>
                  <span class="mtn-raka-glint g2"></span>
                  <span class="mtn-raka-glint g3"></span>
                </span>
                <img src="${u.esc(getRakaImg('chest'))}" alt="Raka membuka peti bekal" width="132" height="132" decoding="async" class="mtn-chest-raka" />
              </div>
              <h3 class="h-card c-ink mt-2" style="margin-bottom:4px">
                ${claimed ? 'Peti Bekal Telah Diklaim!' : 'Peti Bekal Ekspedisi Siap Dibuka'}
              </h3>
              <p class="t-sm c-muted" style="margin:0">
                ${claimed ? 'Bekal Pos ini sudah masuk ke ranselmu. Baca lagi tips dari Raka di bawah ini.' : 'Klaim bonus XP dan cadangan O2 sebelum lanjut ke sesi Review Kesalahan.'}
              </p>
              <div class="mtn-chest-rewards">
                <span class="mtn-chest-reward-pill"><i data-lucide="zap" class="ic-sm"></i><span>+${bonusXp} XP</span></span>
                <span class="mtn-chest-reward-pill"><i data-lucide="shield-check" class="ic-sm"></i><span>+${bonusO2} O2 Cadangan</span></span>
              </div>
            </div>

            <div class="card card-pad-sm" style="border-width:1.5px">
              <div class="t-xs fw-9 c-green">Tips Ekonomi dari Raka</div>
              <p class="t-sm fw-6 c-ink mt-1" style="margin:0;line-height:1.5">${u.esc(rakaTip)}</p>
            </div>

            <div class="flex items-center justify-end gap-2 flex-wrap">
              ${claimed
                ? `<button type="button" class="btn btn-primary" data-close-modal>
                     <i data-lucide="check"></i><span>Lanjut Mendaki</span>
                   </button>`
                : `<button type="button" class="btn btn-white" data-close-modal><span>Tutup</span></button>
                   <button type="button" class="btn btn-primary" data-claim-chest>
                     <i data-lucide="gift"></i><span>Buka Peti Bekal</span>
                   </button>`}
            </div>
          </div>`;
        u.icons(cRoot);

        const claimBtn = u.$('[data-claim-chest]', cRoot);
        if (claimBtn) {
          claimBtn.addEventListener('click', () => {
            if (claimed) return;
            claimed = true;
            extraOxygenBonus += bonusO2;
            if (typeof store.recordMountainStepCompletion === 'function') {
              store.recordMountainStepCompletion({
                mountainId: mountain.id,
                posIndex,
                stepId: 'chest',
                stepType: 'chest',
                passed: true,
                accuracyPct: 100,
                anchor: claimBtn,
              });
            }
            if (audio) audio.playSfx('chest_unlock');
            if (typeof u.confetti === 'function') u.confetti(85);
            renderChest();
            render();
          });
        }
      };

      renderChest();
    };

    // Step 6: Mini-game Pasangkan Konsep / Rumus / Akun (2 kolom, tanpa kurangi O2)
    const openMatchGameModal = (mountain, posData, step) => {
      if (!mountain || !posData || !step) return;
      const grade = getMyGrade();
      const posIndex = posData.posIndex;
      let rawPairs = Array.isArray(step.matchPairs) && step.matchPairs.length ? step.matchPairs.slice() : [];
      if (!rawPairs.length && chapterCfg && typeof chapterCfg.getMatchPairsForTopic === 'function') {
        rawPairs = chapterCfg.getMatchPairsForTopic(mountain.id, posIndex, grade, 4);
      }
      if (!rawPairs.length) {
        rawPairs = [
          { id: 'fb-1', term: 'Kelangkaan', match: 'Kebutuhan tak terbatas vs sumber daya terbatas' },
          { id: 'fb-2', term: 'Biaya Peluang', match: 'Nilai satu alternatif terbaik yang dikorbankan' },
          { id: 'fb-3', term: 'Ekuilibrium', match: 'Titik keseimbangan Qd sama dengan Qs' },
          { id: 'fb-4', term: 'Inflasi', match: 'Kenaikan harga umum secara terus-menerus' },
        ];
      }

      const leftCards = shuffleArrayCopy(rawPairs.map((p, idx) => ({ id: p.id || `pair-${idx}`, label: p.term })));
      let rightCards = shuffleArrayCopy(rawPairs.map((p, idx) => ({ id: p.id || `pair-${idx}`, label: p.match })));
      if (rightCards.length > 1 && rightCards.every((r, i) => r.id === leftCards[i].id)) {
        rightCards = [...rightCards.slice(1), rightCards[0]];
      }

      const matchedIds = new Set();
      let selectedLeft = null;
      let selectedRight = null;
      let wrongPair = null;
      let wrongTimer = null;
      let mistakeCount = 0;
      let completedResult = null;
      let statusMsg = 'Pilih satu kartu di kiri, lalu pasangkan dengan kartu yang sesuai di kanan.';
      let statusKind = 'info';

      const m = u.modal({
        id: 'mountain-step-match-modal',
        size: 'lg',
        dismissible: true,
        onClose: () => {
          if (wrongTimer) clearTimeout(wrongTimer);
        },
        html: `<div data-match-modal-root></div>`,
      });
      const mRoot = u.$('[data-match-modal-root]', m.el);

      const evaluateSelection = () => {
        if (!selectedLeft || !selectedRight) return;
        if (selectedLeft === selectedRight) {
          matchedIds.add(selectedLeft);
          selectedLeft = null;
          selectedRight = null;
          wrongPair = null;
          statusMsg = `Tepat! ${matchedIds.size}/${rawPairs.length} pasangan terkunci.`;
          statusKind = 'info';
          if (audio) audio.playSfx('correct');

          if (matchedIds.size >= rawPairs.length) {
            const accPct = Math.max(60, Math.round((rawPairs.length / Math.max(rawPairs.length, rawPairs.length + mistakeCount)) * 100));
            if (typeof store.recordMountainStepCompletion === 'function') {
              completedResult = store.recordMountainStepCompletion({
                mountainId: mountain.id,
                posIndex,
                stepId: 'match',
                stepType: 'match',
                score: rawPairs.length,
                total: rawPairs.length,
                accuracyPct: accPct,
                passed: true,
              });
            } else {
              completedResult = { passed: true, accuracyPct: accPct, xpGain: Number(step.xpReward) || 25 };
            }
            if (audio) audio.playSfx('step_pos');
            if (typeof u.confetti === 'function') u.confetti(90);
            render();
          }
        } else {
          mistakeCount += 1;
          wrongPair = { left: selectedLeft, right: selectedRight };
          selectedLeft = null;
          selectedRight = null;
          statusMsg = 'Pasangan belum cocok. Coba kombinasi lain, O2 tidak berkurang.';
          statusKind = 'error';
          if (audio) audio.playSfx('wrong');
          if (wrongTimer) clearTimeout(wrongTimer);
          wrongTimer = setTimeout(() => {
            wrongPair = null;
            renderMatch();
          }, 420);
        }
        renderMatch();
      };

      const renderMatch = () => {
        if (!mRoot) return;
        if (completedResult) {
          mRoot.innerHTML = `
            <div class="stack-4 text-center" style="padding:10px 6px" data-match-victory>
              <div style="display:flex;justify-content:flex-end">
                <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
              </div>
              <div style="display:flex;justify-content:center">
                <img src="${u.esc(getRakaImg('thumbsUp'))}" alt="Raka mengacungkan jempol" width="128" height="128" decoding="async" style="width:128px;height:128px;object-fit:contain" />
              </div>
              <div>
                <span class="badge t-green mb-2">PASANGAN KONSEP SELESAI</span>
                <h3 class="h-section c-ink">Semua ${rawPairs.length} Pasangan Cocok!</h3>
                <p class="t-sm c-muted mt-1">Akurasi: <b>${completedResult.accuracyPct}%</b> · Bonus: <b class="c-green">+${completedResult.xpGain || 25} XP</b></p>
              </div>
              <div class="flex items-center justify-center gap-2 flex-wrap">
                <button type="button" class="btn btn-primary" data-close-modal>
                  <i data-lucide="trophy"></i><span>Siap ke Uji Puncak Pos</span>
                </button>
              </div>
            </div>`;
          u.icons(mRoot);
          return;
        }

        mRoot.innerHTML = `
          <div class="stack-4" data-match-game>
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="badge t-indigo">POS ${posIndex} · PASANGKAN KONSEP</span>
                <span class="badge t-green">Cocok: ${matchedIds.size}/${rawPairs.length}</span>
              </div>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-match-status ${statusKind === 'error' ? 'is-error' : 'is-info'}" role="status" aria-live="polite">
              ${u.esc(statusMsg)}
            </div>

            <div class="mtn-match-grid">
              <div class="mtn-match-col">
                <div class="mtn-match-col-title">Istilah / Rumus / Akun</div>
                ${leftCards.map((card) => {
                  const isMatched = matchedIds.has(card.id);
                  const isSel = selectedLeft === card.id;
                  const isWrong = wrongPair && wrongPair.left === card.id;
                  return `
                    <button
                      type="button"
                      class="mtn-match-card ${isMatched ? 'is-matched' : ''} ${isSel ? 'is-selected' : ''} ${isWrong ? 'is-wrong' : ''}"
                      data-match-left="${u.esc(card.id)}"
                      ${isMatched ? 'disabled' : ''}
                      aria-pressed="${isSel ? 'true' : 'false'}"
                    >
                      <span>${u.esc(card.label)}</span>
                      ${isMatched ? '<i data-lucide="check" class="ic-sm" aria-hidden="true"></i>' : ''}
                    </button>`;
                }).join('')}
              </div>

              <div class="mtn-match-col">
                <div class="mtn-match-col-title">Pasangan / Definisi</div>
                ${rightCards.map((card) => {
                  const isMatched = matchedIds.has(card.id);
                  const isSel = selectedRight === card.id;
                  const isWrong = wrongPair && wrongPair.right === card.id;
                  return `
                    <button
                      type="button"
                      class="mtn-match-card ${isMatched ? 'is-matched' : ''} ${isSel ? 'is-selected' : ''} ${isWrong ? 'is-wrong' : ''}"
                      data-match-right="${u.esc(card.id)}"
                      ${isMatched ? 'disabled' : ''}
                      aria-pressed="${isSel ? 'true' : 'false'}"
                    >
                      <span>${u.esc(card.label)}</span>
                      ${isMatched ? '<i data-lucide="check" class="ic-sm" aria-hidden="true"></i>' : ''}
                    </button>`;
                }).join('')}
              </div>
            </div>
          </div>`;
        u.icons(mRoot);

        u.$$('[data-match-left]', mRoot).forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-match-left');
            if (!id || matchedIds.has(id)) return;
            selectedLeft = selectedLeft === id ? null : id;
            wrongPair = null;
            if (selectedLeft && selectedRight) evaluateSelection();
            else renderMatch();
          });
        });

        u.$$('[data-match-right]', mRoot).forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-match-right');
            if (!id || matchedIds.has(id)) return;
            selectedRight = selectedRight === id ? null : id;
            wrongPair = null;
            if (selectedLeft && selectedRight) evaluateSelection();
            else renderMatch();
          });
        });
      };

      renderMatch();
    };

    // Modal Konfirmasi Tes Loncat Pos (raka-speedrun.webp + 5 soal ambang >= 80%)
    const openJumpTestConfirmModal = (mountain, posData) => {
      if (!mountain || !posData) return;
      const grade = getMyGrade();
      const posIndex = posData.posIndex;
      const jumpCfg =
        posData.jumpTest ||
        (chapterCfg && typeof chapterCfg.getJumpTestConfig === 'function'
          ? chapterCfg.getJumpTestConfig(mountain.id, posIndex, grade)
          : { questionCount: 5, passThresholdPct: 80, title: `Tes Loncat Pos ${posIndex}` });
      const posNode = {
        index: posIndex,
        type: posIndex >= mountain.postCount ? 'summit' : 'pos',
        label: `Pos ${posIndex}`,
        title: `Tes Loncat Pos ${posIndex}: ${posData.chapterTitle || locMtnName(mountain)}`,
      };

      const m = u.modal({
        id: 'mountain-jump-confirm-modal',
        size: 'md',
        dismissible: true,
        html: `
          <div class="stack-4" data-jump-confirm-modal>
            <div class="flex items-center justify-between gap-2">
              <span class="badge t-gold">TES LONCAT POS ${posIndex}</span>
              <button type="button" class="icon-btn" data-close-modal aria-label="${u.esc(t('common.close'))}"><i data-lucide="x"></i></button>
            </div>

            <div class="mtn-step-modal-hero">
              <img src="${u.esc(getRakaImg('speedrun'))}" alt="Raka mode tes loncat cepat" width="96" height="96" decoding="async" style="width:96px;height:96px;object-fit:contain;flex-shrink:0" />
              <div style="min-width:0;flex:1">
                <h3 class="h-card c-ink" style="margin:0">Loncat Langsung ke Pos ${posIndex}?</h3>
                <p class="t-sm c-muted mt-1" style="margin-bottom:0">
                  Topik: <b>${u.esc(posData.chapterTitle || locMtnName(mountain))}</b> (Kelas ${grade})
                </p>
              </div>
            </div>

            <ul class="mtn-concept-list">
              <li class="mtn-concept-point">
                <span class="mtn-concept-bullet" aria-hidden="true">1</span>
                <span>Jawab <b>${Number(jumpCfg.questionCount) || 5} soal</b> pilihan sesuai bab Pos ${posIndex}.</span>
              </li>
              <li class="mtn-concept-point">
                <span class="mtn-concept-bullet" aria-hidden="true">2</span>
                <span>Capai akurasi minimal <b>${Number(jumpCfg.passThresholdPct) || 80}%</b> (minimal 4 dari 5 benar) untuk menuntaskan Pos ${posIndex} seketika.</span>
              </li>
              <li class="mtn-concept-point">
                <span class="mtn-concept-bullet" aria-hidden="true">3</span>
                <span>Jika belum lulus, progres lama tetap aman dan kamu bisa mencoba lagi kapan saja.</span>
              </li>
            </ul>

            <div class="flex items-center justify-end gap-2 flex-wrap">
              <button type="button" class="btn btn-white" data-close-modal><span>Batal</span></button>
              <button type="button" class="btn btn-primary" data-start-jump-quiz>
                <i data-lucide="fast-forward"></i><span>Mulai Tes Loncat (5 Soal)</span>
              </button>
            </div>
          </div>`,
      });
      u.icons(m.el);

      const startBtn = u.$('[data-start-jump-quiz]', m.el);
      if (startBtn) {
        startBtn.addEventListener('click', () => {
          m.close();
          openPosQuizModal(mountain, posNode, { step: jumpCfg, isJumpTest: true });
        });
      }
    };

    const BLOOM_KEY_BY_LEVEL = {
      1: 'mtn.bloomC1C2',
      2: 'mtn.bloomC2',
      3: 'mtn.bloomC2',
      4: 'mtn.bloomC2C3',
      5: 'mtn.bloomC2C3',
      6: 'mtn.bloomC3',
      7: 'mtn.bloomC3',
      8: 'mtn.bloomC3',
      9: 'mtn.bloomC3C4',
      10: 'mtn.bloomC3C4',
      11: 'mtn.bloomC4',
      12: 'mtn.bloomC4',
      13: 'mtn.bloomC4',
      14: 'mtn.bloomC4',
      15: 'mtn.bloomC4C5',
      16: 'mtn.bloomC4C5',
      17: 'mtn.bloomC5',
      18: 'mtn.bloomC5',
      19: 'mtn.bloomC5',
      20: 'mtn.bloomC5C6',
      21: 'mtn.bloomEndless',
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

    // Expedition overview (20 mountain levels + secret peak)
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
          <!-- Hero Ekspedisi 20 Level + Tombol Paspor Puncak + Toggle Audio SFX/BGM -->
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
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'all' ? 'active' : ''}" data-exp-filter="all">${u.escapeHtml(t('mtn.filterAll'))}</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'unlocked' ? 'active' : ''}" data-exp-filter="unlocked">${u.escapeHtml(t('mtn.filterUnlocked'))}</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'conquered' ? 'active' : ''}" data-exp-filter="conquered">${u.escapeHtml(t('mtn.filterConquered'))} (${summary.conqueredCount})</button>
              <button type="button" class="mtn-exp-filter-btn ${activeFilter === 'secret' ? 'active' : ''}" data-exp-filter="secret">${u.escapeHtml(t('mtn.filterSecret'))}</button>
            </div>
          </section>

          <!-- Bilah Navigasi Lompat Cepat 20 Level + Lanjut Puncak Aktif -->
          ${(() => {
            const activePeak = findActiveMountainTarget(prog, exp);
            const activePeakLabel = activePeak ? locMtnName(activePeak) : '';
            return `
              <nav class="mtn-quicknav-bar" aria-label="Navigasi cepat 20 level ekspedisi">
                <button type="button" class="mtn-quicknav-active-btn" data-jump-active-peak="${u.escapeHtml(activePeak ? activePeak.id : '')}" title="${u.escapeHtml(activePeakLabel ? `Gulir ke ${activePeakLabel}` : 'Lanjut Puncak Aktif')}">
                  <i data-lucide="compass" class="ic-sm"></i>
                  <span>Lanjut Puncak Aktif${activePeakLabel ? `: ${u.escapeHtml(activePeakLabel)}` : ''}</span>
                </button>
                <div class="mtn-quicknav-scroll" role="group" aria-label="Lompat rentang level">
                  ${QUICK_JUMP_SEGMENTS.map((seg) => `
                    <button
                      type="button"
                      class="mtn-quicknav-pill ${seg.isSecret ? 'is-secret' : ''} ${activeJumpSegment === seg.id ? 'is-active' : ''}"
                      data-jump-level-range="${u.escapeHtml(seg.id)}"
                    >${u.escapeHtml(seg.label)}</button>`).join('')}
                </div>
              </nav>`;
          })()}

          <!-- 20 Seksi Level Berurutan + Lv.Bonus Puncak Rahasia -->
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
                      <img src="${u.escapeHtml(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.escapeHtml(dispName)}" class="mtn-card-bg" loading="${lv.level >= 2 ? 'lazy' : 'eager'}" decoding="async" />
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

      const scrollToElementSmooth = (el, highlightCard = false) => {
        if (!el || typeof el.scrollIntoView !== 'function') return;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (highlightCard) {
          el.classList.remove('mtn-card-pulse');
          void el.offsetWidth;
          el.classList.add('mtn-card-pulse');
          setTimeout(() => {
            if (el && el.isConnected) el.classList.remove('mtn-card-pulse');
          }, 1300);
        }
      };

      const jumpActiveBtn = u.$('[data-jump-active-peak]', root);
      if (jumpActiveBtn) {
        jumpActiveBtn.addEventListener('click', () => {
          if (audio) audio.playSfx('step_pos');
          const curProg = store.getExpeditionProgress();
          const targetPeak = findActiveMountainTarget(curProg, exp);
          if (!targetPeak) return;
          const matchingSeg = QUICK_JUMP_SEGMENTS.find((s) => targetPeak.level >= s.minLevel && targetPeak.level <= s.maxLevel);
          activeJumpSegment = matchingSeg ? matchingSeg.id : '';
          let cardEl = u.$(`[data-open-mountain="${targetPeak.id}"]`, root);
          if (!cardEl && activeFilter !== 'all') {
            activeFilter = 'all';
            render();
            cardEl = u.$(`[data-open-mountain="${targetPeak.id}"]`, root);
          }
          const secEl = u.$(`[data-expedition-level="${targetPeak.level}"]`, root);
          scrollToElementSmooth(cardEl || secEl, Boolean(cardEl));
        });
      }

      u.$$('[data-jump-level-range]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          if (audio) audio.playSfx('step_pos');
          const segId = btn.dataset.jumpLevelRange || '';
          const seg = QUICK_JUMP_SEGMENTS.find((s) => s.id === segId);
          if (!seg) return;
          activeJumpSegment = seg.id;
          const findTargetSec = () => {
            for (let lvNum = seg.minLevel; lvNum <= seg.maxLevel; lvNum += 1) {
              const hit = u.$(`[data-expedition-level="${lvNum}"]`, root);
              if (hit) return hit;
            }
            return null;
          };
          let targetSec = findTargetSec();
          if (!targetSec && activeFilter !== 'all') {
            activeFilter = 'all';
            render();
            targetSec = findTargetSec();
          } else {
            u.$$('[data-jump-level-range]', root).forEach((el) => {
              el.classList.toggle('is-active', el.dataset.jumpLevelRange === seg.id);
            });
          }
          scrollToElementSmooth(targetSec, false);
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
          extraOxygenBonus = 0;
          autoScrolledKey = '';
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

    // Detail jalur gunung padat 7-node per Pos gaya Duolingo + RakaTrackCompanion (Web v1.5.6)
    const renderInsideMountain = () => {
      if (typeof cleanupCompanions === 'function') {
        cleanupCompanions();
        cleanupCompanions = null;
      }
      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const mtn = exp.MOUNTAIN_BY_ID[activeMountainId];
      if (!mtn) {
        activeMountainId = null;
        renderWorldMap();
        return;
      }

      const grade = getMyGrade();
      const prog = store.getExpeditionProgress();
      const normEntry =
        typeof store.normalizeMountainProgress === 'function'
          ? store.normalizeMountainProgress(mtn, prog)
          : (chapterCfg && typeof chapterCfg.normalizeMountainProgress === 'function'
              ? chapterCfg.normalizeMountainProgress(prog, mtn)
              : exp.getMountainEntry(prog, mtn.id));
      const lv = exp.LEVEL_BY_NUM[mtn.level] || exp.EXPEDITION_LEVELS[0];
      const legacyNodes = exp.buildPosNodes(mtn);
      const allStepsData =
        chapterCfg && typeof chapterCfg.getMountainAllSteps === 'function'
          ? chapterCfg.getMountainAllSteps(mtn.id, grade)
          : null;
      const biome = (allStepsData && allStepsData.biome) || 'pine';
      const totalPos = mtn.postCount || (allStepsData ? allStepsData.postCount : 3);
      const maxO2Base = stories ? stories.maxOxygenForLevel(mtn.level) : (mtn.level <= 8 ? 4 : mtn.level <= 15 ? 3 : 2);
      const chaptersMap = (normEntry && normEntry.chapters) || {};
      const iconStars = manifest.iconUrl('icon_stars3');
      const iconChest = manifest.iconUrl('icon_chest');
      const rewardImgUrl =
        mtn.unlockAvatarRewardId && EK.avatarManifest && typeof EK.avatarManifest.assetUrl === 'function'
          ? EK.avatarManifest.assetUrl(mtn.unlockAvatarRewardId)
          : '';

      const posListRaw =
        allStepsData && Array.isArray(allStepsData.posList) && allStepsData.posList.length
          ? allStepsData.posList
          : Array.from({ length: totalPos }, (_, idx) => {
              const p = idx + 1;
              return {
                posIndex: p,
                isSummit: p === totalPos,
                steps: chapterCfg && typeof chapterCfg.getMountainPosSteps === 'function'
                  ? chapterCfg.getMountainPosSteps(mtn.id, p, grade)
                  : [],
                jumpTest: chapterCfg && typeof chapterCfg.getJumpTestConfig === 'function'
                  ? chapterCfg.getJumpTestConfig(mtn.id, p, grade)
                  : { questionCount: 5, passThresholdPct: 80 },
              };
            });

      const posCompletedMap = {};
      for (let p = 1; p <= totalPos; p += 1) {
        const pKey = String(p);
        const ch = chaptersMap[pKey];
        const starVal = Number(normEntry && normEntry.posStars && normEntry.posStars[pKey]) || 0;
        const doneByLegacy = Number(normEntry && normEntry.completedPos) >= p || starVal >= 1;
        const doneByChapter = Boolean(
          ch && ((Array.isArray(ch.completedSteps) && ch.completedSteps.includes('boss')) || ch.jumped)
        );
        posCompletedMap[p] = doneByLegacy || doneByChapter;
      }

      let totalDoneSteps = 0;
      const totalAllSteps = posListRaw.reduce((sum, item) => sum + ((item.steps && item.steps.length) || 7), 0);
      let globalActiveAssigned = false;
      let activeStepLoc = null;

      const enrichedUnits = posListRaw.map((posItem) => {
        const p = posItem.posIndex;
        const pKey = String(p);
        const ch = chaptersMap[pKey] || { completedSteps: [], stepStars: {}, stepAccuracy: {}, chestClaimed: false, jumped: false };
        const posUnlocked = p === 1 || Boolean(mtn.isEndless) || Boolean(posCompletedMap[p - 1]);
        const posDone = Boolean(posCompletedMap[p]);
        const posStars = Math.max(
          Number(normEntry && normEntry.posStars && normEntry.posStars[pKey]) || 0,
          Number(ch.stepStars && ch.stepStars.boss) || 0
        );
        const doneSet = new Set(Array.isArray(ch.completedSteps) ? ch.completedSteps : []);
        if (ch.chestClaimed) doneSet.add('chest');
        if (posDone) {
          ['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss'].forEach((s) => doneSet.add(s));
        }

        const steps = (posItem.steps || []).map((st, sIdx) => {
          const isStepDone = doneSet.has(st.stepId);
          if (isStepDone) totalDoneSteps += 1;
          const prevStep = sIdx > 0 ? posItem.steps[sIdx - 1] : null;
          const prevDone = sIdx === 0 ? true : doneSet.has(prevStep.stepId);
          let state = 'locked';
          if (isStepDone) {
            state = 'done';
          } else if (posUnlocked && (prevDone || mtn.isEndless)) {
            if (!globalActiveAssigned) {
              state = 'active';
              globalActiveAssigned = true;
              activeStepLoc = { posIndex: p, stepIndex: st.stepIndex || (sIdx + 1) };
            } else {
              state = 'open';
            }
          } else if (st.stepId === 'concept') {
            state = 'guide-open';
          }

          return {
            ...st,
            state,
            isStepDone,
            prevStepTitle: prevStep ? prevStep.title : '',
            stepStarVal: Number(ch.stepStars && ch.stepStars[st.stepId]) || (st.stepId === 'boss' ? posStars : 0),
          };
        });

        const chapterTitle =
          (allStepsData && allStepsData.chapterTitle) ||
          (steps[0] && steps[0].subtitle) ||
          locMtnName(mtn);
        const chapterIdsForPos =
          (steps[0] && steps[0].conceptRef && steps[0].conceptRef.chapterIds) || [];
        const stageInfo = getPosStageInfo(p, totalPos, chapterIdsForPos, grade);
        const legNode = legacyNodes[p] || { elevation: Math.round((mtn.elevationMeters || 1000) * (p / totalPos)) };
        const tipText =
          stories && typeof stories.getPosBubbleTip === 'function'
            ? stories.getPosBubbleTip(mtn.id, p)
            : '';

        return {
          posIndex: p,
          isSummit: p === totalPos,
          posUnlocked,
          posDone,
          posStars,
          jumped: Boolean(ch.jumped),
          chestClaimed: Boolean(ch.chestClaimed),
          doneCount: steps.filter((s) => s.isStepDone).length,
          totalSteps: steps.length || 7,
          chapterTitle,
          stageShortTag: stageInfo.shortTag,
          posHeadingTitle: stageInfo.posHeadingTitle,
          elevation: legNode.elevation,
          tipText,
          steps,
          jumpTest: posItem.jumpTest,
        };
      });

      const completedPosCount = Object.values(posCompletedMap).filter(Boolean).length;
      const mountainConquered = Number(normEntry && normEntry.stars) >= 1 || completedPosCount >= totalPos;

      const buildSvgConnector = (dir, doneCount) => {
        const pts = S_CURVE_SHIFTS.map((sh, i) => ({
          x: 180 + sh * dir * 56,
          y: 38 + i * 94,
        }));
        const fullD = buildVerticalCurvePath(pts);
        const litCount = Math.min(pts.length, Math.max(0, doneCount + 1));
        const litD = litCount >= 2 ? buildVerticalCurvePath(pts.slice(0, litCount)) : '';
        return `
          <svg class="mtn-track-svg" viewBox="0 0 360 640" preserveAspectRatio="none" aria-hidden="true">
            <path d="${fullD}" class="mtn-track-path-base" />
            ${litD ? `<path d="${litD}" class="mtn-track-path-done" />` : ''}
          </svg>`;
      };

      const renderUnitStarsHtml = (stars) => {
        const n = Math.max(0, Math.min(3, Number(stars) || 0));
        return `<span class="mtn-unit-stars" aria-label="${n} dari 3 bintang">${[1, 2, 3]
          .map((i) => `<span class="mtn-unit-star ${i <= n ? 'is-earned' : 'is-empty'}" aria-hidden="true">★</span>`)
          .join('')}</span>`;
      };

      const totalPctSteps = Math.round((totalDoneSteps / Math.max(1, totalAllSteps)) * 100);
      const activeChapterName = (enrichedUnits[0] && enrichedUnits[0].chapterTitle) || locMtnName(mtn);
      const totalO2Ready = maxO2Base + (extraOxygenBonus > 0 ? 1 : 0);

      root.innerHTML = `
        <div class="mtn-path-shell mtn-biome-${u.esc(biome)}" data-mountain-inside="${u.esc(mtn.id)}" data-mountain-biome="${u.esc(biome)}">
          <!-- Bar Atas Penuh: Tombol Kembali + Audio SFX/BGM -->
          <div class="mtn-inside-topbar">
            <div class="flex items-center gap-3 flex-wrap">
              <button type="button" class="btn btn-white btn-sm" data-back-world>
                <i data-lucide="arrow-left"></i><span>${u.esc(t('mtn.backToMap'))}</span>
              </button>
              <div>
                <h2 class="h-card c-ink" style="margin:0">${u.esc(locMtnName(mtn))} <span class="t-xs fw-6 c-muted">(${u.esc(locMtnCountry(mtn.country))})</span></h2>
                <div class="t-xs fw-7 c-muted">${u.esc(t('common.gradeLabel', { grade }))} · ${u.esc(activeChapterName)}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              ${renderAudioButtonsHtml(true)}
            </div>
          </div>

          <!-- Layout 2 Kolom Duolingo Desktop (Kiri: Jalur Pos · Kanan: Panel Sticky Ringkasan & Speedrun) -->
          <div class="mtn-path-layout">
            <div class="mtn-path-main">
              <div class="mtn-path-stream">
                ${enrichedUnits.map((unit) => {
                  const unitTheme = getUnitThemeForPos(biome, unit.posIndex);
                  const dir = unit.posIndex % 2 === 1 ? 1 : -1;
                  const companionSide = dir === 1 ? 'left' : 'right';
                  const companionHtml = rakaCompanion && typeof rakaCompanion.render === 'function'
                    ? rakaCompanion.render({
                        id: `raka-pos-${mtn.id}-${unit.posIndex}`,
                        posIndex: unit.posIndex,
                        totalPos,
                        side: companionSide,
                        chapterTitle: unit.posHeadingTitle,
                        tip: unit.tipText,
                        isSummitDone: unit.isSummit && unit.posDone,
                        isMountainConquered: mountainConquered,
                      })
                    : '';

                  return `
                    <section class="mtn-pos-unit mtn-unit-theme-${u.esc(unitTheme)} ${unit.posUnlocked ? '' : 'is-locked-pos'}" data-pos-unit="${unit.posIndex}" data-unit-theme="${u.esc(unitTheme)}" aria-label="Pos ${unit.posIndex}: ${u.esc(unit.posHeadingTitle)}">
                      <header class="mtn-unit-header">
                        <div class="mtn-unit-head-main">
                          <div class="mtn-unit-meta-row">
                            <span class="mtn-unit-pos-tag">POS ${unit.posIndex}</span>
                            <span>${u.esc(locElev(unit.elevation, mtn.elevationUnit || 'mdpl'))}</span>
                            <span aria-hidden="true">·</span>
                            <span>${u.esc(unit.chapterTitle)}</span>
                            ${!unit.posUnlocked ? '<span class="mtn-unit-lock-pill"><i data-lucide="lock" class="ic-xs" aria-hidden="true"></i><span>Terkunci</span></span>' : ''}
                            ${unit.jumped ? '<span class="mtn-unit-pos-tag">Loncat Pos</span>' : ''}
                          </div>
                          <h3 class="mtn-unit-title" data-pos-heading="${unit.posIndex}">${u.esc(unit.posHeadingTitle)}</h3>
                          <div class="mtn-unit-prog-row">
                            <span>Progres: ${unit.doneCount}/${unit.totalSteps} langkah</span>
                            ${renderUnitStarsHtml(unit.posStars)}
                          </div>
                        </div>
                        <div class="mtn-unit-actions">
                          <button type="button" class="mtn-unit-btn mtn-unit-btn-guide" data-open-guide-pos="${unit.posIndex}">
                            <i data-lucide="book-open" class="ic-sm" aria-hidden="true"></i>
                            <span>Panduan</span>
                          </button>
                          ${!unit.posUnlocked ? `
                            <button type="button" class="mtn-unit-btn mtn-unit-btn-jump" data-jump-pos="${unit.posIndex}">
                              <i data-lucide="fast-forward" class="ic-sm" aria-hidden="true"></i>
                              <span>&gt;&gt; Loncat ke Pos ${unit.posIndex}</span>
                            </button>` : ''}
                        </div>
                      </header>

                      <div class="mtn-unit-track">
                        ${companionHtml}
                        <div class="mtn-track-inner">
                          ${buildSvgConnector(dir, unit.doneCount)}
                          ${unit.steps.map((st, sIdx) => {
                            const shift = (S_CURVE_SHIFTS[sIdx] || 0) * dir;
                            const isActive = st.state === 'active';
                            const isDone = st.state === 'done';
                            const isLocked = st.state === 'locked';
                            const isGuideOpen = st.state === 'guide-open';
                            const iconName = st.stepId === 'boss' && isDone ? 'crown' : (STEP_ICON_MAP[st.stepId] || st.icon || 'star');
                            const shortLabel = STEP_SHORT_LABELS[st.stepId] || st.title;
                            const stateClass = isDone
                              ? 'state-done'
                              : isActive
                                ? 'state-active'
                                : isLocked
                                  ? 'state-locked'
                                  : 'state-open';
                            const ariaStateDesc = isDone
                              ? 'Selesai'
                              : isActive
                                ? 'Langkah aktif berikutnya'
                                : isLocked
                                  ? 'Terkunci'
                                  : isGuideOpen
                                    ? 'Panduan terbuka'
                                    : 'Siap dikerjakan';

                            let cornerBadge = '';
                            if (isDone) {
                              if (st.stepId === 'boss' && st.stepStarVal > 0) {
                                cornerBadge = `<span class="mtn-step-corner-badge is-star" aria-hidden="true">${st.stepStarVal}★</span>`;
                              } else {
                                cornerBadge = `<span class="mtn-step-corner-badge is-done" aria-hidden="true"><i data-lucide="check"></i></span>`;
                              }
                            } else if (isLocked) {
                              cornerBadge = `<span class="mtn-step-corner-badge is-locked" aria-hidden="true"><i data-lucide="lock"></i></span>`;
                            }

                            return `
                              <div class="mtn-step-row">
                                <div class="mtn-step-anchor" style="--step-shift:${shift}">
                                  ${isActive ? '<span class="mtn-step-mulai-pill" aria-hidden="true">MULAI</span>' : ''}
                                  <button
                                    type="button"
                                    class="mtn-step-btn ${stateClass} type-${u.esc(st.stepId)}"
                                    data-pos-index="${unit.posIndex}"
                                    data-step-id="${u.esc(st.stepId)}"
                                    data-step-state="${u.esc(st.state)}"
                                    ${isActive ? 'data-active-step-node="1"' : ''}
                                    ${isLocked ? 'aria-disabled="true"' : ''}
                                    aria-label="${u.esc(`Pos ${unit.posIndex} Langkah ${st.stepIndex}: ${st.title} (${ariaStateDesc})`)}"
                                    title="${u.esc(`${st.title} - ${st.subtitle}`)}"
                                  >
                                    <i data-lucide="${u.esc(iconName)}" aria-hidden="true"></i>
                                    ${cornerBadge}
                                  </button>
                                  <span class="mtn-step-label ${isLocked ? 'is-locked' : ''}">${u.esc(shortLabel)}</span>
                                </div>
                              </div>`;
                          }).join('')}
                        </div>
                      </div>
                    </section>`;
                }).join('')}
              </div>
            </div>

            <!-- Kolom Kanan Sticky: Ringkasan Gunung, O2, Hadiah, & Mode Speedrun -->
            <aside class="mtn-path-aside" aria-label="Ringkasan ekspedisi gunung">
              <div class="mtn-aside-card">
                <div class="mtn-aside-head">
                  <img src="${u.esc(manifest.cardUrl(mtn.cardImageKey))}" alt="${u.esc(locMtnName(mtn))}" width="58" height="58" decoding="async" class="mtn-aside-thumb" />
                  <div style="min-width:0;flex:1">
                    <div class="flex items-center gap-1 flex-wrap mb-1">
                      <span class="badge" style="background:${lv.accent};color:#FFFFFF">${u.esc(lv.code)}</span>
                      <span class="badge t-indigo">${u.esc(exp.formatElevation(mtn))}</span>
                      ${mtn.isEndless ? `<span class="badge t-gold">Wave ${Number(normEntry.endlessWave) || 1}</span>` : ''}
                    </div>
                    <h3 class="mtn-aside-name">${u.esc(locMtnName(mtn))}</h3>
                    <div class="mtn-aside-meta">${u.esc(locMtnCountry(mtn.country))}</div>
                  </div>
                </div>

                <div class="mtn-aside-prog-wrap">
                  <div class="mtn-aside-prog-row">
                    <span>Progres Langkah</span>
                    <span>${totalDoneSteps}/${totalAllSteps} (${totalPctSteps}%)</span>
                  </div>
                  <div class="mtn-aside-prog-bar" role="progressbar" aria-valuenow="${totalPctSteps}" aria-valuemin="0" aria-valuemax="100" aria-label="Progres langkah gunung">
                    <div class="mtn-aside-prog-fill" style="width:${totalPctSteps}%"></div>
                  </div>
                </div>

                <div class="mtn-aside-stats-grid">
                  <div class="mtn-aside-stat">
                    <span class="mtn-aside-stat-lbl">Pos Tuntas</span>
                    <span class="mtn-aside-stat-val">${completedPosCount}/${totalPos} Pos</span>
                  </div>
                  <div class="mtn-aside-stat">
                    <span class="mtn-aside-stat-lbl">Status O2</span>
                    <span class="mtn-aside-stat-val">${totalO2Ready} Tabung</span>
                  </div>
                  <div class="mtn-aside-stat">
                    <span class="mtn-aside-stat-lbl">Bintang Gunung</span>
                    <div class="mt-1">${renderStarIndicator(normEntry.stars, iconStars)}</div>
                  </div>
                  <div class="mtn-aside-stat">
                    <span class="mtn-aside-stat-lbl">Kelas Aktif</span>
                    <span class="mtn-aside-stat-val">${u.esc(t('common.gradeLabel', { grade }))}</span>
                  </div>
                </div>

                <div class="mtn-aside-chapter-box">
                  <div class="mtn-aside-stat-lbl">Materi Bab Gunung</div>
                  <div class="fw-8 c-ink mt-1" style="font-size:13px;line-height:1.35">${u.esc(activeChapterName)}</div>
                </div>

                <div class="mtn-aside-reward">
                  <img src="${u.esc(iconChest)}" alt="Hadiah Puncak" width="28" height="28" style="width:28px;height:28px;object-fit:contain;flex-shrink:0" />
                  ${rewardImgUrl ? `<img src="${u.esc(rewardImgUrl)}" alt="${u.esc(locReward(mtn))}" width="32" height="32" style="width:32px;height:32px;object-fit:contain;border-radius:6px;flex-shrink:0" />` : ''}
                  <div style="min-width:0">
                    <div class="t-xs fw-8" style="opacity:0.85">${normEntry.stars >= 1 ? 'Hadiah Terbuka' : 'Hadiah Puncak'}</div>
                    <div class="fw-9" style="font-size:13px;line-height:1.25">${u.esc(locReward(mtn))}</div>
                  </div>
                </div>
              </div>

              <div class="mtn-speedrun-card" aria-label="Mode Speedrun">
                <div class="mtn-speedrun-top">
                  <img src="${u.esc(getRakaImg('speedrun'))}" alt="Raka Mode Speedrun" width="44" height="44" decoding="async" />
                  <div style="min-width:0;flex:1">
                    <div class="fw-9" style="font-size:13.5px">Mode Speedrun</div>
                    <div class="t-xs fw-7" style="opacity:0.85">Catat rekor waktu pendakianmu</div>
                  </div>
                </div>
                <div class="mtn-speedrun-controls">
                  <span class="mtn-speedrun-time" data-stopwatch data-no-translate="true">${u.esc(u.fmtStopwatch(swElapsedMs))}</span>
                  <div class="flex items-center gap-2">
                    <button type="button" class="btn btn-primary btn-sm" data-toggle-timer data-timer-running="${swRunning ? '1' : '0'}" title="Mulai atau Jeda Stopwatch" aria-label="Mulai atau Jeda Stopwatch">
                      <i data-lucide="${swRunning ? 'pause' : 'play'}"></i>
                    </button>
                    <button type="button" class="btn btn-white btn-sm" data-reset-timer title="Reset Stopwatch" aria-label="Reset Stopwatch">
                      <i data-lucide="rotate-ccw"></i>
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>`;

      u.icons(root);
      bindAudioToggleButtons(mtn.level);

      if (rakaCompanion && typeof rakaCompanion.bind === 'function') {
        cleanupCompanions = rakaCompanion.bind(root, {
          autoCloseMs: 4200,
          onTap: () => {
            if (audio) audio.playSfx('step_pos');
          },
        });
      }

      const unitByPos = {};
      enrichedUnits.forEach((un) => {
        unitByPos[un.posIndex] = un;
      });

      const backBtn = u.$('[data-back-world]', root);
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          stopStopwatch();
          activeMountainId = null;
          extraOxygenBonus = 0;
          autoScrolledKey = '';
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

      // Tombol Panduan di Header Pos (selalu bisa dibuka untuk baca materi)
      u.$$('[data-open-guide-pos]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pIdx = Number(btn.getAttribute('data-open-guide-pos'));
          const unit = unitByPos[pIdx];
          if (!unit) return;
          const conceptStep = unit.steps.find((s) => s.stepId === 'concept') || unit.steps[0];
          if (!conceptStep) return;
          if (audio) audio.playSfx('step_pos');
          openConceptModal(mtn, unit, conceptStep, {
            isPosLocked: !unit.posUnlocked,
            isDone: conceptStep.isStepDone,
          });
        });
      });

      // Tombol Tes Loncat Pos pada Pos yang terkunci
      u.$$('[data-jump-pos]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pIdx = Number(btn.getAttribute('data-jump-pos'));
          const unit = unitByPos[pIdx];
          if (!unit) return;
          if (audio) audio.playSfx('step_pos');
          openJumpTestConfirmModal(mtn, unit);
        });
      });

      // Klik 7 Node Bulat Taktil
      u.$$('[data-step-id]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pIdx = Number(btn.getAttribute('data-pos-index'));
          const sId = btn.getAttribute('data-step-id');
          const unit = unitByPos[pIdx];
          if (!unit) return;
          const step = unit.steps.find((s) => s.stepId === sId);
          if (!step) return;

          if (step.state === 'locked') {
            if (!unit.posUnlocked) {
              u.toast(`Pos ${pIdx} masih terkunci`, {
                type: 'info',
                sub: `Selesaikan Pos ${pIdx - 1} atau ikuti Tes Loncat Pos untuk membuka Pos ${pIdx}.`,
              });
            } else {
              u.toast(`Langkah ${step.title} belum terbuka`, {
                type: 'info',
                sub: `Selesaikan langkah ${step.prevStepTitle || 'sebelumnya'} di Pos ${pIdx} terlebih dahulu.`,
              });
            }
            return;
          }

          if (sId === 'concept') {
            if (audio) audio.playSfx('step_pos');
            openConceptModal(mtn, unit, step, {
              isPosLocked: !unit.posUnlocked,
              isDone: step.isStepDone,
            });
            return;
          }

          if (sId === 'chest') {
            if (audio) audio.playSfx('step_pos');
            openChestModal(mtn, unit, step, { alreadyClaimed: unit.chestClaimed });
            return;
          }

          if (sId === 'match') {
            if (audio) audio.playSfx('step_pos');
            openMatchGameModal(mtn, unit, step);
            return;
          }

          const posNode = legacyNodes[pIdx] || {
            index: pIdx,
            type: pIdx >= totalPos ? 'summit' : 'pos',
            label: `Pos ${pIdx}`,
            title: `Pos ${pIdx}: ${unit.chapterTitle}`,
          };
          openPosQuizModal(mtn, posNode, { step, isJumpTest: false });
        });
      });

      // Aturan scroll saat membuka detail gunung:
      // - Gunung sudah 100% tuntas ATAU masih di Pos 1 Step 1 -> selalu mulai dari paling atas (scrollTop = 0)
      // - Hanya auto-scroll halus jika ada 1 node aktif di tengah progres
      const scrollKey = `${mtn.id}:${grade}`;
      if (autoScrolledKey !== scrollKey) {
        autoScrolledKey = scrollKey;
        const isAtStartPos1Step1 = Boolean(
          activeStepLoc && activeStepLoc.posIndex === 1 && activeStepLoc.stepIndex === 1
        );
        const shouldScrollToMidProgress = Boolean(
          !mountainConquered && activeStepLoc && !isAtStartPos1Step1
        );
        if (shouldScrollToMidProgress) {
          setTimeout(() => {
            if (destroyed) return;
            const activeBtn = u.$('[data-active-step-node="1"]', root);
            if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
              try {
                activeBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
              } catch (e) {}
            }
          }, 120);
        } else {
          scrollMountainViewToTop();
        }
      }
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
      if (targetPos > 1) {
        setTimeout(() => {
          if (destroyed) return;
          const posBtn = u.$(`[data-pos-unit="${targetPos}"] [data-active-step-node="1"]`, root) || u.$(`[data-pos-unit="${targetPos}"]`, root);
          if (posBtn && typeof posBtn.scrollIntoView === 'function') {
            try { posBtn.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
            posBtn.classList.add('ob-focus-pulse');
            setTimeout(() => posBtn.classList.remove('ob-focus-pulse'), 1800);
          }
        }, 160);
      }
    }
    if (audio && isBgmOn()) {
      audio.startBgm(activeMountainId && exp.MOUNTAIN_BY_ID[activeMountainId] ? exp.MOUNTAIN_BY_ID[activeMountainId].level : 1);
    }

    const onProgressUpdated = () => {
      if (destroyed) return;
      if (typeof document !== 'undefined' && document.getElementById('mountain-expedition-quiz-modal')) return;
      render();
    };
    const unsub = store.on ? store.on('mountain', onProgressUpdated) : null;
    const unsubLang = store.on ? store.on('language', () => { if (!destroyed) render(); }) : null;
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('eko:progress-updated', onProgressUpdated);
    }
    return () => {
      destroyed = true;
      stopStopwatch();
      if (typeof cleanupCompanions === 'function') {
        cleanupCompanions();
        cleanupCompanions = null;
      }
      if (audio) audio.stopBgm();
      if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
        EK.contentTranslator.cancelScope('mtn-inside');
        EK.contentTranslator.cancelScope('mtn-quiz-active');
        EK.contentTranslator.cancelScope('mtn-quiz-next');
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('eko:progress-updated', onProgressUpdated);
      }
      if (typeof unsub === 'function') unsub();
      if (typeof unsubLang === 'function') unsubLang();
    };
  };
})();
