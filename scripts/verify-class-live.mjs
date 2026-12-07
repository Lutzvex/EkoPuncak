// E2E verification for EkoPuncak v1.5.1 Integrated Class Live & Auto-Attendance
// Runs headless Chrome/Edge via CDP against a local static server with deterministic
// Supabase query/RPC/Realtime mocks.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assert = (cond, msg) => {
  if (!cond) throw new Error(msg || 'Assertion failed');
};

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const parsed = new URL(req.url || '/', 'http://127.0.0.1');
      let p = decodeURIComponent(parsed.pathname);
      if (p === '/') p = '/app.html';
      const rel = path.normalize(p).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
      const fp = path.join(ROOT, rel);
      if (!fp.startsWith(ROOT) || !fs.existsSync(fp) || !fs.statSync(fp).isFile()) {
        res.writeHead(404);
        res.end('404');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      });
      fs.createReadStream(fp).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () =>
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` })
    );
  });
}

function findBrowser() {
  const list = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const x of list) {
    if (fs.existsSync(x)) return x;
  }
  throw new Error('Browser Chrome/Edge tidak ditemukan. Set CHROME_PATH bila perlu.');
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', res);
      this.ws.addEventListener('error', rej);
      this.ws.addEventListener('message', (ev) => {
        const m = JSON.parse(String(ev.data));
        if (m.id && this.pending.has(m.id)) {
          const { r, j } = this.pending.get(m.id);
          this.pending.delete(m.id);
          if (m.error) j(new Error(m.error.message));
          else r(m.result);
        } else if (m.method) {
          (this.listeners.get(m.method) || []).forEach((fn) => fn(m.params || {}));
        }
      });
    });
  }
  on(m, fn) {
    if (!this.listeners.has(m)) this.listeners.set(m, []);
    this.listeners.get(m).push(fn);
  }
  send(method, params = {}) {
    return new Promise((r, j) => {
      const id = this.id++;
      this.pending.set(id, { r, j });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(fn, ...args) {
    const expression = `(${fn.toString()})(${args.map((a) => JSON.stringify(a)).join(',')})`;
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
    }
    return res.result?.value;
  }
  close() {
    try {
      this.ws.close();
    } catch (e) {}
  }
}

async function main() {
  console.log('========================================================================');
  console.log(' EkoPuncak v1.5.1 — Verifikasi E2E Kelas Live & Absensi Otomatis');
  console.log('========================================================================');

  // Verify SQL migration & Electron desktop handler exist and contain expected guards
  const sqlText = fs.readFileSync(path.join(ROOT, 'supabase', 'migration_v151_class_live.sql'), 'utf8');
  assert(sqlText.includes('class_live_sessions'), 'Migrasi SQL tidak berisi tabel class_live_sessions');
  assert(sqlText.includes('class_live_attendance'), 'Migrasi SQL tidak berisi tabel class_live_attendance');
  assert(sqlText.includes('get_class_live_attendance'), 'Migrasi SQL tidak berisi RPC get_class_live_attendance');
  assert(sqlText.includes('record_live_attendance'), 'Migrasi SQL tidak berisi RPC record_live_attendance');
  assert(/replica identity full/i.test(sqlText), 'Migrasi SQL wajib menyertakan REPLICA IDENTITY FULL');

  const desktopMainText = fs.readFileSync(path.join(ROOT, 'ekopuncak-desktop', 'main.js'), 'utf8');
  assert(desktopMainText.includes('ekopuncak:open-meeting-url'), 'Electron main.js belum memiliki IPC ekopuncak:open-meeting-url');
  assert(desktopMainText.includes('validateAllowedMeetingUrl'), 'Electron main.js belum memiliki allowlist validateAllowedMeetingUrl');
  console.log('[PASS] Static check migrasi SQL v1.5.1 & Electron desktop external meeting handler');

  const srv = await startServer();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eko-live-v151-'));
  const proc = spawn(
    findBrowser(),
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--remote-debugging-port=0',
      `--user-data-dir=${dir}`,
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  let cdp = null;
  const pageErrors = [];

  try {
    const wsUrl = await new Promise((res, rej) => {
      let buf = '';
      const t = setTimeout(() => rej(new Error('Browser launch timeout')), 15000);
      proc.stderr.on('data', (c) => {
        buf += c.toString('utf8');
        const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) {
          clearTimeout(t);
          res(m[1]);
        }
      });
    });

    const port = new URL(wsUrl).port;
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CDP(page.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    cdp.on('Runtime.exceptionThrown', (p) =>
      pageErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text)
    );

    const CLASS_ID = '11111111-1111-4111-8111-111111111111';
    const TEACHER_ID = '22222222-2222-4222-8222-222222222222';
    const STUDENT1_ID = '33333333-3333-4333-8333-333333333333';
    const STUDENT2_ID = '44444444-4444-4444-8444-444444444444';

    const navigate = async (url) => {
      const done = new Promise((res) => {
        let ok = false;
        const tm = setTimeout(() => {
          if (!ok) {
            ok = true;
            res();
          }
        }, 10000);
        cdp.on('Page.loadEventFired', () => {
          if (!ok) {
            ok = true;
            clearTimeout(tm);
            res();
          }
        });
      });
      await cdp.send('Page.navigate', { url });
      await done;
      await sleep(700);
    };

    const reloadPage = async () => {
      const done = new Promise((res) => {
        let ok = false;
        const tm = setTimeout(() => {
          if (!ok) {
            ok = true;
            res();
          }
        }, 10000);
        cdp.on('Page.loadEventFired', () => {
          if (!ok) {
            ok = true;
            clearTimeout(tm);
            res();
          }
        });
      });
      await cdp.send('Page.reload', { ignoreCache: true });
      await done;
      await sleep(700);
    };

    // Helper to inject deterministic mock Supabase client for Class Live & Chat
    const attachMockSupabase = async (initialSessions = [], initialAttendance = []) => {
      await cdp.eval(
        (clsId, tchId, stu1Id, stu2Id, initSessions, initAtt) => {
          window.__liveChannels = [];
          window.__openedUrls = [];
          window.open = (url, target, features) => {
            window.__openedUrls.push({ url, target, features });
            return { closed: false };
          };

          const state = {
            sessions: initSessions.slice(),
            attendance: initAtt.slice(),
            seq: 1,
          };
          window.__liveMockState = state;

          const studentDirectory = {
            [stu1Id]: { student_id: stu1Id, full_name: 'Budi Santoso', avatar_url: '', avatar_config: {} },
            [stu2Id]: { student_id: stu2Id, full_name: 'Alya Putri', avatar_url: '', avatar_config: {} },
          };

          const makeBuilder = (table) => {
            const eqFilters = [];
            const inFilters = [];
            let limitN = 50;
            let op = 'select';
            let payload = null;
            const b = {
              select() { return b; },
              eq(col, val) { eqFilters.push({ col, val }); return b; },
              in(col, vals) { inFilters.push({ col, vals }); return b; },
              is() { return b; },
              or() { return b; },
              lt() { return b; },
              order() { return b; },
              limit(n) { limitN = n; return b; },
              insert(p) { op = 'insert'; payload = p; return b; },
              update(p) { op = 'update'; payload = p; return b; },
              upsert(p) { op = 'upsert'; payload = p; return b; },
              delete() { op = 'delete'; return b; },
              async maybeSingle() {
                const r = await b.thenResolve();
                return { data: Array.isArray(r.data) ? r.data[0] || null : r.data, error: r.error };
              },
              async single() {
                const r = await b.thenResolve();
                return { data: Array.isArray(r.data) ? r.data[0] || null : r.data, error: r.error };
              },
              then(resolve, reject) {
                return b.thenResolve().then(resolve, reject);
              },
              async thenResolve() {
                const matchRow = (row) => {
                  for (const f of eqFilters) {
                    if (String(row[f.col] ?? '') !== String(f.val ?? '')) return false;
                  }
                  for (const f of inFilters) {
                    if (!f.vals.map(String).includes(String(row[f.col] ?? ''))) return false;
                  }
                  return true;
                };

                if (table === 'classes') {
                  return {
                    data: [
                      {
                        id: clsId,
                        teacher_id: tchId,
                        name: 'XI IPS 1',
                        grade: 11,
                        join_code: 'EKO151',
                        academic_year: '2026/2027',
                        is_archived: false,
                        is_chat_locked: false,
                      },
                    ],
                    error: null,
                  };
                }
                if (table === 'class_members') {
                  return {
                    data: [
                      { class_id: clsId, student_id: stu1Id, joined_at: '2026-12-01T00:00:00Z' },
                      { class_id: clsId, student_id: stu2Id, joined_at: '2026-12-02T00:00:00Z' },
                    ],
                    error: null,
                  };
                }
                if (table === 'profiles') {
                  return {
                    data: [
                      {
                        id: tchId,
                        full_name: 'Ibu Siti Rahmawati',
                        role: 'teacher',
                        school: 'SMAN 1 Jakarta',
                        verification_status: 'verified',
                        teacher_asn_type: 'PNS',
                      },
                    ],
                    error: null,
                  };
                }
                if (table === 'class_live_sessions') {
                  if (op === 'insert') {
                    const alreadyLive = state.sessions.find(
                      (s) => s.class_id === payload.class_id && s.status === 'live'
                    );
                    if (alreadyLive) {
                      return { data: null, error: { code: '23505', message: 'duplicate key' } };
                    }
                    const id = `99991111-1111-4111-8111-${String(100000000000 + state.seq++).slice(0, 12)}`;
                    const row = {
                      id,
                      ...payload,
                      ended_at: null,
                      created_at: new Date().toISOString(),
                    };
                    state.sessions.unshift(row);
                    return { data: row, error: null };
                  }
                  if (op === 'update') {
                    const target = state.sessions.find(matchRow);
                    if (!target) return { data: null, error: { message: 'Not found' } };
                    Object.assign(target, payload);
                    return { data: { ...target }, error: null };
                  }
                  const list = state.sessions.filter(matchRow).slice(0, limitN);
                  return { data: list, error: null };
                }
                if (table === 'class_live_attendance') {
                  if (op === 'upsert') {
                    const existing = state.attendance.find(
                      (a) => a.session_id === payload.session_id && a.student_id === payload.student_id
                    );
                    if (existing) {
                      existing.last_clicked_at = new Date().toISOString();
                      return { data: { ...existing }, error: null };
                    }
                    const row = {
                      id: `88881111-1111-4111-8111-${String(100000000000 + state.seq++).slice(0, 12)}`,
                      ...payload,
                      joined_at: new Date().toISOString(),
                      last_clicked_at: new Date().toISOString(),
                    };
                    state.attendance.push(row);
                    return { data: row, error: null };
                  }
                  return { data: state.attendance.filter(matchRow), error: null };
                }
                return { data: [], error: null };
              },
            };
            return b;
          };

          const fakeClient = {
            from: makeBuilder,
            async rpc(fnName, params = {}) {
              if (fnName === 'get_teacher_class_roster_progress') {
                return {
                  data: {
                    ok: true,
                    students: [
                      { student_id: stu1Id, full_name: 'Budi Santoso', grade: 11, xp: 1200, school: 'SMAN 1 Jakarta' },
                      { student_id: stu2Id, full_name: 'Alya Putri', grade: 11, xp: 900, school: 'SMAN 1 Jakarta' },
                    ],
                  },
                  error: null,
                };
              }
              if (fnName === 'get_class_chat_participants') {
                return {
                  data: [
                    { id: tchId, full_name: 'Ibu Siti Rahmawati', role: 'teacher', is_class_teacher: true },
                    { id: stu1Id, full_name: 'Budi Santoso', role: 'student', is_class_teacher: false },
                    { id: stu2Id, full_name: 'Alya Putri', role: 'student', is_class_teacher: false },
                  ],
                  error: null,
                };
              }
              if (fnName === 'get_class_live_attendance') {
                const sid = params.p_session_id;
                const rows = state.attendance
                  .filter((a) => a.session_id === sid)
                  .map((a) => ({
                    student_id: a.student_id,
                    full_name: (studentDirectory[a.student_id] && studentDirectory[a.student_id].full_name) || 'Siswa',
                    avatar_url: '',
                    avatar_config: {},
                    joined_at: a.joined_at,
                    last_clicked_at: a.last_clicked_at,
                  }));
                return { data: rows, error: null };
              }
              if (fnName === 'record_live_attendance') {
                const sid = params.p_session_id;
                const sess = state.sessions.find((s) => s.id === sid && s.status === 'live');
                if (!sess) {
                  return { data: { ok: false, error: 'Sesi live sudah berakhir atau tidak ditemukan.' }, error: null };
                }
                const curUid = (EK.store && EK.store.get().user && EK.store.get().user.id) || stu1Id;
                const existing = state.attendance.find((a) => a.session_id === sid && a.student_id === curUid);
                if (existing) {
                  existing.last_clicked_at = new Date().toISOString();
                  return { data: { ok: true, attendance: { ...existing } }, error: null };
                }
                const nowIso = new Date().toISOString();
                const row = {
                  id: `88881111-1111-4111-8111-${String(100000000000 + state.seq++).slice(0, 12)}`,
                  session_id: sid,
                  class_id: sess.class_id,
                  student_id: curUid,
                  joined_at: nowIso,
                  last_clicked_at: nowIso,
                };
                state.attendance.push(row);
                return { data: { ok: true, attendance: row }, error: null };
              }
              return { data: [], error: null };
            },
            channel(topic) {
              const handlers = [];
              const chObj = {
                topic,
                handlers,
                unsubscribed: false,
                on(type, cfg, fn) {
                  handlers.push({ type, cfg, fn });
                  return chObj;
                },
                subscribe(cb) {
                  setTimeout(() => cb && cb('SUBSCRIBED'), 10);
                  return chObj;
                },
                unsubscribe() {
                  chObj.unsubscribed = true;
                  return Promise.resolve('ok');
                },
              };
              window.__liveChannels.push(chObj);
              return chObj;
            },
            removeChannel(chObj) {
              if (chObj) chObj.unsubscribed = true;
              return Promise.resolve('ok');
            },
          };

          EK.db.getClient = () => fakeClient;
        },
        CLASS_ID,
        TEACHER_ID,
        STUDENT1_ID,
        STUDENT2_ID,
        initialSessions,
        initialAttendance
      );
    };

    // =========================================================================
    // 1. SEED TEACHER SESSION -> BOOT app.html -> UNIT CHECKS (URL ANTI-XSS & CSV)
    // =========================================================================
    await navigate(`${srv.baseUrl}/login.html`);
    await cdp.eval((tchId, clsId) => {
      const sess = {
        mode: 'cloud',
        accessToken: '',
        user: {
          id: tchId,
          email: 'siti@guru.sma.belajar.id',
          name: 'Ibu Siti Rahmawati',
          school: 'SMAN 1 Jakarta',
          grade: 11,
          kelas: 11,
          role: 'teacher',
          verificationStatus: 'verified',
        },
        savedAt: Date.now(),
      };
      localStorage.setItem('ekopuncak-session-v1', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_session', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_theme', 'dark');
      localStorage.setItem(
        'ekopuncak_teacher_portal_local_v1',
        JSON.stringify({
          classes: [
            {
              id: clsId,
              teacher_id: tchId,
              name: 'XI IPS 1',
              grade: 11,
              join_code: 'EKO151',
              academic_year: '2026/2027',
              is_archived: false,
              is_chat_locked: false,
            },
          ],
          members: [],
          assignments: [],
          submissions: [],
          announcements: [],
          profiles: {},
        })
      );
    }, TEACHER_ID, CLASS_ID);

    await navigate(`${srv.baseUrl}/app.html#teacher-classes`);

    const securityUnit = await cdp.eval(() => {
      const svc = EK.classLiveService;
      const badUrls = [
        '',
        'javascript:alert(1)',
        'JAVASCRIPT:alert(document.domain)',
        'data:text/html,<script>alert(1)</script>',
        'http://meet.google.com/abc-defg-hij',
        'https://meet.google.com@evil.com/abc',
        'https://evil.com/meet.google.com',
        'https://zoom.us.evil.com/j/123456',
        'https://meet.google.com:8443/abc-defg-hij',
        'https://meet.google.com/' + 'a'.repeat(500),
      ];
      const badResults = badUrls.map((u) => ({ url: u.slice(0, 50), ok: svc.validateMeetingUrl(u).ok }));

      const goodUrls = [
        { url: 'https://meet.google.com/abc-defg-hij', expect: 'gmeet' },
        { url: 'https://us04web.zoom.us/j/1234567890?pwd=xyz', expect: 'zoom' },
        { url: 'https://zoom.us/j/9876543210', expect: 'zoom' },
        { url: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting', expect: 'teams' },
        { url: 'https://teams.live.com/meet/938123456', expect: 'teams' },
        { url: 'https://meet.livekit.io/rooms/ekonomi-11', expect: 'livekit' },
        { url: 'https://ekopuncak.livekit.cloud/rooms/ekonomi-11', expect: 'livekit' },
      ];
      const goodResults = goodUrls.map((g) => {
        const res = svc.validateMeetingUrl(g.url);
        return { url: g.url, ok: res.ok, provider: res.provider, expected: g.expect };
      });

      // CSV formula injection test
      const csv = svc.buildAttendanceCsv({
        classObj: { name: 'XI IPS 1' },
        session: { title: 'Inflasi & Moneter', provider: 'gmeet', started_at: '2026-12-07T08:00:00Z' },
        attendance: [
          {
            student_id: 's1',
            full_name: '=HYPERLINK("https://evil.test","Klik")',
            joined_at: '2026-12-07T08:02:00Z',
            last_clicked_at: '2026-12-07T08:02:00Z',
          },
        ],
        roster: [
          { student_id: 's1', full_name: '=HYPERLINK("https://evil.test","Klik")' },
          { student_id: 's2', full_name: '+CMD("calc")' },
        ],
      });

      return {
        badAllRejected: badResults.every((r) => !r.ok),
        badResults,
        goodAllAccepted: goodResults.every((r) => r.ok && r.provider === r.expected),
        goodResults,
        csvHasBom: csv.startsWith('\uFEFF'),
        csvFormulaNeutralized: csv.includes("'=HYPERLINK") && csv.includes("'+CMD"),
        csvHasAbsentRow: csv.includes('Belum Hadir'),
      };
    });

    console.log('[TEST 1] URL Anti-XSS & CSV Formula Neutralization:', {
      badAllRejected: securityUnit.badAllRejected,
      goodAllAccepted: securityUnit.goodAllAccepted,
      csvHasBom: securityUnit.csvHasBom,
      csvFormulaNeutralized: securityUnit.csvFormulaNeutralized,
      csvHasAbsentRow: securityUnit.csvHasAbsentRow,
    });
    assert(securityUnit.badAllRejected, `Ada URL berbahaya lolos validasi: ${JSON.stringify(securityUnit.badResults)}`);
    assert(securityUnit.goodAllAccepted, `Ada URL rapat sah gagal validasi: ${JSON.stringify(securityUnit.goodResults)}`);
    assert(securityUnit.csvHasBom, 'CSV absensi wajib menyertakan UTF-8 BOM');
    assert(securityUnit.csvFormulaNeutralized, 'CSV export belum menetralkan formula injection (=, +, -, @)');
    assert(securityUnit.csvHasAbsentRow, 'CSV export tidak mencantumkan siswa yang belum hadir dari roster');

    // =========================================================================
    // 2. TEACHER FLOW (#teacher-classes, Dark Mode): Start -> Realtime Attendance -> End -> History -> Cleanup
    // =========================================================================
    await attachMockSupabase([], []);
    await cdp.eval(() => {
      EK.router.route({ animate: false });
    });
    await sleep(600);

    // Click Kelas Live tab in teacher detail view
    await cdp.eval(() => document.querySelector('[data-tp-cls-detail-tab="live"]')?.click());
    await sleep(500);

    // Verify start form, invalid URL rejection, auto-provider detection, and starting a live session
    const teacherStart = await cdp.eval(async () => {
      const form = document.querySelector('[data-cl-start-form]');
      const titleInp = document.querySelector('[data-cl-title-input]');
      const urlInp = document.querySelector('[data-cl-url-input]');
      const provSel = document.querySelector('[data-cl-provider-select]');
      if (!form || !titleInp || !urlInp || !provSel) return { ok: false, reason: 'Form mulai Kelas Live tidak ditemukan' };

      // Try dangerous javascript: URL first
      titleInp.value = 'Uji XSS';
      urlInp.value = 'javascript:alert(1)';
      urlInp.dispatchEvent(new Event('input', { bubbles: true }));
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 100));
      const blockedDangerous = !document.querySelector('[data-cl-active-session]');

      // Auto-detect Zoom then switch to Google Meet
      urlInp.value = 'https://us04web.zoom.us/j/1234567890';
      urlInp.dispatchEvent(new Event('input', { bubbles: true }));
      const detectedZoom = provSel.value === 'zoom';

      titleInp.value = 'Pembahasan Inflasi & Kebijakan Moneter';
      urlInp.value = 'https://meet.google.com/eko-live-101';
      urlInp.dispatchEvent(new Event('input', { bubbles: true }));
      const detectedGmeet = provSel.value === 'gmeet';

      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 300));

      const hasHero = Boolean(
        document.querySelector('[data-cl-active-session]') &&
          document.querySelector('[data-cl-open-meeting]') &&
          document.querySelector('[data-cl-copy-url]') &&
          document.querySelector('[data-cl-end-btn]')
      );
      const timerTxt = document.querySelector('[data-cl-live-timer]')?.textContent?.trim() || '';
      const attCounterBefore = document.querySelector('[data-cl-att-counter]')?.textContent?.trim() || '';
      const cardLiveBadgeVisible = !document
        .querySelector('[data-tp-cls-live]')
        ?.classList.contains('hidden');
      const activeCh = EK.classLiveService.getActiveChannelCount();
      return {
        ok: true,
        blockedDangerous,
        detectedZoom,
        detectedGmeet,
        hasHero,
        timerTxt,
        attCounterBefore,
        cardLiveBadgeVisible,
        activeCh,
      };
    });
    console.log('[TEST 2] Teacher Start Live Session:', teacherStart);
    assert(teacherStart.ok, teacherStart.reason);
    assert(teacherStart.blockedDangerous, 'Form Guru tidak boleh menerima URL javascript:');
    assert(teacherStart.detectedZoom && teacherStart.detectedGmeet, 'Auto-deteksi provider Zoom/Google Meet gagal');
    assert(teacherStart.hasHero, 'Hero Kelas Live aktif tidak tampil setelah mulai');
    assert(/^\d{2}:\d{2}:\d{2}$/.test(teacherStart.timerTxt), `Format timer durasi salah: ${teacherStart.timerTxt}`);
    assert(teacherStart.attCounterBefore.includes('0 / 2'), `Counter awal harus 0 / 2, dapat: ${teacherStart.attCounterBefore}`);
    assert(teacherStart.cardLiveBadgeVisible, 'Badge LIVE merah pada kartu kelas Guru tidak menyala');
    assert(teacherStart.activeCh === 1, `Channel Class Live Guru harus 1, dapat ${teacherStart.activeCh}`);

    // Simulate Realtime attendance INSERT from Student 1 -> Teacher's list updates live!
    const teacherRtAtt = await cdp.eval(async (clsId, stu1Id) => {
      const liveSess = window.__liveMockState.sessions.find((s) => s.status === 'live');
      const attRow = {
        id: '77771111-1111-4111-8111-111111111101',
        session_id: liveSess.id,
        class_id: clsId,
        student_id: stu1Id,
        joined_at: new Date().toISOString(),
        last_clicked_at: new Date().toISOString(),
      };
      window.__liveMockState.attendance.push(attRow);

      const ch = window.__liveChannels.find((c) => !c.unsubscribed);
      const attHandler = ch && ch.handlers.find((h) => h.cfg && h.cfg.table === 'class_live_attendance');
      attHandler.fn({ eventType: 'INSERT', new: attRow });
      await new Promise((r) => setTimeout(r, 300));

      const attCounterAfter = document.querySelector('[data-cl-att-counter]')?.textContent?.trim() || '';
      const studentRowPresent = Boolean(document.querySelector(`[data-cl-att-student="${stu1Id}"]`));
      const overflowDesk = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      return { attCounterAfter, studentRowPresent, overflowDesk };
    }, CLASS_ID, STUDENT1_ID);
    console.log('[TEST 3] Teacher Real-Time Attendance Update:', teacherRtAtt);
    assert(teacherRtAtt.attCounterAfter.includes('1 / 2'), `Counter absensi real-time harus 1 / 2, dapat: ${teacherRtAtt.attCounterAfter}`);
    assert(teacherRtAtt.studentRowPresent, 'Baris kehadiran Budi Santoso tidak muncul real-time di layar Guru');
    assert(teacherRtAtt.overflowDesk <= 2, `Horizontal overflow Teacher Desktop: +${teacherRtAtt.overflowDesk}px`);

    // Check Teacher Mobile 375px Dark Mode overflow
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(250);
    const teacherMobOverflow = await cdp.eval(() =>
      Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    );
    assert(teacherMobOverflow <= 2, `Horizontal overflow Teacher Mobile 375px: +${teacherMobOverflow}px`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await sleep(150);

    // End Live Session via confirm modal -> moves to History -> Detail modal works
    await cdp.eval(() => document.querySelector('[data-cl-end-btn]')?.click());
    await sleep(200);
    await cdp.eval(() => document.querySelector('[data-cl-end-ok]')?.click());
    await sleep(400);

    const teacherEnded = await cdp.eval(() => ({
      heroGone: !document.querySelector('[data-cl-active-session]'),
      startFormBack: Boolean(document.querySelector('[data-cl-start-form]')),
      cardLiveBadgeHidden: document.querySelector('[data-tp-cls-live]')?.classList.contains('hidden'),
      historyRows: document.querySelectorAll('[data-cl-history-id]').length,
    }));
    console.log('[TEST 4] Teacher End Session & History:', teacherEnded);
    assert(teacherEnded.heroGone && teacherEnded.startFormBack, 'Tampilan Guru tidak kembali ke form mulai setelah mengakhiri sesi');
    assert(teacherEnded.cardLiveBadgeHidden, 'Badge LIVE merah pada kartu kelas Guru belum hilang');
    assert(teacherEnded.historyRows === 1, `Riwayat sesi harus berisi 1 sesi selesai, dapat ${teacherEnded.historyRows}`);

    // Open History Detail modal & close it
    await cdp.eval(() => document.querySelector('[data-cl-view-history]')?.click());
    await sleep(300);
    const histModalText = await cdp.eval(() => document.querySelector('[data-cl-hist-modal-body]')?.textContent || '');
    assert(histModalText.includes('Budi Santoso'), `Modal detail hadir tidak memuat Budi Santoso: ${histModalText}`);
    await cdp.eval(() => document.querySelector('#modalRoot [data-close]')?.click());
    await sleep(150);

    // Teacher leaves Kelas Live tab -> channel count MUST be 0!
    await cdp.eval(() => document.querySelector('[data-tp-cls-detail-tab="roster"]')?.click());
    await sleep(200);
    const tchChAfterLeaveTab = await cdp.eval(() => ({
      liveCh: EK.classLiveService.getActiveChannelCount(),
      chatCh: EK.classChatService.getActiveChannelCount(),
    }));
    console.log('[TEST 5] Teacher Channel Cleanup:', tchChAfterLeaveTab);
    assert(tchChAfterLeaveTab.liveCh === 0 && tchChAfterLeaveTab.chatCh === 0, `Channel bocor di Portal Guru: ${JSON.stringify(tchChAfterLeaveTab)}`);

    // =========================================================================
    // 3. STUDENT FLOW (#room, Light Mode): Realtime Banner -> Join -> Idempotency -> Live Tab -> End -> Cleanup
    // =========================================================================
    await cdp.eval((stu1Id, clsId, tchId) => {
      const sess = {
        mode: 'cloud',
        accessToken: '',
        user: {
          id: stu1Id,
          email: 'budi@sman1.sch.id',
          name: 'Budi Santoso',
          school: 'SMAN 1 Jakarta',
          grade: 11,
          kelas: 11,
          role: 'student',
        },
        savedAt: Date.now(),
      };
      localStorage.setItem('ekopuncak-session-v1', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_session', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_theme', 'light');
      localStorage.setItem(
        'ekopuncak_teacher_portal_local_v1',
        JSON.stringify({
          classes: [
            {
              id: clsId,
              teacher_id: tchId,
              name: 'XI IPS 1',
              grade: 11,
              join_code: 'EKO151',
              academic_year: '2026/2027',
              is_archived: false,
              is_chat_locked: false,
              teacher_name: 'Ibu Siti Rahmawati',
              teacher_school: 'SMAN 1 Jakarta',
            },
          ],
          members: [{ class_id: clsId, student_id: stu1Id, joined_at: new Date().toISOString() }],
          assignments: [],
          submissions: [],
          announcements: [],
          profiles: {},
        })
      );
    }, STUDENT1_ID, CLASS_ID, TEACHER_ID);

    await cdp.eval(() => {
      window.location.hash = '#room';
    });
    await reloadPage();
    await attachMockSupabase([], []);
    await cdp.eval(() => {
      EK.router.route({ animate: false });
    });
    await sleep(600);

    // Initially no active live session -> banner hidden & card LIVE badge hidden
    const stuInit = await cdp.eval(() => ({
      bannerHidden: document.querySelector('#roomLiveBannerSlot')?.classList.contains('hidden'),
      cardBadgeHidden: document.querySelector('[data-room-cls-live]')?.classList.contains('hidden'),
      liveOverviewCh: EK.classLiveService.getActiveChannelCount(),
    }));
    console.log('[TEST 6] Student Initial Idle State:', stuInit);
    assert(stuInit.bannerHidden && stuInit.cardBadgeHidden, `Status awal siswa harus tanpa banner live: ${JSON.stringify(stuInit)}`);
    assert(stuInit.liveOverviewCh === 1, `Overview channel siswa harus 1, dapat ${stuInit.liveOverviewCh}`);

    // Simulate Teacher starting a Live Session in real-time -> Student Banner + Card Badge appear!
    const LIVE_SESSION_ID = '99992222-2222-4222-8222-222222222222';
    const stuRtStart = await cdp.eval(async (sessId, clsId, tchId) => {
      const newSess = {
        id: sessId,
        class_id: clsId,
        teacher_id: tchId,
        title: 'Bedah Soal HOTS APBN & Fiskal',
        provider: 'zoom',
        meeting_url: 'https://us04web.zoom.us/j/555666777',
        status: 'live',
        started_at: new Date().toISOString(),
        ended_at: null,
        created_at: new Date().toISOString(),
      };
      window.__liveMockState.sessions.unshift(newSess);

      const ovCh = window.__liveChannels.find(
        (c) => !c.unsubscribed && c.topic.includes('ekopuncak-classes-live-overview')
      );
      const h = ovCh && ovCh.handlers.find((x) => x.cfg && x.cfg.table === 'class_live_sessions');
      h.fn({ eventType: 'INSERT', new: newSess });
      await new Promise((r) => setTimeout(r, 300));

      return {
        bannerVisible: Boolean(document.querySelector('[data-cl-student-banner]')),
        bannerText: document.querySelector('[data-cl-student-banner]')?.textContent || '',
        cardBadgeVisible: !document.querySelector('[data-room-cls-live]')?.classList.contains('hidden'),
      };
    }, LIVE_SESSION_ID, CLASS_ID, TEACHER_ID);
    console.log('[TEST 7] Student Real-Time Banner Appears:', {
      bannerVisible: stuRtStart.bannerVisible,
      cardBadgeVisible: stuRtStart.cardBadgeVisible,
    });
    assert(stuRtStart.bannerVisible, 'Banner Kelas Live tidak muncul real-time di layar siswa');
    assert(stuRtStart.bannerText.includes('Bedah Soal HOTS APBN'), 'Judul sesi tidak tampil di banner siswa');
    assert(stuRtStart.cardBadgeVisible, 'Badge LIVE merah pada kartu kelas siswa tidak menyala');

    // Click "Gabung Kelas Live" twice -> verify safe window.open + green badge + idempotent attendance
    const stuJoin = await cdp.eval(async () => {
      document.querySelector('[data-cl-banner-join]')?.click();
      await new Promise((r) => setTimeout(r, 300));
      const firstCount = window.__liveMockState.attendance.length;
      const firstJoinedAt = window.__liveMockState.attendance[0]?.joined_at;
      const badgeText = document.querySelector('[data-cl-banner-joined]')?.textContent?.trim() || '';

      // Click 2nd time (Gabung Ulang)
      await new Promise((r) => setTimeout(r, 50));
      document.querySelector('[data-cl-banner-join]')?.click();
      await new Promise((r) => setTimeout(r, 300));
      const secondCount = window.__liveMockState.attendance.length;
      const secondJoinedAt = window.__liveMockState.attendance[0]?.joined_at;

      return {
        openCalls: window.__openedUrls.slice(),
        firstCount,
        secondCount,
        sameJoinedAt: Boolean(firstJoinedAt && firstJoinedAt === secondJoinedAt),
        badgeText,
      };
    });
    console.log('[TEST 8] Student Join & Idempotent Attendance:', stuJoin);
    assert(stuJoin.openCalls.length === 2, `Harus membuka URL 2x, dapat ${stuJoin.openCalls.length}`);
    assert(
      stuJoin.openCalls[0].url === 'https://us04web.zoom.us/j/555666777' &&
        stuJoin.openCalls[0].features === 'noopener,noreferrer',
      `window.open tidak memakai noopener,noreferrer: ${JSON.stringify(stuJoin.openCalls[0])}`
    );
    assert(stuJoin.firstCount === 1 && stuJoin.secondCount === 1, `Absensi tidak idempoten! count=${stuJoin.secondCount}`);
    assert(stuJoin.sameJoinedAt, 'Timestamp joined_at tidak boleh berubah saat siswa klik Gabung ulang');
    assert(/Hadir tercatat/i.test(stuJoin.badgeText), `Badge hijau Hadir tercatat tidak tampil: ${stuJoin.badgeText}`);

    // Switch to Student Kelas Live tab -> verify synced badge, mobile overflow, and real-time End event!
    await cdp.eval(() => document.querySelector('[data-room-cls-tab="live"]')?.click());
    await sleep(400);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(200);

    const stuLiveTab = await cdp.eval(() => ({
      heroVisible: Boolean(
        document.querySelector('[data-cl-active-session]') &&
          document.querySelector('[data-cl-student-join]')
      ),
      joinedSynced: Boolean(document.querySelector('[data-cl-student-joined]')),
      duplicateBannerHidden: document.querySelector('#roomLiveBannerSlot')?.classList.contains('hidden'),
      mobOverflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    }));
    console.log('[TEST 9] Student Kelas Live Tab & Mobile 375px:', stuLiveTab);
    assert(stuLiveTab.heroVisible && stuLiveTab.joinedSynced, 'Tab Kelas Live siswa tidak menampilkan status Hadir tersinkronisasi');
    assert(stuLiveTab.duplicateBannerHidden, 'Banner duplikat harus disembunyikan saat berada di tab Kelas Live');
    assert(stuLiveTab.mobOverflow <= 2, `Horizontal overflow Student Mobile 375px: +${stuLiveTab.mobOverflow}px`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');

    // Simulate Teacher ending the session real-time -> Student UI clears immediately!
    const stuRtEnd = await cdp.eval(async (sessId) => {
      const target = window.__liveMockState.sessions.find((s) => s.id === sessId);
      target.status = 'ended';
      target.ended_at = new Date().toISOString();

      window.__liveChannels
        .filter((c) => !c.unsubscribed)
        .forEach((ch) => {
          ch.handlers
            .filter((h) => h.cfg && h.cfg.table === 'class_live_sessions')
            .forEach((h) => h.fn({ eventType: 'UPDATE', new: { ...target } }));
        });
      await new Promise((r) => setTimeout(r, 300));

      return {
        heroGone: !document.querySelector('[data-cl-active-session]'),
        cardBadgeHidden: document.querySelector('[data-room-cls-live]')?.classList.contains('hidden'),
      };
    }, LIVE_SESSION_ID);
    console.log('[TEST 10] Student Real-Time End Session:', stuRtEnd);
    assert(stuRtEnd.heroGone && stuRtEnd.cardBadgeHidden, 'Tampilan siswa belum membersihkan status LIVE setelah guru mengakhiri sesi');

    // Verify Electron Desktop openMeetingUrl bridge path
    const desktopBridgeCheck = await cdp.eval(() => {
      const captured = [];
      window.EKOPUNCAK_DESKTOP = {
        isDesktop: true,
        openMeetingUrl(url) {
          captured.push(url);
          return Promise.resolve({ ok: true });
        },
      };
      const resOk = EK.classLiveService.openMeetingUrl('https://meet.google.com/abc-defg-hij');
      const resBad = EK.classLiveService.openMeetingUrl('javascript:alert(1)');
      delete window.EKOPUNCAK_DESKTOP;
      return { resOk, resBad, captured };
    });
    console.log('[TEST 11] Desktop Electron IPC Bridge:', desktopBridgeCheck);
    assert(desktopBridgeCheck.resOk.ok && desktopBridgeCheck.captured.length === 1, 'Bridge Electron openMeetingUrl gagal dipanggil');
    assert(!desktopBridgeCheck.resBad.ok, 'Bridge Electron tidak boleh meneruskan URL javascript:');

    // Strict Realtime cleanup checks: Study Room tab switch + leaving #room -> #dashboard
    await cdp.eval(() => document.querySelector('[data-room-section="study"]')?.click());
    await sleep(250);
    const chAfterStudyTab = await cdp.eval(() => ({
      liveCh: EK.classLiveService.getActiveChannelCount(),
      chatCh: EK.classChatService.getActiveChannelCount(),
    }));
    assert(chAfterStudyTab.liveCh === 0 && chAfterStudyTab.chatCh === 0, `Channel bocor saat pindah ke Study Room: ${JSON.stringify(chAfterStudyTab)}`);

    await cdp.eval(() => document.querySelector('[data-room-section="classes"]')?.click());
    await sleep(300);
    assert((await cdp.eval(() => EK.classLiveService.getActiveChannelCount())) >= 1, 'Channel overview gagal subscribe ulang');

    await cdp.eval(() => {
      window.location.hash = '#dashboard';
    });
    await sleep(300);
    const chAfterLeaveRoute = await cdp.eval(() => ({
      liveCh: EK.classLiveService.getActiveChannelCount(),
      chatCh: EK.classChatService.getActiveChannelCount(),
    }));
    console.log('[TEST 12] Student Channel Cleanup (Tab & Route):', chAfterLeaveRoute);
    assert(chAfterLeaveRoute.liveCh === 0 && chAfterLeaveRoute.chatCh === 0, `Channel bocor saat keluar dari #room: ${JSON.stringify(chAfterLeaveRoute)}`);

    assert(pageErrors.length === 0, `Terdapat uncaught page errors: ${pageErrors.join(' | ')}`);
    console.log('\n========================================================================');
    console.log(' SEMUA 12 VERIFIKASI KELAS LIVE v1.5.1 LOLOS (0 ERROR, 0 CHANNEL LEAK)!');
    console.log('========================================================================');
  } finally {
    if (cdp) cdp.close();
    try {
      proc.kill('SIGKILL');
    } catch (e) {}
    await new Promise((r) => srv.server.close(r));
    await sleep(250);
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (e) {}
  }
}

main().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
