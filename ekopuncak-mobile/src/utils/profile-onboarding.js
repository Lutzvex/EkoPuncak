// Shared profile onboarding helpers (100% parity with Web src/utils/profile-onboarding.js)

export const VALID_GRADES = Object.freeze([10, 11, 12]);

const SCHOOL_ACRONYMS = Object.freeze({
  sman: 'SMAN',
  smas: 'SMAS',
  sma: 'SMA',
  smak: 'SMAK',
  smkn: 'SMKN',
  smks: 'SMKS',
  smk: 'SMK',
  smun: 'SMUN',
  smu: 'SMU',
  man: 'MAN',
  mas: 'MAS',
  ma: 'MA',
  smpn: 'SMPN',
  smps: 'SMPS',
  smp: 'SMP',
  mtsn: 'MTsN',
  mts: 'MTS',
  sdn: 'SDN',
  sdit: 'SDIT',
  smpit: 'SMPIT',
  smait: 'SMAIT',
  smkit: 'SMKIT',
  it: 'IT',
  dki: 'DKI',
  bpk: 'BPK',
  pgri: 'PGRI',
  upi: 'UPI',
  uin: 'UIN',
  bsd: 'BSD',
  ic: 'IC',
  bopkri: 'BOPKRI',
  yppk: 'YPPK',
  gis: 'GIS',
  ct: 'CT',
  mh: 'MH',
  wr: 'WR',
  ii: 'II',
  iii: 'III',
  iv: 'IV',
  vi: 'VI',
  vii: 'VII',
  viii: 'VIII',
  ix: 'IX',
});

const LOWERCASE_CONNECTORS = new Set(['dan', 'di', 'ke', 'dari', 'yang']);

const PLACEHOLDER_SCHOOLS = new Set([
  '-',
  '--',
  '---',
  'belum diisi',
  'belum ada',
  'belum diatur',
  'umum',
  'n/a',
  'na',
  'test',
  'testing',
  'none',
  'null',
  'undefined',
  'tidak ada',
  'kosong',
  'unknown',
  'default',
  'isi sekolah',
  'nama sekolah',
  'sma indonesia',
  'sekolah indonesia',
]);

const JOINED_ACRONYM_NUM_RE =
  /^(sman|smas|sma|smak|smkn|smks|smk|man|mas|ma|smpn|smps|smp|mtsn|mts)(\d+[a-z]?)$/i;

function formatWordSegment(segment, isFirstWord) {
  if (!segment) return '';
  const match = segment.match(/^([^A-Za-z0-9]*)([A-Za-z0-9]+)([^A-Za-z0-9]*)$/);
  if (!match) return segment;

  const prefix = match[1];
  const core = match[2];
  const suffix = match[3];
  const lower = core.toLowerCase();

  if (Object.prototype.hasOwnProperty.call(SCHOOL_ACRONYMS, lower)) {
    return prefix + SCHOOL_ACRONYMS[lower] + suffix;
  }

  if (/^\d+[a-z]?$/i.test(core)) {
    return prefix + core.toUpperCase() + suffix;
  }

  if (!isFirstWord && LOWERCASE_CONNECTORS.has(lower)) {
    return prefix + lower + suffix;
  }

  return prefix + lower.charAt(0).toUpperCase() + lower.slice(1) + suffix;
}

function formatCompoundToken(token, isFirstWord) {
  const joined = token.match(JOINED_ACRONYM_NUM_RE);
  if (joined) {
    const acr = SCHOOL_ACRONYMS[joined[1].toLowerCase()] || joined[1].toUpperCase();
    return `${acr} ${joined[2].toUpperCase()}`;
  }

  const parts = token.split(/([-/])/);
  let out = '';
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (part === '-' || part === '/') {
      out += part;
    } else {
      out += formatWordSegment(part, isFirstWord && i === 0);
    }
  }
  return out;
}

export function normalizeSchoolName(raw) {
  const collapsed = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
  if (!collapsed) return '';

  const tokens = collapsed.split(' ');
  const formatted = tokens.map((tok, idx) => formatCompoundToken(tok, idx === 0));
  return formatted.join(' ').replace(/\s+/g, ' ').trim();
}

