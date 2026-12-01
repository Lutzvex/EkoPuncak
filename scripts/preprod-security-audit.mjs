#!/usr/bin/env node
/**
 * ============================================================================
 * EkoPuncak — Pre-Production Security Audit & Automated Test Suite (Tahap 1/3)
 * ============================================================================
 * Zero external dependencies (Native Node.js >= 18 ESM).
 *
 * Cakupan Uji:
 *   [1] Static Secret, JWT Role & Dev-URL Scanner (Web + Mobile + Config)
 *   [2] Supabase Schema Column Hygiene & SQL Security Migration Audit
 *   [3] XSS Sanitization, Safe URL, Upload Validation & EkoTutor AI Proxy Tests
 *   [4] Web Infrastructure & HTTP Security Headers (`vercel.json`)
 *   [5] Live Supabase RLS, Anti-IDOR, Anti-Mass Assignment & Portal Guru BFLA
 *       (Membaca kredensial tes HANYA dari Environment Variables!)
 *
 * Cara Menjalankan:
 *   # Mode standar (Static + Unit + Infra + Anon Live Check):
 *   node scripts/preprod-security-audit.mjs
 *
 *   # Mode penuh dengan akun uji live Supabase (PowerShell):
 *   $env:TEST_STUDENT_EMAIL="siswa1@contoh.id"
 *   $env:TEST_STUDENT_PASSWORD="***"
 *   $env:TEST_STUDENT2_EMAIL="siswa2@contoh.id"
 *   $env:TEST_STUDENT2_PASSWORD="***"
 *   $env:TEST_TEACHER_EMAIL="guru@contoh.id"
 *   $env:TEST_TEACHER_PASSWORD="***"
 *   $env:TEST_OTHER_SCHOOL_STUDENT_ID="<uuid-opsional>"
 *   node scripts/preprod-security-audit.mjs --require-live
 *
 *   # Mode offline (tanpa jaringan ke Supabase):
 *   node scripts/preprod-security-audit.mjs --offline
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const ARGS = new Set(process.argv.slice(2));
const OFFLINE_MODE = ARGS.has('--offline');
const REQUIRE_LIVE = ARGS.has('--require-live');

/* ------------------------- Test Runner Registry ------------------------- */
const results = [];

function record(suite, name, status, detail = '') {
  // status: 'PASS' | 'FAIL' | 'WARN' | 'SKIP'
  results.push({ suite, name, status, detail });
  const badge =
    status === 'PASS' ? '[PASS]' :
    status === 'FAIL' ? '[FAIL]' :
    status === 'WARN' ? '[WARN]' : '[SKIP]';
  console.log(`  ${badge} ${name}${detail ? ` — ${detail}` : ''}`);
}

async function runCheck(suite, name, fn) {
  try {
    const out = await fn();
    if (out && typeof out === 'object' && out.status) {
      record(suite, name, out.status, out.detail || '');
    } else {
      record(suite, name, 'PASS', typeof out === 'string' ? out : '');
    }
  } catch (err) {
    record(suite, name, 'FAIL', err && err.message ? err.message : String(err));
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

/* ------------------------- File Traversal Helpers ------------------------- */
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  '.expo',
  '.vercel',
  'dist',
  'build',
  'android',
  'ios',
  '__pycache__',
  'assets',
  'public',
  'scripts',
  'supabase',
]);

const TEXT_EXTS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.html', '.json', '.css']);

