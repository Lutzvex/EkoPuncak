// Reactive State Store (Hybrid Cloud + LocalStorage)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;
  const KEY = 'ekopuncak-state-v2';
  const PROGRESS_KEY_PREFIX = 'ekopuncak_progress_';
  const STATE_KEY_PREFIX = 'ekopuncak-state-v2-';
  const ACTIVE_UID_KEY = 'ekopuncak-active-uid';
  const STATE_VERSION = 'v3_clean_zero';
  const VERSION_KEY = 'ekopuncak_state_version';
  const USER_CACHE_PREFIX = 'ekopuncak-user-progress-';
  const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const STEP_TYPES_ORDER = ['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss'];

  function getActiveSessionUidFromStorage() {
    try {
      const raw = localStorage.getItem('ekopuncak-session-v1') || localStorage.getItem('ekopuncak_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        const uid = String((parsed && parsed.user && parsed.user.id) || (parsed && parsed.userId) || '').trim();
        if (uid) return uid;
      }
      return String(localStorage.getItem(ACTIVE_UID_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function stateStorageKeyFor(uid) {
    const clean = String(uid || '').trim();
    return clean ? `${PROGRESS_KEY_PREFIX}${clean}` : `${PROGRESS_KEY_PREFIX}guest`;
  }

  function parseValidGrade(val) {
    if (val === null || val === undefined || val === '') return null;
    const direct = Number(val);
    if (direct === 10 || direct === 11 || direct === 12) return direct;
    const match = String(val).trim().match(/^(?:kelas|grade|k)?[\s_-]*(10|11|12)$/i);
    if (match) {
      const n = Number(match[1]);
      if (n === 10 || n === 11 || n === 12) return n;
    }
    return null;
  }

  function isStateOwnedByUser(raw, expectedUid) {
    const exp = String(expectedUid || '').trim();
    if (!exp || !raw || typeof raw !== 'object') return false;
    const owner = String((raw.user && raw.user.id) || '').trim();
    if (!owner || owner !== exp) return false;
    return !LEGACY_DEMO_IDS.has(owner);
  }
  const XP_PER_LEVEL = (EK.appConfig && EK.appConfig.XP_PER_LEVEL) || (EK.config && EK.config.XP_PER_LEVEL) || 500;
  const listeners = {};

  const LEGACY_DEMO_IDS = new Set(['demo-raka-001', 'demo-raka-pratama']);
  const LEGACY_DEMO_EMAILS = new Set(['raka.pratama@ekopuncak.id', 'raka.demo@ekopuncak.id']);
  const LEGACY_DEMO_XPS = new Set([5560, 5035, 4820]);

  const weekKey = () => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.toISOString().slice(0, 10);
  };

  const trailState = (o = {}) => ({
    pos: 0, elapsed: 0, attempts: 0, correct: 0, wrong: 0,
    asked: {}, best: null, summits: 0, runs: [], ...o,
  });

  const CANONICAL_THEME_KEY = 'ekopuncak_theme';
  const THEME_ACCOUNT_PREFIX = 'ekopuncak_theme_';
  const LEGACY_THEME_KEYS = ['ekopuncak_theme_mode', 'ep_theme', 'theme'];
  const CANONICAL_LANG_KEY = 'ekopuncak_lang';
  const LANG_ACCOUNT_PREFIX = 'ekopuncak_lang_';
  const LEGACY_LANG_KEYS = ['ekopuncak_language_code'];
  const A11Y_LS_KEY = 'ekopuncak_accessibility';

  function isPublicPageScope() {
    if (EK.i18n && typeof EK.i18n.isPublicPage === 'function') {
      return EK.i18n.isPublicPage();
    }
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        const sc = document.documentElement.getAttribute('data-page-scope');
        if (sc === 'public') return true;
        if (sc === 'app') return false;
      }
      const p = String((typeof window !== 'undefined' && window.location && window.location.pathname) || '').toLowerCase();
      if (!p || p.includes('app.html')) return false;
      return p.endsWith('/index.html') || p === 'index.html' || p.endsWith('/login.html') || p === 'login.html' || p === '/' || p.endsWith('/');
    } catch (e) {
      return false;
    }
  }

  function getAccountThemeKey() {
    return CANONICAL_THEME_KEY;
  }

  function normalizeThemeValue(mode) {
    if (mode === 'dark') return 'dark';
    if (mode === 'light') return 'light';
    if (mode === 'system') {
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
      } catch (e) {}
      return 'light';
    }
    return '';
  }

  function cleanupLegacyThemeKeys() {
    try {
      LEGACY_THEME_KEYS.forEach((k) => localStorage.removeItem(k));
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(THEME_ACCOUNT_PREFIX) === 0) {
          localStorage.removeItem(k);
        }
      }
    } catch (e) {}
  }

  function readCanonicalThemeState(userId = '') {
    try {
      const saved = localStorage.getItem(CANONICAL_THEME_KEY);
      if (saved === 'dark' || saved === 'light') {
        cleanupLegacyThemeKeys();
        return { theme: saved, explicit: true };
      }

      let legacy = saved === 'system' ? 'system' : '';
      if (!legacy && userId) {
        legacy = localStorage.getItem(`${THEME_ACCOUNT_PREFIX}${String(userId)}`) || '';
      }
      if (!legacy) {
        for (let i = 0; i < localStorage.length; i += 1) {
          const k = localStorage.key(i);
          if (k && k.indexOf(THEME_ACCOUNT_PREFIX) === 0) {
            const v = localStorage.getItem(k);
            if (v === 'dark' || v === 'light' || v === 'system') {
              legacy = v;
              break;
            }
          }
        }
      }
      if (!legacy) {
        for (let i = 0; i < LEGACY_THEME_KEYS.length; i += 1) {
          const v = localStorage.getItem(LEGACY_THEME_KEYS[i]);
          if (v === 'dark' || v === 'light' || v === 'system') {
            legacy = v;
            break;
          }
        }
      }

      const migrated = normalizeThemeValue(legacy);
      if (migrated) {
        localStorage.setItem(CANONICAL_THEME_KEY, migrated);
        cleanupLegacyThemeKeys();
        return { theme: migrated, explicit: true };
      }
      cleanupLegacyThemeKeys();
    } catch (e) {}
    return { theme: 'light', explicit: false };
  }

  function writeCanonicalTheme(mode) {
    const resolved = normalizeThemeValue(mode) || 'light';
    try {
      localStorage.setItem(CANONICAL_THEME_KEY, resolved);
      cleanupLegacyThemeKeys();
    } catch (e) {}
    return resolved;
  }

  function applyThemeToDom(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    const isDark = resolved === 'dark';
    if (typeof document === 'undefined') return resolved;
    const rootEl = document.documentElement;
    if (rootEl) {
      rootEl.setAttribute('data-theme', resolved);
      rootEl.setAttribute('data-theme-mode', resolved);
      if (rootEl.classList) rootEl.classList.toggle('dark', isDark);
      rootEl.style.colorScheme = resolved;
    }
    if (document.body && document.body.classList) {
      document.body.classList.toggle('dark-mode', isDark);
    }
    try {
      const metaTheme = document.querySelector && document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#0B1120' : '#10B981');
    } catch (e) {}
    return resolved;
  }

  function getAccountLangKey() {
    return CANONICAL_LANG_KEY;
  }

  function normalizeLangValue(code) {
    if (!code || typeof code !== 'string') return '';
    if (EK.i18n && typeof EK.i18n.normalizeCode === 'function') {
      return EK.i18n.normalizeCode(code);
    }
    return code.trim();
  }

  function cleanupLegacyLangKeys() {
    if (EK.i18n && typeof EK.i18n.cleanupLegacyLangKeys === 'function') {
      EK.i18n.cleanupLegacyLangKeys();
      return;
    }
    try {
      LEGACY_LANG_KEYS.forEach((k) => localStorage.removeItem(k));
      for (let i = localStorage.length - 1; i >= 0; i -= 1) {
        const k = localStorage.key(i);
        if (k && k.indexOf(LANG_ACCOUNT_PREFIX) === 0) {
          localStorage.removeItem(k);
        }
      }
    } catch (e) {}
  }

  function readCanonicalLangState(userId = '') {
    if (EK.i18n && typeof EK.i18n.readCanonicalLangState === 'function') {
      return EK.i18n.readCanonicalLangState(userId);
    }
    try {
      const saved = normalizeLangValue(localStorage.getItem(CANONICAL_LANG_KEY));
      if (saved) {
        cleanupLegacyLangKeys();
        return { code: saved, explicit: true };
      }
      let legacy = userId ? normalizeLangValue(localStorage.getItem(`${LANG_ACCOUNT_PREFIX}${String(userId)}`)) : '';
      if (!legacy) {
        for (let i = 0; i < LEGACY_LANG_KEYS.length; i += 1) {
          const v = normalizeLangValue(localStorage.getItem(LEGACY_LANG_KEYS[i]));
          if (v) { legacy = v; break; }
        }
      }
      if (legacy) {
        localStorage.setItem(CANONICAL_LANG_KEY, legacy);
        cleanupLegacyLangKeys();
        return { code: legacy, explicit: true };
      }
    } catch (e) {}
    return { code: 'id', explicit: false };
  }

  function writeCanonicalLang(code) {
    if (EK.i18n && typeof EK.i18n.writeCanonicalLang === 'function') {
      return EK.i18n.writeCanonicalLang(code);
    }
    const resolved = normalizeLangValue(code) || 'id';
    try {
      localStorage.setItem(CANONICAL_LANG_KEY, resolved);
      cleanupLegacyLangKeys();
    } catch (e) {}
    return resolved;
  }

  function readStandalonePref(key, fallback) {
    if (!key) return fallback;
    try {
      const v = localStorage.getItem(key);
      return v || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function readStandaloneJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...fallback, ...JSON.parse(raw) } : { ...fallback };
    } catch (e) {
      return { ...fallback };
    }
  }

  const defaultPrefs = (userId = '') => {
    const initialLang = readCanonicalLangState(userId).code;
    return {
      sound: true,
      haptics: true,
      expeditionSfx: true,
      expeditionBgm: true,
      showExpeditionStories: true,
      mapAnim: true,
      autoStopwatch: true,
      streakFreeze: true,
      tutorStyle: 'santai',
      videoQuality: 'hd',
      evalFocus: 'utbk',
      defaultQbMode: 'latihan',
      theme_mode: readCanonicalThemeState(userId).theme,
      language: initialLang,
      language_code: initialLang,
      notifications: {
        dailyStreak: true,
        dailyQuests: true,
        studyRoomInvites: true,
        weeklyLeagueReport: true,
      },
      accessibility: readStandaloneJson(A11Y_LS_KEY, {
        textSize: 'normal',
        highContrast: false,
        reduceMotion: false,
      }),
      privacy: {
        showOnLeaderboard: true,
      },
      ...((EK.appConfig && (EK.appConfig.DEFAULT_PREFS || EK.appConfig.defaultPrefs)) || {}),
    };
  };

  const defaultChapterForGrade = (g) => (Number(g) === 11 ? 'k11-1' : Number(g) === 12 ? 'k12-1' : 'k10-1');

  function extractMountainsBag(prog) {
    if (!prog || typeof prog !== 'object') return {};
    if (prog.mountains && typeof prog.mountains === 'object') return prog.mountains;
    const flat = {};
    Object.entries(prog).forEach(([k, v]) => {
      if (k === 'unlockedRewards' || k === 'seenStories' || k === 'mountains' || k === 'schemaVersion') return;
      if (v && typeof v === 'object' && ('completedPos' in v || 'stars' in v || 'posStars' in v || 'chapters' in v)) {
        flat[k] = v;
      }
    });
    return flat;
  }

  function mergeMountainChapters(aChapters, bChapters) {
    const ac = aChapters && typeof aChapters === 'object' ? aChapters : {};
    const bc = bChapters && typeof bChapters === 'object' ? bChapters : {};
    const posKeys = new Set([...Object.keys(ac), ...Object.keys(bc)]);
    const merged = {};
    posKeys.forEach((posKey) => {
      const ca = ac[posKey] && typeof ac[posKey] === 'object' ? ac[posKey] : {};
      const cb = bc[posKey] && typeof bc[posKey] === 'object' ? bc[posKey] : {};
      const completedSteps = Array.from(
        new Set(
          [
            ...(Array.isArray(ca.completedSteps) ? ca.completedSteps : []),
            ...(Array.isArray(cb.completedSteps) ? cb.completedSteps : []),
          ]
            .map((s) => String(s || '').trim())
            .filter(Boolean)
        )
      );
      const stepStars = {};
      Object.entries(ca.stepStars || {}).forEach(([sk, sv]) => {
        stepStars[sk] = Math.max(Number(stepStars[sk]) || 0, Number(sv) || 0);
      });
      Object.entries(cb.stepStars || {}).forEach(([sk, sv]) => {
        stepStars[sk] = Math.max(Number(stepStars[sk]) || 0, Number(sv) || 0);
      });
      const stepAccuracy = {};
      Object.entries(ca.stepAccuracy || {}).forEach(([sk, sv]) => {
        stepAccuracy[sk] = Math.max(Number(stepAccuracy[sk]) || 0, Number(sv) || 0);
      });
      Object.entries(cb.stepAccuracy || {}).forEach(([sk, sv]) => {
        stepAccuracy[sk] = Math.max(Number(stepAccuracy[sk]) || 0, Number(sv) || 0);
      });
      merged[posKey] = {
        completedSteps,
        stepStars,
        stepAccuracy,
        chestClaimed: Boolean(ca.chestClaimed || cb.chestClaimed),
        jumped: Boolean(ca.jumped || cb.jumped),
        updatedAt: Math.max(Number(ca.updatedAt) || 0, Number(cb.updatedAt) || 0),
      };
    });
    return merged;
  }

  function countExpeditionChapterSteps(prog) {
    const mtns = extractMountainsBag(prog);
    let total = 0;
    Object.values(mtns).forEach((m) => {
      if (!m || typeof m !== 'object' || !m.chapters || typeof m.chapters !== 'object') return;
      Object.values(m.chapters).forEach((ch) => {
        if (ch && Array.isArray(ch.completedSteps)) total += ch.completedSteps.length;
      });
    });
    return total;
  }

  function mergeExpeditionProgress(localProg, cloudProg) {
    const expApi = EK.mountainsExpedition || null;
    const targetSchema = (expApi && Number(expApi.EXPEDITION_SCHEMA_VERSION)) || 3;
    const isolatedScope = (expApi && expApi.ISOLATED_PROGRESS_SCOPE) || 'mountain_v3';
    const a = localProg && typeof localProg === 'object' ? localProg : {};
    const b = cloudProg && typeof cloudProg === 'object' ? cloudProg : {};
    const aMtns = extractMountainsBag(a);
    const bMtns = extractMountainsBag(b);
    const allMtnIds = new Set([...Object.keys(aMtns), ...Object.keys(bMtns)]);
    const mergedMtns = {};

    const cleanSide = (mid, raw) => {
      if (!raw || typeof raw !== 'object') return null;
      if (expApi && typeof expApi.reconcileMountainEntry === 'function') {
        const rec = expApi.reconcileMountainEntry(mid, raw);
        const hasAny =
          rec.completedPos > 0 ||
          rec.stars >= 1 ||
          rec.conquered ||
          Object.keys(rec.chapters || {}).length > 0;
        return hasAny ? rec : null;
      }
      return raw;
    };

    allMtnIds.forEach((mid) => {
      const am = cleanSide(mid, aMtns[mid]);
      const bm = cleanSide(mid, bMtns[mid]);
      if (!am && !bm) return;
      const left = am || {};
      const right = bm || {};
      const posStars = { ...(left.posStars || {}) };
      Object.entries(right.posStars || {}).forEach(([k, v]) => {
        posStars[k] = Math.max(Number(posStars[k]) || 0, Number(v) || 0);
      });
      const posAccuracy = { ...(left.posAccuracy || {}) };
      Object.entries(right.posAccuracy || {}).forEach(([k, v]) => {
        posAccuracy[k] = Math.max(Number(posAccuracy[k]) || 0, Number(v) || 0);
      });
      const bestTime =
        left.bestTimeMs && right.bestTimeMs
          ? Math.min(Number(left.bestTimeMs), Number(right.bestTimeMs))
          : Number(left.bestTimeMs || right.bestTimeMs) || null;
      const chapters = mergeMountainChapters(left.chapters, right.chapters);
      const combined = {
        completedPos: Math.max(Number(left.completedPos) || 0, Number(right.completedPos) || 0),
        posStars,
        posAccuracy,
        stars: Math.max(Number(left.stars) || 0, Number(right.stars) || 0),
        conquered: Boolean(left.conquered || right.conquered || Number(left.stars) >= 1 || Number(right.stars) >= 1),
        conqueredAt: left.conqueredAt || right.conqueredAt || null,
        bestTimeMs: bestTime,
        endlessWave: Math.max(Number(left.endlessWave) || 0, Number(right.endlessWave) || 0),
        rewardClaimed: Boolean(left.rewardClaimed || right.rewardClaimed),
        chapters,
        progressScope: isolatedScope,
        isolated: true,
      };
      mergedMtns[mid] =
        expApi && typeof expApi.reconcileMountainEntry === 'function'
          ? expApi.reconcileMountainEntry(mid, combined)
          : combined;
    });

    const aSeen = a.seenStories && typeof a.seenStories === 'object' ? a.seenStories : {};
    const bSeen = b.seenStories && typeof b.seenStories === 'object' ? b.seenStories : {};
    const seenStories = {
      levels: Array.from(new Set([...(Array.isArray(aSeen.levels) ? aSeen.levels : []), ...(Array.isArray(bSeen.levels) ? bSeen.levels : [])])),
      summits: Array.from(new Set([...(Array.isArray(aSeen.summits) ? aSeen.summits : []), ...(Array.isArray(bSeen.summits) ? bSeen.summits : [])])),
    };
    const rawRewards = Array.from(
      new Set([
        ...(Array.isArray(a.unlockedRewards) ? a.unlockedRewards : []),
        ...(Array.isArray(b.unlockedRewards) ? b.unlockedRewards : []),
      ])
    );
    const draft = {
      schemaVersion: Math.max(targetSchema, Number(a.schemaVersion) || 0, Number(b.schemaVersion) || 0),
      mountains: mergedMtns,
      unlockedRewards: rawRewards,
      seenStories,
    };
    return expApi && typeof expApi.sanitizeExpeditionProgress === 'function'
      ? expApi.sanitizeExpeditionProgress(draft)
      : draft;
  }

  function applyCompletedPostsToExpedition(expProg, completedPosts = []) {
    const expApi = EK.mountainsExpedition || null;
    const base = mergeExpeditionProgress(expProg, null);
    if (!Array.isArray(completedPosts) || !completedPosts.length) return base;
    const mtns = { ...(base.mountains || {}) };
    completedPosts.forEach((tok) => {
      const cleanTok = String(tok || '').trim();
      if (!cleanTok) return;
      let mid = '';
      let posNum = 0;
      let markFullConquered = false;
      if (cleanTok.includes(':')) {
        const parts = cleanTok.split(':');
        if (parts.length !== 2) return;
        mid = parts[0].trim();
        posNum = Number(parts[1]) || 0;
      } else if (expApi && expApi.MOUNTAIN_BY_ID && expApi.MOUNTAIN_BY_ID[cleanTok]) {
        mid = cleanTok;
        posNum = Number(expApi.MOUNTAIN_BY_ID[cleanTok].postCount) || 4;
        markFullConquered = true;
      }
      if (!mid || posNum < 1) return;
      // Guard: bare completed_posts tokens only backfill legacy 27 mountains or mountains already having authentic progress.
      const isLegacy = expApi && typeof expApi.isLegacyMountainId === 'function' ? expApi.isLegacyMountainId(mid) : false;
      const hasExistingAuthentic = Boolean(mtns[mid] && typeof mtns[mid] === 'object');
      if (!isLegacy && !hasExistingAuthentic) return;

      const cur = hasExistingAuthentic
        ? { ...mtns[mid], posStars: { ...(mtns[mid].posStars || {}) }, chapters: { ...(mtns[mid].chapters || {}) } }
        : {
            completedPos: 0,
            posStars: {},
            posAccuracy: {},
            stars: 0,
            conquered: false,
            conqueredAt: null,
            bestTimeMs: null,
            endlessWave: 0,
            rewardClaimed: false,
            chapters: {},
            progressScope: (expApi && expApi.ISOLATED_PROGRESS_SCOPE) || 'mountain_v3',
            isolated: true,
          };
      cur.completedPos = Math.max(Number(cur.completedPos) || 0, posNum);
      cur.posStars = {
        ...(cur.posStars || {}),
        [String(posNum)]: Math.max(Number(cur.posStars && cur.posStars[String(posNum)]) || 0, 1),
      };
      if (markFullConquered) {
        cur.stars = Math.max(Number(cur.stars) || 0, 1);
        cur.conquered = true;
        cur.rewardClaimed = true;
      }
      const posKey = String(posNum);
      const prevCh = cur.chapters[posKey] && typeof cur.chapters[posKey] === 'object' ? cur.chapters[posKey] : null;
      if (prevCh) {
        cur.chapters[posKey] = {
          ...prevCh,
          completedSteps: Array.from(new Set([...STEP_TYPES_ORDER, ...(Array.isArray(prevCh.completedSteps) ? prevCh.completedSteps : [])])),
        };
      }
      mtns[mid] = cur;
    });
    return mergeExpeditionProgress({ ...base, mountains: mtns }, null);
  }

  function mergeXpHistory(localHist, remoteHist, maxDays = 120) {
    const out = {};
    const put = (bag) => {
      if (!bag || typeof bag !== 'object') return;
      Object.entries(bag).forEach(([iso, raw]) => {
        const cleanIso = String(iso || '').trim().slice(0, 10);
        if (!ISO_DATE_RE.test(cleanIso)) return;
        const val = Math.max(0, Math.round(Number(raw) || 0));
        if (val <= 0) return;
        out[cleanIso] = Math.max(Number(out[cleanIso]) || 0, val);
      });
    };
    put(localHist);
    put(remoteHist);
    const keys = Object.keys(out).sort();
    if (keys.length <= maxDays) return out;
    const pruned = {};
    keys.slice(-maxDays).forEach((k) => { pruned[k] = out[k]; });
    return pruned;
  }

  function mergeDailyCounters(localCounters, remoteCounters, todayWib = '', extraCloudXpToday = 0) {
    const l = localCounters && typeof localCounters === 'object' ? localCounters : {};
    const r = remoteCounters && typeof remoteCounters === 'object' ? remoteCounters : {};
    const cleanToday = ISO_DATE_RE.test(String(todayWib || '')) ? String(todayWib) : '';
    const lDay = String(l.day || '').trim().slice(0, 10);
    const rDay = String(r.day || '').trim().slice(0, 10);
    const lIsToday = Boolean(cleanToday && lDay === cleanToday);
    const rIsToday = Boolean(cleanToday && rDay === cleanToday);

    const histSeedL = { ...(l.xpHistory && typeof l.xpHistory === 'object' ? l.xpHistory : {}) };
    if (ISO_DATE_RE.test(lDay) && Number(l.xpToday) > 0) {
      histSeedL[lDay] = Math.max(Number(histSeedL[lDay]) || 0, Math.round(Number(l.xpToday) || 0));
    }
    const histSeedR = { ...(r.xpHistory && typeof r.xpHistory === 'object' ? r.xpHistory : {}) };
    if (ISO_DATE_RE.test(rDay) && Number(r.xpToday) > 0) {
      histSeedR[rDay] = Math.max(Number(histSeedR[rDay]) || 0, Math.round(Number(r.xpToday) || 0));
    }
    const xpHistory = mergeXpHistory(histSeedL, histSeedR);

    const dailyKeys = ['xpToday', 'posDay', 'posAcc80Day', 'quizDay', 'videoDay', 'pdfDay', 'hotsCorrectDay', 'hotsStreakDay'];
    const merged = {
      day: cleanToday || (lDay >= rDay ? lDay : rDay),
      week: String(l.week || '') >= String(r.week || '') ? (l.week || r.week || '') : (r.week || l.week || ''),
      perfectScoreCount: Math.max(Number(l.perfectScoreCount) || 0, Number(r.perfectScoreCount) || 0),
      xpHistory,
    };

    dailyKeys.forEach((k) => {
      const lv = lIsToday ? Math.max(0, Number(l[k]) || 0) : 0;
      const rv = rIsToday ? Math.max(0, Number(r[k]) || 0) : 0;
      merged[k] = Math.max(lv, rv);
    });

    if (cleanToday) {
      const cloudTodayBonus = Math.max(0, Math.round(Number(extraCloudXpToday) || 0));
      const histToday = Math.max(0, Math.round(Number(xpHistory[cleanToday]) || 0));
      merged.xpToday = Math.max(merged.xpToday, cloudTodayBonus, histToday);
      if (merged.xpToday > 0) {
        merged.xpHistory[cleanToday] = Math.max(Number(merged.xpHistory[cleanToday]) || 0, merged.xpToday);
      }
    }

    const lWeek = String(l.week || '');
    const rWeek = String(r.week || '');
    const activeWeek = merged.week;
    const weeklyKeys = ['hotsWeek', 'summitWeek', 'videoWeek', 'battleWeek', 'tutorWeek'];
    weeklyKeys.forEach((k) => {
      const lv = !activeWeek || !lWeek || lWeek === activeWeek ? Math.max(0, Number(l[k]) || 0) : 0;
      const rv = !activeWeek || !rWeek || rWeek === activeWeek ? Math.max(0, Number(r[k]) || 0) : 0;
      merged[k] = Math.max(lv, rv);
    });

    return merged;
  }

  function mergeQuestionAttempts(localBag, remoteBag) {
    const out = {};
    const putOne = (subCode, qKey, inc) => {
      const sc = String(subCode || '').trim();
      const k = String(qKey || '').trim();
      if (!sc || !k || !inc || typeof inc !== 'object') return;
      if (!out[sc]) out[sc] = {};
      const prev = out[sc][k];
      const incTs = Number(inc.ts) || 0;
      const prevTs = Number(prev && prev.ts) || 0;
      const hasIncSel = inc.selected !== null && inc.selected !== undefined;
      const hasPrevSel = prev && prev.selected !== null && prev.selected !== undefined;
      const useInc = !prev || (hasIncSel && !hasPrevSel) || incTs >= prevTs;
      const chosen = useInc ? inc : prev;
      const fallback = useInc ? prev : inc;
      const resolvedSelected =
        chosen.selected !== null && chosen.selected !== undefined
          ? Number(chosen.selected)
          : fallback && fallback.selected !== null && fallback.selected !== undefined
            ? Number(fallback.selected)
            : null;
      const resolvedPayload =
        chosen.answerPayload !== undefined && chosen.answerPayload !== null
          ? chosen.answerPayload
          : fallback && fallback.answerPayload !== undefined && fallback.answerPayload !== null
            ? fallback.answerPayload
            : resolvedSelected;
      out[sc][k] = {
        selected: resolvedSelected,
        answerPayload: resolvedPayload,
        isCorrect: Boolean(chosen.isCorrect),
        flagged: Boolean(chosen.flagged),
        xpAwarded: Boolean((prev && prev.xpAwarded) || inc.xpAwarded || (prev && prev.isCorrect) || inc.isCorrect),
        mode: chosen.mode || (fallback && fallback.mode) || 'latihan',
        ts: Math.max(prevTs, incTs) || Date.now(),
      };
    };
    const ingest = (bag) => {
      if (!bag || typeof bag !== 'object') return;
      Object.entries(bag).forEach(([sc, qMap]) => {
        if (!qMap || typeof qMap !== 'object') return;
        Object.entries(qMap).forEach(([qk, entry]) => putOne(sc, qk, entry));
      });
    };
    ingest(localBag);
    ingest(remoteBag);
    return out;
  }

  function mergeClaimedQuests(localMap, remoteMap) {
    const out = {};
    const ingest = (m) => {
      if (!m || typeof m !== 'object') return;
      Object.entries(m).forEach(([k, v]) => {
        if (k && v) out[k] = true;
      });
    };
    ingest(localMap);
    ingest(remoteMap);
    return out;
  }

  function stableSortedEntries(obj) {
    if (!obj || typeof obj !== 'object') return [];
    return Object.keys(obj).sort().map((k) => [k, obj[k]]);
  }

  function computeProgressDigest(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return '';
    const usr = stateObj.user && typeof stateObj.user === 'object' ? stateObj.user : {};
    const expMtns = extractMountainsBag(stateObj.mountainExpeditionProgress);
    const normMtns = Object.keys(expMtns)
      .sort()
      .map((mid) => {
        const m = expMtns[mid] || {};
        const chNorm = Object.keys(m.chapters || {})
          .sort()
          .map((pk) => {
            const ch = m.chapters[pk] || {};
            return [
              pk,
              Array.isArray(ch.completedSteps) ? [...new Set(ch.completedSteps)].sort() : [],
              stableSortedEntries(ch.stepStars),
              stableSortedEntries(ch.stepAccuracy),
              Boolean(ch.chestClaimed),
              Boolean(ch.jumped),
            ];
          });
        return [
          mid,
          Number(m.completedPos) || 0,
          Number(m.stars) || 0,
          Number(m.bestTimeMs) || 0,
          Number(m.endlessWave) || 0,
          Boolean(m.rewardClaimed),
          stableSortedEntries(m.posStars),
          stableSortedEntries(m.posAccuracy),
          chNorm,
        ];
      });

    const qaNorm = Object.keys(stateObj.questionAttempts || {})
      .sort()
      .map((sc) => {
        const qMap = stateObj.questionAttempts[sc] || {};
        return [
          sc,
          Object.keys(qMap)
            .sort()
            .map((qk) => {
              const e = qMap[qk] || {};
              return [
                qk,
                e.selected !== undefined && e.selected !== null ? Number(e.selected) : null,
                Boolean(e.isCorrect),
                Boolean(e.flagged),
                Boolean(e.xpAwarded),
              ];
            }),
        ];
      });

    const subResNorm = Object.keys(stateObj.subchapterResults || {})
      .sort()
      .map((sc) => {
        const r = stateObj.subchapterResults[sc] || {};
        return [sc, Number(r.bestScorePercent) || 0, Number(r.scorePercent) || 0, Number(r.correctCount) || 0];
      });

    const legacyMtn = ['mikro', 'makro', 'akuntansi'].map((tid) => {
      const t = (stateObj.mountain && stateObj.mountain[tid]) || {};
      return [tid, Number(t.pos) || 0, Number(t.summits) || 0, Number(t.best) || 0];
    });

    const counters = stateObj.counters && typeof stateObj.counters === 'object' ? stateObj.counters : {};
    const payload = {
      uid: String(usr.id || '').trim(),
      name: String(usr.name || '').trim(),
      school: String(usr.school || '').trim(),
      grade: Number(usr.kelas || stateObj.grade) || 11,
      xp: Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0),
      seasonId: String((stateObj.season && stateObj.season.currentId) || usr.currentSeasonId || usr.current_season_id || ''),
      seasonXp: Math.max(0, Number((stateObj.season && stateObj.season.seasonXp) ?? usr.seasonXp ?? usr.season_xp) || 0),
      streak: Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0),
      activeDates: Array.isArray(usr.active_dates) ? [...new Set(usr.active_dates)].sort() : [],
      dailyDay: String(counters.day || ''),
      xpToday: Number(counters.xpToday) || 0,
      xpHistory: stableSortedEntries(counters.xpHistory),
      posDay: Number(counters.posDay) || 0,
      quizDay: Number(counters.quizDay) || 0,
      mtns: normMtns,
      expRewards: Array.isArray(stateObj.mountainExpeditionProgress && stateObj.mountainExpeditionProgress.unlockedRewards)
        ? [...new Set(stateObj.mountainExpeditionProgress.unlockedRewards)].sort()
        : [],
      legacyMtn,
      qa: qaNorm,
      subRes: subResNorm,
      quests: Object.keys(stateObj.claimedQuests || {}).filter((k) => stateObj.claimedQuests[k]).sort(),
      videos: Array.isArray(stateObj.videosWatched) ? [...new Set(stateObj.videosWatched)].sort() : [],
      pdfs: Array.isArray(stateObj.pdfsRead) ? [...new Set(stateObj.pdfsRead)].sort() : [],
      badges: Array.isArray(stateObj.badges) ? [...new Set(stateObj.badges)].sort() : [],
      chapters: stableSortedEntries(stateObj.chapters),
      challenges: {
        sr: stableSortedEntries(stateObj.challenges && stateObj.challenges.speedrunBest),
        sd: stableSortedEntries(stateObj.challenges && stateObj.challenges.suddenDeathBest),
        bc: Object.keys((stateObj.challenges && stateObj.challenges.bossCleared) || {}).sort(),
      },
      avatarUrl: String(usr.avatarUrl || usr.avatarImage || ''),
      border: String((usr.avatarConfig && usr.avatarConfig.equipped_border) || ''),
      badge: String((usr.avatarConfig && usr.avatarConfig.equipped_badge) || ''),
    };
    return JSON.stringify(payload);
  }

  const defaults = (seedUser = {}) => {
    const grade = parseValidGrade(seedUser.kelas ?? seedUser.grade) || 11;
    const name = seedUser.name || seedUser.fullName || 'Pendaki Baru';
    const img = seedUser.avatarImage || seedUser.avatar_image || '';
    const cfgType = seedUser.avatarConfig && seedUser.avatarConfig.type;
    const avatarType = seedUser.avatarType || cfgType || (img ? 'upload' : 'initial');
    return {
      v: 3,
      stateVersion: STATE_VERSION,
      user: {
        id: seedUser.id || '',
        name,
        email: seedUser.email || '',
        username: seedUser.username || '',
        school: String(seedUser.school || seedUser.schoolName || seedUser.school_name || '').trim(),
        kelas: grade,
        avatarInitials: (seedUser.avatarInitials || u.initials(name) || 'PB').toUpperCase().slice(0, 2),
        avatarType,
        avatarImage: img,
        avatar_image: img,
        avatarEmoji: seedUser.avatarEmoji || '🧗',
        avatarColor: seedUser.avatarColor || 'linear-gradient(135deg, #10B981, #047857)',
        avatarConfig: seedUser.avatarConfig || null,
        role: seedUser.role === 'teacher' ? 'teacher' : 'student',
        nuptk: seedUser.nuptk || '',
        nip: seedUser.nip || '',
        schoolName: String(seedUser.schoolName || seedUser.school_name || seedUser.school || '').trim(),
        profileCompleted: Boolean(seedUser.profileCompleted === true || seedUser.profile_completed === true),
        subjectFocus: seedUser.subjectFocus || seedUser.subject_focus || 'Ekonomi SMA',
        teacherAvatarBg: (seedUser.teacherAvatarBg || seedUser.teacher_avatar_bg) === 'red' ? 'red' : 'blue',
        teacher_avatar_bg: (seedUser.teacherAvatarBg || seedUser.teacher_avatar_bg) === 'red' ? 'red' : 'blue',
        verificationStatus: (seedUser.verificationStatus || seedUser.verification_status) === 'verified' ? 'verified' : 'pending',
        verification_status: (seedUser.verificationStatus || seedUser.verification_status) === 'verified' ? 'verified' : 'pending',
        verificationMethod: seedUser.verificationMethod || seedUser.verification_method || null,
        verification_method: seedUser.verificationMethod || seedUser.verification_method || null,
        teacherAsnType: seedUser.teacherAsnType || seedUser.teacher_asn_type || null,
        teacher_asn_type: seedUser.teacherAsnType || seedUser.teacher_asn_type || null,
        motto: seedUser.motto || 'Taklukkan kurva, raih puncak ekonomi!',
        xp: 0,
        xp_total: 0,
        seasonXp: 0,
        season_xp: 0,
        currentSeasonId: (EK.seasonEngine && EK.seasonEngine.getCurrentSeasonInfo().id) || 'S1-2026-12',
        current_season_id: (EK.seasonEngine && EK.seasonEngine.getCurrentSeasonInfo().id) || 'S1-2026-12',
        streak: 0,
        streak_days: 0,
        dailyTarget: Number(seedUser.dailyTarget) || 200,
        passingTarget: Number(seedUser.passingTarget) || 80,
        lastActive: null,
        active_dates: [],
        streakDaysActive: {},
      },
      prefs: defaultPrefs(seedUser.id || ''),
      grade,
      activeChapterId: defaultChapterForGrade(grade),
      activeVideoRole: 'primary',
      badges: [],
      chapters: {},
      videosWatched: [],
      videoBookmarks: [],
      videoNotes: {},
      pdfsRead: [],
      claimedQuests: {},
      challenges: {
        speedrunBest: { 10: 0, 11: 0, 12: 0 },
        suddenDeathBest: { 10: 0, 11: 0, 12: 0 },
        bossCleared: {},
      },
      mountain: {
        mikro: trailState(),
        makro: trailState(),
        akuntansi: trailState(),
      },
      mountainExpeditionProgress: {
        schemaVersion: 2,
        mountains: {},
        unlockedRewards: [],
        seenStories: { levels: [], summits: [] },
      },
      seenQuestionIds: [],
      weak: {},
      counters: {
        day: u.today(),
        week: weekKey(),
        posDay: 0,
        posAcc80Day: 0,
        quizDay: 0,
        videoDay: 0,
        pdfDay: 0,
        hotsCorrectDay: 0,
        hotsStreakDay: 0,
        hotsWeek: 0,
        summitWeek: 0,
        videoWeek: 0,
        battleWeek: 0,
        tutorWeek: 0,
        xpToday: 0,
        xpHistory: {},
      },
      claimed: {},
      daily: { best: null, playedOn: null },
      rooms: { custom: [] },
      questionAttempts: {},
      subchapterResults: {},
      season: (() => {
        const info = EK.seasonEngine && typeof EK.seasonEngine.getCurrentSeasonInfo === 'function'
          ? EK.seasonEngine.getCurrentSeasonInfo()
          : { id: 'S1-2026-12', number: 1 };
        return {
          currentId: info.id,
          seasonNumber: info.number,
          seasonXp: 0,
          currentTierId: 'bronze',
          history: [],
          pendingResetNotice: null,
        };
      })(),
    };
  };

  function isLegacyDemoUser(user) {
    if (!user || typeof user !== 'object') return false;
    const uid = String(user.id || '').trim();
    const email = String(user.email || '').trim().toLowerCase();
    return LEGACY_DEMO_IDS.has(uid) || LEGACY_DEMO_EMAILS.has(email);
  }

  function hasLegacyDemoNumbers(raw) {
    if (!raw || typeof raw !== 'object') return false;
    const usr = raw.user || {};
    const xpVal = Number(usr.xp_total ?? usr.xp ?? 0);
    const streakVal = Number(usr.streak_days ?? usr.streak ?? 0);
    if (raw.stateVersion !== STATE_VERSION || raw.v !== 3) return true;
    if ((streakVal === 14 || streakVal === 12) && LEGACY_DEMO_XPS.has(xpVal)) return true;
    return false;
  }

  function attachComputedProps(stateObj) {
    if (!stateObj || typeof stateObj !== 'object') return stateObj;
    if (!Object.getOwnPropertyDescriptor(stateObj, 'currentUser')) {
      Object.defineProperty(stateObj, 'currentUser', {
        get() { return stateObj.user; },
        enumerable: false,
        configurable: true,
      });
    }
    return stateObj;
  }

  function syncMirroredUserFields(usr) {
    if (!usr) return;
    const xp = Math.max(0, Number(usr.xp) || 0, Number(usr.xp_total) || 0);
    const img = usr.avatarImage || usr.avatar_image || '';
    usr.xp = xp;
    usr.xp_total = xp;

    // Keep active_dates (WIB), streakDaysActive, and streak in sync
    if (EK.progressEngine && typeof EK.progressEngine.normalizeActiveDates === 'function') {
      const normalizedDates = EK.progressEngine.normalizeActiveDates({ user: usr });
      usr.active_dates = normalizedDates;
      const daysMap = {};
      normalizedDates.forEach((d) => { daysMap[d] = true; });
      usr.streakDaysActive = daysMap;
      const computedStreak = EK.progressEngine.computeStreakFromActiveDates(normalizedDates);
      usr.streak = computedStreak;
      usr.streak_days = computedStreak;
      if (normalizedDates.length) {
        usr.lastActive = normalizedDates[normalizedDates.length - 1];
        usr.last_active_date = usr.lastActive;
      }
    } else {
      const streak = Math.max(0, Number(usr.streak) || 0, Number(usr.streak_days) || 0);
      usr.streak = streak;
      usr.streak_days = streak;
      if (!Array.isArray(usr.active_dates)) usr.active_dates = [];
      if (!usr.streakDaysActive || typeof usr.streakDaysActive !== 'object') {
        usr.streakDaysActive = {};
      }
    }

    usr.avatarImage = img;
    usr.avatar_image = img;
    usr.avatarEmoji = usr.avatarEmoji || '🧗';
    usr.avatarColor = usr.avatarColor || 'linear-gradient(135deg, #10B981, #047857)';
    if (EK.avatarStudio && typeof EK.avatarStudio.normalizeAvatarConfig === 'function') {
      usr.avatarConfig = EK.avatarStudio.normalizeAvatarConfig(usr);
      usr.avatarType = usr.avatarConfig.type || usr.avatarType || (img ? 'upload' : 'initial');
    } else {
      usr.avatarType = usr.avatarType || (img ? 'upload' : 'initial');
    }
  }

  function ensureShape(raw) {
    if (!raw || typeof raw !== 'object') return attachComputedProps(defaults());

    if (isLegacyDemoUser(raw.user)) {
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem('ekopuncak-session-v1');
        localStorage.removeItem('ekopuncak_session');
      } catch (e) {}
      return attachComputedProps(defaults());
    }

    /* Pembersihan otomatis cache demo lama / migrasi STATE_VERSION */
    if (hasLegacyDemoNumbers(raw)) {
      const preservedUser = raw.user && raw.user.id ? {
        id: raw.user.id,
        name: raw.user.name,
        email: raw.user.email,
        username: raw.user.username,
        school: raw.user.school,
        kelas: raw.user.kelas || raw.grade || 11,
        avatarInitials: raw.user.avatarInitials,
        avatarType: raw.user.avatarType,
        avatarImage: raw.user.avatarImage || raw.user.avatar_image,
        avatarEmoji: raw.user.avatarEmoji,
        avatarColor: raw.user.avatarColor,
        avatarConfig: raw.user.avatarConfig,
        motto: raw.user.motto,
        dailyTarget: raw.user.dailyTarget,
        passingTarget: raw.user.passingTarget,
      } : {};
      const cleaned = defaults(preservedUser);
      cleaned.prefs = { ...cleaned.prefs, ...(raw.prefs || {}) };
      try {
        if (cleaned.user && cleaned.user.id) {
          localStorage.setItem(stateStorageKeyFor(cleaned.user.id), JSON.stringify(cleaned));
        }
        localStorage.removeItem(KEY);
        localStorage.setItem(VERSION_KEY, STATE_VERSION);
      } catch (e) {}
      return attachComputedProps(cleaned);
    }

    const def = defaults(raw.user || {});
    raw.v = 3;
    raw.stateVersion = STATE_VERSION;
    raw.user = { ...def.user, ...(raw.user || {}) };
    if (!raw.user.avatarInitials) {
      raw.user.avatarInitials = u.initials(raw.user.name || 'PB') || 'PB';
    }
    syncMirroredUserFields(raw.user);
    const canonicalTheme = readCanonicalThemeState(raw.user && raw.user.id);
    raw.prefs = {
      ...def.prefs,
      ...(raw.prefs || {}),
      theme_mode: canonicalTheme.explicit
        ? canonicalTheme.theme
        : (normalizeThemeValue(raw.prefs && raw.prefs.theme_mode) || def.prefs.theme_mode || 'light'),
      notifications: { ...def.prefs.notifications, ...((raw.prefs && raw.prefs.notifications) || {}) },
      accessibility: { ...def.prefs.accessibility, ...((raw.prefs && raw.prefs.accessibility) || {}) },
      privacy: { ...def.prefs.privacy, ...((raw.prefs && raw.prefs.privacy) || {}) },
    };
    const lockedGrade = parseValidGrade(raw.user.kelas ?? raw.grade) || 11;
    raw.user.kelas = lockedGrade;
    raw.grade = lockedGrade;
    raw.mountain = {
      mikro: trailState(raw.mountain && raw.mountain.mikro),
      makro: trailState(raw.mountain && raw.mountain.makro),
      akuntansi: trailState(raw.mountain && raw.mountain.akuntansi),
    };
    raw.mountainExpeditionProgress = mergeExpeditionProgress(raw.mountainExpeditionProgress, null);
    raw.chapters = raw.chapters && typeof raw.chapters === 'object' ? raw.chapters : {};
    raw.videosWatched = Array.isArray(raw.videosWatched) ? raw.videosWatched : [];
    raw.videoBookmarks = Array.isArray(raw.videoBookmarks) ? raw.videoBookmarks : [];
    raw.videoNotes = raw.videoNotes && typeof raw.videoNotes === 'object' ? raw.videoNotes : {};
    raw.pdfsRead = Array.isArray(raw.pdfsRead) ? raw.pdfsRead : [];
    raw.claimedQuests = raw.claimedQuests && typeof raw.claimedQuests === 'object' ? raw.claimedQuests : {};
    raw.challenges = {
      speedrunBest: { 10: 0, 11: 0, 12: 0, ...((raw.challenges && raw.challenges.speedrunBest) || {}) },
      suddenDeathBest: { 10: 0, 11: 0, 12: 0, ...((raw.challenges && raw.challenges.suddenDeathBest) || {}) },
      bossCleared: { ...((raw.challenges && raw.challenges.bossCleared) || {}) },
    };
    raw.badges = Array.isArray(raw.badges) ? raw.badges : [];
    raw.weak = raw.weak && typeof raw.weak === 'object' ? raw.weak : {};
    raw.counters = { ...def.counters, ...(raw.counters || {}) };
    if (!raw.counters.xpHistory || typeof raw.counters.xpHistory !== 'object') {
      raw.counters.xpHistory = {};
    }
    raw.claimed = raw.claimed && typeof raw.claimed === 'object' ? raw.claimed : {};
    raw.daily = raw.daily || { best: null, playedOn: null };
    const legacyRoomCodes = new Set(['EKO-XII7', 'AKT-2026', 'MKR-112', 'KRV-10A', 'UTBK-EK']);
    const customRooms = Array.isArray(raw.rooms && raw.rooms.custom)
      ? raw.rooms.custom.filter((r) => r && !legacyRoomCodes.has(String(r.code || '').toUpperCase()))
      : [];
    raw.rooms = { custom: customRooms };
    raw.questionAttempts = raw.questionAttempts && typeof raw.questionAttempts === 'object' ? raw.questionAttempts : {};
    raw.subchapterResults = raw.subchapterResults && typeof raw.subchapterResults === 'object' ? raw.subchapterResults : {};
    raw.activeChapterId = raw.activeChapterId || defaultChapterForGrade(raw.grade);
    raw.activeVideoRole = raw.activeVideoRole || 'primary';
    if (EK.seasonEngine && typeof EK.seasonEngine.evaluateSeasonRollover === 'function') {
      EK.seasonEngine.evaluateSeasonRollover(raw);
    }
    return attachComputedProps(raw);
  }

  function readIsolatedLocalStateForUid(expectedUid) {
    const uid = String(expectedUid || '').trim();
    if (!uid) return null;
    const candidateKeys = [
      stateStorageKeyFor(uid),
      `${STATE_KEY_PREFIX}${uid}`,
      `${USER_CACHE_PREFIX}${uid}`,
      KEY,
    ];
    for (let i = 0; i < candidateKeys.length; i += 1) {
      const k = candidateKeys[i];
      try {
        const rawStr = localStorage.getItem(k);
        if (!rawStr) continue;
        const cand = JSON.parse(rawStr);
        if (!isStateOwnedByUser(cand, uid)) continue;
        if (k !== stateStorageKeyFor(uid)) {
          try {
            localStorage.setItem(stateStorageKeyFor(uid), rawStr);
            if (k === KEY) localStorage.removeItem(KEY);
          } catch (e) {}
        }
        return cand;
      } catch (e) {}
    }
    return null;
  }

  let S;
  try {
    const savedVer = localStorage.getItem(VERSION_KEY);
    const activeUid = getActiveSessionUidFromStorage();
    let parsed = null;
    if (activeUid) {
      parsed = readIsolatedLocalStateForUid(activeUid);
    } else {
      /* Tanpa sesi login aktif: selalu mulai bersih agar tidak ada kebocoran progres antar akun */
      parsed = null;
    }
    if (savedVer !== STATE_VERSION && parsed) {
      parsed.stateVersion = savedVer || 'legacy';
    }
    S = ensureShape(parsed);
    localStorage.setItem(VERSION_KEY, STATE_VERSION);
  } catch (e) {
    S = attachComputedProps(defaults());
  }

  function saveUserSnapshot() {
    if (S && S.user && S.user.id && !isLegacyDemoUser(S.user)) {
      try {
        localStorage.setItem(stateStorageKeyFor(S.user.id), JSON.stringify(S));
      } catch (e) {}
    }
  }

  function loadUserSnapshot(userId) {
    if (!userId) return null;
    try {
      const raw = readIsolatedLocalStateForUid(userId);
      if (!raw || hasLegacyDemoNumbers(raw)) return null;
      return ensureShape(raw);
    } catch (e) {
      return null;
    }
  }

  function resolveThemeMode(mode) {
    const clean = ['light', 'dark', 'system'].includes(mode) ? mode : 'light';
    if (clean === 'dark') return 'dark';
    if (clean === 'system') {
      try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
          return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
      } catch (e) {}
      return 'light';
    }
    return 'light';
  }

  function buildSyncPreferencesPayload(prefsObj) {
    const p = prefsObj || {};
    const uid = S && S.user && S.user.id;
    const canonicalLang = readCanonicalLangState(uid);
    const resolvedLang = canonicalLang.explicit
      ? canonicalLang.code
      : (normalizeLangValue(p.language || p.language_code) || 'id');
    const canonical = readCanonicalThemeState(uid);
    const resolvedTheme = canonical.explicit
      ? canonical.theme
      : (normalizeThemeValue(p.theme_mode) || 'light');
    return {
      theme_mode: resolvedTheme,
      language: resolvedLang,
      language_code: resolvedLang,
      defaultQbMode: p.defaultQbMode || 'latihan',
      sound: p.sound !== false,
      haptics: p.haptics !== false,
      mapAnim: p.mapAnim !== false,
      autoStopwatch: p.autoStopwatch !== false,
      streakFreeze: p.streakFreeze !== false,
      tutorStyle: p.tutorStyle || 'santai',
      videoQuality: p.videoQuality || 'hd',
      evalFocus: p.evalFocus || 'utbk',
      notifications: {
        dailyStreak: true,
        dailyQuests: true,
        studyRoomInvites: true,
        weeklyLeagueReport: true,
        ...(p.notifications || {}),
      },
      accessibility: {
        textSize: 'normal',
        highContrast: false,
        reduceMotion: false,
        ...(p.accessibility || {}),
      },
      privacy: {
        showOnLeaderboard: true,
        ...(p.privacy || {}),
      },
    };
  }

  function applyDomPrefs() {
    const prefs = (S && S.prefs) || defaultPrefs();
    const a11y = prefs.accessibility || { textSize: 'normal', highContrast: false, reduceMotion: false };
    const isPublic = isPublicPageScope();
    const uid = S && S.user && S.user.id ? String(S.user.id) : '';
    const canonical = readCanonicalThemeState(uid);
    const canonicalLang = readCanonicalLangState(uid);

    if (isPublic) {
      applyThemeToDom(canonical.theme);
      if (EK.i18n && typeof EK.i18n.applyLanguage === 'function' && EK.i18n.getLanguage() !== canonicalLang.code) {
        EK.i18n.applyLanguage(canonicalLang.code, { persist: false, silent: true });
      }
      return;
    }

    const resolvedTheme = canonical.explicit
      ? canonical.theme
      : (normalizeThemeValue(prefs.theme_mode) || 'light');
    if (S && S.prefs && S.prefs.theme_mode !== resolvedTheme) {
      S.prefs.theme_mode = resolvedTheme;
    }
    const langCode = canonicalLang.explicit
      ? canonicalLang.code
      : (normalizeLangValue(prefs.language || prefs.language_code) || 'id');
    if (S && S.prefs) {
      S.prefs.language = langCode;
      S.prefs.language_code = langCode;
    }

    try {
      localStorage.setItem(A11Y_LS_KEY, JSON.stringify(a11y));
    } catch (e) {}

    applyThemeToDom(resolvedTheme);

    if (typeof document !== 'undefined') {
      const rootEl = document.documentElement;
      if (rootEl) {
        const textSize = a11y.textSize || 'normal';
        const fontScale = textSize === 'xlarge' ? '125' : textSize === 'large' ? '112' : '100';
        rootEl.setAttribute('data-text-size', textSize);
        rootEl.setAttribute('data-font-scale', fontScale);
        rootEl.setAttribute('data-high-contrast', a11y.highContrast ? '1' : '0');
        rootEl.setAttribute('data-contrast', a11y.highContrast ? 'high' : 'normal');
        rootEl.setAttribute('data-reduce-motion', a11y.reduceMotion ? 'true' : 'false');
        if (rootEl.dataset) {
          rootEl.dataset.fontScale = fontScale;
          rootEl.dataset.contrast = a11y.highContrast ? 'high' : 'normal';
          rootEl.dataset.reduceMotion = a11y.reduceMotion ? 'true' : 'false';
        }
      }
      if (document.body) {
        document.body.classList.toggle('no-map-anim', !(prefs.mapAnim !== false) || Boolean(a11y.reduceMotion));
      }
    }

    if (EK.i18n && typeof EK.i18n.applyLanguage === 'function' && EK.i18n.getLanguage() !== langCode) {
      EK.i18n.applyLanguage(langCode, { persist: false, silent: true });
    }
  }

  // Sinkronkan tema & bahasa lintas tab secara real-time saat localStorage berubah di tab lain
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('storage', (ev) => {
        if (!ev) return;
        if (ev.key === CANONICAL_THEME_KEY) {
          const next = ev.newValue === 'dark' ? 'dark' : 'light';
          if (S && S.prefs) S.prefs.theme_mode = next;
          applyThemeToDom(next);
          store.emit('theme', { mode: next, resolved: next });
          store.emit('prefs', S && S.prefs);
          return;
        }
        if (ev.key === CANONICAL_LANG_KEY) {
          const nextLang = normalizeLangValue(ev.newValue) || 'id';
          if (S && S.prefs) {
            S.prefs.language = nextLang;
            S.prefs.language_code = nextLang;
          }
          const meta = EK.i18n && typeof EK.i18n.applyLanguage === 'function'
            ? EK.i18n.applyLanguage(nextLang, { persist: false, silent: true })
            : { code: nextLang, name: nextLang };
          store.emit('language', meta);
          store.emit('prefs', S && S.prefs);
          return;
        }
        /* Isolasi sesi lintas tab: jika akun logout atau akun berbeda login di tab lain,
           segera bekukan penulisan cloud tab ini lalu reload/arahkan agar profil tidak pernah tertimpa! */
        if (
          ev.key === 'ekopuncak-session-v1' ||
          ev.key === 'ekopuncak_session' ||
          ev.key === ACTIVE_UID_KEY ||
          ev.key === 'ekopuncak-sb-auth'
        ) {
          if (isPublicPageScope()) return;
          const curUid = String((S && S.user && S.user.id) || '').trim();
          let nextUid = '';
          if (ev.key === 'ekopuncak-sb-auth') {
            try {
              const sbObj = ev.newValue ? JSON.parse(ev.newValue) : null;
              nextUid = String(
                (sbObj && sbObj.user && sbObj.user.id) ||
                (sbObj && sbObj.currentSession && sbObj.currentSession.user && sbObj.currentSession.user.id) ||
                ''
              ).trim();
            } catch (e) {}
            if (!nextUid) nextUid = getActiveSessionUidFromStorage();
          } else {
            nextUid = getActiveSessionUidFromStorage();
          }
          if (curUid && !nextUid) {
            EK._sessionFrozen = true;
            if (EK.db && EK.db.sync && typeof EK.db.sync.cancelPendingSync === 'function') {
              EK.db.sync.cancelPendingSync();
            }
            if (EK.crossSync && typeof EK.crossSync.stop === 'function') EK.crossSync.stop();
            window.location.replace('login.html');
            return;
          }
          if (curUid && nextUid && nextUid !== curUid) {
            EK._sessionFrozen = true;
            if (EK.db && EK.db.sync && typeof EK.db.sync.cancelPendingSync === 'function') {
              EK.db.sync.cancelPendingSync();
            }
            if (EK.crossSync && typeof EK.crossSync.stop === 'function') EK.crossSync.stop();
            window.location.reload();
          }
        }
      });
    }
  } catch (e) {}

  const store = {
    STATE_VERSION,
    get: () => S,
    get currentUser() { return S.user; },

    clearActiveUserState() {
      S = attachComputedProps(defaults());
      store._xpActionLocks = {};
      EK._webEverHydratedFromCloud = false;
      EK._pendingPreHydratePush = false;
      try {
        localStorage.removeItem(KEY);
        localStorage.removeItem(ACTIVE_UID_KEY);
      } catch (e) {}
      store.emit('change');
      store.emit('mountain', null);
      store.emit('questionAttempts', {});
      store.emit('quests', {});
      return S;
    },

    computeProgressDigest() {
      return computeProgressDigest(S);
    },

    getProgressDigestFor: computeProgressDigest,

    mergeHelpers: {
      stateStorageKeyFor,
      isStateOwnedByUser,
      mergeXpHistory,
      mergeDailyCounters,
      mergeQuestionAttempts,
      mergeClaimedQuests,
      applyCompletedPostsToExpedition,
      mergeExpeditionProgress,
      countExpeditionChapterSteps,
      computeProgressDigest,
    },

    save(skipCloud) {
      if (EK._sessionFrozen) return;
      const curUid = String((S && S.user && S.user.id) || '').trim();
      const activeSessUid = getActiveSessionUidFromStorage();
      if (curUid && activeSessUid && curUid !== activeSessUid) {
        console.warn('[EkoPuncak State] Menahan save(): user.id tidak cocok dengan sesi aktif.', { curUid, activeSessUid });
        EK._sessionFrozen = true;
        return;
      }
      S.stateVersion = STATE_VERSION;
      S.v = 3;
      syncMirroredUserFields(S.user);
      try {
        if (curUid) {
          localStorage.setItem(stateStorageKeyFor(curUid), JSON.stringify(S));
        }
        localStorage.setItem(VERSION_KEY, STATE_VERSION);
        /* Hapus key legacy bersama agar dua akun tidak pernah berbagi satu slot state */
        localStorage.removeItem(KEY);
      } catch (e) {}
      applyDomPrefs();
      if (!skipCloud && curUid && EK.db && EK.db.sync && typeof EK.db.sync.schedule === 'function') {
        if (EK.authGuard && EK.authGuard.initialized && !EK.authGuard.cloudProfileHydrated) {
          /* Tahan push otomatis sebelum pull cloud pertama selesai agar snapshot lokal lama tidak menimpa cloud */
          EK._pendingPreHydratePush = true;
        } else {
          EK.db.sync.schedule(S);
        }
      }
      store.emit('change');
    },

    on(evt, fn) {
      (listeners[evt] = listeners[evt] || new Set()).add(fn);
      return () => listeners[evt].delete(fn);
    },

    emit(evt, data) {
      (listeners[evt] || []).forEach((fn) => {
        try { fn(data); } catch (e) { console.error(e); }
      });
    },

    /** Reset penuh seluruh progres belajar ke 0 tanpa menghapus akun */
    async resetProgressToZero() {
      const keptUser = {
        id: S.user.id,
        name: S.user.name,
        email: S.user.email,
        username: S.user.username,
        school: S.user.school,
        kelas: S.user.kelas,
        avatarInitials: S.user.avatarInitials,
        avatarType: S.user.avatarType,
        avatarImage: S.user.avatarImage,
        avatarEmoji: S.user.avatarEmoji,
        avatarColor: S.user.avatarColor,
        avatarConfig: S.user.avatarConfig,
        motto: S.user.motto,
        dailyTarget: S.user.dailyTarget,
        passingTarget: S.user.passingTarget,
      };
      const keptPrefs = { ...S.prefs };
      delete keptPrefs.qbAttempts;
      S = attachComputedProps(defaults(keptUser));
      S.prefs = keptPrefs;
      store.save(true);
      if (EK.db && EK.db.questionBank && S.user.id) {
        await EK.db.questionBank.clearUserAttempts(S.user.id);
      }
      await store.syncCloudNow();
      store.emit('mountainReset', 'all');
      store.emit('questionAttempts', {});
      store.emit('subchapterResults', {});
      store.notifyProgressChanged('reset_zero');
      return S;
    },

    reset() {
      return store.resetProgressToZero();
    },

    /** Inisialisasi state bersih dari 0 untuk akun baru yang mendaftar */
    initFreshAccount(userObj = {}, opts = {}) {
      S = attachComputedProps(defaults(userObj));
      if (userObj && userObj.onboarding) {
        S.prefs.onboarding = userObj.onboarding;
      }
      store.save(true);
      if (!opts.skipCloudPush && EK.db && EK.db.sync && typeof EK.db.sync.pushNow === 'function' && S.user.id) {
        EK.db.sync.pushNow(S, { allowBeforeHydrate: true, force: true }).catch(() => {});
      }
      return S;
    },

    // Active Chapter Context (untuk AI Tutor & Study Room)
    setTutorContext(chapterId, videoRole = 'primary') {
      if (!chapterId) return;
      S.activeChapterId = chapterId;
      S.activeVideoRole = videoRole || 'primary';
      EK.activeChapterContext = store.getTutorContext();
      store.save(true);
      store.emit('tutorContext', EK.activeChapterContext);
    },

    getTutorContext() {
      const chId = S.activeChapterId || defaultChapterForGrade(S.grade);
      const vidMeta = (EK.data && EK.data.getVideoByChapterId && EK.data.getVideoByChapterId(chId)) || null;
      const chObj = ((EK.data && EK.data.chapters) || []).find((c) => c.id === chId) || null;
      const src = vidMeta || chObj || {};
      const role = S.activeVideoRole || 'primary';
      return {
        id: chId,
        chapter_order: src.chapter_order || 1,
        pos_label: src.pos_label || `Pos ${src.chapter_order || 1}`,
        phase: src.phase || 'Fase E',
        grade_level: src.grade_level || src.kelas || 10,
        chapter_number: src.chapter_number || src.no || 1,
        title: src.title || 'Bab 1: Konsep Dasar Ilmu Ekonomi',
        subtopics: Array.isArray(src.subtopics) ? src.subtopics : (chObj && chObj.tags) || [],
        subtopics_text: src.subtopics_text || (Array.isArray(src.subtopics) ? src.subtopics.join(', ') : ''),
        active_video_role: role,
        active_video_title: role === 'secondary' ? src.secondary_video_title : src.primary_video_title,
        active_video_channel: role === 'secondary' ? src.secondary_video_channel : src.primary_video_channel,
        active_video_duration: role === 'secondary' ? src.secondary_video_duration : src.primary_video_duration,
        active_youtube_id: role === 'secondary' ? src.secondary_youtube_id : src.primary_youtube_id,
        primary_video_title: src.primary_video_title,
        primary_video_channel: src.primary_video_channel,
        primary_video_duration: src.primary_video_duration,
        primary_youtube_id: src.primary_youtube_id,
        secondary_video_title: src.secondary_video_title,
        secondary_video_channel: src.secondary_video_channel,
        secondary_video_duration: src.secondary_video_duration,
        secondary_youtube_id: src.secondary_youtube_id,
      };
    },

    // Profile & Preferences (Settings + Auth)
    updateProfile(patch = {}) {
      if (!patch || typeof patch !== 'object') return S.user;
      const normSchool = (raw) => {
        const helper = EK.profileOnboarding || (EK.utils && EK.utils.profileOnboarding);
        return helper && typeof helper.normalizeSchoolName === 'function'
          ? helper.normalizeSchoolName(raw)
          : String(raw || '').replace(/\s+/g, ' ').trim();
      };
      if (patch.name != null) S.user.name = String(patch.name).trim() || S.user.name;
      if (patch.school != null) {
        const ns = normSchool(patch.school);
        if (ns) S.user.school = ns;
      }
      if (patch.email != null) S.user.email = String(patch.email).trim() || S.user.email;
      if (patch.username != null) S.user.username = String(patch.username).trim() || S.user.username;
      if (patch.motto != null) S.user.motto = String(patch.motto).trim();
      if (patch.avatarInitials != null) {
        S.user.avatarInitials = String(patch.avatarInitials).trim().toUpperCase().slice(0, 3) || u.initials(S.user.name) || 'PB';
      }
      if (patch.avatarType != null) S.user.avatarType = patch.avatarType;
      if (patch.avatarImage !== undefined || patch.avatar_image !== undefined || patch.avatarUrl !== undefined || patch.avatar_url !== undefined) {
        const img =
          patch.avatarUrl !== undefined ? patch.avatarUrl
            : patch.avatar_url !== undefined ? patch.avatar_url
              : patch.avatarImage !== undefined ? patch.avatarImage : patch.avatar_image;
        S.user.avatarUrl = img || '';
        S.user.avatar_url = img || '';
        S.user.avatarImage = img || '';
        S.user.avatar_image = img || '';
      }
      if (patch.role === 'teacher' || patch.role === 'student') S.user.role = patch.role;
      if (patch.nuptk !== undefined) S.user.nuptk = String(patch.nuptk || '').replace(/\D/g, '').slice(0, 16);
      if (patch.nip !== undefined) S.user.nip = String(patch.nip || '').trim();
      if (patch.schoolName !== undefined || patch.school_name !== undefined) {
        const sn = normSchool(patch.schoolName ?? patch.school_name ?? '');
        if (sn) {
          S.user.schoolName = sn;
          S.user.school = sn;
        }
      }
      if (patch.profileCompleted !== undefined || patch.profile_completed !== undefined) {
        S.user.profileCompleted = Boolean(patch.profileCompleted ?? patch.profile_completed);
      }
      if (patch.subjectFocus !== undefined || patch.subject_focus !== undefined) {
        S.user.subjectFocus = String(patch.subjectFocus ?? patch.subject_focus ?? 'Ekonomi SMA').trim();
      }
      if (patch.teacherAvatarBg !== undefined || patch.teacher_avatar_bg !== undefined) {
        const bg = (patch.teacherAvatarBg ?? patch.teacher_avatar_bg) === 'red' ? 'red' : 'blue';
        S.user.teacherAvatarBg = bg;
        S.user.teacher_avatar_bg = bg;
      }
      if (patch.verificationStatus !== undefined || patch.verification_status !== undefined) {
        const vs = (patch.verificationStatus ?? patch.verification_status) === 'verified' ? 'verified' : 'pending';
        S.user.verificationStatus = vs;
        S.user.verification_status = vs;
      }
      if (patch.verificationMethod !== undefined || patch.verification_method !== undefined) {
        const vm = patch.verificationMethod ?? patch.verification_method ?? null;
        S.user.verificationMethod = vm;
        S.user.verification_method = vm;
      }
      if (patch.teacherAsnType !== undefined || patch.teacher_asn_type !== undefined) {
        const at = patch.teacherAsnType ?? patch.teacher_asn_type ?? null;
        S.user.teacherAsnType = at;
        S.user.teacher_asn_type = at;
      }
      if (patch.avatarEmoji != null) S.user.avatarEmoji = patch.avatarEmoji;
      if (patch.avatarColor != null) S.user.avatarColor = patch.avatarColor;
      if (patch.avatarConfig && typeof patch.avatarConfig === 'object') {
        try {
          S.user.avatarConfig = JSON.parse(JSON.stringify(patch.avatarConfig));
        } catch (e) {
          S.user.avatarConfig = { ...patch.avatarConfig };
        }
      }

      if (patch.kelas != null || patch.grade != null) {
        const g = parseValidGrade(patch.kelas ?? patch.grade);
        if (g) {
          S.user.kelas = g;
          S.grade = g;
          S.activeChapterId = defaultChapterForGrade(g);
        }
      }
      if (patch.dailyTarget != null) S.user.dailyTarget = Number(patch.dailyTarget) || 200;
      if (patch.passingTarget != null) S.user.passingTarget = Math.max(50, Math.min(100, Number(patch.passingTarget) || 80));
      syncMirroredUserFields(S.user);

      if (EK.db) {
        if (typeof EK.db.updateLocalProfile === 'function' && S.user.email) {
          EK.db.updateLocalProfile(S.user.email, {
            fullName: S.user.name,
            school: S.user.school,
            grade: S.user.kelas,
            initials: S.user.avatarInitials,
            avatarType: S.user.avatarType,
            avatarImage: S.user.avatarImage,
            avatarEmoji: S.user.avatarEmoji,
            avatarColor: S.user.avatarColor,
            avatarConfig: S.user.avatarConfig,
            dailyTarget: S.user.dailyTarget,
          });
        }
        if (typeof EK.db.getSession === 'function') {
          const sess = EK.db.getSession();
          if (sess && sess.user) {
            sess.user = {
              ...sess.user,
              name: S.user.name,
              school: S.user.school,
              email: S.user.email,
              username: S.user.username,
              grade: S.user.kelas,
              kelas: S.user.kelas,
              avatarInitials: S.user.avatarInitials,
              avatarType: S.user.avatarType,
              avatarUrl: S.user.avatarUrl || S.user.avatarImage || '',
              avatar_url: S.user.avatarUrl || S.user.avatarImage || '',
              avatarImage: S.user.avatarImage,
              avatar_image: S.user.avatarImage,
              avatarEmoji: S.user.avatarEmoji,
              avatarColor: S.user.avatarColor,
              avatarConfig: S.user.avatarConfig,
              role: S.user.role || 'student',
              nuptk: S.user.nuptk || '',
              nip: S.user.nip || '',
              schoolName: S.user.schoolName || S.user.school || '',
              profileCompleted: Boolean(S.user.profileCompleted),
              profile_completed: Boolean(S.user.profileCompleted),
              subjectFocus: S.user.subjectFocus || 'Ekonomi SMA',
              teacherAvatarBg: S.user.teacherAvatarBg || 'blue',
              teacher_avatar_bg: S.user.teacherAvatarBg || 'blue',
              motto: S.user.motto,
              dailyTarget: S.user.dailyTarget,
              passingTarget: S.user.passingTarget,
              xp: S.user.xp,
              streak: S.user.streak,
            };
            EK.db.saveSession(sess);
          }
        }
      }
      store.save();
      store.emit('profile', S.user);
      return S.user;
    },

    updatePrefs(patch = {}) {
      S.prefs = {
        ...S.prefs,
        ...patch,
        notifications: { ...(S.prefs.notifications || {}), ...(patch.notifications || {}) },
        accessibility: { ...(S.prefs.accessibility || {}), ...(patch.accessibility || {}) },
        privacy: { ...(S.prefs.privacy || {}), ...(patch.privacy || {}) },
      };
      applyDomPrefs();
      store.save();
      if (EK.db && EK.db.feedback && typeof EK.db.feedback.updateProfilePreferences === 'function' && S.user.id) {
        EK.db.feedback.updateProfilePreferences(S.user.id, buildSyncPreferencesPayload(S.prefs)).catch(() => {});
      }
      store.emit('prefs', S.prefs);
      return S.prefs;
    },

    setThemeMode(mode) {
      const resolved = writeCanonicalTheme(mode);
      store.updatePrefs({ theme_mode: resolved });
      if (EK.db && EK.db.sync && typeof EK.db.sync.pushNow === 'function' && S.user && S.user.id) {
        EK.db.sync.pushNow(S).catch(() => {});
      }
      store.emit('theme', { mode: resolved, resolved });
      return { mode: resolved, resolved };
    },

    getThemeMode() {
      const canonical = readCanonicalThemeState(S && S.user && S.user.id);
      const resolved = canonical.explicit
        ? canonical.theme
        : (normalizeThemeValue(S && S.prefs && S.prefs.theme_mode) || 'light');
      return { mode: resolved, resolved };
    },

    setLanguage(code) {
      const resolved = writeCanonicalLang(code);
      const meta = EK.i18n && typeof EK.i18n.applyLanguage === 'function'
        ? EK.i18n.applyLanguage(resolved, { persist: true })
        : { code: resolved, name: resolved };
      store.updatePrefs({ language: meta.code, language_code: meta.code });
      if (EK.db && EK.db.sync && typeof EK.db.sync.pushNow === 'function' && S.user && S.user.id) {
        EK.db.sync.pushNow(S).catch(() => {});
      }
      store.emit('language', meta);
      return meta;
    },

    getAccountThemeKey(userId = S && S.user && S.user.id) {
      return getAccountThemeKey(userId);
    },

    getAccountLangKey(userId = S && S.user && S.user.id) {
      return getAccountLangKey(userId);
    },

    updateNotifications(patch = {}) {
      return store.updatePrefs({ notifications: { ...(S.prefs.notifications || {}), ...patch } });
    },

    updateAccessibility(patch = {}) {
      const out = store.updatePrefs({ accessibility: { ...(S.prefs.accessibility || {}), ...patch } });
      store.emit('accessibility', out.accessibility);
      return out.accessibility;
    },

    updatePrivacy(patch = {}) {
      return store.updatePrefs({ privacy: { ...(S.prefs.privacy || {}), ...patch } });
    },

    clearOfflineCache() {
      try {
        localStorage.removeItem('ekopuncak_hots_cache_v1');
        localStorage.removeItem('ekopuncak_offline_pdfs_v1');
      } catch (e) {}
      if (EK.data && EK.data.hotsBank && typeof EK.data.hotsBank.clearLocalCache === 'function') {
        EK.data.hotsBank.clearLocalCache();
      }
      store.emit('offlineCacheCleared');
      return { ok: true };
    },

    syncVerifiedEmail(verifiedEmail, targetUserId = '') {
      const cleanEmail = String(verifiedEmail || '').trim().toLowerCase();
      if (!cleanEmail) return false;
      if (targetUserId && S.user && S.user.id && S.user.id !== targetUserId) return false;
      if (String((S.user && S.user.email) || '').trim().toLowerCase() === cleanEmail) return false;
      S.user.email = cleanEmail;
      store.save(true);
      store.emit('profile', S.user);
      return true;
    },

    async submitFeedback({ category = 'feature', rating = 5, message = '', currentView = '' } = {}) {
      const isDesktop = Boolean(
        (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && window.EKOPUNCAK_DESKTOP.isDesktop) ||
        (typeof window !== 'undefined' && window.location && window.location.protocol === 'app:')
      );
      const activeView = currentView || (typeof location !== 'undefined' ? String(location.hash || '').replace(/^#/, '') : '') || 'settings';
      const payload = {
        category,
        rating,
        message,
        platform: isDesktop ? 'desktop' : 'web',
        appVersion: '1.5.9',
        currentView: activeView,
      };
      if (EK.db && EK.db.feedback && typeof EK.db.feedback.submit === 'function') {
        return EK.db.feedback.submit(payload);
      }
      return { ok: false, code: 'UNAVAILABLE', error: 'Layanan masukan belum siap.' };
    },

    hydrateFromSession(rawSessionOrUser) {
      const sessionUser =
        rawSessionOrUser && rawSessionOrUser.user && typeof rawSessionOrUser.user === 'object' && !rawSessionOrUser.id
          ? rawSessionOrUser.user
          : rawSessionOrUser;
      if (!sessionUser || isLegacyDemoUser(sessionUser)) return;
      const incomingId = sessionUser.id || '';
      if (incomingId && incomingId !== S.user.id) {
        const snap = loadUserSnapshot(incomingId);
        S = snap || attachComputedProps(defaults(sessionUser));
        store._xpActionLocks = {};
        EK._webEverHydratedFromCloud = false;
      }
      S.user.id = incomingId || S.user.id;
      S.user.name = sessionUser.name || S.user.name;
      S.user.email = sessionUser.email || S.user.email;
      S.user.username = sessionUser.username || S.user.username;
      S.user.school = sessionUser.school || S.user.school;
      if (sessionUser.profileCompleted !== undefined || sessionUser.profile_completed !== undefined) {
        S.user.profileCompleted = Boolean(sessionUser.profileCompleted ?? sessionUser.profile_completed);
      }
      const g = parseValidGrade(sessionUser.kelas ?? sessionUser.grade) || parseValidGrade(S.user.kelas ?? S.grade) || 11;
      S.user.kelas = g;
      S.grade = g;
      S.activeChapterId = defaultChapterForGrade(g);
      S.user.avatarInitials = sessionUser.avatarInitials || S.user.avatarInitials || u.initials(S.user.name) || 'PB';
      if (sessionUser.avatarType) S.user.avatarType = sessionUser.avatarType;
      const incomingSessPhoto = sessionUser.avatarUrl || sessionUser.avatar_url || sessionUser.avatarImage || sessionUser.avatar_image || '';
      if (incomingSessPhoto) {
        S.user.avatarUrl = incomingSessPhoto;
        S.user.avatar_url = incomingSessPhoto;
        S.user.avatarImage = incomingSessPhoto;
        S.user.avatar_image = incomingSessPhoto;
      }
      if (sessionUser.avatarEmoji) S.user.avatarEmoji = sessionUser.avatarEmoji;
      if (sessionUser.avatarColor) S.user.avatarColor = sessionUser.avatarColor;
      if (sessionUser.avatarConfig) S.user.avatarConfig = sessionUser.avatarConfig;
      if (sessionUser.role === 'teacher' || sessionUser.role === 'student') S.user.role = sessionUser.role;
      if (sessionUser.nuptk) S.user.nuptk = sessionUser.nuptk;
      if (sessionUser.nip !== undefined) S.user.nip = sessionUser.nip;
      if (sessionUser.schoolName || sessionUser.school_name) {
        S.user.schoolName = sessionUser.schoolName || sessionUser.school_name;
      }
      if (sessionUser.subjectFocus || sessionUser.subject_focus) {
        S.user.subjectFocus = sessionUser.subjectFocus || sessionUser.subject_focus;
      }
      if (sessionUser.teacherAvatarBg || sessionUser.teacher_avatar_bg) {
        const bg = (sessionUser.teacherAvatarBg || sessionUser.teacher_avatar_bg) === 'red' ? 'red' : 'blue';
        S.user.teacherAvatarBg = bg;
        S.user.teacher_avatar_bg = bg;
      }
      if (sessionUser.verificationStatus || sessionUser.verification_status) {
        const vs = (sessionUser.verificationStatus || sessionUser.verification_status) === 'verified' ? 'verified' : 'pending';
        S.user.verificationStatus = vs;
        S.user.verification_status = vs;
      }
      if (sessionUser.verificationMethod !== undefined || sessionUser.verification_method !== undefined) {
        const vm = sessionUser.verificationMethod ?? sessionUser.verification_method ?? null;
        S.user.verificationMethod = vm;
        S.user.verification_method = vm;
      }
      if (sessionUser.teacherAsnType !== undefined || sessionUser.teacher_asn_type !== undefined) {
        const at = sessionUser.teacherAsnType ?? sessionUser.teacher_asn_type ?? null;
        S.user.teacherAsnType = at;
        S.user.teacher_asn_type = at;
      }
      if (sessionUser.motto) S.user.motto = sessionUser.motto;
      if (sessionUser.dailyTarget) S.user.dailyTarget = Number(sessionUser.dailyTarget);
      if (sessionUser.passingTarget) S.user.passingTarget = Number(sessionUser.passingTarget);
      const canonicalTheme = readCanonicalThemeState(S.user.id);
      const canonicalLang = readCanonicalLangState(S.user.id);
      if (sessionUser.prefs && typeof sessionUser.prefs === 'object') {
        S.prefs = { ...S.prefs, ...sessionUser.prefs };
      }
      // Pertahankan ekopuncak_theme lokal agar hydrate sesi tidak pernah menimpa pilihan tema terakhir
      if (canonicalTheme.explicit) {
        S.prefs.theme_mode = canonicalTheme.theme;
      } else {
        S.prefs.theme_mode = normalizeThemeValue(S.prefs.theme_mode) || 'light';
      }
      // Pertahankan ekopuncak_lang lokal agar hydrate sesi tidak menimpa pilihan bahasa terakhir
      if (canonicalLang.explicit) {
        S.prefs.language = canonicalLang.code;
        S.prefs.language_code = canonicalLang.code;
      } else {
        const fallbackLang = normalizeLangValue(S.prefs.language || S.prefs.language_code) || 'id';
        S.prefs.language = fallbackLang;
        S.prefs.language_code = fallbackLang;
      }
      syncMirroredUserFields(S.user);
      store.save(true);
    },

    hydrateFromCloud(pulled) {
      if (EK._sessionFrozen || !pulled || (!pulled.profile && !pulled.userSyncState)) return { changed: false };
      const p = pulled.profile || {};
      const uss = pulled.userSyncState && typeof pulled.userSyncState === 'object' ? pulled.userSyncState : null;
      const incomingUid = String(p.id || (uss && uss.user_id) || '').trim();
      const activeSessUid = getActiveSessionUidFromStorage();
      const expectedUid = String((S && S.user && S.user.id) || activeSessUid || '').trim();
      if (!expectedUid || (incomingUid && incomingUid !== expectedUid)) return { changed: false };
      if (p.id && String(p.id) !== expectedUid) return { changed: false };
      if (uss && uss.user_id && String(uss.user_id) !== expectedUid) return { changed: false };
      if (isLegacyDemoUser({ id: incomingUid, email: p.email || (uss && uss.email) })) return { changed: false };
      if (!S.user.id) S.user.id = expectedUid;

      const beforeDigest = computeProgressDigest(S);

      const cloudPrefsJson = (p.prefs_json && typeof p.prefs_json === 'object') ? { ...p.prefs_json } : {};
      const cloudPrefsCol = (p.preferences && typeof p.preferences === 'object') ? { ...p.preferences } : {};
      const ussPrefs = (uss && uss.preferences && typeof uss.preferences === 'object') ? { ...uss.preferences } : {};
      const cloudPrefs = {
        ...cloudPrefsJson,
        ...cloudPrefsCol,
        ...ussPrefs,
        notifications: { ...(cloudPrefsJson.notifications || {}), ...(cloudPrefsCol.notifications || {}), ...(ussPrefs.notifications || {}) },
        accessibility: { ...(cloudPrefsJson.accessibility || {}), ...(cloudPrefsCol.accessibility || {}), ...(ussPrefs.accessibility || {}) },
        privacy: { ...(cloudPrefsJson.privacy || {}), ...(cloudPrefsCol.privacy || {}), ...(ussPrefs.privacy || {}) },
      };
      const avMeta = cloudPrefs.avatar || p.avatar_meta || {};
      const cloudQbFromPrefs = cloudPrefs.qbAttempts && typeof cloudPrefs.qbAttempts === 'object' ? cloudPrefs.qbAttempts : {};
      const cloudQbResFromPrefs = cloudPrefs.qbResults && typeof cloudPrefs.qbResults === 'object' ? cloudPrefs.qbResults : {};
      const cloudLib = cloudPrefs.learningLib && typeof cloudPrefs.learningLib === 'object' ? cloudPrefs.learningLib : null;
      const cloudCanonicalFromPrefs = cloudPrefs.canonicalSync && typeof cloudPrefs.canonicalSync === 'object' ? cloudPrefs.canonicalSync : null;
      const cloudCanonicalFromUss = uss && uss.study_state && uss.study_state.canonicalSync && typeof uss.study_state.canonicalSync === 'object' ? uss.study_state.canonicalSync : null;
      const cloudActiveDates = Array.isArray(cloudPrefs.activeDates) ? cloudPrefs.activeDates : [];
      const cloudCounters = cloudPrefs.counters && typeof cloudPrefs.counters === 'object' ? cloudPrefs.counters : null;
      const upRow = pulled.userProgress && typeof pulled.userProgress === 'object' ? pulled.userProgress : null;
      delete cloudPrefs.avatar;
      delete cloudPrefs.qbAttempts;
      delete cloudPrefs.qbResults;
      delete cloudPrefs.learningLib;
      delete cloudPrefs.canonicalSync;
      delete cloudPrefs.lastActiveDate;
      delete cloudPrefs.activeDates;
      delete cloudPrefs.counters;
      delete cloudPrefs.unifiedSnapshot;

      if (cloudLib) {
        if (Array.isArray(cloudLib.videoBookmarks)) {
          S.videoBookmarks = Array.from(new Set([...(S.videoBookmarks || []), ...cloudLib.videoBookmarks]));
        }
        if (cloudLib.videoNotes && typeof cloudLib.videoNotes === 'object') {
          S.videoNotes = { ...(S.videoNotes || {}), ...cloudLib.videoNotes };
        }
        if (Array.isArray(cloudLib.pdfsRead)) {
          S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...cloudLib.pdfsRead]));
        }
        if (cloudLib.claimedQuests && typeof cloudLib.claimedQuests === 'object') {
          S.claimedQuests = { ...(S.claimedQuests || {}), ...cloudLib.claimedQuests };
        }
        if (cloudLib.challenges && typeof cloudLib.challenges === 'object') {
          S.challenges = S.challenges || { speedrunBest: { 10: 0, 11: 0, 12: 0 }, suddenDeathBest: { 10: 0, 11: 0, 12: 0 }, bossCleared: {} };
          [10, 11, 12].forEach((g) => {
            S.challenges.speedrunBest[g] = Math.max(Number(S.challenges.speedrunBest[g]) || 0, Number(cloudLib.challenges.speedrunBest && cloudLib.challenges.speedrunBest[g]) || 0);
            S.challenges.suddenDeathBest[g] = Math.max(Number(S.challenges.suddenDeathBest[g]) || 0, Number(cloudLib.challenges.suddenDeathBest && cloudLib.challenges.suddenDeathBest[g]) || 0);
          });
          S.challenges.bossCleared = { ...(S.challenges.bossCleared || {}), ...(cloudLib.challenges.bossCleared || {}) };
        }
        if (Array.isArray(cloudLib.badges)) {
          S.badges = Array.from(new Set([...(S.badges || []), ...cloudLib.badges]));
        }
        if (cloudLib.mountainExpeditionProgress && typeof cloudLib.mountainExpeditionProgress === 'object') {
          S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, cloudLib.mountainExpeditionProgress);
        }
        if (Array.isArray(cloudLib.seenQuestionIds) && cloudLib.seenQuestionIds.length) {
          S.seenQuestionIds = Array.from(new Set([...(S.seenQuestionIds || []), ...cloudLib.seenQuestionIds])).slice(-800);
        }
      }

      /* Merge fields dari tabel terpadu `user_sync_state` */
      if (uss) {
        if (uss.study_state && typeof uss.study_state === 'object') {
          if (Array.isArray(uss.study_state.videoBookmarks)) {
            S.videoBookmarks = Array.from(new Set([...(S.videoBookmarks || []), ...uss.study_state.videoBookmarks]));
          }
          if (uss.study_state.videoNotes && typeof uss.study_state.videoNotes === 'object') {
            S.videoNotes = { ...(S.videoNotes || {}), ...uss.study_state.videoNotes };
          }
          if (uss.study_state.mountainExpeditionProgress && typeof uss.study_state.mountainExpeditionProgress === 'object') {
            S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, uss.study_state.mountainExpeditionProgress);
          }
          if (Array.isArray(uss.study_state.seenQuestionIds) && uss.study_state.seenQuestionIds.length) {
            S.seenQuestionIds = Array.from(new Set([...(S.seenQuestionIds || []), ...uss.study_state.seenQuestionIds])).slice(-800);
          }
        }
        if (uss.mountain_expedition_progress && typeof uss.mountain_expedition_progress === 'object') {
          S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, uss.mountain_expedition_progress);
        }
        if (Array.isArray(uss.seen_question_ids) && uss.seen_question_ids.length) {
          S.seenQuestionIds = Array.from(new Set([...(S.seenQuestionIds || []), ...uss.seen_question_ids])).slice(-800);
        }
        if (Array.isArray(uss.completed_videos)) {
          S.videosWatched = Array.from(new Set([...(S.videosWatched || []), ...uss.completed_videos]));
        }
        if (Array.isArray(uss.completed_pdfs)) {
          S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...uss.completed_pdfs]));
        }
        if (Array.isArray(uss.read_pdf_ids)) {
          S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...uss.read_pdf_ids]));
        }
        if (uss.study_state && Array.isArray(uss.study_state.read_pdf_ids)) {
          S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...uss.study_state.read_pdf_ids]));
        }
        if (Array.isArray(uss.unlocked_badges)) {
          S.badges = Array.from(new Set([...(S.badges || []), ...uss.unlocked_badges]));
        }
        if (uss.chapter_quiz_scores && typeof uss.chapter_quiz_scores === 'object') {
          S.chapters = { ...(S.chapters || {}), ...uss.chapter_quiz_scores };
        }
        if (uss.daily_missions && typeof uss.daily_missions === 'object') {
          if (uss.daily_missions.claimedQuests && typeof uss.daily_missions.claimedQuests === 'object') {
            S.claimedQuests = { ...(S.claimedQuests || {}), ...uss.daily_missions.claimedQuests };
          }
          if (uss.daily_missions.challenges && typeof uss.daily_missions.challenges === 'object') {
            S.challenges = S.challenges || { speedrunBest: { 10: 0, 11: 0, 12: 0 }, suddenDeathBest: { 10: 0, 11: 0, 12: 0 }, bossCleared: {} };
            [10, 11, 12].forEach((g) => {
              S.challenges.speedrunBest[g] = Math.max(Number(S.challenges.speedrunBest[g]) || 0, Number(uss.daily_missions.challenges.speedrunBest && uss.daily_missions.challenges.speedrunBest[g]) || 0);
              S.challenges.suddenDeathBest[g] = Math.max(Number(S.challenges.suddenDeathBest[g]) || 0, Number(uss.daily_missions.challenges.suddenDeathBest && uss.daily_missions.challenges.suddenDeathBest[g]) || 0);
            });
            S.challenges.bossCleared = { ...(S.challenges.bossCleared || {}), ...(uss.daily_missions.challenges.bossCleared || {}) };
          }
        }
        const ussPos = uss.completed_pos || uss.mountain_state;
        if (ussPos && typeof ussPos === 'object') {
          Object.entries(ussPos).forEach(([tid, m]) => {
            if (!m || !S.mountain[tid]) return;
            const cur = S.mountain[tid];
            cur.pos = Math.max(cur.pos || 0, Number(m.pos ?? m.current_pos) || 0);
            cur.attempts = Math.max(cur.attempts || 0, Number(m.attempts) || 0);
            cur.summits = Math.max(cur.summits || 0, Number(m.summits) || 0);
            if (m.best && (!cur.best || Number(m.best) < cur.best)) cur.best = Number(m.best);
          });
        }
      }

      S.user.name = p.full_name || (uss && uss.full_name) || S.user.name;
      S.user.school = p.school_name || p.school || (uss && uss.school) || S.user.school;
      S.user.schoolName = p.school_name || p.school || S.user.schoolName || S.user.school;
      if (typeof p.profile_completed === 'boolean') {
        S.user.profileCompleted = p.profile_completed;
      }
      const tMeta = cloudPrefsJson.teacherMeta && typeof cloudPrefsJson.teacherMeta === 'object' ? cloudPrefsJson.teacherMeta : {};
      if (p.role === 'teacher' || tMeta.role === 'teacher') S.user.role = 'teacher';
      else if (p.role === 'student' && S.user.role !== 'teacher') S.user.role = 'student';
      if (p.nuptk || tMeta.nuptk) S.user.nuptk = p.nuptk || tMeta.nuptk;
      if (p.nip || tMeta.nip) S.user.nip = p.nip || tMeta.nip;
      if (p.subject_focus || tMeta.subjectFocus) S.user.subjectFocus = p.subject_focus || tMeta.subjectFocus;
      if (p.teacher_avatar_bg || tMeta.teacherAvatarBg) {
        const bg = (p.teacher_avatar_bg || tMeta.teacherAvatarBg) === 'red' ? 'red' : 'blue';
        S.user.teacherAvatarBg = bg;
        S.user.teacher_avatar_bg = bg;
      }
      const cloudVerStatus = p.verification_status || tMeta.verificationStatus;
      if (cloudVerStatus === 'verified' || cloudVerStatus === 'pending') {
        S.user.verificationStatus = cloudVerStatus;
        S.user.verification_status = cloudVerStatus;
      }
      if (p.verification_method !== undefined || tMeta.verificationMethod !== undefined) {
        const vm = p.verification_method ?? tMeta.verificationMethod ?? null;
        S.user.verificationMethod = vm;
        S.user.verification_method = vm;
      }
      if (p.teacher_asn_type !== undefined || tMeta.teacherAsnType !== undefined) {
        const at = p.teacher_asn_type ?? tMeta.teacherAsnType ?? null;
        S.user.teacherAsnType = at;
        S.user.teacher_asn_type = at;
      }
      const prevGrade = parseValidGrade(S.user.kelas ?? S.grade) || 11;
      const syncedGrade =
        parseValidGrade(p.grade ?? p.grade_level) ||
        parseValidGrade(uss && (uss.grade ?? uss.grade_level)) ||
        prevGrade;
      const gradeChangedByCloud = syncedGrade !== prevGrade;
      S.user.kelas = syncedGrade;
      S.grade = syncedGrade;
      if (gradeChangedByCloud || !S.activeChapterId) {
        S.activeChapterId = defaultChapterForGrade(syncedGrade);
      }
      S.user.avatarInitials = p.avatar_initials || avMeta.avatarInitials || (uss && uss.avatar_config && uss.avatar_config.avatarInitials) || S.user.avatarInitials;
      const incomingAvCfg = (uss && uss.avatar_config && Object.keys(uss.avatar_config).length)
        ? uss.avatar_config
        : (p.avatar_config && Object.keys(p.avatar_config).length)
          ? p.avatar_config
          : avMeta.avatarConfig;
      const resolvedCloudPhoto =
        (uss && uss.avatar_url) ||
        p.avatar_url ||
        p.avatar_image ||
        avMeta.avatarUrl ||
        avMeta.avatarImage ||
        (incomingAvCfg && incomingAvCfg.uploadDataUrl) ||
        '';
      const resolvedType = (incomingAvCfg && (incomingAvCfg.type || incomingAvCfg.avatarType)) || avMeta.avatarType || (resolvedCloudPhoto ? 'upload' : '');
      if (resolvedType) S.user.avatarType = resolvedType;
      if (resolvedCloudPhoto) {
        S.user.avatarUrl = resolvedCloudPhoto;
        S.user.avatar_url = resolvedCloudPhoto;
        S.user.avatarImage = resolvedCloudPhoto;
        S.user.avatar_image = resolvedCloudPhoto;
      }
      if (avMeta.avatarEmoji) S.user.avatarEmoji = avMeta.avatarEmoji;
      if (avMeta.avatarColor || (incomingAvCfg && incomingAvCfg.avatarColor)) {
        S.user.avatarColor = avMeta.avatarColor || incomingAvCfg.avatarColor;
      }
      if (incomingAvCfg) {
        const unionUnlocked = Array.from(new Set([
          ...(Array.isArray(S.user.avatarConfig && S.user.avatarConfig.unlocked_cosmetics) ? S.user.avatarConfig.unlocked_cosmetics : []),
          ...(Array.isArray(p.avatar_config && p.avatar_config.unlocked_cosmetics) ? p.avatar_config.unlocked_cosmetics : []),
          ...(Array.isArray(uss && uss.avatar_config && uss.avatar_config.unlocked_cosmetics) ? uss.avatar_config.unlocked_cosmetics : []),
          ...(Array.isArray(incomingAvCfg.unlocked_cosmetics) ? incomingAvCfg.unlocked_cosmetics : []),
        ]));
        S.user.avatarConfig = {
          ...(S.user.avatarConfig || {}),
          ...(p.avatar_config && typeof p.avatar_config === 'object' ? p.avatar_config : {}),
          ...incomingAvCfg,
          unlocked_cosmetics: unionUnlocked,
          uploadDataUrl: resolvedCloudPhoto || incomingAvCfg.uploadDataUrl || (S.user.avatarConfig && S.user.avatarConfig.uploadDataUrl) || '',
        };
      }
      if (p.motto) S.user.motto = p.motto;
      const cloudDailyTarget =
        Number(p.daily_target) ||
        Number(cloudPrefs.daily_xp_target) ||
        Number(cloudPrefs.daily_target) ||
        Number(cloudPrefs.dailyTarget) ||
        Number(cloudPrefs.onboarding && (cloudPrefs.onboarding.dailyXpTarget || cloudPrefs.onboarding.dailyTarget)) ||
        0;
      if (cloudDailyTarget > 0) S.user.dailyTarget = cloudDailyTarget;
      if (p.passing_target) S.user.passingTarget = Number(p.passing_target);

      /* Merge canonicalSync dari profiles.prefs_json & user_sync_state.study_state (kontrak identik Web <-> Mobile) */
      [cloudCanonicalFromPrefs, cloudCanonicalFromUss].forEach((cs) => {
        if (!cs || typeof cs !== 'object') return;
        if (cs.mountain_expedition_progress && typeof cs.mountain_expedition_progress === 'object') {
          S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, cs.mountain_expedition_progress);
        }
        if (Array.isArray(cs.completed_posts) && cs.completed_posts.length) {
          S.mountainExpeditionProgress = applyCompletedPostsToExpedition(S.mountainExpeditionProgress, cs.completed_posts);
        }
        if (cs.claimed_quests && typeof cs.claimed_quests === 'object') {
          S.claimedQuests = mergeClaimedQuests(S.claimedQuests, cs.claimed_quests);
        }
        if (Array.isArray(cs.seen_question_ids) && cs.seen_question_ids.length) {
          S.seenQuestionIds = Array.from(new Set([...(S.seenQuestionIds || []), ...cs.seen_question_ids])).slice(-800);
        }
        if (Array.isArray(cs.read_pdf_ids) && cs.read_pdf_ids.length) {
          S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...cs.read_pdf_ids]));
        }
        if (Array.isArray(cs.completed_videos) && cs.completed_videos.length) {
          S.videosWatched = Array.from(new Set([...(S.videosWatched || []), ...cs.completed_videos]));
        }
        if (Array.isArray(cs.badges) && cs.badges.length) {
          S.badges = Array.from(new Set([...(S.badges || []), ...cs.badges]));
        }
      });

      const cloudXp = Math.max(
        Number(p.xp_total) || 0,
        Number(p.xp) || 0,
        Number(uss && uss.xp_total) || 0,
        Number(uss && uss.xp) || 0,
        Number(cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.xp) || 0,
        Number(cloudCanonicalFromUss && cloudCanonicalFromUss.xp) || 0,
        ...(Array.isArray(pulled.profiles) ? pulled.profiles.map((r) => Math.max(Number(r && r.xp_total) || 0, Number(r && r.xp) || 0)) : []),
        ...(Array.isArray(pulled.userSyncStates) ? pulled.userSyncStates.map((r) => Math.max(Number(r && r.xp_total) || 0, Number(r && r.xp) || 0)) : [])
      );
      const cloudStreak = Math.max(
        Number(p.streak_days) || 0,
        Number(p.streak) || 0,
        Number(uss && uss.streak_days) || 0,
        Number(uss && uss.streak) || 0,
        Number(cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.streak) || 0,
        Number(cloudCanonicalFromUss && cloudCanonicalFromUss.streak) || 0,
        ...(Array.isArray(pulled.profiles) ? pulled.profiles.map((r) => Math.max(Number(r && r.streak_days) || 0, Number(r && r.streak) || 0)) : []),
        ...(Array.isArray(pulled.userSyncStates) ? pulled.userSyncStates.map((r) => Math.max(Number(r && r.streak_days) || 0, Number(r && r.streak) || 0)) : [])
      );
      if (Array.isArray(pulled.userSyncStates)) {
        pulled.userSyncStates.forEach((row) => {
          if (!row || typeof row !== 'object') return;
          const st = row.study_state && typeof row.study_state === 'object' ? row.study_state : {};
          if (row.mountain_expedition_progress) S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, row.mountain_expedition_progress);
          if (st.mountainExpeditionProgress) S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, st.mountainExpeditionProgress);
          if (st.canonicalSync && st.canonicalSync.mountain_expedition_progress) {
            S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, st.canonicalSync.mountain_expedition_progress);
          }
        });
      }
      const localXpBefore = Math.max(Number(S.user.xp) || 0, Number(S.user.xp_total) || 0);
      const localStreakBefore = Math.max(Number(S.user.streak) || 0, Number(S.user.streak_days) || 0);
      S.user.xp = Math.max(localXpBefore, cloudXp);
      S.user.xp_total = S.user.xp;

      // Merge Season XP, current_season_id, and season_history from cloud + local, then evaluate rollover
      let seasonChangedByCloud = false;
      if (EK.seasonEngine && typeof EK.seasonEngine.evaluateSeasonRollover === 'function') {
        const curSeason = EK.seasonEngine.getCurrentSeasonInfo();
        const cloudStudySeason = uss && uss.study_state && uss.study_state.season && typeof uss.study_state.season === 'object'
          ? uss.study_state.season
          : null;
        const cloudPrefSeason = p && p.preferences && p.preferences.season && typeof p.preferences.season === 'object'
          ? p.preferences.season
          : null;
        const cloudSeasonCandidates = [
          uss && uss.current_season_id ? { id: uss.current_season_id, xp: Number(uss.season_xp) || 0, history: uss.season_history } : null,
          p && p.current_season_id ? { id: p.current_season_id, xp: Number(p.season_xp) || 0, history: p.season_history } : null,
          cloudStudySeason && cloudStudySeason.currentId ? { id: cloudStudySeason.currentId, xp: Number(cloudStudySeason.seasonXp) || 0, history: cloudStudySeason.history } : null,
          cloudCanonicalFromUss && cloudCanonicalFromUss.current_season_id ? { id: cloudCanonicalFromUss.current_season_id, xp: Number(cloudCanonicalFromUss.season_xp) || 0, history: cloudCanonicalFromUss.season_history } : null,
          cloudPrefSeason && cloudPrefSeason.currentId ? { id: cloudPrefSeason.currentId, xp: Number(cloudPrefSeason.seasonXp) || 0, history: cloudPrefSeason.history } : null,
        ].filter(Boolean);

        const mergedHistory = cloudSeasonCandidates.reduce(
          (acc, c) => EK.seasonEngine.mergeSeasonHistories(acc, c.history),
          EK.seasonEngine.mergeSeasonHistories(S.season && S.season.history, [])
        );

        const sameSeasonCloud = cloudSeasonCandidates.filter((c) => c.id === curSeason.id);
        const olderSeasonCloud = cloudSeasonCandidates.filter((c) => c.id && c.id !== curSeason.id);
        const localCurId = S.season && S.season.currentId ? String(S.season.currentId) : '';
        const localSeasonXp = Math.max(0, Math.floor(Number(S.season && S.season.seasonXp) || 0));

        if (sameSeasonCloud.length) {
          const maxCloudCurXp = Math.max(...sameSeasonCloud.map((c) => Math.max(0, Math.floor(c.xp))));
          S.season = {
            ...(S.season || {}),
            currentId: curSeason.id,
            seasonNumber: curSeason.number,
            seasonXp: localCurId === curSeason.id ? Math.max(localSeasonXp, maxCloudCurXp) : maxCloudCurXp,
            history: mergedHistory,
          };
        } else if (olderSeasonCloud.length && !mergedHistory.some((h) => h.seasonId === olderSeasonCloud[0].id)) {
          const topOld = olderSeasonCloud.sort((a, b) => b.xp - a.xp)[0];
          S.season = {
            ...(S.season || {}),
            currentId: topOld.id,
            seasonXp: Math.max(0, Math.floor(topOld.xp)),
            history: mergedHistory,
          };
        } else if (!cloudSeasonCandidates.length && localSeasonXp === 0 && S.user.xp > 0) {
          // First hydration for legacy cloud account without season metadata yet
          S.season = null;
        } else if (S.season) {
          S.season.history = mergedHistory;
        }

        const rollRes = EK.seasonEngine.evaluateSeasonRollover(S);
        seasonChangedByCloud = Boolean(rollRes && rollRes.changed);
        S.user.leagueTier = store.league(S.season.seasonXp).id;
      } else {
        S.user.leagueTier = store.league(S.user.xp).id;
      }

      /* Gabungkan active_dates + last_active_date dari local + profiles + user_sync_state + tabel user_progress */
      const cloudLastActive = [
        cloudCanonicalFromUss && cloudCanonicalFromUss.last_active_date,
        cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.last_active_date,
        S.user.last_active_date,
        S.user.lastActive,
      ].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''))).sort().pop() || null;

      const mergedDatesSet = new Set([
        ...(Array.isArray(S.user.active_dates) ? S.user.active_dates : []),
        ...cloudActiveDates,
        ...(Array.isArray(p.active_dates) ? p.active_dates : []),
        ...(uss && Array.isArray(uss.active_dates) ? uss.active_dates : []),
        ...(cloudCanonicalFromUss && Array.isArray(cloudCanonicalFromUss.active_dates) ? cloudCanonicalFromUss.active_dates : []),
        ...(cloudCanonicalFromPrefs && Array.isArray(cloudCanonicalFromPrefs.active_dates) ? cloudCanonicalFromPrefs.active_dates : []),
        ...(upRow && Array.isArray(upRow.active_dates) ? upRow.active_dates : []),
        ...(cloudLastActive ? [cloudLastActive] : []),
      ].filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''))));

      const targetStreak = Math.max(localStreakBefore, cloudStreak);
      const todayIso = u.today();
      if (targetStreak > 0 && EK.progressEngine && typeof EK.progressEngine.addCalendarDays === 'function') {
        const anchorDate = (cloudLastActive && (cloudLastActive === todayIso || cloudLastActive === EK.progressEngine.addCalendarDays(todayIso, -1)))
          ? cloudLastActive
          : (mergedDatesSet.has(todayIso) ? todayIso : (mergedDatesSet.has(EK.progressEngine.addCalendarDays(todayIso, -1)) ? EK.progressEngine.addCalendarDays(todayIso, -1) : todayIso));
        const curDatesStreak = typeof EK.progressEngine.computeStreakFromActiveDates === 'function'
          ? EK.progressEngine.computeStreakFromActiveDates(Array.from(mergedDatesSet), todayIso)
          : 0;
        if (curDatesStreak < targetStreak) {
          for (let i = 0; i < Math.min(365, targetStreak); i += 1) {
            mergedDatesSet.add(EK.progressEngine.addCalendarDays(anchorDate, -i));
          }
        }
      }
      if (mergedDatesSet.size > 0) {
        S.user.active_dates = Array.from(mergedDatesSet).sort();
        S.user.lastActive = S.user.active_dates[S.user.active_dates.length - 1];
        S.user.last_active_date = S.user.lastActive;
      }
      S.user.streak = Math.max(targetStreak, Number(S.user.streak) || 0);
      S.user.streak_days = S.user.streak;

      if (upRow && upRow.chapters_json && typeof upRow.chapters_json === 'object') {
        S.chapters = { ...S.chapters, ...upRow.chapters_json };
      }
      if (Array.isArray(p.completed_modules) && p.completed_modules.length) {
        S.videosWatched = Array.from(new Set([...(S.videosWatched || []), ...p.completed_modules]));
      }
      if (upRow && Array.isArray(upRow.videos_watched) && upRow.videos_watched.length) {
        S.videosWatched = Array.from(new Set([...(S.videosWatched || []), ...upRow.videos_watched]));
      }
      if (upRow && Array.isArray(upRow.pdfs_read) && upRow.pdfs_read.length) {
        S.pdfsRead = Array.from(new Set([...(S.pdfsRead || []), ...upRow.pdfs_read]));
      }
      const remoteClaimedQuests = mergeClaimedQuests(
        mergeClaimedQuests(cloudLib && cloudLib.claimedQuests, upRow && upRow.claimed_quests),
        mergeClaimedQuests(
          mergeClaimedQuests(uss && uss.daily_missions && uss.daily_missions.claimedQuests, cloudCanonicalFromUss && cloudCanonicalFromUss.claimed_quests),
          cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.claimed_quests
        )
      );
      S.claimedQuests = mergeClaimedQuests(S.claimedQuests, remoteClaimedQuests);

      const ussCounters = uss && uss.daily_missions && uss.daily_missions.counters && typeof uss.daily_missions.counters === 'object'
        ? uss.daily_missions.counters
        : null;
      const remoteCountersDay = String(
        (ussCounters && ussCounters.day) ||
        (cloudCanonicalFromUss && cloudCanonicalFromUss.daily_xp_date) ||
        (upRow && upRow.counters_json && upRow.counters_json.day) ||
        (cloudCounters && cloudCounters.day) ||
        (cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.daily_xp_date) ||
        ''
      ).trim().slice(0, 10);
      const remoteXpHistory = mergeXpHistory(
        mergeXpHistory(cloudCounters && cloudCounters.xpHistory, upRow && upRow.counters_json && upRow.counters_json.xpHistory),
        mergeXpHistory(
          mergeXpHistory(ussCounters && ussCounters.xpHistory, cloudCanonicalFromUss && cloudCanonicalFromUss.xp_history),
          cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.xp_history
        )
      );
      const remoteDailyIsToday = !remoteCountersDay || remoteCountersDay === todayIso;
      const cloudDailyXp = remoteDailyIsToday
        ? Math.max(
            0,
            Number(uss && uss.xp_today) || 0,
            Number(cloudCanonicalFromUss && cloudCanonicalFromUss.daily_xp) || 0,
            Number(cloudCanonicalFromPrefs && cloudCanonicalFromPrefs.daily_xp) || 0
          )
        : 0;
      const remoteCountersSeed = {
        ...(cloudCounters && typeof cloudCounters === 'object' ? cloudCounters : {}),
        ...(upRow && upRow.counters_json && typeof upRow.counters_json === 'object' ? upRow.counters_json : {}),
        ...(ussCounters && typeof ussCounters === 'object' ? ussCounters : {}),
        xpHistory: remoteXpHistory,
      };
      store.ensureCounters();
      S.counters = mergeDailyCounters(S.counters, remoteCountersSeed, todayIso, cloudDailyXp);
      const prevLang = (S.prefs && (S.prefs.language || S.prefs.language_code)) || 'id';
      const canonicalLang = readCanonicalLangState(S.user && S.user.id);
      const cloudLang = normalizeLangValue(cloudPrefs.language || cloudPrefs.language_code);
      let finalLang = 'id';
      if (canonicalLang.explicit) {
        finalLang = canonicalLang.code;
      } else if (cloudLang) {
        finalLang = writeCanonicalLang(cloudLang);
      } else {
        finalLang = normalizeLangValue(prevLang) || 'id';
      }
      const canonicalTheme = readCanonicalThemeState(S.user && S.user.id);
      const cloudTheme = normalizeThemeValue(cloudPrefs.theme_mode);
      let finalTheme = 'light';
      if (canonicalTheme.explicit) {
        finalTheme = canonicalTheme.theme;
      } else if (cloudTheme) {
        finalTheme = writeCanonicalTheme(cloudTheme);
      } else {
        finalTheme = normalizeThemeValue(S.prefs && S.prefs.theme_mode) || 'light';
      }
      S.prefs = {
        ...S.prefs,
        ...cloudPrefs,
        theme_mode: finalTheme,
        language: finalLang,
        language_code: finalLang,
        notifications: { ...(S.prefs.notifications || {}), ...(cloudPrefs.notifications || {}) },
        accessibility: { ...(S.prefs.accessibility || {}), ...(cloudPrefs.accessibility || {}) },
        privacy: { ...(S.prefs.privacy || {}), ...(cloudPrefs.privacy || {}) },
      };
      applyDomPrefs();
      if (finalLang && finalLang !== prevLang && !isPublicPageScope()) {
        if (EK.i18n && typeof EK.i18n.applyLanguage === 'function') {
          EK.i18n.applyLanguage(finalLang, { persist: false });
        }
        store.emit('language', EK.i18n ? EK.i18n.getMeta(finalLang) : { code: finalLang });
      }

      if (Array.isArray(pulled.mountain)) {
        pulled.mountain.forEach((m) => {
          if (!m || !S.mountain[m.trail_id]) return;
          const cur = S.mountain[m.trail_id];
          cur.pos = Math.max(cur.pos || 0, Number(m.current_pos) || 0);
          cur.attempts = Math.max(cur.attempts || 0, Number(m.attempts) || 0);
          if (m.best_time_sec && (!cur.best || m.best_time_sec * 1000 < cur.best)) {
            cur.best = m.best_time_sec * 1000;
          }
          if (m.summit_reached && !cur.summits) cur.summits = 1;
        });
      }

      /* Merge riwayat Bank Soal HOTS secara monotonik sambil mempertahankan answerPayload (matrix_tf / multi_select) */
      let remoteQbBag = {};
      if (cloudQbFromPrefs && typeof cloudQbFromPrefs === 'object') {
        remoteQbBag = mergeQuestionAttempts(remoteQbBag, cloudQbFromPrefs);
      }
      if (uss && uss.question_attempts && typeof uss.question_attempts === 'object') {
        remoteQbBag = mergeQuestionAttempts(remoteQbBag, uss.question_attempts);
      }
      if (Array.isArray(pulled.questionAttempts) && pulled.questionAttempts.length) {
        const qbFromTable = {};
        pulled.questionAttempts.forEach((row) => {
          if (!row || !row.subchapter_code || !row.question_index) return;
          const sc = row.subchapter_code;
          if (!qbFromTable[sc]) qbFromTable[sc] = {};
          qbFromTable[sc][String(row.question_index)] = {
            selected: Number(row.selected_option),
            isCorrect: Boolean(row.is_correct),
            flagged: Boolean(row.flagged),
            xpAwarded: Boolean(row.is_correct),
            mode: row.mode || 'latihan',
            ts: row.attempted_at ? Date.parse(row.attempted_at) : Date.now(),
          };
        });
        remoteQbBag = mergeQuestionAttempts(remoteQbBag, qbFromTable);
      }
      S.questionAttempts = mergeQuestionAttempts(S.questionAttempts, remoteQbBag);

      /* Merge ringkasan hasil akhir sub-bab dari prefs_json.qbResults & tabel subchapter_results */
      S.subchapterResults = S.subchapterResults && typeof S.subchapterResults === 'object' ? S.subchapterResults : {};
      const mergeSubRes = (subCode, inc) => {
        if (!subCode || !inc || typeof inc !== 'object') return;
        const prev = S.subchapterResults[subCode];
        const incTs = Number(inc.ts || (inc.completedAt ? Date.parse(inc.completedAt) : 0)) || 0;
        const prevTs = Number(prev && (prev.ts || (prev.completedAt ? Date.parse(prev.completedAt) : 0))) || 0;
        const bestScore = Math.max(Number(prev && prev.bestScorePercent) || 0, Number(inc.bestScorePercent ?? inc.scorePercent) || 0);
        if (!prev || incTs >= prevTs) {
          S.subchapterResults[subCode] = {
            subchapterCode: subCode,
            packageCode: inc.packageCode || (prev && prev.packageCode) || '',
            grade: Number(inc.grade) || S.grade,
            mode: inc.mode || 'latihan',
            totalQuestions: Number(inc.totalQuestions) || 0,
            correctCount: Number(inc.correctCount) || 0,
            wrongCount: Number(inc.wrongCount) || 0,
            unansweredCount: Number(inc.unansweredCount) || 0,
            scorePercent: Number(inc.scorePercent) || 0,
            bestScorePercent: bestScore,
            xpEarned: Number(inc.xpEarned) || 0,
            durationSec: Number(inc.durationSec) || 0,
            completedAt: inc.completedAt || new Date(incTs || Date.now()).toISOString(),
            ts: incTs || Date.now(),
          };
        } else {
          S.subchapterResults[subCode].bestScorePercent = bestScore;
        }
      };
      Object.entries(cloudQbResFromPrefs).forEach(([subCode, entry]) => mergeSubRes(subCode, entry));
      if (uss && uss.subchapter_results && typeof uss.subchapter_results === 'object') {
        Object.entries(uss.subchapter_results).forEach(([subCode, entry]) => mergeSubRes(subCode, entry));
      }
      if (Array.isArray(pulled.subchapterResults)) {
        pulled.subchapterResults.forEach((row) => {
          if (!row || !row.subchapter_code) return;
          mergeSubRes(row.subchapter_code, {
            packageCode: row.package_code || '',
            grade: Number(row.grade_level) || S.grade,
            mode: row.mode || 'latihan',
            totalQuestions: Number(row.total_questions) || 0,
            correctCount: Number(row.correct_count) || 0,
            wrongCount: Number(row.wrong_count) || 0,
            unansweredCount: Number(row.unanswered_count) || 0,
            scorePercent: Number(row.score_percent) || 0,
            bestScorePercent: Number(row.best_score_percent ?? row.score_percent) || 0,
            xpEarned: Number(row.xp_earned) || 0,
            durationSec: Number(row.duration_sec) || 0,
            completedAt: row.completed_at || row.updated_at || new Date().toISOString(),
            ts: row.completed_at ? Date.parse(row.completed_at) : Date.now(),
          });
        });
      }

      syncMirroredUserFields(S.user);
      store.evaluateAchievements(true);
      const cosRec = store.reconcileCosmetics({ silent: true, persist: false, pushIfChanged: false });
      const cosmeticsReconciled = Boolean(cosRec && cosRec.changed);
      const afterDigest = computeProgressDigest(S);
      const stateActuallyChanged = !EK._webEverHydratedFromCloud || afterDigest !== beforeDigest || gradeChangedByCloud;
      EK._webEverHydratedFromCloud = true;

      if (stateActuallyChanged) {
        store.save(true);
        store.emit('mountain', S.mountainExpeditionProgress);
        store.emit('questionAttempts', S.questionAttempts);
        store.emit('quests', S.claimedQuests);
        if (gradeChangedByCloud) {
          store.emit('grade', syncedGrade);
          store.emit('profile', S.user);
          if (EK.onboarding && typeof EK.onboarding.syncActiveGrade === 'function') {
            EK.onboarding.syncActiveGrade(syncedGrade, { skipCloud: true });
          }
        }
        store.notifyProgressChanged('cloud_sync');
      }

      // Push merged state back to Supabase ONLY when local progress is ahead or cloud lacks data (anti-echo)
      const cloudExpObj = (uss && (uss.mountain_expedition_progress || (uss.study_state && uss.study_state.mountainExpeditionProgress))) ||
        (cloudLib && cloudLib.mountainExpeditionProgress) || {};
      const cloudMtnKeys = cloudExpObj && cloudExpObj.mountains ? Object.keys(cloudExpObj.mountains).length : 0;
      const localMtnKeys = S.mountainExpeditionProgress && S.mountainExpeditionProgress.mountains
        ? Object.keys(S.mountainExpeditionProgress.mountains).length
        : 0;
      const cloudStepCnt = countExpeditionChapterSteps(cloudExpObj);
      const localStepCnt = countExpeditionChapterSteps(S.mountainExpeditionProgress);
      const countQa = (bag) => Object.values(bag || {}).reduce((acc, m) => acc + Object.keys(m || {}).length, 0);
      const localQaCnt = countQa(S.questionAttempts);
      const remoteQaCnt = countQa(remoteQbBag);
      const localQuestCnt = Object.keys(S.claimedQuests || {}).filter((k) => S.claimedQuests[k]).length;
      const remoteQuestCnt = Object.keys(remoteClaimedQuests || {}).filter((k) => remoteClaimedQuests[k]).length;
      const localHistDays = Object.keys((S.counters && S.counters.xpHistory) || {}).length;
      const remoteHistDays = Object.keys(remoteXpHistory || {}).length;
      const ussXpNow = Math.max(Number(uss && uss.xp_total) || 0, Number(cloudCanonicalFromUss && cloudCanonicalFromUss.xp) || 0);
      const ussStreakNow = Math.max(Number(uss && uss.streak_days) || 0, Number(cloudCanonicalFromUss && cloudCanonicalFromUss.streak) || 0);
      const cloudExpSchemaVer = Number(cloudExpObj && cloudExpObj.schemaVersion) || 0;
      const needsCloudHeal =
        Boolean(EK._pendingPreHydratePush) ||
        (Number(S.user.xp) || 0) > cloudXp ||
        (Number(S.user.xp) || 0) > ussXpNow ||
        (Number(S.user.streak) || 0) > cloudStreak ||
        (Number(S.user.streak) || 0) > ussStreakNow ||
        localMtnKeys > cloudMtnKeys ||
        (cloudExpSchemaVer < 3 && (localMtnKeys > 0 || cloudMtnKeys > 0)) ||
        localStepCnt > cloudStepCnt ||
        localQaCnt > remoteQaCnt ||
        localQuestCnt > remoteQuestCnt ||
        localHistDays > remoteHistDays ||
        seasonChangedByCloud ||
        cosmeticsReconciled ||
        !uss;
      if (needsCloudHeal && EK.db && EK.db.sync && S.user && S.user.id) {
        const lastPushed = typeof EK.db.sync.getLastPushedDigest === 'function' ? EK.db.sync.getLastPushedDigest() : '';
        if (afterDigest !== lastPushed || EK._pendingPreHydratePush) {
          EK._pendingPreHydratePush = false;
          if (typeof EK.db.sync.pushNow === 'function') {
            EK.db.sync.pushNow(S, { allowBeforeHydrate: true }).catch(() => {});
          } else if (typeof EK.db.sync.schedule === 'function') {
            EK.db.sync.schedule(S);
          }
        }
      } else if (!needsCloudHeal && EK.db && EK.db.sync && typeof EK.db.sync.markDigestSynced === 'function') {
        EK.db.sync.markDigestSynced(afterDigest);
      }
      return { changed: stateActuallyChanged, digest: afterDigest, needsCloudHeal };
    },

    // Progress snapshot & reactive UI sync
    computeProgress(gradeOverride = null) {
      if (EK.progressEngine && typeof EK.progressEngine.computeUnifiedGradeProgress === 'function') {
        return EK.progressEngine.computeUnifiedGradeProgress(S, gradeOverride != null ? { grade: gradeOverride } : {});
      }
      return null;
    },

    notifyProgressChanged(reason = 'update', detail = {}) {
      syncMirroredUserFields(S.user);
      const unified = store.computeProgress();
      if (unified) {
        S.user.active_dates = unified.activeDates;
        S.user.streakDaysActive = unified.streakDaysMap;
        S.user.streak = unified.streak;
        S.user.streak_days = unified.streak;
      }
      const payload = { reason, unified, ts: Date.now(), ...detail };

      // Refresh topbar and sidebar immediately without reloading
      try {
        if (EK.topbar && typeof EK.topbar.render === 'function') EK.topbar.render();
      } catch (e) {}
      try {
        if (EK.sidebar && typeof EK.sidebar.render === 'function') EK.sidebar.render();
      } catch (e) {}

      store.emit('progress', payload);

      // Notify active views to re-render on progress changes
      try {
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
          let ev;
          if (typeof CustomEvent === 'function') {
            ev = new CustomEvent('eko:progress-updated', { detail: payload });
          } else if (typeof Event === 'function') {
            ev = new Event('eko:progress-updated');
            ev.detail = payload;
          } else {
            ev = { type: 'eko:progress-updated', detail: payload };
          }
          window.dispatchEvent(ev);
        }
      } catch (e) {}

      return unified;
    },

    reconcileCosmetics({ silent = true, persist = true, pushIfChanged = false } = {}) {
      const cosApi = EK.avatarCosmetics;
      if (!cosApi || typeof cosApi.reconcileCosmetics !== 'function') {
        return { changed: false, unlockedIds: [], newlyUnlocked: [], revokedIds: [], unequippedBorder: false, unequippedBadge: false };
      }
      const res = cosApi.reconcileCosmetics(S);
      if (!S.user.avatarConfig || typeof S.user.avatarConfig !== 'object') {
        S.user.avatarConfig = {};
      }
      S.user.avatarConfig.unlocked_cosmetics = res.unlockedIds;
      S.user.avatarConfig.equipped_border = res.equipped_border;
      S.user.avatarConfig.equipped_badge = res.equipped_badge;
      if ('equipped_border' in S.user) S.user.equipped_border = res.equipped_border;
      if ('equipped_badge' in S.user) S.user.equipped_badge = res.equipped_badge;

      if (res.changed && persist) {
        store.save(true);
      }
      if (res.changed && pushIfChanged && EK.db && EK.db.sync && S.user && S.user.id) {
        if (typeof EK.db.sync.pushNow === 'function') {
          EK.db.sync.pushNow(S).catch(() => {});
        } else if (typeof EK.db.sync.schedule === 'function') {
          EK.db.sync.schedule(S);
        }
      }
      if (!silent && S.user.role !== 'teacher' && Array.isArray(res.newlyUnlocked) && res.newlyUnlocked.length > 0) {
        if (EK.audio && typeof EK.audio.summit === 'function') {
          try { EK.audio.summit(); } catch (e) {}
        }
        res.newlyUnlocked.forEach((item) => {
          if (u && typeof u.toast === 'function') {
            const loc = typeof cosApi.localizeCosmetic === 'function' ? cosApi.localizeCosmetic(item, EK.t) : null;
            const itemName = (loc && loc.name) || item.name;
            const toastTitle = EK.t && typeof EK.t === 'function'
              ? (() => {
                  const val = EK.t('cosmetic.unlockToastTitle');
                  return val && val !== 'cosmetic.unlockToastTitle' ? val : 'Pencapaian Baru Terbuka!';
                })()
              : 'Pencapaian Baru Terbuka!';
            const toastSub = EK.t && typeof EK.t === 'function'
              ? (() => {
                  const val = EK.t('cosmetic.unlockToastSub', { name: itemName });
                  return val && val !== 'cosmetic.unlockToastSub' ? val : `Border & Badge ${itemName} kini tersedia di Studio Avatar.`;
                })()
              : `Border & Badge ${itemName} kini tersedia di Studio Avatar.`;
            u.toast(toastTitle, {
              type: 'success',
              sub: toastSub,
            });
          }
        });
      }
      return res;
    },

    evaluateCosmetics({ silent = false } = {}) {
      const res = store.reconcileCosmetics({ silent, persist: false, pushIfChanged: false });
      return res.newlyUnlocked || [];
    },

    commitProgressUpdate(reason = 'activity', opts = {}) {
      const { recordActivity = true, immediateCloud = true, detail = {} } = opts || {};
      if (recordActivity) {
        store.touchStreak(true);
      }
      store.evaluateAchievements(true);
      store.evaluateCosmetics({ silent: reason === 'hydrate' || reason === 'mountain_reset' });
      store.save(!immediateCloud);
      const unified = store.notifyProgressChanged(reason, detail);

      if (immediateCloud && EK.db && EK.db.sync && typeof EK.db.sync.pushNow === 'function' && S.user.id) {
        EK.db.sync.pushNow(S).catch(() => {});
      }
      if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
        EK.crossSync.broadcastPulse('user_progress', { reason });
      }
      return unified;
    },

    resetMountain(trailId) {
      const targets = trailId ? [trailId] : ['mikro', 'makro', 'akuntansi'];
      targets.forEach((tid) => {
        if (S.mountain[tid]) {
          S.mountain[tid] = trailState({
            best: S.mountain[tid].best,
            summits: S.mountain[tid].summits,
            runs: S.mountain[tid].runs || [],
          });
        }
      });
      store.commitProgressUpdate('mountain_reset', { recordActivity: false, immediateCloud: true, detail: { trailId: trailId || 'all' } });
      store.emit('mountainReset', trailId || 'all');
    },

    async syncCloudNow(opts = {}) {
      if (EK.db && EK.db.sync && typeof EK.db.sync.pushNow === 'function') {
        return EK.db.sync.pushNow(S, { force: true, ...opts });
      }
      return { ok: false, mode: 'local' };
    },

    // Level permanen (Total XP) & 7 Kasta Liga Musiman (Season XP)
    seasonInfo() {
      if (EK.seasonEngine && typeof EK.seasonEngine.getCurrentSeasonInfo === 'function') {
        return EK.seasonEngine.getCurrentSeasonInfo();
      }
      return {
        id: 'S1-2026-12',
        number: 1,
        name: 'Season 1',
        label: 'Season 1',
        remainingDays: 0,
        remainingHours: 0,
        remainingMinutes: 0,
        remainingSeconds: 0,
        remainingMs: 0,
      };
    },

    seasonState() {
      if (EK.seasonEngine && typeof EK.seasonEngine.evaluateSeasonRollover === 'function') {
        const res = EK.seasonEngine.evaluateSeasonRollover(S);
        if (res && res.changed) {
          store.save(true);
          if (EK.db && EK.db.sync && S.user && S.user.id && typeof EK.db.sync.schedule === 'function') {
            EK.db.sync.schedule(S);
          }
        }
      }
      return S.season || {
        currentId: store.seasonInfo().id,
        seasonNumber: store.seasonInfo().number,
        seasonXp: 0,
        currentTierId: 'bronze',
        history: [],
        pendingResetNotice: null,
      };
    },

    dismissSeasonResetNotice() {
      if (!S.season || !S.season.pendingResetNotice) return;
      S.season.pendingResetNotice = null;
      store.save(true);
      store.emit('season', S.season);
    },

    league(xp) {
      const resolvedXp = xp !== undefined && xp !== null
        ? Math.max(0, Number(xp) || 0)
        : Math.max(0, Number(store.seasonState().seasonXp) || 0);
      if (EK.seasonEngine && typeof EK.seasonEngine.getTierBySeasonXp === 'function') {
        return EK.seasonEngine.getTierBySeasonXp(resolvedXp);
      }
      const tiers = (EK.appConfig && EK.appConfig.LEAGUE_TIERS) || [];
      const cur = tiers.find((t) => resolvedXp >= t.minXP && resolvedXp <= t.maxXP)
        || tiers[0]
        || { id: 'bronze', order: 1, name: 'Liga Perunggu', minXP: 0, maxXP: 2499 };
      const next = cur.nextId ? tiers.find((t) => t.id === cur.nextId) : null;
      const earnedInTier = Math.max(0, resolvedXp - (Number(cur.minXP) || 0));
      const tierSpan = next ? Math.max(1, (Number(next.minXP) || 0) - (Number(cur.minXP) || 0)) : 1;
      const progressPct = next ? Math.min(100, Math.max(0, Math.round((earnedInTier / tierSpan) * 100))) : 100;
      const remainingXp = next ? Math.max(0, (Number(next.minXP) || 0) - resolvedXp) : 0;
      const isMaxTier = !next;
      const maxTierLabel = 'Kasta Tertinggi Tercapai';
      const locName = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(cur.id, cur.name) : cur.name;
      const locNext = next
        ? { ...next, name: (EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(next.id, next.name) : next.name) }
        : null;
      return {
        ...cur,
        minXp: Number(cur.minXP) || 0,
        name: locName,
        label: locName,
        xp: resolvedXp,
        seasonXp: resolvedXp,
        nextTier: locNext,
        earnedInTier,
        tierSpan,
        progressPct,
        pct: progressPct,
        remainingXp,
        xpToNext: remainingXp,
        isMaxTier,
        maxTierLabel,
      };
    },

    leagueProgress(xp) {
      const resolvedXp = xp !== undefined && xp !== null
        ? Math.max(0, Number(xp) || 0)
        : Math.max(0, Number(store.seasonState().seasonXp) || 0);
      if (EK.seasonEngine && typeof EK.seasonEngine.getSeasonTierProgress === 'function') {
        return EK.seasonEngine.getSeasonTierProgress(resolvedXp);
      }
      const cur = store.league(resolvedXp);
      return {
        currentTier: cur,
        nextTier: cur.nextTier || null,
        currentXp: resolvedXp,
        earnedInTier: cur.earnedInTier || 0,
        tierSpan: cur.tierSpan || 1,
        progressPct: cur.progressPct ?? cur.pct ?? 0,
        pct: cur.progressPct ?? cur.pct ?? 0,
        remainingXp: cur.remainingXp ?? cur.xpToNext ?? 0,
        remaining: cur.remainingXp ?? cur.xpToNext ?? 0,
        isMaxTier: Boolean(cur.isMaxTier || !cur.nextTier),
        maxTier: Boolean(cur.isMaxTier || !cur.nextTier),
        maxTierLabel: cur.maxTierLabel || 'Kasta Tertinggi Tercapai',
      };
    },

    level(xp = S.user.xp) {
      const safeXp = Math.max(0, Number(xp) || 0);
      if (EK.levelEngine && typeof EK.levelEngine.getLevelProgress === 'function') {
        const info = EK.levelEngine.getLevelProgress(safeXp);
        const locTitle = EK.i18n && EK.i18n.localizeRankTitle
          ? EK.i18n.localizeRankTitle(info.level, info.title)
          : info.title;
        return { ...info, title: locTitle };
      }
      const level = Math.min(100, Math.floor(safeXp / XP_PER_LEVEL) + 1);
      const cur = level >= 100 ? XP_PER_LEVEL : safeXp % XP_PER_LEVEL;
      const rawTitle = level >= 90 ? 'Legenda Olympus' : level >= 66 ? 'Master Puncak' : level >= 46 ? 'Pendaki Tangguh' : level >= 26 ? 'Penakluk Punggungan' : level >= 11 ? 'Penjelajah Lereng' : 'Pendaki Pemula';
      const locTitle = EK.i18n && EK.i18n.localizeRankTitle ? EK.i18n.localizeRankTitle(level, rawTitle) : rawTitle;
      return {
        level,
        maxLevel: 100,
        isMaxLevel: level >= 100,
        cur,
        into: cur,
        need: XP_PER_LEVEL,
        needed: XP_PER_LEVEL,
        toNext: level >= 100 ? 0 : XP_PER_LEVEL - cur,
        pct: level >= 100 ? 100 : Math.round((cur / XP_PER_LEVEL) * 100),
        title: locTitle,
      };
    },

    addXP(n, anchor, reason) {
      if (!n || n <= 0) return;
      store.ensureCounters();
      const curSeasonState = store.seasonState();
      const today = u.today();
      const before = store.level().level;
      const beforeLeagueObj = store.league(curSeasonState.seasonXp);
      const beforeLeague = beforeLeagueObj.id;
      const prevXpToday = Number(S.counters.xpToday) || 0;
      const dailyTarget = Number(S.user.dailyTarget) || 200;
      const prevStreak = Number(S.user.streak) || 0;

      // Permanent XP (drives Level) + Seasonal XP (drives 7-tier League & Season Leaderboard)
      S.user.xp = (Number(S.user.xp) || 0) + n;
      S.user.xp_total = S.user.xp;
      const nextSeasonXp = (Number(curSeasonState.seasonXp) || 0) + n;
      curSeasonState.seasonXp = nextSeasonXp;
      S.season = curSeasonState;
      S.user.seasonXp = nextSeasonXp;
      S.user.season_xp = nextSeasonXp;
      const afterLeague = store.league(nextSeasonXp);
      curSeasonState.currentTierId = afterLeague.id;
      S.user.leagueTier = afterLeague.id;
      S.counters.xpToday = prevXpToday + n;
      S.counters.xpHistory = S.counters.xpHistory || {};
      S.counters.xpHistory[today] = (Number(S.counters.xpHistory[today]) || 0) + n;
      store.touchStreak(true);

      if (EK.notifications && typeof EK.notifications.send === 'function') {
        const t = (k, p) => (EK.t ? EK.t(k, p) : k);
        if (prevXpToday < dailyTarget && S.counters.xpToday >= dailyTarget) {
          EK.notifications.send({
            title: t('notif.goalReachedTitle'),
            body: t('notif.goalReachedBody', { xp: dailyTarget }),
            category: 'dailyQuests',
            route: 'dashboard',
            tag: `goal-${today}`,
          });
        }
        if ((Number(S.user.streak) || 0) > prevStreak) {
          EK.notifications.send({
            title: t('notif.streakUpTitle', { streak: S.user.streak }),
            body: t('notif.streakUpBody', { streak: S.user.streak }),
            category: 'dailyStreak',
            route: 'dashboard',
            tag: `streak-${today}`,
          });
        }
      }

      if (anchor !== false) u.floatXP(anchor, `+${n} XP`);
      const after = store.level();
      if (afterLeague.id !== beforeLeague) {
        if (EK.audio) EK.audio.levelUp();
        const locAfterLeague = EK.i18n && EK.i18n.localizeLeague ? EK.i18n.localizeLeague(afterLeague.id, afterLeague.name) : afterLeague.name;
        setTimeout(() => {
          u.toast(t('rankUp.toastTitle', { league: locAfterLeague }), { type: 'level', sub: t('rankUp.toastSub', { league: locAfterLeague }) });
          if (
            afterLeague.order > (beforeLeagueObj.order || 0) &&
            EK.rankEmblem &&
            typeof EK.rankEmblem.openRankUpModal === 'function' &&
            !EK._suppressRankUpModal
          ) {
            EK.rankEmblem.openRankUpModal(afterLeague, beforeLeagueObj);
          } else {
            u.confetti(140);
          }
        }, 450);
      } else if (after.level > before) {
        if (EK.audio) EK.audio.levelUp();
        const locRank = EK.i18n && EK.i18n.localizeRankTitle ? EK.i18n.localizeRankTitle(after.level, after.title) : after.title;
        setTimeout(() => {
          u.toast(t('rankUp.levelUpTitle', { level: after.level }), { type: 'level', sub: t('rankUp.levelUpSub', { title: locRank }) });
          u.confetti(120);
        }, 400);
      } else {
        if (EK.audio) EK.audio.xp();
        if (reason) {
          u.toast(`+${n} XP`, { type: 'xp', sub: reason, duration: 2200 });
        }
      }
      store.evaluateAchievements(true);
      store.save();
      store.emit('xp', n);
      store.notifyProgressChanged('xp_added', { xpGain: n, reason });
    },

    // Badges
    hasBadge(id) {
      if (S.badges.includes(id)) return true;
      const uni = store.computeProgress();
      return Boolean(uni && Array.isArray(uni.unlockedBadges) && uni.unlockedBadges.includes(id));
    },
    award(id) {
      if (S.badges.includes(id)) return false;
      S.badges.push(id);
      const hub = EK.data && EK.data.challengeHub;
      const gradeAchs = hub && typeof hub.getAchievementsByGrade === 'function' ? hub.getAchievementsByGrade(store.userGrade()) : [];
      const b = gradeAchs.find((x) => x.id === id) || (EK.data && EK.data.badges ? EK.data.badges.find((x) => x.id === id) : null);
      setTimeout(() => u.toast(`Lencana baru: ${b ? b.name : id}`, { type: 'badge', sub: b ? b.desc : '', duration: 4200 }), 600);
      store.save();
      return true;
    },

    // Streak (derived from WIB active_dates)
    touchStreak(skipSave = false) {
      const today = (EK.progressEngine && typeof EK.progressEngine.getWibToday === 'function')
        ? EK.progressEngine.getWibToday()
        : u.today();
      const curDates = (EK.progressEngine && typeof EK.progressEngine.normalizeActiveDates === 'function')
        ? EK.progressEngine.normalizeActiveDates(S)
        : (Array.isArray(S.user.active_dates) ? [...S.user.active_dates] : []);
      if (!curDates.includes(today)) {
        curDates.push(today);
        curDates.sort();
      }
      S.user.active_dates = curDates;
      const daysMap = {};
      curDates.forEach((d) => { daysMap[d] = true; });
      S.user.streakDaysActive = daysMap;
      S.user.lastActive = today;

      const computedStreak = (EK.progressEngine && typeof EK.progressEngine.computeStreakFromActiveDates === 'function')
        ? EK.progressEngine.computeStreakFromActiveDates(curDates, today)
        : Math.max(1, Number(S.user.streak) || 1);
      S.user.streak = computedStreak;
      S.user.streak_days = computedStreak;

      if (S.user.streak >= 7) store.award('raja-streak');
      if (!skipSave) store.save();
    },

    // Grade selection (grade-locked curriculum)
    parseValidGrade,
    userGrade() {
      return parseValidGrade((S.user && S.user.kelas) ?? S.grade) || 11;
    },
    setGrade(g, opts = {}) {
      if (!opts || opts.fromSettings !== true) {
        return store.userGrade();
      }
      const num = parseValidGrade(g) || store.userGrade();
      S.user.kelas = num;
      S.grade = num;
      S.activeChapterId = defaultChapterForGrade(num);
      store.save(Boolean(opts.skipCloud));
      store.emit('grade', num);
      return num;
    },
    async changeUserGrade(nextGrade) {
      const num = parseValidGrade(nextGrade) || store.userGrade();
      S.user.kelas = num;
      S.grade = num;
      S.activeChapterId = defaultChapterForGrade(num);
      store.updateProfile({ kelas: num, grade: num });
      if (EK.db && EK.db.community && EK.db.community.cache) {
        EK.db.community.cache.leaderboard = [];
        EK.db.community.cache.rooms = [];
      }
      store.save(true);
      await store.syncCloudNow();
      if (EK.onboarding && typeof EK.onboarding.syncActiveGrade === 'function') {
        EK.onboarding.syncActiveGrade(num);
      }
      if (EK.db && EK.db.auth && typeof EK.db.auth.updateAuthMetadata === 'function' && S.user && S.user.id) {
        EK.db.auth.updateAuthMetadata({ grade: num, grade_level: num }).catch(() => {});
      }
      if (EK.db && EK.db.community) {
        if (typeof EK.db.community.fetchLeaderboard === 'function') {
          EK.db.community.fetchLeaderboard(num).catch(() => {});
        }
        if (typeof EK.db.community.fetchRooms === 'function') {
          EK.db.community.fetchRooms(num).catch(() => {});
        }
      }
      store.emit('grade', num);
      store.emit('profile', S.user);
      store.notifyProgressChanged('grade_changed', { grade: num });
      return num;
    },

    // Chapters, Multi-Category Videos, Bookmarks, Notes & PDFs
    chapter: (id) => S.chapters[id] || { read: false, quiz: null },
    isYoutubeWatched(chapterId, role = 'primary') {
      const key = `${chapterId}:${role}`;
      return S.videosWatched.includes(key);
    },
    watchYoutubeVideo(chapterId, role = 'primary', anchor = false) {
      const key = `${chapterId}:${role}`;
      const already = S.videosWatched.includes(key);
      if (!already) {
        S.videosWatched.push(key);
        if (S.videosWatched.length >= 3) store.award('sutradara-ai');
        store.bump('videoDay');
        store.bump('videoWeek');
        store.addXP(20, anchor, `Selesai Menonton Video Materi (${chapterId.toUpperCase()})`);
        store.commitProgressUpdate('video_watched', { immediateCloud: true, detail: { chapterId, videoKey: key } });
        return true;
      }
      return false;
    },
    isVideoWatched(idOrChapter, maybeVideoId) {
      const list = Array.isArray(S.videosWatched) ? S.videosWatched : [];
      if (maybeVideoId !== undefined && maybeVideoId !== null) {
        return list.includes(String(maybeVideoId)) || list.includes(`${idOrChapter}:${maybeVideoId}`);
      }
      const key = String(idOrChapter || '');
      return Boolean(key) && list.includes(key);
    },
    watchVideoItem(videoId, chapterId = null, anchor = false) {
      const key = String(videoId || '');
      if (!key) return false;
      S.videosWatched = Array.isArray(S.videosWatched) ? S.videosWatched : [];
      if (S.videosWatched.includes(key)) return false;
      S.videosWatched.push(key);
      if (S.videosWatched.length >= 3) store.award('sutradara-ai');
      store.bump('videoDay');
      store.bump('videoWeek');
      const chTag = chapterId ? ` (${String(chapterId).toUpperCase()})` : '';
      store.addXP(20, anchor, `Selesai Menonton Video Pembelajaran${chTag}`);
      store.commitProgressUpdate('video_watched', { immediateCloud: true, detail: { chapterId, videoId: key } });
      store.emit('library', { videosWatched: S.videosWatched });
      return true;
    },
    isVideoBookmarked(videoKey) {
      return Array.isArray(S.videoBookmarks) && S.videoBookmarks.includes(videoKey);
    },
    toggleVideoBookmark(videoKey) {
      if (!videoKey) return false;
      S.videoBookmarks = Array.isArray(S.videoBookmarks) ? S.videoBookmarks : [];
      const exists = S.videoBookmarks.includes(videoKey);
      if (exists) S.videoBookmarks = S.videoBookmarks.filter((k) => k !== videoKey);
      else S.videoBookmarks.push(videoKey);
      store.save();
      store.emit('library', { bookmarks: S.videoBookmarks });
      return !exists;
    },
    getVideoNote(videoKey) {
      return (S.videoNotes && S.videoNotes[videoKey]) || '';
    },
    saveVideoNote(videoKey, noteText) {
      if (!videoKey) return;
      S.videoNotes = S.videoNotes && typeof S.videoNotes === 'object' ? S.videoNotes : {};
      const clean = String(noteText || '').trim();
      if (!clean) delete S.videoNotes[videoKey];
      else S.videoNotes[videoKey] = clean.slice(0, 1200);
      store.save();
      store.emit('library', { notes: S.videoNotes });
    },
    isPdfRead(pdfIdOrChapter, maybeDocType) {
      const list = Array.isArray(S.pdfsRead) ? S.pdfsRead : [];
      if (maybeDocType !== undefined && maybeDocType !== null) {
        return list.includes(`${pdfIdOrChapter}-${maybeDocType}`) || list.includes(`${pdfIdOrChapter}:${maybeDocType}`);
      }
      const key = String(pdfIdOrChapter || '');
      if (!key) return false;
      const bare = key.replace(/\.pdf$/i, '');
      return list.includes(key) || list.includes(bare) || list.includes(`${bare}.pdf`);
    },
    markPdfRead(pdfId, chapterId = null, anchor = false) {
      const key = String(pdfId || '');
      if (!key) return false;
      S.pdfsRead = Array.isArray(S.pdfsRead) ? S.pdfsRead : [];
      if (S.pdfsRead.includes(key)) return false;
      S.pdfsRead.push(key);
      store.bump('pdfDay');
      const chTag = chapterId ? ` (${String(chapterId).toUpperCase()})` : '';
      store.addXP(15, anchor, `Selesai Membaca Modul PDF${chTag}`);
      store.commitProgressUpdate('pdf_read', { immediateCloud: true, detail: { chapterId, pdfId: key } });
      store.emit('library', { pdfsRead: S.pdfsRead });
      return true;
    },
    chapterProgress(id) {
      const chs = (EK.data && EK.data.chapters) || [];
      const ch = chs.find((c) => c.id === id);
      if (!ch) return 0;
      if (EK.progressEngine && typeof EK.progressEngine.computeChapterProgressDetail === 'function') {
        const det = EK.progressEngine.computeChapterProgressDetail(ch, S);
        return det ? det.progress : 0;
      }
      return 0;
    },
    gradeProgress(kelas) {
      const g = Number(kelas) || store.userGrade();
      const uni = store.computeProgress(g);
      return uni ? uni.classMasteryPct : 0;
    },
    overallMastery() {
      return store.gradeProgress(store.userGrade());
    },
    markRead(id) {
      S.chapters[id] = { ...store.chapter(id), read: true };
      store.commitProgressUpdate('chapter_read', { immediateCloud: true, detail: { chapterId: id } });
    },
    setQuiz(id, score) {
      const prev = store.chapter(id);
      const prevNum = typeof prev.quiz === 'number' ? prev.quiz : (prev.quiz && Number(prev.quiz.score)) || 0;
      S.chapters[id] = { ...prev, quiz: Math.max(prevNum, Number(score) || 0) };
      const ch = ((EK.data && EK.data.chapters) || []).find((c) => c.id === id);
      if (ch && score === ch.quiz.length) {
        if (S.weak[id]) delete S.weak[id];
        if (id === 'k10-5' || id === 'k10-2') store.award('master-kurva');
        if (id === 'k11-4') store.award('analis-inflasi');
      } else if (ch) S.weak[id] = (S.weak[id] || 0) + 1;
      if (id === 'k11-8' && store.chapterProgress('k11-8') >= 80) store.award('diplomat-dagang');
      store.commitProgressUpdate('chapter_quiz', { immediateCloud: true, detail: { chapterId: id, score } });
    },
    markWeak(id) { if (!id) return; S.weak[id] = (S.weak[id] || 0) + 1; store.save(); },
    watchVideo(vid) {
      if (!S.videosWatched.includes(vid)) S.videosWatched.push(vid);
      if (S.videosWatched.length >= 3) store.award('sutradara-ai');
      store.bump('videoDay');
      store.bump('videoWeek');
      store.commitProgressUpdate('video_watched', { immediateCloud: true, detail: { videoId: vid } });
    },

    // Counters, Quests, Challenges & Tiered Achievements
    ensureCounters() {
      const c = S.counters;
      const today = u.today();
      const wk = weekKey();
      if (!c.xpHistory || typeof c.xpHistory !== 'object') c.xpHistory = {};
      if (c.day !== today) {
        c.day = today;
        c.posDay = 0;
        c.posAcc80Day = 0;
        c.quizDay = 0;
        c.videoDay = 0;
        c.pdfDay = 0;
        c.hotsCorrectDay = 0;
        c.hotsStreakDay = 0;
        c.xpToday = 0;
      }
      if (c.week !== wk) {
        c.week = wk;
        c.summitWeek = 0;
        c.videoWeek = 0;
        c.battleWeek = 0;
        c.tutorWeek = 0;
        c.hotsWeek = 0;
      }
    },
    bump(name, n = 1) {
      store.ensureCounters();
      S.counters[name] = (S.counters[name] || 0) + n;
      store.touchStreak(true);
      store.save();
    },
    getExpeditionProgress() {
      if (!S.mountainExpeditionProgress || typeof S.mountainExpeditionProgress !== 'object') {
        S.mountainExpeditionProgress = { schemaVersion: 3, mountains: {}, unlockedRewards: [], seenStories: { levels: [], summits: [] } };
      }
      if ((Number(S.mountainExpeditionProgress.schemaVersion) || 0) < 3) {
        S.mountainExpeditionProgress = mergeExpeditionProgress(S.mountainExpeditionProgress, null);
      }
      S.mountainExpeditionProgress.schemaVersion = Math.max(3, Number(S.mountainExpeditionProgress.schemaVersion) || 0);
      if (!S.mountainExpeditionProgress.mountains || typeof S.mountainExpeditionProgress.mountains !== 'object') {
        S.mountainExpeditionProgress.mountains = {};
      }
      if (!Array.isArray(S.mountainExpeditionProgress.unlockedRewards)) {
        S.mountainExpeditionProgress.unlockedRewards = [];
      }
      if (!S.mountainExpeditionProgress.seenStories || typeof S.mountainExpeditionProgress.seenStories !== 'object') {
        S.mountainExpeditionProgress.seenStories = { levels: [], summits: [] };
      }
      if (!Array.isArray(S.mountainExpeditionProgress.seenStories.levels)) {
        S.mountainExpeditionProgress.seenStories.levels = [];
      }
      if (!Array.isArray(S.mountainExpeditionProgress.seenStories.summits)) {
        S.mountainExpeditionProgress.seenStories.summits = [];
      }
      return S.mountainExpeditionProgress;
    },
    mergeExpeditionProgress(localProg, cloudProg) {
      return mergeExpeditionProgress(localProg, cloudProg);
    },
    normalizeMountainProgress(mountainOrId, progressOverride = null) {
      const prog = progressOverride && typeof progressOverride === 'object' ? progressOverride : store.getExpeditionProgress();
      const cfgApi = EK.mountainChapterConfig;
      if (cfgApi && typeof cfgApi.normalizeMountainProgress === 'function') {
        return cfgApi.normalizeMountainProgress(prog, mountainOrId);
      }
      const expApi = EK.mountainsExpedition;
      const mid = typeof mountainOrId === 'string' ? mountainOrId : (mountainOrId && mountainOrId.id);
      return expApi && typeof expApi.getMountainEntry === 'function' ? expApi.getMountainEntry(prog, mid) : {};
    },
    markExpeditionStorySeen(kind, id) {
      const bucket = kind === 'summits' ? 'summits' : 'levels';
      const key = String(id || '');
      if (!key) return false;
      const prog = store.getExpeditionProgress();
      if (prog.seenStories[bucket].includes(key)) return false;
      prog.seenStories[bucket] = [...prog.seenStories[bucket], key];
      store.save();
      store.commitProgressUpdate('expedition_story_seen', { immediateCloud: true, detail: { bucket, key } });
      return true;
    },
    getSeenQuestionIds() {
      if (!Array.isArray(S.seenQuestionIds)) S.seenQuestionIds = [];
      return S.seenQuestionIds;
    },
    markQuestionsSeen(ids = [], { pushCloud = false } = {}) {
      const list = Array.isArray(ids) ? ids.filter(Boolean).map(String) : [];
      if (!list.length) return store.getSeenQuestionIds();
      const merged = Array.from(new Set([...(Array.isArray(S.seenQuestionIds) ? S.seenQuestionIds : []), ...list])).slice(-800);
      S.seenQuestionIds = merged;
      store.save();
      if (pushCloud) {
        store.commitProgressUpdate('seen_questions_updated', { immediateCloud: true });
      }
      return merged;
    },
    recordExpeditionPosResult({ mountainId, posIndex, score, total, elapsedMs = null, answeredIds = [], comboBonusXp = 0, anchor = false }) {
      const expApi = EK.mountainsExpedition;
      const mtn = expApi && expApi.MOUNTAIN_BY_ID ? expApi.MOUNTAIN_BY_ID[mountainId] : null;
      if (!mtn) return { passed: false, posStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isSummitPass: false, xpGain: 0 };
      const lockKey = `pos:${mountainId}:${posIndex}`;
      store._xpActionLocks = store._xpActionLocks || {};
      const nowLock = Date.now();
      if (store._xpActionLocks[lockKey] && nowLock < store._xpActionLocks[lockKey]) {
        return { passed: false, posStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isSummitPass: false, xpGain: 0, deduplicated: true };
      }
      store._xpActionLocks[lockKey] = nowLock + 2500;

      const safeTotal = Math.max(1, Number(total) || 1);
      const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
      const accuracyPct = Math.round((safeScore / safeTotal) * 100);
      const posStars = expApi.calcStars(accuracyPct);
      const passed = posStars >= 1;
      const safeComboXp = Math.max(0, Math.round(Number(comboBonusXp) || 0));

      /* Selalu catat soal yang sudah dikerjakan agar tidak berulang pada percobaan berikutnya */
      if (Array.isArray(answeredIds) && answeredIds.length) {
        store.markQuestionsSeen(answeredIds, { pushCloud: false });
      }

      const prog = store.getExpeditionProgress();
      const cur = prog.mountains[mountainId] || {
        completedPos: 0,
        posStars: {},
        posAccuracy: {},
        stars: 0,
        conqueredAt: null,
        bestTimeMs: null,
        endlessWave: 0,
        rewardClaimed: false,
        chapters: {},
      };
      cur.chapters = cur.chapters && typeof cur.chapters === 'object' ? { ...cur.chapters } : {};
      const prevStars = Number(cur.stars) || 0;
      const posKey = String(posIndex);

      if (passed) {
        cur.posStars = { ...(cur.posStars || {}), [posKey]: Math.max(Number(cur.posStars && cur.posStars[posKey]) || 0, posStars) };
        cur.posAccuracy = { ...(cur.posAccuracy || {}), [posKey]: Math.max(Number(cur.posAccuracy && cur.posAccuracy[posKey]) || 0, accuracyPct) };
        cur.completedPos = Math.max(Number(cur.completedPos) || 0, Number(posIndex) || 0);
        for (let p = 1; p <= cur.completedPos; p += 1) {
          const pk = String(p);
          if ((Number(cur.posStars[pk]) || 0) < 1) cur.posStars[pk] = 1;
        }
        cur.progressScope = (expApi && expApi.ISOLATED_PROGRESS_SCOPE) || 'mountain_v3';
        cur.isolated = true;
        const allSteps = (EK.mountainChapterConfig && EK.mountainChapterConfig.STEP_TYPES) || ['concept', 'practice', 'applied', 'chest', 'review', 'match', 'boss'];
        const prevCh = cur.chapters[posKey] && typeof cur.chapters[posKey] === 'object' ? cur.chapters[posKey] : {};
        cur.chapters[posKey] = {
          completedSteps: Array.from(new Set([...allSteps, ...(Array.isArray(prevCh.completedSteps) ? prevCh.completedSteps : [])])),
          stepStars: { ...(prevCh.stepStars || {}), boss: Math.max(Number(prevCh.stepStars && prevCh.stepStars.boss) || 0, posStars) },
          stepAccuracy: { ...(prevCh.stepAccuracy || {}), boss: Math.max(Number(prevCh.stepAccuracy && prevCh.stepAccuracy.boss) || 0, accuracyPct) },
          chestClaimed: Boolean(prevCh.chestClaimed || true),
          jumped: Boolean(prevCh.jumped),
          updatedAt: Date.now(),
        };
        if (elapsedMs && Number(elapsedMs) > 0) {
          const ms = Math.round(Number(elapsedMs));
          if (!cur.bestTimeMs || ms < cur.bestTimeMs) cur.bestTimeMs = ms;
        }
        let allCleared = true;
        let accSum = 0;
        for (let p = 1; p <= mtn.postCount; p += 1) {
          const ps = Number(cur.posStars[String(p)]) || 0;
          if (ps < 1) { allCleared = false; break; }
          accSum += Number(cur.posAccuracy[String(p)]) || 60;
        }
        if (mtn.isEndless && posIndex >= mtn.postCount) {
          cur.endlessWave = (Number(cur.endlessWave) || 0) + 1;
          allCleared = true;
          accSum = accuracyPct * mtn.postCount;
        }
        if (allCleared) {
          const avgAcc = accSum / Math.max(1, mtn.postCount);
          const mtnStars = Math.max(1, expApi.calcStars(avgAcc));
          cur.stars = Math.max(prevStars, mtnStars);
          if (!cur.conqueredAt) cur.conqueredAt = new Date().toISOString();
          cur.rewardClaimed = true;
          if (mtn.unlockAvatarRewardId && !prog.unlockedRewards.includes(mtn.unlockAvatarRewardId)) {
            prog.unlockedRewards.push(mtn.unlockAvatarRewardId);
          }
        }
      }

      cur.conquered = Number(cur.stars) >= 1;
      cur.progressScope = (expApi && expApi.ISOLATED_PROGRESS_SCOPE) || 'mountain_v3';
      cur.isolated = true;
      prog.mountains[mountainId] =
        expApi && typeof expApi.reconcileMountainEntry === 'function'
          ? expApi.reconcileMountainEntry(mountainId, cur)
          : cur;
      const conqueredNow = prevStars < 1 && cur.stars >= 1;
      const isSummitPass = passed && Number(posIndex) >= Number(mtn.postCount);
      const posBaseXp =
        expApi && typeof expApi.calculateMountainPosXp === 'function'
          ? expApi.calculateMountainPosXp(mtn, posStars, { conqueredNow })
          : (60 + mtn.difficultyTier * 15 + posStars * 20 + (conqueredNow ? 180 : 0));
      const xpGain = passed ? (posBaseXp + safeComboXp) : safeComboXp;

      // Keep grade counters and mountain progress synced for dashboard, missions, and badges
      store.ensureCounters();
      S.counters.quizDay = (S.counters.quizDay || 0) + 1;
      if (passed) {
        S.counters.posDay = (S.counters.posDay || 0) + 1;
        if (accuracyPct >= 80) S.counters.posAcc80Day = (S.counters.posAcc80Day || 0) + 1;
        if (accuracyPct >= 100) S.counters.perfectScoreCount = (S.counters.perfectScoreCount || 0) + 1;
        if (accuracyPct >= 80 && elapsedMs && Number(elapsedMs) > 0 && Number(elapsedMs) <= 90000) {
          S.challenges = S.challenges && typeof S.challenges === 'object' ? S.challenges : {};
          S.challenges.speedrunFastWin = true;
        }
        const g = store.userGrade();
        const tid = g === 10 ? 'mikro' : g === 12 ? 'akuntansi' : 'makro';
        const tr = store.trail(tid);
        if (tr) {
          const maxLegacy = tid === 'mikro' ? 12 : tid === 'akuntansi' ? 9 : 10;
          tr.attempts = (Number(tr.attempts) || 0) + 1;
          tr.correct = (Number(tr.correct) || 0) + safeScore;
          tr.wrong = (Number(tr.wrong) || 0) + (safeTotal - safeScore);
          const totalPosDone = Object.values(prog.mountains).reduce((sum, item) => sum + (Number(item && item.completedPos) || 0), 0);
          tr.pos = Math.min(maxLegacy, Math.max(Number(tr.pos) || 0, totalPosDone));
          if (conqueredNow) tr.summits = (Number(tr.summits) || 0) + 1;
        }
      }
      if (xpGain > 0) {
        store.addXP(xpGain, anchor, conqueredNow ? `Taklukkan ${mtn.name}!` : `Pos ${posIndex} ${mtn.name} (${posStars}★)`);
      } else {
        store.touchStreak(true);
      }
      store.commitProgressUpdate('mountain_expedition_pos', {
        immediateCloud: true,
        detail: { mountainId, posIndex, posStars, accuracyPct, conqueredNow },
      });
      store.emit('mountain', prog);
      return {
        passed,
        posStars,
        accuracyPct,
        mountainStars: cur.stars,
        conqueredNow,
        isSummitPass,
        conqueredAt: cur.conqueredAt || new Date().toISOString(),
        xpGain,
        comboBonusXp: safeComboXp,
        rewardId: conqueredNow ? mtn.unlockAvatarRewardId : null,
        rewardName: conqueredNow ? mtn.unlockAvatarRewardName : null,
      };
    },
    recordMountainStepCompletion({
      mountainId,
      posIndex = 1,
      stepId,
      stepType,
      score = null,
      total = null,
      accuracyPct = null,
      elapsedMs = null,
      answeredIds = [],
      wrongIds = [],
      correctIds = [],
      isJumpTest = false,
      passed = null,
      comboBonusXp = 0,
      anchor = false,
    } = {}) {
      const cfgApi = EK.mountainChapterConfig;
      const expApi = EK.mountainsExpedition;
      const mtn = expApi && expApi.MOUNTAIN_BY_ID ? expApi.MOUNTAIN_BY_ID[mountainId] : null;
      if (!cfgApi || typeof cfgApi.applyMountainStepCompletion !== 'function' || !mtn) {
        return { passed: false, posStars: 0, stepStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isPosCompleted: false, isSummitPass: false, xpGain: 0 };
      }

      const rawStep = String(stepId || stepType || (isJumpTest ? 'jump_test' : 'boss')).trim().toLowerCase();
      const lockKey = `step:${mountainId}:${posIndex}:${rawStep}`;
      store._xpActionLocks = store._xpActionLocks || {};
      const nowLock = Date.now();
      if (store._xpActionLocks[lockKey] && nowLock < store._xpActionLocks[lockKey]) {
        return { passed: false, posStars: 0, stepStars: 0, accuracyPct: 0, mountainStars: 0, conqueredNow: false, isPosCompleted: false, isSummitPass: false, xpGain: 0, deduplicated: true };
      }
      store._xpActionLocks[lockKey] = nowLock + 2000;

      if (Array.isArray(answeredIds) && answeredIds.length) {
        store.markQuestionsSeen(answeredIds, { pushCloud: false });
      }
      const qEngine = EK.mountainQuestionEngine;
      if (qEngine) {
        if (Array.isArray(wrongIds) && wrongIds.length && typeof qEngine.recordWrongQuestions === 'function') {
          qEngine.recordWrongQuestions({ questionIds: wrongIds, mountainId, grade: store.userGrade() });
        }
        if (Array.isArray(correctIds) && correctIds.length && typeof qEngine.clearWrongQuestions === 'function') {
          qEngine.clearWrongQuestions({ questionIds: correctIds });
        }
      }

      const prevProg = store.getExpeditionProgress();
      const applied = cfgApi.applyMountainStepCompletion(
        prevProg,
        { mountainId, posIndex, stepId, stepType, score, total, accuracyPct, elapsedMs, isJumpTest, passed, comboBonusXp },
        mtn
      );
      S.mountainExpeditionProgress = applied.nextProgress;

      store.ensureCounters();
      if (total !== null && Number(total) > 0) {
        S.counters.quizDay = (S.counters.quizDay || 0) + 1;
      }
      if (applied.isPosCompleted) {
        S.counters.posDay = (S.counters.posDay || 0) + 1;
        if (applied.accuracyPct >= 80) S.counters.posAcc80Day = (S.counters.posAcc80Day || 0) + 1;
        if (applied.accuracyPct >= 100) S.counters.perfectScoreCount = (S.counters.perfectScoreCount || 0) + 1;
        if (applied.accuracyPct >= 80 && elapsedMs && Number(elapsedMs) > 0 && Number(elapsedMs) <= 90000) {
          S.challenges = S.challenges && typeof S.challenges === 'object' ? S.challenges : {};
          S.challenges.speedrunFastWin = true;
        }
        const g = store.userGrade();
        const tid = g === 10 ? 'mikro' : g === 12 ? 'akuntansi' : 'makro';
        const tr = store.trail(tid);
        if (tr) {
          const maxLegacy = tid === 'mikro' ? 12 : tid === 'akuntansi' ? 9 : 10;
          const safeTotal = Math.max(0, Number(total) || 0);
          const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
          tr.attempts = (Number(tr.attempts) || 0) + 1;
          tr.correct = (Number(tr.correct) || 0) + safeScore;
          tr.wrong = (Number(tr.wrong) || 0) + (safeTotal - safeScore);
          const totalPosDone = Object.values(S.mountainExpeditionProgress.mountains || {}).reduce(
            (sum, item) => sum + (Number(item && item.completedPos) || 0),
            0
          );
          tr.pos = Math.min(maxLegacy, Math.max(Number(tr.pos) || 0, totalPosDone));
          if (applied.conqueredNow) tr.summits = (Number(tr.summits) || 0) + 1;
        }
      }

      if (applied.xpGain > 0) {
        const label = applied.conqueredNow
          ? `Taklukkan ${mtn.name}!`
          : applied.isPosCompleted
            ? `Pos ${posIndex} ${mtn.name} (${applied.posStars}★)`
            : `Step ${rawStep} · Pos ${posIndex} ${mtn.name}`;
        store.addXP(applied.xpGain, anchor, label);
      } else {
        store.touchStreak(true);
      }

      store.commitProgressUpdate('mountain_expedition_step', {
        immediateCloud: true,
        detail: {
          mountainId,
          posIndex,
          stepId: rawStep,
          passed: applied.passed,
          posStars: applied.posStars,
          accuracyPct: applied.accuracyPct,
          conqueredNow: applied.conqueredNow,
        },
      });
      store.emit('mountain', S.mountainExpeditionProgress);
      return applied;
    },
    questClaimKey(a, b) {
      store.ensureCounters();
      const isAScope = a === 'daily' || a === 'weekly';
      const isBScope = b === 'daily' || b === 'weekly';
      const scope = isAScope ? a : (isBScope ? b : 'daily');
      const questId = isAScope ? b : a;
      const period = scope === 'weekly' ? S.counters.week : S.counters.day;
      return `${scope}:${period}:${questId}`;
    },
    isQuestClaimed(a, b) {
      const k = store.questClaimKey(a, b);
      return Boolean(S.claimedQuests && S.claimedQuests[k]);
    },
    claimQuest(a, b, xpReward, anchor = false, title = '') {
      const k = store.questClaimKey(a, b);
      S.claimedQuests = S.claimedQuests && typeof S.claimedQuests === 'object' ? S.claimedQuests : {};
      if (S.claimedQuests[k]) return false;
      S.claimedQuests[k] = true;
      store.addXP(Number(xpReward) || 0, anchor, title ? `Klaim Hadiah: ${title}` : 'Hadiah Misi Diklaim');
      if (typeof u.confetti === 'function') u.confetti(110);
      store.commitProgressUpdate('quest_claimed', { immediateCloud: true, detail: { questKey: k, xpReward } });
      store.emit('quests', S.claimedQuests);
      return true;
    },
    recordChallengeRun({ mode, grade, score = 0, streak = 0, xpEarned = 0, bossChapterId = null, chapterId = null, trophyId = null, passed = true }) {
      const g = Number(grade) || store.userGrade();
      const targetBossCh = bossChapterId || chapterId || null;
      S.challenges = S.challenges || { speedrunBest: { 10: 0, 11: 0, 12: 0 }, suddenDeathBest: { 10: 0, 11: 0, 12: 0 }, bossCleared: {} };
      let isRecord = false;
      if (mode === 'speedrun') {
        if (Number(score) > (Number(S.challenges.speedrunBest[g]) || 0)) isRecord = true;
        S.challenges.speedrunBest[g] = Math.max(Number(S.challenges.speedrunBest[g]) || 0, Number(score) || 0);
      } else if (mode === 'sudden_death') {
        if (Number(streak || score) > (Number(S.challenges.suddenDeathBest[g]) || 0)) isRecord = true;
        S.challenges.suddenDeathBest[g] = Math.max(Number(S.challenges.suddenDeathBest[g]) || 0, Number(streak || score) || 0);
      } else if ((mode === 'boss_battle' || mode === 'boss') && targetBossCh && passed !== false) {
        if (!S.challenges.bossCleared[targetBossCh]) isRecord = true;
        S.challenges.bossCleared[targetBossCh] = {
          clearedAt: Date.now(),
          score: Number(score) || 0,
          trophyId: trophyId || `boss-${targetBossCh}`,
        };
        if (trophyId) store.award(trophyId);
      }
      if (xpEarned > 0) {
        store.addXP(xpEarned, false, mode === 'speedrun' ? 'Rekor Speedrun 3 Menit' : mode === 'sudden_death' ? 'Sudden Death HOTS' : 'Boss Battle Akhir Bab');
      }
      store.commitProgressUpdate('challenge_run', { immediateCloud: true, detail: { mode, grade: g, score } });
      if (EK.db && EK.db.challenges && S.user.id && (mode === 'speedrun' || mode === 'sudden_death')) {
        EK.db.challenges.saveScore({
          userId: S.user.id,
          fullName: S.user.name,
          school: S.user.school,
          grade: g,
          mode,
          score: mode === 'speedrun' ? S.challenges.speedrunBest[g] : S.challenges.suddenDeathBest[g],
          streak: Number(streak) || 0,
        }).catch(() => {});
      }
      store.emit('challenges', S.challenges);
      return { isRecord };
    },
    evaluateAchievements(skipSave = false) {
      const uni = store.computeProgress();
      let newlyUnlocked = 0;
      if (uni && Array.isArray(uni.achievements)) {
        uni.achievements.forEach((ach) => {
          if (ach.qualified && !S.badges.includes(ach.id)) {
            S.badges.push(ach.id);
            newlyUnlocked += 1;
          }
        });
      } else {
        const hub = EK.data && (EK.data.challengeHub || EK.data.challengesHub);
        if (!hub || typeof hub.getMetrics !== 'function') return 0;
        const myGrade = store.userGrade();
        const getter = hub.getAchievementsByGrade || hub.getAchievementsForGrade;
        const list = typeof getter === 'function' ? getter(myGrade) : [];
        const metrics = hub.getMetrics(S, myGrade);
        list.forEach((ach) => {
          if (!S.badges.includes(ach.id) && Number(metrics[ach.metric] || 0) >= Number(ach.target || 1)) {
            S.badges.push(ach.id);
            newlyUnlocked += 1;
          }
        });
      }
      if (newlyUnlocked > 0 && !skipSave) store.save();
      return newlyUnlocked;
    },
    challengeProgress(ch) {
      store.ensureCounters();
      if (ch.play) return { val: S.daily.playedOn === u.today() ? 1 : 0, target: 1, done: S.daily.playedOn === u.today() };
      const uni = store.computeProgress();
      if (ch.metric && uni && uni.metrics) {
        const val = Math.min(Number(uni.metrics[ch.metric] || 0), ch.target);
        return { val, target: ch.target, done: val >= ch.target };
      }
      if (ch.counter === 'streakCurrent') {
        const st = uni ? uni.streak : (Number(S.user.streak) || 0);
        return { val: Math.min(st, ch.target), target: ch.target, done: st >= ch.target };
      }
      const val = Math.min(S.counters[ch.counter] || 0, ch.target);
      return { val, target: ch.target, done: val >= ch.target };
    },

    // Mountain
    trail: (id) => S.mountain[id],
    bestTimes() {
      const o = {};
      Object.keys(S.mountain).forEach((k) => (o[k] = S.mountain[k].best ? S.mountain[k].best / 1000 : null));
      return o;
    },
    recordMountainPosAdvance({ trailId, pos, xpReward = 0, accPct = 100, anchor = false }) {
      const tr = S.mountain[trailId];
      if (!tr) return null;
      tr.pos = Math.max(Number(tr.pos) || 0, Number(pos) || 0);
      store.bump('posDay');
      store.bump('quizDay');
      if (Number(accPct) >= 80) store.bump('posAcc80Day');
      if (xpReward > 0) store.addXP(xpReward, anchor);
      return store.commitProgressUpdate('mountain_pos', { immediateCloud: true, detail: { trailId, pos: tr.pos } });
    },

    // Bank Soal HOTS (`#question-bank`)
    getQuestionAttempts() {
      return S.questionAttempts && typeof S.questionAttempts === 'object' ? S.questionAttempts : {};
    },
    getSubchapterResults() {
      return S.subchapterResults && typeof S.subchapterResults === 'object' ? S.subchapterResults : {};
    },
    getSubchapterResult(subCode) {
      return (S.subchapterResults && S.subchapterResults[subCode]) || null;
    },
    getSubchapterStats(subCode) {
      const qMap = (S.questionAttempts && S.questionAttempts[subCode]) || {};
      let attempted = 0;
      let correct = 0;
      let wrong = 0;
      let flagged = 0;
      Object.values(qMap).forEach((entry) => {
        if (!entry || typeof entry !== 'object') return;
        if (entry.flagged) flagged += 1;
        if (entry.selected !== null && entry.selected !== undefined && Number(entry.selected) >= 0) {
          attempted += 1;
          if (entry.isCorrect) correct += 1;
          else wrong += 1;
        }
      });
      return { attempted, correct, wrong, flagged };
    },
    getWrongAttempts() {
      const out = [];
      const bag = store.getQuestionAttempts();
      Object.entries(bag).forEach(([subchapterCode, qMap]) => {
        if (!qMap || typeof qMap !== 'object') return;
        Object.entries(qMap).forEach(([qKey, entry]) => {
          if (entry && entry.selected !== null && entry.selected !== undefined && Number(entry.selected) >= 0 && !entry.isCorrect) {
            out.push({
              subchapterCode,
              questionIndex: Number(qKey),
              selected: Number(entry.selected),
              answerPayload: entry.answerPayload !== undefined ? entry.answerPayload : null,
              mode: entry.mode || 'latihan',
              ts: Number(entry.ts) || 0,
            });
          }
        });
      });
      return out.sort((a, b) => b.ts - a.ts);
    },
    toggleQuestionFlag(subCode, questionIndex) {
      if (!subCode || !questionIndex) return false;
      const key = String(questionIndex);
      S.questionAttempts = S.questionAttempts || {};
      S.questionAttempts[subCode] = S.questionAttempts[subCode] || {};
      const prev = S.questionAttempts[subCode][key] || { selected: null, isCorrect: false, flagged: false, xpAwarded: false, mode: 'latihan', ts: Date.now() };
      const nextFlag = !prev.flagged;
      S.questionAttempts[subCode][key] = { ...prev, flagged: nextFlag, ts: Date.now() };
      store.save();
      if (EK.db && EK.db.questionBank && S.user.id && prev.selected !== null && prev.selected !== undefined) {
        EK.db.questionBank.upsertAttempts({
          id: `${S.user.id}::${subCode}::${key}`,
          user_id: S.user.id,
          subchapter_code: subCode,
          question_index: Number(questionIndex),
          is_correct: Boolean(prev.isCorrect),
          selected_option: Number(prev.selected),
          flagged: nextFlag,
          mode: prev.mode || 'latihan',
          attempted_at: new Date().toISOString(),
        }).catch(() => {});
      }
      store.emit('questionAttempts', S.questionAttempts);
      return nextFlag;
    },
    recordQuestionAttempt({ subchapterCode, questionIndex, selectedOption, answerPayload = null, isCorrect, mode = 'latihan', anchor = false, silentXp = false }) {
      if (!subchapterCode || !questionIndex || selectedOption === null || selectedOption === undefined) return { xpGain: 0 };
      const key = String(questionIndex);
      S.questionAttempts = S.questionAttempts || {};
      S.questionAttempts[subchapterCode] = S.questionAttempts[subchapterCode] || {};
      const prev = S.questionAttempts[subchapterCode][key];
      const earnedXp = Boolean(isCorrect) && !(prev && prev.xpAwarded) ? 15 : 0;
      const entry = {
        selected: Number(selectedOption),
        answerPayload: answerPayload !== undefined && answerPayload !== null ? answerPayload : Number(selectedOption),
        isCorrect: Boolean(isCorrect),
        flagged: Boolean(prev && prev.flagged),
        xpAwarded: Boolean((prev && prev.xpAwarded) || isCorrect),
        mode,
        ts: Date.now(),
      };
      S.questionAttempts[subchapterCode][key] = entry;
      store.ensureCounters();
      S.counters.hotsWeek = (S.counters.hotsWeek || 0) + 1;
      if (entry.isCorrect) {
        S.counters.hotsCorrectDay = (S.counters.hotsCorrectDay || 0) + 1;
        S.counters.hotsStreakDay = (S.counters.hotsStreakDay || 0) + 1;
      } else {
        S.counters.hotsStreakDay = 0;
      }
      if (earnedXp > 0) {
        store.addXP(earnedXp, silentXp ? false : anchor, silentXp ? '' : `Bank Soal HOTS ${subchapterCode} #${key}`);
      }
      store.commitProgressUpdate('hots_attempt', { immediateCloud: true, detail: { subchapterCode, questionIndex } });
      if (EK.db && EK.db.questionBank && S.user.id) {
        EK.db.questionBank.upsertAttempts({
          id: `${S.user.id}::${subchapterCode}::${key}`,
          user_id: S.user.id,
          subchapter_code: subchapterCode,
          question_index: Number(questionIndex),
          is_correct: entry.isCorrect,
          selected_option: entry.selected,
          flagged: entry.flagged,
          mode: entry.mode,
          attempted_at: new Date(entry.ts).toISOString(),
        }).catch(() => {});
      }
      if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
        EK.crossSync.broadcastPulse('question_attempts', { subchapterCode });
      }
      store.emit('questionAttempts', S.questionAttempts);
      return { xpGain: earnedXp, entry };
    },
    recordExamBatch(items = [], anchor = false) {
      if (!Array.isArray(items) || !items.length) return { xpGain: 0, saved: 0 };
      S.questionAttempts = S.questionAttempts || {};
      store.ensureCounters();
      let totalXpGain = 0;
      const cloudRows = [];
      const nowMs = Date.now();
      items.forEach((it) => {
        if (!it || !it.subchapterCode || !it.questionIndex || it.selectedOption === null || it.selectedOption === undefined) return;
        const sub = it.subchapterCode;
        const key = String(it.questionIndex);
        S.questionAttempts[sub] = S.questionAttempts[sub] || {};
        const prev = S.questionAttempts[sub][key];
        const firstCorrect = Boolean(it.isCorrect) && !(prev && prev.xpAwarded);
        if (firstCorrect) totalXpGain += 15;
        const entry = {
          selected: Number(it.selectedOption),
          answerPayload: it.answerPayload !== undefined && it.answerPayload !== null ? it.answerPayload : Number(it.selectedOption),
          isCorrect: Boolean(it.isCorrect),
          flagged: Boolean(it.flagged ?? (prev && prev.flagged)),
          xpAwarded: Boolean((prev && prev.xpAwarded) || it.isCorrect),
          mode: 'tryout',
          ts: nowMs,
        };
        S.questionAttempts[sub][key] = entry;
        S.counters.hotsWeek = (S.counters.hotsWeek || 0) + 1;
        if (entry.isCorrect) {
          S.counters.hotsCorrectDay = (S.counters.hotsCorrectDay || 0) + 1;
          S.counters.hotsStreakDay = (S.counters.hotsStreakDay || 0) + 1;
        } else {
          S.counters.hotsStreakDay = 0;
        }
        if (S.user.id) {
          cloudRows.push({
            id: `${S.user.id}::${sub}::${key}`,
            user_id: S.user.id,
            subchapter_code: sub,
            question_index: Number(it.questionIndex),
            is_correct: entry.isCorrect,
            selected_option: entry.selected,
            flagged: entry.flagged,
            mode: 'tryout',
            attempted_at: new Date(nowMs).toISOString(),
          });
        }
      });
      if (totalXpGain > 0) {
        store.addXP(totalXpGain, anchor, 'Simulasi Tryout Bank Soal HOTS');
      }
      store.commitProgressUpdate('hots_exam_batch', { immediateCloud: true, detail: { count: items.length } });
      if (cloudRows.length && EK.db && EK.db.questionBank) {
        EK.db.questionBank.upsertAttempts(cloudRows).catch(() => {});
      }
      if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
        EK.crossSync.broadcastPulse('question_attempts');
      }
      store.emit('questionAttempts', S.questionAttempts);
      return { xpGain: totalXpGain, saved: cloudRows.length };
    },
    // Menyelesaikan & menyimpan sesi pengerjaan Sub-Bab Bank Soal HOTS (Mode Latihan & Mode Tryout):
    completeSubchapterSession({
      subchapterCode,
      packageCode = '',
      grade = null,
      mode = 'latihan',
      totalQuestions = 20,
      items = [],
      durationSec = 0,
      sessionXpAlreadyAwarded = 0,
      anchor = false,
    }) {
      if (!subchapterCode) return null;
      const g = Number(grade) || store.userGrade();
      const total = Math.max(1, Number(totalQuestions) || 1);
      const cleanMode = mode === 'tryout' ? 'tryout' : 'latihan';
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      S.questionAttempts = S.questionAttempts || {};
      S.questionAttempts[subchapterCode] = S.questionAttempts[subchapterCode] || {};
      S.subchapterResults = S.subchapterResults || {};

      let newlyAwardedXp = 0;
      const cloudAttemptRows = [];

      if (Array.isArray(items) && items.length) {
        store.ensureCounters();
        items.forEach((it) => {
          if (!it || !it.questionIndex || it.selectedOption === null || it.selectedOption === undefined) return;
          const qIdx = Number(it.questionIndex);
          const key = String(qIdx);
          const prev = S.questionAttempts[subchapterCode][key];
          const isOk = Boolean(it.isCorrect);
          const firstCorrect = isOk && !(prev && prev.xpAwarded);
          if (firstCorrect) newlyAwardedXp += 15;

          const entry = {
            selected: Number(it.selectedOption),
            answerPayload: it.answerPayload !== undefined && it.answerPayload !== null ? it.answerPayload : Number(it.selectedOption),
            isCorrect: isOk,
            flagged: Boolean(it.flagged ?? (prev && prev.flagged)),
            xpAwarded: Boolean((prev && prev.xpAwarded) || isOk),
            mode: cleanMode,
            ts: nowMs,
          };
          S.questionAttempts[subchapterCode][key] = entry;

          if (!prev || prev.selected !== entry.selected || prev.isCorrect !== entry.isCorrect) {
            S.counters.hotsWeek = (S.counters.hotsWeek || 0) + 1;
            if (isOk) {
              S.counters.hotsCorrectDay = (S.counters.hotsCorrectDay || 0) + 1;
              S.counters.hotsStreakDay = (S.counters.hotsStreakDay || 0) + 1;
            } else {
              S.counters.hotsStreakDay = 0;
            }
          }

          if (S.user.id) {
            cloudAttemptRows.push({
              id: `${S.user.id}::${subchapterCode}::${key}`,
              user_id: S.user.id,
              subchapter_code: subchapterCode,
              question_index: qIdx,
              is_correct: entry.isCorrect,
              selected_option: entry.selected,
              flagged: entry.flagged,
              mode: cleanMode,
              attempted_at: nowIso,
            });
          }
        });
      }

      /* Hitung rekap akhir dari seluruh 1..total nomor soal pada sub-bab ini */
      const subMap = S.questionAttempts[subchapterCode] || {};
      let correctCount = 0;
      let wrongCount = 0;
      let unansweredCount = 0;
      let flaggedCount = 0;
      let totalUniqueXpFromSub = 0;

      for (let i = 1; i <= total; i += 1) {
        const ent = subMap[String(i)];
        if (ent && ent.flagged) flaggedCount += 1;
        if (ent && ent.xpAwarded) totalUniqueXpFromSub += 15;
        if (ent && ent.selected !== null && ent.selected !== undefined && Number(ent.selected) >= 0) {
          if (ent.isCorrect) correctCount += 1;
          else wrongCount += 1;
        } else {
          unansweredCount += 1;
        }
      }

      const answeredCount = correctCount + wrongCount;
      const scorePercent = Math.round((correctCount / total) * 100);
      const prevRes = S.subchapterResults[subchapterCode];
      const bestScorePercent = Math.max(Number(prevRes && prevRes.bestScorePercent) || 0, scorePercent);
      const sessionXpTotal = Math.max(0, Number(sessionXpAlreadyAwarded) || 0) + newlyAwardedXp;
      const elapsedSec = Math.max(1, Math.round(Number(durationSec) || 0));

      const resultSummary = {
        subchapterCode,
        packageCode: packageCode || (prevRes && prevRes.packageCode) || '',
        grade: g,
        mode: cleanMode,
        totalQuestions: total,
        answeredCount,
        correctCount,
        wrongCount,
        unansweredCount,
        flaggedCount,
        scorePercent,
        bestScorePercent,
        xpEarned: sessionXpTotal,
        newXpAwardedNow: newlyAwardedXp,
        totalUniqueXpFromSub,
        durationSec: elapsedSec,
        completedAt: nowIso,
        ts: nowMs,
      };
      S.subchapterResults[subchapterCode] = resultSummary;

      if (newlyAwardedXp > 0) {
        store.addXP(newlyAwardedXp, anchor, `Menuntaskan Sub-Bab HOTS (${subchapterCode})`);
      }
      store.commitProgressUpdate('hots_subchapter_complete', { immediateCloud: true, detail: { subchapterCode, scorePercent } });

      if (EK.db && S.user.id) {
        if (cloudAttemptRows.length && EK.db.questionBank && typeof EK.db.questionBank.upsertAttempts === 'function') {
          EK.db.questionBank.upsertAttempts(cloudAttemptRows).catch(() => {});
        }
        if (EK.db.questionBank && typeof EK.db.questionBank.upsertSubchapterResult === 'function') {
          EK.db.questionBank.upsertSubchapterResult({
            id: `${S.user.id}::${subchapterCode}`,
            user_id: S.user.id,
            subchapter_code: subchapterCode,
            package_code: resultSummary.packageCode,
            grade_level: g,
            mode: cleanMode,
            total_questions: total,
            correct_count: correctCount,
            wrong_count: wrongCount,
            unanswered_count: unansweredCount,
            score_percent: scorePercent,
            best_score_percent: bestScorePercent,
            xp_earned: totalUniqueXpFromSub,
            duration_sec: elapsedSec,
            completed_at: nowIso,
            updated_at: nowIso,
          }).catch(() => {});
        }
      }
      if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
        EK.crossSync.broadcastPulse('question_attempts', { subchapterCode, scorePercent });
      }
      store.emit('questionAttempts', S.questionAttempts);
      store.emit('subchapterResults', S.subchapterResults);
      return resultSummary;
    },
    resetSubchapterProgress(subchapterCode) {
      if (!subchapterCode) return false;
      S.questionAttempts = S.questionAttempts && typeof S.questionAttempts === 'object' ? S.questionAttempts : {};
      S.subchapterResults = S.subchapterResults && typeof S.subchapterResults === 'object' ? S.subchapterResults : {};
      delete S.questionAttempts[subchapterCode];
      delete S.subchapterResults[subchapterCode];
      if (S.prefs && typeof S.prefs === 'object') {
        if (S.prefs.qbAttempts && typeof S.prefs.qbAttempts === 'object') {
          delete S.prefs.qbAttempts[subchapterCode];
        }
        if (S.prefs.qbResults && typeof S.prefs.qbResults === 'object') {
          delete S.prefs.qbResults[subchapterCode];
        }
      }
      store.commitProgressUpdate('hots_subchapter_reset', { immediateCloud: true, detail: { subchapterCode } });
      if (EK.db && EK.db.questionBank && typeof EK.db.questionBank.clearSubchapterAttempts === 'function' && S.user.id) {
        EK.db.questionBank.clearSubchapterAttempts(S.user.id, subchapterCode).catch(() => {});
      }
      if (EK.crossSync && typeof EK.crossSync.broadcastPulse === 'function') {
        EK.crossSync.broadcastPulse('question_attempts', { subchapterCode, reset: true });
      }
      store.emit('questionAttempts', S.questionAttempts);
      store.emit('subchapterResults', S.subchapterResults);
      return true;
    },

    // Leaderboard (Murni Akun Asli)
    me() {
      const xpVal = Number(S.user.xp) || 0;
      const sState = store.seasonState();
      const seasonXpVal = Math.max(0, Number(sState.seasonXp) || 0);
      const lg = store.league(seasonXpVal);
      const uni = store.computeProgress();
      return {
        id: S.user.id,
        email: S.user.email || '',
        name: S.user.name,
        kelas: S.user.kelas,
        school: S.user.school,
        xp: xpVal,
        xp_total: xpVal,
        seasonXp: seasonXpVal,
        season_xp: seasonXpVal,
        currentSeasonId: sState.currentId,
        leagueTier: lg.id,
        ach: uni ? uni.unlockedBadgeCount : S.badges.length,
        streak: uni ? uni.streak : (Number(S.user.streak) || 0),
        summit: store.bestTimes(),
        avatarType: S.user.avatarType,
        avatarImage: S.user.avatarImage,
        avatar_image: S.user.avatarImage,
        avatarEmoji: S.user.avatarEmoji,
        avatarColor: S.user.avatarColor,
        avatarInitials: S.user.avatarInitials,
        avatarConfig: S.user.avatarConfig,
        me: true,
      };
    },
    entries() {
      const me = store.me();
      const comm = EK.db && EK.db.community;
      const cloudList = (comm && comm.cache && Array.isArray(comm.cache.leaderboard))
        ? comm.cache.leaderboard
        : [];
      const fallbackLocal = (!cloudList.length && comm && typeof comm.getLocalRegisteredEntries === 'function')
        ? comm.getLocalRegisteredEntries()
        : [];
      const rawPeers = cloudList.length ? cloudList : fallbackLocal;

      const myId = String(me.id || '').trim();
      const myEmail = String(me.email || '').trim().toLowerCase();
      const seenKeys = new Set();
      if (myId) seenKeys.add(`id:${myId}`);
      if (myEmail) seenKeys.add(`em:${myEmail}`);

      const myGrade = store.userGrade();
      const peers = rawPeers.filter((entry) => {
        if (!entry) return false;
        const entryGrade = Number(entry.kelas || entry.grade) || 11;
        if (entryGrade !== myGrade) return false;
        const id = String(entry.id || '').trim();
        const em = String(entry.email || '').trim().toLowerCase();
        if (id && seenKeys.has(`id:${id}`)) return false;
        if (em && seenKeys.has(`em:${em}`)) return false;
        if (id.startsWith('demo-')) return false;
        if (id) seenKeys.add(`id:${id}`);
        if (em) seenKeys.add(`em:${em}`);
        return true;
      });

      return [me, ...peers];
    },
  };

  store.ensureCounters();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDomPrefs);
  } else {
    applyDomPrefs();
  }

  EK.STATE_VERSION = STATE_VERSION;
  EK.getLeagueForXP = (xp) => store.league(xp);
  if (EK.u) EK.u.getLeagueForXP = EK.getLeagueForXP;
  EK.theme = {
    getMode: () => store.getThemeMode().mode,
    getResolved: () => store.getThemeMode().resolved,
    setMode: (m) => store.setThemeMode(m),
  };
  EK.store = store;
  EK.state = store;
})();