export function isValidSchoolName(raw) {
  const clean = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 4) return false;
  if (/^\d+$/.test(clean)) return false;
  if (!/[A-Za-z]/.test(clean)) return false;

  const lower = clean.toLowerCase();
  if (PLACEHOLDER_SCHOOLS.has(lower)) return false;
  return true;
}

export function parseValidGrade(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && VALID_GRADES.includes(raw) ? raw : null;
  }
  const direct = Number(raw);
  if (Number.isInteger(direct) && VALID_GRADES.includes(direct)) {
    return direct;
  }
  const str = String(raw).trim();
  if (!str) return null;
  const match = str.match(/^(?:kelas|grade|k)?[\s_-]*(10|11|12)(?:\b.*)?$/i);
  if (match) {
    const parsed = Number(match[1]);
    if (VALID_GRADES.includes(parsed)) return parsed;
  }
  return null;
}

export function resolveGradeWithFallback(candidates = [], fallback = 11) {
  if (Array.isArray(candidates)) {
    for (let i = 0; i < candidates.length; i += 1) {
      const parsed = parseValidGrade(candidates[i]);
      if (parsed !== null) return parsed;
    }
  }
  return parseValidGrade(fallback) ?? 11;
}

export function isValidStudentGrade(grade) {
  return parseValidGrade(grade) !== null;
}

/**
 * Call ONLY after the server profile fetch succeeded.
 * Never call on network error; show an error + retry state instead.
 */
export function needsProfileOnboarding(profile) {
  if (!profile || typeof profile !== 'object') return true;
  if (profile.profile_completed !== true) return true;

  const school = profile.school != null ? profile.school : (profile.school_name || '');
  if (!isValidSchoolName(school)) return true;

  const role = String(profile.role || 'student').toLowerCase().trim();
  if (role !== 'teacher') {
    const grade = profile.grade != null ? profile.grade : profile.kelas;
    if (!isValidStudentGrade(grade)) return true;
  }

  return false;
}

export function evaluateProfileGateResult(fetchResult) {
  if (!fetchResult || fetchResult.ok !== true) {
    return {
      status: 'error',
      needsOnboarding: false,
      profile: null,
      error:
        (fetchResult && fetchResult.error) ||
        'Gagal memuat profil dari server. Periksa koneksi internet Anda lalu coba lagi.',
    };
  }

  const profile = fetchResult.profile || null;
  const needs = needsProfileOnboarding(profile);
  return {
    status: needs ? 'needs_onboarding' : 'complete',
    needsOnboarding: needs,
    profile,
    error: null,
  };
}

export async function fetchSchoolSuggestions(queryText, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const q = String(queryText == null ? '' : queryText).replace(/\s+/g, ' ').trim();
  const limit = Math.max(1, Math.min(10, Number(opts.limit) || 10));
  const client = opts.client;

  if (!client || typeof client.rpc !== 'function') {
    return { ok: false, schools: [], error: 'Klien database belum siap.' };
  }

  try {
    const result = await client.rpc('get_school_suggestions', { query_text: q });
    if (result && result.error) {
      return {
        ok: false,
        schools: [],
        error: result.error.message || 'Gagal memuat saran sekolah.',
      };
    }

    const rows = Array.isArray(result && result.data) ? result.data : [];
    const seen = new Set();
    const schools = [];

    for (let i = 0; i < rows.length && schools.length < limit; i += 1) {
      const item = rows[i];
      const rawSchool = typeof item === 'string' ? item : (item && item.school) || '';
      const normalized = normalizeSchoolName(rawSchool);
      if (!isValidSchoolName(normalized)) continue;
      const key = normalized.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      schools.push(normalized);
    }

    return { ok: true, schools, error: null };
  } catch (err) {
    return {
      ok: false,
      schools: [],
      error: (err && err.message) || 'Gagal memuat saran sekolah.',
    };
  }
}