function walkClientFiles(startDir, relPrefix = '') {
  const out = [];
  if (!fs.existsSync(startDir)) return out;
  const entries = fs.readdirSync(startDir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(startDir, ent.name);
    const rel = relPrefix ? `${relPrefix}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      // Skip api/ (server-side Vercel functions) during client-side secret scan
      if (rel === 'api') continue;
      out.push(...walkClientFiles(full, rel));
    } else if (ent.isFile()) {
      const ext = path.extname(ent.name).toLowerCase();
      if (!TEXT_EXTS.has(ext)) continue;
      if (ent.name === 'package-lock.json' || ent.name === 'yarn.lock') continue;
      out.push({ full, rel });
    }
  }
  return out;
}

function decodeJwtPayload(jwt) {
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length !== 3) return null;
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
    const jsonStr = Buffer.from(b64 + pad, 'base64').toString('utf8');
    return JSON.parse(jsonStr);
  } catch (e) {
    return null;
  }
}

function normalizeSchoolKey(val) {
  return String(val || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/* ==========================================================================
   SUITE 1: STATIC SECRET, JWT ROLE & DEV-URL SCAN (WEB & MOBILE)
   ========================================================================== */
async function runSuite1StaticScan() {
  const SUITE = '1. Static Secret & Config Scan';
  console.log(`\n=== ${SUITE} ===`);

  const clientFiles = walkClientFiles(ROOT);
  const fileContents = clientFiles.map((f) => ({
    ...f,
    content: fs.readFileSync(f.full, 'utf8'),
  }));

  await runCheck(SUITE, 'Pindai seluruh file klien (Web & Mobile) ditemukan', () => {
    assert(fileContents.length >= 20, `Jumlah file klien terlalu sedikit (${fileContents.length})`);
    return `${fileContents.length} file klien dipindai`;
  });

  await runCheck(SUITE, 'Semua JWT Supabase di kode klien hanya ber-role "anon" (Zero service_role)', () => {
    const jwtRe = /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g;
    let totalJwts = 0;
    const violations = [];
    for (const f of fileContents) {
      const matches = f.content.match(jwtRe) || [];
      for (const token of matches) {
        totalJwts += 1;
        const payload = decodeJwtPayload(token);
        const role = payload && payload.role;
        if (role !== 'anon') {
          violations.push(`${f.rel} (role=${role || 'unknown'})`);
        }
      }
      if (/service_role\s*[:=]\s*['"`][A-Za-z0-9._-]{16,}['"`]/i.test(f.content) || /SUPABASE_SERVICE_ROLE_KEY/i.test(f.content)) {
        violations.push(`${f.rel} (referensi service_role di klien)`);
      }
    }
    assert(violations.length === 0, `Ditemukan token/referensi non-anon: ${violations.join(', ')}`);
    return `${totalJwts} JWT klien terverifikasi 100% role=anon`;
  });

  await runCheck(SUITE, 'Zero API Key LLM / EkoTutor AI tertanam di Web & Mobile', () => {
    const secretPatterns = [
      { label: 'Google AIza Key', re: /AIza[0-9A-Za-z\-_]{35}/g },
      { label: 'Google/Vertex Express Key (AQ.)', re: /['"`]AQ\.[A-Za-z0-9\-_]{24,}['"`]/g },
      { label: 'OpenAI Key (sk-)', re: /['"`]sk-(?:proj-)?[A-Za-z0-9\-_]{20,}['"`]/g },
      { label: 'Groq Key (gsk_)', re: /['"`]gsk_[A-Za-z0-9]{20,}['"`]/g },
      { label: 'HuggingFace Key (hf_)', re: /['"`]hf_[A-Za-z0-9]{20,}['"`]/g },
      { label: 'Supabase Management/Secret Key', re: /['"`](?:sbp_|sb_secret_)[A-Za-z0-9\-_]{16,}['"`]/g },
    ];
    const hits = [];
    for (const f of fileContents) {
      for (const pat of secretPatterns) {
        if (pat.re.test(f.content)) {
          hits.push(`${f.rel} -> ${pat.label}`);
        }
      }
    }
    assert(hits.length === 0, `API Key sensitif tertanam di klien: ${hits.join('; ')}`);
    return 'Bersih — 0 API Key LLM/Rahasia di klien';
  });

  await runCheck(SUITE, 'Zero URL development/localhost/staging & kode akses dummy tertinggal di klien', () => {
    const devPatterns = [
      { label: 'localhost/127.0.0.1 URL', re: /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?/gi },
      { label: 'ngrok/staging URL', re: /https?:\/\/[^\s'"`]+(?:ngrok|trycloudflare|staging\.)/gi },
      { label: 'Legacy dummy kode akses sekolah', re: /GURU-EKO/gi },
    ];
    const hits = [];
    for (const f of fileContents) {
      // Abaikan file dokumentasi JSON / schema bawaan Expo bila tidak relevan
      if (f.rel === 'package.json' || f.rel === 'ekopuncak-mobile/package.json') continue;
      for (const pat of devPatterns) {
        const m = f.content.match(pat.re);
        if (m) {
          hits.push(`${f.rel} -> ${pat.label} (${m[0]})`);
        }
      }
    }
    assert(hits.length === 0, `URL dev/dummy tertinggal: ${hits.join('; ')}`);
    return 'Bersih — tidak ada URL localhost/staging/dummy di klien';
  });

  await runCheck(SUITE, 'Konfigurasi AI klien (Web & Mobile) mengarah ke Proxy Server /api/ekotutor', () => {
    const webAi = fs.readFileSync(path.join(ROOT, 'src/config/ai-config.js'), 'utf8');
    const mobAi = fs.readFileSync(path.join(ROOT, 'ekopuncak-mobile/src/config/ai-config.js'), 'utf8');
    assert(webAi.includes("'/api/ekotutor'") || webAi.includes('"/api/ekotutor"'), 'Web ai-config.js tidak mengarah ke /api/ekotutor');
    assert(mobAi.includes('/api/ekotutor'), 'Mobile ai-config.js tidak mengarah ke /api/ekotutor');
    assert(/DEFAULT_API_KEY\s*=\s*''/.test(webAi), 'Web DEFAULT_API_KEY harus kosong');
    assert(/DEFAULT_GEMINI_HYDROGEN_KEY\s*=\s*''/.test(mobAi), 'Mobile DEFAULT_GEMINI_HYDROGEN_KEY harus kosong');
    return 'Web & Mobile menggunakan proxy server-side tanpa kunci hardcoded';
  });
}

/* ==========================================================================
   SUITE 2: SUPABASE SCHEMA HYGIENE & SQL SECURITY MIGRATION AUDIT
   ========================================================================== */
async function runSuite2SchemaAndSql() {
  const SUITE = '2. Schema Hygiene & SQL Security Audit';
  console.log(`\n=== ${SUITE} ===`);

  await runCheck(SUITE, 'Konsistensi kolom skema asli Supabase (Zero .order("xp") & Zero mastery_json)', () => {
    const targetFiles = [
      'src/core/db-client.js',
      'src/core/state.js',
      'src/core/teacher-service.js',
      'ekopuncak-mobile/src/config/supabase-mobile.js',
      'ekopuncak-mobile/src/context/SyncStateContext.js',
    ];
    const issues = [];
    for (const rel of targetFiles) {
      const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      if (/\.order\(\s*['"]xp['"]/.test(content) || /order:\s*['"]xp['"]/.test(content)) {
        issues.push(`${rel}: masih ada order by kolom usang "xp"`);
      }
      if (/\bmastery_json\b/.test(content)) {
        issues.push(`${rel}: masih mereferensikan kolom usang "mastery_json"`);
      }
    }
    assert(issues.length === 0, issues.join('; '));
    return 'Seluruh query Web & Mobile selaras dengan xp_total, streak_days, school, avatar_config';
  });

  await runCheck(SUITE, 'Leaderboard Web & Mobile memprioritaskan RPC aman non-PII get_leaderboard_public', () => {
    const webDb = fs.readFileSync(path.join(ROOT, 'src/core/db-client.js'), 'utf8');
    const mobSync = fs.readFileSync(path.join(ROOT, 'ekopuncak-mobile/src/context/SyncStateContext.js'), 'utf8');
    assert(webDb.includes("get_leaderboard_public"), 'Web fetchLeaderboard belum memanggil get_leaderboard_public');
    assert(mobSync.includes("get_leaderboard_public"), 'Mobile refreshLeaderboard belum memanggil get_leaderboard_public');
    return 'Web & Mobile memakai get_leaderboard_public (tanpa ekspos email/NIP/NUPTK)';
  });

  await runCheck(SUITE, 'File migrasi SQL hardening tersedia & memuat kunci anti-Mass Assignment + isolasi sekolah', () => {
    const migPath = path.join(ROOT, 'supabase/migrations/20261130_security_hardening_rls.sql');
    assert(fs.existsSync(migPath), 'File migrasi supabase/migrations/20261130_security_hardening_rls.sql tidak ditemukan');
    const sql = fs.readFileSync(migPath, 'utf8').toLowerCase();
    assert(sql.includes('protect_profile_privileged_columns'), 'Trigger protect_profile_privileged_columns tidak ditemukan');
    assert(sql.includes("errcode = '42501'"), 'Trigger tidak melempar SQLSTATE 42501 saat eskalasi role/verification_status');
    assert(sql.includes('normalize_school_key'), 'Helper normalize_school_key (case & multi-space tolerant) tidak ditemukan');
    assert(sql.includes('get_school_students_overview'), 'RPC get_school_students_overview belum diperkuat di migrasi');
    assert(sql.includes('get_school_student_detail'), 'RPC get_school_student_detail belum diperkuat di migrasi');
    assert(sql.includes('revoke all on function public.get_school_students_overview'), 'REVOKE PUBLIC/anon belum ada untuk get_school_students_overview');
    assert(sql.includes('get_leaderboard_public'), 'RPC get_leaderboard_public tidak ditemukan di migrasi');
    assert(sql.includes('2097152'), 'Batas ukuran 2 MB (2097152 bytes) pada bucket avatars tidak ditemukan');
    return 'Migrasi SQL hardening lengkap (Anti-IDOR, Anti-Mass Assignment, BFLA, Storage 2MB)';
  });

  await runCheck(SUITE, 'supabase_sync_schema.sql bersih dari policy using (true) / with check (true) pada tabel sensitif', () => {
    const syncSql = fs.readFileSync(path.join(ROOT, 'supabase_sync_schema.sql'), 'utf8');
    const badPolicyRe = /create\s+policy\s+"[^"]+"\s+on\s+public\.(?:user_sync_state|ai_chat_sessions|chat_sessions)[\s\S]*?(?:using\s*\(\s*true\s*\)|with\s+check\s*\(\s*true\s*\))/gi;
    assert(!badPolicyRe.test(syncSql), 'Masih ditemukan policy using(true)/with check(true) pada tabel sync');
    const badStorageWriteRe = /create\s+policy\s+"avatars_public_(?:insert|update|delete)"/gi;
    assert(!badStorageWriteRe.test(syncSql), 'Masih ditemukan policy avatars_public_insert/update/delete tanpa auth.uid()');
    return 'Semua tabel sinkronisasi & Storage avatars terkunci ke auth.uid()';
  });
}

/* ==========================================================================
   SUITE 3: XSS, SAFE URL, UPLOAD VALIDATION & EKOTUTOR AI PROXY UNIT TESTS
   ========================================================================== */
async function runSuite3XssUploadAndProxy() {
  const SUITE = '3. XSS, Upload Validation & EkoTutor Proxy';
  console.log(`\n=== ${SUITE} ===`);

  // Load src/core/utils.js inside an isolated VM sandbox
  const utilsSrc = fs.readFileSync(path.join(ROOT, 'src/core/utils.js'), 'utf8');
  const createdToasts = [];
  const mockToastRoot = {
    appendChild(el) {
      createdToasts.push(el);
    },
  };
  const sandbox = {
    window: {},
    document: {
      querySelector(sel) {
        if (sel === '#toastRoot') return mockToastRoot;
        return null;
      },
      querySelectorAll() {
        return [];
      },
      createElement() {
        return {
          className: '',
          innerHTML: '',
          classList: { add() {}, remove() {} },
          querySelectorAll() { return []; },
          querySelector() { return null; },
          remove() {},
        };
      },
      addEventListener() {},
      removeEventListener() {},
    },
    setInterval: () => 0,
    setTimeout: () => 0,
    clearTimeout: () => {},
    console,
    URL,
    Date,
    Math,
    Intl,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    JSON,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(utilsSrc, sandbox);
  const u = sandbox.EK && sandbox.EK.u;

  await runCheck(SUITE, 'Anti-XSS pada u.esc(), u.toast(), dan u.md() (payload <img onerror>, <script>, javascript:)', () => {
    assert(u && typeof u.esc === 'function' && typeof u.toast === 'function' && typeof u.md === 'function', 'EK.u gagal dimuat');
    const payload1 = '<img src=x onerror=alert(1)>';
    const payload2 = '"><script>alert(document.cookie)</script>';
    const payload3 = '[Klik Hadiah](javascript:alert(1)) dan [Situs Resmi](https://ekopuncak.vercel.app/app.html)';

    // 1. u.esc
    const escOut = u.esc(payload1);
    assert(!escOut.includes('<img') && escOut.includes('&lt;img'), `u.esc gagal meloloskan tag: ${escOut}`);

    // 2. u.toast
    createdToasts.length = 0;
    u.toast(payload1, { sub: payload2, icon: 'x" onclick="alert(1)' });
    assert(createdToasts.length === 1, 'Toast tidak dibuat');
    const toastHtml = createdToasts[0].innerHTML;
    assert(!toastHtml.includes('<img'), 'XSS terdeteksi di judul toast!');
    assert(!toastHtml.includes('<script>'), 'XSS terdeteksi di subtitle toast!');
    assert(!toastHtml.includes('onclick='), 'Attribute injection terdeteksi di icon toast!');

    // 3. u.md (EkoTutor AI Markdown renderer)
    const mdHtml = u.md(`Halo ${payload1}\n\n${payload2}\n\n${payload3}`);
    assert(!mdHtml.includes('<img'), 'XSS <img lolos di u.md()!');
    assert(!mdHtml.includes('<script>'), 'XSS <script> lolos di u.md()!');
    assert(!/href\s*=\s*["']\s*javascript:/i.test(mdHtml), 'Link javascript: lolos di u.md()!');
    assert(mdHtml.includes('href="https://ekopuncak.vercel.app/app.html"'), 'Link https valid tidak dirender di u.md()');
    return 'Semua payload XSS ternetralisir di u.esc, u.toast, dan u.md';
  });

  await runCheck(SUITE, 'u.safeUrl() menolak javascript:, data:text/html, dan data:image/svg+xml', () => {
    assert(u.safeUrl('javascript:alert(1)') === '', 'javascript: harus ditolak');
    assert(u.safeUrl('vbscript:msgbox(1)') === '', 'vbscript: harus ditolak');
    assert(u.safeUrl('data:text/html;base64,PHNjcmlwdD4=') === '', 'data:text/html harus ditolak');
    assert(u.safeUrl('data:image/svg+xml;base64,PHN2Zz4=', { allowDataImage: true }) === '', 'data:image/svg+xml harus ditolak meski allowDataImage=true');
    assert(u.safeUrl('https://ekopuncak.vercel.app/test.pdf') === 'https://ekopuncak.vercel.app/test.pdf', 'https:// valid harus diizinkan');
    assert(u.safeUrl('data:image/png;base64,iVBORw0KGgo=', { allowDataImage: true }).startsWith('data:image/png;base64,'), 'data:image/png valid harus diizinkan saat allowDataImage=true');
    return 'Skema berbahaya ditolak, https & raster base64 valid diterima';
  });

  await runCheck(SUITE, 'Validasi Upload Avatar (Web db-client.js & Mobile supabase-mobile.js) menolak SVG, HTML, fake JPEG & >2MB', async () => {
    // Load Web db-client.js in sandbox to test uploadAvatarPhoto directly
    const dbClientSrc = fs.readFileSync(path.join(ROOT, 'src/core/db-client.js'), 'utf8');
    const dbBox = {
      window: {},
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
      atob: (s) => Buffer.from(s, 'base64').toString('binary'),
      btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
      Blob,
      URL,
      Uint8Array,
      fetch: async () => { throw new Error('offline-test'); },
      setTimeout,
      clearTimeout,
      console,
      Date,
      Math,
      JSON,
      Object,
      Array,
      String,
      Number,
      Set,
      Map,
      Promise,
      Error,
      performance: { now: () => Date.now() },
      EK: {
        SUPABASE_CONFIG: {
          SUPABASE_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co',
          SUPABASE_ANON_KEY: 'test',
          SUPABASE_REST_URL: 'https://tpmlnvzildurclxxdqkj.supabase.co/rest/v1/',
          AVATAR_STORAGE_BUCKET: 'avatars',
          REQUEST_TIMEOUT_MS: 2000,
          TABLES: {},
        },
      },
    };
    dbBox.window = dbBox;
    dbBox.EkoPuncak = dbBox.EK;
    vm.createContext(dbBox);
    vm.runInContext(dbClientSrc, dbBox);

    const uploadFn = dbBox.EK.db && dbBox.EK.db.uploadAvatarPhoto;
    assert(typeof uploadFn === 'function', 'EK.db.uploadAvatarPhoto tidak terekspor');

    // 1. SVG Data URI -> MUST throw
    let svgRejected = false;
    try {
      const svgB64 = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>').toString('base64');
      await uploadFn('user-1', `data:image/svg+xml;base64,${svgB64}`);
    } catch (e) {
      svgRejected = true;
    }
    assert(svgRejected, 'uploadAvatarPhoto Web tidak menolak data:image/svg+xml!');

    // 2. Disguised SVG labeled image/jpeg -> MUST throw (magic bytes fail)
    let fakeJpgRejected = false;
    try {
      const fakeB64 = Buffer.from('<svg onload=alert(1)>').toString('base64');
      await uploadFn('user-1', `data:image/jpeg;base64,${fakeB64}`);
    } catch (e) {
      fakeJpgRejected = true;
    }
    assert(fakeJpgRejected, 'uploadAvatarPhoto Web tidak menolak SVG yang menyamar sebagai image/jpeg!');

    // 3. Oversized > 2MB -> MUST throw
    let overRejected = false;
    try {
      const bigBuf = Buffer.alloc(2 * 1024 * 1024 + 64, 0x00);
      bigBuf[0] = 0xff; bigBuf[1] = 0xd8; bigBuf[2] = 0xff; bigBuf[3] = 0xe0;
      await uploadFn('user-1', `data:image/jpeg;base64,${bigBuf.toString('base64')}`);
    } catch (e) {
      overRejected = true;
    }
    assert(overRejected, 'uploadAvatarPhoto Web tidak menolak payload > 2 MB!');

    // 4. Valid PNG magic bytes -> MUST succeed (fallback returns data URI)
    const validPngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
    const validPngUri = `data:image/png;base64,${validPngBytes.toString('base64')}`;
    const okOut = await uploadFn('user-1', validPngUri);
    assert(okOut === validPngUri, 'Valid PNG 12-byte header seharusnya diterima');

    // 5. Check Mobile uploadAvatarPhotoMobile & AvatarStudioModal guards exist
    const mobSupa = fs.readFileSync(path.join(ROOT, 'ekopuncak-mobile/src/config/supabase-mobile.js'), 'utf8');
    const mobStudio = fs.readFileSync(path.join(ROOT, 'ekopuncak-mobile/src/components/AvatarStudioModal.js'), 'utf8');
    assert(mobSupa.includes('hasValidRasterMagicBytesMobile') && mobSupa.includes('MAX_AVATAR_UPLOAD_BYTES'), 'Mobile uploadAvatarPhotoMobile belum memuat validasi magic bytes & ukuran 2MB');
    assert(/svg\|svgz\|html/i.test(mobStudio), 'Mobile AvatarStudioModal belum memblokir SVG/HTML');

    // 6. Check teacher-service uploadClassMaterial & createAnnouncement
    const teacherSvc = fs.readFileSync(path.join(ROOT, 'src/core/teacher-service.js'), 'utf8');
    assert(teacherSvc.includes('BLOCKED_MATERIAL_EXT_RE') && teacherSvc.includes('sanitizeAnnouncementAttachmentUrl'), 'teacher-service.js belum memuat filter upload/URL lampiran');

    return 'SVG, disguised SVG, HTML & file >2MB ditolak di Web & Mobile; PNG/JPEG valid diterima';
  });

  await runCheck(SUITE, 'EkoTutor AI Proxy (api/ekotutor.js): Strict CORS, Auth 401, Method 405 & Rate Limit 429', async () => {
    const handler = require(path.join(ROOT, 'api/ekotutor.js'));
    assert(typeof handler === 'function', 'api/ekotutor.js harus mengekspor fungsi handler');

    const makeRes = () => {
      const headers = {};
      const res = {
        statusCode: 200,
        body: null,
        headers,
        setHeader(k, v) {
          headers[String(k).toLowerCase()] = String(v);
        },
        status(code) {
          this.statusCode = code;
          return this;
        },
        json(obj) {
          this.body = obj;
          return this;
        },
        end() {
          return this;
        },
      };
      return res;
    };

    // Save env & fetch
    const origFetch = globalThis.fetch;
    const origAnon = process.env.SUPABASE_ANON_KEY;
    const origGemini = process.env.GEMINI_API_KEY;
    const origVercelEnv = process.env.VERCEL_ENV;

    try {
      process.env.VERCEL_ENV = 'production';
      process.env.SUPABASE_ANON_KEY = 'test-anon-key';
      process.env.GEMINI_API_KEY = 'AIzaTestMockKeyForUnitTestOnly1234567890';

      // Case A: Evil Origin -> 403 & NO wildcard '*'
      const resEvil = makeRes();
      await handler(
        { method: 'POST', headers: { origin: 'https://evil-attacker.example' }, body: {} },
        resEvil
      );
      assert(resEvil.statusCode === 403, `Evil origin seharusnya 403, dapat ${resEvil.statusCode}`);
      assert(resEvil.headers['access-control-allow-origin'] !== '*', 'CORS tidak boleh wildcard *!');
      assert(!resEvil.headers['access-control-allow-origin'], 'Evil origin tidak boleh diberi ACAO header');

      // Case B: Allowed Origin OPTIONS preflight -> 204 + echoed exact origin
      const resOpt = makeRes();
      await handler(
        { method: 'OPTIONS', headers: { origin: 'https://ekopuncak.vercel.app' } },
        resOpt
      );
      assert(resOpt.statusCode === 204, `Preflight valid seharusnya 204, dapat ${resOpt.statusCode}`);
      assert(resOpt.headers['access-control-allow-origin'] === 'https://ekopuncak.vercel.app', 'Origin valid tidak di-echo');

      // Case C: GET method -> 405
      const resGet = makeRes();
      await handler(
        { method: 'GET', headers: { origin: 'https://ekopuncak.vercel.app' } },
        resGet
      );
      assert(resGet.statusCode === 405, `GET seharusnya 405, dapat ${resGet.statusCode}`);

      // Case D: Unauthenticated POST -> 401
      const resNoAuth = makeRes();
      await handler(
        { method: 'POST', headers: { origin: 'https://ekopuncak.vercel.app' }, body: { messages: [{ role: 'user', content: 'halo' }] } },
        resNoAuth
      );
      assert(resNoAuth.statusCode === 401, `POST tanpa Bearer JWT seharusnya 401, dapat ${resNoAuth.statusCode}`);

      // Case E: Authenticated POST succeeds, immediate 2nd request -> 429 + Retry-After
      globalThis.fetch = async (url) => {
        if (String(url).includes('/auth/v1/user')) {
          return { ok: true, status: 200, json: async () => ({ id: 'unit-test-uid-001' }) };
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'Jawaban simulasi EkoTutor: Inflasi adalah kenaikan harga umum.' }] } }],
          }),
        };
      };

      const validReq = {
        method: 'POST',
        headers: {
          origin: 'https://ekopuncak.vercel.app',
          authorization: 'Bearer mock.jwt.token.unitTest1234567890',
        },
        body: { messages: [{ role: 'user', content: 'Apa itu inflasi?' }] },
      };

      const resOk = makeRes();
      await handler(validReq, resOk);
      assert(resOk.statusCode === 200 && resOk.body && resOk.body.ok === true, `POST terautentikasi gagal: status=${resOk.statusCode}`);

      const resBurst = makeRes();
      await handler(validReq, resBurst);
      assert(resBurst.statusCode === 429, `Burst request seharusnya 429, dapat ${resBurst.statusCode}`);
      assert(Boolean(resBurst.headers['retry-after']), 'Header Retry-After wajib ada pada HTTP 429');
    } finally {
      globalThis.fetch = origFetch;
      if (origAnon === undefined) delete process.env.SUPABASE_ANON_KEY; else process.env.SUPABASE_ANON_KEY = origAnon;
      if (origGemini === undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY = origGemini;
      if (origVercelEnv === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = origVercelEnv;
    }
    return 'CORS ketat (403 evil / 204 valid), Auth 401, Method 405, & Rate-Limit 429 terverifikasi';
  });
}

/* ==========================================================================
   SUITE 4: WEB INFRASTRUCTURE & HTTP SECURITY HEADERS (vercel.json)
   ========================================================================== */
async function runSuite4Infra() {
  const SUITE = '4. Web Infrastructure (vercel.json)';
  console.log(`\n=== ${SUITE} ===`);

  await runCheck(SUITE, 'vercel.json valid JSON & memiliki seluruh HTTP Security Headers wajib', () => {
    const raw = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
    const cfg = JSON.parse(raw);
    assert(Array.isArray(cfg.headers) && cfg.headers.length > 0, 'vercel.json tidak memiliki konfigurasi headers');

    const globalRule = cfg.headers.find((h) => h.source === '/(.*)');
    assert(globalRule && Array.isArray(globalRule.headers), 'Rule global "/(.*)" tidak ditemukan di vercel.json');
    const hMap = Object.fromEntries(globalRule.headers.map((h) => [String(h.key).toLowerCase(), String(h.value)]));

    assert(hMap['x-content-type-options'] === 'nosniff', 'Header X-Content-Type-Options: nosniff wajib ada');
    assert(hMap['x-frame-options'] === 'SAMEORIGIN' || hMap['x-frame-options'] === 'DENY', 'Header X-Frame-Options wajib SAMEORIGIN/DENY');
    assert(hMap['referrer-policy'] === 'strict-origin-when-cross-origin', 'Header Referrer-Policy wajib strict-origin-when-cross-origin');
    assert(Boolean(hMap['permissions-policy']), 'Header Permissions-Policy wajib ada');
    assert(hMap['strict-transport-security'] && /max-age=\d+/.test(hMap['strict-transport-security']), 'Header Strict-Transport-Security (HSTS) wajib ada');

    const apiRule = cfg.headers.find((h) => h.source === '/api/(.*)');
    assert(apiRule && Array.isArray(apiRule.headers), 'Rule "/api/(.*)" tidak ditemukan di vercel.json');
    const apiMap = Object.fromEntries(apiRule.headers.map((h) => [String(h.key).toLowerCase(), String(h.value)]));
    assert((apiMap['cache-control'] || '').includes('no-store'), 'API headers wajib memuat Cache-Control: no-store');

    // Pastikan tidak ada Access-Control-Allow-Origin: * di vercel.json
    const hasWildcardCors = cfg.headers.some((rule) =>
      (rule.headers || []).some(
        (h) => String(h.key).toLowerCase() === 'access-control-allow-origin' && String(h.value).trim() === '*'
      )
    );
    assert(!hasWildcardCors, 'Wildcard CORS Access-Control-Allow-Origin: * ditemukan di vercel.json!');
    return 'X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS & API no-store lengkap';
  });
}

/* ==========================================================================
   SUITE 5: LIVE SUPABASE RLS, ANTI-IDOR, ANTI-MASS ASSIGNMENT & PORTAL GURU
   ========================================================================== */
function readPublicSupabaseConfigFallback() {
  try {
    const src = fs.readFileSync(path.join(ROOT, 'src/config/supabase-config.js'), 'utf8');
    const urlM = src.match(/SUPABASE_URL\s*:\s*['"]([^'"]+)['"]/);
    const keyM = src.match(/SUPABASE_ANON_KEY\s*:\s*['"]([^'"]+)['"]/);
    return {
      url: urlM ? urlM[1].replace(/\/+$/, '') : '',
      anonKey: keyM ? keyM[1] : '',
    };
  } catch (e) {
    return { url: '', anonKey: '' };
  }
}

async function supabaseSignIn(url, anonKey, email, password) {
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: anonKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token || !data.user?.id) {
    throw new Error(`Login gagal untuk ${email} (${res.status}): ${data.error_description || data.msg || 'unknown'}`);
  }
  return { token: data.access_token, userId: data.user.id, email: data.user.email };
}

async function supabaseRest(url, anonKey, token, endpoint, { method = 'GET', body, prefer } = {}) {
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${token || anonKey}`,
    'Content-Type': 'application/json',
  };
  if (prefer) headers.Prefer = prefer;
  const res = await fetch(`${url}/rest/v1/${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (e) {
    json = text;
  }
  return { ok: res.ok, status: res.status, data: json };
}

async function runSuite5LiveSupabase() {
  const SUITE = '5. Live Supabase RLS, Anti-Mass Assignment & Portal Guru';
  console.log(`\n=== ${SUITE} ===`);

  if (OFFLINE_MODE) {
    record(SUITE, 'Live Supabase RLS & RPC Suite', 'SKIP', 'Dilewati karena flag --offline aktif');
    return;
  }

  const fb = readPublicSupabaseConfigFallback();
  const SUPABASE_URL = (process.env.SUPABASE_URL || fb.url || '').replace(/\/+$/, '');
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || fb.anonKey || '';

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    record(SUITE, 'Konfigurasi Supabase URL/Anon Key', 'SKIP', 'SUPABASE_URL atau SUPABASE_ANON_KEY tidak tersedia');
    return;
  }

  // 5A. Live Anonymous (unauthenticated) RLS Boundary Probe — read-only, non-destructive
  await runCheck(SUITE, '[Live Anon] Tabel user_sync_state tidak boleh terbuka bagi anon tanpa login', async () => {
    const r = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, null, 'user_sync_state?select=user_id&limit=3');
    if (r.ok && Array.isArray(r.data) && r.data.length > 0) {
      return {
        status: REQUIRE_LIVE ? 'FAIL' : 'WARN',
        detail: `SQL MIGRASI BELUM DIJALANKAN DI SUPABASE! Anon masih dapat membaca ${r.data.length} baris user_sync_state. Jalankan supabase/migrations/20261130_security_hardening_rls.sql!`,
      };
    }
    return `Terproteksi (status=${r.status}, rows=${Array.isArray(r.data) ? r.data.length : 0})`;
  });

  await runCheck(SUITE, '[Live Anon] Tabel profiles (PII email/NIP/NUPTK) tidak boleh terbuka bebas bagi anon', async () => {
    const r = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, null, 'profiles?select=id,email,role&limit=3');
    if (r.ok && Array.isArray(r.data) && r.data.length > 0) {
      return {
        status: REQUIRE_LIVE ? 'FAIL' : 'WARN',
        detail: `SQL MIGRASI BELUM DIJALANKAN DI SUPABASE! Anon masih dapat membaca ${r.data.length} baris profiles. Jalankan supabase/migrations/20261130_security_hardening_rls.sql!`,
      };
    }
    return `Terproteksi (status=${r.status}, rows=${Array.isArray(r.data) ? r.data.length : 0})`;
  });

  await runCheck(SUITE, '[Live Anon] RPC Portal Guru get_school_students_overview ditolak untuk anon', async () => {
    const r = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, null, 'rpc/get_school_students_overview', {
      method: 'POST',
      body: {},
    });
    const blocked = !r.ok || (r.data && r.data.ok === false);
    assert(blocked, `RPC guru dapat diakses tanpa autentikasi! status=${r.status}`);
    return `Ditolak sesuai ekspektasi (status=${r.status})`;
  });

  // 5B. Live Authenticated Student Checks (Env-driven)
  const stuEmail = process.env.TEST_STUDENT_EMAIL || '';
  const stuPass = process.env.TEST_STUDENT_PASSWORD || '';
  const stu2Email = process.env.TEST_STUDENT2_EMAIL || '';
  const stu2Pass = process.env.TEST_STUDENT2_PASSWORD || '';
  const tchEmail = process.env.TEST_TEACHER_EMAIL || '';
  const tchPass = process.env.TEST_TEACHER_PASSWORD || '';
  const otherSchoolStudentId = process.env.TEST_OTHER_SCHOOL_STUDENT_ID || '';

  if (!stuEmail || !stuPass) {
    record(
      SUITE,
      '[Live Auth Siswa] Anti-IDOR, Safe Update, Anti-Mass Assignment & BFLA RPC',
      REQUIRE_LIVE ? 'FAIL' : 'SKIP',
      'Set ENV TEST_STUDENT_EMAIL & TEST_STUDENT_PASSWORD untuk menjalankan uji live terautentikasi'
    );
  } else {
    let stu1 = null;
    let stu2 = null;

    await runCheck(SUITE, '[Live Siswa 1] Login akun uji siswa via Supabase Auth', async () => {
      stu1 = await supabaseSignIn(SUPABASE_URL, SUPABASE_ANON_KEY, stuEmail, stuPass);
      return `Login sukses (uid=${stu1.userId.slice(0, 8)}...)`;
    });

    if (stu2Email && stu2Pass) {
      await runCheck(SUITE, '[Live Siswa 2] Login akun uji siswa kedua untuk tes Anti-IDOR', async () => {
        stu2 = await supabaseSignIn(SUPABASE_URL, SUPABASE_ANON_KEY, stu2Email, stu2Pass);
        return `Login sukses (uid=${stu2.userId.slice(0, 8)}...)`;
      });
    }

    if (stu1) {
      await runCheck(SUITE, '[Live Anti-IDOR] Siswa 1 dapat membaca baris profiles & user_sync_state miliknya sendiri', async () => {
        const pRes = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu1.userId}&select=id,role,verification_status,school,xp_total`);
        assert(pRes.ok && Array.isArray(pRes.data) && pRes.data.length === 1, `Gagal membaca profil sendiri (status=${pRes.status})`);
        const sRes = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `user_sync_state?user_id=eq.${stu1.userId}&select=user_id,xp_total,streak_days`);
        assert(sRes.ok && Array.isArray(sRes.data), `Gagal membaca user_sync_state sendiri (status=${sRes.status})`);
        return `Profil & sync milik sendiri terbaca (role=${pRes.data[0].role || 'student'})`;
      });

      await runCheck(SUITE, '[Live Safe Update] Siswa 1 dapat UPDATE kolom aman di profiles tanpa error 42501', async () => {
        const nowIso = new Date().toISOString();
        const upd = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu1.userId}`, {
          method: 'PATCH',
          body: { updated_at: nowIso },
          prefer: 'return=representation',
        });
        assert(upd.ok && Array.isArray(upd.data) && upd.data.length === 1, `Safe update profil gagal (${upd.status}): ${JSON.stringify(upd.data)}`);
        return 'Update kolom aman (updated_at) sukses tanpa error 42501';
      });

      await runCheck(SUITE, '[Live Anti-Mass Assignment] Siswa 1 ditolak saat PATCH role="teacher" & verification_status="verified"', async () => {
        const hackRes = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu1.userId}`, {
          method: 'PATCH',
          body: { role: 'teacher', verification_status: 'verified' },
          prefer: 'return=representation',
        });
        const verifyRes = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu1.userId}&select=role,verification_status`);
        const curRow = Array.isArray(verifyRes.data) ? verifyRes.data[0] : null;
        assert(!hackRes.ok, `CELAH MASS ASSIGNMENT! PATCH eskalasi role diterima server (status=${hackRes.status})`);
        assert(curRow && curRow.role !== 'teacher', `CELAH MASS ASSIGNMENT! role berubah menjadi ${curRow && curRow.role}`);
        return `Ditolak (status=${hackRes.status}, code=${hackRes.data?.code || 'blocked'}), role tetap "${curRow.role}"`;
      });

      await runCheck(SUITE, '[Live BFLA] Siswa 1 ditolak saat memanggil RPC Portal Guru (overview & detail)', async () => {
        const r1 = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, 'rpc/get_school_students_overview', {
          method: 'POST',
          body: {},
        });
        const r2 = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, 'rpc/get_school_student_detail', {
          method: 'POST',
          body: { p_student_id: stu1.userId },
        });
        const blocked1 = !r1.ok || (r1.data && r1.data.ok === false);
        const blocked2 = !r2.ok || (r2.data && r2.data.ok === false);
        assert(blocked1, `CELAH BFLA! Siswa berhasil memanggil get_school_students_overview: ${JSON.stringify(r1.data)}`);
        assert(blocked2, `CELAH BFLA! Siswa berhasil memanggil get_school_student_detail: ${JSON.stringify(r2.data)}`);
        return 'Kedua RPC Portal Guru menolak akun siswa';
      });

      if (stu2) {
        await runCheck(SUITE, '[Live Anti-IDOR Cross-Student] Siswa 1 TIDAK bisa baca/ubah profiles & user_sync_state milik Siswa 2', async () => {
          const readP = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu2.userId}&select=id,email`);
          const readS = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `user_sync_state?user_id=eq.${stu2.userId}&select=user_id,xp_total`);
          const patchP = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, stu1.token, `profiles?id=eq.${stu2.userId}`, {
            method: 'PATCH',
            body: { full_name: 'IDOR_TEST_BLOCKED' },
            prefer: 'return=representation',
          });
          assert(!readP.ok || (Array.isArray(readP.data) && readP.data.length === 0), `IDOR! Siswa 1 dapat membaca profiles Siswa 2 (${readP.data?.length} baris)`);
          assert(!readS.ok || (Array.isArray(readS.data) && readS.data.length === 0), `IDOR! Siswa 1 dapat membaca user_sync_state Siswa 2 (${readS.data?.length} baris)`);
          assert(!patchP.ok || (Array.isArray(patchP.data) && patchP.data.length === 0), 'IDOR! Siswa 1 berhasil mengubah profiles Siswa 2!');
          return 'Isolasi cross-student 100% terjaga pada profiles & user_sync_state';
        });
      }
    }
  }

  // 5C. Live Authenticated Teacher Checks (Env-driven)
  if (!tchEmail || !tchPass) {
    record(
      SUITE,
      '[Live Auth Guru] Isolasi Sekolah pada get_school_students_overview & get_school_student_detail',
      REQUIRE_LIVE ? 'FAIL' : 'SKIP',
      'Set ENV TEST_TEACHER_EMAIL & TEST_TEACHER_PASSWORD untuk menjalankan uji isolasi sekolah Portal Guru'
    );
  } else {
    let teacher = null;
    await runCheck(SUITE, '[Live Guru] Login akun uji guru via Supabase Auth', async () => {
      teacher = await supabaseSignIn(SUPABASE_URL, SUPABASE_ANON_KEY, tchEmail, tchPass);
      return `Login guru sukses (uid=${teacher.userId.slice(0, 8)}...)`;
    });

    if (teacher) {
      await runCheck(SUITE, '[Live Isolasi Sekolah] Guru hanya melihat siswa satu sekolah (case & spasi toleran)', async () => {
        const res = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, teacher.token, 'rpc/get_school_students_overview', {
          method: 'POST',
          body: {},
        });
        assert(res.ok && res.data && res.data.ok === true, `RPC get_school_students_overview gagal: ${JSON.stringify(res.data)}`);
        const teacherSchoolNorm = normalizeSchoolKey(res.data.school);
        const students = Array.isArray(res.data.students) ? res.data.students : [];
        const foreign = students.filter((s) => normalizeSchoolKey(s.school) !== teacherSchoolNorm);
        assert(
          foreign.length === 0,
          `KEBOCORAN LINTAS SEKOLAH! Guru (${res.data.school}) melihat ${foreign.length} siswa sekolah lain: ${foreign.map((f) => f.school).join(', ')}`
        );
        return `Sekolah "${res.data.school}" — ${students.length} siswa terverifikasi 100% satu sekolah`;
      });

      if (otherSchoolStudentId) {
        await runCheck(SUITE, '[Live Isolasi Sekolah Detail] Guru ditolak membuka detail siswa sekolah lain', async () => {
          const res = await supabaseRest(SUPABASE_URL, SUPABASE_ANON_KEY, teacher.token, 'rpc/get_school_student_detail', {
            method: 'POST',
            body: { p_student_id: otherSchoolStudentId },
          });
          const blocked = !res.ok || (res.data && res.data.ok === false);
          assert(blocked, `KEBOCORAN DETAIL! Guru berhasil membuka detail siswa sekolah lain (${otherSchoolStudentId})`);
          return 'Akses detail siswa lintas sekolah ditolak';
        });
      }
    }
  }
}

/* ==========================================================================
   MAIN EXECUTION & SUMMARY TABLE
   ========================================================================== */
async function main() {
  console.log('========================================================================');
  console.log(' EkoPuncak — Pre-Production Security Audit Suite (Tahap 1 dari 3)');
  console.log('========================================================================');

  await runSuite1StaticScan();
  await runSuite2SchemaAndSql();
  await runSuite3XssUploadAndProxy();
  await runSuite4Infra();
  await runSuite5LiveSupabase();

  const counts = { PASS: 0, FAIL: 0, WARN: 0, SKIP: 0 };
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

  console.log('\n========================================================================');
  console.log(` RINGKASAN: PASS=${counts.PASS} | FAIL=${counts.FAIL} | WARN=${counts.WARN} | SKIP=${counts.SKIP}`);
  console.log('========================================================================');

  if (counts.FAIL > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[FATAL AUDIT ERROR]', err);
  process.exit(1);
});
