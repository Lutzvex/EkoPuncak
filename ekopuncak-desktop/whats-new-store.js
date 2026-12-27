// Resilient desktop post-update changelog store: SemVer 2.0.0 comparison, range merging,
// Indonesian date formatting, strict GitHub Releases URL validation, and safe state persistence.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const STATE_FILENAME = 'desktop-whats-new.json';
const GITHUB_RELEASES_ALLOWED_PREFIX = 'https://github.com/Lutzvex/EkoPuncak/';
const GITHUB_RELEASE_TAG_PREFIX = 'https://github.com/Lutzvex/EkoPuncak/releases/tag/v';
const GITHUB_RELEASES_LATEST_URL = 'https://github.com/Lutzvex/EkoPuncak/releases/latest';

const INDONESIAN_MONTHS = Object.freeze([
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]);

const PREVIEW_SAMPLE_ACTION_REQUIRED = Object.freeze([
  Object.freeze({
    title: 'Periksa koneksi akun & izin layar penuh',
    description: 'Pastikan sesi cloud aktif dan Mode Ujian Aman berjalan normal sebelum memulai ujian kelas.',
  }),
]);

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;
const NUMERIC_ID_RE = /^\d+$/;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function sanitizeVersion(raw) {
  const cleaned = String(raw || '').trim().replace(/^v/i, '');
  if (!cleaned || cleaned.length > 64) return '';
  const match = SEMVER_RE.exec(cleaned);
  if (!match) return '';
  const prerelease = match[4] ? match[4].split('.').filter(Boolean).join('.') : '';
  if (match[4] && match[4].split('.').some((part) => part.length === 0)) {
    return '';
  }
  const core = `${parseInt(match[1], 10)}.${parseInt(match[2], 10)}.${parseInt(match[3], 10)}`;
  return prerelease ? `${core}-${prerelease}` : core;
}

function parseSemver(raw) {
  const cleaned = sanitizeVersion(raw);
  if (!cleaned) return null;
  const match = SEMVER_RE.exec(cleaned);
  if (!match) return null;
  return {
    raw: cleaned,
    major: parseInt(match[1], 10),
    minor: parseInt(match[2], 10),
    patch: parseInt(match[3], 10),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

/**
 * Full SemVer 2.0.0 comparator (including prerelease precedence).
 * Returns 1 if a > b, -1 if a < b, 0 if equal (or invalid).
 */
function compareSemver(aRaw, bRaw) {
  const a = parseSemver(aRaw);
  const b = parseSemver(bRaw);
  if (!a || !b) return 0;

  if (a.major !== b.major) return a.major > b.major ? 1 : -1;
  if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1;
  if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1;

  const aPre = a.prerelease;
  const bPre = b.prerelease;

  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0 && bPre.length > 0) return 1;
  if (aPre.length > 0 && bPre.length === 0) return -1;

  const len = Math.max(aPre.length, bPre.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= aPre.length) return -1;
    if (i >= bPre.length) return 1;

    const idA = aPre[i];
    const idB = bPre[i];
    if (idA === idB) continue;

    const numA = NUMERIC_ID_RE.test(idA);
    const numB = NUMERIC_ID_RE.test(idB);

    if (numA && numB) {
      const nA = parseInt(idA, 10);
      const nB = parseInt(idB, 10);
      if (nA !== nB) return nA > nB ? 1 : -1;
      continue;
    }
    // SemVer 2.0.0: numeric identifiers always have lower precedence than non-numeric identifiers
    if (numA && !numB) return -1;
    if (!numA && numB) return 1;

    return idA > idB ? 1 : -1;
  }

  return 0;
}

function formatIndonesianDate(rawDate) {
  const str = String(rawDate || '').trim();
  if (!str) return '';
  const iso = ISO_DATE_RE.exec(str);
  if (iso) {
    const year = parseInt(iso[1], 10);
    const monthIdx = parseInt(iso[2], 10) - 1;
    const day = parseInt(iso[3], 10);
    if (monthIdx >= 0 && monthIdx < 12 && day >= 1 && day <= 31) {
      return `${day} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
    }
  }
  return str;
}

function isAllowedReleaseUrl(rawUrl) {
  const str = String(rawUrl ?? '');
  if (!str || str.length > 512) return false;
  if (/[\u0000-\u001F\u007F\s]/.test(str)) return false;

  let parsed;
  try {
    parsed = new URL(str);
  } catch (e) {
    return false;
  }

  if (parsed.protocol !== 'https:') return false;
  if (parsed.username || parsed.password) return false;
  if (parsed.port && parsed.port !== '443') return false;
  if (parsed.hostname.toLowerCase() !== 'github.com') return false;

  const normalized = parsed.href;
  return normalized.startsWith(GITHUB_RELEASES_ALLOWED_PREFIX);
}

function buildReleaseUrl(version, candidateUrl) {
  const cleanVer = sanitizeVersion(version);
  if (candidateUrl && isAllowedReleaseUrl(candidateUrl)) {
    return new URL(String(candidateUrl).trim()).href;
  }
  if (cleanVer) {
    const tagUrl = `${GITHUB_RELEASE_TAG_PREFIX}${cleanVer}`;
    if (isAllowedReleaseUrl(tagUrl)) return tagUrl;
  }
  return GITHUB_RELEASES_LATEST_URL;
}

function normalizeSectionItems(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  for (const item of rawList) {
    if (typeof item === 'string') {
      const title = item.trim();
      if (title) out.push({ title, description: '' });
      continue;
    }
    if (item && typeof item === 'object') {
      const title = String(item.title || '').trim();
      const description = String(item.description || '').trim();
      if (title || description) {
        out.push({
          title: title || description,
          description: title ? description : '',
        });
      }
    }
  }
  return out;
}

function normalizeChangelogEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const version = sanitizeVersion(raw.version);
  if (!version) return null;
  const dateRaw = String(raw.date || '').trim();
  return {
    version,
    date: dateRaw,
    dateFormatted: formatIndonesianDate(dateRaw),
    releaseUrl: buildReleaseUrl(version, raw.releaseUrl),
    actionRequired: normalizeSectionItems(raw.actionRequired),
    new: normalizeSectionItems(raw.new),
    improved: normalizeSectionItems(raw.improved),
    fixed: normalizeSectionItems(raw.fixed),
  };
}

function loadChangelogEntries(changelogPath, logFn = () => {}) {
  try {
    if (!changelogPath || !fs.existsSync(changelogPath)) return [];
    const rawText = fs.readFileSync(changelogPath, 'utf8');
    const parsed = JSON.parse(rawText);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && Array.isArray(parsed.releases)
        ? parsed.releases
        : [];
    return list
      .map(normalizeChangelogEntry)
      .filter(Boolean)
      .sort((a, b) => compareSemver(b.version, a.version));
  } catch (err) {
    logFn('WARN', 'Gagal membaca atau mengurai changelog.json', {
      changelogPath,
      error: err && err.message,
    });
    return [];
  }
}

function countPayloadItems(payload) {
  if (!payload || typeof payload !== 'object') return 0;
  return (
    (Array.isArray(payload.actionRequired) ? payload.actionRequired.length : 0) +
    (Array.isArray(payload.new) ? payload.new.length : 0) +
    (Array.isArray(payload.improved) ? payload.improved.length : 0) +
    (Array.isArray(payload.fixed) ? payload.fixed.length : 0)
  );
}

/**
 * Merges all entries where prevVersion < entry.version <= currentVersion (newest to oldest).
 * Returns null if no items exist in the range (so empty modals are never shown).
 */
function mergeChangelogForRange(entries, prevVersionRaw, currentVersionRaw) {
  const prevVersion = sanitizeVersion(prevVersionRaw);
  const currentVersion = sanitizeVersion(currentVersionRaw);
  if (!prevVersion || !currentVersion) return null;
  if (compareSemver(currentVersion, prevVersion) <= 0) return null;

  const list = Array.isArray(entries)
    ? entries.map((e) => (e && e.dateFormatted !== undefined ? e : normalizeChangelogEntry(e))).filter(Boolean)
    : [];

  const matched = list
    .filter(
      (entry) =>
        compareSemver(entry.version, prevVersion) > 0 &&
        compareSemver(entry.version, currentVersion) <= 0
    )
    .sort((a, b) => compareSemver(b.version, a.version));

  if (matched.length === 0) return null;

  const merged = {
    prevVersion,
    currentVersion,
    date: matched[0].date || '',
    dateFormatted: matched[0].dateFormatted || formatIndonesianDate(matched[0].date),
    releaseUrl: buildReleaseUrl(currentVersion, matched[0].version === currentVersion ? matched[0].releaseUrl : ''),
    versionsIncluded: matched.map((m) => m.version),
    actionRequired: [],
    new: [],
    improved: [],
    fixed: [],
  };

  for (const entry of matched) {
    merged.actionRequired.push(...entry.actionRequired);
    merged.new.push(...entry.new);
    merged.improved.push(...entry.improved);
    merged.fixed.push(...entry.fixed);
  }

  if (countPayloadItems(merged) === 0) {
    return null;
  }

  return merged;
}

function resolvePreviewMode({ env = process.env, argv = process.argv } = {}) {
  const rawEnv = String((env && env.EKOPUNCAK_PREVIEW_WHATS_NEW) || '').trim().toLowerCase();
  if (rawEnv === 'full') return 'full';
  if (rawEnv === '1' || rawEnv === 'true' || rawEnv === 'yes') return 'standard';

  if (Array.isArray(argv)) {
    for (const arg of argv) {
      const cleaned = String(arg || '').trim().toLowerCase();
      if (cleaned === '--preview-whats-new=full') return 'full';
      if (cleaned === '--preview-whats-new' || cleaned === '--preview-whats-new=1') {
        return 'standard';
      }
    }
  }

  return '';
}

function createWhatsNewStore(opts = {}) {
  const userDataDir = String(opts.userDataDir || '');
  const changelogPath = String(opts.changelogPath || path.resolve(__dirname, 'changelog.json'));
  const currentVersion = sanitizeVersion(opts.currentVersion || '1.6.0') || '1.6.0';
  const logFn = typeof opts.logFn === 'function' ? opts.logFn : () => {};
  const nowFn = typeof opts.nowFn === 'function' ? opts.nowFn : () => new Date().toISOString();

  function getStateFilePath() {
    return path.join(userDataDir, STATE_FILENAME);
  }

  function readState() {
    const filePath = getStateFilePath();
    try {
      if (!userDataDir || !fs.existsSync(filePath)) {
        return { exists: false, corrupted: false, state: null };
      }
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { exists: true, corrupted: true, state: null };
      }
      const lastSeenVersion = sanitizeVersion(parsed.lastSeenVersion);
      const pendingUpdateFrom = sanitizeVersion(parsed.pendingUpdateFrom);
      const previousVersion = sanitizeVersion(parsed.previousVersion);
      if (!lastSeenVersion && !pendingUpdateFrom) {
        return { exists: true, corrupted: true, state: null };
      }
      return {
        exists: true,
        corrupted: false,
        state: {
          lastSeenVersion,
          pendingUpdateFrom,
          previousVersion,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
        },
      };
    } catch (err) {
      logFn('WARN', 'File state desktop-whats-new.json korup atau tidak terbaca', {
        error: err && err.message,
      });
      return { exists: true, corrupted: true, state: null };
    }
  }

  function writeState(nextState) {
    if (!userDataDir) return false;
    const filePath = getStateFilePath();
    const tmpPath = `${filePath}.tmp`;
    const serialized = JSON.stringify(nextState, null, 2);
    try {
      fs.mkdirSync(userDataDir, { recursive: true });
      fs.writeFileSync(tmpPath, serialized, 'utf8');
      fs.renameSync(tmpPath, filePath);
      return true;
    } catch (err) {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch (_ignored) {}
      try {
        fs.mkdirSync(userDataDir, { recursive: true });
        fs.writeFileSync(filePath, serialized, 'utf8');
        return true;
      } catch (fallbackErr) {
        logFn('WARN', 'Gagal menyimpan desktop-whats-new.json', {
          error: fallbackErr && fallbackErr.message,
        });
        return false;
      }
    }
  }

  /**
   * Called before autoUpdater.quitAndInstall() so the pre-update version is recorded
   * safely even if this is the user's first run after installing the feature.
   */
  function recordPreUpdateVersion(fromVersion = currentVersion) {
    const cleanFrom = sanitizeVersion(fromVersion) || currentVersion;
    const { state } = readState();
    const lastSeen = (state && state.lastSeenVersion) || cleanFrom;
    return writeState({
      lastSeenVersion: lastSeen,
      previousVersion: (state && state.previousVersion) || '',
      pendingUpdateFrom: cleanFrom,
      updatedAt: nowFn(),
    });
  }

  function buildPreviewPayload(previewMode) {
    const entries = loadChangelogEntries(changelogPath, logFn);
    const simCurrent = sanitizeVersion(currentVersion) || '1.6.0';
    const simPrev = compareSemver(simCurrent, '1.5.9') > 0 ? '1.5.9' : '1.5.8';

    let merged = mergeChangelogForRange(entries, simPrev, simCurrent);
    if (!merged && entries.length > 0) {
      const latest = entries[0];
      merged = {
        prevVersion: simPrev,
        currentVersion: latest.version,
        date: latest.date,
        dateFormatted: latest.dateFormatted,
        releaseUrl: buildReleaseUrl(latest.version, latest.releaseUrl),
        versionsIncluded: [latest.version],
        actionRequired: [...latest.actionRequired],
        new: [...latest.new],
        improved: [...latest.improved],
        fixed: [...latest.fixed],
      };
    }
    if (!merged) return null;

    const actionRequired =
      previewMode === 'full' && merged.actionRequired.length === 0
        ? PREVIEW_SAMPLE_ACTION_REQUIRED.map((item) => ({ ...item }))
        : [...merged.actionRequired];

    return {
      ...merged,
      actionRequired,
      isPreview: true,
      isManual: false,
      shouldPersistOnDismiss: false,
    };
  }

  function evaluateOnStartup({ previewMode = '' } = {}) {
    const normalizedPreview = String(previewMode || '').trim().toLowerCase();
    if (normalizedPreview === 'standard' || normalizedPreview === 'full' || normalizedPreview === '1') {
      const payload = buildPreviewPayload(normalizedPreview === 'full' ? 'full' : 'standard');
      return {
        shouldShow: Boolean(payload),
        reason: normalizedPreview === 'full' ? 'preview_full' : 'preview',
        payload,
      };
    }

    const { exists, corrupted, state } = readState();

    // First install: silently persist currentVersion without showing the modal
    if (!exists) {
      writeState({
        lastSeenVersion: currentVersion,
        previousVersion: '',
        updatedAt: nowFn(),
      });
      return { shouldShow: false, reason: 'first_install', payload: null };
    }

    // Corrupted JSON state: safely recover without blocking startup or showing modal
    if (corrupted || !state) {
      writeState({
        lastSeenVersion: currentVersion,
        previousVersion: '',
        recoveredAt: nowFn(),
        updatedAt: nowFn(),
      });
      return { shouldShow: false, reason: 'recovered_corrupt_state', payload: null };
    }

    const baselineVersion = state.lastSeenVersion || state.pendingUpdateFrom;
    if (!baselineVersion) {
      writeState({
        lastSeenVersion: currentVersion,
        previousVersion: '',
        updatedAt: nowFn(),
      });
      return { shouldShow: false, reason: 'recovered_empty_version', payload: null };
    }

    const cmp = compareSemver(currentVersion, baselineVersion);

    // Same version
    if (cmp === 0) {
      if (state.pendingUpdateFrom) {
        writeState({
          lastSeenVersion: currentVersion,
          previousVersion: state.previousVersion || '',
          updatedAt: nowFn(),
        });
      }
      return { shouldShow: false, reason: 'same_version', payload: null };
    }

    // Downgrade: do not show modal and do not overwrite higher lastSeenVersion
    if (cmp < 0) {
      return { shouldShow: false, reason: 'downgrade', payload: null };
    }

    // Upgrade (currentVersion > baselineVersion)
    const entries = loadChangelogEntries(changelogPath, logFn);
    const merged = mergeChangelogForRange(entries, baselineVersion, currentVersion);

    // Hotfix / release with no changelog entries in range: silently advance lastSeenVersion
    if (!merged) {
      writeState({
        lastSeenVersion: currentVersion,
        previousVersion: baselineVersion,
        updatedAt: nowFn(),
      });
      return { shouldShow: false, reason: 'empty_changelog', payload: null };
    }

    // Do NOT update lastSeenVersion yet; only update after explicit user dismissal
    return {
      shouldShow: true,
      reason: 'upgrade',
      payload: {
        ...merged,
        isPreview: false,
        isManual: false,
        shouldPersistOnDismiss: true,
      },
    };
  }

  function getManualReopenPayload() {
    const entries = loadChangelogEntries(changelogPath, logFn);
    if (entries.length === 0) return null;

    const exact = entries.find((e) => compareSemver(e.version, currentVersion) === 0);
    const target = exact || entries[0];
    if (!target || countPayloadItems(target) === 0) return null;

    const { state } = readState();
    const recordedPrev =
      state &&
      state.previousVersion &&
      compareSemver(target.version, state.previousVersion) > 0
        ? state.previousVersion
        : '';

    return {
      prevVersion: recordedPrev,
      currentVersion: target.version,
      date: target.date,
      dateFormatted: target.dateFormatted,
      releaseUrl: buildReleaseUrl(target.version, target.releaseUrl),
      versionsIncluded: [target.version],
      actionRequired: [...target.actionRequired],
      new: [...target.new],
      improved: [...target.improved],
      fixed: [...target.fixed],
      isPreview: false,
      isManual: true,
      shouldPersistOnDismiss: false,
    };
  }

  function markDismissed(payload) {
    if (!payload || payload.shouldPersistOnDismiss !== true) {
      return false;
    }
    const prevVersion = sanitizeVersion(payload.prevVersion);
    return writeState({
      lastSeenVersion: currentVersion,
      previousVersion: prevVersion,
      dismissedAt: nowFn(),
      updatedAt: nowFn(),
    });
  }

  return {
    getStateFilePath,
    readState,
    writeState,
    recordPreUpdateVersion,
    evaluateOnStartup,
    getManualReopenPayload,
    markDismissed,
  };
}

module.exports = {
  STATE_FILENAME,
  GITHUB_RELEASES_ALLOWED_PREFIX,
  GITHUB_RELEASES_LATEST_URL,
  sanitizeVersion,
  parseSemver,
  compareSemver,
  formatIndonesianDate,
  isAllowedReleaseUrl,
  buildReleaseUrl,
  loadChangelogEntries,
  mergeChangelogForRange,
  resolvePreviewMode,
  createWhatsNewStore,
};
